#!/usr/bin/env node
// riso-brief-design · check_logic.mjs — 判断对不对的回归用例。
//
//   node check_logic.mjs --self-test
//
// check_figures 只对账「图上印的数等不等于画图用的数」,看不出判断错了:标题拿错了一行的差值、
// 已定的事还算在「要你定」里、等于阈值时表格说过线而翻转条件说没过线,这些页面照样「全对」。
// 这里拿真实的示范页和骨架,改一个数重新出页,查结论有没有跟着对。六条用例来自 2026-12-20 两份评审:
//
//   L1 三件决策两件已定:首屏黄块、首屏条数、构建命令输出、正文 {=n.pending} 都只报 1 件
//   L2 恰好等于阈值:电芯价正好等于翻转线时,余量图不算过线、翻转条件和验收门槛的说法一致;
//      成本正好等于硬条件的线时判不满足,而它又是建议的那一家 → 构建报错(推荐和出局不能同时成立)
//   L3 认证日期晚于最迟允许日期:汇报页不出现「都守住了」,余量图的标题说过线、晚了几天
//   L4 两个指标余量 5% 和 40%:量 SVG 里蓝段的宽度,长的那段至少是短的 4 倍(按比例应是 8 倍)
//   L5 骨架改一个数(第一类失败 5 → 6):标题、正文、图的标题和数、表注、待办清单、一分钟版、任务图一起变
//   L6 枚举写错值、$calc 取不到值:构建报错,报错里有图 id
//
// 每条用例的反向验证(把修好的代码改回去,用例必须失败)记在提交说明里;改坏的办法写在每条后面的注释。
// 退出码:0 全过 · 1 有用例不过 · 2 用法错。
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildSummary } from './build_summary.mjs';
import { Riso } from './render.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), SKILL = resolve(HERE, '..');
const PAGES = join(SKILL, 'templates/pages'), SKEL = join(SKILL, 'examples/skeleton');
const tmps = [];
// 把一页的源拷到临时目录,用 edit(data, figures, page) 改,再出页
async function build(src, edit, { cli = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'riso-logic-')); tmps.push(dir);
  cpSync(src, dir, { recursive: true });
  const rd = n => JSON.parse(readFileSync(join(dir, n + '.json'), 'utf8'));
  const d = rd('data'), f = rd('figures'), p = rd('page');
  edit(d, f, p);
  for (const [n, v] of [['data', d], ['figures', f], ['page', p]]) writeFileSync(join(dir, n + '.json'), JSON.stringify(v, null, 1));
  const r = await buildSummary(dir, { fonts: 'none' });
  if (cli) r.cli = execFileSync(process.execPath, [join(HERE, 'build_summary.mjs'), dir, '-o', join(dir, 'out.html'), '--fonts=none'], { encoding: 'utf8' });
  return r;
}
const text = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const fig = (r, id) => r.figures.find(x => x.id === id);

