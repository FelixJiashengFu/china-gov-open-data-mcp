/** Read-only checks. Network opt-in. No returned document text or query body enters the public report. */
import { createClient, summary, isLocal, version } from '../dist/index.js';
import { writeFile, access } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { cpus } from 'node:os';
const { values: v } = parseArgs({
  options: { live: { type: 'boolean' }, out: { type: 'string' }, only: { type: 'string' } },
});
if (v.out) {
  try {
    await access(v.out);
    throw Error('Output already exists. Choose a new path.');
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
}
const client = createClient({
  offline: !v.live,
  intervalMs: 1100,
  retries: 1,
  timeoutMs: 18000,
  cacheMs: 1200000,
});
const started = new Date().toISOString();
const specs = client
  .catalog()
  .filter((x) => (isLocal(x.kind) || v.live) && (!v.only || x.name.includes(v.only)));
if (!specs.length) throw Error('No tools selected');
const checks = [];
const jobs = {};
const emptyOk = new Set([
  'cn_hko_special',
  'cn_hko_warning_text',
  'cn_hko_warnings',
  'cn_weather_warnings',
  'cn_hk_mtr',
]);
for (const spec of specs) {
  const host = isLocal(spec.kind) ? 'offline' : new URL(spec.home).hostname;
  (jobs[host] ??= []).push(spec);
}
const queue = Object.entries(jobs).sort((a, b) => b[1].length - a[1].length);
async function run() {
  while (queue.length) {
    const [host, items] = queue.shift();
    for (const t of items) {
      const begin = Date.now();
      const check = { tool: t.name, kind: t.kind, host, checkedAt: new Date(begin).toISOString() };
      try {
        const r = await client.run(t.name, t.example);
        if (!Array.isArray(r.rows) || r.rows.length !== r.count || r.tool !== t.name || !r.sources.length)
          throw Error('contract');
        if (!isLocal(t.kind) && !r.sources.some((s) => s.mode === 'live' || s.mode === 'cache'))
          throw Error('no online source');
        if (!r.count && !emptyOk.has(t.name)) throw Error('no records');
        if (Buffer.byteLength(JSON.stringify(r)) > 128 * 1024) throw Error('oversize');
        if (
          t.name.startsWith('cn_pbc_') &&
          t.kind === 'table' &&
          t.name !== 'cn_pbc_series' &&
          !r.rows.some((x) => x.cells.filter((y) => /^-?\d+(?:\.\d+)?$/.test(y)).length >= 2)
        )
          throw Error('no numeric values');
        if (t.name === 'cn_standard_search' && !r.rows.every((x) => x.number && x.id && x.name))
          throw Error('missing identifier');
        if (t.name === 'cn_regulation_search' && !r.rows.every((x) => x.title.includes('环境')))
          throw Error('query not applied');
        if (t.name === 'cn_safe_parity' && !r.rows.every((x) => x.currency === 'CAD' && x.cnyPerUnit > 0))
          throw Error('invalid rate');
        if (t.name === 'cn_procurement_search' && !r.rows.every((x) => x.date && x.url))
          throw Error('unidentified tender');
        check.status = r.count ? 'ok' : 'empty';
        check.rows = r.count;
        check.evidence = [...new Set(r.sources.map((s) => s.mode))];
      } catch (e) {
        check.status = 'failed';
        check.error = e.code ?? e.message;
        console.error(t.name, check.error);
      }
      check.elapsedMs = Date.now() - begin;
      checks.push(check);
      if (checks.length % 20 === 0) console.log(checks.length + '/' + specs.length);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(cpus().length, 4) }, run));
checks.sort((a, b) => a.tool.localeCompare(b.tool, 'en'));
const report = {
  version,
  node: process.version,
  mode: v.live ? 'live + offline' : 'offline',
  started,
  finished: new Date().toISOString(),
  registry: summary(),
  selected: specs.length,
  nonEmpty: checks.filter((x) => x.status === 'ok').length,
  validEmpty: checks.filter((x) => x.status === 'empty').length,
  failed: checks.filter((x) => x.status === 'failed').length,
  checks,
};
if (v.out) await writeFile(v.out, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
console.log(
  'Verified',
  report.selected,
  'non-empty',
  report.nonEmpty,
  'valid empty',
  report.validEmpty,
  'failed',
  report.failed,
);
if (report.failed) process.exitCode = 1;
