// 看里面:剖开、拆开、透视、放大,以及同一张底图上只动一处的几种画法。
// 立体的几张都走同一个等距投影(iso),三根轴同一比例,每个实体只用三档平涂的灰。
import { C, TH, tw, linear, log10, inkOn } from '../scripts/figkit.mjs';
import { CO, rd, T, M, rr, circ, ccw, iso } from '../scripts/isokit.mjs';

// ── 共用产品:桌面空气监测仪,172 × 108 × 22 mm ────────────────────────────────
// 正面朝 +y。y 是每件前表面的深度,装配状态见 REAL。传感器在右,电池和主板在左,互不占位。
const REAL = { stand: 0, shell: 18, battery: 8.4, sensors: 18.2, board: 15.6, display: 21.3, frame: 22 };
// 主板 104 × 80 × 1.4,左下角在机身 (6, 22)。每颗:[名字, u, v, 宽, 高, 厚, 灰阶],坐标从板角算,毫米。
const BOARD = [
  ['Power', 10, 58, 28, 15, 2, 'metal'], ['Audio', 48, 60, 9, 9, 0.9, 'silicon'], ['Sensor hub', 72, 60, 8, 8, 0.9, 'silicon'],
  ['Storage', 20, 33, 13, 12, 1, 'silicon'], ['Processor', 45, 31, 17, 17, 1.6, 'silicon'], ['Memory', 74, 31, 13, 17, 1.2, 'silicon'],
  ['Battery', 95, 36, 6, 14, 2, 'metal'], ['USB-C', 12, -1.5, 9.5, 8, 3.2, 'metal'], ['Display', 34, 5, 22, 4.5, 1.2, 'silicon'], ['Wi-Fi', 68, 5, 27, 15, 2, 'metal'],
];
const PASSIVES = [[45, 25], [49, 25], [53, 25], [57, 25], [61, 25], [66, 33], [66, 37], [66, 41], [66, 45], [38, 34], [38, 38], [38, 42], [84, 62], [84, 66], [88, 62], [88, 66], [62, 61], [62, 65]];
const fanFace = (I, u, v, r, y) => {
  I.face('y', circ(u, v, r + 2), y, C.zone2, { stroke: C.rail }); I.face('y', circ(u, v, r), y, C.dark);
  for (let i = 0; i < 7; i++) { const a = i * 360 / 7; I.face('y', [...circ(u, v, r * 0.96, 6, a, a + 31), ...circ(u, v, r * 0.34, 4, a + 16, a + 36).reverse()], y, C.darkmut); }
  I.face('y', circ(u, v, r * 0.33), y, C.line);
};
const PART = {
  stand(I, y) {
    I.prism('y', rr(41, 4, 90, 74, 10), y - 3, y, M.shell);
    I.prism('y', rr(33, 72, 106, 9, 4.5), y - 6, y + 2, M.metal);
  },
  shell(I, y) {
    I.prism('y', rr(0, 0, 172, 108, 12), y - 18, y, M.sage, { cavity: { out: rr(2.4, 2.4, 167.2, 103.2, 9.6), depth: 15.6, tone: M.resin, inside() {
      for (let i = 0; i < 9; i++) I.stroke('y', [[117 + i * 5, 50], [117 + i * 5, 84]], y - 15.6, C.mut, 2.4);
      I.stroke('y', rr(15, 6, 95, 68, 4), y - 15.6, C.rail, 1, { close: true });
      [[10, 10], [162, 10], [10, 98], [162, 98]].forEach(([u, v]) => { I.prism('y', circ(u, v, 4, 20), y - 15.6, y - 2, M.resin); I.face('y', circ(u, v, 1.7, 16), y - 2, C.mut); });
    } } });
  },
  battery(I, y) {
    I.prism('y', rr(24, 72, 12, 4, 0), y - 3.6, y - 1.6, T.steel); I.prism('y', rr(42, 72, 12, 4, 0), y - 3.6, y - 1.6, T.steel);
    I.prism('y', rr(16, 8, 92, 64, 5), y - 5.4, y, T.blue);
    I.stroke('y', rr(21, 13, 82, 54, 3), y, C.white, 0.9, { close: true });
  },
  sensors(I, y) {                                             // 粉尘(带 25 mm 风扇)、二氧化碳、温湿度
    I.prism('y', rr(114, 44, 46, 46, 3), y - 15.2, y, M.teal); fanFace(I, 137, 67, 12.5, y);
    I.prism('y', rr(126, 17, 34, 20, 2), y - 7, y, M.sand); I.face('y', rr(130, 21, 18, 12, 2), y, C.line);
    I.prism('y', rr(114, 26, 8, 8, 1), y - 3, y, T.dark);
  },
  board(I, y) {
    I.prism('y', rr(6, 22, 104, 80, 3), y - 1.4, y, M.pcb);
    [[4, 76], [100, 76], [100, 4], [4, 4]].forEach(([u, v]) => I.face('y', circ(6 + u, 22 + v, 2, 18), y, C.white, { stroke: C.mut }));
    PASSIVES.forEach(([u, v]) => I.prism('y', rr(6 + u, 22 + v, 2.4, 1.5), y, y + 0.7, M.sand));
    BOARD.forEach(([, u, v, w, h, t, tone]) => I.prism('y', rr(6 + u, 22 + v, w, h, 0.8), y, y + t, M[tone] || T[tone]));
  },
  display(I, y) {
    I.prism('y', rr(3.5, 4, 165, 100, 5), y - 1.8, y, M.lcd);
    I.face('y', rr(9, 11, 154, 86, 2), y, C.lcd);
    I.stroke('y', Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [18 + t * 136, 34 + 10 * Math.sin(t * 5.4) + 5 * Math.sin(t * 11 + 1)]; }), y, C.teal, 2.4);
    [[18, 70, 34], [18, 82, 20]].forEach(([u, v, l]) => I.stroke('y', [[u, v], [u + l, v]], y, C.darkmut, 3));
  },
  frame(I, y) { I.prism('y', rr(0, 0, 172, 108, 12), y - 4, y, M.metal, { holes: [rr(9, 11, 154, 86, 4)] }); },
};

// ── 电路符号 ─────────────────────────────────────────────────────────────
/** MOS 管,竖着放:漏极在 (x, y−24),源极在 (x, y+24),栅极引线到 (x−34, y)。返回栅极端点。 */
const mos = (f, x, y, p, o = {}) => {
  const c = { stroke: o.col || C.ink, w: o.w || 1.8 };
  f.path(`M${x},${y - 24} V${y - 13} H${x - 9} M${x},${y + 24} V${y + 13} H${x - 9}`, c); f.path(`M${x - 9},${y - 18} V${y + 18}`, { ...c, w: 2.6 }); f.path(`M${x - 15},${y - 13} V${y + 13}`, { ...c, w: 2 });
  if (p) f.circle(x - 20, y, 3.6, { fill: C.white, stroke: c.stroke, sw: 1.6 });
  f.path(`M${x - (p ? 23.6 : 15)},${y} H${x - 34}`, c); return [x - 34, y];
};
/** 传输管,横着放:两端在 (x∓22, y),栅极朝上到 (x, y−30)。 */
const pass = (f, x, y, col) => { const c = { stroke: col, w: 1.8 }; f.path(`M${x - 22},${y} H${x - 11} V${y - 8} M${x + 22},${y} H${x + 11} V${y - 8}`, { stroke: C.ink, w: 1.8 }); f.path(`M${x - 15},${y - 8} H${x + 15}`, { stroke: C.ink, w: 2.4 }); f.path(`M${x - 11},${y - 14} H${x + 11} M${x},${y - 14} V${y - 30}`, c); };
/** 反相器:输入在 (x, y),dir 为 1 朝右、−1 朝左,总长 L。 */
const inv = (f, x, y, dir = 1, o = {}) => { const s = o.s || 1, a = 30 * s, h = 17 * s, r = 4.2 * s, c = o.col || C.ink; f.poly([[x, y - h], [x + dir * a, y], [x, y + h]], { close: true, stroke: c, fill: o.fill || C.white, w: 1.8 }); f.circle(x + dir * (a + r + 0.6), y, r, { fill: C.white, stroke: c, sw: 1.7 }); return x + dir * (a + 2 * r + 1.2); };
const node = (f, x, y, col = C.ink) => f.circle(x, y, 3.4, { fill: col });

