// 成品页里的引擎和 assets/ 是不是同一份:把源页重新拼一遍,和成品逐字节比。几秒钟,不开浏览器。
//   node check_engine_sync.mjs                       查本仓的 demo,再确认两个模板拼得起来
//   node check_engine_sync.mjs 源.html 成品.html     查你自己的页
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
const H = dirname(fileURLToPath(import.meta.url)), R = join(H, '../../..'), B = join(H, 'build_page.mjs'); let bad = 0;
const run = (...a) => { const r = spawnSync(process.execPath, [B, ...a], { encoding: 'utf8' }); process.stdout.write(r.stdout + r.stderr); if (r.status) bad++; return r.status === 0; };
if (process.argv[3]) run(process.argv[2], process.argv[3], '--check');
else {
  const s = join(R, 'site/hardware-3d/page.html'), d = join(R, 'demos/hardware-3d/index.html'); if (existsSync(s) && existsSync(d)) run(s, d, '--check'); else console.log('本机没有 demo 源页(只装了 skill),跳过');
  for (const t of ['starter', 'station-page']) { const o = join(tmpdir(), `hw3d-${t}.html`); if (run(join(H, `../templates/${t}.html`), o) && /<!--use:/.test(readFileSync(o, 'utf8'))) { console.log(t + ' 里还有没拼进去的 use'); bad++; } } }
console.log(bad ? `不通过:${bad} 处` : '通过'); process.exit(bad ? 1 : 0);
