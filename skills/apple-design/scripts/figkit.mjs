// figkit.mjs — apple 风格图例的画图工具包:一张图 = 一个 draw(f) 函数,输出一个独立的 SVG。
//
// 可以用,不强制。手写 SVG、别的工具都行;用它省下的是这几件每次都要重做的事:
//   · 字宽按 SF Pro 实测表估算(tw / wrap),卡片、药丸按字宽自己定大小
//   · 正交连线自动圆角、箭头按颜色配好、id 自动带图名前缀(多张图放进一页不会串)
//   · 尺寸线、引线、坐标轴、表格、五档圆点、终端卡这些工程图常用件
//
//   import { Fig } from './figkit.mjs';
//   const f = new Fig('my-figure', 1120, 520, 'aria label in one sentence');
//   f.title('One sentence that says the point', 'what the reader is looking at');
//   f.card(24, 100, 220, 72, { title: 'Sensor', sub: 'I2C · 400 kHz', icon: 'chip' });
//   f.arrow([[244, 136], [340, 136]], { tone: 'blue' });
//   writeFileSync('my-figure.svg', f.toString());
//
// 示例全在 ../figures/*.mjs。查缺陷用 check_figures.mjs。
//
// ── 颜色 ────────────────────────────────────────────────────────────────
// 两套主题共用一份图源码:apple(默认)和 anthropic。源码里只写 C.xxx,不写色值,换主题时整张图跟着换。
//
//   强调   blue / tint     这张图要讲的那一件事。apple 是蓝,anthropic 是橙(名字都叫 blue,别被名字骗了)。
//   分类   teal sage sand clay rose plum mist   低饱和,用来分「不同的东西」;或者画本来就有颜色的东西。
//          每个三档:C.teal 色块和线 · C.tealT 浅底 · C.tealD 能当字色、也能垫白字
//   材料   shell glass lcd metal pcb copper gold silicon rubber wood skin leaf   画实物用
//   灰阶   结构、连线、次要字
// 分类色不许拿来喊「看这里」:喊的那一声只能是 blue。
const PAL = {
  apple: {
    page: '#ffffff', white: '#ffffff', zone: '#f5f5f7', zone2: '#e8e8ed',   // 画布 · 卡面 · 分组 · 再深一档(上面只放 ink 字)
    line: '#d2d2d7', rail: '#aeaeb2', edge: '#d2d2d7',                                        // 细分隔线 · 结构线
    mut: '#6e6e73', ink: '#1d1d1f',                                          // 次要字 · 正文字
    blue: '#0066cc', tint: '#eaf3fe', blueD: '#0066cc', badge: '#0066cc',    // 强调 · 它的浅底 · 当字色 · 编号圆
    dark: '#1d1d1f', darkbar: '#424246', darktext: '#f5f5f7', darkmut: '#98989d', // 深色屏、终端卡
    ok: '#1f7a37', warn: '#b25000', bad: '#d70015',                          // 状态色,真有状态要说才用
    teal: '#6fa8a6', tealT: '#e4f0ef', tealD: '#33696a',
    sage: '#93ab84', sageT: '#ebf1e6', sageD: '#4f6b41',
    sand: '#d6b77c', sandT: '#f8f0de', sandD: '#7d5f22',
    clay: '#d2977a', clayT: '#f9ece4', clayD: '#8f4d2d',
    rose: '#cd95a0', roseT: '#f8eaed', roseD: '#8f4557',
    plum: '#a196c2', plumT: '#eeebf6', plumD: '#5d4f8c',
    mist: '#9bb1ca', mistT: '#eaf0f6', mistD: '#46607f',
    shell: '#eceae6', glass: '#d6e4ea', lcd: '#303947', metal: '#c8cbd0', pcb: '#64907a', copper: '#c98f63', gold: '#d9bb70',
    silicon: '#454b57', rubber: '#55555a', wood: '#dcc6a8', skin: '#e6c4a8', leaf: '#93ab84',
  },
  relief: {
    page: '#ebe5da', white: '#ebe5da', zone: '#e6dfd2', zone2: '#dcd4c4',
    line: '#cfc6b4', rail: '#a99f8c', edge: '#ebe5da',
    mut: '#5c5548', ink: '#27231d',
    blue: '#cf784c', tint: '#efd9cb', blueD: '#8d431f', badge: '#a2502a',
    dark: '#34302a', darkbar: '#4e483f', darktext: '#f1ebdf', darkmut: '#aaa08d',
    ok: '#4f6340', warn: '#7d551a', bad: '#93402f',
    teal: '#8fb0a8', tealT: '#dbe3da', tealD: '#335f58',
    sage: '#a3b18c', sageT: '#dfe3d0', sageD: '#4d5e36',
    sand: '#d3b57d', sandT: '#eadfc6', sandD: '#745219',
    clay: '#c49a80', clayT: '#e8d8c9', clayD: '#77472d',
    rose: '#c9a19b', roseT: '#ead9d3', roseD: '#7f434a',
    plum: '#ab9dba', plumT: '#e1dadf', plumD: '#5b4a70',
    mist: '#93aec6', mistT: '#dadfe0', mistD: '#3a5c7c',
    shell: '#e4dccd', glass: '#d3dcda', lcd: '#3b403e', metal: '#c5bfb2', pcb: '#7f9a75', copper: '#c39066', gold: '#d2b36d',
    silicon: '#57534a', rubber: '#5a554b', wood: '#d6c09d', skin: '#dfbd9f', leaf: '#a3b18c',
  },
  anthropic: {
    page: '#faf9f5', white: '#ffffff', zone: '#f0ede3', zone2: '#e5e1d3',
    line: '#d9d5c7', rail: '#b0aea5', edge: '#e0dccf',
    mut: '#5e5d55', ink: '#141413',
    blue: '#d97757', tint: '#f9e8e0', blueD: '#a8502f', badge: '#b85c3d',
    dark: '#1c1b18', darkbar: '#403d36', darktext: '#ece9df', darkmut: '#a19e92',
    ok: '#56683f', warn: '#85591a', bad: '#a14238',
    teal: '#7aa7a0', tealT: '#e2ebe6', tealD: '#37655e',
    sage: '#8a9d70', sageT: '#e6eadc', sageD: '#54653c',                      // 橄榄绿 #788c5d 提亮一点,大块不闷
    sand: '#cfa055', sandT: '#f3e7d0', sandD: '#7f571b',                      // 金 #c9913f 同理
    clay: '#c18b6c', clayT: '#f2e3d8', clayD: '#7f4a2f',
    rose: '#c4938f', roseT: '#f3e4e0', roseD: '#86454a',
    plum: '#a292b3', plumT: '#eae4ec', plumD: '#614e75',
    mist: '#6a9bcc', mistT: '#e2ecf5', mistD: '#39648f',                      // anthropic 蓝原值
    shell: '#ebe6da', glass: '#d3dfe2', lcd: '#343940', metal: '#c9c6bc', pcb: '#6f8a63', copper: '#c28a5c', gold: '#d3b061',
    silicon: '#4a4a48', rubber: '#57554e', wood: '#d8c1a0', skin: '#e3bfa1', leaf: '#8a9d70',
  },
};
/** 分类色按这个顺序发:相邻两个色相拉得开。cat(i) 返回颜色名,配 C[name]、C[name + 'T']、C[name + 'D'] 用。 */
const ORDER = { apple: ['teal', 'sand', 'plum', 'sage', 'clay', 'mist', 'rose'], anthropic: ['mist', 'sage', 'sand', 'plum', 'teal', 'rose', 'clay'], relief: ['teal', 'sand', 'plum', 'sage', 'mist', 'rose', 'clay'] };
const RAMP = {
  heat: ['#5f7fa8', '#8fb0bf', '#dfe0cc', '#e6c48a', '#d99464', '#b5553f'],   // 冷 → 热
  sky: ['#262d47', '#4a4f78', '#c99a94', '#f0cfae', '#cfe1ec', '#b4d2e6', '#cfe1ec', '#f0cfae', '#c08a8c', '#4a4f78', '#262d47'], // 0 点 → 24 点
  depth: ['#e9eef2', '#b9cbd6', '#7f9fb3', '#4c7189', '#2b4a5f'],            // 浅 → 深,单色相
};
export const C = { ...PAL.apple };
export const TH = { name: 'apple' };
const LOOK = {
  apple: { rk: 1, card: null, titleFont: '', titleSize: 21, shadow: [4, 8, 0.08], shadowS: [2, 4, 0.1] },
  anthropic: { rk: 0.72, card: '#e0dccf', titleFont: `Lora, 'Source Serif 4', 'Iowan Old Style', Charter, Georgia, 'Songti SC', serif`, titleSize: 22.5, shadow: [1, 3, 0.05], shadowS: [1, 2, 0.06] },
  // 浮雕:底色和页面同色,深浅全靠一对方向相反的影子。凸起 = 有这个东西,凹下去 = 空着、够不到、一道槽
  relief: { rk: 1, card: null, titleFont: '', titleSize: 21, shadow: [4, 8, 0.08], shadowS: [2, 4, 0.1], relief: true },
};
Object.assign(TH, LOOK.apple);
/** 换主题。要在读图源码之前调:有的源码在加载时就把 C.xxx 取走了。 */
export function useTheme(name) {
  if (!PAL[name]) throw new Error(`没有这个主题:${name}(有:${Object.keys(PAL).join(' ')})`);
  Object.assign(C, PAL[name]); TH.relief = false; Object.assign(TH, { name }, LOOK[name]); if (TASTE.colour !== 1) tint(); return C;
}
/** 按人的口味调的五个量,默认值就是图例库的样子。来自 design-taste:
 *    node skills/design-taste/scripts/taste.mjs --style=apple suggest
 *  colour 分类色浓淡 · labelSize 图里最小的字 · lineWeight 线粗 · round 圆角 · depth 影子。
 *  要在读图源码之前调。强调色、灰阶、字色不跟着变。 */
