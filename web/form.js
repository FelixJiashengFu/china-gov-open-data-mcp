import { $, el, txt, empty, option, keyMap, valueMap, normalize } from './ui.js';
function picker(name, p, choices, values, done) {
  const modal = el('dialog', 'picker');
  modal.setAttribute('aria-labelledby', 'picker-title');
  const heading = el('h2', '', keyMap[name] ?? name);
  heading.id = 'picker-title';
  const search = el('input');
  search.type = 'search';
  search.placeholder = '输入名称筛选';
  search.setAttribute('aria-label', '筛选可选项');
  const picked = new Set(values);
  const list = el('div', 'choices'),
    count = el('span', 'choice-count'),
    actions = el('div', 'row end');
  count.setAttribute('role', 'status');
  const confirm = el('button', 'primary', '确定'),
    cancel = el('button', '', '取消'),
    clear = el('button', 'plain', '清空');
  function render() {
    count.textContent = '已选 ' + picked.size + ' / ' + p.maxItems + '，至少 ' + p.minItems + ' 项';
    confirm.disabled = picked.size < p.minItems || picked.size > p.maxItems;
    for (const box of list.querySelectorAll('input')) {
      box.checked = picked.has(box.value);
      box.disabled = !box.checked && picked.size >= p.maxItems;
    }
  }
  function show() {
    empty(list);
    for (const value of new Set([...values, ...choices])) {
      const text = keyMap[value] ?? value;
      if (!normalize(text + ' ' + value).includes(normalize(search.value))) continue;
      const item = el('label'),
        box = el('input');
      box.type = 'checkbox';
      box.value = value;
      box.onchange = () => {
        if (box.checked) picked.add(value);
        else picked.delete(value);
        render();
      };
      item.append(box, el('span', '', text));
      list.append(item);
    }
    if (!list.children.length) list.append(el('p', 'empty', '没有匹配项。'));
    render();
  }
  search.oninput = show;
  cancel.onclick = () => modal.close();
  clear.onclick = () => {
    picked.clear();
    search.value = '';
    show();
  };
  confirm.onclick = () => {
    done([...picked]);
    modal.close();
  };
  actions.append(count, clear, cancel, confirm);
  modal.append(heading, search, list, actions);
  modal.onclose = () => modal.remove();
  document.body.append(modal);
  show();
  modal.showModal();
}
export function initForm(catalog) {
  let current;
  function control(name, p, val, required) {
    const enums = p.enum ?? p.anyOf?.map((x) => x.const);
    const isSelect = enums || p.type === 'boolean';
    const primary = [
      'periods',
      'page',
      'limit',
      'year',
      'table',
      'sourcePage',
      'width',
      'offset',
      'sheet',
      'quantity',
      'column',
      'month',
      'quarter',
      'attachment',
    ].includes(name)
      ? 'narrow'
      : ['array'].includes(p.type) || ['url', 'q', 'id'].includes(name)
        ? 'wide'
        : '';
    const label = el('label', 'control ' + primary);
    const cap = el('span', '', (keyMap[name] ?? name) + (required ? ' *' : ''));
    label.append(cap);
    const choices = p.items?.enum ?? catalog.choices[name];
    if (p.type === 'array' && choices?.length) {
      const field = el('div', 'control wide');
      const raw = el('input');
      raw.type = 'hidden';
      raw.name = name;
      raw.dataset.array = 'true';
      const button = el('button', 'multi-select');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      function set(values) {
        raw.value = JSON.stringify(values);
        const display = values.map((x) => keyMap[x] ?? x).join('、') || '请选择';
        button.textContent = display;
        button.title = display;
        button.setAttribute('aria-label', cap.textContent + ' ' + display);
      }
      set(Array.isArray(val) ? val : []);
      button.onclick = () =>
        picker(name, p, choices, JSON.parse(raw.value), (values) => {
          set(values);
          raw.dispatchEvent(new Event('input', { bubbles: true }));
        });
      field.append(cap, button, raw);
      return field;
    }
    const item = el(isSelect ? 'select' : 'input');
    item.name = name;
    item.required = required;
    if (isSelect) {
      if (val == null || (p.default === undefined && !required)) option(item, '', '不限');
      if (p.type === 'boolean') {
        option(item, 'true', '是');
        option(item, 'false', '否');
      } else for (const e of enums) option(item, e, valueMap[e] ?? keyMap[e] ?? e);
    } else {
      item.type =
        p.format === 'date'
          ? 'date'
          : p.type === 'integer' || p.type === 'number'
            ? 'number'
            : name === 'url'
              ? 'url'
              : 'text';
      if (p.minimum !== undefined) item.min = p.minimum;
      if (p.maximum !== undefined) item.max = p.maximum;
      if (p.maxLength) item.maxLength = p.maxLength;
      item.placeholder =
        p.type === 'array' ? '用英文或中文逗号分隔' : (p.description ?? (required ? '必填' : '可选'));
    }
    if (name === 'q') {
      const items = current.name.includes('cn_material_')
        ? catalog.choices.products
        : current.name === 'cn_house_price_series'
          ? catalog.choices.cities
          : [];
      if (items.length) {
        const options = el('datalist');
        options.id = 'query-suggestions';
        for (const value of items) option(options, value, value);
        item.setAttribute('list', options.id);
        label.append(options);
      }
    }
    item.value = Array.isArray(val) ? val.join('，') : (val ?? '');
    item.title = [
      p.description,
      p.items?.enum ? '可用值 ' + p.items.enum.join('，') : '',
      p.minimum != null ? '范围 ' + p.minimum + '–' + p.maximum : '',
    ]
      .filter(Boolean)
      .join(' · ');
    label.append(item);
    return label;
  }
  function advanced(show) {
    $('more').hidden = !show;
    txt('advanced', show ? '收起参数' : '更多参数');
    $('advanced').setAttribute('aria-expanded', String(show));
  }
  function renderInputs(values) {
    const { properties: props, required = [] } = current.inputSchema,
      keys = Object.keys(props);
    const main = empty($('fields')),
      rest = empty($('more'));
    const score = (k) =>
      required.includes(k)
        ? 0
        : k in values && k !== 'limit'
          ? 1
          : [
                'q',
                'indicator',
                'crop',
                'series',
                'city',
                'province',
                'year',
                'period',
                'regions',
                'market',
                'sheet',
                'table',
                'scope',
              ].includes(k)
            ? 2
            : k === 'limit'
              ? 3
              : 4;
    keys.sort((a, b) => score(a) - score(b));
    for (const k of keys) {
      const field = control(k, props[k], values[k] ?? props[k].default, required.includes(k));
      (keys.length <= 3 || score(k) === 0 || (main.children.length < 3 && score(k) < 4)
        ? main
        : rest
      ).append(field);
    }
    if (!main.children.length && rest.children.length) main.append(rest.children[0]);
    $('advanced').hidden = !rest.children.length;
    advanced(false);
  }
  function readArgs() {
    const obj = {},
      props = current.inputSchema.properties,
      req = current.inputSchema.required ?? [];
    for (const input of $('form').querySelectorAll('input,select')) {
      const k = input.name,
        v = input.value.trim(),
        p = props[k];
      if ((!v && req.includes(k)) || !input.checkValidity()) {
        if (input.closest('#more')) advanced(true);
        input.focus();
        input.reportValidity();
        throw Error('请检查“' + (keyMap[k] ?? k) + '”的内容与允许范围。');
      }
      if (v === '') continue;
      if (input.dataset.array) {
        const values = JSON.parse(v);
        if (values.length) obj[k] = values;
        else if (req.includes(k)) throw Error('请选择' + keyMap[k] + '。');
      } else if (p.type === 'array')
        obj[k] = v
          .split(/[，,、]/)
          .map((x) => x.trim())
          .filter(Boolean);
      else if (p.type === 'number' || p.type === 'integer' || typeof p.anyOf?.[0]?.const === 'number')
        obj[k] = Number(v);
      else if (p.type === 'boolean') obj[k] = v === 'true';
      else obj[k] = v;
    }
    return obj;
  }

  $('advanced').onclick = () => advanced($('more').hidden);
  return {
    readArgs,
    render(tool, values) {
      current = tool;
      renderInputs(values);
    },
  };
}
