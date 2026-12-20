/* riso-brief-design · figs-compare.js — 比较:几家用同一把尺子量。
 * 三种:matrix 同一把尺子逐条对 · rulers 每把尺子上各家排在哪 · versus 两家正面比
 */
(function (R) {
  'use strict';
  var V = { pass: '满足', part: '部分满足', fail: '不满足', ask: '待核实' }, VK = ['pass', 'part', 'fail', 'ask'];

  // ── matrix:每一行是一个条件,每一列是一家。硬条件上有一个「不满足」,这一家就出局 ──
  // spec: { cols:[{name, pick?}], pickLabel?, rows:[{name, need?, must?, cells:[{v:'pass|part|fail|ask', t?}]}] }
  var F = R.F, COL = { t: 'arr', req: true, min: 1, d: '每一家一列', of: { t: 'obj', d: '一家', f: { name: { t: 'str', req: true, d: '名字' }, pick: { t: 'bool', d: '建议的那一家', def: false } } } };
  R.def('matrix', { zh: '同一把尺子逐条对', en: 'One ruler, every vendor', cat: 'compare',
    fields: {
      cols: COL,
      pickLabel: { t: 'str', d: '建议那一家名字旁的小签', def: '建议' },
      rows: { t: 'arr', req: true, min: 1, d: '每个条件一行', of: { t: 'obj', d: '一个条件', f: {
        name: { t: 'str', req: true, d: '条件名' }, need: { t: 'str', d: '要求写成什么样(名字下面一行小字)' },
        must: { t: 'bool', d: '硬条件:有一家不满足,这一家就出局', def: false },
        cells: { t: 'arr', req: true, d: '每一家在这个条件上的判断,顺序和 cols 一样', of: { t: 'obj', d: '一格', f: {
          v: { t: 'enum', req: true, d: '判断', vals: V }, t: { t: 'text', d: '格子里的字;不写就印判断的中文名' } } } } } } }
    },
    rules: ['每一行 cells 的格数和 cols 一样多', '硬条件(must: true)的格子只能是 pass、fail、ask;part 会报错', '标了 pick 的那一家在任何一条硬条件上是 fail,构建报错(推荐和出局不能同时成立)'],
    check: function (s, bad) {
      s.rows.forEach(function (r, i) {
        if (r.cells.length !== s.cols.length) bad('rows[' + i + '].cells', '有 ' + r.cells.length + ' 格,cols 有 ' + s.cols.length + ' 家,要一样多');
        // 硬条件只分过、不过、没核实;「部分满足」在硬条件上等于没说过没过
        if (r.must) r.cells.forEach(function (cell, k) { if (cell.v === 'part') bad('rows[' + i + '].cells[' + k + '].v', '是 part,硬条件只能写 pass、fail、ask(没核实)。确有例外,把它改成普通条件,另写批准条件和批准人'); });
      });
      s.cols.forEach(function (col, k) {
        if (!col.pick) return;
        var out = s.rows.filter(function (r) { return r.must && r.cells[k].v === 'fail'; })[0];
        if (out) bad('cols[' + k + ']', '「' + col.name + '」标了建议(pick),但在硬条件「' + out.name + '」上不满足,已经出局。改判断,或者别再建议它');
      });
    },
    note: '判断 v 可以写 {"$calc": "式子"} 由数据和阈值算出来,别手填:数一改,判断跟着改。',
    eg: { id: 'screen', title: '{=f.rows} 个条件,{=f.nOut} 家出局', spec: { type: 'matrix', cols: [{ name: '甲', pick: true }, { name: '乙' }], rows: [{ name: '每台成本', need: '超上限不到 8%', must: true, cells: [{ v: 'pass', t: '超 1.6%' }, { v: 'fail', t: '超 9.8%' }] }, { name: '模具归属', cells: [{ v: 'ask', t: '还没谈' }, { v: 'part', t: '共有' }] }] } }
  }, function (s, c) {
    var nc = s.cols.length, cols = s.cols.map(function (col, k) {
      var o = { name: col.name, pick: !!col.pick, pass: 0, part: 0, fail: 0, ask: 0, out: false, outBy: null };
      s.rows.forEach(function (r) { var v = r.cells[k].v; o[v]++; if (r.must && v === 'fail' && !o.out) { o.out = true; o.outBy = r.name; } });
      return o;
    });
    var asks = []; s.rows.forEach(function (r) { r.cells.forEach(function (cell, k) { if (cell.v === 'ask') asks.push({ row: r.name, col: s.cols[k].name }); }); });
    var facts = { cols: cols, pick: cols.filter(function (x) { return x.pick; })[0] || null, nAsk: asks.length, asks: asks, nOut: cols.filter(function (x) { return x.out; }).length,
      out: cols.filter(function (x) { return x.out; }), rows: s.rows.length, must: s.rows.filter(function (r) { return r.must; }).length };
    var n = s.rows.length, h, y;
    function tallyBar(x, yy, w, o) {
      var xx = x, tot = n, seg = { pass: 'fk', part: 'fm', fail: 'fc', ask: 'fy' };
      VK.forEach(function (k) { if (!o[k]) return; var ww = (w - 3 * 2) * o[k] / tot; c.r(xx, yy, Math.max(3, ww), 6 * c.wt, seg[k], { r: 1.5 }); xx += Math.max(3, ww) + 2; });
    }
    if (!c.narrow) {
      var lw = 214, cw = (c.W - lw) / nc, top = 86, lines = s.rows.map(function (r) { return Math.max.apply(null, r.cells.map(function (cell) { return cell.t ? c.wrap(cell.t, c.fs, cw - 52).length : 1; })); });
      var rhs = lines.map(function (l, i) { return Math.max(s.rows[i].need ? 58 : 50, 26 + l * (c.fs + 6) + 12); });
      h = top + rhs.reduce(function (a, b) { return a + b; }, 0) + 4;
      cols.forEach(function (o, k) {
        var x = lw + cw * k;
        if (o.pick) c.r(x - 12, 0, cw - 4, h, 'fbt', { r: 10 });
        c.t(x, 30, o.name, { size: c.fs + 5, cls: 'w9' + (o.pick ? ' tb' : o.out ? ' t3' : '') });
        var nx = x + c.tw(o.name, c.fs + 5, true) + 10;
        if (o.pick) c.tag(nx, 30, s.pickLabel || '建议', 'fb', 'tob');
        else if (o.out) c.tag(nx, 30, '出局', 'fc', 'toc');
        tallyBar(x, 44, cw - 34, o);
        c.t(x, 70, [[String(o.pass), 'w7'], ' 条满足' + (o.ask ? ' · ' : ''), o.ask ? [String(o.ask), 'w7'] : '', o.ask ? ' 条待核实' : ''], { size: c.fs2, cls: 't2' });
      });
      y = top;
      s.rows.forEach(function (r, i) {
        c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
        c.t(0, y + 27, r.name, { size: c.fs + 1, cls: 'w7' });
        if (r.must) c.tag(c.tw(r.name, c.fs + 1, true) + 8, y + 27, '硬条件', 'fk', 'tp', { size: 11 });
        if (r.need) c.t(0, y + 46, r.need, { size: c.fs2, cls: 't3' });
        r.cells.forEach(function (cell, k) {
          var x = lw + cw * k, bad = r.must && cell.v === 'fail';
          c.verdict(x + 9, y + 23, cell.v, 9);
          c.para(x + 28, y + 28, String(cell.t != null ? cell.t : V[cell.v]), cw - 52, { size: c.fs, cls: bad ? 'w7 tc' : cell.v === 'pass' ? '' : cell.v === 'ask' ? 'w5' : 't2', lh: c.fs + 6 });
        });
        y += rhs[i];
      });
      c.l(0, y, c.W, y, 'sr', 1);
    } else {
      var cw2 = c.W / nc, y0 = 62;
      cols.forEach(function (o, k) {
        var x = cw2 * k;
        if (o.pick) c.r(x - 5, 0, cw2 - 4, 54, 'fbt', { r: 8 });
        c.t(x, 20, o.name, { size: c.fs + 2, cls: 'w9' + (o.pick ? ' tb' : o.out ? ' t3' : '') });
        tallyBar(x, 28, cw2 - 16, o);
        c.t(x, 48, o.out ? '出局' : o.pass + ' 条满足', { size: 12, cls: o.out ? 'w7 tc' : 't2' });
      });
      y = y0;
      s.rows.forEach(function (r) {
        // 字多就让这一行长高,不截:限制条件、例外、否定常写在句尾,截掉就把意思改了
        var ls = r.cells.map(function (cell) { return c.wrap(String(cell.t != null ? cell.t : V[cell.v]), 12, cw2 - 10); }), ml = Math.max.apply(null, ls.map(function (l) { return l.length; }));
        c.l(0, y, c.W, y, 'sk', 1.5);
        c.t(0, y + 22, r.name, { size: c.fs + 1, cls: 'w7' });
        if (r.must) c.tag(c.tw(r.name, c.fs + 1, true) + 8, y + 22, '硬条件', 'fk', 'tp', { size: 11 });
        var yy = y + 30;
        if (r.need) { c.t(0, y + 40, r.need, { size: 12, cls: 't3' }); yy += 18; }
        r.cells.forEach(function (cell, k) {
          var x = cw2 * k, bad = r.must && cell.v === 'fail';
          c.verdict(x + 8, yy + 12, cell.v, 8);
          c.tl(x, yy + 38, ls[k], { size: 12, cls: bad ? 'w7 tc' : cell.v === 'pass' ? '' : 't2', lh: 17 });
        });
        y = yy + 30 + ml * 17 + 8;
      });
      h = y;
    }
    return { h: h, facts: facts, pts: n * nc };
  });

  // ── rulers:每把尺子都摆成「越靠右越好」,各家是尺子上的一个圆点。过了我们那条线的一段垫珊瑚 ──
  // spec: { cols:[{name, pick?}], rows:[{name, unit?, better:'low'|'high', limit?, limitLabel?, values:[…], d?}] }
  R.def('rulers', { zh: '每把尺子上各家排在哪', en: 'Where each stands', cat: 'compare',
    fields: {
      cols: COL,
      rows: { t: 'arr', req: true, min: 1, d: '每把尺子一行', of: { t: 'obj', d: '一把尺子', f: {
        name: { t: 'str', req: true, d: '量的是什么' }, unit: { t: 'str', d: '单位' }, better: F.better,
        limit: { t: 'num', d: '我们那条线;过线的一段垫珊瑚' }, limitLabel: { t: 'str', d: '线叫什么', def: '我们的线' },
        values: { t: 'arr', req: true, d: '每一家的数,顺序和 cols 一样', of: { t: 'num', d: '数' } }, d: F.d } } }
    },
    rules: ['每一行 values 的个数和 cols 一样多'],
    check: function (s, bad) { s.rows.forEach(function (r, i) { if (r.values.length !== s.cols.length) bad('rows[' + i + '].values', '有 ' + r.values.length + ' 个数,cols 有 ' + s.cols.length + ' 家,要一样多'); }); },
    note: '圆点里印的是名字的第一个字;几家名字第一个字相同时分不出来,先把名字改短。',
    eg: { id: 'rank', title: '{=f.pick} 在 {=f.n} 把尺子里有 {=f.pickLeads} 把排最前', spec: { type: 'rulers', cols: [{ name: '甲', pick: true }, { name: '乙' }, { name: '丙' }], rows: [{ name: '报价', unit: '元', better: 'low', limit: 2315, values: [2240, 2350, 2420] }, { name: '账期', unit: '天', better: 'high', values: [60, 30, 45] }] } }
  }, function (s, c) {
    var nc = s.cols.length, pk = -1; s.cols.forEach(function (col, k) { if (col.pick) pk = k; });
    var rows = s.rows.map(function (r) {
      var low = r.better === 'low', good = function (a, b) { return low ? a < b : a > b; };
      var best = 0, worst = 0; r.values.forEach(function (v, k) { if (good(v, r.values[best])) best = k; if (good(r.values[worst], v)) worst = k; });
      var beyond = r.limit == null ? [] : r.values.map(function (v, k) { return good(r.limit, v) ? s.cols[k].name : null; }).filter(Boolean);
      var rank = pk < 0 ? null : 1 + r.values.filter(function (v) { return good(v, r.values[pk]); }).length;
      var last = pk >= 0 && !r.values.some(function (v) { return good(r.values[pk], v); });
      return { name: r.name, best: s.cols[best].name, worst: s.cols[worst].name, bestValue: r.values[best], pickRank: rank, pickLast: last, beyond: beyond, pickBeyond: pk >= 0 && beyond.indexOf(s.cols[pk].name) >= 0 };
    });
    var facts = { rows: rows, n: rows.length, pick: pk >= 0 ? s.cols[pk].name : null, pickLeads: rows.filter(function (r) { return r.pickRank === 1; }).length,
      pickBeyond: rows.filter(function (r) { return r.pickBeyond; }).map(function (r) { return r.name; }), nBeyond: rows.filter(function (r) { return r.beyond.length; }).length,
      pickWorst: rows.filter(function (r) { return r.pickLast; }).map(function (r) { return r.name; }) };
    var lw = c.narrow ? 0 : 196, x0 = lw + 26, x1 = c.W - 26, top = c.narrow ? 30 : 34, rh = c.narrow ? 128 : 110, h = top + rows.length * rh;
    c.t(x0 - 14, 16, '← 差', { size: c.fs2, cls: 't3' }); c.t(x1 + 14, 16, '好 →', { size: c.fs2, cls: 't3 w7', a: 'end' });
    s.rows.forEach(function (r, i) {
      var y = top + i * rh, low = r.better === 'low', all = r.values.concat(r.limit == null ? [] : [r.limit]), mn = Math.min.apply(null, all), mx = Math.max.apply(null, all), pad = (mx - mn) * .1 || 1;
      var a = mn - pad, b = mx + pad, X = function (v) { var t = (v - a) / (b - a); return x0 + (low ? 1 - t : t) * (x1 - x0); }, cy = y + (c.narrow ? 66 : 46);
      c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
      if (c.narrow) { c.t(0, y + 22, r.name, { size: c.fs + 1, cls: 'w7' }); c.t(c.W, y + 22, (low ? '越低越好' : '越高越好') + (r.unit ? ' · ' + r.unit : ''), { size: 12, cls: 't3', a: 'end' }); }
      else { c.t(0, cy - 2, r.name, { size: c.fs + 1, cls: 'w7' }); c.t(0, cy + 18, (low ? '越低越好' : '越高越好') + (r.unit ? ' · ' + r.unit : ''), { size: c.fs2, cls: 't3' }); }
      if (r.limit != null) {
        var xl = X(r.limit);
        c.r(x0 - 14, cy - 15, xl - x0 + 14, 30, 'fct', { r: 4 });
        c.l(xl, cy - 22, xl, cy + 40, 'sk', 2);
        var ll = (r.limitLabel || '我们的线') + ' ' + c.fmt(r.limit, r.d), le = xl + 8 + c.tw(ll, 12, true) > c.W;
        c.t(le ? xl - 6 : xl + 6, cy + 50, ll, { size: 12, cls: 'w7', a: le ? 'end' : 'start' });
      }
      c.l(x0 - 14, cy, x1 + 14, cy, 'sm', 1.5);
      var order = r.values.map(function (v, k) { return { k: k, x: X(v), v: v }; }).sort(function (p, q) { return p.x - q.x; }), lastX = [-99, -99];
      order.forEach(function (o) { o.lv = o.x - lastX[0] < 30 ? 1 : 0; if (o.lv === 1 && o.x - lastX[1] < 30) o.lv = 0; lastX[o.lv] = o.x; });
      order.forEach(function (o) {
        var col = s.cols[o.k], bad = r.limit != null && (low ? o.v > r.limit : o.v < r.limit), yy = o.lv ? cy - 27 : cy;
        if (o.lv) c.l(o.x, cy - 14, o.x, cy, 'sm', 1.5);
        if (col.pick) c.ci(o.x, yy, 12, 'fb', { pt: 1 }); else c.ci(o.x, yy, 11.25, 'fcard ' + (bad ? 'sc' : 'sk'), { sw: 1.5, pt: 1 });
        c.t(o.x, yy + 4.5, col.name.charAt(0), { size: 12.5, cls: 'w7' + (col.pick ? ' tob' : bad ? ' tc' : ''), a: 'middle' });
        // 正好压在线上的点:数字挪到线的左边,不让线从数字中间穿过去
        var onLine = r.limit != null && !o.lv && Math.abs(o.x - xl) < 9;
        // 抬起来的点和底下那个点一样大(并列):数只在底下写一次
        if (o.lv && order.some(function (p) { return !p.lv && p.v === o.v; })) return;
        c.num(onLine ? o.x - 7 : o.x, o.lv ? yy - 17 : yy + 29, o.v, { d: r.d, size: 12, cls: col.pick ? 'w7 tb' : bad ? 'tc' : 't2', a: onLine ? 'end' : 'middle' });
      });
    });
    c.l(0, h, c.W, h, 'sr', 1);
    // 图例:圆里的字是哪一家
    var lx = 0, ly = h + 24;
    s.cols.forEach(function (col) {
      if (col.pick) c.ci(lx + 9, ly - 4, 9, 'fb'); else c.ci(lx + 9, ly - 4, 8.25, 'fcard sk', { sw: 1.5 });
      c.t(lx + 9, ly, col.name.charAt(0), { size: 11, cls: 'w7' + (col.pick ? ' tob' : ''), a: 'middle' });
      c.t(lx + 24, ly, col.name, { size: c.fs2, cls: col.pick ? 'w7 tb' : 't2' });
      lx += 24 + c.tw(col.name, c.fs2, true) + 18;
    });
    return { h: h + 34, facts: facts, pts: rows.length * nc };
  });

  // ── versus:两家正面比。每一行谁好,条就印实;中间写好多少 ──
  // spec: { a:{name, pick?}, b:{name}, rows:[{name, a, b, unit?, better:'low'|'high', d?}] }
  R.def('versus', { zh: '两家正面比', en: 'Head to head', cat: 'compare',
    fields: {
      a: { t: 'obj', req: true, d: '左边一家', f: { name: { t: 'str', req: true, d: '名字' }, pick: { t: 'bool', d: '建议的那一家,印蓝', def: false } } },
      b: { t: 'obj', req: true, d: '右边一家', f: { name: { t: 'str', req: true, d: '名字' } } },
      rows: { t: 'arr', req: true, min: 1, d: '每一项一行', of: { t: 'obj', d: '一项', f: {
        id: { t: 'str', d: '给这一行起个名字,标题里写 {=f.by.<id>.diff} 取这一行的差;不写就用 name' },
        name: { t: 'str', req: true, d: '比的是什么' }, a: { t: 'num', req: true, d: '左边一家的数' }, b: { t: 'num', req: true, d: '右边一家的数' },
        unit: { t: 'str', d: '单位,中间那句「谁低多少」和标题里都带上' }, better: F.better, d: F.d,
        words: { t: 'arr', d: '中间那句用的两个字:[数小的一家怎么说, 数大的一家怎么说]。时间写 ["快","慢"],账期写 ["短","长"]', def: ['低', '高'], of: { t: 'str', d: '一个字' } } } } }
    },
    rules: ['words 要正好两个'],
    check: function (s, bad) { s.rows.forEach(function (r, i) { if (r.words && r.words.length !== 2) bad('rows[' + i + '].words', '要正好两个:[数小的说法, 数大的说法]'); }); },
    note: '标题里要写「哪一项差多少」时,按 id 取那一行:{=f.by.<id>.diff} {=f.by.<id>.unit},别用 aBest / bBest 再拼一个写死的单位(它们是差的比例最大的那一行,不一定是你想说的那一行)。',
    eg: { id: 'h2h', title: '{=f.a} 赢 {=f.aWins} 项,{=f.b} 赢 {=f.bWins} 项', spec: { type: 'versus', a: { name: '甲', pick: true }, b: { name: '乙' }, rows: [{ name: '报价', a: 2240, b: 2350, unit: '元', better: 'low' }, { name: '账期', a: 60, b: 30, unit: '天', better: 'high' }] } }
  }, function (s, c) {
    var rows = s.rows.map(function (r) {
      var low = r.better === 'low', w = r.a === r.b ? 0 : (low ? r.a < r.b : r.a > r.b) ? 'a' : 'b', ws = r.words || ['低', '高'], wv = w === 'a' ? r.a : r.b, lv = w === 'a' ? r.b : r.a;
      return { id: r.id || r.name, name: r.name, a: r.a, b: r.b, unit: r.unit || '', d: r.d, win: w, winner: w ? (w === 'a' ? s.a.name : s.b.name) : null,
        word: w ? (wv < lv ? ws[0] : ws[1]) : '', diff: Math.abs(r.a - r.b), pct: Math.round(Math.abs(r.a - r.b) / (Math.max(Math.abs(r.a), Math.abs(r.b)) || 1) * 100), low: low };
    });
    // 中间那句:「外包快 3 个月」—— 方向词按行配,单位跟着这一行
    var say = function (r, unit) { return r.win ? r.winner + r.word + ' ' + c.fmt(r.diff, r.d) + (unit && r.unit ? ' ' + r.unit : '') : '一样'; };
    var aw = rows.filter(function (r) { return r.win === 'a'; }), bw = rows.filter(function (r) { return r.win === 'b'; });
    var bigB = bw.slice().sort(function (p, q) { return q.pct - p.pct; })[0] || null, bigA = aw.slice().sort(function (p, q) { return q.pct - p.pct; })[0] || null, by = {};
    rows.forEach(function (r) { by[r.id] = r; });
    var facts = { a: s.a.name, b: s.b.name, aWins: aw.length, bWins: bw.length, ties: rows.length - aw.length - bw.length, n: rows.length, aBest: bigA, bBest: bigB, bWinNames: bw.map(function (r) { return r.name; }), aWinNames: aw.map(function (r) { return r.name; }), rows: rows, by: by };
    var acl = s.a.pick ? 'fb' : 'fk', atx = s.a.pick ? ' tb' : '', h, bh = 14 * c.wt;
    if (!c.narrow) {
      var mid = c.W / 2, cw = 184, side = mid - cw / 2 - 86, top = 84, rh = 58;
      h = top + rows.length * rh + 2;
      c.t(mid - cw / 2, 34, s.a.name, { size: c.fs + 13, cls: 'w9 tight' + atx, a: 'end' }); c.t(mid + cw / 2, 34, s.b.name, { size: c.fs + 13, cls: 'w9 tight' });
      c.t(mid - cw / 2, 60, [['' + aw.length, 'w9'], ' 项更好'], { size: c.fs, cls: 't2', a: 'end' }); c.t(mid + cw / 2, 60, [['' + bw.length, 'w9'], ' 项更好'], { size: c.fs, cls: 't2' });
      c.t(mid, 34, '对', { size: c.fs + 1, cls: 't3', a: 'middle' });
      rows.forEach(function (r, i) {
        var y = top + i * rh, mx = Math.max(Math.abs(r.a), Math.abs(r.b)) || 1, wa = Math.max(4, side * Math.abs(r.a) / mx), wb = Math.max(4, side * Math.abs(r.b) / mx), cy = y + 30;
        c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
        c.t(mid, cy - 3, r.name, { size: c.fs + 1, cls: 'w7', a: 'middle' });
        c.t(mid, cy + 16, say(r, true), { size: 12, cls: r.win === 'b' ? 'tc w7' : 't3', a: 'middle' });
        c.r(mid - cw / 2 - wa, cy - bh / 2, wa, bh, r.win === 'a' ? acl : 'fm', { r: 3, pt: 1 });
        c.r(mid + cw / 2, cy - bh / 2, wb, bh, r.win === 'b' ? 'fk' : 'fm', { r: 3, pt: 1 });
        c.num(mid - cw / 2 - wa - 8, cy + 5, r.a, { d: r.d, size: c.fs + 2, cls: r.win === 'a' ? 'w9' + atx : 't2', a: 'end' });
        c.num(mid + cw / 2 + wb + 8, cy + 5, r.b, { d: r.d, size: c.fs + 2, cls: r.win === 'b' ? 'w9' : 't2' });
      });
      c.l(0, h - 2, c.W, h - 2, 'sr', 1);
    } else {
      var top2 = 62, rh2 = 84, nw = 44, bwid = c.W - nw - 70;
      h = top2 + rows.length * rh2;
      c.t(0, 24, s.a.name, { size: c.fs + 7, cls: 'w9 tight' + atx }); c.t(c.W, 24, s.b.name, { size: c.fs + 7, cls: 'w9 tight', a: 'end' });
      c.t(0, 46, [['' + aw.length, 'w9'], ' 项更好'], { size: 12, cls: 't2' }); c.t(c.W, 46, [['' + bw.length, 'w9'], ' 项更好'], { size: 12, cls: 't2', a: 'end' });
      rows.forEach(function (r, i) {
        var y = top2 + i * rh2, mx = Math.max(Math.abs(r.a), Math.abs(r.b)) || 1;
        c.l(0, y, c.W, y, i === 0 ? 'sk' : 'sr', i === 0 ? 1.5 : 1);
        c.t(0, y + 24, r.name, { size: c.fs + 1, cls: 'w7' });
        c.t(c.W, y + 24, say(r, true), { size: 12, cls: r.win === 'b' ? 'tc w7' : 't3', a: 'end' });
        [['a', s.a.name, r.a], ['b', s.b.name, r.b]].forEach(function (q, j) {
          var yy = y + 44 + j * 20, w = Math.max(4, bwid * Math.abs(q[2]) / mx), win = r.win === q[0];
          c.t(0, yy + 4, q[1], { size: 12, cls: win ? 'w7' + (j === 0 ? atx : '') : 't3' });
          c.r(nw, yy - 6, w, 12 * c.wt, win ? (j === 0 ? acl : 'fk') : 'fm', { r: 2.5, pt: 1 });
          c.num(nw + w + 6, yy + 4, q[2], { d: r.d, size: 12, cls: win ? 'w7' + (j === 0 ? atx : '') : 't2' });
        });
      });
    }
    return { h: h, facts: facts, pts: rows.length * 2 };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
