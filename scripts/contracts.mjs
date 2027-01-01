import { descriptors } from '../dist/catalog.js';
import { writeFileSync } from 'node:fs';
function type(s) {
  if ('const' in s) return JSON.stringify(s.const);
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(' | ');
  if (s.anyOf) return s.anyOf.map(type).join(' | ');
  if (s.type === 'integer' || s.type === 'number') return 'number';
  if (s.type === 'string' || s.type === 'boolean') return s.type;
  if (s.type === 'array') return 'Array<' + type(s.items) + '>';
  if (s.type === 'object')
    return (
      '{ ' +
      Object.entries(s.properties ?? {})
        .map(([k, v]) => k + (s.required?.includes(k) ? '' : '?') + ': ' + type(v))
        .join('; ') +
      ' }'
    );
  return 'unknown';
}
const defs = descriptors()
  .map((x) => '  /** ' + x.title.replaceAll('*/', '') + ' */\n  ' + x.name + ': ' + type(x.inputSchema))
  .join('\n');
writeFileSync(
  new URL('../src/contracts.ts', import.meta.url),
  '// Generated from the validated registry by scripts/contracts.mjs.\nexport interface Inputs {\n' +
    defs +
    '\n}\nexport type ToolName = keyof Inputs\n',
);
