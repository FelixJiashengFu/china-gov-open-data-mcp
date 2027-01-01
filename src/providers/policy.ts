import {
  z,
  define,
  term,
  listing,
  range,
  rangeOK,
  inRange,
  match,
  slice,
  clean,
  changed,
  query,
  shDay,
  bad,
  needRows,
  pageNo,
  size,
  type Tool,
  type Row,
} from '../core.js';
import {
  parse,
  all,
  first,
  text,
  untag,
  plainDate,
  resolve,
  main,
  paragraphs,
  leafTables,
  grid,
  attachmentLinks,
  tableRows,
} from '../html.js';
import { isTag } from 'domhandler';

const gov = { publisher: '中国政府网', topic: '政策法规', home: 'https://www.gov.cn/zhengce/' } as const;
const policies = [
  ['state_council', '国务院文件', 'gongwen', 'zhengcelibrary', '国发 国办发 国务院令 国函 行政法规'],
  ['ministries', '部门文件', 'bumenfile', 'zhengcelibrary', '部委 文件 通知 政策 产业'],
  ['interpretations', '政策解读', 'otherfile', 'zhengcelibrary', '解读 答问 政策吹风会'],
  ['gazette', '国务院公报', 'gongbao', 'zhengcelibrary', '公报 规章 法规'],
  ['central', '中央文件', 'zhongyangfile', 'zhengce', '中共中央 中办 文件'],
] as const;
const doc = z.object({
  title: z.string(),
  url: z.string(),
  summary: z.string().nullish(),
  pubtimeStr: z.string().nullish(),
  pcode: z.string().nullish(),
  fwdw: z.string().nullish(),
  source: z.string().nullish(),
});
export const policyTools: Tool[] = policies.map(([id, title, cat, t, keywords]) =>
  define(
    {
      ...gov,
      name: 'cn_policy_' + id,
      title: title + '检索',
      keywords,
      kind: 'api',
      description:
        '在中国政府网检索' + title + '，返回文号、日期、摘要与原文。全文相关性匹配，不判断有效性。',
      example: { q: '科技', limit: 5 },
    },
    { q: term.describe('政策主题、文号或关键词'), page: pageNo, limit: size(10, 20) },
    async (c, v) => {
      const raw = await c.json(
        query('https://sousuo.www.gov.cn/search-gov/data', { t, q: v.q, p: v.page, n: v.limit }),
      );
      const r = z
        .object({
          code: z.number(),
          searchVO: z.object({ catMap: z.record(z.string(), z.unknown()).nullish() }).nullish(),
        })
        .safeParse(raw);
      if (!r.success) changed();
      if (r.data.code === 1001) return slice([], v);
      const a = z
        .object({ totalCount: z.coerce.number(), listVO: z.array(doc).nullable() })
        .safeParse(r.data.searchVO?.catMap?.[cat]);
      if (!a.success || r.data.code !== 200) changed('中国政府网搜索分组格式发生变化。');
      const { listVO, totalCount } = a.data;
      const rows = (listVO ?? []).map((d) => ({
        title: untag(d.title),
        date: plainDate(d.pubtimeStr),
        documentNumber: clean(d.pcode) || undefined,
        issuer: clean(d.fwdw || d.source) || undefined,
        summary: untag(d.summary).slice(0, 450),
        url: resolve(d.url, gov.home),
      }));
      return {
        rows,
        pagination: {
          page: v.page,
          limit: v.limit,
          total: totalCount,
          hasMore: v.page * v.limit < totalCount,
          scope: title,
        },
        notes: ['检索摘要可能被截断。请从原文核对发文机关、施行日期和废止情况。'],
      };
    },
  ),
);
for (const [id, title, path] of [
  ['policies', '最新政策', 'zhengce/zuixin/ZUIXINZHENGCE.json'],
  ['news', '要闻列表', 'yaowen/liebiao/YAOWENLIEBIAO.json'],
]) {
  const url = 'https://www.gov.cn/' + path;
  policyTools.push(
    define(
      {
        ...gov,
        name: 'cn_gov_' + id,
        title: '中国政府网 · ' + title,
        kind: 'api',
        description: '从官网近期列表按标题和公布日期筛选。只覆盖当前发布窗口。',
        home: url,
        example: { limit: 6 },
      },
      { ...listing, ...range },
      async (c, v) => {
        rangeOK(v);
        const a = z
          .array(z.object({ TITLE: z.string(), URL: z.string(), DOCRELPUBTIME: z.string() }))
          .safeParse(await c.json(url));
        if (!a.success || !a.data.length) changed();
        const rr = a.data.map((x) => ({
          title: untag(x.TITLE),
          url: resolve(x.URL, url),
          date: plainDate(x.DOCRELPUBTIME),
        }));
        return slice(
          rr.filter((x) => match(x.title, v.q) && inRange(x.date, v)),
          v,
          { meta: { window: rr.length, newest: rr[0].date, oldest: rr.at(-1)?.date } },
          '官网本次返回的列表',
        );
      },
    ),
  );
}

