#!/usr/bin/env node
// overprint-design · build_summary.mjs — 一份页面内容 + 图数据 → 一个单文件 HTML。
//
//   node build_summary.mjs <页面目录> [-o 输出.html] [--fonts=cdn|none|<fonts.css 的相对路径>]
//   node build_summary.mjs --blocks        列出能用的块类型、图型、标记
//
// 页面目录里放(每样二选一,json 优先级低于 mjs):
//   page.json    或 page.mjs(export default {…} 或 export const page = {…})      正文
//   figures.json 或 figures.mjs(export default […] 或 export const FIGS = […])    每张图的规格
//   data.json(可选)                                                              图规格里写 "$data": "键.子键" 的地方换成这里的值
// 内容和画风无关:page 里是文字和表格的数据,figures 里是「图型 + 数」,颜色、字体、坐标都不写。
// 字段说明见 references/page-format.md,最小范例见 examples/skeleton/。
//
// 也认 summary-html 的旧式 page.mjs(export const meta + export function main(ctx)):
// 壳子、字体、深浅色换成套印的,正文 HTML 原样放进去并带一份旧类名的样式;
// 旧图是石墨画法(draw(S, P)),不能直接用,页面里会在原位置提示要重写成图型规格。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Plate, renderPage, drawFigures, zh, BLOCKS } from './render.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = resolve(HERE, '..');
export const CDN_FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&family=Noto+Serif+SC:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap">';

// 旧式页面的类名(石墨风的 summary 页)在套印里的样子
const LEGACY_CSS = `
main .wrap{max-width:1180px;margin:0 auto;padding:0 28px}
main .hero{padding:56px 0 28px}main .hero h1{font:900 clamp(30px,4.6vw,50px)/1.2 var(--op-sans);margin:10px 0 16px}
main .kicker{font:600 12.5px var(--op-mono);letter-spacing:.08em;color:var(--op-a)}
main .lede{font:400 18px/1.85 var(--op-serif);max-width:44em}
main .meta{font:400 13px/1.7 var(--op-sans);color:var(--op-k2)}
main section{padding:44px 0}main section.band{background:var(--op-paper-2)}
main section h2{font:900 28px/1.3 var(--op-sans);margin:0 0 18px}main section h3{font:700 19px/1.4 var(--op-sans);margin:26px 0 10px}
main section p,main section li{font:400 16.5px/1.9 var(--op-serif);max-width:40em}
main .notes{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:22px 0}
main .g-note,main .box{background:var(--op-card);border:1.5px solid var(--op-k);border-top:5px solid var(--op-a);padding:16px 18px}
main .g-note:nth-child(2){border-top-color:var(--op-ab)}main .g-note:nth-child(3){border-top-color:var(--op-b)}
main .two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
main .tblwrap{overflow-x:auto;margin:16px 0}main .tbl{border-collapse:collapse;width:100%;font:400 14.5px/1.6 var(--op-sans)}
main .tbl th{text-align:left;font-weight:700;border-bottom:2px solid var(--op-k);padding:8px 10px}
main .tbl td{border-bottom:1px solid var(--op-rule);padding:9px 10px;vertical-align:top}
main .quote{border-left:4px solid var(--op-a);padding:4px 0 4px 16px;margin:16px 0;font:400 16.5px/1.85 var(--op-serif)}
main .tag{display:inline-block;font:700 11.5px/1 var(--op-sans);padding:4px 7px;border:1.5px solid var(--op-b-ink);color:var(--op-b-ink);margin:0 3px}
main .ts{font:500 12px var(--op-mono);color:var(--op-k2)}main .who{font-weight:700;font-family:var(--op-sans)}
main .pts li{margin:6px 0}main .toc a{margin-right:14px}
`;

const refData = (v, data) => {
  if (Array.isArray(v)) return v.map(x => refData(x, data));
  if (v && typeof v === 'object') {
    if (typeof v.$data === 'string' && Object.keys(v).length === 1) {
      const got = v.$data.split('.').reduce((o, k) => (o == null ? o : o[k]), data);
      if (got === undefined) throw new Error(`data.json 里没有「${v.$data}」`);
      return got;
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, refData(x, data)]));
  }
  return v;
};

