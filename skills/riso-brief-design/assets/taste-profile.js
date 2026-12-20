/* riso-brief-design · taste-profile.js — Riso Brief 的口味参数表,给 design-taste 的共用引擎读。
 *
 * 学口味的规则在 skills/design-taste/assets/taste-core.js(各风格共用)。这个文件只是一张表:
 * 一页总结有哪几个量可以因人而调、默认值和范围、读者说哪些话会动它们、哪几个是各风格通用的、
 * 估出来的值怎么交给页面和图。
 *
 * 每个量都落在一处真的会变的地方(scripts/check_taste.mjs 逐个验:改一个值,渲染结果必须变):
 *   air answerScale measure bodySize inkLoad pace  → riso-brief.css 第 1 段的 CSS 变量
 *   labelSize barWeight                            → 图法库 Riso.chart(spec, { label, weight }),图重画
 *   noteMode theme                                 → <html data-notes> / <html data-theme>
 *
 * 不在表里的(颜色的含义、出处六档的长相、首屏的顺序)是这个风格定死的,不因人而调。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RisoBriefTasteProfile = factory();
})(this, function () {
  'use strict';

  var KNOBS = {
    air:         { def: 1,  min: 0.78, max: 1.3,  step: 0.07, zh: '留白(节距、段距)', en: 'air between blocks' },
    answerScale: { def: 1,  min: 0.7,  max: 1.12, step: 0.07, zh: '首屏答案句大小', en: 'size of the answer line' },
    measure:     { def: 34, min: 28,   max: 40,   step: 2,    zh: '正文一行几个字', en: 'characters per line', int: true },
    bodySize:    { def: 17, min: 15,   max: 20,   step: 0.5,  zh: '正文字号', en: 'body text size' },
    labelSize:   { def: 13, min: 11.5, max: 16,   step: 0.5,  zh: '图中字号', en: 'label size in figures' },
    barWeight:   { def: 1,  min: 0.7,  max: 1.4,  step: 0.1,  zh: '图里色块粗细', en: 'weight of bars in figures' },
    inkLoad:     { def: 1,  min: 0.5,  max: 1.8,  step: 0.18, zh: '淡色底的浓淡', en: 'strength of tinted grounds' },
    pace:        { def: 1,  min: 0.4,  max: 2,    step: 0.2,  zh: '动画节奏(大=慢)', en: 'animation pace (big = slow)' }
  };
  var CATS = {
    theme: { def: 'auto', values: ['light', 'dark', 'auto'], zh: '主题', en: 'theme' },
    noteMode: { def: 'margin', values: ['margin', 'inline', 'off'], zh: '出处放哪(页边 / 段落下面 / 收起)', en: 'where sources sit (margin / under the paragraph / folded)' }
  };
  // 读者(或评审)会说的话 → 哪个量往哪边动。中英文都认;每条命中的都算。
  var LEXICON = [
    { re: '太密|太满|拥挤|太挤|密密麻麻|喘不过气|too dense|cluttered|crowded|too busy|busy', dir: { air: 1 } },
    { re: '太空|太稀|太疏|空荡|太松|翻太久|要翻很久|too sparse|too empty|bare|too much scrolling', dir: { air: -1 } },
    { re: '标题太大|答案太大|首屏太大|太吵|太抢|headline too big|too loud|shouty', dir: { answerScale: -1 } },
    { re: '标题太小|答案不够大|不够醒目|看不到结论|headline too small|not bold enough', dir: { answerScale: 1 } },
    { re: '一行太长|行太长|读着累|lines? too long|too wide to read', dir: { measure: -1 } },
    { re: '一行太短|行太短|太窄|lines? too short|too narrow', dir: { measure: 1 } },
    { re: '正文太小|正文字太小|body text too small|text too small to read', dir: { bodySize: 1 } },
    { re: '正文太大|正文字太大|body text too big', dir: { bodySize: -1 } },
    { re: '字太小|字看不清|图里的字太小|too small text|text too small|labels? too small', dir: { labelSize: 1, bodySize: 1 } },
    { re: '字太大|图里的字太大|text too big|labels? too big', dir: { labelSize: -1 } },
    { re: '条太粗|色块太重|图太重|太笨重|bars? too thick|too chunky|too heavy', dir: { barWeight: -1 } },
    { re: '条太细|图太轻|太单薄|bars? too thin|too thin|too weak', dir: { barWeight: 1 } },
    { re: '底色太重|太艳|太花|刺眼|颜色太多|花哨|too saturated|too colou?rful|too many colou?rs|garish', dir: { inkLoad: -1 } },
    { re: '太素|太淡|单调|颜色太少|没颜色|发灰|看不出重点|dull|too plain|monotone|washed out|too pale|more colou?r', dir: { inkLoad: 1 } },
    { re: '太快|看不过来|too fast|too quick', dir: { pace: 1 } },
    { re: '太慢|拖沓|别动|不要动画|too slow|drags|no animation', dir: { pace: -1 } },
    { re: '深色|暗色|夜间|黑底|dark mode|dark theme', cat: { theme: 'dark' } },
    { re: '浅色|亮色|白天|light mode|light theme', cat: { theme: 'light' } },
    { re: '出处太碍事|页边太乱|旁边的小字太多|notes? in the way|margin too busy', cat: { noteMode: 'off' } },
    { re: '出处找不到|出处太远|来回找|看不到出处|can.?t find the source|sources? too far', cat: { noteMode: 'inline' } }
  ];

  // 哪几个量是各风格通用的(design-taste/assets/shared.js)。
  // 「颜色数」不接:这里一种颜色就是一种意思(我方 / 对方 / 待定 / 已定),少一种就少一种意思,不是口味。
  var SHARED = { labelSize: 'labelSize', whitespace: 'air', pace: 'pace', theme: 'theme' };

  // 从读者喜欢的参考图量出来的东西里,只有留白能老实地对应过来:
  // 参考图的留白比例 0.25–0.7 线性对到 air 的范围。
  function fromMeasure(m) {
    var out = {};
    if (m.whitespace != null) {
      var w = Math.max(0.25, Math.min(0.7, m.whitespace));
      out.air = Math.round((KNOBS.air.min + (w - 0.25) / 0.45 * (KNOBS.air.max - KNOBS.air.min)) * 100) / 100;
    }
    return out;
  }

  // 估出来的值怎么交出去。page 那一份可以原样喂给三处:
  //   node scripts/build_summary.mjs <页面目录> --taste='<page 的 JSON>'
  //   RisoPage.applyTaste(page)                      (页面上现场改)
  //   <body data-taste='<page 的 JSON>'>             (页面打开时自己套上)
  function apply(t) {
    var k = t.knobs, c = t.cats || {};
    return {
      css: { '--rb-air': k.air, '--rb-answer-scale': k.answerScale, '--rb-measure': k.measure + 'em', '--rb-body': k.bodySize + 'px', '--rb-tint-k': k.inkLoad, '--rb-pace': k.pace },
      figure: { label: k.labelSize, weight: k.barWeight },
      page: { air: k.air, answerScale: k.answerScale, measure: k.measure, bodySize: k.bodySize, labelSize: k.labelSize, barWeight: k.barWeight, inkLoad: k.inkLoad, pace: k.pace, noteMode: c.noteMode, theme: c.theme },
      prefer: c
    };
  }

  function cssText(css) { return ':root{' + Object.keys(css).map(function (p) { return p + ':' + css[p]; }).join(';') + '}'; }

  // `design-taste/scripts/taste.mjs --style=riso-brief suggest` 打印的内容。
  function describe(a, req, flags) {
    if (flags.css) return [cssText(a.css)];
    if (flags.js) return ['RisoPage.applyTaste(' + JSON.stringify(a.page) + ')', 'Riso.chart(spec, ' + JSON.stringify(a.figure) + ')'];
    return ['build with:',
      "  page        node skills/riso-brief-design/scripts/build_summary.mjs <page-dir> --taste='" + JSON.stringify(a.page) + "'",
      '  css         ' + cssText(a.css),
      '  figures     Riso.chart(spec, ' + JSON.stringify(a.figure) + ')',
      '  layout      air × ' + a.page.air + ' · answer line × ' + a.page.answerScale + ' · ' + a.page.measure + ' characters per line · body ' + a.page.bodySize + 'px · figure labels ' + a.page.labelSize + 'px · animation × ' + a.page.pace,
      '  prefers     theme ' + a.prefer.theme + ' · sources ' + a.prefer.noteMode];
  }

  return { style: 'riso-brief', KNOBS: KNOBS, CATS: CATS, LEXICON: LEXICON, shared: SHARED, SCENES: ['minutes', 'compare', 'report', 'progress'],
    // 两张静止的小样比不出动画快慢
    abSkip: ['pace'],
    fromMeasure: fromMeasure, apply: apply, describe: describe, cssText: cssText };
});
