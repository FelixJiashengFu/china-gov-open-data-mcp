import {
  type Tool,
  flatten,
  isLocal,
  type Kind,
  type Topic,
  type Descriptor,
  labels,
  DataError,
  clean,
} from './core.js';
import { statTools } from './providers/statistics.js';
import { comparisonTools } from './providers/comparisons.js';
import { indicatorTools } from './providers/indicators.js';
import { seriesTools } from './providers/series.js';
import { analysisTools } from './providers/analysis.js';
import { snapshotTools, snapshotSummary } from './providers/snapshot.js';
import { financeTools } from './providers/finance.js';
import { sheetTools } from './providers/sheets.js';
import { policyTools } from './providers/policy.js';
import { lawTools } from './providers/law.js';
import { feedTools } from './providers/feeds.js';
import { weatherTools } from './providers/weather.js';
import { externalTools } from './providers/global.js';

export const tools = [
  ...analysisTools,
  ...comparisonTools,
  ...indicatorTools,
  ...seriesTools,
  ...statTools,
  ...policyTools,
  ...lawTools,
  ...financeTools,
  ...sheetTools,
  ...weatherTools,
  ...feedTools,
  ...externalTools,
  ...snapshotTools,
];
const byName = new Map(tools.map((t) => [t.name, t]));
if (byName.size !== tools.length) throw new Error('Duplicate tools');
export const byId = (name: string) => {
  const t = byName.get(name);
  if (!t) throw new DataError('UNKNOWN_TOOL', '查询名称不存在，请使用目录检索。');
  return t;
};
export interface SearchOptions {
  q?: string;
  topic?: Topic;
  kind?: Kind;
  publisher?: string;
  offline?: boolean;
  page?: number;
  limit?: number;
}
export const brief = (t: Tool) => ({
  name: t.name,
  title: t.title,
  publisher: t.publisher,
  kind: t.kind,
  topic: t.topic,
  description: t.description,
  channel: t.channel,
  example: t.example,
  home: t.home,
});
export type SearchItem = ReturnType<typeof brief>;
export const boost: Record<string, string> = {
  价格对比: 'cn_material_compare',
  多品种: 'cn_material_compare',
  铜铝: 'cn_material_compare',
  区间均价: 'cn_material_range',
  涨跌分布: 'cn_housing_breadth',
  多城: 'cn_house_compare',
  剪刀差: 'cn_price_spread',
  消费占比: 'cn_household_balance',
  产业结构: 'cn_gdp_structure',
  利润率: 'cn_industry_margins',
  学生数: 'cn_students_by_region',
  工资: 'cn_wage_compare',
  产能利用率: 'cn_capacity_series',
  创新指数: 'cn_innovation_series',
  gdp: 'cn_annual_series',
  国内生产总值: 'cn_annual_series',
  人口: 'cn_region_compare',
  省份: 'cn_region_compare',
  人口普查: 'cn_region_compare',
  省际: 'cn_region_compare',
  七普: 'cn_region_compare',
  政策: 'cn_policy_state_council',
  法规: 'cn_regulation_search',
  标准: 'cn_standard_search',
  国标: 'cn_standard_search',
  政府采购: 'cn_procurement_search',
  招标: 'cn_procurement_search',
  采购: 'cn_procurement_search',
  天气: 'cn_weather_forecast',
  气温: 'cn_weather_current',
  天气预报: 'cn_weather_forecast',
  汇率: 'cn_safe_parity',
  加元: 'cn_safe_parity',
  美元: 'cn_safe_parity',
  国债: 'cn_yield_sovereign',
  财政: 'cn_mof_budget',
  税收: 'cn_mof_budget',
  铜: 'cn_material_prices',
  铜价: 'cn_material_prices',
  电解铜: 'cn_material_prices',
  金属: 'cn_material_prices',
  钢铁: 'cn_material_prices',
  钢材: 'cn_material_prices',
  粗钢: 'cn_industry_series',
  生产资料: 'cn_material_prices',
  房价: 'cn_house_price_series',
  社融: 'cn_pbc_series',
  货币供应量: 'cn_pbc_series',
  m2: 'cn_pbc_series',
  pmi: 'cn_pmi_series',
  cpi: 'cn_cpi_series',
  ppi: 'cn_ppi_series',
  社零: 'cn_retail_series',
  教育: 'cn_table_catalog',
  研发: 'cn_rd_by_region',
  宏观: 'cn_macro_panel',
  粮食: 'cn_crop_by_region',
  年鉴: 'cn_yearbook',
  香港: 'cn_hk_datasets',
  进出口: 'cn_annual_trade',
  专利: 'cn_annual_patents',
  空气质量: 'cn_weather_air',
  研究生: 'cn_edu_province_graduate_students',
  有色金属: 'cn_material_prices',
};
const indexed = tools.map((t) => ({
  t,
  fields: [
    t.name,
    t.title,
    t.keywords,
    t.publisher,
    t.topic,
    t.description,
    JSON.stringify(t.example),
    labels[t.kind],
  ].map(flatten),
}));
export function findTools(o: SearchOptions = {}) {
  const q = clean(o.q).normalize('NFKC').toLowerCase();
  const parts = q.split(/[\s,、，/]+/u).filter(Boolean);
  const matches: { t: Tool; score: number }[] = [];
  for (const { t, fields } of indexed) {
    if (
      (o.topic && t.topic !== o.topic) ||
      (o.kind && t.kind !== o.kind) ||
      (o.publisher && !flatten(t.publisher).includes(flatten(o.publisher))) ||
      (o.offline && !isLocal(t.kind))
    )
      continue;
    let score = 0;
    for (const p of parts) {
      const direct = boost[p] === t.name;
      const ix = fields.findIndex((s) => s.includes(p));
      if (ix === -1 && !direct) {
        score = -1;
        break;
      }
      score +=
        (direct ? 120 : 0) +
        (fields[0] === p || fields[1] === p ? 100 : 0) +
        (ix === -1 ? 0 : [24, 32, 18, 14, 8, 8, 5, 3][ix]);
    }
    if (score >= 0) matches.push({ t, score });
  }
  if (parts.length && matches.length === 0) {
    // Full questions still get a useful suggestion when they include a well-known subject.
    const hints = Object.entries(boost)
      .filter(([k]) => q.includes(k))
      .sort((a, b) => b[0].length - a[0].length);
    for (const name of new Set(hints.map((h) => h[1]))) {
      const t = byName.get(name);
      if (
        t &&
        (!o.offline || isLocal(t.kind)) &&
        (!o.topic || o.topic === t.topic) &&
        (!o.kind || o.kind === t.kind) &&
        (!o.publisher || flatten(t.publisher).includes(flatten(o.publisher)))
      )
        matches.push({ t, score: 0 });
    }
  }
  return matches.sort((a, b) => b.score - a.score).map((x) => x.t);
}
export const descriptors = (): Descriptor[] => tools.map((t) => t.describe());
export function summary() {
  const byKind = Object.fromEntries(
    Object.keys(labels).map((k) => [k, tools.filter((t) => t.kind === k).length]),
  );
  const offline = tools.filter((t) => isLocal(t.kind)).length;
  return {
    tools: tools.length,
    offline,
    online: tools.length - offline,
    byKind,
    publisherLabels: new Set(tools.map((t) => t.publisher)).size,
    ...snapshotSummary,
  };
}
export function sourceList(o: SearchOptions = {}) {
  const grouped = new Map<string, Tool[]>();
  for (const t of findTools(o)) {
    const list = grouped.get(t.publisher) ?? [];
    list.push(t);
    grouped.set(t.publisher, list);
  }
  return [...grouped].map(([publisher, ts]) => ({
    publisher,
    tools: ts.length,
    online: ts.filter((t) => !isLocal(t.kind)).length,
    topics: [...new Set(ts.map((t) => t.topic))],
    kinds: [...new Set(ts.map((t) => t.kind))],
    url: ts[0].home,
    example: ts[0].name,
  }));
}
