// 软件和 agent 平台:链路追踪、agent 循环、环境池、提交图、索引、延迟分布、本地模型。
// 图里的数都是示例,但都由源码算出来(关键路径、分位数、直方图、锯齿、内存),改输入,标题跟着变。
import { C, tw, linear, log10 } from '../scripts/figkit.mjs';

const sum = a => a.reduce((x, y) => x + y, 0);
const k3 = v => Math.round(v).toLocaleString('en-US');
/** 固定种子的随机数,同一个种子每次画出同一张图。 */
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** 任意 path 的流动线:底下实线带箭头,上面一串白点在走。和 f.flow 同一套样式,给弧线用。 */
function flowPath(f, d, w = 2.6) {
  f.raw(`<path d="${d}" fill="none" stroke="${C.blue}" stroke-width="${w}" marker-end="url(#${f.marker('blue')})"/>`);
  f.path(d, { stroke: C.blue, w: 7, cls: 'run' });
  if (!f._run) { f._run = 1; f.css('.%p-run{stroke-dasharray:.01 36;opacity:0}@media (prefers-reduced-motion:no-preference){.%p-run{opacity:1;animation:%p-run 1.5s linear infinite}@keyframes %p-run{from{stroke-dashoffset:36}to{stroke-dashoffset:0}}}'); }
}

