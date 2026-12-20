/* riso-brief-design · figs-decision.js — 决策:什么情况下要改主意,离那个情况还有多远。
 * 两种:switch 计划在哪几处会改道 · threshold 离那条线还有多远
 */
(function (R) {
  'use strict';

  // ── switch:现在的计划是一条直线;每个「如果」是线上的一个岔口,岔出去通到另一个安排 ──
  // spec: { main:{label, goal?}, forks:[{when, if, then}] }
  R.def('switch', { zh: '计划在哪几处会改道', en: 'Where the plan can turn', cat: 'decision' }, function (s, c) {
    var fk = s.forks, n = fk.length, facts = { n: n, first: fk[0] ? { when: fk[0].when, 'if': fk[0]['if'], then: fk[0].then } : null, whens: fk.map(function (f) { return f.when; }) }, h, lw = 5 * c.wt;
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

  // ── threshold:每个翻转条件一把尺,线在哪、现在在哪、中间还隔多少。过线的一侧永远在右边,离线最近的排最上 ──
  // spec: { items:[{name, value, limit, unit?, better:'low'|'high', note?, d?, scale?}] }
  // 余量和超出的百分比一律按线(limit)算,读者拿图上印的两个数就能重算。scale 只在线是 0 时用
  // (这时没法按线算,scale 是这把尺子的全长)。线不是 0 还给了 scale 的,不理它:以前照用,
  // 9 对 4 印成「超过 41.7%」(5/12),页面上没有 12,谁也算不回来
  R.def('threshold', { zh: '离那条线还有多远', en: 'Distance to the line', cat: 'decision' }, function (s, c) {
    var it = s.items.map(function (i) { var low = i.better !== 'high', m = low ? i.limit - i.value : i.value - i.limit; return { name: i.name, value: i.value, limit: i.limit, unit: i.unit || '', note: i.note, d: i.d, low: low, margin: m, marginPct: Math.round(m / (Math.abs(i.limit) || i.scale || Math.abs(i.value) || 1) * 1000) / 10, crossed: m < 0 }; })
      .sort(function (a, b) { return a.marginPct - b.marginPct; });
    var safe = it.filter(function (i) { return !i.crossed; }), facts = { n: it.length, nCrossed: it.length - safe.length, crossed: it.filter(function (i) { return i.crossed; }).map(function (i) { return i.name; }), closest: safe[0] || null, farthest: it[it.length - 1], order: it.map(function (i) { return i.name; }) };
    var lw = c.narrow ? 0 : 214, rw = c.narrow ? 0 : 150, x0 = lw + 8, x1 = c.W - rw - 8, rh = c.narrow ? 118 : 84, h = it.length * rh, bh = 12 * c.wt;
    it.forEach(function (i, k) {
      var y = k * rh, cy = y + (c.narrow ? 62 : 36), span = Math.max(Math.abs(i.margin) * 1.9, Math.abs(i.limit) * .02), a = i.limit - span, b = i.limit + span;
      var X = function (v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return x0 + (i.low ? t : 1 - t) * (x1 - x0); }, xl = X(i.limit), xv = X(i.value), hot = !i.crossed && i === safe[0];
      c.l(0, y, c.W, y, k === 0 ? 'sk' : 'sr', k === 0 ? 1.5 : 1);
      var gap = i.crossed ? '已过线 ' + c.fmt(-i.margin, i.d) : '还差 ' + c.fmt(i.margin, i.d);
      if (c.narrow) { c.t(0, y + 24, i.name, { size: c.fs + 1, cls: 'w7' }); c.t(c.W, y + 25, gap + (i.unit ? ' ' + i.unit : ''), { size: c.fs + 2, cls: 'w9' + (i.crossed ? ' tc' : ''), a: 'end', v: Math.abs(i.margin) }); if (i.note) c.t(0, y + 110, i.note, { size: 12, cls: 't3' }); }
      else {
        c.t(0, cy - 2, i.name, { size: c.fs + 1, cls: 'w7' }); if (i.note) c.t(0, cy + 18, i.note, { size: 12, cls: 't3' });
        c.t(c.W, cy + 2, [gap, i.unit ? [' ' + i.unit, 'w5', c.fs] : ''], { size: c.fs + 7, cls: 'w9 tight' + (i.crossed ? ' tc' : ''), a: 'end', v: Math.abs(i.margin) });
        c.t(c.W, cy + 22, (i.crossed ? '超过 ' : '余量 ') + Math.abs(i.marginPct) + '%', { size: 12, cls: hot ? 'w7' : 't3', a: 'end' });
        if (hot) c.tag(c.W, cy + 44, '离线最近', 'fy', 'toy', { a: 'end', size: 11 });
      }
      c.r(x0, cy - bh / 2, x1 - x0, bh, 'ft', { r: 3 });
      c.r(xl, cy - bh / 2, x1 - xl, bh, 'fct', { r: 3 });
      c.r(Math.min(xl, xv), cy - bh / 2, Math.abs(xl - xv), bh, i.crossed ? 'fc' : 'fb', { r: 3, pt: 1 });
      c.l(xl, cy - 16, xl, cy + 16, 'sk', 2.5);
      c.ci(xv, cy, 8, 'fcard ' + (i.crossed ? 'sc' : 'sb'), { sw: 3, pt: 1 });
      c.num(xv, cy - 16, i.value, { d: i.d, size: 12, cls: 'w7 ' + (i.crossed ? 'tc' : 'tb'), a: 'middle' });
      c.t(xl, cy + 31, '线 ' + c.fmt(i.limit, i.d), { size: 12, cls: 'w7', a: xl > c.W - 40 ? 'end' : 'middle', v: i.limit });
      if (k === 0) c.t(x1, cy - 16, '过线 →', { size: 11.5, cls: 'tc w7', a: 'end' });
    });
    c.l(0, h, c.W, h, 'sr', 1);
    return { h: h + 2, facts: facts, pts: it.length * 2 };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
