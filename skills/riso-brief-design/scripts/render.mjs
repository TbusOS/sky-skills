// riso-brief-design · render.mjs — 把「页面内容 + 图数据 + 一份数」拼成一页 Riso Brief。
//
// 只管拼,不读盘:build_summary.mjs(单文件总结页)和 build.mjs(仓里的示范页)都调它。
// 页面内容和画风无关(字段见 references/page-format.md);图是 riso.js 的图型规格。
//
// 同一个数只写一处:数放在 data.json,文字里用 {=路径} 取,图用 {"$data":"路径"} 取,
// 图算出来的数用 {=fig.图id.名字} 取(图自己的标题和图注里写 {=f.名字})。条数(待办几条、没人领的几条)由这里数。
//
// 文字里能用的记号:
//   {=式子|格式}      从数据里取数。式子可以是路径,也可以带加减乘除;格式:默认千分位整数,1 / 2 = 小数位,+ = 带正负号,raw = 原样,zh = 汉字条数
//   [[出处文字|档]]    出处进页边,正文只留一个小圆点编号。档:doc ours self relay infer open(省略 = doc)
//   {{标记}}          一个小标记带字,如 {{agree}};{{标记!}} 只要图形
//   **粗** ==划重点== `等宽` [文字](网址) [12:34:56](时间戳)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
export const Riso = require(join(HERE, '../assets/riso.js'));
const { GRADES, GRADE_ORDER, MARKS } = Riso;

