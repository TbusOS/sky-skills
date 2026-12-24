#!/usr/bin/env node
// apple-design 图集页的生成脚本 → demos/apple-design/diagrams.html
//
//   node site/apple-design/diagrams/build.mjs           # 生成
//   node site/apple-design/diagrams/build.mjs --check   # 和现有页面逐字节比对,不写
//
// 图从 skills/apple-design/templates/diagrams/ 原样读进来;说明文字两个来源:
//   · 有源码的图    skills/apple-design/figures/*.mjs 里的 tag / cap
//   · 早先手写的图  同目录 legacy.json
// 张数、每组几张、手机上图该留多宽,全部现算,页面里没有手填的数。
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFigures, render } from '../../../skills/apple-design/scripts/build_figures.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../../..');
const LIB = join(ROOT, 'skills/apple-design/templates/diagrams'), OUT = join(ROOT, 'demos/apple-design/diagrams.html');

// ── 分组。from:整份源码文件都归这组;also:早先手写的图归到哪组 ────────────────
const SECTIONS = [
  { id: 'product', from: ['product'], also: ['timeline'], en: 'Product and business', zh: '产品和经营', noteEn: 'Choosing an option, taking a quote apart, planning a visit, telling people what happened this week.', noteZh: '选方案、拆报价、排拜访、讲清这一周做了什么。' },
  { id: 'screens', from: ['data-ui'], also: ['device-mock'], en: 'Data and screens', zh: '数据和界面', noteEn: 'Numbers that make one point each, and screens that look like screens.', noteZh: '一张图只说一个数的意思；界面图要像真的界面。' },
  { id: 'structure', from: ['structure'], also: [], en: 'Mechanical and industrial design', zh: '结构和工业设计', noteEn: 'Drawings a mechanical engineer makes every week, from three views to tooling trials. Dimensions, torque and strain are computed in the source.', noteZh: '结构工程师每周都在画的图，从三视图到试模。尺寸、扭矩、应变都在源码里算出来。' },
  { id: 'hardware', from: ['hardware'], also: ['power-sequence', 'soc-block', 'bus-fabric', 'register-bitfield', 'hw-timing-waveform', 'system-topology', 'die-floorplan', 'datapath', 'interconnect-map'], en: 'Electronics', zh: '硬件电路', noteEn: 'Power, clocks, layout, signal and heat. Waveforms and curves come from formulas, not from the hand.', noteZh: '电源、时钟、布局、信号和散热。波形和曲线是按公式算的，不是手描的。' },
  { id: 'software', from: ['software'], also: ['architecture', 'deployment', 'sequence', 'state-machine', 'flow', 'hierarchy', 'function-flowchart', 'build-pipeline', 'call-graph', 'call-site-locator', 'terminal-annotated', 'algorithm-ringbuffer'], en: 'Software and agents', zh: '软件和 AI agent', noteEn: 'Structure, flow, failure and cost, for services and for the agents that now write them.', noteZh: '结构、流程、故障和开销：画服务，也画现在帮着写服务的 agent。' },
  { id: 'kernel', from: ['memory-display'], also: ['address-map', 'protocol-stack', 'packet-encap', 'struct-graph', 'call-stack', 'runtime-timeline', 'sched-timeline', 'multicore-calls', 'frame-pipeline', 'glyphs'], en: 'Kernel, memory and display', zh: '内核、内存和显示', noteEn: 'Where the bytes live, who moves them, and what the panel sees at the end.', noteZh: '字节在哪、谁在搬、屏幕最后看到什么。' },
  { id: 'inside', from: ['inside'], also: [], en: 'Looking inside', zh: '看进里面去', noteEn: 'Cut it, open it, pull it apart, zoom in. The last one is a stepper you can click.', noteZh: '切开、打开、拆散、放大。最后一张是可以点的步进图。' },
  { id: 'judgement', from: ['judgement'], also: [], en: 'Judgement and coverage', zh: '判断和覆盖', noteEn: 'Which path is blocked where, what no check catches, and where the findings went.', noteZh: '哪条路被哪一关拦下、哪种问题没人查、查出来的都去哪了。' },
];

