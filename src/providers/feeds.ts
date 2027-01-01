import {
  define,
  rangeOK,
  inRange,
  slice,
  match,
  listing,
  range,
  z,
  needRows,
  filter,
  clean,
  type Topic,
  type Tool,
} from '../core.js';
import { readData, regions } from '../assets.js';
import { parse, anchors, untag } from '../html.js';
import type { Context } from '../http.js';

interface Feed {
  name: string;
  title: string;
  topic: Topic;
  publisher: string;
  home: string;
  keywords: string;
  prefix: string;
  region?: string;
  ext?: string;
}
export const feeds = readData<Feed[]>('feeds.json');
const looksLikeItem =
  /(?:\/(?:t(?:19|20)\d{6}_\d+|[PW]\d+|[a-f\d]{32}|art_\d+_\d+|post_\d+|c00_\d+|\d{5,})\.(?:s?html?|jhtml|pdf|xlsx?)|\/(?:c\d{5,}|20\d{12,})\/(?:content|index)\.s?html?|\/20\d{6}\/[a-f0-9]{32}\/c\.html|\/news\/\d+\/)$/i;
export function feedPage(feed: Feed, n = 1) {
  if (n <= 1 || !feed.ext) return feed.home;
  return new URL('index_' + (n - 1) + '.' + feed.ext, feed.home).href;
}
export async function loadFeed(c: Context, f: Feed, n = 1) {
  const url = feedPage(f, n);
  // A few government sites embed the first public list as literal CDATA inside a template.
  const html = await c.text(url);
  const records = Array.from(
    html.matchAll(/<record\b[^>]*>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/record>/gi),
    (x) => x[1],
  );
  const doc = parse(records.length ? records.join('\n') : html);
  const list = anchors(doc, url)
    .filter(
      (x) =>
        x.title.length > 3 &&
        !/^(?:联系我们|机构简介|网站地图|网站声明|免责声明|隐私声明|法律声明|关于我们|网站标识|官方微信|意见反馈|无障碍浏览|网站导航|访问统计)/.test(
          x.title,
        ) &&
        x.url.includes(f.prefix) &&
        looksLikeItem.test(x.url),
    )
    .map((x) => ({
      ...x,
      title: untag(x.title.replace(/<br\s*\/?>/gi, ' ')).replace(/\s+20\d\d-\d\d-\d\d$/, ''),
      format: x.url.match(/\.(pdf|xlsx?)$/i)?.[1].toUpperCase() ?? 'HTML',
    }));
  return needRows(list, '未识别到栏目文章。源站可能调整模板或该页不存在。');
}
export const feedTools: Tool[] = feeds.map((f) =>
  define(
    {
      ...f,
      kind: 'feed',
      description:
        '查询' + f.publisher + '的' + f.title + '。按标题和发布日期筛选当前栏目页，返回原文链接。',
      example: { limit: 5 },
    },
    {
      ...listing,
      ...range,
      ...(f.ext
        ? { sourcePage: z.int().min(1).max(40).default(1).describe('官网第几页，另用 page 翻阅页内结果') }
        : {}),
    },
    async (c, v) => {
      rangeOK(v);
      const sourcePage = Number(v.sourcePage ?? 1);
      const list = await loadFeed(c, f, sourcePage);
      return slice(
        list.filter((x) => match(x.title, v.q) && inRange(x.date, v)),
        v,
        {
          meta: { sourcePage, window: list.length },
          notes: ['仅覆盖当前栏目页。日期取自列表或文章链接，按日期检索时排除日期未知的条目。'],
        },
        '当前栏目页',
      );
    },
  ),
);
feedTools.push(
  define(
    {
      name: 'cn_region_directory',
      title: '31 省区市统计机构与数据能力',
      topic: '人口与地区',
      publisher: '国家统计局',
      kind: 'directory',
      home: 'https://www.stats.gov.cn/xglj/tjj/',
      description:
        '按地区名或省级六位代码查询统计局官网及已支持的地方栏目。无专项栏目的地区可查七普和教育统计。',
      keywords: '省份 地区 省市 城市 统计局 行政区划代码',
      example: { q: '四川' },
    },
    { ...filter },
    (c, v) => {
      c.cite('https://www.stats.gov.cn/xglj/tjj/', '2027-01-01', '国家统计局地方统计网站导航', 'reference');
      return {
        rows: regions
          .filter((r) => match([r.code, r.fullName], v.q))
          .map((r) => ({ ...r, localTools: feeds.filter((f) => f.region === r.name).map((f) => f.name) })),
        notes: ['列出内地 31 个省级地区的统计局。导航链接不表示该网站可机器读取。港澳另设专题。'],
      };
    },
  ),
);
feedTools.push(
  define(
    {
      name: 'cn_shenzhen_datasets',
      title: '深圳开放数据集动态',
      publisher: '深圳市政府数据开放平台',
      home: 'https://opendata.sz.gov.cn/',
      topic: '人口与地区',
      kind: 'index',
      region: '深圳',
      description: '在深圳平台首页展示的数据集中检索气象、交通、水务等资源，返回资源号和申请入口。',
      keywords: '深圳 数据开放 政务数据目录',
      example: { limit: 5 },
    },
    listing,
    async (c, v) => {
      const url = 'https://opendata.sz.gov.cn/';
      const items = anchors(parse(await c.text(url)), url)
        .filter((x) => x.url.includes('/toDataDetails/'))
        .map((x) => ({
          resource: x.url.split('/').pop(),
          title: clean(x.title.replace(/20\d\d-\d\d-\d\d.*/, '')),
          url: x.url,
          updated: x.title.match(/20\d\d-\d\d-\d\d(?: \d\d:\d\d:\d\d)?/)?.[0],
        }));
      return slice(
        needRows(items).filter((x) => match(x, v.q)),
        v,
        { notes: ['仅返回首页公开元数据。数据集授权、下载或接口申请须按深圳平台要求另行办理。'] },
      );
    },
  ),
);
