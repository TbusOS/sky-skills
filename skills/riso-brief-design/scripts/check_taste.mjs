#!/usr/bin/env node
// riso-brief-design · check_taste.mjs — 口味参数表里的每个量,改了值页面必须真的变;删了实现,这里必须报。
//
//   node check_taste.mjs                  正向:每个量改到最小、最大,页面上量得出变化,方向对;两头的对比度还过 AA
//   node check_taste.mjs --mutation-test  反向:逐个把实现删掉(样式里不用那个变量、图法库不收那个参数……),
//                                          对应的那个量必须报「没变」;一个都没报 = 这道检查是摆设
//   node check_taste.mjs --self-test      两样都跑
//   --only=air,inkLoad                    只查这几个量
//
// 为什么要有:口味学习(design-taste)只负责算出「这个人要 air = 1.2」,值交给页面以后有没有人用,
// 引擎看不见。参数表里写了一个量、样式里早就不读它了 —— 学得再准也是白学,而且不报错。
// 所以每个量都按它真正走的那条路试一遍:
//
//   taste-profile.js 的 apply() → page 那一份 → RisoPage.applyTaste()(展示页上现场改)
//                                         └→ build_summary.mjs --taste(出页时定,<body data-taste> + 图按参数重画)
//
// 每个量量的是页面上真的会被它改掉的一处(PROBES),量的是浏览器算出来的值,不是读 CSS 变量本身。
// 读变量本身的话,样式里不再用这个变量,变量照样在,检查照样过 —— 那正是要抓的坏法。
//
// 两头的对比度:淡色底调到最浓、最淡,深浅两套主题,axe 的 color-contrast 和图里的字(design-review 的
// _svg_contrast.mjs)都要 0 处不到 AA。口味可以调,看得清是下限(design-taste SKILL.md §2「下限最后套」)。
//
// 退出码:0 全过 · 1 有不过 · 2 用法错或缺 playwright
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './_pw.mjs';
import { buildSummary } from './build_summary.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = resolve(HERE, '..'), ROOT = resolve(SKILL, '../..');
const require = createRequire(import.meta.url);
const PROFILE_PATH = join(SKILL, 'assets/taste-profile.js');
const profile = require(PROFILE_PATH);
const A = '/skills/riso-brief-design/assets/';

// ── 每个量量哪里。都在 1100 宽量(没有页边注,正文一栏不被页边挤窄);noteMode 要看页边,在 1440 量 ──
const PROBES = {
  air:         { what: '一节的上边距 px',          js: () => parseFloat(getComputedStyle(document.querySelector('.rb-sec')).paddingTop) },
  answerScale: { what: '首屏答案句字号 px',        js: () => parseFloat(getComputedStyle(document.querySelector('.rb-answer')).fontSize) },
  measure:     { what: '最宽一段正文的宽 px',      js: () => Math.max(...[...document.querySelectorAll('.rb-body > p')].map(p => p.getBoundingClientRect().width)) },
  bodySize:    { what: '正文字号 px',              js: () => parseFloat(getComputedStyle(document.body).fontSize) },
  labelSize:   { what: '图里字号的平均 px',        js: () => { const t = [...document.querySelectorAll('svg.rb-fig-w text')].map(e => parseFloat(e.getAttribute('font-size'))).filter(Boolean); return t.reduce((a, b) => a + b, 0) / t.length; } },
  barWeight:   { what: '图里数据形状的平均高 px',  js: () => { const r = [...document.querySelectorAll('svg.rb-fig-w rect[data-pt]')].map(e => +e.getAttribute('height')); return r.reduce((a, b) => a + b, 0) / r.length; } },
  inkLoad:     { what: '淡色底离纸色多远(RGB 距离)', js: () => {
    const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return /color\(srgb/.test(s) ? m.slice(0, 3).map(x => x * 255) : m.slice(0, 3); };
    const el = ['.rb-callout', '.rb-sn', '.rb-todos li.is-warn', '.rb-chip[data-c="b"]'].map(s => document.querySelector(s)).find(Boolean);
    const card = rgb(getComputedStyle(document.querySelector('.rb-figure') || document.body).backgroundColor), bg = rgb(getComputedStyle(el).backgroundColor);
    return Math.hypot(bg[0] - card[0], bg[1] - card[1], bg[2] - card[2]); } },
  pace:        { what: '顶栏过渡时长 s',           js: () => parseFloat(getComputedStyle(document.querySelector('.rb-top')).transitionDuration) },
};
const CAT_PROBES = {
  theme:    { what: '纸色', values: ['light', 'dark'], js: () => getComputedStyle(document.body).backgroundColor },
  noteMode: { what: '出处的摆法(display / float)', values: ['margin', 'inline', 'off'], wide: true,
              js: () => { const s = getComputedStyle(document.querySelector('.rb-sn')); return s.display + ' / ' + s.float; } },
};

