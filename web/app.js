import { $, el, empty, txt, local, press, stringify } from './ui.js';
import { initLibrary } from './library.js';
import { initForm } from './form.js';
import { initChart } from './chart.js';
import { initResults } from './results.js';

function state(message = '', kind = '') {
  $('status').className = kind;
  txt('status', message);
  $('form').setAttribute('aria-busy', String(kind === 'loading'));
  $('submit').querySelector('span').textContent = kind === 'loading' ? '停止查询' : '运行查询';
}
async function init() {
  const response = await fetch('/api/catalog');
  if (!response.ok) throw Error('本地服务未返回目录。');
  const catalog = await response.json();
  const { cli, full, tools, labels, offline, version, summary } = catalog;
  const find = (name) => tools.find((t) => t.name === name);
  const { render, readArgs } = initForm(catalog);
  const highlight = initLibrary(catalog, choose, () => {
    try {
      return readArgs();
    } catch (e) {
      state(e.message, 'issue');
    }
  });
  const renderChart = initChart();
  const renderResults = initResults(
    find('cn_stat_table') ? (id, table) => choose(find('cn_stat_table'), { id, table, limit: 50 }) : null,
  );
  let current,
    data,
    params,
    running,
    fresh = true,
    edited = false;
  function choose(tool, values, navigate = true) {
    running?.abort();
    running = null;
    current = tool;
    fresh = true;
    edited = false;
    data = null;
    highlight(tool);
    txt('crumb', tool.topic);
    txt('agency', tool.publisher);
    txt('tag', labels[tool.kind]);
    txt('title', tool.title);
    txt('description', tool.description);
    document.title = tool.title + ' · 观数';
    $('output').hidden = true;
    const defaults = tool.name === 'cn_material_prices' ? { q: '电解铜', limit: 34 } : tool.example;
    render(tool, structuredClone(values ?? defaults));
    state();
    window.scrollTo(0, 0);
    if (navigate && location.hash !== '#' + tool.name) history.pushState(null, '', '#' + tool.name);
    if (local(tool)) runQuery();
    else state('点击“运行查询”后，参数将发送至对应的公开数据源。');
  }
  function prepareCompare() {
    const material = current.name === 'cn_material_prices',
      housing = current.name === 'cn_house_price_series';
    const dest = material ? find('cn_material_compare') : housing ? find('cn_house_compare') : null;
    const b = $('compare');
    b.hidden = !dest;
    if (!dest) return;
    b.querySelector('span').textContent = material ? '多品种对比' : '多城对比';
    b.onclick = () => {
      let compare;
      if (material) {
        const p = data.rows[0].product;
        const pick = catalog.choices.products.find((s) => s === p || s === p.split('（')[0]) ?? p;
        const products = [...new Set([pick, '电解铜', '铝锭', '螺纹钢'])].slice(0, 3);
        compare = { products, periods: 34 };
      } else {
        const cities = [...new Set([data.rows[0].city, '北京', '上海', '广州'])].slice(0, 3);
        compare = { cities, market: data.rows[0].market };
      }
      choose(dest, compare);
    };
  }
  async function runQuery() {
    if (running) {
      running.abort();
      running = null;
      state('已停止查询。');
      return;
    }
    const controller = (running = new AbortController());
    try {
      const args = readArgs();
      const name = current.name;
      state(
        local(current) ? '正在读取本地数据…' : '正在读取 ' + current.publisher + ' 的公开资料…',
        'loading',
      );
      $('output').hidden = true;
      data = null;
      edited = false;
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, args }),
        signal: controller.signal,
      });
      const result = await res.json();
      if (running !== controller) return;
      if (!res.ok)
        throw Error(
          [result.error?.message, result.error?.hint].filter(Boolean).join(' ') || '未能取得查询结果。',
        );
      data = result;
      params = args;
      $('output').hidden = false;
      renderResults(data, params, fresh);
      prepareCompare();
      renderChart(data);
      fresh = false;
      state(edited ? '参数已修改，下方仍显示上次运行的结果。' : '');
      if (edited) $('back').disabled = $('next').disabled = true;
    } catch (e) {
      if (running === controller) state(e.message, 'issue');
    } finally {
      if (running === controller) running = null;
    }
  }
  function snippets(title, hint, items) {
    const nav = empty($('snippets'));
    txt('modal-title', title);
    txt('hint', hint);
    for (const [label, value] of items) {
      const b = el('button', '', label);
      b.onclick = () => {
        for (const t of nav.children) press(t, t === b);
        txt('snippet', value);
        txt('copy', '复制代码');
      };
      nav.append(b);
    }
    nav.firstChild.click();
    $('modal').showModal();
  }
  function showCode() {
    try {
      const args = readArgs();
      const name = current.name;
      const shell = JSON.stringify(args).replaceAll("'", "'\\''");
      const literal = JSON.stringify(args).replaceAll("'", "''");
      snippets('调用当前查询', '生成的代码使用表单中的当前参数。CLI 示例从源码仓库的根目录运行。', [
        [
          'MCP',
          stringify(full ? { name, arguments: args } : { name: 'cn_query', arguments: { name, args } }),
        ],
        [
          'TypeScript',
          "import { createClient } from 'china-gov-open-data-mcp'\n\nconst client = createClient()\nconst result = await client.query('" +
            name +
            "', " +
            stringify(args) +
            ')\nconsole.table(result.rows)\nconsole.log(result.sources)',
        ],
        ['Bash', 'node ' + cli + ' run ' + name + " '" + shell + "'"],
        ['PowerShell', 'node ' + cli + ' run ' + name + " '" + literal + "'"],
        ['参数 JSON', stringify(args)],
        ['输入定义', stringify(current.inputSchema)],
      ]);
    } catch (e) {
      state(e.message, 'issue');
    }
  }
  function setup() {
    const url = location.origin + '/mcp';
    snippets(
      '将查询台接入 MCP',
      '保持此窗口的本地服务运行。当前端口仅本次启动有效。长期使用建议用 config 命令生成 stdio 配置。',
      [
        ['Codex', '[mcp_servers.china-data]\nurl = "' + url + '"'],
        ['VS Code', stringify({ servers: { 'china-data': { type: 'http', url } } })],
        ['Cursor', stringify({ mcpServers: { 'china-data': { url } } })],
        [
          '本地 stdio',
          '# 在解压或项目根目录运行，输出配置后合并到已有设置\n' +
            ['codex', 'claude', 'cursor', 'vscode'].map((x) => 'node ' + cli + ' config ' + x).join('\n'),
        ],
      ],
    );
  }

  $('reset').onclick = () => choose(current, undefined, false);
  $('form').onsubmit = (e) => {
    e.preventDefault();
    runQuery();
  };
  $('form').oninput = (e) => {
    const page = $('form').elements.namedItem('page');
    if (page && e.target.name !== 'page') page.value = 1;
    edited = true;
    if (data && !running) {
      state('参数已修改，下方仍显示上次运行的结果。');
      $('back').disabled = $('next').disabled = true;
    }
  };
  for (const id of ['back', 'next'])
    $(id).onclick = () => {
      const p = data?.pagination;
      if (!p || edited) return;
      render(current, { ...params, page: p.page + (id === 'back' ? -1 : 1) });
      runQuery();
    };
  $('code').onclick = showCode;
  $('setup').onclick = setup;
  $('close').onclick = () => $('modal').close();
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('snippet').textContent);
      txt('copy', '已复制');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('snippet'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      txt('copy', '已选中，请复制');
    }
  };
  txt('mode', (offline ? '仅离线' : '本地服务') + ' · v' + version);
  txt('footer-meta', tools.length + ' 项工具 · ' + summary.tables + ' 张随附表格 · v' + version);
  function route() {
    const tool = find(location.hash.slice(1)) ?? find('cn_material_prices') ?? tools[0];
    if (!tool) throw Error('没有可以使用的工具。');
    choose(tool, undefined, false);
  }
  window.addEventListener('hashchange', route);
  route();
}
init().catch((e) => state('加载失败，请检查本地服务后刷新。' + e.message, 'issue'));
