#!/usr/bin/env node
// overprint-design · check_figures.mjs — 查「图是空的」:页面不滚动、不关动画,像截图工具那样打开,
// 看每张图里该有的东西是不是都真的画出来了。
//
//   node check_figures.mjs <页面.html> [更多页面…]      有一张图不过就退出 1
//   node check_figures.mjs --selftest <页面.html>        反向验证:故意把字和色版藏起来,检查必须报错
//
// 查四样(每张 .op-svg):
//   G1 四块版(.pl-k .pl-a .pl-b .pl-t)里有内容的,算出来的 opacity 都是 1、没被 display / visibility 藏掉
//   G2 图里至少有一个字;字的包围盒有宽有高
//   G3 图在页面上占的宽、高都大于 40px
//   G4 图注(同一个 figure 里的 figcaption)不是空的
// 为什么要它:2026-12 踩过一次。当时没播放的色版默认藏着,等滚到眼前才显示;
// 整页截图不滚动,于是图里只剩坐标框,点和字一个都没有,而图注照样写着结论。
// 需要 playwright(仓库里别的检查也用它)。找不到时说明怎么装,退出 2。
import { resolve } from 'node:path';
let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('找不到 playwright。在仓库根目录跑:npm install --no-save playwright && npx playwright install chromium'); process.exit(2); }

const args = process.argv.slice(2), SELF = args.includes('--selftest'), pages = args.filter(a => !a.startsWith('--'));
if (!pages.length) { console.error('用法:node check_figures.mjs [--selftest] <页面.html> …'); process.exit(2); }

async function check(browser, file, sabotage) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });   // 不设 reducedMotion:要的就是动画开着的样子
  const p = await ctx.newPage();
  await p.goto('file://' + resolve(file), { waitUntil: 'load' });
  if (sabotage) await p.addStyleTag({ content: sabotage });
  await p.waitForTimeout(1500);                                                        // 不滚动
  const out = await p.evaluate(() => [...document.querySelectorAll('svg.op-svg')].filter(s => !s.closest('.op-sec-h') && s.querySelector('.pl-k')).map((svg, i) => {
    const bad = [], fig = svg.closest('figure'), id = (fig && fig.id) || svg.id || '第 ' + (i + 1) + ' 张';
    for (const cls of ['pl-k', 'pl-a', 'pl-b', 'pl-t']) {
      const g = svg.querySelector('.' + cls); if (!g || !g.children.length) continue;
      const cs = getComputedStyle(g);
      if (+cs.opacity < 0.99 || cs.display === 'none' || cs.visibility === 'hidden') bad.push(`G1 ${cls} 这一版没显示(opacity ${cs.opacity})`);
    }
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    if (!texts.length) bad.push('G2 图里一个字都没有');
    else if (!texts.some(t => { const b = t.getBoundingClientRect(); return b.width > 2 && b.height > 2; })) bad.push('G2 字都没有大小');
    const r = svg.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) bad.push(`G3 图只有 ${Math.round(r.width)}×${Math.round(r.height)}`);
    if (fig) { const cap = fig.querySelector('figcaption'); if (!cap || cap.textContent.replace('读图', '').trim().length < 6) bad.push('G4 图注是空的'); }
    return { id, bad };
  }));
  await ctx.close();
  return out;
}

const browser = await chromium.launch();
let fail = 0;
for (const f of pages) {
  if (SELF) {
    const a = await check(browser, f, 'svg.op-svg .pl-t{opacity:0}'), b = await check(browser, f, 'svg.op-svg .pl-a,svg.op-svg .pl-b{display:none}');
    const okA = a.length && a.every(x => x.bad.some(m => m.startsWith('G1'))), okB = b.some(x => x.bad.some(m => m.startsWith('G1')));
    console.log(`${okA && okB ? 'OK  ' : 'FAIL'} 反向验证 ${f}:藏掉字版 → ${okA ? '报了' : '没报'};藏掉色版 → ${okB ? '报了' : '没报'}`);
    if (!(okA && okB)) fail++;
    continue;
  }
  const res = await check(browser, f), bad = res.filter(x => x.bad.length);
  if (!res.length) { console.log(`FAIL ${f}:页面里一张图都没找到`); fail++; continue; }
  console.log(`${bad.length ? 'FAIL' : 'OK  '} ${f}:${res.length} 张图,${bad.length} 张有问题`);
  bad.forEach(x => console.log('     ' + x.id + ':' + x.bad.join(';')));
  if (bad.length) fail++;
}
await browser.close();
process.exit(fail ? 1 : 0);
