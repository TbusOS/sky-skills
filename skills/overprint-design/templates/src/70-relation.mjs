// 关系、流程和大数字。
import { total, CEILING, BATCH, MOLD } from './_story.mjs';

export default [
  {
    id: 'rel-keep', cat: 'relation',
    title: { zh: '谁留什么,交出去什么', en: 'What we keep and what we hand over' },
    spec: { type: 'flow', nodeW: 230, gapX: 70, heads: ['留在我们手里', '写进合同', '交给代工厂'], nodes: [
      { id: 'goal', col: 0, row: 0, label: '目标和验收标准', sub: '做成什么样算合格', ink: 'a3' }, { id: 'price', col: 0, row: 1, label: '价格红线', sub: '每台成本上限', ink: 'a3' }, { id: 'ip', col: 0, row: 2, label: '外壳图纸和模具', sub: '我们出钱,归我们', ink: 'a3' },
      { id: 'c1', col: 1, row: 0, label: '验货后付尾款', ink: 'n' }, { id: 'c2', col: 1, row: 1, label: '报价按六项拆开', ink: 'n' }, { id: 'c3', col: 1, row: 2, label: '模具归属和独家范围', ink: 'n' },
      { id: 'v1', col: 2, row: 0, label: '组装和老化测试', ink: 'b3' }, { id: 'v2', col: 2, row: 1, label: '备料和排产', ink: 'b3' }, { id: 'v3', col: 2, row: 2, label: '开模和试产', ink: 'b3' }],
      links: [{ from: 'goal', to: 'c1' }, { from: 'c1', to: 'v1' }, { from: 'price', to: 'c2' }, { from: 'c2', to: 'v2' }, { from: 'ip', to: 'c3' }, { from: 'c3', to: 'v3' }] },
    desc: f => ({
      zh: `左边三样不交出去:目标、价格红线、图纸和模具。交给代工厂的只有执行。中间一列是把两边接起来的合同条款,${f.links / 2} 条线每条都要落到纸上。`,
      en: `The left column stays with us; only execution goes to the vendor. The middle column is the contract clauses that connect them.`,
    }),
  },
  {
    id: 'rel-chain', cat: 'relation',
    title: { zh: '一台机器从下单到用户手里', en: 'One unit, from order to the customer' },
    spec: { type: 'flow', nodeW: 150, gapX: 36, nodeH: 70, nodes: [
      { id: 'a', col: 0, label: '我们下单', sub: '付 30% 定金', ink: 'a' }, { id: 'b', col: 1, label: '代工厂备料', sub: '内存按锁价', ink: 'n' }, { id: 'c', col: 2, label: '组装老化', sub: '48 小时', ink: 'n' },
      { id: 'd', col: 3, label: '我们验货', sub: '抽 10 台', ink: 'a' }, { id: 'e', col: 4, label: '发往海外仓', sub: '付尾款', ink: 'n' }],
      links: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }, { from: 'd', to: 'e', label: '合格' }] },
    desc: f => ({
      zh: `${f.nodes} 步里靛色的两步在我们手里:下单和验货。尾款压在验货之后,这是合同里唯一能卡住质量的地方。`,
      en: `Two of the ${f.nodes} steps are ours. The final payment sits after inspection, the one lever on quality.`,
    }),
  },
  {
    id: 'rel-kpi', cat: 'relation',
    title: { zh: '大数字:一排最多五个', en: 'Big numbers: five at most' },
    spec: { type: 'kpi', items: [
      { value: total('榆木'), unit: '美元', label: '榆木每台报价', note: '三家最低', ink: 'a' },
      { value: total('榆木') - CEILING, unit: '美元', label: '比成本上限高', note: '谈价要抹掉的数', ink: 'b' },
      { value: MOLD / BATCH, unit: '美元', label: '开模费摊到每台', note: '按首批 100 台', ink: 'b' },
      { value: 11, unit: '周', label: '开模要多久', note: '计划里写的是 8 周' },
      { value: 3, unit: '道', label: '定之前要过的门', note: '已过 1 道', ink: 'ab' }] },
    desc: () => ({
      zh: `每个大数字下面都有一句它跟什么比。孤零零一个数读者没法判断是多是少;靛是对我们有利的,朱是要当心的。`,
      en: `Each big number carries the thing it is compared with. Blue is in our favour, red needs care.`,
    }),
  },
];
