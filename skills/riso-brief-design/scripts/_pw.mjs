// riso-brief-design · _pw.mjs — 找到 playwright 并起一个浏览器。
// 仓库里 playwright 装在 skills/design-review/scripts/node_modules(见那边的说明);
// 用哪个浏览器由 PW_CHANNEL 定(design-review/scripts/_net.mjs 的 channelOptions),不设就是 Playwright 自带的 Chromium。
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export async function loadPlaywright() {
  try { return await import('playwright'); } catch { /* 再去 design-review 那边找 */ }
  try { return createRequire(join(HERE, '../../design-review/scripts/x.js'))('playwright'); }
  catch { console.error('找不到 playwright。在 skills/design-review/scripts 下装:npm install --no-save playwright axe-core pngjs'); process.exit(2); }
}
export async function launch() {
  const { chromium } = await loadPlaywright();
  const channel = (process.env.PW_CHANNEL || '').trim();
  return chromium.launch(channel ? { channel } : {});
}
