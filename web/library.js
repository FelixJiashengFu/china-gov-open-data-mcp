import { $, el, empty, txt, press, option, local, normalize, notify, stringify, download } from './ui.js';

const featured = [
  'cn_material_prices',
  'cn_material_compare',
  'cn_macro_panel',
  'cn_region_compare',
  'cn_house_compare',
  'cn_annual_series',
  'cn_price_spread',
  'cn_industry_series',
  'cn_students_by_region',
  'cn_policy_state_council',
  'cn_standard_search',
  'cn_procurement_search',
  'cn_pbc_series',
  'cn_safe_parity',
  'cn_house_price_series',
  'cn_weather_forecast',
  'cn_rd_by_region',
  'cn_table_catalog',
  'cn_regulation_search',
];
const stars = 'cn-data-starred',
  recipes = 'cn-data-presets-v1';
function load(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function save(key, values) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
    return true;
  } catch {
    notify('当前浏览器无法保存设置，本次会话仍可使用。');
    return false;
  }
}
const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const valid = (p) =>
  isObject(p) &&
  typeof p.title === 'string' &&
  p.title.trim() &&
  p.title.length <= 60 &&
  typeof p.name === 'string' &&
  isObject(p.args);
function toggleMenu(open, focus = true) {
  document.body.classList.toggle('side-open', open);
  $('menu').setAttribute('aria-expanded', String(open));
  $('content').inert = document.querySelector('.top').inert = open;
  if (open) $('search').focus();
  else if (focus) $('menu').focus();
}
function score(tool, words, aliases) {
  let total = 0;
  for (const word of words) {
    if (aliases[word] === tool.name) total += 120;
    else if (tool.name === word || tool.title === word) total += 110;
    else if (tool.title.includes(word)) total += 50;
    else if (tool.name.includes(word)) total += 30;
    else if (tool.token.includes(word)) total += 10;
    else return -1;
  }
  return total;
}
export function initLibrary(catalog, choose, getArgs) {
  const { tools, labels, aliases } = catalog;
  const byName = new Map(tools.map((t) => [t.name, t]));
  const priority = new Map(featured.map((n, i) => [n, i]));
  for (const t of tools)
    t.token = normalize(
      [
        t.name,
        t.title,
        t.publisher,
        t.description,
        t.topic,
        t.keywords,
        labels[t.kind],
        JSON.stringify(t.example),
      ].join(' '),
    );
  const saved = new Set(load(stars).filter((t) => typeof t === 'string'));
  let presets = load(recipes).filter(valid).slice(0, 100);
  let filter = 'all-tools',
    current,
    proposal;
  const nav = $('tools');
  function activate(t, params) {
    toggleMenu(false, false);
    choose(t, params);
    $('content').focus({ preventScroll: true });
  }
  function item(t, preset) {
    const b = el('button', 'tool');
    b.type = 'button';
    b.dataset.name = t.name;
    b.title = (preset ? preset.title + ' · ' : '') + t.title + ' · ' + t.name;
    b.setAttribute('aria-current', String(!preset && current?.name === t.name));
    b.append(
      el('span', '', preset?.title ?? t.title),
      el('i', local(t) ? 'local' : '', local(t) ? '离线' : '联网'),
      el('small', '', preset ? t.title : t.publisher + ' · ' + labels[t.kind]),
    );
    b.onclick = () => activate(t, preset?.args);
    if (!preset) return b;
    const wrap = el('div', 'recipe');
    const remove = el('button', 'icon', '✕');
    remove.setAttribute('aria-label', '移除方案 ' + preset.title);
    remove.onclick = () => {
      if (remove.textContent !== '删除') {
        remove.textContent = '删除';
        remove.onblur = () => (remove.textContent = '✕');
        return;
      }
      presets = presets.filter((x) => x !== preset);
      save(recipes, presets);
      list();
      $('presets').focus();
    };
    wrap.append(b, remove);
    return wrap;
  }
  function persist(next) {
    presets = next;
    if (save(recipes, presets)) notify('已保存到“我的方案”');
    list();
  }
  function portability() {
    const wrap = el('div', 'portability row');
    const out = el('button', 'plain', '导出方案'),
      load = el('button', 'plain', '导入方案'),
      file = el('input');
    file.hidden = true;
    file.type = 'file';
    file.accept = '.json,application/json';
    file.setAttribute('aria-label', '导入查询方案');
    const available = presets.filter((p) => byName.has(p.name));
    out.disabled = !available.length;
    out.onclick = () =>
      download('guanshu-presets.json', stringify({ version: 1, presets: available }), 'application/json');
    load.onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      try {
        if (f.size > 262144) throw Error('文件超过 256 KB。');
        const incoming = JSON.parse(await f.text());
        if (incoming.version !== 1 || !Array.isArray(incoming.presets) || !incoming.presets.every(valid))
          throw Error('请选择观数导出的方案文件。');
        const merged = [...presets];
        for (const p of incoming.presets) {
          const t = byName.get(p.name);
          if (!t || merged.some((x) => x.title === p.title)) continue;
          const fields = t.inputSchema.properties;
          if (
            Object.entries(p.args).some(
              ([key, value]) =>
                !Object.hasOwn(fields, key) ||
                (fields[key].type === 'array'
                  ? !Array.isArray(value) || !value.every((x) => typeof x === 'string')
                  : !['string', 'number', 'boolean'].includes(typeof value)),
            )
          )
            throw Error('参数格式不符合当前目录。');
          merged.push({ title: p.title, name: p.name, args: p.args });
        }
        if (merged.length > 100) throw Error('每个浏览器最多保留 100 个方案。');
        const added = merged.length - presets.length;
        persist(merged);
        notify('新增 ' + added + ' 个方案，跳过重名及当前模式不可用的工具。');
      } catch (e) {
        notify(e instanceof SyntaxError ? '无法解析文件，请检查 JSON。' : e.message);
      } finally {
        file.value = '';
      }
    };
    wrap.append(out, load, file);
    nav.append(wrap);
  }
  function list(reset = false) {
    const query = normalize($('search').value);
    const words = query.split(/[\s,、/]+/).filter(Boolean);
    const topic = $('topic').value,
      kind = $('kind').value,
      publisher = $('publisher').value;
    $('clear-filters').hidden = !(query || topic || kind || publisher);
    $('publisher-toggle').classList.toggle('active', !!publisher);
    const passes = (t) =>
      t &&
      (!topic || topic === t.topic) &&
      (!kind || kind === t.kind) &&
      (!publisher || publisher === t.publisher);
    empty(nav);
    if (reset) nav.scrollTop = 0;
    if (filter === 'presets') {
      const filtered = presets.filter((p) => {
        const t = byName.get(p.name);
        return passes(t) && words.every((w) => normalize(p.title + ' ' + t.token).includes(w));
      });
      txt('total', filtered.length + ' 个');
      portability();
      for (const p of filtered) nav.append(item(byName.get(p.name), p));
      if (!filtered.length)
        nav.append(
          el('p', 'empty', '还没有符合条件的方案。可在查询区保存常用参数，也可以从 JSON 文件导入。'),
        );
      return;
    }
    const found = [];
    for (const t of tools) {
      if (
        !passes(t) ||
        (filter === 'favorites' && !saved.has(t.name)) ||
        (filter === 'offline' && !local(t))
      )
        continue;
      const rank = score(t, words, aliases);
      if (rank >= 0) found.push({ t, rank });
    }
    if (!found.length && words.length) {
      const hints = Object.keys(aliases)
        .filter((k) => query.includes(k))
        .sort((a, b) => b.length - a.length);
      for (const name of new Set(hints.map((k) => aliases[k]))) {
        const t = byName.get(name);
        if (passes(t) && (filter !== 'favorites' || saved.has(name)) && (filter !== 'offline' || local(t)))
          found.push({ t, rank: 0 });
      }
    }
    found.sort(
      (a, b) => b.rank - a.rank || (priority.get(a.t.name) ?? 500) - (priority.get(b.t.name) ?? 500),
    );
    txt('total', found.length + ' 项');
    let group = '';
    const fragment = document.createDocumentFragment();
    for (const { t } of found) {
      const heading = words.length
        ? '检索结果'
        : filter === 'favorites'
          ? '已收藏'
          : priority.has(t.name)
            ? '常用查询'
            : '更多查询';
      if (group !== heading) {
        group = heading;
        fragment.append(el('h3', '', group));
      }
      fragment.append(item(t));
    }
    nav.append(fragment);
    if (!found.length)
      nav.append(
        el(
          'p',
          'empty',
          filter === 'favorites'
            ? '还没有符合条件的收藏。点击查询标题旁的星号收藏。'
            : '没有匹配结果。试试缩短关键词或清空筛选。',
        ),
      );
  }
  function highlight(t) {
    current = t;
    press($('pin'), saved.has(t.name));
    $('pin').title = saved.has(t.name) ? '移除收藏' : '收藏当前工具';
    $('pin').setAttribute('aria-label', $('pin').title);
    for (const b of nav.querySelectorAll('button.tool'))
      b.setAttribute('aria-current', String(filter !== 'presets' && b.dataset.name === t.name));
  }
  function setFilter(id) {
    filter = id;
    for (const b of $('collections').children) press(b, b.id === id);
    list(true);
  }
  for (const topic of new Set(tools.map((t) => t.topic))) option($('topic'), topic, topic);
  for (const [kind, label] of Object.entries(labels))
    if (tools.some((t) => t.kind === kind)) option($('kind'), kind, label);
  for (const p of [...new Set(tools.map((t) => t.publisher))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
    option($('publisher'), p, p);
  if (catalog.offline) $('offline').hidden = true;
  $('search').oninput = () => list(true);
  $('search').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) nav.querySelector('.tool')?.click();
  };
  for (const id of ['topic', 'kind', 'publisher']) $(id).onchange = () => list(true);
  for (const b of $('collections').children) b.onclick = () => setFilter(b.id);
  $('publisher-toggle').onclick = () => {
    $('publisher').hidden = !$('publisher').hidden;
    $('publisher-toggle').setAttribute('aria-expanded', String(!$('publisher').hidden));
    if (!$('publisher').hidden) $('publisher').focus();
  };
  $('clear-filters').onclick = () => {
    for (const id of ['topic', 'kind', 'publisher', 'search']) $(id).value = '';
    list(true);
    $('search').focus();
  };
  $('menu').onclick = () => toggleMenu(true);
  $('close-menu').onclick = document.querySelector('.scrim').onclick = () => toggleMenu(false);
  $('pin').onclick = () => {
    if (saved.has(current.name)) saved.delete(current.name);
    else saved.add(current.name);
    save(stars, [...saved]);
    highlight(current);
    list();
  };
  $('bookmark').onclick = () => {
    const args = getArgs();
    if (!args) return;
    proposal = { name: current.name, args };
    const caption = [
      current.title,
      args.q || args.region || args.products?.join('、') || args.cities?.join('、') || args.level,
    ]
      .filter(Boolean)
      .join(' · ');
    $('preset-name').value = caption.slice(0, 60);
    txt('preset-error', '');
    $('preset-modal').showModal();
    $('preset-name').select();
  };
  $('cancel-preset').onclick = () => $('preset-modal').close();
  $('preset-form').onsubmit = (e) => {
    e.preventDefault();
    const title = $('preset-name').value.trim();
    if (!title || presets.some((p) => p.title === title))
      return txt('preset-error', '请填写一个尚未使用的名称。');
    if (presets.length >= 100) return txt('preset-error', '已有 100 个方案，请先移除不再使用的方案。');
    persist([{ title, ...proposal }, ...presets]);
    $('preset-modal').close();
  };
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.isComposing) return;
    if (e.key === 'Escape' && document.body.classList.contains('side-open')) toggleMenu(false);
    if (e.key === '/' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
      e.preventDefault();
      if (matchMedia('(max-width:860px)').matches) toggleMenu(true);
      $('search').focus();
    }
  });
  matchMedia('(min-width:861px)').addEventListener('change', (e) => {
    if (e.matches) toggleMenu(false, false);
  });
  list();
  return highlight;
}
