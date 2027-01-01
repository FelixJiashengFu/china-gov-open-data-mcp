import {
  z,
  define,
  num,
  slice,
  listing,
  match,
  required,
  size,
  pages,
  changed,
  type Tool,
  type Row,
} from '../core.js';
import { archiveSearch, attribution, cite, nbsHome, edu, type Bulletin } from './snapshot.js';
import { periodOf } from './statistics.js';
import { selectSources } from './indicators.js';
import type { Context } from '../http.js';

const info = { publisher: '国家统计局', kind: 'snapshot', topic: '经济产业', home: nbsHome } as const;
const stamp = (d: Bulletin) => ({ published: d.date, url: d.url });
const series = { ...pages, limit: size(12) };
const yearOf = (d: Bulletin) => d.title.match(/^(20\d\d)年/)?.[1] ?? changed('报告年份未识别。');
const through = (d: Bulletin) =>
  periodOf(d.title) || (/^\d{4}年全国/.test(d.title) ? yearOf(d) + '-12' : changed('报告月份未识别。'));
function monthly(
  c: Context,
  v: { page: number; limit: number },
  key: string,
  fn: (d: Bulletin) => Row[],
  note: string,
) {
  const docs = archiveSearch(key);
  const result = slice(
    docs.flatMap((d) => fn(d).map((r) => ({ ...r, ...stamp(d) }))),
    v,
    { notes: [note, attribution] },
  );
  selectSources(c, result.rows, docs);
  return result;
}
const levels = {
  小学: 'primary_students',
  初中: 'junior_students',
  普通高中: 'high_students',
  普通本科: 'undergraduates',
  职业本专科: 'higher_vocational',
  研究生: 'graduate_students',
} as const;
const pmi = {
  制造业其他指标: {
    table: 1,
    columns: [
      'newExportOrders',
      'imports',
      'purchases',
      'purchasePrices',
      'factoryPrices',
      'finishedStocks',
      'backlog',
      'expectations',
    ],
  },
  非制造业主要指标: {
    table: 2,
    columns: ['activity', 'orders', 'inputPrices', 'salePrices', 'employees', 'expectations'],
  },
  非制造业其他指标: { table: 3, columns: ['newExportOrders', 'backlog', 'inventory', 'delivery'] },
} as const;
const rdGroups = new Set(['采矿业', '制造业', '电力、热力、燃气及水生产和供应业']);
const endMonth = (d: Bulletin) => {
  const m = d.title.match(/^\d{4}年(前三季度|上半年|一季度)?居民收入/);
  if (!m) changed('居民收支观察期未识别。');
  return (
    yearOf(d) +
    '-' +
    (m[1] === '前三季度' ? '09' : m[1] === '上半年' ? '06' : m[1] === '一季度' ? '03' : '12')
  );
};
export const seriesTools: Tool[] = [
  define(
    {
      ...info,
      name: 'cn_pmi_components',
      title: '制造业与非制造业景气分项',
      description:
        '从每月发布提取当月经季节调整的分类指数。可选非制造业商务活动等主项、非制造业其他项和制造业扩展项。',
      keywords: '服务业 商务活动 新出口订单 进口 采购 预期 PMI 非制造业',
      example: { panel: '非制造业主要指标' },
    },
    {
      panel: z.enum(['非制造业主要指标', '非制造业其他指标', '制造业其他指标']).default('非制造业主要指标'),
      ...series,
    },
    (c, v) =>
      monthly(
        c,
        v,
        'pmi',
        (d) => {
          const spec = pmi[v.panel],
            table = d.tables[spec.table].rows,
            period = periodOf(d.title);
          const r = table.find((r) => periodOf(r[0].replace(/\s/g, '')) === period);
          if (!r || r.length !== spec.columns.length + 1) changed('未识别本期 PMI 分项表。');
          return [
            {
              period,
              panel: v.panel,
              ...Object.fromEntries(spec.columns.map((k, i) => [k, num(r[i + 1])])),
              unit: '%',
            },
          ];
        },
        '取每份发布当月值。指数临界点为 50，不能解读为业务量增幅。各组分类指标名称以原表为准。',
      ),
  ),
  define(
    {
      ...info,
      name: 'cn_investment_series',
      title: '固定资产投资累计增速',
      description: '逐月查询固定资产投资（不含农户）和分行业、分产业、按构成分类的累计同比增速。',
      keywords: '固定资产投资 民间投资 制造业 国有控股',
      example: { q: '固定资产投资', limit: 12 },
    },
    { ...listing, limit: size(12) },
    (c, v) =>
      monthly(
        c,
        v,
        'invest',
        (d) =>
          d.tables[0].rows
            .slice(1)
            .filter((r) => num(r[1]) != null && match(r[0], v.q))
            .map((r) => ({ period: through(d), indicator: r[0], cumulativeYoyPct: num(r[1]) })),
        'period 为累计期末，12 月表示全年；不含农户。分组与其中项有包含关系，不可相加。',
      ),
  ),
  define(
    {
      ...info,
      name: 'cn_property_series',
      title: '房地产开发投资与新房销售',
      description: '对照全国房地产开发投资、新建商品房销售面积及销售额的累计值与同比增速。',
      keywords: '房地产开发 新建商品房 销售额 销售面积 投资',
      example: { limit: 11 },
    },
    series,
    (c, v) =>
      monthly(
        c,
        v,
        'property',
        (d) => {
          const get = (name: string) =>
            d.tables[0].rows.find((r) => r[0] === name) ?? changed('房地产统计指标或单位有变化。');
          const inv = get('房地产开发投资（亿元）'),
            area = get('新建商品房销售面积（万平方米）'),
            sales = get('新建商品房销售额（亿元）');
          return [
            {
              period: through(d),
              investment100m: num(inv[1]),
              investmentYoyPct: num(inv[2]),
              salesArea10k: num(area[1]),
              areaYoyPct: num(area[2]),
              sales100m: num(sales[1]),
              salesYoyPct: num(sales[2]),
            },
          ];
        },
        'period 为年初至报告期末，金额单位为亿元，销售面积单位为万平方米。不可将累计值当作单月值。',
      ),
  ),
  define(
    {
      ...info,
      name: 'cn_capacity_series',
      title: '分行业季度产能利用率',
      description: '按季度查看全国规模以上工业分行业产能利用率、同比增减百分点及单列的年内累计栏。',
      keywords: '开工率 采矿业 制造业 工业 季度 产能利用率',
      example: { q: '汽车制造业' },
    },
    listing,
    (c, v) =>
      monthly(
        c,
        v,
        'capacity',
        (d) => {
          const table = d.tables[0].rows;
          const quarter = ['一季度', '二季度', '三季度', '四季度'].indexOf(table[0][1]) + 1;
          if (!quarter) changed('季度列未识别。');
          return table
            .slice(2)
            .filter((r) => num(r[1]) != null && match(r[0], v.q))
            .map((r) => ({
              period: yearOf(d) + '-Q' + quarter,
              industry: r[0],
              capacityPct: num(r[1]),
              changePp: num(r[2]),
              cumulativePct: num(r[3]),
              cumulativeChangePp: num(r[4]),
            }));
        },
        '产能利用率以 % 表示，同比增减以百分点表示。一季度表未单列累计数，该栏保持空白。',
      ),
  ),
  define(
    {
      ...info,
      name: 'cn_income_series',
      title: '居民累计收支与名义、实际增速',
      topic: '民生保障',
      description: '从居民收支季报与年报分列人均可支配收入、收入中位数、人均消费支出及公布的同比增速。',
      keywords: '居民消费 可支配收入 实际增速 中位数 季度',
      example: { limit: 4 },
    },
    pages,
    (c, v) =>
      monthly(
        c,
        v,
        'income',
        (d) => {
          const pair = (suffix: string) => {
            const r =
              d.tables[0].rows.find((r) => r[0].endsWith(suffix)) ?? changed('居民收支指标未识别。');
            const parts = r[2].normalize('NFKC').match(/^([-+.\d]+)(?:\(([-+.\d]+)\))?$/);
            if (!parts) changed('居民收支增速格式有变化。');
            return [num(r[1]), num(parts[1]), num(parts[2])];
          };
          const [income, incomeYoyPct, incomeRealPct] = pair('全国居民人均可支配收入');
          const [medianIncome, medianYoyPct] = pair('全国居民人均可支配收入中位数');
          const [spending, spendingYoyPct, spendingRealPct] = pair('全国居民人均消费支出');
          return [
            {
              period: endMonth(d),
              income,
              incomeYoyPct,
              incomeRealPct,
              medianIncome,
              medianYoyPct,
              spending,
              spendingYoyPct,
              spendingRealPct,
              unit: '元',
            },
          ];
        },
        '各期均为年初至所列月末的累计数。原表括号内为扣除价格因素的实际增速，其余增速为名义同比。',
      ),
  ),
  define(
    {
      ...info,
      name: 'cn_rd_industry',
      title: '分行业工业企业研发投入',
      topic: '科教创新',
      description: '查看 2025 年规模以上工业企业各行业研发经费和投入强度。可分开查门类与行业大类。',
      keywords: 'R&D 科研经费 工业 医药 化学 制造业 研发',
      example: { scope: '行业大类', order: 'intensityPct' },
    },
    {
      ...listing,
      scope: z.enum(['行业大类', '门类']).default('行业大类'),
      order: z.enum(['spending100m', 'intensityPct', 'official']).default('spending100m'),
    },
    (c, v) => {
      const d = archiveSearch('rd')[0];
      cite(c, d);
      const table = d.tables[1].rows;
      const rows = table
        .slice(2)
        .filter((r) => rdGroups.has(r[0]) === (v.scope === '门类') && match(r[0], v.q))
        .map((r) => ({
          industry: r[0],
          year: 2025,
          spending100m: num(r[1]),
          intensityPct: num(r[2]),
        }));
      const order = v.order;
      if (order !== 'official') rows.sort((a, b) => (b[order] ?? -Infinity) - (a[order] ?? -Infinity));
      return slice(rows, v, {
        meta: { total: { spending100m: num(table[1][1]), intensityPct: num(table[1][2]) } },
        notes: [
          '仅含规模以上工业企业，研发投入强度按原行业表列示，不与地区研发经费占 GDP 比重混用。门类与行业大类不可重复汇总。',
          attribution,
        ],
      });
    },
  ),
  define(
    {
      ...info,
      name: 'cn_wage_compare',
      title: '城镇单位年平均工资对照',
      topic: '民生保障',
      description: '按行业或区域对照 2024、2025 年城镇私营或非私营单位就业人员年平均工资和名义增速。',
      keywords: '工资 收入 就业 私营 非私营 地区 薪资',
      example: { scope: '行业', sector: '非私营', limit: 20 },
    },
    {
      ...listing,
      scope: z.enum(['行业', '区域']).default('行业'),
      sector: z.enum(['非私营', '私营']).default('非私营'),
    },
    (c, v) => {
      const d = archiveSearch('wage')[0];
      cite(c, d);
      const table = d.tables[(v.sector === '私营' ? 3 : 0) + (v.scope === '行业' ? 1 : 0)].rows;
      if (!table[1][1].includes('2025') || !table[1][2].includes('2024')) changed('工资年份列未识别。');
      const rows = table
        .slice(3)
        .filter((r) => match(r[0], v.q))
        .map((r) => ({
          name: r[0],
          sector: v.sector,
          wage2025: num(r[1]),
          wage2024: num(r[2]),
          nominalYoyPct: num(r[3]),
          unit: '元',
        }));
      return slice(rows, v, {
        meta: {
          total: {
            wage2025: num(table[2][1]),
            wage2024: num(table[2][2]),
            nominalYoyPct: num(table[2][3]),
          },
        },
        notes: [
          '年平均工资按原表就业人员范围列示，不等于月薪或个人到手收入。合计单列在 meta.total。',
          attribution,
        ],
      });
    },
  ),
  define(
    {
      ...info,
      name: 'cn_innovation_series',
      title: '中国创新指数及分项序列',
      topic: '科教创新',
      description: '查询创新环境、投入、产出、成效及各分项的指数值。表列 2015 基年和 2022–2025 年。',
      keywords: '科技 创新指数 技术市场 专利 研发 论文',
      example: { q: '中国创新指数' },
    },
    listing,
    (c, v) => {
      const d = archiveSearch('innovation')[0];
      cite(c, d);
      const mat = d.tables[0].rows;
      const years = mat[1].slice(1).map((x) => num(x.replace('年', '')));
      const rows = mat
        .slice(2)
        .filter((r) => match(r[0], v.q))
        .flatMap((r) =>
          years.map((year, i) => ({ year, indicator: r[0], value: num(r[i + 1]), unit: '指数点' })),
        );
      return slice(rows, v, {
        notes: [
          '2015 年为 100。原表未列出 2016–2021 年，不能视为连续五年或将指数点读成增长率。',
          attribution,
        ],
      });
    },
  ),
  define(
    {
      name: 'cn_students_by_region',
      title: '分省分学段在校生、招生与毕业生',
      topic: '科教创新',
      publisher: '教育部',
      kind: 'snapshot',
      home: 'https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/',
      description: '按省份检索 2024 年六个学段的在校生、其中女生、招生和毕（结）业生人数，可按指标排序。',
      keywords: '教育统计 学生数 女生 研究生 本科 小学 高中 职业 大学',
      example: { level: '研究生', order: 'enrolled' },
    },
    {
      ...listing,
      level: z.enum(Object.keys(levels) as (keyof typeof levels)[]).default('研究生'),
      order: z.enum(['enrolled', 'female', 'entrants', 'graduates', 'official']).default('enrolled'),
    },
    (c, v) => {
      const d = required(
        edu.find((d) => d.tool === 'cn_edu_province_' + levels[v.level]),
        '未收录该学段。',
      );
      cite(c, d);
      const mat = d.tables[0].rows;
      const col = (prefix: string) => {
        const i = mat[2].findIndex((x) => x.startsWith(prefix));
        if (i < 0) changed('学段表头与预期不符。');
        return i;
      };
      const enrolled = col('在校生数'),
        entrants = col('招生数'),
        graduates = col('毕');
      if (!mat[3][enrolled + 1].includes('女') || !mat[4][0].includes('总计'))
        changed('学生表分列未识别。');
      const counts = (r: string[]) => ({
        enrolled: num(r[enrolled]),
        female: num(r[enrolled + 1]),
        entrants: num(r[entrants]),
        graduates: num(r[graduates]),
      });
      const rows = mat
        .slice(5)
        .filter((r) => match(r[0], v.q))
        .map((r) => ({
          region: r[0].split(' ')[0],
          year: 2024,
          level: v.level,
          ...counts(r),
          unit: '人',
        }));
      const order = v.order;
      if (order !== 'official') rows.sort((a, b) => (b[order] ?? -Infinity) - (a[order] ?? -Infinity));
      return slice(rows, v, {
        meta: { national: counts(mat[4]), table: d.title },
        notes: [
          '教育部 2024 年分地区原表。女生是全部在校生的子集，高等教育毕业列含结业生。全国总计另列。采集时来源站曾转至 HTTP，请核对原表与注释。',
        ],
      });
    },
  ),
];
