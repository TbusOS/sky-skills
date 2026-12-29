<!doctype html>
<html lang="en" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>sky-skills — a curated collection of Claude Code Skills</title>
<meta name="description" content="Claude Code Skills for kernel engineering, technical PDFs, video and documents, twelve design voices that render HTML their own way, and an independent reviewer that reads only the rendered page.">
<meta name="theme-color" content="#141413">
<meta property="og:title" content="sky-skills — one request, twelve voices, one judge">
<meta property="og:description" content="Claude Code Skills: kernel engineering, PDFs, video, twelve design voices, and a harness whose generators never grade their own work.">
<meta property="og:type" content="website">
<link rel="stylesheet" href="skills/anthropic-design/assets/fonts.css">
<link rel="stylesheet" href="skills/ember-design/assets/fonts.css">
<link rel="stylesheet" href="skills/sage-design/assets/fonts.css">
<link rel="stylesheet" href="skills/glass-design/assets/fonts.css">
<link rel="stylesheet" href="skills/primer-design/assets/fonts.css">
<link rel="stylesheet" href="skills/graphite-design/assets/fonts.css">
<link rel="stylesheet" href="skills/riso-brief-design/assets/fonts.css">
<link rel="stylesheet" href="skills/atelier-design/assets/fonts.css">
<script>(function(){var h=document.documentElement,l='en';h.classList.add('js');try{var s=localStorage.getItem('sky-lang');l=(s==='zh'||s==='en')?s:((navigator.language||'').toLowerCase().indexOf('zh')===0?'zh':'en');}catch(e){}h.setAttribute('data-lang',l);h.lang=l==='zh'?'zh-CN':'en';})();</script>
<style>
/* ── tokens ─────────────────────────────────────────────────────────────
   The house palette is anthropic's (cream, ink, orange, low-saturation
   semantic hues); the night bands use its terminal colours. Each of the twelve
   voices further down carries its own real palette, taken from its skill. */
