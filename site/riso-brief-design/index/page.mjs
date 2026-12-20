// Riso Brief 的展示页。它自己就是一页 Riso Brief:同一个 render.mjs、同一份 riso-brief.css。
// 由 skills/riso-brief-design/scripts/build.mjs 生成 demos/riso-brief-design/index.html。
import { Riso } from '../../../skills/riso-brief-design/scripts/render.mjs';
import { ALL } from './figures.mjs';
import { loadPageDir, compose } from '../../../skills/riso-brief-design/scripts/build_summary.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// 三张示范页的入口卡片:问题、答案、图数都从那三页自己的数据里取,不另抄一份
const PAGES = join(dirname(fileURLToPath(import.meta.url)), '../../../skills/riso-brief-design/templates/pages');
const strip = s => String(s).replace(/\[\[.*?\]\]/g, '');
async function entry(name, kind, meta) {
  const { page, figs } = compose(await loadPageDir(join(PAGES, name)));
  const a = strip(page.answer).replace(/\|/g, '').replace(/==([^=]+)==/g, '<mark>$1</mark>');
  return `<a class="rb-card" href="./${name}.html"><span class="k">${kind}</span><span class="q">${strip(page.title)}</span><span class="a">${a}</span><span class="m"><span>${meta}</span><b>${figs.length} 张图 →</b></span></a>`;
}
const cards = (await Promise.all([
  entry('supplier-compare', '多家对比', '结论摘要 · 同一把尺子 · 我的建议'),
  entry('meeting-minutes', '会议纪要', '谁怎么说 · 时间花在哪 · 待办'),
  entry('stage-report', '阶段汇报', '节点 · 三条线 · 风险'),
])).join('');
// 进度类两张:周报、日报
const progressCards = (await Promise.all([
  entry('weekly-report', '周报', '按事归类 · 说好的做完没有 · 下两周'),
  entry('daily-report', '日报', '今天推了什么 · 明天 · 卡在哪'),
])).join('');

const G = Riso.GRADES, nTypes = Riso.libTypes.length, nFigs = ALL.length, nCats = new Set(ALL.map(f => f.cat)).size;
const gradeLook = { doc: '实心黑', ours: '实心蓝', self: '赭石线圈', relay: '赭石虚线圈', infer: '蓝虚线圈', open: '垫黄' };
const chip = g => `<span class="rb-ref" data-g="${g}" style="margin-left:0">${Riso.GRADE_ORDER.indexOf(g) + 1}</span> ${gradeLook[g]}`;
const gradeEg = {
  doc: '报价单第 2 页写着每台 2,240 元',
  ours: '我们 12 月 16 日到厂，数到 3 条组装线',
  self: '销售说月产能 4 万台',
  relay: '同行说它去年丢过一个大客户',
  infer: '按 3 条线、两班算，月产能在 2 万台上下',
  open: '问了两次模具归谁，没有答复',
};

const inks = [
  ['blue', '花青', '#3E5C76', '我方，核实过的', '读的人最先要分清「谁说的」。花青的是我们自己看到、算过的。'],
  ['coral', '赭石', '#A8573A', '对方，新听到的，要当心的', '对方说的话和我们核实的话不能长得一样，不然没法判断能不能拿去签。'],
  ['hi', '淡藤黄', '#EAD58F', '等人定，待确认', '一页里等着读的人点头的地方不多。垫黄以后扫一眼就找得到。'],
  ['green', '石绿', '#4E7D6A', '共识，已经定了', '定了的事印石绿，和「建议」「等人定」分开：绿在读的人心里就是可以往下走了。'],
];

