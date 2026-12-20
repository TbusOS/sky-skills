#!/usr/bin/env node
// overprint-design · build.mjs — 画出全部图例,生成展示页和示范页。
//
//   node skills/overprint-design/scripts/build.mjs            写 templates/figures/、references/canonical/、demos/overprint-design/
//   node skills/overprint-design/scripts/build.mjs --check    什么都不写;盘上有一处和重新生成的不一样就退出 1
//   node skills/overprint-design/scripts/build.mjs --only=money-stack   只画一张(调图时用),打印它写到哪
//
// 为什么全部是生成的:图是代码(templates/src/*.mjs 里的数据 + assets/plate.js 的画法),
// 说明里的数是图自己算出来的。展示页写「35 张图例」也是这里数的,不是手写的。
// --check 抓两种事:有人手改了生成物;改了源码没重新生成。
//
// 输入   templates/src/*.mjs            图例(export default [ { id, cat, title, spec, desc(facts) } ]);_ 开头的是共用数据
//        templates/pages/<名字>/        示范页的内容:page.mjs + figures.mjs
//        site/overprint-design/*.tpl    展示页模板,{{…}} 占位
// 输出   templates/figures/<id>.svg     单独的 SVG,跟随系统深浅色
//        templates/figures/index.json   id、分类、尺寸、标题、说明、算出来的数
//        references/canonical/<名字>.html   示范页(审查工具拿它当标准)
//        demos/overprint-design/*.html  展示页、图例库、示范页
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Plate, renderPage, drawFigures, zhHtml, esc } from './render.mjs';
import { loadPageDir } from './build_summary.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = resolve(HERE, '..');
const ROOT = resolve(SKILL, '../..');
const NAME = 'overprint-design';
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const ONLY = (args.find(a => a.startsWith('--only=')) || '').slice(7);

const CSS = readFileSync(join(SKILL, 'assets/overprint.css'), 'utf8');
const JS = readFileSync(join(SKILL, 'assets/page.js'), 'utf8');
// 单独的 SVG 只带第 1、2 段(色值和图里的 class),压成一行
function figCss() {
  const a = CSS.indexOf('/* ── 1 tokens'), b = CSS.indexOf('/* ── 3 page pieces');
  if (a < 0 || b < 0) throw new Error('overprint.css: 找不到分段标记「── 1 tokens」「── 3 page pieces」');
  return CSS.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\s*([{};:,>])\s*/g, '$1')
    .replace(/var\(--op-(sans|mono|serif)\)/g, (m, k) => ({ sans: '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif', mono: '"IBM Plex Mono",ui-monospace,Menlo,monospace', serif: '"Noto Serif SC",serif' })[k]);
}

async function loadFigures() {
  const dir = join(SKILL, 'templates/src');
  const figs = [], seen = new Set();
  for (const f of readdirSync(dir).filter(f => f.endsWith('.mjs') && !f.startsWith('_')).sort()) {
    const mod = await import(pathToFileURL(join(dir, f)).href);
    for (const fig of mod.default) {
      if (seen.has(fig.id)) throw new Error(`图例 id 重复:${fig.id}(${f})`);
      seen.add(fig.id);
      figs.push({ ...fig, src: `templates/src/${f}` });
    }
  }
  return figs;
}

function draw(f) {
  const fig = Plate.chart(f.spec), desc = f.desc(fig.facts);
  return { f, fig, desc, label: `${f.title.zh} — ${desc.zh}` };
}
const inline = r => zhHtml(Plate.svg(r.fig, { id: 'f-' + r.f.id, label: r.label }));
const standalone = (r, base) => zhHtml(Plate.svg(r.fig, { id: 'f-' + r.f.id, label: r.label, title: `${r.f.title.zh} · ${r.f.title.en}`, standaloneCss: base })) + '\n';
const bi = (zhText, en) => `<span class="lang-zh">${zhHtml(esc(zhText))}</span><span class="lang-en">${esc(en)}</span>`;

