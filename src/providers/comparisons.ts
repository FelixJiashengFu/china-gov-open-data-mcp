import {
  z,
  define,
  enums,
  flatten,
  bad,
  required,
  match,
  listing,
  filter,
  slice,
  type Tool,
} from '../core.js';
import { archiveSearch, attribution, cite, nbsHome, type Bulletin } from './snapshot.js';
import { commodities, housingRows, periodOf, type Commodity } from './statistics.js';

const info = {
  publisher: '国家统计局（本地计算）',
  kind: 'analysis',
  topic: '经济产业',
  home: nbsHome,
} as const;
const reports = archiveSearch('materials').map((d) => ({ d, items: commodities(d) }));
const housing = archiveSearch('house');
const end = z.iso.date().optional().describe('截至该发布日期（含），默认用最新收录的发布');
function windowOf<T extends { d: Bulletin }>(items: T[], v: { end?: string; periods: number }) {
  const selected = items.filter(({ d }) => !v.end || (d.date && d.date <= v.end)).slice(0, v.periods);
  if (!selected.length) bad('截止日期早于收录的第一份发布。');
  return selected.reverse();
}
const available = [...new Set(reports.flatMap(({ items }) => items.map((r) => r.product)))];
const shortName = (s: string) => s.split('（')[0];
export const productChoices = available.map((p) =>
  available.filter((k) => shortName(k) === shortName(p)).length === 1 ? shortName(p) : p,
);
function productName(term: string) {
  const names = available.filter((p) => [flatten(p), flatten(shortName(p))].includes(flatten(term)));
  if (names.length > 1) bad('规格不唯一，请选用完整名称：' + names.join('、'));
  return required(names[0], '未收录该产品，请核对品名或规格：' + term);
}
function distinct(names: string[]) {
  if (new Set(names).size !== names.length) bad('对比对象不能重复，请选用不同名称。');
  return names;
}
const priceRange = {
  periods: z.int().min(2).max(reports.length).default(12).describe('最近收录的旬报份数，缺期不补齐'),
  end,
};
const houseRange = {
  market: z.enum(['新房', '二手房']).default('新房'),
  periods: z.int().min(1).max(housing.length).default(housing.length).describe('最近收录的月报份数'),
  end,
};
const houseWindow = (v: { end?: string; periods: number }) =>
  windowOf(
    housing.map((d) => ({ d })),
    v,
  );
