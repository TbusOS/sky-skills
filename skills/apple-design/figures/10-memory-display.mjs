// 内存、GPU、显示通路:一帧图从画出来到亮在屏上,中间经过哪些地方。
// 和 anthropic-design 图例库里的同名图讲同一件事,事实相同(地址、容量、驱动文件名),构图重新做。
// 两种屏各算各的:1080×1920 的一帧 8.3 MB(7.91 MiB),1080×2400 的一帧 9.89 MiB,都是每像素 4 字节。
import { C, tw, linear } from '../scripts/figkit.mjs';

const FHD = 1080 * 1920 * 4;      // 8,294,400 B = 8.3 MB
const TALL = 1080 * 2400 * 4;     // 10,368,000 B = 9.89 MiB
const MB = b => (b / 1e6).toFixed(1) + ' MB';
const MIB = b => (b / 1048576).toFixed(2) + ' MiB';

/** 一格"真的画面":天、山、太阳。t 0–1 是太阳走到哪(用来分辨第几帧);part < 1 只画到这么高,剩下留空。 */
function scene(f, key, x, y, w, h, t, o = {}) {
  const { r = 8, part = 1 } = o, id = f.def('sc' + key, id => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`);
  f.rect(x, y, w, h, { r, fill: C.white, stroke: part < 1 ? C.rail : undefined, dash: part < 1 ? '3 4' : undefined });
  f.raw(`<g clip-path="url(#${id})">`);
  const hh = h * part;
  const sky = f.grad('scsky', [[0, 'mist'], [1, 'sandT']]); if (part >= 1) f.rect(x, y, w, h, { fill: sky }); else f.rect(x, y, w, hh, { fill: C.mist });
  const sx = x + w * (0.14 + 0.72 * t), sy = y + h * (0.46 - 0.5 * Math.sin(Math.PI * t) * 0.55);
  f.circle(sx, sy, h * 0.12, { fill: C.white });
  if (part >= 1) {
    f.path(`M${x},${y + h * .74} L${x + w * .28},${y + h * .5} L${x + w * .5},${y + h * .72} L${x + w * .72},${y + h * .56} L${x + w},${y + h * .78} V${y + h} H${x} Z`, { fill: C.sage });
    f.path(`M${x},${y + h} V${y + h * .86} L${x + w * .4},${y + h * .74} L${x + w},${y + h * .9} V${y + h} Z`, { fill: C.sageD });
  } else f.rect(x, y + hh, w, h - hh, { fill: C.white });
  f.raw('</g>');
}
/** 等宽字里单独挑几个字符换色。parts: [[字, 色], …] */
function mono(f, x, y, size, parts, weight = 600) {
  f.raw(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" font-family="'SF Mono', ui-monospace, Menlo, Consolas, monospace">${parts.map(([s, c]) => `<tspan fill="${c}">${s}</tspan>`).join('')}</text>`);
}
/** 粗箭头:线宽和箭头一起放大。只走横竖直线。move 就加会走的白点。 */
function fat(f, x1, y1, x2, y2, o = {}) {
  const { w = 6, tone = 'blue', move } = o, col = tone === 'blue' ? C.blue : C.ink, L = w * 1.9, W = w * 1.35, ux = Math.sign(x2 - x1), uy = Math.sign(y2 - y1), ex = x2 - ux * L, ey = y2 - uy * L;
  if (move) f.flow([[x1, y1], [ex, ey]], { w, head: false }); else f.path(`M${x1},${y1} L${ex},${ey}`, { stroke: col, w, cap: 'butt' });
  f.poly([[ex + uy * W, ey + ux * W], [x2, y2], [ex - uy * W, ey - ux * W]], { close: true, fill: col });
}
/** 一段地址:方块 + 两行字。居中。 */
function seg(f, x, y, w, h, t, s, o = {}) {
  const { fill = C.zone2, fg = C.ink, size = 14, r = 6, mono: m } = o;
  f.rect(x, y, w, h, { r, fill, stroke: o.stroke, sw: o.sw || 1.2, box: 1 });
  if (t) f.text(x + w / 2, y + h / 2 + (s ? -3 : 5), t, { size, weight: 600, fill: fg, anchor: 'middle' });
  if (s) f.text(x + w / 2, y + h / 2 + 16, s, { size: 12.5, fill: o.sfg || fg, anchor: 'middle', mono: m });
}

