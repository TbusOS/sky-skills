// hw3d · 浏览器里的路径追踪渲染器(WebGL2,零依赖)
//
// 为什么是路径追踪:照片看着真,靠的是光在物体之间来回弹 —— 板子把绿色映到电容底边、
// 焊锡里能看见旁边的芯片、缝里自然变黑。光栅化要一样一样去假装,追光线是直接算出来。
//
// 场景不是三角形,是几种能直接求交的形状(圆角盒 / 圆柱 / 椭球 / 胶囊 / 几种距离场异形件),
// 所以倒角永远是圆的,一块几千个零件的板子也只有几百 KB 数据。
//
// 页面要提供:<canvas id="gl"> · STATIONS(每站 cam + scene 名)· SCENES[name] = () => new Scene…
'use strict';
const cv = document.getElementById('gl');
const V3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
// 四元数:绕轴转 / 合成 / 转矩阵
const Q4 = {
  id: [0, 0, 0, 1], axis: (ax, a) => { const s = Math.sin(a / 2), n = V3.norm(ax); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)]; },
  yaw: a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)],
  mul: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  rot: (q, v) => { const u = [q[0], q[1], q[2]], t = V3.mul(V3.cross(u, v), 2); return V3.add(V3.add(v, V3.mul(t, q[3])), V3.cross(u, t)); },
};
function mulberry(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ───────────────────────── 1 · GL 小工具 ─────────────────────────
function fatal(msg) { const e = document.getElementById('err'); if (e) { e.style.display = 'block'; e.textContent = msg; } throw new Error(msg); }
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
const GLERR = [], CAPS = {};
function CHK(tag) { if (GLERR.length > 24) return; for (let k = 0; k < 4; k++) { const e = gl.getError(); if (!e) break; GLERR.push(tag + ' 0x' + e.toString(16)); } }
function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
const FS_VS = `#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0.,1.); }`;
function program(vs, fs, tag) {
  const p = gl.createProgram(), a = shader(gl.VERTEX_SHADER, vs), b = shader(gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return { p, a, b, tag, u: null };
}
const ready = o => !CAPS.par || gl.getProgramParameter(o.p, CAPS.par.COMPLETION_STATUS_KHR);
function finish(o) {
  if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) fatal(`着色器 ${o.tag} 编译失败\n` + (gl.getShaderInfoLog(o.b) || gl.getShaderInfoLog(o.a) || gl.getProgramInfoLog(o.p)));
  o.u = {}; const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(o.p, i).name.replace('[0]', ''); o.u[k] = gl.getUniformLocation(o.p, k); }
  return o;
}
function tex2D(w, h, ifmt, fmt, type, data, filter, mips, wrap) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : (filter || gl.NEAREST)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter || gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D); return t;
}
function fbo(w, h, fmts) {
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); const tex = fmts.map((f, i) => {
    const t = f === '32F' ? tex2D(w, h, gl.RGBA32F, gl.RGBA, gl.FLOAT) : tex2D(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, gl.LINEAR);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); return t; });
  gl.drawBuffers(fmts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (st !== gl.FRAMEBUFFER_COMPLETE) fatal('帧缓冲建不起来 0x' + st.toString(16)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { fb, tex, w, h };
}
const freeFbo = f => { if (f) { f.tex.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(f.fb); } };
let VAO0 = null;
function tri() { gl.bindVertexArray(VAO0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function bindTex(o, list) { list.forEach(([name, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (o.u[name] !== undefined) gl.uniform1i(o.u[name], i); }); }

// ───────────────────────── 2 · 场景:形状 + 材质 + 灯 ─────────────────────────
// 形状编号。h = 外形半尺寸(mm),r = 圆角;SDF 类在自己的包围盒里走距离场
const T_BOX = 0, T_CYL = 1, T_ELL = 2, T_CAP = 3, T_CAN = 5, T_LEAD = 6, T_FILLET = 7, T_SCREW = 8, T_TORUS = 9, T_HEX = 10, T_FRAME = 11, T_CUP = 12;
// 表面做法编号(着色器 surface() 里一支一支写着)
const K = { plain: 0, epoxy: 1, pcb: 2, solder: 3, brushed: 4, ceramic: 5, map: 6, paper: 7, plastic: 8, wafer: 9, gold: 10, cast: 11 };
class Scene {
  constructor(o = {}) {
    this.prims = []; this.mats = []; this.matId = new Map(); this.maps = []; this.pos = {}; this.decals = null; this.rnd = mulberry(o.seed || 7);
    // 棚拍布光:每盏是一块矩形柔光箱。at = 位置,to = 朝向的点,w/h = 半宽半高,e = 亮度,soft = 边缘柔到多少
    this.lights = o.lights || []; this.env = Object.assign({ top: [.32, .33, .35], mid: [.16, .165, .175], low: [.05, .05, .052], card: .5 }, o.env); this.fade = o.fade || [1e5, 2e5];
  }
  mat(m) {   // {c 颜色, me 金属度, ro 粗糙度, f0 介质反射率, coat 清漆层, cro 清漆粗糙度, k 表面做法, b 凹凸强度, sc 纹理尺度}
    const k = JSON.stringify(m); if (this.matId.has(k)) return this.matId.get(k); const id = this.mats.length / 12;
    this.mats.push(m.c[0], m.c[1], m.c[2], m.me || 0, m.ro ?? .5, m.f0 ?? .04, m.coat || 0, m.cro ?? .1, m.k || 0, m.b ?? 1, m.sc ?? 1, m.p || 0); this.matId.set(k, id); return id;
  }
  put(type, p, h, mat, o = {}) {
    const q = o.q || (o.yaw ? Q4.yaw(o.yaw) : Q4.id);
    this.prims.push({ type, p, h, r: o.r || 0, q, m: typeof mat === 'number' ? mat : this.mat(mat), d: o.d || 0, seed: o.seed ?? this.rnd(), a: o.a || 0, b: o.b || 0 }); return this;
  }
  // 尺寸一律给「整」尺寸,p 是中心
  box(p, s, mat, o = {}) { const h = [s[0] / 2, s[1] / 2, s[2] / 2]; return this.put(T_BOX, p, h, mat, { ...o, r: Math.min(o.r ?? .05, h[0] * .98, h[1] * .98, h[2] * .98) }); }
  cyl(p, r, len, mat, o = {}) { return this.put(T_CYL, p, [r, len / 2, r], mat, { r: .05, ...o }); }
  ball(p, s, mat, o) { return this.put(T_ELL, p, [s[0] / 2, s[1] / 2, s[2] / 2], mat, o); }
  // 从 a 到 b 的一根圆棒(导线、绕组)
  rod(a, b, r, mat, o = {}) {
    const d = V3.sub(b, a), L = V3.len(d); if (L < 1e-6) return this; const n = V3.mul(d, 1 / L), ax = V3.cross([0, 1, 0], n), s = V3.len(ax), q = s < 1e-6 ? Q4.id : Q4.axis(ax, Math.atan2(s, n[1]));
    return this.put(T_CAP, V3.mul(V3.add(a, b), .5), [r, L / 2, r], mat, { ...o, q });
  }
  // 从 a 到 b 的一段扁铜(走线、金属层),w 宽 t 厚
  strip(a, b, w, t, mat, o = {}) { const d = V3.sub(b, a), L = Math.hypot(d[0], d[2]); return this.box(V3.mul(V3.add(a, b), .5), [L + (o.over ?? w), t, w], mat, { ...o, yaw: Math.atan2(-d[2], d[0]) }); }

  // 包围盒层次(SAH 分箱)。每个内部节点 4 个像素:两个孩子的盒子和去处
  bake() {
    const P = this.prims, n = P.length, lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), ce = new Float32Array(n * 3);
    P.forEach((e, i) => {
      const q = e.q, X = Q4.rot(q, [1, 0, 0]), Y = Q4.rot(q, [0, 1, 0]), Z = Q4.rot(q, [0, 0, 1]), hy = e.type === T_CAP ? e.h[1] + e.h[0] : e.h[1];
      for (let k = 0; k < 3; k++) { const x = Math.abs(X[k]) * e.h[0] + Math.abs(Y[k]) * hy + Math.abs(Z[k]) * e.h[2] + 1e-4; lo[i * 3 + k] = e.p[k] - x; hi[i * 3 + k] = e.p[k] + x; ce[i * 3 + k] = e.p[k]; }
    });
    const idx = new Uint32Array(n).map((_, i) => i), nodes = [], order = [];
    const bound = (s, e) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = s; i < e; i++) { const j = idx[i] * 3; for (let k = 0; k < 3; k++) { if (lo[j + k] < b[k]) b[k] = lo[j + k]; if (hi[j + k] > b[3 + k]) b[3 + k] = hi[j + k]; } } return b; };
    const area = b => { const x = b[3] - b[0], y = b[4] - b[1], z = b[5] - b[2]; return x < 0 ? 0 : x * y + y * z + z * x; };
    const grow = (a, j) => { for (let k = 0; k < 3; k++) { if (lo[j * 3 + k] < a[k]) a[k] = lo[j * 3 + k]; if (hi[j * 3 + k] > a[3 + k]) a[3 + k] = hi[j * 3 + k]; } };
    const NB = 16, empty = () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let deep = 0;
    const leaf = (s, e) => { const st = order.length; for (let i = s; i < e; i++) order.push(idx[i]); return -(st * 8 + (e - s)) - 1; };
    const build = (s, e, d) => {
      deep = Math.max(deep, d); const c = e - s; if (c <= 2) return leaf(s, e);
      const cb = empty(); for (let i = s; i < e; i++) for (let k = 0; k < 3; k++) { const v = ce[idx[i] * 3 + k]; if (v < cb[k]) cb[k] = v; if (v > cb[3 + k]) cb[3 + k] = v; }
      let best = 1e30, ba = -1, bs = 0; for (let k = 0; k < 3; k++) {
        const w = cb[3 + k] - cb[k]; if (w < 1e-7) continue; const cnt = new Uint32Array(NB), bb = Array.from({ length: NB }, empty);
        for (let i = s; i < e; i++) { const j = idx[i], b = Math.min(NB - 1, Math.floor((ce[j * 3 + k] - cb[k]) / w * NB)); cnt[b]++; grow(bb[b], j); }
        const L = [], acc = empty(); let nl = 0; for (let b = 0; b < NB - 1; b++) { nl += cnt[b]; for (let q = 0; q < 3; q++) { acc[q] = Math.min(acc[q], bb[b][q]); acc[3 + q] = Math.max(acc[3 + q], bb[b][3 + q]); } L.push([nl, nl ? area(acc) : 0]); }
        const ac2 = empty(); let nr = 0; for (let b = NB - 1; b > 0; b--) { nr += cnt[b]; for (let q = 0; q < 3; q++) { ac2[q] = Math.min(ac2[q], bb[b][q]); ac2[3 + q] = Math.max(ac2[3 + q], bb[b][3 + q]); } const l = L[b - 1]; if (l[0] && nr) { const cost = l[0] * l[1] + nr * area(ac2); if (cost < best) { best = cost; ba = k; bs = b; } } }
      }
      let m; if (ba < 0) { if (c <= 6) return leaf(s, e); m = (s + e) >> 1; }
      else { const w = cb[3 + ba] - cb[ba]; let i = s, j = e - 1; while (i <= j) { const b = Math.min(NB - 1, Math.floor((ce[idx[i] * 3 + ba] - cb[ba]) / w * NB)); if (b < bs) i++; else { const t = idx[i]; idx[i] = idx[j]; idx[j] = t; j--; } } m = i; if (m === s || m === e) m = (s + e) >> 1; }
      const me = nodes.length; nodes.push(null); const b0 = bound(s, m), b1 = bound(m, e), r0 = build(s, m, d + 1), r1 = build(m, e, d + 1); nodes[me] = [b0, r0, b1, r1]; return me;
    };
    if (n < 3) { while (this.prims.length < 3) this.box([0, -9999 - this.prims.length, 0], [1, 1, 1], { c: [0, 0, 0] }); return this.bake(); }
    build(0, n, 0); if (deep > 30) console.warn('BVH 太深', deep);
    const W = 1024, up = (arr, texels) => { const H = Math.ceil(texels / W), a = new Float32Array(W * H * 4); a.set(arr); return tex2D(W, H, gl.RGBA32F, gl.RGBA, gl.FLOAT, a); };
    const nb = new Float32Array(nodes.length * 16); nodes.forEach(([a, ra, b, rb], i) => nb.set([a[0], a[1], a[2], ra, a[3], a[4], a[5], 0, b[0], b[1], b[2], rb, b[3], b[4], b[5], 0], i * 16));
    const pb = new Float32Array(n * 16); order.forEach((j, i) => { const e = P[j]; pb.set([...e.p, e.type + 16 * e.m, ...e.q, ...e.h, e.r, e.d, e.seed, e.a, e.b], i * 16); });
    this.gpu = { bvh: up(nb, nodes.length * 4), prim: up(pb, n * 4), mat: up(new Float32Array(this.mats), this.mats.length / 4), n, nodes: nodes.length, deep };
    // 灯:矩形柔光箱 → 中心 + 两个半轴;按「亮度 × 面积」决定抽到谁
    const Ls = this.lights.map(l => { const n = V3.norm(V3.sub(l.to || [0, 0, 0], l.at)), u0 = V3.norm(V3.cross(Math.abs(n[1]) > .98 ? [0, 0, 1] : [0, 1, 0], n)), a = l.roll || 0, v0 = V3.cross(n, u0), u = V3.add(V3.mul(u0, Math.cos(a)), V3.mul(v0, Math.sin(a))), v = V3.cross(n, u); return { c: l.at, u: V3.mul(u, l.w), v: V3.mul(v, l.h), e: V3.mul(l.tint || [1, 1, 1], l.e), soft: l.soft ?? .3, pw: l.e * l.w * l.h / V3.dot(V3.sub(l.at, l.to || [0, 0, 0]), V3.sub(l.at, l.to || [0, 0, 0])) }; });
    const S = Ls.reduce((a, l) => a + l.pw, 0) || 1; let c = 0; this.L = { n: Ls.length, c: [], u: [], v: [], e: [] }; Ls.forEach(l => { c += l.pw / S; this.L.c.push(...l.c, l.pw / S); this.L.u.push(...l.u, c); this.L.v.push(...l.v, l.soft); this.L.e.push(...l.e, 0); });
    while (this.L.c.length < 24) ['c', 'u', 'v', 'e'].forEach(k => this.L[k].push(0, 0, 0, k === 'u' ? 2 : 0));
    return this;
  }
}

// ───────────────────────── 3 · 路径追踪着色器 ─────────────────────────
const PT_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN; layout(location=2) out vec4 oA;
uniform sampler2D uBvh,uPrm,uMat,uPC,uPN,uPA,uMap0,uMap1,uDec;
uniform vec4 uMapSz[2]; uniform vec4 uRect[96]; uniform vec4 uLc[6],uLu[6],uLv[6],uLe[6]; uniform int uNL;
uniform vec3 uEye,uRt,uUp,uFw,uTop,uMid,uLow; uniform vec2 uRes,uFade; uniform vec4 uCam,uFoc; uniform float uCard; uniform int uSpp,uBounce;
#define PI 3.14159265
ivec2 tc(int i){ return ivec2(i&1023,i>>10); }
#define NB(i) texelFetch(uBvh,tc(i),0)
#define PF(i,k) texelFetch(uPrm,tc((i)*4+k),0)

// —— 随机数:Owen 打乱的 Sobol,收敛比纯随机快一倍以上 ——
uint sd0; int dimN;
uint hs(uint x){ x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16; return x; }
uint rv(uint x){ x=(x>>1&0x55555555u)|(x&0x55555555u)<<1; x=(x>>2&0x33333333u)|(x&0x33333333u)<<2; x=(x>>4&0x0f0f0f0fu)|(x&0x0f0f0f0fu)<<4; x=(x>>8&0x00ff00ffu)|(x&0x00ff00ffu)<<8; return x>>16|x<<16; }
uint lk(uint x,uint s){ x+=s; x^=x*0x6c50b47cu; x^=x*0xb82f1e52u; x^=x*0xc7afe638u; x^=x*0x8d22f6e6u; return x; }
vec2 rnd2(){ uint s=hs(sd0+uint(dimN++)*0x9e3779b9u), i=rv(lk(rv(uint(uSpp)),s)), b=0u, k=i; for(uint v=1u<<31;k!=0u;k>>=1,v^=v>>1) if((k&1u)!=0u) b^=v; uint a=rv(lk(i,hs(s^1u))); b=rv(lk(rv(b),hs(s^2u))); return vec2(a>>8,b>>8)*5.9604645e-8; }

vec3 qr(vec4 q,vec3 v){ vec3 t=2.*cross(q.xyz,v); return v+q.w*t+cross(q.xyz,t); }
float h31(vec3 p){ uvec3 q=uvec3(ivec3(floor(p)))*uvec3(1597334673u,3812015801u,2798796415u); return float(hs(q.x^q.y^q.z)>>8)*5.9604645e-8; }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 vng(vec3 p){ const vec2 e=vec2(.35,0); float a=vn(p); return vec3(vn(p+e.xyy)-a,vn(p+e.yxy)-a,vn(p+e.yyx)-a)/.35; }

// —— 距离场异形件:都写在自己的局部坐标里,h 是包围盒半尺寸 ——
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float bx2(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float sdf(int ty,vec3 p,vec3 h,float r,vec2 ab){
  if(ty==5){ // 电解电容:铝壳,底部一圈压槽,顶面有压边和防爆刻痕
    vec2 q=vec2(length(p.xz),p.y); float d=bx2(q,vec2(h.x,h.y),r); d=max(d,.10*h.x-length(q-vec2(h.x*1.045,-h.y*.62)));
    d=max(d,-bx2(q-vec2(0,h.y),vec2(h.x*.80,h.x*.035),h.x*.02)); vec2 c=abs(p.xz); float k=min(c.x,c.y); return max(d,-max(max(k-h.x*.028,h.y-h.x*.09-p.y),q.x-h.x*.62)); }
  if(ty==6){ // 翼形引脚:平出来 → 斜下去 → 贴焊盘
    float t=r; vec2 a=vec2(-h.x,h.y-t),b=vec2(-h.x*.30,h.y-t),c=vec2(h.x*.02,-h.y+t),d=vec2(h.x-t,-h.y+t); float k=min(min(seg(p.xy,a,b),seg(p.xy,b,c)),seg(p.xy,c,d))-t; vec2 w=vec2(k,abs(p.z)-h.z)+t*.5; return length(max(w,0.))+min(max(w.x,w.y),0.)-t*.5; }
  if(ty==7){ // 焊锡爬坡:一侧凹下去的弧面
    vec2 q=p.xy/h.xy-1.; float m=min(h.x,h.y),d=(2.-length(q))*m; vec3 b=abs(p)-h; float e=max(max(b.x,b.y),b.z+.35*h.z*clamp((p.y+h.y)/(2.*h.y),0.,1.)); vec2 w=vec2(d,e)+m*.12; return length(max(w,0.))+min(max(w.x,w.y),0.)-m*.12; }
  if(ty==8){ // 圆头十字螺丝
    float R=(h.x*h.x+4.*h.y*h.y)/(4.*h.y); float d=length(p-vec3(0,h.y-R,0))-R; d=max(d,-(p.y+h.y)); d=max(d,length(p.xz)-h.x); vec2 c=abs(p.xz); float dp=(h.y-p.y)/(2.*h.y); float k=min(max(c.x-h.x*.13,c.y-h.x*(.58-dp*.45)),max(c.y-h.x*.13,c.x-h.x*(.58-dp*.45))); return max(d,-max(k,-h.y*.25-p.y)); }
  if(ty==9){ return length(vec2(length(p.xz)-(h.x-h.y),p.y))-h.y; }
  if(ty==10){ vec2 c=abs(p.xz); float d=max(max(c.x*.8660254+c.y*.5,c.y)-h.x*.866,abs(p.y)-h.y); return max(d,ab.x-length(p.xz)); }  // 六角柱,中间有孔
  if(ty==11){ float d=bx2(p.xz,h.xz,r), i=bx2(p.xz,h.xz-ab.x,max(r-ab.x*.5,.01)); return max(max(d,-i),abs(p.y)-h.y); }       // 中空方框
  if(ty==12){ vec2 q=vec2(length(p.xz),p.y); float d=bx2(q,vec2(h.x,h.y),r); return max(d,-bx2(q-vec2(0,ab.y),vec2(h.x-ab.x,h.y),r*.6)); } // 圆筒(杯子)
  return 1e3; }

float hit(int id,vec3 ro0,vec3 rd0,float tm){
  vec4 a=PF(id,0),q=PF(id,1),c=PF(id,2); int ty=int(a.w)&15; vec4 qi=vec4(-q.xyz,q.w); vec3 ro=qr(qi,ro0-a.xyz),rd=qr(qi,rd0),h=c.xyz; float r=c.w;
  if(ty==2){ vec3 o=ro/h,d=rd/h; float A=dot(d,d),B=dot(o,d),C=dot(o,o)-1.,D=B*B-A*C; if(D<0.) return -1.; return (-B-sqrt(D))/A; }
  if(ty==3){ float he=h.y,ra=h.x; float A=1.-rd.y*rd.y,B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-ra*ra,D=B*B-A*C; if(D<0.) return -1.; float t=(-B-sqrt(D))/max(A,1e-9),y=ro.y+t*rd.y; if(abs(y)<he) return t; vec3 oc=ro-vec3(0,sign(y)*he,0); B=dot(rd,oc); C=dot(oc,oc)-ra*ra; D=B*B-C; return D<0.?-1.:-B-sqrt(D); }
  vec3 bh=h, m=1./(abs(rd)+1e-12)*(step(0.,rd)*2.-1.), n=m*ro, k=abs(m)*bh, t1=-n-k, t2=-n+k; float tN=max(max(t1.x,t1.y),t1.z), tF=min(min(t2.x,t2.y),t2.z); if(tN>tF||tF<0.||tN>tm) return -1.;
  if(ty==0){ vec3 sz=h-r, p=ro+tN*rd, s=step(0.,p)*2.-1.; vec3 os=ro*s,ds=rd*s; p=p*s-sz; p=max(p.xyz,p.yzx); if(min(min(p.x,p.y),p.z)<0.) return tN;
    vec3 oc=os-sz,dd=ds*ds,oo=oc*oc,od=oc*ds; float r2=r*r,t=1e20,B=od.x+od.y+od.z,D=B*B-(oo.x+oo.y+oo.z-r2); if(D>0.) t=-B-sqrt(D);
    for(int i=0;i<3;i++){ int u=(i+1)%3,v=(i+2)%3; float A=dd[u]+dd[v]; B=od[u]+od[v]; D=B*B-A*(oo[u]+oo[v]-r2); if(D>0.){ float x=(-B-sqrt(D))/A; if(x>0.&&x<t&&abs(os[i]+ds[i]*x)<sz[i]) t=x; } }
    return t>1e19?-1.:t; }
  if(ty==1){ float A=dot(rd.xz,rd.xz),B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-h.x*h.x; float D=B*B-A*C; if(D<0.) return -1.; D=sqrt(D); float t=A<1e-9?-1e9:(-B-D)/A,y=ro.y+t*rd.y; if(A>=1e-9&&abs(y)<h.y) return t; t=(sign(-rd.y)*h.y-ro.y)/rd.y; vec2 w=ro.xz+t*rd.xz; return dot(w,w)<=h.x*h.x?t:-1.; }
  vec2 ab=PF(id,3).zw; float t=max(tN,0.),e=max(1e-4,2e-4*max(h.x,h.y)); for(int i=0;i<56;i++){ float d=sdf(ty,ro+rd*t,h,r,ab); if(d<e) return t; t+=d*.92; if(t>tF) return -1.; } return -1.; }

vec3 nrm(int ty,vec3 p,vec3 h,float r,vec2 ab){
  if(ty==0) return (step(0.,p)*2.-1.)*normalize(max(abs(p)-(h-r),1e-7));
  if(ty==1){ float L=length(p.xz); vec2 q=max(vec2(L-(h.x-r),abs(p.y)-(h.y-r)),0.)+1e-7; q=normalize(q); return vec3(p.x/L*q.x,sign(p.y)*q.y,p.z/L*q.x); }
  if(ty==2) return normalize(p/(h*h));
  if(ty==3) return normalize(p-vec3(0,clamp(p.y,-h.y,h.y),0));
  const vec2 k=vec2(1,-1); float e=max(4e-4,8e-4*h.x); return normalize(k.xyy*sdf(ty,p+k.xyy*e,h,r,ab)+k.yyx*sdf(ty,p+k.yyx*e,h,r,ab)+k.yxy*sdf(ty,p+k.yxy*e,h,r,ab)+k.xxx*sdf(ty,p+k.xxx*e,h,r,ab)); }

// —— 走层次盒:近的先走;any=true 时碰到就回(阴影线)——
int trace(vec3 ro,vec3 rd,inout float tm,bool any){
  int st[32],sp=0,cur=0,best=-1; vec3 iv=1./(abs(rd)+1e-12)*(step(0.,rd)*2.-1.);
  for(int g=0;g<420;g++){
    if(cur>=0){ int b=cur*4; vec4 a0=NB(b),a1=NB(b+1),b0=NB(b+2),b1=NB(b+3); vec3 u=(a0.xyz-ro)*iv,v=(a1.xyz-ro)*iv,mi=min(u,v),ma=max(u,v); float n0=max(max(mi.x,mi.y),max(mi.z,0.)),f0=min(min(ma.x,ma.y),min(ma.z,tm));
      u=(b0.xyz-ro)*iv; v=(b1.xyz-ro)*iv; mi=min(u,v); ma=max(u,v); float n1=max(max(mi.x,mi.y),max(mi.z,0.)),f1=min(min(ma.x,ma.y),min(ma.z,tm)); bool h0=n0<=f0,h1=n1<=f1; int r0=int(a0.w),r1=int(b0.w);
      if(h0&&h1){ if(n0<=n1){ cur=r0; st[sp++]=r1; } else { cur=r1; st[sp++]=r0; } } else if(h0) cur=r0; else if(h1) cur=r1; else { if(sp==0) break; cur=st[--sp]; } }
    else { int c=-cur-1,s=c>>3,n=c&7; for(int i=0;i<n;i++){ float t=hit(s+i,ro,rd,tm); if(t>1e-5&&t<tm){ tm=t; best=s+i; if(any) return best; } } if(sp==0) break; cur=st[--sp]; } }
  return best; }

struct Sf{ vec3 p,n,g,c; float me,ro,f0,coat,cro,em; };
vec4 mapAt(int i,vec2 uv,float ft){ vec4 s=uMapSz[i]; float l=log2(max(ft*s.z/s.x,1e-6))-.7; return i==0?textureLod(uMap0,uv,l):textureLod(uMap1,uv,l); }
float copperH(int i,vec2 uv,float ft){ vec4 m=mapAt(i,uv,ft); return m.r*.8+m.b*.22-m.g*.12-m.a*1.5; }
// 比一个像素还细的凹凸直接收掉,不然会一直闪白点
#define DT(f) clamp(1.6-fq*f*2.2,0.,1.)
void surface(int id,vec3 p,vec3 rd,float t,float ft,out Sf s){
  vec4 a=PF(id,0),q=PF(id,1),c=PF(id,2),e=PF(id,3); int tm=int(a.w),ty=tm&15,mi=(tm>>4)*3; vec4 qi=vec4(-q.xyz,q.w); vec3 l=qr(qi,p-a.xyz),n=nrm(ty,l,c.xyz,c.w,e.zw);
  vec4 m0=texelFetch(uMat,tc(mi),0),m1=texelFetch(uMat,tc(mi+1),0),m2=texelFetch(uMat,tc(mi+2),0);
  s.p=p; s.g=qr(q,n); s.c=m0.rgb; s.me=m0.w; s.ro=m1.x; s.f0=m1.y; s.coat=m1.z; s.cro=m1.w; s.em=0.; int k=int(m2.x); float b=m2.y,sc=m2.z; vec3 w=l*sc+e.y*97.; float fq=ft*sc;
  // 丝印 / 激光刻字:只落在顶面
  vec3 dc=vec3(0); if(e.x>.5&&k!=2&&k!=6&&n.y>.9){ vec4 R=uRect[int(e.x)-1]; vec2 uv=vec2(l.x/c.x,l.z/c.z)*.5+.5; float lod=log2(max(ft*R.z*4096./(2.*c.x),1e-6))-.7; dc=textureLod(uDec,R.xy+uv*R.zw,lod).rgb; vec2 o=vec2(.7/4096.,0); float gx=textureLod(uDec,R.xy+uv*R.zw+o.xy,lod).g-dc.g,gz=textureLod(uDec,R.xy+uv*R.zw+o.yx,lod).g-dc.g; n=normalize(n-vec3(gx,0,gz)*1.6); }
  if(k==0){ s.c=mix(s.c,vec3(.98,.70,.31),dc.r); s.me=mix(s.me,1.,dc.r); s.ro=mix(s.ro,.24,dc.r); s.coat*=1.-dc.r; s.c=mix(s.c,vec3(.74),dc.b*(1.-dc.r)*.92); }   // 素面:图集的红 = 镀金焊盘,蓝 = 白墨
  else if(k==1){ // 环氧塑封:细颗粒、磨砂;刻字处被激光打毛变浅
    n=normalize(n+vng(w*26.)*.20*b*DT(26.)+vng(w*9.)*.05*b*DT(9.)); float g=vn(w*60.); s.c*=.86+.28*vn(w*3.); s.c+=step(.985,g)*.05*DT(60.); s.ro+=.07*(vn(w*1.7)-.5); s.c=mix(s.c,vec3(.33,.325,.31),dc.r*.72); s.ro=mix(s.ro,.85,dc.r); s.c=mix(s.c,vec3(.75),dc.b*.9); s.coat*=1.-dc.r; }
  else if(k==2){ // 电路板:只有顶面走图,侧面是压在一起的玻纤布
    if(n.y>.9){ int mp=int(e.x+.5); vec4 z=uMapSz[mp]; vec2 uv=(l.xz+e.zw)/z.xy+.5; vec4 m=mapAt(mp,uv,ft); float px=max(ft,z.x/z.z*1.2); vec2 o=vec2(px/z.x,px/z.y); float h0=copperH(mp,uv,ft); vec2 gr=vec2(copperH(mp,uv+vec2(o.x,0),ft)-h0,copperH(mp,uv+vec2(0,o.y),ft)-h0)/px*.030*b;
      vec3 mask=s.c, cu=mask*vec3(1.55,1.62,1.45)+vec3(.010,.009,.004); s.c=mix(mask,cu,smoothstep(.2,.8,m.r)); float wv=vn(vec3(l.x*9.,0,l.z*2.))*.5+vn(vec3(l.x*2.,3,l.z*9.))*.5; s.c*=.93+.14*wv; vec3 on=vng(vec3(l.x,0,l.z)*1.3+e.y*31.); n=normalize(n-vec3(gr.x,0,gr.y)+vec3(on.x,0,on.z)*.012);
      float ex=smoothstep(.35,.65,m.g); s.c=mix(s.c,m2.w>.5?vec3(.80,.81,.80):vec3(.98,.70,.31),ex); s.me=mix(s.me,1.,ex); s.ro=mix(s.ro,.20+.10*vn(w*8.),ex); s.coat*=1.-ex; if(ex>.5) n=normalize(n+vng(w*18.)*.05*DT(18.));
      float ik=smoothstep(.3,.7,m.b)*(1.-ex); s.c=mix(s.c,vec3(.80,.80,.77),ik*.94); s.coat*=1.-ik*.85; s.ro=mix(s.ro,.6,ik); float ho=smoothstep(.25,.8,m.a); s.c=mix(s.c,s.c*.12,ho*(1.-ex*.4)); s.coat*=1.-.5*ho; }
    else { float ly=fract((l.y/c.y*.5+.5)*7.); s.c=mix(vec3(.33,.30,.17),vec3(.46,.42,.26),vn(vec3(l.x*7.,l.y*40.,l.z*7.))); s.c=mix(s.c,vec3(.72,.40,.22),step(.88,ly)*.8); s.ro=.6; s.coat=0.; } }
  else if(k==3){ n=normalize(n+vng(w*5.)*.10*b*DT(5.)+vng(w*22.)*.05*b*DT(22.)); s.ro+=.10*(vn(w*4.)-.4); s.c*=.92+.12*vn(w*7.); }   // 焊锡:熔过再凝,微微起皱
  else if(k==4){ float g=vn(vec3(w.x*3.,w.y*50.,w.z*140.)),g2=vn(vec3(w.x*1.2,w.y*50.,w.z*46.)); n=normalize(n+vec3(0,0,(g-.5)*.10*DT(140.)+(g2-.5)*.05*DT(46.))*b); s.ro+=.05*(g-.5)+.05*(vn(w*.5)-.5); s.c=mix(s.c,s.c*.46,dc.r); s.ro=mix(s.ro,.55,dc.r); s.c=mix(s.c,vec3(.02),dc.b*.95); s.me=mix(s.me,0.,dc.b*.9); }
  else if(k==5){ s.c*=.88+.24*vn(w*2.2); n=normalize(n+vng(w*14.)*.06*b*DT(14.)); s.ro+=.1*(vn(w*5.)-.5); s.c=mix(s.c,vec3(.85),dc.b*.9); }
  else if(k==6){ if(n.y>.9){ int mp=int(e.x+.5); vec2 uv=(l.xz+e.zw)/uMapSz[mp].xy+.5; vec4 m=mapAt(mp,uv,ft); vec3 c2=m.rgb*m.rgb; float v=1.-abs(dot(rd,s.g)); s.c=c2*mix(vec3(1),vec3(.85,1.04,1.18),v); s.me=.75; s.ro=mix(.20,.42,m.a); vec2 o=vec2(1.2/uMapSz[mp].z,0); float g0=dot(m.rgb,vec3(.33)); vec2 gr=vec2(dot(mapAt(mp,uv+o,ft).rgb,vec3(.33))-g0,dot(mapAt(mp,uv+o.yx,ft).rgb,vec3(.33))-g0); n=normalize(n-vec3(gr.x,0,gr.y)*.5*b); } }
  else if(k==7){ s.c*=.97+.06*vn(vec3(p.xz*.6,1.)); n=normalize(n+vng(vec3(p.xz*4.,0.))*.03); }
  else if(k==8){ n=normalize(n+vng(w*16.)*.10*b*DT(16.)); s.c*=.94+.12*vn(w*1.5); s.ro+=.06*(vn(w*2.)-.5); s.c=mix(s.c,vec3(.72),dc.b*.9); s.c=mix(s.c,s.c*1.9+.02,dc.r); }
  else if(k==9){ s.ro+=.05*smoothstep(.45,.9,vn(vec3(w.xz*.22,2.)))+.02*vn(w*3.); s.c=mix(s.c,vec3(.62,.63,.64),dc.r*.55); s.ro=mix(s.ro,.42,dc.r); s.c*=mix(vec3(1),vec3(.93,.98,1.06),vn(vec3(w.xz*.09,5.))); }  // 抛光硅片:像镜子,有一点点油膜和指纹
  else if(k==10){ n=normalize(n+vec3((vn(vec3(w.x*46.,1.,w.z*2.))-.5)*.10*DT(46.),0,0)*b); s.ro+=.10*(vn(w*3.)-.4); }
  else if(k==11){ n=normalize(n+vng(w*7.)*.16*b*DT(7.)+vng(w*19.)*.08*b*DT(19.)); s.ro+=.08*(vn(w*2.)-.5); s.c*=.9+.2*vn(w*1.1); }
  s.n=normalize(qr(q,n)); if(dot(s.n,rd)>-.02) s.n=normalize(s.n-rd*(dot(s.n,rd)+.04)); s.ro=clamp(s.ro,.025,1.); }

// —— 反射模型:漫反射 + GGX 高光 + 可选清漆层 ——
void onb(vec3 n,out vec3 t,out vec3 b){ float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),c=n.x*n.y*a; t=vec3(1.+s*n.x*n.x*a,s*c,-s*n.x); b=vec3(c,s+n.y*n.y*a,-n.y); }
float Dg(float nh,float a){ float d=(nh*nh*(a*a-1.)+1.); return a*a/(PI*d*d); }
float lam(float c,float a){ return sqrt(a*a+(1.-a*a)*c*c); }
vec3 Fs(vec3 f,float c){ return f+(1.-f)*pow(clamp(1.-c,0.,1.),5.); }
void lobes(Sf s,float nv,out vec3 F0,out float pc,out float ps,out float pd){ F0=mix(vec3(s.f0),s.c,s.me); float fc=s.coat*Fs(vec3(.04),nv).x; vec3 F=Fs(F0,nv); float sp=dot(F,vec3(.3333)),df=dot(s.c,vec3(.3333))*(1.-s.me)*(1.-sp); pc=fc>0.?max(fc,.12):0.; ps=max(sp,.12)*(1.-fc); pd=df*(1.-fc); float k=1./(pc+ps+pd); pc*=k; ps*=k; pd*=k; }
vec3 bsdf(Sf s,vec3 v,vec3 l,out float pdf){
  float nl=dot(s.n,l),nv=max(dot(s.n,v),1e-4); pdf=0.; if(nl<=0.) return vec3(0); vec3 h=normalize(v+l),F0; float nh=max(dot(s.n,h),0.),vh=max(dot(v,h),0.),pc,ps,pd; lobes(s,nv,F0,pc,ps,pd);
  float a=s.ro*s.ro,D=Dg(nh,a),lv=lam(nv,a),ll=lam(nl,a); vec3 F=Fs(F0,vh); vec3 f=D*F*.5/(nl*lv+nv*ll+1e-7)+s.c*(1.-s.me)*(1.-F)/PI; pdf=ps*D*.5/(nv+lv)+pd*nl/PI; 
  if(s.coat>0.){ float ac=s.cro*s.cro,Dc=Dg(nh,ac),cv=lam(nv,ac),cl=lam(nl,ac),Fc=s.coat*Fs(vec3(.04),vh).x; f=f*(1.-Fc)+Dc*Fc*.5/(nl*cv+nv*cl+1e-7); pdf+=pc*Dc*.5/(nv+cv); }
  return f*nl; }
vec3 samp(Sf s,vec3 v,vec2 x,float u){ vec3 F0,t,b; float pc,ps,pd; lobes(s,max(dot(s.n,v),1e-4),F0,pc,ps,pd); onb(s.n,t,b);
  if(u>pc+ps){ float r=sqrt(x.x),f=6.2831853*x.y; return normalize(t*r*cos(f)+b*r*sin(f)+s.n*sqrt(max(0.,1.-x.x))); }
  float r=u<pc?s.cro:s.ro,a=r*r; vec3 w=vec3(dot(v,t),dot(v,b),dot(v,s.n)),wh=normalize(vec3(a*w.xy,w.z)); float f=6.2831853*x.x,z=(1.-x.y)*(1.+wh.z)-wh.z,sn=sqrt(clamp(1.-z*z,0.,1.)); vec3 c=vec3(sn*cos(f),sn*sin(f),z)+wh,m=normalize(vec3(a*c.xy,max(c.z,1e-6))),h=t*m.x+b*m.y+s.n*m.z; return reflect(-v,h); }

// —— 环境:很暗的摄影棚,四周有几块反光板,金属才有东西可照 ——
vec3 env(vec3 d){ vec3 c=mix(uMid,uTop,smoothstep(0.,.9,d.y)); c=mix(c,uLow,smoothstep(.05,-.35,d.y)); float a=atan(d.x,d.z); float k=smoothstep(.10,.22,d.y)*smoothstep(.72,.5,d.y); float s1=smoothstep(.55,.40,abs(a-1.75)),s2=smoothstep(.38,.26,abs(a+2.35)),s3=smoothstep(.20,.12,abs(a+.45)); return c+uCard*k*(s1*vec3(1.,.98,.95)+s2*vec3(.9,.95,1.)*.8+s3*.5); }
float box1(float x,float s){ return smoothstep(1.,1.-s,abs(x)); }
vec3 lightE(int i,vec2 q){ float s=uLv[i].w; return uLe[i].rgb*box1(q.x,s)*box1(q.y,s)*(1.15-.35*dot(q,q)); }
bool lightHit(int i,vec3 ro,vec3 rd,float tm,out float t,out vec2 q,out float pdf){ vec3 u=uLu[i].xyz,v=uLv[i].xyz,n=cross(u,v); float A=length(n); n/=A; float d=dot(rd,n); if(d>-1e-5) return false; t=dot(uLc[i].xyz-ro,n)/d; if(t<1e-4||t>tm) return false; vec3 p=ro+rd*t-uLc[i].xyz; q=vec2(dot(p,u)/dot(u,u),dot(p,v)/dot(v,v)); if(max(abs(q.x),abs(q.y))>1.) return false; pdf=uLc[i].w*t*t/(-d*4.*A); return true; }

void main(){
  ivec2 px=ivec2(gl_FragCoord.xy); sd0=hs(uint(px.x)+hs(uint(px.y)*7919u+17u)); dimN=0;
  bool first=uSpp==0; vec2 j=rnd2(),lens=rnd2(); 
  // 亚像素抖动走高斯核,不走方块:方块核一累积就等于模糊 1 个像素
  vec2 gj=first?vec2(0):.42*sqrt(-2.*log(max(j.x,1e-6)))*vec2(cos(6.2831853*j.y),sin(6.2831853*j.y));
  vec2 uv=(gl_FragCoord.xy+gj)/uRes*2.-1.; vec3 d0=normalize(uFw+uRt*uv.x*uCam.x*uCam.y+uUp*uv.y*uCam.x),ro=uEye,rd=d0;
  // 薄透镜 + 移轴:焦平面可以躺在板面上(uFoc.x=1),也可以正对镜头
  if(!first&&uCam.z>0.){ float fd=uCam.w/dot(d0,uFw); if(uFoc.x>.5){ float t=(uFoc.y-uEye.y)/(abs(d0.y)<1e-4?-1e-4:d0.y); float lim=uCam.w*2.6; fd=t>0.?min(t,lim):lim; } vec3 fp=uEye+d0*fd; float N=7.,th=6.2831853*lens.y,sa=6.2831853/N,rr=sqrt(lens.x)*cos(sa*.5)/cos(mod(th,sa)-sa*.5); rr=mix(rr,sqrt(lens.x),.55); ro=uEye+(uRt*cos(th)+uUp*sin(th))*rr*uCam.z; rd=normalize(fp-ro); }
  float cone=2.*uCam.x/uRes.y, dist=0.; vec3 L=vec3(0),T=vec3(1),pro,prd,shL=vec3(0),gN=vec3(0),gA=vec3(1); float gR=1.,gM=0.,depth=1e6,pb=0.,tm=1e9; bool sh=false,alive=true; int b=0; Sf s;
  for(int it=0;it<16;it++){
    float t=tm; int id=trace(ro,rd,t,sh);
    if(sh){ if(id<0) L+=shL; if(!alive) break; sh=false; ro=pro; rd=prd; tm=1e9; continue; }
    // 灯只在反射里看得见,镜头直接看不到
    if(b>0){ bool lit=false; for(int i=0;i<uNL;i++){ float lt,pl; vec2 q; if(lightHit(i,ro,rd,t,lt,q,pl)){ float w=pb*pb/(pb*pb+pl*pl); vec3 c=T*lightE(i,q)*w; L+=b>1?min(c,vec3(3)):c; lit=true; break; } } if(lit) break; }
    if(id<0){ vec3 c=T*env(rd); L+=b>1?min(c,vec3(3)):c; if(b==0){ gN=-rd; gA=vec3(1); } break; }
    vec3 p=ro+rd*t; dist+=t; surface(id,p,rd,t,cone*dist*(b==0?1.:3.+20.*s.ro),s); float fd=0.;
    if(b==0){ gN=s.n; gA=max(mix(s.c*(1.-s.me)+vec3(s.f0),s.c,s.me),vec3(.015)); gR=s.ro; gM=s.me; depth=t; fd=smoothstep(uFade.x,uFade.y,t); L+=fd*env(rd); T*=1.-fd; if(fd>.999) break; }
    vec3 v=-rd; vec2 x=rnd2(),y=rnd2(),z=rnd2(); float eps=max(2e-4,t*2e-6)*4.; vec3 o=p+s.g*eps;
    // 直接对灯采样
    shL=vec3(0); if(uNL>0){ int i=0; for(;i<uNL-1;i++) if(z.x<uLu[i].w) break; vec2 q=y*2.-1.; vec3 lp=uLc[i].xyz+uLu[i].xyz*q.x+uLv[i].xyz*q.y,ld=lp-o; float r2=dot(ld,ld),r=sqrt(r2); ld/=r; vec3 ln=cross(uLu[i].xyz,uLv[i].xyz); float A=length(ln),cl=-dot(ld,ln/A); if(cl>0.&&dot(ld,s.g)>0.){ float pl=uLc[i].w*r2/(cl*4.*A),pf; vec3 f=bsdf(s,v,ld,pf); shL=T*f*lightE(i,q)/pl*(pl*pl/(pl*pl+pf*pf)); if(b>0) shL=min(shL,vec3(3)); if(dot(shL,vec3(1))>1e-6){ sh=true; tm=r-eps*2.; } } if(sh){ ro=o; rd=ld; } }
    // 往下弹
    vec3 nd=samp(s,v,x,z.y); float pf; vec3 f=bsdf(s,v,nd,pf); alive=pf>1e-7&&dot(nd,s.g)>0.; if(alive){ T*=f/pf; pb=pf; b++; if(b>uBounce) alive=false; else if(b>2){ float k=clamp(max(T.x,max(T.y,T.z)),.05,1.); if(rnd2().x>k) alive=false; else T/=k; } }
    pro=o; prd=nd; if(!sh){ if(!alive) break; ro=o; rd=nd; tm=1e9; }
  }
  if(any(isnan(L))||any(isinf(L))) L=vec3(0);
  float lm=dot(L,vec3(.2126,.7152,.0722))/max(dot(gA,vec3(.2126,.7152,.0722)),.01); lm=min(lm*lm,3e4);
  if(first){ oC=vec4(L,gM>.5?-depth:depth); oN=vec4(gN,gR); oA=vec4(gA,lm); }
  else { float w=1./float(uSpp+1); vec4 c=texelFetch(uPC,px,0); oC=vec4(mix(c.rgb,L,w),c.a); oN=mix(texelFetch(uPN,px,0),vec4(gN,gR),w); oA=mix(texelFetch(uPA,px,0),vec4(gA,lm),w); }
}`;

// 降噪:每个像素自己估「还有多少噪声」,噪声大的多糊、干净的不动,所以收敛以后等于没做。
// 先除掉表面颜色再糊,字和走线不会跟着糊
const DN_FS = `#version 300 es
precision highp float; uniform sampler2D uC,uN,uA,uD; uniform int uStep; uniform float uN1,uPre; uniform ivec2 uLim; out vec4 o;
float lu(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec4 get(ivec2 q){ vec4 c=texelFetch(uC,q,0); if(uPre>.5){ vec4 a=texelFetch(uA,q,0); c.rgb/=max(a.rgb,vec3(.01)); float l=lu(c.rgb),v=max(a.a-l*l,0.)/uN1; c.a=uN1<8.?max(v,(l*l+.02)*1.5/uN1):v; } return c; }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 n=texelFetch(uN,p,0),c0=get(p); float d=abs(texelFetch(uD,p,0).a),l0=lu(c0.rgb),w=1.,vb=c0.a*4.,vw=4.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) if(x!=0||y!=0){ float g=(x==0||y==0)?2.:1.; vb+=g*get(clamp(p+ivec2(x,y),ivec2(0),uLim-1)).a; vw+=g; }
  float sg=1./(3.2*sqrt(vb/vw)+1e-4),fr=1./(d*.003*float(uStep)+1e-4),pw=mix(420.,40.,max(n.w,.04)); vec3 s=c0.rgb,n0=normalize(n.xyz+1e-6); float v=c0.a,k[3]=float[3](1.,.667,.1667);
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; ivec2 q=clamp(p+ivec2(x,y)*uStep,ivec2(0),uLim-1); vec4 c=get(q),m=texelFetch(uN,q,0); float e=abs(texelFetch(uD,q,0).a); float g=k[abs(x)]*k[abs(y)]*pow(max(dot(n0,normalize(m.xyz+1e-6)),0.),pw)*exp(-abs(d-e)*fr-abs(lu(c.rgb)-l0)*sg); s+=c.rgb*g; v+=c.a*g*g; w+=g; }
  o=vec4(s/w,v/(w*w)); }`;

// 数据流照到东西上:把流动的光块当成小灯,用已经算好的法线和颜色给它旁边的铜和板子补光
const FL_FS = `#version 300 es
precision highp float; uniform sampler2D uD,uN,uA; uniform vec3 uEye,uRt,uUp,uFw; uniform vec2 uRes; uniform vec4 uCam; uniform vec4 uP[24],uI[24]; uniform int uNP; out vec4 o;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec2 uv=gl_FragCoord.xy/uRes*2.-1.; vec3 d=normalize(uFw+uRt*uv.x*uCam.x*uCam.y+uUp*uv.y*uCam.x); float z=texelFetch(uD,p,0).a,mt=z<0.?1.:0.; z=abs(z); if(z>1e5||uNP==0){ o=vec4(0); return; } vec3 x=uEye+d*z; vec4 nn=texelFetch(uN,p,0),aa=texelFetch(uA,p,0); vec3 n=normalize(nn.xyz+1e-6),c=vec3(0); float a=max(nn.w*nn.w,.02);
  for(int i=0;i<uNP;i++){ vec3 l=uP[i].xyz-x; float R=uP[i].w,r2=dot(l,l); l/=sqrt(r2); float nl=max(dot(n,l)*.85+.15,0.),fa=1./(r2+R*R); vec3 h=normalize(l-d); float nh=max(dot(n,h),0.),ar=min(1.,a+R*.35/sqrt(r2+1e-3)),q=nh*nh*(ar*ar-1.)+1.,D=ar*ar/(3.14159*q*q)*(a*a)/(ar*ar); vec3 f=mix(vec3(.04),aa.rgb,mt); c+=uI[i].rgb*fa*nl*(aa.rgb*(1.-mt)*.318+f*D*.25*(a/ar)*4.+f*.06); }
  o=vec4(c,1.); }`;
const GLOW_VS = `#version 300 es
precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec4 aS; layout(location=2) in vec4 aC; uniform mat4 uVP; uniform vec3 uEye,uRt,uUp; out vec3 vC,vW; out vec2 vQ; flat out float vK; flat out vec4 vA;
const vec3 F[6]=vec3[6](vec3(0,1,0),vec3(0,-1,0),vec3(1,0,0),vec3(-1,0,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ int f=gl_VertexID/6,k=gl_VertexID%6; vec2 q=vec2((k==1||k==2||k==4)?1.:-1.,(k==2||k==4||k==5)?1.:-1.); vQ=q; vK=aS.w; vC=aC.rgb; vA=vec4(aP.xyz,aS.x); vec3 w;
  if(aS.w>1.5){ if(f>0){ gl_Position=vec4(2,2,2,1); return; } vec3 r=normalize(vec3(uRt.x,0,uRt.z)),t=vec3(r.z,0,-r.x); if(dot(t,uEye-aP.xyz)<0.) t=-t; w=aP.xyz+r*q.x*aS.x*.6+vec3(0,q.y*(aS.y*.5+aS.x*.5),0)+t*aS.x*.56; vQ.y=q.y*(aS.y*.5+aS.x*.5)/(aS.y*.5); vC*=1.; }
  else if(aS.w>.5){ if(f>0){ gl_Position=vec4(2,2,2,1); return; } w=aP.xyz+(uRt*q.x+uUp*q.y)*aS.x*1.4; }
  else { vec3 n=F[f],t=abs(n.y)>.5?vec3(1,0,0):vec3(0,1,0),b=cross(n,t),l=(n+t*q.x+b*q.y)*aS.xyz*.5; float c=cos(aP.w),s=sin(aP.w); w=aP.xyz+vec3(l.x*c-l.z*s,l.y,l.x*s+l.z*c); vec3 nw=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c); if(dot(nw,w-uEye)>0.){ gl_Position=vec4(2,2,2,1); return; } vC*=.72+.28*max(nw.y,0.); }
  vW=w; gl_Position=uVP*vec4(w,1.); }`;
const GLOW_FS = `#version 300 es
precision highp float; in vec3 vC,vW; in vec2 vQ; flat in float vK; flat in vec4 vA; uniform sampler2D uD,uN; uniform vec3 uEye; uniform vec2 uRes; uniform float uEps; out vec4 o;
void main(){ float z=abs(texelFetch(uD,ivec2(gl_FragCoord.xy),0).a),d=length(vW-uEye); if(d>z+uEps) discard; float k=1.; if(vK>1.5){ // 不是贴一张片,是让那根圆柱自己的表面发光:取这个像素真正落在哪儿,看它在不在液面以下
    vec3 e=normalize(vW-uEye),p=uEye+e*z; if(abs(length(p.xz-vA.xz)-vA.w*.5)>vA.w*.09) discard; float top=vA.y+(vW.y-vA.y)/vQ.y,y=top-p.y; if(y<0.) discard; float f=max(dot(normalize(texelFetch(uN,ivec2(gl_FragCoord.xy),0).xyz),-e),0.); k=.10+.95*f*f*f+1.6*exp(-y*y*90.)*(.3+f); } else if(vK>.5){ float r=dot(vQ,vQ); k=exp(-r*4.5)*1.1+smoothstep(.34,.2,r)*.9; if(r>1.) discard; } o=vec4(vC*k,1.); }`;
const DOWN_FS = `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uPx,uS; uniform float uTh; out vec4 o; vec3 g(vec2 q){ return min(texture(uT,q*uS).rgb,vec3(40)); }
void main(){ vec2 q=gl_FragCoord.xy*uPx; vec2 e=uPx*.5; vec3 c=(g(q+e)+g(q-e)+g(q+vec2(e.x,-e.y))+g(q+vec2(-e.x,e.y)))*.25; o=vec4(uTh>0.?c*smoothstep(uTh,uTh*3.,max(c.r,max(c.g,c.b))):c,1.); }`;
const UP_FS = `#version 300 es
precision highp float; uniform sampler2D uT,uB; uniform vec2 uPx,uS; uniform float uK; out vec4 o; void main(){ vec2 q=gl_FragCoord.xy*uPx,e=uPx*1.5; vec3 c=vec3(0); float w=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float k=float((2-abs(x))*(2-abs(y))); c+=k*texture(uT,q+e*vec2(x,y)).rgb; w+=k; } o=vec4(texture(uB,q).rgb+c/w*uK,1.); }`;
// 出片:AgX 色调(高光往白里收,不会糊成一片死白或变色)+ 一点锐化 + 暗角 + 抖动去色带
const OUT_FS = `#version 300 es
precision highp float; uniform sampler2D uC,uA,uR,uB,uF; uniform vec2 uRes,uOut; uniform float uMix,uEx,uBl,uSh,uFl,uLit; out vec4 o;
vec3 agx(vec3 v){ const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  v=M*v; v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.); vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232; float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.22)); l=dot(v,vec3(.2126,.7152,.0722)); v=l+(v-l)*1.24; return I*v; }
vec3 get(ivec2 p){ ivec2 m=ivec2(uRes)-1; p=clamp(p,ivec2(0),m); vec3 r=texelFetch(uR,p,0).rgb; if(uMix>0.) r=mix(r,texelFetch(uC,p,0).rgb*max(texelFetch(uA,p,0).rgb,vec3(.01)),uMix); return r; }
vec3 bil(vec2 q){ q-=.5; ivec2 i=ivec2(floor(q)); vec2 f=q-vec2(i); return mix(mix(get(i),get(i+ivec2(1,0)),f.x),mix(get(i+ivec2(0,1)),get(i+ivec2(1,1)),f.x),f.y); }
void main(){ vec2 q=gl_FragCoord.xy/uOut,p=q*uRes; bool one=distance(uRes,uOut)<1.; ivec2 i=ivec2(p); vec3 c=one?get(i):bil(p); if(uSh>0.&&one){ vec3 b=(get(i+ivec2(1,0))+get(i-ivec2(1,0))+get(i+ivec2(0,1))+get(i-ivec2(0,1)))*.25; vec3 e=c-b; c=max(c+e*uSh/(1.+4.*abs(e)),0.); }
  c*=uLit; if(uFl>.5) c+=texture(uF,p/vec2(textureSize(uF,0))).rgb; c=c*(1.-uBl)+texture(uB,q).rgb*uBl; vec2 w=(q-.5)*vec2(uOut.x/uOut.y,1.); c*=uEx*mix(1.,.62,smoothstep(.15,1.15,dot(w,w))); c=agx(c); float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); o=vec4(clamp(c,0.,1.)+(n-.5)/255.,1.); }`;

// ───────────────────────── 4 · 相机、累积、出片 ─────────────────────────
const cam = { tgt: [0, 0, 0], az: 0, el: .6, dist: 100, fov: 28, ap: 0, ex: 1, lit: 1, focus: 'plane', fy: 0 };   // lit:只压暗场景、不压数据流,数据走起来时用
const QUAL = { maxSPP: 600, bounce: 5, maxPix: 2.6e6, moveScale: .5, bloom: .035, sharp: .35 };
const PR = {}; let W = 0, H = 0, rw = 0, rh = 0, acc = null, prevAcc = null, dn = null, flowBuf = null, blooms = [], spp = 0, band = 0, bands = 1, moving = 0, dirty = true, active = null, lastMs = 0, whiteTex = null;
function reset() { spp = 0; band = 0; denTex = null; dirty = true; moving = performance.now(); }
function camEye() { const c = Math.cos(cam.el), s = Math.sin(cam.el); return [cam.tgt[0] + cam.dist * c * Math.sin(cam.az), cam.tgt[1] + cam.dist * s, cam.tgt[2] + cam.dist * c * Math.cos(cam.az)]; }
function basis() { const e = camEye(), f = V3.norm(V3.sub(cam.tgt, e)), r = V3.norm(V3.cross(f, [0, 1, 0])), u = V3.cross(r, f); return { e, f, r, u, th: Math.tan(cam.fov * Math.PI / 360), as: W / Math.max(1, H) }; }
// 标签和数据流用的投影矩阵,和追光线用的是同一台相机
function viewProj() { const { e, f, r, u, th, as } = basis(), n = cam.dist * .02, F = cam.dist * 60, a = 1 / (th * as), b = 1 / th, c = (F + n) / (n - F), d = 2 * F * n / (n - F), t = [-V3.dot(r, e), -V3.dot(u, e), V3.dot(f, e)]; return new Float32Array([a * r[0], b * u[0], -c * f[0], f[0], a * r[1], b * u[1], -c * f[1], f[1], a * r[2], b * u[2], -c * f[2], f[2], a * t[0], b * t[1], c * t[2] + d, -t[2]]); }
function resize() {
  const cw = cv.clientWidth || innerWidth, ch = cv.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2); let k = dpr; if (cw * ch * k * k > QUAL.maxPix) k = Math.sqrt(QUAL.maxPix / (cw * ch)); const w = Math.max(64, Math.round(cw * k)), h = Math.max(64, Math.round(ch * k)); if (w === W && h === H) return;
  W = w; H = h; cv.width = W; cv.height = H; [acc, prevAcc, flowBuf, ...(dn || []), ...blooms].forEach(freeFbo); acc = fbo(W, H, ['32F', '16F', '16F']); prevAcc = fbo(W, H, ['32F', '16F', '16F']); dn = [fbo(W, H, ['16F']), fbo(W, H, ['16F'])]; flowBuf = fbo(W, H, ['16F']);
  blooms = []; let bw = W >> 1, bh = H >> 1; for (let i = 0; i < 6 && bh > 8; i++) { blooms.push(fbo(bw, bh, ['16F'])); blooms.push(fbo(bw, bh, ['16F'])); bw >>= 1; bh >>= 1; } reset(); }
function camUniforms(o, b) { gl.uniform3fv(o.u.uEye, b.e); gl.uniform3fv(o.u.uRt, b.r); gl.uniform3fv(o.u.uUp, b.u); if (o.u.uFw) gl.uniform3fv(o.u.uFw, b.f); if (o.u.uRes) gl.uniform2f(o.u.uRes, rw, rh); if (o.u.uCam) gl.uniform4f(o.u.uCam, b.th, b.as, cam.ap, cam.dist); }
// 一次采样。慢的显卡分成几条横带画,一帧画一条,页面不会卡住
function sample() {
  const S = active, o = PR.pt, b = basis(), g = S.gpu; gl.useProgram(o.p); gl.bindFramebuffer(gl.FRAMEBUFFER, acc.fb); gl.viewport(0, 0, rw, rh);
  bindTex(o, [['uBvh', g.bvh], ['uPrm', g.prim], ['uMat', g.mat], ['uPC', prevAcc.tex[0]], ['uPN', prevAcc.tex[1]], ['uPA', prevAcc.tex[2]], ['uMap0', S.maps[0]?.tex || whiteTex], ['uMap1', S.maps[1]?.tex || whiteTex], ['uDec', S.decals?.tex || whiteTex]]);
  camUniforms(o, b); gl.uniform4f(o.u.uFoc, cam.focus === 'plane' ? 1 : 0, cam.fy, 0, 0); gl.uniform4fv(o.u.uMapSz, [0, 1].flatMap(i => S.maps[i]?.size || [1, 1, 1, 1])); if (S.decals) gl.uniform4fv(o.u.uRect, S.decals.rects);
  gl.uniform4fv(o.u.uLc, S.L.c); gl.uniform4fv(o.u.uLu, S.L.u); gl.uniform4fv(o.u.uLv, S.L.v); gl.uniform4fv(o.u.uLe, S.L.e); gl.uniform1i(o.u.uNL, S.L.n);
  gl.uniform3fv(o.u.uTop, S.env.top); gl.uniform3fv(o.u.uMid, S.env.mid); gl.uniform3fv(o.u.uLow, S.env.low); gl.uniform1f(o.u.uCard, S.env.card); gl.uniform2fv(o.u.uFade, S.fade); gl.uniform1i(o.u.uSpp, spp); gl.uniform1i(o.u.uBounce, performance.now() - moving < 120 && !QUAL.still ? 2 : QUAL.bounce);
  if (bands > 1) { gl.enable(gl.SCISSOR_TEST); const y0 = Math.floor(rh * band / bands), y1 = Math.floor(rh * (band + 1) / bands); gl.scissor(0, y0, rw, y1 - y0); } tri(); gl.disable(gl.SCISSOR_TEST);
  if (++band >= bands) { band = 0; spp++; const t = acc; acc = prevAcc; prevAcc = t; return true; } return false; }   // prevAcc 永远是最新的一张
let denTex = null, denAt = -1;
function denoise() {
  // 样本多了以后隔几次才重算;收敛以后就用现成的,只重画数据流
  if (denTex && denAt === spp || (denTex && spp > denAt && spp > 48 && spp % 4 && spp < QUAL.maxSPP)) return denTex; denAt = spp;
  const o = PR.dn, A = prevAcc, n = spp < 200 ? 5 : 4; gl.useProgram(o.p); let src = A.tex[0];
  for (let i = 0; i < n; i++) { const d = dn[i & 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, d.fb); gl.viewport(0, 0, rw, rh); bindTex(o, [['uC', src], ['uN', A.tex[1]], ['uA', A.tex[2]], ['uD', A.tex[0]]]); gl.uniform1i(o.u.uStep, 1 << i); gl.uniform1f(o.u.uN1, spp); gl.uniform1f(o.u.uPre, i ? 0 : 1); gl.uniform2i(o.u.uLim, rw, rh); tri(); src = d.tex[0]; } return denTex = src; }
function composite() {
  const A = prevAcc, mix = QUAL.noDenoise ? 0 : 1, den = mix > 0 ? denoise() : A.tex[0], fl = typeof FLOW !== 'undefined' && FLOW.on, src = mix > .5 ? den : A.tex[0];
  // 光晕:逐级缩小再逐级放大,镜头里的一点点漫射光
  let t = bloomSrc(den, mix, fl); gl.useProgram(PR.down.p); blooms.forEach((b, i) => { if (i & 1) return; gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, b.w, b.h); bindTex(PR.down, [['uT', t]]); gl.uniform2f(PR.down.u.uPx, 1 / b.w, 1 / b.h); gl.uniform2f(PR.down.u.uS, 1, 1); gl.uniform1f(PR.down.u.uTh, 0); tri(); t = b.tex[0]; });
  gl.useProgram(PR.up.p); for (let i = blooms.length - 4; i >= 0; i -= 2) { const b = blooms[i + 1], lo = i + 2 >= blooms.length - 2 ? blooms[i + 2] : blooms[i + 3]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.viewport(0, 0, b.w, b.h); bindTex(PR.up, [['uT', lo.tex[0]], ['uB', blooms[i].tex[0]]]); gl.uniform2f(PR.up.u.uPx, 1 / b.w, 1 / b.h); gl.uniform1f(PR.up.u.uK, .85); tri(); }
  const o = PR.out; gl.useProgram(o.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); bindTex(o, [['uC', den], ['uA', A.tex[2]], ['uR', A.tex[0]], ['uB', blooms[1].tex[0]], ['uF', flowBuf.tex[0]]]); gl.uniform2f(o.u.uRes, rw, rh); gl.uniform2f(o.u.uOut, W, H); gl.uniform1f(o.u.uMix, mix); gl.uniform1f(o.u.uEx, cam.ex); gl.uniform1f(o.u.uLit, cam.lit); gl.uniform1f(o.u.uBl, QUAL.bloom); gl.uniform1f(o.u.uSh, QUAL.sharp); gl.uniform1f(o.u.uFl, fl ? 1 : 0); tri(); CHK('composite'); }
// 给光晕用的源图:把累积结果(可能只占左下一块)和数据流合成到第二张降噪缓冲里
function bloomSrc(den, mix, fl) { const d = blooms[0], o = PR.pre; if (!preBuf || preBuf.w !== d.w || preBuf.h !== d.h) { freeFbo(preBuf); preBuf = fbo(d.w, d.h, ['16F']); } const buf = preBuf; gl.bindFramebuffer(gl.FRAMEBUFFER, buf.fb); gl.viewport(0, 0, buf.w, buf.h); gl.useProgram(o.p); bindTex(o, [['uC', den], ['uA', prevAcc.tex[2]], ['uR', prevAcc.tex[0]], ['uF', flowBuf.tex[0]]]); gl.uniform2f(o.u.uRes, rw, rh); gl.uniform2f(o.u.uOut, buf.w, buf.h); gl.uniform1f(o.u.uLit, cam.lit); gl.uniform1f(o.u.uMix, mix); gl.uniform1f(o.u.uFl, fl ? 1 : 0); tri(); return buf.tex[0]; }
let preBuf = null;
const PRE_FS = `#version 300 es
precision highp float; uniform sampler2D uC,uA,uR,uF; uniform vec2 uRes,uOut; uniform float uMix,uFl,uLit; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy/uOut*uRes); vec3 c=texelFetch(uR,p,0).rgb; if(uMix>0.) c=mix(c,texelFetch(uC,p,0).rgb*max(texelFetch(uA,p,0).rgb,vec3(.01)),uMix); c*=uLit; if(uFl>.5) c+=texelFetch(uF,p,0).rgb; o=vec4(min(c,vec3(60)),1.); }`;

// 数据流:一堆发光小块画进自己的缓冲(深度用追光线算出来的那张比),再把它们当灯照亮周围
let glowVB = null, glowVAO = null;
function renderFlow() {
  const L = FLOW.list, n = Math.min(L.length, 6000), a = new Float32Array(n * 12); for (let i = 0; i < n; i++) { const e = L[i], c = e.c, m = e.me ?? 1; a.set([e.p[0], e.p[1], e.p[2], e.yaw || 0, e.s[0], e.s[1], e.s[2], e.orb || 0, c[0] * m, c[1] * m, c[2] * m, 1], i * 12); }
  const b = basis(); gl.bindFramebuffer(gl.FRAMEBUFFER, flowBuf.fb); gl.viewport(0, 0, rw, rh);
  // 相邻的光块并成最多 24 盏灯
  const cell = cam.dist * .035, g = new Map(); for (let i = 0; i < n; i++) { const e = L[i], m = (e.me ?? 1), ar = e.orb === 2 ? e.s[0] * e.s[1] : e.orb ? 3 * e.s[0] * e.s[0] : e.s[0] * e.s[2]; if (m < .3) continue; const k = Math.round(e.p[0] / cell) + ',' + Math.round(e.p[1] / cell) + ',' + Math.round(e.p[2] / cell), w = m * ar, q = g.get(k) || [0, 0, 0, 0, 0, 0, 0, 0]; q[0] += e.p[0] * w; q[1] += e.p[1] * w; q[2] += e.p[2] * w; q[3] += w; q[4] += e.c[0] * w; q[5] += e.c[1] * w; q[6] += e.c[2] * w; q[7] += ar; g.set(k, q); }
  const top = [...g.values()].sort((x, y) => y[3] - x[3]).slice(0, 24), P = new Float32Array(96), I = new Float32Array(96); top.forEach((q, i) => { P.set([q[0] / q[3], q[1] / q[3] + cell * .12, q[2] / q[3], Math.sqrt(q[7]) * .5 + cell * .08], i * 4); I.set([q[4], q[5], q[6], 0].map(x => x * (FLOW.light ?? 1)), i * 4); });
  const f = PR.fl; gl.useProgram(f.p); bindTex(f, [['uD', prevAcc.tex[0]], ['uN', prevAcc.tex[1]], ['uA', prevAcc.tex[2]]]); camUniforms(f, b); gl.uniform4fv(f.u.uP, P); gl.uniform4fv(f.u.uI, I); gl.uniform1i(f.u.uNP, top.length); tri();
  if (n) { if (!glowVB) { glowVB = gl.createBuffer(); glowVAO = gl.createVertexArray(); gl.bindVertexArray(glowVAO); gl.bindBuffer(gl.ARRAY_BUFFER, glowVB); [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }); }
    gl.bindVertexArray(glowVAO); gl.bindBuffer(gl.ARRAY_BUFFER, glowVB); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); const o = PR.glow; gl.useProgram(o.p); bindTex(o, [['uD', prevAcc.tex[0]], ['uN', prevAcc.tex[1]]]); camUniforms(o, b); gl.uniformMatrix4fv(o.u.uVP, false, viewProj()); gl.uniform1f(o.u.uEps, cam.dist * .0025); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n); gl.disable(gl.BLEND); } CHK('flow'); }

// ───────────────────────── 5 · 启动和主循环 ─────────────────────────
const SCENES = {}, BUILT = {};
function useScene(name) { if (!BUILT[name]) { const s = SCENES[name](); s.bake(); BUILT[name] = s; CHK('scene.' + name); } if (active !== BUILT[name]) { active = BUILT[name]; reset(); } return active; }
const settled = () => performance.now() - moving > 140;
// 每帧:动的时候半分辨率 + 降噪,停下后全分辨率一层层累积
let tPrev = 0, slow = 0; function frame(now, flow) {
  const dt = now - tPrev; tPrev = now; const mv = !settled() && !QUAL.still, k = mv ? QUAL.moveScale : 1, w = Math.max(32, Math.round(W * k)), h = Math.max(32, Math.round(H * k)); if (w !== rw || h !== rh) { rw = w; rh = h; spp = 0; band = 0; denTex = null; }
  if (spp > 1 && spp < QUAL.maxSPP && dt < 400) { slow = slow * .8 + dt * .2; if (slow > 60 && bands < 12 && band === 0) { bands++; slow = 30; if (bands > 3 && QUAL.maxPix > 1e6) { QUAL.maxPix = Math.max(9e5, QUAL.maxPix * .6); W = 0; resize(); } } else if (slow < 20 && bands > 1 && band === 0) { bands--; slow = 30; } } if (mv) bands = 1;
  let drew = false; if (spp < QUAL.maxSPP) { const t = performance.now(); if (sample()) drew = true; lastMs = lastMs * .9 + dt * .1; }
  if (flow && spp > 0) { flow(); renderFlow(); FLOW.on = 1; } else if (typeof FLOW !== 'undefined') FLOW.on = 0;
  if (spp > 0 && (drew || dirty || (flow && FLOW.on))) { composite(); dirty = false; } }
async function bootEngine(progress) {
  if (!gl) fatal('这个浏览器没有 WebGL2'); if (!gl.getExtension('EXT_color_buffer_float')) fatal('显卡不支持浮点画布(EXT_color_buffer_float)'); gl.getExtension('OES_texture_float_linear'); CAPS.par = gl.getExtension('KHR_parallel_shader_compile'); VAO0 = gl.createVertexArray();
  whiteTex = tex2D(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]), gl.LINEAR);
  Object.assign(PR, { pt: program(FS_VS, PT_FS, '追光线'), dn: program(FS_VS, DN_FS, '降噪'), fl: program(FS_VS, FL_FS, '数据流照明'), glow: program(GLOW_VS, GLOW_FS, '数据流'), down: program(FS_VS, DOWN_FS, '缩小'), up: program(FS_VS, UP_FS, '放大'), pre: program(FS_VS, PRE_FS, '合成'), out: program(FS_VS, OUT_FS, '出片') });
  for (const k of Object.keys(PR)) { while (!ready(PR[k])) { progress?.(k); await new Promise(r => setTimeout(r, 30)); } finish(PR[k]); } CHK('boot'); resize(); }
