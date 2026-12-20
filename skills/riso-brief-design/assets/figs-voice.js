/* riso-brief-design · figs-voice.js — 谁说的:谁站哪边、结论站在什么上面、一句话转了几道手。
 * 三种:voices 谁在哪件事上站哪边 · assay 每条结论站在什么上面 · hops 一句话转了几道手
 */
(function (R) {
  'use strict';
  var G = R.GRADES, ORDER = R.GRADE_ORDER, M = R.MARKS;

  // ── voices:行是议题,列是人。蓝 = 赞成桌上的方案,珊瑚 = 反对,空心 = 有保留,短横 = 没表态 ──
  // spec: { people:[{name, role?}], topics:[{name, stances:['for'|'against'|'hold'|null, …], outcome:'agree|lean|split|open'}] }
  var F = R.F, OUTCOME = { t: 'enum', req: true, d: '这个议题最后怎样', vals: { agree: '共识', lean: '倾向', split: '分歧', open: '待定' } };
  R.def('voices', { zh: '谁在哪件事上站哪边', en: 'Who stood where', cat: 'voice',
    fields: {
      people: { t: 'arr', req: true, min: 1, d: '到场的人,一人一列', of: { t: 'obj', d: '一个人', f: { name: { t: 'str', req: true, d: '名字' }, role: { t: 'str', d: '角色,印在名字下面' } } } },
      topics: { t: 'arr', req: true, min: 1, d: '议题,一行一个', of: { t: 'obj', d: '一个议题', f: {
        name: { t: 'str', req: true, d: '议题,写成桌上的那个方案' },
        stances: { t: 'arr', req: true, d: '每个人的态度,顺序和 people 一样', of: { t: 'enum', nul: '没表态(短横)', d: '一个人的态度', vals: { for: '赞成桌上的方案(蓝)', against: '反对(珊瑚)', hold: '有保留(空心)' } } },
        outcome: OUTCOME } } }
    },
    rules: ['每个议题 stances 的个数和 people 一样多,没表态写 null'],
    check: function (s, bad) { s.topics.forEach(function (t, i) { if (t.stances.length !== s.people.length) bad('topics[' + i + '].stances', '有 ' + t.stances.length + ' 项,people 有 ' + s.people.length + ' 人,要一样多(没表态写 null)'); }); },
    eg: { id: 'stand', title: '{=f.topics} 个议题里 {=f.nSplit} 个有分歧', spec: { type: 'voices', people: [{ name: '陆明远', role: '产品' }, { name: '周见山', role: '采购' }], topics: [{ name: '先只和甲谈', stances: ['for', 'for'], outcome: 'agree' }, { name: '模具归我们', stances: ['hold', 'against'], outcome: 'split' }, { name: '谁去查诉讼', stances: [null, 'against'], outcome: 'open' }] } }
  }, function (s, c) {
    var np = s.people.length, quiet = s.people.map(function (p, k) { return { name: p.name, n: s.topics.filter(function (t) { return t.stances[k] == null; }).length }; }).sort(function (a, b) { return b.n - a.n; })[0];
    var against = s.people.map(function (p, k) { return { name: p.name, n: s.topics.filter(function (t) { return t.stances[k] === 'against'; }).length }; }).sort(function (a, b) { return b.n - a.n; })[0];
    var split = s.topics.filter(function (t) { return t.outcome === 'split'; }), facts = { topics: s.topics.length, people: np, nSplit: split.length, splitNames: split.map(function (t) { return t.name; }), nOpen: s.topics.filter(function (t) { return t.outcome === 'open'; }).length,
      nAgree: s.topics.filter(function (t) { return t.outcome === 'agree'; }).length, quiet: quiet && quiet.n ? quiet : null, against: against && against.n ? against : null,
      unanimous: s.topics.filter(function (t) { return t.stances.every(function (x) { return x === 'for'; }); }).length };
    // legend = 图例里的样子,不是数据点,不带 data-pt(check_figures.mjs 按 data-pt 数点,图例算进去就多 4 个)
    function dot(x, y, st, r, legend) {
      var pt = legend ? 0 : 1;
      if (st === 'for') c.ci(x, y, r, 'fb', { pt: pt, k: st });
      else if (st === 'against') c.ci(x, y, r, 'fc', { pt: pt, k: st });
      else if (st === 'hold') c.ci(x, y, r - 1, 'fcard sk', { sw: 2, pt: pt, k: st });
      else c.l(x - 6, y, x + 6, y, 'sm', 2, { pt: pt, k: 'none' });
    }
    function outcome(x, y, o, a) {
      var w = c.tw(M[o].zh, c.fs, true), x0 = a === 'end' ? x - w - 20 : x;
      if (o === 'agree') c.ci(x0 + 7, y - 4.5, 6, 'fv');
      else if (o === 'lean') { c.ci(x0 + 7, y - 4.5, 5.25, 'fn sv', { sw: 1.5 }); c.pa('M' + (x0 + 7) + ' ' + (y - 9.75) + 'a5.25 5.25 0 0 0 0 10.5Z', 'fv'); }
      else if (o === 'split') { c.ci(x0 + 3.6, y - 4.5, 3.6, 'fb'); c.ci(x0 + 10.4, y - 4.5, 3.6, 'fc'); }
      else { c.ci(x0 + 7, y - 4.5, 6, 'fy'); c.ci(x0 + 7, y - 4.5, 5.4, 'fn sk', { sw: 1.2 }); }
      c.t(x0 + 20, y, M[o].zh, { size: c.fs, cls: o === 'split' || o === 'open' ? 'w7' : 't2' });
    }
    var h, y;
    if (!c.narrow) {
      var lw = 300, rw = 96, cw = (c.W - lw - rw) / np, top = 58, rh = 50;
      s.people.forEach(function (p, k) { var x = lw + cw * (k + .5); c.t(x, 22, p.name, { size: c.fs + 1, cls: 'w7', a: 'middle' }); if (p.role) c.t(x, 41, p.role, { size: 12, cls: 't3', a: 'middle' }); });
      c.t(c.W, 22, '最后', { size: 12, cls: 't3', a: 'end' });
      s.topics.forEach(function (t, i) {
        y = top + i * rh; c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
        if (t.outcome === 'split') c.r(lw - 8, y + 6, c.W - lw - rw + 4, rh - 12, 'fkt', { r: 6 });
        c.para(0, y + (c.wrap(t.name, c.fs + 1, lw - 24, true).length > 1 ? 21 : 30), t.name, lw - 24, { size: c.fs + 1, cls: 'w7', lh: 19 });
        t.stances.forEach(function (st, k) { dot(lw + cw * (k + .5), y + rh / 2, st, 9); });
        outcome(c.W, y + rh / 2 + 5, t.outcome, 'end');
      });
      y = top + s.topics.length * rh; c.l(0, y, c.W, y, 'sr', 1);
      var lx = 0, ly = y + 26; [['for', '赞成桌上的方案'], ['against', '反对'], ['hold', '有保留'], [null, '没表态']].forEach(function (q) { dot(lx + 8, ly - 4, q[0], 7, true); c.t(lx + 22, ly, q[1], { size: 12, cls: 't2' }); lx += 22 + c.tw(q[1], 12) + 22; });
      h = ly + 10;
    } else {
      var cw2 = c.W / np; y = 0;
      s.topics.forEach(function (t, i) {
        var ls = c.wrap(t.name, c.fs + 1, c.W - 70, true);
        c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
        c.tl(0, y + 24, ls, { size: c.fs + 1, cls: 'w7', lh: 19 }); outcome(c.W, y + 24, t.outcome, 'end');
        var yy = y + 24 + ls.length * 19 + 6;
        t.stances.forEach(function (st, k) { var x = cw2 * k; dot(x + 8, yy, st, 7); c.t(x + 20, yy + 4, s.people[k].name, { size: 12, cls: st ? 't2' : 't3' }); });
        y = yy + 22;
      });
      c.l(0, y, c.W, y, 'sr', 1);
      var lx2 = 0; [['for', '赞成'], ['against', '反对'], ['hold', '有保留'], [null, '没表态']].forEach(function (q) { dot(lx2 + 7, y + 20, q[0], 6, true); c.t(lx2 + 18, y + 24, q[1], { size: 12, cls: 't2' }); lx2 += 18 + c.tw(q[1], 12) + 14; });
      h = y + 34;
    }
    return { h: h, facts: facts, pts: s.topics.length * np };
  });

  // ── assay:每条结论后面一排方块,一个方块是一处出处,样子是它的分级。一排全是线框的结论,先别拿去用 ──
  // spec: { items:[{name, grades:['doc','self',…]}] }
  R.def('assay', { zh: '每条结论站在什么上面', en: 'What each claim rests on', cat: 'voice',
    fields: {
      items: { t: 'arr', req: true, min: 1, d: '每条结论一行', of: { t: 'obj', d: '一条结论', f: {
        name: { t: 'str', req: true, d: '结论' }, grades: { t: 'arr', req: true, min: 1, d: '这条结论的每处出处,一处一个方块', of: F.grade('一处出处') } } } }
    },
    eg: { id: 'rests', title: '{=f.n} 条结论里有 {=f.nNoHard} 条没有硬依据', spec: { type: 'assay', items: [{ name: '甲的报价最低', grades: ['doc', 'doc'] }, { name: '甲能锁价 90 天', grades: ['self'] }] } }
  }, function (s, c) {
    var it = s.items.map(function (i) { var gs = i.grades.slice().sort(function (a, b) { return ORDER.indexOf(a) - ORDER.indexOf(b); }), hard = gs.filter(function (g) { return G[g].hard; }).length; return { name: i.name, grades: gs, n: gs.length, hard: hard }; });
    var none = it.filter(function (i) { return i.hard === 0; }), facts = { n: it.length, nNoHard: none.length, noHard: none.map(function (i) { return i.name; }), solid: it.filter(function (i) { return i.hard >= 2; }).length, one: it.filter(function (i) { return i.hard === 1; }).length,
      sources: it.reduce(function (a, i) { return a + i.n; }, 0), weakest: it.slice().sort(function (a, b) { return a.hard - b.hard || a.n - b.n; })[0] };
    var lw = c.narrow ? 0 : 360, sq = 20 * Math.min(1.2, c.wt), gap = 5, y = 0;
    it.forEach(function (i, k) {
      var ls = c.wrap(i.name, c.fs + 1, c.narrow ? c.W - 8 : lw - 24, true), rh = c.narrow ? ls.length * 20 + 56 : Math.max(46, ls.length * 20 + 24), weak = i.hard === 0;
      c.l(0, y, c.W, y, k === 0 ? 'sk' : 'sr', k === 0 ? 1.5 : 1);
      c.tl(0, y + (c.narrow ? 24 : (rh - ls.length * 20) / 2 + 15), ls, { size: c.fs + 1, cls: 'w7' + (weak ? ' tc' : ''), lh: 20 });
      var sy = c.narrow ? y + ls.length * 20 + 16 : y + (rh - sq) / 2;
      i.grades.forEach(function (g, j) { R.gradeBar(c, lw + j * (sq + gap), sy, sq, sq, g, { pt: 1 }); });
      c.t(c.W, sy + sq / 2 + 4.5, weak ? '没有硬依据' : i.hard === 1 ? '只有 1 处硬依据' : i.hard + ' 处硬依据', { size: c.fs2, cls: weak ? 'w7 tc' : i.hard === 1 ? 'w5' : 't2', a: 'end' });
      y += rh;
    });
    c.l(0, y, c.W, y, 'sr', 1);
    return { h: y + 2, facts: facts, pts: facts.sources, grades: [].concat.apply([], it.map(function (i) { return i.grades; })) };
  });

  // ── hops:一句话从谁嘴里出来,经过谁,才到我们这。中间每多一个人,就多一道线框 ──
  // spec: { us?:'我们', items:[{claim, hops:[{who, side?:'theirs'|'third'}]}] }   hops 从最初说这话的人排到传给我们的人
  R.def('hops', { zh: '一句话转了几道手', en: 'How many hands it passed', cat: 'voice',
    fields: {
      us: { t: 'str', d: '最后听到的人,画在最右边', def: '我们' },
      items: { t: 'arr', req: true, min: 1, d: '每句话一行', of: { t: 'obj', d: '一句话', f: {
        claim: { t: 'str', req: true, d: '那句话' },
        hops: { t: 'arr', req: true, min: 1, d: '从最初说这话的人,排到传给我们的人', of: { t: 'obj', d: '经手的一个人', f: { who: { t: 'str', req: true, d: '谁' } } } } } } }
    },
    eg: { id: 'hands', title: '{=f.n} 句话里 {=f.nFar} 句不是当面听到的', spec: { type: 'hops', items: [{ claim: '电芯 1,180 元', hops: [{ who: '电芯厂' }, { who: '甲的销售' }] }, { claim: '排期留到 1 月 15 日', hops: [{ who: '乙的销售' }] }] } }
  }, function (s, c) {
    var us = s.us || '我们', it = s.items.map(function (i) { return { claim: i.claim, hops: i.hops, layers: i.hops.length - 1 }; });
    var far = it.filter(function (i) { return i.layers >= 1; }), facts = { n: it.length, nDirect: it.length - far.length, nFar: far.length, farNames: far.map(function (i) { return i.claim; }), farthest: it.slice().sort(function (a, b) { return b.layers - a.layers; })[0] };
    var lw = c.narrow ? 0 : 270, y = 0, ph = 28, fsz = 12.5;
    it.forEach(function (i, k) {
      var ls = c.wrap(i.claim, c.fs + 1, c.narrow ? c.W - 90 : lw - 24, true), nodes = i.hops.concat([{ who: us, side: 'ours' }]), x = lw, yy = c.narrow ? y + ls.length * 20 + 18 : y + 12, startY = yy;
      c.l(0, y, c.W, y, k === 0 ? 'sk' : 'sr', k === 0 ? 1.5 : 1);
      nodes.forEach(function (nd, j) {
        var w = c.tw(nd.who, fsz, true) + 22;
        if (x + w > c.W - (c.narrow ? 0 : 96) && x > lw) { x = lw; yy += ph + 10; }
        if (j > 0) { if (x > lw) { c.l(x - 22, yy + ph / 2, x - 9, yy + ph / 2, j === nodes.length - 1 && i.layers === 0 ? 'sk' : 'sm', 1.5); c.pa('M' + (x - 3) + ' ' + (yy + ph / 2) + 'l-7 -4v8Z', j === nodes.length - 1 && i.layers === 0 ? 'fk' : 'fm'); } }
        if (nd.side === 'ours') { c.r(x, yy, w, ph, 'fb', { r: 14, pt: 1 }); c.t(x + 11, yy + ph / 2 + 4.5, nd.who, { size: fsz, cls: 'w7 tob' }); }
        else if (j === 0) { c.r(x, yy, w, ph, 'fct', { r: 14, pt: 1 }); c.r(x + .75, yy + .75, w - 1.5, ph - 1.5, 'fn sc', { r: 13.25, sw: 1.5 }); c.t(x + 11, yy + ph / 2 + 4.5, nd.who, { size: fsz, cls: 'w7 tc' }); }
        else { c.r(x + .75, yy + .75, w - 1.5, ph - 1.5, 'fn sc', { r: 13.25, sw: 1.5, dash: '4 3', pt: 1 }); c.t(x + 11, yy + ph / 2 + 4.5, nd.who, { size: fsz, cls: 'w5 tc' }); }
        x += w + 26;
      });
      var rh = c.narrow ? yy + ph + 14 - y : Math.max(ls.length * 20 + 26, yy + ph + 12 - y);
      c.tl(0, c.narrow ? y + 24 : y + (rh - ls.length * 20) / 2 + 15, ls, { size: c.fs + 1, cls: 'w7', lh: 20 });
      c.t(c.W, c.narrow ? y + 24 : startY + ph / 2 + 4.5, i.layers === 0 ? '当面说的' : '转了 ' + i.layers + ' 道', { size: c.fs, cls: i.layers === 0 ? 't2' : 'w7 tc', a: 'end', v: i.layers === 0 ? null : i.layers });
      y += rh;
    });
    c.l(0, y, c.W, y, 'sr', 1);
    return { h: y + 2, facts: facts, pts: it.reduce(function (a, i) { return a + i.hops.length + 1; }, 0) };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