function gallery(results, cats) {
  let n = 0;
  return cats.map(c => {
    const list = results.filter(r => r.f.cat === c.id);
    if (!list.length) return '';
    return `<section class="gal-sec" id="${c.id}"><div class="op-wrap"><div class="gal-head"><h2>${bi(c.zh, c.en)}</h2><p>${bi(c.dzh, c.den)}</p></div>` +
      list.map(r => {
        n++;
        return `<figure class="op-figure gal-card" id="fig-${r.f.id}"><div class="gal-t"><span class="gal-n">${String(n).padStart(2, '0')}</span><b>${bi(r.f.title.zh, r.f.title.en)}</b><code>${r.f.spec.type}</code></div>` +
          `<div class="op-pan">${inline(r)}</div>` +
          `<figcaption><span class="rd">${bi('读图', 'Read')}</span>${bi(r.desc.zh, r.desc.en)}` +
          `<span class="gal-act"><button type="button" class="gal-btn" data-replay="${r.f.id}">${bi('再印一遍', 'Print again')}</button>` +
          `<a class="gal-btn" href="../../skills/${NAME}/templates/figures/${r.f.id}.svg" download>SVG</a>` +
          `<a class="gal-btn" href="https://github.com/TbusOS/sky-skills/blob/main/skills/${NAME}/${r.f.src}">${bi('数据和源码', 'Data and source')}</a></span></figcaption></figure>`;
      }).join('') + `</div></section>`;
  }).join('\n');
}

function marksTable() {
  return Plate.GROUPS.map(([g, zhName, en]) => `<div class="mk-row"><b>${bi(zhName, en)}</b><div>` +
    Object.keys(Plate.GLYPH).filter(k => Plate.GLYPH[k].g === g).map(k => `<span class="mk-cell">${Plate.mark(k, { bare: true, size: 22 })}<span>${bi(Plate.GLYPH[k].zh, Plate.GLYPH[k].en)}</span></span>`).join('') + `</div></div>`).join('');
}

function renderTpl(tplPath, results, cats) {
  let s = readFileSync(tplPath, 'utf8');
  const byId = new Map(results.map(r => [r.f.id, r]));
  const need = id => { const r = byId.get(id); if (!r) throw new Error(`${relative(ROOT, tplPath)}: 没有图例 ${id}`); return r; };
  s = s.replace(/\{\{fig:([a-z0-9-]+)\}\}/g, (_, id) => `<div class="op-pan">${inline(need(id))}</div>`);
  s = s.replace(/\{\{desc:([a-z0-9-]+)\}\}/g, (_, id) => bi(need(id).desc.zh, need(id).desc.en));
  s = s.replace(/\{\{title:([a-z0-9-]+)\}\}/g, (_, id) => bi(need(id).f.title.zh, need(id).f.title.en));
  s = s.replace(/\{\{count:([a-z-]+)\}\}/g, (_, c) => {
    if (c === 'all') return String(results.length);
    if (c === 'types') return String(Plate.types.length);
    if (c === 'marks') return String(Object.keys(Plate.GLYPH).length);
    if (c === 'cats') return String(cats.filter(k => results.some(r => r.f.cat === k.id)).length);
    const n = results.filter(r => r.f.cat === c).length;
    if (!n) throw new Error(`分类 ${c} 里没有图`);
    return String(n);
  });
  s = s.replace('{{gallery}}', () => gallery(results, cats));
  s = s.replace('{{gallery-nav}}', () => cats.filter(c => results.some(r => r.f.cat === c.id)).map(c => `<a href="#${c.id}">${bi(c.nav.zh, c.nav.en)}</a>`).join(''));
  s = s.replace('{{marks}}', marksTable);
  s = s.replace(/\{\{mark:([a-z]+)\}\}/g, (_, k) => Plate.mark(k));
  if (/\{\{[^}]+\}\}/.test(s)) throw new Error(`${relative(ROOT, tplPath)}: 没换掉的占位 ${s.match(/\{\{[^}]+\}\}/)[0]}`);
  return zhHtml(s);
}

const outputs = new Map();
const emit = (p, c) => outputs.set(p, c);

