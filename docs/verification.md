# v1.1.0 验收记录

验证日期为 2027 年 1 月 1 日（UTC）。[完整工具目录](tools.md) · [新增查询与口径](analysis.md) · [上一版验收](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/blob/v1.0.0/docs/verification.md)

| 检查 | 结果 |
|---|---|
| 注册表 | 370 个唯一名称，181 项联网，189 项离线。保留 v1.0.0 的 350 个工具名 |
| 离线示例 | 189 项全部返回记录与来源，覆盖 171 项随附数据、16 项本地分析和 2 项入口导航 |
| [第一轮完整检查](verification.json) | 369 项非空，交通运输部行业公报 `cn_mot_reports` 旧入口返回 NOT_FOUND |
| [修复后单项复查](recheck.json) | 使用[交通运输部数据页](https://www.mot.gov.cn/shuju/)列出的[行业公报入口](https://www.mot.gov.cn/shuju/fenxigongbao/hangyegongbao/index.html)，示例返回 5 条 |
| 合并两次记录 | 370 项示例均取得过非空结果。该结论限于测试时点和示例参数 |
| 核心自动化测试 | macOS arm64，Node.js 22.14.0、24.24.0 和 26.15.1，各 44 项通过 |
| MCP 官方客户端 | stdio 精简、完整、主题与离线模式，以及本机 Streamable HTTP。覆盖批量、来源、资源、提示词、5 品种 × 34 期对比 |
| 浏览器回归 | 无头 Chrome 下 6 组通过。320、390、768、861、1024、1440 像素视口。检查图表按键、缺期、搜索、多选、方案、取消、排序、分页和导出 |
| 目录渲染 | 320 和 1440 像素分别运行 189 个离线示例，核对行数与整页宽度。320 像素打开 181 个联网工具均未自动提交查询 |
| 自动无障碍检查 | 以 axe-core 检查桌面首页、对比结果、多选和窄屏目录四个场景，未报告所测规则的违规项。未做真机读屏测试 |

## 数据复核

- 按原表校验生产资料的规格、报价和共同基期，遇到重名规格、没有共同报价和区间单点时分别测试。核对 34 期每期 50 个品种，按 70 城原始指数复算两类住宅、两种基准、12 期的涨平跌城市数。
- 将教育部 2024 年六个学段的 31 个省区市记录逐项相加。在校生、其中女生、招生和毕（结）业生 24 组汇总数均与各表全国总计一致。
- 覆盖工业计量单位、分行业累计利润率、价格涨幅差方向、名义与实际增速、GDP 首发及核实口径、跨年累计数、缺失值、电子表格转义、1,700 行完整导出和取消请求。

网络检查按来源分组限速，允许缓存复用。工具数量不代表独立站点或 API 数量。`host` 为参考页域名，`evidence` 记录 live、cache、snapshot 或 reference。报告仅含状态、时长、记录数和来源方式，不保存在线返回的原始正文。自动化测试使用的模拟响应与联网记录分开。

本次在 macOS 运行，未在 Windows、Linux、真机手机或每种第三方桌面客户端上实测。上游页面、公开接口和访问策略会变化。

## 复现

```sh
npm ci
npm run check
npm test
npm run test:web
npm run verify
npm run verify -- --live --out verification.local.json
```

浏览器测试使用本机 Chrome 或 `CHROME_PATH` 指定的 Chromium 可执行文件。可用 `CN_DATA_WEB_URL` 指向本机正常模式的查询台进行打包版回归。只需复查单个来源时使用 `npm run verify -- --live --only cn_mot_reports`。输出报告需选新文件名，避免覆盖原始记录。
