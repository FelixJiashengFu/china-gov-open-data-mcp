import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { startLocal } from '../dist/local.js';
import { createClient, version } from '../dist/index.js';
const cli = process.env.CN_DATA_TEST_CLI || fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const makeClient = () => new Client({ name: 'china-data-integration', version });
async function stdio(args, body) {
  const c = makeClient();
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [cli, ...args],
    stderr: 'pipe',
  });
  let errors = '';
  transport.stderr?.on('data', (chunk) => {
    errors += String(chunk);
  });
  try {
    await c.connect(transport);
    await body(c);
    assert.equal(errors, '');
  } finally {
    await c.close();
  }
}
test('compact stdio supports discovery, typed query, error result, batch, resources and prompts', async () => {
  await stdio([], async (c) => {
    const tools = (await c.listTools()).tools;
    assert.equal(tools.length, 5);
    assert.ok(tools.every((t) => t.annotations.readOnlyHint));
    const call = (name, args) => c.callTool({ name, arguments: args });
    const docs = await call('cn_search', { q: '钢铁' });
    assert.equal(docs.structuredContent.items[0].name, 'cn_material_prices');
    const info = await call('cn_describe', { name: 'cn_material_prices' });
    assert.equal(info.structuredContent.inputSchema.type, 'object');
    const r = await call('cn_query', { name: 'cn_material_prices', args: { q: '电解铜', limit: 2 } });
    assert.equal(r.structuredContent.rows[0].price, 94941.7);
    assert.deepEqual(JSON.parse(r.content[0].text), r.structuredContent);
    const batch = await call('cn_batch', {
      calls: [{ name: 'cn_annual_series', args: { startYear: 2025 } }, { name: 'cn_undefined' }],
    });
    assert.deepEqual(
      batch.structuredContent.results.map((x) => x.ok),
      [true, false],
    );
    const err = await call('cn_query', { name: 'cn_material_prices', args: { limit: 200 } });
    assert.equal(err.isError, true);
    assert.equal(err.structuredContent.error.code, 'INVALID_ARGUMENT');
    const src = await call('cn_sources', { q: '气象' });
    assert.ok(src.structuredContent.total > 0);
    const resources = (await c.listResources()).resources;
    assert.equal(resources.length, 4);
    const overview = await c.readResource({ uri: 'cn-data://overview' });
    assert.equal(JSON.parse(overview.contents[0].text).tools, 370);
    const prompts = (await c.listPrompts()).prompts;
    assert.equal(prompts.length, 4);
    const trend = await c.getPrompt({ name: 'compare_series', arguments: { question: '对比铜和铝' } });
    assert.match(trend.messages[0].content.text, /cn_material_compare/);
    const compare = await call('cn_query', {
      name: 'cn_material_compare',
      args: { products: ['电解铜', '铝锭', '螺纹钢', '甲醇', '硫酸'], periods: 34 },
    });
    assert.equal(compare.structuredContent.count, 170);
    assert.equal(compare.structuredContent.sources.length, 34);
    const p = await c.getPrompt({ name: 'compare_regions', arguments: { question: '比较北京和上海' } });
    assert.match(p.messages[0].content.text, /比较北京和上海/);
  });
});
test('full stdio advertises every schema and successfully executes a direct call', async () => {
  await stdio(['--tool-mode', 'full'], async (c) => {
    const tools = (await c.listTools()).tools;
    assert.equal(tools.length, 370);
    const p = tools.find((t) => t.name === 'cn_policy_ministries');
    assert.deepEqual(p.inputSchema.required, ['q']);
    const r = await c.callTool({ name: 'cn_annual_series', arguments: { startYear: 2025 } });
    assert.equal(r.structuredContent.rows[0].value, 1401879);
  });
});
test('offline compact stdio hides online names even through batch', async () => {
  await stdio(['--offline'], async (c) => {
    const r = await c.callTool({ name: 'cn_search', arguments: {} });
    assert.equal(r.structuredContent.total, 189);
    const b = await c.callTool({ name: 'cn_batch', arguments: { calls: [{ name: 'cn_nbs_releases' }] } });
    assert.equal(b.structuredContent.results[0].error.code, 'OFFLINE');
  });
});
test('topic selection restricts the exposed stdio surface', async () => {
  await stdio(['--topics', '政府采购'], async (c) => {
    const r = await c.listTools();
    assert.ok(r.tools.length >= 10);
    assert.ok(r.tools.every((t) => t.name.startsWith('cn_procurement_')));
  });
});
test('Streamable HTTP, built-in explorer and health endpoint use one loopback listener', async () => {
  const h = await startLocal({ port: 0, web: true, client: createClient({ offline: true }) });
  const c = makeClient();
  try {
    assert.equal(h.server.address().address, '127.0.0.1');
    assert.equal((await (await fetch(h.url + '/health')).json()).offline, true);
    assert.equal((await (await fetch(h.url + '/api/catalog')).json()).tools.length, 189);
    for (const part of [
      '/',
      '/style.css',
      '/output.js',
      '/app.js',
      '/icon.svg',
      '/flag.png',
      '/ribbons.svg',
      '/chart.js',
      '/library.js',
      '/results.js',
      '/chart-model.js',
      '/ui.js',
      '/form.js',
    ])
      assert.equal((await fetch(h.url + part)).status, 200);
    const image = await fetch(h.url + '/flag.png');
    assert.equal(image.headers.get('content-type'), 'image/png');
    const bytes = Buffer.from(await image.arrayBuffer());
    assert.equal(bytes.readUInt32BE(16), 1024);
    assert.equal(bytes.readUInt32BE(20), 683);
    const r = await fetch(h.url + '/api/query', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'cn_region_profile', args: { region: '广东' } }),
    });
    assert.equal((await r.json()).rows[0].population, 126012510);
    assert.equal(
      (await fetch(h.url + '/health', { headers: { origin: 'https://example.org' } })).status,
      403,
    );
    assert.equal((await fetch(h.url + '/api/query', { method: 'POST', body: '{}' })).status, 400);
    await c.connect(new StreamableHTTPClientTransport(new URL(h.url + '/mcp')));
    assert.equal((await c.listTools()).tools.length, 5);
    const call = await c.callTool({
      name: 'cn_query',
      arguments: { name: 'cn_house_price_series', args: { q: '北京', limit: 2 } },
    });
    assert.equal(call.structuredContent.rows.length, 2);
  } finally {
    await c.close();
    await h.close();
  }
});
test('CLI outputs parseable JSON, CSV and absolute local configuration without editing settings', () => {
  const run = (args, input = '') =>
    execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8', input });
  assert.equal(JSON.parse(run(['doctor'])).ok, true);
  const config = JSON.parse(run(['config', 'claude']));
  assert.equal(config.mcpServers['china-data'].args[0], cli);
  assert.equal(
    JSON.parse(run(['run', 'cn_region_profile', '-'], '{"region":"安徽"}')).rows[0].name,
    '安徽',
  );
  assert.match(run(['example', 'cn_annual_series', '--format', 'csv']), /sourcePublisher/);
  assert.match(run(['config', 'codex']), /\[mcp_servers.china-data\]/);
});
