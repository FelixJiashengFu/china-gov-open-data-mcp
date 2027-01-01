#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

import { spawn } from 'node:child_process';
import {
  createClient,
  topics,
  summary,
  version,
  DataError,
  asError,
  toMarkdown,
  toCSV,
  toTSV,
} from './index.js';
import { bad, z } from './core.js';
import { startStdio } from './mcp.js';
import { startLocal } from './local.js';

const usage = [
  '中国政府开放数据 MCP · ' + version,
  '',
  'china-gov-data                                     stdio MCP（默认 compact）',
  'china-gov-data --tool-mode full                     完整模式',
  'china-gov-data --topics 财政金融,政府采购              仅注册所选主题',
  'china-gov-data web [--open] [--port 8765]           本机查询台和 /mcp',
  'china-gov-data http [--port 8765]                  仅本机 /mcp 和 /health',
  'china-gov-data search 关键词 [--limit 10]           查找工具',
  'china-gov-data sources [--page 1]                  来源清单',
  'china-gov-data describe 工具名                       查询参数和示例',
  'china-gov-data run 工具名 [JSON]                    执行一次查询，可用 - 从标准输入读 JSON',
  'china-gov-data run 工具名 [JSON] --all              导出本地筛选结果全部页，最多 5,000 行',
  'china-gov-data batch JSON                           批量查询 1–5 项，接受数组或 -，逐项保留错误',
  'china-gov-data example 工具名                        用内置示例查询',
  'china-gov-data config [codex|claude|cursor|vscode]   输出当前路径配置，不修改客户端',
  'china-gov-data doctor                               检查注册表与内置数据',
  '通用选项  --offline  --format json|csv|tsv|md  --tool-mode compact|full',
  '示例  china-gov-data run cn_region_compare \'{"regions":["四川","广东"]}\'',
].join('\n');
const print = (x: unknown) =>
  process.stdout.write((typeof x === 'string' ? x : JSON.stringify(x, null, 2)) + '\n');
