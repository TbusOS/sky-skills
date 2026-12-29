import { C, tw, linear, log10, contour } from '../scripts/figkit.mjs';
import { counter, iso, rr, mat } from './_props.mjs';

// 外壳和工艺:温度、装箱、工艺选择、圆角。温度、箱数、交点都在代码里算,换成自己的数就能重画。

// ── 这份文件自己用的小工具 ──────────────────────────────────────────────────
const rad = d => d * Math.PI / 180, r1 = v => Math.round(v * 10) / 10, xy = p => p.map(r1).join(','), poly = (q, close = true) => 'M' + q.map(xy).join(' L') + (close ? ' Z' : '');
const comma = v => Math.round(v).toLocaleString('en-US');
/** 圆弧上的一串点,角度按数学方向(逆时针),画布 y 朝下。 */
const arcPts = (cx, cy, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = rad(a0 + (a1 - a0) * i / n); return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; });
/** 解 g(x) = 0,g 在 [a, b] 上单调。 */
const solve = (g, a, b) => { const s = Math.sign(g(a)); for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Math.sign(g(m)) === s) a = m; else b = m; } return (a + b) / 2; };

export default [
{
  name: 'thermal-map', w: 1120, h: 544,
  aria: 'Two temperature maps of the same back plate, without and with a graphite sheet; bands run from cool blue to warm red and the design target is drawn as an accent contour that disappears on the right',
  tag: { en: 'Temperature map · solved, not painted', zh: '温度图 · 解出来的，不是涂出来的' },
  cap: { en: 'Both maps are the steady-state heat equation on a grid: same chips, same watts, only the sheet conducts better. The one line that matters is the target we set, 48 °C; on the right it is gone, and that is the whole argument.', zh: '两张图都是在网格上解稳态导热方程得到的：芯片一样、瓦数一样，只是右边多贴了一层导热片。要看的只有一条线：我们自己定的 48 °C 目标。右边没有这条线了，这就是全部论据。' },
  draw(f) {
    const NX = 57, NY = 45, amb = 25, src = [[15, 16, 9, 9, 3.4, 'Processor'], [31, 12, 6, 7, 0.8, 'Memory'], [38, 29, 8, 7, 1.3, 'Power']], limit = 48;
    const solve = (cond) => { const T = Array.from({ length: NY }, () => Array(NX).fill(amb + 8)), hc = 1.37e-4, q = Array.from({ length: NY }, () => Array(NX).fill(0)); src.forEach(([x, y, w, h, p]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) q[j][i] = p / (w * h); }); for (let it = 0; it < 2600; it++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let s = 0, n = 0; if (i) { s += T[j][i - 1]; n++; } if (i < NX - 1) { s += T[j][i + 1]; n++; } if (j) { s += T[j - 1][i]; n++; } if (j < NY - 1) { s += T[j + 1][i]; n++; } const g = n * cond + hc, v = (s * cond + hc * amb + q[j][i]) / g; T[j][i] += 1.88 * (v - T[j][i]); } return T; };
    const A = solve(0.045), B = solve(0.145), mx = t => Math.max(...t.flat()), a = mx(A), b = mx(B), lo = Math.floor(Math.min(...A.flat()) / 2) * 2, hi = Math.ceil(a / 2) * 2;
    f.title(`A graphite sheet brings the hot spot from ${Math.round(a)} °C down to ${Math.round(b)}`, `back plate of a small computer, 150 × 120 mm, ${src.reduce((s, r) => s + r[4], 0).toFixed(1)} W, room at ${amb} °C, simulated`);
    const map = (T, x, y, w, name, note, max) => {
      const h = w * 120 / 150, px = (i, j) => [x + i / (NX - 1) * w, y + j / (NY - 1) * h], box = `M${x + 14},${y} h${w - 28} q14,0 14,14 v${h - 28} q0,14 -14,14 h${-(w - 28)} q-14,0 -14,-14 v${-(h - 28)} q0,-14 14,-14 Z`;
      f.clip('b' + x, box, () => { f.rect(x, y, w, h, { fill: f.ramp('heat', 0) }); for (let t = lo; t < hi; t += 2) { const d = contour(T, t, px); if (d) f.path(d, { fill: f.ramp('heat', (t - lo + 1) / (hi - lo)) }); } });
      const lim = contour(T, limit, px); if (lim) f.path(lim, { tone: 'white', w: 5 }), f.path(lim, { tone: 'blue', w: 2.6 });
      src.forEach(([i, j, ww, hh]) => { const [p, q] = px(i - .5, j - .5), [r, s] = px(i + ww - .5, j + hh - .5); f.rect(p, q, r - p, s - q, { r: 4, fill: 'none', stroke: C.ink, sw: 1.2, dash: '4 3' }); });
      f.path(box, { tone: 'ink', w: 1.4 });
      f.text(x, y - 34, name, { size: 17, weight: 600 }); f.text(x, y - 14, note, { size: 13.5, fill: C.mut });
      const jm = T.findIndex(r => Math.max(...r) === max), im = T[jm].indexOf(max), [p, q] = px(im, jm); f.circle(p, q, 4.5, { fill: C.white, stroke: C.ink, sw: 1.6 }); f.pill(p, q - 23, `${Math.round(max)} °C`, { size: 15, weight: 600, h: 27, pad: 11 });
      return h;
    };
    const w = 420, y = 146, h = map(A, 24, y, w, 'Steel plate alone', 'heat piles up under the processor', a); map(B, 472, y, w, 'With a graphite sheet', 'same heat, spread over the whole plate', b);
    // 色标
    const x = 936, sy = linear(lo, hi, y + h, y); for (let t = lo; t < hi; t += 2) f.rect(x, sy(t + 2), 26, sy(t) - sy(t + 2) + .4, { fill: f.ramp('heat', (t - lo + 1) / (hi - lo)) });
    for (let t = Math.ceil(lo / 10) * 10; t <= hi; t += 10) if (Math.abs(t - limit) > 2.5) f.text(x + 36, sy(t) + 4.5, `${t} °C`, { size: 13, fill: C.mut });
    f.line(x - 8, sy(limit), x + 34, sy(limit), { tone: 'blue', w: 2.6 }); f.text(x + 40, sy(limit) + 5, `${limit} °C`, { size: 14, weight: 600, fill: C.blue }); f.text(x + 40, sy(limit) + 23, 'design target', { size: 13, fill: C.blue });
    f.foot(['Dashed boxes are the chips on the other side of the plate. The solver is in the source: change a wattage and both maps move.']);
  },
},
{
  name: 'pack-out', w: 1120, h: 560,
  aria: 'One gift box, a carton of eight, a pallet and a container drawn at growing scale with counts between them; the row lost when the box grows one centimetre is the accent',
  tag: { en: 'Pack-out · one box to one container', zh: '装箱推算 · 从一盒到一柜' },
  cap: { en: 'Four sizes of the same decision. Counts are divided out from the box dimensions, so the last line answers the real question: how much freight does one more centimetre of box height add to each unit?', zh: '同一个决定的四个尺度。数量都由彩盒尺寸除出来，所以最后一句能回答真正的问题：盒子高一厘米，海运要多付多少。' },
  draw(f) {
    const box = [294, 194, 120], calc = z => { const c = [2 * box[0] + 12, 2 * box[1] + 12, 2 * z + 16], per = 5, layers = Math.floor((1800 - 150) / c[2]), pal = per * layers * 8; return { c, per, layers, pal, cont: pal * 20 }; }, a = calc(box[2]), b = calc(box[2] + 10), lost = a.cont - b.cont;
    f.title(`One centimetre taller, and ${lost} units miss the boat`, `gift box ${box.join(' × ')} mm, cartons of eight, pallets stacked to 1.8 m, 40-foot high cube`);
    const card = mat(f, 'wood'), card2 = mat(f, f.shade('wood', -.1)), hot = { z: C.blue, y: f.shade('blue', -.12), x: f.shade('blue', -.28), s: C.white }, wood = mat(f, f.shade('wood', -.28));
    // 1 彩盒
    let I = iso(f, 146, 318, .36); I.box(0, 0, 0, ...box, mat(f, 'teal'), 6); I.face('y', rr(24, 18, 252, 84, 4), 200, f.shade('teal', .5)); I.face('y', rr(40, 34, 96, 52, 3), 200, C.dark); I.face('y', rr(158, 58, 90, 8), 200, C.tealD); I.face('y', rr(158, 40, 60, 6), 200, C.teal);
    // 2 外箱
    I = iso(f, 372, 318, .21); I.box(0, 0, 0, ...a.c, card); I.face('z', rr(0, a.c[1] / 2 - 26, a.c[0], 52), a.c[2], f.shade('wood', -.12)); I.face('y', rr(90, 60, 150, 90), a.c[1], C.white, { stroke: f.shade('wood', -.3) }); for (let i = 0; i < 9; i++) I.face('y', rr(104 + i * 13.6, 76, i % 3 ? 5 : 8, 56), a.c[1], C.ink);
    // 3 托盘:每层 5 箱(3 + 2)
    const stack = (ox, oy, k, layers, H, top) => { const J = iso(f, ox, oy, k); [0, 480, 900].forEach(v => J.box(0, v, 0, 1200, 100, 100, wood)); J.box(0, 0, 100, 1200, 1000, 50, wood); for (let l = 0; l < layers; l++) { const z = 150 + l * H, m = top && l === layers - 1 ? hot : l % 2 ? card2 : card, L = l % 2 ? [[0, 0, 600, 400], [600, 0, 600, 400], [0, 400, 400, 600], [400, 400, 400, 600], [800, 400, 400, 600]] : [[0, 0, 400, 600], [400, 0, 400, 600], [800, 0, 400, 600], [0, 600, 600, 400], [600, 600, 600, 400]]; L.forEach(([x, y, w, d]) => J.box(x + 4, y + 4, z, w - 8, d - 8, H - 4, m)); } return J; };
    stack(652, 318, .098, a.layers, a.c[2], true);
    // 4 货柜
    I = iso(f, 872, 288, .0202); const cl = { ...mat(f, 'mist') }; I.box(0, 0, 0, 12000, 2350, 2690, cl); for (let i = 1; i < 30; i++) I.stroke('y', [[i * 400, 120], [i * 400, 2570]], 2350, f.shade('mist', -.14), 1); I.stroke('x', [[1175, 100], [1175, 2590]], 12000, f.shade('mist', -.4), 1.2);
    // 数量
    [[146, '1', 'gift box'], [370, '8', 'in a carton'], [660, a.pal, `on a pallet, ${a.layers} layers of ${a.per}`], [968, a.cont.toLocaleString('en-US'), 'in a container, 20 pallets']].forEach(([x, n, t]) => { f.text(x, 470, n, { size: 34, weight: 600, anchor: 'middle' }); f.text(x, 492, t, { size: 13.5, fill: C.mut, anchor: 'middle' }); });
    [[214, 298, '× 8'], [452, 520, `× ${a.per * a.layers}`], [784, 840, '× 20']].forEach(([x1, x2, t]) => { f.arrow([[x1, 458], [x2, 458]], { tone: 'gray' }); f.text((x1 + x2) / 2, 448, t, { size: 13.5, weight: 600, anchor: 'middle' }); });
    f.pill(672, 108, `at ${box[2] + 10} mm this layer is gone`, { tone: 'blue', h: 28, size: 13.5, weight: 600 }); f.path(`M658,122 V140`, { tone: 'blue', w: 1.6 });
    f.foot(`At ${box[2] + 10} mm the pallet drops to ${b.layers} layers and the container to ${b.cont.toLocaleString('en-US')}. The freight bill does not change, so each unit carries ${Math.round((a.cont / b.cont - 1) * 100)}% more of it.`);
  },
},
{
  name: 'process-crossover', w: 1120, h: 660,
  aria: 'Cost of one shell against quantity on two logarithmic scales for machining, silicone casting, injection moulding and die casting, each beside a drawing of its tool; the cheapest path along the bottom is the accent and changes process at two crossings',
  tag: { en: 'Process crossover · when to pay for a mould', zh: '工艺换乘点 · 什么时候开模' },
  cap: { en: 'Every line is one formula: tooling divided by quantity, plus the cost of one more piece. Read it by the size of the whole order. Follow the coloured path along the bottom and change process where it turns. Die casting never touches that path, which is the honest way to say you pay for metal, not for price.', zh: '每条线都是同一个式子：模具钱除以数量，再加上多做一件的钱。横轴是整张订单的数量。沿着底下那条彩色的路走，拐弯的地方就换工艺。压铸一次也没碰到这条路，等于老实告诉你：选它是为了金属的手感，不是为了便宜。' },
  draw(f) {
    // [名字, 开头一次性的钱, 每件的钱, 颜色]
    const M = { cut: ['Machined', 120, 58, 'mist'], cast: ['Silicone cast', 420, 33, 'teal'], mould: ['Injection moulded', 14000, 2.4, 'sand'], die: ['Die cast metal', 22000, 7.5, 'plum'] }, cost = (m, n) => M[m][1] / n + M[m][2], cross = (a, b) => (M[b][1] - M[a][1]) / (M[a][2] - M[b][2]);
    const n1 = cross('cut', 'cast'), n2 = cross('cast', 'mould');
    f.title(`Up to ${Math.floor(n1)} in the order, machine them; up to ${comma(Math.floor(n2))}, cast them; beyond that, pay for the mould`, 'one outer shell, US dollars each including tooling, example quotes');
    const x0 = 78, x1 = 1096, y0 = 608, y1 = 270, X = log10(1, 1e5, x0, x1), Y = log10(1, 1000, y0, y1), Ns = Array.from({ length: 201 }, (_, i) => 10 ** (i / 40));
    const bands = [[1, n1, 'mist'], [n1, n2, 'teal'], [n2, 1e5, 'sand']]; bands.forEach(([a, b, c]) => f.rect(X(a) + 1, 92, X(b) - X(a) - 2, y0 - 92, { fill: c + 'T' }));
    [[1, '1'], [10, '10'], [100, '100'], [1000, '$1,000']].forEach(([v, t]) => { if (v > 1) f.line(x0, Y(v), x1, Y(v), { tone: C.white, w: 1.2 }); f.text(x0 - 10, Y(v) + 5, t, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.axisX(y0, x0, x1, X, [[1, '1'], [10, '10'], [100, '100'], [1000, '1,000'], [1e4, '10,000'], [1e5, '']]); f.text(x1, y0 + 20, '100,000 shells', { size: 12.5, fill: C.mut, anchor: 'end' });
    const line = (m, a = 1, b = 1e5) => poly([a, ...Ns.filter(n => n > a && n < b), b].filter(n => cost(m, n) <= 1000).map(n => [X(n), Y(cost(m, n))]), false);
    ['cut', 'cast', 'die', 'mould'].forEach(m => f.path(line(m, Math.max(1, M[m][1] / (1000 - M[m][2]))), { tone: M[m][3], w: 3 }));
    const best = [line('cut', 1, n1), line('cast', n1, n2), line('mould', n2)]; best.forEach(d => f.path(d, { tone: 'white', w: 9 })); best.forEach(d => f.path(d, { tone: 'blue', w: 4.5 }));
    [n1, n2].forEach((n, i) => { const y = Y(cost(i ? 'cast' : 'cut', n)); f.path(`M${X(n)},${y} V${y0}`, { tone: 'blue', w: 1.4, dash: '4 4' }); f.circle(X(n), y, 6.5, { fill: C.white, stroke: C.blue, sw: 3 }); f.pill(X(n), y0 - 20, comma(Math.floor(n)), { tone: 'blue', size: 14.5, weight: 600, h: 28 }); });
    // 线上的名字
    const tag = (m, n, dy, t) => f.text(X(n), Y(cost(m, n)) + dy, t || M[m][0], { size: 14, weight: 600, fill: C[M[m][3] + 'D'], anchor: 'end' });
    tag('cut', 9e4, -9); tag('cast', 9e4, 21); 
    const q = 6e3, gap = cost('die', q) - cost('mould', q); f.text(X(9e4), Y(cost('die', 9e4)) - 15, 'Die cast metal', { size: 14, weight: 600, fill: C.plumD, anchor: 'end' }); f.arrow([[X(q), Y(cost('die', q)) + 3], [X(q), Y(cost('mould', q)) - 5]], { tone: 'plumD', tail: true, w: 1.3 }); f.text(X(q) + 10, (Y(cost('die', q)) + Y(cost('mould', q))) / 2 + 5, `$${gap.toFixed(2)} more for metal`, { size: 13.5, fill: C.plumD });
    f.text(X(9e4), Y(cost('mould', 9e4)) + 22, 'Injection moulded', { size: 14, weight: 600, fill: C.sandD, anchor: 'end' });
    // ── 四件工装。同一个壳:倒扣的 U ──
    const ink = f.shade('silicon', -.2), shell = (x, y, w, h, o = {}) => f.path(`M${x},${y + h} V${y + 8} q0,-8 8,-8 h${w - 16} q8,0 8,8 v${h - 8} h-7 v${-(h - 12)} q0,-3 -3,-3 h${-(w - 20)} q-3,0 -3,3 v${h - 12} Z`, { fill: o.fill || 'shell', tone: ink, w: 1.3 });
    const head = (x, t, s) => { f.text(x, 116, t, { size: 15.5, weight: 600 }); f.text(x, 135, s, { size: 13, fill: C.mut }); };
    // 刀
    { const x = X(1) + 16, y = 234; head(x, 'Machined', `$${M.cut[2]} a piece, $${M.cut[1]} set-up`); f.rect(x + 8, y - 4, 124, 10, { r: 2, fill: f.shade('metal', -.2) }); f.path(`M${x + 16},${y - 4} v-40 h62 v16 h46 v24 Z`, { fill: 'metal', tone: ink, w: 1.3 }); f.rect(x + 86, y - 84, 20, 22, { r: 2, fill: f.shade('silicon', .2) }); f.rect(x + 90, y - 62, 12, 34, { fill: f.shade('metal', .45), stroke: ink }); for (let i = 0; i < 4; i++) f.line(x + 90, y - 54 + i * 8, x + 102, y - 60 + i * 8, { tone: ink, w: 1.2 }); [[112, -34], [120, -44], [128, -36], [118, -28], [134, -46]].forEach(([a, b], i) => f.path(`M${x + a},${y + b} q4,-6 8,-1`, { tone: f.shade('metal', -.4), w: 1.8 })); }
    // 硅胶模
    { const x = X(n1) + 18, y = 234; head(x, 'Silicone cast', `$${M.cast[1]} to start, new moulds in the price`); const bx = x + 12; f.path(`M${bx},${y + 6} v-52 q0,-6 6,-6 h148 q6,0 6,6 v52 Z`, { fill: f.shade('teal', .42), tone: C.tealD, w: 1.4 }); shell(bx + 36, y - 36, 88, 30, { fill: 'white' }); f.path(`M${bx},${y - 18} h32 M${bx + 128},${y - 18} h32`, { tone: C.tealD, w: 1.2, dash: '4 3' }); f.path(`M${bx + 68},${y - 74} h24 l-8,14 v24 h-8 v-24 Z`, { fill: 'white', tone: C.tealD, w: 1.3 }); f.path(`M${bx + 80},${y - 84} q-3,8 0,22`, { tone: f.shade('shell', -.25), w: 4 }); [[24, -36, 3], [140, -8, 2.4], [148, -36, 2], [16, -6, 2.2]].forEach(([a, b, r]) => f.circle(bx + a, y + b, r, { fill: 'none', stroke: C.tealD, sw: 1 })); }
    // 注塑
    { const x = X(n2) + 18, y = 234; head(x, 'Injection moulded', `$${comma(M.mould[1])} for the steel tool`); const bx = x + 4; f.rect(bx, y - 60, 30, 66, { r: 2, fill: f.shade('metal', -.12), stroke: ink }); f.rect(bx + 30, y - 60, 30, 66, { r: 2, fill: 'metal', stroke: ink }); f.raw(`<g transform="translate(${r1(bx + 22)},${y - 4}) rotate(-90)">`); shell(0, 0, 46, 17, { fill: 'sand' }); f.raw('</g>'); f.path(`M${bx + 60},${y - 27} l12,-7 h92 v20 h-92 l-12,-7 Z`, { fill: f.shade('metal', .3), tone: ink, w: 1.3 }); f.path(`M${bx + 74},${y - 24} h84` + Array.from({ length: 8 }, (_, i) => `M${bx + 78 + i * 10},${y - 32} l5,16`).join(' '), { tone: 'mut', w: 1.6 }); f.path(`M${bx + 122},${y - 66} h36 l-11,20 v12 h-14 v-12 Z`, { fill: 'white', tone: ink, w: 1.3 }); [[132, -61], [140, -60], [148, -61], [136, -54], [144, -54]].forEach(([a, b]) => f.circle(bx + a, y + b, 3, { fill: 'sand' })); }
    // 压铸
    { const x = X(n2) + 232, y = 234; head(x, 'Die cast metal', `$${comma(M.die[1])}, never the cheapest`); const bx = x + 4, hot = f.ramp('heat', .82); f.rect(bx, y - 60, 30, 66, { r: 2, fill: f.shade('silicon', .3), stroke: ink }); f.rect(bx + 30, y - 60, 30, 66, { r: 2, fill: f.shade('silicon', .5), stroke: ink }); f.raw(`<g transform="translate(${r1(bx + 22)},${y - 4}) rotate(-90)">`); shell(0, 0, 46, 17, { fill: 'plum' }); f.raw('</g>'); f.rect(bx + 60, y - 20, 96, 18, { r: 2, fill: f.shade('metal', .3), stroke: ink }); f.rect(bx + 60, y - 14, 54, 11, { fill: hot }); f.rect(bx + 114, y - 17, 9, 12, { fill: ink }); f.rect(bx + 123, y - 14, 50, 6, { fill: f.shade('metal', -.3) }); f.path(`M${bx + 78},${y - 56} h34 v10 q0,12 -12,12 h-10 q-12,0 -12,-12 Z`, { fill: f.shade('silicon', .2) }); f.path(`M${bx + 112},${y - 52} h34`, { tone: f.shade('silicon', .2), w: 4 }); f.path(`M${bx + 86},${y - 34} q-4,8 -2,16`, { tone: hot, w: 5 }); f.rect(bx + 81, y - 56, 28, 5, { fill: hot }); }
  },
},
{
  name: 'edge-highlight', w: 1120, h: 548,
  aria: 'The same corner of a housing cut three times with a one, four and nine millimetre edge radius; each shows the strip of window light that runs along it, and the width of that strip is the accent',
  tag: { en: 'Edge and light · why a big radius looks soft', zh: '边和光 · 圆角大了为什么显得软' },
  cap: { en: 'Nobody measures a radius in the kitchen; they see the line of light on it. The strip is as wide as the radius times the angle of edge that mirrors the window, so three times the radius is three times the strip. Shading is computed from the surface direction, not painted.', zh: '厨房里没人会去量圆角，看见的是边上那条光。光带的宽度等于半径乘上「能照出窗户的那段角度」，半径大三倍，光带就宽三倍。明暗是按表面朝向算的，不是涂上去的。' },
  draw(f) {
    const win = 40, half = win / 4, mid = 43, H = 22, Wd = 27, R = [1, 4, 9], strip = r => r * rad(half * 2), col = ['Sharp', 'Neat', 'Soft'], say = ['a scratch of light', 'a thin, even line', 'a calm band'];
    f.title(`At ${R[0]} mm the edge catches a hairline, at ${R[2]} mm a ${strip(R[2]).toFixed(0)} mm band of light`, `one corner of a plastic housing cut three ways; a window ${win}° wide, reflected in satin plastic, simulated`);
    const k = 6.9, dx = 128, dy = -92, yB = 428;
    // 表面朝向 φ:0 朝上,90 朝右。漫反射 + 窗户的反光
    const lit = p => { const diff = .5 + .5 * Math.cos(rad(p - 12)), t = (Math.abs(p - mid) - half) / 3.2, spec = 1 / (1 + Math.exp(t * 3)); return [diff, spec]; }, paint = p => { const [d, s] = lit(p); return f.mix(f.mix(f.shade('sage', -.34), f.shade('sage', .2), Math.round(d * 20) / 20), C.white, Math.round(s * .9 * 20) / 20); };
    f.rect(24, yB - 122, 1072, 124, { fill: f.shade('wood', .42) }); counter(f, 24, yB, 1072, 16);
    R.forEach((r, i) => {
      const x = 42 + i * 353, X = u => x + u * k, Y = v => yB - v * k, cx = Wd - r, cy = H - r, strips = [];
      f.path(poly([[X(0), yB], [X(Wd), yB], [X(Wd) + dx + 22, yB + dy + 26], [X(Wd) + dx, yB + dy]]), { fill: f.shade('wood', -.1) });
      const quad = (a, b, c) => f.path(poly([a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]]), { fill: c, tone: c, w: .6 });
      quad([X(0), Y(H)], [X(cx), Y(H)], paint(0)); const n = 45; for (let j = 0; j < n; j++) { const a = 90 * j / n, b = 90 * (j + 1) / n, p = t => [X(cx + r * Math.sin(rad(t))), Y(cy + r * Math.cos(rad(t)))]; quad(p(a), p(b), paint((a + b) / 2)); } quad([X(Wd), Y(cy)], [X(Wd), Y(0)], paint(90));
      // 切面:带壁厚的壳
      const q = arcPts(X(cx), Y(cy), r * k, 90, 0, 24), ri = Math.max(.4, r - 2.2), qi = arcPts(X(Wd - 2.2 - ri), Y(H - 2.2 - ri), ri * k, 0, 90, 24);
      f.path(poly([[X(0), Y(H)], ...q, [X(Wd), Y(0)], [X(Wd - 2.2), Y(0)], ...qi, [X(0), Y(H - 2.2)]]), { fill: f.hatch({ tone: 'sageD', gap: 7, w: 1.6, bg: f.shade('sage', .45), key: 'cut' }), tone: C.sageD, w: 1.5 }); f.path(poly([[X(0), Y(H - 2.2)], ...[...qi].reverse(), [X(Wd - 2.2), Y(0)], [X(0), Y(0)]]), { fill: f.shade('sage', -.62) });
      // 半径
      const c = [X(cx), Y(cy)]; f.circle(c[0], c[1], r * k, { fill: 'none', stroke: r > 2 ? C.white : 'none', sw: 1.2, dash: '4 4' }); f.path(`M${c.map(r1).join(',')} L${r1(c[0] - r * k * .707)},${r1(c[1] - r * k * .707)}`, { tone: r > 2 ? 'white' : 'none', w: 1.2 });
      f.text(X(1.6), Y(2.2), `R ${r}`, { size: 24, weight: 600, fill: C.white });
      // 光带宽度:在远端的边上量
      const e = t => [X(cx + r * Math.sin(rad(t))) + dx, Y(cy + r * Math.cos(rad(t))) + dy], a = e(mid - half), b = e(mid + half), ux = .72, uy = -.69, L = 12, M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      f.path(`M${r1(a[0] + ux * 4)},${r1(a[1] + uy * 4)} L${r1(a[0] + ux * L)},${r1(a[1] + uy * L)} L${r1(b[0] + ux * L)},${r1(b[1] + uy * L)} L${r1(b[0] + ux * 4)},${r1(b[1] + uy * 4)}`, { tone: 'blue', w: 2 }); f.path(`M${r1(M[0] + ux * L)},${r1(M[1] + uy * L)} L${r1(M[0] + ux * 36)},${r1(M[1] + uy * 36)}`, { tone: 'blue', w: 1.4 });
      f.text(M[0] + 14, M[1] - 32, `${strip(r).toFixed(1)} mm`, { size: 19, weight: 600, fill: C.blue, anchor: 'middle' });
      f.text(x, yB + 48, col[i], { size: 18, weight: 600 }); f.text(x + tw(col[i], 18, 600) + 12, yB + 48, say[i], { size: 14.5, fill: C.mut });
    });
    f.foot(`Width of the strip = radius × ${half * 2}° of edge: a surface turns light by twice its own angle, so half of the window is enough.`);
  },
},
];
