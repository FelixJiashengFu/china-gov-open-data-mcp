import {
  z,
  define,
  listing,
  clean,
  num,
  term,
  match,
  slice,
  needRows,
  query,
  required,
  changed,
  pageNo,
  rangeOK,
  type Tool,
  type Row,
} from '../core.js';
import { parse, text, first, all, plainDate, paragraphs } from '../html.js';
const moj = 'https://xzfg.moj.gov.cn/';
const gb = 'https://openstd.samr.gov.cn/bzgk/std/';
const laws = {
  publisher: '司法部国家行政法规库',
  kind: 'feed',
  topic: '政策法规',
  home: moj + 'search2.html',
} as const;
const standards = {
  publisher: '国家标准全文公开系统',
  kind: 'feed',
  topic: '政策法规',
  home: gb + 'index',
} as const;
const lawNote =
  '日期和文本来自司法部行政法规库。适用范围、修订和效力以官方版本为准。行政法规库不覆盖全部法律与地方条例。';
const standardNote = '仅提取国家标准公开题录。采标、全文阅读和下载受标准公开系统规则限制。';
export const lawTools: Tool[] = [];
lawTools.push(
  define(
    {
      ...laws,
      name: 'cn_regulation_search',
      title: '国家行政法规检索',
      description: '按法规标题、正文、文号或公布日期搜索。每页 10 条，返回施行日期和官方文本链接。',
      keywords: '法律 法规 国务院 司法部 行政法规 条例',
      example: { q: '环境', field: 'title' },
    },
    {
      q: term.optional(),
      field: z.enum(['title', 'content', 'number']).default('title').describe('标题、正文或公布文号'),
      from: z.iso.date().optional(),
      to: z.iso.date().optional(),
      page: pageNo,
    },
    async (c, v) => {
      rangeOK(v);
      const search = !!(v.q || v.from || v.to);
      const url = query(
        moj + (search ? 'SearchAdvancedFront' : 'search2.html'),
        search
          ? {
              sortField: 'PublishTime',
              ascOrDesc: 'desc',
              [v.field === 'number' ? 'publishFileNumber' : v.field]: v.q,
              publishTimeStart: v.from,
              publishTimeEnd: v.to,
              PageIndex: v.page,
            }
          : { PageIndex: v.page },
      );
      const doc = parse(await c.text(url)),
        total = num(first(doc, '#law-total')?.attribs.value);
      const rows: Row[] = [];
      for (const box of all(doc, '.col-left')) {
        const a = first(box, '.title a[href*="LawID="]');
        if (!a) continue;
        const id = Number(a.attribs.href.match(/LawID=(\d+)/)?.[1]);
        if (!id) continue;
        const link = moj + 'front/law/detail?LawID=' + id;
        rows.push({
          id,
          title: text(a),
          published: plainDate(text(first(box, '.publish-date'))),
          effective: plainDate(text(first(box, '.implemented-date'))),
          url: link,
          pdf: moj + 'law/download?LawID=' + id + '&type=pdf',
        });
      }
      if (!rows.length && total !== 0 && !(total != null && (v.page - 1) * 10 >= total))
        changed('行政法规检索未返回可识别的目录。');
      return {
        rows,
        pagination: {
          page: v.page,
          limit: 10,
          total: total ?? undefined,
          hasMore: total !== null ? v.page * 10 < total : rows.length === 10,
        },
        notes: [lawNote],
      };
    },
  ),
  define(
    {
      ...laws,
      name: 'cn_regulation_read',
      title: '行政法规条文与历史沿革',
      description: '根据国家行政法规库数字编号查正文，按条号或关键词选段。',
      keywords: '条例 法规 正文 法条 历史 司法部',
      example: { id: 1858, q: '第一条' },
    },
    { ...listing, id: z.int().min(1).max(99999999) },
    async (c, v) => {
      const url = moj + 'front/law/detail?LawID=' + v.id;
      const doc = parse(await c.text(url));
      const body = required(first(doc, '.law-chapter'), '未找到该法规的正文。');
      const parts = needRows(paragraphs(body)),
        title = parts[0];
      let section = '';
      const rows = parts.map((p, i) => {
        const heading = /^(第[一二三四五六七八九十百千万零〇0-9]+[条章节])/.exec(p);
        if (heading) section = heading[1];
        return { paragraph: i + 1, section, content: p };
      });
      return slice(
        rows.filter((x) => match(x.content, v.q)),
        v,
        {
          meta: { title, url, versions: all(doc, '.month-title').map(text).filter(Boolean) },
          notes: [lawNote],
        },
      );
    },
  ),
);
lawTools.push(
  define(
    {
      ...standards,
      name: 'cn_standard_search',
      title: '国家标准号与名称检索',
      keywords: 'GB GB/T 标准 国标 金属 钢铁 化学 化工 质量 采标 强制性 推荐性',
      description: '按关键词或 GB 编号查公开题录，含发布、实施日期、类别、标准状态和详情编号。',
      example: { q: '钢铁' },
    },
    {
      q: term.max(65),
      page: pageNo,
      limit: z
        .union([z.literal(10), z.literal(25), z.literal(50)])
        .default(10)
        .describe('每页 10、25 或 50 条'),
    },
    async (c, v) => {
      const url = query(gb + 'std_list', {
        'p.p1': 0,
        'p.p90': 'circulation_date',
        'p.p91': 'desc',
        'p.p2': v.q,
        page: v.page,
        pageSize: v.limit,
      });
      const doc = parse(await c.text(url));
      const total = num(text(first(doc, 'li.active .badge')));
      const rows: Row[] = [];
      for (const tr of all(doc, 'tr')) {
        const a = first(tr, 'a[onclick*="showInfo"]');
        const id = a?.attribs.onclick.match(/['"]([0-9a-f]{32})['"]/i)?.[1];
        if (!id) continue;
        const r = all(tr, 'td').map(text);
        if (r.length < 9) continue;
        rows.push({
          number: r[1],
          name: r[4],
          classification: r[5],
          status: r[6],
          published: plainDate(r[7]),
          effective: plainDate(r[8]),
          id,
          url: gb + 'newGbInfo?hcno=' + id,
        });
      }
      if (
        !rows.length &&
        total !== 0 &&
        !(total !== null && (v.page - 1) * v.limit >= total) &&
        !/未查询到|没有检索到|暂无数据/.test(text(doc))
      )
        changed('国家标准检索格式发生变化。');
      return {
        rows,
        pagination: {
          page: v.page,
          limit: v.limit,
          total: total ?? undefined,
          hasMore: total === null ? rows.length === v.limit : v.limit * v.page < total,
        },
        notes: [standardNote],
      };
    },
  ),
  define(
    {
      ...standards,
      name: 'cn_standard_detail',
      title: '国家标准分类与归口信息',
      description: '接续 cn_standard_search，查询标准中英文名称、状态、ICS、CCS、主管与归口部门。',
      example: { id: 'B29DA825C33C3FF2BEAFEC7DACF43200' },
    },
    {
      id: z
        .string()
        .regex(/^[a-f0-9]{32}$/i)
        .describe('标准检索返回的 32 位 id'),
    },
    async (c, v) => {
      const url = gb + 'newGbInfo?hcno=' + v.id;
      const doc = parse(await c.text(url));
      const s = text(doc);
      const get = (re: RegExp) => clean(s.match(re)?.[1]) || undefined;
      const detail = {
        number: text(first(doc, 'h1'))
          .replace(/^标准号[:：]\s*/, '')
          .replace(/\s*采$/, ''),
        name: text(first(doc, 'table b')),
        englishName: get(/英文标准名称[:：](.+?)标准状态/),
        status: get(/标准状态[:：]\s*(现行|废止|即将实施|被代替|未实施)/),
        ccs: get(/中国标准分类号[（(]CCS[）)]\s*(.+?)国际标准/),
        ics: get(/国际标准分类号[（(]ICS[）)]\s*(.+?)发布日期/),
        published: plainDate(get(/发布日期\s*(\d{4}-\d\d-\d\d)/)),
        effective: plainDate(get(/实施日期\s*(\d{4}-\d\d-\d\d)/)),
        authority: get(/主管部门\s*(.+?)归口部门/),
        technicalBody: get(/归口部门\s*(.+?)发布单位/),
        issuedBy: get(/发布单位\s*(.+?)备注/),
        url,
      };
      if (!detail.number || !detail.name) changed('未找到标准题录。');
      return { rows: [detail], notes: [standardNote] };
    },
  ),
);
