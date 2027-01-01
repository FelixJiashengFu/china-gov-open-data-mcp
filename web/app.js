import { toCSV } from './output.js';
const $ = (id) => document.getElementById(id);
const el = (tag, cls = '', text = '') => {
  const a = document.createElement(tag);
  if (cls) a.className = cls;
  if (text !== undefined) a.textContent = text;
  return a;
};
const link = (s, href) => {
  try {
    const u = new URL(href);
    if (['http:', 'https:'].includes(u.protocol) && !u.username && !u.password) {
      const a = el('a', '', s);
      a.href = u.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    }
  } catch {}
  return el('span', '', s);
};
const txt = (id, value) => ($(id).textContent = value);
const press = (b, x) => b.setAttribute('aria-pressed', String(x));
const fmt = (v) => Number(v).toLocaleString('zh-CN', { maximumFractionDigits: 6 });
const empty = (tag) => {
  tag.replaceChildren();
  return tag;
};
const option = (target, value, title) => {
  const a = el('option', '', title);
  a.value = value;
  target.append(a);
};
const stringify = (x) => JSON.stringify(x, null, 2);
const local = (t) => ['snapshot', 'directory', 'analysis'].includes(t.kind);
const keyMap = {
  q: '关键词',
  page: '页码',
  limit: '每页条数',
  sourcePage: '官网页码',
  from: '起始日',
  to: '截止日',
  year: '年份',
  title: '标题',
  series: '系列',
  startYear: '起始年份',
  endYear: '结束年份',
  topic: '主题代码',
  url: '原文网址',
  field: '检索范围',
  id: '数据编号',
  table: '表序号',
  list: '仅查目录',
  published: '发布日期',
  order: '排序',
  sortBy: '排序指标',
  crop: '作物',
  category: '品目',
  scope: '范围',
  type: '类型',
  market: '住宅类型',
  indicator: '指标',
  station: '站点代号',
  province: '省份',
  region: '地区',
  regions: '地区列表',
  metrics: '指标列表',
  areas: '地区代码',
  city: '城市',
  offset: '期次偏移',
  period: '统计期',
  sheet: '工作表编号',
  column: '起始列',
  width: '列数',
  attachment: '附件编号',
  buyer: '采购人',
  month: '月份',
  quarter: '季度',
  basis: '对比基准',
  includeCities: '列出城市',
  direction: '排列方式',
  revision: '修订口径',
  frequency: '频率',
  line: '线路',
  currency: '币种',
  source: '来源',
  product: '产品与规格',
  price: '本期价格',
  change: '比上期涨跌',
  changePct: '涨跌幅 (%)',
  unit: '单位',
  label: '指标',
  value: '数值',
  area: '区域',
  publication: '公布日期',
  number: '标准号',
  name: '名称',
  code: '代码',
  section: '章节',
  classification: '类别',
  status: '状态',
  date: '日期',
  time: '时间',
  agency: '机构',
  title2: '标题',
  effective: '实施日期',
  documentNumber: '文号',
  summary: '摘要',
  format: '格式',
  issuer: '发文单位',
  paragraph: '段落',
  content: '内容',
  row: '原行号',
  firstCell: '首列',
  population: '人口（人）',
  age65PlusPct: '65岁及以上 (%)',
  schoolYears: '平均受教育年限（年）',
  legalEntities10k: '法人单位（万个）',
  employees10k: '单位从业人员（万人）',
  sexRatio: '性别比',
  sharePct: '人口比重 (%)',
  age0to14Pct: '0–14岁 (%)',
  malePct: '男性 (%)',
  femalePct: '女性 (%)',
  cnyPerUnit: '人民币 / 外币',
  quotePer100: '每百单位中间价',
  base: '基准币种',
  quote: '报价币种',
  condition: '天气现象',
  temperatureC: '气温 (°C)',
  feelsLikeC: '体感 (°C)',
  rainMm: '降水 (mm)',
  humidityPct: '湿度 (%)',
  windDirection: '风向',
  windLevel: '风力',
  windSpeedMs: '风速 (m/s)',
  day: '白天',
  dayC: '日间 (°C)',
  night: '夜间',
  nightC: '夜间 (°C)',
  pmi: '制造业 PMI',
  production: '生产',
  orders: '新订单',
  inventory: '原材料库存',
  employees: '从业人员',
  delivery: '供应商配送时间',
  cpiYoyPct: 'CPI 同比 (%)',
  ppiYoyPct: 'PPI 同比 (%)',
  industryYoyPct: '工业同比 (%)',
  retailYoyPct: '社零同比 (%)',
  rising: '上涨（城）',
  falling: '下降（城）',
  unchanged: '持平（城）',
  missing: '缺失',
  momIndex: '环比指数',
  yoyIndex: '同比指数',
  averageIndex: '累计平均指数',
  yoyPct: '同比 (%)',
  momPct: '环比 (%)',
  yearToDateYoyPct: '累计同比 (%)',
  cumulativeYoyPct: '累计同比 (%)',
  monthlyYoyPct: '当月同比 (%)',
  yearToDate: '累计值',
  output10kt: '产量（万吨）',
  areaKha: '播种面积（千公顷）',
  yieldKgHa: '单产（公斤/公顷）',
  spending100m: '研发经费（亿元）',
  intensityPct: '投入强度 (%)',
  sourceId: '出处编号',
  url2: '来源',
  revenue: '营业收入',
  cost: '营业成本',
  profit: '利润',
  industry: '行业',
  curve: '曲线名称',
  tableTitle: '表名',
};
const valueMap = {
  gdp: '国内生产总值',
  growth: 'GDP 实际增速',
  perCapitaGDP: '人均 GDP',
  primary: '第一产业',
  secondary: '第二产业',
  tertiary: '第三产业',
  income: '人均可支配收入',
  spending: '人均消费支出',
  rd: '研究与试验发展经费',
  release: '年度公报',
  final2025: '2025 最终核实',
  content: '正文',
  number: '文号',
  title: '标题',
  money: '货币供应量',
  exchange: '汇率',
  shibor: 'Shibor',
  treasury: '国债收益率',
  credit_cny: '人民币信贷',
  financing_stock: '社融存量',
  financing_flow: '社融增量',
  central_balance: '货币当局资产负债表',
  cgpi: '企业商品价格指数',
  reserves: '官方储备资产',
  desc: '降序',
  asc: '升序',
  official: '官方顺序',
};
const modes = { live: '联网读取', cache: '缓存', snapshot: '随附快照', reference: '入口导航' };
const featured = [
  'cn_material_prices',
  'cn_macro_panel',
  'cn_region_compare',
  'cn_policy_state_council',
  'cn_standard_search',
  'cn_procurement_search',
  'cn_annual_series',
  'cn_pbc_series',
  'cn_safe_parity',
  'cn_house_price_series',
  'cn_weather_forecast',
  'cn_rd_by_region',
  'cn_table_catalog',
  'cn_regulation_search',
];
let cli = 'dist/cli.js',
  full = false;