// ── 中文标点:汉字旁的半角 , : ; ? ! 和含汉字的 ( ) 转成全角 ──
const CJK = '[\\u3400-\\u9fff\\u3000-\\u303f\\uff00-\\uffef]';
const NEAR = new RegExp(`(${CJK})([,:;?!])|([,:;?!])(${CJK})`, 'g');
const FULL = { ',': '，', ':': '：', ';': '；', '?': '？', '!': '！' };
export function zh(s) {
  if (typeof s !== 'string') return s;
  s = s.replace(new RegExp(`\\(([^()<>]*${CJK}[^()<>]*)\\)`, 'g'), '（$1）');
  for (let k = 0; k < 2; k++) s = s.replace(NEAR, (m, c1, p1, p2, c2) => c1 !== undefined ? c1 + FULL[p1] : FULL[p2] + c2);
  return s;
}
export function zhHtml(h) {
  let skip = 0;
  return h.split(/(<[^>]+>)/).map(part => {
    if (part.startsWith('<')) {
      if (/^<(style|script|code)\b/i.test(part)) skip++;
      else if (/^<\/(style|script|code)>/i.test(part)) skip--;
      return part.replace(/\b(aria-label|content|title|data-l)="([^"]*)"/g, (m, k, v) => `${k}="${zh(v)}"`);
    }
    if (skip) return part;
    part = zh(part);
    if (new RegExp(CJK).test(part)) part = part.replace(/^([,:;])/, m => FULL[m]).replace(/([,:;])(\s*)$/, (m, c, w) => FULL[c] + w);
    return part;
  }).join('');
}
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bi = (z, e) => `<span class="lang-zh">${z}</span><span class="lang-en">${e}</span>`;
const strip = s => String(s || '').replace(/\[\[(?:[^\]]|\](?!\]))*\]\]|\{\{[^}]*\}\}|[*=`|]/g, '');

// ── 取数:{=式子|格式} ──
// |zh:条数写成汉字(节标题「定了三条」)。2 写「两」(两条、两件);0 到 99 以外照旧印阿拉伯数字
const ZD = '零一二三四五六七八九';
export function zhNum(v) {
  if (!Number.isInteger(v) || v < 0 || v > 99) return Riso.fmt(v);
  if (v === 2) return '两';
  if (v < 10) return ZD[v];
  const t = Math.floor(v / 10), o = v % 10;
  return (t === 1 ? '' : ZD[t]) + '十' + (o ? ZD[o] : '');
}
const fmtVal = (v, f) => {
  if (typeof v !== 'number') return String(v);
  if (f === 'raw') return String(v);
  if (f === '+') return (v > 0 ? '+' : '') + Riso.fmt(v);
  if (f === 'abs') return Riso.fmt(Math.abs(v));
  if (/^\d$/.test(f || '')) return Riso.fmt(v, +f);
  if (f === 'zh') return zhNum(v);
  return Riso.fmt(v, Number.isInteger(v) ? 0 : 1);
};
// 日期:YYYY-MM-DD 印成「1 月 8 日」
const isoOk = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
export const mdDate = d => { if (!isoOk(d)) throw new Error(`日期要写成 2027-01-08 这样,写的是 ${JSON.stringify(d)}`); const [, m, dd] = d.split('-'); return `${+m} 月 ${+dd} 日`; };
const whenOf = r => r.when || (r.due ? mdDate(r.due) : '');
// 式子里能直接用的几个小函数
export const HELPERS = {
  sum: a => a.reduce((s, x) => s + x, 0), col: (rows, k) => rows.reduce((s, r) => s + r.values[k], 0),
  min: (...a) => Math.min(...a.flat()), max: (...a) => Math.max(...a.flat()), round: (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d,
  pct: (a, b, d = 0) => Math.round(a / b * 100 * 10 ** d) / 10 ** d, abs: Math.abs,
  // 两个日期(YYYY-MM-DD)之间隔几天
  days: (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5),
  // 待办按人排成 lanes 图要的样子:[{ who, tasks:[{ name, start, end, status }] }]。
  // 待办写在 data 里一处(id、what、short、who、start、due、status),清单、一分钟版、任务图都从它来。
  // 没有 start 或 due 的不编日期(图上画成「未排期」);没人领的(who 空)排在最后一行
  byWho: (todos, o = {}) => {
    const lanes = new Map();
    for (const t of todos) {
      if (o.open && t.status === 'done') continue;
      const k = t.who || null;
      if (!lanes.has(k)) lanes.set(k, []);
      const task = { name: t.short || t.what };
      if (t.start && t.due) { task.start = t.start; task.end = t.due; }
      if (t.status) task.status = t.status;
      lanes.get(k).push(task);
    }
    const out = [...lanes].filter(([k]) => k).map(([who, tasks]) => ({ who, tasks }));
    if (lanes.has(null)) out.push({ who: null, tasks: lanes.get(null) });
    return out;
  },
  // 日期加减天数,返回 YYYY-MM-DD;md(日期) 印成「4 月 12 日」
  addDays: (a, n) => { mdDate(a); return new Date(Date.parse(a + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); },
  md: d => mdDate(d),
};
// 算一个式子。式子是页面作者自己写的 JS 表达式,只对自己的内容用
export function calc(expr, scope, where) {
  try { return new Function('__h', '__s', `with(__h){with(__s){return (${expr});}}`)(HELPERS, scope); }
  catch (e) { throw new Error(`${where || ''} 里的式子 ${expr} 算不出来:${e.message}`); }
}
export function interp(s, scope, where) {
  if (typeof s !== 'string' || s.indexOf('{=') < 0) return s;
  return s.replace(/\{=([^}|]+)(?:\|([^}]+))?\}/g, (m, expr, f) => {
    const v = calc(expr, scope, where);
    if (v === undefined || v === null) throw new Error(`${where || ''} 里的 ${m} 没有值(数据里没有这一项)`);
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`${where || ''} 里的 ${m} 算出来是 ${v}(取不到值,或者除了 0)`);
    return fmtVal(v, f);
  });
}
// 把一棵内容树里所有字符串的 {=…} 都换掉
export function interpDeep(v, scope, where) {
  if (typeof v === 'string') return interp(v, scope, where);
  if (Array.isArray(v)) return v.map((x, i) => interpDeep(x, scope, `${where}[${i}]`));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, interpDeep(x, scope, `${where}.${k}`)]));
  return v;
}

// 把图规格画出来。title / caption 里的 {=f.x} 取这张图自己算出来的数
export function drawFigures(specs, opts = {}, scope = {}) {
  const figs = (specs || []).map((f, i) => {
    if (!f.id) throw new Error(`第 ${i + 1} 张图缺 id`);
    let fig;
    try { fig = Riso.chart(f.spec || f, opts.taste); } catch (e) { throw new Error(`图 ${f.id}:${e.message}`); }
    return { id: f.id, raw: f, fig, facts: fig.facts };
  });
  const figScope = Object.fromEntries(figs.map(f => [f.id.replace(/-/g, '_'), f.facts]));
  return figs.map(f => {
    const sc = { ...scope, fig: figScope, f: f.facts };
    const pick = v => typeof v === 'function' ? v(f.facts) : v && typeof v === 'object' ? v.zh : v;
    const title = interp(pick(f.raw.title) || '', sc, `图 ${f.id} 的 title`), caption = interp(pick(f.raw.caption ?? f.raw.desc) || '', sc, `图 ${f.id} 的 caption`);
    const unit = interp(pick(f.raw.unit) || '', sc, `图 ${f.id} 的 unit`);
    const taste = opts.taste ? JSON.stringify(opts.taste) : '';
    return { id: f.id, title, caption, unit, facts: f.facts, fig: f.fig, type: f.fig.type, grades: f.fig.grades || [],
      svg: zhHtml(Riso.pair(f.fig, { id: 'f-' + f.id, label: strip(`${title}。${caption}`), taste })) };
  });
}

// 标题里「数 + 空格 + 量词」的空格换成不换行空格:标题按 keep-all 只在空格和标点处断行,
// 数字两边按排版习惯留的空格也是断点,于是会断成「…3」/「个和记录对不上」。数前面的空格不动,还能在那里断
export const keepNum = s => typeof s === 'string' ? s.replace(/(\d)[ \t]+(?=[\u3400-\u9fff])/g, '$1\u00a0') : s;
// ── 一次渲染的上下文 ──
// 出处的档写错了直接报错:以前 [[某人说的|oral]] 悄悄算成 doc,首屏那条「有多硬」就虚高了
export function gradeOf(g, where) {
  if (g == null || g === '') return 'doc';
  if (!GRADES[g]) throw new Error(`${where || ''}出处的档写的是「${g}」,能用的:${GRADE_ORDER.map(k => `${k}(${GRADES[k].zh})`).join('、')}`);
  return g;
}
function makeCtx(figs) {
  const used = new Set(), grades = {}, seen = new Set(), figById = new Map(figs.map(f => [f.id, f]));
  let n = 0;
  const mk = (kind, o = {}) => { used.add(kind); return Riso.mark(kind, o); };
  const chip = (g, inner = '', attrs = '') => `<span class="rb-ref" data-g="${g}"${attrs}>${inner}</span>`;
  // 首屏「这一页的话有多硬」数的是出处:同一条出处(档 + 原文一样)在几处被引用,只算一次;
  // 正文、画像、图(assay、hardness、claims、coverage、sensitivity 里的分级)都算
  const count = (g, key) => { if (key != null) { const k = g + '\u0001' + String(key).replace(/\s+/g, ''); if (seen.has(k)) return; seen.add(k); } grades[g] = (grades[g] || 0) + 1; };
  const figGrades = f => (f.grades || []).forEach((g, i) => count(g, `fig:${f.id}:${i}`));
  // 出处:正文里一个小圆点编号(样子就是分级),出处进页边;窄屏点它在段落下面展开
  let inNote = 0;
  const src = (text, grade, tail = '') => {
    const g = gradeOf(grade); n++; count(g, text);
    inNote++; const body = inline(text); inNote--;
    return `\u2060<button type="button" class="rb-ref" data-g="${g}" data-src aria-label="出处 ${n}:${GRADES[g].zh}" aria-controls="sn-${n}" aria-expanded="false">${n}</button>${tail}` +
      `<span class="rb-sn" id="sn-${n}" role="note">${chip(g, n)}<span class="g">${bi(GRADES[g].zh, GRADES[g].en)}</span>${body}</span>`;
  };
  function inline(s) {
    if (s == null) return '';
    s = String(s);
    s = s.replace(/\[\[((?:[^\]|]|\](?!\]))+?)(?:\|([^\]|]*))?\]\]([，。；：、！？）」』]?)/g, (m, t, g, tail) => src(t, g, tail));
    s = s.replace(/\{\{([a-z]+)(!)?\}\}/g, (m, k, bare) => MARKS[k] ? mk(k, bare ? { bare: true } : {}) : m);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/==([^=]+)==/g, '<span class="rb-hl">$1</span>').replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+|#[^)\s]+|\.{1,2}\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
    // 录音时间戳只是「在录音哪个位置」,不是一处出处的档:不计数。要分档就写 [[录音 00:41:05|self]]
    s = s.replace(/\[(\d{1,2}:\d{2}(?::\d{2})?)\]/g, (m, t) => `<span class="rb-ts">${t}</span>`);
    return s;
  }
  const figure = (id, cap) => {
    const f = figById.get(id);
    if (!f) throw new Error(`没有 id 为 ${id} 的图(图数据里有:${[...figById.keys()].join(' ') || '无'})`);
    const text = cap || f.caption;
    figGrades(f);
    return `<div class="rb-wide"><figure class="rb-figure" id="fig-${id}" data-type="${f.type}">${f.title ? `<h3 class="rb-fig-t">${title(f.title)}${f.unit ? `<span class="rb-fig-u">${inline(f.unit)}</span>` : ''}</h3>` : ''}${f.svg}${text ? `<figcaption><span class="rb-rd">${bi('怎么看', 'Read')}</span>${inline(text)}</figcaption>` : ''}</figure></div>`;
  };
  const title = s => inline(keepNum(s));
  return { used, grades, mk, chip, count, figGrades, src, inline, title, figure, figById, refs: () => n };
}

// ── 各种块 ──
const B = {};
// 块里的枚举字段写错了直接报错。以前 risks 的 level 写错报「Cannot read properties of undefined (reading '0')」,
// gates 的 status 写错悄悄当成「还没开始」
function oneOf(v, vals, where, optional) {
  if (v == null && optional) return v;
  if (!Object.prototype.hasOwnProperty.call(vals, v)) throw new Error(`${where} 写的是 ${JSON.stringify(v)},能用的值:${Object.entries(vals).map(([k, z]) => `${k}(${z})`).join('、')}`);
  return v;
}
const wide = s => `<div class="rb-wide">${s}</div>`;
const none = () => `<span class="none">${bi('未指定', 'Unassigned')}</span>`;
const ARROW = '<svg viewBox="0 0 40 14" aria-hidden="true" focusable="false"><path d="M1 7H32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M39 7L30 2V12Z" fill="currentColor"/></svg>';

B.p = (b, c) => `<p${b.lede ? ' class="rb-lede"' : ''}>${c.inline(b.text)}</p>`;
B.lede = (b, c) => `<p class="rb-lede">${c.inline(b.text)}</p>`;
B.h3 = (b, c) => `<h3>${c.title(b.text)}</h3>`;
B.html = b => b.html;
B.fig = (b, c) => c.figure(b.id, b.caption);
// 引原话:名字在上,原话原样
B.quote = (b, c) => (oneOf(b.side, { ours: '我方,引号印蓝', theirs: '对方,引号印赭石' }, '块 quote 的 side', true), `<blockquote class="rb-quote"${b.side ? ` data-side="${b.side}"` : ''}><span class="who">${c.inline(b.who)}${b.role ? `<span>${c.inline(b.role)}</span>` : ''}</span><p>${c.inline(b.text)}${b.src ? c.src(b.src, b.grade || 'doc') : ''}</p></blockquote>`);
// weak = 最弱的一步;note = 要记住的
B.callout = (b, c) => `<div class="rb-callout" data-k="${b.kind === 'note' ? 'note' : 'weak'}"><h3>${c.title(b.title || (b.kind === 'note' ? '要记住' : '最弱的一步'))}</h3>${[].concat(b.text || []).map(t => `<p>${c.inline(t)}</p>`).join('')}</div>`;
B.weak = (b, c) => B.callout({ ...b, kind: 'weak' }, c);
B.note = (b, c) => B.callout({ ...b, kind: 'note' }, c);
B.list = (b, c) => {
  if (!b.kind || b.kind === 'ul' || b.kind === 'ol') return `<${b.kind || 'ul'}>${b.items.map(i => `<li>${c.inline(typeof i === 'string' ? i : i.t)}</li>`).join('')}</${b.kind || 'ul'}>`;
  return `<ul class="rb-list" data-k="${b.kind}">${b.items.map(i => typeof i === 'string' ? `<li><span>${c.inline(i)}</span></li>` : `<li><span><b>${c.inline(i.t)}</b>${i.why ? `<span class="why">${c.inline(i.why)}</span>` : ''}</span></li>`).join('')}</ul>`;
};
B.notdone = (b, c) => B.list({ ...b, kind: 'notdone' }, c);
B.sources = (b, c) => `<ol class="rb-src">${b.items.map(i => `<li>${c.inline(i)}</li>`).join('')}</ol>`;
// 表:head 里写 {t, n:true} 表示这一列是数(右对齐);rows 里一行可以是数组,也可以是 {cells, pick, warn}
B.table = (b, c) => {
  const head = b.head.map(h => typeof h === 'string' ? { t: h } : h);
  const rows = b.rows.map(r => {
    const cells = r.cells || r;
    return `<tr${r.pick ? ' class="is-pick"' : r.warn ? ' class="is-warn"' : ''}>${cells.map((v, i) => {
      const sub = v && typeof v === 'object' ? v.sub : null, t = v && typeof v === 'object' ? v.t : v;
      const body = c.inline(t == null ? '—' : t) + (sub ? `<span class="sub">${c.inline(sub)}</span>` : '');
      return i === 0 ? `<th scope="row">${body}</th>` : `<td${head[i].n ? ' class="n"' : ''} data-l="${esc(strip(head[i].t))}"><span>${body}</span></td>`;
    }).join('')}</tr>`;
  });
  return wide(`<table class="rb-tbl${b.cards === false ? '' : ' is-cards'}"><thead><tr>${head.map(h => `<th scope="col"${h.n ? ' class="n"' : ''}>${c.inline(h.t)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>${b.note ? `<p class="rb-tbl-note">${c.inline(b.note)}</p>` : ''}`);
};
// 一分钟版:定了什么 / 谁做什么 / 还没讲通
// 待办的每一行(所有 todos 块里的,按出现顺序)
const allTodos = page => (page.sections || []).flatMap(s => (s.blocks || []).filter(b => b && b.type === 'todos').flatMap(b => b.rows || []));
const todoLine = r => (r.due ? mdDate(r.due) + '前' : r.when ? r.when + ',' : '') + (r.what || '');
B.three = (b, c, page, T) => {
  const S = b.summary || page.summary || {};
  // 「谁做什么」一栏:写 { "pick": ["id", …] } 从待办里按 id 挑,小字照实际挑法写(前 M 条 / 挑了 M 条);
  // 直接写数组的,小字只说列了几条,不说「前几条」
  let todo = S.todo || [], sub;
  const open = allTodos(page).filter(r => r.status !== 'done');
  if (todo && !Array.isArray(todo) && Array.isArray(todo.pick)) {
    const all = allTodos(page), byId = new Map(all.filter(r => r.id).map(r => [r.id, r]));
    const rows = todo.pick.map(id => { const r = byId.get(id); if (!r) throw new Error(`一分钟版 summary.todo.pick 里的「${id}」在待办里没有(待办的 id:${[...byId.keys()].join('、') || '无'})`); return r; });
    todo = rows.map(r => ({ h: r.who || '没人领', t: todoLine(r) }));
    const first = open.slice(0, rows.length).every((r, i) => r === rows[i]);
    sub = rows.length === open.length && first ? `${open.length} 条待办` : first ? `${open.length} 条待办里的前 ${rows.length} 条` : `${open.length} 条待办里挑了 ${rows.length} 条`;
  } else sub = `列了 ${todo.length} 条` + (open.length ? `,共 ${open.length} 条待办` : '');
  const col = (title, items, cnt, ink) => `<div data-c="${ink}"><h3>${title}<span>${cnt}</span></h3><ol>${(items || []).map(i => `<li>${i.mark ? c.mk(i.mark, { bare: true }) : '<span></span>'}<span><b>${c.inline(i.h)}</b>${i.t ? '：' + c.inline(i.t) : ''}</span></li>`).join('')}</ol></div>`;
  const parts = (arr, order) => order.map(k => [k, (arr || []).filter(i => i.mark === k).length]).filter(x => x[1]).map(([k, v]) => `${MARKS[k].zh} ${v}`).join(' · ');
  return wide(`<div class="rb-three">${col(bi('定了什么', 'Settled'), S.settled, parts(S.settled, ['agree', 'lean']), 'g')}${col(bi('谁做什么', 'Who does what'), todo, sub, 'b')}${col(bi('还没讲通', 'Still open'), S.open, parts(S.open, ['split', 'open']), 'y')}</div>`);
};
// 要你定的事(展开):已有的 → 新听到的 → 建议。没人定之前建议只印淡黄加黑框,定了才印实绿
// labels:三栏的小标题可以换(默认 已有的 / 新听到的 / 建议 / 不定会怎样)
B.decide = (b, c, page) => {
  const L = { ...(page.decideLabels || {}), ...(b.labels || {}) }, lab = (k, zhT, enT) => L[k] ? c.inline(L[k]) : bi(zhT, enT);
  // 已定的写谁定的(who);adviser 只是提建议的人,不拿它当拍板人
  const head = d => d.decided ? `${bi('已定', 'Decided')}${d.who ? ' · ' + c.inline(d.who) : ''}` : `${d.who ? c.inline(d.who) + ' ' + bi('定', 'decides') : bi('谁定没写', 'No owner')}${d.by ? ' · ' + c.inline(d.by) + ' ' + bi('前', '') : ''}`;
  const advHead = d => d.decided ? `${bi('定了', 'Decided')}${d.who ? ' · ' + c.inline(d.who) : ''}` : `${lab('advice', '建议', 'Advice')}${d.adviser ? ' · ' + c.inline(d.adviser) + ' ' + bi('提', '') : ''}`;
  return wide(`<div class="rb-decide">${(b.items || page.decide || []).map((d, i) => `<article class="rb-dc" id="decide-${i + 1}"><div class="rb-dc-n" aria-hidden="true">${i + 1}</div><div><div class="rb-dc-h"><h3>${c.title(d.title)}</h3><span class="who">${head(d)}</span></div><div class="rb-dc-flow"><div class="had"><em>${lab('had', '已有的', 'What we had')}</em>${c.inline(d.had)}</div><div class="heard"><em>${lab('heard', '新听到的', 'What we heard')}</em>${c.inline(d.heard)}</div><div class="adv${d.decided ? ' is-set' : ''}"><em>${advHead(d)}</em>${c.inline(d.advice)}${d.ifnot ? `<span class="ifnot">${lab('ifnot', '不定会怎样', 'If left open')}：${c.inline(d.ifnot)}</span>` : ''}</div></div></div></article>`).join('')}</div>`);
};
B.flips = (b, c) => wide(`<ul class="rb-flips">${b.rows.map(r => `<li><div class="if"><em>${bi('如果', 'If')}</em>${c.inline(r.if)}</div><div class="arr">${ARROW}</div><div class="then"><em>${bi('那么', 'Then')}</em>${c.inline(r.then)}</div>${r.by ? `<span class="by">${c.inline(r.by)}</span>` : '<span></span>'}</li>`).join('')}</ul>`);
const GATE = { done: ['done', '过了', 'Passed'], doing: ['doing', '在验', 'In progress'], todo: ['todo', '还没开始', 'Not started'], open: ['none', '没人领', 'Unassigned'] };
B.gates = (b, c) => wide(`<ol class="rb-gates">${b.rows.map((r, i) => { const g = GATE[oneOf(r.status, { done: '过了', doing: '在验', todo: '还没开始', open: '没人领' }, `块 gates 的 rows[${i}].status`, true) || 'todo']; return `<li data-s="${r.status || 'todo'}"><span class="st">${c.mk(g[0], { bare: true })}${bi(g[1], g[2])}${r.by ? ' · ' + c.inline(r.by) : ''}</span><b>${c.inline(r.name)}</b>${r.pass ? `${bi('怎么算过', 'Passes when')}：${c.inline(r.pass)}` : ''}</li>`; }).join('')}</ol>`);
// 待办:没人领或没日期的那一行垫黄
B.todos = (b, c) => wide(`<ul class="rb-todos">${b.rows.map((r, i) => { const s = oneOf(r.status, { done: '做完了', doing: '在做', todo: '还没开始' }, `块 todos 的 rows[${i}].status`, true) || 'todo', w = whenOf(r), warn = s !== 'done' && (!r.who || !w); return `<li data-s="${s}"${warn ? ' class="is-warn"' : ''}>${c.mk(warn && s === 'todo' ? 'none' : s, { bare: true })}<span class="what">${c.inline(r.what)}${r.note ? `<span class="sub">${c.inline(r.note)}</span>` : ''}</span><span class="who">${r.who ? c.inline(r.who) : none()}</span><span class="when">${w ? c.inline(w) : none()}</span></li>`; }).join('')}</ul>${b.note ? `<p class="rb-tbl-note">${c.inline(b.note)}</p>` : ''}`);
const LV = { high: ['高', 'High', 0], mid: ['中', 'Mid', 1], low: ['低', 'Low', 2] };
B.risks = (b, c) => wide(`<ul class="rb-risks">${b.rows.map((r, i) => oneOf(r.level, { high: '高', mid: '中', low: '低' }, `块 risks 的 rows[${i}].level`) && r).sort((x, y) => LV[x.level][2] - LV[y.level][2]).map(r => `<li data-l="${r.level}"><span class="lv"><i></i><i></i><i></i><span>${bi(LV[r.level][0], LV[r.level][1])}</span></span><div><b>${c.inline(r.name)}</b><span class="d">${c.inline(r.desc || '')}</span></div><span class="cost">${r.cost != null ? c.inline(String(r.cost)) : ''}${r.costNote ? `<small>${c.inline(r.costNote)}</small>` : ''}</span></li>`).join('')}</ul>`);
// 公司画像:一句结论 + 六格(工商 / 规模 / 工厂 / 能力 / 客户 / 风险)。每条后面的小圆点是出处分级,鼠标停上去看出处
B.profile = (b, c) => {
  const tally = {};
  const panels = b.panels.map(p => {
    const rows = (p.rows || []).map(r => {
      const [k, v, g, s] = Array.isArray(r) ? r : [r.k, r.v, r.g, r.src], gg = g == null || g === '' ? 'open' : gradeOf(g, `画像「${strip(p.h)}」的「${strip(k)}」:`);
      c.count(gg, `pf:${k}:${v}:${s}`); tally[gg] = (tally[gg] || 0) + 1;
      // 值是空的分两种:null = 还没查;false = 查了,没有记录。以前一律印「没查到」,分不出没去查和查了没有
      const na = v === null || v === false;
      return `<div><dt>${c.inline(k)}</dt><dd${na ? ' class="na"' : ''}>${v === null ? bi('还没查', 'Not checked') : v === false ? bi('查了,没有', 'Checked: none') : c.inline(v)}</dd>${c.chip(gg, '', ` data-src role="img" aria-label="${GRADES[gg].zh}${s ? ':' + esc(strip(s)) : ''}" title="${GRADES[gg].zh}${s ? ' · ' + esc(strip(s)) : ''}"`)}</div>`;
    }).join('');
    const f = p.fig ? c.figById.get(p.fig) : null;
    if (p.fig && !f) throw new Error(`画像里引用的图 ${p.fig} 不存在`);
    if (f) c.figGrades(f);
    return `<section class="rb-pf-p"><h4>${c.title(p.h)}<span>${(p.rows || []).length} ${bi('条', 'items')}</span></h4>${p.say ? `<p class="rb-pf-say"${p.c ? ` data-c="${p.c}"` : ''}>${c.inline(p.say)}</p>` : ''}${f ? `<div class="rb-pf-fig" id="fig-${f.id}" data-type="${f.type}">${f.svg}</div>` : ''}<dl>${rows}</dl></section>`;
  }).join('');
  const total = Object.values(tally).reduce((a, x) => a + x, 0), soft = GRADE_ORDER.filter(g => !GRADES[g].hard).reduce((a, g) => a + (tally[g] || 0), 0);
  return wide(`<div class="rb-profile"${b.id ? ` id="${b.id}"` : ''}><header class="rb-pf-h"><div><p class="rb-pf-name">${c.inline(b.name)}${b.sub ? ' · ' + c.inline(b.sub) : ''}</p><h3>${c.title(b.verdict)}</h3></div>${b.tags ? `<div class="rb-pf-tags">${b.tags.map(t => Array.isArray(t) ? `<span class="rb-chip" data-c="${t[1]}">${c.inline(t[0])}</span>` : `<span class="rb-chip">${c.inline(t)}</span>`).join('')}</div>` : ''}</header><div class="rb-pf-g">${panels}</div><footer class="rb-pf-f"><b>${total} ${bi('条信息', 'facts')}，${soft} ${bi('条还没有原件或到场的依据', 'not yet backed by a record or a visit')}</b>${GRADE_ORDER.filter(g => tally[g]).map(g => `<span>${c.chip(g)}${bi(GRADES[g].zh, GRADES[g].en)} ${tally[g]}</span>`).join('')}</footer></div>`);
};
export const BLOCKS = Object.keys(B);

function block(b, c, page, T) {
  if (typeof b === 'string') return B.p({ text: b }, c);
  const fn = B[b.type];
  if (!fn) throw new Error(`没有叫 ${b.type} 的块(有:${BLOCKS.join(' ')})`);
  return fn(b, c, page, T);
}

// 数条数:这些数首屏要用,不许手写
// 决策题三个数:decide 一共几件(含已定)、decided 已定、pending 还等人定。首屏黄块标题、条数、
// 构建命令的输出、正文里的 {=n.…} 都用这一组,不各算各的(以前黄块标题按待定算,命令行按全部算)
export function tally(page) {
  const S = page.summary || {}, D = page.decide || [], t = { decide: D.length, decided: D.filter(d => d.decided).length,
    settled: (S.settled || []).filter(i => i.mark !== 'lean').length, lean: (S.settled || []).filter(i => i.mark === 'lean').length, open: (S.open || []).length,
    split: (S.open || []).filter(i => i.mark === 'split').length, undecided: (S.open || []).filter(i => i.mark !== 'split').length,
    todos: 0, todosOpen: 0, unassigned: 0, done: 0, risks: 0, high: 0, mid: 0, low: 0, gates: 0, gatesDone: 0, flips: 0, sections: (page.sections || []).length };
  t.pending = t.decide - t.decided;
  for (const s of page.sections || []) for (const b of s.blocks || []) {
    const rows = Array.isArray(b.rows) ? b.rows : [];
    if (b.type === 'todos') { t.todos += rows.length; t.unassigned += rows.filter(r => r.status !== 'done' && (!r.who || !whenOf(r))).length; t.done += rows.filter(r => r.status === 'done').length; }
    if (b.type === 'risks') for (const k of ['high', 'mid', 'low']) t[k] += rows.filter(r => r.level === k).length;
    if (b.type === 'risks') t.risks += rows.length;
    if (b.type === 'gates') { t.gates += rows.length; t.gatesDone += rows.filter(r => r.status === 'done').length; }
    if (b.type === 'flips') t.flips += rows.length;
  }
  t.todosOpen = t.todos - t.done;
  return t;
}

const PT = '，。、；：！？,.;:!?';
const FULLW = { ',': '，', '.': '。', ';': '；', ':': '：', '!': '！', '?': '？' };
// 答案句里夹着 == 和 | 两种记号,汉字旁的半角标点先在这里换成全角(整页最后那一遍换不到记号旁边的)
const answerZh = s => String(s).replace(/(?<=[\u2e80-\u9fff](?:==)?|\]\])[,.;:!?](?!\d)/g, m => FULLW[m]);
// 答案句按 | 切成建议的换行段。先把 [[出处|档]] 整个护住再切:出处里的那个 | 不是换行处
// (以前直接切,[[报告|doc]] 被切成两半,出处坏掉,还多出一段)
export function answerSegs(s) {
  const keep = [], held = String(s).replace(/\[\[(?:[^\]]|\](?!\]))*\]\]/g, m => { keep.push(m); return `\u0002${keep.length - 1}\u0003`; });
  return held.split('|').map(seg => seg.replace(/\u0002(\d+)\u0003/g, (m, i) => keep[+i]));
}
function answerHtml(s, c) {
  return answerSegs(answerZh(s)).map(seg => `<span class="seg">${c.inline(keepNum(seg)).replace(/<span class="rb-hl">([^<]*)<\/span>/g, '<mark>$1</mark>')}</span>`).join('<wbr>');
}
// 答案句最长的一段有几个字宽(标点收紧过,按 0.6 个字算),留 4% 的余量
const segLen = s => Math.round(Math.max(...answerSegs(answerZh(s)).map(seg => { const a = [...strip(seg)]; return a.reduce((w, ch, i) => w + (PT.includes(ch) && i < a.length - 1 ? .6 : ch.charCodeAt(0) > 0x2e7f ? 1 : .58), 0); })) * 100) / 100;
function assayHtml(grades, total) {
  const ks = GRADE_ORDER.filter(g => grades[g]);
  if (!total) return { strip: '', block: '' };
  const strip = ks.map(g => `<i class="rb-g-${g}" style="flex:${grades[g]}"></i>`).join('');
  return { strip, block: `<div class="rb-assay" id="assay"><h2>${bi('这一页的话有多硬', 'How firm this page is')} · ${bi(`共 ${total} 处出处,同一处只算一次`, `${total} distinct sources`)}</h2><div class="rb-assay-bar" role="img" aria-label="${ks.map(g => GRADES[g].zh + ' ' + grades[g]).join(',')}">${strip}</div><ul>${ks.map(g => `<li><span class="rb-ref" data-g="${g}"></span>${bi(GRADES[g].zh, GRADES[g].en)}<b>${grades[g]}</b></li>`).join('')}</ul></div>` };
}

