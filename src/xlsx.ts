import type { AnyNode, Element } from 'domhandler';
import { selectAll } from 'css-select';
import { Parser } from 'htmlparser2';
import { unzipSync } from 'fflate';
import { DataError, bad, clean, changed } from './core.js';
import { parseDocument } from 'htmlparser2';
import { all, text } from './html.js';
// https://github.com/101arrowz/fflate#usage — select only workbook metadata and the requested worksheet.
// OOXML worksheets: https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/how-to-retrieve-the-values-of-cells-in-a-spreadsheet
const limit = 22 * 1024 * 1024;
const xml = (b: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(b);
export function workbook(buffer: Uint8Array, sheet = 1) {
  if (buffer[0] !== 80 || buffer[1] !== 75) changed('此附件不是可读 XLSX。仅解析普通开放工作簿。');
  const unpack = (selected: (s: string) => boolean) => {
    let uncompressed = 0,
      count = 0;
    try {
      return unzipSync(buffer, {
        filter: (entry) => {
          if (++count > 2500) throw new DataError('LIMIT', '工作簿文件数过多。');
          if (!selected(entry.name)) return false;
          if ((uncompressed += entry.originalSize) > limit)
            throw new DataError('LIMIT', '该表解压后过大，请在官网下载。');
          return true;
        },
      });
    } catch (e) {
      if (e instanceof DataError) throw e;
      return changed('无法打开该工作簿。');
    }
  };
  const files = unpack((n) => n === 'xl/workbook.xml' || n === 'xl/_rels/workbook.xml.rels');
  if (!files['xl/workbook.xml'] || !files['xl/_rels/workbook.xml.rels']) changed('缺少工作簿关系文件。');
  const meta = parseDocument(xml(files['xl/workbook.xml']), { xmlMode: true });
  const links = parseDocument(xml(files['xl/_rels/workbook.xml.rels']), { xmlMode: true });
  const refs = new Map(
    selectAll<AnyNode, Element>('Relationship', links, { xmlMode: true }).map((r) => [
      r.attribs.Id,
      r.attribs.Target,
    ]),
  );
  const names = all(meta, 'sheet').map((s, i) => ({
    sheet: i + 1,
    name: s.attribs.name,
    path: refs.get(s.attribs['r:id']),
    state: s.attribs.state ?? 'visible',
  }));
  const sheets = names.filter((x) => x.state === 'visible').map(({ sheet, name }) => ({ sheet, name }));
  if (!sheet) return { sheets, matrix: [] as string[][], name: '' };
  const chosen = names[sheet - 1];
  if (!chosen || chosen.state !== 'visible' || !chosen.path)
    bad('工作表编号无效或不可见，请用 sheet=0 查看目录。');
  const file = 'xl/' + chosen.path.replace(/^\/?xl\//, '');
  if (!/^xl\/worksheets\/sheet\d+\.xml$/i.test(file)) changed('仅处理标准工作表。');
  const raw = unpack((n) => n === file || n === 'xl/sharedStrings.xml');
  if (!raw[file]) changed();
  const strings = raw['xl/sharedStrings.xml']
    ? all(parseDocument(xml(raw['xl/sharedStrings.xml']), { xmlMode: true }), 'si').map((x) =>
        text(x).slice(0, 1800),
      )
    : [];
  const matrix: string[][] = [];
  let i = 0,
    j = 0,
    typ = '',
    value = '',
    collect = false,
    inCell = false,
    nCells = 0,
    maxCells = 0;
  // No external relationship is followed and no formula or macro is evaluated.
  const parser = new Parser(
    {
      onopentag(tag, attr) {
        if (tag === 'row') {
          i = Number(attr.r ?? matrix.length + 1) - 1;
          if (!Number.isSafeInteger(i) || i < 0 || i > 30000)
            throw new DataError('LIMIT', '表格行数超出上限。');
          matrix[i] = [];
          j = 0;
        } else if (tag === 'c') {
          const col = attr.r?.match(/^[A-Z]+/)?.[0];
          if (col) j = Array.from(col).reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1;
          if (j < 0 || j > 16383 || !matrix[i] || ++nCells > 550000)
            throw new DataError('LIMIT', '工作表单元格超出上限。');
          typ = attr.t || '';
          value = '';
          inCell = true;
        } else if (inCell && (tag === 'v' || tag === 't')) collect = true;
      },
      ontext(chunk) {
        if (collect && value.length < 2000) value += chunk;
      },
      onclosetag(tag) {
        if (tag === 'v' || tag === 't') collect = false;
        if (tag === 'c') {
          inCell = false;
          const str = typ === 's' && value !== '' ? strings[Number(value)] : value;
          if (str !== undefined && str !== '') {
            if (j > 2047) throw new DataError('LIMIT', '工作表包含过多非空列。');
            const row = matrix[i];
            maxCells += Math.max(0, j + 1 - row.length);
            if (maxCells > 700000) throw new DataError('LIMIT', '工作表过大。');
            row[j] = clean(str).slice(0, 1800);
          }
          j++;
        }
      },
    },
    { xmlMode: true, decodeEntities: true },
  );
  parser.end(xml(raw[file]));
  const rows = Array.from(matrix, (r) => Array.from(r ?? [], (x) => x ?? ''));
  while (rows.length && !rows.at(-1)!.length) rows.pop();
  if (!rows.length) throw new DataError('NOT_FOUND', '该工作表为空，请选其他 sheet。');
  return { sheets, matrix: rows, name: chosen.name };
}