const cases = [
  ['L1 三件决策两件已定,各处都只报 1 件待定', async () => {
    // 改坏:tally 里 pending 写成 decide;或者首屏黄块照旧列出全部三件
    const r = await build(SKEL, (d, f, p) => {
      p.decide.push({ title: '只修两类问题', had: 'a', heard: 'b', advice: '只修两类', who: '产品负责人', decided: true },
        { title: '通知销售', had: 'a', heard: 'b', advice: '今天通知', who: '产品负责人', decided: true });
      p.sections[0].title = '还有 {=n.pending} 件要定,一共 {=n.decide} 件';
    }, { cli: true });
    const ask = (r.html.match(/<aside class="rb-ask"[\s\S]*?<\/aside>/) || [''])[0], tally = text((r.html.match(/<p class="rb-tally"[\s\S]*?<\/p>/) || [''])[0]);
    const bad = [];
    if (!/要你定的 1 件事/.test(text(ask))) bad.push('黄块标题不是「要你定的 1 件事」:' + text(ask).slice(0, 40));
    if ((ask.match(/<li/g) || []).length !== 1) bad.push(`黄块里列了 ${(ask.match(/<li/g) || []).length} 件,应是 1 件`);
    if (!/要你定 1 件/.test(tally)) bad.push('答案下面那行条数不是「要你定 1 件」:' + tally);
    if (!/要你定 1 件/.test(r.cli)) bad.push('构建命令输出不是「要你定 1 件」:' + r.cli.trim().slice(-80));
    if (!/还有 1 件要定,一共 3 件|还有 1 件要定，一共 3 件/.test(text(r.html))) bad.push('正文 {=n.pending} / {=n.decide} 没印成 1 和 3');
    return bad;
  }],
  ['L2a 电芯价正好等于翻转线:余量图、翻转条件、验收门槛说法一致', async () => {
    // 改坏:threshold 把 margin <= 0 算成过线(等于线就判过线,和「高于才改」对不上)
    const r = await build(join(PAGES, 'supplier-compare'), d => { d.quote[0].values[0] = 1290; });
    const t = fig(r, 'threshold').facts, all = text(r.html), bad = [];
    const cell = (t.closest && t.closest.name === '电芯价') ? t.closest : null;
    if (t.crossed.includes('电芯价')) bad.push('余量图把正好等于线算成了过线');
    if (!cell || cell.margin !== 0) bad.push('电芯价不是离线最近、余量不是 0:' + JSON.stringify(t.closest));
    if (!/正好在线上/.test(fig(r, 'threshold').svg)) bad.push('余量图没印「正好在线上」');
    if (!/电芯的书面报价高于 1,290 元/.test(all)) bad.push('翻转条件不是「高于 1,290 元」才改');
    if (!/书面报价不高于 1,290 元/.test(all)) bad.push('验收门槛不是「不高于 1,290 元」');
    if (!fig(r, 'matrix').facts.pick || fig(r, 'matrix').facts.pick.name !== '榆木') bad.push('判定表里建议的不再是榆木');
    return bad;
  }],
  ['L2b 成本正好等于硬条件的线:判不满足,又是建议的那一家 → 构建报错', async () => {
    // 改坏:去掉 matrix 的「pick 在硬条件上 fail 就报错」;或者判断写成 p <= softCap
    try {
      await build(join(PAGES, 'supplier-compare'), d => { d.quote[0].values[0] += 2381 - 2240; });
      return ['构建通过了:超上限正好 8.0%,判定表和「建议榆木」同时成立'];
    } catch (e) {
      return /图 matrix/.test(e.message) && /出局/.test(e.message) ? [] : ['报错了,但不是推荐和出局冲突:' + e.message];
    }
  }],
  ['L3 认证晚于最迟日期:不出现「都守住了」,标题说过线', async () => {
    // 改坏:汇报页那张图的标题换回手写的「三条线都守住了,离得最近的是…」
    const r = await build(join(PAGES, 'stage-report'), d => { d.certEarliest = '2027-04-14'; });
    const all = text(r.html), title = fig(r, 'lines').title, bad = [];
    if (/都守住了/.test(all)) bad.push('页面上还有「都守住了」');
    if (!/已经过线/.test(title)) bad.push('余量图标题没说过线:' + title);
    if (!/晚了 2 天/.test(title)) bad.push('余量图标题没说晚了几天:' + title);
    if (!fig(r, 'lines').facts.crossed.includes('认证到出货的间隔')) bad.push('认证那一行没判过线');
    return bad;
  }],
  ['L4 余量 5% 和 40%:画出来的长度看得出差别', async () => {
    // 改坏:threshold 换回每行各自定比例尺(余量 × 1.9)
    const ch = Riso.chart({ type: 'threshold', items: [
      { name: '甲', value: 95, limit: 100, better: 'low' }, { name: '乙', value: 60, limit: 100, better: 'low' }] });
    const bad = [];
    for (const [k, part] of [['宽', ch.wide], ['窄', ch.narrow]]) {
      const w = [...part.body.matchAll(/<rect[^>]*width="([\d.]+)"[^>]*class="fb"[^>]*data-pt="1"/g)].map(m => +m[1]).sort((a, b) => a - b);
      if (w.length !== 2) { bad.push(`${k}图找到 ${w.length} 段蓝色余量,应是 2 段`); continue; }
      if (w[1] < w[0] * 4) bad.push(`${k}图两段蓝色宽 ${w[0]} 和 ${w[1]},长的不到短的 4 倍(按比例应是 8 倍)`);
    }
    return bad;
  }],
  ['L5 骨架改一个数,标题、正文、图、表注、待办、任务图一起变', async () => {
    // 改坏:骨架 data.json 里 failed 手写成 9(不由明细 sum 出来);或者任务图 / 待办清单各自手写一份
    const r = await build(SKEL, d => { d.crash[0].n = 6; });
    const all = text(r.html), line = fig(r, 'line'), bad = [];
    if (!/失败的用例比说好的线多 6 条/.test(line.title)) bad.push('图标题没变成「多 6 条」:' + line.title);
    if (!/失败 10 条/.test(all)) bad.push('答案说明里的失败条数没变成 10');
    if (!/失败的 10 条里,6 条是同一个问题|失败的 10 条里，6 条是同一个问题/.test(all)) bad.push('节标题没变成「失败的 10 条里,6 条…」');
    if (!/合计 10 条/.test(all)) bad.push('表注的合计没变成 10');
    if (!/data-v="10"/.test(line.svg)) bad.push('图里印的现在的数不是 10');
    const todoList = text((r.html.match(/<ul class="rb-todos">[\s\S]*?<\/ul>/) || [''])[0]), three = text((r.html.match(/<div class="rb-three">[\s\S]*?<\/div><\/div>/) || [''])[0]);
    if (!/把失败的 10 条重跑一遍/.test(todoList)) bad.push('待办清单没变成「失败的 10 条」');
    if (!/5 月 14 日前把失败的 10 条重跑一遍/.test(three)) bad.push('一分钟版的「谁做什么」没变成「失败的 10 条」');
    if (!/重跑失败的 10 条/.test(fig(r, 'who').svg)) bad.push('任务图里那件事没变成「重跑失败的 10 条」');
    return bad;
  }],
  ['L6 枚举写错值、$calc 取不到值:构建报错,带图 id', async () => {
    // 改坏:Riso.chart 不调 validate();build_summary 的 assertFinite 原样返回
    const bad = [];
    const expectErr = async (what, edit, re) => {
      try { await build(SKEL, edit); bad.push(`${what}:构建通过了`); } catch (e) { if (!re.test(e.message)) bad.push(`${what}:报错里没有图 id 或字段:${e.message}`); }
    };
    await expectErr('voices 的 stances 写成 agree', (d, f) => f.push({ id: 'who-stood', title: 'x', spec: { type: 'voices', people: [{ name: '甲' }], topics: [{ name: '议题', stances: ['agree'], outcome: 'agree' }] } }), /图 who-stood.*stances\[0\].*agree/);
    await expectErr('threshold 的 better 写成 lo', (d, f) => { f[0].spec.items[0].better = 'lo'; }, /图 line.*better/);
    await expectErr('$calc 取不到值', (d, f) => { f[0].spec.items[0].value = { $calc: 'crash[7]' }; }, /图 line.*crash\[7\]/);
    await expectErr('$calc 算出 NaN', (d, f) => { f[0].spec.items[0].value = { $calc: '0/0' }; }, /图 line.*(NaN|0\/0)/);
    return bad;
  }],
];

async function selfTest() {
  let bad = 0;
  for (const [name, run] of cases) {
    let errs;
    try { errs = await run(); } catch (e) { errs = ['用例自己出错:' + (e.message || e)]; }
    if (errs.length) bad++;
    console.log(`  ${errs.length ? '✗' : '✓'} ${name}${errs.length ? '\n      ' + errs.join('\n      ') : ''}`);
  }
  for (const d of tmps) rmSync(d, { recursive: true, force: true });
  console.log(bad ? `check_logic 自测:${bad} 条不过(共 ${cases.length} 条)` : `check_logic 自测:${cases.length} 条都过`);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--self-test')) selfTest();
  else { console.error('用法:node check_logic.mjs --self-test'); process.exit(2); }
}
