/* overprint-design · taste-profile.js — 套印风格交给共用口味引擎的那张表。
 *
 * 学习规则在 skills/design-taste/assets/taste-core.js,所有风格共用。这里只写套印自己的:
 * 有哪些旋钮、默认值和范围、读者说什么话会拧动它、哪几个是各风格共用的旋钮、算出来的值怎么交给页面。
 *
 * 只有「放开」的东西才是旋钮:行宽、段距、页边宽、每节几张图、网点粗细、节间留白、表格行高、
 * 图里字号、上版动画快慢;以及标题字重、首屏大数字要不要、出处摊开还是收起、动画开不开。
 * 「定死」的不在这里,怎么学也不会变:墨 / 靛 / 朱三色各自的意思和叠印出的紫、不加第四种彩色、
 * 深色另画不反相、标记的形状和含义、朱实地上不压字、图里的数由代码算、不用手绘感。
 * 所以共用旋钮里的「颜色数」这里不接 —— 别的风格里读者嫌「太素」,不会让套印多出一种颜色。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OverprintTasteProfile = factory();
})(this, function () {
  'use strict';

  var KNOBS = {
    measure:    { def: 36,  min: 30,  max: 44,  step: 2,    zh: '正文行宽(一行大约几个字)', en: 'line length (characters per line)', int: true },
    paraGap:    { def: 1,   min: 0.6, max: 1.6, step: 0.15, zh: '段间距(大=疏)', en: 'paragraph gap (big = airy)' },
    noteWidth:  { def: 300, min: 220, max: 360, step: 20,   zh: '页边注宽度', en: 'margin-note width', int: true },
    figsPerSec: { def: 2,   min: 1,   max: 4,   step: 1,    zh: '一节放几张图', en: 'figures per section', int: true },
    dotPitch:   { def: 5,   min: 3.5, max: 8,   step: 0.5,  zh: '网点间距(大=粗网)', en: 'halftone pitch (big = coarse)' },
    whitespace: { def: 1,   min: 0.6, max: 1.5, step: 0.1,  zh: '节与节之间的留白(倍数)', en: 'space between sections (×)' },
    rowPad:     { def: 10,  min: 6,   max: 16,  step: 1.5,  zh: '表格行高(上下留多少)', en: 'table row padding', int: true },
    labelSize:  { def: 13,  min: 12,  max: 17,  step: 1,    zh: '图中字号', en: 'label size in figures', int: true },
    pace:       { def: 1,   min: 0.5, max: 2,   step: 0.15, zh: '上版动画节奏(大=慢)', en: 'print-in pace (big = slow)' }
  };
  var CATS = {
    theme:  { def: 'auto', values: ['light', 'dark', 'auto'], zh: '主题', en: 'theme' },
    title:  { def: 'black', values: ['black', 'bold'], zh: '标题字重(black = 900,bold = 700)', en: 'heading weight' },
    kpi:    { def: 'on', values: ['on', 'off'], zh: '首屏大数字那一排', en: 'first-screen number row' },
    notes:  { def: 'margin', values: ['margin', 'folded'], zh: '出处摊在页边还是收起', en: 'sources in the margin or folded' },
    motion: { def: 'on', values: ['on', 'off'], zh: '上版动画', en: 'print-in animation' }
  };

  // 读者(或评审)说的话 → 旋钮往哪边动。中文英文都认;命中几条算几条。
  var LEXICON = [
    { re: '太密|太满|拥挤|太挤|密密麻麻|too dense|cluttered|crowded|too busy|busy', dir: { whitespace: 1, paraGap: 1, rowPad: 1, figsPerSec: -1 } },
    { re: '太空|太稀|太疏|空荡|too sparse|too empty|bare', dir: { whitespace: -1, paraGap: -1, rowPad: -1 } },
    { re: '行太长|一行太长|太宽|读着累|line too long|too wide', dir: { measure: -1 } },
    { re: '行太短|太窄|老换行|line too short|too narrow', dir: { measure: 1 } },
    { re: '图太多|图太密|全是图|too many (figures|charts)', dir: { figsPerSec: -1 } },
    { re: '图太少|多放图|多用图|字太多|全是字|more (figures|charts)|wall of text', dir: { figsPerSec: 1 } },
    { re: '网点太粗|网太粗|点太大|coarse dots|dots too big', dir: { dotPitch: -1 } },
    { re: '网点太细|网点看不出|糊成一片|像灰底|dots too fine|looks gr[ae]y', dir: { dotPitch: 1 } },
    { re: '表太挤|表格太挤|行太矮|table too tight|rows too tight', dir: { rowPad: 1 } },
    { re: '表太松|表格太长|行太高|table too loose|rows too tall', dir: { rowPad: -1 } },
    { re: '出处太挤|页边太窄|注太窄|margin too narrow', dir: { noteWidth: 1 } },
    { re: '页边太宽|正文被挤|margin too wide', dir: { noteWidth: -1 } },
    { re: '字太小|字看不清|too small text|text too small|labels? too small', dir: { labelSize: 1 } },
    { re: '字太大|text too big|labels? too big', dir: { labelSize: -1 } },
    { re: '太快|看不过来|too fast|too quick', dir: { pace: 1 } },
    { re: '太慢|拖沓|too slow|drags', dir: { pace: -1 } },
    { re: '深色|暗色|夜间|黑底|dark mode|dark theme', cat: { theme: 'dark' } },
    { re: '浅色|亮色|白天|light mode|light theme', cat: { theme: 'light' } },
    { re: '标题太重|标题太黑|标题太粗|heading too heavy|title too heavy', cat: { title: 'bold' } },
    { re: '标题太轻|标题不醒目|heading too light|title too light', cat: { title: 'black' } },
    { re: '不要大数字|大数字没用|去掉大数字|no big numbers|drop the kpi', cat: { kpi: 'off' } },
    { re: '(?<![不别])要大数字|加大数字|(?<!no )big numbers|kpi row', cat: { kpi: 'on' } },
    { re: '出处收起|出处太抢|页边太乱|fold the (sources|notes)|hide the (sources|notes)', cat: { notes: 'folded' } },
    { re: '出处摊开|出处放页边|show the (sources|notes)|notes in the margin', cat: { notes: 'margin' } },
    { re: '不要动画|别动|关掉动画|晃眼|no animation|stop the animation', cat: { motion: 'off' } },
    { re: '(?<![不别])要动画|打开动画|with animation', cat: { motion: 'on' } }
  ];

  // 套印的哪个旋钮是共用旋钮(design-taste/assets/shared.js)。颜色数故意不接,理由见文件头。
  var SHARED = { labelSize: 'labelSize', whitespace: 'whitespace', pace: 'pace', theme: 'theme' };

  // 总结的几种场景。各自记各自的口味:会议纪要想紧一点,不该把供应商对比也带紧。
  var SCENES = [
    { id: 'minutes',   zh: '会议纪要', en: 'meeting minutes' },
    { id: 'suppliers', zh: '供应商对比', en: 'supplier comparison' },
    { id: 'research',  zh: '调研总结', en: 'research summary' },
    { id: 'stage',     zh: '阶段总结', en: 'stage review' },
    { id: 'interview', zh: '访谈总结', en: 'interview summary' },
    { id: 'phone',     zh: '手机上看', en: 'read on a phone' }
  ];

  // 从读者喜欢的参考图里只学得到一样:留多少白。颜色数学不了,套印的颜色是定死的。
  // measure.mjs 量出的留白是 0–1 的比例,这里换成节间留白的倍数:四成五留白算 1 倍。
  function fromMeasure(m) {
    var out = {};
    if (m.whitespace != null) out.whitespace = Math.max(0.6, Math.min(1.5, Math.round(m.whitespace / 0.45 * 100) / 100));
    return out;
  }

  // 交给页面和图的东西。css 是一组 --op- 变量,写在 :root 或某个容器上;
  // plate 交给图法库(网点间距、图里最小字号);layout 是写内容时照着办的,不是样式。
  function apply(t) {
    var k = t.knobs, c = t.cats;
    return {
      css: {
        '--op-measure': k.measure + 'em',
        '--op-para-gap': k.paraGap + 'em',
        '--op-note-w': k.noteWidth + 'px',
        '--op-sec-space': String(k.whitespace),
        '--op-row-pad': k.rowPad + 'px',
        '--op-title-weight': c.title === 'bold' ? '700' : '900',
        '--op-pace': String(k.pace)
      },
      plate: { dotPitch: k.dotPitch, labelSize: k.labelSize },
      layout: { figsPerSection: k.figsPerSec, kpiRow: c.kpi === 'on', notes: c.notes, motion: c.motion === 'on' },
      prefer: { theme: c.theme }
    };
  }

  function cssText(css) {
    return Object.keys(css).map(function (name) { return name + ':' + css[name]; }).join(';');
  }

  // `design-taste/scripts/taste.mjs --style=overprint suggest` 打印的内容。
  function describe(a, req, flags) {
    if (flags.css) return [':root{' + cssText(a.css) + '}'];
    if (flags.js) return ['Plate.chart(spec, ' + JSON.stringify(a.plate) + ')'];
    return ['build with:',
      '  css         :root{' + cssText(a.css) + '}',
      '  plate.js    ' + JSON.stringify(a.plate),
      '  layout      about ' + a.layout.figsPerSection + ' figure(s) per section · number row ' + (a.layout.kpiRow ? 'on' : 'off') + ' · sources ' + a.layout.notes + ' · print-in animation ' + (a.layout.motion ? 'on' : 'off'),
      '  prefers     theme ' + a.prefer.theme];
  }

  return { style: 'overprint', KNOBS: KNOBS, CATS: CATS, LEXICON: LEXICON, shared: SHARED, SCENES: SCENES,
    // 并排放两张静止的图看不出来的旋钮,不拿去问「A 还是 B」
    abSkip: ['figsPerSec', 'pace', 'whitespace'],
    fromMeasure: fromMeasure, apply: apply, describe: describe };
});
