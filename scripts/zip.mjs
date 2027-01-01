import { readFile, writeFile } from 'node:fs/promises';
import { zipSync } from 'fflate';
import { resolve } from 'node:path';
import { version } from '../dist/core.js';
import { webFiles } from '../dist/local.js';
const name = 'china-gov-open-data-mcp-' + version;
const dest = resolve(process.argv[2] ?? '.', name + '-ready.zip');
const keep = [
  'ready/cli.mjs',
  'ready/output.js',
  'ready/THIRD_PARTY_NOTICES.txt',
  ...webFiles,
  'data/manifest.json',
  'data/regions.json',
  'data/feeds.json',
  'data/education.json.gz',
  'data/nbs.json.gz',
  'docs/clients.md',
  'docs/analysis.md',
  'docs/comparison.png',
  'docs/mobile.png',
  'CHANGELOG.md',
  'docs/data.md',
  'docs/verification.md',
  'docs/verification.json',
  'docs/recheck.json',
  'docs/catalog.json',
  'docs/tools.md',
  'docs/explorer.png',
  'README.md',
  'README.en.md',
  'NOTICE.md',
  'LICENSE',
  '启动查询台.cmd',
  '启动查询台.command',
  '快速开始.txt',
  'CONTRIBUTING.md',
  'examples/sdk.mjs',
  'examples/typed.ts',
];
const files = {};
for (const path of keep) {
  const raw = await readFile(path);
  const content = path.endsWith('.cmd') ? Buffer.from(raw.toString('utf8').replace(/\r?\n/g, '\r\n')) : raw;
  files[name + '/' + path] = [
    content,
    {
      mtime: new Date('2027-01-01T00:00:00Z'),
      os: 3,
      attrs: (path.endsWith('.command') ? 0o100755 : 0o100644) << 16,
      level: path.endsWith('.gz') || path.endsWith('.png') ? 0 : 9,
    },
  ];
}
await writeFile(dest, zipSync(files), { flag: 'wx' });
console.log('Wrote', dest);
