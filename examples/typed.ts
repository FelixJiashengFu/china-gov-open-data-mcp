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
