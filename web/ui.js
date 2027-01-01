export const $ = (id) => document.getElementById(id);
export const el = (tag, cls = '', text = '') => {
  const a = document.createElement(tag);
  if (cls) a.className = cls;
  if (text !== undefined) a.textContent = text;
  return a;
};
export const link = (s, href) => {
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
export const txt = (id, value) => ($(id).textContent = value);
export const press = (b, x) => b.setAttribute('aria-pressed', String(x));
export const fmt = (v) => Number(v).toLocaleString('zh-CN', { maximumFractionDigits: 6 });
export const empty = (tag) => {
  tag.replaceChildren();
  return tag;
};
export const option = (target, value, title) => {
  const a = el('option', '', title);
  a.value = value;
  target.append(a);
};
export const stringify = (x) => JSON.stringify(x, null, 2);
export const local = (t) => ['snapshot', 'directory', 'analysis'].includes(t.kind);
export const keyMap = {
  products: '对比品种',
  cities: '对比城市',
  periods: '期数',
  end: '截止发布日期',
  panel: '指标组',
  level: '学段',
  sector: '单位类型',
  index100: '基期指数',
  basePrice: '基期价',
  basePeriod: '基期',
  observations: '有效期数',
  lowPrice: '最低价',
  highPrice: '最高价',
  meanPrice: '均价',
  highPeriod: '最高价所在旬',
  lowPeriod: '最低价所在旬',
  rangeChangePct: '区间涨跌幅 (%)',
  firstPrice: '期初价',
  lastPrice: '期末价',
  firstPeriod: '首期',
  lastPeriod: '末期',
  productsCount: '品种数',
  risingPct: '上涨占比 (%)',
  spreadPp: '涨幅差（百分点）',
  cpiPct: 'CPI 涨幅 (%)',
  ppiPct: 'PPI 涨幅 (%)',
  cpiUrl: 'CPI 原文',
  ppiUrl: 'PPI 原文',
  primaryPct: '第一产业占比 (%)',
  secondaryPct: '第二产业占比 (%)',
  tertiaryPct: '第三产业占比 (%)',
  balance: '收支差（元）',
  spendingPct: '消费支出占比 (%)',
  marginPct: '营收利润率 (%)',
  costPct: '成本率 (%)',
  gainYears: '十年变化（年）',
  schoolYears2010: '2010 年受教育年限',
  nationalSharePct: '全国份额 (%)',
  intensityGapPp: '强度差（百分点）',
  investment100m: '开发投资（亿元）',
  investmentYoyPct: '投资同比 (%)',
  salesArea10k: '销售面积（万㎡）',
  areaYoyPct: '面积同比 (%)',
  sales100m: '销售额（亿元）',
  salesYoyPct: '销售额同比 (%)',
  capacityPct: '产能利用率 (%)',
  changePp: '同比变化（百分点）',
  cumulativePct: '累计利用率 (%)',
  cumulativeChangePp: '累计变化（百分点）',
  incomeYoyPct: '收入名义同比 (%)',
  incomeRealPct: '收入实际同比 (%)',
  medianIncome: '收入中位数（元）',
  medianYoyPct: '中位数同比 (%)',
  spendingYoyPct: '支出名义同比 (%)',
  spendingRealPct: '支出实际同比 (%)',
  wage2024: '2024 年工资（元）',
  wage2025: '2025 年工资（元）',
  nominalYoyPct: '名义增速 (%)',
  enrolled: '在校生',
  female: '其中女生',
  entrants: '招生',
  graduates: '毕（结）业生',
  newExportOrders: '新出口订单',
  imports: '进口',
  purchases: '采购量',
  purchasePrices: '原料购进价格',
  factoryPrices: '出厂价格',
  finishedStocks: '产成品库存',
  backlog: '在手订单',
  expectations: '活动预期',
  activity: '商务活动',
  inputPrices: '投入品价格',
  salePrices: '销售价格',
  age15to59Pct: '15–59岁 (%)',
  age60PlusPct: '60岁及以上 (%)',
  collegePer100k: '每十万人大学文化程度人数',
  highSchoolPer100k: '每十万人高中文化程度人数',
  middlePer100k: '每十万人初中文化程度人数',
  primaryPer100k: '每十万人小学文化程度人数',
  establishments10k: '产业活动单位（万个）',
  womenEmployees10k: '女性从业人员（万人）',
  revenueYoyPct: '营收同比 (%)',
  costYoyPct: '成本同比 (%)',
  profitYoyPct: '利润同比 (%)',
  rawProfitChange: '利润变动原文',
  rows: '行数',
  tool: '工具名',
  fullName: '全称',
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
export const valueMap = {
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
export const modes = { live: '联网读取', cache: '缓存', snapshot: '随附快照', reference: '入口导航' };

export function fieldName(k, tool = '') {
  if (tool === 'cn_material_breadth' && ['rising', 'falling', 'unchanged'].includes(k))
    return keyMap[k].replace('城', '种');
  if (tool === 'cn_pmi_components' && k === 'inventory') return '存货';
  if (tool === 'cn_schooling_change' && k === 'schoolYears') return '2020 年受教育年限';
  if (k === 'month' && tool.includes('series')) return '当月值';
  if (k === 'category') return '分类';
  if (k === 'url') return '来源';
  return keyMap[k] ?? valueMap[k] ?? k;
}
export function unitOf(r, k) {
  if (k.endsWith('Pct')) return '%';
  if (k.endsWith('Pp')) return '百分点';
  if (k === 'index100') return '基期 = 100';
  if (['momIndex', 'yoyIndex', 'averageIndex'].includes(k)) return '指数点';
  if (['rising', 'falling', 'unchanged', 'missing'].includes(k)) return 'productsCount' in r ? '种' : '城';
  if (
    [
      'price',
      'value',
      'change',
      'month',
      'yearToDate',
      'lowPrice',
      'highPrice',
      'firstPrice',
      'lastPrice',
      'meanPrice',
      'basePrice',
    ].includes(k)
  )
    return r.unit ?? '';
  if (
    ['primary', 'secondary', 'tertiary', 'gdp', 'revenue', 'cost', 'profit'].includes(k) ||
    k.endsWith('100m')
  )
    return '亿元';
  if (['income', 'spending', 'balance', 'medianIncome', 'wage2024', 'wage2025'].includes(k)) return '元';
  if (k.endsWith('Years') || k === 'schoolYears2010') return '年';
  return (
    {
      population: '人',
      output10kt: '万吨',
      areaKha: '千公顷',
      yieldKgHa: '公斤/公顷',
      salesArea10k: '万平方米',
      temperatureC: '°C',
      observations: '期',
      productsCount: '种',
      employees10k: '万人',
      womenEmployees10k: '万人',
      establishments10k: '万个',
      legalEntities10k: '万个',
      pmi: '%',
    }[k] ??
    r.unit ??
    ''
  );
}
let timer;
export function notify(message) {
  clearTimeout(timer);
  txt('notice', message);
  $('notice').hidden = false;
  timer = setTimeout(() => {
    $('notice').hidden = true;
  }, 2800);
}
export function download(filename, body, mime) {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([body], { type: mime + ';charset=utf-8' }));
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const normalize = (s) =>
  String(s ?? '')
    .normalize('NFKC')
    .trim()
    .toLowerCase();
