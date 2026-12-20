// Riso Brief 的图例页:图例库(templates/src/*.mjs)里的每一张,按要回答的问题分类;类再分两块:决策类、进度类(categories.json 的 group)。
// 由 skills/riso-brief-design/scripts/build.mjs 生成 demos/riso-brief-design/diagrams.html。
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Riso } from '../../../skills/riso-brief-design/scripts/render.mjs';
import { ALL } from '../index/figures.mjs';

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '../../../skills/riso-brief-design');
const CATS = JSON.parse(readFileSync(join(SKILL, 'templates/categories.json'), 'utf8'));
const ask = {
  money: '这笔钱是多少，超没超，里面有几成是口头的',
  compare: '几家放在一起，谁在哪一项上强，选一家等于放弃什么',
  company: '这家公司自己说的，和查得到的记录差多少',
  time: '哪一段最紧，谁手上同时压着几件事',
  decision: '结论站在哪几个前提上，哪个前提最容易倒',
  voice: '每个议题上谁站哪边，每条结论有几处硬依据',
  relation: '东西从谁到谁，换一家的时候哪些带得走',
  progress: '这段时间推了什么，说好的做完没有，卡在谁那里，接下来排在哪几天',
};
const title = {
  money: '钱：多少，超没超，有多硬',
  compare: '比较：同一把尺子量几家',
  company: '公司画像：说的和查到的',
  time: '时间：哪一段紧，谁压着几件事',
  decision: '决策：什么情况下要改主意',
  voice: '谁说的：站哪边，凭什么',
  relation: '关系：从谁到谁，归谁',
  progress: '进度：推了什么，卡在谁那里',
};
// 两块:决策类(读完要定一件事)和进度类(周报、日报)。categories.json 里没写 group 的算决策类
const GROUPS = [
  { id: 'decision', zh: '决策类', say: '会议纪要、多家对比、阶段汇报用：读完要定一件事，图讲的是凭什么这么定' },
  { id: 'progress', zh: '进度类', say: '周报、日报用：读的人要知道推了什么、说好的做完没有、卡在谁那里，图讲的是说过的和做到的差多少' },
];
const groupOf = c => GROUPS.find(g => g.id === (c.group || 'decision'));
const inGroup = g => CATS.filter(c => groupOf(c) === g);
const nOf = cs => ALL.filter(f => cs.some(c => c.id === f.cat)).length;
const nTypes = Riso.libTypes.length;

export default {
  file: 'diagrams', kind: '图例库', date: '2026-12-20', status: `${ALL.length} 张图例`,
  pageTitle: 'Riso Brief · 图例库',
  description: `总结页里常要画的 ${ALL.length} 张图，按要回答的问题分 ${CATS.length} 类。每张图的数由代码从数据里算。`,
  title: '写总结的时候要画一张图，有没有现成的？',
  answer: `==${ALL.length} 张==现成的，|按你要回答的问题找。`,
  lead: `图例分两块：${GROUPS.map(g => `${g.zh} ${inGroup(g).length} 类 ${nOf(inGroup(g))} 张`).join('，')}，一共 ${nTypes} 种图型。每张图上面一行写着它用在哪，反引号里是图例的名字。图的标题就是这张图的结论，标题里的数是画图的代码从数据里算出来的；把图例的数据换成你的，标题和图一起变。`,
  meta: [['怎么用', '在 figures.json 里写上图型和数据，正文里用图的 id 引它'], ['字段', '每种图要哪些字段、能算出哪些数，见 references/recipes.md'], ['数据', '图例里的公司、人名、价格都是编的']],
  cut: '下面按类排，一类一节',
  counts: CATS.map(c => ({ value: ALL.filter(f => f.cat === c.id).length, unit: '张', label: c.zh, to: '#' + c.id })),
  sections: CATS.map((c, ci) => ({ id: c.id, nav: c.zh, kicker: `${groupOf(c).zh} · ${c.zh} · ${ALL.filter(f => f.cat === c.id).length} 张`, title: title[c.id], blocks: [
    // 图例库是查阅用的,一张图一个小标题是为了好找;告诉去 AI 味检查这一页按查阅型看
    ...(ci === 0 ? [{ type: 'html', html: '<!-- ai-ok-file:AT8 图例库,一张图一个小标题是为了按图型查找 -->' }] : []),
    // 每块的第一类前面说一句这一块是干什么的
    ...(inGroup(groupOf(c))[0] === c ? [{ type: 'note', title: `${groupOf(c).zh}：${inGroup(groupOf(c)).length} 类 ${nOf(inGroup(groupOf(c)))} 张`, text: groupOf(c).say + '。' }] : []),
    `这一类回答的问题：${ask[c.id]}。`,
    ...ALL.filter(f => f.cat === c.id).flatMap(f => [
      { type: 'html', html: `<p class="rb-use rb-wide"><code>${f.id}</code><span>${f.use}</span></p>` },
      { type: 'fig', id: f.id },
    ]),
  ] })),
  footer: ['Riso Brief 是 [sky-skills](../../index.html) 里的一个设计风格。', '[回到风格说明](./index.html) · 图例的数据在 `skills/riso-brief-design/templates/src/`'],
};
