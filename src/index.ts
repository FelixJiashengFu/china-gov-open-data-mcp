import {
  DataError,
  asError,
  z,
  topics,
  kinds,
  isLocal,
  type Result,
  type Row,
  type Descriptor,
} from './core.js';
import { Context, Web, type ClientOptions } from './http.js';
import { brief, byId, findTools, sourceList, summary, descriptors, type SearchOptions } from './catalog.js';
import type { Inputs, ToolName } from './contracts.js';

export { DataError, asError, topics, kinds, labels, version, isLocal } from './core.js';
export type { Descriptor, Row, Page, Result, Topic, Kind, ErrorCode } from './core.js';
export type { ToolName, Inputs } from './contracts.js';
export type { Evidence, ClientOptions } from './http.js';
export type { SearchOptions, SearchItem } from './catalog.js';
export { toCSV, toMarkdown, toTSV } from './output.js';
export { summary };

export type AnnualValue = Row & {
  year: number;
  indicator: string;
  label: string;
  value: number | null;
  unit: string;
  revision: string;
  url: string;
};
export type Policy = Row & {
  title: string;
  date?: string;
  documentNumber?: string;
  summary: string;
  url?: string;
  issuer?: string;
};
export type Price = Row & {
  period: string;
  category: string;
  product: string;
  price: number | null;
  unit: string;
  change: number | null;
  changePct: number | null;
};
export type CellRow = Row & { row: number; cells: string[] };
export type PriceComparison = Row & {
  period: string;
  product: string;
  unit: string;
  price: number | null;
  changePct: number | null;
  index100: number | null;
  basePeriod: string;
  basePrice: number;
  url: string;
};
export type Breadth = Row & {
  period: string;
  rising: number;
  unchanged: number;
  falling: number;
  missing: number;
  risingPct: number | null;
  url: string;
};
export type BankValue = Row & { period: string; indicator: string; value: number; unit: string };
export type HousePrice = Row & {
  period: string;
  city: string;
  market: string;
  momIndex: number | null;
  yoyIndex: number | null;
  averageIndex: number | null;
};
export type OutputRow<K extends ToolName> = K extends 'cn_annual_series'
  ? AnnualValue
  : K extends 'cn_material_prices' | 'cn_material_movers'
    ? Price
    : K extends 'cn_pbc_series'
      ? BankValue
      : K extends 'cn_material_compare'
        ? PriceComparison
        : K extends 'cn_housing_breadth' | 'cn_material_breadth'
          ? Breadth
          : K extends 'cn_house_price_series' | 'cn_house_compare'
            ? HousePrice
            : K extends `cn_policy_${string}`
              ? Policy
              : K extends `cn_edu_${string}` | 'cn_stat_table' | 'cn_document_table'
                ? CellRow
                : Row;

export type Call = { name: string; args?: Row };
export type BatchEntry =
  { ok: true; result: Result } | { ok: false; name: string; error: ReturnType<DataError['toJSON']> };
