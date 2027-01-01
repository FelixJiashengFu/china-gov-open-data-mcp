import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { createClient, summary, asError, DataError, version, labels, isLocal } from './index.js';
import { z } from './core.js';
import { cityChoices, productChoices } from './providers/comparisons.js';
import { boost } from './catalog.js';
import { httpHandler, type ServerOptions } from './mcp.js';

export interface LocalOptions extends ServerOptions {
  port?: number;
  web?: boolean;
}
const maxBody = 65536;
async function body(req: IncomingMessage) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? ''))
    throw new DataError('INVALID_ARGUMENT', '仅接受 application/json。');
  const parts: Buffer[] = [];
  let n = 0;
  for await (const item of req) {
    n += item.length;
    if (n > maxBody) throw new DataError('LIMIT', '查询请求体过大。');
    parts.push(item);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8')) as unknown;
  } catch {
    throw new DataError('INVALID_ARGUMENT', '无法解析 JSON 参数。');
  }
}
const files: Record<string, [string, string]> = {
  '/': ['../web/index.html', 'text/html'],
  '/app.js': ['../web/app.js', 'text/javascript'],
  '/ui.js': ['../web/ui.js', 'text/javascript'],
  '/form.js': ['../web/form.js', 'text/javascript'],
  '/library.js': ['../web/library.js', 'text/javascript'],
  '/results.js': ['../web/results.js', 'text/javascript'],
  '/chart.js': ['../web/chart.js', 'text/javascript'],
  '/chart-model.js': ['../web/chart-model.js', 'text/javascript'],
  '/ribbons.svg': ['../web/ribbons.svg', 'image/svg+xml'],
  '/flag.png': ['../web/flag.png', 'image/png'],
  '/style.css': ['../web/style.css', 'text/css'],
  '/output.js': ['./output.js', 'text/javascript'],
  '/icon.svg': ['../web/icon.svg', 'image/svg+xml'],
};
export const webFiles = Object.values(files)
  .map(([file]) => file)
  .filter((file) => file.startsWith('../web/'))
  .map((file) => file.slice(3));
export async function startLocal(options: LocalOptions = {}) {
  const client = options.client ?? createClient();
  const mcp = httpHandler({ ...options, client });
  const show = options.web ?? false;
  const descriptions = show
    ? client
        .catalog()
        .filter(
          (x) =>
            (!client.offline || isLocal(x.kind)) &&
            (!options.topics?.length || options.topics.includes(x.topic)),
        )
    : [];
  const visible = new Set(descriptions.map((d) => d.name));
  const catalog = JSON.stringify({
    version,
    labels,
    cli: import.meta.url.endsWith('/cli.mjs') ? 'ready/cli.mjs' : 'dist/cli.js',
    full: options.mode === 'full' || !!options.topics?.length,
    tools: descriptions,
    aliases: Object.fromEntries(Object.entries(boost).filter(([, name]) => visible.has(name))),
    choices: {
      products: visible.has('cn_material_compare') ? productChoices : [],
      cities: visible.has('cn_house_compare') ? cityChoices : [],
    },
    summary: summary(),
    offline: client.offline,
  });
  let port = 0,
    active = 0;
  const server = createServer({ requestTimeout: 25000, headersTimeout: 12000 }, async (req, res) => {
    const json = (data: unknown, status = 200) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    };
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; connect-src 'self'",
    );
    res.setHeader('Cache-Control', 'no-store');
    const allowedHosts = ['127.0.0.1:' + port, 'localhost:' + port];
    const h = req.headers.host ?? '',
      origin = req.headers.origin;
    if (
      !allowedHosts.includes(h) ||
      (origin !== undefined && origin !== 'http://' + h) ||
      req.headers['sec-fetch-site'] === 'cross-site'
    ) {
      json({ error: 'Only same-origin loopback requests are accepted' }, 403);
      return;
    }
    if (active >= 16) {
      json({ error: 'Too many local requests' }, 429);
      return;
    }
    const route = req.url?.split('?')[0] ?? '';
    active++;
    try {
      if (route === '/mcp') {
        await mcp.handle(req, res);
        return;
      }
      if (req.method === 'GET' && route === '/health') {
        json({ name: 'china-gov-open-data-mcp', version, offline: client.offline });
        return;
      }
      if (!show) {
        json({ error: 'Not found' }, 404);
        return;
      }
      if (req.method === 'GET' && Object.hasOwn(files, route)) {
        const [file, mime] = files[route];
        const bytes = await readFile(new URL(file, import.meta.url));
        res.writeHead(200, { 'content-type': mime.startsWith('text/') ? mime + '; charset=utf-8' : mime });
        res.end(bytes);
        return;
      }
      if (req.method === 'GET' && route === '/api/catalog') {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        res.end(catalog);
        return;
      }
      if (req.method === 'POST' && (route === '/api/query' || route === '/api/collect')) {
        const abort = onClose(res);
        const v = z
          .strictObject({ name: z.string().max(64), args: z.record(z.string(), z.unknown()).default({}) })
          .parse(await body(req));
        if (!visible.has(v.name)) throw new DataError('UNKNOWN_TOOL', '此模式不可用。');
        const result =
          route === '/api/collect'
            ? await client.collect(v.name, v.args, abort)
            : await client.run(v.name, v.args, abort);
        json(result);
        return;
      }
      json({ error: 'Not found' }, 404);
    } catch (e) {
      if (res.headersSent) {
        res.end();
        return;
      }
      const err = asError(e);
      json(
        { error: err.toJSON() },
        err.code === 'INVALID_ARGUMENT'
          ? 400
          : err.code === 'LIMIT'
            ? 413
            : err.code === 'UNKNOWN_TOOL'
              ? 404
              : 502,
      );
    } finally {
      active--;
    }
  });
  server.listen(options.port ?? 0, '127.0.0.1');
  await once(server, 'listening');
  const a = server.address();
  if (!a || typeof a === 'string') throw new Error('No address');
  port = a.port;
  let closed = false;
  return {
    server,
    port,
    url: 'http://127.0.0.1:' + port,
    close: async () => {
      if (closed) return;
      closed = true;
      await mcp.close();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
    },
  };
}
function onClose(res: ServerResponse) {
  const controller = new AbortController();
  res.once('close', () => {
    if (!res.writableEnded) controller.abort();
  });
  return controller.signal;
}