export default [
{
  name: 'what-is-a-frame', w: 1120, h: 612,
  aria: 'One 1080 by 2400 frame drawn as a tall {accent} rectangle of 9.89 mebibytes, with the three memories inside the chip drawn as squares at the same area scale beside it: 20, 79 and 633 times smaller',
  tag: { en: 'What a frame is · drawn to one scale', zh: '一帧有多大 · 同一比例画出来' },
  cap: { en: 'Area is bytes, and the scale is the same everywhere: the {accent} sheet is one frame, the black squares are all the memory the chip carries. Nobody has to be told that it does not fit.', zh: '面积就是字节数，全图一个比例。{强调}的是一帧，三个黑方块是芯片里自带的内存。装不装得下，看一眼就知道，不用再解释。' },
  draw(f) {
    const chip = [['GPU L2 cache', 512 * 1024, '512 KiB'], ['Display line buffer', 2048 * 16 * 4, '128 KiB · 2048 × 16 lines'], ['GPU tile buffer', 16 * 1024, '16 KiB']];
    f.title(`One frame is ${Math.round(TALL / chip[0][1])} times bigger than the largest memory on the chip`, 'a 1080 × 2400 phone screen; area is bytes, one scale for the whole figure');
    const H = 440, W = H * 1080 / 2400, k = TALL / (W * H), X = 24, Y = 104;
    f.rect(X, Y, W, H, { r: 10, fill: C.blue });
    f.text(X + 22, Y + 42, 'One frame', { size: 17, weight: 600, fill: C.white });
    f.text(X + 19, Y + 300, (TALL / 1048576).toFixed(2), { size: 66, weight: 600, fill: C.white, spacing: '-0.03em' });
    f.text(X + 22, Y + 330, 'MiB', { size: 22, weight: 600, fill: C.white });
    f.text(X + 22, Y + 376, '60 of these', { size: 14, fill: C.white }); f.text(X + 22, Y + 396, 'every second', { size: 14, fill: C.white });
    // 一个像素
    f.rect(X + W - 30, Y + 66, 9, 9, { fill: C.white });
    f.path(`M${X + W - 21},${Y + 66} L272,${Y + 6} M${X + W - 21},${Y + 75} L272,${Y + 76}`, { tone: 'gray', w: 1 });
    ['R', 'G', 'B', 'A'].forEach((c, i) => { f.rect(276 + i * 58, Y + 6, 54, 70, { r: 8, fill: [C.rose, C.sage, C.mist, C.zone2][i] }); f.text(303 + i * 58, Y + 49, c, { size: 22, weight: 600, anchor: 'middle' }); });
    f.text(526, Y + 36, 'One pixel is 4 bytes', { size: 17, weight: 600 });
    f.text(526, Y + 62, `1080 × 2400 × 4 = ${TALL.toLocaleString('en-US')} bytes, nothing compressed`, { size: 14, fill: C.mut });
    // 片上内存,同一面积比例
    f.line(276, Y + 116, 1096, Y + 116);
    f.text(276, Y + 146, 'All the memory the chip can use for pictures, at the same scale', { size: 14, weight: 600 });
    const base = Y + 246;
    chip.forEach(([n, b, s], i) => {
      const x = 276 + i * 280, a = Math.sqrt(b / k);
      f.rect(x, base - a, a, a, { r: Math.min(5, a / 5), fill: C.ink });
      const num = String(Math.round(TALL / b));
      f.text(x - 3, base + 84, num, { size: 64, weight: 600, spacing: '-0.03em' });
      f.text(x + tw(num, 64, 600) * .96 + 4, base + 84, '× too small', { size: 15, weight: 600 });
      f.text(x, base + 116, n, { size: 15, weight: 600 }); f.text(x, base + 138, s, { size: 13, fill: C.mut });
    });
    f.line(276, base + 162, 1096, base + 162);
    f.text(276, base + 192, 'So the frame lives in DRAM, and every block on the chip works on a piece of it.', { size: 14, weight: 600 });
    f.foot('The 16-line buffer is the driver’s own number: “a Cluster window has 2048 x 16 line buffer”, …_drm_vop2.c:500.');
  },
},
{
  name: 'buffer-roles', w: 1120, h: 588,
  aria: 'Two fixed blocks of memory, A and B, across three frames: in each frame the block the panel reads is {accent}, and {accent} hops from B to A to B at every vsync while the addresses on the left never change',
  tag: { en: 'Front and back · two jobs, taking turns', zh: '前缓冲和后缓冲 · 两份差事轮着干' },
  cap: { en: 'Rows are addresses, columns are frames. Follow the {accent} and you see a role hopping; follow a row and you see that the memory itself never went anywhere. The picture half drawn in one column is the picture on screen in the next.', zh: '一行是一块内存，一列是一帧。顺着{强调}色看，是角色在跳；顺着一行看，内存从没挪过地方。这一列里画了一半的图，下一列就上了屏。' },
  draw(f) {
    f.title('Front and back are jobs, not places', 'two blocks of DRAM, 1080 × 1920, three frames in a row');
    const X = [250, 545, 840], W = 256, H = 134, Y = [130, 280], S = [0.3, 0.42, 0.54, 0.66];
    ['Frame N', 'Frame N+1', 'Frame N+2'].forEach((t, i) => f.text(X[i] + W / 2, 114, t, { size: 14, weight: 600, fill: C.mut, anchor: 'middle' }));
    [['Block A', '0x8000_0000'], ['Block B', '0x8080_0000']].forEach(([n, a], r) => {
      f.text(24, Y[r] + 56, n, { size: 22, weight: 600 }); f.text(24, Y[r] + 82, a, { size: 15, mono: true, fill: C.mut });
      X.forEach((x, c) => {
        const front = (r + c) % 2 === 1, y = Y[r];
        f.rect(x, y, W, H, { r: 16, fill: front ? C.blue : C.zone, box: 1 });
        scene(f, `${r}${c}`, x + 14, y + 14, 132, H - 28, front ? S[c] : S[c + 1], { part: front ? 1 : 0.62 });
        f.text(x + 160, y + 56, front ? 'Front' : 'Back', { size: 20, weight: 600, fill: front ? C.white : C.ink });
        f.para(x + 160, y + 79, 90, front ? 'the panel reads it' : 'the GPU draws it', { size: 13, fill: front ? C.white : C.mut, lh: 18 });
      });
    });
    // 寄存器
    const ry = 446;
    f.text(24, ry + 26, 'Base address', { size: 15, weight: 600 }); f.text(24, ry + 46, 'one 32-bit register', { size: 13, fill: C.mut });
    X.forEach((x, c) => { f.rect(x, ry, W, 60, { r: 14, fill: C.ink, box: 1 }); f.text(x + W / 2, ry + 37, c % 2 ? '0x8000_0000' : '0x8080_0000', { size: 20, weight: 600, mono: true, fill: C.white, anchor: 'middle' }); });
    [525.5, 820.5].forEach(x => { f.line(x, 118, x, ry + 60, { tone: 'ink', w: 1.2 }); f.pill(x, 110, 'vsync', { tone: 'ink' }); });
    f.foot(['Nothing was copied, moved or renamed. At each vsync one register took the other address, and the two blocks traded jobs.', 'The number in the register is always the address of the front block.']);
  },
},
{
  name: 'page-flip', w: 1120, h: 560,
  aria: 'The frame buffer base address before and after a vsync in very large digits: only one hex digit changes, from 3 to B, and the pointer lands on the other half of an unchanged memory bar',
  tag: { en: 'Page flip · one digit changes', zh: '翻页 · 只变了一位数' },
  cap: { en: 'The two halves are the same drawing. The only differences are one hex digit and where the arrow lands, so that is all a page flip is. The vsync line in the middle is the moment the hardware picks the new value up.', zh: '左右两半是同一张图，不同的只有一位十六进制数，和箭头落在哪。翻页就是这么点事。中间那条 vsync 线，是硬件真正采用新值的时刻。' },
  draw(f) {
    f.title('A page flip changes one register, not one pixel', 'frame buffer base address, 1080 × 1920, two buffers');
    const half = (x0, after) => {
      f.text(x0, 122, after ? 'After' : 'Before', { size: 14, weight: 600, fill: C.mut });
      mono(f, x0 - 2, 190, 62, [['0x8', C.ink], [after ? 'B' : '3', after ? C.blue : C.ink], ['21_0000', C.ink]]);
      const y = 316, h = 92, S = [[0, 38], [41, 176], [220, 176], [399, 89]];
      const tx = x0 + (after ? 308 : 129), sx = x0 + 129;
      f.arrow(after ? [[sx, 210], [sx, 262], [tx, 262], [tx, y - 6]] : [[sx, 210], [tx, y - 6]], { tone: after ? 'blue' : 'ink', w: after ? 2.4 : 2, r: 12 });
      S.forEach(([a, w], i) => seg(f, x0 + a, y, w, h, ['', 'Buffer A', 'Buffer B', ''][i], ['', after ? 'being drawn' : 'on screen', after ? 'on screen' : 'being drawn', ''][i], { fill: i === 1 || i === 2 ? C.zone2 : C.zone, size: 17, r: 10 }));
      f.text(x0 + 42, y + h + 22, '0x8321_0000', { size: 13, mono: true, fill: C.mut }); f.text(x0 + 221, y + h + 22, '0x8B21_0000', { size: 13, mono: true, fill: C.mut });
    };
    half(24, false); half(608, true);
    f.line(560, 128, 560, 430, { tone: 'ink', w: 1.2 }); f.pill(560, 116, 'vsync', { tone: 'ink' });
    f.line(24, 458, 1096, 458);
    f.text(24, 514, '4 bytes', { size: 34, weight: 600 }); f.text(24, 538, 'written, once per frame', { size: 13, fill: C.mut });
    f.text(230, 514, '0 bytes', { size: 34, weight: 600 }); f.text(230, 538, `of the ${MB(FHD)} picture moved`, { size: 13, fill: C.mut });
    f.para(608, 496, 480, 'The register takes the new value at vsync, not when software writes it. Let it change in the middle of a scan and the glass gets the top of one frame and the bottom of another.', { size: 14, lh: 21 });
  },
},
{
  name: 'copy-vs-share', w: 1120, h: 600,
  aria: 'The same producer, consumer and memory drawn twice: on the left a {accent} block moves 8.3 megabytes between two copies of the picture, on the right both arrows land on the one picture and nothing moves',
  tag: { en: 'Copy or share · one difference', zh: '拷贝还是共享 · 只差一处' },
  cap: { en: 'Both halves use the same coordinates, so the one difference is easy to find: the {accent} block. Read any other diagram the same way. If you cannot point at the block that copies, nothing was copied.', zh: '左右两半坐标完全一样，差别只有一处：那个{强调}块。看别人的图也用这条：指不出哪一块在拷贝，那就没有拷贝。' },
  draw(f) {
    f.title('If you cannot point at the copy, there was no copy', 'handing one 1080 × 1920 frame from a producer to a consumer');
    const half = (x0, copy) => {
      f.rect(x0, 92, 524, 360, { r: 22, fill: C.zone });
      f.text(x0 + 28, 134, copy ? 'Copy' : 'Share', { size: 24, weight: 600 });
      f.card(x0 + 28, 156, 166, 62, { title: 'Producer', sub: 'writes the frame' }); f.card(x0 + 330, 156, 166, 62, { title: 'Consumer', sub: 'reads the frame' });
      const y = 292, h = 136; f.rect(x0 + 28, y, 468, h, { r: 16, fill: C.white });
      f.text(x0 + 28, y - 12, 'DRAM', { size: 13, weight: 600, fill: C.mut });
      const p = (x, k) => scene(f, k, x, y + 16, 146, 104, 0.4);
      if (copy) {
        p(x0 + 38, 'a'); p(x0 + 340, 'b');
        f.arrow([[x0 + 111, 218], [x0 + 111, y + 10]], { tone: 'ink' }); f.arrow([[x0 + 413, y + 12], [x0 + 413, 224]], { tone: 'ink' });
        f.arrow([[x0 + 188, y + 68], [x0 + 336, y + 68]], { tone: 'blue', w: 2.4 });
        f.rect(x0 + 208, y + 38, 100, 60, { r: 12, fill: C.blue, box: 1 }); f.text(x0 + 258, y + 63, 'copy', { size: 13, fill: C.white, anchor: 'middle' }); f.text(x0 + 258, y + 84, MB(FHD), { size: 17, weight: 600, fill: C.white, anchor: 'middle' });
      } else {
        p(x0 + 189, 'c');
        f.arrow([[x0 + 111, 218], [x0 + 111, 250], [x0 + 230, 250], [x0 + 230, y + 10]], { tone: 'ink' }); f.arrow([[x0 + 294, y + 12], [x0 + 294, 250], [x0 + 413, 250], [x0 + 413, 224]], { tone: 'ink' });
      }
    };
    half(24, true); half(572, false);
    const bw = 2 * FHD * 60 / 1e9;
    f.text(24, 516, `${(2 * FHD / 1e6).toFixed(1)} MB`, { size: 40, weight: 600 }); f.text(24, 542, 'of memory for one picture', { size: 13, fill: C.mut });
    f.text(264, 516, `${bw.toFixed(1)} GB/s`, { size: 40, weight: 600 }); f.text(264, 542, 'spent reading and writing it, at 60 frames', { size: 13, fill: C.mut });
    f.text(572, 516, MB(FHD), { size: 40, weight: 600 }); f.text(572, 542, 'of memory for one picture', { size: 13, fill: C.mut });
    f.text(812, 516, 'Nothing', { size: 40, weight: 600 }); f.text(812, 542, 'moves; only a handle changes hands', { size: 13, fill: C.mut });
    f.foot('“Hand it over”, “send it”, “upload it” are said about both. The words cannot tell you which one happened; the drawing can.');
  },
},
{
  name: 'address-spaces', w: 1120, h: 604,
  aria: 'One 60 kibibyte buffer followed through three stacked address bars, process, system and device; it has a different start address in each, printed large on the left, and only the system bar really stores the bytes',
  tag: { en: 'Address spaces · one buffer, three numbers', zh: '地址空间 · 一块内存三个号码' },
  cap: { en: 'Follow the pale {accent} band down: it is always the same bytes, and the number on the left is always different. Only the solid {accent} block stores anything. The outlined one is a name for it, the hatched one is a window onto it.', zh: '顺着{浅强调}色的带子往下看：始终是同一批字节，左边的号码却每次都不同。只有实心{强调}那块真的存着东西；描边的是它的名字，斜线的是看它的窗口。' },
  draw(f) {
    f.title('One buffer, three addresses, all correct at the same time', 'the same 60 KiB seen from a process, from the system, and from a device');
    const X = 330, H = 84, Y = [104, 262, 420], W = 220, bx = [540, 662, 440];
    // 带子先画
    [0, 1].forEach(i => f.poly([[bx[i], Y[i] + H], [bx[i] + W, Y[i] + H], [bx[i + 1] + W, Y[i + 1]], [bx[i + 1], Y[i + 1]]], { close: true, fill: C.tint }));
    const L = [['Process', '0x0055_0000', 'what the pointer holds'], ['System', '0x8020_0000', 'where the bytes are'], ['Device', '0x0100_0000', 'what the DMA must be given']];
    L.forEach(([n, a, s], i) => { f.text(24, Y[i] + 20, n, { size: 15, weight: 600 }); f.text(22, Y[i] + 56, a, { size: 34, weight: 600, mono: true }); f.text(24, Y[i] + 80, s, { size: 13, fill: C.mut }); });
    const B = (i, x, w, t, s, o) => seg(f, x, Y[i], w, H, t, s, { r: 10, size: 15, ...o });
    const out = { fill: C.white, stroke: C.rail, sfg: C.mut };
    B(0, X, bx[0] - X - 3, '.text', 'read-only', out); B(0, bx[0] + W + 3, 1096 - bx[0] - W - 3, 'heap', '', out);
    B(0, bx[0], W, 'mapped buffer', 'a name', { fill: C.tint, stroke: C.blue, sw: 1.6 });
    B(1, X, bx[1] - X - 3, 'DRAM', ''); B(1, bx[1] + W + 3, 92, 'DRAM', ''); B(1, bx[1] + W + 98, 1096 - bx[1] - W - 98, 'registers', '', { fill: C.zone });
    B(1, bx[1], W, 'the buffer', 'the only real copy', { fill: C.blue, fg: C.white });
    B(2, X, bx[2] - X - 3, 'local', ''); B(2, bx[2] + W + 3, 1096 - bx[2] - W - 3, 'the device’s own memory', '');
    B(2, bx[2], W, '', '', { fill: f.hatch({ tone: 'blue', gap: 9, w: 1.2, bg: C.tint }), stroke: C.blue, sw: 1.6 });
    f.pill(bx[2] + W / 2, Y[2] + H / 2, 'host window, stores nothing', { tone: 'white' });
    // 翻译
    const mid = i => (Y[i] + H + Y[i + 1]) / 2, cx = i => (bx[i] + bx[i + 1] + W) / 2;
    f.pill(cx(0), mid(0), 'CPU MMU', { tone: 'ink', size: 14, h: 30, pad: 18 }); f.text(1096, mid(0) + 5, 'page tables in DRAM', { size: 13, fill: C.mut, anchor: 'end' });
    f.pill(cx(1), mid(1), 'device MMU', { tone: 'ink', size: 14, h: 30, pad: 18 }); f.text(1096, mid(1) + 5, 'its own page tables, also in DRAM', { size: 13, fill: C.mut, anchor: 'end' });
    f.foot(['A pointer means nothing by itself. Give the device the top number and it faults, or quietly reads the wrong place.', 'A number needs the name of its space, the way a phone number needs a country code.'], { y: 556 });
  },
},
{
  name: 'gpu-tile-render', w: 1120, h: 692,
  aria: 'A phone screen divided into tiles with one tile magnified to its 16 by 16 pixels, where two triangles are drawn and depth tested on the chip; the finished tile goes to DRAM once, one kibibyte, against six memory accesses per pixel in immediate mode',
  tag: { en: 'Tile rendering · finish it, then write it', zh: '分块渲染 · 画完一块才写出去' },
  cap: { en: 'The big grid is one tile at full detail, computed from two real triangles. All the work happens inside it, on the chip. The strip at the bottom is why phones bother: one trip to memory instead of six.', zh: '中间的大格子是一块的全部像素，两个三角形是真算出来的。活全在片上干完。手机为什么要费这个事，看最下面那一条：去一趟内存，不是六趟。' },
  draw(f) {
    f.title('The GPU never holds the frame, only the tile it is painting', `1080 × 2400 cut into 16 × 16 tiles, 68 × 150 = ${(68 * 150).toLocaleString('en-US')} of them; the last column hangs half off the edge`);
    // 屏:每个小格 = 4×4 块
    const px = 24, py = 100, W = 180, HH = 400, c = W / (1080 / 64), id = f.def('scr', id => `<clipPath id="${id}"><rect x="${px}" y="${py}" width="${W}" height="${HH}" rx="14"/></clipPath>`);
    const nr = 14, nc = 9;
    f.raw(`<g clip-path="url(#${id})">`);
    f.rect(px, py, W, HH, { fill: C.zone }); f.rect(px, py, W, nr * c, { fill: C.rail }); f.rect(px, py + nr * c, nc * c, c, { fill: C.rail });
    let d = ''; for (let i = 1; i < 17; i++) d += `M${(px + i * c).toFixed(2)},${py} v${HH} `; for (let i = 1; i < 38; i++) d += `M${px},${(py + i * c).toFixed(2)} h${W} `;
    f.path(d, { stroke: C.white, w: 1.2, cap: 'butt' });
    f.raw('</g>');
    const tx = px + nc * c, ty = py + nr * c; f.rect(tx - 1, ty - 1, c + 2, c + 2, { r: 1.5, fill: C.blue });
    f.text(px, py + HH + 24, 'grey is done, pale is waiting', { size: 13, fill: C.mut }); f.text(px, py + HH + 42, 'drawn 4 times coarser', { size: 13, fill: C.mut });
    // 放大的一块
    const gx = 292, gy = 118, g = 18.5, N = 16, G = g * N;
    f.path(`M${tx + c + 1},${ty} L${gx - 2},${gy} M${tx + c + 1},${ty + c} L${gx - 2},${gy + G}`, { tone: 'blue', w: 1.2 });
    const inside = ([a, b, e], x, y) => { const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); const u = s(a, b), v = s(b, e), w = s(e, a); return (u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0); };
    const far = [[-3, 4], [19, -4], [13, 19]], near = [[3.5, 15.6], [6.2, 2.2], [15.4, 12.4]];
    const cells = { [C.zone]: '', [C.rail]: '', [C.ink]: '' };
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const X = q + .5, Y = r + .5, col = inside(near, X, Y) ? C.ink : inside(far, X, Y) ? C.rail : C.zone; cells[col] += `M${(gx + q * g + .7).toFixed(1)},${(gy + r * g + .7).toFixed(1)} h${(g - 1.4).toFixed(1)} v${(g - 1.4).toFixed(1)} h-${(g - 1.4).toFixed(1)} Z `; }
    for (const [col, dd] of Object.entries(cells)) f.path(dd, { fill: col });
    f.rect(gx - 5, gy - 5, G + 10, G + 10, { r: 8, fill: 'none', stroke: C.blue, sw: 2.4 });
    f.text(gx - 4, gy + G + 32, 'One tile, 256 pixels', { size: 17, weight: 600 }); f.para(gx - 4, gy + G + 54, 300, 'The 16 KiB tile buffer holds its colour, its depth and its samples.', { size: 13, fill: C.mut, lh: 18 });
    // 三步 + 写出
    const sx = 664;
    [['Rasterise', 'which pixels does this triangle touch?'], ['Depth test', 'is something already in front?'], ['Blend', 'mix it with what is here']].forEach(([t, s], i) => { const y = 122 + i * 62; f.badge(sx + 12, y + 12, i + 1, { tone: 'line', r: 13 }); f.text(sx + 40, y + 10, t, { size: 16, weight: 600 }); f.text(sx + 40, y + 31, s, { size: 13.5, fill: C.mut }); });
    f.text(1096, 196, 'no memory traffic', { size: 13.5, weight: 600, anchor: 'end' }); f.text(1096, 215, 'in any of the three', { size: 13, fill: C.mut, anchor: 'end' });
    const ay = 366; f.arrow([[gx + G + 6, ay], [864, ay]], { tone: 'blue', w: 3 });
    f.text(sx, ay - 16, '1 KiB, once', { size: 17, weight: 600, fill: C.blue }); f.text(sx, ay + 27, '16 × 16 × 4 bytes, in one burst', { size: 13, fill: C.mut });
    f.rect(870, ay - 44, 226, 88, { r: 14, fill: C.ink, box: 1 }); f.text(983, ay - 2, 'DRAM', { size: 20, weight: 600, fill: C.white, anchor: 'middle' }); f.text(983, ay + 20, 'the tile exists here only now', { size: 12.5, fill: C.darkmut, anchor: 'middle' });
    // 对比
    const y = 568; f.line(292, y - 58, 1096, y - 58);
    f.text(288, y - 28, 'Trips to memory for one pixel painted three layers deep', { size: 14, weight: 600 });
    const sq = (x, yy, t, foc) => { f.rect(x, yy, 58, 26, { r: 7, fill: foc ? C.blue : C.zone2, box: 1 }); f.text(x + 29, yy + 18, t, { size: 13, weight: 600, fill: foc ? C.white : C.ink, anchor: 'middle' }); };
    f.text(288, y + 6, 'Straight to memory, nothing kept on the chip', { size: 13.5 }); ['read', 'write', 'read', 'write', 'read', 'write'].forEach((t, i) => sq(664 + i * 63, y - 12, t));
    f.text(288, y + 48, 'Tile by tile', { size: 13.5 }); sq(664, y + 30, 'write', true); f.text(740, y + 48, 'a phone shares this bus with every other block', { size: 13, fill: C.mut });
    f.foot('Tiling saves bandwidth, not arithmetic. The tile buffer is small on purpose: it has to fit a pocket’s power budget.');
  },
},
{
  name: 'gpu-memory-flow', w: 1120, h: 600,
  aria: 'A black memory bar in the middle with the CPU and the opened GPU above it and the display controller below; every arrow starts or ends on the bar, and the two {accent} flows are finished pixels going into the back buffer and out of the front buffer',
  tag: { en: 'Who reads, who writes · around the memory', zh: '谁读谁写 · 以内存条为中心' },
  cap: { en: 'Arrows point the way the bytes travel. Count the ones that join two blocks directly and you get none: that is the whole point. {Accent} is the picture itself, so the moving dots show both ends of a frame at once.', zh: '箭头朝着字节走的方向。数一数有几根直接连着两个模块：一根也没有，这张图要说的就是这个。{强调}色是画面本身，会动的点让人同时看到一帧的写入和读出。' },
  draw(f) {
    f.title('Nobody hands anyone a frame; they only meet in memory', 'a phone chip drawing one frame while it shows the previous one, 1080 × 1920');
    const y = 262, h = 104, S = [[24, 140, 'Commands', '64 KiB'], [167, 140, 'Page tables', '2 MiB'], [310, 250, 'Textures', '48 MiB'], [563, 265, 'Front buffer', MB(FHD)], [831, 265, 'Back buffer', MB(FHD)]];
    f.rect(16, y - 8, 1088, h + 16, { r: 18, fill: C.ink });
    S.forEach(([x, w, t, s], i) => seg(f, x, y, w, h, t, s, { fill: i > 2 ? C.blue : [C.plum, C.sage, C.teal][i], fg: C.white, sfg: C.white, size: 17, r: 12 }));
    // 上:CPU 和打开的 GPU
    f.card(24, 116, 140, 70, { title: 'CPU', sub: 'fills commands', align: 'center' });
    f.rect(187, 84, 909, 112, { r: 18, fill: C.zone }); f.text(205, 107, 'GPU, opened up', { size: 13, weight: 600, fill: C.mut });
    f.card(203, 118, 130, 68, { title: 'GPU MMU', align: 'center' });
    f.card(354, 118, 162, 68, { title: 'L2 cache', sub: '512 KiB', align: 'center' });
    f.card(548, 118, 224, 68, { title: 'Shader cores', sub: 'compute, keep nothing', align: 'center' });
    f.card(874, 118, 200, 68, { title: 'Tile buffer', sub: '16 KiB, one tile', align: 'center' });
    f.arrow([[516, 152], [546, 152]]); f.arrow([[772, 152], [872, 152]]);
    f.arrow([[78, 186], [78, 252]], { tone: 'ink' }); f.arrow([[104, 254], [104, 192]], { tone: 'ink' });
    f.arrow([[237, 254], [237, 190]], { tone: 'ink' }); f.arrow([[435, 254], [435, 190]], { tone: 'ink' });
    fat(f, 974, 186, 974, 253, { w: 5, move: 1 });
    f.text(249, 232, 'walks them', { size: 13, fill: C.mut }); f.text(447, 232, 'reads', { size: 13, fill: C.mut }); f.text(958, 232, 'writes finished tiles', { size: 13.5, weight: 600, anchor: 'end' });
    // 下:显示侧
    const dy = 472; fat(f, 695, 374, 695, dy - 33, { w: 5, move: 1 });
    f.text(711, 408, 'reads it out, never writes', { size: 13.5, weight: 600 });
    f.card(600, dy - 32, 190, 68, { title: 'Display controller', sub: 'fetch DMA', align: 'center' }); fat(f, 790, dy, 867, dy, { w: 5, move: 1 });
    f.card(868, dy - 32, 120, 68, { title: 'DSI', sub: 'serialises', align: 'center' }); fat(f, 988, dy, 1037, dy, { w: 5, move: 1 });
    f.rect(1038, dy - 52, 58, 104, { r: 9, fill: C.ink }); scene(f, 'p', 1042, dy - 48, 50, 96, 0.5, { r: 6 });
    // 左下:装不下
    f.text(22, 456, MB(FHD), { size: 44, weight: 600, spacing: '-0.02em' }); f.text(24, 484, 'is one frame', { size: 14, fill: C.mut });
    f.text(262, 456, '512 KiB', { size: 44, weight: 600, spacing: '-0.02em' }); f.text(264, 484, 'is the most the GPU can hold', { size: 14, fill: C.mut });
    f.foot(['The CPU link is two arrows because it both reads and writes. One double-headed arrow would only say that the direction is unknown.', 'Segment widths are not to scale; sizes are printed.']);
  },
},
{
  name: 'gpu-dataflow', w: 1120, h: 724,
  aria: 'A vertical tower of DDR addresses in the centre with the CPU and the display on its left and the opened GPU on its right; seven numbered accesses all end on the tower, and the three that leave the GPU port are {accent}',
  tag: { en: 'GPU accesses · an address tower', zh: 'GPU 的七次访问 · 中间一座地址塔' },
  cap: { en: 'Arrows point where the address goes, so every one of them ends on the tower. The capacities printed inside the GPU do the arguing: none of them can hold a frame, so nothing can have been moved in.', zh: '箭头朝着地址发出去的方向，所以每一根都落在中间的塔上。GPU 里面标了每块存储的容量：哪一块都装不下一帧，那就不可能有东西被“搬进去”。' },
  draw(f) {
    f.title('Nothing is ever moved into the GPU', 'one frame on a phone-class chip: the GPU is one more block that sends out addresses');
    const tx = 430, tw0 = 260, T = [['Command buffer', '64 KiB', '0x8000_0000', 64], ['Page tables', '2 MiB', '0x8001_0000', 64], ['Textures, meshes', '48 MiB', '0x8021_0000', 104], ['Front buffer', MB(FHD), '0x8321_0000', 96], ['Back buffer', MB(FHD), '0x8B21_0000', 96]];
    let y = 176; const cy = [];
    f.rect(tx - 10, y - 10, tw0 + 20, T.reduce((a, t) => a + t[3] + 3, 0) + 17, { r: 20, fill: C.ink });
    T.forEach(([n, s, a, h]) => { f.rect(tx, y, tw0, h, { r: 11, fill: C.white, box: 1 }); f.text(tx + 18, y + h / 2 - 4, n, { size: 15, weight: 600 }); f.text(tx + tw0 - 18, y + h / 2 - 4, s, { size: 13, fill: C.mut, anchor: 'end' }); f.text(tx + 18, y + h / 2 + 17, a, { size: 13, mono: true, fill: C.mut }); cy.push(y + h / 2); y += h + 3; });
    const bottom = y - 3;
    f.text(tx + tw0 / 2, bottom + 32, 'DDR, one address space for everyone', { size: 13, weight: 600, anchor: 'middle' });
    // CPU
    f.rect(24, 96, 306, 196, { r: 18, fill: C.zone }); f.text(46, 130, 'CPU cluster', { size: 17, weight: 600 });
    f.para(46, 158, 264, 'Fills the command buffer, rings one doorbell, and never touches a pixel again.', { size: 13.5, fill: C.mut, lh: 20 });
    f.para(46, 236, 264, 'Without coherent memory it flushes its cache first, or the GPU reads old bytes.', { size: 13.5, lh: 20 });
    // GPU
    f.rect(790, 96, 306, bottom + 10 - 96, { r: 18, fill: C.zone }); f.text(826, 130, 'GPU, opened up', { size: 17, weight: 600 });
    [0, 1, 2, 3].forEach(i => { f.rect(826 + i * 63, 150, 55, 55, { r: 10, fill: C.white, shadow: true, box: 1 }); f.icon('chip', 841.5 + i * 63, 165.5); });
    f.text(826, 228, 'four shader cores', { size: 13, fill: C.mut });
    f.card(826, 248, 244, 66, { title: 'GPU MMU', sub: 'its own page tables, kept in DDR' });
    f.card(826, 326, 244, 66, { title: 'L2 cache', sub: '512 KiB, 1/16 of a frame' });
    f.card(826, 404, 244, 66, { title: 'Tile buffer', sub: '16 KiB, one 16 × 16 tile' });
    f.para(826, 512, 250, `A frame is ${MB(FHD)}. It fits in none of these, so it stays in DDR.`, { size: 17, weight: 600, lh: 25 });
    f.rect(784, cy[1] - 24, 12, cy[4] - cy[1] + 48, { r: 6, fill: C.blue });
    const line = (i, a, b, t, tone, n) => { f.arrow([[a, cy[i]], [b, cy[i]]], { tone, w: tone === 'blue' ? 2.4 : 1.5 }); f.badge((a + b) / 2 + (a > b ? 6 : -4), cy[i], n, { tone: tone === 'blue' ? 'blue' : 'ink' }); f.text((a + b) / 2 + (a > b ? 6 : -4), cy[i] - 18, t, { size: 13, anchor: 'middle' }); };
    line(1, 784, 706, 'walk', 'blue', 3); line(2, 784, 706, 'read', 'blue', 4); line(4, 784, 706, 'write', 'blue', 5);
    line(0, 330, 414, 'write', 'ink', 1); line(3, 330, 414, 'read', 'ink', 7);
    // 门铃和回执
    f.arrow([[330, 112], [788, 112]], { tone: 'ink' }); f.arrow([[788, 140], [332, 140]], { tone: 'ink', dash: '4 4' });
    f.badge(380, 112, 2, { tone: 'ink' }); f.badge(738, 140, 6, { tone: 'ink' });
    f.pill(560, 112, 'doorbell, one register', { tone: 'white' }); f.pill(560, 140, 'finished', { tone: 'white' });
    // 显示
    const dy = cy[3]; f.card(150, dy - 44, 180, 88, { title: 'Display controller', sub: 'reads all the time' }); f.arrow([[150, dy], [100, dy]], { tone: 'gray' });
    f.rect(24, dy - 68, 74, 136, { r: 11, fill: C.ink }); scene(f, 'p', 29, dy - 63, 64, 126, 0.5, { r: 7 });
    f.text(24, dy + 92, 'DSI and D-PHY, 4 lanes, 1 Gbps each', { size: 13, fill: C.mut });
    f.foot(['“Upload” is a word from desktop cards, which carry memory of their own. On this chip it means: put it at another DDR address.', 'All five regions share 6.4 GB/s, which is why the display can suffer when the GPU is busy.']);
  },
},
{
  name: 'vram-dataflow', w: 1120, h: 714,
  aria: 'A graphics card drawn standing in the PCIe slot of a motherboard; the {accent} path lifts 48 mebibytes of mapped host pages through the connector into the copy engine and up into video memory, where shaders and display use them without crossing the slot again',
  tag: { en: 'Discrete card · one connector between two memories', zh: '独立显卡 · 两块内存隔着一个插槽' },
  cap: { en: 'It is drawn the way it is built: the card stands in a slot, and the slot is the only way in. The two stacks on the motherboard are the same pages, so mapping them moved nothing. The {accent} line is the copy.', zh: '照着实物画：显卡插在槽里，槽是唯一的入口。主板上左右两摞是同一批页面，建映射那一步什么都没搬。{强调}线才是真正的拷贝。' },
  draw(f) {
    f.title('Here the upload is real: 48 MiB cross one connector, once', 'a desktop graphics card with its own memory, standing in its slot');
    // 显卡
    f.rect(170, 92, 926, 292, { r: 14, fill: C.zone }); f.rect(156, 84, 12, 330, { r: 3, fill: C.rail });
    const S = [[194, 270, 'Front buffer', 'on screen'], [467, 270, 'Back buffer', 'being drawn'], [740, 332, 'Textures', '48 MiB, uploaded once']];
    f.rect(186, 108, 894, 88, { r: 16, fill: C.ink });
    S.forEach(([x, w, t, s], i) => seg(f, x, 116, w, 72, t, s, { fill: i === 2 ? C.blue : C.darkbar, fg: C.white, sfg: i === 2 ? C.white : C.darktext, size: 15, r: 10 }));
    f.text(194, 218, 'Its own video memory', { size: 13, weight: 600, fill: C.mut });
    f.rect(186, 262, 894, 102, { r: 16, fill: C.white, shadow: true });
    f.rect(202, 278, 254, 70, { r: 12, fill: C.zone }); f.rect(475, 278, 254, 70, { r: 12, fill: C.zone }); f.rect(748, 278, 316, 70, { r: 12, fill: C.ink });
    const lab = (x, t, s, fg, m) => { f.text(x, 309, t, { size: 15, weight: 600, fill: fg, anchor: 'middle' }); f.text(x, 330, s, { size: 12.5, fill: m, anchor: 'middle' }); };
    lab(329, 'Display engine', 'never leaves the card', C.ink, C.mut); lab(602, 'Shader array', 'renders', C.ink, C.mut); lab(906, 'SDMA copy engine', 'the card fetches, not the CPU', C.white, C.darktext);
    f.arrow([[416, 188], [416, 274]], { tone: 'ink' }); f.arrow([[540, 278], [540, 200]], { tone: 'ink' }); f.arrow([[770, 188], [770, 240], [664, 240], [664, 274]], { tone: 'ink' });
    f.badge(416, 236, 5, { tone: 'ink' }); f.badge(540, 236, 4, { tone: 'ink' });
    // 显示器
    f.rect(24, 258, 106, 72, { r: 8, fill: C.ink }); scene(f, 'm', 29, 263, 96, 62, 0.5, { r: 4 }); f.path('M77,330 V350 M54,350 H100', { tone: 'ink', w: 3 });
    f.arrow([[202, 313], [134, 313]], { tone: 'ink' });
    // 主板
    f.rect(24, 436, 1072, 196, { r: 18, fill: C.zone }); f.text(48, 616, 'Motherboard', { size: 13, weight: 600, fill: C.mut }); f.text(276, 616, 'one square stands for 1,024 pages of 4 KiB', { size: 12.5, fill: C.mut });
    f.text(728, 414, 'PCIe, the only wire between the two', { size: 14, weight: 600, anchor: 'end' });
    f.rect(740, 398, 332, 40, { r: 8, fill: C.ink });
    let d = ''; for (let i = 0; i < 26; i++) d += `M${756 + i * 12},384 v24 `; f.rect(748, 384, 316, 26, { r: 2, fill: C.zone2 }); f.path(d, { stroke: C.mut, w: 4, cap: 'butt' });
    f.card(48, 476, 168, 76, { title: 'CPU', sub: 'decodes the image' });
    const pages = (x, w, t, sy, on) => { f.rect(x, 470, w, 118, { r: 14, fill: C.white, shadow: true, stroke: on ? C.blue : undefined, sw: 1.6, box: 1 }); for (let i = 0; i < 12; i++) f.rect(x + 18 + (i % 6) * 17, 490 + Math.floor(i / 6) * 17, 14, 14, { r: 3, fill: on ? C.blue : C.rail }); f.text(x + 134, 502, t, { size: 14, weight: 600 }); f.text(x + 134, 521, on ? 'the card can read them' : 'the card cannot see them', { size: 12.5, fill: C.mut }); f.text(x + 18, 566, sy, { size: 13, mono: true }); };
    pages(276, 306, 'Ordinary pages', 'TTM_PL_SYSTEM', false); pages(752, 312, 'The same pages', 'AMDGPU_GEM_DOMAIN_GTT', true);
    f.arrow([[216, 514], [274, 514]], { tone: 'ink' }); f.badge(244, 514, 1, { tone: 'ink' });
    f.arrow([[582, 529], [750, 529]], { tone: 'ink' }); f.badge(604, 529, 2, { tone: 'ink' }); f.text(624, 518, 'no bytes move', { size: 13, weight: 600 }); f.text(596, 556, 'pin, dma_map_sgtable()', { size: 12.5, fill: C.mut });
    fat(f, 1000, 470, 1000, 349, { w: 7 }); fat(f, 1000, 278, 1000, 190, { w: 7 });
    f.badge(1000, 236, 3, { tone: 'blue', r: 13 });
    f.foot(['Two address spaces, one wire. After step 3 the texture is never read across the slot again: steps 4 and 5 stay on the card.', 'The CPU can also look into video memory through a window on the slot (visible_vram_size), usually far smaller than the memory itself.']);
  },
},
{
  name: 'vram-copy-flow', w: 1120, h: 640,
  aria: 'A top to bottom timeline of one upload with the PCIe link as a gap in the middle: the CPU writes one job and goes idle, then the copy engine on the card sends read requests to the left and thick {accent} data comes back to the right, four rounds shown',
  tag: { en: 'Who pulls from whom · time runs down', zh: '谁向谁要数据 · 从上往下是时间' },
  cap: { en: 'Look at the two black bars. The CPU’s ends almost at once, the copy engine’s runs the whole way: that is the difference between push and pull. The requests are thin because they are small, the data is thick because it is 48 MiB.', zh: '先看两根黑条：CPU 那根一开头就断了，拷贝引擎那根一直到底。推和拉的差别就在这。请求画得细，因为它小；数据画得粗，因为有 48 MiB。' },
  draw(f) {
    f.title('The card pulls its textures; the CPU never pushes them', 'uploading 48 MiB to a desktop card, time runs down');
    const Y0 = 92, Y1 = 566; f.rect(24, Y0, 446, Y1 - Y0, { r: 20, fill: C.zone }); f.rect(650, Y0, 446, Y1 - Y0, { r: 20, fill: C.zone });
    f.text(48, 122, 'Host', { size: 15, weight: 600 }); f.text(1072, 122, 'Graphics card', { size: 15, weight: 600, anchor: 'end' });
    f.text(560, 122, 'PCIe', { size: 15, weight: 600, anchor: 'middle' }); f.text(560, 141, 'the only wire', { size: 13, fill: C.mut, anchor: 'middle' });
    const L = { cpu: 128, mem: 348, eng: 752, vram: 976 }, top = 140;
    [['cpu', 'CPU', 'sets it up'], ['mem', 'System memory', 'pages pinned'], ['eng', 'Copy engine', 'does the work'], ['vram', 'Video memory', 'where it stays']].forEach(([k, t, s]) => f.card(L[k] - 80, top, 160, 62, { title: t, sub: s, align: 'center' }));
    f.line(L.cpu, 202, L.cpu, 540, { tone: 'gray', dash: '4 5', w: 1.4 }); ['mem', 'eng', 'vram'].forEach(k => f.line(L[k], 202, L[k], 540, { tone: 'gray', w: 1.2 }));
    f.rect(L.cpu - 7, 218, 14, 34, { r: 5, fill: C.ink }); f.rect(L.eng - 7, 232, 14, 306, { r: 5, fill: C.ink });
    f.arrow([[L.cpu + 9, 236], [L.eng - 10, 236]], { tone: 'ink' }); f.badge(L.cpu + 34, 236, 1, { tone: 'ink' }); f.pill(560, 236, 'one job: from, to, length', { tone: 'white' });
    f.text(L.cpu + 18, 330, 'free for other work', { size: 13.5, weight: 600 }); f.text(L.cpu + 18, 350, 'it moves no bytes', { size: 13, fill: C.mut });
    for (let i = 0; i < 4; i++) {
      const y = 278 + i * 64;
      f.arrow([[L.eng - 10, y], [L.mem + 4, y]], { tone: 'mut', w: 1.2 });
      fat(f, L.mem + 2, y + 29, L.eng - 9, y + 29, { w: 7, move: 1 }); fat(f, L.eng + 8, y + 29, L.vram - 2, y + 29, { w: 7, move: 1 });
    }
    f.badge(700, 278, 2, { tone: 'ink' }); f.pill(560, 278, 'read requests', { tone: 'white' }); f.pill(560, 307, 'the data', { tone: 'blue' });
    f.badge(L.eng + 112, 307, 3, { tone: 'blue' });
    f.arrow([[L.eng - 10, 530], [L.cpu + 4, 530]], { tone: 'ink', dash: '4 4' }); f.pill(560, 530, 'done', { tone: 'white' });
    f.foot(['Whoever needs the data issues the reads. That rule is the same on a phone chip; only the number of memories is different.', 'Four rounds stand for all of them. Once in video memory, a texture is not read across PCIe again.']);
  },
},
{
  name: 'soc-dataflow', w: 1120, h: 618,
  aria: 'A chip outline with a fat {accent} pipe running straight through it from the DRAM chip to the panel, 8.3 megabytes per frame, and a hairline along the bottom from the CPU to the registers, 4 bytes per frame',
  tag: { en: 'Two wires · data and configuration', zh: '两种线 · 数据走粗的，配置走细的' },
  cap: { en: 'Line weight is the argument. The {accent} pipe and the grey hairline run to the same display controller, and people call both of them “setting the frame buffer”. Only one of them carries a picture.', zh: '线的粗细就是论点。{强调}色粗管和灰色细线都通到显示控制器，平时都被叫作“设置帧缓冲”，真正运画面的只有一根。' },
  draw(f) {
    f.title('Two wires reach the display controller, and only one carries pixels', 'a display pipeline without a GPU, 1080 × 1920; everything on grey is inside one chip');
    // 芯片外形 + 焊盘
    const cx0 = 176, cy0 = 98, cw = 756, ch = 368;
    let pad = ''; for (let i = 0; i < 22; i++) pad += `M${cx0 + 40 + i * 32},${cy0 - 7} v8 M${cx0 + 40 + i * 32},${cy0 + ch - 1} v8 `; for (let i = 0; i < 10; i++) pad += `M${cx0 - 7},${cy0 + 40 + i * 32} h8 M${cx0 + cw - 1},${cy0 + 40 + i * 32} h8 `;
    f.path(pad, { tone: 'gray', w: 6, cap: 'butt' }); f.rect(cx0, cy0, cw, ch, { r: 20, fill: C.zone });
    // 粗管
    const py = 262; f.path(`M130,${py} H984`, { tone: 'blue', w: 26, cap: 'butt' }); f.poly([[982, py - 24], [1006, py], [982, py + 24]], { close: true, fill: C.blue });
    // 片外两头
    f.rect(24, py - 74, 116, 148, { r: 12, fill: C.ink }); f.circle(40, py - 58, 3.5, { fill: C.darkmut }); f.text(82, py + 0, 'DDR4', { size: 19, weight: 600, fill: C.white, anchor: 'middle' }); f.text(82, py + 22, '4 GiB', { size: 13, fill: C.darktext, anchor: 'middle' });
    f.text(24, py + 98, '32-bit, 1600 MT/s', { size: 13, fill: C.mut }); f.text(24, py + 116, '6.4 GB/s at most', { size: 13, fill: C.mut });
    f.rect(1006, py - 80, 90, 160, { r: 11, fill: C.ink }); scene(f, 'p', 1011, py - 75, 80, 150, 0.5, { r: 7 }); f.text(1051, py + 102, 'the panel', { size: 13, fill: C.mut, anchor: 'middle' }); f.text(1051, py + 120, 'stores no frame', { size: 13, fill: C.mut, anchor: 'middle' });
    // 片内
    f.card(208, 122, 146, 222); f.text(226, 152, 'DDR controller', { size: 15, weight: 600 });
    [['port 0', 'CPU', 170], ['port 1', 'GPU', 208], ['port 2', 'display', 246]].forEach(([a, b, y], i) => { const on = i === 2; f.rect(220, y, 122, 32, { r: 8, fill: on ? C.blue : C.zone, box: 1 }); f.text(232, y + 21, a, { size: 13, fill: on ? C.white : C.mut }); f.text(330, y + 21, b, { size: 13, weight: 600, fill: on ? C.white : C.ink, anchor: 'end' }); });
    f.para(226, 306, 120, 'served first: it cannot wait', { size: 12.5, fill: C.mut, lh: 17 });
    f.rect(402, 122, 34, 222, { r: 10, fill: C.ink }); f.raw(`<text transform="translate(424 233) rotate(-90)" font-size="13" font-weight="600" fill="${C.white}" text-anchor="middle">AXI, 128-bit, 800 MHz</text>`);
    f.card(484, 122, 200, 222); f.text(504, 152, 'Display controller', { size: 15, weight: 600 });
    f.rect(498, 170, 172, 32, { r: 8, fill: C.zone, box: 1 }); f.text(512, 191, 'line buffer, a few lines', { size: 13 });
    f.rect(498, 246, 172, 32, { r: 8, fill: C.blue, box: 1 }); f.text(512, 267, 'fetch DMA', { size: 13, weight: 600, fill: C.white }); f.text(658, 267, 'pulls', { size: 13, fill: C.white, anchor: 'end' });
    f.rect(498, 300, 172, 32, { r: 8, fill: C.white, stroke: C.ink, sw: 1.4, box: 1 }); f.text(512, 321, 'frame base address', { size: 13, weight: 600 });
    f.card(736, 182, 164, 162); f.text(756, 212, 'DSI controller', { size: 15, weight: 600 }); f.text(756, 232, 'packs the pixels', { size: 12.5, fill: C.mut });
    f.rect(748, 246, 140, 32, { r: 8, fill: C.blue, box: 1 }); f.text(818, 267, '24-bit RGB', { size: 13, weight: 600, fill: C.white, anchor: 'middle' });
    f.text(756, 308, 'D-PHY', { size: 15, weight: 600 }); f.text(756, 328, '4 lanes, 1 Gbps each', { size: 12.5, fill: C.mut });
    // 细线
    f.card(208, 384, 146, 56, { title: 'CPU', icon: 'chip' });
    f.arrow([[354, 412], [584, 412], [584, 336]], { tone: 'ink', w: 1.2 }); f.arrow([[584, 412], [818, 412], [818, 348]], { tone: 'ink', w: 1.2, r: 10 });
    f.text(372, 400, 'APB, registers only', { size: 13 });
    // 两个数
    f.text(22, 548, MB(FHD), { size: 56, weight: 600, fill: C.blue, spacing: '-0.03em' }); f.para(236, 526, 270, 'every frame, pulled by the display controller itself', { size: 14, lh: 21 });
    f.text(570, 548, '4 bytes', { size: 56, weight: 600, spacing: '-0.03em' }); f.para(800, 526, 290, 'every frame, one register write: the only thing software does', { size: 14, lh: 21 });
    f.foot(`The two differ by a factor of ${(FHD / 4).toLocaleString('en-US')}. Setting a frame buffer is a register write, not a copy.`);
  },
},
{
  name: 'arm64-display-path', w: 1120, h: 628,
  aria: 'One frame as a route map with ten numbered stops: five on the write line above, a black DRAM block as stop six in the middle, and four on the read line below that ends at the panel; DRAM is the only stop that holds a whole frame',
  tag: { en: 'One frame, ten stops · route map', zh: '一帧的十站 · 线路图' },
  cap: { en: 'One continuous {accent} line, like a map in a train carriage. Each stop says what it can hold; ride along and only stop 6 ever holds the picture. The line enters it on one side and leaves from the other, because the display is reading the previous frame.', zh: '一条{强调}线从头走到尾，像车厢里的线路图。每一站写着自己装得下多少，一路看过去，只有第 6 站装得下整张图。线从一头进、另一头出，因为屏上正在显示的是上一帧。' },
  draw(f) {
    f.title('Ten stops, and only one of them can hold the picture', `a phone chip, 1080 × 1920, ${MB(FHD)} per frame; the line is the path of the pixels`);
    const y1 = 138, y2 = 486, sy = 262, sh = 116;
    f.path(`M64,${y1} H1012 Q1036,${y1} 1036,${y1 + 24} V${sy + 58}`, { tone: 'blue', w: 7, cap: 'butt' });
    f.path(`M84,${sy + 58} V${y2 - 24} Q84,${y2} 108,${y2} H1010`, { tone: 'blue', w: 7, cap: 'butt' });
    // 第 6 站
    f.rect(24, sy, 1072, sh, { r: 20, fill: C.ink });
    f.rect(36, sy + 12, 250, sh - 24, { r: 12, fill: C.blue, box: 1 }); f.rect(834, sy + 12, 250, sh - 24, { r: 12, fill: C.blue, box: 1 });
    f.text(161, sy + 54, 'Front buffer', { size: 17, weight: 600, fill: C.white, anchor: 'middle' }); f.text(161, sy + 76, 'the previous frame', { size: 13, fill: C.white, anchor: 'middle' });
    f.text(959, sy + 54, 'Back buffer', { size: 17, weight: 600, fill: C.white, anchor: 'middle' }); f.text(959, sy + 76, 'the frame being drawn', { size: 13, fill: C.white, anchor: 'middle' });
    const stop = (x, y, n) => { f.circle(x, y, 17, { fill: C.white, stroke: C.blue, sw: 4 }); f.text(x, y + 5.2, n, { size: 15, weight: 600, anchor: 'middle' }); };
    f.circle(336, sy + 58, 17, { fill: C.white }); f.text(336, sy + 63.2, '6', { size: 15, weight: 600, anchor: 'middle' });
    f.text(368, sy + 53, 'DRAM, the only place a whole frame exists', { size: 19, weight: 600, fill: C.white }); f.text(368, sy + 78, 'textures, page tables and everything else live here too', { size: 13, fill: C.darkmut });
    // 写
    [[64, 'Shader cores', 'compute pixels'], [273, 'Tile buffer', '16 KiB on the chip'], [482, 'GPU MMU', 'virtual to physical'], [691, 'Interconnect', 'AXI, 128 bits wide'], [900, 'Memory controller', 'queues, then writes']].forEach(([x, t, s], i) => { stop(x, y1, i + 1); const a = x - 17; f.text(a, y1 + 46, t, { size: 15, weight: 600 }); f.text(a, y1 + 66, s, { size: 13, fill: C.mut }); });
    f.text(24, y1 + 100, 'The GPU writes', { size: 13, weight: 600, fill: C.mut });
    // 读
    [[273, 'Fetch DMA', 'one scanline at a time'], [482, 'Blend and timing', '16 lines, makes vsync'], [691, 'DSI and D-PHY', 'packets on 4 lanes']].forEach(([x, t, s], i) => { stop(x, y2, i + 7); f.text(x - 17, y2 + 46, t, { size: 15, weight: 600 }); f.text(x - 17, y2 + 66, s, { size: 13, fill: C.mut }); });
    f.text(114, sy + sh + 32, 'The display controller reads, and never stops', { size: 13, weight: 600, fill: C.mut });
    f.rect(1010, y2 - 76, 86, 153, { r: 11, fill: C.ink }); scene(f, 'p', 1015, y2 - 71, 76, 143, 0.5, { r: 7 }); stop(900, y2, 10);
    f.text(883, y2 + 46, 'Panel', { size: 15, weight: 600 }); f.text(883, y2 + 66, 'lights the pixels', { size: 13, fill: C.mut });
    f.icon('chip', 24, 584); f.text(58, 601, 'The CPU is not on the route. It runs the compositor and sends the display controller 4 bytes per frame, over a 32-bit APB bus.', { size: 13.5 });
  },
},
{
  name: 'dataflow-animated', w: 1120, h: 606,
  aria: 'Pixels flow along a {accent} path from DRAM through the display controller and the DSI link to the panel, while one thin line from the CPU carries a single register write; a time strip below shows three frames of continuous pixels against three short ticks',
  tag: { en: 'Moving data path · what never stops', zh: '会动的数据通路 · 哪条一直在跑' },
  cap: { en: 'Only the lines that really run all the time are moving. The register write stands still because it happens once and is over. The strip at the bottom says the same thing without motion, for paper and for people who turned animation off.', zh: '会动的只有真正一直在跑的那条。写寄存器那根不动，因为它一帧只发生一次，写完就没事了。下面的时间条不靠动画也把同一件事讲清楚，打印出来、关掉动画都看得懂。' },
  draw(f) {
    f.title('Pixels flow all the time; software speaks once per frame', 'scanout of a 1080 × 1920 panel at 60 frames per second');
    const y = 226;
    // DRAM
    f.rect(24, 112, 176, 228, { r: 18, fill: C.ink }); f.text(112, 330 - 2, 'DRAM', { size: 13, weight: 600, fill: C.darkmut, anchor: 'middle' });
    f.rect(34, 122, 156, 44, { r: 9, fill: C.darkbar }); f.rect(34, 169, 156, 114, { r: 9, fill: C.white, box: 1 }); f.rect(34, 286, 156, 20, { r: 7, fill: C.darkbar });
    f.text(112, 149, 'everything else', { size: 13, fill: C.darktext, anchor: 'middle' }); f.text(112, 222, 'Frame buffer', { size: 16, weight: 600, anchor: 'middle' }); f.text(112, 244, MB(FHD), { size: 13.5, fill: C.mut, anchor: 'middle' });
    // 通路
    fat(f, 200, y, 336, y, { w: 11, move: 1 }); fat(f, 536, y, 672, y, { w: 11, move: 1 }); fat(f, 832, y, 960, y, { w: 11, move: 1 });
    [[262, 'AXI reads'], [598, '24-bit RGB'], [890, 'MIPI, 4 lanes']].forEach(([x, t]) => f.text(x, y - 24, t, { size: 13, weight: 600, anchor: 'middle' }));
    f.card(338, y - 66, 198, 132); f.text(358, y - 34, 'Display controller', { size: 16, weight: 600 }); f.rect(352, y - 14, 170, 28, { r: 8, fill: C.tint, box: 1 }); f.text(366, y + 5, 'fetch DMA', { size: 13, weight: 600 });
    f.rect(352, y + 22, 170, 28, { r: 8, fill: C.white, stroke: C.ink, sw: 1.3, box: 1 }); f.text(366, y + 41, 'base address', { size: 13, weight: 600 });
    f.card(674, y - 44, 158, 88, { title: 'DSI transmitter', sub: 'packs and serialises', align: 'center', size: 16 });
    // 屏 + 扫描线
    const px = 962, py = 100, pw = 134, ph = 238; f.rect(px, py, pw, ph, { r: 15, fill: C.ink }); scene(f, 'p', px + 7, py + 7, pw - 14, ph - 14, 0.5, { r: 9 });
    f.rect(px + 7, py + 150, pw - 14, 3, { fill: C.blue, cls: 'scan' });
    f.css(`@media (prefers-reduced-motion:no-preference){.%p-scan{animation:%p-scan 2.4s linear infinite}@keyframes %p-scan{from{transform:translateY(-142px)}to{transform:translateY(78px)}}}`);
    // CPU
    f.card(338, 364, 198, 64, { title: 'CPU', sub: 'writes 4 bytes', icon: 'chip' });
    f.arrow([[437, 364], [437, 280]], { tone: 'ink' }); f.text(451, 336, 'APB, once per frame', { size: 13 });
    // 时间条
    const t = linear(0, 50, 204, 1096), T = 1000 / 60, sy = 462;
    f.text(24, sy + 20, 'Pixels', { size: 15, weight: 600 }); f.text(24, sy + 70, 'Register write', { size: 15, weight: 600 });
    for (let i = 0; i < 3; i++) { f.rect(t(i * T) + (i ? 5 : 0), sy, t(T) - t(0) - (i ? 5 : 0) - (i < 2 ? 5 : 0), 30, { r: 7, fill: C.blue, box: 1 }); f.text(t(i * T + T / 2), sy + 20, `frame ${i + 1}, ${MB(FHD)}`, { size: 13, weight: 600, fill: C.white, anchor: 'middle' }); f.rect(t(i * T + T * .78), sy + 48, 5, 34, { r: 2, fill: C.ink }); }
    f.text(t(T * .78) + 14, sy + 70, '4 bytes', { size: 13 });
    f.axisX(sy + 98, 204, 1096, t, [[0, '0'], [T, '16.7'], [2 * T, '33.3'], [50, '50 ms']].slice(0, 3)); f.text(1096, sy + 118, '50 ms', { size: 12.5, fill: C.mut, anchor: 'end' });
    f.text(24, sy + 118, 'three frames', { size: 13, fill: C.mut });
  },
},
{
  name: 'bus-tenants', w: 1120, h: 664,
  aria: 'The 6.4 gigabytes per second of one DRAM drawn as a single bar shared by five blocks; the display share is {accent}, its requests jump the queue, and two small pictures compare a late GPU with a late display',
  tag: { en: 'Bandwidth tenants · who may be late', zh: '内存带宽 · 谁能等谁不能等' },
  cap: { en: 'The bar is the whole memory bus, drawn to scale. Then the same requests twice: as they arrived and as they were served. The two pictures at the bottom are the reason the {accent} ones go first.', zh: '长条是整条内存总线，按比例画。中间是同一批请求排两遍：先来后到的顺序，和真正被服务的顺序。{强调}色为什么能插队，看最下面两张小图。' },
  draw(f) {
    f.title('Everyone can wait for memory except the display', 'five blocks on one chip, one DRAM, example loads while the camera is open');
    const x = linear(0, 6.4, 24, 1096), y = 112, h = 84;
    const T = [['Display', 1.2, 'every line on time, no exceptions'], ['GPU', 2.4, 'can drop a frame and catch up'], ['Camera', 0.9, 'only while the camera is open'], ['Codec', 0.7, 'only while video plays'], ['CPU', 0.6, 'bursty, small']];
    let a = 0;
    T.forEach(([n, v, s], i) => { const x0 = x(a), w = x(a + v) - x0 - 3; f.rect(x0, y, w, h, { r: 12, fill: i ? [0, C.teal, C.sand, C.plum, C.sage][i] || C.clay : C.blue, box: 1 }); const fg = i ? C.ink : C.white; f.text(x0 + 16, y + 32, n, { size: 14, weight: 600, fill: fg }); f.text(x0 + 15, y + 64, v.toFixed(1), { size: 28, weight: 600, fill: fg }); f.para(x0 + 2, y + h + 24, w - 6, s, { size: 13, fill: C.mut, lh: 18 }); a += v; });
    f.rect(x(a) + 1, y + 1, x(6.4) - x(a) - 2, h - 2, { r: 12, fill: 'none', stroke: C.rail, sw: 1.2, dash: '4 4' }); f.text(x(a) + 16, y + 32, 'left', { size: 14, weight: 600, fill: C.mut }); f.text(x(a) + 15, y + 64, (6.4 - a).toFixed(1), { size: 28, weight: 600, fill: C.mut });
    f.text(1096, y - 14, '6.4 GB/s is all this DRAM can give', { size: 14, weight: 600, anchor: 'end' });
    // 排队
    const qy = 312, arr = 'GCGVDGPGDC'.split(''), srv = ['D', 'D', ...arr.filter(c => c !== 'D')], cw = 41;
    const q = (x0, l) => l.forEach((c, i) => { f.rect(x0 + i * cw, qy, cw - 5, 40, { r: 9, fill: { D: C.blue, G: C.teal, C: C.sand, V: C.plum, P: C.sage }[c], box: 1 }); f.text(x0 + i * cw + (cw - 5) / 2, qy + 25.5, c, { size: 14, weight: 600, fill: c === 'D' ? C.white : C.ink, anchor: 'middle' }); });
    f.text(24, qy - 14, 'Requests, in the order they arrived', { size: 13.5, weight: 600 }); f.text(691, qy - 14, 'The order they are served', { size: 13.5, weight: 600 });
    q(24, arr); q(691, srv);
    f.arrow([[436, qy + 20], [684, qy + 20]], { tone: 'ink' }); f.pill(560, qy + 20, 'memory controller', { tone: 'ink', size: 13.5, h: 32, pad: 16 });
    f.text(24, qy + 62, 'D display · G GPU · C camera · V codec · P CPU', { size: 12.5, fill: C.mut });
    // 两种迟到
    const by = 408, bh = 178;
    f.rect(24, by, 528, bh, { r: 18, fill: C.zone }); f.rect(568, by, 528, bh, { r: 18, fill: C.zone });
    f.text(48, by + 36, 'If the GPU is served late', { size: 16, weight: 600 }); f.para(48, by + 62, 172, 'One frame is shown twice. Nobody outside the phone can tell.', { size: 13.5, fill: C.mut, lh: 20 });
    [0.2, 0.4, 0.4, 0.8].forEach((t, i) => { const sx = 246 + i * 72; f.rect(sx, by + 26, 64, 114, { r: 9, fill: C.ink }); scene(f, 'g' + i, sx + 4, by + 30, 56, 106, t, { r: 6 }); });
    f.bracket(246 + 72, 246 + 72 * 2 + 64, by + 146, 'the same frame', { size: 12.5 });
    f.text(592, by + 36, 'If the display is served late', { size: 16, weight: 600 }); f.para(592, by + 62, 230, 'Its 16-line buffer runs empty and the pixel clock does not stop. A band goes across the screen, in that frame, where everyone can see it.', { size: 13.5, fill: C.mut, lh: 20 });
    const sx = 876; f.rect(sx, by + 24, 196, 130, { r: 12, fill: C.ink }); scene(f, 'band', sx + 6, by + 30, 184, 118, 0.45, { r: 8 }); f.rect(sx + 6, by + 92, 184, 15, { fill: C.blue });
    f.foot(['This is also why opening the camera can make the display stutter: nothing in the display path changed, a new tenant moved in.', `${a.toFixed(1)} GB/s asked for, 6.4 available. Sharing one memory removed the copies; it did not remove the queue.`]);
  },
},
{
  name: 'display-controller-inside', w: 1120, h: 676,
  aria: 'Four layer buffers in DRAM drawn to scale feed four of six hardware windows, a tall {accent} overlay block adds them together, and the finished picture leaves through the video port to a phone screen without going back to memory',
  tag: { en: 'Inside the display controller · where layers add up', zh: '显示控制器内部 · 图层在哪里合起来' },
  cap: { en: 'Left to right: four separate pictures in memory, one fetch unit for each, one block that adds them, one screen. The layers are drawn to scale. {Accent} is the only place where they become a single picture, and nothing comes back out of it to memory.', zh: '从左到右：内存里四张各自独立的图，每张一个取数单元，一个负责叠加的模块，一块屏。四张图按真实比例画。{强调}色是它们唯一变成一张图的地方，而且没有任何线从这里回到内存。' },
  draw(f) {
    f.title('Four layers become one picture here, on the way out of the chip', 'a 1080 × 2400 phone screen; block names from an upstream Linux display driver');
    const k = 118 / 1080, y0 = 100, H = 432;
    f.rect(24, y0, 230, H, { r: 18, fill: C.ink }); f.text(48, y0 + 28, 'DRAM, four buffers', { size: 13, weight: 600, fill: C.darkmut });
    const sx = 48, L = [['Status bar', '1080 × 90', 90, 142], ['App window', '1080 × 2100', 2100, 172], ['Video', 'decoder output', 607.5, 420], ['Cursor', '96 × 96', 96, 504]];
    const app = (x, y, w, h) => { f.rect(x, y, w, h, { r: 5, fill: C.white }); const u = w / 118; [[14, 60], [30, 86], [42, 74]].forEach(([dy, l]) => f.line(x + 14 * u, y + (dy + 6) * u, x + (14 + l) * u, y + (dy + 6) * u, { tone: 'line', w: 6 * u, cap: 'round' })); for (let i = 0; i < 4; i++) f.rect(x + (14 + (i % 2) * 48) * u, y + (152 + Math.floor(i / 2) * 36) * u, 42 * u, 30 * u, { r: 5 * u, fill: C.zone2 }); };
    const status = (x, y, w, h) => { f.rect(x, y, w, h, { r: 2, fill: C.rail }); };
    status(sx, 142, 118, 90 * k); app(sx, 172, 118, 2100 * k); scene(f, 'v', sx, 420, 118, 607.5 * k, 0.5, { r: 4 }); f.circle(sx + 5.5, 509, 5.5, { fill: C.white });
    f.text(sx + 126, 151, 'status bar', { size: 12.5, fill: C.darktext }); f.text(sx + 126, 290, 'app', { size: 12.5, fill: C.darktext }); f.text(sx + 126, 456, 'video', { size: 12.5, fill: C.darktext }); f.text(sx + 20, 513, 'cursor, 96 × 96', { size: 12.5, fill: C.darktext });
    // 窗口
    const W = [['Cluster 0', 1], ['Cluster 1', 1], ['Esmart 0', 1], ['Esmart 1', 1], ['Smart 0', 0], ['Smart 1', 0]], wx = 338, ww = 196, wh = 60, wy = i => y0 + i * 74.4;
    [[147, 0, 296], [290, 1, 274], [453, 2, 286], [509, 3, 308]].forEach(([sy, i, mx]) => { const ty = wy(i) + wh / 2; f.arrow(Math.abs(sy - ty) < 1 ? [[254, sy], [wx - 2, sy]] : [[254, sy], [mx, sy], [mx, ty], [wx - 2, ty]], { tone: 'ink', r: 8 }); });
    W.forEach(([n, on], i) => {
      const y = wy(i); if (on) f.card(wx, y, ww, wh); else f.rect(wx, y, ww, wh, { r: 14, fill: C.zone, box: 1 });
      f.text(wx + 18, y + (on ? 26 : 26), n, { size: 14, weight: 600, fill: on ? C.ink : C.mut }); f.text(wx + 18, y + 45, on ? (i < 2 ? '16-line buffer' : 'own line buffer') : 'not needed here', { size: 12.5, fill: C.mut });
      if (on) { let d = ''; for (let l = 0; l < 16; l++) d += `M${wx + 136},${(y + 13 + l * 2.3).toFixed(1)} h44 `; f.path(d, { tone: 'ink', w: 1, cap: 'butt' }); f.arrow([[wx + ww, y + wh / 2], [598, y + wh / 2]], { tone: 'ink' }); }
    });
    // 叠加
    f.rect(600, y0, 152, H, { r: 18, fill: C.blue, box: 1 }); f.text(676, y0 + 176, 'Overlay', { size: 26, weight: 600, fill: C.white, anchor: 'middle' });
    ['adds up to six layers:', 'order, alpha,', 'colour keys'].forEach((t, i) => f.text(676, y0 + 206 + i * 20, t, { size: 13, fill: C.white, anchor: 'middle' }));
    // 视频口
    const cy = y0 + H / 2; fat(f, 752, cy, 791, cy, { w: 7 });
    f.card(792, cy - 122, 132, 244); f.text(808, cy - 92, 'Video port', { size: 15, weight: 600 }); f.para(808, cy - 72, 108, 'makes hsync, vsync, data enable', { size: 12.5, fill: C.mut, lh: 17 });
    ['MIPI DSI', 'HDMI', 'eDP', 'LVDS'].forEach((t, i) => { const y = cy - 15 + i * 33; f.rect(806, y, 104, 28, { r: 8, fill: i ? C.zone : C.ink, box: 1 }); f.text(858, y + 19, t, { size: 13, weight: 600, fill: i ? C.mut : C.white, anchor: 'middle' }); });
    fat(f, 924, cy, 955, cy, { w: 7 });
    const pw = 140, ph = 300, px = 956, py = cy - ph / 2; f.rect(px, py, pw, ph, { r: 17, fill: C.ink }); const iw = pw - 14, u = iw / 1080, ix = px + 7, iy = py + 7, id = f.def('ph', id => `<clipPath id="${id}"><rect x="${ix}" y="${iy}" width="${iw}" height="${ph - 14}" rx="11"/></clipPath>`);
    f.raw(`<g clip-path="url(#${id})">`); app(ix, iy, iw, ph - 14); status(ix, iy, iw, 12); scene(f, 'v2', ix, iy + 84, iw, 607.5 * u, 0.5, { r: 0 }); f.circle(ix + 88, iy + 196, 5.5, { fill: C.ink }); f.raw('</g>');
    f.text(px + pw / 2, py + ph + 24, 'one picture', { size: 13, weight: 600, anchor: 'middle' });
    // 另一种做法
    f.line(24, 560, 1096, 560); f.text(24, 612, `+${(2 * TALL * 60 / 1e9).toFixed(1)} GB/s`, { size: 40, weight: 600 });
    f.para(222, 594, 860, 'is what it would cost to let the GPU blend them instead: one extra full-frame write and one extra read, 60 times a second. That is why video under a half-transparent status bar can play while the GPU sleeps.', { size: 14, lh: 21 });
    f.foot('Structure from the block diagram in the driver itself, …_drm_vop2.c:41–68; the 16-line buffer from line 500 of the same file.', { y: 654 });
  },
},
{
  name: 'dsi-panel-inside', w: 1120, h: 690,
  aria: 'Pixels leave the chip on 27 parallel wires, squeeze into four serial lanes and a clock on a flex cable, and spread out again into 3,240 column outputs that light one {accent} row of the panel at a time; one dashed line comes back from the panel',
  tag: { en: 'Out of the chip, into the glass', zh: '出了芯片，进到玻璃里' },
  cap: { en: 'Count the wires. {Accent} is the picture, and its shape changes twice: wide, narrow, wide. The dashed line is the only thing travelling the other way, and it carries no picture, just “I have finished a refresh”.', zh: '数线就行。{强调}色是画面，它的样子变了两次：宽、窄、再变宽。虚线是全图唯一往回走的，上面没有画面，只有一句“我刚刷完一遍”。' },
  draw(f) {
    f.title('Parallel, then serial, then parallel again, and stored nowhere', 'a 1080 × 2400 phone panel, 60 frames per second');
    // 芯片
    f.rect(24, 92, 622, 210, { r: 20, fill: C.zone }); f.text(46, 120, 'Inside the chip', { size: 13, weight: 600, fill: C.mut });
    const by = 208;
    for (let i = 0; i < 27; i++) { const y = by - 52 + i * 4; f.line(176, y, 316, y, { tone: i < 24 ? 'blue' : 'gray', w: 1.8 }); }
    f.card(46, by - 66, 130, 132, { title: 'Video port', sub: 'one pixel per clock' }); f.card(316, by - 66, 146, 132, { title: 'DSI controller', sub: 'one packet per line, ECC, checksum' });
    fat(f, 462, by, 500, by, { w: 9 });
    // 排线:四对数据 + 一对时钟
    const gx = 563, gb = 640, ux = 958, off = [-20, -10, 0, 10, 20], R = 44, icY = 566;
    const lane = d => `M${gx + d},${by + 66} V${gb - R} A${R - d},${R - d} 0 0 0 ${gx + R},${gb - d} H${ux - R} A${R - d},${R - d} 0 0 0 ${ux - d},${gb - R} V${icY}`;
    f.path(`M${gx},${by + 66} V${gb - R} A${R},${R} 0 0 0 ${gx + R},${gb} H${ux - R} A${R},${R} 0 0 0 ${ux},${gb - R} V${icY}`, { stroke: C.zone2, w: 62, cap: 'butt' });
    off.forEach((d, i) => f.path(lane(d), { tone: i === 4 ? 'mut' : 'blue', w: 3.2, cap: 'butt' }));
    f.card(502, by - 66, 122, 132, { title: 'D-PHY', sub: 'serialiser' });
    // 玻璃
    const px = 806, pw = 290, py = 92, ph = 430; f.rect(px, py, pw, icY - py + 26, { r: 22, fill: C.ink });
    const ax = px + 36, aw = pw - 52, ay = py + 18, ah = 396, nc = 14, nr = 22, cw = aw / nc, rh = ah / nr, act = 13; let d1 = '', d2 = '';
    for (let r = 0; r < nr; r++) for (let q = 0; q < nc; q++) for (let s = 0; s < 3; s++) { const w = (cw - 3) / 3 - 0.8, seg = `M${(ax + q * cw + s * (cw - 3) / 3).toFixed(1)},${(ay + r * rh).toFixed(1)} h${w.toFixed(1)} v${(rh - 3.5).toFixed(1)} h-${w.toFixed(1)} Z `; if (r === act) d2 += seg; else d1 += seg; }
    f.path(d1, { fill: '#636366' }); f.path(d2, { fill: C.blue }); f.rect(ax - 3, ay + act * rh - 3.5, aw + 3, rh + 3.4, { r: 3, fill: 'none', stroke: C.white, sw: 1.2 });
    f.rect(px + 12, ay, 14, ah, { r: 4, fill: C.rail }); f.rect(px + 12, ay + act * rh - 3, 14, rh + 2, { r: 3, fill: C.white });
    f.rect(px + 50, icY - 34, pw - 80, 40, { r: 8, fill: C.white, box: 1 }); f.text(px + 50 + (pw - 80) / 2, icY - 9, 'Driver IC', { size: 14, weight: 600, anchor: 'middle' });
    // 名字
    f.path(`M${px + 12},${ay + 70} H782`, { tone: 'gray', w: 1 }); f.text(776, ay + 66, 'Gate driver', { size: 14, weight: 600, anchor: 'end' }); f.text(776, ay + 85, 'picks one of', { size: 13, fill: C.mut, anchor: 'end' }); f.text(776, ay + 103, '2,400 rows', { size: 13, fill: C.mut, anchor: 'end' });
    f.path(`M${ax - 3},${ay + act * rh + 7} H782`, { tone: 'blue', w: 1.5 }); f.text(776, ay + act * rh + 5, 'This row,', { size: 14, weight: 600, anchor: 'end', fill: C.blue }); f.text(776, ay + act * rh + 24, 'right now', { size: 14, weight: 600, anchor: 'end', fill: C.blue });
    // TE
    f.arrow([[px + 56, icY + 28], [px + 56, 600], [634, 600], [634, 306]], { tone: 'ink', dash: '5 5', w: 1.6, r: 14 }); f.text(652, 470, 'TE:', { size: 13.5, weight: 600 }); f.text(652, 490, 'refresh done', { size: 13.5 });
    // 三种样子
    [['27', 'wires side by side', ['24 data, hsync, vsync, data enable'], 392], ['5', 'pairs, one bit at a time', ['4 lanes at 1.5 Gbit/s each, and a clock'], 476], ['3,240', 'outputs, a whole row at once', ['1080 pixels × red, green, blue'], 560]].forEach(([n, t, s, y]) => { f.text(22, y + 22, n, { size: 42, weight: 600, spacing: '-0.02em' }); f.text(168, y + 4, t, { size: 15, weight: 600 }); f.text(168, y + 25, s[0], { size: 13, fill: C.mut }); });
    f.text(24, 640, 'TE is switched on with the DCS command SET_TEAR_ON, 0x35.', { size: 13, fill: C.mut }); f.text(24, 660, 'Lane count is the panel’s choice, not the standard’s.', { size: 13, fill: C.mut });
  },
},
{
  name: 'platform-block', w: 1120, h: 640,
  aria: 'A circuit board seen from above with the application processor in the middle, memory on its left, storage above, small control parts below and a phone panel on a flex cable at the right; only the memory bus and the display link are {accent}',
  tag: { en: 'Platform block · one board, by interface', zh: '平台框图 · 一块板子上谁连着谁' },
  cap: { en: 'It is the board from above, so black shapes are real packages and every wire has its bus name on it. Two wires are {accent} because a pixel travels on them; the rest carry boot code or a few control bytes.', zh: '这是从上往下看的一块板：黑块就是真的芯片，每根线上都写着接口名。{强调}的只有两根，画面从那里走；其余的只运启动代码，或者几个字节的控制信号。' },
  draw(f) {
    f.title('Only two wires on this board ever carry a pixel', 'a phone-class board, seen from above');
    f.rect(24, 92, 772, 500, { r: 26, fill: C.zone }); [[50, 118], [770, 118], [50, 566], [770, 566]].forEach(([x, y]) => f.circle(x, y, 9, { fill: C.white, stroke: C.rail, sw: 2 }));
    const chip = (x, y, w, h, t, s, o = {}) => { f.rect(x, y, w, h, { r: 8, fill: C.ink, box: 1 }); f.circle(x + 10, y + 10, 2.6, { fill: C.darkmut }); f.text(x + w / 2, y + h / 2 + (s ? -1 : 5), t, { size: o.size || 14, weight: 600, fill: C.white, anchor: 'middle' }); if (s) f.text(x + w / 2, y + h / 2 + 17, s, { size: 12.5, fill: C.darktext, anchor: 'middle' }); };
    const sx = 310, sy = 246, sw = 240, sh = 196;
    // 线
    for (let i = 0; i < 8; i++) f.line(178, 304 + i * 11, sx, 304 + i * 11, { tone: 'blue', w: 2.6 });
    for (let i = 0; i < 4; i++) f.line(sx + sw, 325 + i * 12, 906, 325 + i * 12, { tone: 'blue', w: 2.6 });
    [[370, 180, sy, 'HS200'], [490, 180, sy, 'QSPI'], [345, sy + sh, 512, 'I2C'], [430, sy + sh, 512, 'PWM'], [515, sy + sh, 512, 'I2C']].forEach(([x, a, b, t]) => { f.line(x, a, x, b, { tone: 'mut', w: 1.4 }); f.pill(x, (a + b) / 2, t, { tone: 'white' }); });
    // 件
    chip(50, 284, 128, 116, 'LPDDR4', '4 GiB', { size: 17 }); f.text(50, 424, 'every frame lives here', { size: 13, weight: 600 }); f.text(50, 443, '6.4 GB/s, shared', { size: 13, fill: C.mut });
    chip(318, 116, 104, 64, 'eMMC', 'boot, rootfs'); chip(438, 116, 104, 64, 'SPI NOR', 'bootloader');
    chip(306, 512, 78, 56, 'PMIC', 'rails'); chip(391, 512, 78, 56, 'Backlight', 'level', { size: 13 }); chip(476, 512, 78, 56, 'Touch', 'gestures');
    f.rect(sx, sy, sw, sh, { r: 12, fill: C.ink }); f.circle(sx + 14, sy + 14, 3.2, { fill: C.darkmut }); f.text(sx + sw / 2, sy + 38, 'Application processor', { size: 16, weight: 600, fill: C.white, anchor: 'middle' });
    [['memory ctrl', 0, 0], ['display ctrl', 1, 0], ['low-speed IO', 0, 1], ['DSI TX', 1, 1]].forEach(([t, a, b]) => { f.rect(sx + 12 + a * 110, sy + 60 + b * 62, 106, 56, { r: 8, fill: C.darkbar, box: 1 }); f.text(sx + 65 + a * 110, sy + 93 + b * 62, t, { size: 13, weight: 600, fill: C.darktext, anchor: 'middle' }); });
    f.pill(244, 342, 'LPDDR4 ×32', { tone: 'blue', size: 13, h: 28 }); f.pill(650, 343, 'MIPI DSI ×4', { tone: 'blue', size: 13, h: 28 });
    f.rect(748, 314, 26, 58, { r: 5, fill: C.ink });
    // 屏
    const pw = 190, ph = Math.round(176 * 1920 / 1080) + 14 + 22; f.rect(906, 140, pw, ph, { r: 18, fill: C.ink }); scene(f, 'p', 913, 147, 176, ph - 36, 0.5, { r: 12 });
    f.text(1001, 140 + ph - 11, 'driver IC', { size: 12.5, fill: C.darktext, anchor: 'middle' });
    f.text(906, 140 + ph + 28, '1080 × 1920 panel', { size: 15, weight: 600 }); f.para(906, 140 + ph + 50, 190, 'It keeps no frame of its own, so it must be fed on time, every frame.', { size: 13, fill: C.mut, lh: 18 });
    f.text(850, 306, 'flex cable', { size: 13, fill: C.mut, anchor: 'middle' });
    f.para(590, 146, 176, 'Read once at start, then nearly silent.', { size: 13, fill: C.mut, lh: 18 }); f.para(590, 530, 176, 'Bytes per second, not megabytes.', { size: 13, fill: C.mut, lh: 18 });
    f.foot('The name on the wire is the information. A line without one only says that two parts are somehow related.');
  },
},
{
  name: 'display-vocabulary', w: 1120, h: 694,
  aria: 'Thirteen display terms sorted under the five pieces of hardware they belong to, and below them a time axis of three scans where the remaining four terms, vsync, tearing, page flip and underflow, are marked in {accent} at the instant they happen',
  tag: { en: 'Vocabulary · places and moments', zh: '术语归位 · 是地方还是时刻' },
  cap: { en: 'Look a word up on the map first. If it is not there, it is one of the four below, and those have no location, only a time. Most confusion about display pipelines is somebody searching a block diagram for a moment.', zh: '先在上面的图里找这个词。找不到，那就是下面四个之一：它们没有位置，只有时间。讲显示通路讲不清，多半是有人在框图上找一个时刻。' },
  draw(f) {
    f.title('Thirteen of these words name a place, four name a moment', 'the vocabulary of a display pipeline, put where it belongs');
    const X = i => 24 + i * 218, W = 200, y = 92, H = 54;
    const cols = [['GPU', 'draws it', [['tile-based rendering', 'one small square at a time'], ['bus master', 'asks memory by itself']]], ['On-chip wires', 'carry it', [['AXI', 'for pixels'], ['APB', 'for register writes']]], ['DRAM', 'holds it', [['frame', 'one full screen of pixels'], ['framebuffer', 'the memory it sits in'], ['front buffer', 'the one being shown'], ['back buffer', 'the one being drawn']]], ['Display controller', 'reads it out', [['scanout', 'reading it line by line'], ['line buffer', 'a few lines, kept close'], ['fetch DMA', 'the part that does the reading'], ['blending', 'adding the layers up']]], ['Panel', 'lights it', [['TE signal', '“I have finished a refresh”']]]];
    cols.forEach(([n, d, ws], i) => {
      const x = X(i), t = i < 4 ? 14 : 0, nk = i ? 14 : 0;
      f.poly([[x, y], [x + W, y], [x + W + t, y + H / 2], [x + W, y + H], [x, y + H], [x + nk, y + H / 2]], { close: true, fill: C.ink });
      f.text(x + 24, y + 24, n, { size: 15, weight: 600, fill: C.white }); f.text(x + 24, y + 43, d, { size: 13, fill: C.darkmut });
      ws.forEach(([w, g], j) => { const wy = y + H + 34 + j * 48; f.text(x + 4, wy, w, { size: 15, weight: 600 }); f.text(x + 4, wy + 19, g, { size: 13, fill: C.mut }); });
    });
    // 时刻
    f.line(24, 392, 1096, 392); f.text(24, 426, 'These four are not on the map. Look for them on the clock.', { size: 17, weight: 600 });
    const x0 = 120, fw = (1096 - x0 + 34) / 3, sw = fw - 34, yt = 522, yb = 640;
    [0, 1].forEach(i => f.rect(x0 + i * fw + sw, 500, 34, yb - 500 + 10, { r: 6, fill: C.tint }));
    f.text(24, yt + 5, 'line 0', { size: 13, fill: C.mut }); f.text(24, yb + 4, 'line 2,399', { size: 13, fill: C.mut }); f.text(24, (yt + yb) / 2 + 5, 'the scan', { size: 13, weight: 600 });
    f.path(`M${x0},${yt} L${x0 + sw},${yb} M${x0 + fw},${yt} L${x0 + fw + sw},${yb}`, { tone: 'ink', w: 2.4 });
    const u0 = 0.44, u1 = 0.56, P = u => [x0 + 2 * fw + sw * u, yt + (yb - yt) * u]; f.poly([P(0), P(u0)], { tone: 'ink', w: 2.4 }); f.poly([P(u1), P(1)], { tone: 'ink', w: 2.4 });
    const M = [['vsync', ['a pulse in the gap', 'between two frames'], x0 + sw + 17, 575], ['tearing', ['a flip that landed', 'in the middle of a scan'], x0 + fw + sw * .46, yt + (yb - yt) * .46], ['page flip', ['one register write,', 'taken up in the gap'], x0 + fw + sw + 17, 575], ['underflow', ['the fetch came late,', 'the line is missing'], x0 + 2 * fw + sw * .5, yt + (yb - yt) * .5]];
    M.forEach(([n, g, x, my], i) => { f.text(x, 456, n, { size: 15, weight: 600, fill: C.blue, anchor: 'middle' }); g.forEach((l, k) => f.text(x, 474 + k * 16, l, { size: 12.5, fill: C.mut, anchor: 'middle' })); f.line(x, 498, x, my - 7, { tone: 'blue', w: 1.4 }); if (i === 3) f.circle(x, my, 6, { fill: C.white, stroke: C.blue, sw: 2.4 }); else f.circle(x, my, 6.5, { fill: C.blue }); });
    f.text(x0, 672, 'time, three frames', { size: 13, fill: C.mut });
  },
},
{
  name: 'display-triage', w: 1120, h: 640,
  aria: 'Four display faults, each with a small picture of what the screen looks like, laid over the five stops of the display path; the {accent} dot marks where to start and always sits in the middle, the cross marks where people usually start, near one of the ends',
  tag: { en: 'Triage · where to start, where not to', zh: '出了问题先查哪一站' },
  cap: { en: 'Match the picture, then go to the {accent} dot. The crosses are worth as much as the dots: they are the places where the time is usually lost. The dots all sit in the middle of the path, the crosses sit near its ends.', zh: '先对上左边的样子，再去看{强调}点那一站。叉和{强调}点一样值钱，那是平时白费时间的地方。{强调}点都在通路中间，叉都靠着两头。' },
  draw(f) {
    f.title('The fault sits in the middle of the path; people start near the ends', 'four symptoms of a phone display, and the stop each one comes from');
    const X = i => 340 + i * 152, cw = 146, y0 = 158, rh = 108;
    f.rect(X(1) - 3, 84, 2 * 152, y0 + 4 * rh - 84 + 8, { r: 18, fill: C.zone });
    ['GPU, app', 'DRAM', 'Display controller', 'DSI link', 'Panel'].forEach((n, i) => { const x = X(i), y = 96, H = 40; f.poly([[x, y], [x + cw - 10, y], [x + cw + (i < 4 ? 2 : -10), y + H / 2], [x + cw - 10, y + H], [x, y + H], [x + (i ? 11 : 0), y + H / 2]], { close: true, fill: C.ink }); f.text(x + cw / 2, y + 25, n, { size: 13, weight: 600, fill: C.white, anchor: 'middle' }); });
    const S = [
      ['Tearing', 'the flip landed in the middle of a scan', 2, 'when the base address takes effect', 4, 'shows exactly what it was sent'],
      ['A band, or a flash', 'the line buffer ran dry', 1, 'who else is using the bandwidth', 3, 'further down than the fault'],
      ['Frozen, no crash', 'the base address stopped changing', 2, 'the flip path in the display driver', 0, 'may be drawing perfectly'],
      ['Wrong layer on top', 'the overlay was told the wrong order', 2, 'window and layer settings', 0, ['the drawing', 'itself is right']],
    ];
    S.forEach(([n, d, a, at, b, bt], r) => {
      const y = y0 + r * rh; if (r) f.line(24, y, 1096, y, { tone: 'line', w: 0.8 });
      const sx = 24, sy = y + 16, sw = 112, sh = 76; f.rect(sx, sy, sw, sh, { r: 9, fill: C.ink });
      const ix = sx + 5, iy = sy + 5, iw = sw - 10, ih = sh - 10;
      if (r === 0) { scene(f, 't1', ix, iy, iw, ih, 0.3, { r: 5 }); const id = f.def('tear', id => `<clipPath id="${id}"><rect x="${ix}" y="${iy + 35}" width="${iw}" height="${ih - 35}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">`); scene(f, 't2', ix + 24, iy, iw, ih, 0.3, { r: 0 }); scene(f, 't3', ix + 24 - iw, iy, iw, ih, 0.3, { r: 0 }); f.raw('</g>'); f.rect(ix, iy + 34, iw, 1.6, { fill: C.white }); }
      if (r === 1) { scene(f, 'b', ix, iy, iw, ih, 0.45, { r: 5 }); f.rect(ix, iy + 32, iw, 11, { fill: C.ink }); }
      if (r === 2) { scene(f, 'z', ix, iy, iw, ih, 0.5, { r: 5 }); f.circle(ix + iw - 18, iy + ih - 17, 11.5, { fill: C.white }); f.path(`M${ix + iw - 21},${iy + ih - 22} v10 M${ix + iw - 15},${iy + ih - 22} v10`, { tone: 'ink', w: 2.4, cap: 'butt' }); }
      if (r === 3) { scene(f, 'w', ix, iy, iw, ih, 0.24, { r: 5 }); f.rect(ix + 38, iy + 14, 54, 42, { r: 4, fill: C.white }); f.line(ix + 45, iy + 25, ix + 82, iy + 25, { tone: 'line', w: 5, cap: 'round' }); f.line(ix + 45, iy + 36, ix + 72, iy + 36, { tone: 'line', w: 5, cap: 'round' }); f.rect(ix + 50, iy + 30, 50, 34, { r: 4, fill: C.rail }); }
      f.text(154, y + 38, n, { size: 16, weight: 600 }); f.para(154, y + 60, 172, d, { size: 13, fill: C.mut, lh: 18 });
      const m = i => X(i) + cw / 2 - 2;
      f.line(Math.min(m(a), m(b)), y + 32, Math.max(m(a), m(b)), y + 32, { tone: 'line', w: 1.2 });
      f.circle(m(a), y + 32, 11, { fill: C.blue }); f.para(m(a), y + 64, 132, at, { size: 13, weight: 600, lh: 17, anchor: 'middle' });
      f.circle(m(b), y + 32, 11, { fill: C.white, stroke: C.rail }); f.mark(m(b), y + 32, 'no'); f.para(m(b), y + 64, 128, bt, { size: 13, fill: C.mut, lh: 17, anchor: 'middle' });
    });
    f.circle(32, 618, 6, { fill: C.blue }); f.text(46, 622.5, 'start here', { size: 13 }); f.circle(148, 618, 7, { fill: C.white, stroke: C.rail }); f.path('M145,615 l6,6 M151,615 l-6,6', { tone: 'mut', w: 1.3 }); f.text(164, 622.5, 'where people usually start, and lose the morning', { size: 13 });
  },
},
{
  name: 'debug-map', w: 1120, h: 738,
  aria: 'Ten blocks of a display system, each with the exact file or command that shows its state in a black strip underneath; five symptoms on the left point to a block number, and the one command that changes the system is {accent}',
  tag: { en: 'Debug map · the command is on the block', zh: '调试地图 · 命令贴在模块上' },
  cap: { en: 'Enter from the left with what you see, take the number, read the file under that block. Nine strips are black because they only read. The {accent} one changes the running system, and at two in the morning on somebody else’s board that difference has to be visible.', zh: '从左边进：看到什么现象，拿到一个号码，去读那一块下面的文件。九条是黑的，只读不改，随便敲。{强调}的那条会改变正在跑的系统；半夜在别人的板子上调试，这个区别得一眼看得出来。' },
  draw(f) {
    f.title('Nine of these commands only look, one changes the system', 'a display stack on Linux: every block carries the command that shows its state');
    // 左:从现象进
    f.text(24, 112, 'What you see', { size: 14, weight: 600, fill: C.mut }); f.text(300, 112, 'start at', { size: 13, fill: C.mut, anchor: 'end' });
    [['Backlight on, screen black', 'pixels are not arriving', [1]], ['Backlight off too', 'nothing is powered', [6, 8]], ['Device node missing', 'the driver never bound', [10]], ['Boots, then stops', 'an interrupt never came', [9]], ['Image torn or shifted', 'timing, not content', [5]]].forEach(([a, b, n], i) => {
      const y = 126 + i * 74; f.line(24, y, 300, y, { tone: 'line', w: 0.8 }); f.text(24, y + 32, a, { size: 15, weight: 600 }); f.text(24, y + 53, b, { size: 13, fill: C.mut }); n.forEach((v, k) => f.badge(286 - (n.length - 1 - k) * 32, y + 38, v, { tone: 'line', r: 13 })); });
    f.line(24, 496, 300, 496, { tone: 'line', w: 0.8 });
    f.para(24, 540, 280, 'Prove that a stage got its input before you suspect that stage.', { size: 19, weight: 600, lh: 27 });
    f.para(24, 638, 270, 'Half of “the driver is broken” turns out to be a clock that was never enabled.', { size: 13.5, fill: C.mut, lh: 20 });
    // 右:三组
    const D = '/sys/kernel/debug/', zx = 330, zw = 766, w = 360;
    const Z = [['Display path', [['Display controller', 'reads the framebuffer, makes the timing', D + 'dri/0/state'], ['Panel connector', 'is the panel even enabled?', '/sys/class/drm/card0-DSI-1/enabled'], ['Shared buffers', 'who allocated them, who still holds them', D + 'dma_buf/bufinfo'], ['Driver messages', 'turns on one file’s debug prints', '… dynamic_debug/control ← file panel.c +p', 1]]], ['Clock, power, pins', [['Clock tree', 'is the pixel clock running at all?', D + 'clk/clk_summary'], ['Regulators', 'which rails are on, and who asked', D + 'regulator/regulator_summary'], ['Pin multiplexing', 'is the pin still a GPIO?', D + 'pinctrl/*/pinmux-pins'], ['GPIO lines', 'direction and level of each line', D + 'gpio']]], ['Interrupts and binding', [['Interrupts', 'is the count going up, and on which CPU?', '/proc/interrupts'], ['Driver binding', 'this link exists only once it is bound', '/sys/bus/platform/devices/<dev>/driver']]]];
    let y = 92, k = 0;
    Z.forEach(([t, items]) => {
      const rows = items.length / 2, h = 36 + rows * 90; f.rect(zx, y, zw, h, { r: 18, fill: C.zone }); f.text(zx + 18, y + 25, t, { size: 13, weight: 600, fill: C.mut });
      items.forEach(([a, b, c, wr], i) => { const x = zx + 15 + (i % 2) * (w + 16), cy = y + 36 + Math.floor(i / 2) * 90; k++;
        f.rect(x, cy, w, 80, { r: 12, fill: C.white, shadow: true, box: 1 }); f.badge(x + 24, cy + 24, k, { tone: 'line', r: 12 }); f.text(x + 46, cy + 20, a, { size: 14, weight: 600 }); f.text(x + 46, cy + 38, b, { size: 12.5, fill: C.mut });
        f.path(`M${x},${cy + 50} H${x + w} V${cy + 68} a12,12 0 0 1 -12,12 H${x + 12} a12,12 0 0 1 -12,-12 Z`, { fill: wr ? C.blue : C.ink }); f.text(x + 11, cy + 69.5, c, { size: 12.5, mono: true, fill: C.white }); if (wr) f.text(x + w - 16, cy + 29, 'writes', { size: 13, weight: 600, fill: C.blue, anchor: 'end' }); });
      y += h + 12;
    });
    f.foot(`Files under ${D} exist only when debugfs is mounted and the option was built in. A missing file does not prove that the block is dead.`, { y: 714 });
  },
},
{
  name: 'glyphs-memory', w: 1120, h: 696,
  aria: 'A sheet of twelve reusable drawing parts for memory figures: address bar, window, page grid, copy block, memory module, memory chip, panel, named wire, register, line buffer, data pipe beside a control line, and vsync mark',
  tag: { en: 'Parts sheet · memory and display', zh: '零件表 · 画内存和显示用' },
  cap: { en: 'Each part is one &lt;g&gt; with its own id, so it can be copied out alone. A part means exactly one thing: if there is no copy in the system, there is no copy block in the drawing. {Accent} is for the one piece that is live or moving.', zh: '每个零件是一个单独的 &lt;g&gt;，带自己的 id，可以只拷这一个走。一个零件只有一个意思：系统里没有拷贝，图上就不许出现拷贝块。{强调}色只给正在动、正在用的那一处。' },
  draw(f) {
    f.title('Twelve parts, and each one means exactly one thing', 'every part is a separate group with its own id; {accent} marks what is live or moving');
    const cell = (i, id, name, note, draw) => {
      const x = 24 + (i % 4) * 274, y = 90 + Math.floor(i / 4) * 206; f.rect(x, y, 250, 122, { r: 16, fill: C.zone });
      f.g({ id: f.id(id) }, () => draw(x + 125, y + 61)); f.text(x + 4, y + 146, name, { size: 15, weight: 600 }); f.text(x + 4, y + 166, note, { size: 13, fill: C.mut });
    };
    cell(0, 'address-bar', 'Address bar', 'a span of addresses, by name', (x, y) => { seg(f, x - 101, y - 22, 74, 44, 'DRAM', '', { size: 13 }); seg(f, x - 24, y - 22, 54, 44, 'MMIO', '', { size: 13, fill: C.ink, fg: C.white }); seg(f, x + 33, y - 22, 68, 44, 'hole', '', { size: 13, fill: C.white, stroke: C.line }); f.line(x - 25.5, y - 30, x - 25.5, y + 26, { tone: 'ink', w: 1.2 }); f.text(x - 25.5, y - 36, '0xC000_0000', { size: 12.5, mono: true, anchor: 'middle' }); });
    cell(1, 'window', 'Window', 'stores nothing, shows another space', (x, y) => { seg(f, x - 101, y - 22, 58, 44, 'DRAM', '', { size: 13 }); f.rect(x - 40, y - 22, 80, 44, { r: 6, fill: f.hatch({ tone: 'blue', gap: 8, w: 1.2, bg: C.tint }), stroke: C.blue, sw: 1.4 }); seg(f, x + 43, y - 22, 58, 44, 'DRAM', '', { size: 13 }); });
    cell(2, 'page-grid', 'Page grid', 'one cell per page, shade is state', (x, y) => { const st = '0011122100011112210001112201'; for (let r = 0; r < 4; r++) for (let q = 0; q < 9; q++) { const v = r === 1 && (q === 5 || q === 6) ? 'b' : st[(r * 9 + q) % st.length]; f.rect(x - 85 + q * 19, y - 38 + r * 19, 16, 16, { r: 4, fill: v === 'b' ? C.blue : v === '0' ? C.white : v === '1' ? C.line : C.mut }); } });
    cell(3, 'copy-block', 'Copy block', 'leave it out and nothing moved', (x, y) => { f.rect(x - 101, y - 16, 46, 32, { r: 7, fill: C.white, shadow: true }); f.text(x - 78, y + 5, 'from', { size: 13, anchor: 'middle' }); f.rect(x + 55, y - 16, 46, 32, { r: 7, fill: C.white, shadow: true }); f.text(x + 78, y + 5, 'to', { size: 13, anchor: 'middle' }); f.arrow([[x - 55, y], [x + 53, y]], { tone: 'blue', w: 2.2 }); f.rect(x - 38, y - 25, 74, 50, { r: 10, fill: C.blue, box: 1 }); f.text(x - 1, y - 4, 'copy', { size: 13, fill: C.white, anchor: 'middle' }); f.text(x - 1, y + 14, '8.3 MB', { size: 14, weight: 600, fill: C.white, anchor: 'middle' }); });
    cell(4, 'memory-module', 'Memory module', 'off the board, replaceable', (x, y) => { f.path(`M${x - 101},${y - 26} H${x + 101} V${y + 26} H${x + 18} v-7 h-9 v7 H${x - 101} Z`, { fill: C.ink }); [0, 1, 2, 3, 4, 5].forEach(i => f.rect(x - 90 + i * 31 + (i > 2 ? 3 : 0), y - 17, 23, 22, { r: 2.5, fill: '#636366' })); let d = ''; for (let i = 0; i < 24; i++) { const px = x - 95 + i * 8.2; if (px < x + 4 || px > x + 21) d += `M${px.toFixed(1)},${y + 14} v11 `; } f.path(d, { tone: 'gray', w: 3.4, cap: 'butt' }); });
    cell(5, 'memory-chip', 'Memory chip', 'soldered next to the processor', (x, y) => { f.rect(x - 84, y - 40, 80, 80, { r: 7, fill: C.ink }); f.circle(x - 74, y - 30, 2.6, { fill: C.darkmut }); f.text(x - 44, y + 5, 'LPDDR4', { size: 13, weight: 600, fill: C.white, anchor: 'middle' }); f.rect(x + 16, y - 40, 80, 80, { r: 7, fill: C.white, stroke: C.rail }); for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) f.circle(x + 26 + q * 12, y - 30 + r * 12, 3.6, { fill: C.rail }); });
    cell(6, 'panel', 'Panel and flex', 'glass and driver, no frame memory', (x, y) => { f.rect(x - 90, y - 40, 116, 80, { r: 9, fill: C.ink }); f.rect(x - 84, y - 34, 104, 56, { r: 5, fill: C.white }); f.rect(x - 56, y + 27, 48, 8, { r: 2, fill: C.rail }); f.path(`M${x + 26},${y + 24} h40 v26`, { tone: 'gray', w: 11, cap: 'butt' }); f.rect(x + 56, y + 42, 20, 8, { r: 2, fill: C.ink }); });
    cell(7, 'named-wire', 'Named wire', 'the pill says which bus it is', (x, y) => { f.rect(x - 105, y - 17, 48, 34, { r: 8, fill: C.white, shadow: true }); f.text(x - 81, y + 5, 'SoC', { size: 13, weight: 600, anchor: 'middle' }); f.rect(x + 57, y - 17, 48, 34, { r: 8, fill: C.white, shadow: true }); f.text(x + 81, y + 5, 'DDR', { size: 13, weight: 600, anchor: 'middle' }); f.line(x - 57, y, x + 57, y, { tone: 'ink', w: 1.6 }); f.pill(x, y, 'LPDDR4 ×32', { tone: 'ink', pad: 8 }); });
    cell(8, 'register', 'Register', 'four bytes that point somewhere', (x, y) => { f.rect(x - 86, y - 34, 172, 40, { r: 9, fill: C.ink, box: 1 }); f.text(x, y - 7.5, '0x8321_0000', { size: 18, weight: 600, mono: true, fill: C.white, anchor: 'middle' }); f.arrow([[x, y + 8], [x, y + 40]], { tone: 'blue', w: 2.4 }); });
    cell(9, 'line-buffer', 'Line buffer', '16 lines, never a whole frame', (x, y) => { let d = '', e = ''; for (let i = 0; i < 16; i++) { const t = `M${x - 80},${y - 37.5 + i * 5} h160 `; if (i === 6) e = t; else d += t; } f.path(d, { tone: 'mut', w: 2.6, cap: 'butt' }); f.path(e, { tone: 'blue', w: 3.4, cap: 'butt' }); });
    cell(10, 'pipe-and-line', 'Pipe and hairline', 'data is thick, control is thin', (x, y) => { fat(f, x - 90, y - 16, x + 90, y - 16, { w: 14 }); f.arrow([[x - 90, y + 24], [x + 90, y + 24]], { tone: 'ink', w: 1.2 }); });
    cell(11, 'vsync-mark', 'Vsync mark', 'a moment, so it is never a box', (x, y) => { [[-100, 88], [12, 88]].forEach(([a, w]) => f.rect(x + a, y - 6, w, 26, { r: 6, fill: C.zone2 })); f.line(x, y - 26, x, y + 40, { tone: 'blue', w: 2 }); f.pill(x, y - 32, 'vsync', { tone: 'blue' }); });
  },
},
];
