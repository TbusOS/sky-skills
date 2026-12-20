#!/usr/bin/env node
// overprint-design · export.mjs — 把一张图单独导出来,给文档、幻灯片、聊天里贴图用。
//
//   node export.mjs <图例 id>                      打印 templates/figures/<id>.svg 的路径(它本来就是独立的 SVG)
//   node export.mjs <图例 id> --png [--dark] [--scale=2] [-o 输出.png]     用 playwright 截成 PNG
//   node export.mjs --spec <规格.json> -o 输出.svg   把一份「图型 + 数」直接画成独立的 SVG
//
// 独立的 SVG 自带色值和 class,跟随系统深浅色。PNG 需要 playwright。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Plate, zhHtml } from './render.mjs';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), flag = n => a.includes(n), opt = n => (a.find(x => x.startsWith(n + '=')) || '').slice(n.length + 1);
const oi = a.indexOf('-o'), out = oi >= 0 ? resolve(a[oi + 1]) : null;

function figCss() {
  const css = readFileSync(join(SKILL, 'assets/overprint.css'), 'utf8'), i = css.indexOf('/* ── 1 tokens'), j = css.indexOf('/* ── 3 page pieces');
  return css.slice(i, j).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '')
    .replace(/var\(--op-(sans|mono|serif)\)/g, (m, k) => ({ sans: '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif', mono: '"IBM Plex Mono",ui-monospace,Menlo,monospace', serif: '"Noto Serif SC",serif' })[k]);
}

if (flag('--spec')) {
  const spec = JSON.parse(readFileSync(resolve(a[a.indexOf('--spec') + 1]), 'utf8'));
  const fig = Plate.chart(spec.spec || spec), svg = zhHtml(Plate.svg(fig, { id: 'f-' + (spec.id || 'fig'), label: spec.title || '', title: spec.title || '', standaloneCss: figCss() }));
  if (!out) { process.stdout.write(svg + '\n'); process.exit(0); }
  writeFileSync(out, svg + '\n'); console.log(out); process.exit(0);
}
const id = a.find(x => !x.startsWith('-') && a[a.indexOf(x) - 1] !== '-o');
if (!id) { console.error('用法:node export.mjs <图例 id> [--png] [--dark] [--scale=2] [-o 输出]   或   node export.mjs --spec <规格.json> -o 输出.svg'); process.exit(2); }
const svgPath = join(SKILL, 'templates/figures', id + '.svg');
if (!existsSync(svgPath)) { console.error(`没有图例 ${id}。先跑 build.mjs,或看 templates/figures/index.json 里有哪些`); process.exit(2); }
if (!flag('--png')) { console.log(svgPath); process.exit(0); }
let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('导出 PNG 需要 playwright:npm install --no-save playwright && npx playwright install chromium'); process.exit(2); }
const b = await chromium.launch(), scale = +(opt('--scale') || 2);
const p = await (await b.newContext({ deviceScaleFactor: scale, colorScheme: flag('--dark') ? 'dark' : 'light' })).newPage();
await p.goto('file://' + svgPath);
const png = out || resolve(id + (flag('--dark') ? '-dark' : '') + '.png');
await p.locator('svg').first().screenshot({ path: png });
await b.close();
console.log(png);
