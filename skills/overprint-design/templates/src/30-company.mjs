// 公司画像:一家公司一张。每条信息带一个来源标记:第三方记录 / 我方所见 / 对方自述 / 推断。
// 顶上那条「凭据条」由这里的数据数出来:这张画像里有多少条是有凭据的。
export const YUMU = {
  type: 'profile', name: '榆木电子', kind: '代工厂 · 2011 年成立', now: 2026,
  verdict: '能用,但月产能和 BIOS 两件事只有它自己的话',
  line: '三家里最像工厂:自己没有品牌,给两个海外牌子做整机。肯接小单,肯开模,慢。',
  pos: { stops: ['工厂', '方案商', '品牌'], at: 0.12, note: '查到两份给别的牌子供货的报关记录;没查到它用自己的牌子卖过东西。' },
  reg: [
    { k: '成立', v: '2011 年', src: 'third' },
    { k: '注册资本', v: '3,000 万元,实缴 1,200 万', src: 'third' },
    { k: '股东', v: '两个自然人,十年没变过', src: 'third' },
    { k: '涉诉', v: '近三年 2 起,都是货款纠纷,已结', src: 'third' },
    { k: '资质', v: '「质量体系证书在有效期内」', src: 'self' },
  ],
  scale: [
    { label: '员工', claim: 1200, found: 860, unit: '人', src: '查到的数是去年的社保参保人数' },
    { label: '月产能', claim: 30000, found: null, unit: '台', src: '只有会上的口头数' },
    { label: '年营收', claim: 4.5, found: 3.1, unit: '亿元', digits: 1, src: '查到的数来自公开的年报摘要' },
  ],
  plant: [
    { k: '厂区', v: '两处,老厂区自有,新厂区租的', src: 'third' },
    { k: '产线', v: '4 条组装线,当天开了 3 条', src: 'ours' },
    { k: '模具', v: '自己的模具车间,6 台加工中心', src: 'ours' },
    { k: '老化房', v: '能同时放约 400 台', src: 'ours' },
    { k: '良率', v: '「直通率九成六」', src: 'self' },
  ],
  caps: [
    { name: '结构设计和开模', src: 'ours' }, { name: '整机组装和老化测试', src: 'ours' }, { name: '主板改版', src: 'self' },
    { name: 'BIOS 源码维护', src: 'none' }, { name: '海外售后网点', src: 'none' },
  ],
  clients: [
    { name: '给两个海外品牌做迷你主机,有报关记录', src: 'third' },
    { name: '「给一家上市公司做过工控机」', src: 'self' },
    { name: '小客户不少:当天线上有一单只有 200 台', src: 'ours' },
  ],
  risks: [
    { name: 'BIOS 靠外面的方案商,改一次要排队', level: 'high', src: 'self' },
    { name: '开模周期比它说的长过一次', level: 'mid', src: 'infer' },
    { name: '新厂区是租的,租约哪年到期没问到', level: 'low', src: 'infer' },
  ],
  years: [{ y: 2011, label: '成立' }, { y: 2016, label: '建自己的模具车间' }, { y: 2021, label: '开始做迷你主机' }, { y: 2025, label: '第二个厂区投产', ink: 'a' }],
};
export const NANYU = {
  type: 'profile', name: '南屿制造', kind: '品牌商兼代工 · 2004 年成立', now: 2026,
  verdict: '实力没疑问,出局是因为不接小单,还卖同类机器',
  line: '做工最好、流程最全,但它自己就卖同类机器,小单基本不接。',
  pos: { stops: ['工厂', '方案商', '品牌'], at: 0.82, note: '自有品牌在三个电商平台有店;代工只做 1,000 台以上的单。' },
  reg: [
    { k: '成立', v: '2004 年', src: 'third' },
    { k: '上市', v: '2019 年,年报公开', src: 'third' },
    { k: '注册资本', v: '4.2 亿元,全部实缴', src: 'third' },
    { k: '涉诉', v: '近三年 11 起,多为专利', src: 'third' },
    { k: '资质', v: '质量、环境两张体系证书,可查', src: 'third' },
  ],
  scale: [
    { label: '员工', claim: 5200, found: 5050, unit: '人', src: '查到的数来自公开年报' },
    { label: '月产能', claim: 180000, found: 150000, unit: '台', src: '查到的数是环评公示的设计产能' },
    { label: '年营收', claim: 38, found: 37.6, unit: '亿元', digits: 1, src: '查到的数来自公开年报' },
  ],
  plant: [
    { k: '厂区', v: '三处,全部自有', src: 'third' },
    { k: '产线', v: '「二十多条」', src: 'self' },
    { k: '实验室', v: '有自己的无线和安规实验室', src: 'third' },
    { k: '现场', v: '没去,这一栏没有我方所见', src: 'infer' },
  ],
  caps: [
    { name: '结构设计和开模', src: 'third' }, { name: '整机组装和老化测试', src: 'third' }, { name: '主板改版', src: 'third' },
    { name: 'BIOS 源码维护', src: 'third' }, { name: '海外售后网点', src: 'third' },
  ],
  clients: [
    { name: '自有品牌的迷你主机,在售 6 款', src: 'third' },
    { name: '给一家笔记本品牌做底座', src: 'third' },
  ],
  risks: [
    { name: '自己卖同类产品,设计可能外流', level: 'high', src: 'infer' },
    { name: '起订 1,000 台,我们首批只有 100 台', level: 'high', src: 'self' },
  ],
  years: [{ y: 2004, label: '成立' }, { y: 2012, label: '推出自有品牌' }, { y: 2019, label: '上市', ink: 'a' }, { y: 2024, label: '海外售后中心' }],
};

const say = f => `${f.total} 条信息里有凭据的 ${f.backed} 条(第三方记录 ${f.bySrc.third}、我方所见 ${f.bySrc.ours}),占 ${f.backedPct}%;其余 ${f.bySrc.self} 条是它自己说的,${f.bySrc.infer} 条是我们推的。`;
export default [
  {
    id: 'company-profile-factory', cat: 'company',
    title: { zh: '公司画像:一家肯接小单的工厂', en: 'Company portrait: a factory that takes small orders' },
    spec: YUMU,
    desc: f => ({
      zh: `${say(f)}它报的 ${f.claims} 个规模数里查得到的 ${f.verified} 个,查到的是它说的 ${f.gaps.map(g => g.pct + '%').join(' 和 ')}:比它说的少三成左右。两边的统计范围不一定一样,去厂里要当面对一次。`,
      en: `${f.backed} of ${f.total} facts are backed by a third-party record or by what we saw (${f.backedPct}%). Of ${f.claims} size claims, ${f.verified} can be checked, at about 70% of what it says.`,
    }),
  },
  {
    id: 'company-profile-brand', cat: 'company',
    title: { zh: '公司画像:一家自己也卖货的大厂', en: 'Company portrait: a large maker with its own brand' },
    spec: NANYU,
    desc: f => ({
      zh: `${say(f)}实力没有疑问,但「我方所见」是 ${f.bySrc.ours}:我们没去过现场。出局的原因在右下角那 ${f.highRisks} 条高风险,不在实力。`,
      en: `${f.backedPct}% of the facts are on record, yet none is something we saw ourselves. It is ruled out by the two high risks, not by capability.`,
    }),
  },
];
