#!/usr/bin/env node
// check_figures.mjs — 查 SVG 图里的客观缺陷。只查坏没坏,不管版式和画法。
//
//   node check_figures.mjs a.svg b.svg …      # 查这几张
//   node check_figures.mjs --lib              # 查 templates/diagrams/ 里由 figures/ 生成的那些
//   node check_figures.mjs --theme anthropic …   # 按 anthropic 配色查(还有 relief)
//   node check_figures.mjs --self-test        # 每条规则各造一张坏图,必须报出来;改好后必须不报
//
// F1 出界        文字或图形画到 viewBox 外面(浏览器不报错,直接裁掉)
// F2 压字        两段文字叠在一起
// F3 撑出卡片    字从它所在的卡片 / 药丸(data-box)左右两边伸出去
// F4 线穿过字    连线从字上划过去,中间又没有实底垫着
// F5 字太小      < 12.5(图集里图宽约 946px,1120 宽的图缩到 0.845,12.5 → 10.6px)
// F6 颜色        用了 apple 配色之外的色。真需要就在根元素写 data-extra-colors="#abc123 …"
// F7 id          页内 id 没带图名前缀,几张图放进一页会互相串
// F8 说明        缺 role="img" 或 aria-label
// F11 深压深      深色底上一排(≥ 4 个)同色的实心图形,和底色对比不到 1.35,看不出是什么
// F10 字被盖住   后画的实心图形盖在字上面,字还在、但看不见
// F9 留白(提醒) 内容离画布边缘 > 64px,viewBox 该收
//
// 有意为之的重叠:给 <text> 加 data-ok="overlap" / "line" 单独放过。
// 退出码:0 没有缺陷 · 1 有 · 2 用法错 / 缺 playwright
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, useTheme } from './figkit.mjs';
import { loadFigures } from './build_figures.mjs';

const ti = process.argv.indexOf('--theme'), THEME = ti >= 0 ? process.argv.splice(ti, 2)[1] : 'apple';
useTheme(THEME);

const HERE = dirname(fileURLToPath(import.meta.url)), LIB = join(HERE, '..', '..', `${THEME}-design`, 'templates', 'diagrams');
const PALETTE = [...new Set([...Object.values(C), '#000000', '#636366', ...(THEME === 'relief' ? ['#fffaf0', '#8f7f63', '#ffffff'] : [])])].map(c => c.toLowerCase());

function staticChecks(name, svg) {
  const out = [], root = svg.match(/<svg[^>]*>/)?.[0] || '';
  if (!/role="img"/.test(root) || !/aria-label="[^"]{12,}"/.test(root)) out.push(['F8', '根元素要有 role="img" 和一句完整的 aria-label']);
  const extra = (root.match(/data-extra-colors="([^"]*)"/)?.[1] || '').toLowerCase().split(/\s+/);
  const used = new Set([...svg.matchAll(/(?:fill|stroke|stop-color|color|flood-color)="(#[0-9a-fA-F]{3,8})"/g)].map(m => m[1].toLowerCase()));
  const bad = [...used].filter(c => !PALETTE.includes(c) && !extra.includes(c));
  if (bad.length) out.push(['F6', `配色之外的颜色 ${bad.join(' ')}`]);
  const pre = name.replace(/[^a-z0-9]/gi, '');
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).filter(i => !i.startsWith(pre));
  if (ids.length) out.push(['F7', `id 没带前缀 ${pre}-:${ids.slice(0, 4).join(' ')}`]);
  return out;
}

