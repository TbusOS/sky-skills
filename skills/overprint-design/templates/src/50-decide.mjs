// 判断和决策:推荐到「定」之间隔着什么,什么情况下要改主意,风险值多少钱。
import { CEILING, total, PRICE } from './_story.mjs';
import { createRequire } from 'node:module';
const { fmt } = createRequire(import.meta.url)('../../assets/plate.js');

export const TRACK = { type: 'track', w: 1040, from: '推荐:榆木做主力', fromSub: '首批用公模', to: '定', toSub: '签首批 100 台', steps: [
  { gate: '报价按六项拆开', pass: '三家都给了书面的', status: 'done', by: '12-16 收齐' },
  { gate: '榆木把报价补全', pass: '六项都有数,合计不超过 2,240', status: 'doing', by: '阿宁 · 12-19' },
  { if: '补全后高过栖川', then: '改选栖川,起订量再谈' },
  { gate: '看量产机', pass: '做工不低于桌上那台对照机', status: 'todo', by: '老贺 · 12-20' },
  { if: 'BIOS 不给源码也不签维护', then: '找第三方方案商,每台加约 15 美元' },
  { gate: '模具归属写进合同', pass: '合同正文里有这一条', status: 'todo', by: '没人认领 · 签约前' },
] };
export const RISKS = [
  { name: '改配色打样返工', cost: 95, p: 'mid' }, { name: '内存锁价到期后涨价', cost: 60, p: 'high' }, { name: '无线认证要重做', cost: 120, p: 'low' },
  { name: '关税按高税率算', cost: 210, p: 'mid' }, { name: '首批返修率高于备机比例', cost: 45, p: 'mid' },
];

export default [
  {
    id: 'decide-track', cat: 'decide',
    title: { zh: '道岔图:从推荐到定,要过的门和可能的岔路', en: 'Switch track: gates to pass and turnouts on the way to a decision' },
    spec: TRACK,
    desc: f => ({
      zh: `主线直走就是按推荐办。路上有 ${f.gates} 道门,已经过了 ${f.passed} 道,还剩 ${f.left} 道;另有 ${f.switches} 个岔口,碰上任何一个就要拐出去。推荐现在还不能写成「已定」。`,
      en: `Straight ahead is the recommendation. ${f.passed} of ${f.gates} gates are passed; either turnout would divert it.`,
    }),
  },
  {
    id: 'decide-chain', cat: 'decide',
    title: { zh: '判断链(常规画法,留作对照)', en: 'Decision chain (the conventional drawing, kept for comparison)' },
    spec: { type: 'decision', start: '推荐:榆木做主力', startSub: '首批用公模', end: '维持推荐,签首批 100 台', checks: [
      { if: '书面报价高过栖川的 ' + fmt(total('栖川')) + ' 美元', then: '改选栖川,起订量再谈' },
      { if: 'BIOS 不肯给源码,也不肯签维护条款', then: '找第三方方案商,每台加约 15 美元' },
      { if: '量产机做工明显不如样机', then: '首批降到 50 台,先验一轮' }] },
    desc: f => ({
      zh: `同样的 ${f.checks} 个翻转条件,画成一串菱形。条件多了以后好读,但看不出哪些是必须先过的门、哪些是碰上才改的岔路,所以默认用道岔图。`,
      en: `The same conditions as a chain of diamonds. It scales, but hides which checks are gates and which are turnouts.`,
    }),
  },
  {
    id: 'decide-quadrant', cat: 'decide',
    title: { zh: '定位:谁落在我们要的那一格', en: 'Positioning: who lands in the box we want' },
    spec: { type: 'quadrant', sweet: 'tr', x: { label: '肯为我们改多少', lo: '只换色', hi: '肯开模改板' }, y: { label: '肯接多小的单', lo: '1,000 台起', hi: '100 台就接' },
      quads: { tl: '接小单,但改不动', tr: '接小单,也肯改', bl: '不接小单,也改不动', br: '肯改,但要订得多' },
      points: [{ name: '榆木', x: 0.8, y: 0.86, ink: 'a', note: '100 台起,慢:开模 11 周' }, { name: '栖川', x: 0.62, y: 0.4, ink: 'k', note: '300 台起,板子是自己的' }, { name: '南屿', x: 0.16, y: 0.1, ink: 'bi', note: '1,000 台起,做工最好' },
        { name: '公模现货', x: 0.1, y: 0.72, ink: 'n', note: '对照:直接买现成的' }] },
    desc: f => ({
      zh: `右上那一格是我们要的:100 台就接,而且肯改板子。落进去的只有${f.inSweet.join('、')}。栖川肯改,但要订 300 台;南屿做工最好,却在对角。纵向按起订量排,横向是三家各自答应的改动范围。`,
      en: `The top-right box is the one we need. Only one vendor is inside it.`,
    }),
  },
  {
    id: 'decide-exposure', cat: 'decide',
    title: { zh: '风险折成钱:出事的话每台多花多少', en: 'Risk in money: what each would add per unit' },
    spec: { type: 'exposure', unit: '美元 / 台', margin: { value: PRICE * 0.28 - (total('榆木') - CEILING), label: '每台毛利' }, risks: RISKS },
    desc: f => ({
      zh: `条越长,出事越贵;填得越实,越可能出事。最贵的一条是「${f.top}」。很可能和有可能的几条要是都发生,会吃掉每台毛利的 ${f.likelyPct}%。这是几条同时出事的情形,不是预计会亏的数。`,
      en: `Length is cost, fill is likelihood. The likely ones together would take ${f.likelyPct}% of the unit margin.`,
    }),
  },
  {
    id: 'decide-riskmap', cat: 'decide',
    title: { zh: '风险九宫格(常规画法,留作对照)', en: 'Risk grid (the conventional drawing, kept for comparison)' },
    spec: { type: 'riskmap', risks: [{ name: '开模拖期,首批晚到', p: 2, i: 3 }, { name: '内存锁价到期后涨价', p: 3, i: 2 }, { name: '无线认证要重做', p: 1, i: 3 }, { name: '关税按高税率算', p: 2, i: 3 }, { name: '首批返修率高于备机比例', p: 2, i: 1 }] },
    desc: f => ({
      zh: `${f.total} 条风险里有 ${f.high} 条落在右上的朱色区。九宫格能排先后,但「影响」只有高中低三档,说不出一台到底多花多少钱,所以默认用上一张。`,
      en: `${f.high} of ${f.total} risks sit in the red corner. The grid ranks them but cannot say what each costs.`,
    }),
  },
];
