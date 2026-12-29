import { C, tw, linear, log10 } from '../scripts/figkit.mjs';
import { ui, kettle, counter } from './_props.mjs';

// 数据图里不常见、但一眼能看出事的那几种。数据用固定种子生成,每次重画都一样。

const r1 = v => Math.round(v * 10) / 10, sum = a => a.reduce((s, v) => s + v, 0);
/** 固定种子的随机数;norm 是正态分布。 */
const rng = s => { const u = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; u.norm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); return u; };
const quant = (a, p) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * p, k = Math.floor(i); return s[k] + ((s[k + 1] ?? s[k]) - s[k]) * (i - k); };
/** 厨房里出声的东西,底边中点 (x, y),高约 74。顺序和 range-bars 的数据一样。 */
const noisy = [
  (f, x, y) => { f.rect(x - 24, y - 78, 48, 78, { r: 5, fill: 'metal', stroke: f.shade('metal', -.25) }); f.line(x - 24, y - 50, x + 24, y - 50, { tone: f.shade('metal', -.3), w: 1.6 }); f.line(x - 17, y - 70, x - 17, y - 58, { tone: 'silicon', w: 3, cap: 'round' }); f.line(x - 17, y - 42, x - 17, y - 22, { tone: 'silicon', w: 3, cap: 'round' }); f.rect(x + 2, y - 40, 12, 15, { r: 1, fill: 'sandT' }); },
  (f, x, y) => kettle(f, x - 4, y, 66, 'clay'),
  (f, x, y) => { f.path(`M${x - 34},${y - 20} H${x + 34} l-6,20 h-56 Z`, { fill: 'metal' }); f.path(`M${x + 22},${y - 20} V${y - 60} q0,-14 -14,-14 h-6 q-10,0 -10,10 v6`, { tone: 'silicon', w: 7 }); f.path(`M${x - 8},${y - 54} V${y - 20}`, { tone: 'mist', w: 4.5 }); f.line(x + 22, y - 48, x + 36, y - 54, { tone: 'silicon', w: 5, cap: 'round' }); },
  (f, x, y) => { f.rect(x - 11, y - 82, 22, 30, { fill: f.shade('metal', -.08) }); f.path(`M${x - 13},${y - 54} H${x + 13} L${x + 40},${y - 32} V${y - 24} H${x - 40} V${y - 32} Z`, { fill: 'metal', tone: f.shade('metal', -.25), w: 1 }); [-20, 0, 20].forEach(d => f.path(`M${x + d},${y - 4} q-5,-4 0,-8 t0,-8`, { tone: 'rail', w: 2 })); },
  (f, x, y) => { f.path(`M${x - 34},${y} v-7 q0,-3 4,-3 h38 v-34 h22 v36 q0,8 -8,8 Z`, { fill: 'sage' }); f.path(`M${x - 34},${y - 72} h54 q14,0 14,15 t-14,15 h-54 q-6,0 -6,-6 v-18 q0,-6 6,-6 Z`, { fill: f.shade('sage', .16) }); f.line(x - 16, y - 42, x - 16, y - 30, { tone: 'silicon', w: 4 }); f.path(`M${x - 34},${y - 32} h34 q-1,22 -11,22 h-12 q-10,0 -11,-22 Z`, { fill: 'metal', tone: f.shade('metal', -.25), w: 1 }); f.circle(x + 20, y - 57, 5, { fill: 'silicon' }); },
];

