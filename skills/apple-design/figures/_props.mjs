// 道具:场景图反复要画的东西 —— 屏幕里的画面、厨房用品、人、手、手机、笔记本。文件名带下划线,不当图源码读。
import { C } from '../scripts/figkit.mjs';
import { iso, rr, circ, mat } from '../scripts/isokit.mjs';

// ── 屏幕里的画面。(x, y, w, h) 是发光区;小于 150 宽的只留大字 ────────────────────
const fit = (w, k, lo, hi) => Math.max(lo, Math.min(hi, Math.round(w * k)));
export function ui(f, x, y, w, h, kind = 'clock', o = {}) {
  const s = w >= 170, L = C.darktext, M = C.darkmut, cx = x + w / 2, cy = y + h / 2, big = fit(w, 0.17, 15, 64), sm = fit(w, 0.055, 12.5, 17), r = o.r ?? Math.max(3, w * 0.025), pad = w * 0.075;
  f.rect(x, y, w, h, { r, fill: kind === 'sleep' ? '#15171c' : 'lcd' }); f.use('#15171c');
  const T = (a, b, t, p = {}) => f.text(a, b, t, { size: sm, fill: L, ...p });
  if (kind === 'clock') { T(x + pad, cy + big * .3, o.t || '7:40', { size: big, weight: 600 }); if (s) { T(x + pad, cy + big * .3 + sm * 1.6, o.sub || 'Tuesday, light rain', { fill: M }); f.circle(x + w - pad - w * .09, y + h * .32, w * .07, { fill: 'sand' }); } }
  else if (kind === 'recipe') {
    f.rect(x + pad * .7, y + pad * .7, w * .36, h - pad * 1.4, { r: r, fill: 'sand' }); const bx = x + pad * .7 + w * .18, by = cy; f.circle(bx, by, Math.min(w * .15, h * .3), { fill: 'white' }); f.circle(bx, by, Math.min(w * .115, h * .23), { fill: 'clay' }); f.circle(bx - w * .03, by - w * .02, w * .028, { fill: 'sage' }); f.circle(bx + w * .04, by + w * .02, w * .022, { fill: 'rose' });
    const tx = x + w * .5; if (s) { T(tx, y + h * .27, o.t || 'Tomato soup', { weight: 600, size: fit(w, .066, 12.5, 22) }); [.7, .9, .55].forEach((q, i) => f.rect(tx, y + h * (.41 + i * .13), w * .4 * q, Math.max(3, h * .035), { r: 2, fill: i ? 'silicon' : 'darkmut' })); f.pill(tx, y + h * .82, o.b || 'Step 2 of 5', { anchor: 'start', tone: 'teal', size: 12.5, h: 22, pad: 9 }); }
    else [.7, .9, .55].forEach((q, i) => f.rect(tx, y + h * (.26 + i * .2), w * .4 * q, 4, { r: 2, fill: i ? 'silicon' : 'darktext' }));
  } else if (kind === 'timer') {
    const R = Math.min(w, h) * .33, a = (o.p ?? .64) * 2 * Math.PI, tx = cx + R * Math.sin(a), ty = cy - R * Math.cos(a), W = Math.max(4, R * .15);
    f.circle(cx, cy, R, { fill: 'none', stroke: 'silicon', sw: W }); f.path(`M${cx},${cy - R} A${R},${R} 0 ${a > Math.PI ? 1 : 0} 1 ${tx.toFixed(1)},${ty.toFixed(1)}`, { tone: o.tone || 'sand', w: W });
    T(cx, cy + big * .24, o.t || '6:20', { size: Math.max(12.5, Math.min(fit(w, .13, 13, 46), (R - W) * 1.9 / (String(o.t || '6:20').length * .56))), weight: 600, anchor: 'middle' });
  } else if (kind === 'listen') {
    const N = Math.max(9, Math.round(w / 11)), gw = (w - pad * 2) / N; for (let i = 0; i < N; i++) { const e = Math.sin(Math.PI * (i + .5) / N), v = e * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .63 + 1))), H = Math.max(4, h * .5 * v); f.rect(x + pad + i * gw + gw * .22, cy - H / 2 - (s ? h * .06 : 0), gw * .56, H, { r: gw * .28, fill: i % 3 ? 'teal' : 'mist' }); }
    if (s) T(cx, y + h - pad * .9, o.t || '“ten minutes for the pasta”', { fill: M, anchor: 'middle' });
  } else if (kind === 'grid') {
    const cs = ['teal', 'sand', 'plum', 'sage', 'clay', 'mist'], g = w * .035, cw = (w - pad * 2 - g * 2) / 3, ch = (h - pad * 2 - g) / 2; for (let i = 0; i < 6; i++) f.rect(x + pad + (i % 3) * (cw + g), y + pad + (i / 3 | 0) * (ch + g), cw, ch, { r: r, fill: cs[i] });
  } else if (kind === 'photo') {
    f.clip(o.key || `ph${Math.round(x)}-${Math.round(y)}`, `M${x},${y} h${w} v${h} h${-w} Z`, () => { f.rect(x, y, w, h, { fill: f.grad('phsky', [[0, 'mist'], [1, 'sandT']]) }); f.circle(x + w * .72, y + h * .34, h * .11, { fill: 'white' }); f.path(`M${x},${y + h * .7} L${x + w * .3},${y + h * .42} L${x + w * .52},${y + h * .66} L${x + w * .74},${y + h * .48} L${x + w},${y + h * .72} V${y + h} H${x} Z`, { fill: 'sage' }); f.path(`M${x},${y + h * .86} Q${x + w * .4},${y + h * .66} ${x + w},${y + h * .88} V${y + h} H${x} Z`, { fill: 'sageD' }); });
  } else if (kind === 'done') { f.circle(cx, cy - (s ? h * .08 : 0), Math.min(w, h) * .2, { fill: 'sage' }); const q = Math.min(w, h) * .09; f.path(`M${cx - q},${cy - (s ? h * .08 : 0)} l${q * .7},${q * .7} l${q * 1.2},${-q * 1.4}`, { stroke: C.white, w: Math.max(2, q * .32) }); if (s) T(cx, y + h - pad, o.t || 'Soup is ready', { anchor: 'middle' }); }
  else if (kind === 'sleep') f.circle(x + w - pad, y + pad, 2, { fill: 'rubber' });
  else if (kind === 'text') T(cx, cy + (o.size || big) * .34, o.t, { size: o.size || big, weight: 600, anchor: 'middle' });
  return f;
}

