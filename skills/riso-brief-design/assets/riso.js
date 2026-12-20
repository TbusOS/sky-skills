/* riso-brief-design · riso.js — 图法库的底座:量字宽、折行、画基本形、标记、把图型画成 SVG。
 *
 * 图型本身在 figs-*.js 里,每个文件用 Riso.def(名字, 说明, 画法) 登记。浏览器里先加载本文件再加载它们;
 * Node 里 require('./riso.js') 会把同目录的 figs-*.js 一起带上。
 *
 * 一张图 = 图型 + 数。画法拿到的是 (spec, c):spec 是数据,c 是画布(宽度、字号、画形状的函数)。
 * 每种图型都要画两遍:宽的(电脑)和窄的(手机,宽 340),手机上不是把宽图缩小。
 * 颜色全部走 class(见 riso-brief.css 第 2 段),这里不写任何色值,所以深浅色、淡色浓淡都不用重画。
 *
 * 两个口味参数进到这里:label(图里的基本字号,默认 13)和 weight(色块粗细,默认 1)。
 * 画法里凡是字号都从 c.fs 推,凡是条的厚度都乘 c.wt —— check_taste.mjs 会改这两个数再量一遍。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
    var fs = require('fs'), path = require('path');
    fs.readdirSync(__dirname).filter(function (f) { return /^figs-.*\.js$/.test(f); }).sort().forEach(function (f) { require(path.join(__dirname, f)); });
  } else root.Riso = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TYPES = {};
  var DEFAULTS = { label: 13, weight: 1 };
  var WIDE = 880, NARROW = 340;

  // 出处的六档。顺序就是「有多硬」:前两档能直接拿去用,后四档下单前要换成前两档。
  // 分档看的是「这句话本身有多硬」,不是记在什么上面:录音能证明「他说过」,不能证明「是真的」。
  // 我们自己人在会上的原话标 doc;对方在录音里答应的事仍标 self,出处里写录音时间
  var GRADES = {
    doc:   { zh: '原文',     en: 'On record',    hard: 1, d: '有原件:报价单、合同、邮件、工商和认证记录、录音里的原话' },
    ours:  { zh: '我方所见', en: 'Seen by us',   hard: 1, d: '我们自己到场看的、拆的、测的' },
    self:  { zh: '对方自述', en: 'Their claim',  hard: 0, d: '对方口头说的,没有别的来源' },
    relay: { zh: '转述',     en: 'Second-hand',  hard: 0, d: '第三个人转告的' },
    infer: { zh: '推断',     en: 'Inferred',     hard: 0, d: '整理人从别的事实推出来的' },
    open:  { zh: '待确认',   en: 'Unconfirmed',  hard: 0, d: '问了没答,或者两个来源对不上' }
  };
  var GRADE_ORDER = ['doc', 'ours', 'self', 'relay', 'infer', 'open'];
  // 正文里用的小标记(不是出处分级):状态、判断、会上的话
  var MARKS = {
    done:  { zh: '已完成', en: 'Done',        g: 'todo' },
    doing: { zh: '进行中', en: 'In progress', g: 'todo' },
    todo:  { zh: '未开始', en: 'Not started', g: 'todo' },
    none:  { zh: '未指定', en: 'Unassigned',  g: 'todo' },
    pass:  { zh: '满足',   en: 'Met',         g: 'verdict' },
    part:  { zh: '部分满足', en: 'Partly',    g: 'verdict' },
    fail:  { zh: '不满足', en: 'Not met',     g: 'verdict' },
    ask:   { zh: '待核实', en: 'To verify',   g: 'verdict' },
    agree: { zh: '共识',   en: 'Agreed',      g: 'talk' },
    lean:  { zh: '倾向',   en: 'Leaning',     g: 'talk' },
    split: { zh: '分歧',   en: 'Split',       g: 'talk' },
    open:  { zh: '待定',   en: 'Open',        g: 'talk' }
  };
  var MARK_GROUPS = [['talk', '会上的话', 'In the room'], ['verdict', '判断', 'Verdict'], ['todo', '进度', 'Progress']];

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n(v) { return Math.round(v * 100) / 100; }
  function fmt(v, d) {
    if (v == null || isNaN(v)) return '—';
    var s = Math.abs(v).toFixed(d || 0), p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '−' : '') + p.join('.');
  }
  // 估一段字有多宽。汉字 1 个字宽,数字和拉丁字母按 Noto Sans SC 里的实际宽度取近似;留了余量
  function tw(s, size, bold) {
    var w = 0, str = String(s);
    for (var i = 0; i < str.length; i++) {
      var ch = str[i], cp = str.charCodeAt(i);
      if (cp > 0x2E7F) w += 1;
      else if (ch === ' ') w += .26;
      else if (cp >= 48 && cp <= 57) w += bold ? .62 : .57;
      else if (cp >= 65 && cp <= 90) w += bold ? .7 : .65;
      else if (cp >= 97 && cp <= 122) w += bold ? .58 : .54;
      else if (',.:;\'|!·'.indexOf(ch) >= 0) w += .3;
      else if (ch === '−' || ch === '+' || ch === '%') w += bold ? .66 : .6;
      else w += .5;
    }
    return w * size;
  }
  // 折行:汉字之间哪里都能断,数字和拉丁单词不拆开,标点不放行首
  function wrap(s, size, maxW, bold) {
    var toks = String(s).match(/[A-Za-z0-9.,%+\-−$¥/:]+|\s+|[\s\S]/g) || [], lines = [], cur = '';
    var noHead = '，。、；：！？）」』》,.;:!?)%';
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (cur && tw(cur + t, size, bold) > maxW && noHead.indexOf(t[0]) < 0 && !/^\s+$/.test(t)) { lines.push(cur.replace(/\s+$/, '')); cur = t.replace(/^\s+/, ''); }
      else cur += t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function canvas(W, narrow, o) {
    var out = [], fs = o.label;
    function A(k, v) { return v == null || v === false || v === '' ? '' : ' ' + k + '="' + v + '"'; }
    function common(p) { return A('stroke-width', p.sw) + A('stroke-dasharray', p.dash) + A('opacity', p.op) + A('data-pt', p.pt ? 1 : null) + A('data-k', p.k); }
    var c = {
      W: W, narrow: narrow, fs: fs, fs2: Math.max(12, fs - 1), fsv: fs + 2, fsb: fs + 6, wt: o.weight, out: out,
      fmt: fmt, tw: tw, wrap: wrap, esc: esc,
      r: function (x, y, w, h, cls, p) { p = p || {}; out.push('<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(Math.max(0, w)) + '" height="' + n(Math.max(0, h)) + '"' + A('rx', p.r) + ' class="' + cls + '"' + common(p) + '/>'); },
      l: function (x1, y1, x2, y2, cls, sw, p) { p = p || {}; p.sw = sw == null ? 1.5 : sw; out.push('<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" class="' + cls + '"' + common(p) + '/>'); },
      ci: function (cx, cy, r, cls, p) { p = p || {}; out.push('<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" class="' + cls + '"' + common(p) + '/>'); },
      pa: function (d, cls, p) { p = p || {}; out.push('<path d="' + d + '" class="' + cls + '"' + common(p) + '/>'); },
      // 一行字。s 可以是字符串,也可以是 [[字, class], …] 拼成的一行。p: size cls a(start|middle|end) v(这行字印的是哪个数)
      t: function (x, y, s, p) {
        p = p || {};
        var size = p.size || fs, body = typeof s === 'string' || typeof s === 'number' ? esc(s) : s.map(function (q) { return typeof q === 'string' ? esc(q) : '<tspan class="' + q[1] + '"' + (q[2] ? ' font-size="' + q[2] + '"' : '') + '>' + esc(q[0]) + '</tspan>'; }).join('');
        out.push('<text x="' + n(x) + '" y="' + n(y) + '" font-size="' + n(size) + '"' + A('class', p.cls) + A('text-anchor', p.a && p.a !== 'start' ? p.a : null) + A('data-v', p.v) + A('data-pt', p.pt ? 1 : null) + '>' + body + '</text>');
      },
      // 印一个数:带 data-v,检查脚本拿它和字面对一遍
      num: function (x, y, v, p) { p = p || {}; var q = {}; for (var k in p) q[k] = p[k]; q.v = v; c.t(x, y, (p.pre || '') + fmt(p.abs ? Math.abs(v) : v, p.d) + (p.suf || ''), q); },
      // 多行字,返回占了多高
      tl: function (x, y, lines, p) { p = p || {}; var size = p.size || fs, lh = p.lh || Math.round(size * 1.5); for (var i = 0; i < lines.length; i++) c.t(x, y + i * lh, lines[i], p); return lines.length * lh; },
      para: function (x, y, s, maxW, p) { p = p || {}; return c.tl(x, y, wrap(s, p.size || fs, maxW, /w[79]/.test(p.cls || '')), p); },
      // 出处分级的小点(和正文角标同一套长相):实心 = 硬,线框 = 对方说的,虚线 = 隔了一层,黄 = 没核实
      grade: function (cx, cy, g, r) {
        r = r || 5;
        if (g === 'doc') c.ci(cx, cy, r, 'fk', { k: g });
        else if (g === 'ours') c.ci(cx, cy, r, 'fb', { k: g });
        else if (g === 'self') c.ci(cx, cy, r - .75, 'fn sc', { sw: 1.5, k: g });
        else if (g === 'relay') c.ci(cx, cy, r - .75, 'fn sc', { sw: 1.5, dash: '2.2 2', k: g });
        else if (g === 'infer') c.ci(cx, cy, r - .75, 'fn sb', { sw: 1.5, dash: '2.2 2', k: g });
        else { c.ci(cx, cy, r, 'fy', { k: 'open' }); c.ci(cx, cy, r - .5, 'fn sk', { sw: 1, k: 'open' }); }
      },
      // 判断的四个记号
      verdict: function (cx, cy, k, r) {
        r = r || 9;
        if (k === 'pass') { c.ci(cx, cy, r, 'fk', { pt: 1, k: k }); c.pa('M' + n(cx - r * .42) + ' ' + n(cy + r * .04) + 'l' + n(r * .3) + ' ' + n(r * .3) + 'l' + n(r * .56) + ' ' + n(-r * .62), 'fn sp rc', { sw: r * .24 }); }
        else if (k === 'part') { c.ci(cx, cy, r - .9, 'fn sk', { sw: 1.8, pt: 1, k: k }); c.pa('M' + n(cx) + ' ' + n(cy - r + .9) + 'A' + n(r - .9) + ' ' + n(r - .9) + ' 0 0 0 ' + n(cx) + ' ' + n(cy + r - .9) + 'Z', 'fk'); }
        else if (k === 'fail') { c.ci(cx, cy, r, 'fc', { pt: 1, k: k }); var d = r * .36; c.pa('M' + n(cx - d) + ' ' + n(cy - d) + 'L' + n(cx + d) + ' ' + n(cy + d) + 'M' + n(cx + d) + ' ' + n(cy - d) + 'L' + n(cx - d) + ' ' + n(cy + d), 'fn sk rc', { sw: r * .24 }); }
        else { c.ci(cx, cy, r, 'fy', { pt: 1, k: 'ask' }); c.ci(cx, cy, r - .6, 'fn sk', { sw: 1.2 }); c.t(cx, cy + r * .42, '?', { size: r * 1.25, cls: 'w9 toy', a: 'middle' }); }
      },
      // 一个带字的小签:圆角底 + 字
      tag: function (x, y, s, cls, tcls, p) { p = p || {}; var size = p.size || c.fs2, w = tw(s, size, true) + 14, h = size + 9; c.r(p.a === 'end' ? x - w : p.a === 'middle' ? x - w / 2 : x, y - h + 4, w, h, cls, { r: 3 }); c.t((p.a === 'end' ? x - w : p.a === 'middle' ? x - w / 2 : x) + 7, y - 2.5, s, { size: size, cls: 'w7 ' + tcls }); return w; },
      // 箭头
      arrow: function (x1, y1, x2, y2, cls, sw) { sw = sw || 2; var a = Math.atan2(y2 - y1, x2 - x1), s = 4 + sw * 2, bx = x2 - Math.cos(a) * s, by = y2 - Math.sin(a) * s; c.l(x1, y1, bx, by, 'fn ' + cls + ' rc', sw); c.pa('M' + n(x2) + ' ' + n(y2) + 'L' + n(bx - Math.sin(a) * s * .55) + ' ' + n(by + Math.cos(a) * s * .55) + 'L' + n(bx + Math.sin(a) * s * .55) + ' ' + n(by - Math.cos(a) * s * .55) + 'Z', cls.replace(/\bs([a-z0-9]+)/g, 'f$1')); }
    };
    return c;
  }

  // ── 字段校验 ──
  // 每种图型登记时带一张字段表(meta.fields),画之前按它查一遍。没有这一步,写错的值会悄悄落进画法里
  // 最后那个 else:voices 的 stances 写成 "agree",那个人就被画成「没表态」,图看着正常,内容是错的。
  // 字段表也是 references/recipes.md 的来源(build.mjs 从它生成),文档和校验用的是同一份。
  //
  // 一个字段:{ t, req, d, def, unit, nul, vals, of, f, min }
  //   t    类型:str(字) text(字或数) num(数) int(整数) bool date(YYYY-MM-DD) enum arr obj,
  //        也可以写成数组表示几种都行,如 ['bool','str']
  //   req  必填   d 说明   def 不写时的默认   unit 单位   min 数组至少几项
  //   nul  允许写 null,值是 null 的意思(没有 nul 就不许 null)
  //   vals 枚举的取值和意思 { 值: 说明 }   of 数组里每一项的字段   f 对象的子字段
  var TYPE_ZH = { str: '字', text: '字或数', num: '数', int: '整数', bool: 'true / false', date: '日期 YYYY-MM-DD', enum: '取值见右', arr: '数组', obj: '对象' };
  function isDate(v) { if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; var p = v.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return d.getUTCMonth() === +p[1] - 1 && d.getUTCDate() === +p[2]; }
  function show(v) { return v === undefined ? 'undefined' : typeof v === 'number' ? String(v) : JSON.stringify(v); }
  function enumList(vals) { return Object.keys(vals).map(function (k) { return k + '(' + vals[k] + ')'; }).join('、'); }
  function checkVal(v, f, path) {
    if (v === undefined) { if (f.req) throw new Error('缺 ' + path + '(必填:' + f.d + ')'); return; }
    if (v === null) { if (f.nul) return; throw new Error(path + ' 是 null。' + (f.req ? '这一项必填' : '不写就删掉这一项,不要写 null') + '(' + f.d + ')'); }
    var ts = [].concat(f.t), ok = ts.some(function (t) {
      if (t === 'num' || t === 'int') return typeof v === 'number';
      if (t === 'str') return typeof v === 'string';
      if (t === 'text') return typeof v === 'string' || typeof v === 'number';
      if (t === 'bool') return typeof v === 'boolean';
      if (t === 'date') return typeof v === 'string';
      if (t === 'enum') return typeof v === 'string';
      if (t === 'arr') return Array.isArray(v);
      if (t === 'obj') return v && typeof v === 'object' && !Array.isArray(v);
      return true;
    });
    if (!ok) throw new Error(path + ' 写的是 ' + show(v) + ',要写' + ts.map(function (t) { return TYPE_ZH[t]; }).join('或') + '(' + f.d + ')');
    if (typeof v === 'number' && !isFinite(v)) throw new Error(path + ' 是 ' + v + ',不是一个能画的数。多半是 $calc 里除了 0 或取了不存在的项(' + f.d + ')');
    if (ts.indexOf('int') >= 0 && ts.indexOf('num') < 0 && typeof v === 'number' && !Number.isInteger(v)) throw new Error(path + ' 写的是 ' + v + ',要写整数(' + f.d + ')');
    if (ts.indexOf('date') >= 0 && typeof v === 'string' && ts.indexOf('str') < 0 && !isDate(v)) throw new Error(path + ' 写的是 ' + show(v) + ',日期要写成 2027-01-08 这样(' + f.d + ')');
    if (f.vals && typeof v === 'string' && !Object.prototype.hasOwnProperty.call(f.vals, v)) throw new Error(path + ' 写的是 ' + show(v) + ',能用的值:' + enumList(f.vals) + (f.nul ? '、null(' + f.nul + ')' : ''));
    if (Array.isArray(v)) {
      if (f.min && v.length < f.min) throw new Error(path + ' 至少要 ' + f.min + ' 项,现在 ' + v.length + ' 项(' + f.d + ')');
      if (f.of) v.forEach(function (x, i) { checkVal(x, f.of, path + '[' + i + ']'); });
    } else if (v && typeof v === 'object' && f.f) checkObj(v, f.f, path);
  }
  function checkObj(o, fields, path, extra) {
    for (var k in o) if (!Object.prototype.hasOwnProperty.call(fields, k) && !(extra && extra[k]))
      throw new Error((path ? path + ' 里' : '') + '不认识的字段 ' + k + '(能用的:' + Object.keys(fields).join('、') + ')');
    for (var j in fields) checkVal(o[j], fields[j], path ? path + '.' + j : j);
  }
  function validate(spec) {
    var T = TYPES[spec.type];
    if (!T.fields) return;
    checkObj(spec, T.fields, '', { type: 1, w: 1 });
    if (T.check) T.check(spec, function (path, msg) { throw new Error(path + ' ' + msg); });
  }

  // 画一张图:宽窄各一遍。返回 { type, wide:{w,h,body}, narrow:{…}, facts, pts, grades }
  // grades = 这张图里画了哪些出处分级(assay、hardness、claims、coverage、sensitivity 有),首屏统计出处时算进去
  function chart(spec, opts) {
    if (!spec || typeof spec !== 'object') throw new Error('图的 spec 不是一个对象');
    var T = TYPES[spec.type];
    if (!T) throw new Error('没有叫 ' + spec.type + ' 的图型(有:' + Object.keys(TYPES).join(' ') + ')');
    try { validate(spec); } catch (e) { throw new Error('图型 ' + spec.type + ':' + e.message); }
    var o = { label: (opts && opts.label) || DEFAULTS.label, weight: (opts && opts.weight) || DEFAULTS.weight };
    function one(W, narrow) {
      var c = canvas(W, narrow, o), res = T.fn(spec, c) || {};
      return { w: W, h: Math.ceil(res.h), body: c.out.join(''), facts: res.facts || {}, pts: res.pts || 0, grades: res.grades || [] };
    }
    var wide = one(spec.w || T.w || WIDE, false), narrow = one(NARROW, true);
    return { type: spec.type, wide: wide, narrow: narrow, facts: wide.facts, pts: wide.pts, grades: wide.grades, opts: o };
  }
  // 包成 <svg>。part 是 chart().wide 或 .narrow;o: id label cls taste(写进 data-taste)
  function svg(part, o) {
    o = o || {};
    return '<svg class="rb-svg' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + part.w + ' ' + part.h + '" width="' + part.w + '" height="' + part.h + '" role="img"' +
      (o.id ? ' id="' + o.id + '"' : '') + ' aria-label="' + esc(o.label || '') + '" data-pts="' + part.pts + '"' + (o.taste ? ' data-taste="' + esc(o.taste) + '"' : '') +
      (o.xmlns ? ' xmlns="http://www.w3.org/2000/svg"' : '') + '>' + (o.css ? '<style>' + o.css + '</style>' : '') + (o.title ? '<title>' + esc(o.title) + '</title>' : '') + part.body + '</svg>';
  }
  // 宽窄两张一起给,CSS 按屏宽只显示一张
  function pair(fig, o) {
    o = o || {};
    return svg(fig.wide, { id: o.id, label: o.label, cls: 'rb-fig-w', taste: o.taste }) + svg(fig.narrow, { label: o.label, cls: 'rb-fig-n', taste: o.taste });
  }

  // 正文里的小标记,16 × 16
  function mark(kind, o) {
    o = o || {};
    var m = MARKS[kind];
    if (!m) throw new Error('没有叫 ' + kind + ' 的标记(有:' + Object.keys(MARKS).join(' ') + ')');
    var c = canvas(16, false, DEFAULTS), b;
    if (kind === 'done') { c.r(1, 1, 14, 14, 'fk', { r: 3 }); c.pa('M4.4 8.2l2.4 2.4 4.8-5.2', 'fn sp rc', { sw: 1.9 }); }
    else if (kind === 'doing') { c.r(1.75, 1.75, 12.5, 12.5, 'fn sb', { r: 2.5, sw: 1.5 }); c.pa('M1.75 4.25a2.5 2.5 0 0 1 2.5-2.5H8v12.5H4.25a2.5 2.5 0 0 1-2.5-2.5Z', 'fb'); }
    else if (kind === 'todo') c.r(1.75, 1.75, 12.5, 12.5, 'fn sk3', { r: 2.5, sw: 1.5 });
    else if (kind === 'none') { c.r(1, 1, 14, 14, 'fy', { r: 3 }); c.r(1.5, 1.5, 13, 13, 'fn sk', { r: 2.6, sw: 1 }); c.t(8, 12, '?', { size: 11, cls: 'w9 toy', a: 'middle' }); }
    else if (kind === 'pass' || kind === 'part' || kind === 'fail' || kind === 'ask') c.verdict(8, 8, kind, 7);
    else if (kind === 'agree') c.ci(8, 8, 6, 'fv');
    else if (kind === 'lean') { c.ci(8, 8, 5.25, 'fn sv', { sw: 1.5 }); c.pa('M8 2.75A5.25 5.25 0 0 0 8 13.25Z', 'fv'); }
    else if (kind === 'split') { c.ci(4.6, 8, 3.6, 'fb'); c.ci(11.4, 8, 3.6, 'fc'); }
    else if (kind === 'open') { c.ci(8, 8, 6, 'fy'); c.ci(8, 8, 5.4, 'fn sk', { sw: 1.2 }); }
    b = '<svg class="rb-svg rb-mk" viewBox="0 0 16 16" width="16" height="16" role="img" aria-label="' + esc(m.zh) + '" data-mark="' + kind + '">' + c.out.join('') + '</svg>';
    return o.bare ? b : b + '<span class="rb-mk-t">' + esc(o.label || m.zh) + '</span>';
  }

  return {
    // 登记一个图型。图法库自己的图型在加载时登记;页面目录里的 figtypes.mjs 也用它登记自己写的图型
    // (meta.src 写上是哪个文件)。和图法库重名、或者两个不同的文件起了同一个名字,直接报错
    def: function (name, meta, fn) {
      var old = TYPES[name];
      if (old && (!meta.src || old.src !== meta.src)) throw new Error('图型 ' + name + ' 已经有了' + (old.src ? '(' + old.src + ' 登记的)' : '(图法库自带的)') + ',自己写的图型换个名字');
      TYPES[name] = { src: meta.src, fn: fn, zh: meta.zh, en: meta.en, cat: meta.cat, w: meta.w, fields: meta.fields, check: meta.check, rules: meta.rules, eg: meta.eg, note: meta.note }; },
    get types() { return Object.keys(TYPES); },
    // 图法库自带的图型(不含页面目录里 figtypes.mjs 自己登记的):数「21 种图型」、生成 recipes.md 用这个
    get libTypes() { return Object.keys(TYPES).filter(function (k) { return !TYPES[k].src; }); },
    TYPES: TYPES, GRADES: GRADES, GRADE_ORDER: GRADE_ORDER, MARKS: MARKS, MARK_GROUPS: MARK_GROUPS, DEFAULTS: DEFAULTS, WIDE: WIDE, NARROW: NARROW, TYPE_ZH: TYPE_ZH,
    // 字段表里常用的几样,各图型直接拿来用
    F: {
      grade: function (d, req) { var v = {}; GRADE_ORDER.forEach(function (g) { v[g] = GRADES[g].zh; }); return { t: 'enum', req: req !== false, d: d || '出处分级', vals: v }; },
      better: { t: 'enum', req: true, d: '哪个方向是好的', vals: { low: '越低越好', high: '越高越好' } },
      d: { t: 'int', d: '印几位小数', def: 0 }
    },
    chart: chart, svg: svg, pair: pair, mark: mark, fmt: fmt, tw: tw, wrap: wrap, esc: esc, isDate: isDate
  };
});
