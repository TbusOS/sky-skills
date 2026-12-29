#!/usr/bin/env node
// check_taste.mjs — 验口味参数不是摆设:五个「工具包自己照着画」的量,改到两头,画出来的图必须真的变,而且往对的方向变。
//
//   node check_taste.mjs              # apple
//   node check_taste.mjs anthropic
//   node check_taste.mjs relief
//
// 每条量一个客观的数(平均饱和度、最小字号、平均线粗、圆角总和、影子浓度),要求 小 < 默认 < 大。
// 另有三条反向的:强调色不许跟着变;给一个不认识的量,图必须一点不变;默认值画出来必须和图例库逐字节相同。
// 退出码 0 = 全过。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), THEME = process.argv[2] || 'apple', K = createRequire(import.meta.url)('../assets/taste-profile.js').KNOBS;
const kit = await import('./figkit.mjs'); kit.useTheme(THEME); const accent = kit.C.blue;
const { loadFigures, render } = await import('./build_figures.mjs'), all = await loadFigures();
const hand = THEME === 'anthropic' ? JSON.parse(readFileSync(join(HERE, '..', '..', 'anthropic-design', 'scripts', 'hand-drawn.json'), 'utf8')) : [];
// 源码在加载时就把少数颜色取走了(等距件的灰阶),所以只挑画的时候才取色的几张
const pick = (THEME === 'relief' ? ['agent-lanes', 'permission-map', 'line-map', 'attention-budget', 'ab-slots'] : ['bom-waterfall', 'okr-cascade', 'week-board', 'option-compare', 'persona-pain']).map(n => all.find(f => f.name === n)).filter(f => f && !hand.includes(f.name));
const nums = (s, re) => [...s.matchAll(re)].map(m => +m[1]), avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const sat = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v); };
const M = {
  colour: s => avg([...s.matchAll(/fill="(#[0-9a-f]{6})"/g)].map(m => m[1]).filter(c => c !== accent).map(sat)),
  labelSize: s => Math.min(...nums(s, /font-size="([\d.]+)"/g)),
  lineWeight: s => avg(nums(s, /stroke-width="([\d.]+)"/g)),
  round: s => nums(s, /<rect[^>]* rx="([\d.]+)"/g).reduce((a, b) => a + b, 0),
  depth: s => avg(nums(s, /flood-opacity="([\d.]+)"/g)),
};
const base = Object.fromEntries(Object.keys(M).map(k => [k, K[k].def])), draw = t => { kit.setTaste({ ...base, ...t }); return pick.map(render).join('\n'); };
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '过' : '没过'} ${t}`); };
const d0 = draw({});
for (const k of Object.keys(M)) {
  const lo = M[k](draw({ [k]: K[k].min })), mid = M[k](d0), hi = M[k](draw({ [k]: K[k].max }));
  const ok = K[k].min === K[k].def ? mid === lo && hi > mid : lo < mid && mid < hi;
  say(ok, `${k}(${K[k].zh}):${lo.toFixed(2)} / ${mid.toFixed(2)} / ${hi.toFixed(2)}`);
}
draw({ colour: K.colour.max }); say(kit.C.blue === accent, '强调色不跟着变'); say(draw({ nonsense: 9 }) === d0, '不认识的量:图不变');
kit.setTaste(base); const lib = join(HERE, '..', '..', `${THEME}-design`, 'templates', 'diagrams');
say(pick.every(f => render(f) === readFileSync(join(lib, f.name + '.svg'), 'utf8')), '默认值 = 图例库,逐字节相同');
console.log(bad ? `${bad} 条没过` : `全过(${pick.length} 张图,${THEME})`); process.exit(bad ? 1 : 0);