const figs = await loadFigures(), legacy = JSON.parse(readFileSync(join(HERE, 'legacy.json'), 'utf8'));
const byName = new Map([...legacy.map(l => [l.name, { ...l, legacy: true }]), ...figs.map(f => [f.name, f])]);
const read = n => readFileSync(join(LIB, n + '.svg'), 'utf8').replace(/<\?xml[^>]*>\s*/, '').trim();
for (const f of figs) if (!existsSync(join(LIB, f.name + '.svg')) || readFileSync(join(LIB, f.name + '.svg'), 'utf8') !== render(f)) throw new Error(`${f.name}.svg 和源码对不上,先跑 skills/apple-design/scripts/build_figures.mjs`);

const placed = new Set();
const groups = SECTIONS.map(s => {
  const names = [...figs.filter(f => s.from.includes(f.group)).map(f => f.name), ...s.also];
  for (const n of names) { if (!byName.has(n)) throw new Error(`分组 ${s.id} 里的 ${n} 没有说明文字`); if (placed.has(n)) throw new Error(`${n} 分到了两组`); placed.add(n); }
  return { ...s, names };
});
const files = readdirSync(LIB).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4)), lost = files.filter(n => !placed.has(n));
if (lost.length) throw new Error('没分组的图:' + lost.join(' '));
const stepper = existsSync(join(LIB, 'stepper.html')) ? readFileSync(join(LIB, 'stepper.html'), 'utf8') : null;
const N = placed.size + (stepper ? 1 : 0);

