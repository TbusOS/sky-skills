#!/usr/bin/env node
// riso-brief-design · shot.mjs — 给页面截图,截完逐张看。
//
//   node shot.mjs <页面.html> <输出.jpg|png> [--w=1440] [--h=900] [--theme=dark|light] [--full]
//                 [--el=<选择器>] [--clip=<y0>,<y1>] [--scale=1] [--motion] [--taste=<JSON>]
//
//   --full   整页;--clip 只截整页里 y0 到 y1 这一段;--el 只截一个元素
//   --motion 不关动画(默认按 prefers-reduced-motion: reduce 截,图是印好的样子)
//   --taste  截图前把口味参数套上去,如 --taste='{"density":0.8}'(页面要加载了 page.js)
import { resolve } from 'node:path';
import { launch } from './_pw.mjs';

const a = process.argv.slice(2);
const flag = (n, d) => { const f = a.find(x => x.startsWith(`--${n}=`)); return f ? f.split('=').slice(1).join('=') : d; };
const has = n => a.includes(`--${n}`);
const [file, out] = a.filter(x => !x.startsWith('--'));
if (!file || !out) { console.error('用法:node shot.mjs <页面.html> <输出.jpg|png> [--w=1440] [--theme=dark] [--full] [--el=sel] [--clip=y0,y1]'); process.exit(2); }
const w = +flag('w', 1440), h = +flag('h', 900), theme = flag('theme', 'light'), scale = +flag('scale', 1);
const type = /\.png$/i.test(out) ? 'png' : 'jpeg', q = type === 'jpeg' ? { quality: 84 } : {};
const b = await launch();
const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: theme === 'dark' ? 'dark' : 'light', reducedMotion: has('motion') ? 'no-preference' : 'reduce' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('页面报错', e.message));
p.on('console', m => { if (m.type() === 'error') console.log('控制台报错', m.text()); });
await p.goto('file://' + resolve(file), { waitUntil: 'load' });
if (flag('theme')) await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
if (flag('taste')) await p.evaluate(t => window.RisoPage && window.RisoPage.applyTaste(JSON.parse(t)), flag('taste'));
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(+flag('wait', 400));
const el = flag('el'), clip = flag('clip');
if (el) await p.locator(el).first().screenshot({ path: out, type, ...q });
else if (clip) { const [y0, y1] = clip.split(',').map(Number); await p.screenshot({ path: out, type, ...q, fullPage: true, clip: { x: 0, y: y0, width: w, height: y1 - y0 } }); }
else await p.screenshot({ path: out, type, ...q, fullPage: has('full') });
console.log(out, '页面高', await p.evaluate(() => document.documentElement.scrollHeight));
await b.close();
