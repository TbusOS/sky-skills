#!/usr/bin/env node
// relief-design 图集页的生成脚本 → demos/relief-design/diagrams.html
//
//   node site/relief-design/diagrams/build.mjs           # 生成
//   node site/relief-design/diagrams/build.mjs --check   # 和现有页面逐字节比对,不写
//
// 上半页是浮雕主题的 SVG(源码和 apple-design 共用);页尾 live.html 是用真网页元素搭的那 50 张的索引,
// 能换七套皮肤。张数、手机上图该留多宽都现算。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS, loadFigures, render, OUT as LIB } from '../../../skills/relief-design/scripts/build_figures.mjs';
import { words } from '../../../skills/apple-design/scripts/figkit.mjs';
import { panW, T as T0, plain } from '../../figure-sections.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../../..'), OUT = join(ROOT, 'demos/relief-design/diagrams.html');
const T = (en, zh) => words(T0(en, zh)), attr = s => plain(words(s)).replace(/"/g, '&quot;');
const figs = await loadFigures(), by = new Map(figs.map(f => [f.name, f])), N = figs.length, live = readFileSync(join(HERE, 'live.html'), 'utf8').trim(), L = (live.match(/class="relief-gitem"/g) || []).length;
for (const f of figs) if (!existsSync(join(LIB, f.name + '.svg')) || readFileSync(join(LIB, f.name + '.svg'), 'utf8') !== render(f)) throw new Error(`${f.name}.svg 和源码对不上,先跑 skills/relief-design/scripts/build_figures.mjs`);
const groups = GROUPS.map(g => ({ ...g, names: g.from.flatMap(x => figs.filter(f => f.group === x)).map(f => f.name) }));
const fig = n => { const f = by.get(n), svg = readFileSync(join(LIB, n + '.svg'), 'utf8').replace(/<\?xml[^>]*>\s*/, '').trim(); return `<figure id="fig-${n}" data-find="${attr([n, f.tag.en, f.tag.zh, f.cap.en, f.cap.zh].join(' ')).toLowerCase()}">
<div class="pan" style="--pan-w:${panW(svg)}px" tabindex="0" role="group" aria-label="${attr(f.tag.en)}">${svg}</div>
<figcaption><div><h3>${T(f.tag.en, f.tag.zh)}</h3><p>${T(f.cap.en, f.cap.zh)}</p></div><div class="act"><code>${n}.svg</code><button type="button" data-copy>${T('Copy SVG', '复制 SVG')}</button></div></figcaption>
</figure>`; };
const WALL = ['state-machine', 'soc-block', 'exploded-view', 'eye-diagram'];

const page = `<!doctype html>
<html lang="en" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${N} technical diagrams · relief-design gallery</title>
<meta name="description" content="${N} copy-ready SVG diagrams in soft relief: raised means it is there, sunken means empty or out of reach. Architecture, kernel, chips, boards, agents.">
<meta property="og:title" content="${N} technical diagrams · relief-design gallery">
<meta property="og:description" content="Depth is the legend: raised means it is there, sunken means empty or out of reach.">
<meta property="og:type" content="website">
<link rel="stylesheet" href="../../skills/relief-design/assets/fonts.css">
<style>
  :root { --surf: #ebe5da; --ink: #27231d; --mut: #5c5548; --lite: #fffaf0; --lo: rgba(143,127,99,.46); --ac: #8d431f; --sans: "Figtree", -apple-system, "PingFang SC", "Noto Sans SC", "Helvetica Neue", sans-serif; --up: -6px -6px 14px var(--lite), 6px 6px 14px var(--lo); --thin: -3px -3px 7px var(--lite), 3px 3px 7px var(--lo); --down: inset 3px 3px 7px var(--lo), inset -3px -3px 7px var(--lite); }
  * { box-sizing: border-box; } html { scroll-behavior: smooth; } html[data-lang="en"] .lang-zh, html[data-lang="zh"] .lang-en { display: none !important; }
  body { margin: 0; background: var(--surf); color: var(--ink); font: 400 17px/1.6 var(--sans); -webkit-font-smoothing: antialiased; } .wrap { width: min(1180px, 100% - 40px); margin: 0 auto; } a { color: var(--ac); }
  .top { display: flex; align-items: center; gap: 24px; padding: 22px 0; font-size: 15px; } .top a { color: var(--ink); text-decoration: none; } .top a:first-child { font-weight: 700; font-size: 18px; margin-right: auto; } .top a:hover { color: var(--ac); }
  button { font: 500 14px/1 var(--sans); color: var(--ink); background: var(--surf); border: 0; border-radius: 999px; padding: 11px 18px; box-shadow: var(--thin); cursor: pointer; } button:active { box-shadow: var(--down); } :focus-visible { outline: 3px solid var(--ac); outline-offset: 3px; }
  .hero { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1fr); gap: 64px; align-items: center; padding: 44px 0 64px; } h1 { font-size: clamp(38px, 5vw, 60px); line-height: 1.08; letter-spacing: -.025em; font-weight: 700; margin: 0 0 20px; text-wrap: balance; } .hero p { font-size: 19px; color: var(--mut); margin: 0 0 14px; max-width: 32em; }
  .key { display: flex; gap: 26px; margin-top: 30px; } .key div { display: flex; align-items: center; gap: 13px; font-size: 15px; line-height: 1.35; } .key i { width: 52px; height: 38px; border-radius: 11px; flex: none; box-shadow: var(--up); } .key div + div i { box-shadow: var(--down); }
  .wall { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; } .wall a { display: block; border-radius: 20px; overflow: hidden; box-shadow: var(--up); transition: box-shadow .2s; } .wall a:hover { box-shadow: var(--thin); } .wall img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .bar { position: sticky; top: 0; z-index: 9; background: rgba(235,229,218,.93); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); } .bar .wrap { display: flex; align-items: center; gap: 24px; padding: 13px 0; } .bar nav { display: flex; gap: 22px; flex: 1; overflow-x: auto; scrollbar-width: none; } .bar nav a { color: var(--mut); text-decoration: none; white-space: nowrap; font-size: 15px; padding: 6px 0; } .bar nav a:hover, .bar nav a[aria-current] { color: var(--ink); } .bar nav a[aria-current] { font-weight: 650; }
  .bar input { font: 400 15px var(--sans); color: var(--ink); width: 230px; border: 0; border-radius: 999px; padding: 11px 18px; background: var(--surf); box-shadow: var(--down); } .bar input::placeholder { color: #6d6555; }
  main > section { padding: 64px 0 20px; scroll-margin-top: 58px; } h2 { font-size: clamp(28px, 3.6vw, 40px); line-height: 1.15; letter-spacing: -.02em; font-weight: 700; margin: 0 0 8px; } .note { font-size: 18px; color: var(--mut); margin: 0 0 22px; max-width: 42em; }
  .idx { columns: 4 220px; column-gap: 28px; list-style: none; margin: 0 0 20px; padding: 0; font-size: 14.5px; line-height: 1.4; } .idx li { break-inside: avoid; margin-bottom: 8px; } .idx a { text-decoration: none; } .idx a:hover { text-decoration: underline; }
  figure { margin: 0; padding: 40px 0 34px; scroll-margin-top: 60px; content-visibility: auto; contain-intrinsic-size: auto 720px; } figure + figure { box-shadow: 0 -1px 0 rgba(143,127,99,.34), 0 -2px 0 var(--lite); } figure svg { display: block; width: 100%; height: auto; }
  figcaption { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; margin-top: 12px; padding: 0 22px; } figcaption > div:first-child { max-width: 720px; } h3 { font-size: 17px; line-height: 1.4; font-weight: 650; margin: 0 0 3px; } figcaption p { font-size: 15.5px; line-height: 1.6; color: var(--mut); margin: 0; } .act { display: flex; align-items: center; gap: 16px; flex: none; } code { font: 400 13px ui-monospace, Menlo, monospace; color: var(--mut); }
  .live h3 { margin: 26px 0 12px; } .gi { display: flex; flex-wrap: wrap; gap: 14px 16px; } .gi a { color: var(--ink); text-decoration: none; font-size: 14px; line-height: 1.3; padding: 10px 15px; border-radius: 12px; box-shadow: var(--thin); } .gi a:hover { color: var(--ac); } .live section { padding: 0; }
  .none { display: none; font-size: 19px; color: var(--mut); padding: 80px 0 200px; } body.is-empty .none { display: block; } [hidden] { display: none !important; } footer { padding: 70px 0 60px; color: var(--mut); font-size: 15px; }
  @media (max-width: 1000px) { .hero { grid-template-columns: 1fr; gap: 40px; padding: 24px 0 44px; } figcaption { flex-direction: column; align-items: flex-start; gap: 14px; padding: 0; } }
  @media (max-width: 734px) { .top a:not(:first-child) { display: none; } .bar .wrap { flex-direction: column; align-items: stretch; gap: 10px; } .bar input { width: 100%; } .pan { overflow-x: auto; } .pan svg { width: var(--pan-w); max-width: none; } .key { flex-direction: column; gap: 16px; } .wall { gap: 16px; } main > section { padding-top: 44px; } }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .wall a { transition: none; } }
</style>
</head>
<body>
<div class="wrap">
<nav class="top"><a href="../../index.html">Sky Skills</a><a href="index.html">${T('Main demo', '主 demo')}</a><a href="../apple-design/diagrams.html">${T('apple gallery', 'apple 图集')}</a><a href="../anthropic-design/diagrams.html">${T('anthropic gallery', 'anthropic 图集')}</a><button type="button" id="lang">中 / EN</button></nav>
<header class="hero"><div>
  <h1>${T('Depth is the legend', '深浅就是图例')}</h1>
  <p>${T(`${N} technical diagrams that need no colour key. Everything is made of one surface: light falls from the top left, so what is there stands up and what is empty sinks.`, `${N} 张技术图，不用另外配图例。整张图是同一块面料，光从左上来，有的东西鼓起来，空着的陷下去。`)}</p>
  <p>${T('One terracotta carries the point of each figure. The other colours are quiet and only tell things apart.', '每张图只有一处陶土橙，给要说的那件事。别的颜色都很淡，只用来分东西。')}</p>
  <div class="key"><div><i></i>${T('Raised: it is there', '凸起：有这个东西')}</div><div><i></i>${T('Sunken: empty, or out of reach', '凹下：空着，或者够不到')}</div></div>
</div>
<div class="wall">${WALL.map(n => `<a href="#fig-${n}" aria-label="${attr(by.get(n).tag.en)}"><img src="../../skills/relief-design/templates/diagrams/${n}.svg" alt="" width="${by.get(n).w}" height="${by.get(n).h}"></a>`).join('')}</div></header>
</div>
<div class="bar"><div class="wrap"><nav aria-label="Sections">${groups.map(g => `<a href="#g-${g.id}">${T(g.en, g.zh)}</a>`).join('')}<a href="#g-live">${T('Live HTML', '网页版')}</a></nav><input type="search" id="q" autocomplete="off" aria-label="Find a diagram" placeholder="dma, cache, 状态机…"></div></div>
<main>
${groups.map(g => `<section id="g-${g.id}"><div class="wrap">
<h2>${T(g.en, g.zh)}</h2><p class="note">${T(g.noteEn, g.noteZh)}</p>
<ul class="idx">${g.names.map(n => `<li><a href="#fig-${n}">${T(by.get(n).tag.en, by.get(n).tag.zh)}</a></li>`).join('')}</ul>
${g.names.map(fig).join('\n')}
</div></section>`).join('\n')}
<section id="g-live" class="live"><div class="wrap"><h2>${T(`${L} more, built from live HTML`, `另外 ${L} 张，用网页元素搭的`)}</h2><p class="note">${T('These carry real text and code, can be selected and searched, and change skin with the page. Deadlocks, race windows, reference counts, struct layouts and git history live here.', '里面是真的文字和代码，能选中、能搜索，还能跟着页面换七套皮肤。死锁、竞态、引用计数、结构体布局、git 历史都在这里。')}</p>
${live}
</div></section>
<div class="wrap"><p class="none">${T('No diagram matches. Try a part, a problem or a file name.', '没有对得上的图。换个零件名、问题或者文件名试试。')}</p></div>
</main>
<footer><div class="wrap">${T('Drawn from the same source as the apple and anthropic galleries. Change the numbers and redraw: <code>skills/relief-design/scripts/build_figures.mjs</code>. How to get from a sentence to a picture: <a href="https://github.com/TbusOS/sky-skills/blob/main/skills/apple-design/references/draw-with-ai.md">draw-with-ai</a>.', '和 apple、anthropic 两套图集是同一份源码。改了数就能重画：<code>skills/relief-design/scripts/build_figures.mjs</code>。一句话怎么变成一张图：<a href="https://github.com/TbusOS/sky-skills/blob/main/skills/apple-design/references/draw-with-ai.md">draw-with-ai</a>。')}</div></footer>
<script>
(function () {
  var h = document.documentElement, s, q = new URLSearchParams(location.search).get('lang'); if (q === 'zh' || q === 'en') s = q; else { try { s = localStorage.getItem('sky-lang'); } catch (e) {} if (!s) s = (navigator.language || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'; }
  var lb = document.getElementById('lang'); function set(l) { h.setAttribute('data-lang', l); h.setAttribute('lang', l === 'zh' ? 'zh-CN' : 'en'); lb.textContent = l === 'zh' ? 'EN / 中' : '中 / EN'; try { localStorage.setItem('sky-lang', l); } catch (e) {} } set(s); lb.addEventListener('click', function () { set(h.getAttribute('data-lang') === 'zh' ? 'en' : 'zh'); });
  document.querySelectorAll('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { var t = b.closest('figure').querySelector('svg').outerHTML, en = b.querySelector('.lang-en'), zh = b.querySelector('.lang-zh'); function done(ok) { en.textContent = ok ? 'Copied' : 'Copy failed'; zh.textContent = ok ? '已复制' : '复制失败'; setTimeout(function () { en.textContent = 'Copy SVG'; zh.textContent = '复制 SVG'; }, 1400); } function old() { var a = document.createElement('textarea'), ok = false; a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); done(ok); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, old); else old(); }); });
  var secs = [].slice.call(document.querySelectorAll('main > section')), inp = document.getElementById('q'); inp.addEventListener('input', function () { var w = inp.value.trim().toLowerCase().split(/\\s+/).filter(Boolean), any = false; secs.forEach(function (sec) { var hit = 0; sec.querySelectorAll('figure, .gi a').forEach(function (f) { var t = f.dataset.find || (f.dataset.find = f.textContent.toLowerCase()), ok = w.every(function (x) { return t.indexOf(x) >= 0; }); f.hidden = !ok; if (ok) hit++; var li = f.id && sec.querySelector('.idx a[href="#' + f.id + '"]'); if (li) li.parentNode.hidden = !ok; }); sec.querySelectorAll('.live section, section').forEach(function (g) { g.hidden = !g.querySelector('.gi a:not([hidden])'); }); sec.hidden = !hit; any = any || hit > 0; }); document.body.classList.toggle('is-empty', !any); });
  var links = {}; document.querySelectorAll('.bar nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; }); if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && links[e.target.id]) { Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); }); links[e.target.id].setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-30% 0px -65% 0px' }); secs.forEach(function (x) { io.observe(x); }); }
})();
</script>
</body>
</html>
`;
const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i); if (dup.length) throw new Error('页内 id 重复:' + [...new Set(dup)].slice(0, 12).join(' '));
if (process.argv.includes('--check')) { const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === page; console.log(same ? `页面和源码一致,${N} 张` : '页面过期了,重跑 site/relief-design/diagrams/build.mjs'); process.exit(same ? 0 : 1); }
writeFileSync(OUT, page); console.log(`${N} + ${L} 张 → demos/relief-design/diagrams.html(${(page.length / 1e6).toFixed(2)} MB)`);
