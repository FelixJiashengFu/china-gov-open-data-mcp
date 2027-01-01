# 数据来源与统计口径

[回首页](../README.md) · [查询目录](tools.md) · [版本验收](verification.md)

## 读懂一条结果

每项查询都返回 `tool`、`publisher`、`kind`、`rows`、`count`、`sources`、`generatedAt` 和 `notes`。有分页时还会出现 `pagination`。对工作簿、分组和混合口径，先查看 `meta` 中的表头、单位和范围。

| 字段 | 含义 |
|---|---|
| `period`、`year` 或原表时点 | 统计对象的观察期。以文字表头为准 |
| `published` 或文章 `date` | 官方发布或栏目显示日期。部分栏目只能从 URL 推断日期 |
| `sources[].retrievedAt` | 本项目采集或首次获取响应的时间。对 reference 表示导航记录时间 |
| `sources[].mode` | live 联网获取，cache 命中临时缓存，snapshot 随附数据，reference 参考入口 |
| `generatedAt` | 本次工具生成结果的 UTC 时间，不能当作数据更新时间 |
| `count`、`pagination.total` | 当页返回数量与本次范围内总数，不代表官方所有历史记录 |

**查询范围**。默认 `page=1`。支持 `sourcePage` 的工具另有官网页码，用于指定读取官网的哪一页。普通分页只切分该次读取的结果。`q` 在本地筛选时忽略大小写、全半角和空白，多个词按同时命中处理。官网搜索按其自身搜索逻辑进行。分类名称指业务用途，不等于机构数量。`channel=web` 包括开放网站的内部展示接口，未承诺长期兼容。

## 数据类型和来源

