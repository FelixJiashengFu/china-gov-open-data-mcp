import { z } from 'zod';
import type { Context, Evidence } from './http.js';
export { z };
export const version = '1.1.0';

export const topics = [
  '统计',
  '人口与地区',
  '经济产业',
  '财政金融',
  '政策法规',
  '政府采购',
  '外贸外汇',
  '科教创新',
  '环境气象',
  '交通能源',
  '农业农村',
  '民生保障',
  '港澳',
  '国际对照',
  '数据工具',
] as const;
export const kinds = ['api', 'table', 'feed', 'index', 'snapshot', 'analysis', 'directory'] as const;
export type Topic = (typeof topics)[number];
export type Kind = (typeof kinds)[number];
export const labels: Record<Kind, string> = {
  api: '结构化接口',
  table: '在线数据表',
  feed: '公开栏目',
  index: '在线目录',
  snapshot: '随附数据',
  analysis: '本地分析',
  directory: '入口导航',
};
export type Row = Record<string, unknown>;
export interface Page {
  page: number;
  limit: number;
  total?: number;
  hasMore: boolean;
  scope?: string;
}
export interface Payload {
  rows: Row[];
  pagination?: Page;
  notes?: string[];
  meta?: Row;
}
export interface Result<T extends Row = Row> extends Omit<Payload, 'rows'> {
  tool: string;
  title: string;
  publisher: string;
  kind: Kind;
  rows: T[];
  count: number;
  sources: Evidence[];
  notes: string[];
  generatedAt: string;
}
export type ErrorCode =
  | 'INVALID_ARGUMENT'
  | 'UNKNOWN_TOOL'
  | 'OFFLINE'
  | 'ACCESS_DENIED'
  | 'NOT_FOUND'
  | 'TIMEOUT'
  | 'NETWORK'
  | 'RATE_LIMIT'
  | 'UPSTREAM'
  | 'SCHEMA_CHANGED'
  | 'LIMIT'
  | 'CANCELLED'
  | 'MISSING_KEY'
  | 'INTERNAL';
export class DataError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public hint?: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'DataError';
  }
  toJSON() {
    return { code: this.code, message: this.message, hint: this.hint, status: this.status };
  }
}
export function asError(error: unknown): DataError {
  if (error instanceof DataError) return error;
  if (error instanceof z.ZodError)
    return new DataError(
      'INVALID_ARGUMENT',
      error.issues
        .slice(0, 5)
        .map((i) => i.path.join('.') + ' ' + i.message)
        .join(' / '),
      '请先查询工具参数定义与示例。',
    );
  return new DataError('INTERNAL', '处理数据时发生内部错误。', '请用同一参数运行 CLI 并核对来源。');
}
export function changed(message = '数据源未返回预期结构。'): never {
  throw new DataError(
    'SCHEMA_CHANGED',
    message,
    '请核对官方原页。空白页、验证码和格式变动不会当作零条数据。',
  );
}
export function bad(message: string): never {
  throw new DataError('INVALID_ARGUMENT', message);
}
export function missing(message: string): never {
  throw new DataError('NOT_FOUND', message);
}
export function required<T>(x: T | undefined | null, err: string): T {
  if (x == null) return missing(err);
  return x;
}
export function needRows<T>(values: T[], message?: string) {
  if (!values.length) changed(message);
  return values;
}
export const pageNo = z.int().min(1).max(10000).default(1).describe('页码，从 1 开始');
export const size = (initial = 10, max = 100) =>
  z
    .int()
    .min(1)
    .max(max)
    .default(initial)
    .describe('每页条数，最多 ' + max);
