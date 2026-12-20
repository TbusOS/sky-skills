/* overprint-design · plate.js — 套印图法:把一份数据画成干净的矢量图。
 *
 * 浏览器里是 window.Plate,Node 里 require()。没有随机数:同一份数据永远出同一张图。
 *
 *   var fig = Plate.chart({ type: 'stack', rows: [...], parts: [...] });   // → { w, h, body, minFont, facts }
 *   var svg = Plate.svg(fig, { id: 'f1', label: '…' });                    // → <svg class="op-svg">…</svg>
 *   Plate.mark('consensus')                                                // → 页面里用的小标记(HTML)
 *
 * 三条规矩(SKILL.md §1):
 *   1 颜色不进属性。每样东西带 class(.fa 靛 / .fb 朱 / .fab 叠印 / .fk 墨),由 overprint.css 映射到变量。
 *   2 深浅靠网,不靠加颜色:一种墨分实地、密网、平网、空框几档(ink 名:a a2 a3 · b bi b2 b3 · ab ab3 · k k2 k3 · n)。
 *   3 图里的数都由这里算:合计、差额、占比、排序。facts 把算出的数交回去,图注引用它,不手写。
 * 每张图分四版:k(线和框)→ a(靛)→ b(朱)→ t(字),页面加 .op-play 时按这个顺序印上去。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Plate = factory();
})(this, function () {
  'use strict';

  // ── 小工具 ──
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function fmt(n, d) {
    if (n == null || isNaN(n)) return '–';
    var neg = n < 0, s = Math.abs(n).toFixed(d || 0), p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '−' : '') + p.join('.');
  }
  function signed(n, d) { return (n > 0 ? '+' : '') + fmt(n, d); }
  function maxOf(a) { return Math.max.apply(null, a); }
  function minOf(a) { return Math.min.apply(null, a); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  var WIDE = /[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]/;
  // 估字宽:汉字和全角标点一个字宽,其余约 0.56 个字宽(图里没法量字,只能估;估宽了无害)
  function tw(s, size) { var w = 0; s = String(s); for (var i = 0; i < s.length; i++) w += WIDE.test(s[i]) ? 1 : 0.56; return w * size; }
  function wrap(s, size, maxW) {
    s = String(s); var out = [], cur = '', w = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '\n') { out.push(cur); cur = ''; w = 0; continue; }
      var cw = (WIDE.test(ch) ? 1 : 0.56) * size;
      if (w + cw > maxW && cur) {
        // 英文单词和数字不从中间断;行首不放标点
        var m = /[A-Za-z0-9.,$%+\-−]+$/.exec(cur);
        if (/[,。、;:!?)」』,.;:)%]/.test(ch)) { cur += ch; w += cw; continue; }
        if (m && /[A-Za-z0-9.,%]/.test(ch) && m[0].length < cur.length) { out.push(cur.slice(0, m.index)); cur = m[0]; w = tw(cur, size); }
        else { out.push(cur); cur = ''; w = 0; }
      }
      cur += ch; w += cw;
    }
    if (cur) out.push(cur);
    return out.map(function (l) { return l.trim(); });
  }
  function niceMax(v) {
    if (v <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    var steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (m <= steps[i] + 1e-9) return steps[i] * p;
    return 10 * p;
  }
  function ticks(max, n) { var out = []; for (var i = 0; i <= n; i++) out.push(max * i / n); return out; }
  function day(s) { var p = String(s).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5; }
  function md(d) { var t = new Date(d * 864e5); return (t.getUTCMonth() + 1) + '-' + String(t.getUTCDate()).padStart(2, '0'); }

  // ── 墨 ──
  // 名字 → 哪一版、怎么填。on:压在上面的字露纸色;tint:平网,上面照常写墨字;都没有:上面不写字。
  var INK = {
    a: { pl: 'a', cls: 'fa', on: 1 }, a2: { pl: 'a', pat: 'ad', edge: 'sa' }, a3: { pl: 'a', cls: 'fat', edge: 'sa', tint: 1 },
    b: { pl: 'b', cls: 'fb' }, bi: { pl: 'b', cls: 'fbi', on: 1 }, b2: { pl: 'b', pat: 'bd', edge: 'sbi' }, b3: { pl: 'b', cls: 'fbt', edge: 'sbi', tint: 1 },
    ab: { pl: 'b', cls: 'fab', on: 1 }, ab3: { pl: 'b', cls: 'fabt', edge: 'sab', tint: 1 },
    k: { pl: 'k', cls: 'fk', on: 1 }, k2: { pl: 'k', pat: 'kh', edge: 'sk' }, k3: { pl: 'k', cls: 'fr', tint: 1 }, n: { pl: 'k', cls: 'fc', edge: 'sk', tint: 1 }
  };
  var CYCLE = ['a', 'a2', 'a3', 'k2', 'b3', 'b2', 'b', 'n'];
  var PATS = {
    ad: function (id) { return '<pattern id="' + id + '" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" class="fat"/><circle cx="2.5" cy="2.5" r="1.3" class="fa"/></pattern>'; },
    bd: function (id) { return '<pattern id="' + id + '" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" class="fbt"/><circle cx="2.5" cy="2.5" r="1.3" class="fb"/></pattern>'; },
    kh: function (id) { return '<pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="fc"/><rect width="1.4" height="6" class="fk2"/></pattern>'; }
  };
  var STROKE = { a: 'sa', b: 'sbi', ab: 'sab', k: 'sk', k2: 'sk2' }, TEXT = { a: 'ta', b: 'tb', ab: 'tab', k: '' }, FILL = { sk: 'fk', sa: 'fa', sb: 'fb', sbi: 'fbi', sab: 'fab', sk2: 'fk2', sr: 'fr' };
  function plOf(cls) { return /\b(sa|fa|fat)\b/.test(cls) ? 'a' : /\b(sb|sbi|sab|fb|fbi|fab|fbt|fabt)\b/.test(cls) ? 'b' : 'k'; }

  // ── 画布 ──
  function Canvas(w, h) {
    this.w = w; this.h = h; this.pl = { k: [], a: [], b: [], o: [], t: [] };
    this.pats = {}; this.minFont = 99; this.clips = []; this.nclip = 0;
  }
  Canvas.prototype.fillAttr = function (ink) {
    var I = INK[ink] || INK.k, cls = [], s = '';
    if (I.pat) { this.pats[I.pat] = 1; s = ' fill="url(#P-' + I.pat + ')"'; } else cls.push(I.cls);
    if (I.edge) cls.push(I.edge);
    return s + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + (I.edge ? ' stroke-width="1.2"' : '');
  };
  Canvas.prototype.rect = function (x, y, w, h, ink, o) {
    o = o || {}; if (w <= 0 || h <= 0) return this;
    var I = INK[ink] || INK.k;
    this.pl[o.pl || I.pl].push('<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + this.fillAttr(ink) + '/>');
    return this;
  };
  Canvas.prototype.circle = function (x, y, r, ink, o) {
    o = o || {}; var I = INK[ink] || INK.k;
    this.pl[o.pl || I.pl].push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"' + this.fillAttr(ink) + '/>');
    return this;
  };
  Canvas.prototype.poly = function (pts, ink, o) {
    o = o || {}; var I = INK[ink] || INK.k;
    this.pl[o.pl || I.pl].push('<path d="M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z"' + this.fillAttr(ink) + ' stroke-linejoin="round"/>');
    return this;
  };
  // 线:cls 是描边 class(sk sa sb sbi sab sk2 sr)
  Canvas.prototype.line = function (x1, y1, x2, y2, cls, o) {
    o = o || {}; cls = cls || 'sk';
    this.pl[o.pl || plOf(cls)].push('<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" class="' + cls + '" stroke-width="' + (o.sw || 1.5) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + (o.cap ? ' stroke-linecap="' + o.cap + '"' : '') + '/>');
    return this;
  };
  Canvas.prototype.path = function (d, cls, o) {
    o = o || {};
    this.pl[o.pl || plOf(cls)].push('<path d="' + d + '" class="' + cls + '"' + (o.sw != null ? ' stroke-width="' + o.sw + '"' : '') + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linejoin="round" stroke-linecap="' + (o.cap || 'butt') + '"/>');
    return this;
  };
  // 箭头:直线,或一次直角折线(via: 'h' 先横后竖 / 'v' 先竖后横 / 'mid' 中间折)
  Canvas.prototype.arrow = function (x1, y1, x2, y2, cls, o) {
    o = o || {}; cls = cls || 'sk';
    var pts = [[x1, y1]];
    if (o.via === 'h' && x1 !== x2 && y1 !== y2) pts.push([x2, y1]);
    else if (o.via === 'v' && x1 !== x2 && y1 !== y2) pts.push([x1, y2]);
    else if (o.via === 'mid' && y1 !== y2) { var mx = (x1 + x2) / 2; pts.push([mx, y1], [mx, y2]); }
    pts.push([x2, y2]);
    var a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hs = o.head || 8;
    pts[pts.length - 1] = [b[0] - Math.cos(ang) * hs * 0.9, b[1] - Math.sin(ang) * hs * 0.9];
    var pl = o.pl || plOf(cls);
    this.path('M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L'), cls + ' fn', { sw: o.sw || 1.6, dash: o.dash, pl: pl });
    var l = [b[0] - Math.cos(ang - 0.42) * hs * 1.25, b[1] - Math.sin(ang - 0.42) * hs * 1.25], r = [b[0] - Math.cos(ang + 0.42) * hs * 1.25, b[1] - Math.sin(ang + 0.42) * hs * 1.25];
    this.path('M' + r1(b[0]) + ' ' + r1(b[1]) + 'L' + r1(l[0]) + ' ' + r1(l[1]) + 'L' + r1(r[0]) + ' ' + r1(r[1]) + 'Z', FILL[cls] || 'fk', { pl: pl });
    return this;
  };
  // 字:o = { size, anchor, cls, num, pl, maxW, lh, mid(单行垂直居中), vmid(多行整体垂直居中) }。返回行数
  Canvas.prototype.text = function (x, y, s, o) {
    o = o || {}; var size = o.size || 14, lines = Array.isArray(s) ? s : o.maxW ? wrap(s, size, o.maxW) : [String(s)];
    if (size < this.minFont) this.minFont = size;
    var lh = o.lh || Math.round(size * 1.45), cls = ((o.num ? 'num ' : '') + (o.cls || '')).trim();
    var y0 = o.vmid ? y - (lines.length - 1) * lh / 2 : y;
    var out = '<text x="' + r1(x) + '" y="' + r1(y0) + '" font-size="' + size + '"' + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (o.vmid || o.mid ? ' dominant-baseline="central"' : '') + '>';
    if (o.halo) cls = (cls + ' halo').trim(), out = out.replace(/ class="[^"]*"/, '').replace(/>$/, ' class="' + cls + '">');
    if (lines.length === 1) out += esc(lines[0]);
    else out += lines.map(function (l, i) { return '<tspan x="' + r1(x) + '"' + (i ? ' dy="' + lh + '"' : '') + '>' + esc(l) + '</tspan>'; }).join('');
    if (o.halo && lines.length === 1) { var hw = tw(lines[0], size) + 8, hx = o.anchor === 'middle' ? x - hw / 2 : o.anchor === 'end' ? x - hw + 4 : x - 4; this.pl[o.pl || 't'].push('<rect x="' + r1(hx) + '" y="' + r1(y0 - size * 0.9) + '" width="' + r1(hw) + '" height="' + r1(size * 1.25) + '" class="fc"/>'); }
    this.pl[o.pl || 't'].push(out + '</text>');
    return lines.length;
  };
  Canvas.prototype.vtext = function (x, y, s, o) {
    o = o || {}; var size = o.size || 13; if (size < this.minFont) this.minFont = size;
    this.pl.t.push('<text transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(-90)" font-size="' + size + '"' + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '>' + esc(s) + '</text>');
  };
  Canvas.prototype.raw = function (pl, s) { this.pl[pl].push(s); return this; };
  Canvas.prototype.glyph = function (x, y, kind, scale, pl) {
    var g = GLYPH[kind]; if (!g) return 0; scale = scale || 1;
    this.pl[pl || 'o'].push('<g data-mark="' + kind + '" transform="translate(' + r1(x) + ' ' + r1(y) + ')' + (scale !== 1 ? ' scale(' + scale + ')' : '') + '">' + g.d + '</g>');
    return g.w * scale;
  };
  // 一个带字的框:返回 { x, y, w, h, cx, cy },给连线用
  Canvas.prototype.box = function (x, y, w, h, label, o) {
    o = o || {}; var ink = o.ink || 'n', I = INK[ink] || INK.n;
    this.rect(x, y, w, h, ink, { pl: o.pl });
    if (o.bar) this.rect(x, y, w, 4, o.bar);
    var size = o.size || 14, lines = wrap(label, size, w - 16), sub = o.sub ? wrap(o.sub, 12, w - 16) : [];
    var total = lines.length * size * 1.4 + (sub.length ? sub.length * 17 + 3 : 0), ty = y + h / 2 - total / 2 + size * 0.98 + (o.bar ? 2 : 0);
    this.text(x + w / 2, ty, lines, { size: size, anchor: 'middle', cls: I.on ? 'ton w7' : 'w7', lh: Math.round(size * 1.4) });
    if (sub.length) this.text(x + w / 2, ty + lines.length * size * 1.4 + 2, sub, { size: 12, anchor: 'middle', cls: I.on ? 'ton' : 't2', lh: 17 });
    return { x: x, y: y, w: w, h: h, cx: x + w / 2, cy: y + h / 2 };
  };
  Canvas.prototype.clip = function (d) { var id = 'P-c' + (this.nclip++); this.clips.push('<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>'); return id; };
  Canvas.prototype.done = function (facts) {
    var P = this.pl;
    return { w: this.w, h: Math.ceil(this.h), minFont: this.minFont === 99 ? 14 : this.minFont, pats: Object.keys(this.pats), clips: this.clips, facts: facts || {},
      body: '<g class="pl-k">' + P.k.join('') + '</g><g class="pl-a">' + P.a.join('') + '</g><g class="pl-b">' + P.b.join('') + '</g><g class="pl-t">' + P.o.join('') + P.t.join('') + '</g>' };
  };

  // ── 标记 ──
  // 形状说是哪一类:双圆 = 会上的话,方 = 来源,五格 = 数字有多硬,单圆 = 判断,三角 = 风险,菱 = 要求,尖角 = 假设,框 = 进度。
  // 实地、网点、空框、虚线说有多大把握;靛和朱说站哪边。全站只有这一套,页面和图里用的是同一份。
  function ticksGlyph(n) {
    var s = ''; for (var i = 0; i < 5; i++) s += '<rect x="' + r1(1 + i * 4.4) + '" y="' + (i < n ? 2 : 2.6) + '" width="3" height="' + (i < n ? 12 : 10.8) + '" class="' + (i < n ? 'fk' : 'fn sk2') + '"' + (i < n ? '' : ' stroke-width="1"') + '/>';
    return s;
  }
  var GLYPH = {
    consensus: { g: 'say', zh: '共识', en: 'agreed', tip: '双方当场确认', w: 16, d: '<circle cx="8" cy="8" r="6.2" class="fab"/>' },
    lean: { g: 'say', zh: '倾向', en: 'leaning', tip: '一方提了,对方没反对', w: 19, d: '<circle cx="6.5" cy="8" r="5.5" class="fa"/><circle cx="12.5" cy="8" r="5.5" class="fn sb" stroke-width="1.7"/>' },
    split: { g: 'say', zh: '分歧', en: 'split', tip: '两边说法不一样', w: 25, d: '<circle cx="6" cy="8" r="5.2" class="fa"/><circle cx="19" cy="8" r="5.2" class="fb"/>' },
    open: { g: 'say', zh: '待定', en: 'open', tip: '缺信息,定不了', w: 16, d: '<circle cx="8" cy="8" r="5.6" class="fn sk" stroke-width="1.6" stroke-dasharray="2.6 2.2"/>' },
    orig: { g: 'src', zh: '原文', en: 'on record', tip: '录音、文件里的原话或原数', w: 16, d: '<rect x="2" y="2" width="12" height="12" class="fk"/>' },
    self: { g: 'src', zh: '对方自述', en: 'their claim', tip: '对方自己说的,没有旁证', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sbi" stroke-width="1.6"/><circle cx="6" cy="6" r="1.4" class="fbi"/><circle cx="10" cy="6" r="1.4" class="fbi"/><circle cx="6" cy="10" r="1.4" class="fbi"/><circle cx="10" cy="10" r="1.4" class="fbi"/>' },
    third: { g: 'src', zh: '第三方记录', en: 'third-party record', tip: '登记、公示、年报这类别人留下的记录', w: 16, d: '<rect x="2" y="2" width="12" height="12" class="fk"/><rect x="5.6" y="5.6" width="4.8" height="4.8" class="fp"/>' },
    ours: { g: 'src', zh: '我方所见', en: 'seen by us', tip: '我们自己到场看到、量到的', w: 16, d: '<rect x="2" y="2" width="12" height="12" class="fa"/>' },
    relay: { g: 'src', zh: '转述', en: 'second-hand', tip: '别人转告的', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sk" stroke-width="1.6"/><path d="M3.5 9L9 3.5M7 12.5L12.5 7" class="sk fn" stroke-width="1.5"/>' },
    infer: { g: 'src', zh: '推断', en: 'inferred', tip: '整理时推出来的,不是谁说的', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sk" stroke-width="1.6" stroke-dasharray="2.6 2"/>' },
    advise: { g: 'src', zh: '整理者建议', en: 'editor’s advice', tip: '整理的人加的建议,不是决定', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sa" stroke-width="1.6" stroke-dasharray="2.6 2"/><path d="M8 5.2V10.8M5.2 8H10.8" class="sa fn" stroke-width="1.6"/>' },
    written: { g: 'num', zh: '书面报价', en: 'written quote', tip: '对方书面报的', w: 23, d: ticksGlyph(5) },
    oral: { g: 'num', zh: '口头报价', en: 'spoken quote', tip: '对方口头报的,没有书面', w: 23, d: ticksGlyph(4) },
    retail: { g: 'num', zh: '零售标价', en: 'retail price', tip: '公开标价,不是给我们的价', w: 23, d: ticksGlyph(3) },
    old: { g: 'num', zh: '旧估算', en: 'old estimate', tip: '以前估的,没更新', w: 23, d: ticksGlyph(2) },
    derived: { g: 'num', zh: '推算', en: 'derived', tip: '从别的数推出来的', w: 23, d: ticksGlyph(1) },
    fit: { g: 'verdict', zh: '偏合适', en: 'likely fits', w: 16, d: '<circle cx="8" cy="8" r="6.2" class="fa"/>' },
    check: { g: 'verdict', zh: '待核实', en: 'to verify', w: 16, d: '<circle cx="8" cy="8" r="5.6" class="fn sk" stroke-width="1.6" stroke-dasharray="2.6 2.2"/><circle cx="8" cy="8" r="1.6" class="fk"/>' },
    unfit: { g: 'verdict', zh: '偏不合适', en: 'likely not', w: 16, d: '<path d="M8 2.4A5.6 5.6 0 0 1 8 13.6Z" class="fbi"/><circle cx="8" cy="8" r="5.6" class="fn sbi" stroke-width="1.6"/>' },
    no: { g: 'verdict', zh: '不合适', en: 'does not fit', w: 16, d: '<circle cx="8" cy="8" r="6.2" class="fbi"/><path d="M5.4 5.4L10.6 10.6M10.6 5.4L5.4 10.6" class="sp fn" stroke-width="1.7"/>' },
    high: { g: 'risk', zh: '高', en: 'high', w: 16, d: '<path d="M8 1.8L14.6 13.6H1.4Z" class="fbi"/>' },
    mid: { g: 'risk', zh: '中', en: 'medium', w: 16, d: '<path d="M8 2.6L14 13.2H2Z" class="fn sbi" stroke-width="1.6"/><path d="M8 7.4L11.2 13.2H4.8Z" class="fbi"/>' },
    low: { g: 'risk', zh: '低', en: 'low', w: 16, d: '<path d="M8 2.6L14 13.2H2Z" class="fn sk2" stroke-width="1.6"/>' },
    must: { g: 'req', zh: '必须', en: 'must', w: 16, d: '<path d="M8 1.6L14.4 8L8 14.4L1.6 8Z" class="fk"/>' },
    plus: { g: 'req', zh: '加分', en: 'nice to have', w: 16, d: '<path d="M8 2.4L13.6 8L8 13.6L2.4 8Z" class="fn sk" stroke-width="1.6"/>' },
    support: { g: 'hypo', zh: '支持', en: 'supports', w: 16, d: '<path d="M8 2L14 12.6H2Z" class="fa"/>' },
    weaken: { g: 'hypo', zh: '削弱', en: 'weakens', w: 16, d: '<path d="M8 13.2L13.6 3.6H2.4Z" class="fn sbi" stroke-width="1.6"/>' },
    overturn: { g: 'hypo', zh: '推翻', en: 'overturns', w: 16, d: '<path d="M8 14L14 3.4H2Z" class="fbi"/>' },
    noanswer: { g: 'hypo', zh: '答不了', en: 'cannot tell', w: 16, d: '<path d="M3 8H13" class="sk fn" stroke-width="1.8" stroke-dasharray="2.6 2.2"/>' },
    done: { g: 'status', zh: '已完成', en: 'done', w: 16, d: '<rect x="2" y="2" width="12" height="12" class="fk"/><path d="M4.8 8.2L7.2 10.6L11.4 5.6" class="sp fn" stroke-width="1.7"/>' },
    doing: { g: 'status', zh: '进行中', en: 'in progress', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sk" stroke-width="1.6"/><rect x="2.8" y="8" width="10.4" height="5.2" class="fk"/>' },
    todo: { g: 'status', zh: '未开始', en: 'not started', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sk" stroke-width="1.6"/>' },
    unassigned: { g: 'status', zh: '未指定', en: 'unassigned', tip: '原文没说谁做或什么时候做', w: 16, d: '<rect x="2.8" y="2.8" width="10.4" height="10.4" class="fn sbi" stroke-width="1.6" stroke-dasharray="2.6 2"/><circle cx="8" cy="8" r="1.6" class="fbi"/>' }
  };
  var GROUPS = [['say', '会上的话', 'What was said'], ['src', '来源', 'Source'], ['num', '数字有多硬', 'How firm a number is'], ['verdict', '判断', 'Verdict'],
    ['risk', '风险', 'Risk'], ['req', '要求', 'Requirement'], ['hypo', '假设', 'Hypothesis'], ['status', '进度', 'Status']];
  function need(kind) { var g = GLYPH[kind]; if (!g) throw new Error('Plate: 没有叫 ' + kind + ' 的标记(有:' + Object.keys(GLYPH).join(' ') + ')'); return g; }
  function glyphSvg(kind, size) {
    var g = need(kind); size = size || 14;
    return '<svg class="op-svg" viewBox="0 0 ' + g.w + ' 16" width="' + r1(g.w * size / 16) + '" height="' + size + '" aria-hidden="true" focusable="false" style="width:' + r1(g.w * size / 16) + 'px">' + g.d + '</svg>';
  }
  // 页面里的标记:默认带字。o.bare 只要图形(读屏仍能读到名字);o.pill 做成一枚印
  function mark(kind, o) {
    o = o || {}; var g = need(kind), label = o.label || g.zh, tip = g.tip ? ' title="' + esc(label + ':' + g.tip) + '"' : '';
    if (o.pill) return '<span class="op-pill" data-k="' + kind + '"' + tip + '>' + (o.noGlyph ? '' : glyphSvg(kind, 13)) + esc(label) + '</span>';
    if (o.bare) return '<span class="op-mk" data-k="' + kind + '" role="img" aria-label="' + esc(label) + '" title="' + esc(label + (g.tip ? ':' + g.tip : '')) + '">' + glyphSvg(kind, o.size || 14) + '</span>';
    return '<span class="op-mk" data-k="' + kind + '"' + tip + '>' + glyphSvg(kind, o.size || 14) + esc(label) + '</span>';
  }

  // ── 图 ──
  var CH = {};
  function partInks(parts) { return parts.map(function (p, i) { return p.ink || CYCLE[i % CYCLE.length]; }); }
  function legend(C, x, y, items, maxW) {     // items: [{ label, ink | glyph }] → 返回占的高度
    var cx = x, cy = y;
    items.forEach(function (it) {
      var gw = it.glyph ? GLYPH[it.glyph].w : 14, w = gw + 6 + tw(it.label, 13) + 18;
      if (cx + w > x + maxW && cx > x) { cx = x; cy += 22; }
      if (it.glyph) C.glyph(cx, cy - 12, it.glyph); else if (it.dot) C.circle(cx + 7, cy - 4, 6, it.ink); else C.rect(cx, cy - 10, 14, 12, it.ink);
      C.text(cx + gw + 6, cy, it.label, { size: 13 });
      cx += w;
    });
    return cy - y + 22;
  }
  function axisX(C, x0, x1, y0, y1, max, unit, n, lo) {
    lo = lo || 0; n = n || 4;
    ticks(max - lo, n).forEach(function (v, i) {
      var x = x0 + (x1 - x0) * v / (max - lo);
      C.line(x, y0, x, y1, i ? 'sr' : 'sk', { sw: i ? 1 : 1.5 });
      C.text(x, y1 + 17, fmt(lo + v) + (i === n && unit ? ' ' + unit : ''), { size: 12, anchor: i === n ? 'end' : 'middle', cls: 't2', num: 1 });
    });
  }
  function nameW(rows, size) { return maxOf(rows.map(function (r) { return tw(r.name, size); })); }

  // 1 堆叠条:几家的报价拆开比。合计、和上限的差都由这里算
  CH.stack = function (s) {
    var W = s.w || 860, padL = nameW(s.rows, 15) + 22, padR = 118, C = new Canvas(W, 10), inks = partInks(s.parts), y = 24;
    y += legend(C, padL, y, s.parts.map(function (p, i) { return { label: p.name, ink: inks[i] }; }), W - padL - 10) + 4;
    var totals = s.rows.map(function (r) { return sum(r.parts.map(function (v) { return v || 0; })); });
    var max = niceMax(maxOf(totals.concat(s.limit ? [s.limit.value] : [])) * 1.02), x0 = padL, x1 = W - padR, bh = s.bh || 34, gap = 22, top = y;
    var bottom = top + s.rows.length * (bh + gap) - gap + 12;
    axisX(C, x0, x1, top - 4, bottom, max, s.unit);
    var sx = function (v) { return x0 + (x1 - x0) * v / max; };
    s.rows.forEach(function (r, i) {
      var yy = top + i * (bh + gap), acc = 0;
      C.text(x0 - 12, yy + bh / 2, r.name, { size: 15, anchor: 'end', cls: 'w7', mid: 1 });
      r.parts.forEach(function (v, j) {
        if (!v) return;
        var wseg = sx(acc + v) - sx(acc), I = INK[inks[j]];
        C.rect(sx(acc), yy, wseg, bh, inks[j]);
        var lw = tw(fmt(v), 12), hit = s.limit && Math.abs(sx(s.limit.value) - (sx(acc) + wseg / 2)) < lw / 2 + 4;
        if (!hit && wseg > lw + 8 && (I.on || I.tint)) C.text(sx(acc) + wseg / 2, yy + bh / 2, fmt(v), { size: 12, anchor: 'middle', num: 1, mid: 1, cls: I.on ? 'ton' : '' });
        if (j) C.line(sx(acc), yy, sx(acc), yy + bh, 'sc', { sw: 1.5, pl: 'o' });
        acc += v;
      });
      var over = s.limit ? totals[i] - s.limit.value : 0;
      C.text(sx(acc) + 8, yy + bh / 2 - (s.limit ? 8 : 0), fmt(totals[i]), { size: 15, num: 1, cls: 'w7', mid: 1 });
      if (s.limit) C.text(sx(acc) + 8, yy + bh / 2 + 10, over > 0 ? '超 ' + fmt(over) : over < 0 ? '余 ' + fmt(-over) : '正好', { size: 12, mid: 1, cls: over > 0 ? 'tb w7' : 'ta' });
      if (r.note) C.text(x0 + 2, yy + bh + 14, r.note, { size: 12, cls: 't2' });
    });
    if (s.limit) {
      C.line(sx(s.limit.value), top - 8, sx(s.limit.value), bottom, 'sbi', { sw: 2, dash: '5 3', pl: 'o' });
      C.text(sx(s.limit.value), bottom + 36, (s.limit.label || '上限') + ' ' + fmt(s.limit.value), { size: 13, anchor: 'middle', cls: 'tb w7' });
    }
    C.h = bottom + (s.limit ? 46 : 28);
    var lo = totals.indexOf(minOf(totals)), hi = totals.indexOf(maxOf(totals));
    return C.done({ totals: totals, lowest: s.rows[lo].name, highest: s.rows[hi].name, spread: totals[hi] - totals[lo], spreadPct: r1((totals[hi] - totals[lo]) / totals[lo] * 100),
      over: s.limit ? totals.map(function (t) { return t - s.limit.value; }) : null });
  };

  // 2 叠印条:两家逐项叠在同一根条上。两家都有的那段印成紫,谁多出来一截就露出谁的颜色
  CH.overlay = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), padL = nameW(s.items, 14) + 18, padR = 150, bh = 26, gap = 14, top = 44;
    var max = niceMax(maxOf(s.items.map(function (r) { return Math.max(r.a, r.b); })) * 1.02), x0 = padL, x1 = W - padR, sx = function (v) { return x0 + (x1 - x0) * v / max; };
    legend(C, x0, 20, [{ label: '两家都要花的', ink: 'ab' }, { label: s.a.name + ' 多出来的', ink: 'a' }, { label: s.b.name + ' 多出来的', ink: 'b' }], W - x0);
    var bottom = top + s.items.length * (bh + gap) - gap + 10, aMore = 0, bMore = 0, ta = 0, tb = 0, big = null;
    axisX(C, x0, x1, top - 4, bottom, max, s.unit);
    s.items.forEach(function (r, i) {
      var y = top + i * (bh + gap), lo = Math.min(r.a, r.b), d = r.b - r.a; ta += r.a; tb += r.b;
      if (!big || Math.abs(d) > Math.abs(big.d)) big = { name: r.name, d: d };
      C.text(x0 - 10, y + bh / 2, r.name, { size: 14, anchor: 'end', mid: 1 });
      C.rect(x0, y, sx(lo) - x0, bh, 'ab');
      if (d > 0) { C.rect(sx(lo), y, sx(r.b) - sx(lo), bh, 'b'); bMore++; } else if (d < 0) { C.rect(sx(lo), y, sx(r.a) - sx(lo), bh, 'a'); aMore++; }
      var ex = sx(Math.max(r.a, r.b)) + 8;
      C.text(ex, y + bh / 2, d === 0 ? '一样 ' + fmt(r.a, s.digits) : (d > 0 ? s.b.name : s.a.name) + ' 多 ' + fmt(Math.abs(d), s.digits), { size: 13, mid: 1, cls: d === 0 ? 't2' : d > 0 ? 'tb w7' : 'ta w7' });
    });
    var net = tb - ta;
    C.text(x0, bottom + 42, '合计:' + s.a.name + ' ' + fmt(ta, s.digits) + ',' + s.b.name + ' ' + fmt(tb, s.digits) + '。' + (net === 0 ? '两家一样。' : (net > 0 ? s.b.name : s.a.name) + ' 一共多 ' + fmt(Math.abs(net), s.digits) + (s.unit ? ' ' + s.unit : '') + '。'), { size: 13, cls: 'w7' });
    C.h = bottom + 54;
    return C.done({ totalA: ta, totalB: tb, net: net, aMore: aMore, bMore: bMore, biggest: big.name, biggestDiff: big.d });
  };

  // 3 瀑布:从一个数一步步走到另一个数。加的是朱,减的是靛
  CH.waterfall = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), n = s.steps.length + 2, padL = s.limit ? 96 : 20, padR = 20, top = 46, H = 230;
    var vals = [s.start.value], acc = s.start.value;
    s.steps.forEach(function (st) { acc += st.delta; vals.push(acc); });
    var end = acc, base = s.base != null ? s.base : 0, top0 = maxOf(vals.concat(s.limit ? [s.limit.value] : [])), max = top0 + (top0 - base) * 0.1;
    var sy = function (v) { return top + H - H * (v - base) / (max - base); }, cw = (W - padL - padR) / n, bw = Math.min(88, cw * 0.62);
    C.line(padL, top + H, W - padR, top + H, 'sk');
    var col = function (i, lo, hi, ink, label, valueText, cls) {
      var x = padL + cw * i + (cw - bw) / 2;
      C.rect(x, sy(Math.max(lo, hi)), bw, Math.max(2, Math.abs(sy(lo) - sy(hi))), ink);
      C.text(x + bw / 2, sy(Math.max(lo, hi)) - 8, valueText, { size: 14, anchor: 'middle', num: 1, cls: cls || 'w7' });
      C.text(x + bw / 2, top + H + 20, label, { size: 13, anchor: 'middle', maxW: cw - 8, lh: 17 });
      return x;
    };
    var x = col(0, base, s.start.value, 'k', s.start.label, fmt(s.start.value)); acc = s.start.value;
    s.steps.forEach(function (st, i) {
      var nx = padL + cw * (i + 1) + (cw - bw) / 2;
      C.line(x + bw, sy(acc), nx, sy(acc), 'sk2', { sw: 1, dash: '3 3' });
      x = col(i + 1, acc, acc + st.delta, st.delta >= 0 ? (st.soft ? 'b2' : 'b') : (st.soft ? 'a2' : 'a'), st.label, signed(st.delta), st.delta >= 0 ? 'tb w7' : 'ta w7');
      acc += st.delta;
    });
    var ex = padL + cw * (n - 1) + (cw - bw) / 2;
    C.line(x + bw, sy(acc), ex, sy(acc), 'sk2', { sw: 1, dash: '3 3' });
    col(n - 1, base, end, s.end && s.end.ink || 'ab', s.end && s.end.label || '合计', fmt(end));
    if (s.limit) { C.line(padL - 4, sy(s.limit.value), W - padR, sy(s.limit.value), 'sbi', { sw: 2, dash: '5 3', pl: 'o' }); C.text(padL - 8, sy(s.limit.value) - 4, s.limit.label || '上限', { size: 13, cls: 'tb w7', anchor: 'end' }); C.text(padL - 8, sy(s.limit.value) + 15, fmt(s.limit.value), { size: 13, cls: 'tb w7', anchor: 'end', num: 1 }); }
    if (s.unit) C.text(0, 22, '单位:' + s.unit + (base ? ' · 纵轴从 ' + fmt(base) + ' 起' : ''), { size: 12, cls: 't2' });
    C.h = top + H + 62;
    return C.done({ end: end, change: end - s.start.value, changePct: r1((end - s.start.value) / s.start.value * 100), over: s.limit ? end - s.limit.value : null });
  };

  // 4 并排小图:每家一格,同一把尺子
  CH.multiples = function (s) {
    var W = s.w || 860, n = s.panels.length, gap = 22, pw = (W - gap * (n - 1)) / n, C = new Canvas(W, 10), all = [];
    s.panels.forEach(function (p) { p.values.forEach(function (v) { if (v != null) all.push(v); }); });
    var max = niceMax(maxOf(all)), labelW = maxOf(s.cats.map(function (c) { return tw(c, 13); })) + 10, bh = 20, rg = 10, top = 54, wins = s.panels.map(function () { return 0; });
    var best = s.cats.map(function (c, j) { var col = s.panels.map(function (p) { return p.values[j]; }).filter(function (v) { return v != null; }); return s.lowerBetter === false ? maxOf(col) : minOf(col); });
    s.panels.forEach(function (p, i) {
      var x = i * (pw + gap);
      C.rect(x, 0, pw, 4, p.ink || 'k');
      C.text(x, 28, p.name, { size: 16, cls: 'w9' });
      if (p.sub) C.text(x + pw, 28, p.sub, { size: 12, cls: 't2', anchor: 'end' });
      var bx = x + labelW, bw = pw - labelW - 58;
      p.values.forEach(function (v, j) {
        var y = top + j * (bh + rg), isBest = v === best[j];
        C.text(x, y + bh / 2, s.cats[j], { size: 13, mid: 1, cls: 't2' });
        C.rect(bx, y, bw, bh, 'k3');
        if (v != null) { if (isBest) wins[i]++; C.rect(bx, y, bw * v / max, bh, isBest ? 'a' : 'a3'); C.text(bx + bw + 6, y + bh / 2, fmt(v, s.digits), { size: 13, num: 1, mid: 1, cls: isBest ? 'ta w7' : '' }); }
        else C.text(bx + 6, y + bh / 2, '没报', { size: 12, mid: 1, cls: 'tb w7', halo: 1 });
      });
    });
    C.h = top + s.cats.length * (bh + rg) + 26;
    C.text(0, C.h - 8, (s.unit ? '单位:' + s.unit + ' · ' : '') + '实地靛 = 这一项里最' + (s.lowerBetter === false ? '高' : '低') + '的一家', { size: 12, cls: 't2' });
    return C.done({ max: max, wins: wins });
  };

  // 5 时间线泳道:谁在哪段时间做什么。越过期限的那一截自动印成朱,晚几天由这里算
  CH.lanes = function (s) {
    var W = s.w || 900, C = new Canvas(W, 10), d0 = day(s.start), d1 = day(s.end), labelW = nameW(s.lanes, 14) + 20;
    var x0 = labelW, x1 = W - 16, sxd = function (d) { return x0 + (x1 - x0) * (d - d0) / (d1 - d0); }, sx = function (d) { return sxd(day(d)); }, top = 44, lh = s.laneH || 46;
    var bottom = top + s.lanes.length * lh, step = s.tickDays || 7, dl = s.deadline ? day(s.deadline.at) : null, slips = {};
    for (var d = d0; d <= d1; d += step) { var x = sxd(d); C.line(x, top - 6, x, bottom, 'sr', { sw: 1 }); C.text(x, top - 12, md(d), { size: 12, anchor: d === d0 ? 'start' : 'middle', cls: 't2', num: 1 }); }
    s.lanes.forEach(function (l, i) {
      var y = top + i * lh, last = null;
      C.line(0, y + lh, W, y + lh, 'sr', { sw: 1 });
      C.text(0, y + lh / 2, l.name, { size: 14, cls: 'w7', mid: 1 });
      (l.bars || []).forEach(function (b) {
        var f = day(b.from), t = day(b.to), ink = b.ink || l.ink || 'a3', I = INK[ink], bx = sxd(f), bw = Math.max(4, sxd(t) - bx);
        if (last == null || t > last) last = t;
        if (dl != null && t > dl && !b.ink) {
          if (f < dl) C.rect(bx, y + 9, sxd(dl) - bx, lh - 18, ink);
          C.rect(sxd(Math.max(f, dl)), y + 9, sxd(t) - sxd(Math.max(f, dl)), lh - 18, 'bi');
          if (b.label) { var fitL = f < dl && sxd(dl) - bx > tw(b.label, 12) + 12; C.text(fitL ? bx + 6 : Math.min(bx + 6, x1 - tw(b.label, 12) - 4), y + lh / 2, b.label, { size: 12, mid: 1, cls: fitL ? (I.on ? 'ton' : '') : 'ton w7' }); }
        } else {
          C.rect(bx, y + 9, bw, lh - 18, ink);
          var inside = bw > tw(b.label || '', 12) + 10 && (I.on || I.tint), nextB = l.bars[l.bars.indexOf(b) + 1], room = (nextB ? sxd(day(nextB.from)) : x1) - bx - bw;
          if (!inside && room < tw(b.label || '', 12) + 10) { C.text(bx, y + 7, b.label || '', { size: 12, cls: 't2' }); return; }
          if (b.label) C.text(inside ? bx + 6 : bx + bw + 6, y + lh / 2, b.label, { size: 12, mid: 1, cls: inside && I.on ? 'ton' : '' });
        }
      });
      (l.marks || []).forEach(function (m) {
        var mx = sx(m.at);
        C.raw('o', '<path d="M' + r1(mx) + ' ' + r1(y + lh / 2 - 8) + 'l8 8l-8 8l-8 -8Z" class="' + (m.ink === 'a' ? 'fa' : m.ink === 'k' ? 'fk' : 'fbi') + '"/>');
        if (m.label) C.text(mx + 12, y + lh / 2, m.label, { size: 12, mid: 1, cls: m.ink === 'a' ? 'ta w7' : m.ink === 'k' ? 'w7' : 'tb w7' });
      });
      if (dl != null && last != null && l.track !== false) slips[l.name] = last - dl;
    });
    if (s.deadline) {
      var dx = sxd(dl);
      C.line(dx, top - 6, dx, bottom + 8, 'sbi', { sw: 2, dash: '5 3', pl: 'o' });
      C.text(dx, bottom + 24, s.deadline.label + ' ' + md(dl), { size: 13, anchor: dx > W - 120 ? 'end' : 'middle', cls: 'tb w7' });
    }
    if (s.today) { var tx = sx(s.today); C.line(tx, top - 6, tx, bottom + 8, 'sk', { sw: 1.5, pl: 'o' }); C.text(tx, bottom + 24, '今天 ' + md(day(s.today)), { size: 12, anchor: 'middle', cls: 'w7' }); }
    C.h = bottom + 36;
    var late = Object.keys(slips).filter(function (k) { return slips[k] > 0; });
    return C.done({ slips: slips, late: late, worst: late.length ? late.reduce(function (a, b) { return slips[a] >= slips[b] ? a : b; }) : null });
  };

  // 6 四象限:两根轴把几家摆开。x、y 取 0–1,或给 domain
  CH.quadrant = function (s) {
    var W = s.w || 720, H = s.h || 500, C = new Canvas(W, H), L = 58, R = W - 20, T = 20, B = H - 52;
    var dx = s.x.domain || [0, 1], dy = s.y.domain || [0, 1];
    var sx = function (v) { return L + (R - L) * (v - dx[0]) / (dx[1] - dx[0]); }, sy = function (v) { return B - (B - T) * (v - dy[0]) / (dy[1] - dy[0]); };
    var mx = sx(s.x.mid != null ? s.x.mid : (dx[0] + dx[1]) / 2), my = sy(s.y.mid != null ? s.y.mid : (dy[0] + dy[1]) / 2);
    var qs = { tr: [mx, T, R - mx, my - T], tl: [L, T, mx - L, my - T], br: [mx, my, R - mx, B - my], bl: [L, my, mx - L, B - my] };
    if (s.sweet) { var q = qs[s.sweet]; C.rect(q[0], q[1], q[2], q[3], 'a3'); }
    C.raw('k', '<rect x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '" class="fn sk" stroke-width="1.5"/>');
    C.line(mx, T, mx, B, 'sk', { sw: 1, dash: '4 4' }); C.line(L, my, R, my, 'sk', { sw: 1, dash: '4 4' });
    var ql = s.quads || {}, pad = 10;
    if (ql.tl) C.text(L + pad, T + 20, ql.tl, { size: 13, cls: s.sweet === 'tl' ? 'ta w7' : 't2' });
    if (ql.tr) C.text(R - pad, T + 20, ql.tr, { size: 13, cls: s.sweet === 'tr' ? 'ta w7' : 't2', anchor: 'end' });
    if (ql.bl) C.text(L + pad, B - 10, ql.bl, { size: 13, cls: s.sweet === 'bl' ? 'ta w7' : 't2' });
    if (ql.br) C.text(R - pad, B - 10, ql.br, { size: 13, cls: s.sweet === 'br' ? 'ta w7' : 't2', anchor: 'end' });
    C.text((L + R) / 2, H - 28, s.x.label, { size: 13, anchor: 'middle', cls: 'w7' });
    C.text(L, H - 10, s.x.lo || '', { size: 12, cls: 't2' }); C.text(R, H - 10, s.x.hi || '', { size: 12, cls: 't2', anchor: 'end' });
    C.vtext(18, (T + B) / 2, s.y.label, { size: 13, anchor: 'middle', cls: 'w7' });
    C.vtext(40, B, s.y.lo || '', { size: 12, cls: 't2' }); C.vtext(40, T, s.y.hi || '', { size: 12, anchor: 'end', cls: 't2' });
    var inSweet = [];
    s.points.forEach(function (p) {
      var px = sx(p.x), py = sy(p.y), ink = p.ink || 'k', r = p.r || 9;
      if (s.sweet) { var z = qs[s.sweet]; if (px >= z[0] && px <= z[0] + z[2] && py >= z[1] && py <= z[1] + z[3]) inSweet.push(p.name); }
      if (p.from) { C.arrow(sx(p.from[0]), sy(p.from[1]), px, py, 'sk2', { dash: '4 3', sw: 1.3 }); C.circle(sx(p.from[0]), sy(p.from[1]), 4, 'n'); }
      C.circle(px, py, r, ink, { pl: 'o' });
      var right = p.side ? p.side !== 'left' : px < R - 150;
      C.text(px + (right ? r + 7 : -r - 7), py - (p.note ? 3 : -5), p.name, { size: 14, cls: 'w7', anchor: right ? 'start' : 'end' });
      if (p.note) C.text(px + (right ? r + 7 : -r - 7), py + 14, p.note, { size: 12, cls: 't2', anchor: right ? 'start' : 'end' });
    });
    return C.done({ inSweet: inSweet });
  };

  // 7 道岔图:主线是现在的推荐,一路直走到「定」。路上的门必须过(验证门);
  //   每个岔口是一个翻转条件,碰上了就拐去另一站。门和岔写在 steps 里,按先后排
  CH.track = function (s) {
    var W = s.w || 900, C = new Canvas(W, 10), endW = 150, n = s.steps.length, segW = (W - endW * 2) / n, upH = 0, passed = 0, gates = 0, sw = 0, blocked = false;
    s.steps.forEach(function (st) { if (st.gate) upH = Math.max(upH, wrap(st.gate, 13, segW - 16).length * 18 + (st.pass ? wrap('怎么算过:' + st.pass, 12, segW - 16).length * 17 : 0) + 26); });
    var y = 2 + upH + 40, destY = y + 92;
    var dests = s.steps.map(function (st) { return st.if ? Math.max(48, wrap(st.then, 13, segW - 30).length * 18 + 20) : 0; }), condH = maxOf(s.steps.map(function (st) { return st.if ? wrap('如果 ' + st.if, 12, segW - 34).length * 17 : 0; }));
    destY = y + 40 + condH + 26;
    C.box(0, y - 30, endW, 60, s.from, { ink: 'a', size: 14, sub: s.fromSub });
    C.box(W - endW, y - 30, endW, 60, s.to || '定', { ink: 'ab', size: 15, sub: s.toSub });
    C.line(endW, y, W - endW, y, 'sr', { sw: 6 });
    var px = endW;
    s.steps.forEach(function (st, i) {
      var x0 = endW + segW * i, cx = x0 + segW / 2;
      if (st.gate) {
        gates++;
        var ok = st.status === 'done' && !blocked; if (ok) passed++; else blocked = true;
        if (ok) { C.line(px, y, cx, y, 'sa', { sw: 6 }); px = cx; }
        C.rect(cx - 13, y - 30, 26, 60, ok ? 'a' : st.status === 'doing' ? 'k2' : 'n', { pl: 'o' });
        C.text(cx, y - 46 - upH + 18, st.gate, { size: 13, anchor: 'middle', cls: 'w7', maxW: segW - 16, lh: 18 });
        var nl = wrap(st.gate, 13, segW - 16).length;
        if (st.pass) C.text(cx, y - 46 - upH + 18 + nl * 18 + 1, '怎么算过:' + st.pass, { size: 12, anchor: 'middle', cls: 't2', maxW: segW - 16, lh: 17 });
        C.text(cx, y + 48, GLYPH[st.status || 'todo'].zh, { size: 12, anchor: 'middle', cls: ok ? 'ta w7' : st.status === 'doing' ? 'w7' : 't2' });
        if (st.by) C.text(cx, y + 65, st.by, { size: 12, anchor: 'middle', cls: 't2', num: 0 });
      } else if (st.if) {
        sw++;
        var bw = segW - 22, bx = cx - bw / 2 + 10, dh = dests[i];
        C.path('M' + r1(cx - 26) + ' ' + y + 'C' + r1(cx - 6) + ' ' + y + ' ' + r1(cx - 20) + ' ' + r1(destY - 30) + ' ' + r1(cx) + ' ' + r1(destY - 4), 'sb fn', { sw: 5, cap: 'round' });
        C.circle(cx - 26, y, 7, 'n', { pl: 'o' }); C.circle(cx - 26, y, 3, 'bi', { pl: 'o' });
        C.text(cx + 4, y + 26, '如果 ' + st.if, { size: 12, cls: 'tb w7', maxW: segW - 34, lh: 17 });
        C.rect(bx - 10, destY, bw, dh, 'b3');
        C.text(bx, destY + dh / 2, wrap(st.then, 13, bw - 20), { size: 13, vmid: 1, lh: 18 });
      }
    });
    if (!blocked) C.line(px, y, W - endW, y, 'sa', { sw: 6 });
    C.h = destY + maxOf(dests) + 10;
    return C.done({ gates: gates, passed: passed, left: gates - passed, switches: sw });
  };

  // 8 判断链(常规画法,留作对照):一串菱形判断,碰上就走右边
  CH.decision = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), spineX = 210, dW = 380, bW = 280, gapX = 60, y = 10;
    C.box(spineX - 150, y, 300, 58, s.start, { ink: 'a', sub: s.startSub, size: 15 }); y += 58;
    s.checks.forEach(function (c, i) {
      var lines = wrap(c.if, 13, dW * 0.5), dh = Math.max(64, lines.length * 19 + 44), cy = y + 30 + dh / 2;
      C.arrow(spineX, y, spineX, cy - dh / 2, 'sk');
      C.text(spineX + 8, y + 20, i === 0 ? '如果' : '没有', { size: 12, cls: 't2' });
      C.raw('k', '<path d="M' + spineX + ' ' + r1(cy - dh / 2) + 'L' + (spineX + dW / 2) + ' ' + r1(cy) + 'L' + spineX + ' ' + r1(cy + dh / 2) + 'L' + (spineX - dW / 2) + ' ' + r1(cy) + 'Z" class="fc sk" stroke-width="1.5"/>');
      C.text(spineX, cy, lines, { size: 13, anchor: 'middle', vmid: 1, lh: 19 });
      var bx = spineX + dW / 2 + gapX, tl = wrap(c.then, 13, bW - 24), bh = Math.max(52, tl.length * 19 + 22);
      C.arrow(spineX + dW / 2, cy, bx, cy, c.ink === 'a' ? 'sa' : 'sbi');
      C.text(spineX + dW / 2 + gapX / 2 - 4, cy - 8, '那么', { size: 12, anchor: 'middle', cls: c.ink === 'a' ? 'ta w7' : 'tb w7' });
      C.rect(bx, cy - bh / 2, bW, bh, c.ink === 'a' ? 'a3' : 'b3');
      C.text(bx + 12, cy, tl, { size: 13, vmid: 1, lh: 19 });
      y = cy + dh / 2;
    });
    C.arrow(spineX, y, spineX, y + 34, 'sk'); C.text(spineX + 8, y + 20, '都没有', { size: 12, cls: 't2' });
    C.box(spineX - 150, y + 34, 300, 50, s.end || '维持现在的推荐', { ink: 'ab', size: 15 });
    C.h = y + 34 + 50 + 12;
    return C.done({ checks: s.checks.length });
  };

  // 9 换结论的线:一个数落在哪一段,结论就是哪一个。现在在哪、离最近的线还差多少由这里算
  CH.threshold = function (s) {
    var W = s.w || 860, C = new Canvas(W, 196), L = 20, R = W - 20, y = 84, bh = 40, sx = function (v) { return L + (R - L) * (v - s.min) / (s.max - s.min); };
    var from = s.min, zoneNow = null, nearest = null;
    s.zones.forEach(function (z, i) {
      var to = z.to != null ? z.to : s.max, x = sx(from), w = sx(to) - x, ink = z.ink || (i === 0 ? 'a3' : i === s.zones.length - 1 ? 'b3' : 'n');
      C.rect(x, y, w, bh, ink);
      C.text(x + w / 2, y + bh / 2, z.label, { size: 13, anchor: 'middle', vmid: 1, cls: 'w7', maxW: w - 12, lh: 17 });
      if (s.now.value >= from && s.now.value < to) zoneNow = z.label;
      if (i < s.zones.length - 1) {
        C.line(sx(to), y - 8, sx(to), y + bh + 8, 'sk', { sw: 2, pl: 'o' });
        C.text(sx(to), y + bh + 26, fmt(to, s.digits), { size: 13, anchor: 'middle', num: 1, cls: 'w7' });
        var dist = to - s.now.value; if (nearest == null || Math.abs(dist) < Math.abs(nearest.dist)) nearest = { at: to, dist: dist };
      }
      from = to;
    });
    C.text(L, y + bh + 26, fmt(s.min, s.digits), { size: 12, num: 1, cls: 't2' }); C.text(R, y + bh + 26, fmt(s.max, s.digits) + (s.unit ? ' ' + s.unit : ''), { size: 12, num: 1, cls: 't2', anchor: 'end' });
    var nx = sx(s.now.value);
    C.raw('o', '<path d="M' + r1(nx) + ' ' + (y - 2) + 'l-9 -14h18Z" class="fk"/>'); C.line(nx, y - 2, nx, y + 5, 'sk', { sw: 2.5, pl: 'o' }); C.line(nx, y + bh - 5, nx, y + bh + 2, 'sk', { sw: 2.5, pl: 'o' });
    var an = nx < 150 ? 'start' : nx > W - 150 ? 'end' : 'middle';
    C.text(nx, y - 42, (s.now.label || '现在') + ' ' + fmt(s.now.value, s.digits), { size: 15, anchor: an, cls: 'w9' });
    if (nearest) C.text(nx, y - 24, (nearest.dist > 0 ? '再涨 ' : '再降 ') + fmt(Math.abs(nearest.dist), s.digits) + ' 就换结论', { size: 12, anchor: an, cls: 'tb w7' });
    C.text(L, 16, s.label + (s.unit ? '(' + s.unit + ')' : ''), { size: 13, cls: 'w7' });
    if (s.note) C.text(L, y + bh + 54, s.note, { size: 12, cls: 't2', maxW: W - 40 });
    return C.done({ zone: zoneNow, nearest: nearest ? nearest.at : null, distance: nearest ? Math.abs(nearest.dist) : null, distancePct: nearest ? r1(Math.abs(nearest.dist) / s.now.value * 100) : null });
  };

  // 10 对照矩阵的图形版:行是要求,列是候选,格子是四档判断。每列各档几个、必须项几条不过由这里数
  CH.scorecard = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), vocab = s.vocab || ['fit', 'check', 'unfit', 'no'], hasMust = s.rows.some(function (r) { return r.must != null; });
    var labelW = Math.min(340, nameW(s.rows, 14) + (hasMust ? 36 : 12)), colW = (W - labelW) / s.cols.length, top = 50, rh = s.rowH || 38;
    var names = s.cols.map(function (c) { return typeof c === 'string' ? c : c.name; });
    s.cols.forEach(function (c, j) { var x = labelW + j * colW; C.rect(x + 6, 0, colW - 12, 4, c.ink || 'k'); C.text(x + colW / 2, 28, names[j], { size: 15, anchor: 'middle', cls: 'w9' }); });
    if (s.pick != null) { C.rect(labelW + s.pick * colW + 6, 4, colW - 12, top - 12 + s.rows.length * rh + 4, 'a3', { pl: 'k' }); C.rect(labelW + s.pick * colW + 6, 0, colW - 12, 4, 'a'); }
    C.line(0, top - 8, W, top - 8, 'sk');
    var tally = s.cols.map(function () { var o = {}; vocab.forEach(function (v) { o[v] = 0; }); return o; }), mustFail = s.cols.map(function () { return 0; });
    s.rows.forEach(function (r, i) {
      var y = top + i * rh, lx = 6;
      if (i % 2 === 0) C.raw('k', '<rect x="0" y="' + y + '" width="' + W + '" height="' + rh + '" class="fr" opacity=".28"/>');
      if (r.must != null) { C.glyph(lx, y + rh / 2 - 8, r.must ? 'must' : 'plus'); lx += 24; }
      C.text(lx, y + rh / 2, r.name, { size: 14, mid: 1, cls: r.must ? 'w7' : '' });
      r.cells.forEach(function (v, j) {
        var kind = typeof v === 'string' ? v : v.k, x = labelW + j * colW + colW / 2, note = typeof v === 'object' ? v.note : null;
        if (!GLYPH[kind]) return;
        tally[j][kind] = (tally[j][kind] || 0) + 1;
        if (r.must && (kind === 'no' || kind === 'unfit')) mustFail[j]++;
        var gw = GLYPH[kind].w * 1.25, nw = note ? tw(note, 12) + 6 : 0, gx = x - (gw + nw) / 2;
        C.glyph(gx, y + rh / 2 - 10, kind, 1.25);
        if (note) C.text(gx + gw + 6, y + rh / 2, note, { size: 12, mid: 1, cls: kind === 'no' || kind === 'unfit' ? 'tb' : 't2' });
      });
    });
    var by = top + s.rows.length * rh;
    C.line(0, by, W, by, 'sk');
    C.text(6, by + 24, '合计', { size: 13, cls: 'w7' });
    s.cols.forEach(function (c, j) {
      var x = labelW + j * colW + colW / 2, parts = vocab.filter(function (v) { return tally[j][v]; }), ws = parts.map(function (v) { return GLYPH[v].w + 4 + tw(String(tally[j][v]), 13) + 10; }), cx = x - sum(ws) / 2;
      parts.forEach(function (v, k) { C.glyph(cx, by + 11, v, 1); C.text(cx + GLYPH[v].w + 4, by + 24, String(tally[j][v]), { size: 13, num: 1, cls: 'w7' }); cx += ws[k]; });
      if (mustFail[j]) C.text(x, by + 44, '必须项有 ' + mustFail[j] + ' 条不过', { size: 12, anchor: 'middle', cls: 'tb w7' });
    });
    var lg = by + (mustFail.some(Boolean) ? 72 : 54);
    legend(C, 6, lg, vocab.map(function (v) { return { label: GLYPH[v].zh, glyph: v }; }).concat(hasMust ? [{ label: '必须', glyph: 'must' }, { label: '加分', glyph: 'plus' }] : []), W);
    C.h = lg + 12;
    var kOf = function (v) { return typeof v === 'string' ? v : v.k; };
    return C.done({ tally: tally, mustFail: mustFail, cols: names, clean: names.filter(function (n, j) { return !mustFail[j]; }), rows: s.rows.length, must: s.rows.filter(function (r) { return r.must; }).length,
      allFirst: s.rows.filter(function (r) { return r.cells.every(function (v) { return kOf(v) === vocab[0]; }); }).map(function (r) { return r.name; }),
      noneFirst: s.rows.filter(function (r) { return !r.cells.some(function (v) { return kOf(v) === vocab[0]; }); }).map(function (r) { return r.name; }) });
  };

  // 11 平行尺:每个维度一把尺,越往右对我们越好。同一家的点连成一条线,线交叉的地方就是取舍
  CH.rulers = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), labelW = maxOf(s.dims.map(function (d) { return tw(d.name, 14); })) + 20, L = labelW, R = W - 24, top = 46, rh = s.rowH || 58;
    var inks = s.vendors.map(function (v, i) { return v.ink || ['a', 'b', 'k'][i % 3]; }), sx = function (v) { return L + 16 + (R - L - 32) * v; };
    legend(C, L, 18, s.vendors.map(function (v, i) { return { label: v.name, ink: inks[i] === 'b' ? 'bi' : inks[i], dot: 1 }; }), R - L - 160);
    C.text(R, 18, '越往右对我们越好 →', { size: 12, cls: 't2', anchor: 'end' });
    var lead = s.vendors.map(function () { return 0; });
    s.dims.forEach(function (d, i) {
      var y = top + i * rh + rh / 2;
      C.text(0, y, d.name, { size: 14, cls: 'w7', mid: 1 });
      C.line(L, y, R, y, 'sr', { sw: 6 });
      var best = maxOf(d.values.filter(function (v) { return v != null; }));
      d.values.forEach(function (v, k) { if (v != null && v === best) lead[k]++; });
    });
    s.vendors.forEach(function (v, k) {
      var pts = []; s.dims.forEach(function (d, i) { if (d.values[k] != null) pts.push([sx(d.values[k]), top + i * rh + rh / 2]); });
      C.path('M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L'), (inks[k] === 'a' ? 'sa' : inks[k] === 'b' ? 'sb' : 'sk') + ' fn', { sw: 2.2, dash: inks[k] === 'k' ? '5 4' : null });
    });
    s.dims.forEach(function (d, i) {
      var y = top + i * rh + rh / 2, used = [];
      d.values.forEach(function (v, k) {
        if (v == null) return;
        var x = sx(v); C.circle(x, y, 8, inks[k] === 'b' ? 'bi' : inks[k], { pl: 'o' });
        if (d.raw && d.raw[k]) {
          var w = tw(d.raw[k], 12), up = used.some(function (u) { return Math.abs(u - x) < w + 8; }); used.push(x);
          C.text(x, up ? y - 15 : y + 24, d.raw[k], { size: 12, anchor: x < L + w / 2 + 16 ? 'start' : x > R - w / 2 - 16 ? 'end' : 'middle', num: 1, halo: 1, cls: TEXT[inks[k]] || '' });
        }
      });
    });
    C.h = top + s.dims.length * rh + 12;
    return C.done({ lead: lead, leader: s.vendors[lead.indexOf(maxOf(lead))].name, dims: s.dims.length });
  };

  // 12 叠印雷达:两家的轮廓各印一色,叠住的地方印成紫。紫的是两家都有的本事,露出的靛或朱是各自多出来的
  CH.radar = function (s) {
    var W = s.w || 640, H = s.h || 470, C = new Canvas(W, H), cx = W / 2, cy = H / 2 + 14, R = Math.min(W, H) / 2 - 82, n = s.axes.length, max = s.max || 5;
    var pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v / max, cy + Math.sin(a) * R * v / max]; };
    for (var k = 1; k <= max; k++) C.raw('k', '<path d="M' + s.axes.map(function (_, i) { var p = pt(i, k); return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z" class="fn ' + (k === max ? 'sk' : 'sr') + '" stroke-width="1"/>');
    var A = s.axes.map(function (_, i) { return pt(i, s.a.values[i]); }), B = s.axes.map(function (_, i) { return pt(i, s.b.values[i]); });
    var dA = 'M' + A.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z', dB = 'M' + B.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z', clip = C.clip(dA);
    C.raw('a', '<path d="' + dA + '" class="fa"/>'); C.raw('b', '<path d="' + dB + '" class="fb"/><path d="' + dB + '" class="fab" clip-path="url(#' + clip + ')"/>');
    var aLead = [], bLead = [];
    s.axes.forEach(function (name, i) {
      var p = pt(i, max * 1.13), an = Math.abs(p[0] - cx) < 12 ? 'middle' : p[0] > cx ? 'start' : 'end', d = s.a.values[i] - s.b.values[i];
      C.line(cx, cy, pt(i, max)[0], pt(i, max)[1], 'sr', { sw: 1 });
      if (d > 0) aLead.push(name); else if (d < 0) bLead.push(name);
      C.text(p[0], p[1] + 2, name, { size: 13, anchor: an, cls: 'w7 ' + (d > 0 ? 'ta' : d < 0 ? 'tb' : '') });
      C.text(p[0], p[1] + 19, s.a.values[i] + ' : ' + s.b.values[i], { size: 12, anchor: an, cls: 't2', num: 1 });
    });
    legend(C, 0, 18, [{ label: s.a.name, ink: 'a' }, { label: s.b.name, ink: 'b' }, { label: '两家都有', ink: 'ab' }], W);
    return C.done({ aLead: aLead, bLead: bLead, same: n - aLead.length - bLead.length });
  };

  // 13 公司画像:一家公司一张。它自己说的数和查得到的数并排,差多少一眼看见;
  //    本事分三档(有旁证 / 只是自己说 / 没有);底下一条年表
  CH.profile = function (s) {
    var W = s.w || 960, C = new Canvas(W, 10), SRC = ['third', 'ours', 'self', 'infer'], SINK = { third: 'k', ours: 'a', self: 'b2', infer: 'n' }, cnt = { third: 0, ours: 0, self: 0, infer: 0 };
    var add = function (k) { if (cnt[k] != null) cnt[k]++; };
    (s.reg || []).concat(s.plant || [], s.clients || [], s.caps || [], s.risks || []).forEach(function (r) { add(r.src); });
    (s.scale || []).forEach(function (m) { if (m.claim != null) add('self'); if (m.found != null) add(m.foundSrc || 'third'); });
    // 抬头:名字、一句话、它更像哪一种
    C.rect(0, 0, W, 5, 'k');
    C.text(0, 42, s.name, { size: 26, cls: 'w9' });
    C.text(tw(s.name, 26) + 14, 42, s.kind || '', { size: 13, cls: 't2' });
    var vy = 68; if (s.verdict) { var vn = C.text(0, 72, s.verdict, { size: 19, cls: 'w9 tab', maxW: W * 0.56, lh: 27 }); vy = 72 + vn * 27 + 2; }
    var ll = s.line ? C.text(0, vy, s.line, { size: 14, maxW: W * 0.54, lh: 21, cls: 't2' }) : 0, y = vy + ll * 21;
    if (s.pos) {
      var px0 = W * 0.62, px1 = W - 8, py = 46, st = s.pos.stops;
      C.text(px0, 22, '它更像哪一种', { size: 12, cls: 't2 w7' });
      C.line(px0, py, px1, py, 'sk', { sw: 2 });
      st.forEach(function (t, i) { var x = px0 + (px1 - px0) * i / (st.length - 1); C.line(x, py - 5, x, py + 5, 'sk', { sw: 2 }); C.text(x, py + 22, t, { size: 12, anchor: i === 0 ? 'start' : i === st.length - 1 ? 'end' : 'middle', cls: 't2' }); });
      var ax = px0 + (px1 - px0) * s.pos.at; C.raw('o', '<path d="M' + r1(ax) + ' ' + (py - 4) + 'l-8 -12h16Z" class="fa"/>');
      var pn = s.pos.note ? C.text(px0, py + 44, s.pos.note, { size: 12, maxW: px1 - px0, lh: 17, cls: 't2' }) : 0;
      y = Math.max(y, py + 44 + pn * 17);
    }
    // 凭据条:这张画像里的每条信息各凭什么。实的是有凭据的,网点和空框是只听说的
    var total = sum(SRC.map(function (k) { return cnt[k]; })), backed = cnt.third + cnt.ours, pct = total ? Math.round(backed / total * 100) : 0;
    y += 2; C.line(0, y, W, y, 'sk');
    C.text(0, y + 24, '这张画像里的 ' + total + ' 条信息,各凭什么', { size: 13, cls: 'w7' });
    C.text(W, y + 24, '有凭据的 ' + backed + ' 条,占 ' + pct + '%', { size: 13, cls: 'w7 ' + (pct >= 60 ? 'ta' : 'tb'), anchor: 'end' });
    var bx = 0, by0 = y + 34;
    SRC.forEach(function (k) { if (!cnt[k]) return; var w = W * cnt[k] / total; C.rect(bx, by0, w, 18, SINK[k]); bx += w; });
    C.line(W * backed / total, by0 - 4, W * backed / total, by0 + 22, 'sk', { sw: 2, pl: 'o' });
    var lx = 0; SRC.forEach(function (k) { C.glyph(lx, by0 + 27, k, 0.85); var t = GLYPH[k].zh + ' ' + cnt[k]; C.text(lx + 18, by0 + 39, t, { size: 12, cls: cnt[k] ? '' : 't2' }); lx += 18 + tw(t, 12) + 20; });
    y = by0 + 56; C.line(0, y, W, y, 'sr', { sw: 1 });
    var gap = 30, w1 = (W - gap * 2) * 0.3, w2 = (W - gap * 2) * 0.38, w3 = W - gap * 2 - w1 - w2, c1 = 0, c2 = w1 + gap, c3 = c2 + w2 + gap;
    var head = function (x, yy, t, cls) { C.rect(x, yy - 14, 18, 3, cls === 'tb' ? 'bi' : 'k'); C.text(x, yy + 6, t, { size: 13, cls: 'w7 ' + (cls || '') }); return yy + 32; };
    var kv = function (x, yy, w, rows) {
      (rows || []).forEach(function (r) {
        var none = r.src === 'none';
        C.glyph(x, yy - 12, r.level || (none ? 'todo' : r.src || 'infer'), 0.9);
        var kx = x + 22; if (r.k) { C.text(kx, yy, r.k, { size: 12, cls: 't2' }); kx += Math.max(58, tw(r.k, 12) + 10); }
        var n = C.text(kx, yy, r.v || r.name, { size: 13, maxW: x + w - kx, lh: 18, cls: none ? 't2' : '' });
        yy += n * 18 + 7;
      });
      return yy;
    };
    // 第一排:工商 | 规模 | 工厂
    var top = y + 30, yA1 = kv(c1, head(c1, top, '工商登记'), w1, s.reg);
    var sy = head(c2, top, '规模:它说的,和查得到的'), verified = 0, gaps = [], bw = w2 - 200;
    (s.scale || []).forEach(function (m) {
      var mx = Math.max(m.claim || 0, m.found || 0), f = function (v) { return bw * v / mx; }, fs = m.foundSrc || 'third';
      C.text(c2, sy + 6, m.label, { size: 13, cls: 'w7' });
      if (m.claim != null) { C.rect(c2 + 58, sy - 6, f(m.claim), 11, 'b2'); C.text(c2 + 64 + f(m.claim), sy + 4, fmt(m.claim, m.digits) + (m.unit ? ' ' + m.unit : ''), { size: 12, num: 1, cls: 'tb' }); }
      if (m.found != null) { verified++; C.rect(c2 + 58, sy + 9, f(m.found), 11, SINK[fs]); C.text(c2 + 64 + f(m.found), sy + 19, fmt(m.found, m.digits) + (m.unit ? ' ' + m.unit : '') + (m.claim ? ' · ' + Math.round(m.found / m.claim * 100) + '%' + (m.found / m.claim < 0.8 ? ' 对不上' : '') : ''), { size: 12, cls: 'w7 ' + (m.claim && m.found / m.claim < 0.8 ? 'tb' : fs === 'ours' ? 'ta' : '') }); if (m.claim) gaps.push({ label: m.label, pct: Math.round(m.found / m.claim * 100) }); }
      else { C.raw('k', '<rect x="' + r1(c2 + 58) + '" y="' + r1(sy + 9) + '" width="' + r1(bw * 0.5) + '" height="11" class="fn sk2" stroke-width="1" stroke-dasharray="3 3"/>'); C.text(c2 + 64 + bw * 0.5, sy + 19, '没查到', { size: 12, cls: 't2' }); }
      var sn = m.src ? C.text(c2 + 58, sy + 37, m.src, { size: 12, cls: 't2', maxW: w2 - 58, lh: 16 }) : 0;
      sy += 34 + sn * 16 + 12;
    });
    var yA3 = kv(c3, head(c3, top, '工厂'), w3, s.plant), yA = Math.max(yA1, sy, yA3) + 4;
    C.line(c2 - gap / 2, y + 12, c2 - gap / 2, yA - 4, 'sr', { sw: 1 }); C.line(c3 - gap / 2, y + 12, c3 - gap / 2, yA - 4, 'sr', { sw: 1 });
    C.line(0, yA, W, yA, 'sr', { sw: 1 });
    // 第二排:本事 | 给谁做过 | 要当心的
    var topB = yA + 30, capOk = 0, capSelf = 0;
    (s.caps || []).forEach(function (c) { if (c.src === 'third' || c.src === 'ours') capOk++; else if (c.src === 'self') capSelf++; });
    var yB = Math.max(kv(c1, head(c1, topB, '本事'), w1, s.caps), kv(c2, head(c2, topB, '给谁做过'), w2, s.clients), kv(c3, head(c3, topB, '要当心的', 'tb'), w3, s.risks)) + 4;
    C.line(c2 - gap / 2, yA + 12, c2 - gap / 2, yB - 4, 'sr', { sw: 1 }); C.line(c3 - gap / 2, yA + 12, c3 - gap / 2, yB - 4, 'sr', { sw: 1 });
    var by = yB;
    if (s.years && s.years.length) {
      C.line(0, by, W, by, 'sr', { sw: 1 });
      var ys = s.years.map(function (e) { return e.y; }), y0 = minOf(ys), y1 = Math.max(maxOf(ys), s.now || 0), tx = function (v) { return 30 + (W - 60) * (v - y0) / ((y1 - y0) || 1); }, ty = by + 36;
      C.line(30, ty, W - 30, ty, 'sk', { sw: 2 });
      s.years.forEach(function (e, i) { var x = tx(e.y); C.circle(x, ty, 5, e.ink || 'k', { pl: 'o' }); C.text(x, ty - 12, String(e.y), { size: 12, anchor: 'middle', num: 1, cls: 'w7' }); C.text(x, ty + 22, e.label, { size: 12, anchor: i === 0 ? 'start' : x > W - 100 ? 'end' : 'middle', cls: 't2' }); });
      if (s.now) { C.line(tx(s.now), ty - 6, tx(s.now), ty + 6, 'sk', { sw: 2 }); }
      by = ty + 34;
    }
    C.h = by + 4;
    return C.done({ total: total, backed: backed, backedPct: pct, bySrc: cnt, claims: (s.scale || []).length, verified: verified, gaps: gaps, capOk: capOk, capSelf: capSelf, caps: (s.caps || []).length,
      highRisks: (s.risks || []).filter(function (r) { return r.level === 'high'; }).length, age: s.years && s.now ? s.now - minOf(s.years.map(function (e) { return e.y; })) : null });
  };

  // 余量尺:每一项离那条线还有多远。线左边是有余量(靛),右边是过线(朱);条的长度就是差多少
  //   rows: [{ name, value }](value 已经是「减去线」之后的差),或给 at + line.at 两个日期由这里算天数
  CH.margin = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), words = s.words || { under: '余', over: '超' }, unit = s.unit || '';
    var rows = s.rows.map(function (r) { return { name: r.name, note: r.note, v: r.value != null ? r.value : day(r.at) - day(s.line.at) }; });
    var padL = maxOf(rows.map(function (r) { return Math.max(tw(r.name, 14), tw(r.note || '', 12)); })) + 18, padR = 24, top = 50, rh = 46;
    var lo = Math.min(0, minOf(rows.map(function (r) { return r.v; }))), hi = Math.max(0, maxOf(rows.map(function (r) { return r.v; }))), span = (hi - lo) || 1, labW = 110;
    var x0 = padL + labW, x1 = W - padR - labW, sx = function (v) { return x0 + (x1 - x0) * (v - lo) / span; }, zx = sx(0), bottom = top + rows.length * rh;
    C.rect(x0 - labW + 10, top - 8, zx - (x0 - labW + 10), bottom - top + 8, 'a3', { pl: 'k' });
    C.text(x0 - labW + 20, top - 16, '← 线内,有余量', { size: 12, cls: 'ta w7' }); C.text(W - padR, top - 16, '过线 →', { size: 12, cls: 'tb w7', anchor: 'end' });
    rows.forEach(function (r, i) {
      var y = top + i * rh + rh / 2, over = r.v > 0, x = sx(r.v);
      C.text(padL - 10, y - (r.note ? 3 : -5), r.name, { size: 14, cls: 'w7', anchor: 'end' });
      if (r.note) C.text(padL - 10, y + 14, r.note, { size: 12, cls: 't2', anchor: 'end' });
      if (r.v !== 0) C.rect(Math.min(zx, x), y - 9, Math.abs(x - zx), 18, over ? 'bi' : 'a');
      C.circle(x, y, 6, over ? 'bi' : 'a', { pl: 'o' });
      C.text(over ? x + 12 : x - 12, y + 5, r.v === 0 ? '正好压线' : (over ? words.over : words.under) + ' ' + fmt(Math.abs(r.v), s.digits) + (unit ? ' ' + unit : ''), { size: 14, cls: 'w7 ' + (over ? 'tb' : 'ta'), anchor: over ? 'start' : 'end', num: 0 });
    });
    C.line(zx, top - 30, zx, bottom + 6, 'sk', { sw: 2.5, pl: 'o' });
    C.text(zx, bottom + 24, s.line.label, { size: 13, cls: 'w7', anchor: 'middle' });
    C.h = bottom + 36;
    var under = rows.filter(function (r) { return r.v <= 0; }), overs = rows.filter(function (r) { return r.v > 0; });
    var tight = under.length ? under.reduce(function (a, b) { return a.v >= b.v ? a : b; }) : null, worst = overs.length ? overs.reduce(function (a, b) { return a.v >= b.v ? a : b; }) : null;
    return C.done({ over: overs.map(function (r) { return r.name; }), under: under.map(function (r) { return r.name; }), tightest: tight && tight.name, tightestBy: tight ? -tight.v : null, worst: worst && worst.name, worstBy: worst ? worst.v : null, least: overs.length ? overs.reduce(function (a, b) { return a.v <= b.v ? a : b; }).name : null, leastBy: overs.length ? minOf(overs.map(function (r) { return r.v; })) : null, roomiest: under.length ? under.reduce(function (a, b) { return a.v <= b.v ? a : b; }).name : null });
  };

  // 14 风险折成钱:每条风险出事的话每台多花多少。填得越实越可能出事;和每台毛利比,哪几条吃得掉毛利
  CH.exposure = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), rows = s.risks.slice().sort(function (a, b) { return b.cost - a.cost; }), padL = nameW(rows, 14) + 18, padR = 120, bh = 26, gap = 12, top = 44;
    var inkOf = { high: 'bi', mid: 'b2', low: 'n' }, zh = { high: '很可能', mid: '有可能', low: '不太会' };
    var max = niceMax(maxOf(rows.map(function (r) { return r.cost; }).concat(s.margin ? [s.margin.value] : [])) * 1.03), x0 = padL, x1 = W - padR, sx = function (v) { return x0 + (x1 - x0) * v / max; };
    legend(C, x0, 20, ['high', 'mid', 'low'].map(function (k) { return { label: zh[k], ink: inkOf[k] }; }), W - x0);
    var bottom = top + rows.length * (bh + gap) - gap + 10, likely = 0, eats = [];
    axisX(C, x0, x1, top - 4, bottom, max, s.unit);
    rows.forEach(function (r, i) {
      var y = top + i * (bh + gap);
      if (r.p !== 'low') likely += r.cost;
      if (s.margin && r.cost >= s.margin.value) eats.push(r.name);
      C.text(x0 - 10, y + bh / 2, r.name, { size: 14, anchor: 'end', mid: 1, cls: r.p === 'high' ? 'w7' : '' });
      C.rect(x0, y, sx(r.cost) - x0, bh, inkOf[r.p] || 'n');
      C.text(sx(r.cost) + 8, y + bh / 2, '+' + fmt(r.cost, s.digits), { size: 14, num: 1, mid: 1, cls: 'w7' });
    });
    if (s.margin) { C.line(sx(s.margin.value), top - 8, sx(s.margin.value), bottom, 'sa', { sw: 2, dash: '5 3', pl: 'o' }); C.text(sx(s.margin.value), bottom + 36, s.margin.label + ' ' + fmt(s.margin.value, s.digits), { size: 13, anchor: 'middle', cls: 'ta w7' }); }
    C.text(x0, bottom + 58, '很可能和有可能的几条要是都发生:每台多 ' + fmt(likely, s.digits) + (s.unit ? ' ' + s.unit : '') + (s.margin ? ',是' + s.margin.label + '的 ' + Math.round(likely / s.margin.value * 100) + '%' : ''), { size: 13, cls: 'w7' });
    C.h = bottom + 70;
    return C.done({ likely: likely, likelyPct: s.margin ? Math.round(likely / s.margin.value * 100) : null, top: rows[0].name, eats: eats });
  };

  // 15 关系和流程:节点按列、行摆,连线走直角
  CH.flow = function (s) {
    var W = s.w || 860, cols = 1 + maxOf(s.nodes.map(function (n) { return n.col; })), rows = 1 + maxOf(s.nodes.map(function (n) { return (n.row || 0) + (n.rows || 1) - 1; }));
    var gapX = s.gapX || 56, nw = Math.min(s.nodeW || 220, (W - gapX * (cols - 1)) / cols), nh = s.nodeH || 62, gapY = s.gapY || 34, top = s.heads ? 34 : 6;
    var x0 = (W - (cols * nw + (cols - 1) * gapX)) / 2, C = new Canvas(W, top + rows * nh + (rows - 1) * gapY + 10), at = {};
    (s.heads || []).forEach(function (h, i) { C.text(x0 + i * (nw + gapX) + nw / 2, 16, h, { size: 12, anchor: 'middle', cls: 't2 w7' }); });
    s.nodes.forEach(function (n) {
      var x = x0 + n.col * (nw + gapX), y = top + (n.row || 0) * (nh + gapY), h = (n.rows || 1) * nh + ((n.rows || 1) - 1) * gapY;
      at[n.id] = C.box(x, y, nw, h, n.label, { ink: n.ink || 'n', sub: n.sub, bar: n.bar });
    });
    (s.links || []).forEach(function (l) {
      var a = at[l.from], b = at[l.to]; if (!a || !b) throw new Error('flow: 连线指向不存在的节点 ' + l.from + ' → ' + l.to);
      var cls = STROKE[l.ink] || 'sk', vert = Math.abs(a.cx - b.cx) < 1, x1, y1, x2, y2, via;
      if (vert) { var down = b.y > a.y; x1 = x2 = a.cx; y1 = down ? a.y + a.h : a.y; y2 = down ? b.y : b.y + b.h; }
      else { var right = b.x > a.x; x1 = right ? a.x + a.w : a.x; x2 = right ? b.x : b.x + b.w; y1 = a.cy; y2 = b.cy; via = Math.abs(y1 - y2) > 1 ? 'mid' : null; }
      C.arrow(x1, y1, x2, y2, cls, { via: via, dash: l.dash ? '5 4' : null });
      if (l.label) C.text(vert ? x1 + 8 : (x1 + x2) / 2, vert ? (y1 + y2) / 2 + 4 : (via ? y2 : y1) - 7, l.label, { size: 12, anchor: vert ? 'start' : 'middle', cls: TEXT[l.ink] != null && l.ink ? TEXT[l.ink] : 't2' });
    });
    return C.done({ nodes: s.nodes.length, links: (s.links || []).length });
  };

  // 16 大数字:一排最多五个,每个带一句它跟什么比
  CH.kpi = function (s) {
    var W = s.w || 860, n = s.items.length, cw = W / n, C = new Canvas(W, 128);
    C.line(0, 2, W, 2, 'sk', { sw: 3 });
    s.items.forEach(function (it, i) {
      var x = i * cw + (i ? 16 : 0), cls = TEXT[it.ink] || '';
      if (i) C.line(i * cw, 14, i * cw, 118, 'sr', { sw: 1 });
      var v = typeof it.value === 'number' ? fmt(it.value, it.digits) : String(it.value), vs = it.size || 40;
      C.text(x, 58, v, { size: vs, num: 1, cls: ('w7 ' + cls).trim() });
      if (it.unit) C.text(x + tw(v, vs) * 1.1 + 6, 58, it.unit, { size: 14, cls: cls });
      C.text(x, 84, it.label, { size: 14, cls: 'w7', maxW: cw - 24 });
      if (it.note) C.text(x, 106, it.note, { size: 12, cls: 't2', maxW: cw - 24, lh: 16 });
    });
    return C.done({});
  };

  // 17 横条:一组数排个序。ref 是一条参照线;src 在行尾标这个数有多硬
  CH.bars = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), rows = s.sort ? s.rows.slice().sort(function (a, b) { return s.sort === 'asc' ? a.value - b.value : b.value - a.value; }) : s.rows;
    var padL = nameW(rows, 14) + 18, padR = 170, bh = 26, gap = 12, top = 16;
    var max = niceMax(maxOf(rows.map(function (r) { return r.value; }).concat(s.ref ? [s.ref.value] : [])) * 1.02), x0 = padL, x1 = W - padR;
    var bottom = top + rows.length * (bh + gap) - gap + 8, sx = function (v) { return x0 + (x1 - x0) * v / max; };
    axisX(C, x0, x1, top - 4, bottom, max, s.unit);
    rows.forEach(function (r, i) {
      var y = top + i * (bh + gap), ink = r.ink || 'a3';
      C.text(x0 - 10, y + bh / 2, r.name, { size: 14, anchor: 'end', mid: 1, cls: r.bold ? 'w7' : '' });
      C.rect(x0, y, sx(r.value) - x0, bh, ink);
      C.text(sx(r.value) + 8, y + bh / 2, fmt(r.value, s.digits), { size: 14, num: 1, mid: 1, cls: 'w7' });
      if (r.note) C.text(sx(r.value) + 16 + tw(fmt(r.value, s.digits), 14), y + bh / 2, r.note, { size: 12, mid: 1, cls: r.noteInk === 'b' ? 'tb w7' : 't2' });
      if (r.src) C.glyph(W - 26, y + bh / 2 - 8, r.src);
    });
    if (s.ref) { C.line(sx(s.ref.value), top - 8, sx(s.ref.value), bottom, 'sbi', { sw: 2, dash: '5 3', pl: 'o' }); C.text(sx(s.ref.value), bottom + 36, s.ref.label + ' ' + fmt(s.ref.value, s.digits), { size: 13, anchor: 'middle', cls: 'tb w7' }); }
    C.h = bottom + (s.ref ? 46 : 28);
    var vs = rows.map(function (r) { return r.value; });
    return C.done({ max: maxOf(vs), min: minOf(vs), order: rows.map(function (r) { return r.name; }) });
  };

  // 18 哑铃:每一行两个数,已有的(靛)和新听到的(朱),中间那段是差
  CH.dumbbell = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), padL = nameW(s.rows, 14) + 18, padR = 130, rh = 44, top = 44, all = [];
    s.rows.forEach(function (r) { all.push(r.a, r.b); });
    var lo = s.min != null ? s.min : 0, max = niceMax(maxOf(all) * 1.04), x0 = padL, x1 = W - padR, sx = function (v) { return x0 + (x1 - x0) * (v - lo) / (max - lo); };
    legend(C, x0, 20, [{ label: s.aLabel || '已有', ink: 'a', dot: 1 }, { label: s.bLabel || '新听到', ink: 'bi', dot: 1 }], W);
    var bottom = top + s.rows.length * rh, diffs = [];
    axisX(C, x0, x1, top - 6, bottom, max, s.unit, 4, lo);
    s.rows.forEach(function (r, i) {
      var y = top + i * rh + rh / 2, d = r.b - r.a; diffs.push(d);
      C.text(x0 - 10, y, r.name, { size: 14, anchor: 'end', mid: 1 });
      C.line(sx(r.a), y, sx(r.b), y, 'sk', { sw: 3 });
      C.circle(sx(r.a), y, 7, 'a'); C.circle(sx(r.b), y, 7, 'bi');
      var worse = s.lowerBetter === false ? d < 0 : d > 0;
      C.text(Math.max(sx(r.a), sx(r.b)) + 14, y, d === 0 ? '一样' : signed(d, s.digits) + (s.unit ? ' ' + s.unit : ''), { size: 14, num: 1, mid: 1, cls: d === 0 ? 't2' : worse ? 'tb w7' : 'ta w7' });
    });
    C.h = bottom + 30;
    return C.done({ diffs: diffs, total: sum(diffs), worse: diffs.filter(function (d) { return s.lowerBetter === false ? d < 0 : d > 0; }).length });
  };

  // 19 区间:每家报的是一个范围时。mark 是最可能的那个数
  CH.range = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), padL = nameW(s.rows, 14) + 56, padR = 60, rh = 46, top = 22;
    var his = s.rows.map(function (r) { return r.hi; }).concat(s.limit ? [s.limit.value] : []), lo = s.min != null ? s.min : 0, max = niceMax(maxOf(his) * 1.03);
    var x0 = padL, x1 = W - padR, sx = function (v) { return x0 + (x1 - x0) * (v - lo) / (max - lo); }, bottom = top + s.rows.length * rh;
    axisX(C, x0, x1, top - 4, bottom, max, s.unit, 4, lo);
    s.rows.forEach(function (r, i) {
      var y = top + i * rh + rh / 2;
      C.text(x0 - 48, y, r.name, { size: 14, anchor: 'end', mid: 1, cls: 'w7' });
      C.rect(sx(r.lo), y - 9, sx(r.hi) - sx(r.lo), 18, r.ink || 'a2');
      C.text(sx(r.lo) - 6, y, fmt(r.lo), { size: 12, num: 1, mid: 1, anchor: 'end', cls: 't2' });
      C.text(sx(r.hi) + 6, y, fmt(r.hi), { size: 12, num: 1, mid: 1, cls: 't2' });
      if (r.mark != null) { C.line(sx(r.mark), y - 14, sx(r.mark), y + 14, 'sk', { sw: 3, pl: 'o' }); C.text(sx(r.mark), y - 18, fmt(r.mark), { size: 12, num: 1, anchor: 'middle', cls: 'w7' }); }
    });
    if (s.limit) { C.line(sx(s.limit.value), top - 4, sx(s.limit.value), bottom, 'sbi', { sw: 2, dash: '5 3', pl: 'o' }); C.text(sx(s.limit.value), bottom + 36, s.limit.label + ' ' + fmt(s.limit.value), { size: 13, anchor: 'middle', cls: 'tb w7' }); }
    C.h = bottom + (s.limit ? 46 : 28);
    return C.done({ under: s.limit ? s.rows.filter(function (r) { return r.hi <= s.limit.value; }).map(function (r) { return r.name; }) : null, straddle: s.limit ? s.rows.filter(function (r) { return r.lo <= s.limit.value && r.hi > s.limit.value; }).map(function (r) { return r.name; }) : null });
  };

  // 20 敏感度:每次只改一项,看结论的数变多少;跨度大的排上面。越过 flip 线的那一项就是最弱的一步
  CH.tornado = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), rows = s.rows.slice().sort(function (a, b) { return Math.abs(b.hi - b.lo) - Math.abs(a.hi - a.lo); });
    var padL = maxOf(rows.map(function (r) { return Math.max(tw(r.name, 14), tw(r.sub || '', 12)); })) + 60, padR = 60, rh = 46, top = 44;
    var vals = [s.base]; rows.forEach(function (r) { vals.push(r.lo, r.hi); }); if (s.flip) vals.push(s.flip.value);
    var mn = minOf(vals), mx = maxOf(vals), lo = mn, hi = mx;
    var x0 = padL, x1 = W - padR, sx = function (v) { return x0 + (x1 - x0) * (v - lo) / (hi - lo); }, bottom = top + rows.length * rh, crossing = [];
    C.line(sx(s.base), top - 10, sx(s.base), bottom + 4, 'sk', { sw: 1.5, pl: 'o' });
    C.text(sx(s.base), top - 18, (s.baseLabel || '现在') + ' ' + fmt(s.base, s.digits), { size: 13, anchor: 'middle', cls: 'w7' });
    rows.forEach(function (r, i) {
      var y = top + i * rh + rh / 2, a = Math.min(r.lo, r.hi), b = Math.max(r.lo, r.hi);
      var cross = s.flip && (s.flip.below ? a < s.flip.value : b > s.flip.value);
      if (cross) crossing.push(r.name);
      C.text(x0 - 52, y - (r.sub ? 8 : 0), r.name, { size: 14, anchor: 'end', mid: 1, cls: cross ? 'w7' : '' });
      if (r.sub) C.text(x0 - 52, y + 10, r.sub, { size: 12, anchor: 'end', mid: 1, cls: 't2' });
      C.rect(sx(a), y - 11, sx(s.base) - sx(a), 22, 'a3'); C.rect(sx(s.base), y - 11, sx(b) - sx(s.base), 22, cross ? 'b' : 'b3');
      C.text(sx(a) - 6, y, fmt(a, s.digits), { size: 12, num: 1, mid: 1, anchor: 'end', cls: 't2' });
      C.text(sx(b) + 6, y, fmt(b, s.digits), { size: 12, num: 1, mid: 1, cls: cross ? 'tb w7' : 't2' });
    });
    if (s.flip) { C.line(sx(s.flip.value), top - 10, sx(s.flip.value), bottom + 4, 'sbi', { sw: 2, dash: '5 3', pl: 'o' }); C.text(sx(s.flip.value), bottom + 24, s.flip.label + ' ' + fmt(s.flip.value, s.digits), { size: 13, anchor: sx(s.flip.value) > W - 160 ? 'end' : 'middle', cls: 'tb w7' }); }
    C.h = bottom + 36;
    return C.done({ order: rows.map(function (r) { return r.name; }), widest: rows[0].name, widestSpan: Math.abs(rows[0].hi - rows[0].lo), crossing: crossing });
  };

  // 21 倒推:从目标售价一层层扣,剩下的是成本上限;再和现在的成本比,差多少由这里算
  CH.budget = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), padL = 100, padR = 80, x0 = padL, x1 = W - padR, bh = 40;
    var cuts = s.cuts.map(function (c) { return { label: c.label, value: c.pct != null ? s.price * c.pct / 100 : c.value, pct: c.pct }; });
    var cutSum = sum(cuts.map(function (c) { return c.value; })), ceiling = s.price - cutSum, gap = s.current.value - ceiling;
    var max = Math.max(s.price, s.current.value) * 1.02, sx = function (v) { return x0 + (x1 - x0) * v / max; }, y1 = 46, y2 = y1 + bh + 78;
    C.text(x0 - 10, y1 + bh / 2, s.priceLabel || '目标售价', { size: 14, anchor: 'end', mid: 1, cls: 'w7' });
    C.rect(x0, y1, sx(ceiling) - x0, bh, 'a'); C.text(x0 + 10, y1 + bh / 2, '成本上限 ' + fmt(ceiling), { size: 14, mid: 1, cls: 'ton w7' });
    var acc = ceiling, inks = ['k2', 'n', 'k3'];
    cuts.forEach(function (c, i) {
      C.rect(sx(acc), y1, sx(acc + c.value) - sx(acc), bh, inks[i % 3]);
      C.text((sx(acc) + sx(acc + c.value)) / 2, y1 - 10 - (i % 2 ? 16 : 0), c.label + ' ' + fmt(c.value) + (c.pct != null ? '(' + c.pct + '%)' : ''), { size: 12, anchor: 'middle', cls: 't2' });
      acc += c.value;
    });
    C.text(sx(s.price) + 8, y1 + bh / 2, fmt(s.price), { size: 15, num: 1, mid: 1, cls: 'w7' });
    C.text(x0 - 10, y2 + bh / 2, s.current.label || '现在的成本', { size: 14, anchor: 'end', mid: 1, cls: 'w7' });
    C.rect(x0, y2, sx(Math.min(ceiling, s.current.value)) - x0, bh, 'a3');
    if (gap > 0) C.rect(sx(ceiling), y2, sx(s.current.value) - sx(ceiling), bh, 'b');
    C.text(sx(s.current.value) + 8, y2 + bh / 2, fmt(s.current.value), { size: 15, num: 1, mid: 1, cls: 'w7' });
    C.line(sx(ceiling), y1 + bh, sx(ceiling), y2 + bh + 10, 'sk', { sw: 1.5, dash: '4 3', pl: 'o' });
    var gy = y1 + bh + 42;
    if (gap > 0) { C.line(sx(ceiling), gy, sx(s.current.value), gy, 'sbi', { sw: 2, pl: 'o' }); C.line(sx(s.current.value), gy - 6, sx(s.current.value), y2, 'sbi', { sw: 1.5, pl: 'o' }); C.text(sx(s.current.value) + 8, gy + 5, '超 ' + fmt(gap) + (s.unit ? ' ' + s.unit : ''), { size: 15, cls: 'tb w9' }); }
    else C.text(sx(ceiling) + 8, gy + 5, '还余 ' + fmt(-gap) + (s.unit ? ' ' + s.unit : ''), { size: 15, cls: 'ta w9' });
    var n = C.text(x0, y2 + bh + 30, '算法:' + (s.priceLabel || '目标售价') + ' ' + fmt(s.price) + ' − ' + cuts.map(function (c) { return c.label + ' ' + fmt(c.value); }).join(' − ') + ' = 成本上限 ' + fmt(ceiling), { size: 12, cls: 't2', maxW: W - x0 - 10 });
    C.h = y2 + bh + 30 + n * 17;
    return C.done({ ceiling: ceiling, gap: gap, gapPct: r1(gap / ceiling * 100), cutSum: cutSum });
  };

  // 22 会议时间去哪了:一根条按议题切开,哪段最长、落在什么结果上
  CH.agenda = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), total = sum(s.items.map(function (b) { return b.min; })), x = 0, y = 34, bh = 44, longest = s.items[0];
    var inkOf = { consensus: 'ab', lean: 'a3', split: 'b', open: 'n' }, slots = [], byMark = {};
    s.items.forEach(function (it) {
      var w = W * it.min / total; if (it.min > longest.min) longest = it;
      byMark[it.mark || 'open'] = (byMark[it.mark || 'open'] || 0) + it.min;
      C.rect(x, y, w, bh, inkOf[it.mark] || 'n'); C.line(x, y - 6, x, y + bh + 6, 'sk', { sw: 1.5, pl: 'o' });
      slots.push({ it: it, x: x, w: w }); x += w;
    });
    C.line(W, y - 6, W, y + bh + 6, 'sk', { sw: 1.5, pl: 'o' });
    var rowY = [y + bh + 28, y + bh + 76, y + bh + 124], lastEnd = [-99, -99, -99], maxY = 0;
    slots.forEach(function (sl) {
      var lw = Math.max(tw(sl.it.name, 13), tw(sl.it.min + ' 分钟', 12) + 30), row = sl.x >= lastEnd[0] + 12 ? 0 : sl.x >= lastEnd[1] + 12 ? 1 : 2, ly = rowY[row], lx = Math.min(sl.x + 4, W - lw);
      C.line(sl.x + 1, y + bh + 6, sl.x + 1, ly - 13, 'sr', { sw: 1 });
      C.text(lx, ly, sl.it.name, { size: 13, cls: sl.it === longest ? 'w7' : '' });
      var gw = C.glyph(lx, ly + 6, sl.it.mark || 'open', 0.9);
      C.text(lx + gw + 5, ly + 18, sl.it.min + ' 分钟', { size: 12, cls: 't2', num: 1 });
      lastEnd[row] = lx + lw; maxY = Math.max(maxY, ly + 26);
    });
    C.text(0, 18, '全长 ' + total + ' 分钟', { size: 12, cls: 't2' });
    var lx = 110; ['consensus', 'lean', 'split', 'open'].forEach(function (k) { C.rect(lx, 8, 14, 12, inkOf[k]); C.text(lx + 19, 19, GLYPH[k].zh, { size: 12, cls: 't2' }); lx += 19 + tw(GLYPH[k].zh, 12) + 16; });
    C.h = maxY + 6;
    return C.done({ total: total, longest: longest.name, longestMin: longest.min, longestPct: Math.round(longest.min / total * 100), unsettledMin: (byMark.split || 0) + (byMark.open || 0), unsettledPct: Math.round(((byMark.split || 0) + (byMark.open || 0)) / total * 100) });
  };

  // 23 两股线:每个议题两条线,靛是我方、朱是对方。开头隔多远是起初分歧多大;
  //    谈拢了两条线并成一条紫线,没谈拢就各走各的。start / end 取 0(一致)到 2(差很远)
  CH.converge = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), topicW = maxOf(s.rows.map(function (r) { return tw(r.topic, 14); })) + 18, noteW = s.noteW || 250, x0 = topicW, x1 = W - noteW - 46, rh = 64, top = 40, u = 11, tally = {}, moved = 0;
    C.text(x0, 16, '会前', { size: 12, cls: 't2' }); C.text(x1, 16, '散会时', { size: 12, cls: 't2', anchor: 'end' });
    C.circle(x0 + 60, 12, 5, 'a'); C.text(x0 + 70, 16, s.left || '我方', { size: 12, cls: 't2' }); C.circle(x0 + 70 + tw(s.left || '我方', 12) + 16, 12, 5, 'b'); C.text(x0 + 80 + tw(s.left || '我方', 12) + 16, 16, s.right || '对方', { size: 12, cls: 't2' });
    s.rows.forEach(function (r, i) {
      var cy = top + i * rh + rh / 2, gs = r.start * u, ge = r.end * u, mx = (x0 + x1) / 2, merge = x1 - (x1 - x0) * 0.3;
      tally[r.mark] = (tally[r.mark] || 0) + 1; if (r.end < r.start) moved++;
      C.line(0, top + i * rh, W, top + i * rh, 'sr', { sw: 1 });
      C.text(0, cy, r.topic, { size: 14, cls: 'w7', mid: 1 });
      var strand = function (sign, cls, dash) {
        var endX = ge === 0 ? merge : x1;
        C.path('M' + x0 + ' ' + r1(cy + sign * gs) + 'C' + r1(mx) + ' ' + r1(cy + sign * gs) + ' ' + r1(mx) + ' ' + r1(cy + sign * ge) + ' ' + r1(endX) + ' ' + r1(cy + sign * ge), cls + ' fn', { sw: 3, cap: 'round', dash: dash });
      };
      var dashed = r.mark === 'open' ? '2 6' : null;
      strand(-1, 'sa', dashed); strand(1, 'sb', r.mark === 'lean' ? '7 5' : dashed);
      C.circle(x0, cy - gs, 5, 'a'); C.circle(x0, cy + gs, 5, 'b');
      if (ge === 0) C.line(merge, cy, x1, cy, 'sab', { sw: 5, cap: 'round' });
      var gw = GLYPH[r.mark].w * 1.5;
      C.glyph(x1 + 14, cy - 12, r.mark, 1.5);
      C.text(x1 + 22 + gw, cy - (r.note ? 9 : 0), GLYPH[r.mark].zh, { size: 13, cls: 'w7', mid: 1 });
      if (r.note) C.text(x1 + 22 + gw, cy + 10, r.note, { size: 12, cls: 't2', mid: 1 });
    });
    var by = top + s.rows.length * rh;
    C.line(0, by, W, by, 'sk');
    C.text(0, by + 22, ['consensus', 'lean', 'split', 'open'].filter(function (k) { return tally[k]; }).map(function (k) { return GLYPH[k].zh + ' ' + tally[k] + ' 条'; }).join(' · ') + ' · 会上谈近了的 ' + moved + ' 条', { size: 13, cls: 'w7' });
    C.h = by + 34;
    return C.done({ tally: tally, moved: moved, total: s.rows.length });
  };

  // 24 谁主张什么:左边一方、右边一方,中间的标记说这件事落在哪一档。各档几条由这里数
  CH.stance = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), midW = 130, topicW = s.topicW || 120, sideW = (W - midW - topicW) / 2, y = 40, tally = {};
    C.rect(topicW, 0, sideW - 10, 4, 'a'); C.text(topicW, 24, s.left, { size: 15, cls: 'w9 ta' });
    C.rect(topicW + sideW + midW + 10, 0, sideW - 10, 4, 'b'); C.text(W, 24, s.right, { size: 15, cls: 'w9 tb', anchor: 'end' });
    s.rows.forEach(function (r) {
      var ll = wrap(r.l, 13, sideW - 24), rl = wrap(r.r, 13, sideW - 24), h = Math.max(ll.length, rl.length, 2) * 19 + 26, cx = topicW + sideW + midW / 2, cy = y + h / 2;
      tally[r.mark] = (tally[r.mark] || 0) + 1;
      C.line(0, y, W, y, 'sr', { sw: 1 });
      C.text(0, cy, r.topic, { size: 14, cls: 'w7', vmid: 1, maxW: topicW - 10, lh: 19 });
      C.text(topicW, cy, ll, { size: 13, vmid: 1, lh: 19 });
      C.text(W, cy, rl, { size: 13, vmid: 1, lh: 19, anchor: 'end' });
      var sc = 1.7, gw = GLYPH[r.mark].w * sc;
      C.glyph(cx - gw / 2, cy - 16 * sc / 2 - 8, r.mark, sc);
      C.text(cx, cy + 20, GLYPH[r.mark].zh, { size: 12, anchor: 'middle', cls: 'w7' });
      y += h;
    });
    C.line(0, y, W, y, 'sk');
    C.text(W / 2, y + 22, ['consensus', 'lean', 'split', 'open'].filter(function (k) { return tally[k]; }).map(function (k) { return GLYPH[k].zh + ' ' + tally[k] + ' 条'; }).join(' · '), { size: 13, anchor: 'middle', cls: 'w7' });
    C.h = y + 34;
    return C.done({ tally: tally, rows: s.rows.length });
  };

  // 25 风险图(常规画法):可能性 × 影响,三档乘三档。右上角那几条先管
  CH.riskmap = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), gw = 126, gh = 78, L = 64, T = 12, names = ['低', '中', '高'], listX = L + gw * 3 + 34, cells = {}, high = 0;
    for (var i = 0; i < 3; i++) for (var p = 0; p < 3; p++) {
      var score = (i + 1) * (p + 1);
      C.rect(L + p * gw, T + (2 - i) * gh, gw, gh, score >= 6 ? 'b3' : score >= 3 ? 'k3' : 'n');
      C.raw('k', '<rect x="' + (L + p * gw) + '" y="' + (T + (2 - i) * gh) + '" width="' + gw + '" height="' + gh + '" class="fn sc" stroke-width="2"/>');
    }
    names.forEach(function (n, k) { C.text(L + k * gw + gw / 2, T + 3 * gh + 18, n, { size: 12, anchor: 'middle', cls: 't2' }); C.text(L - 10, T + (2 - k) * gh + gh / 2, n, { size: 12, anchor: 'end', mid: 1, cls: 't2' }); });
    C.text(L + gw * 1.5, T + 3 * gh + 38, '发生的可能性 →', { size: 13, anchor: 'middle', cls: 'w7' });
    C.vtext(16, T + gh * 1.5, '影响 →', { size: 13, anchor: 'middle', cls: 'w7' });
    var sorted = s.risks.map(function (r, idx) { return { r: r, n: idx + 1, score: r.p * r.i }; });
    sorted.forEach(function (o) {
      var key = o.r.p + '-' + o.r.i, k = cells[key] = (cells[key] || 0) + 1, hi = o.score >= 6; if (hi) high++;
      var cx = L + (o.r.p - 1) * gw + 26 + ((k - 1) % 3) * 34, cy = T + (3 - o.r.i) * gh + 26 + Math.floor((k - 1) / 3) * 30;
      C.circle(cx, cy, 12, hi ? 'bi' : 'k', { pl: 'o' }); C.text(cx, cy, String(o.n), { size: 13, anchor: 'middle', mid: 1, num: 1, cls: 'ton w7' });
    });
    var ly = T + 12;
    sorted.slice().sort(function (a, b) { return b.score - a.score; }).forEach(function (o) {
      var hi = o.score >= 6;
      C.circle(listX + 10, ly, 10, hi ? 'bi' : 'k', { pl: 'o' }); C.text(listX + 10, ly, String(o.n), { size: 12, anchor: 'middle', mid: 1, num: 1, cls: 'ton w7' });
      ly += C.text(listX + 28, ly + 5, o.r.name, { size: 13, cls: hi ? 'w7' : '', maxW: W - listX - 30, lh: 18 }) * 18 + 12;
    });
    C.h = Math.max(T + 3 * gh + 48, ly);
    return C.done({ high: high, total: s.risks.length });
  };

  // 26 折线:一个数随时间或数量怎么变。最后一个点标数
  CH.line = function (s) {
    var W = s.w || 860, H = s.h || 320, C = new Canvas(W, H), L = 62, R = W - 130, T = 26, B = H - 42, n = s.x.length, all = [];
    s.series.forEach(function (se) { se.values.forEach(function (v) { if (v != null) all.push(v); }); });
    if (s.ref) all.push(s.ref.value);
    var lo = s.min != null ? s.min : 0, max = niceMax(maxOf(all) * 1.04), sx = function (i) { return L + (R - L) * i / (n - 1); }, sy = function (v) { return B - (B - T) * (v - lo) / (max - lo); };
    ticks(max - lo, 4).forEach(function (v) { var y = sy(lo + v); C.line(L, y, R, y, v ? 'sr' : 'sk', { sw: v ? 1 : 1.5 }); C.text(L - 8, y, fmt(lo + v, s.digits), { size: 12, anchor: 'end', mid: 1, cls: 't2', num: 1 }); });
    s.x.forEach(function (l, i) { C.text(sx(i), B + 20, l, { size: 12, anchor: 'middle', cls: 't2', num: 1 }); });
    if (s.unit) C.text(L, 12, s.unit, { size: 12, cls: 't2' });
    var ends = [], facts = { last: {}, change: {} };
    s.series.forEach(function (se, k) {
      var ink = se.ink || (k ? 'b' : 'a'), cls = ink === 'a' ? 'sa' : ink === 'b' ? 'sb' : ink === 'ab' ? 'sab' : 'sk', pts = [];
      se.values.forEach(function (v, i) { if (v != null) pts.push([sx(i), sy(v), v]); });
      C.path('M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L'), cls + ' fn', { sw: 2.5, dash: se.dash ? '6 4' : null, cap: 'round' });
      pts.forEach(function (p) { C.circle(p[0], p[1], 4, ink === 'b' ? 'bi' : ink, { pl: 'o' }); });
      var last = pts[pts.length - 1], ey = last[1];
      ends.forEach(function (e) { if (Math.abs(e - ey) < 34) ey = e + (ey >= e ? 34 : -34); }); ends.push(ey);
      facts.last[se.name] = last[2]; facts.change[se.name] = r1((last[2] - pts[0][2]) / pts[0][2] * 100);
      C.text(last[0] + 10, ey - 2, se.name, { size: 13, cls: ('w7 ' + (TEXT[ink] || '')).trim() });
      C.text(last[0] + 10, ey + 14, fmt(last[2], s.digits), { size: 13, num: 1 });
    });
    if (s.ref) { C.line(L, sy(s.ref.value), R, sy(s.ref.value), 'sbi', { sw: 2, dash: '5 3', pl: 'o' }); C.text(L + 6, sy(s.ref.value) - 7, s.ref.label + ' ' + fmt(s.ref.value, s.digits), { size: 13, cls: 'tb w7' }); }
    return C.done(facts);
  };

  // 27 两点坡线:同一件事前后两次的数,谁涨了谁降了
  CH.slope = function (s) {
    var W = s.w || 720, C = new Canvas(W, 10), L = 230, R = W - 230, T = 50, H = s.h || 240, all = [];
    s.rows.forEach(function (r) { all.push(r.a, r.b); });
    var mn = minOf(all), mx = maxOf(all), pad = (mx - mn) * 0.1 || 1, sy = function (v) { return T + H - H * (v - mn + pad) / (mx - mn + pad * 2); };
    C.text(L, 24, s.left, { size: 13, anchor: 'end', cls: 'w7' }); C.text(R, 24, s.right, { size: 13, cls: 'w7' });
    C.line(L, T - 10, L, T + H + 6, 'sk'); C.line(R, T - 10, R, T + H + 6, 'sk');
    var la = [], lb = [], place = function (arr, y) { for (var k = 0; k < 4; k++) arr.forEach(function (e) { if (Math.abs(e - y) < 19) y = e + (y >= e ? 19 : -19); }); arr.push(y); return y; }, up = 0;
    s.rows.forEach(function (r) {
      var rise = r.b > r.a, worse = s.lowerBetter === false ? !rise : rise, same = r.b === r.a, cls = same ? 'sk2' : worse ? 'sb' : 'sa', ink = same ? 'k' : worse ? 'bi' : 'a';
      if (rise) up++;
      C.line(L, sy(r.a), R, sy(r.b), cls, { sw: 2.5 }); C.circle(L, sy(r.a), 5, ink, { pl: 'o' }); C.circle(R, sy(r.b), 5, ink, { pl: 'o' });
      C.text(L - 12, place(la, sy(r.a)), r.name + '  ' + fmt(r.a, s.digits), { size: 13, anchor: 'end', mid: 1 });
      C.text(R + 12, place(lb, sy(r.b)), fmt(r.b, s.digits) + '  ' + (same ? '没变' : signed(r.b - r.a, s.digits)), { size: 13, mid: 1, cls: same ? 't2' : worse ? 'tb w7' : 'ta w7' });
    });
    C.h = T + H + 20;
    return C.done({ diffs: s.rows.map(function (r) { return r.b - r.a; }), up: up });
  };

  // 28 格子图:一共多少件,各占几格。问了多少、答了多少、没查到多少
  CH.waffle = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), total = sum(s.groups.map(function (g) { return g.n; })), per = s.perRow || Math.min(total, 15), cell = Math.min(30, Math.floor((W * 0.54) / per) - 4), gap = 4, k = 0, T = 8;
    s.groups.forEach(function (g) { for (var i = 0; i < g.n; i++, k++) C.rect((k % per) * (cell + gap), T + Math.floor(k / per) * (cell + gap), cell, cell, g.ink || 'n'); });
    var gridH = Math.ceil(total / per) * (cell + gap), lx = per * (cell + gap) + 30, ly = T + 14;
    s.groups.forEach(function (g) {
      C.rect(lx, ly - 12, 16, 16, g.ink || 'n');
      C.text(lx + 24, ly + 2, g.label, { size: 14 });
      C.text(W, ly + 2, g.n + ' · ' + Math.round(g.n / total * 100) + '%', { size: 14, anchor: 'end', num: 1, cls: 'w7' });
      ly += 28;
    });
    C.text(lx, ly + 6, '共 ' + total + (s.unit || ' 项'), { size: 13, cls: 't2' });
    C.h = Math.max(T + gridH, ly + 16);
    return C.done({ total: total, shares: s.groups.map(function (g) { return Math.round(g.n / total * 100); }) });
  };

  // 29 这笔账有多硬:每一行的数从哪来。条的填法就是来源的硬度,硬数占总额多少由这里算
  CH.hardness = function (s) {
    var W = s.w || 860, C = new Canvas(W, 10), order = ['written', 'oral', 'retail', 'old', 'derived'], inkOf = { written: 'k', oral: 'a', retail: 'a2', old: 'b3', derived: 'n' };
    var padL = nameW(s.rows, 14) + 18, padR = 190, bh = 24, gap = 10, top = 144;
    var total = sum(s.rows.map(function (r) { return r.value; })), max = niceMax(maxOf(s.rows.map(function (r) { return r.value; }))), x0 = padL, x1 = W - padR, sx = function (v) { return x0 + (x1 - x0) * v / max; };
    var sorted = s.rows.slice().sort(function (a, b) { return order.indexOf(a.src) - order.indexOf(b.src); }), hard = s.rows.filter(function (r) { return r.src === 'written'; }).length, soft = s.rows.length - hard, bs = 34;
    sorted.forEach(function (r, i) { C.rect(i * (bs + 6) + (i >= hard ? 14 : 0), 12, bs, bs, inkOf[r.src]); });
    if (hard) { C.rect(0, bs + 20, hard * (bs + 6) - 6, 3, 'k'); C.text(0, bs + 46, hard + ' 个数是书面的,能直接拿去签', { size: 15, cls: 'w9' }); }
    if (soft) { var sx0 = hard * (bs + 6) + 14; C.rect(sx0, bs + 20, soft * (bs + 6) - 6, 3, 'bi'); C.text(Math.max(sx0, hard ? tw(hard + ' 个数是书面的,能直接拿去签', 15) + 28 : 0), bs + 46, soft + ' 个下单前要换成书面', { size: 15, cls: 'w9 tb' }); }
    legend(C, 0, 116, order.map(function (k) { return { label: GLYPH[k].zh, ink: inkOf[k] }; }), W);
    var by = {}, softest = null;
    s.rows.forEach(function (r, i) {
      var y = top + i * (bh + gap); by[r.src] = (by[r.src] || 0) + r.value;
      if (!softest || order.indexOf(r.src) > order.indexOf(softest.src) || (r.src === softest.src && r.value > softest.value)) softest = r;
      C.text(x0 - 10, y + bh / 2, r.name, { size: 14, anchor: 'end', mid: 1 });
      C.rect(x0, y, sx(r.value) - x0, bh, inkOf[r.src]);
      C.text(sx(r.value) + 8, y + bh / 2, fmt(r.value), { size: 14, num: 1, mid: 1, cls: 'w7' });
      C.glyph(x1 + 62, y + bh / 2 - 8, r.src); C.text(x1 + 92, y + bh / 2, GLYPH[r.src].zh, { size: 12, mid: 1, cls: 't2' });
    });
    var bottom = top + s.rows.length * (bh + gap), y2 = bottom + 26, acc = 0, bx0 = padL, bx1 = W - 10;
    C.line(x0, top - 6, x0, bottom, 'sk');
    C.text(x0 - 10, y2 + 15, '合计 ' + fmt(total), { size: 13, cls: 'w7', anchor: 'end' });
    order.forEach(function (k) { if (!by[k]) return; var w = (bx1 - bx0) * by[k] / total; C.rect(bx0 + acc, y2, w, 22, inkOf[k]); if (w > 44) C.text(bx0 + acc + w / 2, y2 + 38, GLYPH[k].zh + ' ' + Math.round(by[k] / total * 100) + '%', { size: 12, anchor: 'middle', cls: 't2' }); acc += w; });
    C.h = y2 + 48;
    return C.done({ total: total, hardPct: Math.round((by.written || 0) / total * 100), softPct: Math.round(((by.old || 0) + (by.derived || 0)) / total * 100), softest: softest.name, softestValue: softest.value, by: by, hard: hard, soft: soft, rows: s.rows.length });
  };

  // 30 节点带:一条线上的几个日子,上下错开写
  CH.milestones = function (s) {
    var W = s.w || 860, C = new Canvas(W, 176), d0 = day(s.start), d1 = day(s.end), L = 30, R = W - 30, y = 88, sx = function (d) { return L + (R - L) * (day(d) - d0) / (d1 - d0); };
    C.line(L, y, R, y, 'sk', { sw: 2 });
    if (s.today) C.rect(L, y - 3, sx(s.today) - L, 6, 'k');
    s.marks.forEach(function (m, i) {
      var x = sx(m.at), up = i % 2 === 0, ink = m.ink || 'k', cls = TEXT[ink] || '';
      C.line(x, y, x, up ? y - 26 : y + 26, STROKE[ink] || 'sk', { sw: 1.5 });
      C.circle(x, y, 7, ink === 'b' ? 'bi' : ink, { pl: 'o' });
      var anchor = x < 90 ? 'start' : x > W - 90 ? 'end' : 'middle';
      C.text(x, up ? y - 50 : y + 44, md(day(m.at)), { size: 13, anchor: anchor, num: 1, cls: ('w7 ' + cls).trim() });
      C.text(x, up ? y - 32 : y + 62, m.label, { size: 13, anchor: anchor, cls: cls });
    });
    var ds = s.marks.map(function (m) { return day(m.at); });
    return C.done({ days: maxOf(ds) - minOf(ds), left: s.today ? maxOf(ds) - day(s.today) : null });
  };

  // 31 方案对照:每个方案一栏,收益、成本、风险各一句,底下一根「选错了能不能退回去」的刻度
  CH.options = function (s) {
    var W = s.w || 900, n = s.options.length, gap = 14, cw = (W - gap * (n - 1)) / n, C = new Canvas(W, 10), fields = s.fields || [['gain', '收益'], ['cost', '全周期成本'], ['risk', '风险']];
    var hs = fields.map(function (f) { return maxOf(s.options.map(function (o) { return wrap(o[f[0]] || '—', 13, cw - 24).length; })) * 19 + 34; });
    var headH = maxOf(s.options.map(function (o) { return wrap(o.name, 15, cw - 24).length; })) * 21 + 38, total = headH + sum(hs) + 66;
    s.options.forEach(function (o, i) {
      var x = i * (cw + gap), y = headH, pick = o.pick;
      C.rect(x, 0, cw, total, pick ? 'a3' : 'n');
      C.rect(x, 0, cw, 5, pick ? 'a' : o.out ? 'b' : 'k');
      C.text(x + 12, 28, o.name, { size: 15, cls: 'w9', maxW: cw - 24, lh: 21 });
      if (pick) C.text(x + cw - 12, headH - 8, '推荐', { size: 12, anchor: 'end', cls: 'ta w7' });
      if (o.out) C.text(x + cw - 12, headH - 8, '排除', { size: 12, anchor: 'end', cls: 'tb w7' });
      if (o.tag) C.text(x + 12, headH - 8, o.tag, { size: 12, cls: 't2' });
      fields.forEach(function (f, k) {
        C.line(x + 12, y, x + cw - 12, y, 'sr', { sw: 1 });
        C.text(x + 12, y + 19, f[1], { size: 12, cls: 't2 w7' });
        C.text(x + 12, y + 39, o[f[0]] || '—', { size: 13, maxW: cw - 24, lh: 19 });
        y += hs[k];
      });
      C.line(x + 12, y, x + cw - 12, y, 'sr', { sw: 1 });
      C.text(x + 12, y + 19, '选错了能退回去吗', { size: 12, cls: 't2 w7' });
      var rv = o.reversible == null ? 0 : o.reversible, seg = (cw - 24 - 8) / 3;
      for (var k2 = 0; k2 < 3; k2++) C.rect(x + 12 + k2 * (seg + 4), y + 29, seg, 10, k2 < rv ? 'a' : rv === 0 ? 'b3' : 'n');
      C.text(x + 12, y + 56, ['退不回去', '能退,代价大', '能退,有损失', '随时能退'][rv], { size: 12, cls: rv <= 1 ? 'tb w7' : 'ta w7' });
    });
    C.h = total + 2;
    return C.done({ pick: (s.options.filter(function (o) { return o.pick; })[0] || {}).name || null, count: n, irreversible: s.options.filter(function (o) { return !o.reversible; }).map(function (o) { return o.name; }) });
  };

  // 32 分摊:一笔一次性的钱摊到每台,量越大越薄。每个量下的数由这里算
  CH.amortize = function (s) {
    var rows = s.qty.map(function (q) { return { q: q, per: s.fixed / q }; });
    var f = CH.bars({ w: s.w, unit: s.unit, digits: s.digits || 0, ref: s.ref, rows: rows.map(function (r) { return { name: fmt(r.q) + ' ' + (s.qtyUnit || '台'), value: r.per, ink: r.q === s.at ? 'b' : 'a3', bold: r.q === s.at, note: r.q === s.at ? (s.atNote || '我们这一批') : null, noteInk: 'b' }; }) });
    f.facts = { per: rows.map(function (r) { return r.per; }), at: s.at ? s.fixed / s.at : null, fixed: s.fixed };
    return f;
  };

  function chart(spec) {
    var fn = CH[spec.type]; if (!fn) throw new Error('Plate: 没有叫 ' + spec.type + ' 的图型(有:' + Object.keys(CH).join(' ') + ')');
    return fn(spec);
  }
  // fig → 能直接放进页面的 <svg>。o: { id, label, title, standaloneCss }
  function svg(fig, o) {
    o = o || {}; var id = o.id || 'fig', body = fig.body.replace(/url\(#P-/g, 'url(#' + id + '-');
    var defs = fig.pats.map(function (p) { return PATS[p](id + '-' + p); }).join('') + fig.clips.join('').replace(/id="P-/g, 'id="' + id + '-');
    var minw = Math.min(fig.w, Math.ceil(fig.w * 10 / fig.minFont));
    return '<svg' + (o.standaloneCss ? ' xmlns="http://www.w3.org/2000/svg" width="' + fig.w + '" height="' + fig.h + '"' : '') + ' viewBox="0 0 ' + fig.w + ' ' + fig.h + '" class="op-svg" role="img" aria-label="' + esc(o.label || '') + '" data-fig="' + id + '"' +
      (o.standaloneCss ? '' : ' style="min-width:' + minw + 'px;--fw:' + fig.w + 'px"') + '>' +
      (o.title ? '<title>' + esc(o.title) + '</title>' : '') +
      (o.standaloneCss ? '<style>' + o.standaloneCss + '</style>' : '') +
      (defs ? '<defs>' + defs + '</defs>' : '') +
      (o.standaloneCss ? '<rect class="paper-card" width="' + fig.w + '" height="' + fig.h + '"/>' : '') + body + '</svg>';
  }

  return { chart: chart, svg: svg, mark: mark, glyphSvg: glyphSvg, GLYPH: GLYPH, GROUPS: GROUPS, types: Object.keys(CH), Canvas: Canvas, fmt: fmt, signed: signed, tw: tw, wrap: wrap, INK: INK };
});