export const TASTE = { colour: 1, labelSize: 12.5, lineWeight: 1, round: 1, depth: 1 };
export function setTaste(t = {}) { for (const k of Object.keys(TASTE)) if (typeof t[k] === 'number') TASTE[k] = t[k]; return useTheme(TH.name); }
const HUES = ['teal', 'sage', 'sand', 'clay', 'rose', 'plum', 'mist'], STUFF = ['shell', 'glass', 'pcb', 'copper', 'gold', 'wood', 'leaf'];
/** 颜色离自己的灰有多远,就按 colour 拉近或推远;明暗不动。 */
function tint() { for (const k of [...HUES.flatMap(h => [h, h + 'T']), ...STUFF]) { const a = hex(C[k]), g = 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]; C[k] = toHex(a.map(v => g + (v - g) * TASTE.colour)); } }
export const cat = i => ORDER[TH.name][((i % 7) + 7) % 7];
const ALIAS = { gray: 'rail' };
const TONE = new Proxy({}, { get: (_, k) => typeof k === 'string' ? C[ALIAS[k] || k] : undefined });

// ── 算颜色 ──
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mixHex = (a, b, t) => { const p = hex(a), q = hex(b); return toHex(p.map((v, i) => v + (q[i] - v) * t)); };
const lum = c => { const [r, g, b] = hex(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** 这个底色上该用白字还是墨字。 */
export const inkOn = bg => contrast(C.white, bg) >= 4.5 ? C.white : C.ink;

// ── 字宽 ────────────────────────────────────────────────────────────────
// 每个字的前进宽度(千分之一 em),2026-12-25 用 Chromium 在 macOS 上按 13.5px 实测。
const CH = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~·–—→←↑↓×÷°µΩ≤≥±≈′″²³…“”‘’•✓✕Δηλθφ▲▼①②③④⑤⑥∞−℃";
const WR = [273,303,469,622,622,917,703,289,374,374,463,622,289,463,289,296,622,456,595,619,635,610,628,580,630,628,289,289,622,622,622,504,910,666,649,708,718,587,564,738,734,259,530,650,560,866,734,763,627,763,645,629,625,729,666,959,670,647,653,374,296,374,622,537,492,543,606,551,606,563,354,601,580,239,238,535,245,862,575,583,602,601,382,506,355,575,534,766,516,535,531,374,250,374,622,289,575,871,897,897,773,773,622,622,463,606,768,622,622,622,622,289,451,333,346,796,451,451,289,289,463,858,762,672,596,546,581,713,759,759,917,917,917,917,917,917,896,622,1179];
const WS = [257,333,530,649,649,991,725,322,405,405,472,649,322,472,322,316,658,487,622,646,664,640,660,604,667,660,322,322,649,649,649,534,916,705,673,725,732,605,581,748,761,293,572,684,578,887,751,773,652,773,672,654,643,744,697,987,704,682,663,405,316,405,649,566,492,569,631,570,631,583,387,625,609,266,265,574,272,903,605,602,626,626,415,534,391,605,561,814,554,571,549,405,277,405,649,322,605,893,922,922,795,795,649,649,472,641,780,649,649,649,649,322,514,362,376,896,514,514,322,322,472,888,762,709,629,575,598,753,767,767,934,934,934,934,934,934,903,649,1205];
const IDX = new Map([...CH].map((c, i) => [c, i]));
/** 估算一段字有多宽(px)。中文按 1em 算;表里没有的字符按 0.65em。
 *  表按 13.5px 量的;SF Pro 大字号更窄,28px 以上实际约为这个数的 0.95。 */
export function tw(str, size = 13.5, weight = 400, mono = false) {
  let n = 0;
  for (const c of String(str)) {
    if (c.codePointAt(0) > 0x2e80) n += 1000;
    else if (mono) n += 602;
    else { const i = IDX.get(c); n += i == null ? 650 : (weight >= 600 ? WS : weight >= 500 ? (WR[i] + WS[i]) / 2 : WR)[i] ?? ((WR[i] + WS[i]) / 2); }
  }
  return n * size / 1000;
}
/** 按宽度折行,返回行数组。 */
export function wrap(str, width, size = 13.5, weight = 400) {
  const out = []; let cur = '';
  for (const w of String(str).split(' ')) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && tw(t, size, weight) > width) { out.push(cur); cur = w; } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}
export const linear = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
export const log10 = (d0, d1, r0, r1) => v => r0 + (Math.log10(v) - Math.log10(d0)) / (Math.log10(d1) - Math.log10(d0)) * (r1 - r0);

/** 等值线:grid[行][列] 里大于等于 level 的那块区域,返回 path 的 d(格子坐标经 px(列, 行) 换成画布坐标)。
 *  温度图、场强图、密度图用:从低到高一层层叠着填色,就是带状的热力图。区域碰到边会沿边收口。 */
export function contour(grid, level, px) {
  const R = grid.length, K = grid[0].length, v = (i, j) => i < 0 || j < 0 || i >= R || j >= K ? -1e9 : grid[i][j], next = new Map(), key = p => p[0].toFixed(4) + ',' + p[1].toFixed(4);
  const cut = (a, b, p, q) => { const t = a <= -1e8 ? 1 : b <= -1e8 ? 0 : (level - a) / (b - a); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  for (let i = -1; i < R; i++) for (let j = -1; j < K; j++) {
    const c = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]], w = [v(i, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)], on = w.map(x => x >= level), ins = [], outs = [];
    for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; if (on[k] !== on[m]) (on[k] ? outs : ins).push([k, cut(w[k], w[m], c[k], c[m])]); }
    outs.forEach(([k, p]) => { let best = null, bd = 9; ins.forEach(e => { const d = (e[0] - k + 4) % 4 || 4; if (!e.used && (ins.length < 2 ? true : (4 - d) % 4 < bd)) { bd = (4 - d) % 4; best = e; } }); best.used = 1; if (key(best[1]) !== key(p)) next.set(key(best[1]), [best[1], p]); });   // 角点那一格首尾重合,留着会盖掉真的那一段
  }
  let d = '';
  while (next.size) { const [k0, [p0]] = next.entries().next().value; let k = k0; const loop = []; while (next.has(k)) { const [p, q] = next.get(k); next.delete(k); loop.push(p); k = key(q); } if (loop.length > 2) d += 'M' + loop.map(p => px(...p).map(u => Math.round(u * 10) / 10).join(',')).join(' L') + ' Z '; }
  return d;
}
/** 多边形求交(凸的裁剪框 b),返回点列。area 算面积。 */
export const area = q => Math.abs(q.reduce((s, [x, y], i) => { const [a, b] = q[(i + 1) % q.length]; return s + x * b - a * y; }, 0)) / 2;
export function clipPoly(a, b) {
  const sg = Math.sign(b.reduce((s, [x, y], i) => { const [p, q] = b[(i + 1) % b.length]; return s + x * q - p * y; }, 0)); let out = a;
  b.forEach((p, i) => { const q = b[(i + 1) % b.length], side = r => sg * ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])), src = out; out = []; src.forEach((r, j) => { const t = src[(j + 1) % src.length], u = side(r), v = side(t); if (u >= 0) out.push(r); if (u * v < 0) out.push([r[0] + (t[0] - r[0]) * u / (u - v), r[1] + (t[1] - r[1]) * u / (u - v)]); }); });
  return out;
}

