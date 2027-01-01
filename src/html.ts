import { parseDocument } from 'htmlparser2';
import { selectAll, selectOne } from 'css-select';
import { textContent, removeElement } from 'domutils';
import { isTag, type AnyNode, type Element, type Document } from 'domhandler';
import { changed, clean, DataError, match, slice, type Payload, type Row } from './core.js';
import { allowed } from './http.js';

// https://github.com/fb55/htmlparser2#getting-a-dom
export type Root = Document | Element;
export const all = (n: Root, s: string) => selectAll<AnyNode, Element>(s, n);
export const first = (n: Root, s: string) => selectOne<AnyNode, Element>(s, n);
export const text = (n?: AnyNode | null) => (n ? clean(textContent(n)) : '');
export function parse(s: string) {
  const doc = parseDocument(s, { decodeEntities: true });
  for (const x of all(doc, 'script, style, noscript, template, iframe, object, svg')) removeElement(x);
  return doc;
}
export function untag(s: unknown) {
  return text(parse(String(s ?? '')));
}
export function main(doc: Root) {
  for (const sel of [
    '#UCAP-CONTENT',
    '.vF_detail_content',
    '.TRS_UEDITOR',
    '.TRS_Editor',
    '.TRS_PreAppend',
    '.my_conboxzw',
    '.TRS_EDITOR',
    '#zoom',
    '#zoomcon',
    '#content_body',
    '.article-content',
    '.articleContent',
    '.Article_content',
    '.txt-content',
    '.article_con',
    '.articleCont',
    '.pages_content',
    '.content_txt',
    'article',
    '.main_text_xxgk',
    '.content',
    'main',
  ]) {
    const hit = first(doc, sel);
    if (hit && text(hit).length > 15) return hit;
  }
  return null;
}
export function plainDate(input: unknown) {
  const d = clean(input).match(/((?:19|20)\d\d)[年./-]\s*(\d{1,2})[月./-]\s*(\d{1,2})(?:日)?/);
  if (d) {
    const s = d[1] + '-' + d[2].padStart(2, '0') + '-' + d[3].padStart(2, '0');
    if (new Date(s).toJSON()?.slice(0, 10) === s) return s;
  }
  return undefined;
}
export function resolve(href: string | undefined, base: string) {
  if (!href || href.length > 1600 || /^(?:javascript|data|mailto):|^#/i.test(href.trim())) return;
  try {
    const u = new URL(href.trim(), base);
    if (u.protocol === 'http:') u.protocol = 'https:';
    if (!allowed(u)) return;
    u.hash = '';
    return u.href;
  } catch {
    return;
  }
}
export function dateOf(a: Element, url: string) {
  const p = a.parent && isTag(a.parent) ? a.parent : null;
  let d: string | undefined;
  if (p) {
    const within = text(p);
    if (within.length < 520) d = plainDate(within.replace(text(a), ''));
    if (!d && p.parent && isTag(p.parent) && text(p.parent).length < 380)
      d = plainDate(text(p.parent).replace(text(a), ''));
  }
  const m = /[/_tP](20\d{2})(\d{2})(\d{2})[_./-]/.exec(url);
  return d || (m ? plainDate(m[1] + '-' + m[2] + '-' + m[3]) : undefined) || plainDate(url);
}
export function anchors(doc: Root, base: string) {
  const map = new Map<string, { title: string; url: string; date?: string }>();
  for (const a of all(doc, 'a[href]')) {
    const url = resolve(a.attribs.href, base);
    if (!url) continue;
    const title = clean(a.attribs.title) || text(a);
    if (!title) continue;
    const old = map.get(url);
    if (!old || (title.length > old.title.length && old.title.length < 5))
      map.set(url, { title: title.slice(0, 320), url, date: dateOf(a, url) });
  }
  return [...map.values()];
}
export function attachmentLinks(doc: Root, url: string) {
  return anchors(doc, url)
    .filter((x) => /\.(?:pdf|xls[x]?|zip|csv|docx?|ofd|rar)(?:$|\?)/i.test(x.url))
    .slice(0, 75);
}
/** Grid coordinates are 1:1 with the source. Merged cells leave empty slots, never fabricated repeated data. */
export function grid(t: Element) {
  const rows: string[][] = [];
  let rowIndex = 0,
    cells = 0;
  for (const tr of all(t, 'tr')) {
    let parent = tr.parent;
    while (parent && isTag(parent) && parent.name !== 'table') parent = parent.parent;
    if (parent !== t) continue;
    const row = (rows[rowIndex] ??= []);
    let j = 0;
    for (const td of tr.children.filter(
      (x): x is Element => isTag(x) && (x.name === 'td' || x.name === 'th'),
    )) {
      while (row[j] !== undefined) j++;
      const w = Math.min(200, Math.max(1, parseInt(td.attribs.colspan, 10) || 1));
      const h = Math.min(512, Math.max(1, parseInt(td.attribs.rowspan, 10) || 1));
      if ((cells += w * h) > 250000 || rowIndex > 20000 || j + w > 1000)
        throw new DataError('LIMIT', '表格尺寸超过安全范围。');
      for (let i = rowIndex; i < rowIndex + h; i++) {
        const r = (rows[i] ??= []);
        for (let c = j; c < j + w; c++) r[c] = '';
      }
      row[j] = text(td).slice(0, 1800);
      j += w;
    }
    rowIndex++;
  }
  return rows.slice(0, rowIndex).map((r) => Array.from(r, (x) => x ?? ''));
}
export const leafTables = (root: Root) =>
  all(root, 'table').filter((t) => !first(t, 'table') && first(t, 'tr'));
export function paragraphs(root: Root) {
  const arr = all(root, 'p,li,h2,h3,h4')
    .filter((p) => !first(p, 'p,li'))
    .map(text)
    .filter(Boolean);
  if (!arr.length && text(root)) arr.push(text(root));
  return arr.flatMap((p) => p.match(/.{1,1200}/gu) ?? []);
}
export function tableRows(
  matrix: string[][],
  v: { q?: string; page: number; limit: number },
  extra: Row = {},
  head = 4,
): Payload {
  if (!matrix.length) return changed('没有找到可读取的行。');
  const rows = matrix
    .map((cells, i) => ({ row: i + 1, cells }))
    .filter((r) => r.cells.some(Boolean) && match(r.cells.join(' '), v.q));
  return slice(rows, v, {
    meta: { ...extra, firstRows: matrix.slice(0, head), sourceRows: matrix.length },
    notes: ['行号从 1 开始，firstRows 是原表前几行，可能包含数据。空格和合并单元格保留为空，不等于零。'],
  });
}
