import { C, tw, linear, inkOn } from '../scripts/figkit.mjs';
import { ui, hand, person } from './_props.mjs';

// 软件和 agent:谁在跑、谁在等、谁该拍板、断网了还剩什么。

/** 固定种子的随机数:同一份源码每次画出来都一样。 */
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** 椭圆拉成一圈点,既能画也能拿来采样。 */
const blob = (cx, cy, rx, ry, a0 = 0, a1 = 360) => Array.from({ length: 49 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 48) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const inside = (q, x, y) => { let k = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) k = !k; return k; };
/** 一组颜色的平均值。 */
const mean = cs => '#' + [1, 3, 5].map(i => Math.round(cs.reduce((a, c) => a + parseInt(c.slice(i, i + 2), 16), 0) / cs.length / 4) * 4).map(v => Math.min(255, v).toString(16).padStart(2, '0')).join('');

export default [
{
  name: 'line-map', w: 1120, h: 600,
  aria: 'A home system drawn as a transit map: five coloured lines run through shared stations, a dashed boundary marks the outside world, and the timer line never touches the router',
  tag: { en: 'System as a transit map · what survives an outage', zh: '地铁图式系统图 · 断网还剩什么' },
  cap: { en: 'Each colour is one job, each dot is a place it stops, and a white interchange is a part several jobs share. Pull a stop out and every line through it ends there: four of the five need the router, the timer does not.', zh: '一种颜色是一件事，一个点是它经过的一站，白色换乘站是几件事共用的部件。拔掉哪一站，经过它的线就断在那里：五条里有四条要过路由器，定时器那条不用。' },
  draw(f) {
    const L = { timer: ['Timer', 'blue'], voice: ['Voice', 'teal'], recipe: ['Recipes', 'sand'], oven: ['Oven', 'clay'], update: ['Updates', 'plum'] }, crosses = 3;
    f.title('Pull the router out: the timer still rings', 'five jobs of one smart speaker, drawn as lines; a job stops where its line needs the router');
    // 墙外
    f.rect(812, 92, 284, 420, { r: 22, fill: C.zone }); f.path('M812,92 V512', { tone: 'ink', w: 2, dash: '2 7' }); f.text(1076, 120, 'outside the house', { size: 13.5, weight: 600, fill: C.mut, anchor: 'end' }); f.text(792, 120, 'at home', { size: 13.5, weight: 600, fill: C.mut, anchor: 'end' });
    const W = 9, line = (k, pts, r = 34) => f.arrow(pts, { tone: L[k][1], w: W, head: false, r });
    // 五条线:在共用段里并排,间距 = 线宽 + 3
    const o = i => (i - 2) * (W + 3);
    line('update', [[330, 300 + o(0)], [690, 300 + o(0)], [820, 170], [1040, 170]]);
    line('voice', [[60, 176], [206, 176], [330, 300 + o(1)], [690, 300 + o(1)], [768, 236], [1040, 236]]);
    line('recipe', [[330, 300 + o(2)], [1040, 300 + o(2)]]);
    line('oven', [[196, 470], [330, 300 + o(3)], [690, 300 + o(3)], [786, 416], [786, 416]]);
    line('timer', [[60, 300 + o(4)], [430, 300 + o(4)], [560, 470], [700, 470]]);
    // 站
    const stop = (x, y, t, s, k, p = 'd') => { f.circle(x, y, 7.5, { fill: C.white, stroke: L[k][1], sw: 4 }); const dy = p === 'd' ? 28 : p === 'u' ? -30 : 0; f.text(x, y + dy, t, { size: 14, weight: 600, anchor: 'middle' }); if (s) f.text(x, y + dy + 17, s, { size: 12.5, fill: C.mut, anchor: 'middle' }); };
    const hub = (x, i, j, t, s, up) => { const a = 300 + o(i), b = 300 + o(j), h = b - a + 24; f.rect(x - 12, a - 12, 24, h, { r: 11.9, fill: C.white, stroke: C.ink, sw: 3 }); f.text(x, up ? a - 40 : b + 34, t, { size: 15.5, weight: 600, anchor: 'middle' }); f.text(x, up ? a - 22 : b + 52, s, { size: 13, fill: C.mut, anchor: 'middle' }); };
    stop(100, 176, 'Microphones', 'two, always on', 'voice', 'd'); stop(206, 176, 'Wake word', 'on the device', 'voice', 'u');
    stop(100, 300 + o(4), 'Button', 'press to start', 'timer', 'd'); stop(236, 420, '', '', 'oven'); f.text(256, 432, 'Probe', { size: 14, weight: 600 }); f.text(256, 449, 'in the roast', { size: 12.5, fill: C.mut });
    hub(396, 0, 4, 'Hub', 'runs all five', true); hub(640, 0, 3, 'Router', 'four of five pass here', true);
    stop(640, 470, 'Speaker', 'rings here', 'timer', 'd');
    f.circle(786, 416, 7.5, { fill: C.white, stroke: C.clay, sw: 4 }); f.text(770, 446, 'Oven', { size: 14, weight: 600, anchor: 'middle' }); f.text(770, 463, 'over Wi-Fi', { size: 12.5, fill: C.mut, anchor: 'middle' });
    stop(1000, 170, 'Update server', 'signed files, weekly', 'update', 'd'); stop(1000, 236, 'Speech', 'audio leaves the house', 'voice', 'd'); stop(1000, 300, 'Recipe store', 'pages and photos', 'recipe', 'd'); stop(520, 300, '', '', 'recipe');
    f.arrow([[520, 309], [520, 346]], { tone: 'gray', head: false }); f.text(532, 352, 'Cache', { size: 14, weight: 600 }); 
    // 图例
    let x = 24; Object.entries(L).forEach(([k, [n, c]]) => { const dead = k !== 'timer'; f.rect(x, 548, 34, W, { r: 4.5, fill: c }); f.text(x + 44, 557, n, { size: 14.5, weight: 600 }); f.text(x + 44, 576, { timer: 'keeps working', voice: 'wakes, then says it is offline', recipe: 'last 20 pages only', oven: 'back to its own knobs', update: 'tries again tomorrow' }[k], { size: 13, fill: k === 'timer' ? C.blue : C.mut, weight: k === 'timer' ? 600 : 400 }); x += { timer: 184, voice: 246, recipe: 204, oven: 214 }[k] || 0; });
  },
},
{
  name: 'agent-lanes', w: 1120, h: 640,
  aria: 'Eight coding agents drawn as horizontal lanes over one afternoon, with a person walking up to them five times; the stretches where a lane stands still waiting for that person are the accent',
  tag: { en: 'Agents in parallel · who is waiting for whom', zh: '一下午的八个 agent · 谁在等谁' },
  cap: { en: 'A lane goes solid the moment its agent has a question, and only a visit from the person ends it. Read it top down: each figure is one visit, the line under it shows which lanes it set free. The share in the title is summed from the lanes.', zh: '哪条泳道有了问题，就从那一刻起停在强调色里，只有人来看一次才会结束。从上往下读：一个小人是来看一次，他脚下的线放行了哪几条。标题里的占比是把八条泳道加起来得到的。' },
  draw(f) {
    const T0 = 13, T1 = 18, visits = [13.8, 14.4, 16, 16.65, 17.3], names = ['Login page', 'Billing tests', 'Search index', 'Release notes', 'Package upgrade', 'Data import', 'Flaky test', 'Settings screen'], R = rng(7);
    // 每个 agent:跑几步 → 有个问题 → 等到下一次有人来
    const lanes = names.map(() => {
      const S = []; let t = T0; const go = (k, m) => { const e = Math.min(T1, t + m / 60); if (e > t) S.push([k, t, e]); t = e; };
      go('run', 4 + R() * 14);
      while (t < T1) { for (let i = R() < .55 ? 1 : 2; i--;) { go('tool', 4 + R() * 9); if (R() < .3) go('retry', 6 + R() * 7); go('run', 9 + R() * 19); } if (t < T1) { const v = visits.find(v => v > t), e = v ?? T1; S.push(['ask', t, e, v]); t = e; } if (t < T1) go('run', 7 + R() * 12); }
      return S;
    });
    const sum = (L, k) => L.filter(s => s[0] === k).reduce((a, s) => a + s[2] - s[1], 0), all = lanes.reduce((a, L) => a + sum(L, 'ask'), 0), hm = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
    f.title(`Eight agents spent ${Math.round(all / (8 * (T1 - T0)) * 100)}% of the afternoon waiting for one person`, 'five visits, eight lanes, one shared repository; simulated afternoon');
    const x = linear(T0, T1, 156, 1016), y0 = 216, lh = 39, h = 25, col = { run: 'teal', tool: f.mix('tealT', 'teal', .28), retry: 'plum', ask: 'blue' };
    // 人来了几次
    const gy = 170; f.line(156, gy, 1016, gy, { tone: 'gray', w: 1.2 }); f.text(24, gy - 22, 'You', { size: 15, weight: 600 }); f.text(24, gy - 4, 'five visits', { size: 13, fill: C.mut });
    visits.forEach((v, i) => { const done = lanes.map((L, j) => [L.some(s => s[3] === v), j]).filter(d => d[0]).map(d => d[1]), last = Math.max(...done); f.line(x(v), gy, x(v), y0 + last * lh + h / 2, { tone: 'ink', w: 1.3 }); person(f, x(v) - 4, gy, 58, 'l', { shirt: 'sand' }); f.text(x(v) + 24, gy - 26, done.length, { size: 22, weight: 600 }); f.text(x(v) + 24, gy - 9, 'freed', { size: 12.5, fill: C.mut }); });
    const gaps = visits.slice(1).map((v, i) => [v - visits[i], visits[i], v]).sort((a, b) => b[0] - a[0])[0]; f.text((x(gaps[1]) + 60 + x(gaps[2]) - 22) / 2, gy - 9, `away ${hm(gaps[0])}`, { size: 13.5, fill: C.mut, anchor: 'middle' });
    lanes.forEach((L, j) => {
      const y = y0 + j * lh; f.text(24, y + 17.5, names[j], { size: 14.5, weight: 600 });
      L.forEach(([k, a, b]) => { const w = x(b) - x(a) - 1.6; if (w > .8) f.rect(x(a) + .8, y, w, h, { r: Math.min(5, w / 2), fill: col[k] }); });
      f.text(1096, y + 17.5, hm(sum(L, 'ask')), { size: 14, weight: 600, anchor: 'end', fill: C.blue });
    });
    f.text(1096, y0 - 13, 'waited', { size: 13, fill: C.mut, anchor: 'end' });
    lanes.forEach((L, j) => L.forEach(s => { if (s[3]) f.circle(x(s[3]), y0 + j * lh + h / 2, 5, { fill: C.white, stroke: C.ink, sw: 1.8 }); }));
    const yb = y0 + 8 * lh; [13, 14, 15, 16, 17, 18].forEach(t => { f.line(x(t), yb - 6, x(t), yb, { tone: 'gray' }); f.text(x(t), yb + 17, `${t}:00`, { size: 13, fill: C.mut, anchor: 'middle' }); });
    let cx = 156; [['run', 'working'], ['tool', 'waiting for a tool'], ['retry', 'failed, trying again'], ['ask', 'waiting for a person']].forEach(([k, t]) => { const n = lanes.reduce((a, L) => a + sum(L, k), 0), a = k === 'ask'; f.rect(cx, 583, 26, 14, { r: 4, fill: col[k] }); f.text(cx + 35, 595, t, { size: 14, weight: a ? 600 : 400, fill: a ? C.blue : C.ink }); f.text(cx + 35, 613, `${n.toFixed(1)} h`, { size: 13, fill: a ? C.blue : C.mut }); cx += 226; });
  },
},
{
  name: 'permission-map', w: 1120, h: 676,
  aria: 'Nineteen things an agent might do, placed by how hard they are to undo and how many people they touch, on four soft bands from do it to ask twice; the far corner that needs two confirmations is the accent',
  tag: { en: 'Permission map · what to ask before doing', zh: '权限地图 · 哪些事要先问' },
  cap: { en: 'Two questions place every action: can it be taken back, and who feels it. The bands are drawn from one formula, so moving a disc changes its rule. Most of the map is quiet, which is the argument for not asking about everything.', zh: '每个动作只问两句：能不能收回，会碰到多少人。四条色带是同一个式子画出来的，把圆片挪个位置，它的规矩就跟着变。大半张图都很安静，所以不用事事都问。' },
  draw(f) {
    const X = linear(0, 1, 24, 1096), Y = linear(0, 1, 612, 88), cuts = [.27, .49, .735], risk = (u, v) => Math.hypot(u, v) / Math.SQRT2 * (1 + .035 * Math.sin(5 * Math.atan2(v, u) + .6));
    const A = [['Read a file', 'doc', .055, .1], ['Edit on a branch', 'branch', .088, .235], ['Search the web', 'search', .23, .225], ['Run the tests', 'terminal', .175, .1], ['Install a package', 'box', .305, .1], ['Open a pull request', 'code', .1, .5], ['Turn the heating down', 'thermo', .27, .435], ['Restart the server', 'refresh', .245, .6], ['Book a room', 'calendar', .42, .2], ['Post in the team chat', 'chat', .5, .375], ['Tidy the shared drive', 'disk', .575, .13], ['Give someone access', 'key', .27, .85], ['Merge to main', 'flag', .47, .665], ['Change a price', 'chart', .51, .83], ['Order parts', 'truck', .72, .5], ['Email a customer', 'person', .84, .24], ['Release to everyone', 'people', .8, .885], ['Delete the database', 'db', .925, .755], ['Pay an invoice', 'coin', .95, .6]].map(a => [...a, cuts.filter(c => risk(a[2], a[3]) >= c).length]);
    const n = k => A.filter(a => a[4] === k).length;
    f.title(`${['No', 'One', 'Two', 'Three', 'Four', 'Five'][n(3)]} of ${A.length} actions are worth stopping you twice`, `and ${n(0) + n(1)} of them need no question at all; an example policy for one agent`);
    const box = 'M24,104 q0,-16 16,-16 H1080 q16,0 16,16 V596 q0,16 -16,16 H40 q-16,0 -16,-16 Z', band = [f.mix('sageT', 'sage', .25), f.mix('sandT', 'sand', .25), f.mix('clayT', 'clay', .45)];
    // 从最外一层往里盖:每条边界是 risk = 门槛 的那条线,沿角度一点点求出来
    f.clip('map', box, () => { f.rect(24, 88, 1072, 524, { fill: C.blue }); [2, 1, 0].forEach(k => { const q = [[X(0), Y(0)]]; for (let a = 0; a <= 90; a += 1.5) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), r = cuts[k] / risk(c, s); q.push([X(r * c), Y(r * s)]); } f.poly(q, { close: true, fill: band[k], stroke: C.white, w: 3.5 }); }); });
    const ink = [C.sageD, C.sandD, C.clayD, C.white];
    [['Just do it', 44, 448], ['Do it, then tell me', 44, 295], ['Ask first', 44, 124], ['Ask twice', 1074, 124]].forEach(([t, x, y], k) => f.text(x, y, t, { size: 20, weight: 600, anchor: k === 3 ? 'end' : undefined, fill: ink[k] }));
    A.forEach(([t, ic, u, v, k]) => { const x = X(u), y = Y(v); f.circle(x, y, 18, { fill: C.white, stroke: k === 3 ? undefined : [C.sage, C.sand, C.clay][k], sw: 1.5 }); f.icon(ic, x - 10.5, y - 10.5, { size: 21, tone: k === 3 ? 'blue' : ['sageD', 'sandD', 'clayD'][k] }); f.text(x, y + 35, t, { size: 13.5, weight: 600, anchor: 'middle', fill: k === 3 ? C.white : C.ink }); });
    f.text(1096, 74, '▲ more people feel it', { size: 14, weight: 600, anchor: 'end' });
    f.arrow([[190, 645], [930, 645]], { tone: 'gray' }); f.text(24, 650, 'easy to take back', { size: 14, weight: 600 }); f.text(1096, 650, 'gone for good', { size: 14, weight: 600, anchor: 'end' });
  },
},
{
  name: 'ab-slots', w: 1120, h: 604,
  aria: 'Two software slots drawn as two coloured tracks over time; one line shows which slot the screen is running, it drops to slot B, fails three times and climbs back to slot A, and that climb is the accent',
  tag: { en: 'A/B slots · a bad update and the way back', zh: 'A/B 分区 · 坏的升级怎么退回来' },
  cap: { en: 'The new version is only ever written to the slot nobody is using. Follow the dark line: it is what the screen runs. It tries B, runs out of tries, and climbs back to A without a download, because A was never touched.', zh: '新版本只往没人用的那个槽里写。跟着深色线走就行，它是屏幕正在跑的东西：下去试 B，次数用完，又回到 A。回来不用下载，因为 A 从头到尾没人碰过。' },
  draw(f) {
    const boot = 24, tries = 3, back = 20, dark = boot * tries + back;
    const ph = [['idle', 88], ['dl', 176, 14 * 60], ['ver', 84, 38], ['t1', 64, boot], ['t2', 64, boot], ['t3', 64, boot], ['back', 76, back], ['idle2', 112], ['dl2', 100, 6 * 60], ['ver2', 46, 38], ['ok', 64, boot], ['run', 86]], X = {}; let x = 72; ph.forEach(([k, w, s]) => { X[k] = [x, x + w, s]; x += w; }); const end = x;
    f.title(`A broken update costs ${dark} seconds, then the old version is back`, 'a kitchen screen with two system slots; lengths of time are written, not drawn to scale; example timings');
    const ya = 226, yb = 392, h = 74, ra = ya + h + 21, rb = yb - 21, seg = (y, a, b, fill, o) => f.rect(a, y, b - a, h, { fill, ...o });
    // 用户看到的
    const scr = (cx, kind, o, t, s) => { const w = 112, hh = 70; f.rect(cx - w / 2 - 4, 88, w + 8, hh + 8, { r: 7, fill: C.dark }); ui(f, cx - w / 2, 92, w, hh, kind, { ...(o || {}), key: 'ab' + cx }); f.text(cx, 186, t, { size: 13.5, weight: 600, anchor: 'middle' }); f.text(cx, 203, s, { size: 12.5, fill: C.mut, anchor: 'middle' }); };
    scr(164, 'clock', { t: '3:00' }, 'Night', 'downloads quietly'); scr((X.t1[0] + X.t3[1]) / 2, 'sleep', null, 'Dark', `${tries} × ${boot} s, it will not start`); scr(X.idle2[0] + 30, 'clock', { t: '3:17' }, 'Same clock as before', 'nobody noticed'); scr(X.run[0] + 6, 'recipe', null, 'The next evening', 'the fixed one works');
    // A 槽
    f.clip('a', `M80,${ya} H${end - 8} q8,0 8,8 V${ya + h - 8} q0,8 -8,8 H80 q-8,0 -8,-8 V${ya + 8} q0,-8 8,-8 Z`, () => { seg(ya, 72, end, C.tealT); seg(ya, X.idle[0], X.ver[1], C.teal); seg(ya, X.back[0], X.ver2[1], C.teal); });
    // B 槽:下载时一点点填满
    f.clip('b', `M80,${yb} H${end - 8} q8,0 8,8 V${yb + h - 8} q0,8 -8,8 H80 q-8,0 -8,-8 V${yb + 8} q0,-8 8,-8 Z`, () => {
      seg(yb, 72, end, C.plumT); const fill = (d, v) => { f.path(`M${d[0]},${yb + h} C${d[0] + (d[1] - d[0]) * .4},${yb + h} ${d[0] + (d[1] - d[0]) * .5},${yb} ${d[1]},${yb} V${yb + h} Z`, { fill: C.plum }); seg(yb, v[0], v[1], C.plum); const n = Math.floor((v[1] - v[0]) / 12), g = (v[1] - v[0]) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) f.rect(v[0] + i * g + 2.5, yb + 7 + j * 12.4, g - 4, 8.6, { r: 2, fill: f.mix('plum', '#ffffff', .42) }); };
      fill(X.dl, X.ver); fill(X.dl2, X.ver2);
      ['t1', 't2', 't3'].forEach(k => seg(yb, X[k][0] + 1, X[k][1] - 1, f.shade('plum', -.16))); seg(yb, X.back[0], X.idle2[1], f.hatch({ tone: 'plum', bg: C.plumT, gap: 9, key: 'bad' })); seg(yb, X.ok[0], end, C.plum);
    });
    f.text(24, ya + 48, 'A', { size: 34, weight: 600, fill: C.tealD }); f.text(24, yb + 48, 'B', { size: 34, weight: 600, fill: C.plumD });
    f.text(90, ya + 31, 'Version 8', { size: 16, weight: 600 }); f.text(90, ya + 52, 'in use', { size: 13.5 }); f.text(X.t1[0] + 14, ya + 31, 'Version 8', { size: 15, weight: 600, fill: C.tealD }); f.text(X.t1[0] + 14, ya + 52, 'untouched, ready', { size: 13.5, fill: C.tealD }); f.text(X.back[0] + 14, ya + 31, 'Version 8', { size: 16, weight: 600 }); f.text(X.back[0] + 14, ya + 52, 'in use again', { size: 13.5 }); f.text(X.ok[0] + 12, ya + 31, 'Version 8', { size: 15, weight: 600, fill: C.tealD }); f.text(X.ok[0] + 12, ya + 52, 'kept as spare', { size: 13.5, fill: C.tealD });
    f.text(90, yb + 24, 'Version 7', { size: 15, weight: 600, fill: C.plumD }); f.text(90, yb + 43, 'old spare', { size: 13.5, fill: C.plumD }); f.text(X.dl[1] - 8, yb + 62, 'Version 9', { size: 15, weight: 600, anchor: 'end' });
    ['t1', 't2', 't3'].forEach((k, i) => { const cx = (X[k][0] + X[k][1]) / 2; f.path(`M${cx - 8},${yb + 21} l16,16 M${cx + 8},${yb + 21} l-16,16`, { stroke: C.white, w: 3 }); for (let j = 0; j < tries; j++) f.circle(cx + (j - 1) * 13, yb + 57, 4, { fill: j < tries - i - 1 ? C.white : f.shade('plum', -.16), stroke: C.white, sw: 1.2 }); });
    const bx = (X.back[0] + X.idle2[1]) / 2; f.pill(bx, yb + h / 2, 'marked bad', { tone: 'white', size: 13.5, h: 26 }); f.text(X.ok[0] + 12, yb + 31, 'Version 9.1', { size: 16, weight: 600 }); f.text(X.ok[0] + 12, yb + 52, 'in use', { size: 13.5 });
    // 屏幕正在跑哪一个
    const T = X.t1[0], K = X.back[0], O = X.ok[0]; f.arrow([[72, ra], [T - 6, ra], [T + 8, rb], [K - 12, rb]], { tone: 'ink', w: 5, head: false, r: 16 }); f.arrow([[K + 66, ra], [O - 6, ra], [O + 10, rb], [end - 14, rb]], { tone: 'ink', w: 5, head: false, r: 16 }); f.path(`M${end - 18},${rb - 10} L${end},${rb} L${end - 18},${rb + 10} Z`, { fill: C.ink });
    f.arrow([[K - 12, rb], [K + 2, rb], [K + 18, ra], [K + 66, ra]], { tone: 'blue', w: 7, head: false, r: 18 }); [[K - 12, rb], [K + 66, ra]].forEach(p => f.circle(...p, 6.5, { fill: C.white, stroke: C.blue, sw: 3 }));
    f.text(90, ra + 23, 'what the screen is running', { size: 13.5, weight: 600 }); f.text(K + 34, rb - 4, 'no tries left:', { size: 14, weight: 600, fill: C.blue }); f.text(K + 34, rb + 14, 'go back to A', { size: 14, weight: 600, fill: C.blue });
    // 时间
    const yt = yb + h + 26; [['dl', '14 min', 'writing to B'], ['ver', '38 s', 'checking']].forEach(([k, a, b]) => { const c = (X[k][0] + X[k][1]) / 2; f.text(c, yt, a, { size: 14, weight: 600, anchor: 'middle' }); f.text(c, yt + 18, b, { size: 13, fill: C.mut, anchor: 'middle' }); });
    f.bracket(X.t1[0], X.back[1], yt - 12, '', { tone: 'blue' }); f.text((X.t1[0] + X.back[1]) / 2, yt + 16, `${tries} × ${boot} s + ${back} s = ${dark} s`, { size: 16, weight: 600, fill: C.blue, anchor: 'middle' }); f.text((X.t1[0] + X.back[1]) / 2, yt + 35, 'the only time the screen is dark', { size: 13, fill: C.mut, anchor: 'middle' });
    const c2 = (X.dl2[0] + X.ver2[1]) / 2; f.text(c2, yt, '6 min + 38 s', { size: 14, weight: 600, anchor: 'middle' }); f.text(c2, yt + 18, 'fixed version', { size: 13, fill: C.mut, anchor: 'middle' }); const c3 = (X.ok[0] + X.run[1]) / 2; f.text(c3, yt, `${boot} s`, { size: 14, weight: 600, anchor: 'middle' }); f.text(c3, yt + 18, 'starts, marked good', { size: 13, fill: C.mut, anchor: 'middle' });
    f.foot('Dots are tries left. The start-up code takes one away before each attempt, so a system that hangs still loses its turn.');
  },
},
{
  name: 'snapshot-tree', w: 1120, h: 664,
  aria: 'A tree of ten sandbox snapshots growing to the right; each pale square is how big a snapshot looks and the solid corner is what it really stores; two bars at the bottom compare the totals and the short real one is the accent',
  tag: { en: 'Snapshot tree · looks big, stores little', zh: '沙箱快照树 · 看着大，其实很小' },
  cap: { en: 'Areas are true to scale. The pale square is what a program inside sees, the solid block is what this step added to the disk. Dead ends stay cheap, so throwing them away or going back costs almost nothing.', zh: '面积按真实比例画。浅色方块是里面的程序看到的大小，实心那块才是这一步真写进磁盘的。走不通的分支很便宜，丢掉或者退回去几乎不花什么。' },
  draw(f) {
    const N = { base: [null, 3.6, 0, 1, 'mist', 'Clean system'], tool: ['base', .85, 1, 1, 'mist', 'Tools installed'], repo: ['tool', .3, 2, 1, 'mist', 'Project copied in'], a1: ['repo', .16, 3, 0, 'clay', 'Rewrite it'], a2: ['a1', .09, 4, 0, 'clay', 'Tests fail'], b1: ['repo', .07, 3, 1, 'teal', 'Patch it instead'], b2: ['b1', .05, 4, 1, 'teal', 'Tests pass'], b3: ['b2', .03, 5, 1, 'teal', 'Kept'], c1: ['repo', .42, 3, 2, 'sand', 'Upgrade everything'], d1: ['base', .5, 1, 2, 'plum', 'Another project'] };
    const dead = { a1: 1, a2: 1, c1: 1 }, cum = k => k ? N[k][1] + cum(N[k][0]) : 0, keys = Object.keys(N), look = keys.reduce((a, k) => a + cum(k), 0), real = keys.reduce((a, k) => a + N[k][1], 0);
    f.title(`${['Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][keys.length - 8]} sandboxes look like ${look.toFixed(0)} GB and take ${real.toFixed(1)}`, 'each step stores only what it added; square areas are to scale; before the dropped branches are cleaned up; example sizes');
    const S = g => Math.sqrt(g) * 45, cx = c => 92 + c * 186, cy = r => 166 + r * 142, sq = k => { const s = S(cum(k)), x = cx(N[k][2]) - s / 2, y = cy(N[k][3]) - s / 2; return { s, x, y }; };
    // 枝
    keys.forEach(k => { const p = N[k][0]; if (!p) return; const a = sq(p), b = sq(k), x1 = a.x + a.s, x2 = b.x, y1 = cy(N[p][3]), y2 = cy(N[k][3]), m = (x1 + x2) / 2; f.path(`M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`, { tone: dead[k] ? f.mix(N[k][4], C.page, .45) : N[k][4], w: 6, cap: 'butt' }); });
    keys.forEach(k => {
      const [, g, , , c, t] = N[k], { s, x, y } = sq(k), own = S(g); f.rect(x, y, s, s, { r: 7, fill: C[c + 'T'], stroke: c, sw: dead[k] ? 1.4 : 1.8, dash: dead[k] ? '4 4' : undefined });
      f.rect(x, y + s - own, own, own, { r: k === 'base' ? 7 : Math.min(5, own / 3), fill: c });
      f.text(x, y + s + 19, t, { size: 14, weight: 600, fill: dead[k] ? C.mut : C.ink }); if (k !== 'base') f.text(x + (own > 28 ? 7 : own + 8), y + s - (own > 28 ? own + 7 : 9), `+${g < .1 ? g * 1000 + ' MB' : g.toFixed(2).replace(/0$/, '') + ' GB'}`, { size: 13, fill: C[c + 'D'], weight: 600 }); else f.text(x + s / 2, y + s / 2 + 6, '3.6 GB', { size: 15.5, weight: 600, anchor: 'middle' });
      if (k !== 'base') f.text(x + 8, y + 22, `looks ${cum(k).toFixed(1)}`, { size: 12.5, fill: C.mut });
    });
    // 退回去
    const a2 = sq('a2'), rp = sq('repo'); f.arrow([[a2.x + a2.s / 2, a2.y - 2], [a2.x + a2.s / 2, 92], [rp.x + rp.s / 2, 92], [rp.x + rp.s / 2, rp.y - 6]], { tone: 'ink', dash: '5 5', r: 16, w: 1.6 }); f.pill((a2.x + rp.x + rp.s) / 2 - 40, 92, 'go back, start over', { size: 13, h: 25 });
    const k3 = sq('b3'); f.path(`M${k3.x + k3.s / 2 - 13},${k3.y + k3.s / 2} l9,9 l17,-19`, { tone: 'tealD', w: 4 });
    [['a2'], ['c1']].forEach(([k]) => { const q = sq(k), a = q.x + q.s + 16, b = cy(N[k][3]) - (k === 'c1' ? 33 : 6); f.path(`M${a},${b} l13,13 M${a + 13},${b} l-13,13`, { tone: N[k][4] + 'D', w: 2.6 }); }); f.text(sq('c1').x + sq('c1').s + 16, cy(2) + 4, 'dropped, and', { size: 13.5, fill: C.mut }); f.text(sq('c1').x + sq('c1').s + 16, cy(2) + 22, '0.42 GB comes back', { size: 13.5, fill: C.mut });
    // 两条总账
    const bx = 160, W = linear(0, look, 0, 1096 - bx), y1 = 562, y2 = 608; let x = bx; f.text(24, y1 + 20, 'Looks like', { size: 15, weight: 600 }); f.text(24, y2 + 20, 'Really takes', { size: 15, weight: 600, fill: C.blue });
    keys.forEach(k => { f.rect(x + 1, y1, W(cum(k)) - 2, 30, { r: 4, fill: C[N[k][4] + 'T'], stroke: N[k][4], sw: 1.2, dash: dead[k] ? '4 4' : undefined }); f.text(x + W(cum(k)) / 2, y1 + 20, cum(k).toFixed(1), { size: 13, anchor: 'middle', fill: C[N[k][4] + 'D'] }); x += W(cum(k)); });
    f.rect(bx + 1, y2, W(real), 30, { r: 4, fill: C.blue }); f.text(bx + W(real) + 14, y2 + 21, `${real.toFixed(1)} GB, one part in ${Math.round(look / real)}`, { size: 16, weight: 600, fill: C.blue });
  },
},
{
  name: 'voice-turn', w: 1120, h: 640,
  aria: 'One exchange with a voice assistant drawn as sound: a person speaks in one colour, a gap of about a second follows and is the accent, the device answers in another colour and is cut off mid-sentence',
  tag: { en: 'One turn of talk · the pause you feel', zh: '语音的一个来回 · 你感到的那一下停顿' },
  cap: { en: 'You and the device, one line. The gap is where people decide the thing is slow, so it gets the only strong colour and its own magnified strip. More than half of it is the device making sure you have finished.', zh: '人和设备的声音画在一条线上。中间那段空白就是人觉得「它好慢」的地方，所以只有它用强调色，下面还单独放大。它有一大半是设备在确认你说完了没有。' },
  draw(f) {
    const u0 = .25, u1 = 2.15, st = [['making sure you stopped', .54, 'silence, still listening'], ['working out the answer', .27, 'first words of the reply'], ['turning it into sound', .16, 'first syllable']], gap = st.reduce((a, s) => a + s[1], 0), d0 = u1 + gap, cut = 5.02, stop = .2, end = 6.4;
    f.title(`The pause you feel is ${gap.toFixed(2)} seconds, and ${Math.round(st[0][1] / gap * 100)}% of it is waiting to be sure`, 'one request to a kitchen screen, example timings and synthetic waveforms');
    const x = linear(0, end, 24, 1096), y = 236, R = rng(5), P0 = 5.6;
    f.rect(x(u1), 92, x(d0) - x(u1), 330, { fill: C.tint });
    f.line(24, y, 1096, y, { tone: 'line', w: 1.4 });
    // 声波:每个音节一个包络
    const wave = (a, b, syl, tone, amp, o = {}) => { for (let px = x(a); px < x(b) - 2; px += P0) { const t = (px - x(a)) / (x(b) - x(a)), k = t * syl, e = Math.pow(Math.abs(Math.sin(Math.PI * k)), .7) * (.55 + .45 * Math.sin(Math.floor(k) * 2.3 + 1)), v = Math.max(2.4, amp * e * (.55 + .45 * R())); const fd = o.fade && px > x(o.fade) ? Math.max(0, 1 - (px - x(o.fade)) / (x(b) - x(o.fade))) : 1; f.rect(px, y - v * fd - .8, 3.4, 2 * v * fd + 1.6, { r: 1.7, fill: tone }); } };
    wave(u0, u1, 7, C.teal, 92); wave(d0, cut + stop, 8, C.plum, 82, { fade: cut }); 
    // 插话的声音压在它上面,往下错开一点
    for (let px = x(cut); px < x(5.95); px += P0) { const t = (px - x(cut)) / (x(5.95) - x(cut)), v = Math.max(2.4, 92 * Math.pow(Math.abs(Math.sin(Math.PI * t * 3)), .7) * (.55 + .45 * R())); if (px >= x(cut + stop)) f.rect(px, y - v, 3.4, 2 * v, { r: 1.7, fill: C.teal }); else f.rect(px, y - v - 3, 3.4, v + 1, { r: 1.7, fill: C.teal }); }
    f.text(x(u0), 112, 'You', { size: 16, weight: 600, fill: C.tealD }); f.text(x(d0) + 6, 112, 'The screen', { size: 16, weight: 600, fill: C.plumD }); f.text(x(cut), 112, 'You, cutting in', { size: 16, weight: 600, fill: C.tealD });
    const words = (L, yy, fill) => L.forEach(([t, s, o]) => f.text(x(s), yy, s && t, { size: 16, weight: 600, fill, ...o })); words([['“Ten', .25], ['minutes', .62], ['for', 1.2], ['the', 1.43], ['pasta.”', 1.7]], 364, C.tealD); words([['“Ten', 3.16], ['minutes,', 3.48], ['starting', 4.08], ['now.', 4.62]], 364, C.plumD); words([['“And', 5.02], ['salt?”', 5.42]], 364, C.tealD);
    f.text(x(u0), 388, 'written down as you speak, about 0.2 s behind', { size: 13, fill: C.mut }); f.text(x(d0) + 6, 388, 'was about to add: shall I remind you to stir?', { size: 13, fill: C.mut });
    // 停顿
    const gx = (x(u1) + x(d0)) / 2; f.text(gx, 160, gap.toFixed(2), { size: 40, weight: 600, anchor: 'middle', fill: C.blue }); f.text(gx, 182, 'seconds of nothing', { size: 13.5, weight: 600, anchor: 'middle', fill: C.blue });
    // 停嘴
    f.path(`M${x(cut)},${330} V340 H${x(cut + stop)} V330`, { tone: 'ink', w: 1.4 }); f.text(x(cut + stop) + 10, 342, `quiet ${stop.toFixed(1)} s later`, { size: 13, weight: 600 });
    // 放大
    const zy = 470, zh = 54, z = linear(0, gap, 24, 1096); f.path(`M${x(u1)},422 L24,${zy} H1096 L${x(d0)},422 Z`, { fill: C.tint }); let t = 0;
    st.forEach(([a, d, b], i) => { f.rect(z(t) + (i ? 1.5 : 0), zy, z(t + d) - z(t) - (i ? 1.5 : 0), zh, { r: 6, fill: [C.blue, f.mix('blue', C.page, .45), f.mix('blue', C.page, .68)][i] }); f.text(z(t) + 18, zy + 34, `${d.toFixed(2)} s`, { size: 19, weight: 600, fill: i ? C.ink : C.white }); f.text(z(t) + (i ? 4 : 0), zy + zh + 24, a, { size: 15, weight: 600 }); f.text(z(t) + (i ? 4 : 0), zy + zh + 43, b, { size: 13, fill: C.mut }); t += d; });
    f.foot('Shorten the first block and it starts to talk over people who pause to think. That trade is the real setting.');
  },
},
{
  name: 'event-stream', w: 1120, h: 640,
  aria: 'A river of five soft colours flowing through one day, thin at night and swollen at midday; the swelling at half past twelve belongs to one colour and turns into the accent there',
  tag: { en: 'Event stream · what the day is made of', zh: '事件河流图 · 一天都是些什么事' },
  cap: { en: 'Thickness is the number of events, and the layers are stacked around a moving centre so no layer wobbles more than it must. One stream changes colour only where the title points. Good for a cover, honest enough for a report.', zh: '厚度是事件的多少，几层叠在一条会移动的中线两边，哪一层都不会多晃一下。只有标题说的那一段换成强调色。能当封面，数字也对得上。' },
  draw(f) {
    const R = rng(21), n = 96, t = i => (i + .5) / 4, bump = L => h => L.reduce((a, [m, s, v]) => a + v * Math.exp(-(((h - m) / s) ** 2) / 2), 0);
    const S = [['Alerts', 'rose', [[3.1, .7, 5], [13.4, .8, 6], [19.2, 1.2, 4.5]], 1.4], ['Reviews', 'sage', [[10.9, 1.1, 9], [15.7, 1.2, 17]], 1], ['Test runs', 'sand', [[12.55, .82, 46], [17.2, 1.2, 14], [2.6, .7, 9]], 1.6], ['Messages', 'teal', [[9.4, 1.1, 19], [14.3, 1.5, 15], [20.4, 1.7, 13]], 1.8], ['Commits', 'plum', [[10.1, 1.1, 11], [11.9, .6, 10], [16.3, 1.4, 13], [21.6, 1, 6]], 1]].map(([name, c, b, base]) => { const g = bump(b); let w = 0; return { name, c, v: Array.from({ length: n }, (_, i) => { w = w * .9 + (R() - .5) * .09; return Math.max(1, Math.round((g(t(i)) + base) * (1 + w))); }) }; });
    const at = i => S.reduce((a, s) => a + s.v[i], 0), im = [...Array(n).keys()].sort((a, b) => at(b) - at(a))[0], tests = S[2], tot = S.reduce((a, s) => a + s.v.reduce((p, q) => p + q, 0), 0);
    const hr = `${Math.floor(im / 4)}:${String(im % 4 * 15).padStart(2, '0')}`, pct = Math.round(tests.v[im] / at(im) * 100);
    f.title(`At ${hr}, ${pct}% of everything that happens is a test run`, `${Math.round(tot).toLocaleString('en-US')} events in one day of a small team and its agents, counted every 15 minutes; simulated`);
    const x = linear(0, 24, 24, 1096), k = 5.9, m = S.length;
    // 让各层晃动最小的底边(Byron & Wattenberg 2008),再整体放到画面中间
    const lo = Array.from({ length: n }, (_, i) => -S.reduce((a, s, j) => a + (m - j) * s.v[i], 0) / (m + 1)), mid = 332, edge = [lo.map(v => mid + v * k + 26)]; S.forEach((s, j) => edge.push(edge[j].map((v, i) => v + s.v[i] * k)));
    const crv = e => f.smooth(e.map((v, i) => [x(t(i)), v]));
    const rev = e => { const p = e.map((v, i) => [x(t(i)), v]), d = f.smooth(p), q = d.match(/-?[\d.]+,-?[\d.]+/g); return 'L' + q.reverse().map((s, i) => (i === 0 ? s + ' ' : (i % 3 === 1 ? 'C' : '') + s)).join(' '); };
    S.forEach((s, j) => {
      const d = crv(edge[j]) + ' ' + rev(edge[j + 1]) + ' Z', hot = s === tests; f.path(d, { fill: hot ? f.grad('hot', [[0, 'sand'], [(im - 9) / 96, 'sand'], [(im - 3.5) / 96, 'blue'], [(im + 3.5) / 96, 'blue'], [(im + 9) / 96, 'sand'], [1, 'sand']], 'x') : s.c, stroke: C.page, w: 1.6 });
      // 层里几条细纹,跟着水流走
      [.25, .5, .75].forEach(q => f.path(f.smooth(edge[j].map((v, i) => [x(t(i)), v + s.v[i] * k * q]).filter((_, i) => i % 3 === 0)), { stroke: C.white, w: .9, op: .38 }));
    });
    // 名字写在各自最厚的地方
    S.forEach((s, j) => { const lim = { 'Test runs': [66, 74], Alerts: [6, 20], Messages: [30, 42] }[s.name] || [54, 80]; let b = lim[0]; for (let i = lim[0]; i <= lim[1]; i++) if (s.v[i] > s.v[b]) b = i; const th = s.v[b] * k, y = (edge[j][b] + edge[j + 1][b]) / 2, sz = Math.max(14, Math.min(s.name === 'Commits' ? 19 : 24, th * .3)); f.raw(`<text data-ok="line overlap" x="${x(t(b)).toFixed(1)}" y="${(y + sz * .35).toFixed(1)}" font-size="${sz.toFixed(1)}" font-weight="600" text-anchor="middle" fill="${C.ink}">${s.name}</text>`); });
    const y0 = edge[2][im], y1 = edge[3][im]; f.raw(`<text data-ok="line" x="${x(t(im)).toFixed(1)}" y="${((y0 + y1) / 2 + 8).toFixed(1)}" font-size="34" font-weight="600" text-anchor="middle" fill="${inkOn(C.blue)}">${pct}%</text>`);
    f.path(`M${x(t(im))},${edge[0][im] - 6} V104`, { tone: 'blue', w: 1.6 }); f.text(x(t(im)) + 12, 118, hr, { size: 24, weight: 600, fill: C.blue }); f.text(x(t(im)) + 12, 138, `${Math.round(tests.v.slice(im - 2, im + 2).reduce((a, b) => a + b, 0))} test runs in one hour`, { size: 14, fill: C.mut }); 
    // 天色当坐标轴
    const ya = 584; f.rect(24, ya, 1072, 14, { r: 7, fill: f.grad('sky', Array.from({ length: 13 }, (_, i) => [i / 12, f.ramp('sky', i / 12)]), 'x') });
    [0, 3, 6, 9, 12, 15, 18, 21, 24].forEach(h => f.text(x(h), ya + 34, `${h}:00`, { size: 13, fill: C.mut, anchor: h === 0 ? undefined : h === 24 ? 'end' : 'middle' }));
const u = 20 * k; f.path(`M30,150 h10 m-5,0 v${u} m-5,0 h10`, { tone: 'ink', w: 1.4 }); f.text(50, 150 + u / 2 - 2, '20 events', { size: 14, weight: 600 }); f.text(50, 150 + u / 2 + 16, 'in 15 minutes', { size: 13, fill: C.mut });
  },
},
{
  name: 'knowledge-strata', w: 1120, h: 716,
  aria: 'A cut through the ground with four layers of what a team of agents knows, from pale chat logs at the surface to dark principles at the bottom; one incident is traced sinking through all four and is the accent',
  tag: { en: 'Layers of knowledge · what sinks and what stays', zh: '知识分层 · 什么会沉到底' },
  cap: { en: 'Thickness follows the count on a log scale, colour darkens with age. The one bright line is a single bad night, retold at each depth: long and local at the top, short and general at the bottom. Fossils are the examples a rule still needs to be believed.', zh: '厚度按数量的对数画，越往下颜色越深。那条亮线是同一个糟糕的晚上，在每一层换一种说法：上面长而具体，底下短而通用。化石是例子，一条规矩要让人信，还得留着它。' },
  draw(f) {
    const L = [['Session logs', 1840, 'everything that was said', f.mix('sandT', 'sand', .3), 'kept 90 days'], ['Notes', 312, 'one thing learned, one page', f.mix('sand', 'clay', .32), 'read when it comes up'], ['Rules', 46, 'always do, never do', f.mix('clay', 'clayD', .42), 'read every morning'], ['Principles', 7, 'why the rules are the rules', f.mix('clayD', 'silicon', .55), 'known by heart']];
    f.title(`${L[0][1].toLocaleString('en-US')} sessions press down into ${L[3][1]} principles`, 'what one team of agents has kept after a year; layer thickness is the count on a log scale; example numbers');
    const top = 188, bot = 692, lg = L.map(l => Math.log10(l[1])), tot = lg.reduce((a, b) => a + b, 0), R = rng(8), ys = [top]; lg.forEach((v, i) => ys.push(ys[i] + v / tot * (bot - top)));
    const wob = [[7, 190, .4], [11, 260, 1.2], [10, 210, 2.6], [8, 300, .3], [0, 100, 0]], yb = (i, x) => ys[i] + wob[i][0] * Math.sin(x / wob[i][1] + wob[i][2]) + wob[i][0] * .4 * Math.sin(x / 57 + i), pts = i => Array.from({ length: 41 }, (_, j) => [24 + j * 26.8, yb(i, 24 + j * 26.8)]);
    // 地面以上
    f.clip('all', `M24,100 q0,-12 12,-12 H1084 q12,0 12,12 V${bot - 12} q0,12 -12,12 H36 q-12,0 -12,-12 Z`, () => {
      f.rect(24, 88, 1072, 130, { fill: f.grad('air', [[0, f.mix('mistT', 'mist', .3)], [1, f.mix('sandT', C.page, .5)]]) }); f.circle(880, 130, 17, { fill: f.mix('sand', '#ffffff', .3) });
      f.path(`M24,196 Q180,118 360,176 T720,160 T1096,150 V230 H24 Z`, { fill: f.mix('sageT', 'sage', .35) });
      L.forEach((l, i) => { f.path(f.smooth(pts(i)) + ` L1096,${bot} L24,${bot} Z`, { fill: l[3] }); for (let k = 1; k < [5, 4, 3, 2][i]; k++) { const q = k / [5, 4, 3, 2][i]; f.path(f.smooth(pts(i).map(([x], j) => [x, yb(i, x) * (1 - q) + yb(i + 1, x) * q + 2.2 * Math.sin(x / 41 + k * 2)])), { stroke: f.shade(l[3], i < 3 ? -.1 : .14), w: 1.1 }); } });
      f.path(f.smooth(pts(0)), { tone: 'sageD', w: 5 });
      // 每层里埋着的东西:气泡、纸页、砖缝
      const seen = [], put = (n, i, fn) => { for (let k = 0; k < n * 6 && n; k++) { const x = 40 + R() * 1040, q = .13 + R() * .72, y = yb(i, x) * (1 - q) + yb(i + 1, x) * q; if ((x < 312 && Math.abs(q - .42) < .5) || (x > 392 && x < 812 && Math.abs(y - (ys[i] + ys[i + 1]) / 2) < 34) || x > 812 - (i === 0 ? 30 : 0) || (x > 330 && x < 440 && i > 0) || seen.some(p => Math.abs(p[0] - x) < 44 - i * 6 && Math.abs(p[1] - y) < 21)) continue; seen.push([x, y]); n--; fn(x, y, R()); } };
      put(30, 0, (x, y, r) => { const w = 12 + r * 20, c = f.shade(L[0][3], -.1 - r * .08); f.path(`M${x},${y} h${w} q4,0 4,4 v5 q0,4 -4,4 h${-w + 6} l-5,5 v-5 q-5,0 -5,-4 v-5 q0,-4 4,-4 Z`, { fill: c }); });
      put(16, 1, (x, y, r) => f.raw(`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(r * 70 - 35).toFixed(0)})"><rect x="-7" y="-9" width="14" height="18" rx="2" fill="${f.shade(L[1][3], .32)}"/><path d="M-4,-4 h8 M-4,0 h8 M-4,4 h5" stroke="${L[1][3]}" stroke-width="1.4"/></g>`));
      put(9, 2, (x, y, r) => f.rect(x, y - 4, 26 + r * 26, 8, { r: 2, fill: f.shade(L[2][3], .16) }));
    });
    // 地面上的人
    const gx = 566; person(f, gx + 46, yb(0, gx + 46) + 3, 70, 'l', { shirt: 'plum' }); f.g({ transform: `translate(${gx - 2},${yb(0, gx) + 2})` }, () => { f.rect(-34, -13, 62, 13, { r: 2, fill: 'wood' }); f.path('M-22,-14 L-28,-42 H4 L10,-14 Z', { fill: C.dark }); });
    f.text(gx + 92, 142, 'today', { size: 14, weight: 600 });
    // 层名和数量
    L.forEach(([n, c, s, , u], i) => {
      const m = (ys[i] + ys[i + 1]) / 2 + (i === 0 ? 4 : 0), q = i > 2 ? C.darktext : C.ink, num = c.toLocaleString('en-US'), sz = [40, 34, 28, 24][i];
      if (i === 3) { f.text(48, m + 8, n, { size: 21, weight: 600, fill: q }); f.text(60 + tw(n, 21, 600), m + 8, s, { size: 13.5, fill: q }); f.text(1072, m + 9, num, { size: sz, weight: 600, anchor: 'end', fill: q }); f.text(1048, m + 8, u, { size: 13, anchor: 'end', fill: q }); return; }
      f.text(48, m - 4, n, { size: 21, weight: 600, fill: q }); f.text(48, m + 17, s, { size: 13.5, fill: q }); f.text(1072, m, num, { size: sz, weight: 600, anchor: 'end', fill: q }); f.text(1072, m + 20, u, { size: 13, anchor: 'end', fill: q });
    });
    // 一件事往下沉
    const P = L.map((_, i) => [404 + i * 9, (ys[i] + ys[i + 1]) / 2 + (i === 0 ? 4 : 0)]), W = [['“The clean-up script ate the logs we needed.”', 'Tuesday, 02:10, forty minutes of chat'], ['Copy the logs out before cleaning a build', 'with the command that does it'], ['Archive first, then delete', 'checked by a script'], ['Keep a way back', '']];
    f.path(`M${gx - 30},${yb(0, 536) + 6} C${gx - 60},${ys[0] + 60} ${P[0][0]},${ys[0] + 20} ${P[0][0]},${P[0][1]} ` + P.slice(1).map((p, i) => `C${P[i][0]},${(P[i][1] + p[1]) / 2} ${p[0]},${(P[i][1] + p[1]) / 2} ${p[0]},${p[1]}`).join(' '), { stroke: C.white, w: 8 });
    f.path(`M${gx - 30},${yb(0, 536) + 6} C${gx - 60},${ys[0] + 60} ${P[0][0]},${ys[0] + 20} ${P[0][0]},${P[0][1]} ` + P.slice(1).map((p, i) => `C${P[i][0]},${(P[i][1] + p[1]) / 2} ${p[0]},${(P[i][1] + p[1]) / 2} ${p[0]},${p[1]}`).join(' '), { tone: 'blue', w: 4 });
    P.forEach(([x, y], i) => { f.circle(x, y, 9 - i, { fill: C.white, stroke: C.blue, sw: 3.4 }); const q = i > 2 ? C.darktext : C.ink, one = !W[i][1]; f.text(x + 22, y + (one ? 5.5 : -3), W[i][0], { size: [15, 15.5, 16.5, 18][i], weight: 600, fill: q }); if (!one) f.text(x + 22, y + 16, W[i][1], { size: 13, fill: q }); });
    // 化石:菊石、叶子、甲虫
    const foss = (x, y, s, c, kind) => f.g({ transform: `translate(${x},${y}) scale(${s})`, fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round' }, () => {
      if (kind === 'shell') { const sp = (k0, k1, g = 1) => Array.from({ length: 70 }, (_, i) => { const a = k0 + i / 69 * (k1 - k0), r = 1.6 * Math.exp(.158 * a) * g; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' L'); f.raw(`<path d="M${sp(0, 17.6)}"/>`); for (let a = 7; a < 17.6; a += .42) { const r = 1.6 * Math.exp(.158 * a), r0 = r * Math.exp(-.158 * 6.283) * 1.08; f.raw(`<path d="M${(r0 * Math.cos(a)).toFixed(1)},${(r0 * Math.sin(a)).toFixed(1)} L${(r * .96 * Math.cos(a + .1)).toFixed(1)},${(r * .96 * Math.sin(a + .1)).toFixed(1)}" stroke-width="1.3"/>`); } }
      if (kind === 'leaf') { f.raw('<path d="M-24,14 Q-14,-18 24,-20 Q22,14 -24,14 Z M-32,20 L18,-15"/>'); for (let i = 0; i < 5; i++) f.raw(`<path d="M${-17 + i * 7.5},${9.4 - i * 5.2} l${3 + i * .5},-9 M${-17 + i * 7.5},${9.4 - i * 5.2} l10,${1.5 - i * .3}" stroke-width="1.3"/>`); }
      if (kind === 'bug') f.raw('<path d="M0,-12 Q13,-10 13,6 Q12,20 0,21 Q-12,20 -13,6 Q-13,-10 0,-12 Z M0,-12 V21 M-8,-11 Q-7,-20 0,-20 Q7,-20 8,-11 M-4,-20 l-6,-8 M4,-20 l6,-8 M-12,-2 l-10,-5 M-13,7 h-11 M-11,15 l-9,7 M12,-2 l10,-5 M13,7 h11 M11,15 l9,7"/>');
    });
    [['leaf', 1.05, -.42, 0, 4, 'fossil: the chat itself'], ['shell', 1.3, -.46, 1, -6, 'fossil: the log it saved'], ['bug', .95, .55, 2, -8, 'fossil: the bug']].forEach(([kind, sc, sh, i, dy, t]) => { const y = (ys[i] + ys[i + 1]) / 2 + dy; foss(846, y, sc, f.shade(L[i][3], sh), kind); f.text(846, y + [44, 50, 40][i], t, { size: 12.5, anchor: 'middle' }); });
  },
},
{
  name: 'who-talks', w: 1120, h: 684,
  aria: 'Six services set around a circle with ribbons between them as wide as the number of messages; the ribbon between the assistant and the log is the widest and is the accent',
  tag: { en: 'Who talks to whom · chord diagram', zh: '服务之间的弦图 · 谁跟谁说得最多' },
  cap: { en: 'A ribbon is as wide at each end as what that end sends, so a lopsided ribbon is a one-way habit. Arcs and ribbons come from one table of counts. Change a count and the circle turns.', zh: '一条带子在哪一头有多宽，就是那一头发出去多少，所以一头宽一头窄说明只有单方面在说。圆弧和带子都从同一张计数表算出来，改一个数，整个圆都会转。' },
  draw(f) {
    const S = [['Assistant', 'teal'], ['Log', 'rail'], ['Home devices', 'clay'], ['Phone app', 'sage'], ['Timers', 'sand'], ['Memory', 'plum']];
    // 每小时条数,行发给列
    const M = [[0, 940, 170, 210, 90, 420], [14, 0, 6, 10, 4, 8], [130, 240, 0, 60, 20, 10], [190, 80, 70, 0, 60, 24], [60, 130, 30, 80, 0, 12], [390, 60, 8, 20, 10, 0]];
    const n = S.length, out = M.map(r => r.reduce((a, b) => a + b, 0)), all = out.reduce((a, b) => a + b, 0), pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j, M[i][j] + M[j][i]]); pairs.sort((a, b) => b[2] - a[2]); const top = pairs[0], pct = Math.round(top[2] / all * 100);
    f.title(`The ${S[top[0]][0].toLowerCase()} writing its diary is ${pct}% of all the talk`, `${all.toLocaleString('en-US')} messages between six services in one busy hour; each end of a ribbon is as wide as what that end sends; example counts`);
    const cx = 560, cy = 388, r = 226, pad = .035, k = (2 * Math.PI - pad * n) / all, pt = (rr, a) => [cx + rr * Math.sin(a), cy - rr * Math.cos(a)], F = p => p.map(v => v.toFixed(1)).join(',');
    let a = -1.02; const G = [], seg = {}; out.forEach((o, i) => { const a0 = a; for (let q = 0; q < n; q++) { const j = (i - q + n * 2) % n; if (j === i) continue; seg[i + '-' + j] = [a, a + M[i][j] * k]; a += M[i][j] * k; } G.push([a0, a]); a += pad; });
    const big = (p, q) => q - p > Math.PI ? 1 : 0, ctl = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI), h = Math.min(d, 2 * Math.PI - d) / 2, m = d > Math.PI ? (a + b) / 2 + Math.PI : (a + b) / 2; return F(pt((r - 5) * (1 - Math.sin(h) ** 1.5), m)); }, rib = ([i, j], o) => { const [p0, p1] = seg[i + '-' + j], [q0, q1] = seg[j + '-' + i], R = r - 5; f.path(`M${F(pt(R, p0))} A${R},${R} 0 ${big(p0, p1)} 1 ${F(pt(R, p1))} Q${ctl(p1, q0)} ${F(pt(R, q0))} A${R},${R} 0 ${big(q0, q1)} 1 ${F(pt(R, q1))} Q${ctl(q1, p0)} ${F(pt(R, p0))} Z`, o); };
    f.circle(cx, cy, r - 5, { fill: C.zone, op: .55 });
    // 量小的先画;颜色跟着发得多的那一方
    [...pairs].slice(1).reverse().forEach(p => { const s = M[p[0]][p[1]] >= M[p[1]][p[0]] ? p[0] : p[1]; rib(p, { fill: f.mix(S[s][1], C.page, .3), op: .82, stroke: C.page, w: .8 }); }); rib(top, { fill: C.blue, stroke: C.page, w: 1.2 });
    G.forEach(([p, q], i) => { const A = r, B = r + 20; f.path(`M${F(pt(A, p))} A${A},${A} 0 ${big(p, q)} 1 ${F(pt(A, q))} L${F(pt(B, q))} A${B},${B} 0 ${big(p, q)} 0 ${F(pt(B, p))} Z`, { fill: S[i][1] }); const m = (p + q) / 2, [x, y] = pt(B + 18, m), s = Math.sin(m), an = Math.abs(s) < .2 ? 'middle' : s < 0 ? 'end' : undefined, dy = -Math.cos(m) * 10; f.text(x, y + dy + 1, S[i][0], { size: 18, weight: 600, anchor: an }); f.text(x, y + dy + 20, `sends ${out[i].toLocaleString('en-US')}`, { size: 13.5, fill: C.mut, anchor: an }); });
    f.stat(24, 158, `${pct}%`, '', '', { size: 62, fill: C.blueD }); f.text(24, 186, `${M[top[0]][top[1]]} messages out, ${M[top[1]][top[0]]} back`, { size: 15, weight: 600 }); f.para(24, 208, 250, 'Every thought is saved at once. Saving them in one batch per answer would cut this ribbon to a thread.', { size: 13.5, fill: C.mut, lh: 19 });
    const s2 = pairs[1]; f.text(1096, 612, `Next: ${S[s2[0]][0].toLowerCase()} and ${S[s2[1]][0].toLowerCase()}`, { size: 15, weight: 600, anchor: 'end' }); f.text(1096, 632, `${M[s2[0]][s2[1]]} out, ${M[s2[1]][s2[0]]} back: a real conversation`, { size: 13.5, fill: C.mut, anchor: 'end' });
  },
},
{
  name: 'attention-budget', w: 1120, h: 628,
  aria: 'One working day drawn twice as a strip: above, fourteen interruptions chop it into crumbs; below, coloured threads gather the same fourteen into three visits and long unbroken blocks appear, which are the accent',
  tag: { en: 'Attention budget · fourteen pings or three visits', zh: '一天能被打断几次 · 十四次和三次' },
  cap: { en: 'The questions are the same and so is the time spent answering. What changes is the cost of getting back into the work, paid fourteen times above and three times below. Follow any thread to see how long that question waited for the next visit.', zh: '问题还是那些问题，回答花的时间也一样。变的是「重新进入状态」的代价：上面付了十四次，下面付三次。顺着任何一根线看，就知道那个问题等到下一次来看等了多久。' },
  draw(f) {
    const D0 = 9, D1 = 18, ans = 3, back = 12, whole = 45, visit = [11.25, 14.25, 17.1];
    const Q = [9.3, 9.72, 10.2, 10.55, 11.1, 11.75, 12.2, 12.95, 13.3, 13.72, 14.6, 15.1, 15.62, 16.7].map((t, i) => ({ t, c: ['teal', 'teal', 'sand', 'teal', 'plum', 'sand', 'teal', 'teal', 'plum', 'teal', 'sand', 'teal', 'teal', 'sand'][i] }));
    const cut = ev => { const free = []; let t = D0; ev.forEach(([a, n]) => { if (a > t) free.push([t, a]); t = Math.max(t, a + (n * ans + back) / 60); }); if (t < D1) free.push([t, D1]); return free; };
    const E1 = Q.map(q => [q.t, 1]), V = visit.map((v, i) => [v, Q.filter(q => q.t <= v && q.t > (visit[i - 1] ?? 0))]), E2 = V.map(([v, q]) => [v, q.length]), F1 = cut(E1), F2 = cut(E2), big = F => F.filter(([a, b]) => (b - a) * 60 >= whole).reduce((s, [a, b]) => s + b - a, 0), hm = h => { const m = Math.round(h * 60), H = Math.floor(m / 60); return H ? `${H} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
    f.title(`The same ${Q.length} questions in three visits leave ${hm(big(F2))} of whole time, not ${hm(big(F1))}`, `one example day; each answer takes ${ans} minutes, getting back into the work takes ${back}; whole means ${whole} minutes or more`);
    const x = linear(D0, D1, 24, 1096), h = 76, ya = 158, yb = 430;
    const strip = (y, F, ev, big2) => {
      f.rect(24, y, 1072, h, { r: 8, fill: f.hatch({ tone: 'line', bg: C.zone, gap: 7, w: 1.2, key: 'back' }) });
      F.forEach(([a, b]) => { const w = x(b) - x(a), ok = (b - a) * 60 >= whole; f.rect(x(a) + 1, y, w - 2, h, { r: Math.min(8, w / 3), fill: ok ? C.blue : C.zone2 }); if (ok) f.text((x(a) + x(b)) / 2, y + h / 2 + 7, hm(b - a), { size: big2 ? 22 : 18, weight: 600, anchor: 'middle', fill: C.white }); });
    };
    strip(ya, F1, E1); strip(yb, F2, E2, true); const sw = x(D0 + ans / 60) - x(D0);
    // 线:从被打断的那一刻,落到下一次统一处理
    V.forEach(([v, qs]) => qs.forEach((q, i) => { const x1 = x(q.t) + sw / 2, x2 = x(v) + (i + .5) * sw; f.path(`M${x1},${ya + h} C${x1},${ya + h + 110} ${x2},${yb - 110} ${x2},${yb}`, { tone: q.c, w: 3.4, cap: 'butt' }); }));
    Q.forEach(q => { const a = x(q.t); f.rect(a, ya - 9, sw, h + 9, { fill: q.c }); f.circle(a + sw / 2, ya - 14, 8.5, { fill: q.c }); });
    V.forEach(([v, qs]) => { qs.forEach((q, i) => f.rect(x(v) + i * sw, yb, sw + .3, h + 8, { fill: q.c })); f.text(x(v) + qs.length * sw / 2, yb + h + 30, `${qs.length} at once`, { size: 14, weight: 600, anchor: 'middle' }); });
    f.text(24, ya - 38, 'As they come', { size: 17, weight: 600 }); f.text(24 + tw('As they come', 17, 600) + 12, ya - 38, `${Q.length} times pulled out of the work`, { size: 14, fill: C.mut });
    f.text(24, yb - 22, 'Three visits a day', { size: 17, weight: 600 });
    const wait = V.reduce((s, [v, qs]) => s + qs.reduce((a, q) => a + v - q.t, 0), 0) / Q.length;
    for (let t = D0; t <= D1; t++) { f.text(x(t), yb + h + 58, `${t}:00`, { size: 13, fill: C.mut, anchor: t === D0 ? undefined : t === D1 ? 'end' : 'middle' }); }
    let cx = 24; [['blue', 'whole time'], ['zone2', 'crumbs, too short to start anything'], ['hatch', 'getting back into it']].forEach(([c, t]) => { f.rect(cx, 590, 24, 14, { r: 4, fill: c === 'hatch' ? f.hatch({ tone: 'line', bg: C.zone, gap: 7, w: 1.2, key: 'back' }) : c, stroke: c === 'hatch' ? C.line : undefined }); f.text(cx + 32, 602, t, { size: 13.5 }); cx += 32 + tw(t, 13.5) + 26; });
    [['teal', 'agents'], ['sand', 'people'], ['plum', 'machines']].forEach(([c, t]) => { f.circle(cx + 6, 597, 6, { fill: c }); f.text(cx + 18, 602, t, { size: 13.5 }); cx += 18 + tw(t, 13.5) + 20; });
    f.text(1096, 602, `average wait: ${Math.round(wait * 60)} min`, { size: 13.5, weight: 600, anchor: 'end' });
  },
},
{
  name: 'handoff-blur', w: 1120, h: 632,
  aria: 'One kitchen photo passed along three agents, coarser at each hand-off until the lemons cannot be counted; a separate line carries a link past all of them and the last agent sees the photo sharp, which is the accent',
  tag: { en: 'Hand-offs · a summary of a summary', zh: '层层转述 · 总结的总结还剩多少' },
  cap: { en: 'The blur is computed: each hand-off averages the picture into a quarter as many cells. Ask one concrete question at every step and the loss stops being abstract. The fix costs one line: pass the link along with the summary.', zh: '糊是真算出来的：每转述一次，画面就平均成原来四分之一的格子。每一步都问同一个具体的问题，丢了多少就看得见了。补救只要一行：把原文的链接跟着总结一起传。' },
  draw(f) {
    const nx = [48, 24, 12, 6], cells = nx.map(n => n * n * 2 / 3), pct = c => c / cells[0] * 100, say = v => v < 10 && v % 1 ? v.toFixed(v < 2 ? 1 : 0) : v.toFixed(0);
    f.title(`Three summaries later, ${say(pct(cells[3]))}% of the picture is left; a link keeps all of it`, 'one photo described from agent to agent, each hand-off keeps a quarter of the detail; the blur is computed, the answers are an illustration');
    // 一张静物,用多边形写,清楚的那份直接画,糊的那几份拿它采样。坐标:宽 3 高 2
    const wall = f.mix('mistT', 'mist', .5), lemon = '#e6cf7c', A = [
      [[[0, 0], [3, 0], [3, 2], [0, 2]], wall], [[[1.95, .18], [2.72, .18], [2.72, .98], [1.95, .98]], C.white], [[[2.02, .25], [2.65, .25], [2.65, .91], [2.02, .91]], f.mix('sageT', 'sage', .5)], [[[2.02, .91], [2.02, .7], [2.22, .5], [2.36, .66], [2.48, .56], [2.65, .74], [2.65, .91]], C.sageD],
      [[[0, 1.34], [3, 1.34], [3, 2], [0, 2]], C.wood], [[[0, 1.34], [3, 1.34], [3, 1.4], [0, 1.4]], f.shade('wood', -.16)],
      [blob(.62, .82, .3, .34, 180, 360), f.shade('teal', -.3)], [blob(.62, .84, .22, .25, 180, 360), wall], [[[.94, 1.12], [1.2, .8], [1.28, .86], [1.0, 1.4]], f.shade('teal', -.22)], [[[.28, 1.54], [.34, .92], [.9, .92], [.98, 1.54]], C.teal], [[[.46, .92], [.5, .84], [.74, .84], [.78, .92]], f.shade('teal', -.3)],
      [blob(1.52, 1.14, .15, .125), lemon], [blob(1.98, 1.15, .15, .125), f.shade(lemon, -.06)], [blob(1.75, 1.06, .16, .135), f.shade(lemon, .16)], [blob(1.75, 1.2, .46, .46, 0, 180), C.clay], [[[1.29, 1.2], [2.21, 1.2], [2.19, 1.26], [1.31, 1.26]], f.shade('clay', .25)],
      [[[2.46, 1.3], [2.78, 1.3], [2.75, 1.68], [2.49, 1.68]], C.plum], [[[2.46, 1.3], [2.78, 1.3], [2.775, 1.36], [2.463, 1.36]], f.shade('plum', .4)],
    ];
    f.use(lemon);
    const at = (x, y) => { for (let i = A.length; i--;) if (inside(A[i][0], x, y)) return A[i][1]; return wall; };
    const w = 236, h = w * 2 / 3, X = i => 24 + i * 278.7, y = 126, rr = (x, y) => `M${x + 10},${y} h${w - 20} q10,0 10,10 v${h - 20} q0,10 -10,10 h${-(w - 20)} q-10,0 -10,-10 v${-(h - 20)} q0,-10 10,-10 Z`;
    const pic = (k, x, y, n, hot) => {
      f.clip('p' + k, rr(x, y), () => {
        if (!n) A.forEach(([q, c]) => f.poly(q.map(p => [x + p[0] / 3 * w, y + p[1] / 2 * h]), { close: true, fill: c }));
        else { f.raw('<g shape-rendering="crispEdges">'); const s = 3 / n, m = n * 2 / 3, px = w / n; for (let j = 0; j < m; j++) { let run = null; for (let i = 0; i <= n; i++) { let c = null; if (i < n) { const cs = []; for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) cs.push(at((i + (a + .5) / 7) * s, (j + (b + .5) / 7) * s)); c = mean(cs); } if (run && run.c !== c) { f.use(run.c); f.raw(`<rect x="${(x + run.i * px).toFixed(1)}" y="${(y + j * px).toFixed(1)}" width="${((i - run.i) * px + .5).toFixed(1)}" height="${(px + .5).toFixed(1)}" fill="${run.c}"/>`); run = null; } if (!run) run = { c, i }; } } f.raw('</g>'); }
      });
      f.path(rr(x, y), { tone: hot ? 'blue' : 'ink', w: hot ? 3.4 : 1.4 });
    };
    const T = [['The photo', '“Three lemons.”'], ['First summary', '“Three lemons, I think.”'], ['Second summary', '“Some fruit in a bowl.”'], ['Third summary', '“Something orange.”']];
    f.text(24, y - 18, 'Every agent gets the same question: what is in the bowl?', { size: 16, weight: 600 }); T.forEach(([t, a], i) => {
      const x = X(i); pic(i, x, y, i ? nx[i] : 0); if (i < 3) f.path(`M${x + w + 8},${y + h / 2} h22 m-8,-8 l8,8 l-8,8`, { tone: 'gray', w: 2.4 });
      f.text(x, y + h + 27, t, { size: 15.5, weight: 600 }); f.text(x + w, y + h + 27, `${say(pct(cells[i]))}%`, { size: 15.5, weight: 600, anchor: 'end' }); f.text(x, y + h + 50, a, { size: 14.5, fill: C.mut });
    });
    // 链接绕过所有人
    const y2 = 400, xe = X(3), my = y2 + h / 2; f.path(`M${X(0) + 36},${y + h + 66} V${my - 26} q0,26 26,26 H${xe - 16}`, { tone: 'blue', w: 4 }); f.path(`M${xe - 20},${my - 9} L${xe - 3},${my} L${xe - 20},${my + 9} Z`, { fill: C.blue }); pic('L', xe, y2, 0, true);
    f.pill(X(1) + 60, my, 'a link to the photo, sent along with every summary', { size: 15, weight: 600, h: 36, pad: 18 });
    f.text(xe, y2 + h + 27, 'The same third agent', { size: 15.5, weight: 600 }); f.text(xe + w, y2 + h + 27, '100%', { size: 15.5, weight: 600, anchor: 'end', fill: C.blue }); f.text(xe, y2 + h + 50, '“Three lemons.”', { size: 14.5, weight: 600, fill: C.blue });
  },
},
{
  name: 'latency-journey', w: 1120, h: 650,
  aria: 'Four waits drawn as four journeys in one landscape: a street, a road to the next city, a ring around the Earth and a loop out to the Moon and back, which is the accent',
  tag: { en: 'Waiting as distance · from memory to a model', zh: '把等待画成路程 · 从内存到模型' },
  cap: { en: 'One nanosecond is one metre. Nobody has a feel for eighty microseconds, but everyone knows how far the next city is. Change the four waits in the source and check the comparison still holds before changing the words.', zh: '一纳秒当成一米。八十微秒是多久谁都没感觉，隔壁城市有多远人人都知道。源码里改了这四个数以后，先核对比方还成不成立，再改文字。' },
  draw(f) {
    const J = [['Read memory', 100, 'to the end of the street'], ['Read the disk', 80e3, 'to the next city'], ['Ask a cloud service', 40e6, 'once around the Earth'], ['Ask the model, first word', .8e9, 'to the Moon and back']], MOON = 384400, EARTH = 40075, tm = ns => ns < 1e3 ? `${ns} ns` : ns < 1e6 ? `${ns / 1e3} µs` : ns < 1e8 ? `${ns / 1e6} ms` : `${ns / 1e9} s`, km = m => m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString('en-US')} km`;
    const trips = J[3][1] / 1000 / (2 * MOON), laps = J[2][1] / 1000 / EARTH; if (Math.abs(trips - 1) > .15 || Math.abs(laps - 1) > .15) throw new Error('比方不成立了,换个说法');
    f.title('If reading memory is a walk down the street, asking the model is a trip to the Moon and back', 'one nanosecond drawn as one metre; round typical figures, distances in the picture are not to scale');
    const y0 = 88, H = 430, dusk = f.mix('plum', 'mist', .35), R = rng(4);
    f.clip('sky', `M40,${y0} H1080 q16,0 16,16 V${y0 + H - 16} q0,16 -16,16 H40 q-16,0 -16,-16 V${y0 + 16} q0,-16 16,-16 Z`, () => {
      f.rect(24, y0, 1072, H, { fill: f.grad('sky', [[0, f.mix('sandT', C.white, .3)], [.32, f.mix('mistT', 'mist', .25)], [.62, f.mix('mist', 'plum', .3)], [1, f.shade(dusk, -.42)]], [0, .7, 1, .1]) });
      for (let i = 0; i < 90; i++) { const x = 560 + R() * 530, y = y0 + R() * H, q = (x - 560) / 530; if (R() < q * 1.1) f.circle(x, y, .8 + R() * 1.3, { fill: C.white, op: .65 + R() * .3 }); }
      // 地
      f.path(`M24,420 Q150,352 300,392 T640,520 H24 Z`, { fill: f.mix('sageT', 'sage', .5) }); f.path(`M24,446 C180,416 360,422 500,444 C566,456 612,488 652,540 H24 Z`, { fill: C.sage });
    });
    // 1 街
    const g = x => 446 - 24 * Math.sin((x - 24) / 420 * Math.PI) + 2; const house = (x, w, h, c, r) => { const y = g(x + w / 2) + 3; f.rect(x, y - h, w, h, { fill: c }); f.path(`M${x - 5},${y - h} L${x + w / 2},${y - h - r} L${x + w + 5},${y - h} Z`, { fill: f.shade(c, -.3) }); f.rect(x + w * .16, y - h * .74, w * .24, h * .26, { r: 1.5, fill: f.shade('sand', .5) }); f.rect(x + w * .58, y - h * .5, w * .24, h * .5, { r: 1.5, fill: f.shade(c, -.42) }); };
    const tree = (x, s) => { const y = g(x) + 3; f.rect(x - s * .06, y - s * .5, s * .12, s * .5, { fill: f.shade('wood', -.4) }); f.circle(x, y - s * .68, s * .32, { fill: f.shade('leaf', -.22) }); f.circle(x - s * .16, y - s * .54, s * .22, { fill: f.shade('leaf', -.12) }); };
    tree(56, 62); house(76, 46, 40, C.clay, 24); house(128, 40, 52, C.sand, 22); house(174, 48, 38, C.rose, 24); tree(238, 70);
    f.path(`M70,470 Q150,458 232,462`, { tone: 'white', w: 7 }); f.path(`M70,470 Q150,458 232,462`, { tone: 'ink', w: 2, dash: '2 6' }); f.circle(70, 470, 4.5, { fill: C.ink }); f.circle(232, 462, 4.5, { fill: C.ink });
    // 2 去隔壁城市
    const bl = [[418, 26, 74, 'mistD'], [440, 22, 104, 'plumD'], [464, 30, 62, 'mistD'], [490, 20, 86, 'plumD'], [398, 20, 46, 'plumD']]; bl.forEach(([x, w, h, c]) => { const y = 436 + (x - 398) * .06; f.rect(x, y - h, w, h + 6, { r: 2, fill: f.mix(c, 'mist', .35) }); for (let a = 0; a < Math.floor(h / 13) - 1; a++) for (let b = 0; b < Math.floor(w / 9); b++) if (R() < .6) f.rect(x + 4 + b * 8, y - h + 7 + a * 13, 4, 6, { fill: f.shade('sand', .45) }); });
    f.path('M250,478 C300,476 300,440 346,446 S396,470 448,454', { tone: 'white', w: 7 }); f.path('M250,478 C300,476 300,440 346,446 S396,470 448,454', { tone: 'ink', w: 2, dash: '2 6' }); f.circle(448, 454, 4.5, { fill: C.ink });
    // 3 绕地球一圈
    const ex = 706, ey = 356, er = 84; f.circle(ex, ey, er + 26, { fill: f.glow('air', [[.7, C.white, .4], [1, C.white, 0]]) });
    const tilt = `rotate(-20 ${ex} ${ey})`, ring = (a, o) => f.raw(`<path d="M${ex - er - 22},${ey} A${er + 22},26 0 0 ${a} ${ex + er + 22},${ey}" transform="${tilt}" fill="none" ${o}/>`); ring(1, `stroke="${C.white}" stroke-width="3" opacity="0.75"`);
    f.circle(ex, ey, er, { fill: f.shade('mist', -.06) });
    f.clip('earth', `M${ex - er},${ey} a${er},${er} 0 1 1 ${er * 2},0 a${er},${er} 0 1 1 ${-er * 2},0 Z`, () => { const land = f.mix('sage', 'sageT', .15); f.path(`M${ex - 70},${ey - 50} q22,-26 52,-24 q10,14 -6,24 q8,14 -10,20 q-6,16 -18,16 q-4,-20 -18,-36 Z`, { fill: land }); f.path(`M${ex - 26},${ey + 8} q24,-8 32,10 q2,22 -14,46 q-12,-4 -12,-24 q-12,-14 -6,-32 Z`, { fill: land }); f.path(`M${ex + 14},${ey - 54} q34,-18 62,8 q12,28 2,44 q-20,2 -26,-14 q-22,6 -34,-10 q-12,-14 -4,-28 Z`, { fill: land }); f.path(`M${ex + 40},${ey + 36} q22,-10 30,4 q-6,18 -24,16 Z`, { fill: land }); f.circle(ex + 34, ey + 30, er * 1.24, { fill: 'none', stroke: f.shade('mist', -.36), sw: 0 }); f.path(`M${ex + 26},${ey - er - 10} A${er * 1.02},${er * 1.02} 0 0 1 ${ex - 20},${ey + er + 6} L${ex + er + 10},${ey + er} V${ey - er} Z`, { fill: f.shade('mist', -.5), op: .22 }); });
    ring(0, `stroke="${C.white}" stroke-width="7"`); ring(0, `stroke="${C.ink}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"`);
    // 4 月亮
    const mx = 988, myy = 196, mr = 44, e0 = [ex - 6, ey - er - 4], e1 = [ex + 68, ey - 60], lp = `M${e0} C${ex + 20},${ey - 200} ${mx - 100},${myy - mr - 22} ${mx},${myy - mr - 22} A${mr + 22},${mr + 22} 0 0 1 ${mx},${myy + mr + 22} C${mx - 80},${myy + mr + 22} ${ex + 136},${ey - 122} ${e1}`;
    f.path(lp, { tone: 'white', w: 9 }); f.path(lp, { tone: 'blue', w: 4.6 }); f.circle(mx, myy, mr, { fill: f.mix('metal', '#ffffff', .4) }); [[-14, -12, 10], [15, 4, 7], [-6, 18, 8], [20, -20, 5], [-28, 8, 5]].forEach(([a, b, r]) => f.circle(mx + a, myy + b, r, { fill: f.shade('metal', .08) }));
    f.circle(...e0, 5.5, { fill: C.white, stroke: C.blue, sw: 2.8 }); f.raw(`<path d="M-3,-10 L15,0 L-3,10 Z" transform="translate(${e1}) rotate(138)" fill="${C.blue}" stroke="${C.white}" stroke-width="1.6"/>`);
    // 四列字
    [40, 316, 592, 838].forEach((x, i) => { const [n, ns, t] = J[i], hot = i === 3, y = 556; f.text(x, y, n, { size: 16, weight: 600, fill: hot ? C.blue : C.ink }); f.text(x + tw(n, 16, 600) + 9, y, tm(ns), { size: 14.5, fill: hot ? C.blue : C.mut }); f.text(x, y + 38, km(ns), { size: 30, weight: 600, fill: hot ? C.blue : C.ink }); f.text(x, y + 61, t, { size: 14, fill: C.mut }); });
  },
},
];
