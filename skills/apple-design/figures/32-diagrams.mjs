// 架构和流程:最常画、也最容易画成一堆方框的那些。
import { C, tw, linear } from '../scripts/figkit.mjs';
import { laptop, person, iso, rr, circ, mat } from './_props.mjs';

const r1 = v => Math.round(v * 10) / 10, sum = a => a.reduce((s, v) => s + v, 0);
/** 固定种子的随机数,每次重画都一样。 */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** 折线带圆角的 path。arrow() 只画细线,路、轨道、水管要自己描几遍,用这个。 */
const bend = (pts, r = 20) => pts.map(([x, y], i) => {
  if (!i || i === pts.length - 1) return `${i ? 'L' : 'M'}${r1(x)},${r1(y)}`;
  const a = pts[i - 1], b = pts[i + 1], la = Math.hypot(x - a[0], y - a[1]), lb = Math.hypot(b[0] - x, b[1] - y), k = Math.min(r, la / 2, lb / 2);
  return `L${r1(x + (a[0] - x) / la * k)},${r1(y + (a[1] - y) / la * k)} Q${r1(x)},${r1(y)} ${r1(x + (b[0] - x) / lb * k)},${r1(y + (b[1] - y) / lb * k)}`;
}).join(' ');
/** 数据库圆柱:中线 x,顶 y,宽 w,高 h,n 道箍。c 是三个颜色:身、顶、线。 */
const drum = (f, x, y, w, h, c, n = 2) => {
  const e = Math.min(w * .16, 16), a = x - w / 2, b = x + w / 2, arc = v => `M${r1(a)},${r1(v)} A${r1(w / 2)},${r1(e)} 0 0 0 ${r1(b)},${r1(v)}`;
  f.path(`M${r1(a)},${r1(y + e)} V${r1(y + h - e)} A${r1(w / 2)},${r1(e)} 0 0 0 ${r1(b)},${r1(y + h - e)} V${r1(y + e)} Z`, { fill: c[0] });
  for (let i = 1; i <= n; i++) f.path(arc(y + e + (h - e * 2) * i / (n + 1)), { stroke: c[2], w: 1.4 });
  f.path(`M${r1(a)},${r1(y + e)} A${r1(w / 2)},${r1(e)} 0 1 1 ${r1(b)},${r1(y + e)} A${r1(w / 2)},${r1(e)} 0 1 1 ${r1(a)},${r1(y + e)} Z`, { fill: c[1] });
};

