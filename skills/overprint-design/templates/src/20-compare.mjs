// 多家对照:同一把尺子量几家。
import { SHORT, total } from './_story.mjs';
import { createRequire } from 'node:module';
const { fmt } = createRequire(import.meta.url)('../../assets/plate.js');

export const REQS = [
  { name: '100 台的小单肯接', must: true, cells: ['fit', 'check', 'no'] },
  { name: '板子和 BIOS 我们能改', must: true, cells: ['check', 'fit', 'unfit'] },
  { name: '3 月 20 日前交货', must: true, cells: ['fit', 'fit', 'fit'] },
  { name: '每台不超过成本上限', must: true, cells: ['unfit', 'unfit', 'no'] },
  { name: '外壳图纸和模具归我们', must: true, cells: ['fit', 'check', 'fit'] },
  { name: '海外售后能换机', must: false, cells: ['check', 'fit', 'fit'] },
  { name: '有现成的无线认证', must: false, cells: ['fit', 'fit', 'check'] },
  { name: '自己不做同类产品', must: false, cells: ['fit', 'unfit', 'unfit'] },
];

export default [
  {
    id: 'compare-scorecard', cat: 'compare',
    title: { zh: '硬要求 × 三家', en: 'Requirements × three candidates' },
    spec: { type: 'scorecard', cols: SHORT, rows: REQS, pick: 0 },
    desc: f => ({
      zh: `${f.rows} 条要求里前 ${f.must} 条是必须的。${f.cols.map((c, j) => `${c}有 ${f.mustFail[j]} 条必须项不过`).join(',')}。待核实的格子最多的是${f.cols[f.tally.map(t => t.check).indexOf(Math.max(...f.tally.map(t => t.check)))]},它的结论最可能变。`,
      en: `Five of the eight rows are must-haves. The column with the most dashed circles is the one whose verdict can still move.`,
    }),
  },
  {
    id: 'compare-rulers', cat: 'compare',
    title: { zh: '平行尺:线一交叉就是取舍', en: 'Parallel rulers: where lines cross, there is a trade-off' },
    spec: { type: 'rulers', vendors: SHORT.map(name => ({ name })), dims: [
      { name: '每台报价', values: [0.86, 0.66, 0.22], raw: [fmt(total('榆木')), fmt(total('栖川')), fmt(total('南屿'))] },
      { name: '交期', values: [0.3, 0.78, 0.7], raw: ['11 周', '7 周', '8 周'] },
      { name: '做工', values: [0.45, 0.6, 0.9], raw: ['5 分', '6 分', '9 分'] },
      { name: '肯改多少', values: [0.8, 0.62, 0.25], raw: ['可开模', '可改板', '只换色'] },
      { name: '起订量', values: [0.9, 0.55, 0.15], raw: ['100 台', '300 台', '1,000 台'] }] },
    desc: f => ({
      zh: `${f.dims} 把尺里${f.leader}有 ${Math.max(...f.lead)} 把排在最右。它的线在「交期」那里折回左边:便宜、肯改、肯接小单,代价是慢。南屿的线正相反。`,
      en: `One vendor leads on most rulers but folds back on lead time: cheap and flexible, at the price of being slow.`,
    }),
  },
  {
    id: 'compare-radar', cat: 'compare',
    title: { zh: '叠印雷达:两家的本事叠起来看', en: 'Overprint radar: two capability outlines, overlaid' },
    spec: { type: 'radar', max: 5, axes: ['结构开模', '主板定制', 'BIOS 维护', '量产品控', '认证经验', '海外售后'], a: { name: '榆木', values: [5, 3, 2, 3, 4, 2] }, b: { name: '南屿', values: [2, 4, 4, 5, 3, 5] } },
    desc: f => ({
      zh: `紫色是两家都有的本事。靛色露出来的是榆木多的(${f.aLead.join('、')}),朱色露出来的是南屿多的(${f.bLead.join('、')})。两家几乎互补:要省事选南屿,要改得动选榆木。`,
      en: `Purple is what both can do. The exposed blue and red show the two vendors are close to complementary.`,
    }),
  },
  {
    id: 'compare-multiples', cat: 'compare',
    title: { zh: '三家并排,同一把尺', en: 'Three side by side, on one scale' },
    spec: { type: 'multiples', unit: '周', cats: ['打样', '开模', '试产', '认证', '量产交付'], panels: [
      { name: '榆木', sub: '合计 21 周', values: [2, 11, 3, 3, 2] }, { name: '栖川', sub: '合计 14 周', values: [2, 5, 2, 3, 2] }, { name: '南屿', sub: '认证没报', values: [3, 6, 2, null, 2] }] },
    desc: f => ({
      zh: `每格是一家,条长用同一个刻度(最长 ${f.max} 周)。榆木慢就慢在开模一段;南屿没报认证要多久,这一格不能当成零。`,
      en: `Each panel is one vendor on a shared scale. One vendor’s delay is a single stage; another left a stage unquoted.`,
    }),
  },
  {
    id: 'compare-dumbbell', cat: 'compare',
    title: { zh: '已有的和新听到的,差在哪', en: 'What we had vs what we just heard' },
    spec: { type: 'dumbbell', unit: '周', aLabel: '计划里写的', bLabel: '榆木会上说的', rows: [
      { name: '外观冻结到开模完成', a: 8, b: 11 }, { name: '试产', a: 3, b: 3 }, { name: '认证', a: 4, b: 3 }, { name: '量产到交付', a: 2, b: 2 }] },
    desc: f => ({
      zh: `四段里有 ${f.worse} 段比计划慢,合起来${f.total > 0 ? '晚' : '早'} ${Math.abs(f.total)} 周。晚的全在开模一段;认证反而快了 1 周,但那是对方自己说的。`,
      en: `Net ${Math.abs(f.total)} weeks later than planned, all of it in tooling.`,
    }),
  },
  {
    id: 'compare-slope', cat: 'compare',
    title: { zh: '第一次报价到第二次报价', en: 'First quote to second quote' },
    spec: { type: 'slope', w: 720, left: '11 月报价', right: '12 月报价', rows: [
      { name: '榆木', a: 2310, b: total('榆木') }, { name: '栖川', a: 2350, b: total('栖川') }, { name: '南屿', a: 2540, b: total('南屿') }] },
    desc: f => ({
      zh: `一个月里只有榆木降了价(${fmt(f.diffs[0])} 美元),栖川没动,南屿涨了 ${fmt(f.diffs[2])}。差距在拉开,方向对榆木有利。`,
      en: `Over a month only one vendor came down; one held and one rose.`,
    }),
  },
  {
    id: 'compare-options', cat: 'compare',
    title: { zh: '四个方案,含「先不做」', en: 'Four options, including “not yet”' },
    spec: { type: 'options', options: [
      { name: '榆木做主力,首批用公模', pick: true, gain: '价格最低,3 月能交', cost: '每台约 2,240 美元;第二批再开模', risk: '首批外观和别家机器撞脸', reversible: 2 },
      { name: '榆木做主力,首批就开模', gain: '外观一步到位', cost: '另加 38,000 美元;晚 3 周', risk: '错过 3 月 20 日', reversible: 0 },
      { name: '改选栖川', gain: '交期最稳', cost: '每台多 110 美元;起订 300 台', risk: '它自己也做同类机器', reversible: 1 },
      { name: '维持现状,先不签', tag: '对照', gain: '多等一轮报价', cost: '每等一周,交付晚一周', risk: '内存锁价 1 月到期', reversible: 3 }] },
    desc: f => ({
      zh: `推荐的是「${f.pick}」。它不是最省事的,但选错了还能退;「${f.irreversible.join('」「')}」一旦付了钱就退不回去。`,
      en: `The recommended option is not the easiest, but it can be undone; one alternative cannot.`,
    }),
  },
];
