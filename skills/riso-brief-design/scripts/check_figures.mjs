#!/usr/bin/env node
// riso-brief-design · check_figures.mjs — 查成品页里的图:该画的点都画了,印出来的数和数据对得上。
//
//   node check_figures.mjs                  查本 skill 的全部成品(示范页、展示页、图例页、骨架页、40 张单独的 SVG)
//   node check_figures.mjs <页面.html|图.svg> …   只查给的文件
//   node check_figures.mjs --self-test      反向验证:把好页面故意改坏 7 种(四项各至少一种),每种都必须报出来;好页面必须过
//
// 为什么要有:图是代码按数据画的,画法里的一个 if 写错,点就少画一个、数就印成别的,页面照样好看,
// 截图和对比度检查都看不出来。这里不看样子,只对账,四项:
//
//   F1 点数    每张图 <svg data-pts="N"> 说自己该有 N 个数据点(画法按数据算出来的),
//              图里带 data-pt="1" 的形状必须正好 N 个。少了 = 有数据没画出来;多了 = 把图例、装饰算成了数据
//              (2026-12-20 第一次跑就抓到 voices 图把图例里的 4 个圆点算成了数据点)。
//   F2 印出的数 <text data-v="v"> 是画法用 c.num() 印的数,字面里必须有一个数等于 v(按印出来的小数位四舍五入;
//              印绝对值的也算)。对不上 = 印的字和画图用的数不是同一个。
//   F3 宽窄成对 页面里每张图都要有宽(rb-fig-w)、窄(rb-fig-n)两张,点数相同。手机上是另画的一张,不是缩小,
//              少了窄的那张,手机上就只剩把宽图硬缩下去。
//   F4 不写色值 图里的颜色只走 class(riso-brief.css 第 2 段),不许出现 fill="#…"、stroke="rgb(…)"、style="…color…"。
//              写死的色值不跟深色主题走,也绕过了「颜色就是含义」那张表。
//
// 只读文件,不开浏览器,一页几十毫秒。退出码:0 全过 · 1 有不过 · 2 用法错。
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = resolve(HERE, '..'), ROOT = resolve(SKILL, '../..');

// ── 拆出图:页面里每个 <svg class="rb-svg …" data-pts=…>…</svg>(正文的小标记没有 data-pts,不算图)──
const SVG_RE = /<svg class="rb-svg([^"]*)"([^>]*?)data-pts="(\d+)"([^>]*)>([\s\S]*?)<\/svg>/g;
const unent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
export function figuresIn(html) {
  const out = [];
  for (const m of html.matchAll(SVG_RE)) {
    const attrs = m[2] + m[4], label = (attrs.match(/aria-label="([^"]*)"/) || [])[1] || '';
    out.push({ cls: m[1].trim(), pts: +m[3], body: m[5], label: unent(label).slice(0, 36), at: m.index });
  }
  return out;
}

// 字面里的数:去掉千分位逗号,「−」当负号
const numsIn = s => (unent(s.replace(/<[^>]+>/g, '')).replace(/,(?=\d{3})/g, '').replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g) || []).map(x => ({ v: +x, d: (x.split('.')[1] || '').length }));
const near = (printed, v) => Math.abs(printed.v - v) <= 0.5 * 10 ** -printed.d + 1e-9;

