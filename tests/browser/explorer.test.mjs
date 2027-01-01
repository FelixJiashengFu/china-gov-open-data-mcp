import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { startLocal } from '../../dist/local.js';
import { version } from '../../dist/index.js';

let service, browser, url;
const require = createRequire(import.meta.url);
before(async () => {
  if (process.env.CN_DATA_WEB_URL) url = new URL(process.env.CN_DATA_WEB_URL).origin;
  else {
    service = await startLocal({ web: true });
    url = service.url;
  }
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
});
after(async () => {
  await browser?.close();
  await service?.close();
});
async function open(t, width = 1440, hash = '') {
  const page = await browser.newPage({ viewport: { width, height: 940 }, locale: 'zh-CN' });
  page.setDefaultTimeout(5500);
  const issues = [];
  t.after(async () => {
    await page.close();
    assert.deepEqual(issues, []);
  });
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text());
  });
  page.on('request', (r) => {
    if (![url, 'null'].includes(new URL(r.url()).origin)) issues.push(r.url());
  });
  await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (v) => {
          window.testCopied = v;
        },
      },
    }),
  );
  await page.goto(url + '/' + hash);
  await page.waitForSelector('#output tbody tr');
  return page;
}
async function query(p, action) {
  const wait = p.waitForResponse((r) => r.url() === url + '/api/query');
  await action();
  const response = await wait;
  assert.equal(response.status(), 200);
  const json = await response.json();
  await p.waitForFunction(
    (count) =>
      !document.querySelector('#output').hidden &&
      document.querySelectorAll('#table tbody tr').length === count &&
      !document.querySelector('#form[aria-busy=true]'),
    json.count,
  );
  return json;
}
async function getFile(p, selector) {
  const wait = p.waitForEvent('download');
  await p.click(selector);
  const d = await wait;
  const bytes = await readFile(await d.path());
  return { filename: d.suggestedFilename(), text: bytes.toString('utf8') };
}
async function accessible(p) {
  const violations = await p.evaluate(async () => {
    const results = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'],
    });
    return results.violations.map((v) => [v.id, v.nodes[0].target]);
  });
  assert.deepEqual(violations, []);
}
test('responsive flag masthead, visible chart gaps, keyboard navigation and local-only assets', async (t) => {
  const p = await open(t);
  assert.ok((await p.innerText('#mode')).includes('v' + version));
  assert.equal((await p.textContent('#number')).replaceAll(',', ''), '94941.7');
  assert.equal(await p.locator('#svgbox polyline').count(), 3);
  assert.match(await p.innerText('#chart-tip'), /34 期.*2 个空缺/);
  await accessible(p);
  for (const width of [1440, 1024, 861, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 835 });
    await p.waitForFunction(
      () =>
        document.querySelector('#svgbox svg').viewBox.baseVal.width ===
        document.querySelector('#svgbox').clientWidth,
    );
    const layout = await p.evaluate(() => {
      const top = document.querySelector('.top');
      return {
        width: document.documentElement.scrollWidth,
        flag: getComputedStyle(top).backgroundImage.includes('flag.png'),
        clear: document.querySelector('.brand').getBoundingClientRect().left >= top.clientHeight * 1.5 - 1,
        dates: [...document.querySelectorAll('#svgbox text')].map((t) => t.textContent),
      };
    });
    assert.equal(layout.width, width);
    assert.ok(layout.flag && layout.clear);
    assert.ok(layout.dates.includes('2025.12下') && layout.dates.includes('2026.12中'));
  }
  await p.locator('#svgbox svg').press('Home');
  assert.equal(await p.innerText('#period'), '2025-12下旬');
  await p.locator('#svgbox svg').press('ArrowRight');
  assert.equal(await p.innerText('#period'), '2026-01上旬');
  await p.locator('#svgbox svg').press('End');
  assert.equal(await p.innerText('#period'), '2026-12中旬');
  await p.getByText('近 6 期', { exact: true }).click();
  assert.match(await p.innerText('#chart-tip'), /6 期/);
  assert.match(await p.innerText('#chart-stats'), /110,175/);
  await p.selectOption('#metric', 'changePct');
  assert.equal(await p.innerText('#number'), '-4.6');
  await p.click('#menu');
  await accessible(p);
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#side').isVisible(), false);
  await p.keyboard.press('/');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search');
  await p.fill('#search', '多城');
  const result = await query(p, () => p.locator('#search').press('Enter'));
  assert.equal(result.tool, 'cn_house_compare');
  assert.equal(await p.locator('#chart-legend .legend-entry').count(), 4);
  assert.equal(await p.locator('#side').isVisible(), false);
});
test('comparison picker, same base, independent scales, SVG metadata and search', async (t) => {
  const p = await open(t, 1280);
  const initial = await query(p, () => p.click('#compare'));
  assert.equal(initial.count, 102);
  await accessible(p);
  await p.click('.multi-select');
  await accessible(p);
  await p.locator('.picker').getByText('清空', { exact: true }).click();
  assert.ok(await p.locator('.picker .primary').isDisabled());
  for (const name of ['电解铜', '铝锭', '生猪']) {
    await p.fill('.picker input[type=search]', name);
    await p.getByRole('checkbox', { name, exact: true }).check();
  }
  await p.click('.picker .primary');
  await query(p, () => p.click('#submit'));
  assert.equal(await p.locator('#chart-legend .legend-entry').count(), 3);
  assert.equal(await p.locator('#metric option[value=price]').count(), 0);
  const file = await getFile(p, '#chart-save');
  assert.match(file.filename, /index100.svg$/);
  assert.match(file.text, /国家统计局/);
  assert.match(file.text, /2025-12下旬 = 100/);
  assert.match(file.text, /stats.gov.cn/);
  assert.ok(!file.text.includes('NaN'));
  assert.equal(
    await p.evaluate(
      (s) =>
        new DOMParser().parseFromString(s, 'image/svg+xml').querySelector('parsererror')?.textContent ?? '',
      file.text,
    ),
    '',
  );
  await p.click('#publisher-toggle');
  await p.selectOption('#publisher', '教育部');
  assert.equal(await p.locator('#tools .tool').count(), 106);
  await p.fill('#search', '没有这种查询');
  assert.ok(await p.isVisible('#tools .empty'));
  await p.click('#clear-filters');
  assert.equal(await p.locator('#tools .tool').count(), 370);
});
test('sort, filter, copy and export current view, original page, or all matched offline rows', async (t) => {
  const p = await open(t);
  await p.fill('input[name=limit]', '6');
  await query(p, () => p.click('#submit'));
  await p.locator('th').filter({ hasText: '本期价格' }).locator('button').click();
  assert.equal(await p.locator('tbody tr').first().locator('td.num').first().innerText(), '94,941.7');
  await p.locator('th').filter({ hasText: '本期价格' }).locator('button').click();
  assert.equal(await p.locator('tbody tr').first().locator('td.num').first().innerText(), '110,175');
  await p.click('#find-row');
  await p.fill('#row-query', '2026-12');
  assert.equal(await p.locator('tbody tr').count(), 3);
  await p.selectOption('#row-field', 'published');
  assert.equal(await p.locator('tbody tr').count(), 3);
  await p.selectOption('#row-field', 'period');
  assert.equal(await p.locator('tbody tr').count(), 2);
  await p.click('#copy-table');
  assert.equal((await p.evaluate(() => window.testCopied)).trim().split('\n').length, 3);
  await p.click('#export');
  assert.equal(await p.inputValue('#scope'), 'view');
  await p.selectOption('#export-format', 'json');
  const view = JSON.parse((await getFile(p, '#download')).text);
  assert.equal(view.count, 2);
  assert.equal(view.meta.view.field, 'period');
  assert.equal(view.rows[0].price, 99512.5);
  await p.click('#export');
  await p.selectOption('#scope', 'all');
  const all = await getFile(p, '#download');
  assert.match(all.filename, /all.csv$/);
  assert.equal(all.text.trim().split('\n').length, 35);
  await p.click('#export');
  await p.selectOption('#scope', 'page');
  await p.selectOption('#export-format', 'md');
  const md = await getFile(p, '#download');
  assert.match(md.text, /6 条/);
  assert.match(md.text, /来源/);
  const next = await query(p, () => p.click('#next'));
  assert.equal(next.pagination.page, 2);
  await p.click('[data-view="json"]');
  assert.equal(JSON.parse(await p.innerText('#json')).pagination.page, 2);
  await p.click('[data-view="meta"]');
  assert.equal(await p.locator('#meta li').count(), 6);
  await p.click('#code');
  assert.equal(JSON.parse(await p.innerText('#snippet')).arguments.args.page, 2);
  await p.locator('#snippets').getByText('Bash', { exact: true }).click();
  assert.match(await p.innerText('#snippet'), /run cn_material_prices/);
  await p.keyboard.press('Escape');
  await p.click('#setup');
  assert.ok((await p.innerText('#snippet')).includes(url + '/mcp'));
});
test('query presets survive a reload, can be moved explicitly and never auto-run web tools', async (t) => {
  const p = await open(t, 1100);
  await p.click('#pin');
  await p.click('#favorites');
  assert.equal(await p.locator('#tools .tool').count(), 1);
  await p.fill('input[name=q]', '铝锭');
  await p.click('#bookmark');
  await p.fill('#preset-name', '铝锭走势');
  await p.click('#preset-form .primary');
  await p.reload();
  await p.waitForSelector('tbody tr');
  await p.click('#presets');
  const load = () => p.locator('#tools .tool').first().click();
  const result = await query(p, load);
  assert.match(result.rows[0].product, /铝锭/);
  assert.equal(await p.inputValue('input[name=q]'), '铝锭');
  const out = await getFile(p, '.portability button:first-child');
  const file = JSON.parse(out.text);
  assert.deepEqual(Object.keys(file.presets[0]).sort(), ['args', 'name', 'title']);
  let posts = 0;
  p.on('request', (r) => {
    if (r.method() === 'POST') posts++;
  });
  file.presets.push({ title: '政策方案', name: 'cn_policy_ministries', args: { q: '科技' } });
  await p.setInputFiles('.portability input[type=file]', {
    name: 'presets.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(file)),
  });
  await p.getByText('政策方案', { exact: true }).click();
  assert.match(await p.innerText('#status'), /公开数据源/);
  assert.equal(posts, 0);
  assert.ok(!p.url().includes('科技'));
  await p.click('.recipe .icon >> nth=0');
  await p.click('.recipe .icon >> nth=0');
  assert.equal(await p.locator('#tools .tool').count(), 1);
});
test('catalog opens the referenced matrix and a delayed response cannot replace a later query', async (t) => {
  const p = await open(t, 1280, '#cn_table_catalog');
  const table = await query(p, () => p.locator('.open-table').first().click());
  assert.equal(table.tool, 'cn_stat_table');
  assert.ok(table.meta.firstRows.length);
  await p.fill('#search', 'cn_policy_ministries');
  await p.locator('.tool').first().click();
  let release;
  const held = new Promise((resolve) => (release = resolve));
  await p.route('**/api/query', async (route) => {
    if (route.request().postDataJSON().name !== 'cn_policy_ministries') return route.continue();
    await held;
    return route.fulfill({ json: { rows: [], sources: [], notes: [], count: 0 } }).catch(() => {});
  });
  const wait = p.waitForRequest('**/api/query');
  await p.click('#submit');
  await wait;
  await p.click('#submit');
  assert.match(await p.innerText('#status'), /停止/);
  await p.fill('#search', '电解铜');
  await query(p, () => p.locator('.tool').first().click());
  release();
  assert.equal(await p.innerText('#title'), '重要生产资料旬度价格');
  assert.equal(await p.locator('tbody tr').count(), 34);
});