const inPage = () => {
  const svg = document.querySelector('svg'), vb = svg.viewBox.baseVal, out = [];
  const M = svg.getScreenCTM().inverse(), X0 = vb.x, Y0 = vb.y, X1 = vb.x + vb.width, Y1 = vb.y + vb.height;
  const box = el => { const r = el.getBoundingClientRect(); const a = new DOMPoint(r.left, r.top).matrixTransform(M), b = new DOMPoint(r.right, r.bottom).matrixTransform(M); return { l: a.x, t: a.y, r: b.x, b: b.y }; };
  const all = [...svg.querySelectorAll('*')].filter(e => !e.closest('defs')), order = new Map(all.map((e, i) => [e, i]));
  const vis = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.02; };
  const texts = all.filter(e => e.tagName === 'text' && e.textContent.trim() && vis(e)).map(e => {
    const b = box(e), fs = parseFloat(getComputedStyle(e).fontSize) * Math.hypot(e.getCTM().a, e.getCTM().b) / Math.hypot(svg.getScreenCTM().a, svg.getScreenCTM().b);
    const h = b.b - b.t, rot = Math.abs(e.getCTM().b) > 0.01;
    // 行框比字形高,上下各收一截再比
    return { e, s: e.textContent.trim().slice(0, 46), l: b.l, r: b.r, t: rot ? b.t : b.t + h * 0.2, b: rot ? b.b : b.b - h * 0.2, fs, ok: e.getAttribute('data-ok') || '' };
  });
  // F1
  for (const t of texts) if (t.l < X0 - 0.5 || t.r > X1 + 0.5 || t.t < Y0 - 0.5 || t.b > Y1 + 0.5) out.push(['F1', `文字出界「${t.s}」 x ${t.l.toFixed(0)}–${t.r.toFixed(0)} / 画布 ${X0}–${X1}`]);
  const shapes = all.filter(e => ['rect', 'circle', 'path', 'line', 'ellipse', 'polyline', 'polygon'].includes(e.tagName) && vis(e) && !e.closest('[clip-path]'));
  let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
  for (const s of shapes) {
    let g; try { g = s.getBBox(); } catch { continue; }
    if (s.tagName === 'rect' && g.width >= vb.width - 1 && g.height >= vb.height - 1) continue;
    const m = svg.getScreenCTM().inverse().multiply(s.getScreenCTM()), P = [[g.x, g.y], [g.x + g.width, g.y], [g.x, g.y + g.height], [g.x + g.width, g.y + g.height]].map(p => new DOMPoint(...p).matrixTransform(m));
    const l = Math.min(...P.map(p => p.x)), r = Math.max(...P.map(p => p.x)), t = Math.min(...P.map(p => p.y)), b = Math.max(...P.map(p => p.y));
    if (l < X0 - 1 || t < Y0 - 1 || r > X1 + 1 || b > Y1 + 1) out.push(['F1', `图形出界 <${s.tagName}> x ${l.toFixed(0)}–${r.toFixed(0)} y ${t.toFixed(0)}–${b.toFixed(0)} / 画布 ${vb.width}×${vb.height}`]);
    L = Math.min(L, l); T = Math.min(T, t); R = Math.max(R, r); B = Math.max(B, b);
  }
  for (const t of texts) { L = Math.min(L, t.l); T = Math.min(T, t.t); R = Math.max(R, t.r); B = Math.max(B, t.b); }
  const gap = { 左: L - X0, 上: T - Y0, 右: X1 - R, 下: Y1 - B };
  for (const [k, v] of Object.entries(gap)) if (v > 64) out.push(['F9', `${k}边空了 ${v.toFixed(0)}px`]);
  // F2
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j]; if (a.ok.includes('overlap') || b.ok.includes('overlap')) continue;
    const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (ox > 1 && oy > 1) out.push(['F2', `「${a.s}」压着「${b.s}」 重叠 ${ox.toFixed(0)}×${oy.toFixed(0)}`]);
  }
  // F3
  const boxes = all.filter(e => e.hasAttribute('data-box')).map(e => ({ e, ...box(e) }));
  // 柔影会把 getBoundingClientRect 撑大?不会:它只量几何,不含 filter。
  for (const t of texts) {
    const cx = (t.l + t.r) / 2, cy = (t.t + t.b) / 2, start = t.l + 2;
    const inside = boxes.filter(b => cy > b.t && cy < b.b && ((cx > b.l && cx < b.r) || (start > b.l && start < b.r)) && order.get(b.e) < order.get(t.e));
    if (!inside.length) continue;
    const b = inside.sort((p, q) => (p.r - p.l) * (p.b - p.t) - (q.r - q.l) * (q.b - q.t))[0];
    if (t.l < b.l + 3 || t.r > b.r - 3) out.push(['F3', `「${t.s}」撑出卡片 ${Math.max(b.l - t.l, t.r - b.r).toFixed(0)}px(卡宽 ${(b.r - b.l).toFixed(0)})`]);
    if (t.t < b.t || t.b > b.b) out.push(['F3', `「${t.s}」上下撑出卡片`]);
  }
  // F4:沿线取点,落进字框、而且字和线之间没有实底盖住线的,算穿过
  const solids = all.filter(e => ['rect', 'circle', 'path'].includes(e.tagName) && vis(e) && !['none', 'transparent'].includes(getComputedStyle(e).fill) && +(getComputedStyle(e).fillOpacity || 1) > 0.6 && +getComputedStyle(e).opacity > 0.9);
  const strokes = shapes.filter(e => ['path', 'line', 'polyline'].includes(e.tagName) && getComputedStyle(e).stroke !== 'none' && +getComputedStyle(e).strokeOpacity > 0.3 && +getComputedStyle(e).opacity > 0.3);
  const hit = new Set();
  for (const s of strokes) {
    let len; try { len = s.getTotalLength(); } catch { continue; }
    const m = svg.getScreenCTM().inverse().multiply(s.getScreenCTM()), g = s.getBBox();
    const q = [[g.x, g.y], [g.x + g.width, g.y + g.height]].map(p => new DOMPoint(...p).matrixTransform(m));
    const near = texts.filter(t => !t.ok.includes('line') && t.l < Math.max(q[0].x, q[1].x) + 1 && t.r > Math.min(q[0].x, q[1].x) - 1 && t.t < Math.max(q[0].y, q[1].y) + 1 && t.b > Math.min(q[0].y, q[1].y) - 1);
    if (!near.length) continue;
    const step = Math.max(2, len / 1500);
    for (let d = 0; d <= len; d += step) {
      const p0 = s.getPointAtLength(d), p = new DOMPoint(p0.x, p0.y).matrixTransform(m);
      for (const t of near) {
        if (p.x < t.l + 1.5 || p.x > t.r - 1.5 || p.y < t.t + 1.5 || p.y > t.b - 1.5) continue;
        const key = order.get(s) + '/' + order.get(t.e); if (hit.has(key)) continue;
        const covered = solids.some(c => { const o = order.get(c); if (o <= order.get(s) || o >= order.get(t.e)) return false; const k = c.getScreenCTM().inverse().multiply(svg.getScreenCTM()); return c.isPointInFill(new DOMPoint(p.x, p.y).matrixTransform(k)); });
        if (covered) continue;
        hit.add(key); out.push(['F4', `线从「${t.s}」上穿过,在 (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`]);
      }
    }
  }
  // F10:字的左、中、右三个点,有两个以上被后画的实心图形盖住就算
  for (const t of texts) {
    if (t.ok.includes('cover')) continue;
    const y = (t.t + t.b) / 2, pts = [0.12, 0.5, 0.88].map(k => new DOMPoint(t.l + (t.r - t.l) * k, y).matrixTransform(svg.getScreenCTM()));
    for (const c of solids) { if (order.get(c) < order.get(t.e) || t.e.contains(c)) continue; const k = c.getScreenCTM().inverse(); const n = pts.filter(q => c.isPointInFill(q.matrixTransform(k))).length; if (n >= 2) { out.push(['F10', `「${t.s}」被后画的 <${c.tagName}> 盖住`]); break; } }
  }
  // F11:只管没描边、成排出现的;描边够清楚的、单个的明暗面不算
  const lumOf = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const solid = all.filter(e => ['rect', 'circle', 'ellipse', 'path'].includes(e.tagName) && vis(e)).map(e => { const s = getComputedStyle(e); return { e, fill: s.fill, op: +s.opacity * +(s.fillOpacity || 1), st: s.stroke !== 'none' && parseFloat(s.strokeWidth) > .4 ? s.stroke : null }; }), rows = new Map();
  solid.forEach((a, i) => {
    if (!/^rgb\(/.test(a.fill) || a.op < .8) return; const r = a.e.getBoundingClientRect(); if (r.width < 9 || r.height < 7) return;
    const at = (q, x, y) => q.e.isPointInFill(new DOMPoint(x, y).matrixTransform(q.e.getScreenCTM().inverse())), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!at(a, x, y)) return;
    let bg = null; for (let j = i - 1; j >= 0 && !bg; j--) if (solid[j].op >= .8 && solid[j].fill !== 'none' && at(solid[j], x, y)) bg = solid[j];
    if (!bg || !/^rgb\(/.test(bg.fill) || lumOf(bg.fill) > .18 || (a.st && ratio(a.st, bg.fill) >= 1.35)) return; const c = ratio(a.fill, bg.fill);
    if (c > 1.001 && c < 1.35) { const k = a.fill + bg.fill + Math.round(r.width / 6) + '/' + Math.round(r.height / 6); rows.set(k, [(rows.get(k)?.[0] || 0) + 1, c, `${Math.round(r.width)}×${Math.round(r.height)}`]); }
  });
  for (const [n, c, sz] of rows.values()) if (n >= 4) out.push(['F11', `深色底上 ${n} 个 ${sz} 的图形和底色对比只有 ${c.toFixed(2)}`]);
  // F5
  for (const t of texts) if (t.fs < 12.45) out.push(['F5', `「${t.s}」只有 ${t.fs.toFixed(1)}px`]);
  return out;
};

