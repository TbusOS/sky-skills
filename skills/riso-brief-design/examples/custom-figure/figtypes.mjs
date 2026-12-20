// 自己写的图型:图法库里没有「从一个数一步一步走到另一个数」这种图(瀑布图),这里写一个。
// 和库里的图型一样:Riso.def(名字, 说明和字段表, 画法)。build_summary.mjs 出页前先读这个文件。
//
// 画法拿到 (spec, c):spec 是 figures.json 里这张图的 spec,c 是画布。要守的只有这几条,和库里的图型一样:
//   - 颜色只用 class(fb 花青 = 我方 / 省下的、fc 赭石 = 当心 / 多出来的、fk 墨、fm 灰…),不写色值(check_figures F4)
//   - 印出来的数用 c.num(),它带 data-v,check_figures 拿它和字面对账(F2)
//   - 每个数据形状带 pt: 1,返回的 pts 要等于它们的个数(F1)
//   - c.narrow 为 true 时是手机那一张(宽 340),要另排,不能指望把宽图缩小(F3 查宽窄都有)
//   - 返回 { h: 高, facts: 图算出来的数, pts: 数据点个数 };标题里写 {=f.名字} 取 facts
export default function (Riso) {
  Riso.def('bridge', { zh: '从一个数走到另一个数', en: 'Bridge',
    fields: {
      unit: { t: 'str', d: '单位' },
      start: { t: 'obj', req: true, d: '起点', f: { label: { t: 'str', req: true, d: '叫什么' }, value: { t: 'num', req: true, d: '数' } } },
      steps: { t: 'arr', req: true, min: 1, d: '每一步,按先后', of: { t: 'obj', d: '一步', f: {
        name: { t: 'str', req: true, d: '这一步是什么' }, delta: { t: 'num', req: true, d: '变了多少;变少写负数' } } } },
      endLabel: { t: 'str', d: '终点叫什么', def: '现在' }
    }
  }, (s, c) => {
    let run = s.start.value;
    const rows = [{ name: s.start.label, a: null, b: run, kind: 'end' }];
    for (const st of s.steps) { rows.push({ name: st.name, a: run, b: run + st.delta, kind: st.delta < 0 ? 'down' : 'up', delta: st.delta }); run += st.delta; }
    rows.push({ name: s.endLabel || '现在', a: null, b: run, kind: 'end' });
    const steps = rows.filter(r => r.kind !== 'end'), sum = l => l.reduce((x, r) => x + Math.abs(r.delta), 0);
    const biggest = steps.slice().sort((p, q) => Math.abs(q.delta) - Math.abs(p.delta))[0];
    const facts = { start: s.start.value, end: run, change: run - s.start.value, saved: sum(steps.filter(r => r.delta < 0)), added: sum(steps.filter(r => r.delta > 0)),
      n: steps.length, biggest: { name: biggest.name, delta: biggest.delta } };
    // 横轴不从 0 起:几十的变化放在几千的总数上,从 0 起就看不见了。起点写在图上(「从 … 起」),不藏
    const all = rows.flatMap(r => [r.a, r.b]).filter(v => v != null), lo0 = Math.min(...all), hi = Math.max(...all), pad = (hi - lo0) * .25 || 1;
    const lo = Math.floor((lo0 - pad) / 10) * 10;
    const lw = c.narrow ? 0 : 170, vw = c.narrow ? 0 : 90, x0 = lw, x1 = c.W - vw, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
    const rh = c.narrow ? 50 : 38, top = 22, bh = 16 * c.wt;
    c.t(x0, 14, '从 ' + c.fmt(lo) + (s.unit ? ' ' + s.unit : '') + ' 起', { size: 12, cls: 't3' });
    rows.forEach((r, i) => {
      const y = top + i * rh, cy = y + (c.narrow ? 34 : rh / 2);
      c.l(0, y, c.W, y, 'sr', 1);
      if (c.narrow) c.t(0, y + 16, r.name, { size: c.fs, cls: 'w7' }); else c.t(0, cy + 4.5, r.name, { size: c.fs + 1, cls: r.kind === 'end' ? 'w7' : 'w5' });
      const xa = r.kind === 'end' ? x0 : X(Math.min(r.a, r.b)), xb = r.kind === 'end' ? X(r.b) : X(Math.max(r.a, r.b));
      c.r(xa, cy - bh / 2, Math.max(2, xb - xa), bh, r.kind === 'end' ? 'fk' : r.kind === 'down' ? 'fb' : 'fc', { r: 2, pt: 1 });
      if (i > 0 && r.kind !== 'end') c.l(X(r.a), cy - rh + bh / 2, X(r.a), cy - bh / 2, 'sm', 1, { dash: '2 2' });
      const lab = r.kind === 'end' ? { v: r.b, pre: '' } : { v: r.delta, pre: r.delta > 0 ? '+' : '' };
      c.num(c.narrow ? c.W : c.W, c.narrow ? y + 16 : cy + 4.5, lab.v, { pre: lab.pre, size: c.fs + 1, cls: r.kind === 'end' ? 'w9' : r.kind === 'down' ? 'w7 tb' : 'w7 tc', a: 'end' });
    });
    const h = top + rows.length * rh;
    c.l(0, h, c.W, h, 'sr', 1);
    return { h: h + 2, facts, pts: rows.length };
  });
}