const lab = `<div class="rb-lab">
  <p class="rb-lab-q" id="taste-q"></p>
  <div class="rb-lab-ab"><button type="button" id="taste-a" aria-label="选 A"></button><button type="button" id="taste-b" aria-label="选 B"></button></div>
  <div class="rb-lab-2">
    <div>
      <h3 class="rb-lab-h"><span class="lang-zh">也可以直接说</span><span class="lang-en">Or just say it</span></h3>
      <p class="rb-lab-hint"><span class="lang-zh">认得「太密」「标题太大」「图里的字太小」「出处太碍事」这一类说法。</span><span class="lang-en">It knows phrases like "too dense", "headline too big", "labels too small".</span></p>
      <div class="rb-lab-say"><input id="taste-say" type="text" aria-label="说一句你的感受"><button type="button" class="rb-btn" id="taste-say-go"><span class="lang-zh">记下</span><span class="lang-en">Record</span></button></div>
      <p class="rb-lab-heard" id="taste-heard" aria-live="polite"></p>
      <h4 class="rb-lab-h" style="margin-top:22px"><span class="lang-zh">按你现在的口味排出来</span><span class="lang-en">Set to your taste so far</span></h4>
      <p class="rb-lab-hint"><span class="lang-zh">右下角的黑点是小印。点开它，能看到每个量是被你的哪几次选择挪动的。</span><span class="lang-en">The black dot is the seal. Open it to see which of your picks moved each setting.</span></p>
      <div class="rb-lab-mine" id="taste-mine"></div>
    </div>
    <div>
      <h4 class="rb-lab-h"><span class="lang-zh">现在的口味</span><span class="lang-en">Current taste</span></h4>
      <p class="rb-lab-hint"><span class="lang-zh">竖线是默认值，圆点是你的；变蓝的是已经挪动过的。</span><span class="lang-en">Tick: house default. Dot: yours. Blue: moved.</span></p>
      <div id="taste-knobs"></div>
      <div class="rb-lab-log" id="taste-log" aria-live="polite"></div>
      <div class="rb-lab-btns">
        <button type="button" class="rb-btn" id="taste-apply"><span class="lang-zh">把这一页按我的口味重排</span><span class="lang-en">Re-set this page to my taste</span></button>
        <button type="button" class="rb-btn" data-v="line" id="taste-undo"><span class="lang-zh">恢复默认</span><span class="lang-en">House style</span></button>
        <button type="button" class="rb-btn" data-v="line" id="taste-export"><span class="lang-zh">导出记录</span><span class="lang-en">Export log</span></button>
        <button type="button" class="rb-btn" data-v="line" id="taste-reset"><span class="lang-zh">清空重来</span><span class="lang-en">Start over</span></button>
      </div>
    </div>
  </div>
</div>`;


