import { z, define, num, slice, listing, match, required, clean, type Row, type Tool } from '../core.js';
import { archiveSearch, attribution, cite, nbsHome } from './snapshot.js';
import { commodities, housingRows, periodOf as month } from './statistics.js';

const meta = {
  publisher: '国家统计局（本地计算）',
  kind: 'analysis',
  topic: '经济产业',
  home: nbsHome,
} as const;
const yearMonth = z
  .string()
  .regex(/^\d{4}-(?:0[1-9]|1[0-2])$/)
  .optional()
  .describe('数据月 YYYY-MM，省略取快照中最近月');

const sortField =
  (field: string, desc = true) =>
  (a: Row, b: Row) =>
    a[field] == null
      ? b[field] == null
        ? 0
        : 1
      : b[field] == null
        ? -1
        : (Number(a[field]) - Number(b[field])) * (desc ? -1 : 1);
const dataset = (topic: string, period?: string) =>
  required(
    archiveSearch(topic).find((d) => !period || month(d.title) === period),
    '未收录该月，请先查对应发布目录。',
  );

export const analysisTools: Tool[] = [
  define(
    {
      ...meta,
      name: 'cn_material_movers',
      title: '同旬生产资料涨跌排行',
      keywords: '材料 金属 黑色 有色 价格 钢铁 铜 化工 排行',
      description:
        '按官方公布的比上旬涨跌幅排序，可按类别、品名或规格筛选。选定一个发布日期，省略时取最近一份快照。',
      example: { q: '有色金属', limit: 10 },
    },
    {
      ...listing,
      published: z.iso.date().optional(),
      direction: z.enum(['涨幅', '跌幅', '波动']).default('波动'),
    },
    (c, v) => {
      const d = required(
        archiveSearch('materials').find((d) => !v.published || d.date === v.published),
        '该发布日期没有收录的旬报。',
      );
      cite(c, d);
      const rows = commodities(d).filter((x) => x.changePct !== null && match(x, v.q));
      const score = (x: Row) =>
        v.direction === '波动'
          ? Math.abs(Number(x.changePct))
          : Number(x.changePct) * (v.direction === '涨幅' ? 1 : -1);
      rows.sort((a, b) => score(b) - score(a));
      return slice(rows, v, {
        meta: { published: d.date, criterion: v.direction },
        notes: ['按原表涨跌幅排列，“波动”为绝对值降序。不同单位的绝对价格不作横向比较。', attribution],
      });
    },
  ),
  define(
    {
      ...meta,
      name: 'cn_housing_counts',
      title: '70 城房价涨平跌城市数',
      keywords: '新房 二手房 房地产 住宅 房价 统计 城市',
      description: '以 100 为基准，对新房和二手房分别计算环比或同比上涨、持平和下降的城市数。',
      example: { period: '2026-11', basis: '环比' },
    },
    {
      period: yearMonth,
      basis: z.enum(['环比', '同比']).default('环比'),
      includeCities: z.boolean().default(false),
    },
    (c, v) => {
      const d = dataset('house', v.period);
      cite(c, d);
      const rows = ['新房', '二手房'].map((market) => {
        const a = housingRows(d, market);
        const up: string[] = [],
          flat: string[] = [],
          down: string[] = [];
        for (const x of a) {
          const value = v.basis === '同比' ? x.yoyIndex : x.momIndex;
          if (typeof value === 'number')
            (value === 100 ? flat : value > 100 ? up : down).push(String(x.city));
        }
        return {
          period: month(d.title),
          market,
          basis: v.basis,
          rising: up.length,
          unchanged: flat.length,
          falling: down.length,
          missing: 70 - up.length - down.length - flat.length,
          ...(v.includeCities ? { cities: { up, flat, down } } : {}),
        };
      });
      return {
        rows,
        notes: ['按原表显示精度比较指数与 100。城市未加权，数量不能当作全国房价变化幅度。', attribution],
      };
    },
  ),
  define(
    {
      ...meta,
      name: 'cn_crop_by_region',
      title: '分省粮棉产量、播种面积与单产',
      topic: '农业农村',
      keywords: '粮食 早稻 夏粮 棉花 农业 产量 省 亩',
      description: '按地区或产量排名查看 2026 年分省粮食、棉花、早稻、夏粮表。按表头校正列顺序，保留空值。',
      example: { crop: '粮食', limit: 8 },
    },
    {
      ...listing,
      crop: z.enum(['粮食', '棉花', '早稻', '夏粮']).default('粮食'),
      order: z.enum(['output10kt', 'areaKha', 'yieldKgHa', 'official']).default('output10kt'),
    },
    (c, v) => {
      const d = required(
        archiveSearch(v.crop === '棉花' ? 'cotton' : 'grain').find((x) =>
          x.title.includes(v.crop + '产量'),
        ),
        '未收录该品种。',
      );
      cite(c, d);
      const mat = d.tables.at(-1)!.rows;
      const cols = mat.slice(0, 2).reduce((acc, r) => {
        r.forEach((x, i) => {
          acc[i] = (acc[i] ?? '') + x.replace(/\s/g, '');
        });
        return acc;
      }, [] as string[]);
      const o = cols.findIndex((s) => s.includes('总产量')),
        y = cols.findIndex((s) => s.includes('单位面积')),
        a = cols.findIndex((s) => s.includes('播种面积'));
      const rows = mat
        .filter((r) => r[0] && !/全国|合计|地区|省份|注[:：]/.test(r[0]) && r.length >= 4)
        .map((r) => ({
          region: clean(r[0]),
          crop: v.crop,
          year: 2026,
          areaKha: num(r[a]),
          output10kt: num(r[o]),
          yieldKgHa: num(r[y]),
        }))
        .filter((x) => match(x.region, v.q));
      if (v.order !== 'official') rows.sort(sortField(v.order));
      return slice(rows, v, {
        meta: { units: { areaKha: '千公顷', output10kt: '万吨', yieldKgHa: '公斤/公顷' } },
        notes: ['只列地区，未报数值保留 null。全年粮食包括夏粮和早稻，不应再相加。', attribution],
      });
    },
  ),
  define(
    {
      ...meta,
      name: 'cn_rd_by_region',
      title: '省级研发经费与投入强度',
      topic: '科教创新',
      keywords: 'R&D 研究与试验发展 科研经费 省份 强度 排名 科技',
      description: '使用 2025 年全国科技经费投入统计公报，比较 31 省区市的研发支出与投入强度。',
      example: { order: 'intensityPct', limit: 10 },
    },
    { ...listing, order: z.enum(['intensityPct', 'spending100m', 'official']).default('spending100m') },
    (c, v) => {
      const d = dataset('rd');
      cite(c, d);
      const data = d.tables[2].rows;
      const rows = data
        .slice(2)
        .map((r) => ({ region: r[0], year: 2025, spending100m: num(r[1]), intensityPct: num(r[2]) }))
        .filter((x) => match(x.region, v.q));
      if (v.order !== 'official') rows.sort(sortField(v.order));
      return slice(rows, v, {
        meta: { national: { spending100m: num(data[1][1]), intensityPct: num(data[1][2]) } },
        notes: [
          'spending100m 单位为亿元，intensityPct 为 R&D 经费与地区生产总值的比值（%）。专项统计公报可能修订年度公报初值。',
          attribution,
        ],
      });
    },
  ),
  define(
    {
      ...meta,
      name: 'cn_macro_panel',
      title: '月度宏观指标对照',
      topic: '统计',
      description:
        '按观察月份对齐制造业 PMI、CPI 同比、PPI 同比、规上工业增加值当月同比和社零当月同比。只用有明确当月值的发布。',
      keywords: '月度 宏观 PMI CPI PPI 工业 零售 趋势',
      example: { limit: 12 },
    },
    listing,
    (c, v) => {
      const panel = new Map<string, Row>();
      const docs = archiveSearch('pmi').concat(...['cpi', 'ppi', 'industry', 'retail'].map(archiveSearch));
      for (const d of docs) {
        const t = month(d.title);
        if (!t) continue;
        const row = panel.get(t) ?? {
          period: t,
          pmi: null,
          cpiYoyPct: null,
          ppiYoyPct: null,
          industryYoyPct: null,
          retailYoyPct: null,
          sourceIds: {},
        };
        const mat = d.tables[0].rows;
        let val: number | null;
        if (d.topic === 'pmi') val = num(mat.find((r) => month(r[0].replace(/\s/g, '')) === t)?.[1]);
        else if (['cpi', 'ppi'].includes(d.topic)) val = num(mat[1]?.[2]);
        else val = mat[0].length >= 5 ? num(mat[2]?.[2]) : null;
        if (val !== null) {
          row[d.topic === 'pmi' ? 'pmi' : d.topic + 'YoyPct'] = val;
          (row.sourceIds as Row)[d.topic] = d.id;
        }
        panel.set(t, row);
      }
      const rows = [...panel.values()]
        .filter((x) => match(x.period, v.q))
        .sort((a, b) => String(b.period).localeCompare(String(a.period)));
      const result = slice(rows, v, {
        notes: [
          'PMI 临界点为 50，其他列为同比涨跌幅（%）。未收录、尚未公布或只有累计数据时留空，不用 1–2 月合并数填补单月。',
          attribution,
        ],
      });
      const ids = new Set(result.rows.flatMap((r) => Object.values(r.sourceIds as Row)));
      for (const d of docs) if (ids.has(d.id)) cite(c, d);
      return result;
    },
  ),
];
