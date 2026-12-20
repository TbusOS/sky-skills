<!DOCTYPE html>
<html lang="zh-CN" data-lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>overprint 套印 · 图例库 — {{count:all}} 张图例 | sky-skills</title>
<meta name="description" content="overprint-design 图例库:{{count:all}} 张图例,{{count:types}} 种图型。报价拆分、多家对照、公司画像、时间线、决策和翻转条件、谁主张什么;图里的数都由代码从数据算出来。">
<script>try{var t=localStorage.getItem('overprint-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('op-js');</script>
<link rel="stylesheet" href="../../skills/overprint-design/assets/fonts.css">
<link rel="stylesheet" href="../../skills/overprint-design/assets/overprint.css">
<link rel="stylesheet" href="pages.css">
</head>
<body class="op-page">
<header class="op-top"><div class="op-wrap op-top-in">
  <a class="op-brand" href="index.html">overprint<i>套印</i></a>
  <nav aria-label="overprint">
    <a href="index.html"><span class="lang-zh">介绍</span><span class="lang-en">About</span></a>
    <a href="diagrams.html" aria-current="page"><span class="lang-zh">图例库</span><span class="lang-en">Figures</span></a>
    <a href="supplier-compare.html"><span class="lang-zh">示范:三家对比</span><span class="lang-en">Sample: three suppliers</span></a>
    <a href="meeting-minutes.html"><span class="lang-zh">示范:会议纪要</span><span class="lang-en">Sample: minutes</span></a>
    <a href="../../index.html"><span class="lang-zh">全部 skill</span><span class="lang-en">All skills</span></a>
  </nav>
  <div class="op-tools"><button type="button" data-op-lang aria-label="中文 / English">中 / EN</button><button type="button" data-op-theme aria-label="深色 / 浅色"><span class="lang-zh">深 / 浅</span><span class="lang-en">Dark / light</span></button></div>
</div></header>
<main>
<section class="gal-hero"><div class="op-wrap">
  <span class="op-kicker"><span class="lang-zh">图例库</span><span class="lang-en">Figure gallery</span></span>
  <h1><span class="lang-zh">{{count:all}} 张图例,{{count:types}} 种图型</span><span class="lang-en">{{count:all}} figures, {{count:types}} chart types</span></h1>
  <p class="op-lede"><span class="lang-zh">每张图回答总结里的一个问题:差在哪、够不够、谁说的、什么时候改主意。图是「图型 + 数」画出来的,读图那句话里的数也是代码算的。靛是我方和已定的,朱是对方和要当心的,两色叠出的紫是两边都认的。手机上图框可以左右拖,字不会缩到看不清。</span><span class="lang-en">Each figure answers one question a summary has to answer: where the gap is, whether it is enough, who said it, and when to change course. A figure is a chart type plus numbers, and the numbers in its caption are computed too. Indigo is our side and what is settled, vermilion is the other side and what needs care, and the purple where they overprint is what both accept. On a phone the frame scrolls sideways, so the type never shrinks.</span></p>
</div></section>
<div class="gal-bar"><div class="op-wrap"><nav class="gal-nav" aria-label="categories">
    {{gallery-nav}}
</nav></div></div>
{{gallery}}
<section class="gal-sec" id="marks"><div class="op-wrap"><div class="gal-head"><h2><span class="lang-zh">全套标记:{{count:marks}} 个</span><span class="lang-en">The full set of marks: {{count:marks}}</span></h2><p><span class="lang-zh">形状说这是哪一类话,填法说它有多硬。页面正文和图里用的是同一套。</span><span class="lang-en">Shape says what kind of statement it is, fill says how firm. Pages and figures share one set.</span></p></div>
<div class="mk-table">{{marks}}</div>
</div></section>
</main>
<footer class="op-foot"><div class="op-wrap">
  <p><span class="lang-zh">图例的数据和规格在 <code>skills/overprint-design/templates/src/</code>,画法在 <code>assets/plate.js</code>,单独的 SVG 在 <code>templates/figures/</code>(跟随系统深浅色)。重新生成:<code>node skills/overprint-design/scripts/build.mjs</code>。图里的公司、人名、价格都是编的。</span><span class="lang-en">Data and specs live in <code>skills/overprint-design/templates/src/</code>, the drawing code in <code>assets/plate.js</code>, standalone SVGs in <code>templates/figures/</code> (they follow the system light/dark setting). Rebuild: <code>node skills/overprint-design/scripts/build.mjs</code>. Every company, name and price here is made up.</span></p>
</div></footer>
<script src="../../skills/overprint-design/assets/page.js"></script>
<script>document.addEventListener('click',function(e){var b=e.target.closest('[data-replay]');if(!b)return;var s=document.querySelector('#fig-'+b.getAttribute('data-replay')+' .op-svg');if(s&&window.Overprint)Overprint.replay(s)});</script>
</body>
</html>
