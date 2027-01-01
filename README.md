# 观数 · China Gov Open Data MCP

[English](README.en.md) · [下载运行包](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/latest) · [工具目录](docs/tools.md) · [接入指南](docs/clients.md) · [口径与出处](docs/data.md) · [测试记录](docs/verification.md)

把中国公开统计表、政策法规、国家标准、政府采购与气象数据接入 AI 客户端。支持 **MCP、TypeScript SDK、命令行和本地查询台**。可以直接问“过去一年，电解铜的旬度价格怎么变了？”也可以把每次查询的参数、结果和原始出处一起保存。

**350 项只读查询 · 181 项联网 · 169 项离线 · 678 张随附统计表 · 使用现有工具无需 API Key**

![观数查询台显示国家统计局流通领域电解铜旬度价格，附原文与导出](docs/explorer.png)

> 独立开源项目，与政府部门没有隶属关系。上图数据引自[国家统计局网站](https://www.stats.gov.cn/sj/zxfb/202612/t20261223_1966146.html)。数值是该期流通领域监测价，报告日期和观察期分列。工具数按查询功能统计，同一机构可以有多项工具。

## 三分钟上手

### 下载即用

先安装 [Node.js](https://nodejs.org/) 22.14 或更高版本。下载 [v1.0.0 免装依赖版 ZIP](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/download/v1.0.0/china-gov-open-data-mcp-1.0.0-ready.zip) 并完整解压。

- **Windows** 双击 `启动查询台.cmd`。保持命令行窗口打开，按 Ctrl+C 结束。
- **macOS / Linux** 在解压目录执行 `node ready/cli.mjs web --open`。
- **接入 AI 客户端** 执行 `node ready/cli.mjs config codex`，也可以将最后一个名称换成 `claude`、`cursor` 或 `vscode`。命令按实际安装路径生成配置，不修改本机设置。
- **离线** 执行 `node ready/cli.mjs web --offline --open`。查询台只列入不需要网络的功能。

### 从源码运行

```sh
git clone https://github.com/FelixJiashengFu/china-gov-open-data-mcp.git
cd china-gov-open-data-mcp
npm ci
npm run build
node dist/cli.js doctor
npm run explore
```

命令示例使用源码版的 `dist/cli.js`。下载版请换成 `ready/cli.mjs`。直接运行且不带参数时服务通过 stdio 等待 MCP 客户端请求，终端不会显示菜单。

## 可以问什么

| 任务 | 建议起点 | 如何核对 |
|---|---|---|
| 比较电解铜、铝锭和螺纹钢 | `cn_material_prices`、`cn_material_movers` | 检查规格、元/吨和上中下旬。涨跌额与百分比各有一列 |
| 跟踪 GDP、PMI、通胀和社零 | `cn_annual_series`、`cn_macro_panel`、`cn_latest_cpi` | 区分首发值、最终核实值、当月数和累计数 |
| 省区市人口、研发、教育对比 | `cn_region_compare`、`cn_rd_by_region`、`cn_edu_province_graduate_students` | 人口七普、经济五普、2024 教育统计和 2025 科技经费的年份不同 |
| M2、社融、国债与人民币汇率 | `cn_pbc_series`、`cn_yield_sovereign`、`cn_safe_parity` | 人民币中间价保留每百单位的标价方向及折算结果 |
| 国际收支、进出口与港口吞吐量 | `cn_safe_balance`、`cn_annual_exports`、`cn_mot_ports` | 工作簿可选工作表和列范围，空白不会被填成 0 |
| 查找产业政策与国标 | `cn_policy_ministries`、`cn_regulation_search`、`cn_standard_search` | 核正文、文号、状态和施行日。标准仅提供题录 |
| 查实验室设备采购 | `cn_procurement_search`、`cn_document_read` | 先检索，再检查更正、中标及终止公告 |
| 天气、预警、空气质量与水质 | `cn_weather_forecast`、`cn_weather_warnings`、`cn_mee_water` | 以主管部门当时发布的信息为准 |
| 香港、澳门与国际对照 | `cn_hk_stats_gdp`、`cn_macau_news`、`cn_wdi_series` | 香港统计处、澳门政府新闻、世界银行的覆盖范围分别标注 |

[查看全部 350 项查询及可运行示例](docs/tools.md) · [JSON Schema 目录](docs/catalog.json)

## MCP

默认 **精简模式** 仅注册 5 个工具，让模型按需搜索。完整数据能力不受影响。

| 工具 | 功能 |
|---|---|
| `cn_search` | 按关键词、主题、数据源、类型筛选 |
| `cn_sources` | 浏览发布机构和它们提供的查询 |
| `cn_describe` | 返回具体参数、限制和可运行的示例 |
| `cn_query` | 执行一次查询，返回数据、来源和注意事项 |
| `cn_batch` | 顺序执行最多 5 个查询，逐项保留错误 |

例如向 `cn_query` 传入以下参数。

```json
{
  "name": "cn_material_prices",
  "args": { "q": "电解铜", "limit": 12 }
}
```

需要直接调用每项工具时加 `--tool-mode full`。也可以用 `--topics 财政金融,外贸外汇` 只注册业务所需的工具。HTTP 服务通过 `node dist/cli.js http --port 8765` 启动，地址为 `http://127.0.0.1:8765/mcp`，固定监听本机。详见[配置及示例对话](docs/clients.md)。

## 命令行

```sh
node dist/cli.js search 钢铁
node dist/cli.js describe cn_standard_search
node dist/cli.js run cn_region_compare '{"regions":["广东","江苏","四川"],"metrics":["population","schoolYears"]}'
node dist/cli.js run cn_material_prices '{"q":"电解铜","limit":34}' --format csv
node dist/cli.js run cn_policy_ministries '{"q":"新材料","limit":5}'
node dist/cli.js example cn_house_price_series --offline --format md
```

使用 PowerShell 7 或 Bash，可用单引号保护 JSON。也可用 `-` 从标准输入读取。默认返回 JSON，CSV 适合表格处理，完整表头、来源和说明以 JSON 为准。

## TypeScript SDK

仓库附带 Node ESM 包和类型声明。无需启动 MCP 即可使用。v1.0.0 通过 GitHub Release 分发，未发布到 npm 公共注册表。

```sh
npm install https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/download/v1.0.0/china-gov-open-data-mcp-1.0.0.tgz
```

```ts
import { createClient, toCSV } from 'china-gov-open-data-mcp'

const cn = createClient({ offline: true })
const prices = await cn.query('cn_material_prices', { q: '电解铜', limit: 6 })
console.table(prices.rows)
console.log(prices.sources)
console.log(toCSV(prices))
```

`query` 提供所有工具名和输入参数的静态类型，常用指标提供行类型。动态输入用 `run(name, args)`。支持 `search`、`describe`、`catalog`、`sources`、`batch`、`clearCache` 和取消请求。参见 [SDK 示例](examples/sdk.mjs) 和 [TypeScript 示例](examples/typed.ts)。

## 数据边界

| 获取方式 | 查询数 | 范围 |
|---|---:|---|
| 结构化接口 | 34 | JSON 等结构化响应，包括公开网页使用的数据请求 |
| 在线数据表 | 62 | 统计报表、官方网页表格、Excel 和明确标识的正文数值 |
| 公开栏目 | 75 | 文件、法规、公告、国标题录与统计发布 |
| 在线目录 | 10 | 年鉴图片、开放数据集和下载链接等元数据 |
| 随附数据 | 162 | 统计公报、月报、人口与经济普查、教育统计等历史切片 |
| 本地分析 | 5 | 计算地区排序、旬价涨跌、房价涨平跌城市数、宏观指标对照 |
| 入口导航 | 2 | 地方统计局与国际指标索引 |

部分来源没有承诺稳定的公开开发接口。本项目仅查询公开可读内容，不绕过登录、验证码或授权。暂不提供国家统计局全部指标的任意历史查询，也不把 JPG 或 PDF 链接当作表格数值。**离线表有固定截止期，不会自动更新**。来源、版本、适用地区和采集限制见[数据说明](docs/data.md)。

## 测试与维护

```sh
npm test
npm run verify
npm run verify -- --live --out verification.local.json
npm run bundle
```

`npm test` 与 `npm run verify` 不访问外部数据源。`--live` 会用各工具的公开示例访问多个官方站点。详见[测试记录](docs/verification.md)和[维护指南](CONTRIBUTING.md)。

## 来源与许可

设计灵感来自 [lzinga/us-gov-open-data-mcp](https://github.com/lzinga/us-gov-open-data-mcp)。本仓库独立实现中文适配器、数据整理、查询台与测试。代码使用 [MIT](LICENSE)。政府数据、网页内容、标准、附件以及第三方开源组件各自适用其来源条款，详见 [NOTICE.md](NOTICE.md)。
