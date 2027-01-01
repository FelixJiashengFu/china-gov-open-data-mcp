import {
  define,
  z,
  bad,
  listing,
  match,
  num,
  slice,
  flatten,
  pages,
  required,
  type Row,
  type Topic,
  type Tool,
} from '../core.js';
import { readData, regions } from '../assets.js';
import { tableRows } from '../html.js';
import type { Context } from '../http.js';
export interface Matrix {
  title: string;
  rows: string[][];
}
export interface Bulletin {
  id: string;
  url: string;
  asOf: string;
  topic: string;
  title: string;
  date?: string;
  year?: number;
  tool?: string;
  tables: Matrix[];
  figures?: Record<string, number>;
}
export const nbs = readData<Bulletin[]>('nbs.json.gz');
export const edu = readData<Bulletin[]>('education.json.gz');
export const archive = [...nbs, ...edu];
export const attribution =
  '数据引自国家统计局网站（www.stats.gov.cn），请在引用时保留原表链接、单位和统计口径。';
export const nbsHome = 'https://www.stats.gov.cn/sj/';
const local = { publisher: '国家统计局', kind: 'snapshot', home: nbsHome, topic: '统计' } as const;
export const cite = (c: Context, d: Bulletin) => c.cite(d.url, d.asOf, d.title);
export const identify = (d: Bulletin) => ({
  id: d.id,
  title: d.title,
  topic: d.topic,
  published: d.date,
  year: d.year,
  url: d.url,
});
const educationNote =
  '来源为教育部 2024 年教育统计数据。发布站在采集时转到 HTTP，使用固定快照。保留中英表头，引用前请核对原表。';
