/* riso-brief-design · figs-time.js — 时间:哪一段最紧、谁同时压着几件事、会上的时间花在哪。
 * 三种:milestones 一条线上的节点 · lanes 谁在什么时候做什么 · agenda 会上的时间花在哪
 */
(function (R) {
  'use strict';
  function day(s) { var p = String(s).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function md(s) { var p = String(s).split('-'); return +p[1] + ' 月 ' + +p[2] + ' 日'; }
  function mdS(s) { var p = String(s).split('-'); return +p[1] + '/' + +p[2]; }
  function iso(d) { return new Date(d * 864e5).toISOString().slice(0, 10); }

  // ── milestones:节点按真实日期摆在一条线上,所以哪一段短一眼看得出;每段写天数,最短的一段印赭石 ──
  // spec: { today, deadline?:{date,label}, items:[{date, name, status:'done|doing|todo|risk', who?}] }
  var DATE = function (d, req) { return { t: 'date', req: !!req, d: d }; };
  R.def('milestones', { zh: '一条线上的节点', en: 'Milestones to scale', cat: 'time',
    fields: {
      today: DATE('今天;给了就画「今天」的位置,并算 daysLeft、next'),
      deadline: { t: 'obj', d: '硬期限,画成赭石虚线', f: { date: DATE('哪天', true), label: { t: 'str', d: '叫什么', def: '期限' } } },
      items: { t: 'arr', req: true, min: 2, d: '节点,按日期排,不用自己排', of: { t: 'obj', d: '一个节点', f: {
        date: DATE('哪天', true), name: { t: 'str', req: true, d: '节点名' },
        status: { t: 'enum', d: '状态', def: 'todo', vals: { done: '过了(实心黑)', doing: '在做(蓝)', todo: '还没到(空心)', risk: '有风险(黄)' } }, who: { t: 'str', d: '谁负责,印在日期后面' } } } }
    },
    eg: { id: 'road', title: '离期限还有 {=f.daysLeft} 天,最紧的一段 {=f.tightest.days} 天', spec: { type: 'milestones', today: '2027-01-04', deadline: { date: '2027-04-30', label: '渠道要货' }, items: [{ date: '2027-01-08', name: '签意向书', status: 'doing' }, { date: '2027-03-12', name: '试产' }, { date: '2027-04-22', name: '出货' }] } }
  }, function (s, c) {
    var it = s.items.map(function (i) { return { name: i.name, date: i.date, d: day(i.date), status: i.status || 'todo', who: i.who }; }).sort(function (a, b) { return a.d - b.d; });
    var today = s.today ? day(s.today) : null, dl = s.deadline ? day(s.deadline.date) : null, segs = [];
    for (var k = 1; k < it.length; k++) segs.push({ from: it[k - 1].name, to: it[k].name, days: it[k].d - it[k - 1].d, i: k });
    var future = segs.filter(function (g) { return today == null || it[g.i].d > today; }), tight = future.slice().sort(function (a, b) { return a.days - b.days; })[0] || null;
    var next = today == null ? null : it.filter(function (i) { return i.d >= today && i.status !== 'done'; })[0] || null, last = it[it.length - 1];
    var facts = { n: it.length, done: it.filter(function (i) { return i.status === 'done'; }).length, risk: it.filter(function (i) { return i.status === 'risk'; }).map(function (i) { return i.name; }),
      next: next ? { name: next.name, date: md(next.date), days: next.d - today } : null, tightest: tight, slackDays: dl != null ? dl - last.d : null, totalDays: last.d - it[0].d, last: { name: last.name, date: md(last.date) },
      daysLeft: today != null ? (dl != null ? dl : last.d) - today : null };
    var lo = Math.min(it[0].d, today == null ? it[0].d : today), hi = Math.max(last.d, dl == null ? last.d : dl), h;
    function node(x, y, i) {
      if (i.status === 'done') c.ci(x, y, 9, 'fk', { pt: 1 });
      else if (i.status === 'doing') { c.ci(x, y, 9, 'fb', { pt: 1 }); c.ci(x, y, 3.5, 'fcard'); }
      else if (i.status === 'risk') { c.ci(x, y, 9, 'fy', { pt: 1 }); c.ci(x, y, 8.4, 'fn sk', { sw: 1.2 }); }
      else c.ci(x, y, 8, 'fcard sk', { sw: 2, pt: 1 });
    }
    if (!c.narrow) {
      var x0 = 34, x1 = c.W - 34, X = function (d) { return x0 + (d - lo) / (hi - lo) * (x1 - x0); }, y = 118, lw = 4 * c.wt;
      c.l(x0, y, x1, y, 'sm', lw, { });
      if (today != null && today > lo) c.l(x0, y, X(Math.min(today, hi)), y, 'sk', lw);
      var lastUp = (it.length - 1) % 2 === 0;
      if (dl != null && dl > last.d) { c.r(X(last.d), y - 9, X(dl) - X(last.d), 18, 'fyt', { r: 2 }); c.t(X(dl) - 6, lastUp ? y + 28 : y - 16, '余量 ' + (dl - last.d) + ' 天', { size: 12, cls: 'w7', a: 'end', v: dl - last.d }); }
      segs.forEach(function (g) { var xa = X(it[g.i - 1].d), xb = X(it[g.i].d), hot = g === tight; if (xb - xa > 34) c.t((xa + xb) / 2, y - 12, g.days + ' 天', { size: 12, cls: hot ? 'w9 tc' : 't3', a: 'middle', v: g.days }); if (hot) c.l(xa + 10, y, xb - 10, y, 'sc', lw); });
      it.forEach(function (i, k) {
        var x = X(i.d), up = k % 2 === 0, a = x < 110 ? 'start' : x > c.W - 110 ? 'end' : 'middle', tx = a === 'start' ? x - 10 : a === 'end' ? x + 10 : x, ls = c.wrap(i.name, c.fs + 1, 150, true);
        if (up) { c.l(x, y - 44, x, y - 12, 'sm', 1); ls.forEach(function (t, j) { c.t(tx, y - 70 - (ls.length - 1 - j) * 19, t, { size: c.fs + 1, cls: 'w7', a: a }); }); c.t(tx, y - 51, md(i.date) + (i.who ? ' · ' + i.who : ''), { size: 12, cls: 't3', a: a }); }
        else { c.l(x, y + 12, x, y + 44, 'sm', 1); ls.forEach(function (t, j) { c.t(tx, y + 62 + j * 19, t, { size: c.fs + 1, cls: 'w7', a: a }); }); c.t(tx, y + 62 + ls.length * 19, md(i.date) + (i.who ? ' · ' + i.who : ''), { size: 12, cls: 't3', a: a }); }
        node(x, y, i);
      });
      if (today != null) { var xt = X(today); c.l(xt, y - 26, xt, y + 26, 'sk', 2); c.tag(xt, y + 46, '今天 ' + mdS(s.today), 'fk', 'tp', { a: xt > c.W - 80 ? 'end' : xt < 60 ? 'start' : 'middle', size: 11.5 }); }
      if (dl != null) {
        // 期限的字放在哪一侧:避开附近节点的名字和日期(节点上下交替摆);两边都有人,就放到最上面一行
        var xd = X(dl), dt = (s.deadline.label || '期限') + ' ' + md(s.deadline.date) + (dl < last.d ? ' · 晚 ' + (last.d - dl) + ' 天' : ''), dw = c.tw(dt, 12, true), da = xd < 160 ? 'start' : 'end';
        var dx0 = da === 'start' ? xd : xd - dw, dx1 = da === 'start' ? xd + dw : xd;
        var hit = function (up) { return it.some(function (i, k) { var x = X(i.d); return (k % 2 === 0) === up && x + 80 > dx0 && x - 80 < dx1; }) || (!up && today != null && Math.abs(X(today) - xd) < dw); };
        var dy = !hit(true) ? y - 48 : !hit(false) ? y + 56 : y - 96;
        c.l(xd, Math.min(y - 40, dy + 6), xd, y + 40, 'sc', 2, { dash: '5 4' });
        c.t(xd, dy, dt, { size: 12, cls: 'w7 tc', a: da, v: dl < last.d ? last.d - dl : null });
      }
      h = y + 108;
    } else {
      // 手机上节点等距排:按真实天数排,短的一段挤在一起放不下字,长的一段又太空。
      // 段长不再代表天数,所以图里第一行就写明,每一段旁边印天数,最紧的一段印赭石
      var xl = 12, gap0 = 74, yy = 44, lw2 = 4 * c.wt, ys = [];
      c.t(0, 14, '手机上节点等距排,段的长短不代表天数,看右边的天数', { size: 12, cls: 't3' });
      it.forEach(function (i, k) { if (k) yy += gap0; ys.push(yy); });
      var yEnd = ys[ys.length - 1], late = dl != null && dl < last.d;
      var Yof = function (d) { if (d <= it[0].d) return ys[0] - Math.min(24, (it[0].d - d) * 2); for (var q = 1; q < it.length; q++) if (d <= it[q].d) return ys[q - 1] + (ys[q] - ys[q - 1]) * (d - it[q - 1].d) / Math.max(1, it[q].d - it[q - 1].d); return yEnd + Math.min(48, (d - last.d) * 2 + 24); };
      var yDl = dl == null ? yEnd : dl > last.d ? yEnd + 56 : Yof(dl), yLast = Math.max(yEnd, yDl);
      c.l(xl, ys[0], xl, yLast, 'sm', lw2);
      if (today != null && today > it[0].d) c.l(xl, ys[0], xl, Math.min(Yof(today), yLast), 'sk', lw2);
      segs.forEach(function (g) { var ya = ys[g.i - 1], yb = ys[g.i], hot = g === tight; if (hot) c.l(xl, ya + 10, xl, yb - 10, 'sc', lw2); c.t(c.W, (ya + yb) / 2 + 4, g.days + ' 天', { size: 12, cls: hot ? 'w9 tc' : 't3', a: 'end', v: g.days }); });
      it.forEach(function (i, k) { node(xl, ys[k], i); c.t(xl + 20, ys[k] + 1, i.name, { size: c.fs + 1, cls: 'w7' }); c.t(xl + 20, ys[k] + 20, md(i.date) + (i.who ? ' · ' + i.who : ''), { size: 12, cls: 't3' }); });
      if (today != null && today >= it[0].d && today <= last.d) { var yt = Yof(today); c.l(xl - 10, yt, xl + 10, yt, 'sk', 2); c.tag(c.W, yt - 8, '今天 ' + mdS(s.today), 'fk', 'tp', { a: 'end', size: 11 }); }
      // 期限:早于最后一个节点也要画出来(那就是赶不上),写明晚几天
      if (dl != null) {
        if (dl > last.d) { c.r(xl - 7, yEnd + 10, 14, yDl - yEnd - 10, 'fyt', { r: 2 }); c.t(c.W, (yEnd + yDl) / 2 + 6, '余量 ' + (dl - last.d) + ' 天', { size: 12, cls: 'w7', a: 'end', v: dl - last.d }); }
        c.l(xl - 10, yDl, xl + 10, yDl, 'sc', 2.5);
        var dlTxt = (s.deadline.label || '期限') + ' ' + md(s.deadline.date) + (late ? ' · 晚 ' + (last.d - dl) + ' 天' : '');
        if (dl > last.d) c.t(xl + 20, yDl + 4, dlTxt, { size: 12, cls: 'w7 tc' });
        else {
          // 落在两个节点之间:字放在左边记号旁,夹在上一个节点的日期和下一个节点的名字之间
          var q = 1; while (q < ys.length - 1 && ys[q] < yDl) q++;
          var ly = Math.max(ys[q - 1] + 40, Math.min(ys[q] - 16, yDl + 4));
          c.t(xl + 20, ly, dlTxt, { size: 12, cls: 'w7 tc', v: late ? last.d - dl : null });
        }
      }
      h = yLast + 30;
    }
    return { h: h, facts: facts, pts: it.length };
  });

  // ── lanes:一人一行,事情是一条横条。同一个人同时压着两条,或者有一条没人领,都直接看得见 ──
  // spec: { today?, lanes:[{who, tasks:[{name, start, end, status?:'done|doing|todo'}]}] }   who 留空 = 没人领
  R.def('lanes', { zh: '谁在什么时候做什么', en: 'Who is on what, when', cat: 'time',
    fields: {
      today: DATE('今天;给了就画一条虚线'),
      from: DATE('图从哪天画起;不写就从最早的开始日'), to: DATE('图画到哪天;超出去的事在右边加「→ 到哪天」'),
      lanes: { t: 'arr', req: true, min: 1, d: '一人一行;也可以写 {"$calc": "byWho(todos)"} 从待办数据生成', of: { t: 'obj', d: '一个人', f: {
        who: { t: 'str', req: true, nul: '没人领(这一行垫黄)', d: '谁' },
        tasks: { t: 'arr', req: true, min: 1, d: '这个人手上的事', of: { t: 'obj', d: '一件事', f: {
          name: { t: 'str', req: true, d: '事情(条上印的字,写短)' }, start: DATE('哪天开始;start 或 end 不写 = 还没排期,画成虚线小签'), end: DATE('哪天结束'),
          status: { t: 'enum', d: '状态', def: 'todo', vals: { done: '做完了(实心黑)', doing: '在做(蓝)', todo: '还没开始(空心)' } } } } } } } }
    },
    eg: { id: 'who', title: '{=f.busiest.who}同时压着 {=f.busiest.atOnce} 件事,{=f.nUnscheduled} 件还没排期', spec: { type: 'lanes', today: '2026-12-22', to: '2027-01-08', lanes: [{ who: '周见山', tasks: [{ name: '拿书面报价', start: '2026-12-22', end: '2027-01-08', status: 'doing' }, { name: '谈模具', start: '2026-12-28', end: '2027-01-15' }] }, { who: null, tasks: [{ name: '查诉讼' }] }] } }
  }, function (s, c) {
    // 没有开始或结束日期的事 = 还没排期:不编日期,画成虚线小签单独一层;超出图右边界的事在条尾加「→ 到哪天」
    var nT = 0, lo0 = Infinity, hi0 = -Infinity;
    var lanes = s.lanes.map(function (l) {
      var all = l.tasks.map(function (t) { nT++; var sch = t.start != null && t.end != null, a = sch ? day(t.start) : null, b = sch ? day(t.end) : null; if (sch) { lo0 = Math.min(lo0, a); hi0 = Math.max(hi0, b); } return { name: t.name, a: a, b: b, end: t.end, status: t.status || 'todo', sch: sch, row: 0 }; });
      return { who: l.who || null, all: all, tasks: all.filter(function (t) { return t.sch; }).sort(function (p, q) { return p.a - q.a; }), un: all.filter(function (t) { return !t.sch; }) };
    });
    var lo = s.from ? day(s.from) : lo0, hi = s.to ? day(s.to) : hi0;
    if (!isFinite(lo)) lo = s.today ? day(s.today) : 0; if (!isFinite(hi)) hi = lo + 14; if (hi <= lo) hi = lo + 1;
    lanes.forEach(function (l) { var ends = []; l.tasks.forEach(function (t) { var a = Math.max(t.a, lo), r = 0; while (ends[r] != null && ends[r] >= a) r++; t.row = r; ends[r] = Math.min(t.b, hi); }); l.rows = ends.length; l.nRows = Math.max(1, ends.length + l.un.length); });
    var today = s.today ? day(s.today) : null, owned = lanes.filter(function (l) { return l.who; }), busiest = owned.slice().sort(function (a, b) { return b.rows - a.rows || b.all.length - a.all.length; })[0] || null;
    var unowned = lanes.filter(function (l) { return !l.who; }).reduce(function (a, l) { return a + l.all.length; }, 0), un = [].concat.apply([], lanes.map(function (l) { return l.un.map(function (t) { return t.name; }); }));
    var beyond = [].concat.apply([], lanes.map(function (l) { return l.tasks.filter(function (t) { return t.b > hi; }).map(function (t) { return t.name; }); }));
    var facts = { n: nT, people: owned.length, unowned: unowned, unownedNames: [].concat.apply([], lanes.filter(function (l) { return !l.who; }).map(function (l) { return l.all.map(function (t) { return t.name; }); })),
      busiest: busiest ? { who: busiest.who, atOnce: busiest.rows, n: busiest.all.length } : null, overloaded: owned.filter(function (l) { return l.rows > 1; }).map(function (l) { return l.who; }),
      days: hi - lo, start: md(iso(lo)), end: md(iso(hi)), nUnscheduled: un.length, unscheduled: un, nBeyond: beyond.length, beyond: beyond };
    var lw = c.narrow ? 0 : 112, x0 = lw + 4, x1 = c.W - (c.narrow ? 4 : 10), X = function (d) { return x0 + (Math.max(lo, Math.min(hi, d)) - lo) / (hi - lo) * (x1 - x0); }, top = 30, bh = 22 * c.wt, sub = c.narrow ? 46 : 34, y = top;
    // 刻度:每周一条细线,月初写月份
    for (var d = lo; d <= hi; d++) { var dt = new Date(d * 864e5), first = dt.getUTCDate() === 1; if (dt.getUTCDay() === 1 || first) c.l(X(d), top - 6, X(d), top, first ? 'sk' : 'sm', 1); }
    c.t(x0, 16, md(iso(lo)), { size: 12, cls: 't3' }); c.t(x1, 16, md(iso(hi)) + (beyond.length ? ' →' : ''), { size: 12, cls: 't3', a: 'end' });
    lanes.forEach(function (l, i) {
      var lh = (c.narrow ? 30 : 12) + l.nRows * sub, none = !l.who, over = l.rows > 1 && !none;
      c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
      if (none) c.r(0, y + 1, c.W, lh - 1, 'fyt');
      var ny = c.narrow ? y + 22 : y + 6 + sub / 2 + 5;
      c.t(none ? 6 : 0, ny, l.who || '没人领', { size: c.fs + 1, cls: 'w7' });
      if (over) c.tag(c.narrow ? c.tw(l.who, c.fs + 1, true) + 8 : 0, c.narrow ? ny : ny + 22, '同时 ' + l.rows + ' 件', 'fc', 'toc', { size: 11 });
      var rowY = function (r) { return y + (c.narrow ? 30 : 6) + r * sub + (sub - bh) / 2 - (c.narrow ? 4 : 0); };
      l.tasks.forEach(function (t) {
        var xa = X(t.a), more = t.b > hi, xb = Math.max(xa + 8, X(t.b)), by = rowY(t.row), w = xb - xa;
        if (none) { c.r(xa, by, w, bh, 'fy', { r: 3, pt: 1 }); c.r(xa + .5, by + .5, w - 1, bh - 1, 'fn sk', { r: 2.6, sw: 1 }); }
        else if (t.status === 'done') c.r(xa, by, w, bh, 'fk', { r: 3, pt: 1 });
        else if (t.status === 'doing') c.r(xa, by, w, bh, 'fb', { r: 3, pt: 1 });
        else c.r(xa + .75, by + .75, w - 1.5, bh - 1.5, 'fcard sk', { r: 2.5, sw: 1.5 , pt: 1 });
        var label = t.name + (more ? ' → ' + md(t.end) : ''), tw = c.tw(label, 12, true), inside = tw + 14 < w, tcl = none ? 'toy' : t.status === 'done' ? 'tp' : t.status === 'doing' ? 'tob' : '';
        // 超出右边界:条尾画一个箭头,字里写到哪天
        if (more) c.pa('M' + (x1 + 6) + ' ' + (by + bh / 2) + 'l-7 -6v12Z', none ? 'fk' : t.status === 'doing' ? 'fb' : 'fk');
        // 条里放不下字:先放条的右边(不能压到同一层后面那一条),再不行窄图放条下面、宽图放条左边
        var next = l.tasks.filter(function (o) { return o !== t && o.row === t.row && o.a >= t.a; }).map(function (o) { return X(o.a); }),
          room = Math.min.apply(null, next.concat([c.W])) - 8;
        if (inside) c.t(xa + 7, by + bh / 2 + 4.3, label, { size: 12, cls: 'w7 ' + tcl });
        else if (xb + 7 + tw <= room) c.t(xb + 7, by + bh / 2 + 4.3, label, { size: c.narrow ? 11.5 : 12, cls: 'w5' });
        else if (c.narrow) c.t(Math.min(xa, c.W - tw), by + bh + 13, label, { size: 11.5, cls: 'w5' });
        else c.t(xa - 7, by + bh / 2 + 4.3, label, { size: 12, cls: 'w5', a: 'end' });
      });
      l.un.forEach(function (t, k) {
        var by = rowY(l.rows + k), label = '未排期 · ' + t.name, w = c.tw(label, 12, true) + 26;
        c.r(x0 + .75, by + .75, w - 1.5, bh - 1.5, 'fcard sk', { r: 2.5, sw: 1.5, dash: '4 3', pt: 1 });
        c.t(x0 + 8, by + bh / 2 + 4.3, label, { size: 12, cls: 'w5' });
      });
      y += lh;
    });
    c.l(0, y, c.W, y, 'sr', 1);
    var hh = y + 2;
    if (today != null && today >= lo && today <= hi) { var xt = X(today); c.l(xt, top - 8, xt, y + 8, 'sk', 1.5, { dash: '3 3' }); c.tag(xt, y + 28, '今天 ' + mdS(s.today), 'fk', 'tp', { a: xt > c.W - 50 ? 'end' : xt < 50 ? 'start' : 'middle', size: 11 }); hh = y + 36; }
    return { h: hh, facts: facts, pts: nT };
  });

  // ── agenda:会一共开了多久,每个议题占一段;段的颜色是它最后有没有结论 ──
  // spec: { unit?:'分钟', items:[{name, minutes, outcome:'agree|lean|split|open'}] }
  R.def('agenda', { zh: '会上的时间花在哪', en: 'Where the meeting went', cat: 'time',
    fields: {
      unit: { t: 'str', d: '时间的单位', def: '分钟' },
      items: { t: 'arr', req: true, min: 1, d: '议题,按开会的顺序', of: { t: 'obj', d: '一个议题', f: {
        name: { t: 'str', req: true, d: '议题' }, minutes: { t: 'num', req: true, d: '谈了多久' },
        outcome: { t: 'enum', req: true, d: '最后怎样', vals: { agree: '共识', lean: '倾向(还没拍板)', split: '分歧', open: '待定' } } } } }
    },
    eg: { id: 'time', title: '{=f.total} 分钟的会,{=f.longest.minutes} 分钟花在「{=f.longest.name}」上', spec: { type: 'agenda', items: [{ name: '报价', minutes: 16, outcome: 'agree' }, { name: '模具归谁', minutes: 33, outcome: 'split' }, { name: '谁去查诉讼', minutes: 8, outcome: 'open' }] } }
  }, function (s, c) {
    // 共识、倾向、分歧、待定分开数、分开算时间。倾向不是结论:以前 lean 被算进「有结论」,
    // 例会图例 12 分钟倾向 + 20 分钟待定只报 36% 没结论,实际没拍板的是 58%,正好跨过图注说的「一半」那条线
    var M = R.MARKS, it = s.items, total = it.reduce(function (a, i) { return a + i.minutes; }, 0), longest = it.slice().sort(function (a, b) { return b.minutes - a.minutes; })[0];
    var of = function (o) { return it.filter(function (i) { return i.outcome === o; }); }, mins = function (l) { return l.reduce(function (a, i) { return a + i.minutes; }, 0); }, pct = function (m) { return total ? Math.round(m / total * 100) : 0; };
    var facts = { total: total, n: it.length, longest: { name: longest.name, minutes: longest.minutes, outcome: longest.outcome, outcomeZh: M[longest.outcome].zh, pct: pct(longest.minutes) }, longestUnsettled: longest.outcome !== 'agree' };
    ['agree', 'lean', 'split', 'open'].forEach(function (o) { var l = of(o); facts[o + 'N'] = l.length; facts[o + 'Min'] = mins(l); facts[o + 'Pct'] = pct(mins(l)); });
    var uns = it.filter(function (i) { return i.outcome !== 'agree'; });
    facts.unsettledN = uns.length; facts.unsettledMin = mins(uns); facts.unsettledPct = pct(mins(uns)); facts.unsettledNames = uns.map(function (i) { return i.name; });
    var bh = (c.narrow ? 30 : 40) * c.wt, gap = 3, usable = c.W - gap * (it.length - 1), x = 0, by = 26;
    // 分歧:一段连续的灰底,时长只表示议题谈了多久;分歧用第二种记号(蓝、赭石两个点)表示,不再劈成两半
    function pair(cx, cy, r) { c.ci(cx - r * .95, cy, r, 'fb'); c.ci(cx + r * .95, cy, r, 'fc'); }
    function seg(xx, yy, w, hh, o, pt) {
      if (o === 'agree') c.r(xx, yy, w, hh, 'fv', { r: 3, pt: pt });
      else if (o === 'lean') { c.r(xx, yy, w, hh, 'fvt', { r: 3, pt: pt }); c.r(xx + .75, yy + .75, w - 1.5, hh - 1.5, 'fn sv', { r: 2.5, sw: 1.5 }); }
      else if (o === 'split') { c.r(xx, yy, w, hh, 'fkt', { r: 3, pt: pt }); c.r(xx + .75, yy + .75, w - 1.5, hh - 1.5, 'fn sk', { r: 2.5, sw: 1.5 }); }
      else { c.r(xx, yy, w, hh, 'fy', { r: 3, pt: pt }); c.r(xx + .5, yy + .5, w - 1, hh - 1, 'fn sk', { r: 2.6, sw: 1 }); }
    }
    c.t(0, 14, '开始', { size: 12, cls: 't3' }); c.t(c.W, 14, '共 ' + total + ' ' + (s.unit || '分钟'), { size: 12, cls: 'w7', a: 'end', v: total });
    it.forEach(function (i, k) {
      var w = Math.max(8, usable * i.minutes / total), cx = x + w / 2, cy = by + bh / 2, sp = i.outcome === 'split';
      seg(x, by, w, bh, i.outcome, 1);
      if (w > (sp ? 44 : 30)) c.t(sp ? cx - 9 : cx, cy + 4.5, String(k + 1), { size: 12.5, cls: 'w9 ' + (i.outcome === 'agree' ? 'tov' : i.outcome === 'open' ? 'toy' : i.outcome === 'lean' ? 'tv' : ''), a: 'middle' });
      if (sp) pair(w > 44 ? cx + 11 : cx, cy, 4.6);
      x += w + gap;
    });
    var y = by + bh + 18, rh = c.narrow ? 52 : 40, vmax = longest.minutes;
    it.forEach(function (i, k) {
      var yy = y + k * rh, soft = i.outcome === 'split' || i.outcome === 'open', big = i === longest;
      c.l(0, yy, c.W, yy, 'sr', 1);
      c.t(0, yy + (c.narrow ? 23 : 25), String(k + 1), { size: 12, cls: 't3' });
      c.t(20, yy + (c.narrow ? 23 : 25), i.name, { size: c.fs + 1, cls: big ? 'w7' : 'w5' });
      if (c.narrow) {
        c.t(c.W, yy + 23, [[String(i.minutes), 'w9'], ' 分 · ' + M[i.outcome].zh], { size: 12, cls: soft ? 'w7' : 't2', a: 'end', v: i.minutes });
        seg(20, yy + 32, Math.max(8, (c.W - 20) * i.minutes / vmax), 8 * c.wt, i.outcome, 1);
      } else {
        var bx = 300, bw = c.W - bx - 170;
        seg(bx, yy + 20 - 6 * c.wt, Math.max(8, bw * i.minutes / vmax), 12 * c.wt, i.outcome, 1);
        c.num(c.W - 96, yy + 26, i.minutes, { size: c.fs + 3, cls: 'w9', a: 'end' }); c.t(c.W - 92, yy + 25, '分', { size: 12, cls: 't3' });
        c.t(c.W, yy + 25, M[i.outcome].zh, { size: c.fs, cls: soft ? 'w7' : 't2', a: 'end' });
      }
    });
    return { h: y + it.length * rh + 2, facts: facts, pts: it.length * 2 };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
