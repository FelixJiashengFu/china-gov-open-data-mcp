import assert from 'node:assert/strict';
import test from 'node:test';
import { strToU8, zipSync } from 'fflate';
import { createClient } from '../dist/index.js';

import { parse, grid, first, plainDate } from '../dist/html.js';
import { bankSeries, budgetFigures } from '../dist/providers/finance.js';
import { reading } from '../dist/providers/weather.js';
import { workbook } from '../dist/xlsx.js';
import { decode } from '../dist/http.js';

const mock = (fn) => createClient({ fetch: fn, intervalMs: 0, retries: 0 });
const json = (x) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json' } });
const news = [
  {
    TITLE: '<em>发布</em>信息',
    URL: 'https://www.gov.cn/zhengce/content/202612/content_7090197.htm',
    DOCRELPUBTIME: '2026-12-31',
  },
];

test('GBK decoding, row span alignment, date parsing, cleaned external text', () => {
  assert.equal(decode(Uint8Array.from([0xd6, 0xd0, 0xb9, 0xfa]), 'text/html;charset=gb2312'), '中国');
  const doc = parse(
    '<table><tr><th rowspan="2">城市</th><th colspan="2">增速</th></tr><tr><td>甲</td><td>乙</td></tr><tr><td>测试</td><td>0</td><td></td></tr></table>',
  );
  assert.deepEqual(grid(first(doc, 'table')), [
    ['城市', '增速', ''],
    ['', '甲', '乙'],
    ['测试', '0', ''],
  ]);
  assert.equal(plainDate('2024年2月29日'), '2024-02-29');
  assert.equal(plainDate('2025-02-29'), undefined);
});
test('JSON policy pagination selects the requested group rather than the full response', async () => {
  const c = mock(async (url) => {
    const q = new URL(url).searchParams;
    assert.equal(q.get('q'), '绿色 钢铁');
    assert.equal(q.get('p'), '2');
    const row = {
      title: '<em>示例</em>文件',
      summary: '摘录',
      pubtimeStr: '2026.10.23',
      pcode: '测试〔2026〕1号',
      url: news[0].URL,
    };
    return json({ code: 200, searchVO: { catMap: { bumenfile: { totalCount: 32, listVO: [row] } } } });
  });
  const r = await c.query('cn_policy_ministries', { q: '绿色 钢铁', page: 2, limit: 10 });
  assert.equal(r.rows[0].title, '示例文件');
  assert.equal(r.rows[0].date, '2026-10-23');
  assert.equal(r.pagination.hasMore, true);
});
test('cache preserves original source time, merges pending GETs and clears independently', async () => {
  let n = 0;
  const c = mock(async () => {
    n++;
    return json(news);
  });
  const [a, b] = await Promise.all([c.query('cn_gov_policies'), c.query('cn_gov_policies')]);
  assert.equal(n, 1);
  assert.equal(a.rows[0].title, '发布信息');
  assert.equal(b.sources[0].mode, 'cache');
  const d = await c.query('cn_gov_policies');
  assert.equal(d.sources[0].retrievedAt, a.sources[0].retrievedAt);
  c.clearCache();
  await c.query('cn_gov_policies');
  assert.equal(n, 2);
});
test('cancellation before I/O, offline and refused document URLs do not contact a host', async () => {
  let n = 0;
  const c = mock(async () => {
    n++;
    return json(news);
  });
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(() => c.query('cn_gov_policies', {}, controller.signal), { code: 'CANCELLED' });
  await assert.rejects(() => c.query('cn_document_read', { url: 'https://example.org/private' }), {
    code: 'INVALID_ARGUMENT',
  });
  const d = createClient({
    offline: true,
    fetch: async () => {
      n++;
      return json(news);
    },
  });
  await assert.rejects(() => d.query('cn_pbc_catalog'), { code: 'OFFLINE' });
  assert.equal(n, 0);
});
test('HTTP errors, raw HTML in place of JSON, and upstream schema drift are explicit', async () => {
  for (const [status, code] of [
    [429, 'RATE_LIMIT'],
    [403, 'ACCESS_DENIED'],
    [404, 'NOT_FOUND'],
    [500, 'UPSTREAM'],
  ]) {
    const c = mock(async () => new Response('upstream', { status }));
    await assert.rejects(() => c.query('cn_gov_policies'), { code });
  }
  for (const s of ['<html>bad gateway</html>', '{"format":"changed"}']) {
    const c = mock(async () => new Response(s));
    await assert.rejects(() => c.query('cn_gov_policies'), { code: 'SCHEMA_CHANGED' });
  }
  let calls = 0;
  const c = mock(async () => {
    calls++;
    return new Response(null, { status: 302, headers: { location: 'https://example.org/' } });
  });
  await assert.rejects(() => c.query('cn_gov_policies'), { code: 'ACCESS_DENIED' });
  assert.equal(calls, 1);
});
test('streaming size limit is enforced independently from content length', async () => {
  const c = createClient({ fetch: async () => new Response('x'.repeat(2050)), maxBytes: 1024, retries: 0 });
  await assert.rejects(() => c.query('cn_gov_policies'), { code: 'LIMIT' });
});
test('a transient service error recovers once; rate limits are not retried', async () => {
  let n = 0;
  const c = createClient({
    fetch: async () => (++n === 1 ? new Response(null, { status: 503 }) : json(news)),
    intervalMs: 0,
    retries: 1,
  });
  assert.equal((await c.query('cn_gov_policies')).rows.length, 1);
  assert.equal(n, 2);
  let limited = 0;
  const d = createClient({
    fetch: async () => {
      limited++;
      return new Response(null, { status: 429 });
    },
    intervalMs: 0,
    retries: 2,
  });
  await assert.rejects(() => d.query('cn_gov_policies'), { code: 'RATE_LIMIT' });
  assert.equal(limited, 1);
});
test('merged RMB rows keep the correct month column and empty cells are not zeros', () => {
  assert.deepEqual(
    bankSeries('money', [
      ['项目', '', '', '2026.01', '2026.02'],
      ['', '货币（M1）', '', '123.50', ''],
    ]),
    [{ period: '2026-01', indicator: '货币（M1）', value: 123.5, unit: '亿元人民币' }],
  );
  const stock = bankSeries('financing_stock', [
    ['项目', '2026.1', '', '2026.2', ''],
    ['社融', '100', '8.2', '101', '8.3'],
  ]);
  assert.equal(stock[1].unit, '%');
  assert.equal(stock[2].period, '2026-02');
  assert.equal(budgetFigures('全国一般公共预算收入 2345 亿元，同比增长 2 .3%。')[0].yoyPct, 2.3);
});
test('SAFE direct and indirect quotations have different per-unit conversions', async () => {
  const c = mock(
    async () =>
      new Response(
        '<table><tr><td>日期</td><td>美元</td><td>欧元</td><td>澳门元</td></tr><tr><td>2026-07-02</td><td>690</td><td>800</td><td>125</td></tr></table>',
      ),
  );
  const a = await c.query('cn_safe_parity', { from: '2026-07-01', to: '2026-07-02', currency: 'ALL' });
  assert.deepEqual(
    a.rows.map((r) => r.cnyPerUnit),
    [6.9, 8, 0.8],
  );
  assert.equal(a.rows[2].base, 'CNY');
  assert.equal(a.rows[1].base, 'EUR');
});
test('XLSX reads one visible sheet, preserves blank cells and uses stored formula values only', () => {
  const xml = {
    'xl/workbook.xml':
      '<workbook><sheets><sheet name="汇率" r:id="rId7"/><sheet name="内部" state="hidden" r:id="rId8"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId7" Target="worksheets/sheet2.xml"/><Relationship Id="rId8" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/sharedStrings.xml': '<sst><si><t>金额</t></si></sst>',
    'xl/worksheets/sheet2.xml':
      '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>类别</t></is></c></row><row r="2"><c r="A2"><f>1+1</f><v>8</v></c></row></sheetData></worksheet>',
  };
  const buf = zipSync(Object.fromEntries(Object.entries(xml).map(([key, value]) => [key, strToU8(value)])));
  const r = workbook(buf);
  assert.deepEqual(r.matrix, [['金额', '', '类别'], ['8']]);
  assert.equal(workbook(buf, 0).sheets.length, 1);
  assert.throws(() => workbook(buf, 2), { code: 'INVALID_ARGUMENT' });
  assert.throws(() => workbook(strToU8('not a document')), { code: 'SCHEMA_CHANGED' });
});
test('procurement search parses buyer, agency and bulletin without displaying source HTML', async () => {
  const c = mock(
    async () =>
      new Response(
        '<p>共找到 <span>1</span> 条内容</p><ul><li><a href="http://www.ccgp.gov.cn/cggg/dfgg/cjgg/202612/t20261231_1234.htm">实验室<font>设备</font></a><span>2026.12.31 08:36:15 | 采购人：甲 | 代理机构：乙 <br><strong>成交公告</strong> | 江苏 |</span></li></ul>',
      ),
  );
  const r = await c.query('cn_procurement_search', { q: '设备' });
  assert.equal(r.rows[0].agency, '乙');
  assert.equal(r.rows[0].buyer, '甲');
  assert.equal(r.rows[0].type, '成交公告');
  assert.equal(r.rows[0].region, '江苏');
});
test('weather sentinel, negative temperature, zero precipitation and a valid empty warning', async () => {
  assert.equal(reading('9999'), null);
  assert.equal(reading('-2.3'), -2.3);
  assert.equal(reading('0'), 0);
  const c = mock(async () => json({ swt: [] }));
  const r = await c.query('cn_hko_special');
  assert.equal(r.count, 0);
  assert.match(r.notes.join(''), /无匹配/);
});
