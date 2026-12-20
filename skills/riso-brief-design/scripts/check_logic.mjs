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
//   L7 自己写的图型(figtypes.mjs):照样出页、照样对账(印错数 check_figures 报 F2);和库里的图型重名构建报错
//   L8 一分钟版「谁做什么」的小字照实写:挑的是前 M 条写「前 M 条」,不是就写「挑了 M 条」;挑了不存在的 id 报错
//   L9 claims 里口径不同(scope)的行不判对得上 / 对不上
//   L10 画像空值:null 印「还没查」,false 印「查了,没有」,不再一律印「没查到」
//   L11 没有日期的待办在任务图上是「未排期」,不编日期
//   L12 汇报页出货日一改,最迟拿证日跟着改,答案、合同顺延、关卡、翻转条件说的是同一天
//   L13 会议议题只是「倾向」不算达成共识:没拍板的时间连倾向一起算
//   L14 周报改一件事的进度:答案说明、首屏条数、图注里的「几件」一起变(不手写汉字条数)
//   L15 slips 的边界:当天做完算按时,晚一天算没按时;今天到期还没做完不算拖;改了日子、过期没给新日子各算各的
//   L16 进度类图型写错(进度往回算、最晚日子早于开始等的日子):构建报错,带图 id
//   L17 图法库和页面样式里用到的 class、--rb-* 变量都有定义(改名漏一处,图就没颜色,别的检查看不出来)
//
// 每条用例的反向验证(把修好的代码改回去,用例必须失败)记在提交说明里;改坏的办法写在每条后面的注释。
// 退出码:0 全过 · 1 有用例不过 · 2 用法错。
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildSummary } from './build_summary.mjs';
import { Riso } from './render.mjs';
import { checkHtml } from './check_figures.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), SKILL = resolve(HERE, '..');
const PAGES = join(SKILL, 'templates/pages'), SKEL = join(SKILL, 'examples/skeleton');
const tmps = [];
// 把一页的源拷到临时目录,用 edit(data, figures, page) 改,再出页
async function build(src, edit, { cli = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'riso-logic-')); tmps.push(dir);
  cpSync(src, dir, { recursive: true });
  const rd = n => JSON.parse(readFileSync(join(dir, n + '.json'), 'utf8'));
  const d = rd('data'), f = rd('figures'), p = rd('page');
  edit(d, f, p, dir);
  for (const [n, v] of [['data', d], ['figures', f], ['page', p]]) writeFileSync(join(dir, n + '.json'), JSON.stringify(v, null, 1));
  const r = await buildSummary(dir, { fonts: 'none' });
  if (cli) r.cli = execFileSync(process.execPath, [join(HERE, 'build_summary.mjs'), dir, '-o', join(dir, 'out.html'), '--fonts=none'], { encoding: 'utf8' });
  return r;
}
const text = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\u00a0/g, ' ');
// 在临时目录写一个 figtypes.mjs
const withFigTypes = code => (d, f, p, dir) => writeFileSync(join(dir, 'figtypes.mjs'), code);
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
  ['L7 自己写的图型:照样出页、照样对账,重名报错', async () => {
    // 改坏:check_figures 不查自己写的图型(只认库里的类名);或者 Riso.def 允许覆盖库里的图型
    const bad = [], CUSTOM = join(SKILL, 'examples/custom-figure');
    const r = await build(CUSTOM, () => {});
    if (!/首页快了 340 毫秒/.test(fig(r, 'load').title)) bad.push('例子的标题没由图算出 340:' + fig(r, 'load').title);
    if (checkHtml(r.html, 'custom').fails.length) bad.push('例子出的页 check_figures 不过');
    // 一个印错数的图型:画的是 100,字面印成 99
    const OOPS = `export default R => R.def('oops', { zh: '印错数' }, (s, c) => { c.r(0, 0, 10, 10, 'fk', { pt: 1 }); c.t(0, 20, '99', { v: 100 }); return { h: 30, facts: {}, pts: 1 }; });`;
    const wrong = await build(SKEL, (d, f, p, dir) => { withFigTypes(OOPS)(d, f, p, dir); f.push({ id: 'oops', title: 'x', spec: { type: 'oops' } }); p.sections[2].blocks.push({ type: 'fig', id: 'oops' }); });
    if (!checkHtml(wrong.html, 'wrong').fails.some(x => x[0] === 'F2')) bad.push('自己写的图型印错了数,check_figures 没报 F2');
    try {
      await build(SKEL, withFigTypes(`export default R => R.def('threshold', { zh: '重名' }, () => ({ h: 1, facts: {}, pts: 0 }));`));
      bad.push('自己写的图型和库里的 threshold 重名,构建通过了');
    } catch (e) { if (!/已经有了/.test(e.message)) bad.push('重名报错了,但说法不对:' + e.message); }
    return bad;
  }],
  ['L8 一分钟版「谁做什么」小字照实写', async () => {
    // 改坏:three 块不管挑的是哪几条,一律写「N 条待办里的前 M 条」
    const bad = [], sub = r => text((r.html.match(/<div data-c="b"><h3>[\s\S]*?<\/h3>/) || [''])[0]);
    // 对比页 2026-12-20 起按 summary-writing 4.1 排,首屏下接结论摘要,不再有一分钟版;「挑了」那一类改用骨架挑第 1、3 条来验
    const sc = await build(SKEL, (d, f, p) => { p.summary.todo.pick = ['fix', 'sales']; }), mm = await build(join(PAGES, 'meeting-minutes'), () => {});
    if (!/3 条待办里挑了 2 条/.test(sub(sc))) bad.push('骨架挑的是第 1、3 条,小字不是「挑了 2 条」:' + sub(sc));
    if (!/5 条待办里的前 3 条/.test(sub(mm))) bad.push('纪要页挑的正好是前 3 条,小字不是「前 3 条」:' + sub(mm));
    try { await build(SKEL, (d, f, p) => { p.summary.todo.pick.push('nope'); }); bad.push('挑了不存在的待办 id,构建通过了'); }
    catch (e) { if (!/nope/.test(e.message)) bad.push('报错里没写哪个 id:' + e.message); }
    return bad;
  }],
  ['L9 口径不同的行不判对得上 / 对不上', async () => {
    // 改坏:claims 忽略 scope,照样按差多少判
    const r = await build(join(PAGES, 'supplier-compare'), () => {}), t = fig(r, 'claims').facts, bad = [];
    if (t.nScope !== 2) bad.push(`口径不同的应是 2 行,算出 ${t.nScope}`);
    if (t.nOff !== 1) bad.push(`能比的里面对不上的应是 1 个(月产能),算出 ${t.nOff}`);
    if (t.offNames.includes('员工人数')) bad.push('员工人数(2026 年全员对 2025 年参保)被判成对不上');
    if (!/口径不同/.test(fig(r, 'claims').svg)) bad.push('图上没印「口径不同」');
    return bad;
  }],
  ['L10 画像空值分「还没查」和「查了,没有」', async () => {
    // 改坏:profile 的值是 null / false 时一律印「没查到」
    const r = await build(join(PAGES, 'supplier-compare'), (d, f, p) => {
      const pf = p.sections.flatMap(s => s.blocks).find(b => b && b.type === 'profile');
      pf.panels[5].rows.push(['被执行记录', false, 'doc', '12 月 19 日查的']);
    });
    const pf = (r.html.match(/<div class="rb-profile"[\s\S]*?<\/footer>/) || [''])[0], bad = [];
    if (!/诉讼<\/dt><dd class="na">(<[^>]+>)*还没查/.test(pf)) bad.push('诉讼(null)没印「还没查」');
    if (!/被执行记录<\/dt><dd class="na">(<[^>]+>)*查了/.test(pf)) bad.push('被执行记录(false)没印「查了,没有」');
    if (/没查到/.test(pf)) bad.push('还在印含糊的「没查到」');
    return bad;
  }],
  ['L11 没有日期的待办在任务图上是「未排期」', async () => {
    // 改坏:byWho 给没日期的待办补上图的起止日期(或者 lanes 把缺日期的事画成整条)
    const r = await build(join(PAGES, 'meeting-minutes'), () => {}), l = fig(r, 'lanes'), bad = [];
    if (!l.facts.unscheduled.includes('查诉讼记录')) bad.push('查诉讼记录没进「未排期」:' + JSON.stringify(l.facts.unscheduled));
    if (!/未排期 · 查诉讼记录/.test(l.svg)) bad.push('图上没印「未排期 · 查诉讼记录」');
    return bad;
  }],
  ['L12 出货日一改,最迟拿证日处处跟着改', async () => {
    // 改坏:合同顺延、关卡、翻转条件里的日期手写成 4 月 12 日(或 4 月 15 日)
    const r = await build(join(PAGES, 'stage-report'), d => { d.ship = '2027-04-25'; }), all = text(r.html), bad = [];
    for (const [what, re] of [['答案', /4 月 15 日前必须拿证/], ['合同顺延条款', /合同里加一条:4 月 15 日前拿不到证|合同里加一条：4 月 15 日前拿不到证/], ['翻转条件', /4 月 15 日还没拿到证/], ['关卡', /也就是 4 月 15 日前/]])
      if (!re.test(all)) bad.push(`${what}没跟着变成 4 月 15 日`);
    if (/4 月 12 日/.test(all)) bad.push('页面上还留着旧的 4 月 12 日');
    return bad;
  }],
  ['L13 只是倾向的议题不算达成共识', async () => {
    // 改坏:agenda 把 lean 算进有结论
    const ch = Riso.chart({ type: 'agenda', items: [{ name: 'a', minutes: 8, outcome: 'agree' }, { name: 'b', minutes: 15, outcome: 'agree' }, { name: 'c', minutes: 20, outcome: 'open' }, { name: 'd', minutes: 12, outcome: 'lean' }] }), f = ch.facts, bad = [];
    if (f.agreeN !== 2) bad.push(`达成共识的应是 2 个,算出 ${f.agreeN}`);
    if (f.unsettledPct !== 58) bad.push(`没拍板的时间应是 58%(倾向 12 + 待定 20,共 55 分钟),算出 ${f.unsettledPct}%`);
    return bad;
  }],
  ['L14 周报改一件事的进度,说明、条数、图注一起变', async () => {
    // 改坏:周报 lede / 图注里的条数手写成「这三件」「推了的三件」
    const r = await build(join(PAGES, 'weekly-report'), (d, f) => { const w = f.find(x => x.id === 'week'); w.spec.items.find(i => i.name === '包装').to = 2; });
    const all = text(r.html), tally = text((r.html.match(/<p class="rb-tally"[\s\S]*?<\/p>/) || [''])[0]), bad = [];
    if (!/这四件都拿到了书面的东西/.test(all)) bad.push('说明里推了的件数没变成「四件」');
    if (!/要等别人的两件/.test(all)) bad.push('说明里没动的件数没变成「两件」');
    if (!/推进 4 件/.test(tally)) bad.push('答案下那行条数没变成「推进 4 件」:' + tally);
    if (!/推了的四件都是纸面上的事/.test(fig(r, 'week').caption)) bad.push('图注没变成「推了的四件」');
    return bad;
  }],
  ['L15 说好的日子:按时、晚了、今天到期、改了日子、过期没给新日子', async () => {
    // 改坏:slips 把当天做完算成晚了(slip >= 0),或者把今天到期没做完算成拖了(T >= p)
    const f = Riso.chart({ type: 'slips', today: '2027-02-19', items: [
      { name: '当天做完', plan: '2027-02-19', done: '2027-02-19' }, { name: '晚一天', plan: '2027-02-18', done: '2027-02-19' },
      { name: '今天到期', plan: '2027-02-19' }, { name: '改了日子', plan: '2027-02-17', eta: '2027-02-20' }, { name: '没给新日子', plan: '2027-02-17' }] }).facts, bad = [];
    const want = { onTime: 1, late: 1, open: 1, moved: 1, lost: 1, slipped: 3 };
    for (const [k, v] of Object.entries(want)) if (f[k] !== v) bad.push(`${k} 应是 ${v},算出 ${f[k]}`);
    if (!f.worst || f.worst.name !== '改了日子' || f.worst.days !== 3) bad.push('推得最远的应是「改了日子」3 天:' + JSON.stringify(f.worst));
    return bad;
  }],
  ['L16 进度类图型写错,构建报错带图 id', async () => {
    // 改坏:figs-progress.js 的 check 不查 to < from、need < since
    const bad = [];
    for (const [what, edit, re] of [
      ['moves 的进度往回算', (d, f) => { f.find(x => x.id === 'week').spec.items[0].to = 1; }, /图 week.*to/],
      ['blocked 的最晚日子早于开始等', (d, f) => { f.find(x => x.id === 'wait').spec.items[0].need = '2027-02-01'; }, /图 wait.*need/],
    ]) {
      try { await build(join(PAGES, 'weekly-report'), edit); bad.push(`${what}:构建通过了`); } catch (e) { if (!re.test(e.message)) bad.push(`${what}:报错里没有图 id 和字段:${e.message}`); }
    }
    return bad;
  }],
  ['L17 图里用到的 class、--rb-* 变量都有定义', async () => {
    // 改坏:改名只改了一半(比如 CSS 里 .fg 改回 .fv,图法库还在用 fg)
    const css = readFileSync(join(SKILL, 'assets/riso-brief.css'), 'utf8'), bad = [];
    const defined = new Set([...css.matchAll(/\.rb-svg \.([a-z0-9-]+)\s*\{/g)].map(m => m[1]));
    // 变量的定义:样式第 1 段,或者 render.mjs 写在元素 style 上的(答案句的 --rb-seg)
    const rnd = readFileSync(join(HERE, 'render.mjs'), 'utf8');
    const vars = new Set([...(css + rnd).matchAll(/(--rb-[a-z0-9-]+)\s*:/g)].map(m => m[1]));
    for (const v of new Set([...css.matchAll(/var\((--rb-[a-z0-9-]+)/g)].map(m => m[1]))) if (!vars.has(v)) bad.push(`样式里用了 ${v},没有定义`);
    // 画遍所有图例和示范页的图,收集 SVG 里出现的 class
    const used = new Set(), ALLOW = /^(rb-svg|rb-fig-w|rb-fig-n|rb-mk|w[579]|t[23]|tight|mono|rc)$/;
    const dirs = [join(SKILL, 'templates/figures'), join(SKILL, 'references/canonical')];
    for (const d of dirs) for (const f of readdirSync(d).filter(x => /\.(svg|html)$/.test(x))) {
      const body = readFileSync(join(d, f), 'utf8');
      for (const m of body.matchAll(/<svg class="rb-svg[\s\S]*?<\/svg>/g)) for (const c of m[0].matchAll(/ class="([^"]+)"/g)) c[1].split(/\s+/).filter(Boolean).forEach(t => used.add(t));
    }
    for (const t of used) if (!ALLOW.test(t) && !defined.has(t)) bad.push(`图里用了 class「${t}」,riso-brief.css 里没有 .rb-svg .${t}`);
    if (!used.has('fg') || /--rb-violet/.test(css)) bad.push('改名没做完:图里没用到 fg,或者样式里还有 --rb-violet');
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
