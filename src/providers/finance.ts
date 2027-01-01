import {
  z,
  define,
  query,
  listing,
  match,
  flatten,
  num,
  slice,
  needRows,
  required,
  bad,
  changed,
  shDay,
  range,
  rangeOK,
  clean,
  type Tool,
  type Row,
} from '../core.js';
import {
  all,
  parse,
  first,
  grid,
  text,
  resolve,
  tableRows,
  leafTables,
  main,
  paragraphs,
} from '../html.js';
import { workbook } from '../xlsx.js';
import { feeds, loadFeed } from './feeds.js';
import type { Context } from '../http.js';

const home = 'https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html';
const bank = { publisher: '中国人民银行', topic: '财政金融', home, kind: 'table' } as const;
const mon = '货币统计概览',
  soc = '社会融资规模',
  credit = '金融机构信贷收支统计',
  market = '金融市场统计';
const pbc = [
  ['reserves', mon, '官方储备资产'],
  ['central_balance', mon, '货币当局资产负债表'],
  ['depository_survey', mon, '存款性公司概览'],
  ['other_depository', mon, '其他存款性公司资产负债表'],
  ['money', mon, '货币供应量'],
  ['exchange', mon, '汇率报表'],
  ['overseas_holdings', mon, '境外机构和个人持有境内人民币金融资产情况'],
  ['financing_flow', soc, '社会融资规模增量统计表'],
  ['financing_stock', soc, '社会融资规模存量统计表'],
  ['financing_province', soc, '地区社会融资规模增量统计表'],
  ['institution_balance', '金融业机构资产负债统计', '金融业机构资产负债统计'],
  ['credit_all', credit, '金融机构本外币信贷收支表'],
  ['deposit_credit', credit, '存款类金融机构本外币信贷收支表'],
  ['credit_fx', credit, '金融机构外汇信贷收支表'],
  ['deposit_credit_fx', credit, '存款类金融机构外汇信贷收支表'],
  ['credit_cny', credit, '金融机构人民币信贷收支表'],
  ['deposit_credit_cny', credit, '存款类金融机构人民币信贷收支表'],
  ['large_banks', credit, '中资全国性大型银行人民币信贷收支表'],
  ['four_banks', credit, '中资全国性四家大型银行人民币信贷收支表'],
  ['small_banks', credit, '中资全国性中小型银行人民币信贷收支表'],
  ['stocks', market, '股票市场统计表'],
  ['bonds', market, '国内各类债券统计表'],
  ['treasury', market, '中债国债收益统计表'],
  ['interbank', market, '全国银行间同业拆借交易统计表'],
  ['repo', market, '全国银行间质押式回购交易统计表'],
  ['shibor', market, 'Shibor统计表'],
  ['cgpi', '企业商品价格（CGPI）指数', '企业商品价格指数'],
] as const;
const yearField = z
  .int()
  .min(2000)
  .max(2100)
  .optional()
  .describe('报表年份，省略时使用官方目录列出的最近年份。不同年份表目会变化');
