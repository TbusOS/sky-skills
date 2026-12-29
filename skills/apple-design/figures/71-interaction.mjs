// 交互的画法:分镜、手势、泳道蓝图、画面地图。用的都是市面上人人见过的东西。
import { C, tw, wrap, linear } from '../scripts/figkit.mjs';
import { hand, phone, mug } from './_props.mjs';

// ── 人。全身侧面,朝右;关节按角度摆,脚自己落到地上 ─────────────────────────────
const D2R = Math.PI / 180, r2 = v => Math.round(v * 100) / 100;
/** 从 p 出发走 l 远:0° 朝下,正角度朝前。 */
const go = (p, a, l) => [p[0] + l * Math.sin(a * D2R), p[1] + l * Math.cos(a * D2R)];
/** 两头粗细不同的圆头条。胳膊、腿、手指都用它拼。 */
const limb = (p, a, q, b) => {
  const D = Math.hypot(q[0] - p[0], q[1] - p[1]) || .01, t = Math.atan2(q[1] - p[1], q[0] - p[0]), s = Math.acos(Math.max(-1, Math.min(1, (a - b) / D))), at = (c, r, u) => `${r2(c[0] + r * Math.cos(u))},${r2(c[1] + r * Math.sin(u))}`;
  return `M${at(p, a, t + s)} A${a},${a} 0 ${s < Math.PI / 2 ? 1 : 0} 1 ${at(p, a, t - s)} L${at(q, b, t - s)} A${b},${b} 0 ${s > Math.PI / 2 ? 1 : 0} 1 ${at(q, b, t + s)} Z`;
};
// 每条腿 [大腿, 小腿, 脚掌],每条胳膊 [上臂, 前臂];near 是靠近读者的那一侧
const POSE = {
  stand: { lean: 0, near: [2, 0, 0], far: [-5, -4, 0], arm: [-3, 8], arm2: [5, 12] },
  read: { lean: 1, near: [2, 0, 0], far: [-6, -4, 0], arm: [10, 118], arm2: [5, 12], nod: 12 },
  walk: { lean: 4, near: [25, 6, -16], far: [-15, -40, 32], arm: [-26, -8], arm2: [24, 48] },
  walkread: { lean: 4, near: [-15, -42, 32], far: [25, 6, -16], arm: [8, 112], arm2: [-24, -8], nod: 14 },
  sit: { lean: -7, near: [84, 4, 0], far: [80, -4, 0], arm: [14, 74], arm2: [10, 66], seat: 27 },
};
/** 脚底在 (x, y),身高 h。o: coat legs hair scarf bag apron phone dir('l' 朝左) */
function body(f, x, y, h, pose, o = {}) {
  const P = { ...(typeof pose === 'string' ? POSE[pose] : pose), ...(o.pose || {}) }, k = h / 100, H = [0, 0], coat = o.coat || 'mist', pants = o.legs || 'silicon', dark = f.shade(coat, -.18), shoe = o.shoe || 'ink';
  const leg = ([a, b, c]) => { const K = go(H, a, 23), A = go(K, b, 21); return { a, K, A, c, low: A[1] + 4.6 * Math.cos(c * D2R) + (c > 0 ? 9 : 3.4) * Math.sin(Math.abs(c) * D2R) }; };
  const N = leg(P.near), F = leg(P.far), low = P.seat ? P.seat + 4.6 : Math.max(N.low, F.low);
  const drawLeg = (L, c) => { f.path(limb(H, 6.6, L.K, 4.6), { fill: c }); f.path(limb(L.K, 4.6, L.A, 3), { fill: c }); f.raw(`<g transform="translate(${r2(L.A[0])},${r2(L.A[1])}) rotate(${L.c})">`); f.path('M-3.6,-2 Q-4.4,4.6 -3,4.6 H9 Q10.4,4.6 9.8,2.8 Q8.6,.6 3.4,-2 Z', { fill: shoe }); f.raw('</g>'); };
  const S = go(H, 180 - P.lean, 29), drawArm = ([a, b], c, near) => { const E = go(S, a, 16), W = go(E, b, 14.5); f.path(limb(W, 2.3, go(W, b, 2.6), 2.3), { fill: near ? 'skin' : f.shade('skin', -.12) }); if (near && o.phone) { f.raw(`<g transform="translate(${r2(W[0])},${r2(W[1])}) rotate(${180 - b - 18})">`); f.rect(-1.4, -9, 3.4, 9.6, { r: .9, fill: C.dark }); f.raw('</g>'); } f.path(limb(S, 4.6, E, 3.7), { fill: c }); f.path(limb(E, 3.7, W, 2.9), { fill: c }); return W; };
  f.raw(`<g transform="translate(${r2(x)},${r2(y - low * k)}) scale(${r2(k * (o.dir === 'l' ? -1 : 1))},${r2(k)})">`);
  drawArm(P.arm2, dark, false); drawLeg(F, f.shade(pants, -.24));
  if (o.bag) { f.raw(`<g transform="rotate(${P.lean})">`); f.rect(-15.5, -30, 12, 23, { r: 4.5, fill: o.bag }); f.rect(-15.5, -17, 9, 8, { r: 2.5, fill: f.shade(o.bag, -.16) }); f.raw('</g>'); }
  drawLeg(N, pants);
  // 上身和衣摆:衣摆跟着两条大腿张开
  const hem = o.short ? 3 : 15, a = go(H, N.a, hem), b = go(H, F.a, hem), fr = P.seat ? 9 : Math.max(a[0], b[0]) + 7, bk = P.seat ? -8 : Math.min(a[0], b[0]) - 7, hy = P.seat ? 5 : hem;
  f.path(`M${r2(S[0] - 6.4)},${r2(S[1] - 1)} Q${r2(S[0] - 1)},${r2(S[1] - 6.6)} ${r2(S[0] + 5)},${r2(S[1] - 2.4)} Q${r2(S[0] + 9)},${r2(S[1] + 7)} 7.6,-6 Q7.8,2 ${r2(fr)},${r2(hy)} H${r2(bk)} Q-9,0 -7.4,-8 Q${r2(S[0] - 9.4)},${r2(S[1] + 9)} ${r2(S[0] - 6.4)},${r2(S[1] - 1)} Z`, { fill: coat });
  if (o.apron) f.path(`M${r2(S[0] + 3)},${r2(S[1] + 5)} Q9.4,-14 7.8,-6 L9.2,20 H-1 L0,-12 Z`, { fill: o.apron });
  // 头
  const hd = go(S, 180 - P.lean, 13); f.path(limb(go(S, 180, 0), 2.9, hd, 2.7), { fill: f.shade('skin', -.12) });
  f.raw(`<g transform="translate(${r2(hd[0] + .6)},${r2(hd[1])}) rotate(${P.nod || 0}) scale(-.48,.48) translate(2,84)">`);
  f.path('M-12,-94 Q-15,-88 -14.5,-84 L-17.5,-79 Q-17,-77.4 -14.6,-77.2 L-14.4,-72 Q-14,-67.4 -8,-67.6 Q2,-66 7,-72 L10,-86 Q6,-98 -4,-98 Z', { fill: 'skin' });
  if (o.bun) f.circle(15, -92, 6.4, { fill: o.hair || 'silicon' });
  f.path(o.bob ? 'M-12,-93 Q-10,-102 1,-102 Q15,-101 15.5,-86 Q16.5,-74 14,-66 Q8,-63 3,-66 Q6,-78 1,-86 Q-6,-88 -12,-93 Z' : 'M-12,-93 Q-10,-101 1,-101 Q14,-100 14,-86 Q14,-76 8,-71 Q8,-80 4,-86 Q-4,-88 -12,-93 Z', { fill: o.hair || 'silicon' }); f.raw('</g>');
  if (o.scarf) f.path(`M${r2(S[0] - 5)},${r2(S[1] - 3.4)} Q${r2(S[0])},${r2(S[1] - 7.4)} ${r2(S[0] + 5.4)},${r2(S[1] - 4.6)} L${r2(S[0] + 5.6)},${r2(S[1] - 1)} Q${r2(S[0])},${r2(S[1] + 1.6)} ${r2(S[0] - 5.6)},${r2(S[1] + .4)} Z M${r2(S[0] - 4)},${r2(S[1] - 2)} L${r2(S[0] - 11)},${r2(S[1] + 9)} l4.6,1.6 L${r2(S[0])},${r2(S[1])} Z`, { fill: o.scarf });
  drawArm(P.arm, o.apron ? dark : f.shade(coat, -.08), true);
  f.raw('</g>'); return f;
}

/** 右手从右下伸过来,食指尖在 A、拇指尖在 B;s 是手指粗。先画全部轮廓再画全部填色,手指和手掌就连成一块。 */
function twoFingers(f, A, B, s, o = {}) {
  const c = o.skin || 'skin', d = f.shade(c, -.2), K = [A[0] * .3 + 104, A[1] * .3 + 112], T = [B[0] * .35 + 82, B[1] * .3 + 146];
  const L = [[`M${A} Q${r2(A[0] * .45 + K[0] * .55 + 12)},${r2(A[1] * .55 + K[1] * .45 - 12)} ${r2(K[0])},${r2(K[1])}`, s], [`M${r2(K[0] + 16)},${r2(K[1] - 4)} L${r2(K[0] + 8)},${r2(K[1] + 34)}`, s * 1.08], [`M${r2(K[0] + 33)},${r2(K[1] + 7)} L${r2(K[0] + 24)},${r2(K[1] + 44)}`, s * 1.04], [`M${r2(K[0] + 48)},${r2(K[1] + 22)} L${r2(K[0] + 38)},${r2(K[1] + 54)}`, s * .96], [`M${B} Q${r2(B[0] * .5 + T[0] * .5 - 6)},${r2(B[1] * .5 + T[1] * .5 + 8)} ${r2(T[0])},${r2(T[1])}`, s * 1.1]];
  const palm = `M${r2(K[0] - 7)},${r2(K[1])} L${r2(K[0] + 44)},${r2(K[1] + 24)} Q${r2(K[0] + 62)},${r2(K[1] + 70)} ${r2(K[0] + 66)},${r2(K[1] + 130)} H${r2(K[0] + 4)} Q${r2(T[0] - 2)},${r2(T[1] + 40)} ${r2(T[0] - 4)},${r2(T[1] + 8)} Z`;
  L.forEach(([p, w]) => f.path(p, { tone: d, w: w + 2.8 })); f.path(palm, { fill: c, tone: d, w: 2.8 }); f.path(palm, { fill: c }); L.slice(1, 4).reverse().forEach(([p, w]) => { f.path(p, { tone: d, w: w + 2 }); f.path(p, { tone: c, w }); }); f.path(palm, { fill: c, op: .99 }); [L[4], L[0]].forEach(([p, w]) => f.path(p, { tone: c, w }));
  const nail = (P, Q) => { const a = Math.atan2(Q[1] - P[1], Q[0] - P[0]) / D2R - 90; f.raw(`<g transform="translate(${P}) rotate(${r2(a)})">`); f.path(`M${-s * .26},${s * .02} Q0,${-s * .34} ${s * .26},${s * .02} V${s * .32} Q0,${s * .48} ${-s * .26},${s * .32} Z`, { fill: f.shade(c, .4) }); f.raw('</g>'); };
  nail(A, [A[0] * .45 + K[0] * .55 + 12, A[1] * .55 + K[1] * .45 - 12]); nail(B, [B[0] * .5 + T[0] * .5 - 6, B[1] * .5 + T[1] * .5 + 8]); return f;
}
/** 背影,只露上半身。头顶在 (x, y),h 是全身高。 */
function behind(f, x, y, h, o = {}) {
  const k = h / 100, c = o.coat || 'sand'; f.raw(`<g transform="translate(${x},${y}) scale(${k})">`);
  f.path('M-3.4,12 H3.4 L4.4,19 H-4.4 Z', { fill: f.shade('skin', -.14) }); f.path('M-5,17.4 Q-13.5,18.6 -14.6,26 L-17,48 L-12,49.5 L-11.4,62 H11.4 L12,49.5 L17,48 L14.6,26 Q13.5,18.6 5,17.4 Q0,20 -5,17.4 Z', { fill: c });
  f.path('M-11.2,28 L-12,49.5 M11.2,28 L12,49.5', { tone: f.shade(c, -.2), w: .8 });
  if (o.scarf) f.path('M-6.4,15.6 Q0,18.6 6.4,15.6 L7,19.4 Q0,22.6 -7,19.4 Z', { fill: o.scarf });
  if (o.bag) { f.rect(-9, 24, 18, 25, { r: 4.5, fill: o.bag }); f.rect(-6.4, 36, 12.8, 9.4, { r: 2, fill: f.shade(o.bag, -.16) }); f.path('M-3,24 Q0,20.6 3,24', { tone: f.shade(o.bag, -.3), w: 1.2 }); }
  f.path('M-6.8,6.4 Q-7,0 0,0 Q7,0 6.8,6.4 Q7.6,12.6 6,15.4 Q0,17.6 -6,15.4 Q-7.6,12.6 -6.8,6.4 Z', { fill: 'silicon' }); f.path('M0,1 V15', { tone: f.shade('silicon', .14), w: .5 });
  f.raw('</g>'); return f;
}

