// 五站:机位 + 标签 + 说明 + 数据流
const BI = (en, zh) => `<span class="lang-en">${en}</span><span class="lang-zh">${zh}</span>`;
// 说明按三问写:这是什么 → 没有它会怎样 → 为什么做成这样
const Q = (a, b, c) => [['What it is', '这是什么', a], ['Without it', '没有它', b], ['Why it is built this way', '为什么做成这样', c]].map(([e, z, t]) => `<span class="q"><em>${BI(e, z)}</em>${t}</span>`).join('');
const ACTS = [BI('See the structure', '看清结构'), BI('Follow the data', '跟着数据走')];

const STATIONS = [
  { act: 0, scene: 'board', title: BI('The whole trip is 80 millimetres', '整段路只有 8 厘米'),
    cam: { tgt: [-19, 0, 4], az: -.40, el: .66, dist: 178, fov: 30, ap: .55, focus: 'plane', fy: 1, ex: 1.32, narrow: [0, 0, 26] },
    labels: [{ p: 'dimm', t: BI('Memory module', '内存条'), s: BI('four DRAM packages', '四颗 DRAM 颗粒'), dy: -58 }, { p: 'bus', t: BI('Data lines', '数据线'), s: BI('64 of them, inside the board', '64 根，走在板子里层'), dy: 78 }, { p: 'cpu', t: BI('CPU', 'CPU'), s: BI('bare silicon, no lid', '裸露的硅片，没有盖'), dy: -78 }],
    body: Q(BI('One <code>mov eax,[rbx]</code>. When every cache misses, the data starts in a memory chip on the left, crosses the socket and 64 copper lines buried in the board, and ends in a register inside the silicon on the right.', '一条 <code>mov eax,[rbx]</code>。各级缓存都没命中时，数据从左边的内存颗粒出发，穿过插座和埋在板子里的 64 根铜线，最后停在右边硅片里的一个寄存器。'),
      BI('Hundreds of cycles per access stays a number to memorise. It is distance, plus a queue at every stop.', '「一次内存访问要几百个周期」就只是一个背下来的数。它其实是路程，加上每一站排的队。'),
      BI('Memory inside the CPU would be far quicker, but the silicon has no room for gigabytes. Keeping them apart buys capacity and a module you can swap. This road is the price.', '把内存做进 CPU 会快得多，但硅片上放不下几个 GB。分开放换来了容量，还能换条升级，代价就是这段路。')) },
  { act: 0, scene: 'board', title: BI('One package answers with 16 of the 64 bits', '一颗颗粒只答 64 位里的 16 位'),
    cam: { tgt: [-48.5, 3.6, 13], az: -1.10, el: .36, dist: 50, fov: 30, ap: .24, focus: 'point', fy: 4.6, ex: 1.42, narrow: [-45, 4, 17] },
    labels: [{ p: 'dram2', t: BI('DRAM package', 'DRAM 颗粒'), s: BI('8 banks inside, 16 data pins', '里面 8 个存储体，16 根数据脚'), dy: -84 }, { p: 'dram1', t: BI('Its neighbour', '旁边这颗'), s: BI('four together make 64 bits', '四颗一起凑成 64 位'), dy: -96 }],
    body: Q(BI('A DRAM chip in a ball-grid package: the solder balls are the dark row under its edge. All four on this side are selected together and answer together.', '一颗球栅封装的 DRAM，边沿底下那排就是锡球。这一面的四颗同时被选中，同时回答。'),
      BI('One package alone has 16 data pins, so each beat brings two bytes and the other 48 lines sit idle.', '只有一颗的话，数据脚只有 16 根，一拍拿到两个字节，另外 48 根线空着。'),
      BI('A single 64-bit package would need far more pins and a bigger chip, and both cost yield. Several narrow ones side by side reach the same width with shorter wires.', '做成一颗 64 位的，引脚要多得多，芯片也更大，两样都拉低良率。几颗窄的并排，宽度一样，每颗的线还更短。')) },
  { act: 1, scene: 'cells', flow: 'array', title: BI('Reading one byte empties a whole row', '读一个字节，要倒空一整行'),
    cam: { tgt: [-14, 3, 9], az: -.40, el: .56, dist: 104, fov: 30, ap: .42, focus: 'plane', fy: 6, ex: 1.62, lit: .80, narrow: [-2, 3, 14] },
    labels: [{ p: 'cap', t: BI('Capacitors', '电容'), s: BI('one each, full or empty: 1 or 0', '一根存一位，有电是 1，没电是 0'), dy: -46 }, { p: 'word', t: BI('Word line', '字线'), s: BI('opens one whole row', '一拉高，整行都打开'), dy: -74, dx: 24 }, { p: 'sa', t: BI('Row buffer', '行缓冲'), s: '…', live: 'arr', dy: 104, dx: -70 }],
    body: Q(BI('One corner of one bank. Every upright cylinder is a capacitor; real ones are thinner and taller still. The front rows are ground away to show the word lines and the copper bit lines under them.', '一个存储体的一角。每根立着的圆柱是一个电容，真的还要更细更高。前几排磨掉了，露出底下的字线和铜的位线。'),
      BI('With one wire per bit, this 8-gigabit chip would need eight billion wires. Rows and columns bring that down to about 80,000 in each bank.', '要是一位拉一根线，这颗 8 Gb 的芯片得有 80 亿根。分成行和列以后，每个存储体只要 8 万根左右。'),
      BI('Reading drains the capacitor, so whatever is read has to be written back. The row is disturbed anyway, so the chip lifts all of it into the buffer. That is why the next read in the same row is several times faster.', '读电容会把电放掉，读完得原样写回去。这一行反正都要动，不如一次全搬进行缓冲。所以同一行里接着读，会快好几倍。')) },
  { act: 1, scene: 'board', flow: 'bus', title: BI('Eight beats fill one cache line', '八拍凑满一条缓存行'),
    cam: { tgt: [.5, -.4, 1], az: -.66, el: .70, dist: 78, fov: 30, ap: .20, focus: 'plane', fy: -.4, ex: 1.42, lit: .58, narrow: [6, 0, 6] },
    labels: [{ p: 'bus', t: BI('64 copper lines', '64 根铜线'), s: '…', live: 'bus', dy: 128, dx: 30 }, { p: 'cpu', t: BI('CPU', 'CPU'), s: BI('collects 64 bytes, then goes on', '攒够 64 字节才往下走'), dy: -84 }],
    body: Q(BI('A window milled into the board to show an inner layer. Each lit dash is one bit; a row of 64 of them is one beat, eight bytes. The little detours make every line the same length.', '在板子上铣开一个窗，露出里层。每一小段亮的是一位，横着 64 段是一拍，8 个字节。那些小弯是为了让每根线一样长。'),
      BI('One wire would need 512 beats for the same line. Bandwidth is width times speed, and width multiplies straight in.', '只有一根线的话，同一条缓存行要走 512 拍。带宽是宽度乘速度，宽度直接乘进去。'),
      BI('The program asked for one byte and 64 arrive. Whoever touches a byte tends to want its neighbours next, so fetching the whole line once saves several trips.', '程序只要一个字节，搬来的是 64 个。用到一个字节，接下来多半要用它旁边的，一次搬一整条，后面几趟就省了。')) },
  { act: 1, scene: 'die', flow: 'city', title: BI('Inside the silicon, four more queues', '进了硅片，还要排四次队'),
    cam: { tgt: [-14, 2, 14], az: -.98, el: .62, dist: 190, fov: 30, ap: .62, focus: 'plane', fy: 8, ex: 1.42, lit: .84, narrow: [0, 3, 24] },
    labels: [{ p: 'mc', t: BI('Memory interface', '内存接口'), s: BI('data enters through these bumps', '数据从这排凸点进来'), dy: -64, dx: 40 }, { p: 'l3', t: BI('L3 cache', 'L3 缓存'), s: '…', live: 'city', dy: 92, dx: 60 }, { p: 'l1', t: BI('L1 cache', 'L1 缓存'), s: BI('closest and smallest', '最近，也最小'), dy: 70 }, { p: 'reg', t: BI('Registers', '寄存器'), s: BI('the end of the road', '终点'), dy: -92 }],
    body: Q(BI('One chip on its wafer, with the glass between the metal layers left out. Transistors sit in the silicon; the copper above is the wiring. The data rides the thick upper layers from the edge to a core.', '晶圆上的一片芯片，金属层之间的绝缘层没有画。晶体管在底下的硅里，上面的铜都是连线。数据走最上面的粗铜，从边上一路到核心。'),
      BI('Without the caches every access walks the whole road, and the core spends most of its time waiting. More cores would not help.', '没有这几级缓存，每次访问都得把整条路走一遍，核心大半时间在等，再多几个核也没用。'),
      BI('A bigger cache is a slower one: longer wires, more to search. So the smallest sits next to the core, the largest holds the working set, and one bridges them.', '缓存越大越慢，线更长，要找的更多。所以最小的贴着核心，最大的装下正在用的数据，中间再接一级。')) },
];
const GLOSSARY = [
  ['DRAM', BI('dynamic random-access memory', '动态随机存取存储器'), BI('One capacitor holds one bit. Capacitors leak, so they are topped up all the time; that is the “dynamic”.', '一个电容存一位。电容会漏电，要不停地补，「动态」说的就是这个。')],
  ['Bank', BI('', '存储体'), BI('An independent array inside a package. While one is busy opening a row, another can answer.', '颗粒里互相独立的一片阵列。一片在开行的时候，另一片可以先回答。')],
  ['Word line', BI('', '字线'), BI('Pulling it high connects a whole row of capacitors to the bit lines.', '它一拉高，整行电容就接到了位线上。')],
  ['Bit line', BI('', '位线'), BI('Carries the charge of one column down to the row buffer.', '把一列上的电荷送到行缓冲。')],
  ['Row buffer', BI('sense amplifiers', '行缓冲，也叫读出放大器'), BI('Turns a faint charge into a firm 0 or 1 and keeps the whole row at hand.', '把微弱的电荷放大成确定的 0 或 1，整行都先存在这里。')],
  ['tRCD', BI('row-to-column delay', '行到列的等待'), BI('How long to wait after opening a row before a column of it can be read.', '打开一行以后，要等多久才能读它的某一列。')],
  ['Cache line', BI('', '缓存行'), BI('The smallest amount moved between memory and cache, usually 64 bytes.', '内存和缓存之间一次搬运的最小单位，一般是 64 字节。')],
  ['SO-DIMM', BI('small outline memory module', '小型内存条'), BI('The short module laptops use, lying flat in its socket.', '笔记本用的短内存条，平躺在插座里。')],
  ['Path tracing', BI('', '路径追踪'), BI('Following light as it bounces from surface to surface. It is how films are rendered, and how this page is.', '跟着光线从一个表面弹到另一个表面。电影是这么渲染的，这一页也是。')],
];

