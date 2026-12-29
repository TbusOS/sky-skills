/* apple-design / anthropic-design · taste-profile.js — 图例的口味参数表,给 design-taste 的共用引擎读。
 *
 * 学口味的规则在 skills/design-taste/assets/taste-core.js。这个文件只说:画图时有哪几个量因人而异、
 * 默认值和范围、人说哪些话会动它们、算出来的值怎么交出去。
 *
 * 九个量分两种:
 *   工具包自己照着画(scripts/check_taste.mjs 逐个验,改了必须真的变):
 *     colour labelSize lineWeight round depth      → figkit.mjs 的 setTaste()
 *   给模型看的,动笔前读,画的时候自己掌握:
 *     hues air words thing
 *
 * 不在表里的不因人而调:强调色只有一处、标题写结论、数要算出来、小字对比度 ≥ 4.5。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FigureTasteProfile = factory();
})(this, function () {
  'use strict';

  var KNOBS = {
    colour:     { def: 1,    min: 0.3,  max: 1.6, step: 0.15, zh: '分类色浓淡', en: 'strength of the colours' },
    labelSize:  { def: 12.5, min: 12.5, max: 15,  step: 0.5,  zh: '图里最小的字', en: 'smallest text in a figure' },
    lineWeight: { def: 1,    min: 0.75, max: 1.7, step: 0.12, zh: '线的粗细', en: 'line weight' },
    round:      { def: 1,    min: 0,    max: 1.5, step: 0.2,  zh: '圆角', en: 'corner rounding' },
    depth:      { def: 1,    min: 0,    max: 2.2, step: 0.3,  zh: '影子', en: 'shadow depth' },
    hues:       { def: 4,    min: 2,    max: 6,   step: 1,    zh: '一张图最多几种分类色', en: 'most colours in one figure', int: true },
    air:        { def: 1,    min: 0.75, max: 1.4, step: 0.09, zh: '留白', en: 'empty space' },
    words:      { def: 1,    min: 0.4,  max: 1.6, step: 0.15, zh: '图里的字多少', en: 'amount of text in the figure' },
    thing:      { def: 0.7,  min: 0,    max: 1,   step: 0.12, zh: '画成东西(大)还是画成框图(小)', en: 'draw the thing itself (high) or boxes and lines (low)' }
  };

  var LEXICON = [
    { re: '太艳|太浓|颜色太重|刺眼|饱和|garish|too saturated|too vivid', dir: { colour: -1 } },
    { re: '太灰|太淡|发灰|没颜色|多一点颜色|颜色太少|寡淡|washed out|too grey|too gray|more colou?r|too pale', dir: { colour: 1, hues: 1 } },
    { re: '颜色太多|太花|花哨|too many colou?rs|too colou?rful|rainbow', dir: { hues: -1 } },
    { re: '字太小|看不清字|字看不清|text too small|labels? too small|too small to read', dir: { labelSize: 1 } },
    { re: '字太大|text too big|labels? too big', dir: { labelSize: -1 } },
    { re: '线太细|太单薄|太弱|lines? too thin|too faint', dir: { lineWeight: 1 } },
    { re: '线太粗|太笨重|太重|lines? too thick|too heavy', dir: { lineWeight: -1 } },
    { re: '太圆|圆角太大|太幼稚|too round|childish', dir: { round: -1 } },
    { re: '太硬|太方|太尖|too sharp|too boxy', dir: { round: 1 } },
    { re: '太平|没层次|扁|too flat', dir: { depth: 1 } },
    { re: '影子太重|太浮|脏|shadow too heavy|muddy', dir: { depth: -1 } },
    { re: '太密|太满|拥挤|太挤|密密麻麻|too dense|cluttered|crowded|too busy', dir: { air: 1, words: -1 } },
    { re: '太空|太稀|太疏|空荡|too sparse|too empty', dir: { air: -1 } },
    { re: '字太多|太啰嗦|说明太多|too wordy|too much text', dir: { words: -1 } },
    { re: '看不懂|没解释|缺说明|要多写点|need more labels|unexplained|not clear', dir: { words: 1 } },
    { re: '像\\s*ppt|幻灯片|全是框|都是方框|太抽象|没有画面|像模板|looks? like (a )?slides?|just boxes|too abstract|template', dir: { thing: 1 } },
    { re: '太卡通|太花俏|像插画|正式一点|画个框图就行|too cartoon|too illustrative|keep it schematic', dir: { thing: -1 } }
  ];

  var SHARED = { labelSize: 'labelSize', colorBudget: 'hues', whitespace: 'air' };

  // 参考图里能老实换算的只有两样:留白比例、颜色数
  function fromMeasure(m) {
    var out = {};
    if (m.whitespace != null) { var w = Math.max(0.25, Math.min(0.75, m.whitespace)); out.air = Math.round((KNOBS.air.min + (w - 0.25) / 0.5 * (KNOBS.air.max - KNOBS.air.min)) * 100) / 100; }
    if (m.colours != null) out.hues = Math.max(KNOBS.hues.min, Math.min(KNOBS.hues.max, Math.round(m.colours)));
    return out;
  }

  function apply(t) {
    var k = t.knobs;
    return {
      kit: { colour: k.colour, labelSize: k.labelSize, lineWeight: k.lineWeight, round: k.round, depth: k.depth },
      guide: { hues: k.hues, air: k.air, words: k.words, thing: k.thing }
    };
  }

  /** 把给模型看的四个量说成话:偏离默认才说,没偏就不啰嗦。 */
  function sentences(g) {
    var s = [];
    s.push('最多用 ' + g.hues + ' 种分类色' + (g.hues <= 3 ? ',分不过来就合并类别' : ''));
    if (g.air > 1.06) s.push('留白比默认多一成以上:宁可拆成两张,也不要挤');
    if (g.air < 0.94) s.push('可以排得比默认紧,同一张里多放一点信息');
    if (g.words < 0.9) s.push('图里的字比默认少:能靠形状看出来的就不写,说明挪到图注');
    if (g.words > 1.1) s.push('图里多写几处引线说明,名词第一次出现要解释');
    if (g.thing > 0.76) s.push('先想它长什么样,画成那个东西;实在没有形状的才用框');
    if (g.thing < 0.6) s.push('画成干净的框图和线,少用场景和小人');
    return s;
  }

  function make(style) {
    return {
      style: style, KNOBS: KNOBS, CATS: {}, LEXICON: LEXICON, shared: SHARED,
      // 产品和结构 · 代码和架构 · 数据和汇报 · 宣传
      SCENES: ['product', 'system', 'data', 'promo'],
      abSkip: ['hues', 'air', 'words', 'thing'],
      fromMeasure: fromMeasure, apply: apply, sentences: sentences,
      describe: function (a) {
        return ['draw with:',
          '  redraw a library figure   node skills/' + style + '-design/scripts/build_figures.mjs --out <dir> --taste [--scene=product|system|data|promo] <name>',
          "  in your own script        setTaste(" + JSON.stringify(a.kit) + ')   // scripts/figkit.mjs',
          '  before you start drawing:'].concat(sentences(a.guide).map(function (x) { return '    · ' + x; }));
      }
    };
  }

  var P = make('apple'); P.make = make; return P;
});
