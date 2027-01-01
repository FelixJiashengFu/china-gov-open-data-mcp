import {
  z,
  define,
  filter,
  listing,
  bad,
  clean,
  num,
  slice,
  query,
  match,
  needRows,
  required,
  changed,
  range,
  rangeOK,
  shDay,
  inRange,
  pageNo,
  size,
  type Row,
  type Tool,
  type Payload,
} from '../core.js';
import { workbook } from '../xlsx.js';
import { parse, text, grid, leafTables, anchors, plainDate } from '../html.js';
import type { Context } from '../http.js';
const safeHome = 'https://www.safe.gov.cn/safe/';
const safe = { publisher: '国家外汇管理局', topic: '外贸外汇', kind: 'table', channel: 'file' } as const;
const sheets = [
  ['balance', 'zggjszphb', '国际收支平衡表', 'BPM6', '国际收支 BOP 人民币 美元 SDR'],
  ['position', 'zggjtztcb', '中国国际投资头寸表', '头寸', 'IIP 资产 负债'],
  ['trade', 'zghyhfwmy', '货物和服务贸易', '货物和服务', '进出口 贸易差额 服务贸易'],
  ['portfolio', 'zgdwzqtzzcfgjdq', '中国对外证券投资资产', '证券投资', '跨境 投资'],
  ['banks', 'zgyhydwjrzcfz', '中国银行业对外金融资产和负债', '中国银行业', '银行 对外 外债'],
  ['settlement', 'yhjsh', '银行结售汇', '银行结售汇', '结汇 售汇 月度'],
  ['receipts', 'yhdkswsfk', '银行代客涉外收付款', '涉外收付款', '分地区 涉外收支'],
  ['investment', 'jrjgzjtz', '金融机构直接投资', '直接投资', 'FDI ODI'],
  ['reserves', 'whcb', '官方储备资产', '官方储备资产', '黄金 外汇储备'],
  ['conversion', 'gzhbdmyzslb', '各种货币对美元折算率', '折算率', '汇率 外汇 货币'],
  ['forex', 'zgwhscjygk', '中国外汇市场交易概况', '交易概况', '外汇市场 交易额'],
  ['debt', 'zgwz', '全口径外债情况', '全口径外债', '外债 负债'],
  [
    'parity_history',
    'rmbhlzjj',
    '往年人民币汇率中间价',
    '历史数据',
    '人民币 汇率 美元 欧元 加元 JPY USD CAD',
  ],
] as const;
const sheetFields = {
  ...filter,
  page: pageNo,
  limit: size(8, 40),
  sheet: z.int().min(0).max(120).default(1).describe('工作表编号。填 0 列出可见工作表'),
  column: z.int().min(1).max(2048).default(1).describe('首个显示的列号，从 1 开始'),
  width: z.int().min(1).max(80).default(20).describe('显示多少列，宽表可分段读取'),
};
const offset = z.int().min(0).max(15).default(0).describe('按栏目顺序选第几份，0 是第一份');
type Window = { q?: string; page: number; limit: number; sheet: number; column: number; width: number };
async function fileData(c: Context, url: string, v: Window, metadata: Row): Promise<Payload> {
  const { bytes } = await c.load(url);
  const { matrix, name, sheets } = workbook(bytes, v.sheet);
  if (v.sheet === 0)
    return slice(
      sheets.filter((x) => match(x.name, v.q)),
      v,
      { meta: { ...metadata, url } },
    );
  const start = v.column - 1,
    cols = matrix.reduce((m, r) => Math.max(m, r.length), 0);
  if (start >= cols) bad('起始列超出表格范围，共 ' + cols + ' 列。');
  const extract = (r: string[]) =>
    Array.from({ length: Math.min(cols - start, v.width) }, (_, i) => r[start + i] ?? '');
  const rows = matrix.flatMap((r, i) =>
    r.some(Boolean) && match(r.join(' '), v.q)
      ? [{ row: i + 1, firstCell: r[0] ?? '', cells: extract(r) }]
      : [],
  );
  return slice(rows, v, {
    meta: {
      ...metadata,
      url,
      name,
      sheets,
      totalColumns: cols,
      column: v.column,
      lastColumn: Math.min(cols, start + v.width),
      firstRows: matrix.slice(0, 7).map(extract),
      sourceRows: matrix.length,
    },
    notes: [
      '原工作簿数值按存储值读取，未套用 Excel 样式、日期格式或百分号格式。公式仅读取已保存的值，空白不是零。列号与行号从 1 起，q 在整行中匹配。',
    ],
  });
}
export const sheetTools: Tool[] = [];
for (const [id, slug, title, pattern, keywords] of sheets) {
  const home = safeHome + slug + '/index.html';
  sheetTools.push(
    define(
      {
        ...safe,
        name: 'cn_safe_' + id,
        title: '外汇局 · ' + title,
        home,
        description:
          '从' +
          title +
          '栏目解析公开 XLSX，可选择附件与工作表、分页筛行、切换列窗口。默认第一份可读工作簿。',
        keywords,
        example: { limit: 7 },
      },
      {
        ...sheetFields,
        offset,
        attachment: z.int().min(1).max(50).default(1).describe('同一发布内第几个 XLSX 附件，从 1 起'),
      },
      async (c, v) => {
        const doc = parse(await c.text(home));
        const items = anchors(doc, home).filter(
          (a) =>
            /^https:\/\/www\.safe\.gov\.cn\/safe\/\d{4}\/\d{4}\/\d+\.html$/.test(a.url) &&
            a.title.includes(pattern),
        );
        const item = required(items[v.offset], '该栏目没有这一期。');
        const article = parse(await c.text(item.url));
        const files = anchors(article, item.url).filter((x) =>
          /^https:\/\/www\.safe\.gov\.cn\/safe\/file\/.+\.xlsx$/i.test(x.url),
        );
        const link = required(
          files[v.attachment - 1],
          '该期没有对应的 XLSX 文件，部分历史报告只提供 XLS 或 PDF。',
        );
        const r = await fileData(c, link.url, v, {
          publication: item.title,
          article: item.url,
          attachments: files.map((x, i) => ({ attachment: i + 1, title: x.title })),
        });
        if (id === 'parity_history')
          r.notes?.push(
            '这是往年历史表。不同货币采用不同标价方向，请核对外汇局表下注释，当前汇率见 cn_safe_parity。',
          );
        return r;
      },
    ),
  );
}
const curr = safeHome + 'rmbhlzjj/index.html';
const indirect = [
  '澳门元',
  '林吉特',
  '卢布',
  '兰特',
  '韩元',
  '迪拉姆',
  '里亚尔',
  '福林',
  '兹罗提',
  '丹麦克朗',
  '瑞典克朗',
  '挪威克朗',
  '里拉',
  '比索',
  '泰铢',
];
const direct = ['美元', '欧元', '日元', '港元', '英镑', '澳元', '新西兰元', '新加坡元', '瑞士法郎', '加元'];
const ccys = [
  'USD',
  'EUR',
  'JPY',
  'HKD',
  'GBP',
  'AUD',
  'NZD',
  'SGD',
  'CHF',
  'CAD',
  'MOP',
  'MYR',
  'RUB',
  'ZAR',
  'KRW',
  'AED',
  'SAR',
  'HUF',
  'PLN',
  'DKK',
  'SEK',
  'NOK',
  'TRY',
  'MXN',
  'THB',
];
const quotes = new Map([...direct, ...indirect].map((s, i) => [s, ccys[i]]));
sheetTools.push(
  define(
    {
      ...safe,
      channel: 'web',
      name: 'cn_safe_parity',
      title: '人民币汇率中间价',
      home: curr,
      description: '外汇局公开表，每 100 单位原报价，同时换算 1 单位外币合人民币。默认美元。',
      keywords: '人民币 汇率 欧元 加元 日元 美元 人民币中间价 USD CAD CNY EUR',
      example: { currency: 'CAD', from: '2026-12-01', to: '2026-12-18', limit: 15 },
    },
    {
      ...range,
      page: pageNo,
      limit: size(20),
      currency: z
        .string()
        .trim()
        .min(1)
        .max(16)
        .default('USD')
        .describe('三位币种代码或中文名，ALL 取全部币种'),
    },
    async (c, v) => {
      const to = v.to ?? shDay(),
        from = v.from ?? new Date(Date.parse(to) - 13 * 86400000).toISOString().slice(0, 10);
      rangeOK({ from, to });
      if (Date.parse(to) - Date.parse(from) > 30 * 86400000) bad('单次最多查询 31 天。');
      const key = quotes.get(v.currency) ?? v.currency.toUpperCase();
      if (key !== 'ALL' && !ccys.includes(key)) bad('未收录此代码，可用 ' + ccys.join('、'));
      const url = query('https://www.safe.gov.cn/AppStructured/hlw/RMBQuery.do', {
        startDate: from,
        endDate: to,
        queryYN: 'true',
      });
      const root = parse(await c.text(url));
      const t = leafTables(root).find((t) => text(t).includes('美元') && text(t).includes('欧元'));
      if (!t) {
        if (/无数据|没有符合|未查询到|没有查询到/.test(text(root))) return slice([], v);
        return changed('未识别汇率表。');
      }
      const [headers, ...obs] = grid(t);
      const rows: Row[] = [];
      for (const r of obs) {
        const day = plainDate(r[0]);
        if (!day) continue;
        if (!inRange(day, { from, to })) changed('汇率表返回了所选区间以外的日期。');
        for (const [j, name] of headers.entries()) {
          const iso = quotes.get(name);
          if (!iso || (key !== 'ALL' && key !== iso)) continue;
          const raw = num(r[j]),
            reverse = indirect.includes(name);
          rows.push({
            date: day,
            currency: iso,
            name,
            quotePer100: raw,
            base: reverse ? 'CNY' : iso,
            quote: reverse ? iso : 'CNY',
            cnyPerUnit: raw && raw > 0 ? Number((reverse ? 100 / raw : raw / 100).toPrecision(12)) : null,
          });
        }
      }
      if (obs.length && !rows.length && !/无数据|没有符合|未查询到|没有查询到/.test(text(root)))
        changed('无法识别币种或日期。');
      c.cite(curr, new Date().toISOString(), '标价方式说明', 'reference');
      return slice(rows, v, {
        notes: [
          'quotePer100 为 100 单位 base 折合的 quote 数量。cnyPerUnit 是按标价方向换算的每单位外币人民币金额，非银行现汇买卖价。原始数据来自中国外汇交易中心。',
        ],
      });
    },
  ),
);
for (const [key, title, part] of [
  ['volumes', '公路水路运输量', '公路水路运输量'],
  ['ports', '港口货物、集装箱吞吐量', '港口货物'],
  ['investment', '公路水路交通固定资产投资', '固定资产投资'],
]) {
  const home = 'https://www.mot.gov.cn/shuju/';
  sheetTools.push(
    define(
      {
        name: 'cn_mot_' + key,
        title: '交通 · ' + title,
        topic: '交通能源',
        kind: 'table',
        channel: 'file',
        publisher: '交通运输部',
        home,
        description: '按发布批次读取' + title + '官方 Excel 表，支持按省份或港口查行。',
        keywords: '交通 港口 运输 货运 物流 进出口 公路 水路',
        example: { limit: 8 },
      },
      { ...sheetFields, offset },
      async (c, v) => {
        const releases = anchors(parse(await c.text(home)), home).filter(
          (x) => x.url.startsWith('https://xxgk.mot.gov.cn/jigou/zhghs/') && x.title.includes(part),
        );
        const item = required(releases[v.offset], '当前展示窗口没有所选期次。');
        const doc = parse(await c.text(item.url));
        const url = required(
          anchors(doc, item.url).find((x) =>
            /^https:\/\/xxgk\.mot\.gov\.cn\/jigou\/zhghs\/\d+\/\w+\.xlsx$/i.test(x.url),
          )?.url,
          '该期未提供 XLSX 数据。',
        );
        return fileData(c, url, v, { publication: item.title, article: item.url });
      },
    ),
  );
}
sheetTools.push(
  define(
    {
      name: 'cn_post_monthly',
      title: '邮政快递月度指标',
      topic: '交通能源',
      kind: 'table',
      publisher: '国家邮政局',
      home: 'https://www.spb.gov.cn/gjyzj/c100276/common_list.shtml',
      description: '按期读取全国邮政行业发展情况表，区分当月、累计与同比。',
      keywords: '快递 物流 邮政 邮件',
      example: { q: '快递' },
    },
    { ...listing, offset },
    async (c, v) => {
      const home = 'https://www.spb.gov.cn/gjyzj/c100276/common_list.shtml';
      const items = anchors(parse(await c.text(home)), home).filter(
        (a) => a.url.startsWith('https://www.spb.gov.cn/') && /月(?:份)?邮政行业/.test(a.title),
      );
      const article = required(items[v.offset], '未找到对应报告。');
      const doc = parse(await c.text(article.url));
      const table = leafTables(doc).find((t) => text(t).includes('指标名称')) ?? changed();
      const rows = grid(table)
        .filter((r) => r.length >= 6 && num(r[2]) !== null)
        .map((r) => ({
          indicator: clean(r[0]),
          unit: r[1],
          yearToDate: num(r[2]),
          month: num(r[3]),
          cumulativeYoyPct: num(r[4]),
          monthlyYoyPct: num(r[5]),
        }));
      return slice(
        needRows(rows).filter((x) => match(x.indicator, v.q)),
        v,
        { meta: { article } },
      );
    },
  ),
);
