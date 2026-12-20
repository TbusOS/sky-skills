// Visual audit — renders the HTML in Playwright and flags classes of bugs
// that static source-scanning misses:
//   1. CTAs / buttons with low-contrast text (cream on dark-brown, etc.)
//   2. Hero-row diagrams that render too narrow (<900px → text becomes illegible)
//   3. SVG <text> that renders under 9px on a 1440-wide viewport
//   4. Orphan figure cards in multi-col grids next to full-row hero siblings
//   5. SVG text elements whose rendered bounding boxes overlap (e.g. rotated
//      decorative text intersecting static labels) — known-bugs 1.8
//   6. Diagram content letterboxed inside an oversized viewBox — known-bugs 1.28
//   7. Dense diagrams (≥20 labels) crammed into narrow containers — known-bugs 1.29
//   8. Engineering diagrams with zero saturated hues (anthropic only) — known-bugs 1.30
//   9. Text deserts: >2600px of prose with no visual element — known-bugs 1.31
//  10. Note: the <9px SVG text check covers ALL content figures, not just hero rows
//  11. Keyboard a11y: focusables present but no :focus/:focus-visible style
//      anywhere (outline stripped) · positive tabindex hijacking tab order
//  12. Perf: LCP > 4000ms / CLS > 0.1 via buffered PerformanceObserver —
//      local render, indicative only; skipped silently if API unavailable
//  13. Language (bilingual pages): the other side still showing
//      (lang-both-showing), or text of the other language outside any .lang-*
//      (lang-leak) — known-bugs 1.65. With --lang=zh the zh side is audited;
//      a switch that did not take exits 4 with no result
//  14. Narrow widths: the page must not scroll sideways at 390/600/768/900
//      (narrow-overflow-x, error) — known-bugs 1.66; the finding names what
//      pushed the page wide, including text spilling out of a box that fits
//
// Usage:
//   node skills/design-review/scripts/visual-audit.mjs [--ignore-intentional]
//        [--skill=<name>|none] [--theme=dark|light] [--lang=en|zh]
//        [--narrow=390,600,768,900 | --no-narrow] <html-path>
//
// Flags:
//   --skill=<name>        Which design style the page belongs to (a key of
//                         SKILL_SIGNATURES below). Needed only when the page cannot
//                         be recognised by itself: its path has no
//                         skills/<name>-design/ and it carries no
//                         <link href="…/<name>.css">. A page that cannot be
//                         recognised and is not named is REFUSED (exit 2) — the
//                         brand-presence and cross-skill checks used to be skipped
//                         for it without a word. --skill=none says "this page
//                         belongs to no style": both checks are skipped and the
//                         run prints that it skipped them. It is refused (exit 2)
//                         on a page that IS recognised — there it would only
//                         turn that style's checks off.
//   --ignore-intentional  Suppress contrast warnings for colour pairs explicitly
//                         documented as brand-intentional in INTENTIONAL_EXCEPTIONS
//                         (e.g. white on anthropic orange #d97757 is a known 3.12
//                         trade-off, see known-bugs.md 2.1). Reduces noise so real
//                         new-bug warnings don't get lost in "the usual 5 warnings."
//
// Exit code 0 = pass, 1 = errors found, 2 = bad CLI, 4 = --lang did not take
// (nothing audited). Run from repo root. Selftest: visual_selftest.sh.
// Requires: playwright  (npm i playwright --no-save, then npx playwright install chromium)

import { chromium } from 'playwright';
import { channelOptions } from './_net.mjs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import process from 'node:process';
import { PNG } from 'pngjs';
import { revealByScrolling } from './_reveal-scroll.mjs';
import { LANGS, localeFor, switchLang, judgeLang } from './_lang.mjs';

const args = process.argv.slice(2);
const ignoreIntentional = args.includes('--ignore-intentional');
// --waive=<kind>[|reason] — a project's DESIGN.md has looked at this finding and
// decided to live with it. It is demoted from error to warning and labelled
// with the reason; it is never hidden. Something you chose to accept is still
// something the next reader should see, and a mute button is how a check stops
// meaning anything.
const waivers = new Map();
for (const a of args) {
  if (!a.startsWith('--waive=')) continue;
  const [kindRaw, ...rest] = a.slice(8).split('|');
  // Ids are <gate>:<kind>. A waiver addressed to another gate is not this
  // gate's business — reporting it as stale here would be wrong twice over.
  const m = /^([a-z-]+):(.+)$/.exec(kindRaw.trim());
  if (!m || m[1] !== 'visual-audit') continue;
  waivers.set(m[2], rest.join('|') || '(no reason given)');
}
const waiversUsed = new Set();
// One page not tripping a waiver says nothing when a whole directory is being
// checked, so the caller silences the stale report for multi-page runs.
const waiveQuiet = args.includes('--waive-quiet');
// --theme=dark|light — flips html[data-theme] after load. Glass pages are
// dual-theme; the harness audits dark (canonical) and light separately.
const themeArg = (args.find((a) => a.startsWith('--theme=')) || '').split('=')[1] || null;
// --viewport=375x812 — audit at a phone viewport. Brand-presence is skipped
// (its 1440×500 clip and thresholds are desktop-calibrated); the page-overflow
// check below is the mobile-specific gate.
const vpArg = (args.find((a) => a.startsWith('--viewport=')) || '').split('=')[1] || null;
const vpMatch = vpArg ? vpArg.match(/^(\d+)x(\d+)$/) : null;
const VIEWPORT = vpMatch ? { width: +vpMatch[1], height: +vpMatch[2] } : { width: 1440, height: 900 };
// --viewport2=WxH / --no-second-viewport — issue #20 FU2. After the main pass,
// re-run the in-page checks at a narrower viewport and keep only the width-
// sensitive geometry kinds (overlap / overflow) as warnings. A collision that's
// a near-miss at 1440 (clamped grid tracks) becomes a real overrun once the
// container shrinks; one test width can't see it. Default: 1024, but ONLY when
// the caller didn't already ask for a narrow main viewport (nothing to add).
const vp2Arg = (args.find((a) => a.startsWith('--viewport2=')) || '').split('=')[1] || null;
const vp2Match = vp2Arg ? vp2Arg.match(/^(\d+)x(\d+)$/) : null;
let secondViewport = null;
if (!args.includes('--no-second-viewport')) {
  if (vp2Match) secondViewport = { width: +vp2Match[1], height: +vp2Match[2] };
  else if (!vpArg) secondViewport = { width: 1024, height: 900 };
}
// --lang=en|zh — audit one side of a bilingual page. Until 2026-09-23 this gate
// only ever looked at the English half: pages pick their side from
// navigator.language and Playwright's default locale is en-US. Chinese wraps,
// line-heights and widths are a different layout, and an overlap or an overflow
// that only exists in the zh render was invisible to every check here.
// The switch is verified before anything is measured (_lang.mjs); if it did not
// take, the run stops with exit 4 instead of printing a clean result about the
// wrong language — same code pixel-gate uses for the same situation.
// --skill=<name>|none — see the header. Validated further down, once
// SKILL_SIGNATURES exists.
const skillArg = (args.find((a) => a.startsWith('--skill=')) || '').split('=')[1] || null;
const langArg = (args.find((a) => a.startsWith('--lang=')) || '').split('=')[1] || null;
if (langArg && !LANGS.includes(langArg)) {
  console.error(`visual-audit: --lang=${langArg} is not one of ${LANGS.join('|')}`);
  process.exit(2);
}
// --narrow=390,600,768,900 / --no-narrow — does the page scroll sideways at
// the widths between a phone and the 1024 pass. Until 2026-09-23 the narrowest
// width anything here looked at was 1024, and 27 of the repo's 166 pages
// scrolled sideways at 390 (two of them are deliberately broken fixtures) —
// eight relief canonicals among them. Testing 390 alone was not enough either:
// a sweep found eleven more pages that fit at 390 and at 1024 but not at 768
// or 900 (a grid switches to one column below 768; between 769 and 1000 its
// two columns hold a figure wider than half the screen).
// So every width in the list is measured — cheap, one resize and one
// scrollWidth read each — and only a width that overflows pays for a full
// in-page audit, to name what pushed the page wide.
// Unlike the 1024 pass these are ERRORS: a page that pans sideways on a phone
// or a tablet is broken for every reader on one, and "informed, never failed"
// is how 27 pages stayed that way. A page that really is desktop-only says so
// in DESIGN.md (waiver visual-audit:narrow-overflow-x).
const narrowArg = (args.find((a) => a.startsWith('--narrow=')) || '').split('=')[1] || null;
let narrowWidths = args.includes('--no-narrow') ? [] : [390, 600, 768, 900];
if (narrowArg) {
  const ws = narrowArg.split(',').map((x) => +x);
  if (ws.some((w) => !Number.isInteger(w) || w < 200 || w > 2000)) {
    console.error(`visual-audit: --narrow=${narrowArg} must be a comma list of widths in px`);
    process.exit(2);
  }
  narrowWidths = ws;
}
const positional = args.filter((a) => !a.startsWith('--'));
// One file per run. It used to take [0] and drop the rest without a word, so
// `visual-audit a.html b.html c.html` audited a.html and printed one clean
// "0 error(s)" line — which reads as "all three are clean". That is the exact
// failure this repo keeps writing down: a gate that reports OK without having
// looked. Refuse instead; bin/design-review already loops, and a shell loop
// works for direct calls.
if (positional.length > 1) {
  console.error(`visual-audit: got ${positional.length} files, and this script audits one per run.`);
  console.error('  Only the first would have been checked and the run would still print OK.');
  console.error('  Use bin/design-review (it loops), or:');
  console.error('    for f in <files>; do node visual-audit.mjs "$f" || break; done');
  process.exit(2);
}
const target = positional[0];
if (!target) {
  console.error('usage: node visual-audit.mjs [--ignore-intentional] [--skill=<name>|none] [--theme=dark|light] [--lang=en|zh] <html-path>');
  process.exit(2);
}

// Brand-intentional contrast patterns — when --ignore-intentional is set, any
// finding matching one of these gets filtered out (or downgraded to an info
// line). Keep this list short and cross-reference known-bugs.md.
const INTENTIONAL_EXCEPTIONS = [
  // Anthropic brand orange CTA. white(255,255,255) on orange(217,119,87) = 3.12
  // — documented in known-bugs.md §2.1. Brand-intentional, reviewed, accepted.
  { fg: [255, 255, 255], bg: [217, 119, 87], tolerance: 2,
    note: 'anthropic brand orange CTA (known-bugs 2.1)' },
  // Apple brand link colour. blue(0,113,227) on pale-gray(245,245,247) = 4.31
  // — 0.19 below AA but apple.com's standard link styling on its subtle band.
  { fg: [0, 113, 227], bg: [245, 245, 247], tolerance: 2,
    note: 'apple brand link on pale-gray section (known-bugs 3.2)' },
];

function matchesIntentional(finding) {
  if (finding.kind !== 'contrast') return false;
  const fg = /rgb\((\d+),(\d+),(\d+)\)/.exec(finding.fg);
  const bg = /rgb\((\d+),(\d+),(\d+)\)/.exec(finding.bg);
  if (!fg || !bg) return false;
  const [fr, fgr, fb] = [+fg[1], +fg[2], +fg[3]];
  const [br, bgr, bb] = [+bg[1], +bg[2], +bg[3]];
  return INTENTIONAL_EXCEPTIONS.some((ex) => {
    const [efr, efgr, efb] = ex.fg;
    const [ebr, ebgr, ebb] = ex.bg;
    const t = ex.tolerance;
    return Math.abs(fr - efr) <= t && Math.abs(fgr - efgr) <= t && Math.abs(fb - efb) <= t &&
           Math.abs(br - ebr) <= t && Math.abs(bgr - ebgr) <= t && Math.abs(bb - ebb) <= t;
  });
}

