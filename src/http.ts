import { gunzipSync, brotliDecompressSync, inflateSync } from 'node:zlib';
import { get } from 'node:https';
import { setTimeout as pause } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import { DataError, changed } from './core.js';

export interface Evidence {
  url: string;
  retrievedAt: string;
  mode: 'live' | 'cache' | 'snapshot' | 'reference';
  label?: string;
}
export interface ClientOptions {
  offline?: boolean;
  timeoutMs?: number;
  cacheMs?: number;
  maxBytes?: number;
  /** Optional application-provided GET transport for tests or a corporate proxy. No URLs from an end user. */
  fetch?: (
    url: string,
    init: { signal: AbortSignal; headers: Record<string, string>; redirect: 'manual' },
  ) => Promise<Response>;
  intervalMs?: number;
  retries?: 0 | 1 | 2;
}
type Options = Required<Omit<ClientOptions, 'fetch'>> & Pick<ClientOptions, 'fetch'>;
type Entry = { url: string; bytes: Uint8Array; retrievedAt: string; expiry: number; type: string };
interface RequestOptions {
  ttl?: number;
  private?: boolean;
  binary?: boolean;
}
const maxCache = 32 * 1024 * 1024;
export function allowed(url: URL) {
  // Only assembled API URLs and validated article/file paths on official hosts reach this boundary.
  return (
    url.protocol === 'https:' &&
    !url.port &&
    !url.username &&
    !url.password &&
    (/[.]gov[.](?:cn|mo|hk)$/.test(url.hostname) ||
      [
        'www.nmc.cn',
        'yield.chinabond.com.cn',
        'api.worldbank.org',
        'api.tianditu.gov.cn',
        'www.cnemc.cn',
        'www.hko.gov.hk',
        'www.chinabond.com.cn',
        'www.news.gov.hk',
      ].includes(url.hostname))
  );
}
function validate(u: URL) {
  if (!allowed(u)) throw new DataError('ACCESS_DENIED', '只接受已列入范围的 HTTPS 公共数据站点。');
}
function protect(u: string) {
  const url = new URL(u);
  for (const key of ['tk', 'key', 'appKey', 'access_token', 'token', 'api_key'])
    if (url.searchParams.has(key)) url.searchParams.delete(key);
  return url.href;
}
function bounded(n: number, min: number, max: number) {
  if (!Number.isFinite(n) || n < min || n > max)
    throw new DataError('INVALID_ARGUMENT', '配置超出允许区间 ' + min + '–' + max);
  return n;
}
function over(): never {
  throw new DataError('LIMIT', '官方响应超过单次读取上限。', '请缩小查询范围，或从来源页面下载。');
}
function stop() {
  return new DataError('CANCELLED', '查询已取消。');
}
// https://nodejs.org/api/https.html#httpsgeturl-options-callback
async function request(url: string, signal: AbortSignal, o: Options) {
  const headers = {
    'user-agent': 'ChinaGovOpenData/1.0 (+https://github.com/FelixJiashengFu/china-gov-open-data-mcp)',
    accept: '*/*',
    'accept-encoding': 'identity',
  };
  if (o.fetch) {
    const res = await o.fetch(url, { headers, signal, redirect: 'manual' });
    if (Number(res.headers.get('content-length')) > o.maxBytes) {
      await res.body?.cancel();
      over();
    }
    const parts: Uint8Array[] = [];
    let count = 0;
    if (res.body) {
      const reader = res.body.getReader();
      try {
        while (true) {
          const item = await reader.read();
          if (item.done) break;
          count += item.value.length;
          if (count > o.maxBytes) {
            await reader.cancel();
            over();
          }
          parts.push(item.value);
        }
      } finally {
        reader.releaseLock();
      }
    }
    return {
      status: res.status,
      bytes: Buffer.concat(parts),
      location: res.headers.get('location'),
      type: res.headers.get('content-type') ?? '',
    };
  }
  return new Promise<{ status: number; bytes: Buffer; location?: string | null; type: string }>(
    (resolve, reject) => {
      const req = get(url, { headers, signal, family: 4 }, (res) => {
        const status = res.statusCode ?? 0;
        const type = res.headers['content-type'] ?? '';
        if (status < 200 || status >= 300) {
          res.destroy();
          resolve({ status, bytes: Buffer.alloc(0), location: res.headers.location, type });
          return;
        }
        let count = 0;
        const parts: Buffer[] = [];
        function large() {
          res.destroy();
          reject(new DataError('LIMIT', '响应体超过单次读取上限。'));
        }
        if (Number(res.headers['content-length']) > o.maxBytes) {
          large();
          return;
        }
        res.on('data', (buf: Buffer) => {
          count += buf.length;
          if (count > o.maxBytes) {
            large();
            return;
          }
          parts.push(buf);
        });
        res.on('error', reject);
        res.on('end', () => {
          const raw = Buffer.concat(parts),
            encoding = res.headers['content-encoding'];
          const cap = { maxOutputLength: o.maxBytes };
          try {
            const bytes =
              encoding === 'gzip' || (raw[0] === 31 && raw[1] === 139)
                ? gunzipSync(raw, cap)
                : encoding === 'br'
                  ? brotliDecompressSync(raw, cap)
                  : encoding === 'deflate'
                    ? inflateSync(raw, cap)
                    : raw;
            resolve({ status, bytes, type });
          } catch {
            reject(new DataError('LIMIT', '压缩响应超出上限或格式有误。'));
          }
        });
      });
      req.on('error', reject);
    },
  );
}

