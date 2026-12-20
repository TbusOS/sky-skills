/* overprint-design · page.js — 页面上的三件小事:换深浅色、点角标看出处、图滚到眼前时两块色版套准一下。
 * 没有它页面照样能读:出处全部展开,图直接显示印好的样子。 */
(function () {
  'use strict';
  var root = document.documentElement;
  // 深浅色:记在 localStorage,不记就跟系统
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-op-theme]');
    if (t) {
      var dark = root.getAttribute('data-theme') ? root.getAttribute('data-theme') === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('overprint-theme', next); } catch (err) {}
      return;
    }
    var l = e.target.closest && e.target.closest('[data-op-lang]');
    if (l) {
      var en = root.getAttribute('data-lang') === 'en';
      root.setAttribute('data-lang', en ? 'zh' : 'en');
      try { localStorage.setItem('overprint-lang', en ? 'zh' : 'en'); } catch (err) {}
      return;
    }
    // 出处角标:宽屏上出处已经在页边,点一下只是把它标亮;窄屏、表格和首屏里是展开 / 收起
    var r = e.target.closest && e.target.closest('.op-ref');
    if (r) {
      var note = document.getElementById(r.getAttribute('aria-controls'));
      if (!note) return;
      var open = note.classList.toggle('open');
      r.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  });
  function hover(e, on) {
    var r = e.target.closest && e.target.closest('.op-ref'); if (!r) return;
    var note = document.getElementById(r.getAttribute('aria-controls'));
    if (note) { note.classList.toggle('on', on); r.classList.toggle('on', on); }
  }
  document.addEventListener('mouseover', function (e) { hover(e, true); });
  document.addEventListener('mouseout', function (e) { hover(e, false); });
  try { var lang = localStorage.getItem('overprint-lang'); if (lang) root.setAttribute('data-lang', lang); } catch (err) {}

  // 套准:图进到视口里,加 .op-play,靛版和朱版从错开的位置滑回原位。图本身一直是完整的
  function play(svg) { svg.classList.add('op-play'); }
  function init() {
    var figs = document.querySelectorAll('.op-figure .op-svg');
    if (!('IntersectionObserver' in window)) { figs.forEach(play); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { play(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    figs.forEach(function (f) { io.observe(f); });
    window.addEventListener('beforeprint', function () { figs.forEach(play); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.Overprint = { replay: function (svg) { svg.classList.remove('op-play'); void svg.getBoundingClientRect(); svg.classList.add('op-play'); } };
})();
