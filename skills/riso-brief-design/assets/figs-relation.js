/* riso-brief-design · figs-relation.js — 关系:东西从谁到谁、哪样东西归谁。
 * 两种:flow 东西从谁到谁 · owners 哪样东西归谁
 */
(function (R) {
  'use strict';

  // ── flow:一列一层,箭头是「供给 / 交给」。蓝 = 我们,珊瑚框 = 对方,黄 = 还没定;只有一家可选的节点下面标出来 ──
  // spec: { cols:[{title?, nodes:[{id, name, sub?, side?:'ours'|'theirs'|'open', single?}]}], links:[{from, to, label?, weak?}] }
  R.def('flow', { zh: '东西从谁到谁', en: 'Who supplies whom', cat: 'relation' }, function (s, c) {
    var byId = {}, inDeg = {}, outDeg = {}, nN = 0;
    s.cols.forEach(function (col, ci) { col.nodes.forEach(function (nd, ni) { byId[nd.id] = { nd: nd, ci: ci, ni: ni }; inDeg[nd.id] = 0; outDeg[nd.id] = 0; nN++; }); });
    s.links.forEach(function (l) { if (!byId[l.from] || !byId[l.to]) throw new Error('flow 的连线 ' + l.from + ' → ' + l.to + ' 指向了不存在的节点'); outDeg[l.from]++; inDeg[l.to]++; });
    var ids = Object.keys(byId), hub = ids.slice().sort(function (a, b) { return inDeg[b] - inDeg[a]; })[0], singles = ids.filter(function (id) { return byId[id].nd.single; });
    var facts = { nodes: nN, links: s.links.length, hub: { name: byId[hub].nd.name, in: inDeg[hub] }, singles: singles.map(function (id) { return byId[id].nd.name; }), nSingle: singles.length,
      weak: s.links.filter(function (l) { return l.weak; }).length, open: ids.filter(function (id) { return byId[id].nd.side === 'open'; }).map(function (id) { return byId[id].nd.name; }) };
    var nc = s.cols.length, maxN = Math.max.apply(null, s.cols.map(function (col) { return col.nodes.length; })), h;
    function box(x, y, w, hh, nd) {
      // 淡色底上的小字提一档(t2):t3 在深色珊瑚淡底上只有 3.99:1
      var cls = nd.side === 'ours' ? 'tob' : '', sub = nd.side === 'ours' ? 'tob' : nd.side === 'theirs' ? 't2' : 't3';
      if (nd.side === 'ours') c.r(x, y, w, hh, 'fb', { r: 6, pt: 1 });
      else if (nd.side === 'theirs') { c.r(x, y, w, hh, 'fct', { r: 6, pt: 1 }); c.r(x + .75, y + .75, w - 1.5, hh - 1.5, 'fn sc', { r: 5.25, sw: 1.5 }); }
      else if (nd.side === 'open') { c.r(x, y, w, hh, 'fy', { r: 6, pt: 1 }); c.r(x + .5, y + .5, w - 1, hh - 1, 'fn sk', { r: 5.5, sw: 1 }); cls = 'toy'; sub = 'toy'; }
      else c.r(x + .75, y + .75, w - 1.5, hh - 1.5, 'fcard sk', { r: 5.25, sw: 1.5, pt: 1 });
      var ls = c.wrap(nd.name, c.narrow ? 12.5 : c.fs + 1, w - 16, true), ty = y + (nd.sub ? (c.narrow ? 19 : 22) : hh / 2 + 5 - (ls.length - 1) * 8);
      c.tl(x + w / 2, ty, ls.slice(0, 2), { size: c.narrow ? 12.5 : c.fs + 1, cls: 'w7 ' + cls, a: 'middle', lh: 16 });
      if (nd.sub) c.t(x + w / 2, ty + ls.slice(0, 2).length * 16 + 1, nd.sub, { size: 11.5, cls: sub, a: 'middle' });
      if (nd.single) c.tag(x + w / 2, y + hh + 19, '只有这一家', 'fc', 'toc', { a: 'middle', size: 11 });
    }
    var pos = {};
    if (!c.narrow) {
      var bw = Math.min(176, c.W / nc - 64), bh = 54, vg = 46, top = 34, colW = (c.W - bw) / (nc - 1 || 1), totalH = maxN * bh + (maxN - 1) * vg;
      s.cols.forEach(function (col, ci) {
        var x = nc === 1 ? (c.W - bw) / 2 : ci * colW, n = col.nodes.length, y0 = top + (totalH - (n * bh + (n - 1) * vg)) / 2;
        if (col.title) c.t(x + bw / 2, 16, col.title, { size: 12, cls: 't3 w7', a: 'middle' });
        col.nodes.forEach(function (nd, ni) { pos[nd.id] = { x: x, y: y0 + ni * (bh + vg), w: bw, h: bh }; });
      });
      s.links.forEach(function (l) {
        var a = pos[l.from], b = pos[l.to], x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x - 9, y2 = b.y + b.h / 2, mx = (x1 + x2) / 2, cls = l.weak ? 'sc' : 'sk';
        c.pa('M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2, 'fn ' + cls, { sw: 1.75, dash: l.weak ? '5 4' : null });
        c.pa('M' + (x2 + 9) + ' ' + y2 + 'l-10 -5v10Z', l.weak ? 'fc' : 'fk');
        if (l.label) { var tw = c.tw(l.label, 12, true) + 10, ly = (y1 + y2) / 2; c.r(mx - tw / 2, ly - 11, tw, 20, 'fcard', { r: 3 }); c.t(mx, ly + 4, l.label, { size: 12, cls: l.weak ? 'w7 tc' : 't2', a: 'middle' }); }
      });
      s.cols.forEach(function (col) { col.nodes.forEach(function (nd) { var p = pos[nd.id]; box(p.x, p.y, p.w, p.h, nd); }); });
      h = top + totalH + (singles.length ? 30 : 8);
    } else {
      var bh2 = 50, vg2 = 58, y = 4;
      s.cols.forEach(function (col) {
        var n = col.nodes.length, g = 10, w = Math.min(190, (c.W - g * (n - 1)) / n), x0 = (c.W - (n * w + (n - 1) * g)) / 2;
        if (col.title) { c.t(0, y + 12, col.title, { size: 12, cls: 't3 w7' }); y += 22; }
        col.nodes.forEach(function (nd, ni) { pos[nd.id] = { x: x0 + ni * (w + g), y: y, w: w, h: bh2 }; });
        y += bh2 + vg2;
      });
      s.links.forEach(function (l) {
        var a = pos[l.from], b = pos[l.to], x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y - 8, my = (y1 + y2) / 2, cls = l.weak ? 'sc' : 'sk';
        c.pa('M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + y2, 'fn ' + cls, { sw: 1.75, dash: l.weak ? '5 4' : null });
        c.pa('M' + x2 + ' ' + (y2 + 8) + 'l-5 -9h10Z', l.weak ? 'fc' : 'fk');
        if (l.label) { var tw = c.tw(l.label, 11.5, true) + 8, lx = (x1 + x2) / 2; c.r(lx - tw / 2, my - 4, tw, 18, 'fcard', { r: 3 }); c.t(lx, my + 9, l.label, { size: 11.5, cls: l.weak ? 'w7 tc' : 't2', a: 'middle' }); }
      });
      s.cols.forEach(function (col) { col.nodes.forEach(function (nd) { var p = pos[nd.id]; box(p.x, p.y, p.w, p.h, nd); }); });
      h = y - vg2 + (singles.length ? 28 : 6);
    }
    return { h: h, facts: facts, pts: nN };
  });

  // ── owners:三栏 —— 归我们 / 没说定 / 归对方。换一家厂的时候,左边一栏带得走,右边一栏带不走,中间一栏现在就要问 ──
  // spec: { ours?:'我们', theirs:'对方的名字', items:[{name, owner:'ours'|'theirs'|'shared'|'open', note?}] }
  R.def('owners', { zh: '哪样东西归谁', en: 'Who owns what', cat: 'relation' }, function (s, c) {
    var it = s.items, by = function (o) { return it.filter(function (i) { return i.owner === o; }); };
    var facts = { n: it.length, nOurs: by('ours').length, nTheirs: by('theirs').length, nOpen: by('open').length, nShared: by('shared').length, openNames: by('open').map(function (i) { return i.name; }), theirsNames: by('theirs').map(function (i) { return i.name; }), oursNames: by('ours').map(function (i) { return i.name; }) };
    var lw = c.narrow ? 0 : 250, zw = (c.W - lw) / 3, top = c.narrow ? 62 : 70, rh = c.narrow ? 76 : 50, h = top + it.length * rh, ph = 26;
    var Z = [['归' + (s.ours || '我们'), facts.nOurs, 'tb'], ['没说定', facts.nOpen, ''], ['归' + (s.theirs || '对方'), facts.nTheirs, 'tc']];
    c.r(lw + zw + 4, 0, zw - 8, h, 'fyt', { r: 8 });
    Z.forEach(function (z, k) { var x = lw + zw * k + zw / 2; c.t(x, c.narrow ? 24 : 30, String(z[1]), { size: c.fs + (c.narrow ? 9 : 15), cls: 'w9 tight ' + z[2], a: 'middle', v: z[1] }); c.t(x, c.narrow ? 46 : 54, z[0], { size: c.narrow ? 12 : c.fs, cls: 'w7 ' + z[2], a: 'middle' }); });
    it.forEach(function (i, k) {
      var y = top + k * rh, cy = y + (c.narrow ? 52 : rh / 2);
      c.l(0, y, lw + zw - 4, y, 'sr', 1); c.l(lw + 2 * zw + 4, y, c.W, y, 'sr', 1);
      if (c.narrow) { c.t(0, y + 22, i.name, { size: c.fs + 1, cls: 'w7' }); if (i.note) c.t(c.tw(i.name, c.fs + 1, true) + 10, y + 22, i.note, { size: 12, cls: 't3' }); }
      else { c.t(0, cy + (i.note ? -3 : 5), i.name, { size: c.fs + 1, cls: 'w7' }); if (i.note) c.t(0, cy + 16, i.note, { size: 12, cls: 't3' }); }
      var pw = Math.min(zw - 24, 120), xo = lw + zw / 2 - pw / 2;
      if (i.owner === 'ours') c.r(xo, cy - ph / 2, pw, ph, 'fb', { r: 13, pt: 1 });
      else if (i.owner === 'theirs') { var xt = xo + 2 * zw; c.r(xt, cy - ph / 2, pw, ph, 'fct', { r: 13, pt: 1 }); c.r(xt + .75, cy - ph / 2 + .75, pw - 1.5, ph - 1.5, 'fn sc', { r: 12.25, sw: 1.5 }); }
      else if (i.owner === 'open') { var xm = xo + zw; c.r(xm, cy - ph / 2, pw, ph, 'fy', { r: 13, pt: 1 }); c.r(xm + .5, cy - ph / 2 + .5, pw - 1, ph - 1, 'fn sk', { r: 12.5, sw: 1 }); c.t(xm + pw / 2, cy + 4.5, '?', { size: 13, cls: 'w9 toy', a: 'middle' }); }
      else { c.r(xo, cy - ph / 2, 2 * zw + pw, ph, 'fv', { r: 13, pt: 1 }); c.t(lw + 1.5 * zw, cy + 4.5, '两边各有一份', { size: 12, cls: 'w7 tov', a: 'middle' }); }
    });
    c.l(0, h, lw + zw - 4, h, 'sr', 1); c.l(lw + 2 * zw + 4, h, c.W, h, 'sr', 1);
    return { h: h + 2, facts: facts, pts: it.length };
  });
})(typeof module === 'object' && module.exports ? require('./riso.js') : self.Riso);
