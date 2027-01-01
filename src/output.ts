import type { Result, Row } from './core.js';
function flat(rows: Row[], start = 1) {
  return rows.map((r) => {
    const item: Row = {};
    for (const [key, value] of Object.entries(r)) {
      if (key === 'cells' && Array.isArray(value))
        value.forEach((v, i) => {
          item['C' + (i + start)] = v;
        });
      else item[key] = value;
    }
    return item;
  });
}
function columns(rows: Row[]) {
  return [...new Set(rows.flatMap((r) => Object.keys(r)))];
}
function display(x: unknown) {
  return x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x);
}
function csvValue(x: unknown) {
  let value = display(x);
  // Preserve numeric signs while neutralizing spreadsheet expressions from external document text.
  if (
    typeof x === 'string' &&
    (/^[\t\r\n]/.test(x) ||
      (/^[\s\u0000-\u001f]*[=+@\-＝＋－＠]/.test(x) && !/^[-+]?\d+(?:\.\d+)?$/.test(x)))
  )
    value = "'" + value;
  return '"' + value.replaceAll('"', '""') + '"';
}
export function toCSV(result: Result, options: { bom?: boolean; includeSource?: boolean } = {}) {
  const rows = flat(result.rows, Number(result.meta?.column ?? 1));
  if (options.includeSource !== false) {
    const urls = new Map(result.sources.map((r) => [r.url, r.retrievedAt]));
    const fallback = result.sources.at(-1)?.url ?? '';
    for (const r of rows) {
      const from = typeof r.url === 'string' ? r.url : fallback;
      r.sourceUrl = from;
      r.sourcePublisher = result.publisher;
      r.retrievedAt = urls.get(from) ?? (result.sources.length === 1 ? result.sources[0].retrievedAt : '');
      if (result.sources.length > 1 && !r.url) r.sourceUrls = result.sources.map((s) => s.url);
    }
  }
  const cols = columns(rows);
  const values = [cols, ...rows.map((r) => cols.map((k) => r[k]))];
  return (
    (options.bom === false ? '' : '\ufeff') +
    values.map((r) => r.map(csvValue).join(',')).join('\r\n') +
    '\r\n'
  );
}
function md(x: unknown) {
  return display(x)
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/\n/g, ' ')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]');
}
export function toMarkdown(result: Result) {
  const rows = flat(result.rows, Number(result.meta?.column ?? 1)),
    keys = columns(rows);
  const line = (r: unknown[]) => '| ' + r.map(md).join(' | ') + ' |';
  return [
    '## ' + md(result.title),
    '',
    md(result.publisher) + ' · ' + result.count + ' 条',
    '',
    ...(keys.length
      ? [line(keys), line(keys.map(() => '---')), ...rows.map((r) => line(keys.map((k) => r[k])))]
      : ['无匹配记录']),
    '',
    ...(result.meta ? ['**表头与范围**', '', md(result.meta), ''] : []),
    ...result.notes.map((n) => '- ' + md(n)),
    '',
    '### 来源',
    '',
    ...result.sources.map(
      (s) =>
        '- ' +
        md(s.label ?? s.mode) +
        ' · <' +
        encodeURI(s.url).replaceAll('%25', '%') +
        '> · ' +
        s.retrievedAt,
    ),
    '',
  ].join('\n');
}