// Per-skill signatures — the brand colors a page of this skill MUST have
// visible presence of in its top region, and foreign signatures that must
// NOT leak in. Added 2026-04-21 as part of Phase A evaluator completion
// (addresses "sage nav looked yellow" — brand identity wasn't visible at top).
//
// Two different matchers read this object, and mixing them up is how wrong
// exemptions get written:
//   · `accents` feeds the brand-presence PIXEL count — euclidean < 55 over
//     screenshot pixels (check 13).
//   · `forbiddenColors` feeds the cross-skill smell check — euclidean < 22
//     over COMPUTED color / background-color / fill / border-color (check 12).
//     Gradients, box-shadows and blurred blobs are never read, so a hue that
//     only exists inside a `background-image` cannot false-flag.
//
// primer violet #7a5cd6 was added to all eight siblings on 2026-08-25, and
// Fredoka (primer's display face) to all eight forbiddenFonts with it. The
// measured frame is "every page that links this skin's CSS" — not "canonicals
// + demos", which is exactly the sampling frame known-bugs §6.6 lesson ③
// retired: 58 canonicals + 21 demos + both dual-theme skills' second theme +
// the four skin-versioned roadmap pages + index.html. Nearest own-color
// distance to the violet, per skill: lectern 49.4 · glass 50.6 · apple 54.5 ·
// anthropic 65.8 · eclat 83.2 · sage 87.1 · ember 93.4 · atelier 93.4 — every
// one clear of 22, so no skill's own palette is policed by these entries.
//
// They are NOT findings-free, and the frame is what shows it. GALLERY PAGES
// quote other skills on purpose: `index.html` and several `demos/<skill>/
// index.html` carry a figure that draws each SIBLING skill's look in that
// sibling's OWN brand color and display face, labelled with its name. That is
// quotation, not impersonation, and it has always produced smells here —
// index.html already carried 7 (Fraunces, Instrument Serif, Space Grotesk,
// apple blue, sage green, ember gold, glass cyan). primer's two entries add
// exactly two more of the same class on that one page: `rgb(122,92,214)` from
// the primer card's violet and `"Fredoka"` from its wordmark, taking index.html
// from 7 smells / 8 warnings to 9 / 10. The per-signature dedupe caps it at one
// warn each no matter how many times the page quotes them.
//
// Those two are known false positives. The fix, if they ever become noise, is
// an exemption HERE — never repainting a gallery page to satisfy the check, and
// never dropping the entry: anthropic's ten canonicals sit 65.8 from the violet,
// so the entry still protects every page that is not a gallery.
const SKILL_SIGNATURES = {
  anthropic: {
    name: 'anthropic orange',
    accents: [[217, 119, 87]],        // #d97757
    threshold: 0.004,                  // canonical pages 0.5-0.9%; catch "no orange at all"
    // primer violet is ADDED even though spec §4.2 predicted an exemption for
    // it: the prediction assumed a per-channel ±55 model, but this check's
    // matcher is euclidean < 22 over computed colors. Measured 2026-08-25 over
    // all 10 anthropic canonicals + 3 demos — nearest is the dataviz blue
    // #6A9BCC (106,155,204) at distance 65.8, so the margin is 43.8.
    forbiddenColors: [
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [151, 176, 119], note: 'sage brand green #97B077' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Space Grotesk', 'Fredoka'],
  },
  apple: {
    name: 'apple blue',
    accents: [[0, 113, 227]],          // #0071E3
    threshold: 0.0002,                 // apple is minimalist; even tiny blue signals OK
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [151, 176, 119], note: 'sage green #97B077' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      // measured 2026-08-25: nearest apple color to primer violet is the
      // system purple #AF52DE (175,82,222) in the demo icon set, distance
      // 54.5 — clear of the euclidean-22 matcher by 32.5.
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
  },
  ember: {
    name: 'ember gold',
    accents: [[196, 148, 100]],        // #c49464
    threshold: 0.0001,                 // gold is a hairline/accent — catch total absence only
    forbiddenColors: [
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [151, 176, 119], note: 'sage green #97B077' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
      // Added 2026-08-25 to close a mirror drift: sprint-contract's BRAND has
      // listed anthropic orange for ember since dcc3714 while this list never
      // enforced it. Measured over every page linking ember.css — the ten
      // canonicals sit 38.1 from #d97757 (their own gold #c49464 is the
      // nearest color), so enforcement is safe where it matters. The only hit
      // is `demos/ember-design/index.html`, whose gallery figure quotes each
      // sibling skill in that sibling's brand color; that page already carries
      // 5 smells of exactly this origin from entries this list does enforce,
      // so the entry is raised rather than the contract lowered.
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
    ],
    forbiddenFonts: ['Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
  },
  sage: {
    name: 'sage green',
    accents: [[151, 176, 119], [212, 225, 184]],  // #97B077 + pale sage
    threshold: 0.015,                  // sage must carry visibly green identity — real nav band
    forbiddenColors: [
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
      // Added 2026-08-25, same mirror drift as ember's anthropic orange above.
      // Sage is nowhere near apple blue: the ten canonicals measure 145.9 from
      // #0071E3. The only hit is `demos/sage-design/index.html`, whose
      // architecture figure dots each sibling skill's pill in that skill's
      // brand color — a page already carrying 3 smells of the same origin.
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
    ],
    forbiddenFonts: ['Fraunces', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
  },
  glass: {
    name: 'glass aurora cyan',
    accents: [[34, 211, 238]],         // #22D3EE — only SOLID foreground cyan
                                       // registers; aurora blobs blend toward the
                                       // navy canvas and never match at TOL 55.
    threshold: 0.002,                  // hero carries ≥3 solid cyan moves (kicker,
                                       // nav CTA, hairline); calibrated 2026-06-11
    // primer violet is ADDED, against spec §4.2's predicted exemption. The
    // prediction was that the aurora violet blobs would false-flag; measured
    // 2026-08-25 they cannot — the blobs live in `background-image` gradients
    // and this check only reads color / background-color / fill / border-color.
    // Nearest glass color to primer violet across all SEVEN pages that link
    // glass.css (canonicals, demos and the skin-versioned roadmap — the frame
    // §6.6 lesson ③ established), BOTH themes: the indigo-as-text #4F46E5
    // (79,70,229) at distance 50.6,
    // clear of the euclidean-22 matcher by 28.6 (aurora violet #A78BFA sits at
    // 74.4). Thinnest margin of the eight after lectern — re-measure before
    // moving any glass token violet-ward. The entry also backs glass's own
    // rule that violet never appears inside a glass diagram.
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [151, 176, 119], note: 'sage green #97B077' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Fredoka'],
  },
  eclat: {
    name: 'eclat flare',
    accents: [[255, 91, 52]],           // #ff5b34 — flare CTA + live dot (only saturated foreground)
    threshold: 0.00002,                  // dark cinematic hero puts the CTA mid-screen; catch total absence only
    // anthropic orange is OMITTED here, but the stated reason was wrong. It read
    // "eclat's flare-soft #ff7a4d is within TOL 55 of #d97757" — that quoted the
    // brand-presence pixel matcher, not this one. Measured 2026-08-25 against the
    // matcher that actually reads this list: #ff7a4d is euclidean 39.4 from
    // #d97757, well clear of the 22 threshold, so the omission buys nothing.
    // Kept as-is: removing an exemption changes what the check reports, which is
    // a separate behaviour-change task, not a comment correction.
    forbiddenColors: [
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [151, 176, 119], note: 'sage green #97B077' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Lora', 'Poppins', 'Space Grotesk', 'Fredoka'],
  },
  lectern: {
    name: 'lectern navy',
    accents: [[29, 58, 110], [47, 91, 176]],   // #1d3a6e + #2f5bb0
    threshold: 0.0002,                          // navy square + kicker + agenda numbers carry it in the top region
    // apple blue is OMITTED on the theory that lectern's own chart blues would
    // be flagged. Measured 2026-08-25, they are not: the nearest is #2f5bb0 at
    // euclidean 72.8 from #0071E3, against a threshold of 22. Like eclat's and
    // atelier's omissions above, this one is unnecessary — kept pending the
    // separate behaviour-change task that re-audits every exemption.
    // primer violet is ADDED, against spec §4.2's predicted exemption. §4.2's
    // "nearest channel differs by only 20" was read off a per-channel model;
    // this check's matcher is euclidean < 22. Measured 2026-08-25 over all 3
    // lectern canonicals + 2 demos, nearest is the chart mid-blue #5F7FC0
    // (95,127,192) at distance 49.4 — thinnest margin of the eight (27.4), so
    // re-measure if the chart ramp ever gains a violet-leaning stop.
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [151, 176, 119], note: 'sage green #97B077' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Lora', 'Poppins', 'Space Grotesk', 'Fredoka'],
  },
  atelier: {
    name: 'atelier rose',
    accents: [[221, 79, 146]],          // #DD4F92 — the identity color. The coral
                                        // partner #F5854F is NOT listed: it only
                                        // ever appears inside the gradient, which
                                        // blends and does not match cleanly.
    threshold: 0.0006,                  // rose lives in gradient orbs, the brand
                                        // mark, meter fills and the active tab
                                        // rule — small objects, many of them.
    // anthropic orange is OMITTED here, with the same wrong reason eclat's entry
    // carried: "coral #F5854F sits within TOL 55 of #d97757" is the pixel
    // matcher's tolerance, not this list's. Measured 2026-08-25: #F5854F is
    // euclidean 32.3 from #d97757, clear of the 22 threshold — the exemption is
    // unnecessary. Kept pending the separate behaviour-change task.
    forbiddenColors: [
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [151, 176, 119], note: 'sage green #97B077' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [29, 58, 110], note: 'lectern navy #1d3a6e' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Lora', 'Poppins', 'Space Grotesk', 'Fredoka'],
  },
  primer: {
    name: 'primer violet',
    accents: [[122, 92, 214]],         // #7a5cd6 — nearest sibling accent is lectern's
                                       // #2f5bb0 at euclidean 84.1, well clear of the
                                       // brand-presence matcher's 55. (Per-CHANNEL is the
                                       // wrong reading for this field and flatters it: the
                                       // green channel differs from #2f5bb0 by just 1.)
    threshold: 0.00485,                 // calibrated 2026-08-24 on the 3 canonicals (measured
                                        // top-1440×500 primer-violet coverage via visual-audit's
                                        // own brand-presence check, forced to print by temporarily
                                        // setting threshold high enough to always warn): concept
                                        // 0.97%, process 1.5%, compare 1.93% — min(0.97%)/2 = 0.485%,
                                        // above the 0.2% floor, so 0.00485 is the final value
    // ember gold, sage green and lectern navy are OMITTED, but NOT for the
    // reason spec §4.1 gave and this file used to repeat. That reason was
    // anti-aliased blends landing "inside TOL 55" — a PIXEL phenomenon, quoted
    // at the other matcher's tolerance. This list feeds the smell check, which
    // reads computed colors at euclidean 22 and never sees a blended pixel at
    // all. Measured 2026-08-25 over every page linking primer.css, nearest
    // computed color to each: ember gold 93.2 (primer marker #ffd23f) · sage
    // green 94.3 (go-green #3aa66b) · lectern #1d3a6e 43.3 (primer ink #243244)
    // · lectern #2f5bb0 54.3 (violet-ink #5b3fbf). All four clear 22 by a wide
    // margin, so all three COULD be forbidden safely. Adding them is a
    // behaviour change beyond the task that wrote this note — left as a
    // follow-up, recorded here so the next reader inherits the measurement
    // rather than the retracted mechanism.
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [255, 91, 52], note: 'eclat flare #ff5b34' },
      { rgb: [221, 79, 146], note: 'atelier rose #DD4F92' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk'],
  },
  relief: {
    name: 'relief orange',
    accents: [[249, 146, 47], [221, 115, 26]],   // #f9922f + #dd731a — the badge
                                                  // and rail gradient. Both ends are
                                                  // listed because the accent always
                                                  // ships as that gradient, never flat.
    threshold: 0.0068,                            // calibrated 2026-09-15 the way primer's
                                                  // was: set high enough to force the warn
                                                  // to print, then read the measured
                                                  // top-1440x500 coverage off the three
                                                  // canonicals — controls 1.37% · diagram
                                                  // 1.36% · hardware 1.36%. min(1.36)/2 =
                                                  // 0.68%, above the 0.2% floor. The three
                                                  // sit within 0.01% of each other because
                                                  // the accent is spent in exactly two
                                                  // places up there, by design: the badge
                                                  // and the rail.
    // lectern navy #1d3a6e is OMITTED, and unlike primer's omissions this one is
    // not a follow-up left undone: it would fire on every relief page. Measured
    // 2026-09-15 across all 93 colour values (7 skins x their role variables,
    // taken per skin — merging the skins into one map silently drops the first
    // six and reports a comfortable 46.0 instead of the truth): the nearest is
    // the warm skin's --deep-b #25395f at euclidean 17.0, inside the matcher's
    // 22. relief's deep blocks ARE a navy, so the entry would be a permanent
    // false positive rather than a guard. Every other sibling accent clears:
    // anthropic orange 33.7 · apple blue 107.6 · ember gold 44.4 · sage green
    // 41.9 · glass cyan 102.7 · eclat flare 41.2 · lectern blue #2f5bb0 38.6 ·
    // atelier rose 82.0 · primer violet 75.8.
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [151, 176, 119], note: 'sage brand green #97B077' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [255, 91, 52], note: 'eclat flare #ff5b34' },
      { rgb: [47, 91, 176], note: 'lectern blue #2f5bb0' },
      { rgb: [221, 79, 146], note: 'atelier rose #DD4F92' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
    ],
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Fredoka'],
  },
  graphite: {
    name: 'graphite line',
    accents: [[57, 51, 44]],           // #39332c — the pencil line. graphite fixes a material,
                                       // not a nav colour: what says "graphite" at first glance
                                       // is the line drawing on warm paper.
    threshold: 0.0047,                 // calibrated 2026-10-11 the way primer's and relief's were:
                                       // threshold forced to 100% so the warn prints, then the
                                       // measured top-1440x500 coverage read off the four
                                       // showcase pages — index 0.94% · diagrams 1.35% · assets
                                       // 2.17% · reel 2.17%. min(0.94)/2 = 0.47%, above the 0.2%
                                       // floor. graphite has no canonical pages (material type).
    // Two sibling accents are OMITTED because graphite's own pencils sit inside the
    // matcher's 22 — measured 2026-10-11, both fired on every showcase page:
    //   ember gold #c49464 — graphite --g-wood #c79d6e at 13.8 (dark --g-wood 17.5)
    //   relief #dd731a     — graphite --g-orange #e2772c at 19.1
    // relief's other end #f9922f stays (nearest graphite colour 36.4). lectern blue
    // stays too but is the closest call: graphite --g-blue #3d6db5 sits at 23.3,
    // 1.3 outside the matcher; it measured clean on all four pages.
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [151, 176, 119], note: 'sage brand green #97B077' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [255, 91, 52], note: 'eclat flare #ff5b34' },
      { rgb: [47, 91, 176], note: 'lectern blue #2f5bb0' },
      { rgb: [221, 79, 146], note: 'atelier rose #DD4F92' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
      { rgb: [249, 146, 47], note: 'relief orange #f9922f' },
    ],
    // Lora is graphite's own body face (--g-body), so it is not listed here.
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Space Grotesk', 'Fredoka'],
  },
  'riso-brief': {
    name: 'riso-brief indigo + ochre + pale gamboge (宣纸松烟)',
    // Palette changed 2026-12-20 to「宣纸松烟」(rice paper, pine-soot ink, low saturation).
    // Same four meanings; only "settled" moved from violet to mineral green, and its CSS
    // variable was renamed to --rb-green (--rb-blue / --rb-coral / --rb-hi keep their names).
    // Listed: light indigo #3E5C76, light ochre #A8573A, pale gamboge #EAD58F, and the
    // dark theme's indigo #8FA9BF (133.5 from the light one, outside the matcher's 55).
    // Dark ochre #CE7E70 is NOT listed: it sits 76.7 from light ochre, and listing it would
    // also take in anthropic orange #d97757 (28.2 from it) and ember gold #c49464 (27.0)
    // as this style's brand. Dark gamboge #D9C47E sits 29.4 from the light one, so the 55
    // already takes it in. Mineral green #4E7D6A is not listed: on a first screen it only
    // shows on "decided" chips. Pale gamboge IS listed: it is never ink, but it is the
    // ground of the answer's key words and of the "decide" block, which is what a reader
    // recognises this style by. Measured without it, the top 1440x500 read supplier-compare
    // 1.43% and diagrams 1.56%. Side effect, accepted: --rb-mute #CBC3B2 sits 50.1 from it,
    // so the few grey separator dots in that region count as well.
    accents: [[62, 92, 118], [168, 87, 58], [234, 213, 143], [143, 169, 191]],
    threshold: 0.0196,                 // calibrated 2026-12-20 the way primer's and relief's were:
                                       // threshold forced to 100% so the warn prints, then the measured
                                       // top-1440x500 coverage read off all seven pages — the five
                                       // canonicals (decision: supplier-compare 3.93% · meeting-minutes
                                       // 7.14% · stage-report 4.61%; progress: weekly-report 6.38% ·
                                       // daily-report 7.03%) and the two showcase pages (index 5.34% ·
                                       // diagrams 4.7%). min(3.93)/2 = 1.96%, unchanged from the
                                       // five-page calibration after the palette change. Mirrored in
                                       // sprint-contract.mjs and cross-skill-rules.md §K.
    // Sibling distances, computed 2026-12-20 from every colour in riso-brief.css (both
    // themes, and the color-mix() tints at the default --rb-tint .14 / .2). Nearest:
    // ember gold 27.0 and anthropic orange 28.2 (both to dark ochre #CE7E70 — chosen for
    // that: #D08A6C would sit 17.5 from ember gold) · sage green 37.3 (dark --rb-ink-3)
    // · lectern blue 59.9 · atelier rose 59.9 · primer marker yellow 74.9 · relief orange
    // 80.5 · primer violet 83.1 · eclat flare 85.0 · glass cyan 125.9 · apple blue 127.1.
    // eclat flare is listed again: the old coral #FF5436 sat 7.3 from it, the new ochre 85.0.
    // graphite line #39332c is listed by no sibling and must not be added here either:
    // dark --rb-rule #302D28 sits 11.5 from it (dark tints: --rb-ink-t 5.0, --rb-hi-t 7.8).
    // The tints are color-mix() values, which Chromium reports as color(srgb …) — this
    // check's rgb() pattern never reads them; the solid tokens are what it sees.
    forbiddenColors: [
      { rgb: [217, 119, 87], note: 'anthropic orange #d97757' },
      { rgb: [0, 113, 227], note: 'apple brand blue #0071E3' },
      { rgb: [196, 148, 100], note: 'ember gold #c49464' },
      { rgb: [151, 176, 119], note: 'sage brand green #97B077' },
      { rgb: [34, 211, 238], note: 'glass aurora cyan #22D3EE' },
      { rgb: [47, 91, 176], note: 'lectern blue #2f5bb0' },
      { rgb: [221, 79, 146], note: 'atelier rose #DD4F92' },
      { rgb: [122, 92, 214], note: 'primer violet #7a5cd6' },
      { rgb: [249, 146, 47], note: 'relief orange #f9922f' },
      { rgb: [255, 91, 52], note: 'eclat flare #ff5b34' },
    ],
    // Noto Sans SC / IBM Plex Mono are riso-brief's own faces. No serif, script or
    // hand-lettering face belongs on a riso-brief page.
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
  },
};

function detectSkill(target, html) {
  // A style name may carry a hyphen (riso-brief). [a-z0-9-] cannot cross a "/", so
  // the capture is still exactly one directory name minus its "-design" ending.
  const m = target.match(/skills\/([a-z][a-z0-9-]*)-design\//);
  if (m && SKILL_SIGNATURES[m[1]]) return m[1];
  // Fallback: look for a <link href=".../<skill>.css"> inside the HTML.
  for (const name of Object.keys(SKILL_SIGNATURES)) {
    const re = new RegExp(`<link[^>]+href=["'][^"']*${name}\\.css`, 'i');
    if (re.test(html)) return name;
  }
  return null;
}

// Decide how Playwright loads the target: explicit file:// / absolute path
// go direct as file://; relative path is served over a local HTTP server
// anchored at cwd (original behaviour). Callers passing an absolute path
// don't need to cd into a specific repo root first.
const root = process.cwd();

// Which style is this page? Settled BEFORE a browser is launched, because the
// answer can be "nobody knows". Until 2026-12-20 an unrecognised page set
// skillId to null and the brand-presence and cross-skill checks below were
// skipped without a line of output — the run still ended in a clean summary,
// which reads as "brand and smell were looked at". A style whose name the path
// pattern could not read (riso-brief: the pattern was [a-z]+) went unchecked
// that way. So: recognised, or named with --skill, or declared --skill=none;
// anything else is refused.
const rawHtmlPath = resolve(root, target.replace(/^file:\/\//, ''));
let rawHtmlReadFailed = false;
const rawHtml = await readFile(rawHtmlPath, 'utf-8').catch(() => { rawHtmlReadFailed = true; return ''; });
const SKILL_NAMES = Object.keys(SKILL_SIGNATURES);
if (skillArg && skillArg !== 'none' && !SKILL_SIGNATURES[skillArg]) {
  console.error(`visual-audit: --skill=${skillArg} is not one of ${SKILL_NAMES.join('|')}|none`);
  process.exit(2);
}
const skillDeclaredNone = skillArg === 'none';
const detectedSkill = detectSkill(target, rawHtml);
// --skill=none is the answer for a page nothing recognises. Said of a page whose
// path or <link> already names a style, it would be a switch that turns that
// style's brand-presence and cross-skill checks off — the skip this block exists
// to end, only spelled out. Wrappers forward one --skill to every page they are
// given, so a styled page can receive it without anyone having meant that page.
if (skillDeclaredNone && detectedSkill) {
  console.error(`visual-audit: --skill=none, but this page is recognised as ${detectedSkill}  (${target})`);
  console.error('  Its path has skills/<name>-design/ in it, or it links <name>.css. --skill=none');
  console.error('  would switch its brand-presence and cross-skill checks off. Nothing was audited.');
  console.error(`  Drop --skill=none (it is then checked as ${detectedSkill}), or name the style it really is.`);
  process.exit(2);
}
const skillId = skillDeclaredNone ? null : (skillArg || detectedSkill);
if (!skillId && !skillDeclaredNone) {
  console.error(`visual-audit: cannot tell which style this page belongs to  (${target})`);
  console.error('  Its path has no skills/<name>-design/ in it, and the page has no');
  console.error('  <link href="…/<name>.css"> for any known style.');
  if (rawHtmlReadFailed) console.error(`  (The file could not be read at ${rawHtmlPath} — is the path right?)`);
  console.error('  Nothing was audited: the brand-presence and cross-skill checks would have been');
  console.error('  skipped without a word, and the summary line would still have read as clean.');
  console.error(`  Name the style:        --skill=<${SKILL_NAMES.join('|')}>`);
  console.error('  or say it has none:    --skill=none   (those two checks are skipped, and the run says so)');
  process.exit(2);
}
if (skillDeclaredNone) {
  console.log('  · --skill=none: declared as belonging to no style — brand-presence and cross-skill checks NOT run');
}

const mime = { '.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2' };
// Fixed by default; VISUAL_AUDIT_PORT lets several runs go side by side.
const PORT = +(process.env.VISUAL_AUDIT_PORT || 8801);
let server = null;
let url;
if (/^file:\/\//.test(target)) {
  url = target;
} else if (/^\//.test(target)) {
  url = `file://${target}`;
} else {
  server = createServer(async (req, res) => {
    try {
      const p = resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]));
      const s = await stat(p); if (s.isDirectory()) throw 0;
      res.writeHead(200, { 'Content-Type': mime[extname(p)] ?? 'application/octet-stream' });
      res.end(await readFile(p));
    } catch { res.writeHead(404).end(); }
  }).listen(PORT);
  url = `http://localhost:${PORT}/${target.replace(/^\/+/, '')}`;
}
const browser = await chromium.launch(channelOptions());
// reducedMotion:'reduce' — deterministic rendering. All four light skills'
// CSS already collapses transitions under this media query; glass.js reads
// it and renders every animation's terminal state (reveal visible, count-up
// final, paths drawn). Without it, IntersectionObserver reveal elements
// below the fold would still be opacity:0 when fullPage screenshots are
// taken (captureBeyondViewport never scrolls, so IO never fires).
const page = await (await browser.newContext({
  viewport: VIEWPORT,
  reducedMotion: 'reduce',
  ...(langArg ? { locale: localeFor(langArg) } : {}),
})).newPage();
await page.goto(url, { waitUntil: 'networkidle' });
// Fonts first: networkidle does not cover them, and with font-display:swap the
// page is still in the fallback face — every width this gate measures would be
// the wrong one.
await page.evaluate(() => document.fonts && document.fonts.ready);
await page.waitForTimeout(500);
if (langArg) {
  const lj = judgeLang(await switchLang(page, langArg), langArg);
  if (lj.verdict === 'not-applied' || lj.verdict === 'half') {
    const why = lj.verdict === 'not-applied'
      ? `html[data-lang]=${lj.attr}, and 0 of ${lj.total} .lang-${langArg} elements are visible (${lj.other} of the other side are)`
      : `${lj.want} .lang-${langArg} visible, but ${lj.other} .lang-${lj.otherSide} still showing — the page is missing its html[data-lang] hide rule`;
    console.error(`visual-audit: --lang=${langArg} DID NOT TAKE  (${target})`);
    console.error(`  ${why}.`);
    console.error('  Nothing was audited: every finding would be about a page in the wrong language,');
    console.error('  and a clean result would read as "the zh side is fine".');
    await browser.close();
    if (server) server.close();
    process.exit(4);
  }
  if (lj.verdict === 'no-markup') {
    console.log(`  · --lang=${langArg}: this page carries no .lang-en/.lang-zh markup — audited as authored`);
  }
}
if (themeArg) {
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), themeArg);
  await page.waitForTimeout(200);
}
// Then reveal-on-scroll content. Measuring an element that is still at
// opacity:0 gives a contrast reading and an overlap verdict for something the
// reader never sees — wrong in both directions, and silent.
await revealByScrolling(page, VIEWPORT.height);

// rawHtml and skillId were settled before launch (see "Which style is this
// page?"). The smell check inside page.evaluate needs this skill's forbidden
// foreign signatures.
const crossSkillData = skillId
  ? {
      skill: skillId,
      forbiddenColors: SKILL_SIGNATURES[skillId].forbiddenColors,
      forbiddenFonts: SKILL_SIGNATURES[skillId].forbiddenFonts,
    }
  : null;

// Linked-CSS focus hint for the keyboard check. Under file:// every linked
// stylesheet is an opaque origin, so in-page cssRules access throws and the
// no-focus-style gate would have to skip. Scan the linked CSS files from the
// Node side instead and hand the verdict in. Remote (http/https) stylesheets
// can't be scanned — record their presence so the gate stays conservative.
let focusInExternalCss = false;
let remoteCssPresent = false;
{
  const htmlDir = dirname(resolve(root, target.replace(/^file:\/\//, '')));
  for (const m of rawHtml.matchAll(/<link[^>]+href=["']([^"']+\.css)["']/gi)) {
    const href = m[1];
    if (/^(https?:)?\/\//i.test(href)) { remoteCssPresent = true; continue; }
    try {
      const cssText = await readFile(resolve(htmlDir, href.split('?')[0]), 'utf-8');
      if (cssText.includes(':focus')) { focusInExternalCss = true; break; }
    } catch { /* unresolvable link — treat as absent */ }
  }
}

const auditFn = (arg) => {
  const cs = arg.crossSkill;
  const issues = [];

  // ---------- Helpers ----------
  const parseRgb = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(',').map((x) => parseFloat(x));
    return { r, g, b, a };
  };
  // Relative luminance per WCAG
  const lum = ({ r, g, b }) => {
    const c = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const contrast = (fg, bg) => {
    const L1 = lum(fg), L2 = lum(bg);
    const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
    return (hi + 0.05) / (lo + 0.05);
  };
  // Walk up ancestors compositing semi-transparent backgrounds until an
  // opaque layer (or the white default). The old version returned the FIRST
  // layer with a>0.05 as-is, which mis-read frosted-glass panels: a
  // rgba(255,255,255,0.06) glass card on a #0B1020 navy canvas was treated
  // as a WHITE background, so white text on it scored contrast 1.0. Proper
  // alpha compositing fixes glass and only shifts legacy translucent navs
  // (e.g. sage's 0.88 band) by a few RGB points.
  const effectiveBg = (el) => {
    const layers = [];
    let node = el;
    let base = null;
    while (node && node !== document.body.parentElement) {
      const c = parseRgb(getComputedStyle(node).backgroundColor);
      if (c && c.a > 0.05) {
        if (c.a >= 0.95) { base = c; break; }
        layers.push(c);
      }
      node = node.parentElement;
    }
    let bg = base ? { r: base.r, g: base.g, b: base.b } : { r: 255, g: 255, b: 255 };
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      bg = {
        r: l.r * l.a + bg.r * (1 - l.a),
        g: l.g * l.a + bg.g * (1 - l.a),
        b: l.b * l.a + bg.b * (1 - l.a),
      };
    }
    return { r: Math.round(bg.r), g: Math.round(bg.g), b: Math.round(bg.b), a: 1 };
  };

  // ---------- 1) Button / CTA contrast audit ----------
  // Cross-skill CTA selectors — add here when a new skill ships.
  const ctaSelectors = [
    '.apple-link', '.apple-badge', 'button',
    '.anth-button', '.anth-badge',
    '.ember-button', '.ember-badge', '.ember-nav-brand',
    '.sage-button', '.sage-badge',
    '.glass-button', '.glass-badge',
    'a[class*="button"]', 'a[class*="-cta"]'
  ];
  const seen = new Set();
  document.querySelectorAll(ctaSelectors.join(',')).forEach((el) => {
    if (seen.has(el)) return;
    seen.add(el);
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return;
    const fg = parseRgb(style.color);
    const bg = parseRgb(style.backgroundColor);
    const ownBg = bg && bg.a > 0.5 ? bg : effectiveBg(el);
    if (!fg || !ownBg) return;
    const ratio = contrast(fg, ownBg);
    if (ratio < 4.5) {
      const text = (el.innerText || '').trim().slice(0, 40);
      issues.push({
        kind: 'contrast',
        severity: ratio < 3 ? 'error' : 'warn',
        ratio: +ratio.toFixed(2),
        fg: `rgb(${fg.r},${fg.g},${fg.b})`,
        bg: `rgb(${ownBg.r},${ownBg.g},${ownBg.b})`,
        text: text || el.className,
        selector: el.tagName.toLowerCase() + '.' + [...el.classList].join('.'),
      });
    }
  });

  // ---------- 1b) Orphan-card audit ----------
  // If a figure sits in a grid alongside siblings that all span the full row
  // (grid-column: 1 / -1) but this one doesn't, it ends up leaving awkward
  // empty space next to it. Flag so we either span it or pair it.
  const grids = new Set();
  document.querySelectorAll('figure').forEach((f) => {
    const parent = f.parentElement;
    if (!parent) return;
    const pStyle = getComputedStyle(parent);
    if (pStyle.display.includes('grid')) grids.add(parent);
  });
  grids.forEach((grid) => {
    const figs = [...grid.querySelectorAll(':scope > figure')];
    if (figs.length < 2) return;
    const spans = figs.map((f) => {
      const inline = (f.getAttribute('style') || '').includes('1 / -1');
      return inline || getComputedStyle(f).gridColumnEnd === '-1';
    });
    const heroCount = spans.filter(Boolean).length;
    if (heroCount < figs.length - 0 && heroCount >= figs.length - 1 && heroCount > 0) {
      figs.forEach((f, i) => {
        if (spans[i]) return;
        const neighbors = spans.filter((_, j) => j !== i);
        const allNeighborsHero = neighbors.every(Boolean);
        if (!allNeighborsHero) return;
        const rect = f.getBoundingClientRect();
        const parentRect = grid.getBoundingClientRect();
        if (rect.width < parentRect.width * 0.7) {
          const label = f.querySelector('h3')?.innerText || f.querySelector('svg')?.getAttribute('aria-label') || 'figure';
          issues.push({
            kind: 'orphan-figure',
            severity: 'warn',
            label,
            rendered: `${Math.round(rect.width)}px of ${Math.round(parentRect.width)}px row`,
          });
        }
      });
    }
  });

  // ---------- 1c) Figure without <figcaption> (bug 1.18) ----------
  document.querySelectorAll('figure').forEach((f) => {
    const hasCaption = !!f.querySelector(':scope > figcaption');
    if (!hasCaption) {
      const svg = f.querySelector('svg');
      const label = (svg && svg.getAttribute('aria-label'))
        || (f.querySelector('h3, h4') && f.querySelector('h3, h4').innerText)
        || 'figure';
      issues.push({
        kind: 'figure-no-caption',
        severity: 'warn',
        label: String(label).slice(0, 60),
      });
    }
  });

  // ---------- 1d) Step badges nobody refers to (diagram-craft §5) ----------
  // A numbered badge is a promise about reading order. If the caption never
  // names one, the reader has no order to follow and the numbers are decoration.
  // Deliberately loose: a bare token anywhere in the caption clears the figure,
  // so this only fires when the caption mentions no badge at all.
  const CIRCLED = { '①':1,'②':2,'③':3,'④':4,'⑤':5,'⑥':6,'⑦':7,'⑧':8,'⑨':9,'⑩':10,
                    '⑪':11,'⑫':12,'⑬':13,'⑭':14,'⑮':15,'⑯':16,'⑰':17,'⑱':18,'⑲':19,'⑳':20 };
  document.querySelectorAll('figure').forEach((f) => {
    const svg = f.querySelector('svg');
    const cap = f.querySelector(':scope > figcaption');
    if (!svg || !cap) return;
    // a badge = a short glyph sitting inside a circle
    const circles = [...svg.querySelectorAll('circle')];
    if (!circles.length) return;
    const badges = [];
    [...svg.querySelectorAll('text')].forEach((t) => {
      const txt = (t.textContent || '').trim();
      if (!/^[0-9]{1,2}$|^[A-Z]$/.test(txt)) return;
      let tb;
      try { tb = t.getBBox(); } catch (e) { return; }
      const cx = tb.x + tb.width / 2, cy = tb.y + tb.height / 2;
      const inCircle = circles.some((c) => {
        const r = parseFloat(c.getAttribute('r') || '0');
        if (!r) return false;
        const dx = cx - parseFloat(c.getAttribute('cx') || '0');
        const dy = cy - parseFloat(c.getAttribute('cy') || '0');
        return Math.sqrt(dx * dx + dy * dy) <= r + 2;
      });
      if (inCircle) badges.push(txt);
    });
    // A step numbering is a CONTIGUOUS run from 1 (or A). Requiring that is what
    // keeps avatar initials (A, W, G) and notification counts (a lone 3) out —
    // both live in circles and both are single glyphs, but neither is a sequence.
    const nums = badges.map((b) => (/^[A-Z]$/.test(b) ? b.charCodeAt(0) - 64 : parseInt(b, 10)));
    const uniq = [...new Set(nums)].sort((a, b) => a - b);
    const contiguous = uniq.length === nums.length && uniq[0] === 1
      && uniq[uniq.length - 1] === uniq.length;
    if (!contiguous) return;
    // Threshold 5, and it is a judgement about information, not about noise:
    // with 3–4 steps the arrows already carry the order and the numbers merely
    // repeat it, so a caption that skips them costs the reader nothing. At 5+
    // the order stops being holdable from the picture alone — that is where the
    // prose has to anchor at least one of them. (Corpus check at ship time: 20 of
    // the 26 figures that would have fired at 3 were 3–4-step happy paths whose
    // arrows told the whole story.)
    if (badges.length < 5) return;
    let capText = cap.innerText || cap.textContent || '';
    for (const g of Object.keys(CIRCLED)) {
      if (capText.includes(g)) capText += ' ' + CIRCLED[g];
    }
    const cited = badges.some((b) => new RegExp('(?<![0-9A-Za-z])' + b + '(?![0-9A-Za-z])').test(capText));
    if (!cited) {
      issues.push({
        kind: 'badge-not-referenced',
        severity: 'warn',
        label: String(svg.getAttribute('aria-label')
          || (svg.querySelector('title') && svg.querySelector('title').textContent)
          || 'figure').slice(0, 60),
        badges: badges.length,
        first: badges.slice(0, 4).join(', '),
      });
    }
  });

  // ---------- 1d2) Interactive figure with no screenshot-stable default ----------
  // A figure the reader can drive (buttons, a range, tab-like steps) is captured
  // by the screenshot gate in exactly one state: whatever it looks like before
  // anybody touches it. If that state is empty, every gate still passes and the
  // page ships with a blank box — the failure direction is "let through", which
  // is the expensive direction. So: at least one panel visible, and something
  // saying which one the reader is looking at.
  document.querySelectorAll('figure').forEach((fig) => {
    // Scope: a figure the reader STEPS THROUGH. A lone <button> is not that —
    // a copy-to-clipboard or download control sits on plenty of static figures
    // and has no default state to get wrong. Requiring either a step control or
    // step panels is what keeps this off all 76 figures in the gallery, each of
    // which carries a Copy SVG button (false-positive fixed 2026-09-02, found by
    // running the full suite before push rather than by the fixture).
    const stepControls = fig.querySelectorAll(
      'input[type=range], [role="tab"], [data-step-to]'
    );
    const panels = [...fig.querySelectorAll('[data-step], [role="tabpanel"]')];
    if (!stepControls.length && panels.length < 2) return;
    const controls = stepControls.length
      ? stepControls
      : fig.querySelectorAll('button, input[type=range], select, [role="tab"], [data-step-to]');
    const label = String(
      (fig.querySelector('svg') && fig.querySelector('svg').getAttribute('aria-label'))
      || (fig.querySelector('figcaption') && fig.querySelector('figcaption').textContent)
      || 'figure'
    ).trim().slice(0, 60);
    if (panels.length) {
      const shown = panels.filter((p) => {
        if (p.hasAttribute('hidden')) return false;
        const cs = getComputedStyle(p);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
        const r = p.getBoundingClientRect();
        return r.width > 4 && r.height > 4;
      });
      if (!shown.length) {
        issues.push({ kind: 'interactive-figure-blank-default', severity: 'error', label,
                      panels: panels.length });
        return;
      }
      if (shown.length > 1) {
        issues.push({ kind: 'interactive-figure-blank-default', severity: 'warn', label,
                      panels: panels.length, shown: shown.length });
        return;
      }
    }
    const marked = fig.querySelector(
      '[aria-current], [aria-selected="true"], [aria-pressed="true"], [data-active], details[open]'
    );
    if (!marked && !fig.hasAttribute('data-default-state')) {
      issues.push({ kind: 'interactive-figure-no-current-marker', severity: 'warn', label,
                    controls: controls.length });
    }
  });

  // ---------- 1e) Figure-series viewBox drift (diagram-craft §16) ----------
  // A series is N figures over ONE base drawing, each adding a layer. The moment
  // two of them differ in viewBox the base no longer lines up and the whole point
  // is gone. Two ways in: an explicit data-series, or two figures whose aria-label
  // shares a long prefix (that does not happen by accident).
  {
    const groups = new Map();
    const add = (key, fig, svg) => {
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ fig, svg });
    };
    document.querySelectorAll('figure').forEach((f) => {
      const svg = f.querySelector('svg[viewBox]');
      if (!svg) return;
      const explicit = f.getAttribute('data-series');
      if (explicit) { add('=' + explicit, f, svg); return; }
      const al = (svg.getAttribute('aria-label') || '').trim();
      if (al.length >= 40) add('~' + al.slice(0, 40), f, svg);
    });
    groups.forEach((members, key) => {
      if (members.length < 2) return;
      const boxes = [...new Set(members.map((m) => m.svg.getAttribute('viewBox').trim().replace(/\s+/g, ' ')))];
      if (boxes.length > 1) {
        issues.push({
          kind: 'series-viewbox-drift',
          severity: 'warn',
          series: key.slice(1, 50),
          explicit: key.startsWith('='),
          count: members.length,
          boxes: boxes.join('  |  '),
        });
      }
    });
  }

  // ---------- 2) Hero diagram sizing audit ----------
  // Hero rows: figure elements with grid-column spanning the whole row (1 / -1).
  document.querySelectorAll('figure').forEach((fig) => {
    const style = getComputedStyle(fig);
    const gridCol = style.gridColumnStart + ' / ' + style.gridColumnEnd;
    const isHero =
      gridCol === '1 / -1' ||
      gridCol.includes('-1') ||
      fig.style.gridColumn === '1 / -1';
    if (!isHero) return;
    const svg = fig.querySelector('svg[role="img"], svg[aria-label]');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    // Skip if the author deliberately constrained the SVG (centered + max-width)
    // — that's an intentional design choice, not a sizing accident.
    const inlineStyle = svg.getAttribute('style') || '';
    const hasMaxWidth = /max-width\s*:/.test(inlineStyle);
    const isCentered = /margin\s*:\s*0\s+auto|margin-(left|right|inline)\s*:\s*auto/.test(inlineStyle);
    if (rect.width < 900 && !(hasMaxWidth && isCentered)) {
      issues.push({
        kind: 'diagram-narrow',
        severity: 'warn',
        renderedWidth: Math.round(rect.width),
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }
    // (tiny-text moved to block 2c — it now covers ALL content SVGs, not just hero rows)
  });

  // ---------- 2c) Diagram tiny text — ALL content SVGs (scope widened 2026-06-11) ----------
  // Was hero-only. The real-world failure class is the dense diagram squeezed
  // into a prose column: a non-hero figure whose viewBox is far wider than its
  // rendered box, so every label lands under 9px. Icon-scale SVGs and
  // decorative illustrations (<4 labels) are out of scope.
  //
  // 2026-09-23, three changes, all found on phone widths (known-bugs §1.71):
  // · "Icon-scale" is judged on the viewBox, not only the rendered box. It was
  //   `rendered < 300px`, and on a 390px phone a diagram sits in a 250–294px
  //   card — every one of them left the check exactly when its labels were
  //   smallest (2–4px, 362 figures across the repo, none reported).
  // · The size is read from getScreenCTM, the real scale after viewBox,
  //   preserveAspectRatio and <g transform>. rendered/viewBox width is wrong
  //   for `slice` (it scales up to fill the height) and for a height-limited
  //   `meet`; it also took the font-size attribute over the CSS that overrides it.
  // · A picture — product render, thumbnail, illustration — scales as a whole
  //   like a screenshot and says so with data-allow-shrink on itself or an
  //   ancestor. A diagram does not: on narrow screens it pans inside a
  //   .<skill>-scroll box at the width this finding prints (panW).
  // Hidden text (the other language's .lang-*-text, collapsed groups) has no
  // box and is skipped; it is measured when the page shows it.
  let svgIdx = -1;
  document.querySelectorAll('svg').forEach((svg) => {
    if (svg.parentElement && svg.parentElement.closest('svg')) return;
    svgIdx += 1;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    if (svg.getAttribute('aria-hidden') === 'true') return;
    if (svg.closest('[data-allow-shrink]')) return;
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const vbW = vb && vb.width ? vb.width : 0;
    if (Math.max(rect.width, vbW) < 300) return;
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.getClientRects().length);
    if (texts.length < 4) return;
    let minText = Infinity;
    texts.forEach((t) => {
      const m = t.getScreenCTM();
      const size = parseFloat(getComputedStyle(t).fontSize);
      if (!m || !isFinite(size)) return;
      const effective = size * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
      if (effective < minText) minText = effective;
    });
    if (isFinite(minText) && minText < 9) {
      issues.push({
        kind: 'diagram-tiny-text',
        severity: 'warn',
        selector: `svg[${svgIdx}]`,
        renderedPx: +minText.toFixed(1),
        renderedWidth: Math.round(rect.width),
        // Width at which the smallest label reaches 9px, rounded up to 10.
        panW: Math.ceil((rect.width * 9) / minText / 10) * 10,
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }
  });

  // ---------- 2b) Saturated band fill audit (known-bugs §1.27) ----------
  // Diagram-craft rule: colour encodes meaning, it doesn't fill area.
  // The smell is the "full-width colour band": a hue-saturated rect spanning
  // ≥ 60% of the viewBox width with real height — three of those stacked is
  // PowerPoint SmartArt. Per-element, hue-saturated only: dark-neutral panels
  // (terminal / dark-window mocks) and low-saturation tints are legitimate and
  // pass. Icon-scale SVGs (< 300px rendered) are out of scope because a filled
  // icon tile legitimately covers its whole viewBox.
  const toHsl = ({ r, g, b }) => {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d !== 0) {
      if (max === rn) h = 60 * (((gn - bn) / d) % 6);
      else if (max === gn) h = 60 * ((bn - rn) / d + 2);
      else h = 60 * ((rn - gn) / d + 4);
      if (h < 0) h += 360;
    }
    return { h, s, l };
  };
  document.querySelectorAll('svg').forEach((svg) => {
    if (svg.getBoundingClientRect().width < 300) return;
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    const vbW = vb[2] || 0;
    const vbArea = vbW * (vb[3] || 0);
    if (!vbArea) return;
    const bands = [];
    svg.querySelectorAll('rect').forEach((el) => {
      if (el.closest('defs, pattern, marker, clipPath, mask')) return;
      const cs = getComputedStyle(el);
      const fill = parseRgb(cs.fill);
      if (!fill) return;
      const op = (parseFloat(cs.opacity) || 1) * (parseFloat(cs.fillOpacity) || 1);
      if (op < 0.5) return;
      const { s, l } = toHsl(fill);
      // hue-saturated only. The l > 0.15 floor matters as much as the
      // s > 0.25 bar: HSL saturation is unstable near black, so a near-black
      // console card like #0E1422 computes s=0.42 and reads as "a saturated
      // band" when what it actually is, is black with a hint of navy. The
      // sibling diagram-monochrome check has carried this same floor from the
      // start (l > 0.15 && l < 0.85); this one had only the ceiling.
      if (!(s > 0.25 && l > 0.15 && l < 0.85)) return;
      let box;
      try { box = el.getBBox(); } catch { return; }
      if (box.width < 0.6 * vbW) return;          // not a full-width band
      if (box.height < 24) return;                 // divider line, not a band
      if (box.width * box.height < 0.08 * vbArea) return;
      bands.push({ w: Math.round(box.width), h: Math.round(box.height), pct: +((box.width * box.height / vbArea) * 100).toFixed(1) });
    });
    if (bands.length) {
      const biggest = bands.reduce((a, b) => (b.pct > a.pct ? b : a));
      issues.push({
        kind: 'saturated-band',
        severity: 'warn',
        count: bands.length,
        dims: `${biggest.w}×${biggest.h}`,
        coveragePct: biggest.pct,
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }
  });

  // ---------- 2c2) SVG letterbox — content doesn't fill the viewBox (known-bugs §1.28) ----------
  // The author sized the viewBox, then drew everything in the middle. Both
  // side margins are dead space, and because the figure is width-constrained,
  // every label shrinks to pay for them. Measure the union client-rect of all
  // content elements; full-size backplates (background panel, dot-grid layer,
  // ≥96% of BOTH axes) don't count as content. Escape hatch: data-allow-letterbox
  // on the svg or any ancestor (deliberately centered spot illustrations).
  document.querySelectorAll('figure svg').forEach((svg) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width < 300 || rect.height === 0) return;
    if (svg.getAttribute('aria-hidden') === 'true') return;
    for (let n = svg; n; n = n.parentElement) {
      if (n.hasAttribute && n.hasAttribute('data-allow-letterbox')) return;
    }
    let u = null;
    svg.querySelectorAll('rect, circle, ellipse, path, polygon, polyline, line, text, image').forEach((el) => {
      if (el.closest('defs, pattern, marker, clipPath, mask')) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.width >= 0.96 * rect.width && r.height >= 0.96 * rect.height) return; // backplate
      u = u
        ? { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top),
            right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) }
        : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    });
    if (!u) return;
    const fillW = (u.right - u.left) / rect.width;
    const fillH = (u.bottom - u.top) / rect.height;
    if (fillW < 0.72 || fillH < 0.5) {
      const axis = fillW < 0.72 ? 'width' : 'height';
      issues.push({
        kind: 'svg-letterbox',
        severity: 'warn',
        axis,
        fillPct: Math.round((axis === 'width' ? fillW : fillH) * 100),
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }
  });

  // ---------- 2c3) Dense diagram crammed into a narrow container (known-bugs §1.29) ----------
  // ≥20 <text> labels rendered under 760px: even when every label clears the
  // 9px floor, a diagram this dense belongs in the wide container (1200px) or
  // should be split. Deliberately narrow thresholds — this is the backstop for
  // the worst cases; the positive guidance lives in diagram-craft §8.
  document.querySelectorAll('figure svg').forEach((svg) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;
    if (svg.getAttribute('aria-hidden') === 'true') return;
    const textCount = svg.querySelectorAll('text').length;

    // Second tier, by legibility rather than by container width. The width test
    // below asks "did it fit"; this one asks "can it be read". Between the two
    // sat a blind spot: a dense diagram rendered around 1000px clears the 760
    // width bar and clears diagram-tiny-text's 9px hard floor, yet its labels
    // can still land under 10px.
    //
    // The line is set from measurement, not taste. Across all 11 dense diagrams
    // in the canonical corpus the smallest label sits at 9.955-11.9px — the
    // 11px-source × 0.906-scale that diagram-craft already prescribes. Warning
    // above that would flag the reference library against its own spec, so this
    // fires below it: 9.5px is worse than anything the corpus ships while still
    // clearing the 9px hard floor. Raising the comfort bar to 10-11px is a
    // library-wide decision (it would move 7 canonicals), not a gate tweak.
    const denseLabelFloor = (() => {
      if (textCount < 20) return null;
      const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      const scale = vb.length === 4 && vb[2] > 0 ? rect.width / vb[2] : 1;
      let min = Infinity;
      svg.querySelectorAll('text').forEach((t) => {
        const fs = parseFloat(getComputedStyle(t).fontSize);
        if (Number.isFinite(fs) && fs > 0) min = Math.min(min, fs * scale);
      });
      return Number.isFinite(min) ? min : null;
    })();
    if (denseLabelFloor !== null && denseLabelFloor < 9.5 && rect.width >= 760) {
      issues.push({
        kind: 'dense-diagram-labels-small',
        severity: 'warn',
        textCount,
        renderedWidth: Math.round(rect.width),
        labelPx: Math.round(denseLabelFloor * 10) / 10,
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }

    if (textCount >= 20 && rect.width < 760) {
      issues.push({
        kind: 'dense-diagram-cramped',
        severity: 'warn',
        textCount,
        renderedWidth: Math.round(rect.width),
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }
  });

  // ---------- 2c3b) Diagram grown past the corpus ceiling (known-bugs §1.52) ----------
  // The reverse of 2c3. Every diagram gate above asks "is it too small to
  // read"; none asked "has it grown so tall it stops being a figure". A
  // diagram that fills more than a screen is no longer glanceable — the
  // reader scrolls to see one picture, and the density that makes a figure
  // worth having has been spent on air.
  //
  // The ceiling comes from the canonical corpus, not from taste: 87 diagrams
  // (svg carrying >=3 <text>) across all 50 canonical pages measure
  // min 140 / p50 255 / p75 347 / p95 475 / max 525 px at a 1440 viewport.
  // 640 sits 22% above the tallest reference page ships, so clearing it means
  // the figure is outside anything the library does — usually one of:
  //   - the block escaped its container and renders at viewport width, which
  //     scales the whole viewBox up (see content-outside-container below);
  //   - rows/steps laid out with 60-90px pitch that reads fine at 40-55px;
  //   - two figures merged into one that should be split.
  // The relative arm catches the same failure on pages whose own baseline is
  // smaller than the corpus: one figure towering over its neighbours.
  const figHeights = [];
  document.querySelectorAll('figure svg').forEach((svg) => {
    if (svg.getAttribute('aria-hidden') === 'true') return;
    const r = svg.getBoundingClientRect();
    if (r.width === 0 || svg.querySelectorAll('text').length < 3) return;
    figHeights.push({ h: r.height, svg });
  });
  if (figHeights.length) {
    const sorted = figHeights.map((f) => f.h).sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    figHeights.forEach(({ h, svg }) => {
      const overCorpus = h > 640;
      const overPage = figHeights.length >= 4 && median > 0 && h > median * 2.5;
      if (!overCorpus && !overPage) return;
      if (svg.closest('[data-allow-tall]')) return;
      issues.push({
        kind: 'diagram-oversized',
        severity: 'warn',
        renderedHeight: Math.round(h),
        pageMedian: Math.round(median),
        ratio: median > 0 ? Math.round((h / median) * 10) / 10 : null,
        reason: overCorpus ? (overPage ? 'corpus+page' : 'corpus') : 'page',
        label: svg.getAttribute('aria-label') || 'unlabeled',
      });
    });
  }

  // ---------- 2c3c) Content block sitting outside every container (known-bugs §1.52) ----------
  // A heading/paragraph/figure that is a direct child of <body> has no
  // container to constrain it: it renders at viewport width instead of the
  // 960/1200 column, so prose loses its measure and any svg inside scales up
  // with it. Easy to introduce by inserting before a section marker comment
  // without checking the preceding </section>; nothing else in this file
  // looks at ancestry, so it used to pass every gate while visibly breaking
  // the page rhythm.
  ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'FIGURE', 'TABLE', 'UL', 'OL', 'PRE', 'BLOCKQUOTE']
    .forEach((tag) => {
      [...document.body.children]
        .filter((el) => el.tagName === tag)
        .forEach((el) => {
          issues.push({
            kind: 'content-outside-container',
            severity: 'warn',
            tag,
            renderedWidth: Math.round(el.getBoundingClientRect().width),
            text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48),
          });
        });
    });

  // ---------- 2c4) Monochrome engineering diagram — skill whitelist (known-bugs §1.30) ----------
  // Reverse gate to saturated-band: a diagram with ZERO saturated hues (white
  // cards + gray strokes + gray text) reads as an unfinished wireframe.
  // The machine gate only catches the unambiguous failure (0 hues) because
  // legitimate single-hue diagrams exist (git graphs, timelines). Tints
  // (l ≥ 0.85) don't count as hues — color presence must come from solid
  // dots/badges/bars/lines.
  // Whitelist rationale per skill:
  //   anthropic — wants ≥2 semantic hues per engineering diagram (craft §1).
  //   ember     — warm browns (#312520/#6b5a4f/#8a7564) sit below the s>0.25
  //               bar; the gold focus #c49464 is what registers as a hue.
  //               A 0-hue ember diagram means the gold focus is missing or
  //               cold neutral gray crept in — both are dos-and-donts fails.
  //   sage      — green #97B077 is the identity; indigo ink #393C54 is too
  //               desaturated to count. 0 hue = a gray wireframe, not sage.
  //   apple     — EXEMPT by design: achromatic grayscale + single blue focus
  //               is the identity, so an all-gray diagram can be legitimate.
  //   glass     — dark-glass diagram language is white-alpha node fills +
  //               white-alpha strokes (all s=0); the cyan glow nodes ARE the
  //               semantic layer. 0 hue = the cyan focus is missing.
  if (cs && ['anthropic', 'ember', 'sage', 'glass'].includes(cs.skill)) {
    document.querySelectorAll('figure svg').forEach((svg) => {
      const rect = svg.getBoundingClientRect();
      if (rect.width < 300) return;
      if (svg.getAttribute('aria-hidden') === 'true') return;
      const nodeRects = [...svg.querySelectorAll('rect')].filter(
        (el) => !el.closest('defs, pattern, marker, clipPath, mask')
      );
      const textCount = svg.querySelectorAll('text').length;
      if (nodeRects.length < 4 || textCount < 6) return;   // not an engineering diagram
      const hues = new Set();
      svg.querySelectorAll('rect, circle, ellipse, path, polygon, polyline, line, text').forEach((el) => {
        if (el.closest('defs, pattern, marker, clipPath, mask')) return;
        const st = getComputedStyle(el);
        for (const v of [st.fill, st.stroke]) {
          const c = parseRgb(v || '');
          if (!c) continue;
          const { h, s, l } = toHsl(c);
          if (s > 0.25 && l > 0.15 && l < 0.85) hues.add(Math.round(h / 30));
        }
      });
      if (hues.size === 0) {
        issues.push({
          kind: 'diagram-monochrome',
          severity: 'warn',
          nodeCount: nodeRects.length,
          textCount,
          label: svg.getAttribute('aria-label') || 'unlabeled',
        });
      }
    });
  }

  // ---------- 2c5) Text desert — long prose stretch with no visual element (known-bugs §1.31) ----------
  // Diagram-density contract (diagram-craft §12): ≥1 visual per 1.5 screens
  // (~1300px). The machine gate fires at 2600px (two screens) — only the worst
  // offenders. Card grids count as visual relief (pricing tiers, stat strips).
  // Exempt: md-mirror document pages (.md-banner), short pages (<1800px),
  // <body data-allow-text-desert>.
  {
    const docH = document.body.scrollHeight;
    const exempt =
      docH < 1800 ||
      document.body.hasAttribute('data-allow-text-desert') ||
      !!document.querySelector('.md-banner');
    if (!exempt) {
      const visuals = [];
      document.querySelectorAll('svg, figure, img, table, blockquote, pre, [class*="stat"]').forEach((el) => {
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.height < 60 || r.width < 80) return;
        visuals.push(r);
      });
      document.querySelectorAll('*').forEach((el) => {
        const st = getComputedStyle(el);
        if (!st.display.includes('grid')) return;
        if (el.children.length < 2) return;
        const r = el.getBoundingClientRect();
        if (r.height < 200 || r.width < 400) return;
        visuals.push(r);
      });
      visuals.sort((a, b) => a.top - b.top);
      let cursor = 0;            // page is unscrolled, so client-rect top == document y
      let worst = null;
      for (const r of visuals) {
        const gap = r.top - cursor;
        if (!worst || gap > worst.gap) worst = { gap, from: cursor, to: r.top };
        cursor = Math.max(cursor, r.bottom);
      }
      const tailGap = docH - cursor;
      if (!worst || tailGap > worst.gap) worst = { gap: tailGap, from: cursor, to: docH };
      if (worst && worst.gap > 2600) {
        issues.push({
          kind: 'text-desert',
          severity: 'warn',
          gap: Math.round(worst.gap),
          from: Math.round(worst.from),
          to: Math.round(worst.to),
          pageHeight: Math.round(docH),
        });
      }
    }
  }

  // ---------- 2c6) Narrow content column — whole page squeezed (known-bugs §1.44) ----------
  // User-reported failure class: huge side margins at desktop width with ALL
  // content crammed into one narrow column. A 720px prose column is a legit
  // archetype (layout-patterns §2), so the gate only fires when the WIDEST
  // content block on the whole page is still under 640px at a ≥1280 viewport —
  // i.e. even the tables/figures/containers never open up. Short pages and
  // md-mirror docs exempt.
  if (window.innerWidth >= 1280) {
    const docH = document.body.scrollHeight;
    const exempt =
      docH < 1200 ||
      document.body.hasAttribute('data-allow-narrow-column') ||
      !!document.querySelector('.md-banner');
    if (!exempt) {
      let maxW = 0;
      let blocks = 0;
      let widest = '';
      document.querySelectorAll(
        'p, ul, ol, table, figure, pre, blockquote, [class*="container"], main > div, article > div, section > div'
      ).forEach((el) => {
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width < 100 || r.height < 20) return;
        if (!(el.textContent || '').trim()) return;
        blocks++;
        if (r.width > maxW) {
          maxW = r.width;
          widest = `<${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/)[0] : ''}>`;
        }
      });
      if (blocks >= 5 && maxW > 0 && maxW < 640) {
        issues.push({
          kind: 'narrow-content-column',
          severity: 'warn',
          maxContentWidth: Math.round(maxW),
          viewport: window.innerWidth,
          widest,
          blocks,
        });
      }
    }
  }

  // ---------- 2c7) Prose wall — long unbroken paragraph runs (known-bugs §1.45) ----------
  // User-reported failure class: a mid-page slab of text with no paragraph
  // breaks, no list, no callout box — unpleasant to read even when the
  // text-desert gate (no VISUAL for 2600px) doesn't fire. Two triggers:
  //   (a) a single <p> rendering taller than 420px (~15 lines) — needs
  //       splitting into paragraphs;
  //   (b) a run of ≥4 consecutive <p> siblings totalling >900px with no
  //       structural break (heading/list/figure/table/blockquote/callout)
  //       between them — needs a list, an admonition/color-frame group,
  //       or a figure to break the wall.
  // <element data-allow-prose-wall> (self or ancestor) suppresses.
  {
    const allowWall = (el) => {
      for (let n = el; n; n = n.parentElement) if (n.hasAttribute && n.hasAttribute('data-allow-prose-wall')) return true;
      return false;
    };
    const visible = (el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.width > 50 && r.height > 10;
    };
    // (a) single oversized paragraph
    document.querySelectorAll('p').forEach((p) => {
      if (!visible(p) || allowWall(p)) return;
      if (p.closest('blockquote, figure, [class*="admonition"], [class*="banner"], [class*="card"]')) return;
      const r = p.getBoundingClientRect();
      if (r.height > 420) {
        issues.push({
          kind: 'prose-wall',
          severity: 'warn',
          mode: 'single-paragraph',
          heightPx: Math.round(r.height),
          text: (p.textContent || '').trim().slice(0, 60),
        });
      }
    });
    // (b) consecutive-paragraph run with no structural break
    const seen = new Set();
    document.querySelectorAll('p').forEach((start) => {
      if (seen.has(start) || !visible(start) || allowWall(start)) return;
      if (start.closest('blockquote, figure, [class*="admonition"], [class*="banner"], [class*="card"]')) return;
      const run = [start];
      let n = start.nextElementSibling;
      while (n && n.tagName === 'P' && visible(n)) { run.push(n); seen.add(n); n = n.nextElementSibling; }
      if (run.length < 4) return;
      const top = run[0].getBoundingClientRect().top;
      const bottom = run[run.length - 1].getBoundingClientRect().bottom;
      if (bottom - top > 900) {
        issues.push({
          kind: 'prose-wall',
          severity: 'warn',
          mode: 'paragraph-run',
          paragraphs: run.length,
          heightPx: Math.round(bottom - top),
          text: (start.textContent || '').trim().slice(0, 60),
        });
      }
    });
  }

  // ---------- 5) SVG text overlap audit ----------
  // Catches the class of bug where a rotated decorative label intersects
  // static labels, whose coords looked safe in non-rotated source.
  // Rule: require overlap ≥ 4px on BOTH axes — title+subtitle pairs with 1-2px
  // font-metric overlap don't count; crossing-decorations do.
  document.querySelectorAll('svg').forEach((svg) => {
    const texts = [...svg.querySelectorAll('text')].filter((t) => {
      const r = t.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    for (let i = 0; i < texts.length; i++) {
      const a = texts[i].getBoundingClientRect();
      for (let j = i + 1; j < texts.length; j++) {
        const b = texts[j].getBoundingClientRect();
        const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (xOverlap < 4 || yOverlap < 4) continue;
        // Skip if one text fully contains the other (tspans, etc.)
        const aInB = a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
        const bInA = b.left >= a.left && b.right <= a.right && b.top >= a.top && b.bottom <= a.bottom;
        if (aInB || bInA) continue;
        issues.push({
          kind: 'svg-text-overlap',
          severity: 'error',
          textA: (texts[i].textContent || '').trim().slice(0, 34),
          textB: (texts[j].textContent || '').trim().slice(0, 34),
          rectA: `${Math.round(a.left)},${Math.round(a.top)}+${Math.round(a.width)}×${Math.round(a.height)}`,
          rectB: `${Math.round(b.left)},${Math.round(b.top)}+${Math.round(b.width)}×${Math.round(b.height)}`,
          svg: svg.getAttribute('aria-label') || 'unlabeled',
        });
      }
    }
  });

  // ---------- 5b) General text-bbox overlap audit (known-bugs §1.25) ----------
  // §1.8 above only catches intra-SVG <text> with ≥4px on both axes. It misses
  // two real-world classes seen in a dog-food project (technical doc set,
  // 12 pages of mixed-content HTML with dense SVG diagrams):
  //   (a) SVG sibling labels stacked with 1-2px y-overlap (font-metric height
  //       eats the gap when designer hard-coded y= without measuring leading)
  //   (b) HTML <code>/<span> in 2-col grid widening past its column and
  //       crashing into the neighbor cell's content
  // This check covers both: scan every visible leaf text-bearing element,
  // measure pairwise bbox intersection, exclude ancestor/descendant pairs, and
  // require overlap ≥ 10% of the smaller bbox AND ≥ 16 px² absolute floor.
  // Escape hatch: <element data-allow-overlap> or any ancestor with it
  // suppresses the check (for tooltips, decorative shadow text, etc.).
  {
    const allowOverlap = (el) => {
      for (let n = el; n; n = n.parentElement) if (n.hasAttribute && n.hasAttribute('data-allow-overlap')) return true;
      return false;
    };
    const isAncestor = (a, b) => { for (let n = b.parentElement; n; n = n.parentElement) if (n === a) return true; return false; };
    // The content of a collapsed native <details> is NOT painted (only its
    // <summary> is), yet Chromium still reports getClientRects()/computed
    // visibility:visible for it — so a closed accordion answer is invisible
    // on screen but geometrically "present", and naively overlaps the next
    // question. Skip any node inside a closed <details> that isn't its summary.
    // (known-bugs §1.40)
    const inClosedDetails = (el) => {
      const d = el.closest && el.closest('details:not([open])');
      if (!d) return false;
      const summary = d.querySelector(':scope > summary');
      return !(summary && summary.contains(el));
    };
    // Measure what is PAINTED, not what is laid out. An ancestor with overflow
    // other than visible clips its content, but getClientRects() still reports
    // the full text box — so text scrolled out of a code pane, or held in a
    // 1×1px sr-only box (read aloud, never drawn), "overlapped" whatever sat
    // next to it. Both happened on 2026-09-23: a bilingual chart name in an
    // sr-only span (94% over the axis label, atelier dashboard) and code lines
    // running past a pan-able code box at 390px (relief struct). Each rect is
    // cut to the intersection of its clipping ancestors' boxes; what is left
    // is what the reader can see. Cached per ancestor: most leaves share them.
    const clipOf = new Map();
    const clipRect = (el) => {
      if (!el || el === document.body || el === document.documentElement) return null;
      if (clipOf.has(el)) return clipOf.get(el);
      const up = clipRect(el.parentElement);
      const cs = getComputedStyle(el);
      let c = up;
      if (cs.overflow !== 'visible' || cs.clip !== 'auto') {
        const r = el.getBoundingClientRect();
        const box = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        c = up ? { left: Math.max(up.left, box.left), top: Math.max(up.top, box.top),
                   right: Math.min(up.right, box.right), bottom: Math.min(up.bottom, box.bottom) } : box;
      }
      clipOf.set(el, c);
      return c;
    };
    const painted = (r, c) => {
      if (!c) return r;
      const left = Math.max(r.left, c.left), top = Math.max(r.top, c.top);
      const right = Math.min(r.right, c.right), bottom = Math.min(r.bottom, c.bottom);
      return { left, top, right, bottom, width: right - left, height: bottom - top };
    };
    const srOnly = (el) => {
      const c = clipRect(el.parentElement);
      return !!(c && (c.right - c.left <= 2 || c.bottom - c.top <= 2));
    };
    const leaves = [...document.querySelectorAll('*')].filter((el) => {
      if (el.children.length > 0) return false;
      const txt = (el.textContent || '').trim();
      if (!txt) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false;
      // …and an ANCESTOR at opacity 0 hides it just as well. The hardware-3d
      // scene labels fade their wrapper (.lb) to 0 when the caption panel covers
      // them; the spans inside keep opacity 1, and this filter only read the
      // leaf's own value, so invisible labels "overlapped" the caption text.
      // checkVisibility() walks the ancestors (the interaction gate uses it too).
      if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      if (inClosedDetails(el)) return false;
      if (srOnly(el)) return false;
      if (allowOverlap(el)) return false;
      return true;
    });
    // Use getClientRects() per-line-fragment instead of union bbox: an inline
    // <code> that wraps across 2 lines produces a single bbox spanning both
    // lines, mathematically intersecting any element on the start line even
    // when there's no actual visual collision. Per-fragment comparison fixes it.
    const rectsOf = (el) => {
      const c = clipRect(el.parentElement);
      return [...el.getClientRects()].map((r) => painted(r, c)).filter((r) => r.width > 0 && r.height > 0);
    };
    // What floats. A bar pinned to the bottom of the screen (sticky or fixed,
    // bottom set, top auto) covers whatever scrolls under it — that is what it
    // is for, and which content it covers depends only on where the reader has
    // scrolled. Measured at scroll 0 it "overlapped" the product copy under the
    // buy bar at 390px (apple product-configurator). Such a pair is skipped only
    // when the OTHER side is in normal flow: two overlays on top of each other
    // (a floating toggle over a panel's Next button) are still a real collision.
    const overlayOf = new Map();
    const overlay = (el) => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (overlayOf.has(n)) { const v = overlayOf.get(n); if (v) return v; continue; }
        const cs = getComputedStyle(n);
        const floating = cs.position === 'fixed' || cs.position === 'sticky';
        const v = floating ? (cs.bottom !== 'auto' && cs.top === 'auto' ? 'bottom' : 'other') : null;
        overlayOf.set(n, v);
        if (v) return v;
      }
      return null;
    };
    const fragments = leaves.map((el) => ({ el, rects: rectsOf(el), ov: overlay(el) }));
    for (let i = 0; i < fragments.length; i++) {
      const A = fragments[i];
      for (let j = i + 1; j < fragments.length; j++) {
        const B = fragments[j];
        if (isAncestor(A.el, B.el) || isAncestor(B.el, A.el)) continue;
        if ((A.ov === 'bottom' && !B.ov) || (B.ov === 'bottom' && !A.ov)) continue;
        // find any pair (one rect from A × one from B) that overlaps enough
        let hit = null;
        outer:
        for (const ra of A.rects) {
          for (const rb of B.rects) {
            const ox = Math.max(0, Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left));
            const oy = Math.max(0, Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top));
            const area = ox * oy;
            if (area < 16) continue;
            const smaller = Math.min(ra.width * ra.height, rb.width * rb.height);
            const pct = area / smaller;
            if (pct < 0.10) continue;
            // Exclude intentional vertical-stack designs where the y-overlap
            // is only font-metric tolerance, not actual glyph collision:
            // (1) x-aligned siblings of similar width (SAME/IDEA layered label):
            //     widthRatio ≥ 0.5 + oy ≤ 3 + xLeftClose
            // (2) SVG kicker+body pattern (small label above wider description,
            //     e.g. "证据 1" stacked over "build log 明文宣称..."):
            //     both A and B are SVG <text> + oy ≤ 2 + xLeftClose
            const xLeftClose = Math.abs(ra.left - rb.left) <= 5;
            const widthRatio = Math.min(ra.width, rb.width) / Math.max(ra.width, rb.width);
            if (oy <= 3 && xLeftClose && widthRatio >= 0.5) continue;
            const aIsSvgText = A.el.tagName === 'text' && !!A.el.closest('svg');
            const bIsSvgText = B.el.tagName === 'text' && !!B.el.closest('svg');
            if (aIsSvgText && bIsSvgText && oy <= 2 && xLeftClose) continue;
            hit = { ra, rb, ox, oy, pct }; break outer;
          }
        }
        if (!hit) continue;
        const aSvg = A.el.closest('svg'), bSvg = B.el.closest('svg');
        const inSameSvg = aSvg && aSvg === bSvg;
        const { ra, rb, ox, oy, pct } = hit;
        // Two-tier severity (user-reported: overlapped text kept shipping while
        // this stayed a warn). ≥40% of the smaller bbox AND ≥80px² is no longer
        // a near-miss — glyphs are visibly on top of each other → error.
        const severe = pct >= 0.40 && ox * oy >= 80;
        issues.push({
          kind: 'text-overlap',
          severity: severe ? 'error' : 'warn',
          location: inSameSvg ? `svg "${aSvg.getAttribute('aria-label') || 'unlabeled'}"` : 'html-flow',
          textA: (A.el.textContent || '').trim().slice(0, 40),
          textB: (B.el.textContent || '').trim().slice(0, 40),
          tagA: A.el.tagName.toLowerCase(),
          tagB: B.el.tagName.toLowerCase(),
          overlap: `${Math.round(ox)}×${Math.round(oy)}=${Math.round(pct * 100)}%`,
          rectA: `${Math.round(ra.left)},${Math.round(ra.top)}+${Math.round(ra.width)}×${Math.round(ra.height)}`,
          rectB: `${Math.round(rb.left)},${Math.round(rb.top)}+${Math.round(rb.width)}×${Math.round(rb.height)}`,
        });
      }
    }
  }

  // ---------- 5c) SVG shape over text (known-bugs §1.26) ----------
  // Catches the class where a decorative <circle>/<rect>/<path> drawn AFTER
  // a <text> in DOM order lands on top of the text and visually obscures it.
  // Real-world example: timeline-axis dots crossing through card text labels
  // (timeline diagram dog-food: a horizontal axis crosses the cards, and the
  // axis dots end up on top of card-internal text labels). Only flag when
  // shape comes after text in DOM order (text drawn first, shape later = shape
  // on top = z-axis cover) and shape's fill is not transparent.
  // Escape hatch: data-allow-overlap on either element or any ancestor.
  {
    const SHAPE_TAGS = new Set(['circle', 'rect', 'ellipse', 'polygon', 'path']);
    const allowsOverlap = (el) => {
      for (let n = el; n; n = n.parentElement) if (n.hasAttribute && n.hasAttribute('data-allow-overlap')) return true;
      return false;
    };
    document.querySelectorAll('svg').forEach((svg) => {
      const all = [...svg.querySelectorAll('*')];
      const texts = all.filter((e) => e.tagName === 'text');
      for (const t of texts) {
        if (allowsOverlap(t)) continue;
        const tIdx = all.indexOf(t);
        const tr = t.getBoundingClientRect();
        if (tr.width < 4 || tr.height < 4) continue;
        for (let i = tIdx + 1; i < all.length; i++) {
          const s = all[i];
          if (!SHAPE_TAGS.has(s.tagName)) continue;
          if (allowsOverlap(s)) continue;
          // Fill can come from the attribute, from an ancestor <g fill="none">,
          // or from CSS. A stroke-only routing path inherits fill:none and
          // cannot cover anything — but its *bounding box* spans the whole L,
          // so reading the attribute alone reports every connector that routes
          // past a label. 2026-08-28: 12 of 13 warnings on the anthropic
          // gallery were exactly that, zero of them real.
          const cs2 = getComputedStyle(s);
          const fill = (cs2.fill || s.getAttribute('fill') || '').trim();
          if (fill === 'none' || fill === 'transparent') continue;
          const fa = /^rgba\([^)]*?,\s*([\d.]+)\s*\)$/.exec(fill);
          if (fa && parseFloat(fa[1]) < 0.05) continue;
          const sr = s.getBoundingClientRect();
          const ox = Math.max(0, Math.min(tr.right, sr.right) - Math.max(tr.left, sr.left));
          const oy = Math.max(0, Math.min(tr.bottom, sr.bottom) - Math.max(tr.top, sr.top));
          const area = ox * oy;
          if (area < 16) continue;
          const pct = area / (tr.width * tr.height);
          if (pct < 0.10) continue;
          issues.push({
            kind: 'svg-shape-over-text',
            severity: 'warn',
            text: (t.textContent || '').trim().slice(0, 40),
            shape: s.tagName,
            fill,
            overlap: `${Math.round(ox)}×${Math.round(oy)}=${Math.round(pct * 100)}%`,
            svg: svg.getAttribute('aria-label') || 'unlabeled',
            textBbox: `${Math.round(tr.left)},${Math.round(tr.top)}+${Math.round(tr.width)}×${Math.round(tr.height)}`,
          });
        }
      }
    });
  }

  // ---------- 6) Multiple <h1> ----------
  // Each page must have exactly one <h1>. More than one = broken SEO +
  // screen-reader hierarchy + indicates semantic sloppiness.
  const h1s = [...document.querySelectorAll('h1')].filter((h) => {
    const s = getComputedStyle(h);
    return s.display !== 'none' && s.visibility !== 'hidden';
  });
  if (h1s.length > 1) {
    issues.push({
      kind: 'multiple-h1',
      severity: 'error',
      count: h1s.length,
      texts: h1s.map((h) => (h.innerText || '').trim().slice(0, 34)),
    });
  } else if (h1s.length === 0) {
    issues.push({
      kind: 'no-h1',
      severity: 'warn',
      note: 'page has no <h1> — every public page needs exactly one',
    });
  }

  // ---------- 7) Heading level skip (main content only) ----------
  // <h1> → <h3> without <h2> in between breaks reading order. Allow jumping
  // DOWN freely, only flag skipping UP. Skip headings inside footer/aside/nav
  // landmarks, where h5 column-header convention is widespread.
  const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(
    (h) => !h.closest('footer, aside, nav')
  );
  let lastLevel = 0;
  for (const h of headings) {
    const level = parseInt(h.tagName.substring(1), 10);
    if (lastLevel && level > lastLevel + 1) {
      issues.push({
        kind: 'heading-skip',
        severity: 'warn',
        from: `h${lastLevel}`,
        to: `h${level}`,
        text: (h.innerText || '').trim().slice(0, 50),
      });
    }
    lastLevel = level;
  }

  // ---------- 8) Images without alt ----------
  document.querySelectorAll('img').forEach((img) => {
    if (!img.hasAttribute('alt')) {
      issues.push({
        kind: 'img-no-alt',
        severity: 'error',
        src: (img.getAttribute('src') || '').slice(0, 60),
      });
    }
  });

  // ---------- 9) Links without accessible text ----------
  document.querySelectorAll('a').forEach((a) => {
    const style = getComputedStyle(a);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const text = (a.innerText || '').trim();
    const aria = a.getAttribute('aria-label');
    const title = a.getAttribute('title');
    if (!text && !aria && !title) {
      issues.push({
        kind: 'link-no-text',
        severity: 'error',
        href: (a.getAttribute('href') || '').slice(0, 50),
      });
    }
  });

  // ---------- 10b) Hollow cards in equal-width grid ----------
  // Catches "ABC-style" layouts where 3+ equal cards get stretched wider than
  // their content wants to be. Heuristic: card aspect > 2.0 AND text < 120
  // chars in an equal-column grid (3+ cols) → card feels hollow. User this
  // was the "三种方式 abc 太宽" bug (2026-04-20).
  document.querySelectorAll('*').forEach((el) => {
    const style = getComputedStyle(el);
    if (!style.display.includes('grid')) return;
    const tmpl = style.gridTemplateColumns || '';
    // Crude: count column tracks by splitting on whitespace (px / fr / auto).
    const cols = tmpl.trim().split(/\s+/).filter(Boolean).length;
    if (cols < 3) return;
    const children = [...el.children];
    if (children.length < 3) return;
    const widths = children.map((c) => c.getBoundingClientRect().width);
    const maxW = Math.max(...widths);
    const minW = Math.min(...widths);
    if (maxW - minW > 10) return;  // columns not actually equal
    for (const c of children) {
      const rect = c.getBoundingClientRect();
      if (rect.width < 100 || rect.height < 40) continue;
      // Skip stat-strip pattern: if any descendant has a very large font
      // (≥36px), this is a number/metric display, not a content card —
      // the sparse text is intentional (big digit + small label).
      const hasBigNumber = [...c.querySelectorAll('*')].some((d) => {
        const fs = parseFloat(getComputedStyle(d).fontSize);
        return fs >= 36;
      });
      if (hasBigNumber) continue;
      // Skip elements that are not cards at all — bare <div> wrappers in a
      // stat-strip row inside a parent card. No border, no box-shadow,
      // no distinct background = not a card, just a text group.
      // Background check is relative to parent: if child and parent render
      // the same colour, there's no visual boundary.
      const cStyle = getComputedStyle(c);
      const borderSides = ['Top','Right','Bottom','Left'].filter(
        (s) => parseFloat(cStyle[`border${s}Width`]) > 0
      );
      // A cell whose ONLY borders run down the inline axis is a divider in a
      // segmented strip, not a card outline — think a KPI row where four
      // cells share one rounded container and are separated by hairlines.
      // Counting that as a card made every divided stat strip report three
      // "hollow cards", which is the false-positive shape that teaches people
      // to skip the report. A real card still has a full outline, a shadow,
      // or a distinct background, all of which are tested below.
      // (Sibling of the existing ≥36px stat-strip exemption above: that one
      // catches strips whose number is huge, this one catches strips whose
      // number is normal-sized because there are four of them in a row.)
      const dividerOnly =
        borderSides.length > 0 &&
        borderSides.every((s) => s === 'Left' || s === 'Right');
      const hasBorder = borderSides.length > 0 && !dividerOnly;
      const hasShadow = cStyle.boxShadow && cStyle.boxShadow !== 'none';
      const parentBg = getComputedStyle(el).backgroundColor;
      const hasDistinctBg =
        cStyle.backgroundColor &&
        cStyle.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
        cStyle.backgroundColor !== parentBg;
      if (!hasBorder && !hasShadow && !hasDistinctBg) continue;
      const aspect = rect.width / rect.height;
      const text = (c.innerText || '').trim();
      const chars = text.length;
      if (aspect > 1.8 && chars < 180) {
        issues.push({
          kind: 'hollow-card',
          severity: 'warn',
          aspect: +aspect.toFixed(2),
          chars,
          dims: `${Math.round(rect.width)}×${Math.round(rect.height)}`,
          preview: text.slice(0, 40),
        });
      }
    }
  });

  // ---------- 10c) Asymmetric first-col-wider 3-col grid ----------
  // A 3-col grid with col-1 meaningfully wider than its siblings reads as
  // "row pulled left" rather than "col-1 is the hero". Verdict source:
  // human-eye 2026-04-22 (gated-dual-clone three safety gates). known-bugs 1.21.
  // Heuristic: track rendered widths, not declared fr — resolves minmax/auto.
  document.querySelectorAll('*').forEach((el) => {
    const style = getComputedStyle(el);
    if (!style.display.includes('grid')) return;
    const tmpl = style.gridTemplateColumns || '';
    const tracks = tmpl.trim().split(/\s+/).filter(Boolean);
    if (tracks.length !== 3) return;          // scoped to 3-col for now
    // Skip form rows (label + control + unit). The "left-weighted hero" reading
    // doesn't apply to data-entry patterns where the left column is a short
    // label and the middle is a wide control.
    if (el.querySelector('input, select, textarea, [contenteditable], output')) return;
    const children = [...el.children].filter((c) => {
      const cs = getComputedStyle(c);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    });
    if (children.length < 3) return;
    const w = children.slice(0, 3).map((c) => c.getBoundingClientRect().width);
    if (w.some((x) => x < 40)) return;
    const restMin = Math.min(w[1], w[2]);
    const ratio = w[0] / restMin;
    if (ratio < 1.2) return;                   // near-symmetric, ignore
    // Skip if col-1 child spans the full row (grid-column: 1 / -1) — recommended pattern.
    const leadSpan = getComputedStyle(children[0]).gridColumnEnd;
    if (leadSpan === '-1' || (children[0].style.gridColumn || '').includes('1 / -1')) return;
    // Skip if leading card has a distinguishing visual anchor (dark bg or
    // thick chromatic left-border) — reads as "different material" not "just wider".
    const leadStyle = getComputedStyle(children[0]);
    const bgRgb = /rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(leadStyle.backgroundColor);
    const bgLum = bgRgb ? (0.299*+bgRgb[1] + 0.587*+bgRgb[2] + 0.114*+bgRgb[3]) / 255 : 1;
    const blw = parseFloat(leadStyle.borderLeftWidth || '0');
    if (bgLum < 0.25 || blw >= 3) return;
    issues.push({
      kind: 'asymmetric-first-col-hero',
      severity: 'warn',
      ratio: +ratio.toFixed(2),
      widths: w.map(Math.round),
      tmpl,
      hint: 'first col is ' + ratio.toFixed(2) + 'x the narrower peers; reads as "row pulled left" not "col-1 is hero". Prefer 1-hero-full-row + 2-col-alt, or center the wide column (1fr 1.2fr 1fr).',
    });
  });

  // ---------- 10) SVG text on same-colour shape ----------
  // Simple heuristic: for every <text> inside an SVG, find the first ancestor
  // shape (rect/circle/polygon/path) whose bbox contains the text's centre,
  // compare fills — if they differ by < 40 in RGB distance, contrast is too low.
  const colourDist = (r1, g1, b1, r2, g2, b2) =>
    Math.sqrt((r1-r2)**2 + (g1-g2)**2 + (b1-b2)**2);
  const hexOrRgb = (s) => {
    if (!s) return null;
    if (s.startsWith('#')) {
      const h = s.length === 4 ? s.slice(1).split('').map((c) => parseInt(c+c, 16)) : [s.slice(1,3), s.slice(3,5), s.slice(5,7)].map((c) => parseInt(c, 16));
      return h.length === 3 ? h : null;
    }
    const m = s.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    return m ? [+m[1], +m[2], +m[3]] : null;
  };
  document.querySelectorAll('svg text').forEach((t) => {
    const rect = t.getBoundingClientRect();
    if (rect.width === 0) return;
    const cx = rect.left + rect.width/2;
    const cy = rect.top + rect.height/2;
    const textFill = hexOrRgb(t.getAttribute('fill') || getComputedStyle(t).fill);
    if (!textFill) return;
    const svg = t.closest('svg');
    if (!svg) return;
    // Find the deepest OPAQUE shape whose bbox contains the text centre.
    // Skip semi-transparent overlay rects (fill-opacity / opacity < 0.5) —
    // they're painterly overlays, the "true" background is beneath them.
    const shapes = [...svg.querySelectorAll('rect, circle, polygon, path, ellipse')];
    let best = null;
    for (const s of shapes) {
      const fillAttr = s.getAttribute('fill') || '';
      if (fillAttr.startsWith('url(') || fillAttr === 'none') continue;
      const st = getComputedStyle(s);
      const fillOp = parseFloat(st.fillOpacity || '1');
      const op = parseFloat(st.opacity || '1');
      if (fillOp < 0.5 || op < 0.5) continue;
      const sr = s.getBoundingClientRect();
      if (sr.width === 0 || sr.height === 0) continue;
      if (cx < sr.left || cx > sr.right || cy < sr.top || cy > sr.bottom) continue;
      if (!best || (sr.width * sr.height < best.rect.width * best.rect.height)) {
        best = { shape: s, rect: sr };
      }
    }
    if (!best) return;
    const shapeFill = hexOrRgb(best.shape.getAttribute('fill') || getComputedStyle(best.shape).fill);
    if (!shapeFill) return;
    const d = colourDist(...textFill, ...shapeFill);
    if (d < 40) {
      issues.push({
        kind: 'svg-text-on-same-colour',
        severity: 'warn',
        distance: Math.round(d),
        text: (t.textContent || '').trim().slice(0, 30),
        textFill: `rgb(${textFill.join(',')})`,
        shapeFill: `rgb(${shapeFill.join(',')})`,
        svg: svg.getAttribute('aria-label') || 'unlabeled',
      });
    }
  });

  // ---------- 11) Italic discipline (§J) ----------
  // Blanket italic on display headings reads as "wedding invitation," not
  // editorial. Count visible display headings; exclude ones living inside a
  // pull-quote (where italic is earned). If >40% are italic → warn.
  const DISPLAY_SELECTORS = [
    'h1', 'h2', 'h3',
    '.feat-title', '.tier-card__name', '.section-title',
    '.hero-headline', '.ref-card__name', '.canon-card__title',
    '.use-tile h3', '.faq-q', '.tier-card__price-num',
  ].join(', ');
  const displayHeadings = [...document.querySelectorAll(DISPLAY_SELECTORS)].filter((h) => {
    if (h.closest('blockquote, .ember-quote, .pull-quote-dark, .quote-dark, .sage-section--dark')) return false;
    const s = getComputedStyle(h);
    return s.display !== 'none' && s.visibility !== 'hidden';
  });
  if (displayHeadings.length >= 5) {
    const italics = displayHeadings.filter((h) => getComputedStyle(h).fontStyle === 'italic');
    const ratio = italics.length / displayHeadings.length;
    if (ratio > 0.4) {
      issues.push({
        kind: 'italic-overuse',
        severity: 'warn',
        italicCount: italics.length,
        totalCount: displayHeadings.length,
        pct: Math.round(ratio * 100),
        sample: italics.slice(0, 3).map((h) => (h.textContent || '').trim().slice(0, 30)),
      });
    }
  }

  // ---------- 12) Cross-skill smell ----------
  // If a sage page uses ember-gold or anthropic-orange, or apple uses Fraunces,
  // the page is visually impersonating another skill. Warn once per offending
  // signature so users know a cross-skill pattern slipped in.
  if (cs) {
    const smellMap = new Map();
    const allEls = document.querySelectorAll('body, body *');
    for (const el of allEls) {
      const st = getComputedStyle(el);
      // Font check — look at the primary family
      const ff = (st.fontFamily || '').toLowerCase();
      for (const f of cs.forbiddenFonts) {
        if (ff.includes(f.toLowerCase()) && !smellMap.has(`font:${f}`)) {
          // Ignore fallbacks — flag only when the forbidden font is the
          // FIRST entry in the stack (the one actually used if installed).
          const firstFamily = (st.fontFamily || '').split(',')[0].replace(/["']/g, '').trim().toLowerCase();
          if (firstFamily === f.toLowerCase()) {
            smellMap.set(`font:${f}`, {
              kind: 'cross-skill-smell',
              severity: 'warn',
              type: 'font',
              foreign: f,
              skill: cs.skill,
              sample: ((el.tagName || '').toLowerCase()) + (el.className ? '.' + (typeof el.className === 'string' ? el.className : el.className.baseVal || '').split(' ').slice(0, 2).join('.') : ''),
              text: (el.textContent || '').trim().slice(0, 30),
            });
          }
        }
      }
      // Color check — bg / color / fill — skip if rect is 0
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (rect && (rect.width === 0 || rect.height === 0)) continue;
      const vals = [st.color, st.backgroundColor, st.fill, st.borderColor, st.borderTopColor].filter(Boolean);
      for (const c of vals) {
        const m = c.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
        if (!m) continue;
        const [r, g, b] = [+m[1], +m[2], +m[3]];
        for (const fc of cs.forbiddenColors) {
          const [fr, fg, fb] = fc.rgb;
          const d = Math.sqrt((r-fr)*(r-fr) + (g-fg)*(g-fg) + (b-fb)*(b-fb));
          if (d < 22) {
            const key = `color:${fr},${fg},${fb}`;
            if (!smellMap.has(key)) {
              smellMap.set(key, {
                kind: 'cross-skill-smell',
                severity: 'warn',
                type: 'color',
                foreign: `rgb(${fr},${fg},${fb})`,
                foreignNote: fc.note,
                skill: cs.skill,
                sample: ((el.tagName || '').toLowerCase()) + (el.className ? '.' + (typeof el.className === 'string' ? el.className : el.className.baseVal || '').split(' ').slice(0, 2).join('.') : ''),
                text: (el.textContent || '').trim().slice(0, 30),
              });
            }
          }
        }
      }
    }
    for (const v of smellMap.values()) issues.push(v);
  }

  // ---------- 14) Keyboard accessibility ----------
  // (a) no-focus-style: the page has focusable elements, every one of them
  //     rests at outline:none, AND no stylesheet defines a :focus or
  //     :focus-visible rule anywhere — a keyboard user tabbing through gets
  //     no visible focus indicator. Conservative by design: if ANY stylesheet
  //     is unreadable (cross-origin cssRules throws), skip rather than guess.
  //     No real Tab traversal — headless focus simulation is unreliable.
  // (b) positive-tabindex: tabindex > 0 overrides natural DOM tab order and
  //     almost always breaks it for everything after the jump.
  {
    const focusables = [...document.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]'
    )].filter((el) => {
      const st = getComputedStyle(el);
      return st.display !== 'none' && st.visibility !== 'hidden';
    });
    const positive = focusables.filter(
      (el) => parseInt(el.getAttribute('tabindex') || '', 10) > 0
    );
    if (positive.length > 0) {
      issues.push({
        kind: 'positive-tabindex',
        severity: 'warn',
        count: positive.length,
        sample: positive.slice(0, 3).map(
          (el) => `<${el.tagName.toLowerCase()} tabindex="${el.getAttribute('tabindex')}">`
        ),
      });
    }
    if (focusables.length >= 1 && document.styleSheets.length > 0) {
      // Node already scanned same-dir linked CSS (file:// sheets are opaque
      // origins in-page); remote sheets it couldn't scan keep the gate quiet.
      let focusRuleFound = arg.focusInExternalCss;
      const unreadableRemote = arg.remoteCssPresent;
      for (const sheet of document.styleSheets) {
        if (focusRuleFound) break;
        let rules = null;
        try { rules = sheet.cssRules; } catch { continue; } // linked file:// sheet — covered by the Node-side scan
        if (!rules) continue;
        for (const r of rules) {
          // cssText of grouping rules (@media etc.) includes child rule text.
          if ((r.cssText || '').includes(':focus')) { focusRuleFound = true; break; }
        }
      }
      const allOutlineNone = focusables.every((el) => {
        const st = getComputedStyle(el);
        return st.outlineStyle === 'none' || parseFloat(st.outlineWidth) === 0;
      });
      if (!focusRuleFound && !unreadableRemote && allOutlineNone) {
        issues.push({
          kind: 'no-focus-style',
          severity: 'warn',
          focusableCount: focusables.length,
        });
      }
    }
  }

  // ---------- 15b) Horizontal page overflow ----------
  // Any viewport: the root must not scroll sideways. Content wider than the
  // screen on a phone is the #1 "layout broken on mobile" symptom. Designed
  // pan areas (.glass-scroll / [data-scroll-x] / .glass-table-wrap) own their
  // overflow locally and never propagate to the root, so they pass.
  {
    const docW = document.documentElement.scrollWidth;
    if (docW > window.innerWidth + 2) {
      // 光说「整页宽 726px」不够：一页上常常是好几种东西各自撑出去，作者只修了
      // 报出来的那个数，下次还横滚。所以把撑出去的那一层列出来 —— 右缘越过视口、
      // 而父元素没越过的元素（父元素也越过的话，该算的是父元素）。已经在自己的
      // 横向滚动容器里的不算，它不会把整页撑宽。按「父 > 自己」去重，最宽的在前。
      const W = window.innerWidth;
      const tag = (el) => {
        const c = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
        return el.tagName.toLowerCase() + c.map((x) => '.' + x).join('');
      };
      const panned = (el) => {
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          if (getComputedStyle(p).overflowX !== 'visible') return true;
        }
        return false;
      };
      const seen = new Map();
      const note = (el, right) => {
        const k = `${tag(el.parentElement)} > ${tag(el)}`;
        const o = seen.get(k) || { sel: k, right: 0, n: 0 };
        o.right = Math.max(o.right, Math.round(right)); o.n += 1;
        seen.set(k, o);
      };
      // Two ways to push a page wide, and the list needs both:
      //   · a box that is wider than the screen (a fixed-width grid track) —
      //     the outermost such box is the one to fix;
      //   · a box that fits, holding content that does not (64px "237,950★"
      //     in half a phone, a nowrap path). Its own rect is inside the screen,
      //     so the first rule never sees it. The first version of this list
      //     had only the first rule, and on that page it named an innocent span
      //     at 443px while the page was 516px wide. Report the deepest element
      //     whose own content spills — its ancestors spill only because of it.
      const spill = [];
      const wide = [];   // every box past the edge; an element holding one spills because of it
      for (const el of document.body.querySelectorAll('*')) {
        const b = el.getBoundingClientRect();
        if (!b.width || panned(el)) continue;
        if (b.right > W + 1) {
          wide.push(el);
          const par = el.parentElement;
          if (par === document.body || par.getBoundingClientRect().right <= W + 1) note(el, b.right);
          continue;
        }
        const cs = getComputedStyle(el);
        if (cs.overflowX !== 'visible' || el.scrollWidth <= el.clientWidth + 1) continue;
        const right = b.left + el.scrollWidth;
        if (right > W + 1) spill.push({ el, right });
      }
      for (const s of spill) {
        if (wide.some((w) => s.el.contains(w))) continue;
        if (spill.some((o) => o !== s && s.el.contains(o.el))) continue;
        note(s.el, s.right);
      }
      issues.push({
        kind: 'page-overflow-x',
        severity: 'error',
        docWidth: docW,
        viewport: W,
        culprits: [...seen.values()].sort((a, b) => b.right - a.right).slice(0, 5),
      });
    }
  }

  // ---------- 15b2) Content a pan container can never scroll to ----------
  // A horizontal scroller only scrolls one way: from its left edge to the
  // right. Content laid out LEFT of that edge — a centred flex row wider than
  // its box overflows on both sides — is cut off for good; no swipe reaches
  // it. 2026-09-23, relief at 390px: once the figure boards became pan
  // containers, the pipeline figure lost its first 308px that way, and the
  // tree lost its leftmost node. Nothing reported it; a screenshot did.
  // Painted rects only: a decorative circle bleeding past its own <svg> is
  // clipped by that svg and is not content anyone can miss (lesson: measure
  // what is drawn — the overlap check fell into the same hole).
  {
    const clips = (n) => {
      const cs = getComputedStyle(n);
      return cs.overflow !== 'visible' || cs.clip !== 'auto' || n.tagName.toLowerCase() === 'svg';
    };
    for (const sc of document.querySelectorAll('*')) {
      const cs = getComputedStyle(sc);
      if (cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') continue;
      if (sc.scrollLeft > 0 || sc.scrollWidth <= sc.clientWidth + 1) continue;
      const box = sc.getBoundingClientRect();
      if (!box.width) continue;
      let worst = null;
      for (const el of sc.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.left >= box.left - 2) continue;
        if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
        let left = r.left, right = r.right;
        for (let n = el.parentElement; n && n !== sc; n = n.parentElement) {
          if (!clips(n)) continue;
          const c = n.getBoundingClientRect();
          left = Math.max(left, c.left); right = Math.min(right, c.right);
        }
        if (right - left < 1) continue;
        const cut = Math.round(box.left - left);
        if (cut > 2 && (!worst || cut > worst.cut)) {
          const c = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean)[0];
          worst = { cut, tag: el.tagName.toLowerCase() + (c ? '.' + c : ''), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) };
        }
      }
      if (worst) {
        const c = (sc.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean)[0];
        issues.push({
          kind: 'pan-unreachable',
          severity: 'error',
          container: sc.id ? '#' + sc.id : sc.tagName.toLowerCase() + (c ? '.' + c : ''),
          ...worst,
          viewport: window.innerWidth,
        });
      }
    }
  }

  // ---------- 15c) Language leaks on bilingual pages ----------
  // 双语页（.lang-en 和 .lang-zh 都有）上，读者选了一种语言，却看到另一种语言的字。
  // 两类：
  //   lang-both-showing  另一边的 .lang-* 元素还显示着 —— 页面缺隐藏规则。
  //   lang-leak          没包进任何 .lang-* 的字，在这个视图里是另一种语言。
  //                      「没包」本身不算错：数字、代码、人名、品牌两边都该一样。
  //                      错的是「它是语言，而且是另一种」。
  //
  // 两个方向判法不一样，因为能判准的东西不一样（2026-09-23 在全仓 125 个双语页上量过）：
  //   英文视图里的汉字：见到就是。汉字不会是标识符，也不会是人名的英文写法。
  //     量到的每一处都是漏翻，或者是故意展示中文（字体样张、画出来的中文文档）——
  //     后者该在元素上写 lang="zh-CN"，那是 HTML 本来就有的声明，读屏也靠它换发音。
  //   中文视图里的英文：按词形猜不可靠。露在外面的拉丁字母 1934 处（SVG 另有 8598 处），
  //     绝大多数是函数名、路径、日志原文、人名、品牌。试过的三种猜法：
  //       ·「整段等于页面上某个 .lang-en 的原文」—— 120 处，里面有 i2c_transfer()、
  //         RESET、Skypad，准的不到三成；限定成「只由字母和空格组成、且不是任何
  //         .lang-zh 的原文」之后才可用（见 translated-elsewhere）
  //       ·「含两个以上英语虚词、四个以上单词」—— 抓到的是真句子（按钮、说明）
  //       ·「两个以上小写单词」—— 91 处，几乎全是标识符和日志，没采用
  //     所以中文方向只收三种判得准的：月份 / 星期名、页面别处已经翻译过的词、英文句子。
  //     「Staff Platform Engineer」这种职位名三种都抓不到 —— 它和人名、品牌在字面上
  //     分不开。这是这道检查的边界，要靠人看。
  //   中文方向不查 SVG 里的字：图集里的模板图是整张英文的可复用文件，那是现状，
  //     不是漏翻；查它会一次报出几千处，把真问题淹掉。
  //
  // 有意保留另一种语言的字，用 HTML 自己的写法声明：lang="en" / lang="zh-CN"，
  // 或者 translate="no"（名字、代码、品牌）。不另造一套放行标记。
  {
    const q = (s) => [...document.querySelectorAll(s)];
    const enEls = q('.lang-en, .lang-en-text');
    const zhEls = q('.lang-zh, .lang-zh-text');
    const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'
      && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
    let side = arg.lang || null;
    if (enEls.length && zhEls.length && !side) {
      const a = document.documentElement.getAttribute('data-lang');
      if (a === 'en' || a === 'zh') side = a;
      else {
        const e = enEls.filter(shown).length, z = zhEls.filter(shown).length;
        side = e && !z ? 'en' : z && !e ? 'zh' : null;
      }
    }
    if (enEls.length && zhEls.length && side) {
      const other = side === 'zh' ? 'en' : 'zh';
      const clip = (t) => t.replace(/\s+/g, ' ').trim().slice(0, 60);
      const path = (el) => {
        const out = [];
        for (let n = el; n && n !== document.body && out.length < 3; n = n.parentElement) {
          const c = (n.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean)[0];
          out.unshift(n.tagName.toLowerCase() + (c ? '.' + c : ''));
        }
        return out.join(' > ');
      };
      const leaked = (side === 'zh' ? enEls : zhEls).filter((e) => shown(e) && e.textContent.trim());
      if (leaked.length) {
        issues.push({
          kind: 'lang-both-showing',
          severity: 'error',
          side, other,
          count: leaked.length,
          samples: leaked.slice(0, 4).map((e) => ({ text: clip(e.textContent), where: path(e) })),
        });
      }

      const mine = side === 'zh' ? '.lang-zh, .lang-zh-text' : '.lang-en, .lang-en-text';
      const theirs = side === 'zh' ? '.lang-en, .lang-en-text' : '.lang-zh, .lang-zh-text';
      const toggle = '.lang-toggle, [data-lang-toggle], [data-set-lang], button[data-lang]';
      // 离得最近的、html 以外的 lang 属性。html 上那个是整页的，切换时会被改掉，不算声明。
      const declared = (el) => {
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
          const l = n.getAttribute && n.getAttribute('lang');
          if (l) return l.toLowerCase();
        }
        return null;
      };
      const norm = (t) => t.replace(/\s+/g, ' ').trim().toLowerCase();
      const enTexts = new Set(enEls.map((e) => norm(e.textContent)).filter(Boolean));
      const zhTexts = new Set(zhEls.map((e) => norm(e.textContent)).filter(Boolean));
      const HAN = /[㐀-䶿一-鿿豈-﫿]/;
      const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
      const DAY = '(?:mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)';
      const CAL = new RegExp(`^(?:${MONTH}\\.?(?:\\s+\\d{1,2}(?:,?\\s+\\d{4})?|\\s+\\d{4})?|${DAY}\\.?)$`, 'i');
      // 只收没有歧义的虚词。不收 a（变量名 A/B/a 太多）、不收 I。
      const STOP = new Set(('the an of to and is are was were be been has have had not with from for that this ' +
        'these those it its at by on in or can will would should just yet than into only also when which who').split(' '));
      const WORD = /(?<![\w./\\-])[A-Za-z]+(?:['’-][A-Za-z]+)*(?![\w(./\\-])/g;

      const hits = new Map();   // why → [{text, where}]
      const add = (why, t, el) => {
        const arr = hits.get(why) || [];
        arr.push({ text: clip(t), where: path(el) });
        hits.set(why, arr);
      };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n.nodeValue;
        if (!t || !t.trim()) continue;
        const el = n.parentElement;
        if (!el || el.closest('script, style, noscript, template, textarea, title')) continue;
        if (el.closest(mine) || el.closest(theirs) || el.closest(toggle)) continue;
        if (!shown(el) || parseFloat(getComputedStyle(el).opacity) === 0) continue;
        const dl = declared(el);
        if (side === 'en') {
          if (!HAN.test(t)) continue;
          if (dl && /^(zh|ja|ko)/.test(dl)) continue;
          add('cjk-in-english-view', t, el);
          continue;
        }
        // side === 'zh'
        if (!/[A-Za-z]{2}/.test(t)) continue;
        if (dl && dl.startsWith('en')) continue;
        if (el.closest('svg, code, pre, kbd, samp, var, [translate="no"]')) continue;
        const nt = norm(t);
        if (CAL.test(nt)) { add('month-or-weekday', t, el); continue; }
        if (/^[a-z][a-z '’-]*$/.test(nt) && enTexts.has(nt) && !zhTexts.has(nt) && /[a-z]/.test(t)) {
          add('translated-elsewhere', t, el); continue;
        }
        const words = nt.match(WORD) || [];
        const stops = new Set(words.filter((w) => STOP.has(w)));
        if (words.length >= 4 && stops.size >= 2 && !HAN.test(t)) add('english-sentence', t, el);
      }
      for (const [why, list] of hits) {
        issues.push({
          kind: 'lang-leak',
          severity: 'error',
          side, why,
          count: list.length,
          samples: list.slice(0, 5),
        });
      }
    }
  }

  // ---------- 16) Glass-only material + motion-determinism checks ----------
  // glass-design is the one skill with heavy JS motion and translucent
  // panels, so it carries four extra gates:
  //  (a) glass-reveal-stuck   — this context runs prefers-reduced-motion:
  //      reduce, so every [data-reveal] MUST already sit at its terminal
  //      (visible) state. opacity<0.99 here means the freeze contract is
  //      broken and screenshots/checks below the fold are lies.
  //  (b) glass-fake-glass     — a "glass" page whose panels have no real
  //      backdrop-filter (or an opaque background pretending to be glass).
  //  (c) glass-countup-mismatch — [data-count-to] markup text must equal the
  //      declared target; under freeze the markup IS the final render.
  //  (d) glass-cta-obstructed — aurora/decoration layers must never eat
  //      clicks; elementFromPoint at each visible CTA centre must resolve to
  //      the CTA itself (missing pointer-events:none is the usual culprit).
  if (cs && cs.skill === 'glass') {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (parseFloat(st.opacity) < 0.99) {
        issues.push({
          kind: 'glass-reveal-stuck',
          severity: 'error',
          text: (el.textContent || '').trim().slice(0, 40),
          opacity: st.opacity,
        });
      }
    });

    const panels = [...document.querySelectorAll('.glass-panel, .glass-card, .glass-overlay, .glass-nav')];
    if (panels.length === 0) {
      issues.push({ kind: 'glass-no-material', severity: 'warn' });
    } else {
      const realGlass = panels.some((el) => {
        const st = getComputedStyle(el);
        const bf = st.backdropFilter || st.webkitBackdropFilter || 'none';
        const bg = parseRgb(st.backgroundColor);
        return bf !== 'none' && (!bg || bg.a < 0.9);
      });
      if (!realGlass) {
        issues.push({ kind: 'glass-fake-glass', severity: 'error', panelCount: panels.length });
      }
    }

    document.querySelectorAll('[data-count-to]').forEach((el) => {
      const want = parseFloat(el.getAttribute('data-count-to'));
      const got = parseFloat((el.textContent || '').replace(/[^0-9.\-]/g, ''));
      if (isFinite(want) && (!isFinite(got) || Math.abs(got - want) > 0.001)) {
        issues.push({
          kind: 'glass-countup-mismatch',
          severity: 'warn',
          markup: (el.textContent || '').trim().slice(0, 24),
          target: el.getAttribute('data-count-to'),
        });
      }
    });

    // Cyan TEXT in the light theme — the contrast gate only reads HTML text,
    // so a literal fill="#22D3EE" on SVG <text> slips through and renders at
    // ~1.7:1 on light panels. The sanctioned path is .glass-svg-accent-ink
    // (var(--glass-accent-ink) flips to #0E7490 in light), so under
    // --theme=light any computed cyan text fill is by definition a literal.
    // Caught by the gallery canonical's critic pass 2026-06-11 (known-bugs §6).
    if (arg.theme === 'light') {
      document.querySelectorAll('svg text').forEach((t) => {
        const f = parseRgb(getComputedStyle(t).fill || '');
        if (!f) return;
        const d = Math.sqrt((f.r - 34) ** 2 + (f.g - 211) ** 2 + (f.b - 238) ** 2);
        if (d < 40) {
          issues.push({
            kind: 'glass-cyan-svg-text',
            severity: 'error',
            text: (t.textContent || '').trim().slice(0, 40),
            fill: `rgb(${f.r},${f.g},${f.b})`,
          });
        }
      });
    } else {
      // Dark run (the default): aurora hues as TEXT die here instead.
      // Literal indigo #4F46E5 is ~2.7:1 on dark panels; violet/pink as text
      // are banned outright (dos-and-donts). The sanctioned indigo text path
      // .glass-svg-ref-ink computes #818CF8 in dark — distance 88 from the
      // indigo anchor and 38 from violet, so the radius is 30, not 40.
      const AURORA_TEXT = [
        { rgb: [79, 70, 229], name: 'indigo #4F46E5 (use .glass-svg-ref-ink)' },
        { rgb: [167, 139, 250], name: 'violet #A78BFA (never text)' },
        { rgb: [244, 114, 182], name: 'pink #F472B6 (never text)' },
      ];
      document.querySelectorAll('svg text').forEach((t) => {
        const f = parseRgb(getComputedStyle(t).fill || '');
        if (!f) return;
        for (const a of AURORA_TEXT) {
          const d = Math.sqrt((f.r - a.rgb[0]) ** 2 + (f.g - a.rgb[1]) ** 2 + (f.b - a.rgb[2]) ** 2);
          if (d < 30) {
            issues.push({
              kind: 'glass-aurora-text',
              severity: 'error',
              text: (t.textContent || '').trim().slice(0, 40),
              fill: `rgb(${f.r},${f.g},${f.b})`,
              hue: a.name,
            });
            break;
          }
        }
      });
    }

    document.querySelectorAll('.glass-button').forEach((el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) return;
      const hit = document.elementFromPoint(cx, cy);
      if (hit && hit !== el && !el.contains(hit) && !hit.contains(el)) {
        issues.push({
          kind: 'glass-cta-obstructed',
          severity: 'error',
          text: (el.textContent || '').trim().slice(0, 30),
          coveredBy: hit.tagName.toLowerCase() + (hit.className && typeof hit.className === 'string' ? '.' + hit.className.split(' ').slice(0, 2).join('.') : ''),
        });
      }
    });
  }

  // ---------- 12c) layout-overflow + margin:auto centering (§1.32) ----------
  // The classic miss: a wide <table> bursting its max-width shell renders
  // 400px past the container edge and nothing flags it. Two checks:
  //  (a) content-bearing block elements whose bbox breaks out of their parent
  //  (b) elements TARGETED by a margin:auto rule that render off-center
  // Conservative scoping keeps this out of the false-positive factory:
  // static/relative only (absolute layers escape on purpose), parents that
  // scroll or clip horizontally are exempt, breakout must exceed 8px.
  const sigSelector = (el) =>
    el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].slice(0, 3).join('.') : '');
  const FULL_BLEED_MAX = 1680;     // ceiling for a licensed break-out
  const FULL_BLEED_GUTTER = 16;    // minimum breathing room from the viewport edge
  document.querySelectorAll('table, pre, img, video, iframe, canvas, figure, svg').forEach((el) => {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return; // shapes inside svg
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden') return;
    if (st.position === 'absolute' || st.position === 'fixed' || st.position === 'sticky') return;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 24) return;
    const parent = el.parentElement;
    if (!parent || parent === document.body) return;
    const ps = getComputedStyle(parent);
    if (/(auto|scroll|hidden)/.test(ps.overflowX) || /(auto|scroll|hidden)/.test(ps.overflow)) return;
    const pr = parent.getBoundingClientRect();
    if (pr.width < 1) return;
    const rightBreak = r.right - pr.right;
    const leftBreak = pr.left - r.left;
    const breakPx = Math.max(rightBreak, leftBreak);

    // A figure wider than the text column is standard editorial layout, not a
    // bug — engineering diagrams (bitfields, address maps, timing waveforms)
    // need horizontal room, and the container ladder tops out at 1200. Flagging
    // those pushed authors toward the two things the rule exists to prevent:
    // shrinking labels below legibility, or hiding the figure behind a
    // scrollbar. What actually breaks a page is content escaping the VIEWPORT,
    // which is what puts a horizontal scrollbar on <body>.
    //
    // Exempt only a deliberate, centred, contained break-out — all four:
    //   1. it is a figure/table/pre wrapper, not a run of body text
    //   2. it is centred out of the column on purpose (translateX(-50%) with
    //      left/right ~50%, or negative inline margins), not burst by content
    //   3. it stays inside the viewport — the real defect is a body scrollbar
    //   4. the document itself is not scrolling sideways
    const fullBleedExempt = (() => {
      if (breakPx <= 8) return false;
      if (!/^(figure|table|pre)$/.test(el.tagName.toLowerCase())) return false;
      // clientWidth, not innerWidth: 100vw counts the scrollbar gutter, so a
      // width:100vw block sits a scrollbar-width past the real viewport edge.
      const vw = document.documentElement.clientWidth;
      const slack = 2;
      // Judge the result, not the recipe. Authors reach break-out through at
      // least four idioms — translateX(-50%), symmetric negative margins,
      // margin-left:calc(50% - 50vw), grid full-bleed columns — and matching on
      // CSS properties missed whichever one was not on the list. What every
      // deliberate break-out has in common is that it lands centred on the
      // viewport; content that merely burst its container does not.
      const centred = Math.abs((r.left + r.right) / 2 - vw / 2) <= 4;
      if (!centred) return false;
      if (r.left < -slack || r.right > vw + slack) return false;
      if (document.documentElement.scrollWidth > vw + slack) return false;
      // Breaking out of the column is licensed; growing without limit is not.
      // Past a point a diagram stops being easier to read and becomes a banner
      // the eye has to travel across, and on a 2560 monitor an uncapped rule
      // would bless a 2560px-wide figure. Two bounds, both measured rather than
      // taste: the corpus's 52 figures top out at 1232px and none passes 1300,
      // and FULL_BLEED_MAX is the ceiling this repo's own full-bleed pages
      // already use. Edge-to-edge is refused too — editorial break-out keeps a
      // gutter, and a figure touching the viewport edge reads as a layout bug.
      if (r.width > FULL_BLEED_MAX) return false;
      if (r.left < FULL_BLEED_GUTTER - slack || r.right > vw - FULL_BLEED_GUTTER + slack) return false;
      return true;
    })();
    if (fullBleedExempt) return;

    // A break-out that fills the viewport exactly has no ceiling written into
    // it — `width:100vw` renders 1440 here and 2560 on a wide monitor, where
    // the figure stops being readable and becomes a banner. The audit only ever
    // visits 1440 and the narrower second pass, so the wide-screen failure is
    // not observable directly; what IS observable at any width is the tell that
    // no cap exists, which is the figure measuring the full viewport. Flag that
    // instead of the generic overflow advice, which would send the author to
    // add a scrollbar — the opposite of what they want.
    {
      const vw0 = document.documentElement.clientWidth;
      const centred0 = Math.abs((r.left + r.right) / 2 - vw0 / 2) <= 4;
      if (breakPx > 8 && centred0
          && /^(figure|table|pre)$/.test(el.tagName.toLowerCase())
          && r.width >= vw0 - 1 && document.documentElement.scrollWidth <= vw0 + 2) {
        issues.push({
          kind: 'figure-fullbleed-uncapped',
          severity: 'warn',
          selector: sigSelector(el),
          renderedWidth: Math.round(r.width),
          cap: FULL_BLEED_MAX,
          gutter: FULL_BLEED_GUTTER,
        });
        return;
      }
    }

    if (breakPx > 8) {
      issues.push({
        kind: 'layout-overflow',
        severity: 'warn',
        selector: sigSelector(el),
        breakPx: Math.round(breakPx),
        side: rightBreak >= leftBreak ? 'right' : 'left',
        childBox: `L${Math.round(r.left)} R${Math.round(r.right)} W${Math.round(r.width)}`,
        parentBox: `L${Math.round(pr.left)} R${Math.round(pr.right)} W${Math.round(pr.width)}`,
      });
    }
  });
  // ---------- 12c2) text glyph spilling its own box (§1.33) ----------
  // The box-rect blind spot behind 1.32a/1.25: a display:block text element
  // with overflow:visible whose glyphs are WIDER than the element keeps its
  // border box at the (clamped) layout width. getBoundingClientRect() returns
  // that clamped box, so neither the overflow check (boxes vs parent) nor the
  // overlap check (box vs sibling box) sees anything — yet the glyphs spill out
  // and collide with the neighbour. scrollWidth reports the true content width
  // even under overflow:visible, so scrollWidth − clientWidth catches it at any
  // single viewport. Classic trigger: a big non-wrapping number/token in a grid
  // cell sized by `minmax(0, max-content)` — the 0 min lets the track shrink
  // below the glyph width, so the number overruns its cell into the next stat.
  // Scope: explicit display:block big-text loci (.glass-stat-number /
  // [data-no-wrap-text]) ALWAYS checked, plus a generalized sweep (issue #20
  // FU1) of any large non-wrapping text under overflow:visible — the same spill
  // can hit a wide heading or a metric in any skill, not just glass stats. The
  // generalized path is gated to display-size text (≥32px) so small nowrap UI
  // labels don't trip it, and skips pre/code (covered by layout-overflow) and
  // editable fields. Opt out with data-allow-text-overflow (marquee/ticker).
  {
    const glyphSeen = new Set();
    const flagGlyphSpill = (el, optIn) => {
      if (glyphSeen.has(el)) return;
      glyphSeen.add(el);
      if (el.hasAttribute('data-allow-text-overflow')) return;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (/(auto|scroll|hidden|clip)/.test(st.overflowX) || /(auto|scroll|hidden|clip)/.test(st.overflow)) return;
      if (!optIn) {
        // generalized path — only display-size non-wrapping text
        if (!/^(nowrap|pre)$/.test(st.whiteSpace)) return;
        if (parseFloat(st.fontSize) < 32) return;
        const tag = el.tagName.toLowerCase();
        if (tag === 'pre' || tag === 'code' || tag === 'svg' || el.closest('svg')) return;
        if (el.isContentEditable) return;
        // must directly hold non-empty text (not merely wrap children)
        const hasOwnText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!hasOwnText) return;
      }
      const spill = el.scrollWidth - el.clientWidth;
      if (spill > 3) {
        issues.push({
          kind: 'text-glyph-overflow',
          severity: 'error',
          selector: sigSelector(el),
          text: (el.textContent || '').trim().slice(0, 24),
          spillPx: Math.round(spill),
          boxW: el.clientWidth,
          contentW: el.scrollWidth,
          via: optIn ? 'opt-in' : 'generalized',
        });
      }
    };
    document.querySelectorAll('.glass-stat-number, [data-no-wrap-text]').forEach((el) => flagGlyphSpill(el, true));
    document.querySelectorAll('body *').forEach((el) => flagGlyphSpill(el, false));
  }

  // ---------- 12c3) grid track minmax(0, max-content) holding big text (§1.33b / issue #20 FU3) ----------
  // The CAUSE behind the stat-spill, caught statically so it flags even at a
  // width where nothing overruns yet: a grid whose track is declared
  // `minmax(0, max-content)` can shrink BELOW its content (the 0 minimum), so a
  // big non-wrapping number/token in that cell overruns into the next. Computed
  // style resolves the track to px and hides the expression, so this reads the
  // STYLESHEETS (same approach as the margin:auto scan below).
  {
    const riskyGridSelectors = new Set();
    const gridWalk = (list) => {
      for (const rule of list) {
        if (rule.style && rule.selectorText) {
          const gtc = (rule.style.gridTemplateColumns || rule.style.gridTemplate || '');
          if (/minmax\(\s*0(?:px|fr|%)?\s*,\s*max-content\s*\)/i.test(gtc)) riskyGridSelectors.add(rule.selectorText);
        }
        if (rule.cssRules && rule.cssRules.length) gridWalk(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch (e) { continue; }
      if (rules) gridWalk(rules);
    }
    const gridSeen = new Set();
    for (const sel of riskyGridSelectors) {
      let els; try { els = document.querySelectorAll(sel); } catch (e) { continue; }
      els.forEach((grid) => {
        if (gridSeen.has(grid)) return; gridSeen.add(grid);
        const gst = getComputedStyle(grid);
        if (gst.display.indexOf('grid') === -1) return;
        if (gst.display === 'none' || gst.visibility === 'hidden') return;
        const risky = [...grid.querySelectorAll('*')].find((c) => {
          const cs = getComputedStyle(c);
          if (!/^(nowrap|pre)$/.test(cs.whiteSpace)) return false;
          if (parseFloat(cs.fontSize) < 28) return false;
          if (cs.display === 'none' || cs.visibility === 'hidden') return false;
          return (c.textContent || '').trim().length > 0;
        });
        if (risky) {
          issues.push({
            kind: 'grid-track-shrink-risk',
            severity: 'warn',
            selector: sigSelector(grid),
            sample: (risky.textContent || '').trim().slice(0, 24),
          });
        }
      });
    }
  }
  // (b) margin:auto intent must come from the STYLESHEETS — getComputedStyle
  // resolves auto margins to used px values, so we scan cssRules for
  // selectors declaring marginLeft/Right auto, then measure those elements.
  const autoSelectors = new Set();
  const walkRules = (list) => {
    for (const rule of list) {
      // NB: with CSS-nesting support every CSSStyleRule HAS a (usually
      // empty) .cssRules — test style first, then recurse, never either/or.
      if (rule.style && rule.selectorText &&
          rule.style.marginLeft === 'auto' && rule.style.marginRight === 'auto') {
        autoSelectors.add(rule.selectorText);
      }
      if (rule.cssRules && rule.cssRules.length) walkRules(rule.cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch (e) { continue; }
    if (rules) walkRules(rules);
  }
  const centeredSeen = new Set();
  for (const selText of autoSelectors) {
    let els; try { els = document.querySelectorAll(selText); } catch (e) { continue; }
    els.forEach((el) => {
      if (centeredSeen.has(el)) return; centeredSeen.add(el);
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (st.position === 'absolute' || st.position === 'fixed') return;
      if (st.display.indexOf('inline') === 0) return;
      const parent = el.parentElement;
      if (!parent) return;
      const pst = getComputedStyle(parent);
      // in flex/grid auto margins are an alignment tool, not centering intent
      if (pst.display.includes('flex') || pst.display.includes('grid')) return;
      const r = el.getBoundingClientRect();
      const pr = parent.getBoundingClientRect();
      if (r.width < 40 || pr.width - r.width < 24) return; // not meaningfully narrower
      const lGap = r.left - pr.left;
      const rGap = pr.right - r.right;
      if (Math.abs(lGap - rGap) > 12) {
        issues.push({
          kind: 'margin-auto-offcenter',
          severity: 'warn',
          selector: sigSelector(el),
          leftGap: Math.round(lGap),
          rightGap: Math.round(rGap),
          delta: Math.round(Math.abs(lGap - rGap)),
        });
      }
    });
  }

  // ---------- 12e) hero content left-anchored — max-width without margin:auto (§1.46) ----------
  // .anth-hero is full-width + text-align:center. Authors add an inner max-width
  // block to hold the measure but forget margin-inline:auto, so the block hugs
  // the left content edge (~160px off centre) while inherited text-align keeps
  // the TEXT centred inside it — the eye reads "centred", the box isn't. §1.32b
  // only measures blocks a margin:auto rule ALREADY targets (intent present,
  // execution broken); this catches the opposite blind spot — a constrained hero
  // block with NO centring intent at all. anthropic-scoped via the .anth-hero locus.
  {
    const heroSeen = new Set();
    const styleAuto = (el) =>
      /margin(?:-left|-right|-inline)?\s*:\s*(?:[^;]*\s)?auto/i.test(el.getAttribute('style') || '');
    const ruleAuto = (el) => {
      for (const sel of autoSelectors) { try { if (el.matches(sel)) return true; } catch (e) { /* bad selector */ } }
      return false;
    };
    document.querySelectorAll('.anth-hero div, .anth-hero section, .anth-hero header, .anth-hero article').forEach((el) => {
      if (heroSeen.has(el)) return; heroSeen.add(el);
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (st.display.indexOf('inline') === 0) return;
      if (st.display.includes('flex') || st.display.includes('grid')) return;
      if (st.position === 'absolute' || st.position === 'fixed') return;
      const maxW = parseFloat(st.maxWidth);
      if (st.maxWidth === 'none' || !isFinite(maxW) || maxW <= 0) return; // must be measure-constrained
      const parent = el.parentElement; if (!parent) return;
      const pst = getComputedStyle(parent);
      if (pst.display.includes('flex') || pst.display.includes('grid')) return;
      const r = el.getBoundingClientRect();
      const pr = parent.getBoundingClientRect();
      if (r.width < 200) return;                    // skip small chips/badges
      if (pr.width - r.width < 48) return;           // max-width isn't meaningfully narrower than parent
      if (styleAuto(el) || ruleAuto(el)) return;     // centred via margin:auto → §1.32b handles it, not here
      const lGap = r.left - pr.left;
      const rGap = pr.right - r.right;
      const delta = Math.abs(lGap - rGap);
      if (lGap < rGap && delta > 64) {               // hugs the LEFT edge, big rightward dead space
        issues.push({
          kind: 'hero-anchored-left',
          severity: 'warn',
          selector: sigSelector(el),
          maxWidth: Math.round(maxW),
          leftGap: Math.round(lGap),
          rightGap: Math.round(rGap),
          delta: Math.round(delta),
        });
      }
    });
  }

  // ---------- 12f) inline <code> carrying block-level padding (§1.47) ----------
  // .anth-code is a BLOCK code style (padding:32px, meant for <pre>). Misapplied
  // to inline <code class="anth-code"> it inflates the inline box to ~80px tall,
  // overlapping the lines above/below (a text-overlap generator). Flag inline
  // <code> (parent not <pre>, not display:block) whose rendered height ≥ 2× its
  // font-size AND whose vertical padding alone ≥ its font-size — a wrapped inline
  // code is tall too, but its padding stays a few px, so the padding gate isolates
  // the block-padding leak.
  {
    document.querySelectorAll('code').forEach((el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (el.closest('pre')) return;                                   // block code — fine
      if (st.display === 'block' || st.display.includes('flex') || st.display.includes('grid')) return;
      const txt = (el.textContent || '').trim();
      if (!txt) return;
      const fs = parseFloat(st.fontSize) || 0;
      if (fs < 6) return;
      const r = el.getBoundingClientRect();
      if (r.height < 1) return;
      const padY = (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0);
      if (r.height >= fs * 2 && padY >= fs) {
        issues.push({
          kind: 'inline-code-block-padding',
          severity: 'warn',
          selector: sigSelector(el),
          text: txt.slice(0, 24),
          renderedH: Math.round(r.height),
          fontSize: Math.round(fs),
          padY: Math.round(padY),
        });
      }
    });
  }

  // ---------- 12g) card/anchor descendant heading/paragraph inherits link colour (§1.48) ----------
  // A whole card wrapped in <a> (e.g. <a class="anth-card">) with no colour reset:
  // its <h2>/<h3>/<p> inherit the anchor's LINK colour (orange/blue/purple) instead
  // of body ink, so the card copy reads as one giant link. Flag when a heading/
  // paragraph descendant's computed colour ≈ its ancestor anchor's colour AND that
  // colour is a saturated/bright link colour, not body ink. Skill-agnostic: reads
  // the anchor's OWN colour, so it works whatever the skill's link hue is. Inline
  // text links carry no h/p descendants → never trip; a correctly reset card-anchor
  // (e.g. .canon-card sets color:var(--anth-text)) is ink → skipped up front.
  {
    const chan = (c) => [c.r, c.g, c.b];
    const dist2 = (a, b) => { const d0 = a[0]-b[0], d1 = a[1]-b[1], d2 = a[2]-b[2]; return d0*d0 + d1*d1 + d2*d2; };
    // "body ink" = near-black text or a desaturated gray (secondary text); a link
    // colour is neither (orange / blue / purple are bright and/or saturated).
    const isInk = (c) => {
      const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
      const sat = mx === 0 ? 0 : (mx - mn) / mx;
      return mx < 130 || sat < 0.18;
    };
    document.querySelectorAll('a').forEach((a) => {
      const linkCol = parseRgb(getComputedStyle(a).color);
      if (!linkCol) return;
      if (isInk(linkCol)) return;                       // anchor already uses body ink → nothing leaks
      const lk = chan(linkCol);
      a.querySelectorAll('h1, h2, h3, h4, p').forEach((el) => {
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') return;
        if (!(el.textContent || '').trim()) return;
        const col = parseRgb(st.color);
        if (!col) return;
        if (isInk(col)) return;                          // descendant properly reset to ink
        if (dist2(chan(col), lk) <= 16 * 16) {           // descendant colour == the anchor's link colour
          issues.push({
            kind: 'anchor-card-color-leak',
            severity: 'warn',
            selector: sigSelector(el),
            tag: el.tagName.toLowerCase(),
            text: (el.textContent || '').trim().slice(0, 24),
            color: st.color,
          });
        }
      });
    });
  }

  return issues;
};
const evalArg = { crossSkill: crossSkillData, focusInExternalCss, remoteCssPresent, theme: themeArg, lang: langArg };
let findings = await page.evaluate(auditFn, evalArg);

// ---------- 12d) Second-viewport geometry pass (issue #20 FU2) ----------
// The overlap/overflow checks above run at one width. A collision that's a
// near-miss at 1440 (grid tracks clamped wide) becomes a real overrun once the
// container shrinks — invisible to a single test width. Re-run the SAME checks
// at a narrower viewport and keep ONLY the width-sensitive geometry kinds, as
// warnings tagged with the width (so a desktop-first page is informed, never
// newly failed). Empirically clean: across the 31 canonical pages this surfaces
// ~1 real near-miss per width, not a flood. Skipped when the caller already
// asked for a narrow main viewport, or via --no-second-viewport.
if (secondViewport && VIEWPORT.width >= secondViewport.width + 80) {
  try {
    await page.setViewportSize(secondViewport); // Playwright resize API
    await page.waitForTimeout(150);             // let the layout reflow
    const narrow = await page.evaluate(auditFn, evalArg);
    const GEOM_KEEP = new Set(['text-overlap', 'text-glyph-overflow', 'layout-overflow', 'page-overflow-x']);
    const fkey = (f) => [f.kind, f.selector || '', f.text || '', f.textA || '', f.textB || '', f.tagA || '', f.tagB || ''].join('|');
    const seen = new Set(findings.map(fkey));
    for (const f of narrow) {
      if (!GEOM_KEEP.has(f.kind)) continue;
      const k = fkey(f);
      if (seen.has(k)) continue;
      seen.add(k);
      findings.push({ ...f, severity: 'warn', atNarrow: secondViewport.width });
    }
    await page.setViewportSize(VIEWPORT); // restore for the brand-presence screenshot
    await page.waitForTimeout(150);
  } catch {
    // best-effort — a flaky second pass must never kill the audit
  }
}

// ---------- 12e) Narrow-width sweep ----------
// One kind kept: does the root scroll sideways. Its own id (narrow-overflow-x),
// so a desktop-only page can waive the narrow widths without also waiving
// overflow at the desktop width.
// Two widths — the phone and the tablet one — also get the whole in-page audit
// every time, not only when the page is too wide: content a pan container can
// never reach (pan-unreachable, an error) does not widen the page, and the
// overlaps that only happen once columns get narrow need a look of their own.
// Those geometry kinds are kept as warnings, the same rule as the 1024 pass.
// Measured before adding: 29 phone-only overlaps across the repo, found by hand.
const FULL_AT = new Set([390, 768]);
// diagram-tiny-text joined 2026-09-23: at 390 a diagram that fills its card
// renders its labels at 2–4px, which nothing reported (known-bugs §1.71).
const NARROW_GEOM = new Set(['text-overlap', 'text-glyph-overflow', 'layout-overflow', 'diagram-tiny-text']);
const sweep = narrowWidths.filter((w) => VIEWPORT.width >= w + 80);
if (sweep.length) {
  try {
    const nkey = (f) => [f.kind, f.selector || '', f.text || '', f.textA || '', f.textB || '', f.container || ''].join('|');
    const seenN = new Set(findings.map(nkey));
    for (const w of sweep) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.waitForTimeout(120);
      const docW = await page.evaluate(() => document.documentElement.scrollWidth);
      const over = docW > w + 2;
      if (!over && !FULL_AT.has(w)) continue;
      const at = await page.evaluate(auditFn, evalArg);
      if (over) {
        const f = at.find((x) => x.kind === 'page-overflow-x') || { docWidth: docW, viewport: w, culprits: [] };
        findings.push({ ...f, kind: 'narrow-overflow-x', severity: 'error' });
      }
      for (const f of at) {
        const keep = f.kind === 'pan-unreachable' || NARROW_GEOM.has(f.kind);
        if (!keep) continue;
        const k = nkey(f);
        if (seenN.has(k)) continue;
        seenN.add(k);
        findings.push({ ...f, severity: f.kind === 'pan-unreachable' ? 'error' : 'warn', atNarrow: w });
      }
    }
    await page.setViewportSize(VIEWPORT);
    await page.waitForTimeout(150);
  } catch (e) {
    // Unlike the 1024 pass this one can fail the page, so a broken pass must
    // not look like a clean one.
    findings.push({ kind: 'narrow-pass-failed', severity: 'warn', message: String(e).slice(0, 160) });
  }
}

// ---------- 13) Brand-presence (pixel count in top hero region) ----------
// Root issue caught 2026-04-21: sage-design nav was a warm yellow (ember-
// cream rgba(255,242,223,...)) that made the top look ember, not sage. If
// the skill's signature color(s) are not visibly present in the top 500px
// of the 1440-wide viewport, the page fails to tell the reader "this is
// a <skill> page at first glance".
// Light theme is skipped: dark is the brand-canonical state for glass, and a
// single threshold can't fit both modes' coverage profiles.
if (skillId && themeArg !== 'light' && VIEWPORT.width === 1440) {
  const sig = SKILL_SIGNATURES[skillId];
  const buf = await page.screenshot({
    clip: { x: 0, y: 0, width: 1440, height: 500 },
    type: 'png',
  });
  const png = PNG.sync.read(buf);
  let hits = 0;
  const { data, width, height } = png;
  // Tolerance 55: antialiased text on a light background blends toward
  // mid-tone; pure-match 35 misses most glyph pixels. 55 (distance² = 3025)
  // catches "color-family" pixels without false-flagging neutrals.
  const TOL_SQ = 55 * 55;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    for (const [ar, ag, ab] of sig.accents) {
      const dr = r - ar, dg = g - ag, db = b - ab;
      if (dr * dr + dg * dg + db * db < TOL_SQ) {
        hits++;
        break;
      }
    }
  }
  const total = width * height;
  const coverage = hits / total;
  if (coverage < sig.threshold) {
    findings.push({
      kind: 'no-brand-presence',
      severity: 'warn',
      skill: skillId,
      brandName: sig.name,
      coveragePct: +(coverage * 100).toFixed(2),
      thresholdPct: +(sig.threshold * 100).toFixed(2),
    });
  }
}

// ---------- 15) Performance — LCP / CLS (local render, indicative only) ----------
// Buffered PerformanceObserver readout taken ≥2s after goto (500ms settle
// above + 1500ms here), so late layout shifts are counted. Numbers from a
// file:// or localhost render are NOT field data — thresholds are loose on
// purpose (LCP > 4000ms, CLS > 0.1) so only egregious regressions fire and
// CI timing jitter never does. If the API is unavailable in this headless
// build, skip silently rather than fail the whole audit.
try {
  await page.waitForTimeout(1500);
  const perf = await page.evaluate(() => new Promise((done) => {
    const out = { lcp: null, cls: null };
    try {
      let lcp = 0;
      let cls = 0;
      const lcpObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) lcp = Math.max(lcp, e.startTime);
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
      const clsObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) { if (!e.hadRecentInput) cls += e.value; }
      });
      clsObs.observe({ type: 'layout-shift', buffered: true });
      // Buffered entries arrive asynchronously — give observers one beat.
      setTimeout(() => {
        lcpObs.disconnect();
        clsObs.disconnect();
        done({ lcp: lcp > 0 ? Math.round(lcp) : null, cls: +cls.toFixed(4) });
      }, 300);
    } catch { done(out); }
  }));
  if (perf.lcp !== null && perf.lcp > 4000) {
    findings.push({ kind: 'perf-lcp', severity: 'warn', lcp: perf.lcp });
  }
  if (perf.cls !== null && perf.cls > 0.1) {
    findings.push({ kind: 'perf-cls', severity: 'warn', cls: perf.cls });
  }
} catch {
  // PerformanceObserver / evaluate failed — perf numbers are advisory, never
  // worth killing the audit over.
}

