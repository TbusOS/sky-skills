// 产品和经营:从选方案、拆报价,到一周做完了什么。
// 全库的产品类图例共用一个虚构产品(桌面空气监测仪),数字是示例,但彼此对得上:
// 物料 $58.20 → 出厂 $64.50 → 到仓 $73.50 → 零售 $149。改内容时先改这几个数。
import { C, tw, linear } from '../scripts/figkit.mjs';

/** 产品正面小样,w 是屏幕机身宽,给几张图共用。 */
export function device(f, x, y, w, o = {}) {
  const k = w / 172, h = 108 * k, b = 7 * k;
  f.rect(x, y, w, h, { r: Math.round(12 * k), fill: C.white, stroke: o.stroke || C.rail, sw: 1.5, shadow: o.shadow });
  f.rect(x + b, y + b, w - 2 * b, h - 2 * b, { r: Math.round(6 * k), fill: o.screen || C.ink });
  return h;
}

export default [
{
  name: 'bento-summary', w: 1120, h: 660,
  aria: 'Keynote-style bento board that sums up one product in eight tiles; the single {accent} tile carries the number the product is sold on',
  tag: { en: 'Bento board · one product, one slide', zh: '一页讲完一个产品 · 拼格' },
  cap: { en: 'Tile size is the ranking: the biggest tile is the thing people will remember, the smallest is a footnote. Only one tile is loud, and it holds the number you want repeated; the pale ones just keep neighbours apart.', zh: '格子的大小就是排名：最大的一格是想让人记住的，最小的是附注。只有一格颜色是重的，里面放最想让别人转述的那个数；浅色只是把相邻的格子分开。' },
  draw(f) {
    const g = 16, X = 24, Y = 24;
    const tile = (x, y, w, h, fill = C.zone) => f.rect(x, y, w, h, { r: 24, fill, box: 1 });
    // 大格:产品本身
    tile(X, Y, 520, 340);
    f.text(X + 32, Y + 50, 'Air, on your desk.', { size: 30, weight: 600 });
    f.text(X + 32, Y + 78, '7-inch touch display, 22 mm thin', { size: 15, fill: C.mut });
    device(f, X + 126, Y + 118, 300, { shadow: true });
    f.text(X + 160, Y + 188, 'CO₂', { size: 15, fill: C.darkmut });
    f.text(X + 160, Y + 240, '612', { size: 52, weight: 600, fill: C.darktext });
    f.text(X + 256, Y + 240, 'ppm', { size: 15, fill: C.darkmut });
    f.path(f.smooth([[X + 160, Y + 278], [X + 200, Y + 270], [X + 240, Y + 274], [X + 280, Y + 258], [X + 330, Y + 264], [X + 390, Y + 252]]), { stroke: C.darktext, w: 2 });
    // 蓝格:唯一的蓝
    const bx = X + 520 + g;
    tile(bx, Y, 264, 340, C.blue);
    f.text(bx + 28, Y + 48, 'First reading in', { size: 17, weight: 600, fill: C.white });
    f.text(bx + 24, Y + 190, '5 s', { size: 112, weight: 600, fill: C.white, spacing: '-0.03em' });
    f.para(bx + 28, Y + 282, 212, 'from a cold start, no warm-up screen', { size: 15, fill: C.white, lh: 22 });
    // 右列两格
    const rx = bx + 264 + g, rw = 1096 - rx;
    tile(rx, Y, rw, 162, C.sageT);
    f.stat(rx + 26, Y + 78, '30', 'hours', null, { size: 60 });
    f.text(rx + 28, Y + 116, 'on battery, screen dimmed', { size: 14, fill: C.sageD });
    f.icon('battery', rx + rw - 54, Y + 24, { tone: 'sageD' });
    tile(rx, Y + 162 + g, rw, 162, C.sandT);
    f.stat(rx + 26, Y + 256, '410', 'g', null, { size: 60 });
    f.text(rx + 28, Y + 294, 'moves with one hand', { size: 14, fill: C.sandD });
    // 下排四格
    const y2 = Y + 340 + g, h2 = 660 - 24 - y2;
    tile(X, y2, 252, h2, C.tealT);
    f.text(X + 28, y2 + 46, 'Three sensors,', { size: 20, weight: 600 }); f.text(X + 28, y2 + 72, 'one vent', { size: 20, weight: 600 });
    ['CO₂', 'PM2.5', 'Humidity'].forEach((s, i) => { f.circle(X + 34, y2 + 118 + i * 36, 5.5, { fill: ['teal', 'clay', 'mist'][i] }); f.text(X + 52, y2 + 123 + i * 36, s, { size: 15 }); });
    f.path(`M${X + 190},${y2 + 108} v96 M${X + 204},${y2 + 108} v96 M${X + 218},${y2 + 108} v96`, { tone: 'teal', w: 4 });
    tile(X + 268, y2, 252, h2);
    f.text(X + 296, y2 + 46, 'Tilts to 75°', { size: 20, weight: 600 });
    f.text(X + 296, y2 + 72, 'and stays where you leave it', { size: 14, fill: C.mut });
    const hx = X + 330, hy = y2 + 216;
    f.line(hx - 24, hy, hx + 150, hy, { tone: 'gray', w: 2, cap: 'round' });
    [0, 25, 50].forEach(a => { const r = a * Math.PI / 180; f.path(`M${hx},${hy} l${110 * Math.cos(r)},${-110 * Math.sin(r)}`, { tone: 'line', w: 6 }); });
    const r75 = 75 * Math.PI / 180; f.path(`M${hx},${hy} l${110 * Math.cos(r75)},${-110 * Math.sin(r75)}`, { tone: 'ink', w: 6 });
    tile(bx, y2, 264, h2, C.mistT);
    f.text(bx + 28, y2 + 46, 'One cable', { size: 20, weight: 600 });
    f.text(bx + 28, y2 + 72, 'USB-C, 5 V 3 A, 15 W', { size: 14, fill: C.mistD });
    f.rect(bx + 82, y2 + 128, 100, 40, { r: 20, fill: C.white, stroke: C.rail, sw: 2 });
    f.rect(bx + 104, y2 + 143, 56, 10, { r: 5, fill: C.ink });
    f.path(`M${bx + 132},${y2 + 168} v52`, { tone: 'gray', w: 10, cap: 'butt' });
    tile(rx, y2, rw, h2);
    f.text(rx + 28, y2 + 46, 'Price', { size: 20, weight: 600 });
    f.stat(rx + 26, y2 + 128, '$149', '', null, { size: 60 });
    f.text(rx + 28, y2 + 166, 'ships with cable and stand', { size: 14, fill: C.mut });
    f.text(rx + 28, y2 + 188, 'battery is user-replaceable', { size: 14, fill: C.mut });
  },
},
{
  name: 'option-compare', w: 1120, h: 600,
  aria: 'Three ways to source the display module compared as columns; the recommended semi-custom column is tinted and the row that decides is marked',
  tag: { en: 'Option comparison · options are columns', zh: '方案对比 · 选项做列' },
  cap: { en: 'Options are columns, facts are rows, so one glance down a column is one option. The tinted column is the recommendation, the marked row is the one that decided it, and the footer says when the answer would change.', zh: '选项做列、事实做行，往下看一列就是一个方案。{浅强调}那列是建议，打标记的那行是决定因素，图脚写明什么情况下结论会变。' },
  draw(f) {
    f.title('Go semi-custom: it fits the body, and samples arrive in time', 'display module, 7 inch, first run 5,000 units, samples needed by week 8');
    const cols = [{ w: 236, title: '' }, { w: 278, title: 'Off the shelf', sub: 'catalogue part' }, { w: 278, title: 'Semi-custom', sub: 'their glass, our flex and cover', focus: true }, { w: 280, title: 'Full custom', sub: 'our outline, our glass' }];
    const rows = [
      ['Unit cost', '$14.20', '$12.60', '$10.90'],
      ['Up-front cost', '$0', '$18,000', '$95,000'],
      [{ t: 'Module thickness', weight: 600, sub: 'this row decides', subFill: C.blue }, { t: '4.6 mm', sub: 'body grows to 24.8 mm' }, { t: '1.8 mm', weight: 600, sub: 'fits the 22 mm body' }, { t: '1.7 mm', sub: 'fits' }],
      ['First samples', '1 week', '6 weeks', '16 weeks'],
      ['Second source', { mark: 'yes' }, { mark: 'yes' }, { mark: 'no' }],
    ];
    const b = f.table(24, 100, cols, rows, { rh: 62, head: 58 });
    f.foot(['The catalogue part fails the body height, whatever it costs. The full-custom part fits but its samples miss week 8 by eight weeks.', 'It is not cheaper yet: with set-up spread over 5,000 units it comes to $16.20 against $14.20, and pays back at 11,250.', 'What would change this: above about 45,000 units the custom part pays back its extra $77,000 at $1.70 saved per unit.'], { y: b + 40 });
  },
},
{
  name: 'bom-waterfall', w: 1120, h: 560,
  aria: 'Waterfall from bill of materials to retail price: parts 58.20, ex-works 64.50, landed 73.50, retail 149 dollars; the margin bar is {accent}',
  tag: { en: 'Cost waterfall · parts to price', zh: '成本瀑布 · 从物料到售价' },
  cap: { en: 'Each bar starts where the last one stopped, so the running total is the staircase itself. The colour says whose pocket the step goes into, the three ink bars are the totals people quote, and {accent} is what is left.', zh: '每根柱从上一根停下的地方开始，累计值就是这条台阶。颜色说的是这笔钱进了谁的口袋，三根黑柱是大家常报的合计价，{强调}色是最后剩下的。' },
  draw(f) {
    const steps = [['Display', 12.6], ['SoC, memory', 13.8], ['Sensors', 11.4], ['Battery', 5.2], ['Enclosure', 8.1], ['Board', 4.3], ['Packaging', 2.8], ['Parts', 'sum'], ['Assembly', 6.3], ['Yield, repair', 3.2], ['Freight, duty', 5.8], ['Landed', 'sum'], ['Channel 15%', 22.35], ['Margin', 53.15], ['Price', 'sum']];
    f.title('$58 of parts becomes a $149 product', 'unit economics at 5,000 units, US dollars');
    const x0 = 24, cw = 71.4, y = linear(0, 150, 470, 104);
    f.line(x0, y(0), 1096, y(0), { tone: 'gray', w: 1 });
    const fam = i => i < 7 ? C.teal : i < 10 ? C.sand : i === 10 ? C.mist : C.plum;
    f.legend(24, 112, [['box:teal', 'goes to part makers'], ['box:sand', 'the factory'], ['box:mist', 'carrier and customs'], ['box:plum', 'the shop']]);
    let run = 0, px = null;
    steps.forEach(([l, v], i) => {
      const x = x0 + i * cw + 8, w = cw - 16, sum = v === 'sum', a = sum ? 0 : run, b = sum ? run : run + v, focus = l === 'Margin';
      if (px !== null) f.line(px, y(run), x, y(run), { tone: 'gray', w: 1 });
      f.rect(x, y(b), w, y(a) - y(b), { r: 4, fill: sum ? C.ink : focus ? C.blue : fam(i) });
      const val = sum ? '$' + b.toFixed(2) : v.toFixed(2);
      f.text(x + w / 2, y(b) - 9, val, { size: 13, weight: sum || focus ? 600 : 400, anchor: 'middle', fill: focus ? C.blue : C.ink });
      const [l1, l2] = l.includes(', ') ? l.split(', ').map((s, k) => k ? s : s + ',') : l.includes(' ') ? l.split(' ') : [l];
      f.text(x + w / 2, 492, l1, { size: 12.5, weight: sum || focus ? 600 : 400, anchor: 'middle', fill: sum || focus ? C.ink : C.mut });
      if (l2) f.text(x + w / 2, 509, l2, { size: 12.5, anchor: 'middle', fill: sum || focus ? C.ink : C.mut });
      if (!sum) run = +(run + v).toFixed(2);
      px = x + w;
    });
    f.foot('Margin is $53.15, 35.7% of price. It pays for tooling, returns, support and the team before it is profit.');
  },
},
{
  name: 'quote-teardown', w: 1120, h: 540,
  aria: 'A factory quote of 79 dollars against our own estimate of 64.50; the 14.50 gap is magnified into warranty, tooling, margin and an unexplained 3.40 marked {accent}',
  tag: { en: 'Quote teardown · what the gap is made of', zh: '拆报价 · 差额里装着什么' },
  cap: { en: 'Your estimate and their quote share one scale, then the gap alone is magnified. Every piece you can name gets a quiet colour; the one you cannot name is loud, and it is the only thing worth asking about.', zh: '自己估的和对方报的用同一把尺，再把差额单独放大。说得出名字的都给安静的颜色，说不出名字的那一截颜色最重，也只有它值得去问。' },
  draw(f) {
    f.title('Only $3.40 of this quote needs a conversation', 'one unit, ex-works, 5,000 pieces');
    const x = linear(0, 80, 24, 1096), H = 56;
    const seg = (a, b, y, h, fill, l, v, fg = C.ink) => { f.rect(a, y, b - a - 3, h, { r: 6, fill, box: 1 }); if (l) f.text(a + 14, y + h / 2 - 3, l, { size: 14, weight: 600, fill: fg }); if (v) f.text(a + 14, y + h / 2 + 16, v, { size: 13, fill: fg }); };
    f.text(24, 108, 'Our estimate', { size: 14, weight: 600 }); f.text(x(64.5) - 3, 108, '$64.50', { size: 14, weight: 600, anchor: 'end' });
    seg(x(0), x(58.2), 118, H, C.teal, 'Parts, line by line', '$58.20'); seg(x(58.2), x(64.5), 118, H, C.sand, 'Build', '$6.30');
    f.text(24, 214, 'Their quote', { size: 14, weight: 600 }); f.text(x(79) - 3, 214, '$79.00', { size: 14, weight: 600, anchor: 'end' });
    seg(x(0), x(58.2), 224, H, C.teal, 'Same parts', '$58.20'); seg(x(58.2), x(64.5), 224, H, C.sand, 'Build', '$6.30'); seg(x(64.5), x(79), 224, H, C.ink, 'The gap', '$14.50', C.white);
    // 放大差额
    f.path(`M${x(64.5)},282 L24,338 H1096 L${x(79) - 3},282 Z`, { fill: C.zone });
    const g = linear(0, 14.5, 24, 1099); let r = 0;
    [['Warranty reserve', 2.4, '3% of units'], ['Tooling, spread', 3.6, '$18,000 over 5,000 units'], ['Stated margin', 5.1, '6.5% of the quote'], ['Not explained', 3.4, 'ask about this one']].forEach(([l, v, n], i) => {
      const foc = i === 3, a = g(r), b = g(r + v); f.rect(a, 338, b - a - 3, 96, { r: 8, fill: foc ? C.blue : [C.mist, C.sage, C.plum][i], box: 1 });
      const fg = foc ? C.white : C.ink; f.text(a + 16, 364, l, { size: 14, weight: 600, fill: fg }); f.text(a + 16, 394, '$' + v.toFixed(2), { size: 22, weight: 600, fill: fg }); f.text(a + 16, 418, n, { size: 13, fill: fg }); r += v;
    });
    f.foot(['One question for the factory: what does the last $3.40 pay for?', 'If the answer is a part, it moves into the parts bar. If there is no answer, it is the discount to ask for, and you already know its size.'], { y: 480 });
  },
},
{
  name: 'ways-to-build', w: 1120, h: 560,
  aria: 'Who does what under three ways of working with a factory: buy finished, design together, build to our drawings; {accent} cells are ours',
  tag: { en: 'Ways to build · who holds each step', zh: '三种合作方式 · 每一步归谁' },
  cap: { en: 'Three rows, eight steps, one question: whose job is it? {Accent} is ours. The further the {accent} runs to the right, the more you own and the more you must staff.', zh: '三行八步，只问一件事：这一步归谁。{强调}色是自己做。{强调}色越往右伸，手里握的越多，要养的人也越多。' },
  draw(f) {
    f.title('Every step you keep is a step you must staff', 'one product, three ways of working with a factory');
    const steps = ['Definition', 'Industrial design', 'Electronics', 'Firmware', 'Tooling', 'Sourcing', 'Assembly', 'Warranty'];
    const rows = [['Buy finished', 'ODM · pick a model, add a logo', '2000000 1'.replace(' ', ''), '4 months', '18–25%'], ['Design together', 'JDM · our product, their engineers', '22121001', '8 months', '30–38%'], ['Build to print', 'OEM · our drawings, their line', '22222201', '12 months', '35–45%']];
    const x0 = 252, cw = 82, y0 = 128, rh = 104;
    steps.forEach((s, i) => { const [a, b] = s.split(' '); f.text(x0 + cw * i + cw / 2, b ? y0 - 24 : y0 - 8, a, { size: 13, fill: C.mut, anchor: 'middle' }); if (b) f.text(x0 + cw * i + cw / 2, y0 - 8, b, { size: 13, fill: C.mut, anchor: 'middle' }); });
    f.text(960, y0 - 8, 'First units', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(1056, y0 - 8, 'Margin', { size: 13, fill: C.mut, anchor: 'middle' });
    rows.forEach(([t, s, own, time, gm], r) => {
      const y = y0 + 8 + r * rh;
      if (r) f.line(24, y - 8, 1096, y - 8, { tone: 'line', w: 0.8 });
      f.text(24, y + 40, t, { size: 17, weight: 600 }); f.para(24, y + 61, 200, s, { size: 12.5, fill: C.mut, lh: 17 });
      let i = 0; while (i < 8) { let j = i; while (j < 8 && own[j] === own[i]) j++; const v = own[i], x = x0 + i * cw + 3, w = (j - i) * cw - 6;
        f.rect(x, y + 14, w, 62, { r: 12, fill: v === '2' ? C.blue : v === '1' ? C.tint : C.zone2, box: 1 });
        f.text(x + w / 2, y + 50, v === '2' ? 'Us' : v === '1' ? 'Shared' : 'Factory', { size: 14, weight: 600, fill: v === '2' ? C.white : C.ink, anchor: 'middle' }); i = j; }
      f.text(960, y + 50, time, { size: 14, anchor: 'middle' }); f.text(1056, y + 50, gm, { size: 14, anchor: 'middle' });
    });
    f.foot(['Times and margins are planning ranges for a small connected device, not quotes. Replace them with your own before showing this to anyone.', 'Read across a row for one way of working; read down a column to see where the hand-over moves.']);
  },
},
{
  name: 'phase-gates', w: 1120, h: 600,
  aria: 'Hardware build phases EVT, DVT, PVT and mass production: a wedge shows design freedom shrinking while the cost of a change grows; the current gate is {accent}',
  tag: { en: 'Phase gates · what can still change', zh: '硬件阶段门 · 现在还能改什么' },
  cap: { en: 'The wedge is the message: every gate closes off a kind of change. Under it, each phase answers exactly one question and names what has to be true to leave.', zh: '楔形就是这张图要说的：每过一道门，就少一类还能改的东西。下面每个阶段只回答一个问题，写明要满足什么才能出门。' },
  draw(f) {
    f.title('After this gate, the shape is frozen', 'one product from first boards to volume');
    const X = [24, 296, 568, 840], W = 256, y = 108;
    f.path(`M24,${y} L1096,${y + 62} L1096,${y + 78} L24,${y + 140} Z`, { fill: f.grad('free', [[0, 'sage'], [.45, 'sandT'], [1, 'clay']], 'x') });
    ['Anything', 'Layout, tooling, parts', 'Process, packaging', 'Firmware only'].forEach((t, i) => f.text(X[i] + 24, y + 75, t, { size: i === 0 ? 17 : 14, weight: 600 }));
    f.text(1096, y - 4, 'what you can still change', { size: 13, fill: C.mut, anchor: 'end' });
    const P = [['EVT', '30 units', 'Does it work?', ['all functions run on real boards', 'power and heat measured, not guessed']], ['DVT', '100 units', 'Does it work every time?', ['drop, heat, humidity passed', 'certification samples sent']], ['PVT', '300 units', 'Can the line build it?', ['yield above 95% on the real line', 'every station has a time and a fixture']], ['MP', '5,000 units', 'Can we keep shipping?', ['weekly yield and return rate', 'second source for the top five parts']]];
    P.forEach(([a, u, q, ex], i) => {
      const x = X[i], cy = y + 172, foc = i === 1;
      f.card(x, cy, W, 226, { focus: foc });
      f.text(x + 22, cy + 44, a, { size: 28, weight: 600, fill: foc ? C.blue : C.ink }); f.text(x + W - 22, cy + 43, u, { size: 14, fill: C.mut, anchor: 'end' });
      f.text(x + 22, cy + 78, q, { size: 15, weight: 600 }); f.line(x + 22, cy + 96, x + W - 22, cy + 96);
      f.text(x + 22, cy + 120, 'to leave', { size: 12.5, fill: C.mut });
      let ty = cy + 144; ex.forEach(e => { f.mark(x + 28, ty - 4, i === 0 ? 'yes' : 'dash', { tone: 'mut' }); ty = f.para(x + 44, ty, W - 64, e, { size: 13.5, lh: 19 }) + 27; });
    });
    [1, 2, 3].forEach(i => { const gx = X[i] - 8, gy = y + 70; f.poly([[gx, gy - 13], [gx + 13, gy], [gx, gy + 13], [gx - 13, gy]], { close: true, fill: i === 1 ? C.ink : C.white, stroke: C.ink, w: 1.6 }); });
    f.pill(X[1] + W / 2, y + 172, 'we are here', { tone: 'blue' });
    f.arrow([[24, 556], [1096, 556]], { tone: 'gray' });
    f.text(24, 580, 'a change costs a day', { size: 13, fill: C.mut }); f.text(560, 580, 'a change costs a new mould, about four weeks', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(1096, 580, 'a change costs a recall', { size: 13, fill: C.mut, anchor: 'end' });
  },
},
{
  name: 'supplier-scorecard', w: 1120, h: 540,
  aria: 'Four suppliers scored on five weighted criteria with five-step dots; the weighted total is drawn as a bar and the leader is {accent}',
  tag: { en: 'Supplier scorecard · weights before scores', zh: '供应商打分 · 先定权重再打分' },
  cap: { en: 'Weights are printed in the header, so anyone can re-run the ranking with their own. The total is computed from the dots in the source file, never typed in.', zh: '权重写在表头，谁都可以换成自己的权重重算。总分由源码按圆点算出来，不手填。' },
  draw(f) {
    const W = [30, 25, 20, 15, 10], S = [['Supplier A', 'full design house', [5, 3, 4, 4, 3]], ['Supplier B', 'module maker', [4, 4, 3, 5, 2]], ['Supplier C', 'large contract factory', [3, 5, 2, 2, 5]], ['Supplier D', 'local prototype shop', [3, 2, 5, 5, 1]]];
    const tot = S.map(s => s[2].reduce((a, v, i) => a + v * W[i], 0) / 5), best = Math.max(...tot);
    f.title(`${S[tot.indexOf(best)][0]} leads by ${(best - [...tot].sort((a, b) => b - a)[1]).toFixed(0)} points, and only on weights we chose`, 'four candidates for the display and main board');
    const cols = [{ w: 220, title: '' }, ...['Engineering', 'Cost', 'Lead time', 'Response', 'Capacity'].map((t, i) => ({ w: 124, title: t, sub: `weight ${W[i]}`, align: 'center' })), { w: 232, title: 'Weighted total', sub: 'out of 100' }];
    const b = f.table(24, 100, cols, S.map(([n, d, v], i) => [{ t: n, weight: 600, sub: d }, ...v.map(d => ({ dots: d, tone: tot[i] === best ? 'blue' : 'ink' })), (g, x, y, w, h) => { const L = (w - 74) * tot[i] / 100; g.rect(x + 14, y + h / 2 - 7, w - 74, 14, { r: 7, fill: C.zone2 }); g.rect(x + 14, y + h / 2 - 7, L, 14, { r: 7, fill: tot[i] === best ? C.blue : C.rail }); g.text(x + w - 8, y + h / 2 + 6, tot[i].toFixed(0), { size: 17, weight: 600, anchor: 'end' }); }]), { rh: 72, head: 58 });
    f.foot(['Scores come from one visit and one quote each. A dot you cannot trace to a note or a file should be left empty.', 'Run it twice: once with cost at 25, once with cost at 40. If the order flips, the decision is about the weight, not the supplier.'], { y: b + 40 });
  },
},
{
  name: 'visit-day', w: 1120, h: 510,
  aria: 'One day with two factory visits on a time ruler, travel in between, and under each visit the three questions that must come back answered',
  tag: { en: 'Visit plan · questions, not a calendar', zh: '拜访安排 · 带着问题去' },
  cap: { en: 'The ruler proves the day fits, travel included. The cards underneath are the point: each visit has three questions, and one of them is marked as the reason for going.', zh: '时间尺用来证明这一天装得下，路上的时间也算进去。下面的卡片才是重点：每家三个问题，标{强调}的那个是非去不可的理由。' },
  draw(f) {
    f.title('Two factories in one day, one deciding question each', 'half a day per visit, notes written before leaving the building');
    const x = linear(8, 19, 24, 1096), y = 104;
    f.axisX(y + 70, 24, 1096, x, Array.from({ length: 12 }, (_, i) => [8 + i, `${8 + i}:00`]).slice(1, -1));
    const blk = (a, b, t, s, k) => { f.rect(x(a) + 2, y, x(b) - x(a) - 4, 58, { r: 12, fill: k ? C[k] : C.zone, box: 1 }); f.text((x(a) + x(b)) / 2, y + (s ? 26 : 34), t, { size: 14, weight: 600, anchor: 'middle' }); if (s) f.text((x(a) + x(b)) / 2, y + 45, s, { size: 12.5, anchor: 'middle' }); };
    blk(8, 9.25, 'Travel', '75 min'); blk(9.25, 11.75, 'Factory A', '2 h 30', 'teal'); blk(11.75, 12.5, 'Notes', '45 min', 'tealT'); blk(12.5, 14, 'Lunch, travel', '90 min'); blk(14, 16.5, 'Factory B', '2 h 30', 'sand'); blk(16.5, 17.25, 'Notes', '45 min', 'sandT'); blk(17.25, 19, 'Travel, call the team', '1 h 45');
    const card = (cx, w, name, sub, qs, foc, ax, hue) => {
      f.path(`M${ax},${y + 58} V${y + 128}`, { tone: hue, w: 2 });
      f.card(cx, y + 118, w, 230); f.circle(cx + 30, y + 149, 6, { fill: hue }); f.text(cx + 46, y + 154, name, { size: 17, weight: 600 }); f.text(cx + w - 24, y + 154, sub, { size: 13, fill: C.mut, anchor: 'end' });
      qs.forEach((q, i) => { const qy = y + 178 + i * 54, on = i === foc; if (on) f.rect(cx + 14, qy, w - 28, 48, { r: 10, fill: C.tint }); f.badge(cx + 36, qy + 24, i + 1, { tone: on ? 'blue' : 'line' }); f.text(cx + 60, qy + 20, q[0], { size: 14, weight: 600 }); f.text(cx + 60, qy + 38, q[1], { size: 12.5, fill: C.mut }); });
    };
    card(24, 524, 'Factory A', 'design house, 60 engineers', [['Who writes the display driver?', 'ask to meet them, not to hear about them'], ['Show a unit you designed that shipped 5,000', 'open it on the table, look at rework marks'], ['What does a design change cost after DVT?', 'a number and a week count']], 0, x(10.5), 'teal');
    card(572, 524, 'Factory B', 'contract factory, four lines', [['What is the smallest run you will put on a line?', 'below that number we are not a customer'], ['Walk one station with the operator', 'time it, count the tools'], ['Who holds the parts between two runs?', 'and who pays for them']], 0, x(15.25), 'sand');
    f.foot('{Accent} is the question that decides whether there is a second visit. If only one gets answered, it has to be that one.');
  },
},
{
  name: 'okr-cascade', w: 1120, h: 560,
  aria: 'One objective splits into three key results with progress rings, and each key result into this week\'s tasks; the key result that needs help is {accent}',
  tag: { en: 'Goal cascade · objective to this week', zh: '目标拆解 · 从季度目标到这周的活' },
  cap: { en: 'Left to right is why, how much, and what by Friday. A task with no line back to a key result should not be on this week’s list. {Accent} is the one that needs help, not the one that is going well.', zh: '从左到右是为什么、做到多少、周五前干什么。连不回关键结果的任务不该出现在这周。{强调}色给需要帮忙的那一条，不给进展好的。' },
  draw(f) {
    f.title('Two results are on pace, one needs a decision this week', 'week 6 of 12, expected progress 50%');
    f.card(24, 210, 236, 180, { tone: 'zone' });
    f.text(46, 244, 'Objective', { size: 13, weight: 600, fill: C.mut }); f.para(46, 274, 196, 'Ship a desk air monitor people keep plugged in', { size: 18, weight: 600, lh: 25 }); f.text(46, 372, 'by the end of the quarter', { size: 13, fill: C.mut });
    const K = [['100 DVT units pass drop and heat', 58, 'on pace'], ['Unit cost landed below $75', 22, 'behind: quote gap open'], ['20 homes use it for 14 days', 55, 'on pace']];
    const T = [[['Drop report, six faces', 'Wed'], ['Fan noise re-test at 35 °C', 'Fri']], [['Ask factory about the last $3.40', 'Tue'], ['Decide the display module', 'Thu']], [['Ship eight kits', 'Mon'], ['Call the three who unplugged', 'Fri']]];
    K.forEach(([t, p, s], i) => {
      const y = 96 + i * 144, foc = i === 1;
      f.arrow([[260, 302], [290, 302], [290, y + 62], [318, y + 62]], { tone: foc ? 'blue' : 'gray' });
      f.card(320, y, 340, 124, { focus: foc }); f.ring(374, y + 62, 30, p, { tone: foc ? 'blue' : 'sage', size: 14, w: 7 });
      const e = f.para(424, y + 46, 216, t, { size: 15, weight: 600, lh: 20 }); f.text(424, e + 24, s, { size: 13, fill: foc ? C.blue : C.mut, weight: foc ? 600 : 400 });
      T[i].forEach(([a, d], j) => { const ty = y + 4 + j * 62; f.arrow([[660, y + 62], [688, y + 62], [688, ty + 27], [714, ty + 27]], { tone: foc ? 'blue' : 'gray', head: false }); f.rect(716, ty, 380, 54, { r: 12, fill: C.zone }); f.text(738, ty + 32, a, { size: 14, weight: 500 }); f.text(1076, ty + 32, d, { size: 13, fill: C.mut, anchor: 'end' }); });
    });
    f.text(716, 82, 'this week', { size: 13, fill: C.mut }); f.text(320, 82, 'key results', { size: 13, fill: C.mut });
  },
},
{
  name: 'week-board', w: 1120, h: 560,
  aria: 'One week as planned bars and actual bars per task; one task slips into next week and its reason is marked {accent}',
  tag: { en: 'Week in review · planned against actual', zh: '一周回顾 · 计划对实际' },
  cap: { en: 'The outline is what was promised, the solid bar is what happened. The right-hand column holds a result, not an activity. {Accent} is spent on the single slip and its reason.', zh: '空框是说好的，实心条是实际发生的。右边一栏写结果，不写干了什么活。{强调}色只用在那一处推迟和它的原因上。' },
  draw(f) {
    f.title('Five of six done; the mould drawing moves to Tuesday', 'week 23, planned on Monday, checked on Friday');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Mon', 'Tue'], x0 = 268, cw = 66, y0 = 130, rh = 60, X = d => x0 + d * cw;
    f.rect(X(5), 92, cw * 2, rh * 6 + 46, { r: 14, fill: C.zone }); f.text(X(6), 86, 'next week', { size: 12.5, fill: C.mut, anchor: 'middle' });
    days.forEach((d, i) => f.text(X(i) + cw / 2, 116, d, { size: 13, fill: C.mut, anchor: 'middle' }));
    f.text(X(7) + 28, 116, 'result', { size: 13, fill: C.mut });
    const R = [['Drop test, six faces', 0, 2, 0, 1.6, '5 of 6 faces pass', 'bottom edge cracks, rib added'], ['Display module quote', 0, 1, 0, 2, '$12.60 at 5,000', 'was $13.40 last round'], ['Mould drawing, back shell', 1, 5, 1, 6.6, 'waiting for the vent size', 'thermal test decides it on Monday'], ['Thermal test, 35 °C room', 2, 4, 2.4, 4.4, 'shell peaks at 43 °C', 'limit is 45 °C'], ['Eight home kits shipped', 3, 4, 3, 4, '8 of 8 delivered', 'first data on Saturday'], ['Firmware 0.9 frozen', 4, 5, 4, 5, '0 open blockers', '14 minor, listed']];
    R.forEach(([t, a, b, c, d, r, n], i) => {
      const y = y0 + i * rh, foc = i === 2; f.line(24, y, 1096, y, { tone: 'line', w: 0.8 });
      f.text(24, y + 35, t, { size: 14, weight: 600 });
      f.rect(X(a) + 3, y + 13, (b - a) * cw - 6, 34, { r: 9, fill: 'none', stroke: C.rail, sw: 1.2 });
      if (foc) { f.rect(X(c) + 7, y + 17, X(5) - X(c) - 14, 26, { r: 6, fill: C.sage }); f.rect(X(5) + 1, y + 17, X(d) - X(5) - 6, 26, { r: 6, fill: C.blue }); }
      else f.rect(X(c) + 7, y + 17, (d - c) * cw - 14, 26, { r: 6, fill: C.sage });
      f.text(X(7) + 28, y + 27, r, { size: 14, weight: 600, fill: foc ? C.blue : C.ink }); f.text(X(7) + 28, y + 46, n, { size: 12.5, fill: C.mut });
    });
    f.legend(24, 530, [['outline', 'planned'], ['box:sage', 'done'], ['box:blue', 'moved to next week']]);
  },
},
{
  name: 'decision-brief', w: 1120, h: 500,
  aria: 'A one-page decision card: the question, a large {accent} Yes as the recommendation, three reasons, the cost of being wrong, the deadline and what happens by default',
  tag: { en: 'Decision brief · one answer needed', zh: '决策卡 · 等一个答复' },
  cap: { en: 'For the person who has thirty seconds. The recommendation is the largest thing on the card, and the bottom strip answers the three questions they will ask next: by when, what if we are wrong, what if I say nothing.', zh: '给只有三十秒的人看。建议是整张卡上最大的字，底下一条先回答他接下来会问的三件事：什么时候定、错了会怎样、不回复会怎样。' },
  draw(f) {
    f.rect(24, 24, 1072, 452, { r: 28, fill: C.zone });
    f.text(64, 78, 'One decision needed', { size: 14, weight: 600, fill: C.mut });
    f.para(64, 122, 620, 'Do we order the semi-custom display module?', { size: 30, weight: 600, lh: 38 });
    f.text(60, 282, 'Yes.', { size: 116, weight: 600, fill: C.blue, spacing: '-0.03em' });
    f.text(66, 318, 'That is my recommendation.', { size: 15, fill: C.mut });
    [['It fits', '1.8 mm keeps the body at 22 mm. The catalogue part does not.'], ['It pays back at 11,250 units', 'The first 5,000 cost $2.00 more each, set-up included.'], ['It keeps a second source', 'Two makers use the same glass.']].forEach(([a, b], i) => { const y = 112 + i * 76; f.badge(716, y, i + 1, { tone: 'ink' }); f.text(740, y + 5, a, { size: 16, weight: 600 }); f.para(740, y + 28, 316, b, { size: 13.5, fill: C.mut, lh: 19 }); });
    f.rect(48, 352, 1024, 100, { r: 18, fill: C.white });
    [['Decide by', 'Thursday, 18:00', 'the mould drawing waits for the outline'], ['If we are wrong', '$18,000 and six weeks', 'we fall back to the catalogue part'], ['If there is no answer', 'We order on Friday', 'you can still stop it until Monday noon']].forEach(([a, b, c], i) => { const x = 76 + i * 340; if (i) f.line(x - 24, 370, x - 24, 434); f.text(x, 382, a, { size: 13, fill: C.mut }); f.text(x, 406, b, { size: 17, weight: 600 }); f.text(x, 430, c, { size: 13, fill: C.mut }); });
  },
},
{
  name: 'persona-pain', w: 1120, h: 560,
  aria: 'Bubble matrix of four kinds of users against five complaints, bubble area is the share who raised it unprompted; the largest bubble is {accent}',
  tag: { en: 'Who feels what · interviews counted', zh: '谁被什么困扰 · 按访谈数人头' },
  cap: { en: 'A column is one complaint and keeps one colour. Bubble area is how many raised it without being asked, and the count is printed so nobody has to guess. An empty cell is a finding too: ten people never mentioned it.', zh: '一列是一种抱怨，用一种颜色。圆的面积是主动提到的人数，数字直接印出来，不用猜。空格也是发现：那类人里没有一个提过。' },
  draw(f) {
    f.title('Parents of small children lose sleep over CO₂, literally', '24 interviews, complaints raised before we asked about them');
    const P = [['Parents, child under 5', 8, [7, 3, 2, 1, 4]], ['Works from home', 6, [4, 1, 0, 5, 2]], ['Has asthma at home', 6, [1, 6, 5, 0, 3]], ['Rents, cannot renovate', 4, [1, 0, 2, 1, 3]]];
    const Q = [['Stuffy at night', 'wakes up tired'], ['Dust and smoke', 'windows by a road'], ['Doubts the number', 'two devices disagree'], ['Afternoon headache', 'closed home office'], ['Too many apps', 'one more account']];
    const x0 = 300, cw = 158, y0 = 150, rh = 88;
    Q.forEach(([a, b], i) => { f.text(x0 + cw * i + cw / 2, 108, a, { size: 14, weight: 600, anchor: 'middle' }); f.text(x0 + cw * i + cw / 2, 128, b, { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    P.forEach(([n, k, v], r) => {
      const y = y0 + r * rh; f.line(24, y, 1096, y, { tone: 'line', w: 0.8 });
      f.text(24, y + 40, n, { size: 15, weight: 600 }); f.text(24, y + 61, `${k} people`, { size: 13, fill: C.mut });
      v.forEach((q, c) => { const cx = x0 + cw * c + cw / 2, cy = y + rh / 2, foc = r === 0 && c === 0; if (!q) { f.mark(cx, cy, 'dash'); return; } const R = Math.sqrt(q / 8) * 40; f.circle(cx, cy, R, { fill: foc ? C.blue : f.mix(['mist', 'clay', 'plum', 'sand', 'sage'][c], '#ffffff', .22) }); f.text(cx, cy + 5, `${q}`, { size: 15, weight: 600, fill: foc ? C.white : C.ink, anchor: 'middle' }); });
    });
    f.line(24, y0 + 4 * rh, 1096, y0 + 4 * rh, { tone: 'line', w: 0.8 });
    f.foot('7 of 8 parents raised it first. That is the sentence the product page opens with, and the other bubbles are why it needs three sensors.');
  },
},
{
  name: 'evidence-ladder', w: 1120, h: 560,
  aria: 'Interview quotes on the left feed patterns in the middle and one product claim on the right; one quote that argues against the claim stays visible in a dashed card',
  tag: { en: 'Evidence ladder · quote to claim', zh: '证据阶梯 · 从原话到结论' },
  cap: { en: 'Every claim can be walked back to the words somebody said, with a person code and a time. The dashed card is the quote that disagrees; it stays on the page.', zh: '每条结论都能往回走到某个人说的某句话，带编号和时间点。虚线那张是唱反调的原话，也留在页面上。' },
  draw(f) {
    f.title('One claim, resting on eleven people', '24 interviews, quotes carry the person code and the minute');
    f.text(24, 96, 'what they said', { size: 13, fill: C.mut }); f.text(464, 96, 'what repeats', { size: 13, fill: C.mut }); f.text(820, 96, 'what we will claim', { size: 13, fill: C.mut });
    const Q = [['“I open the window when she coughs. By then it is late.”', 'P03 · 12:40'], ['“The app told me at 3 am. I was asleep.”', 'P11 · 08:15'], ['“I bought two. They disagree by 400.”', 'P17 · 21:02'], ['“If it needs an account, it goes back in the box.”', 'P08 · 30:47']];
    Q.forEach(([q, s], i) => { const y = 110 + i * 86; f.card(24, y, 372, 74); f.para(44, y + 30, 332, q, { size: 14, lh: 19 }); f.text(376, y + 60, s, { size: 12.5, fill: C.mut, anchor: 'end' }); });
    f.card(24, 460, 372, 74, { ghost: true }); f.para(44, 490, 332, '“I would rather not know, honestly.”', { size: 14 }); f.text(376, 520, 'P20 · 17:33', { size: 12.5, fill: C.mut, anchor: 'end' });
    const hue = ['blue', 'sand', 'plum'];
    const PT = [['They find out too late', '11 of 24 people', 150], ['One number is not believed', '9 of 24 people', 283], ['Setup is where it dies', '12 of 24 people', 369]];
    [[147, 0], [233, 0], [319, 1], [405, 2]].forEach(([y, p]) => { const ty = PT[p][2] + 36; f.arrow([[396, y], [430, y], [430, ty], [462, ty]], { tone: hue[p], w: 2 }); });
    PT.forEach(([a, b, y], i) => { f.card(464, y, 270, 72, { title: a, sub: b, pad: 24 }); f.rect(464, y + 16, 5, 40, { r: 2.5, fill: hue[i] }); });
    f.arrow([[734, 186], [776, 186], [776, 272], [818, 272]], { tone: 'blue' }); f.arrow([[734, 319], [776, 319], [776, 296], [818, 296]], { r: 6, tone: 'sand', w: 2 }); f.arrow([[734, 405], [776, 405], [776, 320], [818, 320]], { tone: 'plum', w: 2 });
    f.card(820, 200, 276, 192, { focus: true }); f.para(844, 240, 232, 'It tells you before you feel it, on the desk, with no account.', { size: 19, weight: 600, lh: 26 }); f.text(844, 368, 'three clauses, three patterns', { size: 13, fill: C.mut });
    f.arrow([[396, 497], [958, 497], [958, 396]], { dash: true }); f.para(464, 484, 460, 'argues against it: a warning light can be switched off', { size: 13, fill: C.mut });
  },
},
{
  name: 'market-map', w: 1120, h: 580,
  aria: 'Competing products plotted by price and by how many things they measure; the empty region between 120 and 180 dollars with three sensors is tinted {accent}',
  tag: { en: 'Market map · where nobody stands', zh: '市场地图 · 哪一块没人站' },
  cap: { en: 'Two axes a buyer can check in the shop: the price tag and the number of things measured. The tinted box is the gap, and it only counts if the axes are ones buyers care about.', zh: '两根轴都是买家在店里就能核对的：标价，和能测几样东西。{浅强调}框是空档；轴选得对，空档才算数。' },
  draw(f) {
    f.title('Three sensors under $180: nobody is there', '14 products on sale, street price, counted from their own spec pages');
    const x = linear(0, 400, 84, 1072), y = linear(0.4, 6.4, 500, 100);
    f.axisX(500, 84, 1072, x, [0, 50, 100, 150, 200, 250, 300, 350, 400].map(v => [v, '$' + v]), {});
    f.text(1072, 540, 'street price', { size: 13, fill: C.mut, anchor: 'end' });
    [1, 2, 3, 4, 5, 6].forEach(v => { f.line(84, y(v), 1072, y(v), { tone: 'line', w: 0.7 }); f.text(70, y(v) + 4.5, v, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.text(24, 92, 'things it measures', { size: 13, fill: C.mut });
    f.rect(x(112), y(3.75), x(182) - x(112), y(2.55) - y(3.75), { r: 16, fill: C.tint });
    [[29, 1], [39, 1], [49, 1.0], [59, 2], [79, 2], [89, 1], [99, 2], [129, 2], [199, 4], [229, 5], [249, 4], [279, 5], [329, 6], [379, 6]].forEach(([p, s]) => f.circle(x(p), y(s), 9, { fill: ['', 'mist', 'sand', 'blue', 'plum', 'plum', 'teal'][s] }));
    [[29, 1, 'single CO₂ or dust stickers', 0, 34, 'start'], [79, 2, 'best-seller, two sensors', 0, -16, 'start'], [229, 5, 'smart-home hubs', -14, -16, 'end'], [379, 6, 'lab-style stations', -14, 32, 'end']].forEach(([p, s, t, dx, dy, a]) => f.text(x(p) + dx, y(s) + dy, t, { size: 13.5, anchor: a === 'start' ? undefined : a }));
    f.circle(x(149), y(3), 11, { fill: C.blue }); f.text(x(149) + 20, y(3) - 9, 'us, $149', { size: 15, weight: 600, fill: C.blue });
  },
},
{
  name: 'price-ladder', w: 1120, h: 460,
  aria: 'Price ruler from zero to 400 dollars with three buying behaviours as bands; our price sits just under the edge where buyers start to need a reason',
  tag: { en: 'Price ladder · how people buy at each step', zh: '价格阶梯 · 不同价位的人怎么买' },
  cap: { en: 'One ruler, three bands. The bands are about behaviour, not tiers: what the buyer has to do before paying. Products sit above the line, what it takes to sell them sits below.', zh: '一把尺，三段。分段的依据是行为，不是档次：掏钱之前买家得先做什么。产品在线上面，卖出去要付出什么在线下面。' },
  draw(f) {
    f.title('$149 is the last price that sells without a meeting', 'one-person purchase, home and small office');
    const x = linear(0, 400, 24, 1096), y = 236;
    [[0, 60, 'Bought on sight', 'a good photo and four stars', C.sageT, C.sageD], [60, 160, 'Compared first', 'a table, a review video, a return policy', C.sandT, C.sandD], [160, 400, 'Has to be justified', 'someone else is asked, or a budget is opened', C.clayT, C.clayD]].forEach(([a, b, t, s, c, dk], i) => { f.rect(x(a) + 2, y, x(b) - x(a) - 4, 104, { r: 14, fill: c, box: 1 }); f.text(x(a) + 20, y + 40, t, { size: i === 0 ? 14 : 16, weight: 600 }); f.para(x(a) + 20, y + 64, x(b) - x(a) - 34, s, { size: 13, fill: dk, lh: 18 }); });
    f.line(24, y - 12, 1096, y - 12, { tone: 'gray', w: 1.2 });
    [0, 60, 160, 400].forEach((v, i) => f.text(x(v), y + 126, '$' + v, { size: 13, fill: C.mut, anchor: i === 0 ? undefined : i === 3 ? 'end' : 'middle' }));
    [[29, 'sticker', 0], [79, 'best-seller', 0], [199, 'hub, small', 0], [279, 'hub, large', 0], [379, 'station', 0]].forEach(([p, t]) => { f.circle(x(p), y - 12, 6, { fill: C.ink }); f.text(x(p), y - 50, '$' + p, { size: 14, weight: 600, anchor: 'middle' }); f.text(x(p), y - 32, t, { size: 13, fill: C.mut, anchor: 'middle' }); });
    f.path(`M${x(149)},${y - 18} V${y - 78}`, { tone: 'blue', w: 1.8 }); f.circle(x(149), y - 12, 9, { fill: C.blue }); f.text(x(149), y - 104, '$149', { size: 26, weight: 600, fill: C.blue, anchor: 'middle' }); f.text(x(149), y - 85, 'us', { size: 14, weight: 600, fill: C.blue, anchor: 'middle' });
    f.foot(['Eleven dollars of room before the next band. A $30 accessory pushes the bundle over the edge, so sell it later, on its own.', 'The two edges came from asking 24 people “at what price would you ask someone first?”']);
  },
},
{
  name: 'landed-path', w: 1120, h: 460,
  aria: 'The route from factory to customer as six legs with days and cost per unit; the 18-day sea leg is {accent} and dominates the total of 32 days',
  tag: { en: 'Landed path · days and dollars per leg', zh: '到货路径 · 每一段几天、多少钱' },
  cap: { en: 'Leg length is days, so the picture already says where the time goes. Money is printed under each leg and adds up to the freight line in the cost waterfall.', zh: '每一段的长度就是天数，时间花在哪一眼看得出。钱写在每一段下面，加起来等于成本瀑布里的运费那一根。' },
  draw(f) {
    const L = [['Pick-up', 2, 0.35, 'gate to port', 'truck'], ['Sea', 18, 2.1, 'one shared container', 'box'], ['Customs', 3, 1.55, 'duty and broker', 'doc'], ['Inland', 4, 0.5, 'port to warehouse', 'truck'], ['Receive', 2, 0.3, 'count, shelve', 'warehouse'], ['Last mile', 3, 1.0, 'to the door', 'home']];
    const D = L.reduce((a, l) => a + l[1], 0), M = L.reduce((a, l) => a + l[2], 0);
    f.title(`${D} days from the line to the door, 18 of them at sea`, `per unit, sea freight, ${'$' + M.toFixed(2)} in total`);
    const k = 1072 / D, y = 170; let x = 24;
    L.forEach(([t, d, m, s, ic], i) => { const w = d * k, foc = i === 1; f.icon(ic, x + 4, y - 52, { size: 28, tone: foc ? 'blue' : 'ink' }); f.rect(x + 1, y, w - 4, 58, { r: 12, fill: foc ? C.blue : { truck: C.sand, doc: C.plum, warehouse: C.mist, home: C.sand }[ic], box: 1 }); f.text(x + 14, y + 36, d + (d > 2 ? ' days' : ' d'), { size: 18, weight: 600, fill: foc ? C.white : C.ink });
      f.text(x + 4, y + 88, t, { size: d > 2 ? 15 : 13.5, weight: 600 }); f.para(x + 4, y + 108, w - 8, s, { size: 12.5, fill: C.mut, lh: 17 }); f.text(x + 4, y + 162, '$' + m.toFixed(2), { size: 17, weight: 600 }); x += w; });
    f.line(24, 352, 1096, 352);
    f.text(24, 384, 'By air instead', { size: 15, weight: 600 }); f.text(150, 384, '9 days, $11.20 a unit. Worth it for the first 300, which are waiting for reviews, not for margin.', { size: 14 });
    f.foot('Cash is tied up for the whole length of the bar: 5,000 units at $67.70 is $338,500 on the water and on shelves.');
  },
},
{
  name: 'break-even', w: 1120, h: 580,
  aria: 'Cumulative cost of owning a machine against renting the same capacity over 36 months; the lines cross in month 17, marked {accent}',
  tag: { en: 'Break-even · own against rent', zh: '回本点 · 买断对租用' },
  cap: { en: 'Two honest lines: one starts high and is nearly flat, the other starts at zero and climbs. The crossing is the answer, and the note under it says which assumption moves it the most.', zh: '两条老实的线：一条起点高但几乎是平的，一条从零开始往上爬。交点就是答案，旁边写明哪个假设对它影响最大。' },
  draw(f) {
    const own = m => 3800 + 28 * m, rent = m => 260 * m, be = 3800 / 232;
    f.title('Owning wins from month 17, if the machine is used every day', 'one workstation on the desk against the same hours rented');
    const x = linear(0, 36, 84, 930), y = linear(0, 10000, 480, 100);
    [0, 2500, 5000, 7500, 10000].forEach(v => { f.line(84, y(v), 930, y(v), { tone: 'line', w: 0.7 }); f.text(72, y(v) + 4.5, v ? '$' + (v / 1000) + 'k' : '$0', { size: 13, fill: C.mut, anchor: 'end' }); });
    f.axisX(480, 84, 930, x, [0, 6, 12, 18, 24, 30, 36].map(v => [v, v])); f.text(930, 520, 'months', { size: 13, fill: C.mut, anchor: 'end' });
    f.poly([[x(be), y(own(be))], [x(36), y(own(36))], [x(36), y(rent(36))]], { close: true, fill: C.tint });
    f.poly([[x(0), y(rent(0))], [x(36), y(rent(36))]], { tone: 'clay', w: 3 }); f.poly([[x(0), y(own(0))], [x(36), y(own(36))]], { tone: 'ink', w: 2.4 });
    f.text(944, y(rent(36)) + 5, 'Rent · $260 a month', { size: 14, weight: 600, fill: C.clayD }); f.text(944, y(own(36)) + 5, 'Own · $3,800 once', { size: 14, weight: 600 }); f.text(944, y(own(36)) + 25, 'then $28 of power', { size: 13, fill: C.mut });
    f.line(x(be), y(own(be)), x(be), 480, { tone: 'blue', dash: '3 4', w: 1.4 }); f.circle(x(be), y(own(be)), 7, { fill: C.blue });
    f.text(x(be) - 14, y(own(be)) - 16, `month ${be.toFixed(1)}`, { size: 17, weight: 600, fill: C.blue, anchor: 'end' });
    f.text(x(31.2), y(6700), '$4,552', { size: 22, weight: 600, anchor: 'middle' }); f.text(x(31.2), y(6700) + 20, 'saved by month 36', { size: 13, anchor: 'middle' });
    f.foot('What moves the crossing: used half the days, rent halves and the crossing moves out to 37.3 months. Selling the machine at the end pulls it earlier.');
  },
},
{
  name: 'form-factors', w: 1120, h: 560,
  aria: 'Three product shapes drawn at one scale beside a coffee mug: a slab, a tower and a disc; the chosen slab is outlined in {accent}',
  tag: { en: 'Form factors · same scale, same desk', zh: '形态对比 · 同一比例放在同一张桌上' },
  cap: { en: 'All three stand on one desk line at one scale, next to something everyone has held. Below each: what the shape buys and what it costs. {Accent} is the one we picked.', zh: '三个形态用同一比例站在同一条桌面线上，旁边放一个人人拿过的东西。下面写这个形状换来什么、付出什么。{强调}色是选中的那个。' },
  draw(f) {
    f.title('The slab is the only one that shows a chart and still disappears', 'three shapes at one scale on the desk line, a 95 mm mug for reference');
    const k = 1.32, base = 330; f.line(24, base, 1096, base, { tone: 'gray', w: 1.5 });
    // mug
    f.rect(40, base - 95 * k, 82 * k, 95 * k, { r: 12, fill: 'clay' }); f.path(`M${40 + 82 * k},${base - 74 * k} h14 a16,16 0 0 1 16,16 v22 a16,16 0 0 1 -16,16 h-14`, { tone: f.shade('clay', -.2), w: 6, cap: 'butt' });
    f.text(40 + 41 * k, base + 26, 'a mug', { size: 13, fill: C.mut, anchor: 'middle' });
    const sx = 248, sw = 172 * k, sh = 108 * k;
    f.rect(sx, base - sh - 10, sw, sh, { r: 15, fill: C.shell, stroke: C.blue, sw: 2 }); f.rect(sx + 9, base - sh - 1, sw - 18, sh - 18, { r: 8, fill: C.ink }); f.path(`M${sx + 60},${base - 8} L${sx + 44},${base} M${sx + sw - 60},${base - 8} L${sx + sw - 44},${base}`, { tone: 'gray', w: 4 });
    f.dim(sx, base - sh - 10, sx + sw, base - sh - 10, '172 mm', { off: -22 }); f.dim(sx, base - sh - 10, sx, base - 10, '108', { off: -26 });
    const tx = 640, tW = 84 * k, tH = 178 * k; f.rect(tx, base - tH, tW, tH, { r: 20, fill: C.shell, stroke: C.rail, sw: 1.6 }); f.rect(tx + 14, base - tH + 22, tW - 28, 84, { r: 8, fill: C.ink }); [0, 1, 2, 3, 4].forEach(i => f.line(tx + 26, base - 74 + i * 11, tx + tW - 26, base - 74 + i * 11, { tone: 'gray', w: 3, cap: 'round' }));
    f.dim(tx + tW, base - tH, tx + tW, base, '178', { off: 28 });
    const dx = 898, dW = 124 * k, dH = 38 * k; f.rect(dx, base - dH, dW, dH, { r: 24, fill: C.shell, stroke: C.rail, sw: 1.6 }); f.rect(dx + 46, base - dH / 2 - 6, dW - 92, 12, { r: 6, fill: C.ink }); f.dim(dx, base - dH, dx + dW, base - dH, 'Ø 124', { off: -22 });
    const T = [['Slab', '172 × 108 × 22 mm', 'shows a day of history', 'needs a stand and a hinge', sx + sw / 2, 1], ['Tower', '84 × 84 × 178 mm', 'best airflow, stable', 'a 3-inch screen, one number', tx + tW / 2, 0], ['Disc', 'Ø 124 × 38 mm', 'hides anywhere', 'you have to open an app', dx + dW / 2, 0]];
    T.forEach(([a, b, c, d, x, foc]) => { f.text(x, 366, a, { size: 18, weight: 600, anchor: 'middle', fill: foc ? C.blue : C.ink }); f.text(x, 388, b, { size: 13, fill: C.mut, anchor: 'middle' }); f.text(x, 420, 'gains: ' + c, { size: 13.5, anchor: 'middle' }); f.text(x, 442, 'pays: ' + d, { size: 13.5, anchor: 'middle' }); });
    f.foot(['Box volume is 409, 1,256 and 459 cm³. The tower is three times the slab, and all of them hold the same board and battery.', 'The tower wins on air and loses on the one thing people asked for: seeing last night at a glance.']);
  },
},
{
  name: 'cert-plan', w: 1120, h: 540,
  aria: 'Certification work per market as bars over twelve weeks; the battery transport test is {accent} because nothing ships before it passes',
  tag: { en: 'Certification plan · what blocks shipping', zh: '认证计划 · 哪一项卡住发货' },
  cap: { en: 'Bars are weeks, rows are markets. Most of these can run side by side; the {accent} one cannot be skipped by any market because it is about moving the box, not selling it.', zh: '横条是周数，每行一个市场。大多数可以并行；{强调}色那条哪个市场都绕不开，因为它管的是运输，不是销售。' },
  draw(f) {
    f.title('Book the battery test first: every market waits for it', 'weeks from the first DVT unit, typical lab times');
    const x = linear(0, 12, 300, 1096), y0 = 116, rh = 62;
    for (let w = 0; w <= 12; w += 2) { f.line(x(w), y0 - 8, x(w), y0 + rh * 6, { tone: 'line', w: 0.7 }); f.text(x(w), y0 - 16, w === 0 ? 'week 0' : w, { size: 13, fill: C.mut, anchor: w === 0 ? undefined : w === 12 ? 'end' : 'middle' }); }
    const R = [['All markets', 'battery, by sea or air', [[0, 4, 'UN 38.3', 1]]], ['United States', 'radio, and safety buyers ask for', [[1, 4, 'FCC Part 15'], [4, 9, 'UL 62368-1']]], ['European Union', 'RED covers radio, EMC, safety', [[1, 5, 'RED radio, EMC'], [5, 9, 'Safety'], [9, 11, 'CE file']]], ['United Kingdom', 'accepts the CE file for now', [[9, 11, 'Label, address']]], ['Japan', 'radio mark, then power', [[2, 7, 'MIC radio'], [7, 10, 'PSE adapter']]], ['Materials', 'collected from suppliers', [[0, 6, 'RoHS, REACH papers']]]];
    R.forEach(([a, b, bars], i) => { const y = y0 + i * rh; f.line(24, y, 1096, y, { tone: 'line', w: 0.8 }); f.text(24, y + 28, a, { size: 15, weight: 600 }); f.text(24, y + 47, b, { size: 12.5, fill: C.mut }); bars.forEach(([s, e, t, foc]) => { f.rect(x(s) + 2, y + 14, x(e) - x(s) - 4, 34, { r: 9, fill: foc ? C.blue : ['', C.mist, C.teal, C.sage, C.rose, C.sand][i], box: 1 }); f.text(x(s) + 14, y + 36, t, { size: 13, weight: 600, fill: foc ? C.white : C.ink }); }); });
    f.line(x(4), y0 + 48, x(4), y0 + rh * 6 + 8, { tone: 'blue', w: 1.4, dash: '3 4' }); f.text(x(4), y0 + rh * 6 + 26, 'first carton may leave', { size: 13.5, weight: 600, fill: C.blue, anchor: 'middle' });
  },
},
];