test(
  'every offline example renders at desktop and phone widths; opening online tools never sends parameters',
  { timeout: 180000 },
  async (t) => {
    const p = await open(t);
    const { tools } = await (await fetch(url + '/api/catalog')).json();
    const local = (t) => ['analysis', 'snapshot', 'directory'].includes(t.kind);
    const offline = tools.filter(local),
      online = tools.filter((t) => !local(t));
    assert.equal(offline.length, 189);
    for (const width of [1440, 320]) {
      await p.setViewportSize({ width, height: 875 });
      for (const { name } of offline) {
        const r = await query(p, () =>
          p.evaluate((n) => {
            location.hash = n;
          }, name),
        );
        assert.equal(r.tool, name);
        const state = await p.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          status: document.querySelector('#status').textContent,
          valid: !document.querySelector('#svgbox').innerHTML.includes('NaN'),
        }));
        assert.deepEqual(state, { width, status: '', valid: true }, name);
      }
    }
    const posts = [];
    p.on('request', (req) => {
      if (req.method() === 'POST') posts.push(req.url());
    });
    for (const { name, title } of online) {
      await p.evaluate(
        (n) =>
          new Promise((resolve) => {
            window.addEventListener('hashchange', () => resolve(), { once: true });
            location.hash = n;
          }),
        name,
      );
      const state = await p.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        name: document.querySelector('#title').textContent,
        hidden: document.querySelector('#output').hidden,
      }));
      assert.deepEqual(state, { width: 320, name: title, hidden: true }, name);
    }
    assert.deepEqual(posts, []);
  },
);
