#!/usr/bin/env node
// anthropic-design 图集页的生成脚本 → demos/anthropic-design/diagrams.html
//
//   node site/anthropic-design/diagrams/build.mjs           # 生成
//   node site/anthropic-design/diagrams/build.mjs --check   # 和现有页面逐字节比对,不写
//
// 前半页:和 apple-design 共用源码的图,换成 anthropic 配色(skills/anthropic-design/scripts/build_figures.mjs)。
// 后半页:早先手写的七节,原文在 legacy-body.html,图写成 <!--svg:名字--> 占位,生成时从 templates/diagrams/ 读进来。
// 张数、手机上图该留多宽,全部现算,页面里没有手填的数。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFigures, render, OUT as LIB } from '../../../skills/anthropic-design/scripts/build_figures.mjs';
import { C, words } from '../../../skills/apple-design/scripts/figkit.mjs';
import { SECTIONS, GLYPH, panW, T as T0, plain } from '../../figure-sections.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../../..'), OUT = join(ROOT, 'demos/anthropic-design/diagrams.html');
const T = (en, zh) => words(T0(en, zh)), attr = s => plain(words(s)).replace(/"/g, '&quot;').toLowerCase();
const read = n => readFileSync(join(LIB, n + '.svg'), 'utf8').replace(/<\?xml[^>]*>\s*/, '').trim();

const figs = await loadFigures(), by = new Map(figs.map(f => [f.name, f]));
for (const f of figs) if (!existsSync(join(LIB, f.name + '.svg')) || readFileSync(join(LIB, f.name + '.svg'), 'utf8') !== render(f)) throw new Error(`${f.name}.svg 和源码对不上,先跑 skills/anthropic-design/scripts/build_figures.mjs`);
const groups = SECTIONS.map(s => ({ ...s, names: s.from.flatMap(g => figs.filter(f => f.group === g)).map(f => f.name) })).filter(g => g.names.length);
const placed = groups.reduce((a, g) => a + g.names.length, 0); if (placed !== figs.length) throw new Error(`有 ${figs.length - placed} 张图没分到组`);

const legacy = readFileSync(join(HERE, 'legacy-body.html'), 'utf8').replace(/<!--svg:([\w-]+)-->/g, (_, n) => read(n));
const old = (legacy.match(/<figure[\s>]/g) || []).length, N = figs.length + old;
const CLASSIC = [['engineering', 'Architecture and flow', '架构和流程'], ['hardware', 'Kernel and hardware', '内核和硬件'], ['silicon', 'Silicon and code', '芯片和代码'], ['calls', 'Calls and timing', '调用和时序'], ['product', 'Product mocks', '产品界面'], ['reporting', 'Reporting', '汇报'], ['judgement', 'Checks and coverage', '判断和覆盖']];

const figure = n => {
  const f = by.get(n), svg = read(n);
  return `<figure class="gal-fig" id="fig-${n}" data-find="${attr([n, f.tag.en, f.tag.zh, f.cap.en, f.cap.zh].join(' '))}">
<div class="anth-scroll" style="--pan-w:${panW(svg)}px" tabindex="0" role="group" aria-label="${plain(f.tag.en).replace(/"/g, '&quot;')}">${svg}</div>
<figcaption class="nf-cap"><div><h3>${T(f.tag.en, f.tag.zh)}</h3><p>${T(f.cap.en, f.cap.zh)}</p></div>
<div class="nf-act"><code>${n}.svg</code><button type="button" class="nf-btn" data-copy-svg>${T('Copy SVG', '复制 SVG')}</button></div></figcaption>
</figure>`;
};
// 首屏拼图:挑几张最能说明画风的,用 <img> 引用文件,不在页面里再放一份
const WALL = ['knowledge-strata', 'cable-section', 'line-map', 'thermal-map', 'sea-route', 'pack-out'].filter(n => by.has(n));

const page = `<!doctype html>
<html lang="en" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${N} diagrams · anthropic-design gallery</title>
<meta name="description" content="${N} copy-ready SVG diagrams that show how to draw a point in the anthropic-design language: cut-open cables, heat maps, transit maps of systems, agents, cash, shipping and charts, plus architecture, kernel and silicon.">
<meta property="og:title" content="${N} diagrams · anthropic-design gallery">
<meta property="og:description" content="${N} copy-ready SVG diagrams in the anthropic-design language: warm paper, one orange for the point, soft colours to tell things apart.">
<meta property="og:type" content="website">
<link rel="stylesheet" href="../../skills/anthropic-design/assets/fonts.css">
<link rel="stylesheet" href="../../skills/anthropic-design/assets/anthropic.css">
<style>
  html { scroll-behavior: smooth; }
  html[data-lang="en"] .lang-zh, html[data-lang="zh"] .lang-en { display: none !important; }
  :root { --serif: Lora, "Source Serif 4", "Iowan Old Style", Charter, Georgia, serif; --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif; }
  body { background: #faf9f5; }
  html[data-lang="zh"] { --serif: "Songti SC", "Noto Serif SC", "Source Han Serif SC", serif; --sans: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif; }
  html[data-lang="zh"] body, html[data-lang="zh"] p, html[data-lang="zh"] li, html[data-lang="zh"] figcaption { font-family: "PingFang SC", "Noto Sans SC", "Source Han Sans SC", sans-serif; }
  .lang-toggle { background: transparent; border: 1px solid var(--anth-light-gray); color: var(--anth-text); font: 500 13px var(--font-heading); padding: 6px 12px; border-radius: 9999px; cursor: pointer; } .lang-toggle:hover { background: var(--anth-light-gray); }
  .wrap { width: min(1240px, 100% - 40px); margin: 0 auto; }
  .hero { padding: 76px 0 52px; }
  .hero-top { display: grid; grid-template-columns: minmax(0, .92fr) minmax(0, 1fr); gap: 56px; align-items: start; } .hero-top > div:first-child { padding-top: 34px; }
  .hero h1 { font: 600 clamp(40px, 5.2vw, 66px)/1.08 var(--serif); letter-spacing: -0.02em; margin: 0 0 22px; color: #141413; }
  .hero h1 em { font-style: italic; color: #a8502f; } html[data-lang="zh"] .hero h1 em { font-style: normal; }
  .hero .lede { font: 400 19px/1.6 var(--sans); color: #5e5d55; margin: 0; max-width: 34em; }
  .wall { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; } .wall a { grid-column: span 3; display: block; background: #faf9f5; border: 1px solid #e0dccf; border-radius: 12px; overflow: hidden; transition: transform .24s, border-color .24s; } .wall a:first-child { grid-column: span 6; } .wall a:nth-child(6) { display: none; }
  .wall img { display: block; width: 100%; height: auto; } .wall a:hover { border-color: #d97757; transform: translateY(-2px); }
  .how { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 40px; margin: 56px 0 0; padding: 26px 0 0; list-style: none; border-top: 1px solid #e0dccf; } .how b { display: block; font: 600 21px/1.35 var(--serif); margin-bottom: 8px; color: #141413; } .how span { font: 400 16px/1.6 var(--sans); color: #5e5d55; } .how b span { font: inherit; color: inherit; } .how-more { margin: 18px 0 0; font: 400 17px/1.5 var(--sans); } .how-more a { color: #a8502f; text-decoration: none; } .how-more a:hover { text-decoration: underline; }
  .tiles { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin: 48px 0 0; padding: 0; list-style: none; }
  .tiles a { display: flex; flex-direction: column; justify-content: space-between; min-height: 128px; box-sizing: border-box; padding: 20px 22px; border-radius: 14px; background: var(--hT); color: #141413; text-decoration: none; transition: box-shadow .24s; } .tiles a:hover { box-shadow: inset 0 0 0 1.5px var(--h); }
  .tiles b { font: 600 18px/1.3 var(--sans); } .tl { display: flex; align-items: flex-end; justify-content: space-between; } .tl i { font: 600 38px/1 var(--serif); font-style: normal; }
  .tl svg { width: 68px; height: 48px; overflow: visible; fill: none; stroke: var(--h); stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; } .tl .b { fill: var(--hD); stroke: var(--hD); } .tl .s { stroke: var(--hD); }
  .classic { font: 400 15px/1.7 var(--sans); color: #5e5d55; margin: 26px 0 0; } .classic a { color: #a8502f; text-decoration: none; margin-right: 18px; white-space: nowrap; display: inline-block; } .classic a:hover { text-decoration: underline; }
  .bar { position: sticky; top: 0; z-index: 20; background: rgba(250,249,245,.92); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); border-bottom: 1px solid #e8e6dc; border-top: 1px solid #e8e6dc; }
  .bar .wrap { display: flex; align-items: center; gap: 22px; padding: 10px 0; } .bar nav { display: flex; gap: 20px; overflow-x: auto; flex: 1; scrollbar-width: none; } .bar nav::-webkit-scrollbar { display: none; }
  .bar nav a { white-space: nowrap; font: 400 14px var(--sans); color: #5e5d55; text-decoration: none; padding: 6px 0; } .bar nav a:hover, .bar nav a[aria-current] { color: #141413; } .bar nav a[aria-current] { font-weight: 600; }
  .find { flex: 0 0 230px; } .find input { width: 100%; box-sizing: border-box; font: 400 15px var(--sans); padding: 8px 14px; border: 1px solid #d9d5c7; border-radius: 9999px; background: #fff; color: #141413; } .find input::placeholder { color: #6b6a5f; }
  .tiles a:focus-visible, .find input:focus-visible, .nf-btn:focus-visible, .idx a:focus-visible, .wall a:focus-visible { outline: 3px solid #d97757; outline-offset: 2px; }
  .grp { padding: 76px 0 56px; scroll-margin-top: 56px; } .grp:nth-of-type(even) { background: #f0ede3; }
  .grp h2 { font: 600 clamp(30px, 4vw, 42px)/1.15 var(--serif); letter-spacing: -0.015em; margin: 0; color: #141413; } .grp .note { font: 400 18px/1.55 var(--sans); color: #5e5d55; max-width: 42em; margin: 12px 0 24px; }
  .idx { columns: 4 220px; column-gap: 28px; margin: 0 0 36px; padding: 0; list-style: none; } .idx li { break-inside: avoid; margin: 0 0 8px; font: 400 14px/1.4 var(--sans); } .idx a { color: #a8502f; text-decoration: none; } .idx a:hover { text-decoration: underline; }
  .gal-fig { box-sizing: border-box; background: #faf9f5; border: 1px solid #e0dccf; border-radius: 18px; padding: 28px 30px 24px; margin: 0 0 26px; scroll-margin-top: 72px; }
  .gal-fig svg { display: block; width: 100%; height: auto; }
  .gal-fig { content-visibility: auto; contain-intrinsic-size: auto 720px; }
  .nf-cap { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; margin-top: 20px; padding-top: 18px; border-top: 1px solid #e8e6dc; } .nf-cap > div:first-child { max-width: 740px; }
  .nf-cap h3 { font: 600 17px/1.4 var(--sans); margin: 0 0 5px; color: #141413; } .nf-cap p { font: 400 15px/1.65 var(--sans); color: #5e5d55; margin: 0; }
  .nf-act { display: flex; align-items: center; gap: 12px; flex-shrink: 0; } .nf-act code { font: 400 13px var(--font-mono); color: #5e5d55; background: none; padding: 0; }
  .nf-btn { background: #fff; border: 1px solid #d9d5c7; color: #141413; font: 500 13px/1.2 var(--sans); padding: 8px 15px; border-radius: 9999px; cursor: pointer; white-space: nowrap; } .nf-btn:hover { background: #f0ede3; }
  .none { display: none; font-size: 19px; color: #5e5d55; padding: 80px 0 200px; } body.is-empty .none { display: block; } [hidden] { display: none !important; }
  .divider { padding: 72px 0 0; } .divider h2 { font: 600 clamp(30px, 4vw, 42px)/1.15 var(--serif); margin: 0 0 10px; } .divider p { font: 400 18px/1.55 var(--sans); color: #5e5d55; margin: 0; max-width: 42em; }
  /* 早先七节用的类 */
  .gal-kicker { font-family: var(--font-heading); font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--anth-orange-ink); } html[data-lang="zh"] .gal-kicker { text-transform: none; letter-spacing: 0.05em; }
  .gal-section-note { font-size: 16px; color: var(--anth-text-secondary); max-width: 720px; line-height: 1.6; margin: var(--space-3) 0 var(--space-7); }
  .gal-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; } .gal-scroll > svg { min-width: 960px; }
  .gal-cap { display: flex; justify-content: space-between; align-items: flex-end; gap: var(--space-5); margin-top: var(--space-4); flex-wrap: wrap; } .gal-cap-text { font-size: 14.5px; color: var(--anth-text-secondary); line-height: 1.55; max-width: 860px; }
  .gal-tag { display: block; font-family: var(--font-heading); font-size: 10.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--anth-orange-ink); margin-bottom: 4px; } html[data-lang="zh"] .gal-tag { text-transform: none; letter-spacing: 0.05em; }
  .gal-copy { white-space: nowrap; font-size: 12.5px; padding: 8px 16px; }
  .gal-pair > * { min-width: 0; } .gal-pair { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-6); align-items: start; } .gal-pair--terminal { grid-template-columns: 2.05fr 1fr; } .gal-pair--stats { grid-template-columns: 1fr 1.7fr; } .gal-stats { display: flex; flex-direction: column; gap: var(--space-6); justify-content: center; height: 100%; }
  @media (max-width: 860px) { .how { grid-template-columns: 1fr; gap: 22px; margin-top: 40px; } }
  @media (max-width: 1000px) { .hero-top { grid-template-columns: 1fr; gap: 36px; } .tiles { grid-template-columns: repeat(2, 1fr); } .nf-cap { flex-direction: column; align-items: flex-start; gap: 14px; } .nf-act { flex-wrap: wrap; } }
  @media (max-width: 900px) { .gal-pair, .gal-pair--terminal, .gal-pair--stats { grid-template-columns: 1fr; } }
  @media (max-width: 734px) { .anth-nav-inner > div:nth-of-type(1) { display: none; } .hero { padding: 44px 0 36px; } .hero .lede { font-size: 17px; } .tiles a { min-height: 108px; padding: 16px; } .tiles b { font-size: 15.5px; } .tl i { font-size: 30px; } .tl svg { width: 54px; height: 38px; } .bar .wrap { flex-direction: column; align-items: stretch; gap: 8px; } .find { flex: none; } .grp { padding: 52px 0 36px; scroll-margin-top: 100px; } .gal-fig { padding: 18px 16px; border-radius: 14px; scroll-margin-top: 116px; } }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .wall a { transition: none; } }
</style>
</head>
<body>

<nav class="anth-nav" style="position:static"><div class="anth-nav-inner">
  <a href="../../index.html" style="font-family:var(--font-heading); font-weight:600; font-size:18px; text-decoration:none; color:var(--anth-text);">Sky Skills</a>
  <div>
    <a href="index.html">${T('Main demo', '主 demo')}</a>
    <a href="explainer.html">${T('Explainer', '讲解页范例')}</a>
    <a href="hardware.html">${T('Hardware', '硬件图')}</a>
    <a href="../apple-design/diagrams.html">${T('apple gallery', 'apple 图集')}</a>
  </div>
  <button type="button" class="lang-toggle" aria-label="Switch language">中 / EN</button>
</div></nav>

<header class="hero"><div class="wrap">
  <div class="hero-top"><div>
    <h1>${T('Diagrams that <em>carry the argument</em>', '让图替你<em>把话说清</em>')}</h1>
    <p class="lede">${T(`${N} worked examples of how to draw, not a catalogue of products. One orange marks the point, soft colours tell things apart, and each title is the sentence the drawing proves. Your product, code or plan will not be here; the way to draw it is.`, `${N} 张画法示范，不是产品大全。橙色只标要说的那件事，低饱和的颜色把东西分开，标题直接写这张图证明的那句话。你的产品、代码、计划不在这里面，但怎么画它在这里面。`)}</p>
  </div>
  <div class="wall">${WALL.map(n => `<a href="#fig-${n}" aria-label="${plain(by.get(n).tag.en).replace(/"/g, '&quot;')}"><img src="../../skills/anthropic-design/templates/diagrams/${n}.svg" alt="" width="${by.get(n).w}" height="${by.get(n).h}"></a>`).join('')}</div></div>
  <ol class="how"><li><b>${T('Say the point first', '先说结论')}</b><span>${T('Write the title as a sentence someone could disagree with. If you cannot, it is not time to draw.', '标题写成一句能被反驳的话。写不出来，说明还没到画的时候。')}</span></li><li><b>${T('Draw the thing, not a box', '画成东西，不画方框')}</b><span>${T('Days become rope, money becomes depth, a cable is cut open. Boxes are for what has no shape.', '富余的天数画成绳子，钱画成水深，线缆就切开看。没有形状的才用框。')}</span></li><li><b>${T('Tell it what you like', '告诉它你喜欢什么')}</b><span>${T('“Too grey”, “looks like slides”. It is written down on your machine and read before the next drawing.', '「太灰」「像 PPT」，说一句就记在你自己的电脑上，下次画之前先读。')}</span></li></ol>
  <p class="how-more"><a href="https://github.com/TbusOS/sky-skills/blob/main/skills/apple-design/references/draw-with-ai.md">${T('How to turn one sentence into one good picture', '一句话怎么变成一张好图')}</a></p>
  <ul class="tiles">