async function main() {
  const figs = await loadFigures(), base = figCss();
  const pick = ONLY ? figs.filter(f => f.id === ONLY) : figs;
  if (ONLY && !pick.length) { console.error(`没有图例 ${ONLY}`); process.exit(2); }
  const results = pick.map(draw);
  for (const r of results) emit(join(SKILL, 'templates/figures', r.f.id + '.svg'), standalone(r, base));
  if (!ONLY) {
    const cats = JSON.parse(readFileSync(join(SKILL, 'templates/categories.json'), 'utf8'));
    const unknown = results.filter(r => !cats.some(c => c.id === r.f.cat));
    if (unknown.length) throw new Error('这些图的分类不在 categories.json 里:' + unknown.map(r => r.f.id + ':' + r.f.cat).join(', '));
    emit(join(SKILL, 'templates/figures/index.json'), JSON.stringify(results.map(r => ({ id: r.f.id, cat: r.f.cat, type: r.f.spec.type, w: r.fig.w, h: r.fig.h, title: r.f.title, desc: r.desc, facts: r.fig.facts, src: r.f.src })), null, 1) + '\n');
    const tdir = join(ROOT, 'site', NAME);
    for (const t of readdirSync(tdir).filter(f => f.endsWith('.html.tpl')).sort())
      emit(join(ROOT, 'demos', NAME, t.replace(/\.tpl$/, '')), renderTpl(join(tdir, t), results, cats));
    // 示范页:同一份内容出两份,只差字体文件的相对路径
    const pdir = join(SKILL, 'templates/pages');
    for (const name of (existsSync(pdir) ? readdirSync(pdir) : []).filter(d => existsSync(join(pdir, d, 'page.mjs')) || existsSync(join(pdir, d, 'page.json'))).sort()) {
      const { page, figures, bodyHtml } = await loadPageDir(join(pdir, name));
      const drawn = drawFigures(figures);
      const make = fontHref => renderPage(page, drawn, { css: CSS, js: JS, bodyHtml, fontLink: `<link rel="stylesheet" href="${fontHref}">` });
      emit(join(SKILL, 'references/canonical', name + '.html'), make('../../assets/fonts.css'));
      emit(join(ROOT, 'demos', NAME, name + '.html'), make(`../../skills/${NAME}/assets/fonts.css`));
    }
  }
  if (!ONLY) {
    // 配方:每种图型拿图例库里的第一张当例子。例子就是真数据,所以照着改一定画得出来
    const seen = new Set();
    let md = '# 图型配方\n\n这份文件是 `scripts/build.mjs` 从图例库生成的,不要手改。每种图型给一份能直接改的例子:把数换成你的,\n放进 `figures.json`(加上 `id` 和 `title`)。画法和比较见 `chart-choices.md`,效果见图例库 `demos/overprint-design/diagrams.html`。\n\n'
      + `一共 ${Plate.types.length} 种图型:` + Plate.types.map(t => '`' + t + '`').join(' ') + '\n';
    for (const r of results) {
      const t = r.f.spec.type; if (seen.has(t)) continue; seen.add(t);
      md += `\n## ${t}\n\n${r.f.title.zh}。图例 \`${r.f.id}\`(\`${r.f.src}\`)。\n\n算出来给图注用的数(facts):${Object.keys(r.fig.facts).map(k => '`' + k + '`').join(' ') || '无'}\n\n\`\`\`json\n${JSON.stringify(r.f.spec, null, 1)}\n\`\`\`\n`;
    }
    const miss = Plate.types.filter(t => !seen.has(t));
    if (miss.length) md += `\n## 图例库里还没有例子的图型\n\n${miss.map(t => '`' + t + '`').join(' ')}:字段看 \`assets/plate.js\` 里同名函数上面的注释。\n`;
    emit(join(SKILL, 'references/recipes.md'), md);
    // 最小范例要一直画得出来
    const sk = await loadPageDir(join(SKILL, 'examples/skeleton'));
    renderPage(sk.page, drawFigures(sk.figures), { css: CSS, js: JS, fontLink: '' });
  }
  let diff = 0;
  for (const [p, c] of outputs) {
    const cur = existsSync(p) ? readFileSync(p, 'utf8') : null;
    if (CHECK) { if (cur !== c) { diff++; console.log('不一样: ' + relative(ROOT, p)); } continue; }
    if (cur !== c) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, c); }
  }
  if (CHECK) {
    const want = new Set(results.map(r => r.f.id + '.svg'));
    if (!ONLY && existsSync(join(SKILL, 'templates/figures')))
      for (const f of readdirSync(join(SKILL, 'templates/figures')).filter(f => f.endsWith('.svg')))
        if (!want.has(f)) { diff++; console.log('没有源码的图: templates/figures/' + f); }
    console.log(diff ? `${diff} 个文件过期了,跑:node skills/${NAME}/scripts/build.mjs` : `都是最新的:${results.length} 张图例,${outputs.size} 个文件`);
    process.exit(diff ? 1 : 0);
  }
  console.log(`${results.length} 张图例(${new Set(results.map(r => r.f.spec.type)).size} 种图型)· ${outputs.size} 个文件已写好或没有变化`);
  if (ONLY) console.log(join(SKILL, 'templates/figures', ONLY + '.svg'));
}

main().catch(e => { console.error(e.stack || e); process.exit(2); });