/** 把 path 的 d 粗略拉成一圈点(弧线只取端点,曲线取 6 段),只用来判断一个点在不在里面。 */
function flatten(d) {
  const tk = String(d).match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [], out = []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0;
  const num = () => +tk[i++], bez = (p) => { for (let k = 1; k <= 6; k++) { const t = k / 6; let q = p; while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] + (b[0] - q[j][0]) * t, q[j][1] + (b[1] - q[j][1]) * t]); out.push(q[0]); } [x, y] = p.at(-1); };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) c = tk[i++];
    const r = c === c.toLowerCase(), U = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0, pt = () => [ox + num(), oy + num()];
    if (U === 'Z') { x = sx; y = sy; continue; }
    if (i >= tk.length) break;
    if (U === 'M') { [x, y] = pt(); sx = x; sy = y; out.push([x, y]); c = r ? 'l' : 'L'; }
    else if (U === 'L' || U === 'T') { [x, y] = pt(); out.push([x, y]); }
    else if (U === 'H') { x = ox + num(); out.push([x, y]); }
    else if (U === 'V') { y = oy + num(); out.push([x, y]); }
    else if (U === 'C') { const a = pt(), b = pt(), e = pt(); bez([[x, y], a, b, e]); }
    else if (U === 'S' || U === 'Q') { const a = pt(), e = pt(); bez([[x, y], a, e]); }
    else if (U === 'A') { i += 5; const e = pt(); [x, y] = e; out.push(e); }
    else i++;
  }
  return out;
}
const inPoly = (q, x, y) => { let k = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) k = !k; return k; };