export default [
{
  name: 'ridgeline', w: 1120, h: 660,
  aria: 'Twelve response-time distributions stacked like mountain ridges, one per release, sliding left and getting narrower from pale to dark; the latest release in front is the accent',
  tag: { en: 'Ridgeline · twelve releases sliding left', zh: '山脊图 · 十二个版本一路往左' },
  cap: { en: 'A median per release would be a line going down. The ridges also show the shape: the early ones have a second hump on the right, the slow requests, and that hump is gone from release 2.6 on. Each ridge is a smoothed count of 600 requests.', zh: '只画每版的中位数，就是一条往下走的线。山脊还看得见形状：早几版右边有第二个小峰，那是慢请求，从 2.6 版起就没有了。每一条是 600 次请求平滑以后的样子。' },
  draw(f) {
    const N = 12, rnd = rng(5), med = i => 430 * Math.exp(-i * .082) - 6 * Math.sin(i * 2.1), S = Array.from({ length: N }, (_, i) => Array.from({ length: 600 }, () => { const slow = i < 6 && rnd() < .24 - i * .016; return slow ? med(i) * (1.72 + .11 * rnd.norm()) : med(i) * Math.exp(rnd.norm() * (.17 - i * .003)); })), m = S.map(a => quant(a, .5));
    f.title(`Twelve releases took the typical wait from ${m[0].toFixed(0)} to ${m[11].toFixed(0)} ms, and the slow hump is gone`, 'time to answer a request, 600 requests per release, simulated');
    const X = linear(0, 1000, 120, 1010), y = i => 176 + i * 38, bw = 17, grid = Array.from({ length: 251 }, (_, j) => j * 4), kde = a => grid.map(g => sum(a.map(v => Math.exp(-.5 * ((g - v) / bw) ** 2))) / a.length / bw / Math.sqrt(2 * Math.PI)), D = S.map(kde), H = 118 / Math.max(...D.flat());
    [0, 200, 400, 600, 800, 1000].forEach(v => { f.line(X(v), 120, X(v), y(N - 1) + 6, { w: .8 }); f.text(X(v), y(N - 1) + 28, v ? v : '0 ms', { size: 13, fill: C.mut, anchor: 'middle' }); });
    f.text(1096, 116, 'median', { size: 13, fill: C.mut, anchor: 'end' }); f.text(24, 116, 'release', { size: 13, fill: C.mut });
    D.forEach((d, i) => {
      const last = i === N - 1, col = last ? C.blue : f.ramp('depth', .2 + i / N * .66), pts = grid.map((g, j) => [X(g), r1(y(i) - d[j] * H)]), a = pts.findIndex(p => y(i) - p[1] > .3), b = pts.findLastIndex(p => y(i) - p[1] > .3), q = pts.slice(Math.max(0, a - 1), b + 2);
      f.line(X(0), y(i), X(1000), y(i), { tone: last ? 'blue' : f.ramp('depth', .3), w: 1 });
      f.poly([[q[0][0], y(i)], ...q, [q.at(-1)[0], y(i)]], { close: true, fill: col }); f.poly(pts.filter(p => y(i) - p[1] > 2.4 && p[0] < X(last ? 1000 : i < 6 ? med(i) * 1.42 : 1000)), { tone: C.page, w: 2.2 });
      f.text(24, y(i) + 1, `2.${i}`, { size: 14, weight: 600, fill: last ? C.blue : C.ink }); f.text(1096, y(i) + 1, `${m[i].toFixed(0)} ms`, { size: 14, weight: last ? 600 : 400, fill: last ? C.blue : C.ink, anchor: 'end' });
    });
    f.poly(m.map((v, i) => [X(v), y(i) - 7]), { tone: C.white, w: 1.6, dash: '1 5' }); m.forEach((v, i) => f.circle(X(v), y(i) - 7, 3.4, { fill: C.white }));
    const hx = X(med(0) * 1.72); f.text(hx + 62, y(0) - 34, 'the slow ones', { size: 14, weight: 600 }); f.text(hx + 62, y(0) - 16, 'about one request in four', { size: 13, fill: C.mut }); f.path(`M${r1(hx + 56)},${y(0) - 38} Q${r1(hx + 26)},${y(0) - 44} ${r1(hx + 8)},${y(0) - 30}`, { tone: 'gray', w: 1.3 });
  },
},
{
  name: 'rank-lines', w: 1120, h: 640,
  aria: 'Eight features ranked by use over six months, drawn as crossing ribbons that each end at a small picture of the feature; voice, the accent, falls from first place to last',
  tag: { en: 'Rank ribbons · who climbed, who fell', zh: '排名变化 · 谁上去了，谁掉下来' },
  cap: { en: 'Only the order is drawn, not the amount, so a crossing always means one feature overtook another. Each ribbon ends at a picture of the screen it stands for, which is quicker to find than a name in a legend.', zh: '只画名次，不画用量，所以两条线一交叉，就是谁超过了谁。每条线的尽头接着那个功能的画面，比回头去图例里找名字快。' },
  draw(f) {
    const D = { Voice: [[1, 1, 3, 5, 7, 8], 'blue', 'listen'], Recipes: [[2, 3, 1, 2, 2, 2], 'sand', 'recipe'], Timers: [[3, 2, 2, 1, 1, 1], 'sand', 'timer'], Weather: [[4, 4, 4, 3, 4, 4], 'teal', 'clock'], 'Home controls': [[5, 5, 6, 6, 5, 5], 'teal', 'grid'], Photos: [[6, 6, 5, 4, 3, 3], 'plum', 'photo'], Videos: [[7, 8, 7, 7, 6, 6], 'plum', 'text'], Lists: [[8, 7, 8, 8, 8, 7], 'teal', 'done']}, E = Object.entries(D), V = D.Voice[0], nth = n => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][n];
    f.title(`Voice ranked ${nth(V[0])} in month one and ${V[5] === E.length ? 'last' : nth(V[5])} by month six`, 'features of a kitchen screen ranked by minutes of use, 1 is the most used, example data');
    const X = linear(1, 6, 70, 800), Y = linear(1, 8, 140, 572), W = 13;
    for (let m = 1; m <= 6; m++) { f.line(X(m), Y(1) - 24, X(m), Y(8) + 24, { w: 1 }); f.text(X(m), Y(8) + 48, m === 1 ? 'month 1' : m, { size: 13.5, fill: C.mut, anchor: 'middle' }); }
    const d = r => r.slice(1).reduce((s, v, i) => { const a = X(i + 1), b = X(i + 2), h = (b - a) * .5; return s + ` C${r1(a + h)},${r1(Y(r[i]))} ${r1(b - h)},${r1(Y(v))} ${r1(b)},${r1(Y(v))}`; }, `M${X(1)},${r1(Y(r[0]))}`) + ` H${X(6) + 60}`;
    [...E.slice(1), E[0]].forEach(([n, [r, c]]) => { const v = c === 'blue'; f.path(d(r), { tone: C.page, w: W + (v ? 9 : 6) }); f.path(d(r), { tone: c, w: v ? W + 3 : W }); r.forEach((k, i) => { if (i && i < 5) f.circle(X(i + 1), Y(k), 3.6, { fill: C.white }); }); [0, 5].forEach(i => { f.circle(X(i + 1), Y(r[i]), 16, { fill: c }); f.text(X(i + 1), Y(r[i]) + 5.4, r[i], { size: 15.5, weight: 600, anchor: 'middle', fill: C.white }); }); });
    E.forEach(([n, [r, c, k]]) => { const y = Y(r[5]), w = 76, h = 47.5, x = 866; f.rect(x - 3, y - h / 2 - 3, w + 6, h + 6, { r: 6, fill: C.dark }); if (n === 'Videos') { f.rect(x, y - h / 2, w, h, { r: 3, fill: 'plum' }); f.path(`M${x + 31},${r1(y - 10)} v20 l17,-10 Z`, { fill: C.white, tone: C.white, w: 2 }); } else ui(f, x, y - h / 2, w, h, k, { t: { clock: '18°', timer: '9' }[k], key: 'rk' + k }); const mv = r[0] - r[5]; f.text(x + 94, y - 1, n, { size: 15.5, weight: 600, fill: c === 'blue' ? C.blue : C.ink }); f.text(x + 94, y + 17, mv ? `${mv > 0 ? 'up' : 'down'} ${Math.abs(mv)}` : 'no change', { size: 13.5, fill: c === 'blue' ? C.blue : C.mut }); });
    f.legend(1096, 98, [['box:sand', 'cooking'], ['box:teal', 'household'], ['box:plum', 'for fun']], { end: true });
  },
},
{
  name: 'dumbbell', w: 1120, h: 600,
  aria: 'Eight tasks with the seconds they took before and after a redesign joined by a bar, sorted from the biggest gain down; seven bars point left and one, renaming a timer, points right and is the accent',
  tag: { en: 'Before and after pairs · one went the wrong way', zh: '哑铃图 · 有一项走反了' },
  cap: { en: 'Two dots and the distance between them. Sorting by the gain turns the list into an argument, and the odd one out lands at the bottom by itself. The bar fades from before to after, so its direction needs no arrow.', zh: '两个点，加上它们中间的距离。按改善多少排好，走反的那一项自己就落到最底下。连着的那一段从改前的颜色过渡到改后的颜色，不用箭头也知道往哪边走。' },
  draw(f) {
    const T = [['Turn on the oven light', 14, 4], ['Set a second timer', 19, 6], ['Find last week’s recipe', 38, 17], ['Dim the screen', 12, 6], ['Add milk to the list', 17, 10], ['Skip a step', 9, 6], ['Join the Wi-Fi', 34, 25], ['Rename a timer', 13, 21, 'renaming a timer']].map(t => ({ n: t[0], a: t[1], b: t[2], ing: t[3], d: (t[2] - t[1]) / t[1] })).sort((p, q) => p.d - q.d), worse = T.filter(t => t.d > 0), num = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
    f.title(`${num[T.length - worse.length]} tasks got faster; ${worse.map(t => `${t.ing} now takes ${t.b - t.a} seconds longer`).join(', ')}`, 'median seconds to finish, 24 people before and after the new home screen, example data');
    const X = linear(0, 40, 268, 1000), y = i => 142 + i * 52;
    [0, 10, 20, 30, 40].forEach(v => { f.line(X(v), y(0) - 32, X(v), y(7) + 30, { w: .9 }); f.text(X(v), y(7) + 52, v ? v : '0 s', { size: 13, fill: C.mut, anchor: 'middle' }); });
    T.forEach((t, i) => {
      const bad = t.d > 0, [l, r] = [Math.min(t.a, t.b), Math.max(t.a, t.b)], c = bad ? 'blue' : 'teal'; if (bad) f.rect(24, y(i) - 25, 1072, 50, { r: 14, fill: C.tint });
      f.text(40, y(i) + 5.4, t.n, { size: 15.5, weight: 600 });
      f.path(`M${X(l)},${y(i) - 9} H${X(r)} v18 H${X(l)} Z`, { fill: f.grad(bad ? 'db1' : 'db0', bad ? [[0, 'sand'], [1, 'blue']] : [[0, 'teal'], [1, 'sand']], 'x') });
      f.circle(X(t.a), y(i), 18, { fill: 'sand' }); f.text(X(t.a), y(i) + 5.2, t.a, { size: 15, weight: 600, anchor: 'middle' }); f.circle(X(t.b), y(i), 18, { fill: c }); f.text(X(t.b), y(i) + 5.2, t.b, { size: 15, weight: 600, anchor: 'middle', fill: C.white });
      f.text(1080, y(i) + 5.6, `${bad ? '+' : '−'}${Math.abs(t.d * 100).toFixed(0)}%`, { size: 17, weight: 600, anchor: 'end', fill: bad ? C.blue : C.ink });
    });
    f.legend(1096, 94, [['dot:sand', 'before'], ['dot:teal', 'after']], { end: true });
  },
},
{
  name: 'beeswarm', w: 1120, h: 600,
  aria: 'Two hundred and forty dots, one per answer, piled along a time scale without overlapping and coloured by kind of request; the few beyond two seconds are the accent and sit alone on the right',
  tag: { en: 'Beeswarm · every answer is a dot', zh: '蜂群图 · 一次回答一个点' },
  cap: { en: 'A histogram hides single cases and a scatter plot hides crowding. Here every answer keeps its own dot, pushed sideways only as far as it takes not to touch another, so a crowd looks like a crowd and an outlier can be counted.', zh: '直方图看不见单个，散点图看不出拥挤。这里每次回答都有自己的一个点，只往旁边挪到刚好不碰着别人，所以扎堆就是一团，掉队的几个数得清。' },
  draw(f) {
    // [名字, 个数, 中位秒数, 对数标准差, 颜色]
    const K = [['Timers', 70, .18, .085, 'sage'], ['Lights', 60, .39, .075, 'sand'], ['Recipes', 50, .8, .07, 'teal'], ['Open questions', 60, 1.55, .1, 'plum']], rnd = rng(7), slow = 2, R = 9.2, gap = 1.6;
    const D = K.flatMap(([n, c, m, s, col]) => { const z = Array.from({ length: c * 15 }, () => rnd.norm()).sort((a, b) => a - b); return Array.from({ length: c }, (_, i) => ({ n, col, v: m * 10 ** (s * z[i * 15 + 7]) })); }).sort((a, b) => a.v - b.v), late = D.filter(d => d.v > slow), who = [...new Set(late.map(d => d.n))];
    f.title(`${late.length} of ${D.length} answers took over ${slow === 2 ? 'two' : slow} seconds, ${who.length === 1 ? `and every one was ${who[0] === 'Open questions' ? 'an open question' : who[0]}` : 'across ' + who.length + ' kinds'}`, 'seconds from the end of the sentence to the first word back, log scale, simulated');
    const X = log10(.095, 3.6, 40, 1080), cy = 330; let put = [], best = 1e9;
    f.rect(X(slow), 96, 1096 - X(slow), 440, { r: 16, fill: C.tint });
    // 横坐标不动,只上下挪到不碰为止。先后次序影响堆的形状:随机排 80 遍,留最扁的一种
    for (let n = 0; n < 80; n++) { const got = [], ord = D.map(d => [rnd(), d]).sort((a, b) => a[0] - b[0]); ord.forEach(([, d]) => { const x = X(d.v), near = got.filter(p => Math.abs(x - p.x) < 2 * R + gap), ys = [0]; near.forEach(p => { const h = Math.sqrt((2 * R + gap) ** 2 - (x - p.x) ** 2); ys.push(p.y + h, p.y - h); }); const y = ys.filter(y => near.every(p => (x - p.x) ** 2 + (y - p.y) ** 2 >= (2 * R + gap) ** 2 - .01)).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; got.push({ ...d, x, y }); }); const tall = Math.max(...got.map(p => Math.abs(p.y))) * 40 + sum(got.map(p => Math.abs(p.y))); if (tall < best) { best = tall; put = got; } }
    [.1, .2, .5, 1, 2].forEach(v => { f.line(X(v), 536, X(v), 530, { tone: 'gray' }); f.text(X(v), 556, v === .1 ? '0.1 s' : v, { size: 13.5, fill: C.mut, anchor: 'middle' }); }); f.line(40, 536, 1096, 536, { tone: 'gray', w: 1.2 });
    put.forEach(d => f.circle(d.x, cy + d.y, R, { fill: d.v > slow ? 'blue' : d.col }));
    K.forEach(([n, c, , , col]) => { const own = put.filter(p => p.n === n), m = quant(own.map(p => p.v), .5), x = X(m), top = cy + Math.min(...put.filter(p => Math.abs(p.x - x) < 62).map(p => p.y)) - R; f.line(x, top - 8, x, top - 26, { tone: col + 'D', w: 1.4 }); f.text(x, top - 54, n, { size: 16, weight: 600, fill: col + 'D', anchor: 'middle' }); f.text(x, top - 35, `half within ${m.toFixed(m < 1 ? 2 : 1)} s`, { size: 13.5, fill: C.mut, anchor: 'middle' }); });
    f.text(1080, 126, 'over two seconds', { size: 15, weight: 600, fill: C.blue, anchor: 'end' }); f.text(1080, 145, 'our own two-second line', { size: 13.5, fill: C.mut, anchor: 'end' });
  },
},
{
  name: 'range-bars', w: 1120, h: 640,
  aria: 'Five kitchen noises standing on a counter with a tall bar of loudness rising from each; a horizontal band shows how loud the timer still is one to three metres away, the accent, and only the stand mixer reaches into it',
  tag: { en: 'Quietest, usual, loudest · against one band', zh: '最小、平常、最大 · 对着一条带子看' },
  cap: { en: 'Each bar runs from the quietest reading to the loudest, with the usual one in the circle. The band is the alarm after it has crossed the room: six decibels less for every doubling of distance. A bar that stays under the band is a noise the timer is louder than; hearing it also depends on pitch and on the ear.', zh: '每根柱子从最轻量到最响，圆圈里是平常的读数。横着的带子是闹铃传过厨房以后还剩多响：距离每翻一倍少 6 分贝。柱子没碰到带子，就是定时器比那种声音响；听不听得见，还要看音高和耳朵。' },
  draw(f) {
    // 分贝 dB(A):最轻、中位、最响;闹铃在 1 米处的声级,3 米处按自由场衰减算
    const N = [['Fridge', 31, 36, 42], ['Kettle', 48, 57, 64], ['Running tap', 52, 58, 63], ['Extractor hood', 54, 62, 69], ['Stand mixer', 67, 76, 84]], L1 = 80, L3 = L1 - 20 * Math.log10(3), over = N.filter(n => n[3] > L3);
    f.title(`At three metres the timer is still louder than every kitchen noise except the ${over.map(n => n[0].toLowerCase()).join(' and the ')}`, `loudness at the cook’s ear in dB(A), alarm set to ${L1} dB at 1 m, open-air estimate, example readings`);
    const X = i => 178 + i * 198, Y = linear(25, 90, 470, 92), W = 56, base = 566;
    [30, 40, 50, 60, 70, 80].forEach(v => { f.line(66, Y(v), 1096, Y(v), { w: .8 }); f.text(56, Y(v) + 4.5, v, { size: 13, fill: C.mut, anchor: 'end' }); }); f.text(24, 92, 'dB(A)', { size: 13, fill: C.mut });
    f.rect(66, Y(L1), 1030, Y(L3) - Y(L1), { fill: C.tint }); f.line(66, Y(L1), 1096, Y(L1), { tone: 'blue', w: 2 }); f.line(66, Y(L3), 1096, Y(L3), { tone: 'blue', w: 2 });
    f.text(78, Y(L1) + 22, `the timer, 1 m away: ${L1} dB`, { size: 14.5, weight: 600, fill: C.blue }); f.text(78, Y(L3) - 11, `the timer, 3 m away: ${L3.toFixed(0)} dB`, { size: 14.5, weight: 600, fill: C.blue });
    N.forEach(([n, a, m, b], i) => { const x = X(i), loud = b > L3, c = 'mist';
      f.rect(x - W / 2, Y(b), W, Y(a) - Y(b), { r: W / 2, fill: f.grad('nb', [[0, 'mistD'], [.5, 'mist'], [1, f.mix('mist', C.mistT, .5)]]) }); if (loud) f.rect(x - W / 2 - 4, Y(b) - 4, W + 8, Y(a) - Y(b) + 8, { r: W / 2 + 4, fill: 'none', stroke: C.ink, sw: 1.6, dash: '3 4' });
      f.line(x, Y(a) + 6, x, base - 88, { tone: 'rail', w: 1.6, dash: '1 6', cap: 'round' }); f.circle(x, Y(m), 20, { fill: C.white }); f.text(x, Y(m) + 5.4, m, { size: 17, weight: 600, anchor: 'middle' }); [[Y(b) + 14, b, 'ink'], [Y(a) - 5, a, 'mut']].forEach(([y, v, t]) => { f.rect(x + W / 2 + 7, y - 13, 24, 18, { fill: C.page }); f.text(x + W / 2 + 10, y, v, { size: 14, fill: t }); });
      noisy[i](f, x, base); f.text(x, base + 44, n, { size: 15.5, weight: 600, anchor: 'middle' }); });
    counter(f, 66, base, 1030, 14);
  },
},
{
  name: 'request-river', w: 1120, h: 660,
  aria: 'One thousand spoken requests flow from what was asked, through where it was answered, to how it ended; each kind keeps its colour, and open questions, the accent, make up most of the river that ends in giving up',
  tag: { en: 'Request river · who ends up giving up', zh: '请求的流向 · 放弃的都是谁' },
  cap: { en: 'Every ribbon keeps the colour of the question it started as, all the way to the end. That is what makes the last column readable: the smallest box is almost all one colour. Widths are counts, and every box adds up on both sides.', zh: '每条带子从头到尾都是最初那类问题的颜色，所以最后一列能看懂：最小的那一格，几乎只有一种颜色。宽度就是次数，每一格进来多少、出去多少都对得上。' },
  draw(f) {
    // 每类:[次数, 颜色, 在哪答的比例 {设备, 家里网络, 云端}, 各处的结果比例 [一次成, 再问一遍, 放弃]]
    const K = { 'Set a timer': [340, 'mist', [1, 0, 0]], 'Lights and plugs': [210, 'sand', [.1, .9, 0]], 'Find a recipe': [190, 'teal', [.6, 0, .4]], 'Play music': [120, 'plum', [0, .35, .65]], 'Open questions': [140, 'blue', [0, 0, 1]] }, PL = ['On the device', 'Home network', 'Cloud'], EN = ['Done first time', 'Asked again', 'Gave up'], end = { 'Set a timer': [.95, .04, .01], 'Lights and plugs': [.9, .08, .02], 'Find a recipe': [.8, .15, .05], 'Play music': [.82, .13, .05], 'Open questions': [.36, .29, .35] };
    const F = []; Object.entries(K).forEach(([k, [n, , p]]) => p.forEach((q, i) => { const m = Math.round(n * q); if (!m) return; const b = Math.round(m * end[k][1]), c = Math.round(m * end[k][2]); [m - b - c, b, c].forEach((v, j) => v && F.push({ k, i, j, v })); }));
    const all = sum(F.map(d => d.v)), cnt = fn => sum(F.filter(fn).map(d => d.v)), bad = cnt(d => d.j === 2), oq = cnt(d => d.k === 'Open questions'), bo = cnt(d => d.k === 'Open questions' && d.j === 2);
    f.title(`Open questions are ${(oq / all * 100).toFixed(0)}% of what people ask and ${(bo / bad * 100).toFixed(0)}% of what they give up on`, `${all.toLocaleString('en-US')} spoken requests to a kitchen screen, example log`);
    const k = .405, W = 18, X = [218, 562, 906], keys = Object.keys(K), stack = (names, fn, gap) => { const t = sum(names.map((_, i) => cnt(d => fn(d) === i))) * k + gap * (names.length - 1); let y = 376 - t / 2; return names.map((n, i) => { const v = cnt(d => fn(d) === i), o = { n, v, y, h: v * k, l: y, r: y }; y += o.h + gap; return o; }); };
    const A = stack(keys, d => keys.indexOf(d.k), 20), B = stack(PL, d => d.i, 42), E = stack(EN, d => d.j, 42);
    // 每一段在两头各占一截,按来源的次序往下排;带子是两条贝塞尔夹着的面
    const band = (x0, y0, x1, y1, h, c, hot) => { const m = (x0 + x1) / 2; f.path(`M${x0},${r1(y0)} C${m},${r1(y0)} ${m},${r1(y1)} ${x1},${r1(y1)} v${r1(h)} C${m},${r1(y1 + h)} ${m},${r1(y0 + h)} ${x0},${r1(y0 + h)} Z`, { fill: hot ? c : f.mix(c, C.page, .42) }); };
    const S1 = [], S2 = []; keys.forEach((n, ki) => PL.forEach((_, i) => { const v = cnt(d => d.k === n && d.i === i); if (v) S1.push({ ki, i, v }); })); [...S1].sort((a, b) => a.ki - b.ki || a.i - b.i).forEach(s => { s.y0 = A[s.ki].r; A[s.ki].r += s.v * k; }); [...S1].sort((a, b) => a.i - b.i || a.ki - b.ki).forEach(s => { s.y1 = B[s.i].l; B[s.i].l += s.v * k; });
    F.forEach(d => S2.push({ ...d, ki: keys.indexOf(d.k) })); [...S2].sort((a, b) => a.i - b.i || a.j - b.j || a.ki - b.ki).forEach(s => { s.y0 = B[s.i].r; B[s.i].r += s.v * k; }); [...S2].sort((a, b) => a.j - b.j || a.i - b.i || a.ki - b.ki).forEach(s => { s.y1 = E[s.j].l; E[s.j].l += s.v * k; });
    const hotLast = (a, b) => (a.ki === 4) - (b.ki === 4); S1.sort(hotLast).forEach(s => band(X[0] + W, s.y0, X[1], s.y1, s.v * k, K[keys[s.ki]][1], s.ki === 4)); S2.sort(hotLast).forEach(s => band(X[1] + W, s.y0, X[2], s.y1, s.v * k, K[keys[s.ki]][1], s.ki === 4));
    A.forEach((o, i) => { f.rect(X[0], o.y, W, o.h, { r: 3, fill: K[o.n][1] }); f.text(X[0] - 14, o.y + o.h / 2 - 1, o.n, { size: 15.5, weight: 600, anchor: 'end', fill: i === 4 ? C.blue : C.ink }); f.text(X[0] - 14, o.y + o.h / 2 + 18, o.v, { size: 14, fill: C.mut, anchor: 'end' }); });
    B.forEach(o => { f.rect(X[1], o.y, W, o.h, { r: 3, fill: C.ink }); const a = tw(o.n, 15, 600), x = X[1] + W / 2 - (a + 8 + tw(o.v, 14)) / 2; f.text(x, o.y - 11, o.n, { size: 15, weight: 600 }); f.text(x + a + 8, o.y - 11, o.v, { size: 14, fill: C.mut }); });
    E.forEach((o, i) => { f.rect(X[2], o.y, W, o.h, { r: 3, fill: C.ink }); f.text(X[2] + W + 14, o.y + o.h / 2 - 1, o.n, { size: 15.5, weight: 600, fill: i === 2 ? C.blue : C.ink }); f.text(X[2] + W + 14, o.y + o.h / 2 + 18, i === 2 ? `${bo} of ${o.v} were open` : o.v, { size: 14, fill: i === 2 ? C.blue : C.mut }); });
    ['What they asked', 'Who answered', 'How it ended'].forEach((t, i) => f.text(i === 0 ? X[0] + W : i === 1 ? X[1] + W / 2 : X[2], 98, t, { size: 13.5, fill: C.mut, anchor: ['end', 'middle', undefined][i] }));
  },
},
];