let current,
  tools = [],
  labels = {},
  saved = new Set(),
  filter = 'all-tools',
  data = null,
  params = {},
  running,
  chartData = null,
  visibleView = 'table';
const paramsOf = () =>
  current.name === 'cn_material_prices' ? { q: '电解铜', limit: 34 } : structuredClone(current.example);
try {
  saved = new Set(JSON.parse(localStorage.getItem('cn-data-starred') || '[]'));
} catch {}
function setFilter(id) {
  filter = id;
  for (const i of ['all-tools', 'favorites', 'offline']) press($(i), i === filter);
  list();
}
function list() {
  const words = $('search').value.normalize('NFKC').toLowerCase().trim().split(/\s+/);
  const sort = new Map(featured.map((n, i) => [n, i]));
  const found = tools
    .filter(
      (t) =>
        (filter !== 'favorites' || saved.has(t.name)) &&
        (filter !== 'offline' || local(t)) &&
        (!$('topic').value || $('topic').value === t.topic) &&
        (!$('kind').value || $('kind').value === t.kind) &&
        words.every((w) => t.token.includes(w)),
    )
    .sort((a, b) => (sort.get(a.name) ?? 500) - (sort.get(b.name) ?? 500));
  txt('total', found.length + ' 项');
  const nav = empty($('tools'));
  let section = '';
  for (const t of found) {
    const group = sort.has(t.name) ? '常用查询' : '更多查询';
    if (section !== group) {
      section = group;
      nav.append(el('h3', '', group));
    }
    const btn = el('button');
    btn.type = 'button';
    btn.dataset.name = t.name;
    btn.title = t.title + ' · ' + t.name;
    btn.setAttribute('aria-current', String(current?.name === t.name));
    btn.append(
      el('span', '', t.title),
      el('i', local(t) ? 'local' : '', local(t) ? '离线' : '联网'),
      el('small', '', t.publisher + ' · ' + labels[t.kind]),
    );
    btn.onclick = () => {
      choose(t);
      toggleMenu(false);
      $('content').focus({ preventScroll: true });
    };
    nav.append(btn);
  }
  if (!found.length)
    nav.append(
      el(
        'p',
        'empty',
        filter === 'favorites'
          ? '还没有符合条件的收藏。点击查询标题旁的星号收藏。'
          : '没有匹配结果。试试缩短关键词或取消筛选。',
      ),
    );
}
function choose(t, initial = false) {
  if (running) running.abort();
  running = undefined;
  current = t;
  data = null;
  params = {};
  chartData = null;
  txt('crumb', t.topic);
  txt('agency', t.publisher);
  txt('tag', labels[t.kind]);
  txt('title', t.title);
  txt('description', t.description);
  document.title = t.title + ' · 观数';
  $('output').hidden = true;
  press($('pin'), saved.has(t.name));
  $('pin').title = saved.has(t.name) ? '移除收藏' : '收藏当前工具';
  for (const a of $('tools').querySelectorAll('button[data-name]'))
    a.setAttribute('aria-current', String(a.dataset.name === t.name));
  renderInputs(paramsOf());
  setView('table');
  state('');
  window.scrollTo(0, 0);
  if (!initial) history.replaceState(null, '', '#' + t.name);
  if (local(t)) runQuery();
  else state('已填入示例。点击运行查询时，参数将发送至对应的数据源。');
}
function toggleMenu(b) {
  document.body.classList.toggle('side-open', b);
  $('menu').setAttribute('aria-expanded', String(b));
  if (b) {
    $('search').focus();
    $('content').inert = true;
  } else {
    $('content').inert = false;
  }
}
function control(name, p, val, required) {
  const enums = p.enum ?? p.anyOf?.map((x) => x.const);
  const isSelect = enums || p.type === 'boolean';
  const primary = [
    'page',
    'limit',
    'year',
    'table',
    'sourcePage',
    'width',
    'offset',
    'sheet',
    'quantity',
    'column',
    'month',
    'quarter',
    'attachment',
  ].includes(name)
    ? 'narrow'
    : ['array'].includes(p.type) || ['url', 'q', 'id'].includes(name)
      ? 'wide'
      : '';
  const label = el('label', 'control ' + primary);
  const cap = el('span', '', (keyMap[name] ?? name) + (required ? ' *' : ''));
  label.append(cap);
  const item = el(isSelect ? 'select' : 'input');
  item.name = name;
  item.required = required;
  if (isSelect) {
    if (val == null || (p.default === undefined && !required)) option(item, '', '不限');
    if (p.type === 'boolean') {
      option(item, 'true', '是');
      option(item, 'false', '否');
    } else for (const e of enums) option(item, e, valueMap[e] ?? keyMap[e] ?? e);
  } else {
    item.type =
      p.format === 'date'
        ? 'date'
        : p.type === 'integer' || p.type === 'number'
          ? 'number'
          : name === 'url'
            ? 'url'
            : 'text';
    if (p.minimum !== undefined) item.min = p.minimum;
    if (p.maximum !== undefined) item.max = p.maximum;
    if (p.maxLength) item.maxLength = p.maxLength;
    item.placeholder =
      p.type === 'array' ? '用英文或中文逗号分隔' : (p.description ?? (required ? '必填' : '可选'));
  }
  item.value = Array.isArray(val) ? val.join('，') : (val ?? '');
  item.title = [
    p.description,
    p.items?.enum ? '可用值 ' + p.items.enum.join('，') : '',
    p.minimum != null ? '范围 ' + p.minimum + '–' + p.maximum : '',
  ]
    .filter(Boolean)
    .join(' · ');
  label.append(item);
  return label;
}
function advanced(show) {
  $('more').hidden = !show;
  txt('advanced', show ? '收起参数' : '更多参数');
  $('advanced').setAttribute('aria-expanded', String(show));
}
function renderInputs(values) {
  const { properties: props, required = [] } = current.inputSchema,
    keys = Object.keys(props);
  const main = empty($('fields')),
    rest = empty($('more'));
  const score = (k) =>
    required.includes(k)
      ? 0
      : k in values && k !== 'limit'
        ? 1
        : [
              'q',
              'indicator',
              'crop',
              'series',
              'city',
              'province',
              'year',
              'period',
              'regions',
              'market',
              'sheet',
              'table',
              'scope',
            ].includes(k)
          ? 2
          : k === 'limit'
            ? 3
            : 4;
  keys.sort((a, b) => score(a) - score(b));
  for (const k of keys) {
    const field = control(k, props[k], values[k] ?? props[k].default, required.includes(k));
    (keys.length <= 3 || score(k) === 0 || (main.children.length < 3 && score(k) < 4) ? main : rest).append(
      field,
    );
  }
  if (!main.children.length && rest.children.length) main.append(rest.children[0]);
  $('advanced').hidden = !rest.children.length;
  advanced(false);
}
function readArgs() {
  const obj = {},
    props = current.inputSchema.properties,
    req = current.inputSchema.required ?? [];
  for (const input of $('form').querySelectorAll('input,select')) {
    const k = input.name,
      v = input.value.trim(),
      p = props[k];
    if ((!v && req.includes(k)) || !input.checkValidity()) {
      if (input.closest('#more')) advanced(true);
      input.focus();
      input.reportValidity();
      throw Error('请检查“' + (keyMap[k] ?? k) + '”的内容与允许范围。');
    }
    if (v === '') continue;
    if (p.type === 'array')
      obj[k] = v
        .split(/[，,、]/)
        .map((x) => x.trim())
        .filter(Boolean);
    else if (p.type === 'number' || p.type === 'integer' || typeof p.anyOf?.[0]?.const === 'number')
      obj[k] = Number(v);
    else if (p.type === 'boolean') obj[k] = v === 'true';
    else obj[k] = v;
  }
  return obj;
}
function state(message = '', kind = '') {
  $('status').className = kind;
  txt('status', message);
  $('form').setAttribute('aria-busy', String(kind === 'loading'));
  $('submit').querySelector('span').textContent = kind === 'loading' ? '停止查询' : '运行查询';
}
async function runQuery() {
  if (running) {
    running.abort();
    running = undefined;
    state('已停止查询。');
    return;
  }
  const controller = new AbortController();
  running = controller;
  try {
    const args = readArgs();
    const name = current.name;
    state(
      local(current) ? '正在读取本地数据…' : '正在读取 ' + current.publisher + ' 的公开资料…',
      'loading',
    );
    $('output').hidden = true;
    chartData = null;
    data = null;
    const response = await fetch('/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, args }),
      signal: controller.signal,
    });
    const r = await response.json();
    if (running !== controller) return;
    if (!response.ok)
      throw Error([r.error?.message, r.error?.hint].filter(Boolean).join(' ') || '未能取得查询结果。');
    data = r;
    params = args;
    state();
    renderResult();
  } catch (e) {
    if (running === controller) state(e.message, 'issue');
  } finally {
    if (running === controller) running = undefined;
  }
}
function setView(view) {
  visibleView = view;
  for (const v of ['table', 'meta', 'json']) $(v).hidden = v !== view;
  for (const b of $('views').children) press(b, b.dataset.view === view);
  if (data && view === 'json') txt('json', stringify(data));
}
function renderTable() {
  const rows = data.rows;
  const mount = empty($('table'));
  mount.tabIndex = 0;
  mount.setAttribute('aria-label', '可横向滚动的查询结果');
  if (!rows.length) {
    mount.append(el('p', 'empty', '当前条件没有匹配记录。请修改条件或页码后再试。'));
    return;
  }
  const matrix = rows.some((r) => Array.isArray(r.cells));
  const view = rows.map((r) => {
    if (!matrix) return r;
    const obj = { row: r.row };
    r.cells.forEach((v, i) => {
      obj['C' + (i + (data.meta?.column ?? 1))] = v;
    });
    return obj;
  });
  const keys = [...new Set(view.flatMap((x) => Object.keys(x)))].filter(
    (k) => !['sourceIds', 'sourceId'].includes(k),
  );
  const tbl = el('table');
  const head = tbl.createTHead().insertRow();
  const body = tbl.createTBody();
  const nums = keys.map((k) => view.some((x) => typeof x[k] === 'number'));
  keys.forEach((k, i) => {
    const h = el(
      'th',
      nums[i] ? 'num' : '',
      k === 'category'
        ? '分类'
        : k === 'url'
          ? '来源'
          : k === 'month' && data.tool.includes('series')
            ? '当月值'
            : k === 'q'
              ? '关键词'
              : (keyMap[k] ?? k),
    );
    h.title = k;
    h.scope = 'col';
    head.append(h);
  });
  for (const r of view) {
    const tr = body.insertRow();
    keys.forEach((k, i) => {
      const td = tr.insertCell();
      const x = r[k];
      if (typeof x === 'string' && /^https?:\/\//.test(x)) {
        td.append(link(k === 'url' ? '原文 ↗' : k + ' ↗', x));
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
          : typeof x === 'number' && k !== 'year' && k !== 'id'
            ? fmt(x)
            : String(x);
      td.textContent = s;
      td.className = nums[i] ? 'num' : s.length > 23 ? 'long' : '';
    });
  }
  mount.append(tbl);
}
function renderMeta() {
  const meta = empty($('meta'));
  meta.append(el('h3', '', '数据说明'));
  if (data.notes.length) for (const n of data.notes) meta.append(el('p', '', n));
  if (data.meta) {
    meta.append(el('h3', '', '表头与范围'), el('pre', '', stringify(data.meta)));
  }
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
      document.createTextNode(
        ' · ' +
          modes[first.mode] +
          ' · ' +
          first.retrievedAt.slice(0, 10) +
          ' · ' +
          data.sources.length +
          ' 条来源记录',
      ),
    );
  } else n.append(el('span', '', data.publisher));
  for (const note of data.notes) n.append(el('p', '', note));
}
function renderResult() {
  $('output').hidden = false;
  setView(visibleView);
  renderTable();
  renderMeta();
  prepareChart();
  const p = data.pagination;
  txt(
    'page-desc',
    (p ? '第 ' + p.page + ' 页 · ' : '') +
      data.count +
      ' 条' +
      (p?.total != null ? ' / 共 ' + fmt(p.total) + ' 条' : ''),
  );
  $('back').disabled = !p || p.page <= 1;
  $('next').disabled = !p?.hasMore;
  $('csv').disabled = !data.rows.length;
  $('save').disabled = false;
}

