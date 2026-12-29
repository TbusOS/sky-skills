#!/usr/bin/env node
// build_figures.mjs — 把 figures/*.mjs 里的图画成 SVG 文件。
//
//   node build_figures.mjs                      # 全部 → ../templates/diagrams/
//   node build_figures.mjs three-view bom-waterfall   # 只画这几张
//   node build_figures.mjs --out DIR three-view # 写到别处(改内容试画时用)
//   node build_figures.mjs --check              # 不写,只比对:SVG 和源码对不上就退出 1
//   node build_figures.mjs --out DIR --taste [--scene=product] three-view   # 按这个人的口味画
//   node build_figures.mjs --list               # 列出全部图名和分组
//   FIG_FILE=72 node build_figures.mjs --out DIR # 只读文件名以 72 开头的源码,别的文件写坏了也不影响
//
// 图源码:figures/<组>.mjs 导出 default 数组,每项
//   { name, w, h, aria, tag:{en,zh}, cap:{en,zh}, draw(f) }
// 想改一张图的内容:复制那一段 draw,改数据,用 --out 画出来看。
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Fig, setTaste } from './figkit.mjs';
import { spawnSync } from 'node:child_process';

// --taste:先问 design-taste 这个人爱看什么样的,再画。只在 --out 到别处时用,图例库本身永远是默认样子。
const ti = process.argv.indexOf('--taste');
export const WANT_TASTE = ti >= 0 && !!process.argv.splice(ti, 1);
const si = process.argv.findIndex(a => a.startsWith('--scene=')), SCENE = si >= 0 ? process.argv.splice(si, 1)[0].slice(8) : null;
/** 读口味记录,套到工具包上。style: apple / anthropic。没有记录就是默认值。 */
export function applyTaste(style) {
  const tool = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'design-taste', 'scripts', 'taste.mjs');
  if (!existsSync(tool)) { console.error('没有 design-taste,按默认画'); return null; }
  const r = spawnSync(process.execPath, [tool, `--style=${style}`, ...(SCENE ? [`--scene=${SCENE}`] : []), 'suggest', '--json'], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('design-taste 没跑通:' + (r.stderr || r.stdout));
  const a = JSON.parse(r.stdout), kit = (a.apply || a.params || a).kit; setTaste(kit);
  console.log('按口味画:' + Object.entries(kit).map(([k, v]) => `${k} ${v}`).join(' · ')); return a;
}

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '..', 'figures'), OUT = join(HERE, '..', 'templates', 'diagrams');

/** 读全部图源码 → [{group, ...fig}],按文件名、文件内顺序。 */
export async function loadFigures(dir = SRC) {
  const all = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.mjs') && !f.startsWith('_') && (!process.env.FIG_FILE || f.startsWith(process.env.FIG_FILE))).sort()) {
    const mod = await import(pathToFileURL(join(dir, file)).href);
    for (const fig of mod.default) all.push({ group: file.replace(/^\d+-|\.mjs$/g, ''), file, ...fig });
  }
  const seen = new Map();
  for (const f of all) {
    if (seen.has(f.name)) throw new Error(`图名重复:${f.name}(${seen.get(f.name)} 和 ${f.file})`);
    seen.set(f.name, f.file);
  }
  return all;
}
export function render(fig) {
  const f = new Fig(fig.name, fig.w, fig.h, fig.aria);
  fig.draw(f);
  return f.toString();
}

/** 命令行:写出、比对、列名字。anthropic-design 的同名脚本也走这里,只是主题和输出目录不同。 */
export async function cli({ figs, out }) {
  const args = process.argv.slice(2), oi = args.indexOf('--out');
  if (WANT_TASTE && oi < 0) { console.error('--taste 要和 --out <目录> 一起用:图例库不跟着某个人的口味变'); process.exit(2); }
  if (oi >= 0) { out = resolve(args[oi + 1]); args.splice(oi, 2); }
  const check = args.includes('--check'), list = args.includes('--list'), names = args.filter(a => !a.startsWith('--'));
  if (list) { for (const f of figs) console.log(`${f.group.padEnd(12)} ${f.name.padEnd(26)} ${f.tag.zh}`); console.log(`共 ${figs.length} 张`); process.exit(0); }
  const miss = names.filter(x => !figs.some(f => f.name === x));
  if (miss.length) { console.error('没有这张图:' + miss.join(' ') + '(--list 看全部)'); process.exit(2); }
  if (names.length) figs = figs.filter(f => names.includes(f.name));
  let bad = 0;
  if (!check) mkdirSync(out, { recursive: true });
  for (const f of figs) {
    const svg = render(f), p = join(out, f.name + '.svg');
    if (check) { if (!existsSync(p) || readFileSync(p, 'utf8') !== svg) { bad++; console.log(`对不上:${f.name}.svg ← figures/${f.file}`); } }
    else writeFileSync(p, svg);
  }
  console.log(check ? (bad ? `${bad} 张对不上,重跑 build_figures.mjs` : `${figs.length} 张和源码一致`) : `画了 ${figs.length} 张 → ${out}`);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (WANT_TASTE) applyTaste('apple'); await cli({ figs: await loadFigures(), out: OUT }); }