export const pages = { page: pageNo, limit: size() };
export const term = z.string().trim().min(1).max(100);
export const filter = { q: term.optional().describe('关键词，空格分隔时需同时命中') };
export const listing = { ...filter, ...pages };
export const date = z.iso.date().describe('公历日期 YYYY-MM-DD');
export const range = {
  from: date.optional().describe('起始日，包含当天'),
  to: date.optional().describe('截止日，包含当天'),
};
export const year = z.int().min(1900).max(2100);
export function rangeOK(v: { from?: string; to?: string }) {
  if (v.from && v.to && v.from > v.to) bad('起始日期不能晚于截止日期');
}
export function shDay(delta = 0) {
  return new Date(Date.now() + 28800000 + delta * 86400000).toISOString().slice(0, 10);
}
export function inRange(value: string | undefined, v: { from?: string; to?: string }) {
  return (!v.from || (!!value && value >= v.from)) && (!v.to || (!!value && value <= v.to));
}
export function clean(x: unknown): string {
  return String(x ?? '')
    .replace(/[\x00-\x1f\x7f\u00a0\u200b\u3000\ufeff\s]+/g, ' ')
    .trim();
}
export function flatten(x: unknown) {
  return clean(x).normalize('NFKC').toLowerCase().replace(/\s/g, '');
}
export function match(x: unknown, q?: string) {
  if (!q) return true;
  const a = flatten(typeof x === 'string' ? x : JSON.stringify(x));
  return clean(q)
    .split(' ')
    .every((t) => a.includes(flatten(t)));
}
export function num(x: unknown): number | null {
  if (typeof x === 'number' && Number.isFinite(x)) return x;
  const s = clean(x)
    .normalize('NFKC')
    .replace(/[, ]/g, '')
    .replace(/^[−－]/, '-');
  return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?$/.test(s) && Number.isFinite(Number(s))
    ? Number(s)
    : null;
}
export function slice(
  rows: Row[],
  v: { page: number; limit: number },
  extra: Omit<Payload, 'pagination' | 'rows'> = {},
  scope = '筛选后的当前数据集',
): Payload {
  const i = (v.page - 1) * v.limit;
  return {
    rows: rows.slice(i, i + v.limit),
    pagination: {
      page: v.page,
      limit: v.limit,
      total: rows.length,
      hasMore: i + v.limit < rows.length,
      scope,
    },
    ...extra,
  };
}
export function query(base: string, params: Record<string, string | number | undefined>) {
  const u = new URL(base);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) u.searchParams.set(k, String(v));
  return u.href;
}
export function enums<const T extends string>(a: readonly T[]) {
  if (!a.length) throw new Error('empty enum');
  return z.enum(a);
}
export interface Info {
  name: string;
  title: string;
  description: string;
  publisher: string;
  home: string;
  topic: Topic;
  kind: Kind;
  keywords?: string;
  example?: Row;
  requires?: string;
  region?: string;
  /** Underlying origin, when different from kind. */ channel?: 'documented' | 'web' | 'file' | 'local';
}
export interface Descriptor extends Info {
  inputSchema: Record<string, unknown>;
  example: Row;
}
export interface Tool extends Info {
  schema: z.ZodObject;
  run: (context: Context, input: unknown) => Promise<Payload>;
  describe: () => Descriptor;
}
export function define<S extends z.ZodRawShape>(
  info: Info,
  fields: S,
  fn: (ctx: Context, input: z.output<z.ZodObject<S>>) => Payload | Promise<Payload>,
): Tool {
  const schema = z.strictObject(fields);
  if (!/^[a-z][a-z0-9_]{1,59}$/.test(info.name)) throw new Error('Invalid tool name ' + info.name);
  const d = {
    ...info,
    example: info.example ?? {},
    channel: info.channel ?? (isLocal(info.kind) ? 'local' : 'web'),
  };
  const check = schema.safeParse(d.example);
  if (!check.success) throw new Error('Bad example / ' + d.name + ' ' + check.error.message);
  let doc: Descriptor | undefined;
  return {
    ...d,
    schema,
    run: async (c, i) => {
      const input = schema.parse(i) as z.output<z.ZodObject<S>>;
      try {
        return await fn(c, input);
      } catch (e) {
        if (e instanceof z.ZodError) changed();
        throw e;
      }
    },
    describe() {
      if (!doc) {
        // https://zod.dev/json-schema#io
        const inputSchema = z.toJSONSchema(schema, { io: 'input', target: 'draft-7' });
        delete inputSchema.$schema;
        doc = { ...d, inputSchema: { ...inputSchema, additionalProperties: false } };
      }
      return doc;
    },
  };
}
export const isLocal = (k: Kind) => k === 'analysis' || k === 'snapshot' || k === 'directory';
export function asset(file: string) {
  if (!/^[\w.-]+$/.test(file)) throw new Error('Bad asset');
  return new URL('../data/' + file, import.meta.url);
}