function prepareChart() {
  $('plot').hidden = true;
  const r = data.rows;
  chartData = null;
  if (r.length < 2) return;
  const dim = ['year', 'period', 'date', 'time', 'end_of_day', 'end_of_date'].find(
    (k) => r.every((x) => x[k] != null) && new Set(r.map((x) => x[k])).size === r.length,
  );
  const cat = ['name', 'region', 'product', 'city', 'market', 'indicator', 'place', 'index'].find(
    (k) => r.every((x) => typeof x[k] === 'string') && new Set(r.map((x) => x[k])).size === r.length,
  );
  if (!dim && (!cat || r.length > 35)) return;
  const metric = empty($('metric'));
  const keys = Object.keys(r[0]).filter(
    (k) =>
      ![
        'id',
        'year',
        'row',
        'quarter',
        'code',
        'page',
        'monthId',
        'index',
        'rows',
        'table',
        'period',
      ].includes(k) && r.filter((x) => typeof x[k] === 'number' && Number.isFinite(x[k])).length > 1,
  );
  if (!keys.length) return;
  if (
    new Set(r.map((x) => x.unit).filter(Boolean)).size > 1 ||
    new Set(r.map((x) => x.currency).filter(Boolean)).size > 1
  )
    return;
  if (
    dim &&
    ['product', 'indicator', 'market', 'area', 'sv'].some(
      (key) => new Set(r.map((x) => x[key]).filter(Boolean)).size > 1,
    )
  )
    return;
  const labelKey = dim || cat;
  let rows = [...r];
  const norm = (x) => String(x).replace('上旬', '01').replace('中旬', '02').replace('下旬', '03');
  if (dim) rows.sort((a, b) => norm(a[labelKey]).localeCompare(norm(b[labelKey])));
  chartData = { keys, rows, labelKey, line: !!dim };
  for (const key of keys) option(metric, key, keyMap[key] ?? key);
  $('plot').hidden = false;
  draw();
}
const ns = 'http://www.w3.org/2000/svg';
function svg(tag, atts = {}, text) {
  const s = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(atts)) s.setAttribute(key, String(value));
  if (text !== undefined) s.textContent = text;
  return s;
}
function draw() {
  if (!chartData || $('plot').hidden || $('output').hidden) return;
  const wrap = empty($('svgbox')),
    width = wrap.clientWidth,
    height = wrap.clientHeight;
  if (width < 1) return;
  const { rows, labelKey, line } = chartData,
    k = $('metric').value;
  const valid = rows.filter((x) => typeof x[k] === 'number');
  if (!valid.length) return;
  const label = (x) => String(x[labelKey]).replace(/(\d{4})-(\d{2})([上中下])旬/, '$1.$2$3');
  const values = valid.map((x) => x[k]),
    xmin = Math.min(...values),
    xmax = Math.max(...values);
  const spread = xmax - xmin || Math.abs(xmax) * 0.1 || 1;
  const lo = line ? xmin - spread * 0.09 : Math.min(0, xmin),
    hi = line ? xmax + spread * 0.09 : Math.max(0, xmax) || 1;
  const mag = 10 ** Math.floor(Math.log10((hi - lo) / 4));
  const step = mag * ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((x) => x * mag >= (hi - lo) / 4) ?? 10);
  const min = Math.floor(lo / step) * step,
    max = Math.ceil(hi / step) * step,
    tickCount = Math.max(1, Math.round((max - min) / step));
  const axisFmt = (v) =>
    Math.abs(v) >= 1e7
      ? Number((v / 1e6).toFixed(2)) + 'M'
      : fmt(Number(v.toFixed(spread < 0.1 ? 5 : spread < 2 ? 3 : spread < 50 ? 2 : spread < 150 ? 1 : 0)));
  const left = Math.min(80, Math.max(39, Math.max(axisFmt(min).length, axisFmt(max).length) * 7.1 + 11));
  const right = width - 14,
    top = 12,
    bottom = height - 28,
    n = rows.length;
  const x = (i) => left + (right - left) * (line ? i / (n - 1) : (i + 0.5) / n);
  const y = (v) => bottom - ((bottom - top) * (v - min)) / (max - min);
  const chart = svg('svg', {
    viewBox: '0 0 ' + width + ' ' + height,
    tabindex: 0,
    role: 'img',
    'aria-label':
      (keyMap[k] ?? k) + '，' + (line ? '趋势图' : '柱状图') + '。方向键切换数据点，详细数值见下方数据表。',
  });
  const defs = svg('defs'),
    gradient = svg('linearGradient', { id: 'area', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
  gradient.append(
    svg('stop', { offset: 0, 'stop-color': '#138568', 'stop-opacity': 0.17 }),
    svg('stop', { offset: 1, 'stop-color': '#138568', 'stop-opacity': 0.015 }),
  );
  defs.append(gradient);
  chart.append(defs);
  for (let j = 0; j <= tickCount; j++) {
    const v = min + ((max - min) * j) / tickCount;
    chart.append(
      svg('line', { class: 'guide', x1: left, y1: y(v), x2: right, y2: y(v) }),
      svg('text', { x: left - 9, y: y(v) + 4, 'text-anchor': 'end' }, axisFmt(v)),
    );
  }
  const labels = Math.min(Math.floor((right - left) / (line ? 90 : 64)) + 1, n);
  const ticks = new Set([0, n - 1]);
  for (let i = 1; i < labels - 1; i++) ticks.add(Math.round(((n - 1) * i) / (labels - 1)));
  for (const i of ticks) {
    let t = label(rows[i]);
    if (t.length > 13) t = t.slice(0, 10) + '…';
    if (width < 450 && t.length > 7) t = t.replace(/^\d{4}[-.]/, '');
    const start = i === 0,
      end = i === n - 1;
    chart.append(
      svg(
        'text',
        {
          x: start ? left : end ? right : x(i),
          y: height - 5,
          'text-anchor': start ? 'start' : end ? 'end' : 'middle',
        },
        t,
      ),
    );
  }
  if (line) {
    let points = [];
    const flush = () => {
      if (!points.length) return;
      const [a] = points,
        b = points.at(-1),
        p = points.map((pt) => pt.join(',')).join(' ');
      chart.append(
        svg('polygon', {
          points: a[0] + ',' + bottom + ' ' + p + ' ' + b[0] + ',' + bottom,
          fill: 'url(#area)',
        }),
        svg('polyline', { class: 'line', points: p }),
      );
      for (const [xx, yy] of points)
        if (n < 45) chart.append(svg('circle', { class: 'dot', cx: xx, cy: yy, r: n < 22 ? 3 : 2.2 }));
      points = [];
    };
    rows.forEach((r, i) => {
      if (typeof r[k] === 'number') points.push([x(i), y(r[k])]);
      else flush();
    });
    flush();
  } else {
    const barWidth = Math.min(42, ((right - left) / n) * 0.62);
    rows.forEach((r, i) => {
      if (r[k] != null)
        chart.append(
          svg('rect', {
            class: 'bar',
            x: x(i) - barWidth / 2,
            y: Math.min(y(0), y(r[k])),
            width: barWidth,
            height: Math.abs(y(0) - y(r[k])),
            rx: 2,
          }),
        );
    });
  }
  const rule = svg('line', { class: 'rule', y1: top, y2: bottom }),
    dot = svg('circle', { class: 'marker', r: 5 });
  chart.append(rule, dot);
  let index = line ? rows.lastIndexOf(valid.at(-1)) : rows.indexOf(valid[0]);
  const initial = index;
  const unit = (r) =>
    k === 'price' || k === 'value'
      ? (r.unit ?? '')
      : k.endsWith('Pct')
        ? '%'
        : k === 'population'
          ? '人'
          : k === 'spending100m'
            ? '亿元'
            : k === 'output10kt'
              ? '万吨'
              : '';
  const field = keyMap[k] ?? k;
  function show(i) {
    index = Math.max(0, Math.min(i, n - 1));
    const r = rows[index],
      v = r[k];
    rule.setAttribute('x1', x(index));
    rule.setAttribute('x2', x(index));
    dot.setAttribute('cx', x(index));
    dot.setAttribute('cy', y(v ?? 0));
    dot.setAttribute('visibility', v == null ? 'hidden' : 'visible');
    const category = r.product || r.label || r.indicator || (!line ? label(r) : '');
    txt('metric-name', (category && category !== field ? category + ' · ' : '') + field);
    txt('number', v == null ? '—' : fmt(v));
    txt('unit', unit(r));
    let detail = '';
    const delta = $('delta');
    delta.className = '';
    if (k === 'price' && r.changePct != null) {
      detail = '较上旬 ' + (r.changePct > 0 ? '+' : '') + fmt(r.changePct) + '%';
      delta.className = r.changePct > 0 ? 'positive' : 'negative';
    }
    txt('delta', detail);
    txt('period', String(r[labelKey]));
    txt(
      'chart-tip',
      (line ? label(rows[0]) + ' 至 ' + label(rows.at(-1)) + '  ·  ' : '') +
        n +
        ' 条观测  ·  ' +
        (line ? '按时间排序' : '当前页') +
        '  ·  移动指针或用方向键查看',
    );
  }
  show(index);
  chart.onpointermove = (e) => {
    const i = (e.clientX - chart.getBoundingClientRect().left - left) / (right - left);
    show(Math.round(line ? i * (n - 1) : i * n - 0.5));
  };
  chart.onpointerleave = () => show(initial);
  chart.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      show(e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : index + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  };
  wrap.append(chart);
}
function download(format) {
  if (!data) return;
  const body = format === 'csv' ? toCSV(data) : stringify(data);
  const u = URL.createObjectURL(
    new Blob([body], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' }),
  );
  const a = el('a');
  a.href = u;
  a.download = data.tool + '-p' + (params.page ?? 1) + '.' + format;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}
function snippets(title, hint, items) {
  const nav = empty($('snippets'));
  txt('modal-title', title);
  txt('hint', hint);
  for (const [label, value] of items) {
    const b = el('button', '', label);
    b.onclick = () => {
      for (const t of nav.children) press(t, t === b);
      txt('snippet', value);
      txt('copy', '复制代码');
    };
    nav.append(b);
  }
  nav.firstChild.click();
  $('modal').showModal();
}
function showCode() {
  try {
    const args = readArgs();
    const name = current.name;
    const literal = JSON.stringify(args).replaceAll("'", "''");
    snippets('调用当前查询', '生成的代码使用表单中的当前参数。CLI 示例从源码仓库的根目录运行。', [
      [
        'MCP',
        stringify(full ? { name, arguments: args } : { name: 'cn_query', arguments: { name, args } }),
      ],
      [
        'TypeScript',
        "import { createClient } from 'china-gov-open-data-mcp'\n\nconst client = createClient()\nconst result = await client.query('" +
          name +
          "', " +
          stringify(args) +
          ')\nconsole.table(result.rows)\nconsole.log(result.sources)',
      ],
      ['PowerShell', 'node ' + cli + ' run ' + name + " '" + literal + "'"],
      ['参数 JSON', stringify(args)],
      ['输入定义', stringify(current.inputSchema)],
    ]);
  } catch (e) {
    state(e.message, 'issue');
  }
}
function setup() {
  const url = location.origin + '/mcp';
  snippets(
    '将查询台接入 MCP',
    '保持此窗口的本地服务运行。当前端口仅本次启动有效。长期使用建议用 config 命令生成 stdio 配置。',
    [
      ['Codex', '[mcp_servers.china-data]\nurl = "' + url + '"'],
      ['VS Code', stringify({ servers: { 'china-data': { type: 'http', url } } })],
      ['Cursor', stringify({ mcpServers: { 'china-data': { url } } })],
      [
        '本地 stdio',
        '# 在解压或项目根目录运行，输出配置后合并到已有设置\n' +
          ['codex', 'claude', 'cursor', 'vscode'].map((x) => 'node ' + cli + ' config ' + x).join('\n'),
      ],
    ],
  );
}
function initEvents() {
  $('search').oninput = list;
  $('topic').onchange = list;
  $('kind').onchange = list;
  for (const id of ['all-tools', 'favorites', 'offline']) $(id).onclick = () => setFilter(id);
  $('menu').onclick = () => toggleMenu(true);
  $('close-menu').onclick = document.querySelector('.scrim').onclick = () => {
    toggleMenu(false);
    $('menu').focus();
  };
  $('pin').onclick = () => {
    if (saved.has(current.name)) saved.delete(current.name);
    else saved.add(current.name);
    try {
      localStorage.setItem('cn-data-starred', JSON.stringify([...saved]));
    } catch {}
    press($('pin'), saved.has(current.name));
    $('pin').title = saved.has(current.name) ? '移除收藏' : '收藏当前工具';
    list();
  };
  $('advanced').onclick = () => advanced($('more').hidden);
  $('reset').onclick = () => {
    choose(current);
  };
  $('form').onsubmit = (e) => {
    e.preventDefault();
    runQuery();
  };
  $('form').oninput = (e) => {
    if (e.target.name !== 'page' && $('form').elements.namedItem('page'))
      $('form').elements.namedItem('page').value = 1;
    if (data && !running) state('参数已修改。下方仍为上次结果，运行后更新。');
  };
  $('metric').onchange = draw;
  for (const a of $('views').children) a.onclick = () => setView(a.dataset.view);
  $('csv').onclick = () => download('csv');
  $('save').onclick = () => download('json');
  for (const id of ['back', 'next'])
    $(id).onclick = () => {
      const p = data?.pagination;
      if (!p) return;
      renderInputs({ ...params, page: p.page + (id === 'back' ? -1 : 1) });
      runQuery();
    };
  $('code').onclick = showCode;
  $('setup').onclick = setup;
  $('close').onclick = () => $('modal').close();
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('snippet').textContent);
      txt('copy', '已复制');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('snippet'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      txt('copy', '已选中，请复制');
    }
  };
  document.addEventListener('keydown', (e) => {
    if ($('modal').open) return;
    if (e.key === 'Escape' && document.body.classList.contains('side-open')) {
      toggleMenu(false);
      $('menu').focus();
    }
    if (e.key === '/' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
      e.preventDefault();
      if (matchMedia('(max-width:860px)').matches) toggleMenu(true);
      $('search').focus();
    }
  });
  new ResizeObserver(() => {
    if (chartData) draw();
  }).observe($('svgbox'));
  matchMedia('(min-width:861px)').addEventListener('change', (e) => {
    if (e.matches) toggleMenu(false);
  });
}
async function init() {
  const r = await fetch('/api/catalog');
  if (!r.ok) throw Error('本地服务未返回目录。');
  const catalog = await r.json();
  labels = catalog.labels;
  cli = catalog.cli;
  full = catalog.full;
  const synonyms = {
    cn_material_prices: '铜价 金属 生产资料 钢材 铝锭 螺纹钢',
    cn_region_compare: '省际 城市 地区 人口 七普 四川',
    cn_pbc_series: 'm1 m2 货币',
    cn_macro_panel: '宏观经济',
    cn_standard_search: '国标 GB',
    cn_policy_state_council: '政府政策',
  };
  tools = catalog.tools.map((t) => ({
    ...t,
    token: [
      t.name,
      t.title,
      t.publisher,
      t.description,
      t.topic,
      t.keywords,
      synonyms[t.name],
      JSON.stringify(t.example),
    ]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase(),
  }));
  for (const topic of new Set(tools.map((t) => t.topic))) option($('topic'), topic, topic);
  for (const [kind, label] of Object.entries(labels))
    if (tools.some((t) => t.kind === kind)) option($('kind'), kind, label);
  txt('mode', (catalog.offline ? '仅离线' : '本地服务') + ' · v' + catalog.version);
  txt('footer-meta', tools.length + ' 项工具 · ' + catalog.summary.tables + ' 张随附表格');
  if (catalog.offline) $('offline').hidden = true;
  initEvents();
  list();
  const item =
    tools.find((t) => t.name === location.hash.slice(1)) ??
    tools.find((t) => t.name === 'cn_material_prices') ??
    tools[0];
  if (!item) throw Error('没有可以使用的工具。');
  choose(item, true);
}
init().catch((e) => state('加载失败，检查本地服务后刷新。' + e.message, 'issue'));