/** 强调色在两套主题里不是同一个颜色。文字里要提到它时写占位词:{accent} {Accent} {强调} {浅强调},画的时候换成 blue / orange、蓝 / 橙。 */
export const words = s => String(s).replace(/\{(accent|Accent|强调|浅强调)\}/g, (_, k) => TH.name === 'apple' ? { accent: 'blue', Accent: 'Blue', 强调: '蓝', 浅强调: '浅蓝' }[k] : { accent: 'orange', Accent: 'Orange', 强调: '橙', 浅强调: '浅橙' }[k]);
/** 线粗跟口味走;5px 以上的是色带、管道,粗细本身有含义,不动。 */
const lw = w => TASTE.lineWeight === 1 || w >= 5 ? w : Math.round(w * TASTE.lineWeight * 100) / 100;
const esc = s => words(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = s => esc(s).replace(/"/g, '&quot;');
const n = v => typeof v === 'number' ? String(Math.round(v * 100) / 100) : v;
const at = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => ` ${k}="${typeof v === 'number' ? n(v) : escA(v)}"`).join('');

// ── 图标:24×24 网格,1.6 线宽,圆头 ──────────────────────────────────────
export const ICONS = {
  chip: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3"/>',
  memory: '<rect x="2.5" y="7" width="19" height="9" rx="2"/><path d="M7 10v3M10.5 10v3M14 10v3M17.5 10v3M6 16v2.5M12 16v2.5M18 16v2.5"/>',
  disk: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 14h18"/><circle cx="17.2" cy="16.6" r=".9" fill="currentColor" stroke="none"/>',
  db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-13M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8"/>',
  cloud: '<path d="M7 18.5h10.2a4 4 0 0 0 .5-8A6 6 0 0 0 6.3 9.3 4.7 4.7 0 0 0 7 18.5z"/>',
  display: '<rect x="2.5" y="4" width="19" height="12.5" rx="2.5"/><path d="M8.5 20.5h7M12 16.5v4"/>',
  laptop: '<rect x="4.5" y="5" width="15" height="10.5" rx="2"/><path d="M2 18.5h20"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.8 18.8h2.4"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  people: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5c.6-3.4 3.2-5.1 6.5-5.1s5.9 1.7 6.5 5.1M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 14.9c1.9.7 3.1 2.2 3.5 4.6"/>',
  factory: '<path d="M3 20.5V10l5.5 3.5V10l5.5 3.5V4.5h4.5l1.5 16z"/><path d="M7 17h2M12 17h2"/>',
  truck: '<path d="M2.5 6.5h11.5v10H2.5zM14 10h4l3.5 3.5v3H14z"/><circle cx="7" cy="18" r="1.9" fill="#ffffff"/><circle cx="17.2" cy="18" r="1.9" fill="#ffffff"/>',
  box: '<path d="M12 2.8l8.5 4.4v9.6L12 21.2l-8.5-4.4V7.2z"/><path d="M3.5 7.2L12 11.6l8.5-4.4M12 11.6v9.6"/>',
  warehouse: '<path d="M3 20.5V9.5l9-5 9 5v11"/><path d="M7.5 20.5v-7h9v7M7.5 17h9"/>',
  home: '<path d="M3.5 11.5L12 4l8.5 7.5M5.8 9.8v10.2h12.4V9.8"/>',
  doc: '<path d="M6 2.8h8l4.5 4.5v13.9H6z"/><path d="M14 2.8v4.5h4.5M9 12h6.5M9 16h6.5"/>',
  chat: '<path d="M4 5h16v11.5H11l-4.5 3.8v-3.8H4z"/>',
  gear: '<path d="M18.1,10.6 L21.1,10.6 L21.1,13.4 L18.1,13.4 L17.3,15.3 L19.4,17.5 L17.5,19.4 L15.3,17.3 L13.4,18.1 L13.4,21.1 L10.6,21.1 L10.6,18.1 L8.7,17.3 L6.5,19.4 L4.6,17.5 L6.7,15.3 L5.9,13.4 L2.9,13.4 L2.9,10.6 L5.9,10.6 L6.7,8.7 L4.6,6.5 L6.5,4.6 L8.7,6.7 L10.6,5.9 L10.6,2.9 L13.4,2.9 L13.4,5.9 L15.3,6.7 L17.5,4.6 L19.4,6.5 L17.3,8.7z"/><circle cx="12" cy="12" r="2.8"/>',
  wrench: '<path d="M20.5 6.5a5 5 0 0 1-6.7 5.8L6.5 19.6a1.9 1.9 0 0 1-2.7-2.7l7.3-7.3A5 5 0 0 1 17 3l-3 3 .8 2.7 2.7.8z"/>',
  clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7v5.2l3.5 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="7.5" cy="12" r="4.2"/><path d="M11.7 12h9.3M17.5 12v3.5M21 12v2.5"/>',
  plug: '<path d="M8.5 3v5M15.5 3v5M6 8h12v3.5a6 6 0 0 1-12 0zM12 17.5V21"/>',
  battery: '<rect x="2.5" y="7.5" width="16.5" height="9" rx="2.5"/><path d="M21.5 10.5v3"/><rect x="5" y="10" width="7" height="4" rx=".8" fill="currentColor" stroke="none"/>',
  bolt: '<path d="M13 2.8L5 13.5h6l-1 7.7 8-10.7h-6z"/>',
  fan: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2c-3-1.5-3-6.7.5-7 3.3 0 3.5 4 1.2 7.2M13.6 12.9c2.8-1.8 7.3.8 5.9 4-1.6 2.9-5.2 1.1-6.8-2.5M10.5 13c.1 3.4-4.4 6-6.5 3.2-1.7-2.8 1.6-5 5.5-4.7"/>',
  thermo: '<path d="M14 14V5.5a2.5 2.5 0 0 0-5 0V14a4.3 4.3 0 1 0 5 0z"/><path d="M11.5 9v7.5"/>',
  camera: '<path d="M3 7.5h4L8.8 5h6.4L17 7.5h4V19H3z"/><circle cx="12" cy="13" r="3.6"/>',
  mic: '<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  wifi: '<path d="M3 9.5a13 13 0 0 1 18 0M6.2 13a8.4 8.4 0 0 1 11.6 0M9.4 16.4a4 4 0 0 1 5.2 0"/><circle cx="12" cy="19.3" r="1" fill="currentColor" stroke="none"/>',
  globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2c5 5 5 12.6 0 17.6M12 3.2c-5 5-5 12.6 0 17.6"/>',
  server: '<rect x="3.5" y="4" width="17" height="6.5" rx="2"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="2"/><path d="M7 7.2h.1M7 16.7h.1"/>',
  queue: '<path d="M8 6h12.5M8 12h12.5M8 18h12.5"/><circle cx="4" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M6.5 9l3 3-3 3M12.5 15.5h5"/>',
  code: '<path d="M8 6.5L2.8 12 8 17.5M16 6.5l5.2 5.5-5.2 5.5M13.8 4l-3.6 16"/>',
  branch: '<circle cx="6.5" cy="5" r="2.3"/><circle cx="6.5" cy="19" r="2.3"/><circle cx="17.5" cy="8" r="2.3"/><path d="M6.5 7.3v9.4M17.5 10.3c0 4-6 3.2-10.2 6.6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
  chart: '<path d="M3.5 20.5h17M6.5 17v-5M11 17V7M15.5 17v-7.5M20 17V4"/>',
  shield: '<path d="M12 2.8l7.8 3v5.7c0 4.9-3.3 8.2-7.8 9.7-4.5-1.5-7.8-4.8-7.8-9.7V5.8z"/>',
  flag: '<path d="M5.5 21.2V3.5h12l-2.5 4.2 2.5 4.3h-12"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.6l6.1-.8z"/>',
  coin: '<circle cx="12" cy="12" r="8.8"/><path d="M14.8 9c-.4-1-1.5-1.6-2.8-1.6-1.7 0-2.9.8-2.9 2.2 0 3.1 6 1.5 6 4.7 0 1.5-1.3 2.3-3.1 2.3-1.5 0-2.7-.7-3.1-1.8M12 5.7v1.7M12 16.6v1.7"/>',
  ruler: '<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3.5M10 8v3.5M14 8v3.5M18 8v3.5"/>',
  hand: '<path d="M8 12V5.5a1.6 1.6 0 0 1 3.2 0V11m0-6.8a1.6 1.6 0 0 1 3.2 0V11m0-4.5a1.6 1.6 0 0 1 3.2 0V14c0 4-2.3 7-6 7-3.2 0-4.5-1.6-6-4.5L4 13.3c-.7-1.5 1.4-2.6 2.5-1.3L8 14"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  usb: '<path d="M12 21V4M9.5 6.5L12 3.5l2.5 3M12 16l-4.5-3v-2.5M12 13.5l4.5-3V8"/><circle cx="12" cy="20.5" r="1.2" fill="currentColor" stroke="none"/>',
  hinge: '<path d="M4 20h16M12 20l5.5-15"/><circle cx="12" cy="20" r="2" fill="#ffffff"/><path d="M12 11a9 9 0 0 1 3.3 1"/>',
  refresh: '<path d="M20 11.5A8 8 0 0 0 5.5 7M4 12.5A8 8 0 0 0 18.5 17"/><path d="M5 3.5V7.3h3.8M19 20.5v-3.8h-3.8"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>',
};

export class Fig {
  /** name 用作 id 前缀和文件名;aria 是一句话说清这张图画了什么。 */
  constructor(name, w, h, aria) {
    this.name = name; this.w = w; this.h = h; this.aria = aria || name;
    this.p = name.replace(/[^a-z0-9]/gi, '');
    this.body = []; this.defs = new Map(); this.styles = []; this.extra = new Set(); this.ground = [];
  }
  /** 原样塞一段 SVG。引用 defs 里的 id 时用 f.id('xx')。 */
  raw(s) { this.body.push(s); return this; }
  id(s) { return `${this.p}-${s}`; }
  def(key, make) { const id = this.id(key); if (!this.defs.has(key)) this.defs.set(key, make(id)); return id; }
  /** 一段 CSS,里面的 %p 换成图名前缀。动画写进 @media (prefers-reduced-motion:no-preference)。 */
  css(s) { this.styles.push(s.replace(/%p/g, this.p)); return this; }
  /** 两个颜色按 t 混。混出来的颜色自动登记,检查脚本不会当成配色之外的颜色报。 */
  mix(a, b, t) { const c = mixHex(TONE[a] || a, TONE[b] || b, Math.max(0, Math.min(1, t))); this.extra.add(c); return c; }
  /** 同一材料的亮面、暗面:k > 0 变亮,k < 0 变暗。 */
  shade(c, k) { return this.mix(c, k > 0 ? '#ffffff' : (TH.name === 'apple' ? '#14161c' : '#1c1712'), Math.abs(k)); }
  /** 连续色带取色。name: heat 冷到热 · sky 0 点到 24 点的天色 · depth 单色相由浅到深。分成 48 档,图里不会冒出几百个颜色。 */
  ramp(name, t) { const R = RAMP[name], u = Math.round(Math.max(0, Math.min(1, t)) * 48) / 48 * (R.length - 1), i = Math.min(R.length - 2, Math.floor(u)); return this.mix(R[i], R[i + 1], u - i); }
  /** 线性渐变,返回 url。stops: [[0–1, 颜色, 不透明度?], …];dir: 'x' 横 · 'y' 竖 · [x1,y1,x2,y2]。 */
  grad(key, stops, dir = 'y') {
    const v = dir === 'x' ? [0, 0, 1, 0] : dir === 'y' ? [0, 0, 0, 1] : dir;
    stops.forEach(s => this.extra.add(TONE[s[1]] || s[1]));
    return this._mid(`url(#${this.def('gr' + key, id => `<linearGradient id="${id}" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}">${stops.map(([o, c, a]) => `<stop offset="${n(o)}" stop-color="${TONE[c] || c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`)})`, stops);
  }
  /** 径向渐变:灯光、辐射、热点。 */
  glow(key, stops, o = {}) {
    stops.forEach(s => this.extra.add(TONE[s[1]] || s[1]));
    return this._mid(`url(#${this.def('gl' + key, id => `<radialGradient id="${id}" cx="${o.cx ?? 0.5}" cy="${o.cy ?? 0.5}" r="${o.r ?? 0.5}">${stops.map(([p, c, a]) => `<stop offset="${n(p)}" stop-color="${TONE[c] || c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`)})`, stops);
  }
  /** 只在一块轮廓里画。d 是 path 的 d。 */
  clip(key, d, fn) { const id = this.def('cl' + key, id => `<clipPath id="${id}"><path d="${d}"/></clipPath>`); this.raw(`<g clip-path="url(#${id})">`); fn(this); return this.raw('</g>'); }
  /** 登记图里要用的自定义颜色(真实物体的颜色、屏幕里的画面)。 */
  use(...cs) { cs.forEach(c => this.extra.add(c)); return this; }
  // 记下画过的实底,放字的时候用来判断白字还看不看得清
  _g(x, y, w, h, fill, poly) { const c = /^#/.test(fill || '') ? fill : this.mids?.[fill]; if (c) this.ground.push([x, y, w, h, c, poly]); }
  /** 渐变底按各档颜色的平均算;半透明的不算底。 */
  _mid(url, stops) { if (stops.every(s => s[2] == null || s[2] > 0.6)) { const k = stops.map(s => TONE[s[1]] || s[1]); (this.mids ||= {})[url] = k.reduce((a, c, i) => i ? mixHex(a, c, 1 / (i + 1)) : c, k[0]); } return url; }
  /** 小字对比度差一点(3–4.5)时,朝墨色或白色挪到刚好 4.5。只管记得底色的地方。 */
  _lift(c, x, y, size) {
    if (!/^#/.test(c) || size >= 24) return c; const g = this._under(x, y); let r = contrast(c, g); if (r >= 4.5 || r < 2.4) return c;
    const to = contrast(C.ink, g) > contrast('#ffffff', g) ? C.ink : '#ffffff'; for (let t = 0.06; t <= 1; t += 0.06) if (contrast(mixHex(c, to, t), g) >= 4.52) return this.mix(c, to, t); return to;
  }
  _under(x, y) { for (let i = this.ground.length - 1; i >= 0; i--) { const [a, b, w, h, c, q] = this.ground[i]; if (x >= a - 1 && x <= a + w + 1 && y >= b && y <= b + h && (!q || inPoly(q, x, y))) return c; } return C.page;
  }
  _ink(x, y, fill) {
    const hit = () => this._under(x, y);
    if (fill === C.white || fill === C.darktext) { const g = hit(); return contrast(fill, g) >= 4.4 || g === C.page ? fill : C.ink; }
    if (fill === C.mut) { const g = hit(); if (contrast(fill, g) >= 4.5 || contrast(C.ink, g) < 4.5) return fill; const h = Object.keys(C).find(k => k.endsWith('T') && C[k] === g && C[k.slice(0, -1) + 'D']); if (h) return C[h.slice(0, -1) + 'D']; const d = this.mix(C.mut, C.ink, 0.16); return contrast(d, g) >= 4.5 ? d : C.ink; }
    if (fill === C.blue && C.blueD !== C.blue) { const g = hit(); return contrast(C.blueD, g) >= 4 ? C.blueD : contrast(fill, g) >= 3 ? fill : inkOn(g); }
    return fill;
  }
  g(attrs, fn) { this.raw(`<g${at(attrs)}>`); fn(this); this.raw('</g>'); return this; }

  // ── 字 ──
  text(x, y, str, o = {}) {
    const { weight = 400, fill = C.ink, anchor, mono, italic, op, cls, spacing } = o, size = Math.max(o.size ?? 13.5, TASTE.labelSize);
    const ff = mono ? `'SF Mono', ui-monospace, Menlo, Consolas, monospace` : o.font, gx = x + (anchor === 'middle' ? 0 : anchor === 'end' ? -4 : 4), gy = y - size * 0.35, fc = this._lift(this._ink(gx, gy, TONE[fill] || fill), gx, gy, size);
    return this.raw(`<text x="${n(x)}" y="${n(y)}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ''} fill="${fc}"${anchor ? ` text-anchor="${anchor}"` : ''}${ff ? ` font-family="${ff}"` : ''}${italic ? ' font-style="italic"' : ''}${spacing ? ` letter-spacing="${spacing}"` : ''}${op ? ` opacity="${op}"` : ''}${cls ? ` class="${this.p}-${cls}"` : ''}>${esc(str)}</text>`);
  }
  /** 折行的一段字;返回最后一行的 y。 */
  para(x, y, width, str, o = {}) {
    const { size = 13.5, weight = 400, lh = Math.round((o.size || 13.5) * 1.5) } = o;
    const ls = Array.isArray(str) ? str : wrap(str, width, size, weight);
    ls.forEach((l, i) => this.text(x, y + i * lh, l, o));
    return y + (ls.length - 1) * lh;
  }
  /** 图题:一句说结论的话 + 一句说这是什么。放在左上角。 */
  title(t, sub, o = {}) {
    const x = o.x ?? 24, y = o.y ?? 40;
    this.text(x, y, t, { size: TH.titleSize, weight: 600, font: TH.titleFont || undefined });
    if (sub) this.text(x, y + 24, sub, { size: 14, fill: C.mut });
    return this;
  }
  /** 图脚说明,一行或几行。 */
  foot(lines, o = {}) {
    const ls = [].concat(lines), y0 = o.y ?? this.h - 24 - (ls.length - 1) * 20;
    ls.forEach((l, i) => this.text(o.x ?? 24, y0 + i * 20, l, { size: 13, fill: C.mut, ...o }));
    return this;
  }

  // ── 形 ──
  /** 浮雕(只在 relief 主题里用):up 凸起 · thin 薄件 · down 凹下去。左上受光,右下落影。 */
  emboss(kind) {
    const k = TASTE.depth, [d, b] = { up: [5, 6], thin: [2, 2.4], down: [3.2, 3.6] }[kind].map(v => n(v * (.6 + .4 * k))), hi = '#fffaf0', lo = '#8f7f63';
    return this.def('em' + kind, id => kind === 'down'
      ? `<filter id="${id}" x="-5%" y="-10%" width="110%" height="120%"><feFlood flood-color="${lo}" flood-opacity="${n(Math.min(.95, .6 * k))}"/><feComposite in2="SourceAlpha" operator="out"/><feGaussianBlur stdDeviation="${b}"/><feOffset dx="${d}" dy="${d}"/><feComposite in2="SourceAlpha" operator="in" result="a"/><feFlood flood-color="${hi}" flood-opacity=".9"/><feComposite in2="SourceAlpha" operator="out"/><feGaussianBlur stdDeviation="${b}"/><feOffset dx="-${d}" dy="-${d}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="a"/><feMergeNode in="b"/></feMerge></filter>`
      : `<filter id="${id}" x="-25%" y="-40%" width="150%" height="190%"><feGaussianBlur in="SourceAlpha" stdDeviation="${b}" result="a"/><feOffset in="a" dx="-${d}" dy="-${d}" result="h"/><feFlood flood-color="${hi}" flood-opacity=".95"/><feComposite in2="h" operator="in" result="hh"/><feOffset in="a" dx="${d}" dy="${d}" result="l"/><feFlood flood-color="${lo}" flood-opacity="${n(Math.min(.9, .48 * k))}"/><feComposite in2="l" operator="in" result="ll"/><feMerge><feMergeNode in="hh"/><feMergeNode in="ll"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  }
  soft() {
    if (TH.relief) return this.emboss('up');
    return this.def('soft', id => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${TH.shadow[0]}" stdDeviation="${TH.shadow[1]}" flood-color="#000000" flood-opacity="${n(TH.shadow[2] * TASTE.depth)}"/></filter>`);
  }
  softS() {
    if (TH.relief) return this.emboss('thin');
    return this.def('softS', id => `<filter id="${id}" x="-40%" y="-60%" width="180%" height="240%"><feDropShadow dx="0" dy="${TH.shadowS[0]}" stdDeviation="${TH.shadowS[1]}" flood-color="#000000" flood-opacity="${n(TH.shadowS[2] * TASTE.depth)}"/></filter>`);
  }
  rect(x, y, w, h, o = {}) {
    const { fill: f0 = C.zone, sw = 1, dash, op, shadow, cls, box } = o, fill = TONE[f0] || f0, stroke = o.stroke ? TONE[o.stroke] || o.stroke : shadow && TH.card ? TH.card : undefined;
    const r = (o.r || 0) >= 9 && h > 34 && o.r < Math.min(w, h) / 2 - 1 ? Math.round(o.r * TH.rk * TASTE.round) : o.r || 0, em = TH.relief && !shadow ? this._em(x, y, w, h, fill, op) : ''; if (!(op < 0.6)) this._g(x, y, w, h, fill);
    return this.raw(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${op ? ` opacity="${op}"` : ''}${shadow ? ` filter="url(#${this.soft()})"` : em}${cls ? ` class="${this.p}-${cls}"` : ''}${box ? ' data-box="1"' : ''}/>`);
  }
  /** 浮雕主题里没写影子的方块:底板凹下去,别的薄薄凸起;太小的、半透明的、铺满整张图的不动。 */
  _em(x, y, w, h, fill, op) {
    if (op < 1 || w < 14 || h < 14 || w > this.w - 4 || !/^#/.test(fill)) return ''; const flat = fill === C.zone || fill === C.zone2 || fill === C.line, g = hex(this._under(x + w / 2, y + h / 2)); if (Math.max(...hex(fill).map((v, i) => Math.abs(v - g[i]))) < (flat ? 1 : 16)) return '';   // 和底下几乎同色的是垫在字后面的,不鼓
    return ` filter="url(#${this.emboss(flat ? 'down' : w * h > 9000 && h > 50 ? 'up' : 'thin')})"`;
  }
  circle(cx, cy, r, o = {}) {
    const { fill: f0 = C.white, sw = 1.5, op, dash, cls } = o, fill = TONE[f0] || f0, stroke = o.stroke ? TONE[o.stroke] || o.stroke : undefined; if (!(op < 0.6)) this._g(cx - r * .8, cy - r * .8, r * 1.6, r * 1.6, fill);
    return this.raw(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${op ? ` opacity="${op}"` : ''}${cls ? ` class="${this.p}-${cls}"` : ''}/>`);
  }
  line(x1, y1, x2, y2, o = {}) {
    const { tone = 'line', w = 1, dash, cap } = o;
    return this.raw(`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${TONE[tone] || tone}" stroke-width="${lw(w)}"${dash ? ` stroke-dasharray="${dash}"` : ''}${cap ? ` stroke-linecap="${cap}"` : ''}/>`);
  }
  path(d, o = {}) {
    const { fill: f0 = 'none', tone, stroke: s0 = tone, w = 1.5, dash, op, cap = 'round', cls, len } = o, fill = TONE[f0] || f0, stroke = s0 ? TONE[s0] || s0 : undefined;
    if ((/^#/.test(fill) || this.mids?.[fill]) && !(op < 0.6)) { const q = flatten(d); if (q.length > 2) { const xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys); this._g(x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0, fill, q); } }
    return this.raw(`<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${lw(w)}" stroke-linejoin="round" stroke-linecap="${cap}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${op ? ` opacity="${op}"` : ''}${len ? ` pathLength="${len}"` : ''}${cls ? ` class="${this.p}-${cls}"` : ''}/>`);
  }
  poly(pts, o = {}) { return this.path('M' + pts.map(p => `${n(p[0])},${n(p[1])}`).join(' L') + (o.close ? ' Z' : ''), o); }
  /** 过所有点的平滑曲线(单调三次插值,不会冲过头)。返回 path 的 d,给 f.path 用。 */
  smooth(pts) {
    const m = pts.length, dx = [], s = [], t = [];
    for (let i = 0; i < m - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; s[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
    t[0] = s[0]; t[m - 1] = s[m - 2];
    for (let i = 1; i < m - 1; i++) t[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / s[i - 1] + (dx[i] + 2 * dx[i - 1]) / s[i]);
    let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
    for (let i = 0; i < m - 1; i++) d += ` C${n(pts[i][0] + dx[i] / 3)},${n(pts[i][1] + t[i] * dx[i] / 3)} ${n(pts[i + 1][0] - dx[i] / 3)},${n(pts[i + 1][1] - t[i + 1] * dx[i] / 3)} ${n(pts[i + 1][0])},${n(pts[i + 1][1])}`;
    return d;
  }
  curve(pts, o = {}) { return this.path(this.smooth(pts), { tone: 'blue', w: 2.2, ...o }); }
  icon(name, x, y, o = {}) {
    const { size = 24, tone = 'mut' } = o; const k = size / 24, col = TONE[tone] || tone;
    if (!ICONS[name]) throw new Error(`没有这个图标:${name}(有:${Object.keys(ICONS).join(' ')})`);
    return this.raw(`<g transform="translate(${n(x)},${n(y)})${k !== 1 ? ` scale(${n(k)})` : ''}" fill="none" stroke="${col}" color="${col}" stroke-width="${n(1.6 / k)}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`);
  }

  // ── 件 ──
  /** 浅灰分组,无边框。label 是左上角一行小字。 */
  zone(x, y, w, h, label, o = {}) {
    this.rect(x, y, w, h, { r: o.r ?? 18, fill: o.fill || C.zone });
    if (label) this.text(x + (o.pad ?? 20), y + 26, label, { size: 13, weight: 600, fill: C.mut });
    if (o.right) this.text(x + w - (o.pad ?? 20), y + 26, o.right, { size: 12.5, fill: C.mut, anchor: 'end' });
    return this;
  }
  /** 白卡 + 柔影。focus:true 加蓝边,一张图最多一张。sub 给数组就分行,给字符串就按卡宽折行。 */
  card(x, y, w, h, o = {}) {
    const { focus, title, sub, icon, align = icon ? 'left' : (o.align || 'left'), ghost, r = 14, size = 15, tone, mono } = o;
    if (ghost) this.rect(x, y, w, h, { r, fill: 'none', stroke: C.rail, sw: 1.2, dash: '4 4', box: 1 });
    else this.rect(x, y, w, h, { r, fill: focus && TH.name !== 'apple' ? C.tint : tone ? TONE[tone] || tone : C.white, stroke: focus ? C.blue : undefined, sw: 1.5, shadow: tone ? false : true, box: 1 });
    if (!title && !sub) return this;
    const pad = o.pad ?? 18, ix = icon ? 36 : 0, tx = align === 'center' ? x + w / 2 : x + pad + ix;
    const subs = sub == null ? [] : Array.isArray(sub) ? sub : wrap(sub, w - pad * 2 - ix, 12.5);
    const lh = 18, total = (title ? size : 0) + (subs.length ? (title ? 7 : 0) + subs.length * lh - 5 : 0);
    let ty = o.top != null ? y + o.top + size : y + (h - total) / 2 + size * 0.86 + (title ? 0 : -3);
    if (icon) this.icon(icon, x + pad - 2, o.top != null ? y + o.top - 3 : y + h / 2 - 12, { tone: focus ? 'blue' : 'mut' });
    const anchor = align === 'center' ? 'middle' : undefined;
    if (title) this.text(tx, ty, title, { size, weight: 600, anchor, mono, fill: ghost ? C.mut : C.ink });
    subs.forEach((s, i) => this.text(tx, ty + (title ? 20 : 0) + i * lh, s, { size: 12.5, fill: C.mut, anchor }));
    return this;
  }
  /** 药丸,居中在 (cx, cy)。tone: white(默认,带影)· tint · blue · ink · zone · line(只描边)。压在线上能把线切断。 */
  pill(cx, cy, str, o = {}) {
    const { tone = 'white', size = 12.5, weight = 500, mono, h = 24, pad = 12 } = o;
    const w = o.w || tw(str, size, weight, mono) + pad * 2;
    const x = o.anchor === 'start' ? cx : o.anchor === 'end' ? cx - w : cx - w / 2;
    const F = { white: [C.white, C.ink], tint: [C.tint, C.ink], blue: [C.blue, C.white], ink: [C.ink, C.white], zone: [C.zone, C.ink], zone2: [C.zone2, C.ink], line: [C.white, C.ink] }[tone] || [TONE[tone] || tone, inkOn(TONE[tone] || tone)];
    this._g(x, cy - h / 2, w, h, F[0]);
    this.raw(`<rect x="${n(x)}" y="${n(cy - h / 2)}" width="${n(w)}" height="${h}" rx="${h / 2}" fill="${F[0]}"${tone === 'line' || (tone === 'white' && TH.card) ? ` stroke="${TH.card || C.line}"` : ''}${tone === 'white' ? ` filter="url(#${this.softS()})"` : ''} data-box="1"/>`);
    return this.text(x + w / 2, cy + size * 0.35, str, { size, weight, mono, fill: o.fill || F[1], anchor: 'middle' });
  }
  /** 编号圆。tone: blue · gray · ink · line。 */
  badge(cx, cy, s, o = {}) {
    const { tone = 'blue', r = 11 } = o;
    const [bg, fg, st] = { blue: [C.badge, C.white], gray: [C.mut, C.white], ink: [C.ink, C.white], line: [C.white, C.ink, C.rail] }[tone] || [TONE[tone] || tone, inkOn(TONE[tone] || tone)];
    this.circle(cx, cy, r, { fill: bg, stroke: st, sw: 1.2 });
    return this.text(cx, cy + 4.4, s, { size: 12.5, weight: 600, fill: fg, anchor: 'middle' });
  }
  marker(tone) {
    const col = TONE[tone] || tone, key = 'arr' + String(tone).replace(/\W/g, '');
    return this.def(key, id => `<marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0.5 L7.5,4 L0,7.5 Z" fill="${col}"/></marker>`);
  }
  /** 折线带圆角。pts 是拐点;tone 决定颜色,blue 默认 1.8 其余 1.2。head / tail 控制箭头。 */
  arrow(pts, o = {}) {
    const { tone = 'gray', r = 10, dash, head = true, tail = false, w = tone === 'blue' ? 1.8 : tone === 'ink' ? 1.5 : 1.2, cls } = o;
    let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i < pts.length - 1) {
        const a = pts[i - 1], b = pts[i + 1];
        const la = Math.hypot(x - a[0], y - a[1]), lb = Math.hypot(b[0] - x, b[1] - y), k = Math.min(r, la / 2, lb / 2);
        if (k > 0.5) { d += ` L${n(x + (a[0] - x) / la * k)},${n(y + (a[1] - y) / la * k)} Q${n(x)},${n(y)} ${n(x + (b[0] - x) / lb * k)},${n(y + (b[1] - y) / lb * k)}`; continue; }
      }
      d += ` L${n(x)},${n(y)}`;
    }
    const m = head || tail ? this.marker(tone) : null;
    return this.raw(`<path d="${d}" fill="none" stroke="${TONE[tone] || tone}" stroke-width="${lw(w)}"${dash ? ` stroke-dasharray="${dash === true ? '4 4' : dash}"` : ''}${head ? ` marker-end="url(#${m})"` : ''}${tail ? ` marker-start="url(#${m})"` : ''}${cls ? ` class="${this.p}-${cls}"` : ''}/>`);
  }
  /** 会流动的蓝线:底下一条实线照常画,上面一串小圆点沿线走。关掉动画时只剩实线,图仍然完整。
   *  圆点直径 6px,底下的线别粗过 3px,不然圆点看不出来。
   *  圆点不用虚线画:虚线在这套画法里表示「不存在 / 未定 / 回流」,静止截图里会读错。 */
  flow(pts, o = {}) {
    const { tone = 'blue', r } = o;
    this.arrow(pts, { ...o, tone }); this.arrow(pts, { tone, w: 6, head: false, r, cls: 'flow' });
    if (!this._flow) { this._flow = 1; this.css(`.%p-flow{stroke-dasharray:.01 32;stroke-linecap:round;opacity:0}@media (prefers-reduced-motion:no-preference){.%p-flow{opacity:1;animation:%p-flow 1.4s linear infinite}@keyframes %p-flow{from{stroke-dashoffset:32}to{stroke-dashoffset:0}}}`); }
    return this;
  }

  // ── 工程标注 ──
  /** 尺寸线:从 (x1,y1) 到 (x2,y2) 的距离,线往法向偏 off;正负号决定往哪边。只支持水平或垂直。 */
  dim(x1, y1, x2, y2, label, o = {}) {
    const { off = 24, tone = 'mut', size = 12.5, ext = 5, weight = 500 } = o, H = Math.abs(y1 - y2) < 0.01, col = TONE[tone] || tone;
    const m = this.marker(tone), w = tw(label, size, weight) + 10;
    const L = (a, b, c, d) => `M${n(a)},${n(b)} L${n(c)},${n(d)}`;
    if (H) {
      const y = y1 + off, s = Math.sign(off), len = Math.abs(x2 - x1), inside = len > w + 24;
      this.path(L(x1, y1 + s * 4, x1, y + s * ext) + ' ' + L(x2, y2 + s * 4, x2, y + s * ext), { stroke: col, w: 0.8 });
      if (inside) {
        this.raw(`<path d="${L((x1 + x2) / 2 - w / 2, y, x1, y)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/><path d="${L((x1 + x2) / 2 + w / 2, y, x2, y)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/>`);
        return this.text((x1 + x2) / 2, y + size * 0.35, label, { size, weight, fill: o.fill || (tone === 'blue' ? C.blue : C.ink), anchor: 'middle' });
      }
      const [a, b] = x1 < x2 ? [x1, x2] : [x2, x1];
      this.raw(`<path d="${L(a - 18, y, a, y)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/><path d="${L(b + 18, y, b, y)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/>`);
      return this.text(o.flip ? a - 24 : b + 24, y + size * 0.35, label, { size, weight, fill: o.fill || (tone === 'blue' ? C.blue : C.ink), anchor: o.flip ? 'end' : undefined });
    }
    const x = x1 + off, s = Math.sign(off), [a, b] = y1 < y2 ? [y1, y2] : [y2, y1], inside = b - a > 44;
    this.path(L(x1 + s * 4, y1, x + s * ext, y1) + ' ' + L(x2 + s * 4, y2, x + s * ext, y2), { stroke: col, w: 0.8 });
    if (inside) {
      const my = (a + b) / 2;
      this.raw(`<path d="${L(x, my - 12, x, a)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/><path d="${L(x, my + 12, x, b)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/>`);
      return this.text(x, my + size * 0.35, label, { size, weight, fill: o.fill || (tone === 'blue' ? C.blue : C.ink), anchor: 'middle' });
    }
    this.raw(`<path d="${L(x, a - 16, x, a)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/><path d="${L(x, b + 16, x, b)}" stroke="${col}" stroke-width="1" fill="none" marker-end="url(#${m})"/>`);
    return this.text(x + s * 10, (a + b) / 2 + size * 0.35, label, { size, weight, fill: o.fill || (tone === 'blue' ? C.blue : C.ink), anchor: s < 0 ? 'end' : undefined });
  }
  /** 引线:从零件上的 (x,y) 小圆点拉到 (tx,ty),那里放名字和说明。side: 'right' | 'left' 是字在线的哪边。 */
  leader(x, y, tx, ty, label, sub, o = {}) {
    const { side = tx >= x ? 'right' : 'left', tone = 'rail', dot = 3 } = o, col = tone === 'blue' ? C.blue : C.rail;
    this.path(`M${n(x)},${n(y)} L${n(tx - (side === 'right' ? 14 : -14))},${n(ty)} H${n(tx)}`, { stroke: col, w: tone === 'blue' ? 1.5 : 1 });
    this.circle(x, y, dot, { fill: tone === 'blue' ? C.blue : C.mut });
    const a = side === 'right' ? undefined : 'end', lx = tx + (side === 'right' ? 7 : -7);
    this.text(lx, ty + 4.5, label, { size: 13.5, weight: 600, anchor: a });
    if (sub) [].concat(sub).forEach((s, i) => this.text(lx, ty + 22 + i * 17, s, { size: 12.5, fill: C.mut, anchor: a }));
    return this;
  }
  /** 横向括线(朝下开口 up:true 就朝上),中间一行字。 */
  bracket(x1, x2, y, label, o = {}) {
    const { tone = 'gray', up, size = 12.5, d = 6 } = o, s = up ? 1 : -1, col = TONE[tone] || tone;
    this.path(`M${n(x1)},${n(y + s * d)} V${n(y)} H${n(x2)} V${n(y + s * d)}`, { stroke: col, w: tone === 'blue' ? 1.8 : 1.2 });
    if (label) this.text((x1 + x2) / 2, up ? y - 8 : y + 18, label, { size, weight: tone === 'blue' ? 600 : 500, anchor: 'middle', fill: tone === 'blue' ? C.blue : C.ink });
    return this;
  }
  /** 斜线填充:切到的实体材料、窗口段。返回可以给 fill 用的 url。 */
  hatch(o = {}) {
    const { tone = 'gray', gap = 7, w = 1, bg = C.white, angle = 45, key = 'hatch' } = o, col = TONE[tone] || tone;
    const id = this.def(`${key}${String(tone).replace(/\W/g, '')}${gap}${angle}`, id => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><rect width="${gap}" height="${gap}" fill="${bg}"/><line x1="0" y1="0" x2="0" y2="${gap}" stroke="${col}" stroke-width="${w}"/></pattern>`);
    return `url(#${id})`;
  }
  /** 竖向渐变,只用在 0→透明的面积填充上。返回 url。 */
  fade(tone = 'blue', from = 0.16, key = 'fade') {
    const col = TONE[tone] || tone;
    return `url(#${this.def(key + tone, id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${from}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`)})`;
  }
  /** 坐标轴。ticks: [[值, 标签], …];scale 是 linear()/log10() 的返回值。grid 给另一头的坐标就画网格线。 */
  axisX(y, x0, x1, scale, ticks, o = {}) {
    if (o.grid != null) ticks.forEach(([v]) => this.line(scale(v), y, scale(v), o.grid, { tone: 'line', w: 0.8 }));
    this.line(x0, y, x1, y, { tone: 'gray', w: 1.2 });
    ticks.forEach(([v, l]) => { this.line(scale(v), y, scale(v), y + 5, { tone: 'gray' }); if (l !== undefined && l !== '') this.text(scale(v), y + 20, l, { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    if (o.label) this.text(o.labelX ?? x1, y + (o.labelDy ?? 40), o.label, { size: 12.5, fill: C.mut, anchor: 'end' });
    return this;
  }
  axisY(x, y0, y1, scale, ticks, o = {}) {
    if (o.grid != null) ticks.forEach(([v]) => this.line(x, scale(v), o.grid, scale(v), { tone: 'line', w: 0.8 }));
    if (o.line !== false) this.line(x, y0, x, y1, { tone: 'gray', w: 1.2 });
    ticks.forEach(([v, l]) => { if (l !== undefined && l !== '') this.text(x - 9, scale(v) + 4.5, l, { size: 12.5, fill: C.mut, anchor: 'end' }); });
    if (o.label) this.text(o.labelX ?? x, Math.min(y0, y1) - 14, o.label, { size: 12.5, fill: C.mut, anchor: o.labelAnchor });
    return this;
  }
  /** 图例一行。items: [[形, 字], …];形: 'blue' 'gray' 'ink' 实线 · 'dash' 虚线 · 'box:#hex' 色块 · 'outline' 空框 · 'dot:#hex' 圆点 · 'hatch'。end:true 右对齐到 x。 */
  legend(x, y, items, o = {}) {
    const ws = items.map(([, l]) => 26 + tw(l, 12.5) + 22);
    let cx = o.end ? x - ws.reduce((a, b) => a + b, 0) + 22 : x;
    items.forEach(([k, l], i) => {
      if (k.startsWith('box:')) this.rect(cx + 4, y - 10, 14, 11, { r: 3, fill: TONE[k.slice(4)] || k.slice(4), stroke: [C.white, C.zone, C.page].includes(TONE[k.slice(4)] || k.slice(4)) ? C.line : undefined });
      else if (k === 'hatch') this.rect(cx + 4, y - 10, 14, 11, { r: 3, fill: this.hatch({ gap: 5 }), stroke: C.line });
      else if (k === 'outline') this.rect(cx + 4, y - 10, 14, 11, { r: 3, fill: C.white, stroke: C.rail, sw: 1.2 });
      else if (k.startsWith('dot:')) this.circle(cx + 11, y - 4.5, 4.5, { fill: TONE[k.slice(4)] || k.slice(4) });
      else if (k.startsWith('ring:')) this.circle(cx + 11, y - 4.5, 4, { fill: C.white, stroke: k.slice(5) });
      else this.line(cx, y - 4.5, cx + 20, y - 4.5, { tone: k === 'dash' ? 'gray' : k, w: k === 'blue' ? 2 : 1.5, dash: k === 'dash' ? '4 4' : undefined });
      this.text(cx + 26, y, l, { size: 12.5, fill: C.mut });
      cx += ws[i];
    });
    return this;
  }
  /** 五档圆点:v 取 0–5。蓝色只给要强调的那一列。 */
  dots(cx, cy, v, o = {}) {
    const { tone = 'ink', of = 5, gap = 12, r = 3.6 } = o;
    for (let i = 0; i < of; i++) this.circle(cx + (i - (of - 1) / 2) * gap, cy, r, { fill: i < v ? (TONE[tone] || tone) : C.line });
    return this;
  }
  /** 进度环,pct 0–100;里面的字用 label 盖掉。 */
  ring(cx, cy, r, pct, o = {}) {
    const { tone = 'blue', w = 6, label = `${pct}%`, size = 15 } = o, L = 2 * Math.PI * r;
    this.raw(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="none" stroke="${C.zone2}" stroke-width="${w}"/>`);
    if (pct > 0) this.raw(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="none" stroke="${TONE[tone] || tone}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${n(L * pct / 100)} ${n(L)}" transform="rotate(-90 ${n(cx)} ${n(cy)})"/>`);
    if (label) this.text(cx, cy + size * 0.36, label, { size, weight: 600, anchor: 'middle' });
    return this;
  }
  /** 巨字号数字 + 单位 + 说明。 */
  stat(x, y, num, unit, label, o = {}) {
    const { size = 56, fill = C.ink } = o;
    this.text(x, y, num, { size, weight: 600, fill, spacing: '-0.02em' });
    const w = tw(num, size, 600) * 0.95 - String(num).length * size * 0.02;   // 大字号字面更窄,再减去收紧的字距
    if (unit) this.text(x + w + size * 0.19, y, unit, { size: Math.max(14, size * 0.36), weight: 600, fill });
    if (label) this.para(x, y + 26, o.w || 220, label, { size: 13.5, fill: C.mut, lh: 19 });
    return this;
  }
  /** 对勾 / 叉 / 横杠,行内状态。 */
  mark(cx, cy, k, o = {}) {
    const col = TONE[o.tone] || o.tone || (k === 'no' ? C.mut : C.ink);
    if (k === 'yes') return this.path(`M${n(cx - 5)},${n(cy + .5)} l3.6,3.8 L${n(cx + 5.5)},${n(cy - 4.5)}`, { stroke: col, w: 2 });
    if (k === 'no') return this.path(`M${n(cx - 4)},${n(cy - 4)} l8,8 M${n(cx + 4)},${n(cy - 4)} l-8,8`, { stroke: col, w: 1.6 });
    return this.path(`M${n(cx - 5)},${n(cy)} h10`, { stroke: C.rail, w: 1.6 });
  }
  /** 表格。cols: [{w, title, sub, align, focus}];rows: 每格是 字符串 / {t,weight,fill,mono,sub} / {dots,tone} / {mark} / 函数(f, x, y, w)。
   *  focus 列铺一整条浅蓝底。返回表格底边的 y。 */
  table(x, y, cols, rows, o = {}) {
    const { rh = 44, head = 44, size = 13.5 } = o, W = cols.reduce((a, c) => a + c.w, 0), H = head + rows.length * rh;
    let cx = x;
    cols.forEach(c => { if (c.focus) this.rect(cx, y - 6, c.w, H + 12, { r: 14, fill: C.tint }); cx += c.w; });
    cx = x;
    cols.forEach(c => {
      const a = c.align || 'left', tx = a === 'center' ? cx + c.w / 2 : a === 'right' ? cx + c.w - 14 : cx + 14, anchor = a === 'center' ? 'middle' : a === 'right' ? 'end' : undefined;
      if (c.title) this.text(tx, y + (c.sub ? 18 : 26), c.title, { size: 14, weight: 600, anchor });
      if (c.sub) this.text(tx, y + 35, c.sub, { size: 12.5, fill: C.mut, anchor });
      cx += c.w;
    });
    rows.forEach((row, i) => {
      const ry = y + head + i * rh, my = ry + rh / 2;
      this.line(x, ry, x + W, ry, { tone: 'line', w: i ? 0.8 : 1.2 });
      let cx = x;
      cols.forEach((c, j) => {
        const v = row[j], a = c.align || 'left', tx = a === 'center' ? cx + c.w / 2 : a === 'right' ? cx + c.w - 14 : cx + 14, anchor = a === 'center' ? 'middle' : a === 'right' ? 'end' : undefined;
        if (typeof v === 'function') v(this, cx, ry, c.w, rh);
        else if (v && v.dots !== undefined) this.dots(a === 'center' ? tx : tx + 26, my, v.dots, { tone: v.tone || (c.focus ? 'blue' : 'ink') });
        else if (v && v.mark) this.mark(a === 'center' ? tx : tx + 6, my, v.mark, v);
        else if (v != null && v !== '') {
          const t = typeof v === 'object' ? v : { t: v };
          this.text(tx, my + (t.sub ? -2 : 4.8), t.t, { size, anchor, weight: t.weight || (j === 0 ? 500 : 400), fill: t.fill || C.ink, mono: t.mono });
          if (t.sub) this.text(tx, my + 15, t.sub, { size: 12.5, weight: t.subFill ? 600 : 400, fill: t.subFill || C.mut, anchor });
        }
        cx += c.w;
      });
    });
    return y + H;
  }
  /** 终端卡,每行用 textLength 锁死字符步进,换一种等宽字体高亮块也不会错位。lines: 字符串 / {t, tone:'mut'|'hi'|'blue'};hi 是白字,blue 垫蓝色块。 */
  terminal(x, y, w, h, title, lines, o = {}) {
    const { size = 12.5, lh = 21 } = o;
    this.rect(x, y, w, h, { r: 14, fill: C.dark, box: 1 });
    this.path(`M${x},${y + 32} V${y + 14} a14,14 0 0 1 14,-14 H${x + w - 14} a14,14 0 0 1 14,14 V${y + 32} Z`, { fill: C.darkbar });
    [0, 1, 2].forEach(i => this.circle(x + 20 + i * 16, y + 16, 4.5, { fill: '#636366' }));
    if (title) this.text(x + w / 2, y + 20.5, title, { size: 12.5, fill: C.darkmut, anchor: 'middle' });
    lines.forEach((l, i) => {
      const t = typeof l === 'object' ? l : { t: l }, ly = y + 56 + i * lh;
      // 高亮条左右各留 8px,右端落在整字符上
      const st = size * 0.602; if (t.tone === 'blue') this.rect(x + 12, ly - 15, Math.floor((w - 40) / st) * st + 16, lh, { r: 5, fill: C.blue, op: 0.42 });
      this.raw(`<text x="${n(x + 20)}" y="${n(ly)}" font-size="${size}" xml:space="preserve"${t.t ? ` textLength="${n([...t.t].length * size * 0.602)}" lengthAdjust="spacing"` : ''} fill="${t.tone === 'mut' ? C.darkmut : t.tone === 'hi' || t.tone === 'blue' ? '#ffffff' : C.line}" font-family="'SF Mono', ui-monospace, Menlo, Consolas, monospace"${t.tone === 'hi' ? ' font-weight="600"' : ''}>${esc(t.t)}</text>`);
    });
    return this;
  }

  toString() {
    const defs = this.defs.size ? `  <defs>\n    ${[...this.defs.values()].join('\n    ')}\n  </defs>\n` : '';
    const known = new Set(Object.values(C)), ex = [...this.extra].filter(c => !known.has(c)).sort();
    const style = this.styles.length ? `  <style>${this.styles.join('')}</style>\n` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Helvetica Neue', Arial, sans-serif" role="img" aria-label="${escA(this.aria)}"${ex.length ? ` data-extra-colors="${ex.join(' ')}"` : ''}>\n${defs}${style}  <rect width="${this.w}" height="${this.h}" fill="${C.page}"/>\n  ${this.body.join('\n  ')}\n</svg>\n`;
  }
}
