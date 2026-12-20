// 时间:排期、节点、会上的时间花在哪。
import { DEADLINE, TODAY } from './_story.mjs';

export const AGENDA = [
  { name: '外观走公模还是开模', min: 21, mark: 'split' }, { name: '报价拆分', min: 12, mark: 'consensus' }, { name: '内存锁价', min: 6, mark: 'lean' },
  { name: '交期', min: 9, mark: 'consensus' }, { name: '认证谁做', min: 7, mark: 'open' }, { name: '售后', min: 3, mark: 'lean' },
];

export default [
  {
    id: 'time-margin', cat: 'time',
    title: { zh: '余量尺:每条路离交付日还有几天', en: 'Margin ruler: days to spare against the delivery date' },
    spec: { type: 'margin', unit: '天', words: { under: '早', over: '晚' }, line: { at: DEADLINE, label: '已定的交付日 3-20' }, rows: [
      { name: '榆木 · 公模', note: '改配色 5 周', at: '2027-03-12' }, { name: '栖川', note: '改板 7 周', at: '2027-03-19' }, { name: '榆木 · 开模', note: '开模 11 周', at: '2027-04-09' }] },
    desc: f => ({
      zh: `${f.over.length ? `过线的只有「${f.worst}」,晚 ${f.worstBy} 天;` : ''}线内最紧的是「${f.tightest}」,只剩 ${f.tightestBy} 天,拖一步就过线。`,
      en: `Instead of comparing bar ends against a dashed line, this draws the gap itself. One route is ${f.worstBy} days late; the tightest one has ${f.tightestBy} day to spare.`,
    }),
  },
  {
    id: 'time-lanes', cat: 'time',
    title: { zh: '排期泳道:哪家赶得上', en: 'Schedule lanes: who makes the date' },
    spec: { type: 'lanes', start: '2026-12-14', end: '2027-04-12', tickDays: 14, today: TODAY, deadline: { at: DEADLINE, label: '已定的交付日' }, lanes: [
      { name: '我们', track: false, bars: [{ from: '2026-12-14', to: '2027-01-08', label: '', ink: 'k3' }], marks: [{ at: '2026-12-22', label: '定供应商', ink: 'k' }, { at: '2027-01-08', label: '外观冻结', ink: 'k' }] },
      { name: '榆木 · 开模', bars: [{ from: '2027-01-08', to: '2027-03-26', label: '开模 11 周' }, { from: '2027-03-26', to: '2027-04-09', label: '试产和交付' }] },
      { name: '榆木 · 公模', bars: [{ from: '2027-01-08', to: '2027-02-12', label: '改配色 5 周' }, { from: '2027-02-12', to: '2027-03-12', label: '试产和交付' }] },
      { name: '栖川', bars: [{ from: '2027-01-08', to: '2027-02-26', label: '改板 7 周' }, { from: '2027-02-26', to: '2027-03-19', label: '试产和交付' }] }] },
    desc: f => ({
      zh: `朱色是越过交付日的那一截。${f.late.length ? `只有「${f.worst}」会晚,晚 ${f.slips[f.worst]} 天;` : '没有一条会晚;'}同一家换成公模,能早到 ${-f.slips['榆木 · 公模']} 天。栖川只剩 ${-f.slips['栖川']} 天余量。`,
      en: `Red is the part past the delivery date. Only one lane is late; the same vendor with stock tooling is early.`,
    }),
  },
  {
    id: 'time-milestones', cat: 'time',
    title: { zh: '接下来的几个日子', en: 'The next few dates' },
    spec: { type: 'milestones', start: '2026-12-14', end: '2027-03-24', today: TODAY, marks: [
      { at: '2026-12-22', label: '定供应商', ink: 'b' }, { at: '2027-01-08', label: '外观冻结' }, { at: '2027-01-31', label: '内存锁价到期', ink: 'b' },
      { at: '2027-02-12', label: '首批试产' }, { at: DEADLINE, label: '交付 100 台', ink: 'a' }] },
    desc: f => ({
      zh: `从定供应商到交付一共 ${f.days} 天,从 ${TODAY.slice(5)} 算,离交付还有 ${f.left} 天。朱色的两个日子不由我们定:一个要创始人拍板,一个是对方的锁价期限。`,
      en: `${f.days} days from choosing a vendor to delivery. The two red dates are not ours to move.`,
    }),
  },
  {
    id: 'time-agenda', cat: 'time',
    title: { zh: '58 分钟的会,时间去哪了', en: 'Where a 58-minute meeting went' },
    spec: { type: 'agenda', items: AGENDA },
    desc: f => ({
      zh: `花时间最多的是「${f.longest}」,${f.longestMin} 分钟,占全场 ${f.longestPct}%,而它恰恰没谈拢。全场有 ${f.unsettledPct}% 的时间花在散会时还没定的事上。`,
      en: `The longest topic took ${f.longestPct}% of the meeting and ended without agreement.`,
    }),
  },
  {
    id: 'time-line', cat: 'time',
    title: { zh: '内存报价这四个月怎么走的', en: 'Memory quotes over four months' },
    spec: { type: 'line', unit: '美元 / 套(64G)', min: 300, x: ['9 月', '10 月', '11 月', '12 月'], series: [
      { name: '榆木', values: [365, 380, 405, 420] }, { name: '栖川', values: [360, 362, 371, 380], ink: 'b' }, { name: '零售标价', values: [410, 425, 450, 470], ink: 'k', dash: true }] },
    desc: f => ({
      zh: `四个月里榆木的内存涨了 ${f.change['榆木']}%,栖川只涨 ${f.change['栖川']}%。栖川有锁价,榆木是跟着市价走:这就是为什么内存要单独谈。`,
      en: `One vendor’s memory price tracked the market; the other held a locked price.`,
    }),
  },
];
