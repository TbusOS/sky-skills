/* riso-brief-design · page.js — 页面上会动的那几样:深浅色、中英文、出处角标和页边注、目录跟着滚动亮、口味参数。
 * 没有它页面也读得通(出处在宽屏上本来就排在页边);它只是让「点一下角标看出处」和「按读的人的口味调」能用。
 */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
  function save(k, v) { try { localStorage.setItem('riso-brief-' + k, v); } catch (e) {} }

  // ── 深浅色、中英文 ──
  function isDark() { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function setTheme(t) { root.setAttribute('data-theme', t); save('theme', t); }
  $$('[data-rb-theme]').forEach(function (b) { b.addEventListener('click', function () { setTheme(isDark() ? 'light' : 'dark'); }); });
  $$('[data-rb-lang]').forEach(function (b) { b.addEventListener('click', function () { var l = root.getAttribute('data-lang') === 'en' ? 'zh' : 'en'; root.setAttribute('data-lang', l); save('lang', l); }); });

  // 画像里每条后面的小圆点:停上去或点一下,看这一条是谁说的
  var tip = null;
  function showTip(el) {
    var text = el.getAttribute('data-tip') || el.getAttribute('title');
    if (!text) return;
    if (el.hasAttribute('title')) { el.setAttribute('data-tip', text); el.removeAttribute('title'); }
    if (!tip) { tip = d.createElement('div'); tip.className = 'rb-tip'; tip.setAttribute('role', 'tooltip'); d.body.appendChild(tip); }
    tip.textContent = text; tip.hidden = false;
    var r = el.getBoundingClientRect(), w = Math.min(280, innerWidth - 24);
    tip.style.maxWidth = w + 'px';
    var tw = tip.offsetWidth, x = Math.max(12, Math.min(innerWidth - tw - 12, r.left + r.width / 2 - tw / 2));
    tip.style.left = x + scrollX + 'px'; tip.style.top = r.top + scrollY - tip.offsetHeight - 8 + 'px';
  }
  function hideTip() { if (tip) tip.hidden = true; }
  // ── 出处:角标和页边注互相点亮;窄屏点角标在段落下面展开 ──
  $$('button.rb-ref[data-src]').forEach(function (b) {
    var note = d.getElementById(b.getAttribute('aria-controls'));
    if (!note) return;
    function on(v) {
      b.classList.toggle('is-on', v); note.classList.toggle('is-on', v);
      // 出处没摆在页边(窄屏,或者角标在表格、卡片里)时,停上去先用小黑条给看一眼
      if (v && !note.offsetParent) { b.setAttribute('data-tip', note.textContent.replace(/^\d+/, '').trim()); showTip(b); } else hideTip();
    }
    b.addEventListener('mouseenter', function () { on(true); }); b.addEventListener('mouseleave', function () { on(false); });
    b.addEventListener('focus', function () { on(true); }); b.addEventListener('blur', function () { on(false); });
    note.addEventListener('mouseenter', function () { on(true); }); note.addEventListener('mouseleave', function () { on(false); });
    b.addEventListener('click', function () { var open = note.classList.toggle('is-open'); b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  });
  $$('span.rb-ref[data-src]').forEach(function (el) {
    el.tabIndex = 0;
    el.addEventListener('mouseenter', function () { showTip(el); }); el.addEventListener('mouseleave', hideTip);
    el.addEventListener('focus', function () { showTip(el); }); el.addEventListener('blur', hideTip);
    el.addEventListener('click', function (e) { e.stopPropagation(); showTip(el); });
  });
  d.addEventListener('click', hideTip); addEventListener('scroll', hideTip, { passive: true });

  // ── 顶栏贴住以后出一条线;目录跟着滚动亮 ──
  var top = $('.rb-top');
  function stuck() { if (top) top.classList.toggle('is-stuck', scrollY > 8); }
  addEventListener('scroll', stuck, { passive: true }); stuck();
  var links = $$('.rb-rail a, .rb-topnav a'), secs = $$('.rb-sec[id]');
  function spy() {
    var cur = null, line = innerHeight * .3;
    for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top <= line) cur = secs[i].id;
    links.forEach(function (a) {
      var hit = a.getAttribute('href') === '#' + cur;
      if (a.classList.contains('is-on') === hit) return;
      a.classList.toggle('is-on', hit);
      if (hit) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (hit && a.parentNode.classList.contains('rb-topnav')) { var nav = a.parentNode; nav.scrollLeft = a.offsetLeft - nav.offsetLeft - 12; }
    });
  }
  if (secs.length) { addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy(); }

  // ── 口味参数 ──
  // 页面上的六个量是 CSS 变量,直接改;图里的两个量(字号、色块粗细)要把图重画一遍:
  // 页面里带着图法库和图规格(build 时加 --live)就现场重画,没带就只能在构建时定(build_summary --taste)。
  var VARS = { air: ['--rb-air', ''], answerScale: ['--rb-answer-scale', ''], measure: ['--rb-measure', 'em'], bodySize: ['--rb-body', 'px'], inkLoad: ['--rb-tint-k', ''], pace: ['--rb-pace', ''] };
  var current = {};
  function redraw(t) {
    var R = window.Riso, store = d.getElementById('rb-fig-specs');
    if (!R || !store) return 0;
    var specs = JSON.parse(store.textContent), n = 0, opts = { label: t.labelSize || R.DEFAULTS.label, weight: t.barWeight || R.DEFAULTS.weight };
    specs.forEach(function (f) {
      var host = d.getElementById('fig-' + f.id); if (!host) return;
      var w = $('svg.rb-fig-w', host), nn = $('svg.rb-fig-n', host); if (!w) return;
      // 页面目录里自己写的图型(figtypes.mjs)不在页面里,现场重画不了:跳过,留着构建时画好的那张
      if (!R.TYPES[f.spec.type]) return;
      var fig = R.chart(f.spec, opts), tmp = d.createElement('div');
      tmp.innerHTML = R.pair(fig, { id: w.id, label: w.getAttribute('aria-label'), taste: JSON.stringify(opts) });
      w.replaceWith(tmp.firstChild); if (nn) nn.replaceWith(tmp.firstChild); n++;
    });
    return n;
  }
  function applyTaste(t) {
    t = t || {};
    for (var k in VARS) if (t[k] != null) root.style.setProperty(VARS[k][0], t[k] + VARS[k][1]);
    if (t.noteMode) { if (t.noteMode === 'margin') root.removeAttribute('data-notes'); else root.setAttribute('data-notes', t.noteMode); }
    if (t.theme === 'dark' || t.theme === 'light') root.setAttribute('data-theme', t.theme);
    else if (t.theme === 'auto') root.removeAttribute('data-theme');   // auto = 跟着系统,去掉强制的主题
    var figs = 0;
    if (t.labelSize != null || t.barWeight != null) figs = redraw({ labelSize: t.labelSize != null ? t.labelSize : current.labelSize, barWeight: t.barWeight != null ? t.barWeight : current.barWeight });
    for (var j in t) current[j] = t[j];
    return { applied: Object.keys(t), figuresRedrawn: figs };
  }
  var boot = d.body.getAttribute('data-taste');
  if (boot) { try { var bt = JSON.parse(boot); delete bt.labelSize; delete bt.barWeight; applyTaste(bt); current = JSON.parse(boot); } catch (e) {} }

  window.RisoPage = { applyTaste: applyTaste, setTheme: setTheme, taste: function () { return current; } };
})();
