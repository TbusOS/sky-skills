import { C, tw, linear, clipPoly, area, mixHex, contrast } from '../scripts/figkit.mjs';

// 光、电、声、无线:本来就有颜色、有形状的物理量。曲线和图形都按公式算,输入在每张图的开头。

/** CIE 1931 2° 光谱轨迹:[波长 nm, x, y],标准表里的值。 */
const LOCUS = [[380, .1741, .0050], [420, .1714, .0051], [430, .1689, .0069], [440, .1644, .0109], [450, .1566, .0177], [460, .1440, .0297], [465, .1355, .0399], [470, .1241, .0578], [475, .1096, .0868], [480, .0913, .1327], [485, .0687, .2007], [490, .0454, .2950], [495, .0235, .4127], [500, .0082, .5384], [505, .0039, .6548], [510, .0139, .7502], [515, .0389, .8120], [520, .0743, .8338], [525, .1142, .8262], [530, .1547, .8059], [540, .2296, .7543], [550, .3016, .6923], [560, .3731, .6245], [570, .4441, .5547], [580, .5125, .4866], [590, .5752, .4242], [600, .6270, .3725], [610, .6658, .3340], [620, .6915, .3083], [640, .7190, .2809], [700, .7347, .2653]];
const xy = l => LOCUS.find(p => p[0] === l).slice(1);
/** 过所有点的闭合前曲线(Catmull-Rom),轨迹转弯急的地方不折角。 */
const spline = q => q.slice(1).reduce((d, p, i) => { const a = q[i - 1] || q[i], b = q[i], e = q[i + 2] || p; return d + ` C${(b[0] + (p[0] - a[0]) / 6).toFixed(1)},${(b[1] + (p[1] - a[1]) / 6).toFixed(1)} ${(p[0] - (e[0] - b[0]) / 6).toFixed(1)},${(p[1] - (e[1] - b[1]) / 6).toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`; }, `M${q[0].map(v => v.toFixed(1)).join(',')}`);
/** xy 色度 → 屏幕上看着接近的 sRGB。超出色域的往白里收。 */
const seen = (x, y) => { const X = x / y, Z = (1 - x - y) / y; let v = [3.2406 * X - 1.5372 - 0.4986 * Z, -0.9689 * X + 1.8758 + 0.0415 * Z, 0.0557 * X - 0.204 + 1.057 * Z]; const lo = Math.min(...v, 0); v = v.map(a => a - lo); const hi = Math.max(...v); return '#' + v.map(a => Math.round(255 * Math.min(1, (a / hi) ** (1 / 2.2))).toString(16).padStart(2, '0')).join(''); };
const rad = d => d * Math.PI / 180, pol = (cx, cy, r, d) => [cx + r * Math.sin(rad(d)), cy - r * Math.cos(rad(d))];      // 角度从正上方起,顺时针
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
/** 可重复的伪随机数。 */
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 2 ** 32;
/** USB-C 母座正面。A1 → A12 是上排,B12 → B1 是下排,脚 i 和脚 23 − i 转 180° 重合。 */
const USBC = ['GND', 'TX1+', 'TX1−', 'VBUS', 'CC1', 'D+', 'D−', 'SBU1', 'VBUS', 'RX2−', 'RX2+', 'GND', 'GND', 'RX1+', 'RX1−', 'VBUS', 'SBU2', 'D−', 'D+', 'CC2', 'VBUS', 'TX2−', 'TX2+', 'GND'];
const usbKind = s => /^[TR]X/.test(s) ? 'hs' : /^D/.test(s) ? 'usb2' : /^CC/.test(s) ? 'cc' : /^SBU/.test(s) ? 'sbu' : s.toLowerCase();
/** 画母座,(cx, cy) 是中心,k 是每毫米几像素。paint(i, 信号) 返回颜色,null 是没用到。 */
function usbcFace(f, cx, cy, k, paint, o = {}) {
  const W = 8.34 * k, H = 2.56 * k, t = Math.max(3.5, .3 * k), th = (o.tongue ?? .74) * k, tw_ = 6.69 * k, cw = .38 * k, ch = th * .42;
  f.rect(cx - W / 2 - t, cy - H / 2 - t, W + t * 2, H + t * 2, { r: H / 2 + t - .1, fill: f.grad('usbshell', [[0, f.shade('metal', .45)], [.5, 'metal'], [1, f.shade('metal', -.3)]]), stroke: f.shade('metal', -.4), sw: 1 });
  f.rect(cx - W / 2, cy - H / 2, W, H, { r: H / 2 - .1, fill: C.dark });
  f.rect(cx - tw_ / 2, cy - th / 2, tw_, th, { r: Math.min(8, th * .16), fill: 'silicon' });
  USBC.forEach((s, i) => { const top = i < 12, x = cx + ((top ? i : i - 12) - 5.5) * .5 * k, c = paint(i, s), y = top ? cy - th / 2 + th * .04 : cy + th / 2 - th * .04 - ch; f.rect(x - cw / 2, y, cw, ch, { r: Math.min(5, cw * .2), fill: c || f.shade('silicon', .16) }); o.each?.(i, s, x, y, cw, ch, top); });
  return { W, H, t };
}
const besY = (n, x) => { const M = 240; let s = 0, q = 0; for (let i = 0; i < M; i++) { const t = Math.PI * (i + .5) / M; s += Math.sin(x * Math.sin(t) - n * t); } const T = 7, K = 1400; for (let i = 0; i < K; i++) { const t = T * (i + .5) / K; q += (Math.exp(n * t - x * Math.sinh(t)) + (n % 2 ? -1 : 1) * Math.exp(-n * t - x * Math.sinh(t))) * T / K; } return s / M - q / Math.PI; };
/** 深色屏上的强调线要提亮多少:蓝压得深,橙不用怎么动。 */
const TH_dark = () => contrast(C.blue, C.dark) < 4 ? .42 : .08;
/** 完全椭圆积分 K、E(算术几何平均),m = k²。 */
const ellKE = m => { let a = 1, b = Math.sqrt(1 - m), c = Math.sqrt(m), s = c * c / 2, p = 1; for (let i = 0; i < 9; i++) { const q = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = q; s += p * c * c; p *= 2; } const K = Math.PI / 2 / a; return [K, K * (1 - s)]; };

