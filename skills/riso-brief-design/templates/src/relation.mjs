// 图例:关系。
export default [
  { id: 'flow-supply', cat: 'relation', use: '一台产品里的东西从哪来',
    title: '{=f.nodes} 个环节里有 {=f.nSingle} 个只有一家可选:{=f.singles[0]}',
    caption: '箭头是「供给」。蓝 = 我们,珊瑚框 = 对方,黄 = 还没定是谁。下面标着「只有这一家」的环节一停,后面全停。',
    spec: { type: 'flow', cols: [
      { title: '料', nodes: [{ id: 'cell', name: '电芯厂', sub: '榆木指定', side: 'theirs', single: true }, { id: 'pcb', name: '贴片厂', sub: '外发', side: 'theirs' }, { id: 'mold', name: '模具厂', side: 'open' }] },
      { title: '做', nodes: [{ id: 'yumu', name: '榆木', sub: '组装和测试', side: 'theirs' }] },
      { title: '验', nodes: [{ id: 'cert', name: '认证机构', sub: '第三方' }, { id: 'qa', name: '我们的质检', side: 'ours' }] },
      { title: '卖', nodes: [{ id: 'us', name: '我们的仓', side: 'ours' }] },
    ], links: [{ from: 'cell', to: 'yumu', label: '电芯' }, { from: 'pcb', to: 'yumu', label: '主板' }, { from: 'mold', to: 'yumu', label: '外壳', weak: true }, { from: 'yumu', to: 'cert', label: '送样' }, { from: 'yumu', to: 'qa', label: '整机' }, { from: 'cert', to: 'us', label: '证书' }, { from: 'qa', to: 'us', label: '放行' }] } },
  { id: 'flow-approve', cat: 'relation', use: '一件事要经过谁',
    title: '一笔付款要过 {=f.nodes} 个人,都汇到{=f.hub.name}这里',
    caption: '同样的画法也能画「一件事经过谁」。汇进来的箭头最多的那一格,就是最容易堵的地方。',
    spec: { type: 'flow', cols: [
      { title: '提', nodes: [{ id: 'a', name: '采购', side: 'ours' }, { id: 'b', name: '项目', side: 'ours' }] },
      { title: '审', nodes: [{ id: 'c', name: '财务', sub: '只有一个人', side: 'ours', single: true }] },
      { title: '付', nodes: [{ id: 'd', name: '出纳', side: 'ours' }] },
    ], links: [{ from: 'a', to: 'c', label: '付款单' }, { from: 'b', to: 'c', label: '验收单' }, { from: 'c', to: 'd', label: '批' }] } },
  { id: 'owners-yumu', cat: 'relation', use: '换一家厂的时候,哪些带得走',
    title: '{=f.n} 样东西里,{=f.nOurs} 样归我们,{=f.nOpen} 样还没说定',
    caption: '左边一栏换厂时带得走,右边一栏带不走,中间黄色的一栏现在就要问清楚,写进合同。',
    spec: { type: 'owners', theirs: '榆木', items: [
      { name: '外观和结构图纸', owner: 'ours' }, { name: '外壳模具', owner: 'open', note: '榆木想要' }, { name: '主板设计', owner: 'ours' },
      { name: '测试治具', owner: 'theirs', note: '榆木自己做的' }, { name: '认证证书', owner: 'open', note: '以谁的名义申请没定' }, { name: '电芯供货关系', owner: 'theirs' }, { name: '生产工艺文件', owner: 'shared' },
    ] } },
  { id: 'owners-agency', cat: 'relation', use: '外包合同里的归属',
    title: '外包做完以后,{=f.nTheirs} 样东西留在对方手里',
    caption: '归属图不看谁多谁少,只看右边一栏里有没有我们离不开的东西。',
    spec: { type: 'owners', theirs: '外包方', items: [{ name: '源代码', owner: 'ours' }, { name: '部署脚本', owner: 'theirs' }, { name: '用户数据', owner: 'ours' }, { name: '设计稿源文件', owner: 'open' }, { name: '域名和账号', owner: 'ours' }] } },
];
