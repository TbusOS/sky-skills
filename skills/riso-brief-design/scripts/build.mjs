#!/usr/bin/env node
// riso-brief-design · build.mjs — 由源重新生成仓库里的全部产物。
//
//   node skills/riso-brief-design/scripts/build.mjs            全部重出
//   node skills/riso-brief-design/scripts/build.mjs --check    什么都不写;盘上有一处和重新生成的不一样就退出 1
//   node skills/riso-brief-design/scripts/build.mjs --only=figures|recipes|pages|site|skeleton
//
// 为什么全部是生成的:图是代码(templates/src/*.mjs 里的数据 + assets/figs-*.js 的画法),
// 图标题里的数是图自己算出来的;展示页写「40 张图例」也是这里数的。
// --check 抓两种事:有人手改了生成物;改了源没重新生成。
//
// 输入   templates/src/*.mjs              图例:[{ id, cat, use, title, caption, spec }]
//        templates/pages/<名字>/          三张示范页:data.json + figures.json + page.json + selfdiff.txt
//        examples/skeleton/               最小的一页(照着它起一页新的)
//        site/riso-brief-design/<名字>/   展示页和图例页的内容(page.mjs + figures.mjs)
// 输出   templates/figures/<id>.svg       单独能打开的 SVG,跟随系统深浅色
//        templates/figures/index.json     id、分类、图型、用在哪、标题、说明、尺寸、算出来的数
//        references/recipes.md            每种图型:要哪些字段、能取哪些数、哪张图例在用
//        references/canonical/<名字>.html 范例页(审查工具拿它当标准;带自检注释块)
//        demos/riso-brief-design/*.html   展示页、图例页、三张示范页
//        examples/skeleton/summary.html   骨架页的成品(单文件)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Riso, drawFigures, zh } from './render.mjs';
import { buildSummary, figCss } from './build_summary.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = resolve(HERE, '..');
const ROOT = resolve(SKILL, '../..');
const NAME = 'riso-brief-design';
const DEMOS = join(ROOT, 'demos', NAME), SITE = join(ROOT, 'site', NAME);
export const PAGES = ['supplier-compare', 'meeting-minutes', 'stage-report', 'weekly-report', 'daily-report'];

// ── 图例 ──
export async function loadTemplates() {
  const dir = join(SKILL, 'templates/src'), all = [];
  for (const f of readdirSync(dir).filter(f => f.endsWith('.mjs') && !f.startsWith('_')).sort()) all.push(...(await import(pathToFileURL(join(dir, f)).href)).default);
  const seen = new Set();
  for (const f of all) { if (seen.has(f.id)) throw new Error(`图例 id 重复:${f.id}`); seen.add(f.id); }
  return all;
}
const strip = s => String(s).replace(/<[^>]+>/g, '');

function figures(all) {
  const out = new Map(), css = figCss(), drawn = drawFigures(all, {}, {});
  const index = drawn.map((d, i) => {
    const t = all[i];
    out.set(join(SKILL, 'templates/figures', d.id + '.svg'),
      Riso.svg(d.fig.wide, { xmlns: true, css, title: strip(d.title), label: strip(`${d.title}。${d.caption}`) }) + '\n');
    return { id: d.id, cat: t.cat, type: d.type, use: zh(t.use), title: strip(d.title), caption: strip(d.caption), file: d.id + '.svg',
      w: d.fig.wide.w, h: d.fig.wide.h, narrowH: d.fig.narrow.h, points: d.fig.pts, facts: d.facts };
  });
  out.set(join(SKILL, 'templates/figures/index.json'), JSON.stringify(index, null, 1) + '\n');
  return out;
}

// ── recipes.md:每种图型要哪些字段、能取哪些数 ──
const shape = (v, depth = 0) => {
  if (Array.isArray(v)) return v.length ? '[' + shape(v[0], depth + 1) + ', …]' : '[]';
  if (v && typeof v === 'object') return depth > 2 ? '{…}' : '{ ' + Object.keys(v).map(k => k + ': ' + shape(v[k], depth + 1)).join(', ') + ' }';
  return v === null ? 'null' : typeof v === 'string' ? '"…"' : typeof v;
};
const factShape = v => Array.isArray(v) ? (v.length && typeof v[0] === 'object' && v[0] ? '[{ ' + Object.keys(v[0]).join(', ') + ' }]' : '[…]') : v && typeof v === 'object' ? '{ ' + Object.keys(v).join(', ') + ' }' : typeof v;
function recipes(all) {
  const cats = JSON.parse(readFileSync(join(SKILL, 'templates/categories.json'), 'utf8'));
  const drawn = drawFigures(all, {}, {});
  let md = `# 图型手册\n\n> 这个文件是 \`scripts/build.mjs\` 从图例库(\`templates/src/*.mjs\`)生成的,别手改。\n> 共 ${Riso.types.length} 种图型、${all.length} 张图例。字段是从图例里读出来的:图例用到的字段这里才有。\n\n`;
  md += '怎么读这一页:**字段**是写在 `figures.json` 里那张图的 `spec` 里的东西;**能取的数**是画完以后图自己算出来的,\n正文里写 `{=fig.<图的 id>.<名字>}` 取(id 里的 `-` 换成 `_`),图自己的标题和说明里写 `{=f.<名字>}`。\n\n';
  for (const c of cats) {
    const types = Riso.types.filter(t => Riso.TYPES[t].cat === c.id);
    if (!types.length) continue;
    md += `## ${c.zh}:${zh(c.say)}\n\n`;
    for (const t of types) {
      const egs = all.map((f, i) => ({ f, d: drawn[i] })).filter(x => x.d.type === t);
      md += `### \`${t}\` ${Riso.TYPES[t].zh}\n\n`;
      if (!egs.length) { md += '(图例库里还没有用到这种图型的例子。)\n\n'; continue; }
      md += egs.map(x => `- \`${x.f.id}\`:${zh(x.f.use)}。标题:「${strip(x.d.title)}」`).join('\n') + '\n\n';
      const fields = {}; for (const x of egs) for (const [k, v] of Object.entries(x.f.spec)) if (k !== 'type' && !(k in fields)) fields[k] = shape(v, 1);
      md += '字段:\n\n' + Object.entries(fields).map(([k, v]) => `- \`${k}\`: \`${v}\``).join('\n') + '\n\n';
      const facts = {}; for (const x of egs) for (const [k, v] of Object.entries(x.d.facts)) if (!(k in facts)) facts[k] = factShape(v);
      md += '能取的数:\n\n' + Object.entries(facts).map(([k, v]) => `- \`${k}\`: ${v}`).join('\n') + '\n\n';
    }
  }
  return new Map([[join(SKILL, 'references/recipes.md'), md]]);
}

