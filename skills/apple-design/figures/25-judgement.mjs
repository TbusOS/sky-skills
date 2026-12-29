// 判断和覆盖:哪条路没人拦、哪种错没人查、哪个数已经过期。
// 图型的来历和工艺在 anthropic-design/references/diagram-craft.md §15.46、§15.48、§15.51–15.60;
// 这里只用 apple 的画法重画:一张图一处蓝,标题直接写结论,能画成形状的不写成字。
import { C, tw } from '../scripts/figkit.mjs';

/** 等宽字的格子:字居中。k: plain 白底 · quiet 灰底 · ink 黑底白字 · blue 蓝底白字 · ghost 虚线空格。 */
function cell(f, x, y, w, h, t, k = 'plain', o = {}) {
  const S = { plain: [C.white, C.ink, C.line], quiet: [C.zone2, C.ink], ink: [C.ink, C.white], blue: [C.blue, C.white], ghost: ['none', C.mut, C.rail] }[k];
  f.rect(x, y, w, h, { r: o.r ?? 10, fill: S[0], stroke: S[2], sw: 1.2, dash: k === 'ghost' ? '4 4' : undefined, box: 1 });
  if (t) f.text(x + w / 2, y + h / 2 + (o.size || 15) * 0.35, t, { size: o.size || 15, mono: o.mono !== false, weight: k === 'plain' || k === 'ghost' ? 400 : 600, fill: S[1], anchor: 'middle' });
  return f;
}