// ── 「删掉实现」的办法:按文件做文字替换,交给本地服务器在送出文件时替换 ──
// 每条都对准那个量在实现里唯一的落点;替换前后一样(写法变了)直接报错,不让它悄悄变成没改
const MUTATIONS = {
  air:         { file: A + 'riso-brief.css', from: /var\(--rb-air\)/g, to: '1', say: '样式里的 var(--rb-air) 全换成 1' },
  answerScale: { file: A + 'riso-brief.css', from: /var\(--rb-answer-scale\)/g, to: '1', say: '样式里的 var(--rb-answer-scale) 全换成 1' },
  measure:     { file: A + 'riso-brief.css', from: /var\(--rb-measure\)/g, to: '34em', say: '样式里的 var(--rb-measure) 全换成 34em' },
  bodySize:    { file: A + 'riso-brief.css', from: /var\(--rb-body\)/g, to: '17px', say: '样式里的 var(--rb-body) 全换成 17px' },
  inkLoad:     { file: A + 'riso-brief.css', from: /var\(--rb-tint-k\)/g, to: '1', say: '样式里的 var(--rb-tint-k) 全换成 1' },
  pace:        { file: A + 'riso-brief.css', from: /var\(--rb-pace(?:,1)?\)/g, to: '1', say: '样式里的 var(--rb-pace) 全换成 1' },
  labelSize:   { file: A + 'riso.js', from: /label: \(opts && opts\.label\) \|\| DEFAULTS\.label/, to: 'label: DEFAULTS.label', say: '图法库 chart() 不收 label 参数' },
  barWeight:   { file: A + 'riso.js', from: /weight: \(opts && opts\.weight\) \|\| DEFAULTS\.weight/, to: 'weight: DEFAULTS.weight', say: '图法库 chart() 不收 weight 参数' },
  theme:       { file: A + 'page.js', from: /if \(t\.theme === 'dark' \|\| t\.theme === 'light'\) root\.setAttribute\('data-theme', t\.theme\);/, to: '', say: 'page.js 的 applyTaste 不管 theme' },
  noteMode:    { file: A + 'page.js', from: /if \(t\.noteMode\) \{[^\n]*\}\n/, to: '\n', say: 'page.js 的 applyTaste 不管 noteMode' },
  // 参数表自己:apply() 交给页面的那一份漏了一个量
  'profile:air': { profile: true, knob: 'air', from: /page: \{ air: k\.air,/, to: 'page: {', say: 'taste-profile.js 的 apply() 交给页面的那份漏了 air' },
};

const MIME = { '.html': 'text/html;charset=utf-8', '.css': 'text/css;charset=utf-8', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
function serve(mut) {
  return new Promise(ok => {
    const srv = createServer(async (req, res) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      try {
        let body = await readFile(join(ROOT, path));
        if (mut && mut.file === path) {
          const s = body.toString('utf8'), t = s.replace(mut.from, mut.to);
          if (t === s) throw new Error(`改坏 ${path} 没改到东西:${mut.from} 在文件里找不到(实现的写法变了,更新 MUTATIONS)`);
          body = Buffer.from(t);
        }
        res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' }); res.end(body);
      } catch (e) { res.writeHead(e.code === 'ENOENT' ? 404 : 500); res.end(String(e.message)); if (e.code !== 'ENOENT') srv.emit('mutation-miss', e); }
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

const defs = () => Object.fromEntries(Object.entries(profile.KNOBS).map(([k, K]) => [k, K.def]));
const catDefs = () => Object.fromEntries(Object.entries(profile.CATS).map(([k, C]) => [k, C.def]));
// 一个量取某个值时,页面拿到的那一份(走参数表的 apply(),和 design-taste 交出去的是同一份)
function pageParams(prof, knob, v) {
  const knobs = defs(), cats = catDefs();
  if (knob in knobs) knobs[knob] = v; else cats[knob] = v;
  return prof.apply({ knobs, cats }).page;
}

async function measure(browser, url, w, probe, params) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: 'light' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  if (params) await p.evaluate(t => window.RisoPage.applyTaste(t), params);
  const v = await p.evaluate(probe);
  await ctx.close();
  if (errs.length) throw new Error('页面报错:' + errs[0]);
  return v;
}

// 正向 / 反向共用:一个量在一种实现下,两头和默认各量一次。返回 { ok, line }
async function oneKnob(browser, base, k, prof) {
  if (k in PROBES) {
    const K = profile.KNOBS[k], P = PROBES[k], url = base + '/demos/riso-brief-design/index.html';
    const [bare, lo, def, hi] = [await measure(browser, url, 1100, P.js, null), await measure(browser, url, 1100, P.js, pageParams(prof, k, K.min)),
      await measure(browser, url, 1100, P.js, pageParams(prof, k, K.def)), await measure(browser, url, 1100, P.js, pageParams(prof, k, K.max))];
    const f = x => Math.round(x * 1000) / 1000;
    const ok = lo < hi && lo <= def + 1e-6 && def <= hi + 1e-6 && Math.abs(def - bare) < 1e-6;
    const why = !(lo < hi) ? '改到两头量出来一样(或方向反了)' : Math.abs(def - bare) >= 1e-6 ? '套上默认值页面就变了' : '默认值不在两头之间';
    return { ok, line: `${k.padEnd(12)} ${P.what}:最小 ${K.min} → ${f(lo)} · 默认 ${K.def} → ${f(def)} · 最大 ${K.max} → ${f(hi)}${ok ? '' : ' —— ' + why}` };
  }
  const C = CAT_PROBES[k], url = base + '/demos/riso-brief-design/index.html', got = [];
  for (const v of C.values) got.push(await measure(browser, url, C.wide ? 1440 : 1100, C.js, pageParams(prof, k, v)));
  const ok = new Set(got).size === C.values.length;
  return { ok, line: `${k.padEnd(12)} ${C.what}:${C.values.map((v, i) => `${v} → ${got[i]}`).join(' · ')}${ok ? '' : ' —— 几个取值量出来有相同的'}` };
}

// 出页那条路:build_summary --taste 两头各出一页,打开量(<body data-taste> 开页时套上;图在出页时按参数画)
async function buildPath(browser, base, dir) {
  const lines = [], fails = [];
  const mk = async which => {
    const t = Object.fromEntries(Object.entries(profile.KNOBS).map(([k, K]) => [k, K[which]]));
    const r = await buildSummary(join(SKILL, 'examples/skeleton'), { fonts: 'none', taste: t });
    const f = join(dir, `skeleton-${which}.html`); await writeFile(f, r.html); return f;
  };
  const files = { min: await mk('min'), max: await mk('max') };
  for (const k of Object.keys(PROBES)) {
    const v = {};
    for (const w of ['min', 'max']) {
      const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 }, reducedMotion: 'reduce' }), p = await ctx.newPage();
      await p.goto(pathToFileURL(files[w]).href); v[w] = await p.evaluate(PROBES[k].js).catch(() => NaN); await ctx.close();
    }
    const ok = v.min < v.max;
    lines.push(`${ok ? '✓' : '✗'} 出页 ${k.padEnd(12)} 最小 ${Math.round(v.min * 1000) / 1000} → 最大 ${Math.round(v.max * 1000) / 1000}`);
    if (!ok) fails.push(k);
  }
  return { lines, fails };
}

// 两头的对比度
async function contrastAtExtremes(browser, base) {
  const { svgTextContrast } = await import(pathToFileURL(join(ROOT, 'skills/design-review/scripts/_svg_contrast.mjs')).href);
  const AXE = require.resolve('axe-core/axe.min.js', { paths: [join(ROOT, 'skills/design-review/scripts')] });
  const out = [];
  for (const theme of ['light', 'dark']) for (const which of ['min', 'max']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', colorScheme: theme });
    const p = await ctx.newPage();
    await p.goto(base + '/demos/riso-brief-design/index.html', { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(([th, t]) => { document.documentElement.setAttribute('data-theme', th); window.RisoPage.applyTaste(t); }, [theme, pageParams(profile, 'inkLoad', profile.KNOBS.inkLoad[which])]);
    await p.addScriptTag({ path: AXE });
    const ax = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['color-contrast'] })).violations.reduce((n, v) => n + v.nodes.length, 0));
    const sv = await svgTextContrast(p);
    if (!sv.measured) throw new Error('图里的字一段都没量到:页面没画出图,或量法变了');
    out.push({ theme, which, ax, nSvg: sv.findings.length, ex: sv.findings.slice(0, 2).map(f => `「${f.text.slice(0, 12)}」${f.fg} / ${f.bg} = ${f.ratio}`).join(' ; ') });
    await ctx.close();
  }
  return out;
}

