// 谁说了什么:两边的话怎么靠拢、落在哪一档;带去的假设站不站得住。
export const STRANDS = [
  { topic: '报价怎么拆', start: 1, end: 0, mark: 'consensus', note: '按六项拆开报' },
  { topic: '交期', start: 1, end: 0, mark: 'consensus', note: '用公模,3 月 12 日前' },
  { topic: '内存', start: 2, end: 1, mark: 'lean', note: '我们提锁价,对方没反对' },
  { topic: '售后', start: 1, end: 1, mark: 'lean', note: '对方提换机不修,我们没反对' },
  { topic: '外观', start: 2, end: 2, mark: 'split', note: '我们要开模,对方劝用公模' },
  { topic: '认证', start: 1, end: 1, mark: 'open', note: '都不确定要不要重做' },
];

export default [
  {
    id: 'talk-converge', cat: 'talk',
    title: { zh: '两股线:一场会上,两边怎么靠拢的', en: 'Two strands: how the sides moved during one meeting' },
    spec: { type: 'converge', left: '我们', right: '榆木', rows: STRANDS },
    desc: f => ({
      zh: `两条线并成一条紫线,是谈拢了;还隔着,就是没谈拢。${f.total} 个议题里并线的 ${f.tally.consensus} 个,会上谈近了的 ${f.moved} 个。「外观」从头到尾没动过。`,
      en: `Where two lines merge into purple, the sides agreed. One topic did not move at all.`,
    }),
  },
  {
    id: 'talk-stance', cat: 'talk',
    title: { zh: '谁主张什么', en: 'Who argued for what' },
    spec: { type: 'stance', left: '我们', right: '榆木', topicW: 84, rows: [
      { topic: '外观', l: '首批就开模,外观要和别家不一样', r: '先用公模改配色,省 38,000 美元和 3 周', mark: 'split' },
      { topic: '内存', l: '现在就锁价,锁到首批出货', r: '可以锁到 1 月底,之后跟市价', mark: 'lean' },
      { topic: '交期', l: '3 月 20 日前要 100 台到手', r: '用公模的话 3 月 12 日能交', mark: 'consensus' },
      { topic: '认证', l: '蓝牙和 Wi-Fi 认证要重做吗', r: '沿用模组的证,不用重做', mark: 'open' }] },
    desc: f => ({
      zh: `一个人的话最容易被读成两边的共识。这张表把两边各自的话分开放,中间的标记说它落在哪一档:${f.rows} 条里真正当场确认的只有 ${f.tally.consensus} 条。`,
      en: `One side’s wish is easily read as agreement. Only ${f.tally.consensus} of four rows was confirmed by both.`,
    }),
  },
  {
    id: 'talk-hypo', cat: 'talk',
    title: { zh: '带去的假设,站住了几条', en: 'The assumptions we brought, and how they held' },
    spec: { type: 'scorecard', vocab: ['support', 'weaken', 'overturn', 'noanswer'], cols: ['访谈一', '访谈二', '访谈三'], rows: [
      { name: '会为省桌面空间付钱', cells: ['support', 'weaken', 'noanswer'] }, { name: '现在的办法是自己拼', cells: ['support', 'support', 'support'] },
      { name: '最在意噪音', cells: ['weaken', 'overturn', 'weaken'] }, { name: '愿意预付定金', cells: ['noanswer', 'noanswer', 'weaken'] }] },
    desc: f => ({
      zh: `${f.cols.length} 场访谈、${f.rows} 条假设。每场都支持的只有${f.allFirst.map(n => `「${n}」`).join('')};${f.noneFirst.map(n => `「${n}」`).join('')}没有一场支持,不能再当卖点写。横线是没问到,不算支持也不算反对。`,
      en: `Three interviews, four assumptions. One held in all three; one held in none.`,
    }),
  },
  {
    id: 'talk-waffle', cat: 'talk',
    title: { zh: '这次问了多少,答上了多少', en: 'How much we asked and how much got answered' },
    spec: { type: 'waffle', unit: ' 个问题', perRow: 12, groups: [
      { label: '答了,有书面或原文', n: 9, ink: 'k' }, { label: '答了,只是口头', n: 7, ink: 'a' }, { label: '答得含糊,要再问', n: 4, ink: 'b3' }, { label: '没问到', n: 4, ink: 'n' }] },
    desc: f => ({
      zh: `带去的 ${f.total} 个问题里,有书面或原文答案的占 ${f.shares[0]}%;只是口头答的占 ${f.shares[1]}%。空格和浅朱格是下次要补的:一共 ${f.shares[2] + f.shares[3]}%。`,
      en: `Of ${f.total} questions, ${f.shares[0]}% have a written answer. The pale and empty cells are next time’s list.`,
    }),
  },
];
