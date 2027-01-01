# 客户端接入与查询示例

[回首页](../README.md) · [全部工具](tools.md) · [数据口径](data.md)

## 选择入口

最简便的长期用法是 stdio。客户端负责启动和停止本地 Node 进程，无需常驻 HTTP 服务。不要把输出的配置整段覆盖到已有设置，合并 `china-data` 一项即可。目录移动后请重新生成。

| 目标 | 解压目录中执行 | 配置位置 |
|---|---|---|
| [Codex](https://developers.openai.com/codex/mcp/) | `node ready/cli.mjs config codex` | `config.toml` 中的 `[mcp_servers.china-data]` |
| [Claude Desktop](https://modelcontextprotocol.io/docs/develop/connect-local-servers) | `node ready/cli.mjs config claude` | 本地 MCP 配置的 `mcpServers` |
| [Cursor 兼容客户端](https://cursor.com/docs/mcp) | `node ready/cli.mjs config cursor` | `mcp.json` 的 `mcpServers` |
| [VS Code](https://code.visualstudio.com/docs/copilot/customization/mcp-servers) | `node ready/cli.mjs config vscode` | 用户或工作区 `mcp.json` 的 `servers` |

从源码构建的用户把 `ready/cli.mjs` 改成 `dist/cli.js`。本地进程要求 Node.js 22.14+。如果你直接用终端启动 stdio 服务，会看到它等待输入，这是预期行为。想查看图表请使用 `web --open`。

### 命令行生成配置

```sh
node ready/cli.mjs config codex
node ready/cli.mjs config claude --offline
node ready/cli.mjs config vscode --topics 财政金融,经济产业
```

若使用 Codex CLI，在解压根目录执行下面的命令也可注册服务器。该操作会修改用户自己的 Codex 配置，应由希望启用它的用户执行。

```powershell
codex mcp add china-data -- node "$((Resolve-Path -LiteralPath '.\ready\cli.mjs').Path)"
```

```sh
codex mcp add china-data -- node "$PWD/ready/cli.mjs"
```

### HTTP 接入

```sh
node ready/cli.mjs http --port 8765
```

将支持 Streamable HTTP 的本机客户端指向 `http://127.0.0.1:8765/mcp`。`web --port 8765` 在同一端口上额外提供查询台。`--port 0` 自动选择空闲端口。`web` 未指定端口时也会自动选择空闲端口，请以终端实际显示地址为准。

服务只监听 `127.0.0.1`，校验 Host 和浏览器 Origin，不提供远程登录、多用户隔离或公网鉴权。不要用隧道、端口转发或反向代理直接将它暴露给他人。默认 stdio 不打开网络监听端口。

## 精简模式如何查询

1. 用 `cn_search` 传入 `{"q":"铜价"}`，优先使用短关键词。也可以按 `topic`、`kind`、`publisher` 过滤。
2. 用 `cn_describe` 传入 `{"name":"cn_material_prices"}`。查看参数范围、示例和来源。
3. 用 `cn_query` 执行目标函数。`args` 为对象，无需把 JSON 再转成字符串。

```json
{
  "name": "cn_material_prices",
  "args": { "q": "电解铜", "from": "2026-10-01", "to": "2026-12-31", "limit": 20 }
}
```

批量比较用 `cn_batch`，只放 1 至 5 个短查询。

```json
{
  "calls": [
    {"name":"cn_annual_series","args":{"indicator":"gdp","startYear":2025}},
    {"name":"cn_annual_series","args":{"indicator":"gdp","startYear":2025,"revision":"final2025"}}
  ]
}
```

完整模式直接调用 `cn_annual_series` 等工具，无需 `cn_query` 包装。`--topics` 也会切换为直接调用模式。可用主题见[目录](tools.md)。环境变量 `CN_DATA_OFFLINE=1` 或命令行 `--offline` 会禁用外部数据请求。

## 可直接复制的提问

- 使用 `cn_material_compare` 比较最近收录的 34 期电解铜、铝锭和螺纹钢。给出共同基期、首末价格和缺期，注明相对指数是本地计算值。
- 使用 `cn_house_compare` 比较北京、上海、成都二手房的同比指数，把 100 的含义、观察月和每月原文列清楚。
- 从国家统计局的旬报中找出电解铜 1# 最近八期价格。按观察期排序，列明规格、单位、较上期涨跌幅和每一期原始出处。
- 对比广东、江苏、四川的常住人口、65 岁及以上人口占比和平均受教育年限。只用第七次人口普查，不要外推为当前人口。
- 比较 2025 年国内生产总值年度公报和最终核实公告。列出发布日期、差额与各自来源。
- 查“实验室仪器”近 30 天的政府采购公告。区分招标、中标、成交、更正。只根据实际返回的公告说明覆盖范围。
- 找出钢铁行业相关国家标准和部门文件。把题录状态、发布日期、实施日期和原文分开列出。
- 用人民银行 2026 年货币供应量表提取 M2。只保留已发布月份，将空白保留为空值。

## 资源和提示词

`cn-data://overview` 是整体规模与当前模式。`cn-data://catalog` 是名称和类型。`cn-data://sources` 按机构分组，`cn-data://examples` 包含可运行的样例。支持提示词的客户端可使用 `research_china`、`compare_series`、`compare_regions` 和 `trace_policy`，参数均为 `question`。

## 本地查询台

按 `/` 定位到搜索框，输入“铜价”“剪刀差”“工资”或工具名，回车打开第一项。目录按钮可按发布机构过滤。按星号收藏工具，点“保存方案”同时记录参数。切换电脑、浏览器或端口前，在“我的方案”导出 JSON。文件内附查询参数，请检查其中是否有敏感内容。导入只添加当前目录可用且名称未重复的方案，不会执行。

点图表中的方向键或轻触数据点读数。选择“近 6 期”等选项仅改变图表范围。数据表的放大镜只筛选当前页，点列名轮换排序。查看“口径与来源”和 JSON 时保留原始响应。导出可选当前表格、原始页或全部离线匹配行，最多 5,000 行。全部导出采用上次运行时的表单条件，忽略当前页码、页内搜索和排序。CSV、TSV 适合电子表格，完整元数据请选 JSON。

“调用代码”使用当前表单内容，可选择 MCP、TypeScript、Bash、PowerShell 和参数 JSON。“接入 MCP”提供当前本地端口对应的配置。更多例子见[对比与分析](analysis.md)。

## 常见问题

| 现象 | 处理 |
|---|---|
| 客户端只看到 5 个工具 | 这是默认的精简模式。先调用 `cn_search`，或改用 `--tool-mode full` |
| 结果过大 | 降低 `limit`，Excel 表可降低 `width` 并改变 `column`。单个 MCP 结果默认上限 128 KiB |
| 官网超时、验证码、HTTP 403 | 保留错误提示，稍后重试或直接打开原始入口。可查相应的历史快照 |
| 目录有条目却没有数值 | 查看 `kind`。年鉴图片、政策附件和开放数据集目录只提供索引 |
| 出现 SCHEMA_CHANGED | 返回结构和解析器预期不符。不要当成空数据。请附工具名、非敏感参数和原页 URL 报告 |
| 需要查看全量表格 | 使用 `cn_table_catalog` 取 id 和 table，再用 `cn_stat_table` 分页。查询台的“导出”可选择全部离线匹配行，CLI 使用 `--all`，SDK 使用 `collect`。MCP 和联网请求保留分页 |