export class Web {
  private readonly opts: Options;
  private readonly cache = new Map<string, Entry>();
  private readonly next = new Map<string, number>();
  private readonly pending = new Map<string, Promise<Entry>>();
  private used = 0;
  constructor(options: ClientOptions = {}) {
    this.opts = {
      ...options,
      offline: options.offline ?? false,
      timeoutMs: bounded(options.timeoutMs ?? 16000, 50, 90000),
      cacheMs: bounded(options.cacheMs ?? 300000, 0, 86400000),
      maxBytes: bounded(options.maxBytes ?? 6 * 1024 * 1024, 1024, 16000000),
      intervalMs: bounded(options.intervalMs ?? 650, 0, 10000),
      retries: bounded(options.retries ?? 1, 0, 2) as 0 | 1 | 2,
    };
  }
  get offline() {
    return this.opts.offline;
  }

  clear() {
    this.cache.clear();
    this.used = 0;
  }
  private drop(key: string) {
    const old = this.cache.get(key);
    if (old) {
      this.used -= old.bytes.length;
      this.cache.delete(key);
    }
  }
  private async download(
    url: string,
    ttl: number,
    opt: RequestOptions,
    external?: AbortSignal,
  ): Promise<Entry> {
    const o = this.opts;
    const start = new URL(url);
    let target = start;
    let retries = 0;
    let redirects = 0;
    while (true) {
      validate(target);
      if (external?.aborted) throw stop();
      const now = Date.now(),
        when = Math.max(now, this.next.get(target.hostname) ?? 0);
      if (when > now + 12000) throw new DataError('RATE_LIMIT', '同一数据源有太多待处理请求，请稍后再试。');
      this.next.set(target.hostname, when + o.intervalMs);
      if (when > now)
        await pause(when - now, undefined, { signal: external }).catch(() => {
          throw stop();
        });
      const timer = AbortSignal.timeout(o.timeoutMs);
      const signal = external ? AbortSignal.any([external, timer]) : timer;
      try {
        const r = await request(target.href, signal, o);
        if (r.status >= 300 && r.status < 400 && r.location) {
          const to = new URL(r.location, target);
          if (to.origin !== start.origin || opt.private || ++redirects > 3)
            throw new DataError(
              'ACCESS_DENIED',
              '来源发生跨站、非 HTTPS 或循环跳转。',
              '请在浏览器中自行核对来源。',
            );
          target = to;
          continue;
        }
        const status = r.status;
        if (status === 429)
          throw new DataError('RATE_LIMIT', '数据源暂时限制访问频率。', '请稍后再试。', status);
        if ([401, 403, 412, 418, 451, 521].includes(status))
          throw new DataError('ACCESS_DENIED', '来源拒绝读取或要求验证。', '请直接查看原始页面。', status);
        if (status === 404 || status === 410)
          throw new DataError('NOT_FOUND', '请求的官方资源不存在。', '核对日期、站点编号或栏目。', status);
        if (status !== 200)
          throw new DataError('UPSTREAM', '来源响应 HTTP ' + status, '请稍后再试。', status);
        if (!r.bytes.length) changed('来源返回空文档。');
        return {
          url: protect(target.href),
          bytes: r.bytes,
          type: r.type,
          retrievedAt: new Date().toISOString(),
          expiry: Date.now() + ttl,
        };
      } catch (e) {
        if (external?.aborted) throw stop();
        if (e instanceof DataError && (e.code !== 'UPSTREAM' || !e.status || e.status < 500)) throw e;
        if (retries++ < o.retries) {
          await pause(450 * retries);
          continue;
        }
        if (timer.aborted)
          throw new DataError(
            'TIMEOUT',
            '连接 ' + start.hostname + ' 超时。',
            '可稍后重试或查询随附数据。',
          );
        if (e instanceof DataError) throw e;
        throw new DataError(
          'NETWORK',
          '无法读取 ' + start.hostname + '。',
          '请检查网络、DNS 和 HTTPS 证书。',
        );
      }
    }
  }
  async read(url: string, opt: RequestOptions = {}, signal?: AbortSignal) {
    if (signal?.aborted) throw stop();
    const u = new URL(url);
    validate(u);
    if (this.opts.offline)
      throw new DataError('OFFLINE', '离线模式不访问互联网。', '请选择随附数据与本地分析工具。');
    const ttl = opt.private ? 0 : Math.min(opt.ttl ?? this.opts.cacheMs, this.opts.cacheMs);
    const key = createHash('sha256').update(u.href).digest('hex');
    const old = this.cache.get(key);
    if (old && ttl > 0 && old.expiry > Date.now() && Date.now() - Date.parse(old.retrievedAt) < ttl) {
      this.cache.delete(key);
      this.cache.set(key, old);
      return { entry: old, cached: true };
    }
    this.drop(key);
    const share = !signal && !opt.private;
    const inflight = share ? this.pending.get(key) : undefined;
    if (inflight) return { entry: await inflight, cached: true };
    const task = this.download(u.href, ttl, opt, signal);
    if (share) this.pending.set(key, task);
    try {
      const entry = await task;
      if (ttl > 0 && entry.bytes.length <= maxCache) {
        this.drop(key);
        while (this.used + entry.bytes.length > maxCache || this.cache.size >= 128)
          this.drop(this.cache.keys().next().value!);
        this.cache.set(key, entry);
        this.used += entry.bytes.length;
      }
      return { entry, cached: false };
    } finally {
      if (share) this.pending.delete(key);
    }
  }
}
export function decode(bytes: Uint8Array, type = '') {
  const prefix = Buffer.from(bytes.subarray(0, 3200)).toString('latin1');
  const enc = /charset\s*=\s*['"]?\s*(?:gbk|gb2312|gb18030|gb_2312)/i.test(type + ' ' + prefix)
    ? 'gb18030'
    : 'utf-8';
  try {
    return new TextDecoder(enc, { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder(enc === 'utf-8' ? 'gb18030' : 'utf-8').decode(bytes);
  }
}
export class Context {
  readonly sources: Evidence[] = [];
  readonly notes: string[] = [];
  constructor(
    readonly web: Web,
    readonly signal?: AbortSignal,
  ) {}
  cite(url: string, retrievedAt: string, label?: string, mode: Evidence['mode'] = 'snapshot') {
    if (!this.sources.some((s) => s.url === url && s.mode === mode))
      this.sources.push({ url, retrievedAt, mode, label });
  }
  async load(url: string, opt: RequestOptions = {}) {
    const { entry, cached } = await this.web.read(url, opt, this.signal);
    this.cite(entry.url, entry.retrievedAt, undefined, cached ? 'cache' : 'live');
    return entry;
  }
  async text(url: string, opt: RequestOptions = {}) {
    const e = await this.load(url, opt);
    const s = decode(e.bytes, e.type);
    if (
      /<title[^>]*>[^<]*(?:403 Forbidden|404 Not Found|拒绝访问|访问验证|应用防火墙|验证码|安全验证)/i.test(
        s.slice(0, 5000),
      )
    )
      throw new DataError('ACCESS_DENIED', '该来源要求通过网页验证。');
    return s;
  }
  async json(url: string, opt: RequestOptions = {}): Promise<unknown> {
    const s = await this.text(url, opt);
    try {
      return JSON.parse(s.replace(/^\ufeff/, ''));
    } catch {
      return changed('来源未返回有效 JSON。');
    }
  }
}
