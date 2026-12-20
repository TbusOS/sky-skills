<!DOCTYPE html>
<html lang="zh-CN" data-lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>overprint 套印 — 给总结页用的风格 | sky-skills</title>
<meta name="description" content="overprint-design:给会议纪要、供应商对比、调研总结用的页面风格。墨印事实,靛印我方和已定的,朱印对方和要当心的,两色叠出的紫是两边都认的;出处进页边,{{count:all}} 张图例都由数据画出来。">
<script>try{var t=localStorage.getItem('overprint-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('op-js');</script>
<link rel="stylesheet" href="../../skills/overprint-design/assets/fonts.css">
<link rel="stylesheet" href="../../skills/overprint-design/assets/overprint.css">
<link rel="stylesheet" href="pages.css">
</head>
<body class="op-page">
<header class="op-top"><div class="op-wrap op-top-in">
  <a class="op-brand" href="index.html">overprint<i>套印</i></a>
  <nav aria-label="overprint">
    <a href="index.html" aria-current="page"><span class="lang-zh">介绍</span><span class="lang-en">About</span></a>
    <a href="diagrams.html"><span class="lang-zh">图例库</span><span class="lang-en">Figures</span></a>
    <a href="supplier-compare.html"><span class="lang-zh">示范:三家对比</span><span class="lang-en">Sample: three suppliers</span></a>
    <a href="meeting-minutes.html"><span class="lang-zh">示范:会议纪要</span><span class="lang-en">Sample: minutes</span></a>
    <a href="../../index.html"><span class="lang-zh">全部 skill</span><span class="lang-en">All skills</span></a>
  </nav>
  <div class="op-tools"><button type="button" data-op-lang aria-label="中文 / English">中 / EN</button><button type="button" data-op-theme aria-label="深色 / 浅色"><span class="lang-zh">深 / 浅</span><span class="lang-en">Dark / light</span></button></div>
</div></header>
<main>
<section class="gal-hero ix-hero"><div class="op-wrap">
  <span class="op-kicker"><b>overprint-design</b><span><span class="lang-zh">给总结页用的风格</span><span class="lang-en">A style for summary pages</span></span></span>
  <h1 class="ix-h1"><span class="lang-zh">两边的话各印一色,<span class="ix-ab">叠出来的</span>才算数。</span><span class="lang-en">Each side prints in its own ink. Only <span class="ix-ab">where they overlap</span> counts as agreed.</span></h1>
  <p class="op-lede"><span class="lang-zh">总结要回答三件事:定了什么,要你定什么,凭什么。套印把这三件事交给三种油墨:墨印原文和事实,靛印我方和已经定下的,朱印对方说的和要当心的。靛和朱叠在一起是紫,只用来标两边都认的事。出处不进句子,放在页边;图不手画,由数据算。</span><span class="lang-en">A summary answers three things: what was settled, what you must decide, and on what evidence. Overprint gives them three inks: black for the record, indigo for our side and what is settled, vermilion for what the other side said and what needs care. Where indigo and vermilion overprint you get purple, used only for what both sides accept. Sources stay out of sentences and sit in the margin; figures are computed from data, not drawn by hand.</span></p>
  <div class="ix-inks" aria-hidden="true">
    <div class="ix-ink" style="--c:var(--op-k)"><b><span class="lang-zh">墨</span><span class="lang-en">Black</span></b><span><span class="lang-zh">原文、事实</span><span class="lang-en">the record</span></span></div>
    <div class="ix-ink" style="--c:var(--op-a)"><b><span class="lang-zh">靛</span><span class="lang-en">Indigo</span></b><span><span class="lang-zh">我方、已定的</span><span class="lang-en">ours, settled</span></span></div>
    <div class="ix-ink" style="--c:var(--op-b)"><b><span class="lang-zh">朱</span><span class="lang-en">Vermilion</span></b><span><span class="lang-zh">对方、新听到的、要当心的</span><span class="lang-en">theirs, newly heard, needs care</span></span></div>
    <div class="ix-ink" style="--c:var(--op-ab)"><b><span class="lang-zh">叠印紫</span><span class="lang-en">Overprint purple</span></b><span><span class="lang-zh">两边都认的</span><span class="lang-en">accepted by both</span></span></div>
  </div>
</div></section>

<section class="gal-sec"><div class="op-wrap">
  <div class="gal-head"><h2><span class="lang-zh">每个视觉决定,对应一个读总结时的麻烦</span><span class="lang-en">Every visual decision answers a problem of reading summaries</span></h2><p><span class="lang-zh">这套风格是从需求推出来的,不是先有画风再往里填内容。</span><span class="lang-en">The style was derived from the need, not chosen first and filled in later.</span></p></div>
  <div class="ix-why">
    <div><h3><span class="lang-zh">一个人的想法,被读成大家的共识</span><span class="lang-en">One person's view gets read as consensus</span></h3><p><span class="lang-zh">所以两边各用一色。只有双方当场确认的才印成紫;一方提了、对方没反对,只画两个半叠的圆。</span><span class="lang-en">So each side has its own ink. Purple is reserved for what both confirmed; a proposal nobody opposed gets two half-overlapping circles.</span></p><div class="ix-demo">{{mark:consensus}}{{mark:lean}}{{mark:split}}{{mark:open}}</div></div>
    <div><h3><span class="lang-zh">口头报的数和书面的数混在一张表里</span><span class="lang-en">Spoken and written numbers share one table</span></h3><p><span class="lang-zh">所以每个数带一个五格标记,格子越满越硬。实地是落在纸上的,网点是听说的,空框是推出来的。</span><span class="lang-en">So every number carries a five-cell mark: the fuller, the firmer. Solid means on paper, dots mean heard, an empty frame means derived.</span></p><div class="ix-demo">{{mark:written}}{{mark:oral}}{{mark:old}}{{mark:derived}}</div></div>
    <div><h3><span class="lang-zh">出处和「这是推断」把句子切碎</span><span class="lang-en">Citations and caveats chop sentences up</span></h3><p><span class="lang-zh">所以出处进页边,正文里只留一个小数字。来源用方形标记:第三方记录、我方所见、对方自述、推断。</span><span class="lang-en">So sources go to the margin and the sentence keeps only a small number. Square marks tell the source: third-party record, seen by us, their claim, inferred.</span></p><div class="ix-demo">{{mark:third}}{{mark:ours}}{{mark:self}}{{mark:infer}}</div></div>
    <div><h3><span class="lang-zh">「建议」被当成「决定」执行了</span><span class="lang-en">Advice gets executed as a decision</span></h3><p><span class="lang-zh">所以「要你定的事」是一张三色卡:靛是已定的,朱是新听到的,压在两者之间的紫块是建议,上面写着谁定、哪天前定。</span><span class="lang-en">So each decision is a three-ink card: indigo for what is settled, vermilion for what was heard, and the purple block between them is the advice, with who decides and by when.</span></p></div>
    <div><h3><span class="lang-zh">图注写着结论,图里却要自己找</span><span class="lang-en">The caption states a finding the figure makes you hunt for</span></h3><p><span class="lang-zh">所以图直接画要判断的那个量:超上限多少、离交付日几天、多少条信息有凭据。标题写结论,数由代码算。</span><span class="lang-en">So a figure draws the quantity being judged: how far over the ceiling, how many days to the date, how many facts are backed. Titles state the finding; numbers are computed.</span></p></div>
    <div><h3><span class="lang-zh">颜色一多,就不知道哪个颜色是什么意思</span><span class="lang-en">With many colours, none of them means anything</span></h3><p><span class="lang-zh">所以只有两种彩色。要分更多档,靠网点、平网、空框和虚线,它们同时表示把握大小。深色主题另画,不反相。</span><span class="lang-en">So there are only two colours. Finer grades come from dots, tints, empty frames and dashes, which also show confidence. The dark theme is drawn separately, not inverted.</span></p></div>
  </div>
</div></section>

<section class="gal-sec"><div class="op-wrap">
  <div class="gal-head"><h2><span class="lang-zh">图:画要判断的那个量</span><span class="lang-en">Figures: draw the quantity being judged</span></h2><p><span class="lang-zh">{{count:all}} 张图例里挑四张。全部在<a href="diagrams.html">图例库</a>。</span><span class="lang-en">Four of {{count:all}}. See them all in the <a href="diagrams.html">gallery</a>.</span></p></div>
  <figure class="op-figure gal-card"><h4 class="op-fig-t">{{title:money-margin}}</h4>{{fig:money-margin}}<figcaption><span class="rd"><span class="lang-zh">读图</span><span class="lang-en">Read</span></span>{{desc:money-margin}}</figcaption></figure>
  <figure class="op-figure gal-card"><h4 class="op-fig-t">{{title:company-profile-factory}}</h4>{{fig:company-profile-factory}}<figcaption><span class="rd"><span class="lang-zh">读图</span><span class="lang-en">Read</span></span>{{desc:company-profile-factory}}</figcaption></figure>
  <figure class="op-figure gal-card"><h4 class="op-fig-t">{{title:decide-track}}</h4>{{fig:decide-track}}<figcaption><span class="rd"><span class="lang-zh">读图</span><span class="lang-en">Read</span></span>{{desc:decide-track}}</figcaption></figure>
  <figure class="op-figure gal-card"><h4 class="op-fig-t">{{title:talk-converge}}</h4>{{fig:talk-converge}}<figcaption><span class="rd"><span class="lang-zh">读图</span><span class="lang-en">Read</span></span>{{desc:talk-converge}}</figcaption></figure>
</div></section>

<section class="gal-sec"><div class="op-wrap">
  <div class="gal-head"><h2><span class="lang-zh">两张示范页</span><span class="lang-en">Two sample pages</span></h2><p><span class="lang-zh">内容是编的,结构是真的:首屏够做决定,往下是依据。</span><span class="lang-en">The content is made up; the structure is real: the first screen is enough to decide, the rest is evidence.</span></p></div>
  <div class="ix-pages">
    <a href="supplier-compare.html"><b><span class="lang-zh">三家代工厂,谁做首批 100 台</span><span class="lang-en">Three contract makers: who builds the first 100 units</span></b><span><span class="lang-zh">供应商对比。要求清单、报价拆分、这笔账有多硬、公司画像、验证门和翻转条件。</span><span class="lang-en">Supplier comparison: requirements, quote breakdown, how firm the numbers are, company portraits, gates and flip conditions.</span></span></a>
    <a href="meeting-minutes.html"><b><span class="lang-zh">和榆木的第一次会</span><span class="lang-en">First meeting with the factory</span></b><span><span class="lang-zh">会议纪要。时间花在哪、谁主张什么、哪几条待办没人认领;每句引用带时间戳。</span><span class="lang-en">Minutes: where the time went, who held which view, which to-dos have no owner; every quote carries a timestamp.</span></span></a>
  </div>
</div></section>

<section class="gal-sec"><div class="op-wrap">
  <div class="gal-head"><h2><span class="lang-zh">怎么用</span><span class="lang-en">How to use it</span></h2><p><span class="lang-zh">内容写成数据,图写成「图型 + 数」,一条命令出单文件 HTML。</span><span class="lang-en">Write the content as data and each figure as a chart type plus numbers; one command builds a single HTML file.</span></p></div>
  <pre class="ix-code"><code>node skills/overprint-design/scripts/build_summary.mjs &lt;page-dir&gt; -o summary_v0.1.html
node skills/overprint-design/scripts/build_summary.mjs --blocks     # block types, chart types, marks</code></pre>
  <p class="ix-note"><span class="lang-zh">页面目录里放 <code>page.json</code>(或 <code>page.mjs</code>)和 <code>figures.json</code>(或 <code>figures.mjs</code>)。字段说明见 <code>skills/overprint-design/references/page-format.md</code>,最小范例在 <code>examples/skeleton/</code>。</span><span class="lang-en">A page directory holds <code>page.json</code> (or <code>page.mjs</code>) and <code>figures.json</code> (or <code>figures.mjs</code>). Fields are documented in <code>skills/overprint-design/references/page-format.md</code>; a minimal example lives in <code>examples/skeleton/</code>.</span></p>
</div></section>
</main>
<footer class="op-foot"><div class="op-wrap">
  <div class="op-colorbar" aria-hidden="true"><i style="background:var(--op-k)"></i><i style="background:var(--op-a)"></i><i style="background:var(--op-ab)"></i><i style="background:var(--op-b)"></i><i style="background:var(--op-b-tint)"></i><i style="background:var(--op-a-tint)"></i></div>
  <p><span class="lang-zh">出处:明代的朱墨套印本(正文印墨,批注印朱)、孔版专色叠印、把注放在页边的排法。页面里的公司、人名、价格都是编的。</span><span class="lang-en">Sources: Ming-dynasty two-colour editions (text in black, commentary in red), spot-colour stencil printing, and margin notes. Every company, name and price on these pages is made up.</span></p>
</div></footer>
<script src="../../skills/overprint-design/assets/page.js"></script>
</body>
</html>
