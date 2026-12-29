#!/usr/bin/env node
// build_figures.mjs — 用浮雕画法出技术图。图源码和 apple-design / anthropic-design 共用一份,只换主题。
//
//   node build_figures.mjs                         # 全部 → ../templates/diagrams/
//   node build_figures.mjs state-machine soc-block # 只画这几张
//   node build_figures.mjs --out DIR state-machine # 写到别处(改内容试画时用)
//   node build_figures.mjs --out DIR --taste soc-block   # 按这个人的口味画
//   node build_figures.mjs --check                 # 不写,只比对
//   node build_figures.mjs --list                  # 列出全部图名
//
// 只收技术图:代码、内核、芯片、板子、agent、剖开看、判断。产品、经营、数据图用 apple / anthropic 那两套。
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), SHARED = join(HERE, '..', '..', 'apple-design', 'scripts');
if (!existsSync(join(SHARED, 'figkit.mjs'))) { console.error('要和 apple-design 放在同一个 skills/ 目录下:图源码在那边。只想用现成的图,直接拿 templates/diagrams/*.svg。'); process.exit(2); }
export const OUT = join(HERE, '..', 'templates', 'diagrams');
/** 收哪几组,每组在图集页上叫什么。 */
export const GROUPS = [
  { id: 'code', from: ['diagrams', 'software'], en: 'Architecture and code', zh: '架构和代码', noteEn: 'How the parts sit, who calls whom, what cannot follow what.', noteZh: '各部分怎么摆、谁调用谁、哪些状态之间过不去。' },
  { id: 'kernel', from: ['kernel', 'memory-display'], en: 'Kernel, memory, display', zh: '内核、内存、显示', noteEn: 'Where the bytes live, who moves them, what the panel shows at the end.', noteZh: '字节在哪、谁在搬、屏幕最后看到什么。' },
  { id: 'chip', from: ['silicon'], en: 'Inside a chip', zh: '芯片里面', noteEn: 'Blocks, buses, registers and waveforms. Pipes are as wide as their bandwidth.', noteZh: '模块、总线、寄存器、波形。管子有多粗，带宽就有多大。' },
  { id: 'board', from: ['hardware'], en: 'Boards and power', zh: '板子和电源', noteEn: 'Stack-ups, rails, budgets and the measurements that settle them.', noteZh: '叠层、电源轨、预算，还有拿来定论的测量。' },
  { id: 'agents', from: ['agents'], en: 'Agents at work', zh: 'agent 在干活', noteEn: 'Waiting, permission, forgetting and cost.', noteZh: '等待、权限、遗忘、开销。' },
  { id: 'inside', from: ['inside'], en: 'Cut open', zh: '切开看', noteEn: 'Cut it, pull it apart, zoom in.', noteZh: '切开、拆散、放大。' },
  { id: 'judgement', from: ['judgement'], en: 'Judgement and coverage', zh: '判断和覆盖', noteEn: 'Which path is blocked where, and what no check catches.', noteZh: '哪条路被哪一关拦下，哪种问题没人查。' },
];
const kit = await import(pathToFileURL(join(SHARED, 'figkit.mjs')).href);
kit.useTheme('relief');                       // 必须在读图源码之前
const lib = await import(pathToFileURL(join(SHARED, 'build_figures.mjs')).href), WANT = new Set(GROUPS.flatMap(g => g.from));
export const render = lib.render;
/** glyphs 是给人整段拷走的零件,不能带公用的影子,所以不收。 */
export const loadFigures = async () => (await lib.loadFigures()).filter(f => WANT.has(f.group) && f.name !== 'glyphs');

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (lib.WANT_TASTE) lib.applyTaste('relief'); await lib.cli({ figs: await loadFigures(), out: OUT }); }