export default [
{
  name: 'railroad', w: 1120, h: 656,
  aria: 'A small filter grammar drawn as railway track: a bypass over the optional exclamation mark, a loop under the term, three parallel branches; one legal input is walked in {accent}',
  tag: { en: 'Railroad diagram · grammar you can walk', zh: '语法铁路图 · 走得通就合法' },
  cap: { en: 'There is one rule: any route from the filled dot to the ring is valid input. Optional, repeatable and pick-one become three shapes, where notation has three kinds of brackets. The {accent} route is one real input, numbered in the order you pass each stop.', zh: '规则只有一条：从实心点走到圆环，走得通的都合法。可省略、可重复、几选一，在写法里是三种括号，在这里是三种形状。{强调}线是一条真实输入走过的路，编号是经过的先后。' },
  draw(f) {
    f.title('If you can walk it from start to end, it is legal', 'a small filter language drawn as track');
    const T = (pts, o = {}) => f.arrow(pts, { tone: 'gray', head: false, w: 2.8, r: 18, ...o });
    const stop = (cx, cy, t, o = {}) => { const w = o.w || tw(t, 16, 600, true) + 40; f.rect(cx - w / 2, cy - 22, w, 44, { r: o.name ? 10 : 22, fill: C.white, shadow: true, box: 1 }); f.text(cx, cy + (o.sub ? -1 : 5.5), t, { size: 16, weight: 600, mono: true, anchor: 'middle' }); if (o.sub) f.text(cx, cy + 15, o.sub, { size: 12.5, fill: C.mut, anchor: 'middle' }); };
    const ends = (x0, x1, y) => { f.circle(x0, y, 9, { fill: C.ink }); f.circle(x1, y, 8, { fill: C.white, stroke: C.ink, sw: 3 }); };
    // expr
    f.rect(24, 88, 1072, 312, { r: 22, fill: C.zone });
    f.text(52, 126, 'expr', { size: 20, weight: 600, mono: true });
    f.text(1068, 125, '[ "!" ]  term  { ( "&&" | "||" )  term }', { size: 14, mono: true, fill: C.mut, anchor: 'end' });
    const y = 236, yl = 312;
    T([[150, y], [150, 176], [350, 176], [350, y]]);
    T([[690, yl], [690, 364], [510, 364], [510, yl]], { r: 14 });
    f.flow([[64, y], [780, y], [780, yl], [420, yl], [420, y], [1056, y]], { w: 2.8, head: false, r: 20 });
    ends(64, 1056, y);
    stop(250, y, '!'); stop(600, y, 'term', { name: 1, w: 176 }); stop(600, yl, '&&'); stop(600, 364, '||');
    [[284, y - 24, 1], [668, y - 24, 2], [692, y - 24, 4], [640, yl - 22, 3]].forEach(([x, yy, n]) => f.badge(x, yy, n));
    f.text(250, 164, 'No “!”? Go over the top.', { size: 13.5, fill: C.mut, anchor: 'middle' });
    f.text(804, yl - 4, 'Another term? Go round again.', { size: 13.5, fill: C.mut });
    f.text(804, yl + 34, '!A && B', { size: 26, weight: 600, mono: true, fill: C.blue });
    f.text(804, yl + 58, 'the input walked here', { size: 13.5, fill: C.mut });
    // term
    f.rect(24, 416, 640, 216, { r: 22, fill: C.zone });
    f.text(52, 452, 'term', { size: 20, weight: 600, mono: true });
    const Y = [470, 528, 586];
    T([[64, Y[1]], [624, Y[1]]]); [0, 2].forEach(i => T([[126, Y[1]], [126, Y[i]], [566, Y[i]], [566, Y[1]]]));
    ends(64, 624, Y[1]);
    stop(346, Y[0], 'symbol', { name: 1 }); stop(226, Y[1], 'symbol', { name: 1 }); stop(346, Y[1], '='); stop(466, Y[1], 'symbol', { name: 1 });
    stop(196, Y[2], '('); stop(346, Y[2], 'expr', { name: 1, w: 176, sub: 'the whole track above' }); stop(496, Y[2], ')');
    // 三种形状
    f.rect(680, 416, 416, 216, { r: 22, fill: C.zone });
    const gx = 716, blk = (cx, cy, w = 40) => f.rect(cx - w / 2, cy - 9, w, 18, { r: 9, fill: C.white, stroke: C.rail, sw: 1.4 }), S = { w: 2.4, r: 9 };
    T([[gx, 470], [gx + 116, 470]], S); T([[gx + 18, 470], [gx + 18, 446], [gx + 98, 446], [gx + 98, 470]], S); blk(gx + 58, 470);
    T([[gx, 520], [gx + 116, 520]], S); T([[gx + 18, 520], [gx + 18, 544], [gx + 98, 544], [gx + 98, 520]], S); blk(gx + 58, 520);
    T([[gx, 590], [gx + 18, 590], [gx + 18, 576], [gx + 98, 576], [gx + 98, 590], [gx + 116, 590]], S); T([[gx + 18, 588], [gx + 18, 604], [gx + 98, 604], [gx + 98, 588]], S); blk(gx + 58, 576); blk(gx + 58, 604);
    [['Over the top', 'you may skip it', 458], ['Back underneath', 'you may repeat it', 528], ['Side by side', 'you pick one', 590]].forEach(([a, b, yy]) => { f.text(866, yy, a, { size: 16, weight: 600 }); f.text(866, yy + 21, b, { size: 14, fill: C.mut }); });
  },
},
{
  name: 'cheatsheet', w: 1120, h: 706,
  aria: 'Twelve questions people ask about software, hardware and products, each with a thumbnail and the name of the figure that answers it; the {accent} in each thumbnail is the part that figure is about',
  tag: { en: 'Cheat sheet · which figure answers this?', zh: '速查卡 · 这个问题该画哪张图' },
  cap: { en: 'Start from what the reader is asking, then pick the picture. The {accent} in each thumbnail shows where that figure spends its one {accent}. The card carries its own source and limits, so it still works after somebody screenshots it.', zh: '先想读者在问什么，再选图。小图里{强调}的那一处，就是那张图把{强调}用在哪里。来源和边界都写在卡上，截图发出去也能单独用。' },
  draw(f) {
    f.title('Start from the question, not from the picture', 'twelve questions, twelve figures; the {accent} in each sketch is what that figure is about');
    const W = 256, H = 176, G = 16;
    const B = (x, y, w, h, fill = C.line, r = 3) => f.rect(x, y, w, h, { r, fill });
    const TH = {
      'trace-waterfall': (x, y) => [[0, 216], [14, 40], [58, 126, 1], [188, 24], [66, 48]].forEach(([a, w, b], i) => B(x + a, y + i * 15, w, 9, b ? C.blue : i ? C.rail : C.ink)),
      'race-interleave': (x, y) => { [14, 54].forEach(q => f.line(x, y + q, x + 216, y + q, { tone: 'line', w: 1.2 })); [[6, 5, 52], [82, 45, 52], [158, 45, 52]].forEach(([a, b, w]) => B(x + a, y + b, w, 18, C.rail, 5)); B(x + 112, y + 5, 52, 18, C.blue, 5); },
      'coverage-dots': (x, y) => [0, 1, 2, 3].forEach(r => [0, 1, 2, 3, 4, 5].forEach(c => { const on = [[0, 3], [1, 4, 5], [2, 0], []][r].includes(c); f.circle(x + 18 + c * 36, y + 6 + r * 20, r === 3 ? 5 : 6, { fill: on ? C.ink : r === 3 ? C.white : C.zone2, stroke: r === 3 ? C.blue : undefined }); })),
      sequence: (x, y) => { [24, 108, 192].forEach(q => { B(x + q - 18, y - 2, 36, 12, C.ink, 4); f.line(x + q, y + 12, x + q, y + 72, { tone: 'gray' }); }); f.arrow([[x + 26, y + 26], [x + 106, y + 26]]); f.arrow([[x + 110, y + 42], [x + 190, y + 42]], { tone: 'blue', w: 2.2 }); f.arrow([[x + 190, y + 60], [x + 28, y + 60]], { dash: true }); },
      'power-tree': (x, y) => { [10, 36, 62].forEach((q, i) => { f.arrow([[x + 46, y + 36], [x + 92, y + 36], [x + 92, y + q], [x + 136, y + q]], { head: false, tone: i === 1 ? 'blue' : 'gray', w: i === 1 ? 2.2 : 1.4 }); B(x + 136, y + q - 9, 60, 18, i === 1 ? C.blue : C.line, 5); }); B(x + 14, y + 20, 32, 32, C.ink, 7); },
      'eye-diagram': (x, y) => { for (const [a, b] of [[8, 60], [60, 8], [8, 8], [60, 60], [13, 55], [55, 13]]) f.path(`M${x + 20},${y + a} C${x + 58},${y + a} ${x + 50},${y + b} ${x + 88},${y + b} H${x + 128} C${x + 166},${y + b} ${x + 158},${y + a} ${x + 196},${y + a}`, { stroke: C.rail, w: 1.3 }); f.poly([[x + 82, y + 34], [x + 94, y + 23], [x + 122, y + 23], [x + 134, y + 34], [x + 122, y + 45], [x + 94, y + 45]], { close: true, fill: C.blue }); },
      'tolerance-stack': (x, y) => { f.path(`M${x + 12},${y + 8} V${y + 64} H${x + 204} V${y + 8}`, { tone: 'ink', w: 3, cap: 'butt' }); [[16, 52], [70, 34], [106, 62]].forEach(([a, w], i) => B(x + a, y + 18, w, 42, i === 1 ? C.rail : C.line, 3)); B(x + 172, y + 18, 28, 42, C.blue, 2); },
      'cross-section': (x, y) => { f.rect(x + 10, y + 6, 196, 60, { r: 14, fill: f.hatch({ gap: 5 }), stroke: C.rail, sw: 1.4 }); f.rect(x + 20, y + 16, 176, 40, { r: 7, fill: C.white, stroke: C.rail }); B(x + 28, y + 20, 160, 6, C.ink, 2); B(x + 28, y + 30, 92, 21, C.blue, 3); B(x + 126, y + 45, 62, 6, C.rail, 2); },
      'bom-waterfall': (x, y) => [[0, 14], [14, 18], [32, 10], [0, 42, 2], [42, 26, 1], [0, 68, 2]].forEach(([b, h, k], i) => B(x + 6 + i * 35, y + 70 - b - h, 28, h, k === 1 ? C.blue : k ? C.ink : C.rail, 2)),
      'option-compare': (x, y) => { f.rect(x + 114, y - 2, 48, 76, { r: 8, fill: C.blue }); [8, 27, 46, 65].forEach(q => { B(x + 4, y + q - 3, 40, 6, C.ink); [60, 118, 172].forEach((c, i) => B(x + c + (i === 1 ? 4 : 0), y + q - 3, i === 1 ? 32 : 36, 6, i === 1 ? C.white : C.rail)); }); },
      'phase-gates': (x, y) => { f.path(`M${x},${y + 4} L${x + 216},${y + 28} V${y + 42} L${x},${y + 66} Z`, { fill: C.line }); [60, 116, 172].forEach((q, i) => f.poly([[x + q, y + 23], [x + q + 12, y + 35], [x + q, y + 47], [x + q - 12, y + 35]], { close: true, fill: i === 1 ? C.blue : C.white, stroke: i === 1 ? C.blue : C.ink })); },
      'break-even': (x, y) => { f.path(`M${x + 8},${y} V${y + 68} H${x + 208}`, { stroke: C.rail, w: 1.2 }); f.line(x + 8, y + 40, x + 204, y + 26, { tone: 'ink', w: 2.4 }); f.line(x + 8, y + 68, x + 204, y + 4, { tone: 'gray', w: 2.4 }); f.circle(x + 118.5, y + 32, 6.5, { fill: C.blue }); },
    };
    const Q = [['Which call is slow?', 'trace-waterfall'], ['What if both run at once?', 'race-interleave'], ['What does no test catch?', 'coverage-dots'], ['Who waits for whom?', 'sequence'],
      ['Which rail feeds this chip?', 'power-tree'], ['Can the receiver still read it?', 'eye-diagram'], ['Do the worst parts still fit?', 'tolerance-stack'], ['What sits under what?', 'cross-section'],
      ['What is the price made of?', 'bom-waterfall'], ['Which one do we take?', 'option-compare'], ['What can we still change?', 'phase-gates'], ['When does owning win?', 'break-even']];
    Q.forEach(([q, n], i) => {
      const x = 24 + (i % 4) * (W + G), y = 88 + Math.floor(i / 4) * (H + G);
      f.rect(x, y, W, H, { r: 18, fill: C.zone, box: 1 });
      TH[n](x + 20, y + 24);
      f.text(x + 20, y + 130, q, { size: 15, weight: 600 }); f.text(x + 20, y + 153, n, { size: 13, mono: true, fill: C.mut });
    });
    f.foot('It tells you which figure to draw, not how. Each name is a file in templates/diagrams. From the ${TH.name}-design figure library, December 2026.', { y: 686 });
  },
},
{
  name: 'path-gates', w: 1120, h: 624,
  aria: 'Five ways to reach a customers table cross four security gates; four are stopped by a closed gate, the admin panel in {accent} passes an open gate and arrives',
  tag: { en: 'Paths and gates · which one gets through', zh: '通路和关卡 · 哪一条没人拦' },
  cap: { en: 'Rows are ways in, columns are gates. A closed bar refuses, an open pair of posts looks and lets it pass, an empty crossing means the gate never sees that path. Follow each line to where it ends.', zh: '横着是进来的路，竖着是关卡。黑条是真拦下；两截短柱是看见了但放行；什么都没画，说明这道关卡根本看不到这条路。顺着线看它停在哪。' },
  draw(f) {
    f.title('Four ways in are stopped. The admin panel walks straight through.', 'every route to one table of customer records, against every gate that is installed');
    const GX = [316, 474, 632, 790], gw = 142, y0 = 172, rh = 76, PX = 884, bot = y0 + 5 * rh + 6;
    [['API gateway', 'checks the scope'], ['Policy engine', 'per-route rules'], ['Query alerts', 'watches bulk reads'], ['Database grants', 'sees the role only']].forEach(([a, b], i) => { f.rect(GX[i] - gw / 2, 88, gw, bot - 88, { r: 16, fill: C.zone }); f.text(GX[i], 118, a, { size: 15, weight: 600, anchor: 'middle' }); f.text(GX[i], 139, b, { size: 13, fill: C.mut, anchor: 'middle' }); });
    f.rect(PX, 88, 212, bot - 88, { r: 18, fill: C.ink });
    f.text(PX + 24, 119, 'Customers', { size: 17, weight: 600, fill: C.white }); f.text(PX + 24, 140, 'email, phone, address', { size: 13, fill: C.darkmut });
    // 每格:x 拦下 · o 放行 · + 前面已拦,它也会拦
    const R = [['Public API', 'GET /v1/customers', ['x', '+', '', ''], ['no scope', 'would refuse too'], 'stopped by the gateway'],
      ['Admin panel', 'support staff, browser', ['', 'o', '', ''], ['', 'audit mode, only logs'], 'read in full'],
      ['SQL console', 'psql on the bastion', ['', '', 'o', 'x'], ['', '', 'pages someone later', 'no grant'], 'stopped by the database'],
      ['Internal call', 'another service', ['', 'x', '', ''], ['', 'unknown caller'], 'stopped by policy'],
      ['Read replica', 'a reporting tool', ['', '', '', 'x'], ['', '', '', 'grants are copied'], 'stopped by the database']];
    R.forEach(([t, s, m, n, end], r) => {
      const y = y0 + r * rh + 30, at = m.indexOf('x'), foc = at < 0, x1 = foc ? PX - 4 : GX[at] - 7;
      f.text(24, y - 2, t, { size: 15, weight: 600, fill: foc ? C.blue : C.ink }); f.text(24, y + 18, s, { size: 13, fill: C.mut });
      if (foc) f.flow([[196, y], [x1, y]], { w: 2.6 });
      else { f.line(196, y, x1, y, { tone: 'ink', w: 2 }); f.line(GX[at] + 14, y, PX - 8, y, { tone: 'gray', w: 1.2, dash: '2 6' }); }
      m.forEach((k, i) => {
        if (k === 'x' || k === '+') f.rect(GX[i] - 7, y - 21, 14, 42, { r: 4, fill: k === 'x' ? C.ink : C.rail });
        if (k === 'o') { f.rect(GX[i] - 7, y - 25, 14, 18, { r: 4, fill: C.ink }); f.rect(GX[i] - 7, y + 7, 14, 18, { r: 4, fill: C.ink }); }
        if (n[i]) f.text(GX[i], y + 41, n[i], { size: 12.5, fill: C.ink, anchor: 'middle' });
      });
      if (foc) f.pill(PX + 20, y, end, { tone: 'blue', anchor: 'start', size: 14, weight: 600, h: 30, pad: 14 });
      else f.text(PX + 24, y + 5, end, { size: 13.5, fill: C.darkmut });
    });
    const ly = 594;
    f.rect(28, ly - 17, 9, 24, { r: 3, fill: C.ink }); f.text(48, ly, 'refuses', { size: 13, fill: C.mut });
    f.rect(128, ly - 18, 9, 10, { r: 3, fill: C.ink }); f.rect(128, ly - 2, 9, 10, { r: 3, fill: C.ink }); f.text(148, ly, 'looks, then lets it pass', { size: 13, fill: C.mut });
    f.text(316, ly, 'nothing drawn: this gate never sees the path', { size: 13, fill: C.mut });
    f.text(1096, ly, 'Turning audit mode into enforcement closes the last way in.', { size: 13.5, weight: 600, anchor: 'end' });
  },
},
{
  name: 'coverage-dots', w: 1120, h: 632,
  aria: 'Six kinds of failure against four release checks as a dot grid; four rows hang on a single dot, and the webhook row has none, tinted {accent}',
  tag: { en: 'Coverage dots · what nobody catches', zh: '覆盖点阵 · 哪种错没人查' },
  cap: { en: 'Look at the holes, not the dots. A row with one dot ships the day somebody removes that check. The bottom line reads the grid the other way: how many failures each check holds up alone.', zh: '看空的地方，不看点。只有一个点的行，谁把那道检查删了它就会漏出去。最下面一行反过来数：每道检查独自撑着几种错。' },
  draw(f) {
    f.title('Nobody catches the webhook change. That is the next check to write.', 'one web service, the four checks a release passes on its way out');
    // 1 拦下 · p 只打印 · n 故意不查
    const COL = ['unit tests', 'the contract diff', 'the migration test', 'the canary'];
    const R = [['A pure function returns the wrong total', '1000'], ['A response field is renamed', '0101'], ['A migration locks a big table', '0010'], ['One page now runs a query per row', 'p001'], ['A flag defaults to on, in production only', 'n001'], ['A payment webhook changes its signature', '0n0n']];
    const CX = [452, 582, 712, 842], y0 = 164, rh = 58, X2 = 926;
    f.text((CX[0] + CX[1]) / 2, 104, 'before merge', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(CX[2], 104, 'before deploy', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(CX[3], 104, 'in production', { size: 13, fill: C.mut, anchor: 'middle' });
    [[CX[0] - 52, CX[1] + 52], [CX[2] - 52, CX[2] + 52], [CX[3] - 52, CX[3] + 52]].forEach(([a, b]) => f.line(a, 114, b, 114, { tone: 'gray', w: 2, cap: 'round' }));
    ['Unit tests', 'Contract diff', 'Migration test', 'Canary, 5%'].forEach((t, i) => f.text(CX[i], 142, t, { size: 15, weight: 600, anchor: 'middle' }));
    f.text(X2 + 14, 142, 'Caught by', { size: 15, weight: 600 });
    const alone = [0, 0, 0, 0];
    R.forEach(([t, v], r) => {
      const y = y0 + r * rh, my = y + rh / 2, hit = [...v].flatMap((c, i) => c === '1' ? [i] : []), none = !hit.length;
      if (hit.length === 1) alone[hit[0]]++;
      if (none) f.rect(24, y + 2, 1072, rh - 4, { r: 14, fill: C.tint }); else f.line(24, y + rh, 1096, y + rh, { tone: 'line', w: 0.8 });
      f.text(40, my + 5, t, { size: 15, weight: none ? 600 : 400 });
      [...v].forEach((c, i) => { if (c === '1') f.circle(CX[i], my, 10, { fill: C.ink }); if (c === 'p') f.circle(CX[i], my, 9, { fill: C.white, stroke: C.rail, sw: 2.4 }); if (c === 'n') f.mark(CX[i], my, 'no', { tone: C.mut }); });
      f.text(X2 + 14, my + 10, hit.length, { size: 28, weight: 600, fill: none ? C.blue : C.ink });
      f.text(X2 + 44, my + 5, none ? 'nobody' : hit.length === 1 ? 'only ' + COL[hit[0]].replace('the ', '') : 'two checks', { size: 13.5, weight: none ? 600 : 400, fill: none ? C.ink : C.mut });
    });
    const y1 = y0 + 6 * rh + 40;
    f.text(40, y1 + 1, 'Failures that ship if you drop this check', { size: 14, weight: 600 });
    alone.forEach((a, i) => f.text(CX[i], y1 + 4, a, { size: 22, weight: 600, anchor: 'middle', fill: a ? C.ink : C.mut }));
    f.line(24, y1 + 26, 1096, y1 + 26);
    f.circle(34, 602, 7, { fill: C.ink }); f.text(50, 606.5, 'stops the release', { size: 13, fill: C.mut });
    f.circle(200, 602, 6, { stroke: C.rail, sw: 2.2 }); f.text(216, 606.5, 'prints a warning, passes', { size: 13, fill: C.mut });
    f.mark(406, 602, 'no', { tone: C.mut }); f.text(420, 606.5, 'left out on purpose', { size: 13, fill: C.mut });
    f.text(1096, 606.5, 'A cross is a decision. An empty cell is a gap.', { size: 13.5, weight: 600, anchor: 'end' });
  },
},
{
  name: 'where-when-grid', w: 1120, h: 612,
  aria: 'Four places a vulnerability can live against build time and the weeks after; the printed zero covers only two rows, and the first failure, in {accent}, sits in a row the scan never read',
  tag: { en: 'Where and when · why a reading goes stale', zh: '在哪、什么时候 · 读数怎么过期的' },
  cap: { en: 'Rows are places, columns are moments. The black stamp covers exactly the rows it was computed from. Each number sits in the cell where the reading stopped being true, and number one was there from the start.', zh: '横着是地方，竖着是时刻。黑色那块罩住的，正好是这个读数用到的两行。每个编号钉在读数失效的那一格，一号从一开始就在。' },
  draw(f) {
    f.title('The report said zero, and it was wrong the minute it was printed', 'one container image, from the build that scanned it to the weeks that follow');
    const X1 = 232, X2 = 548, X3 = 880, R = [160, 238, 346, 424], rh = 78;
    f.rect(X3, 84, 216, 442, { r: 18, fill: C.zone });
    [['At build', 'the scan runs once', X1 + 14], ['The weeks after', 'nobody has to touch anything', X2 + 14], ['Scan again today', 'reads what is running', X3 + 22]].forEach(([a, b, x]) => { f.text(x, 112, a, { size: 16, weight: 600 }); f.text(x, 133, b, { size: 13, fill: C.mut }); });
    [['Advisory list', 'what counts as vulnerable'], ['Lockfile', 'what the repo asks for'], ['Container image', 'base system and app'], ['Running pods', 'what serves traffic']].forEach(([a, b], i) => { if (i % 2) f.line(24, R[i], X3 - 14, R[i], { tone: 'line', w: 0.8 }); f.text(24, R[i] + 36, a, { size: 15, weight: 600 }); f.text(24, R[i] + 57, b, { size: 13, fill: C.mut }); });
    f.line(24, R[0] - 8, X3 - 14, R[0] - 8); f.line(24, 502, X3 - 14, 502);
    f.text(24, 338, 'the scan stops here', { size: 13, fill: C.mut }); f.line(156, 333.5, X3 - 14, 333.5, { tone: 'ink', w: 1.6 });
    // 读数
    f.rect(X1, R[0] + 2, 300, 152, { r: 16, fill: C.ink });
    f.text(X1 + 26, R[0] + 104, '0', { size: 96, weight: 600, fill: C.white }); f.text(X1 + 108, R[0] + 72, 'known', { size: 17, weight: 600, fill: C.white }); f.text(X1 + 108, R[0] + 94, 'vulnerabilities', { size: 17, weight: 600, fill: C.white }); f.text(X1 + 26, R[0] + 134, 'computed from these two rows', { size: 13, fill: C.darkmut });
    const ev = (x, y, n, a, b, foc) => { f.badge(x + 12, y - 5, n, { tone: foc ? 'blue' : 'ink', r: 12 }); f.text(x + 34, y, a, { size: 14.5, weight: 600 }); if (b) f.text(x + 34, y + 20, b, { size: 13, fill: C.mut }); };
    f.rect(X1, R[2] + 5, 300, 66, { r: 14, fill: C.tint });
    ev(X1 + 14, R[2] + 33, 1, 'Old libssl in the base layer', 'present all along, never read', 1);
    f.text(X1 + 14, R[3] + 45, 'copied to every pod', { size: 14, fill: C.mut });
    ev(X2 + 14, R[0] + 34, 2, 'A new advisory names your version', 'nothing on your side changed');
    ev(X2 + 14, R[1] + 34, 3, 'Lockfile bumped, image not rebuilt', 'the repo now describes another image');
    f.text(X2 + 14, R[2] + 45, 'an image never changes', { size: 14, fill: C.mut });
    ev(X2 + 14, R[3] + 31, 4, 'A package installed in a live pod'); ev(X2 + 14, R[3] + 61, 5, 'Half the pods run the old image');
    [['yes', 'today’s list', 'finds 2'], ['dash', 'skipped', 'it is not what runs'], ['yes', 'the running digests', 'finds 1 and 5'], ['no', 'inside the pod', 'still misses 4']].forEach(([m, a, b], i) => { f.mark(X3 + 28, R[i] + 31, m); f.text(X3 + 48, R[i] + 36, a, { size: 14.5, weight: 600 }); f.text(X3 + 48, R[i] + 57, b, { size: 13, fill: C.mut }); });
    f.foot(['A reading is as fresh as the rows it was computed from, at the moment it was computed. Draw those rows under it.', 'Number 2 is the unfair one: you did nothing, and yesterday’s zero is no longer true.']);
  },
},
{
  name: 'segment-align', w: 1120, h: 606,
  aria: 'A file path cut into aligned cells with a wildcard rule under it: in gitignore the {accent} star covers one folder and misses, in Python fnmatch it covers three and matches',
  tag: { en: 'Segment alignment · what the star swallows', zh: '路径分段对照 · 星号吞了几段' },
  cap: { en: 'Every folder keeps its column in every row, so you compare columns, not strings. The width of the {accent} cell is how much the star took. Below, a cut shows which half of a rule survives when a tool starts one folder deeper.', zh: '同一段路径在每一行都占同一列，对列就行，不用对字符串。{强调}格有多宽，星号就吞了多少。下面那一刀说明：工具从更深的目录启动时，规则还剩哪半截有效。' },
  draw(f) {
    f.title('In one tool the star stops at a slash. In the other it takes three folders.', 'the same rule, the same file, two readers');
    const X0 = 212, H = 42, gap = 28, W = [98, 78, 98, 78, 118], X = []; W.reduce((a, w) => (X.push(a), a + w + gap), X0);
    const span = (a, b) => X[b] + W[b] - X[a], slash = (x, y) => f.text(x - gap / 2, y + 27, '/', { size: 17, mono: true, fill: C.mut, anchor: 'middle' });
    f.rect(24, 84, 1072, 262, { r: 22, fill: C.zone });
    f.text(52, 124, 'logs/*/app.gz', { size: 22, weight: 600, mono: true }); f.text(248, 123, 'the rule', { size: 14, fill: C.mut });
    const V = 844, verdict = (y, ok, a, b) => { f.mark(V + 8, y + 15, ok ? 'yes' : 'no', { tone: C.ink }); f.text(V + 28, y + 20, a, { size: 17, weight: 600 }); f.text(V + 28, y + 40, b, { size: 13, fill: C.mut }); };
    const lab = (y, a, b, mono) => { f.text(52, y + (b ? 18 : 27), a, { size: 15, weight: 600, mono }); if (b) f.text(52, y + 37, b, { size: mono ? 15 : 13, fill: mono ? C.ink : C.mut, weight: mono ? 600 : 400, mono }); };
    let y = 148; lab(y, 'The file'); ['logs', 'eu', '2026', '09', 'app.gz'].forEach((t, i) => { cell(f, X[i], y, W[i], H, t); if (i) slash(X[i], y); });
    y = 212; lab(y, 'gitignore', 'stops at a slash'); cell(f, X[0], y, W[0], H, 'logs', 'quiet'); cell(f, X[1], y, W[1], H, '*', 'blue', { size: 20 }); cell(f, X[2], y, W[2], H, 'app.gz', 'ink'); cell(f, X[3], y, W[3], H, '', 'ghost'); cell(f, X[4], y, W[4], H, '', 'ghost'); verdict(y, 0, 'No match', 'app.gz lands on 2026');
    y = 276; lab(y, 'Python fnmatch', 'crosses slashes'); cell(f, X[0], y, W[0], H, 'logs', 'quiet'); cell(f, X[1], y, span(1, 3), H, '*  took  eu/2026/09', 'blue'); cell(f, X[4], y, W[4], H, 'app.gz', 'quiet'); verdict(y, 1, 'Match', 'slashes and all');
    // 换根目录
    f.text(24, 386, 'Point a sync tool one folder deeper, and half of its rule names nothing', { size: 17, weight: 600 });
    const U = [118, 104, 104, 112], Z = []; U.reduce((a, w, i) => (Z.push(a), a + w + (i === 1 ? 52 : gap)), X0); const cut = Z[1] + U[1] + 26;
    const faded = (x, yy, w, t) => { f.rect(x, yy, w, H, { r: 10, fill: C.zone }); f.text(x + w / 2, yy + 26, t, { size: 15, mono: true, fill: C.mut, anchor: 'middle' }); };
    y = 414; lab(y, 'The file'); faded(Z[0], y, U[0], 'services'); slash(Z[1], y); faded(Z[1], y, U[1], 'billing'); cell(f, Z[2], y, U[2], H, 'secrets'); slash(Z[3], y); cell(f, Z[3], y, U[3], H, 'key.pem');
    y = 474; lab(y, '**/billing/', 'secrets/**', true); faded(Z[0], y, U[0], '**'); cell(f, Z[1], y, U[1], H, 'billing', 'ink'); cell(f, Z[2], y, U[2], H, 'secrets', 'quiet'); cell(f, Z[3], y, U[3], H, '**', 'quiet'); verdict(y, 0, 'No match', 'the key gets uploaded');
    y = 534; lab(y, '**/secrets/**', undefined, true); faded(Z[0], y, Z[1] + U[1] - Z[0], '** takes zero folders'); cell(f, Z[2], y, U[2], H, 'secrets', 'quiet'); cell(f, Z[3], y, U[3], H, '**', 'quiet'); verdict(y, 1, 'Match', 'the key stays home');
    f.line(cut, 408, cut, 582, { tone: 'ink', w: 3, cap: 'round' });
    f.text(V, 432, 'The black line is the new root.', { size: 14 }); f.text(V, 452, 'Left of it no longer exists.', { size: 14 });
  },
},
{
  name: 'verdict-tree', w: 1120, h: 590,
  aria: 'A directory tree with one verdict column for git and one for docker build; the two rows where they disagree are tinted, and a terminal shows the leaked env file',
  tag: { en: 'Verdict tree · same rules, two readers', zh: '判定树 · 同一份规则，两种读法' },
  cap: { en: 'The tree is on the left, one column per tool, one verdict per line. Agreement stays grey, so the disagreement reads as a coloured row and not as a sentence. The terminal shows what it costs.', zh: '左边是目录树，一个工具一列，一行一个判定。两边一致的都是灰的，不一致的就是有颜色的那两行。右边终端里是后果。' },
  draw(f) {
    f.title('Two tools read the same two lines, and a secret ends up in the image', '.gitignore and .dockerignore both say  node_modules  and  .env;  the Dockerfile says  COPY . .');
    const x0 = 24, x1 = 700, CG = 476, CD = 614, y0 = 142, rh = 45;
    f.text(CG, 112, 'git', { size: 16, weight: 600, anchor: 'middle' }); f.text(CD, 112, 'docker build', { size: 16, weight: 600, anchor: 'middle' });
    f.line(x0, y0 - 8, x1, y0 - 8);
    const R = [['shop/', 0, '', ''], ['node_modules/', 1, 'skipped', 'skipped'], ['.env', 1, 'skipped', 'skipped'], ['app/', 1, 'kept', 'sent'], ['src/index.js', 2, 'kept', 'sent'], ['.env', 2, 'skipped', 'sent', 1], ['node_modules/', 2, 'skipped', 'sent', 1], ['Dockerfile', 1, 'kept', 'sent']];
    const cy = i => y0 + i * rh + rh / 2;
    f.rect(x0, y0 + 5 * rh, x1 - x0, rh * 2, { r: 14, fill: C.tint });
    [[1, 0, [1, 2, 3, 7]], [2, 3, [4, 5, 6]]].forEach(([d, p, kids]) => { const lx = x0 + 30 + (d - 1) * 38; f.path(`M${lx},${cy(p) + 13} V${cy(kids.at(-1))} ` + kids.map(k => `M${lx},${cy(k)} h16`).join(' '), { stroke: C.rail, w: 1.3 }); });
    R.forEach(([t, d, g, k, foc], i) => {
      f.text(x0 + 16 + d * 38, cy(i) + 5.5, t, { size: 16, mono: true, weight: foc ? 600 : 400 });
      if (g) f.text(CG, cy(i) + 5, g, { size: 15, anchor: 'middle', fill: g === 'skipped' ? C.ink : C.mut, weight: foc ? 600 : 400 });
      if (k) f.text(CD, cy(i) + 5, k, { size: 15, anchor: 'middle', fill: foc ? C.blue : k === 'skipped' ? C.ink : C.mut, weight: foc ? 600 : 400 });
    });
    f.terminal(736, 92, 360, 194, 'in the finished image', [{ t: '$ ls -A app', tone: 'hi' }, '.env  node_modules  src', '', { t: '$ cat app/.env', tone: 'hi' }, { t: 'DB_PASSWORD=••••••••••', tone: 'blue' }], { size: 14, lh: 25 });
    f.text(736, 330, 'Why they disagree', { size: 17, weight: 600 });
    f.para(736, 356, 356, 'To git, a name without a slash matches at any depth. To docker, every line starts at the top folder, so only the first level is covered.', { size: 14, fill: C.mut, lh: 21 });
    f.text(736, 452, 'The fix is two stars', { size: 17, weight: 600 });
    f.rect(736, 468, 360, 50, { r: 14, fill: C.zone, box: 1 }); f.text(756, 499, '**/node_modules', { size: 15, mono: true, weight: 600 }); f.text(956, 499, '**/.env', { size: 15, mono: true, weight: 600 });
    f.foot('Five of the seven paths get the same verdict from both tools. That is why the other two go unnoticed in review.', { y: 560 });
  },
},
{
  name: 'count-flow', w: 1120, h: 578,
  aria: 'Thirty-one findings from outside testers flow into nineteen fixed and twelve deferred; the deferred flow in {accent} splits into nine real and three gone, and two new ones appear with no band',
  tag: { en: 'Count flow · where 31 findings went', zh: '条数流向 · 31 条问题去了哪' },
  cap: { en: 'Height is count, ten pixels per finding, and every split adds up. The two at the bottom have no band because they were never on the list. That missing band is the point.', zh: '高度就是条数，每条十个像素，每次分流都加得起来。最下面两条没有带子连着，因为它们本来就不在清单上，这一点正是要说的。' },
  draw(f) {
    f.title('We checked the deferred pile again: three were gone, two were new', 'one beta round, bar height is the number of findings');
    const k = 10, BW = 22, X = [330, 630, 858];
    const band = (xa, ya, xb, yb, n, fill) => { const m = (xa + xb) / 2, h = n * k; f.path(`M${xa},${ya} C${m},${ya} ${m},${yb} ${xb},${yb} V${yb + h} C${m},${yb + h} ${m},${ya + h} ${xa},${ya + h} Z`, { fill }); };
    const bar = (x, y, n, fill) => f.rect(x, y, BW, n * k - (n > 1 ? 2 : 0), { r: 3, fill });
    // 自测那一格不是条数,所以是卡片不是柱
    f.rect(24, 124, 240, 308, { r: 20, fill: C.zone });
    f.text(48, 164, 'Our own test suite', { size: 15, weight: 600 }); f.text(44, 262, '940', { size: 84, weight: 600, spacing: '-0.03em' });
    f.text(48, 294, 'tests, all passing', { size: 15, fill: C.mut }); f.para(48, 372, 196, 'It caught none of what outside testers found next.', { size: 15, lh: 22 });
    f.arrow([[276, 278], [320, 278]], { tone: 'gray' });
    const y0 = 124;
    band(X[0] + BW, y0, X[1], y0, 3, C.zone2); band(X[0] + BW, y0 + 30, X[1], y0 + 30, 16, C.zone); band(X[0] + BW, y0 + 190, X[1], 348, 12, C.tint);
    band(X[1] + BW, 348, X[2], 316, 9, C.tint); band(X[1] + BW, 438, X[2], 438, 3, C.tint);
    bar(X[0], y0, 3, C.ink); bar(X[0], y0 + 30, 16, C.rail); bar(X[0], y0 + 190, 12, C.blue);
    bar(X[1], y0, 3, C.ink); bar(X[1], y0 + 30, 16, C.rail); bar(X[1], 348, 12, C.blue);
    bar(X[2], 316, 9, C.blue); bar(X[2], 438, 3, C.blue); bar(X[2], 508, 2, C.blue);
    f.text(X[0], 110, '31 findings from outside', { size: 15, weight: 600 });
    f.text(X[0] + 40, y0 + 20, '3 blockers', { size: 14, weight: 600 }); f.text(X[0] + 40, y0 + 116, '16 normal', { size: 14 }); f.text(X[0] + 40, y0 + 256, '12 put off', { size: 14, weight: 600 });
    const big = (x, y, n, a, b, foc) => { f.text(x, y, n, { size: 40, weight: 600, fill: foc ? C.blue : C.ink }); const nx = x + tw(n, 40, 600) + 12; f.text(nx, y - 14, a, { size: 15, weight: 600 }); if (b) f.text(nx, y + 6, b, { size: 13, fill: C.mut }); };
    big(X[1] + 42, 232, '19', 'fixed before release', '3 blockers and 16 normal');
    f.text(X[1] + 42, 386, 'reproduced one by one', { size: 14 });
    big(X[2] + 40, 374, '9', 'still happen', 'fixed in 3.2.1'); big(X[2] + 40, 466, '3', 'already gone', 'an earlier fix took them'); big(X[2] + 40, 532, '+2', 'never on the list', 'hit while re-checking', 1);
    f.text(X[2] - 16, 516, 'no band leads here:', { size: 13, fill: C.mut, anchor: 'end' }); f.text(X[2] - 16, 534, 'they were not in the 31', { size: 13, fill: C.mut, anchor: 'end' });
    f.text(X[0], 476, '31 = 19 + 12', { size: 14, fill: C.mut }); f.text(X[1], 496, '12 = 9 + 3', { size: 14, fill: C.mut });
  },
},
{
  name: 'leaf-groups', w: 1120, h: 648,
  aria: 'Ten ways an authorization check can fail to answer, grouped by what broke, each with its reason, its outcome as a pill and its price; the health check leaf is {accent}',
  tag: { en: 'Leaf groups · one failure, ten answers', zh: '分组的叶子 · 一种故障，十种处理' },
  cap: { en: 'Grouped by what broke, because that is what you know at the moment it breaks. The pill is the outcome and the grey line is who pays for it. Compare the first and the last leaf of the top row: same fault, opposite answer.', zh: '按哪里坏了来分组，因为出事那一刻你只知道这个。药丸写怎么处理，灰字写代价谁来付。对比第一排头尾两张：同一个故障，处理正好相反。' },
  draw(f) {
    f.title('No answer from the permission check: refuse the write, pass the health check', 'ten cases, grouped by what broke');
    const P = { deny: ['ink', 'refuse'], allow: ['line', 'let through'], hold: ['zone2', 'reject the change'] };
    const leaf = (x, y, w, h, t, why, k, cost, foc) => {
      f.card(x, y, w, h, { focus: foc, r: 14 });
      f.text(x + 18, y + 29, t, { size: 15, weight: 600 }); f.text(x + 18, y + 49, why, { size: 13, fill: C.mut });
      f.pill(x + 16, y + 74, P[k][1], { tone: foc ? 'blue' : P[k][0], anchor: 'start', weight: 600, size: 13 });
      f.text(x + 18, y + h - 13, cost, { size: 13 });
    };
    f.rect(24, 88, 1072, 184, { r: 22, fill: C.zone });
    f.text(46, 118, 'The policy engine did not answer', { size: 16, weight: 600 }); f.text(1074, 118, 'timeout or crash', { size: 13, fill: C.mut, anchor: 'end' });
    [['A write', 'a wrong yes changes data', 'deny', 'writes fail until it is back'], ['A read, answer cached', 'less than a minute old', 'allow', 'a revoke takes 60 s to bite'], ['A read, nothing cached', 'nothing to fall back on', 'deny', 'reads fail until it is back'], ['A health check', 'no user data behind it', 'allow', 'refusing would drain the fleet', 1]].forEach((l, i) => leaf(40 + i * 261, 134, 249, 122, l[0], l[1], l[2], l[3], l[4]));
    const Z = [['Rules will not load', 'syntax, missing file', [['New rules, on reload', 'the old ones still work', 'hold', 'the new rule is not live'], ['No rules at start-up', 'nothing to keep serving', 'deny', 'up, but every call is a 403']]],
      ['Token cannot be checked', 'key server down', [['Signed by a cached key', 'that key is still trusted', 'allow', 'keys under an hour old work'], ['Signed by an unknown key', 'nothing to check it against', 'deny', 'those users sign in again']]],
      ['No rule for this route', 'nobody wrote one', [['An unknown public path', 'no rule means no owner', 'deny', 'a new route needs a rule first'], ['A change adds a bare route', 'caught before it ships', 'hold', 'the merge waits for a rule']]]];
    Z.forEach(([t, s, L], i) => { const w = 346.6, x = 24 + i * (w + 16); f.rect(x, 288, w, 316, { r: 22, fill: C.zone }); f.text(x + 22, 318, t, { size: 16, weight: 600 }); L.forEach((l, j) => leaf(x + 16, 334 + j * 132, w - 32, 122, ...l)); f.text(x + w - 22, 318, s, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.foot('“Reject the change” is not a softer refusal: it turns away a merge or a reload, never a user.', { y: 630 });
  },
},
{
  name: 'text-steps', w: 1120, h: 566,
  aria: 'One shell line processed step by step, each command keeping its column; changed cells turn black, and the last command, in {accent}, turns out to run in the web folder with tag dev',
  tag: { en: 'Text in steps · what a line turns into', zh: '一行文字的工序 · 最后跑的是什么' },
  cap: { en: 'Each command stays in its column, so reading down shows what one step did to it. Black means changed in this step. The right side holds what is not in the text: the folder and the variable. The last row swaps the input to prove which cells depend on it.', zh: '每条命令始终待在自己那一列，往下看就是它被每一步改成了什么。黑的是这一步改动的。右边记的是文字里看不到的东西：当前目录和变量。最后一行换个输入，看哪几格跟着变。' },
  draw(f) {
    f.title('It publishes from web, as dev. Nothing in the line says so.', 'one line from a build script, read the way the shell reads it');
    const X = [204, 326, 540, 746], W = [92, 184, 176, 216], H = 42, y0 = 118, rh = 70, SEP = ['&&', ';', ';'], RX = 992;
    f.text(X[0], 100, 'the line', { size: 13, fill: C.mut }); f.text(RX, 100, 'carried along', { size: 13, fill: C.mut });
    const raw = ['cd web', 'TAG=${CI_TAG:-dev}', '(cd docs && make)', 'npm publish --tag $TAG'];
    const st3 = ['cd web', 'TAG=dev', raw[2], 'npm publish --tag dev'];
    const R = [
      ['As written', '', raw, [], '/ci', ''],
      ['Follow each cd', 'brackets undo theirs', raw, [0, 2], '/ci/web', ''],
      ['Set the variable', 'CI_TAG is empty', [raw[0], 'TAG=dev', raw[2], raw[3]], [1], '/ci/web', 'TAG=dev'],
      ['Fill it in', '', st3, [3], '/ci/web', 'TAG=dev'],
      ['What runs, where', '', st3, [], '/ci/web', 'TAG=dev', ['/ci', '/ci/web', '/ci/web/docs', 'in /ci/web, not in docs']],
      ['With CI_TAG=next', 'same line', ['cd web', 'TAG=next', raw[2], 'npm publish --tag next'], [1, 3], '/ci/web', 'TAG=next'],
    ];
    R.forEach(([t, s, c, chg, cwd, v, where], r) => {
      const y = y0 + r * rh + (r === 5 ? 26 : 0);
      if (r === 5) f.line(24, y - 20, 1096, y - 20);
      f.text(24, y + (s ? 19 : 27), t, { size: 15, weight: 600 }); if (s) f.text(24, y + 38, s, { size: 13, fill: C.mut });
      c.forEach((x, i) => { const k = where ? (i === 3 ? 'blue' : 'plain') : chg.includes(i) ? 'ink' : 'plain'; cell(f, X[i], y, W[i], H, x, k, { size: 14 }); if (i) f.text((X[i - 1] + W[i - 1] + X[i]) / 2, y + 26, SEP[i - 1], { size: 14, mono: true, fill: C.mut, anchor: 'middle' }); if (where) f.text(X[i] + W[i] / 2, y + 60, where[i], { size: 13, mono: i < 3, anchor: 'middle', weight: i === 3 ? 600 : 400, fill: i === 3 ? C.blue : C.mut }); });
      f.text(RX, y + (v ? 18 : 27), cwd, { size: 14, mono: true, weight: r === 1 ? 600 : 400, fill: r === 1 ? C.ink : C.mut }); if (v) f.text(RX, y + 38, v, { size: 14, mono: true, weight: r === 2 || r === 5 ? 600 : 400, fill: r === 2 || r === 5 ? C.ink : C.mut });
    });
  },
},
{
  name: 'pipeline-exits', w: 1120, h: 640,
  aria: 'Six release steps on a vertical rail, each with the condition that sends a change into a black stop lane and the incident that created the step; the seventh incident, in {accent}, has no step yet',
  tag: { en: 'Steps, exits, incidents · why each step exists', zh: '步骤、出口、事故 · 每一步为什么在这儿' },
  cap: { en: 'Read across: what the step does, what makes it stop, and which incident paid for it. A step with no incident beside it could go. An incident with no step beside it is still open, and that one is {accent}.', zh: '横着读：这一步干什么，什么情况会拦下，当初是哪次事故逼出来的。旁边没有事故的步骤可以考虑删；旁边没有步骤的事故还没解决，就是{强调}的那条。' },
  draw(f) {
    f.title('Six steps, each paid for by an incident. The seventh is still open.', 'how one merged change reaches production');
    const y0 = 122, rh = 66, RX = 46, EX = 330, LX = 618, LW = 58, IX = 712, yy = i => y0 + i * rh + rh / 2;
    f.text(74, 104, 'step', { size: 13, fill: C.mut }); f.text(EX, 104, 'stops when', { size: 13, fill: C.mut }); f.text(IX, 104, 'because, once', { size: 13, fill: C.mut });
    const S = [['Pin the artifact', 'tag becomes a digest', 'the tag moved since the build', 'A tag was pushed again after testing', 'what shipped was never what was tested'],
      ['Check the config', 'against the schema', 'a key is unknown or missing', 'A misspelt key was silently ignored', 'rate limits were off for three days'],
      ['Fill in defaults', 'memory, CPU limits', null, 'A service without a limit took its node down', 'everything else on that node went with it'],
      ['Check the migration', 'can the old version read it?', 'a column in use is dropped', 'A renamed column broke the old pods', 'nine minutes of errors, mid-rollout'],
      ['Canary, 5%', 'ten minutes of real traffic', 'errors rise by one point', 'A cache bug showed only on real traffic', 'staging never sends that header'],
      ['Roll out in waves', '25% at a time', 'two nodes in a wave fail', 'One bad zone took the region down', 'the change had reached every zone at once']];
    f.line(RX, yy(0), RX, yy(5) + 46, { tone: 'ink', w: 3 });
    f.rect(LX, y0 - 4, LW, rh * 6 + 42, { r: 16, fill: C.ink });
    f.raw(`<text transform="translate(${LX + LW / 2 + 6},${yy(2.5) + 10}) rotate(-90)" font-size="17" font-weight="600" fill="${C.white}" text-anchor="middle">Stopped, with the reason printed</text>`);
    S.forEach(([a, b, c, d, e], i) => {
      const y = yy(i); if (i) f.line(74, y0 + i * rh, LX - 14, y0 + i * rh, { tone: 'line', w: 0.8 }); if (i) f.line(IX, y0 + i * rh, 1096, y0 + i * rh, { tone: 'line', w: 0.8 });
      f.badge(RX, y, i + 1, { tone: 'ink', r: 13 });
      f.text(74, y - 3, a, { size: 15, weight: 600 }); f.text(74, y + 17, b, { size: 13, fill: C.mut });
      if (c) { f.text(EX, y + 5, c, { size: 14 }); f.arrow([[EX + tw(c, 14) + 12, y], [LX - 2, y]], { tone: 'ink' }); } else f.text(EX, y + 5, 'never: it only fills in, it cannot stop', { size: 14, fill: C.mut });
      f.text(IX, y - 3, d, { size: 15, weight: 600 }); f.text(IX, y + 17, e, { size: 13, fill: C.mut });
    });
    f.arrow([[RX, yy(5) + 30], [RX, yy(5) + 56]], { tone: 'ink', w: 3 }); f.text(74, yy(5) + 60, 'Live', { size: 17, weight: 600 });
    const y7 = 566; f.rect(24, y7, 1072, 58, { r: 16, fill: C.tint });
    f.raw(`<circle cx="${RX}" cy="${y7 + 29}" r="13" fill="none" stroke="${C.blue}" stroke-width="1.6" stroke-dasharray="4 4"/>`); f.text(RX, y7 + 33.5, '7', { size: 12.5, weight: 600, anchor: 'middle' });
    f.text(74, y7 + 34, 'No step yet', { size: 15, weight: 600, fill: C.blue }); f.text(EX, y7 + 34, 'a flag flip never goes through a release', { size: 14 });
    f.text(IX, y7 + 26, 'A feature flag was switched on live', { size: 15, weight: 600 }); f.text(IX, y7 + 46, 'none of the six steps could have seen it', { size: 13 });
  },
},
{
  name: 'dim-spotlight', w: 1120, h: 640,
  aria: 'A search pipeline drawn once and dimmed except for the full-text matcher, whose three inner steps are {accent}; three thumbnails below show the same map lit in a different place on each page',
  tag: { en: 'One map, one part lit · for a series of pages', zh: '同一张底图 · 每页只亮一块' },
  cap: { en: 'When several pages explain parts of one system, keep the map identical and dim everything except today’s part. The reader learns the layout once. Here the three thumbnails are drawn by the same code as the big one.', zh: '几页讲同一个系统的不同部分时，底图一个像素都别动，只把今天不讲的地方调淡。读者认一次路就够了。下面三张小图和上面的大图，是同一段代码画出来的。' },
  draw(f) {
    f.title('Learn the map once, then only follow the light', 'how a search query is served, page 2 of 3: inside the full-text matcher');
    const CY = 284, M = [['Exact title', 'the whole string', 'Top hit'], ['Prefix', 'the first letters', 'Suggestions'], ['Full text', 'every word, ranked', 'Result list'], ['Did you mean', 'near misses', 'Correction']], Y = [100, 170, 240, 410];
    // 底图。lit 不给就是大图;给了就是缩略图:不写字,只把 lit 那一组画深
    const base = lit => {
      const words = !lit, P = (k, c) => words ? c : k !== lit ? C.line : k === 'full' ? C.blue : C.ink;
      const T = (x, y, s, o) => words && f.text(x, y, s, o);
      f.arrow([[200, CY], [230, CY]], { head: words }); f.rect(24, CY - 38, 176, 76, { r: 14, fill: P('box', C.ink) }); T(44, CY - 6, 'Search box', { size: 16, weight: 600, fill: C.white }); T(44, CY + 17, '“ Café Menus ”', { size: 14, mono: true, fill: C.darktext });
      f.rect(232, CY - 38, 176, 76, { r: 14, fill: P('norm', C.white), shadow: words, stroke: words && C.line }); T(252, CY - 6, 'Normalise', { size: 16, weight: 600 }); T(252, CY + 17, 'cafe menus', { size: 14, mono: true, fill: C.mut });
      M.forEach(([a, b, c], i) => {
        const big = i === 2, h = big ? 154 : 58, my = big ? CY : Y[i] + 29;
        f.arrow([[408, CY], [438, CY], [438, my], [466, my]], { head: words }); f.arrow([[868, my], [910, my]], { head: words });
        f.rect(468, Y[i], 400, h, { r: 14, fill: P(big ? 'full' : i, C.white), shadow: words, stroke: words && C.line }); T(490, Y[i] + 35, a, { size: 16, weight: 600 }); T(846, Y[i] + 35, b, { size: 13.5, fill: C.mut, anchor: 'end' });
        f.rect(912, my - 29, 184, 58, { r: 14, fill: P('out', C.zone) }); T(934, my + 6, c, { size: 15, weight: 600 });
      });
      if (words || lit === 'full') [['Split', 'cafe · menus'], ['Stem', 'menus → menu'], ['Rank', 'by relevance']].forEach(([a, b], j) => { const x = 486 + j * 124; f.rect(x, 304, 116, 72, { r: 12, fill: words ? C.blue : C.white }); T(x + 16, 334, a, { size: 16, weight: 600, fill: C.white }); T(x + 16, 356, b, { size: 12.5, fill: C.white }); });
    };
    const dim = (hx, hy, hw, hh) => f.raw(`<path fill-rule="evenodd" fill="${C.white}" opacity="0.78" d="M0,84 H1120 V484 H0 Z M${hx + 18},${hy} h${hw - 36} a18,18 0 0 1 18,18 v${hh - 36} a18,18 0 0 1 -18,18 h${-(hw - 36)} a18,18 0 0 1 -18,-18 v${-(hh - 36)} a18,18 0 0 1 18,-18 Z"/>`);
    base(); dim(460, 232, 412, 170);
    f.line(24, 500, 1096, 500);
    // 三页的缩略图
    const TH = [['1', 'What the box really sends', 'norm'], ['2', 'Inside the full-text matcher', 'full'], ['3', 'Who reads which answer', 'out']];
    TH.forEach(([n, t, h], i) => {
      const x = 24 + i * 362, on = i === 1;
      f.rect(x, 520, 186, 92, { r: 12, fill: C.white, stroke: on ? C.blue : C.line, sw: on ? 2 : 1.2 });
      f.raw(`<g transform="translate(${x + 5},${566 - 284 * 0.157}) scale(0.157)">`); base(h); f.raw('</g>');
      f.text(x + 204, 548, 'Page ' + n, { size: 13, fill: on ? C.blue : C.mut, weight: on ? 600 : 400 }); f.para(x + 204, 573, 146, t, { size: 15, weight: 600, lh: 21 });
    });
  },
},
];
