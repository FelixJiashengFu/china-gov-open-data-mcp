# 开发和维护

使用 Node.js 22.14+。执行 `npm ci`、`npm run build`、`npm test`。测试默认离线。`npm run explore` 打开本机查询台。

1. 在 `src/providers` 为新数据源定义名称、主题、类型、示例、严格输入和输出解析。已知地址在适配器中构造，不提供通用 URL 代理。页面内容只作数据处理。
2. 在 `src/catalog.ts` 注册。`kind` 描述工具返回的内容，`channel` 描述获取方式。优先提供能直接回答问题的查询，明确表格、栏目、目录、快照和派生分析的区别。
3. 通过 `Context` 发起读取，以保留有界超时、请求节流、响应大小限制、来源链接和缓存时间。不要植入用户账号、API 密钥、浏览器会话或私有路径。遇到访问限制时返回明确错误。
4. 添加最小的自建响应样例、失败路径测试和来源说明。每一次统计修订都要保留原时点与新版口径。不要把单位、空白或长宽表转换交给推测。
5. 执行 `npm run contracts` 和 `npm run docs` 生成完整输入类型、目录及参数。注册表发生变化时同步更新文档和版本验收断言。提交前跑 `npm run check`、`npm test` 和 `npm run verify`。
6. `npm run verify -- --live --only cn_工具前缀` 用于显式联网验证。完整检查请减少重复运行，尊重来源站负载。不要提交真实个人信息、临时返回正文或本机配置。

## 工程结构

| 路径 | 职责 |
|---|---|
| `src/core.ts` · `src/catalog.ts` | 注册、统一返回契约、检索与筛选 |
| `src/http.ts` · `src/html.ts` · `src/xlsx.ts` | HTTPS、HTML/GBK、工作簿和来源记录 |
| `src/providers` | 各数据源、固定快照和本地指标计算 |
| `src/index.ts` · `src/contracts.ts` | SDK 入口和自动生成的输入类型 |
| `src/mcp.ts` · `src/local.ts` · `src/cli.ts` | MCP、仅本机服务与命令行 |
| `web` | 不依赖前端框架的本地查询台 |
| `data` · `docs` | 带来源的统计表、目录、接入和验收说明 |

开发参考来自 [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)、[Zod JSON Schema](https://zod.dev/json-schema)、[Node.js HTTPS](https://nodejs.org/api/https.html)、[htmlparser2](https://github.com/fb55/htmlparser2) 和 [SpreadsheetML](https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/how-to-retrieve-the-values-of-cells-in-a-spreadsheet)。

## 打包

`npm run release:zip` 生成便携运行版，打包范围由 `scripts/zip.mjs` 的白名单确定。`npm pack` 生成 Node.js SDK 安装包。请在一个空目录中分别执行 CLI 自检、MCP 客户端调用和 TypeScript 导入。发布文件时一并提供校验值。项目不要求云服务或付费订阅。

## 查询台与发布前复查

`npm run test:web` 使用 playwright-core 调用已安装的 Google Chrome，可通过 `CHROME_PATH` 指定浏览器。测试脚本只访问本机服务，使用临时浏览器上下文和内存剪贴板。请勿将个人浏览器配置带入测试。

- `src/local.ts` 的路由清单同时用于 ZIP 打包。新增前端资源时补全 MIME 类型并验证打包后的真实页面。
- 在干净目录解压便携版，执行 `node ready/cli.mjs doctor`。将 `CN_DATA_TEST_CLI` 指向该 CLI 的绝对路径复跑 `npm test`，将 `CN_DATA_WEB_URL` 指向运行中的本机查询台复跑 `npm run test:web`。
- 安装本地 tgz 后执行 SDK 示例、编译 TypeScript 示例，检查版本号、目录与生成文件。发布时保留原始验证记录和失败项复查结果，确保下载资产与校验文件一致。