export default [
{
  name: 'colour-gamut', w: 1120, h: 620,
  aria: 'The horseshoe of visible colour with three triangles on it: sRGB dashed, P3 thin, and one example panel as the accent; beside it, three pairs of swatches the panel can and cannot show',
  tag: { en: 'Colour gamut · which colours are missing', zh: '色域图 · 少的是哪些颜色' },
  cap: { en: 'A coverage percentage hides where the hole is. The horseshoe shows it: the triangle falls short mostly at the green corner. Coverage is the area of the overlap, computed from the six corner points.', zh: '覆盖率一个百分比看不出缺在哪。马蹄图看得出：三角形主要差在绿色那个角。覆盖率由两个三角形的六个顶点求交、算面积得出。' },
  draw(f) {
    const p3 = [[.680, .320], [.265, .690], [.150, .060]], srgb = [[.640, .330], [.300, .600], [.150, .060]], me = [[.672, .324], [.284, .655], [.151, .058]];
    const cov = (a, b) => area(clipPoly(a, b)) / area(b) * 100;
    f.title(`${cov(me, p3).toFixed(0)}% of P3, and the biggest gap is in the greens`, 'CIE 1931 chromaticity, corner points of an example panel');
    const X = linear(0, .75, 64, 604), Y = linear(0, .85, 566, 92 + 0);
    const d = spline(LOCUS.map(p => [X(p[1]), Y(p[2])])) + ' Z';
    for (let i = 0; i <= 7; i++) { if (i) f.line(X(i / 10), Y(0), X(i / 10), Y(.85), { w: .7 }); f.text(X(i / 10), Y(0) + 20, (i / 10).toFixed(1), { size: 12.5, fill: C.mut, anchor: 'middle' }); }
    for (let i = 1; i <= 8; i++) { f.line(X(0), Y(i / 10), X(.75), Y(i / 10), { w: .7 }); f.text(X(0) - 9, Y(i / 10) + 4.5, (i / 10).toFixed(1), { size: 12.5, fill: C.mut, anchor: 'end' }); }
    f.clip('hs', d, () => { const s = .02; for (let a = 0; a < .75; a += s) for (let b = 0; b < .86; b += s) { const cx = a + s / 2, cy = Math.max(.012, b + s / 2); if (cx + cy > 1.04) continue; const c = mixHex(seen(cx, cy), '#ffffff', .46); f.use(c); f.raw(`<rect x="${X(a).toFixed(1)}" y="${Y(b + s).toFixed(1)}" width="${(X(s) - X(0) + .6).toFixed(1)}" height="${(Y(0) - Y(s) + .6).toFixed(1)}" fill="${c}"/>`); } });
    f.path(d, { tone: 'ink', w: 1.4 });
    [460, 480, 500, 520, 540, 560, 580, 600, 620].forEach(l => { const [a, b] = xy(l), left = l < 510, top = l >= 510 && l < 535; f.circle(X(a), Y(b), 2.4, { fill: C.ink }); f.text(X(a) + (left ? -9 : top ? 0 : 9), Y(b) + (top ? -10 : 3), l, { size: 12.5, fill: C.mut, anchor: left ? 'end' : top ? 'middle' : undefined }); });
    const tri = (t, o) => f.poly(t.map(p => [X(p[0]), Y(p[1])]), { close: true, ...o });
    tri(srgb, { tone: 'ink', w: 1.2, dash: '5 4' }); tri(p3, { tone: 'ink', w: 1.4 }); tri(me, { tone: 'white', w: 6 }); tri(me, { tone: 'blue', w: 3 }); me.forEach(p => f.circle(X(p[0]), Y(p[1]), 5, { fill: C.white, stroke: C.blue, sw: 2.4 }));
    // 右边
    const x = 668; f.legend(x, 118, [['blue', 'this panel'], ['ink', 'P3'], ['dash', 'sRGB']]);
    [[`${(Math.floor(cov(me, srgb) * 10) / 10).toFixed(1)}%`, 'of sRGB', 'every photo from a phone set to standard colour'], [`${cov(me, p3).toFixed(0)}%`, 'of P3', 'what newer phones shoot and stream']].forEach(([a, b, c], i) => { f.stat(x + i * 232, 192, a, b, c, { size: 44, w: 190, fill: i ? C.blueD : C.ink }); });
    f.text(x, 296, 'What the eye gets', { size: 15, weight: 600 });
    [['A green traffic light', [.270, .676], [.284, .655], 'a little yellower than the file says'], ['Tomato', [.630, .332], [.630, .332], 'the same'], ['Late evening sky', [.172, .100], [.172, .100], 'the same']].forEach(([n, a, b, note], i) => { const y = 316 + i * 74, ca = mixHex(seen(...a), i === 2 ? '#1b2340' : '#2b2b2b', .3), cb = mixHex(seen(...b), i === 2 ? '#1b2340' : '#2b2b2b', .3); f.use(ca, cb); f.rect(x, y, 78, 54, { r: 8, fill: ca }); f.rect(x + 78, y, 78, 54, { r: 8, fill: cb }); f.rect(x + 70, y, 8, 54, { fill: ca }); f.rect(x + 78, y, 8, 54, { fill: cb }); f.text(x + 174, y + 23, n, { size: 15, weight: 600 }); f.para(x + 174, y + 43, 250, note, { size: 13, fill: C.mut, lh: 17 }); });
    f.text(x, 554, 'left: the P3 file · right: this panel · shown in plain screen colour', { size: 13, fill: C.mut });
    f.text(604, 600, 'x', { size: 13, fill: C.mut, anchor: 'end' }); f.text(40, 88, 'y', { size: 13, fill: C.mut });
  },
},
{
  name: 'usb-c-pins', w: 1120, h: 622,
  aria: 'A USB-C socket seen from the front with its 24 contacts coloured by job, above five small sockets that light only the contacts set aside for each use; the pairs taken by video are the accent',
  tag: { en: 'USB-C contacts · who uses which pins', zh: 'USB-C 触点图 · 哪种用法占哪些脚' },
  cap: { en: 'One socket drawn large enough to read, then the same socket five times with only the contacts set aside for that use lit. The colours sit point-symmetric around the centre, which is why the plug works both ways up. Contact counts are taken from the pin list.', zh: '先把一个母座画到看得清每只脚，再把它缩小画五遍，每遍只点亮留给这种用法的脚。颜色绕中心转半圈能重合，所以插头正反都能插。脚数从引脚表里数出来。' },
  draw(f) {
    const COL = { gnd: 'metal', vbus: 'sand', hs: 'teal', usb2: 'sage', cc: 'plum', sbu: 'rose' }, lane = 8.1, lanes2 = i => [9, 10, 21, 22].includes(i);
    f.title('Four lanes of video take every fast pair, and USB is left with its two old wires', 'USB-C socket seen from the front, 24 contacts, unflipped plug, DisplayPort over the same connector');
    const k = 91, cx = 435, cy = 232;
    usbcFace(f, cx, cy, k, (i, s) => COL[usbKind(s)], { each(i, s, x, y, w, h, top) { f.text(x, y + h / 2 + 4.8, (top ? 'A' : 'B') + (top ? i + 1 : 24 - i), { size: 13, weight: 600, anchor: 'middle', fill: C.white }); f.text(x, top ? cy - 48 : cy + 58, s, { size: 13, weight: 500, fill: C.darktext, anchor: 'middle' }); } });
    // 每种颜色管什么
    const n = kk => USBC.filter(s => usbKind(s) === kk).length, L = [['hs', 'Fast contacts', 'four pairs, USB 3 or video'], ['vbus', 'Power', '5 to 48 V'], ['gnd', 'Ground', 'return path'], ['usb2', 'USB 2.0', 'one pair, wired twice'], ['cc', 'CC', 'which way up, how much power'], ['sbu', 'SBU', 'video side channel']];
    L.forEach(([kk, a, b], i) => { const y = 112 + i * 43; f.rect(884, y - 13, 26, 26, { r: 6, fill: COL[kk] }); f.text(897, y + 4.8, n(kk), { size: 13.5, weight: 600, anchor: 'middle', fill: C.white }); f.text(922, y - 1, a, { size: 14.5, weight: 600 }); f.text(922, y + 16, b, { size: 12.5, fill: C.mut }); });
    // 五种用法
    const base = kk => ['gnd', 'vbus', 'cc'].includes(kk), U = [
      ['Charging', 'up to 240 W', '', i => base(usbKind(USBC[i])) && COL[usbKind(USBC[i])]],
      ['USB 2.0', '480 Mbps', '', i => (base(usbKind(USBC[i])) || usbKind(USBC[i]) === 'usb2') && COL[usbKind(USBC[i])]],
      ['USB 3.2', '10 Gbps, one pair each way', '', i => { const q = usbKind(USBC[i]); return (base(q) || q === 'usb2' || (q === 'hs' && !lanes2(i))) && COL[q]; }],
      ['Video on two pairs', `${(lane * 2).toFixed(1)} Gbps raw video link`, 'USB keeps 10 Gbps', i => lanes2(i) ? 'blue' : COL[usbKind(USBC[i])]],
      ['Video on four pairs', `${(lane * 4).toFixed(1)} Gbps raw video link`, 'USB drops to 480 Mbps', i => usbKind(USBC[i]) === 'hs' ? 'blue' : COL[usbKind(USBC[i])]],
    ];
    U.forEach(([a, b, c, fn], i) => { const x = 24 + i * 218, kk = 22.4, w = 8.34 * kk + 13.4; f.text(x + 2, 414, a, { size: 15.5, weight: 600 }); usbcFace(f, x + w / 2, 464, kk, fn, { tongue: 1.3 }); f.text(x + 2, 522, `${USBC.filter((_, j) => fn(j)).length} of 24 contacts`, { size: 13, fill: C.mut }); f.text(x + 2, 544, b, { size: 14 }); if (c) f.text(x + 2, 564, c, { size: 14, weight: i === 4 ? 600 : 400, fill: i === 4 ? C.blue : C.ink }); });
    f.line(24, 382, 1096, 382);
    f.foot('Flip the plug and the fast pairs swap sides: the socket reads which CC contact answered and routes them. Raw link rate, 8.1 Gbps a lane; about a fifth of it is coding.');
  },
},
{
  name: 'cable-section', w: 1120, h: 620,
  aria: 'Two USB-C cables cut through and drawn at the same scale: the full-featured one holds eighteen wires under foil and braid, the charging one holds five; the eight shielded fast wires are the accent',
  tag: { en: 'Cable cross-section · same plug, different inside', zh: '线缆剖面 · 插头一样，里面不一样' },
  cap: { en: 'Both ends look identical in the drawer, so cut them. Strand counts and wire sizes are to scale, and the wires are packed by a small solver, which is why they sit the way real ones do.', zh: '抽屉里两根线的插头一模一样，切开才看得出差别。线径和铜丝根数按比例画，摆放由一段小程序挤出来，所以看着像真的切口。' },
  draw(f) {
    // [种类, 半径 mm, 股数环, 初始角度, 初始半径占比]
    const full = [...seq(4, i => [['hs', .345, 1, i * 90 + 27, .78], ['hs', .345, 1, i * 90 + 63, .78]]).flat(), ['vbus', .46, 2, 45, .22], ['gnd', .46, 2, 135, .22], ['vbus', .46, 2, 225, .22], ['gnd', .46, 2, 315, .22], ['usb2', .28, 1, 352, .8], ['usb2', .28, 1, 8, .8], ['cc', .24, 1, 86, .82], ['cc', .24, 1, 96, .8], ['sbu', .24, 1, 175, .8], ['sbu', .24, 1, 187, .82]];
    const lite = [['vbus', .47, 2, 40, .5], ['gnd', .47, 2, 220, .5], ['usb2', .28, 1, 300, .6], ['usb2', .28, 1, 330, .6], ['cc', .24, 1, 130, .7]];
    const COL = { gnd: 'metal', vbus: 'sand', hs: 'blue', usb2: 'sage', cc: 'plum', sbu: 'rose' };
    const pack = (W, R) => { const p = W.map(([k, r, n, a, q]) => ({ k, r, n, x: Math.sin(rad(a)) * q * R, y: -Math.cos(rad(a)) * q * R })), pull = .004; for (let t = 0; t < 1400; t++) { const g = t < 1000 ? pull : 0; p.forEach((u, i) => { u.x *= 1 - g; u.y *= 1 - g; for (let j = i + 1; j < p.length; j++) { const v = p[j], dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1e-6, o = u.r + v.r + .012 - d; if (o > 0) { const e = o / d / 2; u.x -= dx * e; u.y -= dy * e; v.x += dx * e; v.y += dy * e; } } const d = Math.hypot(u.x, u.y), o = d + u.r - R; if (o > 0) { u.x -= u.x / d * o; u.y -= u.y / d * o; } }); } return p; };
    const cu = f.glow('cu', [[0, f.shade('copper', .42)], [.6, 'copper'], [1, f.shade('copper', -.3)]], { cx: .38, cy: .34, r: .7 }), tin = f.glow('tin', [[0, f.shade('metal', .6)], [1, f.shade('metal', -.32)]], { cx: .38, cy: .34, r: .7 });
    const strands = (x, y, R, rings, fill) => { const s = R / (2 * rings + 1); f.circle(x, y, R, { fill: f.shade('copper', -.55) }); for (let q = 0; q <= rings; q++) for (let i = 0; i < (q ? 6 * q : 1); i++) { const a = 60 * i / (q || 1) + q * 9; f.circle(x + 2 * s * q * Math.sin(rad(a)), y - 2 * s * q * Math.cos(rad(a)), s * .97, { fill }); } };
    const cut = (cx, cy, k, W, R, foil, braid, jac) => {
      const r1 = R * k, r2 = r1 + foil * k, r3 = r2 + braid * k, r4 = r3 + jac * k;
      f.circle(cx, cy + 5, r4 + 1, { fill: C.ink, op: .1 }); f.circle(cx, cy, r4, { fill: f.glow('jk', [[0, f.shade('rubber', -.2)], [.86, 'rubber'], [.97, f.shade('rubber', .16)], [1, f.shade('rubber', -.25)]]) });
      for (let i = 0; i < 5; i++) f.circle(cx, cy, r3 + (r4 - r3) * (.16 + i * .17), { fill: 'none', stroke: f.shade('rubber', i % 2 ? .1 : -.12), sw: .7, op: .7 });
      // 编织:一束束细铜丝里外交叠
      f.circle(cx, cy, r3, { fill: f.shade('metal', -.6) }); const n = Math.round(2 * Math.PI * (r2 + r3) / 2 / (.092 * k)); for (let i = 0; i < n; i++) { const a = 360 * i / n, w = Math.sin(rad(a * Math.round(n / 9) )) * .045 * k, m = (r2 + r3) / 2; [w, -w].forEach(o => f.circle(...pol(cx, cy, m + o, a + (o > 0 ? .6 : 0)), .05 * k, { fill: tin })); }
      f.circle(cx, cy, r2, { fill: f.shade('metal', .55), stroke: f.shade('metal', -.45), sw: 1 }); f.circle(cx, cy, r1, { fill: f.shade('silicon', -.62) });
      const wires = pack(W, R);
      // 填充纱:哪里空往哪里塞
      const rn = rng(7), yarn = []; for (let i = 0; i < 5200; i++) { const a = rn() * 360, q = Math.sqrt(rn()) * R, x = Math.sin(rad(a)) * q, y = -Math.cos(rad(a)) * q, r = .05 + rn() * .02; if (q + r > R - .02 || wires.some(w => Math.hypot(w.x - x, w.y - y) < w.r + r + .012) || yarn.some(w => Math.hypot(w[0] - x, w[1] - y) < w[2] + r + .006)) continue; yarn.push([x, y, r]); } yarn.forEach(([x, y, r], i) => f.circle(cx + x * k, cy + y * k, r * k, { fill: f.shade('shell', i % 3 ? -.12 : -.02) }));
      wires.forEach(w => { const x = cx + w.x * k, y = cy + w.y * k, r = w.r * k, c = COL[w.k]; f.circle(x, y, r, { fill: c, stroke: f.shade(c, -.3), sw: 1 }); f.circle(x, y, r * .93, { fill: 'none', stroke: f.shade(c, .22), sw: 1.2, op: .75 });
        if (w.k === 'hs') { const m = 26; f.circle(x, y, r * .82, { fill: f.shade('metal', -.78) }); for (let i = 0; i < m; i++) f.circle(...pol(x, y, r * .745, 360 * i / m), r * .078, { fill: tin }); f.circle(x, y, r * .665, { fill: C.white, stroke: C.rail, sw: .8 }); strands(x, y, r * .235, 1, tin); }
        else strands(x, y, r * (w.n === 2 ? .66 : .56), w.n, cu); });
      return { r: r4, r1, r2, r3, od: 2 * (R + foil + braid + jac) };
    };
    const n = (W, k) => W.filter(w => w[0] === k).length;
    f.title(`Same plug on both, but one cable hides ${full.length} wires and the other ${lite.length}`, 'two USB-C cables cut through, same scale, typical construction');
    const k = 84, cy = 326, A = cut(262, cy, k, full, 1.80, .05, .2, .6), B = cut(944, cy, k, lite, .99, .05, .18, .56);
    f.text(262, 588, `Full-featured, ${A.od.toFixed(1)} mm`, { size: 15.5, weight: 600, anchor: 'middle' }); f.text(944, cy + B.r + 34, `Charging, ${B.od.toFixed(1)} mm`, { size: 15.5, weight: 600, anchor: 'middle' });
    // 三层皮
    [[(A.r3 + A.r) / 2, 43, 'Jacket', 108], [(A.r2 + A.r3) / 2, 50, 'Braid, tinned copper', 132], [(A.r1 + A.r2) / 2, 57, 'Foil', 156]].forEach(([r, a, t, y]) => { const [x, yy] = pol(262, cy, r, a); const d = `M${x},${yy} L${x + (yy - y) * .55 + 6},${y} H536`; f.path(d, { tone: 'white', w: 3.4 }); f.path(d, { tone: 'ink', w: 1.1 }); f.circle(x, yy, 3, { fill: C.white, stroke: C.ink, sw: 1.2 }); f.text(544, y + 4.6, t, { size: 13.5 }); });
    // 中间的清单
    const X = 546, y0 = 214, c1 = 706, c2 = 762; f.text(c1, y0, 'full', { size: 13, fill: C.mut, anchor: 'end' }); f.text(c2, y0, 'charge', { size: 13, fill: C.mut, anchor: 'end' });
    [['hs', 'Fast, shielded'], ['vbus', 'Power'], ['gnd', 'Ground'], ['usb2', 'USB 2.0'], ['cc', 'CC, chip power'], ['sbu', 'Side channel']].forEach(([kk, t], i) => { const y = y0 + 34 + i * 33, h = kk === 'hs'; f.circle(X + 7, y - 5, 7.5, { fill: COL[kk] }); f.text(X + 24, y, t, { size: 14.5, weight: h ? 600 : 400, fill: h ? C.blue : C.ink }); [[c1, n(full, kk)], [c2, n(lite, kk)]].forEach(([x, v]) => f.text(x, y, v || '–', { size: 15, weight: 600, anchor: 'end', fill: h && v ? C.blue : v ? C.ink : C.mut })); });
    const yt = y0 + 34 + 6 * 33; f.line(X, yt - 21, c2, yt - 21, { tone: 'gray', w: 1.2 }); f.text(X, yt + 2, 'Wires', { size: 14.5, weight: 600 }); f.text(c1, yt + 2, full.length, { size: 15, weight: 600, anchor: 'end' }); f.text(c2, yt + 2, lite.length, { size: 15, weight: 600, anchor: 'end' });
    f.para(X, yt + 38, 216, 'Without the eight shielded wires there is no video and no fast USB.', { size: 13, fill: C.mut, lh: 19 });
  },
},
{
  name: 'spectrum-sharing', w: 1120, h: 640,
  aria: 'The 2.4 gigahertz band with three Wi-Fi channels drawn as hills and three narrow Bluetooth advertising channels standing in the valleys between them as the accent; below, all forty Bluetooth and sixteen Zigbee channels',
  tag: { en: 'Shared spectrum · where Bluetooth hides from Wi-Fi', zh: '频谱共用图 · 蓝牙躲在哪儿' },
  cap: { en: 'The hills are the summed spectrum of 56 subcarriers per Wi-Fi channel. The three advertising channels stand where the hills are lowest. Which cells below fall between the outermost subcarriers is worked out from the edges, so changing a Wi-Fi channel moves everything.', zh: '三座山是每个 Wi-Fi 信道 56 个子载波加起来的频谱。三个广播信道正好立在山谷里。下面哪些格子落在 Wi-Fi 最外侧子载波之间，是按频率边界算出来的，换一个 Wi-Fi 信道，整张图跟着变。' },
  draw(f) {
    const wifi = [1, 6, 11].map(n => [n, 2407 + 5 * n]), adv = { 2402: 37, 2426: 38, 2480: 39 }, sc = .3125, edge = 28 * sc;
    const ble = seq(40, k => 2402 + 2 * k), idx = c => adv[c] ?? (c - 2404) / 2 - (c > 2426 ? 1 : 0), clear = (c, half) => wifi.every(([, w]) => Math.abs(c - w) - half > edge);
    const zig = seq(16, i => [11 + i, 2405 + 5 * i]), data = ble.filter(c => !adv[c]), free = data.filter(c => clear(c, 1));
    f.title('Bluetooth calls out in the three gaps that Wi-Fi leaves', '2.4 GHz band, 2400 to 2483.5 MHz, Wi-Fi channels 1, 6 and 11 all busy; hill height is power, 10 dB per line');
    const X = linear(2399.6, 2484.4, 24, 1096), dB = linear(0, -30, 138, 392), y0 = 392;
    // 一个信道的功率谱:56 个子载波的 sinc² 之和,0.6 MHz 平滑
    const psd = (fr, c) => { let s = 0; for (let k = -28; k <= 28; k++) if (k) { const u = (fr - c - k * sc) / .25; s += Math.abs(u) < 1e-6 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2; } return s; }, sm = (fr, c) => { let s = 0; for (let i = -5; i <= 5; i++) s += psd(fr + i * .11, c); return s / 11; }, top = sm(2437, 2437);
    [0, -10, -20, -30].forEach(v => { f.line(24, dB(v), 1096, dB(v), { w: .8 }); });
    wifi.forEach(([n, c], i) => {
      const pts = []; for (let fr = Math.max(2399.6, c - 24); fr <= Math.min(2484.4, c + 24) + .001; fr += .25) pts.push([X(fr), Math.min(y0, dB(10 * Math.log10(sm(fr, c) / top)))]);
      const d = f.smooth(pts) + ` L${pts.at(-1)[0]},${y0} L${pts[0][0]},${y0} Z`;
      f.path(d, { fill: f.grad('hill', [[0, 'mist'], [1, f.shade('mist', .62)]]) }); f.clip('h' + i, d, () => { for (let k = -28; k <= 28; k++) if (k) f.line(X(c + k * sc), dB(0) - 4, X(c + k * sc), y0, { tone: f.shade('mist', .5), w: 1 }); });
      f.path(f.smooth(pts), { tone: 'mistD', w: 1.6 });
      f.text(X(c), dB(-13), `Wi-Fi ${n}`, { size: 26, weight: 600, anchor: 'middle' }); f.text(X(c), dB(-13) + 22, `${c} MHz, 20 MHz wide`, { size: 13.5, anchor: 'middle' });
    });
    f.line(24, y0, 1096, y0, { tone: 'ink', w: 1.4 });
    // 三个广播信道
    ble.filter(c => adv[c]).forEach(c => { const x = X(c), pts = seq(33, i => { const m = (i - 16) / 16 * 1.05; return [X(c + m), Math.min(y0, dB(-1 - 21 * m * m - 8 * m ** 4))]; }); f.path(f.smooth(pts) + ` L${pts.at(-1)[0]},${y0} L${pts[0][0]},${y0} Z`, { fill: 'blue' }); const e = c === 2402; f.text(e ? x - 4 : x, dB(0) - 20 + 2, adv[c], { size: 22, weight: 600, fill: C.blue, anchor: e ? undefined : 'middle' }); });
    // 40 个蓝牙信道
    const row = (y, t, note) => { f.text(24, y, t, { size: 14.5, weight: 600 }); f.text(24 + tw(t, 14.5, 600) + 12, y, note, { size: 13, fill: C.mut }); };
    row(432, 'Bluetooth Low Energy', `40 channels, 2 MHz each. Three to call out, ${data.length} to talk on, of which ${free.length} fall between the Wi-Fi carriers.`);
    ble.forEach(c => { const x = X(c - 1), w = X(c + 1) - x, a = adv[c], ok = clear(c, 1); f.rect(x + 1, 446, w - 2, 34, { r: 5, fill: a ? 'blue' : ok ? 'plum' : C.zone2 }); f.text(x + w / 2, 467.6, a ?? idx(c), { size: 12.5, weight: a || ok ? 600 : 400, anchor: 'middle', fill: a ? C.white : ok ? C.ink : C.mut }); });
    row(522, 'Zigbee', `16 channels, 2 MHz each, 5 MHz apart. ${zig.filter(z => clear(z[1], 1)).map(z => z[0]).join(', ').replace(/, (\d+)$/, ' and $1')} fall in the same gaps.`);
    zig.forEach(([n, c]) => { const x = X(c - 1), w = X(c + 1) - x, ok = clear(c, 1); f.rect(x + 1, 536, w - 2, 34, { r: 5, fill: ok ? 'sand' : C.zone2 }); f.text(x + w / 2, 557.6, n, { size: 12.5, weight: ok ? 600 : 400, anchor: 'middle', fill: ok ? C.ink : C.mut }); });
    [2400, 2410, 2420, 2430, 2440, 2450, 2460, 2470, 2480].forEach(v => { f.line(X(v), 584, X(v), 590, { tone: 'gray' }); f.text(X(v), 606, v === 2400 ? '2400 MHz' : v, { size: 12.5, fill: C.mut, anchor: v === 2400 ? undefined : 'middle' }); }); f.line(24, 584, 1096, 584, { tone: 'gray', w: 1.2 });
  },
},
{
  name: 'light-budget', w: 1120, h: 566,
  aria: 'A thick beam of warm light enters seven sheets of a display one after another and gets thinner at each, turning into red, green and blue at the colour filter, until a thread of light reaches an eye, marked as the accent',
  tag: { en: 'Light budget · from the lamp to the eye', zh: '光的预算 · 从灯到眼睛还剩多少' },
  cap: { en: 'Beam height is the amount of light, to scale, so the loss is something you see before you read a number. The warm glow on a sheet is what did not get through. Change one transmission and every beam after it changes.', zh: '光束的高度就是光的多少，按比例画，不用读数字就看得到亏在哪。每片上那团暖光是没穿过去的部分。改一个透过率，后面每一段光束都跟着变。' },
  draw(f) {
    const S = [['Light guide', .86], ['Diffuser films', .80], ['Rear polariser', .44], ['Open pixel area', .62], ['Colour filter', .30], ['Front polariser', .88], ['Cover glass', .92]], src = 8000;
    let v = 1; const L = S.map(([n, t]) => { const a = v; v *= t; return { n, t, a, b: v }; }), big = L.reduce((m, l) => l.a - l.b > m.a - m.b ? l : m), out = v * 100;
    f.title(`Of a hundred parts of light, ${out.toFixed(0)} reach your eye. One polariser eats ${((big.a - big.b) * 100).toFixed(0)}`, `one path through a liquid-crystal screen, beam height is light, the numbers on top are lost at each sheet; simplified, straight ahead, example panel lit at ${src.toLocaleString('en-US')} nits`);
    const yc = 242, H = 236, PW = 128, sx = .54, sk = -.2, X = i => 104 + i * 118, ctr = i => X(i) + PW * sx / 2, bh = q => q * 190, RGB = ['#cf6f66', '#7fae78', '#6d8ec9']; f.use(...RGB);
    const warm = i => f.mix('sand', C.white, [.35, .45, .62, .62, .62][Math.min(4, i)]);
    // 一段光:x1 → x2,高 h
    const beam = (x1, x2, q, i) => { const h = bh(q); if (i <= 4) { f.rect(x1, yc - h / 2, x2 - x1, h, { fill: f.grad('bm' + i, [[0, f.shade(warm(i), .1)], [.5, f.mix(warm(i), C.white, .5)], [1, f.shade(warm(i), .1)]]), stroke: f.mix('sand', 'sandD', .25), sw: .8 }); if (i === 3 || i === 4) for (let y = yc - h / 2 + 4; y < yc + h / 2 - 2; y += 5) f.line(x1, y, x2, y, { tone: 'sand', w: .8 }); } else RGB.forEach((c, j) => f.rect(x1, yc - h / 2 + j * h / 3, x2 - x1, h / 3 + .3, { fill: c })); };
    const sheet = i => { const { n, a, b } = L[i], lost = a - b; f.raw(`<g transform="matrix(${sx},${sk * sx * .9},0,1,${X(i)},${yc - H / 2 + PW * .5 * .1})">`);
      const R = (x, y, w, h, o) => f.raw(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${o.r ? ` rx="${o.r}"` : ''} fill="${o.fill}"${o.op ? ` opacity="${o.op}"` : ''}/>`), base = { 'Light guide': f.shade('glass', .2), 'Diffuser films': f.shade('shell', -.06), 'Rear polariser': f.shade('silicon', .28), 'Open pixel area': C.lcd, 'Colour filter': C.lcd, 'Front polariser': f.shade('silicon', .28), 'Cover glass': f.shade('glass', .25) }[n], hw = PW, hh = H;
      R(0, 0, hw + 9, hh, { r: 5, fill: f.shade(base, -.3) }); R(0, 0, hw, hh, { r: 5, fill: base });
      if (n === 'Light guide') for (let y = 0; y < 15; y++) for (let x = 0; x < 8; x++) { const s = 2.2 + y * .28; R(10 + x * 15 - s / 2, 14 + y * 15 - s / 2, s, s, { r: 3, fill: C.white }); }
      if (n === 'Diffuser films') for (let x = 0; x < 16; x++) R(4 + x * 7.7, 5, 2.6, hh - 10, { fill: C.white, op: .8 });
      if (/polariser/.test(n)) for (let x = 0; x < 26; x++) R(5 + x * 4.7, 5, 1.5, hh - 10, { fill: f.shade('silicon', n === 'Rear polariser' ? .62 : .5) });
      if (n === 'Open pixel area') for (let y = 0; y < 13; y++) for (let x = 0; x < 9; x++) { R(6 + x * 13.2, 7 + y * 17.4, 9.4, 12.4, { r: 1.5, fill: f.shade('glass', .35) }); R(6 + x * 13.2, 7 + y * 17.4, 4, 4, { fill: C.lcd }); }
      if (n === 'Colour filter') for (let x = 0; x < 12; x++) R(5 + x * 10, 5, 8, hh - 10, { r: 1.5, fill: RGB[x % 3] });
      if (n === 'Cover glass') f.raw(`<path d="M20,${hh - 6} L64,6 H88 L44,${hh - 6} Z M58,${hh - 6} L102,6 H110 L66,${hh - 6} Z" fill="${C.white}" opacity=".55"/>`);
      f.raw('</g>');
      // 吃掉的光:一团暖色
      const g = Math.min(H / 2 - 4, bh(a) / 2 * 1.02 + lost * 170 + 3); f.raw(`<ellipse cx="${ctr(i)}" cy="${yc}" rx="${(g * .27).toFixed(1)}" ry="${g.toFixed(1)}" fill="${f.glow('ht', [[0, 'clay', 1], [.6, 'clay', .95], [1, 'clay', 0]])}"/>`);
    };
    for (let i = 6; i >= 0; i--) { const x2 = i === 6 ? 1012 : ctr(i + 1); if (i === 6) beam(ctr(i), x2, L[i].b, i + 1); sheet(i); const x1 = i ? ctr(i - 1) : 62; beam(x1, ctr(i), L[i].a, i); const h = bh(L[i].a), c = i > 4 ? C.white : f.mix(warm(i), C.white, .6); f.raw(`<ellipse cx="${ctr(i)}" cy="${yc}" rx="${(h * .1).toFixed(1)}" ry="${(h / 2).toFixed(1)}" fill="${c}"/>`); }
    // 灯条
    f.rect(40, yc - 104, 24, 208, { r: 6, fill: 'metal', stroke: f.shade('metal', -.3) }); for (let i = 0; i < 6; i++) f.rect(47, yc - 94 + i * 33, 17, 22, { r: 3, fill: f.mix('sand', C.white, .35), stroke: 'sand' });
    // 眼睛
    f.path(`M1008,${yc} Q1040,${yc - 44} 1090,${yc - 6} M1008,${yc} Q1040,${yc + 40} 1090,${yc - 6}`, { tone: 'ink', w: 3 }); f.path(`M1008,${yc} Q1040,${yc - 44} 1090,${yc - 6} Q1040,${yc + 40} 1008,${yc} Z`, { fill: C.white, tone: 'ink', w: 2.6 }); f.circle(1033, yc - 2, 17, { fill: 'mistD' }); f.circle(1029, yc - 2, 8, { fill: C.ink }); f.circle(1026, yc - 6, 2.6, { fill: C.white });
    // 每层:剩多少
    const y1 = 420; f.text(24, y1, 'Lamp', { size: 14, weight: 600 }); f.text(24, y1 + 56, '100', { size: 25, weight: 600 });
    L.forEach((l, i) => { const x = X(i) + 8, hot = l === big, lost = (l.a - l.b) * 100; f.text(ctr(i) + 3, 104, `−${lost.toFixed(lost < 1 ? 1 : 0)}`, { size: hot ? 26 : 15, weight: 600, fill: C.clayD, anchor: 'middle' }); f.para(x, y1, 90, l.n, { size: 14, weight: 600, lh: 17 }); f.text(x, y1 + 56, (l.b * 100).toFixed(l.b < .1 ? 1 : 0), { size: 25, weight: 600, fill: C.ink }); f.text(x, y1 + 77, `passes ${(l.t * 100).toFixed(0)}%`, { size: 13, fill: C.mut }); });
    f.text(1096, y1, 'Your eye', { size: 14, weight: 600, anchor: 'end' }); f.text(1096, y1 + 56, `${Math.round(v * src / 5) * 5}`, { size: 34, weight: 600, fill: C.blue, anchor: 'end' }); f.text(1096, y1 + 77, 'nits', { size: 14, weight: 600, fill: C.blue, anchor: 'end' });
    f.foot('A straight-ahead model: some of the light a sheet turns away is reflected and used again, the rest warms the panel.');
  },
},
{
  name: 'scope-shot', w: 1120, h: 640,
  aria: 'The front of an oscilloscope with four power rails rising one after another on a dark grid; two cursors measure the gap between the third rail and the last, and the late memory rail is the accent',
  tag: { en: 'Scope screenshot · which rail is late', zh: '示波器截图 · 哪一路晚了' },
  cap: { en: 'Four rails, one time axis, two cursors. The shaded band is how long the last rail is allowed to take, so the late part is a visible length and not a number to look up. Times are measured on the trace, at 90% of each voltage.', zh: '四路电源、一根时间轴、两根光标。阴影是最后一路允许花的时间，超出来的那一截直接看得见，不用再去查数。时间从波形上量，取每路升到 90% 的时刻。' },
  draw(f) {
    const dv = 48, NX = 14, NY = 8, x0 = 54, y0 = 142, ms = 2, W = NX * dv, H = NY * dv, limit = 5, rn = rng(5), dark = '#101318'; f.use(dark);
    // 每路:[名字, 电压, V/格, 基线(格,从上往下), 开始 ms, 爬升 ms, 颜色]
    const CH = [['5 V', 5, 2, 2.95, 0, 2.2, 'sand'], ['3.3 V', 3.3, 2, 4.72, 3.4, 2.0, 'teal'], ['1.8 V', 1.8, 1, 6.45, 6.2, 1.3, 'plum'], ['1.1 V', 1.1, .5, 7.72, 15.6, 1.1, 'hot']], hot = f.mix('blue', C.white, TH_dark(f)), col = c => c === 'hot' ? hot : C[c];
    const T = i => (i / 4 - 2 * dv) / dv * ms, M = W * 4, tr = CH.map(([, V, , , s, r], c) => seq(M + 1, i => { const t = T(i) - s, u = Math.max(0, Math.min(1, t / r)), e = V * u * u * (3 - 2 * u), ring = t > r ? V * .035 * Math.exp(-(t - r) / .35) * Math.sin((t - r) * 9) : 0, dip = CH.slice(c + 1).reduce((q, [, , , , b, w]) => q + V * .022 * Math.exp(-(((T(i) - b - w * .5) / (w * .4)) ** 2)), 0); return Math.max(0, e + ring - (u > .9 ? dip : 0)) + (rn() - .5) * V * .012; }));
    const good = tr.map((a, c) => { const i = a.findIndex((q, j) => q >= .9 * CH[c][1] && a[j + 6] >= .9 * CH[c][1]); return T(i); }), dt = good[3] - good[2], late = dt - limit, X = t => x0 + (t / ms + 2) * dv, Y = (c, q) => y0 + (CH[c][3] - q / CH[c][2]) * dv;
    f.title(`The memory rail misses its ${limit} ms window by ${late.toFixed(1)} ms`, `four supply rails at power-on, ${ms} ms per division, simulated capture; the ${limit} ms window is an example requirement`);
    // 机身
    f.rect(24, 88, 1072, 520, { r: 26, fill: f.grad('body', [[0, f.shade('shell', .25)], [1, 'shell']]), stroke: f.shade('shell', -.22), sw: 1.4 }); f.rect(44, 106, W + 20, 484, { r: 12, fill: f.shade('silicon', -.25) }); f.rect(x0, 112, W, 472, { r: 5, fill: dark });
    // 网格
    for (let i = 0; i <= NX; i++) f.line(x0 + i * dv, y0, x0 + i * dv, y0 + H, { tone: f.mix(dark, 'darkmut', i === NX / 2 ? .5 : .24), w: 1 }); for (let j = 0; j <= NY; j++) f.line(x0, y0 + j * dv, x0 + W, y0 + j * dv, { tone: f.mix(dark, 'darkmut', j === NY / 2 ? .5 : .24), w: 1 });
    let tick = ''; for (let i = 0; i <= NX * 5; i++) tick += `M${x0 + i * dv / 5},${y0 + H / 2 - 3}v6`; for (let j = 0; j <= NY * 5; j++) tick += `M${x0 + W / 2 - 3},${(y0 + j * dv / 5).toFixed(1)}h6`; f.path(tick, { stroke: f.mix(dark, 'darkmut', .5), w: 1 });
    // 允许的窗口和超出的一截
    const a = X(good[2]), b = X(good[2] + limit), c = X(good[3]); f.rect(a, y0, b - a, H, { fill: C.plum, op: .16 }); f.rect(b, y0, c - b, H, { fill: hot, op: .26 });
    // 迹线
    tr.forEach((q, i) => { const pts = q.map((z, j) => [x0 + j / 4, Y(i, z)]).filter((_, j) => j % 3 === 0), k = col(CH[i][6]); f.poly(pts, { stroke: k, w: 6, op: .2 }); f.poly(pts, { stroke: k, w: i === 3 ? 2.6 : 2 }); });
    // 光标
    [[a, 'plum'], [c, 'hot']].forEach(([x, k]) => f.line(x, y0, x, y0 + H, { tone: col(k), w: 1.4, dash: '6 4' }));
    CH.forEach((q, i) => { const y = Y(i, 0), k = col(q[6]); f.path(`M${x0},${y - 9} h13 l8,9 l-8,9 h-13 Z`, { fill: k }); f.text(x0 + 7.5, y + 4.6, i + 1, { size: 12.5, weight: 600, fill: C.ink, anchor: 'middle' }); f.text(x0 + W - 12, Y(i, q[1]) + (i ? -11 : 24), q[0], { size: 15, weight: 600, fill: k, anchor: 'end' }); });
    // 读数
    const yr = Y(3, 0) - 26, midp = (a + b) / 2; f.arrow([[a + 3, y0 + 84 + dv * 4], [b - 3, y0 + 84 + dv * 4]], { tone: 'darkmut', tail: true, w: 1.4 }); f.arrow([[b + 3, y0 + 84 + dv * 4], [c - 3, y0 + 84 + dv * 4]], { tone: hot, tail: true, w: 2 });
    f.rect(midp - 46, y0 + 60 + dv * 4, 92, 19, { fill: f.mix(dark, 'plum', .16) }); f.rect((b + c) / 2 - 34, y0 + 60 + dv * 4, 68, 19, { fill: f.mix(dark, hot, .26) }); f.text(midp, y0 + 74 + dv * 4, `allowed ${limit} ms`, { size: 13.5, fill: C.darktext, anchor: 'middle' }); f.text((b + c) / 2, y0 + 74 + dv * 4, `+${late.toFixed(1)} ms`, { size: 15, weight: 600, fill: hot, anchor: 'middle' });
    f.rect(x0 + W - 182, y0 + H - 40, 170, 30, { r: 6, fill: f.mix(dark, 'darkmut', .18) }); f.text(x0 + W - 170, y0 + H - 20, `Δt 3 → 4`, { size: 14, fill: C.darkmut }); f.text(x0 + W - 24, y0 + H - 20, `${dt.toFixed(2)} ms`, { size: 15, weight: 600, fill: C.darktext, anchor: 'end' });
    // 上下状态条
    f.pill(x0 + 40, 127, 'Stop', { tone: 'rose', h: 20, size: 12.5, weight: 600, pad: 10 }); f.text(x0 + 78, 131.6, `M ${ms.toFixed(2)} ms`, { size: 13, weight: 600, fill: C.darktext }); f.text(x0 + 168, 131.6, '200 MSa/s', { size: 13, fill: C.darkmut }); f.text(x0 + W - 12, 131.6, 'Trigger 1, 2.50 V', { size: 13, fill: C.sand, anchor: 'end' }); f.path(`M${X(T(tr[0].findIndex(q => q >= 2.5))) - 7},${y0 - 1} h14 l-7,10 Z`, { fill: 'sand' });
    CH.forEach((q, i) => { const x = x0 + 8 + i * 166, k = col(q[6]); f.rect(x, y0 + H + 12, 158, 32, { r: 6, fill: f.mix(dark, k, .22) }); f.rect(x, y0 + H + 12, 26, 32, { r: 6, fill: k }); f.text(x + 13, y0 + H + 33, i + 1, { size: 14, weight: 600, fill: C.ink, anchor: 'middle' }); f.text(x + 36, y0 + H + 33, `${q[2] >= 1 ? q[2].toFixed(2) + ' V' : q[2] * 1000 + ' mV'} / div`, { size: 13, fill: C.darktext }); });
    // 面板:旋钮、按键、接口
    const knob = (x, y, r, tone) => { f.circle(x, y + 3, r + 1, { fill: C.ink, op: .12 }); f.circle(x, y, r, { fill: f.grad('kn', [[0, f.shade('silicon', .22)], [1, f.shade('silicon', -.22)]]) }); f.circle(x, y, r * .72, { fill: f.shade('silicon', .08), stroke: f.shade('silicon', -.3), sw: 1 }); f.line(...pol(x, y, r * .3, 28), ...pol(x, y, r * .64, 28), { tone: tone || C.darktext, w: 2.6, cap: 'round' }); };
    const cxs = [806, 884, 962, 1040]; f.text(780, 134, 'Horizontal', { size: 13, weight: 600 }); knob(818, 182, 32); f.text(884, 134, 'Trigger', { size: 13, weight: 600 }); knob(912, 182, 24); f.rect(980, 150, 84, 28, { r: 8, fill: 'rose' }); f.text(1022, 169, 'Run/Stop', { size: 13.5, weight: 600, anchor: 'middle' }); f.rect(980, 188, 84, 28, { r: 8, fill: 'zone2', stroke: f.shade('shell', -.22) }); f.text(1022, 207, 'Single', { size: 13.5, weight: 600, anchor: 'middle' });
    f.line(774, 246, 1072, 246, { tone: f.shade('shell', -.16) }); f.text(780, 274, 'Vertical', { size: 13, weight: 600 });
    CH.forEach((q, i) => { const k = q[6] === 'hot' ? C.blue : C[q[6]]; f.rect(cxs[i] - 21, 290, 42, 26, { r: 7, fill: k }); f.text(cxs[i], 308, i + 1, { size: 14, weight: 600, anchor: 'middle', fill: C.white }); knob(cxs[i], 358, 24, col(q[6])); knob(cxs[i], 418, 15); });
    f.line(774, 452, 1072, 452, { tone: f.shade('shell', -.16) });
    CH.forEach((q, i) => { const k = q[6] === 'hot' ? C.blue : C[q[6]], x = cxs[i], y = 492; f.path(`M${x},${y} C${x},${y + 60} ${x - 6 + i * 3},${y + 80} ${x - 10 + i * 6},639`, { stroke: f.shade('rubber', -.1), w: 9, cap: 'butt' }); f.circle(x, y, 23, { fill: f.grad('bnc', [[0, f.shade('metal', .5)], [1, f.shade('metal', -.3)]]), stroke: f.shade('metal', -.45), sw: 1 }); f.circle(x, y, 16.5, { fill: k }); f.circle(x, y, 10, { fill: f.shade('silicon', -.2) }); f.rect(x - 7, y + 38, 14, 20, { r: 4, fill: k }); });
  },
},
];
