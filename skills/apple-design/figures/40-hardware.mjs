// 电路、信号、电源、板子:硬件工程师每周要画的 17 张图。
// 曲线、功率、阻抗、眼图都由源码里的公式算出来,不手填;改参数,图和图里的数字一起变。
// 数字是示例产品(桌面空气监测仪)的设计值,不是实测数据。电源树、桑基图、放电曲线、散热图共用下面那张 RAILS 表。
import { C, tw, linear, log10 } from '../scripts/figkit.mjs';

const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const sum = a => a.reduce((s, v) => s + v, 0);
const col = t => ({ blue: C.blue, ink: C.ink, mut: C.mut, gray: C.rail, line: C.line, white: C.white }[t] || t);
/** 固定种子的随机数:每次画出来都一样。 */
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = rnd => () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
/** 折线,坐标只留一位小数。点很多的曲线用它,文件小一半。 */
const trace = (f, pts, o = {}) => f.path('M' + pts.map(p => `${r1(p[0])},${r1(p[1])}`).join('L'), { w: 1.5, ...o });

// ── 电路符号 ────────────────────────────────────────────────────────────
// (x, y) 是一端,dir 是朝哪边走:r l d u;len 是两端之间的总长,引脚自动补。
const local = (x, y, dir) => { const [c, s] = { r: [1, 0], d: [0, 1], l: [-1, 0], u: [0, -1] }[dir]; return (u, v = 0) => `${r2(x + u * c - v * s)},${r2(y + u * s + v * c)}`; };
const S = {
  res(f, x, y, dir, len, o = {}) { const P = local(x, y, dir), b = Math.min(o.body || 36, len), a = (len - b) / 2, k = b / 36, A = o.amp || 6; let d = `M${P(0)} L${P(a)}`; [3, 9, 15, 21, 27, 33].forEach((u, i) => { d += ` L${P(a + u * k, i % 2 ? A : -A)}`; }); f.path(d + ` L${P(a + b)} L${P(len)}`, { tone: 'ink', w: 1.6, ...o }); },
  cap(f, x, y, dir, len, o = {}) { const P = local(x, y, dir), a = (len - 7) / 2, h = o.h || 11; f.path(`M${P(0)} L${P(a)} M${P(a, -h)} L${P(a, h)} M${P(a + 7, -h)} L${P(a + 7, h)} M${P(a + 7)} L${P(len)}`, { tone: 'ink', w: 1.6, ...o }); },
  ind(f, x, y, dir, len, o = {}) { const P = local(x, y, dir), R = o.R || 7, a = (len - 8 * R) / 2; let d = `M${P(0)} L${P(a)}`; for (let i = 1; i <= 4; i++) d += ` A${R},${R} 0 0 ${o.flip ? 0 : 1} ${P(a + 2 * R * i)}`; f.path(d + ` L${P(len)}`, { tone: 'ink', w: 1.6, ...o }); },
  gnd(f, x, y, o = {}) { f.path(`M${x - 10},${y} H${x + 10} M${x - 6},${y + 4.5} H${x + 6} M${x - 2.5},${y + 9} H${x + 2.5}`, { tone: 'ink', w: 1.6, ...o }); },
  /** N 沟道 MOS:(x, y) 是漏源竖线的中点,上漏下源,栅极朝左。half 是中点到引脚端的长度。 */
  nmos(f, x, y, half = 30, o = {}) {
    const c = x - 13, g = c - 5;
    f.path(`M${x},${y - half} V${y - 11} H${c} M${x},${y + half} V${y + 11} H${c} M${c},${y} H${x} V${y + 11} M${c},${y - 16} V${y - 7} M${c},${y - 4.5} V${y + 4.5} M${c},${y + 7} V${y + 16} M${g},${y - 13} V${y + 13} M${g},${y} H${g - (o.gate ?? 14)}`, { tone: 'ink', w: 1.6, ...o });
    f.path(`M${c + 1},${y} l6,-3.4 v6.8 Z`, { fill: col(o.tone || 'ink') });
  },
  xtal(f, x, y, dir, len, o = {}) { const P = local(x, y, dir), m = len / 2; f.path(`M${P(0)} L${P(m - 9)} M${P(m - 9, -11)} L${P(m - 9, 11)} M${P(m + 9, -11)} L${P(m + 9, 11)} M${P(m + 9)} L${P(len)} M${P(m - 5, -13)} L${P(m + 5, -13)} L${P(m + 5, 13)} L${P(m - 5, 13)} Z`, { tone: 'ink', w: 1.6, ...o }); },
  /** 三角放大器 / 缓冲器,尖朝右;inv 加反相圈。 */
  amp(f, x, y, w, h, o = {}) { f.path(`M${x},${y - h / 2} L${x + w},${y} L${x},${y + h / 2} Z`, { fill: C.white, tone: 'ink', w: 1.6, ...o }); if (o.inv) f.circle(x + w + 4, y, 4, { fill: C.white, stroke: col(o.tone || 'ink'), sw: 1.6 }); },
  diode(f, x, y, dir, len, o = {}) { const P = local(x, y, dir), m = len / 2; f.path(`M${P(0)} L${P(len)}`, { tone: 'ink', w: 1.6, ...o }); f.path(`M${P(m - 7, -8)} L${P(m + 7)} L${P(m - 7, 8)} Z`, { tone: 'ink', w: 1.6, ...o, fill: C.white }); f.path(`M${P(m + 7, -8)} L${P(m + 7, 8)}`, { tone: 'ink', w: 1.6, ...o }); },
  /** 画在导线中间的电流方向。 */
  dir(f, x, y, d, o = {}) { const P = local(x, y, d); f.path(`M${P(-6, -5.5)} L${P(6)} L${P(-6, 5.5)} Z`, { fill: col(o.tone || 'blue') }); },
  dot(f, x, y, o = {}) { f.circle(x, y, o.r || 3, { fill: col(o.tone || 'ink') }); },
};

// ── 示例产品的电源表 ─────────────────────────────────────────────────────
// 每行:[轨名, 电压, 典型 A, 最坏 A, 额定 A, 类型, 效率, 供给谁]。LDO 的效率由电压差算。
const VSYS = 3.85, CHG = 0.92;
const RAILS = [
  ['VDD_CPU', 0.9, 0.9, 2.6, 4.0, 'buck', 0.88, ['CPU cores and', 'on-chip logic']],
  ['VDD_DDR', 1.1, 0.4, 1.1, 2.0, 'buck', 0.88, ['LPDDR4, and the', 'SoC pins facing it']],
  ['VCC_1V8', 1.8, 0.3, 0.8, 1.5, 'buck', 0.9, ['SoC I/O, eMMC I/O,', 'and the LDO below']],
  ['VDDA_0V9', 0.9, 0.05, 0.08, 0.3, 'LDO', 0.5, ['PLLs, which need', 'a quiet supply']],
  ['VCC_3V3', 3.3, 0.43, 1.2, 2.0, 'buck-boost', 0.9, ['Wi-Fi 6 and BT 5.3,', 'panel logic, eMMC']],
  ['VCC_5V', 5.0, 0.24, 0.62, 1.0, 'boost', 0.9, ['laser sensor, 25 mm', 'fan, speaker amp']],
  ['VLED', 9.6, 0.11, 0.18, 0.3, 'boost', 0.88, ['display backlight,', '60% brightness']],
  ['VCC_SENS', 3.3, 0.02, 0.205, 0.25, 'LDO', 3.3 / VSYS, ['CO₂, temperature', 'and humidity']],
];
const POWER = (() => {
  const load = RAILS.map(r => r[1] * r[2]), draw = RAILS.map((r, i) => load[i] / r[6]);
  // VDDA_0V9 挂在 VCC_1V8 下面:它的输入已经算在 1V8 的负载里。
  const sys = sum(draw) - draw[3], out = sum(load) - draw[3];
  return { load, draw, sys, out, input: sys / CHG };
})();