export default [
{
  name: 'storyboard', w: 1120, h: 690,
  aria: 'Six film frames of one woman catching a train, from a dark street at 06:41 to a bright harbour at 07:52; under them a strip of dawn sky holds the seconds she looked at her phone, drawn to scale',
  tag: { en: 'Storyboard · how long the phone is needed', zh: '分镜 · 手机到底用了多久' },
  cap: { en: 'Each frame is a place with its own light and camera distance, so the reader feels time passing before reading a clock. The number under a frame is how long the screen was needed there. The strip at the bottom puts those seconds back into the whole trip at true width.', zh: '每一格是一个真的地方，有自己的光线和镜头远近，不看钟也知道时间在走。格子下面的数是那一刻要看几秒手机。最下面一条把这些秒数按真实宽度放回整段路程里。' },
  draw(f) {
    const G = [[6 + 41 / 60, 4, 'Out the door', 'her 7:04 has been cancelled'], [6 + 49 / 60, 28, 'Walking', 'reads, decides, taps once'], [6 + 58 / 60, 0, 'In the hall', 'the big board says platform 4'], [7 + 2 / 60, 2, 'At the gate', 'the code, held still for a beep'], [7 + 14 / 60, 0, 'In her seat', 'nothing to do until the coast'], [7 + 52 / 60, 3, 'Nearly there', 'one buzz, four minutes ahead']];
    const end = 7 + 56 / 60, mins = Math.round((end - G[0][0]) * 60), all = G.reduce((a, g) => a + g[1], 0), W = 344, H = 200, hm = t => `${String(Math.floor(t + 1e-6)).padStart(2, '0')}:${String(Math.round((t % 1) * 60) % 60).padStart(2, '0')}`;
    f.title(`The phone gets ${all} seconds of a ${mins}-minute trip, ${G[1][1]} of them on one rebooking`, 'one commuter, one cancelled train, example timings; the number under each frame is how long she looks at the phone');
    const her = { coat: 'sand', bag: 'tealD', scarf: 'rose', bob: 1 }, sky = t => f.ramp('sky', t / 24), night = f.mix('silicon', 'plumD', .35);
    const glow = (key, x, y, r, c, a) => f.circle(x, y, r, { fill: f.glow(key, [[0, c, a], [1, c, 0]]) });
    const S = [
      () => { // 天没亮,门口的光
        f.rect(0, 0, W, H, { fill: f.grad('s1', [[0, sky(2.2)], [.55, sky(4)], [.82, sky(5.4)]]) }); f.circle(262, 34, 9, { fill: f.mix('sand', '#ffffff', .7) }); f.circle(266.5, 31, 8.4, { fill: sky(2.75) }); [[150, 22], [196, 46], [318, 26], [228, 18]].forEach(([a, b]) => f.circle(a, b, 1.1, { fill: C.white, op: .7 }));
        f.path('M110,166 V112 H142 V96 H176 V120 H204 V104 H236 V126 H262 V92 H290 V116 H344 V166 Z', { fill: f.mix(night, sky(4), .35) }); [[150, 104], [160, 112], [216, 112], [270, 102], [278, 112], [320, 124]].forEach(([a, b]) => f.rect(a, b, 4, 5, { fill: 'sand' }));
        f.rect(0, 164, W, 36, { fill: f.shade(night, -.25) }); f.rect(0, 0, 122, 166, { fill: night }); for (let i = 0; i < 9; i++) f.line(0, 12 + i * 18, 122, 12 + i * 18, { tone: f.shade(night, .09), w: 1 }); f.rect(8, 40, 34, 44, { r: 2, fill: f.shade(night, -.3) }); f.line(25, 40, 25, 84, { tone: night, w: 2 }); f.line(8, 62, 42, 62, { tone: night, w: 2 });
        f.rect(56, 52, 54, 114, { fill: f.shade(night, -.3) }); f.rect(60, 56, 46, 110, { fill: f.grad('door', [[0, f.mix('sand', '#ffffff', .35)], [1, 'sand']]) }); f.path('M60,56 L74,62 V172 L60,166 Z', { fill: 'clayD' }); f.path('M66,166 H106 L236,200 H60 Z', { fill: f.grad('spill', [[0, 'sand', .75], [1, 'sand', .12]], [0, 0, 1, 1]) });
        f.rect(296, 58, 3.4, 116, { fill: C.dark }); f.path('M298,60 Q298,50 284,50', { tone: 'dark', w: 3 }); glow('lamp', 282, 54, 46, 'sandT', .8); f.circle(282, 53, 4.4, { fill: C.white });
        f.path('M168,184 L250,196 L262,190 L182,180 Z', { fill: C.dark, op: .35 }); body(f, 168, 184, 122, 'walkread', { ...her, phone: 1 }); glow('ph1', 197, 98, 22, 'white', .55);
      },
      () => { // 特写:手机和拇指
        f.rect(0, 0, W, H, { fill: f.grad('s2', [[0, sky(4)], [.6, sky(5.6)], [1, night]]) }); [[40, 40, 24, 'sand'], [84, 86, 15, 'rose'], [28, 118, 18, 'sand'], [300, 44, 20, 'sand'], [322, 96, 13, 'teal'], [268, 22, 11, 'rose'], [70, 24, 10, 'white'], [312, 138, 22, 'sand']].forEach(([a, b, r, c]) => f.circle(a, b, r, { fill: c, op: .34 }));
        f.raw('<g transform="rotate(-6 176 110)">'); const skin = 'skin', sk = f.shade(skin, -.2);
        f.path('M214,60 Q270,82 274,132 L294,230 H168 V120 Z', { fill: skin, tone: sk, w: 1.4 }); f.path('M238,196 L308,170 L338,264 H232 Z', { fill: 'sand' }); f.path('M236,196 L308,170', { tone: f.shade('sand', -.25), w: 3 });
        f.rect(96, 8, 152, 280, { r: 22, fill: C.dark }); f.rect(102, 14, 140, 268, { r: 17, fill: C.white }); f.rect(150, 20, 44, 9, { r: 4.5, fill: C.dark });
        f.text(126, 55, '7:04', { size: 18, weight: 600, fill: C.mut }); f.line(124, 49, 166, 49, { tone: 'roseD', w: 1.8 }); f.text(175, 54, 'cancelled', { size: 12.5, fill: C.roseD }); f.line(126, 66, 230, 66, { tone: 'line' });
        f.text(125, 95, '7:12', { size: 28, weight: 600 }); f.text(126, 125, 'window seat free', { size: 12.5, fill: C.mut }); f.rect(122, 136, 112, 34, { r: 16.9, fill: C.blue }); f.text(140, 157.5, 'Take it', { size: 14.5, weight: 600, fill: C.white });
        [58, 82, 106, 129].forEach((y, i) => f.path(limb([90, y + 4], 9.4, [103 + (i === 3 ? -2 : 1), y], 8.4), { fill: skin, tone: sk, w: 1.4 }));
        f.path('M262,214 Q270,178 252,162 L222,146 Q206,140 201,151 Q198,161 212,166 L232,178 Q226,204 224,232 Z', { fill: skin, tone: sk, w: 1.4 }); f.path('M204,149 Q209,145 215,148 L212,157 Q204,158 204,149 Z', { fill: f.shade(skin, .4) }); f.raw('</g>');
      },
      () => { // 大厅,仰拍
        f.rect(0, 0, W, H, { fill: f.grad('s3', [[0, f.mix('mist', 'silicon', .45)], [1, f.mix('mist', 'shell', .55)]]) }); [22, 118, 214].forEach((x, i) => { const d = `M${x},150 V76 A42,42 0 0 1 ${x + 84},76 V150 Z`; f.path(d, { fill: f.grad('arch', [[0, sky(6)], [1, sky(7.4)]]) }); f.path(`M${x + 28},150 V40 M${x + 56},150 V40 M${x},76 H${x + 84} M${x},112 H${x + 84}`, { tone: f.mix('mist', 'silicon', .3), w: 1.6 }); });
        f.path('M30,60 L106,60 L190,200 H60 Z M126,60 L202,60 L300,200 H170 Z', { fill: C.white, op: .16 }); f.rect(0, 150, W, 50, { fill: f.grad('fl3', [[0, f.mix('mist', 'shell', .5)], [1, f.mix('mist', 'silicon', .2)]]) });
        body(f, 40, 172, 52, 'walk', { coat: 'teal', bag: 'silicon' }); body(f, 84, 166, 44, 'walk', { coat: 'rose', dir: 'l' }); body(f, 166, 164, 42, 'stand', { coat: 'mist', legs: 'rubber' }); body(f, 324, 168, 46, 'walk', { coat: 'plum', dir: 'l' });
        f.line(60, 0, 60, 14, { tone: 'dark', w: 3 }); f.line(284, 0, 284, 14, { tone: 'dark', w: 3 }); f.rect(26, 12, 292, 92, { r: 5, fill: C.dark }); f.rect(26, 12, 292, 92, { r: 5, fill: 'none', stroke: f.shade('silicon', .2), sw: 2 });
        [['07:02', 'Airport', '1'], ['07:12', 'Harbour', '4'], ['07:20', 'Hills', '2']].forEach(([a, b, c], i) => { const y = 36.5 + i * 28, on = i === 1; if (on) f.rect(32, y - 18, 280, 26, { r: 3, fill: 'silicon' }); f.text(42, y, a, { size: 15.5, weight: 600, mono: true, fill: on ? C.white : C.darkmut }); f.text(112, y, b, { size: 15.5, weight: 600, fill: on ? C.white : C.darkmut }); if (on) f.rect(279, y - 16, 24, 22, { r: 3, fill: 'sand' }); f.text(291, y, c, { size: 15.5, weight: 600, fill: on ? C.ink : C.darkmut, anchor: 'middle' }); });
        behind(f, 250, 112, 178, her);
      },
      () => { // 过闸,侧面跟拍
        f.rect(0, 0, W, H, { fill: f.grad('s4', [[0, f.mix('shell', 'mist', .25)], [1, 'white']]) }); for (let i = 0; i < 9; i++) f.line(i * 44, 0, i * 44, 160, { tone: f.mix('shell', 'mist', .4), w: 1 }); [40, 80, 120].forEach(y => f.line(0, y, W, y, { tone: f.mix('shell', 'mist', .4), w: 1 })); [[40, 90], [190, 90]].forEach(([x, w]) => { f.path(`M${x},8 H${x + w} L${x + w + 26},160 H${x - 26} Z`, { fill: C.white, op: .5 }); f.rect(x, 3, w, 5, { r: 2, fill: C.white }); });
        f.rect(0, 158, W, 42, { fill: f.grad('fl4', [[0, f.mix('shell', 'mist', .5)], [1, f.mix('shell', 'mist', .2)]]) }); f.rect(170, 18, 154, 30, { r: 4, fill: C.dark }); f.text(182, 38, 'Platforms 3–4', { size: 14.5, weight: 600, fill: C.white }); f.path('M293,33 h15 m-6,-6 l6,6 l-6,6', { tone: 'white', w: 2 }); f.line(196, 0, 196, 18, { tone: 'dark', w: 2 }); f.line(298, 0, 298, 18, { tone: 'dark', w: 2 });
        body(f, 312, 174, 124, 'walk', { coat: 'teal', bag: 'silicon' });
        const cab = (x, y, w, h, c) => { f.path(`M${x},${y + h} V${y + 12} Q${x},${y} ${x + 14},${y} H${x + w - 26} Q${x + w - 8},${y} ${x + w - 4},${y + 14} L${x + w},${y + h} Z`, { fill: c }); f.path(`M${x + 4},${y + 5} Q${x + 7},${y + 1.4} ${x + 14},${y + 1.4} H${x + w - 26}`, { tone: f.shade(c, .5), w: 2 }); };
        cab(150, 118, 126, 54, f.shade('metal', -.16)); f.path('M216,124 L238,117 V164 L216,170 Z', { fill: C.glass, op: .85 });
        body(f, 124, 186, 140, 'walk', { ...her, phone: 1, pose: { arm: [40, 74], arm2: [-22, -8] } });
        cab(158, 142, 142, 56, 'metal'); f.rect(172, 164, 114, 26, { r: 4, fill: f.shade('metal', -.12) }); glow('ok', 181, 124, 30, 'sage', .85); f.path('M168,143 L198,143 L193,133 L175,133 Z', { fill: C.dark }); f.rect(174, 130, 19, 4, { r: 2, fill: f.mix('sage', '#ffffff', .35) });
      },
      () => { // 车厢,太阳刚出来
        f.rect(0, 0, W, H, { fill: f.grad('s5', [[0, 'shell'], [1, f.shade('shell', -.12)]]) }); const win = 'M92,24 Q92,12 104,12 H318 Q330,12 330,24 V110 Q330,122 318,122 H104 Q92,122 92,110 Z';
        f.clip('w5', win, () => { f.rect(90, 10, 242, 114, { fill: f.grad('sun5', [[0, sky(8.6)], [.5, sky(7.4)], [.78, sky(6.4)]]) }); glow('sun', 226, 74, 74, 'white', .85); f.circle(226, 74, 14, { fill: C.white }); f.path('M90,92 L130,72 L168,88 L206,76 L250,92 L292,70 L332,86 V124 H90 Z', { fill: f.mix('mist', 'plum', .35) }); f.path('M90,104 Q180,84 332,100 V124 H90 Z', { fill: 'sageD' }); [[96, 112, 70], [180, 108, 54], [250, 114, 70]].forEach(([a, b, w]) => f.line(a, b, a + w, b, { tone: 'sage', w: 2 })); [128, 276].forEach(x => { f.line(x, 40, x, 110, { tone: 'silicon', w: 1.6 }); f.line(x - 9, 46, x + 9, 46, { tone: 'silicon', w: 1.6 }); }); f.path('M90,46 Q128,58 128,46 Q200,68 276,46 Q310,58 332,48', { tone: 'silicon', w: .8 }); f.path('M110,10 L150,10 L110,124 H90 V66 Z', { fill: C.white, op: .16 }); });
        f.path(win, { tone: f.shade('shell', -.3), w: 4 }); const seat = (x, c) => { f.path(`M${x - 6},176 L${x - 24},70 Q${x - 26},56 ${x - 12},55 Q${x},54 ${x + 3},66 L${x + 17},142 H${x + 58} Q${x + 68},143 ${x + 68},154 Q${x + 68},164 ${x + 58},164 H${x + 14} L${x + 14},188 H${x + 4} Z`, { fill: c }); f.path(`M${x - 23},74 Q${x - 26},56 ${x - 12},55 Q${x},54 ${x + 3},66 L${x + 5},76 Q${x - 8},82 ${x - 22},78 Z`, { fill: f.shade(c, .3) }); };
        f.rect(0, 186, W, 14, { fill: f.shade('silicon', .25) }); seat(332, 'tealD'); f.path('M322,128 H238 M322,134 L300,128', { tone: 'rubber', w: 4 }); seat(48, 'teal'); f.rect(4, 160, 26, 30, { r: 6, fill: 'tealD' }); f.rect(8, 174, 18, 11, { r: 3, fill: f.shade('tealD', -.2) });
        body(f, 68, 188, 138, 'sit', { ...her, bag: null, pose: { lean: -13, nod: 6, seat: 32, arm: [16, 70], arm2: [8, 62], near: [84, 8, 0], far: [80, -6, 0] } }); f.path('M250,126 h17 l-2.4,-21 h-12.2 Z', { fill: C.white }); f.rect(251, 111, 15.4, 8, { fill: 'clay' }); f.rect(250.6, 102, 15.8, 4, { r: 1.6, fill: 'silicon' });
        f.path('M110,124 L190,124 L104,200 H14 Z M208,124 L322,124 L250,200 H130 Z', { fill: 'sand', op: .24 });
      },
      () => { // 特写:桌上震了一下
        f.rect(0, 0, W, 142, { fill: f.grad('s6', [[0, sky(11)], [.7, sky(9)]]) }); f.circle(292, 26, 12, { fill: C.white, op: .9 }); f.path('M0,92 H40 V74 H58 V84 H76 V62 H92 V88 H228 V70 H244 V80 H262 V54 H276 V86 H300 V72 H320 V84 H344 V112 H0 Z', { fill: f.mix('mist', '#ffffff', .25) });
        [[210, 1], [318, -1]].forEach(([x, m]) => f.path(`M${x - 7},108 L${x},52 L${x + 7},108 M${x},54 L${x + 34 * m},46 M${x},54 L${x - 12 * m},58 M${x + 24 * m},49 V70`, { tone: f.mix('mist', 'silicon', .35), w: 2.2 })); f.rect(0, 104, W, 40, { fill: f.grad('sea', [[0, f.mix('teal', '#ffffff', .3)], [1, 'teal']]) }); [[20, 114, 40], [230, 118, 50], [286, 128, 40], [40, 130, 30], [206, 110, 26]].forEach(([a, b, w]) => f.line(a, b, a + w, b, { tone: 'white', w: 1.4 })); f.path('M20,34 q7,-7 12,0 q6,-7 12,0 M50,50 q5,-5 9,0 q4,-5 9,0', { tone: 'silicon', w: 1.6 }); f.path('M234,112 h34 l-5,8 h-25 Z M244,112 v-9 h12 v9', { fill: C.white });
        f.rect(0, 136, W, 10, { fill: f.shade('shell', -.18) }); f.rect(0, 146, W, 54, { fill: f.grad('tb6', [[0, 'wood'], [1, f.shade('wood', -.14)]]) }); f.path('M86,184 L176,184 L236,198 H110 Z', { fill: C.dark, op: .2 });
        f.path('M36,178 h40 l-5,-56 h-30 Z', { fill: C.white }); f.path('M38.4,146 h35.2 l2,20 h-39 Z', { fill: 'clay' }); f.rect(37, 114, 38, 9, { r: 3, fill: 'silicon' });
        f.rect(90, 16, 96, 170, { r: 15, fill: C.dark }); f.rect(95, 21, 86, 160, { r: 11, fill: f.grad('lock', [[0, 'mistD'], [1, 'plumD']]) }); f.rect(125, 26, 26, 6, { r: 3, fill: C.dark }); f.text(138, 62, '7:52', { size: 27, weight: 600, fill: C.white, anchor: 'middle' }); f.rect(100, 78, 76, 48, { r: 9, fill: C.white }); f.text(108, 97, 'Harbour', { size: 13.5, weight: 600 }); f.text(108, 115, 'in 4 min', { size: 13 });
        [0, 1].forEach(i => { f.path(`M${82 - i * 9},${64 - i * 8} Q${76 - i * 11},${84} ${82 - i * 9},${104 + i * 8}`, { tone: 'ink', w: 2.6 }); f.path(`M${194 + i * 9},${64 - i * 8} Q${200 + i * 11},${84} ${194 + i * 9},${104 + i * 8}`, { tone: 'ink', w: 2.6 }); });
        hand(f, 204, 134, 14.5, 'r', { sleeve: 'sand' });
      },
    ];
    G.forEach(([t, sec, a, b], i) => {
      const x = 24 + (i % 3) * (W + 20), y = 84 + (i / 3 | 0) * 266, on = i === 1; f.raw(`<g transform="translate(${x},${y})">`); f.clip('f' + i, `M10,0 H${W - 10} Q${W},0 ${W},10 V${H - 10} Q${W},${H} ${W - 10},${H} H10 Q0,${H} 0,${H - 10} V10 Q0,0 10,0 Z`, S[i]); f.raw('</g>');
      f.text(x, y + H + 23, hm(t), { size: 15, weight: 600, fill: C.mut }); f.text(x + 54, y + H + 23, a, { size: 15, weight: 600 }); f.text(x + 54, y + H + 42, b, { size: 13, fill: C.mut }); f.text(x + W, y + H + 29, `${sec} s`, { size: 23, weight: 600, anchor: 'end', fill: on ? C.blue : sec ? C.ink : C.mut });
    });
    // 整段路程,秒数按真实宽度放进去
    const X = linear(G[0][0], end, 24, 1096), y = 632; f.rect(24, y, 1072, 20, { r: 4, fill: f.grad('trip', Array.from({ length: 9 }, (_, i) => [i / 8, sky(4 + i / 8 * 6)]), 'x') });
    G.forEach(([t, s], i) => { if (s) f.rect(X(t), y - (i === 1 ? 7 : 0), X(t + s / 3600) - X(t), i === 1 ? 34 : 20, { fill: i === 1 ? C.blue : C.ink }); }); f.text(24, y + 38, hm(G[0][0]), { size: 13, fill: C.mut }); f.text(X(G[1][0]), y + 44, `${G[1][1]} s at true width`, { size: 13, weight: 600, fill: C.blue, anchor: 'middle' }); f.text(1096, y + 38, `${hm(end)}, off the train`, { size: 13, fill: C.mut, anchor: 'end' });
  },
},
{
  name: 'gesture-sheet', w: 1120, h: 604,
  aria: 'Six touch gestures, each shown as a hand on a phone screen with a strip under it where time runs downward and the finger leaves a mark; only the long press crosses the half second line without moving',
  tag: { en: 'Gesture sheet · what the finger leaves in time', zh: '手势表 · 手指在时间里留下什么' },
  cap: { en: 'The strip under each hand lines up with the screen above it, so a finger that moves left leaves a mark that leans left. Tap and long press start with the same mark, and two fingers show at once whether they close in or change sides. Any input can be drawn this way: put the hand on top and its record below.', zh: '每只手下面那条和上面的屏左右对齐，手指往左走，痕迹就往左斜。点和长按的开头一模一样；两根手指是在靠拢还是在换边，一眼就分得出。别的输入方式也能这样画：手在上面，记录在下面。' },
  draw(f) {
    const hold = .5, X0 = 88, cw = 156, st = 170.4, ty = 134, th = 208, sy = 362, px = 236, Tm = .86, y = t => sy + 8 + t * px, ease = u => u * u * (3 - 2 * u), I = 'teal', B = 'sand';
    f.title('A tap and a long press begin the same; half a second tells them apart', 'six touch gestures, example timings; in the strips time runs down, and the mark is where the finger touches and how hard');
    // 手指的路:t0 按下,t1 抬起,x(u) y(u) 里 u 从 0 到 1
    const cen = [78, 88], pinR = u => 56 - 36 * ease(u), rot = u => (-112 + 74 * ease(u)) * D2R, still = [[78, 78]];
    const G = [
      ['Tap', 'short, and stays put', [[I, 0, .09, () => [104, 88]]]],
      ['Double tap', 'two, inside 0.3 s', [[I, 0, .08, () => [84, 116]], [I, .21, .29, () => [84, 116]]]],
      ['Long press', 'still there at 0.5 s', [[I, 0, .76, () => [78, 70]]]],
      ['Swipe', 'one finger travels', [[I, 0, .17, u => [126 - 86 * ease(u), 92]]]],
      ['Pinch', 'two fingers close in', [[I, 0, .42, u => [cen[0] + pinR(u) * .72, cen[1] - pinR(u) * .7]], [B, 0, .42, u => [cen[0] - pinR(u) * .72, cen[1] + pinR(u) * .7]]]],
      ['Rotate', 'two fingers change sides', [[I, 0, .47, u => [cen[0] + 40 * Math.cos(rot(u)), cen[1] + 40 * Math.sin(rot(u))]], [B, 0, .47, u => [cen[0] - 40 * Math.cos(rot(u)), cen[1] - 40 * Math.sin(rot(u))]]]],
    ];
    const hill = (k, x, w, h, yy, sun = .7) => f.clip(k, `M${x + 10},${yy} h${w - 20} q10,0 10,10 v${h - 20} q0,10 -10,10 h${20 - w} q-10,0 -10,-10 v${20 - h} q0,-10 10,-10 Z`, () => { f.rect(x, yy, w, h, { fill: f.grad('gsky', [[0, 'mist'], [1, 'sandT']]) }); f.circle(x + w * sun, yy + h * .3, Math.min(w, h) * .11, { fill: C.white }); f.path(`M${x},${yy + h * .72} L${x + w * .32},${yy + h * .38} L${x + w * .55},${yy + h * .66} L${x + w * .76},${yy + h * .46} L${x + w},${yy + h * .7} V${yy + h} H${x} Z`, { fill: 'sage' }); f.path(`M${x},${yy + h * .84} Q${x + w * .45},${yy + h * .64} ${x + w},${yy + h * .86} V${yy + h} H${x} Z`, { fill: 'sageD' }); });
    const row = (yy, c, dx = 0) => { f.rect(12 + dx, yy, 132, 42, { r: 9, fill: C.white }); f.rect(20 + dx, yy + 8, 26, 26, { r: 7, fill: c }); f.rect(54 + dx, yy + 12, 60, 6, { r: 3, fill: 'silicon' }); f.rect(54 + dx, yy + 25, 40, 5, { r: 2.5, fill: 'metal' }); };
    const scr = [
      () => { f.rect(12, 14, 132, 44, { r: 9, fill: C.white }); f.circle(34, 36, 13, { fill: 'plum' }); f.rect(54, 27, 64, 6, { r: 3, fill: 'silicon' }); f.rect(54, 40, 44, 5, { r: 2.5, fill: 'metal' }); f.rect(24, 68, 108, 34, { r: 16.9, fill: 'silicon' }); f.text(36, 89.5, 'Follow', { size: 13.5, weight: 600, fill: C.white }); [17, 26].forEach((r, i) => f.circle(104, 88, r, { fill: 'none', stroke: I, sw: 2.4 - i, op: .95 - i * .35 })); },
      () => { hill('gp1', 0, cw, th, 0, .16); f.path('M84,84 C64,68 50,56 50,40 C50,25 71,19 84,37 C97,19 118,25 118,40 C118,56 104,68 84,84 Z', { fill: C.white, op: .95 }); [20, 30].forEach((r, i) => f.circle(84, 116, r, { fill: 'none', stroke: C.white, sw: 2.6 - i * .6, op: .95 - i * .25 })); },
      () => { f.rect(12, 46, 112, 46, { r: 14, fill: C.white }); f.rect(24, 58, 78, 6, { r: 3, fill: 'silicon' }); f.rect(24, 72, 54, 6, { r: 3, fill: 'metal' }); f.rect(12, 102, 92, 84, { r: 11, fill: C.white, shadow: true }); ['Reply', 'Copy', 'Delete'].forEach((t, i) => { f.text(24, 122 + i * 27, t, { size: 13, weight: 500 }); if (i) f.line(20, 104 + i * 27, 98, 104 + i * 27, { tone: 'line', w: .8 }); }); f.rect(24, 14, 86, 20, { r: 10, fill: 'metal', op: .5 }); f.circle(78, 70, 21, { fill: 'none', stroke: 'zone2', sw: 4 }); f.path('M78,49 A21,21 0 1 1 77.9,49', { tone: 'blue', w: 4 }); },
      () => { row(16, 'plum'); f.path('M100,70 H135 Q144,70 144,79 V103 Q144,112 135,112 H100 Z', { fill: 'roseD' }); f.icon('box', 113, 80, { tone: 'white', size: 22 }); f.clip('gsw', 'M0,60 H104 V124 H0 Z', () => row(70, 'sage', -48)); row(124, 'sand'); row(176, 'clay'); },
      () => { f.rect(8, 22, 140, 132, { r: 12, fill: 'none', stroke: 'mut', sw: 1.2, dash: '4 4' }); hill('gp2', 38, 80, 76, 50); },
      () => { f.rect(26, 42, 104, 92, { r: 10, fill: 'none', stroke: 'mut', sw: 1.2, dash: '4 4' }); f.raw(`<g transform="rotate(32 78 88)">`); hill('gp3', 26, 104, 92, 42); f.raw('</g>'); },
    ];
    // 时间刻度,六条共用
    [0, .25, .5, .75].forEach(t => f.text(72, y(t) + 4.5, t ? `${t} s` : '0', { size: 13, weight: t === hold ? 600 : 400, fill: t === hold ? C.blue : C.mut, anchor: 'end' }));
    G.forEach(([name, sub, fs], i) => {
      const x = X0 + i * st; f.text(x, 102, name, { size: 16.5, weight: 600 }); f.text(x, 121, sub, { size: 13, fill: C.mut });
      f.raw(`<g transform="translate(${r2(x)},${ty})">`); f.clip('g' + i, `M14,0 H${cw - 14} Q${cw},0 ${cw},14 V${th - 14} Q${cw},${th} ${cw - 14},${th} H14 Q0,${th} 0,${th - 14} V14 Q0,0 14,0 Z`, () => {
        f.rect(0, 0, cw, th, { fill: 'zone2' }); scr[i]();
        // 走过的路:淡的指尖 + 箭头
        fs.forEach(([c, , , p]) => { const a = p(0), b = p(1); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 4) return; [0, .3, .5, .68].forEach((u, j) => f.circle(...p(u), 10, { fill: c, op: .3 + j * .16 })); f.circle(...a, 10, { fill: 'none', stroke: f.shade(c, -.3), sw: 1.6 }); });
        const tips = fs.map(q => q[3](1)); if (tips[1] && fs[1][0] !== I) twoFingers(f, tips[0].map(r2), tips[1].map(r2), 17.5); else hand(f, tips[0][0], tips[0][1], 19, 'r', { sleeve: 'plum' });
      }); f.raw('</g>');
      // 记录条
      f.rect(x, sy, cw, 8 + Tm * px + 6, { r: 10, fill: C.zone }); [0, .25, .5, .75].forEach(t => f.line(x, y(t), x + cw, y(t), { tone: t === hold && i < 3 ? 'blue' : 'line', w: t === hold && i < 3 ? 1.6 : 1, dash: t === hold && i < 3 ? '2 5' : undefined, cap: 'round' }));
      fs.forEach(([c, t0, t1, p]) => {
        const N = Math.round((t1 - t0) / .004), at = j => { const t = t0 + (t1 - t0) * j / N, pr = Math.min(1, (t - t0) / .022, (t1 - t) / .022), w = 8.5 * Math.sqrt(Math.max(0, pr)) * (i === 2 ? .84 + .2 * Math.min(1, t / .5) : 1); return [x + p(j / N)[0], y(t), w, t]; }, Q = Array.from({ length: N + 1 }, (_, j) => at(j)).map((v, j, q) => { const a = q[Math.max(0, j - 1)], b = q[Math.min(N, j + 1)], D = Math.hypot(b[0] - a[0], b[1] - a[1]); return [...v, (b[1] - a[1]) / D, -(b[0] - a[0]) / D]; });   // 宽度沿着走向的法线量,斜着走也一样粗
        const strip = (q, col) => f.path('M' + [-1, 1].flatMap(m => (m < 0 ? q : q.slice().reverse()).map(v => `${r2(v[0] + m * v[2] * v[4])},${r2(v[1] + m * v[2] * v[5])}`)).join(' L') + ' Z', { fill: col });
        strip(Q, c); if (i === 2) strip(Q.filter(v => v[3] >= hold), 'blue');
      });
      const n = fs.at(-1)[2] - fs[0][1]; let mid = .125; while (mid < n + .06) mid += .25;   // 秒数写在两条刻度线中间
      f.text(x + (i === 2 ? 98 : i < 2 ? fs[0][3](0)[0] : cw / 2), y(i === 2 ? .67 : mid) + 5, i === 1 ? `${n.toFixed(2)} s in all` : `${n.toFixed(2)} s`, { size: 13.5, weight: 600, anchor: i === 2 ? undefined : 'middle', fill: C.ink });
    });
    f.text(X0 + 2 * st + 98, y(hold) + 19, 'a hold', { size: 13.5, weight: 600, fill: C.blue });
  },
},
{
  name: 'service-blueprint', w: 1120, h: 648,
  aria: 'Service blueprint of a phone order at a coffee shop in five lanes on one clock; on the shop screen the order sits as a long accent bar behind four others before the barista picks it up',
  tag: { en: 'Service blueprint · which step does the waiting', zh: '服务蓝图 · 等在哪一步' },
  cap: { en: 'Five lanes share one clock, so one moment is one vertical line. Each lane holds what is really there: a person walking, a phone, the wall screen, a counter with cups. The {accent} bar is the ticket nobody has touched yet, and the staircase above it is the queue draining.', zh: '五条泳道共用一个钟，同一时刻就是同一条竖线。每条道里画的是真在那里的东西：走路的人、手机、墙上的屏、摆着杯子的吧台。{强调}条是还没人碰的那张单，它上面那道台阶是前面的单一张张做完。' },
  draw(f) {
    const placed = 42, Q = [[38, 10, 70], [39, 70, 132], [40, 132, 205], [41, 205, 280]], start = Q.at(-1)[2], steps = [['grind', 15], ['shot', 30], ['milk', 35], ['lid', 10]], make = steps.reduce((a, q) => a + q[1], 0), done = start + make, arrive = 318, taken = done + 12, wait = start - placed;
    const ms = t => t < 60 ? `${t} s` : `${t / 60 | 0} min ${t % 60} s`, X = linear(0, 400, 170, 1096), ahead = t => Q.filter(q => q[2] > t).length;
    f.title(`The coffee takes ${make} seconds; its ticket waits ${ms(wait)} before anyone starts it`, 'one flat white ordered by phone on a busy morning, example timings');
    const lane = (y, a, b) => { f.text(24, y, a, { size: 15.5, weight: 600 }); f.text(24, y + 19, b, { size: 13, fill: C.mut }); };
    for (let m = 0; m <= 6; m++) { f.line(X(m * 60), 98, X(m * 60), 572, { tone: 'line', w: 1, dash: '1 5', cap: 'round' }); f.text(X(m * 60), 91, m ? `${m}:00` : '0:00', { size: 13, fill: C.mut, anchor: 'middle' }); }
    f.rect(16, 210, 1088, 124, { r: 16, fill: C.zone }); f.rect(16, 466, 1088, 104, { r: 16, fill: C.zone });
    // 客人:坐着点单,走过去,站着等,拿走
    lane(150, 'Guest', 'walks, then stands'); const gy = 190, her = { coat: 'sand', bob: 1 };
    f.line(170, gy, 1096, gy, { tone: 'rail', w: 1.4 }); f.rect(184, gy - 26, 26, 4, { r: 2, fill: 'wood' }); f.path(`M186,${gy - 48} V${gy} M208,${gy - 24} V${gy}`, { tone: f.shade('wood', -.2), w: 3 }); body(f, 198, gy, 84, 'sit', { ...her, phone: 1, pose: { arm: [16, 104], nod: 12, lean: 0, seat: 27 } });
    const tree = (x, h) => { f.rect(x - 1.6, gy - h * .5, 3.2, h * .5, { fill: f.shade('wood', -.25) }); f.circle(x, gy - h * .66, h * .3, { fill: f.mix('leaf', 'page', .45) }); f.circle(x + h * .16, gy - h * .5, h * .2, { fill: f.mix('leaf', 'page', .3) }); };
    tree(350, 74); tree(520, 60); tree(700, 78); f.path(`M572,${gy} v-40 h46 v40 Z M618,${gy} v-58 h34 v58 Z`, { fill: f.mix('mist', 'page', .5) }); [[580, 38], [597, 38], [625, 50], [638, 50], [625, 32], [638, 32]].forEach(([a, b]) => f.rect(a, gy - b, 7, 9, { fill: C.page }));
    [[96, .4], [180, .65], [258, 1]].forEach(([t, o], i) => f.g({ opacity: o }, () => body(f, X(t), gy, 80, i === 1 ? 'walkread' : 'walk', her)));
    f.rect(X(arrive) - 26, gy - 90, 6, 90, { fill: C.silicon }); f.path(`M${X(arrive) - 32},${gy - 92} H1096 V${gy - 82} H${X(arrive) - 32} Z`, { fill: 'silicon' }); for (let i = 0; i < 9; i++) f.path(`M${r2(X(arrive) - 32 + i * (1096 - X(arrive) + 32) / 9)},${gy - 82} h${r2((1096 - X(arrive) + 32) / 9)} v5 q0,8 ${r2(-(1096 - X(arrive) + 32) / 18)},8 t${r2(-(1096 - X(arrive) + 32) / 18)},-8 Z`, { fill: i % 2 ? C.white : 'sage', tone: 'line', w: .6 });
    body(f, X(346), gy, 76, 'stand', her); body(f, X(taken) + 6, gy, 76, 'stand', { ...her, pose: { arm: [26, 88] } });
    const cup = (x, y, h, c) => { f.path(`M${x - h * .3},${y - h * .84} h${h * .6} l${-h * .09},${h * .84} h${-h * .42} Z`, { fill: C.white, tone: 'rail', w: 1 }); f.path(`M${x - h * .26},${y - h * .58} h${h * .52} l${-h * .035},${h * .34} h${-h * .45} Z`, { fill: c }); f.rect(x - h * .35, y - h, h * .7, h * .18, { r: h * .06, fill: 'silicon' }); };
    cup(X(taken) + 25, gy - 37, 19, 'teal'); f.text(X(arrive) - 12, gy - 36, `${done - arrive} s`, { size: 14.5, weight: 600 }); f.text(X(arrive) - 12, gy - 18, 'standing', { size: 13, fill: C.mut });
    // 两条老规矩线
    const rule = (y, t) => { const c = X(210), h = tw(t, 13) / 2 + 9; f.line(24, y, c - h, y, { tone: 'ink', w: 1.4, dash: '6 5' }); f.line(c + h, y, 1096, y, { tone: 'ink', w: 1.4, dash: '6 5' }); f.text(c, y + 4.5, t, { size: 13, fill: C.mut, anchor: 'middle' }); };
    // App:手机里那一刻的画面
    lane(262, 'App', 'what the phone says');
    const ph = (x, t, fn) => { phone(f, x - 21, 218, 42, (a, b, w, h) => { f.rect(a, b, w, h, { r: 5.4, fill: C.white }); fn(a, b, w, h); }); f.text(x, 324, t, { size: 13, weight: 600, anchor: 'middle' }); };
    ph(200, 'choose', (a, b, w) => [0, 1, 2].forEach(i => { f.rect(a + 4, b + 14 + i * 21, w - 8, 18, { r: 4, fill: i === 1 ? 'tealT' : C.zone }); cup(a + 12, b + 29.5 + i * 21, 12, ['plum', 'teal', 'sand'][i]); f.rect(a + 19, b + 22 + i * 21, 12, 3, { r: 1.5, fill: 'silicon' }); }));
    ph(X(placed), 'pay', (a, b, w, h) => { f.rect(a + 5, b + 18, w - 10, 18, { r: 3, fill: 'plum' }); f.rect(a + 5, b + 22, w - 10, 3.5, { fill: 'plumD' }); f.rect(a + 5, b + 44, w - 10, 4, { r: 2, fill: 'metal' }); f.rect(a + 5, b + h - 24, w - 10, 13, { r: 6.4, fill: 'silicon' }); });
    [104, 236].forEach(t => ph(X(t), `${ahead(t)} ahead`, (a, b, w) => { const k = ahead(t); for (let i = 0; i <= k; i++) cup(a + w / 2 - 8 + (i % 2) * 16, b + (k > 1 ? 40 : 52) + (i >> 1) * 24, 18, i < k ? 'metal' : 'teal'); }));
    ph(X(start + 26), 'making', (a, b, w) => { cup(a + w / 2, b + 58, 28, 'teal'); [-6, 0, 6].forEach(d => f.path(`M${a + w / 2 + d},${b + 26} q-3,-4 0,-7 t0,-6`, { tone: 'rail', w: 1.4 })); });
    ph(X(done + 3), 'ready', (a, b, w, h) => { f.rect(a, b, w, h, { r: 5.4, fill: 'teal' }); f.path(`M${a + w / 2 - 9},${b + h / 2 + 1} l6.5,7 l12,-14`, { tone: 'white', w: 3.4 }); });
    // 店里的屏:前面的单像台阶一样做完
    lane(386, 'Shop screen', 'every ticket, first in'); const sy = 346, sx = X(placed) - 12; f.rect(sx, sy, X(400) - sx, 110, { r: 9, fill: C.dark }); f.rect(sx + 4, sy + 4, X(400) - sx - 8, 102, { r: 6, fill: 'lcd' });
    const tick = (i, no, a, b, c, o = {}) => { const y = sy + 11 + i * 17; f.rect(X(a), y, X(b) - X(a), 14, { r: 3.5, fill: c }); if (no) f.text(X(a) + 7, y + 11.4, no, { size: 12.5, weight: 600, fill: o.fill || C.white }); return y; };
    Q.forEach(([no, , e], i) => tick(i, String(no), placed, e, f.mix('lcd', 'mist', .42)));
    const oy = sy + 11 + 4 * 17; f.rect(X(placed), oy, X(start) - X(placed), 22, { r: 4, fill: C.blue }); f.text(X(placed) + 7, oy + 16, `42  waiting ${ms(wait)}`, { size: 14.5, weight: 600, fill: C.white }); f.rect(X(start) + 2, oy, X(done) - X(start) - 2, 22, { r: 4, fill: 'teal' }); f.text(X(start) + 12, oy + 16, `42  making ${make} s`, { size: 14.5, weight: 600, fill: C.ink }); f.text(X(done) + 8, oy + 16, 'ready', { size: 14.5, weight: 600, fill: C.darktext });
    // 咖啡师:吧台按单子分段,做好的杯子摆在段尾
    lane(512, 'Barista', 'one pair of hands'); const by = 534; f.clip('bar', `M170,466 H1096 V${by} H170 Z`, () => { body(f, X(100), by + 22, 84, 'stand', { coat: 'mist', apron: 'silicon', short: 1, pose: { arm: [24, 74], arm2: [30, 80], nod: 12 } }); body(f, X(238), by + 22, 84, 'stand', { coat: 'mist', apron: 'silicon', short: 1, pose: { arm: [30, 84], arm2: [18, 70], nod: 12 } }); body(f, X(start + 34), by + 22, 84, 'stand', { coat: 'mist', apron: 'silicon', short: 1, pose: { arm: [26, 80], arm2: [34, 88], nod: 14 } }); });
    const mx = X(start + 34) + 28; f.rect(mx, by - 38, 44, 38, { r: 4, fill: 'metal' }); f.rect(mx - 5, by - 42, 54, 9, { r: 3, fill: f.shade('metal', -.25) }); f.rect(mx + 5, by - 26, 34, 26, { r: 2, fill: f.shade('metal', -.45) }); f.path(`M${mx + 22},${by - 26} v5 M${mx + 16},${by - 21} h12`, { tone: 'ink', w: 2.4 }); cup(mx + 22, by, 15, 'teal');
    f.rect(X(0), by, X(400) - X(0), 8, { r: 2, fill: 'wood' }); [...Q.map(q => [q[1], q[2], 'metal']), [start, done, 'teal']].forEach(([a, b, c]) => { f.rect(X(a) + 1, by, X(b) - X(a) - 2, 8, { r: 2, fill: c === 'metal' ? f.shade('metal', -.12) : c }); cup(X(b) - 10, by, 22, c === 'metal' ? 'metal' : c); }); Q.forEach(([no, a, b]) => f.text((X(a) + X(b)) / 2, by + 25, String(no), { size: 13, fill: C.mut, anchor: 'middle' })); let t0 = start; steps.forEach(([n, d]) => { f.text((X(t0) + X(t0 + d)) / 2, by + 25, n, { size: 13, weight: 600, fill: C.tealD, anchor: 'middle' }); if (t0 > start) f.line(X(t0), by, X(t0), by + 8, { tone: 'white', w: 1.5 }); t0 += d; });
    // 支付
    lane(604, 'Payment', 'nobody sees it'); const card = x => { f.rect(x, 592, 34, 22, { r: 4, fill: 'plum' }); f.rect(x, 597, 34, 4.5, { fill: 'plumD' }); f.rect(x + 5, 606, 9, 4, { r: 1, fill: 'gold' }); };
    card(X(placed) - 17); f.text(X(placed) + 27, 608, 'approved in 1.4 s', { size: 13.5, weight: 600 }); card(X(done) - 14); f.text(X(done) - 24, 608, 'charged when the cup is ready', { size: 13.5, weight: 600, anchor: 'end' });
    // 谁叫醒谁
    const L = X(placed) - 25; f.arrow([[L, 306], [L, 592 + 11], [L + 7, 603]], { tone: 'ink', r: 6, tail: true }); f.arrow([[X(placed) + 17, 306], [X(placed) + 17, 345]], { tone: 'ink' });
    f.arrow([[X(done) - 3, by - 24], [X(done) - 3, 457]], { tone: 'ink' }); f.arrow([[X(done) + 9, 346], [X(done) + 9, 330]], { tone: 'ink' }); f.arrow([[X(done + 3), 217], [X(done + 3), 194]], { tone: 'ink' });
    rule(204, 'line of interaction'); rule(578, 'line of visibility');
  },
},
{
  name: 'screen-map', w: 1120, h: 690,
  aria: 'Nine phone screens of a podcast app joined by arrows that start on the exact thing being tapped; the accent route goes from home to an episode to the player in two taps, the grey routes through library and search take longer',
  tag: { en: 'Screen map · taps between opening and hearing', zh: '画面地图 · 从打开到听上要点几下' },
  cap: { en: 'The nodes are the screens themselves, and every arrow leaves from the button or row that causes it, so the map can be checked by tapping through the app. The {accent} route is the shortest one, found by searching the same list of arrows the drawing uses. Add a screen and the count is worked out again.', zh: '节点就是画面本身，每条箭头都从被点的那个按钮或那一行出发，拿着 App 点一遍就能核对。{强调}线是最短的一条，由同一份箭头清单搜出来。加一屏，步数会重算。' },
  draw(f) {
    const go2 = { home: ['episode', 'library', 'search'], episode: ['player'], library: ['show'], search: ['results'], results: ['show'], show: ['player'], player: ['queue', 'timer'] };
    const steps = (a, b) => { let Q = [[a, 0]]; const seen = new Set([a]); while (Q.length) { const [k, d] = Q.shift(); if (k === b) return d; (go2[k] || []).forEach(q => { if (!seen.has(q)) { seen.add(q); Q.push([q, d + 1]); } }); } }, W = ['no', 'one', 'two', 'three', 'four', 'five', 'six'], cap1 = t => t[0].toUpperCase() + t.slice(1);
    const best = steps('home', 'player'), via = k => 1 + steps(k, 'player');
    f.title(`${cap1(W[best])} taps from opening the app to hearing it; the search route takes ${W[via('search')]} and some typing`, 'a podcast app in nine screens; every arrow starts on the thing you tap');
    // 封面:五种简单的画
    const art = (k, x, y, q) => { const id = `a${k}-${Math.round(x)}-${Math.round(y)}`, r = Math.max(4, q * .12); f.clip(id, `M${x + r},${y} h${q - 2 * r} q${r},0 ${r},${r} v${q - 2 * r} q0,${r} ${-r},${r} h${2 * r - q} q${-r},0 ${-r},${-r} v${2 * r - q} q0,${-r} ${r},${-r} Z`, () => {
      const R = (a, b, w, h, c) => f.rect(x + a * q, y + b * q, w * q, h * q, { fill: c }), O = (a, b, r0, c) => f.circle(x + a * q, y + b * q, r0 * q, { fill: c });
      if (k === 0) { R(0, 0, 1, 1, 'tealD'); f.path(`M${x},${y + q * .3} q${q * .125},${-q * .1} ${q * .25},0 t${q * .25},0 t${q * .25},0 t${q * .25},0 V${y + q} H${x} Z`, { fill: 'teal' }); f.path(`M${x},${y + q * .62} q${q * .125},${-q * .1} ${q * .25},0 t${q * .25},0 t${q * .25},0 t${q * .25},0 V${y + q} H${x} Z`, { fill: 'tealD' }); f.path(`M${x + q * .3},${y + q * .5} q${q * .2},${-q * .2} ${q * .38},0 l${q * .12},${-q * .1} v${q * .2} l${-q * .12},${-q * .1} q${-q * .18},${q * .2} ${-q * .38},0 Z`, { fill: 'sand' }); O(.8, .16, .06, 'white'); }
      else if (k === 1) { R(0, 0, 1, 1, 'plumD'); O(.68, .3, .15, 'sand'); R(.1, .5, .22, .5, 'plum'); R(.38, .36, .2, .64, 'mist'); R(.64, .58, .26, .42, 'plum'); }
      else if (k === 2) { R(0, 0, 1, 1, 'sand'); O(.5, .62, .28, 'clay'); R(0, .64, 1, .36, 'clayD'); }
      else if (k === 3) { R(0, 0, 1, 1, 'sageT'); f.path(`M${x + q * .5},${y + q * .9} C${x + q * .05},${y + q * .6} ${x + q * .2},${y + q * .2} ${x + q * .5},${y + q * .1} C${x + q * .8},${y + q * .2} ${x + q * .95},${y + q * .6} ${x + q * .5},${y + q * .9} Z`, { fill: 'sage' }); f.line(x + q * .5, y + q * .25, x + q * .5, y + q, { tone: 'sageD', w: q * .05 }); }
      else { R(0, 0, 1, 1, 'rose'); f.circle(x + q * .5, y + q * .5, q * .27, { fill: 'none', stroke: 'white', sw: q * .1 }); }
    }); };
    const bar = (x, y, w, c = 'silicon', h = 5) => f.rect(x, y, w, h, { r: h / 2, fill: c }), row = (k, x, y, w, on) => { art(k, x, y, 28); bar(x + 36, y + 7, w - 50); bar(x + 36, y + 18, w - 62, 'metal', 4); };
    const play = (x, y, r, c = 'silicon') => { f.circle(x, y, r, { fill: c }); f.path(`M${x - r * .28},${y - r * .42} L${x + r * .5},${y} L${x - r * .28},${y + r * .42} Z`, { fill: C.white }); };
    // 九个画面:左上角和内容。大的在最短路上
    const B = 142, b = 100, P = { home: [40, 88, B], episode: [320, 88, B], player: [600, 88, B], library: [61, 440, b], search: [209, 440, b], results: [357, 440, b], show: [505, 440, b], queue: [996, 88, b], timer: [996, 440, b] };
    const head = (x, y, t, big) => f.text(x + (big ? 9 : 7), y + (big ? 43 : 32), t, { size: big ? 16 : 13.5, weight: 600 });
    const scr = {
      home(x, y, w, h) { head(x, y, 'New today', 1); f.rect(x + 8, y + 54, w - 16, 104, { r: 9, fill: C.zone }); art(0, x + 14, y + 60, 52); f.text(x + 14, y + 130, 'Deep sea', { size: 14, weight: 600 }); f.text(x + 14, y + 147, '32 min', { size: 12.5, fill: C.mut }); [1, 2].forEach((k, i) => row(k, x + 10, y + 168 + i * 38, w - 14)); f.line(x, y + h - 31, x + w, y + h - 31, { tone: 'line' }); [['home', 1], ['queue', 3], ['search', 5]].forEach(([ic, q], i) => f.icon(ic, x + w * q / 6 - 9, y + h - 27, { size: 18, tone: i ? 'mut' : 'ink' })); },
      episode(x, y, w, h) { art(0, x + w / 2 - 36, y + 32, 72); f.text(x + w / 2, y + 128, 'Deep sea', { size: 16, weight: 600, anchor: 'middle' }); f.text(x + w / 2, y + 145, '32 min', { size: 12.5, fill: C.mut, anchor: 'middle' }); f.rect(x + 22, y + 158, w - 44, 32, { r: 15.9, fill: 'silicon' }); f.path(`M${x + 36},${y + 168} l10,6 l-10,6 Z`, { fill: C.white }); f.text(x + 53, y + 179, 'Play', { size: 14, weight: 600, fill: C.white }); [104, 96, 108, 84, 100].forEach((q, i) => bar(x + 10, y + 206 + i * 13, q, 'metal', 4)); },
      player(x, y, w, h) { f.rect(x, y, w, h, { r: B * .13, fill: 'tealT' }); art(0, x + 14, y + 34, w - 28); f.text(x + 14, y + 156, 'Deep sea', { size: 16, weight: 600 }); for (let i = 0; i < 20; i++) { const H = 4 + 16 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * .47)); f.rect(x + 14 + i * 5.05, y + 178 - H / 2, 3, H, { r: 1.5, fill: i < 3 ? 'tealD' : 'teal' }); } f.circle(x + w / 2, y + 215, 17, { fill: 'silicon' }); f.path(`M${x + w / 2 - 4.5},${y + 208} v14 M${x + w / 2 + 4.5},${y + 208} v14`, { tone: 'white', w: 4 }); [-1, 1].forEach(m => f.path(`M${x + w / 2 + m * 32},${y + 209} l${m * 9},6 l${-m * 9},6 Z M${x + w / 2 + m * 42},${y + 209} l${m * 9},6 l${-m * 9},6 Z`, { fill: 'silicon' })); f.path(`M${x + 34},${y + 251} a8,8 0 1 0 8,10 a6.6,6.6 0 0 1 -8,-10 Z`, { fill: 'silicon' }); f.icon('queue', x + w - 45, y + 249, { size: 19, tone: 'silicon' }); },
      library(x, y, w) { head(x, y, 'Library'); [0, 1, 3, 2, 4, 1].forEach((k, i) => art(k, x + 8 + (i % 2) * 38, y + 42 + (i >> 1) * 42, 35)); },
      search(x, y, w, h) { head(x, y, 'Search'); f.rect(x + 6, y + 41, w - 12, 24, { r: 8, fill: C.zone2 }); f.text(x + 14, y + 57.5, 'deep', { size: 13 }); f.line(x + 44, y + 46, x + 44, y + 60, { tone: 'ink', w: 1.4 }); f.path(`M${x},${y + 118} H${x + w} V${y + h - 13} q0,13 -13,13 H${x + 13} q-13,0 -13,-13 Z`, { fill: 'metal' }); for (let r = 0; r < 3; r++) for (let i = 0; i < 8 - r; i++) f.rect(x + 5 + r * 5 + i * 10.3, y + 124 + r * 16, 8, 12, { r: 2, fill: C.white }); f.rect(x + 18, y + 173, 38, 13, { r: 3, fill: C.white }); f.rect(x + 60, y + 173, 24, 13, { r: 3, fill: 'silicon' }); },
      results(x, y, w) { f.rect(x + 6, y + 25, w - 12, 24, { r: 8, fill: C.zone2 }); f.text(x + 14, y + 41.5, 'deep', { size: 13 }); [0, 2, 4, 1].forEach((k, i) => row(k, x + 7, y + 60 + i * 34, w - 10)); },
      show(x, y, w) { f.path(`M${x},${y + 62} V${y + 13} q0,-13 13,-13 H${x + w - 13} q13,0 13,13 V${y + 62} Z`, { fill: 'tealT' }); art(0, x + 8, y + 24, 32); bar(x + 46, y + 32, 34); bar(x + 46, y + 44, 24, 'teal', 4); [0, 1, 2, 3].forEach(i => { const v = y + 76 + i * 29; bar(x + 9, v, 44); bar(x + 9, v + 10, 28, 'metal', 4); play(x + w - 15, v + 7, 8.5, i ? 'mist' : 'silicon'); }); },
      queue(x, y, w) { head(x, y, 'Up next'); [0, 3, 2, 1].forEach((k, i) => { const v = y + 44 + i * 36; art(k, x + 8, v, 28); bar(x + 42, v + 7, 26); bar(x + 42, v + 18, 18, 'metal', 4); f.path(`M${x + w - 15},${v + 10} h8 M${x + w - 15},${v + 15} h8`, { tone: 'rail', w: 1.6 }); }); },
      timer(x, y, w, h) { f.rect(x, y, w, h, { r: b * .13, fill: 'silicon' }); f.text(x + 7, y + 32, 'Sleep', { size: 13.5, weight: 600, fill: C.white }); const cx = x + w / 2, cy = y + 90; f.circle(cx, cy, 33, { fill: 'none', stroke: f.shade('silicon', .2), sw: 6 }); f.path(`M${cx},${cy - 33} A33,33 0 0 1 ${cx + 33},${cy}`, { tone: 'plum', w: 6 }); f.text(cx, cy + 7, '15', { size: 21, weight: 600, fill: C.white, anchor: 'middle' }); f.text(cx, cy + 58, 'minutes', { size: 12.5, fill: C.darkmut, anchor: 'middle' }); f.rect(x + 10, y + h - 40, w - 20, 22, { r: 10.9, fill: 'plum' }); f.text(cx, y + h - 24.5, 'Start', { size: 13, weight: 600, anchor: 'middle' }); },
    };
    Object.entries(P).forEach(([k, [x, y, w]]) => { f.raw(`<g filter="url(#${f.soft()})">`); f.rect(x, y, w, w * 2.05, { r: w * .17, fill: C.dark }); f.raw('</g>'); phone(f, x, y, w, scr[k]); });
    // 从被点的东西出发
    const ring = (x, y, on, r = 9) => { f.circle(x, y, r + 4, { fill: on ? C.blue : C.ink, op: .16 }); f.circle(x, y, r, { fill: 'none', stroke: on ? C.blue : C.ink, sw: on ? 3 : 2 }); };
    const link = (pts, on) => { f.arrow(pts, { tone: on ? 'blue' : 'mut', w: on ? 3.4 : 1.7, r: 12 }); }, tapAt = (x, y, on, r) => ring(x, y, on, r);
    link([[161, 178], [241, 178], [241, 234], [315, 234]], 1); tapAt(150, 178, 1); link([[447, 269], [521, 269], [521, 216], [595, 216]], 1); tapAt(436, 269, 1);
    [[241, 'tap 1'], [521, 'tap 2']].forEach(([x, t]) => f.pill(x, x === 241 ? 206 : 243, t, { tone: 'blue', size: 14, weight: 600, h: 26 }));
    link([[111, 366], [111, 435]]); link([[154, 366], [154, 408], [259, 408], [259, 435]]); tapAt(111, 354.5); tapAt(154, 354.5);
    link([[304, 625], [330, 625], [330, 520], [352, 520]]); tapAt(291, 625, 0, 8); link([[442, 520], [480, 520], [480, 500], [500, 500]]); tapAt(431, 520, 0, 8); link([[596, 528], [622, 528], [622, 384]]); tapAt(585, 528, 0, 9);
    link([[90, 513], [38, 513], [38, 664], [555, 664], [555, 650]]); tapAt(98, 513, 0, 8);
    link([[710, 354], [866, 354], [866, 190], [991, 190]]); tapAt(699, 354, 0, 10); link([[646, 367], [646, 410], [962, 410], [962, 540], [991, 540]]); tapAt(646, 354, 0, 10);
    [0, 1, 2].forEach(i => { const r = 16 + i * 12; f.path(`M${r2(754 + r * .7)},${r2(182 - r * .72)} A${r},${r} 0 0 1 ${r2(754 + r * .7)},${r2(182 + r * .72)}`, { tone: 'teal', w: 3.4, op: 1 - i * .25 }); });
    // 每条路点几下
    const tx = 700, ty = 474; f.text(tx, ty, 'From open to sound', { size: 15.5, weight: 600 }); [['Home', best, 1], ['Library', via('library')], ['Search', via('search')]].forEach(([t, k, on], i) => { const y = ty + 36 + i * 38; f.text(tx, y + 5, t, { size: 15, weight: on ? 600 : 400, fill: on ? C.blue : C.ink }); for (let j = 0; j < k; j++) ring(tx + 82 + j * 34, y, on, 8); if (t === 'Search') f.text(tx + 82 + k * 34 - 12, y + 5, '+ typing', { size: 13, fill: C.mut }); });
  },
},
{
  name: 'reading-distance', w: 1120, h: 658,
  aria: 'A bus stop sign with three lines of lettering in true proportion, 116, 29 and 2.9 millimetres tall; below it a street drawn to scale with people standing 20, 5 and half a metre away, and above them three views where all three lines look equally tall',
  tag: { en: 'Reading distance · how tall the letters must be', zh: '观看距离 · 字要多高才看得清' },
  cap: { en: 'One angle, a third of a degree, sets all three sizes: letter height is distance times 0.0058. The sign keeps the true ratio between the lines, the street keeps the true ratio between people and distance, and the round views show why it works, since every line fills the same slice of the eye. Swap in your own distances and the sign redraws itself.', zh: '三行字的大小都由同一个角度定：三分之一度，字高 = 距离 × 0.0058。牌子上三行字之间是真比例，街上人和距离之间也是真比例；圆里是各人眼里看到的，三行一样高，所以都读得清。换成你的距离，牌子会自己重画。' },
  draw(f) {
    const D = [[20, '42', 'Is that my bus?'], [5, 'City Hall', 'Where does it go?'], [.5, '06:12', 'When is the next?']], arc = 20 / 60 * D2R, mm = d => d * Math.tan(arc) * 1000, fmt = v => v >= 10 ? v.toFixed(0) : v.toFixed(1), CAP = .705;   // 这套字体大写字母高约是字号的 0.705
    f.title(`A route number read from ${D[0][0]} m has to stand ${fmt(mm(20))} mm tall, ${Math.round(20 / .5)} times the timetable print`, 'a bus stop sign with letters sized to 20 minutes of arc, the comfortable reading size used here');
    // 街:1 米 48 像素,人、站牌、公交车、视线都按这个比例
    const gy = 612, K = 48, x0 = 62, X = d => x0 + d * K, py = gy - 2.7 * K, sc = 1.25, sx = 24, sy = 90, sw = 430, sh = 330;
    f.path(`M${sx + 8},${sy + sh - 4} H${sx + sw - 8} L${x0 + 9},${py + 14} H${x0 - 9} Z`, { fill: C.zone });
    f.rect(24, gy, 1072, 9, { r: 2, fill: 'metal' });
    const bx = 446, bw = 8.4 * K, bh = 3 * K; f.path(`M${bx + 12},${gy - bh} H${bx + bw - 8} Q${bx + bw},${gy - bh} ${bx + bw},${gy - bh + 8} V${gy - 16} H${bx} V${gy - bh + 14} Q${bx},${gy - bh} ${bx + 12},${gy - bh} Z`, { fill: f.mix('sand', 'page', .42) }); f.rect(bx + 8, gy - bh + 34, bw - 20, 46, { r: 5, fill: f.mix('mist', 'page', .45) }); for (let i = 1; i < 7; i++) f.rect(bx + 8 + i * 55, gy - bh + 34, 5, 46, { fill: f.mix('sand', 'page', .42) }); f.rect(bx + 44, gy - bh + 34, 42, 92, { r: 4, fill: f.mix('mist', 'page', .3), stroke: f.mix('sand', 'page', .2), sw: 3 }); f.rect(bx + 8, gy - bh + 9, 40, 18, { r: 3, fill: 'silicon' }); f.text(bx + 28, gy - bh + 22.6, '42', { size: 13, weight: 600, fill: C.sand, anchor: 'middle' });
    [86, bw - 70].forEach(a => { f.circle(bx + a + 24, gy - 18, 20, { fill: f.mix('sand', 'page', .2) }); f.circle(bx + a + 24, gy - 17, 17, { fill: 'silicon' }); f.circle(bx + a + 24, gy - 17, 8, { fill: 'metal' }); });
    f.rect(x0 - 2, py, 4, 2.7 * K, { fill: 'silicon' }); f.rect(x0 - sw / sc / 1000 * K / 2, py, sw / sc / 1000 * K, sh / sc / 1000 * K, { r: 1.5, fill: 'mistD' });
    D.forEach(([d], i) => { const ex = X(d) - 6, ey = gy - 1.6 * K, h = mm(d) / 1000 * K / 2, ty = py + 6 + i * 4, tx = x0 + 9; f.path(`M${ex},${ey} L${tx},${r2(ty - h)} V${r2(ty + h)} Z`, { fill: i ? 'silicon' : 'blue', tone: i ? 'silicon' : 'blue', w: i ? .8 : .6 }); });
    D.forEach(([d, , q], i) => { body(f, X(d), gy, 1.7 * K, 'stand', { dir: 'l', coat: ['mist', 'plum', 'teal'][i], bob: i === 1, bag: i === 0 ? 'silicon' : null }); const R = i > 0, tx = X(d) + (R ? 17 : -20), a = R ? undefined : 'end'; f.text(tx, gy - 34, `${d} m`, { size: 19, weight: 600, anchor: a, fill: i ? C.ink : C.blue }); f.text(tx, gy - 13, q, { size: 13.5, anchor: a }); });
    f.line(x0, gy + 22, X(20), gy + 22, { tone: 'rail', w: 1.2 }); for (let m = 0; m <= 20; m++) f.line(X(m), gy + 22, X(m), gy + (m % 5 ? 27 : 31), { tone: 'rail', w: 1.2 }); 
    // 牌子:1 毫米 1.25 像素,三行字真比例
    f.rect(sx, sy, sw, sh, { r: 18, fill: 'mistD' }); f.rect(sx + 7, sy + 7, sw - 14, sh - 14, { r: 12, fill: C.white }); const c0 = mm(20) * sc, c1 = mm(5) * sc, c2 = mm(.5) * sc, L = sx + 28, y1 = sy + 30 + c0, y2 = y1 + 32 + c1, y3 = y2 + 26;
    f.text(L - 8, y1, '42', { size: r2(c0 / CAP), weight: 600, fill: C.blue }); f.text(L - 2, y2, 'City Hall', { size: r2(c1 / CAP), weight: 600 });
    // 最小那行小到只能画成笔画
    const seg = { 0: 'M0,0 H1 V2 H0 Z', 1: 'M.6,0 V2', 2: 'M0,0 H1 V1 H0 V2 H1', 3: 'M0,0 H1 V2 H0 M.2,1 H1', 4: 'M0,0 V1 H1 M1,0 V2', 5: 'M1,0 H0 V1 H1 V2 H0', 6: 'M1,0 H0 V2 H1 V1 H0', 7: 'M0,0 H1 V2', 8: 'M0,0 H1 V2 H0 Z M0,1 H1', 9: 'M1,1 H0 V0 H1 V2 H0' };
    f.raw(`<g transform="translate(${L},${r2(y3)}) scale(${r2(c2 / 2)})" fill="none" stroke="${C.ink}" stroke-width=".34" stroke-linejoin="round" stroke-linecap="round">`); let dd = '';
    for (let h = 0; h < 14; h++) for (let k = 0; k < 4; k++) { const t = `${String(h + 6).padStart(2, '0')}${String([12, 27, 42, 57][k]).padStart(2, '0')}`; [...t].forEach((c, j) => { const ox = h * 14.6 + j * 1.75 + (j > 1 ? .9 : 0), oy = k * 5.4; dd += seg[c].replace(/([MLHV])([\d.]+)(?:,([\d.]+))?/g, (_, a, u, v) => a === 'V' ? `V${r2(+u + oy)}` : a === 'H' ? `H${r2(+u + ox)}` : `${a}${r2(+u + ox)},${r2(+v + oy)}`) + ' '; }); }
    f.raw(`<path d="${dd}"/></g>`);
    const dx = sx + sw + 14; [[y1 - c0, y1, mm(20), 1], [y2 - c1, y2, mm(5)], [y3, y3 + c2, mm(.5)]].forEach(([a, b, v, on]) => { const t = on ? 'blue' : 'mut'; f.path(`M${dx - 5},${r2(a)} h10 M${dx},${r2(a)} V${r2(b)} M${dx - 5},${r2(b)} h10`, { tone: t, w: on ? 2 : 1.4 }); f.text(dx + 14, (a + b) / 2 + (on ? 9 : 5), `${fmt(v)} mm`, { size: on ? 25 : 16, weight: 600, fill: on ? C.blue : C.ink }); });
    // 站牌右上角的小图案
    const gx = sx + sw - 128, gyy = sy + 34; f.rect(gx, gyy, 96, 104, { r: 16, fill: 'mistD' }); f.rect(gx + 11, gyy + 12, 74, 10, { r: 4, fill: 'mistT' }); f.rect(gx + 11, gyy + 28, 74, 38, { r: 6, fill: 'mistT' }); [22, 74].forEach(a => f.circle(gx + a, gyy + 84, 8, { fill: 'mistT' })); f.rect(gx + 37, gyy + 79, 22, 10, { r: 3, fill: 'mistT' }); [12, 66].forEach(a => f.rect(gx + a, gyy + 100, 18, 14, { r: 4, fill: 'mistD' }));
    // 眼里看到的:三个圆,同一对虚线,三行字顶天立地都在里面
    const cy = 250, R0 = 70, cap = 20.5, cx = [676, 837, 998], fs = r2(cap / CAP), hi = cy - cap / 2, lo = cy + cap / 2; f.text(cx[0] - R0, 116, 'In the eye, all three are the same size', { size: 16.5, weight: 600 }); f.text(cx[0] - R0, 137, 'each reader looks at the line meant for that distance', { size: 13.5, fill: C.mut });
    cx.forEach(c => f.circle(c, cy, R0, { fill: C.white, stroke: 'silicon', sw: 3 })); [hi, lo].forEach(y => f.line(cx[0] - R0 - 6, y, 1080, y, { tone: 'mut', w: 1.2, dash: '3 5' }));
    D.forEach(([d, t], i) => { if (i === 2) f.clip('eye', `M${cx[i] - R0},${cy} a${R0},${R0} 0 1 0 ${R0 * 2},0 a${R0},${R0} 0 1 0 ${-R0 * 2},0 Z`, () => [-1, 1].forEach(m => f.text(cx[2], lo + m * 34, m < 0 ? '05:57' : '06:27', { size: fs, weight: 600, anchor: 'middle', fill: 'metal' }))); f.text(cx[i], lo, t, { size: fs, weight: 600, anchor: 'middle', fill: i ? C.ink : C.blue }); f.text(cx[i], cy + R0 + 27, `from ${d} m`, { size: 15, weight: 600, anchor: 'middle' }); });
    f.arrow([[1076, hi - 18], [1076, hi - 1]], { tone: 'ink' }); f.arrow([[1076, lo + 18], [1076, lo + 1]], { tone: 'ink' }); f.text(1100, cy + 5, '20′', { size: 14, weight: 600, anchor: 'end' });
  },
},
{
  name: 'state-coverage', w: 1120, h: 552,
  aria: 'The same parcel list on six phones: full, loading, empty, error, long text and offline; under each phone 24 small tiles show how many design files drew that state, falling from 24 to 3',
  tag: { en: 'State coverage · which states nobody drew', zh: '状态覆盖 · 哪几种状态没人画' },
  cap: { en: 'One list, six things that really happen to it, sorted by how often a design file includes them. Each tile is one file, filled if that state was drawn. The gaps grow to the right, and the {accent} column is the one people meet in lifts and on trains.', zh: '同一个列表，会真实遇到的六种情况，按设计稿里画过的次数从多到少排。一小格是一份设计稿，填色表示画了。越往右空格越多，{强调}色那一列正是人在电梯里、火车上会碰到的。' },
  draw(f) {
    const N = 24, S = [['full', 'Full', 24], ['loading', 'Loading', 17], ['empty', 'Empty', 14], ['error', 'Error', 11], ['long', 'Long text', 6], ['offline', 'Offline', 3]].sort((a, b) => b[2] - a[2]), last = S.at(-1), miss = S.reduce((a, q) => a + N - q[2], 0);
    f.title(`All ${S[0][2]} design files draw the full list; only ${last[2]} draw it ${last[1].toLowerCase()}`, `one parcel list in six states; each tile below is one of ${N} files, filled if that state was drawn; example count`);
    const B = 152, st = (1072 - B) / 5, ph = 2.05 * B, y0 = 86;
    // 四件包裹
    const thing = (k, x, y) => { f.rect(x, y, 34, 34, { r: 8, fill: ['sandT', 'mistT', 'clayT', 'plumT'][k] }); if (k === 0) { f.path(`M${x + 11},${y + 17} L${x + 15},${y + 7} h5 L${x + 24},${y + 17} Z`, { fill: 'sand' }); f.path(`M${x + 17.5},${y + 17} v10 M${x + 12},${y + 28} h11`, { tone: 'silicon', w: 2 }); } else if (k === 1) f.path(`M${x + 11},${y + 6} h9 v11 l6,3 q2,1 2,4 v3 h-17 Z`, { fill: 'mistD' }); else if (k === 2) mug(f, x + 15.5, y + 26, 17, 'clay'); else { f.rect(x + 9, y + 6, 17, 22, { r: 2, fill: 'plum' }); f.rect(x + 9, y + 6, 4, 22, { r: 1, fill: 'plumD' }); } };
    const IT = [['Desk lamp', 'today by 6'], ['Rain boots', 'tomorrow'], ['Red mug', 'Friday'], ['Notebook', 'at the door']], row = (k, x, y, fade) => { thing(k, x + 9, y); f.text(x + 51, y + 14, IT[k][0], { size: 13.5, weight: 600 }); f.text(x + 51, y + 31, IT[k][1], { size: 12.5, fill: C.mut }); if (k < 3) f.line(x + 51, y + 43, x + 134, y + 43, { tone: 'line', w: .8 }); };
    const btn = (x, y, w, t, tw0) => { f.rect(x + w / 2 - tw0 / 2, y, tw0, 30, { r: 14.9, fill: 'silicon' }); f.text(x + w / 2, y + 19.8, t, { size: 13.5, weight: 600, fill: C.white, anchor: 'middle' }); }, say = (x, y, w, a, b) => { f.text(x + w / 2, y, a, { size: 14.5, weight: 600, anchor: 'middle' }); f.text(x + w / 2, y + 19, b, { size: 12.5, fill: C.mut, anchor: 'middle' }); };
    const box = (x, y, open) => { f.path(`M${x - 28},${y} h56 v34 h-56 Z`, { fill: 'wood' }); f.path(`M${x - 28},${y} h56 l-5,9 h-46 Z`, { fill: f.shade('wood', -.3) }); f.path(`M${x - 28},${y} l-11,-11 h22 l11,11 Z M${x + 28},${y} l11,-11 h-22 l-11,11 Z`, { fill: f.shade('wood', .3) }); f.rect(x - 5, y + 9, 10, 10, { fill: f.shade('wood', -.14) }); };
    const draw = {
      full(x, y) { [0, 1, 2, 3].forEach(k => row(k, x, y + 58 + k * 54)); },
      loading(x, y, w) { const g = f.grad('sk', [[0, 'zone2'], [.5, 'zone'], [1, 'zone2']], 'x'); [96, 72, 84, 62].forEach((q, k) => { const v = y + 58 + k * 54; f.rect(x + 9, v, 34, 34, { r: 8, fill: g }); f.rect(x + 51, v + 5, Math.min(q, 76), 9, { r: 4.5, fill: g }); f.rect(x + 51, v + 21, q * .6, 8, { r: 4, fill: g }); }); },
      empty(x, y, w) { box(x + w / 2, y + 104); say(x, y + 172, w, 'No parcels yet', 'add one to follow it'); btn(x, y + 210, w, 'Add a parcel', 108); },
      error(x, y, w) { const c = x + w / 2; f.path(`M${c - 26},${y + 134} a15,15 0 0 1 1,-30 a21,21 0 0 1 39,-4 a17,17 0 0 1 8,34 Z`, { fill: 'metal' }); f.path(`M${c - 2},${y + 86} l-6,20 h12 l-7,18`, { tone: C.white, w: 4 }); f.path(`M${c - 13},${y + 146} v8 M${c},${y + 150} v8 M${c + 13},${y + 146} v8`, { tone: 'rail', w: 2.4 }); say(x, y + 184, w, 'Could not load', 'our fault, not yours'); btn(x, y + 220, w, 'Try again', 90); },
      long(x, y, w) { [[0, 'Replacement shade for an old lamp'], [1, 'Waterproof boots, size 31, green'], [2, 'Hand-thrown stoneware mug']].forEach(([k, t], i) => { const v = y + 58 + i * 74, W = w - 57, ls = wrap(t, W, 13, 600); let q = ls.slice(1).join(' '); if (tw(q, 13, 600) > W) { while (tw(q + '…', 13, 600) > W) q = q.slice(0, -1); q = q.replace(/[\s,]+$/, '') + '…'; } thing(k, x + 9, v); f.text(x + 51, v + 13, ls[0], { size: 13, weight: 600 }); f.text(x + 51, v + 30, q, { size: 13, weight: 600 }); f.text(x + 51, v + 48, IT[k][1], { size: 12.5, fill: C.mut }); if (i < 2) f.line(x + 51, v + 61, x + w - 3, v + 61, { tone: 'line', w: .8 }); }); },
      offline(x, y, w) { f.rect(x + 7, y + 50, w - 14, 40, { r: 9, fill: 'silicon' }); f.icon('wifi', x + 13, y + 58, { tone: 'white', size: 22 }); f.line(x + 15, y + 79, x + 33, y + 60, { tone: 'white', w: 2.2 }); f.text(x + 42, y + 67, 'No signal', { size: 13, weight: 600, fill: C.white }); f.text(x + 42, y + 82.5, 'list from 9:14', { size: 12.5, fill: C.darktext }); f.raw('<g opacity="0.5">'); [0, 1, 2].forEach(k => row(k, x, y + 104 + k * 54)); f.raw('</g>'); },
    };
    S.forEach(([k, name, n], i) => {
      const x = 24 + i * st, on = i === S.length - 1; f.raw(`<g filter="url(#${f.soft()})">`); f.rect(x, y0, B, ph, { r: B * .17, fill: C.dark }); f.raw('</g>'); if (on) f.rect(x - 6, y0 - 6, B + 12, ph + 12, { r: B * .17 + 6, fill: 'none', stroke: 'blue', sw: 3 });
      phone(f, x, y0, B, (a, b, w, h) => f.clip('s' + i, `M${a},${b} h${w} v${h - 20} q0,20 -20,20 h${40 - w} q-20,0 -20,-20 Z`, () => { f.text(a + 10, b + 42, 'Parcels', { size: 17, weight: 600 }); draw[k](a, b, w, h); }));
      const ty = y0 + ph + 34; f.text(x, ty, name, { size: 17, weight: 600, fill: on ? C.blue : C.ink }); f.text(x + B, ty, String(n), { size: 22, weight: 600, anchor: 'end', fill: on ? C.blue : C.ink });
      for (let j = 0; j < N; j++) f.rect(x + (j % 12) * (B - 9) / 11, ty + 13 + (j / 12 | 0) * 22, 9, 18, { r: 2.4, fill: j < n ? (on ? C.blue : 'silicon') : 'none', stroke: j < n ? undefined : on ? C.blue : C.rail, sw: 1.2 });
    });
    f.foot(`${miss} of ${N * S.length} screens were never drawn, so whoever writes the code decides what they look like.`);
  },
},
];