// 首屏的条数和那一行小字都链到页面上真有的那一节;没有那一类内容就不出那一项(A-s10)
const secWith = (page, type) => { for (const s of page.sections || []) if ((s.blocks || []).some(b => b && b.type === type)) return '#' + s.id; return null; };
function hero(page, c, T, assay) {
  const allSet = T.decide > 0 && T.pending === 0, state = page.final || allSet ? 'decided' : 'proposed';
  const S = page.summary, toThree = secWith(page, 'three'), toDecide = secWith(page, 'decide'), toTodo = secWith(page, 'todos');
  const counts = page.counts || [
    ...(S ? [{ value: T.settled, unit: '条', short: '已定', label: '已经定了' + (T.lean ? `,另有 <em>${T.lean} 条只是倾向</em>` : ''), to: toThree, c: 'g' }] : []),
    ...(T.decide ? [{ value: T.pending, unit: '件', short: '要你定', label: T.pending ? '要你定' + (T.decided ? `,已定 ${T.decided} 件` : '') : `要定的 ${T.decide} 件都定了`, to: toDecide || '#top' }] : []),
    ...(S ? [{ value: T.open, unit: '条', short: '还没讲通', label: '还没讲通' + (T.split ? `,其中 ${T.split} 条有分歧` : ''), to: toThree, c: 'c' }] : []),
    ...(T.todos ? [{ value: T.todosOpen, unit: '条', short: '待办', label: '待办' + (T.done ? `,另 ${T.done} 条做完了` : '') + (T.unassigned ? `,<em>${T.unassigned} 条没人领或没日期</em>` : ''), to: toTodo }] : []),
  ];
  const cell = (k, inner, cls = '') => k.to ? `<a href="${k.to}"${cls}${k.c ? ` data-c="${k.c}"` : ''}>${inner}</a>` : `<div${cls}${k.c ? ` data-c="${k.c}"` : ''}>${inner}</div>`;
  const num = k => typeof k.value === 'number' ? Riso.fmt(k.value) : esc(k.value);
  // 答案下面一行:和下面那排条数同一组数,桌面首屏 900 高以内就能看到(下面那排在 900 以外)
  const line = counts.length ? `<p class="rb-tally" aria-label="这一页的条数">${counts.map(k => cell(k, `${k.short ? esc(k.short) : c.inline(String(k.label).split(/[,，]/)[0])} <b>${num(k)}</b> ${esc(k.unit || '')}`)).join('<span class="sep" aria-hidden="true">·</span>')}</p>` : '';
  // 黄块只放还等人定的;已定的收成黄块下面一行一件的小字,不垫黄(黄 = 等人定)
  const D = (page.decide || []).map((d, i) => ({ d, i })), pend = D.filter(x => !x.d.decided), done = D.filter(x => x.d.decided);
  const href = i => toDecide ? ` href="#decide-${i + 1}"` : '';
  const who = d => [d.who ? c.inline(d.who) : '', d.by ? c.inline(d.by) + ' ' + bi('前', '') : ''].filter(Boolean).join(' · ');
  const item = ({ d, i }, set) => `<li${set ? ' class="is-set"' : ''}><i aria-hidden="true">${i + 1}</i><a${href(i)}><span class="t">${c.title(d.title)}</span><span class="a">${set ? bi('定了', 'Decided') : bi('建议', 'Advice')}：<b>${c.inline(d.short || d.advice)}</b></span></a>${set ? `<span class="d is-set">${bi('已定', 'Decided')}${d.who ? ' · ' + c.inline(d.who) : ''}</span>` : who(d) ? `<span class="d">${who(d)}</span>` : '<span></span>'}</li>`;
  const note = page.askNote || (allSet ? '' : T.decided ? `已定的 ${T.decided} 件列在下面;建议是整理人提的,还没人拍板。点进去看依据。` : '建议是整理人提的,还没人拍板。点进去看依据。');
  const box = T.decide ? `<aside class="rb-ask" data-state="${allSet ? 'decided' : 'proposed'}" aria-labelledby="ask-h"><h2 id="ask-h">${page.askTitle ? c.title(page.askTitle) : allSet ? bi(`${T.decide} 件事都定了`, `All ${T.decide} decided`) : bi(`要你定的 ${T.pending} 件事`, `${T.pending} decisions for you`)}</h2>${note ? `<p class="rb-ask-sub">${c.inline(note)}</p>` : ''}<ol>${(allSet ? done : pend).map(x => item(x, allSet)).join('')}</ol></aside>` : '';
  const setList = !allSet && done.length ? `<div class="rb-ask-set"><p class="rb-ask-set-h">${bi(`已经定了的 ${done.length} 件`, `${done.length} already decided`)}</p><ol>${done.map(({ d, i }) => `<li><span class="n" aria-hidden="true">${i + 1}</span><a${href(i)}><b>${c.title(d.title)}</b><span>${c.inline(d.short || d.advice)}</span></a><span class="d">${bi('已定', 'Decided')}${d.who ? ' · ' + c.inline(d.who) : ''}</span></li>`).join('')}</ol></div>` : '';
  return `<section class="rb-hero" id="top" data-state="${state}"><div class="rb-wrap">
  <h1 class="rb-q"><span class="rb-q-tag" aria-hidden="true">${bi('问', 'Q')}</span><span>${c.title(page.title)}</span></h1>
  ${page.answer ? `<p class="rb-answer" style="--rb-seg:${segLen(page.answer)}">${answerHtml(page.answer, c)}</p>` : ''}
  ${line}
  <div class="rb-hero-mid${box ? '' : ' no-ask'}">
    ${page.lead ? `<div class="rb-hm-lead"><p class="rb-lead">${c.inline(page.lead)}</p></div>` : ''}
    ${box ? `<div class="rb-hm-ask">${box}${setList}</div>` : ''}
    <div class="rb-hm-meta">
    ${page.meta && page.meta.length ? `<dl class="rb-meta">${page.meta.map(([k, v]) => `<dt>${c.inline(k)}</dt><dd>${c.inline(v)}</dd>`).join('')}</dl>` : ''}
    ${assay.block}
    </div>
  </div>
  ${counts.length ? `<nav class="rb-counts" style="--n:${counts.length}" aria-label="这一页有什么">${counts.map(k => cell(k, `<b>${num(k)}${k.unit ? `<small>${esc(k.unit)}</small>` : ''}</b><span>${c.inline(k.label)}</span>`)).join('')}</nav>` : ''}
  ${page.cut ? `<p class="rb-cut">${c.inline(page.cut)}</p>` : '<div class="rb-cut" aria-hidden="true"></div>'}
</div></section>`;
}