const rounded = (n: number) => Number(n.toFixed(2));
function breadth(values: (number | null)[], baseline: number) {
  const known = values.filter((n): n is number => n !== null);
  const rising = known.filter((n) => n > baseline).length;
  const falling = known.filter((n) => n < baseline).length;
  return {
    rising,
    unchanged: known.length - rising - falling,
    falling,
    missing: values.length - known.length,
    risingPct: known.length ? rounded((rising * 100) / known.length) : null,
  };
}
const gapNote = '按收录的发布次序取样。缺报不插值，前后两份发布未必是连续两旬。';
const stamp = (d: Bulletin) => ({ published: d.date, url: d.url });
export const cityChoices = housingRows(housing[0], '新房').map((r) => r.city);
export const comparisonTools: Tool[] = [
  define(
    {
      ...info,
      name: 'cn_material_compare',
      title: '多品种价格走势对比',
      keywords: '电解铜 铝锭 螺纹钢 硫酸 多品种 同基期 趋势 指数 ' + productChoices.join(' '),
      description:
        '对齐 2–5 个品种的旬度价格。以所选窗口内首个共同有报价的报告期为 100，同时保留原价、规格和单位。',
      example: { products: ['电解铜', '铝锭', '螺纹钢'], periods: 34 },
    },
    {
      products: z
        .array(z.string().trim().min(1).max(80))
        .min(2)
        .max(5)
        .describe('传入 2–5 个品名，多规格需填全称。可选 ' + productChoices.join('、')),
      ...priceRange,
    },
    (c, v) => {
      const products = distinct(v.products.map(productName));
      const series = windowOf(reports, v).map(({ d, items }) => ({
        d,
        period: items[0].period,
        prices: products.map((p) => items.find((r) => r.product === p)),
      }));
      const base = required(
        series.find((s) => s.prices.every((r) => r?.price != null && r.price > 0)),
        '窗口内没有共同的有效基期，请扩大期数或换用同期产品。',
      );
      for (const { d } of series) cite(c, d);
      const rows = series.flatMap(({ d, period, prices }) =>
        prices.map((r, i) => {
          const basis = base.prices[i]!;
          if (r && r.unit !== basis.unit) bad('统计单位变更，无法将不同单位连接为一条序列。');
          return {
            period,
            product: products[i],
            index100: r?.price == null ? null : rounded((r.price * 100) / basis.price!),
            price: r?.price ?? null,
            unit: basis.unit,
            changePct: r?.changePct ?? null,
            basePeriod: base.period,
            basePrice: basis.price,
            ...stamp(d),
          };
        }),
      );
      return {
        rows,
        meta: { products, basePeriod: base.period, periods: series.length },
        notes: [
          'index100 = 当期价 ÷ 共同基期该规格价格 × 100，为本地计算的相对指数。原价单位不同的品种只宜比较指数。未列品种填 null。',
          gapNote,
          attribution,
        ],
      };
    },
  ),
  define(
    {
      ...info,
      name: 'cn_material_range',
      title: '生产资料区间高低价与变动',
      keywords: '行情 振幅 价格 最高 最低 区间 均价 原料 化工',
      description: '按完整规格和单位汇总区间首末价、均价、高低点及所在旬。区间变动用首末有效报价计算。',
      example: { q: '有色金属', periods: 34 },
    },
    { ...listing, ...priceRange },
    (c, v) => {
      const window = windowOf(reports, v);
      const groups = new Map<string, Commodity[]>();
      for (const { d, items } of window) {
        cite(c, d);
        for (const r of items) {
          if (!match([r.product, r.category], v.q) || r.price === null) continue;
          const key = JSON.stringify([r.product, r.unit]);
          const group = groups.get(key) ?? [];
          group.push(r);
          groups.set(key, group);
        }
      }
      const rows = [...groups.values()].map((g) => {
        const start = g[0],
          last = g.at(-1)!;
        const low = g.reduce((a, b) => (b.price! < a.price! ? b : a));
        const high = g.reduce((a, b) => (b.price! > a.price! ? b : a));
        return {
          product: last.product,
          unit: last.unit,
          observations: g.length,
          firstPeriod: start.period,
          firstPrice: start.price,
          lastPeriod: last.period,
          lastPrice: last.price,
          rangeChangePct:
            g.length < 2 || !start.price ? null : rounded((last.price! / start.price - 1) * 100),
          meanPrice: rounded(g.reduce((s, r) => s + r.price!, 0) / g.length),
          lowPrice: low.price,
          lowPeriod: low.period,
          highPrice: high.price,
          highPeriod: high.period,
        };
      });
      return slice(rows, v, {
        meta: { periods: window.length },
        notes: [
          '各规格按有效报价等权平均，并列高低点显示最早一期。仅有一个报价时不计算区间涨跌幅。',
          gapNote,
          attribution,
        ],
      });
    },
  ),
  define(
    {
      ...info,
      name: 'cn_material_breadth',
      title: '生产资料涨跌品种数趋势',
      keywords: '市场广度 同旬 扩散 上涨 下跌 占比',
      description: '逐份旬报统计涨、平、跌品种数和上涨占比，可按分类或品名筛选。',
      example: { periods: 34 },
    },
    { ...filter, ...priceRange },
    (c, v) => {
      const rows = windowOf(reports, v).flatMap(({ d, items }) => {
        cite(c, d);
        const picked = items.filter((r) => match([r.product, r.category], v.q));
        return picked.length
          ? [
              {
                period: items[0].period,
                ...breadth(
                  picked.map((r) => r.changePct),
                  0,
                ),
                productsCount: picked.length,
                ...stamp(d),
              },
            ]
          : [];
      });
      return {
        rows,
        notes: [
          '按原表较上旬涨跌幅与 0 比较，上涨占比以涨跌幅非空的品种数为分母。各期品种范围可能不同，未加权。',
          gapNote,
          attribution,
        ],
      };
    },
  ),
  define(
    {
      ...info,
      name: 'cn_house_compare',
      title: '多城住宅价格指数对比',
      keywords: '北京 上海 广州 深圳 杭州 成都 房价 多城 同比 环比',
      description: '按城市和月份对齐 2–5 个城市的同类住宅价格指数，保留环比、同比和累计平均指数。',
      example: { cities: ['北京', '上海', '广州', '深圳'], market: '二手房' },
    },
    { cities: z.array(enums(cityChoices)).min(2).max(5).describe('选择 2–5 个不同城市'), ...houseRange },
    (c, v) => {
      const selected = distinct(v.cities);
      const rows = houseWindow(v).flatMap(({ d }) => {
        cite(c, d);
        const values = housingRows(d, v.market);
        return selected.map((city) => {
          const r = values.find((row) => row.city === city);
          return {
            period: periodOf(d.title),
            city,
            market: v.market,
            momIndex: r?.momIndex ?? null,
            yoyIndex: r?.yoyIndex ?? null,
            averageIndex: r?.averageIndex ?? null,
            ...stamp(d),
          };
        });
      });
      return {
        rows,
        notes: [
          '环比以上月为 100，同比以上年同月为 100，累计平均以上年同期为 100。未公布的平均指数留空。指数不能换算为每平方米价格。',
          attribution,
        ],
      };
    },
  ),
  define(
    {
      ...info,
      name: 'cn_housing_breadth',
      title: '70 城房价涨跌分布趋势',
      keywords: '城市 上涨占比 住宅 新房 二手房 环比 同比',
      description: '逐月统计同一住宅市场上涨、持平和下降的城市数，比较上涨城市占比。',
      example: { market: '新房', basis: '环比' },
    },
    { ...houseRange, basis: z.enum(['环比', '同比']).default('环比') },
    (c, v) => {
      const rows = houseWindow(v).map(({ d }) => {
        cite(c, d);
        const map = new Map(
          housingRows(d, v.market).map((r) => [r.city, v.basis === '同比' ? r.yoyIndex : r.momIndex]),
        );
        return {
          period: periodOf(d.title),
          market: v.market,
          basis: v.basis,
          ...breadth(
            cityChoices.map((city) => map.get(city) ?? null),
            100,
          ),
          ...stamp(d),
        };
      });
      return {
        rows,
        notes: [
          '各城市等权，按公布指数与 100 比较。上涨城市占比只计有效城市，不能作为全国房价涨幅。',
          attribution,
        ],
      };
    },
  ),
];
