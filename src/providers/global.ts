import {
  z,
  define,
  query,
  match,
  slice,
  listing,
  term,
  pages,
  clean,
  bad,
  changed,
  needRows,
  num,
  type Row,
  type Tool,
} from '../core.js';
import { untag } from '../html.js';
import type { Context } from '../http.js';
const hk = 'https://data.gov.hk/sc-data/api/3/action/';
const documented = { topic: '港澳', channel: 'documented', kind: 'api' } as const;
const hkdata = {
  ...documented,
  home: 'https://data.gov.hk/en/help/ckan-api-development-guide',
  publisher: '香港政府资料一线通',
  kind: 'index',
} as const;
export const externalTools: Tool[] = [];
const key = z.string().regex(/^[a-zA-Z0-9._-]{1,140}$/);
async function ckan(c: Context, action: string, params: Record<string, string | number> = {}) {
  const res = z
    .object({ success: z.literal(true), result: z.unknown() })
    .safeParse(await c.json(query(hk + action, params)));
  if (!res.success) changed('资料一线通未返回所需元数据。请核对 ID。');
  return res.data.result;
}
const metaItem = z.object({ name: z.string(), title: z.string(), package_count: z.number().nullish() });
externalTools.push(
  define(
    {
      ...hkdata,
      name: 'cn_hk_datasets',
      title: '香港公开数据集索引',
      description: '按英文 ID 关键词检索资料一线通的数据集。返回的 ID 可用于 cn_hk_resources。',
      keywords: '香港 CKAN 天气 交通 数据集 Open Data',
      example: { q: 'weather' },
    },
    listing,
    async (c, v) => {
      const values = z.array(z.string()).safeParse(await ckan(c, 'package_list'));
      if (!values.success) changed();
      return slice(
        needRows(values.data)
          .filter((x) => match(x, v.q))
          .map((id) => ({ id, url: 'https://data.gov.hk/sc-data/dataset/' + encodeURIComponent(id) })),
        v,
        { notes: ['以 CKAN package_list 返回的 ID 为范围，中文主题可查 cn_hk_groups。'] },
      );
    },
  ),
  define(
    {
      ...hkdata,
      name: 'cn_hk_resources',
      title: '香港数据集资源与许可',
      description: '获取指定数据集的提供机构、更新频率、授权说明和资源链接。不自动下载外部文件。',
      example: { id: 'hk-hko-rss-current-weather-report' },
    },
    { id: key, ...listing },
    async (c, v) => {
      const r = z
        .object({
          title: z.string(),
          organization: z.object({ title: z.string() }).nullish(),
          license_title: z.string().nullish(),
          update_frequency: z.unknown(),
          notes: z.string().nullish(),
          resources: z.array(
            z.object({
              format: z.string().nullish(),
              name: z.string().nullish(),
              url: z.string(),
              inLanguage: z.string().nullish(),
              description: z.string().nullish(),
            }),
          ),
        })
        .safeParse(await ckan(c, 'package_show', { id: v.id }));
      if (!r.success) changed();
      const d = r.data;
      return slice(
        d.resources
          .map((x) => ({
            name: untag(x.name),
            description: untag(x.description).slice(0, 360),
            format: x.format,
            lang: x.inLanguage,
            url: /^https?:\/\//.test(x.url) ? x.url : undefined,
          }))
          .filter((x) => match(x, v.q)),
        v,
        {
          meta: {
            id: v.id,
            title: d.title,
            agency: d.organization?.title,
            notes: untag(d.notes).slice(0, 600),
            license: d.license_title,
            frequency: d.update_frequency,
          },
          notes: ['资料一线通同时收录非政府机构数据。请核对发布人和每项资源的许可。'],
        },
      );
    },
  ),
);
for (const [id, what, action] of [
  ['groups', '主题', 'group'],
  ['publishers', '提供机构', 'organization'],
]) {
  externalTools.push(
    define(
      {
        ...hkdata,
        name: 'cn_hk_' + id,
        title: '香港开放数据' + what,
        description: '按中文名或英文 ID 寻找' + what + '和数据集数量。',
        example: { limit: 8 },
      },
      listing,
      async (c, v) => {
        const r = z.array(metaItem).safeParse(await ckan(c, action + '_list', { all_fields: 'true' }));
        if (!r.success) changed();
        return slice(
          needRows(r.data).filter((x) => match(x, v.q)),
          v,
        );
      },
    ),
    define(
      {
        ...hkdata,
        name: 'cn_hk_' + action + '_datasets',
        title: '香港按' + what + '查数据集',
        description: '输入' + what + ' ID，列出官网提供的一组数据集和资源数量。',
        example: { id: action === 'group' ? 'population' : 'hk-hko' },
      },
      { id: key, ...listing },
      async (c, v) => {
        const r = metaItem
          .extend({
            packages: z.array(
              z.object({ name: z.string(), title: z.string(), num_resources: z.number().nullish() }),
            ),
          })
          .safeParse(await ckan(c, action + '_show', { id: v.id, include_datasets: 'true' }));
        if (!r.success) changed();
        return slice(
          r.data.packages
            .filter((x) => match(x, v.q))
            .map((x) => ({ id: x.name, title: x.title, resources: x.num_resources })),
          v,
          {
            meta: {
              title: r.data.title,
              reportedPackages: r.data.package_count,
              window: r.data.packages.length,
            },
            notes: [
              '该 CKAN 接口仅返回一部分数据集，page 在这批数据中分页。完整 ID 列表请查 cn_hk_datasets。',
            ],
          },
          '接口返回窗口',
        );
      },
    ),
  );
}
const record = z.record(z.string(), z.unknown());
const hko = {
  ...documented,
  publisher: '香港天文台',
  home: 'https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm',
};
const weather = 'https://data.weather.gov.hk/weatherAPI/opendata/';
const ttl = { ttl: 120000 };
for (const [id, title, type] of [
  ['forecast', '九天天气预报', 'fnd'],
  ['local', '本港地区天气预报', 'flw'],
  ['conditions', '观测站气温', 'rhrread'],
  ['rain', '过去一小时雨量', 'rain'],
  ['warnings', '天气警告摘要', 'warnsum'],
  ['warning_text', '天气警告详情', 'warningInfo'],
  ['special', '特别天气提示', 'swt'],
]) {
  externalTools.push(
    define(
      {
        ...hko,
        name: 'cn_hko_' + id,
        title: '香港 · ' + title,
        description:
          '香港天文台开放数据。' + title + '，保留发布时间和原始单位。未发布的预警可返回空列表。',
        keywords: '香港 天文台 天气 雨量 台风 气温',
        example: { limit: 10 },
      },
      listing,
      async (c, v) => {
        const url =
          weather +
          (type === 'rain' ? 'hourlyRainfall.php?lang=sc' : 'weather.php?dataType=' + type + '&lang=sc');
        const data = record.safeParse(await c.json(url, ttl));
        if (!data.success) changed();
        const d = data.data;
        const meta: Row = { published: d.updateTime ?? d.obsTime, generalSituation: d.generalSituation };
        let values: unknown = [];
        switch (type) {
          case 'fnd':
            values = d.weatherForecast;
            break;
          case 'flw':
            if (!d.forecastDesc && !d.forecastPeriod) changed();
            values = [d];
            break;
          case 'rhrread': {
            const t = record.parse(d.temperature);
            meta.published = t.recordTime;
            values = t.data;
            break;
          }
          case 'rain':
            values = d.hourlyRainfall;
            break;
          case 'warnsum':
            values = Object.entries(d).map(([k, value]) => ({ warning: k, ...record.parse(value) }));
            break;
          case 'warningInfo':
            values = d.details ?? [];
            break;
          case 'swt':
            values = d.swt ?? [];
            break;
        }
        const list = z.array(record).safeParse(values);
        if (!list.success) changed();
        return slice(
          list.data.filter((r) => match(r, v.q)),
          v,
          { meta, notes: ['警告可能已更新，空结果不能作为安全判断。'] },
        );
      },
    ),
  );
}
for (const [id, title, api] of [
  ['fx', '港元汇率与有效汇率指数', 'monthly-statistical-bulletin/er-ir/er-eeri-daily'],
  ['hibor', '港元同业拆息', 'monthly-statistical-bulletin/er-ir/hk-interbank-ir-daily'],
  ['liquidity', '银行体系流动资金每日数字', 'daily-monetary-statistics/daily-figures-interbank-liquidity'],
]) {
  externalTools.push(
    define(
      {
        ...documented,
        name: 'cn_hkma_' + id,
        title: '香港金管局 · ' + title,
        publisher: '香港金融管理局',
        home: 'https://apidocs.hkma.gov.hk/',
        description: '查询' + title + '，保留金管局原字段。page 从 1 开始，映射到接口 offset。',
        keywords: '香港 港币 利率 HIBOR 汇率 金管局',
        example: { limit: 5 },
      },
      pages,
      async (c, v) => {
        const d = z
          .object({
            header: z.object({ success: z.literal(true) }),
            result: z.object({ records: z.array(record) }),
          })
          .safeParse(
            await c.json(
              query('https://api.hkma.gov.hk/public/market-data-and-statistics/' + api, {
                pagesize: v.limit + 1,
                offset: (v.page - 1) * v.limit,
              }),
            ),
          );
        if (!d.success) changed();
        return {
          rows: d.data.result.records.slice(0, v.limit),
          pagination: { page: v.page, limit: v.limit, hasMore: d.data.result.records.length > v.limit },
          notes: ['不同表的发布时滞不同。请使用 end_of_day 或 end_of_date 等原始日期。'],
        };
      },
    ),
  );
}
for (const [id, title, table] of [
  ['population', '按性别及年龄组别的人口', '110-01001'],
  ['gdp', '本地生产总值与平减指数', '310-31001'],
  ['cpi', '消费物价指数', '510-60001'],
  ['labour', '劳动力与失业统计', '210-06101'],
]) {
  externalTools.push(
    define(
      {
        ...documented,
        name: 'cn_hk_stats_' + id,
        title: '香港统计处 · ' + title,
        publisher: '香港政府统计处',
        home: 'https://www.censtatd.gov.hk/sc/web_table.html?id=' + table,
        description:
          '读取香港统计表 ' + table + '，按原始期别、频率和系列代码筛选。保留数量单位、修订及缺值标记。',
        keywords: '香港 统计 经济 就业 人口 物价 GDP CPI',
        example: { limit: 6 },
      },
      {
        ...listing,
        frequency: z.enum(['Y', 'Q', 'M', 'H', 'M3M']).optional(),
        period: z
          .string()
          .regex(/^\d{4}(?:\d{2})?$/)
          .optional()
          .describe('按年度或 YYYYMM 前缀匹配'),
        series: term.optional().describe('对应 sv 的完整代码，例如 CUR、POP'),
      },
      async (c, v) => {
        const r = z
          .object({
            header: z.object({ title: z.string(), status: z.object({ code: z.literal(0) }) }),
            dataSet: z.array(z.looseObject({ period: z.string(), sv: z.string(), freq: z.string() })),
          })
          .safeParse(
            await c.json('https://www.censtatd.gov.hk/api/get.php?id=' + table + '&lang=sc&full_series=1'),
          );
        if (!r.success) changed();
        const all = needRows(r.data.dataSet);
        const rows = all.filter(
          (x) =>
            (!v.frequency || v.frequency === x.freq) &&
            (!v.period || x.period.startsWith(v.period)) &&
            (!v.series || x.sv === v.series) &&
            match(x, v.q),
        );
        rows.sort((a, b) => b.period.localeCompare(a.period));
        return slice(rows, v, {
          meta: {
            title: r.data.header.title,
            table,
            frequencies: [...new Set(all.map((x) => x.freq))],
            series: [...new Set(all.map((x) => x.sv))],
          },
          notes: ['原值见 figure，单位见 svDesc，数据标记见 sd_value。不同频率及系列不可直接相加。'],
        });
      },
    ),
  );
}
externalTools.push(
  define(
    {
      ...documented,
      name: 'cn_hk_mtr',
      title: '香港港铁列车到站',
      publisher: '港铁公司（香港开放数据）',
      home: 'https://data.gov.hk/sc-data/dataset/mtr-data2-nexttrain-data',
      description:
        '按港铁线路和车站代码获取港铁提供的下一班列车时刻。仅支持提供预测的线路，可能因营运情况缺失。',
      example: { line: 'TWL', station: 'CEN' },
    },
    { line: z.string().regex(/^[A-Z]{3}$/), station: z.string().regex(/^[A-Z]{3}$/) },
    async (c, v) => {
      const res = record.parse(
        await c.json(
          query('https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php', {
            line: v.line,
            sta: v.station,
            lang: 'TC',
          }),
          { ttl: 12000 },
        ),
      );
      const data = record.safeParse(res.data);
      if (!data.success) bad('无列车数据，请核对线路和站点代码或稍后再试。');
      const block = record.safeParse(data.data[v.line + '-' + v.station]);
      if (!block.success) return { rows: [], notes: ['本站目前未提供列车预测。'] };
      const rows = ['UP', 'DOWN'].flatMap((dir) =>
        z
          .array(record)
          .parse(block.data[dir] ?? [])
          .map((r) => ({ direction: dir, ...r })),
      );
      return {
        rows,
        meta: { updated: res.curr_time, delayed: res.isdelay },
        notes: ['列车预测仅供参考，以车站公布为准。'],
      };
    },
  ),
);
const wb = {
  publisher: '世界银行 WDI',
  topic: '国际对照',
  kind: 'api',
  channel: 'documented',
  home: 'https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures',
} as const;
const code = z.string().regex(/^[A-Z][A-Z0-9_.]{2,60}$/);
const indicators = {
  'NY.GDP.MKTP.CD': 'GDP（现价美元）',
  'NY.GDP.MKTP.KD.ZG': 'GDP 实际增速（%）',
  'NY.GDP.PCAP.CD': '人均 GDP（现价美元）',
  'SP.POP.TOTL': '总人口（人）',
  'SP.DYN.LE00.IN': '出生时预期寿命（年）',
  'SP.URB.TOTL.IN.ZS': '城镇人口占比（%）',
  'SP.POP.65UP.TO.ZS': '65 岁及以上人口占比（%）',
  'SL.UEM.TOTL.ZS': '失业率（ILO 模型估计，%）',
  'FP.CPI.TOTL.ZG': '通胀率（消费价格，%）',
  'NE.EXP.GNFS.CD': '货物与服务出口（现价美元）',
  'NE.IMP.GNFS.CD': '货物与服务进口（现价美元）',
  'NE.TRD.GNFS.ZS': '贸易占 GDP（%）',
  'NV.IND.MANF.ZS': '制造业增加值占 GDP（%）',
  'NV.AGR.TOTL.ZS': '农林渔业增加值占 GDP（%）',
  'NV.SRV.TOTL.ZS': '服务业增加值占 GDP（%）',
  'GB.XPD.RSDV.GD.ZS': '研发支出占 GDP（%）',
  'IT.NET.USER.ZS': '互联网使用普及率（%）',
  'EG.ELC.ACCS.ZS': '电力普及率（%）',
  'SH.XPD.CHEX.GD.ZS': '经常性卫生支出占 GDP（%）',
  'SE.XPD.TOTL.GD.ZS': '教育支出占 GDP（%）',
  'AG.LND.FRST.ZS': '森林面积占土地面积（%）',
  'AG.SRF.TOTL.K2': '地表面积（平方公里）',
};
const wbNote = '世界银行国际对照数据，非中国政府发布口径。请核对指标定义、地域范围及修订时间。';
externalTools.push(
  define(
    {
      ...wb,
      name: 'cn_wdi_catalog',
      title: '中国国际对照指标表',
      description: '查找常用世界银行指标代码与中文释义。',
      kind: 'directory',
      channel: 'local',
      example: { q: 'GDP' },
    },
    listing,
    (c, v) => {
      c.cite('https://data.worldbank.org/country/china', '2027-01-01', 'WDI 指标代码索引', 'reference');
      return slice(
        Object.entries(indicators)
          .map(([id, label]) => ({
            id,
            label,
            url: 'https://data.worldbank.org/indicator/' + id + '?locations=CN',
          }))
          .filter((x) => match(x, v.q)),
        v,
        { notes: [wbNote] },
      );
    },
  ),
  define(
    {
      ...wb,
      name: 'cn_wdi_metadata',
      title: 'WDI 指标口径与来源',
      description: '按指标编码核对世界银行给出的英文名称、定义、来源组织和单位说明。',
      example: { indicator: 'NY.GDP.MKTP.CD' },
    },
    { indicator: code },
    async (c, v) => {
      const response = await c.json(
        'https://api.worldbank.org/v2/indicator/' + v.indicator + '?format=json',
      );
      const r = z.tuple([record, z.array(record)]).safeParse(response);
      if (!r.success) bad('未识别该指标。');
      return { rows: r.data[1], notes: [wbNote] };
    },
  ),
  define(
    {
      ...wb,
      name: 'cn_wdi_series',
      title: '中国及港澳 · WDI 年度序列',
      description: '按世界银行指标代码查询 CHN、HKG、MAC 的年度数据。默认中国 GDP（现价美元）。',
      keywords: '经济 人口 研发 国际比较 World Bank GDP 贸易',
      example: { indicator: 'NY.GDP.MKTP.CD', startYear: 2015, endYear: 2025, limit: 12 },
    },
    {
      indicator: code.default('NY.GDP.MKTP.CD'),
      areas: z
        .array(z.enum(['CHN', 'HKG', 'MAC']))
        .min(1)
        .max(3)
        .default(['CHN']),
      startYear: z.int().min(1960).max(2100).default(2015),
      endYear: z.int().min(1960).max(2100).default(2025),
      ...pages,
    },
    async (c, v) => {
      if (v.startYear > v.endYear) bad('起始年不能晚于结束年。');
      const url = query(
        'https://api.worldbank.org/v2/country/' +
          [...new Set(v.areas)].join(';') +
          '/indicator/' +
          v.indicator,
        { format: 'json', date: v.startYear + ':' + v.endYear, per_page: 500 },
      );
      const r = z
        .tuple([
          record,
          z
            .array(
              z.object({
                date: z.string(),
                countryiso3code: z.string(),
                value: z.number().nullable(),
                indicator: z.object({ value: z.string(), id: z.string() }),
                unit: z.string().nullish(),
              }),
            )
            .nullable(),
        ])
        .safeParse(await c.json(url));
      if (!r.success) bad('请核对 WDI 指标代码。');
      const rows = (r.data[1] ?? []).map((x) => ({
        year: num(x.date),
        area: x.countryiso3code,
        indicator: x.indicator.id,
        label: clean(x.indicator.value),
        value: x.value,
        unit: x.unit || undefined,
      }));
      return slice(rows, v, {
        meta: { updated: r.data[0].lastupdated, code: v.indicator },
        notes: [wbNote, '缺失值保留 null。WDI 可能把单位写在英文指标名中。'],
      });
    },
  ),
);