${groups.map(g => `    <li><a href="#g-${g.id}" style="--hT:${C[g.hue + 'T']};--hD:${C[g.hue + 'D']};--h:${C[g.hue]}"><b>${T(g.en, g.zh)}</b><span class="tl"><i>${g.names.length}</i><svg viewBox="0 0 80 56" aria-hidden="true" data-allow-shrink>${GLYPH[g.id]}</svg></span></a></li>`).join('\n')}
  </ul>
  <p class="classic">${T(`And ${old} more, drawn by hand earlier:`, `还有早先手画的 ${old} 张：`)} ${CLASSIC.map(([id, en, zh]) => `<a href="#${id}">${T(en, zh)}</a>`).join('')}</p>
</div></header>

<div class="bar"><div class="wrap">
  <nav aria-label="Sections">${groups.map(g => `<a href="#g-${g.id}">${T(g.en, g.zh)}</a>`).join('')}${CLASSIC.map(([id, en, zh]) => `<a href="#${id}">${T(en, zh)}</a>`).join('')}</nav>
  <div class="find"><input type="search" id="q" autocomplete="off" aria-label="Find a diagram" placeholder="hinge, antenna, 公差…"></div>
</div></div>

<main>
${groups.map(g => `<section class="grp" id="g-${g.id}"><div class="wrap">
<h2>${T(g.en, g.zh)}</h2>
<p class="note">${T(g.noteEn, g.noteZh)}</p>
<ul class="idx">${g.names.map(n => `<li><a href="#fig-${n}">${T(by.get(n).tag.en, by.get(n).tag.zh)}</a></li>`).join('')}</ul>
${g.names.map(figure).join('\n')}
</div></section>`).join('\n\n')}

