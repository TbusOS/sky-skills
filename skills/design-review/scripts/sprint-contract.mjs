// sprint-contract.mjs — generate a "sprint contract" for a new page before
// the generator writes a single line. The contract tells the generator:
//   (a) which canonical to read first
//   (b) what structural MUST / MUST NOT this page-type carries
//   (c) which mechanical gates it must pass on return
//
// Output is one markdown document printed to stdout. Pipe into generator
// prompt, or save to a file and reference.
//
// Usage:
//   node skills/design-review/scripts/sprint-contract.mjs \
//     --skill=<anthropic|apple|ember|sage|glass|eclat|lectern|atelier|primer|relief|riso-brief> \
//     --page=<pricing|landing|docs-home|feature-deep|any-other-type>
//
// Unknown page-types are accepted: the contract borrows structure from
// the nearest canonical (FALLBACK_MAP below) and is stamped LOW-CONFIDENCE.
//
// Exit: 0 OK, 2 bad CLI, 1 missing canonical.

import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../../..');

const VALID_SKILLS = ['anthropic', 'apple', 'ember', 'sage', 'glass', 'eclat', 'lectern', 'atelier', 'primer', 'relief', 'riso-brief'];
const VALID_PAGES = ['pricing', 'landing', 'docs-home', 'feature-deep'];

// Unknown page-types are not rejected — they borrow structure from the
// nearest canonical (first regex match wins; default is landing). The
// contract is then stamped LOW-CONFIDENCE: structural MUSTs become
// defaults, while §1b diagram density / brand / §G bilingual / typography
// stay binding as usual.
const FALLBACK_MAP = [
  [/dashboard|console|admin|panel/i, 'docs-home'],
  [/form|signup|checkout|settings/i, 'pricing'],
  [/article|blog|post|news/i, 'blog-index'],
];
const FALLBACK_DEFAULT = 'landing';

async function exists(path) {
  try { await stat(path); return true; }
  catch { return false; }
}

// Resolve an unknown page-type to the structurally nearest canonical that
// actually exists for this skill. Returns the borrowed page-type name.
async function resolveFallback(skill, page) {
  const matched = FALLBACK_MAP.find(([re]) => re.test(page));
  const candidate = matched ? matched[1] : FALLBACK_DEFAULT;
  const candidateHtml = resolve(
    REPO_ROOT, `skills/${skill}-design/references/canonical/${candidate}.html`);
  return (await exists(candidateHtml)) ? candidate : FALLBACK_DEFAULT;
}

