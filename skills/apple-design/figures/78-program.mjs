import { C, tw, linear } from '../scripts/figkit.mjs';
import { ui, panel } from './_props.mjs';

// 做硬件生意的账和路:从哪发货、哪条线最长、钱什么时候回来、坏在哪一站。
// 数都是示例,在每张图开头算出来。

const r1 = v => Math.round(v * 10) / 10, sum = a => a.reduce((s, v) => s + v, 0), money = v => '$' + Math.round(v).toLocaleString('en-US');
/** 固定种子的随机数,每次重画都一样。 */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// ── 点阵世界地图 ──────────────────────────────────────────────────────────
// 陆地轮廓来自 Natural Earth 1:110m land(ne_110m_land,公有领域),离线算成点阵存在这里,画图时不联网。
// 墨卡托投影,太平洋居中:经度 84°E 往东 217°,纬度 62°N 到 5°S。一行一串十六进制,每位是一个点(1 = 陆地);
// 点距 1.4 个经度,行距是它的 √3/2,奇数行右移半格。
const MAP = { lon: 84, lat: 62, step: 1.4, cols: 155, rows: `ffffffffffffffbfc001ffffffffffffe00bc00 fffffffffffff37f0001ffffffffffffc007c00 fffffffffffff17f0000ffffffffffffc003f00 ffffffffffffe1f40003ff67ffffffffc003e00 ffffffffffffe1c000003f607fffffffc003f10 ffffffffffc0c38000007f003fffffffc007f30 ffffffffffc00380000007001fffffffe003ff8 ffffffffff000f0000000f0007ffffffe003ff8 ffffffffff000f8000000d8003fffffffc01ffc fffffffffe001f800000100003fffffffe03ff8 fffffffffc000f000000300001ffffffff03ffe fffffffff8001f000000c00001ffffffffc7ffe fffffffffc000e000000000000ffffffffe7ffe ffffffffffc01c000000000002ffffffffc7ffe ffffffffffe00c0000000000017fffffffe7ffe ffffffffffc0080000000000003fffffffe7ffe ffffffffffa0080000000000003fffffffffffe ffffffffff20000000000000007fffffffffffe ffffffffffb0000000000000003ffffffffffc0 ffffffffff60000000000000001ffffffffffe8 ffffffffffa0000000000000000bffffffffff0 ffffffffff40000000000000000ffffffffffe0 fffffffffe200000000000000007ffffffffff0 fffffffffe000000000000000007ffffffffffc fffffffffc200000000000000007fffffffffdc fffffffff870000000000000000ffffffffff20 fffffffff8700000000000000007ffffffffe00 ffffffffc0e0000000000000000fffffffffe00 ffffffff80000000000000000007ffffffffe00 ffffffff0080000000000000000fffffffff000 ffffffdf00c00000000000000007ffffffff800 ffffff0700800000000000000007ffffffff000 ffffffe381800000000000000003ffffffff000 ffffffe307800000000000000003fffffffe000 ffffffe187800000000000000001ffffffff000 ffffffc33f000000000000000001fffffffe000 ffffffe07c0000000000000000007ffffffc000 ffffffe0400000000000000000007ffffff0000 fffffff0000000000000000000003ffffff0000 ffffffe0000000000000000000002fffffe0000 fffffff00000000000000000000017fffcb0000 ffffffe00000000000000000000017ff8030000 ffffffe0000000000000000000000bff0030000 ffffffc0000000000000000000000dff0030000 ffffffc00000000000000000000004ff0010000 ffffffa00000000000000000000006fe0004000 ffffff2000000000000000000000007f0000000 fffff80000000000000000000000003e001c000 e3ff900000000000000000000000003f0703000 c3ff200000000000000000000000003f0e00600 81ff200000000000000000000000001fde00380 01ff003000000000000000000000000ffc00000 00ffc030000000000000000000000001fe00000 003fc0200000000000000000000000001fc0000 003fe0180000000000000000000000000fc0000 002fc02800000000000000000000000001c0000 0013e00400000000000000000000000000c0700 0023801800000000000000000000000000c1fdc 0011808a000000000000000000000000006dffc 0030001c0000000000000000000000000017ffe 000800840000000000000000000000000003ffe 000c03800000000000000000000000000003ffe 006c03800000000000000000000000000003ffe 006c0f000000000000000000000000000003ffe 003e0f800000000000000000000000000007ffe 001c3f39000000000000000000000000000fffe 000e3f00100000000000000000000000000fffe 000e3f70300000000000000000000000001fffe 00071f709fc000000000000000000000000fffe 000700700ff000000000000000000000001fffe`.split(' ') };
const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
/** 地图画满宽 W,从 top 开始。返回 at(经度, 纬度) → 画布坐标;h 是地图高。经度过了日界线继续往上加(洛杉矶 = 241.8)。 */
function dotMap(f, x0, top, W, tone, rw) {
  const k = W / (MAP.cols * MAP.step), p = MAP.step * k, at = (lon, lat) => [x0 + ((lon < MAP.lon ? lon + 360 : lon) - MAP.lon) * k, top + p / 2 + (merc(MAP.lat) - merc(lat)) * k]; let d = '';
  MAP.rows.forEach((h, r) => [...h].forEach((c, i) => { for (let b = 0; b < 4; b++) if (parseInt(c, 16) >> (3 - b) & 1) { const cx = x0 + (i * 4 + b + (r % 2 ? .5 : 0)) * p; if (cx < x0 + W - rw) d += `M${r1(Math.max(cx, x0 + rw))},${r1(top + p / 2 + r * p * .866)}h0`; } }));
  f.path(d, { tone, w: rw * 2 }); return { at, h: MAP.rows.length * p * .866 + p * .5 };
}
/** 两点间的大圆航线,[经度, 纬度] 点列;dist 是球面距离(公里)。 */
const RAD = Math.PI / 180, dist = (a, b) => 6371 * Math.acos(Math.min(1, Math.sin(a[1] * RAD) * Math.sin(b[1] * RAD) + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.cos((a[0] - b[0]) * RAD)));
const arcTo = (a, b, n) => { const v = q => [Math.cos(q[1] * RAD) * Math.cos(q[0] * RAD), Math.cos(q[1] * RAD) * Math.sin(q[0] * RAD), Math.sin(q[1] * RAD)], A = v(a), B = v(b), w = dist(a, b) / 6371; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = Math.sin((1 - t) * w) / Math.sin(w), u = Math.sin(t * w) / Math.sin(w), q = A.map((m, j) => m * s + B[j] * u); return [(Math.atan2(q[1], q[0]) / RAD + 360) % 360, Math.asin(q[2]) / RAD]; }); };
/** 集装箱船,船头朝右,水线中点在 (x, y),s 是倍率。ours 那一只箱子用强调色。 */
function ship(f, x, y, s = 1) {
  const g = (a, b, w, h, o) => f.rect(x + a * s, y + b * s, w * s, h * s, o), hull = f.shade('silicon', .12);
  const cols = ['mist', 'metal', 'glass', 'mist', 'metal', 'mist', 'glass', 'metal'];
  for (let i = 0; i < 8; i++) for (let j = 0; j < (i === 7 ? 2 : 3); j++) g(-28 + i * 9, -9 - (j + 1) * 7, 8.4, 6.4, { fill: i === 4 && j === 2 ? 'blue' : f.shade(cols[(i * 3 + j * 5) % 8], j % 2 ? 0 : -.1) });
  g(-41, -32, 10, 23, { fill: 'white', stroke: f.shade('metal', -.2) }); g(-39.5, -29, 7, 3, { fill: 'silicon' }); g(-38, -37, 3, 5, { fill: 'silicon' });
  f.path(`M${r1(x - 46 * s)},${r1(y - 9 * s)} H${r1(x + 54 * s)} L${r1(x + 44 * s)},${r1(y + 5 * s)} H${r1(x - 42 * s)} Z`, { fill: hull }); f.path(`M${r1(x - 44 * s)},${r1(y + .5 * s)} H${r1(x + 47.2 * s)} L${r1(x + 44 * s)},${r1(y + 5 * s)} H${r1(x - 42 * s)} Z`, { fill: 'clay' });
}
// ── 坏法 ────────────────────────────────────────────────────────────────
// 每种画在 (cx, cy) 为中心、宽约 100 高约 76 的地方,顺序和 yield-chain 的站一样。
const fault = [
  (f, x, y) => { f.rect(x - 46, y + 12, 92, 12, { r: 3, fill: 'pcb' }); f.rect(x - 30, y + 7, 20, 5, { fill: 'copper' }); f.rect(x + 10, y + 7, 20, 5, { fill: 'copper' }); f.raw(`<g transform="rotate(-62 ${r1(x - 16)} ${r1(y + 6)})">`); f.rect(x - 18, y - 13, 50, 20, { r: 2, fill: 'silicon' }); f.rect(x - 18, y - 13, 10, 20, { r: 2, fill: 'metal' }); f.rect(x + 22, y - 13, 10, 20, { r: 2, fill: 'metal' }); f.raw('</g>'); },
  (f, x, y) => { f.rect(x - 44, y - 28, 88, 56, { r: 5, fill: 'pcb' }); f.rect(x - 16, y - 16, 32, 32, { r: 3, fill: 'silicon' }); for (let i = 0; i < 5; i++) { f.line(x - 21, y - 12 + i * 6, x - 16, y - 12 + i * 6, { tone: 'gold', w: 2 }); f.line(x + 16, y - 12 + i * 6, x + 21, y - 12 + i * 6, { tone: 'gold', w: 2 }); } f.circle(x + 33, y - 18, 4.5, { fill: 'silicon', stroke: C.gold, sw: 1.6 }); f.rect(x - 38, y + 10, 12, 10, { r: 2, fill: 'metal' }); f.mark(x, y, 'no', { tone: C.white }); },
  (f, x, y) => { f.rect(x - 48, y - 32, 96, 64, { r: 6, fill: C.dark }); f.rect(x - 43, y - 27, 86, 54, { r: 3, fill: 'lcd' }); [[-14, -4, 15], [12, 9, 8.5], [18, -12, 5], [-31, 14, 4]].forEach(([a, b, r]) => { f.circle(x + a, y + b, r, { fill: f.shade('lcd', .28), stroke: f.shade('glass', .1), sw: 1.8 }); f.path(`M${r1(x + a - r * .5)},${r1(y + b - r * .35)} q${r1(r * .3)},${r1(-r * .35)} ${r1(r * .6)},${r1(-r * .3)}`, { stroke: C.white, w: 1.6 }); }); },
  (f, x, y) => { f.circle(x, y, 32, { fill: 'metal', stroke: f.shade('metal', -.3), sw: 1.6 }); f.circle(x, y, 24, { fill: f.shade('metal', .25) }); f.path(`M${x - 5},${y - 17} q5,-3 10,0 l1,9 q4,3 10,3 q3,5 0,10 q-7,0 -10,3 l-1,10 q-5,3 -10,0 l-1,-10 q-4,-3 -10,-3 q-3,-5 0,-10 q7,0 10,-3 Z`, { fill: 'silicon' }); f.path(`M${x + 24},${y + 24} l9,5 l-2,-7 Z M${x + 36},${y + 14} l6,1 l-3,-5 Z M${x + 15},${y + 34} l5,4 l1,-6 Z`, { fill: f.shade('metal', -.3) }); },
  (f, x, y) => { f.rect(x - 48, y - 32, 96, 64, { r: 6, fill: C.dark }); const cs = ['clay', 'sand', 'sage', 'teal', 'mist', 'plum']; cs.forEach((c, i) => f.rect(x - 43 + i * 14.35, y - 27, 14.6, 54, { fill: c })); f.rect(x + 4, y - 27, 7, 54, { fill: C.dark }); f.rect(x + 17, y - 27, 3, 54, { fill: C.dark }); f.rect(x - 22, y - 27, 1.8, 54, { fill: C.white }); },
  (f, x, y) => { f.rect(x - 48, y - 32, 96, 64, { r: 9, fill: 'shell', stroke: f.shade('shell', -.25) }); f.circle(x, y - 1, 13, { fill: f.shade('shell', -.08) }); f.circle(x, y - 1, 7, { fill: 'metal' }); f.path(`M${x - 36},${y + 18} L${x - 8},${y + 2} L${x + 6},${y - 1} L${x + 37},${y - 21}`, { tone: f.shade('shell', -.62), w: 2.2 }); f.path(`M${x - 22},${y + 20} L${x + 2},${y + 8}`, { tone: f.shade('shell', -.5), w: 1.3 }); },
  (f, x, y) => { f.path(`M${x - 46},${y - 24} H${x + 24} L${x + 30},${y - 12} L${x + 42},${y - 8} L${x + 46},${y + 2} V${y + 30} H${x - 46} Z`, { fill: 'wood', tone: f.shade('wood', -.3), w: 1.4 }); f.rect(x - 46, y - 24, 70, 9, { fill: f.shade('wood', -.12) }); f.path(`M${x + 24},${y - 24} L${x + 20},${y - 8} L${x + 32},${y + 2} L${x + 46},${y + 2} M${x + 20},${y - 8} L${x + 42},${y - 8}`, { tone: f.shade('wood', -.42), w: 1.5 }); f.rect(x - 36, y + 6, 26, 14, { r: 2, fill: C.white }); for (let i = 0; i < 6; i++) f.line(x - 32 + i * 3.6, y + 9, x - 32 + i * 3.6, y + 17, { tone: 'ink', w: i % 2 ? 1 : 1.8 }); },
];
/** 流水线上的半成品:过了第 i 站长什么样。(x, y) 是底边中点,宽约 78。 */
function stage(f, i, x, y) {
  if (i < 2) { f.rect(x - 34, y - 46, 68, 44, { r: 4, fill: 'pcb', stroke: f.shade('pcb', .45), sw: 1.2 }); [[-14, -36, 22, 22, 'silicon'], [14, -36, 12, 10, 'metal'], [14, -22, 12, 8, 'silicon'], [-27, -36, 8, 14, 'silicon']].forEach(([a, b, w, h, c]) => f.rect(x + a, y + b, w, h, { r: 1.5, fill: c })); for (let j = 0; j < 7; j++) f.rect(x - 24 + j * 5, y - 9, 3, 5, { fill: 'gold' }); if (i) f.circle(x + 26, y - 39, 3, { fill: C.white }); }
  else if (i === 2) { f.rect(x - 38, y - 52, 76, 50, { r: 4, fill: C.dark }); f.rect(x - 34, y - 48, 68, 42, { r: 2, fill: f.shade('lcd', .16) }); f.path(`M${x - 20},${y - 48} h16 l-14,42 h-16 Z`, { fill: C.white, op: .22 }); }
  else if (i < 6) panel(f, x - 39, y - 54, 78, 52, ['sleep', 'grid', 'clock'][i - 3], {});
  else { f.rect(x - 34, y - 48, 72, 48, { r: 2, fill: 'wood', stroke: f.shade('wood', -.3), sw: 1.2 }); f.rect(x - 4, y - 48, 12, 48, { fill: f.shade('wood', -.12) }); f.rect(x - 28, y - 18, 18, 11, { r: 1, fill: C.white }); }
}

