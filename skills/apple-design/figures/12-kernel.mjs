// 内核和现场:地址、结构体、调用栈、时间线、终端。事实沿用早先手画的那一版,画面重画。
import { existsSync, readFileSync } from 'node:fs';
import { C, tw, linear } from '../scripts/figkit.mjs';

const R = v => Math.round(v * 10) / 10;
const code = (f, x, y, s, o = {}) => f.text(x, y, s, { mono: true, size: 13, ...o });
const cw = (s, size = 13) => tw(s, size, 400, true);
/** 地址写成四位一组:0x4_4000_0000。 */
const hx = (v, n = 8) => '0x' + v.toString(16).toUpperCase().padStart(n, '0').replace(/\B(?=(.{4})+$)/g, '_');
const GiB = 2 ** 30, MiB = 2 ** 20;
/** 固定种子的随机数,每次重画都一样。 */
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** 粗一点的连线:箭头跟着线粗长大(f.arrow 的箭头固定 7px,线一粗就看不见)。 */
const wire = (f, pts, o = {}) => { const { tone = 'ink', w = 1.8, r = 12, dash } = o, k = 5 + w * 1.9, [px, py] = pts.at(-2), [x, y] = pts.at(-1), a = Math.atan2(y - py, x - px), q = (d, s) => [x - Math.cos(a) * d - Math.sin(a) * s, y - Math.sin(a) * d + Math.cos(a) * s]; f.arrow([...pts.slice(0, -1), q(k * .8, 0)], { tone, w, r, dash, head: false }); return f.path(`M${R(x)},${R(y)} L${q(k, k * .5).map(R)} L${q(k, -k * .5).map(R)} Z`, { fill: tone }); };
/** 右上角折了一角的纸:文件。 */
const sheet = (f, x, y, w, h, o = {}) => { const k = o.fold ?? 22; f.path(`M${x},${y} H${x + w - k} L${x + w},${y + k} V${y + h} H${x} Z`, { fill: o.fill || C.white, tone: o.tone || 'rail', w: o.w || 1.4, dash: o.dash }); return f.path(`M${x + w - k},${y} V${y + k} H${x + w}`, { tone: o.tone || 'rail', w: o.w || 1.4, dash: o.dash }); };