:root {
  color-scheme: light;
  --paper: #faf9f5; --paper-2: #f0ede3; --card: #ffffff; --line: #e8e6dc; --line-2: #d9d6cb;
  --ink: #141413; --mute: #5e5d55; --dim: #6b6a62;
  --orange: #d97757; --orange-ink: #a8502f;
  --blue: #6a9bcc; --olive: #788c5d; --gold: #c9913f; --danger: #a14238;
  --night: #141413; --night-2: #1c1b18; --night-3: #26241f; --night-line: #34322c;
  --night-text: #ece9df; --night-mute: #b4b0a3;
  --fam-sys: #6a9bcc; --fam-des: #d97757; --fam-har: #788c5d;
  --display: "Poppins", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, "Noto Sans SC", monospace;
  --wrap: 1180px; --gutter: clamp(16px, 4vw, 40px);
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.65 var(--sans); -webkit-font-smoothing: antialiased; overflow-x: hidden; }
html[data-lang="en"] .lang-zh { display: none !important; }
html[data-lang="zh"] .lang-en { display: none !important; }
a { color: inherit; }
img, svg { max-width: 100%; }
button { font: inherit; color: inherit; }
code, kbd, .mono { font-family: var(--mono); font-size: .9em; }
:focus-visible { outline: 2px solid var(--orange); outline-offset: 3px; border-radius: 6px; }
.wrap { max-width: var(--wrap); margin: 0 auto; padding-inline: var(--gutter); }
section { position: relative; padding-block: clamp(72px, 9vw, 120px); }
.kicker { display: inline-flex; align-items: center; gap: 10px; font: 600 12px/1 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--orange-ink); }
.kicker::before { content: ""; width: 22px; height: 2px; border-radius: 2px; background: currentColor; }
html[data-lang="zh"] .kicker { letter-spacing: .06em; }
h1, h2, h3 { font-family: var(--display); font-weight: 600; letter-spacing: -.02em; margin: 0; text-wrap: balance; }
html[data-lang="zh"] h1, html[data-lang="zh"] h2, html[data-lang="zh"] h3 { letter-spacing: 0; }
h2 { font-size: clamp(30px, 4.4vw, 52px); line-height: 1.12; margin-top: 16px; max-width: 19em; }
@media (min-width: 760px) { h1, h2 { word-break: keep-all; overflow-wrap: anywhere; } }
h3 { font-size: 20px; line-height: 1.3; }
.lede { color: var(--mute); font-size: clamp(16px, 1.55vw, 18.5px); max-width: 64ch; margin: 18px 0 0; }
.lede a { color: var(--orange-ink); }
.note { font-size: 13px; color: var(--mute); margin-top: 12px; }
.btn { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; font: 600 15px/1 var(--sans); padding: 14px 22px; border-radius: 999px; border: 1px solid transparent; transition: transform .2s, box-shadow .2s, border-color .2s, background .2s; cursor: pointer; }
.btn--hot { background: var(--orange); color: #141413; box-shadow: 0 12px 30px -14px rgba(217,119,87,.9); }
.btn--hot:hover { transform: translateY(-2px); }
.btn--line { border-color: rgba(236,233,223,.35); color: var(--night-text); }
.btn--line:hover { border-color: var(--night-text); transform: translateY(-2px); }
.rv-on .rv { opacity: 0; transform: translateY(18px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); }
.rv-on .rv.in { opacity: 1; transform: none; }
.pan { overflow-x: auto; -webkit-overflow-scrolling: touch; }

/* ── nav ── */
.nav { position: sticky; top: 0; z-index: 60; background: rgba(20,20,19,.9); backdrop-filter: blur(14px) saturate(140%); -webkit-backdrop-filter: blur(14px) saturate(140%); border-bottom: 1px solid rgba(236,233,223,.08); color: var(--night-text); }
.nav .wrap { display: flex; align-items: center; gap: 22px; height: 62px; }
.brand { display: flex; align-items: center; gap: 10px; text-decoration: none; font: 600 16px/1 var(--display); white-space: nowrap; }
.brand-mark { width: 26px; height: 26px; }
.nav-links { display: flex; gap: 20px; margin-left: auto; }
.nav-links a { text-decoration: none; color: var(--night-mute); font-size: 14px; white-space: nowrap; transition: color .2s; }
.nav-links a:hover { color: var(--night-text); }
.lang-btn { background: transparent; border: 1px solid rgba(236,233,223,.25); color: var(--night-text); border-radius: 999px; font: 600 12px/1 var(--mono); padding: 8px 12px; cursor: pointer; white-space: nowrap; }
.gh { text-decoration: none; font: 600 13px/1 var(--sans); padding: 9px 14px; border-radius: 999px; background: var(--night-text); color: var(--night); white-space: nowrap; }
@media (max-width: 1000px) { .nav-links { display: none; } .lang-btn { margin-left: auto; } }

/* ── hero ── */
.hero { background: radial-gradient(1200px 560px at 78% 8%, rgba(217,119,87,.16), transparent 60%), radial-gradient(900px 500px at 10% 100%, rgba(106,155,204,.12), transparent 60%), var(--night); color: var(--night-text); padding-block: clamp(48px, 7vw, 96px) clamp(40px, 5vw, 64px); overflow: hidden; }
.hero .kicker { color: #e8a184; }
.hero-top { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr); gap: clamp(24px, 4vw, 64px); align-items: end; }
@media (max-width: 900px) { .hero-top { grid-template-columns: minmax(0, 1fr); } }
.hero h1 { font-size: clamp(40px, 6.1vw, 80px); line-height: 1.04; margin-top: 18px; }
.hero h1 .l1, .hero h1 .l2, .hero h1 .l3 { white-space: nowrap; }
.hero h1 .l2 { color: #e8a184; }
.hero h1 .l3 { background: linear-gradient(90deg, #8fb4dc, #a9bf8f 45%, #dcb062 72%, #e8a184); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero .lede { color: var(--night-mute); max-width: 54ch; margin-top: 0; }
.hero .cta { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 26px; }

.stage { position: relative; margin-top: clamp(36px, 5vw, 64px); display: grid; grid-template-columns: minmax(0, .9fr) 120px minmax(0, 2.2fr); align-items: center; gap: clamp(18px, 3vw, 44px); padding: clamp(18px, 3vw, 34px) clamp(18px, 3vw, 34px) clamp(34px, 4vw, 48px); border-radius: 26px; background: linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,.01)); border: 1px solid rgba(236,233,223,.09); }
.beams { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.beams path { fill: none; stroke-linecap: round; }
.req { position: relative; z-index: 2; background: var(--night-2); border: 1px solid var(--night-line); border-radius: 16px; padding: 14px 16px; }
.req-label { display: block; font: 600 11px/1 var(--mono); letter-spacing: .08em; color: var(--night-mute); text-transform: uppercase; }
.req-text { display: block; margin-top: 10px; font: 500 15px/1.5 var(--sans); color: var(--night-text); min-height: 4.5em; }
.req-text::after { content: ""; display: inline-block; width: 8px; height: 1.05em; margin-left: 2px; vertical-align: -2px; background: #e8a184; animation: blink 1s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.prism { position: relative; z-index: 2; width: 120px; height: 112px; display: grid; place-items: center; }
.prism svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.prism-label { position: relative; top: 24px; font: 600 11px/1.25 var(--mono); color: var(--night-text); text-align: center; letter-spacing: .04em; }
.prism .glow { opacity: .25; transition: opacity .5s; }
.prism.flash .glow { opacity: 1; }
.tiles { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px 14px; }
.vt-wrap { position: relative; padding-bottom: 22px; }
.vt { position: relative; aspect-ratio: 4 / 4.6; border-radius: 14px; padding: 9px; display: flex; flex-direction: column; gap: 6px; background: var(--vbg); color: var(--vink); overflow: hidden; opacity: .45; transform: scale(.96); transition: opacity .5s, transform .5s, box-shadow .5s; box-shadow: 0 10px 30px -18px rgba(0,0,0,.8); }
.vt.lit { opacity: .85; transform: none; }
.vt.pick { opacity: 1; transform: translateY(-4px) scale(1.05); box-shadow: 0 0 0 2px #ece9df, 0 18px 40px -16px rgba(0,0,0,.9); }
.vt-top { display: flex; gap: 3px; } .vt-top i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: .35; }
.vt-aa { font-family: var(--vfont); font-weight: 600; font-size: clamp(18px, 2.4vw, 30px); line-height: 1; margin-top: 4px; }
.vt-l { height: 4px; border-radius: 3px; background: currentColor; opacity: .25; }
.vt-l.s { width: 62%; }
.vt-btn { margin-top: auto; height: 9px; width: 54%; border-radius: var(--vr, 999px); background: var(--vacc); }
.vt-name { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font: 500 11px/1 var(--mono); color: var(--night-mute); }
.stamp { position: absolute; top: 6px; right: 6px; font: 700 10px/1 var(--mono); padding: 4px 6px; border-radius: 6px; background: #a9bf8f; color: #141413; opacity: 0; transform: scale(.6) rotate(-8deg); transition: opacity .25s, transform .35s cubic-bezier(.3,1.6,.5,1); }
.vt.ok .stamp { opacity: 1; transform: scale(1) rotate(-8deg); }
.scan { position: absolute; z-index: 3; top: 0; height: 0; width: 2px; background: linear-gradient(transparent, #a9bf8f 20%, #a9bf8f 80%, transparent); box-shadow: 0 0 18px 4px rgba(169,191,143,.45); opacity: 0; pointer-events: none; }
.stage-cap { margin: 26px 0 0; font-size: 13px; color: var(--night-mute); max-width: 80ch; }
@media (max-width: 900px) {
  .stage { grid-template-columns: minmax(0, 1fr); justify-items: stretch; }
  .prism { justify-self: center; }
  .tiles { gap: 8px; }
  .vt { padding: 6px; border-radius: 10px; }
  .vt-name { font-size: 10px; }
}
/* the twelve voices, real palettes from each skill */
.vt[data-v="apple"]     { --vbg: #ffffff; --vink: #1d1d1f; --vacc: #0066cc; --vfont: -apple-system, "SF Pro Display", "Helvetica Neue", system-ui, sans-serif; }
.vt[data-v="anthropic"] { --vbg: #faf9f5; --vink: #141413; --vacc: #d97757; --vfont: "Poppins", sans-serif; }
.vt[data-v="ember"]     { --vbg: #fff2df; --vink: #312520; --vacc: #c49464; --vfont: "Fraunces", Georgia, serif; --vr: 3px; }
.vt[data-v="sage"]      { --vbg: #f8faec; --vink: #393c54; --vacc: #97b077; --vfont: "Instrument Serif", Georgia, serif; --vr: 2px; }
.vt[data-v="glass"]     { --vbg: radial-gradient(60% 50% at 20% 10%, rgba(124,92,255,.55), transparent 70%), radial-gradient(60% 50% at 90% 90%, rgba(34,211,238,.45), transparent 70%), #0b1020; --vink: #eef2ff; --vacc: #22d3ee; --vfont: "Space Grotesk", sans-serif; }
.vt[data-v="eclat"]     { --vbg: radial-gradient(70% 55% at 50% 0%, rgba(188,210,255,.28), transparent 70%), #040406; --vink: #f6f3ec; --vacc: #ff5b34; --vfont: -apple-system, "SF Pro Display", system-ui, sans-serif; }
.vt[data-v="lectern"]   { --vbg: #f5f6f8; --vink: #16203a; --vacc: #1d3a6e; --vfont: Georgia, "Times New Roman", serif; --vr: 3px; }
.vt[data-v="atelier"]   { --vbg: radial-gradient(70% 60% at 0% 0%, #e8ae86, transparent 70%), radial-gradient(70% 60% at 100% 100%, #e39ba8, transparent 70%), #e9c3a8; --vink: #2c2723; --vacc: linear-gradient(90deg, #f5854f, #dd4f92); --vfont: "Plus Jakarta Sans", sans-serif; }
.vt[data-v="primer"]    { --vbg: #fdfaf3; --vink: #243244; --vacc: #7a5cd6; --vfont: "Fredoka", "Nunito", sans-serif; border: 2.5px solid #243244; }
.vt[data-v="relief"]    { --vbg: #efe3cd; --vink: #4a4036; --vacc: #ef7a1e; --vfont: "Inter", sans-serif; box-shadow: inset 3px 3px 6px #c9b58f, inset -3px -3px 6px #fffaf0, 0 10px 30px -18px rgba(0,0,0,.8); }
.vt[data-v="graphite"]  { --vbg: #f6efe2; --vink: #39332c; --vacc: #e2772c; --vfont: "LXGW WenKai GB Screen", "Kaiti SC", cursive; border: 1.6px solid #39332c; border-radius: 12px 16px 11px 15px / 15px 11px 16px 12px; }
.vt[data-v="riso-brief"] { --vbg: #f5f1e8; --vink: #22201c; --vacc: linear-gradient(90deg, #3e5c76 0 46%, #a8573a 46% 74%, #ead58f 74%); --vfont: "Noto Sans SC", "PingFang SC", sans-serif; --vr: 4px; }
.vt[data-v="atelier"] .vt-btn, .vt[data-v="glass"] .vt-btn { box-shadow: 0 0 10px rgba(255,255,255,.35); }

/* stats band */
.stats { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1px; margin-top: clamp(40px, 5vw, 64px); background: rgba(236,233,223,.1); border-radius: 18px; overflow: hidden; border: 1px solid rgba(236,233,223,.1); }
.stat { background: var(--night); padding: 20px 18px; }
.stat b { display: block; font: 600 clamp(30px, 3.6vw, 46px)/1 var(--display); color: var(--night-text); }
.stat > span { display: block; margin-top: 8px; font-size: 13.5px; color: var(--night-mute); }
@media (max-width: 760px) { .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .stat:last-child { grid-column: 1 / -1; } }

/* ── voice lab ── */
.lab { display: grid; grid-template-columns: 200px minmax(0, 1fr) 270px; gap: clamp(18px, 2.4vw, 32px); margin-top: 40px; align-items: start; }
@media (max-width: 1080px) { .lab { grid-template-columns: minmax(0, 1fr); } }
.chips { display: flex; flex-direction: column; gap: 6px; }
@media (max-width: 1080px) { .chips { flex-direction: row; flex-wrap: wrap; } }
.chip { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--card); cursor: pointer; text-align: left; font: 500 14px/1.2 var(--sans); position: relative; overflow: hidden; transition: border-color .2s, transform .2s; }
.chip:hover { transform: translateX(3px); }
.chip[aria-pressed="true"] { border-color: var(--ink); font-weight: 700; }
.chip .sw { width: 22px; height: 22px; border-radius: 7px; flex: none; box-shadow: inset 0 0 0 1px rgba(20,20,19,.14); }
.chip .bar { position: absolute; left: 0; bottom: 0; height: 2px; width: 0; background: var(--orange); }
.chip[aria-pressed="true"] .bar.run { animation: fill 4.2s linear forwards; }
@keyframes fill { to { width: 100%; } }
.spec-frame { border-radius: 22px; padding: clamp(10px, 1.6vw, 18px); background: var(--paper-2); border: 1px solid var(--line); }
.spec { --s-bg: #faf9f5; --s-surf: #fff; --s-ink: #141413; --s-mut: #5e5d55; --s-acc: #d97757; --s-acc-ink: #a8502f; --s-btn: #d97757; --s-btn-ink: #141413; --s-fd: "Poppins", sans-serif; --s-fb: var(--sans); --s-r: 14px; --s-line: rgba(20,20,19,.12); --s-shadow: none;
  position: relative; border-radius: calc(var(--s-r) + 6px); background: var(--s-bg); color: var(--s-ink); padding: clamp(16px, 2.6vw, 30px); min-height: 430px; overflow: hidden; transition: background .6s, color .6s, border-radius .6s; font-family: var(--s-fb); }
.spec-nav { display: flex; align-items: center; gap: 16px; font-size: 13px; color: var(--s-mut); }
.spec-nav b { font-family: var(--s-fd); color: var(--s-ink); font-size: 15px; margin-right: auto; }
.spec-body { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: clamp(16px, 2.4vw, 30px); margin-top: clamp(18px, 3vw, 34px); align-items: center; }
@media (max-width: 640px) { .spec-body { grid-template-columns: minmax(0, 1fr); } }
.spec-kick { font: 600 12px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--s-acc-ink); }
.spec h4 { font-family: var(--s-fd); font-weight: 600; font-size: clamp(22px, 2.3vw, 31px); line-height: 1.15; margin: 12px 0 0; letter-spacing: -.01em; color: var(--s-ink); }
.spec p { margin: 14px 0 0; color: var(--s-mut); font-size: 15px; line-height: 1.7; }
.spec-btn { display: inline-block; margin-top: 18px; padding: 11px 18px; border-radius: var(--s-r); background: var(--s-btn); color: var(--s-btn-ink); font: 600 14px/1 var(--s-fb); text-decoration: none; }
.slots { background: var(--s-surf); border-radius: var(--s-r); padding: 16px; border: 1px solid var(--s-line); box-shadow: var(--s-shadow); transition: background .6s, border-radius .6s, box-shadow .6s; }
.slot { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 12px; align-items: center; padding: 10px 0; }
.slot + .slot { border-top: 1px dashed var(--s-line); }
.slot .k { width: 40px; height: 40px; border-radius: calc(var(--s-r) * .7); display: grid; place-items: center; font: 700 17px/1 var(--s-fd); background: var(--s-bg); color: var(--s-ink); border: 1.5px solid var(--s-line); transition: background .4s, color .4s; }
.slot.live .k { background: var(--s-btn); color: var(--s-btn-ink); border-color: transparent; }
.slot small { display: block; font-size: 12.5px; color: var(--s-mut); }
.slot b { display: block; font-size: 14.5px; color: var(--s-ink); }
.prog { height: 6px; border-radius: 4px; background: var(--s-line); margin-top: 7px; overflow: hidden; }
.prog i { display: block; height: 100%; width: 0; background: var(--s-acc); border-radius: 4px; }
.verdict { margin-top: 10px; font: 600 13px/1.3 var(--mono); color: var(--s-acc-ink); min-height: 1.3em; }
.spec-foot { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: clamp(18px, 3vw, 30px); }
.spec-foot div { background: var(--s-surf); border-radius: var(--s-r); padding: 12px; border: 1px solid var(--s-line); transition: background .6s, border-radius .6s; }
.spec-foot b { display: block; font: 600 22px/1.1 var(--s-fd); color: var(--s-ink); }
.spec-foot span { font-size: 12.5px; color: var(--s-mut); }
/* per-voice materials */
.spec[data-voice="apple"] h4 { font-weight: 700; letter-spacing: -.03em; }
.spec[data-voice="ember"] h4 { font-weight: 500; }
.spec[data-voice="ember"] .spec-kick { border-bottom: 2px solid var(--s-acc); padding-bottom: 6px; display: inline-block; }
.spec[data-voice="sage"] h4 { font-weight: 400; font-style: italic; font-size: clamp(28px, 3.2vw, 42px); }
.spec[data-voice="glass"] { background: radial-gradient(55% 45% at 15% 10%, rgba(124,92,255,.45), transparent 70%), radial-gradient(50% 50% at 95% 85%, rgba(34,211,238,.3), transparent 70%), radial-gradient(40% 40% at 60% 40%, rgba(59,130,246,.2), transparent 70%), var(--s-bg); }
.spec[data-voice="glass"] .slots, .spec[data-voice="glass"] .spec-foot div { backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }
.spec[data-voice="eclat"] { background: radial-gradient(60% 50% at 50% -10%, rgba(188,210,255,.22), transparent 70%), var(--s-bg); }
.spec[data-voice="eclat"] h4 { font-weight: 700; font-size: clamp(28px, 3.4vw, 44px); letter-spacing: -.03em; }
.spec[data-voice="lectern"] .spec-foot div { border-top: 3px solid var(--s-acc); }
.spec[data-voice="atelier"] { background: radial-gradient(60% 55% at 0% 0%, #e8ae86, transparent 70%), radial-gradient(60% 55% at 100% 100%, #e39ba8, transparent 70%), #e9c3a8; }
.spec[data-voice="atelier"] .slots, .spec[data-voice="atelier"] .spec-foot div { backdrop-filter: blur(22px) saturate(1.4); -webkit-backdrop-filter: blur(22px) saturate(1.4); }
.spec[data-voice="atelier"] .slot.live .k { background: linear-gradient(135deg, #f5854f, #dd4f92); color: #2c2723; }
.spec[data-voice="atelier"] .spec-text, .spec[data-voice="atelier"] .spec-nav { background: rgba(255,255,255,.58); border-radius: 18px; padding: 14px 16px; backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px); }
.spec[data-voice="primer"] .slots, .spec[data-voice="primer"] .spec-foot div { border: 2.5px solid var(--s-ink); box-shadow: 4px 4px 0 var(--s-ink); }
.spec[data-voice="primer"] h4 span { background: linear-gradient(transparent 62%, #ffd23f 62%, #ffd23f 92%, transparent 92%); }
.spec[data-voice="primer"] .spec-btn { border: 2.5px solid var(--s-ink); box-shadow: 3px 3px 0 var(--s-ink); }
.spec[data-voice="relief"] .slots, .spec[data-voice="relief"] .spec-foot div { border-color: transparent; box-shadow: 6px 6px 14px #c9b58f, -6px -6px 14px #fffaf0; }
.spec[data-voice="relief"] .slot .k { box-shadow: inset 3px 3px 6px #c9b58f, inset -3px -3px 6px #fffaf0; border-color: transparent; }
.spec[data-voice="relief"] .slot.live .k { box-shadow: 4px 4px 8px #c9b58f, -4px -4px 8px #fffaf0; background: linear-gradient(145deg, #f9922f, #dd731a); color: #3a1e06; }
.spec[data-voice="relief"] .spec-btn { background: linear-gradient(145deg, #f9922f, #dd731a); color: #3a1e06; box-shadow: 4px 4px 10px #c9b58f, -4px -4px 10px #fffaf0; }
.spec[data-voice="relief"] .prog { box-shadow: inset 2px 2px 4px #c9b58f, inset -2px -2px 4px #fffaf0; }
.vinfo { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 22px; }
.vinfo h3 { font-size: 22px; }
.vinfo .id { margin-top: 10px; font-size: 14.5px; color: var(--mute); }
.vinfo .pal { display: flex; gap: 6px; margin-top: 14px; }
.vinfo .pal i { width: 28px; height: 28px; border-radius: 8px; box-shadow: inset 0 0 0 1px rgba(20,20,19,.14); }
.vinfo .links { display: flex; flex-direction: column; gap: 8px; margin-top: 18px; }
.vinfo .links a { font-weight: 600; font-size: 14.5px; color: var(--orange-ink); text-decoration: none; }
.vinfo .links a:hover { text-decoration: underline; }
.vinfo .font { margin-top: 12px; font: 500 12.5px/1.4 var(--mono); color: var(--mute); }

/* ── periodic table ── */
.fams { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 28px; }
.fam-btn { border: 1px solid var(--line-2); background: var(--card); border-radius: 999px; padding: 8px 14px; font: 600 13.5px/1 var(--sans); cursor: pointer; display: inline-flex; gap: 8px; align-items: center; }
.fam-btn i { width: 10px; height: 10px; border-radius: 3px; background: var(--c); }
.fam-btn[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.ptable { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 5fr) minmax(0, 4fr); gap: 22px; margin-top: 26px; }
@media (max-width: 980px) { .ptable { grid-template-columns: minmax(0, 1fr); } }
.pgroup h3 { font: 600 12px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--mute); display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.pgroup h3 i { width: 12px; height: 12px; border-radius: 3px; background: var(--c); }
.pgrid { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 8px; }
@media (max-width: 520px) { .pgrid { --cols: 4 !important; } }
.el { position: relative; aspect-ratio: 1 / 1.08; border-radius: 12px; border: 1px solid var(--line); background: var(--card); padding: 7px 8px; display: flex; flex-direction: column; cursor: pointer; text-align: left; overflow: hidden; transition: transform .25s, opacity .3s, box-shadow .3s, border-color .3s; }
.el::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--c); }
.el::after { content: ""; position: absolute; right: 7px; top: 10px; width: 9px; height: 9px; border-radius: 50%; background: var(--sw, transparent); }
.el:hover, .el:focus-visible { transform: translateY(-3px); box-shadow: 0 14px 26px -16px rgba(20,20,19,.5); }
.el .n { font: 600 11px/1 var(--mono); color: var(--mute); margin-top: 4px; }
.el .sym { font: 600 clamp(22px, 2.3vw, 30px)/1 var(--display); margin: auto 0 2px; letter-spacing: -.02em; }
.el .nm { font: 500 11px/1.15 var(--mono); color: var(--mute); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ptable.focus .el { opacity: .3; }
.ptable.focus .el.rel { opacity: 1; box-shadow: 0 0 0 2px var(--c); }
.ptable.focus .el.me { opacity: 1; box-shadow: 0 0 0 3px var(--ink); transform: translateY(-3px); }
.el.sel { box-shadow: 0 0 0 3px var(--ink); }
.el.off { opacity: .2; pointer-events: none; }
.pdetail { margin-top: 26px; display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 24px; background: var(--paper); border: 1px solid var(--line); border-radius: 22px; padding: clamp(18px, 2.6vw, 28px); }
@media (max-width: 640px) { .pdetail { grid-template-columns: minmax(0, 1fr); } }
.pd-tile { border-radius: 16px; border: 1px solid var(--line); background: var(--card); padding: 12px; aspect-ratio: 1 / 1.1; display: flex; flex-direction: column; position: relative; overflow: hidden; max-width: 150px; }
.pd-tile::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 6px; background: var(--c); }
.pd-tile .n { font: 600 13px/1 var(--mono); color: var(--mute); margin-top: 6px; }
.pd-tile .sym { font: 600 52px/1 var(--display); margin: auto 0 4px; }
.pd-tile .d { font: 500 12px/1 var(--mono); color: var(--mute); }
.pd-name { font: 600 22px/1.3 var(--mono); letter-spacing: -.01em; overflow-wrap: anywhere; }
.pd-fam { display: inline-block; margin-left: 10px; vertical-align: 3px; font: 600 11.5px/1 var(--mono); padding: 5px 8px; border-radius: 999px; background: var(--paper-2); color: var(--mute); }
.pd-desc { margin: 12px 0 0; font-size: 15.5px; }
.pd-trig { margin: 12px 0 0; font-size: 13.5px; color: var(--mute); }
.pd-trig b { color: var(--ink); font-weight: 600; }
.pd-rel { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; align-items: center; }
.pd-rel button { border: 1px solid var(--line-2); background: var(--card); border-radius: 999px; padding: 5px 10px; font: 500 12.5px/1 var(--mono); cursor: pointer; }
.pd-rel button:hover { border-color: var(--ink); }
.pd-links { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 16px; }
.pd-links a { font-weight: 600; color: var(--orange-ink); text-decoration: none; font-size: 14.5px; }
.pd-links a:hover { text-decoration: underline; }

/* ── growth ── */
.growth { margin-top: 34px; background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: clamp(14px, 2vw, 24px); position: relative; }
.growth svg { display: block; width: 100%; min-width: 760px; height: auto; }
.growth text { font-family: var(--mono); }
.g-tip { position: absolute; pointer-events: none; background: var(--ink); color: var(--paper); font: 500 12.5px/1.4 var(--mono); padding: 6px 9px; border-radius: 8px; opacity: 0; transform: translate(-50%, -125%); transition: opacity .15s; white-space: nowrap; z-index: 5; }

/* ── harness ── */
.harness { background: var(--paper-2); }
.h-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(22px, 3vw, 48px); margin-top: 36px; align-items: start; }
@media (max-width: 980px) { .h-grid { grid-template-columns: minmax(0, 1fr); } }
.ring-box { background: var(--card); border: 1px solid var(--line); border-radius: 24px; padding: clamp(10px, 2vw, 22px); }
.ring-box svg { display: block; width: 100%; height: auto; max-width: 560px; margin: 0 auto; }
/* 手机上不缩图(缩了字只剩 8px),图框里左右拖 */
.ring-pan svg { min-width: 500px; }
.ring-box text { font-family: var(--sans); }
.ring-legend { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; margin-top: 6px; font-size: 13px; color: var(--mute); }
.ring-legend i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; vertical-align: -1px; }
.kb { margin-top: 12px; text-align: center; font: 600 14px/1.4 var(--mono); color: var(--ink); }
.suites { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; }
.suites h3 { font-size: 18px; }
.suite { display: grid; grid-template-columns: 112px minmax(0, 1fr) 40px; gap: 10px; align-items: center; padding: 5px 0; font-size: 13.5px; }
.suite > span:first-child { font-family: var(--mono); color: var(--mute); }
.suite .tr { height: 10px; border-radius: 6px; background: var(--paper-2); overflow: hidden; }
.suite .tr i { display: block; height: 100%; width: 0; border-radius: 6px; background: var(--olive); transition: width 1.2s cubic-bezier(.2,.7,.2,1); }
.suite b { font: 600 13.5px/1 var(--mono); text-align: right; }
.term { background: #1c1b18; color: #ece9df; border-radius: 16px; overflow: hidden; margin-top: 18px; font: 12.5px/1.7 var(--mono); }
.term-bar { background: #2a2925; padding: 8px 12px; color: #b9b5a8; font-size: 12px; display: flex; gap: 6px; align-items: center; }
.term-bar i { width: 9px; height: 9px; border-radius: 50%; background: #55524a; }
.term pre { margin: 0; padding: 14px 16px; overflow-x: auto; white-space: pre; }
.term .p { color: #b9b5a8; } .term .e { color: #ec9488; } .term .w { color: #dcb062; } .term .g { color: #a9bf8f; }
.js .term.typing .ln { opacity: .08; }
.js .term.typing .ln.on { opacity: 1; transition: opacity .25s; }

/* ── kernel (night) ── */
.kernel { background: radial-gradient(900px 500px at 85% 20%, rgba(106,155,204,.14), transparent 60%), var(--night); color: var(--night-text); }
.kernel .kicker { color: #9fbfe0; }
.kernel .lede { color: var(--night-mute); }
.k-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(22px, 3vw, 48px); margin-top: 36px; align-items: start; }
@media (max-width: 980px) { .k-grid { grid-template-columns: minmax(0, 1fr); } }
.claims { background: var(--night-2); border: 1px solid var(--night-line); border-radius: 20px; padding: 18px; font: 13px/1.6 var(--mono); }
.claims .ans { color: var(--night-text); font-family: var(--sans); font-size: 14.5px; line-height: 1.6; }
.claims .ans code { background: rgba(236,233,223,.1); padding: .05em .35em; border-radius: 4px; }
.claims .hd { margin-top: 14px; color: #9fbfe0; }
.cl { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 8px; padding: 7px 0; border-top: 1px dashed var(--night-line); align-items: start; }
.cl .mk { font-weight: 700; color: var(--night-mute); }
.cl .what { color: var(--night-text); overflow-wrap: anywhere; }
.cl .where { display: block; color: var(--night-mute); font-size: 12px; }
.cl.ok .mk { color: #a9bf8f; } .cl.bad .mk { color: #ec9488; } .cl.bad .where { color: #ec9488; }
.radar-box { background: var(--night-2); border: 1px solid var(--night-line); border-radius: 20px; padding: 18px; }
.radar-box svg { display: block; width: 100%; max-width: 520px; min-width: 460px; height: auto; margin: 0 auto; }
.radar-box text { font-family: var(--mono); }
.verdict-k { margin-top: 10px; text-align: center; font: 700 15px/1.3 var(--mono); color: #a9bf8f; min-height: 1.3em; }
.verdict-k.veto { color: #ec9488; }
.k-actions { display: flex; justify-content: center; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
.k-btn { border: 1px solid rgba(236,233,223,.3); background: transparent; color: var(--night-text); border-radius: 999px; padding: 9px 14px; font: 600 13px/1 var(--sans); cursor: pointer; }
.k-btn[aria-pressed="true"] { background: #ec9488; color: #141413; border-color: #ec9488; }
.k-stats { display: flex; gap: 32px; flex-wrap: wrap; margin-top: 30px; }
.k-stats div b { display: block; font: 600 34px/1 var(--display); }
.k-stats div > span { font-size: 13.5px; color: var(--night-mute); }
.k-docs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 30px; }
@media (max-width: 900px) { .k-docs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .k-docs { grid-template-columns: minmax(0, 1fr); } }
.k-doc { display: block; text-decoration: none; background: var(--night-2); border: 1px solid var(--night-line); border-radius: 16px; padding: 16px; transition: border-color .2s, transform .2s; }
.k-doc:hover { border-color: #9fbfe0; transform: translateY(-3px); }
.k-doc small { font: 600 11px/1 var(--mono); letter-spacing: .06em; color: #9fbfe0; text-transform: uppercase; }
.k-doc b { display: block; margin-top: 8px; font-size: 15px; overflow-wrap: anywhere; }
.k-doc > span { display: block; margin-top: 6px; font-size: 13.5px; color: var(--night-mute); }
.k-more { color: #9fbfe0; font-weight: 600; text-decoration: none; }

/* ── library marquee ── */
.lib { overflow: hidden; }
.marquee { margin-top: 34px; display: grid; gap: 16px; }
.mrow { overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); }
.mtrack { display: flex; gap: 16px; width: max-content; animation: slide var(--t, 80s) linear infinite; }
.mrow.rev .mtrack { animation-direction: reverse; }
.mrow:hover .mtrack { animation-play-state: paused; }
@keyframes slide { to { transform: translateX(-50%); } }
.mfig { margin: 0; width: 300px; flex: none; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 10px; }
.mfig img { display: block; width: 100%; height: 170px; object-fit: contain; background: #fff; border-radius: 10px; }
.mfig figcaption { margin-top: 8px; font: 500 12px/1.3 var(--mono); color: var(--mute); display: flex; justify-content: space-between; gap: 8px; }
.gals { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
.gals a { text-decoration: none; border: 1px solid var(--line-2); background: var(--card); border-radius: 999px; padding: 9px 14px; font: 600 13.5px/1 var(--sans); }
.gals a:hover { border-color: var(--ink); }

/* ── latest ── */
.latest { background: var(--paper-2); }
.l-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 34px; }
@media (max-width: 1000px) { .l-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) { .l-grid { grid-template-columns: minmax(0, 1fr); } }
.lcard { background: var(--card); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; }
.lart { height: 140px; position: relative; overflow: hidden; }
.lbody { padding: 18px; display: flex; flex-direction: column; flex: 1; }
.lbody time { font: 600 12px/1 var(--mono); color: var(--mute); }
.lbody h3 { margin-top: 8px; font-size: 19px; }
.lbody p { margin: 8px 0 0; font-size: 14.5px; color: var(--mute); }
.lbody .ll { margin-top: auto; padding-top: 14px; display: flex; flex-wrap: wrap; gap: 12px; }
.lbody .ll a { font-weight: 600; font-size: 14px; color: var(--orange-ink); text-decoration: none; }
.lbody .ll a:hover { text-decoration: underline; }
.art-ladder { background: #faf9f5; display: flex; align-items: flex-end; gap: 8px; padding: 18px 20px 0; }
.art-ladder i { flex: 1; border-radius: 6px 6px 0 0; transform-origin: bottom; }
.js .art-ladder i { transform: scaleY(.15); transition: transform .9s cubic-bezier(.2,.8,.2,1); }
.js .in .art-ladder i { transform: none; }
.js .in .art-ladder i:nth-child(2) { transition-delay: .12s; } .js .in .art-ladder i:nth-child(3) { transition-delay: .24s; } .js .in .art-ladder i:nth-child(4) { transition-delay: .36s; }
.art-rework { display: grid; grid-template-columns: repeat(3, 1fr); }
.art-rework div { display: grid; place-items: center; font: 600 24px/1 var(--display); }
.art-relief { background: #efe3cd; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 22px; }
.art-relief i { border-radius: 10px; box-shadow: 5px 5px 10px #c9b58f, -5px -5px 10px #fffaf0; background: #efe3cd; }
.art-relief i:nth-child(2), .art-relief i:nth-child(7) { box-shadow: inset 4px 4px 8px #c9b58f, inset -4px -4px 8px #fffaf0; }
.art-relief i:nth-child(4) { background: linear-gradient(145deg, #f9922f, #dd731a); }
.art-3d { background: radial-gradient(60% 70% at 50% 30%, #2b3a52, #0e1420); display: grid; place-items: center; perspective: 400px; }
.art-3d .die { width: 92px; height: 92px; transform: rotateX(56deg) rotateZ(45deg); background: linear-gradient(135deg, #3a4e6c, #1d2a3d); border: 1px solid #5aa0eb; box-shadow: 0 0 30px rgba(90,160,235,.35); position: relative; }
.art-3d .die::before { content: ""; position: absolute; inset: 24px; border: 1px solid #5aa0eb; background: rgba(90,160,235,.15); }
.art-3d .bit { position: absolute; width: 8px; height: 8px; border-radius: 2px; background: #ffd27a; box-shadow: 0 0 12px #ffd27a; left: 6px; top: 40px; }
.js .in .art-3d .bit { animation: bus 2.6s linear infinite; }
@keyframes bus { 0% { left: 6px; top: 40px; } 50% { left: 76px; top: 40px; } 100% { left: 76px; top: 76px; } }

/* ── install ── */
.i-grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: clamp(22px, 3vw, 44px); margin-top: 34px; align-items: start; }
@media (max-width: 980px) { .i-grid { grid-template-columns: minmax(0, 1fr); } }
.tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.tab { border: 1px solid var(--line-2); background: var(--card); border-radius: 999px; padding: 9px 14px; font: 600 13.5px/1 var(--sans); cursor: pointer; }
.tab[aria-selected="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.i-side { display: grid; gap: 14px; }
.i-card { background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 18px; }
.i-card h3 { font-size: 17px; }
.i-card p { margin: 8px 0 0; font-size: 14.5px; color: var(--mute); }
.i-card a { color: var(--orange-ink); font-weight: 600; text-decoration: none; }
.i-card a:hover { text-decoration: underline; }

/* ── docs map ── */
.d-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 34px; }
@media (max-width: 980px) { .d-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .d-grid { grid-template-columns: minmax(0, 1fr); } }
.dcard { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px 20px 20px 24px; position: relative; overflow: hidden; }
.dcard::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--c, var(--orange)); }
.dcard small { font: 600 11.5px/1 var(--mono); letter-spacing: .06em; text-transform: uppercase; color: var(--mute); }
.dcard h3 { margin-top: 10px; font-size: 18px; }
.dcard p { margin: 8px 0 0; font-size: 14.5px; color: var(--mute); }
.dcard ul { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 6px; }
.dcard li a { color: var(--orange-ink); font-weight: 600; text-decoration: none; font-size: 14.5px; }
.dcard li a:hover { text-decoration: underline; }
.dcard .voices { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.dcard .voices a { text-decoration: none; font: 600 12.5px/1 var(--mono); padding: 7px 10px; border-radius: 999px; border: 1px solid var(--line-2); }
.dcard .voices a:hover { border-color: var(--ink); }

/* ── footer ── */
footer { background: var(--night); color: var(--night-mute); padding-block: 64px calc(48px + env(safe-area-inset-bottom, 0px)); font-size: 14px; }
.f-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; flex-wrap: wrap; padding-bottom: 34px; border-bottom: 1px solid var(--night-line); }
.f-top h2 { color: var(--night-text); font-size: clamp(26px, 3.4vw, 40px); margin: 0; }
.f-voices { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.f-voices a { text-decoration: none; color: var(--night-text); border: 1px solid var(--night-line); border-radius: 999px; padding: 7px 12px; font: 600 12.5px/1 var(--mono); }
.f-voices a:hover { border-color: var(--night-text); }
.f-cols { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 24px; margin-top: 34px; }
@media (max-width: 1000px) { .f-cols { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 560px) { .f-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.f-cols h5 { margin: 0 0 12px; font: 600 12px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--night-text); }
.f-cols a { display: block; text-decoration: none; padding: 3px 0; color: var(--night-mute); font-size: 13.5px; overflow-wrap: anywhere; }
.f-cols a:hover { color: var(--night-text); }
.f-bot { margin-top: 34px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; }
.f-bot a { color: var(--night-text); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  .mrow { overflow-x: auto; -webkit-mask-image: none; mask-image: none; }
}
</style>
</head>
<body>

<nav class="nav" aria-label="Site">
  <div class="wrap">
    <a class="brand" href="#top">
      <svg class="brand-mark" viewBox="0 0 26 26" aria-hidden="true"><polygon points="13,2 24,22 2,22" fill="none" stroke="#e8a184" stroke-width="2" stroke-linejoin="round"/><path d="M13 2 L13 22" stroke="#ece9df" stroke-width="1.2" opacity=".5"/></svg>
      sky-skills
    </a>
    <div class="nav-links">
      <a href="#voices"><span class="lang-en">Voices</span><span class="lang-zh">十二种风格</span></a>
      <a href="#table"><span class="lang-en">All skills</span><span class="lang-zh">全部 skill</span></a>
      <a href="#harness"><span class="lang-en">Harness</span><span class="lang-zh">评审回路</span></a>
      <a href="#kernel"><span class="lang-en">Kernel</span><span class="lang-zh">内核</span></a>
      <a href="#library"><span class="lang-en">Diagrams</span><span class="lang-zh">图例</span></a>
      <a href="#install"><span class="lang-en">Install</span><span class="lang-zh">安装</span></a>
      <a href="#docs"><span class="lang-en">Docs</span><span class="lang-zh">文档</span></a>
    </div>
    <button class="lang-btn" type="button" aria-label="Switch language / 切换语言">中 / EN</button>
    <a class="gh" href="https://github.com/TbusOS/sky-skills">GitHub</a>
  </div>
</nav>

<header class="hero" id="top">
  <div class="wrap">
    <div class="hero-top">
      <div>
        <span class="kicker"><span class="lang-en">Claude Code Skills · MIT</span><span class="lang-zh">Claude Code Skills · MIT 开源</span></span>
        <h1>
          <span class="lang-en"><span class="l1">One request.</span><br><span class="l2">Twelve voices.</span><br><span class="l3">One judge.</span></span>
          <span class="lang-zh"><span class="l1">一个需求,</span><br><span class="l2">十二种声音,</span><br><span class="l3">一个裁判。</span></span>
        </h1>
      </div>
      <div>
        <p class="lede">
          <span class="lang-en">sky-skills is a folder of skills for Claude Code: kernel engineering, technical PDFs, video and documents, and twelve design voices that each render HTML their own way. The generators never grade their own work — a separate reviewer reads only the rendered page, and the numbers on this page are checked against the disk.</span>
          <span class="lang-zh">sky-skills 是一组给 Claude Code 用的 skill:内核开发、读技术 PDF、做视频和文档,还有十二个各自渲染 HTML 的设计风格。生成的一方从不给自己打分 —— 另有一个评审只看渲染出来的页面;这一页上的数字,也由脚本对着磁盘核对。</span>
        </p>
        <div class="cta">
          <a class="btn btn--hot" href="#install"><span class="lang-en">Install in 60 seconds</span><span class="lang-zh">60 秒装好</span></a>
          <a class="btn btn--line" href="#table"><span class="lang-en">Browse every skill</span><span class="lang-zh">看全部 skill</span></a>
        </div>
      </div>
    </div>

    <div class="stage" id="stage" role="img" aria-label="Illustration: a request passes a trigger match, splits into twelve design voices, and the picked page is checked">
      <svg class="beams" id="beams" aria-hidden="true"></svg>
      <div class="req" id="req" aria-hidden="true">
        <span class="req-label"><span class="lang-en">a request</span><span class="lang-zh">一个需求</span></span>
        <span class="req-text" id="req-text"></span>
      </div>
      <div class="prism" id="prism" aria-hidden="true">
        <svg viewBox="0 0 120 112">
          <defs>
            <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a9bcc"/><stop offset=".5" stop-color="#c9913f"/><stop offset="1" stop-color="#d97757"/></linearGradient>
            <filter id="pblur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
          </defs>
          <polygon class="glow" points="60,6 114,104 6,104" fill="url(#pg)" filter="url(#pblur)"/>
          <polygon points="60,6 114,104 6,104" fill="rgba(20,20,19,.55)" stroke="url(#pg)" stroke-width="2" stroke-linejoin="round"/>
        </svg>
        <span class="prism-label">TRIGGER<br>match</span>
      </div>
      <div class="tiles" id="tiles" aria-hidden="true"></div>
      <div class="scan" id="scan" aria-hidden="true"></div>
    </div>
    <p class="stage-cap">
      <span class="lang-en">Illustration. A request enters, the skill whose TRIGGER words match picks it up, and design-review checks what was rendered. Each tile uses the real palette and typeface of its skill.</span>
      <span class="lang-zh">示意图。需求进来,TRIGGER 关键词对上的那个 skill 接手,design-review 再检查渲染出来的页面。每块小页面用的都是对应 skill 的真实配色和字体。</span>
    </p>

    <div class="stats">
      <div class="stat"><b data-count="28">28</b> <span><span class="lang-en">skills total</span><span class="lang-zh">全部 28 个 skill</span></span></div>
      <div class="stat"><b data-count="12">12</b> <span><span class="lang-en">design skills</span><span class="lang-zh">个设计 skill</span></span></div>
      <div class="stat"><b data-count="155">155</b> <span><span class="lang-en">diagram templates</span><span class="lang-zh">张图例模板</span></span></div>
      <div class="stat"><b data-count="105">105</b> <span><span class="lang-en">known-bugs</span><span class="lang-zh">条 known-bug</span></span></div>
      <div class="stat"><b data-count="148">148</b> <span><span class="lang-en">eval cases (kernel)</span><span class="lang-zh">个内核用例</span></span></div>
    </div>
  </div>
</header>

<section id="voices">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">Twelve voices · one paragraph</span><span class="lang-zh">十二种风格 · 同一段内容</span></span>
    <h2 class="rv"><span class="lang-en">Same content. Twelve ways to say it.</span><span class="lang-zh">同一段内容,十二种说法。</span></h2>
    <p class="lede rv"><span class="lang-en">Each design skill fixes an identity — palette, type, material — and leaves the rest to the model. Pick a voice: the page below re-renders in that skill's real colours and fonts. It cycles on its own until you click.</span><span class="lang-zh">每个设计 skill 只定死自己的身份:配色、字体、质感,其余交给模型。点一个风格,下面这页会换成那个 skill 的真实配色和字体重排一遍。不点的时候它自己轮播。</span></p>
    <div class="lab rv">
      <div class="chips" id="chips" role="group" aria-label="Design voices"></div>
      <div class="spec-frame">
        <div class="spec" id="spec" data-voice="anthropic">
          <div class="spec-nav"><b>sky·ota</b><span><span class="lang-en">Docs</span><span class="lang-zh">文档</span></span><span><span class="lang-en">Status</span><span class="lang-zh">状态</span></span></div>
          <div class="spec-body">
            <div class="spec-text">
              <div class="spec-kick"><span class="lang-en">A/B update</span><span class="lang-zh">A/B 升级</span></div>
              <h4><span class="lang-en">Power cut mid-update? It still boots.</span><span class="lang-zh">升级到一半断电,照样开机。</span></h4>
              <p><span class="lang-en">The new firmware goes into slot B. Only after it is written and verified does the next boot switch to B. Cut the power halfway and slot A is untouched, so the device boots as before.</span><span class="lang-zh">新固件写进 B 槽。写完、校验通过,下次启动才切到 B。中途断电,A 槽原封不动,设备照常启动。</span></p>
              <span class="spec-btn"><span class="lang-en">See the flow</span><span class="lang-zh">看升级流程</span></span>
            </div>
            <div class="slots">
              <div class="slot live" id="slotA"><span class="k">A</span><div><b><span class="lang-en">Slot A</span><span class="lang-zh">A 槽</span></b><small><span class="lang-en">running, untouched</span><span class="lang-zh">正在运行,不动它</span></small></div></div>
              <div class="slot" id="slotB"><span class="k">B</span><div><b><span class="lang-en">Slot B</span><span class="lang-zh">B 槽</span></b><small><span class="lang-en">writing new firmware</span><span class="lang-zh">写入新固件</span></small><div class="prog"><i id="progB"></i></div></div></div>
              <div class="verdict" id="slotV"></div>
            </div>
          </div>
          <div class="spec-foot">
            <div><b>2</b><span><span class="lang-en">slots, one kept safe</span><span class="lang-zh">个槽,总有一个完好</span></span></div>
            <div><b>1</b><span><span class="lang-en">switch, after verify</span><span class="lang-zh">次切换,校验后才切</span></span></div>
            <div><b>0</b><span><span class="lang-en">boots from a half-written slot</span><span class="lang-zh">次从写了一半的槽启动</span></span></div>
          </div>
        </div>
      </div>
      <aside class="vinfo" id="vinfo" aria-live="polite"></aside>
    </div>
  </div>
</section>

<section id="table" style="background:var(--card);">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">The lineup</span><span class="lang-zh">全部成员</span></span>
    <h2 class="rv"><span class="lang-en">All 28 skills, numbered in the order they arrived.</span><span class="lang-zh">全部 28 个 skill,按加入仓库的先后编号。</span></h2>
    <p class="lede rv"><span class="lang-en">Hover a tile and the skills it works with light up; click it for what it does, how to trigger it and where to see it. Blue builds systems and content, orange is a design voice, green judges, plans and keeps things current.</span><span class="lang-zh">鼠标移到一格上,和它配合的 skill 会亮起来;点一下看它做什么、怎么触发、去哪看。蓝色是系统与内容,橙色是设计风格,绿色负责评审、规划和更新。</span></p>
    <div class="fams rv" id="fams" role="group" aria-label="Filter by family">
      <button class="fam-btn" type="button" data-f="all" aria-pressed="true"><i style="--c:var(--ink)"></i><span class="lang-en">All</span><span class="lang-zh">全部</span> · 26</button>
      <button class="fam-btn" type="button" data-f="sys" aria-pressed="false"><i style="--c:var(--fam-sys)"></i><span class="lang-en">Systems &amp; content</span><span class="lang-zh">系统与内容</span> · 8</button>
      <button class="fam-btn" type="button" data-f="des" aria-pressed="false"><i style="--c:var(--fam-des)"></i><span class="lang-en">Design voices</span><span class="lang-zh">设计风格</span> · 12</button>
      <button class="fam-btn" type="button" data-f="har" aria-pressed="false"><i style="--c:var(--fam-har)"></i><span class="lang-en">Harness &amp; workflow</span><span class="lang-zh">评审与工作流</span> · 7</button>
    </div>
    <div class="ptable rv" id="ptable">
      <div class="pgroup" data-g="sys"><h3><i style="--c:var(--fam-sys)"></i><span class="lang-en">Systems &amp; content</span><span class="lang-zh">系统与内容</span></h3><div class="pgrid" style="--cols:4"></div></div>
      <div class="pgroup" data-g="des"><h3><i style="--c:var(--fam-des)"></i><span class="lang-en">Design voices</span><span class="lang-zh">设计风格</span></h3><div class="pgrid" style="--cols:6"></div></div>
      <div class="pgroup" data-g="har"><h3><i style="--c:var(--fam-har)"></i><span class="lang-en">Harness &amp; workflow</span><span class="lang-zh">评审与工作流</span></h3><div class="pgrid" style="--cols:4"></div></div>
    </div>
    <div class="pdetail rv" id="pdetail" aria-live="polite"></div>
    <noscript><p class="note">The interactive table needs JavaScript; every skill is also listed in the footer.</p></noscript>
  </div>
</section>

<section id="growth">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">How it grew</span><span class="lang-zh">怎么长起来的</span></span>
    <h2 class="rv"><span class="lang-en">From one kernel skill to twenty-eight.</span><span class="lang-zh">从一个内核 skill,长到 28 个。</span></h2>
    <!-- facts-ignore: "four design voices" is what arrived on 2026-04-19, a dated step of the chart, not today's count -->
    <p class="lede rv"><span class="lang-en">Each step is the day a SKILL.md first landed in git (<code>git log --diff-filter=A</code>). Four design voices arrived on the same day; the first evaluator came one day later. Hover a dot to see which skill it was.</span><span class="lang-zh">每一级台阶是一个 SKILL.md 第一次进 git 的那天(<code>git log --diff-filter=A</code>)。四个设计风格同一天加入;第一个评审第二天就到了。鼠标移到圆点上看是哪个 skill。</span></p>
    <div class="growth rv" id="growth"><div class="pan"><svg id="gsvg" viewBox="0 0 1000 330" role="img" aria-label="Cumulative number of skills from 2026-03-18 to 2026-10-07"></svg></div><div class="g-tip" id="gtip"></div></div>
  </div>
</section>

<section id="harness" class="harness">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">The harness</span><span class="lang-zh">评审回路</span></span>
    <h2 class="rv"><span class="lang-en">Generators never grade their own work.</span><span class="lang-zh">生成的一方,从不给自己打分。</span></h2>
    <p class="lede rv"><span class="lang-en">The twelve design skills generate. design-review lives in another folder and sees only the rendered page. Every miss it learns from becomes a known-bug row and a new check, so the same bug is not missed twice. The idea comes from Anthropic's <a href="https://www.anthropic.com/engineering/harness-design-long-running-apps">harness design for long-running apps</a>.</span><span class="lang-zh">十二个设计 skill 负责生成。design-review 放在另一个目录,只看渲染出来的页面。它每漏掉一次,就多一条 known-bug 和一项新检查,同一个问题不会漏第二次。思路来自 Anthropic 的 <a href="https://www.anthropic.com/engineering/harness-design-long-running-apps">harness design for long-running apps</a>。</span></p>
    <div class="h-grid">
      <div class="ring-box rv">
        <div class="pan ring-pan"><svg id="ring" viewBox="0 0 560 520" role="img" aria-label="The review loop: generate, objective check, gate chain, optional critic, learn, known-bugs, back to the generators">
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#a8a496"/></marker>
          </defs>
          <circle cx="280" cy="250" r="178" fill="none" stroke="#f0ede3" stroke-width="22"/>
          <path id="ringpath" d="M280,72 A178,178 0 1,1 279.9,72" fill="none" stroke="#d9d6cb" stroke-width="2" stroke-dasharray="4 7"/>
          <g id="packets"></g>
          <g id="ringnodes"></g>
          <g id="ringmid"></g>
        </svg></div>
        <div class="ring-legend"><span><i style="background:#788c5d"></i><span class="lang-en">passes</span><span class="lang-zh">通过</span></span><span><i style="background:#a14238"></i><span class="lang-en">caught → new rule</span><span class="lang-zh">拦下 → 新规则</span></span></div>
        <div class="kb"><span class="lang-en">visual-audit: 58 checks · 105 known-bugs</span><span class="lang-zh">visual-audit.mjs(58 项)· 已收录 105 条 known-bug</span></div>
      </div>
      <div>
        <div class="suites rv">
          <h3><span class="lang-en">Seven self-test suites, one run</span><span class="lang-zh">七套自测,一次跑完</span></h3>
          <p class="note" style="margin-top:6px;"><span class="lang-en">Each suite tests a checker, including cases that are broken on purpose and must be reported. Numbers from the last full run (__SUITES_DATE__).</span><span class="lang-zh">每一套测的是一个检查脚本,里面有故意做坏、必须报出来的用例。数字来自最近一次完整运行(__SUITES_DATE__)。</span></p>
          <div id="suites" style="margin-top:10px;"></div>
        </div>
        <div class="term typing rv" id="factsterm">
          <div class="term-bar"><i></i><i></i><i></i>&nbsp; <span class="lang-en">the numbers on these pages are checked too</span><span class="lang-zh">这些页面上的数字也在受检</span></div>
<pre><span class="ln p">$ node skills/design-review/scripts/facts.mjs</span>
<span class="ln">stale counts · documentation (27 across 6 file(s)):</span>
<span class="ln">  index.html</span>
<!-- facts-ignore: quoted output of facts.mjs from 2026-10-07, the day the 25th skill landed --><span class="ln e">    :179   skills-total     says 24, disk says 25   «24 skills.»</span>
<!-- facts-ignore: quoted output of facts.mjs from 2026-10-07, the day the 25th skill landed --><span class="ln e">    :180   skills-total     says 24, disk says 25   «24 个 skill。»</span>
<span class="ln">  docs/INSTALL.html</span>
<!-- facts-ignore: quoted output of facts.mjs from 2026-10-07, the day the 25th skill landed --><span class="ln e">    :165   skills-total     says 24, disk says 25   «all 24 skills»</span>
<span class="ln w">✗ 27 problem(s) must be fixed  ·  16 more in showcase demos</span>
<span class="ln p">$ # fix the counts, run it again</span>
<span class="ln g">✓ facts clean</span></pre>
        </div>
        <p class="note rv"><span class="lang-en">Real output from 2026-10-07, the day the 25th skill landed: 27 stale counts in the documentation and 16 in the showcase demos, all fixed before the commit. Three of the lines are shown.</span><span class="lang-zh">2026-10-07 加入第 25 个 skill 当天的真实输出:文档里 27 处、展示页里 16 处过时的数字,提交前全部改掉。这里只摘了三行。</span></p>
      </div>
    </div>
  </div>
</section>

<section id="kernel" class="kernel">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">Spotlight · systems</span><span class="lang-zh">重点 · 系统</span></span>
    <h2 class="rv"><span class="lang-en">A kernel expert that has to show its sources.</span><span class="lang-zh">一个必须拿出处的内核专家。</span></h2>
    <p class="lede rv"><span class="lang-en">linux-kernel-dev writes, reviews and debugs drivers, Kconfig, device trees and patches across 44 subsystems. Every answer carries a [CLAIMS] block. fact-gate looks each symbol up in real 6.1 and 7.0 trees; then seven critics score the answer, and a safety failure vetoes it.</span><span class="lang-zh">linux-kernel-dev 写、审、调驱动、Kconfig、设备树和补丁,覆盖 44 个子系统。每个回答都带一段 [CLAIMS]。fact-gate 到真实的 6.1 和 7.0 源码树里逐个查符号;再由七个评审打分,安全一项不过就整份否决。</span></p>
    <div class="k-grid">
      <div class="claims rv" id="claims">
        <div class="ans"><span class="lang-en">"Guard the ring-buffer update with <code>spin_lock_irqsave()</code>, turn on <code>CONFIG_DEBUG_ATOMIC_SLEEP</code> while testing, and allocate the buffer with <code>devm_ring_buffer_alloc()</code>."</span><span class="lang-zh">「环形缓冲区的更新用 <code>spin_lock_irqsave()</code> 保护,测试时打开 <code>CONFIG_DEBUG_ATOMIC_SLEEP</code>,缓冲区用 <code>devm_ring_buffer_alloc()</code> 分配。」</span></div>
        <div class="hd">[CLAIMS] → fact-gate</div>
        <div class="cl" data-r="ok"><span class="mk">✓</span><span class="what">spin_lock_irqsave()<span class="where">include/linux/spinlock.h:379</span></span></div>
        <div class="cl" data-r="ok"><span class="mk">✓</span><span class="what">CONFIG_DEBUG_ATOMIC_SLEEP<span class="where">lib/Kconfig.debug:1473</span></span></div>
        <div class="cl" data-r="bad"><span class="mk">✗</span><span class="what">devm_ring_buffer_alloc()<span class="where"><span class="lang-en">0 hits in the tree → answer rejected</span><span class="lang-zh">全树 0 处 → 回答被拒</span></span></span></div>
        <p class="note" style="color:var(--night-mute);"><span class="lang-en">Illustration, but every lookup is real: checked against one Linux 6.1.141 tree. The invented symbol is exactly what fact-gate exists to stop.</span><span class="lang-zh">示意,但每次查找都是真的:在一棵 Linux 6.1.141 源码树里核对过。编出来的那个符号,正是 fact-gate 要拦下的东西。</span></p>
      </div>
      <div class="radar-box rv">
        <div class="pan"><svg id="radar" viewBox="0 0 520 340" role="img" aria-label="Seven critic axes with their weights"></svg></div>
        <div class="verdict-k" id="kverdict"></div>
        <div class="k-actions">
          <button class="k-btn" type="button" id="kveto" aria-pressed="false"><span class="lang-en">Fail the safety axis</span><span class="lang-zh">让安全一项不过</span></button>
        </div>
        <p class="note" style="color:var(--night-mute);text-align:center;"><span class="lang-en">Weights from docs/KERNEL-HARNESS.html; the scores drawn are illustrative.</span><span class="lang-zh">权重来自 docs/KERNEL-HARNESS.html;图上的分数是示意。</span></p>
      </div>
    </div>
    <div class="k-stats rv">
      <div><b>44</b> <span><span class="lang-en">subsystems mapped</span><span class="lang-zh">个子系统</span></span></div>
      <div><b>148</b> <span><span class="lang-en">frozen eval cases</span><span class="lang-zh">个冻结用例</span></span></div>
      <div><b>7</b> <span><span class="lang-en">critic axes, safety can veto</span><span class="lang-zh">个评审维度,安全可一票否决</span></span></div>
    </div>
    <div class="k-docs">
      <a class="k-doc rv" href="docs/KERNEL-HARNESS.html"><small><span class="lang-en">Architecture</span><span class="lang-zh">架构</span></small><b>KERNEL-HARNESS</b><span><span class="lang-en">The self-improvement engine, the subsystem map and the 7-axis panel.</span><span class="lang-zh">自我改进引擎、子系统地图和 7 维评审。</span></span></a>
      <a class="k-doc rv" href="docs/KERNEL-CAPABILITIES.html"><small><span class="lang-en">Capabilities</span><span class="lang-zh">能力</span></small><b>KERNEL-CAPABILITIES</b><span><span class="lang-en">What it can do, and a live 7-critic demo on a buggy driver.</span><span class="lang-zh">能做什么,外加一个给有 bug 的驱动打分的现场演示。</span></span></a>
      <a class="k-doc rv" href="docs/KERNEL-CODE-REVIEW.html"><small><span class="lang-en">Research</span><span class="lang-zh">研究</span></small><b>KERNEL-CODE-REVIEW</b><span><span class="lang-en">How Google's review dimensions map onto the 7 axes.</span><span class="lang-zh">Google 的代码评审维度怎么对应到 7 个评审轴。</span></span></a>
      <a class="k-doc rv" href="docs/KERNEL-REPOS-SURVEY.html"><small><span class="lang-en">Survey</span><span class="lang-zh">调研</span></small><b>KERNEL-REPOS-SURVEY</b><span><span class="lang-en">Kernel community repos on GitHub, verified one by one.</span><span class="lang-zh">GitHub 上的内核社区仓库,逐个核实。</span></span></a>
    </div>
    <p class="note" style="margin-top:18px;"><a class="k-more" href="docs/KERNEL-CAPABILITIES.html#use"><span class="lang-en">How to use it →</span><span class="lang-zh">怎么用 →</span></a></p>
  </div>
</section>

<section id="library" class="lib">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">Diagram library</span><span class="lang-zh">图例库</span></span>
    <h2 class="rv"><span class="lang-en">155 figures you copy instead of draw.</span><span class="lang-zh">155 张现成的图,抄过去就能用。</span></h2>
    <p class="lede rv"><span class="lang-en">Counted with <code>ls skills/*/templates/diagrams/*.svg</code>: 193 anthropic, 194 apple, 25 glass, 8 ember, 8 sage, 3 primer — call chains, register bitfields, tolerance stacks, power trees, cost waterfalls. Every tile below is one of those files. Hover to pause.</span><span class="lang-zh">用 <code>ls skills/*/templates/diagrams/*.svg</code> 数的:anthropic 193、apple 194、glass 25、ember 8、sage 8、primer 3 —— 调用链、寄存器位域、公差链、电源树、成本瀑布。下面每一格都是其中一个文件。鼠标移上去会停。</span></p>
  </div>
  <div class="marquee rv" id="marquee">
    <div class="mrow" style="--t:110s"><div class="mtrack" data-row="0"></div></div>
    <div class="mrow rev" style="--t:120s"><div class="mtrack" data-row="1"></div></div>
  </div>
  <div class="wrap">
    <div class="gals rv">
      <a href="demos/anthropic-design/diagrams.html"><span class="lang-en">anthropic gallery · 202 figures</span><span class="lang-zh">anthropic 图集 · 202 张</span></a>
      <a href="demos/apple-design/diagrams.html"><span class="lang-en">apple gallery · 195 figures</span><span class="lang-zh">apple 图集 · 195 张</span></a>
      <a href="demos/glass-design/diagrams.html"><span class="lang-en">glass gallery · 25 figures</span><span class="lang-zh">glass 图集 · 25 张</span></a>
      <a href="demos/ember-design/diagrams.html"><span class="lang-en">ember gallery · 8 figures</span><span class="lang-zh">ember 图集 · 8 张</span></a>
      <a href="demos/sage-design/diagrams.html"><span class="lang-en">sage gallery · 8 figures</span><span class="lang-zh">sage 图集 · 8 张</span></a>
      <a href="demos/atelier-design/diagrams.html"><span class="lang-en">atelier gallery · 13 figures</span><span class="lang-zh">atelier 图集 · 13 张</span></a>
      <a href="demos/eclat-design/diagrams.html"><span class="lang-en">eclat lookbook · 8 compositions</span><span class="lang-zh">eclat lookbook · 8 幅</span></a>
      <a href="demos/primer-design/diagrams.html"><span class="lang-en">primer pictures · 25 drawings</span><span class="lang-zh">primer 插画集 · 25 幅</span></a>
      <a href="demos/primer-design/tech/index.html"><span class="lang-en">primer technical set</span><span class="lang-zh">primer 技术图解</span></a>
      <a href="demos/lectern-design/diagrams.html"><span class="lang-en">lectern board pack</span><span class="lang-zh">lectern board pack</span></a>
      <a href="demos/relief-design/diagrams.html"><span class="lang-en">relief figure index</span><span class="lang-zh">relief 框图索引</span></a>
      <a href="demos/graphite-design/diagrams.html"><span class="lang-en">graphite gallery · 37 figures</span><span class="lang-zh">graphite 图例库 · 37 张</span></a>
      <a href="demos/riso-brief-design/diagrams.html"><span class="lang-en">riso-brief figure gallery</span><span class="lang-zh">riso-brief 图例库</span></a>
      <a href="demos/anthropic-design/hardware.html"><span class="lang-en">hardware data path</span><span class="lang-zh">硬件数据通路</span></a>
      <a href="demos/anthropic-design/bringup.html"><span class="lang-en">panel bring-up</span><span class="lang-zh">屏的点亮</span></a>
      <a href="demos/anthropic-design/packaging.html"><span class="lang-en">chip assembly</span><span class="lang-zh">芯片装配</span></a>
      <a href="demos/anthropic-design/one-bit.html"><span class="lang-en">one bit</span><span class="lang-zh">一个比特</span></a>
      <a href="demos/anthropic-design/reading.html"><span class="lang-en">how a figure reads</span><span class="lang-zh">图怎么被读</span></a>
      <a href="demos/anthropic-design/pressure.html"><span class="lang-en">where time goes</span><span class="lang-zh">时间去哪儿了</span></a>
    </div>
  </div>
</section>

<section id="latest" class="latest">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">Recently</span><span class="lang-zh">最近</span></span>
    <h2 class="rv"><span class="lang-en">What landed lately.</span><span class="lang-zh">最近加了什么。</span></h2>
    <div class="l-grid">
      <article class="lcard rv">
        <div class="lart art-ladder" aria-hidden="true"><i style="height:30%;background:#788c5d"></i><i style="height:52%;background:#6a9bcc"></i><i style="height:74%;background:#c9913f"></i><i style="height:96%;background:#a14238"></i></div>
        <div class="lbody"><time datetime="2026-10-07">2026-10-07</time><h3>explain-ladder</h3>
          <p><span class="lang-en">Pick the form before you write: text, diagram, throwaway page, or — only after a yes — video.</span><span class="lang-zh">先选形式再动笔:文字、图、看懂就扔的网页,视频要你点头才做。</span></p>
          <div class="ll"><a href="demos/explain-ladder/index.html"><span class="lang-en">See demo</span><span class="lang-zh">看 demo</span></a></div></div>
      </article>
      <article class="lcard rv">
        <div class="lart art-rework" aria-hidden="true"><div style="background:#faf9f5;color:#a8502f">An</div><div style="background:#ffffff;color:#0066cc;border-left:1px solid #e8e6dc">Ap</div><div style="background:#0b1020;color:#22d3ee">Gl</div></div>
        <div class="lbody"><time datetime="2026-10-07">2026-10-07</time><h3><span class="lang-en">Three voices, reworked</span><span class="lang-zh">三个风格改版</span></h3>
          <p><span class="lang-en">anthropic, apple and glass now fix only their identity; layout and motion are the model's call. The same intro page in all three:</span><span class="lang-zh">anthropic、apple、glass 只定死身份,版式和动画交给模型。同一页内容的三个版本:</span></p>
          <div class="ll"><a href="demos/anthropic-design/explainer.html">anthropic</a><a href="demos/apple-design/explainer.html">apple</a><a href="demos/glass-design/explainer.html">glass</a></div></div>
      </article>
      <article class="lcard rv">
        <div class="lart art-relief" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="lbody"><time datetime="2026-09-15">2026-09-15</time><h3>relief-design</h3>
          <p><span class="lang-en">Technical diagrams where depth is the legend: raised exists, sunken is out of reach.</span><span class="lang-zh">深度就是图例的技术框图:凸起是存在的,凹陷是够不到的。</span></p>
          <div class="ll"><a href="demos/relief-design/index.html"><span class="lang-en">See demo</span><span class="lang-zh">看 demo</span></a><a href="skills/relief-design/references/canonical/diagram.html"><span class="lang-en">Diagram shapes</span><span class="lang-zh">框图形状</span></a></div></div>
      </article>
      <article class="lcard rv">
        <div class="lart art-3d" aria-hidden="true"><div class="die"><span class="bit"></span></div></div>
        <div class="lbody"><time datetime="2026-09-06">2026-09-06</time><h3>hardware-3d</h3>
          <p><span class="lang-en">Photoreal chip explainers in one HTML file, with data moving through the die tick by tick.</span><span class="lang-zh">一个 HTML 文件里的写实芯片讲解,数据按时钟一拍一拍在芯片里走。</span></p>
          <div class="ll"><a href="demos/hardware-3d/index.html"><span class="lang-en">See demo</span><span class="lang-zh">看 demo</span></a></div></div>
      </article>
    </div>
  </div>
</section>

<section id="install">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">Install</span><span class="lang-zh">安装</span></span>
    <h2 class="rv"><span class="lang-en">Three ways. Pick your fit.</span><span class="lang-zh">三种装法,挑一种。</span></h2>
    <p class="lede rv"><span class="lang-en">A skill is a folder. Four are a lone SKILL.md (skills-sync, design-planner, design-evolve, wechat-video-publisher); the rest carry scripts/, references/ or templates/ and must be installed as the whole directory, or their scripts will not run. Restart Claude Code afterwards — skills load by their TRIGGER words, so you never call one by name.</span><span class="lang-zh">一个 skill 就是一个文件夹。只有四个是单独一份 SKILL.md(skills-sync、design-planner、design-evolve、wechat-video-publisher);其余都带 scripts/、references/ 或 templates/,必须整个目录装,不然脚本跑不起来。装完重启 Claude Code —— skill 按 TRIGGER 关键词自动加载,不用点名。</span></p>
    <div class="i-grid">
      <div class="rv">
        <div class="tabs" role="tablist">
          <button class="tab" type="button" role="tab" data-t="cli" aria-selected="true">1 · Claude Code CLI</button>
          <button class="tab" type="button" role="tab" data-t="copy" aria-selected="false"><span class="lang-en">2 · Clone + copy</span><span class="lang-zh">2 · 克隆后拷贝</span></button>
          <button class="tab" type="button" role="tab" data-t="link" aria-selected="false"><span class="lang-en">3 · Symlink (auto-updates)</span><span class="lang-zh">3 · 软链接(跟着更新)</span></button>
        </div>
        <div class="term" id="iterm"><div class="term-bar"><i></i><i></i><i></i>&nbsp; ~</div><pre id="ipre"></pre></div>
      </div>
      <div class="i-side">
        <div class="i-card rv"><h3><span class="lang-en">Runs from any directory</span><span class="lang-zh">在任何目录都能用</span></h3><p><span class="lang-en">All 28 skills, the harness slash-commands (/design-loop, /design-distill, /gdc-audit-critic) and six subagents install under ~/.claude/. The design harness finds its own engine through dr-cli, wherever you call it from.</span><span class="lang-zh">全部 28 个 skill、评审回路的斜杠命令(/design-loop、/design-distill、/gdc-audit-critic)和六个子 agent 都装在 ~/.claude/ 下。设计评审靠 dr-cli 找到自己的引擎,在哪个目录调用都行。</span></p></div>
        <div class="i-card rv"><h3><span class="lang-en">Stays current, with your say-so</span><span class="lang-zh">自动提醒,你点头才更新</span></h3><p><span class="lang-en">skills-sync notices when the repo is ahead, lists the new commits, and pulls only after you confirm. </span><span class="lang-zh">skills-sync 发现仓库有更新时列出新提交,你确认后才拉取。</span><a href="docs/INSTALL.html#stay-updated"><span class="lang-en">How the updater works →</span><span class="lang-zh">自动更新怎么工作 →</span></a></p></div>
        <div class="i-card rv"><h3><span class="lang-en">Full guide</span><span class="lang-zh">完整指南</span></h3><p><span class="lang-en">Trigger words for every skill, the bin/design-review walkthrough, cross-repo setup and a troubleshooting FAQ. </span><span class="lang-zh">每个 skill 的触发词、bin/design-review 用法、跨仓库配置和排错问答。</span><a href="docs/INSTALL.html"><span class="lang-en">Open the install guide →</span><span class="lang-zh">打开安装指南 →</span></a></p></div>
      </div>
    </div>
  </div>
</section>

<section id="docs" style="background:var(--paper-2);">
  <div class="wrap">
    <span class="kicker rv"><span class="lang-en">Documentation</span><span class="lang-zh">文档</span></span>
    <h2 class="rv"><span class="lang-en">Every deep-dive page, one map.</span><span class="lang-zh">每一张深入页面,都在这张图上。</span></h2>
    <div class="d-grid">
      <div class="dcard rv" style="--c:var(--blue)"><small><span class="lang-en">Kernel</span><span class="lang-zh">内核</span></small><h3><span class="lang-en">The flagship systems skill</span><span class="lang-zh">系统类的主力 skill</span></h3>
        <ul><li><a href="docs/KERNEL-HARNESS.html"><span class="lang-en">Architecture</span><span class="lang-zh">架构</span></a></li><li><a href="docs/KERNEL-CAPABILITIES.html"><span class="lang-en">Capabilities + live demo</span><span class="lang-zh">能力 + 现场演示</span></a></li><li><a href="docs/KERNEL-CODE-REVIEW.html"><span class="lang-en">Code-review research</span><span class="lang-zh">代码评审研究</span></a></li><li><a href="docs/KERNEL-REPOS-SURVEY.html"><span class="lang-en">Community repos survey</span><span class="lang-zh">社区仓库调研</span></a></li></ul></div>
      <!-- facts-ignore: five counts the roadmap's rendered variants, not the design skills -->
      <div class="dcard rv" style="--c:var(--olive)"><small><span class="lang-en">Harness</span><span class="lang-zh">评审回路</span></small><h3><span class="lang-en">The roadmap, in five voices</span><span class="lang-zh">同一份路线图,五种风格</span></h3>
        <!-- facts-ignore: five counts the roadmap's rendered variants, not the design skills --><p><span class="lang-en">The nine-component plan for the design harness, rendered by five of the design skills.</span><span class="lang-zh">设计评审回路的九个组件计划,挑了其中五种风格各渲染一版。</span></p>
        <div class="voices"><a href="docs/HARNESS-ROADMAP.html">anthropic</a><a href="docs/HARNESS-ROADMAP.apple.html">apple</a><a href="docs/HARNESS-ROADMAP.ember.html">ember</a><a href="docs/HARNESS-ROADMAP.sage.html">sage</a><a href="docs/HARNESS-ROADMAP.glass.html">glass</a></div></div>
      <div class="dcard rv" style="--c:var(--orange)"><small><span class="lang-en">Install</span><span class="lang-zh">安装</span></small><h3><span class="lang-en">Setup and updates</span><span class="lang-zh">安装与更新</span></h3>
        <ul><li><a href="docs/INSTALL.html"><span class="lang-en">Full install guide</span><span class="lang-zh">完整安装指南</span></a></li><li><a href="docs/INSTALL.html#stay-updated"><span class="lang-en">Auto-updater (multi-CLI)</span><span class="lang-zh">自动更新(多种 CLI)</span></a></li><li><a href="#install"><span class="lang-en">Quick install on this page</span><span class="lang-zh">本页快速安装</span></a></li></ul></div>
      <div class="dcard rv" style="--c:var(--gold)"><small><span class="lang-en">Concept</span><span class="lang-zh">概念</span></small><h3><span class="lang-en">What is a Claude Code skill?</span><span class="lang-zh">Claude Code skill 是什么?</span></h3>
        <p><span class="lang-en">A folder with a SKILL.md whose TRIGGER words tell Claude when to load it, plus any scripts, templates and references it needs. Written once, applied every time it is relevant.</span><span class="lang-zh">一个带 SKILL.md 的文件夹:TRIGGER 关键词告诉 Claude 什么时候加载它,再加上需要的脚本、模板和参考资料。写一次,每次用得上时自动生效。</span></p>
        <ul><li><a href="https://docs.anthropic.com/en/docs/claude-code/skills"><span class="lang-en">Claude Code docs: skills</span><span class="lang-zh">Claude Code 文档:skills</span></a></li></ul></div>
      <div class="dcard rv" style="--c:var(--orange)"><small><span class="lang-en">Tools</span><span class="lang-zh">工具</span></small><h3><span class="lang-en">From scattered .md links to one folder</span><span class="lang-zh">散落的 .md 链接,收进一个文件夹</span></h3>
        <p><span class="lang-en">anthropic-design ships md-mirror, md-rewrite-links, md-pack and cross-link-pack: render linked .md files as styled HTML and fold them in, so <code>cp -r</code> keeps every link working.</span><span class="lang-zh">anthropic-design 带四个脚本:md-mirror、md-rewrite-links、md-pack、cross-link-pack。把链接到的 .md 渲成带样式的 HTML 并收进同一个目录,<code>cp -r</code> 拷到哪里链接都不断。</span></p>
        <ul><li><a href="https://github.com/TbusOS/sky-skills/blob/main/skills/anthropic-design/SKILL.md">anthropic-design SKILL.md</a></li><li><a href="https://github.com/TbusOS/sky-skills/tree/main/skills/anthropic-design/scripts"><span class="lang-en">scripts/ source</span><span class="lang-zh">scripts/ 源码</span></a></li></ul></div>
      <div class="dcard rv" style="--c:var(--blue)"><small><span class="lang-en">Contribute</span><span class="lang-zh">参与</span></small><h3><span class="lang-en">Write your own skill</span><span class="lang-zh">写一个自己的 skill</span></h3>
        <p><span class="lang-en">Frontmatter with TRIGGER words, a body with the domain knowledge, and a script for every rule that must not be forgotten.</span><span class="lang-zh">frontmatter 写 TRIGGER 关键词,正文写领域知识;每条不能忘的规矩,配一个能跑的检查脚本。</span></p>
        <ul><li><a href="https://github.com/TbusOS/sky-skills#contributing"><span class="lang-en">Contributing guide</span><span class="lang-zh">贡献指南</span></a></li><li><a href="https://github.com/TbusOS/sky-skills/fork"><span class="lang-en">Fork on GitHub</span><span class="lang-zh">在 GitHub 上 fork</span></a></li><li><a href="https://github.com/TbusOS/sky-skills/discussions"><span class="lang-en">Discussions</span><span class="lang-zh">讨论区</span></a></li><li><a href="https://github.com/TbusOS/sky-skills/issues"><span class="lang-en">Found a bug? Open an issue</span><span class="lang-zh">发现问题?提 issue</span></a></li></ul></div>
    </div>
  </div>
</section>

<footer>
  <div class="wrap">
    <div class="f-top">
      <div>
        <h2><span class="lang-en">Rendered in the anthropic palette.</span><span class="lang-zh">本页用的是 anthropic 配色。</span></h2>
        <p style="margin:10px 0 0;"><span class="lang-en">The same repo, told in the other voices:</span><span class="lang-zh">同一个仓库,用其他风格讲一遍:</span></p>
        <div class="f-voices"><a href="demos/apple-design/index.html">apple</a><a href="demos/ember-design/index.html">ember</a><a href="demos/sage-design/index.html">sage</a><a href="demos/glass-design/index.html">glass</a><a href="demos/eclat-design/index.html">eclat</a><a href="demos/lectern-design/index.html">lectern</a><a href="demos/atelier-design/index.html">atelier</a><a href="demos/primer-design/index.html">primer</a><a href="demos/relief-design/index.html">relief</a><a href="demos/graphite-design/index.html">graphite</a><a href="demos/riso-brief-design/index.html">riso-brief</a><a href="demos/anthropic-design/index.html">anthropic (earlier)</a></div>
      </div>
      <a class="btn btn--hot" href="https://github.com/TbusOS/sky-skills">★ <span class="lang-en">Star on GitHub</span><span class="lang-zh">在 GitHub 上加星</span></a>
    </div>
    <div class="f-cols" id="fcols">
      <div><h5><span class="lang-en">Systems &amp; content</span><span class="lang-zh">系统与内容</span></h5><div data-fam="sys"></div></div>
      <div><h5><span class="lang-en">Design</span><span class="lang-zh">设计</span></h5><div data-fam="des"></div></div>
      <div><h5><span class="lang-en">Harness</span><span class="lang-zh">评审与工作流</span></h5><div data-fam="har"></div></div>
      <div><h5>Demos</h5>
        <a href="demos/explain-ladder/index.html">explain-ladder</a><a href="demos/hardware-3d/index.html">hardware-3d</a><a href="demos/gated-dual-clone/index.html">gated-dual-clone</a><a href="demos/anthropic-design/explainer.html">anthropic explainer</a><a href="demos/apple-design/explainer.html">apple explainer</a><a href="demos/glass-design/explainer.html">glass explainer</a><a href="demos/apple-design/motion.html">apple motion lab</a><a href="skills/atelier-design/references/canonical/dashboard.html">atelier live console</a><a href="skills/primer-design/references/canonical/concept.html">primer index explainer</a></div>
      <div><h5><span class="lang-en">Docs</span><span class="lang-zh">文档</span></h5>
        <a href="docs/KERNEL-HARNESS.html">Kernel architecture</a><a href="docs/KERNEL-CAPABILITIES.html">Kernel capabilities</a><a href="docs/KERNEL-CODE-REVIEW.html">Kernel code review</a><a href="docs/KERNEL-REPOS-SURVEY.html">Kernel repos survey</a><a href="docs/HARNESS-ROADMAP.html">Harness roadmap</a><a href="docs/INSTALL.html">Install guide</a><a href="skills/relief-design/references/canonical/controls.html">relief controls</a><a href="skills/relief-design/references/canonical/platform.html">relief platform</a><a href="skills/relief-design/references/canonical/struct.html">relief structs</a><a href="skills/relief-design/references/canonical/git.html">relief git</a></div>
      <div><h5><span class="lang-en">Repo</span><span class="lang-zh">仓库</span></h5>
        <a href="https://github.com/TbusOS/sky-skills">GitHub</a><a href="https://github.com/TbusOS/sky-skills/issues">Issues</a><a href="https://github.com/TbusOS/sky-skills/pulls">Pull requests</a><a href="https://github.com/TbusOS/sky-skills/blob/main/README.md">README</a><a href="https://github.com/TbusOS/sky-skills/blob/main/LICENSE">MIT License</a><a href="https://github.com/TbusOS">Maintainer</a></div>
    </div>
    <div class="f-bot"><span>Copyright © 2026 Sky. <span class="lang-en">Licensed under MIT.</span><span class="lang-zh">MIT 许可。</span></span><span><span class="lang-en">Palette from</span><span class="lang-zh">配色来自</span> <a href="https://github.com/TbusOS/sky-skills/tree/main/skills/anthropic-design">anthropic-design</a></span></div>
  </div>
</footer>

<script type="application/json" id="skills-data">__SKILLS_JSON__</script>
<script>
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;
  // 浮现动画只在这段脚本真跑起来之后才隐藏内容:脚本坏了,页面照样能读
  root.classList.add('rv-on');
  // 每个模块单独兜住:一个出错不连累别的,错误照样打到控制台
  function safe(f) { try { f(); } catch (e) { console.error(e); } }
  var SK = JSON.parse(document.getElementById('skills-data').textContent);
  var byId = {}; SK.forEach(function (s) { byId[s.id] = s; });
  function lang() { return root.getAttribute('data-lang') === 'zh' ? 'zh' : 'en'; }
  function bi(en, zh) { return '<span class="lang-en">' + en + '</span><span class="lang-zh">' + zh + '</span>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function onScreen(el, fn, th) {
    if (!hasIO) { fn(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: th || 0.15 }).observe(el);
  }
  function once(el, fn) {
    if (reduce || !hasIO) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: 0.2 });
    o.observe(el);
  }

  // language
  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = lang() === 'zh' ? 'en' : 'zh';
      root.setAttribute('data-lang', l); root.lang = l === 'zh' ? 'zh-CN' : 'en';
      try { localStorage.setItem('sky-lang', l); } catch (e) {}
      window.dispatchEvent(new Event('langchange'));
    });
  });

  // reveal on scroll; with reduced motion everything is simply shown
  var rvObs = hasIO && !reduce ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;
  document.querySelectorAll('.rv').forEach(function (el) { if (rvObs) rvObs.observe(el); else el.classList.add('in'); });

  // ── the twelve voices: real palettes and type from each skill ──
  var V = [
    { k: 'anthropic', en: 'Warm cream, orange, low-saturation semantic hues, ink text. Only the palette is fixed.', zh: '暖米白、橙、低饱和语义色、墨色字。只定死配色。', font: 'Poppins + Lora', pal: ['#faf9f5', '#141413', '#d97757', '#6a9bcc', '#788c5d'],
      s: { bg: '#faf9f5', surf: '#ffffff', ink: '#141413', mut: '#5e5d55', acc: '#d97757', accInk: '#a8502f', btn: '#d97757', btnInk: '#141413', fd: '"Poppins", sans-serif', fb: '"Lora", Georgia, serif', r: '14px', line: 'rgba(20,20,19,.12)' } },
    { k: 'apple', en: 'White and light-grey sections, one blue accent, hierarchy by grey and whitespace.', zh: '白 / 浅灰段落交替,全页只有一个蓝色强调,层级靠灰阶和留白。', font: 'SF Pro (system)', pal: ['#ffffff', '#f5f5f7', '#1d1d1f', '#6e6e73', '#0066cc'],
      s: { bg: '#ffffff', surf: '#f5f5f7', ink: '#1d1d1f', mut: '#6e6e73', acc: '#0066cc', accInk: '#0066cc', btn: '#0066cc', btnInk: '#ffffff', fd: '-apple-system, "SF Pro Display", "Helvetica Neue", system-ui, sans-serif', fb: '-apple-system, "SF Pro Text", system-ui, sans-serif', r: '18px', line: 'rgba(0,0,0,.08)' } },
    { k: 'ember', en: 'Handcraft editorial: cream, chocolate and a single gold accent.', zh: '手作编辑风:奶油、巧克力,只有一个金色点睛。', font: 'Fraunces + Inter', pal: ['#fff2df', '#312520', '#492d22', '#c49464'],
      s: { bg: '#fff2df', surf: '#fffaf2', ink: '#312520', mut: '#6b5446', acc: '#c49464', accInk: '#8a5a2b', btn: '#492d22', btnInk: '#fff2df', fd: '"Fraunces", Georgia, serif', fb: '"Inter", sans-serif', r: '6px', line: 'rgba(49,37,32,.14)' } },
    { k: 'sage', en: 'Quiet Nordic: rice-paper cream, sage green, deep indigo ink.', zh: '安静的北欧风:米纸白、鼠尾草绿、深靛蓝墨。', font: 'Instrument Serif + Inter', pal: ['#f8faec', '#393c54', '#97b077'],
      s: { bg: '#f8faec', surf: '#ffffff', ink: '#393c54', mut: '#5e6175', acc: '#97b077', accInk: '#4f6b35', btn: '#393c54', btnInk: '#f8faec', fd: '"Instrument Serif", Georgia, serif', fb: '"Inter", sans-serif', r: '4px', line: 'rgba(57,60,84,.14)' } },
    { k: 'glass', en: 'Liquid glass on a deep-navy aurora: frosted panels, cyan as the only foreground accent.', zh: '深藏青极光上的液态玻璃:毛玻璃面板,前景强调只用 cyan。', font: 'Space Grotesk + Inter', pal: ['#0b1020', '#eef2ff', '#22d3ee', '#7c5cff'],
      s: { bg: '#0b1020', surf: 'rgba(255,255,255,.07)', ink: '#eef2ff', mut: '#a3aabb', acc: '#22d3ee', accInk: '#22d3ee', btn: '#22d3ee', btnInk: '#062a33', fd: '"Space Grotesk", sans-serif', fb: '"Inter", sans-serif', r: '20px', line: 'rgba(255,255,255,.14)' } },
    { k: 'eclat', en: 'A launch keynote: matte near-black stage, bone type, a cool spotlight and one flare.', zh: '发布会 keynote:近黑哑光舞台、骨白文字、一道冷色聚光、一个亮色点睛。', font: 'SF Pro (system)', pal: ['#040406', '#f6f3ec', '#bcd2ff', '#ff5b34'],
      s: { bg: '#040406', surf: '#0a0b10', ink: '#f6f3ec', mut: '#9899a6', acc: '#ff5b34', accInk: '#ff7a4d', btn: '#ff5b34', btnInk: '#040406', fd: '-apple-system, "SF Pro Display", system-ui, sans-serif', fb: '-apple-system, "SF Pro Text", system-ui, sans-serif', r: '14px', line: 'rgba(246,243,236,.12)' } },
    { k: 'lectern', en: 'A boardroom deck: paper white, serif headings, low-saturation navy, KPI cards.', zh: '会议室汇报:纸白底、衬线标题、低饱和藏青、KPI 卡。', font: 'Georgia serif + system sans', pal: ['#f5f6f8', '#16203a', '#1d3a6e', '#2f5bb0'],
      s: { bg: '#f5f6f8', surf: '#ffffff', ink: '#16203a', mut: '#636e88', acc: '#1d3a6e', accInk: '#2f5bb0', btn: '#1d3a6e', btnInk: '#ffffff', fd: 'Georgia, "Times New Roman", "Songti SC", serif', fb: '-apple-system, "Inter", system-ui, sans-serif', r: '6px', line: '#e3e7ee' } },
    { k: 'atelier', en: 'Product UI: one frosted shell on a peach-and-rose wallpaper, gradient orbs.', zh: '应用界面:桃色玫瑰壁纸上一整块磨砂外壳,渐变圆球。', font: 'Plus Jakarta Sans', pal: ['#e8ae86', '#e39ba8', '#2c2723', '#f5854f', '#dd4f92'],
      s: { bg: '#e9c3a8', surf: 'rgba(255,255,255,.58)', ink: '#2c2723', mut: '#5a4c44', acc: '#dd4f92', accInk: '#9c2f62', btn: '#211c1a', btnInk: '#f7efe9', fd: '"Plus Jakarta Sans", sans-serif', fb: '"Plus Jakarta Sans", sans-serif', r: '22px', line: 'rgba(255,255,255,.6)' } },
    { k: 'primer', en: 'A picture book for beginners: thick outlines, violet, a marker-yellow highlight.', zh: '给外行的图画书:厚描边、紫色,外加马克笔黄的高亮。', font: 'Fredoka + Nunito', pal: ['#fdfaf3', '#243244', '#7a5cd6', '#ffd23f'],
      s: { bg: '#fdfaf3', surf: '#ffffff', ink: '#243244', mut: '#55617a', acc: '#7a5cd6', accInk: '#5b3fbf', btn: '#5b3fbf', btnInk: '#ffffff', fd: '"Fredoka", "Nunito", sans-serif', fb: '"Nunito", sans-serif', r: '16px', line: '#e8e2d4' } },
    { k: 'relief', en: 'Neumorphism for technical diagrams: raised exists, sunken is out of reach.', zh: '画技术框图的新拟态:凸起是存在的,凹陷是够不到的。', font: 'Inter + JetBrains Mono', pal: ['#efe3cd', '#4a4036', '#ef7a1e', '#2e456f'],
      s: { bg: '#efe3cd', surf: '#efe3cd', ink: '#4a4036', mut: '#5f5243', acc: '#ef7a1e', accInk: '#9d3f0d', btn: '#ef7a1e', btnInk: '#3a1e06', fd: '"Inter", sans-serif', fb: '"Inter", sans-serif', r: '18px', line: 'rgba(74,64,54,.12)' } },
    { k: 'graphite', en: 'Graphite pencil on warm paper, a few coloured pencils, hand lettering, drawn stroke by stroke.', zh: '暖纸上的石墨线、几支彩铅、手写批注,一笔一笔画出来。', font: 'LXGW WenKai + Lora', pal: ['#f6efe2', '#39332c', '#e2772c', '#3d6db5', '#4c9a5b'],
      s: { bg: '#f6efe2', surf: '#fbf7ee', ink: '#1e1a15', mut: '#574e43', acc: '#e2772c', accInk: '#933d12', btn: '#e2772c', btnInk: '#1e1a15', fd: '"LXGW WenKai GB Screen", "Kaiti SC", cursive', fb: '"Lora", "Noto Serif SC", Georgia, serif', r: '14px', line: 'rgba(57,51,44,.35)' } },
    { k: 'riso-brief', en: 'Summary pages on rice paper, grey by default: indigo for our side, ochre for theirs, pale yellow under what still waits for a decision, mineral green where both agree.', zh: '宣纸底、默认是灰的总结页:花青是我方,赭石是对方,淡藤黄垫在还等人定的事下面,石绿是两边都认的。', font: 'Noto Sans SC + IBM Plex Mono', pal: ['#f5f1e8', '#22201c', '#3e5c76', '#a8573a', '#ead58f', '#4e7d6a'],
      s: { bg: '#f5f1e8', surf: '#fbf9f4', ink: '#22201c', mut: '#4d4943', acc: '#3e5c76', accInk: '#34506a', btn: '#3e5c76', btnInk: '#ffffff', fd: '"Noto Sans SC", "PingFang SC", sans-serif', fb: '"Noto Sans SC", "PingFang SC", sans-serif', r: '4px', line: '#e3dccd' } }
  ];

  // ── hero: request → prism → twelve voices → judge ──
  safe(function hero() {
    var stage = document.getElementById('stage'), tiles = document.getElementById('tiles');
    var svg = document.getElementById('beams'), prism = document.getElementById('prism');
    var reqText = document.getElementById('req-text'), scan = document.getElementById('scan');
    var order = ['apple', 'anthropic', 'ember', 'sage', 'glass', 'eclat', 'lectern', 'atelier', 'primer', 'relief', 'graphite', 'riso-brief'];
    var tileEls = {};
    order.forEach(function (k) {
      var w = document.createElement('div'); w.className = 'vt-wrap';
      w.innerHTML = '<div class="vt" data-v="' + k + '"><div class="vt-top"><i></i><i></i><i></i></div><div class="vt-aa">Aa</div><div class="vt-l"></div><div class="vt-l s"></div><div class="vt-btn"></div><span class="stamp">✓ 5/5</span></div><span class="vt-name">' + k + '</span>';
      tiles.appendChild(w); tileEls[k] = w.firstChild;
    });
    var REQ = [
      { en: 'Explain why an A/B update survives a power cut.', zh: '讲清楚 A/B 升级为什么断电也不变砖。', pick: 'anthropic' },
      { en: 'A landing page for a kernel debugging tool.', zh: '给一个内核调试工具做落地页。', pick: 'apple' },
      { en: 'Turn this quarter\u2019s KPIs into a board review.', zh: '把这季度的 KPI 做成董事会汇报。', pick: 'lectern' },
      { en: 'Show a beginner what a register is.', zh: '给外行讲清楚寄存器是什么。', pick: 'primer' },
      { en: 'Draw the boot chain as a diagram.', zh: '把启动链画成框图。', pick: 'relief' },
      { en: 'A dark showcase page for a GPU demo.', zh: '给 GPU 演示做一张深色展示页。', pick: 'glass' }
    ];
    var NS = 'http://www.w3.org/2000/svg', paths = {}, inPath = null;
    var BEAM = { apple: '#4d94e8', anthropic: '#d97757', ember: '#c49464', sage: '#97b077', glass: '#22d3ee', eclat: '#ff5b34', lectern: '#7d9bd0', atelier: '#dd4f92', primer: '#a58bf0', relief: '#ef7a1e' };
    function box(el, side) {
      var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
      var x = a.left - b.left, y = a.top - b.top;
      if (side === 'l') return [x, y + a.height / 2];
      if (side === 'r') return [x + a.width, y + a.height / 2];
      if (side === 't') return [x + a.width / 2, y];
      if (side === 'b') return [x + a.width / 2, y + a.height];
      return [x + a.width / 2, y + a.height / 2, a.width, a.height];
    }
    function vertical() { return window.innerWidth <= 900; }
    function draw() {
      var r = stage.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
      svg.innerHTML = '';
      var v = vertical();
      var a = box(document.getElementById('req'), v ? 'b' : 'r'), p = box(prism, v ? 't' : 'l'), q = box(prism, v ? 'b' : 'r');
      inPath = document.createElementNS(NS, 'path');
      inPath.setAttribute('d', 'M' + a[0] + ',' + a[1] + ' L' + (v ? p[0] : p[0] + 28) + ',' + (v ? p[1] + 40 : p[1]));
      inPath.setAttribute('stroke', '#ece9df'); inPath.setAttribute('stroke-width', '3');
      svg.appendChild(inPath);
      order.forEach(function (k) {
        var e = box(tileEls[k], v ? 't' : 'l');
        var sx = v ? q[0] : q[0] - 30, sy = v ? q[1] - 26 : q[1];
        var c1x = v ? sx : sx + (e[0] - sx) * .55, c1y = v ? sy + (e[1] - sy) * .5 : sy;
        var c2x = v ? e[0] : sx + (e[0] - sx) * .45, c2y = v ? sy + (e[1] - sy) * .5 : e[1];
        var pth = document.createElementNS(NS, 'path');
        pth.setAttribute('d', 'M' + sx + ',' + sy + ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + e[0] + ',' + e[1]);
        pth.setAttribute('stroke', BEAM[k]); pth.setAttribute('stroke-width', '1.6'); pth.setAttribute('opacity', '.4');
        svg.insertBefore(pth, inPath); paths[k] = pth;
      });
      [inPath].concat(order.map(function (k) { return paths[k]; })).forEach(function (pp) {
        var L = pp.getTotalLength(); pp.style.strokeDasharray = L; pp.style.strokeDashoffset = L; pp._L = L;
      });
    }
    function anim(pp, ms) {
      if (!pp.animate) { pp.style.strokeDashoffset = 0; return; }
      pp.animate([{ strokeDashoffset: pp._L }, { strokeDashoffset: 0 }], { duration: ms, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'forwards' });
    }
    function finalFrame() {
      var rq = REQ[0];
      draw();
      reqText.textContent = rq[lang()];
      inPath.style.strokeDashoffset = 0;
      order.forEach(function (k) { tileEls[k].classList.add('lit'); paths[k].style.strokeDashoffset = 0; });
      tileEls[rq.pick].classList.add('pick', 'ok'); paths[rq.pick].setAttribute('opacity', '1'); paths[rq.pick].setAttribute('stroke-width', '3');
    }
    if (reduce || !stage.animate) {
      finalFrame();
      window.addEventListener('resize', finalFrame); window.addEventListener('langchange', finalFrame);
      return;
    }
    var ri = 0, timers = [], visible = true;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function cycle() {
      timers.forEach(clearTimeout); timers = [];
      if (!visible) { later(cycle, 800); return; }
      draw();
      var rq = REQ[ri % REQ.length]; ri++;
      order.forEach(function (k) { tileEls[k].classList.remove('lit', 'pick', 'ok'); });
      var txt = rq[lang()], n = 0, step = lang() === 'zh' ? 70 : 30;
      reqText.textContent = '';
      (function type() { if (n <= txt.length) { reqText.textContent = txt.slice(0, n++); later(type, step); } })();
      var t0 = Math.min(txt.length * step, 1800) + 250;
      later(function () { anim(inPath, 500); }, t0);
      later(function () { prism.classList.add('flash'); }, t0 + 460);
      later(function () { prism.classList.remove('flash'); }, t0 + 1400);
      order.forEach(function (k, i) {
        later(function () { anim(paths[k], 650); }, t0 + 520 + i * 55);
        later(function () { tileEls[k].classList.add('lit'); }, t0 + 1100 + i * 55);
      });
      later(function () {
        tileEls[rq.pick].classList.add('pick'); paths[rq.pick].setAttribute('opacity', '1'); paths[rq.pick].setAttribute('stroke-width', '3');
      }, t0 + 1800);
      later(function () {
        var c = box(tileEls[rq.pick], 'c');
        scan.style.left = (c[0] - c[2] / 2 - 4) + 'px'; scan.style.top = (c[1] - c[3] / 2) + 'px'; scan.style.height = c[3] + 'px';
        scan.animate([{ opacity: 0, transform: 'translateX(0)' }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0, transform: 'translateX(' + (c[2] + 8) + 'px)' }], { duration: 1000, easing: 'linear' });
      }, t0 + 2300);
      later(function () { tileEls[rq.pick].classList.add('ok'); }, t0 + 3000);
      later(cycle, t0 + 5800);
    }
    onScreen(stage, function (v) { visible = v; }, 0.05);
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(cycle, 250); });
    window.addEventListener('langchange', cycle);
    cycle();
  });

  // stats count-up
  safe(function() {
    var els = document.querySelectorAll('[data-count]');
    if (reduce) return;
    once(els[0], function () {
      els.forEach(function (el) {
        var to = +el.getAttribute('data-count'), t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
      });
    });
  });

  // ── voice lab ──
  safe(function lab() {
    var chips = document.getElementById('chips'), spec = document.getElementById('spec'), info = document.getElementById('vinfo');
    var auto = !reduce, cur = 0, timer = null, abTimers = [];
    V.forEach(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="sw" style="background:linear-gradient(135deg,' + v.pal[0] + ' 50%,' + v.pal[v.pal.length > 2 ? 2 : 1] + ' 50%)"></span>' + v.k + '<span class="bar"></span>';
      b.addEventListener('click', function () { auto = false; set(i); });
      chips.appendChild(b);
    });
    var LINKS = {
      anthropic: [['demos/anthropic-design/explainer.html', 'Reworked example', '改版示范页'], ['demos/anthropic-design/diagrams.html', 'Diagram gallery', '图例库'], ['demos/anthropic-design/index.html', 'Earlier flagship', '旧版 flagship']],
      apple: [['demos/apple-design/explainer.html', 'Reworked example', '改版示范页'], ['demos/apple-design/diagrams.html', 'Diagram gallery', '图例库'], ['demos/apple-design/index.html', 'Earlier flagship', '旧版 flagship']],
      ember: [['demos/ember-design/index.html', 'Demo', 'Demo'], ['demos/ember-design/diagrams.html', 'Diagram gallery', '图例库']],
      sage: [['demos/sage-design/index.html', 'Demo', 'Demo'], ['demos/sage-design/diagrams.html', 'Diagram gallery', '图例库']],
      glass: [['demos/glass-design/explainer.html', 'Reworked example', '改版示范页'], ['demos/glass-design/diagrams.html', 'Diagram gallery', '图例库'], ['demos/glass-design/index.html', 'Earlier flagship', '旧版 flagship']],
      eclat: [['demos/eclat-design/index.html', 'Demo', 'Demo'], ['demos/eclat-design/diagrams.html', 'Lookbook', 'Lookbook']],
      lectern: [['demos/lectern-design/index.html', 'Demo', 'Demo'], ['demos/lectern-design/diagrams.html', 'Board pack', 'Board pack']],
      atelier: [['demos/atelier-design/index.html', 'Demo', 'Demo'], ['skills/atelier-design/references/canonical/dashboard.html', 'Live console', '可点的控制台']],
      primer: [['demos/primer-design/index.html', 'Demo', 'Demo'], ['skills/primer-design/references/canonical/concept.html', 'Index explainer', '索引图解']],
      relief: [['demos/relief-design/index.html', 'Demo', 'Demo'], ['skills/relief-design/references/canonical/hardware.html', 'Hardware set', '硬件图'], ['skills/relief-design/references/canonical/diagram.html', 'Diagram shapes', '框图形状']],
      graphite: [['demos/graphite-design/index.html', 'Skill page', '介绍页'], ['demos/graphite-design/diagrams.html', 'Figure gallery', '图例库'], ['demos/graphite-design/reel.html', 'Sample reel', '短片样片']],
      'riso-brief': [['demos/riso-brief-design/index.html', 'Skill page', '介绍页'], ['demos/riso-brief-design/diagrams.html', 'Figure gallery', '图例库'], ['demos/riso-brief-design/supplier-compare.html', 'Supplier comparison', '多家供应商对比'], ['demos/riso-brief-design/meeting-minutes.html', 'Meeting minutes', '会议纪要'], ['demos/riso-brief-design/stage-report.html', 'Stage report', '阶段汇报']]
    };
    function ab() {
      abTimers.forEach(clearTimeout); abTimers = [];
      var A = document.getElementById('slotA'), B = document.getElementById('slotB'), P = document.getElementById('progB'), VV = document.getElementById('slotV');
      A.classList.add('live'); B.classList.remove('live'); VV.innerHTML = '';
      if (reduce || !P.animate) { P.style.width = '100%'; B.classList.add('live'); A.classList.remove('live'); VV.innerHTML = bi('✓ verified · next boot → B', '✓ 校验通过 · 下次启动 → B'); return; }
      P.style.width = '0';
      P.animate([{ width: '0%' }, { width: '100%' }], { duration: 1800, easing: 'ease-in-out', fill: 'forwards' });
      abTimers.push(setTimeout(function () { VV.innerHTML = bi('✓ verified', '✓ 校验通过'); }, 1950));
      abTimers.push(setTimeout(function () { VV.innerHTML = bi('✓ verified · next boot → B', '✓ 校验通过 · 下次启动 → B'); B.classList.add('live'); A.classList.remove('live'); }, 2700));
    }
    function set(i) {
      cur = (i + V.length) % V.length;
      var v = V[cur], s = v.s, st = spec.style;
      spec.setAttribute('data-voice', v.k);
      st.setProperty('--s-bg', s.bg); st.setProperty('--s-surf', s.surf); st.setProperty('--s-ink', s.ink); st.setProperty('--s-mut', s.mut);
      st.setProperty('--s-acc', s.acc); st.setProperty('--s-acc-ink', s.accInk); st.setProperty('--s-btn', s.btn); st.setProperty('--s-btn-ink', s.btnInk);
      st.setProperty('--s-fd', s.fd); st.setProperty('--s-fb', s.fb); st.setProperty('--s-r', s.r); st.setProperty('--s-line', s.line);
      chips.querySelectorAll('.chip').forEach(function (c, j) {
        c.setAttribute('aria-pressed', String(j === cur));
        var bar = c.querySelector('.bar'); bar.classList.remove('run'); void bar.offsetWidth;
        if (j === cur && auto) bar.classList.add('run');
      });
      info.innerHTML = '<h3>' + v.k + '-design</h3><div class="id">' + bi(v.en, v.zh) + '</div><div class="pal">' +
        v.pal.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div><div class="font">' + bi('Type: ', '字体:') + esc(v.font) + '</div><div class="links">' +
        LINKS[v.k].map(function (l) { return '<a href="' + l[0] + '">' + bi(l[1], l[2]) + ' →</a>'; }).join('') + '</div>';
      ab();
      clearTimeout(timer);
      if (auto) timer = setTimeout(function () { if (auto) set(cur + 1); }, 4200);
    }
    var labEl = document.querySelector('.lab');
    labEl.addEventListener('mouseenter', function () { if (auto) { clearTimeout(timer); chips.querySelectorAll('.bar').forEach(function (b) { b.style.animationPlayState = 'paused'; }); } });
    labEl.addEventListener('mouseleave', function () { if (auto) { chips.querySelectorAll('.bar').forEach(function (b) { b.style.animationPlayState = ''; }); set(cur); } });
    set(0);
    if (auto) onScreen(labEl, function (v) { if (!v) clearTimeout(timer); else if (auto) set(cur); }, 0.2);
  });

  // ── periodic table ──
  safe(function table() {
    var pt = document.getElementById('ptable'), det = document.getElementById('pdetail');
    var FAMC = { sys: 'var(--fam-sys)', des: 'var(--fam-des)', har: 'var(--fam-har)' };
    var FAMN = { sys: ['Systems & content', '系统与内容'], des: ['Design voice', '设计风格'], har: ['Harness & workflow', '评审与工作流'] };
    var SW = {}; V.forEach(function (v) { SW[v.k + '-design'] = { anthropic: '#d97757', apple: '#0066cc', ember: '#c49464', sage: '#97b077', glass: '#22d3ee', eclat: '#ff5b34', lectern: '#1d3a6e', atelier: '#dd4f92', primer: '#7a5cd6', relief: '#ef7a1e' }[v.k]; });
    var els = {};
    SK.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'el'; b.style.setProperty('--c', FAMC[s.fam]);
      if (SW[s.id]) b.style.setProperty('--sw', SW[s.id]);
      b.setAttribute('aria-label', '#' + s.n + ' ' + s.id);
      b.innerHTML = '<span class="n">' + s.n + '</span><span class="sym">' + esc(s.sym) + '</span><span class="nm">' + esc(s.short) + '</span>';
      b.addEventListener('mouseenter', function () { focus(s.id); });
      b.addEventListener('focus', function () { focus(s.id); });
      b.addEventListener('mouseleave', function () { focus(null); });
      b.addEventListener('blur', function () { focus(null); });
      b.addEventListener('click', function () { show(s.id); });
      pt.querySelector('.pgroup[data-g="' + s.fam + '"] .pgrid').appendChild(b);
      els[s.id] = b;
    });
    function focus(id) {
      if (!id) { pt.classList.remove('focus'); Object.keys(els).forEach(function (k) { els[k].classList.remove('rel', 'me'); }); return; }
      pt.classList.add('focus');
      var r = byId[id].rel;
      Object.keys(els).forEach(function (k) { els[k].classList.toggle('me', k === id); els[k].classList.toggle('rel', r.indexOf(k) >= 0); });
    }
    function show(id) {
      var s = byId[id];
      Object.keys(els).forEach(function (k) { els[k].classList.toggle('sel', k === id); });
      det.innerHTML = '<div class="pd-tile" style="--c:' + FAMC[s.fam] + '"><span class="n">' + s.n + '</span><span class="sym">' + esc(s.sym) + '</span><span class="d">' + s.date + '</span></div>' +
        '<div><div class="pd-name">' + esc(s.id) + '<span class="pd-fam">' + bi(FAMN[s.fam][0], FAMN[s.fam][1]) + '</span></div>' +
        '<p class="pd-desc">' + bi(esc(s.en), esc(s.zh)) + '</p>' +
        '<p class="pd-trig"><b>' + bi('Triggers: ', '触发词:') + '</b>' + bi(esc(s.trig_en), esc(s.trig_zh)) + '</p>' +
        (s.rel.length ? '<div class="pd-rel"><span class="note" style="margin:0 6px 0 0;">' + bi('Works with', '配合') + '</span>' + s.rel.map(function (r) { return '<button type="button" data-go="' + r + '">' + byId[r].n + ' · ' + r + '</button>'; }).join('') + '</div>' : '') +
        '<div class="pd-links">' + s.links.map(function (l) { return '<a href="' + esc(l.href) + '">' + bi(esc(l.en), esc(l.zh)) + ' →</a>'; }).join('') + '</div></div>';
      det.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-go'); show(g); }); });
    }
    document.querySelectorAll('#fams .fam-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        document.querySelectorAll('#fams .fam-btn').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        SK.forEach(function (s) { els[s.id].classList.toggle('off', f !== 'all' && s.fam !== f); });
      });
    });
    show('design-review');
    SK.forEach(function (s) {
      var a = document.createElement('a'); a.href = 'https://github.com/TbusOS/sky-skills/tree/main/skills/' + s.id; a.textContent = s.id;
      document.querySelector('#fcols [data-fam="' + s.fam + '"]').appendChild(a);
    });
  });

  // ── growth step chart, drawn from the same git dates ──
  safe(function growth() {
    var svg = document.getElementById('gsvg'), tip = document.getElementById('gtip'), wrapEl = document.getElementById('growth');
    var NS = 'http://www.w3.org/2000/svg';
    var d0 = Date.parse('2026-03-10'), d1 = Date.parse('2026-10-15');
    var X0 = 60, X1 = 975, Y0 = 290, Y1 = 30;
    function x(d) { return X0 + (Date.parse(d) - d0) / (d1 - d0) * (X1 - X0); }
    function y(n) { return Y0 - n / 25 * (Y0 - Y1); }
    function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; }
    [0, 5, 10, 15, 20, 25].forEach(function (n) {
      el('line', { x1: X0, x2: X1, y1: y(n), y2: y(n), stroke: '#e8e6dc', 'stroke-width': 1 });
      el('text', { x: X0 - 12, y: y(n) + 4, 'text-anchor': 'end', 'font-size': 13, fill: '#5e5d55' }, n);
    });
    ['2026-04-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01'].forEach(function (d) {
      el('line', { x1: x(d), x2: x(d), y1: Y0, y2: Y0 + 6, stroke: '#a8a496' });
      el('text', { x: x(d), y: Y0 + 24, 'text-anchor': 'middle', 'font-size': 13, fill: '#5e5d55' }, d.slice(0, 7));
    });
    var dp = 'M' + X0 + ',' + y(0), prev = 0;
    SK.forEach(function (s) { dp += ' L' + x(s.date) + ',' + y(prev) + ' L' + x(s.date) + ',' + y(s.n); prev = s.n; });
    dp += ' L' + X1 + ',' + y(25);
    el('path', { d: dp + ' L' + X1 + ',' + Y0 + ' L' + X0 + ',' + Y0 + ' Z', fill: 'rgba(217,119,87,.08)' });
    var line = el('path', { d: dp, fill: 'none', stroke: '#d97757', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    var COL = { sys: '#6a9bcc', des: '#d97757', har: '#788c5d' };
    var dots = SK.map(function (s) {
      var c = el('circle', { cx: x(s.date), cy: y(s.n), r: 6, fill: COL[s.fam], stroke: '#fff', 'stroke-width': 2, tabindex: 0 });
      c.addEventListener('mouseenter', function () { tipOn(s, c); }); c.addEventListener('focus', function () { tipOn(s, c); });
      c.addEventListener('mouseleave', tipOff); c.addEventListener('blur', tipOff);
      return c;
    });
    // [x, y, 文本锚点] 都是图内坐标,摆在曲线上方或右下的空白处
    var NOTES = [
      [124, 274, 'start', '#1 linux-kernel-dev', '#1 linux-kernel-dev'],
      // facts-ignore: a dated step of the history chart (2026-04-19), not today's count
      [252, 238, 'start', '+4 design voices, 2026-04-19', '2026-04-19 一天加入 4 个设计风格'],
      [274, 202, 'start', '#9 the first evaluator', '#9 第一个评审'],
      [450, 126, 'end', '#15 the harness tunes itself', '#15 回路开始调自己'],
      [800, 46, 'end', '#23 renders, not lays out', '#23 做渲染,不做排版'],
      [930, 22, 'end', '#25 explain-ladder', '#25 explain-ladder']
    ];
    var noteEls = [];
    function notes() {
      noteEls.forEach(function (n) { n.remove(); }); noteEls = [];
      NOTES.forEach(function (n) {
        noteEls.push(el('text', { x: n[0], y: n[1], 'font-size': 13.5, 'font-weight': 600, fill: '#141413', 'text-anchor': n[2] }, lang() === 'zh' ? n[4] : n[3]));
      });
    }
    notes(); window.addEventListener('langchange', notes);
    function tipOn(s, c) {
      var r = wrapEl.getBoundingClientRect(), b = c.getBoundingClientRect();
      tip.textContent = '#' + s.n + ' ' + s.id + ' · ' + s.date;
      tip.style.left = (b.left - r.left + b.width / 2) + 'px'; tip.style.top = (b.top - r.top) + 'px'; tip.style.opacity = 1;
    }
    function tipOff() { tip.style.opacity = 0; }
    if (!reduce && line.animate) {
      var L = line.getTotalLength(); line.style.strokeDasharray = L; line.style.strokeDashoffset = L;
      dots.forEach(function (c) { c.style.opacity = 0; });
      once(wrapEl, function () {
        line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
        dots.forEach(function (c, i) { setTimeout(function () { c.style.transition = 'opacity .3s'; c.style.opacity = 1; }, 300 + i * 75); });
      });
    }
  });

  // ── harness ring ──
  safe(function ring() {
    var g = document.getElementById('ringnodes'), mid = document.getElementById('ringmid'), pk = document.getElementById('packets'), ringPath = document.getElementById('ringpath');
    var NS = 'http://www.w3.org/2000/svg', cx = 280, cy = 250, R = 178;
    var N = [
      ['Generate', '生成', '12 design skills', '12 个设计 skill', '#d97757'],
      ['Objective check', '客观检查', 'JS · contrast · scroll', 'JS · 对比度 · 滚动', '#6a9bcc'],
      ['Gate chain', '检查链', 'verify · audit · axe', 'verify · audit · axe', '#6a9bcc'],
      ['Critic', '口味评审', 'optional', '可选', '#c9913f'],
      ['Learn', '学习', 'design-learner', 'design-learner', '#788c5d'],
      ['known-bugs', 'known-bugs', 'a row + a check', '一条记录 + 一项检查', '#a14238']
    ];
    var pos = N.map(function (n, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / N.length; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    function el(t, a, parent, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; parent.appendChild(e); return e; }
    function render() {
      g.innerHTML = ''; mid.innerHTML = '';
      var zh = lang() === 'zh';
      N.forEach(function (n, i) {
        var p = pos[i], gg = el('g', { transform: 'translate(' + p[0] + ',' + p[1] + ')' }, g);
        el('rect', { x: -78, y: -31, width: 156, height: 62, rx: 14, fill: '#ffffff', stroke: n[4], 'stroke-width': 2 }, gg);
        el('text', { x: 0, y: -5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#141413' }, gg, zh ? n[1] : n[0]);
        el('text', { x: 0, y: 16, 'text-anchor': 'middle', 'font-size': 13.5, fill: '#5e5d55' }, gg, zh ? n[3] : n[2]);
      });
      el('text', { x: cx, y: cy - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#141413' }, mid, zh ? '一页走一圈' : 'a page goes round');
      el('text', { x: cx, y: cy + 10, 'text-anchor': 'middle', 'font-size': 14, fill: '#5e5d55' }, mid, zh ? '多数一次过' : 'most pass first time');
      el('text', { x: cx, y: cy + 32, 'text-anchor': 'middle', 'font-size': 14, fill: '#5e5d55' }, mid, zh ? '被拦下的变成新规则' : 'a caught one becomes a rule');
    }
    render(); window.addEventListener('langchange', render);
    if (reduce || !ringPath.getTotalLength) {
      [['#788c5d', 0.62], ['#a14238', 0.36], ['#788c5d', 0.9]].forEach(function (p) { var pt = ringPath.getPointAtLength(ringPath.getTotalLength() * p[1]); el('circle', { r: 7, cx: pt.x, cy: pt.y, fill: p[0], stroke: '#fff', 'stroke-width': 2 }, pk); });
      return;
    }
    var L = ringPath.getTotalLength(), packets = [], k = 0, last = 0, visible = false;
    onScreen(document.getElementById('ring'), function (v) { visible = v; }, 0.1);
    function spawn() {
      var bad = (k++ % 4) === 3;
      packets.push({ c: el('circle', { r: 7, fill: '#788c5d', stroke: '#fff', 'stroke-width': 2 }, pk), s: 0, bad: bad });
    }
    function frame(t) {
      requestAnimationFrame(frame);
      if (!visible) { last = t; return; }
      var dt = Math.min(50, t - (last || t)); last = t;
      if (!packets.length || packets[packets.length - 1].s > L / 4.5) spawn();
      packets.forEach(function (p) {
        p.s += dt * 0.08;
        if (p.bad && !p.caught && p.s > L * 0.30) { p.caught = true; p.c.setAttribute('fill', '#a14238'); p.c.setAttribute('r', 9); }
        var pt = ringPath.getPointAtLength(Math.min(p.s, L));
        p.c.setAttribute('cx', pt.x); p.c.setAttribute('cy', pt.y);
      });
      packets = packets.filter(function (p) { if (p.s >= L) { p.c.remove(); return false; } return true; });
    }
    requestAnimationFrame(frame);
  });

  // suites bars (numbers filled in from the last full run)
  safe(function() {
    var S = __SUITES__;
    var boxEl = document.getElementById('suites'), max = 0, tot = 0;
    S.forEach(function (s) { max = Math.max(max, s[1]); tot += s[1]; });
    boxEl.innerHTML = S.map(function (s) { return '<div class="suite"><span>' + s[0] + '</span><div class="tr"><i data-w="' + (s[1] / max * 100).toFixed(1) + '"></i></div><b>' + s[1] + '</b></div>'; }).join('') +
      '<div class="suite" style="border-top:1px solid var(--line);margin-top:6px;padding-top:9px;"><span>' + bi('total', '合计') + '</span><span></span><b>' + tot + '</b></div>';
    var bars = boxEl.querySelectorAll('.tr i');
    once(boxEl, function () { bars.forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; }); });
  });

  // facts terminal types itself in
  safe(function() {
    var t = document.getElementById('factsterm');
    if (reduce || !hasIO) { t.classList.remove('typing'); return; }
    var lines = t.querySelectorAll('.ln');
    once(t, function () { lines.forEach(function (l, i) { setTimeout(function () { l.classList.add('on'); }, 200 + i * 260); }); });
  });

  // ── kernel: claims tick in, radar, veto ──
  safe(function kernel() {
    var cls = document.querySelectorAll('#claims .cl');
    function mark(c) { c.classList.add(c.getAttribute('data-r') === 'ok' ? 'ok' : 'bad'); }
    if (reduce || !hasIO) cls.forEach(mark);
    else {
      cls.forEach(function (c) { c.querySelector('.mk').style.opacity = 0; });
      once(document.getElementById('claims'), function () { cls.forEach(function (c, i) { setTimeout(function () { mark(c); var m = c.querySelector('.mk'); m.style.transition = 'opacity .3s'; m.style.opacity = 1; }, 600 + i * 700); }); });
    }
    var svg = document.getElementById('radar'), NS = 'http://www.w3.org/2000/svg';
    var AX = [['correctness', 0.28], ['safety', 0.22], ['design', 0.13], ['testing', 0.12], ['complexity', 0.09], ['coding-style', 0.08], ['completeness', 0.08]];
    var GOOD = [0.86, 0.9, 0.78, 0.72, 0.8, 0.88, 0.76], VETO = [0.86, 0.18, 0.78, 0.72, 0.8, 0.88, 0.76];
    var cx = 260, cy = 170, R = 106;
    function pt(i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / AX.length; return [cx + R * v * Math.cos(a), cy + R * v * Math.sin(a)]; }
    function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; }
    [0.25, 0.5, 0.75, 1].forEach(function (f) { el('polygon', { points: AX.map(function (_, i) { return pt(i, f).join(','); }).join(' '), fill: 'none', stroke: '#3d3a33' }); });
    AX.forEach(function (a, i) {
      var p = pt(i, 1); el('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: '#3d3a33' });
      var q = pt(i, 1.18), anchor = Math.abs(q[0] - cx) < 12 ? 'middle' : (q[0] > cx ? 'start' : 'end');
      el('text', { x: q[0], y: q[1] + (q[1] < cy - 60 ? -2 : 5), 'text-anchor': anchor, 'font-size': 14, fill: a[0] === 'safety' ? '#ec9488' : '#b4b0a3' }, a[0] + ' ' + a[1].toFixed(2));
    });
    var poly = el('polygon', { points: AX.map(function () { return cx + ',' + cy; }).join(' '), fill: 'rgba(169,191,143,.25)', stroke: '#a9bf8f', 'stroke-width': 2 });
    var verdict = document.getElementById('kverdict'), btn = document.getElementById('kveto'), cur = AX.map(function () { return 0; });
    function score(vals) { return AX.reduce(function (s, a, i) { return s + a[1] * vals[i]; }, 0); }
    function setTo(vals, veto) {
      var from = cur.slice(), t0 = performance.now();
      poly.setAttribute('stroke', veto ? '#ec9488' : '#a9bf8f'); poly.setAttribute('fill', veto ? 'rgba(236,148,136,.22)' : 'rgba(169,191,143,.25)');
      function tick(t) {
        var k = reduce ? 1 : Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
        cur = from.map(function (f, i) { return f + (vals[i] - f) * e; });
        poly.setAttribute('points', cur.map(function (v, i) { return pt(i, v).join(','); }).join(' '));
        if (k < 1) requestAnimationFrame(tick);
      }
      if (reduce) tick(t0); else requestAnimationFrame(tick);
      var sc = Math.round(score(vals) * 100);
      verdict.className = 'verdict-k' + (veto ? ' veto' : '');
      verdict.innerHTML = veto ? bi('weighted ' + sc + ' — but safety failed → VETO', '加权 ' + sc + ' 分 —— 但安全不过 → 一票否决') : bi('weighted ' + sc + ' · pass', '加权 ' + sc + ' 分 · 通过');
    }
    btn.addEventListener('click', function () { var on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', String(on)); setTo(on ? VETO : GOOD, on); });
    if (reduce) setTo(GOOD, false); else once(svg, function () { setTo(GOOD, false); });
  });

  // ── diagram marquee: real template files from the repo ──
  safe(function marquee() {
    var R0 = [['anthropic', 'call-site-locator'], ['anthropic', 'register-bitfield'], ['anthropic', 'hw-timing-waveform'], ['anthropic', 'soc-block'], ['anthropic', 'state-machine'], ['anthropic', 'address-spaces'], ['anthropic', 'sched-timeline'], ['anthropic', 'protocol-stack'], ['anthropic', 'exploded-view'], ['anthropic', 'flame-graph'], ['anthropic', 'power-sequence'], ['anthropic', 'coverage-dots']];
    var R1 = [['apple', 'exploded-view'], ['glass', 'bitfield'], ['apple', 'hinge-torque'], ['sage', 'sched-timeline'], ['apple', 'bom-waterfall'], ['glass', 'build-pipeline'], ['apple', 'eye-diagram'], ['ember', 'flow'], ['apple', 'agent-loop'], ['glass', 'architecture'], ['anthropic', 'magnitude-ruler'], ['anthropic', 'path-gates'], ['anthropic', 'die-floorplan']];
    [R0, R1].forEach(function (R, ri) {
      var tr = document.querySelector('.mtrack[data-row="' + ri + '"]');
      var html = R.map(function (r) {
        return '<figure class="mfig"><img loading="lazy" src="skills/' + r[0] + '-design/templates/diagrams/' + r[1] + '.svg" alt="' + r[1] + ' — ' + r[0] + '-design diagram template"><figcaption><span>' + r[1] + '</span><span>' + r[0] + '</span></figcaption></figure>';
      }).join('');
      tr.innerHTML = html + (reduce ? '' : html.replace(/<figure /g, '<figure aria-hidden="true" ').replace(/ alt="[^"]*"/g, ' alt=""'));
    });
  });

  // ── install tabs ──
  safe(function install() {
    var pre = document.getElementById('ipre'), tm = null;
    var T = {
      cli: ['# single-file skills', 'claude install github:TbusOS/sky-skills/skills/skills-sync', '# whole-directory skills', 'claude install github:TbusOS/sky-skills/skills/linux-kernel-dev', 'claude install github:TbusOS/sky-skills/skills/anthropic-design', 'claude install github:TbusOS/sky-skills/skills/design-review', 'claude install github:TbusOS/sky-skills/skills/explain-ladder'],
      copy: ['git clone https://github.com/TbusOS/sky-skills.git', '# single-file: copy the SKILL.md', 'cp sky-skills/skills/skills-sync/SKILL.md ~/.claude/skills/skills-sync.md', '# whole directory: copy the folder', 'cp -r sky-skills/skills/linux-kernel-dev ~/.claude/skills/', 'cp -r sky-skills/skills/anthropic-design ~/.claude/skills/', 'cp -r sky-skills/skills/design-review ~/.claude/skills/'],
      link: ['git clone https://github.com/TbusOS/sky-skills.git && cd sky-skills', '# a later git pull updates every linked skill', 'ln -s "$(pwd)/skills/skills-sync/SKILL.md" ~/.claude/skills/skills-sync.md', 'ln -s "$(pwd)/skills/linux-kernel-dev" ~/.claude/skills/', 'ln -s "$(pwd)/skills/anthropic-design" ~/.claude/skills/', 'ln -s "$(pwd)/skills/design-review" ~/.claude/skills/']
    };
    function render(k) {
      clearTimeout(tm);
      var lines = T[k].map(function (l) { return l.charAt(0) === '#' ? '<span class="p">' + esc(l) + '</span>' : '<span class="g">$</span> ' + esc(l); });
      if (reduce) { pre.innerHTML = lines.join('\n'); return; }
      pre.innerHTML = ''; var i = 0;
      (function add() { if (i < lines.length) { pre.innerHTML += (i ? '\n' : '') + lines[i++]; tm = setTimeout(add, 140); } })();
    }
    document.querySelectorAll('.tab').forEach(function (b) {
      b.addEventListener('click', function () { document.querySelectorAll('.tab').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); render(b.getAttribute('data-t')); });
    });
    render('cli');
  });
})();
</script>
</body>
</html>
