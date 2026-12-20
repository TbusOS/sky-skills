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
  // spec: { items:[{name, value, limit, unit?, better:'low'|'high', note?, d?, scale?}] }   余量按 limit 的百分比算;limit 是 0 的给 scale(这把尺子的全长)
  R.def('threshold', { zh: '离那条线还有多远', en: 'Distance to the line', cat: 'decision',
    fields: {
      items: { t: 'arr', req: true, min: 1, d: '每条线一行', of: { t: 'obj', d: '一条线', f: {
        name: { t: 'str', req: true, d: '量的是什么' }, value: { t: 'num', req: true, d: '现在的数' }, limit: { t: 'num', req: true, d: '那条线' },
        unit: { t: 'str', d: '单位' }, better: F.better, note: { t: 'str', d: '名字下面一行小字,写过线了会怎样' }, d: F.d,
        scale: { t: 'num', d: '线是 0 时这把尺子的全长(余量的百分比按它算)' } } } }
    },
    eg: { id: 'lines', title: '离线最近的是{=f.closest.name}', spec: { type: 'threshold', items: [{ name: '电芯价', value: 1180, limit: 1290, unit: '元', better: 'low' }, { name: '良率', value: 94, limit: 92, unit: '个百分点', better: 'high' }] } }
  }, function (s, c) {
    var it = s.items.map(function (i) { var low = i.better !== 'high', m = low ? i.limit - i.value : i.value - i.limit; return { name: i.name, value: i.value, limit: i.limit, unit: i.unit || '', note: i.note, d: i.d, low: low, margin: m, marginPct: Math.round(m / (i.scale || Math.abs(i.limit) || Math.abs(i.value) || 1) * 1000) / 10, crossed: m < 0 }; })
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
