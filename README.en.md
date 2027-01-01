# China Gov Open Data MCP

[中文](README.md) · [Releases](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/latest) · [Tool catalog](docs/tools.md) · [Input schemas](docs/catalog.json)

An independent read-only MCP server, typed Node.js SDK, CLI and local data explorer for Chinese public data. The interface and most source material are in simplified Chinese. The service ships with 370 named queries, including 181 online operations and 189 offline operations. No API keys are required for the included queries.

![Local explorer showing NBS industrial prices](docs/explorer.png)

The [National Bureau of Statistics of China](https://www.stats.gov.cn/) is the source of the pictured industrial price observations. The project has no government affiliation.

## New in 1.1.0

Compare two to five [material prices](docs/comparison.png) on a shared base of 100, or compare housing indices across cities. The chart leaves missing periods blank and exports an SVG with source records. The [mobile view](docs/mobile.png) includes keyboard and touch navigation. See the [20 new queries](docs/analysis.md) for coverage, units and calculations.

The explorer uses a local copy of the national flag from the [Chinese government portal](https://www.gov.cn/guoqing/guoqi/index.htm) as its header background. Save named parameter sets explicitly, export or import them as JSON, and filter the current table by column. Browser storage is scoped to the local address and port. Pass `--port 8765` to reuse a port. Selecting an online tool or opening a saved online query does not contact the publisher until you run it.

## Quick start

Download and extract the ready ZIP from Releases. Install Node.js 22.14 or newer. No npm install is required for this ZIP. Double-click `启动查询台.command` on macOS or `启动查询台.cmd` on Windows, or run the commands below.

```sh
node ready/cli.mjs doctor
node ready/cli.mjs web --offline --open
node ready/cli.mjs config claude
```

The last command prints client configuration using absolute paths without changing any settings. The CLI also generates configurations for `codex`, `cursor` and `vscode`. For a source checkout, run `npm ci` and `npm run build`, then substitute `dist/cli.js` for `ready/cli.mjs`.

Run the executable without arguments for stdio. Use `http --port 8765` for a loopback-only Streamable HTTP endpoint at `http://127.0.0.1:8765/mcp`. The default discovery surface consists of `cn_search`, `cn_sources`, `cn_describe`, `cn_query` and `cn_batch`. Use `--tool-mode full` to expose all queries directly. `--offline` keeps source requests local.

## Examples

```js
import {createClient} from 'china-gov-open-data-mcp'
const cn = createClient({offline:true})
const prices = await cn.query('cn_material_prices', {q:'电解铜', limit:6})
console.table(prices.rows)
console.log(prices.sources)
const chart = await cn.query('cn_material_compare', {
  products: ['电解铜', '铝锭'], periods: 12
})
console.table(chart.rows)
const metals = await cn.collect('cn_material_prices', {q: '有色金属'})
console.log(metals.count)
```

`collect` and the CLI flag `--all` retrieve up to 5,000 matching rows from local queries only. Use `batch` for 1–5 independent requests. Output formats include JSON, CSV, TSV and Markdown.

Install the SDK from the [versioned npm tarball](https://github.com/FelixJiashengFu/china-gov-open-data-mcp/releases/download/v1.1.0/china-gov-open-data-mcp-1.1.0.tgz). It is distributed via GitHub Releases.

## Coverage and limits

The 370 operations include 34 structured endpoints, 62 online table queries, 75 public document or feed readers, 10 online metadata indexes, 171 snapshot queries, 16 local analyses and 2 directories. Several operations can share one publisher or endpoint. Some sites expose data through public web forms and HTML instead of supported developer APIs. They can change without notice.

The offline collection contains 678 tables extracted from 285 specifically identified publications, including NBS annual communiqués for 2018–2025, selected releases issued during 2026, the seventh population census, fifth economic census and 105 Ministry of Education tables for 2024. Individual observation periods vary. Use the original documents to check definitions, revisions and units. The international comparison interface uses World Bank data and has a distinct provider label.

See the [source manifest](data/manifest.json), [verification report](docs/verification.md), [MIT software license](LICENSE) and [source notices](NOTICE.md). Inspired by [us-gov-open-data-mcp](https://github.com/lzinga/us-gov-open-data-mcp). Data and third-party materials retain their original terms.
