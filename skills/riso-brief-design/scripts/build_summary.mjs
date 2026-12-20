#!/usr/bin/env node
// riso-brief-design · build_summary.mjs — 一份页面内容 + 图数据 + 一份数 → 一个单文件 HTML。
//
//   node build_summary.mjs <页面目录> [-o 输出.html] [--fonts=cdn|none|<fonts.css 的路径>]
//                          [--taste=<JSON 或 .json 文件>] [--live]
//   node build_summary.mjs --blocks        列出能用的块、图型、标记、出处分级
//
// 页面目录里放(每样 .json 或 .mjs 二选一;.mjs 用 export default):
//   page     正文:标题(问题)、答案句、要你定的事、每一节的块
//   figures  每张图的规格:[{ id, title, caption, spec:{ type, … } }]
//   data     这一页所有的数(可选)。文字里写 {=路径} 取,图规格里写 {"$data":"路径"} 取。
// 同一个数只写在 data 里一处,首屏、图、表、待办都从那里取,就不会前后对不上。
// 内容和画风无关:不写颜色、字体、坐标。字段说明见 references/page-format.md,最小范例见 examples/skeleton/。
//
//   --taste  口味参数(见 assets/taste-profile.js)。页面上的量写进 <body data-taste>,图按它重画
//   --live   把图法库和图规格一起放进页面,口味实验室和 RisoPage.applyTaste 才能现场重画图
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Riso, renderPage, drawFigures, interpDeep, tally, calc, BLOCKS } from './render.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const SKILL = resolve(HERE, '..');
export const CDN_FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&family=IBM+Plex+Mono:wght@400;500;600&display=swap">';

