// 芯片和总线:一颗芯片里面、几颗芯片之间、线上走的东西。事实沿用早先手画的那一版,画面重画。
import { C, tw, inkOn } from '../scripts/figkit.mjs';

// 整组图共用一套颜色的意思:这块东西是什么。强调色不在里面,它只给每张图标题说的那件事。
const CPU = 'teal', MEM = 'sand', FAST = 'plum', SLOW = 'sage', CLK = 'rose';
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)), sum = a => a.reduce((p, q) => p + q, 0), r1 = v => Math.round(v * 10) / 10;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hex = (v, n) => v.toString(16).toUpperCase().padStart(n, '0'), addr = v => '0x' + (v >= 2 ** 32 ? hex(Math.floor(v / 2 ** 32), 1) + '_' : '') + hex(Math.floor(v / 65536) % 65536, 4) + '_' + hex(v % 65536, 4);

// ── 硅片上的纹理:存储是整齐的格子,逻辑是乱的小块,接口是一排排凸点 ──────────────
const tex = (f, kind, c) => {
  const key = 'tx' + kind + String(c).replace(/\W/g, ''), a = f.shade(c, .2), l = f.shade(c, .11), b = f.shade(c, -.07), R = rng(kind.length * 977 + 13);
  const P = (w, h, s) => `url(#${f.def(key, id => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${C[c] || c}"/>${s}</pattern>`)})`, q = (x, y, w, h, k) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${k}"/>`;
  if (kind === 'ram') return P(34, 24, seq(5, i => seq(4, j => q(1.5 + i * 6.2, 1.5 + j * 5.3, 4.9, 4, a)).join('')).join(''));
  if (kind === 'phy') return P(13, 13, `<circle cx="6.5" cy="6.5" r="3" fill="${a}"/><circle cx="6.5" cy="6.5" r="1.4" fill="${b}"/>`);
  return P(96, 48, seq(8, i => { let x = -R() * 6, s = ''; while (x < 96) { const w = 3 + R() * R() * 22; if (R() > .34) s += q(Math.max(0, x), i * 6 + 1, Math.min(96, x + w) - Math.max(0, x), 4, R() > .45 ? l : b); x += w + 1.4; } return s; }).join(''));   // 标准单元:一行一行,长短不一
};
const fillTex = (f, x, y, w, h, kind, c, r = 3) => f.rect(x, y, w, h, { r, fill: c }).raw(`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${tex(f, kind, c)}"/>`);
/** 裸片上的一块。字压在一条净底上,纹理不会从字里穿过去。 */
const blk = (f, x, y, w, h, c, kind, t, s, o = {}) => {
  fillTex(f, x, y, w, h, kind, c); if (!t) return f;
  const z = o.size || 14.5, lw = Math.max(tw(t, z, 600), s ? tw(s, 12.5) : 0) + 14, lh = s ? 42 : 24, cx = o.cx ?? x + w / 2, cy = o.cy ?? y + h / 2;
  f.rect(cx - lw / 2, cy - lh / 2, lw, lh, { r: 4, fill: c }); f.text(cx, cy + (s ? -3 : z * .35), t, { size: z, weight: 600, anchor: 'middle' }); if (s) f.text(cx, cy + 14, s, { size: 12.5, anchor: 'middle' }); return f;
};
/** 塑封芯片,俯视。左上角的圆点是 1 脚。 */
const pkg = (f, x, y, w, h, o = {}) => { f.rect(x, y, w, h, { r: o.r ?? 7, fill: C.silicon, shadow: true }); f.rect(x + 1.5, y + 1.5, w - 3, h - 3, { r: (o.r ?? 7) - 1, fill: f.grad('resin', [[0, f.shade('silicon', .1)], [1, f.shade('silicon', -.22)]], [0, 0, 1, 1]) }); if (o.dot !== false) f.circle(x + 11, y + 11, 3.2, { fill: f.shade('silicon', .3) }); return f; };
const ball = f => f.glow('ball', [[0, f.shade('metal', .7)], [.55, 'metal'], [1, f.shade('metal', -.42)]], { cx: .36, cy: .32, r: .72 });
/** 一排焊球,侧视。 */
const balls = (f, x0, x1, y, n, r) => seq(n, i => f.circle(x0 + (x1 - x0) * (i + .5) / n, y, r, { fill: ball(f) }));
const T = (f, x, y, t, o = {}) => f.text(x, y, t, { size: 14, ...o }), M = (f, x, y, t, o = {}) => f.text(x, y, t, { size: 13, fill: C.mut, ...o });

