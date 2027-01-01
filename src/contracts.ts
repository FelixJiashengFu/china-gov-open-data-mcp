// Generated from the validated registry by scripts/contracts.mjs.
export interface Inputs {
  /** 同旬生产资料涨跌排行 */
  cn_material_movers: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    direction?: '涨幅' | '跌幅' | '波动';
  };
  /** 70 城房价涨平跌城市数 */
  cn_housing_counts: { period?: string; basis?: '环比' | '同比'; includeCities?: boolean };
  /** 分省粮棉产量、播种面积与单产 */
  cn_crop_by_region: {
    q?: string;
    page?: number;
    limit?: number;
    crop?: '粮食' | '棉花' | '早稻' | '夏粮';
    order?: 'output10kt' | 'areaKha' | 'yieldKgHa' | 'official';
  };
  /** 省级研发经费与投入强度 */
  cn_rd_by_region: {
    q?: string;
    page?: number;
    limit?: number;
    order?: 'intensityPct' | 'spending100m' | 'official';
  };
  /** 月度宏观指标对照 */
  cn_macro_panel: { q?: string; page?: number; limit?: number };
  /** 多品种价格走势对比 */
  cn_material_compare: { products: Array<string>; periods?: number; end?: string };
  /** 生产资料区间高低价与变动 */
  cn_material_range: { q?: string; page?: number; limit?: number; periods?: number; end?: string };
  /** 生产资料涨跌品种数趋势 */
  cn_material_breadth: { q?: string; periods?: number; end?: string };
  /** 多城住宅价格指数对比 */
  cn_house_compare: {
    cities: Array<
      | '北京'
      | '唐山'
      | '天津'
      | '秦皇岛'
      | '石家庄'
      | '包头'
      | '太原'
      | '丹东'
      | '呼和浩特'
      | '锦州'
      | '沈阳'
      | '吉林'
      | '大连'
      | '牡丹江'
      | '长春'
      | '无锡'
      | '哈尔滨'
      | '徐州'
      | '上海'
      | '扬州'
      | '南京'
      | '温州'
      | '杭州'
      | '金华'
      | '宁波'
      | '蚌埠'
      | '合肥'
      | '安庆'
      | '福州'
      | '泉州'
      | '厦门'
      | '九江'
      | '南昌'
      | '赣州'
      | '济南'
      | '烟台'
      | '青岛'
      | '济宁'
      | '郑州'
      | '洛阳'
      | '武汉'
      | '平顶山'
      | '长沙'
      | '宜昌'
      | '广州'
      | '襄阳'
      | '深圳'
      | '岳阳'
      | '南宁'
      | '常德'
      | '海口'
      | '韶关'
      | '重庆'
      | '湛江'
      | '成都'
      | '惠州'
      | '贵阳'
      | '桂林'
      | '昆明'
      | '北海'
      | '西安'
      | '三亚'
      | '兰州'
      | '泸州'
      | '西宁'
      | '南充'
      | '银川'
      | '遵义'
      | '乌鲁木齐'
      | '大理'
    >;
    market?: '新房' | '二手房';
    periods?: number;
    end?: string;
  };
  /** 70 城房价涨跌分布趋势 */
  cn_housing_breadth: {
    market?: '新房' | '二手房';
    periods?: number;
    end?: string;
    basis?: '环比' | '同比';
  };
  /** CPI 与 PPI 涨幅差 */
  cn_price_spread: { page?: number; limit?: number; basis?: '同比' | '环比' };
  /** 三次产业增加值与 GDP 占比 */
  cn_gdp_structure: { startYear?: number; endYear?: number };
  /** 居民人均收支与消费占比 */
  cn_household_balance: { startYear?: number; endYear?: number };
  /** 分行业营收利润率与成本率 */
  cn_industry_margins: {
    q?: string;
    page?: number;
    limit?: number;
    period?: string;
    order?: 'marginPct' | 'costPct' | 'revenue' | 'profit' | 'official';
  };
  /** 分省平均受教育年限变化 */
  cn_schooling_change: {
    q?: string;
    page?: number;
    limit?: number;
    order?: 'gainYears' | 'schoolYears' | 'schoolYears2010' | 'official';
  };
  /** 分省研发经费份额与强度差 */
  cn_rd_share: {
    q?: string;
    page?: number;
    limit?: number;
    order?: 'nationalSharePct' | 'intensityGapPp' | 'official';
  };
  /** 制造业与非制造业景气分项 */
  cn_pmi_components: {
    panel?: '非制造业主要指标' | '非制造业其他指标' | '制造业其他指标';
    page?: number;
    limit?: number;
  };
  /** 固定资产投资累计增速 */
  cn_investment_series: { q?: string; page?: number; limit?: number };
  /** 房地产开发投资与新房销售 */
  cn_property_series: { page?: number; limit?: number };
  /** 分行业季度产能利用率 */
  cn_capacity_series: { q?: string; page?: number; limit?: number };
  /** 居民累计收支与名义、实际增速 */
  cn_income_series: { page?: number; limit?: number };
  /** 分行业工业企业研发投入 */
  cn_rd_industry: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '行业大类' | '门类';
    order?: 'spending100m' | 'intensityPct' | 'official';
  };
  /** 城镇单位年平均工资对照 */
  cn_wage_compare: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '行业' | '区域';
    sector?: '非私营' | '私营';
  };
  /** 中国创新指数及分项序列 */
  cn_innovation_series: { q?: string; page?: number; limit?: number };
  /** 分省分学段在校生、招生与毕业生 */
  cn_students_by_region: {
    q?: string;
    page?: number;
    limit?: number;
    level?: '小学' | '初中' | '普通高中' | '普通本科' | '职业本专科' | '研究生';
    order?: 'enrolled' | 'female' | 'entrants' | 'graduates' | 'official';
  };
  /** 近期数据 · 生产资料市场价格 */
  cn_latest_materials: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 采购经理指数 */
  cn_latest_pmi: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 居民消费价格 */
  cn_latest_cpi: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 工业生产者价格 */
  cn_latest_ppi: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 70 城商品住宅价格 */
  cn_latest_house: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 消费品零售 */
  cn_latest_retail: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 工业增加值及主要产品 */
  cn_latest_industry: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 固定资产投资 */
  cn_latest_invest: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 房地产开发与销售 */
  cn_latest_property: { q?: string; page?: number; limit?: number; table?: number };
  /** 近期数据 · 工业企业利润 */
  cn_latest_profit: { q?: string; page?: number; limit?: number; table?: number };
  /** 中国统计年鉴目录 */
  cn_yearbook: { q?: string; page?: number; limit?: number; year?: number };
  /** 中国人口普查年鉴 2020目录 */
  cn_census_yearbook: { q?: string; page?: number; limit?: number };
  /** 重要生产资料旬度价格 */
  cn_material_prices: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 居民消费价格涨跌幅序列 */
  cn_cpi_series: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 工业生产者价格涨跌幅序列 */
  cn_ppi_series: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 70 城新房与二手房指数序列 */
  cn_house_price_series: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    market?: '新房' | '二手房' | '全部';
  };
  /** 制造业 PMI 及五个分项 */
  cn_pmi_series: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 工业增加值与主要产品月报序列 */
  cn_industry_series: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 社会消费品零售月报序列 */
  cn_retail_series: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 工业分行业收入、成本与利润 */
  cn_industrial_profit_series: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 农产品批发价格指数 */
  cn_agri_indexes: { q?: string; page?: number; limit?: number };
  /** 主要农产品批发均价 */
  cn_agri_wholesale: { q?: string; page?: number; limit?: number; offset?: number };
  /** 国务院文件检索 */
  cn_policy_state_council: { q: string; page?: number; limit?: number };
  /** 部门文件检索 */
  cn_policy_ministries: { q: string; page?: number; limit?: number };
  /** 政策解读检索 */
  cn_policy_interpretations: { q: string; page?: number; limit?: number };
  /** 国务院公报检索 */
  cn_policy_gazette: { q: string; page?: number; limit?: number };
  /** 中央文件检索 */
  cn_policy_central: { q: string; page?: number; limit?: number };
  /** 中国政府网 · 最新政策 */
  cn_gov_policies: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 中国政府网 · 要闻列表 */
  cn_gov_news: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 政府采购公告搜索 */
  cn_procurement_search: {
    q: string;
    buyer?: string;
    type?:
      | '所有类型'
      | '公开招标'
      | '询价公告'
      | '竞争性谈判'
      | '单一来源'
      | '资格预审'
      | '邀请公告'
      | '中标公告'
      | '更正公告'
      | '其他公告'
      | '竞争性磋商'
      | '成交公告'
      | '终止公告';
    scope?: '全部' | '中央' | '地方';
    category?: '全部' | '货物' | '工程' | '服务';
    from?: string;
    to?: string;
    page?: number;
  };
  /** 政府采购 · 综合公告 */
  cn_procurement_all: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 公开招标 */
  cn_procurement_gkzb: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 中标公告 */
  cn_procurement_zbgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 成交公告 */
  cn_procurement_cjgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 更正公告 */
  cn_procurement_gzgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 竞争性磋商 */
  cn_procurement_jzxcs: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 询价公告 */
  cn_procurement_xjgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 竞争性谈判 */
  cn_procurement_jzxtpgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 单一来源 */
  cn_procurement_dylygg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 其他公告 */
  cn_procurement_qtgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府采购 · 终止公告 */
  cn_procurement_fblbgg: {
    q?: string;
    page?: number;
    limit?: number;
    scope?: '中央' | '地方';
    sourcePage?: number;
  };
  /** 政府原文与附件 */
  cn_document_read: { url: string; q?: string; page?: number; limit?: number };
  /** 读取公告内的 HTML 表格 */
  cn_document_table: { url: string; q?: string; page?: number; limit?: number; table?: number };
  /** 国家行政法规检索 */
  cn_regulation_search: {
    q?: string;
    field?: 'title' | 'content' | 'number';
    from?: string;
    to?: string;
    page?: number;
  };
  /** 行政法规条文与历史沿革 */
  cn_regulation_read: { q?: string; page?: number; limit?: number; id: number };
  /** 国家标准号与名称检索 */
  cn_standard_search: { q: string; page?: number; limit?: 10 | 25 | 50 };
  /** 国家标准分类与归口信息 */
  cn_standard_detail: { id: string };
  /** 央行年度统计目录 */
  cn_pbc_catalog: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 官方储备资产 */
  cn_pbc_reserves: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 货币当局资产负债表 */
  cn_pbc_central_balance: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 存款性公司概览 */
  cn_pbc_depository_survey: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 其他存款性公司资产负债表 */
  cn_pbc_other_depository: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 货币供应量 */
  cn_pbc_money: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 汇率报表 */
  cn_pbc_exchange: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 境外机构和个人持有境内人民币金融资产情况 */
  cn_pbc_overseas_holdings: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 社会融资规模增量统计表 */
  cn_pbc_financing_flow: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 社会融资规模存量统计表 */
  cn_pbc_financing_stock: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 地区社会融资规模增量统计表 */
  cn_pbc_financing_province: { q?: string; page?: number; limit?: number; year?: number; quarter?: number };
  /** 央行 · 金融业机构资产负债统计 */
  cn_pbc_institution_balance: {
    q?: string;
    page?: number;
    limit?: number;
    year?: number;
    quarter?: number;
  };
  /** 央行 · 金融机构本外币信贷收支表 */
  cn_pbc_credit_all: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 存款类金融机构本外币信贷收支表 */
  cn_pbc_deposit_credit: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 金融机构外汇信贷收支表 */
  cn_pbc_credit_fx: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 存款类金融机构外汇信贷收支表 */
  cn_pbc_deposit_credit_fx: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 金融机构人民币信贷收支表 */
  cn_pbc_credit_cny: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 存款类金融机构人民币信贷收支表 */
  cn_pbc_deposit_credit_cny: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 中资全国性大型银行人民币信贷收支表 */
  cn_pbc_large_banks: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 中资全国性四家大型银行人民币信贷收支表 */
  cn_pbc_four_banks: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 中资全国性中小型银行人民币信贷收支表 */
  cn_pbc_small_banks: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 股票市场统计表 */
  cn_pbc_stocks: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 国内各类债券统计表 */
  cn_pbc_bonds: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 中债国债收益统计表 */
  cn_pbc_treasury: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 全国银行间同业拆借交易统计表 */
  cn_pbc_interbank: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 全国银行间质押式回购交易统计表 */
  cn_pbc_repo: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · Shibor统计表 */
  cn_pbc_shibor: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行 · 企业商品价格指数 */
  cn_pbc_cgpi: { q?: string; page?: number; limit?: number; year?: number };
  /** 央行月度数值序列 */
  cn_pbc_series: {
    q?: string;
    page?: number;
    limit?: number;
    series?:
      | 'money'
      | 'exchange'
      | 'shibor'
      | 'treasury'
      | 'cgpi'
      | 'financing_flow'
      | 'financing_stock'
      | 'central_balance'
      | 'credit_cny'
      | 'reserves';
    year?: number;
    month?: number;
  };
  /** 中债 · 国债收益率曲线 */
  cn_yield_sovereign: { from?: string; to?: string; q?: string; page?: number; limit?: number };
  /** 中债 · 商业银行普通债 AAA收益率曲线 */
  cn_yield_bank: { from?: string; to?: string; q?: string; page?: number; limit?: number };
  /** 中债 · 中短期票据 AAA收益率曲线 */
  cn_yield_notes: { from?: string; to?: string; q?: string; page?: number; limit?: number };
  /** 财政收支 · 预算与分税种数值 */
  cn_mof_budget: { q?: string; page?: number; limit?: number; offset?: number };
  /** 外汇局 · 国际收支平衡表 */
  cn_safe_balance: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 中国国际投资头寸表 */
  cn_safe_position: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 货物和服务贸易 */
  cn_safe_trade: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 中国对外证券投资资产 */
  cn_safe_portfolio: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 中国银行业对外金融资产和负债 */
  cn_safe_banks: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 银行结售汇 */
  cn_safe_settlement: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 银行代客涉外收付款 */
  cn_safe_receipts: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 金融机构直接投资 */
  cn_safe_investment: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 官方储备资产 */
  cn_safe_reserves: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 各种货币对美元折算率 */
  cn_safe_conversion: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 中国外汇市场交易概况 */
  cn_safe_forex: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 全口径外债情况 */
  cn_safe_debt: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 外汇局 · 往年人民币汇率中间价 */
  cn_safe_parity_history: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
    attachment?: number;
  };
  /** 人民币汇率中间价 */
  cn_safe_parity: { from?: string; to?: string; page?: number; limit?: number; currency?: string };
  /** 交通 · 公路水路运输量 */
  cn_mot_volumes: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
  };
  /** 交通 · 港口货物、集装箱吞吐量 */
  cn_mot_ports: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
  };
  /** 交通 · 公路水路交通固定资产投资 */
  cn_mot_investment: {
    q?: string;
    page?: number;
    limit?: number;
    sheet?: number;
    column?: number;
    width?: number;
    offset?: number;
  };
  /** 邮政快递月度指标 */
  cn_post_monthly: { q?: string; page?: number; limit?: number; offset?: number };
  /** 气象省级地区与代号 */
  cn_weather_provinces: { q?: string; page?: number; limit?: number };
  /** 城市与区县天气站点 */
  cn_weather_stations: { q?: string; page?: number; limit?: number; province: string };
  /** 城市气象实况 */
  cn_weather_current: { province?: string; city?: string; station?: string };
  /** 城市逐日预报 */
  cn_weather_forecast: { province?: string; city?: string; station?: string };
  /** 近期逐小时观测 */
  cn_weather_hourly: { province?: string; city?: string; station?: string };
  /** 前后两周气温图表 */
  cn_weather_temperatures: { province?: string; city?: string; station?: string };
  /** 常年各月气候值 */
  cn_weather_climate: { province?: string; city?: string; station?: string };
  /** 城市空气质量指数 */
  cn_weather_air: { province?: string; city?: string; station?: string };
  /** 气象预警信号列表 */
  cn_weather_warnings: { province?: string; page?: number; limit?: number };
  /** 数据发布 */
  cn_nbs_releases: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 英文统计发布 */
  cn_nbs_english: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 全国人口普查公报 */
  cn_nbs_census_reports: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 经济普查公报 */
  cn_nbs_economic_census: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 农业普查公报 */
  cn_nbs_agricultural_census: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 专项统计公报 */
  cn_nbs_special_bulletins: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 财政收支与融资 */
  cn_mof_releases: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 地方政府债券与余额 */
  cn_mof_local_debt: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 财政政策发布 */
  cn_mof_policy: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 财政新闻 */
  cn_mof_news: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 人民银行新闻 */
  cn_pbc_news: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 外汇要闻 */
  cn_safe_news: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 发展改革委令 */
  cn_ndrc_orders: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 发改委公告 */
  cn_ndrc_announcements: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 发改委通知 */
  cn_ndrc_notices: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 发展规划文本 */
  cn_ndrc_plans: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 原材料产业运行存档 */
  cn_ndrc_materials: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 农产品监测预警 */
  cn_moa_prices: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 公路水路运输量 */
  cn_mot_road_water: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 交通运输行业公报 */
  cn_mot_reports: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 交通运输公开数据 */
  cn_mot_public: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 邮政行业统计 */
  cn_spb_post: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 能源与电力发布 */
  cn_nea_power: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 城市空气质量月报 */
  cn_mee_air: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 全国空气质量状况 */
  cn_mee_air_national: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 地表水水质月报 */
  cn_mee_water: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 中国生态环境状况公报 */
  cn_mee_environment: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 生态环境标准文本 */
  cn_mee_standards: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 空气质量报告附件 */
  cn_cnemc_reports: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 灾害和安全生产统计 */
  cn_mem_disasters: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 应急管理动态 */
  cn_mem_news: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 气象新闻 */
  cn_cma_news: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 林草局公开动态 */
  cn_forestry_updates: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 专利执法统计 */
  cn_cnipa_enforcement: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 科技部工作 */
  cn_most_work: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 科技通知公告 */
  cn_most_notices: {
    q?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
    sourcePage?: number;
  };
  /** 医保统计数据 */
  cn_nhsa_insurance: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 体育场地与调查 */
  cn_sport_surveys: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 审计公告与解读 */
  cn_audit_notices: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 证监会新闻发布会 */
  cn_csrc_briefings: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 证监会要闻与政策 */
  cn_csrc_updates: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 矿山安全要闻 */
  cn_mine_updates: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 澳门政府新闻 */
  cn_macau_news: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 北京 · 年度统计公报 */
  cn_beijing_annual: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 北京 · 最新发布 */
  cn_beijing_latest: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 辽宁 · 月度数据 */
  cn_liaoning_monthly: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 上海 · 月度数据 */
  cn_shanghai_monthly: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 上海 · 统计分析 */
  cn_shanghai_analysis: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 上海 · 统计公报 */
  cn_shanghai_reports: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 福建 · 统计信息 */
  cn_fujian_info: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 福建 · 统计公报 */
  cn_fujian_reports: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 湖北 · 数据解读 */
  cn_hubei_analysis: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 广东 · 统计快讯 */
  cn_guangdong_news: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 广东 · 统计分析 */
  cn_guangdong_analysis: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 广东 · 统计公报 */
  cn_guangdong_reports: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 宁夏 · 统计信息 */
  cn_ningxia_info: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 宁夏 · 统计公报 */
  cn_ningxia_reports: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 新疆 · 统计分析 */
  cn_xinjiang_analysis: { q?: string; page?: number; limit?: number; from?: string; to?: string };
  /** 31 省区市统计机构与数据能力 */
  cn_region_directory: { q?: string };
  /** 深圳开放数据集动态 */
  cn_shenzhen_datasets: { q?: string; page?: number; limit?: number };
  /** 香港公开数据集索引 */
  cn_hk_datasets: { q?: string; page?: number; limit?: number };
  /** 香港数据集资源与许可 */
  cn_hk_resources: { id: string; q?: string; page?: number; limit?: number };
  /** 香港开放数据主题 */
  cn_hk_groups: { q?: string; page?: number; limit?: number };
  /** 香港按主题查数据集 */
  cn_hk_group_datasets: { id: string; q?: string; page?: number; limit?: number };
  /** 香港开放数据提供机构 */
  cn_hk_publishers: { q?: string; page?: number; limit?: number };
  /** 香港按提供机构查数据集 */
  cn_hk_organization_datasets: { id: string; q?: string; page?: number; limit?: number };
  /** 香港 · 九天天气预报 */
  cn_hko_forecast: { q?: string; page?: number; limit?: number };
  /** 香港 · 本港地区天气预报 */
  cn_hko_local: { q?: string; page?: number; limit?: number };
  /** 香港 · 观测站气温 */
  cn_hko_conditions: { q?: string; page?: number; limit?: number };
  /** 香港 · 过去一小时雨量 */
  cn_hko_rain: { q?: string; page?: number; limit?: number };
  /** 香港 · 天气警告摘要 */
  cn_hko_warnings: { q?: string; page?: number; limit?: number };
  /** 香港 · 天气警告详情 */
  cn_hko_warning_text: { q?: string; page?: number; limit?: number };
  /** 香港 · 特别天气提示 */
  cn_hko_special: { q?: string; page?: number; limit?: number };
  /** 香港金管局 · 港元汇率与有效汇率指数 */
  cn_hkma_fx: { page?: number; limit?: number };
  /** 香港金管局 · 港元同业拆息 */
  cn_hkma_hibor: { page?: number; limit?: number };
  /** 香港金管局 · 银行体系流动资金每日数字 */
  cn_hkma_liquidity: { page?: number; limit?: number };
  /** 香港统计处 · 按性别及年龄组别的人口 */
  cn_hk_stats_population: {
    q?: string;
    page?: number;
    limit?: number;
    frequency?: 'Y' | 'Q' | 'M' | 'H' | 'M3M';
    period?: string;
    series?: string;
  };
  /** 香港统计处 · 本地生产总值与平减指数 */
  cn_hk_stats_gdp: {
    q?: string;
    page?: number;
    limit?: number;
    frequency?: 'Y' | 'Q' | 'M' | 'H' | 'M3M';
    period?: string;
    series?: string;
  };
  /** 香港统计处 · 消费物价指数 */
  cn_hk_stats_cpi: {
    q?: string;
    page?: number;
    limit?: number;
    frequency?: 'Y' | 'Q' | 'M' | 'H' | 'M3M';
    period?: string;
    series?: string;
  };
  /** 香港统计处 · 劳动力与失业统计 */
  cn_hk_stats_labour: {
    q?: string;
    page?: number;
    limit?: number;
    frequency?: 'Y' | 'Q' | 'M' | 'H' | 'M3M';
    period?: string;
    series?: string;
  };
  /** 香港港铁列车到站 */
  cn_hk_mtr: { line: string; station: string };
  /** 中国国际对照指标表 */
  cn_wdi_catalog: { q?: string; page?: number; limit?: number };
  /** WDI 指标口径与来源 */
  cn_wdi_metadata: { indicator: string };
  /** 中国及港澳 · WDI 年度序列 */
  cn_wdi_series: {
    indicator?: string;
    areas?: Array<'CHN' | 'HKG' | 'MAC'>;
    startYear?: number;
    endYear?: number;
    page?: number;
    limit?: number;
  };
  /** 查找随附统计表 */
  cn_table_catalog: {
    q?: string;
    page?: number;
    limit?: number;
    source?: '全部' | '国家统计局' | '教育部';
    id?: string;
    topic?: string;
  };
  /** 按编号读取随附统计表 */
  cn_stat_table: { q?: string; page?: number; limit?: number; id: string; table?: number };
  /** 跨表查找指标原始行 */
  cn_stat_find_rows: { page?: number; limit?: number; q: string; title?: string; topic?: string };
  /** 教育 · 分地区 · 学前教育基本情况 */
  cn_edu_province_preschool: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 幼儿园教职工数 */
  cn_edu_province_preschool_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 学前教育专任教师分学历、分专业技术职务情况 */
  cn_edu_province_preschool_qualifications: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 幼儿园校舍情况 */
  cn_edu_province_preschool_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 幼儿园资产情况 */
  cn_edu_province_preschool_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 小学校数、教学点数及班数 */
  cn_edu_province_primary_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 小学教育学生数 */
  cn_edu_province_primary_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 小学教职工数 */
  cn_edu_province_primary_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 小学教育专任教师分学历、分专业技术职务情况 */
  cn_edu_province_primary_teachers: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 小学学校校舍情况 */
  cn_edu_province_primary_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 小学学校资产情况 */
  cn_edu_province_primary_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 初中校数、班数 */
  cn_edu_province_junior_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 初中教育学生数 */
  cn_edu_province_junior_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 初中教育专任教师分学历、分专业技术职务情况 */
  cn_edu_province_junior_teachers: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 初中学校校舍情况 */
  cn_edu_province_junior_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 初中学校资产情况 */
  cn_edu_province_junior_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 特殊教育基本情况 */
  cn_edu_province_special: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 特殊教育学校教职工数 */
  cn_edu_province_special_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 特殊教育专任教师分学历、分专业技术职务情况 */
  cn_edu_province_special_qualifications: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 特殊教育学校校舍情况 */
  cn_edu_province_special_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 特殊教育学校资产情况 */
  cn_edu_province_special_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 普通高中校数、班数 */
  cn_edu_province_high_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 普通高中教育学生数 */
  cn_edu_province_high_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中学学校教职工数(初级中学、九年一贯制学校、职业初中、完全中学、高级中学、十二年一贯制学校) */
  cn_edu_province_secondary_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 普通高中教育专任教师分学历、分专业技术职务情况 */
  cn_edu_province_high_teachers: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 普通高中学校校舍情况 */
  cn_edu_province_high_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 普通高中学校资产情况 */
  cn_edu_province_high_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）数 */
  cn_edu_province_vocational_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）学生数 */
  cn_edu_province_vocational_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）教职工数 */
  cn_edu_province_vocational_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）专任教师专业技术职务、学历（位）情况 */
  cn_edu_province_vocational_teachers: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）资产情况（学校产权） */
  cn_edu_province_vocational_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）资产情况（非学校产权中独立使用） */
  cn_edu_province_vocational_leased: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 中等职业学校（机构）校舍情况 */
  cn_edu_province_vocational_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育学校（机构）数 */
  cn_edu_province_universities: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等学校（机构）研究生数 */
  cn_edu_province_graduate_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育普通本科学生数 */
  cn_edu_province_undergraduates: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育职业本专科学生数 */
  cn_edu_province_higher_vocational: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育成人本专科学生数 */
  cn_edu_province_adult_tertiary: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育网络本科、专科生学生数 */
  cn_edu_province_online_tertiary: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育学校（机构）教职工情况 */
  cn_edu_province_higher_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育专任教师学历、专业技术职务情况 */
  cn_edu_province_higher_teachers: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育资产情况（学校产权） */
  cn_edu_province_higher_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育资产情况（非学校产权中独立使用） */
  cn_edu_province_higher_leased: { q?: string; page?: number; limit?: number };
  /** 教育 · 分地区 · 高等教育校舍情况 */
  cn_edu_province_higher_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类学校校数、教职工、专任教师情况 */
  cn_edu_national_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类学历教育学生情况 */
  cn_edu_national_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类民办学校校数、教职工、专任教师情况 */
  cn_edu_national_private_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类民办教育学生情况 */
  cn_edu_national_private_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类教育在校生情况 */
  cn_edu_national_enrollment: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类学校教职工情况 */
  cn_edu_national_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 各级各类教育专任教师情况 */
  cn_edu_national_teachers: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 幼儿园园数、班数 */
  cn_edu_national_preschool_classes: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 学前教育幼儿数 */
  cn_edu_national_preschool_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 幼儿园教职工数 */
  cn_edu_national_preschool_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 学前教育专任教师分学历情况 */
  cn_edu_national_preschool_qualifications: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 学前教育专任教师分专业技术职务、分年龄结构情况 */
  cn_edu_national_preschool_grades: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 幼儿园校舍情况 */
  cn_edu_national_preschool_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 幼儿园资产情况 */
  cn_edu_national_preschool_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学校数、教学点数及班数 */
  cn_edu_national_primary_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学教育分举办者学生数 */
  cn_edu_national_primary_organizers: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学教育分类型学生数 */
  cn_edu_national_primary_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学学校教职工数 */
  cn_edu_national_primary_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学教育专任教师分课程、分学历情况 */
  cn_edu_national_primary_teaching: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学教育专任教师分专业技术职务、分年龄结构情况 */
  cn_edu_national_primary_grades: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学学校校舍情况 */
  cn_edu_national_primary_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学学校资产情况 */
  cn_edu_national_primary_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 小学学校其它办学条件 */
  cn_edu_national_primary_equipment: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中阶段校数、班数 */
  cn_edu_national_junior_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中教育学生分举办者情况 */
  cn_edu_national_junior_organizers: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中教育学生分类型情况 */
  cn_edu_national_junior_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中阶段教育专任教师分课程、分学历情况 */
  cn_edu_national_junior_teaching: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中阶段教育专任教师分专业技术职务、分年龄结构情况 */
  cn_edu_national_junior_grades: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中学校校舍情况 */
  cn_edu_national_junior_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中学校资产情况 */
  cn_edu_national_junior_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 初中学校其它办学条件 */
  cn_edu_national_junior_equipment: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育基本情况 */
  cn_edu_national_special: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育学校基本情况 */
  cn_edu_national_special_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育学校教职工数 */
  cn_edu_national_special_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育专任教师分学历情况 */
  cn_edu_national_special_qualifications: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育专任教师分专业技术职务、分年龄结构情况 */
  cn_edu_national_special_grades: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育学校校舍情况 */
  cn_edu_national_special_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 特殊教育学校资产情况 */
  cn_edu_national_special_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中校数、班数 */
  cn_edu_national_high_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中教育学生分举办者情况 */
  cn_edu_national_high_organizers: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中教育学生分类型情况 */
  cn_edu_national_high_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中学学校教职工数(初级中学、九年一贯制学校、职业初中、完全中学、高级中学、十二年一贯制学校) */
  cn_edu_national_secondary_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中教育专任教师分课程、分学历情况 */
  cn_edu_national_high_teaching: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中教育专任教师分专业技术职务、分年龄结构情况 */
  cn_edu_national_high_grades: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中学校校舍情况 */
  cn_edu_national_high_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中学校资产情况 */
  cn_edu_national_high_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 普通高中学校其它办学条件 */
  cn_edu_national_high_equipment: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校（机构）数 */
  cn_edu_national_vocational_schools: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业教育各类学生数 */
  cn_edu_national_vocational_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业教育学生分科类情况 */
  cn_edu_national_vocational_fields: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校（机构）教职工数 */
  cn_edu_national_vocational_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校专任教师教学领域所属大类情况 */
  cn_edu_national_vocational_teaching: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校教师分学历（位）情况 */
  cn_edu_national_vocational_qualifications: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校专任教师分年龄情况 */
  cn_edu_national_vocational_age: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校（机构）资产情况 */
  cn_edu_national_vocational_assets: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 中等职业学校（机构）校舍情况 */
  cn_edu_national_vocational_buildings: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 高等教育学校（机构）数 */
  cn_edu_national_universities: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 高等教育学生数 */
  cn_edu_national_higher_students: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 高等教育学校教职工情况 */
  cn_edu_national_higher_staff: { q?: string; page?: number; limit?: number };
  /** 教育 · 全国 · 高等教育学校资产情况 */
  cn_edu_national_higher_assets: { q?: string; page?: number; limit?: number };
  /** 年度公报 · 年末人口与构成 */
  cn_annual_population: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 居民消费价格变动 */
  cn_annual_prices: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 主要工业产品产量 */
  cn_annual_output: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 主要能源产品产量 */
  cn_annual_energy: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 货物运输量 */
  cn_annual_freight: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 旅客运输量 */
  cn_annual_passengers: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 分行业固定资产投资 */
  cn_annual_investment: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 投资新增生产运营能力 */
  cn_annual_capacity: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 房地产开发与销售 */
  cn_annual_property: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 货物进出口总额 */
  cn_annual_trade: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 主要商品出口量与金额 */
  cn_annual_exports: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 主要商品进口量与金额 */
  cn_annual_imports: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 主要贸易伙伴 */
  cn_annual_partners: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 外商直接投资 */
  cn_annual_fdi: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 对外非金融类直接投资 */
  cn_annual_odi: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 金融机构存贷款 */
  cn_annual_credit: { q?: string; page?: number; limit?: number; year?: number };
  /** 年度公报 · 专利申请与授权 */
  cn_annual_patents: { q?: string; page?: number; limit?: number; year?: number };
  /** 全国年度指标序列 */
  cn_annual_series: {
    indicator?:
      | 'gdp'
      | 'growth'
      | 'perCapitaGDP'
      | 'primary'
      | 'secondary'
      | 'tertiary'
      | 'income'
      | 'spending'
      | 'rd';
    startYear?: number;
    endYear?: number;
    revision?: 'release' | 'final2025';
  };
  /** 第五次经济普查 · 单位基本情况 */
  cn_economic_census_units: { q?: string; page?: number; limit?: number; table?: number };
  /** 第五次经济普查 · 第二产业 */
  cn_economic_census_industry: { q?: string; page?: number; limit?: number; table?: number };
  /** 第五次经济普查 · 第三产业（一） */
  cn_economic_census_commerce: { q?: string; page?: number; limit?: number; table?: number };
  /** 第五次经济普查 · 第三产业（二） */
  cn_economic_census_services: { q?: string; page?: number; limit?: number; table?: number };
  /** 第五次经济普查 · 新兴产业与研发 */
  cn_economic_census_innovation: { q?: string; page?: number; limit?: number; table?: number };
  /** 第五次经济普查 · 分地区单位与从业人员 */
  cn_economic_census_regions: { q?: string; page?: number; limit?: number; table?: number };
  /** 省区市横向比较 */
  cn_region_compare: {
    regions?: Array<string>;
    metrics?: Array<
      | 'population'
      | 'sharePct'
      | 'malePct'
      | 'femalePct'
      | 'sexRatio'
      | 'age0to14Pct'
      | 'age15to59Pct'
      | 'age60PlusPct'
      | 'age65PlusPct'
      | 'collegePer100k'
      | 'highSchoolPer100k'
      | 'middlePer100k'
      | 'primaryPer100k'
      | 'schoolYears'
      | 'schoolYears2010'
      | 'legalEntities10k'
      | 'establishments10k'
      | 'employees10k'
      | 'womenEmployees10k'
    >;
    sortBy?:
      | 'population'
      | 'sharePct'
      | 'malePct'
      | 'femalePct'
      | 'sexRatio'
      | 'age0to14Pct'
      | 'age15to59Pct'
      | 'age60PlusPct'
      | 'age65PlusPct'
      | 'collegePer100k'
      | 'highSchoolPer100k'
      | 'middlePer100k'
      | 'primaryPer100k'
      | 'schoolYears'
      | 'schoolYears2010'
      | 'legalEntities10k'
      | 'establishments10k'
      | 'employees10k'
      | 'womenEmployees10k';
    order?: 'asc' | 'desc';
  };
  /** 地区人口、教育与法人单位概况 */
  cn_region_profile: { region: string };
  /** 发布表 · 流通领域重要生产资料价格 */
  cn_archive_materials: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 采购经理指数 */
  cn_archive_pmi: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 工业生产者价格 */
  cn_archive_ppi: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 居民消费价格 */
  cn_archive_cpi: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 70 城住宅销售价格指数 */
  cn_archive_house: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 规模以上工业增加值与产品 */
  cn_archive_industry: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 工业企业经济效益与利润 */
  cn_archive_profit: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 固定资产投资 */
  cn_archive_invest: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 房地产市场 */
  cn_archive_property: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 社会消费品零售总额 */
  cn_archive_retail: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 国内生产总值核算 */
  cn_archive_gdp: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 粮食播种面积与产量 */
  cn_archive_grain: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 棉花播种面积与产量 */
  cn_archive_cotton: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 居民收入与消费支出 */
  cn_archive_income: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 工业产能利用率 */
  cn_archive_capacity: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 科技经费投入 */
  cn_archive_rd: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 文化产业营业收入 */
  cn_archive_culture: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 农民工监测调查 */
  cn_archive_livelihood: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 中国创新指数 */
  cn_archive_innovation: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
  /** 发布表 · 城镇单位就业人员工资 */
  cn_archive_wage: {
    q?: string;
    page?: number;
    limit?: number;
    published?: string;
    table?: number;
    list?: boolean;
  };
}
export type ToolName = keyof Inputs;
