/* riso-brief-design · figs-progress.js — 进度:这段时间往前推了什么,说好的做完没有,卡在谁那里,接下来排在哪几天。
 * 五种:moves 每件事往前走了几步 · slips 说好的日子和做完的日子 · trail 一件事一周一周走到哪 ·
 *       blocked 卡着的事在等谁 · fortnight 下两周排在哪几天
 *
 * 周报、日报用(进度类)。和 figs-time.js 的分工:那边画「往后怎么排」(节点、分工),
 * 这边画「说过的和做到的差多少」。进度不写百分比:一件事拆成几步、每步有名字,推进 = 做完了哪一步,
 * 读的人能拿步名去核对;写「完成 60%」谁也核对不了。
 */
(function (R) {
  'use strict';
  function day(s) { var p = String(s).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function iso(d) { return new Date(d * 864e5).toISOString().slice(0, 10); }
  function md(s) { var p = String(s).split('-'); return +p[1] + ' 月 ' + +p[2] + ' 日'; }
  function mdS(s) { var p = String(s).split('-'); return +p[1] + '/' + +p[2]; }
  function wday(d) { return new Date(d * 864e5).getUTCDay(); }
  var WK = '日一二三四五六';
  var DATE = function (d, req) { return { t: 'date', req: !!req, d: d }; };
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function names(a) { return a.map(function (i) { return i.name; }); }

  // 一排图例:[[画法, 字], …],放不下就换行。图例里的形状不带 data-pt(它们不是数据)
  function legend(c, y, items) {
    var x = 0, h = 0;
    items.forEach(function (q) {
      var w = 22 + c.tw(q[1], 12) + 18;
      if (x && x + w > c.W) { x = 0; y += 22; h += 22; }
      q[0](x, y - 4);
      c.t(x + 22, y, q[1], { size: 12, cls: 't2' });
      x += w;
    });
    return h + 22;
  }
  // 一段带小标签的字:「做了 ……」。标签灰,正文按 cls;折行后第二行起不再带标签
  function labeled(c, x, y, label, text, w, cls, lh) {
    var ls = c.wrap(label + ' ' + text, c.fs, w, /w7/.test(cls || ''));
    ls.forEach(function (s, j) {
      if (j === 0 && s.indexOf(label) === 0) c.t(x, y, [[label, 't3 w5'], [s.slice(label.length), cls || '']], { size: c.fs });
      else c.t(x, y + j * lh, s, { size: c.fs, cls: cls });
    });
    return ls.length;
  }

  // ── moves:一件事拆成几步,一格一步。黑 = 之前做完的,蓝 = 这段时间做完的,空格 = 还没做 ──
  // 没动的排到后面单独一组,卡住的那一格描赭石。读的人一眼看到:哪几件推了、推了几步、哪几件原地没动
  // spec: { period?:'这周', items:[{ name, steps:[…], from, to, why?, did?, got?, stuck? }] }
  R.def('moves', { zh: '每件事往前走了几步', en: 'What moved', cat: 'progress',
    fields: {
      period: { t: 'str', d: '这段时间叫什么,印在图头和分组上', def: '这周' },
      items: { t: 'arr', req: true, min: 1, d: '一件事一行;推进了的在前,没动的自动排到后面', of: { t: 'obj', d: '一件事', f: {
        name: { t: 'str', req: true, d: '事情' },
        steps: { t: 'arr', req: true, min: 2, d: '这件事从头到尾分几步,每步一个名字(写短)', of: { t: 'str', d: '一步' } },
        from: { t: 'int', req: true, d: '这段时间开始前做完了几步' },
        to: { t: 'int', req: true, d: '现在做完了几步;和 from 一样 = 没动' },
        why: { t: 'str', d: '为了什么,印在名字下面' },
        did: { t: 'str', d: '做了什么' },
        got: { t: 'str', d: '得到什么(推进了的写)' },
        stuck: { t: 'str', d: '没动的写卡在哪' } } } }
    },
    rules: ['from 在 0 到步数之间;to 不比步数多,也不比 from 小(进度不往回算,返工写进 stuck)'],
    check: function (s, bad) {
      s.items.forEach(function (i, k) {
        if (i.from < 0 || i.from > i.steps.length) bad('items[' + k + '].from', '是 ' + i.from + ',要在 0 到 ' + i.steps.length + ' 之间(一共 ' + i.steps.length + ' 步)');
        if (i.to > i.steps.length) bad('items[' + k + '].to', '是 ' + i.to + ',比步数 ' + i.steps.length + ' 多');
        if (i.to < i.from) bad('items[' + k + '].to', '比 from 小。进度不往回算:返工了写进 stuck,to 写成和 from 一样');
      });
    },
    eg: { id: 'week', title: '{=f.period} {=f.n} 件事推了 {=f.moved} 件,{=f.stalled} 件没动', spec: { type: 'moves', items: [{ name: '电芯锁价', steps: ['口头价', '书面价', '进合同', '锁价函'], from: 3, to: 4, got: '锁到 6 月底' }, { name: '包装', steps: ['设计', '打样', '跌落', '定稿'], from: 1, to: 1, stuck: '打样厂没复工' }] } }
  }, function (s, c) {
    var per = s.period || '这周', N = c.narrow, W = c.W, ch = 16 * c.wt, gap = 3, pts = 0;
    var all = s.items.map(function (i) { return { name: i.name, steps: i.steps, n: i.steps.length, from: i.from, to: i.to, d: i.to - i.from, why: i.why, did: i.did, got: i.got, stuck: i.stuck }; });
    var moved = all.filter(function (i) { return i.d > 0; }), still = all.filter(function (i) { return i.d === 0; });
    var top = moved.slice().sort(function (a, b) { return b.d - a.d; })[0] || null, fin = all.filter(function (i) { return i.to === i.n && i.d > 0; });
    var facts = { period: per, n: all.length, moved: moved.length, stalled: still.length, movedNames: names(moved), stalledNames: names(still),
      steps: sum(all.map(function (i) { return i.d; })), finished: fin.length, finishedNames: names(fin),
      top: top ? { name: top.name, steps: top.d, now: top.steps[top.to - 1] } : null,
      stuckAt: still.map(function (i) { return { name: i.name, step: i.to < i.n ? i.steps[i.to] : null }; }) };
    // 一排格子;返回右边缘
    function strip(x, y, w, i) {
      var cw = Math.min(N ? 52 : 40, (w - gap * (i.n - 1)) / i.n);
      for (var q = 0; q < i.n; q++) {
        var cx = x + q * (cw + gap);
        if (q < i.from) c.r(cx, y, cw, ch, 'fk', { r: 2, pt: 1 });
        else if (q < i.to) c.r(cx, y, cw, ch, 'fb', { r: 2, pt: 1 });
        else if (q === i.to && !i.d) c.r(cx + 1, y + 1, cw - 2, ch - 2, 'fcard sc', { r: 2, sw: 2, pt: 1 });
        else c.r(cx + .75, y + .75, cw - 1.5, ch - 1.5, 'fcard sk3', { r: 2, sw: 1.5, pt: 1 });
        pts++;
      }
      return x + i.n * (cw + gap) - gap;
    }
    function why(i) { return '为了' + (/^[0-9A-Za-z]/.test(i.why) ? ' ' : '') + i.why; }
    function where(i) { return i.to === i.n ? '全部做完' : i.d ? '做完「' + i.steps[i.to - 1] + '」' : '停在「' + i.steps[i.to] + '」'; }
    function texts(i) {
      var t = [];
      if (i.did) t.push(['做了', i.did, 't2']);
      if (i.d && i.got) t.push(['得到', i.got, 'w7']);
      if (!i.d && i.stuck) t.push(['卡在', i.stuck, 'w7 tc']);
      return t;
    }
    var y = 0;
    // 图例
    var lg = [[function (x, yy) { c.r(x, yy - 6, 14, 12, 'fk', { r: 2 }); }, '之前做完的'], [function (x, yy) { c.r(x, yy - 6, 14, 12, 'fb', { r: 2 }); }, per + '做完的'],
      [function (x, yy) { c.r(x + .75, yy - 5.25, 12.5, 10.5, 'fcard sk3', { r: 2, sw: 1.5 }); }, '还没做'], [function (x, yy) { c.r(x + 1, yy - 5, 12, 10, 'fcard sc', { r: 2, sw: 2 }); }, '卡住的那一步']];
    y = legend(c, 14, lg) + 2;
    function group(label, list, cls) {
      if (!list.length) return;
      c.l(0, y, W, y, 'sk', 1.5);
      c.t(0, y + 20, [label + ' ', [String(list.length), 'w9'], ' 件'], { size: 12.5, cls: 'w7 ' + cls, v: list.length });
      y += 30;
      list.forEach(function (i, k) { if (k) c.l(0, y, W, y, 'sr', 1); y += N ? rowN(i, y) : rowW(i, y); });
    }
    function rowW(i, y0) {
      var wa = 212, xb = 232, wb = 262, xc = 520, wc = W - xc;
      var nl = c.wrap(i.name, c.fs + 1, wa, true), wl = i.why ? c.wrap(why(i), 12, wa) : [];
      c.tl(0, y0 + 22, nl, { size: c.fs + 1, cls: 'w7', lh: 20 });
      if (wl.length) c.tl(0, y0 + 22 + nl.length * 20, wl, { size: 12, cls: 't3', lh: 17 });
      var hA = 22 + nl.length * 20 + wl.length * 17 - 8;
      var right = strip(xb, y0 + 10, wb - 50, i);
      if (i.d) c.num(xb + wb, y0 + 10 + ch / 2 + 6, i.d, { pre: '+', suf: ' 步', size: c.fs + 2, cls: 'w9 tb', a: 'end' });
      else c.tag(xb + wb, y0 + 10 + ch / 2 + 7, '没动', 'fc', 'toc', { a: 'end', size: 11.5 });
      c.t(xb, y0 + 10 + ch + 19, where(i), { size: 12, cls: i.d ? 't2' : 'w7 tc' });
      var hB = 10 + ch + 19 + 4, yy = y0 + 22, nT = 0;
      texts(i).forEach(function (t) { nT += labeled(c, xc, yy + nT * 19, t[0], t[1], wc, t[2], 19); });
      var hC = 22 + nT * 19 - 13;
      return Math.max(hA, hB, hC) + 16;
    }
    function rowN(i, y0) {
      var nl = c.wrap(i.name, c.fs + 1, W - 70, true), yy = y0 + 22;
      c.tl(0, yy, nl, { size: c.fs + 1, cls: 'w7', lh: 20 });
      if (i.d) c.num(W, yy, i.d, { pre: '+', suf: ' 步', size: c.fs + 1, cls: 'w9 tb', a: 'end' });
      else c.tag(W, yy + 1, '没动', 'fc', 'toc', { a: 'end', size: 11.5 });
      yy += (nl.length - 1) * 20;
      if (i.why) { var wl = c.wrap(why(i), 12, W); c.tl(0, yy + 19, wl, { size: 12, cls: 't3', lh: 17 }); yy += 19 + (wl.length - 1) * 17; }
      strip(0, yy + 12, W, i);
      yy += 12 + ch + 18;
      c.t(0, yy, where(i), { size: 12, cls: i.d ? 't2' : 'w7 tc' });
      var nT = 0;
      texts(i).forEach(function (t) { nT += labeled(c, 0, yy + 22 + nT * 19, t[0], t[1], W, t[2], 19); });
      return yy - y0 + (nT ? 22 + (nT - 1) * 19 : 0) + 18;
    }
    group('往前推了', moved, '');
    group('没动', still, 'tc');
    c.l(0, y, W, y, 'sr', 1);
    return { h: y + 2, facts: facts, pts: pts };
  });

  // ── slips:说好的日子是空心圈,做完(或新说)的日子是实心点,中间连一条线。线越长,拖得越久 ──
  // 按时 = 黑点压在圈上;晚了 = 赭石实线;还没做完、改了日子 = 赭石虚线到空心赭石圈;过了日子还没给新日子 = 黄条一直拖到今天
  // spec: { today, items:[{ name, who?, plan, done?, eta? }] }
  R.def('slips', { zh: '说好的日子和做完的日子', en: 'Promised vs. done', cat: 'progress',
    fields: {
      today: DATE('今天;没做完的事按它算过了几天', true),
      items: { t: 'arr', req: true, min: 1, d: '说好要做完的事,一件一行,按说好的日子排', of: { t: 'obj', d: '一件', f: {
        name: { t: 'str', req: true, d: '事情' }, who: { t: 'str', d: '谁做,印在名字下面' },
        plan: DATE('说好哪天做完', true), done: DATE('哪天做完的;没做完不写'),
        eta: DATE('没做完的:新说的哪天做完;没人给新日子就不写') } } }
    },
    rules: ['done 和 eta 不同时写;done 不晚于 today'],
    check: function (s, bad) {
      s.items.forEach(function (i, k) {
        if (i.done && i.eta) bad('items[' + k + ']', '写了 done 又写了 eta:做完了就不写 eta');
        if (i.done && day(i.done) > day(s.today)) bad('items[' + k + '].done', '是 ' + i.done + ',晚于 today ' + s.today + ':还没到的日子不能算做完');
      });
    },
    eg: { id: 'promised', title: '说好的 {=f.n} 件,按时 {=f.onTime} 件,{=f.slipped} 件没按时', spec: { type: 'slips', today: '2027-02-19', items: [{ name: '锁价函', plan: '2027-02-18', done: '2027-02-17' }, { name: '第一次试模', plan: '2027-02-19', eta: '2027-02-23' }, { name: '渠道回首批数量', plan: '2027-02-17' }] } }
  }, function (s, c) {
    var N = c.narrow, W = c.W, T = day(s.today);
    var it = s.items.map(function (i) {
      var p = day(i.plan), d = i.done ? day(i.done) : null, e = i.eta ? day(i.eta) : null, st, slip = 0, end;
      if (d != null) { slip = d - p; st = slip > 0 ? 'late' : 'ok'; end = d; }
      else if (e != null && e > p) { slip = e - p; st = 'moved'; end = e; }
      else if (T > p) { slip = T - p; st = 'lost'; end = T; }
      else { st = 'open'; end = p; }
      return { name: i.name, who: i.who, plan: i.plan, done: i.done, eta: i.eta, p: p, end: end, st: st, slip: slip };
    });
    var of = function (st) { return it.filter(function (i) { return i.st === st; }); }, known = it.filter(function (i) { return i.st === 'late' || i.st === 'moved'; });
    var worst = known.slice().sort(function (a, b) { return b.slip - a.slip; })[0] || null;
    var facts = { n: it.length, today: md(s.today), done: it.filter(function (i) { return i.done; }).length, onTime: of('ok').length, early: of('ok').filter(function (i) { return i.slip < 0; }).length,
      late: of('late').length, lateNames: names(of('late')), moved: of('moved').length, movedNames: names(of('moved')), lost: of('lost').length, lostNames: names(of('lost')),
      open: of('open').length, notDone: it.filter(function (i) { return !i.done; }).length, slipped: of('late').length + of('moved').length + of('lost').length,
      worst: worst ? { name: worst.name, days: worst.slip, to: md(iso(worst.end)), done: worst.st === 'late' } : null,
      slipDays: sum(known.map(function (i) { return i.slip; })) };
    var lo = Math.min.apply(null, it.map(function (i) { return Math.min(i.p, i.end); }).concat([T])) - 1, hi = Math.max.apply(null, it.map(function (i) { return Math.max(i.p, i.end); }).concat([T])) + 1;
    var lw = N ? 0 : 222, rw = N ? 0 : 150, x0 = N ? 8 : lw + 18, x1 = N ? W - 8 : W - rw - 20, X = function (d) { return x0 + (d - lo) / (hi - lo) * (x1 - x0); };
    var top = N ? 30 : 34, rows = [], y = top;
    // 先算每行多高,周末的淡底要铺满整列
    it.forEach(function (i) {
      var nl = c.wrap(i.name, c.fs + 1, N ? W - 92 : lw, true), h = N ? 20 + (nl.length - 1) * 19 + 58 : Math.max(56, 24 + (nl.length - 1) * 19 + (i.who ? 22 : 0) + 12);
      rows.push({ i: i, nl: nl, y: y, h: h }); y += h;
    });
    var bot = y;
    for (var d = lo; d <= hi; d++) {
      var wd = wday(d), xa = X(d - .5), xb2 = X(d + .5);
      if (wd === 0 || wd === 6) c.r(Math.max(x0 - 4, xa), top, Math.min(x1 + 4, xb2) - Math.max(x0 - 4, xa), bot - top, 'ft');
      c.l(X(d), top - 5, X(d), top, wd === 1 ? 'sk3' : 'sr', 1);
      // 两周以内每天写日子;再长只写每个周一
      if (!N && (hi - lo <= 16 ? d > lo && d < hi : wd === 1)) c.t(X(d), top - 10, (hi - lo <= 16 ? '' : '周一 ') + mdS(iso(d)), { size: 11.5, cls: wd === 1 ? 'w7 t2' : 't3', a: 'middle' });
    }
    if (N) { c.t(x0, top - 10, mdS(iso(lo + 1)), { size: 11.5, cls: 't3' }); c.t(x1, top - 10, mdS(iso(hi - 1)), { size: 11.5, cls: 't3', a: 'end' }); }
    else { c.t(0, 14, '说好的事', { size: 12, cls: 't3' }); c.t(W, 14, '做完没有', { size: 12, cls: 't3', a: 'end' }); }
    function marks(i, cy) {
      var xp = X(i.p), xe = X(i.end);
      if (i.st === 'lost') { c.r(xp, cy - 6 * c.wt, xe - xp, 12 * c.wt, 'fy', { r: 2, pt: 1 }); c.r(xp + .5, cy - 6 * c.wt + .5, xe - xp - 1, 12 * c.wt - 1, 'fn sk', { r: 2, sw: 1 }); }
      if (i.st !== 'open') c.ci(xp, cy, 6.5, 'fcard sk', { sw: 2 });
      if (i.st === 'ok') { if (i.slip < 0) c.l(xe + 7, cy, xp - 6.5, cy, 'sk', 2); c.ci(xe, cy, 7, 'fk', { pt: 1 }); }
      else if (i.st === 'late') { c.l(xp + 6.5, cy, xe - 7, cy, 'sc', 3 * c.wt); c.ci(xe, cy, 7, 'fc', { pt: 1 }); }
      else if (i.st === 'moved') { c.l(xp + 6.5, cy, xe - 7, cy, 'sc', 2.5 * c.wt, { dash: '4 3' }); c.ci(xe, cy, 6.5, 'fcard sc', { sw: 2.5, pt: 1 }); }
      else if (i.st === 'open') c.ci(xp, cy, 6.5, 'fcard sk', { sw: 2, pt: 1 });
    }
    // 右栏(窄图在名字那一行的右边):一个大的结论 + 一行小字
    function verdict(i, x, y1, y2, a) {
      var big = c.fs + 3;
      if (i.st === 'ok') { if (i.slip < 0) c.t(x, y1, ['提前 ', [String(-i.slip), 'w9'], ' 天'], { size: big, cls: 'w5 t2', a: a, v: -i.slip }); else c.t(x, y1, '按时', { size: big, cls: 'w7 t2', a: a }); }
      else if (i.st === 'late' || i.st === 'moved') c.t(x, y1, [['+' + i.slip, 'w9'], [' 天', 'w5', 12]], { size: big + 1, cls: 'tc', a: a, v: i.slip });
      else if (i.st === 'lost') c.tag(x, y1, '没给新日子', 'fy', 'toy', { a: a, size: 11.5 });
      else c.t(x, y1, '还没到', { size: big - 2, cls: 'w5 t3', a: a });
      if (y2 != null) c.t(x, y2, small(i), { size: 12, cls: 't3', a: a, v: i.st === 'lost' ? i.slip : null });
    }
    function small(i) { return i.st === 'ok' || i.st === 'late' ? [md(i.done) + '做完'] : i.st === 'moved' ? ['推到 ' + md(i.eta) + ',还没做完'] : i.st === 'lost' ? ['说好 ' + md(i.plan) + ',过了 ', [String(i.slip), 'w7'], ' 天'] : ['说好 ' + md(i.plan)]; }
    rows.forEach(function (r, k) {
      var i = r.i, y0 = r.y;
      c.l(0, y0, W, y0, k ? 'sr' : 'sk', k ? 1 : 1.5);
      if (!N) {
        c.tl(0, y0 + 24, r.nl, { size: c.fs + 1, cls: 'w7', lh: 19 });
        if (i.who) c.t(0, y0 + 24 + r.nl.length * 19 + 1, i.who, { size: 12, cls: 't3' });
        marks(i, y0 + 22);
        verdict(i, W, y0 + 25, y0 + 44, 'end');
      } else {
        c.tl(0, y0 + 20, r.nl, { size: c.fs + 1, cls: 'w7', lh: 19 });
        var cy = y0 + 20 + (r.nl.length - 1) * 19 + 22;
        verdict(i, W, y0 + 21, null, 'end');
        c.l(X(T), cy - 13, X(T), cy + 13, 'sk', 1.5, { dash: '3 3' });
        marks(i, cy);
        verdict2(i, cy + 26);
      }
    });
    function verdict2(i, y2) { c.t(0, y2, (i.who ? [i.who + ' · '] : []).concat(small(i)), { size: 12, cls: 't3', v: i.st === 'lost' ? i.slip : null }); }
    c.l(0, bot, W, bot, 'sr', 1);
    var xt = X(T);
    if (!N) c.l(xt, top - 4, xt, bot + 6, 'sk', 1.5, { dash: '3 3' }); else c.l(xt, bot - 6, xt, bot + 8, 'sk', 1.5, { dash: '3 3' });
    c.tag(xt, bot + 26, '今天 ' + mdS(s.today), 'fk', 'tp', { a: xt > W - 50 ? 'end' : xt < 50 ? 'start' : 'middle', size: 11 });
    var lh = legend(c, bot + 56, [
      [function (x, yy) { c.ci(x + 7, yy, 6, 'fcard sk', { sw: 2 }); }, '说好的日子'],
      [function (x, yy) { c.ci(x + 7, yy, 6.5, 'fk'); }, '按时做完'],
      [function (x, yy) { c.ci(x + 7, yy, 6.5, 'fc'); }, '晚了做完'],
      [function (x, yy) { c.ci(x + 7, yy, 6, 'fcard sc', { sw: 2.5 }); }, '新说的日子,还没做完'],
      [function (x, yy) { c.r(x, yy - 5, 16, 10, 'fy', { r: 2 }); c.r(x + .5, yy - 4.5, 15, 9, 'fn sk', { r: 2, sw: 1 }); }, '过了日子,没给新的']
    ]);
    return { h: bot + 56 + lh - 10, facts: facts, pts: it.length };
  });

  // ── trail:一件事走了几周。横轴一周一格,竖轴是这件事的几步;实线是做到哪,虚线是计划到哪 ──
  // 平的那一段 = 那一周一步都没做完。计划里这一周也不往前走(放假、等料),印灰,写「计划停」;
  // 计划要走、实际没走,印赭石,写「没动」。两种分开数:前一种不是问题,混在一起读的人会以为慢了三周。
  // 最后一周实线和虚线之间差几步,右边单独标出来
  // spec: { name?, stages:[…], from?, weeks:[{ label, at, plan?, note? }] }
  R.def('trail', { zh: '一件事一周一周走到哪', en: 'One thing, week by week', cat: 'progress',
    fields: {
      name: { t: 'str', d: '这件事叫什么,图算出的数里带着它' },
      stages: { t: 'arr', req: true, min: 2, d: '从头到尾的几步,按顺序,写短', of: { t: 'str', d: '一步' } },
      from: { t: 'int', d: '第一周开始前已经做完几步', def: 0 },
      weeks: { t: 'arr', req: true, min: 2, d: '一周一项,按时间排', of: { t: 'obj', d: '一周', f: {
        label: { t: 'str', req: true, d: '这一周叫什么,如「2/15 周」' },
        at: { t: 'int', req: true, d: '这一周结束时一共做完了几步' },
        plan: { t: 'int', d: '计划这一周结束时做完几步(画成虚线)' },
        note: { t: 'str', d: '这一周发生了什么,写短' } } } }
    },
    rules: ['from、每周的 at 和 plan 都在 0 到步数之间;at 一周比一周不小(返工写进 note)'],
    check: function (s, bad) {
      var L = s.stages.length, prev = s.from || 0;
      if (prev < 0 || prev > L) bad('from', '是 ' + prev + ',要在 0 到 ' + L + ' 之间');
      s.weeks.forEach(function (w, k) {
        if (w.at > L) bad('weeks[' + k + '].at', '是 ' + w.at + ',一共只有 ' + L + ' 步');
        if (w.plan != null && (w.plan < 0 || w.plan > L)) bad('weeks[' + k + '].plan', '是 ' + w.plan + ',要在 0 到 ' + L + ' 之间');
        if (w.at < prev) bad('weeks[' + k + '].at', '是 ' + w.at + ',比上一周的 ' + prev + ' 小。做完的步不往回退:返工写进 note');
        prev = w.at;
      });
    },
    eg: { id: 'mold', title: '{=f.name}走了 {=f.weeks} 周,{=f.slow} 周该走没走,比计划慢 {=f.behind} 步', spec: { type: 'trail', name: '模具', stages: ['图纸', '钢料', '前模', '后模', '试模'], weeks: [{ label: '1 周', at: 1, plan: 1 }, { label: '2 周', at: 1, plan: 2 }, { label: '3 周', at: 3, plan: 4 }] } }
  }, function (s, c) {
    var N = c.narrow, W = c.W, L = s.stages.length, wk = s.weeks, nW = wk.length, from = s.from || 0;
    var prevs = wk.map(function (w, k) { return k ? wk[k - 1].at : from; }), flatK = wk.map(function (w, k) { return w.at === prevs[k]; });
    var pauseK = wk.map(function (w, k) { return flatK[k] && w.plan != null && w.plan <= w.at; }), slowK = wk.map(function (w, k) { return flatK[k] && !pauseK[k]; });
    var labelsOf = function (ks) { return wk.filter(function (w, k) { return ks[k]; }).map(function (w) { return w.label; }); };
    var last = wk[nW - 1], gap = last.plan != null ? last.plan - last.at : null;
    var facts = { name: s.name || '这件事', weeks: nW, stages: L, from: from, at: last.at, moved: last.at - from,
      now: last.at ? s.stages[last.at - 1] : '还没开始', next: last.at < L ? s.stages[last.at] : null,
      flat: flatK.filter(Boolean).length, flatWeeks: labelsOf(flatK), slow: slowK.filter(Boolean).length, slowWeeks: labelsOf(slowK), pause: pauseK.filter(Boolean).length, pauseWeeks: labelsOf(pauseK),
      behind: gap != null && gap > 0 ? gap : 0, ahead: gap != null && gap < 0 ? -gap : 0, planNow: last.plan != null ? (last.plan ? s.stages[last.plan - 1] : '还没开始') : null,
      first: wk[0].label, last: last.label };
    var h;
    if (!N) {
      var lw = 138, x0 = lw + 18, x1 = W - 78, colW = (x1 - x0) / nW, ls = Math.max(26, Math.min(36, 280 / L)), top = 28, lwid = 3.5 * c.wt;
      var Y = function (k) { return top + (L - k) * ls; }, XC = function (k) { return x0 + colW * (k + .5); };
      for (var k = 1; k <= L; k++) { c.l(x0, Y(k), x1, Y(k), 'sr', 1, { dash: '2 3' }); c.t(lw, Y(k) + 4, s.stages[k - 1], { size: 12, cls: k === last.at ? 'w7' : 't3', a: 'end' }); }
      c.t(lw, Y(0) + 4, '还没开始', { size: 12, cls: 't3', a: 'end' });
      c.l(x0, Y(0), x1, Y(0), 'sk', 1.5);
      c.t(0, 12, '做完了哪一步', { size: 12, cls: 't3' });
      // 计划:虚线台阶
      var pp = from, pd = 'M' + x0 + ' ' + Y(from), hasPlan = false;
      wk.forEach(function (w, k) { if (w.plan == null) return; hasPlan = true; pd += 'H' + XC(k) + 'V' + Y(w.plan); pp = w.plan; });
      if (hasPlan) { pd += 'H' + x1; c.pa(pd, 'fn sk3 rc', { sw: 2, dash: '6 5' }); }
      // 实际:台阶线。平的那一段印赭石
      var px = x0;
      wk.forEach(function (w, k) {
        var xc = XC(k), pv = prevs[k], fl = flatK[k], ps = pauseK[k];
        c.l(px, Y(pv), xc, Y(pv), ps ? 'sm rc' : fl ? 'sc rc' : 'sk rc', lwid);
        if (fl) c.t((px + xc) / 2, Y(pv) - 10, ps ? '计划停' : '没动', { size: 12, cls: ps ? 'w5 t3' : 'w7 tc', a: 'middle' });
        if (!fl) c.l(xc, Y(pv), xc, Y(w.at), 'sk rc', lwid);
        px = xc;
      });
      wk.forEach(function (w, k) {
        var xc = XC(k), yv = Y(w.at);
        if (pauseK[k]) c.ci(xc, yv, 6.5, 'fcard sk3', { sw: 2.5, pt: 1 });
        else if (flatK[k]) c.ci(xc, yv, 6.5, 'fcard sc', { sw: 2.5, pt: 1 });
        else if (k === nW - 1) { c.ci(xc, yv, 8, 'fb', { pt: 1 }); c.ci(xc, yv, 3, 'fcard'); }
        else c.ci(xc, yv, 6.5, 'fk', { pt: 1 });
      });
      // 最后一周:离计划差几步
      if (gap) {
        var xb = x1 + 16, ya = Y(last.plan), yb = Y(last.at);
        c.l(xb, ya, xb, yb, gap > 0 ? 'sc' : 'sb', 2.5);
        c.l(xb - 5, ya, xb + 5, ya, gap > 0 ? 'sc' : 'sb', 2); c.l(xb - 5, yb, xb + 5, yb, gap > 0 ? 'sc' : 'sb', 2);
        c.t(xb + 10, (ya + yb) / 2 - 3, gap > 0 ? '慢' : '快', { size: 12, cls: 'w7 ' + (gap > 0 ? 'tc' : 'tb') });
        c.t(xb + 10, (ya + yb) / 2 + 14, [[String(Math.abs(gap)), 'w9'], ' 步'], { size: 13, cls: gap > 0 ? 'tc' : 'tb', v: Math.abs(gap) });
      } else if (gap === 0) c.t(x1 + 12, Y(last.at) - 12, '按计划', { size: 12, cls: 'w7 t2' });
      // 周和每周的事
      var yl = Y(0) + 22, nmax = 0;
      wk.forEach(function (w, k) {
        var xc = XC(k), lst = k === nW - 1;
        c.t(xc, yl, w.label, { size: 12, cls: lst ? 'w7' : 't2', a: 'middle' });
        if (w.note) { var ns = c.wrap(w.note, 12, colW - 10); c.tl(xc, yl + 19, ns, { size: 12, cls: lst ? 't2' : 't3', a: 'middle', lh: 16 }); nmax = Math.max(nmax, ns.length); }
      });
      var yg = yl + 19 + nmax * 16 + 18;
      var lg = [[function (x, yy) { c.l(x, yy, x + 16, yy, 'sk rc', 3); }, '实际做完几步']];
      if (facts.slow) lg.push([function (x, yy) { c.l(x, yy, x + 16, yy, 'sc rc', 3); }, '该走没走']);
      if (facts.pause) lg.push([function (x, yy) { c.l(x, yy, x + 16, yy, 'sm rc', 3); }, '计划里就停']);
      if (hasPlan) lg.push([function (x, yy) { c.l(x, yy, x + 16, yy, 'sk3 rc', 2, { dash: '5 4' }); }, '计划']);
      h = yg + legend(c, yg, lg) - 12;
    } else {
      // 手机上一周一行,一行一排格子(和 moves 一样的格子):黑 = 之前做完的,蓝 = 这一周做完的
      var ch = 14 * c.wt, g2 = 3, cw = (W - g2 * (L - 1)) / L, y = 0;
      var sl = c.wrap(L + ' 步:' + s.stages.map(function (x, q) { return (q + 1) + ' ' + x; }).join(' · '), 12, W - 14);
      c.tl(0, 14, sl, { size: 12, cls: 't3', lh: 17 });
      y = 14 + (sl.length - 1) * 17 + 14;
      wk.forEach(function (w, k) {
        var pv = prevs[k], fl = flatK[k], ty = y + 20;
        c.l(0, y, W, y, k ? 'sr' : 'sk', k ? 1 : 1.5);
        c.t(0, ty, w.label, { size: c.fs + 1, cls: 'w7' });
        if (pauseK[k]) c.tag(W, ty + 1, '计划停', 'ft', 't2', { a: 'end', size: 11 });
        else if (fl) c.tag(W, ty + 1, '没动', 'fc', 'toc', { a: 'end', size: 11 });
        else c.num(W, ty, w.at - pv, { pre: '+', suf: ' 步', size: c.fs, cls: 'w9 tb', a: 'end' });
        var cy = ty + 12;
        for (var q = 0; q < L; q++) {
          var cx = q * (cw + g2), mk = q === Math.max(0, w.at - 1) ? 1 : 0;
          if (q < pv) c.r(cx, cy, cw, ch, 'fk', { r: 2, pt: mk });
          else if (q < w.at) c.r(cx, cy, cw, ch, 'fb', { r: 2, pt: mk });
          else c.r(cx + .75, cy + .75, cw - 1.5, ch - 1.5, 'fcard sk3', { r: 2, sw: 1.5, pt: mk });
        }
        if (w.plan != null && w.plan > 0) { var xp = Math.min(W - 1, w.plan * (cw + g2) - g2 / 2); c.l(xp, cy - 5, xp, cy + ch + 5, 'sk', 2); }
        var yy = cy + ch + 18;
        if (w.note) { var ns = c.wrap(w.note, 12, W); c.tl(0, yy, ns, { size: 12, cls: 't3', lh: 17 }); yy += ns.length * 17; }
        y = yy + 4;
      });
      c.l(0, y, W, y, 'sr', 1);
      var tail = gap > 0 ? ['竖线是计划到的位置。最后一周比计划慢 ', [String(gap), 'w9 tc'], ' 步'] : ['竖线是计划到的位置'];
      c.t(0, y + 22, tail, { size: 12, cls: 't2', v: gap > 0 ? gap : null });
      h = y + 30;
    }
    return { h: h, facts: facts, pts: nW };
  });

  // ── blocked:卡着的事一行一件,按等了多久排。条 = 从开始等到今天;赭石竖线 = 最晚哪天要拿到 ──
  // 过了那条线的一截印赭石;还没到的那一段画虚框,写还剩几天。右边写在等谁,对方答应哪天给;没答应的垫黄
  // spec: { today, items:[{ name, who, since, need?, promised?, holds?, next? }] }
  function niceDays(m) { var st = m > 42 ? 14 : 7; return { st: st, end: Math.max(st, Math.ceil(m / st) * st) }; }
  R.def('blocked', { zh: '卡着的事在等谁', en: 'Waiting on whom', cat: 'progress',
    fields: {
      today: DATE('今天', true),
      items: { t: 'arr', req: true, min: 1, d: '卡着的事,一件一行;按等了多久自动排', of: { t: 'obj', d: '一件', f: {
        name: { t: 'str', req: true, d: '卡着的事' }, who: { t: 'str', req: true, d: '在等谁' },
        since: DATE('从哪天开始等', true), need: DATE('最晚哪天要拿到;过了就耽误后面'),
        promised: DATE('对方答应哪天给;没答应就不写(印「没给日期」,垫黄)'),
        holds: { t: 'str', d: '它卡着后面哪件事' }, next: { t: 'str', d: '我这边下一步做什么' } } } }
    },
    rules: ['since 不晚于 today;need 不早于 since'],
    check: function (s, bad) {
      s.items.forEach(function (i, k) {
        if (day(i.since) > day(s.today)) bad('items[' + k + '].since', '是 ' + i.since + ',晚于 today ' + s.today);
        if (i.need && day(i.need) < day(i.since)) bad('items[' + k + '].need', '早于 since:还没开始等就已经过了最晚的日子?');
      });
    },
    eg: { id: 'wait', title: '{=f.n} 件事卡着,最久的等了 {=f.longest.days} 天,{=f.noDate} 件对方没给日期', spec: { type: 'blocked', today: '2027-02-19', items: [{ name: '首批数量', who: '渠道', since: '2027-02-10', need: '2027-02-26' }, { name: '包装打样', who: '包装厂', since: '2027-02-12', promised: '2027-02-24' }] } }
  }, function (s, c) {
    var N = c.narrow, W = c.W, T = day(s.today);
    var it = s.items.map(function (i) {
      var a = day(i.since), wait = T - a, nd = i.need ? day(i.need) - a : null, left = i.need ? day(i.need) - T : null;
      return { name: i.name, who: i.who, wait: wait, nd: nd, left: left, over: left != null && left < 0, need: i.need, promised: i.promised, pr: i.promised ? day(i.promised) : null, holds: i.holds, next: i.next };
    }).sort(function (p, q) { return q.wait - p.wait; });
    var byWho = {}; it.forEach(function (i) { byWho[i.who] = (byWho[i.who] || 0) + 1; });
    var whoList = Object.keys(byWho).map(function (w) { return { who: w, n: byWho[w] }; }).sort(function (p, q) { return q.n - p.n; });
    var noDate = it.filter(function (i) { return !i.promised; }), over = it.filter(function (i) { return i.over; });
    var soon = it.filter(function (i) { return i.left != null && i.left >= 0; }).sort(function (p, q) { return p.left - q.left; })[0] || null;
    var facts = { n: it.length, longest: { name: it[0].name, who: it[0].who, days: it[0].wait, left: it[0].left, promised: !!it[0].promised }, total: sum(it.map(function (i) { return i.wait; })),
      byWho: whoList, whoTop: whoList[0], people: whoList.length, noDate: noDate.length, noDateNames: names(noDate), overdue: over.length, overdueNames: names(over),
      dueSoon: soon ? { name: soon.name, who: soon.who, left: soon.left, need: md(soon.need) } : null };
    var mx = Math.max.apply(null, it.map(function (i) { return Math.max(i.wait, i.nd == null ? 0 : i.nd); })), sc = niceDays(mx);
    var lw = N ? 0 : 236, rw = N ? 0 : 172, x0 = N ? 0 : lw + 18, x1 = N ? W - 6 : W - rw - 24, k = (x1 - x0) / sc.end, X = function (d) { return x0 + d * k; }, bh = 14 * c.wt;
    var top = N ? 16 : 30, y = top;
    function ticks(yT) { for (var t = 0; t <= sc.end; t += sc.st) c.t(X(t), yT, t ? t + ' 天' : '0', { size: 11.5, cls: 't3', a: t === 0 ? 'start' : t === sc.end ? 'end' : 'middle' }); }
    if (!N) { c.t(0, 14, '卡着的事', { size: 12, cls: 't3' }); ticks(14); c.t(W - rw, 14, '在等谁', { size: 12, cls: 't3' }); c.t(W, 14, '等了', { size: 12, cls: 't3', a: 'end' }); }
    else { c.t(0, 12, '条的长短 = 等了几天,赭石竖线 = 最晚哪天要拿到', { size: 12, cls: 't3' }); y = 22; }
    function bar(i, cy) {
      for (var t = sc.st; t < sc.end; t += sc.st) c.l(X(t), cy - 12, X(t), cy + 12, 'sr', 1, { dash: '2 3' });
      c.r(x0, cy - bh / 2, Math.max(3, X(i.wait) - x0), bh, 'fk2', { r: 2, pt: 1 });
      if (i.nd != null) {
        var xn = X(i.nd);
        if (i.over) c.r(xn, cy - bh / 2, X(i.wait) - xn, bh, 'fc', { r: 2 });
        else if (i.left > 0) c.r(X(i.wait) + 1, cy - bh / 2 + .75, xn - X(i.wait) - 1, bh - 1.5, 'fn sk3', { r: 2, sw: 1.5, dash: '3 3' });
        c.l(xn, cy - 13, xn, cy + 13, 'sc', 2.5);
        var a = xn < x0 + 40 ? 'start' : xn > x1 - 40 ? 'end' : 'middle';
        c.t(xn, cy - 17, '最晚 ' + mdS(i.need), { size: 11.5, cls: 'w7 tc', a: a });
        c.t(xn, cy + 28, i.over ? ['过了 ', [String(-i.left), 'w9'], ' 天'] : ['还剩 ', [String(i.left), 'w9'], ' 天'], { size: 12, cls: i.over ? 'w5 tc' : 'w5 t2', a: a, v: Math.abs(i.left) });
      }
    }
    function promise(i, x, yy, a) {
      if (!i.promised) return c.tag(x, yy, '没给日期', 'fy', 'toy', { a: a, size: 11.5 });
      var late = i.pr < T;
      c.t(x, yy, late ? '答应 ' + md(i.promised) + '给,没给' : '答应 ' + md(i.promised) + '给', { size: 12, cls: late ? 'w7 tc' : 't2', a: a });
    }
    it.forEach(function (i, n) {
      c.l(0, y, W, y, n ? 'sr' : 'sk', n ? 1 : 1.5);
      if (!N) {
        var nl = c.wrap(i.name, c.fs + 1, lw, true), yy = y + 24;
        c.tl(0, yy, nl, { size: c.fs + 1, cls: 'w7', lh: 20 }); yy += (nl.length - 1) * 20;
        var nT = 0;
        if (i.holds) nT += labeled(c, 0, yy + 21, '卡着', i.holds, lw, 't2', 18);
        if (i.next) nT += labeled(c, 0, yy + 21 + nT * 18, '下一步', i.next, lw, 't2', 18);
        var hl = yy - y + (nT ? 21 + (nT - 1) * 18 : 0) + 14;
        bar(i, y + 34);
        c.t(W - rw, y + 25, [['等 ', 't3 w5'], [i.who, 'w7']], { size: c.fs + 1 });
        c.t(W, y + 26, [[String(i.wait), 'w9'], [' 天', 'w5', 12]], { size: c.fs + 6, cls: 'tight', a: 'end', v: i.wait });
        promise(i, W - rw, y + 48, 'start');
        y += Math.max(hl, 76) + 8;
      } else {
        var nl2 = c.wrap(i.name, c.fs + 1, W - 64, true), y2 = y + 22;
        c.tl(0, y2, nl2, { size: c.fs + 1, cls: 'w7', lh: 20 }); y2 += (nl2.length - 1) * 20;
        c.t(W, y + 23, [[String(i.wait), 'w9'], [' 天', 'w5', 12]], { size: c.fs + 4, a: 'end', v: i.wait });
        c.t(0, y2 + 22, [['等 ', 't3 w5'], [i.who, 'w7']], { size: c.fs });
        promise(i, c.tw('等 ' + i.who, c.fs, true) + 12, y2 + 22, 'start');
        var cy = y2 + 62;
        bar(i, cy);
        var yy2 = cy + 30 + (i.nd != null ? 20 : 0), nT2 = 0;
        if (i.holds) nT2 += labeled(c, 0, yy2, '卡着', i.holds, W, 't2', 18);
        if (i.next) nT2 += labeled(c, 0, yy2 + nT2 * 18, '下一步', i.next, W, 't2', 18);
        y = yy2 + (nT2 ? (nT2 - 1) * 18 + 16 : -8);
      }
    });
    c.l(0, y, W, y, 'sr', 1);
    return { h: y + 2, facts: facts, pts: it.length };
  });

  // ── fortnight:接下来两周,一天一列(周末窄、垫灰),一件事一条。菱形 = 那天要交的东西,黄点 = 那天之前要先拿到别人的东西 ──
  // 底下一行数每天同时在做几件,最挤的那天加粗。读的人看得出:哪天要交、哪件要先等人、哪几天挤在一起
  // spec: { start, days?:14, today?, off?:[…], items:[{ name, who?, start, end, status?, out?, wait?:{ who, by, what? } }] }
  R.def('fortnight', { zh: '下两周排在哪几天', en: 'The next two weeks', cat: 'progress',
    fields: {
      start: DATE('第一天,一般是下周一', true),
      days: { t: 'int', d: '画几天', def: 14 },
      today: DATE('今天;落在范围里画一条虚线'),
      off: { t: 'arr', d: '放假的日子;周六周日不用写', of: { t: 'date', d: '一天' } },
      items: { t: 'arr', req: true, min: 1, d: '一件事一行,按开始的日子排', of: { t: 'obj', d: '一件事', f: {
        name: { t: 'str', req: true, d: '事情' }, who: { t: 'str', d: '谁做' },
        start: DATE('哪天开始;早于第一天的从第一天画起', true), end: DATE('哪天做完', true),
        status: { t: 'enum', d: '状态', def: 'todo', vals: { doing: '已经在做(蓝)', todo: '还没开始(空心)' } },
        out: { t: 'str', d: '做完那天要交的东西或要开的会,画成菱形,写短' },
        wait: { t: 'obj', d: '要先拿到别人的东西,画成黄点', f: { who: { t: 'str', req: true, d: '等谁' }, by: DATE('最晚哪天要拿到', true), what: { t: 'str', d: '等什么' } } } } } }
    },
    rules: ['days 在 5 到 28 之间;每件事的 end 不早于 start,而且和画的这几天有重叠;wait.by 落在画的这几天里'],
    check: function (s, bad) {
      var a = day(s.start), b = a + (s.days || 14) - 1;
      if ((s.days || 14) < 5 || (s.days || 14) > 28) bad('days', '是 ' + s.days + ',要在 5 到 28 之间');
      s.items.forEach(function (i, k) {
        if (day(i.end) < day(i.start)) bad('items[' + k + '].end', '早于 start');
        if (day(i.end) < a || day(i.start) > b) bad('items[' + k + ']', '整件事在 ' + iso(a) + ' 到 ' + iso(b) + ' 之外,画不进来');
        if (i.wait && (day(i.wait.by) < a || day(i.wait.by) > b)) bad('items[' + k + '].wait.by', '是 ' + i.wait.by + ',不在 ' + iso(a) + ' 到 ' + iso(b) + ' 里');
      });
    },
    eg: { id: 'next', title: '下两周 {=f.n} 件事,{=f.outs} 样要交,{=f.waits} 件要先等别人', spec: { type: 'fortnight', start: '2027-02-22', items: [{ name: '试模', start: '2027-02-22', end: '2027-02-23', out: '第一次试模' }, { name: '包装打样', start: '2027-02-24', end: '2027-03-03', wait: { who: '包装厂', by: '2027-02-24' } }] } }
  }, function (s, c) {
    var N = c.narrow, W = c.W, D0 = day(s.start), nd = s.days || 14, D1 = D0 + nd - 1, off = {};
    (s.off || []).forEach(function (d) { off[day(d)] = 1; });
    var isOff = function (d) { var w = wday(d); return w === 0 || w === 6 || !!off[d]; };
    var wts = [], tot = 0, q;
    for (q = 0; q < nd; q++) { var wv = isOff(D0 + q) ? .42 : 1; wts.push(wv); tot += wv; }
    var gx0 = N ? 0 : 200, unit = (W - gx0) / tot, xs = [gx0];
    for (q = 0; q < nd; q++) xs.push(xs[q] + wts[q] * unit);
    var cl = function (d) { return Math.max(0, Math.min(nd - 1, d - D0)); }, XL = function (d) { return xs[cl(d)]; }, XR = function (d) { return xs[cl(d) + 1]; }, XM = function (d) { return (XL(d) + XR(d)) / 2; };
    var it = s.items.map(function (i) { return { name: i.name, who: i.who, a: Math.max(D0, day(i.start)), b: Math.min(D1, day(i.end)), early: day(i.start) < D0, status: i.status || 'todo', out: i.out, wait: i.wait, by: i.wait ? day(i.wait.by) : null }; });
    var loads = [];
    for (q = 0; q < nd; q++) loads.push(it.filter(function (i) { return i.a <= D0 + q && D0 + q <= i.b; }).length);
    var peakN = Math.max.apply(null, loads.filter(function (v, j) { return !isOff(D0 + j); }).concat([0]));
    var peakDays = []; loads.forEach(function (v, j) { if (v === peakN && !isOff(D0 + j)) peakDays.push(D0 + j); });
    var outs = it.filter(function (i) { return i.out; }).sort(function (p, r) { return p.b - r.b; }), waits = it.filter(function (i) { return i.wait; }).sort(function (p, r) { return p.by - r.by; });
    var who = []; it.forEach(function (i) { if (i.who && who.indexOf(i.who) < 0) who.push(i.who); });
    var facts = { n: it.length, days: nd, start: md(s.start), end: md(iso(D1)), outs: outs.length, outNames: outs.map(function (i) { return i.out; }),
      firstOut: outs[0] ? { name: outs[0].name, out: outs[0].out, date: md(iso(outs[0].b)) } : null,
      waits: waits.length, waitWho: waits.map(function (i) { return i.wait.who; }), firstWait: waits[0] ? { name: waits[0].name, who: waits[0].wait.who, what: waits[0].wait.what || '', by: md(waits[0].wait.by) } : null,
      peak: { n: peakN, date: peakDays.length ? md(iso(peakDays[0])) : null, days: peakDays.length }, people: who.length };
    // 表头:周、星期、日期
    var top = N ? 52 : 58;
    for (q = 0; q < nd; q += 7) {
      var last = Math.min(nd - 1, q + 6), lw2 = q + 6 <= nd - 1 ? q + 4 : last; while (lw2 > q && isOff(D0 + lw2)) lw2--;
      c.t(xs[q] + 4, 14, [['第 ' + (q / 7 + 1) + ' 周', 'w7'], ' ' + mdS(iso(D0 + q)) + '–' + mdS(iso(D0 + lw2))], { size: 12, cls: 't2' });
    }
    for (q = 0; q < nd; q++) {
      var dd = D0 + q, xm = (xs[q] + xs[q + 1]) / 2, o = isOff(dd);
      if (!(N && o)) c.t(xm, N ? 32 : 34, WK[wday(dd)], { size: o ? 11 : 12, cls: o ? 't3' : 'w7 t2', a: 'middle' });
      if (!o) c.t(xm, N ? 46 : 50, String(new Date(dd * 864e5).getUTCDate()), { size: 11.5, cls: 't3', a: 'middle' });
    }
    if (!N) c.t(0, 34, '事情 · 谁做', { size: 12, cls: 't3' });
    // 先排行,再铺底色(周末那一列要铺满)
    var rows = [], y = top;
    it.forEach(function (i) {
      var h, lines = 0;
      if (!N) { var nl = c.wrap(i.name, c.fs + 1, gx0 - 16, true); h = Math.max(i.wait ? 60 : 50, 18 + nl.length * 20 + (i.who ? 18 : 0)); rows.push({ i: i, y: y, h: h, nl: nl }); }
      else { var nl2 = c.wrap(i.name, c.fs + 1, W - (i.who ? c.tw(i.who, 12) + 16 : 0), true); lines = (i.out ? 1 : 0) + (i.wait ? 1 : 0); h = 16 + nl2.length * 19 + 30 + lines * 22 + 6; rows.push({ i: i, y: y, h: h, nl: nl2 }); }
      y += h;
    });
    var bot = y;
    for (q = 0; q < nd; q++) if (isOff(D0 + q)) c.r(xs[q], top, xs[q + 1] - xs[q], bot - top + (N ? 40 : 36), 'ft');
    for (q = 7; q < nd; q += 7) c.l(xs[q], 4, xs[q], bot + (N ? 40 : 36), 'sk3', 1.5);
    if (s.today) { var td = day(s.today); if (td >= D0 && td <= D1) { var xt = XM(td); c.l(xt, top - 4, xt, bot + 4, 'sk', 1.5, { dash: '3 3' }); } }
    function diamond(x, cy, r) { c.pa('M' + x + ' ' + (cy - r) + 'L' + (x + r) + ' ' + cy + 'L' + x + ' ' + (cy + r) + 'L' + (x - r) + ' ' + cy + 'Z', 'fk', { pt: 1 }); }
    function waitTxt(i) { return '等' + i.wait.who + (i.wait.what ? ' · ' + i.wait.what : '') + ' · ' + mdS(i.wait.by) + ' 前'; }
    rows.forEach(function (r, k) {
      var i = r.i, y0 = r.y, bh2 = 18 * c.wt;
      c.l(0, y0, W, y0, k ? 'sr' : 'sk', k ? 1 : 1.5);
      var cy, xa = XL(i.a) + 3, xb = XR(i.b) - 3;
      if (!N) {
        c.tl(0, y0 + 22, r.nl, { size: c.fs + 1, cls: 'w7', lh: 20 });
        if (i.who) c.t(0, y0 + 22 + r.nl.length * 20 - 2, i.who, { size: 12, cls: 't3' });
        cy = y0 + (i.wait ? 38 : r.h / 2);
      } else {
        c.tl(0, y0 + 20, r.nl, { size: c.fs + 1, cls: 'w7', lh: 19 });
        if (i.who) c.t(W, y0 + 20, i.who, { size: 12, cls: 't3', a: 'end' });
        cy = y0 + 20 + (r.nl.length - 1) * 19 + 22;
      }
      if (i.status === 'doing') c.r(xa, cy - bh2 / 2, xb - xa, bh2, 'fb', { r: 3, pt: 1 });
      else c.r(xa + .75, cy - bh2 / 2 + .75, xb - xa - 1.5, bh2 - 1.5, 'fcard sk', { r: 3, sw: 1.5, pt: 1 });
      if (i.early) c.pa('M' + (xa + 9) + ' ' + (cy - 5) + 'L' + (xa + 4) + ' ' + cy + 'L' + (xa + 9) + ' ' + (cy + 5), 'fn ' + (i.status === 'doing' ? 'sp' : 'sk') + ' rc', { sw: 1.8 });
      if (i.out) diamond(xb, cy, 8);
      if (i.wait) { var xw = XM(i.by); c.ci(xw, cy, 7.5, 'fy', { pt: 1 }); c.ci(xw, cy, 7, 'fn sk', { sw: 1.3 }); }
      if (!N) {
        if (i.out) {
          var ow = c.tw(i.out, 12, true);
          if (xb + 14 + ow <= W) c.t(xb + 13, cy + 4.5, i.out, { size: 12, cls: 'w7' });
          else if (xa - 10 - ow >= gx0) c.t(xa - 10, cy + 4.5, i.out, { size: 12, cls: 'w7', a: 'end' });
          else c.t(Math.min(xb, W), cy + bh2 / 2 + 15, i.out, { size: 12, cls: 'w7', a: 'end' });
        }
        if (i.wait) {
          var wt = waitTxt(i), ww = c.tw(wt, 11, true) + 14, xw2 = XM(i.by), left = xw2 + 9 - ww >= gx0;
          c.tag(left ? xw2 + 9 : Math.max(gx0, xw2 - 9), cy - 15, wt, 'fy', 'toy', { a: left ? 'end' : 'start', size: 11 });
        }
      } else {
        var ly = cy + bh2 / 2 + 19;
        if (i.out) { diamondLegend(0, ly - 4); c.t(16, ly, i.out + ' · ' + mdS(iso(i.b)), { size: 12, cls: 'w7' }); ly += 22; }
        if (i.wait) c.tag(0, ly + 1, waitTxt(i), 'fy', 'toy', { size: 11 });
      }
    });
    function diamondLegend(x, cy) { c.pa('M' + (x + 6) + ' ' + (cy - 6) + 'L' + (x + 12) + ' ' + cy + 'L' + (x + 6) + ' ' + (cy + 6) + 'L' + x + ' ' + cy + 'Z', 'fk'); }
    // 每天同时在做几件
    c.l(0, bot, W, bot, 'sk', 1.5);
    var ly2 = bot + 24;
    if (!N) c.t(0, ly2, '同时在做几件', { size: 12, cls: 't3' });
    else c.t(0, ly2 - 2, '每天同时在做几件,最挤的加粗', { size: 12, cls: 't3' });
    for (q = 0; q < nd; q++) {
      if (isOff(D0 + q) || !loads[q]) continue;
      var pk = loads[q] === peakN;
      c.num((xs[q] + xs[q + 1]) / 2, N ? ly2 + 20 : ly2, loads[q], { size: pk ? c.fs + 2 : 12, cls: pk ? 'w9' : 't3', a: 'middle' });
    }
    return { h: (N ? ly2 + 30 : ly2 + 10), facts: facts, pts: it.length + outs.length + waits.length };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
