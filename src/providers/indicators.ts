import {
  z,
  define,
  num,
  slice,
  listing,
  match,
  bad,
  required,
  size,
  pages,
  type Tool,
  type Row,
} from '../core.js';
import { archiveSearch, attribution, cite, nbsHome, nbs, profiles, type Bulletin } from './snapshot.js';
import { periodOf } from './statistics.js';
import type { Context } from '../http.js';

const info = {
  publisher: '国家统计局（本地计算）',
  kind: 'analysis',
  topic: '统计',
  home: nbsHome,
} as const;
export const pct = (a: number | null, b: number | null) =>
  a === null || !b ? null : Number(((a * 100) / b).toFixed(2));
const diff = (a: number | null, b: number | null) =>
  a == null || b == null ? null : Number((a - b).toFixed(2));
const year = z.int().min(2018).max(2025);
const span = { startYear: year.default(2018), endYear: year.default(2025) };
function years(
  c: Context,
  v: { startYear: number; endYear: number },
  project: (f: Record<string, number>) => Row,
) {
  if (v.startYear > v.endYear) bad('起始年不能晚于结束年。');
  const rows = archiveSearch('annual')
    .reverse()
    .filter((d) => d.year! >= v.startYear && d.year! <= v.endYear)
    .map((d) => {
      cite(c, d);
      return {
        year: d.year,
        ...project(required(d.figures, '公报缺少年度指标。')),
        published: d.date,
        url: d.url,
      };
    });
  return {
    rows,
    notes: [
      '使用各年统计公报首发值，未混用后续核实值。金额为当年价格，派生比例保留两位小数。',
      attribution,
    ],
  };
}
function ranked(rows: Row[], field: string) {
  if (field === 'official') return rows;
  return rows.sort((a, b) =>
    a[field] == null
      ? b[field] == null
        ? 0
        : 1
      : b[field] == null
        ? -1
        : Number(b[field]) - Number(a[field]),
  );
}
const byPeriod = (topic: string) => new Map(archiveSearch(topic).map((d) => [periodOf(d.title), d]));
export function selectSources(c: Context, rows: Row[], docs: Bulletin[]) {
  const urls = new Set(rows.map((r) => r.url));
  for (const d of docs) if (urls.has(d.url)) cite(c, d);
}
export const indicatorTools: Tool[] = [
  define(
    {
      ...info,
      name: 'cn_price_spread',
      title: 'CPI 与 PPI 涨幅差',
      description: '按观察月对齐全国居民消费价格和工业生产者出厂价格，计算 CPI 涨幅减 PPI 涨幅的百分点差。',
      keywords: '通胀 物价 剪刀差 环比 同比 CPI PPI',
      example: { basis: '同比', limit: 12 },
    },
    { ...pages, limit: size(12), basis: z.enum(['同比', '环比']).default('同比') },
    (c, v) => {
      const consumer = byPeriod('cpi'),
        producer = byPeriod('ppi');
      const col = v.basis === '同比' ? 2 : 1;
      const periods = [...new Set([...consumer.keys(), ...producer.keys()])].sort().reverse();
      const result = slice(
        periods.map((period) => {
          const a = consumer.get(period),
            b = producer.get(period);
          const cpiPct = num(a?.tables[0].rows[1][col]),
            ppiPct = num(b?.tables[0].rows[1][col]);
          return {
            period,
            basis: v.basis,
            spreadPp: diff(cpiPct, ppiPct),
            cpiPct,
            ppiPct,
            cpiUrl: a?.url,
            ppiUrl: b?.url,
          };
        }),
        v,
        {
          notes: [
            'spreadPp = CPI 涨幅 − PPI 涨幅，单位为百分点。两者调查对象与权重不同，差值不能当作利润率。',
            attribution,
          ],
        },
      );
      for (const row of result.rows)
        for (const map of [consumer, producer]) {
          const d = map.get(String(row.period));
          if (d) cite(c, d);
        }
      return result;
    },
  ),
  define(
    {
      ...info,
      name: 'cn_gdp_structure',
      title: '三次产业增加值与 GDP 占比',
      description: '按首发公报对照国内生产总值及第一、第二、第三产业增加值（亿元），计算各产业占比。',
      keywords: '经济结构 产业结构 服务业 国内生产总值 GDP',
      example: { startYear: 2018, endYear: 2025 },
    },
    span,
    (c, v) =>
      years(c, v, (f) => ({
        primaryPct: pct(f.primary, f.gdp),
        secondaryPct: pct(f.secondary, f.gdp),
        tertiaryPct: pct(f.tertiary, f.gdp),
        gdp: f.gdp,
        primary: f.primary,
        secondary: f.secondary,
        tertiary: f.tertiary,
      })),
  ),
  define(
    {
      ...info,
      name: 'cn_household_balance',
      title: '居民人均收支与消费占比',
      topic: '民生保障',
      description: '对照各年全国居民人均可支配收入与消费支出（元），计算收支差与消费支出占收入的比例。',
      keywords: '人均消费 住户调查 收支差 可支配收入',
      example: { startYear: 2018 },
    },
    span,
    (c, v) => {
      const result = years(c, v, (f) => ({
        income: f.income,
        spending: f.spending,
        balance: diff(f.income, f.spending),
        spendingPct: pct(f.spending, f.income),
      }));
      result.notes.unshift('收支差仅为两项公布均值之差，不能直接解释为居民储蓄。消费占比为两项均值之比。');
      return result;
    },
  ),
  define(
    {
      ...info,
      name: 'cn_industry_margins',
      title: '分行业营收利润率与成本率',
      topic: '经济产业',
      description:
        '按报告期末选取规上工业分行业累计数据。计算利润总额和营业成本各占营业收入的比重，支持排序。',
      keywords: '规上工业 工业利润 营业收入 制造业 成本 毛利',
      example: { order: 'marginPct', limit: 10 },
    },
    {
      ...listing,
      period: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
        .optional()
        .describe('累计期末 YYYY-MM，省略取最新快照'),
      order: z.enum(['marginPct', 'costPct', 'revenue', 'profit', 'official']).default('marginPct'),
    },
    (c, v) => {
      const d = required(
        archiveSearch('profit').find((d) => !v.period || periodOf(d.title) === v.period),
        '没有对应累计期的工业利润数据。',
      );
      cite(c, d);
      const table = required(
        d.tables.find((t) => t.rows[0][0] === '行业'),
        '未识别分行业财务指标表。',
      );
      const rows = table.rows
        .slice(3)
        .filter((r) => r[0] && r[0] !== '总计' && num(r[1]) != null && match(r[0], v.q))
        .map((r) => {
          const revenue = num(r[1]),
            cost = num(r[3]),
            profit = num(r[5]);
          return {
            industry: r[0],
            period: periodOf(d.title),
            marginPct: pct(profit, revenue),
            costPct: pct(cost, revenue),
            revenue,
            cost,
            profit,
            unit: '亿元',
          };
        });
      return slice(ranked(rows, v.order), v, {
        notes: [
          '按年初至报告期末的累计金额计算，利润率为利润总额 ÷ 营业收入，成本率为营业成本 ÷ 营业收入。两项之和未必为 100%。',
          attribution,
        ],
      });
    },
  ),
  define(
    {
      ...info,
      name: 'cn_schooling_change',
      title: '分省平均受教育年限变化',
      topic: '人口与地区',
      description: '比较 31 省区市 2010 年与 2020 年 15 岁及以上人口平均受教育年限，按十年变化排序。',
      keywords: '七普 六普 人口 教育 水平 年限',
      example: { order: 'gainYears', limit: 10 },
    },
    {
      ...listing,
      order: z.enum(['gainYears', 'schoolYears', 'schoolYears2010', 'official']).default('gainYears'),
    },
    (c, v) => {
      cite(
        c,
        required(
          nbs.find((d) => d.id === 'seven6'),
          '未收录受教育程度公报。',
        ),
      );
      const rows = profiles()
        .slice(1)
        .filter((r) => match([r.name, r.fullName, r.code], v.q))
        .map((r) => ({
          region: r.name,
          gainYears: diff(r.schoolYears, r.schoolYears2010),
          schoolYears: r.schoolYears,
          schoolYears2010: r.schoolYears2010,
          unit: '年',
        }));
      return slice(ranked(rows, v.order), v, {
        notes: [
          '变化量为 2020 年减 2010 年的平均受教育年限，非增长百分比。两次普查统计人口构成可能不同。',
          attribution,
        ],
      });
    },
  ),
  define(
    {
      ...info,
      name: 'cn_rd_share',
      title: '分省研发经费份额与强度差',
      topic: '科教创新',
      description: '将 2025 年各地区研发经费与全国总额对照，并计算地区投入强度与全国值之差。',
      keywords: '科研 R&D 研发 投入占比 强度 省级',
      example: { order: 'nationalSharePct', limit: 10 },
    },
    {
      ...listing,
      order: z.enum(['nationalSharePct', 'intensityGapPp', 'official']).default('nationalSharePct'),
    },
    (c, v) => {
      const d = archiveSearch('rd')[0];
      cite(c, d);
      const mat = d.tables[2].rows;
      const spending = num(mat[1][1]),
        intensity = num(mat[1][2]);
      const rows = mat
        .slice(2)
        .filter((r) => match(r[0], v.q))
        .map((r) => ({
          region: r[0],
          year: 2025,
          nationalSharePct: pct(num(r[1]), spending),
          intensityGapPp: diff(num(r[2]), intensity),
          spending100m: num(r[1]),
          intensityPct: num(r[2]),
        }));
      return slice(ranked(rows, v.order), v, {
        meta: { national: { spending100m: spending, intensityPct: intensity } },
        notes: [
          '经费份额的分母是专项公报所列全国研发经费。强度差为地区研发经费占地区 GDP 的百分比减去全国强度，单位为百分点。',
          attribution,
        ],
      });
    },
  ),
];