const sample = 'annual2025';
const sub = z.int().min(1).max(250).default(1).describe('文章内表序号，从 1 开始');
const years = z.int().min(2018).max(2025).default(2025).describe('公报统计年份，2018 至 2025');
function getGrid(c: Context, d: Bulletin, t: number, v: { page: number; limit: number; q?: string }) {
  const m = d.tables[t - 1];
  if (!m) bad('这份发布只有 ' + d.tables.length + ' 张已收录表格，请先查 cn_table_catalog。');
  cite(c, d);
  const payload = tableRows(
    m.rows,
    v,
    { ...identify(d), table: t, tableTitle: m.title, tableCount: d.tables.length },
    d.topic === 'education' ? 6 : 4,
  );
  payload.notes?.push(d.topic === 'education' ? educationNote : attribution);
  return payload;
}
export const snapshotTools: Tool[] = [];
const index = archive.flatMap((d) =>
  d.tables.map((table, i) => ({ doc: d, i, table, labels: table.rows.map((r) => r[0] ?? '').join(' ') })),
);
snapshotTools.push(
  define(
    {
      ...local,
      name: 'cn_table_catalog',
      title: '查找随附统计表',
      publisher: '国家统计局、教育部',
      keywords: '离线表 统计资料 公报 月报 教育 经济 普查',
      description:
        '检索文章标题、表名与首列。取 id 和 table 调用 cn_stat_table。收录范围是本版快照，非完整官方数据库。',
      example: { q: '粗钢', limit: 5 },
    },
    {
      ...listing,
      source: z.enum(['全部', '国家统计局', '教育部']).default('全部'),
      id: z.string().max(48).optional(),
      topic: z.string().max(50).optional().describe('如 annual、education、cpi、materials、census'),
    },
    (c, v) => {
      const rows = index
        .filter(
          ({ doc: d, labels, table }) =>
            (!v.id || d.id === v.id) &&
            (!v.topic || d.topic === v.topic) &&
            (v.source === '全部' || (d.topic === 'education') === (v.source === '教育部')) &&
            match([d.title, table.title, labels], v.q),
        )
        .map(({ doc: d, table, i }) => ({
          ...identify(d),
          table: i + 1,
          tableTitle: table.title,
          rows: table.rows.length,
          tool: d.tool ?? 'cn_stat_table',
        }));
      const result = slice(rows, v, {
        meta: {
          documents: archive.length,
          tables: index.length,
          topics: [...new Set(archive.map((d) => d.topic))],
        },
        notes: [attribution, educationNote],
      });
      const seen = new Set(result.rows.map((r) => r.id));
      for (const d of archive) if (seen.has(d.id)) cite(c, d);
      return result;
    },
  ),
  define(
    {
      ...local,
      name: 'cn_stat_table',
      title: '按编号读取随附统计表',
      publisher: '国家统计局、教育部',
      description: '输入 cn_table_catalog 返回的 id 和 table，读取数据与表头。可按地区、指标或数值筛选。',
      example: { id: sample, table: 3, q: '粗钢' },
    },
    { ...listing, id: z.string().regex(/^[a-z0-9_]{2,48}$/), table: sub },
    (c, v) =>
      getGrid(
        c,
        required(
          archive.find((d) => d.id === v.id),
          '未收录该 id，请使用 cn_table_catalog 查询。',
        ),
        v.table,
        v,
      ),
  ),
  define(
    {
      ...local,
      name: 'cn_stat_find_rows',
      title: '跨表查找指标原始行',
      publisher: '国家统计局、教育部',
      description: '在离线表内查找数据行，可限定表名或发布主题。每行附带原表引用和表序号。',
      keywords: '全文 数据搜索 统计表',
      example: { q: '有色金属', title: '利润', limit: 5 },
    },
    {
      ...pages,
      q: z.string().trim().min(1).max(80),
      title: z.string().trim().min(1).max(80).optional(),
      topic: z.string().max(50).optional(),
    },
    (c, v) => {
      const rows: Row[] = [];
      for (const { doc: d, table, i } of index) {
        if ((v.topic && d.topic !== v.topic) || !match([d.title, table.title], v.title)) continue;
        table.rows.forEach((cells, j) => {
          if (match(cells.join(' '), v.q))
            rows.push({ id: d.id, table: i + 1, title: table.title, row: j + 1, cells, url: d.url });
        });
      }
      const result = slice(rows, v, {
        notes: [
          '各表单位、行列、统计期可能不同。请用 cn_stat_table 核对表头和计量单位。',
          attribution,
          educationNote,
        ],
      });
      const ids = new Set(result.rows.map((r) => r.id));
      for (const d of archive) if (ids.has(d.id)) cite(c, d);
      return result;
    },
  ),
);
for (const d of edu) {
  const province = d.tool!.includes('_province_');
  snapshotTools.push(
    define(
      {
        name: d.tool!,
        title: '教育 · ' + (province ? '分地区' : '全国') + ' · ' + d.title,
        topic: '科教创新',
        publisher: '教育部',
        kind: 'snapshot',
        home: d.url,
        keywords: (province ? '省份 省市 省级 ' : '全国 ') + ' 教育统计 MOE 2024 ' + d.title,
        description:
          '2024 年教育统计表。' +
          (province ? '按省名检索分地区数据。' : '按学段、类别或表内关键词检索全国数据。') +
          '返回原表行、单位和表头预览。',
        example: province ? { q: '广东', limit: 5 } : { limit: 8 },
      },
      listing,
      (c, v) => getGrid(c, d, 1, v),
    ),
  );
}
const annualGrid = [
  ['population', '年末人口与构成', '年末人口数', '人口与地区'],
  ['prices', '居民消费价格变动', '居民消费价格', '经济产业'],
  ['output', '主要工业产品产量', '工业主要产品|主要工业产品', '经济产业'],
  ['energy', '主要能源产品产量', '主要能源产品', '交通能源'],
  ['freight', '货物运输量', '完成货物运输量', '交通能源'],
  ['passengers', '旅客运输量', '完成旅客运输量', '交通能源'],
  ['investment', '分行业固定资产投资', '分行业固定资产投资', '经济产业'],
  ['capacity', '投资新增生产运营能力', '投资新增主要', '经济产业'],
  ['property', '房地产开发与销售', '房地产开发和销售', '经济产业'],
  ['trade', '货物进出口总额', '货物进出口总额', '外贸外汇'],
  ['exports', '主要商品出口量与金额', '主要商品出口', '外贸外汇'],
  ['imports', '主要商品进口量与金额', '主要商品进口', '外贸外汇'],
  ['partners', '主要贸易伙伴', '主要国家和地区货物', '外贸外汇'],
  ['fdi', '外商直接投资', '外商直接投资', '外贸外汇'],
  ['odi', '对外非金融类直接投资', '对外非金融类直接投资', '外贸外汇'],
  ['credit', '金融机构存贷款', '金融机构本外币存贷款', '财政金融'],
  ['patents', '专利申请与授权', '专利', '科教创新'],
] as const;
for (const [id, title, pattern, topic] of annualGrid) {
  const candidates = nbs
    .filter((d) => d.topic === 'annual')
    .map((d) => ({ d, t: d.tables.findIndex((t) => new RegExp(pattern).test(t.title)) + 1 }))
    .filter((x) => x.t);
  if (!candidates.length) throw new Error('No annual table ' + id);
  snapshotTools.push(
    define(
      {
        ...local,
        name: 'cn_annual_' + id,
        title: '年度公报 · ' + title,
        topic,
        home: candidates[0].d.url,
        description:
          '按公报统计年份查' +
          title +
          '。已收录 ' +
          candidates
            .map((x) => x.d.year)
            .reverse()
            .join('、') +
          ' 年，保留当期口径。',
        example: { year: candidates[0].d.year, limit: 8 },
      },
      { ...listing, year: years },
      (c, v) => {
        const x = required(
          candidates.find((x) => x.d.year === v.year),
          '所选年公报无此同名表。可用年份 ' + candidates.map((x) => x.d.year).join('、'),
        );
        return getGrid(c, x.d, x.t, v);
      },
    ),
  );
}
const fields = {
  gdp: ['国内生产总值（当年价格）', '亿元'],
  growth: ['国内生产总值实际增长率', '%'],
  perCapitaGDP: ['人均国内生产总值', '元'],
  primary: ['第一产业增加值', '亿元'],
  secondary: ['第二产业增加值', '亿元'],
  tertiary: ['第三产业增加值', '亿元'],
  income: ['全国居民人均可支配收入', '元'],
  spending: ['全国居民人均消费支出', '元'],
  rd: ['研究与试验发展经费支出', '亿元'],
} as const;
const finalGDP = nbs.find((d) => d.topic === 'gdp' && d.title.includes('2025年国内生产总值最终核实'));
const dataYear = z.int().min(2018).max(2025);
snapshotTools.push(
  define(
    {
      ...local,
      name: 'cn_annual_series',
      title: '全国年度指标序列',
      description:
        '2018–2025 年首发公报时间序列。指标 gdp、growth、perCapitaGDP、primary、secondary、tertiary、income、spending、rd。可选 2025 GDP 最终核实数。',
      keywords: '经济 GDP 国内生产总值 人均 收入 支出 研发 一二三产业 增长率 R&D',
      example: { indicator: 'gdp', startYear: 2018, endYear: 2025 },
    },
    {
      indicator: z.enum(Object.keys(fields) as (keyof typeof fields)[]).default('gdp'),
      startYear: dataYear.default(2018),
      endYear: dataYear.default(2025),
      revision: z
        .enum(['release', 'final2025'])
        .default('release')
        .describe('release 同一首发口径，final2025 仅允许 2025 年 GDP 和实际增速'),
    },
    (c, v) => {
      if (v.startYear > v.endYear) bad('起始年不能晚于结束年。');
      const key = v.indicator;
      const [label, unit] = fields[key];
      const rows: Row[] = [];
      if (v.revision === 'final2025' && (!['gdp', 'growth'].includes(key) || v.endYear !== 2025))
        bad('最终核实仅适用于包含 2025 年的 GDP 或实际增速序列。');
      for (const d of nbs.filter((x) => x.topic === 'annual').reverse()) {
        const year = d.year!;
        if (year < v.startYear || year > v.endYear) continue;
        const fin = v.revision === 'final2025' && year === 2025;
        const doc = fin ? required(finalGDP, '未收录核实数') : d;
        const value = fin
          ? num(doc.tables[0].rows.find((x) => x[0] === 'GDP')?.[key === 'gdp' ? 1 : 2])
          : (d.figures?.[key] ?? null);
        cite(c, doc);
        rows.push({
          year,
          indicator: key,
          label,
          value,
          unit,
          revision: fin ? '最终核实' : '年度公报',
          published: doc.date,
          url: doc.url,
        });
      }
      return {
        rows,
        notes: [
          '年度公报为各年发布时的数值，后续可能修订，不能当作统一历史修订序列。GDP 现价值的同比不等同于实际增长率。',
          attribution,
        ],
      };
    },
  ),
);
for (const [i, title] of [
  '单位基本情况',
  '第二产业',
  '第三产业（一）',
  '第三产业（二）',
  '新兴产业与研发',
  '分地区单位与从业人员',
].entries()) {
  const d = required(
    nbs.find((d) => d.id === 'ec' + (i + 1)),
    '缺失经济普查表',
  );
  snapshotTools.push(
    define(
      {
        ...local,
        name:
          'cn_economic_census_' + ['units', 'industry', 'commerce', 'services', 'innovation', 'regions'][i],
        title: '第五次经济普查 · ' + title,
        topic: '经济产业',
        home: d.url,
        description: '2023 年第五次全国经济普查，' + title + '。先列出表目录，再按表号和关键词读取。',
        example: { table: 1, limit: 6 },
      },
      { ...listing, table: z.int().min(0).max(d.tables.length).default(0).describe('0 查目录，1 起选表') },
      (c, v) => {
        if (v.table) return getGrid(c, d, v.table, v);
        cite(c, d);
        return slice(
          d.tables
            .map((t, j) => ({ table: j + 1, title: t.title, rows: t.rows.length }))
            .filter((r) => match(r.title, v.q)),
          v,
        );
      },
    ),
  );
}
function provinceRow(key: string, index: number, name: string): string[] {
  const d = nbs.find((x) => x.id === key);
  const names = name === '全国' ? ['全国', '合计', '总计'] : [name];
  return d?.tables[index]?.rows.find((r) => names.includes(flatten(r[0]).replace(/\[\d+\]/g, ''))) ?? [];
}
export function profiles() {
  return [{ name: '全国', code: 'CN', fullName: '全国', url: nbsHome }, ...regions].map((r) => {
    const name = r.name,
      a = provinceRow('seven3', 0, name),
      b = provinceRow('seven4', 0, name),
      h = provinceRow('seven5', 1, name),
      e = provinceRow('seven6', 0, name),
      y = provinceRow('seven6', 1, name),
      f = provinceRow('ec6', 0, name),
      w = provinceRow('ec6', 1, name);
    return {
      name,
      code: r.code,
      fullName: r.fullName,
      population: num(a[1]),
      sharePct: num(a[2]),
      malePct: num(b[1]),
      femalePct: num(b[2]),
      sexRatio: num(b[3]),
      age0to14Pct: num(h[1]),
      age15to59Pct: num(h[2]),
      age60PlusPct: num(h[3]),
      age65PlusPct: num(h[4]),
      collegePer100k: num(e[1]),
      highSchoolPer100k: num(e[2]),
      middlePer100k: num(e[3]),
      primaryPer100k: num(e[4]),
      schoolYears: num(y[1]),
      schoolYears2010: num(y[2]),
      legalEntities10k: num(f[1]),
      establishments10k: num(f[3]),
      employees10k: num(w[1]),
      womenEmployees10k: num(w[2]),
    };
  });
}
const profilesData = profiles();
const censusKeys = [
  'population',
  'sharePct',
  'malePct',
  'femalePct',
  'sexRatio',
  'age0to14Pct',
  'age15to59Pct',
  'age60PlusPct',
  'age65PlusPct',
  'collegePer100k',
  'highSchoolPer100k',
  'middlePer100k',
  'primaryPer100k',
  'schoolYears',
  'schoolYears2010',
  'legalEntities10k',
  'establishments10k',
  'employees10k',
  'womenEmployees10k',
] as const;
const regionFilter = z
  .array(z.string().trim().min(1).max(24))
  .min(1)
  .max(32)
  .optional()
  .describe('例如 ["北京","广东","510000"]，默认 31 省区市，不含全国合计');
