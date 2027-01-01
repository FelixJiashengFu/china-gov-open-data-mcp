import { createClient, summary, topics, labels, version } from '../dist/index.js';
import { writeFile } from 'node:fs/promises';
const data = createClient().catalog();
const back = String.fromCharCode(96);
const mono = (t) => back + t + back;
const escape = (t) => String(t).replaceAll('|', '\\|').replaceAll('\n', ' ');
const lines = [
  '# 查询目录 · v' + version,
  '',
  '本页由工具注册表生成。工具数按可调用名称统计，一个数据源可以提供多张表。使用 ' +
    mono('node dist/cli.js describe 工具名') +
    ' 查看完整参数。也可下载 [机器可读目录](catalog.json)。',
  '',
  '| 主题 | 工具 | 联网 | 离线 |',
  '|---|---:|---:|---:|',
];
const local = (t) => ['snapshot', 'analysis', 'directory'].includes(t.kind);
for (const topic of topics) {
  const ts = data.filter((x) => x.topic === topic);
  if (ts.length)
    lines.push(
      '| [' +
        topic +
        '](#' +
        topic +
        ') | ' +
        ts.length +
        ' | ' +
        ts.filter((x) => !local(x)).length +
        ' | ' +
        ts.filter(local).length +
        ' |',
    );
}
lines.push(
  '',
  '按连接类型与使用局限查阅 [来源与口径](data.md)。列出的公开栏目只检索已载入的栏目页，国家统计年鉴的图片表只返回原始文件链接。',
);
for (const topic of topics) {
  const ts = data.filter((x) => x.topic === topic);
  if (!ts.length) continue;
  lines.push('', '## ' + topic, '', '| 查询 | 类型和出处 | 示例参数 |', '|---|---|---|');
  for (const t of ts)
    lines.push(
      '| ' +
        escape(t.title) +
        '<br>' +
        mono(t.name) +
        ' | ' +
        labels[t.kind] +
        '<br>[' +
        escape(t.publisher) +
        '](' +
        t.home +
        ') | ' +
        mono(escape(JSON.stringify(t.example))) +
        ' |',
    );
}
await writeFile('docs/tools.md', lines.join('\n') + '\n');
await writeFile(
  'docs/catalog.json',
  JSON.stringify({ version, summary: summary(), tools: data }, null, 2) + '\n',
);
console.log('Wrote ' + data.length + ' tools');
