import { createClient, type Inputs, type AnnualValue } from 'china-gov-open-data-mcp';

const cn = createClient({ offline: true });
const selection: Inputs['cn_annual_series'] = {
  indicator: 'gdp',
  startYear: 2021,
  endYear: 2025,
  revision: 'release',
};
const result = await cn.query('cn_annual_series', selection);
const latest: AnnualValue | undefined = result.rows.at(-1);
console.log(latest?.year, latest?.value, latest?.unit, latest?.revision);
console.log(result.sources);

const options: Inputs['cn_house_compare'] = { cities: ['上海', '成都'], market: '新房' };
const homes = await cn.query('cn_house_compare', options);
console.table(homes.rows.map(({ period, city, yoyIndex }) => ({ period, city, yoyIndex })));
const materials = await cn.query('cn_material_compare', { products: ['电解铜', '铝锭'] });
console.table(materials.rows.map(({ period, product, index100 }) => ({ period, product, index100 })));