<div class="wrap divider" data-divider><h2>${T('Architecture, kernel and silicon', '架构、内核和芯片')}</h2><p>${T('Drawn by hand, one at a time: call chains, buses, address maps, frames, checks.', '一张一张手画的：调用链、总线、地址映射、一帧怎么走、检查覆盖。')}</p></div>
${legacy}
<div class="wrap"><p class="none">${T('No diagram matches. Try a part, a problem or a file name.', '没有对得上的图。换个零件名、问题或者文件名试试。')}</p></div>
</main>

<footer class="anth-section" style="border-top:1px solid var(--anth-light-gray); padding-top:var(--space-7); padding-bottom:var(--space-8);">
  <div class="wrap" style="display:flex; justify-content:space-between; gap:var(--space-5); flex-wrap:wrap; align-items:baseline;">
    <p style="font:400 14px/1.6 var(--sans); color:#5e5d55; margin:0; max-width:46em;">${T('Product figures share made-up devices, and the numbers agree with each other. They are examples, not measurements. Figures with a source can be redrawn: <code>skills/apple-design/figures/</code>, rendered here with <code>skills/anthropic-design/scripts/build_figures.mjs</code>.', '产品类的图共用虚构的设备，数字彼此对得上；都是示例，不是实测。有源码的图都能重画：源码在 <code>skills/apple-design/figures/</code>，这一套颜色用 <code>skills/anthropic-design/scripts/build_figures.mjs</code> 出。')}</p>
    <div style="display:flex; gap:var(--space-5);"><a class="anth-link" href="index.html">${T('Main demo', '主 demo')}</a><a class="anth-link" href="../../index.html">${T('All skills', '全部 skill')}</a></div>
  </div>
