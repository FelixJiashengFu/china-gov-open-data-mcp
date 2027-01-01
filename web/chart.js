import { $, el, empty, txt, option, press, fmt, download } from './ui.js';
import { model, windowed } from './chart-model.js';

const colors = ['#bd2533', '#18649b', '#976019', '#007461', '#734295'];
const patterns = ['', '7 3', '2 3', '9 3 2 3', '4 2'];
const ns = 'http://www.w3.org/2000/svg';
function svg(tag, attrs = {}, text) {
  const s = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, String(v));
  if (text !== undefined) s.textContent = text;
  return s;
}
const label = (x) => String(x).replace(/(\d{4})-(\d{2})([上中下])旬/, '$1.$2$3');
const metricFormat = (v) => (!Number.isFinite(v) ? '—' : fmt(v));
const short = (v) =>
  Math.abs(v) >= 1e8
    ? fmt(Number((v / 1e8).toFixed(3))) + '亿'
    : Math.abs(v) >= 1e6
      ? fmt(Number((v / 1e4).toFixed(2))) + '万'
      : metricFormat(Number(v.toPrecision(10)));
function axes(low, high, line) {
  const range = high - low || Math.abs(high) * 0.1 || 1;
  const lo = line ? low - range * 0.09 : Math.min(0, low);
  const hi = line ? high + range * 0.09 : Math.max(0, high);
  const delta = (hi - lo || 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(delta));
  const step = mag * ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((x) => x * mag >= delta) ?? 10);
  const min = Math.floor(lo / step) * step,
    max = Math.ceil(hi / step) * step;
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);
  return { min, max: max === min ? min + step : max, ticks };
}
function drawGrid(chart, w, h, win, line) {
  const { min, max, ticks } = axes(win.low, win.high, line);
  const n = win.labels.length;
  const left = Math.max(...ticks.map((t) => short(t).length)) * 7 + 14,
    right = w - 10,
    top = 11,
    bottom = h - 28;
  const x = (i) => left + (right - left) * (line ? i / (n - 1) : (i + 0.5) / n);
  const y = (v) => bottom - ((bottom - top) * (v - min)) / (max - min);
  const grid = svg('g', {
    fill: '#666872',
    'font-family': 'system-ui, sans-serif',
    'font-size': 11,
    stroke: 'none',
  });
  for (const t of ticks) {
    grid.append(
      svg('line', {
        x1: left,
        y1: y(t),
        x2: right,
        y2: y(t),
        stroke: '#e5e3e2',
        'stroke-width': 1,
        'stroke-dasharray': '3 4',
      }),
      svg('text', { x: left - 9, y: y(t) + 4, 'text-anchor': 'end' }, short(t)),
    );
  }
  const count = Math.min(n, Math.max(2, Math.floor((right - left) / (line ? 98 : 82)) + 1));
  for (let i = 0; i < count; i++) {
    const j = Math.round(((n - 1) * i) / (count - 1));
    let value = label(win.labels[j]);
    if (value.length > 11 || (!line && value.length > 6)) value = value.slice(0, 5) + '…';
    grid.append(
      svg(
        'text',
        {
          x:
            !line && count === n && (right - left) / n > 72
              ? x(j)
              : !i
                ? left
                : i === count - 1
                  ? right
                  : x(j),
          y: h - 6,
          'text-anchor':
            !line && count === n && (right - left) / n > 72
              ? 'middle'
              : !i
                ? 'start'
                : i === count - 1
                  ? 'end'
                  : 'middle',
        },
        value,
      ),
    );
  }
  chart.append(grid);
  return { x, y, left, right, top, bottom };
}
function drawSeries(chart, win, key, box, line) {
  const { x, y, left, right, bottom } = box,
    n = win.labels.length;
  const gradient = svg('linearGradient', { id: 'area', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
  gradient.append(
    svg('stop', { offset: 0, 'stop-color': '#d83938', 'stop-opacity': 0.21 }),
    svg('stop', { offset: 1, 'stop-color': '#d83938', 'stop-opacity': 0.012 }),
  );
  const defs = svg('defs');
  defs.append(gradient);
  chart.append(defs);
  win.groups.forEach(({ items }, g) => {
    if (!line) {
      const width = Math.min(40, ((right - left) / n) * 0.63);
      items.forEach((r, i) => {
        if (Number.isFinite(r?.[key]))
          chart.append(
            svg('rect', {
              x: x(i) - width / 2,
              y: Math.min(y(0), y(r[key])),
              width,
              height: Math.abs(y(0) - y(r[key])),
              rx: 2,
              fill: r[key] < 0 ? '#137567' : colors[0],
            }),
          );
      });
      return;
    }
    let segment = [];
    function flush() {
      if (!segment.length) return;
      const points = segment.map((p) => p.join(',')).join(' ');
      if (win.groups.length === 1)
        chart.append(
          svg('polygon', {
            points: segment[0][0] + ',' + bottom + ' ' + points + ' ' + segment.at(-1)[0] + ',' + bottom,
            fill: 'url(#area)',
          }),
        );
      chart.append(
        svg('polyline', {
          fill: 'none',
          stroke: colors[g],
          'stroke-width': 2.35,
          'stroke-linejoin': 'round',
          'stroke-linecap': 'round',
          'stroke-dasharray': patterns[g] || 'none',
          points,
        }),
      );
      if ((n <= 45 && win.groups.length === 1) || segment.length === 1)
        for (const [cx, cy] of segment)
          chart.append(
            svg('circle', {
              cx,
              cy,
              r: n < 22 ? 3 : 2.4,
              stroke: colors[g],
              fill: 'white',
              'stroke-width': 1.5,
            }),
          );
      segment = [];
    }
    items.forEach((r, i) => {
      if (Number.isFinite(r?.[key])) segment.push([x(i), y(r[key])]);
      else flush();
    });
    flush();
  });
}
function addReadout(win, key, chart, index, model) {
  const r = win.groups[0].items[index],
    multi = win.groups.length > 1;
  const v = r?.[key],
    field = model.label(key);
  const category = multi
    ? ''
    : r?.product ||
      r?.label ||
      r?.indicator ||
      r?.industry ||
      r?.city ||
      (!model.time ? win.labels[index] : '');
  txt('metric-name', (category && category !== field ? category + ' · ' : '') + field);
  const period = model.time ? win.labels[index] : (r?.period ?? r?.year);
  txt('period', period == null ? '' : String(period));
  $('period').hidden = period == null;
  $('headline').hidden = multi;
  $('chart-legend').hidden = !multi;
  if (!multi) {
    txt('number', metricFormat(v));
    txt('unit', model.unit(key));
    let detail = '';
    $('delta').className = '';
    if (key === 'price' && r?.changePct != null) {
      detail = '较上旬 ' + (r.changePct > 0 ? '+' : '') + metricFormat(r.changePct) + '%';
      $('delta').className = r.changePct > 0 ? 'positive' : r.changePct < 0 ? 'negative' : '';
    }
    txt('delta', detail);
  } else {
    const legend = empty($('chart-legend'));
    win.groups.forEach((group, g) => {
      const item = el('span', 'legend-entry');
      const mark = svg('svg', { viewBox: '0 0 22 8', 'aria-hidden': 'true' });
      mark.append(
        svg('path', {
          d: 'M1 4H21',
          stroke: colors[g],
          'stroke-width': 3,
          'stroke-dasharray': patterns[g] || 'none',
        }),
      );
      item.append(
        mark,
        el('span', '', group.name),
        el('strong', '', metricFormat(group.items[index]?.[key])),
      );
      legend.append(item);
    });
  }
  const summary =
    win.labels[index] +
    ' ' +
    field +
    ' ' +
    win.groups.map((g) => g.name + ' ' + metricFormat(g.items[index]?.[key])).join('，');
  txt('chart-live', summary);
  chart.setAttribute('aria-label', summary + '。左右方向键、Home 或 End 查看各期。');
}
function interact(chart, win, key, box, model) {
  const { x, y, top, bottom, left, right } = box,
    n = win.labels.length;
  const markers = svg('g', { 'data-overlay': 'true' });
  const rule = svg('line', { y1: top, y2: bottom, stroke: '#b98584', 'stroke-dasharray': '4 4' });
  const dots = win.groups.map((_, i) =>
    svg('circle', { r: 5, fill: colors[i], stroke: 'white', 'stroke-width': 2 }),
  );
  markers.append(rule, ...dots);
  chart.append(markers);
  const initial = model.time ? win.obs.at(-1) : win.obs[0];
  let position = -1;
  function show(i) {
    i = Math.max(0, Math.min(i, n - 1));
    if (position === i) return;
    position = i;
    rule.setAttribute('x1', x(i));
    rule.setAttribute('x2', x(i));
    dots.forEach((dot, g) => {
      const value = win.groups[g].items[i]?.[key];
      dot.setAttribute('visibility', Number.isFinite(value) ? 'visible' : 'hidden');
      dot.setAttribute('cx', x(i));
      dot.setAttribute('cy', Number.isFinite(value) ? y(value) : 0);
    });
    addReadout(win, key, chart, i, model);
  }
  show(initial);
  const hover = (e) => {
    const t = (e.clientX - chart.getBoundingClientRect().left - left) / (right - left);
    show(Math.round(model.time ? t * (n - 1) : t * n - 0.5));
  };
  chart.onpointermove = hover;
  chart.onpointerdown = hover;
  chart.onpointerleave = (e) => {
    if (e.pointerType === 'mouse') show(initial);
  };
  chart.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      show(e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : position + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  };
}
function summarize(win, chart, key) {
  const stats = empty($('chart-stats'));
  if (win.groups.length === 1) {
    for (const [caption, val] of [
      ['最高', win.high],
      ['最低', win.low],
      ['均值', Number(win.mean.toFixed(['price', 'change', 'index100'].includes(key) ? 2 : 4))],
    ]) {
      const item = el('span', '', caption);
      item.append(el('b', '', metricFormat(val)));
      stats.append(item);
    }
  } else {
    stats.append(
      el(
        'span',
        '',
        chart.label(key) +
          ' · ' +
          (key === 'index100'
            ? win.groups[0].items.find(Boolean).basePeriod + ' = 100'
            : chart.unit(key) || '同一指标') +
          ' · ' +
          win.groups.length +
          ' 组',
      ),
    );
  }
  const range = chart.time
    ? win.labels[0] + ' 至 ' + win.labels.at(-1) + ' · ' + win.obs.length + ' 期'
    : '本页 ' + win.obs.length + ' 项';
  txt(
    'chart-tip',
    range +
      (win.gaps ? ' · ' + win.gaps + ' 个空缺，断线显示' : '') +
      ' · ' +
      (chart.time ? '按时间排列，' : '') +
      '可用左右方向键查看',
  );
}
function saveChart(data, model, key, win) {
  const w = 1040,
    h = 320,
    width = w + 64;
  const plot = svg('svg', {
    x: 32,
    y: 0,
    width: w,
    height: h,
    viewBox: '0 0 ' + w + ' ' + h,
    fill: 'none',
    stroke: 'none',
  });
  const box = drawGrid(plot, w, h, win, model.time);
  drawSeries(plot, win, key, box, model.time);
  const groupNames = win.groups.map((g) => g.name).filter(Boolean);
  const top = 96 + groupNames.length * 24;
  const frame = svg('svg', {
    width,
    height: h + top + 66,
    viewBox: [0, 0, width, h + top + 66].join(' '),
    'font-family': 'system-ui, sans-serif',
    fill: '#25232a',
  });
  frame.append(
    svg('title', {}, data.title),
    svg('desc', {}, JSON.stringify({ tool: data.tool, sources: data.sources, notes: data.notes })),
  );
  frame.append(svg('rect', { width: '100%', height: '100%', fill: 'white' }));
  frame.append(
    svg(
      'text',
      { x: 32, y: 36, 'font-size': 20, 'font-weight': 650 },
      data.title + ' · ' + model.label(key),
    ),
  );
  const observed = win.groups[0].items.find(Boolean);
  const seriesName =
    groupNames.length || !model.time
      ? ''
      : observed?.product ||
        observed?.label ||
        observed?.indicator ||
        observed?.industry ||
        observed?.city ||
        '';
  frame.append(
    svg(
      'text',
      { x: 32, y: 66, 'font-size': 14 },
      [
        seriesName,
        key === 'index100' ? '' : model.unit(key),
        model.time ? win.labels[0] + ' 至 ' + win.labels.at(-1) : '本页分类对比',
        key === 'index100' ? observed?.basePeriod + ' = 100' : '',
      ]
        .filter(Boolean)
        .join(' · '),
    ),
  );
  groupNames.forEach((name, i) => {
    const y = 92 + i * 24;
    frame.append(
      svg('line', {
        x1: 32,
        x2: 62,
        y1: y,
        y2: y,
        stroke: colors[i],
        'stroke-width': 3,
        'stroke-dasharray': patterns[i] || 'none',
      }),
      svg('text', { x: 76, y: y + 5, 'font-size': 14 }, name),
    );
  });
  plot.setAttribute('y', top);
  frame.append(
    plot,
    svg(
      'text',
      { x: 32, y: h + top + 32, 'font-size': 13, fill: '#52505a' },
      '观数 · 来源 ' +
        data.publisher +
        ' · ' +
        data.sources.length +
        ' 条来源记录 · ' +
        data.generatedAt.slice(0, 10) +
        ' 查询',
    ),
  );
  download(data.tool + '-' + key + '.svg', new XMLSerializer().serializeToString(frame), 'image/svg+xml');
}
export function initChart() {
  let chart = null,
    range = 0,
    data;
  function draw() {
    if (!chart || $('plot').hidden || $('output').hidden) return;
    const wrap = empty($('svgbox')),
      w = wrap.clientWidth,
      h = wrap.clientHeight;
    if (!w || !h) return;
    const key = $('metric').value,
      win = windowed(chart, key, range);
    const layer = svg('svg', {
      viewBox: [0, 0, w, h].join(' '),
      tabindex: 0,
      role: 'img',
      stroke: 'none',
      fill: 'none',
    });
    const box = drawGrid(layer, w, h, win, chart.time);
    drawSeries(layer, win, key, box, chart.time);
    interact(layer, win, key, box, chart);
    wrap.append(layer);
    summarize(win, chart, key);
    const controls = empty($('ranges'));
    controls.hidden = !chart.time || win.points <= 6;
    for (const count of [6, 12, 24, 0].filter((n) => n < win.points)) {
      const b = el('button', '', count ? '近 ' + count + ' 期' : '全部');
      press(b, count === range);
      b.onclick = () => {
        range = count;
        draw();
        $('ranges').querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      };
      controls.append(b);
    }
    $('chart-save').onclick = () => saveChart(data, chart, key, win);
  }
  $('metric').onchange = () => {
    range = 0;
    draw();
  };
  new ResizeObserver(draw).observe($('svgbox'));
  return function render(result) {
    data = result;
    chart = model(result);
    range = 0;
    $('plot').hidden = !chart;
    if (!chart) return;
    const select = empty($('metric'));
    for (const k of chart.keys) option(select, k, chart.label(k));
    select.hidden = chart.keys.length === 1;
    draw();
  };
}