await browser.close();
if (server) server.close();

// Filter out brand-intentional contrast findings if asked.
let suppressed = 0;
const visibleFindings = ignoreIntentional
  ? findings.filter((f) => {
      if (matchesIntentional(f)) { suppressed++; return false; }
      return true;
    })
  : findings;

for (const f of visibleFindings) {
  if (!waivers.has(f.kind)) continue;
  waiversUsed.add(f.kind);
  f.waived = waivers.get(f.kind);
  if (f.severity === 'error') f.severity = 'warn';
}
const errors = visibleFindings.filter((i) => i.severity === 'error');
const warns = visibleFindings.filter((i) => i.severity === 'warn');
// A waiver that matched nothing is either a finding someone already fixed or a
// check that has been renamed. Either way the line in DESIGN.md is now telling
// the next reader something that is not true.
const waiversUnused = [...waivers.keys()].filter((k) => !waiversUsed.has(k));

function reportWaivers() {
  for (const k of waiversUsed) console.log(`  [waived] visual-audit:${k} — ${waivers.get(k)}`);
  if (!waiveQuiet) {
    for (const k of waiversUnused) {
      console.log(`  [stale waiver] visual-audit:${k} did not fire on this page — remove it from DESIGN.md or check the id`);
    }
  }
}

if (visibleFindings.length === 0) {
  const noise = suppressed > 0 ? ` (${suppressed} brand-intentional suppressed)` : '';
  console.log(`visual-audit: OK  (${target})${langArg ? `  [lang=${langArg}]` : ''}${noise}`);
  reportWaivers();
  process.exit(0);
}