export default [
{
  name: 'address-map', w: 1120, h: 650,
  aria: 'Two address rulers at one scale, low addresses at the bottom. The memory module holds sixteen gigabytes in one run. In the system map, devices answer between three and four gigabytes, so the gigabyte of memory at that place is given a second address range starting at sixteen gigabytes, drawn as one curved {accent} band',
  tag: { en: 'Vertical address map · one range remapped', zh: '纵向地址映射 · 有一段换了地址' },
  cap: { en: 'Both rulers use the same scale, one slab per GiB. A range that keeps its address runs straight across; the one that moved has to bend, so the eye finds it without a legend. Leader lines point at boundaries, because a boundary is an address and a region is not.', zh: '两根尺子同一个比例，一格 1 GiB。地址没变的那几段是平着过去的，换了地址的那一段只能拐弯，不看图例也找得到。引线指的是边界，因为边界才是一个地址，一段区域不是。' },
  draw(f) {
    const TOLUD = 3 * GiB, HOLE = 4 * GiB, BASE = 16 * GiB, TOUUD = BASE + (HOLE - TOLUD), TOP = 256 * GiB, TOM = 16 * GiB;
    const k = 25, y0 = 612, y = a => y0 - a / GiB * k, L = 238, LW = 158, M = 674, MW = 170, Lr = L + LW;
    f.title('The gigabyte behind the device hole comes back at 16 GiB', 'a PC with 16 GiB of memory, one slab per GiB, low addresses at the bottom');
    // 直通的两段:平着的带子
    const band = (a, b) => f.rect(Lr, y(b), M - Lr, (b - a) / GiB * k - 1, { fill: 'tealT' }); band(0, TOLUD); band(HOLE, BASE);
    // 系统这一侧
    const slabs = (x, w, a, b, fill) => { for (let g = a / GiB; g < b / GiB; g++) f.rect(x, y((g + 1) * GiB), w, k - 1, { r: 2, fill }); };
    slabs(L, LW, 0, TOLUD, 'teal'); slabs(L, LW, HOLE, BASE, 'teal');
    const dev = f.hatch({ tone: C.sandD, gap: 8, w: 1, bg: C.sandT, key: 'dev' });
    f.rect(L, y(HOLE), LW, k - 1, { r: 2, fill: dev }); f.rect(L, y(BASE + GiB), LW, k - 1, { r: 2, fill: 'blue' });
    const zz = Array.from({ length: 9 }, (_, i) => [L + i * LW / 8, 136 + (i % 2 ? 6 : 0)]), pt = p => p.map(q => q.map(R).join(',')).join(' L');
    f.path(`M${L},106 H${Lr} L${pt([...zz].reverse())} Z`, { fill: dev }); f.path(`M${pt(zz.map(([a, b]) => [a, b + 7]))} V${y(TOUUD) - 1} H${L} Z`, { fill: dev });
    const mid = L + LW / 2, on = (g, t, o = {}) => f.text(mid, y(g * GiB) + k / 2 + 4.4, t, { size: 14, weight: 600, anchor: 'middle', ...o });
    f.pill(mid, 122, '64-bit PCIe BARs', { tone: C.white, size: 13, h: 21, pad: 9 }); f.pill(mid, y(4 * GiB) + 12, 'MMIO hole', { tone: C.white, size: 13, h: 19, pad: 9 });
    on(17, 'memory again', { fill: C.white }); on(11, 'memory', { size: 16 }); on(10, '12 GiB', { weight: 400 }); on(2, 'memory', { size: 16 }); on(1, '3 GiB', { weight: 400 });
    // 边界的名字和地址
    const edge = (a, name, yy = y(a)) => { f.line(L - 8, yy - .5, L - 1, yy - .5, { tone: 'ink', w: 1.2 }); f.text(24, yy + 4, name, { size: 13, weight: 600 }); code(f, L - 13, yy + 4, hx(a), { size: 12.5, anchor: 'end' }); };
    edge(TOP, '', 106); edge(TOUUD, 'TOUUD'); edge(BASE, 'REMAPBASE'); edge(HOLE, '4 GiB'); edge(TOLUD, 'TOLUD'); edge(0, '');
    f.text(24, 110, 'top', { size: 13, fill: C.mut }); f.text(24, y(0) + 4, 'bottom', { size: 13, fill: C.mut });
    f.text(mid, 95, 'What the CPU sends out', { size: 14, weight: 600, anchor: 'middle' });
    // 内存条:竖着放,金手指在右边
    const px = M - 12, pw = MW + 40, py = y(TOM) - 12, ph = y0 - py + 12;
    f.rect(px, py, pw, ph, { r: 5, fill: 'pcb' }); for (let i = 0; i < 8; i++) f.rect(M - 6, y(TOM) + 6 + i * 50, MW + 12, 38, { r: 3, fill: 'silicon' });
    for (let i = 0; i < 48; i++) if (Math.abs(i - 27) > 1) f.rect(px + pw - 9, py + 9 + i * 8.5, 9, 5.6, { fill: 'gold' }); f.rect(px + pw - 9, py + 9 + 26.6 * 8.5, 10, 11, { fill: C.page });
    f.rect(M, y(TOM) - 2, MW, y0 - y(TOM) + 3, { r: 2, fill: 'white' });
    slabs(M + 2, MW - 4, 0, TOLUD, 'tealT'); slabs(M + 2, MW - 4, HOLE, BASE, 'tealT');
    // 换了地址的那一段
    const a0 = y(HOLE), a1 = y(TOLUD) - 1, b0 = y(TOUUD), b1 = y(BASE) - 1, c1 = M - 124, c2 = Lr + 124;
    f.path(`M${M},${a0} C${c1},${a0} ${c2},${b0} ${Lr},${b0} V${b1} C${c2},${b1} ${c1},${a1} ${M},${a1} Z`, { fill: 'blue' });
    f.rect(M, a0, MW, k - 1, { fill: 'blue' });
    const mm = M + MW / 2, onM = (g, t, o = {}) => f.text(mm, y(g * GiB) + k / 2 + 4.4, t, { size: 14, weight: 600, anchor: 'middle', ...o });
    onM(4, 'the fourth GiB', { fill: C.white }); onM(11, 'memory', { size: 16 }); onM(10, 'keeps its address', { weight: 400 }); onM(2, 'memory', { size: 16 }); onM(1, 'keeps its address', { weight: 400 });
    f.text(mm + 4, py - 10, 'What the memory module has', { size: 14, weight: 600, anchor: 'middle' });
    f.text(Lr + 12, y(HOLE) + k / 2 + 4, 'APIC, flash, PCI answer here', { size: 13, weight: 500, fill: C.sandD });
    const rx = px + pw + 14, tick = (a, t) => { f.line(px + pw + 2, y(a) - .5, px + pw + 9, y(a) - .5, { tone: 'ink', w: 1.2 }); f.text(rx, y(a) + 4, t, { size: 13, weight: 600 }); };
    tick(TOM, 'TOM, 16 GiB'); tick(HOLE, '4 GiB'); tick(TOLUD, '3 GiB'); tick(0, '0');
    // 一个地址走一遍
    const at = BASE + 256 * MiB, to = at - BASE + TOLUD, X = 1096, Y = 316; f.text(X, Y - 44, 'One address, worked out', { size: 14, weight: 600, anchor: 'end' });
    [[hx(at), 'the CPU asks for', ''], [hx(BASE), 'minus REMAPBASE', '−'], [hx(TOLUD), 'plus TOLUD', '+']].forEach(([v, w, s], i) => { code(f, X, Y + i * 42, s + ' ' + v, { size: 14, anchor: 'end' }); f.text(X, Y + 17 + i * 42, w, { size: 12.5, fill: C.mut, anchor: 'end' }); });
    f.line(X - 150, Y + 114, X, Y + 114, { tone: 'ink', w: 1.2 }); code(f, X, Y + 138, hx(to), { size: 16, weight: 600, anchor: 'end' }); f.text(X, Y + 157, 'inside the module', { size: 12.5, fill: C.mut, anchor: 'end' });
  },
},
{
  name: 'struct-graph', w: 1120, h: 676,
  aria: 'task_struct, mm_struct, a maple tree and the process address space drawn to scale, with a file below. Three {accent} cables, each starting in the field that holds the pointer, lead from task_struct to the file mapped at one address',
  tag: { en: 'Pointer graph · follow the fields', zh: '结构体指针图 · 顺着字段走' },
  cap: { en: 'Every cable starts in the field that holds the pointer, never at the edge of the box. The bar is the address space itself: the code, the data and the stack at their true sizes, and the other 39 mappings as slivers. Field names follow Linux 6.6; rows are in reading order.', zh: '每根线都从存着指针的那个字段出来，不从框边上出来。中间那一条就是地址空间本身：代码、数据、栈三段按真实大小画，另外 39 段画成细条。字段名照 Linux 6.6，行的顺序是阅读顺序，不是偏移顺序。' },
  draw(f) {
    const KiB = 1024, V = [['code', 0x55661000, 0x55669000], ['data', 0x55669000, 0x5566b000], ['stack', 0x7ffd0000, 0x7ffd2000]], count = 42, ask = 0x55663000;
    f.title('It takes three hops from a process to the file behind an address', `which file is at ${hx(ask)}? example process with ${count} mappings, Linux 6.6 field names`);
    const card = (x, y, w, name, rows, hue, o = {}) => {
      const rh = 24, h = 34 + rows.length * rh + 8; f.rect(x, y, w, h, { r: 12, fill: C.white, shadow: true, stroke: C.edge }); f.path(`M${x},${y + 34} V${y + 12} a12,12 0 0 1 12,-12 H${x + w - 12} a12,12 0 0 1 12,12 V${y + 34} Z`, { fill: hue + 'T' });
      code(f, x + 16, y + 22.5, name, { size: 14, weight: 600, fill: C[hue + 'D'] });
      const at = {}; rows.forEach(([a, b, p], i) => { const cy = y + 34 + i * rh + rh / 2 + 4; at[a] = [x + w, cy]; code(f, x + 16, cy + 4.5, a, { weight: p === 2 ? 600 : 400 }); f.text(x + w - (p ? 22 : 16), cy + 4.5, b, { size: 12.5, fill: C.mut, anchor: 'end' }); });
      return { at, h, dots: () => rows.forEach(([a, , p]) => p && plug(at[a], p)) };
    };
    const plug = ([x, y], p) => f.circle(x, y, 6, { fill: C.white, stroke: p === 2 ? C.blue : C.rail, sw: 2 }).circle(x, y, 2.4, { fill: p === 2 ? C.blue : C.mut });
    const cable = (pts, on) => wire(f, pts, on ? { tone: 'blue', w: 3, r: 14 } : { tone: 'rail', w: 1.6 });
    const T = card(24, 92, 252, 'task_struct', [['pid', 'pid_t'], ['comm[16]', 'char'], ['mm', 'mm_struct *', 2], ['active_mm', 'mm_struct *', 1], ['files', 'files_struct *', 1]], 'plum');
    const mx = 440, MM = card(mx, 92, 268, 'mm_struct', [['mm_users', 'atomic_t'], ['pgd', 'page tables', 1], ['mmap_base', 'unsigned long'], ['mm_mt', 'maple_tree', 2], ['map_count', `int, ${count}`]], 'mist');
    // 地址空间:8 KiB = 132 px
    const k = 132 / (8 * KiB), sy = 356, sh = 112, x1 = 24, xe = [x1, x1 + (V[0][2] - V[0][1]) * k, 0], w0 = (V[0][2] - V[0][1]) * k, w1 = (V[1][2] - V[1][1]) * k, w2 = (V[2][2] - V[2][1]) * k, sx = 1096 - w2;
    const B = [[x1, w0], [x1 + w0, w1], [sx, w2]], gap0 = x1 + w0 + w1, gap = sx - gap0, n = count - V.length, rnd = rng(7), raw = Array.from({ length: n }, () => .4 + rnd() * 1.4), un = (gap - 14) / raw.reduce((a, b) => a + b, 0); let gx = gap0 + 7; const sl = raw.map(v => { const w = v * un, c = gx + w / 2; f.rect(gx + 1, sy, w - 2, sh, { r: 1.5, fill: C.zone2 }); gx += w; return c; });
    // 树:一根横梁,往下 42 根线
    const ty = 292, tx0 = B[0][0] + w0 / 2 - 44; sl.forEach(c => f.line(c, ty + 32, c, sy, { tone: 'line', w: 1 }));
    f.rect(tx0, ty, 1096 - tx0, 34, { r: 10, fill: C.mistT }); f.text(tx0 + 134, ty + 22, 'maple tree, sorted by address', { size: 13.5, weight: 600, fill: C.mistD });
    ['sage', 'sand', 'plum'].forEach((h, i) => { const [x, w] = B[i]; f.rect(x + 1, sy, w - 2, sh, { r: 6, fill: h }); });
    const drop = i => B[i][0] + B[i][1] / 2; [1, 2].forEach(i => cable([[drop(i), ty + 34], [drop(i), sy - 2]]));
    // 三段映射
    f.text(x1 + 18, sy + 28, 'code', { size: 17, weight: 600 }); code(f, x1 + 18, sy + 50, 'VM_READ|VM_EXEC', { size: 12.5 });
    f.text(B[1][0] + 8, sy + 28, 'data', { size: 17, weight: 600 }); code(f, B[1][0] + 7, sy + 50, 'VM_READ|', { size: 12.5 }); code(f, B[1][0] + 7, sy + 67, 'VM_WRITE', { size: 12.5 });
    f.text(sx + 10, sy + 28, 'stack', { size: 17, weight: 600 }); code(f, sx + 10, sy + 50, 'VM_GROWSDOWN', { size: 12.5 });
    f.pill(gap0 + gap / 2, sy + sh / 2, `${n} more`, { size: 13.5, h: 28, pad: 14 });
    [[x1, 'vm_start ' + hx(V[0][1]), undefined], [B[1][0], 'vm_end ' + hx(V[1][1]), 'middle'], [gap0, hx(V[1][2]), 'middle'], [sx, hx(V[2][1]), 'middle'], [1096, hx(V[2][2]), 'end']].forEach(([x, t, a]) => { f.line(x + (a === 'end' ? -1 : a ? 0 : 1), sy + sh, x + (a === 'end' ? -1 : a ? 0 : 1), sy + sh + 8, { tone: 'ink', w: 1.2 }); code(f, x, sy + sh + 23, t, { size: 12.5, anchor: a }); });
    // 问的那个地址
    const qx = x1 + (ask - V[0][1]) * k; f.pill(qx - 40, ty + 17, hx(ask), { tone: 'ink', mono: true, size: 13, h: 28 }); wire(f, [[qx, ty + 31], [qx, sy - 1]], { w: 1.6 });
    // 三跳
    const [ax, ay] = T.at.mm, [bx, by] = MM.at.mm_mt; cable([[ax, ay], [358, ay], [358, 109], [mx - 2, 109]], 1); cable([[bx, by], [bx + 42, by], [bx + 42, 270], [drop(0), 270], [drop(0), sy - 2]], 1);
    T.dots(); MM.dots();
    const vf = [204, sy + sh - 20], vo = [430, sy + sh - 20]; code(f, vf[0] - 14, vf[1] + 4.5, 'vm_file', { weight: 600, anchor: 'end' }); code(f, vo[0] - 14, vo[1] + 4.5, 'vm_ops', { anchor: 'end' });
    // 页表和别的指针
    const pg = MM.at.pgd; cable([pg, [790, pg[1]]]); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) f.rect(798 + q * 13, pg[1] - 25 + r * 13, 11, 11, { r: 2, fill: (r * 6 + q) % 5 === 1 ? C.mist : C.zone2 }); f.text(886, pg[1] + 5, 'page tables', { size: 13.5, fill: C.mut });
    // 文件和操作表
    const fy = 532; sheet(f, vf[0] - 116, fy, 232, 118, { tone: 'blue', w: 1.8 }); cable([vf, [vf[0], fy - 2]], 1); plug(vf, 2);
    code(f, vf[0] - 98, fy + 30, 'struct file', { size: 14, weight: 600 }); [['f_inode', 'inode *'], ['f_mapping', 'address_space *'], ['f_op', 'file_operations *']].forEach(([a, b], i) => { code(f, vf[0] - 98, fy + 56 + i * 21, a, { size: 12.5 }); f.text(vf[0] + 104, fy + 56 + i * 21, b, { size: 12.5, fill: C.mut, anchor: 'end' }); });
    const O = card(vo[0] - 56, fy, 292, 'vm_operations_struct', [['.fault', 'filemap_fault'], ['.map_pages', 'filemap_map_pages'], ['.open, .close', 'NULL']], 'sage'); cable([vo, [vo[0], fy - 2]]); plug(vo, 1);
    // 同一条路写成代码
    const cx = 712; f.rect(cx, fy, 384, O.h, { r: 12, fill: C.zone }); ['mm = task->mm;', `vma = find_vma(mm, 0x${ask.toString(16)});`, 'file = vma->vm_file;'].forEach((t, i) => { f.badge(cx + 26, fy + 26 + i * 31, i + 1, { r: 11 }); code(f, cx + 48, fy + 30.5 + i * 31, t, { size: 14, weight: 500 }); });
    [[358, 150], [bx + 42, 240], [vf[0], 491]].forEach(([x, y], i) => f.badge(x, y, i + 1, { r: 11 }));
  },
},
{
  name: 'call-stack', w: 1120, h: 664,
  aria: 'A kernel crash backtrace drawn as a stack of nine slabs, newest on top, each with a small bar showing how far into the function it was. The stack is torn between frame four and frame five; a second, smaller stack in {accent} on the right shows the thread that queued the work, joined to the tear by the work item',
  tag: { en: 'Call stack · where it stops being a call chain', zh: '调用栈 · 到哪一层就不是谁调谁了' },
  cap: { en: 'A stack answers “how did I get here” only inside one context. Below the tear are the frames every work item has under it, so they say nothing about this crash; the request came from the {accent} thread, which had already moved on. Bars are the +offset/size pairs, drawn to one scale.', zh: '调用栈只能回答同一个上下文里“怎么走到这的”。裂口下面那几层，每个工作项底下都一样，对这次崩溃什么也没说；请求是{强调}色那条线程提的，它早就走了。右边的小条是 +偏移/大小，全图一个比例。' },
  draw(f) {
    const F = [['qz_dsi_write_reg', 0x2c, 0x80, 'drm_quartz'], ['qz_panel_prepare', 0x64, 0x120, 'panel_quartz'], ['drm_panel_prepare', 0x28, 0x50], ['drm_atomic_helper_commit_modeset_enables', 0x2a8, 0x430], ['commit_tail', 0xa4, 0x180], ['process_one_work', 0x1d8, 0x430], ['worker_thread', 0x150, 0x460], ['kthread', 0x110, 0x11c], ['ret_from_fork', 0x10, 0x20]];
    const cut = 5, x0 = 24, W = 716, h = 38, st = 43, top = 146, tear = 60, y = i => top + i * st + (i >= cut ? tear : 0), hex = v => '0x' + v.toString(16);
    f.title('Whoever asked for this commit is not on the stack', 'one kernel crash, nine frames, newest on top; example driver, function names from the DRM core and the workqueue code');
    // 崩溃那一行
    f.rect(x0, 92, W, 40, { r: 9, fill: C.dark }); code(f, x0 + 18, 117, 'Unable to handle kernel NULL pointer dereference at 0x18', { size: 14, fill: C.darktext });
    const bx = 556, sc = 166 / Math.max(...F.map(q => q[2]));
    F.forEach(([n, a, b, mod], i) => {
      const hue = i < 2 ? 'sand' : i < cut ? 'teal' : 'zone2', yy = y(i), lip = hue === 'zone2' ? C.line : f.shade(hue, -.22), face = hue === 'zone2' ? C.zone2 : i ? f.mix(hue, C.white, .35) : hue;
      f.rect(x0, yy + 4, W, h, { r: 7, fill: lip }); f.rect(x0, yy, W, h, { r: 7, fill: face });
      f.text(x0 + 16, yy + 24, String(i), { size: 14, weight: 600 }); code(f, x0 + 40, yy + 24, n, { size: 13.5, weight: 600 });
      if (mod) f.pill(x0 + 40 + cw(n, 13.5) + 14, yy + h / 2, mod, { anchor: 'start', tone: C.white, mono: true, h: 22, pad: 9 });
      code(f, bx - 14, yy + 24, `+${hex(a)}/${hex(b)}`, { size: 12.5, anchor: 'end' });
      f.rect(bx, yy + 13, Math.max(8, b * sc), 12, { r: 2, fill: C.white }); f.rect(bx, yy + 13, Math.max(3, a * sc), 12, { r: 2, fill: i < cut ? C[(i < 2 ? 'sand' : 'teal') + 'D'] : C.mut });
    });
    // 裂口:上半截的下沿、下半截的上沿都是撕开的
    const ty = y(cut - 1) + h + 4, by = y(cut), tm = (ty + by) / 2, z = (a, s) => Array.from({ length: 31 }, (_, i) => `${R(x0 + i * W / 30)},${R(a + (i % 2 ? s : 0) * (1 + (i * 7 % 3) * .4))}`).join(' L');
    f.path(`M${z(ty + 8, 5)}`, { tone: 'rail', w: 1.4 }); f.path(`M${z(by - 12, 5)}`, { tone: 'rail', w: 1.4 });
    f.text(x0 + 16, tm + 4, 'a worker takes the next item off a queue', { size: 14, weight: 600 });
    // 右边:每段归谁
    const gx = x0 + W + 16, br = (a, b, t, s, hue) => { f.rect(gx, y(a), 4, y(b) + h + 4 - y(a), { r: 2, fill: hue }); f.text(gx + 18, y(a) + 17, t, { size: 15, weight: 600 }); f.para(gx + 18, y(a) + 37, 300, s, { size: 13, fill: C.mut, lh: 19 }); };
    br(0, 1, 'Two out-of-tree modules', `It died ${F[0][1]} bytes into a ${F[0][2]}-byte function; the dark part of each bar is how far it got.`, 'sand'); br(2, 4, 'DRM core', 'Carries the commit out, one step after another.', 'teal');
    // 提请求的那条线程
    const G = ['queue_work', 'drm_atomic_helper_commit', 'drm_atomic_nonblocking_commit', 'drm_mode_atomic_ioctl'], sx = 800, sw = 296, sy = by + 14, sh = 32;
    f.text(sx, sy + G.length * 36 + 21, 'Another thread, earlier', { size: 15, weight: 600, fill: C.blue }); f.text(sx, sy + G.length * 36 + 41, 'the caller you were looking for', { size: 13, fill: C.mut });
    G.forEach((n, i) => { f.rect(sx, sy + i * 36 + 3, sw, sh, { r: 6, fill: f.shade('blue', -.45) }); f.rect(sx, sy + i * 36, sw, sh, { r: 6, fill: C.badge }); code(f, sx + 14, sy + i * 36 + 21, n + '()', { size: 13, weight: 500, fill: C.white }); });
    wire(f, [[sx + 60, sy], [sx + 60, tm], [x0 + W - 150, tm]], { tone: 'blue', w: 2.6, r: 14 });
    const tx = x0 + W - 60; f.rect(tx, tm - 15, 112, 30, { r: 6, fill: C.tint, stroke: C.blue, sw: 1.6 }); f.circle(tx + 13, tm, 3.4, { fill: C.page, stroke: C.blue, sw: 1.4 }); f.text(tx + 62, tm + 4.8, 'work item', { size: 13.5, weight: 600, anchor: 'middle', fill: C.blue });
    f.foot('The same cut has other names: call_timer_fn means a timer fired, rcu_do_batch means an RCU callback ran.');
  },
},
{
  name: 'runtime-timeline', w: 1120, h: 566,
  aria: 'One DMA completion passed between four execution contexts on a microsecond axis. {Accent} bars are time between being handed the work and starting it: six microseconds for the tasklet, six for the user thread, sixty-five for the kernel worker',
  tag: { en: 'Four contexts on one clock · the gap is the point', zh: '四个上下文同一根时间轴 · 看空出来的那段' },
  cap: { en: 'An arrow says “then this happens”; only a gap drawn to scale says when. {Accent} is time spent between being handed the work and starting it, so the slow handoff is the long bar, not one of three equal arrows.', zh: '箭头只说“然后轮到它”，按比例画出来的空档才说得清是什么时候。{强调}色是接到活以后、还没开始干的那段，所以慢的那次交接是一根长条，不是三个一样的箭头里的一个。' },
  draw(f) {
    const irq = [0, 8], task = [14, 46], q = 40, work = [105, 158], done = 46, user = [52, 76], w1 = task[0] - irq[1], w2 = user[0] - done, w3 = work[0] - q;
    const X = linear(0, 165, 196, 1096), h = 58, Y = [100, 206, 302, 398], bar = (l, a, b, o) => f.rect(X(a), Y[l], X(b) - X(a), h, { r: 7, ...o });
    if (w1 !== w2) throw new Error('标题说两次交接一样长');
    f.title(`Two handoffs took ${w1} µs each; the one through the workqueue took ${w3}`, 'one DMA completion on one CPU, time to scale; example driver, times as traced with trace_printk');
    f.line(X(0), 468, X(165), 468, { tone: 'rail', w: 1.2 }); [0, 25, 50, 75, 100, 125, 150].forEach(t => { f.line(X(t), 468, X(t), 475, { tone: 'ink', w: 1.2 }); f.text(X(t), 494, t ? String(t) : '0 µs', { size: 13, fill: C.mut, anchor: t ? 'middle' : 'start' }); });
    [['User thread', 'asked for the data'], ['Hard interrupt', 'must not sleep'], ['Tasklet', 'must not sleep'], ['Kernel worker', 'a thread, may sleep']].forEach(([a, b], i) => { f.text(24, Y[i] + 26, a, { size: 15.5, weight: 600 }); f.text(24, Y[i] + 45, b, { size: 13, fill: C.mut }); f.rect(X(0), Y[i], X(165) - X(0), h, { r: 7, fill: C.zone }); });
    // 用户线程
    bar(0, 0, done, { fill: f.hatch({ tone: 'rail', gap: 8, bg: C.zone, key: 'blk' }) }); f.pill(X(done / 2), Y[0] + h / 2, 'blocked in read()', { size: 13.5, h: 28 });
    bar(0, done, user[0], { fill: 'blue' }); bar(0, ...user, { fill: 'sage' }); f.text(X(user[0]) + 14, Y[0] + h / 2 + 5, 'read() returns', { size: 14.5, weight: 600 });
    f.text(X(user[1]) + 14, Y[0] + h / 2 + 5, `the data is back at ${user[0]} µs, before the worker has even started`, { size: 13.5, fill: C.mut });
    // 中断和 tasklet
    bar(1, ...irq, { fill: 'plum' }); code(f, X(irq[1]) + 14, Y[1] + h / 2 + 5, 'qz_dma_irq()', { size: 14 });
    bar(2, irq[1], task[0], { fill: 'blue' }); bar(2, ...task, { fill: 'teal' }); code(f, X(task[0]) + 16, Y[2] + h / 2 + 5, 'dma_tasklet()', { size: 14, weight: 600 });
    // 工作队列
    bar(3, q, work[0], { fill: 'blue' }); f.text(X(q) + 24, Y[3] + 40, `${w3} µs`, { size: 32, weight: 600, fill: C.white }); f.text(X(q) + 142, Y[3] + 36, 'queued, not running', { size: 15, weight: 500, fill: C.white });
    bar(3, ...work, { fill: 'sand' }); code(f, X(work[0]) + 16, Y[3] + 25, 'dma_refill_work()', { size: 14, weight: 600 }); f.text(X(work[0]) + 16, Y[3] + 45, 'allocates, re-arms the DMA', { size: 13 });
    // 交接
    const pass = (t, a, b, name, side, wait, wx) => { const up = b < a, y0 = up ? Y[a] : Y[a] + h, y1 = up ? Y[b] + h : Y[b]; f.circle(X(t), y0, 4, { fill: C.ink }); wire(f, [[X(t), y0], [X(t), y1]]); code(f, X(t) + side * 12, (Y[Math.min(a, b) + (up ? 1 : 0)] + (up ? -14 : h + 23)), name, { size: 13, anchor: side < 0 ? 'end' : undefined }); };
    pass(irq[1], 1, 2, 'tasklet_schedule()', 1); pass(q, 2, 3, 'queue_work()', -1); pass(done, 2, 0, 'complete()', 1);
    [[(irq[1] + task[0]) / 2, 2, w1], [(done + user[0]) / 2, 0, w2]].forEach(([t, l, v]) => f.text(X(t), Y[l] + h / 2 + 5, String(v), { size: 15, weight: 600, fill: C.white, anchor: 'middle' }));
    // 设备拉中断
    f.icon('bolt', X(0) - 7, Y[1] - 34, { size: 22, tone: 'ink' }); f.text(X(0) + 20, Y[1] - 18, 'device raises its interrupt', { size: 13 });
    f.rect(24, 526, 16, 12, { r: 3, fill: 'blue' }); f.text(48, 537, 'handed the work, not started yet', { size: 13.5, weight: 600 });
  },
},
{
  name: 'sched-timeline', w: 1120, h: 648,
  aria: 'Three CPU lanes and a waiting lane over twelve milliseconds. The render task runs on CPU 0, loses it to a network interrupt thread, waits one millisecond in {accent} while CPU 1 and CPU 2 are idle, then continues on CPU 2. Below, the chip at three moments with the tasks sitting in its cores',
  tag: { en: 'Scheduler timeline · a task waits beside idle CPUs', zh: '调度时间线 · 有空闲 CPU 也在等' },
  cap: { en: 'Give waiting its own lane and it stops hiding: a scheduler trace only shows who is running, so a runnable task that nobody runs leaves no block at all. The three chips below are the same trace at three moments.', zh: '给“等”单独画一条泳道，它就藏不住了：调度记录只写谁在跑，一个能跑却没人让它跑的任务，在图上什么都不会留下。下面三块芯片是同一份记录在三个时刻的样子。' },
  draw(f) {
    const HUE = { render: 'teal', 'irq/eth0': 'plum', 'kworker/u8': 'sand' }, RUN = [[['render', 0, 4], ['irq/eth0', 4, 5]], [['kworker/u8', 1, 2.5], ['kworker/u8', 5, 6.5], ['kworker/u8', 9, 10.5]], [['render', 5, 9]]], from = 4, to = 5;
    const who = (c, t) => RUN[c].find(([, a, b]) => t >= a && t < b)?.[0], idle = [0, 1, 2].filter(c => !who(c, 4.01) && !who(c, 4.99)); if (idle.length !== 2) throw new Error('标题说有两个 CPU 空着');
    const X = linear(0, 12, 132, 1096), Y = [112, 164, 216, 278], h = 44;
    f.title(`The render task waited ${to - from} ms with two CPUs idle`, 'trace-cmd record -e sched_switch -e sched_migrate_task, 12 ms on three CPUs');
    [0, 1, 2].forEach(c => { f.text(24, Y[c] + 27, `CPU ${c}`, { size: 15.5, weight: 600 }); f.rect(X(0), Y[c], X(12) - X(0), h, { r: 7, fill: C.zone }); });
    f.text(24, Y[3] + 27, 'Waiting', { size: 15.5, weight: 600 }); f.rect(X(0), Y[3], X(12) - X(0), h, { r: 7, fill: C.page, stroke: C.line, dash: '4 4' });
    RUN.forEach((r, c) => r.forEach(([n, a, b]) => { f.rect(X(a), Y[c], X(b) - X(a), h, { r: 7, fill: HUE[n] }); f.text(X(a) + 13, Y[c] + 27, n, { size: 14, weight: 600 }); }));
    [[1, 3.25], [2, 2]].forEach(([c, t]) => f.text(X(t), Y[c] + 27, 'idle', { size: 14, fill: C.mut, anchor: 'middle' })); f.text(X(8.5), Y[0] + 27, 'idle', { size: 14, fill: C.mut, anchor: 'middle' });
    f.rect(X(from), Y[3], X(to) - X(from), h, { r: 7, fill: 'blue' }); f.text(X(from) + 13, Y[3] + 27, 'render', { size: 14, weight: 600, fill: C.white });
    wire(f, [[X(from) - 16, Y[0] + h], [X(from) - 16, Y[3] + h / 2], [X(from) - 1, Y[3] + h / 2]], { tone: 'blue', w: 2.2, r: 8 }); f.circle(X(from) - 16, Y[0] + h, 4, { fill: 'blue' }); wire(f, [[X(to) - 14, Y[3]], [X(to) - 14, Y[2] + h / 2], [X(to) - 1, Y[2] + h / 2]], { tone: 'blue', w: 2.2, r: 8 });
    f.icon('bolt', X(from) - 9, 88, { size: 20, tone: 'ink' }); f.text(X(from) + 16, 102, 'the network card interrupts', { size: 13 });
    f.text(X(to) + 14, Y[3] + 27, 'moved to CPU 2 by the load balancer', { size: 14, fill: C.mut });
    for (let t = 0; t <= 12; t += 2) { f.line(X(t), 332, X(t), 338, { tone: 'ink', w: 1.2 }); f.text(X(t), 356, t ? `${t}` : '0 ms', { size: 13, fill: C.mut, anchor: t === 12 ? 'end' : t ? 'middle' : 'start' }); } f.line(X(0), 332, X(12), 332, { tone: 'rail', w: 1.2 });
    // 三个时刻的芯片
    const cw3 = 320, cy = 470, ch = 116, snap = [3.5, 4.5, 5.5], cx = [24, 400, 776];
    snap.forEach((t, i) => {
      const x = cx[i], hot = i === 1, wait = t >= from && t < to;
      f.text(x, 408, `at ${t} ms`, { size: 16, weight: 600, fill: hot ? C.blue : C.ink });
      for (let j = 0; j < 14; j++) { f.rect(x + 17 + j * 21.2, cy - 6, 9, 7, { fill: 'rail' }); f.rect(x + 17 + j * 21.2, cy + ch - 1, 9, 7, { fill: 'rail' }); }
      f.rect(x, cy, cw3, ch, { r: 9, fill: 'silicon' });
      [0, 1, 2].forEach(c => { const n = who(c, t), sx = x + 12 + c * 101, k = 94; f.rect(sx, cy + 12, k, ch - 24, { r: 7, fill: n ? HUE[n] : f.shade('silicon', -.52) }); f.text(sx + k / 2, cy + ch / 2, n ? n.split('/')[0] : 'idle', { size: 15, weight: n ? 600 : 400, anchor: 'middle', fill: n ? C.ink : C.line }); f.text(sx + k / 2, cy + ch / 2 + 19, `CPU ${c}`, { size: 12.5, anchor: 'middle', fill: n ? C.ink : C.darkmut }); });
      if (wait) { f.rect(x + 86, 416, 94, 40, { r: 7, fill: 'blue' }); f.text(x + 133, 441, 'render', { size: 15, weight: 600, fill: C.white, anchor: 'middle' }); f.text(x + 194, 434, 'can run, nobody', { size: 13.5, weight: 500, fill: C.blue }); f.text(x + 194, 451, 'runs it', { size: 13.5, weight: 500, fill: C.blue }); }
    });
    f.foot('CPU 0 was idle again from 5 ms on, so the task paid for a move as well as for the wait.');
  },
},
{
  name: 'multicore-calls', w: 1120, h: 668,
  aria: 'Four cores as columns with time running down. Core 0 holds a lock and asks two cores to flush; core 2 answers in nine microseconds, core 3 has interrupts off and answers last. {Accent} marks waiting: twenty-four microseconds on core 0 and thirty on core 1',
  tag: { en: 'Cross-core call · who waits for whom', zh: '跨核函数调用 · 谁在等谁' },
  cap: { en: 'Draw the answers as well as the requests. A fan of outgoing arrows looks like fire-and-forget; the last arrow coming back is what sets the length of both {accent} blocks. Core 1 never talked to core 3 and still paid for it.', zh: '回应的箭头和请求的箭头都要画。只画发出去的那几根，看着像发完就不管了；最后回来的那一根，才决定两块{强调}色有多长。1 号核从头到尾没跟 3 号核打过交道，照样替它买单。' },
  draw(f) {
    const ipi = 6, lock = 4, free = 34, a2 = [9, 15], a3 = [24, 30], hear = 9, got = Math.max(a2[1], a3[1]), wait = got - ipi, spin = free - lock;
    const Y = linear(0, 40, 164, 632), W = 214, g = 40, x0 = 100, col = i => x0 + i * (W + g), blk = (c, a, b, o) => f.rect(col(c), Y(a) + 1, W, Y(b) - Y(a) - 2, { r: 7, ...o }), t = (c, y, s, o = {}) => f.text(col(c) + 16, y, s, { size: 14.5, weight: 600, ...o });
    f.title(`Core 3 had interrupts off, so core 0 waited ${wait} µs and core 1 spun for ${spin}`, 'one TLB flush sent to two other cores, time runs down, example timings');
    // 从左到右就是谁等谁:1 等 0,0 等 2 和 3
    [['Core 1', 'wants the same lock'], ['Core 0', 'holds the lock, flushes the TLB'], ['Core 2', 'idle, answers at once'], ['Core 3', 'busy, interrupts off']].forEach(([a, b], i) => { f.text(col(i), 118, a, { size: 18, weight: 600 }); f.text(col(i), 139, b, { size: 13.5, fill: C.mut }); f.rect(col(i), Y(0), W, Y(40) - Y(0), { r: 7, fill: C.zone }); });
    for (let v = 0; v <= 40; v += 10) { f.text(x0 - 22, Y(v) + (v ? 5 : 10), v ? String(v) : '0 µs', { size: 13, fill: C.mut, anchor: 'end' }); f.line(x0 - 14, Y(v), x0 - 6, Y(v), { tone: 'rail', w: 1.2 }); }
    // 1 号核:空转
    blk(0, lock, free, { fill: f.hatch({ tone: C.white, gap: 9, w: 1.6, bg: C.blue, key: 'spin' }) }); f.rect(col(0) + 14, Y(17) - 32, 132, 74, { r: 9, fill: 'blue' }); f.text(col(0) + 26, Y(17), `${spin} µs`, { size: 30, weight: 600, fill: C.white }); f.text(col(0) + 26, Y(17) + 25, 'burning cycles', { size: 14, fill: C.white });
    blk(0, free, 40, { fill: 'teal' }); t(0, Y(37) + 5, 'gets the lock');
    // 0 号核
    blk(1, 0, ipi, { fill: 'teal' }); code(f, col(1) + 16, Y(3) + 5, 'spin_lock()', { size: 14, weight: 600 }); blk(1, ipi, got, { fill: 'blue' });
    code(f, col(1) + 16, Y(ipi) + 26, 'flush_tlb_mm()', { size: 14, fill: C.white }); f.text(col(1) + 16, Y(23) + 6, `${wait} µs`, { size: 30, weight: 600, fill: C.white }); f.text(col(1) + 16, Y(23) + 31, 'waiting for every answer', { size: 14, fill: C.white });
    f.path(`M${col(1) + 12},${Y(a2[1])} H${col(1) + W - 6}`, { stroke: C.white, w: 1.4, dash: '4 4' }); f.text(col(1) + 16, Y(a2[1]) + 19, `with core 2 alone: ${a2[1] - ipi} µs`, { size: 13.5, fill: C.white });
    blk(1, got, free, { fill: 'teal' }); code(f, col(1) + 16, Y(32) + 5, 'spin_unlock()', { size: 14, weight: 600 });
    // 2 号、3 号核
    const fn = (c, [a, b]) => { blk(c, a, b, { fill: 'sand' }); code(f, col(c) + 16, Y((a + b) / 2) + 5, 'flush_tlb_func()', { size: 14, weight: 600 }); }; fn(2, a2); fn(3, a3);
    blk(3, 0, a3[0], { fill: C.dark }); f.text(col(3) + 16, Y(13), 'Interrupts off', { size: 18, weight: 600, fill: C.white }); f.text(col(3) + 16, Y(13) + 23, `the request waits until ${a3[0]} µs`, { size: 14, fill: C.darkmut });
    // 请求和回应
    const e1 = col(1) + W, s = (c, y1) => wire(f, [[e1, Y(ipi)], [col(c) - 1, y1]]); s(2, Y(hear)); s(3, Y(hear) - 12); f.circle(e1, Y(ipi), 4.5, { fill: C.ink });
    const back = (c, v) => { wire(f, [[col(c), Y(v)], [e1 + 1, Y(v)]]); f.circle(col(c), Y(v), 4.5, { fill: C.ink }); }; back(2, a2[1]); back(3, a3[1]); wire(f, [[col(1), Y(free)], [col(0) + W + 1, Y(free)]]); f.circle(col(1), Y(free), 4.5, { fill: C.ink });
    f.text(col(2) + 16, Y(ipi) - 18, 'interrupt sent to both', { size: 13.5, weight: 500 }); f.text(col(2) + 16, Y(a2[1]) + 21, 'first answer', { size: 13.5, weight: 500 }); f.text(col(2) + 16, Y(a3[1]) - 10, 'the last answer ends both waits', { size: 13.5, weight: 600 });
  },
},
{
  name: 'frame-pipeline', w: 1120, h: 690,
  aria: 'One sixty hertz period on a millisecond axis. The GPU fills buffer B from 0.6 to 9.8 milliseconds while the display controller reads buffer A line by line until 16; the {accent} stretch from 9.8 to 16.7 is the time to spare before the vertical sync that decides whether the panel shows the new frame or the old one again',
  tag: { en: 'One frame, GPU to glass · time to spare', zh: '一帧从 GPU 到屏 · 还剩多少时间' },
  cap: { en: 'Two pictures are alive at once: one being drawn, one being sent. Each row shows what its part is holding at that moment, so the reader sees why the memory serves both at the same time. Only the edge at 16.7 ms decides anything, which is why the time to spare is measured to it.', zh: '同一时刻有两幅画面：一幅正在画，一幅正在往外送。每一行画的是那个部件当时手里的东西，所以一眼就懂内存为什么要同时伺候两边。真正定结果的只有 16.7 毫秒那条边，剩余时间就量到那里。' },
  draw(f) {
    const T = 1000 / 60, commit = [.1, .6], gpu = [.6, 9.8], flip = 10.9, scan = 16, lines = 1080, spare = T - gpu[1], X = linear(0, 18, 172, 1096), xT = X(T), ms = v => v.toFixed(1);
    f.title(`${ms(spare)} ms to spare; run over it and the panel shows the same picture twice`, `one 60 Hz period, two buffers, ${lines} lines; example timings`);
    // 画面:太阳的位置区分第 N 帧和第 N+1 帧。done < 1 时只画出前几块
    const pic = (x, y, w, h, next, o = {}) => {
      const cols = 6, rows = 4, all = cols * rows, k = Math.round((o.done ?? 1) * all); f.rect(x, y, w, h, { r: 2, fill: o.empty || C.dark });
      let d = ''; for (let i = 0; i < k; i++) d += `M${R(x + i % cols * w / cols)},${R(y + (i / cols | 0) * h / rows)} h${R(w / cols + .2)} v${R(h / rows + .2)} h${R(-w / cols - .2)} Z `; if (!k) return;
      f.clip(`p${Math.round(x)}-${Math.round(y)}`, d, () => { f.rect(x, y, w, h, { fill: 'mistT' }); f.circle(x + w * (next ? .72 : .3), y + h * .32, h * .15, { fill: 'sand' }); f.path(`M${x},${y + h * .74} L${x + w * .28},${y + h * .46} L${x + w * .5},${y + h * .7} L${x + w * .74},${y + h * .5} L${x + w},${y + h * .76} V${y + h} H${x} Z`, { fill: 'sage' }); f.path(`M${x},${y + h * .88} Q${x + w * .4},${y + h * .7} ${x + w},${y + h * .9} V${y + h} H${x} Z`, { fill: 'sageD' }); });
    };
    const row = (y, h, a, b) => { f.text(24, y + h / 2 - 1, a, { size: 15.5, weight: 600 }); [].concat(b).forEach((s, i) => f.text(24, y + h / 2 + 18 + i * 17, s, { size: 13, fill: C.mut })); };
    const G = 112, gh = 78, D = 212, S = 288, sh = 122, P = 430, L = 480, lh = 112;
    // 两次垂直同步:穿过每一行
    [0, T].forEach(t => f.line(X(t), 98, X(t), L + lh + 14, { tone: 'ink', w: 1.6 })); f.pill(X(0), 92, 'vsync', { tone: 'ink', anchor: 'start' }); f.pill(xT, 92, 'vsync', { tone: 'ink' }); f.text(X(0) + 72, 97, 'the CPU commits the frame', { size: 13.5, weight: 500, fill: C.plumD });
    // GPU
    row(G, gh, 'GPU', 'draws into B'); f.rect(X(commit[0]), G, X(commit[1]) - X(commit[0]) - 2, gh, { r: 3, fill: 'plum' }); f.rect(X(gpu[0]), G, X(gpu[1]) - X(gpu[0]), gh, { r: 7, fill: 'teal' });
    const n = 5, tw0 = 84, pitch = (X(gpu[1]) - X(gpu[0]) - 10) / n; for (let i = 0; i < n; i++) pic(X(gpu[0]) + 7 + i * pitch, G + 15, tw0, 48, true, { done: (i + 1) / n, empty: f.shade('teal', -.3) });
    f.rect(X(gpu[1]), G, xT - X(gpu[1]), gh, { r: 7, fill: 'blue' }); f.text(X(gpu[1]) + 20, G + 46, `${ms(spare)} ms`, { size: 34, weight: 600, fill: C.white }); f.text(X(gpu[1]) + 156, G + 34, 'to spare, B is complete', { size: 14.5, weight: 600, fill: C.white }); f.text(X(gpu[1]) + 156, G + 54, `flip queued at ${flip} ms`, { size: 13.5, fill: C.white });
    // 内存
    row(D, 52, 'Memory', 'serves both'); f.rect(X(gpu[0]), D, X(gpu[1]) - X(gpu[0]), 24, { r: 4, fill: 'teal' }); f.text(X(gpu[0]) + 12, D + 17, 'write B', { size: 13.5, weight: 600 }); f.rect(X(0) + 1, D + 28, X(scan) - X(0), 24, { r: 4, fill: 'mist' }); f.text(X(gpu[0]) + 12, D + 45, 'read A, all frame long', { size: 13.5, weight: 600 });
    // 扫描输出:横轴是时间,纵轴是第几行
    row(S, sh, 'Display controller', ['reads A, one line', `every ${(scan / lines * 1000).toFixed(1)} µs`]); f.rect(X(0) + 1, S, X(scan) - X(0), sh, { fill: 'mistT' }); f.path(`M${X(0) + 1},${S} H${X(scan)} V${S + sh} Z`, { fill: 'mist' }); f.path(`M${X(0) + 1},${S} L${X(scan)},${S + sh}`, { tone: 'mistD', w: 3 });
    f.text(X(5.2), S + 26, 'already sent', { size: 14.5, weight: 600 }); f.text(X(1.4), S + sh - 14, 'still in memory', { size: 14.5, weight: 600, fill: C.mistD });
    [3, 8, 13].forEach(t => { const y = S + sh * t / scan; f.circle(X(t), y, 5, { fill: C.white, stroke: C.mistD, sw: 2 }); f.text(X(t) + 12, y - 6, `line ${Math.round(lines * t / scan)}`, { size: 13.5 }); });
    // DSI
    row(P, 28, 'DSI link', []); f.text(24, P + 31, '4 lanes, 1 Gbps each', { size: 13, fill: C.mut }); let d = ''; for (let i = 0; i < 90; i++) d += `M${R(X(.1) + i * (X(scan) - X(.1) - 6) / 90)},${P} v28 h5.4 v-28 Z `; f.path(d, { fill: 'mist' });
    // 屏
    row(L, lh, 'Panel', ['holds a picture until', 'the next one arrives']); f.rect(X(0) + 1, L, xT - X(0) - 2, lh, { r: 7, fill: C.dark }); [0, 1, 2].forEach(i => pic(X(0) + 16 + i * 184, L + 11, 160, 90, false)); f.text(X(0) + 580, L + 36, 'on time', { size: 14.5, weight: 600, fill: C.white }); f.text(X(0) + 580, L + 53, 'the new frame', { size: 13.5, fill: C.darkmut }); f.text(X(0) + 580, L + 83, 'too late', { size: 14.5, weight: 600, fill: C.white }); f.text(X(0) + 580, L + 100, 'the same one again', { size: 13.5, fill: C.darkmut });
    [[0, true], [1, false]].forEach(([i, nx]) => { const y = L + i * 58, x = xT + 6, w = 1096 - x; f.rect(x, y, w, 54, { r: 4, fill: C.dark }); pic(x + 4, y + 10, w - 8, 34, nx); wire(f, [[xT - 40, y + 26], [xT - 6, y + 26]], { tone: 'white', w: 1.8 }); });
    // 时间轴和三个瞬间
    const ay = L + lh + 22; f.line(X(0), ay, X(18), ay, { tone: 'rail', w: 1.2 }); for (let t = 0; t <= 18; t += 2) { f.line(X(t), ay, X(t), ay + 6, { tone: 'ink', w: 1.2 }); f.text(X(t), ay + 23, t ? String(t) : '0 ms', { size: 13, fill: C.mut, anchor: t === 18 ? 'end' : t ? 'middle' : 'start' }); }
    f.foot(`At 0 the controller latches buffer A. At ${gpu[1]} the GPU signals its fence. At ${scan} the last line is out and the panel raises TE. At ${ms(T)} buffer B goes live.`);
  },
},
{
  name: 'terminal-annotated', w: 1120, h: 640,
  aria: 'A boot log on a dark terminal with five lines marked by number. Beside it a grid of 256 squares: the {accent} squares are the 256 megabytes the card asks for, and the single sand-coloured one is the one-megabyte window of the bridge in front of it',
  tag: { en: 'Annotated boot log · the ask against the window', zh: '逐行标注的启动日志 · 要的和给的' },
  cap: { en: 'Keep the log as the console printed it and mark it up; a retyped log cannot be searched for. The numbers in it are hard to compare by eye, so the two that disagree are drawn beside it at the same scale. The healthy disk stays in the frame to show that the log itself is fine.', zh: '日志照控制台打出来的样子放，只在上面做标记；重新打一遍的日志，别人搜不到。里面的数用眼睛很难比，所以把对不上的那两个按同一个比例画在旁边。那块正常的硬盘留在图里，说明日志本身没问题。' },
  draw(f) {
    const LOG = `[    0.412903] PCI: MMCONFIG for domain 0000 [bus 00-ff]
[    0.418772] pci_bus 0000:00: root bus resource [mem 0x90000000-0xafffffff window]
[    0.431065] pci 0000:00:1c.0: PCI bridge to [bus 01]
[    0.436210] pci 0000:01:00.0: [144d:a80a] type 00 class 0x010802
[    0.441642] pci 0000:01:00.0: BAR 0: assigned [mem 0x90000000-0x90003fff 64bit]
[    0.447318] pci 0000:00:1c.4: PCI bridge to [bus 02-04]
[    0.451900] pci 0000:02:02.0:   bridge window [mem 0xa0100000-0xa01fffff]
[    0.458233] pci 0000:04:00.0: [1de5:1001] type 00 class 0x120000
[    0.462117] pci 0000:04:00.0: reg 0x10: [mem 0x00000000-0x0fffffff 64bit pref]
[    0.476551] pci 0000:04:00.0: BAR 0: no space for [mem size 0x10000000 64bit pref]
[    0.481990] pci 0000:04:00.0: BAR 0: failed to assign [mem size 0x10000000]
[    0.488412] accel 0000:04:00.0: probe failed with error -12
[    2.441642] nvme nvme0: 4/0/0 default/read/poll queues
[    2.509377] nvme0n1: p1 p2`.split('\n');
    /** 日志里那一段 [mem a-b] 有多大。 */
    const size = i => { const [, a, b] = LOG[i].match(/mem 0x([0-9a-f]+)-0x([0-9a-f]+)/); return parseInt(b, 16) - parseInt(a, 16) + 1; }, root = size(1) / MiB, win = size(6) / MiB, ask = size(8) / MiB, disk = size(4) / 1024;
    f.title(`The card asks for ${ask} MiB; the bridge in front of it lets ${win} through`, 'PCI enumeration on the boot console, one card fails and one disk is fine');
    // 哪一行标哪一段、几号、什么颜色
    const MARK = { 1: ['[mem 0x90000000-0xafffffff window]', 1, 'teal'], 6: ['[mem 0xa0100000-0xa01fffff]', 2, 'sand'], 8: ['[mem 0x00000000-0x0fffffff 64bit pref]', 3, 'blue'], 11: ['error -12', 4, 'rose'], 13: ['nvme0n1: p1 p2', 5, 'sage'] };
    const x0 = 24, y0 = 92, W = 716, H = 516, lh = 31, sz = 12.5, ch = cw('0', sz), ly = i => y0 + 68 + i * lh; const N = {};
    f.rect(x0, y0, W, H, { r: 14, fill: C.dark }); f.path(`M${x0},${y0 + 36} V${y0 + 14} a14,14 0 0 1 14,-14 H${x0 + W - 14} a14,14 0 0 1 14,14 V${y0 + 36} Z`, { fill: C.darkbar }); [0, 1, 2].forEach(i => f.circle(x0 + 20 + i * 17, y0 + 18, 5, { fill: '#636366' })); code(f, x0 + 84, y0 + 22.5, "ttyS0  115200 8N1   dmesg | grep -E 'pci|accel|nvme'", { size: 12.5, fill: C.darkmut });
    LOG.forEach((s, i) => {
      const m = MARK[i], y = ly(i), a = m ? s.indexOf(m[0]) : 0, put = (t, at, o) => t && f.raw(`<text x="${R(x0 + 20 + at * ch)}" y="${y}" font-size="${sz}" xml:space="preserve" textLength="${R(t.length * ch)}" lengthAdjust="spacing" fill="${o.fill}" font-family="'SF Mono', ui-monospace, Menlo, Consolas, monospace"${o.b ? ' font-weight="600"' : ''}>${t.replace(/&/g, '&amp;')}</text>`);
      if (m && a < 0) throw new Error('标的那一段不在日志里:' + m[0]);
      if (!m) return put(s, 0, { fill: [9, 10].includes(i) ? C.darktext : C.darkmut });
      const bg = m[2] === 'blue' ? C.badge : C[m[2]]; f.rect(x0 + 16 + a * ch, y - 16, m[0].length * ch + 8, 23, { r: 4, fill: bg });
      put(s.slice(0, a), 0, { fill: C.darktext }); put(m[0], a, { fill: m[2] === 'blue' ? C.white : C.ink, b: 1 }); N[m[1]] = [y - 4.5, m[2]];
    });
    code(f, x0 + 20, ly(LOG.length), '/ #', { size: sz, fill: C.darkmut }); f.rect(x0 + 24 + 4 * ch, ly(LOG.length) - 12, 8, 15, { fill: C.darkmut });
    const tag = (x, y, n, hue) => f.badge(x, y, n, { tone: hue === 'blue' ? 'blue' : hue, r: 12 });
    Object.entries(N).forEach(([n, [y, hue]]) => tag(x0 + W - 22, y, n, hue));
    // 256 格,一格 1 MiB
    const gx = 772, gy = 92, c = 13.2, e = 11.2, hr = 9; for (let i = 0; i < ask - win; i++) { const j = i < hr * 16 + 15 ? i : i + win; f.rect(gx + j % 16 * c, gy + (j / 16 | 0) * c, e, e, { r: 2, fill: 'blue' }); } const hx0 = gx + 15 * c, hy0 = gy + hr * c; f.rect(hx0 - .5, hy0 - .5, e + 1, e + 1, { r: 2, fill: 'sand', stroke: C.ink, sw: 1.8 }); f.line(hx0 + e + 1.5, hy0 + e / 2, gx + 16 * c + 9, hy0 + e / 2, { tone: 'ink', w: 1.6 });
    const tx = gx + 16 * c + 14; f.text(tx, gy + 22, String(ask), { size: 30, weight: 600, fill: C.blue }); f.text(tx, gy + 42, 'MiB asked for', { size: 13.5, weight: 500 }); f.text(tx, gy + 134, String(win), { size: 30, weight: 600, fill: C.sandD }); f.text(tx, gy + 154, 'MiB let through', { size: 13.5, weight: 500 }); f.text(tx, gy + 194, 'one square', { size: 13, fill: C.mut }); f.text(tx, gy + 209, 'is 1 MiB', { size: 13, fill: C.mut });
    const NOTE = [[`${root} MiB for the whole bus`, 'Plenty of room up here.', 'teal'], [`${win} MiB through this bridge`, 'Set at boot; bus 04 has to fit inside it.', 'sand'], [`${ask} MiB wanted`, 'This line is the request, not the result.', 'blue'], ['-12 is -ENOMEM', 'No space, so probe() had nothing to map.', 'rose'], ['The disk is fine', `It got its ${disk} KiB, so the log can be trusted.`, 'sage']];
    NOTE.forEach(([a, b, hue], i) => { const y = 342 + i * 56; tag(gx + 12, y, i + 1, hue); f.text(gx + 34, y + 5, a, { size: 15, weight: 600 }); f.para(gx + 34, y + 25, 292, b, { size: 13, fill: C.mut, lh: 17 }); });
  },
},
{
  name: 'call-site-locator', w: 1120, h: 676,
  aria: 'Two call chains drawn as two staircases that lead down to one folder. The left one, in build.sh, used to copy a manifest file into the output folder, but one call in it was removed. The right one, run later by the CI job, looks for that file and returns one. Every step carries a file and line, and the deciding lines are quoted; {accent} marks the file name both sides depend on',
  tag: { en: 'Call-site locator · two chains, one file', zh: '调用链定位图 · 两条链共用一个文件' },
  cap: { en: 'Every step carries a file:line and the lines that decide the outcome are quoted, so the reader can check the claim instead of trusting it. The two staircases never touch: what joins them is a file name, and searching for either function will not turn up the other.', zh: '每一层都挂着 file:line，决定结果的那几行贴原文，读的人可以自己去核，不用信你。两道楼梯从头到尾没碰上：把它们连起来的是一个文件名，搜哪一边的函数都搜不到另一边。' },
  draw(f) {
    // 原文按行号写在这里;仓里有那几个脚本时逐字核对,对不上就不出图
    const SRC = { 'build.sh': { 25: '  cp "$SRC/ship_manifest.txt" "$OUT_DIR/"', 30: '  copy_manifest', 34: 'main() {', 37: '  pack_release_archive' }, 'verify_all.sh': { 17: '  check_coverage "$OUT_DIR" || failed=1', 21: 'verify_all' }, 'check_coverage.sh': { 6: '  for m in "$1"/*manifest*.txt; do', 7: '    [ -f "$m" ] && { echo "$m"; return 0; }', 8: '  done', 9: '  return 1', 14: '  manifest="$(find_manifest "$dir")" || return 1' } };
    for (const [n, ls] of Object.entries(SRC)) { const u = new URL('../../design-review/references/callsites/build-manifest/' + n, import.meta.url); if (existsSync(u)) { const real = readFileSync(u, 'utf8').split('\n'); for (const [i, t] of Object.entries(ls)) if (real[i - 1] !== t) throw new Error(`${n}:${i} 和源文件对不上`); } }
    const quote = (n, a, b = a) => Array.from({ length: b - a + 1 }, (_, i) => SRC[n][a + i].replace(/^ {2}/, ''));
    f.title('Cut one call from build.sh and a script that never calls it fails', 'two chains of calls, top to bottom; every step carries its file and line');
    const W = 330, h = 54, st = 74, y = i => 120 + i * st;
    const step = (x, i, name, loc, note, o = {}) => {
      const yy = y(i); f.rect(x, yy, W, h, { r: 11, fill: o.off ? C.page : C[o.hue + 'T'], stroke: o.off ? C.rail : undefined, sw: 1.4, dash: o.off ? '5 4' : undefined });
      code(f, x + 16, yy + 23, name, { size: 14, weight: 600, fill: o.off ? C.mut : C.ink }); if (loc) code(f, x + 16, yy + 42, loc, { size: 12.5, weight: 500, fill: o.off ? C.mut : C[o.hue + 'D'] });
      if (note) f.text(x + 16 + (loc ? cw(loc, 12.5) + 12 : 0), yy + 42, note, { size: 13, fill: C.mut });
    };
    const down = (x, i, dash) => wire(f, [[x, y(i) + h + 1], [x, y(i + 1) - 1]], { tone: dash ? 'rail' : 'ink', w: 1.6, dash });
    // 左:打包
    f.text(24, 104, 'Packaging, in every full build', { size: 15, weight: 600, fill: C.sandD });
    step(24, 0, 'main()', 'build.sh:34', '', { hue: 'sand' }); step(48, 1, 'pack_release_archive()', 'build.sh:37', 'removed for faster builds', { off: 1 }); step(72, 2, 'copy_manifest()', 'build.sh:30', 'so this never runs', { off: 1 }); down(190, 0, '4 4'); down(214, 1, '4 4');
    f.circle(190, y(1) - 10, 10, { fill: C.ink }); f.mark(190, y(1) - 10, 'no', { tone: C.white });
    // 右:验收
    const rx = i => 1096 - W - i * 24; f.text(1096, 104, 'Verification, after the build', { size: 15, weight: 600, fill: C.tealD, anchor: 'end' });
    step(rx(0), 0, 'CI job "verify"', '', 'outside this repository, started by CI', { hue: 'teal' }); step(rx(1), 1, 'verify_all()', 'verify_all.sh:21', 'all checks', { hue: 'teal' }); step(rx(2), 2, 'check_coverage()', 'verify_all.sh:17', 'one of three', { hue: 'teal' }); step(rx(3), 3, 'find_manifest()', 'check_coverage.sh:14', 'gives up here', { hue: 'teal' }); [0, 1, 2].forEach(i => down(rx(i) + 150, i));
    // 原文
    const block = (x, yy, w, head, ls, hits, dim) => {
      f.rect(x, yy, w, 30 + ls.length * 22 + 14, { r: 10, fill: C.dark }); f.path(`M${x},${yy + 30} V${yy + 10} a10,10 0 0 1 10,-10 H${x + w - 10} a10,10 0 0 1 10,10 V${yy + 30} Z`, { fill: C.darkbar }); code(f, x + 14, yy + 20, head, { size: 12.5, fill: C.darkmut }); const c = cw('0', 13), out = {};
      ls.forEach((l, i) => { const by = yy + 52 + i * 22; hits.forEach(([t, k]) => { const a = l.indexOf(t); if (a < 0) return; f.rect(x + 14 + a * c - 4, by - 15.5, t.length * c + 8, 22, { r: 4, fill: k === 'share' ? C.badge : C.roseD }); out[t] = [x + 14 + (a + t.length / 2) * c, by]; }); f.raw(`<text x="${R(x + 14)}" y="${by}" font-size="13" xml:space="preserve" textLength="${R(l.length * c)}" lengthAdjust="spacing" fill="${dim ? C.line : C.darktext}" font-family="'SF Mono', ui-monospace, Menlo, Consolas, monospace">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`); });
      return out;
    };
    const ly = y(3), A = block(24, ly, 378, 'build.sh:25', quote('build.sh', 25), [['ship_manifest.txt', 'share']], 1); wire(f, [[238, y(2) + h + 1], [238, ly - 1]], { tone: 'rail', w: 1.6, dash: '4 4' });
    const ry = y(4), B = block(rx(3) - 24, ry, 378, 'check_coverage.sh:6-9', quote('check_coverage.sh', 6, 9), [['*manifest*.txt', 'share'], ['return 1', 'end']]); down(rx(3) + 150, 3);
    // 两边都要的那个文件夹
    const fx = 434, fy = 470, fw = 204, fh = 158, back = f.shade('zone2', -.14); f.path(`M${fx},${fy + 12} q0,-12 12,-12 h54 l14,16 h${fw - 92} q12,0 12,12 V${fy + fh} H${fx} Z`, { fill: back });
    sheet(f, fx + 24, fy + 32, fw - 48, 110, { tone: 'blue', w: 2, dash: '6 4', fold: 20 }); f.text(fx + fw / 2, fy + 68, 'ship_manifest.txt', { size: 14.5, weight: 600, anchor: 'middle', fill: C.blue }); f.text(fx + fw / 2, fy + 88, 'never arrived', { size: 13.5, fill: C.mut, anchor: 'middle' });
    f.path(`M${fx - 6},${fy + 102} H${fx + fw + 6} L${fx + fw - 4},${fy + fh} q-1,10 -11,10 H${fx + 15} q-10,0 -11,-10 Z`, { fill: 'zone2' }); code(f, fx + fw / 2, fy + 140, '$OUT_DIR', { size: 15, weight: 600, anchor: 'middle' });
    const [ax, ay] = A['ship_manifest.txt'], bx = rx(3) - 24, by = B['*manifest*.txt'][1] - 4; wire(f, [[ax, ay + 7], [ax, fy + 60], [fx + 19, fy + 60]], { tone: 'blue', w: 2.6, dash: '7 5', r: 14 }); wire(f, [[bx - 1, by], [fx + fw - 66, by], [fx + fw - 66, fy + 28]], { tone: 'blue', w: 2.6 });
    f.text(24, fy + 104, 'Nothing else puts it there.', { size: 15, weight: 600 }); f.text(24, fy + 126, 'The build itself ends without an error.', { size: 13.5, fill: C.mut });
    f.text(bx, fy + 104, 'No manifest, so it returns 1.', { size: 15, weight: 600 }); f.text(bx, fy + 126, 'Every caller passes that up, and the job goes red.', { size: 13.5, fill: C.mut });
    // 失败一路往上交
    const ex = 1076, end = B['return 1']; wire(f, [[end[0] + 40, end[1] - 4], [ex, end[1] - 4], [ex, y(0) + h + 1]], { tone: 'roseD' }); f.pill(ex - 16, y(0) + 27, 'exit 1', { tone: 'roseD', mono: true, size: 13, h: 26, pad: 10 });
    // 中间那道空
    f.line(560 - 18, 128, 560 - 18, 300, { tone: 'rail', w: 1.4, dash: '2 6', cap: 'round' }); f.rect(462, 184, 160, 62, { fill: C.page }); f.text(542, 209, 'No call crosses here.', { size: 14.5, weight: 600, anchor: 'middle' }); f.text(542, 229, 'Only a file name does.', { size: 13.5, fill: C.mut, anchor: 'middle' });
  },
},
{
  name: 'glyphs', w: 1120, h: 716,
  aria: 'A sheet of twelve small drawing parts for system figures: queue, packet, connector slots, port tab, add-in card, coupling capacitors, synchroniser, window, ring buffer, interrupt, doorbell and switch, each in its own named group with {accent} on the live piece',
  tag: { en: 'Parts sheet · chips, buses, drivers', zh: '零件表 · 画芯片、总线和驱动用' },
  cap: { en: 'Each part is one <g> with its own id, drawn around its own centre and without shared arrows or gradients, so it can be copied out alone and dropped in with one translate. A part is a noun: draw the queue only where there really is a queue with a fixed depth.', zh: '每个零件是一个单独的 <g>，带自己的 id，围着自己的中心画，不引用公用的箭头和渐变，所以可以只拷这一个，改一下 translate 就放好。零件是名词：真有一个深度固定的队列，才画那排格子。' },
  draw(f) {
    f.title('Twelve parts you can name before you read the label', 'copy one group, for example glyphs-queue, and nothing else comes with it; {accent} is the live piece');
    const ff = `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Helvetica Neue', Arial, sans-serif`, T = (x, y, s, o = {}) => f.text(x, y, s, { size: 13, weight: 600, anchor: 'middle', ...o });
    /** 不靠 marker 的箭头:从 (x1, y1) 到 (x2, y2),横平竖直。 */
    const ar = (x1, y1, x2, y2, c = 'ink', w = 2) => { const a = Math.atan2(y2 - y1, x2 - x1), k = 5 + w * 1.6, p = (d, s) => [x2 - Math.cos(a) * d - Math.sin(a) * s, y2 - Math.sin(a) * d + Math.cos(a) * s].map(R).join(','); f.path(`M${R(x1)},${R(y1)} L${p(k * .8, 0)}`, { tone: c, w, cap: 'butt' }); f.path(`M${R(x2)},${R(y2)} L${p(k, k * .52)} L${p(k, -k * .52)} Z`, { fill: c }); };
    const cell = (i, id, name, note, draw) => {
      const x = 24 + i % 4 * 274, y = 90 + (i / 4 | 0) * 210; f.rect(x, y, 250, 134, { r: 16, fill: C.zone }); const n0 = f.body.length, g0 = f.ground; f.ground = [[-125, -67, 250, 134, C.zone]];
      f.g({ id: f.id(id), transform: `translate(${x + 125} ${y + 67})`, 'font-family': ff }, () => draw()); f.ground = g0; if (f.body.slice(n0).some(s => /url\(#/.test(s))) throw new Error(id + ' 引用了公用定义,单独拷走会坏');
      f.text(x + 4, y + 158, name, { size: 15.5, weight: 600 }); f.text(x + 4, y + 178, note, { size: 13, fill: C.mut });
    };
    cell(0, 'queue', 'Queue', 'fixed depth, first in, first out', () => {
      for (let i = 0; i < 9; i++) f.rect(-90 + i * 20, -26, 18, 40, { r: 4, fill: i > 7 || i < 3 ? C.white : 'teal', stroke: i > 7 || i < 3 ? C.rail : undefined }); f.rect(-90 + 3 * 20, -26, 18, 40, { r: 4, fill: 'blue' });
      f.path('M-28,20 l7,9 h-14 Z', { fill: 'blue' }); f.path('M59,20 l7,9 h-14 Z', { fill: C.ink }); T(-28, 44, 'in', { fill: C.blueD }); T(59, 44, 'out'); ar(-116, -6, -94, -6); ar(94, -6, 116, -6);
    });
    cell(1, 'packet', 'Packet', 'bytes in order, with a ruler', () => {
      const N = 26, u = 212 / N, at = b => -106 + b * u; [[0, 8, 'blue'], [8, 22, 'sand'], [22, N, 'plum']].forEach(([a, b, c]) => f.rect(at(a) + .5, -28, (b - a) * u - 1.5, 40, { fill: c })); let d = ''; for (let i = 0; i <= N; i++) d += `M${R(at(i))},16 v${i % 4 && i < N ? 6 : 12} `; f.path(d, { tone: 'ink', w: 1.2, cap: 'butt' });
      T(at(4), -3, 'header', { fill: C.white }); T(at(15), -3, 'payload'); T(at(24), -3, 'crc'); T(-106, 45, '0', { anchor: 'start', weight: 400 }); T(106, 45, `${N} bytes`, { anchor: 'end', weight: 400 });
    });
    cell(2, 'slots', 'Slots', 'may stay empty, takes a card', () => {
      f.rect(-104, -48, 208, 96, { r: 6, fill: 'pcb' }); [-30, 0, 30].forEach((y, i) => { f.rect(-88, y - 8, 164, 16, { r: 3, fill: C.dark }); f.line(-82, y, -44, y, { tone: 'gold', w: 3 }); f.line(-34, y, 70, y, { tone: 'gold', w: 3 }); f.rect(80, y - 6, 10, 12, { r: 2, fill: C.darkbar }); if (i === 1) f.rect(-92, y - 5, 176, 10, { r: 2, fill: 'blue' }); });
    });
    cell(3, 'port-tab', 'Port tab', 'an interface this chip owns', () => {
      f.rect(-92, -44, 150, 88, { r: 8, fill: 'silicon' }); T(-17, 0, 'processor', { size: 15, fill: C.white }); T(-17, 19, '64 cores', { weight: 400, fill: C.line }); f.rect(38, -34, 44, 30, { r: 5, fill: 'blue' }); T(60, -14, 'PHY', { fill: C.white }); f.rect(38, 4, 44, 30, { r: 5, fill: C.white, stroke: C.rail }); T(60, 24, 'IMC'); f.line(82, -19, 112, -19, { tone: 'ink', w: 2 }); f.line(82, 19, 112, 19, { tone: 'ink', w: 2 });
    });
    cell(4, 'card', 'Add-in card', 'a board you can pull out', () => {
      f.rect(-86, -42, 186, 70, { r: 4, fill: 'pcb' }); f.path('M-104,-54 h14 v104 h-6 v-10 h-8 Z', { fill: 'metal' }); [-30, -6].forEach((y, i) => { f.rect(-108, y, 24, 18, { r: 2, fill: C.dark }); f.rect(-104, y + 4, 12, 10, { r: 1, fill: i ? C.mut : 'blue' }); }); f.rect(-36, -32, 60, 50, { r: 4, fill: 'silicon' }); for (let i = 0; i < 6; i++) f.line(-28 + i * 9, -26, -28 + i * 9, 12, { tone: 'mut', w: 3 }); [[42, -32], [66, -32], [42, -10], [66, -10]].forEach(([x, y]) => f.rect(x, y, 18, 15, { r: 2, fill: 'silicon' })); for (let i = 0; i < 17; i++) if (i !== 4) f.rect(-52 + i * 7, 28, 5, 12, { fill: 'gold' });
    });
    cell(5, 'ac-coupling', 'Coupling capacitors', 'one per wire, in series', () => {
      [[-20, 'D+'], [20, 'D−']].forEach(([y, s]) => { T(-100, y + 5, s, { size: 14 }); f.path(`M-80,${y} H-5 M5,${y} H104`, { tone: 'ink', w: 2, cap: 'butt' }); f.path(`M-5,${y - 14} v28 M5,${y - 14} v28`, { tone: 'blue', w: 3.4, cap: 'butt' }); });
    });
    cell(6, 'sync', 'Synchroniser', 'two flip-flops past the clock line', () => {
      f.path('M-40,-54 V54', { tone: 'ink', w: 1.4, dash: '4 4' }); T(-76, -36, 'clock A', { weight: 500 }); T(34, -36, 'clock B', { weight: 500 }); f.path('M-108,0 H-22 M22,0 H46 M90,0 H114', { tone: 'ink', w: 2, cap: 'butt' }); [-22, 46].forEach((x, i) => { f.rect(x, -22, 44, 48, { r: 4, fill: 'blue' }); T(x + 11, 4, 'D', { fill: C.white }); T(x + 33, 4, 'Q', { fill: C.white }); f.path(`M${x + 16},26 l6,-9 l6,9`, { stroke: C.white, w: 1.6 }); });
    });
    cell(7, 'window', 'Window', 'stores nothing, opens on another space', () => {
      f.rect(-108, -48, 100, 26, { r: 4, fill: 'teal' }); f.rect(26, -48, 82, 26, { r: 4, fill: 'teal' }); f.rect(-6, -48, 30, 26, { r: 3, fill: C.white, stroke: C.blue, sw: 2 }); f.path('M-6,-20 L-84,14 H84 L24,-20 Z', { fill: C.tint }); f.path('M-6,-20 L-84,14 M24,-20 L84,14', { tone: 'blue', w: 1.6 }); f.rect(-84, 14, 168, 34, { r: 4, fill: 'blue' }); T(0, 36, 'device memory', { fill: C.white }); T(-58, -30, 'addresses');
    });
    cell(8, 'ring', 'Ring buffer', 'the end is next to the start', () => {
      const N = 14, r0 = 28, r1 = 54, a = i => (i / N * 360 - 90) * Math.PI / 180, p = (r, t) => `${R(r * Math.cos(t))},${R(r * Math.sin(t))}`; for (let i = 0; i < N; i++) { const s = a(i) + .035, e = a(i + 1) - .035, on = i >= 1 && i <= 7; f.path(`M${p(r0, s)} L${p(r1, s)} A${r1},${r1} 0 0 1 ${p(r1, e)} L${p(r0, e)} A${r0},${r0} 0 0 0 ${p(r0, s)} Z`, { fill: i === 7 ? 'blue' : on ? 'teal' : C.white, tone: on ? undefined : C.rail, w: 1 }); }
      T(92, -34, 'tail'); ar(78, -39, 50, -39); T(-88, 56, 'head', { fill: C.blueD }); ar(-70, 51.5, -25, 51.5, 'blue');
    });
    cell(9, 'interrupt', 'Interrupt', 'a moment on a wire, not a box', () => {
      f.path('M-108,26 H-14 V-26 H60 V26 H108', { tone: 'ink', w: 2.4 }); f.path('M-14,26 V-26', { tone: 'blue', w: 4 }); f.path('M-14,-52 l-13,22 h9 l-4,18 l17,-24 h-9 l6,-16 Z', { fill: 'blue' }); T(24, 6, 'pending', { weight: 500 });
    });
    cell(10, 'doorbell', 'Doorbell', 'one write, and the device looks', () => {
      f.rect(-108, -22, 74, 44, { r: 7, fill: C.dark }); T(-71, 5, 'tail = 7', { fill: C.white }); ar(-28, 0, 14, 0, 'blue', 2.4); f.path('M58,-44 q5,0 5,6 q22,6 22,34 v14 l10,12 h-74 l10,-12 v-14 q0,-28 22,-34 q0,-6 5,-6 Z', { fill: 'sand' }); f.path('M48,28 a10,10 0 0 0 20,0 Z', { fill: 'sandD' });
    });
    cell(11, 'switch', 'Switch', 'one port up, several down', () => {
      f.rect(-60, -24, 120, 40, { r: 7, fill: 'silicon' }); f.path('M0,-54 V-30 M-42,20 V30 H-72 q-8,0 -8,8 V54 M0,54 V22 M42,20 V30 H72 q8,0 8,8 V54', { tone: 'ink', w: 2.2 }); [[-7, -31], [-49, 9], [-7, 9], [35, 9]].forEach(([x, y], i) => f.rect(x, y, 14, 14, { r: 3, fill: i === 0 || i === 2 ? 'blue' : 'metal' })); f.path('M0,-17 V9', { tone: 'blue', w: 3 });
    });
  },
},
{
  name: 'device-mock', w: 1120, h: 676,
  aria: 'A phone, a laptop and a tablet standing on one line, all showing the same code change: the phone has a summary and an {accent} button that opens the change, the tablet has the changed lines with a comment, the laptop has files, editor and terminal',
  tag: { en: 'Device frames · one task on three screens', zh: '设备外框 · 同一件事放在三块屏上' },
  cap: { en: 'Fill the frame with a real screen. Grey bars say “some interface”, and the reader learns nothing from them. The same change appears on all three, so the eye compares what each size leaves out. Each device is its own group, so you can take just the phone.', zh: '外框里要放真的界面。灰条只说了“这里有个界面”，读的人什么也得不到。三台设备上是同一处改动，眼睛自然会去比：屏小了，少掉的是什么。每台设备单独一组，只拿手机走也行。' },
  draw(f) {
    const B = 642; f.title('The smaller the screen, the more has to be left out', 'one code change on three devices, example content');
    const CODE = [[14, 'async function pay(order) {', ''], [15, '  return charge(order);', '-'], [15, '  try {', '+'], [16, '    return await charge(order);', '+'], [17, '  } catch {', '+'], [18, '    await sleep(2000);', '+'], [19, '    return charge(order);', '+'], [20, '  }', '+'], [21, '}', '']], add = CODE.filter(c => c[2] === '+').length, del = CODE.filter(c => c[2] === '-').length;
    const label = (x, y, a, b) => { f.text(x, y, a, { size: 18, weight: 600, anchor: 'middle' }); f.text(x, y + 20, b, { size: 14, fill: C.mut, anchor: 'middle' }); }, dark = C.dark, edge = f.shade('metal', -.22);
    const KW = /^(async|function|return|await|try|catch)$/; const line = (x, y, s, o = {}) => { let at = 0; s.split(/(\s+|[(){};.])/).forEach(t => { if (t && t.trim()) code(f, x + at * cw('0', 12.5), y, t, { size: 12.5, fill: KW.test(t) ? C.plumD : /^\d+$/.test(t) ? C.sandD : C.ink, ...o }); at += t.length; }); };
    // 手机
    f.g({ id: f.id('phone') }, () => {
      const x = 24, w = 236, h = 482, y = B - h, i = x + 26, r = x + w - 26; [[x - 2, 108, 26], [x - 2, 150, 46], [x - 2, 204, 46]].forEach(([a, b, c]) => f.rect(a, y + b, 4, c, { r: 1.5, fill: edge })); f.rect(x + w - 2, y + 160, 4, 72, { r: 1.5, fill: edge });
      f.rect(x, y, w, h, { r: 42, fill: dark }); f.rect(x + 1.5, y + 1.5, w - 3, h - 3, { r: 41, fill: 'none', stroke: C.mut, sw: 1 }); f.rect(x + 9, y + 9, w - 18, h - 18, { r: 34, fill: C.white }); f.rect(x + w / 2 - 36, y + 19, 72, 21, { r: 10.5, fill: dark });
      f.text(i + 4, y + 35, '9:41', { size: 13, weight: 600 }); f.icon('wifi', r - 40, y + 22, { size: 16, tone: 'ink' }); f.icon('battery', r - 20, y + 22, { size: 17, tone: 'ink' });
      f.text(i, y + 86, 'New change', { size: 13.5, fill: C.mut }); f.para(i, y + 116, w - 48, 'Retry a failed payment once', { size: 21, weight: 600, lh: 27 });
      f.rect(i, y + 164, w - 52, 66, { r: 12, fill: C.zone }); f.para(i + 14, y + 188, w - 80, 'Waits two seconds, then charges again.', { size: 14, lh: 20 }); 
      f.mark(i + 8, y + 268, 'yes', { tone: 'tealD' }); f.text(i + 26, y + 273, '128 tests pass', { size: 14.5, weight: 500 }); f.icon('doc', i - 1, y + 288, { size: 18, tone: 'mut' }); f.text(i + 26, y + 302, `1 file, ${add + del} lines`, { size: 14.5, weight: 500 });
      f.rect(i - 6, y + 340, w - 40, 48, { r: 23, fill: C.badge }); f.text(x + w / 2, y + 370, 'See the change', { size: 17, weight: 600, fill: C.white, anchor: 'middle' }); f.text(x + w / 2, y + 415, 'Mute this thread', { size: 15, weight: 500, anchor: 'middle' }); f.rect(x + w / 2 - 44, y + h - 20, 88, 4, { r: 2, fill: dark }); label(x + w / 2, y - 40, 'Phone', 'glance');
    });
    // 笔记本
    f.g({ id: f.id('laptop') }, () => {
      const w = 500, h = 322, x = 300, y = B - 18 - h, sx = x + 11, sy = y + 13, sw = w - 22, sh = h - 24; f.rect(x, y, w, h, { r: 14, fill: dark }); f.circle(x + w / 2, y + 7, 2, { fill: C.mut }); f.rect(sx, sy, sw, sh, { r: 4, fill: C.white });
      f.rect(sx, sy, sw, 28, { r: 4, fill: C.zone2 }); [0, 1, 2].forEach(i => f.circle(sx + 14 + i * 14, sy + 14, 4, { fill: C.rail })); f.rect(sx + 128, sy + 4, 102, 24, { r: 4, fill: C.white }); f.text(sx + 140, sy + 20, 'pay.ts', { size: 13, weight: 600 }); f.text(sx + 246, sy + 20, 'pay.test.ts', { size: 13, fill: C.mut });
      f.rect(sx, sy + 28, 118, sh - 28, { fill: C.zone }); ['checkout', 'pay.ts', 'pay.test.ts', 'charge.ts', 'queue', 'worker.ts', 'README'].forEach((t, i) => { const yy = sy + 52 + i * 23, dir = i === 0 || i === 4; if (i === 1) f.rect(sx + 5, yy - 15, 108, 21, { r: 4, fill: C.tealT }); if (dir) f.path(`M${sx + 11},${yy - 7} l4,4 l4,-4`, { tone: 'mut', w: 1.4 }); f.text(sx + (dir || i === 6 ? 26 : 36), yy, t, { size: 12.5, weight: dir || i === 1 ? 600 : 400, fill: C.ink }); });
      const ex = sx + 118, tH = 78; CODE.forEach(([n, s, k], i) => { const yy = sy + 47 + i * 18.6; if (k) f.rect(ex, yy - 13.4, sw - 118, 18.6, { fill: k === '+' ? C.sageT : C.roseT }); code(f, ex + 34, yy, String(n), { size: 12.5, fill: C.mut, anchor: 'end' }); if (k) code(f, ex + 42, yy, k === '-' ? '−' : '+', { size: 12.5, fill: k === '+' ? C.sageD : C.roseD, weight: 600 }); line(ex + 58, yy, s); });
      f.rect(ex, sy + sh - tH, sw - 118, tH, { fill: 'lcd' }); code(f, ex + 14, sy + sh - tH + 23, '$ npm test', { size: 12.5, fill: C.darktext }); code(f, ex + 14, sy + sh - tH + 43, 'pay.test.ts  retries once', { size: 12.5, fill: C.darktext }); code(f, ex + 14, sy + sh - tH + 63, '128 passed, 0 failed', { size: 12.5, fill: f.mix('sage', C.white, .3) });
      f.path(`M${x - 34},${B - 18} H${x + w + 34} V${B - 10} q0,10 -16,10 H${x - 18} q-16,0 -16,-10 Z`, { fill: f.grad('base', [[0, 'metal'], [1, edge]]) }); f.path(`M${x + w / 2 - 44},${B - 18} h88 q0,7 -10,7 h-68 q-10,0 -10,-7 Z`, { fill: edge }); label(x + w / 2, y - 40, 'Laptop', 'work');
    });
    // 平板
    f.g({ id: f.id('tablet') }, () => {
      const w = 256, h = 388, x = 1096 - w, y = B - h, sx = x + 12, sy = y + 12, sw = w - 24, sh = h - 24; f.rect(x, y, w, h, { r: 22, fill: dark }); f.rect(x + 1.5, y + 1.5, w - 3, h - 3, { r: 21, fill: 'none', stroke: C.mut, sw: 1 }); f.circle(x + w / 2, y + 6.5, 1.8, { fill: C.mut }); f.rect(sx, sy, sw, sh, { r: 12, fill: C.white });
      f.text(sx + 14, sy + 28, 'pay.ts', { size: 15.5, weight: 600 }); f.text(sx + sw - 14, sy + 28, `+${add}`, { size: 14, weight: 600, fill: C.sageD, anchor: 'end' }); f.text(sx + sw - 38, sy + 28, `−${del}`, { size: 14, weight: 600, fill: C.roseD, anchor: 'end' }); f.line(sx, sy + 42, sx + sw, sy + 42);
      const S = [['  return charge(order);', '-'], ['  try {', '+'], ['    return await charge(', '+'], ['      order);', '+'], ['  } catch {', '+'], ['    await sleep(2000);', '+']]; S.forEach(([s, k], i) => { const yy = sy + 62 + i * 21; f.rect(sx, yy - 15, sw, 21, { fill: k === '+' ? C.sageT : C.roseT }); code(f, sx + 8, yy, k === '-' ? '−' : '+', { size: 12.5, weight: 600, fill: k === '+' ? C.sageD : C.roseD }); line(sx + 22, yy, s); });
      const by = sy + 198; f.path(`M${sx + 40},${by} l8,-10 l8,10 Z`, { fill: C.zone2 }); f.rect(sx + 10, by, sw - 20, 82, { r: 11, fill: C.zone2 }); f.circle(sx + 32, by + 22, 11, { fill: 'plum' }); f.text(sx + 32, by + 26.5, 'M', { size: 12.5, weight: 600, anchor: 'middle' }); f.text(sx + 50, by + 27, 'Two seconds?', { size: 14, weight: 600 }); f.para(sx + 22, by + 50, sw - 44, 'The bank’s own timeout is one, so two is safe.', { size: 13, lh: 18 });
      const r0 = sy + 314; f.rect(sx + 10, r0 - 14, sw - 20, 40, { r: 11, fill: C.white, stroke: C.line }); f.text(sx + 24, r0 + 11, 'Reply', { size: 14, fill: C.mut }); label(x + w / 2, y - 40, 'Tablet', 'read');
    });
    f.line(24, B + 1, 1096, B + 1, { tone: 'rail', w: 1.4 });
  },
},
];