export default [
{
  name: 'exploded-view', w: 1120, h: 720,
  aria: 'Exploded isometric view of a desk air monitor: stand, back shell, battery, sensors, main board, display and front frame sit apart on one axis with equal gaps; the battery is {accent} and is the third part to come off',
  tag: { en: 'Exploded view · what comes off first', zh: '爆炸图 · 先拆哪个' },
  cap: { en: 'Every part slides along one axis and the gaps are equal, so the order is the only thing the picture claims. The numbers follow your hands, not the page: they count what you take off. {Accent} is the part you came for.', zh: '所有零件沿同一根轴拉开，间距相等，图里只说一件事：先后顺序。编号跟着手走，数的是第几个拆下来，不是从上往下排。{强调}色是你要拿的那一件。' },
  draw(f) {
    f.title('Two parts come off, and the battery is out', 'desk air monitor, first engineering build, pulled apart along one axis');
    const k = 1.56, step = 74, ox = 528, oy = 262, I = iso(f, ox, oy, k), names = Object.keys(REAL);
    const Y = n => (names.indexOf(n) - 1) * step, axis = [86, 54];
    f.css(`@media (prefers-reduced-motion:no-preference){.%p-m{animation:%p-m 9s cubic-bezier(.6,0,.2,1) infinite}.%p-ax{animation:%p-ax 9s linear infinite}.%p-in{animation:%p-in 9s linear infinite}@keyframes %p-in{0%,57%{opacity:1}62%,78%{opacity:0}83%,100%{opacity:1}}@keyframes %p-m{0%,46%{transform:translate(0,0)}64%,76%{transform:translate(var(--dx),var(--dy))}94%,100%{transform:translate(0,0)}}@keyframes %p-ax{0%,46%{opacity:1}50%,90%{opacity:0}94%,100%{opacity:1}}}`);
    names.forEach((n, i) => {
      const d = REAL[n] + Y('board') - 60 - Y(n);              // 合拢时往中间收;装进壳里的三件要淡掉,不然会画到壳外面
      f.raw(`<g class="${f.p}-m" style="--dx:${rd(-d * CO * k)}px;--dy:${rd(d * 0.5 * k)}px"><g${['battery', 'sensors', 'board'].includes(n) ? ` class="${f.p}-in"` : ''}>`); PART[n](I, Y(n)); f.raw('</g></g>');
      if (i < names.length - 1) { f.raw(`<g class="${f.p}-ax">`); I.seg([axis[0], Y(n), axis[1]], [axis[0], Y(names[i + 1]), axis[1]], C.rail, 1); f.raw('</g>'); }
    });
    // 合起来的样子:没有它,右边这排只是一串零件
    const S = iso(f, 98, 172, 0.72); PART.shell(S, 18); PART.display(S, 21.6); PART.frame(S, 22);
    f.text(98, 268, '172 × 108 × 22 mm', { size: 13, fill: C.mut, anchor: 'middle' });
    // 引线:每条都从零件右下方出来,走到同一列;行距相等
    const tx = 872, L = [
      ['stand', [131, -1.5, 16], 'Stand', 'slides off its hinge', 1], ['shell', [172, -9, 26], 'Back shell', 'four screws', 2],
      ['battery', [108, -2.7, 13], 'Battery', '5,000 mAh, on a pull tab', 3], ['sensors', [160, -3.5, 21], 'Sensors', 'CO₂, dust, humidity'],
      ['board', [110, -0.7, 34], 'Main board', 'processor, memory, Wi-Fi'], ['display', [168.5, -0.9, 16], 'Display', '7 inch, glued to the frame'], ['frame', [172, -2, 16], 'Front frame', 'aluminium, holds the glass'],
    ];
    L.forEach(([n, [x, y, z], t, s, no], i) => {
      const [ax, ay] = I.P(x, Y(n) + y, z), ty = 290 + i * 62.4, foc = no === 3, dy = Math.abs(ty - ay);
      f.raw(`<g class="${f.p}-ax">`); f.path(`M${rd(ax)},${rd(ay)} L${rd(ax + dy)},${rd(ty)} H${tx}`, { stroke: foc ? C.blue : C.rail, w: foc ? 1.6 : 1 }); f.circle(ax, ay, 3, { fill: foc ? C.blue : C.mut }); f.raw('</g>');
      if (no) f.badge(tx + 12, ty, no, { tone: foc ? 'blue' : 'ink', r: 12 }); else f.circle(tx + 3, ty, 3, { fill: C.rail });
      f.text(tx + 34, ty + 1, t, { size: 16, weight: 600, fill: foc ? C.blue : C.ink }); f.text(tx + 34, ty + 20, s, { size: 13, fill: C.mut });
    });
  },
},

{
  name: 'cross-section', w: 1120, h: 604,
  aria: 'Section through a desk air monitor at true scale, 172 by 22 millimetres, with two core samples below it: the one through the dust sensor is full, the one through the battery holds 5.8 millimetres of air; the dust sensor is {accent}',
  tag: { en: 'Cross-section · what sets the thickness', zh: '剖面图 · 厚度是谁定的' },
  cap: { en: 'The small front view says where the knife went and which way you are looking. Below the section, two spots are stretched out and measured layer by layer; both add up to 22 mm, and only one of them has nothing to give.', zh: '右上角的正视图说明从哪里切、朝哪边看。剖面下面取了两个位置，一层一层量给你看：两边加起来都是 22 毫米，其中一边一点余量都没有。' },
  draw(f) {
    f.title('The dust sensor decides the 22 mm, not the battery', 'desk air monitor, first engineering build, cut across the middle, to scale');
    // 剖切位置
    const pk = 0.84, px = 940, py = 30;
    f.rect(px, py, 172 * pk, 108 * pk, { r: 10, fill: C.white, stroke: C.rail, sw: 1.4 }); f.rect(px + 9 * pk, py + 11 * pk, 154 * pk, 86 * pk, { r: 4, fill: C.zone2 });
    const cy = py + (108 - 64) * pk;
    f.line(px - 16, cy, px + 172 * pk + 12, cy, { tone: 'ink', w: 1.4 });
    f.arrow([[px - 16, cy], [px - 16, cy - 20]], { tone: 'ink' }); f.arrow([[px + 172 * pk + 12, cy], [px + 172 * pk + 12, cy - 20]], { tone: 'ink' });
    f.text(px - 24, cy + 5, 'A', { size: 14, weight: 600, anchor: 'end' });
    // 剖面:u 向右,正面朝上
    const k = 6, x0 = 64, y0 = 178, X = u => x0 + u * k, Y = y => y0 + (22 - y) * k, R = (u, y, w, t, o) => f.rect(X(u), Y(y + t), w * k, t * k, o);
    const plastic = f.hatch({ gap: 5, tone: 'clay', bg: C.clayT });
    f.path(`M${X(0)},${Y(18)} V${Y(5)} A${5 * k},${5 * k} 0 0 0 ${X(5)},${Y(0)} H${X(167)} A${5 * k},${5 * k} 0 0 0 ${X(172)},${Y(5)} V${Y(18)} H${X(169.6)} V${Y(5)} A${2.6 * k},${2.6 * k} 0 0 1 ${X(167)},${Y(2.4)} H${X(5)} A${2.6 * k},${2.6 * k} 0 0 1 ${X(2.4)},${Y(5)} V${Y(18)} Z`, { fill: plastic, stroke: C.mut, w: 1 });
    for (let i = 0; i < 9; i++) { R(116.3 + i * 5, -0.2, 1.5, 2.8, { fill: C.white }); f.path(`M${X(116.3 + i * 5)},${Y(0)} V${Y(2.4)} M${X(117.8 + i * 5)},${Y(0)} V${Y(2.4)}`, { tone: 'mut', w: 1 }); }
    const metal = (s, m) => f.path(`M${X(m(0))},${Y(18)} V${Y(20.6)} A${1.4 * k},${1.4 * k} 0 0 ${s} ${X(m(1.4))},${Y(22)} H${X(m(9))} V${Y(21.3)} H${X(m(3.4))} V${Y(18)} Z`, { fill: C.metal, stroke: C.mut, w: 1 });
    metal(1, u => u); metal(0, u => 172 - u);
    R(3.5, 19.5, 165, 1.8, { fill: C.lcd }); f.line(X(3.5), Y(20.6), X(168.5), Y(20.6), { tone: C.darkmut, w: 0.8 });
    R(6, 14.2, 104, 1.4, { fill: C.pcb });
    BOARD.forEach(([, u, v, w, h, t]) => { if (v < 42 && v + h > 42) R(6 + u, 15.6, w, t, { r: 1, fill: C.silicon }); });
    [38, 66].forEach(u => R(6 + u, 15.6, 2.4, 0.7, { fill: C.mut }));
    R(16, 3, 92, 5.4, { r: 10, fill: C.sand, stroke: f.shade('sand', -.3) }); f.text(X(62), Y(5.7) + 5, 'Battery', { size: 14, weight: 600, anchor: 'middle' });
    // 粉尘传感器:风扇在上,光路在下
    R(114, 3, 46, 15.2, { r: 5, fill: C.blue });
    R(134.6, 11.8, 4.8, 5, { r: 4, fill: C.white }); [125, 128, 131, 140.4, 143.4, 146.4].forEach(u => f.path(`M${X(u)},${Y(12.6)} l${2.4 * k},${-3 * k}`, { stroke: C.white, w: 2.4 }));
    f.text(X(137), Y(7.4) + 5, 'Dust sensor', { size: 16, weight: 600, fill: C.white, anchor: 'middle' });
    // 名字
    [[24, 20.4, 'Display'], [57.5, 16.4, 'Processor'], [92, 14.9, 'Main board']].forEach(([u, y, t]) => { f.path(`M${X(u)},${Y(y)} V${y0 - 16}`, { tone: 'gray', w: 1 }); f.circle(X(u), Y(y), 3, { fill: C.white, stroke: C.mut, sw: 1 }); f.text(X(u), y0 - 23, t, { size: 13.5, weight: 600, anchor: 'middle' }); });
    f.dim(X(0), Y(22), X(0), Y(0), '22', { off: -24 });
    f.text(X(26), Y(0) + 24, 'Back shell, 2.4 mm', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(X(152), Y(0) + 24, 'vent', { size: 13, fill: C.mut, anchor: 'middle' });
    // 两处取芯
    const core = (n, u, y, name, note, segs, foc) => {
      f.path(`M${X(u)},${Y(0) + 6} V${y0 + 132 + 28}`, { stroke: foc ? C.blue : C.ink, w: 1.4 }); f.badge(X(u), y0 + 132 + 40, n, { tone: foc ? 'blue' : 'ink', r: 12 });
      f.badge(36, y, n, { tone: foc ? 'blue' : 'ink', r: 12 }); f.text(58, y + 5, name, { size: 16, weight: 600 }); f.text(1096, y + 5, note, { size: 14, fill: C.mut, anchor: 'end' });
      const z = linear(0, 22, 24, 1096); let a = 0;
      segs.forEach(([t, v, c]) => {
        const xa = z(a), w = z(a + v) - xa - 2, air = c === 'air', fg = c === C.ink || c === C.blue || c === C.mut ? C.white : C.ink;
        f.rect(xa + (air ? 0.5 : 0), y + 22.5, w - (air ? 1 : 0), 58, { r: 6, fill: air ? C.white : c, stroke: air ? C.line : undefined });
        const cx = xa + w / 2; if (t) f.text(cx, y + 46, t, { size: 13.5, weight: 600, fill: fg, anchor: 'middle' });
        f.text(cx, y + (t ? 66 : 56), v.toFixed(1), { size: 13, fill: fg, anchor: 'middle' }); a += v;
      });
      if (Math.abs(a - 22) > 1e-9) throw new Error('叠层加起来不是 22:' + a);
    };
    core(1, 104, 390, 'Through the battery', 'without the dust sensor, 16.2 mm would do', [['', 0.7, 'air'], ['Display', 1.8, C.mist], ['', 1.9, 'air'], ['Main board', 3.4, C.pcb], ['Air', 5.8, 'air'], ['Battery', 5.4, C.sand], ['', 0.6, 'air'], ['Back shell', 2.4, C.clay]]);
    core(2, 137, 498, 'Through the dust sensor', 'nothing left to give', [['', 0.7, 'air'], ['Display', 1.8, C.mist], ['', 1.3, 'air'], ['Dust sensor', 15.2, C.blue], ['', 0.6, 'air'], ['Back shell', 2.4, C.clay]], true);
  },
},

{
  name: 'panel-stack', w: 1120, h: 640,
  aria: 'A display module pulled apart into twelve layers floating above one another; one layer near the middle is {accent} and is enlarged on the right, where the same strips of conductor serve the display and then the touch sensor in turn',
  tag: { en: 'Panel stack · one layer with two jobs', zh: '屏的叠层 · 有一层干两份活' },
  cap: { en: 'Twelve layers, each in the colour of what it is made of, in the order light and fingers meet them. The two lines carry one layer into the enlargement: the same strips hold the display’s common voltage, then send the touch signal, over and over inside every frame. Stall the display and the touch turn never comes.', zh: '十二层，各用材料本来的颜色，按光和手指碰到的先后排。两条线把其中一层带到右边放大：同一排导体，一会儿给显示当公共电极，一会儿给触摸发信号，每一帧里来回换。显示一卡住，就轮不到触摸了。' },
  draw(f) {
    const L = [['Metal frame', '', M.metal], ['Reflector', '', M.glass], ['Light guide', '0.40 mm', M.sand], ['Diffuser', '', M.shell], ['Air gap', 'left open on purpose', null], ['Lower polariser', '', M.plum], ['TFT glass', 'transistors and the shared strips', T.blue], ['Liquid crystal', '3.5 µm', M.mist], ['Colour filter glass', '0.20 mm', M.resin], ['Upper polariser', '', M.plum], ['Optical adhesive', '150 µm', M.teal], ['Cover glass', '0.55 mm', M.glass]];
    f.title('One layer does two jobs, so when the display stalls, touch goes with it', 'layers of a small in-cell touch panel, pulled apart; spacing and thickness are not to scale');
    const W = 176, D = 104, k = 1.12, dz = 32, ox = 452, oy = 478, I = iso(f, ox, oy, k), P = L.length;
    // 拆开的轴
    [[0, D], [W, 0]].forEach(([x, y]) => { const a = I.P(x, y, 0), b = I.P(x, y, dz * (P - 1)); f.line(...a, ...b, { tone: 'rail', w: 1, dash: '2 5' }); });
    let tft;
    L.forEach(([n, note, tone], i) => {
      const z = i * dz, hot = n === 'TFT glass';
      if (tone) {
        I.box(0, 0, z, W, D, n === 'Metal frame' ? 7 : 3.2, tone, 5);
        const zt = z + (n === 'Metal frame' ? 7 : 3.2);
        if (n === 'Colour filter glass') { const c = [C.rose, C.sage, C.mist]; for (let j = 0; j < 27; j++) I.face('z', rr(8 + j * 5.95, 8, 5, D - 16), zt, c[j % 3]); }
        if (n === 'Light guide') for (let j = 0; j < 9; j++) for (let q = 0; q < 5; q++) I.face('z', circ(16 + j * 18, 14 + q * 19, 1.4 + j * .28, 14), zt, C.white);
        if (n === 'Lower polariser' || n === 'Upper polariser') for (let j = 1; j < 22; j++) I.stroke('z', n[0] === 'L' ? [[j * 8, 6], [j * 8, D - 6]] : [[6, j * 4.7], [W - 6, j * 4.7]], zt, f.shade('plum', -.18), .8);
        if (hot) for (let j = 0; j < 10; j++) I.face('z', rr(9 + j * 16.1, 8, 13, D - 16, 1), zt, C.white, { op: .34 });
        if (n === 'Cover glass') I.face('z', [[34, 8], [66, 8], [40, D - 8], [8, D - 8]], zt, C.white, { op: .55 });
      } else { const a = I.P(0, D, z + 3), b = I.P(W, D, z + 3); f.path(`M${a.join(',')} L${b.join(',')}`, { tone: 'rail', w: 1.2, dash: '4 4' }); }
      // 名字在左边,引线接到左前角
      const [px, py] = I.P(0, D, z + 1.6), ly = 604 - i * 41.5; f.path(`M${px - 4},${py} L${px - 40},${ly} H214`, { tone: hot ? 'blue' : 'gray', w: hot ? 1.8 : 1 });
      f.text(204, ly + (note ? -1 : 5), n, { size: 14.5, weight: 600, anchor: 'end', fill: hot ? C.blue : C.ink }); if (note) f.text(204, ly + 16, note, { size: 12.5, fill: C.mut, anchor: 'end' });
      if (hot) tft = [I.P(W, 0, z + 3), I.P(W, D, z + 1)];
    });
    // 放大:同一排导体
    const x = 742, y = 118, w = 354, h = 228; f.path(`M${tft[0][0] + 3},${tft[0][1]} L${x},${y + 14} M${tft[1][0] + 3},${tft[1][1]} L${x},${y + h - 14}`, { tone: 'blue', w: 1.3 });
    f.rect(x, y, w, h, { r: 16, fill: C.zone, stroke: C.blue, sw: 1.8 }); f.text(x + 20, y + 32, 'That layer, enlarged', { size: 15, weight: 600 });
    for (let j = 0; j < 6; j++) { const sx = x + 22 + j * 53; f.rect(sx, y + 56, 45, 40, { r: 4, fill: C.blue }); for (let q = 0; q < 3; q++) { const tx = sx + 3 + q * 14.5; f.rect(tx, y + 128, 11, 20, { r: 2, fill: [C.rose, C.sage, C.mist][q] }); f.path(`M${tx + 5.5},${y + 128} v-10`, { tone: 'mut', w: 1.2 }); } }
    f.rect(x + 20, y + 102, w - 40, 12, { r: 2, fill: C.white, stroke: C.line }); f.rect(x + 20, y + 154, w - 40, 16, { r: 3, fill: f.shade('glass', -.06) });
    f.text(x + 20, y + 192, 'one row of conductor strips', { size: 13.5, weight: 600, fill: C.blue }); f.text(x + 20, y + 211, 'over the pixel transistors, on the same glass', { size: 13, fill: C.mut });
    // 一帧里怎么轮流
    const fy = 412, N = 6, frame = 16.7, tw1 = w / N, share = .72; f.text(x, fy - 14, 'Inside one frame, 16.7 ms', { size: 15, weight: 600 });
    for (let j = 0; j < N; j++) { const a = x + j * tw1; f.rect(a, fy, tw1 * share - 1.5, 40, { r: 4, fill: C.sand }); f.rect(a + tw1 * share, fy, tw1 * (1 - share) - 1.5, 40, { r: 4, fill: C.teal }); }
    f.legend(x, fy + 64, [['box:sand', 'holds the display’s voltage'], ['box:teal', 'sends for touch']]);
    // 显示卡住
    const gy = 528; f.text(x, gy - 14, 'If the display side stalls', { size: 15, weight: 600 }); f.rect(x, gy, tw1 * share - 1.5, 40, { r: 4, fill: C.sand }); f.rect(x + tw1 * share, gy, tw1 * (1 - share) - 1.5, 40, { r: 4, fill: C.teal }); f.rect(x + tw1, gy, w - tw1 - 1.5, 40, { r: 4, fill: f.hatch({ gap: 8, tone: 'sand', bg: C.sandT }), stroke: C.sand });
    f.pill(x + tw1 + (w - tw1) / 2, gy + 20, 'no turn for touch', { tone: 'blue', weight: 600, size: 13.5, h: 27 });
    f.para(x, gy + 66, w, 'The touch chip itself is healthy, so its registers read back as normal. The number of turns shown is an example.', { size: 13, fill: C.mut, lh: 19 });
  },
},
{
  name: 'see-inside', w: 1120, h: 484,
  aria: 'The same 40 millimetre power adapter shown three ways at one scale: cut open, see-through and pulled apart; the transformer is {accent} in all three so the drawings can be compared',
  tag: { en: 'See inside · three drawings, three questions', zh: '看里面 · 三种画法，各答一个问题' },
  cap: { en: 'One object, one scale, one {accent} part to hold on to. Above each drawing is the question it answers and what it hides in return. If a figure needs two of these answers, draw two figures.', zh: '同一个东西、同一个比例，{强调}色的变压器帮你在三张之间对上号。每张上面写它回答什么、代价是什么。想同时回答两个问题，就画两张。' },
  draw(f) {
    f.title('Cut it, see through it, or pull it apart: the question decides', 'one 15 W power adapter, 40 mm cube, three drawings at one scale');
    const k = 3.1, S = 40, w = 2;
    // 里面的东西,坐标以立方体左后下角为原点
    const guts = (I, dy = 0, cut) => {
      const Yy = v => v + dy;
      I.box(3, Yy(3), 6, 34, 34, 1.4, M.pcb);
      I.box(5, Yy(6), 7.4, 15, 15, 4, T.blue); I.box(6.5, Yy(7.5), 11.4, 12, 12, 11, T.blue);
      for (let i = 0; i < 6; i++) { I.stroke('y', [[6.5, 13 + i * 1.7], [18.5, 13 + i * 1.7]], Yy(19.5), C.white, 0.8); I.stroke('x', [[Yy(7.5), 13 + i * 1.7], [Yy(19.5), 13 + i * 1.7]], 18.5, C.white, 0.8); }
      I.box(5, Yy(6), 22.4, 15, 15, 4, T.blue);
      const can = (x, y, r, z0, h) => { I.prism('z', circ(x, Yy(y), r, 40), z0, z0 + h, M.mist); I.face('z', circ(x, Yy(y), r * 0.72, 32), z0 + h, C.zone2); };
      if (!cut) { can(29, 11, 6, 7.4, 24); I.box(23, Yy(20), 7.4, 11, 5, 9, M.metal); }
      can(9, 30, 3.6, 7.4, 13);
      if (!cut) { can(31.5, 31, 3.6, 7.4, 13); I.box(15.5, Yy(29), 7.4, 9, 8, 3.4, M.copper, 0.6); }
    };
    const port = (I, y) => { I.face('y', rr(14.5, 7, 11, 4.4, 2.2), y, C.zone2, { stroke: C.rail }); I.face('y', rr(15.7, 8.1, 8.6, 2.2, 1.1), y, C.ink); };
    const oy = 218;                                             // 三个立方体顶角的 y
    // 一、切开:x = 20 处一刀,拿走右边一半
    { const I = iso(f, 150, oy + 124, k), c = 20;
      // 拿走的那一半:不在了,所以是虚线
      f.path(['M', [c, 0, S], 'L', [S, 0, S], 'L', [S, 0, 0], 'L', [S, S, 0], 'L', [c, S, 0]].map(q => typeof q === 'string' ? q : I.P(...q).map(rd).join(',')).join(' '), { tone: 'gray', w: 1.1, dash: '4 4' });
      const half = rr(0, 0, S, S, 5).filter(([x]) => x < c); half.push([c, S], [c, 0]);
      const o = ccw(half.sort((a, b) => Math.atan2(a[1] - 20, a[0] - 10) - Math.atan2(b[1] - 20, b[0] - 10)));
      I.prism('z', o, 0, S, M.shell);
      I.face('y', [[14.5, 9.2], [15.2, 10.8], [16.7, 11.4], [c, 11.4], [c, 7], [16.7, 7], [15.2, 7.6]], S, C.zone2, { stroke: C.rail }); I.face('y', [[15.7, 9.2], [16.8, 10.3], [c, 10.3], [c, 8.1], [16.8, 8.1]], S, C.ink);
      const cutTone = { ...M.shell, x: f.hatch({ gap: 4.5, tone: 'mut', key: 'cut', bg: C.shell }), s: C.mut };
      I.prism('x', rr(0, 0, S, S), c - 0.01, c, cutTone, { cavity: { out: rr(w, w + 1, S - 2 * w, S - 2 * w - 1), depth: c - w, tone: T.soft, inside() { guts(I, 0, true); } } });
      // 刀口上的件
      I.face('x', rr(3, 6, 34, 1.4), c, C.ink);
      I.face('x', rr(6, 7.4, 15, 19), c, C.blue); I.face('x', rr(7.6, 11.4, 2.8, 11), c, C.tint); I.face('x', rr(16.6, 11.4, 2.8, 11), c, C.tint);
      I.face('x', rr(29, 7.4, 9.5, 3.4), c, C.mut); }
    // 二、透视:壳只剩轮廓
    { const I = iso(f, 462, oy + 124, k), o = rr(0, 0, S, S, 5);
      I.prism('z', o, 0, 3, M.shell); guts(I);
      f.raw(`<g opacity="0.62">`); port(I, S); f.raw('</g>');
      f.raw('<g opacity="0.3">'); I.prism('z', o, 0, S, { ...T.light, s: null }); f.raw('</g>');
      const L = (a, b) => I.seg(a, b, C.mut, 1.1), q = 1.5;
      I.stroke('z', o, S, C.mut, 1.1, { close: true }); I.stroke('z', o.filter(([x, y]) => x + y > S - 0.01), 0, C.mut, 1.1);
      [[q, S - q], [S - q, q]].forEach(([x, y]) => L([x, y, 0], [x, y, S])); I.seg([S - q, S - q, 0], [S - q, S - q, S], C.rail, 1); }
    // 三、拆开:沿 y 轴拉
    { const I = iso(f, 850, oy + 80, k), g = 15;
      I.prism('y', rr(0, 0, S, S, 5), -37 - g, -g, M.shell, { cavity: { out: rr(w, w, S - 2 * w, S - 2 * w, 3.4), depth: 35, tone: M.shell } });
      I.seg([20, -g, 20], [20, 2, 20], C.rail, 1); guts(I, 0); I.seg([20, 37, 18], [20, 37 + g, 18], C.rail, 1);
      I.prism('y', rr(0, 0, S, S, 5), 37 + g, 40 + g, M.shell); port(I, 40 + g); }
    // 每张下面:问题、答案、代价
    [[24, 'Cut it', 'What touches what, and how thick?', 'You see one plane and nothing beside it.'], [336, 'See through it', 'How many parts, and where do they sit?', 'Where parts overlap, two read as one.'], [648, 'Pull it apart', 'In what order does it go together?', 'The real gaps are gone.']].forEach(([x, t, q, p]) => {
      f.text(x, 122, t, { size: 19, weight: 600 }); f.text(x, 148, q, { size: 14 }); f.text(x, 170, p, { size: 13.5, fill: C.mut });
    });
  },
},
{
  name: 'isometric-stack', w: 1120, h: 584,
  aria: 'A main board drawn from the front, where the memory chip is hidden behind the Wi-Fi shield, and in true isometric projection, where the memory is visible in {accent} behind the shield; 104 by 80 millimetres',
  tag: { en: 'Isometric · layout and height in one drawing', zh: '等距轴测 · 摆在哪、多高，一张说完' },
  cap: { en: 'Isometric earns its place only when where things sit and how tall they are both matter. All three axes share one scale, so any edge can be measured; labels stay upright. {Accent} is the chip the front view cannot show.', zh: '只有“摆在哪”和“多高”都要说的时候，才值得画等距图。三根轴用同一个比例，哪条边都能量；字一律正着写。{强调}色是正视图里看不到的那一颗。' },
  draw(f) {
    f.title('From the front, the memory is not there', 'main board of the first engineering build, two views');
    const I = iso(f, 690, 100, 4.2), W = 104, D = 80, tb = 1.4, y = v => D - v;
    I.box(0, 0, 0, W, D, tb, M.pcb, 3);
    [[4, 4], [100, 4], [100, 76], [4, 76]].forEach(([a, b]) => { I.face('z', circ(a, b, 2.6, 28), tb, C.white, { stroke: C.rail }); I.face('z', circ(a, b, 1.6, 24), tb, C.line); });
    // 走线:处理器到存储、内存
    for (let i = 0; i < 6; i++) { const v = 33 + i * 2.4; I.stroke('z', [[62, y(v)], [74, y(v)]], tb, C.white, 1.3); if (i < 5) I.stroke('z', [[33, y(v + 1)], [45, y(v + 1)]], tb, C.white, 1.3); }
    PASSIVES.forEach(([u, v]) => { if (u !== 66 && u !== 38) I.box(u, y(v + 1.5), tb, 2.4, 1.5, 0.8, M.sand); });
    [...BOARD].sort((a, b) => (a[1] - a[2]) - (b[1] - b[2])).forEach(([n, u, v, w, h, t, tone]) => {
      const mem = n === 'Memory'; I.box(u, y(v + h), tb, w, h, t, mem ? T.blue : M[tone] || T[tone], 0.8);
      const [cx, cy] = I.P(u + w / 2, y(v + h / 2), tb + t), on = { Processor: C.white, Memory: inkOn(C.blue), Storage: C.white, 'Wi-Fi': C.ink, Power: C.ink }[n];
      if (on) f.text(cx, cy + 4.8, n, { size: 13.5, weight: 600, fill: on, anchor: 'middle' });
    });
    // 尺寸:沿轴画,字正着放在药丸里
    const dim = (a, b, off, label) => {
      const m = f.marker('mut'), A = I.P(...a), B = I.P(...b), O = [I.P(...off)[0] - I.P(0, 0, 0)[0], I.P(...off)[1] - I.P(0, 0, 0)[1]], p = (q, t) => [q[0] + O[0] * t, q[1] + O[1] * t];
      [A, B].forEach(q => { const s = p(q, 0.25), e = p(q, 1.15); f.line(s[0], s[1], e[0], e[1], { tone: 'mut', w: 0.8 }); });
      const s = p(A, 1), e = p(B, 1); f.raw(`<path d="M${rd(s[0])},${rd(s[1])} L${rd(e[0])},${rd(e[1])}" stroke="${C.mut}" stroke-width="1" fill="none" marker-start="url(#${m})" marker-end="url(#${m})"/>`);
      f.pill((s[0] + e[0]) / 2, (s[1] + e[1]) / 2, label, { tone: 'line', size: 13, h: 26 });
    };
    dim([0, D, 0], [W, D, 0], [0, 10, 0], '104 mm'); dim([W, 0, 0], [W, D, 0], [10, 0, 0], '80 mm');
    // 正视图,同一块板:只有宽和高。高度放大四倍,不然只有几个像素
    const k = 2.95, x0 = 24, b = 284, X = u => x0 + u * k, H = t => t * k * 4;
    f.text(24, 144, 'Front view', { size: 17, weight: 600 }); f.text(24, 166, 'heights in mm, drawn four times larger', { size: 13.5, fill: C.mut });
    f.rect(X(0), b, W * k, H(tb), { r: 2, fill: C.pcb });
    [...BOARD].sort((p, q) => q[2] - p[2]).forEach(([n, u, , w, , t, tone]) => { if (n !== 'Memory') f.rect(X(u), b - H(t), w * k, H(t), { r: 2, fill: { metal: C.metal, silicon: C.silicon }[tone], stroke: C.white, sw: 1 }); });
    [['USB-C', '3.2'], ['Processor', '1.6'], ['Wi-Fi', '2.0']].forEach(([n, l]) => { const q = BOARD.find(e => e[0] === n); f.text(X(q[1] + q[3] / 2), b - H(q[5]) - 8, l, { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    f.rect(X(74), b - H(1.2), 13 * k, H(1.2) - 1, { fill: 'none', stroke: C.blue, sw: 1.6, dash: '3 3' });
    f.path(`M${X(80.5)},${b + 4} V${b + 40}`, { tone: 'blue', w: 1.5 });
    f.text(X(104), b + 58, 'the memory, behind the Wi-Fi shield', { size: 14, weight: 600, fill: C.blue, anchor: 'end' });
    f.para(24, 392, 280, 'It gives every height. It cannot say which part stands in front of which.', { size: 14.5, fill: C.mut, lh: 22 });
    const q = [452, 520]; f.arrow([[q[0], q[1]], [q[0] + 52, q[1] - 30]], { tone: 'ink', r: 0 }); f.text(q[0] - 10, q[1] + 12, 'the front view looks this way', { size: 13.5, weight: 500, anchor: 'end' });
  },
},

{
  name: 'scale-ladder', w: 1120, h: 560,
  aria: 'Four square views, each ten times closer than the last: the whole monitor at 200 millimetres, the microphone on its board at 20, the microphone die at 2, and the holes in its back plate at 0.2; {accent} boxes mark what opens next, a log ruler runs underneath',
  tag: { en: 'Scale ladder · ten times closer each step', zh: '放大链 · 每一步近十倍' },
  cap: { en: 'The {accent} box in one view is the whole of the next, and the two lines carry it across; one line would read as an arrow. The boxes are exactly a tenth as wide, so the ruler below has equal steps, with everyday things on it to hold on to.', zh: '前一格里的{强调}框就是后一格的全部，两条线把它带过去，只画一条会被看成箭头。{强调}框正好是格子宽度的十分之一，所以下面的尺子每步一样长，尺上放了几样日常的东西当参照。' },
  draw(f) {
    f.title('Three steps down, the microphone is a sheet of 8 µm holes', 'every view is ten times closer than the one before, drawn to scale');
    const S = 244, gap = 32, y0 = 104, X = i => 24 + i * (S + gap), pick = S / 10;
    const at = [[210, 58], [186, 112], [166, 122]];                                        // 每格里蓝框的中心
    const cell = (i, fn) => { const id = f.def('c' + i, id => `<clipPath id="${id}"><rect x="${X(i)}" y="${y0}" width="${S}" height="${S}" rx="26"/></clipPath>`); f.rect(X(i), y0, S, S, { r: 26, fill: C.zone }); f.raw(`<g clip-path="url(#${id})">`); fn(X(i), y0); f.raw('</g>'); };
    // 200 mm:整机
    cell(0, (x, y) => { const k = S / 200, w = 172 * k, h = 108 * k, a = x + at[0][0] - 158 * k, b = y + at[0][1] - 5.5 * k;
      f.path(`M${a + 50},${b + h - 4} l-16,34 M${a + w - 50},${b + h - 4} l16,34`, { tone: 'gray', w: 6 });
      f.rect(a, b, w, h, { r: 14, fill: C.shell, stroke: C.rail, sw: 1.2 }); f.rect(a + 9 * k, b + 11 * k, w - 18 * k, h - 22 * k, { r: 5, fill: C.ink });
      f.text(a + 26, b + 62, '612', { size: 34, weight: 600, fill: C.darktext }); f.text(a + 88, b + 62, 'ppm', { size: 13, fill: C.darkmut });
      f.path(f.smooth([[a + 26, b + 94], [a + 60, b + 88], [a + 96, b + 92], [a + 130, b + 78], [a + 182, b + 84]]), { stroke: C.darktext, w: 1.8 });
      f.circle(x + at[0][0], y + at[0][1], 1.6, { fill: C.ink }); });
    // 20 mm:板角上的麦克风
    cell(1, (x, y) => { const k = S / 20, mx = x + at[1][0], my = y + at[1][1], q = (u, v, w, h, o) => f.rect(mx + u * k, my + v * k, w * k, h * k, o);
      f.path(`M${x},${y + 26} H${x + S - 34} a20,20 0 0 1 20,20 V${y + S} H${x} Z`, { fill: C.pcb });
      f.circle(x + 160, y + 200, 1.7 * k, { fill: C.white, stroke: C.rail, sw: 5 });
      for (let i = 0; i < 5; i++) f.path(`M${mx - 1.75 * k},${my - 12 + i * 6} H${mx - 5.4 * k + i * 6} V${my + 10 - i * 14} H${mx - 7.4 * k}`, { stroke: C.white, w: 2 });
      q(-13.4, -3.6, 6, 6, { r: 3, fill: C.silicon }); f.circle(mx - 13.4 * k + 9, my - 3.6 * k + 9, 2.4, { fill: C.mut });
      [[-6.6, 4.4], [-4.6, 4.4], [-2.6, 4.4], [-13, 4.4], [-11, 4.4], [-13, -6.4], [-11, -6.4], [-13, 6.4], [-11, 6.4]].forEach(([u, v]) => { q(u, v, 1.05, 0.55, { r: 1, fill: C.zone }); q(u, v, 0.28, 0.55, { r: 1, fill: C.mut }); q(u + 0.77, v, 0.28, 0.55, { r: 1, fill: C.mut }); });
      q(-1.75, -1.33, 3.5, 2.65, { r: 4, fill: C.white, stroke: C.mut, sw: 1 }); });
    // 2 mm:开盖后的两颗芯片
    cell(2, (x, y) => { const k = S / 2, mx = x + at[2][0], my = y + at[2][1];
      f.rect(x, y, S, S, { fill: C.pcb });
      const ax = x + 16, ay = my - 0.5 * k; f.rect(ax, ay, 0.62 * k, 1.0 * k, { r: 3, fill: C.silicon }); [[0.1, 0.1, 0.24, 0.3], [0.1, 0.48, 0.18, 0.42], [0.33, 0.55, 0.12, 0.34]].forEach(([u, v, w, h]) => f.rect(ax + u * k, ay + v * k, w * k, h * k, { r: 1.5, fill: C.darkbar, stroke: '#636366', sw: 0.8 }));
      f.rect(mx - 0.5 * k, my - 0.5 * k, k, k, { r: 3, fill: C.white, stroke: C.mut, sw: 1 });
      [0.14, 0.38, 0.62, 0.86].forEach(v => { const by = ay + v * k; f.rect(ax + 0.5 * k, by - 5, 10, 10, { r: 1.5, fill: C.gold }); if (v < 0.2 || v > 0.8 ) { f.rect(mx - 0.47 * k, by - 5, 10, 10, { r: 1.5, fill: C.gold }); f.path(`M${ax + 0.54 * k},${by} Q${(ax + 0.54 * k + mx - 0.43 * k) / 2},${by - 16} ${mx - 0.43 * k},${by}`, { tone: 'gold', w: 2 }); } });
      f.circle(mx, my, 0.35 * k, { fill: C.zone2, stroke: C.mut, sw: 1.2 }); f.circle(mx, my, 0.3 * k, { fill: C.zone, stroke: C.rail, sw: 0.8 }); });
    // 0.2 mm:背板上的孔,8 µm 孔、14 µm 间距,错排
    cell(3, (x, y) => { const k = S / 200, p = 14 * k, r = 4 * k; let d = '';
      for (let j = 0; j * p * CO < S + p; j++) for (let i = 0; i * p < S + p; i++) { const cx = x + 8 + i * p + (j % 2 ? p / 2 : 0), cy = y + 8 + j * p * CO; if (cx - r > x + S || cy - r > y + S) continue; d += `M${rd(cx - r)},${rd(cy)}a${rd(r)},${rd(r)} 0 1 0 ${rd(2 * r)},0a${rd(r)},${rd(r)} 0 1 0 ${rd(-2 * r)},0`; }
      f.raw(`<path d="${d}" fill="${C.ink}"/>`); });
    // 蓝框和两条线
    at.forEach(([cx, cy], i) => { const x = X(i) + cx, y = y0 + cy, h = pick / 2, nx = X(i + 1);
      f.path(`M${x + h},${y - h} L${nx + 4},${y0 + 14} M${x + h},${y + h} L${nx + 4},${y0 + S - 14}`, { tone: 'blue', w: 1.3 });
      f.rect(x - h, y - h, pick, pick, { r: 4, fill: 'none', stroke: C.blue, sw: 2.2 }); });
    [['200 mm', 'the monitor on a desk'], ['20 mm', 'the microphone on its board'], ['2 mm', 'its two chips, lid off'], ['0.2 mm', 'holes in the back plate']].forEach(([a, b], i) => { f.text(X(i) + 4, y0 + S + 34, a, { size: 22, weight: 600 }); f.text(X(i) + 4, y0 + S + 57, b, { size: 14, fill: C.mut }); });
    // 对数尺:一格 = 一步 = 十倍,刻度正对每一格的中线
    const L = v => X(0) + S / 2 + (S + gap) * Math.log10(200 / v), y = 470;
    f.line(24, y, 1096, y, { tone: 'gray', w: 1.4 });
    for (let e = -2; e <= 3; e++) for (let m = 1; m < 10; m++) { const x = L(m * 10 ** e); if (x > 24 && x < 1096) f.line(x, y, x, y - (m === 1 ? 11 : 6), { tone: 'gray', w: 1 }); }
    [200, 20, 2, 0.2].forEach((v, i) => { f.circle(L(v), y, 6, { fill: C.blue }); if (i) f.text((L(v) + L(v * 10)) / 2, y - 22, '× 10', { size: 13.5, weight: 600, anchor: 'middle' }); });
    [[410, 'keyboard'], [85.6, 'bank card'], [24, 'coin', 24], [6, 'grain of rice'], [0.76, 'card thickness'], [0.08, 'hair']].forEach(([v, t, dx]) => { f.circle(L(v), y, 3.4, { fill: C.ink }); f.text(L(v) + (t === 'keyboard' ? -4 : 0) - (dx ? 16 : 0), y + 26, t, { size: 13, fill: C.mut, anchor: 'middle' }); });
    f.foot('One step on the ruler is always ten times. Sizes are typical for a silicon microphone, not one part number.', { y: 536 });
  },
},

{
  name: 'process-steps', w: 1120, h: 660,
  aria: 'One piece of circuit board drawn six times in the same cut-away: bare core, drilled, plated, etched, built up, finished; only what each step adds is {accent}, and the second row holds the steps that cannot be undone',
  tag: { en: 'Process steps · one part, six states', zh: '工序图 · 同一个零件画六次' },
  cap: { en: 'The piece never moves; only the {accent} changes, so you see each step instead of comparing two pictures. The rows carry the schedule question: a mistake in the first row costs one sheet, a mistake in the second costs everything built so far.', zh: '六格里的板子位置和大小都没动过，变的只有{强调}色，每一步干了什么直接看到，不用两张对着找。上下两行回答排期最关心的事：上排出错只废一张板材，下排出错，前面做的全部报废。' },
  draw(f) {
    f.title('From step 4 on, a mistake costs the whole board', 'one plated hole through a circuit board, cut in half, thickness exaggerated');
    // 一块切开的板:x 宽 W,y 深 D,切面在 y = D;孔心在切面上
    const W = 78, D = 46, cx = 32, r = 7.5, tc = 3, tk = 13, k = 2.32;
    const NEW = T.blue, CU = M.copper, CORE = M.resin, PRE = M.sand; f.use(...[CU, CORE, PRE].flatMap(t => Object.values(t)));
    const notch = (R, x0 = 0, x1 = W) => [[x1, 0], [x1, D], ...(R ? circ(cx, D, R, 18, 0, -180) : []), [x0, D], [x0, 0]];
    const NEWDIE = { z: C.tint, y: C.tint, x: C.tint, s: C.blue, dim: { z: 0, y: 0.03, x: 0.09 } };
    // 一层板:先画孔壁,再画切面、右面、顶面
    const slab = (I, z0, z1, t, R, wall) => {
      if (R) [[180, 225, 'x'], [225, 292, 'y']].forEach(([a, b, ax]) => {
        const w = wall || t, q = Array.from({ length: 9 }, (_, i) => { const e = (a + (b - a) * i / 8) * Math.PI / 180; return [cx + R * Math.cos(e), D + R * Math.sin(e)]; });
        const d = 'M' + [...q.map(p => I.P(...p, z0)), ...q.reverse().map(p => I.P(...p, z1 + 0.05))].map(p => p.map(rd).join(',')).join(' L') + ' Z';
        f.raw(`<path d="${d}" fill="${w[ax]}"/>`); if (w.dim?.[ax]) f.raw(`<path d="${d}" fill="#000000" opacity="${w.dim[ax]}"/>`);
      });
      const pieces = R ? [[0, cx - R], [cx + R, W]] : [[0, W]];
      pieces.forEach(([a, b]) => I.face('y', rr(a, z0, b - a, z1 - z0), D, t.y, { stroke: t.s }));
      pieces.forEach(([a, b]) => { if (t.dim?.y) I.face('y', rr(a, z0, b - a, z1 - z0), D, '#000000', { op: t.dim.y }); });
      I.face('x', rr(0, z0, D, z1 - z0), W, t.x, { stroke: t.s }); if (t.dim?.x) I.face('x', rr(0, z0, D, z1 - z0), W, '#000000', { op: t.dim.x });
      I.face('z', notch(R), z1, t.z, { stroke: t.s });
    };
    const ring = (I, t) => {                                                         // 孔壁上的铜:切面两条、顶上半圈
      const a = 1.8, top = 2 * tc + tk; [[cx - r, a], [cx + r - a, a]].forEach(([u, w]) => { I.face('y', rr(u, 0, w, top), D, t.y); if (t.dim?.y) I.face('y', rr(u, 0, w, top), D, '#000000', { op: t.dim.y }); });
      I.face('z', [...circ(cx, D, r, 18, 0, -180), ...circ(cx, D, r - a, 18, -180, 0)], top, t.z);
    };
    const H = [0, tc, tc + tk, 2 * tc + tk], top = H[3];
    const board = (I, s) => {
      const R = s >= 2 ? r : 0, plated = s >= 3, Ri = plated ? r - 1.8 : R, wall = s === 3 ? NEW : plated ? CU : null;
      slab(I, H[0], H[1], CU, R, wall); slab(I, H[1], H[2], CORE, R, wall);
      if (s < 4) slab(I, H[2], H[3], CU, R, wall);
      if (s === 2) { I.stroke('z', circ(cx, D, r, 24, 0, -180), top, C.blue, 2.4, { cap: 'butt' }); I.stroke('y', [[cx - r, top], [cx - r, 0]], D, C.blue, 2.4); I.stroke('y', [[cx + r, top], [cx + r, 0]], D, C.blue, 2.4); }
      if (s >= 3) ring(I, s === 3 ? NEW : CU);
      return Ri;
    };
    const traces = (I) => {                                                          // 刻完剩下的铜:孔环加两条线
      const pad = 12.5, z = H[2];
      I.box(0, 6, z, W, 6, tc, CU);
      const e = v => -Math.asin((D - v) / pad) * 180 / Math.PI, v1 = D - 9, v2 = D - 3;   // 孔环和线是同一块铜,画成一个轮廓
      I.prism('z', [...circ(cx, D, pad, 4, 0, e(v2)), [W, v2], [W, v1], ...circ(cx, D, pad, 22, e(v1), -180), ...circ(cx, D, r - 1.8, 14, -180, 0)], z, z + tc, CU);
    };
    const names = [['Bare core', 'copper on both faces'], ['Drill', 'a hole straight through'], ['Plate', 'copper joins the two faces'], ['Etch', 'the top copper becomes traces'], ['Build up', 'one more insulator, one more copper'], ['Finish', 'pads, ready for parts']];
    f.rect(0, 372, 1120, 288, { fill: C.zone });
    [['Still cheap', 'scrap costs one sheet of laminate', 110], ['No way back', 'scrap now costs every step before it', 404]].forEach(([a, b, y]) => { f.text(24, y, a, { size: 15, weight: 600 }); f.text(34 + tw(a, 15, 600), y, b, { size: 14, fill: C.mut }); });
    names.forEach(([t, d], i) => {
      const s = i + 1, col = i % 3, row = i < 3 ? 0 : 1, x = 24 + col * 366, y = row ? 420 : 122, I = iso(f, x + 132, y + 62, k);
      board(I, s);
      if (s === 4) {
        I.face('z', notch(r - 1.8), H[2], C.tint, { stroke: C.blue, w: 1.2 });
        traces(I);
      }
      if (s >= 5) {
        const z5 = top + 7;
        slab(I, H[2], z5, s === 5 ? NEWDIE : PRE, 0);
        // 切面上露出来的旧线路和填满的孔
        [[cx - 12.5, 25], [W - 0, 0]].forEach(([u, w]) => w && I.face('y', rr(u, H[2], w, tc), D, CU.y, { stroke: C.mut })); I.face('y', rr(cx - r + 1.8, 0, 2 * r - 3.6, H[3]), D, PRE.y, { stroke: C.mut }); I.face('x', rr(6, H[2], 6, tc), W, CU.x, { stroke: C.mut }); I.face('x', rr(D - 9, H[2], 6, tc), W, CU.x, { stroke: C.mut });
        if (s === 5) slab(I, z5, z5 + tc, NEW, 0);
        else [[8, 6], [44, 6], [8, 26], [44, 26]].forEach(([a, b]) => I.box(a, b, z5, 26, 12, tc, NEW, 1.5));
      }
      f.badge(x + 12, y + 218 - (row ? 2 : 0), s, { tone: 'ink', r: 12 }); f.text(x + 34, y + 223 - (row ? 2 : 0), t, { size: 17, weight: 600 }); f.text(x + 34 + tw(t, 17, 600) + 12, y + 223 - (row ? 2 : 0), d, { size: 13.5, fill: C.mut });
    });
  },
},

{
  name: 'highlight-in-place', w: 1120, h: 532,
  aria: 'The same memory array drawn three times without moving: at rest, with one whole row open, and with one cell picked out of that row; only the {accent} changes',
  tag: { en: 'Highlight in place · the drawing stays, the light moves', zh: '原地点亮 · 图不动，只有光在走' },
  cap: { en: 'A dense picture is worth drawing once. The array keeps every coordinate from step to step, so the only thing left to notice is the {accent}. The word “page” is pinned to the row it names the first time it appears.', zh: '密的图，让人从头看一遍就够了。三格里阵列的位置一点没动，剩下能注意到的就只有{强调}色。“页”这个词第一次出现，就直接钉在它指的那一行上。' },
  draw(f) {
    f.title('To read one cell, the whole row wakes up', 'one bank of memory, the same drawing three times');
    const cols = 12, rows = 9, p = 24, c = 13, gx = 30, y0 = 152, hr = 4, hc = 8, PW = 340, GAP = 26;
    const panel = (i, t, d) => {
      const x = 24 + i * (PW + GAP), ox = x + 34, X = q => ox + q * p, Y = r => y0 + r * p, rowOn = i > 0, cellOn = i === 2;
      f.badge(x + 12, 110, i + 1, { tone: 'ink', r: 12 }); f.text(x + 34, 115, t, { size: 17, weight: 600 });
      // 线:横的是字线,竖的是位线
      for (let r = 0; r < rows; r++) f.line(X(0) - 18, Y(r) + c / 2, X(cols - 1) + c + 14, Y(r) + c / 2, { tone: rowOn && r === hr ? 'blue' : 'line', w: rowOn && r === hr ? 2.2 : 1 });
      for (let q = 0; q < cols; q++) f.line(X(q) + c / 2, Y(0) - 14, X(q) + c / 2, Y(rows) + 12, { tone: cellOn && q === hc ? 'blue' : 'line', w: cellOn && q === hc ? 2.2 : 1 });
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const on = rowOn && r === hr, one = on && q === hc; f.rect(X(q), Y(r), c, c, { r: 3.5, fill: !on ? C.white : cellOn && !one ? C.tint : C.blue, stroke: on ? C.blue : C.rail, sw: 1.2 }); }
      // 行缓冲
      const by = Y(rows) + 12;
      for (let q = 0; q < cols; q++) f.rect(X(q) - 4, by, p - 3, 30, { r: 5, fill: rowOn ? (cellOn ? (q === hc ? C.blue : C.tint) : C.blue) : C.zone2, stroke: undefined });
      if (i === 0) { f.rect(X(0) - 10, Y(hr) - 6, (cols - 1) * p + c + 20, c + 12, { r: 9, fill: 'none', stroke: C.ink, sw: 1.6 }); f.pill(X(cols - 1) - 26, Y(hr) - 17, 'one page', { tone: 'ink', size: 13 }); }
      if (cellOn) { f.path(`M${X(hc) + c / 2},${by + 30} V${by + 56}`, { tone: 'blue', w: 2.2 }); f.pill(X(hc) + c / 2, by + 62, 'out', { tone: 'blue', size: 13 }); }
      f.para(x, 484, PW - 6, d, { size: 14, fill: C.mut, lh: 21 });
    };
    panel(0, 'At rest', 'Rows of cells, and one buffer under them. A page is one row, nothing more.');
    panel(1, 'One row opens', 'Its line goes high and every cell in it empties into the buffer. This is the slow part.');
    panel(2, 'One cell leaves', 'The column picks it from the buffer. Its neighbours are already there, so they come fast.');
  },
},
{
  name: 'pinout', w: 1120, h: 640,
  aria: 'A 30-way flat cable drawn as the real part, pads up, pin 1 marked; the five fast differential pairs are {accent} and each one has a ground pad on both sides',
  tag: { en: 'Pinout · the part, then the list', zh: '引脚图 · 先对实物，再看清单' },
  cap: { en: 'Pads are drawn in the order and spacing of the real part, so it can be held against the cable. Always say which face you are looking at: seen from the back, pin 1 is on the other side. The arrangement is an example; the display datasheet has the last word.', zh: '焊盘的顺序和间距按实物画，可以直接拿着排线对。一定要写清看的是哪一面：翻过来看，1 脚就在另一头。这只是一种示例排法，最后以屏的规格书为准。' },
  draw(f) {
    f.title('Every fast pair sits between two grounds', '30-way display cable, 0.5 mm pitch, contacts facing you');
    const N = 30, p = 34.4, x0 = 24 + (1072 - p * N) / 2, X = n => x0 + (n - 0.5) * p, y = 112;
    const G = [1, 6, 9, 12, 15, 18, 21, 30], P = { 7: 'D3', 8: 'D3', 10: 'D2', 11: 'D2', 13: 'CLK', 14: 'CLK', 16: 'D1', 17: 'D1', 19: 'D0', 20: 'D0' }, V = [2, 3, 4, 5, 24, 25, 26, 27];
    // 排线:上面是补强板边,金手指朝自己
    f.path(`M24,${y + 20} h10 v-20 H1086 v20 h10 V${y + 206} H24 Z`, { fill: C.zone2 }); f.rect(24, y + 118, 1072, 88, { fill: C.zone2 });
    for (let n = 1; n <= N; n++) {
      const g = G.includes(n), d = P[n], fill = g ? C.ink : d ? C.blue : V.includes(n) ? C.clay : C.plum;
      f.rect(X(n) - 9, y + 12, 18, 92, { r: 3, fill }); f.path(`M${X(n)},${y + 104} V${y + 206}`, { stroke: fill, w: g ? 5 : d ? 5 : 3, op: 0.9, cap: 'butt' });
    }
    f.poly([[X(1) - 7, y - 16], [X(1) + 7, y - 16], [X(1), y - 5]], { close: true, fill: C.ink }); f.text(X(1) + 15, y - 7, 'pin 1, marked by a triangle on the part too', { size: 13, weight: 500 });
    // 编号和名字
    const yn = y + 226; for (let n = 1; n <= N; n++) f.text(X(n), yn, n, { size: 12.5, fill: C.mut, anchor: 'middle' });
    [['D3', 7], ['D2', 10], ['CLK', 13], ['D1', 16], ['D0', 19]].forEach(([t, n]) => { f.path(`M${X(n) - 8},${yn + 10} v7 H${X(n + 1) + 8} v-7`, { tone: 'blue', w: 2 }); f.text((X(n) + X(n + 1)) / 2, yn + 37, t, { size: 16, weight: 600, fill: C.blue, anchor: 'middle' }); });
    [[2, 3, 'VLED−'], [4, 5, 'VLED+'], [24, 25, 'IOVCC']].forEach(([a, b, t]) => { f.path(`M${X(a) - 8},${yn + 10} v7 H${X(b) + 8} v-7`, { tone: 'gray', w: 1.2 }); f.text((X(a) + X(b)) / 2, yn + 36, t, { size: 13, weight: 500, anchor: 'middle' }); });
    [[22, 'TE'], [23, 'RST'], [26, 'VSP'], [27, 'VSN'], [28, 'SCL'], [29, 'SDA']].forEach(([n, t]) => f.text(X(n), yn + 36, t, { size: 13, weight: 500, anchor: 'middle' }));
    // 清单:同一类一行
    const L = [
      [C.blue, 'Fast pairs', '7–8 D3 · 10–11 D2 · 13–14 clock · 16–17 D1 · 19–20 D0', 'the lower pin of each pair is N, the upper is P; route the two as one'],
      [C.ink, 'Ground', '1 · 6 · 9 · 12 · 15 · 18 · 21 · 30', 'the ones between pairs are shields, not spares; move one and the pair next to it changes'],
      [C.clay, 'Power', '2–3 VLED− · 4–5 VLED+ · 24–25 IOVCC 1.8 V · 26 VSP +5.5 V · 27 VSN −5.5 V', 'doubled where the current is high'],
      [C.plum, 'Control', '22 TE, frame sync out · 23 RST, active low · 28 SCL · 29 SDA', 'SCL and SDA talk to the touch chip, not to the display'],
    ];
    L.forEach(([c, t, a, b], i) => { const r = 424 + i * 52; f.line(24, r, 872, r, { tone: 'line', w: 0.8 }); f.rect(28, r + 17, 12, 18, { r: 3, fill: c }); f.text(54, r + 31, t, { size: 15, weight: 600, fill: i ? C.ink : C.blue }); f.text(160, r + 24, a, { size: 13.5, weight: 500 }); f.text(160, r + 42, b, { size: 13, fill: C.mut }); });
    // 反面看:1 脚换边
    const mx = 930, my = 444; f.rect(mx, my + 28, 160, 44, { r: 5, fill: C.zone2 }); for (let i = 0; i < 30; i++) f.rect(mx + 8 + i * 4.9, my + 28, 2.6, 30, { r: 1, fill: C.zone, stroke: C.line });
    f.poly([[mx + 160 - 17, my + 14], [mx + 160 - 5, my + 14], [mx + 160 - 11, my + 23]], { close: true, fill: C.ink }); f.text(mx + 136, my + 24, 'pin 1', { size: 13, weight: 600, anchor: 'end' });
    f.para(mx, my + 96, 166, 'From the back, pin 1 is on the right.', { size: 13.5, lh: 19 });
  },
},

{
  name: 'abstraction-ladder', w: 1120, h: 604,
  aria: 'Three panels that each open the symbol the next one uses: two transistors fold into an inverter, two inverters into a loop that holds one bit, the loop plus two transistors into a memory cell; the folded symbol is {accent} in both places',
  tag: { en: 'Abstraction ladder · open it, then fold it', zh: '抽象阶梯 · 先打开，再折起来' },
  cap: { en: 'The {accent} symbol at the foot of one panel is the {accent} part inside the next, so nothing arrives unexplained. The transistor count travels with the symbol, because that number decides whether a thing can be used a million times. Three rungs is the limit.', zh: '上一格底下折好的{强调}色符号，就是下一格里面那块{强调}色的东西，没有一个符号是凭空冒出来的。晶体管数一直跟着符号走，能不能用上一百万次就看这个数。最多画三级。' },
  draw(f) {
    f.title('One stored bit costs six transistors', 'each panel opens up the symbol the next one uses');
    const PW = 336, GAP = 32, X = i => 24 + i * (PW + GAP), y0 = 92, H = 300, yb = y0 + H + 16, HB = 132;
    const B = C.blue, W = (d, o = {}) => f.path(d, { stroke: C.ink, w: 1.8, ...o });
    [['Two transistors', 'one pulls up, the other pulls down'], ['Two of those, in a loop', 'each one holds the other in place'], ['Add two doors', 'one line opens both of them']].forEach(([t, d], i) => { f.rect(X(i), y0, PW, H, { r: 20, fill: C.zone }); f.text(X(i) + 22, y0 + 34, t, { size: 17, weight: 600 }); f.text(X(i) + 22, y0 + 56, d, { size: 13.5, fill: C.mut }); });
    // 一:反相器里面
    { const x = X(0) + 188, yt = y0 + 92, yp = yt + 36, yn = yp + 82, yo = (yp + yn) / 2;
      W(`M${x - 50},${yt} H${x + 40}`, { w: 2.4 }); f.text(x + 50, yt + 5, 'supply', { size: 13, fill: C.mut }); W(`M${x},${yt} V${yp - 24}`);
      mos(f, x, yp, true); mos(f, x, yn, false); W(`M${x},${yp + 24} V${yn - 24}`); W(`M${x - 34},${yp} V${yn} M${x - 34},${yo} H${x - 82}`); node(f, x - 34, yo); node(f, x, yo); W(`M${x},${yo} H${x + 62}`);
      W(`M${x},${yn + 24} V${yn + 34} M${x - 18},${yn + 34} H${x + 18} M${x - 11},${yn + 40} H${x + 11} M${x - 4},${yn + 46} H${x + 4}`); f.text(x + 30, yn + 44, 'ground', { size: 13, fill: C.mut });
      f.text(x - 92, yo + 5, 'in', { size: 14, weight: 500, anchor: 'end' }); f.text(x + 72, yo + 5, 'out', { size: 14, weight: 500 }); }
    // 二:两个反相器首尾相接
    { const xl = X(1) + 72, xr = X(1) + PW - 72, ya = y0 + 134, yb2 = y0 + 230, m = (xl + xr) / 2;
      W(`M${xl},${ya} H${m - 20}`); const e = inv(f, m - 20, ya, 1, { col: B, fill: C.tint, s: 1.15 }); W(`M${e},${ya} H${xr} V${yb2} H${m + 20}`); const g = inv(f, m + 20, yb2, -1, { col: B, fill: C.tint, s: 1.15 }); W(`M${g},${yb2} H${xl} V${ya}`);
      f.text(xl - 14, (ya + yb2) / 2 + 7, '0', { size: 20, weight: 600, anchor: 'end' }); f.text(xr + 14, (ya + yb2) / 2 + 7, '1', { size: 20, weight: 600 }); }
    // 三:加两个门
    const loop = (x, y, w, h) => { f.rect(x, y, w, h, { r: 12, fill: C.tint, stroke: B, sw: 1.8, box: 1 }); f.text(x + w / 2, y + h / 2 + 5, 'holds 1 bit', { size: 14, weight: 600, anchor: 'middle' }); };
    { const x = X(2), yw = y0 + 112, yc = y0 + 200, a = x + 74, b = x + PW - 74, bl = x + 34, br = x + PW - 34;
      W(`M${x + 22},${yw} H${x + PW - 22}`, { w: 2.4 }); f.text(x + PW - 22, yw - 10, 'word line', { size: 13, fill: C.mut, anchor: 'end' });
      W(`M${bl},${yw + 22} V${y0 + 262} M${br},${yw + 22} V${y0 + 262}`, { w: 2.4 }); [[a, bl, -1], [b, br, 1]].forEach(([q, l, s]) => { pass(f, q, yc, C.ink); W(`M${q},${yc - 30} V${yw}`); node(f, q, yw); W(`M${q + s * 22},${yc} H${l}`); node(f, l, yc); });
      loop(a + 34, yc - 30, b - a - 68, 60); W(`M${a + 22},${yc} H${a + 34} M${b - 22},${yc} H${b - 34}`);
      f.text(bl, y0 + 282, 'bit line', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(br, y0 + 282, 'bit line', { size: 13, fill: C.mut, anchor: 'middle' }); }
    // 折起来:符号和价钱
    [['an inverter', 2], ['one bit that stays', 4], ['a memory cell', 6]].forEach(([t, n], i) => {
      const x = X(i), cy = yb + 66; f.path(`M${x + PW / 2 - 9},${yb - 11} l9,8 l9,-8`, { tone: 'ink', w: 2 });
      f.rect(x, yb, PW, HB, { r: 20, fill: C.white, stroke: C.line, sw: 1.2 });
      if (i === 0) { f.path(`M${x + 26},${cy} H${x + 48}`, { stroke: B, w: 1.8 }); const e = inv(f, x + 48, cy, 1, { col: B, fill: C.tint, s: 1.25 }); f.path(`M${e},${cy} H${e + 22}`, { stroke: B, w: 1.8 }); }
      if (i === 1) loop(x + 24, cy - 28, 108, 56);
      if (i === 2) for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) f.rect(x + 24 + c * 19, cy - 37 + r * 19, 16, 16, { r: 3.5, fill: r === 1 && c === 2 ? B : C.zone2 });
      f.text(x + 158, cy + 14, n, { size: 58, weight: 600, spacing: '-0.02em' }); f.text(x + 208, cy - 6, 'transistors', { size: 15, weight: 600 }); f.text(x + 208, cy + 14, t, { size: 13.5, fill: C.mut });
    });
    f.foot('Repeat the last cell a few million times and you have a processor cache, so every transistor inside it counts.');
  },
},
{
  name: 'state-triptych', w: 1120, h: 566,
  aria: 'One six-transistor memory cell drawn three times at identical coordinates, holding a zero, being written to one, being read; {accent} wires are high, and the bit-line traces below show a full swing for the write and a 50 millivolt sag for the read',
  tag: { en: 'State triptych · recolour, never redraw', zh: '状态三联图 · 只换颜色，不重画' },
  cap: { en: 'All three circuits share every coordinate, so the eye only has to follow the colour, and {accent} means the same thing in all of them: this wire is high. The traces underneath are the two bit lines at one voltage scale. Fifty millivolts is a typical size, not a measurement.', zh: '三张电路的坐标完全一样，眼睛只用跟着颜色走；{强调}色在三格里只有一个意思：这根线是高电平。下面是两根位线的电压，同一个刻度。50 毫伏是常见的量级，不是实测值。' },
  draw(f) {
    f.title('A write shouts, a read whispers', 'the same memory cell in three states; {accent} wires are high, black ones are low');
    const PW = 340, GAP = 26;
    const S = [['Holding a 0', { wl: 0, l: null, r: null, q: 0 }, 'The word line is low and both doors are shut. The loop keeps itself.'], ['Writing a 1', { wl: 1, l: 0, r: 1, q: 1 }, 'The bit lines are driven all the way, one up, one down, and the loop gives in.'], ['Reading the 1', { wl: 1, l: 1, r: 1, q: 1 }, 'Both lines start high. The side that holds 0 pulls its line down a little. That is the whole signal.']];
    S.forEach(([t, st, d], i) => {
      const x = 24 + i * (PW + GAP), yw = 146, yc = 236, bl = x + 14, br = x + PW - 14, a = x + 58, b = x + PW - 58, ql = x + 104, qr = x + PW - 104, ya = yc - 34, yb = yc + 34, m = x + PW / 2;
      const P = v => v == null ? { stroke: C.rail, w: 1.6, dash: '5 5' } : v ? { stroke: C.blue, w: 2.8 } : { stroke: C.ink, w: 1.8 }, col = v => v ? C.blue : C.ink;
      const Q = st.q, NQ = 1 - Q;
      f.text(x, 112, t, { size: 18, weight: 600 });
      f.path(`M${x},${yw} H${x + PW}`, P(st.wl)); f.text(m, yw - 9, 'word line', { size: 13, fill: C.mut, anchor: 'middle' });
      f.path(`M${bl},${yw + 18} V${yb + 26}`, P(st.l)); f.path(`M${br},${yw + 18} V${yb + 26}`, P(st.r));
      [[a, bl, ql, st.l, NQ, -1], [b, br, qr, st.r, Q, 1]].forEach(([q, l, n, vb, vn, s]) => {
        f.path(`M${q},${yc - 14} V${yw}`, P(st.wl)); f.path(`M${q - 11},${yc - 14} H${q + 11}`, { ...P(st.wl), cap: 'butt' }); f.path(`M${q - 15},${yc - 8} H${q + 15}`, { stroke: C.ink, w: 2.4 });
        f.path(`M${q + s * 11},${yc - 8} V${yc} H${l}`, P(vb)); f.path(`M${q - s * 11},${yc - 8} V${yc} H${n}`, P(vn)); node(f, q, yw, col(st.wl)); if (vb != null) node(f, l, yc, col(vb)); });
      f.path(`M${m - 22},${ya} H${ql} V${yb}`, P(NQ)); f.path(`M${m + 22},${yb} H${qr} V${ya}`, P(Q));
      const e = inv(f, m - 22, ya, 1), g = inv(f, m + 22, yb, -1); f.path(`M${e},${ya} H${qr}`, P(Q)); f.path(`M${g},${yb} H${ql}`, P(NQ)); node(f, ql, yc, col(NQ)); node(f, qr, yc, col(Q));
      f.text(ql + 12, yc + 6, NQ, { size: 17, weight: 600, fill: col(NQ) }); f.text(qr - 12, yc + 6, Q, { size: 17, weight: 600, fill: col(Q), anchor: 'end' });
      // 两根位线的电压
      const wy = 334, wh = 92; f.rect(x, wy, PW, wh + 52, { r: 18, fill: C.zone });
      const hi = wy + 40, lo = wy + wh + 4, cell = (x0, name, v, kind) => {
        const x1 = x0 + 128, y = kind === 'full' ? lo : kind === 'sag' ? hi + 7 : hi, k = x0 + 46;
        f.text(x0, wy + wh + 34, name, { size: 13, fill: C.mut });
        if (v == null) return f.path(`M${x0},${(hi + lo) / 2} H${x1}`, P(null));
        f.line(x0, lo, x1, lo, { tone: 'line' });
        if (kind === 'flat') return f.path(`M${x0},${hi} H${x1}`, P(1));
        if (kind === 'full') { f.path(`M${x0},${hi} H${k} C${k + 10},${hi} ${k + 8},${y} ${k + 26},${y} H${x1}`, P(0)); return; }
        f.path(`M${x0},${hi} H${k} C${k + 22},${hi} ${k + 26},${y} ${k + 50},${y} H${x1}`, P(1));
      };
      cell(x + 24, 'left bit line', st.l, i === 1 ? 'full' : 'sag'); cell(x + PW - 152, 'right bit line', st.r, 'flat');
      if (i === 2) { f.path(`M${x + 24 + 110},${hi + 16} v14`, { tone: 'ink', w: 1.2 }); f.text(x + 152, hi + 44, '−50 mV', { size: 17, weight: 600, anchor: 'end' }); }
      if (i === 1) f.text(x + 100, hi + 28, 'full swing', { size: 13.5, weight: 600 });
      if (i === 0) f.text(x + 24, hi + 8, 'nobody is driving', { size: 13.5, weight: 600 });
      f.para(x, 512, PW - 8, d, { size: 14, fill: C.mut, lh: 21 });
    });
  },
},
{
  name: 'magnitude-ruler', w: 1120, h: 580,
  aria: 'Twelve delays from one nanosecond to 150 milliseconds on a logarithmic ruler, with a second reading underneath in which one nanosecond is stretched to one second; one display frame, in {accent}, becomes 193 days',
  tag: { en: 'Magnitude ruler · every step is ten times', zh: '数量级尺 · 每一格是十倍' },
  cap: { en: 'Equal steps mean ten times, and the line under the title says so. Reading the same positions as seconds and days turns a ratio into something you can feel. The plain ruler at the bottom shows why the log one is needed: ten of the twelve marks fall on one spot.', zh: '等距就是十倍，标题下面那行写明了。同样的位置再按秒和天读一遍，比例才有感觉。底下那把普通尺子说明为什么非用对数不可：十二个点里有十个挤在同一处。' },
  draw(f) {
    f.title('If a cache hit took one second, one frame would take 193 days', 'every numbered step on the ruler is ten times the one before; typical delays, not measurements');
    const X = log10(1, 1e9, 60, 1068), A = 258, BH = 46;
    const human = ns => { const s = ns; if (s < 60) return `${s} s`; if (s < 3600) return `${s < 600 ? (s / 60).toFixed(s < 120 ? 1 : 0) : Math.round(s / 60)} min`; if (s < 86400) return `${Math.round(s / 3600)} hours`; if (s < 3.156e7) return `${s / 86400 < 10 ? (s / 86400).toFixed(1) : Math.round(s / 86400)} days`; return `${(s / 3.156e7).toFixed(1)} years`; };
    const real = ns => ns < 1e3 ? `${ns} ns` : ns < 1e6 ? `${ns / 1e3} µs` : `${ns / 1e6} ms`;
    const E = [[1, 'L1 hit', 1], [3, 'branch mispredict', 2], [20, 'uncontended lock', 1], [80, 'DRAM access', 2], [500, 'system call', 1], [3e3, 'context switch', 2], [5e4, 'NVMe read', 1], [2.5e5, 'eMMC read', 2, 'end'], [5e5, 'same-rack round trip', 3], [5e6, 'disk seek', 1], [16.7e6, 'one frame, 60 Hz', 2], [150e6, 'across a continent', 1]];
    f.rect(24, A, 1072, BH, { r: 12, fill: C.zone2 });
    for (let e = 0; e < 10; e++) for (let m = 1; m < (e < 9 ? 10 : 2); m++) { const x = X(m * 10 ** e); f.line(x, A, x, A + (m === 1 ? 12 : 6), { tone: m === 1 ? 'mut' : 'gray', w: 1 }); }
    ['1 ns', '10', '100', '1 µs', '10', '100', '1 ms', '10', '100', '1 s'].forEach((t, e) => f.text(X(10 ** e), A + 32, t, { size: 13, weight: t.includes(' ') ? 600 : 400, anchor: 'middle' }));
    E.forEach(([ns, t, r, an]) => {
      const x = X(ns), foc = ns === 16.7e6, y = A - 44 - (r - 1) * 48, col = foc ? C.blue : C.ink, tx = an ? x + 10 : x, a = an || 'middle';
      f.path(`M${x},${y + 25} V${A}`, { stroke: foc ? C.blue : C.rail, w: foc ? 1.8 : 1 }); f.circle(x, A, foc ? 6 : 4, { fill: col });
      f.text(tx, y, t, { size: 14, weight: 600, fill: col, anchor: a }); f.text(tx, y + 18, real(ns), { size: 13, fill: C.mut, anchor: a });
      if (ns === 1) return;
      const y2 = A + BH, low = ns === 5e5; f.circle(x, y2, foc ? 6 : 4, { fill: col });
      if (foc) { f.path(`M${x},${y2} V${y2 + 58}`, { tone: 'blue', w: 1.8 }); f.text(x, y2 + 100, human(ns), { size: 46, weight: 600, fill: C.blue, anchor: 'middle', spacing: '-0.02em' }); return; }
      if (low) f.path(`M${x},${y2} V${y2 + 32}`, { tone: 'gray', w: 1 });
      f.text(x, y2 + (low ? 49 : 24), human(ns), { size: 14, weight: 500, anchor: 'middle' });
    });
    const y2 = A + BH; f.circle(X(1), y2, 4, { fill: C.ink }); f.path(`M${X(1)},${y2} V${y2 + 58}`, { tone: 'gray', w: 1 }); f.text(24, y2 + 100, '1 second', { size: 46, weight: 600, spacing: '-0.02em' });
    f.text(300, y2 + 97, 'the same marks, if 1 ns were stretched to 1 s', { size: 14.5, fill: C.mut });
    // 线性对照
    const L = linear(0, 150, 24, 1096), y = 510; f.text(24, 470, 'The same twelve on an ordinary ruler', { size: 15, weight: 600 }); f.line(24, y, 1096, y, { tone: 'gray', w: 1.4 });
    E.forEach(([ns]) => f.circle(L(ns / 1e6), y, 5, { fill: ns === 16.7e6 ? C.blue : C.ink }));
    f.text(24, y + 28, 'nine of them are under this one dot', { size: 13.5 }); f.text(1096, y + 28, '150 ms', { size: 13, fill: C.mut, anchor: 'end' }); f.text(L(16.7), y - 15, 'one frame', { size: 13.5, weight: 600, fill: C.blue, anchor: 'middle' });
    [0, 25, 50, 75, 100, 125, 150].forEach(v => f.line(L(v), y, L(v), y - 8, { tone: 'gray' }));
  },
},
{
  name: 'flame-graph', w: 1120, h: 640,
  aria: 'Flame graph of one CPU profile with a strip above it showing each function\'s own share as seen from above; net_recv, 28 percent, is the widest roof and is {accent}, while the tallest tower holds only 2 percent',
  tag: { en: 'Flame graph · width is the measurement', zh: '火焰图 · 宽度就是数据' },
  cap: { en: 'Width is share of samples, height is only how deep the calls go. Look at it from above: the roofs you can see are each function’s own time, and they add up to 100%. Left to right is alphabetical, never time.', zh: '宽度是采样占比，高度只说明调用有多深。从正上方往下看，看得见的屋顶就是每个函数自己花的时间，加起来正好 100%。从左到右按字母排，不是时间顺序。' },
  draw(f) {
    f.title('Look for the widest roof, not the tallest tower', 'one CPU profile, example numbers; the strip is the same picture seen from above');
    const X = linear(0, 100, 24, 1096), base = 566, rh = 42, Y = l => base - (l + 1) * rh;
    const APP = C.sand, LIB = C.teal, KRN = C.clay;
    const F = [['main', 0, 100, 0, APP], ['background_flush', 0, 22, 1, APP], ['handle_request', 22, 78, 1, APP], ['write', 0, 19, 2, KRN], ['db_query', 22, 34, 2, APP], ['parse_json', 56, 31, 2, LIB], ['render', 87, 13, 2, APP], ['net_recv', 22, 28, 3, C.blue], ['memcpy', 56, 12, 3, LIB]];
    const tower = 6; for (let i = 0; i < tower; i++) F.push(['', 87, 2, 3 + i, i > 3 ? KRN : LIB]);
    // 俯视条:每一段的宽是这个函数自己的占比
    const own = [['write', 0, 19], ['', 19, 3], ['net_recv', 22, 28], ['', 50, 6], ['memcpy', 56, 12], ['parse_json', 68, 19], ['', 87, 2], ['render', 89, 11]];
    if (own.reduce((a, o) => a + o[2], 0) !== 100) throw new Error('自身占比加起来不是 100');
    const sy = 108, sh = 54;
    f.rect(X(22) + 1, sy + sh, X(50) - X(22) - 2, Y(3) - sy - sh, { fill: f.fade('blue', 0.13) });
    own.forEach(([t, a, w]) => { const foc = t === 'net_recv'; f.rect(X(a) + 1, sy, X(a + w) - X(a) - 2, sh, { r: 6, fill: foc ? C.blue : C.zone, stroke: foc ? undefined : C.line }); const cx = (X(a) + X(a + w)) / 2;
      if (t) { f.text(cx, sy + 23, t, { size: 13, mono: true, weight: foc ? 600 : 400, fill: foc ? C.white : C.mut, anchor: 'middle' }); f.text(cx, sy + 43, w + '%', { size: foc ? 17 : 14, weight: 600, fill: foc ? C.white : C.ink, anchor: 'middle' }); }
      else if (w > 2) f.text(cx, sy + 32, w + '%', { size: 13, anchor: 'middle' }); });
    F.forEach(([t, a, w, l, c]) => { const foc = t === 'net_recv', x = X(a) + 1, W = X(a + w) - X(a) - 2; f.rect(x, Y(l) + 1, W, rh - 2, { r: 5, fill: c }); if (t) { f.text(x + 13, Y(l) + rh / 2 + 5, t, { size: 14, mono: true, weight: foc ? 600 : 400, fill: foc ? C.white : C.ink }); if (W > 110) f.text(x + W - 12, Y(l) + rh / 2 + 5, w + '%', { size: 14, weight: 600, fill: foc ? C.white : C.ink, anchor: 'end' }); } });
    f.text(X(36), Y(3) - 14, 'widest roof: start here', { size: 15, weight: 600, fill: C.blue, anchor: 'middle' });
    f.path(`M${X(87) - 6},${Y(7) + 20} H${X(87) - 28}`, { tone: 'gray', w: 1 }); f.text(X(87) - 36, Y(7) + 18, 'tallest tower', { size: 14, weight: 600, anchor: 'end' }); f.text(X(87) - 36, Y(7) + 36, 'six calls deep, 2% of the time', { size: 13, fill: C.mut, anchor: 'end' });
    f.axisX(base + 6, 24, 1096, X, [0, 25, 50, 75, 100].map(v => [v, v === 0 || v === 100 ? '' : v + '%'])); f.text(24, base + 26, '0%', { size: 12.5, fill: C.mut }); f.text(1096, base + 26, '100% of samples', { size: 12.5, fill: C.mut, anchor: 'end' });
    f.legend(24, 624, [['box:' + APP, 'application'], ['box:' + LIB, 'library'], ['box:' + KRN, 'kernel'], ['box:' + C.blue, 'kernel, and the one to fix']]);
  },
},
{
  name: 'queue-pressure', w: 1120, h: 566,
  aria: 'Average wait against how busy a server is, computed as load over one minus load; queues of 1, 4 and 19 jobs stand under the curve at 50, 80 and 95 percent, and the stretch after 80 percent is {accent}',
  tag: { en: 'Queue pressure · busy is not proportional', zh: '排队压力 · 忙一点，不只慢一点' },
  cap: { en: 'The queue is stood upright under the curve, one block per job, so the drawing and the formula are the same picture. It assumes one server and random arrivals; real traffic comes in bursts and bends earlier, so read this as the best case.', zh: '把队伍竖起来放在曲线底下，一块就是一个活，画面和公式成了同一张图。前提是一个服务台、随机到达；真实的请求一阵一阵来，弯得更早，所以这条线是最好的情况。' },
  draw(f) {
    const w = r => r / (1 - r), pts = [0.5, 0.8, 0.95];
    f.title(`15 points more load, almost ${Math.round(w(0.95) / w(0.8))} times the wait`, 'one server, jobs arriving at random; wait is counted in jobs, the time of one job each');
    const X = linear(0, 1, 76, 1096), Y = linear(0, 20, 516, 112), u = Y(0) - Y(1);
    [5, 10, 15, 20].forEach(v => { f.line(76, Y(v), 1096, Y(v), { tone: 'line', w: 0.7 }); f.text(64, Y(v) + 4.5, v, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.text(24, 100, 'jobs of waiting', { size: 13, fill: C.mut });
    f.axisX(516, 76, 1096, X, [[0, '0%']]); f.text(X(0.25), 538, 'how busy the server is', { size: 13.5, fill: C.mut, anchor: 'middle' });
    // 竖起来的队伍
    pts.forEach((r, i) => { const n = Math.round(w(r)), foc = i === 2, cx = X(r); for (let j = 0; j < n; j++) f.rect(cx - 19, Y(j + 1) + 1.5, 38, u - 3, { r: 4, fill: foc ? C.tint : C.zone2, stroke: foc ? C.blue : C.rail, sw: 1.1 }); f.text(cx, 538, r * 100 + '%', { size: 15, weight: 600, fill: foc ? C.blue : C.ink, anchor: 'middle' }); f.line(cx, 516, cx, 522, { tone: 'mut' }); });
    const seg = (a, b, m = 60) => Array.from({ length: m + 1 }, (_, i) => { const r = a + (b - a) * i / m; return [X(r), Y(w(r))]; });
    f.poly(seg(0, 0.8), { stroke: C.ink, w: 2.6 }); f.poly(seg(0.8, 0.9505, 90), { stroke: C.blue, w: 3.4 });
    pts.forEach((r, i) => f.circle(X(r), Y(w(r)), i ? 6.5 : 5.5, { fill: i === 2 ? C.blue : C.ink, stroke: C.white, sw: 2 }));
    f.text(X(0.5), Y(1) - 18, '1', { size: 34, weight: 600, anchor: 'middle' }); f.text(X(0.8) - 14, Y(4) - 18, '4', { size: 34, weight: 600, anchor: 'middle' }); f.text(X(0.95) - 40, Y(19) + 48, '19', { size: 58, weight: 600, fill: C.blue, anchor: 'end', spacing: '-0.02em' });
    // 左上角:公式和两步对照
    f.rect(108, 132, 520, 164, { r: 20, fill: C.zone }); f.text(134, 178, 'wait = load ÷ (1 − load)', { size: 24, weight: 600 });
    [['50% to 80%', '30 points more', '1 → 4'], ['80% to 95%', '15 points more', '4 → 19']].forEach(([a, b, c], i) => { const y = 220 + i * 44; f.line(134, y - 16, 602, y - 16, { tone: 'line' }); f.text(134, y + 12, a, { size: 16, weight: 600, fill: i ? C.blue : C.ink }); f.text(270, y + 12, b, { size: 14, fill: C.mut }); f.text(602, y + 12, c, { size: 18, weight: 600, fill: i ? C.blue : C.ink, anchor: 'end' }); });
  },
},
];