async function forward(browser, only) {
  const srv = await serve(null), base = `http://127.0.0.1:${srv.address().port}`;
  let bad = 0;
  console.log('正向:每个量改到两头,页面量得出变化(展示页上现场改,走 taste-profile.js 的 apply() → RisoPage.applyTaste)');
  for (const k of only) { const r = await oneKnob(browser, base, k, profile); if (!r.ok) bad++; console.log(`  ${r.ok ? '✓' : '✗'} ${r.line}`); }
  console.log('正向:出页那条路(build_summary --taste,全部量一起放到最小 / 最大)');
  const dir = await mkdtemp(join(tmpdir(), 'rb-taste-'));
  const bp = await buildPath(browser, base, dir); bad += bp.fails.length; bp.lines.forEach(l => console.log('  ' + l));
  console.log('下限:淡色底最淡 / 最浓 × 浅色 / 深色,对比度');
  for (const r of await contrastAtExtremes(browser, base)) {
    const ok = r.ax === 0 && r.nSvg === 0; if (!ok) bad++;
    console.log(`  ${ok ? '✓' : '✗'} ${r.theme.padEnd(5)} inkLoad ${r.which === 'min' ? '最淡' : '最浓'}:正文 ${r.ax} 处、图里的字 ${r.nSvg} 处不到 AA${r.ex ? ',例:' + r.ex : ''}`);
  }
  srv.close();
  return bad;
}

