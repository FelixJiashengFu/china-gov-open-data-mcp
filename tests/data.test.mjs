import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient, summary, DataError, isLocal, toCSV, toMarkdown } from '../dist/index.js';
import { archive, nbs, edu, profiles } from '../dist/providers/snapshot.js';
import { commodities, housingRows, periodOf } from '../dist/providers/statistics.js';
import { readFileSync } from 'node:fs';
const c = createClient({ offline: true });
test('all published descriptors are distinct and have strict schemas, examples and documentation', () => {
  const api = c.catalog();
  assert.equal(api.length, 370);
  assert.equal(new Set(api.map((t) => t.name)).size, api.length);
  assert.equal(summary().online, 181);
  assert.equal(summary().offline, 189);
  for (const t of api) {
    assert.match(t.name, /^cn_[a-z0-9_]{2,57}$/);
    assert.equal(t.inputSchema.additionalProperties, false, t.name);
    assert.equal(t.inputSchema.type, 'object');
    assert.ok(t.title && t.description && t.example && t.publisher);
    assert.equal(new URL(t.home).protocol, 'https:');
  }
});
test('each offline example returns traceable evidence and survives JSON round trip', async () => {
  for (const t of c.catalog().filter((t) => isLocal(t.kind))) {
    const r = await c.run(t.name, t.example);
    assert.ok(r.rows.length > 0, t.name);
    assert.ok(r.sources.length > 0, t.name);
    assert.equal(r.count, r.rows.length);
    assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
    assert.ok(r.sources.every((s) => s.mode === 'reference' || s.mode === 'snapshot'));
  }
});
test('manifest reconciles every source and matrix', () => {
  const m = JSON.parse(readFileSync(new URL('../data/manifest.json', import.meta.url)));
  assert.equal(m.length, 285);
  assert.equal(new Set(m.map((x) => x.url)).size, m.length);
  assert.deepEqual(new Set(m.map((x) => x.id)), new Set(archive.map((x) => x.id)));
  assert.equal(edu.length, 105);
  assert.equal(nbs.length, 180);
  let tables = 0;
  for (const a of archive) {
    assert.ok(a.tables.length > 0);
    assert.ok(Number.isFinite(Date.parse(a.asOf)));
    assert.ok(['www.moe.gov.cn', 'www.stats.gov.cn'].includes(new URL(a.url).hostname));
    for (const t of a.tables) {
      tables++;
      assert.ok(t.title);
      assert.ok(t.rows.length > 1);
      assert.ok(t.rows.every((r) => r.every((x) => typeof x === 'string')));
    }
  }
  assert.equal(tables, 678);
});
test('all 45 province education tables have a row for every region', () => {
  const prov = edu.filter((d) => d.tool.includes('province'));
  assert.equal(prov.length, 45);
  for (const d of prov)
    for (const region of profiles().slice(1))
      assert.ok(
        d.tables[0].rows.some((r) => r[0]?.replace(/\s/g, '').startsWith(region.name)),
        d.title + region.name,
      );
});
test('2020 census totals include service personnel but not regional double counting', async () => {
  const a = await c.query('cn_region_compare', {
    metrics: ['population', 'malePct', 'femalePct', 'age0to14Pct', 'age15to59Pct', 'age60PlusPct'],
  });
  assert.equal(a.count, 31);
  assert.equal(new Set(a.rows.map((x) => x.code)).size, 31);
  assert.equal(a.rows.reduce((s, x) => s + x.population, 0) + 2000000, 1411778724);
  for (const x of a.rows) {
    assert.ok(Math.abs(100 - x.malePct - x.femalePct) < 0.02);
    assert.ok(Math.abs(100 - x.age0to14Pct - x.age15to59Pct - x.age60PlusPct) < 0.03);
  }
  const b = (await c.query('cn_region_profile', { region: '110000' })).rows[0];
  assert.equal(b.population, 21893095);
  assert.equal(b.collegePer100k, 41980);
  assert.equal(b.schoolYears, 12.64);
  assert.ok(profiles().every((p) => Object.values(p).every((v) => v != null)));
});
test('region aliases deduplicate and ranking is numeric', async () => {
  const r = await c.query('cn_region_compare', {
    regions: ['广东', '北京', '北京市', '上海市'],
    sortBy: 'population',
  });
  assert.deepEqual(
    r.rows.map((x) => x.name),
    ['广东', '上海', '北京'],
  );
  await assert.rejects(() => c.run('cn_region_profile', { region: '成都' }), { code: 'NOT_FOUND' });
});
test('time series retain distinct GDP vintages with different primary URLs', async () => {
  const a = await c.query('cn_annual_series');
  const b = await c.query('cn_annual_series', { revision: 'final2025' });
  assert.equal(a.count, 8);
  assert.equal(a.rows[0].value, 900309);
  assert.equal(a.rows.at(-1).value, 1401879);
  assert.equal(b.rows.at(-1).value, 1400573);
  assert.notEqual(a.rows.at(-1).url, b.rows.at(-1).url);
  for (const indicator of [
    'gdp',
    'growth',
    'perCapitaGDP',
    'income',
    'spending',
    'primary',
    'secondary',
    'tertiary',
    'rd',
  ])
    assert.ok(
      (await c.query('cn_annual_series', { indicator })).rows.every((x) => Number.isFinite(x.value)),
    );
  await assert.rejects(() => c.run('cn_annual_series', { indicator: 'rd', revision: 'final2025' }), {
    code: 'INVALID_ARGUMENT',
  });
  await assert.rejects(() => c.run('cn_annual_population', { year: 2020 }), { code: 'NOT_FOUND' });
});
test('industrial prices match the published period, amount, unit and change', async () => {
  const reports = nbs.filter((d) => d.topic === 'materials');
  assert.equal(reports.length, 34);
  for (const d of reports) {
    const rows = commodities(d);
    assert.equal(rows.length, 50);
    assert.ok(rows.every((x) => x.price > 0 && x.unit.startsWith('元/')));
  }
  const r = await c.query('cn_material_prices', { q: '电解铜', limit: 50 });
  assert.equal(r.count, 34);
  assert.equal(r.sources.length, 34);
  assert.equal(r.rows[0].price, 94941.7);
  assert.equal(r.rows[0].changePct, -4.6);
  assert.equal(r.rows[0].unit, '元/吨');
  assert.equal(r.rows[0].published, '2026-12-24');
  assert.equal(r.rows.at(-1).period, '2025-12下旬');
  assert.equal(
    (await c.query('cn_material_prices', { q: '电解铜', from: '2026-12-24', to: '2026-12-24' })).count,
    1,
  );
});
test('each housing table holds two distinct groups of 70 cities, including January without an average', async () => {
  const reports = nbs.filter((d) => d.topic === 'house');
  for (const d of reports)
    for (const market of ['新房', '二手房']) {
      const rows = housingRows(d, market);
      assert.equal(rows.length, 70);
      assert.equal(new Set(rows.map((x) => x.city)).size, 70);
    }
  const x = await c.query('cn_house_price_series', { q: '成都', market: '二手房', limit: 20 });
  assert.equal(x.count, 12);
  assert.ok(x.rows.every((r) => r.period !== '2026-01' || r.averageIndex === null));
  const y = await c.query('cn_housing_counts', { period: '2026-11' });
  assert.equal(y.rows[0].rising, 13);
  for (const r of y.rows) assert.equal(r.rising + r.unchanged + r.falling, 70);
});
test('macro panel uses observation month and does not substitute cumulative values', async () => {
  const a = await c.query('cn_macro_panel', { limit: 20 });
  assert.equal(a.count, 13);
  assert.equal(a.rows.find((r) => r.period === '2026-02').retailYoyPct, null);
  assert.equal(a.rows.find((r) => r.period === '2026-06').retailYoyPct, 1);
  assert.equal(a.rows.find((r) => r.period === '2026-11').industryYoyPct, 4.6);
  assert.equal(a.rows[0].pmi, 49.5);
  assert.equal(a.rows[0].ppiYoyPct, null);
  for (const d of nbs.filter((d) =>
    ['materials', 'retail', 'profit', 'industry', 'pmi', 'cpi', 'ppi', 'house'].includes(d.topic),
  ))
    assert.match(periodOf(d.title), /^20\d\d-\d\d$/, d.title);
});
test('crop table units track source-specific column order; R&D is the specialized bulletin', async () => {
  for (const crop of ['粮食', '早稻', '夏粮', '棉花']) {
    const r = await c.query('cn_crop_by_region', { crop, limit: 40 });
    assert.equal(r.count, 31);
    assert.ok(r.rows[0].areaKha > 0);
  }
  const a = (await c.query('cn_crop_by_region', { crop: '棉花', q: '新疆' })).rows[0];
  assert.equal(a.output10kt, 611.3);
  const b = await c.query('cn_rd_by_region', { q: '北京' });
  assert.equal(b.rows[0].intensityPct, 7.1);
  assert.equal(b.meta.national.spending100m, 39288.2);
});
test('industry series unit labels use the measurement unit rather than product qualifiers', async () => {
  const cases = [
    ['硫酸', '万吨', 804],
    ['烧碱', '万吨', 373],
    ['原铝', '万吨', 379],
    ['运动型多用途乘用车', '万辆', 156.1],
    ['发电机组', '万千瓦', 2914],
    ['太阳能电池', '万千瓦', 7747],
    ['产品销售率', '%', 96.4],
  ];
  for (const [q, unit, month] of cases) {
    const r = await c.query('cn_industry_series', { q, limit: 20 });
    assert.ok(r.rows.length > 0);
    for (const row of r.rows) assert.equal(row.unit, unit, row.indicator + ' ' + row.period);
    assert.equal(r.rows.find((row) => row.period === '2026-11').month, month);
  }
});
test('search, collections, pagination, unknown names and batch isolation', async () => {
  assert.equal(c.search('电解铜').items[0].name, 'cn_material_prices');
  assert.equal(c.search('GDP').items[0].name, 'cn_annual_series');
  assert.equal(c.search({ q: '人口', topic: '人口与地区' }).items[0].name, 'cn_region_compare');
  assert.equal(c.search({ q: 'doesnotexist' }).total, 0);
  const catalog = await c.query('cn_table_catalog', { q: '粗钢', limit: 2 });
  assert.equal(catalog.rows.length, 2);
  assert.ok(catalog.pagination.hasMore);
  const d = catalog.rows[0];
  const result = await c.query('cn_stat_table', { id: d.id, table: d.table, q: '粗钢' });
  assert.ok(result.count);
  const b = await c.batch([
    { name: 'cn_region_profile', args: { region: '广东' } },
    { name: 'no_such_name' },
    { name: 'cn_annual_series' },
  ]);
  assert.deepEqual(
    b.map((x) => x.ok),
    [true, false, true],
  );
  await assert.rejects(() => c.run('cn_weather_current', { city: '北京', province: '北京' }), {
    code: 'OFFLINE',
  });
  await assert.rejects(() => c.run('not_real'), DataError);
  await assert.rejects(() => c.run('cn_region_compare', { foo: 'x' }), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(() => c.run('cn_material_prices', { limit: 101 }), { code: 'INVALID_ARGUMENT' });
});
test('SDK callers cannot alter subsequent results or catalog defaults', async () => {
  const d = c.describe('cn_material_prices');
  d.example.q = 'x';
  const r = await c.query('cn_stat_table', { id: 'annual2025' });
  r.rows[0].cells[0] = 'x';
  assert.notEqual(c.describe('cn_material_prices').example.q, 'x');
  assert.equal((await c.query('cn_stat_table', { id: 'annual2025' })).rows[0].cells[0], '指标');
});
test('CSV escapes external values, keeps signed numbers and respects the worksheet window', async () => {
  const r = await c.query('cn_stat_table', { id: 'annual2025' });
  r.rows = [{ cells: ['=1+2', '-3.1', 'A,"B"', ' X\nY', '  @sheet'] }];
  r.meta.column = 21;
  const csv = toCSV(r);
  assert.ok(csv.startsWith('\ufeff"C21","C22"'));
  assert.ok(csv.includes("'=1+2"));
  assert.ok(csv.includes('"-3.1"'));
  assert.ok(csv.includes('A,""B""'));
  assert.ok(csv.includes('sourcePublisher'));
  assert.ok(toMarkdown(r).includes('国家统计局'));
});
