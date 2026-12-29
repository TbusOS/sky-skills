// 结构、工业设计、模具和可靠性:结构工程师每周都要画的那些图。
// 尺寸按同一个虚构产品(172 × 108 × 22 mm 的桌面空气监测仪)算,能算的数都在代码里算。
import { C, tw, linear } from '../scripts/figkit.mjs';

/** 点划线:中心线。 */
const center = (f, x1, y1, x2, y2) => f.line(x1, y1, x2, y2, { tone: 'gray', w: 1, dash: '14 4 2 4' });
const deg = a => a * Math.PI / 180;

/** 固定种子的随机数:每次重画都一样。 */
const rng = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export default [
{
  name: 'three-view', w: 1120, h: 560,
  aria: 'Third-angle projection of the desk monitor: front, top and side views sharing edges, with overall dimensions; the 22 millimetre depth is {accent}',
  tag: { en: 'Three-view drawing · one set of dimensions', zh: '三视图 · 一套尺寸' },
  cap: { en: 'Top view sits above the front view and the side view sits to its right, so every edge lines up with itself. Each dimension is written once. {Accent} marks the one that every other part has to fit inside.', zh: '俯视图放在主视图正上方，侧视图放在右边，同一条边在三个视图里落在同一条线上。每个尺寸只标一次。{强调}色标的是所有零件都得塞进去的那个数。' },
  draw(f) {
    f.title('22 mm is the number everything else has to fit inside', 'desk air monitor, third-angle projection, millimetres');
    const k = 2.35, W = 172 * k, H = 108 * k, D = 22 * k, x = 104, yT = 118, yF = yT + D + 44, xs = x + W + 78;
    // 俯视
    f.rect(x, yT, W, D, { r: 9, fill: C.white, stroke: C.ink, sw: 1.6 });
    for (let i = 0; i < 16; i++) f.rect(x + W / 2 - 120 + i * 15.2, yT + 12, 6, 22, { r: 3, fill: C.line });
    // 主视
    f.rect(x, yF, W, H, { r: 22, fill: C.white, stroke: C.ink, sw: 1.6 });
    const aw = 154.2 * k, ah = 85.9 * k; f.rect(x + (W - aw) / 2, yF + (H - ah) / 2, aw, ah, { r: 4, fill: C.mistT, stroke: C.mist });
    center(f, x + W / 2, yT - 14, x + W / 2, yF + H + 14); center(f, x - 14, yF + H / 2, xs + D + 16, yF + H / 2);
    // 右视
    f.rect(xs, yF, D, H, { r: 9, fill: C.white, stroke: C.ink, sw: 1.6 }); f.rect(xs + D - 3.5, yF + 60, 3.5, 21, { fill: C.ink });
    f.path(`M${xs + D},${yF + H - 78} h9 a6,6 0 0 1 6,6 V${yF + H - 4}`, { tone: 'ink', w: 1.6 }); f.rect(xs - 3.5, yF + 16, 3.5, H - 32, { r: 1.5, fill: C.rail });
    f.dim(x, yF + H, x + W, yF + H, '172', { off: 40 }); f.dim(x, yF, x, yF + H, '108', { off: -40 });
    f.rect(x + W / 2 - 48, yF + (H - ah) / 2 + 16, 96, 20, { fill: C.mistT }); f.dim(x + (W - aw) / 2, yF + (H - ah) / 2, x + (W + aw) / 2, yF + (H - ah) / 2, '154.2 active', { off: 26 });
    f.dim(xs, yF, xs + D, yF, '22', { off: -30, tone: 'blue', size: 15, weight: 600 });
    f.text(x, yT - 12, 'top', { size: 13, fill: C.mut }); f.text(x, yF - 12, 'front', { size: 13, fill: C.mut }); f.text(xs - 6, yF + H + 24, 'right side', { size: 13, fill: C.mut });
    // 参数
    const tx = 736; [['Mass', '410 g'], ['Front frame', 'aluminium, 1.5'], ['Back shell', 'PC/ABS, 2.4'], ['Corner radius', '9.4'], ['General tolerance', '±0.15'], ['Vent', '16 slots, 2.5 × 9.4'], ['USB-C centre', '30 below the top edge']].forEach(([a, b], i) => { const y = 132 + i * 46; if (i) f.line(tx, y - 28, 1096, y - 28); f.text(tx, y, a, { size: 14, fill: C.mut }); f.text(1096, y, b, { size: 14, weight: 600, anchor: 'end' }); });
    // 第三角符号
    const sx = tx, sy = 486; f.circle(sx + 16, sy, 16, { stroke: C.ink, sw: 1.4 }); f.circle(sx + 16, sy, 9, { stroke: C.ink, sw: 1.4 }); f.poly([[sx + 50, sy - 9], [sx + 84, sy - 16], [sx + 84, sy + 16], [sx + 50, sy + 9]], { close: true, tone: 'ink', w: 1.4 }); center(f, sx - 8, sy, sx + 92, sy);
    f.text(sx + 104, sy + 5, 'third-angle projection', { size: 13, fill: C.mut });
  },
},
{
  name: 'wall-and-boss', w: 1120, h: 580,
  aria: 'Section through a plastic wall with a rib and a screw boss; inscribed circles show how much thicker the junction is, and the sink mark on the outside is {accent}',
  tag: { en: 'Wall, rib, boss · where sink marks come from', zh: '壁厚、筋、螺丝柱 · 缩印从哪来' },
  cap: { en: 'The circle is the largest one that fits in the junction: the bigger it is, the later that spot cools and the deeper the dent outside. Its size is computed from wall and rib, so change the two numbers and read the answer.', zh: '圆是交汇处能塞下的最大内切圆：圆越大，那里凉得越晚，外面的凹坑就越深。圆的直径由壁厚和筋厚算出来，改这两个数就能看到结果。' },
  draw(f) {
    const t = 2.4, d = w => t + w * w / (4 * t), pc = w => Math.round((d(w) / t - 1) * 100);
    f.title('Make the rib half as thick as the wall, or it shows on the outside', 'section through a 2.4 mm PC/ABS shell, inside facing up');
    const k = 32, y0 = 436, yW = y0 - t * k, h = f.hatch({ gap: 8, tone: 'clay', bg: C.clayT });
    const part = (x, w, label, ribW, topW, H) => {
      const cx = x + w / 2, rb = ribW * k / 2, rt = topW * k / 2, top = yW - H, bad = ribW >= t * 0.95;
      f.path(`M${x},${yW} L${cx - rb - 8},${yW} Q${cx - rb},${yW} ${cx - rb},${yW - 8} L${cx - rt},${top} L${cx + rt},${top} L${cx + rb},${yW - 8} Q${cx + rb},${yW} ${cx + rb + 8},${yW} L${x + w},${yW} L${x + w},${y0} L${cx + 62},${y0} ${bad ? `C${cx + 34},${y0} ${cx + 22},${y0 - 13} ${cx},${y0 - 13} C${cx - 22},${y0 - 13} ${cx - 34},${y0} ${cx - 62},${y0}` : `L${cx - 62},${y0}`} L${x},${y0} Z`, { fill: h, tone: 'ink', w: 1.6 });
      const r = d(ribW) / 2 * k, up = bad ? 13 : 0; f.circle(cx, y0 - r - up / 2, r - up / 2, { fill: C.white, stroke: C.ink, sw: 1.5 }); f.text(cx, y0 - r - up / 2 + 5, 'Ø ' + d(ribW).toFixed(2), { size: 14, weight: 600, anchor: 'middle' });
      if (bad) { f.path(`M${cx + 62},${y0} C${cx + 34},${y0} ${cx + 22},${y0 - 13} ${cx},${y0 - 13} C${cx - 22},${y0 - 13} ${cx - 34},${y0} ${cx - 62},${y0}`, { tone: 'blue', w: 4 }); }
      f.text(cx, 112, label[0], { size: 17, weight: 600, anchor: 'middle' }); f.text(cx, 134, label[1], { size: 13.5, fill: C.mut, anchor: 'middle' });
      return cx;
    };
    const a = part(24, 330, ['Rib as thick as the wall', `${pc(2.4)}% more plastic at the root`], 2.4, 2, 176);
    f.text(a, y0 + 36, 'sink mark, visible under a desk lamp', { size: 14, weight: 600, fill: C.blue, anchor: 'middle' });
    f.dim(a - 38, yW - 60, a + 38, yW - 60, '2.4', { off: 0.001, flip: true });
    const b = part(394, 330, ['Rib at half the wall', `${pc(1.2)}% more, no mark`], 1.2, 0.9, 176);
    f.text(b, y0 + 36, 'flat', { size: 14, fill: C.mut, anchor: 'middle' });
    f.dim(b - 19, yW - 60, b + 19, yW - 60, '1.2', { off: 0.001, flip: true });
    // 螺丝柱
    const x = 764, w = 332, cx = x + w / 2, R = 2.5 * k, r = 1.05 * k, H = 160, deep = 24;
    f.path(`M${x},${yW} L${cx - R - 8},${yW} Q${cx - R},${yW} ${cx - R},${yW - 8} V${yW - H} H${cx - r} V${yW - deep + 34} H${cx + r} V${yW - H} H${cx + R} V${yW - 8} Q${cx + R},${yW} ${cx + R + 8},${yW} L${x + w},${yW} V${y0} H${x} Z`, { fill: h, tone: 'ink', w: 1.6 });
    center(f, cx, yW - H - 16, cx, y0 + 12);
    f.dim(cx - R, yW - H, cx + R, yW - H, 'Ø 5.0', { off: -22 }); f.text(cx, 112, 'Screw boss, M2.5 self-tapping', { size: 17, weight: 600, anchor: 'middle' }); f.text(cx, 134, 'hole Ø 2.1, sunk into the wall', { size: 13.5, fill: C.mut, anchor: 'middle' });
    f.dim(x + 26, yW, x + 26, y0, '2.4', { off: 0.001 });
    f.text(cx, y0 + 36, 'the hole eats the extra plastic', { size: 14, fill: C.mut, anchor: 'middle' });
    f.foot(['Inscribed circle at a T-junction, corners unrounded: Ø = wall + rib² ÷ (4 × wall). Rounding the inside corner adds a little more.', 'Rule of thumb for this resin: rib 0.5 to 0.6 of the wall, draft 1° per side, rib height at most three walls unless it is split in two.']);
  },
},
{
  name: 'tolerance-stack', w: 1120, h: 590,
  aria: 'Six parts stacked through the 22 millimetre body with their tolerances; nominal clearance is 0.60, worst case minus 0.25, statistical plus 0.22, shown on one enlarged ruler',
  tag: { en: 'Tolerance stack · nominal, worst, likely', zh: '公差链 · 名义、最坏、大概率' },
  cap: { en: 'The stack is drawn to scale, so you see which part owns the depth. Underneath, the leftover gap is magnified and shown three ways on one zero line: as drawn, everything against you, and what a real batch does.', zh: '叠层按比例画，谁占地方一眼看得出。下面把剩下的缝放大，用同一条零线给出三个答案：图纸上的、全部最倒霉的、真实一批货会出现的。' },
  draw(f) {
    const P = [['Frame lip', 0.7, .05], ['Display', 1.8, .10], ['Foam', 0.3, .10], ['Plate', 1.0, .05], ['Dust sensor', 15.2, .30], ['Back shell', 2.4, .10]], B = [22, .15];
    const sum = P.reduce((a, p) => a + p[1], 0), gap = B[0] - sum, wc = P.reduce((a, p) => a + p[2], 0) + B[1], rss = Math.sqrt(P.reduce((a, p) => a + p[2] ** 2, 0) + B[1] ** 2);
    f.title(`On paper it fits by ${gap.toFixed(2)} mm; at worst it is ${Math.abs(gap - wc).toFixed(2)} mm too thick`, 'depth through the thickest part of the body, millimetres');
    const x = linear(0, 22, 24, 1096), y = 128, H = 104; let r = 0;
    f.dim(x(0), y, x(22), y, '22.00 ± 0.15', { off: -20, size: 14, weight: 600 });
    P.forEach(([n, v, t], i) => {
      const a = x(r), b = x(r + v), foam = n === 'Foam'; f.rect(a + 0.8, y, b - a - 1.6, H, { r: 3, fill: foam ? f.hatch({ gap: 6, tone: 'plum', bg: C.plumT }) : [C.metal, C.mist, 0, C.sand, C.teal, C.clay][i], stroke: foam ? C.plum : undefined });
      const m = (a + b) / 2; if (i === 4) { f.text(m, y + 48, n, { size: 17, weight: 600, fill: C.white, anchor: 'middle' }); f.text(m, y + 72, '15.20 ± 0.30', { size: 14, anchor: 'middle' }); }
      r += v;
    });
    const y2 = 372, z = linear(-0.6, 0.8, 330, 1096); f.path(`M${x(sum)},${y + H + 3} L${z(0)},${y2} H${z(gap)} L${x(22)},${y + H + 3} Z`, { fill: C.zone });
    // 小件名字用错开的引线
    const lab = [[0, 44], [1, 116], [2, 178], [3, 236], [5, 1000]];
    let acc = [0]; P.forEach(p => acc.push(acc.at(-1) + p[1]));
    lab.forEach(([i, tx]) => { const m = x((acc[i] + acc[i + 1]) / 2); f.path(`M${m},${y + H + 5} V${y + H + 14} L${tx},${y + H + 28} V${y + H + 34}`, { tone: 'gray', w: 1 }); f.text(tx, y + H + 50, P[i][0], { size: 13, weight: 600, anchor: 'middle' }); f.text(tx, y + H + 68, P[i][1].toFixed(2), { size: 13, anchor: 'middle' }); f.text(tx, y + H + 85, '± ' + P[i][2].toFixed(2), { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    f.rect(x(sum) + 1, y, x(22) - x(sum) - 1, H, { r: 3, fill: C.blue });
    // 放大
    f.axisX(y2 + 156, 330, 1096, z, [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map(v => [v, v === 0 ? '0' : v.toFixed(1).replace('-', '−')]));
    f.line(z(0), y2, z(0), y2 + 156, { tone: 'ink', w: 1.6 });
    [['As drawn', 'every part exactly nominal', gap], ['Everything against us', 'all tolerances at the bad end', gap - wc], ['A real batch, 3 sigma', 'root of the sum of squares', gap - rss]].forEach(([a, b, v], i) => { const yy = y2 + 10 + i * 48; f.text(24, yy + 16, a, { size: 15, weight: 600 }); f.text(24, yy + 34, b, { size: 13, fill: C.mut }); f.rect(Math.min(z(0), z(v)), yy + 4, Math.abs(z(v) - z(0)), 28, { r: 4, fill: i === 1 ? C.ink : C.blue }); f.text(v < 0 ? z(v) - 10 : z(v) + 10, yy + 23, (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2), { size: 15, weight: 600, anchor: v < 0 ? 'end' : undefined }); });
    f.text(24, y2 + 178, 'clearance left, mm', { size: 13, fill: C.mut });
  },
},
{
  name: 'snap-fit', w: 1120, h: 560,
  aria: 'A cantilever clip at three moments, entering, bent and locked, with the strain computed for two arm lengths; the longer arm that survives reopening is {accent}',
  tag: { en: 'Snap-fit · will the clip survive', zh: '卡扣 · 掰一次还是掰很多次' },
  cap: { en: 'Three positions of the same clip on one axis, then the one curve that decides it: strain falls with the square of the arm length. The two dashed limits are for a clip opened once and a clip opened often.', zh: '同一个卡扣的三个位置，再加一条决定它死活的曲线：应变按臂长的平方往下掉。两条虚线分别是只开一次和经常开的上限。' },
  draw(f) {
    const h = 1.2, u = 0.9, e = L => 1.5 * h * u / (L * L) * 100;
    f.title('Two millimetres longer, and the clip survives being opened', `PC/ABS arm ${h} mm thick, catch ${u} mm deep`);
    const S = 15, hat = f.hatch({ gap: 7, tone: 'mist', bg: C.mistT });
    const clip = (x, y, L, bend, inserted, name, note) => {
      const len = L * S, th = h * S, uu = u * S, yT = y;
      f.path(`M${x - 26},${yT - 34} h26 v${34} C${x + len * .45},${yT} ${x + len * .7},${yT + bend * .55} ${x + len},${yT + bend} L${x + len + 30},${yT + bend + 14 - 0} L${x + len + 30},${yT + bend + th} L${x + len},${yT + bend + th} C${x + len * .7},${yT + bend * .55 + th} ${x + len * .45},${yT + th} ${x},${yT + th} v34 h-26 Z`.replace(`L${x + len + 30},${yT + bend + 14}`, `L${x + len},${yT + bend - uu} L${x + len + 30},${yT + bend + 6}`), { fill: f.mix('clay', '#ffffff', .35), tone: 'ink', w: 1.6 });
      const wx = x + inserted; f.path(`M${wx},${yT - uu - 44} h26 v44 l-0,${uu} h-26 Z`.replace('l-0,', 'v'), { fill: hat, tone: 'ink', w: 1.6 });
      f.text(x - 26, y + 92, name, { size: 16, weight: 600 }); f.para(x - 26, y + 112, 196, note, { size: 13, fill: C.mut, lh: 18 });
    };
    clip(54, 204, 8, 0, 8 * S + 38, 'Enter', 'the ramp meets the edge of the wall');
    clip(284, 204, 8, u * S, 8 * S + 4, 'Bend', 'the arm gives way by the full catch depth');
    clip(514, 204, 8, 0, 8 * S - 27, 'Lock', 'it springs back; only a tool gets it out');
    // 曲线
    const x = linear(5, 14, 790, 1082), y = linear(0, 5, 400, 112);
    f.axisX(400, 790, 1082, x, [[6, 6], [8, 8], [10, 10], [12, 12], [14, 14]]); f.text(1082, 440, 'arm length, mm', { size: 13, fill: C.mut, anchor: 'end' });
    [0, 1, 2, 3, 4, 5].forEach(v => f.text(780, y(v) + 4.5, v + '%', { size: 12.5, fill: C.mut, anchor: 'end' }));
    [[3, 'opened once'], [1.8, 'opened often']].forEach(([v, t]) => { f.line(790, y(v), 1082, y(v), { tone: 'mut', dash: '5 4', w: 1.2 }); f.text(1082, y(v) - 7, t, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.curve(Array.from({ length: 46 }, (_, i) => { const L = 6 + i * 8 / 45; return [x(L), y(e(L))]; }), { tone: 'ink' });
    f.circle(x(8), y(e(8)), 6, { fill: C.white, stroke: C.ink, sw: 2 }); f.text(x(8) + 12, y(e(8)) + 2, `8 mm, ${e(8).toFixed(1)}%`, { size: 14, weight: 600 });
    f.circle(x(10), y(e(10)), 7, { fill: C.blue }); f.text(x(10) - 8, y(e(10)) + 24, `10 mm, ${e(10).toFixed(1)}%`, { size: 14, weight: 600, fill: C.blue, anchor: 'end' });
    // 公式条
    f.rect(24, 366, 700, 128, { r: 18, fill: C.zone });
    f.text(48, 400, 'strain at the root', { size: 13, fill: C.mut }); f.text(48, 444, 'ε = 1.5 × thickness × catch ÷ length²', { size: 24, weight: 600 });
    f.text(48, 474, `= 1.5 × ${h} × ${u} ÷ 10² = ${e(10).toFixed(2)}%. Thinning the arm helps in proportion; lengthening it helps by the square.`, { size: 13.5, fill: C.mut });
    f.foot('Straight arm of constant thickness. The limits are starting values for this resin family; the material sheet has the real ones.');
  },
},
{
  name: 'parting-line', w: 1120, h: 560,
  aria: 'Section of an injection mould closed and then open: cavity above, core below, the shell between them; the parting line is {accent}',
  tag: { en: 'Mould section · where the seam goes', zh: '模具剖面 · 合模线放哪' },
  cap: { en: 'Left is the mould closed with plastic in it, right is the moment it opens. The part has to stay on the core so the pins can push it off, which is why the inside has less draft than the outside.', zh: '左边是合模充满料的样子，右边是开模那一刻。零件得留在公模上，顶针才能把它顶出来，所以里面的拔模角比外面小。' },
  draw(f) {
    f.title('The seam sits on the back edge, where no thumb goes', 'back shell, two-plate mould, section across the short side');
    const h1 = f.hatch({ gap: 9, tone: 'mist', bg: C.mistT }), h2 = f.hatch({ gap: 9, angle: -45, tone: 'sage', bg: C.sageT });
    const shell = (x, y) => `M${x},${y} l10,-92 q3,-20 22,-20 h176 q19,0 22,20 l10,92 h-17 l-8,-86 q-2,-10 -12,-10 h-166 q-10,0 -12,10 l-8,86 z`;
    const cav = (x, y) => f.path(`M${x},${y} h54 l10,-92 q3,-20 22,-20 h176 q19,0 22,20 l10,92 h54 v-176 h-348 z`, { fill: h1, tone: 'ink', w: 1.5 });
    const core = (x, y) => f.path(`M${x},${y} h71 l8,-86 q2,-10 12,-10 h166 q10,0 12,10 l8,86 h71 v92 h-348 z`, { fill: h2, tone: 'ink', w: 1.5 });
    // 合模
    let x = 30, y = 340; cav(x, y); core(x, y); f.path(shell(x + 54, y), { fill: C.clay, tone: 'ink', w: 1.2 });
    f.path(`M${x + 160},${y - 176} h28 l-9,64 h-10 z`, { fill: C.clay, tone: 'ink', w: 1.2 });
    f.line(x - 6, y, x + 54, y, { tone: 'blue', w: 4 }); f.line(x + 294, y, x + 354, y, { tone: 'blue', w: 4 });
    f.leader(x + 336, y, 436, y + 34, 'Parting line', ['on the edge that', 'faces the wall'], { tone: 'blue' });
    f.leader(x + 184, y - 150, 436, y - 122, 'Gate', 'hidden by the label'); f.leader(x + 262, y - 58, 436, y - 40, 'Part, 2.4 mm', 'cools in about 14 s');
    f.text(x, 130, 'Closed', { size: 17, weight: 600 });
    // 开模
    x = 640; y = 372; f.text(x, 88, 'Open', { size: 17, weight: 600 });
    f.g({ transform: 'translate(0,-92)' }, () => cav(x, y)); core(x, y);
    f.path(shell(x + 54, y - 26), { fill: C.clay, tone: 'ink', w: 1.2 });
    [x + 110, x + 238].forEach(px => { f.rect(px - 6, y - 118, 12, 210, { fill: C.white, stroke: C.ink, sw: 1.4 }); f.arrow([[px, y + 128], [px, y + 98]], { tone: 'ink' }); });
    f.leader(x + 244, y + 60, 1004, y + 60, 'Ejector pins', 'four, inside'); f.pill(x + 174, y - 230, 'cavity, polished', { tone: 'white' }); f.pill(x + 174, y - 40, 'core', { tone: 'white' });
    f.text(1004, y - 134, 'Draft', { size: 14, weight: 600 }); f.text(1004, y - 114, 'drawn steeper', { size: 13, fill: C.mut }); f.text(1004, y - 96, '2° outside', { size: 13, fill: C.mut }); f.text(1004, y - 78, '1° inside', { size: 13, fill: C.mut });
    f.foot(['A texture needs more draft: about 1° extra for every 0.02 mm of depth, or the wall scuffs as it leaves.', 'Decide the seam before the shape is final. Moving it later means a new cavity block, not an edit.']);
  },
},
{
  name: 'gap-flush', w: 1120, h: 560,
  aria: 'Twelve gap measurements drawn as bars around the outline of the front face against the allowed band; one corner is out and is {accent}; a section shows what gap and flush mean',
  tag: { en: 'Gap and flush · measured around the edge', zh: '间隙与面差 · 绕一圈量' },
  cap: { en: 'Bars grow outward from the place where they were measured, so the bad corner is a location, not a row number in a table. The small section on the right is there because half the room mixes up gap and flush.', zh: '柱子从测量的位置往外长，坏的那个角是一个位置，不是表格里的一行。右边的小剖面是因为总有一半人分不清间隙和面差。' },
  draw(f) {
    const lim = 0.20, G = [['t', .2, .14], ['t', .5, .13], ['t', .8, .16], ['r', .22, .28], ['r', .5, .17], ['r', .78, .15], ['b', .8, .14], ['b', .5, .12], ['b', .2, .13], ['l', .78, .15], ['l', .5, .16], ['l', .22, .15]];
    const worst = G.reduce((a, g) => g[2] > a[2] ? g : a);
    f.title(`One corner is open by ${worst[2].toFixed(2)} mm, right next to a screw`, `glass-to-frame gap, limit ${lim.toFixed(2)}, twelve points on one DVT unit`);
    const X = 116, Y = 172, W = 470, H = 295, s = 230;
    f.rect(X, Y, W, H, { r: 28, fill: C.zone, stroke: C.ink, sw: 1.8 }); f.rect(X + 14, Y + 14, W - 28, H - 28, { r: 18, fill: C.white, stroke: C.line });
    f.path(`M${X},${Y - lim * s} H${X + W} M${X + W + lim * s},${Y} V${Y + H} M${X + W},${Y + H + lim * s} H${X} M${X - lim * s},${Y + H} V${Y}`, { tone: 'mut', w: 1.2, dash: '4 4' });
    G.forEach(([e, p, v]) => { const foc = v > lim, L = v * s, c = foc ? C.blue : C.sage, b = 26; let x, y, w, h, tx, ty;
      if (e === 't') { x = X + W * p - b / 2; y = Y - L; w = b; h = L; tx = x + b / 2; ty = Y + 34; } if (e === 'b') { x = X + W * p - b / 2; y = Y + H; w = b; h = L; tx = x + b / 2; ty = Y + H - 24; }
      if (e === 'r') { x = X + W; y = Y + H * p - b / 2; w = L; h = b; tx = X + W - 40; ty = y + 18; } if (e === 'l') { x = X - L; y = Y + H * p - b / 2; w = L; h = b; tx = X + 40; ty = y + 18; }
      f.rect(x, y, w, h, { r: 3, fill: c }); f.text(tx, ty, v.toFixed(2), { size: 14, weight: foc ? 600 : 400, fill: foc ? C.blue : C.ink, anchor: 'middle' }); });
    [[X + 32, Y + 32], [X + W - 32, Y + 32], [X + 32, Y + H - 32], [X + W - 32, Y + H - 32]].forEach(([x, y], i) => { f.circle(x, y, 7, { fill: C.white, stroke: C.rail }); f.path(`M${x - 3},${y - 3} l6,6 M${x + 3},${y - 3} l-6,6`, { tone: 'gray', w: 1.2 }); });
    f.text(X + W / 2, Y + H / 2 + 5, 'front face', { size: 14, fill: C.mut, anchor: 'middle' });
    // 定义剖面
    const sx = 716, sy = 236, hh = f.hatch({ gap: 7, tone: 'mist', bg: C.glass }); f.text(sx, 140, 'Gap is sideways, flush is in and out', { size: 16, weight: 600 });
    f.path(`M${sx},${sy} h150 q10,0 10,10 v92 h-160 z`, { fill: hh, tone: 'ink', w: 1.5 }); f.path(`M${sx + 200},${sy - 16} h170 v118 h-180 v-108 q0,-10 10,-10 z`, { fill: C.metal, tone: 'ink', w: 1.5 });
    f.text(sx + 60, sy + 128, 'glass', { size: 13.5, anchor: 'middle' }); f.text(sx + 290, sy + 128, 'aluminium frame', { size: 13.5, anchor: 'middle' });
    f.dim(sx + 160, sy + 70, sx + 190, sy + 70, '', { off: 0.001 }); f.text(sx + 175, sy + 128, 'gap', { size: 14, weight: 600, anchor: 'middle' });
    f.line(sx + 60, sy - 16, sx + 200, sy - 16, { tone: 'gray', dash: '3 3' }); f.dim(sx + 90, sy - 16, sx + 90, sy, '', { off: -0.001 }); f.text(sx + 52, sy - 5, 'flush', { size: 14, weight: 600, anchor: 'end' });
    [['Likely cause', 'the top-right screw goes in first and pulls the frame'], ['Check', 'tighten in a cross, then measure the same corner again'], ['If it stays', 'shim the frame locator by 0.10 and re-run five units']].forEach(([a, b], i) => { const y = 414 + i * 46; f.text(sx, y, a, { size: 14, weight: 600 }); f.para(sx + 102, y, 272, b, { size: 13.5, fill: C.mut, lh: 19 }); });
  },
},
{
  name: 'airflow-path', w: 1120, h: 580,
  aria: 'Back view of the body with the cover off: outside air crosses the sensor chamber in {accent} while warm air from the processor rises in its own channel behind a wall',
  tag: { en: 'Airflow · two streams that never meet', zh: '风道 · 两股气不碰面' },
  cap: { en: 'Follow the two streams with a finger: the {accent} one is room air on its way to the sensors, the clay one is warm air on its way out. The wall between them is what makes the readings honest. The {accent} line moves on the page.', zh: '用手指跟着两股气走：{强调}色是去找传感器的室内空气，陶土色是往外走的热气。中间那道隔墙决定了读数准不准。页面上{强调}线是会动的。' },
  draw(f) {
    f.title('The sensors breathe room air, never the processor’s', 'back cover removed, seen from behind');
    const k = 3.9, X = 24, Y = 112, W = 172 * k, H = 108 * k;
    f.rect(X, Y, W, H, { r: 36, fill: C.zone, stroke: C.rail, sw: 2 }); f.rect(X + 10, Y + 10, W - 20, H - 20, { r: 28, fill: C.white });
    // 隔墙
    const wx = X + 246; f.rect(wx, Y + 10, 9, H - 20, { fill: C.ink });
    // 进出风口
    for (let i = 0; i < 9; i++) f.rect(X + 58 + i * 17, Y + H - 13, 8, 16, { r: 4, fill: C.rail }); for (let i = 0; i < 8; i++) f.rect(X - 3, Y + 60 + i * 15, 16, 7, { r: 3.5, fill: C.rail });
    for (let i = 0; i < 16; i++) f.rect(wx + 62 + i * 20, Y - 3, 8, 16, { r: 4, fill: C.rail }); for (let i = 0; i < 16; i++) f.rect(wx + 62 + i * 20, Y + H - 13, 8, 16, { r: 4, fill: C.rail });
    const comp = (x, y, w, h, t, s, dark) => { f.rect(x, y, w, h, { r: 12, fill: dark || C.tealT, box: 1 }); f.text(x + w / 2, y + h / 2 + (s ? -2 : 5), t, { size: 14, weight: 600, anchor: 'middle' }); if (s) f.text(x + w / 2, y + h / 2 + 17, s, { size: 12.5, anchor: 'middle' }); };
    comp(X + 108, Y + 268, 122, 84, 'PM2.5', '25 mm fan'); comp(X + 108, Y + 166, 122, 60, 'CO₂', null); comp(X + 108, Y + 72, 122, 56, 'Temp, humidity', null);
    f.flow([[X + 66, Y + H + 24], [X + 66, Y + 100], [X - 22, Y + 100]], {}); f.arrow([[X + 66, Y + 310], [X + 106, Y + 310]], { tone: 'blue' });
    f.arrow([[X + 66, Y + 196], [X + 106, Y + 196]], { tone: 'blue' }); f.arrow([[X + 66, Y + 120], [X + 66, Y + 100], [X + 106, Y + 100]], { tone: 'blue' });
    comp(wx + 60, Y + 190, 132, 92, 'Processor', '2.5 W at most', C.clay); comp(wx + 214, Y + 236, 166, 122, 'Battery', '5,000 mAh', C.sandT); comp(wx + 60, Y + 306, 132, 52, 'Charger', '1.2 W', C.clay);
    [wx + 82, wx + 126, wx + 170].forEach(x => { f.arrow([[x, Y + 180], [x, Y + 30]], { tone: 'clay', w: 2.4 }); }); f.arrow([[wx + 126, Y + H + 24], [wx + 126, Y + 366]], { tone: 'clay', w: 2.4 });
    f.text(wx + 214, Y + 96, 'warm air rises', { size: 14, weight: 600, fill: C.clayD }); f.text(wx + 214, Y + 116, 'no fan needed here', { size: 13, fill: C.mut });
    const tx = 742; f.text(tx, 146, '+0.3 °C', { size: 44, weight: 600, fill: C.blue }); f.para(tx, 176, 340, 'at the temperature sensor with the wall, after two hours at full brightness', { size: 14, fill: C.mut, lh: 21 });
    f.line(tx, 232, 1096, 232); f.text(tx, 284, '+3.1 °C', { size: 44, weight: 600, fill: C.clayD }); f.para(tx, 314, 340, 'same test before the wall, when both streams shared the back cover', { size: 14, fill: C.mut, lh: 21 });
    f.line(tx, 370, 1096, 370); [['Wall', '2.3 mm rib, sealed to the cover with foam'], ['Inlet', 'bottom edge, facing away from the user'], ['Side vent', 'exhaust for the sensor side only']].forEach(([a, b], i) => { f.text(tx, 402 + i * 30, a, { size: 14, weight: 600 }); f.text(tx + 84, 402 + i * 30, b, { size: 13.5, fill: C.mut }); });
    f.text(tx, 520, 'Example readings from one test unit.', { size: 13, fill: C.mut });
  },
},
{
  name: 'fan-curve', w: 1120, h: 560,
  aria: 'Fan pressure against airflow with the resistance curves of a clean and a dusty filter; the operating point moves left, marked {accent}, and the lost airflow is bracketed',
  tag: { en: 'Fan curve · where the fan really runs', zh: '风扇曲线 · 实际落在哪一点' },
  cap: { en: 'The number on the fan’s label is the right-hand end of its curve, which no enclosure ever reaches. The fan runs where its curve crosses the resistance of the box, and dust moves that crossing.', zh: '风扇标签上的风量是曲线最右端，装进机箱后永远到不了。实际工作点是风扇曲线和机箱阻力的交点，积灰会把这个交点往左推。' },
  draw(f) {
    const P = q => 48 * (1 - (q / 40) ** 1.7), sys = k => q => k * q * q, solve = k => { let a = 0, b = 40; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; P(m) > sys(k)(m) ? a = m : b = m; } return (a + b) / 2; };
    const k1 = 0.036, k2 = 0.125, q1 = solve(k1), q2 = solve(k2), loss = Math.round((1 - q2 / q1) * 100);
    f.title(`Three months of dust costs ${loss}% of the air`, '60 mm fan in a small workstation, one speed, example curves');
    const x = linear(0, 42, 84, 760), y = linear(0, 52, 470, 100);
    [0, 10, 20, 30, 40, 50].forEach(v => { f.line(84, y(v), 760, y(v), { tone: 'line', w: 0.7 }); f.text(72, y(v) + 4.5, v, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.axisX(470, 84, 760, x, [0, 10, 20, 30, 40].map(v => [v, v])); f.text(760, 510, 'airflow, m³/h', { size: 13, fill: C.mut, anchor: 'end' }); f.text(24, 92, 'pressure, Pa', { size: 13, fill: C.mut });
    const curve = (fn, a, b, o) => f.curve(Array.from({ length: 50 }, (_, i) => { const q = a + (b - a) * i / 49; return [x(q), y(fn(q))]; }), o);
    curve(P, 0, 40, { tone: 'ink', w: 2.6 }); curve(sys(k1), 0, 35.5, { tone: 'teal', w: 2.4 }); curve(sys(k2), 0, 18.6, { tone: 'clay', w: 2.4 });
    f.text(x(7), y(P(7)) - 14, 'the fan', { size: 14, weight: 600 }); f.text(x(35.6) + 8, y(sys(k1)(35.5)) + 5, 'box, clean filter', { size: 14, weight: 600, fill: C.tealD }); f.text(x(18.6) + 9, y(sys(k2)(18.6)) + 1, 'box, dusty filter', { size: 14, weight: 600, fill: C.clayD });
    f.line(x(q1), y(P(q1)), x(q1), 470, { tone: 'gray', dash: '3 4' }); f.line(x(q2), y(P(q2)), x(q2), 470, { tone: 'blue', dash: '3 4', w: 1.4 });
    f.circle(x(q1), y(P(q1)), 7, { fill: C.white, stroke: C.ink, sw: 2.2 }); f.circle(x(q2), y(P(q2)), 8, { fill: C.blue });
    f.arrow([[x(q1) - 8, 446], [x(q2) + 6, 446]], { tone: 'blue' }); f.pill((x(q1) + x(q2)) / 2, 446, `−${(+q1.toFixed(1) - +q2.toFixed(1)).toFixed(1)} m³/h`, { tone: 'white', weight: 600 });
    const tx = 836; f.stat(tx, 158, q1.toFixed(1), 'm³/h', 'clean, day one', { size: 46 }); f.stat(tx, 258, q2.toFixed(1), 'm³/h', 'dusty, day ninety', { size: 46, fill: C.blue }); f.stat(tx, 358, '40', 'm³/h', 'on the label, open air', { size: 46 });
    f.line(tx, 408, 1096, 408); f.para(tx, 436, 256, ['Same fan, same speed, same noise.', 'Only the resistance changed.'], { size: 13.5, lh: 21, fill: C.mut });
    f.foot('Plan the heat sink for the dusty point, not the clean one. Doubling the filter area cuts its resistance to about a quarter.');
  },
},
{
  name: 'hinge-torque', w: 1120, h: 560,
  aria: 'Side view of the tilting screen beside a chart of torque against angle: hinge friction new and worn stays above the torque from gravity and a finger press; the worn line is {accent}',
  tag: { en: 'Hinge torque · holds after 10,000 turns', zh: '转轴扭矩 · 翻一万次还撑得住' },
  cap: { en: 'The hinge only has to beat two things: the weight of the screen and a finger on its top edge. The margin that matters is the worst one, flat on the desk after 10,000 cycles, and that is where the bracket is.', zh: '转轴只要赢两样东西：屏幕自身的重量，和按在上沿的一根手指。真正要看的是最差的那个余量：放平、而且翻过一万次之后，括线就标在那里。' },
  draw(f) {
    const m = 0.41, g = 9.81, L = 0.108, push = 1, T0 = 0.55, lo = 0.85, wear = 0.8, grav = a => m * g * (L / 2 * Math.cos(deg(a)) - 0.011 * Math.sin(deg(a))), need = a => grav(a) + push * L, worn = T0 * lo * wear;
    f.title('After 10,000 turns the hinge still holds against a finger', `body ${m * 1000} g, ${push} N tap on the top edge, hinge rated ${T0.toFixed(2)} N·m ± 15%`);
    // 侧视
    const hx = 118, hy = 410, k = 2.35, len = 108 * k, th = 22 * k;
    f.line(24, hy + 14, 430, hy + 14, { tone: 'gray', w: 1.5 });
    const slab = (a, o) => f.raw(`<rect x="0" y="${-th}" width="${len}" height="${th}" rx="9" fill="${o.fill}" stroke="${o.stroke}" stroke-width="1.5"${o.dash ? ' stroke-dasharray="4 4"' : ''} transform="translate(${hx},${hy}) rotate(${-a})"/>`);
    slab(0, { fill: 'none', stroke: C.rail, dash: 1 }); slab(35, { fill: 'none', stroke: C.rail, dash: 1 }); slab(75, { fill: C.shell, stroke: C.ink });
    f.circle(hx, hy, 8, { fill: C.white, stroke: C.ink, sw: 2 });
    f.path(`M${hx + 150},${hy} A150,150 0 0 0 ${hx + 150 * Math.cos(deg(75))},${hy - 150 * Math.sin(deg(75))}`, { tone: 'mut', w: 1.2 }); f.pill(hx + 150 * Math.cos(deg(56)), hy - 150 * Math.sin(deg(56)), '0 – 75°', { tone: 'white', weight: 600 });
    const cgx = hx + len / 2, cgy = hy - th / 2; f.arrow([[cgx, cgy], [cgx, hy + 62]], { tone: 'ink' }); f.text(cgx + 10, hy + 56, `weight ${(m * g).toFixed(1)} N`, { size: 13.5 });
    f.arrow([[hx + len - 8, hy - th - 48], [hx + len - 8, hy - th - 4]], { tone: 'ink' }); f.text(hx + len - 18, hy - th - 54, 'finger 1 N', { size: 13.5, anchor: 'middle' });
    // 图
    const x = linear(0, 75, 540, 960), y = linear(0, 0.7, 440, 104);
    [0, 0.2, 0.4, 0.6].forEach(v => { f.line(540, y(v), 960, y(v), { tone: 'line', w: 0.7 }); f.text(530, y(v) + 4.5, v ? v.toFixed(1) : '0', { size: 13, fill: C.mut, anchor: 'end' }); });
    f.axisX(440, 540, 960, x, [0, 15, 30, 45, 60, 75].map(v => [v, v + '°'])); f.text(960, 480, 'tilt from flat', { size: 13, fill: C.mut, anchor: 'end' }); f.text(498, 92, 'torque, N·m', { size: 13, fill: C.mut });
    const pts = fn => Array.from({ length: 31 }, (_, i) => [x(i * 2.5), y(fn(i * 2.5))]);
    f.rect(540, y(T0 * 1.15), 420, y(T0 * lo) - y(T0 * 1.15), { fill: C.sageT }); f.path(f.smooth(pts(need)) + ` L${x(75)},440 L${x(0)},440 Z`, { fill: C.sandT }); f.curve(pts(need), { tone: 'ink' }); f.curve(pts(grav), { tone: 'gray', w: 1.6 });
    f.line(540, y(worn), 960, y(worn), { tone: 'blue', w: 2.6 });
    f.text(972, y(T0) + 5, 'new hinge', { size: 14, weight: 600 }); f.text(972, y(worn) + 5, `worn, ${worn.toFixed(2)}`, { size: 14, weight: 600, fill: C.blue }); f.text(972, y(need(75)) - 4, 'weight + finger', { size: 14, weight: 600 }); f.text(972, y(grav(75)) + 8, 'weight alone', { size: 14, fill: C.mut });
    f.path(`M${x(3)},${y(worn) + 3} V${y(need(3)) - 3}`, { tone: 'blue', w: 2 }); f.text(x(3) + 10, y((worn + need(3)) / 2) + 5, `${(worn - need(0)).toFixed(3)} N·m left, the tightest spot`, { size: 13, weight: 600 });
    f.foot(`Too much friction is a fault as well: at ${(T0 * 1.15).toFixed(2)} N·m it takes ${(T0 * 1.15 / L).toFixed(1)} N at the top edge to move it, more than the ${(m * g).toFixed(1)} N the product weighs, so the base lifts first.`);
  },
},
{
  name: 'drop-test', w: 1120, h: 580,
  aria: 'Six drop orientations of the device above a floor line with pass or crack results, and the shock pulse for bare plastic against an edge with a rubber lip; the failing bottom edge is {accent}',
  tag: { en: 'Drop test · which face, how hard', zh: '跌落测试 · 哪个面、多大冲击' },
  cap: { en: 'Every drop is drawn in the pose it lands in, in the order it was done, so the report can be read without knowing the face codes. The pulse underneath explains the fix: same energy, a third more time to stop, a quarter off the peak.', zh: '每次跌落都按落地姿势画，按先后顺序排，不用记面的编号也看得懂。下面的脉冲解释了为什么这样改有用：能量一样，停下来的时间长三分之一，峰值就低四分之一。' },
  draw(f) {
    const h = 0.76, g = 9.81, v = Math.sqrt(2 * g * h), G = ms => Math.PI * v / (2 * g * ms / 1000), give = 1.3, t2 = 2 + 2 * give / v, a = G(2), b = G(t2);
    f.title('Five faces survive a desk-height fall; the bottom edge does not', `one DVT unit, ${h * 1000} mm onto steel, ${v.toFixed(1)} m/s at impact`);
    const fl = 268, cw = 178, k = 0.86, W = 172 * k, H = 108 * k, D = 22 * k;
    f.rect(24, fl, 1072, 7, { r: 3, fill: C.metal });
    const face = (x, y, foc) => { f.rect(x, y, W, H, { r: 11, fill: C.shell, stroke: foc ? C.blue : C.ink, sw: foc ? 2 : 1.5 }); f.rect(x + 7, y + 7, W - 14, H - 14, { r: 5, fill: f.mix('mist', '#ffffff', .3) }); };
    const T = [['Back', cx => { f.rect(cx - W / 2, fl - 26 - D, W, D, { r: 7, fill: C.shell, stroke: C.ink, sw: 1.5 }); f.rect(cx - W / 2 + 12, fl - 26 - D, W - 24, 3, { fill: C.rail }); }], ['Glass', cx => { f.rect(cx - W / 2, fl - 26 - D, W, D, { r: 7, fill: C.shell, stroke: C.ink, sw: 1.5 }); f.rect(cx - W / 2 + 12, fl - 29, W - 24, 3, { fill: C.rail }); }], ['Left edge', cx => f.g({ transform: `translate(${cx - H / 2},${fl - 26 - W})` }, () => { f.rect(0, 0, H, W, { r: 11, fill: C.shell, stroke: C.ink, sw: 1.5 }); f.rect(7, 7, H - 14, W - 14, { r: 5, fill: f.mix('mist', '#ffffff', .3) }); })], ['Right edge', cx => f.g({ transform: `translate(${cx - H / 2},${fl - 26 - W})` }, () => { f.rect(0, 0, H, W, { r: 11, fill: C.shell, stroke: C.ink, sw: 1.5 }); f.rect(7, 7, H - 14, W - 14, { r: 5, fill: f.mix('mist', '#ffffff', .3) }); })], ['Top edge', cx => face(cx - W / 2, fl - 26 - H)], ['Bottom edge', cx => { face(cx - W / 2, fl - 26 - H, 1); f.path(`M${cx - 30},${fl - 26} l7,-13 l-6,-9 l10,-15`, { tone: 'blue', w: 2.2 }); }]];
    T.forEach(([n, d], i) => { const cx = 24 + cw * i + cw / 2, foc = i === 5; d(cx); f.arrow([[cx, fl - 20], [cx, fl - 3]], { tone: foc ? 'blue' : 'ink' }); f.badge(cx - 58, fl + 34, i + 1, { tone: foc ? 'blue' : 'line' }); f.text(cx - 40, fl + 39, n, { size: 14.5, weight: 600 }); f.text(cx - 40, fl + 59, foc ? 'cracks at the clip' : 'no damage', { size: 13, fill: foc ? C.blue : C.mut, weight: foc ? 600 : 400 }); });
    const x = linear(0, 6, 84, 470), y = linear(0, 340, 520, 372);
    f.axisX(520, 84, 470, x, [0, 2, 4, 6].map(t => [t, t + ' ms'])); [100, 200, 300].forEach(t => { f.line(84, y(t), 470, y(t), { tone: 'line', w: 0.7 }); f.text(74, y(t) + 4.5, t + ' g', { size: 12.5, fill: C.mut, anchor: 'end' }); });
    const pulse = (ms, o) => f.curve(Array.from({ length: 30 }, (_, i) => [x(ms * i / 29), y(G(ms) * Math.sin(Math.PI * i / 29))]), o); pulse(t2, { tone: 'ink', w: 2.4 }); pulse(2, { tone: 'blue', w: 2.4 });
    f.text(x(1.75) + 4, y(252) + 5, `bare edge, ${a.toFixed(0)} g`, { size: 14, weight: 600, fill: C.blue }); f.text(x(2.45) + 6, y(b * .42), `with a rubber lip, ${b.toFixed(0)} g`, { size: 14, weight: 600 });
    f.text(560, 400, 'The fix', { size: 17, weight: 600 }); f.para(560, 426, 520, [`A 2 mm rubber lip gives way by ${give} mm. The edge then stops in ${t2.toFixed(1)} ms instead of 2.0,`, `and the peak falls from ${a.toFixed(0)} g to ${b.toFixed(0)} g: ${Math.round((1 - b / a) * 100)}% less, with nothing else changed.`], { size: 14, lh: 22 });
    f.para(560, 486, 520, ['Peak assumes a half-sine pulse and no bounce: π × speed ÷ (2 × g × duration).', 'Pulse length is measured with an accelerometer taped inside the shell.'], { size: 13, lh: 20, fill: C.mut });
  },
},
{
  name: 'seal-compression', w: 1120, h: 540,
  aria: 'Foam gasket squeezed 10, 30 and 60 percent in three sections, above a force curve with the working window tinted {accent}',
  tag: { en: 'Gasket compression · the working window', zh: '密封压缩 · 能用的那一段' },
  cap: { en: 'Three sections of the same gasket at the same scale, lined up with the same three points on the force curve. The window has two walls: too little leaks, too much never comes back.', zh: '同一条密封垫、同一比例的三个剖面，对应力曲线上的三个点。能用的那一段有两堵墙：压少了漏，压多了回不来。' },
  draw(f) {
    f.title('Squeeze the foam by a third: less leaks, more never springs back', '3.0 mm closed-cell foam between shell and frame');
    const F = c => 18 * (c / 100) / Math.pow(1 - c / 100, 2.4), hh = f.hatch({ gap: 8, tone: 'clay', bg: C.clayT });
    [[10, 'Leaks', 'touches the high spots only', 200], [30, 'Seals', 'follows the surface, still springy', 560], [60, 'Crushed', 'cells burst, a set of 1 mm stays', 920]].forEach(([c, t, s, cx], i) => {
      const H = 66 * (1 - c / 100), foc = i === 1, y0 = 232, w = 92 * (1 + c / 260), W = 300;
      f.path(`M${cx - W / 2},${y0} h${W} v34 h-${W} z`, { fill: hh, tone: 'ink', w: 1.5 }); f.path(`M${cx - W / 2},${y0 - H - 34} h${W} v34 h-${W} z`, { fill: C.metal, tone: 'ink', w: 1.5 });
      const b = 6 + c * .16; f.path(`M${cx - w / 2},${y0} C${cx - w / 2 - b},${y0 - H * .3} ${cx - w / 2 - b},${y0 - H * .7} ${cx - w / 2},${y0 - H} H${cx + w / 2} C${cx + w / 2 + b},${y0 - H * .7} ${cx + w / 2 + b},${y0 - H * .3} ${cx + w / 2},${y0} Z`, { fill: foc ? C.blue : C.sand });
      if (i === 0) [-30, 4, 32].forEach(d => f.path(`M${cx + d - 7},${y0 - H} q7,8 14,0 z`, { fill: C.white }));
      f.dim(cx + W / 2 - 34, y0 - H, cx + W / 2 - 34, y0, `${(3 * (1 - c / 100)).toFixed(1)}`, { off: 0.001 });
      f.text(cx, y0 + 64, t, { size: 18, weight: 600, anchor: 'middle', fill: foc ? C.blue : C.ink }); f.text(cx, y0 + 85, s, { size: 13.5, fill: C.mut, anchor: 'middle' });
    });
    const x = linear(0, 65, 110, 1010), y = linear(0, 100, 470, 340); f.rect(x(25), 340, x(40) - x(25), 130, { fill: C.tint });
    f.curve(Array.from({ length: 60 }, (_, i) => { const c = i * 61 / 59; return [x(c), y(F(c))]; }), { tone: 'ink', w: 2.4 });
    f.axisX(470, 110, 1010, x, [0, 10, 20, 30, 40, 50, 60].map(v => [v, v + '%'])); f.text(1022, 490, 'squeezed by', { size: 13, fill: C.mut });
    f.text(98, 356, 'force', { size: 13, fill: C.mut, anchor: 'end' }); f.text((x(25) + x(40)) / 2, 362, '25 to 40%', { size: 15, weight: 600, fill: C.blue, anchor: 'middle' });
    [10, 30, 60].forEach((c, i) => f.circle(x(c), y(F(c)), 7, { fill: i === 1 ? C.blue : C.white, stroke: i === 1 ? undefined : C.ink, sw: 2 }));
    f.text(x(1.5), 414, 'the clips must hold this force', { size: 13, fill: C.mut }); f.text(x(1.5), 432, 'along the whole edge', { size: 13, fill: C.mut });
    f.foot('Size the groove from the tolerance stack: the smallest and the largest gap must both land inside the window.');
  },
},
{
  name: 'cmf-board', w: 1120, h: 600,
  aria: 'Colour, material and finish board: four material swatches with their finish codes, and three colourways of the device, the launch colour in {accent}',
  tag: { en: 'CMF board · material, finish, colour', zh: 'CMF 板 · 材质、表面、颜色' },
  cap: { en: 'Swatches are big because this board is judged by eye, and every one carries the code the factory needs: a finish number, not an adjective. The colourways share every part except one, which is why the third is affordable.', zh: '色块做得大，因为这张板是用眼睛定的；每块都带工厂要的编号，写表面处理的代号，不写形容词。三个配色只差一个零件，所以第三个才做得起。' },
  draw(f) {
    f.title('Three colours, one tool: only the back shell changes', 'colour, material, finish, DVT proposal');
    const S = [['Front frame', 'Aluminium 6063', 'bead-blast #120, clear anodise', C.metal], ['Back shell', 'PC/ABS', 'VDI 24 texture, moulded colour', C.sage], ['Cover glass', '1.1 mm, coated', 'anti-glare, haze 6%', C.ink], ['Foot', 'Silicone, 60 Shore A', 'matt, post-cured', C.rubber]];
    S.forEach(([a, b, c, col], i) => {
      const x = 24 + i * 272, w = 256; f.rect(x, 96, w, 176, { r: 22, fill: col });
      const dark = i > 1;
      const R = rng(11 + i); if (i === 0) for (let j = 0; j < 320; j++) { const px = x + 10 + R() * (w - 20), py = 106 + R() * 156; f.circle(px, py, 0.9, { fill: j % 2 ? C.white : f.shade('metal', -.25) }); }
      if (i === 1) for (let j = 0; j < 300; j++) { const px = x + 12 + R() * (w - 24), py = 108 + R() * 152; f.path(`M${px.toFixed(1)},${py.toFixed(1)} l${(3 * Math.cos(j)).toFixed(1)},${(3 * Math.sin(j)).toFixed(1)}`, { tone: f.shade('sage', j % 2 ? .25 : -.16), w: 1.6 }); }
      if (i === 2) f.path(`M${x + 150},96 h84 q22,0 22,22 v40 L${x + 60},272 h-38 q-14,0 -19,-10 z`, { fill: C.darkbar });
      if (i === 3) [0, 1, 2, 3, 4].forEach(j => f.line(x + 28, 140 + j * 22, x + w - 28, 140 + j * 22, { tone: C.dark, w: 5, cap: 'round' }));
      f.text(x + 4, 300, a, { size: 16, weight: 600 }); f.text(x + 4, 322, b, { size: 14 }); f.text(x + 4, 342, c, { size: 13, fill: C.mut });
    });
    f.line(24, 370, 1096, 370);
    [['Moss', 'soft green, 70% of plan', C.sage, f.shade('sage', -.2)], ['Oat', 'warm white, 20% of plan', C.shell, C.rail], ['Signal', 'launch colour, 10% of plan', C.blue, C.blue]].forEach(([n, s, col, st], i) => {
      const x = 24 + i * 365, y = 396; f.rect(x + 16, y, 196, 124, { r: 16, fill: col, stroke: st, sw: 1 }); f.rect(x + 4, y + 9, 196, 124, { r: 16, fill: C.line, stroke: C.rail, sw: 1 }); f.rect(x + 13, y + 18, 178, 106, { r: 9, fill: C.ink });
      f.text(x + 32, y + 80, '612', { size: 32, weight: 600, fill: C.white }); f.text(x + 90, y + 80, 'ppm', { size: 13, fill: C.darkmut });
      f.text(x + 230, y + 62, n, { size: 18, weight: 600, fill: i === 2 ? C.blue : C.ink }); f.para(x + 230, y + 84, 112, s, { size: 13, fill: C.mut, lh: 18 });
    });
    f.foot('Approve against a physical chip under D65 light. A screen is a description of a colour, not the colour.', { y: 578 });
  },
},
{
  name: 'assembly-line', w: 1120, h: 560,
  aria: 'Eight assembly stations as bars of seconds against the takt line; station five exceeds it and is {accent}, setting the output of the whole line',
  tag: { en: 'Assembly line · one station sets the pace', zh: '装配线 · 一个工位定全线速度' },
  cap: { en: 'Bars are seconds per unit, the line is the pace we need. Everything under the line is waiting time, so the only bar worth shortening is the one that pokes through.', zh: '柱子是每台要几秒，横线是需要的节拍。线以下的空白都是等待，所以值得缩短的只有冒出头的那一根。' },
  draw(f) {
    const takt = 45, S = [['Frame', 'glue, press', 38], ['Display', 'connect, tape', 41], ['Board', '4 screws', 33], ['Battery', 'route, plug', 29], ['Sensors', '3 plugs, foam', 58], ['Close', '6 clips, 4 screws', 36], ['Test', 'fixture, scan', 44], ['Pack', 'wipe, box, label', 40]], m = Math.max(...S.map(s => s[2])), tot = S.reduce((a, s) => a + s[2], 0);
    f.title(`Station 5 holds the line to ${Math.floor(3600 / m)} units an hour; the plan needs ${Math.floor(3600 / takt)}`, `eight people, ${tot} seconds of work in each unit`);
    const y = linear(0, 64, 372, 104), cw = 124, x0 = 98;
    S.forEach(([a, b, t], i) => { const x = x0 + i * cw + 14, w = cw - 28, foc = t > takt; f.rect(x, y(takt), w, y(0) - y(takt), { r: 8, fill: C.sageT }); f.rect(x, y(t), w, y(0) - y(t), { r: 8, fill: foc ? C.blue : C.sage }); f.text(x + w / 2, y(t) + 30, t + ' s', { size: 17, weight: 600, fill: foc ? C.white : C.ink, anchor: 'middle' }); f.badge(x + w / 2, 398, i + 1, { tone: foc ? 'blue' : 'line' }); f.text(x + w / 2, 430, a, { size: 14.5, weight: 600, anchor: 'middle' }); f.text(x + w / 2, 450, b, { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    f.line(76, y(takt), 1096, y(takt), { tone: 'ink', w: 1.8 }); f.text(24, y(takt) - 4, 'takt', { size: 14, weight: 600 }); f.text(24, y(takt) + 16, takt + ' s', { size: 14 });
    f.line(76, 372, 1096, 372, { tone: 'gray', w: 1.2 });
    f.line(24, 476, 1096, 476); [['Move the foam to station 4', `5 drops to ${58 - 15} s, 4 rises to ${29 + 15} s`], ['Cost', 'a tray and one afternoon'], ['New output', `${Math.floor(3600 / Math.max(44, 43))} units an hour, limited by 4 and 7`]].forEach(([a, b], i) => { const x = [24, 440, 720][i]; f.text(x, 504, a, { size: 15, weight: 600 }); f.text(x, 526, b, { size: 13.5, fill: C.mut }); });
  },
},
{
  name: 'tooling-timeline', w: 1120, h: 560,
  aria: 'Mould trials T0, T1 and T2 on a twelve-week ruler, each with a drawing of the shot and what was wrong with it; the T1 decision is {accent}',
  tag: { en: 'Tooling trials · T0 to texture', zh: '试模 · 从 T0 到咬花' },
  cap: { en: 'Each trial is shown as the part that came out, with its fault drawn on it. The {accent} marker is the meeting that matters: after T1 the steel is hardened, and a change means welding.', zh: '每次试模画的是当时打出来的零件，毛病直接画在零件上。{强调}色标的是最要紧的那次会：T1 之后钢要淬火，再改就得烧焊。' },
  draw(f) {
    f.title('Say yes or no at T1; after that the steel is hard', 'back shell mould, weeks from the signed drawing');
    const x = linear(0, 12, 24, 1096), y = 150; f.axisX(y + 40, 24, 1096, x, Array.from({ length: 13 }, (_, i) => [i, i === 0 ? '' : i === 12 ? '' : i]));
    f.text(24, y + 60, 'week 0', { size: 12.5, fill: C.mut }); f.text(1096, y + 60, '12', { size: 12.5, fill: C.mut, anchor: 'end' });
    [[0, 1, 'Flow study', C.mistT], [1, 5, 'Cut steel, spark, polish', C.mist], [5.5, 7, 'Fix, re-cut', C.sand], [7.5, 9, 'Harden, texture', C.clay], [9.5, 11, 'Pilot run', C.sage]].forEach(([a, b, t, c]) => { f.rect(x(a) + 2, y, x(b) - x(a) - 4, 34, { r: 9, fill: c, box: 1 }); f.text(x(a) + 12, y + 22, t, { size: 13, weight: 600 }); });
    const shell = (cx, cy, short) => f.path(short ? `M${cx - 90},${cy + 56} v-88 q0,-22 22,-22 h96 q-14,20 4,40 q16,18 -2,40 q-8,14 4,30 z` : `M${cx - 90},${cy + 56} v-88 q0,-22 22,-22 h136 q22,0 22,22 v88 q0,12 -12,12 h-156 q-12,0 -12,-12 z`, { fill: f.mix('clay', '#ffffff', .42), tone: 'ink', w: 1.6 });
    const T = [[5.25, 'T0', 'does it fill?', ['Short on one side.', 'Gate moved 6 mm, vent added.'], 190, 1], [7.25, 'T1', 'is it the right shape?', ['Two clips too weak.', 'Arms cut from 1.0 to 1.2 mm.'], 560, 0], [9.25, 'T2', 'is it good enough to sell?', ['Texture even, no flash.', '50 shots measured, all in.'], 930, 0]];
    T.forEach(([w, n, q, s, cx, short], i) => {
      const foc = i === 1, cy = 330; f.path(`M${x(w)},${y + 17} V${y + 70} ${''}`, { tone: foc ? 'blue' : 'gray', w: foc ? 2 : 1.2 }); f.arrow([[x(w), y + 66], [x(w), y + 82], [cx, y + 82], [cx, y + 108]], { tone: foc ? 'blue' : 'gray' }); f.circle(x(w), y + 17, 11, { fill: foc ? C.blue : C.white, stroke: foc ? undefined : C.ink, sw: 1.8 });
      shell(cx, cy, short);
      if (i === 0) f.path(`M${cx + 34},${cy - 54} h34 q22,0 22,22 v88 q0,12 -12,12 h-44`, { tone: 'gray', w: 1.2, dash: '4 4' });
      if (i === 1) [-34, 22].forEach(d => f.path(`M${cx + d},${cy - 34} q5,32 0,66`, { tone: f.shade('clay', -.12), w: 7 }));
      if (i === 2) { const R = rng(5); for (let j = 0; j < 170; j++) f.circle(cx - 80 + R() * 160, cy - 44 + R() * 102, 1.1, { fill: C.mut }); }
      f.text(cx - 90, cy + 98, n, { size: 26, weight: 600, fill: foc ? C.blue : C.ink }); f.text(cx - 48, cy + 97, q, { size: 15, weight: 600 }); s.forEach((l, j) => f.text(cx - 90, cy + 124 + j * 20, l, { size: 13.5, fill: C.mut }));
    });
    f.foot('Before hardening, removing steel is a day and adding steel is a weld. Leave ribs and clips “steel safe”: a little thin, so the fix is always a cut.');
  },
},
{
  name: 'stress-strain', w: 1120, h: 540,
  aria: 'Stress against strain for ABS, PC/ABS and PC; the clip works at 1.6 percent, marked {accent}, well before the PC/ABS curve bends over',
  tag: { en: 'Stress and strain · where the part works', zh: '应力应变 · 零件工作在哪一点' },
  cap: { en: 'Most people read the peak of the curve. The useful point is on the left, where the part actually lives, and the distance from there to the bend is the safety you have.', zh: '多数人看的是曲线最高点。有用的是左边那个点，也就是零件平时待的地方；从那里到曲线拐弯的距离，才是手里的余量。' },
  draw(f) {
    f.title('The clip works at 1.6%; the plastic gives in near 4.5%', 'tensile curves at 23 °C, dry, typical shapes for each family');
    const mk = (E, sy, ey, sb, eb) => e => { if (e <= ey) { const n = E * ey / 100 / sy; return sy * (1 - Math.pow(1 - e / ey, n)); } const t = (e - ey) / (eb - ey); const q = Math.min(1, t * 1.15); return sy - (sy - sb) * q * q * (3 - 2 * q); };
    const M = [['PC', mk(2350, 63, 6.1, 53, 14), 12, 1], ['PC/ABS', mk(2400, 55, 4.5, 45, 14), 12, 2], ['ABS', mk(2250, 43, 2.8, 34, 10), 9.6, 1]];
    const x = linear(0, 12, 84, 780), y = linear(0, 70, 450, 100);
    [0, 20, 40, 60].forEach(v => { f.line(84, y(v), 780, y(v), { tone: 'line', w: 0.7 }); f.text(72, y(v) + 4.5, v, { size: 13, fill: C.mut, anchor: 'end' }); }); f.text(24, 92, 'stress, MPa', { size: 13, fill: C.mut });
    f.axisX(450, 84, 780, x, [0, 2, 4, 6, 8, 10, 12].map(v => [v, v + '%'])); f.text(780, 490, 'strain', { size: 13, fill: C.mut, anchor: 'end' });
    f.rect(x(0), y(70), x(1.8) - x(0), 450 - y(70), { fill: C.sageT }); 
    M.forEach(([n, fn, end, w]) => { f.curve(Array.from({ length: 70 }, (_, i) => { const e = end * i / 69; return [x(e), y(fn(e))]; }), { tone: { PC: 'teal', ABS: 'sand' }[n] || 'ink', w: w === 2 ? 3 : 2.2 }); f.text(x(end) + 10, y(fn(end)) + 5, n, { size: 15, weight: w === 2 ? 600 : 400, fill: { PC: C.tealD, ABS: C.sandD }[n] || C.ink }); });
    const s = M[1][1]; f.line(x(1.62), y(s(1.62)), x(1.62), 450, { tone: 'blue', dash: '3 4', w: 1.4 }); f.circle(x(1.62), y(s(1.62)), 8, { fill: C.blue });
    f.text(x(1.62) + 18, y(s(1.62)) + 22, `clip, ${s(1.62).toFixed(0)} MPa`, { size: 15, weight: 600, fill: C.blue }); f.circle(x(4.5), y(55), 6, { fill: C.white, stroke: C.ink, sw: 2 }); f.text(x(4.5), y(55) + 28, 'yield, 55 MPa', { size: 14, weight: 600, anchor: 'middle' });
    f.text(x(0.9), y(66), 'springs back', { size: 13, fill: C.sageD, anchor: 'middle' });
    const tx = 880; f.stat(tx, 158, (55 / s(1.62)).toFixed(1) + '×', '', 'stress margin to yield', { size: 50 }); f.stat(tx, 266, '2.8×', '', 'strain margin to yield', { size: 50 }); f.line(tx, 316, 1096, 316); f.para(tx, 344, 216, 'Quote the strain margin. Near the bend the curve goes flat, and stress stops telling you anything.', { size: 13.5, lh: 21, fill: C.mut });
    f.foot('At 60 °C these peaks drop by roughly a quarter. If the clip sits next to the processor, read the hot curve, not this one.');
  },
},
{
  name: 'tip-over', w: 1120, h: 530,
  aria: 'The device on its stand seen from the side with a short and a long foot; the line from the centre of gravity to the rear edge shows the push it can take, the longer foot is {accent}',
  tag: { en: 'Stability · how hard a push tips it', zh: '稳定性 · 多大力会推倒' },
  cap: { en: 'Everything hangs on one short distance: from the line under the centre of gravity to the edge it would tip over. Make that twice as long and it takes twice the push. The arrow lengths are drawn to that scale.', zh: '全靠一小段距离：重心正下方到翻倒支点有多远。这段长一倍，能承受的推力就大一倍。推力箭头也是按这个比例画的。' },
  draw(f) {
    const m = 0.41, g = 9.81, a = 75, L = 108, D = 22, hTop = L * Math.sin(deg(a)) + D * Math.cos(deg(a)) / 2, push = d => m * g * d / hTop;
    const d1 = 24, d2 = 48; f.title('24 mm more foot, twice the push before it goes over', `side view, screen at its steepest, ${m * 1000} g`);
    const k = 2.7, base = 424, draw = (hx, d, foc) => {
      const c = Math.cos(deg(a)), s = Math.sin(deg(a)), cgx = hx - (L / 2 * c - D / 2 * s) * k * -1, cgy = base - 12 - (L / 2 * s + D / 2 * c) * k, edge = cgx + d * k;
      f.raw(`<rect x="0" y="${-D * k}" width="${L * k}" height="${D * k}" rx="10" fill="${C.shell}" stroke="${C.ink}" stroke-width="1.6" transform="translate(${hx},${base - 12}) rotate(${-a})"/>`);
      f.rect(hx - 60, base - 12, edge - hx + 60, 12, { r: 4, fill: foc ? C.blue : C.ink });
      f.path(`M${cgx},${cgy} V${base + 24}`, { tone: 'mut', w: 1.2, dash: '5 4' }); f.circle(cgx, cgy, 9, { fill: C.white, stroke: C.ink, sw: 1.8 }); f.path(`M${cgx},${cgy} v-9 a9,9 0 0 1 9,9 z M${cgx},${cgy} v9 a9,9 0 0 1 -9,-9 z`, { fill: C.ink });
      f.poly([[edge, base + 2], [edge - 9, base + 17], [edge + 9, base + 17]], { close: true, fill: C.ink });
      f.dim(cgx, base + 12, edge, base + 12, `${d}`, { off: 28, tone: foc ? 'blue' : 'mut', size: 15, weight: 600 });
      const tx = hx + (L * c - D * s) * k, ty = base - 12 - L * s * k + 6, F = push(d); f.arrow([[tx - 8 - F * 62, ty], [tx - 8, ty]], { tone: foc ? 'blue' : 'ink', w: 3 }); f.text(tx - 14 - F * 62, ty + 7, F.toFixed(1) + ' N', { size: 24, weight: 600, fill: foc ? C.blue : C.ink, anchor: 'end' });
      return edge;
    };
    f.line(24, base, 760, base, { tone: 'gray', w: 1.5 }); f.text(196, 110, 'Short foot', { size: 16, weight: 600 }); f.text(560, 110, 'Long foot', { size: 16, weight: 600, fill: C.blue });
    draw(222, d1, 0); draw(582, d2, 1);
    const tx = 836; f.text(tx, 132, 'what pushes a desk device', { size: 13, fill: C.mut }); const R = [['a tap on the glass', 0.5], ['pressing the top edge', 1.0], ['a cable pulled sideways', 1.6], ['a sleeve or a cat', 3]], z = linear(0, 3.2, 0, 256);
    R.forEach(([t, n], i) => { const y = 160 + i * 58; f.text(tx, y + 6, t, { size: 14 }); f.text(1096, y + 6, n.toFixed(1) + ' N', { size: 14, weight: 600, anchor: 'end' }); f.rect(tx, y + 16, z(n), 9, { r: 4.5, fill: C.sand }); });
    R.forEach((_, i) => { const y = 180 + i * 58; f.line(tx + z(push(d1)), y - 8, tx + z(push(d1)), y + 9, { tone: 'ink', w: 2 }); f.line(tx + z(push(d2)), y - 8, tx + z(push(d2)), y + 9, { tone: 'blue', w: 2.4 }); });
    f.text(tx + z(push(d1)), 384, 'short', { size: 13, weight: 600, anchor: 'middle' }); f.text(tx + z(push(d2)), 384, 'long', { size: 13, weight: 600, fill: C.blue, anchor: 'middle' });
    f.text(tx, 412, 'marks: where each foot gives up', { size: 13, fill: C.mut }); f.foot(`Push = weight × distance ÷ height of the push. Moving the centre of gravity 30 mm down the leaning body adds ${(30 * Math.cos(deg(a))).toFixed(0)} mm of distance for free.`);
  },
},
{
  name: 'viewing-geometry', w: 1120, h: 560,
  aria: 'A seated person looking down at the screen on a desk: eye height, distance and the tilt that makes the screen face the eye, with the smallest readable digit computed; the line of sight is {accent}',
  tag: { en: 'Viewing geometry · tilt and digit size', zh: '观看几何 · 倾角和字高' },
  cap: { en: 'Eye height and desk distance give the tilt; the length of the line of sight gives the smallest digit. Two tape-measure numbers replace a week of arguing about font size.', zh: '眼睛高度和离桌距离定出倾角，视线长度定出最小字高。拿卷尺量两个数，就不用为字号争一个星期。' },
  draw(f) {
    const E = 450, X = 600, cz = 55, dz = E - cz, dist = Math.hypot(X, dz), down = Math.atan2(dz, X) * 180 / Math.PI, tilt = 90 - down, ch = dist * Math.tan(deg(20 / 60)), px = ch / (154.2 / 1024);
    f.title(`At ${tilt.toFixed(0)}° the screen faces your eyes; upright it faces your chest`, 'seated at a desk, side view to scale, millimetres');
    const k = 0.72, by = 448, ex = 196, ey = by - E * k, sx = ex + X * k, sy = by - cz * k;
    f.rect(ex + 60, by, 510, 12, { r: 4, fill: C.wood }); f.rect(ex + 530, by + 12, 12, 60, { fill: f.shade('wood', -.12) });
    // 人
    f.path(`M${ex - 6},${ey - 40} c-52,-10 -78,28 -70,64 c4,22 16,30 18,48 l-6,34 h70 l0,-30 c18,2 26,-4 25,-18 c10,-4 6,-10 4,-16 c8,-4 4,-10 -2,-20 c-6,-10 -3,-14 -5,-26 c-3,-20 -14,-32 -30,-36 z`, { fill: C.skin });
    f.path(`M${ex - 64},${ey + 100} C${ex - 112},${ey + 118} ${ex - 128},${ey + 160} ${ex - 132},${ey + 230} L${ex - 136},${by + 72} H${ex + 22} L${ex + 26},${ey + 200} C${ex + 28},${ey + 140} ${ex + 20},${ey + 112} ${ex + 4},${ey + 100} Z`, { fill: C.mist });
    f.path(`M${ex - 22},${ey + 152} L${ex + 4},${by - 60} L${ex + 118},${by - 14}`, { stroke: f.shade('mist', -.16), w: 26 });
    f.circle(ex, ey, 4.5, { fill: C.ink });
    const c = Math.cos(deg(tilt)), s = Math.sin(deg(tilt)), hl = 54 * k; f.raw(`<rect x="${-hl}" y="0" width="${hl * 2}" height="${22 * k}" rx="4" fill="${C.ink}" transform="translate(${sx},${sy - 4}) rotate(${-tilt})"/>`);
    f.line(ex + 7, ey + 4, sx - 6, sy - 9, { tone: 'blue', w: 2.2 }); f.line(ex + 6, ey, sx + 30, ey, { tone: 'gray', dash: '5 4' });
    f.path(`M${ex + 110},${ey} A110,110 0 0 1 ${ex + 110 * Math.cos(deg(down))},${ey + 110 * Math.sin(deg(down))}`, { tone: 'mut', w: 1.2 }); f.text(ex + 118, ey + 44, `${down.toFixed(0)}° down`, { size: 14, weight: 600 });
    f.pill((ex + sx) / 2 + 26, (ey + sy) / 2 + 12, `${dist.toFixed(0)} mm`, { tone: 'blue', weight: 600 });
    f.dim(sx + 92, ey, sx + 92, by, `${E}`, { off: 0.001 }); f.dim(ex, by + 40, sx, by + 40, `${X}`, { off: 0.001 });
    f.path(`M${sx + 34},${by} A64,64 0 0 0 ${sx - 30 + 64 * c},${by - 64 * s}`, { tone: 'mut', w: 1.2 }); f.text(sx + 34, sy + 16, `${tilt.toFixed(0)}°`, { size: 16, weight: 600 });
    const tx = 800; f.stat(tx, 158, tilt.toFixed(0) + '°', '', 'tilt from the desk that puts the screen square to the line of sight', { size: 58, w: 290 });
    f.stat(tx, 290, ch.toFixed(1), 'mm', `smallest digit people read without leaning in: 20 minutes of arc at ${dist.toFixed(0)} mm`, { size: 58, w: 290 });
    f.stat(tx, 436, Math.ceil(px), 'px', 'the same digit on this 1024 × 600 panel', { size: 58, w: 290 });
  },
},
];
