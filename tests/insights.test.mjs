import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createClient, toTSV, toCSV, version, summary } from '../dist/index.js';
import { archiveSearch, profiles } from '../dist/providers/snapshot.js';
import { commodities, housingRows, periodOf } from '../dist/providers/statistics.js';
import { readFileSync } from 'node:fs';
import { startLocal } from '../dist/local.js';

const c = createClient({ offline: true });
const round = (n) => Number(n.toFixed(2));
const source = (name) => new URL('../' + name, import.meta.url);
test('release version, examples, schemas and shipped catalog agree', () => {
  const json = (file) => JSON.parse(readFileSync(source(file), 'utf8'));
  assert.equal(version, json('package.json').version);
  assert.equal(version, json('package-lock.json').packages[''].version);
  assert.deepEqual(
    json('docs/catalog.json'),
    JSON.parse(JSON.stringify({ version, summary: summary(), tools: c.catalog() })),
  );
  assert.equal(c.search('价格对比').items[0].name, 'cn_material_compare');
  assert.equal(c.search('剪刀差').items[0].name, 'cn_price_spread');
});
test('material comparison preserves a single baseline, absent quotes, actual prices and publication dates', async () => {
  const r = await c.query('cn_material_compare', { products: ['电解铜', '铝锭', '磷酸铁锂'], periods: 34 });
  assert.equal(r.count, 102);
  assert.equal(r.meta.basePeriod, '2026-01上旬');
  assert.equal(r.rows[2].price, null);
  assert.equal(r.rows[2].index100, null);
  assert.deepEqual(
    r.rows.slice(3, 6).map((x) => x.index100),
    [100, 100, 100],
  );
  assert.equal(r.sources.length, 34);
  for (const x of r.rows) {
    const d = archiveSearch('materials').find((d) => d.url === x.url);
    const cell = commodities(d).find((item) => item.product === x.product);
    assert.equal(x.price, cell?.price ?? null);
    assert.equal(x.index100, x.price == null ? null : round((x.price * 100) / x.basePrice));
    assert.equal(x.published, d.date);
  }
  const cutoff = await c.query('cn_material_compare', {
    products: ['铝锭', '电解铜'],
    periods: 3,
    end: '2026-12-14',
  });
  assert.equal(cutoff.rows.at(-1).period, '2026-12上旬');
  assert.equal(cutoff.rows.at(-1).published, '2026-12-14');
  for (const products of [
    ['汽油', '电解铜'],
    ['电解铜', '电解铜（1#）'],
    ['铝锭'],
    ['电解铜', '铁矿石'],
    ['铝锭', '汽油（92#国VI）'],
  ]) {
    await assert.rejects(c.query('cn_material_compare', { products }), (e) =>
      ['NOT_FOUND', 'INVALID_ARGUMENT'].includes(e.code),
    );
  }
  await assert.rejects(
    c.query('cn_material_compare', { products: ['电解铜', '铝锭'], end: '2010-01-01' }),
    { code: 'INVALID_ARGUMENT' },
  );
});
test('range and breadth do not join different specifications or use counts as percentages', async () => {
  const r = await c.query('cn_material_range', { q: '汽油', periods: 34 });
  assert.equal(r.count, 2);
  assert.equal(r.rows.find((x) => x.observations === 1).rangeChangePct, null);
  const b = await c.query('cn_material_range', { q: '电解铜', periods: 34 });
  const prices = archiveSearch('materials')
    .flatMap(commodities)
    .filter((x) => x.product.startsWith('电解铜'))
    .map((x) => x.price);
  assert.equal(b.rows[0].rangeChangePct, -1.09);
  assert.equal(b.rows[0].meanPrice, round(prices.reduce((s, x) => s + x, 0) / 34));
  assert.equal(b.rows[0].highPrice, Math.max(...prices));
  assert.equal(b.rows[0].lowPrice, Math.min(...prices));
  const counts = await c.query('cn_material_breadth', { periods: 34 });
  for (const r of counts.rows) {
    assert.equal(r.rising + r.falling + r.unchanged + r.missing, 50);
    assert.equal(r.risingPct, 2 * r.rising);
  }
  assert.equal((await c.query('cn_material_breadth', { q: '不在此表' })).count, 0);
});
test('city comparisons reconcile with 70-city source tables on both bases', async () => {
  for (const market of ['新房', '二手房']) {
    const r = await c.query('cn_house_compare', { cities: ['北京', '成都', '上海'], market });
    assert.equal(r.count, 36);
    assert.ok(r.rows.filter((x) => x.period === '2026-01').every((x) => x.averageIndex === null));
    for (const d of archiveSearch('house')) {
      const raw = housingRows(d, market);
      for (const row of r.rows.filter((x) => x.period === periodOf(d.title))) {
        const x = raw.find((v) => v.city === row.city);
        assert.equal(row.momIndex, x.momIndex);
        assert.equal(row.yoyIndex, x.yoyIndex);
      }
    }
    for (const basis of ['同比', '环比']) {
      const a = await c.query('cn_housing_breadth', { market, basis });
      assert.equal(a.count, 12);
      for (const row of a.rows) {
        const base = (await c.query('cn_housing_counts', { basis, period: row.period })).rows.find(
          (x) => x.market === market,
        );
        for (const k of ['rising', 'unchanged', 'falling', 'missing']) assert.equal(row[k], base[k]);
        assert.equal(row.rising + row.unchanged + row.falling + row.missing, 70);
      }
    }
  }
  await assert.rejects(c.query('cn_house_compare', { cities: ['北京', '北京'] }), {
    code: 'INVALID_ARGUMENT',
  });
});
test('price spread retains both original bulletins per period and percentage point direction', async () => {
  const r = await c.query('cn_price_spread', { limit: 2 });
  assert.equal(r.sources.length, 4);
  assert.equal(r.rows[0].spreadPp, -4.7);
  assert.equal((await c.query('cn_price_spread', { basis: '环比' })).rows[0].spreadPp, 0.1);
  for (const row of r.rows)
    for (const k of ['cpiUrl', 'ppiUrl']) assert.ok(r.sources.some((s) => s.url === row[k]));
  assert.ok(!toCSV(r).split('\r\n')[1].includes(r.rows[1].cpiUrl));
});
test('annual release ratios, household balance and industrial margins retain their bases', async () => {
  const g = await c.query('cn_gdp_structure');
  assert.equal(g.count, 8);
  assert.equal(g.rows.at(-1).gdp, 1401879);
  for (const r of g.rows) assert.ok(Math.abs(r.primaryPct + r.secondaryPct + r.tertiaryPct - 100) < 0.02);
  await assert.rejects(c.query('cn_gdp_structure', { startYear: 2024, endYear: 2021 }), {
    code: 'INVALID_ARGUMENT',
  });
  const balance = (await c.query('cn_household_balance', { startYear: 2025 })).rows[0];
  assert.equal(balance.balance, 43377 - 29476);
  assert.equal(balance.spendingPct, round((29476 * 100) / 43377));
  for (const d of archiveSearch('profit')) {
    const r = await c.query('cn_industry_margins', { period: periodOf(d.title), limit: 50 });
    assert.equal(r.count, 41);
    assert.equal(r.sources[0].url, d.url);
    for (const x of r.rows) {
      assert.equal(x.marginPct, round((x.profit * 100) / x.revenue));
      assert.notEqual(x.industry, '总计');
    }
  }
});
test('education rolls up all six school levels, without total rows or double counting', async () => {
  const levels = c.describe('cn_students_by_region').inputSchema.properties.level.enum;
  assert.equal(levels.length, 6);
  for (const level of levels) {
    const r = await c.collect('cn_students_by_region', { level });
    assert.equal(r.count, 31);
    assert.deepEqual(
      new Set(r.rows.map((x) => x.region)),
      new Set(
        profiles()
          .slice(1)
          .map((x) => x.name),
      ),
    );
    for (const [k, total] of Object.entries(r.meta.national)) {
      assert.ok(r.rows.every((x) => Number.isFinite(x[k])));
      assert.equal(
        r.rows.reduce((s, x) => s + x[k], 0),
        total,
        level + ' ' + k,
      );
    }
  }
  const change = await c.query('cn_schooling_change', { q: '北京' });
  assert.equal(change.rows[0].gainYears, 0.93);
});
test('provincial R&D shares and sector intensity use separate national bases', async () => {
  const r = await c.collect('cn_rd_share');
  assert.equal(r.count, 31);
  assert.equal(r.meta.national.spending100m, 39288.2);
  assert.equal(r.rows.find((x) => x.region === '北京').intensityGapPp, 4.3);
  const sec = await c.collect('cn_rd_industry', { scope: '门类' });
  const sub = await c.collect('cn_rd_industry');
  assert.equal(sec.count, 3);
  assert.equal(sub.count, 41);
  assert.equal(sec.meta.total.spending100m, 24161.2);
  assert.ok(!sec.rows.some((x) => sub.rows.some((y) => x.industry === y.industry)));
});
test('PMI, investment, real estate, utilization and income use the correct reporting period', async () => {
  for (const panel of c.describe('cn_pmi_components').inputSchema.properties.panel.enum) {
    const r = await c.query('cn_pmi_components', { panel });
    assert.equal(r.count, 12);
    assert.equal(new Set(r.rows.map((x) => x.period)).size, 12);
    assert.ok(r.rows.every((x) => Object.values(x).every((v) => v !== null)));
  }
  const inv = await c.query('cn_investment_series', { q: '固定资产投资' });
  assert.equal(inv.rows.at(-1).period, '2025-12');
  assert.equal(inv.rows.at(-1).cumulativeYoyPct, -3.8);
  const sales = await c.query('cn_property_series');
  assert.equal(sales.rows[0].salesArea10k, 66377);
  assert.equal(sales.rows[0].sales100m, 63479);
  const cap = await c.query('cn_capacity_series', { q: '汽车制造业' });
  assert.equal(cap.rows.find((x) => x.period === '2026-Q1').cumulativePct, null);
  const income = await c.query('cn_income_series');
  assert.deepEqual(
    income.rows.map((x) => x.period),
    ['2026-09', '2026-06', '2026-03', '2025-12'],
  );
  assert.equal(income.rows[0].incomeYoyPct, 5.3);
  assert.equal(income.rows[0].incomeRealPct, 4.4);
  const wages = await c.query('cn_wage_compare', { scope: '区域', sector: '私营' });
  assert.equal(wages.meta.total.wage2025, 71590);
  assert.equal(wages.rows[0].wage2024, 77585);
  const idx = await c.query('cn_innovation_series', { q: '中国创新指数' });
  assert.deepEqual(
    idx.rows.map((x) => x.year),
    [2015, 2022, 2023, 2024, 2025],
  );
});
test('bounded offline collection ignores requested page, honors filters and never sends live requests', async () => {
  const r = await c.collect('cn_material_prices', { page: 4, limit: 1 });
  assert.equal(r.count, 1700);
  assert.equal(r.sources.length, 34);
  assert.equal(r.pagination, undefined);
  assert.equal(new Set(r.rows.map((x) => x.period + x.product)).size, 1700);
  const scoped = await c.collect('cn_material_prices', { q: '电解铜', limit: 2 });
  assert.equal(scoped.count, 34);
  const signal = new AbortController();
  const pending = c.collect('cn_material_prices', {}, signal.signal);
  signal.abort();
  await assert.rejects(pending, { code: 'CANCELLED' });
  await assert.rejects(c.collect('cn_stat_find_rows', { q: '1' }), { code: 'LIMIT' });
  let requests = 0;
  const online = createClient({
    fetch: async () => {
      requests++;
      throw Error('unexpected');
    },
  });
  await assert.rejects(online.collect('cn_mot_reports'), { code: 'INVALID_ARGUMENT' });
  assert.equal(requests, 0);
  const h = await startLocal({ client: c, web: true, topics: ['经济产业'] });
  try {
    const post = (name) =>
      fetch(h.url + '/api/collect', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name }),
      });
    assert.equal((await (await post('cn_material_prices')).json()).count, 1700);
    assert.equal((await post('cn_rd_share')).status, 404);
  } finally {
    await h.close();
  }
});
test('TSV protects formulas and keeps cell text on one line; CLI batch preserves results after errors', async () => {
  const r = await c.query('cn_material_prices', { limit: 1 });
  r.rows = [{ cells: ['+CMD', '-42', 'a\tb\nc', '＝1+2'] }];
  assert.equal(toTSV(r, { includeSource: false }), "C1\tC2\tC3\tC4\r\n'+CMD\t-42\ta b c\t'＝1+2\r\n");
  const cli = process.env.CN_DATA_TEST_CLI ?? 'dist/cli.js';
  const args = ['--offline', 'batch', '-'];
  const mixed = spawnSync(process.execPath, [cli, ...args], {
    input: JSON.stringify([{ name: 'cn_unknown' }, { name: 'cn_gdp_structure' }]),
    encoding: 'utf8',
  });
  assert.equal(mixed.status, 1);
  assert.deepEqual(
    JSON.parse(mixed.stdout).results.map((r) => r.ok),
    [false, true],
  );
  const all = execFileSync(
    process.execPath,
    [cli, 'run', 'cn_material_prices', '{"q":"电解铜","limit":1}', '--all', '--format', 'tsv'],
    { encoding: 'utf8' },
  );
  assert.equal(all.trim().split('\n').length, 35);
});