// 算出来的值里不许有「取不到」:undefined、NaN、Infinity 一律报错,写明在哪、原式子是什么。
// 不拦的话,取不到的数会一路进到图里:threshold 拿到 NaN 照样画,nCrossed 算成 0,读的人看到的是「没有过线」
export function assertFinite(v, where, expr) {
  const bad = (p, x) => { throw new Error(`${where}${p} 是 ${x === undefined ? 'undefined' : String(x)}:式子 ${expr} 取不到值(数据里没有这一项,或者除了 0)`); };
  const walk = (x, p) => {
    if (x === undefined) bad(p, x);
    if (typeof x === 'number' && !Number.isFinite(x)) bad(p, x);
    if (Array.isArray(x)) x.forEach((y, i) => walk(y, `${p}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) walk(y, `${p}.${k}`);
  };
  walk(v, '');
  return v;
}
// 图规格(和 page)里的 {"$data":"a.b"} 换成 data 里的值,{"$calc":"式子"} 换成算出来的值
export const refData = (v, data, where) => {
  if (Array.isArray(v)) return v.map((x, i) => refData(x, data, `${where}[${i}]`));
  if (v && typeof v === 'object') {
    if (typeof v.$calc === 'string' && Object.keys(v).length === 1) return assertFinite(calc(v.$calc, data, where), where, v.$calc);
    if (typeof v.$data === 'string' && Object.keys(v).length === 1) {
      const got = v.$data.split('.').reduce((o, k) => (o == null ? o : o[k]), data);
      if (got === undefined) throw new Error(`${where} 要的 $data "${v.$data}" 在 data 里没有`);
      return got;
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, refData(x, data, `${where}.${k}`)]));
  }
  return v;
};
async function load(dir, name, optional) {
  const mjs = join(dir, name + '.mjs'), json = join(dir, name + '.json');
  if (existsSync(mjs)) { const m = await import(pathToFileURL(mjs).href + '?t=' + Date.now()); return m.default ?? m[name] ?? m[name.toUpperCase()]; }
  if (existsSync(json)) { try { return JSON.parse(readFileSync(json, 'utf8')); } catch (e) { throw new Error(`${json} 不是合法的 JSON:${e.message}`); } }
  if (optional) return null;
  throw new Error(`${dir} 里没有 ${name}.json 也没有 ${name}.mjs`);
}
export const ASSET_JS = () => ['riso.js', ...readdirSync(join(SKILL, 'assets')).filter(f => /^figs-.*\.js$/.test(f)).sort()];
export const assetJs = () => ASSET_JS().map(f => readFileSync(join(SKILL, 'assets', f), 'utf8')).join('\n');
export const readCss = () => readFileSync(join(SKILL, 'assets/riso-brief.css'), 'utf8');
// 图里用的那两段样式(单独导出 SVG 时带上)
export const figCss = () => { const c = readCss(), a = c.indexOf('/* ── 1 tokens'), b = c.indexOf('/* ── 3 page pieces'); if (a < 0 || b < 0) throw new Error('riso-brief.css 里找不到分段标记'); return c.slice(a, b); };
export function parseTaste(s) {
  if (!s) return null;
  const raw = existsSync(s) ? readFileSync(s, 'utf8') : s;
  const t = JSON.parse(raw);
  return t.page || t.params || t;      // 也认 `taste.mjs --style=riso-brief suggest --json` 的整段输出
}
export const figOpts = t => t ? { label: t.labelSize, weight: t.barWeight } : undefined;

// 页面目录里可以放 figtypes.mjs(export default (Riso) => { Riso.def('名字', meta, 画法) }),登记图法库里没有的图型。
// 它和库里的图型走同一条路:同一个 chart() 画宽窄两张、字段表(给了就查)、标题里的 {=f.名字}、check_figures 对账。
// 图例只是参考,库里没有更合适的画法时就自己写一个,不必硬套。写法见 references/page-format.md「自己写图型」
export async function loadFigTypes(dir) {
  const f = join(dir, 'figtypes.mjs');
  if (!existsSync(f)) return [];
  const m = await import(pathToFileURL(f).href + '?t=' + Date.now());
  const reg = m.default;
  if (typeof reg !== 'function') throw new Error(`${f} 要 export default 一个函数:(Riso) => { Riso.def(…) }`);
  const before = new Set(Riso.types), def = Riso.def;
  // 自己写的图型记上来源文件:同一个文件重复登记(同一进程里出两次页)可以,和库里的重名不行
  const wrapped = Object.create(Riso);
  wrapped.def = (name, meta, fn) => def(name, { ...meta, src: f, cat: meta.cat || 'custom' }, fn);
  reg(wrapped);
  return Riso.types.filter(t => !before.has(t) || Riso.TYPES[t].src === f);
}
export async function loadPageDir(dir) {
  dir = resolve(dir);
  const figTypes = await loadFigTypes(dir);
  const data = (await load(dir, 'data', true)) || {};
  // data 里的 "$calc": { "路径": "式子" } 按顺序算出来放回 data(合计、上限这些由别的数推出来的量,不手写)
  if (data.$calc) {
    for (const [path, expr] of Object.entries(data.$calc)) {
      const ks = path.split('.'), last = ks.pop();
      const host = ks.reduce((o, k) => (o[k] ??= {}), data);
      host[last] = assertFinite(calc(expr, data, `data.$calc["${path}"]`), `data.$calc["${path}"]`, expr);
    }
    delete data.$calc;
  }
  const rawFigs = (await load(dir, 'figures', true)) || [];
  const rawPage = await load(dir, 'page');
  return { dir, data, rawFigs, rawPage, figTypes };
}
// 取数的顺序:先把图画出来(图规格只引 data),再把图算出的数连同 data 一起给正文用
export function compose({ data, rawFigs, rawPage }, { taste } = {}) {
  const specs = (rawFigs || []).map((f, i) => {
    const where = `图 ${f && f.id ? f.id : '#' + (i + 1)}`;
    const g = refData(f, data, where);
    return { ...g, spec: interpDeep(g.spec, data, `${where} 的 spec`) };
  });
  const figs = drawFigures(specs, { taste: figOpts(taste) }, data);
  const scope = { ...data, fig: Object.fromEntries(figs.map(f => [f.id.replace(/-/g, '_'), f.facts])) };
  // page 里也能写 {"$data": "todos"} / {"$calc": "式子"}(比如待办清单直接取 data 里那一份)
  const pageSrc = refData(rawPage, scope, 'page');
  // 条数也能在文字里取:{=n.todos} {=n.unassigned} …
  const draft = interpDeep(pageSrc, { ...scope, n: new Proxy({}, { get: () => 0 }) }, 'page');
  scope.n = tally(draft);
  const page = interpDeep(pageSrc, scope, 'page');
  return { page, figs, specs, scope };
}

// assets:给了就不把样式和脚本写进页面,改成链到 <assets>/riso-brief.css 和 <assets>/page.js(仓库里的示范页这么用)
export async function buildSummary(dir, { fonts = 'cdn', taste = null, live = false, selfDiff = '', extraCss = '', extraJs = '', htmlAttrs = '', assets = '', scripts = [] } = {}) {
  const src = await loadPageDir(dir);
  const { page, figs, specs, scope } = compose(src, { taste });
  const fontLink = fonts === 'cdn' ? CDN_FONTS : fonts === 'none' ? '' : `<link rel="stylesheet" href="${fonts}">`;
  let js = (assets ? '' : readFileSync(join(SKILL, 'assets/page.js'), 'utf8')) + (extraJs ? '\n' + extraJs : '');
  let tail = '', srcs = [];
  if (assets) srcs = [...(live ? ASSET_JS().map(f => `${assets}/${f}`) : []), `${assets}/page.js`, ...scripts];
  if (live) {
    if (!assets) js = assetJs() + '\n' + js;
    tail = `<script type="application/json" id="rb-fig-specs">${JSON.stringify(specs.map(f => ({ id: f.id, spec: f.spec }))).replace(/</g, '\\u003c')}</script>\n`;
  }
  const r = renderPage(page, figs, { css: readCss(), cssHref: assets ? `${assets}/riso-brief.css` : '', js, scripts: srcs, fontLink, extraCss, taste, htmlAttrs, selfDiff: tail + (selfDiff || '') });
  return { ...r, page, figures: figs, specs, scope, src };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  if (a.includes('--blocks')) {
    console.log('块      ' + BLOCKS.join(' '));
    console.log('图型    ' + Riso.types.map(t => `${t}(${Riso.TYPES[t].zh})`).join(' '));
    console.log('标记    ' + Object.keys(Riso.MARKS).map(k => `${k}(${Riso.MARKS[k].zh})`).join(' '));
    console.log('出处分级 ' + Riso.GRADE_ORDER.map(k => `${k}(${Riso.GRADES[k].zh})`).join(' '));
    process.exit(0);
  }
  const oi = a.indexOf('-o');
  const dir = a.find((x, i) => !x.startsWith('-') && !(oi >= 0 && i === oi + 1));
  if (!dir) { console.error('用法:node build_summary.mjs <页面目录> [-o 输出.html] [--fonts=cdn|none|<路径>] [--taste=<JSON|文件>] [--live]'); process.exit(2); }
  const flag = n => { const f = a.find(x => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : null; };
  // 不在模块顶层等:页面目录里的 page.mjs 可以反过来 import 这个文件(展示页就这么取三张示范页的数)
  (async () => { try {
    const r = await buildSummary(dir, { fonts: flag('fonts') || 'cdn', taste: parseTaste(flag('taste')), live: a.includes('--live') });
    const out = oi >= 0 ? resolve(a[oi + 1]) : join(resolve(dir), (r.page.file || 'summary') + '.html');
    writeFileSync(out, r.html);
    const T = r.tally;
    console.log(`${out}  ${(r.html.length / 1024).toFixed(0)} KB · ${r.figures.length} 张图 · ${r.refs} 处出处 · 要你定 ${T.pending} 件(决策题共 ${T.decide} 件,已定 ${T.decided} 件)· 待办 ${T.todosOpen} 条没做完(${T.unassigned} 条没人领或没日期)`);
    for (const w of r.warnings || []) console.error(`  注意:${w}`);
  } catch (e) { console.error('build_summary: ' + (e.message || e)); process.exit(1); } })();
}