// 手机上图不缩小、改成左右拖:最小的字按 9px 算出图的宽度
const panW = svg => { const w = +svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/)[2], m = Math.min(...[...svg.matchAll(/font-size="([\d.]+)"/g)].map(x => +x[1]), 16); return Math.ceil(w * 9.1 / m / 10) * 10; };
const T = (en, zh) => `<span class="lang-en">${en}</span><span class="lang-zh">${zh}</span>`;
const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const attr = s => plain(s).replace(/"/g, '&quot;').toLowerCase();

const figure = n => {
  const f = byName.get(n), svg = read(n);
  return `<figure class="gal-fig" id="fig-${n}" data-find="${attr([n, f.tag.en, f.tag.zh, f.cap.en, f.cap.zh].join(' '))}">
<div class="apple-scroll" style="--pan-w:${panW(svg)}px" tabindex="0" role="group" aria-label="${plain(f.tag.en).replace(/"/g, '&quot;')}">${svg}</div>
<figcaption class="gal-cap"><div class="gal-cap-text"><h3 class="gal-tag">${T(f.tag.en, f.tag.zh)}</h3><p>${T(f.cap.en, f.cap.zh)}</p></div>
<div class="gal-act"><code>${n}.svg</code><button type="button" class="gal-copy" data-copy-svg>${T('Copy SVG', '复制 SVG')}</button><a class="gal-copy" href="../../skills/apple-design/templates/diagrams/${n}.svg" target="_blank" rel="noopener">${T('Open file', '打开文件')}</a></div></figcaption>
</figure>`;
};
const stepperFig = () => `<div class="gal-fig gal-step" id="fig-stepper" data-find="stepper interactive steps 步进 可点">
${stepper.replace(/^<!--[\s\S]*?-->\s*/, '')}
<div class="gal-cap"><div class="gal-cap-text"><h3 class="gal-tag">${T('Stepper · one picture, one highlight at a time', '步进图 · 底图不动，一次点亮一处')}</h3><p>${T('Click a step or use the arrow keys. The drawing never moves; only the highlight does, so the reader keeps their place.', '点步骤，或者按左右方向键。图一直不动，动的只有高亮，看的人一直知道自己看到哪了。')}</p></div><div class="gal-act"><code>stepper.html</code><a class="gal-copy" href="https://github.com/TbusOS/sky-skills/blob/main/skills/apple-design/templates/diagrams/stepper.html" target="_blank" rel="noopener">${T('Source', '源码')}</a></div></div>
</div>`;

const count = g => g.names.length + (g.id === 'inside' && stepper ? 1 : 0);

// 首屏演示:同一张剖面,蓝色换个地方,这张图说的事就换一件
const HERO = [
  ['fit', 'Fit', '装配', 'It fits, with 0.6 mm to spare.', '装得下，还剩 0.6 mm。'],
  ['heat', 'Heat', '散热', 'All the heat comes from here.', '热全是从这里来的。'],
  ['colour', 'Colour', '颜色', 'A new colour changes one part.', '换个颜色，只换这一件。'],
];
const hero = `<div class="hx" data-on="fit">
  <svg viewBox="0 0 560 300" role="img" aria-label="Section through a flat device: display on top, sensor, processor and battery inside, a shell around them. One part at a time turns blue." data-allow-shrink>
    <path class="p-colour" d="M22,96 V196 Q22,232 58,232 H502 Q538,232 538,196 V96 H522 V194 Q522,216 500,216 H60 Q38,216 38,194 V96 Z"/>
    <rect class="ink" x="22" y="62" width="516" height="26" rx="8"/>
    <rect class="p-fit" x="46" y="94" width="468" height="9" rx="3"/>
    <rect class="g2" x="46" y="109" width="150" height="98" rx="10"/>
    <rect class="g3" x="206" y="193" width="158" height="14" rx="4"/>
    <rect class="p-heat" x="236" y="157" width="82" height="32" rx="6"/>
    <rect class="g2" x="374" y="131" width="140" height="76" rx="12"/>
    <g class="g-fit"><path d="M549,66 V93 M549,131 V104"/><path d="M545,87 L549,94 L553,87 Z M545,110 L549,103 L553,110 Z"/></g>
    <g class="g-heat"><path d="M256,148 V118 M277,148 V110 M298,148 V118"/><path d="M252,120 L256,112 L260,120 Z M273,112 L277,104 L281,112 Z M294,120 L298,112 L302,120 Z"/></g>
    <path class="g-colour" d="M60,250 H500"/>
  </svg>
  <p class="hx-say" aria-live="polite">${HERO.map(([k, , , en, zh]) => `<span data-say="${k}">${T(en, zh)}</span>`).join('')}</p>
  <div class="hx-seg" role="group" aria-label="Move the blue">${HERO.map(([k, en, zh], i) => `<button type="button" data-to="${k}" aria-pressed="${!i}">${T(en, zh)}</button>`).join('')}</div>
</div>`;

// 分组格子上的小图,每个一处蓝
const GLYPH = {
  product: '<path d="M4,52 V36 h12 v16 z M24,52 V24 h12 v28 z M64,52 V6 h12 v46 z"/><path class="b" d="M44,52 V14 h12 v38 z"/>',
  screens: '<rect x="2" y="6" width="76" height="46" rx="7"/><path d="M2,18 H78"/><path class="s" d="M12,42 L28,32 L42,37 L68,24"/>',
  structure: '<rect x="14" y="18" width="52" height="34" rx="6"/><path class="s" d="M14,8 H66 M14,4 V12 M66,4 V12"/>',
  hardware: '<path d="M2,44 H14 V26 H28 V44 H42 V26 H56 V44 H78"/><path class="s" d="M14,14 H56 M14,8 V20 M56,8 V20"/>',
  software: '<circle cx="14" cy="12" r="6"/><circle cx="14" cy="46" r="6"/><path d="M14,18 V40"/><circle class="b" cx="60" cy="22" r="6"/><path class="s" d="M60,28 C60,42 36,38 20,44"/>',
  kernel: '<rect x="2" y="18" width="76" height="24" rx="5"/><path d="M22,18 V42 M56,18 V42"/><rect class="b" x="22" y="18" width="34" height="24"/>',
  inside: '<path d="M40,2 L70,13 L40,24 L10,13 Z"/><path d="M10,41 L40,52 L70,41 L40,30 Z"/><path class="s" d="M10,27 L40,38 L70,27 L40,16 Z"/>',
  judgement: '<circle cx="12" cy="14" r="5"/><circle cx="40" cy="14" r="5"/><circle cx="68" cy="14" r="5"/><circle cx="12" cy="42" r="5"/><circle class="b" cx="40" cy="42" r="5"/><circle cx="68" cy="42" r="5"/>',
};

const page = `<!doctype html>
<html lang="en" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${N} figures · apple-design diagram gallery</title>
<meta name="description" content="${N} figures in the apple-design language for product, software, electronics and mechanical work: greyscale structure and one blue. Copy any of them.">
<meta property="og:title" content="${N} figures · apple-design diagram gallery">
<meta property="og:description" content="Quotes, trade-offs, power trees, eye diagrams, tolerance stacks, agent loops: greyscale structure and one blue. Copy any of them.">
<meta property="og:type" content="website">
<link rel="stylesheet" href="../../skills/apple-design/assets/fonts.css">
<link rel="stylesheet" href="../../skills/apple-design/assets/apple.css">
<style>
  html { scroll-behavior: smooth; }
  html[data-lang="en"] .lang-zh, html[data-lang="zh"] .lang-en { display: none !important; }
  html[data-lang="zh"] body, html[data-lang="zh"] p, html[data-lang="zh"] li, html[data-lang="zh"] h1, html[data-lang="zh"] h2, html[data-lang="zh"] h3 { font-family: "PingFang SC", "Noto Sans SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; }
  .wrap { width: min(1240px, 100% - 40px); margin: 0 auto; }
  .lang-toggle { background: transparent; border: 1px solid var(--apple-divider); color: var(--apple-text); font: 500 13px var(--font-display); padding: 5px 11px; border-radius: 980px; cursor: pointer; }
  .lang-toggle:hover { background: #f5f5f7; }
  .hero { padding: 84px 0 56px; }
  .hero-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 520px); gap: 64px; align-items: center; }
  .hero h1 { font-family: var(--font-display); font-size: clamp(44px, 6vw, 80px); font-weight: 600; letter-spacing: -0.03em; line-height: 1.05; margin: 0 0 24px; }
  .hx { background: #f5f5f7; border-radius: 32px; padding: 34px 36px 28px; text-align: center; }
  .hx svg { display: block; width: 100%; height: auto; } .hx svg * { transition: fill .45s, stroke .45s, opacity .45s; }
  .hx .ink { fill: #1d1d1f; } .hx .g2 { fill: #d2d2d7; } .hx .g3 { fill: #6e6e73; } .hx .p-colour, .hx .p-heat { fill: #aeaeb2; } .hx .p-fit { fill: #ffffff; }
  .hx .g-fit path, .hx .g-heat path, .hx .g-colour { stroke: #0066cc; stroke-width: 2.4; fill: #0066cc; stroke-linecap: round; } .hx .g-fit, .hx .g-heat, .hx .g-colour { opacity: 0; } .hx .g-colour { fill: none; stroke-width: 4; }
  .hx[data-on="fit"] .p-fit, .hx[data-on="heat"] .p-heat, .hx[data-on="colour"] .p-colour { fill: #0066cc; }
  .hx[data-on="fit"] .g-fit, .hx[data-on="heat"] .g-heat, .hx[data-on="colour"] .g-colour { opacity: 1; }
  .hx-say { font: 600 23px/1.3 var(--font-display); letter-spacing: -0.01em; margin: 4px 0 22px; color: var(--apple-text); min-height: 1.3em; } .hx-say [data-say] { display: none; }
  .hx[data-on="fit"] [data-say="fit"], .hx[data-on="heat"] [data-say="heat"], .hx[data-on="colour"] [data-say="colour"] { display: inline; }
  .hx-seg { display: inline-flex; background: #e8e8ed; border-radius: 980px; padding: 3px; } .hx-seg button { border: 0; background: none; font: 500 15px/1 var(--font-text); color: var(--apple-text); padding: 10px 20px; border-radius: 980px; cursor: pointer; } .hx-seg button[aria-pressed="true"] { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.14); } .hx-seg button:focus-visible { outline: 3px solid var(--apple-link); outline-offset: 2px; }
  .hero h1 em { font-style: normal; color: var(--apple-link); }
  .hero .lede { font-size: 21px; line-height: 1.5; color: var(--apple-text-secondary); max-width: 40em; margin: 0; }
  .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 52px 0 0; padding: 0; list-style: none; }
  .tiles a { display: flex; flex-direction: column; justify-content: space-between; min-height: 148px; box-sizing: border-box; padding: 22px 24px; border-radius: 24px; background: #f5f5f7; color: var(--apple-text); text-decoration: none; transition: background .24s; }
  .tiles a:hover { background: #e8e8ed; }
  .tiles a:focus-visible, .gal-copy:focus-visible, .find input:focus-visible, .idx a:focus-visible { outline: 3px solid var(--apple-link); outline-offset: 2px; }
  .tiles b { font: 600 19px/1.25 var(--font-display); letter-spacing: -0.01em; } html[data-lang="zh"] .tiles b { font-family: inherit; }
  .tl { display: flex; align-items: flex-end; justify-content: space-between; } .tl svg { width: 72px; height: 50px; overflow: visible; fill: none; stroke: #aeaeb2; stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; } .tl .b { fill: #0066cc; stroke: #0066cc; } .tl .s { stroke: #0066cc; }
  .tiles i { font: 600 40px/1 var(--font-display); letter-spacing: -0.03em; font-style: normal; }
  .bar { position: sticky; top: 44px; z-index: 20; background: rgba(255,255,255,.86); -webkit-backdrop-filter: saturate(1.8) blur(20px); backdrop-filter: saturate(1.8) blur(20px); border-bottom: 1px solid var(--apple-divider); }
  .bar .wrap { display: flex; align-items: center; gap: 22px; padding: 10px 0; }
  .bar nav { display: flex; gap: 20px; overflow-x: auto; flex: 1; scrollbar-width: none; } .bar nav::-webkit-scrollbar { display: none; }
  .bar nav a { white-space: nowrap; font-size: 14px; color: var(--apple-text-secondary); text-decoration: none; padding: 6px 0; } .bar nav a:hover, .bar nav a[aria-current] { color: var(--apple-text); } .bar nav a[aria-current] { font-weight: 600; }
  .find { position: relative; flex: 0 0 230px; } .find input { width: 100%; box-sizing: border-box; font: 400 15px var(--font-text); padding: 8px 14px; border: 1px solid transparent; border-radius: 980px; background: #ececf0; color: var(--apple-text); } .find input::placeholder { color: #636366; }
  .grp { padding: 88px 0 72px; scroll-margin-top: 60px; } .grp:nth-of-type(odd) { background: #f5f5f7; }
  .grp h2 { font-family: var(--font-display); font-size: clamp(32px, 4.4vw, 48px); font-weight: 600; letter-spacing: -0.02em; line-height: 1.1; margin: 0; }
  .grp .note { font-size: 19px; line-height: 1.5; color: var(--apple-text-secondary); max-width: 42em; margin: 14px 0 26px; }
  .idx { columns: 4 220px; column-gap: 28px; margin: 0 0 40px; padding: 0; list-style: none; } .idx li { break-inside: avoid; margin: 0 0 8px; font-size: 14px; line-height: 1.4; } .idx a { color: var(--apple-link); text-decoration: none; } .idx a:hover { text-decoration: underline; }
  .gal-fig { box-sizing: border-box; background: #fff; border-radius: 28px; padding: 34px 36px 28px; margin: 0 0 28px; scroll-margin-top: 116px; }
  .grp:nth-of-type(even) .gal-fig { box-shadow: 0 0 0 1px var(--apple-divider); }
  .gal-fig .apple-scroll > svg { display: block; width: 100%; height: auto; }
  .gal-cap { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; margin-top: 24px; padding-top: 20px; border-top: 1px solid #e8e8ed; }
  .gal-cap-text { max-width: 720px; } .gal-cap-text p { font-size: 15px; line-height: 1.6; color: var(--apple-text-secondary); margin: 0; }
  .gal-tag { font: 600 17px/1.4 var(--font-display); margin: 0 0 6px; color: var(--apple-text); }
  .gal-act { display: flex; align-items: center; gap: 10px; flex-shrink: 0; } .gal-act code { font: 400 13px var(--font-mono); color: var(--apple-text-secondary); margin-right: 4px; background: none; padding: 0; }
  .gal-copy { background: #fff; border: 1px solid var(--apple-divider); color: var(--apple-text); font: 500 13px/1.2 var(--font-display); padding: 8px 15px; border-radius: 980px; cursor: pointer; white-space: nowrap; text-decoration: none; } .gal-copy:hover { background: #f5f5f7; }
  .gal-step > figure { margin: 0; }
  .none { display: none; font-size: 19px; color: var(--apple-text-secondary); padding: 88px 0 200px; } body.is-empty .none { display: block; }
  [hidden] { display: none !important; }
  footer { border-top: 1px solid var(--apple-divider); padding: 40px 0 64px; } footer .wrap { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; } footer p { font-size: 14px; line-height: 1.6; color: var(--apple-text-secondary); margin: 0; max-width: 46em; } footer .links { display: flex; gap: 24px; flex-wrap: wrap; font-size: 14px; }
  @media (max-width: 1000px) { .hero-top { grid-template-columns: 1fr; gap: 40px; } .hx { max-width: 560px; } .tiles { grid-template-columns: repeat(2, 1fr); } .gal-cap { flex-direction: column; align-items: flex-start; gap: 16px; } .gal-act { flex-wrap: wrap; } }
  @media (max-width: 734px) { .apple-nav-inner > div { display: none; } .hx { padding: 24px 18px 22px; border-radius: 24px; } .hx-say { font-size: 19px; } .tl svg { width: 56px; height: 40px; } .hero { padding: 48px 0 40px; } .hero h1 { font-size: 44px !important; } .hero .lede { font-size: 18px; } .tiles a { min-height: 118px; padding: 18px; border-radius: 20px; } .tiles b { font-size: 16px; } .tiles i { font-size: 32px; } .bar { top: 0; } .bar .wrap { flex-direction: column; align-items: stretch; gap: 8px; } .find { flex: none; } .gal-fig { padding: 20px 16px; border-radius: 20px; } .grp { padding: 56px 0 40px; scroll-margin-top: 110px; } .gal-fig { scroll-margin-top: 160px; } }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
</style>
</head>
<body>

<nav class="apple-nav"><div class="apple-nav-inner">
  <a href="../../index.html" style="font-weight:600;">Sky Skills</a>
  <div>
    <a href="index.html">${T('apple-design', 'apple-design')}</a>
    <a href="explainer.html">${T('Explainer', '讲解页范例')}</a>
    <a href="motion.html">${T('Motion lab', '交互实验室')}</a>
    <a href="../anthropic-design/diagrams.html">${T('anthropic gallery', 'anthropic 图集')}</a>
  </div>
  <button type="button" class="lang-toggle" aria-label="Switch language">中 / EN</button>
</div></nav>

<header class="hero"><div class="wrap">
  <div class="hero-top"><div>
  <h1>${T(`Quiet drawings.<br><em>One blue.</em>`, `安静的图，<br><em>一处蓝。</em>`)}</h1>
  <p class="lede">${T(`${N} figures for the things engineers and product people draw every week. Grey carries the structure, one blue carries the point, and the title says what the point is. Copy one, change the words, keep the drawing.`, `${N} 张图，画的是工程师和做产品的人每周都要画的东西。灰阶负责结构，唯一的蓝负责要说的那件事，标题直接把这件事写出来。拿一张，换掉字，图还能用。`)}</p>
  </div>${hero}</div>
  <ul class="tiles">
${groups.map(g => `    <li><a href="#${g.id}"><b>${T(g.en, g.zh)}</b><span class="tl"><i>${count(g)}</i><svg viewBox="0 0 80 56" aria-hidden="true" data-allow-shrink>${GLYPH[g.id]}</svg></span></a></li>`).join('\n')}
  </ul>
</div></header>

<div class="bar"><div class="wrap">
  <nav aria-label="Sections">${groups.map(g => `<a href="#${g.id}">${T(g.en, g.zh)}</a>`).join('')}</nav>
  <div class="find"><input type="search" id="q" autocomplete="off" aria-label="Find a figure" placeholder="hinge, quote, 公差…"></div>
</div></div>

<main>
${groups.map(g => `<section class="grp" id="${g.id}"><div class="wrap">
<h2>${T(g.en, g.zh)}</h2>
<p class="note">${T(g.noteEn, g.noteZh)}</p>
<ul class="idx">${g.names.map(n => `<li><a href="#fig-${n}">${T(byName.get(n).tag.en, byName.get(n).tag.zh)}</a></li>`).join('')}${g.id === 'inside' && stepper ? `<li><a href="#fig-stepper">${T('Stepper · one highlight at a time', '步进图 · 一次点亮一处')}</a></li>` : ''}</ul>
${g.names.map(figure).join('\n')}${g.id === 'inside' && stepper ? '\n' + stepperFig() : ''}
</div></section>`).join('\n\n')}
<div class="wrap"><p class="none">${T('No figure matches. Try a part, a problem or a file name.', '没有对得上的图。换个零件名、问题或者文件名试试。')}</p></div>
</main>

<footer><div class="wrap">
  <p>${T('Product figures share one made-up device, and its numbers agree with each other from the quote to the drop test. They are examples, not measurements. Every figure with a source can be redrawn: <code>skills/apple-design/figures/</code>.', '产品类的图共用一个虚构的设备，从报价到跌落测试，数字彼此对得上；都是示例，不是实测。有源码的图都能重画：<code>skills/apple-design/figures/</code>。')}</p>
  <div class="links"><a class="apple-link" href="index.html">${T('Main demo', '主 demo')}</a><a class="apple-link" href="../../index.html">${T('All skills', '全部 skill')}</a></div>
</div></footer>

<script>
(function () {
  var html = document.documentElement, saved, q = new URLSearchParams(location.search).get('lang');
  if (q === 'zh' || q === 'en') saved = q; else { try { saved = localStorage.getItem('sky-lang'); } catch (e) {} if (!saved) saved = (navigator.language || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'; }
  function apply(l) { html.setAttribute('data-lang', l); html.setAttribute('lang', l === 'zh' ? 'zh-CN' : 'en'); try { localStorage.setItem('sky-lang', l); } catch (e) {} document.querySelectorAll('.lang-toggle').forEach(function (b) { b.textContent = l === 'zh' ? 'EN / 中' : '中 / EN'; }); }
  apply(saved);
  document.querySelectorAll('.lang-toggle').forEach(function (b) { b.addEventListener('click', function () { apply(html.getAttribute('data-lang') === 'zh' ? 'en' : 'zh'); }); });

  document.querySelectorAll('.hx-seg button').forEach(function (b) { b.addEventListener('click', function () { b.closest('.hx').dataset.on = b.dataset.to; b.parentNode.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); });

  document.querySelectorAll('[data-copy-svg]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var svg = btn.closest('figure').querySelector('svg'), txt = svg.outerHTML, en = btn.querySelector('.lang-en'), zh = btn.querySelector('.lang-zh');
      function done(ok) { en.textContent = ok ? 'Copied' : 'Copy failed'; zh.textContent = ok ? '已复制' : '复制失败'; setTimeout(function () { en.textContent = 'Copy SVG'; zh.textContent = '复制 SVG'; }, 1400); }
      function fallback() { var ta = document.createElement('textarea'), ok = false; ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, fallback); else fallback();
    });
  });

  // 找图:按名字、两种语言的标题和说明过滤;整组都没命中就把这组收起来
  var input = document.getElementById('q'), secs = [].slice.call(document.querySelectorAll('.grp'));
  input.addEventListener('input', function () {
    var w = input.value.trim().toLowerCase().split(/\\s+/).filter(Boolean), any = false;
    secs.forEach(function (s) {
      var hit = 0;
      s.querySelectorAll('.gal-fig').forEach(function (f) { var ok = w.every(function (t) { return f.dataset.find.indexOf(t) >= 0; }); f.hidden = !ok; if (ok) hit++; var li = s.querySelector('.idx a[href="#' + f.id + '"]'); if (li) li.parentNode.hidden = !ok; });
      s.hidden = !hit; any = any || hit > 0;
    });
    document.body.classList.toggle('is-empty', !any);
  });

  var links = {}; document.querySelectorAll('.bar nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); }); links[e.target.id].setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-30% 0px -65% 0px' }); secs.forEach(function (s) { io.observe(s); }); }
})();
</script>
</body>
</html>
`;

// 一页里 id 不能重复:SVG 的箭头、滤镜按 id 引用,重了就串
const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) throw new Error('页内 id 重复:' + [...new Set(dup)].slice(0, 12).join(' '));

if (process.argv.includes('--check')) {
  const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === page;
  console.log(same ? `页面和源码一致,${N} 张` : '页面过期了,重跑 site/apple-design/diagrams/build.mjs'); process.exit(same ? 0 : 1);
}
writeFileSync(OUT, page);
console.log(`${N} 张 → demos/apple-design/diagrams.html(${(page.length / 1e6).toFixed(2)} MB)`);
for (const g of groups) console.log(`  ${g.id.padEnd(10)} ${count(g)}`);
