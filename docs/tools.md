# 查询目录 · v1.1.0

本页由工具注册表生成。工具数按可调用名称统计，一个数据源可以提供多张表。使用 `node dist/cli.js describe 工具名` 查看完整参数。也可下载 [机器可读目录](catalog.json)。

| 主题 | 工具 | 联网 | 离线 |
|---|---:|---:|---:|
| [统计](#统计) | 13 | 5 | 8 |
| [人口与地区](#人口与地区) | 22 | 17 | 5 |
| [经济产业](#经济产业) | 53 | 12 | 41 |
| [财政金融](#财政金融) | 40 | 39 | 1 |
| [政策法规](#政策法规) | 19 | 19 | 0 |
| [政府采购](#政府采购) | 12 | 12 | 0 |
| [外贸外汇](#外贸外汇) | 21 | 15 | 6 |
| [科教创新](#科教创新) | 116 | 3 | 113 |
| [环境气象](#环境气象) | 18 | 18 | 0 |
| [交通能源](#交通能源) | 12 | 9 | 3 |
| [农业农村](#农业农村) | 8 | 5 | 3 |
| [民生保障](#民生保障) | 11 | 3 | 8 |
| [港澳](#港澳) | 22 | 22 | 0 |
| [国际对照](#国际对照) | 3 | 2 | 1 |

按连接类型与使用局限查阅 [来源与口径](data.md)。列出的公开栏目只检索已载入的栏目页，国家统计年鉴的图片表只返回原始文件链接。

## 统计

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 月度宏观指标对照<br>`cn_macro_panel` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"limit":12}` |
| CPI 与 PPI 涨幅差<br>`cn_price_spread` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"basis":"同比","limit":12}` |
| 三次产业增加值与 GDP 占比<br>`cn_gdp_structure` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"startYear":2018,"endYear":2025}` |
| 中国统计年鉴目录<br>`cn_yearbook` | 在线目录<br>[国家统计局](https://www.stats.gov.cn/sj/ndsj/) | `{"year":2026,"q":"国内生产总值"}` |
| 中国人口普查年鉴 2020目录<br>`cn_census_yearbook` | 在线目录<br>[国家统计局](https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/) | `{"q":"年龄"}` |
| 数据发布<br>`cn_nbs_releases` | 公开栏目<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":5}` |
| 英文统计发布<br>`cn_nbs_english` | 公开栏目<br>[国家统计局](https://www.stats.gov.cn/english/PressRelease/) | `{"limit":5}` |
| 专项统计公报<br>`cn_nbs_special_bulletins` | 公开栏目<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/qttjgb/) | `{"limit":5}` |
| 查找随附统计表<br>`cn_table_catalog` | 随附数据<br>[国家统计局、教育部](https://www.stats.gov.cn/sj/) | `{"q":"粗钢","limit":5}` |
| 按编号读取随附统计表<br>`cn_stat_table` | 随附数据<br>[国家统计局、教育部](https://www.stats.gov.cn/sj/) | `{"id":"annual2025","table":3,"q":"粗钢"}` |
| 跨表查找指标原始行<br>`cn_stat_find_rows` | 随附数据<br>[国家统计局、教育部](https://www.stats.gov.cn/sj/) | `{"q":"有色金属","title":"利润","limit":5}` |
| 全国年度指标序列<br>`cn_annual_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"indicator":"gdp","startYear":2018,"endYear":2025}` |
| 发布表 · 国内生产总值核算<br>`cn_archive_gdp` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261228_1966164.html) | `{"limit":8}` |

## 人口与地区

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 分省平均受教育年限变化<br>`cn_schooling_change` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"order":"gainYears","limit":10}` |
| 全国人口普查公报<br>`cn_nbs_census_reports` | 公开栏目<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/rkpcgb/qgrkpcgb/) | `{"limit":5}` |
| 北京 · 年度统计公报<br>`cn_beijing_annual` | 公开栏目<br>[北京市统计局](https://tjj.beijing.gov.cn/tjsj_31433/tjgb_31445/ndgb_31446/) | `{"limit":5}` |
| 北京 · 最新发布<br>`cn_beijing_latest` | 公开栏目<br>[北京市统计局](https://tjj.beijing.gov.cn/zxfbu/) | `{"limit":5}` |
| 辽宁 · 月度数据<br>`cn_liaoning_monthly` | 公开栏目<br>[辽宁省统计局](https://tjj.ln.gov.cn/tjj/tjsj/sjfb/ydsj/index.shtml) | `{"limit":5}` |
| 上海 · 月度数据<br>`cn_shanghai_monthly` | 公开栏目<br>[上海市统计局](https://tjj.sh.gov.cn/sjfb/index.html) | `{"limit":5}` |
| 上海 · 统计分析<br>`cn_shanghai_analysis` | 公开栏目<br>[上海市统计局](https://tjj.sh.gov.cn/tjfx/index.html) | `{"limit":5}` |
| 上海 · 统计公报<br>`cn_shanghai_reports` | 公开栏目<br>[上海市统计局](https://tjj.sh.gov.cn/tjgb/index.html) | `{"limit":5}` |
| 福建 · 统计信息<br>`cn_fujian_info` | 公开栏目<br>[福建省统计局](https://tjj.fujian.gov.cn/xxgk/tjxx/) | `{"limit":5}` |
| 福建 · 统计公报<br>`cn_fujian_reports` | 公开栏目<br>[福建省统计局](https://tjj.fujian.gov.cn/xxgk/tjgb/) | `{"limit":5}` |
| 湖北 · 数据解读<br>`cn_hubei_analysis` | 公开栏目<br>[湖北省统计局](https://tjj.hubei.gov.cn/tjsj/tjfx/qstjfx/) | `{"limit":5}` |
| 广东 · 统计快讯<br>`cn_guangdong_news` | 公开栏目<br>[广东省统计局](https://stats.gd.gov.cn/tjkx185/index.html) | `{"limit":5}` |
| 广东 · 统计分析<br>`cn_guangdong_analysis` | 公开栏目<br>[广东省统计局](https://stats.gd.gov.cn/tjfx/index.html) | `{"limit":5}` |
| 广东 · 统计公报<br>`cn_guangdong_reports` | 公开栏目<br>[广东省统计局](https://stats.gd.gov.cn/tjgb/index.html) | `{"limit":5}` |
| 宁夏 · 统计信息<br>`cn_ningxia_info` | 公开栏目<br>[宁夏回族自治区统计局](https://tj.nx.gov.cn/tjxx/) | `{"limit":5}` |
| 宁夏 · 统计公报<br>`cn_ningxia_reports` | 公开栏目<br>[宁夏回族自治区统计局](https://tj.nx.gov.cn/tjsj_htr/tjgb_htr/) | `{"limit":5}` |
| 新疆 · 统计分析<br>`cn_xinjiang_analysis` | 公开栏目<br>[新疆维吾尔自治区统计局](https://tjj.xinjiang.gov.cn/tjj/tjfx/ist.shtml) | `{"limit":5}` |
| 31 省区市统计机构与数据能力<br>`cn_region_directory` | 入口导航<br>[国家统计局](https://www.stats.gov.cn/xglj/tjj/) | `{"q":"四川"}` |
| 深圳开放数据集动态<br>`cn_shenzhen_datasets` | 在线目录<br>[深圳市政府数据开放平台](https://opendata.sz.gov.cn/) | `{"limit":5}` |
| 年度公报 · 年末人口与构成<br>`cn_annual_population` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 省区市横向比较<br>`cn_region_compare` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"regions":["北京","上海","广东","四川"],"metrics":["population","age65PlusPct","schoolYears","legalEntities10k"]}` |
| 地区人口、教育与法人单位概况<br>`cn_region_profile` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"region":"四川"}` |

## 经济产业

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 同旬生产资料涨跌排行<br>`cn_material_movers` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"q":"有色金属","limit":10}` |
| 70 城房价涨平跌城市数<br>`cn_housing_counts` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"period":"2026-11","basis":"环比"}` |
| 多品种价格走势对比<br>`cn_material_compare` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"products":["电解铜","铝锭","螺纹钢"],"periods":34}` |
| 生产资料区间高低价与变动<br>`cn_material_range` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"q":"有色金属","periods":34}` |
| 生产资料涨跌品种数趋势<br>`cn_material_breadth` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"periods":34}` |
| 多城住宅价格指数对比<br>`cn_house_compare` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"cities":["北京","上海","广州","深圳"],"market":"二手房"}` |
| 70 城房价涨跌分布趋势<br>`cn_housing_breadth` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"market":"新房","basis":"环比"}` |
| 分行业营收利润率与成本率<br>`cn_industry_margins` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"order":"marginPct","limit":10}` |
| 制造业与非制造业景气分项<br>`cn_pmi_components` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"panel":"非制造业主要指标"}` |
| 固定资产投资累计增速<br>`cn_investment_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"固定资产投资","limit":12}` |
| 房地产开发投资与新房销售<br>`cn_property_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"limit":11}` |
| 分行业季度产能利用率<br>`cn_capacity_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"汽车制造业"}` |
| 近期数据 · 生产资料市场价格<br>`cn_latest_materials` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 采购经理指数<br>`cn_latest_pmi` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 工业生产者价格<br>`cn_latest_ppi` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 70 城商品住宅价格<br>`cn_latest_house` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 消费品零售<br>`cn_latest_retail` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 工业增加值及主要产品<br>`cn_latest_industry` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 固定资产投资<br>`cn_latest_invest` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 房地产开发与销售<br>`cn_latest_property` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 近期数据 · 工业企业利润<br>`cn_latest_profit` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 重要生产资料旬度价格<br>`cn_material_prices` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"电解铜","limit":12}` |
| 工业生产者价格涨跌幅序列<br>`cn_ppi_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"工业生产者出厂价格","limit":12}` |
| 70 城新房与二手房指数序列<br>`cn_house_price_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"成都","market":"二手房","limit":12}` |
| 制造业 PMI 及五个分项<br>`cn_pmi_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"limit":12}` |
| 工业增加值与主要产品月报序列<br>`cn_industry_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"粗钢","limit":12}` |
| 社会消费品零售月报序列<br>`cn_retail_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"社会消费品零售总额","limit":12}` |
| 工业分行业收入、成本与利润<br>`cn_industrial_profit_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"有色金属冶炼","limit":11}` |
| 经济普查公报<br>`cn_nbs_economic_census` | 公开栏目<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/) | `{"limit":5}` |
| 原材料产业运行存档<br>`cn_ndrc_materials` | 公开栏目<br>[国家发展改革委](https://www.ndrc.gov.cn/fggz/cyfz/zcyfz/) | `{"limit":5}` |
| 矿山安全要闻<br>`cn_mine_updates` | 公开栏目<br>[国家矿山安全监察局](https://www.chinamine-safety.gov.cn/xw/mkaqjcxw/) | `{"limit":5}` |
| 年度公报 · 居民消费价格变动<br>`cn_annual_prices` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 主要工业产品产量<br>`cn_annual_output` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 分行业固定资产投资<br>`cn_annual_investment` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 投资新增生产运营能力<br>`cn_annual_capacity` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 房地产开发与销售<br>`cn_annual_property` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 第五次经济普查 · 单位基本情况<br>`cn_economic_census_units` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/qgjpgb/202605/t20260508_1963639.html) | `{"table":1,"limit":6}` |
| 第五次经济普查 · 第二产业<br>`cn_economic_census_industry` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/qgjpgb/202605/t20260508_1963638.html) | `{"table":1,"limit":6}` |
| 第五次经济普查 · 第三产业（一）<br>`cn_economic_census_commerce` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/qgjpgb/202605/t20260508_1963637.html) | `{"table":1,"limit":6}` |
| 第五次经济普查 · 第三产业（二）<br>`cn_economic_census_services` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/qgjpgb/202605/t20260508_1963636.html) | `{"table":1,"limit":6}` |
| 第五次经济普查 · 新兴产业与研发<br>`cn_economic_census_innovation` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/qgjpgb/202605/t20260508_1963635.html) | `{"table":1,"limit":6}` |
| 第五次经济普查 · 分地区单位与从业人员<br>`cn_economic_census_regions` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/jjpcgb/qgjpgb/202605/t20260508_1963634.html) | `{"table":1,"limit":6}` |
| 发布表 · 流通领域重要生产资料价格<br>`cn_archive_materials` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261223_1966146.html) | `{"limit":8}` |
| 发布表 · 采购经理指数<br>`cn_archive_pmi` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261231_1966220.html) | `{"limit":8}` |
| 发布表 · 工业生产者价格<br>`cn_archive_ppi` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261209_1966049.html) | `{"limit":8}` |
| 发布表 · 70 城住宅销售价格指数<br>`cn_archive_house` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966077.html) | `{"limit":8}` |
| 发布表 · 规模以上工业增加值与产品<br>`cn_archive_industry` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966083.html) | `{"limit":8}` |
| 发布表 · 工业企业经济效益与利润<br>`cn_archive_profit` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261227_1966160.html) | `{"limit":8}` |
| 发布表 · 固定资产投资<br>`cn_archive_invest` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966082.html) | `{"limit":8}` |
| 发布表 · 房地产市场<br>`cn_archive_property` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966081.html) | `{"limit":8}` |
| 发布表 · 社会消费品零售总额<br>`cn_archive_retail` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966080.html) | `{"limit":8}` |
| 发布表 · 工业产能利用率<br>`cn_archive_capacity` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965611.html) | `{"limit":8}` |
| 发布表 · 文化产业营业收入<br>`cn_archive_culture` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202610/t20261030_1965708.html) | `{"limit":8}` |

## 财政金融

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 央行年度统计目录<br>`cn_pbc_catalog` | 在线目录<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2025}` |
| 央行 · 官方储备资产<br>`cn_pbc_reserves` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 货币当局资产负债表<br>`cn_pbc_central_balance` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 存款性公司概览<br>`cn_pbc_depository_survey` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 其他存款性公司资产负债表<br>`cn_pbc_other_depository` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 货币供应量<br>`cn_pbc_money` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 汇率报表<br>`cn_pbc_exchange` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 境外机构和个人持有境内人民币金融资产情况<br>`cn_pbc_overseas_holdings` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 社会融资规模增量统计表<br>`cn_pbc_financing_flow` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 社会融资规模存量统计表<br>`cn_pbc_financing_stock` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 地区社会融资规模增量统计表<br>`cn_pbc_financing_province` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 金融业机构资产负债统计<br>`cn_pbc_institution_balance` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 金融机构本外币信贷收支表<br>`cn_pbc_credit_all` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 存款类金融机构本外币信贷收支表<br>`cn_pbc_deposit_credit` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 金融机构外汇信贷收支表<br>`cn_pbc_credit_fx` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 存款类金融机构外汇信贷收支表<br>`cn_pbc_deposit_credit_fx` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 金融机构人民币信贷收支表<br>`cn_pbc_credit_cny` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 存款类金融机构人民币信贷收支表<br>`cn_pbc_deposit_credit_cny` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 中资全国性大型银行人民币信贷收支表<br>`cn_pbc_large_banks` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 中资全国性四家大型银行人民币信贷收支表<br>`cn_pbc_four_banks` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 中资全国性中小型银行人民币信贷收支表<br>`cn_pbc_small_banks` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 股票市场统计表<br>`cn_pbc_stocks` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 国内各类债券统计表<br>`cn_pbc_bonds` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 中债国债收益统计表<br>`cn_pbc_treasury` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 全国银行间同业拆借交易统计表<br>`cn_pbc_interbank` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 全国银行间质押式回购交易统计表<br>`cn_pbc_repo` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · Shibor统计表<br>`cn_pbc_shibor` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行 · 企业商品价格指数<br>`cn_pbc_cgpi` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"year":2026,"limit":12}` |
| 央行月度数值序列<br>`cn_pbc_series` | 在线数据表<br>[中国人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | `{"series":"money","year":2026,"q":"M2","limit":12}` |
| 中债 · 国债收益率曲线<br>`cn_yield_sovereign` | 在线数据表<br>[中央国债登记结算有限责任公司](https://yield.chinabond.com.cn/cbweb-pbc-web/pbc/historyQuery) | `{"from":"2026-12-01","to":"2026-12-18"}` |
| 中债 · 商业银行普通债 AAA收益率曲线<br>`cn_yield_bank` | 在线数据表<br>[中央国债登记结算有限责任公司](https://yield.chinabond.com.cn/cbweb-pbc-web/pbc/historyQuery) | `{"from":"2026-12-01","to":"2026-12-18"}` |
| 中债 · 中短期票据 AAA收益率曲线<br>`cn_yield_notes` | 在线数据表<br>[中央国债登记结算有限责任公司](https://yield.chinabond.com.cn/cbweb-pbc-web/pbc/historyQuery) | `{"from":"2026-12-01","to":"2026-12-18"}` |
| 财政收支 · 预算与分税种数值<br>`cn_mof_budget` | 在线数据表<br>[财政部国库司](https://gks.mof.gov.cn/tongjishuju/) | `{"limit":12}` |
| 财政收支与融资<br>`cn_mof_releases` | 公开栏目<br>[财政部国库司](https://gks.mof.gov.cn/tongjishuju/) | `{"limit":5}` |
| 地方政府债券与余额<br>`cn_mof_local_debt` | 公开栏目<br>[财政部债务管理司](https://zwgls.mof.gov.cn/tjsj/) | `{"limit":5}` |
| 财政新闻<br>`cn_mof_news` | 公开栏目<br>[财政部](https://www.mof.gov.cn/zhengwuxinxi/caizhengxinwen/) | `{"limit":5}` |
| 人民银行新闻<br>`cn_pbc_news` | 公开栏目<br>[中国人民银行](https://www.pbc.gov.cn/goutongjiaoliu/113456/113469/index.html) | `{"limit":5}` |
| 证监会新闻发布会<br>`cn_csrc_briefings` | 公开栏目<br>[中国证券监督管理委员会](https://www.csrc.gov.cn/csrc/c100029/common_list.shtml) | `{"limit":5}` |
| 证监会要闻与政策<br>`cn_csrc_updates` | 公开栏目<br>[中国证券监督管理委员会](https://www.csrc.gov.cn/) | `{"limit":5}` |
| 年度公报 · 金融机构存贷款<br>`cn_annual_credit` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |

## 政策法规

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 国务院文件检索<br>`cn_policy_state_council` | 结构化接口<br>[中国政府网](https://www.gov.cn/zhengce/) | `{"q":"科技","limit":5}` |
| 部门文件检索<br>`cn_policy_ministries` | 结构化接口<br>[中国政府网](https://www.gov.cn/zhengce/) | `{"q":"科技","limit":5}` |
| 政策解读检索<br>`cn_policy_interpretations` | 结构化接口<br>[中国政府网](https://www.gov.cn/zhengce/) | `{"q":"科技","limit":5}` |
| 国务院公报检索<br>`cn_policy_gazette` | 结构化接口<br>[中国政府网](https://www.gov.cn/zhengce/) | `{"q":"科技","limit":5}` |
| 中央文件检索<br>`cn_policy_central` | 结构化接口<br>[中国政府网](https://www.gov.cn/zhengce/) | `{"q":"科技","limit":5}` |
| 中国政府网 · 最新政策<br>`cn_gov_policies` | 结构化接口<br>[中国政府网](https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json) | `{"limit":6}` |
| 中国政府网 · 要闻列表<br>`cn_gov_news` | 结构化接口<br>[中国政府网](https://www.gov.cn/yaowen/liebiao/YAOWENLIEBIAO.json) | `{"limit":6}` |
| 政府原文与附件<br>`cn_document_read` | 公开栏目<br>[多部门原文](https://www.gov.cn/zhengce/) | `{"url":"https://www.gov.cn/zhengce/zhengceku/202612/content_7089831.htm","limit":3}` |
| 读取公告内的 HTML 表格<br>`cn_document_table` | 在线数据表<br>[多部门原文](https://www.gov.cn/zhengce/) | `{"url":"https://www.stats.gov.cn/sj/zxfb/202612/t20261223_1966146.html","q":"铜"}` |
| 国家行政法规检索<br>`cn_regulation_search` | 公开栏目<br>[司法部国家行政法规库](https://xzfg.moj.gov.cn/search2.html) | `{"q":"环境","field":"title"}` |
| 行政法规条文与历史沿革<br>`cn_regulation_read` | 公开栏目<br>[司法部国家行政法规库](https://xzfg.moj.gov.cn/search2.html) | `{"id":1858,"q":"第一条"}` |
| 国家标准号与名称检索<br>`cn_standard_search` | 公开栏目<br>[国家标准全文公开系统](https://openstd.samr.gov.cn/bzgk/std/index) | `{"q":"钢铁"}` |
| 国家标准分类与归口信息<br>`cn_standard_detail` | 公开栏目<br>[国家标准全文公开系统](https://openstd.samr.gov.cn/bzgk/std/index) | `{"id":"B29DA825C33C3FF2BEAFEC7DACF43200"}` |
| 财政政策发布<br>`cn_mof_policy` | 公开栏目<br>[财政部](https://www.mof.gov.cn/zhengwuxinxi/zhengcefabu/) | `{"limit":5}` |
| 发展改革委令<br>`cn_ndrc_orders` | 公开栏目<br>[国家发展改革委](https://www.ndrc.gov.cn/xxgk/zcfb/fzggwl/) | `{"limit":5}` |
| 发改委公告<br>`cn_ndrc_announcements` | 公开栏目<br>[国家发展改革委](https://www.ndrc.gov.cn/xxgk/zcfb/gg/) | `{"limit":5}` |
| 发改委通知<br>`cn_ndrc_notices` | 公开栏目<br>[国家发展改革委](https://www.ndrc.gov.cn/xxgk/zcfb/tz/) | `{"limit":5}` |
| 发展规划文本<br>`cn_ndrc_plans` | 公开栏目<br>[国家发展改革委](https://www.ndrc.gov.cn/xxgk/zcfb/ghwb/) | `{"limit":5}` |
| 审计公告与解读<br>`cn_audit_notices` | 公开栏目<br>[审计署](https://www.audit.gov.cn/n5/n25/index.html) | `{"limit":5}` |

## 政府采购

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 政府采购公告搜索<br>`cn_procurement_search` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"q":"实验室","from":"2026-12-24","to":"2026-12-31"}` |
| 政府采购 · 综合公告<br>`cn_procurement_all` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 公开招标<br>`cn_procurement_gkzb` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 中标公告<br>`cn_procurement_zbgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 成交公告<br>`cn_procurement_cjgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 更正公告<br>`cn_procurement_gzgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 竞争性磋商<br>`cn_procurement_jzxcs` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 询价公告<br>`cn_procurement_xjgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 竞争性谈判<br>`cn_procurement_jzxtpgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 单一来源<br>`cn_procurement_dylygg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 其他公告<br>`cn_procurement_qtgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |
| 政府采购 · 终止公告<br>`cn_procurement_fblbgg` | 公开栏目<br>[中国政府采购网](https://www.ccgp.gov.cn/cggg/) | `{"scope":"地方","limit":8}` |

## 外贸外汇

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 外汇局 · 国际收支平衡表<br>`cn_safe_balance` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zggjszphb/index.html) | `{"limit":7}` |
| 外汇局 · 中国国际投资头寸表<br>`cn_safe_position` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zggjtztcb/index.html) | `{"limit":7}` |
| 外汇局 · 货物和服务贸易<br>`cn_safe_trade` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zghyhfwmy/index.html) | `{"limit":7}` |
| 外汇局 · 中国对外证券投资资产<br>`cn_safe_portfolio` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zgdwzqtzzcfgjdq/index.html) | `{"limit":7}` |
| 外汇局 · 中国银行业对外金融资产和负债<br>`cn_safe_banks` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zgyhydwjrzcfz/index.html) | `{"limit":7}` |
| 外汇局 · 银行结售汇<br>`cn_safe_settlement` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/yhjsh/index.html) | `{"limit":7}` |
| 外汇局 · 银行代客涉外收付款<br>`cn_safe_receipts` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/yhdkswsfk/index.html) | `{"limit":7}` |
| 外汇局 · 金融机构直接投资<br>`cn_safe_investment` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/jrjgzjtz/index.html) | `{"limit":7}` |
| 外汇局 · 官方储备资产<br>`cn_safe_reserves` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/whcb/index.html) | `{"limit":7}` |
| 外汇局 · 各种货币对美元折算率<br>`cn_safe_conversion` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/gzhbdmyzslb/index.html) | `{"limit":7}` |
| 外汇局 · 中国外汇市场交易概况<br>`cn_safe_forex` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zgwhscjygk/index.html) | `{"limit":7}` |
| 外汇局 · 全口径外债情况<br>`cn_safe_debt` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/zgwz/index.html) | `{"limit":7}` |
| 外汇局 · 往年人民币汇率中间价<br>`cn_safe_parity_history` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/rmbhlzjj/index.html) | `{"limit":7}` |
| 人民币汇率中间价<br>`cn_safe_parity` | 在线数据表<br>[国家外汇管理局](https://www.safe.gov.cn/safe/rmbhlzjj/index.html) | `{"currency":"CAD","from":"2026-12-01","to":"2026-12-18","limit":15}` |
| 外汇要闻<br>`cn_safe_news` | 公开栏目<br>[国家外汇管理局](https://www.safe.gov.cn/safe/whxw/index.html) | `{"limit":5}` |
| 年度公报 · 货物进出口总额<br>`cn_annual_trade` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 主要商品出口量与金额<br>`cn_annual_exports` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 主要商品进口量与金额<br>`cn_annual_imports` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 主要贸易伙伴<br>`cn_annual_partners` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 外商直接投资<br>`cn_annual_fdi` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 对外非金融类直接投资<br>`cn_annual_odi` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |

## 科教创新

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 省级研发经费与投入强度<br>`cn_rd_by_region` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"order":"intensityPct","limit":10}` |
| 分省研发经费份额与强度差<br>`cn_rd_share` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"order":"nationalSharePct","limit":10}` |
| 分行业工业企业研发投入<br>`cn_rd_industry` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"scope":"行业大类","order":"intensityPct"}` |
| 中国创新指数及分项序列<br>`cn_innovation_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"中国创新指数"}` |
| 分省分学段在校生、招生与毕业生<br>`cn_students_by_region` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/) | `{"level":"研究生","order":"enrolled"}` |
| 专利执法统计<br>`cn_cnipa_enforcement` | 公开栏目<br>[国家知识产权局](https://www.cnipa.gov.cn/col/col89/index.html) | `{"limit":5}` |
| 科技部工作<br>`cn_most_work` | 公开栏目<br>[科学技术部](https://www.most.gov.cn/kjbgz/) | `{"limit":5}` |
| 科技通知公告<br>`cn_most_notices` | 公开栏目<br>[科学技术部](https://www.most.gov.cn/tztg/) | `{"limit":5}` |
| 教育 · 分地区 · 学前教育基本情况<br>`cn_edu_province_preschool` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260318_1431278.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 幼儿园教职工数<br>`cn_edu_province_preschool_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260318_1431277.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 学前教育专任教师分学历、分专业技术职务情况<br>`cn_edu_province_preschool_qualifications` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260318_1431275.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 幼儿园校舍情况<br>`cn_edu_province_preschool_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431427.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 幼儿园资产情况<br>`cn_edu_province_preschool_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431423.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 小学校数、教学点数及班数<br>`cn_edu_province_primary_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431421.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 小学教育学生数<br>`cn_edu_province_primary_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431418.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 小学教职工数<br>`cn_edu_province_primary_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431416.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 小学教育专任教师分学历、分专业技术职务情况<br>`cn_edu_province_primary_teachers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431413.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 小学学校校舍情况<br>`cn_edu_province_primary_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431411.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 小学学校资产情况<br>`cn_edu_province_primary_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431407.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 初中校数、班数<br>`cn_edu_province_junior_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431405.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 初中教育学生数<br>`cn_edu_province_junior_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431404.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 初中教育专任教师分学历、分专业技术职务情况<br>`cn_edu_province_junior_teachers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431402.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 初中学校校舍情况<br>`cn_edu_province_junior_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431401.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 初中学校资产情况<br>`cn_edu_province_junior_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431399.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 特殊教育基本情况<br>`cn_edu_province_special` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431398.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 特殊教育学校教职工数<br>`cn_edu_province_special_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431396.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 特殊教育专任教师分学历、分专业技术职务情况<br>`cn_edu_province_special_qualifications` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431394.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 特殊教育学校校舍情况<br>`cn_edu_province_special_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431393.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 特殊教育学校资产情况<br>`cn_edu_province_special_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431392.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 普通高中校数、班数<br>`cn_edu_province_high_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431391.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 普通高中教育学生数<br>`cn_edu_province_high_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431390.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中学学校教职工数(初级中学、九年一贯制学校、职业初中、完全中学、高级中学、十二年一贯制学校)<br>`cn_edu_province_secondary_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260319_1431388.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 普通高中教育专任教师分学历、分专业技术职务情况<br>`cn_edu_province_high_teachers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431217.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 普通高中学校校舍情况<br>`cn_edu_province_high_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431216.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 普通高中学校资产情况<br>`cn_edu_province_high_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431215.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）数<br>`cn_edu_province_vocational_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431213.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）学生数<br>`cn_edu_province_vocational_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431212.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）教职工数<br>`cn_edu_province_vocational_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431210.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）专任教师专业技术职务、学历（位）情况<br>`cn_edu_province_vocational_teachers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431208.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）资产情况（学校产权）<br>`cn_edu_province_vocational_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431207.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）资产情况（非学校产权中独立使用）<br>`cn_edu_province_vocational_leased` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431206.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 中等职业学校（机构）校舍情况<br>`cn_edu_province_vocational_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431205.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育学校（机构）数<br>`cn_edu_province_universities` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431201.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等学校（机构）研究生数<br>`cn_edu_province_graduate_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431200.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育普通本科学生数<br>`cn_edu_province_undergraduates` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431199.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育职业本专科学生数<br>`cn_edu_province_higher_vocational` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431198.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育成人本专科学生数<br>`cn_edu_province_adult_tertiary` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431197.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育网络本科、专科生学生数<br>`cn_edu_province_online_tertiary` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431196.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育学校（机构）教职工情况<br>`cn_edu_province_higher_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431195.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育专任教师学历、专业技术职务情况<br>`cn_edu_province_higher_teachers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431194.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育资产情况（学校产权）<br>`cn_edu_province_higher_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431193.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育资产情况（非学校产权中独立使用）<br>`cn_edu_province_higher_leased` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431192.html) | `{"q":"广东","limit":5}` |
| 教育 · 分地区 · 高等教育校舍情况<br>`cn_edu_province_higher_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/gedi/202603/t20260317_1431190.html) | `{"q":"广东","limit":5}` |
| 教育 · 全国 · 各级各类学校校数、教职工、专任教师情况<br>`cn_edu_national_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431434.html) | `{"limit":8}` |
| 教育 · 全国 · 各级各类学历教育学生情况<br>`cn_edu_national_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431433.html) | `{"limit":8}` |
| 教育 · 全国 · 各级各类民办学校校数、教职工、专任教师情况<br>`cn_edu_national_private_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431432.html) | `{"limit":8}` |
| 教育 · 全国 · 各级各类民办教育学生情况<br>`cn_edu_national_private_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431431.html) | `{"limit":8}` |
| 教育 · 全国 · 各级各类教育在校生情况<br>`cn_edu_national_enrollment` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431430.html) | `{"limit":8}` |
| 教育 · 全国 · 各级各类学校教职工情况<br>`cn_edu_national_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431429.html) | `{"limit":8}` |
| 教育 · 全国 · 各级各类教育专任教师情况<br>`cn_edu_national_teachers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431428.html) | `{"limit":8}` |
| 教育 · 全国 · 幼儿园园数、班数<br>`cn_edu_national_preschool_classes` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431426.html) | `{"limit":8}` |
| 教育 · 全国 · 学前教育幼儿数<br>`cn_edu_national_preschool_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431420.html) | `{"limit":8}` |
| 教育 · 全国 · 幼儿园教职工数<br>`cn_edu_national_preschool_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431419.html) | `{"limit":8}` |
| 教育 · 全国 · 学前教育专任教师分学历情况<br>`cn_edu_national_preschool_qualifications` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431417.html) | `{"limit":8}` |
| 教育 · 全国 · 学前教育专任教师分专业技术职务、分年龄结构情况<br>`cn_edu_national_preschool_grades` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431415.html) | `{"limit":8}` |
| 教育 · 全国 · 幼儿园校舍情况<br>`cn_edu_national_preschool_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431412.html) | `{"limit":8}` |
| 教育 · 全国 · 幼儿园资产情况<br>`cn_edu_national_preschool_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431408.html) | `{"limit":8}` |
| 教育 · 全国 · 小学校数、教学点数及班数<br>`cn_edu_national_primary_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431406.html) | `{"limit":8}` |
| 教育 · 全国 · 小学教育分举办者学生数<br>`cn_edu_national_primary_organizers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431403.html) | `{"limit":8}` |
| 教育 · 全国 · 小学教育分类型学生数<br>`cn_edu_national_primary_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431400.html) | `{"limit":8}` |
| 教育 · 全国 · 小学学校教职工数<br>`cn_edu_national_primary_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431397.html) | `{"limit":8}` |
| 教育 · 全国 · 小学教育专任教师分课程、分学历情况<br>`cn_edu_national_primary_teaching` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431395.html) | `{"limit":8}` |
| 教育 · 全国 · 小学教育专任教师分专业技术职务、分年龄结构情况<br>`cn_edu_national_primary_grades` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431389.html) | `{"limit":8}` |
| 教育 · 全国 · 小学学校校舍情况<br>`cn_edu_national_primary_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260319_1431387.html) | `{"limit":8}` |
| 教育 · 全国 · 小学学校资产情况<br>`cn_edu_national_primary_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431189.html) | `{"limit":8}` |
| 教育 · 全国 · 小学学校其它办学条件<br>`cn_edu_national_primary_equipment` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431188.html) | `{"limit":8}` |
| 教育 · 全国 · 初中阶段校数、班数<br>`cn_edu_national_junior_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431186.html) | `{"limit":8}` |
| 教育 · 全国 · 初中教育学生分举办者情况<br>`cn_edu_national_junior_organizers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431185.html) | `{"limit":8}` |
| 教育 · 全国 · 初中教育学生分类型情况<br>`cn_edu_national_junior_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431184.html) | `{"limit":8}` |
| 教育 · 全国 · 初中阶段教育专任教师分课程、分学历情况<br>`cn_edu_national_junior_teaching` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431183.html) | `{"limit":8}` |
| 教育 · 全国 · 初中阶段教育专任教师分专业技术职务、分年龄结构情况<br>`cn_edu_national_junior_grades` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431182.html) | `{"limit":8}` |
| 教育 · 全国 · 初中学校校舍情况<br>`cn_edu_national_junior_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431181.html) | `{"limit":8}` |
| 教育 · 全国 · 初中学校资产情况<br>`cn_edu_national_junior_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431180.html) | `{"limit":8}` |
| 教育 · 全国 · 初中学校其它办学条件<br>`cn_edu_national_junior_equipment` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431176.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育基本情况<br>`cn_edu_national_special` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431175.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育学校基本情况<br>`cn_edu_national_special_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431174.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育学校教职工数<br>`cn_edu_national_special_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431172.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育专任教师分学历情况<br>`cn_edu_national_special_qualifications` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431170.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育专任教师分专业技术职务、分年龄结构情况<br>`cn_edu_national_special_grades` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431168.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育学校校舍情况<br>`cn_edu_national_special_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431167.html) | `{"limit":8}` |
| 教育 · 全国 · 特殊教育学校资产情况<br>`cn_edu_national_special_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431165.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中校数、班数<br>`cn_edu_national_high_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431164.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中教育学生分举办者情况<br>`cn_edu_national_high_organizers` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431163.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中教育学生分类型情况<br>`cn_edu_national_high_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431157.html) | `{"limit":8}` |
| 教育 · 全国 · 中学学校教职工数(初级中学、九年一贯制学校、职业初中、完全中学、高级中学、十二年一贯制学校)<br>`cn_edu_national_secondary_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260317_1431114.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中教育专任教师分课程、分学历情况<br>`cn_edu_national_high_teaching` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431302.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中教育专任教师分专业技术职务、分年龄结构情况<br>`cn_edu_national_high_grades` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431301.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中学校校舍情况<br>`cn_edu_national_high_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431300.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中学校资产情况<br>`cn_edu_national_high_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431299.html) | `{"limit":8}` |
| 教育 · 全国 · 普通高中学校其它办学条件<br>`cn_edu_national_high_equipment` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431297.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校（机构）数<br>`cn_edu_national_vocational_schools` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431296.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业教育各类学生数<br>`cn_edu_national_vocational_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431295.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业教育学生分科类情况<br>`cn_edu_national_vocational_fields` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431294.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校（机构）教职工数<br>`cn_edu_national_vocational_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431293.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校专任教师教学领域所属大类情况<br>`cn_edu_national_vocational_teaching` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431292.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校教师分学历（位）情况<br>`cn_edu_national_vocational_qualifications` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431290.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校专任教师分年龄情况<br>`cn_edu_national_vocational_age` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431289.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校（机构）资产情况<br>`cn_edu_national_vocational_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431288.html) | `{"limit":8}` |
| 教育 · 全国 · 中等职业学校（机构）校舍情况<br>`cn_edu_national_vocational_buildings` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431286.html) | `{"limit":8}` |
| 教育 · 全国 · 高等教育学校（机构）数<br>`cn_edu_national_universities` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431285.html) | `{"limit":8}` |
| 教育 · 全国 · 高等教育学生数<br>`cn_edu_national_higher_students` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431284.html) | `{"limit":8}` |
| 教育 · 全国 · 高等教育学校教职工情况<br>`cn_edu_national_higher_staff` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260318_1431283.html) | `{"limit":8}` |
| 教育 · 全国 · 高等教育学校资产情况<br>`cn_edu_national_higher_assets` | 随附数据<br>[教育部](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/quanguo/202603/t20260316_1431048.html) | `{"limit":8}` |
| 年度公报 · 专利申请与授权<br>`cn_annual_patents` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 发布表 · 科技经费投入<br>`cn_archive_rd` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202610/t20261016_1965512.html) | `{"limit":8}` |
| 发布表 · 中国创新指数<br>`cn_archive_innovation` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202610/t20261023_1965677.html) | `{"limit":8}` |

## 环境气象

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 气象省级地区与代号<br>`cn_weather_provinces` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"q":"四川"}` |
| 城市与区县天气站点<br>`cn_weather_stations` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"广东","q":"深圳"}` |
| 城市气象实况<br>`cn_weather_current` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"北京","city":"北京"}` |
| 城市逐日预报<br>`cn_weather_forecast` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"北京","city":"北京"}` |
| 近期逐小时观测<br>`cn_weather_hourly` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"北京","city":"北京"}` |
| 前后两周气温图表<br>`cn_weather_temperatures` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"北京","city":"北京"}` |
| 常年各月气候值<br>`cn_weather_climate` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"北京","city":"北京"}` |
| 城市空气质量指数<br>`cn_weather_air` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/forecast.html) | `{"province":"北京","city":"北京"}` |
| 气象预警信号列表<br>`cn_weather_warnings` | 结构化接口<br>[中央气象台](https://www.nmc.cn/publish/alarm.html) | `{"limit":15}` |
| 城市空气质量月报<br>`cn_mee_air` | 公开栏目<br>[生态环境部](https://www.mee.gov.cn/hjzl/dqhj/cskqzlzkyb/) | `{"limit":5}` |
| 全国空气质量状况<br>`cn_mee_air_national` | 公开栏目<br>[生态环境部](https://www.mee.gov.cn/hjzl/dqhj/qgkqzlzk/) | `{"limit":5}` |
| 地表水水质月报<br>`cn_mee_water` | 公开栏目<br>[生态环境部](https://www.mee.gov.cn/hjzl/shj/dbsszyb/) | `{"limit":5}` |
| 中国生态环境状况公报<br>`cn_mee_environment` | 公开栏目<br>[生态环境部](https://www.mee.gov.cn/hjzl/sthjzk/zghjzkgb/) | `{"limit":5}` |
| 生态环境标准文本<br>`cn_mee_standards` | 公开栏目<br>[生态环境部](https://www.mee.gov.cn/ywgz/fgbz/bz/bzwb/) | `{"limit":5}` |
| 空气质量报告附件<br>`cn_cnemc_reports` | 公开栏目<br>[中国环境监测总站](https://www.cnemc.cn/jcbg/kqzlzkbg/) | `{"limit":5}` |
| 灾害和安全生产统计<br>`cn_mem_disasters` | 公开栏目<br>[应急管理部](https://www.mem.gov.cn/gk/tjsj/) | `{"limit":5}` |
| 应急管理动态<br>`cn_mem_news` | 公开栏目<br>[应急管理部](https://www.mem.gov.cn/xw/bndt/) | `{"limit":5}` |
| 气象新闻<br>`cn_cma_news` | 公开栏目<br>[中国气象局](https://www.cma.gov.cn/2011xwzx/2011xqxxw/) | `{"limit":5}` |

## 交通能源

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 交通 · 公路水路运输量<br>`cn_mot_volumes` | 在线数据表<br>[交通运输部](https://www.mot.gov.cn/shuju/) | `{"limit":8}` |
| 交通 · 港口货物、集装箱吞吐量<br>`cn_mot_ports` | 在线数据表<br>[交通运输部](https://www.mot.gov.cn/shuju/) | `{"limit":8}` |
| 交通 · 公路水路交通固定资产投资<br>`cn_mot_investment` | 在线数据表<br>[交通运输部](https://www.mot.gov.cn/shuju/) | `{"limit":8}` |
| 邮政快递月度指标<br>`cn_post_monthly` | 在线数据表<br>[国家邮政局](https://www.spb.gov.cn/gjyzj/c100276/common_list.shtml) | `{"q":"快递"}` |
| 公路水路运输量<br>`cn_mot_road_water` | 公开栏目<br>[交通运输部](https://www.mot.gov.cn/shuju/tongjishuju/gonglushuilu/index.html) | `{"limit":5}` |
| 交通运输行业公报<br>`cn_mot_reports` | 公开栏目<br>[交通运输部](https://www.mot.gov.cn/shuju/fenxigongbao/hangyegongbao/index.html) | `{"limit":5}` |
| 交通运输公开数据<br>`cn_mot_public` | 公开栏目<br>[交通运输部](https://www.mot.gov.cn/shuju/shujukaifang/) | `{"limit":5}` |
| 邮政行业统计<br>`cn_spb_post` | 公开栏目<br>[国家邮政局](https://www.spb.gov.cn/gjyzj/c100276/common_list.shtml) | `{"limit":5}` |
| 能源与电力发布<br>`cn_nea_power` | 公开栏目<br>[国家能源局](https://www.nea.gov.cn/) | `{"limit":5}` |
| 年度公报 · 主要能源产品产量<br>`cn_annual_energy` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 货物运输量<br>`cn_annual_freight` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |
| 年度公报 · 旅客运输量<br>`cn_annual_passengers` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) | `{"year":2025,"limit":8}` |

## 农业农村

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 分省粮棉产量、播种面积与单产<br>`cn_crop_by_region` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"crop":"粮食","limit":8}` |
| 农产品批发价格指数<br>`cn_agri_indexes` | 结构化接口<br>[农业农村部](https://data.moa.gov.cn/nyb/pc/200zs.jsp) | `{"limit":20}` |
| 主要农产品批发均价<br>`cn_agri_wholesale` | 在线数据表<br>[农业农村部](https://scs.moa.gov.cn/jcyj/) | `{"limit":12}` |
| 农业普查公报<br>`cn_nbs_agricultural_census` | 公开栏目<br>[国家统计局](https://www.stats.gov.cn/sj/tjgb/nypcgb/) | `{"limit":5}` |
| 农产品监测预警<br>`cn_moa_prices` | 公开栏目<br>[农业农村部市场与信息化司](https://scs.moa.gov.cn/jcyj/) | `{"limit":5}` |
| 林草局公开动态<br>`cn_forestry_updates` | 公开栏目<br>[国家林业和草原局](https://www.forestry.gov.cn/) | `{"limit":5}` |
| 发布表 · 粮食播种面积与产量<br>`cn_archive_grain` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261211_1966059.html) | `{"limit":8}` |
| 发布表 · 棉花播种面积与产量<br>`cn_archive_cotton` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261225_1966157.html) | `{"limit":8}` |

## 民生保障

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 居民人均收支与消费占比<br>`cn_household_balance` | 本地分析<br>[国家统计局（本地计算）](https://www.stats.gov.cn/sj/) | `{"startYear":2018}` |
| 居民累计收支与名义、实际增速<br>`cn_income_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"limit":4}` |
| 城镇单位年平均工资对照<br>`cn_wage_compare` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"scope":"行业","sector":"非私营","limit":20}` |
| 近期数据 · 居民消费价格<br>`cn_latest_cpi` | 在线数据表<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/) | `{"limit":6}` |
| 居民消费价格涨跌幅序列<br>`cn_cpi_series` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/) | `{"q":"居民消费价格","limit":12}` |
| 医保统计数据<br>`cn_nhsa_insurance` | 公开栏目<br>[国家医疗保障局](https://www.nhsa.gov.cn/col/col7/index.html) | `{"limit":5}` |
| 体育场地与调查<br>`cn_sport_surveys` | 公开栏目<br>[国家体育总局](https://www.sport.gov.cn/n315/n329/index.html) | `{"limit":5}` |
| 发布表 · 居民消费价格<br>`cn_archive_cpi` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202612/t20261209_1966050.html) | `{"limit":8}` |
| 发布表 · 居民收入与消费支出<br>`cn_archive_income` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965612.html) | `{"limit":8}` |
| 发布表 · 农民工监测调查<br>`cn_archive_livelihood` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202604/t20260430_1963472.html) | `{"limit":8}` |
| 发布表 · 城镇单位就业人员工资<br>`cn_archive_wage` | 随附数据<br>[国家统计局](https://www.stats.gov.cn/sj/zxfb/202605/t20260515_1963707.html) | `{"limit":8}` |

## 港澳

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 澳门政府新闻<br>`cn_macau_news` | 公开栏目<br>[澳门特区政府门户网站](https://www.gov.mo/zh-hans/news/) | `{"limit":5}` |
| 香港公开数据集索引<br>`cn_hk_datasets` | 在线目录<br>[香港政府资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) | `{"q":"weather"}` |
| 香港数据集资源与许可<br>`cn_hk_resources` | 在线目录<br>[香港政府资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) | `{"id":"hk-hko-rss-current-weather-report"}` |
| 香港开放数据主题<br>`cn_hk_groups` | 在线目录<br>[香港政府资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) | `{"limit":8}` |
| 香港按主题查数据集<br>`cn_hk_group_datasets` | 在线目录<br>[香港政府资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) | `{"id":"population"}` |
| 香港开放数据提供机构<br>`cn_hk_publishers` | 在线目录<br>[香港政府资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) | `{"limit":8}` |
| 香港按提供机构查数据集<br>`cn_hk_organization_datasets` | 在线目录<br>[香港政府资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) | `{"id":"hk-hko"}` |
| 香港 · 九天天气预报<br>`cn_hko_forecast` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港 · 本港地区天气预报<br>`cn_hko_local` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港 · 观测站气温<br>`cn_hko_conditions` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港 · 过去一小时雨量<br>`cn_hko_rain` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港 · 天气警告摘要<br>`cn_hko_warnings` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港 · 天气警告详情<br>`cn_hko_warning_text` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港 · 特别天气提示<br>`cn_hko_special` | 结构化接口<br>[香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) | `{"limit":10}` |
| 香港金管局 · 港元汇率与有效汇率指数<br>`cn_hkma_fx` | 结构化接口<br>[香港金融管理局](https://apidocs.hkma.gov.hk/) | `{"limit":5}` |
| 香港金管局 · 港元同业拆息<br>`cn_hkma_hibor` | 结构化接口<br>[香港金融管理局](https://apidocs.hkma.gov.hk/) | `{"limit":5}` |
| 香港金管局 · 银行体系流动资金每日数字<br>`cn_hkma_liquidity` | 结构化接口<br>[香港金融管理局](https://apidocs.hkma.gov.hk/) | `{"limit":5}` |
| 香港统计处 · 按性别及年龄组别的人口<br>`cn_hk_stats_population` | 结构化接口<br>[香港政府统计处](https://www.censtatd.gov.hk/sc/web_table.html?id=110-01001) | `{"limit":6}` |
| 香港统计处 · 本地生产总值与平减指数<br>`cn_hk_stats_gdp` | 结构化接口<br>[香港政府统计处](https://www.censtatd.gov.hk/sc/web_table.html?id=310-31001) | `{"limit":6}` |
| 香港统计处 · 消费物价指数<br>`cn_hk_stats_cpi` | 结构化接口<br>[香港政府统计处](https://www.censtatd.gov.hk/sc/web_table.html?id=510-60001) | `{"limit":6}` |
| 香港统计处 · 劳动力与失业统计<br>`cn_hk_stats_labour` | 结构化接口<br>[香港政府统计处](https://www.censtatd.gov.hk/sc/web_table.html?id=210-06101) | `{"limit":6}` |
| 香港港铁列车到站<br>`cn_hk_mtr` | 结构化接口<br>[港铁公司（香港开放数据）](https://data.gov.hk/sc-data/dataset/mtr-data2-nexttrain-data) | `{"line":"TWL","station":"CEN"}` |

## 国际对照

| 查询 | 类型和出处 | 示例参数 |
|---|---|---|
| 中国国际对照指标表<br>`cn_wdi_catalog` | 入口导航<br>[世界银行 WDI](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures) | `{"q":"GDP"}` |
| WDI 指标口径与来源<br>`cn_wdi_metadata` | 结构化接口<br>[世界银行 WDI](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures) | `{"indicator":"NY.GDP.MKTP.CD"}` |
| 中国及港澳 · WDI 年度序列<br>`cn_wdi_series` | 结构化接口<br>[世界银行 WDI](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures) | `{"indicator":"NY.GDP.MKTP.CD","startYear":2015,"endYear":2025,"limit":12}` |
