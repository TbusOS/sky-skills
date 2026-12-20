// coverage.mjs — canonical reference-library coverage tracker (component 02).
//
// The library is "done" only when the skill × page-type matrix is filled. The
// count drifted (roadmap said 27/40 while disk held 44) precisely because
// nothing mechanical tracked it. This script is that tracker: it prints the
// matrix, the per-skill totals against the target, and flags pages that exist
// on disk but are not yet committed (so "shipped" can't quietly mean
// "uncommitted on someone's machine").
//
// Usage:
//   node coverage.mjs                 print the full matrix + gaps + untracked
//   node coverage.mjs --skill=sage    one skill
//   node coverage.mjs --missing       list only the gaps (for a worklist)
//
// Exit: 0 always (reporting tool).

import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../../..');

// The target matrix. Marketing-site skills share a 10-type core; the rest each
// carry the page-types their own voice is actually for — a keynote skill has no
// "pricing" page and a board deck has no "landing", so the matrix is ragged by
// design, not incomplete.
//
// Every design skill on disk MUST appear here. A skill missing from this table
// is invisible to the tracker, which then reports "matrix complete" while real
// canonicals sit uncounted — exactly how 44/44 outlived the arrival of eclat
// and lectern (6 canonicals unseen). facts.mjs now gates that: TARGET keys are
// checked against skills/*-design/ on disk.
const CORE = ['landing', 'pricing', 'docs-home', 'feature-deep', 'comparison',
  'blog-index', 'product-detail', 'team', 'faq', 'changelog'];
const TARGET = {
  anthropic: CORE,
  apple: CORE,
  ember: CORE,
  sage: CORE,
  glass: ['landing', 'dashboard', 'data-report', 'diagram-gallery'],
  eclat: ['launch', 'pre-order', 'spec'],
  lectern: ['agenda', 'minutes', 'review'],
  // atelier draws applications, so its matrix is app SCREENS, not marketing
  // page-types: the console, a search/booking flow, a record, the settings
  // form nobody designs, and the sign-in nobody skips.
  // 'console' is the screen shape whose subject is a DIAGRAM — a topology you
  // can click, a pipeline carrying state. It is a page-type rather than a
  // variant of dashboard because its craft is different: selection, live
  // values, and a11y for an interactive graphic (diagram-craft.md §7).
  atelier: ['dashboard', 'booking', 'detail', 'settings', 'signin', 'console'],
  // primer explains things, so its page-types are EXPLAINER shapes rather than
  // marketing ones: "what X is", "what happens step by step", "how A differs
  // from B". A page-type here names a teaching order, not a sales stage.
  primer: ['concept', 'process', 'compare'],
  // relief draws DIAGRAMS, so its page-types are not marketing stages and not
  // teaching orders — they are what a diagram sheet can be ABOUT: the recipe
  // itself and the controls built from it, the general diagram shapes, and the
  // hardware ones. 'hardware' is its own type rather than more entries under
  // 'diagram' because those seven carry domain conventions (masters above the
  // bus, addresses growing upward) that a generic pipeline diagram does not.
  // 'platform' is split out from 'hardware' rather than folded into it because
  // the two answer different questions. 'hardware' is inside one chip — a
  // register, a clock branch, a bus. 'platform' is the board and the software
  // stack on it — which stage runs from which memory, which partition the
  // bootloader picks, how an interrupt number is translated twice on its way to
  // a handler. Same vocabulary, different subject, and a reader looking for one
  // should not have to scroll through the other.
  // 'code' joined in the same split as 'platform': hardware is inside a chip,
  // platform is the board and the stack on it, code is the software's own shape
  // — a stack, a call graph, which files are yours, what may sleep, who waits
  // on whom. Three subjects, three pages, one vocabulary.
  // 'debug' and 'git' split off for the same reason 'platform' and 'code' did:
  // 'code' is the software's shape, 'debug' is what you open while a failure is
  // still on screen, and 'git' is the repository's shape. Different questions,
  // so different pages — a reader looking for one should not scroll the others.
  relief: ['controls', 'diagram', 'hardware', 'platform', 'code', 'struct', 'debug', 'git'],
  // graphite fixes a MATERIAL (paper, graphite line, coloured pencil, hand
  // lettering, stroke-by-stroke drawing), not page shapes — the same stance
  // anthropic-design took on 2026-10-07. Its references are 27 generated
  // figures (templates/figures) and four generated showcase pages, so there is
  // no canonical page-type to count. Empty on purpose, not forgotten.
  graphite: [],
  // riso-brief draws SUMMARY pages, so its page-types are kinds of summary: one
  // that compares several suppliers, the minutes of one meeting, and a stage
  // report. Research / interview summaries reuse the same blocks and get a
  // canonical when one is written. The key is quoted because of the hyphen;
  // facts.mjs reads quoted and bare keys alike.
  'riso-brief': ['supplier-compare', 'meeting-minutes', 'stage-report'],
};

