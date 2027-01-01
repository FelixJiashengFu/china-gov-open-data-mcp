# 版本记录

## [v1.1.0](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/tag/v1.1.0) · 2027-01-01

### 查询台

- 以中国政府网标准五星红旗图案作为页头背景，配合红金配色，保留独立开源项目标识。桌面和手机共用同一套本地资源。
- 支持多条走势、共同基期、时间范围、缺期断线、键盘读数、区间统计和带出处的 SVG 下载。
- 新增发布机构筛选、参数方案保存与导入导出、表格按列搜索与排序、原表跳转、复制到电子表格和四种文件格式。

### 数据与接口

- [新增 20 项离线查询](docs/analysis.md)，共 370 项，含 181 项联网、189 项离线。沿用 678 张随附统计表。
- SDK 新增 `collect` 和 `toTSV`。CLI 新增 `batch`、`--all` 和 `--format tsv`。MCP 增加 `compare_series` 提示词，默认仍为 5 个发现与查询工具。
- 便携版新增 macOS 启动脚本。查询台与 ZIP 共用资源清单。

### 修复

- [#1](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/pull/1) 修正工业月报复合规格的计量单位，感谢 [ZhangJing-gugugaga](https://github.com/ZhangJing-gugugaga)。
- 交通运输部行业公报改用官网列出的完整栏目地址。多来源导出不再将最后一条来源误列为一行数据的唯一出处。

## [v1.0.0](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/tag/v1.0.0) · 2027-01-01

首次发布 MCP、TypeScript SDK、CLI 和本地查询台，包含 350 项只读查询。
