/* riso-brief-design · figs-decision.js — 决策:什么情况下要改主意,离那个情况还有多远。
 * 两种:switch 计划在哪几处会改道 · threshold 离那条线还有多远
 */
(function (R) {
  'use strict';

  // ── switch:现在的计划是一条直线;每个「如果」是线上的一个岔口,岔出去通到另一个安排 ──
  // spec: { main:{label, goal?}, forks:[{when, if, then}] }
  var F = R.F;
  R.def('switch', { zh: '计划在哪几处会改道', en: 'Where the plan can turn', cat: 'decision',
    fields: {
      main: { t: 'obj', req: true, d: '现在的计划(蓝色直线)', f: { label: { t: 'str', req: true, d: '计划是什么' }, goal: { t: 'str', d: '线的终点写什么,如「4 月 22 日出货」' } } },
      forks: { t: 'arr', req: true, min: 1, d: '岔口,按时间排', of: { t: 'obj', d: '一个岔口', f: {
        when: { t: 'str', req: true, d: '什么时候到这个岔口,如「1 月 8 日」' }, if: { t: 'str', req: true, d: '如果……' }, then: { t: 'str', req: true, d: '就改成……' } } } }
    },
    eg: { id: 'turns', title: '有 {=f.n} 处可能改道,最早在 {=f.first.when}', spec: { type: 'switch', main: { label: '和甲做首批', goal: '4 月 22 日出货' }, forks: [{ when: '1 月 8 日', if: '书面报价高于 1,290 元', then: '改和乙谈' }, { when: '3 月 12 日', if: '试产良率低于 92%', then: '首批推到 5 月' }] } }
  }, function (s, c) {
    var fk = s.forks, n = fk.length, facts = { n: n, first: fk[0] ? { when: fk[0].when, 'if': fk[0]['if'], then: fk[0].then } : null, whens: fk.map(function (f) { return f.when; }), nFirst: fk.filter(function (f) { return fk[0] && f.when === fk[0].when; }).length }, h, lw = 5 * c.wt;
    if (!c.narrow) {
      var y = 70, xs = 190, xe = c.W - 150, colW = (xe - xs) / n, tw = colW - 30, hs = fk.map(function (f) { return c.wrap(f['if'], c.fs + 1, tw).length * 21 + c.wrap(f.then, c.fs + 1, tw, true).length * 21 + 60; }), mh = Math.max.apply(null, hs);
      c.l(0, y, c.W - 16, y, 'sb', lw); c.pa('M' + c.W + ' ' + y + 'l-18 -10v20Z', 'fb');
      c.t(0, y - 34, '现在的计划', { size: 12, cls: 't3 w7' }); c.t(0, y - 14, s.main.label, { size: c.fs + 3, cls: 'w9 tb' });
      if (s.main.goal) c.t(c.W, y - 16, s.main.goal, { size: c.fs, cls: 'w7 tb', a: 'end' });
      fk.forEach(function (f, i) {
        var x = xs + colW * i + 10, bx = x + 30, by = y + 74;
        c.pa('M' + x + ' ' + y + 'C' + (x + 22) + ' ' + y + ' ' + bx + ' ' + (y + 16) + ' ' + bx + ' ' + (y + 40) + 'V' + (by - 14), 'fn sc rc', { sw: 3 });
        c.pa('M' + bx + ' ' + (by - 4) + 'l-6 -11h12Z', 'fc');
        c.ci(x, y, 9, 'fcard sk', { sw: 2.5, pt: 1 });
        c.t(x, y - 20, f.when, { size: 12, cls: 'w7', a: 'middle' });
        var yy = by + 14;
        c.t(bx - 8, yy, '如果', { size: 12, cls: 'w7 t3' });
        yy += c.para(bx - 8, yy + 22, f['if'], tw, { size: c.fs + 1, cls: 'w5', lh: 21 }) + 30;
        c.t(bx - 8, yy, '就改成', { size: 12, cls: 'w7 tc' });
        c.para(bx - 8, yy + 22, f.then, tw, { size: c.fs + 1, cls: 'w7 tc', lh: 21 });
      });
      h = y + 74 + mh;
    } else {
      var x0 = 14, yy2 = 46, tw2 = c.W - 58;
      c.t(0, 14, '现在的计划', { size: 12, cls: 't3 w7' }); c.t(0, 34, s.main.label, { size: c.fs + 2, cls: 'w9 tb' });
      var ys = [];
      fk.forEach(function (f) {
        ys.push(yy2 + 26);
        var y0 = yy2 + 26, bx = x0 + 34;
        c.pa('M' + x0 + ' ' + y0 + 'C' + x0 + ' ' + (y0 + 16) + ' ' + (x0 + 10) + ' ' + (y0 + 22) + ' ' + (bx - 12) + ' ' + (y0 + 22), 'fn sc rc', { sw: 3 });
        c.pa('M' + (bx - 2) + ' ' + (y0 + 22) + 'l-11 -6v12Z', 'fc');
        c.t(x0 + 16, y0 + 4, f.when, { size: 12, cls: 'w7' });
        var y1 = y0 + 26;
        c.t(bx + 4, y1, '如果', { size: 12, cls: 'w7 t3' });
        y1 += c.para(bx + 4, y1 + 20, f['if'], tw2, { size: c.fs, cls: 'w5', lh: 20 }) + 26;
        c.t(bx + 4, y1, '就改成', { size: 12, cls: 'w7 tc' });
        y1 += c.para(bx + 4, y1 + 20, f.then, tw2, { size: c.fs, cls: 'w7 tc', lh: 20 }) + 10;
        yy2 = y1;
      });
      c.l(x0, 44, x0, yy2 + 14, 'sb', lw); c.pa('M' + x0 + ' ' + (yy2 + 30) + 'l-10 -18h20Z', 'fb');
      ys.forEach(function (y0) { c.ci(x0, y0, 8, 'fcard sk', { sw: 2.5, pt: 1 }); });
      if (s.main.goal) c.t(x0 + 20, yy2 + 28, s.main.goal, { size: c.fs, cls: 'w7 tb' });
      h = yy2 + 40;
    }
    return { h: h, facts: facts, pts: n };
  });

  // ── threshold:每个翻转条件一行,所有行共用一把尺:横轴是「余量占线的百分比」,线在同一个位置。
  // 以前每行自己定比例尺(余量 × 1.9),只要余量大于线的 1% 左右,圆点就落在同一处:4.3% 和 8.5% 一样长,
  // 2.2% 和 40% 也一样长,图等于没画。现在蓝段的长度就是余量占线的百分比,最近的一行最短。
  // 百分比的分母是线(limit),读者拿同一行印出来的「还差多少」和「线」就能算回来;线是 0 时没法按线算,
  // 才用 scale(这把尺子的全长),这时把 scale 也印在同一行。value 写 null = 还没测,排在最后,不进排名。
  function nice(x) { var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), ms = [1, 2, 2.5, 5, 10]; for (var i = 0; i < ms.length; i++) if (ms[i] * p >= x) return ms[i] * p; return 10 * p; }
  R.def('threshold', { zh: '离那条线还有多远', en: 'Distance to the line', cat: 'decision',
    fields: {
      items: { t: 'arr', req: true, min: 1, d: '每条线一行', of: { t: 'obj', d: '一条线', f: {
        name: { t: 'str', req: true, d: '量的是什么' }, value: { t: 'num', req: true, nul: '还没测:这一行排在最后,画虚线框,不进「离线最近」的排名', d: '现在的数' },
        limit: { t: 'num', req: true, d: '那条线' }, unit: { t: 'str', d: '单位' }, better: F.better,
        note: { t: 'str', d: '名字下面一行小字,写过线了会怎样' }, d: F.d,
        scale: { t: 'num', d: '只在线是 0 时写:这把尺子的全长,余量的百分比按它算(线不是 0 时百分比按线算,写了 scale 会报错)' },
        when: { t: 'str', d: 'value 是 null 时写哪天验证,如「3 月 12 日验证」' } } } }
    },
    check: function (s, bad) {
      s.items.forEach(function (i, k) {
        if (i.limit === 0 && !(i.scale > 0)) bad('items[' + k + ']', '的线是 0,没法按线算百分比:写 scale(这把尺子的全长,比如离期限还有多少天)');
        if (i.limit !== 0 && i.scale != null) bad('items[' + k + '].scale', '只在线是 0 时用。线不是 0 时百分比按线算,删掉 scale');
      });
    },
    rules: ['线(limit)是 0 时必须写 scale;线不是 0 时不许写 scale', '百分比 = 余量 ÷ 线;线是 0 时 = 余量 ÷ scale'],
    note: '所有行共用一把尺(余量占线的百分比),余量差得很远的几行(比如 5% 和 500%)放在一起,小的那行会短到看不清,分成两张图。',
    eg: { id: 'lines', title: '离线最近的是{=f.closest.name},余量只有 {=f.closest.marginPct}%', spec: { type: 'threshold', items: [{ name: '电芯价', value: 1180, limit: 1290, unit: '元', better: 'low' }, { name: '良率', value: 94, limit: 92, unit: '个百分点', better: 'high' }, { name: '试产良率', value: null, limit: 92, unit: '个百分点', better: 'high', when: '3 月 12 日验证' }] } }
  }, function (s, c) {
    var all = s.items.map(function (i) {
      var low = i.better !== 'high', pend = i.value == null, m = pend ? null : low ? i.limit - i.value : i.value - i.limit, base = i.limit !== 0 ? Math.abs(i.limit) : i.scale;
      return { name: i.name, value: i.value, limit: i.limit, unit: i.unit || '', note: i.note, d: i.d, when: i.when, low: low, pending: pend, margin: m, base: base, byScale: i.limit === 0,
        marginPct: pend ? null : Math.round(m / base * 1000) / 10, crossed: !pend && m < 0 };
    });
    var it = all.filter(function (i) { return !i.pending; }).sort(function (a, b) { return a.marginPct - b.marginPct; }), pend = all.filter(function (i) { return i.pending; }), rows = it.concat(pend);
    var safe = it.filter(function (i) { return !i.crossed; }), pub = function (i) { return i && { name: i.name, value: i.value, limit: i.limit, unit: i.unit, margin: i.margin, marginPct: i.marginPct }; };
    var facts = { n: all.length, nMeasured: it.length, nPending: pend.length, pending: pend.map(function (i) { return i.name; }), nCrossed: it.length - safe.length,
      crossed: it.filter(function (i) { return i.crossed; }).map(function (i) { return i.name; }), nSafe: safe.length, closest: pub(safe[0]) || null, farthest: pub(it[it.length - 1]) || null, order: rows.map(function (i) { return i.name; }) };
    // 一把尺:线左边是余量(越往左越安全),右边是过线的部分。刻度取整,从线(0)起
    var safeMax = Math.max.apply(null, [0].concat(safe.map(function (i) { return i.marginPct; }))), crossMax = Math.max.apply(null, [0].concat(it.filter(function (i) { return i.crossed; }).map(function (i) { return -i.marginPct; })));
    var step = nice(Math.max(safeMax, crossMax, 1) / 4), safeEnd = safeMax > 0 ? Math.ceil(safeMax / step) * step : (crossMax > 0 ? 0 : step), crossEnd = crossMax > 0 ? Math.ceil(crossMax / step) * step : step * .5;
    var N = c.narrow, lw = N ? 0 : 200, rw = N ? 0 : 178, x0 = lw + (N ? 4 : 12), x1 = c.W - rw - (N ? 4 : 12), k = (x1 - x0) / (safeEnd + crossEnd), xl = x0 + safeEnd * k;
    var X = function (p) { return xl - p * k; }, top = N ? 46 : 34, rh = N ? 120 : 86, bh = 12 * c.wt, h = top + rows.length * rh;
    var pctTxt = function (i) { return i.byScale ? '按 ' + c.fmt(i.base, i.d) + (i.unit ? ' ' + i.unit : ' ') + '算 ' + Math.abs(i.marginPct) + '%' : (i.crossed ? '超出线的 ' : '余量占线的 ') + Math.abs(i.marginPct) + '%'; };
    var gapTxt = function (i) { return i.margin === 0 ? ['正好在线上'] : i.crossed ? [i.low ? '已超出 ' : '低于底线 ', -i.margin] : [i.low ? '还可再加 ' : '高于底线 ', i.margin]; };
    // 刻度和网格:每 step 一条细线,线本身那一格写「线」
    c.t(0, N ? 14 : 14, '余量占线的百分比,越往左离线越远', { size: 12, cls: 't3' });
    var ticks = [];
    for (var t = 0; t <= safeEnd + 1e-9; t += step) ticks.push(t);
    for (var t2 = step; t2 <= crossEnd + 1e-9 && crossMax > 0; t2 += step) ticks.push(-t2);
    // 网格只画在每一行放条的那一段:通长的竖线会从名字和数中间穿过去
    var grid = function (y0, y1) { ticks.forEach(function (p) { if (p !== 0) c.l(X(p), y0, X(p), y1, 'sr', 1, { dash: '2 3' }); }); };
    ticks.forEach(function (p) {
      var x = X(p), a = Math.abs(p);
      c.l(x, top - 6, x, top, p === 0 ? 'sk' : 'sr', p === 0 ? 2 : 1);
      c.t(x, top - 10, p === 0 ? '线' : (p < 0 ? '过 ' : '') + c.fmt(a, a % 1 ? 1 : 0) + '%', { size: 11.5, cls: p === 0 ? 'w7' : 't3', a: x < 24 ? 'start' : x > c.W - 24 ? 'end' : 'middle' });
    });
    if (!N) c.t(c.W, 14, '离线还有多远', { size: 12, cls: 't3', a: 'end' });
    rows.forEach(function (i, n) {
      // 窄图:名字和「还可再加…」在第一行,圆点上面的数要落在它下面,中间留够一行的空
      var y = top + n * rh, cy = y + (N ? 60 : 40), hot = i === safe[0];
      c.l(0, y, c.W, y, n === 0 ? 'sk' : 'sr', n === 0 ? 1.5 : 1);
      if (N) { c.t(0, y + 22, i.name, { size: c.fs + 1, cls: 'w7' }); if (i.note) c.t(0, cy + 44, i.note, { size: 12, cls: 't3' }); }
      else { c.t(0, cy - 2, i.name, { size: c.fs + 1, cls: 'w7' }); if (i.note) c.t(0, cy + 18, i.note, { size: 12, cls: 't3' }); }
      grid(cy - 15, cy + 15);
      if (i.pending) {
        // 还没测:虚线框 + 「待测」,不画圆点,也不算进最近的排名
        c.r(x0 + .75, cy - bh / 2 + .75, x1 - x0 - 1.5, bh - 1.5, 'fn sm', { r: 3, sw: 1.5, dash: '4 3', pt: 1 });
        c.l(xl, cy - 15, xl, cy + 15, 'sk', 2.5);
        var wt = '待测' + (i.when ? ' · ' + i.when : '');
        if (N) c.t(c.W, y + 22, '待测', { size: c.fs + 1, cls: 'w7', a: 'end' }); else c.t(c.W, cy + 2, '待测', { size: c.fs + 5, cls: 'w9', a: 'end' });
        c.t(N ? 0 : c.W, N ? cy + 26 : cy + 22, [i.when || '还没有数', ' · 线 ', [c.fmt(i.limit, i.d), 'w7'], i.unit ? ' ' + i.unit : ''], { size: 12, cls: 't3', a: N ? 'start' : 'end', v: i.limit });
        return;
      }
      var xv = X(i.marginPct), g = gapTxt(i);
      c.r(x0, cy - bh / 2, x1 - x0, bh, 'ft', { r: 3 });
      if (x1 > xl) c.r(xl, cy - bh / 2, x1 - xl, bh, 'fct', { r: 3 });
      c.r(Math.min(xl, xv), cy - bh / 2, Math.abs(xl - xv), bh, i.crossed ? 'fc' : 'fb', { r: 3, pt: 1 });
      c.l(xl, cy - 15, xl, cy + 15, 'sk', 2.5);
      c.ci(xv, cy, 7.5, 'fcard ' + (i.crossed ? 'sc' : 'sb'), { sw: 3, pt: 1 });
      // 现在的数印在圆点上面;线的数和百分比印在条下面(窄图)或右栏(宽图)
      c.num(Math.max(14, Math.min(c.W - 14, xv)), cy - 15, i.value, { d: i.d, size: 12, cls: 'w7 ' + (i.crossed ? 'tc' : 'tb'), a: 'middle' });
      var gs = g.length === 1 ? [g[0]] : [[g[0], 'w5', c.fs], [c.fmt(g[1], i.d), 'w9'], [i.unit ? ' ' + i.unit : '', 'w5', c.fs]];
      if (N) {
        c.t(c.W, y + 22, gs, { size: c.fs + 3, cls: i.crossed ? 'tc' : '', a: 'end', v: g.length === 1 ? null : g[1] });
        var lt = '线 ' + c.fmt(i.limit, i.d) + (i.unit ? ' ' + i.unit : ''), lx = c.tw(lt, 12, true);
        c.t(0, cy + 26, lt, { size: 12, cls: 'w7', v: i.limit });
        c.t(lx + 4, cy + 26, ' · ' + pctTxt(i) + (hot ? ' · 离线最近' : ''), { size: 12, cls: hot ? 'w7' : 't3', v: Math.abs(i.marginPct) });
      } else {
        c.t(c.W, cy + 2, gs, { size: c.fs + 7, cls: 'tight' + (i.crossed ? ' tc' : ''), a: 'end', v: g.length === 1 ? null : g[1] });
        c.t(c.W, cy + 22, pctTxt(i), { size: 12, cls: hot ? 'w7' : 't3', a: 'end', v: Math.abs(i.marginPct) });
        if (hot) c.tag(c.W, cy + 44, '离线最近', 'fy', 'toy', { a: 'end', size: 11 });
        c.t(xl + 6, cy + 30, '线 ' + c.fmt(i.limit, i.d), { size: 12, cls: 'w7', a: xl + 6 + c.tw('线 ' + c.fmt(i.limit, i.d), 12, true) > x1 + 10 ? 'end' : 'start', v: i.limit });
      }
    });
    c.l(0, h, c.W, h, 'sr', 1);
    return { h: h + 2, facts: facts, pts: it.length * 2 + pend.length };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
