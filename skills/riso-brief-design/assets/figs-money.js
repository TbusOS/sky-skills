/* riso-brief-design · figs-money.js — 钱:报价、成本、这笔账有多硬。
 * 五种:overrun 超出上限多少 · breakdown 拆开看差在哪一项 · hardness 这笔账有多硬 ·
 *       budget 从售价倒推能花多少 · sensitivity 哪个数一动结论就翻
 */
(function (R) {
  'use strict';
  var G = R.GRADES, ORDER = R.GRADE_ORDER;
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
  // 一段色块按出处分级印:实地 = 硬,淡底加线 = 对方说的,虚线框 = 隔了一层,黄 = 没核实
  function gradeBar(c, x, y, w, h, g, p) {
    p = p || {};
    if (g === 'doc') c.r(x, y, w, h, 'fk', { r: 3, pt: p.pt });
    else if (g === 'ours') c.r(x, y, w, h, 'fb', { r: 3, pt: p.pt });
    else if (g === 'self') { c.r(x, y, w, h, 'fct', { r: 3, pt: p.pt }); c.r(x + .75, y + .75, w - 1.5, h - 1.5, 'fn sc', { r: 2.5, sw: 1.5 }); }
    else if (g === 'relay') c.r(x + .75, y + .75, w - 1.5, h - 1.5, 'fn sc', { r: 2.5, sw: 1.5, dash: '4 3', pt: p.pt });
    else if (g === 'infer') c.r(x + .75, y + .75, w - 1.5, h - 1.5, 'fn sb', { r: 2.5, sw: 1.5, dash: '4 3', pt: p.pt });
    else { c.r(x, y, w, h, 'fy', { r: 3, pt: p.pt }); c.r(x + .5, y + .5, w - 1, h - 1, 'fn sk', { r: 2.6, sw: 1 }); }
  }
  R.gradeBar = gradeBar;

  // ── overrun:只画超出上限的那一截。总价差 15% 看不出来,超出的那一截差 11 倍 ──
  // spec: { limit:{label,value}, unit, pickLabel?, items:[{name, value, pick?, note?}] }
  var F = R.F;
  R.def('overrun', { zh: '超出上限多少', en: 'Over the ceiling', cat: 'money',
    fields: {
      limit: { t: 'obj', req: true, d: '那条上限', f: { label: { t: 'str', req: true, d: '上限叫什么,印在线旁边' }, value: { t: 'num', req: true, d: '上限的数' } } },
      unit: { t: 'str', d: '单位,宽图左下印「单位:…」' },
      pickLabel: { t: 'str', d: '建议那一家头上的小签', def: '建议' },
      items: { t: 'arr', req: true, min: 1, d: '每一家一项', of: { t: 'obj', d: '一家', f: {
        name: { t: 'text', req: true, d: '名字' }, value: { t: 'num', req: true, d: '它的数(总价)' },
        pick: { t: 'bool', d: '是不是建议的那一家', def: false }, note: { t: 'str', d: '名字下面一行小字' } } } }
    },
    note: '只适合「几家都超了,看谁超得少」。有人在上限以下时,线下那一截画得很短(最多 44 像素),省 10 元和省 50 元看不出差别;都在上限以下时换 rulers。',
    eg: { id: 'over', title: '{=f.nOver} 家超上限,{=f.min.name}超得最少', spec: { type: 'overrun', unit: '元 / 台', limit: { label: '成本上限', value: 2205 }, items: [{ name: '甲', value: 2240, pick: true }, { name: '乙', value: 2350 }] } }
  }, function (s, c) {
    var lim = s.limit.value, it = s.items.map(function (i) { return { name: i.name, value: i.value, over: i.value - lim, pick: !!i.pick, note: i.note }; });
    var maxOver = Math.max.apply(null, it.map(function (i) { return i.over; }).concat([1])), anyUnder = it.some(function (i) { return i.over < 0; });
    var sorted = it.slice().sort(function (a, b) { return a.over - b.over; }), mn = sorted[0], mx = sorted[sorted.length - 1], pick = it.filter(function (i) { return i.pick; })[0] || null;
    var facts = { limit: lim, n: it.length, nOver: it.filter(function (i) { return i.over > 0; }).length, min: mn, max: mx, pick: pick,
      times: mn.over > 0 ? Math.round(mx.over / mn.over * 10) / 10 : null, pickPct: pick ? Math.round(pick.over / lim * 1000) / 10 : null,
      // 总价最多差百分之几(按最低的那家算):拿来和「超出的那一截差几倍」对比
      spreadPct: Math.round((mx.value - mn.value) / mn.value * 100) };
    var h;
    if (!c.narrow) {
      var top = 74, up = 150, y0 = top + up, sc = up / maxOver, left = 172, colW = (c.W - left) / it.length, bw = Math.min(104, colW * .46) * c.wt, down = anyUnder ? 44 : 0;
      h = y0 + down + 78 + (it.some(function (i) { return i.note; }) ? 18 : 0);
      it.forEach(function (i, k) {
        var cx = left + colW * (k + .5);
        if (i.pick) { c.r(cx - colW / 2 + 10, 0, colW - 20, h, 'fbt', { r: 10 }); c.tag(cx, 26, s.pickLabel || '建议', 'fb', 'tob', { a: 'middle' }); }
        if (i.over > 0) {
          var bh = Math.max(5, i.over * sc);
          c.r(cx - bw / 2, y0 - bh, bw, bh, 'fc', { r: 3, pt: 1 });
          c.num(cx, y0 - bh - 12, i.over, { pre: '+', size: c.fs + 23, cls: 'w9 tc tight', a: 'middle' });
        } else {
          var dh = Math.max(5, Math.min(down - 6, -i.over * sc));
          c.r(cx - bw / 2, y0, bw, dh, 'fk', { r: 3, pt: 1 });
          c.num(cx, y0 - 12, i.over, { size: c.fs + 23, cls: 'w9 tight', a: 'middle' });
        }
        var yb = y0 + down + 32;
        c.t(cx, yb, i.name, { size: c.fs + 5, cls: 'w7' + (i.pick ? ' tb' : ''), a: 'middle' });
        c.num(cx, yb + 23, i.value, { size: c.fs + 1, cls: 't2', a: 'middle' });
        if (i.note) c.t(cx, yb + 43, i.note, { size: c.fs2, cls: 't3', a: 'middle' });
      });
      c.l(0, y0, c.W, y0, 'sk', 2);
      c.t(0, y0 - 46, s.limit.label, { size: c.fs, cls: 't2 w5' });
      c.num(0, y0 - 12, lim, { size: c.fs + 11, cls: 'w9 tight' });
      if (s.unit) c.t(0, y0 + 22, '单位:' + s.unit, { size: c.fs2, cls: 't3' });
    } else {
      var xl = 92, rh = 62, y = 34, maxW = c.W - xl - 78, sc2 = maxW / maxOver;
      h = y + it.length * rh + 4;
      c.t(xl + 8, 15, [s.limit.label + ' ', [c.fmt(lim), 'w9']], { size: c.fs2, cls: 't2' });
      it.forEach(function (i, k) {
        var yy = y + k * rh;
        if (i.pick) c.r(-8, yy + 2, c.W + 16, rh - 6, 'fbt', { r: 8 });
        c.t(0, yy + 27, i.name, { size: c.fs + 3, cls: 'w7' + (i.pick ? ' tb' : '') });
        c.num(0, yy + 46, i.value, { size: c.fs2, cls: 't2' });
        var bh = 20 * c.wt, by = yy + 30 - bh / 2;
        if (i.over > 0) { var w = Math.max(5, i.over * sc2); c.r(xl, by, w, bh, 'fc', { r: 3, pt: 1 }); c.num(xl + w + 8, yy + 38, i.over, { pre: '+', size: c.fs + 9, cls: 'w9 tc tight' }); }
        else { var w2 = Math.max(5, Math.min(26, -i.over * sc2)); c.r(xl - w2, by, w2, bh, 'fk', { r: 3, pt: 1 }); c.num(xl + 8, yy + 38, i.over, { size: c.fs + 9, cls: 'w9 tight' }); }
      });
      c.l(xl, 22, xl, h, 'sk', 2);
    }
    return { h: h, facts: facts, pts: it.length };
  });

  // ── breakdown:几家的报价一项一项对。每行最右边是「最高比最低多多少」,差得最多的那一行印赭石 ──
  // spec: { unit, limit?, cols:[{name, pick?}], rows:[{name, values:[…]}] }
  R.def('breakdown', { zh: '拆开看差在哪一项', en: 'Where the quotes differ', cat: 'money',
    fields: {
      unit: { t: 'str', d: '单位,只写进说明,图上不印' },
      limit: { t: 'num', d: '上限;给了就在合计下面印「超上限 / 低于上限」' },
      cols: { t: 'arr', req: true, min: 1, d: '每一家一列', of: { t: 'obj', d: '一家', f: { name: { t: 'str', req: true, d: '名字' }, pick: { t: 'bool', d: '建议的那一家,整列垫蓝', def: false } } } },
      rows: { t: 'arr', req: true, min: 1, d: '每一项一行', of: { t: 'obj', d: '一项', f: { name: { t: 'str', req: true, d: '项目名' }, values: { t: 'arr', req: true, d: '每一家这一项的数,顺序和 cols 一样', of: { t: 'num', d: '数' } } } } }
    },
    rules: ['每一行 values 的个数和 cols 一样多'],
    check: function (s, bad) { s.rows.forEach(function (r, i) { if (r.values.length !== s.cols.length) bad('rows[' + i + '].values', '有 ' + r.values.length + ' 个数,cols 有 ' + s.cols.length + ' 家,要一样多'); }); },
    eg: { id: 'parts', title: '差得最多的是{=f.big.name}', spec: { type: 'breakdown', unit: '元 / 台', cols: [{ name: '甲', pick: true }, { name: '乙' }], rows: [{ name: '电芯', values: [1180, 1150] }, { name: '外壳', values: [260, 300] }] } }
  }, function (s, c) {
    var nc = s.cols.length, rows = s.rows.map(function (r) { var mn = Math.min.apply(null, r.values), mx = Math.max.apply(null, r.values); return { name: r.name, values: r.values, min: mn, max: mx, spread: mx - mn, maxName: s.cols[r.values.indexOf(mx)].name, minName: s.cols[r.values.indexOf(mn)].name }; });
    var totals = s.cols.map(function (_, k) { return sum(rows, function (r) { return r.values[k]; }); }), gmax = Math.max.apply(null, rows.map(function (r) { return r.max; }));
    var big = rows.slice().sort(function (a, b) { return b.spread - a.spread; })[0], tmin = Math.min.apply(null, totals), tmax = Math.max.apply(null, totals), pk = -1;
    s.cols.forEach(function (col, k) { if (col.pick) pk = k; });
    var facts = { totals: s.cols.map(function (col, k) { return { name: col.name, total: totals[k], over: s.limit != null ? totals[k] - s.limit : null }; }), big: big,
      low: { name: s.cols[totals.indexOf(tmin)].name, total: tmin }, high: { name: s.cols[totals.indexOf(tmax)].name, total: tmax }, gap: tmax - tmin, gapPct: Math.round((tmax - tmin) / tmin * 1000) / 10,
      pick: pk >= 0 ? { name: s.cols[pk].name, total: totals[pk], rowsCheapest: rows.filter(function (r) { return r.values[pk] === r.min; }).length } : null, rows: rows.length, vs: null };
    // 建议的那一家和总价最低的另一家逐项比:哪几项省了、哪几项多花了。拆账图要说的就是这个
    if (pk >= 0 && nc > 1) {
      var ok = -1; s.cols.forEach(function (_, k) { if (k !== pk && (ok < 0 || totals[k] < totals[ok])) ok = k; });
      var dd = rows.map(function (r) { return { name: r.name, diff: r.values[ok] - r.values[pk] }; }), sv = dd.filter(function (x) { return x.diff > 0; }), ex = dd.filter(function (x) { return x.diff < 0; });
      facts.vs = { other: s.cols[ok].name, save: sum(sv, function (x) { return x.diff; }), extra: -sum(ex, function (x) { return x.diff; }), nSave: sv.length, nExtra: ex.length,
        saveNames: sv.map(function (x) { return x.name; }), extraNames: ex.map(function (x) { return x.name; }),
        bigSave: sv.slice().sort(function (a, b) { return b.diff - a.diff; })[0] || null, bigExtra: ex.map(function (x) { return { name: x.name, diff: -x.diff }; }).sort(function (a, b) { return b.diff - a.diff; })[0] || null };
    }
    var h, y;
    if (!c.narrow) {
      var lw = 156, rw = 118, cw = (c.W - lw - rw) / nc, rh = 52, y0 = 40;
      h = y0 + rows.length * rh + (s.limit != null ? 84 : 60);
      s.cols.forEach(function (col, k) { var x = lw + cw * k; if (col.pick) c.r(x - 14, 0, cw - 6, h, 'fbt', { r: 10 }); c.t(x, 24, col.name, { size: c.fs + 3, cls: 'w7' + (col.pick ? ' tb' : '') }); });
      c.t(c.W, 24, '最高比最低多', { size: c.fs2, cls: 't3', a: 'end' });
      rows.forEach(function (r, i) {
        y = y0 + i * rh; c.l(0, y, c.W, y, 'sr', 1);
        c.t(0, y + 31, r.name, { size: c.fs + 1, cls: 'w5' });
        r.values.forEach(function (v, k) {
          var x = lw + cw * k, isMin = v === r.min;
          c.num(x, y + 23, v, { size: c.fs + 2, cls: isMin ? 'w7' : 't2' });
          c.r(x, y + 31, Math.max(3, (cw - 40) * v / gmax), 8 * c.wt, s.cols[k].pick ? 'fb' : isMin ? 'fk' : 'fm', { r: 2, pt: 1 });
        });
        var hot = r === big && r.spread > 0;
        c.num(c.W, y + (hot ? 33 : 31), r.spread, { size: hot ? c.fs + 9 : c.fs + 1, cls: hot ? 'w9 tc tight' : 't2', a: 'end' });
      });
      y = y0 + rows.length * rh; c.l(0, y, c.W, y, 'sk', 2);
      c.t(0, y + 36, '合计', { size: c.fs + 2, cls: 'w7' });
      totals.forEach(function (t, k) {
        var x = lw + cw * k;
        c.num(x, y + 40, t, { size: c.fs + 13, cls: 'w9 tight' + (s.cols[k].pick ? ' tb' : '') });
        if (s.limit != null) { var ov = t - s.limit; c.num(x, y + 63, ov, { pre: ov > 0 ? '超上限 ' : '低于上限 ', abs: 1, size: c.fs, cls: ov > 0 ? 'tc w7' : 't2 w5' }); }
      });
      c.num(c.W, y + 38, tmax - tmin, { size: c.fs + 5, cls: 'w7', a: 'end' });
    } else {
      var cw2 = c.W / nc, rh2 = 72, y1 = 34;
      h = y1 + rows.length * rh2 + (s.limit != null ? 70 : 50);
      s.cols.forEach(function (col, k) { var x = cw2 * k; if (col.pick) c.r(x - 6, 0, cw2 - 4, h, 'fbt', { r: 8 }); c.t(x, 20, col.name, { size: c.fs + 1, cls: 'w7' + (col.pick ? ' tb' : '') }); });
      rows.forEach(function (r, i) {
        y = y1 + i * rh2; c.l(0, y, c.W, y, 'sr', 1);
        var hot = r === big && r.spread > 0;
        c.t(0, y + 24, r.name, { size: c.fs, cls: 'w7' });
        c.t(c.W, y + 24, ['差 ', [c.fmt(r.spread), hot ? 'w9 tc' : 'w5']], { size: c.fs2, cls: hot ? 'tc' : 't3', a: 'end' });
        r.values.forEach(function (v, k) {
          var x = cw2 * k, isMin = v === r.min;
          c.num(x, y + 47, v, { size: c.fs + 1, cls: isMin ? 'w7' : 't2' });
          c.r(x, y + 54, Math.max(3, (cw2 - 18) * v / gmax), 6 * c.wt, s.cols[k].pick ? 'fb' : isMin ? 'fk' : 'fm', { r: 2, pt: 1 });
        });
      });
      y = y1 + rows.length * rh2; c.l(0, y, c.W, y, 'sk', 2);
      totals.forEach(function (t, k) {
        var x = cw2 * k;
        c.num(x, y + 30, t, { size: c.fs + 6, cls: 'w9 tight' + (s.cols[k].pick ? ' tb' : '') });
        if (s.limit != null) { var ov = t - s.limit; c.num(x, y + 50, ov, { pre: ov > 0 ? '超 ' : '余 ', abs: 1, size: c.fs2, cls: ov > 0 ? 'tc w7' : 't2' }); }
      });
    }
    return { h: h, facts: facts, pts: rows.length * nc };
  });

  // ── hardness:一个总数里,多少写在纸上,多少只是嘴上说的或者我们猜的 ──
  // spec: { unit, items:[{name, value, grade, note?}] }  grade: doc ours self relay infer open
  R.def('hardness', { zh: '这笔账有多硬', en: 'How firm the number is', cat: 'money',
    fields: {
      unit: { t: 'str', d: '单位,只写进说明,图上不印' },
      items: { t: 'arr', req: true, min: 1, d: '总数拆成的每一项', of: { t: 'obj', d: '一项', f: {
        name: { t: 'str', req: true, d: '项目名' }, value: { t: 'num', req: true, d: '这一项的数' }, grade: F.grade('这一项的数有什么依据'), note: { t: 'str', d: '条后面一行小字(只在宽图)' } } } },
      hardLabel: { t: 'str', d: '分界线左边(有原件或我们看过的那几项)叫什么,后面自动接百分比;报价单可以写「能直接拿去签」', def: '有原件或我们看过' },
      softLabel: { t: 'str', d: '分界线右边(口头、转述、推断、没核实)叫什么;报价单可以写「下单前要换成书面」', def: '还要落实' }
    },
    eg: { id: 'firm', title: '{=f.total} 元里有原件的占 {=f.hardPct}%', spec: { type: 'hardness', unit: '元 / 台', items: [{ name: '电芯', value: 1180, grade: 'self' }, { name: '外壳', value: 260, grade: 'doc' }, { name: '包装', value: 90, grade: 'infer' }] } }
  }, function (s, c) {
    var items = s.items.slice().sort(function (a, b) { return ORDER.indexOf(a.grade) - ORDER.indexOf(b.grade) || b.value - a.value; });
    var total = sum(items, function (i) { return i.value; }), groups = ORDER.map(function (g) { var l = items.filter(function (i) { return i.grade === g; }); return { g: g, items: l, sum: sum(l, function (i) { return i.value; }) }; }).filter(function (g) { return g.items.length; });
    var hard = sum(groups.filter(function (g) { return G[g.g].hard; }), function (g) { return g.sum; }), softItems = items.filter(function (i) { return !G[i.grade].hard; });
    var facts = { total: total, hard: hard, soft: total - hard, hardPct: Math.round(hard / total * 100), softPct: 100 - Math.round(hard / total * 100), nHard: items.length - softItems.length, nSoft: softItems.length,
      softTop: softItems.slice().sort(function (a, b) { return b.value - a.value; })[0] || null, n: items.length };
    var bh = (c.narrow ? 30 : 38) * c.wt, by = c.narrow ? 6 : 8, x = 0, gap = 3, usable = c.W - gap * (groups.length - 1), hx1 = 0;
    groups.forEach(function (g) {
      var w = Math.max(10, usable * g.sum / total);
      gradeBar(c, x, by, w, bh, g.g, { pt: 1 });
      if (w > (c.narrow ? 52 : 76)) {
        c.t(x, by + bh + 20, G[g.g].zh, { size: c.fs2, cls: 'w7' + (G[g.g].hard ? '' : ' tc') });
        c.num(x, by + bh + 47, g.sum, { size: c.fs + (c.narrow ? 4 : 7), cls: 'w9 tight' + (G[g.g].hard ? '' : ' tc') });
      }
      x += w + gap; if (G[g.g].hard) hx1 = x - gap;
    });
    var y = by + bh + 69;
    if (hx1 > 0 && hx1 < c.W - 4) {
      c.l(0, y, hx1, y, 'sk', 2); c.l(hx1 + gap, y, c.W, y, 'sc', 2);
      var a = (s.hardLabel || '有原件或我们看过') + ' ' + facts.hardPct + '%', b = (s.softLabel || '还要落实') + ' ' + facts.softPct + '%';
      if (c.narrow) { c.t(0, y + 20, a, { size: c.fs2, cls: 'w7' }); c.t(c.W, y + 20, b, { size: c.fs2, cls: 'w7 tc', a: 'end' }); }
      else { var fitsB = hx1 + gap + c.tw(b, c.fs, true) <= c.W; c.t(0, y + 22, a, { size: c.fs, cls: 'w7' }); c.t(fitsB ? hx1 + gap : c.W, y + 22, b, { size: c.fs, cls: 'w7 tc', a: fitsB ? 'start' : 'end' }); }
      y += c.narrow ? 40 : 46;
    }
    var rh = c.narrow ? 50 : 40, vmax = Math.max.apply(null, items.map(function (i) { return i.value; })), nameW = c.narrow ? 0 : 190, gradeW = c.narrow ? 0 : 96, valW = 78;
    items.forEach(function (i, k) {
      var yy = y + k * rh, soft = !G[i.grade].hard;
      c.l(0, yy, c.W, yy, 'sr', 1);
      c.grade(6, yy + (c.narrow ? 19 : 20), i.grade, 5.5);
      c.t(20, yy + (c.narrow ? 24 : 25), i.name, { size: c.fs + 1, cls: 'w5' });
      if (c.narrow) {
        c.t(20 + c.tw(i.name, c.fs + 1, true) + 10, yy + 24, G[i.grade].zh, { size: c.fs2, cls: soft ? 'tc' : 't3' });
        c.num(c.W, yy + 24, i.value, { size: c.fs + 2, cls: 'w7' + (soft ? ' tc' : ''), a: 'end' });
        gradeBar(c, 20, yy + 33, Math.max(8, (c.W - 20) * i.value / vmax), 7 * c.wt, i.grade, { pt: 1 });
      } else {
        c.t(nameW, yy + 25, G[i.grade].zh, { size: c.fs2, cls: soft ? 'tc w5' : 't3' });
        var bx = nameW + gradeW, bw = c.W - bx - valW - (i.note ? 0 : 0);
        gradeBar(c, bx, yy + 20 - 5 * c.wt, Math.max(8, bw * i.value / vmax), 10 * c.wt, i.grade, { pt: 1 });
        if (i.note) c.t(bx + Math.max(8, bw * i.value / vmax) + 10, yy + 25, i.note, { size: c.fs2, cls: 't3' });
        c.num(c.W, yy + 26, i.value, { size: c.fs + 2, cls: 'w7' + (soft ? ' tc' : ''), a: 'end' });
      }
    });
    return { h: y + items.length * rh + 2, facts: facts, pts: groups.length + items.length, grades: items.map(function (i) { return i.grade; }) };
  });

  // ── budget:从售价一刀一刀切到「每台最多能花多少」,再把报价摆在它下面 ──
  // spec: { unit, price:{label,value}, cuts:[{name,value}], limitLabel?, quote:{name,value} }
  R.def('budget', { zh: '从售价倒推能花多少', en: 'What the price allows', cat: 'money',
    fields: {
      unit: { t: 'str', d: '单位,只写进说明,图上不印' },
      price: { t: 'obj', req: true, d: '起点(售价)', f: { label: { t: 'str', req: true, d: '叫什么' }, value: { t: 'num', req: true, d: '数' } } },
      cuts: { t: 'arr', req: true, min: 1, d: '一刀一刀切走的钱,从左到右', of: { t: 'obj', d: '一刀', f: { name: { t: 'str', req: true, d: '切的是什么' }, value: { t: 'num', req: true, d: '切走多少' } } } },
      limitLabel: { t: 'str', d: '切完剩下那一段叫什么', def: '成本上限' },
      quote: { t: 'obj', req: true, d: '摆在下面比的报价', f: { name: { t: 'str', req: true, d: '叫什么' }, value: { t: 'num', req: true, d: '数' } } }
    },
    eg: { id: 'cap', title: '每台最多能花 {=f.limit} 元', spec: { type: 'budget', unit: '元 / 台', price: { label: '零售价', value: 3500 }, cuts: [{ name: '渠道分成', value: 700 }, { name: '毛利', value: 300 }], quote: { name: '甲的报价', value: 2240 } } }
  }, function (s, c) {
    var price = s.price.value, cut = sum(s.cuts, function (x) { return x.value; }), lim = price - cut, q = s.quote.value, over = q - lim;
    var facts = { price: price, cut: cut, limit: lim, quote: q, over: over, overPct: Math.round(over / lim * 1000) / 10, n: s.cuts.length };
    var sc = c.W / price, bh = (c.narrow ? 30 : 40) * c.wt, y = c.narrow ? 46 : 34 + s.cuts.length * 18, xl = lim * sc, x = xl, h;
    c.t(0, y - 30, s.price.label, { size: c.fs2, cls: 't3' }); c.num(0, y - 10, price, { size: c.fs + 3, cls: 'w9 tight' });
    c.r(0, y, xl - 2, bh, 'fk', { r: 3, pt: 1 });
    c.t(10, y + bh / 2 + (c.fs + 1) * .36, (s.limitLabel || '成本上限') + ' ' + c.fmt(lim), { size: c.fs + 1, cls: 'w7 tp' });
    s.cuts.forEach(function (k, i) {
      var w = k.value * sc;
      c.r(x + 1, y, w - 3, bh, 'fm', { r: 3, pt: 1 });
      // 每一刀的名字排成台阶:最右边的一刀最高,字一律排在自己引线的左边。这样往上走的引线只穿过更右边那几刀的
      // 台阶,而那几层的字都在各自引线左边、比这条线更靠右的地方结束 —— 不会压到。以前最左边的最高、放不下就翻到
      // 左边,三刀挤在右上角,「售后预留 5% 175」排在引线左边,另外两个在右边(评审 F-S10)
      if (!c.narrow) { var ly = y - 10 - i * 18, lab = k.name + ' ' + c.fmt(k.value), lw0 = c.tw(lab, c.fs2, true), left = x - 6 - lw0 >= 0; c.l(x + 1.5, ly - 10, x + 1.5, y, 'sm', 1); c.t(left ? x - 4 : x + 7, ly, lab, { size: c.fs2, cls: 't2', a: left ? 'end' : 'start' }); }
      x += w;
    });
    var y2 = y + bh + (c.narrow ? 30 : 34);
    c.l(xl - 1, y - 6, xl - 1, y2 + bh + 8, 'sk', 2, { dash: '0' });
    c.r(0, y2, Math.min(q, lim) * sc - 2, bh, 'fbt', { r: 3, pt: 1 });
    c.r(.75, y2 + .75, Math.min(q, lim) * sc - 3.5, bh - 1.5, 'fn sb', { r: 2.5, sw: 1.5 });
    c.t(10, y2 + bh / 2 + (c.fs + 1) * .36, s.quote.name + ' ' + c.fmt(q), { size: c.fs + 1, cls: 'w7 tb' });
    if (over > 0) {
      var ow = Math.max(6, over * sc);
      c.r(xl + 1, y2, ow, bh, 'fc', { r: 3, pt: 1 });
      c.num(xl + ow + 9, y2 + bh / 2 + (c.fs + 7) * .36, over, { pre: '+', size: c.fs + 7, cls: 'w9 tc tight' });
    }
    h = y2 + bh + 10;
    if (c.narrow) { s.cuts.forEach(function (k, i) { c.r(0, h + 6 + i * 22, 10, 10, 'fm', { r: 2 }); c.t(18, h + 16 + i * 22, k.name, { size: c.fs2, cls: 't2' }); c.num(c.W, h + 16 + i * 22, k.value, { size: c.fs2, cls: 'w7', a: 'end' }); }); h += 10 + s.cuts.length * 22; }
    var eq = c.fmt(price) + s.cuts.map(function (k) { return ' − ' + c.fmt(k.value); }).join('') + ' = ' + c.fmt(lim);
    c.t(0, h + 18, '算法:' + eq, { size: c.fs2, cls: 't3 mono' });
    return { h: h + 26, facts: facts, pts: 3 + s.cuts.length };
  });

  // ── sensitivity:每一项可能落在哪一段。哪一条够得着那条线,结论就可能翻 ──
  // spec: { unit, base:{label,value}, flip:{label,value}, items:[{name, low, high, grade?} 或 {name, down, up, grade?}] }
  R.def('sensitivity', { zh: '哪个数一动结论就翻', en: 'Which number flips it', cat: 'money',
    fields: {
      unit: { t: 'str', d: '单位,只写进说明,图上不印' },
      base: { t: 'obj', req: true, d: '现在的数(实线)', f: { label: { t: 'str', req: true, d: '叫什么' }, value: { t: 'num', req: true, d: '数' } } },
      flip: { t: 'obj', req: true, d: '碰到就翻的那条线(虚线)', f: { label: { t: 'str', req: true, d: '叫什么' }, value: { t: 'num', req: true, d: '数' } } },
      items: { t: 'arr', req: true, min: 1, d: '会变的每一项;范围写 low + high,或写 down / up(相对现在的数往下、往上各多少)', of: { t: 'obj', d: '一项', f: {
        name: { t: 'str', req: true, d: '会变的是什么' }, low: { t: 'num', d: '最低落到多少' }, high: { t: 'num', d: '最高到多少' },
        down: { t: 'num', d: '比现在的数最多低多少', def: 0 }, up: { t: 'num', d: '比现在的数最多高多少', def: 0 }, grade: F.grade('这个范围有什么依据', false), note: { t: 'str', d: '备注(不印)' } } } }
    },
    rules: ['每一项要么写 low + high,要么写 down / up(至少一个)'],
    check: function (s, bad) { s.items.forEach(function (i, k) { if ((i.low == null) !== (i.high == null)) bad('items[' + k + ']', 'low 和 high 要一起写'); if (i.low == null && i.down == null && i.up == null) bad('items[' + k + ']', '要写 low + high,或者 down / up'); }); },
    eg: { id: 'swing', title: '只有{=f.flippers[0]}够得着那条线', spec: { type: 'sensitivity', unit: '元 / 台', base: { label: '现在', value: 2240 }, flip: { label: '对手的价', value: 2350 }, items: [{ name: '电芯价', down: 40, up: 160, grade: 'self' }, { name: '返工', up: 60, grade: 'infer' }] } }
  }, function (s, c) {
    var base = s.base.value, flip = s.flip.value;
    // 每一项可以直接给 low / high,也可以给 down / up(相对现在这个数往下、往上各多少)
    var items = s.items.map(function (i) { return { name: i.name, grade: i.grade, note: i.note, low: i.low != null ? i.low : base - (i.down || 0), high: i.high != null ? i.high : base + (i.up || 0) }; }).sort(function (a, b) { return (b.high - b.low) - (a.high - a.low); });
    var lo = Math.min.apply(null, items.map(function (i) { return i.low; }).concat([base])), hi = Math.max.apply(null, items.map(function (i) { return i.high; }).concat([flip]));
    var flippers = items.filter(function (i) { return i.high >= flip; });
    var facts = { base: base, flip: flip, room: flip - base, n: items.length, widest: items[0], flippers: flippers.map(function (i) { return i.name; }), nFlip: flippers.length };
    var lw = c.narrow ? 0 : 168, padR = 46, x0 = lw + 44, x1 = c.W - padR, sc = (x1 - x0) / (hi - lo), X = function (v) { return x0 + (v - lo) * sc; };
    var top = 52, rh = c.narrow ? 58 : 46, h = top + items.length * rh + 6, bh = 16 * c.wt;
    if (c.narrow) {
      // 窄图上两条线挨得近,名字并排放不下:改成上面两行说明
      top = 58; h = top + items.length * rh + 6;
      c.l(1, 4, 1, 18, 'sk', 2); c.t(9, 16, [s.base.label + ' ', [c.fmt(base), 'w9']], { size: c.fs2, cls: 't2', v: base });
      c.l(1, 26, 1, 40, 'sc', 2, { dash: '4 3' }); c.t(9, 38, [s.flip.label + ' ', [c.fmt(flip), 'w9']], { size: c.fs2, cls: 'tc w7', v: flip });
    } else {
      c.t(X(base), 16, s.base.label, { size: c.fs2, cls: 't2', a: 'middle' }); c.num(X(base), 36, base, { size: c.fs + 2, cls: 'w9', a: 'middle' });
      c.t(X(flip), 16, s.flip.label, { size: c.fs2, cls: 'tc w7', a: 'end' }); c.num(X(flip), 36, flip, { size: c.fs + 2, cls: 'w9 tc', a: 'end' });
    }
    items.forEach(function (i, k) {
      var y = top + k * rh, cy = y + (c.narrow ? 36 : 23), hot = i.high >= flip;
      c.l(0, y, c.W, y, 'sr', 1);
      if (c.narrow) { if (i.grade) c.grade(6, y + 15, i.grade, 5); c.t(i.grade ? 18 : 0, y + 20, i.name, { size: c.fs, cls: 'w7' + (hot ? ' tc' : '') }); }
      else { if (i.grade) c.grade(6, cy - 1, i.grade, 5.5); c.t(i.grade ? 20 : 0, cy + 4, i.name, { size: c.fs + 1, cls: hot ? 'w7 tc' : 'w5' }); }
      c.r(X(i.low), cy - bh / 2, Math.max(3, X(Math.min(i.high, flip)) - X(i.low)), bh, 'fm', { r: 3, pt: 1 });
      if (hot) c.r(X(flip), cy - bh / 2, Math.max(4, X(i.high) - X(flip)), bh, 'fc', { r: 3 });
      c.num(X(i.low) - 6, cy + 4.5, i.low, { size: c.fs2, cls: 't3', a: 'end' });
      c.num(X(i.high) + 6, cy + 4.5, i.high, { size: c.fs2, cls: hot ? 'w7 tc' : 't3' });
    });
    if (c.narrow) {
      // 窄图的名字在条的上一行,通长的竖线会从名字中间穿过去:只画在每一行放条的那一段
      items.forEach(function (i, k) {
        var y = top + k * rh;
        c.l(X(base), y + 26, X(base), y + rh, 'sk', 2);
        c.l(X(flip), y + 26, X(flip), y + rh, 'sc', 2, { dash: '5 4' });
      });
    } else {
      c.l(X(base), top - 10, X(base), h, 'sk', 2);
      c.l(X(flip), top - 10, X(flip), h, 'sc', 2, { dash: '5 4' });
    }
    return { h: h, facts: facts, pts: items.length, grades: items.filter(function (i) { return i.grade; }).map(function (i) { return i.grade; }) };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
