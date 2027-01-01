import {
  z,
  define,
  listing,
  match,
  num,
  slice,
  flatten,
  needRows,
  changed,
  bad,
  rangeOK,
  range,
  inRange,
  missing,
  required,
  type Row,
  type Tool,
  clean,
} from '../core.js';
import type { Context } from '../http.js';
import { feeds, loadFeed } from './feeds.js';
import { anchors, parse, main, leafTables, grid, tableRows, paragraphs } from '../html.js';
import { archiveSearch, attribution, cite, nbsHome, type Bulletin } from './snapshot.js';

const source = { publisher: '国家统计局', home: nbsHome, topic: '统计', kind: 'snapshot' } as const;
export const statTools: Tool[] = [];
const topics = [
  [
    'materials',
    '生产资料市场价格',
    '流通领域重要生产资料',
    '经济产业',
    '金属 钢铁 铜 铝 化学 化工 大宗商品',
  ],
  ['pmi', '采购经理指数', '采购经理指数', '经济产业', 'PMI 景气 制造业'],
  ['cpi', '居民消费价格', '月份居民消费价格', '民生保障', 'CPI 物价 通胀'],
  ['ppi', '工业生产者价格', '月份工业生产者出厂', '经济产业', 'PPI 工业 生产资料'],
  ['house', '70 城商品住宅价格', '70个大中城市', '经济产业', '房价 新房 二手房'],
  ['retail', '消费品零售', '社会消费品零售总额', '经济产业', '社零 餐饮 零售'],
  ['industry', '工业增加值及主要产品', '规模以上工业增加值', '经济产业', '制造业 工业产量'],
  ['invest', '固定资产投资', '固定资产投资', '经济产业', '投资 基建'],
  ['property', '房地产开发与销售', '房地产市场基本情况|房地产开发投资', '经济产业', '房地产 投资 商品房'],
  ['profit', '工业企业利润', '规模以上工业企业利润', '经济产业', '营收 工业 利润 成本'],
] as const;
for (const [key, label, pattern, topic, keywords] of topics) {
  statTools.push(
    define(
      {
        ...source,
        kind: 'table',
        name: 'cn_latest_' + key,
        title: '近期数据 · ' + label,
        topic,
        keywords,
        home: 'https://www.stats.gov.cn/sj/zxfb/',
        description:
          '从国家统计局近期发布中查找' +
          label +
          '，在线解析对应文章表格。只检索前 3 个栏目页，未找到时可查 cn_archive_' +
          key +
          '。',
        example: { limit: 6 },
      },
      { ...listing, table: z.int().min(1).max(20).default(1).describe('本文第几张数据表') },
      async (c, v) => {
        const f = feeds.find((x) => x.name === 'cn_nbs_releases')!;
        for (let i = 1; i <= 3; i++) {
          const item = (await loadFeed(c, f, i)).find((x) => new RegExp(pattern).test(x.title));
          if (!item) continue;
          if (!/^https:\/\/www\.stats\.gov\.cn\/sj\/zxfb\/\d{6}\/t\d+_\d+\.html$/.test(item.url))
            changed('公告路径已变。');
          const doc = parse(await c.text(item.url));
          const body = main(doc) ?? changed('未识别统计正文。');
          const tt = leafTables(body);
          const data = required(
            tt[v.table - 1],
            '所选表号无对应表，本文共 ' + tt.length + ' 个 HTML 表格。',
          );
          const result = tableRows(grid(data), v, {
            publication: item,
            table: v.table,
            tableCount: tt.length,
            heads: tt.map((t, i) => ({
              table: i + 1,
              head: grid(t)
                .slice(0, 2)
                .map((r) => r.join(' ').trim().slice(0, 120)),
            })),
          });
          result.notes!.push(attribution, '“近期”以本次官网列表顺序为准。发布日期与观察期可能跨月或跨年。');
          return result;
        }
        return missing('近 3 个栏目页未找到' + label + '。请查询归档表。');
      },
    ),
  );
}
for (const [name, caption, path] of [
  ['yearbook', '中国统计年鉴', 'ndsj/'],
  ['census_yearbook', '中国人口普查年鉴 2020', 'pcsj/rkpc/7rp/'],
]) {
  const y = name === 'yearbook';
  statTools.push(
    define(
      {
        ...source,
        name: 'cn_' + name,
        title: caption + '目录',
        kind: 'index',
        home: nbsHome + path,
        keywords: '统计年鉴 年度 原始表 图表 说明 指标 七普',
        description: '检索官网目录和原表链接。JPG 是原图，PDF 是原说明，均不推断图中数字。',
        example: y ? { year: 2026, q: '国内生产总值' } : { q: '年龄' },
      },
      {
        ...listing,
        ...(y ? { year: z.int().min(2015).max(2026).default(2026).describe('出版年，非统计观察年') } : {}),
      },
      async (c, v) => {
        const url = nbsHome + path + (y ? String(v.year) + '/' : '') + 'left.htm';
        const list = anchors(parse(await c.text(url)), url);
        const rows: Row[] = [];
        let section = '';
        for (const x of list) {
          if (/\/ge\d+\.jpg$/i.test(x.url) || /^[一二三四五六七八九十]+、/.test(x.title)) {
            section = x.title;
            continue;
          }
          if (!/\.([jp]p?g|html?|pdf|xlsx?)$/i.test(x.url) || !x.url.includes('/html/')) continue;
          const suffix = x.url.split('.').pop()?.toLowerCase();
          rows.push({ section, title: x.title, format: suffix, url: x.url });
        }
        return slice(
          needRows(rows).filter((x) => match([x.title, x.section], v.q)),
          v,
          {
            meta: { publication: y ? v.year : 2020, totalEntries: rows.length },
            notes: ['这是官方目录。出版年不等于表内观察年份。图片和 PDF 仅提供来源链接。'],
          },
        );
      },
    ),
  );
}
export function periodOf(title: string) {
  const half = title.match(/(20\d{2})年上半年/);
  if (half) return half[1] + '-06';
  const annual = title.match(/(20\d{2})年全国规模以上工业企业利润/);
  if (annual) return annual[1] + '-12';
  const m = title.match(/(20\d{2})年(?:1[—\-至])?(\d{1,2})月/);
  return m ? m[1] + '-' + m[2].padStart(2, '0') : '';
}
function observations(
  c: Context,
  topic: string,
  v: { page: number; limit: number; q?: string; from?: string; to?: string },
  convert: (d: Bulletin) => Row[],
  notes: string[],
  other: Row = {},
) {
  rangeOK(v);
  const docs = archiveSearch(topic).filter((d) => inRange(d.date, v));
  const rows = docs.flatMap((d) =>
    convert(d)
      .filter((r) => match(r, v.q))
      .map((r) => ({ period: periodOf(d.title), ...r, published: d.date, sourceId: d.id, url: d.url })),
  );
  const result = slice(rows, v, {
    meta: { ...other, dateField: 'published', articles: docs.length },
    notes: [...notes, '日期范围筛选发布日期，period 是数据期，最新发布排在前面。', attribution],
  });
  const set = new Set(result.rows.map((r) => r.sourceId));
  for (const d of docs) if (set.has(d.id)) cite(c, d);
  return result;
}
const series = { ...listing, ...range };
export interface Commodity extends Row {
  period: string;
  category: string;
  product: string;
  price: number | null;
  unit: string;
  change: number | null;
  changePct: number | null;
}
export function commodities(d: Bulletin) {
  const rows: Commodity[] = [];
  let category = '';
  for (const r of d.tables[0].rows) {
    const name = clean(r[0]).replace(/\s+/g, '');
    if (/^[一二三四五六七八九十]+、/.test(name)) {
      category = name.split('、')[1];
      continue;
    }
    if (!r[1] || !category || name === '产品名称') continue;
    const price = num(r[2]);
    const p = periodOf(d.title) + (d.title.match(/[上中下]旬/)?.[0] ?? '');
    rows.push({
      period: p,
      category,
      product: name,
      price,
      unit: '元/' + clean(r[1]),
      change: num(r[3]),
      changePct: num(r[4]),
    });
  }
  return rows;
}
statTools.push(
  define(
    {
      ...source,
      name: 'cn_material_prices',
      title: '重要生产资料旬度价格',
      topic: '经济产业',
      keywords: '钢材 电解铜 铝锭 锌锭 金属 无缝钢管 黑色金属 硫酸 聚乙烯 螺纹钢 化工 石油 有色金属',
      description:
        '跨期检索流通领域生产资料监测价格，附规格、元/计量单位、较上旬涨跌额及幅度。按发布日期倒序。',
      example: { q: '电解铜', limit: 12 },
    },
    series,
    (c, v) =>
      observations(c, 'materials', v, commodities, [
        '流通领域市场价格并非工厂报价或商品期货结算价。保留原规格和价格单位。',
      ]),
  ),
);
for (const [key, title] of [
  ['cpi', '居民消费价格'],
  ['ppi', '工业生产者价格'],
]) {
  statTools.push(
    define(
      {
        ...source,
        name: 'cn_' + key + '_series',
        title: title + '涨跌幅序列',
        topic: key === 'cpi' ? '民生保障' : '经济产业',
        keywords: key.toUpperCase() + ' 物价 指数 同比 环比 食品 原材料',
        description: '跨月查询' + title + '及分项的环比、同比、年初至当月累计同比，单位为 %。',
        example: { q: key === 'cpi' ? '居民消费价格' : '工业生产者出厂价格', limit: 12 },
      },
      series,
      (c, v) =>
        observations(
          c,
          key,
          v,
          (d) =>
            d.tables[0].rows
              .slice(1)
              .filter((r) => num(r[1]) !== null || num(r[2]) !== null)
              .map((r) => ({
                indicator: r[0],
                momPct: num(r[1]),
                yoyPct: num(r[2]),
                yearToDateYoyPct: num(r[3]),
              })),
          ['各列为涨跌幅（%），无累计栏时返回 null。'],
        ),
    ),
  );
}
export function housingRows(d: Bulletin, which: string) {
  const rows: {
    city: string;
    market: string;
    momIndex: number | null;
    yoyIndex: number | null;
    averageIndex: number | null;
  }[] = [];
  for (const [i, table] of d.tables.slice(0, 2).entries()) {
    const market = i === 0 ? '新房' : '二手房';
    if (which !== '全部' && which !== market) continue;
    const data = table.rows;
    const positions = data[0].flatMap((x, j) => (flatten(x) === '城市' ? [j] : []));
    if (positions.length !== 2) changed('70 城表头未识别');
    for (const row of data.slice(2))
      for (const j of positions) {
        if (!row[j]) continue;
        const mom = num(row[j + 1]),
          yoy = num(row[j + 2]);
        if (mom === null && yoy === null) continue;
        rows.push({
          city: row[j].replace(/\s+/g, ''),
          market,
          momIndex: mom,
          yoyIndex: yoy,
          averageIndex: positions[1] === 4 ? num(row[j + 3]) : null,
        });
      }
  }
  return rows;
}
statTools.push(
  define(
    {
      ...source,
      name: 'cn_house_price_series',
      title: '70 城新房与二手房指数序列',
      topic: '经济产业',
      description: '大中城市商品住宅销售价格指数，环比以上月为 100，同比以上年同月为 100。用 q 输入城市。',
      keywords: '住宅 房价 房地产 城市 上海 北京 成都 重庆 广州 深圳 新建商品住宅',
      example: { q: '成都', market: '二手房', limit: 12 },
    },
    { ...series, market: z.enum(['新房', '二手房', '全部']).default('全部') },
    (c, v) =>
      observations(c, 'house', v, (d) => housingRows(d, v.market), [
        '本表是价格指数，非元/平方米。averageIndex 以上年同期为 100。',
      ]),
  ),
  define(
    {
      ...source,
      name: 'cn_pmi_series',
      title: '制造业 PMI 及五个分项',
      topic: '经济产业',
      description:
        '跨期读取经季节调整的制造业采购经理指数、生产、新订单、原材料库存、从业人员和供应商配送时间。',
      keywords: 'PMI 制造业 景气 新订单 生产 采购经理人指数',
      example: { limit: 12 },
    },
    series,
    (c, v) =>
      observations(
        c,
        'pmi',
        v,
        (d) => {
          const p = periodOf(d.title);
          const row = d.tables[0].rows.find((r) => periodOf(r[0].replace(/\s/g, '')) === p);
          if (!row) changed('未找到 PMI 发布当月。');
          return [
            {
              pmi: num(row[1]),
              production: num(row[2]),
              orders: num(row[3]),
              inventory: num(row[4]),
              employees: num(row[5]),
              delivery: num(row[6]),
            },
          ];
        },
        ['指数单位为 %，以 50 为临界点。采用每期发布的当月值，不重复累计回溯行。'],
      ),
  ),
);
for (const [id, title, example] of [
  ['industry', '工业增加值与主要产品', '粗钢'],
  ['retail', '社会消费品零售', '社会消费品零售总额'],
]) {
  statTools.push(
    define(
      {
        ...source,
        name: 'cn_' + id + '_series',
        title: title + '月报序列',
        topic: '经济产业',
        description: '对照每期' + title + '当月与累计数值和同比。1—2 月合并发布时仅有累计。',
        keywords: '社零 工业 规模以上 粗钢 有色金属 汽车 化工',
        example: { q: example, limit: 12 },
      },
      series,
      (c, v) =>
        observations(
          c,
          id,
          v,
          (d) => {
            const mat = d.tables[0].rows;
            const joint = mat[0].length < 5;
            return mat
              .slice(2)
              .filter((r) => r.slice(1).some((v) => num(v) !== null))
              .map((r) => ({
                indicator: r[0],
                unit: id === 'retail' ? '亿元' : r[0].match(/[（(]([^（）()]+)[）)]\s*$/)?.[1].trim(),
                month: joint ? null : num(r[1]),
                monthlyYoyPct: joint ? null : num(r[2]),
                yearToDate: num(r[joint ? 1 : 3]),
                cumulativeYoyPct: num(r[joint ? 2 : 4]),
              }));
          },
          ['工业增加值增速按可比价格计算。仅公布增速的绝对量保留为 null，产品单位按指标原名核对。'],
        ),
    ),
  );
}
statTools.push(
  define(
    {
      ...source,
      name: 'cn_industrial_profit_series',
      title: '工业分行业收入、成本与利润',
      topic: '经济产业',
      description: '按行业提取规模以上工业营业收入、营业成本、利润总额及同比。累计口径，金额为亿元。',
      keywords: '工业利润 冶炼 化学 制造业 有色金属 黑色金属',
      example: { q: '有色金属冶炼', limit: 11 },
    },
    series,
    (c, v) =>
      observations(
        c,
        'profit',
        v,
        (d) => {
          const mat = d.tables.find((t) => t.rows.length >= 35)?.rows ?? changed();
          return mat
            .slice(2)
            .filter((r) => num(r[1]) !== null)
            .map((r) => ({
              industry: r[0],
              revenue: num(r[1]),
              revenueYoyPct: num(r[2]),
              cost: num(r[3]),
              costYoyPct: num(r[4]),
              profit: num(r[5]),
              profitYoyPct: num(r[6]),
              rawProfitChange: r[6],
            }));
        },
        ['金额为年初至报告期末累计亿元。转亏或扭亏等符号保存在 rawProfitChange。'],
      ),
  ),
);
const ag = {
  publisher: '农业农村部',
  topic: '农业农村',
  kind: 'api',
  home: 'https://data.moa.gov.cn/nyb/pc/200zs.jsp',
} as const;
statTools.push(
  define(
    {
      ...ag,
      name: 'cn_agri_indexes',
      title: '农产品批发价格指数',
      description: '读取农业农村部近期的农产品批发价格 200 指数、菜篮子、蔬菜、水果、粮油等指数。',
      keywords: '肉类 菜篮子 粮油 蔬菜 水产 批发价',
      example: { limit: 20 },
    },
    listing,
    async (c, v) => {
      const result = z
        .array(z.array(z.union([z.number(), z.string()])))
        .safeParse(await c.json('https://data.moa.gov.cn/nyb/200zs'));
      if (!result.success || result.data.length !== 3) changed();
      const [dates, labels, values] = result.data;
      if (dates.length !== labels.length || values.length !== labels.length) changed();
      return slice(
        needRows(
          labels.map((label, i) => ({ date: dates[i], index: label, value: num(values[i]) })),
        ).filter((r) => match(r, v.q)),
        v,
        { notes: ['这是价格指数，不能直接视作每公斤价格。'] },
      );
    },
  ),
  define(
    {
      ...ag,
      name: 'cn_agri_wholesale',
      title: '主要农产品批发均价',
      kind: 'table',
      home: 'https://scs.moa.gov.cn/jcyj/',
      description: '从农业农村部监测日报中读取猪肉、牛肉、鸡蛋、蔬菜等全国批发均价，保留报告日期与原文。',
      keywords: '猪肉 鸡蛋 鱼 水产品 肉价 每公斤',
      example: { limit: 12 },
    },
    { ...listing, offset: z.int().min(0).max(15).default(0) },
    async (c, v) => {
      const a = required(
        (
          await loadFeed(
            c,
            feeds.find((x) => x.name === 'cn_moa_prices')!,
          )
        ).filter((x) => x.title.includes('农产品批发价格200指数'))[v.offset],
        '当前官方列表中未找到对应日报。',
      );
      if (!a.url.startsWith('https://scs.moa.gov.cn/jcyj/')) bad('报告地址不匹配。');
      const body = main(parse(await c.text(a.url))) ?? changed();
      const s = paragraphs(body).join('').replace(/\s/g, '');
      const rows: Row[] = [];
      for (const mt of s.matchAll(
        /(猪肉|牛肉|羊肉|鸡蛋|白条鸡|\d+种蔬菜|\d+种水果|鲫鱼|鲤鱼|白鲢鱼|大带鱼)(?:平均价格)?(?:为)?([\d.]+)元\/公斤/g,
      )) {
        rows.push({ date: a.date, product: mt[1], price: num(mt[2]), unit: '元/公斤' });
      }
      return slice(
        needRows(rows).filter((r) => match(r.product, v.q)),
        v,
        { meta: { article: a } },
      );
    },
  ),
);
