// hw3d-parts · 元件库:按真实尺寸(毫米)搭出来的零件,和印在板子上的走线 / 焊盘 / 丝印
//
// 为什么要有它:真实感一半在光,一半在形状。一颗电容不是一个方块 —— 是陶瓷身子、两头镀锡、
// 两坡焊锡、底下两块焊盘;少了焊锡那两坡弧面,再好的光也像积木。
//
// 用法:const S = new Scene({...}), B = new Board(170, 120, 4096), P = new Pen(S, B);
//       P.at(10, 5, Math.PI / 2, () => P.mlcc('0402'));   // 在 (10,5) 转 90° 放一颗

// ───────────── 材料(线性颜色)─────────────
const MT = {
  maskBlack: { c: [.0085, .0090, .0092], ro: .55, coat: .85, cro: .17, k: K.pcb },
  maskGreen: { c: [.006, .043, .021], ro: .55, coat: .9, cro: .15, k: K.pcb },
  maskBlue: { c: [.006, .020, .060], ro: .55, coat: .9, cro: .15, k: K.pcb },
  maskTin: { c: [.006, .043, .021], ro: .55, coat: .9, cro: .15, k: K.pcb, p: 1 },
  epoxy: { c: [.0165, .0168, .0175], ro: .52, k: K.epoxy }, epoxyGrey: { c: [.034, .035, .037], ro: .56, k: K.epoxy, b: 1.3 },
  tin: { c: [.78, .775, .75], me: 1, ro: .30, k: K.solder }, solder: { c: [.80, .80, .79], me: 1, ro: .17, k: K.solder }, lead: { c: [.74, .73, .71], me: 1, ro: .26, k: K.solder, b: .5 },
  gold: { c: [.98, .70, .31], me: 1, ro: .20, k: K.gold }, copper: { c: [.93, .50, .34], me: 1, ro: .24, k: K.solder, b: .4 }, copperDull: { c: [.80, .40, .26], me: 1, ro: .36, k: K.solder, b: .7 },
  nickel: { c: [.66, .63, .58], me: 1, ro: .26, k: K.brushed }, steel: { c: [.62, .61, .60], me: 1, ro: .28, k: K.brushed }, alu: { c: [.80, .81, .82], me: 1, ro: .32, k: K.brushed, b: .6 }, zinc: { c: [.70, .70, .69], me: 1, ro: .22, k: K.solder, b: .3 },
  mlcc: { c: [.34, .235, .15], ro: .40, k: K.ceramic, coat: .35, cro: .25 }, mlccDark: { c: [.20, .145, .10], ro: .42, k: K.ceramic, coat: .3, cro: .25 }, mlccGrey: { c: [.31, .29, .265], ro: .42, k: K.ceramic, coat: .3, cro: .28 },
  alumina: { c: [.80, .79, .75], ro: .5, k: K.ceramic }, resTop: { c: [.012, .012, .013], ro: .36, k: K.ceramic, coat: .6, cro: .2 },
  tant: { c: [.62, .39, .045], ro: .45, k: K.plastic }, tantBlack: { c: [.02, .02, .021], ro: .45, k: K.plastic },
  ferrite: { c: [.055, .056, .058], ro: .62, k: K.cast }, ferriteDark: { c: [.026, .027, .029], ro: .6, k: K.cast },
  lcp: { c: [.014, .014, .015], ro: .46, k: K.plastic }, nylonWhite: { c: [.72, .69, .61], ro: .5, k: K.plastic }, nylonBrown: { c: [.16, .085, .045], ro: .45, k: K.plastic },
  substrate: { c: [.012, .034, .020], ro: .5, coat: .9, cro: .14, k: K.pcb }, silicon: { c: [.335, .345, .375], me: 1, ro: .045, k: K.wafer }, underfill: { c: [.020, .020, .022], ro: .22, k: K.plain },
  paper: { c: [.20, .205, .215], ro: .85, k: K.paper }, paperWarm: { c: [.36, .345, .325], ro: .9, k: K.paper }, paperDark: { c: [.045, .047, .052], ro: .7, k: K.paper }, rubber: { c: [.02, .02, .02], ro: .75, k: K.plastic },
};
const mm = (m, o) => Object.assign({}, m, o);

