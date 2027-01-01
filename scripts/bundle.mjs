import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
await mkdir('ready', { recursive: true });
const { metafile } = await build({
  entryPoints: ['src/cli.ts'],
  outfile: 'ready/cli.mjs',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  minify: true,
  metafile: true,
  charset: 'utf8',
  legalComments: 'eof',
  banner: {
    js: "import{createRequire as _cnCreateRequire}from'node:module';const require=_cnCreateRequire(import.meta.url);",
  },
});
await copyFile('dist/output.js', 'ready/output.js');
const included = new Set();
for (const file of Object.keys(metafile.inputs)) {
  const at = file.lastIndexOf('node_modules/');
  if (at === -1) continue;
  const parts = file.slice(at + 13).split('/');
  included.add(file.slice(0, at + 13) + parts.slice(0, parts[0].startsWith('@') ? 2 : 1).join('/'));
}
const lines = ['Third-party software in the bundled CLI', ''];
for (const dir of [...included].sort()) {
  const p = JSON.parse(await readFile(path.join(dir, 'package.json'), 'utf8'));
  const f = (await readdir(dir)).find((name) => /^licen[sc]e(?:\..*)?$/i.test(name));
  if (!f) throw Error('Please inspect license for ' + p.name);
  lines.push(
    '----- ' + p.name + ' ' + p.version + ' · ' + p.license + ' -----',
    '',
    await readFile(path.join(dir, f), 'utf8'),
  );
}
await writeFile('ready/THIRD_PARTY_NOTICES.txt', lines.join('\n'));
console.log(included.size + ' package license notices included');