const DY = -WIN.d + .135;   // 里层铜线的上表面
function buildFlow(kind) {
  const tk = tick(), u = phase();
  if (kind === 'array') {   // 12 拍一轮:地址 → 开行 → 放电 → 放大 → 写回 → 选列 → 送出
    const st = tk % 12, round = Math.floor(tk / 12), { nx, x: X, z: Z, act: A, top, bot, sa, cs, dq } = CELL, za = Z(A) + .1, bit = i => h1(round, i, 7) > .45, cx = i => X(i) + 1 + (A % 2 ? .12 : -.12), g0 = 8 + (round * 5) % 12, sel = i => i >= g0 && i < g0 + 8;
    if (st < 2) for (let q = 0; q < 7; q++) if (h1(round, q, 3) > .4) { const z = -23 + 35 * Math.min(1, (st + u) / 1.4); glow([-46.5 - q * 1.5, 2.08, (z - 23) / 2], [.6, .03, z + 23], FC.cmd, 1.5); }
    if (st >= 1 && st < 9) { for (const s of [-.45, .45]) glow([-38, 1.65, Z(A) + s], [8.4, .03, .38], FC.cmd, 2.4); }
    if (st >= 2 && st < 9) { const w = st === 2 ? ease(u) : 1, L = 66 * w; glow([-34 + L / 2, 1.17, Z(A)], [L, .03, .9], FC.cmd, 2.6); }
    // 电荷:放电时液面往下掉,写回时再升上来
    const lv = st < 3 ? 1 : st < 5 ? 1 - .92 * ease((st - 3 + u) / 2) : st < 7 ? .08 + .92 * ease((st - 5 + u) / 2) : 1;
    for (let i = 0; i < nx - 1; i++) if (bit(i)) { column(cx(i), bot, za, 1.62, (top - bot - .1) * lv, FC.data, st < 2 ? .55 : .95); if (st >= 3 && st < 5) { const p = (st - 3 + u) / 2, z0 = za + (sa - 3 - za) * ease(p), L = 3.4; for (let k = 0; k < 4; k++) glow([X(i), 2.47, Math.max(za, z0 - k * L * .55)], [.62, .03, L * .5], FC.data, 2.6 * Math.pow(.5, k)); } if (st >= 5 && st < 7) glow([X(i), 2.47, (za + sa - 3) / 2], [.6, .03, sa - 3 - za], FC.data, .5); }
    const on = st < 4 ? 0 : st === 4 ? ease(u) * .6 : st === 5 ? .6 + .4 * u : 1; if (on > 0) for (let i = 0; i < nx - 1; i++) if (bit(i)) for (const s of [-1.4, 0, 1.4]) glow([X(i), 1.79, sa + s - .2], [1.5, .03, .42], FC.data, 2.6 * on * (st >= 7 && !sel(i) ? .3 : 1));
    if (st >= 6 && st < 10) for (let i = g0; i < g0 + 8; i++) glow([X(i), 1.47, cs], [.44, .03, 2.6], FC.cmd, 1.6 + .6 * pulse(performance.now() / 1000, .8)); if (st === 6) glow([0, 2.12, cs], [nx * 2 + 4, .03, .5], FC.cmd, 1.4);
    if (st >= 7 && st < 10) for (let q = 0; q < 8; q++) { const i = g0 + q; if (!bit(i)) continue; const p = pathAt([[X(i), 1.6, sa + 2.6], [X(i), 1.6, cs], [X(i), 1.6, dq + (q - 3.5) * .95]], ease((st - 7 + u) / 3)); glow(p, [.5, .05, 1.9], FC.data, 3); }
    if (st >= 10) for (let q = 0; q < 8; q++) { if (!bit(g0 + q)) continue; const z = dq + (q - 3.5) * .95, x = X(g0 + q) + 46 * ease((st - 10 + u) / 2); for (let k = 0; k < 5; k++) glow([x - k * 2, 1.88, z], [2, .03, .5], FC.data, 3 * Math.pow(.55, k)); }
    const N = [['the row address reaches the decoder', '行地址送到译码器'], ['the decoder picks one row', '译码器选中一行'], ['the word line opens the row', '字线打开这一行'], ['charge drains onto the bit lines', '电荷顺着位线流下来'], ['charge drains onto the bit lines', '电荷顺着位线流下来'], ['amplified, and written back', '放大，同时写回电容'], ['a column address arrives', '列地址到了'], ['the chosen columns pass', '选中的几列放行'], ['the chosen columns pass', '选中的几列放行'], ['the chosen columns pass', '选中的几列放行'], ['out towards the data pins', '往数据引脚送出去'], ['out towards the data pins', '往数据引脚送出去']][st];
    FLOW.live.arr = BI(`tick ${st + 1} of 12: <b>${N[0]}</b>`, `第 ${st + 1} / 12 拍：<b>${N[1]}</b>`) + (st >= 2 && st < 6 ? BI(' <i>waiting tRCD</i>', ' <i>在等 tRCD</i>') : ''); }
  if (kind === 'bus') {   // 一拍 64 位,八拍一条缓存行
    const st = tk % 8, x0 = WIN.x0 - .2, x1 = WIN.x1 + .2, L = x1 - x0; for (let k = 0; k < 4; k++) { const p = (u + k) / 4, x = x0 + L * p, w = tk - k; for (let i = 0; i < 64; i++) { const on = h1(w, i, 1) > .5; for (let q = 0; q < (on ? 3 : 1); q++) { const xx = x - q * 1.15; if (xx < x0 + .5) break; glow([xx, DY, LANE(i)], [1.1, .02, .17], FC.data, on ? 3 * Math.pow(.42, q) : .12); } } }
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const got = r < st || (r === st && u > .85); glow([31.2 + (r - 3.5) * 1.2, 2.31, (c - 3.5) * 1.2], [.95, .02, .95], FC.data, got ? 1.9 : .07); }
    FLOW.live.bus = BI(`beat ${st + 1} of 8: <b>${st * 8} of 64 bytes</b> are in`, `第 ${st + 1} / 8 拍：已经收到 <b>${st * 8} / 64 字节</b>`); }
  if (kind === 'city') {   // 16 拍:凸点 → 粗铜 → L3 → L2 → L1 → 寄存器
    const st = tk % 16, y = 10.1, y2 = 12.3, z = 24, IN = [-65.5, 4.9, z], A = [-58, y, z], L3 = [-24, y, z], E = [22.5, y, z], E2 = [25, y2, z], C = [60, y2, z], D = [60, y, z], L1 = [60, y, z + 13], RG = [60, y, z - 13];
    const tile = (P, t) => tileAlong(P, Math.max(0, Math.min(1, t)), 8, 8, FC.data, 7, 1.7, .92); let w;
    if (st < 4) { tile([IN, A, L3], ease((st + u) / 4)); w = ['on the way to L3', '在去 L3 的路上']; }
    else if (st < 7) { tile([IN, A, L3], 1); blockGlow([-24, 1.12, z], 22, 30, FC.cmd, .16 + .22 * pulse(performance.now() / 1000, .9)); w = ['L3 looked and missed, a copy stays', 'L3 查过，没有，留下一份']; }
    else if (st < 10) { tile([L3, E, E2, [30, y2, z]], ease((st - 7 + u) / 3)); w = ['from L3 to L2', '从 L3 到 L2']; if (st === 9) blockGlow([29.6, 1.02, z], 11, 36, FC.data, .3 * u); }
    else if (st < 12) { tile([[30, y2, z], C, D, L1], ease((st - 10 + u) / 2)); w = ['from L2 to L1', '从 L2 到 L1']; }
    else if (st < 14) { tile([D, L1], 1); blockGlow([60, 1.32, z + 11], 13, 17, FC.data, .3 + .3 * pulse(performance.now() / 1000, .8)); w = ['L1 picks the bytes that were asked for', 'L1 挑出要的那几个字节']; }
    else { const p = ease((st - 14 + u) / 2), q = V(L1, RG, p); for (let i = 0; i < 8; i++) glow([q[0] + (i - 3.5) * .55, q[1], q[2]], [.42, .05, 1.5], FC.data, h1(tk >> 4, i, 9) > .4 ? 3.2 : .4); blockGlow([60, 1.32, z - 11], 13, 17, FC.data, .15 + .6 * p); w = ['into a register: the instruction can run', '进了寄存器，这条指令能算了']; }
    FLOW.live.city = BI(`tick ${st + 1} of 16: <b>${w[0]}</b>`, `第 ${st + 1} / 16 拍：<b>${w[1]}</b>`); }
}