const measures = z.enum(censusKeys);
function regionResult(c: Context, names: string[] | undefined, keys: (typeof censusKeys)[number][]) {
  const selected = names
    ? [
        ...new Set(
          names.map((x) =>
            required(
              profilesData.find((r) => [r.code, r.name, r.fullName].includes(x)),
              '地区未匹配 ' + x,
            ),
          ),
        ),
      ]
    : profilesData.slice(1);
  for (const key of ['seven3', 'seven4', 'seven5', 'seven6', 'ec6'])
    cite(
      c,
      nbs.find((d) => d.id === key)!,
    );
  const notes = [
    '七普时点为 2020-11-01 零时。population 为人，Pct 为百分比，sexRatio 以女性 100 计，Per100k 为每十万人，schoolYears 为 15 岁及以上平均受教育年限（年）。65 岁及以上已计入 60 岁及以上。',
    '全国人口含现役军人，省份合计不一定等于全国。经济普查为 2023 年末第二、三产业，单位数以万个计，从业人员以万人计。',
    attribution,
  ];
  return {
    rows: selected.map((r) => ({
      name: r.name,
      code: r.code,
      ...Object.fromEntries(keys.map((k) => [k, r[k]])),
    })),
    notes,
  };
}
snapshotTools.push(
  define(
    {
      ...local,
      name: 'cn_region_compare',
      title: '省区市横向比较',
      topic: '人口与地区',
      description: '对比七普（2020）人口、年龄、受教育水平和五经普（2023）单位数、就业。可按单个指标排序。',
      keywords: '人口 省份 比较 排名 四川 北京 上海 广东 省际 就业 学历 人口普查 年龄 性别 老龄化',
      example: {
        regions: ['北京', '上海', '广东', '四川'],
        metrics: ['population', 'age65PlusPct', 'schoolYears', 'legalEntities10k'],
      },
    },
    {
      regions: regionFilter,
      metrics: z
        .array(measures)
        .min(1)
        .max(19)
        .default(['population', 'age65PlusPct', 'schoolYears', 'legalEntities10k', 'employees10k']),
      sortBy: measures.optional(),
      order: z.enum(['asc', 'desc']).default('desc'),
    },
    (c, v) => {
      const keys = [...new Set(v.metrics)];
      if (v.sortBy && !keys.includes(v.sortBy)) keys.push(v.sortBy);
      const data = regionResult(c, v.regions, keys);
      const sort = v.sortBy;
      if (sort)
        data.rows.sort((a: Row, b: Row) =>
          a[sort] === null
            ? 1
            : b[sort] === null
              ? -1
              : (Number(a[sort]) - Number(b[sort])) * (v.order === 'desc' ? -1 : 1),
        );
      return data;
    },
  ),
  define(
    {
      ...local,
      name: 'cn_region_profile',
      title: '地区人口、教育与法人单位概况',
      topic: '人口与地区',
      description: '按省级名称或代码返回七普与五经普的 19 个指标。全国合计输入“全国”。',
      example: { region: '四川' },
    },
    { region: z.string().trim().min(1).max(24) },
    (c, v) => regionResult(c, [v.region], [...censusKeys]),
  ),
);
export const snapshotSummary = {
  documents: archive.length,
  tables: index.length,
  rows: index.reduce((a, b) => a + b.table.rows.length, 0),
  educationTables: edu.length,
  nbsDocuments: nbs.length,
};
export const archiveSearch = (topic: string) => nbs.filter((d) => d.topic === topic);
export const topicLabels: Record<string, [string, Topic]> = {
  materials: ['流通领域重要生产资料价格', '经济产业'],
  pmi: ['采购经理指数', '经济产业'],
  ppi: ['工业生产者价格', '经济产业'],
  cpi: ['居民消费价格', '民生保障'],
  house: ['70 城住宅销售价格指数', '经济产业'],
  industry: ['规模以上工业增加值与产品', '经济产业'],
  profit: ['工业企业经济效益与利润', '经济产业'],
  invest: ['固定资产投资', '经济产业'],
  property: ['房地产市场', '经济产业'],
  retail: ['社会消费品零售总额', '经济产业'],
  gdp: ['国内生产总值核算', '统计'],
  grain: ['粮食播种面积与产量', '农业农村'],
  cotton: ['棉花播种面积与产量', '农业农村'],
  income: ['居民收入与消费支出', '民生保障'],
  capacity: ['工业产能利用率', '经济产业'],
  rd: ['科技经费投入', '科教创新'],
  culture: ['文化产业营业收入', '经济产业'],
  livelihood: ['农民工监测调查', '民生保障'],
  innovation: ['中国创新指数', '科教创新'],
  wage: ['城镇单位就业人员工资', '民生保障'],
  population: ['人口抽样调查', '人口与地区'],
};
for (const [key, [title, topic]] of Object.entries(topicLabels)) {
  const publications = archiveSearch(key);
  if (!publications.length) continue;
  snapshotTools.push(
    define(
      {
        ...local,
        name: 'cn_archive_' + key,
        title: '发布表 · ' + title,
        topic,
        description:
          '按发布日期选择本版收录的' +
          title +
          '原表。默认最近一篇的首张表，list=true 查看完整日期、文章与表目录。',
        keywords: key + ' 统计局 数据表',
        home: publications[0].url,
        example: { limit: 8 },
      },
      {
        ...listing,
        published: z.iso.date().optional().describe('发布日期 YYYY-MM-DD，并非数据统计期'),
        table: sub,
        list: z.boolean().default(false).describe('只列所收录的发布日期与表名'),
      },
      (c, v) => {
        if (v.list) {
          const r = slice(
            publications
              .map((d) => ({
                ...identify(d),
                tables: d.tables.map((t, i) => ({ table: i + 1, title: t.title })),
              }))
              .filter((x) => match(x, v.q)),
            v,
          );
          for (const d of publications) if (r.rows.some((a) => a.id === d.id)) cite(c, d);
          return r;
        }
        return getGrid(
          c,
          required(
            v.published ? publications.find((x) => x.date === v.published) : publications[0],
            '该发布日期没有收录表。请设置 list=true 核对。',
          ),
          v.table,
          v,
        );
      },
    ),
  );
}
