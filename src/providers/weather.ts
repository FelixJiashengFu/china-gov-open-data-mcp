import {
  z,
  define,
  listing,
  pageNo,
  size,
  term,
  match,
  num,
  slice,
  clean,
  needRows,
  changed,
  query,
  bad,
  required,
  flatten,
  type Tool,
  type Row,
} from '../core.js';
import type { Context } from '../http.js';
import { resolve } from '../html.js';
const base = 'https://www.nmc.cn/';
const agency = {
  publisher: '中央气象台',
  topic: '环境气象',
  kind: 'api',
  home: base + 'publish/forecast.html',
} as const;
const opt = { ttl: 180000 };
const weatherNote = '来自中央气象台公开网页数据，非保证可用的预警推送。请以当地气象台最新信息为准。';
const place = z.object({ code: z.string(), province: z.string(), city: z.string(), url: z.string() });
const stationKey = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{2,16}$/);
async function provinces(c: Context) {
  const a = z
    .array(z.object({ code: z.string().regex(/^[A-Z]{3,5}$/), name: z.string(), url: z.string() }))
    .safeParse(await c.json(base + 'rest/province'));
  if (!a.success) changed();
  return needRows(a.data);
}
async function stations(c: Context, s: string) {
  const regions = await provinces(c);
  const list = regions.filter((r) => r.code === s.toUpperCase() || r.name === s || r.name.startsWith(s));
  if (list.length !== 1) bad('省级名称或代码需唯一，请先查 cn_weather_provinces。');
  const r = z.array(place).safeParse(await c.json(base + 'rest/province/' + list[0].code));
  if (!r.success) changed();
  return needRows(r.data);
}
export function reading(x: unknown) {
  const n = num(x);
  return n === null || Math.abs(n) >= 9999 ? null : n;
}
function tidy(x: unknown): unknown {
  if (x === '9999' || x === 9999 || x === '-' || x === '999999' || x === '') return null;
  if (Array.isArray(x)) return x.map(tidy);
  if (x && typeof x === 'object')
    return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tidy(v)]));
  return x;
}
const anyRow = z.record(z.string(), z.unknown());
const day = z.object({
  weather: z.object({
    info: z.string().nullish(),
    temperature: z.union([z.string(), z.number()]).nullish(),
  }),
  wind: z.object({ direct: z.string().nullish(), power: z.string().nullish() }).nullish(),
});
const report = z.object({
  real: z.object({ station: place, publish_time: z.string(), weather: anyRow, wind: anyRow }),
  predict: z
    .object({
      publish_time: z.string(),
      detail: z.array(
        z.object({
          date: z.string(),
          day: day.nullish(),
          night: day.nullish(),
          precipitation: z.number().nullish(),
        }),
      ),
    })
    .nullish(),
  air: anyRow.nullish(),
  passedchart: z.array(anyRow).nullish(),
  tempchart: z.array(anyRow).nullish(),
  climate: z.object({ time: z.string(), month: z.array(anyRow) }).nullish(),
});
export const weatherTools: Tool[] = [
  define(
    {
      ...agency,
      name: 'cn_weather_provinces',
      title: '气象省级地区与代号',
      description: '列出中央气象台展示的省级地区代码，可用于查气象站点。',
      example: { q: '四川' },
    },
    listing,
    async (c, v) =>
      slice(
        (await provinces(c)).filter((r) => match(r, v.q)).map((r) => ({ ...r, url: resolve(r.url, base) })),
        v,
      ),
  ),
  define(
    {
      ...agency,
      name: 'cn_weather_stations',
      title: '城市与区县天气站点',
      description: '按省名或中央气象台地区代码查询站点。可用 q 筛选城市，返回站点 code。',
      example: { province: '广东', q: '深圳' },
    },
    { ...listing, province: term },
    async (c, v) =>
      slice(
        (await stations(c, v.province))
          .filter((r) => match([r.city, r.code], v.q))
          .map((r) => ({ ...r, url: resolve(r.url, base) })),
        v,
      ),
  ),
];
for (const [id, title, words] of [
  ['current', '城市气象实况', '天气 气温 降水 湿度 风向 体感温度'],
  ['forecast', '城市逐日预报', '天气 未来一周 最高温 最低温 降水'],
  ['hourly', '近期逐小时观测', '温度 降水 实况 湿度 风速 气压'],
  ['temperatures', '前后两周气温图表', '日最高 日最低 天气'],
  ['climate', '常年各月气候值', '月平均 气候 温度 降水量 常年值'],
  ['air', '城市空气质量指数', 'AQI 空气质量'],
]) {
  weatherTools.push(
    define(
      {
        ...agency,
        name: 'cn_weather_' + id,
        title,
        keywords: words,
        description: '按站点代号，或同时输入省份、城市查询' + title + '。缺测值保留为 null。',
        example: { province: '北京', city: '北京' },
      },
      {
        province: term.optional().describe('例如 四川'),
        city: term.optional().describe('例如 成都，需与省份一起给出'),
        station: stationKey.optional().describe('站点 code，与省市方式二选一'),
      },
      async (c, v) => {
        if (v.station && (v.province || v.city)) bad('station 与 province、city 请选择一种方式。');
        let code = v.station;
        if (!code) {
          if (!v.province || !v.city) bad('请同时指定 province、city，或仅指定 station。');
          const list = await stations(c, v.province);
          const name = (s: string) => flatten(s).replace(/(市|县|区)$/, '');
          const exact = list.filter((a) => a.city === v.city);
          const matches = exact.length ? exact : list.filter((a) => name(a.city) === name(v.city!));
          if (matches.length !== 1) bad('城市未匹配唯一站点，请用 cn_weather_stations 查询具体 code。');
          code = stationKey.parse(matches[0].code);
        }
        const raw = await c.json(query(base + 'rest/weather', { stationid: code }), opt);
        const a = z.object({ code: z.number(), data: z.unknown() }).safeParse(raw);
        if (!a.success) changed();
        if (!a.data.data || a.data.code !== 0) bad('没有找到站点，请重新查询 cn_weather_stations。');
        const parsed = report.safeParse(a.data.data);
        if (!parsed.success) changed('城市天气结构变化或本站暂无观测。');
        const d = parsed.data,
          real = d.real,
          w = real.weather;
        const meta: Row = {
          ...real.station,
          url: resolve(real.station.url, base),
          published: real.publish_time,
        };
        let rows: Row[] = [];
        if (id === 'current')
          rows = [
            {
              time: real.publish_time,
              temperatureC: reading(w.temperature),
              feelsLikeC: reading(w.feelst),
              humidityPct: reading(w.humidity),
              rainMm: reading(w.rain),
              pressureHPa: reading(w.airpressure),
              condition: w.info,
              windDirection: real.wind.direct,
              windLevel: real.wind.power,
              windSpeedMs: reading(real.wind.speed),
            },
          ];
        if (id === 'forecast') {
          meta.published = d.predict?.publish_time;
          rows = (d.predict?.detail ?? []).map((r) => ({
            date: r.date,
            day: r.day?.weather.info,
            dayC: reading(r.day?.weather.temperature),
            dayWind: r.day?.wind?.direct,
            dayWindLevel: r.day?.wind?.power,
            night: r.night?.weather.info,
            nightC: reading(r.night?.weather.temperature),
            nightWind: r.night?.wind?.direct,
            nightWindLevel: r.night?.wind?.power,
            precipitation: r.precipitation,
          }));
        }
        if (id === 'hourly')
          rows = (d.passedchart ?? []).map((r) => ({
            time: r.time,
            temperatureC: reading(r.temperature),
            rain1hMm: reading(r.rain1h),
            humidityPct: reading(r.humidity),
            pressureHPa: reading(r.pressure),
            windDirectionDegrees: reading(r.windDirection),
            windSpeedMs: reading(r.windSpeed),
          }));
        if (id === 'temperatures')
          rows = (d.tempchart ?? []).map((r) => ({
            date: r.time,
            phase:
              String(r.time).replaceAll('/', '-') < real.publish_time.slice(0, 10) ? '历史' : '当日及预报',
            highC: reading(r.max_temp),
            lowC: reading(r.min_temp),
          }));
        if (id === 'air') {
          const air = required(d.air ?? undefined, '该站点未提供空气质量指数。');
          meta.published = air.forecasttime;
          rows = [{ time: air.forecasttime, aqi: reading(air.aqi), level: air.text }];
        }
        if (id === 'climate') {
          delete meta.published;
          meta.baseline = d.climate?.time;
          rows = (d.climate?.month ?? []).map((r) => ({
            month: r.month,
            highC: reading(r.maxTemp),
            lowC: reading(r.minTemp),
            precipitationMm: reading(r.precipitation),
          }));
        }
        return { rows: tidy(needRows(rows, '此站未提供该类数据。')) as Row[], meta, notes: [weatherNote] };
      },
    ),
  );
}
weatherTools.push(
  define(
    {
      ...agency,
      name: 'cn_weather_warnings',
      title: '气象预警信号列表',
      home: base + 'publish/alarm.html',
      description: '读取中央气象台公布的各地信号，原样保留发布时间和详情链接。不可据此断定所在地无风险。',
      keywords: '大风 暴雨 气象 预警 寒潮 高温 台风',
      example: { limit: 15 },
    },
    { province: term.optional().describe('官方全称，如 广东省'), page: pageNo, limit: size(15, 30) },
    async (c, v) => {
      if (v.province && !(await provinces(c)).some((r) => r.name === v.province))
        bad('请输入省级全称，参见 cn_weather_provinces。');
      const raw = await c.json(
        query(base + 'rest/findAlarm', {
          pageNo: v.page,
          pageSize: v.limit,
          signaltype: '',
          signallevel: '',
          province: v.province ?? '',
        }),
        { ttl: 60000 },
      );
      const r = z
        .object({
          code: z.literal(0),
          data: z.object({
            page: z.object({
              count: z.number(),
              list: z.array(
                z.object({
                  title: z.string(),
                  url: z.string(),
                  issuetime: z.string(),
                  alertid: z.string(),
                }),
              ),
            }),
          }),
        })
        .safeParse(raw);
      if (!r.success) changed();
      const { count, list } = r.data.data.page;
      return {
        rows: list.map((x) => ({
          id: x.alertid,
          title: clean(x.title),
          issued: x.issuetime,
          url: resolve(x.url, base),
        })),
        pagination: { page: v.page, limit: v.limit, total: count, hasMore: v.page * v.limit < count },
        notes: [weatherNote, '发布时间不代表当前仍然生效。'],
      };
    },
  ),
);
