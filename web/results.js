import { toCSV, toMarkdown, toTSV } from './output.js';
import {
  $,
  el,
  empty,
  link,
  txt,
  option,
  press,
  fmt,
  fieldName,
  modes,
  normalize,
  download,
  local,
  notify,
  stringify,
} from './ui.js';

const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });
function valueOrder(a, b, dir) {
  const absent = (x) => x == null || x === '';
  if (absent(a) || absent(b)) return Number(absent(a)) - Number(absent(b));
  if ([a, b].every((x) => typeof x === 'number' || /^[-+]?\d+(\.\d+)?$/.test(x)))
    return dir * (Number(a) - Number(b));
  const time = (x) => String(x).replace(/([上中下])旬$/, (_, p) => '上中下'.indexOf(p));
  return dir * collator.compare(time(a), time(b));
}
function flat(row, start) {
  if (!Array.isArray(row.cells)) return row;
  const { cells, ...out } = row;
  cells.forEach((v, i) => {
    out['C' + (i + start)] = v;
  });
  return out;
}
function cell(td, k, r, numeric, open) {
  const x = r[k];
  if (k === 'table' && open && r.id && x) {
    const b = el('button', 'open-table', '表 ' + x + ' ›');
    b.title = '在查询台打开原表';
    b.onclick = () => open(r.id, x);
    td.append(b);
    return;
  }
  if (typeof x === 'string' && /^https?:\/\//.test(x)) {
    td.append(link((k === 'url' ? '原文' : fieldName(k)) + ' ↗', x));
    return;
  }
  if (x == null) {
    td.textContent = '—';
    td.title = '数据未提供';
    return;
  }
  const s =
    typeof x === 'object'
      ? JSON.stringify(x)
      : typeof x === 'number' && !['year', 'id', 'code'].includes(k)
        ? fmt(x)
        : String(x);
  td.textContent = s;
  td.className = numeric ? 'num' : s.length > 24 ? 'long' : '';
}
function metadata(data) {
  const meta = empty($('meta'));
  meta.append(el('h3', '', '数据说明'));
  for (const n of data.notes) meta.append(el('p', '', n));
  if (data.meta) meta.append(el('h3', '', '表头与范围'), el('pre', '', stringify(data.meta)));
  const links = el('ol');
  for (const s of data.sources) {
    const item = el('li');
    item.append(
      link((s.label || s.url) + ' ↗', s.url),
      el('small', '', modes[s.mode] + ' · ' + s.retrievedAt),
    );
    links.append(item);
  }
  meta.append(el('h3', '', '来源记录 · ' + data.sources.length), links);
  const n = empty($('notes')),
    first = data.sources[0];
  if (first) {
    n.append(
      link(data.publisher + ' ↗', first.url),
      document.createTextNode(' · ' + modes[first.mode] + ' · ' + data.sources.length + ' 条来源记录'),
    );
  } else n.append(el('span', '', data.publisher));
  for (const note of data.notes) n.append(el('p', '', note));
}
const formats = {
  csv: ['text/csv', toCSV],
  json: ['application/json', stringify],
  md: ['text/markdown', toMarkdown],
  tsv: ['text/tab-separated-values', toTSV],
};
function exportsFor(get) {
  const modal = $('download-modal'),
    scope = $('scope'),
    format = $('export-format');
  let controller;
  function stop() {
    controller?.abort();
    controller = null;
    $('download').disabled = false;
    txt('download', '下载文件');
  }
  modal.onclose = stop;
  $('cancel-download').onclick = () => modal.close();
  function describe() {
    const { data } = get();
    const label =
      scope.value === 'all'
        ? '导出所有匹配页，使用上次运行的查询参数，不包含页内筛选和排序。'
        : scope.value === 'view'
          ? '导出当前页可见行和排序。'
          : '按原始顺序导出本次返回的完整结果。';
    txt(
      'export-help',
      label +
        (local(data)
          ? data.pagination?.total > 5000
            ? '超过 5,000 行时请先缩小查询范围。'
            : ''
          : '联网数据按页导出。'),
    );
  }
  scope.onchange = describe;
  $('export').onclick = () => {
    const { data, rows, changed, view } = get();
    empty(scope);
    if (changed && rows.length) option(scope, 'view', '当前表格 · ' + rows.length + ' 条（筛选与排序后）');
    option(scope, 'page', '原始结果 · 本页 ' + data.count + ' 条');
    if (local(data) && data.pagination?.total > data.count && data.pagination.total <= 5000)
      option(scope, 'all', '全部匹配 · ' + fmt(data.pagination.total) + ' 条（离线）');
    if (view === 'json') scope.value = 'page';
    format.value = view === 'json' || !data.count ? 'json' : 'csv';
    txt('export-error', '');
    describe();
    modal.showModal();
  };
  $('download-form').onsubmit = async (e) => {
    e.preventDefault();
    if (controller) return;
    const { data, args, rows, sort } = get();
    const c = (controller = new AbortController());
    const type = format.value,
      range = scope.value;
    try {
      let result = data;
      if (range === 'all') {
        $('download').disabled = true;
        txt('download', '正在汇总…');
        const res = await fetch('/api/collect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: data.tool, args }),
          signal: c.signal,
        });
        result = await res.json();
        if (c.signal.aborted) return;
        if (!res.ok) throw Error(result.error?.message || '未能汇总，请缩小范围。');
      } else if (range === 'view') {
        result = {
          ...data,
          rows,
          count: rows.length,
          meta: {
            ...data.meta,
            view: {
              page: data.pagination?.page ?? 1,
              originalCount: data.count,
              field: $('row-field').value || null,
              filter: $('row-query').value,
              sort,
            },
          },
          notes: ['仅导出页内筛选和排序后的行，来源列表保留原始页的范围。', ...data.notes],
        };
        delete result.pagination;
      }
      const [mime, encode] = formats[type];
      const suffix =
        range === 'all' ? 'all' : 'p' + (data.pagination?.page ?? 1) + (range === 'view' ? '-view' : '');
      download(data.tool + '-' + suffix + '.' + type, encode(result), mime);
      modal.close();
    } catch (err) {
      if (!c.signal.aborted) txt('export-error', err.message);
    } finally {
      if (controller === c) stop();
    }
  };
  $('copy-table').onclick = async () => {
    const { data, rows } = get();
    try {
      await navigator.clipboard.writeText(toTSV({ ...data, rows }));
      notify('已复制 ' + rows.length + ' 条，可粘贴到电子表格');
    } catch {
      notify('无法访问剪贴板，请用“导出”下载 TSV。');
    }
  };
}
export function initResults(openTable) {
  let data,
    args,
    sort,
    rows = [],
    view = 'table',
    searchOpen = false;
  const input = $('row-query'),
    field = $('row-field'),
    mount = $('table');
  const get = () => ({ data, args, sort, rows, view, changed: !!sort || !!input.value.trim() });
  exportsFor(get);
  function renderTable(focus) {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    const all = data.rows.map((r) => ({ original: r, display: flat(r, data.meta?.column ?? 1) }));
    const keys = [...new Set(all.flatMap((r) => Object.keys(r.display)))].filter(
      (k) => !['sourceId', 'sourceIds'].includes(k),
    );
    if (!field.options.length) {
      option(field, '', '所有列');
      for (const k of keys) option(field, k, fieldName(k, data.tool));
    }
    const searchKeys = field.value ? [field.value] : keys;
    const selected = all.filter(({ display }) => {
      if (!terms.length) return true;
      const text = normalize(
        searchKeys
          .map((k) => display[k])
          .map((x) =>
            x == null
              ? ''
              : typeof x === 'object'
                ? JSON.stringify(x)
                : typeof x === 'number'
                  ? x + ' ' + fmt(x)
                  : x,
          )
          .join(' '),
      );
      return terms.every((word) => text.includes(word));
    });
    if (sort) selected.sort((a, b) => valueOrder(a.display[sort.key], b.display[sort.key], sort.dir));
    rows = selected.map((e) => e.original);
    const scroll = mount.scrollLeft;
    empty(mount);
    mount.tabIndex = 0;
    mount.setAttribute('role', 'region');
    mount.setAttribute('aria-label', '可横向滚动的查询结果');
    $('copy-table').disabled = !rows.length;
    txt('row-total', rows.length + ' / ' + data.count + ' 条');
    const p = data.pagination;
    txt(
      'page-desc',
      (p ? '第 ' + p.page + ' 页 · ' : '') +
        (terms.length ? '筛选后 ' + rows.length + ' / ' : '') +
        data.count +
        ' 条' +
        (p?.total != null ? ' · 共 ' + fmt(p.total) + ' 条' : ''),
    );
    if (!rows.length) {
      mount.append(
        el(
          'p',
          'empty',
          data.count ? '本页无匹配内容，可重置筛选。' : '当前条件没有匹配记录，请修改条件或页码后再试。',
        ),
      );
      return;
    }
    const numeric = keys.map((k) => all.some((r) => typeof r.display[k] === 'number'));
    const table = el('table');
    table.setAttribute('aria-label', data.title);
    const head = table.createTHead().insertRow(),
      body = table.createTBody();
    let toFocus;
    keys.forEach((k, i) => {
      const title = fieldName(k, data.tool);
      const h = el('th', numeric[i] ? 'num' : '');
      h.scope = 'col';
      const active = sort?.key === k;
      const b = el('button', '', title);
      b.title = title + ' · ' + k + ' · 点击切换升序、降序或原序';
      if (active) h.setAttribute('aria-sort', sort.dir === 1 ? 'ascending' : 'descending');
      const arrow = el('span', 'sort', active ? (sort.dir === 1 ? '↑' : '↓') : '↕');
      arrow.setAttribute('aria-hidden', 'true');
      b.append(arrow);
      b.onclick = () => {
        sort = !active ? { key: k, dir: 1 } : sort.dir === 1 ? { key: k, dir: -1 } : null;
        renderTable(k);
      };
      if (k === focus) toFocus = b;
      h.append(b);
      head.append(h);
    });
    for (const { display } of selected) {
      const tr = body.insertRow();
      keys.forEach((k, i) =>
        cell(
          tr.insertCell(),
          k,
          display,
          numeric[i],
          ['cn_table_catalog', 'cn_stat_find_rows'].includes(data.tool) ? openTable : null,
        ),
      );
    }
    mount.append(table);
    mount.scrollLeft = scroll;
    toFocus?.focus({ preventScroll: true });
  }
  function setView(next) {
    view = next;
    for (const v of ['table', 'meta', 'json']) $(v).hidden = v !== view;
    for (const b of $('views').children) press(b, b.dataset.view === view);
    $('find-row').hidden = $('copy-table').hidden = view !== 'table';
    $('row-tools').hidden = view !== 'table' || !searchOpen;
    if (data && view === 'json') txt('json', stringify(data));
  }
  $('find-row').onclick = () => {
    searchOpen = !searchOpen;
    $('find-row').setAttribute('aria-expanded', String(searchOpen));
    $('row-tools').hidden = !searchOpen;
    if (searchOpen) input.focus();
    else {
      field.value = '';
      input.value = '';
      renderTable();
    }
  };
  $('clear-rows').onclick = () => {
    sort = null;
    field.value = '';
    input.value = '';
    renderTable();
    input.focus();
  };
  input.oninput = () => renderTable();
  field.onchange = () => renderTable();
  for (const a of $('views').children) a.onclick = () => setView(a.dataset.view);
  return (result, parameters, fresh) => {
    data = result;
    args = parameters;
    empty(field);
    sort = null;
    input.value = '';
    searchOpen = false;
    $('find-row').setAttribute('aria-expanded', 'false');
    $('back').disabled = !data.pagination || data.pagination.page <= 1;
    $('next').disabled = !data.pagination?.hasMore;
    setView(fresh ? 'table' : view);
    mount.scrollLeft = 0;
    mount.scrollTop = 0;
    renderTable();
    metadata(data);
  };
}
