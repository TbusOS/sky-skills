// 场景:一天里什么时候用、声音传到哪。画的是谁家都有的东西,不指哪一个产品。
import { C, linear, contour } from '../scripts/figkit.mjs';
import { ui } from './_props.mjs';

const D2R = Math.PI / 180, r1 = v => Math.round(v * 10) / 10;
const waves = (f, x, y, r, dir = 0, o = {}) => { for (let i = 0; i < (o.n || 3); i++) { const R = r * (1 + i * (o.gap || .62)), a = (dir - (o.span || 34)) * D2R, b = (dir + (o.span || 34)) * D2R; f.path(`M${r1(x + R * Math.cos(a))},${r1(y + R * Math.sin(a))} A${r1(R)},${r1(R)} 0 0 1 ${r1(x + R * Math.cos(b))},${r1(y + R * Math.sin(b))}`, { tone: o.tone || 'blue', w: o.w || 2.4 }); } };

export default [
{
  name: 'day-ribbon', w: 1120, h: 602,
  aria: 'Twenty-four hours drawn as a ribbon of sky from night to night, with the screen shown at six moments and a power strip under it; the sleeping hours are the accent',
  tag: { en: 'A day on one ribbon · when it is used', zh: '一天的长带 · 什么时候在用' },
  cap: { en: 'The sky colour tells the time before anyone reads an axis. Screens hang from the hour they belong to, and the strip under them turns the same hours into energy. Every total in the sentence is added up from the blocks.', zh: '天色先把时间说了，不用看坐标。屏幕画面挂在它出现的那个钟点上，下面一条把同样的钟点换成耗电。标题里的数都是从这些色块加出来的。' },
  draw(f) {
    const S = [[0, 6.5, 'sleep'], [6.5, 8, 'glance'], [8, 12, 'sleep'], [12, 12.75, 'cook'], [12.75, 17.5, 'sleep'], [17.5, 19.25, 'cook'], [19.25, 22.5, 'photo'], [22.5, 24, 'sleep']];
    const W = { sleep: 0.6, glance: 4.2, cook: 9.6, photo: 5.1 }, N = { sleep: ['Asleep', 'blue'], glance: ['Glance', 'mist'], cook: ['Cooking', 'clay'], photo: ['Photos', 'plum'] };
    const hrs = k => S.filter(s => s[2] === k).reduce((a, s) => a + s[1] - s[0], 0), wh = k => hrs(k) * W[k], all = Object.keys(W).reduce((a, k) => a + wh(k), 0);
    f.title(`Dark for nearly ${Math.ceil(hrs('sleep'))} of 24 hours, so the sleeping screen is the one to design first`, 'one weekday in a family kitchen, example log');
    const x = linear(0, 24, 24, 1096), y = 292, h = 62;
    f.rect(24, y, 1072, h, { r: 16, fill: f.grad('sky', Array.from({ length: 13 }, (_, i) => [i / 12, f.ramp('sky', i / 12)]), 'x') });
    // 太阳和月亮走一道弧
    [[3, 'moon'], [8, 'sun'], [13, 'sun'], [18, 'sun'], [22.8, 'moon']].forEach(([t, k]) => { const cx = x(t), cy = y + h / 2 + 12 - 22 * Math.sin(Math.PI * (k === 'sun' ? (t - 5) / 15 : .5)); if (k === 'sun') f.circle(cx, cy, 10, { fill: f.mix('sand', '#ffffff', .35) }); else { f.circle(cx, cy, 8, { fill: f.mix('sand', '#ffffff', .6) }); f.circle(cx + 4, cy - 2.5, 7, { fill: f.ramp('sky', t / 24) }); } });
    [0, 6, 12, 18, 24].forEach(t => f.text(x(t), y + h + 22, t === 24 ? '24:00' : `${t}:00`, { size: 13, fill: C.mut, anchor: t === 0 ? undefined : t === 24 ? 'end' : 'middle' }));
    // 六个时刻
    [[3.2, 'sleep', '', 'Dark', 'one dot says it is alive'], [7.2, 'clock', { t: '7:12', sub: 'rain at nine' }, 'Glance', 'two seconds, from the door'], [10.6, 'sleep', '', 'Dark', 'nobody home'], [12.4, 'recipe', {}, 'Cooking', 'hands are wet'], [18.1, 'timer', { t: '6:20' }, 'Cooking', 'read from the table'], [21.6, 'photo', {}, 'Photos', 'after dinner']].forEach(([t, kind, o, a, b], i) => {
      const w = 154, hh = w * .625, cx = 101 + i * 183.6, sx = x(t);
      f.rect(cx - w / 2 - 5, 98, w + 10, hh + 10, { r: 8, fill: C.dark }); ui(f, cx - w / 2, 103, w, hh, kind, { ...(o || {}), key: 'd' + i });
      f.text(cx - w / 2, 230, a, { size: 14.5, weight: 600 }); f.text(cx - w / 2, 248, b, { size: 12.5, fill: C.mut });
      f.path(`M${cx},${258} C${cx},${276} ${sx},${268} ${sx},${y - 3}`, { tone: 'gray', w: 1.2 }); f.circle(sx, y, 3.5, { fill: C.ink });
    });
    // 状态带和耗电
    const y2 = 412; f.text(24, y2 - 13, 'What it is doing', { size: 13, weight: 600 }); S.forEach(([a, b, k]) => { f.rect(x(a) + 1, y2, x(b) - x(a) - 2, 26, { r: 6, fill: N[k][1] }); if (b - a > 1.4) f.text((x(a) + x(b)) / 2, y2 + 17.5, N[k][0], { size: 12.5, weight: 600, anchor: 'middle', fill: C.white }); });
    const y3 = 522, p = linear(0, 11, 0, 58); f.text(24, y2 + 54, 'What it draws', { size: 13, weight: 600 });
    S.forEach(([a, b, k]) => f.rect(x(a) + 1, y3 - p(W[k]), x(b) - x(a) - 2, p(W[k]), { r: 3, fill: N[k][1] === 'blue' ? 'blue' : N[k][1] })); f.line(24, y3 + .5, 1096, y3 + .5, { tone: 'gray', w: 1.2 });
    let cx = 24; [['sleep'], ['glance'], ['cook'], ['photo']].forEach(([k]) => { f.circle(cx + 5, 555, 5, { fill: N[k][1] }); f.text(cx + 18, 559.5, `${N[k][0]}  ${hrs(k)} h`, { size: 14, weight: 600 }); f.text(cx + 18, 578, `${wh(k).toFixed(1)} Wh, ${Math.round(wh(k) / all * 100)}% of the energy`, { size: 13, fill: C.mut }); cx += 268; });
  },
},
{
  name: 'sound-map', w: 1120, h: 640,
  aria: 'Floor plan of a flat filled with bands of loudness that fade from the kitchen screen outward; the level stays high on the sofa and falls to almost nothing behind three shut doors, which are the accent',
  tag: { en: 'Sound map · who hears the bell', zh: '声音地图 · 铃响了谁听得见' },
  cap: { en: 'Loudness is painted on the plan the way a weather map paints rain. Bands follow the path the sound really walks, through the opening and round its edge, and the step at a shut door is a true jump. Change one level at the top and every room is worked out again.', zh: '像天气图画雨量那样，把响度涂在户型图上。声音按真实能走的路算：穿过门洞，绕过边角，遇到关着的门就掉一大截。改最上面那个响度，每个房间都会重算。' },
  draw(f) {
    const L1 = 66, door = 25, wall = 38, src = [.62, 2.15], open = [3.4, 2.75, 4.55], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);   // 1 米处响度、关着的门、墙各挡多少 dB;米
    const free = p => { if (p[0] <= open[0]) return len(src, p); const y = src[1] + (p[1] - src[1]) * (open[0] - src[0]) / (p[0] - src[0]); if (y >= open[1] && y <= open[2]) return len(src, p); const e = [open[0], y < open[1] ? open[1] : open[2]]; return len(src, e) + len(e, p); };
    const D = { child: [6.2, 2.1], bed: [7, 2.62], bath: [7, 4.1] }, behind = (d, walls) => p => { const a = L1 - 20 * Math.log10(free(d) + Math.max(.25, len(d, p))) - door, b = L1 - 20 * Math.log10(len(src, p)) - wall * walls; return 10 * Math.log10(10 ** (a / 10) + 10 ** (b / 10)); }, air = p => L1 - 20 * Math.log10(Math.max(.3, free(p)));
    const R = [[0, 0, 3.4, 5.1, p => L1 - 20 * Math.log10(Math.max(.3, len(src, p)))], [3.4, 2.1, 3.6, 3, air], [3.4, 0, 3.6, 2.1, behind(D.child, 1)], [7, 0, 3.6, 3.3, behind(D.bed, 2)], [7, 3.3, 3.6, 1.8, behind(D.bath, 2)]];
    const sofa = [5.55, 4.3], pillow = [9.95, 1.2], cot = [4.35, 1], db = (r, p) => Math.round(R[r][4](p));
    f.title(`${db(1, sofa)} dB on the sofa, ${db(3, pillow)} by the pillow: the shut door does the work`, `a kitchen screen ringing at ${L1} dB, one metre away; simple model: 6 dB less per doubling, ${door} dB for a shut door, ${wall} for a wall`);
    const K = 100, X = v => 30 + v * K, Y = v => 92 + v * K, lo = 15, hi = 75, st = 3, col = v => { const u = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return u < .62 ? f.mix('page', 'teal', .06 + .7 * (u / .62) ** 1.5) : f.mix(f.mix('page', 'teal', .76), 'tealD', (u - .62) / .38 * .9); };
    R.forEach(([x, y, w, h, fn], i) => { const q = .1, m = .3, G = Array.from({ length: Math.round((h + 2 * m) / q) + 1 }, (_, j) => Array.from({ length: Math.round((w + 2 * m) / q) + 1 }, (_, a) => fn([x - m + a * q, y - m + j * q]))); f.clip('r' + i, `M${X(x)},${Y(y)} H${X(x + w)} V${Y(y + h)} H${X(x)} Z`, () => { f.rect(X(x), Y(y), w * K, h * K, { fill: col(lo) }); for (let v = lo; v < hi; v += st) { const d = contour(G, v, (a, j) => [X(x - m + a * q), Y(y - m + j * q)]); if (d) f.path(d, { fill: col(v + st / 2), tone: f.mix(col(v + st / 2), '#ffffff', .4), w: 1 }); } }); });
    // 家具:白描,不抢颜色
    const box = (x, y, w, h, r = 8, o = {}) => f.rect(X(x), Y(y), w * K, h * K, { r, fill: C.white, stroke: C.rail, sw: 1.2, ...o });
    box(.06, .5, .6, 4.1, 4, { fill: 'wood', stroke: f.shade('wood', -.2) }); box(.12, 3.2, .48, .7, 7, { fill: 'metal', stroke: f.shade('metal', -.25) }); [[.25, .75], [.48, .75], [.25, 1], [.48, 1]].forEach(([a, b]) => f.circle(X(a), Y(b), 9, { fill: 'none', stroke: 'rubber', sw: 2 })); f.circle(X(2.2), Y(1.35), 52, { fill: C.white, stroke: C.rail, sw: 1.2 }); [[1.45, 1.35], [2.95, 1.35], [2.2, .62], [2.2, 2.08]].forEach(([a, b]) => f.circle(X(a), Y(b), 17, { fill: C.white, stroke: C.rail, sw: 1.2 }));
    box(4.3, 4.05, 2.3, .85, 16); box(4.44, 4.0, .98, .56, 10); box(5.46, 4.0, .98, .56, 10); box(4.75, 3.2, 1.25, .42, 8, { fill: 'wood', stroke: f.shade('wood', -.2) }); box(8.5, .3, 2, 1.75, 12); box(8.5, .3, 1.35, 1.75, 12, { fill: 'mistT' }); [.45, 1.24].forEach(b => box(9.98, b, .42, .66, 10)); box(3.6, .55, 1.55, .9, 12); box(4.0, .55, 1.15, .9, 12, { fill: 'sandT' }); box(3.66, .7, .3, .6, 8);
    box(8.9, 4.35, 1.55, .65, 22); f.circle(X(8.3), Y(4.65), 20, { fill: C.white, stroke: C.rail, sw: 1.2 });
    // 墙和门
    const W = (a, b, c, d) => f.line(X(a), Y(b), X(c), Y(d), { tone: 'ink', w: 9, cap: 'square' }); W(0, 0, 10.6, 0); W(10.6, 0, 10.6, 5.1); W(0, 5.1, 10.6, 5.1); W(0, 0, 0, 5.1); W(3.4, 0, 3.4, open[1]); W(3.4, open[2], 3.4, 5.1); W(3.4, 2.1, 5.8, 2.1); W(6.6, 2.1, 7, 2.1); W(7, 0, 7, 2.22); W(7, 3.02, 7, 3.7); W(7, 4.5, 7, 5.1); W(7, 3.3, 10.6, 3.3);
    [[5.8, 2.1, 6.6, 2.1], [7, 2.22, 7, 3.02], [7, 3.7, 7, 4.5]].forEach(([a, b, c, d]) => f.line(X(a), Y(b), X(c), Y(d), { tone: 'blue', w: 8, cap: 'butt' }));
    // 响的那台
    f.rect(X(.2), Y(1.98), 36, 34, { r: 6, fill: 'shell', stroke: f.shade('shell', -.28) }); f.rect(X(.42), Y(1.9), 11, 50, { r: 3, fill: C.dark }); waves(f, X(.62), Y(2.15), 15, 0, { tone: 'white', n: 3, w: 2.6, span: 38 });
    // 读数
    const say = (p, r, t, o = {}) => { const v = db(r, p), x = X(p[0]) + (o.dx || 0), y = Y(p[1]) + (o.dy || 0); f.circle(X(p[0]), Y(p[1]), 5, { fill: C.ink, stroke: C.white, sw: 1.5 }); f.text(x, y, `${v} dB`, { size: 24, weight: 600, anchor: o.an }); f.text(x, y + 19, t, { size: 13.5, anchor: o.an }); };
    say([2.2, 2.9], 0, 'cooking', { dx: 12, dy: 10 }); say(sofa, 1, 'on the sofa', { dx: 60, dy: -84 }); say(pillow, 3, 'by the pillow', { dx: -40, dy: 122, an: 'middle' }); say(cot, 2, 'the child asleep', { dx: 98, dy: -20 }); say([9.6, 3.85], 4, 'in the bath', { dx: 14, dy: 10 });
    f.text(X(7.16), Y(2.68), 'shut door', { size: 14.5, weight: 600, fill: C.blue }); f.text(X(7.16), Y(2.87), `takes ${door} dB`, { size: 13.5, fill: C.blue });
  },
},
];