// ───────────── 印字图集:激光刻字(红)、压坑(绿)、白墨(蓝)─────────────
class Decals {
  constructor(size = 4096) { this.N = size; this.c = document.createElement('canvas'); this.c.width = this.c.height = size; this.g = this.c.getContext('2d'); this.g.fillStyle = '#000'; this.g.fillRect(0, 0, size, size); this.x = 4; this.y = 4; this.h = 0; this.rects = new Float32Array(384); this.n = 0; this.seen = new Map(); }
  // w h 是这块图的毫米尺寸,px 每毫米几个像素;draw(g) 里用毫米画,原点在中心
  add(key, w, h, px, draw) {
    if (this.seen.has(key)) return this.seen.get(key); const W = Math.ceil(w * px), H = Math.ceil(h * px); if (this.x + W + 4 > this.N) { this.x = 4; this.y += this.h + 6; this.h = 0; } if (this.y + H > this.N || this.n >= 96) { console.warn('印字图集满了', key); return 0; }
    const g = this.g; g.save(); g.beginPath(); g.rect(this.x, this.y, W, H); g.clip(); g.translate(this.x + W / 2, this.y + H / 2); g.scale(px, px); g.globalCompositeOperation = 'lighter'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g); g.restore();
    this.rects.set([this.x / this.N, this.y / this.N, W / this.N, H / this.N], this.n * 4); this.x += W + 6; this.h = Math.max(this.h, H); this.seen.set(key, ++this.n); return this.n; }
  bake() { this.tex = tex2D(this.N, this.N, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, this.c, gl.LINEAR, true); this.c.width = this.c.height = 1; return this; }
}
const LASER = '#f00', DIMPLE = '#0f0', INK = '#00f', FONT = '"Helvetica Neue",Arial,sans-serif', MONO = 'ui-monospace,Menlo,Consolas,monospace';
// 芯片正面:几行字 + 一脚圆坑 + 角上的二维码
function chipFace(g, w, h, lines, o = {}) {
  const s = o.size || Math.min(w / 7, h / (lines.length * 1.7 + 1)); g.fillStyle = LASER; lines.forEach((t, i) => { g.font = `${i ? 400 : 600} ${s * (i ? .86 : 1.08)}px ${FONT}`; g.fillText(t, (o.dx || 0), (i - (lines.length - 1) / 2) * s * 1.42 + (o.dy || 0)); });
  if (o.dot !== 0) { const r = o.dotR || Math.min(w, h) * .045, x = -w / 2 + r * 2.6, y = h / 2 - r * 2.6, gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, '#0a0'); gr.addColorStop(.8, '#080'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  if (o.qr) matrix2d(g, w / 2 - o.qr * .85, h / 2 - o.qr * .85, o.qr, 16, LASER, o.seed || 3); }
function matrix2d(g, x, y, s, n, col, seed) { const r = mulberry(seed), c = s / n; g.fillStyle = col; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i === 0 || j === n - 1 || (i === n - 1 || j === 0 ? (i + j) % 2 === 0 : r() > .5)) g.fillRect(x - s / 2 + i * c, y - s / 2 + j * c, c * 1.02, c * 1.02); }