export default [
{
  name: 'architecture', w: 1120, h: 664,
  aria: 'A four-layer application drawn as a building in section, each floor as tall as the time a request spends there; a line runs from a laptop down through the rooms it uses, dips into the database four times and climbs back, and the database room is the accent',
  tag: { en: 'Layered architecture · one request walks the building', zh: '分层架构 · 让一个请求真的走一遍' },
  cap: { en: 'Four layers, but each floor is as tall as the time spent on it, and one real request is walked through. Rooms it uses are in full colour, the rest stay pale. Swap the names and the milliseconds, and the heights, the title and the total follow. {Accent} is the room to fix first.', zh: '还是四层，但每一层的高度就是请求在那里花的时间，再让一个真的请求从上到下走一遍。用到的房间上足颜色，没用到的留浅色。换掉名字和毫秒数，层高、标题、合计都跟着变。{强调}色是最该先改的那间。' },
  draw(f) {
    // 每层:名字、一句说明、毫秒、颜色、房间 [名字, 占几列, 走不走到]
    const trips = 4, trip = 30, F = [
      ['Interface', 'what people touch', 20, 'teal', [['Web', 1, 1], ['Mobile', 1], ['Command line', 1], ['Partner API', 1]]],
      ['Application', 'who may do what', 26, 'sand', [['Router', 1, 1], ['Guard', 1, 1], ['Orchestrator', 1], ['Gateway', 1]]],
      ['Domain', 'the business rules', 34, 'plum', [['Identity', 1], ['Catalog', 1, 1], ['Billing', 1, 1], ['Reporting', 1]]],
      ['Data', 'where it is kept', trips * trip, 'sage', [['Files', 1], ['Database', 2, 2], ['Queue', 1]]]];
    const all = sum(F.map(l => l[2])), X0 = 164, W = 832, cw = W / 4, k = 2.28, top = 176; let y = top;
    f.title(`Opening one order takes ${all} ms, and ${trips * trip} of them are ${['', 'one', 'two', 'three', 'four', 'five'][trips]} trips to the database`, 'floor height is time spent on that layer; example timings');
    const Y = F.map(l => { const a = y; y += l[2] * k; return a; }), H = F.map(l => l[2] * k), bot = y;
    F.forEach(([n, s, ms, c, rooms], i) => {
      let x = X0; const pale = f.mix(c + 'T', c, .12);
      rooms.forEach(([t, span, hit]) => { const w = cw * span, on = hit === 2 ? 'blue' : hit ? c : pale; f.rect(x + 1.5, Y[i] + 1.5, w - 3, H[i] - 3, { r: 5, fill: on }); if (hit !== 2) f.text(x + 16, Y[i] + (i === 3 ? 34 : 22), t, { size: i === 3 ? 18 : 15, weight: 600, fill: hit ? C.ink : C[c + 'D'] }); x += w; });
      const m = Y[i] + (i === 3 ? 32 : H[i] / 2 + 1); f.text(24, m - 1, n, { size: 16, weight: 600 }); f.text(24, m + 16, s, { size: 13, fill: C.mut });
      f.text(X0 + W + 14, m + 5, ms, { size: i === 3 ? 34 : 20, weight: 600, fill: i === 3 ? C.blue : C.ink }); f.text(X0 + W + 18 + tw(ms, i === 3 ? 34 : 20, 600) * .97, m + 5, 'ms', { size: 14, fill: i === 3 ? C.blue : C.mut, weight: i === 3 ? 600 : 400 });
    });
    // 没走到的两间:货架和排队的信封,只用本层的浅色
    const g = f.mix('sageT', 'sage', .55), g2 = f.mix('sageT', 'sage', .85), by = Y[3] + 66;
    for (let r = 0; r < 4; r++) { const sy = by + r * 48 + 34; f.rect(X0 + 18, sy, cw - 36, 4, { r: 2, fill: g2 }); for (let j = 0; j < 9; j++) { const h = [26, 20, 29, 23, 17, 27, 22, 25, 19][(j * 4 + r * 5) % 9]; if ((j + r * 2) % 7) f.rect(X0 + 24 + j * 18, sy - h, 13, h, { r: 2, fill: g }); } }
    const qx = X0 + cw * 3 + 18; for (let r = 0; r < 5; r++) { const ey = by + 8 + r * 36, ex = qx + (r % 2) * 14; f.rect(ex, ey, 128, 27, { r: 4, fill: g }); f.path(`M${ex + 6},${ey + 5} L${ex + 64},${ey + 18} L${ex + 122},${ey + 5}`, { tone: g2, w: 2 }); }
    // 圆柱,每去一次都扎到它顶面
    const dx = X0 + cw * 2, dh = 112, dy = bot - dh - 18; drum(f, dx, dy, cw * 2 - 56, dh, [f.mix('blue', '#ffffff', .8), C.white, f.mix('blue', '#ffffff', .45)], 2);
    // 一个请求:下去、扎几次、回来。去和回走同样几间房
    const xa = X0 + cw - 46, xb = X0 + cw + 94, xc = X0 + cw + 176, xd = X0 + cw * 3 - 34, y2 = Y[1] + 47, y3 = Y[2] + H[2] - 24, y4 = Y[3] + 66, dip = dy + 15, gap = (xd - xb - 26) / (trips - 1);
    const way = [[xa, 158], [xa, y2], [xb, y2], [xb, dip]]; for (let i = 0; i < trips; i++) { const u = xb + i * gap + 26; way.push([u, dip]); if (i < trips - 1) way.push([u, y4], [u + gap - 26, y4], [u + gap - 26, dip]); }
    way.push([xd, y3], [xc, y3], [xc, y2 - 16], [xa + 20, y2 - 16], [xa + 20, 170]);
    f.path(bend(way, 9), { tone: C.white, w: 7 }); f.flow(way, { tone: 'ink', w: 3, r: 9, head: false }); f.path(`M${xa + 20},161 l8,12 h-16 Z`, { fill: C.ink });
    f.text(xb + 34, Y[3] + 35, 'Database', { size: 20, weight: 600, fill: C.white });
    f.pill(dx, dy + 67, `${trips} × ${trip} ms, one after another`, { tone: 'white', size: 14.5, weight: 600, h: 30 });
    laptop(f, xa + 10, 160, 104, (x, y, w, h) => { f.rect(x + 8, y + 8, w * .5, 6, { r: 3, fill: 'silicon' }); [0, 1, 2].forEach(i => f.rect(x + 8, y + 20 + i * 9, w - 16, 5, { r: 2.5, fill: i === 1 ? 'tealT' : 'zone2' })); });
    f.text(xa + 84, 124, 'Open one order', { size: 16, weight: 600 }); f.text(xa + 84, 143, `${sum(F.flatMap(l => l[4].map(q => q[2] ? 1 : 0)))} of ${sum(F.map(l => l[4].length))} rooms are used`, { size: 13.5, fill: C.mut });
  },
},
{
  name: 'flow', w: 1120, h: 576,
  aria: 'An order drawn as a road: four stops along a straight road and one diamond road sign where it divides; the branch for out of stock winds back through three days and rejoins the road at the start, and that branch is the accent',
  tag: { en: 'Flow with a decision · the diamond is a real fork', zh: '带判断的流程 · 菱形就是岔路口' },
  cap: { en: 'Steps are stops on a road and the decision is the road sign where it divides, so nobody has to know what a diamond means. Every stop carries its time, the title adds them up, and the {accent} road shows what one “no” costs. Change the stops and the sums follow.', zh: '每一步是路边的一站，判断就是岔路口那块菱形路牌，不用先学流程图符号。每站写着花多久，标题里的数是加出来的；{强调}色那条岔路，就是一个「没有」要付出的代价。换掉站名和时间，合计自己会变。' },
  draw(f) {
    // 站:[名字, 说明, 秒, 图标, x]
    const S = [['Order', 'on the phone', 60, 'phone', 116], ['Check', 'address, payment', 10, 'shield', 420], ['Charge', 'card on file', 20, 'coin', 792], ['Ship', 'pick, pack, load', 150, 'box', 956]], total = sum(S.map(s => s[2])), days = 3, no = 8, y0 = 236, xq = 606, w = 46;
    const num = v => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][v] || v, dur = s => s < 60 ? `${s} s` : `${r1(s / 60)} min`;
    f.title(`One question splits ${num(r1(total / 60))} minutes from ${num(days)} days`, 'an order going through a small shop; example times');
    const grey = f.shade('silicon', .22), road = (d, c) => { f.path(d, { tone: c, w, cap: 'butt' }); f.path(d, { tone: C.white, w: 2, dash: '14 13', cap: 'butt' }); };
    // 岔路先画,主路压在上面
    const ya = 372, yb = 492, xr = 1050, xl = 268; road(bend([[xq, y0], [xq, ya], [xr, ya], [xr, yb], [xl, yb], [xl, y0]], 44), 'blue');
    f.circle(47, y0, w / 2, { fill: grey }); road(`M46,${y0} H1068`, grey); f.path(`M1067,${y0 - w / 2} L1096,${y0} L1067,${y0 + w / 2} Z`, { fill: grey });
    // 路面上的箭头
    const tip = (x, y, a) => f.raw(`<path transform="translate(${x},${y}) rotate(${a})" d="M-9,-7 L7,0 L-9,7 L-5,0 Z" fill="${C.white}"/>`);
    const patch = (x, y, c, v) => f.rect(x - (v ? 3 : 15), y - (v ? 15 : 3), v ? 6 : 30, v ? 30 : 6, { fill: c });
    [[342, y0, 0, grey], [702, y0, 0, grey], [xq, 306, 90, 'blue'], [xl, 330, -90, 'blue']].forEach(([x, y, a, c]) => { patch(x, y, c, a); tip(x, y, a); });
    // 四站:白牌立在路上
    S.forEach(([n, s, t, ic, x], i) => {
      f.circle(x, y0, 31, { fill: C.white, stroke: C.ink, sw: 2.5 }); f.icon(ic, x - 15, y0 - 15, { size: 30, tone: 'ink' });
      f.text(x, y0 - 78, n, { size: 18, weight: 600, anchor: 'middle' }); f.text(x, y0 - 58, s, { size: 13.5, fill: C.mut, anchor: 'middle' }); f.text(x, y0 + 56, dur(t), { size: 16, weight: 600, anchor: 'middle' });
    });
    // 岔路口的路牌
    const R = 66, py = y0 - 76; f.line(xq, y0 - 22, xq, py + R - 4, { tone: 'mut', w: 5 }); f.raw(`<g transform="rotate(45 ${xq} ${py})">`); f.rect(xq - R / 1.414, py - R / 1.414, R * 1.414, R * 1.414, { r: 8, fill: 'sand', stroke: C.ink, sw: 2.5 }); f.raw('</g>'); f.text(xq, py + 6, 'In stock?', { size: 16.5, weight: 600, anchor: 'middle' });
    f.text(xq + 38, y0 - 34, 'yes', { size: 16, weight: 600 }); f.text(xq + 36, 330, 'no', { size: 17, weight: 600, fill: C.blue }); f.text(xq + 62, 330, `${no} orders in 100`, { size: 14, fill: C.mut });
    // 岔路上的三天:一天一块里程牌
    const D = [['Tell the customer', 'chat', 742, ya], ['Ask the supplier', 'truck', 912, ya], ['Wait', 'clock', 706, yb], ['Put it on the shelf', 'warehouse', 392, yb]];
    D.forEach(([n, ic, x, y]) => { f.circle(x, y, 25, { fill: C.white, stroke: C.blue, sw: 2.5 }); f.icon(ic, x - 12, y - 12, { size: 24, tone: 'blue' }); f.text(x, y + 45, n, { size: 14.5, weight: 600, anchor: 'middle' }); });
    for (let i = 1; i <= days; i++) { const x = [880, 552, xl][i - 1], v = i === days; f.pill(x, v ? 418 : yb, `day ${i}`, { tone: 'white', size: 14, weight: 600, h: 26 }); }
    f.text(xl - 40, 330, 'back to Check', { size: 15, weight: 600, anchor: 'end' }); f.text(xl - 40, 350, 'as if it were new', { size: 13.5, fill: C.mut, anchor: 'end' });
  },
},
{
  name: 'sequence', w: 1120, h: 700,
  aria: 'A sequence diagram drawn to a time scale: a request passes from a browser through a gateway and a worker to a database, then words stream back one at a time and appear down the left edge; the first word, at 0.42 seconds, is the accent',
  tag: { en: 'Sequence diagram · to scale, so waiting has a length', zh: '时序图 · 竖着按真实时间画，等多久看得见' },
  cap: { en: 'An ordinary sequence diagram puts every arrow the same distance apart. This one keeps a time scale, so a wait is as long as it feels and an arrow leans by the time it spends on the wire. Lanes are solid while working and pale while waiting. {Accent} is the first word reaching the reader.', zh: '普通的时序图，箭头一条接一条等距排着。这张竖着按真实时间画：等得久就长，箭头斜多少就是路上花了多少。泳道实色是在干活，浅色是在等。{强调}色是第一个字到读者眼前的那一刻。' },
  draw(f) {
    // 毫秒:谁先谁后都从这几个数推出来
    const net = 40, auth = 20, hop = 5, prep = 8, db = 12, think = 284, each = 54, words = 'Your order left the warehouse this morning. It should reach you on Thursday, before noon.'.split(' ');
    const t1 = net, t2 = t1 + auth, t3 = t2 + hop, t4 = t3 + prep, t5 = t4 + 3, t6 = t5 + db, t7 = t6 + 3, first = t7 + think, out = i => first + i * each, land = i => out(i) + hop + net, end = land(words.length - 1), s2 = v => (v / 1000).toFixed(2);
    f.title(`Streaming shows the first word at ${s2(land(0))} s; without it you would wait ${s2(end)}`, 'one question to an assistant, drawn to scale from top to bottom; example timings');
    const L = [['Browser', 'the reader', 226], ['Gateway', 'checks, passes on', 488], ['Worker', 'runs the model', 750], ['Database', 'keeps the record', 984]], X = L.map(l => l[2]), Y = linear(0, end, 186, 664), b = 11;
    // 台头:四样东西
    const hy = 126; laptop(f, X[0] - 44, hy + 20, 62, (x, y, w, h) => { f.rect(x + 5, y + 5, w - 10, 4, { r: 2, fill: 'teal' }); f.rect(x + 5, y + 13, w - 20, 4, { r: 2, fill: 'zone2' }); });
    f.path(`M${X[1] - 60},${hy + 20} V${hy - 4} a24,24 0 0 1 48,0 V${hy + 20} h-12 V${hy - 3} a12,12 0 0 0 -24,0 V${hy + 20} Z`, { fill: 'sand' }); f.rect(X[1] - 48, hy + 3, 24, 5, { r: 2, fill: f.shade('sand', -.25) });
    f.rect(X[2] - 60, hy - 24, 48, 44, { r: 5, fill: 'silicon' }); [0, 1, 2].forEach(i => { f.rect(X[2] - 55, hy - 18 + i * 12, 38, 8, { r: 2, fill: f.shade('silicon', .22) }); f.circle(X[2] - 50, hy - 14 + i * 12, 1.8, { fill: 'sage' }); });
    drum(f, X[3] - 36, hy - 24, 46, 46, ['mist', f.shade('mist', .4), f.shade('mist', .5)], 2);
    L.forEach(([n, s, x]) => { f.text(x + 2, hy - 2, n, { size: 17, weight: 600 }); f.text(x + 2, hy + 17, s, { size: 13, fill: C.mut }); });
    // 时间刻度
    [0, 200, 400, 600, 800, 1000].forEach(t => { f.line(24, Y(t), 60, Y(t), { tone: 'rail', w: 1 }); f.line(X[0], Y(t), 1096, Y(t), { tone: 'line', w: .8 }); f.text(24, Y(t) - 5, t ? `${(t / 1000).toFixed(1)} s` : '0', { size: 12.5, fill: C.mut }); });
    // 泳道:浅的是等,实的是忙
    const lane = (i, a, z, c, o = {}) => f.rect(X[i] - b, Y(a), b * 2, Y(z) - Y(a), { r: Math.min(5, (Y(z) - Y(a)) / 2), fill: c, ...o });
    X.forEach((x, i) => f.line(x, Y(0) - 16, x, Y(end) + 14, { tone: 'rail', w: 1.2, dash: '3 5' }));
    lane(0, 0, land(0), C.tint, { stroke: C.blue }); lane(0, land(0), end, 'teal'); lane(1, t1, end - net, 'sandT'); lane(1, t1, t2, 'sand'); lane(2, t3, first, 'plum'); lane(2, first, out(words.length - 1), f.shade('plum', .3)); lane(3, t5, t6, 'mist');
    // 箭头
    const go = (i, a, j, z, o) => { const d = Math.sign(X[j] - X[i]); f.arrow([[X[i] + d * b, Y(a)], [X[j] - d * (b + 2), Y(z)]], { tone: 'ink', ...o }); };
    const say = (i, j, y, t, o = {}) => f.text((X[i] + X[j]) / 2, y, t, { size: 14.5, weight: 600, anchor: 'middle', ...o });
    words.forEach((_, i) => { if (i) { go(2, out(i), 1, out(i) + hop, { tone: 'plum', w: 1.3 }); go(1, out(i) + hop, 0, land(i), { tone: 'plum', w: 1.3 }); } });
    go(0, 0, 1, t1); go(1, t2, 2, t3); go(2, t4, 3, t5); go(3, t6, 2, t7, { tone: 'mut', dash: true });
    say(0, 1, Y(0) - 6, 'POST /messages'); say(1, 2, Y(t2) - 8, 'schedule(run)'); say(2, 3, Y(t4) - 8, 'INSERT run'); say(2, 3, Y(t7) + 18, `saved, ${db} ms`, { weight: 400, size: 13.5, fill: C.mut });
    go(2, first, 1, first + hop, { tone: 'blue', w: 3 }); go(1, first + hop, 0, land(0), { tone: 'blue', w: 3 });
    say(0, 1, Y(first) - 2, '200 OK, event stream', { fill: C.blue }); say(1, 2, Y(first) - 10, 'first word', { fill: C.blue });
    // 右边:这段时间在干嘛
    f.text(X[2] + 24, Y((t7 + first) / 2) + 12, 'reading the question', { size: 15, weight: 600, fill: C.plumD }); f.text(X[2] + 24, Y((t7 + first) / 2) + 31, `${think} ms before a single word`, { size: 13.5, fill: C.mut });
    f.text(X[2] + 24, Y(out(6)) + 4, 'writing the answer', { size: 15, weight: 600, fill: C.plumD }); f.text(X[2] + 24, Y(out(6)) + 23, `one word every ${each} ms`, { size: 13.5, fill: C.mut });
    // 左边:读者看到的字,落在它到达的那一刻
    words.forEach((w, i) => f.text(X[0] - 22, Y(land(i)) + 5, w, { size: i ? 15.5 : 20, weight: 600, anchor: 'end', fill: i ? C.ink : C.blue }));
    f.text(X[0] - 22, Y(land(0) / 2) - 4, s2(land(0)) + ' s', { size: 26, weight: 600, anchor: 'end', fill: C.blue }); f.text(X[0] - 22, Y(land(0) / 2) + 15, 'nothing on screen', { size: 13, anchor: 'end', fill: C.mut });
  },
},
{
  name: 'state-machine', w: 1120, h: 612,
  aria: 'The states of a job drawn as a small railway: Idle, Running and Done on the main line, a loop above Running for Paused, a switch below it for errors that leads to Failed and a long way back to Idle; the pause loop is the accent and there is no track from Paused to Done',
  tag: { en: 'State machine · stations and one-way track', zh: '状态机 · 画成站台和单行轨道' },
  cap: { en: 'A state is a station and an event is a piece of one-way track, so what cannot happen is as visible as what can: where there is no rail, there is no way through. The train stands on the state the job is in now. {Accent} is the only way out of Paused.', zh: '状态是站台，事件是一段单行轨道，于是「不可能发生」和「可能发生」一样看得见：没铺轨的地方就是过不去。火车停在哪一站，任务现在就是哪个状态。{强调}色是离开 Paused 的唯一一条路。' },
  draw(f) {
    const tries = 2, y0 = 306, yp = 124, ye = 452, yr = 564;
    f.title('No track runs from Paused to Done: a paused job has to run again', 'the life of one job; five states, every event a stretch of one-way track');
    // 一段轨道:枕木、两根钢轨,按圆角折线取点再往两边偏
    const samp = (pts, r) => { const q = []; pts.forEach((p, i) => { if (!i || i === pts.length - 1) return q.push(p); const a = pts[i - 1], b = pts[i + 1], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, la / 2, lb / 2), s = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], e = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]; for (let j = 0; j <= 14; j++) { const t = j / 14, u = 1 - t; q.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); } }); return q; };
    const side = (q, d) => q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
    const track = (pts, c, r = 46) => { const q = samp(pts, r); f.poly(q, { tone: c === 'blue' ? f.mix('blue', C.page, .62) : f.mix('wood', C.page, .15), w: 20, dash: '4 9', cap: 'butt' }); [-5.5, 5.5].forEach(d => f.poly(side(q, d), { tone: c, w: c === 'blue' ? 3 : 2.4 })); };
    const way = (x, y, a, c = 'ink') => f.raw(`<path transform="translate(${x},${y}) rotate(${a})" d="M-7,-8.5 L8,0 L-7,8.5 Z" fill="${C[c]}" stroke="${C.page}" stroke-width="2.5" stroke-linejoin="round"/>`);
    const steel = f.mix('silicon', C.page, .2), xs = 668, xb = 392;
    // 先远后近:回 Idle 的长线、出错、重试、暂停、主线
    track([[xs - 40, y0], [xs, y0], [xs, ye], [1046, ye], [1046, yr], [70, yr], [70, y0], [110, y0]], steel); track([[xs, y0 + 40], [xs, ye], [xb, ye], [xb, y0], [xb + 40, y0]], steel);
    f.path(`M${xs},${yp} H902 Q952,${yp} 952,${yp + 50} V${y0 - 94}`, { tone: 'rail', w: 2, dash: '2 8' });
    track([[24, y0], [1072, y0]], steel); track([[xs - 60, y0], [xs, y0], [xs, yp], [xb, yp], [xb, y0], [xb + 60, y0]], 'blue');
    f.rect(1072, y0 - 17, 10, 34, { r: 2, fill: C.ink }); f.rect(1082, y0 - 12, 8, 24, { r: 2, fill: C.rail });
    // 站台:side 是站台在轨道哪边
    const stop = (x, y, n, s, c, up, w = 148) => { f.rect(x - w / 2, up ? y - 40 : y + 18, w, 22, { r: 5, fill: c }); for (let i = 0; i < 5; i++) f.rect(x - w / 2 + 14 + i * (w - 28 - 16) / 4, up ? y - 33 : y + 25, 16, 8, { r: 2, fill: f.shade(c, .45) }); f.text(x, up ? y - 71 : y + 64, n, { size: 19, weight: 600, anchor: 'middle' }); f.text(x, up ? y - 51 : y + 83, s, { size: 13.5, fill: C.mut, anchor: 'middle' }); };
    stop(212, y0, 'Idle', 'waiting for a job', 'mist', true); stop(530, y0, 'Running', 'working through the steps', 'teal', false); stop(952, y0, 'Done', 'end of the line', 'sage', true); stop(530, yp, 'Paused', 'someone pressed hold', 'sand', false); stop(866, ye, 'Failed', 'out of tries', 'rose', false);
    // 火车停在 Running
    [0, 1, 2].forEach(i => { const x = 474 + i * 38; f.path(i === 2 ? `M${x},${y0 - 9} h20 q15,1 15,9 q0,8 -15,9 h-20 q-3,0 -3,-3 v-12 q0,-3 3,-3 Z` : `M${x},${y0 - 9} h32 q3,0 3,3 v12 q0,3 -3,3 h-32 q-3,0 -3,-3 v-12 q0,-3 3,-3 Z`, { fill: C.ink }); f.rect(x + 4, y0 - 3.5, i === 2 ? 14 : 24, 7, { r: 2, fill: f.shade('teal', .3) }); });
    // 方向和事件
    way(320, y0, 0); way(800, y0, 0); way(xs, 214, -90, 'blue'); way(xb, 214, 90, 'blue'); way(xs, 372, 90); way(xb, 372, -90); way(748, ye, 0); way(530, ye, 180); way(1046, 508, 90); way(560, yr, 180); way(70, 436, -90); way(98, y0, 0);
    const ev = (x, y, t, s, a, c) => { f.text(x, y, t, { size: 15.5, weight: 600, anchor: a, fill: c || C.ink }); if (s) f.text(x, y + 18, s, { size: 13.5, fill: C.mut, anchor: a }); };
    ev(320, y0 - 24, 'start', '', 'middle'); ev(800, y0 - 24, 'success', '', 'middle'); ev(xs + 24, 219, 'pause', '', 'start', C.blue); ev(xb - 24, 219, 'resume', '', 'end', C.blue); ev(xs + 24, 377, 'error', '', 'start'); ev(xb - 24, 372, 'try again', `first ${tries} errors`, 'end'); ev(560, yr - 24, 'reset', '', 'middle');
    f.text(24, y0 - 24, 'new job', { size: 14, fill: C.mut }); f.path(`M806,${yp - 8} l16,16 M822,${yp - 8} l-16,16`, { tone: 'ink', w: 2.6 }); f.text(814, yp + 34, 'no track here', { size: 15, weight: 600, anchor: 'middle' });
  },
},
{
  name: 'hierarchy', w: 1120, h: 668,
  aria: 'A coordinator at a desk with four single sheets, above four helpers each beside a tall stack of paper; stack height is the number of pages read, and the four single pages handed up are the accent',
  tag: { en: 'Coordinator and helpers · who reads what', zh: '协调者和帮手 · 谁读了多少' },
  cap: { en: 'An org chart shows who reports to whom; this one shows what moves. One question goes down each line, a stack of reading stays at the bottom, one page comes back up. That is why the work is split: the desk at the top never fills. Stack height is counted from the page numbers.', zh: '组织图只说谁归谁管，这张画的是有什么在来回走：每条线下去一个问题，一摞材料留在下面，上来一页答案。分工图的就是这个，最上面那张桌子永远堆不满。纸摞的高度按页数算。' },
  draw(f) {
    const H = [['Search the web', '“What do others charge?”', 148, 'teal'], ['Search our files', '“What did we promise?”', 96, 'teal'], ['Count the orders', '“How many asked for it?”', 104, 'plum'], ['Read the code', '“What would break?”', 64, 'plum']], all = sum(H.map(h => h[2])), n = H.length, R = rng(4), num = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
    f.title(`${num[n][0].toUpperCase() + num[n].slice(1)} helpers read ${all} pages so that the desk upstairs holds ${num[n]}`, 'a coordinator answering “should we ship to Canada?”; stack height is pages read, example run');
    const cw = 268, X = i => 24 + cw * i + cw / 2, yd = 560, ty = 232, k = 1.12, sheet = (x, y, w, h, o = {}) => { f.rect(x, y, w, h, { r: 3, fill: C.white, stroke: 'blue', sw: 1.8, ...o }); for (let j = 0; j < Math.floor((h - 10) / 7); j++) f.rect(x + 6, y + 7 + j * 7, (w - 12) * [1, .8, .92, .6][j % 4], 2.6, { r: 1.3, fill: f.mix('blue', '#ffffff', .45) }); };
    // 桌子
    const desk = (x, y, w, h = 12) => { f.rect(x - w / 2, y, w, h, { r: 3, fill: 'wood' }); f.rect(x - w / 2 + 12, y + h, 8, 26, { fill: f.shade('wood', -.12) }); f.rect(x + w / 2 - 20, y + h, 8, 26, { fill: f.shade('wood', -.12) }); };
    // 问题下去、答案上来
    H.forEach(([, q, p], i) => {
      const x = X(i), d = i < n / 2 ? -1 : 1, a = 560 + (i - (n - 1) / 2) * 80, up = x + 54, ym = 284 + (n / 2 - .5 - Math.abs(i - (n - 1) / 2)) * 36, g = d * 18;   // 灰线走外圈,两条不打架
      f.arrow([[a + g, ty + 42], [a + g, ym - 9], [up + g, ym - 9], [up + g, 418]], { tone: 'gray', r: 16, w: 1.8 }); f.arrow([[up, 392], [up, ym + 9], [a, ym + 9], [a, ty + 45]], { tone: 'blue', r: 14, w: 3.2 });
    });
    person(f, 640, ty, 132, 'l', { shirt: 'sand' }); desk(560, ty, 372); for (let i = 0; i < n; i++) f.path(`M${430 + i * 42},${ty} l8,-13 h30 l-8,13 Z`, { fill: C.white, tone: 'blue', w: 2 });
    f.text(350, ty - 60, 'Coordinator', { size: 19, weight: 600, anchor: 'end' }); f.text(350, ty - 38, 'plans, asks, puts it together', { size: 14, fill: C.mut, anchor: 'end' });
    f.text(772, ty - 60, `${n} pages`, { size: 26, weight: 600, fill: C.blue }); f.text(772, ty - 38, `${r1(n / all * 100)}% of what was read`, { size: 14, fill: C.mut });
    // 四个帮手和他们的纸摞
    H.forEach(([t, q, p, c], i) => {
      const x = X(i), sx = x - 74, m = Math.round(p / 4), sh = p * k / m; for (let j = 0; j < m; j++) f.rect(sx - 46 + (R() - .5) * 7, yd - (j + 1) * sh, 92, sh - .7, { r: 1, fill: j % 9 === 4 ? c : f.mix(c + 'T', c, .12 + R() * .25) });
      person(f, x + 52, yd, 108, 'l', { shirt: c, hair: i % 2 ? 'wood' : 'silicon' }); desk(x, yd, 244); sheet(x + 41, 392, 26, 34);
      f.text(sx, yd - p * k - 14, `${p} pages`, { size: 19, weight: 600, anchor: 'middle' });
      f.text(x - 122, yd + 60, t, { size: 16.5, weight: 600 }); f.text(x - 122, yd + 80, q, { size: 14, fill: C[c + 'D'] });
    });
  },
},
{
  name: 'timeline', w: 1120, h: 548,
  aria: 'Six versions of an app on one time axis: three shipped ones are flags on a single day, three planned ones are hills as wide as the time they could still land in; the hill for next year is twelve months wide and is the accent',
  tag: { en: 'Version timeline · how wide is the date', zh: '版本里程碑 · 这个日期有多宽' },
  cap: { en: 'Six dots on a line make “14 January” and “next year” look equally certain. Here a shipped version is a flag on its day and a planned one is a hill over every day it could still land. All hills have the same area, one release each, so a vaguer date spreads out and gets lower.', zh: '在一条线上点六个点，「1 月 14 日」和「明年」看着一样靠谱。这里发布过的版本是插在那一天的旗子，还没发布的是一座小山，盖住它可能落在的每一天。每座山面积一样，都是一个版本，日期说得越含糊，山就摊得越宽越矮。' },
  draw(f) {
    // 时间按月算,0 = 今年 1 月初。发布过的:[版本, 日子, 第几个月];没发布的:[版本, 说法, 从, 到]
    const done = [['0.9', '14 Jan', .45], ['1.0', '11 Mar', 2.35], ['1.5', '20 May', 4.63]], plan = [['2.0', 'Q3', 6, 9], ['2.5', 'Q4', 9, 12], ['3.0', 'next year', 12, 24]], now = 5.55, days = m => Math.round(m * 365 / 12);
    const X = linear(0, 24, 40, 1096), y0 = 326, peak = 47 * 12, last = plan.at(-1);
    f.title(`“Next year” is a release date ${days(last[3] - last[2])} days wide`, 'six versions of one app; a flag is a day that happened, a hill is every day a version could still land');
    // 小山:抬高的余弦,高度 = 面积 / 宽
    plan.forEach(([v, say, a, b], i) => { const h = peak / (b - a), q = Array.from({ length: 41 }, (_, j) => { const u = j / 40; return [X(a + (b - a) * u), y0 - h * (1 - Math.cos(2 * Math.PI * u)) / 2]; }), hot = i === plan.length - 1; f.poly([[X(a), y0], ...q, [X(b), y0]], { close: true, fill: hot ? 'blue' : f.grad('hill', [[0, 'sand'], [1, f.mix('sandT', 'sand', .35)]]) }); });
    const hill = (p, dy) => [X((p[2] + p[3]) / 2), y0 - peak / (p[3] - p[2]) + dy];
    plan.forEach((p, i) => { const [x, y] = hill(p, -36), hot = i === plan.length - 1; f.text(x, y, p[0], { size: 24, weight: 600, anchor: 'middle', fill: hot ? C.blue : C.ink }); f.text(x, y + 21, p[1], { size: 14.5, fill: hot ? C.blue : C.mut, weight: hot ? 600 : 400, anchor: 'middle' }); });
    // 时间轴
    f.line(24, y0, 1096, y0, { tone: 'ink', w: 2 }); for (let m = 0; m <= 24; m++) f.line(X(m), y0, X(m), y0 + (m % 12 ? 5 : 22), { tone: 'ink', w: 1.2 });
    [0, 3, 6, 9].forEach(m => f.text(X(m + .5), y0 + 21, ['Jan', '', '', 'Apr', '', '', 'Jul', '', '', 'Oct'][m], { size: 13, fill: C.mut, anchor: 'middle' })); [12, 15, 18, 21].forEach(m => f.text(X(m + .5), y0 + 21, ['Jan', 'Apr', 'Jul', 'Oct'][m / 3 - 4], { size: 13, fill: C.mut, anchor: 'middle' }));
    // 旗子
    done.forEach(([v, d, t]) => { const x = X(t), y = y0 - 142; f.line(x, y0, x, y, { tone: 'tealD', w: 2.4 }); f.path(`M${x},${y} h52 l-9,14 l9,14 h-52 Z`, { fill: 'teal' }); f.text(x + 8, y + 20, v, { size: 16, weight: 600 }); f.text(x + 7, y + 48, d, { size: 13, fill: C.mut }); });
    f.line(X(now), y0, X(now), y0 - 36, { tone: 'ink', w: 1.6 }); f.pill(X(now), y0 - 46, 'today', { tone: 'ink', size: 13.5, weight: 600, h: 26 });
    // 每个版本长什么样:一格一个功能。没发布的只有虚线
    const ph = 56, py = y0 + 46, app = (cx, n, real, hot) => { const h = ph * 2, x = cx - ph / 2; if (real) f.rect(x, py, ph, h, { r: 9, fill: C.dark }); f.rect(x + 3, py + 3, ph - 6, h - 6, { r: 7, fill: C.white, ...(real ? {} : { stroke: hot ? C.blue : C.sandD, sw: 1.6, dash: '4 4' }) }); for (let i = 0; i < n; i++) { const a = x + 9 + (i % 2) * 20, b = py + 14 + (i >> 1) * 19; f.rect(a, b, 17, 15, { r: 3, ...(real ? { fill: ['teal', 'plum', 'mist', 'rose'][(i * 3 + (i >> 1)) % 4] } : { fill: f.mix(hot ? 'blue' : 'sand', '#ffffff', .72) }) }); } };
    done.forEach(([, , t], i) => app(X(t) + (i ? 0 : 6), [2, 4, 6][i], true)); plan.forEach((p, i) => app(X((p[2] + p[3]) / 2), [8, 9, 10][i], false, i === 2));
    f.dim(X(last[2]) + 4, py + 56, X((last[2] + last[3]) / 2) - 40, py + 56, 'any day from here', { off: 0, tone: 'blue', size: 15, weight: 600 }); f.dim(X((last[2] + last[3]) / 2) + 40, py + 56, X(last[3]) - 2, py + 56, 'to here', { off: 0, tone: 'blue', size: 15, weight: 600 });
    f.text(24, 522, 'One tile is one feature. Dashed phones are plans.', { size: 13.5, fill: C.mut });
  },
},
{
  name: 'build-pipeline', w: 1120, h: 540,
  aria: 'A conveyor belt from a kernel configuration file to a bootable image: crates of object files and vmlinux are huge, objcopy drops most of vmlinux into a bin, and a small crate that includes the device tree is what the board boots, drawn as the accent',
  tag: { en: 'Kernel build · from .config to a bootable image', zh: '内核编译链 · 从 .config 到能启动的镜像' },
  cap: { en: 'Every tool is a machine on the belt and every file is a crate whose volume is its size. The load grows until vmlinux, then objcopy drops the names and debug info and gzip squeezes the rest. The device tree comes in on its own small belt and is packed last. {Accent} is all the board ever reads.', zh: '一个工具是一台机器，一个文件是一只箱子，体积就是文件大小。到 vmlinux 为止越来越重，然后 objcopy 把符号和调试信息扔掉，gzip 再压一道。设备树从自己那条小传送带上来，最后才装进去。{强调}色是板子真正读的全部。' },
  draw(f) {
    // 单位 MB,arm64、带调试信息的示例
    const Z = { cfg: .3, o: 620, elf: 310, img: 38, gz: 14, dtb: .06 }; Z.itb = Z.gz + Z.dtb; const K = 18, side = v => Math.max(7, K * Math.cbrt(v)), y0 = 326, mb = v => v >= 1 ? `${Math.round(v)} MB` : `${Math.round(v * 1000)} KB`;
    f.title(`The board boots ${Math.round(Z.itb)} MB of the ${Z.o} the compiler wrote`, 'make Image.gz dtbs, then mkimage; crate volume is file size, example sizes for arm64 with debug info on');
    // 一只箱子:正面、顶、侧。x 是左下角
    const box = (x, y, s, c, fn) => { const dx = s * .26, dy = s * .16, [t, r] = [f.shade(c, .3), f.shade(c, -.16)]; f.path(`M${r1(x)},${r1(y - s)} l${r1(dx)},${r1(-dy)} h${r1(s)} l${r1(-dx)},${r1(dy)} Z`, { fill: t }); f.path(`M${r1(x + s)},${r1(y - s)} l${r1(dx)},${r1(-dy)} v${r1(s)} l${r1(-dx)},${r1(dy)} Z`, { fill: r }); f.rect(x, y - s, s, s, { fill: c }); fn?.(x, y - s, s); };
    const belt = (x, w, y) => { f.rect(x, y, w, 18, { r: 9, fill: f.shade('silicon', .1) }); for (let i = 0, n = Math.floor((w - 18) / 26); i <= n; i++) f.circle(x + 9 + i * (w - 18) / n, y + 9, 5, { fill: 'metal' }); };
    // 机器:一台带名字的门,箱子从里面过
    const mach = (x, y, n, w, sub) => { const h = 86; f.rect(x, y - h, w, h, { r: 8, fill: f.shade('silicon', .02) }); f.rect(x + 7, y - 40, w - 14, 40, { r: 3, fill: C.dark }); f.circle(x + w - 11, y - h + 11, 3, { fill: 'sage' }); f.text(x + w / 2, y - h + 31, n, { size: 14, weight: 600, mono: true, fill: C.white, anchor: 'middle' }); if (sub) f.text(x + w / 2, y - h - 9, sub, { size: 13.5, fill: C.mut, anchor: 'middle' }); };
    belt(24, 1072, y0);
    const name = (cx, s, n, v, o = {}) => { f.text(cx + s * .13, y0 - s * 1.16 - 12, mb(v), { size: 17, weight: 600, anchor: 'middle', ...o }); f.text(cx, y0 + 40, n, { size: 14.5, weight: 600, mono: true, anchor: 'middle', ...o }); };
    const so = side(Z.o), se = side(Z.elf), si = side(Z.img), sg = side(Z.gz), sb = side(Z.itb), sd = side(Z.dtb), mw = { gcc: 58, ld: 50, objcopy: 82, gzip: 64, mkimage: 82 };
    let x = 34; const at = {}, put = (k, w, gap) => { at[k] = x; x += w + gap; };
    put('cfg', 40, 16); put('gcc', mw.gcc, 12); put('o', so * 1.26, 10); put('ld', mw.ld, 12); put('elf', se * 1.26, 10); put('objcopy', mw.objcopy, 12); put('img', si * 1.26, 10); put('gzip', mw.gzip, 12); put('gz', sg * 1.26, 10); put('mkimage', mw.mkimage, 14);
    // .config 是一张纸
    f.path(`M${at.cfg},${y0} v-40 h22 l10,10 v30 Z`, { fill: C.white, tone: C.mut, w: 1.4 }); [0, 1, 2].forEach(i => f.line(at.cfg + 6, y0 - 26 + i * 8, at.cfg + [22, 26, 19][i], y0 - 26 + i * 8, { tone: 'mut', w: 1.6 })); f.text(at.cfg - 10, y0 - 54, mb(Z.cfg), { size: 15, weight: 600 }); f.text(at.cfg - 10, y0 + 40, '.config', { size: 14.5, weight: 600, mono: true });
    const R = rng(3); box(at.o, y0, so, C.mist, (a, b, s) => { const n = 12, g = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f.rect(a + i * g + .6, b + j * g + .6, g - 1.2, g - 1.2, { fill: f.mix('mist', '#ffffff', [.08, .22, .36, .5][Math.floor(R() * 4)]) }); }); name(at.o + so / 2, so, '*.o', Z.o);
    const keep = Z.img / Z.elf; box(at.elf, y0, se, C.mist, (a, b, s) => { f.rect(a, b, s, s * (1 - keep), { fill: f.hatch({ tone: f.shade('mist', .5), bg: C.mist, gap: 8, key: 'dbg' }) }); f.rect(a, b + s * (1 - keep), s, s * keep, { fill: 'teal' }); f.pill(a + s / 2, b + s * .42, 'debug info', { tone: 'white', size: 13, h: 24, pad: 9 }); }); name(at.elf + se / 2, se, 'vmlinux', Z.elf);
    box(at.img, y0, si, C.teal); name(at.img + si / 2, si, 'Image', Z.img); box(at.gz, y0, sg, f.shade('teal', -.2)); name(at.gz + sg / 2 - 4, sg, 'Image.gz', Z.gz);
    mach(at.gcc, y0, 'gcc', mw.gcc, 'compile'); mach(at.ld, y0, 'ld', mw.ld, 'link'); mach(at.objcopy, y0, 'objcopy', mw.objcopy, 'strip'); mach(at.gzip, y0, 'gzip', mw.gzip, 'squeeze'); mach(at.mkimage, y0, 'mkimage', mw.mkimage, 'pack');
    // 扔掉的
    const ox = at.objcopy + mw.objcopy / 2, by = 474; f.arrow([[ox, y0 + 34], [ox, by - 52]], { tone: 'mut', w: 2 }); f.path(`M${ox - 44},${by - 44} h88 l-10,56 h-68 Z`, { fill: C.zone2, tone: C.rail, w: 1.6 }); f.rect(ox - 38, by - 44, 76, 14, { fill: f.hatch({ tone: f.shade('mist', .5), bg: C.mist, gap: 8, key: 'dbg' }) });
    f.text(ox - 58, by - 22, `${mb(Z.elf - Z.img)} left behind`, { size: 15, weight: 600, anchor: 'end' }); f.text(ox - 58, by - 3, 'keep vmlinux for reading crash dumps', { size: 13.5, fill: C.mut, anchor: 'end' });
    // 设备树的小传送带
    const mx = at.mkimage + mw.mkimage / 2, y2 = 474, d0 = ox + 92; belt(d0, mx - d0 - 24, y2); f.arrow([[mx - 40, y2 - 8], [mx, y2 - 8], [mx, y0 + 52]], { tone: 'sandD', w: 2.4, r: 16 });
    f.path(`M${d0 + 14},${y2} v-34 h19 l9,9 v25 Z`, { fill: C.white, tone: C.sandD, w: 1.4 }); [0, 1].forEach(i => f.line(d0 + 19, y2 - 18 + i * 8, d0 + 34 - i * 5, y2 - 18 + i * 8, { tone: 'sandD', w: 1.6 })); mach(d0 + 62, y2, 'dtc', 56, ''); f.rect(d0 + 140, y2 - sd - 4, sd + 4, sd + 4, { fill: 'sand', stroke: C.sandD }); f.text(d0 + 28, y2 + 38, '.dts', { size: 14.5, weight: 600, mono: true, anchor: 'middle' }); f.text(d0 + 146, y2 + 38, '.dtb', { size: 14.5, weight: 600, mono: true, anchor: 'middle' }); f.text(d0 + 146, y2 - 24, mb(Z.dtb), { size: 15, weight: 600, anchor: 'middle' });
    // 板子和它读的那一只
    const bx = x; f.path(`M${bx - 2},${y0} l22,-20 h${1096 - bx - 22} l-14,20 Z`, { fill: 'pcb' }); f.rect(bx - 2, y0, 1084 - bx, 6, { fill: f.shade('pcb', -.25) }); box(bx + 14, y0 - 6, sb, C.blue); f.text(bx + 14 + sb * .6, y0 - sb * 1.16 - 22, mb(Z.itb), { size: 22, weight: 600, fill: C.blue, anchor: 'middle' }); f.text(1096, y0 + 40, 'boot.itb', { size: 14.5, weight: 600, mono: true, fill: C.blue, anchor: 'end' });
  },
},
{
  name: 'function-flowchart', w: 1120, h: 632,
  aria: 'A driver probe function drawn as a stepped mountain: each step up on the left takes one resource, each step down on the right gives one back, and a tunnel at every height shows where a failure comes out; the tunnel for a failed interrupt request is the accent',
  tag: { en: 'Probe function · climb up, tunnel out, climb down', zh: 'probe 函数 · 一级级拿，出错就平着穿出去' },
  cap: { en: 'Height is how many resources the driver holds. Success climbs the left side to the flag. A failed step tunnels straight through at the height it had reached and comes out on the goto label that gives back exactly what is below it. The layers nest, which is why the labels run in reverse order. remove() walks the whole right side.', zh: '高度就是驱动手里拿着几样资源。成功的路从左边一级级爬到旗子。哪一步失败，就在它到达的那个高度平着穿过去，出口正好是那个 goto 标签，把下面几样还掉，不多也不少。资源一层套一层，所以标签的顺序和申请的顺序相反。remove() 走的是整个右坡。' },
  draw(f) {
    // 从下往上:[申请, 拿到什么, 颜色, 这一步失败时, 归还前的标签, 归还]
    const S = [
      ['devm_kzalloc()', 'driver memory', 'teal', 'NULL, −ENOMEM', 'return ret;', 'devm frees it'],
      ['ioremap()', 'register window', 'sand', 'NULL, −ENOMEM', 'err_unmap:', 'iounmap()'],
      ['request_irq()', 'interrupt line', 'plum', 'ret < 0, line is taken', 'err_irq:', 'free_irq()'],
      ['misc_register()', 'device node', 'sage', 'ret < 0', 'in remove() only', 'misc_deregister()']];
    const n = S.length, hot = 2, hh = 96, y0 = 598, L = i => 196 + i * 130, Q = i => 964 - i * 84, top = i => y0 - hh * i, walk = 16;
    f.title('A failed step comes out level, and gives back only what is below it', 'mydev_probe() in a platform driver; height is how many resources it holds');
    // 山:一层是一样资源,左边拿到,右边归还
    S.forEach(([, what, c], i) => { f.path(`M${L(i)},${top(i)} V${top(i + 1)} H${Q(i)} V${top(i)} Z`, { fill: c }); f.text((L(i) + Q(i)) / 2, top(i + 1) + 34, what, { size: 17, weight: 600, anchor: 'middle' }); });
    f.line(24, y0, 1096, y0, { tone: 'ink', w: 2 });
    // 隧道:在第 i 级台面上打穿第 i + 1 层
    S.forEach(([, , c, why], i) => { const y = top(i) - walk - 3, on = i === hot, a = L(i), b = Q(i); f.rect(a - 2, y - 14, b - a + 4, 28, { fill: f.mix(c, '#ffffff', .72) }); f.arrow([[a - 26, y], [b + (on ? 6 : 22), y]], { tone: on ? 'blue' : 'mut', w: on ? 4 : 1.8, dash: on ? undefined : '2 6', head: !on }); f.pill((a + b) / 2, y, why, { tone: on ? 'blue' : 'white', size: 13.5, weight: 600, h: 24, pad: i === 3 ? 8 : 12 }); });
    // 出错那条:出洞以后一级级往下还
    const w = i => top(i) - walk - 3; f.arrow([[Q(hot) + 4, w(2)], [Q(1) + 16, w(2)], [Q(1) + 16, w(1)], [Q(0) + 16, w(1)], [Q(0) + 16, w(0)], [1086, w(0)]], { tone: 'blue', w: 4, r: 12, head: false }); f.path(`M1080,${w(0) - 9} l16,9 l-16,9 Z`, { fill: C.blue });
    S.forEach(([, , , , lab, undo], i) => { const x = Q(i) + (i < hot ? 32 : 14), y = (top(i) + top(i + 1)) / 2 - (i ? 8 : 14); f.text(x, y, lab, { size: 13.5, mono: i < 3, fill: C.mut }); f.text(x, y + 20, undo, { size: i ? 15 : 13.5, weight: 600, mono: i > 0 }); });
    // 成功那条
    const up = [[24, w(0)]]; for (let i = 0; i < n; i++) up.push([L(i) - 26, w(i)], [L(i) - 26, w(i + 1)]); const fx = (L(3) + Q(3)) / 2, fy = top(4); up.push([fx, w(4)]); f.arrow(up, { tone: 'ink', w: 3, r: 12, head: false });
    S.forEach(([call], i) => { const x = L(i) - 26, y = (w(i) + w(i + 1)) / 2; f.circle(x, y, 13, { fill: C.ink }); f.text(x, y + 5, i + 1, { size: 14, weight: 600, fill: C.white, anchor: 'middle' }); f.text(x - 22, y + 5, call, { size: 14, weight: 600, mono: true, anchor: 'end' }); });
    f.line(fx, fy, fx, fy - 80, { tone: 'ink', w: 3 }); f.path(`M${fx},${fy - 80} h108 l-12,16 l12,16 h-108 Z`, { fill: C.ink }); f.text(fx + 13, fy - 59, 'return 0', { size: 14.5, weight: 600, mono: true, fill: C.white }); f.text(fx + 122, fy - 59, 'all four stay until remove()', { size: 14.5, weight: 600 });
  },
},
{
  name: 'call-graph', w: 1120, h: 648,
  aria: 'One display frame passing through three kernel modules: solid arrows are direct calls, two hanging cables with plugs are calls through a function table and are the accent, an in-tray is a work queue, a lightning bolt is an interrupt and a bell is a completion',
  tag: { en: 'Call graph · five ways one function reaches another', zh: '调用图 · 一个函数找到另一个的五种办法' },
  cap: { en: 'Each kind of call gets the object it behaves like: a wire for a direct call, a cable with a plug for a function table, an in-tray for a work queue, a bolt for an interrupt, a bell for a completion. The colour of a box is whose time it runs on. {Accent} cables are the ones a search for the name does not follow.', zh: '五种调用各画成它像的东西：直接调用是一根线，走函数表的是一条带插头的电缆，工作队列是收件筐，中断是闪电，completion 是铃。方块的颜色是它在谁的时间里跑。{强调}色的两条电缆，靠搜函数名是跟不过去的。' },
  draw(f) {
    const W = 272, X = { panel: 24, core: 424, drv: 824 }, ctx = { process: 'teal', kworker: 'sand', hardirq: 'plum' };
    f.title('Search for the name and two calls lead nowhere: they are plugged in at run time', 'one frame on its way to the panel, through three kernel modules; qz_ is an example driver');
    [['panel', 'Panel and backlight', 'two modules'], ['core', 'DRM core', 'in the kernel tree'], ['drv', 'Display driver', 'one module']].forEach(([k, t, s]) => { const y = k === 'core' ? 88 : 306; f.rect(X[k] - (k === 'panel' ? 0 : 12), y, W + (k === 'core' ? 24 : 12), (k === 'panel' ? 516 : 624) - y, { r: 18, fill: C.zone }); f.text(X[k] + (k === 'panel' ? 14 : 4), y + 28, t, { size: 16, weight: 600 }); f.text(X[k] + W - (k === 'drv' ? 14 : 4), y + 28, s, { size: 13, fill: C.mut, anchor: 'end' }); });
    const node = (k, y, h, n, s, c) => { const col = ctx[c], x = X[k] + (k === 'panel' ? 12 : 0), W = k === 'core' ? 272 : 260; f.rect(x, y, W, h, { r: 9, fill: f.mix(col + 'T', col, .3) }); f.rect(x, y, 7, h, { r: 3.5, fill: col }); f.text(x + 20, y + 22, n, { size: n.length > 28 ? 12.5 : 13.5, weight: 600, mono: true }); f.text(x + 20, y + 41, s, { size: 13, fill: C[col + 'D'] }); };
    const mid = k => X[k] + 136, call = (pts) => f.arrow(pts, { tone: 'ink', w: 2.2, r: 8 });
    node('core', 134, 52, 'drm_mode_atomic_ioctl()', 'an app asks for a new frame', 'process'); node('core', 212, 52, 'drm_atomic_nonblocking_commit()', 'checks it, hands it over', 'process'); node('core', 342, 158, 'commit_tail()', 'runs a moment later', 'kworker'); node('core', 556, 52, 'drm_crtc_handle_vblank()', 'counts it, tells who is waiting', 'hardirq');
    node('panel', 356, 52, 'qz_panel_prepare()', 'power, reset, first commands', 'kworker'); node('panel', 448, 52, 'backlight_enable()', 'turns the light on', 'kworker');
    node('drv', 356, 52, 'qz_crtc_atomic_flush()', 'latches the new address', 'kworker'); node('drv', 432, 52, 'qz_dsi_send_frame()', 'starts the transfer', 'kworker'); node('drv', 556, 52, 'qz_dsi_irq()', 'frame is out', 'hardirq');
    // 直接调用
    call([[mid('core'), 186], [mid('core'), 210]]); call([[mid('panel'), 408], [mid('panel'), 446]]); call([[mid('drv'), 408], [mid('drv'), 430]]); call([[X.drv, 582], [X.core + W + 2, 582]]);
    // 收件筐
    const tx = mid('core'), ty = 300; f.path(`M${tx},264 V282`, { tone: 'ink', w: 2.2 }); [0, 1, 2].forEach(i => f.rect(tx - 31 + i * 3, ty - 14 - i * 5, 56, 14, { r: 2, fill: C.white, stroke: C.sandD, sw: 1.2 })); f.path(`M${tx - 40},${ty - 10} V${ty + 8} q0,6 6,6 H${tx + 34} q6,0 6,-6 V${ty - 10}`, { tone: 'sandD', w: 3 }); f.arrow([[tx, ty + 15], [tx, 340]], { tone: 'ink', w: 2.2, dash: '4 4' }); f.text(tx + 47, ty + 2, 'queue_work()', { size: 12.5, weight: 600, mono: true });
    // 电缆:核心这头是插座,驱动那头带着插头来
const plug = (sx, ex, y1, y2, t, d) => { const a = sx + d * 26, m = (a + ex) / 2, yl = Math.max(y1, y2) + 44; f.path(`M${a},${y1} C${a + d * 34},${y1} ${m - d * 26},${yl} ${m},${yl} S${ex - d * 36},${y2} ${ex},${y2}`, { tone: 'blue', w: 6 }); f.circle(ex, y2, 6, { fill: C.blue }); f.rect(d > 0 ? sx - 16 : sx, y1 - 15, 16, 30, { r: 4, fill: C.dark }); [-6, 6].forEach(o => f.rect(d > 0 ? sx - 2 : sx - 8, y1 + o - 2, 10, 4, { fill: C.gold })); f.rect(d > 0 ? sx + 8 : sx - 28, y1 - 12, 20, 24, { r: 5, fill: C.blue }); f.text(d > 0 ? sx - 24 : sx + 24, y1 + 5, t, { size: 13.5, weight: 600, mono: true, anchor: d > 0 ? 'end' : undefined }); };
    plug(X.core, X.panel + 272, 412, 382, '.prepare', -1); plug(X.core + W, X.drv, 444, 382, '.atomic_flush', 1);
    // 闪电
    const bx = mid('drv'); f.path(`M${bx + 8},490 l-20,33 h16 l-8,31 l26,-39 h-16 l11,-25 Z`, { fill: 'gold', tone: C.sandD, w: 1.2 }); f.text(bx + 30, 526, 'transfer done', { size: 13.5, weight: 600 });
    // 铃
    const cx = X.core + 40; f.arrow([[cx, 556], [cx, 503]], { tone: 'ink', w: 2.2, dash: '1 5' }); f.path(`M${cx + 22},535 q5,-3 5,-11 q0,-11 9,-11 q9,0 9,11 q0,8 5,11 Z M${cx + 33},538 q3,5 6,0`, { fill: 'gold', tone: C.sandD, w: 1.2 }); f.text(cx + 60, 533, 'complete()', { size: 13.5, weight: 600, mono: true });
    f.text(X.core + 20, 487, 'sleeps until the bell rings', { size: 13, fill: C.sandD });
    // 左上:电缆怎么读;右上:颜色怎么读
    f.text(24, 128, 'A plug, not a name', { size: 18, weight: 600, fill: C.blue }); f.para(24, 154, 330, 'The core calls ops->prepare. The driver filled that slot in when it loaded, so the name of the function is not written here.', { size: 14.5, fill: C.mut, lh: 21 });
    f.text(X.drv - 12, 128, 'A colour is whose time it runs on', { size: 15, weight: 600 }); [['process', 'process', 'the app that asked'], ['kworker', 'kworker', 'a kernel thread, a bit later'], ['hardirq', 'hardirq', 'whoever was interrupted']].forEach(([k, a, b], i) => { f.rect(X.drv - 12, 146 + i * 27, 20, 16, { r: 4, fill: ctx[k] }); f.text(X.drv + 18, 159 + i * 27, a, { size: 14.5, weight: 600 }); f.text(X.drv + 84, 159 + i * 27, b, { size: 14, fill: C.mut }); });
  },
},
{
  name: 'algorithm-ringbuffer', w: 1120, h: 640,
  aria: 'A sixteen-slot ring buffer drawn as a real ring; the write counter spirals around the outside for more than two laps to 37 and points at slot 5, the read counter spirals inside to 30 and points at slot 14; the last four bits of 37 are the slot number and are the accent',
  tag: { en: 'Ring buffer · counters keep going, slots repeat', zh: '环形缓冲 · 计数一直往上走，格子转着用' },
  cap: { en: 'kfifo never winds its two counters back. in and out only go up, drawn here as spirals, and the slot is the counter with the high bits covered. That cover is size − 1, so it only works when the size is a power of two. The amount waiting is one subtraction, and it stays right however many laps have passed.', zh: 'kfifo 的两个计数从不往回拨。in 和 out 只会往上加，这里画成两条螺旋；把高位遮住，剩下的就是格子号。那块遮板就是 size − 1，所以大小必须是 2 的幂。还有多少没读，一次减法就知道，转了多少圈都不会错。' },
  draw(f) {
    const size = 16, IN = 37, OUT = 30, data = ['5A', '6B', '0D', '31', '9C', 'E2', '47'], len = IN - OUT, bits = Math.log2(size), slot = v => v & (size - 1); if (len !== data.length) throw new Error('数据个数要等于 in − out');
    f.title(`Counter ${IN} lands in slot ${slot(IN)}: keep ${['', '', 'two', 'three', 'four', 'five'][bits]} bits, forget the laps`, `kfifo with ${size} slots, one writer and one reader; in and out only ever count up`);
    const cx = 304, cy = 356, r0 = 116, r1_ = 184, ang = v => (v * 360 / size - 90) * Math.PI / 180, P = (r, v) => [cx + r * Math.cos(ang(v)), cy + r * Math.sin(ang(v))], fx = p => p.map(r1).join(',');
    const cell = (i, a, b, o) => f.path(`M${fx(P(a, i + .03))} L${fx(P(b, i + .02))} A${b},${b} 0 0 1 ${fx(P(b, i + .98))} L${fx(P(a, i + .97))} A${a},${a} 0 0 0 ${fx(P(a, i + .03))} Z`, o);
    for (let i = 0; i < size; i++) { const k = (i - slot(OUT) + size) % size, full = k < len; cell(i, r0, r1_, { fill: full ? 'teal' : C.zone2 }); const [a, b] = P(r0 + 17, i + .5), [c, d] = P(r1_ - 22, i + .5); f.text(a, b + 4.5, i, { size: 13, fill: full ? C.ink : C.mut, anchor: 'middle' }); if (full) f.text(c, d + 5, data[k], { size: 15.5, weight: 600, mono: true, anchor: 'middle' }); }
    // 两条螺旋:走过多少格就转多少
    const spin = (v1, ra, step, o) => { const q = []; for (let v = 0; v <= v1 + 1e-6; v += .25) q.push(P(ra + step * v / size, v + .5)); f.poly(q, o); return q; };
    const gi = 21, go = -22, qi = spin(IN, r1_ + 16, gi, { tone: 'blue', w: 5 }), qo = spin(OUT, r0 - 14, go, { tone: 'plum', w: 5 });
    [[qi, 'blue'], [qo, 'plum']].forEach(([q, c]) => f.circle(...q[0], 5.5, { fill: C.page, stroke: C[c], sw: 3 }));
    // 指针:从螺旋末端指进格子
    const tip = (v, ra, rb, c) => { const [a, b] = P(ra, v + .5), [x, y] = P(rb, v + .5), d = ang(v + .5) + (rb > ra ? 0 : Math.PI), h = 15, wd = 9, e = [x - h * Math.cos(d), y - h * Math.sin(d)]; f.path(`M${fx([a, b])} L${fx(e)}`, { tone: c, w: 5 }); f.path(`M${fx([x, y])} L${fx([e[0] - wd * Math.sin(d), e[1] + wd * Math.cos(d)])} L${fx([e[0] + wd * Math.sin(d), e[1] - wd * Math.cos(d)])} Z`, { fill: c }); };
    tip(IN, r1_ + 16 + gi * IN / size, r1_ + 1, 'blue'); tip(OUT, r0 - 14 + go * OUT / size, r0 - 1, 'plum');
    f.text(cx, cy - 2, len, { size: 40, weight: 600, anchor: 'middle' }); f.text(cx, cy + 18, 'waiting', { size: 14, fill: C.mut, anchor: 'middle' });
    const [ix, iy] = P(r1_ + 16 + gi * IN / size, IN + .5); f.text(ix + 14, iy + 14, `in = ${IN}`, { size: 20, weight: 600, fill: C.blue }); f.text(ix + 14, iy + 34, 'next byte goes here', { size: 14, fill: C.mut });
    // 右边:遮板。高位被盖住,低四位从窗口里露出来
    const bx = 662, bw = 58, bh = 62, W = bits + 2, row = (v, y, c, name, who) => {
      const s = v.toString(2).padStart(W, '0'); f.text(bx, y - 18, name, { size: 18, weight: 600, fill: c === 'blue' ? C.blue : C[c + 'D'] }); f.text(bx + tw(name, 18, 600) + 12, y - 18, who, { size: 14, fill: C.mut });
      [...s].forEach((b, i) => { const x = bx + i * bw, low = i >= W - bits; f.rect(x + 2, y, bw - 4, bh, { r: 7, fill: low ? (c === 'blue' ? 'blue' : c) : C.zone2 }); f.text(x + bw / 2, y + 41, b, { size: 28, weight: 600, mono: true, anchor: 'middle', fill: low ? (c === 'blue' ? C.white : C.ink) : C.rail }); });
      f.text(bx + bw, y + bh + 22, `${v >> bits} ${v >> bits === 1 ? 'lap' : 'laps'}`, { size: 14, fill: C.mut, anchor: 'middle' }); f.text(bx + bw * (W - bits + bits / 2), y + bh + 22, `slot ${slot(v)}`, { size: 16, weight: 600, anchor: 'middle', fill: c === 'blue' ? C.blue : C[c + 'D'] });
    };
    row(IN, 138, 'blue', `in = ${IN}`, 'the writer moves it'); row(OUT, 300, 'plum', `out = ${OUT}`, 'the reader moves it');
    [138, 300].forEach(y => { f.path(`M${bx - 6},${y - 6} H${bx + bw * 2 - 1} V${y + bh + 6} H${bx - 6} Z`, { fill: f.hatch({ tone: 'silicon', bg: C.page, gap: 7, w: 1.4, key: 'lid' }), op: .45 }); });
    [['in', IN, 138], ['out', OUT, 300]].forEach(([a, v, y]) => { f.text(bx + bw * W + 16, y + 27, `${a} & ${size - 1}`, { size: 14.5, weight: 600, mono: true }); f.text(bx + bw * W + 16, y + 48, `= ${slot(v)}`, { size: 14.5, weight: 600, mono: true }); });
    f.line(bx, 418, 1096, 418, { tone: 'line' });
    f.text(bx, 454, `${IN} − ${OUT} = ${len}`, { size: 24, weight: 600 }); f.text(bx + 154, 453, 'bytes waiting, no lap to work out', { size: 14.5, fill: C.mut });
    [['kfifo_in()', 'copy in, smp_wmb(), then in += n', 'blue'], ['kfifo_out()', 'copy out, smp_wmb(), then out += n', 'plum']].forEach(([a, b, c], i) => { const y = 506 + i * 48; f.circle(bx + 6, y - 5, 5, { fill: c }); f.text(bx + 22, y, a, { size: 15, weight: 600, mono: true }); f.text(bx + 22, y + 20, b, { size: 14, fill: C.mut }); });
  },
},
{
  name: 'deployment', w: 1120, h: 700,
  aria: 'One site in two machine rooms drawn in isometric view with racks of coloured servers; every colour appears in both rooms except the scheduler, which sits only in room A and is the accent',
  tag: { en: 'Deployment · what sits in which room', zh: '部署图 · 哪台机器在哪间房' },
  cap: { en: 'A deployment diagram is for one question: what goes dark together. So the machines are put back in their rooms and every copy is drawn. Match the colours left and right; whatever has no partner is the weak spot. The tally underneath is counted from the racks. {Accent} is the one with a single copy.', zh: '部署图只为回答一个问题：哪些东西会一起断。所以把机器放回机房，每一份都画出来。左右两间对颜色，哪个颜色配不上对，哪里就是弱点。下面那行数是从机柜里数出来的。{强调}色是只有一份的那个。' },
  draw(f) {
    // 机柜里从上到下放什么;数字是占几格。空字符串是空位
    const K = { api: ['API', 'teal'], work: ['Workers', 'sand'], db: ['Database', 'plum'], cache: ['Cache', 'mist'], file: ['Files', 'sage'], sched: ['Scheduler', 'blue'] };
    const A = [[['api', 1], ['api', 1], ['work', 1], ['work', 1], ['work', 1], ['sched', 1], ['', 2]], [['db', 4], ['cache', 1], ['cache', 1], ['', 2]], [['file', 2], ['file', 2], ['file', 2], ['', 2]]], B = [[['api', 1], ['work', 1], ['work', 1], ['', 2], ['gap', 1], ['', 2]], [['db', 4], ['cache', 1], ['cache', 1], ['', 2]], [['file', 2], ['file', 2], ['file', 2], ['', 2]]];
    const count = (room, k) => room.flat().filter(u => u[0] === k).length, only = Object.keys(K).filter(k => !count(A, k) || !count(B, k)); if (only.length !== 1) throw new Error('标题说只有一样东西没有第二份');
    f.title(`Everything runs in both rooms except the ${K[only[0]][0].toLowerCase()}`, 'one site, two machine rooms, racks seen from the front; example layout');
    const room = (ox, oy, R, name, sub) => {
      const I = iso(f, ox, oy, 2.45), W = 128, D = 84, wall = 62, u = 7.6, rh = u * 8 + 6;
      I.face('y', rr(0, 0, W, wall), 0, f.mix('mistT', C.page, .2)); I.face('x', rr(0, 0, D, wall), 0, f.mix('mistT', 'mist', .16)); I.box(0, 0, -4, W, D, 4, mat(f, f.mix('zone', 'mistT', .5)));
      for (let i = 1; i < 6; i++) I.stroke('z', [[i * W / 6, 0], [i * W / 6, D]], 0, C.line, .7); for (let i = 1; i < 4; i++) I.stroke('z', [[0, i * D / 4], [W, i * D / 4]], 0, C.line, .7);
      R.forEach((rack, i) => {
        const x = 12 + i * 38, y = 24, w = 28, d = 28; I.box(x, y, 0, w, d, rh, mat(f, f.shade('silicon', .34))); I.face('y', rr(x + 1.6, 1.6, w - 3.2, rh - 3.2), y + d, C.dark); let z = rh - 3;
        rack.forEach(([k, n]) => { z -= u * n; if (!k) return; const side = t => { const [a, b] = I.P(x + 1, y + d, z + u / 2); f.path(`M${r1(a - 30)},${r1(b)} H${r1(a - 4)}`, { tone: 'blue', w: 1.8 }); f.text(a - 36, b + 5, t, { size: 14.5, weight: 600, fill: C.blue, anchor: 'end' }); }; if (k === 'gap') { I.stroke('y', rr(x + 3, z + .8, w - 6, u - 1.6, .8), y + d, C.blue, 1.8, { close: true, dash: '4 3' }); return side('none'); } const c = K[k][1]; if (k === only[0]) side('only one'); I.face('y', rr(x + 2.6, z + .5, w - 5.2, u * n - 1, .8), y + d, C[c]); const l = c === 'blue' ? C.white : f.shade(c, -.32);
          if (k === 'file') for (let j = 0; j < 5; j++) I.face('y', rr(x + 4 + j * 4, z + 2, 3, u * n - 4), y + d, l); else if (k === 'db') { for (let j = 0; j < 4; j++) I.stroke('y', [[x + 5, z + 5 + j * 6.4], [x + w - 11, z + 5 + j * 6.4]], y + d, l, 2); I.face('y', circ(x + w - 6.5, z + 5, 1.2, 12), y + d, C.white); } else { I.stroke('y', [[x + 5, z + u / 2], [x + 15, z + u / 2]], y + d, l, 2.4); I.face('y', circ(x + w - 6, z + u / 2, 1.2, 12), y + d, C.white); } });
      });
      const [tx, ty] = I.P(0, D, -4); f.text(tx + 2, ty + 96, name, { size: 24, weight: 600 }); f.text(tx + 2, ty + 117, sub, { size: 14, fill: C.mut });
      return i => I.P(26 + i * 38, 38, rh);
    };
    const pa = room(212, 346, A, 'Room A', 'takes the writes'), pb = room(814, 346, B, 'Room B', 'keeps up, takes over');
    // 外面:12 个边缘点,剩下的往下分给两间房
    const ex = 382, ey = 88; for (let i = 0; i < 12; i++) { const x = ex + i * 30; f.rect(x, ey, 25, 40, { r: 4, fill: 'silicon' }); [0, 1, 2].forEach(j => f.rect(x + 4, ey + 6 + j * 10, 17, 6, { r: 1.5, fill: j === i % 3 ? 'metal' : f.shade('silicon', .28) })); }
    f.text(ex - 18, ey + 17, '12 edge sites', { size: 16, weight: 600, anchor: 'end' }); f.text(ex - 18, ey + 36, 'filter, keep copies, share the load', { size: 13.5, fill: C.mut, anchor: 'end' }); f.text(ex + 373, ey + 17, '98 of 100 requests', { size: 16, weight: 600 }); f.text(ex + 373, ey + 36, 'are answered right here', { size: 13.5, fill: C.mut });
    [[pa, 530], [pb, 590]].forEach(([p, x]) => { const [a, b] = p(0); f.arrow([[x, ey + 42], [x, 156], [a, 156], [a, b - 5]], { tone: 'ink', w: 2, r: 14 }); }); f.pill(560, 156, 'the other 2, to the quieter room', { tone: 'white', size: 13.5, h: 26 });
    // 数据库往对面抄
    const [ax, ay] = [492, 404]; f.arrow([[ax, ay], [628, ay]], { tone: 'plum', w: 3 }); f.text(560, ay - 12, 'every write', { size: 14, weight: 600, anchor: 'middle' }); f.text(560, ay + 22, 'copied across', { size: 13.5, fill: C.mut, anchor: 'middle' });
    // 数一遍:左边 A,右边 B,一格一份
    f.line(24, 632, 1096, 632, { tone: 'line' }); Object.entries(K).forEach(([k, [n, c]], i) => { const x = 24 + i * 184, hot = c === 'blue'; f.text(x, 658, n, { size: 15, weight: 600, fill: hot ? C.blue : C.ink }); let q = x; [['A', A], ['B', B]].forEach(([r, R]) => { f.text(q, 682, r, { size: 13, fill: C.mut }); q += 14; const m = count(R, k); for (let j = 0; j < m; j++) { f.rect(q, 671, 12, 12, { r: 2.5, fill: c }); q += 15; } if (!m) { f.rect(q + .5, 671.5, 11, 11, { r: 2.5, fill: C.page, stroke: C.blue, sw: 1.5, dash: '3 2' }); q += 15; } q += 12; }); });
  },
},
];
