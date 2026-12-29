// 数据图和界面图:一个数字说一件事,一块屏幕像真的能用。
// 全部是示例数据。能算的都在源码里算:换掉开头那一行数据,百分比、最长连续天数、括线的位置会自己跟着变。
import { C, tw, linear } from '../scripts/figkit.mjs';

const num = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ',');
/** 一间屋子的 CO₂:每人每小时让浓度涨 g ppm,每小时换掉 k 份空气。people(t) 是 t 点在屋里的人数。返回 [[小时, ppm], …]。 */
function co2(people, { from = 0, to = 24, k = 0.6, g = 430, start = 460, step = 1 / 6 } = {}) {
  const out = [[from, start]]; let c = start;
  for (let t = from; t < to - 1e-9; t += step) { c += (g * people(t) - (typeof k === 'function' ? k(t) : k) * (c - 420)) * step; out.push([t + step, c]); }
  return out;
}
const pathOf = (pts, x, y) => pts.map(([t, v], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
/** 带编号的手机外壳,返回屏幕左上角。 */
function phone(f, x, y, w, h) {
  f.rect(x, y, w, h, { r: 40, fill: C.ink }); f.rect(x + 7, y + 7, w - 14, h - 14, { r: 34, fill: C.white });
  f.rect(x + w / 2 - 38, y + 17, 76, 21, { r: 10.5, fill: C.ink });
  f.text(x + 34, y + 33, '9:41', { size: 13, weight: 600 }); f.icon('wifi', x + w - 66, y + 19, { size: 15, tone: 'ink' }); f.icon('battery', x + w - 45, y + 19, { size: 17, tone: 'ink' });
  f.rect(x + w / 2 - 44, y + h - 17, 88, 4, { r: 2, fill: C.ink });
}

export default [
{
  name: 'stat-bars', w: 1120, h: 500,
  aria: 'A giant 67 percent next to fourteen quiet bars that shrink night by night; only the last bar is {accent}',
  tag: { en: 'One number and its proof', zh: '一个大数字，加上它的证据' },
  cap: { en: 'The number is the message, the bars are the evidence, and the evidence stays quiet. Only the bar the number comes from is {accent}. The percentage is computed from the first and last bar in the source.', zh: '大数字是要说的话，柱子是证据，证据要安静。只有算出这个数的那一根是{强调}的。百分比由源码拿第一根和最后一根算出来，不手填。' },
  draw(f) {
    const N = [6.4, 6.6, 5.9, 6.2, 5.1, 4.6, 4.8, 3.9, 3.4, 3.1, 2.6, 2.4, 2.2, 2.1], a = N[0], z = N.at(-1);
    f.title('Two weeks in, two thirds of the stale hours are gone', 'hours per night above 1,000 ppm of CO₂ in one bedroom, example data');
    f.text(14, 316, `${Math.round((1 - z / a) * 100)}%`, { size: 208, weight: 600, spacing: '-0.04em' });
    f.para(26, 368, 440, ['less time in stale air,', `night ${N.length} against night 1`], { size: 21, weight: 600, lh: 29 });
    f.text(26, 432, `${a} hours became ${z}.`, { size: 15, fill: C.mut });
    const x0 = 500, x1 = 1096, p = (x1 - x0) / N.length, y = linear(0, 7, 420, 120);
    N.forEach((v, i) => {
      const last = i === N.length - 1, x = x0 + i * p + 4;
      f.rect(x, y(v), p - 8, y(0) - y(v), { r: 5, fill: last ? C.blue : C.line });
      if (!i || last) f.text(x + (p - 8) / 2, y(v) - 12, `${v} h`, { size: 17, weight: 600, anchor: 'middle', fill: last ? C.blue : C.ink });
      f.text(x + (p - 8) / 2, 446, i + 1, { size: 13, anchor: 'middle', weight: last ? 600 : 400, fill: last ? C.ink : C.mut });
    });
    f.line(x0, y(0) + 0.5, x1, y(0) + 0.5, { tone: 'gray', w: 1.2 }); f.text(x0 + 4, 472, 'night', { size: 13, fill: C.mut });
  },
},
{
  name: 'grouped-bars', w: 1120, h: 560,
  aria: 'Units sold through five channels, last year in light grey against this year in black; the online store more than doubled and is the only {accent} bar',
  tag: { en: 'Grouped bars · this year against last', zh: '分组柱 · 今年对去年' },
  cap: { en: 'Two bars per group: pale is last year, dark is this year. The change is printed under the name, so nobody has to subtract by eye. {Accent} goes to the one group the title talks about.', zh: '每组两根：浅的是去年，深的是今年。涨跌直接写在名字下面，不用拿眼睛减。{强调}色只给标题说的那一组。' },
  draw(f) {
    const D = [['Online store', 8.2, 17.1], ['Retail chains', 14.6, 15.3], ['Office resellers', 6.1, 6.4], ['Schools', 3.4, 3.3], ['Distributors', 9.8, 9.4]];
    const sum = k => D.reduce((a, d) => a + d[k], 0), up = v => `${v >= 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))}%`;
    f.title('Online more than doubled. Everything else stood still.', `thousand units by channel, ${sum(1).toFixed(1)} last year and ${sum(2).toFixed(1)} this year, example data`);
    const G = 1072 / 5, bw = 66, y = linear(0, 18, 430, 122);
    f.line(24, 430.5, 1096, 430.5, { tone: 'gray', w: 1.2 });
    D.forEach(([n, a, b], i) => {
      const x = 24 + i * G + 26, foc = i === 0, cx = x + bw + 3;
      f.rect(x, y(a), bw, 430 - y(a), { r: 6, fill: C.line }); f.rect(x + bw + 6, y(b), bw, 430 - y(b), { r: 6, fill: foc ? C.blue : C.ink });
      f.text(x + bw / 2, y(a) - 11, a.toFixed(1), { size: 15, fill: C.mut, anchor: 'middle' }); f.text(x + bw * 1.5 + 6, y(b) - 11, b.toFixed(1), { size: foc ? 24 : 15, weight: 600, fill: foc ? C.blue : C.ink, anchor: 'middle' });
      f.text(cx, 460, n, { size: 15, weight: 600, anchor: 'middle' }); f.text(cx, 484, up(b / a - 1), { size: 15, anchor: 'middle', fill: foc ? C.blue : C.mut, weight: foc ? 600 : 400 });
    });
    f.legend(1096, 40, [['box:' + C.line, 'last year'], ['box:' + C.ink, 'this year']], { end: true });
    f.foot(`The total grew ${up(sum(2) / sum(1) - 1).slice(1)}, and ${Math.round((D[0][2] - D[0][1]) / (sum(2) - sum(1)) * 100)}% of that growth is one channel. The total alone would have hidden it.`, { y: 532 });
  },
},
{
  name: 'stage-funnel', w: 1120, h: 540,
  aria: 'A stream of 48,000 visitors narrows through page, cart, payment and thirty days later; the steepest drop, between page and cart, is {accent}',
  tag: { en: 'Funnel · where people leave', zh: '漏斗 · 人是在哪一步走的' },
  cap: { en: 'Thickness is people, to scale, so the picture drops where the business drops. Names and counts sit on top, losses sit below the slope they belong to. {Accent} is the one slope worth working on.', zh: '粗细就是人数，按比例画，生意在哪掉，图就在哪掉。上面写每一步剩多少，下面写走掉多少，写在它对应的那段斜坡下面。{强调}色是最该下功夫的那一段。' },
  draw(f) {
    const S = [['Visitors', 48000], ['Product page', 21600], ['In the cart', 5180], ['Paid', 1940], ['Kept, 30 days', 1785]];
    const why = ['came for something else', 'the price first shows here', 'shipping, then an account', 'returned it'];
    const loss = S.slice(1).map((s, i) => 1 - s[1] / S[i][1]), worst = loss.indexOf(Math.max(...loss));
    f.title('Three in four people who read the page never touch the cart', 'one month of an online store, example data');
    const G = 236, flat = 112, x0 = 24, cy = 322, k = 270 / S[0][1], X = i => x0 + i * G, h = i => Math.max(S[i][1] * k, 3) / 2;
    S.forEach(([n, v], i) => {
      const x = X(i), e = i === S.length - 1 ? x + 128 : x + flat;
      f.path(`M${x},${cy - h(i)} H${e} V${cy + h(i)} H${x} Z`, { fill: C.tealD });
      if (i < S.length - 1) { const nx = X(i + 1), m = (e + nx) / 2; f.path(`M${e - 0.5},${cy - h(i)} C${m},${cy - h(i)} ${m},${cy - h(i + 1)} ${nx + 0.5},${cy - h(i + 1)} V${cy + h(i + 1)} C${m},${cy + h(i + 1)} ${m},${cy + h(i)} ${e - 0.5},${cy + h(i)} Z`, { fill: i === worst ? C.blue : C.teal }); }
      f.text(x, 112, n, { size: 15, weight: 600 }); f.text(x - 1, 148, num(v), { size: 30, weight: 600, spacing: '-0.02em' });
    });
    loss.forEach((l, i) => {
      const foc = i === worst, x = X(i) + flat, lost = S[i][1] - S[i + 1][1];
      f.text(x, 492, `${num(lost)} leave`, { size: foc ? 17 : 15, weight: 600, fill: foc ? C.blue : C.ink }); f.text(x, 513, `${Math.round(l * 100)}%, ${why[i]}`, { size: 13, fill: C.mut });
    });
    f.text(X(4), 492, `1 in ${Math.round(S[0][1] / S[4][1])}`, { size: 17, weight: 600 }); f.text(X(4), 513, 'visitors keeps it', { size: 13, fill: C.mut });
  },
},
{
  name: 'roadmap', w: 1120, h: 536,
  aria: 'Four quarters and three tracks; finished work is dark, current work paler, later work outlined, each track in its own colour, and one {accent} milestone marks the first units shipping on 1 September',
  tag: { en: 'Roadmap · one date that matters', zh: '路线图 · 只有一个日子要紧' },
  cap: { en: 'Each track keeps one colour, and state is how full the bar is: dark is done, pale is in progress, an outline is a plan. The strong accent is saved for the one date everything is lined up against.', zh: '一条线一种颜色，做到哪一步看深浅：深的做完了，浅的在做，空框是计划。最重的那个颜色留给大家都在对着赶的那一个日子。' },
  draw(f) {
    f.title('Everything on this board is lined up against 1 September', 'desk air monitor, one year, three tracks');
    const x0 = 160, q = (1096 - x0) / 4, X = v => x0 + v * q, y0 = 156, rh = 104, today = 1.52, ship = 2 + 2 / 3, bot = y0 + 3 * rh;
    ['Q1', 'Q2', 'Q3', 'Q4'].forEach((t, i) => { f.text(X(i) + 12, 142, t, { size: 17, weight: 600, fill: i === 1 ? C.ink : C.mut }); if (i) f.line(X(i), 124, X(i), bot, { tone: 'line', w: 0.8 }); });
    const T = [['Hardware', [[0.04, 0.94, 'EVT', '30 units', 2], [1, 1.94, 'DVT', '100 units', 1], [2, 2.6, 'PVT', '300 units', 0], [3.06, 3.96, 'Second colour', 'same tooling', 0]]],
      ['App', [[0.2, 1.1, 'Live readings', 'on the phone', 2], [1.16, 2.2, 'History and alerts', 'in beta', 1], [2.76, 3.8, 'Shared homes', 'needs accounts', 0]]],
      ['Firmware', [[0.04, 0.8, 'Sensor drivers', 'three sensors', 2], [0.86, 1.9, 'Updates over Wi-Fi', 'signed images', 1], [1.96, 2.6, 'Calibration', 'on the line', 0], [2.76, 3.96, 'Matter support', 'after launch', 0]]]];
    T.forEach(([n, bars], r) => {
      const y = y0 + r * rh; f.line(24, y, 1096, y, { tone: 'line', w: 0.8 }); f.text(24, y + rh / 2 + 6, n, { size: 17, weight: 600 });
      const hue = ['clay', 'teal', 'plum'][r]; bars.forEach(([a, b, t, s, st]) => { const x = X(a), w = X(b) - x; f.rect(x, y + 21, w, 62, { r: 12, fill: st === 2 ? C[hue + 'D'] : st === 1 ? f.mix(hue, '#ffffff', .3) : C.white, stroke: st ? undefined : C[hue], sw: 1.4, box: 1 }); f.text(x + 16, y + 48, t, { size: 14.5, weight: 600, fill: st === 2 ? C.white : C.ink }); f.text(x + 16, y + 68, s, { size: 13, fill: st === 2 ? C.darktext : st === 1 ? C.ink : C.mut }); });
    });
    f.line(24, bot, 1096, bot, { tone: 'line', w: 0.8 });
    // 今天
    f.path(`M${X(today) - 6},${y0 - 9} h12 l-6,8 z`, { fill: C.ink }); f.text(X(today), y0 - 16, 'today', { size: 13, weight: 600, anchor: 'middle' });
    // 唯一的里程碑
    f.line(X(ship), 116, X(ship), bot + 6, { tone: 'blue', w: 2.4 }); f.poly([[X(ship), 94], [X(ship) + 13, 107], [X(ship), 120], [X(ship) - 13, 107]], { close: true, fill: C.blue });
    f.text(X(ship) + 22, 112, 'First 5,000 units ship on 1 September', { size: 14.5, weight: 600, fill: C.blue });
    f.legend(24, 506, [['box:tealD', 'shipped'], ['box:' + f.mix('teal', '#ffffff', .3), 'building'], ['outline', 'later']]);
    f.text(1096, 506, 'What sits right of the {accent} line does not hold up the launch.', { size: 13.5, weight: 600, anchor: 'end' });
  },
},
{
  name: 'small-multiples', w: 1120, h: 604,
  aria: 'Twelve small line charts of carbon dioxide through one working day, one per room on a shared scale; eleven stay under 1,000 ppm, the small meeting room in {accent} does not',
  tag: { en: 'Small multiples · twelve rooms, one scale', zh: '小图阵 · 十二间屋子一把尺' },
  cap: { en: 'Twelve lines in one chart are a tangle; twelve charts on one scale are a comparison. The threshold is labelled once. The curves come from a small formula with people in and air out, so they behave like real rooms.', zh: '十二条线挤在一张图里是一团麻，拆成十二张、共用一把尺，才比得出来。刻度只在第一张上标一次。曲线由一个小公式算出来：进多少人，换多少气，所以走势像真的房间。' },
  draw(f) {
    const seg = (...s) => t => (s.find(([a, b]) => t >= a && t < b) || [0, 0, 0])[2];
    // 名字 · 人数随时间 · 换气次数 · 每人每小时涨多少 ppm(屋子越大越小)
    const R = [['Lobby', seg([8, 10, 5], [10, 13, 3], [13, 17, 4]), 2.0, 130], ['North desks', seg([8.5, 12.3, 22], [13.2, 18, 20]), 2.0, 46], ['South desks', seg([9, 12.2, 18], [13, 17.5, 19]), 1.7, 48], ['Kitchen', seg([10, 10.4, 4], [12, 13.4, 14], [15.5, 16, 6]), 2.6, 90],
      ['Large meeting room', seg([10, 11, 12], [14, 15.5, 10]), 2.6, 112], ['Small meeting room', seg([9, 10.5, 5], [10.5, 12, 4], [13, 15.2, 6], [15.5, 17, 4]), 0.55, 150], ['Phone booth', seg([9.5, 10, 1], [11, 11.6, 1], [14.2, 15, 1]), 2.4, 1100], ['Library', seg([9, 12, 3], [13, 17, 4]), 1.2, 120],
      ['Workshop', seg([8.5, 12, 4], [13, 16.5, 5]), 2.6, 190], ['Server room', () => 0, 4, 100], ['Reception', seg([8, 18, 2]), 1.8, 210], ['Quiet room', seg([10, 11, 2], [14, 16, 2]), 1.3, 330]];
    const data = R.map(([n, p, k, g]) => [n, co2(p, { from: 8, to: 18, k, g })]).map(([n, d]) => [n, d, Math.max(...d.map(q => q[1]))]);
    const over = data.filter(d => d[2] > 1000).length;
    f.title(`${over === 1 ? 'Eleven rooms breathe' : 12 - over + ' rooms breathe'}. The small meeting room does not.`, 'CO₂ from 8:00 to 18:00 on one working day, every chart on the same scale, example data');
    const W = 256, G = 16, CH = 146;
    data.forEach(([n, d, pk], i) => {
      const cx = 24 + (i % 4) * (W + G), cy = 86 + Math.floor(i / 4) * (CH + G), foc = pk > 1000, x = linear(8, 18, cx + 18, cx + W - 18), y = linear(400, 1800, cy + CH - 16, cy + 42), a = cx + 18, b = cx + W - 18;
      f.rect(cx, cy, W, CH, { r: 16, fill: C.zone, box: 1 });
      f.text(a, cy + 28, n, { size: 14.5, weight: 600, fill: foc ? C.blue : C.ink }); f.text(b, cy + 28, num(Math.round(pk / 10) * 10), { size: foc ? 21 : 14.5, weight: foc ? 600 : 400, fill: foc ? C.blue : C.mut, anchor: 'end' });
      if (foc) f.path(`${pathOf(d, x, y)} V${y(400)} H${a} Z`, { fill: C.blue, op: 0.1 });
      f.line(a, y(1000), b, y(1000), { tone: 'gray', w: 1 }); f.line(a, y(400), b, y(400), { tone: 'line', w: 1 });
      f.path(pathOf(d, x, y), { tone: foc ? 'blue' : 'ink', w: foc ? 2.8 : 1.8 });
      if (!i) f.text(a, y(1000) - 8, '1,000 ppm: open a window', { size: 12.5, fill: C.mut });
    });
    f.foot('Bottom edge of each chart is 400 ppm. The number is the highest reading of the day.', { y: 582 });
  },
},
{
  name: 'calendar-heat', w: 1120, h: 520,
  aria: 'A year of days as a grid of squares, warmer and darker for more hours of stale air; the longest run of clean days, 23 in a row, is {accent}, with monthly totals as bars below',
  tag: { en: 'Calendar heat map · a year of days', zh: '日历热力图 · 一年的每一天' },
  cap: { en: 'One square is one day, weeks run left to right. Pale green is a clean day, warmer and darker means more hours of stale air. The {accent} run is found by the source, not picked by hand, and the bars below add up the same squares by month.', zh: '一格是一天，一列是一周，从左往右过完一年。浅绿是干净的一天，越暖越深，空气闷的时间越长。{强调}色那一段是源码自己找出来的最长连续，不是手挑的。下面的柱子把同样的格子按月加起来。' },
  draw(f) {
    // 示例数据:冬天关窗多、周末在家久;9 月 19 日到 10 月 11 日天天开窗
    const Y = 2026, day = 864e5, t0 = Date.UTC(Y, 0, 1), n = 365, rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
    const at = i => new Date(t0 + i * day), from = Math.round((Date.UTC(Y, 8, 19) - t0) / day), to = Math.round((Date.UTC(Y, 9, 11) - t0) / day);
    const H = Array.from({ length: n }, (_, i) => { if (i >= from && i <= to) return 0; const cold = (1 + Math.cos((i - 15) / 365 * 2 * Math.PI)) / 2, we = [0, 6].includes(at(i).getUTCDay()), v = cold * 5.2 + (we ? 1.1 : 0) + (rnd(i) - 0.5) * 3.4 - 0.4 + (i === to + 1 || i === from - 1 ? 3 : 0); return Math.max(0, Math.min(8, Math.round(v * 2) / 2)); });
    let best = [0, 0], s = 0; H.forEach((v, i) => { if (v) s = i + 1; else if (i + 1 - s > best[1] - best[0]) best = [s, i + 1]; });
    const len = best[1] - best[0], clean = H.filter(v => !v).length, M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), d = i => `${at(i).getUTCDate()} ${M[at(i).getUTCMonth()]}`;
    f.title(`${len} clean days in a row, until the heating came on`, `hours above 1,000 ppm in one bedroom, every day of ${Y}, example data`);
    const x0 = 66, p = (1096 - x0) / 53, c = p - 3, y0 = 122, first = (at(0).getUTCDay() + 6) % 7, wk = i => Math.floor((i + first) / 7), dow = i => (i + first) % 7;
    const G = [C.sageT, C.sandT, C.sand, C.clay, C.clayD], lvl = v => v === 0 ? 0 : v < 1.5 ? 1 : v < 3.5 ? 2 : v < 5.5 ? 3 : 4;
    H.forEach((v, i) => f.rect(x0 + wk(i) * p, y0 + dow(i) * p, c, c, { r: 4, fill: i >= best[0] && i < best[1] ? C.blue : G[lvl(v)] }));
    [['Mon', 0], ['Wed', 2], ['Fri', 4], ['Sun', 6]].forEach(([t, k]) => f.text(24, y0 + k * p + 13, t, { size: 12.5, fill: C.mut }));
    const ms = M.map((_, m) => Math.round((Date.UTC(Y, m, 1) - t0) / day)), mx = ms.map(i => x0 + (wk(i) + (dow(i) ? 1 : 0)) * p), gy = y0 + 7 * p;
    M.forEach((m, k) => f.text(mx[k], y0 - 11, m, { size: 13, fill: C.mut }));
    const bx = [x0 + wk(best[0]) * p, x0 + wk(best[1] - 1) * p + c];
    f.bracket(bx[0], bx[1], gy + 10, null, { tone: 'blue' }); f.text((bx[0] + bx[1]) / 2, gy + 31, `${d(best[0])} to ${d(best[1] - 1)}`, { size: 14.5, weight: 600, fill: C.blue, anchor: 'middle' });
    f.text(x0, gy + 31, 'less', { size: 13, fill: C.mut }); G.forEach((g, i) => f.rect(x0 + 34 + i * 20, gy + 18, 16, 16, { r: 4, fill: g })); f.text(x0 + 140, gy + 31, 'more stale air', { size: 13, fill: C.mut });
    // 每月合计
    const tot = ms.map((a, m) => H.slice(a, ms[m + 1] ?? n).reduce((q, v) => q + v, 0)), yb = 474, y = linear(0, Math.max(...tot), yb, 386);
    f.text(x0, 340, 'Hours of stale air, month by month', { size: 15, weight: 600 }); f.text(1096, 340, `${clean} of ${n} days had none at all`, { size: 15, weight: 600, anchor: 'end' });
    f.line(x0, yb + 0.5, 1096, yb + 0.5, { tone: 'gray', w: 1.2 });
    tot.forEach((v, m) => { const w = (mx[m + 1] ?? 1096 + 3) - mx[m] - 14; f.rect(mx[m], y(v), w, yb - y(v), { r: 5, fill: G[Math.min(4, 1 + Math.floor(v / Math.max(...tot) * 3.99))] }); f.text(mx[m] + w / 2, y(v) - 8, Math.round(v), { size: 13.5, weight: 600, anchor: 'middle' }); f.text(mx[m] + w / 2, yb + 22, M[m], { size: 13, fill: C.mut, anchor: 'middle' }); });
  },
},
{
  name: 'performance-curve', w: 1120, h: 620,
  aria: 'Performance against power for two chip generations on a dark panel; a bracket at equal performance spans from 20 to 30 watts, one third less power for the new chip in {accent}',
  tag: { en: 'Performance per watt · two generations', zh: '能效曲线 · 两代芯片' },
  cap: { en: 'Up is faster, right is hungrier, so the better chip is the one further up and to the left. Read it sideways at one speed to get the power saved. Both curves are formulas, not measurements: swap in your own points.', zh: '越高越快，越往右越费电，所以靠左上的那条更好。在同一个性能上横着量，就是省下来的功耗。两条都是公式算的示例，不是实测，换成自己的数据点再用。' },
  draw(f) {
    // 性能 = 1 − e^(−功耗/τ),新一代的 τ 小三分之一;以旧款 30 W 时的性能为 100
    const T0 = 12, T1 = T0 * 2 / 3, P = 30, ref = 1 - Math.exp(-P / T0), perf = (p, t) => (1 - Math.exp(-p / t)) / ref * 100, need = v => -T1 * Math.log(1 - v * ref / 100);
    const same = need(100), more = Math.round((perf(10, T1) / perf(10, T0) - 1) * 100);
    f.title('The same speed for a third less power', 'relative performance against package power, computed example data, not a measurement of any product');
    f.rect(24, 88, 1072, 508, { r: 26, fill: C.ink });
    const R = 924, x = linear(0, 30, 106, R), y = linear(0, 112, 528, 128), D = '#636366';
    [0, 25, 50, 75, 100].forEach(v => { f.line(106, y(v), R, y(v), { tone: v ? C.darkbar : D, w: 1.4 }); f.text(94, y(v) + 4.5, v, { size: 13, fill: C.darkmut, anchor: 'end' }); });
    [0, 5, 10, 15, 20, 25, 30].forEach(v => f.text(x(v), 552, v + (v === 30 ? ' W' : ''), { size: 13, fill: C.darkmut, anchor: 'middle' }));
    f.text(50, 118, 'Performance', { size: 14, weight: 600, fill: C.darktext }); f.text(R + 14, 578, 'Power', { size: 14, weight: 600, fill: C.darktext, anchor: 'end' });
    const curve = t => Array.from({ length: 121 }, (_, i) => [i * P / 120, perf(i * P / 120, t)]);
    f.path(`${pathOf(curve(T1), x, y)} V${y(0)} Z`, { fill: f.fade('blue', 0.42) });
    f.path(pathOf(curve(T0), x, y), { stroke: C.darkmut, w: 3 }); f.path(pathOf(curve(T1), x, y), { tone: 'blue', w: 5 });
    // 同性能:横着量
    const ya = y(100); f.line(x(same), ya, x(P), ya, { tone: C.white, w: 2 }); f.circle(x(same), ya, 7, { fill: C.white, stroke: C.blue, sw: 3 }); f.circle(x(P), ya, 6, { fill: C.white, stroke: C.darkmut, sw: 3 });
    f.path(`M${x(same)},${ya + 12} V${y(0)} M${x(P)},${ya + 12} V${y(0)}`, { stroke: C.darkmut, w: 1.2, dash: '2 5' });
    const mx = (x(same) + x(P)) / 2; f.text(mx, ya + 142, `−${Math.round((1 - same / P) * 100)}%`, { size: 50, weight: 600, fill: C.white, anchor: 'middle' }); f.text(mx, ya + 167, `${Math.round(same)} W instead of ${P} W`, { size: 15, fill: C.darktext, anchor: 'middle' });
    // 同功耗:竖着量
    f.line(x(10), y(perf(10, T0)) - 8, x(10), y(perf(10, T1)) + 10, { tone: C.white, w: 1.6 }); f.circle(x(10), y(perf(10, T0)), 4.5, { fill: C.white }); f.circle(x(10), y(perf(10, T1)), 4.5, { fill: C.white });
    f.text(x(10) + 16, y(perf(10, T0)) + 36, `+${more}% at the same 10 W`, { size: 15, weight: 600, fill: C.white });
    f.text(x(P) + 20, y(perf(P, T1)) + 2, 'New chip', { size: 17, weight: 600, fill: C.white }); f.text(x(P) + 20, y(perf(P, T1)) + 22, `peaks ${Math.round(perf(P, T1) - 100)}% higher`, { size: 13, fill: C.darkmut });
    f.text(x(P) + 20, ya + 38, 'Last year’s chip', { size: 17, weight: 600, fill: C.darkmut });
  },
},
{
  name: 'ui-browser', w: 1120, h: 716,
  aria: 'A browser window showing a device fleet page with a sidebar, filters and a table of eight monitors; the only {accent} thing on the page is the Add device button',
  tag: { en: 'Browser mock · one page of a web app', zh: '浏览器界面 · 一页后台' },
  cap: { en: 'A mock is only convincing when the data is: real labels, numbers that line up on the right, the rows with a problem on top, a quiet green or clay dot for their state. The interface spends its {accent} the way a figure does, on the one thing you are meant to press.', zh: '界面图像不像，看数据：真的栏目名，数字右对齐，出了问题的几行排在最前面，状态点用淡绿和陶土色。{强调}色的用法和画图一样，只给希望你去按的那个按钮。' },
  draw(f) {
    f.title('The only {accent} thing on the page is the next step', 'fleet page of a small web app, example data');
    const X = 24, Y = 84, W = 1072, H = 608;
    f.rect(X, Y, W, H, { r: 16, fill: C.white, shadow: true, stroke: C.line });
    f.path(`M${X},${Y + 48} V${Y + 16} a16,16 0 0 1 16,-16 H${X + W - 16} a16,16 0 0 1 16,16 V${Y + 48} Z`, { fill: C.zone2 });
    [0, 1, 2].forEach(i => f.circle(X + 24 + i * 20, Y + 24, 6, { fill: C.rail }));
    f.path(`M${X + 104},${Y + 18} l-6,6 l6,6 M${X + 128},${Y + 18} l6,6 l-6,6`, { tone: 'mut', w: 1.8 });
    f.rect(X + 296, Y + 9, 480, 30, { r: 8, fill: C.white }); f.icon('lock', X + 446, Y + 16, { size: 15 }); f.text(X + 468, Y + 29, 'app.breeze.example/devices', { size: 13 });
    f.icon('refresh', X + 750, Y + 16, { size: 15 }); f.path(`M${X + W - 32},${Y + 17} v14 m-7,-7 h14`, { tone: 'mut', w: 1.8 });
    // 侧栏
    const top = Y + 48, sw = 208; f.path(`M${X},${top} H${X + sw} V${Y + H} H${X + 16} a16,16 0 0 1 -16,-16 Z`, { fill: C.zone });
    f.icon('fan', X + 20, top + 22, { size: 24, tone: 'ink' }); f.text(X + 54, top + 40, 'Breeze', { size: 17, weight: 600 });
    [['chart', 'Overview'], ['display', 'Devices', '46'], ['home', 'Rooms', '31'], ['bolt', 'Alerts', '3'], ['doc', 'Reports'], ['people', 'Team']].forEach(([ic, t, n], i) => { const y = top + 74 + i * 42, on = i === 1; if (on) f.rect(X + 12, y, sw - 24, 36, { r: 9, fill: C.white }); f.icon(ic, X + 24, y + 9, { size: 18, tone: on ? 'ink' : 'mut' }); f.text(X + 54, y + 23, t, { size: 14, weight: on ? 600 : 400 }); if (n) f.text(X + sw - 26, y + 23, n, { size: 13, fill: C.mut, anchor: 'end' }); });
    f.circle(X + 36, Y + H - 36, 15, { fill: C.plumD }); f.text(X + 36, Y + H - 31.5, 'MK', { size: 12.5, weight: 600, fill: C.white, anchor: 'middle' }); f.text(X + 62, Y + H - 40, 'Mira Kovač', { size: 13.5, weight: 600 }); f.text(X + 62, Y + H - 23, 'Facilities', { size: 12.5, fill: C.mut });
    // 主区
    const mx = X + sw + 32, me = X + W - 32;
    f.text(mx, top + 52, 'Devices', { size: 28, weight: 600 }); f.text(mx, top + 77, '46 monitors in 3 buildings', { size: 14, fill: C.mut });
    f.rect(me - 132, top + 28, 132, 40, { r: 20, fill: C.blue, box: 1 }); f.text(me - 66, top + 53, 'Add device', { size: 15, weight: 600, fill: C.white, anchor: 'middle' });
    f.rect(me - 392, top + 28, 244, 40, { r: 20, fill: C.zone, box: 1 }); f.icon('search', me - 377, top + 39, { size: 18 }); f.text(me - 350, top + 53, 'Name, room or serial', { size: 14, fill: C.mut });
    const fy = top + 100; f.rect(mx, fy, 342, 34, { r: 10, fill: C.zone }); f.rect(mx + 3, fy + 3, 78, 28, { r: 8, fill: C.white, shadow: true }); [['All 46', 42], ['Needs a look 3', 146], ['Offline 1', 270]].forEach(([t, cx], i) => f.text(mx + cx, fy + 22, t, { size: 13.5, weight: i ? 400 : 600, anchor: 'middle' }));
    f.text(me, fy + 22, 'What needs a look comes first', { size: 13, fill: C.mut, anchor: 'end' });
    const c = [mx, mx + 190, mx + 414, mx + 440, mx + 590, me], ty = fy + 62;
    [['Device', 0], ['Room', 1], ['CO₂, ppm', 2, 'end'], ['Last 24 h', 3], ['Battery', 4], ['Last seen', 5, 'end']].forEach(([t, i, a]) => f.text(c[i], ty, t, { size: 13, fill: C.mut, anchor: a }));
    f.line(mx, ty + 12, me, ty + 12);
    const R = [['BR-2041', 'Meeting room 2B', 1640, 62, 'now', 3], ['BR-1187', 'Lecture hall', 1120, 88, 'now', 2], ['BR-1077', 'Workshop', 580, 18, 'now', 1], ['BR-3009', 'Storage, basement', null, 0, '3 days ago', 0], ['BR-1190', 'Open desks, north', 870, 91, '1 min ago', 1], ['BR-2044', 'Kitchen, floor 2', 760, 47, 'now', 2], ['BR-1032', 'Reception', 690, 100, 'now', 1], ['BR-2051', 'Library', 640, 73, '2 min ago', 1]];
    R.forEach(([id, room, v, b, seen, amp], i) => {
      const y = ty + 12 + i * 39, m = y + 24, bad = i === 0, off = v == null; if (i) f.line(mx, y, me, y, { tone: 'line', w: 0.7 });
      f.circle(c[0] + 5, m - 4.5, off ? 4 : 5, { fill: off ? C.white : v > 1000 || b < 20 ? C.clay : C.sage, stroke: off ? C.rail : undefined }); f.text(c[0] + 20, m, id, { size: 14, weight: 500 }); f.text(c[1], m, room, { size: 14 });
      f.text(c[2], m, off ? 'offline' : num(v), { size: 14, weight: bad ? 600 : 400, fill: off ? C.mut : C.ink, anchor: 'end' });
      if (!off) { const pts = Array.from({ length: 13 }, (_, k) => [c[3] + 6 + k * 9, m - 1 - (amp * 4.6) * (0.5 + 0.5 * Math.sin(k * 0.55 + i * 1.7 + (bad ? 3.4 : 0))) - (bad ? k * 0.3 : 0)]); f.curve(pts, { tone: v > 1000 ? 'clay' : 'sage', w: bad ? 2.4 : 1.8 }); } else f.line(c[3] + 6, m - 4, c[3] + 114, m - 4, { tone: 'gray', w: 1.4, dash: '3 5' });
      f.rect(c[4], m - 11, 26, 13, { r: 4, fill: C.white, stroke: C.rail, sw: 1.3 }); if (b) f.rect(c[4] + 2.5, m - 8.5, 21 * b / 100, 8, { r: 2, fill: b < 20 ? C.clay : C.sage }); f.rect(c[4] + 27.5, m - 7.5, 2, 6, { r: 1, fill: C.rail }); f.text(c[4] + 38, m, b + '%', { size: 13.5, weight: b < 20 && b ? 600 : 400, fill: b ? C.ink : C.mut });
      f.text(c[5], m, seen, { size: 14, fill: C.mut, anchor: 'end' });
    });
    const by = ty + 12 + 8 * 39; f.line(mx, by, me, by); f.text(mx, by + 28, '1–8 of 46', { size: 13.5, fill: C.mut });
    ['1', '2', '3', '…', '6'].forEach((t, i) => { const x = me - 176 + i * 34; if (!i) f.rect(x - 14, by + 9, 28, 28, { r: 8, fill: C.zone2 }); f.text(x, by + 28, t, { size: 13.5, weight: i ? 400 : 600, anchor: 'middle' }); }); f.path(`M${me - 8},${by + 18} l5,5 l-5,5`, { tone: 'mut', w: 1.8 });
  },
},
{
  name: 'ui-phone-pair', w: 1120, h: 700,
  aria: 'Two phone screens of the same air app: before, nine equal readings and three buttons; after, one large number, one sentence and one {accent} button, with three numbered notes',
  tag: { en: 'Phone pair · before and after', zh: '手机对比 · 改版前后' },
  cap: { en: 'Same phone size, same data, same three numbers on both screens, so the eye jumps left to right along each number. The notes say what changed and what it replaced. {Accent} is the one button that survived.', zh: '两台手机一样大，数据一样，两边标同样的三个编号，眼睛顺着编号左右对着看。右边写改了什么、原来是什么。{强调}色是留下来的那一个按钮。' },
  draw(f) {
    f.title('Same sensor, same data. One number instead of nine.', 'home screen of an air monitor app, before and after, example data');
    const Y = 124, PW = 276, PH = 552, A = 48, B = 396;
    f.text(A + PW / 2, 108, 'Before', { size: 17, weight: 600, anchor: 'middle', fill: C.mut }); f.text(B + PW / 2, 108, 'After', { size: 17, weight: 600, anchor: 'middle' });
    // 改版前
    phone(f, A, Y, PW, PH);
    f.text(A + 26, Y + 74, 'My devices', { size: 18, weight: 600 }); f.icon('gear', A + PW - 46, Y + 58, { size: 20 });
    [['CO₂', '612'], ['PM2.5', '8'], ['TVOC', '0.12'], ['Temp', '22.4'], ['Humid.', '47'], ['Press.', '1013'], ['Noise', '38'], ['Light', '210'], ['Dew pt', '10.6']].forEach(([l, v], i) => { const x = A + 22 + (i % 3) * 79, y = Y + 92 + Math.floor(i / 3) * 66; const hue = ['mist', 'clay', 'plum', 'sand', 'teal', 'rose', 'sage', 'sand', 'mist'][i]; f.rect(x, y, 74, 60, { r: 9, fill: C[hue + 'T'] }); f.text(x + 10, y + 21, l, { size: 12.5, fill: C[hue + 'D'] }); f.text(x + 10, y + 45, v, { size: 17, weight: 600 }); });
    f.rect(A + 22, Y + 300, 232, 40, { r: 9, fill: C.zone }); f.text(A + 34, Y + 325, 'Air index 2 of 10', { size: 13.5 }); f.path(`M${A + 236},${Y + 315} l5,5 l-5,5`, { tone: 'mut', w: 1.6 });
    ['1H', '1D', '1W', '1M', '1Y'].forEach((t, i) => { const x = A + 45 + i * 46.5; if (i === 1) f.rect(x - 19, Y + 352, 38, 24, { r: 7, fill: C.zone2 }); f.text(x, Y + 368.5, t, { size: 12.5, anchor: 'middle', weight: i === 1 ? 600 : 400 }); });
    f.rect(A + 22, Y + 382, 232, 62, { r: 9, fill: C.zone }); [[0, C.clay], [1.9, C.plum], [4.1, C.teal]].forEach(([ph, col], k) => f.path(f.smooth(Array.from({ length: 12 }, (_, i) => [A + 32 + i * 19.3, Y + 413 + (k - 1) * 9 + 9 * Math.sin(i * (0.7 + k * 0.2) + ph)])), { stroke: col, w: 1.6 }));
    ['Export', 'Compare', 'Add'].forEach((t, i) => { const x = A + 22 + i * 79; f.rect(x, Y + 454, 74, 32, { r: 9, fill: C.white, stroke: C.rail, sw: 1.2 }); f.text(x + 37, Y + 474.5, t, { size: 13, weight: 500, anchor: 'middle' }); });
    ['home', 'chart', 'bolt', 'people', 'gear'].forEach((ic, i) => f.icon(ic, A + 35 + i * 46.5, Y + 500, { size: 20, tone: i ? 'mut' : 'ink' }));
    // 改版后
    phone(f, B, Y, PW, PH);
    f.text(B + 28, Y + 76, 'Bedroom', { size: 18, weight: 600 }); f.text(B + PW - 28, Y + 76, 'now', { size: 14, fill: C.mut, anchor: 'end' });
    f.text(B + 23, Y + 190, '612', { size: 104, weight: 600, spacing: '-0.04em' }); f.text(B + 28, Y + 218, 'ppm of CO₂', { size: 14, fill: C.mut });
    f.text(B + 28, Y + 268, 'Fresh air.', { size: 23, weight: 600 }); f.text(B + 28, Y + 296, 'You can leave the window shut.', { size: 14.5 });
    const now = 612, wake = co2(t => t >= 23 ? 1 : 0, { from: 18, to: 31, k: 0.75, start: 640 }), c7 = wake.at(-1)[1], end = 33 + 41 / 60, kd = Math.log((c7 - 420) / (now - 420)) / (end - 31);
    const night = [...wake, ...Array.from({ length: 16 }, (_, i) => { const t = (i + 1) / 16 * (end - 31); return [31 + t, 420 + (c7 - 420) * Math.exp(-kd * t)]; })], x = linear(18, end, B + 28, B + PW - 28), y = linear(400, 1100, Y + 414, Y + 330);
    f.line(B + 28, Y + 414, B + PW - 28, Y + 414); f.path(`${pathOf(night, x, y)} V${Y + 414} H${B + 28} Z`, { fill: f.fade('teal', .5) }); f.path(pathOf(night, x, y), { tone: 'tealD', w: 2.4 }); f.circle(x(end), y(now), 4.5, { fill: C.ink });
    f.text(B + 28, Y + 433, 'last evening', { size: 12.5, fill: C.mut }); f.text(B + PW - 28, Y + 433, '9:41', { size: 12.5, fill: C.mut, anchor: 'end' });
    f.rect(B + 24, Y + 464, PW - 48, 50, { r: 25, fill: C.blue, box: 1 }); f.text(B + PW / 2, Y + 494.5, 'Remind me at 1,000', { size: 16, weight: 600, fill: C.white, anchor: 'middle' });
    // 编号:两边同一件事用同一个号
    const mark = (px, py, n) => f.badge(px, py, n, { tone: 'ink', r: 14 });
    [[1, 188], [2, 320], [3, 470]].forEach(([n, dy]) => mark(A, Y + dy, n)); [[1, 156], [2, 276], [3, 489]].forEach(([n, dy]) => mark(B + PW, Y + dy, n));
    [[1, 'One number, not nine', 'Nine readings had the same size, so none of them was the answer. The other eight are one tap away.', 156], [2, 'A sentence, not a grade', '“Air index 2 of 10” needs a legend. “Fresh air” does not.', 276], [3, 'One button, not three', 'Export, Compare and Add were for us. The reminder is the thing people asked for.', 489]].forEach(([n, a, b, dy]) => { const cy = Y + dy; f.line(B + PW + 20, cy, 742, cy, { tone: 'gray' }); f.text(756, cy + 6, a, { size: 18, weight: 600 }); f.para(756, cy + 32, 336, b, { size: 14.5, fill: C.mut, lh: 21 }); });
  },
},
{
  name: 'ui-dashboard', w: 1120, h: 724,
  aria: 'A laptop showing a home air dashboard: rooms on the left, a day of carbon dioxide in the middle, alerts on the right; everything is grey except the bedroom line in {accent}',
  tag: { en: 'Laptop dashboard · one series in {accent}', zh: '笔记本看板 · 只有一条线是{强调}的' },
  cap: { en: 'Six rooms share the chart, five of them in grey, so the bedroom does not need a legend. The number, the line and the alert all come from the same simulated day, which is why they agree.', zh: '六间屋子画在同一张图里，五条是灰的，卧室那条就不用图例。大数字、曲线和提醒取自同一天的模拟数据，所以彼此对得上。' },
  draw(f) {
    f.title('One room needs air. It is the only thing in colour.', 'home dashboard at 6:40 in the morning, simulated example data');
    const LX = 90, LY = 84, LW = 940, LH = 588;
    f.path(`M${LX},${LY + LH} V${LY + 24} a24,24 0 0 1 24,-24 H${LX + LW - 24} a24,24 0 0 1 24,24 V${LY + LH} Z`, { fill: C.ink });
    f.path(`M24,${LY + LH} H1096 V${LY + LH + 10} a18,18 0 0 1 -18,18 H42 a-18,18 0 0 1 -18,-18 Z`.replace('a-18,18', 'a18,18'), { fill: C.line }); f.path(`M480,${LY + LH} h160 a10,10 0 0 1 -10,9 h-140 a10,10 0 0 1 -10,-9 Z`, { fill: C.rail });
    f.circle(LX + LW / 2, LY + 10, 2.6, { fill: '#636366' });
    const X = LX + 16, Y = LY + 20, W = LW - 32, H = LH - 36; f.rect(X, Y, W, H, { r: 8, fill: C.zone });
    // 数据:昨天 6:40 到今天 6:40
    const T0 = 6 + 2 / 3, T1 = T0 + 24, sl = (a, b, n) => t => { const h = t % 24; return (a < b ? h >= a && h < b : h >= a || h < b) ? n : 0; }, add = (...g) => t => g.reduce((s, q) => s + q(t), 0), run = (p, o) => co2(p, { from: T0, to: T1, ...o });
    const D = [['Bedroom', run(sl(22.5, 7, 2), { k: t => t % 24 > 7 && t % 24 < 9 ? 3 : 0.62, g: 430, start: 1500 })], ['Kids’ room', run(add(sl(20, 7, 1), sl(16, 18, 1)), { k: 0.9, g: 330, start: 780 })], ['Living room', run(add(sl(18, 22.5, 3), sl(12, 14, 1), () => 0.4), { k: 1.1, g: 190 })], ['Kitchen', run(add(sl(7, 8, 3), sl(12, 12.8, 2), sl(18, 19.5, 3), () => 0.2), { k: 1.8, g: 260 })], ['Study', run(add(sl(9, 17.5, 1), () => 0.15), { k: 0.9, g: 340 })], ['Hallway', run(add(sl(7, 22, 0.5), () => 0.7), { k: 1.3, g: 200 })]];
    const nowOf = d => Math.round(d.at(-1)[1] / 10) * 10, bed = D[0][1], cur = nowOf(bed), cross = bed.findLast((p, i) => i && bed[i - 1][1] < 1000 && p[1] >= 1000)[0], hm = t => { const m = Math.round(t % 24 * 60 / 5) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
    // 顶栏
    f.icon('home', X + 20, Y + 16, { size: 20, tone: 'ink' }); f.text(X + 48, Y + 32, 'Home', { size: 16, weight: 600 });
    ['Today', 'Week', 'Year'].forEach((t, i) => { const cx = X + W / 2 - 66 + i * 66; if (!i) f.rect(cx - 31, Y + 12, 62, 28, { r: 14, fill: C.white }); f.text(cx, Y + 31, t, { size: 13.5, weight: i ? 400 : 600, anchor: 'middle' }); });
    f.text(X + W - 60, Y + 31, 'Tuesday 6:40', { size: 13.5, fill: C.mut, anchor: 'end' }); f.circle(X + W - 32, Y + 26, 14, { fill: C.ink }); f.text(X + W - 32, Y + 30.5, 'J', { size: 13, weight: 600, fill: C.white, anchor: 'middle' });
    const card = (x, y, w, h) => f.rect(x, y, w, h, { r: 14, fill: C.white, box: 1 }), y0 = Y + 54, bh = H - 54 - 16;
    // 房间
    const rw = 200, rx = X + 16; card(rx, y0, rw, bh); f.text(rx + 18, y0 + 30, 'Rooms', { size: 15, weight: 600 }); f.text(rx + rw - 18, y0 + 30, 'ppm', { size: 13, fill: C.mut, anchor: 'end' });
    D.forEach(([n, d], i) => { const y = y0 + 46 + i * 52; if (!i) f.rect(rx + 8, y + 2, rw - 16, 48, { r: 10, fill: C.zone }); else if (i > 1) f.line(rx + 18, y, rx + rw - 18, y, { tone: 'line', w: 0.7 }); f.text(rx + 18, y + 31, n, { size: 14.5, weight: i ? 400 : 600 }); f.text(rx + rw - 18, y + 31, num(nowOf(d)), { size: i ? 14.5 : 17, weight: i ? 400 : 600, anchor: 'end' }); });
    f.line(rx + 18, y0 + 372, rx + rw - 18, y0 + 372); f.text(rx + 18, y0 + 400, 'Outside', { size: 14.5 }); f.text(rx + rw - 18, y0 + 400, '420', { size: 14.5, anchor: 'end' }); f.text(rx + 18, y0 + 428, '6 °C, light wind', { size: 13, fill: C.mut });
    // 曲线
    const cx = rx + rw + 14, cw = 440, ch = 340; card(cx, y0, cw, ch);
    f.text(cx + 22, y0 + 32, 'Bedroom', { size: 15, weight: 600 }); f.text(cx + 20, y0 + 84, num(cur), { size: 48, weight: 600, spacing: '-0.02em' }); f.text(cx + 24 + tw(num(cur), 48, 600) * 0.95, y0 + 84, 'ppm', { size: 16, weight: 600 }); f.text(cx + cw - 22, y0 + 32, 'CO₂, last 24 hours', { size: 13, fill: C.mut, anchor: 'end' });
    const x = linear(T0, T1, cx + 22, cx + cw - 52), y = linear(400, 2000, y0 + 300, y0 + 112);
    [500, 1000, 1500, 2000].forEach(v => { f.line(cx + 22, y(v), cx + cw - 52, y(v), { tone: v === 1000 ? 'gray' : 'line', w: v === 1000 ? 1.2 : 0.8 }); f.text(cx + cw - 16, y(v) + 4.5, num(v), { size: 12.5, fill: C.mut, anchor: 'end' }); });
    D.slice(1).forEach(([, d]) => f.path(pathOf(d, x, y), { tone: 'gray', w: 1.3 }));
    f.path(pathOf(bed, x, y), { tone: 'blue', w: 3 }); f.circle(x(T1), y(bed.at(-1)[1]), 5, { fill: C.blue });
    [9, 13, 17, 21, 25, 29].forEach(t => f.text(x(t), y0 + 324, `${t % 24}:00`, { size: 12.5, fill: C.mut, anchor: 'middle' }));
    // 三个小格
    const sy = y0 + ch + 14, sh = bh - ch - 14, sW = (cw - 28) / 3; [['Temperature', '20.8', '°C'], ['Humidity', '47', '%'], ['PM2.5', '6', 'µg/m³']].forEach(([l, v, u], i) => { const px = cx + i * (sW + 14); card(px, sy, sW, sh); f.text(px + 18, sy + 32, l, { size: 13.5, fill: C.mut }); f.text(px + 17, sy + 74, v, { size: 30, weight: 600 }); f.text(px + 22 + tw(v, 30, 600), sy + 74, u, { size: 14, fill: C.mut }); });
    // 提醒
    const ax = cx + cw + 14, aw = X + W - 16 - ax; card(ax, y0, aw, bh); f.text(ax + 18, y0 + 30, 'Alerts', { size: 15, weight: 600 });
    [[hm(cross), 'Bedroom passed 1,000 ppm', 'still above it'], ['22:10', 'Monitor in the study is at 18%', 'charge it this week'], ['19:05', 'Dust from the kitchen, 40 min', 'cooking, now clear'], ['7:00', 'Bedroom window opened', 'fresh within the hour']].forEach(([t, a, b], i) => { const yy = y0 + 54 + i * 96; if (i) f.line(ax + 18, yy, ax + aw - 18, yy, { tone: 'line', w: 0.7 }); f.text(ax + 18, yy + 24, t, { size: 13, fill: C.mut }); const e = f.para(ax + 18, yy + 45, aw - 32, a, { size: 14, weight: 600, lh: 19 }); f.text(ax + 18, e + 20, b, { size: 13, fill: C.mut }); });
  },
},
];