export default [
{
  name: 'sea-route', w: 1120, h: 668,
  aria: 'A dotted map of the Pacific with one shipping lane bending north from a South China port to the American west coast, then a truck to an inland warehouse and parcels to five cities; a bar below splits the door-to-door days, with the sea leg as the accent',
  tag: { en: 'Door to door on a dotted map · where the days go', zh: '点阵地图上的发货路线 · 天数花在哪' },
  cap: { en: 'The lane bends north because the straight line on a globe does. White dots on it are noon positions, one per day, counted from the distance and the speed. The bar under the map uses the same days, so the part nobody plans for, the box standing still, is easy to see.', zh: '航线往北弯，是因为地球上的直线就是弯的。线上的白点是每天中午的船位，一天一个，由距离和航速算出来。下面那条用的是同一批天数，箱子停着不动的那几段，一眼就看得出有多长。' },
  draw(f) {
    // 航点:华南港口 → 台湾海峡 → 大隅海峡 → 房总外海 → 大圆到美西。航速 17 节。
    const port = [114.3, 22.5], west = [241.8, 33.7], store = [263.2, 32.8], way = [port, [118.6, 23.4], [122.2, 26.2], [130.7, 30.7], [141.6, 34.5], west], knots = 17;
    const lane = way.slice(1).flatMap((q, i) => arcTo(way[i], q, i === 4 ? 60 : 8).slice(i ? 1 : 0)), km = sum(way.slice(1).map((q, i) => dist(way[i], q))), sea = Math.round(km / 1.852 / knots / 24);
    const legs = [[2, 'To port', 'plum'], [4, 'Port queue', 'sand'], [sea, 'At sea', 'blue'], [5, 'Unload, customs', 'sand'], [3, 'Truck inland', 'plum'], [2, 'Shelving', 'sand'], [3, 'Parcel', 'plum']], all = sum(legs.map(l => l[0])), still = sum(legs.filter(l => l[2] === 'sand').map(l => l[0]));
    f.title(`The ship sails for ${sea} of ${all} days, and for ${still} more the box just stands still`, `factory gate to front door, ${(Math.round(km / 1.852 / 10) * 10).toLocaleString('en-US')} nautical miles at ${knots} knots; land legs are example figures`);
    const top = 88, H = 440;
    f.rect(0, top, 1120, H, { fill: f.grad('sea', [[0, 'mistT'], [1, f.mix('mistT', 'mist', .22)]]) });
    const { at } = dotMap(f, 0, top + 4, 1120, f.mix('sage', C.mistT, .28), 2.35);
    // 包裹:从仓库出去的几条弧
    const S = at(...store), towns = [['Seattle', 237.7, 47.6, 'l'], ['Denver', 255, 39.7, 'l'], ['Chicago', 272.4, 41.9, 'u'], ['New York', 286, 40.7, 'd'], ['Atlanta', 275.6, 33.7, 'r']];
    towns.forEach(([, a, b]) => { const [x, y] = at(a, b); f.path(`M${r1(S[0])},${r1(S[1])} Q${r1((S[0] + x) / 2 + (y - S[1]) * .18)},${r1((S[1] + y) / 2 - Math.abs(x - S[0]) * .22)} ${r1(x)},${r1(y)}`, { tone: 'plumD', w: 1.8 }); });
    const [wx, wy] = at(...west); f.path(`M${r1(wx)},${r1(wy)} Q${r1((wx + S[0]) / 2)},${r1(wy + 20)} ${r1(S[0])},${r1(S[1])}`, { tone: 'plumD', w: 3 });
    towns.forEach(([n, a, b, s]) => { const [x, y] = at(a, b), d = Math.ceil(dist([a, b], store) / 950); f.circle(x, y, 4, { fill: C.white, stroke: C.plumD, sw: 2 }); const o = { h: 22, pad: 9, size: 13 }; const [dx, dy, anchor] = { u: [0, -19], r: [10, 0, 'start'], l: [-10, 0, 'end'], d: [2, 20] }[s]; f.pill(x + dx, y + dy, `${n} ${d} d`, { ...o, anchor }); });
    // 航线、每天一个点
    const L = lane.map(q => at(...q)); f.poly(L, { tone: C.white, w: 8, op: .7 }); f.poly(L, { tone: 'blue', w: 4 });
    const cum = [0]; lane.slice(1).forEach((q, i) => cum.push(cum[i] + dist(lane[i], q))); const onDay = d => { const t = Math.min(km, d * knots * 1.852 * 24), i = Math.max(1, cum.findIndex(c => c >= t - 1e-6)), u = (t - cum[i - 1]) / (cum[i] - cum[i - 1]); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * u, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * u]; };
    for (let d = 1; d < sea; d++) f.circle(...onDay(d), 3.3, { fill: C.white, stroke: C.blue, sw: 1.6 });
    [5, 11].forEach(d => { const [x, y] = onDay(d); f.text(x, y + 24, `day ${d}`, { size: 13, weight: 600, fill: C.mistD, anchor: 'middle' }); });
    const [sx, sy] = onDay(8); ship(f, sx, sy + 1, 1.25);
    // 两个港口和仓库
    const [px, py] = at(...port); [[px, py], [wx, wy]].forEach(([x, y]) => { f.circle(x, y, 9, { fill: C.white, stroke: C.blue, sw: 3 }); f.circle(x, y, 3.5, { fill: C.blue }); });
    f.pill(px, py + 26, 'South China port', { size: 13.5, weight: 600, h: 26 }); f.pill(wx - 16, wy + 26, 'West coast port', { size: 13.5, weight: 600, h: 26, anchor: 'end' });
    f.path(`M${r1(S[0] - 11)},${r1(S[1] + 9)} V${r1(S[1] - 4)} L${r1(S[0])},${r1(S[1] - 12)} L${r1(S[0] + 11)},${r1(S[1] - 4)} V${r1(S[1] + 9)} Z`, { fill: 'plum', tone: C.white, w: 2 }); f.rect(S[0] - 5, S[1], 10, 9, { fill: C.white }); f.pill(S[0] + 4, S[1] + 27, 'Warehouse', { size: 13.5, weight: 600, h: 26 });
    // 天数
    const X = linear(0, all, 24, 1096), y = 568; let d0 = 0;
    legs.forEach(([d, n, c]) => { f.rect(X(d0) + 1, y, X(d0 + d) - X(d0) - 2, 34, { r: 7, fill: c }); f.text((X(d0) + X(d0 + d)) / 2, y + 22.5, c === 'blue' ? `${d} days` : d, { size: 15, weight: 600, anchor: 'middle', fill: C.white }); f.text(X(d0) + 3, y + 54, n, { size: 13.5, weight: c === 'blue' ? 600 : 500, fill: c === 'blue' ? C.blue : C.ink }); d0 += d; });
    f.legend(1096, 555, [['box:plum', 'moving on land'], ['box:sand', 'standing still'], ['box:blue', 'at sea']], { end: true });
  },
},
{
  name: 'critical-path', w: 1120, h: 690,
  aria: 'Thirteen tasks drawn to scale between tie posts: five form one taut unbroken bar from design freeze to shipping, the accent, and the others end in ropes that sag by as many days as they can slip',
  tag: { en: 'Critical path · slack drawn as slack rope', zh: '关键路径 · 富余画成松着的绳子' },
  cap: { en: 'Every bar is as long as its task. Where a task ends early, a rope hangs from it to the next post, and the more days it can slip the lower the rope hangs. The solid bar in the middle has no slack at all: it is the schedule. A rope belongs to the whole chain in front of it. Earliest and latest dates come from the task list in the source.', zh: '条有多长，活就有几天。早做完的活后面挂一根绳子，能拖几天绳子就松多少。中间那条一天也拖不得，它就是工期。绳子算在它前面那一整串活头上。最早、最晚日期都由源码里的任务表推出来。' },
  draw(f) {
    // [名字, 天数, 前置, 泳道, 颜色]
    const T = { freeze: ['Freeze', 10, []], mould: ['Cut the mould', 35, ['freeze']], shots: ['First shots', 12, ['mould']], cert: ['Certification tests', 20, ['shots', 'fw', 'chips']], mass: ['Mass build', 14, ['cert', 'pilot', 'app', 'print']], layout: ['Board layout', 14, ['freeze'], 0, 'teal'], board: ['Samples', 12, ['layout'], 0, 'teal'], fw: ['Firmware', 18, ['board'], 0, 'teal'], chips: ['Chips on order', 42, ['freeze'], 1, 'sand'], pilot: ['Pilot run', 8, ['shots', 'fw', 'chips'], 2, 'mist'], app: ['Phone app', 30, ['freeze'], 3, 'plum'], art: ['Box design', 12, ['freeze'], 4, 'sage'], print: ['Printing', 14, ['art'], 4, 'sage'] };
    const K = Object.keys(T), es = {}, ef = {}, ls = {}, lf = {}, next = k => K.filter(j => T[j][2].includes(k)), ES = k => es[k] ??= Math.max(0, ...T[k][2].map(j => ES(j) + T[j][1]));
    K.forEach(k => ef[k] = ES(k) + T[k][1]); const end = Math.max(...Object.values(ef)), LF = k => lf[k] ??= Math.min(end, ...next(k).map(j => LF(j) - T[j][1])); K.forEach(k => ls[k] = LF(k) - T[k][1]);
    const fl = k => ls[k] - es[k], free = k => Math.min(end, ...next(k).map(j => es[j])) - ef[k], crit = K.filter(k => !fl(k)).sort((a, b) => es[a] - es[b]);
    f.title(`A day lost on the mould is a day lost at the finish; the app has ${fl('app')} to spare`, `${K.length} tasks from design freeze to the first truck, ${end} days, bars and gaps to the same scale, example plan`);
    const X = linear(0, end, 24, 1024), yc = 282, hc = 62, LY = [120, 200, 382, 456, 536], h = 42, rope = f.shade('wood', -.3);
    // 桩子:几件活在这里碰头
    const post = (d, a, b) => { f.line(X(d), a, X(d), b, { tone: f.shade('metal', -.18), w: 5, cap: 'round' }); };
    post(10, LY[0] - 4, LY[4] + h + 4); post(es.cert, LY[0] - 4, yc); post(es.cert, yc + hc, LY[2] + h + 4); post(es.mass, yc + hc, LY[4] + h + 4);
    // 绳子
    K.filter(k => T[k][4] && free(k) > 0).forEach(k => { const y = LY[T[k][3]] + h / 2, a = X(ef[k]), b = X(ef[k] + free(k)), sag = 10 + free(k) * 1.1, d = `M${r1(a)},${y} C${r1(a + (b - a) * .28)},${r1(y + sag * 1.33)} ${r1(b - (b - a) * .28)},${r1(y + sag * 1.33)} ${r1(b)},${y}`; f.path(d, { tone: rope, w: 6 }); f.path(d, { tone: f.shade('wood', .25), w: 2.4, dash: '3 5' }); f.circle(b, y, 6, { fill: C.white, stroke: f.shade('metal', -.3), sw: 3 });
      const t = free(k) > 9 ? `${fl(k)} days loose` : `${fl(k)}`; if (free(k) > 9) f.text((a + b) / 2, y + sag + 25, t, { size: 14, weight: 600, anchor: 'middle' }); else f.text(b + 16, y + 5, `${fl(k)} days loose`, { size: 14, weight: 600 }); });
    // 有富余的活
    K.filter(k => T[k][4]).forEach(k => { const [n, d, , L, c] = T[k], x = X(es[k]), w = X(ef[k]) - x; f.rect(x + 1.5, LY[L], w - 3, h, { r: 8, fill: c }); f.text(x + 14, LY[L] + 26, n, { size: 14.5, weight: 600, fill: C.ink }); if (w > tw(n, 14.5, 600) + 62) f.text(x + w - 14, LY[L] + 26, d, { size: 14.5, anchor: 'end', fill: C.ink }); });
    // 绷紧的那一条
    f.rect(X(0), yc, X(end) - X(0), hc, { r: 12, fill: 'blue' }); f.rect(X(end) + 3, yc, X(1) - X(0), hc, { r: 3, fill: f.hatch({ tone: 'blue', gap: 5, w: 2, bg: C.tint }) });
    crit.forEach((k, i) => { const x = X(es[k]), w = X(ef[k]) - x; if (i) f.line(x, yc + 9, x, yc + hc - 9, { tone: C.white, w: 2, cap: 'round' }); f.text(x + 14, yc + 27, T[k][0], { size: 16, weight: 600, fill: C.white }); f.text(x + 14, yc + 47, `${T[k][1]} days`, { size: 13.5, fill: C.white }); });
    f.text(1096, yc - 34, 'one day late', { size: 14, weight: 600, fill: C.blue, anchor: 'end' }); f.text(1096, yc - 16, 'lands here', { size: 14, weight: 600, fill: C.blue, anchor: 'end' });
    f.icon('truck', X(end) + 24, yc + 14, { size: 34, tone: 'ink' });
    for (let w = 0; w <= end / 7; w++) { const x = X(w * 7), big = w % 2 === 0; f.line(x, 654, x, big ? 646 : 650, { tone: 'gray' }); if (big) f.text(x, 673, w ? `week ${w}` : 'start', { size: 13, fill: C.mut, anchor: w ? 'middle' : undefined }); } f.line(X(0), 654, X(end), 654, { tone: 'gray', w: 1.2 });
  },
},
{
  name: 'cash-valley', w: 1120, h: 630,
  aria: 'A sea-floor profile of the cash balance over twenty months: it drops in seven ledges below the waterline, one per payment, and climbs back as a slope once the product sells; the deepest point is the accent',
  tag: { en: 'Cash valley · how deep, how long', zh: '现金的谷底 · 多深、多久' },
  cap: { en: 'The waterline is zero. Each ledge is one payment, and its height is the amount. Sales arrive day by day, so the way up is a slope. The plumb line is the money that has to be in the bank before anyone buys anything. Change a line in the list and the floor moves.', zh: '水面就是零。每一级台阶是一笔付款，高度就是金额；回款是一天天进来的，所以上来的路是个斜坡。那根铅垂线的长度，就是第一台卖出去之前账上得先有的钱。改一行事件，海底就跟着变。' },
  draw(f) {
    // 付款:[第几个月, 千美元, 名字];卖货:从 sell 月起,每月台数按 ramp 爬到 rate,每台净回款 net
    const out = [[.5, 38, 'Design'], [1.9, 52, 'Mould'], [3.2, 112, 'Chips'], [4.6, 52, 'Mould'], [5.8, 96, 'Parts'], [7, 47, 'Build'], [8.1, 36, 'Freight'], [13, 118, 'Second order']], sell = 8.7, rate = 460, net = .168, end = 19;
    const bal = t => -sum(out.filter(e => e[0] <= t).map(e => e[1])) + (t > sell ? net * rate * (t - sell - 1.4 * (1 - Math.exp(-(t - sell) / 1.4))) : 0);
    const dt = 1 / 30, days = Array.from({ length: end * 30 + 1 }, (_, i) => [i * dt, bal(i * dt)]), low = days.reduce((a, b) => b[1] < a[1] - 1e-9 ? b : a), back = days.findIndex((d, i) => d[0] > low[0] && d[1] >= 0 && days.slice(i).every(q => q[1] >= 0)) * dt;
    f.title(`The money is ${money(-low[1])}k deep after ${Math.round(low[0])} months and back at zero after ${Math.round(back)}`, 'running cash balance of one hardware product, thousands of dollars, example plan');
    const X = linear(0, end, 24, 1096), Y = linear(150, -545, 104, 596), z = Y(0), pts = []; days.forEach(([t, v], i) => { if (i && days[i - 1][1] - v > 20) pts.push([X(t) - .4, Y(days[i - 1][1])]); pts.push([X(t), Y(v)]); });
    const line = pts.filter((p, i) => !i || i === pts.length - 1 || Math.abs((pts[i + 1][1] - p[1]) / (pts[i + 1][0] - p[0] || .001) - (p[1] - pts[i - 1][1]) / (p[0] - pts[i - 1][0] || .001)) > .0004);
    f.rect(24, z, 1072, 596 - z, { fill: f.grad('water', [[0, f.mix('mistT', C.white, .1)], [.55, f.mix('mist', C.mistT, .45)], [1, f.mix('mist', 'mistD', .12)]]) });
    [-100, -200, -300, -400].forEach(v => { f.line(24, Y(v), 1096, Y(v), { tone: C.white, w: 1, dash: '2 6' }); });
    const floor = f.mix('sand', C.sandT, .35); f.poly([[24, 596], ...line, [1096, 596]], { close: true, fill: floor });
    f.poly([[24, 596], ...line.map(([x, y]) => [x, Math.min(596, y + 11)]), [1096, 596]], { close: true, fill: f.mix('sand', C.sandT, .6) });
    f.clip('land', 'M' + [[24, 596], ...line, [1096, 596]].map(p => p.map(r1).join(',')).join('L') + 'Z', () => f.clip('dry', `M24,90 H1096 V${r1(z)} H24 Z`, () => f.poly(line, { tone: 'sage', w: 22 }))); f.poly(line, { tone: f.shade('sand', -.35), w: 2 });
    // 水面
    let w = `M24,${z}`; for (let x = 24; x < X(back) - 8; x += 24) w += ` q6,-4 12,0 t12,0`; f.path(w, { tone: 'mistD', w: 1.6 });
    // 台阶上的名字写在沙子里
    out.forEach(([t, v, n], i) => { const y = Y(bal(t)), x = X(t) + 7; f.text(x, y + 32, n, { size: 14, weight: 600 }); f.text(x, y + 50, `−${v}k`, { size: 13.5, fill: C.mut }); });
    [-100, -200, -300, -400].forEach(v => f.text(1088, Y(v) - 5, `−$${-v}k`, { size: 12.5, fill: C.mut, anchor: 'end' }));
    // 铅垂线
    const lx = X(low[0] + .32), ly = Y(low[1]); f.line(lx, z - 6, lx, ly - 9, { tone: 'blue', w: 2.4 }); f.path(`M${r1(lx - 6)},${r1(ly - 16)} h12 l-6,15 Z`, { fill: 'blue' });
    f.path(`M${r1(lx - 40)},${z - 15} h80 l-13,18 h-56 Z`, { fill: 'clay' }); f.path(`M${r1(lx - 3)},${z - 18} V${z - 66} L${r1(lx + 30)},${z - 24} Z`, { fill: 'sandT', tone: 'rail', w: 1.2 }); f.line(lx - 5, z - 14, lx - 5, z - 70, { tone: 'ink', w: 2 });
    f.pill(lx + 14, (z + ly) / 2 - 20, `${money(-low[1])}k`, { tone: 'blue', size: 17, weight: 600, h: 34, pad: 15, anchor: 'start' });
    f.text(X(sell) + 42, z - 46, 'First sale', { size: 14, weight: 600 }); f.text(X(sell) + 42, z - 28, `month ${sell}`, { size: 13, fill: C.mut });
    // 上岸
    const bx = X(back); f.line(bx, z - 4, bx, z - 50, { tone: 'ink', w: 2, cap: 'round' }); f.path(`M${r1(bx)},${z - 50} h30 l-8,9 l8,9 h-30 Z`, { fill: 'sageD' }); f.text(bx - 10, z - 34, 'Back at zero', { size: 14, weight: 600, anchor: 'end' }); f.text(bx - 10, z - 16, `month ${back.toFixed(1)}`, { size: 13, fill: C.mut, anchor: 'end' });
    for (let m = 0; m <= end; m += 2) f.text(X(m), 616, m ? m : 'month 0', { size: 13, fill: C.mut, anchor: m ? 'middle' : undefined });
  },
},
{
  name: 'spec-lines', w: 1120, h: 620,
  aria: 'Six vertical scales, better always up, with nine products threaded through them as curves; eight are soft and coloured by price class, ours is the accent and sits at the top on two scales and near the bottom on brightness',
  tag: { en: 'Parallel scales · where ours leads and trails', zh: '平行坐标 · 哪里领先，哪里落后' },
  cap: { en: 'A spec table of nine products has fifty-four numbers in it. Here each product is one line, and up is better on every scale, so a high line is a good product and a dip is a weak spot. The ranks under the scales are counted from the same data.', zh: '九个产品、六项规格，做成表就是五十四个数。这里一个产品是一条线，每根轴都是越靠上越好：线高就是强，往下掉的那一格就是短板。轴下面的名次由同一份数据数出来。' },
  draw(f) {
    // 每根轴:[名字, 单位, 底端值, 顶端值, 小数位];底端一律是「差」的那头,所以价格轴是倒的
    const ax = [['Price', '$', 420, 110, 0], ['Screen', 'inch', 6, 16, 1], ['Brightness', 'nit', 250, 650, 0], ['Standby power', 'W', 7, 1.5, 1], ['Wakes in', 's', 2.8, 0, 1], ['Updates for', 'years', 1, 7, 0]];
    const me = [249, 10.1, 380, 2.1, .4, 5], rest = { A: [129, 7, 300, 3.4, 2.4, 2], B: [159, 8, 350, 3.1, 1.9, 2], C: [189, 8, 440, 3.9, 2.1, 3], D: [229, 10.1, 410, 2.9, 1.2, 4], E: [262, 8.7, 520, 4.4, 1.5, 3], F: [279, 10.1, 460, 3.6, .8, 4], G: [349, 11.6, 570, 5.2, 1, 6], H: [399, 15, 620, 6.3, .7, 5] };
    const rank = i => 1 + Object.values(rest).filter(v => ax[i][3] > ax[i][2] ? v[i] > me[i] : v[i] < me[i]).length, N = Object.keys(rest).length + 1, nth = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th'), word = n => ['', 'First', 'Second', 'Third'][n] || nth(n), firsts = ax.map((a, i) => i).filter(i => rank(i) === 1), worst = ax.map((a, i) => i).reduce((a, b) => rank(b) > rank(a) ? b : a);
    f.title(`First on ${firsts.map(i => ax[i][0].toLowerCase().replace('wakes in', 'wake-up time')).join(' and ')}, ${nth(rank(worst))} of ${N} on ${ax[worst][0].toLowerCase()}`, 'one kitchen screen against eight others, A to H; on every scale up is better, standby with Wi-Fi on, example data');
    const x = linear(0, 5, 100, 1020), y0 = 490, y1 = 176, Y = i => linear(ax[i][2], ax[i][3], y0, y1), th = d => { let s = `M${x(0) - 34},${r1(Y(0)(d[0]))} H${x(0)}`; for (let i = 1; i < 6; i++) { const m = (x(i) - x(i - 1)) * .46, a = r1(Y(i - 1)(d[i - 1])), b = r1(Y(i)(d[i])); s += ` C${r1(x(i - 1) + m)},${a} ${r1(x(i) - m)},${b} ${r1(x(i))},${b}`; } return s + ` h34`; };
    const cls = v => v[0] < 200 ? 'sand' : v[0] < 300 ? 'teal' : 'plum';
    ax.forEach((a, i) => { f.rect(x(i) - 4, y1 - 12, 8, y0 - y1 + 24, { r: 4, fill: C.zone2 }); });
    Object.values(rest).forEach(v => f.path(th(v), { tone: f.mix(cls(v), C.page, .22), w: 4.5 }));
    Object.entries(rest).forEach(([k, v]) => ax.forEach((a, i) => f.circle(x(i), Y(i)(v[i]), 4.4, { fill: C.page, stroke: cls(v), sw: 2.4 })));
    f.path(th(me), { tone: C.page, w: 11 }); f.path(th(me), { tone: 'blue', w: 6 });
    ax.forEach(([n, u, lo, hi, d], i) => {
      const y = Y(i)(me[i]), r = rank(i), t = i === 0 ? `$${me[i]}` : `${me[i].toFixed(d)}${u === 'inch' ? '″' : ' ' + u}`; f.circle(x(i), y, 7.5, { fill: C.page, stroke: C.blue, sw: 4 });
      f.text(x(i), 112, n, { size: 16, weight: 600, anchor: 'middle' }); f.text(x(i), 132, i === 0 ? 'less is better' : ax[i][3] > ax[i][2] ? 'more is better' : 'less is better', { size: 13, fill: C.mut, anchor: 'middle' });
      f.pill(x(i) + 14, y + (i === worst ? 24 : -22), t, { anchor: 'start', size: 14, weight: 600, h: 26 });
      f.text(x(i), y0 + 46, nth(r), { size: r === 1 || i === worst ? 24 : 18, weight: 600, anchor: 'middle', fill: r === 1 || i === worst ? C.blue : C.ink }); f.text(x(i), y0 + 65, `of ${N}`, { size: 13, fill: C.mut, anchor: 'middle' });
    });
    Object.entries(rest).forEach(([k, v]) => f.text(x(0) - 48, Y(0)(v[0]) + 5, k, { size: 14, weight: 600, anchor: 'middle', fill: cls(v) + 'D' }));
    f.legend(66, 594, [['blue', 'ours'], ['sand', 'under $200'], ['teal', '$200 to $300'], ['plum', 'over $300']]);
  },
},
{
  name: 'yield-chain', w: 1120, h: 620,
  aria: 'A band of one thousand units runs left to right through seven stations and gets narrower as a stream of rejects falls from each; under every stream is a drawing of the fault, and the stream from gluing the glass, the widest, is the accent',
  tag: { en: 'Rolled yield · what falls off at each station', zh: '良率连乘 · 每一站漏掉的是什么' },
  cap: { en: 'The band and the streams share one scale, so a thicker stream is more scrap. Each fault is drawn, not named in a code, because the person who has to fix it needs to know what it looks like. The number at the end is the product of the seven yields.', zh: '带子和漏下去的细流用同一把尺，流得粗就是报废多。每种坏法都画出来，不写代号：要去改的人得先知道它长什么样。最后那个数是七站良率连乘的结果。' },
  draw(f) {
    const S = [['Solder', .975, 'Chip on end'], ['Board test', .985, 'Will not start'], ['Glue the glass', .925, 'Air under the glass'], ['Close the case', .975, 'Stripped screw'], ['Run 4 hours', .965, 'Dead columns'], ['Look it over', .97, 'Scratch'], ['Pack', .992, 'Crushed corner']], n0 = 1000;
    let n = n0, e = n0; const R = S.map(([a, y, b]) => { e *= y; const left = Math.round(e), lost = n - left; n = left; return { a, y, b, lost, left }; }), top = R.reduce((a, b) => b.lost > a.lost ? b : a), lo = Math.min(...S.map(s => s[1]));
    f.title(`Seven stations, none under ${Math.floor(lo * 100)}%, still lose ${Math.round(n0 - n)} of ${n0.toLocaleString('en-US')}: start with the glass`, 'a small screen on its way down the line, units left after each station, example data');
    const k = .21, y0 = 150, x = i => 128 + i * 142, rad = 26, fall = 432; let b = y0 + n0 * k;
    f.path(`M24,${y0} H1078 l18,${r1(n * k / 2)} l-18,${r1(n * k / 2)} H${x(6)} ` + [...R].reverse().map((r, j) => { const i = 6 - j; return `V${r1(y0 + (r.left + r.lost) * k)} H${i ? x(i - 1) : 24}`; }).join(' ') + ' Z', { fill: f.grad('belt', [[0, 'teal'], [1, f.mix('teal', C.tealT, .35)]], 'x') });
    R.forEach((r, i) => {
      const t = r.lost * k, X = x(i), c = r === top ? 'blue' : 'rose', cx = X + rad + t / 2;
      f.path(`M${X - 30},${r1(b - t)} H${X} A${r1(rad + t)},${r1(rad + t)} 0 0 1 ${r1(X + rad + t)},${r1(b + rad)} V${fall} H${X + rad} V${r1(b + rad)} A${rad},${rad} 0 0 0 ${X},${r1(b)} H${X - 30} Z`, { fill: c === 'blue' ? C.blue : f.grad('fall', [[0, 'rose'], [1, f.mix('rose', C.roseT, .3)]]) });
      f.line(X - 30, y0, X - 30, b - t, { tone: C.white, w: 2.5 }); f.text(X - 18, y0 - 30, r.a, { size: 14.5, weight: 600 }); f.text(X - 18, y0 - 11, `${(r.y * 100).toFixed(1)}%`, { size: 14, fill: C.mut }); b -= t;
      if (i < 6) f.text(X + 40, y0 + 34, Math.round(r.left), { size: 17, weight: 600, anchor: 'middle', fill: C.ink });
      stage(f, i, X + 40, y0 + (i === 6 ? 74 : 138));
      f.text(cx, fall + 124, r.b, { size: 14, weight: 600, anchor: 'middle' }); f.text(cx, fall + 145, `${Math.round(r.lost)} lost`, { size: 14, weight: c === 'blue' ? 600 : 400, fill: c === 'blue' ? C.blue : C.mut, anchor: 'middle' });
      fault[i](f, cx, fall + 54);
    });
    f.text(38, y0 + 36, n0.toLocaleString('en-US'), { size: 17, weight: 600 }); f.text(38, y0 + 55, 'in', { size: 14 });
    f.text(1058, y0 + 122, Math.round(n), { size: 30, weight: 600, anchor: 'end' }); f.text(1058, y0 + 142, `out, ${(n / n0 * 100).toFixed(0)}%`, { size: 14, anchor: 'end' });
  },
},
{
  name: 'pledge-curve', w: 1120, h: 614,
  aria: 'Thirty campaign days along a middle line: the running total climbs above it and the money of each day hangs below it; the first day and the last two are the accent and together bring in well over a third',
  tag: { en: 'Thirty days of pledges · the two ends carry it', zh: '众筹三十天 · 钱来在头和尾' },
  cap: { en: 'The total grows upward and the daily money hangs downward from the same line of days, so a steep piece of curve always has a long bar right under it. The flat stretch in the middle is normal. Plan the noise for the two ends.', zh: '累计往上长，每天的钱往下挂，共用中间那一排日子，所以曲线陡的地方，正下方一定有一根长柱。中间那段平是常态，力气留给头和尾。' },
  draw(f) {
    const rnd = rng(11), day = Array.from({ length: 30 }, (_, i) => { const d = i + 1; return Math.round((7.5 + 2.6 * rnd() + (d % 7 > 4 ? -2 : 0) + 108 * Math.exp(-i / 1.05) + 62 * Math.exp(-(30 - d) / 1.15)) * 10) / 10; });
    const all = sum(day), cum = day.reduce((a, v) => [...a, a.at(-1) + v], [0]), first = day[0] / all * 100, last = (day[28] + day[29]) / all * 100, goal = 250, gd = cum.findIndex(v => v >= goal);
    f.title(`Three days out of thirty bring in ${(first + last).toFixed(0)}% of the money`, `one crowdfunding campaign, ${money(all)}k in total, example data`);
    const X = linear(0, 30, 64, 1056), y0 = 398, up = linear(0, 1, y0 - 15, 112), dn = linear(0, Math.max(...day), y0 + 15, 582), bw = X(1) - X(0), pt = cum.map((v, i) => [X(i), up(v / all)]);
    [.25, .5, .75, 1].forEach(v => { f.line(X(0), up(v), X(30), up(v), { w: .8 }); f.text(X(0) - 9, up(v) + 4.5, v * 100 + '%', { size: 12.5, fill: C.mut, anchor: 'end' }); });
    f.poly([[X(0), up(0)], ...pt, [X(30), up(0)]], { close: true, fill: f.grad('sum', [[0, 'sand'], [1, 'sandT']]) });
    [[0, 1], [28, 30]].forEach(([a, b]) => { f.poly([[X(a), up(0)], ...pt.slice(a, b + 1), [X(b), up(0)]], { close: true, fill: f.mix(C.tint, C.blue, .22) }); });
    f.poly(pt, { tone: f.shade('sand', -.25), w: 3 }); [[0, 1], [28, 30]].forEach(([a, b]) => f.poly(pt.slice(a, b + 1), { tone: 'blue', w: 6 }));
    // 日子
    f.rect(X(0), y0 - 13, X(30) - X(0), 26, { r: 8, fill: C.zone2 }); [1, 5, 10, 15, 20, 25, 30].forEach(d => f.text(X(d - .5), y0 + 4.8, d, { size: 13, weight: 600, anchor: 'middle' }));
    f.text(X(0) - 9, y0 + 4.8, 'day', { size: 13, fill: C.mut, anchor: 'end' });
    day.forEach((v, i) => { const hot = i === 0 || i > 27; f.path(`M${r1(X(i) + 3)},${y0 + 15} H${r1(X(i + 1) - 3)} V${r1(dn(v) - 5)} q0,5 -5,5 h${r1(-(bw - 16))} q-5,0 -5,-5 Z`, { fill: hot ? 'blue' : f.mix('sand', C.sandT, .15) }); });
    // 标注
    f.text(X(1) + 16, up(cum[1] / all) + 6, `${first.toFixed(0)}% on day one`, { size: 19, weight: 600, fill: C.blue });
    f.text(X(28) - 16, up(cum[28] / all) - 26, `${last.toFixed(0)}% in the last 48 hours`, { size: 19, weight: 600, fill: C.blue, anchor: 'end' });
    f.text(X(1) + 10, dn(day[0]) - 6, `$${day[0]}k`, { size: 14, weight: 600 }); f.text(X(28) - 10, dn(day[29]) - 6, `$${day[29]}k on the last day`, { size: 14, weight: 600, anchor: 'end' });
    const mid = day.slice(3, 26), top = Math.max(...mid); f.bracket(X(3) + 4, X(26) - 4, dn(top) + 14, `days 4 to 26 bring about $${(sum(mid) / mid.length).toFixed(0)}k each`, { size: 14 });
    f.line(X(0), up(goal / all), X(gd - .5), up(goal / all), { tone: 'ink', w: 1.4, dash: '4 4' }); f.circle(X(gd - .5) , up(goal / all), 4.5, { fill: C.ink }); f.text(X(gd - .5), up(goal / all) - 14, `goal reached, day ${gd}`, { size: 14, weight: 600, anchor: 'middle' });
  },
},
];
