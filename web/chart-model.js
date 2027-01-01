import { fieldName, unitOf } from './ui.js';
const skip = new Set([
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
  'basePrice',
]);
const isMetric = (rows, k) => !skip.has(k) && rows.filter((r) => Number.isFinite(r[k])).length > 1;
const unique = (rows, k) => new Set(rows.map((x) => x[k]).filter((x) => x != null));
const splitBy = { cn_material_compare: 'product', cn_house_compare: 'city' };
const monthly = new Set([
  'cn_pmi_series',
  'cn_pmi_components',
  'cn_industry_series',
  'cn_retail_series',
  'cn_investment_series',
  'cn_property_series',
  'cn_industrial_profit_series',
  'cn_macro_panel',
  'cn_cpi_series',
  'cn_ppi_series',
  'cn_price_spread',
  'cn_house_price_series',
  'cn_house_compare',
  'cn_housing_breadth',
]);
const parts = ['上旬', '中旬', '下旬'];
function timeline(values, dimension, tool) {
  const sorted = [...values].sort((a, b) =>
    String(a)
      .replace(/[上中下]旬/, (s) => parts.indexOf(s))
      .localeCompare(
        String(b).replace(/[上中下]旬/, (s) => parts.indexOf(s)),
        'en',
        { numeric: true },
      ),
  );
  const first = sorted[0],
    last = sorted.at(-1);
  if (dimension === 'year' && sorted.every((y) => Number.isInteger(y)) && last - first < 100)
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const decads = sorted.every((x) => /^\d{4}-\d\d[上中下]旬$/.test(x));
  if (!decads && (!monthly.has(tool) || !sorted.every((x) => /^\d{4}-\d\d$/.test(x)))) return sorted;
  const perMonth = decads ? 3 : 1;
  const position = (s) =>
    (Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1) * perMonth +
    (decads ? parts.indexOf(s.slice(7)) : 0);
  const start = position(first),
    count = position(last) - start + 1;
  if (count < 1 || count > 300) return sorted;
  return Array.from({ length: count }, (_, i) => {
    const m = Math.floor((start + i) / perMonth);
    return (
      Math.floor(m / 12) +
      '-' +
      String((m % 12) + 1).padStart(2, '0') +
      (decads ? parts[(i + start) % 3] : '')
    );
  });
}
export function model(data) {
  const { rows, tool } = data;
  if (rows.length < 2) return null;
  const groupKey = unique(rows, 'period').size > 1 ? splitBy[tool] : undefined;
  const dim = ['year', 'period', 'date', 'time', 'end_of_day', 'end_of_date'].find(
    (k) =>
      rows.every((r) => r[k] != null) &&
      (groupKey ? unique(rows, k).size > 1 : unique(rows, k).size === rows.length),
  );
  const cat = [
    'name',
    'region',
    'product',
    'city',
    'market',
    'indicator',
    'industry',
    'place',
    'index',
  ].find((k) => rows.every((x) => typeof x[k] === 'string') && unique(rows, k).size === rows.length);
  if (!dim && (!cat || rows.length > 35)) return null;
  if (unique(rows, 'currency').size > 1) return null;
  if (
    dim &&
    ['product', 'indicator', 'market', 'city', 'area', 'industry', 'sv'].some(
      (k) => k !== groupKey && unique(rows, k).size > 1,
    )
  )
    return null;
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter(
    (k) =>
      isMetric(rows, k) &&
      unique(
        rows.map((r) => ({ u: unitOf(r, k) })),
        'u',
      ).size <= 1,
  );
  if (!keys.length) return null;
  const labelKey = dim || cat;
  const axis = dim ? timeline(unique(rows, dim), dim, tool) : rows.map((r) => r[cat]);
  const groupNames = groupKey ? [...unique(rows, groupKey)] : [''];
  const series = groupNames.map((name) => {
    const group = groupKey ? rows.filter((r) => r[groupKey] === name) : rows;
    const lookup = new Map(group.map((r) => [r[labelKey], r]));
    return { name, items: axis.map((x) => lookup.get(x)) };
  });
  return {
    axis,
    tool,
    keys,
    series,
    time: !!dim,
    labelKey,
    unit: (key) => (tool === 'cn_pmi_series' ? '%' : unitOf(rows[0], key)),
    label: (key) => fieldName(key, tool),
  };
}
export function windowed(chart, key, range) {
  const validIndices = chart.axis
    .map((_, i) => i)
    .filter((i) => chart.series.some((s) => Number.isFinite(s.items[i]?.[key])));
  const start = range > 0 && validIndices.length > range ? validIndices.at(-range) : 0;
  const labels = chart.axis.slice(start);
  const groups = chart.series.map((s) => ({ name: s.name, items: s.items.slice(start) }));
  const values = groups.flatMap((s) => s.items.map((x) => x?.[key]).filter(Number.isFinite));
  const obs = validIndices.filter((i) => i >= start).map((i) => i - start);
  return {
    labels,
    groups,
    values,
    obs,
    gaps: labels.length - obs.length,
    points: validIndices.length,
    low: Math.min(...values),
    high: Math.max(...values),
    mean: values.reduce((s, v) => s + v, 0) / values.length,
  };
}
