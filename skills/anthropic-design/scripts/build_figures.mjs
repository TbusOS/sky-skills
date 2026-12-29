#!/usr/bin/env node
// build_figures.mjs — 用 anthropic 配色画图例。图源码和 apple-design 共用一份,只换主题。
//
//   node build_figures.mjs                      # 全部 → ../templates/diagrams/
//   node build_figures.mjs day-ribbon thermal-map   # 只画这几张
//   node build_figures.mjs --out DIR day-ribbon # 写到别处(改内容试画时用)
//   node build_figures.mjs --out DIR --taste day-ribbon   # 按这个人的口味画
//   node build_figures.mjs --check              # 不写,只比对
//   node build_figures.mjs --list               # 列出全部图名
//
// 源码在 ../../apple-design/figures/*.mjs,颜色名对应的色值在 ../../apple-design/scripts/figkit.mjs 的 PAL.anthropic。
// 早先手写的图(call-graph、architecture 等)不归这里管:下面 HAND 列着的名字一律跳过,不会被盖掉。
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), SHARED = join(HERE, '..', '..', 'apple-design', 'scripts');
if (!existsSync(join(SHARED, 'figkit.mjs'))) { console.error('要和 apple-design 放在同一个 skills/ 目录下:图源码在那边。只想用现成的图,直接拿 templates/diagrams/*.svg。'); process.exit(2); }
export const OUT = join(HERE, '..', 'templates', 'diagrams');
export const HAND = new Set(JSON.parse(readFileSync(join(HERE, 'hand-drawn.json'), 'utf8')));

const kit = await import(pathToFileURL(join(SHARED, 'figkit.mjs')).href);
kit.useTheme('anthropic');                    // 必须在读图源码之前
const lib = await import(pathToFileURL(join(SHARED, 'build_figures.mjs')).href);
export const render = lib.render;
/** 归这里管的图:共用源码里,去掉手写的那些名字。 */
export const loadFigures = async () => (await lib.loadFigures()).filter(f => !HAND.has(f.name));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (lib.WANT_TASTE) lib.applyTaste('anthropic'); await lib.cli({ figs: await loadFigures(), out: OUT }); }