</footer>

<script>
(function () {
  var html = document.documentElement, saved, q = new URLSearchParams(location.search).get('lang');
  if (q === 'zh' || q === 'en') saved = q; else { try { saved = localStorage.getItem('sky-lang'); } catch (e) {} if (!saved) saved = (navigator.language || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'; }
  function apply(l) { html.setAttribute('data-lang', l); html.setAttribute('lang', l === 'zh' ? 'zh-CN' : 'en'); try { localStorage.setItem('sky-lang', l); } catch (e) {} document.querySelectorAll('.lang-toggle').forEach(function (b) { b.textContent = l === 'zh' ? 'EN / 中' : '中 / EN'; }); }
  apply(saved);
  document.querySelectorAll('.lang-toggle').forEach(function (b) { b.addEventListener('click', function () { apply(html.getAttribute('data-lang') === 'zh' ? 'en' : 'zh'); }); });

  document.querySelectorAll('[data-copy-svg]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var fig = btn.closest('figure'), svg = fig && fig.querySelector('svg'); if (!svg) return;
      var txt = svg.outerHTML, en = btn.querySelector('.lang-en'), zh = btn.querySelector('.lang-zh');
      function done(ok) { if (!en || !zh) return; en.textContent = ok ? 'Copied' : 'Copy failed'; zh.textContent = ok ? '已复制' : '复制失败'; setTimeout(function () { en.textContent = 'Copy SVG'; zh.textContent = '复制 SVG'; }, 1400); }
      function fallback() { var ta = document.createElement('textarea'), ok = false; ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, fallback); else fallback();
    });
  });

  // 找图:新图按 data-find,早先手画的按图注文字;整节都没命中就收起来
  var input = document.getElementById('q'), secs = [].slice.call(document.querySelectorAll('main > section')), div = document.querySelector('[data-divider]');
  function find(f) { if (!f.dataset.find) { var c = f.querySelector('figcaption'), s = f.querySelector('svg'); f.dataset.find = ((c ? c.textContent : '') + ' ' + (s ? s.getAttribute('aria-label') || '' : '')).toLowerCase().replace(/\\s+/g, ' '); } return f.dataset.find; }
  input.addEventListener('input', function () {
    var w = input.value.trim().toLowerCase().split(/\\s+/).filter(Boolean), any = false;
    secs.forEach(function (s) { var hit = 0; s.querySelectorAll('figure').forEach(function (f) { var t = find(f), ok = w.every(function (x) { return t.indexOf(x) >= 0; }); f.hidden = !ok; if (ok) hit++; var li = f.id && s.querySelector('.idx a[href="#' + f.id + '"]'); if (li) li.parentNode.hidden = !ok; }); s.hidden = !hit; any = any || hit > 0; });
    div.hidden = w.length > 0; document.body.classList.toggle('is-empty', !any);
  });

  var links = {}; document.querySelectorAll('.bar nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && links[e.target.id]) { Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); }); links[e.target.id].setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-30% 0px -65% 0px' }); secs.forEach(function (s) { io.observe(s); }); }
})();
</script>
</body>
</html>
`;

const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) throw new Error('页内 id 重复:' + [...new Set(dup)].slice(0, 12).join(' '));
if (process.argv.includes('--check')) { const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === page; console.log(same ? `页面和源码一致,${N} 张` : '页面过期了,重跑 site/anthropic-design/diagrams/build.mjs'); process.exit(same ? 0 : 1); }
writeFileSync(OUT, page); console.log(`${N} 张(共用源码 ${figs.length} + 早先手画 ${old})→ demos/anthropic-design/diagrams.html(${(page.length / 1e6).toFixed(2)} MB)`);
for (const g of groups) console.log(`  ${g.id.padEnd(10)} ${g.names.length}`);