function legend(c) {
  // 进度那一组(勾、半格、空格)不进图例:待办表里它们旁边就是事项,不用解释
  const groups = Riso.MARK_GROUPS.filter(g => g[0] !== 'todo').map(([g, z, e]) => [bi(z, e), Object.keys(MARKS).filter(k => MARKS[k].g === g && c.used.has(k))]).filter(([, ks]) => ks.length);
  const gs = GRADE_ORDER.filter(g => c.grades[g]);
  if (!groups.length && !gs.length) return '';
  return `<div class="rb-legend" aria-label="本页用到的标记">${gs.length ? `<span><b>${bi('出处', 'Source')}</b>${gs.map(g => `<i><span class="rb-ref" data-g="${g}"></span>${bi(GRADES[g].zh, GRADES[g].en)}</i>`).join('')}</span>` : ''}${groups.map(([name, ks]) => `<span><b>${name}</b>${ks.map(k => `<i>${Riso.mark(k, { bare: true })}${bi(MARKS[k].zh, MARKS[k].en)}</i>`).join('')}</span>`).join('')}</div>`;
}

const BOOT = `try{var d=document.documentElement,t=localStorage.getItem('riso-brief-theme'),l=localStorage.getItem('riso-brief-lang');if(t)d.setAttribute('data-theme',t);if(l)d.setAttribute('data-lang',l)}catch(e){}`;
const ICON = { theme: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5Z" fill="currentColor"/></svg>' };

// page:页面内容(已经取过数);figs:drawFigures() 的结果;
// o: { css | cssHref, js, scripts[], fontLink, extraCss, selfDiff, taste, htmlAttrs }
//   css 是把样式写进页面(单文件);cssHref 是链到仓库里的 riso-brief.css(仓库里的示范页用,样式只有一份)
export function renderPage(page, figs, o) {
  const T = tally(page);
  // D6:还等人定的事没写谁定、哪天前,不拦构建,但要说出来
  const warnings = (page.decide || []).flatMap((d, i) => d.decided ? [] : [!d.who && `要你定的第 ${i + 1} 件没写 who(谁定)`, !d.by && `要你定的第 ${i + 1} 件没写 by(哪天前)`].filter(Boolean));
  const body = c => (page.sections || []).map((s, i) => `<section class="rb-sec" id="${s.id}">
  <header class="rb-sec-h"><p class="rb-sec-k"><span class="rb-sec-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${s.kicker ? c.inline(s.kicker) : ''}</p><h2>${c.title(s.title)}</h2></header>
  <div class="rb-body">
${(s.blocks || []).map(b => block(b, c, page, T)).join('\n')}${s.legend ? '\n<!--legend-->' : ''}
  </div>
</section>`).join('\n');
  // 先整页画一遍,数出每一档出处各有几处;再正式画(首屏的成色条要用这些数)
  const dry = makeCtx(figs); hero(page, dry, T, { strip: '', block: '' }); body(dry);
  const total = Object.values(dry.grades).reduce((a, x) => a + x, 0), assay = assayHtml(dry.grades, total);
  // 「这一页的话有多硬」放哪:hero 首屏(默认)· end 页尾 · off 不出。周报、日报这类进度页用 end:
  // 读者先要知道这段时间推了什么,出处统计放首屏会抢掉判断的位置(summary-writing 第 2 节)
  const where = page.firm || 'hero';
  if (!['hero', 'end', 'off'].includes(where)) throw new Error(`page.json 的 firm 只能是 hero / end / off,写的是 ${JSON.stringify(page.firm)}`);
  const heroAssay = where === 'hero' ? assay : { strip: assay.strip, block: '' };
  const endAssay = where === 'end' && assay.block ? `\n<section class="rb-sec rb-sec-assay" id="firm-tally"><div class="rb-body">${assay.block}</div></section>` : '';
  const c = makeCtx(figs), heroHtml = hero(page, c, T, heroAssay), secs = body(c).replace('<!--legend-->', () => legend(c)) + endAssay;
  const nav = (page.sections || []).filter(s => s.nav !== false).map((s, i) => ({ id: s.id, t: s.nav || s.title, n: String(i + 1).padStart(2, '0') }));
  const footer = [].concat(page.footer || []).map(f => `<p>${c.inline(f)}</p>`).join('\n  ');
  const taste = o.taste && Object.keys(o.taste).length ? ` data-taste='${JSON.stringify(o.taste)}'` : '';
  const html = `<!DOCTYPE html>
<html lang="${page.lang === 'en' ? 'en' : 'zh-CN'}" data-lang="${page.lang === 'en' ? 'en' : 'zh'}"${o.htmlAttrs || ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(strip(page.pageTitle || page.title || '总结'))}</title>
<meta name="description" content="${esc(strip(page.description || page.lead || ''))}">
<meta property="og:title" content="${esc(strip(page.pageTitle || page.title || '总结'))}">
<meta property="og:description" content="${esc(strip(page.description || page.lead || ''))}">
<script>${BOOT}</script>
${o.fontLink || ''}
${o.cssHref ? `<link rel="stylesheet" href="${o.cssHref}">` : `<style>
${o.css}
</style>`}${o.extraCss ? `
<style>
${o.extraCss}
</style>` : ''}
</head>
<body class="rb-page"${taste}>
<div class="rb-strip" aria-hidden="true">${where === 'off' ? '' : assay.strip}</div>
<header class="rb-top"><div class="rb-wrap rb-top-in">
  <a class="rb-brand" href="#top">RISO BRIEF</a>
  <p class="rb-crumb"><span>${esc(page.kind || '总结')}</span>${page.date ? `<span>${esc(page.date)}</span>` : ''}</p>
  <nav class="rb-topnav" aria-label="目录">${nav.map(x => `<a href="#${x.id}">${c.inline(x.t)}</a>`).join('')}</nav>
  <div class="rb-tools">${page.status ? `<span class="rb-status"${page.final ? ' data-s="final"' : ''}>${c.inline(page.status)}</span>` : ''}<button type="button" class="rb-tool lang-toggle" data-rb-lang aria-label="切换中文和英文界面">${bi('EN', '中')}</button><button type="button" class="rb-tool" data-rb-theme aria-label="切换深色和浅色">${ICON.theme}</button></div>
</div></header>
<main>
${heroHtml}
<div class="rb-wrap rb-main">
<nav class="rb-rail" aria-label="目录"><ol>${nav.map(x => `<li><a href="#${x.id}"><span>${x.n}</span>${c.inline(x.t)}</a></li>`).join('')}</ol></nav>
<div class="rb-secs">
${secs}
</div>
</div>
</main>
<footer class="rb-foot"><div class="rb-wrap">
  <div class="rb-strip" aria-hidden="true">${where === 'off' ? '' : assay.strip}</div>
  ${footer}
</div></footer>
${(o.scripts || []).map(s => `<script src="${s}"></script>`).join('\n')}
${o.js ? `<script>
${o.js}
</script>` : ''}
${o.selfDiff || ''}
</body>
</html>
`;
  return { html: zhHtml(html), tally: T, grades: c.grades, refs: c.refs(), warnings };
}