export default {
  file: 'index', kind: '设计风格', date: '2026-12-20', status: '给总结页用',
  pageTitle: 'Riso Brief · 给总结页用的设计风格',
  description: '会议纪要、调研总结、供应商对比、阶段汇报用的单文件网页风格：答案印在首屏，每句话带出处，图由代码从数据里算。',
  title: '一页总结，怎么让人十秒看到结论，又信得过它？',
  answer: '把答案==印成海报==，|每句话带着出处。',
  lead: `Riso Brief 是给会议纪要、调研总结、多家对比、阶段汇报用的网页风格。首屏只做一件事：把这一页的答案印到最大，旁边一块黄色列出等你定的事。往下每句话都标着是谁说的、算哪一档，图里的数由代码从同一份数据里算出来。**读的人看完首屏就能定，想查再往下翻。**`,
  meta: [['用在', '会议纪要、调研总结、多家供应商对比、阶段汇报；周报、日报'], ['不用在', '产品宣传页、产品介绍、数据看板、讲原理的图解'], ['怎么出', 'data.json 放数、page.json 放文字，带图再加 figures.json，一条命令出一页']],
  askTitle: '动笔前要你定的 3 件事',
  askNote: '风格管版式和图，这三件事只有写的人能定。',
  cut: '读到这里就知道它长什么样，下面是每一样为什么这么定',
  counts: [
    { value: 4, unit: '种', label: '墨，一种一个意思', to: '#ink', c: 'g' },
    { value: 6, unit: '档', label: '出处，长相各不相同', to: '#source' },
    { value: nTypes, unit: '种', label: `图型，${nFigs} 张图例`, to: '#figs', c: 'c' },
    { value: 10, unit: '个', label: '量可以按你的口味调', to: '#taste' },
  ],
  decideLabels: { had: '通常怎么写', heard: '读的人怎么想', advice: '这里怎么定', ifnot: '不定会怎样' },
  decide: [
    { title: '这一页回答哪一个问题', who: '写的人', short: '标题写成问题，答案印到最大',
      had: '标题写成「12 月 22 日选厂会纪要」。它只说了这是一份什么文件。',
      heard: '读的人是带着问题来的：厂定了没有？标题不答，他只能往下翻着找。',
      advice: '标题写成那个问题，下面紧跟一句答案，印到首屏最大。答案里最要紧的几个字垫黄。',
      ifnot: '首屏没有东西可以印大，这个风格就只剩一张普通的文档。' },
    { title: '哪几件事在等读的人点头', who: '写的人', short: '挑出来放进黄色那一块，每件配建议和期限',
      had: '结论、待办、请示混在正文里，靠「请领导定夺」几个字提示。',
      heard: '老板读完一页，不确定哪几句是在等他拍板，也不知道不拍会怎样。',
      advice: '挑出来放进首屏右边的黄块。每件事三栏：原来怎么打算、这次听到什么、建议怎么定，再加一句不定会怎样。',
      ifnot: '要定的事散在正文里，会被当成已经定了。' },
    { title: '每句话算哪一档', who: '写的人', short: '逐句标出处，分六档',
      had: '「对方说月产能 4 万台」和「我们数到 3 条线」写出来是一样的字。',
      heard: '读的人分不出哪句能拿去签合同，哪句只是销售随口说的。',
      advice: '每句话后面跟一个小圆点，圆点的长相就是分级；出处的原文排在页边，不打断正文。',
      ifnot: '整页的话看起来一样硬，其实一半是口头的。' },
  ],
  sections: [
    { id: 'fixed', nav: '定死的', kicker: '定死的五样', title: '这五样不随内容变，变了就不是它了', blocks: [
      '一个风格要定死的东西应该很少。下面每一样都对着总结页的一个阅读问题；右边一栏写的是拿掉它以后，读的人会卡在哪。',
      { type: 'table', head: ['定死的', '长什么样', '没有它会怎样'], rows: [
        ['答案当海报', '标题是这一页回答的问题，下面一句答案印到最大，要紧的字垫黄', '读的人要翻到第三屏才知道结论，多数人翻不到'],
        ['颜色就是含义', '蓝是我方，赭石是对方，黄是等人定，绿是共识；别处不用这四种颜色', '颜色变成装饰，读的人得逐个看图例，下一页又要重学一遍'],
        ['出处在页边，长相就是分级', '正文里一个小圆点，出处原文排在右边页边；六档六种长相', '要么不知道谁说的，要么括号里的出处把正文切碎'],
        ['「要你定的事」单独一块', '首屏右边一整块黄；全定了以后印成绿', '等人点头的事混在结论里，被当成已经定了'],
        ['数只有一份', '首屏、图、表、待办里的数都从 data.json 里取，图由代码画', '首屏写 3 条，表里是 4 条；读的人发现一次，整页都不信了'],
      ] },
      { type: 'note', title: '放开的', text: '节的多少和顺序、用哪几张图、正文长短、要不要目录，都由内容定。留白、字号、行宽、淡色底的浓淡这些量可以按读的人的口味调，见下面[口味那一节](#taste)。' },
    ] },
    { id: 'decide', nav: '要你定的', kicker: '动笔前', title: '三件事只有写的人能定', blocks: [
      '这一块平时用来放「要老板定的事」。这里借它说明风格替不了你的三个决定：每件分三段:通常怎么写、读的人怎么想、在这个风格里怎么定。',
      { type: 'decide' },
    ] },
    { id: 'ink', nav: '四种墨', kicker: '颜色', title: '四种墨，一种只有一个意思', legend: false, blocks: [
      '孔版印刷一次只上一种专色，每种颜色有固定的活。这里借的是这个规矩，不是它的纸纹和错位。纸是宣纸色，字是松烟墨；四种颜色都压低了饱和度，只在要读的人看的地方出现，别处都是黑白灰。',
      { type: 'html', html: `<div class="rb-wide"><div class="rb-inks">${inks.map(([c, name, hex, means, why]) => `<div class="rb-ink" data-c="${c}"><b>${name}</b><code>${hex}</code><span>${means}</span><em>${why}</em></div>`).join('')}</div></div>` },
      '深色主题不是把浅色反过来。纸换成近黑以后，蓝要提亮才看得清，淡色底要加浓才分得出，所以每个颜色在深色下单独定了一个值。右上角的按钮可以切过去看。',
    ] },
    { id: 'source', nav: '出处六档', kicker: '谁说的，算不算数', title: '出处分六档，圆点的长相就是分级', legend: false, blocks: [
      `下面六句话各是一档。宽屏上出处排在右边页边，和那句话在同一行；手机上点一下圆点，出处在段落下面展开。实心的两档可以直接拿去签，线圈和虚线的四档要先换成书面的。`,
      ...Riso.GRADE_ORDER.map(g => `**${G[g].zh}**：${gradeEg[g]}[[${G[g].d}|${g}]]。`),
      { type: 'table', head: ['分级', '圆点长相', '什么算这一档', '能不能直接用'], rows: Riso.GRADE_ORDER.map(g => [
        `**${G[g].zh}**`, chip(g), G[g].d, G[g].hard ? '能' : '先换成书面的或到场核实' ]) },
      '页尾那条「这一页的话有多硬」的横条，是把整页的出处按这六档数出来排成的，页面最顶上那条细色带是同一组数。一页里线圈和虚线占了一半，读的人就知道该打几折。统计条默认放页尾，首屏留给判断；要放首屏，`page.json` 写 `"firm": "hero"`。',
    ] },
    { id: 'figs', nav: '图', kicker: `图 · ${nTypes} 种图型，${nFigs} 张图例`, title: '每张图只讲一件文字讲不清的事', blocks: [
      `图例分两块、${nCats} 类：决策类是钱、比较、公司画像、时间、决策、谁说的、关系；进度类给周报、日报用，画推了几步、说好的日子守没守住、卡在谁那里。图的标题写的是这张图的结论，标题里的数是画图的代码算出来的，改了数据，标题跟着变。下面是其中五张，[全部 ${nFigs} 张在这里](./diagrams.html)。`,
      { type: 'h3', text: '比：多家放在同一把尺子上' },
      { type: 'fig', id: 'rulers-four' },
      { type: 'h3', text: '钱：一个总数里有几成是口头的' },
      { type: 'fig', id: 'hardness-quote' },
      { type: 'h3', text: '公司画像：对方说的和我们查到的差多少' },
      { type: 'fig', id: 'claims-yumu' },
      { type: 'h3', text: '改主意：什么情况下结论要翻' },
      { type: 'fig', id: 'switch-yumu' },
      { type: 'h3', text: '进度：说好的日子守没守住' },
      { type: 'fig', id: 'slips-week' },
      '手机上不把宽图缩小了事。每张图按 340 宽另画一遍，行和列重新排，字号不变。',
    ] },
    { id: 'pages', nav: '示范页', kicker: '五张示范页', title: '同一个项目，决策类三张，进度类两张', blocks: [
      '五页讲的是同一个虚构的项目：一款便携电源找代工厂。公司、人名、价格都是编的。',
      { type: 'h3', text: '决策类：读完要定一件事' },
      { type: 'html', html: `<div class="rb-wide"><div class="rb-cards">${cards}</div></div>` },
      { type: 'h3', text: '进度类：周报和日报' },
      { type: 'html', html: `<div class="rb-wide"><div class="rb-cards">${progressCards}</div></div>` },
    ] },
    { id: 'taste', nav: '口味', kicker: '越用越懂你', title: '挑你更愿意读的那一张，它会记住', blocks: [
      '同一页总结，有人嫌挤，有人嫌翻得久。定死的五样不动，剩下 8 个量和 2 个选项可以跟着读的人走：留白、答案句大小、行宽、正文字号、图中字号、色块粗细、淡色底浓淡、动画快慢，加上主题和出处放哪。',
      '下面每一题左右两张只差一个量。选一次，那个量往你选的那边挪一点；说一句「太密了」也算。记录只存在你自己的浏览器里。',
      { type: 'html', html: `<div class="rb-wide">${lab}</div>` },
      { type: 'note', title: '和命令行是同一套', text: '导出的记录交给 `taste.mjs import`，之后出页面前跑一次 `taste.mjs --style=riso-brief suggest`，就按这个人的口味排。别的风格里说过「字太小」，在这里也算数，只是分量减半。' },
      { type: 'h3', text: '风格自己也在改' },
      '口味是一个人的偏好，改的是上面那些量。另一件事是风格本身的规矩写得对不对，那一头接的是 design-evolve：固定一份测试内容，改一条规矩，重出一页，四个评审各打三次分取平均，分数涨了才留，不涨就退回去。每一轮都记在 `evolution/ledger.tsv` 里。同一类抱怨在很多人的口味记录里反复出现，说明该改的是默认值，它就成了下一轮的题目。',
    ] },
    { id: 'use', nav: '怎么用', kicker: '怎么用', title: '给内容和数据，一条命令出一页', blocks: [
      '一页总结是一个目录：`data.json` 放数，`page.json` 放文字，有图再放一个 `figures.json` 写图的规格。文字和图里要用数的地方都写成取数的式子，不手抄。图法库里没有合适的图型，可以在同一个目录放 `figtypes.mjs` 自己写一个，走同一套出页和检查。',
      { type: 'html', html: `<pre class="rb-term"><span class="c"># 出一页（单文件，样式和图都写在里面）</span>
node skills/riso-brief-design/scripts/build_summary.mjs 页面目录 -o 总结.html
<span class="c"># 有哪些块、图型、标记可以用</span>
node skills/riso-brief-design/scripts/build_summary.mjs --blocks
<span class="c"># 查：图里该有的点有没有画出来，印的数和数据对不对得上</span>
node skills/riso-brief-design/scripts/check_figures.mjs 总结.html
<span class="c"># 按某个人的口味出</span>
node skills/design-taste/scripts/taste.mjs --style=riso-brief suggest --json > taste.json
node skills/riso-brief-design/scripts/build_summary.mjs 页面目录 --taste=taste.json</pre>` },
      '完整说明在 [SKILL.md](https://github.com/TbusOS/sky-skills/blob/main/skills/riso-brief-design/SKILL.md)；每种图要哪些字段、能算出哪些数，在 `references/recipes.md`。',
    ] },
    { id: 'notdone', nav: '没做的', kicker: '没做的', title: '这个风格现在做不到的事', blocks: [
      { type: 'notdone', items: [
        { t: '正文只有中文', why: '界面上的小标题和按钮有英文，示范页的正文没有翻译。' },
        { t: '图不能在页面上交互', why: '悬停看数值、点选筛选都没有。图是静态的，数都直接印在图上。' },
        { t: '没有地图和照片', why: '工厂在哪、产线长什么样，现在只能用文字和数字说。' },
        { t: '打印只做了基本处理', why: '打印时去掉顶栏和目录，页边注改成跟在段落后面；没有分页排版。' },
      ] },
      { type: 'h3', text: '来源' },
      { type: 'sources', items: [
        '字体：Noto Sans SC（SIL OFL 1.1）、IBM Plex Mono（SIL OFL 1.1）',
        '孔版印刷只借了「专色少、叠印出第三色」这条规矩，纸纹、错位、网点都没有用',
        '示范页里的公司、人名、价格都是编的',
      ] },
    ] },
  ],
  footer: ['Riso Brief 是 [sky-skills](../../index.html) 里的一个设计风格。这一页也是用它自己出的。', '图例库：[全部图例](./diagrams.html) · 说明：[SKILL.md](https://github.com/TbusOS/sky-skills/blob/main/skills/riso-brief-design/SKILL.md)'],
};