const noise = suppressed > 0 ? ` · ${suppressed} brand-intentional suppressed` : '';
console.log(`visual-audit: ${errors.length} error(s), ${warns.length} warning(s)  (${target})${langArg ? `  [lang=${langArg}]` : ''}${noise}`);
reportWaivers();
for (const i of visibleFindings) {
  if (i.kind === 'contrast') {
    console.log(
      `  [${i.severity}] contrast ${i.ratio}:1  fg=${i.fg} bg=${i.bg}  "${i.text}"  (${i.selector})`
    );
  } else if (i.kind === 'diagram-narrow') {
    console.log(
      `  [${i.severity}] hero diagram rendered at only ${i.renderedWidth}px — widen container or reduce card padding  (aria-label: "${i.label}")`
    );
  } else if (i.kind === 'diagram-tiny-text') {
    const fix = i.atNarrow
      ? `on a ${i.atNarrow}px screen a diagram should pan, not shrink: wrap the <svg> in <div class="<skill>-scroll" style="--pan-w:${i.panW}px"> (the width at which its smallest label is 9px). A picture — product render, thumbnail, illustration — scales as a whole instead: put data-allow-shrink on the <svg> (known-bugs 1.71) [only at ${i.atNarrow}px viewport]`
      : 'bump font-size, tighten viewBox, or move the figure to a wider container';
    console.log(
      `  [${i.severity}] diagram smallest text renders at ${i.renderedPx}px (svg rendered ${i.renderedWidth ?? '?'}px wide) — ${fix}  (aria-label: "${i.label}")`
    );
  } else if (i.kind === 'svg-letterbox') {
    console.log(
      `  [${i.severity}] svg-letterbox in "${i.label}": content fills only ${i.fillPct}% of the rendered ${i.axis} — shrink the viewBox to hug content (≤24px margins) or spread content across the canvas; dead margins shrink every label (known-bugs 1.28, diagram-craft §8)`
    );
  } else if (i.kind === 'figure-fullbleed-uncapped') {
    console.log(
      `  [${i.severity}] figure-fullbleed-uncapped: ${i.selector} fills the viewport edge to edge (${i.renderedWidth}px, no gutter) — a break-out past the text column is licensed, growing without a ceiling is not: this renders ${i.renderedWidth}px here and the full width of whatever monitor it lands on. Cap it, e.g. width:min(${i.cap}px, calc(100vw - ${i.gutter * 2}px)) centred on the viewport (the canonical corpus tops out at 1232px)`
    );
  } else if (i.kind === 'dense-diagram-labels-small') {
    console.log(
      `  [${i.severity}] dense-diagram-labels-small: "${i.label}" has ${i.textCount} labels, smallest renders at ${i.labelPx}px (svg ${i.renderedWidth}px wide) — above the 9px hard floor but below the ~9.96px floor the canonical library holds. Widen the tier (up to a contained full-bleed) or raise the source font-size; shrinking labels to fit is what this check exists to stop (known-bugs 1.49, diagram-craft §8)`
    );
  } else if (i.kind === 'diagram-oversized') {
    const why =
      i.reason === 'page'
        ? `${i.ratio}x this page's median figure (${i.pageMedian}px)`
        : i.reason === 'corpus+page'
          ? `past the 640px corpus ceiling and ${i.ratio}x this page's median (${i.pageMedian}px)`
          : 'past the 640px corpus ceiling';
    console.log(
      `  [${i.severity}] diagram-oversized: "${i.label}" renders ${i.renderedHeight}px tall — ${why}. The canonical corpus tops out at 525px (87 diagrams, p50 255); a figure taller than a screen stops being glanceable. Check first whether the block escaped its container (see content-outside-container), then tighten row pitch / box heights, or split it into two figures. Add data-allow-tall on the figure if the height is deliberate (known-bugs 1.52)`
    );
  } else if (i.kind === 'content-outside-container') {
    console.log(
      `  [${i.severity}] content-outside-container: <${i.tag.toLowerCase()}> "${i.text}" is a direct child of <body> (renders ${i.renderedWidth}px) — no container, so prose loses its measure and any svg inside scales to viewport width. Move it inside the section it belongs to; this usually happens when new content is inserted before a section marker comment without checking the preceding </section> (known-bugs 1.52)`
    );
  } else if (i.kind === 'dense-diagram-cramped') {
    console.log(
      `  [${i.severity}] dense diagram cramped: ${i.textCount} <text> labels rendered at only ${i.renderedWidth}px in "${i.label}" — a diagram this dense needs the wide container (anth-container--wide / 1200px) or splitting into two figures (known-bugs 1.29, diagram-craft §8)`
    );
  } else if (i.kind === 'diagram-monochrome') {
    console.log(
      `  [${i.severity}] diagram-monochrome: engineering diagram "${i.label}" (${i.nodeCount} nodes, ${i.textCount} labels) has zero saturated hues — reads gray/unfinished; this skill's accent must be present as a hue (anthropic ≥2 semantic hues · ember gold focus · sage green focus; tints don't count, use solid dots/badges/bars/lines), see the skill's diagram-craft.md (known-bugs 1.30)`
    );
  } else if (i.kind === 'text-desert') {
    console.log(
      `  [${i.severity}] text-desert: ${i.gap}px of continuous prose (y ${i.from}→${i.to}, page ${i.pageHeight}px) with no figure/stat/table/mock — diagram-density contract wants ≥1 visual per 1.5 screens; add a flow diagram, stat callout, or window mock (known-bugs 1.31, diagram-craft §12)`
    );
  } else if (i.kind === 'narrow-content-column') {
    console.log(
      `  [${i.severity}] narrow-content-column: widest content block on the page is only ${i.maxContentWidth}px (${i.widest}, ${i.blocks} blocks scanned) at a ${i.viewport}px viewport — the whole page is squeezed into one narrow column with dead side margins; move content-bearing blocks (tables/figures/grids) to anth-container (960) or anth-container--wide (1200), keep 720 only for pure prose (known-bugs 1.44, layout-patterns 容器选择表)`
    );
  } else if (i.kind === 'prose-wall') {
    console.log(
      i.mode === 'single-paragraph'
        ? `  [${i.severity}] prose-wall: single <p> renders ${i.heightPx}px tall ("${i.text}…") — split into paragraphs of ≤5 lines, or convert parallel points into a list / callout boxes (known-bugs 1.45)`
        : `  [${i.severity}] prose-wall: ${i.paragraphs} consecutive <p> totalling ${i.heightPx}px with no structural break ("${i.text}…") — insert a heading, list, figure, table or admonition/color-frame group to break the wall (known-bugs 1.45)`
    );
  } else if (i.kind === 'orphan-figure') {
    console.log(
      `  [${i.severity}] orphan figure "${i.label}" sits alone (${i.rendered}) next to full-row hero siblings — span 2 cols or center it`
    );
  } else if (i.kind === 'figure-no-caption') {
    console.log(
      `  [${i.severity}] <figure> without <figcaption>: "${i.label}" — SVG aria-label + inner <text> don't satisfy the semantic figure+caption pair; add real <figcaption> after </svg> (known-bugs 1.18)`
    );
  } else if (i.kind === 'badge-not-referenced') {
    console.log(
      `  [${i.severity}] badge-not-referenced: "${i.label}" carries ${i.badges} step badges (${i.first}…) but its figcaption names none of them — a numbered badge promises a reading order, and an order nobody refers to is decoration. Cite at least one ("step ③ is where…"), or drop the numbers (diagram-craft §5)`
    );
  } else if (i.kind === 'series-viewbox-drift') {
    console.log(
      `  [${i.severity}] series-viewbox-drift: ${i.count} figures in ${i.explicit ? `series "${i.series}"` : `an apparent series ("${i.series}…")`} do not share one viewBox — ${i.boxes}. A figure series reuses ONE base drawing so the reader spends attention only on the layer that was added; a different viewBox moves the base and that saving is gone. Fix the odd one out, or make it a standalone figure (diagram-craft §16)`
    );
  } else if (i.kind === 'svg-text-overlap') {
    console.log(
      `  [${i.severity}] SVG text overlap in "${i.svg}": "${i.textA}" [${i.rectA}] ↔ "${i.textB}" [${i.rectB}] — move one element or drop the decorative label`
    );
  } else if (i.kind === 'text-overlap') {
    console.log(
      `  [${i.severity}] text-overlap (${i.location}): <${i.tagA}> "${i.textA}" [${i.rectA}] ↔ <${i.tagB}> "${i.textB}" [${i.rectB}] — overlap ${i.overlap} — fix layout (column width / line gap / wrap policy) or add data-allow-overlap if intentional (known-bugs 1.25)${i.atNarrow ? ` [only at ${i.atNarrow}px viewport — width-dependent, §1.34]` : ''}`
    );
  } else if (i.kind === 'svg-shape-over-text') {
    console.log(
      `  [${i.severity}] svg-shape-over-text in "${i.svg}": <${i.shape} fill="${i.fill}"> drawn after & on top of text "${i.text}" [${i.textBbox}] — overlap ${i.overlap} — move shape, change DOM order (text after shape), set fill=none, or add data-allow-overlap if shape is same-bg-color (known-bugs 1.26)`
    );
  } else if (i.kind === 'multiple-h1') {
    console.log(
      `  [${i.severity}] ${i.count} <h1> elements on the page: ${i.texts.map((t) => `"${t}"`).join(', ')} — every page should have exactly one`
    );
  } else if (i.kind === 'no-h1') {
    console.log(`  [${i.severity}] ${i.note}`);
  } else if (i.kind === 'heading-skip') {
    console.log(
      `  [${i.severity}] heading level skipped: ${i.from} → ${i.to} at "${i.text}" — don't jump levels down, always step one`
    );
  } else if (i.kind === 'img-no-alt') {
    console.log(
      `  [${i.severity}] <img> without alt: ${i.src} — add alt="" for decorative or alt="description" for content`
    );
  } else if (i.kind === 'link-no-text') {
    console.log(
      `  [${i.severity}] <a> with no text, aria-label, or title: href=${i.href}`
    );
  } else if (i.kind === 'hollow-card') {
    console.log(
      `  [${i.severity}] hollow card in equal-width grid: ${i.dims} aspect=${i.aspect}:1 only ${i.chars} chars "${i.preview}…" — content too sparse for width, consider narrower container or 1-hero + N-alternatives layout`
    );
  } else if (i.kind === 'asymmetric-first-col-hero') {
    console.log(
      `  [${i.severity}] asymmetric 3-col grid, first col ${i.ratio}× wider (widths=${i.widths.join('/')}px, tmpl="${i.tmpl}") — ${i.hint} (known-bugs 1.21)`
    );
  } else if (i.kind === 'svg-text-on-same-colour') {
    console.log(
      `  [${i.severity}] SVG text colour too close to shape fill in "${i.svg}": "${i.text}" fg=${i.textFill} bg=${i.shapeFill} (RGB distance=${i.distance}) — probably unreadable`
    );
  } else if (i.kind === 'italic-overuse') {
    console.log(
      `  [${i.severity}] italic overuse: ${i.italicCount}/${i.totalCount} display headings are italic (${i.pct}%) — italic should be reserved for pull-quotes and single emphasis words, see cross-skill-rules §J. Sample: ${i.sample.map((s) => `"${s}"`).join(', ')}`
    );
  } else if (i.kind === 'cross-skill-smell') {
    if (i.type === 'font') {
      console.log(
        `  [${i.severity}] cross-skill smell: foreign font "${i.foreign}" used in ${i.skill}-design page (e.g. <${i.sample}>: "${i.text}") — that's another skill's signature font`
      );
    } else {
      console.log(
        `  [${i.severity}] cross-skill smell: foreign color ${i.foreign} (${i.foreignNote}) used in ${i.skill}-design page (e.g. <${i.sample}>: "${i.text}") — that's another skill's signature color`
      );
    }
  } else if (i.kind === 'saturated-band') {
    console.log(
      `  [${i.severity}] ${i.count} full-width saturated band(s) in diagram "${i.label}" (largest ${i.dims}, ${i.coveragePct}% of viewBox) — colour encodes meaning, it doesn't fill area; use 8-12% tints + accent bars + colored dots, keep full-saturation fills for ≤56px elements (known-bugs 1.27, diagram-craft.md)`
    );
  } else if (i.kind === 'no-brand-presence') {
    console.log(
      `  [${i.severity}] brand not visible in top region: "${i.brandName}" covers only ${i.coveragePct}% of top 1440×500 (threshold ${i.thresholdPct}%) — ${i.skill}-design page should carry its signature color in hero/nav so readers recognise the brand at first glance`
    );
  } else if (i.kind === 'no-focus-style') {
    console.log(
      `  [${i.severity}] no visible focus style: ${i.focusableCount} focusable element(s) but no :focus / :focus-visible rule in any stylesheet and resting outline is none — keyboard users can't see where they are; add a :focus-visible outline`
    );
  } else if (i.kind === 'positive-tabindex') {
    console.log(
      `  [${i.severity}] positive tabindex on ${i.count} element(s): ${i.sample.join(', ')} — tabindex > 0 hijacks natural tab order; use tabindex="0" + DOM order instead`
    );
  } else if (i.kind === 'perf-lcp') {
    console.log(
      `  [${i.severity}] LCP ${i.lcp}ms exceeds 4000ms (local render, indicative only) — largest content paints late; check render-blocking fonts/scripts and oversized hero assets`
    );
  } else if (i.kind === 'perf-cls') {
    console.log(
      `  [${i.severity}] CLS ${i.cls} exceeds 0.1 (local render, indicative only) — layout shifts after load; reserve space for late-loading elements (explicit dimensions, font fallback metrics)`
    );
  } else if (i.kind === 'layout-overflow') {
    console.log(
      `  [${i.severity}] layout-overflow: <${i.selector}> breaks ${i.breakPx}px past parent ${i.side} edge  child[${i.childBox}] parent[${i.parentBox}] — wrap in a horizontal scroller or constrain width  (§1.32)${i.atNarrow ? ` [only at ${i.atNarrow}px viewport — width-dependent, §1.34]` : ''}`
    );
  } else if (i.kind === 'text-glyph-overflow') {
    console.log(
      `  [${i.severity}] text-glyph-overflow${i.via === 'generalized' ? ' (any big non-wrapping text)' : ''}: <${i.selector}> "${i.text}" content ${i.contentW}px spills its ${i.boxW}px box by ${i.spillPx}px — the glyphs overrun the element (box-rect checks miss this); a non-wrapping big number in a grid cell sized by minmax(0, max-content) overruns into the next cell. Fix: minmax(max-content, 1fr) / wider track / smaller font / wrap; or data-allow-text-overflow if intentional (§1.33)${i.atNarrow ? ` [only at ${i.atNarrow}px viewport — width-dependent, §1.34]` : ''}`
    );
  } else if (i.kind === 'grid-track-shrink-risk') {
    console.log(
      `  [${i.severity}] grid-track-shrink-risk: <${i.selector}> declares a track minmax(0, max-content) and holds big non-wrapping text "${i.sample}" — the 0 minimum lets the track shrink below the content, so the text can overrun the next cell at narrower widths. Prefer minmax(max-content, 1fr) (or allow wrap) (§1.33b)`
    );
  } else if (i.kind === 'interactive-figure-blank-default') {
    console.log(
      i.severity === 'error'
        ? `  [${i.severity}] interactive-figure-blank-default: "${i.label}" is drivable (buttons / steps) but all ${i.panels} of its panels are hidden before anyone clicks. The screenshot gate captures exactly that state, so this ships as an empty box with every gate green — mark one panel as the default (visible, plus aria-current / data-active on its control), or set data-default-state on the figure if the blank start is deliberate`
        : `  [${i.severity}] interactive-figure-blank-default: "${i.label}" shows ${i.shown} of its ${i.panels} panels at once before any interaction — a step figure whose default is "all of them" is not a default, it is what you get when the script has not run. Pick one`
    );
  } else if (i.kind === 'interactive-figure-no-current-marker') {
    console.log(
      `  [${i.severity}] interactive-figure-no-current-marker: "${i.label}" has ${i.controls} control(s) but nothing marked aria-current / aria-selected / aria-pressed / data-active — the reader cannot tell which step they are on, and neither can a screenshot taken later for comparison`
    );
  } else if (i.kind === 'margin-auto-offcenter') {
    console.log(
      `  [${i.severity}] margin:auto block renders off-center: <${i.selector}> leftGap=${i.leftGap}px rightGap=${i.rightGap}px (Δ${i.delta}px) — check overflowing children / width overrides  (§1.32)`
    );
  } else if (i.kind === 'glass-reveal-stuck') {
    console.log(
      `  [${i.severity}] glass-reveal-stuck: [data-reveal] element still at opacity ${i.opacity} under prefers-reduced-motion ("${i.text}") — the freeze contract is broken; reveal initial state must be gated behind html.js-enabled:not([data-motion="off"]) (see glass-design motion.md)`
    );
  } else if (i.kind === 'glass-no-material') {
    console.log(
      `  [${i.severity}] glass-no-material: page detected as glass but has no .glass-panel/.glass-card/.glass-overlay/.glass-nav — either it isn't a glass page or the material system was bypassed`
    );
  } else if (i.kind === 'glass-fake-glass') {
    console.log(
      `  [${i.severity}] glass-fake-glass: ${i.panelCount} glass panel(s) but none has a live backdrop-filter with a translucent background — opaque panels with a blur declaration are decoration, not glass (glass-material.md tier table)`
    );
  } else if (i.kind === 'glass-countup-mismatch') {
    console.log(
      `  [${i.severity}] glass-countup-mismatch: markup text "${i.markup}" ≠ data-count-to="${i.target}" — the final value must live in the markup; JS only animates toward it (motion.md count-up contract)`
    );
  } else if (i.kind === 'glass-cta-obstructed') {
    console.log(
      `  [${i.severity}] glass-cta-obstructed: CTA "${i.text}" centre is covered by <${i.coveredBy}> — a decoration layer is eating clicks; add pointer-events:none to aurora/sheen layers`
    );
  } else if (i.kind === 'glass-cyan-svg-text') {
    console.log(
      `  [${i.severity}] glass-cyan-svg-text: SVG text "${i.text}" computes to ${i.fill} under the LIGHT theme (~1.7:1 on light panels) — a literal cyan fill; use class="glass-svg-accent-ink" so the ink flips to #0E7490 in light (known-bugs 6.4)`
    );
  } else if (i.kind === 'page-overflow-x' || i.kind === 'narrow-overflow-x') {
    console.log(
      `  [${i.severity}] ${i.kind}: document is ${i.docWidth}px wide in a ${i.viewport}px viewport — the page scrolls sideways; collapse the offending grid/figure or wrap it in a designed pan container (.glass-scroll / .glass-table-wrap)${i.atNarrow ? ` [surfaced by the ${i.atNarrow}px second-viewport pass — width-dependent, §1.34]` : ''}${i.kind === 'narrow-overflow-x' ? ' [narrow-width sweep; a desktop-only page waives visual-audit:narrow-overflow-x in DESIGN.md]' : ''}`
    );
    for (const c of i.culprits || []) {
      console.log(`      ${c.sel}  → right edge ${c.right}px${c.n > 1 ? `  (×${c.n})` : ''}`);
    }
  } else if (i.kind === 'pan-unreachable') {
    console.log(
      `  [${i.severity}] pan-unreachable: in ${i.container}, <${i.tag}> "${i.text}" starts ${i.cut}px LEFT of the scroller's edge at ${i.viewport}px — a pan container only scrolls rightward, so that part can never be reached. Centre with justify-content/place-items: safe center, or give the content a min-width so it lays out from the left${i.atNarrow ? ` [narrow-width sweep, ${i.atNarrow}px]` : ''}`
    );
  } else if (i.kind === 'narrow-pass-failed') {
    console.log(`  [${i.severity}] narrow-pass-failed: the narrow-width sweep threw (${i.message}) — sideways scrolling below 1024px was NOT checked on this page`);
  } else if (i.kind === 'lang-both-showing') {
    console.log(
      `  [${i.severity}] lang-both-showing: ${i.count} .lang-${i.other} element(s) are visible in the ${i.side} view — both languages render at once. The page is missing html[data-lang="${i.side}"] .lang-${i.other}{display:none} (or its JS toggle did not run)`
    );
    for (const x of i.samples) console.log(`      "${x.text}"  (${x.where})`);
  } else if (i.kind === 'lang-leak') {
    const WHY = {
      'cjk-in-english-view': 'Chinese text in the English view, outside any .lang-zh — wrap both languages, or mark a deliberate Chinese sample lang="zh-CN"',
      'month-or-weekday': 'English month / weekday names in the Chinese view — the zh reader gets 2 月 / 周三 everywhere else',
      'translated-elsewhere': 'text this page translates elsewhere (it is some .lang-en\'s text) shown untranslated in the Chinese view — often a label copied by JS from an English-only attribute',
      'english-sentence': 'an English sentence in the Chinese view, outside any .lang-en — wrap both languages, or mark a deliberate English quote lang="en" (names / code: translate="no")',
    };
    console.log(`  [${i.severity}] lang-leak (${i.why}): ${i.count} text node(s) — ${WHY[i.why] || i.why}`);
    for (const x of i.samples) console.log(`      "${x.text}"  (${x.where})`);
  } else if (i.kind === 'glass-aurora-text') {
    console.log(
      `  [${i.severity}] glass-aurora-text: SVG text "${i.text}" computes to ${i.fill} (${i.hue}) on the dark theme — aurora hues are geometry/blob colors, not ink; route indigo labels through .glass-svg-ref-ink, never use violet/pink as text (known-bugs 6.4)`
    );
  } else if (i.kind === 'hero-anchored-left') {
    console.log(
      `  [${i.severity}] hero-anchored-left: <${i.selector}> has max-width:${i.maxWidth}px but no margin-inline:auto — it hugs the left edge (leftGap=${i.leftGap}px rightGap=${i.rightGap}px, Δ${i.delta}px); text-align:center makes the TEXT look centred while the block sits ~${Math.round(i.delta / 2)}px off the visual centre. Add margin-left/right:auto (or use .anth-container) (known-bugs 1.46)`
    );
  } else if (i.kind === 'inline-code-block-padding') {
    console.log(
      `  [${i.severity}] inline-code-block-padding: inline <code> "${i.text}" renders ${i.renderedH}px tall at ${i.fontSize}px font with ${i.padY}px vertical padding (${i.selector}) — a block code style (.anth-code, padding:32px) is misapplied to inline code; the tall box overlaps neighbouring lines. Use plain <code> for inline, reserve .anth-code for <pre> (known-bugs 1.47)`
    );
  } else if (i.kind === 'anchor-card-color-leak') {
    console.log(
      `  [${i.severity}] anchor-card-color-leak: <${i.tag}> "${i.text}" inside a card-wrapping <a> computes color ${i.color} — it inherited the anchor's link colour instead of body ink, so the card copy reads as a giant link (${i.selector}). Reset color on the anchor's headings/paragraphs (e.g. .navcard h3,.navcard p{color:var(--anth-text)}) (known-bugs 1.48)`
    );
  }
}
process.exit(errors.length > 0 ? 1 : 0);
