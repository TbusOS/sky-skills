/* riso-brief-design · taste-lab.js — 展示页上的口味实验室。
 *
 * 和命令行(skills/design-taste/scripts/taste.mjs --style=riso-brief)用的是同一个学习引擎
 * (taste-core.js)和同一张参数表(taste-profile.js),只是记录存在浏览器的 localStorage 里。
 * 每一题左右两张小样只差一个量;小样是真的页面片段(同一份 riso-brief.css)加一张真的图
 * (图法库现场画),不是另画的示意。
 *
 * 页面上要有这些 id:taste-q taste-a taste-b taste-say taste-say-go taste-heard taste-knobs
 * taste-log taste-export taste-reset;可选:taste-mine(按现在的口味排的一张小样,右下角带小印)、
 * taste-apply(把整页按现在的口味重排)、taste-undo(整页恢复默认)。
 * 依赖(按这个顺序加载):riso.js、figs-*.js、page.js、design-taste 的 shared.js / taste-core.js /
 * provenance.js、taste-profile.js。
 */
(function () {
  'use strict';
  var d = document, $ = function (id) { return d.getElementById(id); };
  if (!$('taste-q') || !window.TasteCore || !window.RisoBriefTasteProfile || !window.Riso) return;
  var T = TasteCore.create(RisoBriefTasteProfile), R = window.Riso, KEY = 'riso-brief-taste-log';
  var zh = function () { return d.documentElement.getAttribute('data-lang') !== 'en'; };
  var ev; try { ev = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { ev = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ev)); } catch (e) { /* 隐私模式下不存 */ } }

  // 小样里的那张图:一笔报价里有几项是口头的。数是编的,和示范页同一套。
  var SPEC = { type: 'hardness', unit: '元 / 台', items: [
    { name: '电芯', value: 1180, grade: 'self' }, { name: '逆变和主板', value: 520, grade: 'doc' },
    { name: '外壳和结构件', value: 260, grade: 'doc' }, { name: '包装和认证', value: 90, grade: 'infer' }] };

  // 一张小样:首屏答案句 + 一段正文 + 一块淡色底 + 一张图。k 是八个量的值。
  function sample(k, tag) {
    var a = T.apply({ knobs: k, cats: {} }), css = Object.keys(a.css).map(function (p) { return p + ':' + a.css[p]; }).join(';');
    var fig = R.chart(SPEC, a.figure);
    return '<span class="rb-scope rb-lab-s" style="' + css + '">' +
      '<span class="rb-lab-ans">先和<mark>榆木</mark>谈，</span>' +
      '<span class="rb-lab-p">四家报价里只有榆木落在每台 2,205 元的上限附近。它的电芯价是销售口头报的，书面报价 1 月 8 日才到，到之前这个第一名只能先照着做。</span>' +
      '<span class="rb-lab-row"><span class="rb-lab-note"><b>要记住</b>口头的价不进合同，下单前要换成书面的。</span>' +
      R.svg(fig.narrow, { id: 'lab-' + tag, label: '小样里的图：四项成本各有多硬' }) + '</span></span>';
  }
  function fit() {
    // 宽屏:小样按 760px 宽排,再整体缩到按钮的宽度(字和图一起缩,比例不变)。
    // 窄屏(按钮不到 560px)不缩:缩到手机宽度时图里的字只剩 5px,读不出来,两张也比不出差别。
    // 改成按按钮的宽度直接排,答案句和留白换一套小的(.is-narrow),量的比例照旧
    Array.prototype.forEach.call(d.querySelectorAll('.rb-lab-s'), function (s) {
      var w = s.parentNode.clientWidth - 2; if (w <= 0) return;
      var narrow = w < 560;
      s.classList.toggle('is-narrow', narrow);
      s.style.width = narrow ? w + 'px' : '';
      s.style.zoom = narrow ? '' : Math.min(1, w / 760).toFixed(3);
    });
  }
  var fmt = function (v) { return Math.round(v * 1000) / 1000; };
  var q, applied = false;

  function render() {
    var t = T.estimate(ev);
    q = T.ab(ev);
    var lab = zh() ? q.label.zh : q.label.en;
    $('taste-q').textContent = zh() ? '这一题只改「' + lab + '」。你更愿意读哪一张？' : 'Only "' + lab + '" differs. Which would you rather read?';
    $('taste-say').placeholder = zh() ? '说一句，比如：太密了，图里的字太小' : 'say something, e.g. too dense, labels too small';
    $('taste-a').innerHTML = sample(q.a, 'a') + '<span class="rb-lab-k">A · ' + fmt(q.values[0]) + '</span>';
    $('taste-b').innerHTML = sample(q.b, 'b') + '<span class="rb-lab-k">B · ' + fmt(q.values[1]) + '</span>';
    var out = '';
    for (var key in T.KNOBS) {
      var K = T.KNOBS[key], v = t.knobs[key], pct = function (x) { return ((x - K.min) / (K.max - K.min) * 100).toFixed(1) + '%'; };
      out += '<div class="rb-lab-knob"' + (v !== K.def ? ' data-moved' : '') + '><span>' + (zh() ? K.zh : K.en) + '</span><span class="bar"><i style="left:' + pct(K.def) + '"></i><b style="left:' + pct(v) + '"></b></span><output>' + fmt(v) + '</output></div>';
    }
    for (var c in T.CATS) out += '<div class="rb-lab-knob"' + (t.cats[c] !== T.CATS[c].def ? ' data-moved' : '') + '><span>' + (zh() ? T.CATS[c].zh : T.CATS[c].en) + '</span><span></span><output>' + t.cats[c] + '</output></div>';
    $('taste-knobs').innerHTML = out;
    var lines = ev.slice(-6).reverse().map(function (e) {
      var k0 = e.knobs && Object.keys(e.knobs)[0];
      var what = e.kind === 'pick' ? k0 + ' → ' + e.knobs[k0] : e.kind === 'say' ? '「' + e.note + '」' : e.kind;
      return String(e.ts).slice(11, 19) + '  ' + e.kind + '  ' + what;
    });
    $('taste-log').textContent = lines.length ? lines.join('\n') : (zh() ? '还没有记录。选一张试试。' : 'Nothing yet. Pick one.');
    // 按现在的口味排的一张小样,带小印:点开能看到每个量是被哪几次选择挪动的
    var mine = $('taste-mine');
    if (mine) {
      mine.innerHTML = sample(t.knobs, 'mine');
      if (window.TasteProvenance) TasteProvenance.mark(mine, T.explain(t), { lang: zh() ? 'zh' : 'en', stamp: T.stampOf(t) });
    }
    if (applied) applyPage(t);
    fit();
  }
  // 把整页按现在的口味重排;页面上每张图右下角盖一个小印
  function applyPage(t) {
    if (!window.RisoPage) return;
    RisoPage.applyTaste(T.apply(t).page);
    if (window.TasteProvenance) Array.prototype.forEach.call(d.querySelectorAll('.rb-figure'), function (f) {
      TasteProvenance.mark(f, T.explain(t), { lang: zh() ? 'zh' : 'en', stamp: T.stampOf(t) });
    });
  }
  function pick(win) {
    ev.push(Object.assign({ ts: new Date().toISOString() }, T.pick(q.knob, q.values[win], q.values[1 - win], 'lab')));
    save(); render();
  }
  $('taste-a').addEventListener('click', function () { pick(0); });
  $('taste-b').addEventListener('click', function () { pick(1); });
  function say() {
    var inp = $('taste-say'), e = T.say(inp.value), heard = $('taste-heard');
    if (!Object.keys(e.dir).length && !Object.keys(e.cat).length) { heard.textContent = zh() ? '这句里没有认得的说法，没记。' : 'No words it knows in that; nothing recorded.'; return; }
    ev.push(Object.assign({ ts: new Date().toISOString() }, e)); save();
    var moved = Object.keys(e.dir).map(function (k) { return (zh() ? T.KNOBS[k].zh : T.KNOBS[k].en) + (e.dir[k] > 0 ? ' ↑' : ' ↓'); })
      .concat(Object.keys(e.cat).map(function (k) { return (zh() ? T.CATS[k].zh : T.CATS[k].en) + ' = ' + e.cat[k]; }));
    heard.textContent = (zh() ? '听到：' : 'Heard: ') + e.hits.join('、') + ' → ' + moved.join('，');
    inp.value = ''; render();
  }
  $('taste-say-go').addEventListener('click', say);
  $('taste-say').addEventListener('keydown', function (e) { if (e.key === 'Enter') say(); });
  $('taste-export').addEventListener('click', function () {
    var blob = new Blob([ev.map(function (e) { return JSON.stringify(e); }).join('\n') + '\n'], { type: 'application/x-ndjson' });
    var a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'riso-brief-taste.jsonl'; a.click();
  });
  $('taste-reset').addEventListener('click', function () { ev = []; save(); $('taste-heard').textContent = ''; render(); });
  // 套口味之前记下页面原来的主题和出处摆法,「恢复默认」时原样放回去。以前撤销时传 theme:'auto',
  // applyTaste 只认 dark / light,强制过的深色就一直留着(评审 A-s12)
  var before = null;
  function snapshot() { var r = d.documentElement; return { theme: r.getAttribute('data-theme'), notes: r.getAttribute('data-notes') }; }
  function restore(s) { var r = d.documentElement; ['theme', 'notes'].forEach(function (k) { if (s[k] == null) r.removeAttribute('data-' + k); else r.setAttribute('data-' + k, s[k]); }); }
  if ($('taste-apply')) $('taste-apply').addEventListener('click', function () { if (!applied) before = snapshot(); applied = true; d.documentElement.setAttribute('data-taste-on', ''); render(); });
  if ($('taste-undo')) $('taste-undo').addEventListener('click', function () {
    applied = false; d.documentElement.removeAttribute('data-taste-on');
    var def = {}; for (var k in T.KNOBS) def[k] = T.KNOBS[k].def;
    if (window.RisoPage) RisoPage.applyTaste(T.apply({ knobs: def, cats: { theme: 'auto', noteMode: 'margin' } }).page);
    if (before) { restore(before); before = null; }
    Array.prototype.forEach.call(d.querySelectorAll('.rb-figure .tp-seal, .rb-figure .tp-pop'), function (n) { n.remove(); });
  });
  Array.prototype.forEach.call(d.querySelectorAll('[data-rb-lang]'), function (b) { b.addEventListener('click', function () { setTimeout(render, 0); }); });
  addEventListener('resize', fit);
  window.RisoLab = { engine: T, events: function () { return ev; }, render: render };
  render();
})();