export default [
{
  name: 'trace-waterfall', w: 1120, h: 626,
  aria: 'Waterfall of one 820 millisecond checkout request with eleven nested spans; the critical path runs through them in {accent} and one group of 48 repeated queries owns most of it',
  tag: { en: 'Trace waterfall · who owns the latency', zh: '请求追踪瀑布图 · 时间花在谁身上' },
  cap: { en: 'Grey is how long each span was open; {accent} is the critical path, the chain of work the user was really waiting for. The strip at the bottom lays that path flat on the same time axis, so the widest block is the one to fix.', zh: '灰条是每一段从开始到结束的时间，{强调}色是关键路径，也就是用户真正在等的那条线。最下面把它压平，时间轴和上面对齐，最宽的那块就是该先改的地方。' },
  draw(f) {
    // [深度, 服务, 操作, 起, 止, 重复次数]
    const S = [[0, 'gateway', 'GET /checkout', 0, 820], [1, 'auth', 'verify token', 8, 34], [1, 'cart', 'load cart', 40, 118], [2, 'cache', 'GET cart:81', 46, 58], [2, 'db', 'SELECT cart_items', 62, 112], [1, 'pricing', 'quote', 124, 748], [2, 'stock', 'check 3 items', 130, 196], [2, 'tax', 'get rates', 130, 212], [2, 'promo', 'evaluate rules', 216, 736], [3, 'db', 'SELECT promo', 224, 704, 48], [1, 'render', 'to JSON', 752, 812]]
      .map(([d, svc, op, a, b, n], i) => ({ d, svc, op, a, b, n, i, kids: [] }));
    S.forEach(s => { for (let j = s.i - 1; j >= 0; j--) if (S[j].d === s.d - 1) { S[j].kids.push(s); s.up = S[j]; break; } });
    // 关键路径:从结尾往回走,每次跳进「最后结束、又没和已选的重叠」的那个子段
    const seg = []; const walk = s => { let t = s.b; [...s.kids].sort((p, q) => q.b - p.b).forEach(c => { if (c.b > t) return; if (t > c.b) seg.push([s, c.b, t]); walk(c); t = c.a; }); if (t > s.a) seg.push([s, s.a, t]); };
    walk(S[0]); seg.reverse();
    const total = S[0].b, own = S.map(s => sum(seg.filter(g => g[0] === s).map(g => g[2] - g[1]))), top = S[own.indexOf(Math.max(...own))], pct = Math.round(own[top.i] / total * 100);
    f.title(`${top.n} small queries own ${pct}% of this request`, `one slow checkout, ${total} ms from click to answer, example trace`);
    const x = linear(0, total, 372, 1096), rh = 34, y0 = 116, ry = i => y0 + i * rh + rh / 2, yb = y0 + S.length * rh;
    [0, 200, 400, 600, 800].forEach(t => { f.line(x(t), y0 - 4, x(t), yb + 4, { w: 0.8 }); f.text(x(t), y0 - 12, t ? `${t} ms` : '0', { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    S.forEach(s => {
      const y = ry(s.i), lx = 24 + s.d * 22;
      if (s.up) f.path(`M${lx - 14},${ry(s.up.i) + 11} V${y - 6} q0,6 6,6 h4`, { tone: 'line', w: 1.2 });
      f.text(lx, y + 4.5, s.svc, { size: 13.5, weight: 600 });
      f.text(lx + tw(s.svc, 13.5, 600) + 8, y + 4.5, s.op, { size: 12.5, mono: true, fill: C.mut });
      f.rect(x(s.a), y - 9, x(s.b) - x(s.a), 18, { r: 4, fill: s === top ? C.tint : f.mix({ auth: 'sage', cart: 'sand', cache: 'teal', db: 'clay', pricing: 'plum', stock: 'sage', tax: 'sage', promo: 'plum', render: 'mist' }[s.svc] || 'rail', '#ffffff', .3) });
    });
    // 蓝:关键路径。竖线把一段的结尾接到下一段的开头
    seg.forEach(([s, a, b], j) => {
      const y = ry(s.i), nx = seg[j + 1];
      if (nx) f.line(x(b), y, x(b), ry(nx[0].i), { tone: 'blue', w: 1.6 });
      if (s === top) { const p = (b - a) / s.n; for (let q = 0; q < s.n; q++) f.rect(x(a + q * p), y - 9, x(p * 0.8) - x(0), 18, { r: 1.5, fill: C.blue }); }
      else f.rect(x(a), y - 9, Math.max(2, x(b) - x(a)), 18, { r: Math.min(3, (x(b) - x(a)) / 3), fill: C.blue });
    });
    f.text(x(top.a), ry(top.i) + 27, `${top.n} × ${+(own[top.i] / top.n).toFixed(1)} ms, in a row`, { size: 13, weight: 600, fill: C.blue });
    // 压平
    const sy = yb + 26, P = [[0, S[5].a, 'auth, cart'], [S[5].a, top.a, 'tax, quote'], [top.a, top.b, `${top.n} promo queries`], [top.b, total, 'the rest']];
    f.text(24, sy + 20, 'The {accent} path, laid flat', { size: 14, weight: 600 }); f.text(24, sy + 39, `adds up to ${sum(P.map(p => p[1] - p[0]))} ms`, { size: 13, fill: C.mut });
    P.forEach(([a, b, l], i) => { const foc = i === 2, X = x(a), w = x(b) - X - 3; f.rect(X, sy, w, 52, { r: 8, fill: foc ? C.blue : C.zone2, box: 1 }); f.text(X + 12, sy + 22, l, { size: 13, weight: 600, fill: foc ? C.white : C.ink }); f.text(X + 12, sy + 41, `${b - a} ms${foc ? ` of ${total}` : ''}`, { size: 13, fill: foc ? C.white : C.ink }); });
    const one = Math.round(own[top.i] / top.n);
    f.foot(`The code asks the database once per promotion rule. Ask once for all ${top.n} rules, at about ${one} ms, and the request drops to about ${total - own[top.i] + one} ms.`, { y: sy + 88 });
  },
},
{
  name: 'agent-loop', w: 1120, h: 604,
  aria: 'The loop of a coding agent drawn as a ring: context, model, tool call, result and back to context, with one exit at each station for budget, done, a question to a person, and error',
  tag: { en: 'Agent loop · one way round, four ways out', zh: 'agent 循环 · 一条路转圈，四个出口' },
  cap: { en: 'The {accent} ring is the whole program: read everything so far, choose a step, run it, add the result, go again. Each station has exactly one exit, and an agent that never stops is missing one of them.', zh: '{强调}圈就是整个程序：读完目前所有内容，选下一步，去执行，把结果加进来，再转一圈。每一站正好有一个出口，停不下来的 agent，就是少做了其中一个。' },
  draw(f) {
    f.title('One way round, four ways out', 'a coding agent fixing one bug, numbers from an example run');
    const cx = 560, cy = 344, R = 190, cw = 172, ch = 66, rad = a => a * Math.PI / 180, P = a => [cx + R * Math.sin(rad(a)), cy - R * Math.cos(rad(a))];
    const arc = (a, b) => { const [x1, y1] = P(a), [x2, y2] = P(b); flowPath(f, `M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}`); };
    // 出口先画,压在卡片下面
    f.arrow([[cx - cw / 2, cy - R - 14], [276, cy - R - 14]], { tone: 'ink' });
    f.arrow([[cx + R + cw / 2, cy], [971, cy], [971, 230]], { tone: 'ink', r: 16 });
    f.arrow([[cx + cw / 2, cy + R + 14], [844, cy + R + 14]], { tone: 'ink' });
    f.arrow([[cx - R - cw / 2, cy], [149, cy], [149, 458]], { tone: 'ink', r: 16 });
    const eH = Math.asin((cw / 2 + 1) / R) * 180 / Math.PI, eV = 90 - Math.asin((ch / 2 + 2) / R) * 180 / Math.PI;
    arc(eH, eV - 1.5); arc(180 - eV, 180 - eH - 1.5); arc(180 + eH, 180 + eV - 1.5); arc(360 - eV, 360 - eH - 1.5);
    [['Context', ['everything so far'], 'doc', 0], ['Model', ['picks the next step'], 'chip', 90], ['Tool call', ['read, edit, run'], 'wrench', 180], ['Result', ['added, never edited'], 'terminal', 270]].forEach(([t, s, ic, a]) => { const [x, y] = P(a); f.card(x - cw / 2, y - ch / 2, cw, ch, { title: t, sub: s, icon: ic, pad: 14 }); });
    // 圆心:每转一圈,要重新发送的内容更长
    const N = 23, ctx = i => 18 + 3.4 * i, bw = 7, x0 = cx - N * bw / 2;
    f.text(cx, cy - 34, `${N} turns`, { size: 28, weight: 600, anchor: 'middle' });
    for (let i = 0; i < N; i++) { const h = ctx(i) * 0.52; f.rect(x0 + i * bw, cy + 34 - h, bw - 2, h, { r: 1.5, fill: C.rail }); }
    f.text(cx, cy + 56, `${ctx(0)}k to ${Math.round(ctx(N - 1))}k tokens`, { size: 12.5, fill: C.mut, anchor: 'middle' }); f.text(cx, cy + 73, 'sent again each turn', { size: 12.5, fill: C.mut, anchor: 'middle' });
    const stop = (x, y, h, ic, t, l, code) => { f.rect(x, y, 250, h, { r: 16, fill: C.zone, box: 1 }); f.icon(ic, x + 16, y + 14, { tone: 'ink', size: 22 }); f.text(x + 48, y + 31, t, { size: 17, weight: 600 }); const e = f.para(x + 18, y + 56, 216, l, { size: 13, fill: C.mut, lh: 18 }); f.text(x + 18, e + 25, code, { size: 12.5, mono: true }); };
    stop(24, 104, 120, 'coin', 'Out of budget', 'Turns or tokens reach the cap, checked before every turn.', 'turn 40 of 40');
    stop(846, 104, 120, 'check', 'Done', ['The model answers', 'without calling a tool.'], 'tests pass, 14 of 14');
    stop(24, 464, 116, 'cross', 'Error', ['The same call fails', 'three times in a row.'], 'exit 137, killed');
    stop(846, 464, 116, 'person', 'Asks a person', 'This call needs a yes first. The answer comes back as a result.', 'git push, allow?');
  },
},
{
  name: 'context-budget', w: 1120, h: 598,
  aria: 'A 200 thousand token context window drawn as 200 cells before and after trimming; tool output is {accent} and shrinks from 104 to 20 cells, which become free space',
  tag: { en: 'Context budget · 200 cells of 1,000 tokens', zh: '上下文预算 · 200 格，一格一千 token' },
  cap: { en: 'One cell is 1,000 tokens, so the bar can be counted. The instructions and the talk are small; what the tools print is more than half. The middle row says which outputs to cut and what to keep of each.', zh: '一格是一千 token，可以直接数。指令和对话都不大，工具打印出来的东西占了一半多。中间一排写明该砍哪些输出，每样留下什么。' },
  draw(f) {
    const T = [['npm test', 38, 4, 'keep the failing tests'], ['npm run build', 26, 2, 'keep the last 40 lines'], ['grep -r', 18, 5, 'keep paths and one hit each'], ['ls -R', 12, 1, 'keep two levels'], ['40 small results', 10, 8, 'keep as they are']];
    const out0 = sum(T.map(t => t[1])), out1 = sum(T.map(t => t[2])), fixed = [['System', 12, C.plum], ['Tool list', 16, C.teal], ['Files read', 28, C.sand], ['Conversation', 20, C.sage]], CAP = 200;
    f.title(`Tool output takes ${Math.round(out0 / CAP * 100)}% of the window, and most of it can go`, 'one coding session in a 200k-token context, example numbers');
    const pit = 1072 / 50, cell = pit - 3;
    const bar = (y, out) => {
      const seg = [...fixed, ['Tool output', out, C.blue]]; seg.push(['Free', CAP - sum(seg.map(s => s[1])), null]);
      let i = 0; seg.forEach(([l, v, col]) => {
        const x = 24 + i / 4 * pit, foc = col === C.blue, strong = foc || !col;
        f.text(x, y - 28, l, { size: strong ? 15 : 12.5, weight: 600, fill: foc ? C.blue : C.ink }); f.text(x, y - 10, `${v}k`, { size: strong ? 15 : 12.5, weight: strong ? 600 : 400, fill: foc ? C.blue : strong ? C.ink : C.mut });
        for (let c = 0; c < v; c++, i++) f.rect(24 + Math.floor(i / 4) * pit, y + (i % 4) * pit, cell, cell, { r: 4, fill: col || C.white, stroke: col ? undefined : C.line });
      });
    };
    bar(138, out0);
    const my = 268, w = 1072 / 5;
    T.forEach(([c, a, b, r], i) => {
      const x = 24 + i * w; f.line(x, my, x + w - 20, my, { tone: 'ink', w: 1.2 });
      f.text(x, my + 25, c, { size: 13, mono: i < 4, weight: i < 4 ? 400 : 500 });
      f.text(x, my + 60, `${a}k`, { size: 26, weight: 600, fill: C.mut }); const ax = x + tw(`${a}k`, 26, 600) + 10; f.arrow([[ax, my + 51], [ax + 24, my + 51]], { tone: 'mut' }); f.text(ax + 34, my + 60, `${b}k`, { size: 26, weight: 600 });
      f.text(x, my + 84, r, { size: 13, fill: C.mut });
    });
    bar(438, out1);
    f.foot(`${out0 - out1}k tokens come back, and the model has less to read past on every turn. The full log stays on disk; the agent can open it again.`, { y: 566 });
  },
},
{
  name: 'sandbox-pool', w: 1120, h: 624,
  aria: 'An environment manager gives agent 17 a warm workspace on one of three nodes; below, the life of that lease on a time ruler from ready to crash to expiry and back to warm',
  tag: { en: 'Workspace pool · every lease has a timer', zh: '环境池 · 每份租约都有倒计时' },
  cap: { en: 'Every tile is one isolated workspace with its own worktree and its own ten ports; the bar in it is the time left. Follow the {accent} one: the agent crashes, stops renewing, and the clock hands the workspace back without anyone noticing the crash.', zh: '一格是一个隔离的工作区，有自己的 worktree 和十个端口，格里的横条是剩余时间。跟着{强调}色那格看：agent 崩了，不再续租，时间一到工作区自己收回来，不需要有人发现它崩了。' },
  draw(f) {
    f.title('A crashed agent cannot keep its workspace', 'environment manager with three nodes and 18 slots, example numbers');
    const NODES = [['a04 .8', 'a09 .35', 'w', 'a11 .6', 'a12 .95', '-'], ['a03 .5', 'A17 1', 'w', 'a21 .7', 'w', '-'], ['a08 .25', 'w', 'w', 'a15 .85', '-', '-']];
    const Y = 176, W = 346, warm = NODES.flat().filter(s => s === 'w').length;
    // 上排:谁要、谁给
    f.card(24, 88, 236, 56, { title: 'Agent 17', sub: 'wants a workspace', icon: 'terminal', pad: 16 });
    f.card(396, 88, 328, 56, { title: 'Environment manager', sub: 'one lease, one worktree, ten ports', icon: 'key', pad: 16 });
    f.arrow([[262, 116], [394, 116]], { tone: 'blue' });
    f.text(328, 106, 'acquire', { size: 12.5, mono: true, anchor: 'middle' });
    f.text(1096, 112, `${warm} warm slots wait, already booted`, { size: 14, weight: 600, anchor: 'end' }); f.text(1096, 133, '0.9 s to hand one over, 48 s to boot a new one', { size: 13, fill: C.mut, anchor: 'end' });
    NODES.forEach((nd, n) => {
      const X = 24 + n * 363, L = nd.filter(s => /\d/.test(s)).length;
      f.zone(X, Y, W, 224, `Node ${n + 1}`, { right: `${L} leased · ${nd.filter(s => s === 'w').length} warm` });
      nd.forEach((s, i) => {
        const x = X + 14 + (i % 3) * 108, y = Y + 40 + Math.floor(i / 3) * 88, w = 102, h = 82, p = 4700 + i * 10;
        if (s === '-') { f.rect(x, y, w, h, { r: 12, fill: C.zone2 }); f.text(x + 12, y + 25, 'empty', { size: 12.5, fill: '#636366' }); return; }
        const foc = s[0] === 'A', [id, left] = s.split(' ');
        if (s === 'w') { f.rect(x, y, w, h, { r: 12, fill: C.sageT, stroke: C.sage, sw: 1.2, box: 1 }); f.text(x + 12, y + 25, 'warm', { size: 13, weight: 600 }); f.text(x + 12, y + 45, 'no owner', { size: 12.5, fill: C.sageD }); return; }
        f.rect(x, y, w, h, { r: 12, fill: foc ? C.blue : C.white, shadow: true, box: 1 });
        f.text(x + 12, y + 25, `agent ${+id.slice(1)}`, { size: 13, weight: 600, fill: foc ? C.white : C.ink }); f.text(x + 12, y + 45, `${p}–${p + 9}`, { size: 12.5, fill: foc ? C.white : C.mut });
        f.rect(x + 12, y + 60, w - 24, 6, { r: 3, fill: foc ? C.white : C.zone2, op: foc ? 0.4 : undefined }); f.rect(x + 12, y + 60, (w - 24) * +left, 6, { r: 3, fill: foc ? C.white : C.teal });
      });
    });
    f.arrow([[560, 144], [560, Y + 38]], { tone: 'blue' });
    // 一份租约的一生
    const x = linear(0, 74, 24, 1096), ty = 462, crash = 24, ttl = 30, end = crash + ttl;
    f.text(24, ty - 18, 'The life of that lease, in minutes', { size: 14, weight: 600 });
    f.rect(x(0), ty, x(crash) - x(0) - 2, 40, { r: 8, fill: C.blue }); for (let m = 3; m < crash; m += 3) f.line(x(m), ty + 25, x(m), ty + 34, { tone: 'white', w: 2, cap: 'round' });
    f.text(x(0) + 14, ty + 18, 'working, renews every 3 min', { size: 13, weight: 600, fill: C.white });
    f.rect(x(crash), ty, x(end) - x(crash) - 2, 40, { r: 8, fill: C.tint, stroke: C.blue, sw: 1.2 }); f.text(x(crash) + 14, ty + 25, `no renewal, ${ttl} min left on the clock`, { size: 13, weight: 600 });
    f.rect(x(end), ty, 20, 40, { r: 6, fill: C.ink }); f.rect(x(end) + 22, ty, 1096 - x(end) - 22, 40, { r: 8, fill: C.white, stroke: C.rail, sw: 1.2 }); f.text(x(end) + 38, ty + 25, 'warm again, for the next agent', { size: 13, weight: 600 });
    const note = (m, t, ls) => { f.text(x(m), ty + 72, `${m} min`, { size: 22, weight: 600 }); f.text(x(m), ty + 95, t, { size: 14, weight: 600 }); ls.forEach((l, i) => f.text(x(m), ty + 116 + i * 19, l, { size: 13, fill: C.mut })); };
    note(0, 'Ready', ['~/wt/agent-17 on its own branch', 'ports 4710–4719, nobody else has them']); note(crash, 'The agent crashes', ['right after a renewal; nobody is told', 'that renewal set the end time']); note(end, 'The lease runs out', ['stop processes, push the branch,', 'delete the worktree, free the ports']);
  },
},
{
  name: 'git-branches', w: 1120, h: 664,
  aria: 'Commit graph with four lanes: two feature branches in their own worktrees are squashed into one commit each on main, and a hotfix on main is copied onto the release branch',
  tag: { en: 'Commit graph · squash and cherry-pick', zh: '提交图 · squash 合并和 cherry-pick' },
  cap: { en: 'Solid lines are ancestry, dashed lines are copies: a squash merge and a cherry-pick both make a new commit with no link back. That is why the log at the bottom stays short, and why git does not know the branch was merged.', zh: '实线是父子关系，虚线是抄了一份：squash 合并和 cherry-pick 都会生成新提交，不留指回去的线。所以下面的日志很短；也正因为这样，git 并不知道那条分支已经合过了。' },
  draw(f) {
    const X = i => 212 + i * 90, Y = { rel: 146, main: 244, login: 336, search: 420 };
    const L = [[1.3, 'wip'], [3.1, 'try cache'], [5.3, 'drop cache'], [7.4, 'it works']], G = [[2.9, 'form'], [3.75, 'fix test'], [4.6, 'lint']], nf = L.length + G.length;
    f.title(`${['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'Seven', 'Eight'][nf]} messy commits become two clean ones on main`, 'two features in two worktrees, one hotfix, one release branch');
    f.legend(1096, 40, [['ink', 'parent of'], ['dash', 'copied, no parent link']], { end: true });
    // 车道名 + 各自的目录
    [['release/1.4', 'app-1.4', Y.rel], ['main', 'app', Y.main], ['feat/login', 'app-login', Y.login], ['feat/search', 'app-search', Y.search]].forEach(([b, d, y]) => { f.text(24, y - 2, b, { size: 14, weight: 600 }); f.text(24, y + 16, `~/work/${d}`, { size: 12.5, mono: true, fill: C.mut }); });
    const lane = (x1, y1, y2, x2, tone) => { const s = Math.sign(y2 - y1), r = 20; f.path(`M${x1},${y1} H${x1 + 12} Q${x1 + 12 + r},${y1} ${x1 + 12 + r},${y1 + s * r} V${y2 - s * r} Q${x1 + 12 + r},${y2} ${x1 + 12 + 2 * r},${y2} H${x2}`, { stroke: tone, w: 2.4 }); };
    const back = (x1, y1, x2, y2, col) => { const s = Math.sign(y2 - y1), r = 20; f.path(`M${x1 + 9},${y1} H${x2 - r} Q${x2},${y1} ${x2},${y1 + s * r} V${y2 - s * 13}`, { stroke: col, w: 2, dash: '2 6' }); };
    lane(X(0), Y.main, Y.rel, X(8), C.rail); lane(X(0), Y.main, Y.search, X(7.4), C.rail); lane(X(2), Y.main, Y.login, X(4.6), C.rail);
    f.path(`M${X(0)},${Y.main} H${1096}`, { stroke: C.ink, w: 3 });
    back(X(4.6), Y.login, X(5.5), Y.main, C.blue); back(X(7.4), Y.search, X(9), Y.main, C.blue); back(X(7.2), Y.main - 9, X(8), Y.rel, C.ink);
    const dot = (x, y, o = {}) => f.circle(x, y, o.r || 7, { fill: o.fill || C.white, stroke: o.stroke || C.ink, sw: 2.4 });
    L.forEach(([i, m]) => { dot(X(i), Y.search); f.text(X(i), Y.search + 27, m, { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    G.forEach(([i, m]) => { dot(X(i), Y.login); f.text(X(i), Y.login + 27, m, { size: 12.5, fill: C.mut, anchor: 'middle' }); });
    // main
    dot(X(0), Y.main, { fill: C.ink }); dot(X(2), Y.main, { fill: C.ink }); dot(X(7.2), Y.main, { fill: C.ink });
    [[5.5, 'Add login'], [9, 'Add search']].forEach(([i, t]) => { dot(X(i), Y.main, { fill: C.blue, stroke: C.blue, r: 9 }); f.text(X(i), Y.main - 22, t, { size: 14, weight: 600, anchor: 'middle', fill: C.blue }); });
    f.text(X(2), Y.main - 20, 'Bump deps', { size: 13, anchor: 'middle' }); f.text(X(7.2), Y.main + 28, 'Fix token leak', { size: 13, weight: 600, anchor: 'middle' });
    f.pill(X(0) - 14, Y.main + 30, 'v1.4.0', { tone: 'zone', mono: true }); dot(X(8), Y.rel, { fill: C.ink }); f.pill(X(8) + 48, Y.rel, 'v1.4.1', { tone: 'zone', mono: true }); f.text(X(8) - 14, Y.rel - 18, 'same fix, new hash 5b0d7aa', { size: 13, anchor: 'middle' });
    f.terminal(24, 480, 560, 160, 'git log --oneline main', [{ t: 'c81d0f4  Add search (#43)', tone: 'blue' }, '9f3c21e  Fix token leak (#42)', { t: '4be7a90  Add login (#41)', tone: 'blue' }, '27d1c55  Bump deps', 'a41c9e0  Release 1.4'], { lh: 21 });
    f.terminal(600, 480, 496, 160, 'git worktree list', ['~/work/app          c81d0f4 [main]', '~/work/app-1.4      5b0d7aa [release/1.4]', { t: '~/work/app-login    e02f7b1 [feat/login]   # squashed', tone: 'mut' }, { t: '~/work/app-search   7c55e19 [feat/search]  # squashed', tone: 'mut' }], { lh: 21 });
  },
},
{
  name: 'er-schema', w: 1120, h: 600,
  aria: 'Five database tables with keys and crow foot cardinalities; the three joins from users through orders and order items to products are {accent}, payments stays grey, and the query is printed below',
  tag: { en: 'Database schema · the joins a query needs', zh: '数据库表结构 · 这条查询要连哪几张表' },
  cap: { en: 'Each line starts at a key and ends at the column that holds it, and the foot shape says how many rows can match. {Accent} follows one question through the schema, so you can check the query below line by line.', zh: '每条线从主键出发，连到存着它的那一列，线端的形状说明能对上几行。{强调}线是一个问题在表里走过的路，下面的 SQL 可以照着一行一行核对。' },
  draw(f) {
    f.title('Three joins answer “what did Ana buy?”', 'a small shop, five tables, example row counts');
    const W = 214, HH = 42, RH = 30, gap = (1072 - 4 * W) / 3, X = i => 24 + i * (W + gap), top = 96;
    const T = {
      users: [X(0), top, '18k rows', [['id', 'bigint', 'P'], ['email', 'text'], ['name', 'text'], ['created_at', 'timestamp']]],
      orders: [X(1), top, '96k rows', [['id', 'bigint', 'P'], ['user_id', 'bigint', 'F'], ['status', 'text'], ['placed_at', 'timestamp']]],
      order_items: [X(2), top, '240k rows', [['order_id', 'bigint', 'PF'], ['product_id', 'bigint', 'PF'], ['qty', 'int'], ['price_cents', 'int']]],
      products: [X(3), top, '1.2k rows', [['id', 'bigint', 'P'], ['name', 'text'], ['sku', 'text'], ['price_cents', 'int']]],
      payments: [X(1), 340, '101k rows', [['id', 'bigint', 'P'], ['order_id', 'bigint', 'F'], ['method', 'text'], ['amount_cents', 'int']]],
    };
    const JOIN = { users: ['id'], orders: ['id', 'user_id'], order_items: ['order_id', 'product_id'], products: ['id'] };
    const ry = (t, c) => T[t][1] + HH + T[t][3].findIndex(r => r[0] === c) * RH + RH / 2;
    Object.entries(T).forEach(([t, [x, y, n, cols]]) => {
      f.rect(x, y, W, HH + cols.length * RH + 6, { r: 14, fill: C.white, shadow: true, box: 1 });
      f.text(x + 16, y + 27, t, { size: 15, weight: 600 }); f.text(x + W - 14, y + 26, n, { size: 12.5, fill: C.mut, anchor: 'end' }); f.line(x, y + HH - 1, x + W, y + HH - 1);
      cols.forEach(([c, ty, key], i) => {
        const cy = y + HH + i * RH + RH / 2;
        if (JOIN[t]?.includes(c)) f.rect(x + 6, cy - 13, W - 12, 26, { r: 7, fill: C.tint });
        f.text(x + 16, cy + 4.5, c, { size: 13, mono: true, weight: key ? 600 : 400 }); f.text(x + W - 14, cy + 4.5, key ? { P: 'PK', F: 'FK', PF: 'PK FK' }[key] : ty, { size: 12.5, fill: key ? C.ink : C.mut, weight: key ? 600 : 400, anchor: 'end' });
      });
    });
    // 线脚:one = 两道短杠,many = 三叉,0 = 空圈。dir 指向表
    const one = (x, y, d, col, v) => f.path(v ? `M${x - 7},${y - d * 9} h14 M${x - 7},${y - d * 15} h14` : `M${x - d * 9},${y - 7} v14 M${x - d * 15},${y - 7} v14`, { stroke: col, w: 1.6 });
    const many = (x, y, d, col, min, v) => { f.path(v ? `M${x - 8},${y} L${x},${y - d * 13} L${x + 8},${y}` : `M${x},${y - 8} L${x - d * 13},${y} L${x},${y + 8}`, { stroke: col, w: 1.6 }); if (min) f.path(v ? `M${x - 7},${y - d * 18} h14` : `M${x - d * 18},${y - 7} v14`, { stroke: col, w: 1.6 }); else f.circle(v ? x : x - d * 18, v ? y - d * 18 : y, 4.5, { fill: C.white, stroke: col, sw: 1.6 }); };
    const link = (t1, c1, t2, c2) => { const a = T[t1][0] + W, b = T[t2][0], y1 = ry(t1, c1), y2 = ry(t2, c2), m = (a + b) / 2; f.arrow([[a, y1], [m, y1], [m, y2], [b, y2]], { tone: 'blue', head: false, w: 2 }); return [a, y1, b, y2]; };
    let [a, y1, b, y2] = link('users', 'id', 'orders', 'user_id'); one(a, y1, -1, C.blue); many(b, y2, 1, C.blue, 0);
    [a, y1, b, y2] = link('orders', 'id', 'order_items', 'order_id'); one(a, y1, -1, C.blue); many(b, y2, 1, C.blue, 1);
    [a, y1, b, y2] = link('order_items', 'product_id', 'products', 'id'); many(a, y1, -1, C.blue, 0); one(b, y2, 1, C.blue);
    const px = X(1) + W / 2, pa = top + HH + 4 * RH + 6, pb = T.payments[1]; f.line(px, pa, px, pb, { tone: 'gray', w: 1.6 }); one(px, pa, -1, C.rail, true); many(px, pb, 1, C.rail, 0, true);
    f.text(px + 20, (pa + pb) / 2 + 4, 'not needed here', { size: 12.5, fill: C.mut });
    [0, 1, 2].forEach(i => { const x = (X(i) + W + X(i + 1)) / 2; f.badge(x, [ry('users', 'id') + 15, ry('orders', 'id'), ry('users', 'id') + 15][i], String(i + 1)); });
    // 线脚怎么读
    f.text(24, 366, 'How to read a line end', { size: 14, weight: 600 });
    [['exactly one', 'one'], ['one or more', 1], ['none or more', 0]].forEach(([l, k], i) => { const y = 398 + i * 34; f.line(24, y, 74, y, { tone: 'gray', w: 1.6 }); f.line(74, y - 12, 74, y + 12, { tone: 'ink', w: 2 }); if (k === 'one') one(74, y, 1, C.mut); else many(74, y, 1, C.mut, k); f.text(90, y + 4.5, l, { size: 13 }); });
    f.terminal(X(2), 340, 1096 - X(2), 236, 'bought_by.sql', ['SELECT p.name, SUM(i.qty) AS bought', 'FROM   users u', { t: 'JOIN   orders o      ON o.user_id = u.id', tone: 'blue' }, { t: 'JOIN   order_items i ON i.order_id = o.id', tone: 'blue' }, { t: 'JOIN   products p    ON p.id = i.product_id', tone: 'blue' }, "WHERE  u.email = 'ana@example.com'", 'GROUP  BY p.name', 'ORDER  BY bought DESC;'], { lh: 21.5 });
  },
},
{
  name: 'latency-percentiles', w: 1120, h: 576,
  aria: 'Histogram of ten thousand request times on a logarithmic axis with a fast peak and a slow hump; the mean, in {accent}, falls in the empty valley between them while p50, p95 and p99 are marked in ink',
  tag: { en: 'Latency histogram · the mean and the percentiles', zh: '延迟直方图 · 平均值和分位数' },
  cap: { en: 'Cache hits make the tall peak, cache misses make the low one, and the mean lands in the valley where almost no request is. The time axis is logarithmic because the slowest one per cent is twenty times the typical request. All marks are computed from the same 10,000 samples.', zh: '命中缓存的堆成高峰，没命中的是右边矮的那座，平均值正好落在中间的谷里，那里几乎没有请求。横轴用对数，因为最慢的 1% 是普通请求的二十倍左右。所有标线都由同一批一万个样本算出来。' },
  draw(f) {
    const r = rng(7), N = 10000, gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const S = Array.from({ length: N }, () => { const u = r(); return u < 0.78 ? 44 * Math.exp(0.33 * gauss()) : u < 0.97 ? 320 * Math.exp(0.4 * gauss()) : 900 * Math.exp(0.32 * gauss()); }).sort((a, b) => a - b);
    const q = p => S[Math.floor(N * p)], mean = sum(S) / N, near = S.filter(v => Math.abs(v - mean) <= mean * 0.1).length / N;
    f.title(`The mean is ${Math.round(mean)} ms, and almost no request takes ${Math.round(mean)} ms`, '10,000 simulated requests, cache hits and cache misses, logarithmic time axis');
    const x = log10(15, 3000, 24, 1096), y0 = 408, B = 96, lo = Math.log10(15), st = (Math.log10(3000) - lo) / B, H = Array(B).fill(0); S.forEach(v => { const b = Math.floor((Math.log10(v) - lo) / st); if (b >= 0 && b < B) H[b]++; });
    const mx = Math.max(...H), y = linear(0, mx, y0, 122), bw = 1072 / B;
    H.forEach((h, i) => { if (h) f.rect(24 + i * bw + 1, y(h), bw - 2, y0 - y(h), { r: Math.min(2, (y0 - y(h)) / 2), fill: C.line }); });
    f.axisX(y0, 24, 1096, x, [[20, '20'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1,000'], [2000, '2,000 ms']]);
    const mark = (v, top, l, blue, side = 1) => { f.line(x(v), y0, x(v), top, { tone: blue ? 'blue' : 'ink', w: blue ? 2.4 : 1.4 }); const a = side < 0 ? 'end' : undefined, tx = x(v) + 9 * side; f.text(tx, top + 11, l, { size: 14, weight: 600, fill: blue ? C.blue : C.ink, anchor: a }); f.text(tx, top + 30, `${k3(v)} ms`, { size: 14, fill: blue ? C.blue : C.ink, anchor: a }); };
    mark(q(0.5), 100, 'p50'); mark(q(0.95), 250, 'p95'); mark(q(0.99), 250, 'p99'); mark(mean, 176, 'mean', true);
    f.text(x(mean) + 9, 226, `${(near * 100).toFixed(1)}% of requests are`, { size: 13, fill: C.mut }); f.text(x(mean) + 9, 244, 'within 10% of it', { size: 13, fill: C.mut });
    f.text(x(27), 300, 'cache hit', { size: 14, weight: 600, anchor: 'end' }); f.text(x(310), 330, 'cache miss', { size: 14, weight: 600, anchor: 'middle' });
    // 每个数回答什么
    const w = 268, sy = 466, hit = 1 - 0.99 ** 30;
    [[q(0.5), 'p50', 'half of all requests are faster', 'watch it for everyday speed'], [q(0.95), 'p95', 'one request in twenty is slower', 'set the target on this one'], [q(0.99), 'p99', 'one in a hundred is slower', `a 30-call page meets it ${Math.round(hit * 100)}% of the time`], [mean, 'mean', 'moves when either peak moves', 'cannot say which one it was']].forEach(([v, l, a, b], i) => {
      const X = 24 + i * w + (i === 3 ? 0 : 0), foc = i === 3; f.line(X, sy, X + w - 24, sy, { tone: foc ? 'blue' : 'ink', w: 1.4 }); f.text(X, sy + 40, k3(v), { size: 30, weight: 600, fill: foc ? C.blue : C.ink }); f.text(X + tw(k3(v), 30, 600) + 8, sy + 40, `ms · ${l}`, { size: 14, weight: 600, fill: foc ? C.blue : C.ink });
      f.text(X, sy + 66, a, { size: 13 }); f.text(X, sy + 86, b, { size: 12.5, fill: C.mut });
    });
  },
},
{
  name: 'canary-rollout', w: 1120, h: 572,
  aria: 'Planned traffic steps of 1, 10, 50 and 100 percent drawn as an area; the release really stops at 10 percent when the error rate crosses the 1 percent guard line, and traffic returns to zero',
  tag: { en: 'Canary rollout · stopped at 10%', zh: '灰度发布 · 停在 10%' },
  cap: { en: 'Height is the share of traffic on the new version, so area is exposure: the ink sliver is what users met, the dashed steps are what they were spared. The guard metric below shares the time axis, and the {accent} line is the moment the system acted by itself.', zh: '高度是新版本分到的流量，所以面积就是受影响的量：黑色那一小条是用户真的碰上的，虚线台阶是躲过去的。下面的指标和上面共用时间轴，{强调}线是系统自己动手的那一刻。' },
  draw(f) {
    const PLAN = [[1, 0, 30], [10, 30, 90], [50, 90, 150], [100, 150, 200]], RPS = 1200, LIMIT = 1, HOLD = 3, r = rng(11);
    // 新版本错误率(%):40 分钟后连接池慢慢耗尽
    const err = t => 0.28 + (t > 40 ? 0.0048 * (t - 40) ** 2 : 0); let cross = 0; while (err(cross) < LIMIT) cross += 0.01; const back = cross + HOLD;
    let bad = 0, all = 0; for (let t = 0; t < back; t += 0.1) { const e = RPS * 6 * (err(t) - 0.2) / 100; all += e; bad += e * PLAN.find(p => t >= p[1] && t < p[2])[0] / 100; } // 比老版本多出来的失败数
    f.title('The new version broke at 10%, and nobody had to press a button', `${k3(RPS)} requests a second, steps of 1, 10, 50 and 100%, example release`);
    const x = linear(0, 200, 84, 1096), y = linear(0, 100, 300, 112);
    [0, 50, 100].forEach(v => { f.line(84, y(v), 1096, y(v), { w: 0.8 }); f.text(74, y(v) + 4.5, v ? `${v}%` : '0', { size: 12.5, fill: C.mut, anchor: 'end' }); });
    f.text(24, 98, 'Traffic on the new version', { size: 14, weight: 600 });
    // 计划里没发生的部分
    f.path(`M${x(back)},${y(10)} H${x(90)} V${y(50)} H${x(150)} V${y(100)} H${x(200)}`, { tone: 'gray', w: 1.6, dash: '4 5' });
    f.path(`M${x(0)},${y(0)} V${y(1)} H${x(30)} V${y(10)} H${x(back)} V${y(0)} Z`, { fill: C.ink });
    [['1%', 'bake 30 min', 0, y(1)], ['10%', 'bake 60 min', 30, y(10)], ['50%', 'bake 60 min', 90, y(50)], ['100%', 'everyone', 150, y(100)]].forEach(([p, b, t, py], i) => { const X = x(t) + (i ? 12 : 0), up = i < 2, ty = up ? py - 28 : py + 28; f.text(X, ty, p, { size: 22, weight: 600, fill: up ? C.ink : C.mut }); f.text(X, ty + (up ? 19 : 20), b, { size: 13, fill: C.mut }); });
    f.text(x(90) + 12, y(50) + 67, 'never happened', { size: 13, fill: C.mut }); f.text(x(150) + 12, y(100) + 67, 'never happened', { size: 13, fill: C.mut });
    // 守门指标
    const g = linear(0, 2.5, 520, 366);
    f.text(24, 350, 'Errors, the guard metric', { size: 14, weight: 600 });
    [0, 1].forEach(v => { f.text(74, g(v) + 4.5, v ? `${v}%` : '0', { size: 12.5, fill: C.mut, anchor: 'end' }); });
    f.line(84, g(1), 1096, g(1), { tone: 'ink', w: 1.4 }); f.text(1096, g(1) + 19, `above ${LIMIT}% for ${HOLD} min, go back`, { size: 13, weight: 600, anchor: 'end' });
    const noisy = (fn, a, b, amp) => { const P = []; for (let t = a; t <= b; t += 1.5) P.push([x(t), g(Math.max(0.03, fn(t) + (r() - 0.5) * amp))]); return P; };
    f.poly(noisy(() => 0.2, 0, 200, 0.09), { tone: 'gray', w: 1.6 }); f.text(x(58), g(0.2) - 12, 'old version', { size: 13, fill: C.mut });
    const c = noisy(err, 0, cross, 0.16); c.push([x(cross), g(1)], [x(back), g(err(back))]); f.poly(c, { tone: 'ink', w: 2.2 }); f.text(x(0) + 12, g(0.42) - 8, 'new version', { size: 13, weight: 600 });
    f.axisX(520, 84, 1096, x, [[0, '0'], [30, '30'], [60, '60'], [90, '90'], [120, '120'], [150, '150'], [180, '180 min']]);
    // 蓝:自动回滚
    const bx = x(back); f.line(bx, 208, bx, 520, { tone: 'blue', w: 2.2 }); f.circle(bx, g(err(back)), 5, { fill: C.blue }); f.pill(bx, 200, `rolled back at ${Math.round(back)} min`, { tone: 'blue', size: 13, h: 28 });
    f.stat(x(76), 395, k3(bad), '', 'requests failed that the old version would have served', { size: 40, w: 230 });
    f.text(x(130), 395, k3(all), { size: 40, weight: 600, fill: C.mut, spacing: '-0.02em' }); f.para(x(130), 421, 240, ['if everyone had been switched', 'to it at minute 0'], { size: 13.5, fill: C.mut, lh: 19 });
  },
},
{
  name: 'race-interleave', w: 1120, h: 660,
  aria: 'Two threads each add one to a shared counter, line by line, with the counter value in a column between them; without a lock the second write erases the first, with a lock the result is right',
  tag: { en: 'Race condition · line by line', zh: '竞态 · 一行一行地看' },
  cap: { en: 'Time runs down, one line of code per row, and the column in the middle is the shared counter after that row. The bug is not in any single line: both threads read 41 before either one writes.', zh: '时间从上往下走，一行只执行一句代码，中间那列是这一行执行完以后共享变量的值。单看哪一句都没错，错在两个线程都先读到了 41，然后才各自去写。' },
  draw(f) {
    f.title('Both threads add one, and the counter moves by one', 'two threads, one shared counter that starts at 41, time runs down');
    const L = 44, W = 372, RX = 1076 - W, cx = 560, rh = 38;
    // [线程, 代码, 类型, 旁注]:r 读 · w 写 · - 不碰共享变量
    const run = (y0, head, sub, steps, extra) => {
      f.text(24, y0, head, { size: 17, weight: 600 }); f.text(24 + tw(head, 17, 600) + 14, y0, sub, { size: 14, fill: C.mut });
      const y1 = y0 + 44; f.text(L, y1, 'Thread A', { size: 13, weight: 600, fill: C.mut }); f.text(cx, y1, 'counter', { size: 13, weight: 600, fill: C.mut, anchor: 'middle' }); f.text(RX, y1, 'Thread B', { size: 13, weight: 600, fill: C.mut });
      const t0 = y1 + 12; f.rect(cx - 62, t0, 124, steps.length * rh + 6, { r: 14, fill: C.zone });
      extra?.(t0);
      let v = 41; const reg = { A: null, B: null };
      steps.forEach(([th, code, k, bad], i) => {
        const y = t0 + 3 + i * rh, my = y + rh / 2, x = th === 'A' ? L : RX, e = th === 'A' ? L + W : RX, c = th === 'A' ? cx - 62 : cx + 62, prev = v;
        if (k === 'r') reg[th] = v; if (k === 'w') v = reg[th] + 1;
        f.rect(x, y + 3, W, rh - 6, { r: 9, fill: bad ? C.blue : k === '-' ? C.white : C.zone, stroke: k === '-' ? C.line : undefined, box: 1 });
        f.text(x + 14, my + 4.8, code, { size: 13.5, mono: true, fill: bad ? C.white : C.ink });
        const note = k === 'r' ? `r is ${reg[th]}` : k === 'w' ? `writes ${v}` : ''; if (note) f.text(x + W - 14, my + 4.8, note, { size: 13, fill: bad ? C.white : C.mut, weight: bad ? 600 : 400, anchor: 'end' });
        if (k !== '-') f.arrow(k === 'r' ? [[c, my], [e + (th === 'A' ? 4 : -4), my]] : [[e, my], [c + (th === 'A' ? -3 : 3), my]], { tone: bad ? 'blue' : k === 'w' ? 'ink' : 'gray' });
        const wrote = k === 'w'; f.text(cx, my + 7, String(v), { size: wrote ? 21 : 16, weight: wrote ? 600 : 400, fill: bad ? C.blue : wrote ? C.ink : C.mut, anchor: 'middle' });
      });
      return [t0 + steps.length * rh + 6, v];
    };
    run(108, 'Without a lock', '41 + 1 + 1 comes out as 42', [['A', 'r = counter;', 'r'], ['B', 'r = counter;', 'r'], ['A', 'counter = r + 1;', 'w'], ['B', 'counter = r + 1;', 'w', true]]);
    f.text(RX, 346, 'This write erases the one above it.', { size: 13.5, weight: 600, fill: C.blue });
    run(392, 'With a lock', '41 + 1 + 1 comes out as 43', [['A', 'r = counter;', 'r'], ['A', 'counter = r + 1;', 'w'], ['B', 'r = counter;', 'r'], ['B', 'counter = r + 1;', 'w']], t0 => {
      // 持锁的时间段:外侧一条粗线;B 在等的那段是斜线
      f.rect(L - 18, t0 + 4, 6, rh * 2 - 2, { r: 3, fill: C.ink }); f.rect(RX + W + 12, t0 + rh * 2 + 4, 6, rh * 2 - 2, { r: 3, fill: C.ink });
      f.rect(RX, t0 + 6, W, rh * 2 - 6, { r: 9, fill: f.hatch({ gap: 8 }), box: 1 }); f.pill(RX + W / 2, t0 + rh + 3, 'waits for the lock', { size: 13 });
    });
    f.foot('The thick bar at the edge is the thread that holds the lock. One line, atomic_fetch_add(&counter, 1), does the same job without a lock.', { y: 638 });
  },
},
{
  name: 'retry-backoff', w: 1120, h: 640,
  aria: 'One client retries at 1, 3, 7 and 15 seconds; a histogram of 1,000 clients without jitter shows four spikes far above server capacity, and the same retries with jitter, in {accent}, stay under it',
  tag: { en: 'Retry backoff · with and without jitter', zh: '重试退避 · 加抖动和不加抖动' },
  cap: { en: 'All three rows share one time axis. Backoff alone moves the crowd without breaking it up: everyone who failed together comes back together. Drawing the wait at random spreads the same number of retries under the capacity line. Both histograms use one vertical scale and a fixed random seed.', zh: '三行共用一条时间轴。只做退避，只是把人群整体往后挪：一起失败的，还是一起回来。等待时间改成随机取，同样多的重试就摊平到容量线以下。两张直方图用同一个纵向比例，随机种子固定。' },
  draw(f) {
    const N = 1000, D = [1, 2, 4, 8], BIN = 0.1, CAP = 300, r = rng(20), x = linear(0, 16, 24, 1096), nb = 160;
    const plain = Array(nb).fill(0), jit = Array(nb).fill(0);
    for (let i = 0; i < N; i++) { let a = 0, b = 0; D.forEach(d => { a += d; b += d * r(); plain[Math.min(nb - 1, Math.floor(a / BIN + 1e-9))]++; jit[Math.min(nb - 1, Math.floor(b / BIN))]++; }); }
    const p0 = Math.max(...plain), p1 = Math.max(...jit);
    f.title(`Jitter cuts the retry peak from ${k3(p0)} to ${p1}`, `${k3(N)} clients fail at the same moment and retry four times each, simulated, 100 ms per bar`);
    // 一个客户端
    f.text(24, 104, 'One client: wait, then double the wait', { size: 14, weight: 600 });
    let t = 0; const y = 142;
    D.forEach((d, i) => { const s0 = x(t) + (i ? 13 : 23); f.rect(s0, y - 13, x(t + d) - 13 - s0, 26, { r: 13, fill: C.zone2, box: 1 }); f.text((s0 + x(t + d) - 13) / 2, y + 4.8, `${d} s`, { size: 13, weight: 600, anchor: 'middle' }); t += d; });
    t = 0; [0, ...D].forEach((d, i) => { t += d; i ? f.badge(x(t), y, String(i), { tone: 'ink' }) : f.icon('cross', x(0) - 2, y - 10, { tone: 'ink', size: 20 }); });
    // 两张直方图,同一个纵向比例
    const px = 0.175, hist = (y0, H, col, top, h1, s1, cap) => {
      f.text(24, top, h1, { size: 14, weight: 600, fill: col === C.blue ? C.blue : C.ink }); f.text(24, top + 20, s1, { size: 13, fill: C.mut });
      H.forEach((h, i) => { if (h) f.rect(x(i * BIN) + 0.6, y0 - h * px, x(BIN) - x(0) - 1.2, h * px, { r: 1, fill: col }); });
      f.line(24, y0 - CAP * px, 1096, y0 - CAP * px, { tone: 'ink', w: 1 }); f.text(x(14.7), y0 - CAP * px - 8, cap, { size: 13, fill: C.ink, anchor: 'end' });
      f.line(24, y0, 1096, y0, { tone: 'gray', w: 1.2 });
    };
    hist(420, plain, C.ink, 202, 'Backoff only', 'everyone waits exactly 1, 2, 4, 8 s', `the server can take ${CAP}`);
    let a = 0; D.forEach((d, i) => { a += d; f.text(x(a) + 14, 420 - p0 * px + 13, `${k3(p0)}${i ? '' : ' at once'}`, { size: 14, weight: 600 }); });
    hist(566, jit, C.blue, 460, 'Backoff with jitter', 'everyone waits a random part of 1, 2, 4, 8 s', `the server can take ${CAP}`);
    f.axisX(566, 24, 1096, x, [0, 1, 3, 7, 11, 15].map(v => [v, v === 15 ? '15 s' : String(v)]));
    f.foot(`Both rows hold the same ${k3(sum(plain))} retries. Cap the number of tries as well: jitter spreads the load, only giving up removes it.`, { y: 620 });
  },
},
{
  name: 'heap-growth', w: 1120, h: 604,
  aria: 'Saw-tooth of a garbage-collected heap over sixteen hours; the line through the bottoms of the teeth is {accent} and climbs until the teeth have no room left under the memory limit',
  tag: { en: 'Heap over time · read the floor', zh: '堆内存曲线 · 看下沿' },
  cap: { en: 'The teeth are normal: memory fills and the collector empties it. Look only at the bottoms, which are what the collector could not free. They climb in a straight line, and that line reaches the limit at a time you can calculate. The curve is simulated.', zh: '锯齿本身是正常的：内存涨上去，回收器再清一遍。只看每个齿的底部，那是清不掉的部分。它沿一条直线往上走，什么时候撞到上限，可以直接算出来。曲线是模拟的。' },
  draw(f) {
    const BASE = 160, LEAK = 55, RATE = 420, LIM = 1024, fl = t => BASE + LEAK * t, TM = 16;
    // 回收器的规则:涨到存活量的两倍就回收,但不超过上限的 95%
    const pts = [[0, BASE]], lows = [[0, BASE]]; let t = 0;
    for (;;) { const top = Math.min(2 * fl(t), LIM * 0.95), room = top - fl(t); if (room < 28) break; const t1 = t + room / RATE; pts.push([t1, top], [t1, fl(t1)]); lows.push([t1, fl(t1)]); t = t1; }
    const dead = t + (LIM - fl(t)) / RATE; pts.push([dead, LIM]);
    const slope = (lows.at(-1)[1] - lows[0][1]) / (lows.at(-1)[0] - lows[0][0]);
    f.title(`The floor climbs ${Math.round(slope)} MB an hour, so a restart buys ${Math.floor(dead)} hours`, 'heap of one long-running service, 1 GB limit, simulated');
    const x = linear(0, TM, 76, 1096), y = linear(0, 1100, 430, 104);
    f.axisY(76, 430, 104, y, [[0, '0'], [256, '256'], [512, '512'], [768, '768'], [1024, '1,024']], { line: false });
    [256, 512, 768].forEach(v => f.line(76, y(v), 1096, y(v), { w: 0.8 }));
    f.line(76, y(LIM), 1096, y(LIM), { tone: 'ink', w: 1.4 }); f.text(84, y(LIM) - 9, 'memory limit, 1,024 MB', { size: 13, weight: 600 });
    f.poly([...pts.map(([a, b]) => [x(a), y(b)]), [x(dead), y(0)], [x(0), y(0)]], { close: true, fill: C.zone });
    f.poly(pts.map(([a, b]) => [x(a), y(b)]), { stroke: C.mut, w: 1.5 });
    f.axisX(430, 76, 1096, x, [0, 2, 4, 6, 8, 10, 12, 14, 16].map(v => [v, v === 16 ? '16 h' : String(v)]));
    f.poly(lows.map(([a, b]) => [x(a), y(b)]), { stroke: C.blue, w: 3 });
    f.circle(x(dead), y(LIM), 6, { fill: C.ink }); f.text(x(dead) + 12, y(LIM) + 24, 'killed', { size: 14, weight: 600 }); f.text(x(dead) + 12, y(LIM) + 43, `${dead.toFixed(1)} h`, { size: 13, fill: C.mut });
    // 两次快照都取在下沿
    const at = h => lows.reduce((p, q) => Math.abs(q[0] - h) < Math.abs(p[0] - h) ? q : p), A = at(2), B = at(10);
    [[A, 'A'], [B, 'B']].forEach(([[a, b], l]) => f.badge(x(a), y(b), l, { r: 12 }));
    f.text(x(6.4), y(260), 'the floor: what the collector cannot free', { size: 14, weight: 600, fill: C.blue });
    f.text(x(3.6), y(790), 'teeth: normal garbage, normal collection', { size: 13, fill: C.mut, anchor: 'middle' });
    // 快照对比
    const diff = B[1] - A[1], R = [['Session cache, no expiry', 0.94], ['Log buffers', 0.04], ['Everything else', 0.02]], sy = 494;
    f.text(24, sy + 6, `B minus A is ${Math.round(diff)} MB, and one owner holds ${Math.round(R[0][1] * 100)}% of it`, { size: 14, weight: 600 });
    let xx = 24; R.forEach(([l, v], i) => { const w = 1072 * v; f.rect(xx, sy + 20, w - 3, 48, { r: 8, fill: i ? C.zone2 : C.ink, box: i ? undefined : 1 }); if (!i) { f.text(xx + 16, sy + 49, l, { size: 14, weight: 600, fill: C.white }); f.text(xx + w - 20, sy + 49, `${Math.round(diff * v)} MB`, { size: 14, weight: 600, fill: C.white, anchor: 'end' }); } xx += w; });
    f.text(1093, sy + 88, `log buffers ${Math.round(diff * 0.04)} MB, everything else ${Math.round(diff * 0.02)} MB`, { size: 13, fill: C.mut, anchor: 'end' });
    f.text(24, sy + 88, 'Take both snapshots at the floor. At a peak you compare garbage.', { size: 13, fill: C.mut });
  },
},
{
  name: 'btree-lookup', w: 1120, h: 620,
  aria: 'An index lookup drawn as four pages read in order, root, branch, leaf and table page, with the followed entry {accent} on each; below, 1,000 squares stand for the 100,000 pages of a full scan',
  tag: { en: 'B-tree lookup · four pages, one row', zh: 'B 树查找 · 读四页，找到一行' },
  cap: { en: 'Each page holds sorted keys; pick the entry whose range covers your key, and it names the next page to read. The grey field below is the same table read front to back, drawn to the same scale as the {accent} dot beside it. Every key and page number is computed.', zh: '每一页里的键都排好序，找到覆盖目标的那一项，它会告诉你下一页读哪里。下面那片灰格是把整张表从头读到尾，和旁边的{强调}点是同一个比例。图里的键和页号都是算出来的。' },
  draw(f) {
    const ROWS = 1e7, FAN = 300, PER = 100, KEY = 7340218, leafs = Math.ceil(ROWS / FAN), br = Math.ceil(leafs / FAN), heap = ROWS / PER, reads = 4;
    f.title(`${['', '', '', 'Three', 'Four'][reads]} page reads find one row in ten million`, `WHERE id = ${k3(KEY)}, an index with ${FAN} keys to a page, a table with ${PER} rows to a page`);
    const W = 212, G = (1054 - 4 * W) / 3, y0 = 106, H = 254;
    const near = (i, step, base) => [-2, -1, 0, 1, 2].map(d => [base + (i + d) * step, d === 0]);
    const i1 = Math.floor(KEY / (FAN * FAN)), b1 = i1 * FAN * FAN, i2 = Math.floor((KEY - b1) / FAN), b2 = b1 + i2 * FAN, pg = Math.floor(KEY / PER), slot = KEY % PER;
    const P = [
      ['Root', 1, near(i1, FAN * FAN, 0).map(([v, h]) => [`from ${k3(v)}`, h]), 'every lookup starts here'],
      ['Branch', br, near(i2, FAN, b1).map(([v, h]) => [`from ${k3(v)}`, h]), `page ${i1} of ${br}`],
      ['Leaf', leafs, near(KEY - b2, 1, b2).map(([v, h]) => [k3(v), h]), `page ${k3(b2 / FAN)} of ${k3(leafs)}`],
      ['Table', heap, near(slot, 1, 0).map(([v, h]) => [`row ${v}`, h]), `page ${k3(pg)} of ${k3(heap)}`],
    ];
    P.forEach(([t, n, rows, s], i) => {
      const x = 24 + i * (W + G), c = 22;
      for (let q = Math.min(3, i + (i ? 0 : 0)); q > 0; q--) f.path(`M${x + q * 6 + 10},${y0 - q * 6} H${x + W + q * 6 - 10} q10,0 10,10 V${y0 + H - q * 6 - 10} q0,10 -10,10 H${x + W}`, { stroke: C.line, w: 1.2 });
      f.path(`M${x + 10},${y0} H${x + W - c} L${x + W},${y0 + c} V${y0 + H - 10} q0,10 -10,10 H${x + 10} q-10,0 -10,-10 V${y0 + 10} q0,-10 10,-10 Z`, { fill: C.white, stroke: C.rail, w: 1.4 });
      f.path(`M${x + W - c},${y0} V${y0 + c - 4} q0,4 4,4 H${x + W} Z`, { fill: C.zone2, stroke: C.rail, w: 1.4 });
      f.badge(x + 26, y0 + 30, String(i + 1), { tone: 'ink' }); f.text(x + 46, y0 + 36, t, { size: 17, weight: 600 });
      f.line(x, y0 + 54, x + W, y0 + 54);
      rows.forEach(([l, hit], j) => { const y = y0 + 62 + j * 36; if (hit) f.rect(x + 8, y, W - 16, 32, { r: 8, fill: C.blue }); f.text(x + 22, y + 21, i === 3 && hit ? `row ${slot} · found` : l, { size: 13.5, fill: hit ? C.white : C.mut, weight: hit ? 600 : 400 }); });
      f.text(x, y0 + H + 24, `${k3(n)} page${n > 1 ? 's' : ''}`, { size: 14, weight: 600 }); f.text(x, y0 + H + 43, i ? `reads ${s}` : s, { size: 13, fill: C.mut });
    });
    for (let i = 0; i < 3; i++) { const x = 24 + i * (W + G) + W, y = y0 + 62 + 72 + 16; f.arrow([[x - 8, y], [x + G - 3, y]], { tone: 'blue', w: 2.2 }); }
    // 全表扫描:一格 100 页,1,000 格
    const sy = 494, cols = 125, pit = 1072 / cols, per = 100, cells = heap / per;
    f.text(24, sy - 40, `Without the index: read all ${k3(heap)} pages`, { size: 14, weight: 600 }); f.text(24, sy - 19, `one square is ${per} pages, ${k3(cells)} squares`, { size: 13, fill: C.mut });
    let d = ''; for (let i = 0; i < cells; i++) { const X = 24 + (i % cols) * pit, Y = sy + Math.floor(i / cols) * pit; d += `M${X.toFixed(1)},${Y.toFixed(1)}h7v7h-7z`; } f.path(d, { fill: C.rail });
    const s = 7 * Math.sqrt(reads / per); f.circle(1085, sy + 8 * pit + 25.5, 10, { stroke: C.rail, sw: 1.2 }); f.rect(1085 - s / 2 - 0.2, sy + 8 * pit + 25.3 - s / 2, s + 0.4, s + 0.4, { fill: C.blue }); f.text(1066, sy + 8 * pit + 30, `with the index: ${reads} pages, drawn to the same scale`, { size: 14, weight: 600, fill: C.blue, anchor: 'end' });
    f.text(24, sy + 8 * pit + 30, `${k3(heap / reads)} times less to read`, { size: 14, weight: 600 });
  },
},
{
  name: 'api-contract', w: 1120, h: 640,
  aria: 'A payment request in a terminal card with each field marked required or optional and the idempotency key in {accent}, next to a success response and an error response, with a table of what a repeated send returns',
  tag: { en: 'API contract · one request, both answers', zh: '接口约定 · 一个请求，两种回答' },
  cap: { en: 'Read it like the wire: what you send on the left, what can come back on the right. The one {accent} line is the header that makes a retry safe, and the table below it says exactly what a second send returns.', zh: '照着网络上真实走的内容来读：左边是发出去的，右边是可能收到的。唯一的{强调}行是让重试变安全的那个请求头，下面的表写清楚同一个请求再发一次会得到什么。' },
  draw(f) {
    f.title('The same key sent twice charges the card once', 'create a payment, one call, example values');
    const LH = 21, y0 = 96, line = i => y0 + 56 + i * LH, body = ['{', '  "amount": 14900,', '  "currency": "usd",', '  "customer": "cus_81",', '  "memo": "Order 3107",', '  "metadata": { "cart": "c_55" }', '}'];
    f.terminal(24, y0, 420, 350, 'request', [{ t: 'POST /v1/payments HTTP/1.1', tone: 'hi' }, 'Host: api.example.com', 'Authorization: Bearer <token>', { t: 'Idempotency-Key: 6f1c2a9e-41d7', tone: 'blue' }, 'Content-Type: application/json', `Content-Length: ${body.join('\n').length}`, '', ...body], { lh: LH, size: 13 });
    // 右侧旁注,和代码同一行高
    const note = (i, tag, t, blue) => { const y = line(i) - 4.5; f.line(450, y, 470, y, { tone: blue ? 'blue' : 'line', w: blue ? 1.8 : 1.2 }); if (tag) { f.text(478, y + 4.8, tag, { size: 13, weight: 600, fill: tag === 'optional' ? C.mut : C.ink }); f.text(546, y + 4.8, t, { size: 13, fill: C.mut }); } else f.text(478, y + 4.8, t, { size: 13, weight: 600, fill: blue ? C.blue : C.ink }); };
    note(2, null, 'a server key, never in a browser'); note(3, null, 'one key per payment, made by you', true);
    note(8, 'required', 'whole cents, 50 or more'); note(9, 'required', 'three letters'); note(10, 'required', 'must exist already'); note(11, 'optional', 'up to 140 letters'); note(12, 'optional', 'sent back unchanged');
    const RX = 744, RW = 1096 - RX;
    f.terminal(RX, y0, RW, 232, 'when it works', [{ t: 'HTTP/1.1 201 Created', tone: 'hi' }, 'Idempotency-Replayed: false', '', '{', '  "id": "pay_5521",', '  "status": "pending",', '  "amount": 14900', '}'], { lh: LH, size: 13 });
    const ey = y0 + 250, EH = 270; f.terminal(RX, ey, RW, EH, 'when it does not', [{ t: 'HTTP/1.1 422 Unprocessable Content', tone: 'hi' }, '', '{ "error": {', '  "code": "amount_too_small",', '  "field": "amount",', '  "message": "Minimum is 50.",', '  "request_id": "req_90f2"', '} }'], { lh: 25, size: 13 });
    ['for your code', 'for the form', 'for a person', 'for support'].forEach((t, i) => f.text(RX + RW - 16, ey + 56 + (3 + i) * 25, t, { size: 12.5, fill: C.darkmut, anchor: 'end' }));
    // 再发一次会怎样
    const ty = 470; f.text(24, ty, 'Timed out? Send it again', { size: 15, weight: 600 });
    [['Same key, same body', '201', 'the first answer again, still pay_5521', true], ['Same key, first one still running', '409', 'wait, then ask again'], ['Same key, other body', '422', 'refused, the key is taken'], ['New key, same body', '201', 'a second payment, pay_5522']].forEach(([a, c, d, foc], i) => {
      const y = ty + 16 + i * 33; f.line(24, y, 700, y, { tone: 'line', w: i ? 0.8 : 1.2 }); f.text(24, y + 22, a, { size: 13.5, weight: foc ? 600 : 400, fill: foc ? C.blue : C.ink }); f.text(270, y + 22.5, c, { size: 15, weight: 600, mono: true }); f.text(330, y + 22, d, { size: 13.5, weight: foc ? 600 : 400 });
    });
  },
},
{
  name: 'module-layers', w: 1120, h: 640,
  aria: 'Ten packages in four layers with block width proportional to lines of code; grey arrows point down, one {accent} import points up from the database package to checkout and joins four packages, drawn in ink, into a cycle',
  tag: { en: 'Module layers · one import the wrong way', zh: '模块分层 · 一条反向引用' },
  cap: { en: 'Arrows may only point down, and block width is lines of code. One import points up, and that closes a ring: the ink blocks can no longer be built, tested or shipped apart. The set of ink blocks is computed from the arrows.', zh: '箭头只许朝下，方块的宽度是代码行数。有一条引用朝上，圈就合上了：黑色那几块从此不能分开编译、分开测、分开发布。哪些块是黑的，由程序按箭头算出来。' },
  draw(f) {
    const PX = 46, X0 = 224, GAP = 14;
    const LAY = [['Apps', 'what people open', [['web', 9.2], ['admin', 4.1, 'end']]], ['Features', 'one package per feature', [['checkout', 7.8], ['search', 5.4], ['account', 4.6]]], ['Domain', 'rules, no input or output', [['pricing', 4.2], ['core', 11.5]]], ['Platform', 'disk, network, logs', [['db', 6.3], ['http', 3.9], ['log', 1.2]]]];
    const DEP = [['web', 'checkout'], ['web', 'search'], ['admin', 'account'], ['checkout', 'pricing'], ['checkout', 'core'], ['search', 'core'], ['account', 'core'], ['pricing', 'db'], ['core', 'db'], ['core', 'http'], ['core', 'log']], BAD = ['db', 'checkout'];
    // 圈里的包 = 从 checkout 能走到、又能走回 checkout 的那些
    const E = [...DEP, BAD], reach = (s, dir) => { const seen = new Set([s]), st = [s]; while (st.length) { const c = st.pop(); E.forEach(e => { const [a, b] = dir ? e : [e[1], e[0]]; if (a === c && !seen.has(b)) { seen.add(b); st.push(b); } }); } return seen; };
    const fw = reach(BAD[1], 1), bw = reach(BAD[1], 0), knot = new Set([...fw].filter(n => bw.has(n)));
    const all = LAY.flatMap(l => l[2]), loc = Object.fromEntries(all), K = sum([...knot].map(n => loc[n])), TOT = sum(all.map(a => a[1]));
    f.title(`One import upwards ties ${k3(K * 1000)} lines into a single knot`, `${all.length} packages, ${k3(TOT * 1000)} lines, block width is lines of code, example repository`);
    const y0 = 96, H = 64, ST = 104, pos = {}, right = X0 + (7.8 + 5.4 + 4.6) * PX + 2 * GAP;
    LAY.forEach(([n, s, ps], i) => {
      const y = y0 + i * ST; f.rect(24, y - 6, 1072, H + 12, { r: 18, fill: [C.sandT, C.tealT, C.plumT, C.mistT][i] || C.zone }); f.text(44, y + 28, n, { size: 15, weight: 600 }); f.text(44, y + 48, s, { size: 12.5, fill: [C.sandD, C.tealD, C.plumD, C.mistD][i] || C.mut });
      let x = X0; ps.forEach(([p, l, e]) => { const w = l * PX, X = e ? right - w : x; pos[p] = [X, y, w]; x = X + w + GAP; });
    });
    // 向下的依赖:竖直线,落在两块重叠的那一段里;同一块上有几条就错开
    const AT = { 'web>checkout': 0.5, 'checkout>pricing': 0.5, 'pricing>db': 0.35, 'core>db': 0.62, 'checkout>core': 0.6 };
    DEP.forEach(([a, b]) => { const [ax, ay, aw] = pos[a], [bx, by, bw2] = pos[b], l = Math.max(ax, bx), r = Math.min(ax + aw, bx + bw2), x = l + (r - l) * (AT[`${a}>${b}`] ?? 0.5); f.arrow([[x, ay + H], [x, by - 1]], { tone: 'mut', w: 1.4 }); });
    Object.entries(pos).forEach(([p, [x, y, w]]) => { const k = knot.has(p); f.rect(x, y, w, H, { r: 12, fill: k ? C.ink : C.white, shadow: !k, box: 1 }); const small = w < 90, tx = small ? x + w / 2 : x + 16, a = small ? 'middle' : undefined; f.text(tx, y + 29, p, { size: 15, weight: 600, mono: true, fill: k ? C.white : C.ink, anchor: a }); f.text(tx, y + 49, `${loc[p]}k`, { size: 13, fill: k ? C.darktext : C.mut, anchor: a }); });
    const [cx1, cy1] = pos.checkout, [dx, dy] = pos.db; f.arrow([[dx, dy + H / 2], [dx - 22, dy + H / 2], [dx - 22, cy1 + H / 2], [cx1 - 1, cy1 + H / 2]], { tone: 'blue', w: 2.6, r: 12 });
    // 那一行代码,和怎么改
    const cy = y0 + 4 * ST + 2; f.terminal(24, cy, 520, 104, 'packages/db/orders.ts', ["13  import { pool } from './pool'", { t: "14  import { cartTotal } from '../checkout/total'", tone: 'blue' }], { size: 13 });
    f.text(576, cy + 30, 'Pass the total in, do not reach up for it', { size: 15, weight: 600 });
    f.para(576, cy + 54, 500, ['checkout already knows the total and can hand it down with the order.', 'Line 14 goes away, the knot falls apart, a lint rule keeps it that way.'], { size: 13, fill: C.mut, lh: 20 });
  },
},
{
  name: 'model-memory-fit', w: 1120, h: 668,
  aria: 'Stacked bars of memory needed by 8, 32, 70 and 120 billion parameter models at 4 and 8 bits against a 128 gigabyte limit; the 120 billion model at 4 bits, in {accent}, is the largest that fits and at 8 bits it runs over the line',
  tag: { en: 'Model memory · what fits in 128 GB', zh: '模型占内存 · 128 GB 放得下谁' },
  cap: { en: 'Three things share the memory: the system, the KV cache and the weights. Only the weights depend on the bits, so the same model halves when you go from 8 bits to 4. The formulas at the top produce every bar, and real files run a little larger.', zh: '内存里有三样东西：系统、KV 缓存、权重。只有权重跟位宽有关，所以同一个模型从 8 位降到 4 位，权重正好减半。每根条都由上面两个公式算出来，真实的文件会再大一点。' },
  draw(f) {
    const LIM = 128, OS = 16, CTX = 32768, HEADS = 8, DIM = 128, M = [[8, 32], [32, 64], [70, 80], [120, 88]];
    const wt = (p, b) => p * b / 8, kv = l => 2 * l * HEADS * DIM * CTX * 2 / 1e9; // GB = 10^9 字节
    const R = M.flatMap(([p, l]) => [4, 8].map(b => ({ p, b, w: wt(p, b), k: kv(l), t: OS + wt(p, b) + kv(l) }))), best = R.filter(r => r.t <= LIM).sort((a, b) => b.p - a.p || b.b - a.b)[0], over = R.filter(r => r.t > LIM);
    f.title(`${LIM} GB holds a ${best.p}B model at ${best.b} bits, and not at ${over[0].b}`, `unified memory, ${CTX / 1024}k tokens of context, calculated, not measured`);
    // 公式
    const fx = (x, w, a, b) => { f.rect(x, 90, w, 62, { r: 14, fill: C.zone, box: 1 }); f.text(x + 18, 116, a, { size: 15, weight: 600 }); f.text(x + 18, 138, b, { size: 13, fill: C.mut }); };
    fx(24, 480, 'weights = parameters × bits ÷ 8', `${best.p} billion × ${best.b} ÷ 8 = ${best.w} GB`);
    fx(520, 576, 'KV cache = 2 × layers × KV heads × head size × tokens × 2 bytes', `2 × ${M[3][1]} × ${HEADS} × ${DIM} × ${k3(CTX)} × 2 = ${best.k.toFixed(1)} GB`);
    const x = linear(0, 152, 132, 1096), y0 = 206, bh = 32, gp = 92;
    R.forEach((r, i) => {
      const g = Math.floor(i / 2), y = y0 + g * gp + (i % 2) * (bh + 6), foc = r === best;
      if (!(i % 2)) f.text(24, y + 44, `${r.p}B`, { size: 24, weight: 600 });
      f.text(124, y + bh / 2 + 4.8, `${r.b}-bit`, { size: 13, fill: C.mut, anchor: 'end' });
      const seg = (a, b, fill) => f.rect(x(a), y, x(b) - x(a) - 2, bh, { r: 5, fill, box: 1 });
      seg(0, OS, C.plum); seg(OS, OS + r.k, C.sand);
      if (r.t <= LIM) seg(OS + r.k, r.t, foc ? C.blue : C.teal); else { f.rect(x(OS + r.k), y, x(LIM) - x(OS + r.k), bh, { r: 5, fill: C.teal, box: 1 }); f.rect(x(LIM), y, x(r.t) - x(LIM), bh, { r: 5, fill: f.hatch({ gap: 6, tone: 'clay', bg: C.clayT }), stroke: C.clay }); }
      const ww = x(Math.min(r.t, LIM)) - x(OS + r.k); if (ww > 62) f.text(x(OS + r.k) + 12, y + bh / 2 + 4.8, `${r.w} GB`, { size: 13, weight: 600, fill: C.white });
      if (r.t <= LIM) f.text(x(r.t) + 8, y + bh / 2 + 4.8, `${r.t.toFixed(0)} GB${foc ? `, ${(LIM - r.t).toFixed(0)} GB to spare` : ''}`, { size: 13, weight: foc ? 600 : 400, fill: foc ? C.blue : C.ink });
      else f.text(x(LIM) + 8, y - 12, `${(r.t - LIM).toFixed(0)} GB too many`, { size: 13, weight: 600 });
    });
    const yb = y0 + 3 * gp + 2 * bh + 6; f.line(x(LIM), 186, x(LIM), yb + 10, { tone: 'ink', w: 2 }); f.text(x(LIM) + 8, 198, `${LIM} GB`, { size: 15, weight: 600 });
    f.legend(132, yb + 36, [['box:plum', `system and apps, ${OS} GB`], ['box:sand', 'KV cache'], ['box:teal', 'weights'], ['hatch', 'does not fit']]);
    f.foot([`Layer counts are typical for each size: ${M.map(m => m[1]).join(', ')}. A longer context grows only the KV cache.`, 'Real 4-bit files come out nearer 4.5 bits a weight or more, and some systems cap how much memory the GPU may use.']);
  },
},
{
  name: 'token-speed', w: 1120, h: 620,
  aria: 'Left, all 35 gigabytes of weights flow through a memory bus for each token; right, two straight lines show token speed against memory bandwidth for an 8B and a 70B model, with the 70B line in {accent} staying low',
  tag: { en: 'Token speed · bandwidth divided by bytes', zh: '出字速度 · 带宽除以要读的字节' },
  cap: { en: 'To write one token the chip reads every weight once, so the memory bus sets the pace, not the arithmetic. That gives a straight line per model. It is a ceiling: real runs land below it, and a model that uses only part of its weights per token sits above it.', zh: '每写一个 token，芯片都要把全部权重读一遍，所以快慢由内存带宽定，不由算力定，每个模型就是一条直线。这是上限：真实跑出来会低一些；每次只用一部分权重的模型，会比这条线高。' },
  draw(f) {
    const BW = [100, 256, 500], M = [[8, 4], [70, 35]], tps = (b, g) => b / g, big = M[1][1], slow = tps(BW[0], big);
    f.title(`At ${BW[0]} GB/s, a 70B model cannot write more than ${Math.ceil(slow)} tokens a second`, 'upper bound for one user, dense models at 4 bits, calculated, not a benchmark');
    // 左:一个 token 要搬多少
    f.rect(24, 96, 344, 500, { r: 18, fill: C.zone });
    f.text(48, 128, 'For every single token', { size: 14, weight: 600 });
    f.rect(48, 146, 296, 116, { r: 14, fill: C.ink, box: 1 }); f.text(66, 194, `${big} GB`, { size: 34, weight: 600, fill: C.white }); f.text(66, 220, 'of weights in memory,', { size: 13, fill: C.darktext }); f.text(66, 239, 'read from first to last', { size: 13, fill: C.darktext });
    for (let i = 0; i < 24; i++) f.rect(222 + (i % 6) * 18, 164 + Math.floor(i / 6) * 20, 14, 16, { r: 3, fill: C.darkbar });
    f.poly([[168, 268], [224, 268], [224, 328], [244, 328], [196, 360], [148, 328], [168, 328]], { close: true, fill: C.blue, stroke: C.blue, w: 3 });
    [182, 196, 210].forEach((X, i) => f.path(`M${X},${270 + i * 5} V340`, { stroke: C.white, w: 5, cls: 'bus' }));
    f.css('.%p-bus{stroke-dasharray:.1 17.9;opacity:0}@media (prefers-reduced-motion:no-preference){.%p-bus{opacity:.9;animation:%p-bus .9s linear infinite}@keyframes %p-bus{from{stroke-dashoffset:18}to{stroke-dashoffset:0}}}');
    f.text(258, 298, 'memory bus', { size: 13, fill: C.mut }); f.text(258, 317, `${BW[0]} GB/s`, { size: 13, weight: 600 });
    f.card(140, 364, 112, 76); f.icon('chip', 184, 372, { tone: 'ink' }); f.text(196, 424, 'chip', { size: 14, weight: 600, anchor: 'middle' });
    f.arrow([[196, 440], [196, 474]], { tone: 'ink' }); f.pill(196, 492, 'one token', { size: 13, h: 28 });
    f.text(48, 542, `${big} ÷ ${BW[0]} = ${(big / BW[0]).toFixed(2)} s a token`, { size: 17, weight: 600 }); f.text(48, 566, `that is ${slow.toFixed(1)} tokens a second at best`, { size: 13, fill: C.mut });
    // 右:两条直线
    const x = linear(0, 560, 430, 1096), y = linear(0, 140, 548, 130);
    f.text(430, 112, 'Tokens a second', { size: 13, weight: 600 }); f.axisY(430, 548, 130, y, [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100'], [125, '125']], { grid: 1096, line: false });
    f.axisX(548, 430, 1096, x, [[0, '0'], ...BW.map(b => [b, String(b)])], { label: 'memory bandwidth, GB/s', labelDy: 42 });
    BW.forEach((b, i) => { f.line(x(b), 548, x(b), y(tps(b, M[0][1])), { tone: 'gray', w: 1.2 }); });
    [[M[0], C.ink, 2.2], [M[1], C.blue, 3.2]].forEach(([[p, g], col, w]) => {
      f.path(`M${x(0)},${y(0)} L${x(545)},${y(tps(545, g))}`, { stroke: col, w });
      BW.forEach(b => { const v = tps(b, g), blue = col === C.blue; f.circle(x(b), y(v), 5.5, { fill: col, stroke: C.white, sw: 2 }); f.text(x(b) + (blue ? 9 : -10), y(v) - (blue ? 13 : 8), v < 20 ? v.toFixed(1) : String(Math.round(v)), { size: 15, weight: 600, fill: col, anchor: blue ? undefined : 'end' }); });
    });
    f.text(x(330), y(112), `8B, reads ${M[0][1]} GB`, { size: 15, weight: 600, anchor: 'end' }); f.text(x(330), y(112) + 20, 'speed = bandwidth ÷ 4', { size: 13, fill: C.mut, anchor: 'end' });
    f.text(x(296), y(tps(290, big)) - 18, `70B, reads ${big} GB`, { size: 15, weight: 600, fill: C.blue });
  },
},
];
