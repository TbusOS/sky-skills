/* riso-brief-design · figs-company.js — 公司画像:对方说的和查得到的差多少。
 * 三种:claims 自述对记录 · capacity 我们的单占它多大 · coverage 六个方面各查到多少
 * (六格的画像本身是页面上的 profile 块,不是图。)
 */
(function (R) {
  'use strict';
  var G = R.GRADES, ORDER = R.GRADE_ORDER;

  // ── claims:同一件事,对方说的一条,查到的一条,上下摆。差得超过容差的,右边印出差多少 ──
  // spec: { tolerance?:10, rows:[{name, unit?, claim:{value, label?}, found:{value, grade, label}}] }
  var F = R.F, VAL = function (d) { return { t: 'obj', req: true, d: d, f: { value: { t: 'num', req: true, d: '数' }, label: { t: 'str', d: '这一条叫什么' } } }; };
  R.def('claims', { zh: '自述对记录', en: 'Claimed vs on record', cat: 'company',
    fields: {
      tolerance: { t: 'num', d: '差在百分之几以内算对得上', def: 10, unit: '%' },
      rows: { t: 'arr', req: true, min: 1, d: '每个数一行', of: { t: 'obj', d: '一个数', f: {
        name: { t: 'str', req: true, d: '比的是什么' }, unit: { t: 'str', d: '单位' },
        claim: { t: 'obj', req: true, d: '对方说的(画成线框)', f: { value: { t: 'num', req: true, d: '数' }, label: { t: 'str', d: '叫什么', def: '对方自述' } } },
        found: { t: 'obj', req: true, d: '我们查到的', f: { value: { t: 'num', req: true, d: '数' }, grade: F.grade('查到的这个数有什么依据'), label: { t: 'str', d: '叫什么,如「社保记录」;四个字以内,手机上这一栏只有 62 像素' } } },
        scope: { t: 'str', d: '两个数的口径不同(年份、范围、对象不一样)时写一句为什么,这一行只摆出来不判「对得上 / 对不上」,比如「自报的是 2026 年全员,社保是 2025 年参保的」' } } } }
    },
    note: '只有时间、对象、范围都相同的两个数才判对得上、对不上;口径不同的写 scope,不判。',
    eg: { id: 'said', title: '{=f.n} 个数里 {=f.nOff} 个对不上', spec: { type: 'claims', rows: [{ name: '员工人数', unit: '人', claim: { value: 1200 }, found: { value: 1150, grade: 'doc', label: '社保记录' } }, { name: '月产能', unit: '台', claim: { value: 60000 }, found: { value: 34000, grade: 'infer', label: '按产线推的' } }] } }
  }, function (s, c) {
    var tol = s.tolerance == null ? 10 : s.tolerance;
    // 口径不同(scope)的一行不判:2026 年自报的全员和 2025 年的参保人数、产线总数和当天开着的条数,本来就可以同时成立
    var rows = s.rows.map(function (r) { var pct = Math.round((r.found.value - r.claim.value) / r.claim.value * 100), sc = r.scope || null; return { name: r.name, unit: r.unit || '', claim: r.claim.value, found: r.found.value, pct: pct, scope: sc, off: !sc && Math.abs(pct) > tol, grade: r.found.grade, r: r }; });
    var cmp = rows.filter(function (r) { return !r.scope; }), offs = cmp.filter(function (r) { return r.off; }), worst = cmp.slice().sort(function (a, b) { return Math.abs(b.pct) - Math.abs(a.pct); })[0] || null;
    var facts = { n: rows.length, nCompared: cmp.length, nScope: rows.length - cmp.length, scopeNames: rows.filter(function (r) { return r.scope; }).map(function (r) { return r.name; }),
      nOff: offs.length, nOk: cmp.length - offs.length, worst: worst, offNames: offs.map(function (r) { return r.name; }), tolerance: tol };
    var lw = c.narrow ? 0 : 150, sw = c.narrow ? 62 : 92, gw = c.narrow ? 0 : 168, x0 = lw + sw, bw = c.W - x0 - gw - 64, rh = c.narrow ? 104 : 86, top = 4, bh = 15 * c.wt;
    var sLines = rows.map(function (r) { return r.scope ? c.wrap('口径:' + r.scope, 12, c.narrow ? c.W : c.W - x0) : []; }), hs = rows.map(function (r, i) { return rh + sLines[i].length * 17; });
    var h = top + hs.reduce(function (a, b) { return a + b; }, 0), y = top;
    rows.forEach(function (r, i) {
      var mx = Math.max(r.claim, r.found), y1 = y + (c.narrow ? 50 : 30), y2 = y1 + (c.narrow ? 24 : 26);
      c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
      var gap = r.scope ? '口径不同' : r.off ? (r.pct < 0 ? '少 ' : '多 ') + Math.abs(r.pct) + '%' : '对得上';
      if (c.narrow) {
        c.t(0, y + 26, r.name, { size: c.fs + 2, cls: 'w7' });
        c.t(c.W, y + 27, gap, { size: r.off ? c.fs + 6 : c.fs, cls: r.off ? 'w9 tc tight' : 't3', a: 'end', v: r.off ? Math.abs(r.pct) : null });
      } else {
        c.t(0, y1 + 5, r.name, { size: c.fs + 2, cls: 'w7' });
        if (r.unit) c.t(0, y1 + 25, r.unit, { size: c.fs2, cls: 't3' });
        c.t(c.W, y1 + 16, gap, { size: r.off ? c.fs + 15 : c.fs + 1, cls: r.off ? 'w9 tc tight' : 't3', a: 'end', v: r.off ? Math.abs(r.pct) : null });
        if (r.off) c.t(c.W, y1 + 40, '查到的比说的' + (r.pct < 0 ? '少' : '多'), { size: 12, cls: 't3', a: 'end' });
        else if (r.scope) c.t(c.W, y1 + 40, '不判对得上、对不上', { size: 12, cls: 't3', a: 'end' });
      }
      if (sLines[i].length) c.tl(c.narrow ? 0 : x0, y2 + 30, sLines[i], { size: 12, cls: 't2', lh: 17 });
      c.t(lw, y1 + 4.5, r.r.claim.label || '对方自述', { size: 12, cls: 'tc w5' });
      R.gradeBar(c, x0, y1 - bh / 2, Math.max(6, bw * r.claim / mx), bh, 'self', { pt: 1 });
      c.num(x0 + Math.max(6, bw * r.claim / mx) + 8, y1 + 5, r.claim, { size: c.fs + 1, cls: 'tc w5' });
      c.t(lw, y2 + 4.5, r.r.found.label || G[r.grade].zh, { size: 12, cls: 'w7' });
      R.gradeBar(c, x0, y2 - bh / 2, Math.max(6, bw * r.found / mx), bh, r.grade, { pt: 1 });
      c.num(x0 + Math.max(6, bw * r.found / mx) + 8, y2 + 5, r.found, { size: c.fs + 1, cls: 'w9' });
      y += hs[i];
    });
    c.l(0, h, c.W, h, 'sr', 1);
    // 对方说的那一条算一处「对方自述」,查到的那一条按它自己的档
    return { h: h + 2, facts: facts, pts: rows.length * 2, grades: [].concat.apply([], rows.map(function (r) { return ['self', r.grade]; })) };
  });

  // ── capacity:它一个月能做多少、已经排给别人多少、我们的单放进去占多大 ──
  // spec: { unit, capacity:{value, label?, grade?}, claimed?:{value, label?}, booked:{value, label?}, ours:{value, label?} }
  R.def('capacity', { zh: '我们的单占它多大', en: 'Our share of their line', cat: 'company',
    fields: {
      unit: { t: 'str', req: true, d: '单位,如「台 / 月」' },
      capacity: { t: 'obj', req: true, d: '它的产能(我们认的那个数)', f: { value: { t: 'num', req: true, d: '数' }, label: { t: 'str', d: '叫什么', def: '查到的月产能' }, grade: F.grade('这个数有什么依据', false) } },
      claimed: { t: 'obj', d: '它自己说的产能,画成虚线框', f: { value: { t: 'num', req: true, d: '数' }, label: { t: 'str', d: '叫什么', def: '对方自述产能' } } },
      booked: { t: 'obj', req: true, d: '已经排给别人的', f: { value: { t: 'num', req: true, d: '数' }, label: { t: 'str', d: '叫什么', def: '已经排给别人' } } },
      ours: { t: 'obj', req: true, d: '我们的单', f: { value: { t: 'num', req: true, d: '数' }, label: { t: 'str', d: '叫什么', def: '我们的单' } } }
    },
    eg: { id: 'share', title: '我们的单占它产能的 {=f.share}%', spec: { type: 'capacity', unit: '台 / 月', capacity: { value: 34000 }, booked: { value: 26000 }, ours: { value: 3000 } } }
  }, function (s, c) {
    var cap = s.capacity.value, booked = s.booked.value, ours = s.ours.value, free = cap - booked, short = Math.max(0, ours - free), claimed = s.claimed ? s.claimed.value : null;
    var facts = { capacity: cap, booked: booked, ours: ours, free: free, share: Math.round(ours / cap * 1000) / 10, freeShare: free > 0 ? Math.round(ours / free * 100) : null, fits: short === 0, shortBy: short,
      left: Math.max(0, free - ours), claimed: claimed, claimGapPct: claimed ? Math.round((cap - claimed) / claimed * 100) : null, bookedPct: Math.round(booked / cap * 100) };
    var mx = Math.max(cap, booked + ours, claimed || 0), sc = c.W / mx, bh = (c.narrow ? 34 : 46) * c.wt, y = c.narrow ? 84 : 96;
    c.t(0, c.narrow ? 30 : 40, [[facts.share + '%', 'w9 tb tight', c.narrow ? c.fs + 17 : c.fs + 27], '  我们的单占它月产能'], { size: c.fs + 1, cls: 'w5', v: facts.share });
    if (!c.narrow) c.t(c.W, 40, short ? '排不下,还差 ' + c.fmt(short) + ' ' + s.unit : '排得下,还空 ' + c.fmt(facts.left) + ' ' + s.unit, { size: c.fs + 1, cls: short ? 'w7 tc' : 't2', a: 'end' });
    else c.t(0, 54, short ? '排不下,还差 ' + c.fmt(short) : '排得下,还空 ' + c.fmt(facts.left), { size: c.fs, cls: short ? 'w7 tc' : 't2' });
    if (claimed) {
      c.r(.75, y - 8.25, claimed * sc - 1.5, bh + 16.5, 'fn sc', { r: 5, sw: 1.5, dash: '4 3' });
      var roomy = (claimed - Math.max(cap, booked + ours)) * sc > 190;
      c.t(claimed * sc - (roomy ? 14 : 8), roomy ? y + bh / 2 + 4.5 : y - 20, (s.claimed.label || '对方自述产能') + ' ' + c.fmt(claimed), { size: 12, cls: 'tc w5', a: 'end' });
    }
    c.r(0, y, cap * sc, bh, 'ft', { r: 3 });
    c.r(0, y, booked * sc - 2, bh, 'fm', { r: 3, pt: 1 });
    var ox = booked * sc, ow = Math.max(5, Math.min(ours, Math.max(0, free)) * sc);
    c.r(ox, y, ow, bh, 'fb', { r: 3, pt: 1 });
    if (short) c.r(cap * sc + 2, y, Math.max(5, short * sc), bh, 'fc', { r: 3, pt: 1 });
    c.l(cap * sc, y - 8, cap * sc, y + bh + 8, 'sk', 2);
    var yl = y + bh + (claimed ? 32 : 24);
    c.t(0, yl, s.booked.label || '已经排给别人', { size: 12, cls: 't2' }); c.num(0, yl + 20, booked, { size: c.fs + 2, cls: 'w7' });
    var oursRight = ox + 150 > c.W;
    c.t(oursRight ? c.W : ox, yl, s.ours.label || '我们的单', { size: 12, cls: 'tb w7', a: oursRight ? 'end' : 'start' }); c.num(oursRight ? c.W : ox, yl + 20, ours, { size: c.fs + 2, cls: 'w9 tb', a: oursRight ? 'end' : 'start' });
    var capLab = s.capacity.label || '查到的月产能', capRight = cap * sc + 10 + c.tw(capLab + ' ' + c.fmt(cap), 12, true) < c.W && !short && !c.narrow, h = yl + 30;
    if (capRight) { c.t(cap * sc + 9, yl, capLab, { size: 12, cls: 't2' }); c.num(cap * sc + 9, yl + 20, cap, { size: c.fs + 2, cls: 'w7' }); }
    else { c.t(0, h + 16, [capLab + ' ', [c.fmt(cap), 'w7'], ' ' + s.unit], { size: 12, cls: 't2' }); h += 24; }
    return { h: h, facts: facts, pts: short ? 3 : 2 };
  });

  // ── coverage:六个方面,每条信息一个方块,方块的样子是它的出处。哪一行全是线框,哪一行就只是听来的 ──
  // spec: { panels:[{name, grades:['doc','self',…]}] }
  R.def('coverage', { zh: '六个方面各查到多少', en: 'What is backed, by area', cat: 'company',
    fields: {
      panels: { t: 'arr', req: true, min: 1, d: '每个方面一行(工商、规模、工厂……)', of: { t: 'obj', d: '一个方面', f: {
        name: { t: 'str', req: true, d: '方面' }, grades: { t: 'arr', req: true, min: 1, d: '这个方面每条信息的出处分级,一条一个方块', of: F.grade('一条信息的出处') } } } }
    },
    eg: { id: 'depth', title: '{=f.total} 条信息里 {=f.hard} 条有依据', spec: { type: 'coverage', panels: [{ name: '工商', grades: ['doc', 'doc'] }, { name: '规模', grades: ['self', 'doc'] }, { name: '风险', grades: ['open'] }] } }
  }, function (s, c) {
    var ps = s.panels.map(function (p) { var gs = p.grades.slice().sort(function (a, b) { return ORDER.indexOf(a) - ORDER.indexOf(b); }), hard = gs.filter(function (g) { return G[g].hard; }).length; return { name: p.name, grades: gs, n: gs.length, hard: hard, soft: gs.length - hard, ratio: gs.length ? hard / gs.length : 0 }; });
    var total = ps.reduce(function (a, p) { return a + p.n; }, 0), hard = ps.reduce(function (a, p) { return a + p.hard; }, 0), weakest = ps.slice().sort(function (a, b) { return a.ratio - b.ratio || b.n - a.n; })[0];
    var facts = { total: total, hard: hard, soft: total - hard, hardPct: Math.round(hard / total * 100), weakest: weakest, noHard: ps.filter(function (p) { return p.hard === 0; }).map(function (p) { return p.name; }), panels: ps, n: ps.length };
    var two = !c.narrow && ps.length > 3, per = two ? Math.ceil(ps.length / 2) : ps.length, colW = two ? (c.W - 56) / 2 : c.W, rh = 44, sq = 20 * Math.min(1.2, c.wt), gap = 5, lw = c.narrow ? 64 : 84;
    ps.forEach(function (p, i) {
      var cx = two && i >= per ? colW + 56 : 0, row = two && i >= per ? i - per : i, y = row * rh, weak = p === weakest && p.ratio < .5;
      c.l(cx, y, cx + colW, y, row === 0 ? 'sk' : 'sr', row === 0 ? 1.5 : 1);
      c.t(cx, y + 28, p.name, { size: c.fs + 2, cls: 'w7' + (weak ? ' tc' : '') });
      p.grades.forEach(function (g, k) { R.gradeBar(c, cx + lw + k * (sq + gap), y + (rh - sq) / 2, sq, sq, g, { pt: 1 }); });
      c.t(cx + colW, y + 27, [[String(p.hard), 'w9' + (weak ? ' tc' : '')], ' / ' + p.n + ' 有依据'], { size: c.fs2, cls: 't2', a: 'end' });
    });
    var h = per * rh; c.l(0, h, two ? colW : c.W, h, 'sr', 1); if (two) c.l(colW + 56, (ps.length - per) * rh, c.W, (ps.length - per) * rh, 'sr', 1);
    return { h: h + 2, facts: facts, pts: total, grades: [].concat.apply([], ps.map(function (p) { return p.grades; })) };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
