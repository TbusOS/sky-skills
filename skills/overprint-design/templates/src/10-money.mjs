// 钱:报价拆开、叠起来比、倒着推、看哪个数最软。
// 每张图的说明(desc)是函数:拿图自己算出来的数(facts)写句子,所以说明里的数不会和图对不上。
import { SHORT, PARTS, QUOTE, PRICE, CUTS, CEILING, total, MOLD, BATCH } from './_story.mjs';
import { createRequire } from 'node:module';
const { fmt } = createRequire(import.meta.url)('../../assets/plate.js');

export default [
  {
    id: 'money-margin', cat: 'money',
    title: { zh: '余量尺:三家各超上限多少', en: 'Margin ruler: how far each quote is over the ceiling' },
    spec: { type: 'margin', unit: '美元', words: { under: '余', over: '超' }, line: { label: `成本上限 ${fmt(CEILING)}` },
      rows: SHORT.map(n => ({ name: n, note: `报价 ${fmt(total(n))}`, value: total(n) - CEILING })) },
    desc: f => ({
      zh: `把成本上限当基线,只画超出的那一截,总价写在名字下面。${f.under.length ? `线内的有${f.under.join('、')}。` : '三家都过线。'}超得最少的是${f.least},${fmt(f.leastBy)} 美元;最多的是${f.worst},${fmt(f.worstBy)} 美元,是前者的 ${Math.round(f.worstBy / f.leastBy)} 倍。`,
      en: `The ceiling is the baseline and only the overshoot is drawn. All three are over; the largest overshoot is ${fmt(f.worstBy)} dollars.`,
    }),
  },
  {
    id: 'money-stack', cat: 'money',
    title: { zh: '三家报价拆开比', en: 'Three quotes, split by part' },
    spec: { type: 'stack', unit: '美元', parts: PARTS.map(name => ({ name })), rows: SHORT.map(n => ({ name: n, parts: QUOTE[n] })), limit: { value: CEILING, label: '成本上限' } },
    desc: f => ({
      zh: `最低的是${f.lowest},最高的是${f.highest},差 ${fmt(f.spread)} 美元(${f.spreadPct}%)。三家都在成本上限右边:最便宜的${f.lowest}也超 ${fmt(Math.min(...f.over))} 美元。`,
      en: `${f.lowest} is lowest and ${f.highest} highest, ${fmt(f.spread)} USD apart (${f.spreadPct}%). All three sit past the cost ceiling.`,
    }),
  },
  {
    id: 'money-overlay', cat: 'money',
    title: { zh: '叠印条:两家逐项叠着比', en: 'Overprint bars: two quotes laid on top of each other' },
    spec: { type: 'overlay', unit: '美元', a: { name: '榆木' }, b: { name: '栖川' }, items: PARTS.map((name, i) => ({ name, a: QUOTE.榆木[i], b: QUOTE.栖川[i] })) },
    desc: f => ({
      zh: `紫色是两家都要花的钱,露出来的才是差别。栖川在 ${f.bMore} 项上更贵,榆木只在 ${f.aMore} 项上更贵;差得最多的是「${f.biggest}」,${fmt(Math.abs(f.biggestDiff))} 美元。合起来栖川每台多 ${fmt(f.net)} 美元。`,
      en: `Purple is what both charge; only the exposed ends differ. The largest gap is in one line, and it decides the total.`,
    }),
  },
  {
    id: 'money-budget', cat: 'money',
    title: { zh: '从售价倒推成本上限', en: 'Working back from the price to a cost ceiling' },
    spec: { type: 'budget', unit: '美元', price: PRICE, priceLabel: '目标售价', cuts: CUTS, current: { label: '榆木报价', value: total('榆木') } },
    desc: f => ({
      zh: `售价 ${fmt(PRICE)} 美元,扣掉毛利、渠道和售后,留给成本的只有 ${fmt(f.ceiling)}。榆木现在的报价超出 ${fmt(f.gap)} 美元(${f.gapPct}%),这是谈价要抹掉的数。`,
      en: `At a ${fmt(PRICE)} USD price, ${fmt(f.ceiling)} is left for cost. The current quote is ${fmt(f.gap)} over; that is the number to negotiate away.`,
    }),
  },
  {
    id: 'money-waterfall', cat: 'money',
    title: { zh: '口头说的几笔,加到每台上', en: 'Spoken extras, added per unit' },
    spec: { type: 'waterfall', unit: '美元 / 台', base: 2000, start: { label: '榆木现在的数', value: total('榆木') },
      steps: [{ label: '开模费摊到 100 台', delta: MOLD / BATCH, soft: true }, { label: '自己的外壳比公模贵', delta: 45, soft: true }, { label: '蓝牙沿用现成认证', delta: -40, soft: true }],
      end: { label: '首批就开模,每台', ink: 'b' }, limit: { value: CEILING, label: '成本上限' } },
    desc: f => ({
      zh: `首批就开模的话,在现在的数上再加减三笔,每台是 ${fmt(f.end)} 美元,多 ${fmt(Math.abs(f.change))}。三笔都是口头数(网点),还没落到纸上。用公模就没有前两笔。`,
      en: `After four spoken adjustments the unit cost is ${fmt(f.end)} USD. Dotted bars are spoken figures, not yet on paper.`,
    }),
  },
  {
    id: 'money-hardness', cat: 'money',
    title: { zh: '这笔账有多硬', en: 'How firm this estimate is' },
    spec: { type: 'hardness', rows: [
      { name: '主板和芯片', value: 1180, src: 'written' }, { name: '内存 64G', value: 420, src: 'oral' }, { name: '外壳结构', value: 310, src: 'old' },
      { name: '电源散热', value: 150, src: 'retail' }, { name: '组装测试', value: 120, src: 'written' }, { name: '认证摊销', value: 60, src: 'derived' }] },
    desc: f => ({
      zh: `合计 ${fmt(f.total)} 美元里,书面报过的只占 ${f.hardPct}%;旧估算和推算出来的占 ${f.softPct}%。最软的一行是「${f.softest}」,${fmt(f.softestValue)} 美元,没有任何一家报过。`,
      en: `Only ${f.hardPct}% of the total is from a written quote. The softest line has never been quoted by anyone.`,
    }),
  },
  {
    id: 'money-tornado', cat: 'money',
    title: { zh: '最弱的一步:哪个数一变,结论就变', en: 'The weakest step: which number flips the conclusion' },
    spec: { type: 'tornado', base: total('榆木'), baseLabel: '榆木现在', flip: { value: total('栖川'), label: '高过这条线就不如栖川' }, rows: [
      { name: '外壳结构', sub: '旧估算,没人报过', lo: total('榆木') - 40, hi: total('榆木') + 150 },
      { name: '内存 64G', sub: '口头报,锁价到 1 月', lo: total('榆木') - 30, hi: total('榆木') + 90 },
      { name: '认证摊销', sub: '推算', lo: total('榆木') - 20, hi: total('榆木') + 60 },
      { name: '组装测试', sub: '书面', lo: total('榆木') - 10, hi: total('榆木') + 15 }] },
    desc: f => ({
      zh: `每次只动一项。跨度最大的是「${f.widest}」,上下能差 ${fmt(f.widestSpan)} 美元;${f.crossing.length ? `只有「${f.crossing.join('」「')}」取到高值时,榆木会比栖川贵,推荐要换。` : '没有哪一项单独变动能让结论翻过来。'}`,
      en: `One input moves at a time. Only the widest bar crosses the line where the recommendation changes.`,
    }),
  },
  {
    id: 'money-threshold', cat: 'money',
    title: { zh: '换结论的线在哪', en: 'Where the conclusion changes' },
    spec: { type: 'threshold', label: '榆木的每台报价', unit: '美元', min: 2000, max: 2600, now: { value: total('榆木'), label: '现在' },
      zones: [{ to: CEILING, label: '直接签' }, { to: total('栖川'), label: '选榆木,继续压价' }, { label: '改选栖川' }],
      note: '左边那条线是成本上限,右边那条线是栖川的报价。' },
    desc: f => ({
      zh: `现在落在「${f.zone}」这一段。离最近的一条线差 ${fmt(f.distance)} 美元(${f.distancePct}%),过了线结论就换。`,
      en: `The quote sits in the middle band, ${fmt(f.distance)} USD from the nearest line.`,
    }),
  },
  {
    id: 'money-amortize', cat: 'money',
    title: { zh: '开模费摊到每台是多少', en: 'Tooling cost per unit, by batch size' },
    spec: { type: 'amortize', unit: '美元 / 台', fixed: MOLD, qty: [100, 300, 1000, 3000], at: BATCH, atNote: '首批' },
    desc: f => ({
      zh: `${fmt(f.fixed)} 美元的开模费,首批 ${BATCH} 台摊下来每台 ${fmt(f.at)} 美元;做到 1,000 台是 ${fmt(f.per[2])}。首批就开模,这笔钱几乎全压在前 100 台上。`,
      en: `Spread over the first ${BATCH} units the tooling is ${fmt(f.at)} USD each; at 1,000 units it is ${fmt(f.per[2])}.`,
    }),
  },
  {
    id: 'money-range', cat: 'money',
    title: { zh: '三家的报价区间和上限', en: 'Quote ranges against the ceiling' },
    spec: { type: 'range', unit: '美元', min: 2000, limit: { value: CEILING, label: '成本上限' }, rows: [
      { name: '榆木', lo: 2150, hi: 2330, mark: total('榆木') }, { name: '栖川', lo: 2290, hi: 2420, mark: total('栖川'), ink: 'k2' }, { name: '南屿', lo: 2520, hi: 2650, mark: total('南屿'), ink: 'b2' }] },
    desc: f => ({
      zh: `粗线是各家现在的报价,条是谈下来可能落到的范围。${f.straddle.length ? `只有${f.straddle.join('、')}的范围碰得到成本上限,` : '没有一家的范围碰得到成本上限,'}${f.under.length ? `${f.under.join('、')}整段都在线内。` : '没有一家整段都在线内。'}`,
      en: `The thick mark is today’s quote; the bar is where negotiation may land. Only one range reaches the ceiling.`,
    }),
  },
];