// ── 页面 ──
const selfDiff = dir => { const p = join(dir, 'selfdiff.txt'); return existsSync(p) ? `<!-- design-review:self-diff v1\n${readFileSync(p, 'utf8').trim()}\n/design-review:self-diff -->\n` : ''; };
async function pages() {
  const out = new Map();
  for (const name of PAGES) {
    const dir = join(SKILL, 'templates/pages', name), sd = selfDiff(dir);
    if (!sd) throw new Error(`${dir} 缺 selfdiff.txt(范例页要带自检注释块)`);
    const canon = await buildSummary(dir, { fonts: '../../assets/fonts.css', assets: '../../assets', selfDiff: sd });
    out.set(join(SKILL, 'references/canonical', name + '.html'), canon.html);
    const demo = await buildSummary(dir, { fonts: `../../skills/${NAME}/assets/fonts.css`, assets: `../../skills/${NAME}/assets`, selfDiff: sd });
    out.set(join(DEMOS, name + '.html'), demo.html);
  }
  return out;
}
async function site() {
  const out = new Map(), A = `../../skills/${NAME}/assets`, T = '../../skills/design-taste/assets';
  const index = await buildSummary(join(SITE, 'index'), { fonts: `${A}/fonts.css`, assets: A, live: true,
    scripts: [`${T}/shared.js`, `${T}/taste-core.js`, `${T}/provenance.js`, `${A}/taste-profile.js`, `${A}/taste-lab.js`] });
  out.set(join(DEMOS, 'index.html'), index.html);
  const diagrams = await buildSummary(join(SITE, 'diagrams'), { fonts: `${A}/fonts.css`, assets: A });
  out.set(join(DEMOS, 'diagrams.html'), diagrams.html);
  return out;
}
async function skeleton() {
  // 仓库里的成品链本仓的字体(check_fonts.py 不许仓库页面联网取字);拷出仓库自己出一页时,build_summary.mjs 默认用网络字体
  const r = await buildSummary(join(SKILL, 'examples/skeleton'), { fonts: '../../assets/fonts.css' });
  return new Map([[join(SKILL, 'examples/skeleton/summary.html'), r.html]]);
}

export async function produce(only) {
  const all = await loadTemplates(), out = new Map();
  const steps = { figures: () => figures(all), recipes: () => recipes(all), pages, site, skeleton };
  for (const [k, fn] of Object.entries(steps)) if (!only || only === k) for (const [p, c] of await fn()) out.set(p, c);
  return { out, templates: all };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) (async () => {
  const args = process.argv.slice(2), CHECK = args.includes('--check');
  const only = (args.find(a => a.startsWith('--only=')) || '').slice(7) || null;
  try {
    const { out, templates } = await produce(only);
    let changed = 0;
    for (const [p, c] of out) {
      const old = existsSync(p) ? readFileSync(p, 'utf8') : null;
      if (old === c) continue;
      changed++;
      if (CHECK) console.log(`  ✗ ${old === null ? '没有这个文件' : '和重新生成的不一样'}:${relative(ROOT, p)}`);
      else { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, c); }
    }
    // 盘上多出来的图例 SVG(图例删了、改了名)也算不一致
    const figDir = join(SKILL, 'templates/figures');
    if ((!only || only === 'figures') && existsSync(figDir)) for (const f of readdirSync(figDir).filter(f => f.endsWith('.svg'))) {
      if (!out.has(join(figDir, f))) { changed++; console.log(`  ✗ 图例库里已经没有它了:${relative(ROOT, join(figDir, f))}${CHECK ? '' : '(请手动删掉)'}`); }
    }
    const n = [...out.keys()].length;
    if (CHECK) { console.log(changed ? `build --check:${changed} 处不一致(共 ${n} 个产物)。跑一次 node skills/${NAME}/scripts/build.mjs 再提交。` : `build --check:${n} 个产物都和源一致(${templates.length} 张图例)`); process.exit(changed ? 1 : 0); }
    console.log(`build:${n} 个产物,其中 ${changed} 个有变化 · ${templates.length} 张图例 · ${Riso.types.length} 种图型`);
  } catch (e) { console.error('build: ' + (e.stack || e.message || e)); process.exit(1); }
})();