// ───────────── 板子表面的图:铜 / 裸露金属 / 丝印 / 孔 ─────────────
class Board {
  constructor(w, h, px = 4096, o = {}) {
    this.w = w; this.h = h; this.k = px / w; this.W = px; this.H = Math.round(h * this.k); this.L = {}; this.T = null; ['cu', 'ex', 'silk', 'hole'].forEach(n => { const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, this.W, this.H); g.setTransform(this.k, 0, 0, this.k, this.W / 2, this.H / 2); g.lineCap = g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#fff'; this.L[n] = g; }); this.pads = []; }
  each(names, f, col = '#fff') { names.forEach(n => { const g = this.L[n]; g.fillStyle = g.strokeStyle = col; f(g); }); }
  rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, w / 2, h / 2)); g.fill(); }
  // 走线:折线,拐角自动切 45°
  trace(pts, w, o = {}) { const g = this.L.cu; if (o.gap) { g.strokeStyle = '#000'; g.lineWidth = w + o.gap * 2; this.poly(g, pts); } g.strokeStyle = '#fff'; g.lineWidth = w; this.poly(g, pts); }
  poly(g, p) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
  pour(x, y, w, h, r = .3) { this.each(['cu'], g => this.rr(g, x, y, w, h, r)); }
  via(x, y, d = .25, ring = .5, open) { this.each(['cu'], g => { g.beginPath(); g.arc(x, y, ring / 2 + .1, 0, 7); g.fill(); }, '#000'); this.each(open ? ['cu', 'ex'] : ['cu'], g => { g.beginPath(); g.arc(x, y, ring / 2, 0, 7); g.fill(); }); this.each(['hole'], g => { g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.fill(); }, open ? '#fff' : '#777'); }
  text(x, y, s, size = 1, rot = 0, o = {}) { const g = this.L.silk; g.save(); g.translate(x, y); g.rotate(rot); g.font = `${o.weight || 500} ${size}px ${o.font || FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 0, 0); g.restore(); }
  bake() {
    const n = this.W * this.H, out = new Uint8Array(n * 4); ['cu', 'ex', 'silk', 'hole'].forEach((k, c) => { const d = this.L[k].getImageData(0, 0, this.W, this.H).data; for (let i = 0, j = c; i < n; i++, j += 4) out[j] = d[i * 4]; this.L[k].canvas.width = 1; });
    this.tex = tex2D(this.W, this.H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, out, gl.LINEAR, true); this.size = [this.w, this.h, this.W, this.H]; return this; }
}
// 彩色贴图(die 表面):画布直接当颜色,透明度那一路放粗糙度
class ColorMap { constructor(w, h, px, draw) { this.w = w; this.h = h; const k = px / w, W = px, H = Math.round(h * k), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, W / 2, H / 2); draw(g, k); this.c = c; this.size = [w, h, W, H]; }
  bake() { this.tex = tex2D(this.c.width, this.c.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, this.c, gl.LINEAR, true); this.c.width = 1; return this; } }

// ───────────── 笔:带着「放哪、转多少」往场景和板子上同时画 ─────────────
class Pen {
  // base:这块板子自己在世界里的位置 [x, z, 转角]。板上的图按板子自己的坐标画,零件按世界坐标放
  constructor(S, B, y = 0, base = [0, 0, 0]) { this.S = S; this.B = B; this.y = y; this.x = 0; this.z = 0; this.a = 0; this.base = base; this.rnd = S.rnd; }
  at(x, z, a, f) { const s = [this.x, this.z, this.a], c = Math.cos(this.a), n = Math.sin(this.a); this.x = s[0] + x * c + z * n; this.z = s[1] - x * n + z * c; this.a = s[2] + a; f(this); [this.x, this.z, this.a] = s; return this; }
  // 贴片机放件总有一点歪,歪得很少但眼睛看得出来
  jit(x, z, a, f, k = 1) { return this.at(x + (this.rnd() - .5) * .05 * k, z + (this.rnd() - .5) * .05 * k, a + (this.rnd() - .5) * .022 * k, f); }
  w(p) { const c = Math.cos(this.a), n = Math.sin(this.a), x = this.x + p[0] * c + p[2] * n, z = this.z - p[0] * n + p[2] * c, [bx, bz, ba] = this.base, C = Math.cos(ba), N = Math.sin(ba); return [bx + x * C + z * N, this.y + p[1], bz - x * N + z * C]; }
  o(o = {}) { return { ...o, q: Q4.mul(Q4.yaw(this.a + this.base[2]), o.q || (o.yaw ? Q4.yaw(o.yaw) : Q4.id)), yaw: 0 }; }
  box(p, s, m, o) { this.S.box(this.w(p), s, m, this.o(o)); return this; }
  cyl(p, r, l, m, o) { this.S.cyl(this.w(p), r, l, m, this.o(o)); return this; }
  ball(p, s, m, o) { this.S.ball(this.w(p), s, m, this.o(o)); return this; }
  put(t, p, h, m, o) { this.S.put(t, this.w(p), h, m, this.o(o)); return this; }
  rod(a, b, r, m, o) { this.S.rod(this.w(a), this.w(b), r, m, o); return this; }
  face(key, w, h, px, d) { return this.S.decals ? this.S.decals.add(key, w, h, px, d) : 0; }
  // 板上的图也跟着转
  ink(f) { if (!this.B) return; const c = Math.cos(this.a), n = Math.sin(this.a), L = this.B.L; for (const k in L) { L[k].save(); L[k].transform(c, -n, n, c, this.x, this.z); } f(this.B); for (const k in L) L[k].restore(); }
  pad(x, z, w, h, r = .06) { this.ink(B => { B.each(['cu'], g => B.rr(g, x, z, w + .22, h + .22, r + .1), '#000'); B.each(['cu', 'ex'], g => B.rr(g, x, z, w, h, r)); }); return this; }
  silk(x, z, w, h, t = .12) { this.ink(B => { const g = B.L.silk; g.strokeStyle = '#fff'; g.lineWidth = t; g.strokeRect(x - w / 2, z - h / 2, w, h); }); return this; }
  ref(s, x, z, size = .9, rot = 0) { this.ink(B => B.text(x, z, s, size, rot)); return this; }

  // —— 两端头的小贴片:电容 / 电阻 ——
  chip2(L, W, H, tl, body, o = {}) {
    const g = .012; this.pad(-L / 2 + tl * .1, 0, tl * 1.5 + L * .16, W * 1.06); this.pad(L / 2 - tl * .1, 0, tl * 1.5 + L * .16, W * 1.06); if (o.dnp) return this;
    this.box([0, H / 2 + g, 0], [L - tl * 1.2, H * .965, W * .965], body, { r: H * .06, d: o.d }); for (const s of [-1, 1]) { this.box([s * (L / 2 - tl / 2), H / 2 + g, 0], [tl, H, W], MT.tin, { r: Math.min(H, tl) * .22 }); const fh = H * (.42 + this.rnd() * .3), fl = L * .085 + tl * .34 + this.rnd() * .02; this.put(T_FILLET, [s * (L / 2 + fl / 2 - .015 * L), fh / 2, 0], [fl / 2, fh / 2, W * .49], MT.solder, s > 0 ? {} : { q: Q4.yaw(Math.PI) }); } return this; }
  mlcc(code = '0402', o = {}) { const [L, W, H, t] = { '0201': [.6, .3, .3, .15], '0402': [1, .5, .5, .24], '0603': [1.6, .8, .8, .34], '0805': [2, 1.25, 1.2, .46], '1206': [3.2, 1.6, 1.6, .55], '1210': [3.2, 2.5, 2.2, .6] }[code]; const r = this.rnd(); return this.chip2(L, W, H * (.92 + r * .1), t, o.m || (r < .62 ? MT.mlcc : r < .86 ? MT.mlccGrey : MT.mlccDark), o); }
  res(code = '0402', o = {}) { const [L, W, H, t] = { '0402': [1, .5, .34, .2], '0603': [1.6, .8, .45, .28], '0805': [2, 1.25, .5, .36], '1206': [3.2, 1.6, .55, .45], '2512': [6.3, 3.2, .6, .7] }[code]; const v = o.v || ['103', '472', '000', '220', '101', '5R1'][Math.floor(this.rnd() * 6)]; this.chip2(L, W, H * .8, t, MT.alumina, o); if (!o.dnp) this.box([0, H * .82 + .012, 0], [L - t * 1.7, H * .12, W * .9], MT.resTop, { r: .01, d: L > 1.2 ? this.face('r' + code + v, L - t * 1.7, W * .9, 90, g => { g.fillStyle = INK; g.font = `600 ${W * .62}px ${FONT}`; g.fillText(v, 0, W * .02); }) : 0 }); return this; }
  tantalum(o = {}) { const [L, W, H] = o.s || [3.5, 2.8, 1.9]; for (const s of [-1, 1]) { this.pad(s * L * .46, 0, L * .3, W * .82); this.box([s * L * .485, H * .27, 0], [L * .07, H * .54, W * .72], MT.lead, { r: .04 }); this.put(T_FILLET, [s * L * .56, H * .16, 0], [L * .05, H * .16, W * .36], MT.solder, s > 0 ? {} : { q: Q4.yaw(Math.PI) }); } const v = o.v || '227'; this.box([0, H * .53, 0], [L * .94, H * .94, W], o.black ? MT.tantBlack : MT.tant, { r: .14, d: this.face('t' + v + (o.black ? 'b' : 'y') + L, L * .94, W, 60, g => { g.fillStyle = o.black ? INK : LASER; g.fillRect(-L * .47, -W / 2, L * .16, W); g.font = `600 ${W * .32}px ${FONT}`; g.fillText(v, L * .08, -W * .16); g.fillText('6V', L * .08, W * .2); }) }); return this; }
  // 铝电解 / 固态:铝壳 + 黑色底座 + 顶面半圈负极标记
  can(d = 6.3, h = 7.7, o = {}) { const b = d * 1.05; for (const s of [-1, 1]) this.pad(s * d * .46, 0, d * .36, d * .17); this.box([0, .5, 0], [b, 1, b], MT.lcp, { r: .3 }); for (const s of [-1, 1]) this.box([s * d * .57, .12, 0], [d * .16, .2, d * .11], MT.lead, { r: .04 }); const m = o.v || ['220', '16V']; this.put(T_CAN, [0, 1 + h / 2 - .1, 0], [d / 2, h / 2, d / 2], MT.alu, { r: d * .045, d: this.face('can' + d + m[0], d, d, 40, g => { g.fillStyle = INK; g.beginPath(); g.arc(0, 0, d * .385, Math.PI * .62, Math.PI * 1.38); g.fill(); g.font = `600 ${d * .15}px ${FONT}`; g.fillText(m[0], d * .07, -d * .11); g.fillText(m[1], d * .07, d * .11); }) }); return this; }
  // 一体成型电感:压出来的灰色方块,两侧包着扁铜端子
  choke(s = 7, h = 4, v = 'R22', o = {}) { for (const k of [-1, 1]) { this.pad(k * s * .42, 0, s * .26, s * .52); this.box([k * (s / 2 + .04), h * .3, 0], [.18, h * .58, s * .42], MT.tin, { r: .06 }); this.put(T_FILLET, [k * (s / 2 + .36), h * .10, 0], [.26, h * .10, s * .21], MT.solder, k > 0 ? {} : { q: Q4.yaw(Math.PI) }); } this.box([0, h / 2 + .06, 0], [s, h, s * .96], o.m || MT.ferrite, { r: .28, d: this.face('l' + v + s, s, s, 44, g => { g.fillStyle = INK; g.font = `500 ${s * .24}px ${FONT}`; g.fillText(v, 0, 0); }) }); return this; }

  // —— 带引脚的芯片 ——
  // 两边或四边翼形引脚。n 每边脚数,pitch 脚距
  gull(w, d, h, n, pitch, lines, o = {}) { const lw = pitch * .42, ll = o.ll || 1, both = o.quad ? 4 : 2; for (let e = 0; e < both; e++) { const half = (e % 2 ? w : d) / 2; this.at(0, 0, e * Math.PI / 2, () => { if (both === 2 && e === 1) return; }); const ang = both === 4 ? e * Math.PI / 2 : e * Math.PI; const D = both === 4 && e % 2 ? w / 2 : both === 4 ? d / 2 : d / 2; this.at(0, 0, ang, () => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * pitch; this.pad(x, D + ll * .72, lw * 1.25, ll * .75, .04); this.put(T_LEAD, [x, h * .28 + .03, D + ll * .5 - .1], [ll * .5 + .12, h * .28, lw / 2], MT.lead, { r: Math.min(.075, h * .07), q: Q4.yaw(-Math.PI / 2) }); this.put(T_FILLET, [x, .1, D + ll + .05], [.09, .09, lw * .5], MT.solder, { q: Q4.yaw(-Math.PI / 2) }); } }); }
    this.box([0, h * .55 + .1, 0], [w, h * .9, d], MT.epoxy, { r: .09, d: this.face('g' + lines[0], w, d, Math.min(56, 620 / Math.max(w, d)), g => chipFace(g, w, d, lines, { qr: o.qr, seed: n })) }); return this; }
  soic(lines = ['SF128', 'QS1A', '2451']) { return this.gull(4.9, 3.9, 1.5, 4, 1.27, lines, { ll: 1.05 }); }
  tssop(n = 10, lines = ['PW-12', '4N1']) { return this.gull(n * .65 + .2, 4.4, 1, n, .65, lines, { ll: 1 }); }
  qfp(s = 10, n = 16, lines) { return this.gull(s, s, 1.4, n, .5, lines, { quad: 1, ll: 1 }); }
  // 无引脚:侧面露出一排镀锡小方块
  qfn(s = 5, n = 8, lines = ['PS-45', '2447'], o = {}) { const p = (s * .8) / (n - 1), h = o.h || .85, w = o.w || s; for (let e = 0; e < 4; e++) { const D = (e % 2 ? w : s) / 2, m = e % 2 ? n : Math.max(3, Math.round(n * w / s)), q = e % 2 ? p : (w * .8) / (m - 1); this.at(0, 0, e * Math.PI / 2, () => { for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * q; this.pad(x, D + .12, q * .5, .55, .04); this.box([x, .12, D - .04], [q * .48, .2, .12], MT.tin, { r: .02 }); this.put(T_FILLET, [x, .08, D + .11], [.1, .08, q * .22], MT.solder, { q: Q4.yaw(-Math.PI / 2) }); } }); } this.box([0, h / 2 + .03, 0], [w, h, s], MT.epoxy, { r: .05, d: this.face('q' + lines[0], w, s, Math.min(80, 600 / Math.max(w, s)), g => chipFace(g, w, s, lines, { dotR: s * .04 })) }); return this; }
  // 球栅阵列:从侧面能看到最外圈的锡球
  bga(w, d, h, lines, o = {}) { const p = o.pitch || .8, by = .3, nx = Math.floor(w * .9 / p), nz = Math.floor(d * .9 / p); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { if (i > 0 && i < nx && j > 0 && j < nz) continue; const x = (i - nx / 2) * p, z = (j - nz / 2) * p; this.ball([x, by * .5, z], [p * .56, by * 1.15, p * .56], MT.solder); this.pad(x, z, p * .5, p * .5, p * .25); } this.box([0, by + .11, 0], [w, .2, d], mm(MT.substrate, { k: K.plain }), { r: .02 }); this.box([0, by + .2 + (h - by - .2) / 2, 0], [w, h - by - .2, d], MT.epoxy, { r: .05, d: this.face('b' + lines[0] + w, w, d, Math.min(56, 620 / Math.max(w, d)), g => chipFace(g, w, d, lines, o)) }); return this; }
  crystal(w = 3.2, d = 2.5, t = '25.000') { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.pad(a * w * .36, b * d * .34, w * .36, d * .4); this.box([0, .2, 0], [w, .36, d], MT.alumina, { r: .05 }); this.box([0, .56, 0], [w * .92, .42, d * .9], MT.nickel, { r: .16, d: this.face('x' + t, w * .92, d * .9, 80, g => { g.fillStyle = LASER; g.font = `500 ${d * .28}px ${FONT}`; g.fillText(t, 0, 0); }) }); return this; }
  // 屏蔽罩:冲压薄钢板,圆角,顶上一排散热孔(画上去)
  shield(w, d, h, lines, o = {}) { this.box([0, h / 2 + .05, 0], [w, h, d], MT.nickel, { r: .35, d: this.face('s' + lines[0], w, d, 900 / Math.max(w, d), g => { g.fillStyle = LASER; g.textAlign = 'left'; lines.forEach((t, i) => { g.font = `${i ? 400 : 700} ${d * (i ? .062 : .10)}px ${FONT}`; g.fillText(t, -w * .4, -d * .22 + i * d * .105); }); matrix2d(g, w * .27, d * .06, d * .30, 22, INK, 9); g.fillStyle = INK; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-w * .36 + i * w * .055, d * .36, d * .018, 0, 7); g.fill(); } }) }); for (let i = 0; i < Math.floor(w / 3); i++) for (const s of [-1, 1]) this.put(T_FILLET, [-w / 2 + 1.5 + i * 3, .12, s * (d / 2 + .1)], [.12, .12, .45], MT.solder, { q: Q4.yaw(-s * Math.PI / 2) }); return this; }
  screw(r = 2.4) { this.cyl([0, .12, 0], r * 1.25, .24, MT.zinc, { r: .06 }); this.put(T_SCREW, [0, .24 + r * .30, 0], [r, r * .30, r], MT.zinc, { q: Q4.yaw(this.rnd() * 3) }); return this; }
  standoff(h = 3, r = 2.2) { this.put(T_HEX, [0, h / 2, 0], [r, h / 2, r], MT.nickel, { a: r * .52 }); return this; }
  hole(d, ring) { this.ink(B => { B.each(['cu'], g => { g.beginPath(); g.arc(0, 0, ring / 2 + .3, 0, 7); g.fill(); }, '#000'); B.each(['cu', 'ex'], g => { g.beginPath(); g.arc(0, 0, ring / 2, 0, 7); g.fill(); }); B.each(['hole', 'cu', 'ex'], g => { g.beginPath(); g.arc(0, 0, d / 2, 0, 7); g.fill(); }, '#000'); B.each(['hole'], g => { g.beginPath(); g.arc(0, 0, d / 2, 0, 7); g.fill(); }); for (let i = 0; i < 8; i++) B.via(Math.cos(i * .785) * (ring + d) / 4, Math.sin(i * .785) * (ring + d) / 4, .3, .42, 1); }); return this; }

  // —— 连接器 ——
  // 排线座:浅色胶壳 + 一排触点 + 深色翻盖
  fpc(n = 24, p = .5, o = {}) { const w = n * p + 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * p; this.pad(x, -2.1, p * .56, 1.1, .03); this.box([x, .16, -1.95], [p * .36, .14, 1], MT.gold, { r: .03 }); this.put(T_FILLET, [x, .1, -2.5], [.12, .07, p * .2], MT.solder, { q: Q4.yaw(Math.PI / 2) }); this.box([x, .72, .3], [p * .34, .16, 1.8], MT.gold, { r: .03 }); } this.box([0, .5, -.9], [w, .95, 1.3], o.m || MT.nylonWhite, { r: .08 }); this.box([0, .28, .5], [w, .5, 1.7], o.m || MT.nylonWhite, { r: .06 }); for (const s of [-1, 1]) this.box([s * (w / 2 - .5), .5, .5], [1, .95, 1.9], o.m || MT.nylonWhite, { r: .08 }); this.box([0, 1.02, .55], [w - 2.3, .22, 1.5], MT.lcp, { r: .08 }); return this; }
  // 双排针
  header(n = 5, o = {}) { const p = 2.54; this.box([0, 1.3, 0], [n * p, 2.5, p * 2], MT.lcp, { r: .3 }); for (let i = 0; i < n; i++) for (const s of [-.5, .5]) { const x = (i - (n - 1) / 2) * p; this.box([x, 4.2, s * p], [.64, 8, .64], MT.gold, { r: .16 }); this.pad(x, s * p, 1.5, 1.5, .7); } return this; }
  // 笔记本内存条 + 插座。自己的坐标:长边沿 x,插座在 +z。Bd = 内存条自己那张图,mi = 它在场景里的编号
  sodimm(Bd, mi, o = {}) {
    const y = 2.3, S = this.S, W = 69.6, D = 30; this.box([0, y + .6, 0], [W, 1.2, D], MT.maskGreen, { r: .06, d: mi }); const M = new Pen(S, Bd, this.y + y + 1.2, (() => { const c = this.w([0, 0, 0]); return [c[0], c[2], this.a + this.base[2]]; })());
    // 插座:一条黑胶壳,上下两排触点,两边是不锈钢卡臂
    this.box([0, 1.1, D / 2 + 3.1], [74, 2.1, 6.4], MT.lcp, { r: .12 }); this.box([0, 3.5, D / 2 + 4.2], [74, 2.7, 4.2], MT.lcp, { r: .16 }); this.box([0, 4.55, D / 2 + 1.6], [74, .6, 2.6], MT.lcp, { r: .1 }); for (const s of [-1, 1]) this.box([s * 35.9, 3, D / 2 + 1], [2.2, 3.7, 3.4], MT.lcp, { r: .2 });
    for (let i = 0; i < 128; i++) { const x = (i - 63.5) * .5 + (i > 52 ? .9 : -.9); if (Math.abs(x) > 33) continue; this.pad(x, D / 2 + 7.1, .28, 1.3, .04); this.put(T_LEAD, [x, .42, D / 2 + 6.7], [.55, .40, .1], MT.lead, { r: .06, q: Q4.yaw(-Math.PI / 2) }); this.put(T_FILLET, [x, .09, D / 2 + 7.32], [.11, .09, .11], MT.solder, { q: Q4.yaw(-Math.PI / 2) }); this.box([x, 4.08, D / 2 + .35], [.2, .1, 1.5], MT.gold, { r: .03 }); }
    for (const s of [-1, 1]) { this.box([s * 36.6, 2.2, -1], [.35, 2.2, 33], MT.steel, { r: .1 }); this.box([s * 36.9, 3.9, -11.5], [1.3, .35, 4.2], MT.steel, { r: .12 }); this.box([s * 36, 3.75, -11.5], [1.4, .3, 3], MT.steel, { r: .12 }); this.box([s * 36.6, .9, -13.4], [2.4, 1.8, 3.4], MT.lcp, { r: .2 }); this.at(s * 36.6, -14.4, 0, () => this.pad(0, 0, 3, 2)); }
    // 条上:四颗颗粒、供电芯片、每颗旁边一排去耦、右边金手指
    M.ink(B => { B.pour(0, 0, 68.6, 29, .5); B.each(['cu'], g => { for (const x of [-26.2, -11.4, 11.4, 26.2]) B.rr(g, x, -3, 12.4, 17, .8); }, '#000'); for (const x of [-26.2, -11.4, 11.4, 26.2]) for (let i = 0; i < 16; i++) { const a = x - 4.6 + i * .61; B.trace([[a, 3], [a + (i % 2 ? .1 : 0), 7.6 + (i % 4) * .35], [a * .985, 10.2], [a * .985, 13]], .11, { gap: .1 }); if (i % 3 === 0) B.via(a, 7.1 + (i % 2) * .6, .18, .36); } for (let i = 0; i < 128; i++) { const x = (i - 63.5) * .5 + (i > 52 ? .9 : -.9); if (Math.abs(x) < 33.4) { B.each(['cu', 'ex'], g => B.rr(g, x, 13.55, .32, 2.3, .04)); } } for (let i = 0; i < 46; i++) { B.via(-33.7 + i * 1.5, -14.2, .22, .42); } B.each(['ex', 'cu'], g => { g.fillRect(-34.8, -14.96, 0, 0); }); B.text(0, -13, 'NM-1608S  4GB 1Rx16  DDR4', .95, 0); });
    [-26.2, -11.4, 11.4, 26.2].forEach((x, i) => M.jit(x, -3.4, Math.PI, () => M.bga(9.2, 13.4, 1.05, ['NM4R1608', 'DDR4 8Gb', '2451 A' + (i + 1), 'B7T' + (4 + i)], { qr: 1.5, seed: 5 + i, key: i }), .6));
    for (const x of [-26.2, -11.4, 11.4, 26.2]) { for (let i = 0; i < 6; i++) M.jit(x - 4 + i * 1.6, 5.1, Math.PI / 2, () => M.mlcc('0402')); for (let i = 0; i < 7; i++) M.jit(x - 4.2 + i * 1.4, -12, 0, () => M.mlcc('0201')); }
    M.jit(0, -4.4, Math.PI, () => M.qfn(2.6, 5, ['SPD', '04A'])); for (let i = 0; i < 4; i++) { M.jit(-3 + i * 2, 1.2, Math.PI / 2, () => M.mlcc('0603')); M.jit(-3 + i * 2, 5.2, Math.PI / 2, () => (i % 2 ? M.res('0402') : M.mlcc('0402'))); } for (let i = 0; i < 4; i++) { M.jit(-3.3 + i * 2.2, -9.2, 0, () => M.mlcc('0603')); M.jit(-3 + i * 2, 9.2, Math.PI / 2, () => M.res('0402')); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) M.jit(s * 33, -8 + i * 2.1, 0, () => (i % 2 ? M.res('0402') : M.mlcc('0402')));
    M.at(18.8, -3, Math.PI / 2, () => 0); return M; }
  // 裸片封装的处理器:绿色基板上两片镜面硅,四周一圈小电容,边上封着一道黑胶
  cpu(o = {}) {
    const W = 45, D = 32, y = .42; for (let i = 0; i < 56; i++) for (const s of [-1, 1]) { this.ball([(i - 27.5) * .8, .2, s * (D / 2 - .7)], [.46, .46, .46], MT.solder); if (i < 38) this.ball([s * (W / 2 - .7), .2, (i - 18.5) * .8], [.46, .46, .46], MT.solder); }
    const f = this.face('cpu', W, D, 44, g => { g.strokeStyle = '#200'; g.fillStyle = LASER; for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { g.fillRect(-W / 2 + 1.6 + i * 1.66, s * (D / 2 - 1.5) - .3, .85, .6); } for (const [x, z] of [[-20.6, 0], [20.6, -9], [20.6, 9]]) { g.beginPath(); g.arc(x, z, .5, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-21.8, 15.3); g.lineTo(-20, 15.3); g.lineTo(-21.8, 13.5); g.fill(); matrix2d(g, -19.2, -11.4, 3, 18, INK, 21); g.fillStyle = INK; g.font = `500 1.05px ${FONT}`; g.fillText('QX-512  2.4G', 13.6, 12.9); g.fillText('E451 R02', 13.6, -13.2); });
    this.box([0, y + .55, 0], [W, 1.05, D], mm(MT.substrate, { k: K.plain, c: [.010, .040, .020] }), { r: .06, d: f }); const t = y + 1.075; const up = this.y; this.y += t; const B = this.B; this.B = null;
    const die = (x, z, w, d, tx) => this.at(x, z, 0, () => { this.box([0, .42, 0], [w, .72, d], MT.silicon, { r: .025, d: this.face('die' + w, w, d, 70, g => { g.fillStyle = LASER; g.font = `400 ${d * .075}px ${FONT}`; tx.forEach((q, i) => g.fillText(q, -w * .22, d * .30 + i * d * .095)); matrix2d(g, w * .39, d * .36, d * .13, 14, LASER, 4); }) }); for (const [a, L, H] of [[0, w, d], [Math.PI / 2, d, w], [Math.PI, w, d], [-Math.PI / 2, d, w]]) this.at(0, 0, a, () => { this.put(T_FILLET, [0, .20, H / 2 + .42], [.44, .20, L / 2 + .02], MT.underfill, { q: Q4.yaw(-Math.PI / 2) }); this.ball([L / 2 + .02, .02, H / 2 + .02], [1.06, .5, 1.06], MT.underfill); }); });
    die(-6.2, 0, 19.6, 12.4, ['QX 512', 'E451B032']); die(12.8, 0, 8.6, 11.2, ['IO 64', 'E450']);
    for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { if (Math.abs(i - 8) > 6 && s < 0) continue; this.jit(-15.8 + i * 1.18, s * 8.6, Math.PI / 2, () => this.mlcc('0402')); if (i % 2 === 0) this.jit(-15.6 + i * 1.18, s * 10.4, 0, () => this.mlcc('0402')); } for (let i = 0; i < 8; i++) for (const s of [-1, 1]) this.jit(9 + i * 1.1, s * 7.9, Math.PI / 2, () => this.mlcc('0201')); for (let i = 0; i < 7; i++) this.jit(-18, -4.2 + i * 1.4, 0, () => this.mlcc('0402')); for (let i = 0; i < 6; i++) this.jit(19, -4 + i * 1.6, 0, () => this.mlcc('0402')); this.y = up; this.B = B; return this; }
  usbc() { const q = Q4.axis([1, 0, 0], Math.PI / 2); this.put(T_FRAME, [0, 1.66, 0], [4.5, 3.75, 1.6], MT.nickel, { q, r: 1.5, a: .3 }); this.box([0, 1.66, -2.9], [8.2, 2.5, 1.2], MT.lcp, { r: .5 }); this.box([0, 1.66, .4], [6.6, .7, 5.6], MT.lcp, { r: .1 }); for (let i = 0; i < 12; i++) this.box([(i - 5.5) * .5, 2.03, 1], [.26, .05, 4], MT.gold, { r: .02 }); for (const s of [-1, 1]) this.pad(s * 4.6, 0, .9, 1.8, .4); return this; }
}

// 一簇去耦电容:真板子上的小贴片都是成排成列、方向一致的,不是撒胡椒面
function rowOf(P, n, dx, dz, f) { for (let i = 0; i < n; i++) P.jit((i - (n - 1) / 2) * dx, (i - (n - 1) / 2) * dz, 0, () => f(i)); }
// 一把并行线从 A 口走到 B 口:先直走,再 45° 斜过去,中间可以加等长绕线
function bus(B, a, b, n, pa, pb, w, o = {}) {
  const horiz = o.dir !== 'z'; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, p = horiz ? [a[0], a[1] + k * pa] : [a[0] + k * pa, a[1]], q = horiz ? [b[0], b[1] + k * pb] : [b[0] + k * pb, b[1]]; const u = horiz ? 0 : 1, v = 1 - u, d = q[v] - p[v], sg = Math.sign(q[u] - p[u]), m = (p[u] + q[u]) / 2 + (o.shift || 0) - k * (o.skew ?? .5) * pa * Math.sign(d || 1) * sg; const pts = [p.slice()], add = (x, y) => pts.push(horiz ? [x, y] : [y, x]); const h = Math.abs(d) / 2; const x1 = m - sg * h, x2 = m + sg * h;
    if (o.snake && i % o.snake.every === 0) { const S = o.snake, t = S.at === 'b' ? x2 + sg * S.off : p[u] + sg * S.off, yy = S.at === 'b' ? q[v] : p[v]; const add2 = () => { for (let j = 0; j < S.n; j++) { const c = t + sg * j * S.pitch * 2; add(c, yy); add(c + sg * S.pitch * .3, yy + S.amp); add(c + sg * S.pitch, yy + S.amp); add(c + sg * S.pitch * 1.3, yy); } }; if (S.at !== 'b') add2(); add(x1, p[v]); add(x2, q[v]); if (S.at === 'b') add2(); } else { add(x1, p[v]); add(x2, q[v]); } pts.push(q.slice()); B.trace(pts, w, { gap: o.gap ?? w }); } }