export default [
{
  name: 'power-tree', w: 1120, h: 668,
  aria: 'Power tree of a small device: USB-C and a battery feed one system rail, eight regulators hang off it with load drawn against rating, and the sensor LDO with 18 percent spare is {accent}',
  tag: { en: 'Power tree · load against rating', zh: '电源树 · 负载对额定' },
  cap: { en: 'Every bar is one regulator: its full length is what the part can give, the filled part is the worst case, the white tick is a normal day. The rail with the shortest empty end is the one to fix first, and it is {accent}.', zh: '一根横条是一路电源：全长是这颗芯片最多能给多少，填满的部分是最坏情况，白色刻度是平常用量。右边空得最少的那一路最先出问题，标成{强调}色。' },
  draw(f) {
    const spare = RAILS.map(r => 1 - r[3] / r[4]), worst = spare.indexOf(Math.min(...spare)), pct = v => `${Math.round(v * 100)}%`;
    f.title(`The CO₂ sensor rail runs out first: only ${pct(spare[worst])} is spare`, 'power tree of the main board; design values, screen on, radio busy');
    const y0 = 122, rh = 53, Y = i => y0 + i * rh + rh / 2, bus = 336, cx = 378, rx = 512, bx = 622, bw = 190;
    f.text(cx, 106, 'regulator', { size: 12.5, fill: C.mut }); f.text(rx, 106, 'rail', { size: 12.5, fill: C.mut }); f.text(bx, 106, 'worst case against rating, tick is typical', { size: 12.5, fill: C.mut }); f.text(956, 106, 'feeds', { size: 12.5, fill: C.mut });
    // 左边:两个来源
    f.rect(24, 176, 92, 36, { r: 18, fill: C.white, stroke: C.ink, sw: 2 }); f.rect(44, 189.5, 52, 9, { r: 4, fill: C.ink });
    f.text(24, 160, 'USB-C', { size: 15, weight: 600 }); f.text(24, 232, '5 V, 3 A, 15 W', { size: 13, fill: C.mut });
    f.rect(24, 420, 92, 46, { r: 10, fill: C.white, stroke: C.ink, sw: 2 }); f.rect(117, 434, 6, 18, { r: 2, fill: C.ink }); f.rect(30, 426, 62, 34, { r: 6, fill: C.sage });
    f.text(24, 404, 'One cell', { size: 15, weight: 600 }); f.text(24, 488, '3.85 V, 5,000 mAh', { size: 13, fill: C.mut }); f.text(24, 506, '19.25 Wh', { size: 13, fill: C.mut });
    f.arrow([[116, 194], [202, 194], [202, 262]], { tone: 'ink' });
    f.arrow([[124, 443], [202, 443], [202, 374]], { tone: 'ink', tail: true });
    f.card(146, 266, 142, 104); f.text(217, 300, 'Charger,', { size: 14.5, weight: 600, anchor: 'middle' }); f.text(217, 319, 'power path', { size: 14.5, weight: 600, anchor: 'middle' }); f.text(217, 346, pct(CHG) + ' efficient', { size: 12.5, fill: C.mut, anchor: 'middle' });
    f.line(288, 318, bus, 318, { tone: 'ink', w: 4 });
    // 系统母线
    const top = Y(0), bot = Y(RAILS.length - 1);
    f.line(bus, top - 14, bus, bot + 14, { tone: 'ink', w: 4, cap: 'round' });
    f.text(bus, top - 42, 'VSYS', { size: 14, weight: 600, anchor: 'middle' }); f.text(bus, top - 25, '3.4–4.4 V', { size: 12.5, fill: C.mut, anchor: 'middle' });
    RAILS.forEach(([name, v, typ, pk, cap, kind, eta, feeds], i) => {
      const y = Y(i), foc = i === worst, tone = foc ? 'blue' : 'ink', child = name === 'VDDA_0V9', ix = child ? cx + 22 : cx;
      if (i) f.line(child ? cx + 22 : cx, y - rh / 2, 1096, y - rh / 2, { tone: 'line', w: 0.8 });
      if (child) f.path(`M${cx + 9},${Y(i - 1) + 16} V${y} H${ix}`, { tone: 'ink', w: 1.6 });
      else { S.dot(f, bus, y, { r: 4.5, tone }); f.line(bus, y, cx, y, { tone, w: 1.8 }); }
      // 变换器符号:开关电源是方框加斜线,LDO 是一颗调整管
      f.rect(ix, y - 16, 34, 32, { r: 6, fill: C.white, stroke: col(tone), sw: 1.6 });
      if (kind === 'LDO') f.path(`M${ix + 5},${y - 3} H${ix + 12} L${ix + 12},${y + 3} M${ix + 29},${y - 3} H${ix + 22} V${y + 3} M${ix + 10},${y + 3} H${ix + 24} M${ix + 10},${y + 6.5} H${ix + 24} M${ix + 17},${y + 6.5} V${y + 11}`, { tone, w: 1.4 });
      else f.path(`M${ix + 4},${y + 12} L${ix + 30},${y - 12} M${ix + 6},${y - 8} h8 M${ix + 6},${y - 4.5} h8 M${ix + 20},${y + 5} h8 M${ix + 20},${y + 8.5} h8`, { tone, w: 1.3 });
      f.text(ix + 43, y - 2, kind, { size: 13.5, weight: 500 }); f.text(ix + 43, y + 14, pct(eta), { size: 12.5, fill: C.mut });
      f.text(rx, y + 1, v.toFixed(2).replace(/(\.\d)0$/, '$1') + ' V', { size: 19, weight: 600, fill: foc ? C.blue : C.ink }); f.text(rx, y + 17, name, { size: 12.5, fill: C.mut });
      f.rect(bx, y - 8, bw, 16, { r: 8, fill: C.zone2 }); f.rect(bx, y - 8, bw * pk / cap, 16, { r: 8, fill: col(tone) }); f.line(bx + bw * typ / cap, y - 8, bx + bw * typ / cap, y + 8, { tone: 'white', w: 2 });
      const A = a => a < 0.3 ? `${Math.round(a * 1000)} mA` : `${a.toFixed(Math.abs(a * 10 - Math.round(a * 10)) < 1e-6 ? 1 : 2)} A`;
      f.text(bx + bw + 14, y - 1, pct(spare[i]) + ' spare', { size: 13.5, weight: 600, fill: foc ? C.blue : C.ink }); f.text(bx + bw + 14, y + 15, `${A(pk)} of ${A(cap)}`, { size: 12.5, fill: C.mut });
      feeds.forEach((s, k) => f.text(956, y - 2 + k * 17, s, { size: 12.5 }));
    });
    // 功率小计
    const P = POWER, y = 566; f.rect(24, y, 1072, 78, { r: 18, fill: C.zone });
    [[48, r1(P.input).toFixed(1), 'W in', 'on a typical day, battery full'], [430, r1(P.sys).toFixed(1), 'W on VSYS', 'after the charger'], [790, r1(P.out).toFixed(1), 'W at the chips', `after the regulators, ${pct(P.out / P.input)} of what came in`]].forEach(([x, n, u, s], i) => {
      f.text(x, y + 40, n, { size: 28, weight: 600 }); f.text(x + tw(n, 28, 600) + 8, y + 40, u, { size: 14, weight: 600 }); f.text(x, y + 62, s, { size: 12.5, fill: C.mut });
      if (i) { f.arrow([[x - 104, y + 32], [x - 26, y + 32]], { tone: 'mut' }); f.text(x - 66, y + 22, pct(i === 1 ? CHG : P.out / P.sys), { size: 12.5, fill: C.mut, anchor: 'middle' }); }
    });
  },
},
{
  name: 'clock-tree', w: 1120, h: 616,
  aria: 'Clock tree from a 24 MHz crystal and a 32.768 kHz crystal through five PLLs and their dividers to nine consumers; the audio clock path is {accent}',
  tag: { en: 'Clock tree · crystal to consumer', zh: '时钟树 · 从晶体到用它的模块' },
  cap: { en: 'Read one row left to right and multiply as you go: the number at the end has to match. The {accent} row is the one that cannot share a PLL, because its frequency is not a whole fraction of anything else on the chip.', zh: '沿着一行从左往右边走边乘，最后那个数必须对得上。{强调}色那行没法和别人共用锁相环，因为它要的频率不是芯片上任何一个时钟的整数分之一。' },
  draw(f) {
    f.title('Audio needs a PLL of its own: 24 MHz never divides into 12.288 MHz', 'clock tree of the main SoC, frequencies as configured in the boot loader');
    const y0 = 104, rh = 50, Y = i => y0 + i * rh + rh / 2, trunk = 226, px = 262, pw = 128, fx = 402, dx = 506, lx = 760, tx = 780, wx = 1002;
    [['PLL', px], ['PLL output', fx], ['divider', dx], ['used by', tx]].forEach(([t, x]) => f.text(x, 98, t, { size: 12.5, fill: C.mut }));
    const M = 24; // MHz
    const plls = [['CPU', 75, '×75', 0, 0], ['DRAM', 200 / 3, '×200 ÷3', 1, 1], ['System', 50, '×50', 3, 2, 4], ['Video', 32, '×32', 5, 5], ['Audio', 32.768, '×32.768', 6, 6]];
    // [行, PLL, 分频, 显示频率, 名字, 说明, 第二级分频]
    const leaf = [[0, 0, 1, '1.8 GHz', 'CPU cores', 'four Cortex-A55'], [1, 1, 1, '1.6 GHz', 'LPDDR4', '3,200 MT/s, both edges'], [2, 2, 3, '400 MHz', 'On-chip bus', 'CPU, DRAM and DMA meet here'], [3, 2, 6, '200 MHz', 'eMMC', 'HS400 mode'], [4, 2, 12, '400 kHz', 'I2C', 'CO₂ and humidity sensors', 250], [5, 3, 15, '51.2 MHz', 'Display pixels', '1,344 × 635 × 60, blanking included'], [6, 4, 64, '12.288 MHz', 'Speaker amp, mic', '256 × 48 kHz']];
    if (plls.some(([n, k]) => n !== 'Audio' && Number.isInteger(r2(M * k / 12.288)))) throw new Error('clock-tree:音频其实能共用别的 PLL,标题不成立');
    const fmt = v => v >= 1000 ? `${Math.round(v).toLocaleString('en-US')} MHz` : `${+v.toFixed(3)} MHz`;
    const wave = (y, MHz, tone) => { // 示意波形:频率越高越密(按对数)
      const p = 4.5 + (3.3 - Math.log10(MHz)) * 4.6, n = Math.max(1, Math.round(94 / p)), q = 94 / n; let d = `M${wx},${y + 7}`;
      for (let i = 0; i < n; i++) d += ` V${r2(y - 7)} H${r2(wx + (i + 0.5) * q)} V${r2(y + 7)} H${r2(wx + (i + 1) * q)}`; f.path(d, { tone, w: 1.3, cap: 'butt' });
    };
    // 24 MHz 晶体:反相器、反馈电阻、两只负载电容
    const ox = 48, oy = 236;
    f.text(24, 128, '24 MHz', { size: 24, weight: 600 }); f.text(24, 149, 'crystal, ±20 ppm', { size: 13, fill: C.mut });
    f.path(`M${ox},${oy} V${oy + 56} M${ox + 104},${oy} V${oy + 56} M${ox},${oy} H${ox + 34} M${ox + 74},${oy} H${trunk}`, { tone: 'ink', w: 1.6 });
    f.path(`M${ox},${oy} V${oy - 40} M${ox + 104},${oy} V${oy - 40}`, { tone: 'ink', w: 1.6 }); S.res(f, ox, oy - 40, 'r', 104); f.text(ox + 52, oy - 54, '1 MΩ', { size: 12.5, fill: C.mut, anchor: 'middle' });
    S.amp(f, ox + 34, oy, 32, 34, { inv: true });
    S.xtal(f, ox, oy + 56, 'r', 104); S.cap(f, ox, oy + 56, 'd', 44); S.cap(f, ox + 104, oy + 56, 'd', 44); S.gnd(f, ox, oy + 100); S.gnd(f, ox + 104, oy + 100);
    [[ox, oy], [ox + 104, oy], [ox, oy + 56], [ox + 104, oy + 56]].forEach(p => S.dot(f, ...p));
    f.text(ox + 52, oy + 99, '2 × 12 pF', { size: 12.5, fill: C.mut, anchor: 'middle' });
    // 主干
    f.line(trunk, Y(0), trunk, Y(7), { tone: 'gray', w: 1.8 });
    f.path(`M${trunk},${oy} V${Y(6)} H${px}`, { tone: 'blue', w: 2.2 }); f.path(`M${ox + 74},${oy} H${trunk}`, { tone: 'blue', w: 2.2 }); S.dot(f, ox + 104, oy);
    plls.forEach(([n, k, t, r, a, b = a], i) => {
      const y = Y(r), foc = i === 4, tone = foc ? 'blue' : 'gray', out = M * k;
      if (!foc) { f.line(trunk, y, px, y, { tone, w: 1.4 }); S.dot(f, trunk, y, { tone: 'gray' }); }
      f.card(px, y - 19, pw, 38, { focus: foc }); f.text(px + 14, y + 5, n, { size: 13.5, weight: 600 }); f.text(px + pw - 12, y + 5, t, { size: 12.5, fill: C.mut, anchor: 'end' });
      f.text(fx, y - 7, fmt(out), { size: 12.5, weight: 500 });
      if (b > a) f.path(`M${px + pw},${y} H${dx - 22} M${dx - 22},${Y(a)} V${Y(b)}`, { tone, w: 1.4 }); else f.line(px + pw, y, dx, y, { tone, w: foc ? 2.2 : 1.4 });
    });
    leaf.forEach(([r, p, d, v, n, s, d2]) => {
      const y = Y(r), foc = r === 6, tone = foc ? 'blue' : 'gray', w = foc ? 2.2 : 1.4, out = M * plls[p][1] / d;
      if (p === 2) f.line(dx - 22, y, dx, y, { tone, w });
      const div = (x, k) => { f.path(`M${x},${y - 15} L${x + 46},${y - 9} V${y + 9} L${x},${y + 15} Z`, { fill: C.white, stroke: foc ? C.blue : C.ink, w: 1.5 }); f.text(x + 22, y + 4.5, '÷' + k, { size: 12.5, weight: 600, anchor: 'middle' }); };
      if (d === 1) f.line(dx, y, lx - tw(v, 17, 600) - 12, y, { tone, w });
      else { div(dx, d); let sx = dx + 46; if (d2) { f.line(sx, y, sx + 32, y, { tone, w }); div(sx + 32, d2); sx += 78; } f.line(sx, y, lx - tw(v, 17, 600) - 12, y, { tone, w }); }
      if (Math.abs(out / (d2 || 1) - { GHz: 1e3, MHz: 1, kHz: 1e-3 }[v.split(' ')[1]] * parseFloat(v)) > 1e-6) throw new Error('clock-tree 对不上:' + n);
      f.text(lx, y + 6, v, { size: 17, weight: 600, anchor: 'end', fill: foc ? C.blue : C.ink });
      f.text(tx, y - 1, n, { size: 13.5, weight: 600 }); f.text(tx, y + 16, s, { size: 12.5, fill: C.mut });
      wave(y, out / (d2 || 1), foc ? 'blue' : 'gray');
    });
    // 24 MHz 直通
    { const y = Y(7); f.line(trunk, y, lx - tw('24 MHz', 17, 600) - 12, y, { tone: 'gray', w: 1.4 }); f.text(fx, y - 7, 'straight from the crystal', { size: 12.5, fill: C.mut }); f.text(lx, y + 6, '24 MHz', { size: 17, weight: 600, anchor: 'end' }); f.text(tx, y - 1, 'UART, timers', { size: 13.5, weight: 600 }); f.text(tx, y + 16, '÷13 ÷16 gives 115,385 baud', { size: 12.5, fill: C.mut }); wave(y, 24, 'gray'); }
    f.line(24, Y(7) + 28, 1096, Y(7) + 28, { tone: 'line', w: 0.8 });
    // 32.768 kHz
    { const y = Y(8) + 8; f.text(24, y - 1, '32.768 kHz', { size: 17, weight: 600 }); f.text(24, y + 17, 'always on, about 1 µA', { size: 12.5, fill: C.mut });
      S.xtal(f, 170, y, 'r', 56); f.line(226, y, 690, y, { tone: 'gray', w: 1.4 }); const x = dx; f.path(`M${x},${y - 15} L${x + 78},${y - 9} V${y + 9} L${x},${y + 15} Z`, { fill: C.white, stroke: C.ink, w: 1.5 }); f.text(x + 38, y + 4.5, '÷32,768', { size: 12.5, weight: 600, anchor: 'middle' });
      f.text(lx, y + 6, '1 Hz', { size: 17, weight: 600, anchor: 'end' }); f.text(tx, y - 1, 'Real-time clock', { size: 13.5, weight: 600 }); f.text(tx, y + 16, 'and the Wi-Fi sleep timer, undivided', { size: 12.5, fill: C.mut }); wave(y, 1e-6, 'gray'); }
    f.foot('Wave pitch on the right is on a log scale. Turning a PLL off stops every row it feeds, so the bus, eMMC and I2C sleep and wake together.');
  },
},
{
  name: 'pcb-stackup', w: 1120, h: 612,
  aria: 'Cut-away of a six-layer 1.6 mm circuit board drawn to scale, each layer peeled back to show its copper, with the ground plane under the top layer in {accent} and two impedance cross-sections',
  tag: { en: 'PCB stack-up · to scale, peeled back', zh: '电路板叠层 · 按比例，一层层掀开' },
  cap: { en: 'The front face is drawn to scale, so you can see how thin the copper is and how close the first ground sits. The two insets zoom in on the top 0.15 mm. Trace widths are solved from the thickness, so change the prepreg and they change.', zh: '正面按真实比例画，铜有多薄、第一层地离得多近，一眼看得出。右边两个小图放大最上面 0.15 毫米。走线宽度是按厚度解出来的，换一种半固化片，线宽就得跟着变。' },
  draw(f) {
    const er = 4.1, T = 0.035, IN = 0.0175, M = 0.015, hp = 0.10;
    const stack = [['mask', M], ['L1', T], ['pp', hp], ['L2', IN], ['core', 0.55], ['L3', IN], ['pp', 0.13], ['L4', IN], ['core', 0.55], ['L5', IN], ['pp', hp], ['L6', T], ['mask', M]];
    const total = sum(stack.map(s => s[1])); if (Math.abs(total - 1.6) > 1e-9) throw new Error('叠层加起来不是 1.6:' + total);
    // 微带线阻抗:Hammerstad–Jensen,按线厚折算有效宽度;差分用奇模的经验式
    const Z0 = (w, h) => { const dw = T / Math.PI * (1 + Math.log(2 * h / T)), we = w + dw, u = we / h, e = (er + 1) / 2 + (er - 1) / 2 / Math.sqrt(1 + 12 / u), F = 6 + (2 * Math.PI - 6) * Math.exp(-((30.666 / u) ** 0.7528)); return 60 / Math.sqrt(e) * Math.log(F / u + Math.sqrt(1 + 4 / u / u)); };
    const Zd = (w, s, h) => 2 * Z0(w, h) * (1 - 0.48 * Math.exp(-0.96 * s / h)), solve = (fn, z) => { let a = 0.03, b = 0.6; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (fn(m) > z) a = m; else b = m; } return (a + b) / 2; };
    const s2 = 0.15, w50 = r2(solve(w => Z0(w, hp), 50)), w90 = r2(solve(w => Zd(w, s2, hp), 90));
    f.title('Unbroken ground 0.10 mm down is what makes 50 Ω possible', 'six layers, 1.60 mm finished; front face to scale at 200:1, traces on the top faces are not');
    const k = 200, X0 = 262, Y0 = 170, dx = 82, dy = -56, w0 = 236, st = 36;
    // 每一组:一层铜加它下面的介质;越往下伸得越长
    const groups = [[0, 3], [3, 5], [5, 7], [7, 9], [9, 11], [11, 13]]; const yOf = i => Y0 + sum(stack.slice(0, i).map(s => s[1])) * k;
    const top = (g, y) => { const a = X0, b = X0 + w0 + g * st; return `M${a},${y} L${a + dx},${y + dy} H${b + dx} L${b},${y} Z`; };
    for (let g = 5; g >= 0; g--) {
      const [i0, i1] = groups[g], y = yOf(i0), yb = yOf(i1), b = X0 + w0 + g * st, foc = g === 1;
      f.path(top(g, y), { fill: foc ? C.blue : g === 0 ? C.pcb : g === 4 ? C.copper : C.sageT, stroke: g === 1 ? C.blue : C.rail, w: 0.8 });
      // 露出来那一条上的铜皮图案(沿深度方向的平行四边形)
      const a = b - st, S4 = (u0, u1, v0, v1) => `M${a + u0 + dx * v0},${y + dy * v0} L${a + u1 + dx * v0},${y + dy * v0} L${a + u1 + dx * v1},${y + dy * v1} L${a + u0 + dx * v1},${y + dy * v1} Z`;
      if (g === 1) { [[10, 0.25], [25, 0.5], [12, 0.75]].forEach(([u, v]) => f.raw(`<ellipse cx="${r2(a + u + dx * v)}" cy="${r2(y + dy * v)}" rx="4" ry="2.4" fill="${C.white}"/>`)); }
      if (g === 2) [6, 15, 26].forEach(u => f.path(S4(u, u + 3, 0, 1), { fill: C.copper }));
      if (g === 3) { f.path(S4(3, 17, 0.05, 0.95), { fill: C.copper }); f.path(S4(21, 33, 0.05, 0.45), { fill: C.copper }); f.path(S4(21, 33, 0.55, 0.95), { fill: C.copper }); }
      if (g === 4) { f.raw(`<ellipse cx="${r2(a + 17 + dx * 0.4)}" cy="${r2(y + dy * 0.4)}" rx="4" ry="2.4" fill="${C.white}"/>`); }
      if (g === 5) [9, 22].forEach(u => f.path(S4(u, u + 3, 0, 1), { fill: C.copper }));
      if (g === 0) { const P = (u, v) => `${r2(X0 + u + dx * v)},${r2(y + dy * v)}`; const strip = (u0, u1, v0 = 0, v1 = 1) => f.path(`M${P(u0, v0)} L${P(u1, v0)} L${P(u1, v1)} L${P(u0, v1)} Z`, { fill: C.gold }); strip(36, 47); strip(104, 113); strip(121, 130); f.path(`M${P(176, 0.25)} L${P(216, 0.25)} L${P(216, 0.75)} L${P(176, 0.75)} Z`, { fill: C.ink }); f.path(`M${P(166, 0.35)} L${P(170, 0.35)} L${P(170, 0.42)} L${P(166, 0.42)} Z`, { fill: C.ink }); }
      // 侧面和正面
      let yy = y; for (let i = i0; i < i1; i++) { const [t, h] = stack[i], hh = h * k, cu = t[0] === 'L'; const fill = t === 'L2' ? C.blue : cu ? C.copper : t === 'mask' ? C.pcb : t === 'pp' ? C.sandT : C.sageT; f.path(`M${b},${r2(yy)} L${b + dx},${r2(yy + dy)} V${r2(yy + dy + hh)} L${b},${r2(yy + hh)} Z`, { fill: cu ? fill : t === 'core' ? f.shade('sageT', -.08) : t === 'mask' ? C.pcb : f.shade('sandT', -.08), stroke: C.rail, w: 0.5 }); f.rect(X0, yy, b - X0, hh, { fill, stroke: cu || t === 'mask' ? undefined : C.rail, sw: 0.7 }); yy += hh; }
    }
    const mid = i => (yOf(i) + yOf(i + 1)) / 2;
    [[2, 'prepreg'], [6, 'prepreg'], [10, 'prepreg'], [4, 'core'], [8, 'core']].forEach(([i, n]) => f.text(X0 + w0 / 2, mid(i) + 4.6, `${n}  ${stack[i][1].toFixed(2)} mm`, { size: 12.5, anchor: 'middle' }));
    // 左边:每层铜干什么
    [[1, 'L1', 'parts, fast signals', '35 µm'], [3, 'L2', 'ground, unbroken', '17.5 µm'], [5, 'L3', 'slow signals', '17.5 µm'], [7, 'L4', 'power, in islands', '17.5 µm'], [9, 'L5', 'ground', '17.5 µm'], [11, 'L6', 'signals, test pads', '35 µm']].forEach(([i, l, r, t]) => { const y = mid(i) + (i === 1 ? -3 : i === 3 ? 3 : i === 9 ? -3 : i === 11 ? 3 : 0) + 4.6, b = l === 'L2'; f.text(24, y, l, { size: 14, weight: 600, fill: b ? C.blue : C.ink }); f.text(50, y, r, { size: 13, weight: b ? 600 : 400 }); f.text(X0 - 12, y, t, { size: 12.5, fill: C.mut, anchor: 'end' }); });
    f.text(X0, yOf(13) + 26, `13 layers with the solder mask, ${total.toFixed(2)} mm in total`, { size: 13, weight: 600 });
    // ── 右边两个放大剖面
    const kk = 520, IX = 774, IW = 322;
    const inset = (y, z, title, draw) => { const x = IX, gy = y + 146; f.rect(x, y, IW, 186, { r: 18, fill: C.zone }); f.text(x + 20, y + 40, z, { size: 26, weight: 600 }); f.text(x + IW - 20, y + 39, title, { size: 13, fill: C.mut, anchor: 'end' });
      f.rect(x + 20, gy - hp * kk, IW - 40, hp * kk, { fill: C.sageT }); f.rect(x + 20, gy, IW - 40, 9, { fill: C.blue }); f.text(x + 20, gy + 27, 'L2 ground', { size: 12.5, weight: 600 }); draw(x, gy - hp * kk); };
    const tr = (a, t, w, unit = '') => { f.rect(a, t - T * kk, w * kk, T * kk, { r: 1, fill: C.copper }); f.dim(a, t - T * kk, a + w * kk, t - T * kk, w.toFixed(2) + unit, { off: -18 }); };
    inset(88, '50 Ω', 'one trace: the antenna feed', (x, t) => { tr(x + 136, t, w50, ' mm'); f.dim(x + 62, t, x + 62, t + hp * kk, '0.10 mm', { off: 0.01 }); });
    inset(292, '90 Ω', 'a pair: USB 2.0 data', (x, t) => { const a = x + (IW - (2 * w90 + s2) * kk) / 2; tr(a, t, w90); tr(a + (w90 + s2) * kk, t, w90); f.dim(a + w90 * kk, t - T * kk, a + (w90 + s2) * kk, t - T * kk, s2.toFixed(2), { off: -18 }); });
    f.foot([`First-order formulas for εr ${er}: ${Z0(w50, hp).toFixed(1)} Ω and ${Zd(w90, s2, hp).toFixed(1)} Ω at the widths shown. The board maker will nudge the widths; give them the ohms, not only the millimetres.`, 'A slot in the {accent} layer under either trace forces the return current around it, and both numbers stop being true.'], { y: 558 });
  },
},
{
  name: 'board-floorplan', w: 1120, h: 612,
  aria: 'Top view of a 96 by 62 mm main board to scale with every large part placed; the supply return current is drawn in {accent} from the processor back to the USB connector, away from the sensor connector',
  tag: { en: 'Board floorplan · where the current goes home', zh: '主板布局 · 电流从哪里流回去' },
  cap: { en: 'Drawn at 7.4 pixels per millimetre from real package sizes. The ink line is the supply going out, the dashed {accent} lines are the same current coming back through the ground layer. The parts were placed so those lines never pass under the sensor connector or the antenna.', zh: '按封装实际尺寸画，1 毫米等于 7.4 像素。黑线是供电出去的路，{强调}色虚线是同一股电流从地层流回来的路。器件这样摆，就是为了让{强调}线不从传感器插座和天线底下过。' },
  draw(f) {
    const k = 7.4, OX = 30, OY = 92, x = v => OX + v * k, y = v => OY + v * k, BW = 96, BH = 62;
    f.title('Supply current goes home on the left, so the sensor ground stays quiet', 'main board, top side, 96 × 62 mm, to scale; example layout of the desk air monitor');
    f.rect(x(0), y(0), BW * k, BH * k, { r: 3 * k, fill: f.mix('pcb', '#ffffff', .72), stroke: C.pcb, sw: 1.6 });
    const part = (px, py, w, h, o = {}) => f.rect(x(px), y(py), w * k, h * k, { r: o.r ?? 4, fill: o.fill || C.white, stroke: o.stroke || C.ink, sw: o.sw || 1.3 });
    const label = (cx, cy, t, s, o = {}) => { f.text(x(cx), y(cy) + (s ? -1 : 5), t, { size: o.size || 14, weight: 600, anchor: 'middle', fill: o.fill || C.ink }); if (s) f.text(x(cx), y(cy) + 15, s, { size: 12.5, anchor: 'middle', fill: o.sub || C.mut }); };
    // 天线净空
    f.rect(x(84.5), y(8.5), 11.5 * k - 1, 20 * k, { fill: f.hatch({ tone: 'gray', gap: 8 }), stroke: C.rail, sw: 1 });
    // 安装孔
    [[4, 4], [92, 4], [4, 58], [92, 58]].forEach(([a, b]) => { f.circle(x(a), y(b), 3.4 * k, { fill: f.hatch({ tone: 'gray', gap: 8 }) }); f.circle(x(a), y(b), 2.6 * k, { fill: C.line }); f.circle(x(a), y(b), 1.35 * k, { fill: C.white, stroke: C.rail }); });
    // 回流:地层里散开的三条线,和去路反向
    const ret = [[[48.5, 41.2], [46, 50], [30, 52.5], [14, 51], [7.2, 47]], [[44, 41.2], [38, 47.5], [26, 49], [14, 48], [7.2, 45.4]], [[53, 41.2], [51, 54], [32, 56], [14, 54.6], [6.4, 49.2]]];
    // 小料:去耦、电感、阻容
    const caps = []; for (let i = 0; i < 7; i++) { caps.push([41.5 + i * 2.2, 21], [41.5 + i * 2.2, 39.6]); } for (let i = 0; i < 5; i++) caps.push([72, 24.5 + i * 2.6]); [[28, 34], [30.5, 34], [33, 34], [18.6, 35.4], [21, 35.4], [58, 21], [60.2, 21], [62.4, 21], [64.6, 21], [77.6, 12.5], [77.6, 15], [77.6, 17.5], [78, 53.6], [81, 53.6], [84, 53.6], [59.5, 45], [59.5, 47.6], [59.5, 50.2]].forEach(p => caps.push(p));
    caps.forEach(([a, b]) => f.rect(x(a), y(b), 1.4 * k, 0.8 * k, { r: 1.5, fill: C.copper }));
    // 接插件
    f.path(`M${x(-1)},${y(40)} H${x(6.3)} V${y(49)} H${x(-1)} a10,10 0 0 1 -10,-10 V${y(40) + 10} a10,10 0 0 1 10,-10 Z`, { fill: C.white, tone: 'ink', w: 1.6 }); f.rect(x(-0.9), y(42), 2.6 * k, 5 * k, { r: 6, fill: C.ink }); f.text(x(0.6), y(38.6), 'USB-C', { size: 14, weight: 600 });
    part(27, 1.2, 28, 5); for (let i = 0; i < 30; i++) f.line(x(28.4 + i * 0.87), y(6.2), x(28.4 + i * 0.87), y(7), { tone: 'mut', w: 1.6 }); label(41, 3.7, 'Display, 30 pins');
    part(15, 57, 13, 4.4); label(21.5, 59.2, 'Battery', null, { size: 13 }); part(73, 57, 15, 4.4, { sw: 1.6 }); label(80.5, 59.2, 'Sensors', null, { size: 13 }); part(56, 57, 9.5, 4.4); label(60.75, 59.2, 'Speaker', null, { size: 13 });
    // 大件
    part(12, 36.8, 5, 5, { fill: C.ink }); part(19.6, 36.8, 5, 5, { fill: C.line, r: 6 }); part(28, 36.8, 6, 6, { fill: C.ink });
    [[27.4, 30], [31.6, 30], [35.6, 34.4], [35.6, 37.8]].forEach(([a, b]) => part(a, b, 3, 2.6, { fill: C.line, r: 5, sw: 1.1 }));
    part(41, 23.4, 14, 14, { fill: C.ink, r: 5 }); label(48, 30.4, 'SoC', '14 × 14 mm', { size: 18, fill: C.white, sub: C.darktext }); f.circle(x(42.2), y(24.6), 3, { fill: C.darkmut });
    part(59, 23.4, 10, 14.5, { fill: C.ink, r: 5 }); label(64, 30.6, '2 GB', 'LPDDR4', { size: 15, fill: C.white, sub: C.darktext });
    part(62, 43, 11.5, 11, { r: 5, fill: C.white }); label(67.75, 48.5, '16 GB', 'eMMC');
    part(36.4, 24, 3.2, 2.5, { fill: C.white, r: 3, sw: 1.1 });
    part(80, 11, 14.8, 15, { r: 4, fill: C.white }); f.rect(x(89.4), y(11.3), 5.1 * k, 14.4 * k, { fill: f.hatch({ tone: 'gray', gap: 8 }) }); f.path(`M${x(90.6)},${y(12.2)} H${x(93.6)} V${y(14.2)} H${x(90.6)} V${y(16.2)} H${x(93.6)} V${y(18.2)} H${x(90.6)} V${y(20.2)} H${x(93.6)} V${y(22.2)} H${x(90.6)} V${y(24.4)}`, { tone: 'ink', w: 2.4, cap: 'butt' }); part(81, 12, 8, 13, { fill: C.line, r: 3, sw: 1 }); label(85, 18.3, 'Wi-Fi', 'and BT', { sub: C.ink });
    // 去路(墨)和回路(蓝)
    f.arrow([[x(6.3), y(43)], [x(9), y(43)], [x(9), y(39.3)], [x(12), y(39.3)]], { tone: 'ink', w: 2.6, r: 6 }); f.line(x(17), y(39.3), x(19.6), y(39.3), { tone: 'ink', w: 2.6 }); f.line(x(24.6), y(39.3), x(28), y(39.3), { tone: 'ink', w: 2.6 }); f.arrow([[x(38.6), y(35.7)], [x(41), y(35.7)]], { tone: 'ink', w: 2.6 });
    ret.forEach(p => { const P = p.map(([a, b]) => [x(a), y(b)]); let d = `M${r1(P[0][0])},${r1(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])},${r1(p2[1])}`; } f.raw(`<path d="${d}" fill="none" stroke="${C.blue}" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="butt" marker-end="url(#${f.marker('blue')})"/>`); });
    f.text(x(14.5), y(44), 'charger', { size: 12.5, anchor: 'middle' }); f.text(x(31), y(45), 'PMIC', { size: 12.5, anchor: 'middle' });
    f.dim(x(0), y(BH), x(BW), y(BH), '96 mm', { off: 28 }); f.dim(x(BW), y(0), x(BW), y(BH), '62', { off: 24 });
    // 右栏
    const N = [['blue', 'Return current', 'Up to 3 A comes back through the ground layer. It spreads out, but stays close to the line that brought it: USB, charger, PMIC, SoC, and home.'], ['ink', 'Sensor corner', 'CO₂ and dust sit at the far end of the return path. No supply current runs under their connector, so their zero volts is the same as the ADC’s.'], ['ink', 'Antenna', 'The hatched area has no copper on any of the six layers. It is as far from USB and the switching supplies as this board allows.'], ['ink', 'Memory', 'LPDDR4 sits 4 mm from the SoC with nothing in between, and all its lines stay on one side of it.']];
    let ny = 104; N.forEach(([t, h, s], i) => { f.badge(820, ny, i + 1, { tone: t }); f.text(842, ny + 5, h, { size: 15, weight: 600 }); const e = f.para(842, ny + 27, 252, s, { size: 13, fill: C.mut, lh: 18 }); ny = e + 38; });
    f.badge(x(23.5), y(53.6), 1, { tone: 'blue' }); f.badge(x(70.4), y(59.2), 2, { tone: 'ink' }); f.badge(x(87.6), y(31.2), 3, { tone: 'ink' }); f.badge(x(57), y(26), 4, { tone: 'ink' });
  },
},
{
  name: 'kvm-switch', w: 1120, h: 640,
  aria: 'KVM switch between two computers and one display, keyboard and mouse; the active computer has {accent} video and USB paths, the idle one is kept awake by stored EDID and a held hot-plug line',
  tag: { en: 'KVM switch · who has the desk', zh: 'KVM 切换器 · 现在归哪台电脑用' },
  cap: { en: 'Two switches turn together: one for the picture, one for the keyboard and mouse. The idle computer is not simply cut off. The box keeps answering as if a display and a keyboard were still there, which is why its windows are where you left them when you switch back.', zh: '两个开关一起拨：一个管画面，一个管键盘鼠标。没在用的那台不是直接断开，盒子一直替显示器和键盘应答，电脑以为它们还插着，所以切回去时窗口还在原来的位置。' },
  draw(f) {
    f.title('The idle computer still believes the display is plugged in', 'one display, one keyboard and mouse, two computers; the moving dots show which way the data goes');
    // 电脑
    const laptop = (x, y, name, sub, on) => { f.rect(x + 14, y, 172, 112, { r: 10, fill: C.white, stroke: C.ink, sw: 2 }); f.rect(x + 22, y + 8, 156, 96, { r: 4, fill: on ? C.ink : C.zone2 }); f.path(`M${x},${y + 120} H${x + 200} L${x + 190},${y + 129} H${x + 10} Z`, { fill: C.line }); f.rect(x, y + 113, 200, 8, { r: 3, fill: C.white, stroke: C.ink, sw: 2 });
      f.text(x + 100, y + 54, name, { size: 20, weight: 600, fill: on ? C.white : C.ink, anchor: 'middle' }); f.text(x + 100, y + 76, sub, { size: 13, fill: on ? C.darktext : C.ink, anchor: 'middle' }); };
    laptop(24, 112, 'Computer A', 'in use', true); laptop(24, 372, 'Computer B', 'waiting, awake', false);
    // 盒子
    f.card(330, 96, 440, 440, { r: 24 }); f.text(550, 128, 'KVM switch', { size: 16, weight: 600, anchor: 'middle' });
    const mux = (x, y, h, up) => { f.path(`M${x},${y} L${x + 44},${y + 20} V${y + h - 20} L${x},${y + h} Z`, { fill: C.white, tone: 'ink', w: 1.8 }); };
    const mx = 600, vy = 150, uy = 366;
    // 端口:左四右三
    const port = (x, y, kind) => { if (kind === 'dp') f.path(`M${x - 9},${y - 14} H${x + 9} V${y + 14} H${x - 3} L${x - 9},${y + 8} Z`, { fill: C.white, tone: 'ink', w: 1.8 }); else f.rect(x - 8, y - 14, 16, 28, { r: 8, fill: C.white, stroke: C.ink, sw: 1.8 }); if (kind === 'dp') f.line(x, y - 8, x, y + 8, { tone: 'ink', w: 2.4 }); else f.line(x, y - 7, x, y + 7, { tone: 'ink', w: 3, cap: 'round' }); };
    const Av = 176, Au = 212, Bv = 436, Bu = 472, vIn = [vy + 26, vy + 94], uIn = [uy + 26, uy + 94], vOut = vy + 60, uOut = uy + 60;
    // B 的线(灰),终点是两块仿真
    f.arrow([[224, Bv], [330, Bv]], { tone: 'sand', w: 2, head: false }); f.arrow([[224, Bu], [330, Bu]], { tone: 'sand', w: 2, head: false });
    f.arrow([[339, Bv], [404, Bv], [404, 306], [428, 306]], { tone: 'sand', w: 2, head: false }); f.arrow([[339, Bu], [428, Bu]], { tone: 'sand', w: 2, head: false });
    // B 到开关那一段:没接通
    f.arrow([[560, 306], [578, 306], [578, vIn[1]], [mx, vIn[1]]], { tone: 'sand', w: 2, head: false }); f.arrow([[560, Bu], [580, Bu], [580, uIn[1]], [mx, uIn[1]]], { tone: 'sand', w: 2, head: false });
    // A 的线(蓝,走动):画面从左往右,键鼠从右往左
    f.flow([[224, Av], [321, Av]], { w: 2.4, head: false }); f.flow([[321, Au], [224, Au]], { w: 2.4, head: false, tone: 'teal' });
    f.line(404, uIn[0] - 8, 404, uIn[0] + 8, { tone: 'white', w: 5 });
    f.flow([[339, Av], [440, Av], [440, vIn[0]], [mx, vIn[0]]], { w: 2.4, head: false, r: 3 }); f.flow([[mx, uIn[0]], [378, uIn[0]], [378, Au], [339, Au]], { w: 2.4, head: false, tone: 'teal' });
    mux(mx, vy, 120); mux(mx, uy, 120);
    f.path(`M${mx + 3},${vIn[0]} L${mx + 41},${vOut}`, { tone: 'blue', w: 3 }); f.path(`M${mx + 3},${uIn[0]} L${mx + 41},${uOut}`, { tone: 'blue', w: 3 }); f.circle(mx + 4, vIn[1], 3, { fill: C.white, stroke: C.rail }); f.circle(mx + 4, uIn[1], 3, { fill: C.white, stroke: C.rail });
    f.flow([[mx + 44, vOut], [761, vOut]], { w: 2.4, head: false }); f.flow([[mx + 73, uOut], [mx + 44, uOut]], { w: 2.4, head: false, tone: 'teal' });
    f.text(mx + 22, vy - 8, 'video', { size: 12.5, fill: C.mut, anchor: 'middle' }); f.text(mx + 22, uy - 8, 'USB', { size: 12.5, fill: C.mut, anchor: 'middle' });
    // 按钮带动两个开关
    f.path(`M${mx + 22},${vy + 111} V${uy - 24}`, { tone: 'ink', w: 1.6 }); f.circle(mx + 22, 312, 17, { fill: C.ink }); f.text(mx + 22, 316.5, 'A', { size: 14, weight: 600, fill: C.white, anchor: 'middle' }); f.text(mx + 48, 309, 'one button', { size: 13, weight: 600 }); f.text(mx + 48, 326, 'turns both', { size: 12.5, fill: C.mut });
    // hub
    f.rect(mx + 74, uOut - 30, 66, 60, { r: 8, fill: C.white, stroke: C.ink, sw: 1.8 }); f.text(mx + 107, uOut + 5, 'hub', { size: 13.5, weight: 600, anchor: 'middle' });
    f.flow([[761, 402], [mx + 140, 402]], { w: 2.4, head: false, tone: 'teal' }); f.flow([[761, 450], [mx + 140, 450]], { w: 2.4, head: false, tone: 'teal' });
    // 仿真块
    const emu = (y, a, b) => { f.rect(428, y, 132, 62, { r: 10, fill: C.zone2, box: 1 }); f.text(494, y + 26, a, { size: 13.5, weight: 600, anchor: 'middle' }); f.text(494, y + 45, b, { size: 12.5, anchor: 'middle' }); };
    emu(275, 'Stand-in display', 'EDID copy, HPD high'); emu(441, 'Stand-in keyboard', 'keeps answering');
    [[330, Av, 'dp'], [330, Au, 'usb'], [330, Bv, 'dp'], [330, Bu, 'usb'], [770, vOut, 'dp'], [770, 402, 'usb'], [770, 450, 'usb']].forEach(p => port(...p));
    // 线上的规格
    f.text(277, Av - 12, 'DisplayPort', { size: 12.5, anchor: 'middle' }); f.text(277, Au + 22, 'USB', { size: 12.5, anchor: 'middle' }); f.text(277, Bv - 12, 'DisplayPort', { size: 12.5, fill: C.mut, anchor: 'middle' }); f.text(277, Bu + 22, 'USB', { size: 12.5, fill: C.mut, anchor: 'middle' });
    // 显示器、键盘、鼠标
    f.flow([[779, vOut], [846, vOut]], { w: 2.4, head: false }); f.rect(848, 116, 248, 156, { r: 12, fill: C.white, stroke: C.ink, sw: 2 }); f.rect(856, 124, 232, 140, { r: 5, fill: C.ink }); f.path('M948,272 L942,304 H1002 L996,272 Z', { fill: C.line }); f.line(920, 304, 1024, 304, { tone: 'ink', w: 3, cap: 'round' });
    f.text(972, 186, 'A’s desktop', { size: 20, weight: 600, fill: C.white, anchor: 'middle' }); f.text(972, 210, '3,840 × 2,160 at 120 Hz', { size: 13, fill: C.darktext, anchor: 'middle' });
    f.flow([[846, 402], [779, 402]], { w: 2.4, head: false, tone: 'teal' }); f.rect(848, 366, 184, 70, { r: 9, fill: C.white, stroke: C.ink, sw: 2 }); for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) f.rect(857 + c * 16.8, 375 + r * 14, 13, 10, { r: 2, fill: C.line }); f.rect(890, 418, 98, 10, { r: 2, fill: C.line });
    f.flow([[1070, 478], [1070, 492], [806, 492], [806, 450], [779, 450]], { w: 2.4, head: false, tone: 'teal' }); f.rect(1050, 404, 40, 72, { r: 20, fill: C.white, stroke: C.ink, sw: 2 }); f.line(1070, 414, 1070, 428, { tone: 'ink', w: 3, cap: 'round' });
    f.foot(['EDID is the note a display keeps about its own sizes and rates; HPD is the wire that says “something is plugged in”. A plain switch drops both, so the idle computer', 'moves every window and may fall asleep. 4K at 120 Hz fills 25.8 of the 25.9 Gb/s a DisplayPort 1.4 link carries, so the video switch must pass the full rate.'], { y: 580 });
  },
},
{
  name: 'lane-budget', w: 1120, h: 620,
  aria: 'Twenty PCIe lanes leave a processor as twenty lines: eight to a GPU slot, four to an SSD, four to USB4 and four {accent} ones to a switch chip that has ten lanes hanging behind it',
  tag: { en: 'PCIe lane budget · one line is one lane', zh: 'PCIe 通道分配 · 一根线就是一条通道' },
  cap: { en: 'Count the lines. Sixteen of the twenty lanes go straight to a device and can never be crowded. The last four are {accent}: everything behind the switch chip goes through them, and there are ten lanes waiting on the other side.', zh: '数线就行。二十条里有十六条直通设备，谁也挤不着谁。剩下四条是{强调}色的：交换芯片后面的东西都得从这四条过，而那一头排着十条。' },
  draw(f) {
    const G = 16 * 128 / 130 / 8, gb = n => (n * G).toFixed(1); // 每条 PCIe 4.0 通道,GB/s,单方向
    const direct = [['GPU slot', 8, 144, 'gpu'], ['SSD 1', 4, 226, 'ssd'], ['USB4 ports', 4, 292, 'usb']], behind = [['SSD 2', 4, 382, 'ssd'], ['SSD 3', 4, 446, 'ssd'], ['10 Gb Ethernet', 1, 502, 'net'], ['Wi-Fi', 1, 546, 'wifi']];
    const nb = sum(behind.map(b => b[1])), up = 4, used = sum(direct.map(d => d[1])) + up; if (used !== 20) throw new Error('lane-budget 不是 20 条');
    f.title(`${nb} lanes wait behind ${up}: SSD 2, SSD 3 and the network share ${gb(up)} GB/s`, 'a small workstation with 20 lanes of PCIe 4.0; each line is one lane, 1.97 GB/s in each direction');
    const p = 8.6, lanes = (n, cy) => Array.from({ length: n }, (_, i) => cy + (i - (n - 1) / 2) * p);
    // CPU
    f.rect(24, 100, 158, 470, { r: 18, fill: C.ink }); f.text(48, 148, 'CPU', { size: 26, weight: 600, fill: C.white }); f.text(48, 172, '20 lanes', { size: 14, fill: C.darktext });
    const cpu = [], sizes = [8, 4, 4, 4], cyc = [168, 234, 286, 462]; sizes.forEach((n, i) => cpu.push(lanes(n, cyc[i])));
    sizes.forEach((n, i) => f.text(166, cyc[i] + 6, String(n), { size: 17, weight: 600, fill: C.white, anchor: 'end' }));
    const x0 = 182, xd = 770, wire = (xa, ya, xb, yb, o) => { const m = (xa + xb) / 2; f.path(`M${xa},${r1(ya)} C${m},${r1(ya)} ${m},${r1(yb)} ${xb},${r1(yb)}`, { w: 2.6, cap: 'butt', ...o }); };
    direct.forEach(([, n, cy], i) => lanes(n, cy).forEach((y, k) => wire(x0, cpu[i][k], xd, y, { stroke: C.rail })));
    // 上行四条(蓝)
    const sx = 420, sw = 128, sy = 372, sh = 182, uy = cpu[3]; f.rect(sx, sy, sw, sh, { r: 14, fill: C.white, stroke: C.ink, sw: 1.8 });
    uy.forEach(y => f.path(`M${x0},${r1(y)} H${sx}`, { tone: 'blue', w: 4, cap: 'butt' }));
    const out = []; let oy = sy + 24; behind.forEach(([, n]) => { const a = Array.from({ length: n }, (_, i) => oy + i * p); out.push(a); oy = a[n - 1] + 26; });
    behind.forEach(([, n, cy], i) => lanes(n, cy).forEach((y, k) => wire(sx + sw, out[i][k], xd, y, { tone: ['sand', 'sand', 'teal', 'plum'][i] || 'ink' })));
    f.text(sx + sw / 2, sy + sh / 2 - 3, 'PCIe switch', { size: 16, weight: 600, anchor: 'middle' }); f.text(sx + sw / 2, sy + sh / 2 + 17, '4 in, 10 out', { size: 13, fill: C.mut, anchor: 'middle' });
    [uy, ...out].forEach((g, k) => g.forEach(y => f.rect(k ? sx + sw - 5 : sx - 1, y - 2.5, 6, 5, { fill: k ? C.ink : C.blue })));
    // 上行的数
    f.text((x0 + sx) / 2, uy[0] - 38, `${gb(up)} GB/s`, { size: 28, weight: 600, fill: C.blue, anchor: 'middle' }); f.text((x0 + sx) / 2, uy[0] - 16, 'all four, one direction', { size: 13, anchor: 'middle' });
    f.text((x0 + sx) / 2, uy[3] + 28, `${gb(nb)} GB/s can be asked for`, { size: 13, anchor: 'middle' }); f.text((x0 + sx) / 2, uy[3] + 50, `${nb / up} to 1`, { size: 17, weight: 600, anchor: 'middle' });
    // 设备外形
    const shape = { // 左边一列触点,接住每一条线
      gpu: cy => { f.rect(xd, cy - 38, 22, 76, { r: 3, fill: C.white, stroke: C.ink, sw: 1.6 }); f.line(xd + 11, cy - 31, xd + 11, cy + 31, { tone: 'ink', w: 3 }); f.rect(xd + 30, cy - 34, 84, 62, { r: 6, fill: C.white, stroke: C.ink, sw: 1.6 }); f.circle(xd + 56, cy - 3, 17, { fill: C.zone, stroke: C.ink, sw: 1.3 }); f.circle(xd + 94, cy - 3, 13, { fill: C.zone, stroke: C.ink, sw: 1.3 }); [0, 1, 2, 3, 4].forEach(a => { const t = a * 1.2566; f.path(`M${r1(xd + 56 + 4 * Math.cos(t))},${r1(cy - 3 + 4 * Math.sin(t))} Q${r1(xd + 56 + 12 * Math.cos(t + 0.2))},${r1(cy - 3 + 12 * Math.sin(t + 0.2))} ${r1(xd + 56 + 15 * Math.cos(t + 0.7))},${r1(cy - 3 + 15 * Math.sin(t + 0.7))}`, { tone: 'mut', w: 1.2 }); }); },
      ssd: cy => { f.rect(xd, cy - 20, 12, 40, { r: 2, fill: C.white, stroke: C.ink, sw: 1.6 }); f.path(`M${xd + 12},${cy - 16} H${xd + 114} V${cy - 5} a5,5 0 0 0 0,10 V${cy + 16} H${xd + 12} Z`, { fill: C.white, tone: 'ink', w: 1.6 }); f.rect(xd + 22, cy - 10, 18, 20, { r: 2, fill: C.ink }); f.rect(xd + 47, cy - 10, 26, 20, { r: 2, fill: C.line }); f.rect(xd + 78, cy - 10, 26, 20, { r: 2, fill: C.line }); },
      usb: cy => { f.rect(xd, cy - 20, 26, 40, { r: 4, fill: C.white, stroke: C.ink, sw: 1.6 }); [0, 1].forEach(i => { f.rect(xd + 34 + i * 42, cy - 9, 36, 18, { r: 9, fill: C.white, stroke: C.ink, sw: 1.6 }); f.line(xd + 43 + i * 42, cy, xd + 61 + i * 42, cy, { tone: 'ink', w: 4, cap: 'round' }); }); },
      net: cy => { f.rect(xd, cy - 15, 38, 30, { r: 4, fill: C.white, stroke: C.ink, sw: 1.6 }); f.path(`M${xd + 9},${cy + 9} V${cy - 4} h5 v-5 h10 v5 h5 v13 Z`, { fill: C.ink }); },
      wifi: cy => { f.rect(xd, cy - 15, 38, 30, { r: 4, fill: C.white, stroke: C.ink, sw: 1.6 }); f.icon('wifi', xd + 9, cy - 11, { size: 20, tone: 'ink' }); },
    };
    const need = { 'GPU slot': `8 lanes, ${gb(8)} GB/s`, 'SSD 1': `4 lanes, ${gb(4)} GB/s, all its own`, 'USB4 ports': '4 lanes for two 40 Gb/s ports', 'SSD 2': '4 lanes, full speed if SSD 3 is idle', 'SSD 3': '4 lanes, and the same 7.9 GB/s', '10 Gb Ethernet': '1 lane, needs 1.25 GB/s', 'Wi-Fi': '1 lane, needs 0.3 GB/s' };
    [...direct, ...behind].forEach(([n, , cy, k]) => { shape[k](cy); f.text(900, cy - 2, n, { size: 15, weight: 600 }); f.text(900, cy + 17, need[n], { size: 12.5, fill: C.mut }); });
    f.line(620, 330, 1096, 330, { tone: 'line' });
    f.foot('Put the busy SSD on the CPU, and the backup SSD and the network behind the switch: nobody copies a backup at full speed while they work.', { y: 602 });
  },
},
{
  name: 'power-sankey', w: 1120, h: 640,
  aria: 'Sankey diagram drawn to scale: 15 watts from the adapter split into 7.2 watts stored in the cell, drawn {accent}, and 7.8 watts that end as heat inside the case',
  tag: { en: 'Power Sankey · where 15 W goes', zh: '功率桑基图 · 15 W 去了哪里' },
  cap: { en: 'Ribbon width is watts, one scale for the whole picture, and every split adds up. Losses bend down and out. Whatever does not end in the cell ends as heat, which is the number the thermal design starts from.', zh: '带子多宽就是多少瓦，整张图一个比例，每个分叉都加得回来。损耗往下弯出去。没进电池的最后都变成热，散热设计就从这个数开始算。' },
  draw(f) {
    // 和电源树同一组数;这里取 0.1 W,分叉必须精确相加
    const IN = 15, loss = r1(IN * (1 - CHG)), sys = r1(POWER.sys), cell = r1(IN - loss - sys), cellHeat = 0.4, stored = r1(cell - cellHeat), conv = r1(POWER.sys - POWER.out);
    const uses = [['Compute, memory', 1.9, 'SoC, LPDDR4, eMMC'], ['Display', 1.5, 'backlight and panel'], ['Air sensing', 1.0, 'laser, fan, CO₂'], ['Wi-Fi and BT', 0.8, 'radio busy'], ['Speaker', 0.3, 'low volume']];
    if (r1(sum(uses.map(u => u[1])) + conv) !== sys || r1(stored + cellHeat + sys + loss) !== IN) throw new Error('power-sankey 加不起来');
    const heat = r1(IN - stored);
    f.title(`Only ${stored} of the 15 W reach the cell; the other ${heat} heat the box`, 'charging and running at the same time, screen on; design values from the power tree');
    const k = 20, X = [96, 330, 560, 800], bar = 10, top = 130;
    const rib = (x1, y1, x2, y2, w, fill) => { const m = (x1 + x2) / 2; f.path(`M${x1},${r2(y1)} C${m},${r2(y1)} ${m},${r2(y2)} ${x2},${r2(y2)} V${r2(y2 + w * k)} C${m},${r2(y2 + w * k)} ${m},${r2(y1 + w * k)} ${x1},${r2(y1 + w * k)} Z`, { fill }); };
    // 损耗:从主流的下缘弯下去,竖着流出去
    const drop = (x, y, w, yEnd, label) => { const t = w * k, R = 26; f.path(`M${x},${r2(y)} H${x + 16} a${R + t},${r2(R + t)} 0 0 1 ${r2(R + t)},${r2(R + t)} V${yEnd} h${-t} V${r2(y + t + R)} a${R},${R} 0 0 0 -${R},-${R} H${x} Z`, { fill: C.clay }); const cx = x + 16 + R + t / 2; f.path(`M${r2(cx - t / 2 - 7)},${yEnd - 1} h${r2(t + 14)} L${r2(cx)},${r2(yEnd + 8 + t / 2)} Z`, { fill: C.line }); f.text(cx, yEnd + 28 + t / 2, `${w.toFixed(1)} W`, { size: 15, weight: 600, anchor: 'middle' }); f.text(cx, yEnd + 46 + t / 2, label, { size: 12.5, fill: C.mut, anchor: 'middle' }); };
    const node = (x, y, w, tone = 'ink') => f.rect(x, y, bar, w * k, { r: 2, fill: col(tone) });
    // 进线
    const y1 = top; f.rect(X[0] + bar, y1, X[1] - X[0] - bar, IN * k, { fill: C.sand });
    f.text(24, y1 + 128, '15.0', { size: 30, weight: 600 }); f.text(24, y1 + 152, 'W from', { size: 14, weight: 600 }); f.text(24, y1 + 171, 'USB-C', { size: 14, weight: 600 });
    f.text((X[0] + X[1]) / 2 + 6, y1 + 146, '5 V, 3 A', { size: 15, weight: 600, anchor: 'middle' }); f.text((X[0] + X[1]) / 2 + 6, y1 + 166, 'all the adapter has', { size: 12.5, anchor: 'middle' });
    node(X[0], y1, IN);
    // 充电芯片:电池(蓝)往上,系统在中间,损耗掉下去
    const yc = 104, ys = 316, xe = 1024;
    f.path(`M${X[1] + bar},${y1} C${X[1] + 90},${y1} ${X[1] + 90},${yc} ${X[1] + 190},${yc} H${xe} V${yc + stored * k} H${X[1] + 190} C${X[1] + 90},${yc + stored * k} ${X[1] + 90},${y1 + stored * k} ${X[1] + bar},${y1 + stored * k} Z`, { fill: C.blue });
    f.text(X[2], yc + 66, `${stored}`, { size: 44, weight: 600, fill: C.white }); f.text(X[2] + tw(`${stored}`, 44, 600) + 2, yc + 66, 'W stored', { size: 17, weight: 600, fill: C.white }); f.text(X[2] + 2, yc + 92, 'at this rate, empty to full takes 2 h 40 min', { size: 13.5, fill: C.white });
    // 电芯自己发热:贴着蓝带下缘走一段,再落下去
    rib(X[1] + bar, y1 + stored * k, X[1] + 190, yc + stored * k, cellHeat, C.line);
    f.rect(X[1] + 190, yc + stored * k, 880 - X[1] - 190, cellHeat * k, { fill: C.clay });
    f.text(890, yc + stored * k + 12, `${cellHeat} W warms the cell`, { size: 12.5, fill: C.mut });
    rib(X[1] + bar, y1 + cell * k, X[2], ys, sys, C.zone2);
    drop(X[1] + bar, y1 + (cell + sys) * k, loss, 506, 'charger loss');
    node(X[1], y1, IN); f.text(X[1] + 5, y1 - 10, 'Charger', { size: 13.5, weight: 600, anchor: 'middle' });
    // 系统
    node(X[2], ys, sys); f.text(X[2] - 14, ys + 58, `${sys} W`, { size: 22, weight: 600, anchor: 'end' }); f.text(X[2] - 14, ys + 78, 'runs the device', { size: 13, anchor: 'end' });
    drop(X[2] + bar, ys + (sys - conv) * k, conv, 506, 'regulator loss');
    let y = ys, yt = 298; uses.forEach(([n, w, s]) => { rib(X[2] + bar, y, X[3], yt, w, C.sand); node(X[3], yt, w, 'mut'); const m = yt + w * k / 2, tight = w < 0.7; f.text(X[3] + 24, m + 6, `${w.toFixed(1)} W`, { size: 17, weight: 600 }); f.text(X[3] + 84, m + (tight ? 5 : -1), n, { size: 13.5, weight: 600 }); if (tight) f.text(X[3] + 94 + tw(n, 13.5, 600), m + 5, s, { size: 12.5, fill: C.mut }); else f.text(X[3] + 84, m + 16, s, { size: 12.5, fill: C.mut }); y += w * k; yt += w * k + 25; });
    // 电池
    f.rect(xe, yc - 8, 58, stored * k + 16, { r: 12, fill: C.white, stroke: C.ink, sw: 2 }); f.rect(xe + 18, yc - 16, 22, 7, { r: 2, fill: C.ink }); f.rect(xe + 7, yc + 60, 44, stored * k - 59 - 1, { r: 7, fill: C.blue });
    f.text(1096, 616, `Heat in the case: ${loss} + ${cellHeat} + ${conv} + ${r1(sum(uses.map(u => u[1])))} = ${heat} W`, { size: 14, weight: 600, anchor: 'end' });
  },
},
{
  name: 'battery-discharge', w: 1120, h: 610,
  aria: 'Terminal voltage of one lithium cell against drained capacity at three loads; at 3.2 amps the voltage hits the 3.4 volt cut-off early and the capacity left behind is {accent}',
  tag: { en: 'Battery discharge · three loads, one cut-off', zh: '电池放电曲线 · 三种负载，一条关机线' },
  cap: { en: 'All three curves are the same cell. The grey one is what it would show with nothing connected, and each load pulls it down by current times internal resistance. The device switches off at the flat line, so the heavier the load, the more charge is still in the cell when it does.', zh: '三条曲线是同一颗电芯。灰线是什么都不接时的电压，负载越大，往下掉得越多，掉多少等于电流乘内阻。碰到那条横线设备就关机，所以负载越重，关机时电池里剩得越多。' },
  draw(f) {
    // 开路电压(随剩余电量)和内阻:典型的 4.4 V 体系软包电芯,内阻含保护板和连接器
    const OCV = [[0, 3.0], [0.01, 3.4], [0.03, 3.56], [0.05, 3.62], [0.1, 3.685], [0.2, 3.735], [0.3, 3.775], [0.4, 3.81], [0.5, 3.865], [0.6, 3.95], [0.7, 4.05], [0.8, 4.15], [0.9, 4.26], [1, 4.4]];
    const ocv = s => { let i = 1; while (i < OCV.length - 1 && OCV[i][0] < s) i++; const T = OCV.map((p, j) => { const a = OCV[Math.max(0, j - 1)], b = OCV[Math.min(OCV.length - 1, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); const [x0, y0] = OCV[i - 1], [x1, y1] = OCV[i], h = x1 - x0, t = (s - x0) / h; return (1 + 2 * t) * (1 - t) ** 2 * y0 + t * (1 - t) ** 2 * h * T[i - 1] + t * t * (3 - 2 * t) * y1 + t * t * (t - 1) * h * T[i]; };
    const R = s => 0.1 * (1 + 0.6 * Math.exp(-s / 0.06)), Q = 5000, CUT = 3.4;
    const V = (q, I) => { const s = 1 - q / Q; return ocv(s) - I * R(s); };
    const L = [[0.165, 'Screen dimmed', 'mut'], [1.6, 'Screen on, radio busy', 'mut'], [3.2, 'Heavy load', 'ink']].map(([I, n, tone]) => { let q = 0; while (V(q, I) > CUT && q < Q) q += 1; return { I, n, tone, q, h: q / 1000 / I }; });
    const lost = Q - L[2].q, m = v => Math.round(v / 10) * 10, cm = v => v.toLocaleString('en-US');
    f.title(`Pull 3.2 A and ${cm(m(lost))} mAh never leave the cell`, 'one 5,000 mAh cell at 25 °C, 100 mΩ including protection and connector; computed, not measured');
    const x = linear(0, Q, 72, 800), y = linear(3.0, 4.4, 500, 104);
    f.axisY(72, 500, 104, y, [[3.0, '3.0'], [3.2, '3.2'], [3.4, '3.4'], [3.6, '3.6'], [3.8, '3.8'], [4.0, '4.0'], [4.2, '4.2'], [4.4, '4.4 V']], { grid: 800, line: false });
    f.axisX(500, 72, 800, x, [0, 1000, 2000, 3000, 4000, 5000].map(v => [v, cm(v)]), { label: 'mAh taken out of the cell' });
    // 够不着的电量
    f.rect(x(L[2].q), y(CUT), x(Q) - x(L[2].q), 500 - y(CUT), { fill: C.tint });
    f.line(72, y(CUT), 800, y(CUT), { tone: 'ink', w: 1.6 }); f.text(80, y(CUT) + 19, 'cut-off: the 3.3 V rails stop here', { size: 13, weight: 600 });
    const pts = (I, q1) => { const a = []; for (let q = 0; q <= q1; q += 25) a.push([x(q), y(V(q, I))]); a.push([x(q1), y(V(q1, I))]); return a; };
    trace(f, pts(0, 4965), { tone: 'gray', w: 1.5 });
    L.forEach((l, i) => { trace(f, pts(l.I, l.q), { tone: l.tone, w: i === 2 ? 2.8 : 2 }); });
    f.line(x(L[2].q), y(CUT), x(Q), y(CUT), { tone: 'blue', w: 5 }); f.circle(x(L[2].q), y(CUT), 6, { fill: C.blue }); L.slice(0, 2).forEach(l => f.circle(x(l.q), y(CUT), 4.5, { fill: C.white, stroke: C.mut, sw: 2 }));
    f.text((x(L[2].q) + x(Q)) / 2, y(CUT) + 52, cm(m(lost)), { size: 28, weight: 600, fill: C.blue, anchor: 'middle' }); f.text((x(L[2].q) + x(Q)) / 2, y(CUT) + 73, 'mAh out of reach', { size: 13, anchor: 'middle' });
    // 在 1,000 mAh 处标出压降
    const qa = 1400, xa = x(qa); f.path(`M${xa},${y(V(qa, 0)) + 2} V${y(V(qa, 3.2)) - 2}`, { tone: 'ink', w: 1.2 }); f.path(`M${xa - 5},${y(V(qa, 0)) + 1} h10 M${xa - 5},${y(V(qa, 3.2)) - 2} h10`, { tone: 'ink', w: 1.2 }); f.pill(xa + 8, y(V(qa, 3.2)) + 26, '3.2 A × 100 mΩ = 0.32 V', { anchor: 'start', tone: 'line' });
    f.text(x(3620), y(3.84), 'nothing connected', { size: 13, fill: C.mut });
    // 右栏
    L.forEach((l, i) => { const yy = 116 + i * 130, X = 852; if (i) f.line(X, yy - 14, 1096, yy - 14); f.text(X, yy + 14, l.n, { size: 14, weight: 600 }); f.text(1096, yy + 14, l.I < 1 ? `${Math.round(l.I * 1000)} mA` : `${l.I} A`, { size: 14, fill: C.mut, anchor: 'end' });
      const h = l.h >= 10 ? Math.round(l.h).toString() : l.h.toFixed(1); f.text(X - 2, yy + 64, h, { size: 40, weight: 600 }); f.text(X + tw(h, 40, 600) * 0.95 + 5, yy + 64, 'hours', { size: 15, weight: 600 }); f.text(X, yy + 90, `${cm(m(l.q))} mAh used, ${Math.round(l.q / Q * 100)}%`, { size: 13, fill: C.mut }); });
    f.foot('At 0 °C the resistance can triple, and every curve drops with it. Test the cut-off in the cold, not on the bench.');
  },
},
{
  name: 'thermal-ladder', w: 1120, h: 600,
  aria: 'Two temperature ladders from chip junction to room air for the same 2.5 watts, without and with a thermal pad; the gap step falls from 50 to 4 kelvin and is {accent}',
  tag: { en: 'Thermal ladder · one gap, 50 degrees', zh: '热阻阶梯 · 一道空气缝差 50 度' },
  cap: { en: 'Rung height is temperature, and each step is watts times thermal resistance. Start at the room and climb. The outer rungs are identical on both sides, because the same heat has to leave through the same frame; only the {accent} step moved.', zh: '横档的高低就是温度，每一级等于功率乘热阻，从室温往上爬。左右两边外侧几级一模一样，因为同样多的热都得从同一个铝框出去，变的只有{强调}色那一级。' },
  draw(f) {
    const P = 2.5, room = 35, pad = r1(1e-3 / (3 * 14e-3 * 14e-3)), gap = r1(1 / (1 / (1e-3 / (0.026 * 14e-3 * 14e-3)) + 1 / 22.3));
    const steps = g => [['Junction to case', 4.0], ['Case to frame', g], ['Across the frame', 1.6], ['Frame to air', 3.2]];
    const names = ['Junction', 'Top of the chip', 'Frame, inside', 'Frame, outside', 'Room air'];
    const T = g => { const s = steps(g), t = [room]; for (let i = 3; i >= 0; i--) t.unshift(t[0] + P * s[i][1]); return t; };
    const A = T(gap), B = T(pad), y = linear(35, 107, 520, 158);
    f.title(`One millimetre of air costs ${Math.round(P * gap)} °C; a pad gives ${Math.round(A[0] - B[0])} of them back`, 'main SoC at its worst-case 2.5 W in a 35 °C room, computed from a 14 × 14 mm chip face');
    const side = (X, t, g, title, note, withPad) => {
      f.text(X, 112, title, { size: 17, weight: 600 }); f.text(X, 132, note, { size: 13, fill: C.mut });
      // 剖面:板子在上,芯片朝下,热往下走
      const sx = X, sw = 186, sy = 190; f.rect(sx, sy, sw, 15, { r: 2, fill: C.line }); f.text(sx + sw / 2, sy - 9, 'main board', { size: 12.5, fill: C.mut, anchor: 'middle' });
      for (let i = 0; i < 9; i++) f.circle(sx + 41 + i * 13, sy + 20, 4.5, { fill: C.rail });
      f.rect(sx + 30, sy + 25, sw - 60, 44, { r: 5, fill: C.ink }); f.rect(sx + 62, sy + 33, sw - 124, 9, { r: 1.5, fill: C.darkmut }); f.text(sx + sw / 2, sy + 60, 'SoC', { size: 13, weight: 600, fill: C.white, anchor: 'middle' });
      const gy = sy + 69, gh = 26;
      if (withPad) { f.rect(sx + 30, gy, sw - 60, gh, { fill: C.blue }); f.text(sx + sw / 2, gy + 17.5, 'pad, 3 W/m·K', { size: 12.5, weight: 600, fill: C.white, anchor: 'middle' }); }
      else { f.rect(sx + 30, gy, sw - 60, gh, { fill: C.tint }); f.text(sx + sw / 2, gy + 17.5, 'air, 1.0 mm', { size: 12.5, weight: 600, anchor: 'middle' }); }
      f.rect(sx, gy + gh, sw, 34, { r: 3, fill: f.hatch({ tone: 'gray', gap: 6 }), stroke: C.rail, sw: 1.2 }); f.pill(sx + sw / 2, gy + gh + 17, 'aluminium frame', { tone: 'white', h: 21 });
      [40, 93, 146].forEach(d => f.arrow([[sx + d, gy + gh + 42], [sx + d, gy + gh + 72]], { tone: 'mut' })); f.text(sx + sw / 2, gy + gh + 92, '2.5 W to the room', { size: 12.5, fill: C.mut, anchor: 'middle' });
      f.text(sx - 2, 466, `${Math.round(t[0])} °C`, { size: 46, weight: 600 }); f.text(sx, 490, withPad ? 'at the junction, 44 to spare' : 'at the junction: it throttles', { size: 13.5, weight: 500 }); f.text(sx, 509, 'the limit is 105 °C', { size: 12.5, fill: C.mut });
      // 梯子
      const lx = X + 316, lw = 54, s = steps(g);
      if (withPad) { f.path(`M${lx},${y(t[0]) - 18} V${y(A[0])} H${lx + lw} V${y(t[0]) - 18}`, { tone: 'gray', w: 1.4, dash: '4 4' }); f.text(lx + lw + 14, y(A[0]) + 4.5, `${Math.round(A[0])} °C`, { size: 13, weight: 600, fill: C.mut }); f.text(lx + lw + 62, y(A[0]) + 4.5, 'where it was', { size: 12.5, fill: C.mut }); f.text(lx + lw + 14, (y(A[0]) + y(t[0])) / 2 + 4, `${Math.round(A[0] - t[0])} K gone`, { size: 15, weight: 600 }); }
      f.path(`M${lx},${y(t[0]) - 10} V${y(35) + 8} M${lx + lw},${y(t[0]) - 10} V${y(35) + 8}`, { tone: 'gray', w: 2.4 });
      s.forEach(([n, r], i) => { const a = y(t[i]), b = y(t[i + 1]), foc = i === 1, h = b - a; if (foc) f.rect(lx + 2, a, lw - 4, h, { fill: C.blue });
        const mid = (a + b) / 2, dt = P * r; f.text(lx - 14, h > 60 ? mid - 6 : mid + 4.5, h > 60 ? `${dt.toFixed(0)} K` : `${r1(dt).toFixed(1)} K`, { size: h > 60 ? 28 : 13, weight: 600, anchor: 'end', fill: foc ? C.blue : C.ink });
        if (h > 60) { f.text(lx - 14, mid + 16, `${r.toFixed(1)} K/W × 2.5 W`, { size: 12.5, fill: C.mut, anchor: 'end' }); } else f.text(lx - 58, mid + 4.5, `${r.toFixed(1)} K/W`, { size: 12.5, fill: C.mut, anchor: 'end' }); });
      t.forEach((v, i) => { f.line(lx, y(v), lx + lw, y(v), { tone: 'ink', w: 3.2, cap: 'round' }); f.text(lx + lw + 14, y(v) + 4.5, `${r1(v).toFixed(1)} °C`, { size: 13, weight: 600 }); f.text(lx + lw + 70, y(v) + 4.5, names[i], { size: 12.5, fill: C.mut }); });
    };
    side(24, A, gap, 'Without a pad', 'still air, plus what leaks through the board', false);
    side(590, B, pad, 'With a pad', '1.0 mm thick, pressed to the frame', true);
    f.line(563, 100, 563, 530, { tone: 'line' });
    f.foot(`The frame stays at ${r1(A[3]).toFixed(0)} °C outside in both cases, 2 °C under the touch limit. The pad cools the chip, not the case: only fewer watts or more surface does that.`);
  },
},
{
  name: 'buck-converter', w: 1120, h: 700,
  aria: 'A synchronous buck converter drawn twice, high switch on and low switch on, with the current loop {accent} in each, above computed switch-node voltage and inductor current',
  tag: { en: 'Buck converter · two loops, one current', zh: '降压电路 · 两个回路，一股电流' },
  cap: { en: 'Same schematic twice, because the circuit is two circuits taking turns. Follow the {accent} loop: the inductor and the load are in both, the input capacitor only in the left one. The waveforms below are computed from the four numbers in the sub-line.', zh: '同一张原理图画两遍，因为它本来就是两个电路轮流工作。沿着{强调}线走：电感和负载两边都有，输入电容只在左边那个回路里。下面的波形由副标题里那几个数算出来。' },
  draw(f) {
    const Vin = VSYS, Vout = 0.9, Lh = 0.47e-6, fs = 2e6, Io = 0.9, D = Vout / Vin, T = 1e9 / fs, ton = D * T, dI = (Vin - Vout) * D / (Lh * fs), hi = Io + dI / 2, lo = Io - dI / 2;
    f.title('The inductor current never stops; only its way home changes', `CPU rail: ${Vin} V in, ${Vout} V out, ${Io} A load, 0.47 µH, 2 MHz, ideal switches`);
    const panel = (X, on) => {
      const a = 'blue', g = 'gray', yT = 176, yS = 236, yG = 316, xc = X + 70, xq = X + 190, xo = X + 366, xl = X + 446;
      f.rect(X, 88, 524, 268, { r: 18, fill: C.zone });
      f.text(X + 22, 118, on ? 'High switch on' : 'Low switch on', { size: 16, weight: 600 }); f.text(X + 502, 118, `${Math.round(on ? ton : T - ton)} ns of every ${T}`, { size: 13, fill: C.mut, anchor: 'end' });
      const W = (pts, live) => f.arrow(pts, { tone: live ? a : g, r: 0, head: false, w: live ? 2.4 : 1.6 });
      const t = live => ({ tone: live ? a : g, w: live ? 2.4 : 1.6 });
      // 电流方向:左图顺时针从 Cin 正极出发,右图从地经下管上来
      if (on) { W([[xq, yG], [xc, yG], [xc, yG - 44]], 1); W([[xc, yT + 52], [xc, yT], [xq, yT], [xq, yT + 6]], 1); } else { W([[xc, yG - 44], [xc, yG], [xq, yG]], 0); W([[xc, yT + 52], [xc, yT], [xq, yT], [xq, yT + 6]], 0); }
      S.cap(f, xc, yT + 52, 'd', 44, t(on)); f.text(xc - 18, yT + 71, 'Cin', { size: 13, weight: 600, anchor: 'end' }); f.text(xc - 18, yT + 88, '10 µF', { size: 12.5, fill: C.mut, anchor: 'end' });
      f.path(`M${X + 24},${yT} H${xc}`, { tone: g, w: 1.6 }); f.circle(X + 24, yT, 3.5, { fill: C.white, stroke: C.rail }); f.text(X + 22, yT - 12, `VSYS ${Vin} V`, { size: 13, weight: 600 });
      S.nmos(f, xq, yT + 32, 27, t(on)); S.nmos(f, xq, yS + 42, 27, t(!on));
      if (!on) { W([[xq, yG], [xq, yG - 10]], 1); W([[xq, yS + 15], [xq, yS], [xq + 24, yS]], 1); f.line(xq, yT + 59, xq, yS, { tone: g, w: 1.6 }); } else { W([[xq, yT + 59], [xq, yS], [xq + 24, yS]], 1); W([[xq, yS], [xq, yS + 15]], 0); W([[xq, yG - 11], [xq, yG]], 0); }
      f.text(xq - 38, yT + 36, on ? 'on' : 'off', { size: 13, weight: 600, anchor: 'end', fill: on ? C.blue : C.mut }); f.text(xq - 38, yS + 46, on ? 'off' : 'on', { size: 13, weight: 600, anchor: 'end', fill: on ? C.mut : C.blue });
      f.text(xq + 9, yS - 8, 'SW', { size: 12.5, fill: C.mut });
      S.ind(f, xq + 24, yS, 'r', 100, { ...t(1), R: 9 }); f.text(xq + 74, yS + 24, '0.47 µH', { size: 12.5, fill: C.mut, anchor: 'middle' });
      W([[xq + 124, yS], [xl, yS], [xl, yS + 20]], 1); S.res(f, xl, yS + 20, 'd', 40, t(1)); W([[xl, yS + 60], [xl, yG], [xq, yG]], 1);
      f.path(`M${xo},${yS} V${yS + 18} M${xo},${yS + 62} V${yG}`, { tone: g, w: 1.6 }); S.cap(f, xo, yS + 18, 'd', 44, { tone: g, w: 1.6 }); S.dot(f, xo, yS, { tone: a }); S.dot(f, xo, yG, { tone: a }); if (on) S.dot(f, xc, yT, { tone: a });
      f.text(xo - 18, yS + 46, 'Cout', { size: 13, weight: 600, anchor: 'end' }); f.text(xl + 16, yS + 46, 'CPU', { size: 13, weight: 600 }); f.text(xl + 2, yS - 13, `${Vout} V`, { size: 13, weight: 600, anchor: 'middle' });
      S.gnd(f, xq, yG + 10, { tone: 'mut', w: 1.4 }); f.line(xq, yG, xq, yG + 10, { tone: 'mut', w: 1.4 }); S.dot(f, xq, yG, { tone: a }); S.dot(f, xq, yS, { tone: a });
      // 电流方向
      S.dir(f, xq + 142, yS, 'r'); S.dir(f, xq + 106, yG, 'l'); if (on) { S.dir(f, xc + 60, yT, 'r'); S.dir(f, xc + 60, yG, 'l'); S.dir(f, xc, yT + 26, 'u'); }
    };
    panel(24, true); panel(572, false);
    // 波形:两个半周期
    const span = 1200, x = linear(0, span, 172, 998), t0 = 50, y1 = linear(0, Vin, 462, 398), y2 = linear(0, 1.5, 628, 512);
    for (let k = 0; k < 3; k++) { const a = t0 + k * T, b = Math.min(a + ton, span); f.rect(x(a), 384, x(b) - x(a), 244, { fill: C.zone2 }); }
    f.text(24, 418, 'Switch node', { size: 14, weight: 600 }); f.text(24, 437, 'voltage', { size: 13, fill: C.mut }); f.text(24, 562, 'Inductor', { size: 14, weight: 600 }); f.text(24, 581, 'current', { size: 13, fill: C.mut }); f.text(24, 606, `ripple ${dI.toFixed(2)} A`, { size: 13, weight: 500 });
    [[y1(Vin), Vin + ' V'], [y1(0), '0 V'], [y2(1.5), '1.5 A'], [y2(0), '0 A']].forEach(([y, s]) => f.text(162, y + 4.5, s, { size: 12.5, fill: C.mut, anchor: 'end' }));
    f.line(172, y1(0), 998, y1(0), { tone: 'line' }); f.line(172, y2(0), 998, y2(0), { tone: 'gray', w: 1.2 });
    const sw = [[x(0), y1(0)]], il = [[x(0), y2(lo + dI * t0 / (T - ton))]];
    for (let k = 0; k < 3; k++) { const a = t0 + k * T; sw.push([x(a), y1(0)], [x(a), y1(Vin)]); il.push([x(a), y2(lo)]); if (a + ton <= span) { sw.push([x(a + ton), y1(Vin)], [x(a + ton), y1(0)]); il.push([x(a + ton), y2(hi)]); } }
    sw.push([x(span), y1(0)]); il.push([x(span), y2(hi - dI * (span - (t0 + 2 * T + ton)) / (T - ton))]);
    f.poly(sw, { tone: 'ink', w: 2, cap: 'butt' });
    f.line(172, y2(Io), 998, y2(Io), { tone: 'gray', w: 1 }); f.poly(il, { tone: 'blue', w: 2.6 });
    f.text(1006, y2(Io) + 4.5, `${Io} A, the load`, { size: 12.5, fill: C.mut });
    const kx = t0 + T + ton; f.text(x(kx) + 6, y2(hi) - 4, `${hi.toFixed(2)} A`, { size: 13, weight: 600 }); f.text(x(t0 + T) - 6, y2(lo) + 16, `${lo.toFixed(2)} A`, { size: 13, weight: 600, anchor: 'end' });
    f.dim(x(t0), y1(Vin), x(t0 + ton), y1(Vin), `${Math.round(ton)} ns`, { off: -16 });
    f.bracket(x(t0 + T), x(t0 + 2 * T), 646, `one cycle, ${T} ns; on for ${Math.round(D * 100)}% of it because 0.9 is ${Math.round(D * 100)}% of 3.85`);
    f.text(24, 688, 'Only the left loop is chopped, so Cin goes closest to the switches.', { size: 13, fill: C.mut });
  },
},
{
  name: 'bus-pullup', w: 1120, h: 640,
  aria: 'One I2C data line with a pull-up resistor and two open-drain devices, and the rise curves for 10, 4.7 and 2.2 kilohm; only 2.2 kilohm, in {accent}, rises inside 300 nanoseconds',
  tag: { en: 'Pull-up sizing · I2C rise time', zh: '上拉电阻怎么选 · I2C 上升沿' },
  cap: { en: 'Nothing on an I2C line drives it high; a resistor does, charging every picofarad on the wire. Too large and the edge is late, too small and the chips cannot pull it low. The ruler at the bottom shows how narrow the window is on this board.', zh: 'I2C 线上没有谁把电平推高，靠的是一个电阻给整条线的电容充电。电阻太大，上升沿就慢；太小，芯片又拉不低。底下那把尺画的就是这块板子上能选的范围，很窄。' },
  draw(f) {
    const V = 3.3, C0 = 100e-12, lim = 300, k = Math.log(0.7 / 0.3), Rs = [[10e3, '10 kΩ', 'mut'], [4.7e3, '4.7 kΩ', 'ink'], [2.2e3, '2.2 kΩ', 'blue']], tr = R => k * R * C0 * 1e9, Rmin = (V - 0.4) / 3e-3, Rmax = lim * 1e-9 / (k * C0);
    f.title(`The usual 4.7 kΩ is too slow here: ${Math.round(tr(4700))} ns where 300 is allowed`, 'I2C fast mode, 400 kHz, 3.3 V, 100 pF on the line because the sensor sits at the end of a cable');
    // ── 原理图:一条 SDA 线
    const yv = 122, ys = 262, x0 = 40, x1 = 440, rx = 240;
    f.path(`M${rx - 22},${yv} H${rx + 22}`, { tone: 'ink', w: 2.4 }); f.text(rx, yv - 9, '3.3 V', { size: 13, weight: 600, anchor: 'middle' });
    S.res(f, rx, yv, 'd', ys - yv, { tone: 'blue', w: 2.2, body: 48, amp: 8 }); f.text(rx + 20, (yv + ys) / 2 - 1, 'pull-up', { size: 15, weight: 600 }); f.text(rx + 20, (yv + ys) / 2 + 18, 'the only thing that', { size: 12.5, fill: C.mut }); f.text(rx + 20, (yv + ys) / 2 + 34, 'makes the line high', { size: 12.5, fill: C.mut });
    f.line(x0, ys, x1, ys, { tone: 'ink', w: 2.2 }); f.text(x0, ys - 12, 'SDA', { size: 14, weight: 600 }); S.dot(f, rx, ys, { r: 4 });
    const dev = (bx, name, sub) => { const w = 168, by = 292, mx = bx + 62, ax = bx + 104; f.rect(bx, by, w, 128, { r: 14, fill: C.zone });
      f.line(mx, ys, mx, by + 26, { tone: 'ink', w: 1.6 }); S.dot(f, mx, ys); S.nmos(f, mx, by + 54, 28); S.gnd(f, mx, by + 82);
      f.line(mx, by + 16, ax, by + 16, { tone: 'ink', w: 1.6 }); S.dot(f, mx, by + 16); S.amp(f, ax, by + 16, 24, 22); f.line(ax + 24, by + 16, ax + 44, by + 16, { tone: 'ink', w: 1.6 });
      f.text(ax - 22, by + 58, 'can only', { size: 12.5, fill: C.mut }); f.text(ax - 22, by + 74, 'pull down', { size: 12.5, fill: C.mut });
      f.text(bx + 16, by + 116, name, { size: 13.5, weight: 600 }); f.text(bx + 24 + tw(name, 13.5, 600), by + 116, sub, { size: 12.5, fill: C.mut }); };
    dev(24, 'SoC', 'controller'); dev(272, 'CO₂ sensor', 'target');
    // 线电容:不是一颗料,所以虚线
    f.path(`M${rx - 8},${ys} V${ys + 60} M${rx - 8},${ys + 68} V${ys + 100}`, { tone: 'gray', w: 1.5, dash: '4 4' }); f.path(`M${rx - 19},${ys + 60} h22 M${rx - 19},${ys + 68} h22`, { tone: 'mut', w: 1.8 }); S.gnd(f, rx - 8, ys + 100, { tone: 'gray' });
    f.text(rx - 8, ys + 176, '100 pF: cable, traces, pins', { size: 12.5, fill: C.mut, anchor: 'middle' });
    // ── 曲线
    const X = linear(0, 1400, 560, 1060), Y = linear(0, V, 410, 118), f3 = 0.3 * V, f7 = 0.7 * V;
    f.rect(560, Y(f7), 500, Y(f3) - Y(f7), { fill: C.zone });
    f.axisX(410, 560, 1060, X, [0, 200, 400, 600, 800, 1000, 1200, 1400].map(v => [v, v === 1400 ? '1,400 ns' : v.toLocaleString('en-US')]));
    [[0, '0 V'], [f3, '30%'], [f7, '70%'], [V, '3.3 V']].forEach(([v, s]) => f.text(550, Y(v) + 4.5, s, { size: 12.5, fill: C.mut, anchor: 'end' }));
    f.line(560, Y(V), 1060, Y(V), { tone: 'line' });
    Rs.forEach(([R, n, tone]) => { const p = []; for (let t = 0; t <= 1400; t += 14) p.push([X(t), Y(V * (1 - Math.exp(-t * 1e-9 / (R * C0))))]); trace(f, p, { tone, w: tone === 'blue' ? 3 : 2.2 });
      const a = -Math.log(0.7) * R * C0 * 1e9, b = -Math.log(0.3) * R * C0 * 1e9; [[a, f3], [b, f7]].forEach(([t, v]) => f.circle(X(t), Y(v), 3.6, { fill: col(tone) })); });
    // 每条曲线的 30%→70% 时间
    f.text(X(1395), Y(f3) - 10, 'rise time is counted across this band', { size: 12.5, fill: C.mut, anchor: 'end' });
    [[X(1220) + 6, Y(f7) + 26, 0], [X(590) + 4, Y(f7) + 26, 1]].forEach(([x, y, i]) => { const [R, n] = Rs[i]; f.text(x, y, n, { size: 14, weight: 600 }); f.text(x, y + 18, `${Math.round(tr(R))} ns`, { size: 13, fill: C.mut }); });
    f.leader(X(-Math.log(0.3) * 220), Y(f7), 690, 92, `2.2 kΩ rises in ${Math.round(tr(2200))} ns`, null, { tone: 'blue' });
    // ── 可选范围
    const L = log10(500, 20000, 24, 1096), y = 540; f.rect(24, y - 9, 1072, 18, { r: 9, fill: C.zone2 }); f.rect(L(Rmin), y - 9, L(Rmax) - L(Rmin), 18, { fill: C.ink });
    const kO = v => `${(v / 1e3).toFixed(2)} kΩ`;
    f.text(L(Rmin), y + 30, kO(Rmin), { size: 13, weight: 600, anchor: 'middle' }); f.text(L(Rmax), y + 30, kO(Rmax), { size: 13, weight: 600, anchor: 'middle' });
    f.text((L(Rmin) + L(Rmax)) / 2, y + 30, 'works', { size: 13, weight: 600, anchor: 'middle' });
    f.text(24, y + 30, 'too strong: 3 mA cannot', { size: 12.5, fill: C.mut }); f.text(24, y + 47, 'pull it below 0.4 V', { size: 12.5, fill: C.mut }); f.text(1096, y + 30, 'too weak: the edge takes longer than 300 ns', { size: 12.5, fill: C.mut, anchor: 'end' });
    Rs.forEach(([R, n, tone]) => { f.circle(L(R), y, tone === 'blue' ? 9 : 6, { fill: tone === 'blue' ? C.blue : C.white, stroke: tone === 'blue' ? C.white : C.ink, sw: 2 }); f.text(L(R), y - 19, n, { size: tone === 'blue' ? 15 : 13, weight: 600, anchor: 'middle', fill: tone === 'blue' ? C.blue : C.ink }); });
    f.foot('Rise time 30–70% = 0.847 × R × C. Halve the capacitance with a shorter cable and 4.7 kΩ passes again.');
  },
},
{
  name: 'eye-diagram', w: 1120, h: 640,
  aria: 'Eye diagram computed from 150 overlaid pseudo-random bit traces with jitter and noise; the hexagonal keep-out mask in the middle is {accent} and the eye height and width are dimensioned',
  tag: { en: 'Eye diagram · the mask stays empty', zh: '眼图 · 中间那块必须空着' },
  cap: { en: 'Every bit is drawn on top of every other bit, two bit times wide. Where all the traces agree the ink is dark; where they disagree it spreads. The {accent} hexagon is the keep-out area from the standard, and one trace through it is a failure.', zh: '把所有比特叠在一起画，横向两个比特宽。大家走得一致的地方颜色深，不一致的地方就散开。{强调}色六边形是标准规定的禁区，有一条线穿过去就算不合格。' },
  draw(f) {
    const UI = 1e3 / 480, rnd = rng(11), g = gauss(rnd), N = 150, A = 400;
    // PRBS-7,差分 NRZ,两级低通 + 一个反射回波 + 抖动 + 噪声
    let lf = 0x5b; const bits = Array.from({ length: 400 }, () => { const b = ((lf >> 6) ^ (lf >> 5)) & 1; lf = ((lf << 1) | b) & 0x7f; return b ? 1 : -1; });
    const jit = bits.map(() => Math.max(-0.075, Math.min(0.075, g() * 0.022)) + 0.012 * (rnd() < 0.5 ? -1 : 1));
    const step = t => t <= 0 ? 0 : 1 - (1 + t / 0.085) * Math.exp(-t / 0.085); // 单位:UI
    const wave = (t, i0) => { let v = bits[i0 - 4]; for (let i = i0 - 3; i <= i0 + 3; i++) v += (bits[i] - bits[i - 1]) * (step(t - (i - i0) - jit[i]) + 0.055 * step(t - (i - i0) - 0.62 - jit[i]) - 0.055 * step(t - (i - i0) - 1.35 - jit[i])); return v * A; };
    const x = linear(-0.5, 1.5, 84, 724), y = linear(-560, 560, 500, 104), M = 60, all = [];
    for (let n = 0; n < N; n++) { const i0 = 5 + (n * 7) % 380; let e = 0; const p = []; for (let j = 0; j <= M; j++) { const t = -0.5 + 2 * j / M; e = 0.72 * e + 0.69 * g() * 11; p.push([t, wave(t + 1.678 * 0.085, i0) + e]); } all.push(p); }
    const at = (p, t) => { const u = (t + 0.5) / 2 * M, j = Math.min(M - 1, Math.floor(u)); return p[j][1] + (p[j + 1][1] - p[j][1]) * (u - j); };
    const mid = all.map(p => at(p, 0.5)), ones = mid.filter(v => v > 0), zeros = mid.filter(v => v < 0), top = Math.min(...ones), bot = Math.max(...zeros);
    const cross = []; all.forEach(p => { for (let j = 0; j < M; j++) if (p[j][1] * p[j + 1][1] < 0) cross.push(p[j][0] + (p[j + 1][0] - p[j][0]) * p[j][1] / (p[j][1] - p[j + 1][1])); });
    const c0 = cross.filter(t => Math.abs(t) < 0.35), c1 = cross.filter(t => Math.abs(t - 1) < 0.35), wl = Math.max(...c0), wr = Math.min(...c1), jpp = Math.max(...c0) - Math.min(...c0), H = Math.round(top - bot), W = wr - wl, marginV = Math.round(Math.min(...all.flatMap(p => p.filter(([t]) => t >= 0.375 && t <= 0.625).map(([, v]) => Math.abs(v)))) - 300), marginT = Math.min(0.075 - wl, wr - 0.925);
    const mask = t => t < 0.075 || t > 0.925 ? 0 : Math.min(300, 1000 * (t - 0.075), 1000 * (0.925 - t)); // 模板的上缘
    if (all.some(p => p.some(([t, v]) => mask(t) > 0 && Math.abs(v) <= mask(t)))) throw new Error('eye-diagram:有一条线穿过模板');
    if (marginV <= 0 || marginT <= 0) throw new Error(`eye-diagram 撞到模板了 ${marginV} mV ${marginT.toFixed(3)} UI`);
    f.title(`The eye clears its mask by ${marginV} mV, and by only ${Math.round(marginT * UI * 1000)} ps on the sides`, `USB 2.0 high speed, 480 Mb/s, one bit is ${UI.toFixed(2)} ns; ${N} computed traces with 5.5% reflection, jitter and noise`);
    f.rect(84, 104, 640, 396, { r: 0, fill: C.zone });
    [-400, 0, 400].forEach(v => { f.line(84, y(v), 724, y(v), { tone: 'line', w: 0.8 }); f.text(74, y(v) + 4.5, v ? (v > 0 ? '+400' : '−400') : '0', { size: 12.5, fill: C.mut, anchor: 'end' }); }); f.text(74, 120, 'mV', { size: 12.5, fill: C.mut, anchor: 'end' });
    // 坐标存成整数(横向一格一个采样点,纵向一格 1 mV),交给外层 <g> 缩放,文件小一半
    f.raw(`<g transform="translate(84,${y(0)}) scale(${r2(640 / M * 1e4) / 1e4},${(-(y(0) - y(100)) / 100).toFixed(4)})" fill="none" stroke="${C.tealD}" stroke-width="1.1" stroke-linejoin="round" opacity="1">`);
    all.forEach(p => { let q = Math.round(p[0][1]), d = `M0,${q}l`; for (let j = 1; j <= M; j++) { const v = Math.round(p[j][1]); d += `1,${v - q} `; q = v; } f.raw(`<path d="${d.trim()}" opacity="0.17" vector-effect="non-scaling-stroke"/>`); });
    f.raw('</g>');
    // 模板(USB 2.0 Template 1)
    f.poly([[0.075, 0], [0.375, 300], [0.625, 300], [0.925, 0], [0.625, -300], [0.375, -300]].map(([t, v]) => [x(t), y(v)]), { close: true, fill: C.blue, tone: 'blue', w: 1 });
    f.text(x(0.5), y(0) - 4, 'keep out', { size: 20, weight: 600, fill: C.white, anchor: 'middle' }); f.text(x(0.5), y(0) + 18, '±300 mV mask', { size: 13, fill: C.white, anchor: 'middle' });
    f.axisX(500, 84, 724, x, [[-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5 bits']]);
    // 右侧:采样点上的电压分布;下侧:过零点的时间分布
    const hist = (vals, lo, hi, n) => { const h = Array(n).fill(0); vals.forEach(v => { const i = Math.floor((v - lo) / (hi - lo) * n); if (i >= 0 && i < n) h[i]++; }); return h; };
    const hv = hist(mid, -560, 560, 56), mv = Math.max(...hv); hv.forEach((c, i) => { if (c) f.rect(732, y(-560 + (i + 1) * 20) + 0.5, 74 * c / mv, 396 / 56 - 1, { fill: C.teal }); });
    f.text(732, 96, 'level at mid-bit', { size: 12.5, fill: C.mut });
    const ht = hist(cross, -0.5, 1.5, 160), mt = Math.max(...ht); ht.forEach((c, i) => { if (c) f.rect(84 + i * 4 + 0.5, 536, 3, 42 * c / mt, { fill: C.ink }); }); f.line(84, 535, 724, 535, { tone: 'gray' });
    f.text(x(0.5), 560, 'when each trace crosses zero', { size: 12.5, fill: C.mut, anchor: 'middle' });
    // 尺寸:眼高、眼宽
    const st = [[`${H}`, 'mV', 'eye height', `${Math.round(top)} above, ${Math.round(-bot)} below zero, mid-bit`], [W.toFixed(2), 'bit', 'eye width', `${(W * UI).toFixed(2)} ns between the closest crossings`], [`${Math.round(jpp * UI * 1000)}`, 'ps', 'jitter, peak to peak', 'the fuzz where the traces cross']];
    st.forEach(([n, u, l, s], i) => { const Y = 118 + i * 134, X = 860; if (i) f.line(X, Y - 12, 1096, Y - 12); f.text(X, Y + 16, l, { size: 14, weight: 600 }); f.text(X - 2, Y + 66, n, { size: 42, weight: 600 }); f.text(X + tw(n, 42, 600) * 0.95 + 6, Y + 66, u, { size: 16, weight: 600 }); f.para(X, Y + 90, 236, s, { size: 13, fill: C.mut, lh: 18 }); });
    f.foot('Height shrinks with loss and noise; width shrinks with jitter and reflections. Here the sides go first, so look at connectors and trace length before the driver.', { y: 616 });
  },
},
{
  name: 'emi-scan', w: 1120, h: 620,
  aria: 'Radiated emission spectrum from 30 MHz to 1 GHz against the EN 55032 class B limit at 3 metres; the third harmonic of the pixel clock is over the line and {accent}',
  tag: { en: 'EMI pre-scan · one clock, one bad harmonic', zh: '辐射预扫 · 一个时钟，一根超标的谐波' },
  cap: { en: 'The staircase is the limit, the jagged line is the box. The small ticks mark every multiple of one clock, which is how you find out who is talking. A peak that lands on a tick belongs to that clock; a peak that does not needs another suspect.', zh: '台阶是限值，锯齿线是这台机器。下面一排小刻度是同一个时钟的各次谐波，靠它找出是谁在发射：峰正好落在刻度上，就是这个时钟；落不上，就得换个嫌疑对象。' },
  draw(f) {
    const ck = 51.2, lim = q => q < 230 ? 40 : 47, rnd = rng(5), g = gauss(rnd);
    // 梯形波的谐波包络(20 dB/十倍频,过了 1/πtr 再加 20)+ 1 m 线缆在半波长处的谐振
    const amp = n => { const q = n * ck, tr = 1.2e-3; return 51 - 20 * Math.log10(n) - (n % 2 ? 0 : 7.5) + 14 * Math.log10(q / ck) - 10 * Math.log10(1 + (q * Math.PI * tr) ** 2 / 4) - 12 + 7.6 * Math.exp(-(((Math.log2(q / 152)) / 0.34) ** 2)); };
    const H = Array.from({ length: 19 }, (_, i) => ({ n: i + 1, q: (i + 1) * ck, a: amp(i + 1) })), over = H.filter(h => h.a > lim(h.q)), bad = over[0], m = r1(bad.a - lim(bad.q));
    if (over.length !== 1) throw new Error('emi-scan:超标的谐波应当只有一根,现在 ' + over.length);
    f.title(`One peak fails, by ${m.toFixed(1)} dB: harmonic ${bad.n} of the display clock`, 'radiated emission, quasi-peak, 120 kHz bandwidth, antenna at 3 m; a modelled spectrum, not a lab report');
    const x = log10(30, 1000, 76, 1072), y = linear(0, 60, 470, 108);
    f.axisY(76, 470, 108, y, [0, 10, 20, 30, 40, 50, 60].map(v => [v, v]), { grid: 1072, line: false }); f.text(76, 96, 'dBµV/m', { size: 12.5, fill: C.mut });
    f.axisX(470, 76, 1072, x, [[30, '30'], [50, '50'], [100, '100'], [200, '200'], [300, '300'], [500, '500'], [1000, '1,000 MHz']]);
    // 频谱线:底噪 + 开关电源的宽包 + 谐波尖峰(接收机带宽决定宽度)
    const pts = [], P = 900; let e = 0; const hump = q => 9 * Math.exp(-(((Math.log2(q / 42)) / 0.55) ** 2));
    const val = (q, noise) => { const base = 13 + 9 * Math.log10(q / 30) + hump(q) + noise; const pk = H.reduce((s, h) => { const d = Math.abs(Math.log2(q / h.q)) * 100; return s + 10 ** ((h.a - 5.2 * d) / 10); }, 0); return 10 * Math.log10(10 ** (base / 10) + pk); };
    const qs = Array.from({ length: P + 1 }, (_, i) => 30 * (1000 / 30) ** (i / P)); H.forEach(h => { if (h.q < 1000) qs.push(h.q); }); qs.sort((a, b) => a - b).forEach(q => { e = 0.5 * e + g() * 1.5; const on = H.some(h => Math.abs(q - h.q) < 1e-9); pts.push([x(q), y(on ? val(q, 0) : val(q, e))]); });
    // 限值
    f.path(`M76,${y(40)} H${x(230)} V${y(47)} H1072`, { tone: 'ink', w: 2.4, cap: 'butt' });
    f.text(84, y(40) - 9, 'class B limit, 40', { size: 13.5, weight: 600 }); f.text(1072, y(47) - 9, '47 above 230 MHz', { size: 13.5, weight: 600, anchor: 'end' });
    trace(f, pts, { tone: 'mut', w: 1.2 });
    const near = pts.filter(p => Math.abs(p[0] - x(bad.q)) < 7); trace(f, near, { tone: 'blue', w: 2.6 }); f.circle(x(bad.q), y(bad.a), 5, { fill: C.blue });
    f.text(x(bad.q), y(bad.a) - 48, `+${m.toFixed(1)} dB`, { size: 28, weight: 600, fill: C.blue, anchor: 'middle' }); f.text(x(bad.q), y(bad.a) - 21, `${bad.q.toFixed(1)} MHz, ${bad.a.toFixed(1)}`, { size: 13, weight: 500, anchor: 'middle' });
    const h5 = H[4]; f.text(x(h5.q) + 10, y(h5.a) - 8, `harmonic 5, ${r1(47 - h5.a).toFixed(1)} dB under`, { size: 13 });
    f.text(84, y(34), 'regulators:', { size: 13, fill: C.mut }); f.text(84, y(34) + 17, 'broad and low', { size: 13, fill: C.mut });
    // 谐波刻度
    f.text(76, 526, `multiples of ${ck} MHz`, { size: 13, weight: 600 }); f.text(76, 543, 'the display pixel clock', { size: 12.5, fill: C.mut });
    H.forEach(h => { const b = h === bad; f.line(x(h.q), 508, x(h.q), b ? 530 : 522, { tone: b ? 'blue' : 'ink', w: b ? 3 : 1.6 }); if (h.n <= 10) f.text(x(h.q), 545, `×${h.n}`, { size: 12.5, weight: b ? 600 : 400, fill: b ? C.blue : C.mut, anchor: 'middle' }); });
    f.foot(['Why ×3 and not ×1: a 1 m USB cable is half a wavelength at 150 MHz, so it radiates best exactly there. Try a ferrite on the cable before touching the board.', 'EN 55032 (CISPR 32) class B, 30–230 / 230–1,000 MHz: 40 / 47 dBµV/m at 3 m. The same limit is written 30 / 37 when the antenna stands at 10 m.'], { y: 580 });
  },
},
{
  name: 'pdn-impedance', w: 1120, h: 640,
  aria: 'Power delivery impedance of the CPU rail against frequency on log axes, computed from regulator, bulk, ceramic and package capacitors; the anti-resonance peak above the flat target is {accent}',
  tag: { en: 'PDN impedance · one peak over target', zh: '电源阻抗曲线 · 一个峰超了目标' },
  cap: { en: 'Each thin line is one group of capacitors alone: it falls, bottoms out, then climbs because every capacitor is also a small inductor. The thick line is all of them in parallel. Where one group is already an inductor and the next still a capacitor, the two ring and the impedance rises: that hill is {accent}.', zh: '每条细线是一组电容单独的阻抗：先下降，到底，再上升，因为每颗电容同时也是一个小电感。粗线是它们并在一起的结果。前一组已经变成电感、后一组还是电容的地方会互相谐振，阻抗反而鼓起来，就是{强调}色那座山。' },
  draw(f) {
    // 复数阻抗,单位 Ω;每组写成 R + jωL + 1/jωC
    const cx = (r, i) => [r, i], add = (a, b) => [a[0] + b[0], a[1] + b[1]], inv = a => { const d = a[0] ** 2 + a[1] ** 2; return [a[0] / d, -a[1] / d]; }, abs = a => Math.hypot(...a);
    const G = [['Regulator', 0.0012, 3e-9, null, 1], ['Bulk', 0.004, 1.0e-9, 47e-6, 2], ['Ceramic', 0.012, 0.55e-9, 2.2e-6, 12], ['Package, die', 0.008, 3e-12, 60e-9, 1]];
    const z = ([, R, L, c, n], q) => { const w = 2 * Math.PI * q; return cx(R / n, (w * L - (c ? 1 / (w * c) : 0)) / n); }, Z = q => abs(inv(G.map(g => inv(z(g, q))).reduce(add)));
    const V = 0.9, rip = 0.05, dI = 2.6 - 0.9, Zt = V * rip / dI;
    const Q = Array.from({ length: 421 }, (_, i) => 1e4 * (1e5) ** (i / 420)), W = Q.map(q => [q, Z(q)]);
    const pk = W.filter(p => p[0] > 3e6 && p[0] < 2.5e8).reduce((a, b) => b[1] > a[1] ? b : a), mO = v => v * 1e3;
    const bandL = W.find(p => p[0] > 3e6 && p[1] > Zt), bandR = W.filter(p => p[0] < 2.5e8 && p[1] > Zt && p[0] > pk[0]).pop();
    f.title(`One peak at ${(pk[0] / 1e6).toFixed(0)} MHz breaks a ${mO(Zt).toFixed(0)} mΩ budget`, 'impedance the CPU sees when it looks back at its 0.9 V supply; computed from the parts below, not measured');
    const x = log10(1e4, 1e9, 84, 1072), y = log10(1e-3, 1, 478, 112), clip = p => p.filter(([, v]) => v <= 1.0 && v >= 1e-3).map(([q, v]) => [x(q), y(v)]);
    [1e-3, 1e-2, 1e-1, 1].forEach((v, d) => { f.line(84, y(v), 1072, y(v), { tone: 'line', w: 0.9 }); f.text(74, y(v) + 4.5, ['1 mΩ', '10 mΩ', '100 mΩ', '1 Ω'][d], { size: 12.5, fill: C.mut, anchor: 'end' }); if (d < 3) for (let k = 2; k < 10; k++) f.line(84, y(v * k), 1072, y(v * k), { tone: C.zone2, w: 0.6 }); });
    for (let d = 4; d < 9; d++) { f.line(x(10 ** d), 112, x(10 ** d), 478, { tone: 'line', w: 0.9 }); }
    f.axisX(478, 84, 1072, x, [[1e4, '10 kHz'], [1e5, '100 kHz'], [1e6, '1 MHz'], [1e7, '10 MHz'], [1e8, '100 MHz'], [1e9, '1 GHz']]);
    G.forEach(g => trace(f, clip(Q.map(q => [q, abs(z(g, q))])), { tone: 'gray', w: 1.3 }));
    f.line(84, y(Zt), 1072, y(Zt), { tone: 'ink', w: 1.8 }); f.pill(92, y(Zt), `target ${mO(Zt).toFixed(1)} mΩ`, { anchor: 'start', tone: 'ink' });
    // 超过目标的那一块
    const hill = W.filter(p => p[0] >= bandL[0] && p[0] <= bandR[0]).map(([q, v]) => [x(q), y(v)]);
    trace(f, clip(W), { tone: 'ink', w: 3 });
    f.poly([[hill[0][0], y(Zt)], ...hill, [hill[hill.length - 1][0], y(Zt)]], { close: true, fill: C.tint }); trace(f, hill, { tone: 'blue', w: 3.6 }); f.line(hill[0][0], y(Zt), hill[hill.length - 1][0], y(Zt), { tone: 'ink', w: 1.8 });
    f.rect(x(pk[0]) - 66, y(pk[1]) - 62, 132, 54, { r: 10, fill: C.white }); f.text(x(pk[0]), y(pk[1]) - 34, `${mO(pk[1]).toFixed(0)} mΩ`, { size: 28, weight: 600, fill: C.blue, anchor: 'middle' }); f.text(x(pk[0]), y(pk[1]) - 14, `${(pk[1] / Zt).toFixed(1)}× the target`, { size: 13, weight: 500, anchor: 'middle' });
    // 每一段谁在撑着
    const cards = [['Regulator', 'control loop', '1.2 mΩ, 3 nH'], ['Bulk', '2 × 47 µF', '4 mΩ, 1.0 nH each'], ['Ceramic', '12 × 2.2 µF', '12 mΩ, 0.55 nH each'], ['Package and die', '60 nF', '8 mΩ, 3 pH']];
    const at = [[1e4, 2.6e5], [2.6e5, 1.5e6], [1.5e6, pk[0]], [pk[0], 1e9]];
    cards.forEach(([a, b, c], i) => { const x0 = x(at[i][0]) + 3, x1 = x(at[i][1]) - 3; f.rect(x0, 510, x1 - x0, 72, { r: 12, fill: C.zone, box: 1 }); f.text(x0 + 14, 533, a, { size: 13.5, weight: 600 }); f.text(x0 + 14, 552, b, { size: 12.5 }); f.text(x0 + 14, 570, c, { size: 12.5, fill: C.mut }); });
    f.foot(`Target = 0.9 V × 5% ÷ ${dI.toFixed(1)} A load step. More ceramics move the hill but do not remove it; lower inductance does: more vias, shorter ones, right under the chip.`);
  },
},
{
  name: 'signal-chain', w: 1120, h: 660,
  aria: 'Signal chain of a laser dust sensor in six stages from scattered light to the number on screen, with the waveform at every stage, one small particle traced in {accent}, and the noise added per stage below',
  tag: { en: 'Signal chain · one particle to one number', zh: '信号链 · 一颗灰尘怎么变成一个数' },
  cap: { en: 'The same 2 ms in every box, computed once and passed along. The {accent} pulse is one 0.3 µm particle, the smallest the sensor must see. Under each stage: how much noise it adds and how much there is in total so far.', zh: '每个格子里是同一段 2 毫秒，算一次，一级一级往后传。{强调}色那个小鼓包是一颗 0.3 微米的颗粒，传感器至少要看得见它。每一级下面写着它加了多少噪声，累计到多少。' },
  draw(f) {
    const q = 1.602e-19, kT = 4.14e-21, B = 40e3, Ib = 50e-9, Rf = 1e6, Rng = rng(29), g = gauss(Rng);
    // 折算到输入端的噪声电流,pA 有效值
    const shot = Math.sqrt(2 * q * Ib * B) * 1e12, res = Math.sqrt(4 * kT * B / Rf) * 1e12, amp = 12, adc = 3.3 / 4096 / Math.sqrt(12) / 10 / Rf * 1e12;
    const run = [shot, Math.hypot(shot, res, amp), Math.hypot(shot, res, amp, adc)], AVG = 8, after = run[2] / Math.sqrt(AVG), small = 260, wid = 0.09;
    // 平均 8 个采样会把峰削低一点,信噪比按削过的峰算
    const peak = small * sum(Array.from({ length: AVG }, (_, i) => Math.exp(-((((i - (AVG - 1) / 2) * 0.0125) / wid) ** 2)))) / AVG;
    f.title(`One 0.3 µm particle ends up ${(peak / after).toFixed(0)}× above the noise, because ${AVG} samples are averaged`, 'laser dust sensor: 50 nA of stray light, 40 kHz bandwidth, 1 MΩ, 12 bits after ×10; computed noise, one simulated 2 ms');
    const W = 166, G = 15.2, X = i => 24 + i * (W + G), N = 160, dt = 2 / N;
    // 颗粒:时间(ms)、峰值光电流(pA)
    const P = [[0.27, 1500], [0.62, small, 1], [0.98, 900], [1.33, 3100], [1.72, 640]], pulse = t => sum(P.map(([c, a]) => a * Math.exp(-(((t - c) / wid) ** 2))));
    const T = Array.from({ length: N + 1 }, (_, i) => i * dt), clean = T.map(pulse), n1 = clean.map(v => v + g() * run[0]), n2 = n1.map(v => v + g() * Math.hypot(res, amp)), lsb = 3.3 / 4096 / 10 / Rf * 1e12, n3 = n2.map(v => Math.round((v + 0) / lsb) * lsb), n4 = n3.map((_, i) => { const a = n3.slice(Math.max(0, i - 4), i + 4); return sum(a) / a.length; });
    const top = 296, bot = 408, names = [['Light', 'scattered by dust'], ['Photodiode', 'light to current'], ['Amplifier', 'current to voltage'], ['ADC', '12 bits, 80 kS/s'], ['Filter', `average of ${AVG}`], ['Screen', 'count, then convert']];
    names.forEach(([a, b], i) => { f.text(X(i), 104, a, { size: 16, weight: 600 }); f.text(X(i), 123, b, { size: 12.5, fill: C.mut }); if (i < 5) f.rect(X(i), top - 14, W, bot - top + 28, { r: 12, fill: C.zone }); });
    // ── 上排:每一级的符号
    const cy = 213, mid = i => X(i) + W / 2;
    { const x = X(0); f.rect(x, cy - 16, 34, 32, { r: 5, fill: C.ink }); f.text(x + 17, cy + 34, 'laser', { size: 12.5, fill: C.mut, anchor: 'middle' }); f.rect(x + 34, cy - 4, W - 40, 8, { fill: C.line });
      [[62, -26, 6], [84, 24, 4], [112, -34, 3.4], [134, 28, 7]].forEach(([a, b, r]) => f.circle(x + a, cy + b, r, { fill: C.rail })); f.circle(x + 96, cy, 5, { fill: C.blue }); f.path(`M${x + 100},${cy - 9} L${x + 124},${cy - 44} M${x + 106},${cy - 5} L${x + 142},${cy - 22}`, { tone: 'blue', w: 1.4 }); }
    const wire = (a, b, y = cy) => f.line(a, y, b, y, { tone: 'ink', w: 1.6 });
    { const x = X(1) + 70; S.diode(f, x, cy + 42, 'u', 64); wire(x, X(2) + 34, cy - 22); S.gnd(f, x, cy + 42); f.path(`M${x - 46},${cy - 14} l22,14 m-7,1 l7,-1 l-4,-6 M${x - 46},${cy + 4} l22,14 m-7,1 l7,-1 l-4,-6`, { tone: 'blue', w: 1.5 }); }
    { const x = X(2) + 58; S.amp(f, x, cy - 12, 52, 56); f.text(x + 7, cy - 18, '−', { size: 15, weight: 600 }); f.text(x + 6, cy + 9, '+', { size: 14, weight: 600 }); wire(X(2) + 34, x, cy - 22); wire(x + 52, X(3) + 32, cy - 12); wire(x - 16, x, cy + 4); f.line(x - 16, cy + 4, x - 16, cy + 22, { tone: 'ink', w: 1.6 }); S.gnd(f, x - 16, cy + 22);
      f.path(`M${x - 14},${cy - 22} V${cy - 56} M${x + 68},${cy - 12} V${cy - 56}`, { tone: 'ink', w: 1.6 }); S.res(f, x - 14, cy - 56, 'r', 82); S.dot(f, x - 14, cy - 22); S.dot(f, x + 68, cy - 12); f.text(x + 27, cy - 68, '1 MΩ', { size: 12.5, fill: C.mut, anchor: 'middle' }); }
    S.amp(f, X(2) + 142, cy - 12, 34, 38); f.text(X(2) + 156, cy - 40, '×10', { size: 12.5, fill: C.mut, anchor: 'middle' });
    { const x = X(3) + 32; f.path(`M${x},${cy - 12} L${x + 18},${cy - 38} H${x + 98} V${cy + 14} H${x + 18} Z`, { fill: C.white, tone: 'ink', w: 1.6 }); f.text(x + 56, cy - 7, 'ADC', { size: 14, weight: 600, anchor: 'middle' }); f.path(`M${x + 98},${cy - 16} H${X(4) + 30} M${x + 98},${cy - 8} H${X(4) + 30}`, { tone: 'ink', w: 1.6 }); f.path(`M${x + 114},${cy - 3} l8,-18`, { tone: 'ink', w: 1.4 }); f.text(x + 118, cy + 14, '12', { size: 12.5, fill: C.mut, anchor: 'middle' }); }
    { const x = X(4) + 30; f.rect(x, cy - 40, 100, 56, { r: 6, fill: C.white, stroke: C.ink, sw: 1.6 }); f.text(x + 22, cy - 5, 'Σ', { size: 24, weight: 500, anchor: 'middle' }); f.text(x + 62, cy - 7, '÷ 8', { size: 15, weight: 600, anchor: 'middle' }); f.path(`M${x + 100},${cy - 16} H${X(5) + 8} M${x + 100},${cy - 8} H${X(5) + 8}`, { tone: 'ink', w: 1.6 }); }
    // 屏幕
    { const x = X(5) + 8, w = W - 8; f.rect(x, cy - 62, w, 100, { r: 11, fill: C.white, stroke: C.rail, sw: 1.5 }); f.rect(x + 6, cy - 56, w - 12, 88, { r: 6, fill: C.ink }); f.text(x + 18, cy - 34, 'PM2.5', { size: 13, fill: C.darkmut }); f.text(x + 16, cy + 14, '12', { size: 42, weight: 600, fill: C.white }); f.text(x + 70, cy + 14, 'µg/m³', { size: 13, fill: C.darkmut }); }
    // ── 下排:同一段 2 ms
    const xs = i => linear(0, 2, X(i) + 8, X(i) + W - 8), y = linear(-160, 3300, bot, top), y4 = y, hit = t => Math.abs(t - 0.62) < 0.19;
    const draw = (i, v, o = {}) => { const s = xs(i), p = T.map((t, k) => [s(t), y(v[k])]); trace(f, p, { tone: 'ink', w: 1.4, ...o }); trace(f, p.filter((_, k) => hit(T[k])), { tone: 'blue', w: 2.4 }); };
    draw(0, clean, { w: 1.8 }); draw(1, n1); draw(2, n2);
    { const s = xs(3); T.forEach((t, k) => { if (k % 2) return; f.line(s(t), y(0), s(t), y(n3[k]), { tone: hit(t) ? 'blue' : 'ink', w: 1.1 }); }); }
    draw(4, n4, { w: 1.8 }); const th = 100; f.line(X(4) + 8, y(th), X(4) + W - 8, y(th), { tone: 'mut', w: 1 });
    // 第六格:超过门限的计数
    f.text(X(5) + 8, top + 8, `${P.length} pulses`, { size: 22, weight: 600 }); f.text(X(5) + 8, top + 30, 'over the threshold in 2 ms', { size: 12.5, fill: C.mut }); P.forEach(([, a, b], i) => { const r = 3 + 6.5 * (a / 3100) ** 0.5; f.circle(X(5) + 20 + i * 31, top + 64, r, { fill: b ? C.blue : C.ink }); }); f.para(X(5) + 8, top + 98, W - 8, 'height gives size, count gives how many', { size: 12.5, fill: C.mut, lh: 17 });
    // ── 噪声预算
    const by = 612, k = 2.5; f.text(24, 460, 'Noise, as if it all came in at the photodiode', { size: 14, weight: 600 }); f.text(1096, 460, 'pA, root mean square', { size: 12.5, fill: C.mut, anchor: 'end' });
    f.line(24, by, 1096, by, { tone: 'gray', w: 1.2 });
    const col3 = (i, base, tot, l1, l2) => { const x = X(i) + 8, w = 54; if (base) f.rect(x, by - base * k, w, base * k, { fill: C.line }); f.rect(x, by - tot * k, w, (tot - base) * k, { fill: C.ink }); f.text(x + w + 10, by - tot * k + 13, tot.toFixed(0), { size: 20, weight: 600 }); f.text(x + w + 10, by - tot * k + 31, l1, { size: 12.5 }); if (l2) f.text(x + w + 10, by - tot * k + 47, l2, { size: 12.5, fill: C.mut }); };
    f.text(X(0) + 8, by - 34, 'the particle', { size: 12.5, fill: C.mut }); f.text(X(0) + 8, by - 12, `${small} pA`, { size: 20, weight: 600, fill: C.blue });
    col3(1, 0, run[0], `shot noise`, 'of stray light'); col3(2, run[0], run[1], `${res.toFixed(0)} resistor`, `${amp} op-amp`); col3(3, run[1], run[2], `${adc.toFixed(0)} rounding`, 'to 12 bits');
    { const x = X(4) + 8; f.rect(x, by - after * k, 54, after * k, { fill: C.ink }); f.path(`M${x},${by - run[2] * k} h54`, { tone: 'gray', w: 1.4, dash: '4 4' }); f.text(x + 64, by - after * k + 13, after.toFixed(0), { size: 20, weight: 600 }); f.text(x + 64, by - after * k - 8, `÷ √${AVG}`, { size: 12.5, fill: C.mut }); }
    f.text(X(5) + 8, by - 58, `${(peak / after).toFixed(0)}×`, { size: 40, weight: 600 }); f.text(X(5) + 8, by - 34, `${peak.toFixed(0)} pA over ${after.toFixed(0)},`, { size: 12.5 }); f.text(X(5) + 8, by - 17, `${(small / run[2]).toFixed(1)}× before the filter`, { size: 12.5, fill: C.mut });
    f.foot('Averaging works only because one particle lasts longer than eight samples. A faster fan would shorten the pulse and take that away.', { y: 642 });
  },
},
{
  name: 'bringup-ladder', w: 1120, h: 704,
  aria: 'Nine steps of a first power-on in order, each with the expected reading, the reason to stop and the supply current; the first power-on with a 200 mA limit is {accent}',
  tag: { en: 'Bring-up ladder · first power-on', zh: '新板上电九步 · 每步看什么' },
  cap: { en: 'Go down one rung at a time and stop at the first one that does not match. The bars on the right are what the bench supply shows: a healthy board climbs the same stairs every time, so the current alone tells you roughly how far it got.', zh: '一级一级往下走，哪一级对不上就停在哪一级。右边的横条是稳压电源上的读数：好板子每次都走同样的台阶，光看电流就大概知道它走到了哪一步。' },
  draw(f) {
    f.title('Boards burn at step 3, so two checks come before it', 'first power-on of a new main board from a 5 V bench supply; expected values for the desk air monitor');
    const R = [
      ['eye', 'Look', 'microscope, both sides', 'pin 1 marks all agree', 'a bridge, or a turned part', 0],
      ['ohm', 'Ohms to ground', 'every rail, supply unplugged', '> 30 Ω CPU, > 1 kΩ 3.3 V', 'any rail reads below 10 Ω', 0],
      ['bolt', 'Power on', 'supply at 5.00 V, limit 200 mA', 'about 25 mA, then steady', 'the limit lamp comes on', 25],
      ['chart', 'Rails', 'voltmeter on the test pads', '0.90, 1.10, 1.80, 3.30 V', 'one is more than 5% off', 38],
      ['clock', 'Clocks', 'scope, low-capacitance probe', '24.000 MHz, 32.768 kHz', '24 MHz still flat at 10 ms', 42],
      ['refresh', 'Reset', 'RESET_N against the last rail', 'rises once, 10 ms later', 'it pulses: watchdog', 55],
      ['terminal', 'First character', 'UART at 115,200 baud', 'text within 100 ms', 'silence, or wrong letters', 140],
      ['memory', 'DRAM', 'training, then all 2 GB', '0 errors in a full pass', 'the same bit fails twice', 310],
      ['disk', 'Storage', 'eMMC ID, then boot from it', 'a login prompt', 'CRC errors at 200 MHz', 340]];
    const y0 = 122, rh = 57, Y = i => y0 + i * rh + rh / 2 + (i > 1 ? 20 : 0), X = linear(0, 360, 880, 1042);
    [['what you do', 104], ['what you should see', 372], ['stop if', 612], ['supply current', 880]].forEach(([t, x]) => f.text(x, 106, t, { size: 12.5, fill: C.mut }));
    f.line(40, Y(0), 40, Y(8), { tone: 'gray', w: 2 });
    // 通电前后的分界
    const yb = (Y(1) + Y(2)) / 2; f.rect(24, Y(2) - rh / 2 + 2, 1072, rh - 4, { r: 14, fill: C.tint });
    f.line(72, yb - 0, 1096, yb, { tone: 'ink', w: 1.4 }); f.pill(1096, yb, 'power stays off above this line', { tone: 'ink', anchor: 'end' });
    // 电流台阶
    const st = []; R.forEach((r, i) => { if (i < 2) return; const a = i === 2 ? yb + 12 : Y(i) - rh / 2; st.push([X(r[5]), a], [X(r[5]), Y(i) + rh / 2]); });
    f.path(`M${X(0)},${Y(0) - 20} V${Y(8) + 26}`, { tone: 'gray', w: 1.2 });
    R.forEach(([ic, t, w, e, s, mA], i) => {
      const y = Y(i), foc = i === 2; if (i && i !== 2 && i !== 3) f.line(72, y - rh / 2, 1096, y - rh / 2, { tone: 'line', w: 0.8 });
      f.badge(40, y, i + 1, { tone: foc ? 'blue' : 'ink', r: 13 });
      if (ic === 'ohm') f.text(82, y + 9, 'Ω', { size: 24, weight: 500, fill: C.mut, anchor: 'middle' }); else f.icon(ic, 70, y - 12, { tone: foc ? 'blue' : 'mut' });
      f.text(104, y - 3, t, { size: 15, weight: 600 }); f.text(104, y + 16, w, { size: 12.5, fill: C.mut });
      f.text(372, y + 5, e, { size: 14, weight: 600 }); f.text(612, y + 5, s, { size: 13.5 });
      if (mA) f.rect(X(0), y - 11, X(mA) - X(0), 22, { fill: foc ? C.blue : C.ink }); f.text(X(mA) + 8, y + 5, mA ? `${mA} mA` : 'none', { size: 13.5, weight: mA ? 600 : 400, fill: foc ? C.blue : mA ? C.ink : C.mut });
    });
    f.path(`M${X(200)},${Y(2) - 20} V${Y(5) + 20}`, { tone: 'mut', w: 1.2 }); f.text(X(200) + 7, Y(3) + 5, 'limit 200 mA', { size: 12.5, fill: C.mut });
    f.text(1096, Y(6) + 5, 'limit now 1 A', { size: 12.5, fill: C.mut, anchor: 'end' });
    f.foot('Write every reading down on the first board. The second one goes faster, because there is a number to compare with.', { y: 684 });
  },
},
{
  name: 'pin-mux', w: 1120, h: 660,
  aria: 'Nine pads of a processor with four alternate functions each; two sensors want the same pads, and moving the UART two pairs down, in {accent}, lets both keep their bus',
  tag: { en: 'Pin mux · two functions, one pad', zh: '引脚复用 · 两个功能抢一个脚' },
  cap: { en: 'One row is one physical pad, and it can only be one thing at a time. The filled cell is the choice. The dashed cells are what the laser sensor wanted first and could not have, and the {accent} ones are where it went. The strip at the bottom is the same table as the register sees it.', zh: '一行是一个实实在在的焊盘，同一时间只能当一样东西用，填实的格子就是选中的功能。虚线格是激光传感器原来想用、但被占了的位置，{强调}色是它最后去的地方。最下面一条是同一张表在寄存器里的样子。' },
  draw(f) {
    f.title('The laser sensor moves to PA4 and PA5, and both sensors keep their bus', 'main SoC, first nine pads of port A; every pad carries one of four functions, the filled cell is selected');
    const P = [['G21', ['GPIO', 'I2C1_SCL', 'UART3_TX', 'PWM2'], 1], ['G20', ['GPIO', 'I2C1_SDA', 'UART3_RX', 'PWM3'], 1], ['H21', ['GPIO', 'SPI1_CLK', 'CAN0_TX', 'PWM4'], 0], ['H20', ['GPIO', 'SPI1_MOSI', 'CAN0_RX', 'PWM5'], 3], ['J22', ['GPIO', 'SPI1_CS0', 'UART3_TX', 'none'], 2], ['J21', ['GPIO', 'SPI1_MISO', 'UART3_RX', 'none'], 2], ['K20', ['GPIO', 'I2S1_BCLK', 'SPI2_CLK', 'PWM6'], 1], ['K19', ['GPIO', 'I2S1_LRCK', 'SPI2_MOSI', 'PWM7'], 1], ['L21', ['GPIO', 'I2S1_SDO', 'SPI2_MISO', 'none'], 1]];
    const y0 = 124, rh = 45, Y = i => y0 + i * rh + rh / 2, cx = i => 270 + i * 134, cw = 112;
    ['0', '1', '2', '3'].forEach((n, i) => f.text(cx(i) + cw / 2, 110, `function ${n}`, { size: 12.5, fill: C.mut, anchor: 'middle' })); f.text(846, 110, 'wired to', { size: 12.5, fill: C.mut }); f.text(214, 110, 'ball', { size: 12.5, fill: C.mut, anchor: 'middle' });
    // 芯片边
    const H = P.length * rh; f.path(`M24,${y0 - 4} H160 a10,10 0 0 1 10,10 V${y0 + H - 6} a10,10 0 0 1 -10,10 H24 Z`, { fill: C.ink }); f.text(44, y0 + H / 2 + 2, 'SoC', { size: 24, weight: 600, fill: C.white }); f.text(44, y0 + H / 2 + 24, 'port A', { size: 13, fill: C.darkmut });
    P.forEach(([ball, fn, sel], i) => {
      const y = Y(i), moved = i === 4 || i === 5; f.text(150, y + 5, `PA${i}`, { size: 14, weight: 600, fill: C.white, anchor: 'end' });
      f.rect(163, y - 8, 16, 16, { r: 3, fill: moved ? C.blue : C.white, stroke: moved ? C.blue : C.ink, sw: 1.6 }); f.text(214, y + 5, ball, { size: 12.5, fill: C.mut, anchor: 'middle' });
      if (i) f.line(196, y - rh / 2, 800, y - rh / 2, { tone: 'line', w: 0.8 });
      fn.forEach((n, j) => { const x = cx(j), on = j === sel, lost = j === 2 && i < 2;
        if (on) f.rect(x, y - 15, cw, 30, { r: 8, fill: moved ? C.blue : C[{ I2C: 'teal', UAR: 'sand', I2S: 'plum', PWM: 'clay', SPI: 'mist' }[n.slice(0, 3)] || 'sage'], box: 1 }); else if (lost) f.rect(x, y - 15, cw, 30, { r: 8, fill: C.white, stroke: C.mut, sw: 1.3, dash: '4 4', box: 1 });
        if (n === 'none') f.mark(x + cw / 2, y, 'dash'); else f.text(x + cw / 2, y + 4.8, n, { size: 13, weight: on ? 600 : 400, fill: on ? C.white : lost ? C.ink : C.mut, anchor: 'middle' }); });
    });
    // 搬家:走第 2、3 列之间的空当
    const gx = cx(2) + cw + 11; [[0, 4, 0], [1, 5, 0]].forEach(([a, b], k) => { if (k) return; f.arrow([[cx(2) + cw + 1, (Y(0) + Y(1)) / 2], [gx, (Y(0) + Y(1)) / 2], [gx, (Y(4) + Y(5)) / 2], [cx(2) + cw + 2, (Y(4) + Y(5)) / 2]], { tone: 'blue', w: 2.2, r: 8 }); });
    // 外设
    const D = [[0, 1, 'CO₂, humidity', 'I2C at 400 kHz'], [2, 2, 'Touch interrupt', null], [3, 3, 'Fan speed', null], [4, 5, 'Laser dust sensor', 'UART at 9,600 baud'], [6, 8, 'Speaker amp', '48 kHz, three wires']];
    D.forEach(([a, b, t, s]) => { const foc = a === 4, ya = Y(a) - 15, h = Y(b) - Y(a) + 30; for (let i = a; i <= b; i++) f.line(812, Y(i), 846, Y(i), { tone: foc ? 'blue' : 'gray', w: foc ? 2.2 : 1.6 }); f.rect(846, ya, 250, h, { r: 10, fill: C.white, stroke: foc ? C.blue : C.rail, sw: foc ? 2 : 1.3, box: 1 }); const m = ya + h / 2; f.text(864, s ? m - 2 : m + 5, t, { size: 14, weight: 600 }); if (s) f.text(864, m + 17, s, { size: 12.5, fill: C.mut }); });
    // 寄存器:每个焊盘 4 位,PA7 在最左
    const nib = P.slice(0, 8).map(p => p[2]).reverse(), hex = '0x' + nib.map(v => v.toString(16)).join('').toUpperCase(), ry = 566, rx = 270, nw = 62;
    f.text(24, ry + 17, 'Select register, PA0 to PA7', { size: 14, weight: 600 }); f.text(24, ry + 37, 'four bits per pad, PA7 first', { size: 12.5, fill: C.mut });
    nib.forEach((v, i) => { const pad = 7 - i, b = pad === 4 || pad === 5; f.rect(rx + i * nw, ry, nw - 4, 34, { r: 6, fill: b ? C.blue : C.zone }); f.text(rx + i * nw + (nw - 4) / 2, ry + 23, v.toString(2).padStart(4, '0'), { size: 14, mono: true, weight: b ? 600 : 400, fill: b ? C.white : C.ink, anchor: 'middle' }); f.text(rx + i * nw + (nw - 4) / 2, ry + 54, `PA${pad}`, { size: 12.5, fill: b ? C.ink : C.mut, weight: b ? 600 : 400, anchor: 'middle' }); });
    f.text(rx + 8 * nw + 16, ry + 25, `= ${hex}`, { size: 20, weight: 600, mono: true });
    f.text(1096, ry + 17, 'the cost: SPI1 is', { size: 12.5, fill: C.mut, anchor: 'end' }); f.text(1096, ry + 34, 'gone, unused here', { size: 12.5, fill: C.mut, anchor: 'end' });
  },
},
];