| 来源 | 读取方式与范围 |
|---|---|
| [国家统计局数据发布](https://www.stats.gov.cn/sj/zxfb/) | 近期表格读取前 3 个栏目页中的首个主题匹配，按文章内的表序号提取。网页重复的移动端副本仅取一份 |
| [国家统计年鉴](https://www.stats.gov.cn/sj/ndsj/) 与 [中国人口普查年鉴 2020](https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/indexch.htm) | 按出版年查图表及指标解释的原始链接。未提供数值的图片表不做 OCR |
| [中国政府网](https://www.gov.cn/zhengce/) · [司法部](https://xzfg.moj.gov.cn/search2.html) · [国家标准全文公开系统](https://openstd.samr.gov.cn/bzgk/std/index) | 政府网站搜索、行政法规检索与正文、国标题录。`cn_document_read` 只处理白名单内匹配的文章路径。国标不下载受限正文 |
| [中国政府采购网](https://www.ccgp.gov.cn/cggg/) | 按标题、时间、采购人、类型或品目检索，也可浏览中央或地方单类公告。公告可能有后续更正 |
| [人民银行](https://www.pbc.gov.cn/diaochatongjisi/116219/116319/index.html) | 从官方年度目录逐层选表。缺少某一历史表时会报错。M1 从 2025 年 1 月起使用修订口径。社融流量与存量分别计量 |
| [财政部国库司](https://gks.mof.gov.cn/tongjishuju/) · [地方政府债务](https://zwgls.mof.gov.cn/tjsj/) | 财政预算工具按明确的中文指标名、金额单位及同比用语提取。正文未明确的值不猜测 |
| [国家外汇管理局](https://www.safe.gov.cn/safe/tjsj1/index.html) | 读取公开的 XLSX 文件。`attachment` 选择附件，`sheet=0` 列出可见工作表，`column` 指定从 1 开始的显示列。只读缓存数值，保留表内单位。请对照原表的百分比格式、脚注和币种 |
| [人民币中间价说明](https://www.safe.gov.cn/safe/rmbhlzjj/index.html) · [中债历史曲线](https://yield.chinabond.com.cn/cbweb-pbc-web/pbc/historyQuery) | `quotePer100` 沿用直接或间接标价。`cnyPerUnit` 统一按每一单位外币折算人民币。非交易日可能没有记录 |
| [农业农村部](https://data.moa.gov.cn/nyb/pc/200zs.jsp) · [交通运输部](https://www.mot.gov.cn/shuju/) · [邮政局](https://www.spb.gov.cn/gjyzj/c100276/common_list.shtml) | 价格指数、监测日报、运输量、港口吞吐量、投资和邮政统计。实物单价、指数、当月数、累计数不可混用 |
| [中央气象台](https://www.nmc.cn/publish/forecast.html) · [生态环境部](https://www.mee.gov.cn/hjzl/) | 先查地区及站点，再取实况、预报、空气质量与气候。未返回天气值和 9999 等缺测标记按缺失处理。预警列表不可替代应急通知 |
| [国家统计局地方网站导航](https://www.stats.gov.cn/xglj/tjj/) · [深圳开放平台](https://opendata.sz.gov.cn/) | 31 省区市均有官方导航及人口、教育等快照。地方栏目另覆盖北京、辽宁、上海、福建、湖北、广东、宁夏、新疆。深圳只列首页给出的数据集元数据 |
| [香港资料一线通](https://data.gov.hk/en/help/ckan-api-development-guide) · [香港天文台](https://www.hko.gov.hk/sc/abouthko/opendata_intro.htm) · [香港金管局](https://apidocs.hkma.gov.hk/) · [香港统计处](https://www.censtatd.gov.hk/sc/web_table.html?id=310-31001) · [澳门政府门户](https://www.gov.mo/zh-hans/news/) | 港澳数据按各自来源口径分开。香港 CKAN 部分目录只提供一个窗口，也包括非政府提供方。港铁数据提供方单列。澳门覆盖政府新闻栏目 |
| [世界银行指标 API](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures) | 独立的国际对照补充，采用 CHN、HKG、MAC 各自的代码与观察口径，不能与国内来源直接拼接或加总 |

完整站点、工具字段和可运行参数见 [catalog.json](catalog.json)。[栏目清单](../data/feeds.json) 保存了各机关与地区入口和路径规则。

## 固定快照

数据引自[国家统计局网站 www.stats.gov.cn](https://www.stats.gov.cn/)和[教育部门户网站 www.moe.gov.cn](https://www.moe.gov.cn/jyb_sjzl/moe_560/2024/)。共 285 份发布和 678 张提取表，包括表头与空格在内共 18,591 行。行数不等于独立观测数量。

- **国家统计局**。180 份发布，573 张表。含 2018–2025 年[年度统计公报](https://www.stats.gov.cn/sj/tjgb/ndtjgb/)、2020 年第七次人口普查第三至六号公报、2023 年第五次经济普查第二至七号公报，以及 2026 年发布的部分专题表。
- **教育部**。2024 年教育统计数据中，全国 60 张、分地区 45 张。官网采集时从 HTTPS 重定向到 HTTP。程序运行时不自动降低网络连接安全级别。使用这批表时应注意其采集链路和表内注释，重要数值请复查官网。
- **观察期差异**。34 份重要生产资料旬报共 1,700 行。70 城住宅 12 期共 1,680 个城市与市场组合。数据按发布窗口选取，首尾可跨年。每次查询以返回的 `period` 为准。
- **版本差异**。2025 年 GDP [年度公报](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html)为 1,401,879 亿元，[最终核实公告](https://www.stats.gov.cn/sj/zxfb/202612/t20261228_1966164.html)为 1,400,573 亿元。`cn_annual_series` 默认返回历次年度公报，`revision=final2025` 只替换该年 GDP 或实际增长率。该功能没有构造全部年份的统一修订序列。
- **地理范围**。七普全国人口包含现役军人，31 个省份合计不等于全国总数。五经普法人单位和就业是 2023 年末第二、三产业口径。人口年龄指标中，65 岁及以上是 60 岁及以上的子集。
- **派生计算**。房价涨平跌城市数按公开的指数显示值与 100 比较，城市不加权。生产资料排行使用原表较上期涨跌幅。未公布月份、非适用项和异常单元格不插值。

## 复核与再生成

[manifest.json](../data/manifest.json) 按文档列出 ID、标题、来源网址和采集时间。`data/nbs.json.gz`、`data/education.json.gz` 解压后是 UTF-8 JSON 数组，无需数据库。每项下的 `tables` 数组顺序对应目录表号，`rows` 保留字符串单元格。合并单元格的值只出现在起始格。引文脚注与表格排版以原件为准。

`scripts/snapshot.py` 用于处理已保存的官方页面，不自动访问互联网。需要 Python 3.11+、Beautiful Soup 4 与 lxml。把获准使用的公开原页按清单 id 命名为不带扩展名的 UTF-8 文件，放入单独目录后执行以下命令。

```sh
python scripts/snapshot.py ./saved-pages --output ./work/rebuilt
```

生成结果需要人工检查表头、单位、首尾日期、缺失值和统计修订。清单中的抓取时间应对应所用原页。对新抓取的内容使用 `--manifest` 指向含新采集时间的清单，避免沿用旧时间。数据文件不会在后台更新，也不会收集用户的查询历史。

## 比较与导出

[新增分析说明](analysis.md)列出了共同基期、缺期、年度公报口径、行业分母及教育统计的逐项处理。按统计期筛选时请在表内选择相应列。查询表单中的日期范围以各工具说明为准，部分日期指发布日期。

CSV 和 TSV 保留电子表格所需的列，含符号的外部文本会进行公式防护。来源唯一时列出来源网址。多源计算若没有唯一原文，则在 `sourceUrls` 列保留可用来源集。精确复核使用 JSON 的 `sources`、`meta`、`notes` 及原文。SDK 的 `collect` 从第一页读取本地结果，超过 5,000 行会明确报错，不返回截断结果。