function parseArgs(argv) {
  const out = {};
  for (const a of argv) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
    else if (a.startsWith('--')) out[a.slice(2)] = true;
  }
  return out;
}

async function presentPages(skill) {
  const dir = resolve(REPO_ROOT, `skills/${skill}-design/references/canonical`);
  if (!existsSync(dir)) return [];
  const files = await readdir(dir);
  return files.filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')).sort();
}

// Git-tracked set (committed). On-disk-but-not-here = untracked / uncommitted.
function trackedSet() {
  try {
    const out = execFileSync('git', ['-C', REPO_ROOT, 'ls-files', 'skills/*/references/canonical/*.html'],
      { encoding: 'utf-8', maxBuffer: 16 * 1024 * 1024 });
    return new Set(out.split('\n').filter(Boolean));
  } catch {
    return null; // not a git repo / git unavailable
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const skills = args.skill ? [args.skill] : Object.keys(TARGET);
  const tracked = trackedSet();

  let totalTarget = 0, totalPresent = 0, totalUntracked = 0;
  const missingAll = [];

  for (const skill of skills) {
    if (!TARGET[skill]) { console.error(`unknown skill: ${skill}`); continue; }
    const target = TARGET[skill];
    const present = await presentPages(skill);
    const presentSet = new Set(present);
    const missing = target.filter((p) => !presentSet.has(p));
    const extra = present.filter((p) => !target.includes(p));
    totalTarget += target.length;
    totalPresent += target.filter((p) => presentSet.has(p)).length;

    const untracked = tracked
      ? present.filter((p) => !tracked.has(`skills/${skill}-design/references/canonical/${p}.html`))
      : [];
    totalUntracked += untracked.length;
    missing.forEach((p) => missingAll.push(`${skill}/${p}`));

    if (args.missing) continue;
    const have = target.length - missing.length;
    console.log(`${skill.padEnd(10)} ${have}/${target.length}` +
      (missing.length ? `   missing: ${missing.join(', ')}` : '   ✓ complete') +
      (extra.length ? `\n           extra (off-matrix): ${extra.join(', ')}` : '') +
      (untracked.length ? `\n           ⚠ uncommitted: ${untracked.join(', ')}` : ''));
  }

  if (args.missing) {
    console.log(missingAll.length ? missingAll.join('\n') : '(no gaps — matrix complete)');
    return 0;
  }

  console.log('─'.repeat(56));
  console.log(`TOTAL ${totalPresent}/${totalTarget} canonical page-types present` +
    (totalUntracked ? `  ·  ${totalUntracked} on disk but UNCOMMITTED` : '') +
    (missingAll.length ? `  ·  ${missingAll.length} gap(s)` : '  ·  matrix complete'));
  if (totalUntracked) {
    console.log('  (uncommitted pages are not "shipped" — git add them or remove them)');
  }
  return 0;
}

main().then((c) => process.exit(c));