function config(target: string, offline: boolean, full: boolean, filter?: string) {
  const args = [
    fileURLToPath(import.meta.url),
    ...(offline ? ['--offline'] : []),
    ...(full ? ['--tool-mode', 'full'] : []),
    ...(filter ? ['--topics', filter] : []),
  ];
  const command = process.execPath;
  if (target === 'codex')
    return (
      '[mcp_servers.china-data]\ncommand = ' +
      JSON.stringify(command) +
      '\nargs = ' +
      JSON.stringify(args) +
      '\nstartup_timeout_sec = 30\ntool_timeout_sec = 90'
    );
  if (target === 'vscode') return { servers: { 'china-data': { type: 'stdio', command, args } } };
  if (!['claude', 'cursor'].includes(target)) bad('请选择 codex、claude、cursor 或 vscode。');
  return { mcpServers: { 'china-data': { command, args } } };
}
async function readJSON(raw: string): Promise<unknown> {
  if (raw === '-') {
    const chunks = [];
    let n = 0;
    for await (const chunk of process.stdin) {
      if ((n += chunk.length) > 65536) bad('参数过长');
      chunks.push(chunk);
    }
    raw = Buffer.concat(chunks)
      .toString('utf8')
      .replace(/^\ufeff/, '');
  }
  try {
    return JSON.parse(raw);
  } catch {
    bad('输入必须是合法 JSON。');
  }
}
async function main() {
  const {
    values: v,
    positionals: [cmd = 'stdio', name, input, ...extra],
  } = parseArgs({
    strict: true,
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
      offline: { type: 'boolean' },
      all: { type: 'boolean' },
      open: { type: 'boolean' },
      'tool-mode': { type: 'string' },
      topics: { type: 'string' },
      port: { type: 'string' },
      format: { type: 'string' },
      page: { type: 'string' },
      limit: { type: 'string' },
    },
  });
  if (v.help || cmd === 'help') {
    print(usage);
    return;
  }
  if (v.version) {
    print(version);
    return;
  }
  if (extra.length) bad('存在多余参数，请将 JSON 作为单一参数传入。');
  const mode = v['tool-mode'] ?? 'compact';
  if (mode !== 'compact' && mode !== 'full') bad('tool-mode 只接受 compact 或 full。');
  if (v.format && !['json', 'md', 'csv', 'tsv'].includes(v.format))
    bad('format 只接受 json、md、csv、tsv。');
  if (v.all && !['run', 'query', 'example'].includes(cmd)) bad('--all 仅用于单个本地查询。');
  const selected = v.topics?.split(',').map((t) => {
    const found = topics.find((q) => q === t.trim());
    if (!found) bad('有效主题为 ' + topics.join('、'));
    return found;
  });
  const client = createClient({ offline: v.offline || process.env.CN_DATA_OFFLINE === '1' });
  const options = { client, topics: selected, mode: mode as 'full' | 'compact' };
  if (cmd === 'config') {
    print(config(name ?? 'codex', client.offline, mode === 'full', v.topics));
    return;
  }
  if (cmd === 'doctor') {
    const all = client.catalog();
    const sample = await client.query('cn_annual_series', { startYear: 2025, endYear: 2025 });
    if (
      sample.count !== 1 ||
      sample.rows[0].value !== 1401879 ||
      new Set(all.map((d) => d.name)).size !== all.length
    )
      throw new DataError('INTERNAL', '离线数据或目录自检没有通过。');
    print({
      ok: true,
      node: process.version,
      version,
      ...summary(),
      offlineMode: client.offline,
      check: '本地注册表、示例参数、2025 年 GDP 年度公报初值',
    });
    return;
  }
  if (cmd === 'search' || cmd === 'sources') {
    const params = { q: name, page: Number(v.page ?? 1), limit: Number(v.limit ?? 12) };
    print(cmd === 'search' ? client.search(params) : client.sources(params));
    return;
  }
  if (cmd === 'describe') {
    if (!name) bad('请提供工具名。');
    print(client.describe(name));
    return;
  }
  if (cmd === 'batch') {
    if (!name || input !== undefined || (v.format && v.format !== 'json'))
      bad('batch 接受一个 JSON 数组或 -，仅输出 JSON。');
    const calls = z
      .array(
        z.strictObject({
          name: z.string().min(1).max(64),
          args: z.record(z.string(), z.unknown()).optional(),
        }),
      )
      .min(1)
      .max(5)
      .parse(await readJSON(name));
    const results = await client.batch(calls);
    print({ results });
    if (results.some((r) => !r.ok)) process.exitCode = 1;
    return;
  }
  if (cmd === 'run' || cmd === 'query' || cmd === 'example') {
    if (!name) bad('请提供工具名。');
    let args: unknown = cmd === 'example' ? client.describe(name).example : {};
    if (input !== undefined) args = await readJSON(input);
    const result = v.all ? await client.collect(name, args) : await client.run(name, args);
    if (v.format === 'csv') process.stdout.write(toCSV(result));
    else if (v.format === 'tsv') process.stdout.write(toTSV(result));
    else print(v.format === 'md' ? toMarkdown(result) : result);
    return;
  }
  if (cmd === 'web' || cmd === 'http') {
    const port = Number(v.port ?? (cmd === 'web' ? 0 : 8765));
    if (!Number.isInteger(port) || port < 0 || port > 65535) bad('端口范围为 0 到 65535。');
    const h = await startLocal({ ...options, port, web: cmd === 'web' });
    const url = h.url + (cmd === 'web' ? '/' : '/mcp');
    print('中国政府开放数据  ' + url + '\n仅监听本机。按 Ctrl+C 停止。');
    if (v.open && cmd === 'web') {
      const exe =
        process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
      const child = spawn(exe, [url], { stdio: 'ignore', detached: true, windowsHide: true });
      child.on('error', () => process.stderr.write('请在浏览器打开上方本机地址。\n'));
      child.unref();
    }
    const stop = () => void h.close();
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    return;
  }
  if (cmd !== 'stdio' && cmd !== 'serve') bad('未知命令，请使用 --help。');
  if (name) bad('stdio 模式不接受额外位置参数。');
  const handle = startStdio(options);
  process.once('SIGINT', () => void handle.close());
  process.once('SIGTERM', () => void handle.close());
}
main().catch((error) => {
  const err =
    error instanceof Error && 'code' in error && error.code === 'EADDRINUSE'
      ? new DataError('INVALID_ARGUMENT', '本地端口已被占用，请加 --port 0 自动选择端口。')
      : asError(error);
  process.stderr.write(JSON.stringify({ error: err.toJSON() }) + '\n');
  process.exitCode = 1;
});
