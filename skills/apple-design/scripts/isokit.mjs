// isokit.mjs — 等距投影:同一套比例画立体的件。一个件 = 某个平面里的一圈轮廓 + 沿法向拉出的厚度。
//
//   import { iso, rr, circ, mat } from '../scripts/isokit.mjs';
//   const I = iso(f, 400, 300, 2.2);                         // 原点落在画布哪里、每毫米几像素
//   I.box(0, 0, 0, 120, 80, 12, mat(f, C.shell), 8);          // 平放的圆角盒子
//   I.prism('y', rr(0, 0, 160, 100, 6), 0, 8, mat(f, C.metal)); // 立着的板,正面朝左下
//   f.text(...I.P(60, 40, 30), 'label');
import { C, mixHex } from './figkit.mjs';

// ── 等距投影 ─────────────────────────────────────────────────────────────
// x 往右下,y 往左下,z 朝上。看得见的三个面:顶面(法向 z)、左前面(法向 y)、右前面(法向 x)。
// 实体 = 某个平面里的一圈轮廓 + 沿法向拉出的厚度。轮廓坐标用毫米。
export const CO = Math.sqrt(3) / 2, rd = v => Math.round(v * 10) / 10;
export const T = {                                                    // 三个面各一档灰,s 是描边
  light: { z: C.white, y: C.zone, x: C.line, s: C.rail },
  soft: { z: C.zone, y: C.zone2, x: C.line, s: C.rail },
  mid: { z: C.zone2, y: C.line, x: C.rail, s: C.mut },
  steel: { z: C.line, y: C.rail, x: C.darkmut, s: C.mut },
  dark: { z: C.mut, y: C.dark, x: C.darkbar, s: C.dark },
  chip: { z: C.dark, y: '#636366', x: C.darkbar, s: C.dark },
  blue: { z: C.blue, y: C.blue, x: C.blue, s: C.white, dim: { z: 0, y: 0.16, x: 0.34 } },
};
const AX = { z: ['x', 'y'], y: ['x', 'z'], x: ['y', 'z'] };
/** 圆角矩形轮廓。 */
export const rr = (u, v, w, h, r = 0, m = 7) => {
  if (r <= 0) return [[u, v], [u + w, v], [u + w, v + h], [u, v + h]];
  const c = [[u + w - r, v + r, -90], [u + w - r, v + h - r, 0], [u + r, v + h - r, 90], [u + r, v + r, 180]], out = [];
  for (const [cx, cy, a] of c) for (let i = 0; i <= m; i++) { const t = (a + 90 * i / m) * Math.PI / 180; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return out;
};
export const circ = (u, v, r, m = 44, a0 = 0, a1 = 360) => Array.from({ length: m + (a1 - a0 < 360 ? 1 : 0) }, (_, i) => { const t = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [u + r * Math.cos(t), v + r * Math.sin(t)]; });
export const ccw = p => p.reduce((a, [x, y], i) => { const [q, s] = p[(i + 1) % p.length]; return a + x * s - q * y; }, 0) > 0 ? p : [...p].reverse();

export function iso(f, ox, oy, k) {
  const P = (x, y, z) => [ox + (x - y) * CO * k, oy + (x + y) * 0.5 * k - z * k];
  const on = { z: (u, v, d) => P(u, v, d), y: (u, v, d) => P(u, d, v), x: (u, v, d) => P(d, u, v) };
  const D = (pts, close = true) => 'M' + pts.map(p => `${rd(p[0])},${rd(p[1])}`).join(' L') + (close ? ' Z' : '');
  const paint = (d, tone, ax, rule) => {
    if (/^#/.test(tone[ax])) f.extra.add(tone[ax]);
    f.raw(`<path d="${d}" fill="${tone[ax]}"${rule ? ' fill-rule="evenodd"' : ''}/>`);
    if (tone.dim?.[ax]) f.raw(`<path d="${d}" fill="#000000" opacity="${tone.dim[ax]}"/>`);
  };
  const edge = (d, tone, w = 0.8) => tone.s && f.extra.add(tone.s) && f.raw(`<path d="${d}" fill="none" stroke="${tone.s}" stroke-width="${w}" stroke-linejoin="round"/>`);
  /** 看得见的侧壁。inner:true 是孔的内壁(法向朝孔里)。 */
  const walls = (pl, out, d0, d1, tone, inner) => {
    const p = inner ? ccw(out).reverse() : ccw(out), N = p.length, ax = [];
    for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N], nu = b[1] - a[1], nv = a[0] - b[0]; ax[i] = nu + nv > 1e-6 ? (nu >= nv ? AX[pl][0] : AX[pl][1]) : null; }
    const runs = (same) => { const res = []; let s = 0; while (s < N && ax[s] && ax[(s + N - 1) % N] && same(ax[s], ax[(s + N - 1) % N])) s++; for (let i = 0; i < N;) { const a = ax[(s + i) % N]; if (!a) { i++; continue; } let j = i; while (j < N && ax[(s + j) % N] && same(ax[(s + j) % N], a)) j++; res.push([s + i, s + j, a]); i = j; } return res; };
    const strip = (i, j) => { const q = []; for (let n = i; n <= j; n++) q.push(on[pl](...p[n % N], d1)); for (let n = j; n >= i; n--) q.push(on[pl](...p[n % N], d0)); return D(q); };
    runs((a, b) => a === b).forEach(([i, j, a]) => paint(strip(i, j), tone, a));
    runs(() => true).forEach(([i, j]) => edge(strip(i, j), tone));
  };
  const flat = (pl, out, d) => out.map(p => on[pl](p[0], p[1], d));
  const self = {
    P, k,
    /** 平面 pl 里的一块平涂(贴在某个面上的图案)。 */
    face(pl, out, d, fill, o = {}) { f.raw(`<path d="${D(flat(pl, out, d))}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.w || 0.8}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`); return self; },
    /** 平面里的一条折线。 */
    stroke(pl, pts, d, col, w = 1, o = {}) { f.raw(`<path d="${D(flat(pl, pts, d), !!o.close)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`); return self; },
    /** 空间里的一条直线。 */
    seg(a, b, col, w = 1, o = {}) { f.raw(`<path d="${D([P(...a), P(...b)], false)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`); return self; },
    /** 柱体。holes: 打穿的孔;cavity: {out, depth, tone} 从看得见的那一端挖进去的盲腔。 */
    prism(pl, out, d0, d1, tone = T.light, o = {}) {
      walls(pl, out, d0, d1, tone);
      (o.holes || []).forEach(h => walls(pl, h, d0, d1, o.inner || tone, true));
      const d = [out, ...(o.holes || [])].map(q => D(flat(pl, q, d1))).join(' ');
      paint(d, tone, pl, !!o.holes); edge(d, tone);
      if (o.cavity) { const c = o.cavity, ct = c.tone || T.mid; self.clip(pl, c.out, d1, () => { paint(D(flat(pl, c.out, d1)), ct, pl); walls(pl, c.out, d1 - c.depth, d1, ct, true); c.inside?.(); }); edge(D(flat(pl, c.out, d1)), tone); }
      return self;
    },
    /** 只在平面 pl 的一圈轮廓里画(盲腔、窗口)。 */
    clip(pl, out, d, fn) {
      const key = 'clip' + (f._clips = (f._clips || 0) + 1), id = f.def(key, id => `<clipPath id="${id}"><path d="${D(flat(pl, out, d))}"/></clipPath>`);
      f.raw(`<g clip-path="url(#${id})">`); fn(); f.raw('</g>'); return self;
    },
    box(x, y, z, w, d, h, tone, r = 0) { return self.prism('z', rr(x, y, w, d, r), z, z + h, tone); },
  };
  return self;
}


/** 用一个底色配出三个面:顶面亮、左前面是原色、右前面暗,描边再暗一档。k 调反差,0.6 柔、1.4 硬。 */
export const mat = (f, color, k = 1) => ({ z: f.shade(color, 0.3 * k), y: f.shade(color, 0.04), x: f.shade(color, -0.14 * k), s: f.shade(color, -0.36 * k) });
/** 现成的材料:和 T 用法一样,但带材料本来的颜色。 */
const st = (c, k = 1) => ({ z: mixHex(c, '#ffffff', 0.34 * k), y: mixHex(c, '#ffffff', 0.06), x: mixHex(c, '#14161c', 0.14 * k), s: mixHex(c, '#14161c', 0.36 * k) });
export const M = { shell: st(C.shell), metal: st(C.metal), pcb: st(C.pcb), silicon: st(C.silicon, 0.7), copper: st(C.copper), lcd: st(C.lcd, 0.6), sand: st(C.sand), teal: st(C.teal), clay: st(C.clay), mist: st(C.mist), sage: st(C.sage), plum: st(C.plum), glass: st(C.glass), resin: st(mixHex(C.sage, C.white, 0.5)) };