export function checkHtml(html, name = '') {
  const fails = [], figs = figuresIn(html);
  let nPts = 0, nV = 0;
  for (const f of figs) {
    const tag = `${name} 「${f.label}」${f.cls.includes('rb-fig-n') ? '(窄)' : ''}`;
    // F1
    const drawn = (f.body.match(/\sdata-pt="1"/g) || []).length;
    nPts += f.pts;
    if (drawn !== f.pts) fails.push(['F1', `${tag}:说有 ${f.pts} 个数据点,画出来 ${drawn} 个`]);
    // F2
    for (const m of f.body.matchAll(/<text[^>]*\sdata-v="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g)) {
      nV++;
      const v = +m[1], got = numsIn(m[2]);
      if (Number.isNaN(v)) { fails.push(['F2', `${tag}:data-v="${m[1]}" 不是数`]); continue; }
      if (!got.some(p => near(p, v) || near(p, Math.abs(v)))) fails.push(['F2', `${tag}:数据是 ${v},印出来的是「${unent(m[2].replace(/<[^>]+>/g, ''))}」`]);
    }
    // F4
    const hard = f.body.match(/\s(?:fill|stroke|stop-color|color)="\s*(?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()[^"]*"|\sstyle="[^"]*(?:fill|stroke|color)\s*:[^"]*"/);
    if (hard) fails.push(['F4', `${tag}:写死了颜色 ${hard[0].trim().slice(0, 40)}`]);
  }
  // F3:页面里的图(.rb-fig-w / .rb-fig-n)按出现顺序成对
  const paired = figs.filter(f => /rb-fig-[wn]\b/.test(f.cls));
  const wides = paired.filter(f => /rb-fig-w\b/.test(f.cls)), narrows = paired.filter(f => /rb-fig-n\b/.test(f.cls));
  for (const w of wides) {
    const n = narrows.find(x => x.at > w.at && !x.used);
    const nextWide = wides.find(x => x.at > w.at);
    if (!n || (nextWide && n.at > nextWide.at)) { fails.push(['F3', `${name} 「${w.label}」:只有宽图,没有手机上的窄图`]); continue; }
    n.used = true;
    if (n.pts !== w.pts) fails.push(['F3', `${name} 「${w.label}」:宽图 ${w.pts} 个点,窄图 ${n.pts} 个`]);
  }
  for (const n of narrows) if (!n.used) fails.push(['F3', `${name} 「${n.label}」:只有窄图,没有宽图`]);
  return { fails, figs: figs.length, pts: nPts, values: nV };
}

export function defaultTargets() {
  const list = [];
  const add = (dir, re) => { if (existsSync(dir)) for (const f of readdirSync(dir).filter(f => re.test(f)).sort()) list.push(join(dir, f)); };
  add(join(ROOT, 'demos/riso-brief-design'), /\.html$/);
  add(join(SKILL, 'references/canonical'), /\.html$/);
  add(join(SKILL, 'examples/skeleton'), /\.html$/);
  add(join(SKILL, 'examples/custom-figure'), /\.html$/);
  add(join(SKILL, 'templates/figures'), /\.svg$/);
  return list;
}

function run(files) {
  let all = [], nFig = 0, nPts = 0, nV = 0;
  for (const f of files) {
    const r = checkHtml(readFileSync(f, 'utf8'), relative(process.cwd(), f));
    all = all.concat(r.fails); nFig += r.figs; nPts += r.pts; nV += r.values;
  }
  return { fails: all, nFig, nPts, nV };
}

// ── 反向验证:7 种改坏的办法(F1–F4 各至少一种),各自对应的那一项必须报;没改的必须全过 ──
function selfTest() {
  const page = join(ROOT, 'demos/riso-brief-design/supplier-compare.html');
  if (!existsSync(page)) { console.error('自测要用 demos/riso-brief-design/supplier-compare.html,先跑 build.mjs'); process.exit(2); }
  const good = readFileSync(page, 'utf8');
  const cases = [
    ['原样', null, s => s],
    ['删掉一个数据点', 'F1', s => s.replace(/(<rect[^>]*?)\sdata-pt="1"/, '$1')],
    ['把图例当成数据点', 'F1', s => s.replace(/(<svg class="rb-svg rb-fig-w"[^>]*>)/, '$1<circle cx="1" cy="1" r="1" class="fk" data-pt="1"/>')],
    ['印错一个数(2,240 → 2,204)', 'F2', s => s.replace(/(data-v="2240"[^>]*>)2,240/, '$12,204')],
    ['小数印偏了(8.8% → 9.8%)', 'F2', s => s.replace(/(data-v="8\.8"><tspan[^>]*>)8\.8%/, '$19.8%')],
    ['删掉一张窄图', 'F3', s => s.replace(/<svg class="rb-svg rb-fig-n"[\s\S]*?<\/svg>/, '')],
    ['图里写死颜色', 'F4', s => s.replace(/(<rect[^>]*?) class="fc"/, '$1 fill="#ff5436" class="fc"')],
    ['图里用 style 写颜色', 'F4', s => s.replace(/(<text[^>]*?) class="tc/, '$1 style="fill:#c92a14" class="tc')],
  ];
  let bad = 0;
  for (const [what, want, mut] of cases) {
    const s = mut(good);
    if (want && s === good) { console.log(`  ✗ ${what}:改坏的那一步没改到任何东西(样本变了?)`); bad++; continue; }
    const r = checkHtml(s, 'self-test');
    const ids = [...new Set(r.fails.map(f => f[0]))];
    const ok = want ? ids.includes(want) : r.fails.length === 0;
    if (!ok) bad++;
    console.log(`  ${ok ? '✓' : '✗'} ${what}:${want ? `要报 ${want},报了 ${ids.join(' ') || '没有'}` : `要全过,${r.fails.length ? '报了 ' + r.fails.map(f => f[1]).slice(0, 2).join(';') : '全过'}`}`);
  }
  console.log(bad ? `check_figures 自测:${bad} 项不对` : `check_figures 自测:${cases.length} 项都对(${cases.length - 1} 种改坏都报出来了,原样全过)`);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) selfTest();
  const bad = args.filter(a => a.startsWith('--'));
  if (bad.length) { console.error('用法:node check_figures.mjs [页面.html|图.svg …] [--self-test]'); process.exit(2); }
  const files = args.length ? args.map(a => resolve(a)) : defaultTargets();
  const missing = files.filter(f => !existsSync(f));
  if (missing.length) { console.error('找不到:' + missing.join(' ')); process.exit(2); }
  const r = run(files);
  for (const [id, msg] of r.fails) console.log(`  ✗ ${id} ${msg}`);
  console.log(`check_figures:${files.length} 个文件 · ${r.nFig} 张图 · ${r.nPts} 个数据点 · ${r.nV} 个印出来的数 · ${r.fails.length ? r.fails.length + ' 处不对' : '全对'}`);
  if (!r.nFig) { console.log('  ✗ 一张图都没找到:文件不对,或者图的写法变了(这道检查按 <svg class="rb-svg" data-pts> 找图)'); process.exit(1); }
  process.exit(r.fails.length ? 1 : 0);
}