async function mutation(browser, only) {
  console.log('反向:逐个删掉实现,对应的量必须报');
  let missed = 0, n = 0;
  for (const [name, m] of Object.entries(MUTATIONS)) {
    const knob = m.knob || name; if (!only.includes(knob)) continue; n++;
    let prof = profile, srv;
    if (m.profile) {
      const src = await readFile(PROFILE_PATH, 'utf8'), t = src.replace(m.from, m.to);
      if (t === src) { console.log(`  ✗ ${name}:改坏参数表没改到东西(写法变了,更新 MUTATIONS)`); missed++; continue; }
      const mod = { exports: {} }; new Function('module', 'exports', t)(mod, mod.exports); prof = mod.exports;
      srv = await serve(null);
    } else srv = await serve(m);
    let missErr = null; srv.on('mutation-miss', e => { missErr = e; });
    const r = await oneKnob(browser, `http://127.0.0.1:${srv.address().port}`, knob, prof).catch(e => ({ ok: true, err: e }));
    srv.close();
    if (missErr || r.err) { console.log(`  ✗ ${name}:${(missErr || r.err).message}`); missed++; continue; }
    if (r.ok) missed++;
    console.log(`  ${r.ok ? '✗ 没报出来' : '✓ 报了'} ${name.padEnd(12)} 删法:${m.say}`);
  }
  console.log(missed ? `反向:${missed} / ${n} 处删了实现没报出来 —— 这几个量的检查是摆设` : `反向:${n} 处删了实现,都报出来了`);
  return missed;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const onlyArg = (a.find(x => x.startsWith('--only=')) || '').slice(7);
  const all = [...Object.keys(PROBES), ...Object.keys(CAT_PROBES)];
  const missingProbe = [...Object.keys(profile.KNOBS), ...Object.keys(profile.CATS)].filter(k => !all.includes(k));
  if (missingProbe.length) { console.error(`参数表里有、这里没有量法的:${missingProbe.join(' ')}。每个量都要在 PROBES 里写一处真的会被它改掉的地方`); process.exit(1); }
  const only = onlyArg ? onlyArg.split(',') : all;
  const unknown = only.filter(k => !all.includes(k));
  if (unknown.length) { console.error('不认识的量:' + unknown.join(' ')); process.exit(2); }
  const doMut = a.includes('--mutation-test') || a.includes('--self-test'), doFwd = !a.includes('--mutation-test') || a.includes('--self-test');
  const browser = await launch();
  let bad = 0;
  try {
    if (doFwd) bad += await forward(browser, only);
    if (doMut) bad += await mutation(browser, only);
  } finally { await browser.close(); }
  console.log(bad ? `check_taste:${bad} 处不过` : 'check_taste:全过');
  process.exit(bad ? 1 : 0);
}