// Per-skill brand presence requirements (mirror of visual-audit's
// SKILL_SIGNATURES but in contract form — what the generator must ensure
// is visible in the top 1440×500 region).
const BRAND = {
  anthropic: {
    accent: '#d97757',
    name: 'anthropic orange',
    minCoverage: '0.4%',
    howTo: 'orange `.anth-badge`, orange `.anth-button` CTA in nav or banner, or orange kicker text above h1',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Space Grotesk', 'Fredoka'],
    // primer violet ADDED despite spec §4.2's predicted exemption: measured
    // 2026-08-25, nearest anthropic color is the dataviz blue #6A9BCC at 65.8,
    // clear of the smell matcher's euclidean 22. Mirrors visual-audit.mjs.
    forbiddenColors: ['#0071E3 (apple)', '#97B077 (sage)', '#c49464 (ember)', '#22D3EE (glass)', '#7a5cd6 (primer)'],
  },
  apple: {
    accent: '#0071E3',
    name: 'apple blue',
    minCoverage: '0.02%',
    howTo: 'blue kicker above h1, blue `.apple-link` in nav with ›, or a filled `.apple-button` on hero CTA',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
    forbiddenColors: ['#d97757 (anthropic)', '#c49464 (ember)', '#97B077 (sage)', '#22D3EE (glass)', '#7a5cd6 (primer)'],
  },
  ember: {
    accent: '#c49464',
    name: 'ember gold',
    minCoverage: '0.01%',
    howTo: 'centered gold `.accent-strip` hairline above every section, gold SVG accent strokes, gold eyebrow text accent',
    forbiddenFonts: ['Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
    // anthropic orange sat in this list alone from dcc3714 until 2026-08-25,
    // when visual-audit was raised to enforce it too. The mirror drift is closed
    // in that direction on purpose: ember's ten canonicals measure 38.1 from
    // #d97757, so enforcement is safe on the page shape this contract is handed
    // to a generator for. The one hit is `demos/ember-design/index.html`, whose
    // gallery figure quotes each sibling skill in that sibling's brand color —
    // a known false positive, and that page already carries 5 smells of the same
    // origin from entries the repo does enforce.
    forbiddenColors: ['#d97757 (anthropic)', '#0071E3 (apple)', '#97B077 (sage)', '#22D3EE (glass)', '#7a5cd6 (primer)'],
  },
  sage: {
    accent: '#97B077 / #d4e1b8',
    name: 'sage green',
    minCoverage: '1.5%',
    howTo: '`.sage-nav` with `background: rgba(212,225,184,0.88)` + `border-bottom:#c9d6a8` — the nav band itself carries most of the sage-green coverage',
    forbiddenFonts: ['Fraunces', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
    // apple blue — same mirror drift as ember's anthropic orange above, closed
    // the same way (raised in visual-audit, kept here). Sage is nowhere near it:
    // the ten canonicals measure 145.9 from #0071E3. The one hit is
    // `demos/sage-design/index.html`, whose architecture figure dots each
    // sibling skill's pill in that skill's brand color — a page already carrying
    // 3 smells of the same origin.
    forbiddenColors: ['#d97757 (anthropic)', '#0071E3 (apple)', '#c49464 (ember)', '#22D3EE (glass)', '#7a5cd6 (primer)'],
  },
  glass: {
    accent: '#22D3EE',
    name: 'glass aurora cyan',
    minCoverage: '0.2%',
    howTo: 'three SOLID cyan moves in the hero: mono `.glass-eyebrow` kicker above the h1, filled `.glass-button` CTA in the nav, and a 2px `.glass-hairline`. Aurora blobs do NOT count — they blend toward the navy canvas and never register at the pixel matcher\'s tolerance',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Fredoka'],
    // primer violet ADDED despite spec §4.2's predicted exemption: the aurora
    // violet blobs live in background-image gradients, which the smell matcher
    // never reads. Measured 2026-08-25 across both themes, nearest glass color
    // is the indigo-as-text #4F46E5 at 50.6 (aurora violet #A78BFA at 74.4).
    // Mirrors visual-audit.mjs.
    forbiddenColors: ['#d97757 (anthropic)', '#0071E3 (apple)', '#c49464 (ember)', '#97B077 (sage)', '#7a5cd6 (primer)'],
  },
  eclat: {
    accent: '#ff5b34',
    name: 'eclat flare',
    minCoverage: '0.002%',
    howTo: 'the flare is the ONLY saturated foreground color, and it lives in just four places: the filled CTA, one live dot (flare itself — never a second red like #ff4d4d), at most ONE emphasized hero number (`.eclat-hl`), and the product\'s own accent inside a UI mock. Everything else is cool-white spotlight or warm rim light. The threshold is deliberately low — a dark cinematic hero puts the CTA mid-screen, so the gate only catches total absence',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Lora', 'Poppins', 'Space Grotesk', 'Fredoka'],
    // anthropic orange is NOT forbidden here. The old reason — "flare-soft
    // #ff7a4d sits within the matcher's TOL 55 of #d97757" — quoted the
    // brand-presence pixel tolerance, not the smell check's. Measured 2026-08-25:
    // euclidean 39.4, threshold 22, so the omission is unnecessary. Kept pending
    // the separate behaviour-change task. Mirrors visual-audit.mjs.
    forbiddenColors: ['#0071E3 (apple)', '#97B077 (sage)', '#c49464 (ember)', '#22D3EE (glass)', '#7a5cd6 (primer)'],
  },
  lectern: {
    accent: '#1d3a6e / #2f5bb0',
    name: 'lectern navy',
    minCoverage: '0.02%',
    howTo: 'the navy carries itself in the top region: a solid navy square in the masthead, the section kicker, and the numbered agenda markers. This is a briefing deck, not a launch page — there is no full-bleed hero to lean on, so keep the navy in structural furniture rather than one big CTA',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Lora', 'Poppins', 'Space Grotesk', 'Fredoka'],
    // apple blue is NOT forbidden here, on the theory that lectern's own chart
    // blues would false-flag. Measured 2026-08-25 they do not: nearest is #2f5bb0
    // at euclidean 72.8 from #0071E3, threshold 22. Unnecessary exemption, kept
    // pending the separate behaviour-change task. Mirrors visual-audit.mjs.
    // primer violet IS forbidden, against spec §4.2's predicted exemption: the
    // "nearest channel differs by only 20" reading came from a per-channel
    // model, but the smell matcher is euclidean < 22 and lectern's nearest
    // chart blue #5F7FC0 measures 49.4 (2026-08-25) — the thinnest of the
    // eight, so re-measure if the chart ramp gains a violet-leaning stop.
    forbiddenColors: ['#d97757 (anthropic)', '#c49464 (ember)', '#97B077 (sage)', '#22D3EE (glass)', '#7a5cd6 (primer)'],
  },
  atelier: {
    accent: '#DD4F92',
    name: 'atelier rose',
    minCoverage: '0.06%',
    howTo: 'the rose is carried by SMALL objects repeated often, not one big CTA: the brand mark in the rail, a filled coral→rose orb on every KPI, meter and bar fills, the active tab underline, and accent chips. The coral #F5854F never appears alone — it is the top stop of the gradient and nothing else. If a screen has no orbs it will fail this gate, and it should: orbs are the identity',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Lora', 'Poppins', 'Space Grotesk', 'Fredoka'],
    // anthropic orange is NOT forbidden here. The old "coral #F5854F sits within
    // the matcher's TOL 55 of #d97757" quoted the pixel tolerance; measured
    // 2026-08-25 the coral is euclidean 32.3 from #d97757, threshold 22.
    // Unnecessary exemption, kept pending the separate behaviour-change task.
    // Mirrors visual-audit.mjs.
    forbiddenColors: ['#0071E3 (apple)', '#97B077 (sage)', '#c49464 (ember)', '#22D3EE (glass)', '#1d3a6e (lectern)', '#7a5cd6 (primer)'],
  },
  primer: {
    accent: '#7a5cd6',
    name: 'primer violet',
    // 0.485% is visual-audit's calibrated threshold (0.00485), set on the three
    // canonicals' measured coverage: concept 0.97% · process 1.5% · compare
    // 1.93%, i.e. min/2. Keep the two numbers identical.
    minCoverage: '0.485%',
    howTo: 'violet is carried by the oversized circled step numerals, the analogy-card frame, the nav wordmark dot and the hero illustration primary — a primer page announces its violet in the first screen',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk'],
    // ember gold / sage green / lectern navy NOT forbidden — mirrors visual-audit.mjs.
    // The reason spec §4.1 gave (anti-aliased blends "inside TOL 55") does NOT hold:
    // that is a pixel phenomenon quoted at the brand-presence matcher's tolerance,
    // while this list feeds the smell check at euclidean 22 over computed colors.
    // Measured 2026-08-25 on every page linking primer.css: ember gold 93.2 ·
    // sage green 94.3 · lectern #1d3a6e 43.3 · #2f5bb0 54.3 — all three could be
    // forbidden safely; adding them is a follow-up, not this task's change.
    // Fredoka is primer's OWN display face, so it is absent here and present in all eight siblings.
    forbiddenColors: ['#d97757 (anthropic)', '#0071E3 (apple)', '#22D3EE (glass)', '#ff5b34 (eclat)', '#DD4F92 (atelier)'],
  },
  relief: {
    accent: '#f9922f / #dd731a',
    name: 'relief orange',
    minCoverage: '0.68%',
    howTo: 'the orange .relief-badge above the h1 plus the .relief-rail strip under the lede — both sit in the hero, which is where the measured 1.36-1.37% comes from',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Fredoka'],
    // lectern navy #1d3a6e is omitted on purpose, and unlike primer's omissions
    // this is NOT a follow-up left undone: relief's own --deep-b #25395f sits
    // 17.0 from it, inside the euclidean-22 matcher, so the entry would fire on
    // every relief page instead of guarding anything. Measured 2026-09-15 across
    // 93 colour values (7 skins x their role variables, taken PER SKIN — merging
    // them into one map drops the first six and reports a comfortable 46.0).
    // Mirrors visual-audit.mjs's relief block, which carries the full numbers.
    forbiddenColors: ['#d97757 (anthropic)', '#0071E3 (apple)', '#c49464 (ember)', '#97B077 (sage)', '#22D3EE (glass)', '#ff5b34 (eclat)', '#2f5bb0 (lectern)', '#DD4F92 (atelier)', '#7a5cd6 (primer)'],
  },
  'riso-brief': {
    accent: '#3E5C76 / #A8573A',
    name: 'riso-brief indigo + ochre + pale gamboge (宣纸松烟)',
    // 1.96% = visual-audit's threshold 0.0196, recalibrated 2026-12-20 after the palette
    // change and again when the weekly / daily canonicals joined (min of seven pages'
    // top-region coverage, halved; the pale-gamboge ground counts). See the note on the
    // riso-brief block there. Keep the two numbers identical.
    minCoverage: '1.96%',
    howTo: 'the page is grey by default and colour goes only where the reader must look. The first screen is a small question above an oversized answer sentence; to its right the "decide" block (what is waiting for the reader to decide) is printed as one pale-gamboge #EAD58F panel on rice paper #F5F1E8; below them sits the row of counts; across the very top runs the assay strip — the page\'s sources counted into six grades (on record · seen by us · self-reported · relayed · inferred · unconfirmed) and printed as one band. Indigo = our side / verified, ochre = said by the other side / newly heard / needs care; a summary whose first screen shows neither has nothing sourced and nothing to watch, and should say so in words',
    forbiddenFonts: ['Fraunces', 'Instrument Serif', 'Poppins', 'Lora', 'Space Grotesk', 'Fredoka'],
    // eclat flare is listed again since the 2026-12-20 palette change: the old coral
    // #FF5436 sat 7.3 from #ff5b34, the new ochre sits 85.0. Mirrors visual-audit.mjs,
    // which carries the full distances (computed from riso-brief.css, both themes).
    forbiddenColors: ['#d97757 (anthropic)', '#0071E3 (apple)', '#c49464 (ember)', '#97B077 (sage)', '#22D3EE (glass)', '#2f5bb0 (lectern)', '#DD4F92 (atelier)', '#7a5cd6 (primer)', '#f9922f (relief)', '#ff5b34 (eclat)'],
  },
};

// Per-skill diagram sizing + color-presence contract (mirror of each skill's
// diagram-craft.md §8 tier table; the density table itself is cross-skill).
const DIAGRAM = {
  anthropic: {
    tiers: '720 prose column (≤10 labels, ≤2 cols) · 960 `anth-container` (≤18 labels) · 1200 `anth-container anth-container--wide` (**MUST when ≥20 labels or ≥4 cols**)',
    color: 'Every engineering diagram carries ≥2 semantic hues (orange/blue/olive/gold per category). Dots, badges, commit circles, legend chips = SOLID main color fills (no hollow rings). Containers = 16-20% tints from diagram-craft §1. Machine gate `diagram-monochrome` warns at 0 saturated hues.',
  },
  apple: {
    tiers: '980 `apple-container` (≤18 labels) · 1280 `apple-container--hero` + `grid-column: 1 / -1` (**MUST when ≥20 labels or ≥4 cols**)',
    color: 'Apple stays gray-scale + ONE blue focus (≤2 blue elements). diagram-monochrome does NOT apply.',
  },
  ember: {
    tiers: 'scale = rendered width / viewBox width must stay ≥ 0.82 (11px source → ≥9px rendered); upgrade container or split the figure when it drops below',
    color: 'Use ember palette per references; no extra contract.',
  },
  sage: {
    tiers: 'scale = rendered width / viewBox width must stay ≥ 0.82 (11px source → ≥9px rendered); upgrade container or split the figure when it drops below',
    color: 'Use sage palette per references; no extra contract.',
  },
  glass: {
    tiers: '720 prose column (≤10 labels) · 1040 `glass-container` (≤18 labels) · 1280 `glass-container glass-container--wide` (**MUST when ≥20 labels or ≥4 cols**)',
    color: 'Dark-glass diagram language: node fills rgba(255,255,255,0.06) + 1px white-alpha strokes (same material as the page panels), ≤3 cyan glow nodes per diagram as the semantic focus. diagram-monochrome applies — zero saturated hues means the cyan focus is missing. Violet/pink NEVER appear inside diagrams.',
  },
  eclat: {
    tiers: '1280 `eclat-wrap` holds the in-flow sections (this is the working tier for diagrams) · full-bleed `eclat-hero` / `eclat-stage` are cinematic stages, not width-constrained containers — do not hang a dense figure off them',
    color: 'Dark cinematic ground: figures are built from cool-white spotlight and warm rim light, NOT from a palette. The flare #ff5b34 is the single saturated accent and marks at most one focus per figure. A second highlight hue — purple gradient, neon cyan, multi-color buttons — is the recognized template tell and breaks the identity outright.',
  },
  lectern: {
    tiers: '1080 `lectern-wrap` (the deck body; there is no full-bleed hero tier — `lectern-title` is a title block, not a stage)',
    color: 'Low saturation is how a briefing deck earns trust. Pick by data type: ordered / continuous (tiers, time) takes a SINGLE-hue lightness ramp — `#1d3a6e → #2f5bb0 → #7d9bd0`; only genuinely unrelated categories get multiple hues, and those must lock to one lightness band. Line charts: solid = actual, gray dashed = plan. Rainbow palettes and high-saturation blocks read as a document that cannot be trusted.',
  },
  atelier: {
    tiers: '1280 `atl-page` (the working tier — one `atl-app` glass shell sits inside it) · 1440 `atl-page--wide` (**MUST when the shell carries the 244px rail plus a 4-column KPI row**) · there is no hero tier: this skill draws applications, and an application has no hero',
    color: 'Charts are built from ONE ramp — the coral→rose `--atl-grad` — over a neutral `--atl-track`. The track is not decoration: it is what turns a column into a gauge, and it is why a 31% bar still reads as "31 out of 100" rather than "short". Second hues are reserved for verdicts (`--atl-up` / `--atl-down` / `--atl-warn`) and never for series. A rainbow series palette is the generic-admin-template tell.',
  },
  primer: {
    tiers: '720 `primer-container--narrow` is for TEXT only — every explainer figure rides the full 1080 `primer-container` (≤14 labels) · 1280 `primer-container--wide` (**MUST when ≥16 labels or ≥3 cols**); a primer figure IS the section, never a sidebar',
    color: 'Thick-outline picture-book language: 3–4px rounded ink strokes + flat violet/yellow/green fills. Label budget is HALF the sibling skills — a figure that wants 20 labels must become two screens. One figure teaches exactly one idea; a decorative rainbow is the generic-infographic tell.',
  },
  relief: {
    tiers: '900 `relief-wrap relief-wrap--narrow` is for text only · 1180 `relief-wrap` (the working tier, ≤18 labels) · 1360 `relief-wrap relief-wrap--wide` (**MUST when ≥20 labels or ≥4 cols**); a figure too dense for 1360 is split, never shrunk below 9px',
    color: 'Depth is the legend, colour is not: raised = a thing that exists, sunken = a place you cannot reach / a condition / a groove. Block fill MUST equal the page ground — a separately filled block loses its relief. Links are sunken grooves with a paired drop-shadow. Colour is spent on the hot accent (badge, rail, the one block that must jump out) and the deep blocks; a figure coloured by category is the generic-diagram tell.',
  },
  'riso-brief': {
    tiers: '1240 `rb-wrap` is the working container (860 `rb-wrap rb-wrap--narrow` is for text only) · every figure is drawn twice, a wide drawing and a separately drawn narrow one for phones — a figure is never scaled down and never scrolls sideways on a phone',
    color: 'Colour is meaning, not category, and the default is grey: rice paper #F5F1E8 and pine-soot ink #22201C, low-saturation colours: indigo #3E5C76 = our side / verified · ochre #A8573A = said by the other side / newly heard / needs care · pale gamboge #EAD58F = still waiting for a decision / unconfirmed (a ground colour only) · mineral green #4E7D6A = accepted by both sides / settled (--rb-green). Only what the reader must look at is coloured; a figure coloured by category is the generic-chart tell. A figure is a chart type plus data, drawn by `assets/riso.js` and `assets/figs-*.js`; every number in it is computed from that data, never typed in. All type is Noto Sans SC and IBM Plex Mono: no serif, no script face, no hand-drawn jitter or paper texture. The dark theme has its own values (cobalt #7088FF, coral #FF6A4D, violet #A98BFF on #0C0D11); it is not an inversion.',
  },
};

function parseArgs(argv) {
  const out = { format: 'md' };
  for (const a of argv) {
    if (a.startsWith('--skill=')) out.skill = a.split('=')[1];
    else if (a.startsWith('--page=')) out.page = a.split('=')[1];
    else if (a.startsWith('--format=')) out.format = a.split('=')[1];
    else if (a === '-h' || a === '--help') out.help = true;
  }
  return out;
}

// Robust structural-point extraction from a canonical.md. The old code only
// matched "### " headings; canonicals that use "## ", a numbered list, or no
// decisions section at all came out empty. Try, in order: ### → ## → "N." →
// []. The loop / json consumer gets the same list the markdown does.
function extractStructuralPoints(mdBody) {
  const lines = mdBody.split('\n');
  const clean = (l) => l.replace(/^#+\s*/, '').replace(/^\s*\d+\.\s*/, '').trim();
  const byH3 = lines.filter((l) => l.startsWith('### ')).map(clean).filter(Boolean);
  if (byH3.length) return byH3.slice(0, 8);
  const byH2 = lines
    .filter((l) => /^##\s/.test(l) && !/reference|canonical\.md/i.test(l))
    .map(clean).filter(Boolean);
  if (byH2.length) return byH2.slice(0, 8);
  const byNum = lines.filter((l) => /^\s*\d+\.\s+\S/.test(l)).map(clean).filter(Boolean);
  if (byNum.length) return byNum.slice(0, 8);
  return [];
}

const HELP = `
sprint-contract.mjs — generate a contract for a new page

Usage:
  node skills/design-review/scripts/sprint-contract.mjs \\
    --skill=<anthropic|apple|ember|sage|glass|eclat|lectern|atelier|primer|relief|riso-brief> \\
    --page=<pricing|landing|docs-home|feature-deep|any-other-type> \\
    [--format=md|json]

Unknown page-types fall back to the nearest canonical (dashboard→docs-home,
form→pricing, article/blog→blog-index, otherwise landing) and the contract
is stamped LOW-CONFIDENCE — structural MUSTs become defaults.

Output: markdown to stdout by default (pipe into generator prompt or save).
--format=json emits the structured contract model so the design-loop /
self-evolution driver can read acceptance criteria without re-parsing prose.

Example:
  node skills/design-review/scripts/sprint-contract.mjs \\
    --skill=sage --page=landing      # contract prints to stdout
`;

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { console.log(HELP); return 0; }
  if (!VALID_SKILLS.includes(args.skill)) {
    console.error(`--skill must be one of: ${VALID_SKILLS.join(', ')}`);
    return 2;
  }
  if (!args.page) {
    console.error(`--page is required (known types: ${VALID_PAGES.join(', ')}; unknown types fall back to the nearest canonical)`);
    return 2;
  }

  const skill = args.skill;
  const page = args.page;

  // Resolve which canonical backs this contract. Three cases:
  //   1. page is a known type           → its own canonical, full confidence
  //   2. unknown, but canonical exists  → its own canonical, full confidence
  //      (covers blog-index / comparison / product-detail etc.)
  //   3. unknown, no canonical          → borrow via FALLBACK_MAP, LOW-CONFIDENCE
  const ownHtml = resolve(
    REPO_ROOT, `skills/${skill}-design/references/canonical/${page}.html`);
  const known = VALID_PAGES.includes(page) || await exists(ownHtml);
  const borrowedFrom = known ? null : await resolveFallback(skill, page);
  const structuralPage = borrowedFrom ?? page;
  if (borrowedFrom) {
    console.error(
      `note: page-type "${page}" has no canonical; borrowing structure from ` +
      `"${borrowedFrom}" (contract is stamped LOW-CONFIDENCE).`);
  }

  const canonicalHtml = `skills/${skill}-design/references/canonical/${structuralPage}.html`;
  const canonicalMd = `skills/${skill}-design/references/canonical/${structuralPage}.md`;

  // Confirm canonical exists (non-fatal if md missing; fatal if html missing).
  try { await stat(resolve(REPO_ROOT, canonicalHtml)); }
  catch { console.error(`canonical HTML not found: ${canonicalHtml}`); return 1; }
  let mdBody = '';
  try { mdBody = await readFile(resolve(REPO_ROOT, canonicalMd), 'utf-8'); }
  catch { mdBody = '(canonical.md not yet written for this page-type.)'; }

  const brand = BRAND[skill];
  const isPublic = true; // docs/ and canonical/ paths are always public per §G.
  const structuralPoints = extractStructuralPoints(mdBody);

  // The contract model — the single structured object both renderings derive
  // from. The JSON form is what the design-loop / self-evolution driver reads
  // so acceptance criteria are machine-comparable, not re-parsed from prose.
  const model = {
    skill,
    page,
    confidence: borrowedFrom ? 'low' : 'full',
    borrowedFrom: borrowedFrom ?? null,
    canonicalHtml,
    canonicalMd,
    structuralPoints,
    diagram: DIAGRAM[skill],
    brand,
    bilingual: isPublic,
    selfRegressionMin: 88,
    // The gate model is defined ONCE, in skills/design-review/SKILL.md's
    // 「检查模型」 section (machine-readable `gate-model:` marker). This mirrors
    // it: four mechanical checks in run order, pixel-gate as the opt-in fifth,
    // and the LLM critic OUTSIDE the numbered mechanical run.
    gates: ['verify.py', 'visual-audit.mjs', 'axe-audit.mjs', 'screenshot.mjs'],
    optionalGates: ['pixel-gate.mjs'],
    tasteReview: 'design-critic',
  };

  if (args.format === 'json') {
    console.log(JSON.stringify(model, null, 2));
    return 0;
  }

  const contract = renderContract({ ...model, mdBody, isPublic });
  console.log(contract);
  return 0;
}

function renderContract({ skill, page, canonicalHtml, canonicalMd, brand, mdBody, isPublic, borrowedFrom, structuralPoints }) {
  const lowConfidenceBanner = borrowedFrom ? `
> **LOW-CONFIDENCE: structure borrowed from ${borrowedFrom}; treat
> structural MUSTs as defaults, not law.** There is no canonical for
> "${page}" yet — §0/§1 below describe the nearest existing page-type
> (${borrowedFrom}). Adapt or discard its section layout freely where
> the content demands it. Everything else in this contract (diagram
> density §1b, brand §2, italic §3, cross-skill §4, bilingual §5,
> typography §6, color §7, gates §8) is generic and stays binding.
` : '';
  const structuralHeading = borrowedFrom
    ? `## 1. Structural DEFAULT (borrowed from ${borrowedFrom} — LOW-CONFIDENCE)`
    : '## 1. Structural MUST';
  const structuralIntro = borrowedFrom
    ? `These are extracted from the ${borrowedFrom} canonical.md "7 decisions"
section. They are starting points, not requirements — keep what fits
"${page}", replace what does not:`
    : `These are extracted from the canonical.md "7 decisions" section. Follow
the structure, adapt the content:`;
  return `# Sprint contract · ${skill}-design · ${page}${borrowedFrom ? ' (LOW-CONFIDENCE)' : ''}

> This contract tells you what MUST be true of the page you're about to
> generate. Read the canonical first. Then write. Then run the four
> mechanical gates. If you skip any step, the page will fail review and have
> to be redone — which is more work than following the contract.
${lowConfidenceBanner}
## 0. Files you MUST read before touching HTML

1. \`${canonicalHtml}\` — the reference implementation. ${borrowedFrom
    ? `The closest existing canonical to "${page}" (it is the ${borrowedFrom} page); read it for voice and craft, not as a structural spec.`
    : `This is the gold standard of a "${skill}-design ${page}" page.`}
2. \`${canonicalMd}\` — 6-8 design decisions behind the canonical (below).
3. \`skills/design-review/references/cross-skill-rules.md\` — A-K rules
   that apply to all skills.
4. \`skills/${skill}-design/references/dos-and-donts.md\` — skill-specific.

Do not skim. The canonical exists so you don't re-invent the voice.

${structuralHeading}

${structuralIntro}

${structuralPoints.length
    ? structuralPoints.map((p) => '- ' + p).join('\n')
    : '- (No structured decisions found in canonical.md — read the canonical HTML directly and mirror its section order and rhythm.)'}

## 1b. Diagram density + sizing MUST

Express with diagrams by default — do not wait to be asked. Any of these
content shapes deserves a visual; the right column is the DEFAULT genre,
a starting point — not a cage. Adapt structure, density and composition
to the actual content; merge, split or invent genres freely. What is
binding: the content gets a visual at all, and the craft gates below.

| Content shape | Required visual |
|---|---|
| Process / boot chain / data flow with ≥3 steps | flow or sequence diagram |
| Numeric comparison / statistics | stat callout or chart (never a prose list of numbers) |
| System structure / layers / dependencies | architecture diagram |
| Time evolution / versions / milestones | timeline |
| Product / UI description | window mock |
| Function control flow / error paths | function flowchart |
| Registers / bit fields / protocol frames | bit-field diagram |
| Chip / SoC / board structure | SoC block diagram |
| Bus / signal timing | waveform diagram |
| Build / packaging chain | build pipeline |
| Multi-core scheduling / preemption | scheduler timeline |
| >2 screens of continuous prose | ≥1 visual element (figure/stat/table/pull-quote) |

Kernel/embedded genres have ready templates in \`skills/<skill>-design/templates/diagrams/\`
and genre-specific craft in diagram-craft.md (anthropic §15 / apple §12). Start from the
template — it encodes the aesthetic and the known pitfalls — then reshape it around your
content. The contract binds craft quality (readability, color semantics, sizing), never
the diagram's shape.

Rhythm: ≥1 SVG/figure/stat per 1.5 screens (≈1300px). Machine gate
\`text-desert\` warns past 2600px without a visual (known-bugs 1.31).

**Size before you draw** (diagram-craft §8.1): estimate label count and
columns FIRST, then pick the container tier — ${DIAGRAM[skill].tiers}.
Never shrink fonts to fit; upgrade the tier or split the figure.
viewBox hugs content (≤24px margins — \`svg-letterbox\` warns below 72%
width-fill, known-bugs 1.28; \`dense-diagram-cramped\` warns at ≥20 labels
under 760px, known-bugs 1.29).

**Diagram color**: ${DIAGRAM[skill].color}

## 2. Brand-presence MUST (mechanical)

The ${skill}-design signature color "${brand.name}" (${brand.accent}) must
be **visibly present** in the top 1440×500 region of your rendered page
(≥ ${brand.minCoverage} pixel coverage after antialiasing).

**How to achieve it**: ${brand.howTo}.

visual-audit.mjs will compute coverage via pngjs and \`warn\` if below
threshold. The ${skill}-design page must pass this check.

## 3. Italic discipline (§J) MUST

Italic on display headings is forbidden as a default. Allowed:
- pull-quote \`<blockquote>\` (italic EARNED here)
- tier-card tagline (small 15-17px, italic EARNED as accent role)
- ONE \`<em>\` accent word per hero h1 or section h2

visual-audit.mjs counts display headings (h1/h2/h3 + .feat-title /
.tier-card__name / .section-title / .hero-headline / .ref-card__name /
.canon-card__title / .use-tile h3 / .faq-q / .tier-card__price-num) and
\`warn\` if more than 40% have \`font-style: italic\`.

## 4. Cross-skill smell (§K) MUST NOT

Do not use ANY of these in your ${skill}-design page:

- **Foreign fonts**: ${brand.forbiddenFonts.map(f => `\`${f}\``).join(', ')}
- **Foreign signature colors**: ${brand.forbiddenColors.map(c => `\`${c}\``).join(', ')}

visual-audit.mjs scans computed styles of all visible elements and
\`warn\` once per offending signature.

## 5. Bilingual (§G) MUST${isPublic ? ' (public-facing page)' : ''}

Any HTML under \`docs/\` or \`skills/<style>/references/canonical/\` is
public. Must support zh/en toggle:

- \`<html data-lang="en">\` initial.
- \`<style>\` block with \`html[data-lang="en"] .lang-zh { display:none }\`
  and \`html[data-lang="zh"] .lang-en { display:none }\`.
- \`.lang-toggle\` button in nav.
- Every user-facing text wrapped:
  \`<span class="lang-en">Hello</span><span class="lang-zh">你好</span>\`.
- \`<script>\` at end of body handling toggle + localStorage.

Use the existing canonical's toggle JS verbatim — no need to reinvent.

Chinese font stack (§H): use Noto Serif SC / Noto Sans SC. Apple skill is
the exception (PingFang SC native, Noto as fallback).

## 6. Typography MUST

Exactly match the type scale defined in \`${canonicalMd}\` "Typography
rules" table. If you need a size not in the table, round to the nearest
allowed size. Weights and font-styles are binding.

## 7. Color MUST

Use ONLY the palette defined in \`skills/${skill}-design/references/
design-tokens.md\` via CSS vars (\`var(--${skill}-*)\` or direct hex from
the palette). Never invent colors.

## 8. Before returning "done"

Run all four mechanical gates from repo root (the \`bin/design-review\`
wrapper does this):

\`\`\`bash
bin/design-review <path-to-your-new-page.html>
\`\`\`

If any gate produces an \`error\`, FIX before returning. If it produces
a \`warn\`, fix when possible — warnings are real signals.

The four mechanical gates, in run order:
1. \`verify.py\` — structural (placeholders, DOCTYPE, BEM, SVG balance,
   class usage, bilingual, container rules).
2. \`visual-audit.mjs\` — rendered (contrast, hero size, SVG tiny text on
   ALL figures, svg-letterbox, dense-diagram-cramped, diagram-monochrome,
   text-desert, overlap, h1 count, heading skip, a11y, hollow card,
   svg-same-colour, italic-overuse, cross-skill-smell, brand-presence).
3. \`axe-audit.mjs\` — accessibility (axe-core; blocking rules are
   color-contrast, link-name, aria-prohibited-attr, svg-img-alt).
4. \`screenshot.mjs\` — full-page screenshot (an artefact, not a verdict;
   what judges it is a human looking at it).

Outside the mechanical four: \`pixel-gate.mjs\` (\`--pixel\`) is an opt-in
fifth mechanical check against a committed baseline, and \`design-critic\`
is the LLM taste review (compares your page to the canonical and flags
taste mismatches). Neither is numbered among the four.

## 9. After returning: self-regression

Your new page, once accepted into the canonical library, must pass the
critic with ≥ 88 score. If the canonical-level bar is lowered to
accommodate a weaker page, the bar degrades for everyone. Hold yourself
to the level of \`${canonicalHtml}\`.

---

## Reference: canonical.md body

\`\`\`
${mdBody.trim()}
\`\`\`

---

Contract generated by \`sprint-contract.mjs\`. Generator reads this
before writing; critic reads this to know acceptance criteria.
`;
}

main().then((code) => process.exit(code));