/** 一块只有边框的屏,左上角 (x, y),没有支架。 */
export function panel(f, x, y, w, h, kind, o) { const b = Math.max(3, w * .035); f.rect(x, y, w, h, { r: Math.max(4, w * .05), fill: C.dark }); return ui(f, x + b, y + b, w - b * 2, h - b * 2, kind, o); }

// ── 厨房和人 ──────────────────────────────────────────────────────────────
/** 杯子,底边中点 (x, y),高 h。 */
export function mug(f, x, y, h, c = 'clay') { const w = h * .82, d = f.shade(c, -.2); f.path(`M${x + w * .48},${y - h * .78} q${w * .4},0 ${w * .4},${h * .28} t${-w * .42},${h * .3}`, { tone: d, w: h * .09 }); f.path(`M${x - w / 2},${y - h} h${w} v${h * .8} q0,${h * .2} ${-h * .2},${h * .2} h${-(w - h * .4)} q${-h * .2},0 ${-h * .2},${-h * .2} Z`, { fill: c }); f.rect(x - w / 2, y - h, w, h * .09, { r: 2, fill: d }); return f; }
/** 水壶。 */
export function kettle(f, x, y, h, c = 'mist') { const w = h * .9, d = f.shade(c, -.22); f.path(`M${x - w * .34},${y - h * .78} q0,${-h * .28} ${w * .34},${-h * .28} t${w * .34},${h * .28}`, { tone: d, w: h * .07 }); f.path(`M${x + w * .36},${y - h * .5} L${x + w * .66},${y - h * .72} l${w * .05},${h * .07} L${x + w * .42},${y - h * .26} Z`, { fill: d }); f.path(`M${x - w * .32},${y - h * .76} h${w * .64} q${w * .16},${h * .3} ${w * .14},${h * .62} q0,${h * .14} ${-w * .12},${h * .14} h${-w * .68} q${-w * .12},0 ${-w * .12},${-h * .14} q${-w * .02},${-h * .32} ${w * .14},${-h * .62} Z`, { fill: c }); f.rect(x - w * .2, y - h * .81, w * .4, h * .07, { r: 3, fill: d }); f.circle(x, y - h * .85, h * .04, { fill: d }); return f; }
/** 盆栽。 */
export function plant(f, x, y, h, c = 'clay') { const s = f.shade('leaf', -.18), pt = h * .34; const leaf = (a, l, w, col) => { const t = a * Math.PI / 180, ex = x + Math.sin(t) * l, ey = y - pt - Math.cos(t) * l, nx = Math.cos(t) * w, ny = Math.sin(t) * w, mx = (x + ex) / 2, my = (y - pt + ey) / 2; f.path(`M${x},${y - pt} Q${mx + nx},${my + ny} ${ex},${ey} Q${mx - nx},${my - ny} ${x},${y - pt} Z`, { fill: col }); }; leaf(-52, h * .46, h * .11, s); leaf(50, h * .5, h * .11, s); leaf(-24, h * .62, h * .12, 'leaf'); leaf(27, h * .58, h * .12, 'leaf'); leaf(2, h * .7, h * .12, s); f.path(`M${x - h * .19},${y - pt} h${h * .38} l${-h * .05},${pt} h${-h * .28} Z`, { fill: c }); f.rect(x - h * .21, y - pt - h * .03, h * .42, h * .07, { r: 3, fill: f.shade(c, -.16) }); return f; }
/** 一碗柠檬。 */
export function bowl(f, x, y, w, c = 'plum') { [[-.22, -.36], [.05, -.42], [.27, -.34]].forEach(([a, b], i) => f.circle(x + w * a, y + w * b, w * .14, { fill: i === 1 ? 'sand' : f.shade('sand', .12) })); f.path(`M${x - w / 2},${y - w * .34} h${w} q${-w * .06},${w * .34} ${-w * .34},${w * .34} h${-w * .32} q${-w * .28},0 ${-w * .34},${-w * .34} Z`, { fill: c }); return f; }
/** 锅。 */
export function pan(f, x, y, w, c = 'silicon') { f.rect(x + w * .44, y - w * .31, w * .5, w * .07, { r: 3, fill: f.shade(c, .2) }); f.path(`M${x - w / 2},${y - w * .36} h${w} v${w * .24} q0,${w * .12} ${-w * .12},${w * .12} h${-w * .76} q${-w * .12},0 ${-w * .12},${-w * .12} Z`, { fill: c }); return f; }
/** 手指点按:指尖在 (x, y),手从 dir 方向伸过来('r' 右下 · 'l' 左下 · 'd' 正下)。s 是手指粗。 */
export function hand(f, x, y, s = 22, dir = 'r', o = {}) {
  const a = { r: -38, l: 38, d: 0 }[dir], c = o.skin || 'skin', d = f.shade(c, -.2), S = s;
  f.raw(`<g transform="translate(${x},${y}) rotate(${a})">`);
  f.path(`M${-S * .5},${S * .5} A${S * .5},${S * .5} 0 0 1 ${S * .5},${S * .5} V${S * 2.5} Q${S * .9},${S * 2.2} ${S * 1.45},${S * 2.45} Q${S * 1.9},${S * 2.35} ${S * 2.25},${S * 2.85} Q${S * 2.75},${S * 2.85} ${S * 2.8},${S * 3.6} V${S * 4.8} Q${S * 2.75},${S * 5.8} ${S * 2.15},${S * 6.6} H${-S * .35} Q${-S * .8},${S * 5.5} ${-S * 1.9},${S * 4.7} Q${-S * 2.3},${S * 4.1} ${-S * 1.7},${S * 3.8} Q${-S * 1.1},${S * 3.6} ${-S * .5},${S * 4.2} Z`, { fill: c, tone: d, w: 1.4 });
  f.path(`M${S * 1.45},${S * 2.5} V${S * 3.5} M${S * 2.2},${S * 2.95} V${S * 3.8}`, { tone: d, w: 1.2 }); f.path(`M${-S * .26},${S * .55} Q0,${S * .2} ${S * .26},${S * .55} V${S * .85} Q0,${S * 1} ${-S * .26},${S * .85} Z`, { fill: f.shade(c, .4) });
  f.rect(-S * .75, S * 6.35, S * 3.3, S * 1.5, { r: S * .3, fill: o.sleeve || 'mist' });
  f.raw('</g>'); return f;
}
/** 半身人像,侧脸朝左('l')或朝右('r')。(x, y) 是台面高度上身体中线;h 是从台面到头顶。 */
export function person(f, x, y, h, dir = 'l', o = {}) {
  const c = o.shirt || 'mist', m = dir === 'l' ? 1 : -1, k = h / 100;
  f.raw(`<g transform="translate(${x},${y}) scale(${m * k},${k})">`);
  f.path('M-24,0 Q-27,-38 -14,-52 Q-4,-60 8,-57 Q24,-52 26,-24 L27,0 Z', { fill: c });
  f.path('M-5,-54 L-6,-68 L9,-66 L9,-55 Q2,-50 -5,-54 Z', { fill: f.shade('skin', -.1) });
  f.path('M-12,-94 Q-15,-88 -14.5,-84 L-17.5,-79 Q-17,-77.4 -14.6,-77.2 L-14.4,-72 Q-14,-67.4 -8,-67.6 Q2,-66 7,-72 L10,-86 Q6,-98 -4,-98 Z', { fill: 'skin' });
  f.path('M-12,-93 Q-10,-101 1,-101 Q14,-100 14,-86 Q14,-76 8,-71 Q8,-80 4,-86 Q-4,-88 -12,-93 Z', { fill: o.hair || 'silicon' });
  f.path('M10,-44 Q16,-24 2,-16 L-22,-15', { tone: f.shade(c, -.16), w: 9 }); f.circle(-24, -15, 4.6, { fill: 'skin' });
  f.raw('</g>'); return f;
}
/** 笔记本电脑正面,底边中点 (x, y),屏宽 w。fn 画屏里的内容。 */
export function laptop(f, x, y, w, fn) { const h = w * .62; f.rect(x - w / 2, y - h - 8, w, h, { r: 8, fill: C.dark }); f.rect(x - w / 2 + 6, y - h - 2, w - 12, h - 14, { r: 3, fill: C.white, stroke: C.line }); fn?.(x - w / 2 + 6, y - h - 2, w - 12, h - 14); f.path(`M${x - w * .58},${y - 9} H${x + w * .58} L${x + w * .55},${y} H${x - w * .55} Z`, { fill: C.metal }); return f; }
/** 手机正面,左上角 (x, y)。 */
export function phone(f, x, y, w, fn) { const h = w * 2.05; f.rect(x, y, w, h, { r: w * .17, fill: C.dark }); f.rect(x + w * .05, y + w * .05, w * .9, h - w * .1, { r: w * .13, fill: C.white }); fn?.(x + w * .05, y + w * .05, w * .9, h - w * .1); f.rect(x + w * .36, y + w * .09, w * .28, w * .07, { r: w * .035, fill: C.dark }); return h; }
/** 台面:一条木色台板。 */
export const counter = (f, x, y, w, h = 14) => { f.rect(x, y, w, h, { r: 3, fill: 'wood' }); f.line(x + 2, y + 1, x + w - 2, y + 1, { tone: f.shade('wood', .4), w: 1.4 }); return f; };

export { iso, rr, circ, mat };
