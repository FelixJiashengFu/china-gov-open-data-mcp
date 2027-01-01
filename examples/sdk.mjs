import { createClient, toCSV } from 'china-gov-open-data-mcp';
const cn = createClient({ offline: true });
const { items } = cn.search('电解铜');
console.log(items.map((x) => x.name));
const prices = await cn.query('cn_material_prices', { q: '电解铜', limit: 4 });
console.table(prices.rows);
console.log(toCSV(prices, { bom: false }));
const regions = await cn.query('cn_region_compare', {
  regions: ['江苏', '四川', '广东'],
  metrics: ['population', 'age65PlusPct', 'schoolYears', 'employees10k'],
});
console.table(regions.rows);

const comparison = await cn.query('cn_material_compare', {
  products: ['电解铜', '铝锭', '螺纹钢'],
  periods: 12,
});
console.table(comparison.rows.map(({ period, product, index100 }) => ({ period, product, index100 })));
const metals = await cn.collect('cn_material_prices', { q: '有色金属' });
console.log(metals.count, metals.sources.length);