export const searchSchema = z.strictObject({
  q: z.string().trim().max(160).optional(),
  topic: z.enum(topics).optional(),
  kind: z.enum(kinds).optional(),
  publisher: z.string().max(80).optional(),
  offline: z.boolean().optional(),
  page: z.int().min(1).max(10000).default(1),
  limit: z.int().min(1).max(100).default(12),
});
export function paginate<T>(all: T[], p: { page: number; limit: number }) {
  const offset = (p.page - 1) * p.limit;
  return {
    items: structuredClone(all.slice(offset, offset + p.limit)),
    page: p.page,
    limit: p.limit,
    total: all.length,
    hasMore: offset + p.limit < all.length,
  };
}
export class ChinaData {
  private readonly web: Web;
  constructor(options: ClientOptions = {}) {
    this.web = new Web(options);
  }
  get offline() {
    return this.web.offline;
  }
  describe(name: string): Descriptor {
    return structuredClone(byId(name).describe());
  }
  catalog(): Descriptor[] {
    return structuredClone(descriptors());
  }
  search(options: SearchOptions | string = {}) {
    const opt = searchSchema.parse(typeof options === 'string' ? { q: options } : options);
    if (this.offline) opt.offline = true;
    return paginate(findTools(opt).map(brief), opt);
  }
  sources(options: SearchOptions = {}) {
    const opt = searchSchema.parse(options);
    if (this.offline) opt.offline = true;
    return paginate(sourceList(opt), opt);
  }
  clearCache() {
    this.web.clear();
  }
  /** Typed entrypoint. Required inputs stay required even when a tool also has defaults. */
  async query<K extends ToolName>(
    name: K,
    ...input: {} extends Inputs[K]
      ? [args?: Inputs[K], signal?: AbortSignal]
      : [args: Inputs[K], signal?: AbortSignal]
  ): Promise<Result<OutputRow<K>>> {
    return this.run(name, input[0] ?? {}, input[1]) as Promise<Result<OutputRow<K>>>;
  }
  /** Use for discovered names and dynamically constructed JSON. Both routes use the same Zod schemas. */
  async run(name: string, args: unknown = {}, signal?: AbortSignal): Promise<Result> {
    const tool = byId(name);
    if (signal?.aborted) throw new DataError('CANCELLED', '查询已取消。');
    const c = new Context(this.web, signal);
    try {
      const data = await tool.run(c, args);
      const notes = [...new Set([...(data.notes ?? []), ...c.notes])];
      if (
        c.sources.some((x) => x.url.includes('www.stats.gov.cn')) &&
        !notes.some((x) => x.includes('www.stats.gov.cn'))
      )
        notes.push('引自国家统计局网站 www.stats.gov.cn，请核对原页和发布日期。');
      const result: Result = {
        tool: name,
        title: tool.title,
        publisher: tool.publisher,
        kind: tool.kind,
        count: data.rows.length,
        ...data,
        sources: c.sources,
        generatedAt: new Date().toISOString(),
        notes,
      };
      if (!data.rows.length) notes.push('本次查询无匹配记录，不能将此解释为数值 0 或事实不存在。');
      // Avoid mutating the immutable snapshots through the SDK. Match the JSON wire representation.
      return JSON.parse(JSON.stringify(result)) as Result;
    } catch (e) {
      throw asError(e);
    }
  }
  /** Export a whole local selection. Always start at page one and never fan out to a website. */
  async collect(name: string, args: unknown = {}, signal?: AbortSignal): Promise<Result> {
    const tool = byId(name);
    if (!isLocal(tool.kind))
      throw new DataError('INVALID_ARGUMENT', '全部导出只支持本地数据，联网查询请按页读取。');
    const parsed = tool.schema.safeParse(args);
    if (!parsed.success) throw asError(parsed.error);
    const input = parsed.data;
    if (!('page' in input && 'limit' in input)) return this.run(name, input, signal);
    const read = (page: number) => this.run(name, { ...input, page, limit: 100 }, signal);
    const result = await read(1);
    const total = result.pagination?.total;
    if (total == null || total > 5000) throw new DataError('LIMIT', '全部导出最多 5,000 行，请缩小范围。');
    const sources = new Map(result.sources.map((s) => [s.url, s]));
    const notes = new Set(result.notes);
    for (let page = 2; page <= Math.ceil(total / 100); page++) {
      await new Promise<void>((resolve) => setImmediate(resolve));
      const next = await read(page);
      if (next.pagination?.total !== total || next.pagination.page !== page)
        throw new DataError('INTERNAL', '各页的数据范围不一致，已停止导出。');
      result.rows.push(...next.rows);
      for (const s of next.sources) sources.set(s.url, s);
      for (const note of next.notes) notes.add(note);
    }
    if (result.rows.length !== total)
      throw new DataError('INTERNAL', '结果数量与分页总数不一致，已停止导出。');
    result.count = total;
    result.sources = [...sources.values()];
    result.notes = [...notes];
    result.meta = { ...result.meta, collection: { rows: total, scope: result.pagination?.scope } };
    delete result.pagination;
    return result;
  }
  async batch(calls: Call[], signal?: AbortSignal): Promise<BatchEntry[]> {
    if (calls.length < 1 || calls.length > 5)
      throw new DataError('INVALID_ARGUMENT', '一次批量查询可包含 1 至 5 项。');
    const results: BatchEntry[] = [];
    for (const call of calls) {
      try {
        results.push({ ok: true, result: await this.run(call.name, call.args, signal) });
      } catch (e) {
        results.push({ ok: false, name: call.name, error: asError(e).toJSON() });
      }
    }
    return results;
  }
}
export const createClient = (options?: ClientOptions) => new ChinaData(options);
