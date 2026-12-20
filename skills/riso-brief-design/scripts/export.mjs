#!/usr/bin/env node
// riso-brief-design · export.mjs — 把一张图或一整页导出来,给文档、幻灯片、聊天、打印用。
//
//   node export.mjs <图例 id> [-o 输出.svg]                 一张图例,单独能打开的 SVG(跟随系统深浅色)
//   node export.mjs <图例 id> --narrow                      手机那一版(宽 340),不是把宽图缩小
//   node export.mjs <图例 id> --png [--dark] [--scale=2]    截成 PNG(要 playwright);--dark 用深色那套值
//   node export.mjs --spec <规格.json> [-o 输出.svg|.png]   自己写的「图型 + 数」:{ id, title, caption, spec:{ type, … } }
//   node export.mjs --page <页面.html> -o 输出.pdf [--dark]  一整页打印成 PDF(A4,出处展开在段落下面)
//   --taste='{"labelSize":15,"barWeight":1.2}'              图按口味参数画(只有图里的两个量:字号、色块粗细)
//
// 导出的图标题、说明和网页里是同一份:都由图的数据算出来(render.mjs 的 drawFigures),不另写。
// 单独的 SVG 里带着 riso-brief.css 第 1、2 段(色值和图里的 class),所以深浅色照样跟系统走;
// 字体按名字找(Noto Sans SC、IBM Plex Mono),装了就是原样,没装会回落到系统黑体。PNG 和 PDF 用本仓的字体文件截,不回落。
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Riso, drawFigures, zhHtml } from './render.mjs';
import { figCss, parseTaste, figOpts } from './build_summary.mjs';
import { loadTemplates } from './build.mjs';
import { launch } from './_pw.mjs';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), has = n => a.includes(n), opt = n => { const f = a.find(x => x.startsWith(n + '=')); return f ? f.slice(n.length + 1) : null; };
const oi = a.indexOf('-o'), out = oi >= 0 ? resolve(a[oi + 1]) : null;
const USAGE = '用法:node export.mjs <图例 id> [--narrow] [--png [--dark] [--scale=2]] [-o 输出]\n' +
  '      node export.mjs --spec <规格.json> [-o 输出.svg|.png]\n' +
  '      node export.mjs --page <页面.html> -o 输出.pdf [--dark]';
const strip = s => String(s).replace(/<[^>]+>/g, '');

async function shoot(html, file, { dark, scale, pdf }) {
  const tmp = mkdtempSync(join(tmpdir(), 'rb-export-')), src = join(tmp, 'x.html');
  writeFileSync(src, html);
  const b = await launch();
  try {
    const ctx = await b.newContext({ deviceScaleFactor: scale || 2, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', viewport: { width: 1100, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(pathToFileURL(src).href, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    if (pdf) await p.pdf({ path: file, format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
    else await p.locator('svg.rb-svg').first().screenshot({ path: file, omitBackground: false });
  } finally { await b.close(); }
}

// 一张图 → 单独的 SVG 文本
function standalone(f, narrow) {
  return zhHtml(Riso.svg(narrow ? f.fig.narrow : f.fig.wide, { xmlns: true, css: figCss(), title: strip(f.title), label: strip(`${f.title}。${f.caption}`) }));
}
// PNG 用的外壳:本仓字体 + 卡片底色,图按原尺寸
function shell(svg, dark) {
  const fonts = pathToFileURL(join(SKILL, 'assets/fonts.css')).href;
  return `<!DOCTYPE html><html lang="zh-CN"${dark ? ' data-theme="dark"' : ''}><meta charset="utf-8"><link rel="stylesheet" href="${fonts}">` +
    `<style>${figCss()}body{margin:0;background:var(--rb-card)}svg.rb-svg{display:block;width:auto;padding:24px;background:var(--rb-card)}</style><body>${svg}</body></html>`;
}

const taste = figOpts(parseTaste(opt('--taste')));
try {
  if (has('--page')) {
    const page = resolve(a[a.indexOf('--page') + 1] || '');
    if (!existsSync(page) || !out || !/\.pdf$/i.test(out)) { console.error(USAGE); process.exit(2); }
    // 打印前把出处都展开在段落下面(页边在纸上放不下),深色要的话先切过去
    let html = readFileSync(page, 'utf8').replace(/<html([^>]*)>/, `<html$1 data-notes="inline"${has('--dark') ? ' data-theme="dark"' : ''}>`);
    html = html.replace(/<head>/, `<head><base href="${pathToFileURL(dirname(page)).href}/">`);
    await shoot(html, out, { pdf: true, dark: has('--dark') });
    console.log(out); process.exit(0);
  }
  let f;
  if (has('--spec')) {
    const file = resolve(a[a.indexOf('--spec') + 1] || '');
    if (!existsSync(file)) { console.error(USAGE); process.exit(2); }
    const spec = JSON.parse(readFileSync(file, 'utf8'));
    [f] = drawFigures([{ id: spec.id || basename(file, '.json'), title: spec.title || '', caption: spec.caption || '', spec: spec.spec || spec }], { taste });
  } else {
    const id = a.find((x, i) => !x.startsWith('-') && (oi < 0 || i !== oi + 1));
    if (!id) { console.error(USAGE); process.exit(2); }
    const all = await loadTemplates(), t = all.find(x => x.id === id);
    if (!t) { console.error(`没有图例 ${id}。有哪些:templates/figures/index.json,或 node build_summary.mjs --blocks 看图型`); process.exit(2); }
    [f] = drawFigures([t], { taste });
  }
  const svg = standalone(f, has('--narrow'));
  if (has('--png') || (out && /\.png$/i.test(out))) {
    const png = out || resolve(`${f.id}${has('--narrow') ? '-narrow' : ''}${has('--dark') ? '-dark' : ''}.png`);
    await shoot(shell(svg, has('--dark')), png, { dark: has('--dark'), scale: +(opt('--scale') || 2) });
    console.log(png); process.exit(0);
  }
  if (!out) { process.stdout.write(svg + '\n'); process.exit(0); }
  writeFileSync(out, svg + '\n'); console.log(`${out}  ${strip(f.title)}`);
} catch (e) { console.error('export: ' + (e.message || e)); process.exit(1); }
