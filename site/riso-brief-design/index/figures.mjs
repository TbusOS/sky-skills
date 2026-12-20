// 展示页上的四张图:从图例库里按 id 取,不另写一份。
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '../../../skills/riso-brief-design/templates/src');
export const ALL = [];
for (const f of readdirSync(SRC).filter(f => f.endsWith('.mjs')).sort()) ALL.push(...(await import(pathToFileURL(join(SRC, f)).href)).default);

const PICK = ['rulers-four', 'hardness-quote', 'claims-yumu', 'switch-yumu', 'slips-week'];
export default PICK.map(id => { const f = ALL.find(x => x.id === id); if (!f) throw new Error('图例库里没有 ' + id); return f; });