async function run(items) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 } }), res = [];
  for (const { name, svg } of items) {
    const w = +(svg.match(/viewBox="([^"]+)"/)?.[1].split(/[\s,]+/)[2] || 1120);
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block;width:${w}px;height:auto}*{animation:none!important}</style>${svg.replace(/<\?xml[^>]*>/, '')}`);
    res.push({ name, issues: [...staticChecks(name, svg), ...await p.evaluate(inPage)] });
  }
  await b.close(); return res;
}
const isWarn = c => c === 'F9';
function report(res) {
  let bad = 0, warn = 0;
  for (const { name, issues } of res) for (const [c, m] of issues) { console.log(`${isWarn(c) ? '提醒' : '缺陷'} ${c} ${name}: ${m}`); isWarn(c) ? warn++ : bad++; }
  console.log(`查了 ${res.length} 张:${bad} 处缺陷,${warn} 处提醒`);
  return bad;
}

async function selfTest() {
  const wrapSvg = (b, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" font-family="Helvetica" role="img" aria-label="self test drawing for the checker"${extra}><rect width="400" height="200" fill="#ffffff"/><rect x="10" y="10" width="380" height="180" fill="#f5f5f7"/>${b}</svg>`;
  const T = (x, y, s, a = '') => `<text x="${x}" y="${y}" font-size="13" fill="#1d1d1f"${a}>${s}</text>`;
  const cases = [
    ['F1', wrapSvg(T(360, 60, 'this runs off the right edge')), wrapSvg(T(60, 60, 'this stays inside'))],
    ['F1', wrapSvg('<circle cx="396" cy="50" r="20" fill="#0066cc"/>'), wrapSvg('<circle cx="300" cy="50" r="20" fill="#0066cc"/>')],
    ['F1', wrapSvg(T(300, 60, 'fits at zero, cut here')).replace('0 0 400 200', '-20 0 400 200'), wrapSvg(T(200, 60, 'inside a shifted box')).replace('0 0 400 200', '0 5 400 190')],
    ['F2', wrapSvg(T(60, 60, 'first label') + T(90, 62, 'second label')), wrapSvg(T(60, 60, 'first label') + T(60, 84, 'second label'))],
    ['F3', wrapSvg('<rect x="40" y="40" width="80" height="40" fill="#ffffff" data-box="1"/>' + T(50, 64, 'far too long for that card')), wrapSvg('<rect x="40" y="40" width="200" height="40" fill="#ffffff" data-box="1"/>' + T(50, 64, 'far too long for that card'))],
    ['F4', wrapSvg('<path d="M20,60 H300" stroke="#aeaeb2" fill="none"/>' + T(100, 64, 'struck through')), wrapSvg('<path d="M20,60 H300" stroke="#aeaeb2" fill="none"/><rect x="90" y="48" width="110" height="24" fill="#ffffff"/>' + T(100, 64, 'struck through'))],
    ['F5', wrapSvg(T(60, 60, 'tiny').replace('"13"', '"10"')), wrapSvg(T(60, 60, 'fine'))],
    ['F6', wrapSvg('<rect x="30" y="30" width="20" height="20" fill="#d97757"/>'), wrapSvg('<rect x="30" y="30" width="20" height="20" fill="#d97757"/>', ' data-extra-colors="#d97757"')],
    ['F7', wrapSvg('<g id="arrow"></g>'), wrapSvg('<g id="t-arrow"></g>')],
    ['F8', wrapSvg('').replace(' role="img"', ''), wrapSvg('')],
    ['F10', wrapSvg(T(60, 60, 'now you see it') + '<rect x="50" y="40" width="160" height="30" fill="#0066cc"/>'), wrapSvg('<rect x="50" y="40" width="160" height="30" fill="#e8e8ed"/>' + T(60, 60, 'now you see it'))],
    ['F11', wrapSvg('<rect x="20" y="40" width="300" height="60" fill="#1d1d1f"/>' + [0, 1, 2, 3].map(i => `<rect x="${40 + i * 40}" y="50" width="20" height="40" fill="#2c2c2e"/>`).join('')), wrapSvg('<rect x="20" y="40" width="300" height="60" fill="#1d1d1f"/>' + [0, 1, 2, 3].map(i => `<rect x="${40 + i * 40}" y="50" width="20" height="40" fill="#6e6e73"/>`).join(''))],
    ['F9', wrapSvg('').replace('width="380"', 'width="200"'), wrapSvg('')],
  ];
  const res = await run(cases.flatMap(([, bad, good]) => [{ name: 't', svg: bad }, { name: 't', svg: good }]));
  let fail = 0;
  cases.forEach(([c], i) => {
    const hitBad = res[i * 2].issues.some(x => x[0] === c), hitGood = res[i * 2 + 1].issues.filter(x => x[0] === c);
    const ok = hitBad && !hitGood.length; if (!ok) fail++;
    console.log(`${ok ? '过' : '没过'} ${c} 坏图${hitBad ? '报了' : '没报'} · 好图${hitGood.length ? '误报:' + hitGood[0][1] : '没报'}`);
  });
  console.log(fail ? `自测 ${fail} 条没过` : `自测 ${cases.length} 条全过`);
  return fail;
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) process.exit(await selfTest() ? 1 : 0);
let files = args.filter(a => !a.startsWith('--'));
if (args.includes('--lib')) { const own = THEME === 'apple' ? null : await import(`../../${THEME}-design/scripts/build_figures.mjs`); files = (await (own || { loadFigures }).loadFigures()).map(f => join(LIB, f.name + '.svg')); }   // 每套收哪些图,由它自己的 build_figures 说了算
if (!files.length) { console.error('用法:check_figures.mjs <a.svg …> | --lib | --self-test'); process.exit(2); }
process.exit(report(await run(files.map(f => ({ name: basename(f, '.svg'), svg: readFileSync(resolve(f), 'utf8') })))) ? 1 : 0);
