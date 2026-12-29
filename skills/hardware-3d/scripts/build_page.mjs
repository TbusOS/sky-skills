// 把引擎、元件库、场景、样式拼成一个单文件网页。
//   node build_page.mjs <源.html> <输出.html>      加 --check:只比对,不写
//
// 源页里写 <!--use:路径--> 的地方会换成那个文件的内容(js 包进 <script>,css 包进 <style>,html 原样)。
// 路径以 skill: 开头的从本 skill 的 assets/ 取,其余按源页所在目录找。
// 引擎只有 assets/ 里那一份:以前是手工贴进每个页面,贴了三份,后来四处对不上。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const A = join(dirname(fileURLToPath(import.meta.url)), '../assets'), a = process.argv.slice(2).filter(x => !x.startsWith('--')), check = process.argv.includes('--check');
if (a.length < 2) { console.error('用法: node build_page.mjs <源.html> <输出.html> [--check]'); process.exit(2); }
const [src, out] = a.map(p => resolve(p)); let n = 0;
const html = readFileSync(src, 'utf8').replace(/<!--use:([^>]+?)-->/g, (_, p) => {
  const f = p.startsWith('skill:') ? join(A, p.slice(6)) : join(dirname(src), p); if (!existsSync(f)) { console.error('找不到 ' + f); process.exit(1); } n++; const t = readFileSync(f, 'utf8').trimEnd();
  if (/\.js$/.test(p)) { if (/<\/script/i.test(t)) { console.error(p + ' 里有 </script,会把页面截断'); process.exit(1); } return `<script>/* == ${p} == */\n${t}\n</script>`; }
  if (/\.css$/.test(p)) return `<style>/* == ${p} == */\n${t}\n</style>`; return t; });
if (check) { const ok = existsSync(out) && readFileSync(out, 'utf8') === html; console.log(ok ? `一致:${a[1]}` : `不一致:${a[1]} 和现在拼出来的不同,重跑本脚本`); process.exit(ok ? 0 : 1); }
writeFileSync(out, html); console.log(`写好 ${a[1]}(${n} 段,${(html.length / 1024).toFixed(0)} KB)`);