// 读一个页面目录 → { page, figures, bodyHtml? }
export async function loadPageDir(dir) {
  dir = resolve(dir);
  const J = f => JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const M = async f => import(pathToFileURL(join(dir, f)).href);
  const data = existsSync(join(dir, 'data.json')) ? J('data.json') : {};
  let page, figures = [], bodyHtml;
  if (existsSync(join(dir, 'figures.mjs'))) { const m = await M('figures.mjs'); figures = m.default || m.FIGS || m.figures || []; }
  else if (existsSync(join(dir, 'figures.json'))) figures = J('figures.json');
  figures = refData(figures, data);
  if (existsSync(join(dir, 'page.mjs'))) {
    const m = await M('page.mjs');
    page = m.default || m.page;
    if (!page && m.meta && typeof m.main === 'function') {          // summary-html 的旧式页面
      page = { ...m.meta, pageTitle: m.meta.title, legacy: true };
      bodyHtml = c => {
        const tag = (t, k) => `<span class="tag">${t}</span>`;
        const ctx = { ...(m.meta.ctx || {}), figure: (id, cap) => c.figure(id, cap), ts: t => c.ts(t), zh,
          infer: c.mk('infer'), open: c.mk('open'), mine: c.mk('advise'), mark: (k, o) => c.mk(k, o), tag };
        return m.main(ctx);
      };
    }
  } else if (existsSync(join(dir, 'page.json'))) page = J('page.json');
  if (!page) throw new Error(`${dir} 里没有 page.mjs 或 page.json`);
  if (!bodyHtml) page = refData(page, data);
  return { page, figures, bodyHtml };
}

export async function buildSummary(dir, { fonts = 'cdn' } = {}) {
  const { page, figures, bodyHtml } = await loadPageDir(dir);
  const css = readFileSync(join(SKILL, 'assets/overprint.css'), 'utf8');
  const js = readFileSync(join(SKILL, 'assets/page.js'), 'utf8');
  const fontLink = fonts === 'cdn' ? CDN_FONTS : fonts === 'none' ? '' : `<link rel="stylesheet" href="${fonts}">`;
  const drawn = drawFigures(figures);
  const html = renderPage(page, drawn, { css, js, fontLink, bodyHtml, extraCss: bodyHtml ? LEGACY_CSS : '' });
  return { html, page, figures: drawn };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  if (a.includes('--blocks')) {
    console.log('块类型  ' + BLOCKS.join(' '));
    console.log('图型    ' + Plate.types.join(' '));
    for (const [g, name] of Plate.GROUPS) console.log(`标记 · ${name}  ` + Object.keys(Plate.GLYPH).filter(k => Plate.GLYPH[k].g === g).map(k => `${k}=${Plate.GLYPH[k].zh}`).join(' '));
    process.exit(0);
  }
  const dir = a.find(x => !x.startsWith('-') && a[a.indexOf(x) - 1] !== '-o');
  if (!dir) { console.error('用法:node build_summary.mjs <页面目录> [-o 输出.html] [--fonts=cdn|none|<路径>]'); process.exit(2); }
  const oi = a.indexOf('-o');
  const fonts = (a.find(x => x.startsWith('--fonts=')) || '--fonts=cdn').slice(8);
  buildSummary(dir, { fonts }).then(({ html, page, figures }) => {
    const out = oi >= 0 ? resolve(a[oi + 1]) : join(resolve(dir), (page.file || 'summary') + '.html');
    writeFileSync(out, html);
    const miss = figures.filter(f => f.missing).map(f => f.id);
    console.log(`${out}  ${(html.length / 1024).toFixed(0)} KB · ${figures.length} 张图` + (miss.length ? ` · 还没重画的旧图:${miss.join(' ')}` : ''));
  }).catch(e => { console.error(e.message || e); process.exit(1); });
}