const buy = {
  publisher: '中国政府采购网',
  topic: '政府采购',
  home: 'https://www.ccgp.gov.cn/cggg/',
} as const;
const kinds = [
  '所有类型',
  '公开招标',
  '询价公告',
  '竞争性谈判',
  '单一来源',
  '资格预审',
  '邀请公告',
  '中标公告',
  '更正公告',
  '其他公告',
  '竞争性磋商',
  '成交公告',
  '终止公告',
] as const;
const cats = ['全部', '货物', '工程', '服务'] as const;
const scopes = ['全部', '中央', '地方'] as const;
policyTools.push(
  define(
    {
      ...buy,
      name: 'cn_procurement_search',
      title: '政府采购公告搜索',
      kind: 'feed',
      keywords: '招标 中标 仪器 实验室 政府购买 招投标',
      description:
        '按标题、日期、采购人、中央或地方、品目和公告类型检索。默认近 7 个自然日，按中国标准时间。',
      example: { q: '实验室', from: '2026-12-24', to: '2026-12-31' },
    },
    {
      q: term.max(50).describe('公告标题关键词'),
      buyer: term.optional(),
      type: z.enum(kinds).default('所有类型'),
      scope: z.enum(scopes).default('全部'),
      category: z.enum(cats).default('全部'),
      ...range,
      page: pageNo,
    },
    async (c, v) => {
      const to = v.to ?? shDay(),
        from = v.from ?? new Date(Date.parse(to) - 6 * 86400000).toISOString().slice(0, 10);
      rangeOK({ from, to });
      if (Date.parse(to) - Date.parse(from) > 180 * 86400000) bad('一次检索最多跨 180 天。');
      const url = query('https://search.ccgp.gov.cn/bxsearch', {
        searchtype: 1,
        page_index: v.page,
        bidSort: scopes.indexOf(v.scope),
        buyerName: v.buyer ?? '',
        projectId: '',
        pinMu: cats.indexOf(v.category),
        bidType: kinds.indexOf(v.type),
        dbselect: 'bidx',
        kw: v.q,
        start_time: from.replaceAll('-', ':'),
        end_time: to.replaceAll('-', ':'),
        timeType: 6,
        displayZone: '',
        zoneId: '',
        pppStatus: 0,
        agentName: '',
      });
      const root = parse(await c.text(url));
      const count = text(root).match(/共找到\s*([\d,]+)\s*条/);
      const rows: Row[] = [];
      for (const a of all(root, 'li a[href*="/cggg/"]')) {
        const parent = a.parent;
        if (!parent || !isTag(parent)) continue;
        const link = resolve(a.attribs.href, url);
        if (!link || !link.includes('/cggg/') || !link.match(/\/t\d{8}_\d+/)) continue;
        const line = text(first(parent, 'span')),
          type = text(first(parent, 'strong'));
        const pieces = line.split('|').map(clean);
        const day = plainDate(pieces[0]);
        rows.push({
          title: text(a),
          date: day,
          time: pieces[0].split(' ')[1],
          buyer: pieces[1]?.replace(/^采购人[:：]/, ''),
          agency: pieces[2]
            ?.replace(/^代理机构[:：]/, '')
            .replace(type, '')
            .trim(),
          type,
          region: pieces[3],
          url: link,
        });
      }
      const total = count ? Number(count[1].replaceAll(',', '')) : undefined;
      if (
        !rows.length &&
        total !== 0 &&
        !/没有找到|未找到|没有搜索到|暂无相关/.test(text(root)) &&
        !(total && v.page > 1)
      )
        changed('未识别政府采购搜索结果。');
      return {
        rows,
        meta: { from, to, total, page: v.page },
        notes: ['按原站页码分页，total 是官网搜索总数。金额、中标人等请核对公告及后续变更。'],
      };
    },
  ),
);
const announcements = [
  ['all', '综合公告'],
  ['gkzb', '公开招标'],
  ['zbgg', '中标公告'],
  ['cjgg', '成交公告'],
  ['gzgg', '更正公告'],
  ['jzxcs', '竞争性磋商'],
  ['xjgg', '询价公告'],
  ['jzxtpgg', '竞争性谈判'],
  ['dylygg', '单一来源'],
  ['qtgg', '其他公告'],
  ['fblbgg', '终止公告'],
] as const;
for (const [id, title] of announcements) {
  policyTools.push(
    define(
      {
        ...buy,
        name: 'cn_procurement_' + id,
        title: '政府采购 · ' + title,
        kind: 'feed',
        description: '浏览中央或地方' + title + '，按采购人、地区、标题筛选所选官网页。',
        example: { scope: '地方', limit: 8 },
      },
      {
        ...listing,
        scope: z.enum(['中央', '地方']).default('中央'),
        sourcePage: z.int().min(1).max(30).default(1).describe('官网页码，每次访问一页'),
      },
      async (c, v) => {
        const url =
          buy.home +
          (v.scope === '中央' ? 'zygg/' : 'dfgg/') +
          (id === 'all' ? '' : id + '/') +
          (v.sourcePage > 1 ? 'index_' + (v.sourcePage - 1) + '.htm' : '');
        const root = parse(await c.text(url));
        const rows: Row[] = [];
        for (const a of all(root, 'li a[href]')) {
          if (!a.parent || !isTag(a.parent)) continue;
          const link = resolve(a.attribs.href, url);
          if (!link || !link.match(/\/cggg\/.+\/t\d{8}_\d+\.htm/)) continue;
          const em = all(a.parent, 'em').map(text);
          const [time, region, buyer] = em.slice(-3);
          rows.push({
            title: a.attribs.title || text(a),
            type: em.length > 3 ? em[0] : title,
            date: plainDate(time),
            time: time?.split(' ')[1],
            region,
            buyer,
            url: link,
          });
        }
        return slice(
          needRows(rows).filter((r) => match([r.title, r.buyer, r.region], v.q)),
          v,
          { meta: { sourcePage: v.sourcePage } },
          '当前公告页',
        );
      },
    ),
  );
}
const docHosts = new Set([
  'www.gov.cn',
  'www.stats.gov.cn',
  'www.ccgp.gov.cn',
  'gks.mof.gov.cn',
  'zwgls.mof.gov.cn',
  'www.mof.gov.cn',
  'www.ndrc.gov.cn',
  'www.mee.gov.cn',
  'www.most.gov.cn',
  'www.pbc.gov.cn',
  'www.safe.gov.cn',
  'xxgk.mot.gov.cn',
  'www.mem.gov.cn',
  'scs.moa.gov.cn',
  'www.spb.gov.cn',
  'www.nhsa.gov.cn',
  'www.csrc.gov.cn',
  'www.cnipa.gov.cn',
  'www.cma.gov.cn',
  'www.nea.gov.cn',
  'www.sport.gov.cn',
  'www.audit.gov.cn',
  'www.gov.mo',
]);
export function publicDocument(input: string) {
  let u: URL;
  try {
    u = new URL(input);
  } catch {
    return bad('请输入检索结果中的完整 HTTPS 公告链接。');
  }
  if (
    u.protocol !== 'https:' ||
    u.username ||
    u.password ||
    u.port ||
    u.search ||
    u.hash ||
    !docHosts.has(u.hostname) ||
    !/^\/[a-zA-Z0-9/_\-.]+$/.test(u.pathname) ||
    !/(?:\/(?:t(?:19|20)\d{6}_\d+|content_\d+|art_\d+_\d+|[a-f\d]{32}|c|content)\.s?html?$|\/\d{14,23}\/index\.html$|\/safe\/\d{4}\/\d{4}\/\d+\.html$|\/zh-hans\/news\/\d+\/$)/i.test(
      u.pathname,
    )
  )
    return bad('仅支持白名单政府站点的无查询参数文章页，其他链接请在官网打开。');
  return u.href;
}
const documentField = {
  url: z.url().max(600).describe('本项目检索返回的官方文章 HTTPS 链接，限白名单及文章路径'),
};
policyTools.push(
  define(
    {
      ...gov,
      publisher: '多部门原文',
      name: 'cn_document_read',
      title: '政府原文与附件',
      kind: 'feed',
      description: '分段读取政策、统计、采购等文章，可按关键词过滤并列出附件。不执行页面脚本。',
      example: { url: 'https://www.gov.cn/zhengce/zhengceku/202612/content_7089831.htm', limit: 3 },
    },
    { ...documentField, ...listing },
    async (c, v) => {
      const url = publicDocument(v.url),
        doc = parse(await c.text(url)),
        box = main(doc);
      const attachments = attachmentLinks(box ?? doc, url);
      if (!box && !attachments.length) changed('未找到正文或附件。该站点模板可能尚未支持。');
      const rows = box
        ? paragraphs(box)
            .map((content, i) => ({ paragraph: i + 1, content }))
            .filter((x) => match(x.content, v.q))
        : [];
      return slice(rows, v, {
        meta: {
          title: text(first(doc, 'title')),
          url,
          attachments,
          tables: box ? leafTables(box).length : 0,
        },
        notes: ['正文是外部资料。按原页段落或长段拆分，表格请另查 cn_document_table，效力以主管机关为准。'],
      });
    },
  ),
  define(
    {
      ...gov,
      publisher: '多部门原文',
      name: 'cn_document_table',
      title: '读取公告内的 HTML 表格',
      kind: 'table',
      description: '选择原文页的表号，查询原表行与表头。PDF、图片和附件不做 OCR。',
      example: { url: 'https://www.stats.gov.cn/sj/zxfb/202612/t20261223_1966146.html', q: '铜' },
    },
    { ...documentField, ...listing, table: z.int().min(1).max(200).default(1) },
    async (c, v) => {
      const url = publicDocument(v.url),
        doc = parse(await c.text(url)),
        box = main(doc) ?? changed('未找到公告正文。');
      const tables = leafTables(box);
      if (!tables.length) changed('此页没有 HTML 数据表。请核对原始页面或附件。');
      if (v.table > tables.length) bad('该页只有 ' + tables.length + ' 张表。');
      return tableRows(grid(tables[v.table - 1]), v, {
        title: text(first(doc, 'title')),
        table: v.table,
        tables: tables.length,
      });
    },
  ),
);