export default [
{
  name: 'soc-block', w: 1120, h: 620,
  aria: 'A chip seen through its lid with every block in place; pipes are drawn as wide as their bandwidth, and the {accent} one from the memory controller to the processor is half as wide as the pipe coming in from the DRAM chips',
  tag: { en: 'SoC block diagram · pipes as wide as their bandwidth', zh: 'SoC 框图 · 管子多粗，带宽就多大' },
  cap: { en: 'A block diagram usually shows who is connected to whom. Give every connection its real width and it also shows where the traffic gets stuck. Colour says what a block is: compute, storage, fast I/O, slow I/O, clock.', zh: '框图一般只说谁连着谁。把每条连线按带宽画出粗细，堵在哪里也就看出来了。颜色说这块是什么：计算、存储、高速口、低速口、时钟。' },
  draw(f) {
    const ddr = 3200e6 * 4 / 1e9, noc = 800e6 * 8 / 1e9, pcie = 8 * 2 * 128 / 130 / 8, usb = 5 * .8 / 8, gbe = 1 / 8, k = 5, Y = 332;
    f.title(`This chip’s bus can fetch only ${noc / ddr === .5 ? 'half' : Math.round(noc / ddr * 100) + '%'} of what its DRAM delivers`, `an example SoC with the lid off; every pipe is as wide as its bandwidth, ${k} px for 1 GB/s`);
    // 封装和裸片
    pkg(f, 226, 92, 668, 480, { r: 14, dot: false }); const pad = f.shade('gold', -.05);
    seq(41, i => [103, 561].forEach(y => f.circle(260 + i * 15, y, 3.1, { fill: pad }))); seq(28, i => [237, 883].forEach(x => { const y = 129 + i * 15; f.circle(x, y, 3.1, { fill: pad }); }));
    f.rect(250, 116, 620, 432, { r: 5, fill: f.shade('silicon', .22) }); f.rect(253, 119, 614, 426, { r: 3, fill: C.zone });
    // 片上总线占的地方
    f.path(`M352,${Y - 32} H728 V122 H764 V542 H728 V${Y + 32} H352 Z`, { fill: C.zone2 });
    [190, Y, 474].forEach(y => f.rect(741, y - 5, 10, 10, { r: 2, fill: 'rail' }));
    // 时钟
    blk(f, 256, 122, 94, 98, CLK, 'logic'); seq(3, i => seq(3, j => f.circle(274 + i * 29, 145, 11 - j * 3.6, { fill: j ? 'none' : CLK, stroke: f.shade(CLK, -.35), sw: 1.6 }))); f.rect(260, 164, 86, 50, { r: 4, fill: CLK }); T(f, 303, 185, 'Clocks', { weight: 600, anchor: 'middle' }); f.text(303, 203, '3 PLL, reset', { size: 12.5, anchor: 'middle' });
    // 存储
    blk(f, 256, 224, 94, 216, MEM, 'phy'); f.rect(286, 228, 62, 208, { r: 3, fill: MEM }); T(f, 317, 262, 'DDR4', { weight: 600, anchor: 'middle' }); f.text(317, 280, 'control', { size: 12.5, anchor: 'middle' }); f.text(317, 297, 'and PHY', { size: 12.5, anchor: 'middle' });
    blk(f, 256, 444, 94, 52, MEM, 'ram', 'SRAM', '256 KB', { size: 14 }); blk(f, 256, 500, 94, 42, MEM, 'ram', 'ROM 64 KB', '', { size: 13 });
    // 处理器
    seq(2, i => { const x = 356 + i * 185; fillTex(f, x, 122, 181, 96, 'logic', CPU); fillTex(f, x + 118, 126, 59, 42, 'ram', MEM); fillTex(f, x + 118, 172, 59, 42, 'ram', MEM); [147, 193].forEach((y, j) => { f.rect(x + 122, y - 10, 51, 20, { r: 3, fill: MEM }); f.text(x + 147.5, y + 4.6, j ? 'D 32 K' : 'I 32 K', { size: 12.5, anchor: 'middle' }); }); f.rect(x + 12, 148, 92, 44, { r: 4, fill: CPU }); T(f, x + 58, 167, `CPU core ${i}`, { weight: 600, anchor: 'middle' }); f.text(x + 58, 184, `and its L1`, { size: 12.5, anchor: 'middle' }); });
    blk(f, 356, 222, 262, 70, MEM, 'ram', 'L2 cache, 512 KB', 'shared, with ECC', { cx: 516 }); blk(f, 622, 222, 100, 70, CPU, 'logic', 'Interrupts', 'to both cores', { size: 13.5 });
    // 高速口
    [['PCIe Gen3', 'root, 2 lanes', 122], ['USB 3.0', 'host or device', 264], ['Ethernet', '1 Gbit/s MAC', 406]].forEach(([a, b, y]) => { fillTex(f, 768, y, 96, 136, 'phy', FAST); f.rect(770, y + 44, 92, 48, { r: 3, fill: FAST }); T(f, 816, y + 64, a, { weight: 600, anchor: 'middle' }); f.text(816, y + 82, b, { size: 12.5, anchor: 'middle' }); });
    // 低速口
    blk(f, 356, 372, 366, 34, SLOW, 'logic', 'APB bridge, 100 MHz', '', { size: 13.5 });
    [[356, 410, 207, 4, 'UART', 'serial'], [567, 410, 155, 3, 'I2C', '400 kHz'], [356, 478, 145, 2, 'SPI', 'mode 0–3'], [505, 478, 217, 4, 'GPIO', '32 pins each']].forEach(([x, y, w, n, a, b]) => { seq(n, i => fillTex(f, x + i * w / n, y, w / n - 2, 64, 'logic', SLOW, 2)); const s = `${a} ×${n}`; const W = tw(s, 14, 600) + tw(b, 12.5) + 24, cx = x + w / 2 - 1; f.rect(cx - W / 2, y + 20, W, 24, { r: 4, fill: SLOW }); T(f, cx - W / 2 + 8, y + 37, s, { weight: 600 }); f.text(cx + W / 2 - 8, y + 37, b, { size: 12.5, anchor: 'end' }); });
    // 片外内存:两颗各 16 位,合起来 32 位
    const st = f.shade(MEM, -.13); [[-64, -k * ddr / 4], [64, k * ddr / 4]].forEach(([d, e]) => { f.path(`M150,${Y + d} C190,${Y + d} 184,${Y + e} 224,${Y + e} H349`, { tone: st, w: k * ddr / 2 - .8, cap: 'butt' }); });
    f.path(`M112,494 H200 V420 H256`, { tone: st, w: 2.4 });
    [-64, 64].forEach(d => { pkg(f, 24, Y + d - 48, 132, 96); T(f, 90, Y + d - 2, 'DRAM', { weight: 600, fill: C.white, anchor: 'middle' }); f.text(90, Y + d + 17, '16 bits', { size: 13, fill: C.darktext, anchor: 'middle' }); });
    pkg(f, 24, 472, 92, 44, { r: 5, dot: false }); f.text(70, 499, 'ECC', { size: 13, fill: C.darktext, anchor: 'middle' });
    f.text(24, 128, `${ddr.toFixed(1)} GB/s`, { size: 27, weight: 600 }); T(f, 24, 150, 'out of the DRAM'); M(f, 24, 170, 'DDR4-3200, 32 bits');
    // 标题说的那一段
    f.path(`M348,${Y} H498 Q516,${Y} 516,${Y - 18} V${Y - 24}`, { tone: 'blue', w: k * noc, cap: 'butt' }); f.path(`M486,${Y - 20} H546 L516,${Y - 44} Z`, { fill: C.blue });
    f.rect(368, Y - 13, 104, 26, { fill: C.blue }); f.text(420, Y + 6, `${noc.toFixed(1)} GB/s`, { size: 17, weight: 600, fill: C.white, anchor: 'middle' });
    T(f, 552, Y - 4, 'On-chip bus', { weight: 600 }); f.text(552, Y + 14, '64 bits, 800 MHz', { size: 12.5 });
    // 对外的口
    const out = [[190, pcie, 'PCIe slot'], [332, usb, 'USB port'], [474, gbe, 'Ethernet']]; out.forEach(([y, v, t], i) => {
      f.path(`M852,${y} H962`, { tone: f.shade(FAST, -.12), w: Math.max(1, v * k), cap: 'butt' });
      if (i === 0) { f.rect(952, y - 34, 26, 68, { r: 4, fill: C.silicon }); f.rect(961, y - 28, 8, 56, { r: 2, fill: C.dark }); seq(9, j => f.rect(957, y - 26 + j * 6, 4, 3.4, { fill: 'gold' }) && f.rect(969, y - 26 + j * 6, 4, 3.4, { fill: 'gold' })); }
      if (i === 1) { f.rect(952, y - 30, 26, 60, { r: 3, fill: f.grad('usbm', [[0, 'metal'], [1, f.shade('metal', -.2)]], 'x') }); f.rect(957, y - 24, 16, 48, { r: 2, fill: C.dark }); f.rect(959, y - 20, 6, 40, { r: 1, fill: 'mist' }); }
      if (i === 2) { f.rect(948, y - 26, 34, 52, { r: 3, fill: 'metal' }); f.path(`M953,${y - 18} h20 v8 h5 v20 h-5 v8 h-20 z`, { fill: C.dark }); seq(6, j => f.rect(953, y - 13 + j * 4.6, 7, 2, { fill: 'gold' })); }
      T(f, 994, y - 2, t, { weight: 600 }); M(f, 994, y + 17, `${v < .2 ? v.toFixed(3) : v.toFixed(1)} GB/s`);
    });
    f.legend(228, 602, [['box:teal', 'compute'], ['box:sand', 'storage'], ['box:plum', 'fast I/O'], ['box:sage', 'slow I/O'], ['box:rose', 'clock'], ['box:zone2', 'on-chip bus']]);
  },
},
{
  name: 'bus-fabric', w: 1120, h: 626,
  aria: 'Five parallel lanes of an AXI bus drawn as thick as the data they carry; one {accent} read goes out on the address lane and comes back as four beats on the read-data lane, while a grey write uses the other three; a thin APB lane hangs below',
  tag: { en: 'Bus fabric · one read, traced', zh: '总线 · 跟踪一次读' },
  cap: { en: 'Most bus drawings show one fat line. Splitting it into its channels is what explains why a read and a write do not wait for each other. Lane thickness follows data width, so the peripheral bus looks as slow as it is. A real interconnect is a set of switches; the shared lanes are the drawing, not the wiring.', zh: '多数总线图只画一根粗线。把它拆成几条通道，才说得清为什么读和写不用互相等。通道多粗，数据位宽就多大，所以外设总线一看就慢。真实的互连里面是一组开关，画成共用车道是为了好懂，不代表布线。' },
  draw(f) {
    const W = 128, line = 64, beat = W / 8, n = line / beat, k = 28 / W, X0 = 176, X1 = 1096, L = { ar: [222, 8], aw: [248, 8], w: [278, W * k], b: [306, 4], r: [334, W * k] }, by = 382, G = f.mix('mut', C.white, .12);
    f.title('A read takes two of the five lanes, so a write can go past it', `one ${line}-byte read from the CPU to DRAM while the DMA engine writes to SRAM; lanes are as thick as the data they carry`);
    // 五条通道
    [['ar', 'AR', 'read address'], ['aw', 'AW', 'write address'], ['w', 'W', 'write data'], ['b', 'B', 'write done'], ['r', 'R', 'read data']].forEach(([q, a, b]) => { const [y, h] = L[q], me = q === 'ar' || q === 'r'; f.rect(X0, y - h / 2, X1 - X0, h, { r: Math.min(5, h / 2), fill: C.zone2 }); f.text(24, y + 5, a, { size: 14, weight: 600, fill: me ? C.blue : C.ink }); f.text(52, y + 5, b, { size: 13.5, fill: me ? C.blue : C.mut }); });
    // 没参与这次读写的,细线搭上去就行
    const stub = (x, a, b) => f.line(x, a, x, b, { tone: 'rail', w: 1.6 }); stub(830, 172, 210); [400, 690].forEach(x => stub(x, 352, by));
    // DMA 的写:灰的,走另外三条
    const lane = (pts, w, c, o = {}) => { let d = `M${pts[0]}`; const r = 12; for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i]; if (i < pts.length - 1) { const a = pts[i - 1], b = pts[i + 1], u = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), s = Math.min(r, u(a, pts[i]) / 2, u(b, pts[i]) / 2), m = (p) => [r1(x + (p[0] - x) / u(p, pts[i]) * s), r1(y + (p[1] - y) / u(p, pts[i]) * s)]; d += ` L${m(a)} Q${x},${y} ${m(b)}`; } else d += ` L${x},${y}`; } f.path(d, { tone: C.page, w: w + 5, cap: 'butt' }); f.path(d, { tone: c, w, cap: 'butt' }); if (o.head) { const [x, y] = pts.at(-1), s = o.head, h = Math.max(7, w * .66); f.path(`M${x - h},${y} L${x + h},${y} L${x},${y + s * h * 1.2} Z`, { fill: c }); } };
    lane([[540, 172], [540, L.aw[0]], [188, L.aw[0]], [188, by - 9]], 8 * .75, G, { head: 1 }); lane([[584, 172], [584, L.w[0]], [222, L.w[0]], [222, by - 23]], W * k, f.mix(G, C.white, .55), { head: 1 });
    seq(4, i => { f.rect(330 + i * 57, L.w[0] - 11, 51, 22, { r: 3, fill: G }); f.text(355.5 + i * 57, L.w[0] + 5, `${beat} B`, { size: 13, weight: 500, fill: C.white, anchor: 'middle' }); });
    lane([[258, by], [258, L.b[0]], [628, L.b[0]], [628, 180]], 4, G, { head: -1 });
    // CPU 的读
    lane([[366, 172], [366, L.ar[0]], [1050, L.ar[0]], [1050, by - 11]], 8, C.blue, { head: 1 });
    const ry = L.r[0]; lane([[960, by], [960, ry], [300, ry], [300, 195]], W * k, f.mix(C.blue, C.white, .62), { head: -1 });
    seq(n, i => { f.rect(410 + i * 118, ry - 11, 104, 22, { r: 3, fill: C.blue }); f.text(462 + i * 118, ry + 5, `${beat} B`, { size: 13.5, weight: 600, fill: C.white, anchor: 'middle' }); });
    f.pill(462, L.ar[0], 'arbiter', { tone: 'ink', h: 22 }); f.pill(760, L.ar[0], '0x8000_0000', { tone: 'white', mono: true, h: 22 });
    // 发起方
    fillTex(f, 250, 92, 200, 80, 'logic', CPU); seq(4, i => f.rect(258 + i * 47, 98, 43, 24, { r: 3, fill: f.shade(CPU, .22) }) && f.text(279.5 + i * 47, 115, i, { size: 13, weight: 600, anchor: 'middle' })); f.rect(258, 128, 184, 38, { r: 3, fill: CPU }); T(f, 350, 145, 'CPU, 4 cores', { weight: 600, anchor: 'middle' }); f.text(350, 161, 'master 0', { size: 12.5, anchor: 'middle' });
    fillTex(f, 510, 92, 146, 80, 'logic', 'metal'); seq(16, i => f.rect(518 + i * 8.2, 98, 5.6, 24, { r: 1.5, fill: f.shade('metal', -.3) })); f.rect(516, 128, 134, 38, { r: 3, fill: 'metal' }); T(f, 583, 145, 'DMA, 16 channels', { weight: 600, anchor: 'middle' }); f.text(583, 161, 'master 1', { size: 12.5, anchor: 'middle' });
    blk(f, 740, 92, 180, 80, CPU, 'logic', 'GPU and video', 'master 2');
    // 应答方
    blk(f, 176, by, 110, 74, MEM, 'ram', 'SRAM', '256 KiB'); blk(f, 334, by, 132, 74, 'metal', 'logic', 'Bridge', 'AXI to APB'); blk(f, 600, by, 180, 74, FAST, 'phy', 'USB 3, Ethernet', 'fast I/O');
    fillTex(f, 904, by, 192, 58, 'logic', MEM); f.rect(910, by + 6, 180, 46, { r: 4, fill: MEM }); T(f, 1000, by + 26, 'DDR4 controller', { weight: 600, anchor: 'middle' }); f.text(1000, by + 44, '4 GiB from 0x8000_0000', { size: 12.5, anchor: 'middle' });
    pkg(f, 904, by + 66, 192, 120, { r: 6, dot: false }); seq(8, i => fillTex(f, 913 + i % 4 * 44, by + 75 + (i > 3 ? 53 : 0), 42, 49, 'ram', MEM, 2)); f.rect(959, by + 97, 38, 4, { fill: C.blue }); f.path(`M978,${by + 97} V${by + 60}`, { tone: 'blue', w: 2.4 });
    // 外设总线:32 位,厚度是上面的四分之一
    const ay = 494, aw = 32 * k; f.rect(400 - aw / 2, by + 74, aw, ay - by - 74, { fill: 'rail' }); f.rect(176, ay - aw / 2, 604, aw, { r: 3, fill: 'rail' });
    ['UART', 'I2C', 'SPI', 'GPIO', 'Watchdog'].forEach((t, i) => { const x = 176 + i * 122.5; stub(x + 57, ay + 3, 518); blk(f, x, 518, 114, 50, SLOW, 'logic', t); });
    T(f, 24, ay - 1, 'APB', { weight: 600 }); M(f, 24, ay + 18, '32 bits, one at a time'); M(f, 24, by + 34, 'whoever answers'); M(f, 24, 134, 'whoever asks');
    [[366, 194, 1], [1050, 300, 2], [978, by + 99, 3], [300, 240, 4]].forEach(([x, y, t]) => f.badge(x, y, t));
    let gx = 35; ['the address goes out', 'it reaches the controller', 'the row is opened, which is the slow part', `${n} beats of ${beat} bytes come back: one cache line`].forEach((t, i) => { f.badge(gx, 598, i + 1); f.text(gx + 18, 602.5, t, { size: 13.5 }); gx += tw(t, 13.5) + 52; });
  },
},
{
  name: 'system-topology', w: 1120, h: 700,
  aria: 'A motherboard from above with the processor, its memory sticks, a PCIe switch and four cards; as many lines as lanes run to each card, and from every card a ribbon narrows down to the range of addresses it answers to, the widest one, the GPU, in {accent}',
  tag: { en: 'PCIe tree and address map · one ribbon per card', zh: 'PCIe 层级和地址空间 · 每张卡一条带子' },
  cap: { en: 'Two pictures that are usually drawn apart: where a card is plugged in, and which addresses reach it. The ribbon joins them. A switch spends one bus number on its own inside, which is why the cards behind it are on 04 and 05. The number of lines is the number of lanes.', zh: '卡插在哪，和哪些地址能找到它，平时是两张图，这里用一条带子连起来。交换芯片内部自己要占一个总线号，所以它后面两张卡是 04 和 05。画几根线就是几条通道。' },
  draw(f) {
    const Ki = 1024, Mi = Ki * Ki, Gi = Ki * Mi, D = [['NVMe SSD', '01:00.0', 16 * Ki, 0x80000000, '16 KiB'], ['Accelerator', '04:00.0', 256 * Mi, 0x90000000, '256 MiB'], ['GPU', '05:00.0', 512 * Mi, 0xA0000000, '512 MiB'], ['Network', '06:00.0', 128 * Ki, 0xC0000000, '128 KiB']], cx = [132, 398, 692, 968];
    D.forEach(([n, , z, a]) => { if (a % z) throw new Error(n + ' 的窗口没按大小对齐'); });
    f.title(`The GPU takes ${(D[2][2] / D[0][2]).toLocaleString('en-US')} times the addresses the SSD does`, 'an example PCIe tree; to the processor each card is a range of addresses, and the ruler at the bottom is to scale');
    // 主板
    const bd = f.mix('pcb', C.white, .7); f.rect(24, 86, 1072, 400, { r: 12, fill: bd }); [[40, 102], [1080, 102], [40, 470], [1080, 470]].forEach(([x, y]) => f.circle(x, y, 6, { fill: C.page, stroke: f.shade('pcb', .2), sw: 2.5 }));
    // 一束线:几条通道就几根
    const bundle = (pts, n, c, w = 1.6, g = 4.2) => seq(n, i => { const o = (i - (n - 1) / 2) * g, q = pts.slice(1).map((p, j) => { const a = pts[j], l = Math.hypot(p[0] - a[0], p[1] - a[1]); return [-(p[1] - a[1]) / l * o, (p[0] - a[0]) / l * o]; }); const P = pts.map((p, j) => { const u = q[j - 1] || [0, 0], v = q[j] || [0, 0]; return j && j < pts.length - 1 ? [p[0] + u[0] + v[0], p[1] + u[1] + v[1]] : [p[0] + (j ? u : v)[0], p[1] + (j ? u : v)[1]]; }); f.arrow(P, { tone: c, w, head: false, r: 7 }); });
    const PL = C.plumD, tr = f.shade(MEM, -.3);
    // 内存条,从上面看
    [[0, 292], [1, 322], [2, 798], [3, 828]].forEach(([ch, x]) => { const L = ch < 2, y = 114; bundle(L ? [[x + 7, 170 + (ch ? 0 : 16)], [404, 170 + (ch ? 0 : 16)]] : [[716, 170 + (ch === 2 ? 0 : 16)], [x + 7, 170 + (ch === 2 ? 0 : 16)]], 3, tr, 1.2, 3); });
    [[0, 292], [1, 322], [2, 798], [3, 828]].forEach(([ch, x]) => { const y = 112; f.rect(x, y, 15, 132, { r: 3, fill: C.silicon }); f.rect(x + 5.5, y + 8, 4, 116, { fill: 'pcb' }); seq(8, i => f.rect(x + 2.5, y + 12 + i * 14, 10, 9, { r: 1, fill: MEM })); f.text(x + 7.5, y - 7, ch, { size: 12.5, weight: 600, anchor: 'middle' }); });
    T(f, 278, 152, 'DDR4', { weight: 600, anchor: 'end' }); f.text(278, 171, 'channels 0 and 1', { size: 13, anchor: 'end' }); f.text(278, 189, '3200 MT/s', { size: 13, anchor: 'end' }); T(f, 858, 152, 'DDR4', { weight: 600 }); f.text(858, 171, 'channels 2 and 3', { size: 13 }); f.text(858, 189, '3200 MT/s', { size: 13 });
    // 通道
    bundle([[452, 240], [452, 270], [132, 270], [132, 388]], 4, PL); bundle([[560, 240], [560, 306]], 8, PL); bundle([[668, 240], [668, 270], [968, 270], [968, 388]], 1, PL, 2); bundle([[530, 340], [530, 372], [cx[1], 372], [cx[1], 392]], 4, PL); bundle([[590, 340], [590, 372], [cx[2], 372], [cx[2], 392]], 4, PL);
    // 处理器
    f.rect(400, 104, 320, 142, { r: 8, fill: f.shade('pcb', -.18), shadow: true }); seq(24, i => f.rect(412 + i * 12.5, 107, 6, 4, { fill: 'gold' })); f.rect(410, 116, 300, 124, { r: 3, fill: C.silicon });
    blk(f, 414, 120, 36, 76, MEM, 'ram'); blk(f, 670, 120, 36, 76, MEM, 'ram'); [432, 688].forEach(x => { f.rect(x - 11, 126, 22, 64, { r: 2, fill: MEM }); f.g({ transform: `translate(${x + 4.5},158) rotate(-90)` }, q => q.text(0, 0, 'memory', { size: 13, anchor: 'middle' })); });
    seq(4, i => blk(f, 453 + i * 54, 120, 52, 76, CPU, 'logic', `core ${i}`, '', { size: 13 })); fillTex(f, 414, 199, 292, 38, 'phy', FAST); ['1c.0', '1c.4', '1d.0'].forEach((t, i) => { const x = 452 + i * 108; f.rect(x - 32, 203, 64, 30, { r: 3, fill: FAST }); f.text(x, 222.5, `00:${t}`, { size: 13, weight: 600, anchor: 'middle' }); });
    // 交换芯片
    pkg(f, 490, 304, 140, 46, { r: 5 }); T(f, 560, 323, 'PCIe switch', { weight: 600, fill: C.white, anchor: 'middle' }); f.text(560, 341, 'bus 03 inside', { size: 12.5, fill: C.darktext, anchor: 'middle' });
    [[290, 270, 'bus 01, Gen4 ×4'], [560, 275, 'bus 02, Gen4 ×8'], [820, 270, 'bus 06, Gen3 ×1'], [464, 372, 'bus 04, ×4'], [641, 372, 'bus 05, ×4']].forEach(([x, y, t]) => f.pill(x, y, t, { tone: 'white', h: 22, pad: 9 }));
    // 带子:从卡的宽度收到它占的地址
    const ry = 608, rh = 34, wx = 300, k = 600 / (2 * Gi), top = 486; D.forEach(([n, , z, a], i) => { const p = wx + (a - 0x80000000) * k, w = Math.max(1.2, z * k), l = cx[i] - 112, r = cx[i] + 112, c = i === 2 ? C.tint : C.zone2; f.path(`M${l},${top} H${r} V${top + 66} C${r},${top + 106} ${r1(p + w)},${ry - 36} ${r1(p + w)},${ry} H${r1(p)} C${r1(p)},${ry - 36} ${l},${top + 106} ${l},${top + 66} Z`, { fill: c }); });
    // 四张卡,金手指朝上
    const card = (x, w, h, c) => { f.rect(x - w / 2, 396, w, h, { r: 5, fill: c, shadow: true }); seq(Math.floor((w - 24) / 6), i => f.rect(x - w / 2 + 12 + i * 6, 388, 4, 11, { fill: 'gold' })); }, pcb = f.shade('pcb', -.12);
    card(cx[0], 176, 50, pcb); [[-76, 34, C.silicon], [-34, 52, MEM], [24, 52, MEM]].forEach(([d, w, c], i) => i ? fillTex(f, cx[0] + d, 404, w, 34, 'ram', c) : f.rect(cx[0] + d, 404, w, 34, { r: 3, fill: c }));
    card(cx[1], 196, 82, pcb); f.rect(cx[1] - 38, 406, 76, 62, { r: 4, fill: 'metal' }); fillTex(f, cx[1] - 24, 416, 48, 42, 'logic', CPU); [-86, -64, 48, 70].forEach(d => fillTex(f, cx[1] + d, 412, 18, 50, 'ram', MEM));
    card(cx[2], 204, 82, C.silicon); [-50, 50].forEach(d => { const x = cx[2] + d, y = 437; f.circle(x, y, 33, { fill: f.shade('silicon', -.35) }); seq(9, i => { const a = i * 40 * Math.PI / 180, b = a + .62; f.path(`M${r1(x + 9 * Math.cos(a))},${r1(y + 9 * Math.sin(a))} Q${r1(x + 22 * Math.cos(a - .1))},${r1(y + 22 * Math.sin(a - .1))} ${r1(x + 31 * Math.cos(b))},${r1(y + 31 * Math.sin(b))}`, { tone: f.shade('silicon', .34), w: 5.5, cap: 'butt' }); }); f.circle(x, y, 9, { fill: f.shade('silicon', .2) }); });
    card(cx[3], 150, 66, pcb); fillTex(f, cx[3] - 60, 410, 44, 40, 'phy', FAST); f.rect(cx[3] + 6, 406, 60, 48, { r: 3, fill: 'metal' }); f.path(`M${cx[3] + 14},413 h44 v26 h-10 v8 h-24 v-8 h-10 z`, { fill: C.dark });
    D.forEach(([n, bdf, , a, z], i) => { const g = i === 2, x = cx[i]; f.text(x, top + 25, n, { size: 16, weight: 600, anchor: 'middle', fill: g ? C.blue : C.ink }); f.text(x, top + 46, `${z} at ${addr(a)}`, { size: 13.5, anchor: 'middle', fill: g ? C.blue : C.ink, weight: g ? 600 : 400 }); f.text(x, top + 65, bdf, { size: 13, mono: true, fill: C.mut, anchor: 'middle' }); });
    // 地址尺
    const cut = (x, w) => fillTex(f, x, ry, w, rh, 'ram', MEM); cut(24, wx - 28); cut(wx + 604, 1096 - wx - 604); f.rect(100, ry + 5, 124, 24, { r: 3, fill: MEM }); T(f, 162, ry + 22, 'DRAM, 0–2 GiB', { anchor: 'middle', weight: 500 }); f.rect(930, ry + 5, 140, 24, { r: 3, fill: MEM }); T(f, 1000, ry + 22, 'DRAM, from 4 GiB', { anchor: 'middle', weight: 500 });
    f.rect(wx, ry, 600, rh, { fill: C.white, stroke: C.rail }); D.forEach(([n, , z, a], i) => f.rect(wx + (a - 0x80000000) * k, ry, Math.max(1.6, z * k), rh, { fill: i === 2 ? C.blue : i === 1 ? CPU : C.ink })); T(f, wx + (D[2][3] - 0x80000000 + D[2][2] / 2) * k, ry + 22, 'GPU', { weight: 600, fill: C.white, anchor: 'middle' }); M(f, wx + 455, ry + 22, 'free', { anchor: 'middle' });
    [[24, '0x0'], [wx, '0x8000_0000'], [wx + 600, '0x1_0000_0000']].forEach(([x, t]) => f.text(x, ry + 54, t, { size: 13, mono: true, fill: C.mut })); f.text(wx + 300, ry + 54, '2 GiB set aside for cards', { size: 13.5, weight: 600, anchor: 'middle' });
    M(f, wx, ry + 74, 'At this scale the SSD and the network card are thinner than the lines that mark them.');
  },
},
{
  name: 'interconnect-map', w: 1120, h: 676,
  aria: 'Two server boards seen from the side with memory sticks, a processor and an accelerator with stacked memory on each; a thin pipe joins each processor to its accelerator, a six times thicker {accent} pipe joins the two accelerators through a switch; below, two address rulers show the same memory in two orders',
  tag: { en: 'Multi-chip interconnect · pipes and addresses', zh: '多芯片互连 · 管子和地址' },
  cap: { en: 'Seen from the side, the chips look like what they are: memory dies stacked beside the accelerator, a lid over the processor, solder balls under both. Hatched ranges are the other chip’s memory seen through a window; the HDM decoder is what turns such an address into a trip over CXL.', zh: '从侧面看，芯片就是它本来的样子：加速器旁边叠着存储颗粒，处理器盖着金属盖，底下都是焊球。画斜线的地址是对面那颗芯片的内存，隔着一扇窗口看过去；负责把这种地址变成一次 CXL 访问的，是 HDM 译码器。' },
  draw(f) {
    const cxl = 64, fab = 400, ddr = 512, hbm = 96, k = 1 / 8, bY = 262, m = (s, x) => s ? 1120 - x : x, px = (s, x, w) => s ? 1120 - x - w : x;
    f.title(`An accelerator reaches the other box ${['', '', '', '', '', '', 'six'][Math.floor(fab / cxl)] || Math.floor(fab / cxl)} times faster than its own CPU`, `two server nodes seen from the side; pipes are as thick as their bandwidth, 1 px for ${1 / k} GB/s`);
    [0, 1].forEach(s => {
      const R = (x, y, w, h, o) => f.rect(px(s, x, w), y, w, h, o);
      f.text(m(s, 24), 106, `Node ${s}`, { size: 16, weight: 600, anchor: s ? 'end' : undefined }); M(f, m(s, 24), 125, 'one coherent domain', { anchor: s ? 'end' : undefined });
      // 主板
      R(24, bY, 420, 14, { r: 3, fill: 'pcb' }); R(24, bY, 420, 3, { fill: f.shade('pcb', -.2) });
      // 八条内存,侧着看
      seq(8, i => { const x = 34 + i * 13.4; R(x - 2, bY - 12, 11, 12, { r: 1.5, fill: C.silicon }); R(x + 2, bY - 108, 3.4, 100, { fill: 'pcb' }); seq(5, j => [-2.6, 5.4].forEach(d => R(x + d, bY - 102 + j * 17, 4.4, 13, { r: 1, fill: MEM }))); });
      // 处理器:焊球、基板、裸片、金属盖
      const lid = f.grad('lid', [[0, f.shade('metal', .45)], [1, f.shade('metal', -.12)]]); f.rect(px(s, 154, 122), bY - 20, 122, 9, { r: 1.5, fill: f.shade('pcb', -.1) }); balls(f, px(s, 156, 118), px(s, 156, 118) + 118, bY - 5.5, 11, 5);
      R(160, bY - 86, 110, 66, { r: 5, fill: lid, stroke: f.shade('metal', -.3) }); R(176, bY - 38, 78, 18, { fill: C.dark }); fillTex(f, px(s, 179, 72), bY - 34, 72, 14, 'logic', CPU, 1); f.text(m(s, 215), bY - 65, 'CPU', { size: 15, weight: 600, anchor: 'middle' }); f.text(m(s, 215), bY - 48, '64 cores', { size: 12.5, anchor: 'middle' });
      // 加速器:中介层上一颗裸片,两边叠着 HBM
      f.rect(px(s, 292, 146), bY - 20, 146, 9, { r: 1.5, fill: f.shade('pcb', -.1) }); balls(f, px(s, 294, 142), px(s, 294, 142) + 142, bY - 5.5, 13, 5); R(297, bY - 27, 136, 7, { fill: 'silicon' });
      fillTex(f, px(s, 339, 52), bY - 61, 52, 34, 'logic', CPU, 1.5); [299, 395].forEach(x => { R(x, bY - 34, 36, 7, { fill: C.mut }); seq(8, j => R(x + 1, bY - 41 - j * 6.6, 34, 5.2, { r: .8, fill: j % 2 ? MEM : f.shade(MEM, -.12) })); });
      f.text(m(s, 365), bY - 122, 'Accelerator', { size: 15, weight: 600, anchor: 'middle' }); f.text(m(s, 365), bY - 104, `${hbm} GB HBM3, stacked`, { size: 13, fill: C.mut, anchor: 'middle' });
      // 管子
      const u = x => r1(m(s, x)); f.path(`M${u(215)},${bY + 14} V${bY + 34} Q${u(215)},${bY + 44} ${u(225)},${bY + 44} H${u(302)} Q${u(312)},${bY + 44} ${u(312)},${bY + 34} V${bY + 14}`, { tone: FAST, w: cxl * k, cap: 'butt' });
      f.text(m(s, 263), bY + 72, `${cxl} GB/s`, { size: 17, weight: 600, anchor: 'middle' }); f.text(m(s, 263), bY + 91, 'CXL 3.0', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(m(s, 24), bY + 40, `${ddr} GB DDR5`, { size: 14, weight: 600, anchor: s ? 'end' : undefined }); M(f, m(s, 24), bY + 59, '8 channels', { anchor: s ? 'end' : undefined });
      f.path(`M${u(384)},${bY + 14} V${bY + 62} Q${u(384)},${bY + 92} ${u(414)},${bY + 92} H${u(502)}`, { tone: 'blue', w: fab * k, cap: 'butt' }); const tx = Math.min(u(400), u(496)); f.rect(tx, bY + 78, 96, 28, { fill: C.blue }); f.text(m(s, 446), bY + 98.5, `${fab} GB/s`, { size: 18, weight: 600, fill: C.white, anchor: 'middle' });
    });
    pkg(f, 500, bY + 50, 120, 84, { r: 7 }); T(f, 560, bY + 88, 'Fabric switch', { weight: 600, fill: C.white, anchor: 'middle' }); f.text(560, bY + 107, '8 ports', { size: 13, fill: C.darktext, anchor: 'middle' });
    f.text(560, 176, `${fab / cxl}×`, { size: 40, weight: 600, fill: C.blue, anchor: 'middle' }); f.para(560, 202, 220, ['the bandwidth of the link', 'to its own CPU'], { size: 14, anchor: 'middle', lh: 20 });
    // 两把地址尺,同一批内存,两种顺序
    const q = 1000 / (ddr + hbm), x0 = 24, a = 474, b = 594, h = 34, xs = [x0, x0 + ddr * q, x0 + hbm * q, x0 + 1000], hb = f.shade(MEM, -.2), ha = (c, key) => f.hatch({ tone: c, bg: f.mix(c, C.white, .55), gap: 7, w: 1.6, key });
    f.text(24, 438, `Inside a node, both sides count the same ${ddr + hbm} GB, each starting from its own memory`, { size: 16, weight: 600 });
    const rib = (p, w, r, c, o) => f.path(`M${p},${a + h} H${p + w} C${p + w},${a + h + 44} ${r + w},${b - 44} ${r + w},${b} H${r} C${r},${b - 44} ${p},${a + h + 44} ${p},${a + h} Z`, { fill: c, op: o }); rib(xs[0], ddr * q, xs[2], C.sandT); rib(xs[1], hbm * q, xs[0], hb, .55);
    const bar = (x, w, y, c, t, hat) => { f.rect(x, y, w - 1.5, h, { r: 3, fill: hat ? ha(c, 'h' + c.slice(1)) : c }); const W = tw(t, 14, 600) + 14; if (hat) f.rect(x + w / 2 - W / 2, y + 6, W, h - 12, { r: 3, fill: f.mix(c, C.white, .55) }); T(f, x + w / 2, y + 22, t, { weight: 600, anchor: 'middle' }); };
    bar(xs[0], ddr * q, a, C.sand, `DDR5, ${ddr} GB`); bar(xs[1], hbm * q, a, hb, 'HBM window', true); bar(xs[0], hbm * q, b, hb, `HBM3, ${hbm} GB`); bar(xs[2], ddr * q, b, C.sand, 'window onto the DDR5', true);
    [[a, 'MMIO'], [b, 'reserved']].forEach(([y, t]) => { f.rect(xs[3], y, 1096 - xs[3], h, { r: 3, fill: C.zone2 }); f.text((xs[3] + 1096) / 2, y + 21.5, t, { size: 13, anchor: 'middle' }); });
    const ad = g => '0x' + hex(g / 4, 2) + '_0000_0000'; M(f, 24, a - 9, '0x0, as the CPU counts'); f.text(xs[1], a - 9, ad(ddr), { size: 13, mono: true, fill: C.mut }); M(f, 24, b + h + 20, '0x0, accelerator’s view'); f.text(xs[2] + 6, b + h + 20, ad(hbm), { size: 13, mono: true, fill: C.mut });
    f.pill(560, (a + h + b) / 2, `reading a hatched address means a trip over CXL, ${cxl} GB/s`, { tone: 'white', size: 13.5, h: 28 });
  },
},
{
  name: 'die-floorplan', w: 1120, h: 700,
  aria: 'A server die photographed from above in drawing form: twenty tiles, each a core with a slice of shared cache, on a mesh of wires; the {accent} route leaves core 11, visits the slice beside core 8 and goes on to the memory controller at the right edge',
  tag: { en: 'Die floorplan · one request on the mesh', zh: '裸片布局 · 一次请求在网格上怎么走' },
  cap: { en: 'Every core owns a slice of the shared cache, but not the data in it: a hash of the address decides which slice keeps a line. So the route is drawn over the real layout, and distance is something you can count. The small squares are 1 MiB of cache each; the uneven ones are part of the example.', zh: '每个核旁边都有一片共享缓存，但里面装什么不归它管：一行数据放哪一片，由地址算出来。所以把路线画在真实的布局上，有多远一数就知道。小方块每个是 1 MiB 缓存，各片大小不一是示例的一部分。' },
  draw(f) {
    const NC = 5, NR = 4, MB = [[3, 3, 2, 3, 2], [2, 3, 3, 2, 3], [3, 2, 3, 3, 2], [2, 3, 2, 3, 3]], who = 11, home = 8, rc = n => [Math.floor(n / NC), n % NC], [wr, wc] = rc(who), [hr, hc] = rc(home), h1 = Math.abs(wr - hr) + Math.abs(wc - hc), h2 = NC - hc;
    f.title('The address picks the cache slice, not the core that asks', `an example ${NC * NR}-core server die with ${sum(MB.flat())} MiB of shared cache; core ${who} reads one line`);
    const dx = 190, dy = 92, dw = 740, dh = 512, tx = 254, ty = 172, tw0 = 114, th = 96, g = 10, X = c => tx + c * (tw0 + g), Y = r => ty + r * (th + g), JX = c => X(c) - g / 2, JY = r => Y(r) - g / 2;
    // 封装基板、裸片
    f.rect(dx - 14, dy - 8, dw + 28, dh + 16, { r: 8, fill: f.shade('pcb', .28), shadow: true }); f.rect(dx, dy, dw, dh, { r: 3, fill: C.silicon }); f.rect(dx + 3, dy + 3, dw - 6, dh - 6, { r: 2, fill: f.shade('silicon', -.2) });
    // 顶边的高速口
    [['Socket link', '×20, 10.4 GT/s', 2], ['PCIe Gen5', '×16, 32 GT/s', 1.6], ['Chipset', '×8', .8], ['PCIe Gen5', '×16, 32 GT/s', 1.6]].reduce((x, [a, b, w]) => { const W = (dw - 16 - 18) * w / 6; fillTex(f, x, dy + 8, W, 58, 'phy', FAST); const lw = Math.max(tw(a, 14, 600), tw(b, 12.5)) + 16; f.rect(x + W / 2 - lw / 2, dy + 14, lw, 46, { r: 3, fill: FAST }); T(f, x + W / 2, dy + 34, a, { weight: 600, anchor: 'middle' }); f.text(x + W / 2, dy + 52, b, { size: 12.5, anchor: 'middle' }); return x + W + 6; }, dx + 8);
    // 左右两边的内存控制器和内存条
    [0, 1].forEach(s => {
      const x = s ? dx + dw - 54 : dx + 8, mh = NR * (th + g) - g; fillTex(f, x, ty, 46, mh, 'phy', MEM); f.rect(x + 6, ty + mh / 2 - 74, 34, 148, { r: 3, fill: MEM }); f.g({ transform: `translate(${x + 28},${ty + mh / 2}) rotate(-90)` }, q => q.text(0, 0, `Memory control ${s}`, { size: 13.5, weight: 600, anchor: 'middle' }));
      seq(3, i => { const y = ty + 40 + i * 118, x2 = s ? 966 : 24, w = 130; f.path(s ? `M${dx + dw - 2},${y + 40} H${x2 + 4}` : `M${dx + 2},${y + 40} H${x2 + w - 4}`, { tone: s && i === 0 ? 'blue' : f.shade(MEM, -.1), w: 4, cap: 'butt' }); f.rect(x2, y + 14, w, 52, { r: 3, fill: f.shade('pcb', .05) }); seq(4, j => f.rect(x2 + 8 + j * 29, y + 20, 25, 28, { r: 2, fill: s && i === 0 && j === 1 ? C.blue : C.silicon })); seq(22, j => f.rect(x2 + 5 + j * 5.5, y + 58, 3.6, 8, { fill: 'gold' })); });
      T(f, s ? 966 : 24, ty + 26, 'DDR5', { weight: 600 }); M(f, s ? 966 + tw('DDR5', 14, 600) + 7 : 24 + tw('DDR5', 14, 600) + 7, ty + 26, '3 channels');
    });
    // 网格线
    const wire = f.shade('silicon', .42); seq(NR, r => f.line(JX(0) - 10, JY(r), JX(NC) + 4, JY(r), { tone: wire, w: 3 })); seq(NC, c => f.line(JX(c), JY(0), JX(c), JY(NR) - 6, { tone: wire, w: 3 }));
    // 一格 = 一片缓存 + 一个核
    MB.flat().forEach((m, n) => {
      const [r, c] = rc(n), x = X(c), y = Y(r), me = n === who, at = n === home, q = me || at ? 0 : .3, cpu = q ? f.mix(CPU, C.silicon, q) : C.teal, mem = q ? f.mix(MEM, C.silicon, q) : C.sand;
      f.rect(x, y, tw0, th, { r: 2, fill: f.shade('silicon', .12) }); seq(m, i => { const w = 24; fillTex(f, x + 24 + i * (w + 3), y + 3, w, 26, 'ram', mem, 1.5); });
      fillTex(f, x + 3, y + 33, tw0 - 6, th - 36, 'logic', cpu, 2); fillTex(f, x + 72, y + 36, 36, 26, 'ram', mem, 1.5); const pl = f.shade(cpu, -.12); f.rect(x + 72, y + 66, 36, 24, { r: 1.5, fill: pl });
      f.rect(x + 8, y + 47, 54, 28, { r: 3, fill: cpu }); f.text(x + 35, y + 66, `core ${n}`, { size: 13.5, weight: me || at ? 600 : 500, anchor: 'middle' });
      if (at) f.rect(x + 21, y, m * 27 + 3, 32, { r: 3, fill: 'none', stroke: C.blue, sw: 3 }); if (me) f.rect(x + 1.5, y + 31.5, tw0 - 3, th - 33, { r: 3, fill: 'none', stroke: C.blue, sw: 3 });
      f.rect(JX(c) - 4.5, JY(r) - 4.5, 9, 9, { r: 1.5, fill: f.shade('silicon', .7) });
    });
    // 路线:先竖着走,再横着走
    const a = JX(wc), b = JY(hr), p1 = `M${X(wc) + 6},${Y(wr) + 62} H${a} V${b} H${JX(hc)}`, p2 = `M${JX(hc)},${b} H${dx + dw - 58}`; [p1, p2].forEach(d => f.path(d, { tone: C.white, w: 9 })); [p1, p2].forEach(d => f.path(d, { tone: 'blue', w: 5 })); f.path(`M${JX(hc)},${b} V${Y(hr) + 16} H${X(hc) + 20}`, { tone: C.white, w: 9 }); f.path(`M${JX(hc)},${b} V${Y(hr) + 16} H${X(hc) + 20}`, { tone: 'blue', w: 5 }); f.path(`M${dx + dw - 66},${b - 9} l15,9 l-15,9 Z`, { fill: C.blue, stroke: C.white, w: 1.4 });
    f.badge(a, Y(wr) + 62, 1, { r: 12 }); f.badge(JX(hc), Y(hr) + 16, 2, { r: 12 }); f.badge(dx + dw - 31, b, 3, { r: 12 });
    [[1, `Core ${who} misses its own caches`, `a hash of the address names slice ${home}, ${h1} hops away`], [2, `Slice ${home} looks, and has no copy`, `core ${home} never hears about it`], [3, 'Memory control 1 fetches the line', `${h2} hops on, then out to the DDR5`]].forEach(([n, t, s], i) => { const x = 36 + i * 372; f.badge(x, 639, n, { r: 12 }); f.text(x + 22, 644, t, { size: 15, weight: 600 }); M(f, x + 22, 666, s); });
  },
},
{
  name: 'datapath', w: 1120, h: 690,
  aria: 'A 48-bit address drawn bit by bit over four cache ways; one word line opens row 41 in all of them at once, two stored tags equal the wanted one, but only the way whose valid bit is set closes its switch and lets its line through, in {accent}',
  tag: { en: 'Cache lookup · four ways at once', zh: '缓存查找 · 四路同时比' },
  cap: { en: 'Way 1 holds the right tag from an earlier life, but its valid bit is off, so its switch stays open. Give the same tag to a stale way when you test this logic; that is the case that breaks. A miss is all four switches open.', zh: '第 1 路里留着同样的标签，但有效位是 0，所以开关不闭合。验证这段逻辑时，专门让一个失效的路带上相同的标签，出错的就是这种情况。没命中，就是四个开关都断开。' },
  draw(f) {
    const A = 0x04A1CA50, bit = b => b > 31 ? 0 : A >>> b & 1, tag = Math.floor(A / 4096), set = A >>> 6 & 63, off = A & 63, tagS = hex(tag, 9), full = `0x${hex(0, 4)}_${hex(A, 8).replace(/(....)$/, '_$1')}`;
    const way = [[1, 0xF12B8], [0, tag], [1, tag], [1, 0x917D0]], hits = way.map(([v, t]) => v && t === tag), hit = hits.indexOf(1) >= 0 ? hits.indexOf(1) : hits.indexOf(true); if (hits.filter(Boolean).length !== 1) throw new Error('只能有一路命中');
    f.title('Two tags match, and only the valid one counts', `a 4-way cache looking up ${full}; all four ways are tried at the same moment, example contents`);
    // 地址,一位一格
    const X = b => 24 + (47 - b) * 20 + (b < 12 ? 10 : 0) + (b < 6 ? 10 : 0), cy = 112, tone = b => b > 11 ? CPU : b > 5 ? f.mix(CPU, C.tealT, .45) : C.zone2;
    seq(48, i => { const b = 47 - i; f.rect(X(b), cy, 18.6, 26, { r: 3, fill: tone(b) }); f.text(X(b) + 9.3, cy + 17.6, bit(b), { size: 12.5, anchor: 'middle', weight: bit(b) ? 600 : 400 }); });
    [[47, 'tag, 36 bits'], [11, 'which set'], [5, 'which byte']].forEach(([b, t]) => f.text(X(b), cy - 9, t, { size: 13.5, weight: 600 }));
    seq(9, i => f.text(X(47 - i * 4) + 39, cy + 47, tagS[i], { size: 15, weight: 600, mono: true, anchor: 'middle' })); f.text(X(8) - .7, cy + 47, set, { size: 15, weight: 600, anchor: 'middle' }); f.text(X(2) - .7, cy + 47, off, { size: 15, weight: 600, anchor: 'middle' });
    // 四路
    const bw = 236, bx = i => 24 + i * (bw + 12), ay = 232, rh = 1.9, ah = 64 * rh, wy = ay + (set + .5) * rh, my = 384, V = 19, TG = 84, DA = 182, sw = 566;
    const row = f.def('rows', id => `<pattern id="${id}" width="6" height="${rh * 2}" patternUnits="userSpaceOnUse" y="${ay}"><rect width="6" height="${rh * 2}" fill="${C.sand}"/><rect width="5" height="${rh}" fill="${f.shade('sand', .3)}"/></pattern>`);
    // 译码器和字线
    f.arrow([[X(8) - .7, cy + 54], [X(8) - .7, 192], [1056, 192], [1056, 212]], { tone: 'ink', w: 2 }); f.path('M1020,214 H1092 L1078,254 H1034 Z', { fill: CPU }); f.text(1056, 239, '6 → 64', { size: 13, weight: 600, anchor: 'middle' });
    // 比较用的标签,从地址下来,走第 0 路和第 1 路之间
    const tb = 440, gx = bx(1) - 6; f.path(`M${X(29) - 1},${cy + 54} V192 H${gx} V${tb}`, { tone: C.tealD, w: 3 });
    way.forEach(([v, t], i) => { const x = bx(i); f.rect(x, ay - 4, bw, ah + 8, { r: 5, fill: f.shade('sand', -.12) }); [[8, 22], [36, 96], [138, 90]].forEach(([a, w]) => f.raw(`<rect x="${x + a}" y="${ay}" width="${w}" height="${ah}" fill="url(#${row})"/>`)); T(f, x, ay - 14, `way ${i}`, { weight: 600 });
      f.path(`M${x + 8},${wy} H${x + 228} L${x + 232},${my} H${x + 4} Z`, { fill: C.zone2, op: .75 }); f.rect(x + 5, ay + ah + 5, bw - 10, my - ay - ah - 5, { fill: C.zone2 }); [[V, 'valid'], [TG + 1, 'stored tag'], [DA + 2, 'data']].forEach(([a, t]) => f.text(x + a, my - 9, t, { size: 12.5, anchor: 'middle' })); });
    f.path(`M1056,254 V${wy} H${bx(0) + 4}`, { tone: 'ink', w: 3, cap: 'butt' }); f.text(1062, wy + 20, `row ${set}`, { size: 13.5, weight: 600, anchor: 'middle' }); f.text(1062, wy + 37, 'of 0–63', { size: 12.5, fill: C.mut, anchor: 'middle' });
    f.path(`M${bx(0) + TG + 20},${tb} H${bx(3) + TG + 20}`, { tone: C.tealD, w: 3 });
    way.forEach(([v, t], i) => {
      const x = bx(i), same = t === tag, on = i === hit, c = on ? C.blue : C.rail, sg = on ? C.blue : 'mut';
      // 读出来的那一行
      f.rect(x + 4, my, 30, 32, { r: 4, fill: v ? C.ink : C.white, stroke: C.ink, sw: 1.4 }); f.text(x + V, my + 21.5, v, { size: 15, weight: 600, anchor: 'middle', fill: v ? C.white : C.ink });
      f.rect(x + 38, my, 94, 32, { r: 4, fill: MEM }); f.text(x + TG + 1, my + 21, hex(t, 9), { size: 13, mono: true, weight: same ? 600 : 400, anchor: 'middle' }); f.rect(x + 136, my, 96, 32, { r: 4, fill: on ? C.blue : MEM }); f.text(x + DA + 2, my + 21, '64 bytes', { size: 13.5, anchor: 'middle', fill: on ? C.white : C.ink, weight: on ? 600 : 400 });
      // 比较、与门
      f.path(`M${x + TG - 18},${my + 32} V466`, { tone: C.page, w: 7, cap: 'butt' }); f.arrow([[x + TG - 18, my + 32], [x + TG - 18, 465]], { tone: 'mut', w: 1.6 }); f.arrow([[x + TG + 20, tb], [x + TG + 20, 465]], { tone: C.tealD, w: 2 });
      f.path(`M${x + TG - 36},466 H${x + TG + 38} L${x + TG + 24},494 H${x + TG - 22} Z`, { fill: same ? CPU : C.tealT }); f.text(x + TG + 1, 486, same ? '=' : '≠', { size: 17, weight: 600, anchor: 'middle' });
      f.path(`M${x + V},${my + 32} V500 Q${x + V},506 ${x + V + 6},506 H${x + 34} Q${x + 40},506 ${x + 40},512 V518`, { tone: v ? C.ink : C.rail, w: v ? 2 : 1.6, dash: v ? undefined : '3 5' }); f.path(`M${x + TG + 1},494 V500 Q${x + TG + 1},506 ${x + TG - 5},506 H${x + 70} Q${x + 64},506 ${x + 64},512 V518`, { tone: same ? C.ink : C.rail, w: same ? 2 : 1.6, dash: same ? undefined : '3 5' });
      f.path(`M${x + 30},518 H${x + 74} V532 A22,20 0 0 1 ${x + 30},532 Z`, { fill: on ? C.blue : C.white, stroke: on ? C.blue : C.rail, w: 1.6 }); f.text(x + 52, 536.5, '&', { size: 14, weight: 600, anchor: 'middle', fill: on ? C.white : C.mut });
      f.arrow([[x + 52, 552], [x + 52, sw], [x + DA - 18, sw]], { tone: on ? 'blue' : 'rail', w: on ? 2.4 : 1.6, dash: on ? undefined : '3 5' });
      // 数据线上的开关
      const dx = x + DA + 2, ww = on ? 8 : 3; f.path(`M${dx},${my + 32} V${sw - 16}`, { tone: c, w: ww, cap: 'butt' }); f.path(`M${dx},${sw + 16} V616`, { tone: c, w: ww, cap: 'butt' }); if (on) f.path(`M${dx},${sw - 18} V${sw + 18}`, { tone: c, w: ww, cap: 'butt' }); else f.path(`M${dx},${sw + 16} L${dx + 20},${sw - 12}`, { tone: C.mut, w: 3 }); [-16, 16].forEach(d => f.circle(dx, sw + d, on ? 6 : 4, { fill: C.white, stroke: on ? C.blue : C.mut, sw: 2 }));
      f.text(x + 4, 594, same ? (v ? 'same tag, and valid' : 'same tag, not valid') : 'another tag', { size: 14, weight: same ? 600 : 400, fill: on ? C.blue : same ? C.ink : C.mut });
    });
    // 四选一
    f.path('M140,616 H1004 L900,650 H300 Z', { fill: C.zone2 }); const hx = bx(hit) + DA + 2; f.path(`M${hx},612 V660`, { tone: 'blue', w: 8, cap: 'butt' }); f.path(`M${hx - 12},660 H${hx + 12} L${hx},676 Z`, { fill: C.blue }); T(f, 380, 638, '4 to 1', { weight: 600 });
    f.text(hx + 24, 676, `hit: the line goes to the core, which reads from byte ${off}`, { size: 14, weight: 600, fill: C.blue });
  },
},
{
  name: 'register-bitfield', w: 1120, h: 546,
  aria: 'A 32-bit control register drawn as a bank of thirty-two switches set to the reset value; coloured ribbons lead from each group of switches to what it controls, and the one switch that is off and matters, receive enable, is the {accent}',
  tag: { en: 'Register bit fields · 32 switches', zh: '寄存器位域 · 三十二个拨码开关' },
  cap: { en: 'A register is a row of switches that software can reach. Drawn at their reset positions, they answer the question a driver writer has: what works before I touch anything, and what do I have to flip. The hex digits sit over their own four switches.', zh: '寄存器就是软件够得着的一排开关。按复位值画出每个开关朝上还是朝下，写驱动的人要问的就有答案了：我不动手的时候什么能用，什么得我去拨。十六进制的每一位，正好压在它那四个开关上面。' },
  draw(f) {
    const RST = 0x00100301, bit = b => RST >>> b & 1, fld = (hi, lo) => RST >>> lo & (2 ** (hi - lo + 1) - 1), div = fld(23, 16), th = fld(7, 4), set = (RST | 2) >>> 0, h4 = v => '0x' + hex(v, 8).replace(/(....)$/, '_$1');
    const p = 32, X = b => 30.5 + (31 - b) * p + Math.floor((31 - b) / 4) * 5, y0 = 142, H = 92;
    const F = [[23, 16, CLK, 24, 262], [11, 8, SLOW, 286, 264], [7, 4, MEM, 550, 236], [1, 0, '', 786, 310]], py = 306, ph = 216;
    f.title('Out of reset this UART can talk, but it cannot listen', `UART_CTRL, offset 0x04, every field read and write; the switches show the reset value ${h4(RST)}, up is 1`);
    F.forEach(([hi, lo, c, x, w]) => { const t = c ? C[c + 'T'] : C.zone, a = X(hi), b = X(lo) + p; f.path(`M${a},${y0 + H - 6} C${a},${y0 + H + 44} ${x},${py - 44} ${x},${py + 12} H${x + w} C${x + w},${py - 44} ${b},${y0 + H + 44} ${b},${y0 + H - 6} Z`, { fill: t }); f.rect(x, py, w, ph, { r: 14, fill: t }); });
    // 开关
    f.rect(24, y0, 1072, H, { r: 10, fill: f.shade('silicon', .16), shadow: true });
    F.forEach(([hi, lo, c]) => c && f.rect(X(hi) + 1, y0 + 6, X(lo) + p - X(hi) - 2, H - 12, { r: 6, fill: c }));
    seq(8, i => f.text(X(31 - i * 4) + p * 2, y0 - 32, hex(RST >>> (28 - i * 4) & 15, 1), { size: 24, weight: 600, anchor: 'middle', mono: true }));
    seq(32, i => { const b = 31 - i, x = X(b) + p / 2, on = bit(b), use = F.some(([hi, lo]) => b <= hi && b >= lo), key = b === 1; f.text(x, y0 - 11, b, { size: 12.5, anchor: 'middle', fill: key ? C.blue : C.mut, weight: key ? 600 : 400 });
      f.rect(x - 9.5, y0 + 15, 19, 62, { r: 5, fill: key ? C.blue : f.shade('silicon', use ? -.62 : -.5) }); const ly = on ? y0 + 18 : y0 + 46;
      f.rect(x - 7.5, ly, 15, 28, { r: 3.5, fill: use ? C.white : f.shade('silicon', .42) }); if (use) f.text(x, ly + 18.5, on, { size: 13, weight: 600, anchor: 'middle' }); });
    M(f, X(31), y0 + H + 24, 'grey ones: reserved');
    const N = (i, a, b) => { const x = F[i][3] + 18; f.text(x, py + 34, a, { size: 16, weight: 600 }); f.text(x, py + 55, b, { size: 13, fill: C.mut }); return x; };
    // 波特率:时钟除下来
    let x = N(0, 'BAUD_DIV', `bits 23–16, now 0x${hex(div, 2)} = ${div}`); const cy = py + 104, w = 226; f.path(`M${x},${cy} ` + seq(28, i => `v-16 h${r1(w / 56)} v16 h${r1(w / 56)}`).join(' '), { tone: CLK, w: 1.5, cap: 'butt' }); f.path(`M${x},${cy + 36} h40 v-20 h146 v20 h40`, { tone: C.roseD, w: 2.2, cap: 'butt' });
    T(f, x, py + 172, `one bit = 16 × ${div} = ${16 * div} clocks`); M(f, x, py + 194, 'change it while TX_EN is 0');
    // 帧格式
    x = N(1, 'PARITY · STOP · DATA8', 'bits 11–10, 9, 8, now 00, 1, 1'); const bw = 22.8, by = py + 84, D = [0, ...seq(8, i => 'd' + i), 1]; D.forEach((d, i) => { const s = typeof d === 'string'; f.rect(x + i * bw, by, bw - 2, 40, { r: 3, fill: s ? 'sage' : C.sageD }); f.text(x + i * bw + (bw - 2) / 2, by + 25, s ? i - 1 : d, { size: 13, weight: 600, anchor: 'middle', fill: s ? C.ink : C.white }); });
    f.text(x, by + 58, 'start', { size: 12.5, fill: C.mut }); f.text(x + 10 * bw - 2, by + 58, 'stop', { size: 12.5, fill: C.mut, anchor: 'end' }); f.text(x + 5 * bw, by + 58, '8 data bits', { size: 12.5, fill: C.mut, anchor: 'middle' });
    T(f, x, py + 172, 'the usual 8N1 frame'); M(f, x, py + 194, 'no parity, one stop bit');
    // 水位
    x = N(2, 'FIFO_TH', `bits 7–4, now ${th}`); seq(16, i => f.rect(x + i * 12.4, py + 84, 10.6, 40, { r: 2.5, fill: i < 10 ? 'sand' : f.mix('sand', C.sandT, .55) })); f.line(x - 5, py + 76, x - 5, py + 134, { tone: C.sandD, w: 2.4 }); f.text(x + 4, py + 146, 'the mark sits at 0', { size: 12.5, fill: C.mut });
    T(f, x, py + 172, 'TX_IRQ fires below the mark'); M(f, x, py + 194, 'so at 0 it never fires');
    // 收和发
    x = F[3][3] + 18; const cx = x + 74; pkg(f, cx - 74, py + 24, 104, 100, { dot: false }); f.text(cx - 22, py + 80, 'UART', { size: 15, weight: 600, fill: C.white, anchor: 'middle' });
    [[py + 50, 'TX_EN = 1', 'it sends'], [py + 98, 'RX_EN = 0', 'nothing gets in']].forEach(([y, a, b], i) => { f.rect(cx + 30, y - 6, 14, 12, { r: 2, fill: 'metal' }); if (!i) f.arrow([[cx + 46, y], [cx + 104, y]], { tone: 'ink', w: 2.2 }); else { f.arrow([[cx + 104, y], [cx + 68, y]], { tone: 'blue', w: 2.4 }); f.line(cx + 60, y - 13, cx + 60, y + 13, { tone: 'blue', w: 4, cap: 'round' }); } f.text(cx + 114, y - 1, a, { size: 14.5, weight: 600, fill: i ? C.blue : C.ink }); f.text(cx + 114, y + 16, b, { size: 13, fill: i ? C.blue : C.mut }); });
    T(f, x, py + 172, 'The driver flips bit 1 at probe:', { fill: C.ink }); f.text(x, py + 195, `${h4(RST)} → ${h4(set)}`, { size: 15, weight: 600, mono: true });
  },
},
{
  name: 'hw-timing-waveform', w: 1120, h: 610,
  aria: 'Twenty-four clocks of an SPI read with every bit drawn; {accent} lines drop from each rising clock edge to the middle of a bit, and one bit is enlarged below to show twenty nanoseconds between the change and the reading',
  tag: { en: 'SPI mode 0 · when a bit is read', zh: 'SPI 模式 0 · 一位在哪一刻被读走' },
  cap: { en: 'Draw all the clocks and all the bits, and the rule shows itself: data only ever changes on a falling edge, and every {accent} line lands in the middle of a bit. The colour of a wire is whoever is driving it. Serial flash answers the ID command 0x9F with the maker first, then the type.', zh: '时钟和每一位都画全，规律自己就出来了：数据只在下降沿变，每条{强调}线都落在一位的正中间。线的颜色表示这根线由谁在驱动。命令 0x9F 是读芯片标识，存储芯片先答厂家，再答类型。' },
  draw(f) {
    const mhz = 25, per = 1000 / mhz, need = 5, half = per / 2, p = 36, xs = 172, X0 = 198, out = 0x9F, back = [0xC2, 0x20], n = 24, bits = v => seq(8, i => v >> (7 - i) & 1), up = i => X0 + i * p, dn = i => X0 + (i + .5) * p, xe = dn(n - 1) + 16, R = { clk: [108, 138], cs: [162, 186], mo: [212, 244], mi: [270, 302] };
    f.title('Data changes on the falling edge, so the rising edge always finds it steady', `SPI mode 0 at ${mhz} MHz, reading the ID of a serial flash chip; ${n} clocks, all to scale`);
    // 放大镜的底
    const zi = 3, zb = 408, za = [dn(zi - 1) - 4, dn(zi) + 4]; f.path(`M${za[0]},${R.clk[0] - 8} H${za[1]} V${R.mo[1] + 8} L1096,${zb} V586 H300 V${zb} L${za[0]},${R.mo[1] + 8} Z`, { fill: C.zone });
    // 控制器和它的四个脚
    pkg(f, 24, 92, 92, 226); f.g({ transform: 'translate(48,205) rotate(-90)' }, g => g.text(0, 0, 'controller', { size: 14, weight: 600, fill: C.white, anchor: 'middle' }));
    [['SCLK', 'clk', CLK], ['CS', 'cs', 'rail'], ['MOSI', 'mo', CPU], ['MISO', 'mi', MEM]].forEach(([t, k]) => { const y = (R[k][0] + R[k][1]) / 2; f.text(108, y + 4.8, t, { size: 13.5, weight: 600, fill: C.white, anchor: 'end' }); f.rect(116, y - 5, 17, 10, { r: 1.5, fill: f.grad('pin', [[0, f.shade('metal', .4)], [1, f.shade('metal', -.18)]]) }); });
    // 波形
    const wave = (k, segs, c, dark) => { const [hi, lo] = R[k]; let d = '', a = ''; segs.forEach(([x0, x1, v]) => { const y = v ? hi : lo; d += d ? ` V${y} H${r1(x1)}` : `M${r1(x0)},${y} H${r1(x1)}`; if (v) a += `M${r1(x0)},${lo} V${hi} H${r1(x1)} V${lo} Z `; }); if (a) f.path(a, { fill: C[c + 'T'] || C.zone2 }); f.path(d, { tone: dark, w: 1.8, cap: 'butt' }); };
    const clk = [[134, up(0), 0]]; seq(n, i => clk.push([up(i), dn(i), 1], [dn(i), i < n - 1 ? up(i + 1) : 1096, 0])); wave('clk', clk, CLK, C.roseD);
    wave('cs', [[134, xs, 1], [xs, xe, 0], [xe, 1096, 1]], 'x', C.ink);
    const mo = bits(out), mi = back.flatMap(bits); wave('mo', [[134, xs, 0], ...mo.map((b, i) => [i ? dn(i - 1) : xs, dn(i), b]), [dn(7), 1096, 0]], CPU, C.tealD);
    f.line(134, 286, dn(7), 286, { tone: 'rail', w: 1.4, dash: '4 4' }); f.line(xe, 286, 1096, 286, { tone: 'rail', w: 1.4, dash: '4 4' }); wave('mi', mi.map((b, i) => [dn(7 + i), i < 15 ? dn(8 + i) : xe, b]), MEM, C.sandD);

    // 每个上升沿读一位
    const all = [...mo, ...mi]; all.forEach((b, i) => { const k = i < 8 ? 'mo' : 'mi', y = R[k][b ? 0 : 1]; f.line(up(i), R.clk[0], up(i), 316, { tone: 'blue', w: 1 }); f.circle(up(i), y, 3.6, { fill: C.blue, stroke: C.white, sw: 1.2 }); f.text(up(i), 334, b, { size: 15, weight: 600, anchor: 'middle' }); });
    f.pill(up(3.5), 286, 'not driven yet', { tone: 'line' });
    [[out, 0, 'the question: who are you?'], [back[0], 8, 'the answer: maker'], [back[1], 16, 'and type']].forEach(([v, i, t]) => { f.bracket(up(i) - 10, up(i + 7) + 10, 344, ''); const s = '0x' + hex(v, 2), W = tw(s, 15, 600), W2 = tw(t, 13.5), a = up(i) + 3.5 * p - (W + W2 + 10) / 2; f.text(a, 368, s, { size: 15, weight: 600 }); f.text(a + W + 10, 368, t, { size: 13.5, fill: C.mut }); });
    // 放大一位
    const s = (1096 - 300) / 50, z = t => 300 + (t + 5) * s, q = 1.2, A = [430, 462], B = [488, 524];
    f.rect(z(0), 420, half * s, 112, { fill: C.tint }); f.rect(z(half - need), 420, need * s, 112, { fill: f.mix(C.tint, C.blue, .3) });
    f.path(`M300,${A[0]} H${z(-q / 2)} L${z(q / 2)},${A[1]} H${z(half - q / 2)} L${z(half + q / 2)},${A[0]} H${z(per - q / 2)} L${z(per + q / 2)},${A[1]} H1096`, { tone: C.roseD, w: 2.4, cap: 'butt' });
    f.path(`M300,${B[1]} H${z(-q / 2)} L${z(q / 2)},${B[0]} H${z(per - q / 2)} L${z(per + q / 2)},${B[0]} H1096`, { tone: C.tealD, w: 2.4, cap: 'butt' });
    f.line(z(half), 416, z(half), 536, { tone: 'blue', w: 2.4 }); f.circle(z(half), B[0], 6, { fill: C.blue, stroke: C.white, sw: 2 });
    f.text(z(half) + 12, 481, 'read here', { size: 15, weight: 600, fill: C.blue }); T(f, z(0) + 14, 481, 'changes here', { weight: 600 }); T(f, z(half - need / 2), 511, `needs ${need} ns`, { anchor: 'middle', weight: 500 });
    f.dim(z(0), 536, z(half), 536, `${half} ns to settle`, { off: 18, size: 14 }); f.dim(z(half), 536, z(per), 536, `${half} ns more before it changes`, { off: 18, size: 14 });
    f.text(24, 434, 'One bit, enlarged', { size: 17, weight: 600 }); f.para(24, 462, 246, `The reader asks for ${need} ns of steady signal before the edge. Half a clock gives ${half}, less whatever the sender takes to move the wire.`, { size: 14, lh: 21 });
  },
},
{
  name: 'power-sequence', w: 1120, h: 684,
  aria: 'A bar drawn to scale on top splits the minimum start-up time of a display panel into ten, five and one hundred and twenty milliseconds, the last one {accent}; below it the supplies, clock, reset, link, commands and backlight switch on in order, and three phones show what each skipped wait looks like',
  tag: { en: 'Panel power-up · where the time goes', zh: '屏上电时序 · 时间花在哪' },
  cap: { en: 'A sequence chart cannot be to scale: one wait is twelve times another. So the scale bar comes first and the chart hangs from it. The phones translate each limit into what a tester will see. REFCLK has to be running before reset rises, and power-down runs the whole thing backwards.', zh: '时序图没法按比例画：最长的等待是另一个的十二倍。所以先给一条按比例的长条，时序图挂在它下面。三台手机把每条下限翻译成测试的人会看到的样子。复位抬起之前参考时钟必须已经在走；下电时整个顺序倒过来。' },
  draw(f) {
    const t = [10, 5, 120], all = sum(t), x0 = 196, x1 = 1096, k = (x1 - x0) / all, B = [[404, 560], [560, 654], [744, 1026]];
    f.title(`Of the ${all} ms this panel needs, ${t[2]} are one single wait`, 'the waits a display panel asks for at power-up, at their minimum; the top bar is to scale, the chart under it is not');
    // 按比例的长条和拉开的三段
    const cols = [C.zone2, C.line, C.blue], soft = [C.zone, C.zone2, C.tint], y0 = 96, bh = 40, yc = 208, ye = 536; let a = x0;
    t.forEach((v, i) => { const b = a + v * k; f.path(`M${r1(a)},${y0 + bh} H${r1(b)} C${r1(b)},${y0 + bh + 40} ${B[i][1]},${yc - 50} ${B[i][1]},${yc - 6} V${ye} H${B[i][0]} V${yc - 6} C${B[i][0]},${yc - 50} ${r1(a)},${y0 + bh + 40} ${r1(a)},${y0 + bh} Z`, { fill: soft[i] }); f.rect(a, y0, b - a - 2, bh, { r: 4, fill: cols[i] }); f.text((a + b) / 2 - 1, y0 + 26, i === 2 ? `${v} ms, waiting for the panel to wake up` : v, { size: i === 2 ? 16 : 15, weight: 600, anchor: 'middle', fill: i === 2 ? C.white : C.ink }); a = b; });
    T(f, 24, y0 + 18, 'To scale', { weight: 600 }); M(f, 24, y0 + 36, 'milliseconds');
    [['t1', '≥ 10 ms', 'supplies settle'], ['t3', '≥ 5 ms', 'chip starts'], ['t4', '≥ 120 ms', 'sleep-out to backlight']].forEach(([n, v, d], i) => { const c = (B[i][0] + B[i][1]) / 2; f.text(c, yc + 10, `${n} ${v}`, { size: 14.5, weight: 600, anchor: 'middle', fill: i === 2 ? C.blue : C.ink }); f.text(c, yc + 28, d, { size: 12.5, anchor: 'middle', fill: i === 2 ? C.blue : C.mut }); });
    // 各路信号
    const ys = i => 254 + i * 35, up = 20, row = (i, n, s) => { f.text(24, ys(i) + 1, n, { size: 14, weight: 600 }); f.text(24, ys(i) + 17, s, { size: 12.5, fill: C.mut }); };
    const sig = (i, pts, c = C.ink, fill = 'metal') => { const lo = ys(i) + 17, hi = lo - up; let d = `M${x0},${pts[0][1] ? hi : lo}`, s = `M${x0},${lo} V${pts[0][1] ? hi : lo}`, v = pts[0][1]; pts.slice(1).forEach(([x, w]) => { const q = ` L${x - 4},${v ? hi : lo} L${x + 4},${w ? hi : lo}`; d += q; s += q; v = w; }); f.path(`${s} H${x1} V${lo} Z`, { fill, op: .55 }); f.path(`${d} H${x1}`, { tone: c, w: 2, cap: 'butt' }); };
    [['VCC_IO', '1.8 V, always first', 236], ['VCC_3V3', '3.3 V panel supply', 300], ['VDD_MIPI', 'supply of the D-PHY', 364]].forEach(([n, s, x], i) => { row(i, n, s); sig(i, [[x0, 0], [x, 1]]); });
    row(3, 'REFCLK', '24 MHz'); const cl = ys(3) + 17; f.path(`M${x0},${cl} H384 ` + seq(89, () => `v-20 h4 v20 h4`).join(' '), { tone: CLK, w: 1.3, cap: 'butt' }); f.line(x0, cl, 384, cl, { tone: C.roseD, w: 2 });
    row(4, 'RESET_N', 'active low'); sig(4, [[x0, 0], [364, 1], [506, 0], [560, 1]]); f.circle(560, cl, 5, { fill: C.roseD, stroke: C.white, sw: 1.5 }); f.path(`M560,${cl + 6} V${ys(4) - 5}`, { tone: C.roseD, w: 1.4 });
    f.text(472, ys(4) + 13, '≥ 10 µs', { size: 12.5, weight: 500, anchor: 'end' }); f.arrow([[476, ys(4) + 9], [500, ys(4) + 9]], { tone: 'mut' });
    row(5, 'DSI link', 'fast data lanes'); f.line(x0, ys(5) + 7, 600, ys(5) + 7, { tone: 'rail', w: 1.4, dash: '4 4' }); f.pill(300, ys(5) + 7, 'not driven', { tone: 'line', h: 22 }); f.rect(600, ys(5) - 3, x1 - 600, 20, { r: 3, fill: FAST }); f.text(860, ys(5) + 11.5, 'LP-11, ready for commands', { size: 13, anchor: 'middle' });
    row(6, 'DCS', 'commands'); f.line(x0, ys(6) + 17, x1, ys(6) + 17, { tone: 'rail', w: 1.2 }); f.rect(654, ys(6) - 5, 88, 22, { r: 3, fill: C.plumD }); f.text(698, ys(6) + 10.5, 'set-up', { size: 13, weight: 500, fill: C.white, anchor: 'middle' }); f.rect(744, ys(6) - 5, 78, 22, { r: 3, fill: C.plumD }); f.text(783, ys(6) + 10.5, 'sleep-out', { size: 13, weight: 500, fill: C.white, anchor: 'middle' });
    row(7, 'BL_EN', 'backlight'); sig(7, [[x0, 0], [1026, 1]], C.ink, f.mix(C.sand, C.white, .5));
    // 哪个函数管哪一段
    const fy = 546; [[x0, 742, 'panel_funcs->prepare()'], [744, x1, 'enable()']].forEach(([p, q, n]) => { f.rect(p, fy, q - p, 24, { r: 5, fill: C.ink }); f.text((p + q) / 2, fy + 17, n, { size: 13, mono: true, fill: C.white, anchor: 'middle' }); }); M(f, 24, fy + 17, 'who does it');
    // 少等一段会看到什么
    const py = 588, ph = (x, fill, fn) => { f.rect(x, py, 40, 80, { r: 7, fill: C.dark }); f.rect(x + 3, py + 3, 34, 74, { r: 4.5, fill }); fn?.(x + 3, py + 3); };
    M(f, 24, py + 38, 'cut one short'); M(f, 24, py + 56, 'and you see'); const nb = f.mix(C.lcd, C.dark, .4);
    ph(196, nb, (x, y) => f.path(`M${x + 11},${y + 31} l12,12 m0,-12 l-12,12`, { tone: C.darkmut, w: 2 })); f.text(250, py + 36, 't1 too short', { size: 14.5, weight: 600 }); T(f, 250, py + 56, 'the panel never answers');
    ph(478, nb, (x, y) => seq(5, i => f.rect(x + 7, y + 24 + i * 6, [20, 14, 18, 9, 16][i], 2.4, { r: 1, fill: f.mix(C.darkmut, C.dark, .35) }))); f.text(532, py + 36, 't3 too short', { size: 14.5, weight: 600 }); T(f, 532, py + 56, 'the set-up is swallowed');
    ph(766, C.white); f.text(820, py + 36, 't4 too short', { size: 14.5, weight: 600, fill: C.blue }); T(f, 820, py + 56, 'a white flash at every start', { fill: C.blue });
  },
},
{
  name: 'packet-encap', w: 1120, h: 664,
  aria: 'The same sixty-four bytes of data drawn four times, one cell a byte; each layer wraps another coat around them until the packet is eighty-eight bytes, then it is dealt out over four lanes; the data itself stays {accent} throughout',
  tag: { en: 'Packet encapsulation · one coat per layer', zh: '报文封装 · 每过一层多穿一件' },
  cap: { en: 'The data never moves sideways, so the eye reads the growth, not the labels. One cell is one byte in every row. On Gen3 and later links the 2-byte number travels inside a 4-byte start token and there is no end mark; older links put 1 byte at each end, and the total is the same 88.', zh: '数据在每一行都停在原位，眼睛看到的就只有变厚这一件事。每一行都是一格一字节。Gen3 以后，2 字节序号并进 4 字节的起始标记，包尾没有结束标记；更早的版本是两头各 1 字节，总数同样是 88。' },
  draw(f) {
    // [层, 前面加几字节, 后面加几字节, 说明]
    const L = [['Your data', 0, 0, ''], ['Transaction layer', 16, 0, 'a header in front: read or write, which address, who is asking'], ['Data link layer', 2, 4, 'a number in front and a checksum behind, so a damaged packet can be sent again'], ['Physical layer', 2, 0, 'a start mark, so the far end knows where to begin']], D = 64;
    const tot = L.map((_, i) => D + sum(L.slice(0, i + 1).map(l => l[1] + l[2]))), N = tot.at(-1), k = 11, pre = sum(L.map(l => l[1])), x0 = (1120 - N * k) / 2 + 28, px = b => x0 + b * k, lanes = 4, gt = 32, ns = N / lanes * 8 * 130 / 128 / gt;
    const coat = [C.blue, f.mix('plum', C.plumT, .5), 'plum', f.mix('plum', C.plumD, .62)], Y = [138, 226, 320, 420];
    f.title(`${D} bytes of data leave the chip as ${N}`, 'one write on a PCIe Gen5 ×4 link; one cell is one byte');
    L.forEach(([a, , , d], i) => {
      let lo = pre, hi = pre + D; const edge = [[lo, hi]]; for (let j = 1; j <= i; j++) { lo -= L[j][1]; hi += L[j][2]; edge.push([lo, hi]); }
      const hh = j => 17 + j * 5; for (let j = i; j >= 0; j--) { const [p, q] = edge[j]; f.rect(px(p), Y[i] - hh(j) , (q - p) * k, hh(j) * 2, { r: 3, fill: coat[j] }); }
      for (let b = lo + 1; b < hi; b++) { const own = edge.findIndex(([p, q]) => b > p && b < q); f.line(px(b), Y[i] - 17 + 0, px(b), Y[i] + 17, { tone: own === 0 ? f.mix(C.blue, C.white, .35) : own < 0 ? C.white : f.mix(coat[own], C.white, .45), w: own < 0 ? 1.6 : .8, cap: 'butt' }); }
      const ty = Y[i] - hh(i) - 13, W = tw(a, 16, 600); f.text(px(lo), ty, a, { size: 16, weight: 600 }); if (d) f.text(px(lo) + W + 12, ty, d, { size: 13.5, fill: C.mut });
      f.text(24, Y[i] + 8, `${tot[i]} B`, { size: 22, weight: 600 });
    });
    f.rect(px(pre) + 250, Y[0] - 13, 210, 26, { r: 4, fill: C.blue }); T(f, px(pre + D / 2), Y[0] + 5, `${D} bytes, the same in every row`, { weight: 600, fill: C.white, anchor: 'middle' });
    f.rect(px(pre - 16) + 44, Y[1] - 12, 88, 24, { r: 4, fill: coat[1] }); T(f, px(pre - 8), Y[1] + 5, '16 B header', { weight: 500, anchor: 'middle' });
    // 分到四条通道
    const cw = 25, ch = 24, lx = 118, ly = 500, own = b => b < 2 ? 3 : b < 4 ? 2 : b < 20 ? 1 : b < 84 ? 0 : 2;
    f.path(`M${px(0)},${Y[3] + 38} H${px(N)} L${lx + N / lanes * cw},${ly - 8} H${lx} Z`, { fill: C.zone });
    for (let b = 0; b < N; b++) { const x = lx + Math.floor(b / lanes) * cw, y = ly + (b % lanes) * (ch + 5), c = coat[own(b)]; f.rect(x, y, cw - 1.6, ch, { r: 3, fill: c }); f.text(x + (cw - 1.6) / 2, y + 16.6, b, { size: 12.5, anchor: 'middle', fill: inkOn(f._under(x + 9, y + 9)) }); }
    seq(lanes, i => M(f, 24, ly + i * 29 + 17, `lane ${i}`));
    const ex = lx + N / lanes * cw; seq(lanes, i => { const y = ly + i * 29 + ch / 2; [-3.5, 3.5].forEach(d => f.line(ex + 6, y + d, ex + 48, y + d, { tone: 'copper', w: 2.4 })); });
    f.dim(lx, ly + 110, ex, ly + 110, `${N / lanes} bytes a lane, ${ns.toFixed(1)} ns at ${gt} GT/s`, { off: 18 });
    f.stat(770, 556, `${Math.round(D / N * 100)}%`, '', '', { size: 54 }); f.para(890, 520, 206, `of what crosses the wire is your data. The other ${N - D} bytes get it there.`, { size: 15, lh: 22 });
  },
},
{
  name: 'protocol-stack', w: 1120, h: 658,
  aria: 'Two chips cut open on one circuit board, three floors in each; on every floor the two sides talk to each other in speech bubbles, but the only real connection is the {accent} copper that leaves the bottom of one chip and enters the bottom of the other',
  tag: { en: 'Protocol layers · who talks to whom', zh: '协议分层 · 谁在跟谁说话' },
  cap: { en: 'Each layer behaves as if it had a direct line to its twin, and each has its own thing to say. The bubbles are those conversations; the copper is how all of them really travel. The packet beside the path gains a coat on every floor going down and loses it going up.', zh: '每一层都当自己和对面同一层有直通电话，说的事也各不相同。气泡是它们以为的对话，铜线才是所有话真正走的路。路旁的包每下一层多穿一件，上楼时再一件件脱掉。' },
  draw(f) {
    f.title('Three conversations cross the gap, but only one path has copper', 'a PCIe Gen5 ×4 link between two chips, both cut open');
    const LX = 24, RX = 716, CW = 380, fy = i => 104 + i * 122, fh = 116, by = 482, coat = [f.mix('plum', C.plumT, .5), 'plum', f.mix('plum', C.plumD, .62)], px = LX + CW - 34, qx = RX + 34;
    // 电路板
    f.rect(24, 498, 1072, 86, { r: 5, fill: f.shade('pcb', .16) }); f.rect(24, 498, 1072, 7, { r: 3, fill: f.shade('pcb', -.12) }); f.rect(24, 577, 1072, 7, { r: 3, fill: f.shade('pcb', -.12) });
    // 两颗芯片
    const FL = [[['Transaction', 'requester', ['builds header and payload', 'spends credits, never overfills']], ['Transaction', 'completer', ['reads the header', 'hands credits back']]], [['Data link', '', ['adds a number and a checksum', 'keeps a copy until the ACK']], ['Data link', '', ['drops a packet that fails', 'answers ACK or NAK']]], [['Physical', '', ['scrambles, 128b/130b blocks', 'drives the pair, de-emphasis']], ['Physical', '', ['equalizes, recovers the clock', 'finds the blocks, unscrambles']]]];
    [LX, RX].forEach((x, s) => {
      f.rect(x - 0, 94, CW, 376, { r: 10, fill: C.silicon, shadow: true }); balls(f, x + 8, x + CW - 8, by + 1, 18, 9.4);
      FL.forEach((r, i) => { const [a, b, ls] = r[s], tx = s ? x + 104 : x + 26; f.rect(x + 8, fy(i), CW - 16, fh - 4, { r: 5, fill: coat[i] }); f.text(tx, fy(i) + 32, a, { size: 17, weight: 600, fill: C.white }); if (b) f.text(tx + tw(a, 17, 600) + 12, fy(i) + 32, b, { size: 13.5, fill: C.white }); ls.forEach((l, j) => f.text(tx, fy(i) + 60 + j * 22, l, { size: 14, fill: C.white })); });
    });
    // 铜线:四对,从左边芯片底下出,到右边芯片底下进
    [px, qx].forEach((x, s) => f.path(`M${x},${fy(0) + 24} V474`, { tone: C.white, w: 5, cap: 'butt' }));
    const pit = (CW - 16) / 18; seq(4, i => { const e = 8 + pit * (i + .5), a = LX + CW - e, b = RX + e, y = 541 + i * 9.4, r = 12; f.path(`M${r1(a)},494 V${y - r} Q${r1(a)},${y} ${r1(a + r)},${y} H${r1(b - r)} Q${r1(b)},${y} ${r1(b)},${y - r} V494`, { tone: 'blue', w: 4.6 }); [a, b].forEach(x => f.circle(x, by + 1, 9.4, { fill: ball(f) })); });
    f.text(560, 527, 'four lanes, 32 GT/s each', { size: 14.5, weight: 600, anchor: 'middle', fill: C.white });
    // 路上的包
    const pk = (cx, y, lv) => { const w = [13, 17, 21, 25], h = [11, 16, 21, 26]; for (let j = lv; j >= 0; j--) f.rect(cx - w[j], y - h[j], w[j] * 2, h[j] * 2, { r: 3 + j, fill: j ? [0, C.plumT, f.mix('plum', C.white, .3), C.plumD][j] : C.ink, stroke: j === lv ? C.white : undefined, sw: 2 }); };
    [px, qx].forEach(x => seq(3, i => pk(x, fy(i) + 56, i + 1)));
    const ah = (x, y, d) => f.path(`M${x - 9},${y} H${x + 9} L${x},${y + d * 12} Z`, { fill: C.white }); [0, 1].forEach(i => { ah(px, fy(i) + fh - 8, 1); ah(qx, fy(i) + fh + 6, -1); }); 
    f.text(px, fy(0) + 19, 'down', { size: 13, weight: 600, fill: C.white, anchor: 'middle' }); f.text(qx, fy(0) + 19, 'up', { size: 13, weight: 600, fill: C.white, anchor: 'middle' });
    // 每一层以为的对话
    const say = (y, t, right) => { const z = 14, w = tw(t, z, 500) + 26, x = right ? RX - 16 - w : LX + CW + 16, tip = right ? RX - 6 : LX + CW + 6; f.path(right ? `M${x + 10},${y} H${x + w - 10} Q${x + w},${y} ${x + w},${y + 10} V${y + 13} L${tip},${y + 20} L${x + w},${y + 25} Q${x + w},${y + 32} ${x + w - 10},${y + 32} H${x + 10} Q${x},${y + 32} ${x},${y + 22} V${y + 10} Q${x},${y} ${x + 10},${y} Z` : `M${x + 10},${y} H${x + w - 10} Q${x + w},${y} ${x + w},${y + 10} V${y + 22} Q${x + w},${y + 32} ${x + w - 10},${y + 32} H${x + 10} Q${x},${y + 32} ${x},${y + 25} L${tip},${y + 20} L${x},${y + 13} V${y + 10} Q${x},${y} ${x + 10},${y} Z`, { fill: right ? C.zone2 : C.zone, stroke: C.line, w: 1 }); f.text(x + 13, y + 21, t, { size: z, weight: 500 }); };
    [['Read 64 bytes at 0x8000_0000', 'Here they are', 'end to end, through any switch'], ['This is packet 17', '17 arrived intact', 'only as far as the next chip'], ['Four lanes at 32 GT/s?', 'Locked on, go ahead', 'agreed once, when the link starts']].forEach(([a, b, c], i) => { say(fy(i) + 2, a, false); say(fy(i) + 41, b, true); M(f, 560, fy(i) + 94, c, { anchor: 'middle' }); });
    T(f, 24, 614, 'What each layer believes: it is talking to the floor opposite.', { size: 15 }); f.text(24, 638, 'What happens: every word goes down, through the copper, and up again.', { size: 15, weight: 600, fill: C.blue });
  },
},
];