const quarterly = z.int().min(1).max(4).optional().describe('季度，省略时取该年最新可读季度');
type Section = { year: number; category: string; url: string };
const normalize = (s: string) => flatten(s).replace(/[()]/g, '');
async function sections(c: Context) {
  const doc = parse(await c.text(home));
  const sections: Section[] = [];
  let year = 0,
    base = '';
  for (const a of all(doc, 'a[href]')) {
    const url = resolve(a.attribs.href, home);
    if (!url?.startsWith(home.replace('index.html', '')) || url === home) continue;
    const title = text(a);
    const found = title.match(/^(\d{4})年统计数据/);
    if (found) {
      year = Number(found[1]);
      base = new URL('.', url).href;
      continue;
    }
    if (year && url.startsWith(base) && title && !sections.some((x) => x.url === url))
      sections.push({ year, category: title, url });
  }
  return needRows(sections, '央行年度统计目录未返回可识别分类。');
}
async function readPbc(c: Context, id: string, year?: number, quarter?: number) {
  const [, category, title] = required(
    pbc.find((r) => r[0] === id),
    '未找到该央行报表。',
  );
  const directory = await sections(c);
  const chosen = year ?? Math.max(...directory.map((x) => x.year));
  const section = required(
    directory.find((x) => x.year === chosen && normalize(x.category) === normalize(category)),
    chosen + ' 年目录没有“' + category + '”，可查 cn_pbc_catalog。',
  );
  const root = parse(await c.text(section.url));
  const rows = all(root, 'tr').filter((r) => !first(r, 'tr'));
  const row = required(
    rows.find(
      (r) =>
        first(r, 'a[href$=".htm"],a[href$=".html"]') &&
        normalize(text(first(r, 'td'))).startsWith(normalize(title)),
    ),
    chosen + ' 年未找到“' + title + '”',
  );
  const links = all(row, 'a[href]')
    .map((a) => ({ label: text(a), url: resolve(a.attribs.href, section.url) }))
    .filter((x) => x.url?.startsWith('https://www.pbc.gov.cn/'));
  const htm = links.filter((x) => /\.html?$/i.test(x.url!));
  const link = required(
    (quarter ? htm.find((x) => x.label === 'Q' + quarter) : htm.at(-1))?.url,
    '当期没有可读取的 HTML 报表，可浏览原始下载页。',
  );
  const doc = parse(await c.text(link));
  if (id === 'financing_province') {
    const xlsx = all(doc, 'a[href]')
      .map((a) => resolve(a.attribs.href, link))
      .find((u) => u?.startsWith('https://www.pbc.gov.cn/diaochatongjisi/') && u.endsWith('.xlsx'));
    if (xlsx) {
      const data = workbook((await c.load(xlsx)).bytes);
      return {
        matrix: data.matrix,
        meta: {
          title,
          category,
          year: chosen,
          quarter: htm.find((x) => x.url === link)?.label,
          url: xlsx,
          sheet: data.name,
        },
      };
    }
  }
  const target = required(
    leafTables(doc).sort((a, b) => all(b, 'tr').length - all(a, 'tr').length)[0],
    '央行未返回表格',
  );
  const matrix = grid(target)
    .map((r) => {
      while (r.length && !r.at(-1)) r.pop();
      return r;
    })
    .filter((r) => r.length > 0);
  if (!matrix.some((r) => r.filter((x) => num(x) !== null).length >= 2))
    changed('央行数据页没有足够的数值行。');
  return {
    matrix: needRows(matrix),
    meta: {
      title,
      category,
      year: chosen,
      quarter: htm.find((x) => x.url === link)?.label.match(/^Q(\d)$/)?.[1],
      url: link,
      downloads: links.filter((x) => !htm.includes(x)),
    },
  };
}
export const financeTools: Tool[] = [
  define(
    {
      ...bank,
      name: 'cn_pbc_catalog',
      kind: 'index',
      title: '央行年度统计目录',
      description: '按年与分类检索央行的历年官方报表入口。不同年份提供的表格不完全相同。',
      keywords: '货币 金融 信贷 央行 贷款 社融 人民银行',
      example: { year: 2025 },
    },
    { ...listing, year: yearField },
    async (c, v) => {
      const categories = await sections(c);
      return slice(
        categories
          .filter((x) => (!v.year || x.year === v.year) && match(x.category, v.q))
          .map((x) => ({
            ...x,
            tools: pbc
              .filter((y) => normalize(y[1]) === normalize(x.category))
              .map((t) => 'cn_pbc_' + t[0]),
          })),
        v,
      );
    },
  ),
];
for (const [id, category, title] of pbc) {
  const qtr = ['institution_balance', 'financing_province'].includes(id);
  financeTools.push(
    define(
      {
        ...bank,
        name: 'cn_pbc_' + id,
        title: '央行 · ' + title,
        description: '从' + category + '年度目录定位“' + title + '”并读取原表，保留标题、单位和数值。',
        keywords:
          '央行 ' +
          category +
          ' ' +
          (id === 'money' ? 'M0 M1 M2 货币量' : id.startsWith('financing') ? '社融' : '金融 存款 贷款'),
        example: { year: 2026, limit: 12 },
      },
      { ...listing, year: yearField, ...(qtr ? { quarter: quarterly } : {}) },
      async (c, v) => {
        const { matrix, meta } = await readPbc(
          c,
          id,
          v.year,
          typeof v.quarter === 'number' ? v.quarter : undefined,
        );
        const payload = tableRows(matrix, v, meta, 7);
        if (id === 'money') payload.notes?.push('自 2025 年 1 月起，人民银行启用修订后的 M1 口径。');
        return payload;
      },
    ),
  );
}
const normalized = z.enum([
  'money',
  'exchange',
  'shibor',
  'treasury',
  'cgpi',
  'financing_flow',
  'financing_stock',
  'central_balance',
  'credit_cny',
  'reserves',
]);
export function bankSeries(id: string, matrix: string[][]) {
  const rows: Row[] = [];
  const period = (s: string) => flatten(s).match(/^((?:19|20)\d{2})[.年/-](\d{1,2})月?$/);
  const dateOf = (m: RegExpMatchArray) => m[1] + '-' + m[2].padStart(2, '0');
  const join = (s: string[]) => clean(s.filter(Boolean).join(' '));
  if (['shibor', 'treasury', 'cgpi', 'financing_flow'].includes(id)) {
    const header = matrix.find(
      (r) =>
        r.some((v) => /隔夜|1天|1日|总指数|社会融资规模增量$/.test(flatten(v))) &&
        r.filter(Boolean).length >= 4,
    );
    if (!header) changed('未识别纵向央行表头。');
    const labels = header.filter(Boolean).filter((x) => !['年月', '月份', '项目'].includes(flatten(x)));
    for (const r of matrix) {
      const p = period(r[0]);
      if (!p) continue;
      for (const [i, label] of labels.entries()) {
        const value = num(r[i + 1]);
        if (value === null) continue;
        rows.push({
          period: dateOf(p),
          indicator: label,
          value,
          unit: id === 'cgpi' ? '上年同月=100' : id === 'financing_flow' ? '亿元人民币' : '%',
        });
      }
    }
  } else {
    const header = matrix.find((r) => r.filter((x) => period(x)).length >= 1);
    if (!header) changed('未识别横向央行表头。');
    const firstMonth = header.findIndex((x) => period(x));
    const doubled = id === 'financing_stock' || id === 'reserves';
    for (const r of matrix.slice(matrix.indexOf(header) + 1)) {
      const label = join(r.slice(0, firstMonth));
      if (!label || label.startsWith('注') || label.startsWith('Note')) continue;
      for (const [i, h] of header.entries()) {
        const p = period(h);
        if (!p) continue;
        for (let j = 0; j < (doubled ? 2 : 1); j++) {
          const value = num(r[i + j]);
          if (value === null) continue;
          const unit =
            id === 'exchange'
              ? '人民币元'
              : id === 'reserves'
                ? /盎司|ounce/i.test(label)
                  ? '万盎司'
                  : j
                    ? '亿 SDR'
                    : '亿美元'
                : id === 'financing_stock'
                  ? j
                    ? '%'
                    : '万亿元人民币'
                  : '亿元人民币';
          rows.push({
            period: dateOf(p),
            indicator: label,
            ...(id === 'financing_stock' ? { field: j ? '同比增速' : '存量' } : {}),
            value,
            unit,
          });
        }
      }
    }
  }
  return needRows(rows, '央行表头或数值位置已变。请查看相应的原表工具。');
}
financeTools.push(
  define(
    {
      ...bank,
      name: 'cn_pbc_series',
      title: '央行月度数值序列',
      description:
        '把货币、社融、利率、汇率或信贷表转成 period / indicator / value / unit。只返回有数值的月份。',
      keywords: 'M0 M1 M2 Shibor 社融 货币 货币供应量 国债 利率 人民币 汇率',
      example: { series: 'money', year: 2026, q: 'M2', limit: 12 },
    },
    {
      ...listing,
      series: normalized.default('money'),
      year: yearField,
      month: z.int().min(1).max(12).optional(),
    },
    async (c, v) => {
      const { matrix, meta } = await readPbc(c, v.series, v.year);
      const rows = bankSeries(v.series, matrix).filter(
        (r) => match(r.indicator, v.q) && (!v.month || Number(String(r.period).slice(-2)) === v.month),
      );
      return slice(rows, v, {
        meta,
        notes: [
          '仅输出数值单元格。时点与单位以原表为准。',
          ...(v.series === 'money' ? ['2025 年 1 月起 M1 统计口径已调整。'] : []),
        ],
      });
    },
  ),
);
const bondHome = 'https://yield.chinabond.com.cn/cbweb-pbc-web/pbc/historyQuery';
for (const [id, title, qxId] of [
  ['sovereign', '国债', 'hzsylqx'],
  ['bank', '商业银行普通债 AAA', 'syyhsylqx'],
  ['notes', '中短期票据 AAA', 'zdqpjsylqx'],
]) {
  financeTools.push(
    define(
      {
        name: 'cn_yield_' + id,
        title: '中债 · ' + title + '收益率曲线',
        publisher: '中央国债登记结算有限责任公司',
        home: bondHome,
        topic: '财政金融',
        kind: 'table',
        description: '读取中债' + title + '交易日收益率，单位为 %。默认近 14 日，单次最多 31 天。',
        keywords: '国债 利率 中债 收益率 到期 债券',
        example: { from: '2026-12-01', to: '2026-12-18' },
      },
      { ...range, ...listing },
      async (c, v) => {
        const to = v.to ?? shDay(),
          from = v.from ?? new Date(Date.parse(to) - 13 * 86400000).toISOString().slice(0, 10);
        rangeOK({ from, to });
        if (Date.parse(to) - Date.parse(from) > 30 * 86400000) bad('一次最多查询 31 个自然日。');
        const doc = parse(
          await c.text(query(bondHome, { startDate: from, endDate: to, gjqx: 0, qxId, locale: 'cn_ZH' })),
        );
        const rows: Row[] = [];
        const terms = ['3m', '6m', '1y', '3y', '5y', '7y', '10y', '30y'];
        for (const tr of all(doc, 'tr')) {
          const r = all(tr, 'td').map(text);
          if (!/^\d{4}-\d\d-\d\d$/.test(r[1] ?? '')) continue;
          if (r.length !== 10) changed('中债期限栏位发生变化。');
          if (r[1] < from || r[1] > to) changed('中债返回的日期不在查询范围内。');
          rows.push({
            date: r[1],
            curve: r[0],
            ...Object.fromEntries(terms.map((k, i) => [k, num(r[2 + i])])),
          });
        }
        if (!rows.length && !/曲线名称/.test(text(doc))) changed();
        return slice(
          rows.filter((x) => match(x, v.q)),
          v,
          { meta: { unit: '%', from, to }, notes: ['m 表示月，y 表示年。非交易日可能没有观测值。'] },
        );
      },
    ),
  );
}
const fiscal = [
  '全国一般公共预算收入',
  '全国税收收入',
  '非税收入',
  '中央一般公共预算收入',
  '地方一般公共预算本级收入',
  '国内增值税',
  '国内消费税',
  '企业所得税',
  '个人所得税',
  '进口货物增值税、消费税',
  '关税',
  '出口退税',
  '城市维护建设税',
  '车辆购置税',
  '印花税',
  '证券交易印花税',
  '资源税',
  '契税',
  '房产税',
  '土地增值税',
  '城镇土地使用税',
  '耕地占用税',
  '环境保护税',
  '全国一般公共预算支出',
  '中央一般公共预算本级支出',
  '地方一般公共预算支出',
  '教育支出',
  '科学技术支出',
  '文化旅游体育与传媒支出',
  '社会保障和就业支出',
  '卫生健康支出',
  '节能环保支出',
  '城乡社区支出',
  '农林水支出',
  '交通运输支出',
  '债务付息支出',
  '全国政府性基金预算收入',
  '国有土地使用权出让收入',
  '全国政府性基金预算支出',
];
const furl = 'https://gks.mof.gov.cn/tongjishuju/';
export function budgetFigures(s: string) {
  const compact = s.replace(/\s/g, '');
  return fiscal.flatMap((indicator) => {
    const p = new RegExp(
      '(?:^|[、，：。；.])(?:其中[，：])?' +
        indicator +
        '([0-9.]+)亿元(?:，同比(增长|下降|持平)([0-9.]+)%)?',
    ).exec(compact);
    if (!p) return [];
    return [
      {
        indicator,
        value: num(p[1]),
        unit: '亿元',
        yoyPct: p[3] ? Number(p[3]) * (p[2] === '下降' ? -1 : 1) : null,
      },
    ];
  });
}
financeTools.push(
  define(
    {
      name: 'cn_mof_budget',
      title: '财政收支 · 预算与分税种数值',
      publisher: '财政部国库司',
      topic: '财政金融',
      kind: 'table',
      home: furl,
      keywords: '财政 税收 增值税 个人所得税 教育支出 全国一般公共预算',
      description: '读取财政部财政收支情况正文，提取明确标注的累计金额和同比。可指定近期第几份。',
      example: { limit: 12 },
    },
    { ...listing, offset: z.int().min(0).max(5).default(0).describe('0 最近一期，1 上一期，以此类推') },
    async (c, v) => {
      const f = feeds.find((x) => x.name === 'cn_mof_releases')!;
      const list = await loadFeed(c, f);
      const article = required(
        list.filter((x) => x.title.includes('财政收支情况') && x.format === 'HTML')[v.offset],
        '本页无对应财政报告。',
      );
      const doc = parse(await c.text(article.url)),
        root = main(doc) ?? changed();
      const rows = needRows(budgetFigures(paragraphs(root).join('。')));
      return slice(
        rows.filter((x) => match(x.indicator, v.q)),
        v,
        {
          meta: { article },
          notes: ['通常为年初至报告期末的累计值；分税种并非穷尽，文本未明确标识的同比留空。'],
        },
      );
    },
  ),
);
