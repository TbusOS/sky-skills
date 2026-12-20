// 图例:决策。
export default [
  { id: 'switch-yumu', cat: 'decision', use: '结论成立的前提,和前提不成立时改成什么',
    title: '到出货前有 {=f.n} 处可能改道,最早的一处在 {=f.first.when}',
    caption: '蓝色直线是现在的计划。每个岔口写的是一个「如果」,岔出去的珊瑚线通到另一个安排。岔口按时间排,最左边的最先到。',
    spec: { type: 'switch', main: { label: '和榆木做首批', goal: '4 月 22 日出货' }, forks: [
      { when: '1 月 8 日', if: '电芯的书面报价高于 1,290 元', then: '改和栖川谈,它的总价就比榆木低了' },
      { when: '1 月 8 日', if: '榆木坚持模具归它', then: '加 7 万开模费换栖川,模具归我们' },
      { when: '3 月 12 日', if: '试产 200 台的良率低于 92%', then: '首批推到 5 月,先发 1,000 台' },
    ] } },
  { id: 'switch-plan', cat: 'decision', use: '方案汇报里的退路',
    title: '自建方案有 {=f.n} 个退出点',
    caption: '退路要在出发前画出来。等真到了岔口再商量改成什么,通常已经没有时间商量了。',
    spec: { type: 'switch', main: { label: '自建', goal: '7 月上线' }, forks: [
      { when: '3 月底', if: '两个岗位还没招到人', then: '核心模块自建,其余外包' },
      { when: '5 月中', if: '样机测下来比现在的系统慢', then: '停下,续签现在的系统一年' },
    ] } },
  { id: 'threshold-flip', cat: 'decision', use: '几个翻转条件,哪个最近',
    title: '{=f.n} 个翻转条件里,离线最近的是{=f.closest.name},只差 {=f.closest.marginPct}%',
    caption: '每一行是一个条件:竖线是那条线,圆点是现在的位置,中间蓝色的一段是还剩的余量。过线的一侧都摆在右边,离线最近的排在最上面。',
    spec: { type: 'threshold', items: [
      { name: '榆木的总价', note: '到栖川的价就不选它', value: 2240, limit: 2350, unit: '元', better: 'low' },
      { name: '电芯价', note: '书面报价高于它就改谈栖川', value: 1180, limit: 1290, unit: '元', better: 'low' },
      { name: '试产良率', note: '低于它就推迟首批', value: 96, limit: 92, unit: '个点', better: 'high' },
      { name: '到出货的余量', note: '用完就赶不上渠道要货', value: 8, limit: 0, unit: '天', better: 'high', scale: 130 },
    ] } },
  { id: 'threshold-crossed', cat: 'decision', use: '已经有条件过线了',
    title: '{=f.nCrossed} 个条件已经过线:{=f.crossed[0]}',
    caption: '过了线的一行印珊瑚。这张图出现珊瑚色,正文第一句就该写结论要不要改。',
    spec: { type: 'threshold', items: [
      { name: '月活', note: '低于它就停掉这条线', value: 4200, limit: 5000, unit: '人', better: 'high' },
      { name: '每单亏损', note: '高于它就涨价', value: 3.2, limit: 4, unit: '元', better: 'low', d: 1 },
      { name: '退货率', note: '高于它就下架', value: 6.5, limit: 8, unit: '个点', better: 'low', d: 1 },
    ] } },
];
