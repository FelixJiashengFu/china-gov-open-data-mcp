import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { asset } from './core.js';
export function readData<T>(file: string): T {
  const buf = readFileSync(asset(file));
  return JSON.parse(
    (file.endsWith('.gz') ? gunzipSync(buf, { maxOutputLength: 48 * 1024 * 1024 }) : buf).toString('utf8'),
  ) as T;
}
export const regions =
  readData<{ name: string; fullName: string; code: string; url: string }[]>('regions.json');
