// overprint-design · render.mjs — 把一份「页面内容 + 图数据」拼成套印风格的总结页 HTML。
//
// 这个文件只管拼,不读盘:build_summary.mjs(单文件总结页)和 build.mjs(仓里的示范页)都调它。
// 页面内容是一份和画风无关的数据(字段见 references/page-format.md),图是 plate.js 的图型规格。
//
// 文字里能用的几个记号(JSON 里没法写函数,所以用记号;page.mjs 里也可以直接调 h.src() 等):
//   [[出处文字|档]]    出处进页边,正文里只留一个小角标。档可省,取值见 plate.js 的 GLYPH(oral、self、infer …)
//   {{档}}            一个带字的小标记,如 {{consensus}};{{档!}} 只要图形
//   **粗** ==朱笔划线== `等宽` [文字](网址)
//   其余原样当 HTML。
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
export const Plate = require(join(HERE, '../assets/plate.js'));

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
      return part.replace(/\b(aria-label|content|title)="([^"]*)"/g, (m, k, v) => `${k}="${zh(v)}"`);
    }
    if (skip) return part;
    part = zh(part);
    if (new RegExp(CJK).test(part)) part = part.replace(/^([,:;])/, m => FULL[m]).replace(/([,:;])(\s*)$/, (m, c, w) => FULL[c] + w);
    return part;
  }).join('');
}
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const REG = '<svg class="op-reg op-svg" viewBox="0 0 34 34" aria-hidden="true" focusable="false" style="width:34px"><circle cx="13" cy="17" r="9" class="fa"/><circle cx="21" cy="17" r="9" class="fb"/><path d="M17 8.94A9 9 0 0 1 17 25.06A9 9 0 0 1 17 8.94Z" class="fab"/><path d="M17 1V33M1 17H33" class="sk fn" stroke-width="1"/></svg>';
const ARROW = '<svg class="op-svg" viewBox="0 0 44 20" width="44" height="20" aria-hidden="true" focusable="false" style="width:44px"><path d="M6 10H32" class="sk fn" stroke-width="2"/><path d="M38 10L29 4.5V15.5Z" class="fk"/></svg>';
const LEVEL_ORDER = { high: 0, mid: 1, low: 2 };

// ── 一次渲染的上下文:角标计数、用到了哪些标记 ──
function makeCtx(figs) {
  const used = new Set();
  let n = 0;
  const mk = (kind, o = {}) => { used.add(kind); return Plate.mark(kind, o); };
  // 出处:正文里一个角标,出处进页边(窄屏点角标展开)
  const src = (text, grade) => {
    n++;
    const g = grade && Plate.GLYPH[grade] ? mk(grade) : '';
    return `\u2060<button type="button" class="op-ref" aria-label="出处 ${n}" aria-controls="sn-${n}">${n}</button><span class="op-sn" id="sn-${n}" role="note"><b>${n}</b>${g}${inline(text)}</span>`;
  };
  const ts = t => `<span class="op-ts">[${t}]</span>`;
  function inline(s) {
    if (s == null) return '';
    s = String(s);
    s = s.replace(/\[\[([^\]|]+?)(?:\|([a-z]+))?\]\]/g, (m, t, g) => src(t, g));
    s = s.replace(/\{\{([a-z]+)(!)?\}\}/g, (m, k, bare) => Plate.GLYPH[k] ? mk(k, bare ? { bare: true } : {}) : m);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/==([^=]+)==/g, '<span class="op-hl">$1</span>').replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
    s = s.replace(/\[(\d{2}:\d{2}:\d{2})\](?!<\/span>)/g, (m, t) => ts(t));
    return s;
  }
  const figById = new Map(figs.map(f => [f.id, f]));
  const figure = (id, cap) => {
    const f = figById.get(id);
    if (!f) throw new Error(`没有 id 为 ${id} 的图(图数据里有:${[...figById.keys()].join(' ') || '无'})`);
    if (f.missing) return `<div class="op-wide"><div class="op-note"><em>这张图还没按新图法重画</em><p>${esc(f.title || id)}:旧页面的图是用石墨画法写的(draw(S, P)),套印风格要改成图型规格,写法见 references/page-format.md。</p></div></div>`;
    f.marks.forEach(k => used.add(k));
    const text = cap || f.desc || '';
    return `<div class="op-wide"><figure class="op-figure" id="fig-${id}">${f.title ? `<h4 class="op-fig-t">${inline(f.title)}</h4>` : ''}<div class="op-pan">${f.svg}</div><p class="op-swipe" aria-hidden="true">← 左右滑动看全图 →</p><figcaption><span class="rd">读图</span>${inline(text)}</figcaption></figure></div>`;
  };
  return { used, mk, src, ts, inline, figure, pill: (k, label) => mk(k, { pill: true, label }), count: () => n };
}

// 把图规格画成 SVG。规格里 type 是 plate.js 的图型;desc 可以是函数(拿 facts 写句子)。旧式 draw(S,P) 的图标成 missing
export function drawFigures(specs) {
  return (specs || []).map(f => {
    if (!f.id) throw new Error('图缺 id');
    if (typeof f.draw === 'function' && !f.spec && !f.type) return { id: f.id, title: f.title, missing: true };
    const spec = f.spec || f;
    const fig = Plate.chart(spec);
    let title = typeof f.title === 'function' ? f.title(fig.facts) : f.title;
    if (title && typeof title === 'object') title = title.zh;
    let desc = typeof f.desc === 'function' ? f.desc(fig.facts) : f.desc;
    if (desc && typeof desc === 'object') desc = desc.zh;
    const marks = [...fig.body.matchAll(/data-mark="([a-z]+)"/g)].map(m => m[1]);
    return { id: f.id, title, desc: desc || '', facts: fig.facts, fig, marks,
      svg: zhHtml(Plate.svg(fig, { id: 'f-' + f.id, label: `${title || ''} — ${desc || ''}`.replace(/^ — | — $/g, '') })) };
  });
}

// ── 各种块 ──
const B = {};
const wide = s => `<div class="op-wide">${s}</div>`;
const table = (head, rows, o = {}) => wide(`<div class="op-tblwrap${head.length >= 4 ? ' is-wide' : ''}"><table class="op-tbl"><thead><tr>${head.map(h => typeof h === 'string' ? `<th>${h}</th>` : `<th class="${h.cls || ''}">${h.t}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>${o.foot ? `<tfoot>${o.foot}</tfoot>` : ''}</table></div>${o.note ? `<p class="op-tbl-note">${o.note}</p>` : ''}`);
const sub = (c, s) => s ? `<span class="sub">${c.inline(s)}</span>` : '';

B.p = (b, c) => `<p${b.lede ? ' class="op-sec-lede"' : ''}>${c.inline(b.text)}</p>`;
B.h3 = (b, c) => `<h3>${c.inline(b.text)}</h3>`;
B.html = b => b.html;
B.fig = (b, c) => c.figure(b.id, b.caption);
// 引原话:人名在前,原话原样放进引号
B.quote = (b, c) => `<blockquote class="op-quote"${b.side ? ` data-side="${b.side}"` : ''}><span class="who">${c.inline(b.who)}${b.role ? `<span>${c.inline(b.role)}</span>` : ''}</span><p>「${c.inline(b.text.slice(0, -1))}<span class="op-nb">${c.inline(b.text.slice(-1))}」${b.src ? c.src(b.src, b.grade || 'orig') : ''}</span></p></blockquote>`;
B.note = (b, c) => `<div class="op-note"><em>${c.inline(b.title || '提醒')}</em>${[].concat(b.text || []).map(t => `<p>${c.inline(t)}</p>`).join('')}</div>`;
// 最弱的一步:哪个数最没把握,换个值结论变不变
B.weak = (b, c) => `<div class="op-weak"><em>${c.inline(b.title || '最弱的一步')}</em>${[].concat(b.text || []).map(t => `<p>${c.inline(t)}</p>`).join('')}</div>`;
B.list = (b, c) => {
  if (!b.kind || b.kind === 'ul' || b.kind === 'ol') return `<${b.kind || 'ul'}>${b.items.map(i => `<li>${c.inline(typeof i === 'string' ? i : i.t)}</li>`).join('')}</${b.kind || 'ul'}>`;
  return `<ul class="op-list" data-k="${b.kind}">${b.items.map(i => typeof i === 'string' ? `<li>${c.inline(i)}</li>` : `<li><b>${c.inline(i.t)}</b>${i.why ? `<span class="why">${c.inline(i.why)}</span>` : ''}</li>`).join('')}</ul>`;
};
B.notdone = (b, c) => B.list({ ...b, kind: 'notdone' }, c);
B.stop = (b, c) => B.list({ ...b, kind: 'stop' }, c);
B.gloss = (b, c) => `<dl class="op-gloss">${b.items.map(([t, d]) => `<dt>${c.inline(t)}</dt><dd>${c.inline(d)}</dd>`).join('')}</dl>`;
B.table = (b, c) => table(b.head.map(h => typeof h === 'string' ? c.inline(h) : { ...h, t: c.inline(h.t) }), b.rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${(r.cells || r).map((v, i) => { const col = (b.cols || [])[i] || {}; const tag = i === 0 && b.rowHead !== false ? 'th' : 'td'; return `<${tag}${col.cls ? ` class="${col.cls}"` : ''}>${c.inline(v)}</${tag}>`; }).join('')}</tr>`), { note: b.note && c.inline(b.note) });
// 谁主张什么
B.views = (b, c) => table(['话题', { t: c.inline(b.parties[0]), cls: 'ca' }, { t: c.inline(b.parties[1]), cls: 'cb' }, '落在哪'], b.rows.map(r => `<tr><th>${c.inline(r.topic)}</th><td>${c.inline(r.a)}</td><td>${c.inline(r.b)}</td><td class="c">${c.mk(r.mark)}${sub(c, r.need)}</td></tr>`), { note: b.note && c.inline(b.note) });
// 已有 | 新听到 | 建议
B.compare = (b, c) => table(['条目', { t: b.hadLabel || '已有的', cls: 'ca' }, { t: b.heardLabel || '新听到的', cls: 'cb' }, { t: b.adviceLabel || '建议', cls: 'cab' }], b.rows.map(r => `<tr><th>${c.inline(r.item)}</th><td class="ca">${c.inline(r.had)}</td><td class="cb">${c.inline(r.heard)}</td><td class="cab">${c.inline(r.advice)}</td></tr>`), { note: b.note && c.inline(b.note) });
// 多家用同一把尺子:格子是四档判断加一句事实
B.matrix = (b, c) => {
  const hasMust = b.rows.some(r => r.must != null);
  return table([b.rowLabel || '要求', ...b.cols.map(x => c.inline(x))], b.rows.map(r => `<tr><th>${hasMust ? c.mk(r.must ? 'must' : 'plus', { bare: true }) + ' ' : ''}${c.inline(r.name)}${sub(c, r.from)}</th>${r.cells.map(v => { const k = typeof v === 'string' ? v : v.k; return `<td>${c.pill(k)}${typeof v === 'object' && v.t ? sub(c, v.t) : ''}</td>`; }).join('')}</tr>`), { note: b.note && c.inline(b.note) });
};
// 硬要求清单:必须 / 加分,各写来源
B.reqs = (b, c) => table(['要求', '级别', '这条要求从哪来'], b.rows.map(r => `<tr><th>${c.inline(r.name)}</th><td class="c">${c.pill(r.level === 'plus' ? 'plus' : 'must')}</td><td>${c.inline(r.from)}</td></tr>`), { note: b.note && c.inline(b.note) });
B.flip = (b, c) => wide(`<ul class="op-flip">${b.rows.map(r => `<li><div class="if"><em>如果</em>${c.inline(r.if)}</div><div class="arr">${ARROW}</div><div class="then"${r.c === 'a' ? ' data-c="a"' : ''}><em>那么</em>${c.inline(r.then)}</div></li>`).join('')}</ul>`);
B.gates = (b, c) => wide(`<ol class="op-gates">${b.rows.map(r => `<li><b>${c.inline(r.name)}</b>${r.pass ? `<span class="pass">怎么算过:${c.inline(r.pass)}</span>` : ''}<span class="st">${c.mk(r.status || 'todo')}${r.by ? ` · ${c.inline(r.by)}` : ''}</span></li>`).join('')}</ol>`);
B.risks = (b, c) => {
  const rows = b.rows.slice().sort((x, y) => LEVEL_ORDER[x.level] - LEVEL_ORDER[y.level]);
  const hasCost = rows.some(r => r.cost != null);
  return table(['风险', '说明', ...(hasCost ? [{ t: b.costLabel || '每台多花', cls: 'n' }] : []), '等级'], rows.map(r => `<tr${r.level === 'high' ? ' class="warn"' : ''}><th>${c.inline(r.name)}</th><td>${c.inline(r.desc || '')}</td>${hasCost ? `<td class="n">${r.cost != null ? c.inline(String(r.cost)) : '—'}</td>` : ''}<td class="c">${c.pill(r.level)}</td></tr>`), { note: b.note && c.inline(b.note) });
};
// 待办:事项 | 谁负责 | 时间 | 状态。没说的写「未指定」,而且要显眼
B.todos = (b, c) => {
  const un = () => c.pill('unassigned');
  return table(['事项', '谁负责', '时间', '状态'], b.rows.map(r => `<tr${!r.who || !r.when ? ' class="warn"' : ''}><th>${c.inline(r.what)}${sub(c, r.note)}</th><td class="c">${r.who ? c.inline(r.who) : un()}</td><td class="c">${r.when ? c.inline(r.when) : un()}</td><td class="c">${c.mk(r.status || 'todo')}</td></tr>`), { note: b.note && c.inline(b.note) });
};
// 方案表:含「维持现状 / 先不做」,有「选错了能不能退回去」一列
B.options = (b, c) => table(['方案', '收益', '全周期成本', '风险', '选错了能退回去吗'], b.rows.map(r => `<tr${r.pick ? ' class="pick"' : ''}><th>${c.inline(r.name)}${r.pick ? sub(c, '推荐') : r.tag ? sub(c, r.tag) : ''}</th><td>${c.inline(r.gain || '—')}</td><td>${c.inline(r.cost || '—')}</td><td>${c.inline(r.risk || '—')}</td><td>${c.inline(r.back || '—')}</td></tr>`), { note: b.note && c.inline(b.note) });
// 看别人的东西固定四步
B.four = (b, c) => wide(`<div class="op-four">${b.items.map(i => `<div><h4>${c.inline(i.h)}</h4>${i.text ? `<p>${c.inline(i.text)}</p>` : ''}${i.items ? `<ul>${i.items.map(x => `<li>${c.inline(x)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`);
// 一笔账:每行的数带「有多硬」的标记,合计由这里算
B.bom = (b, c) => {
  const total = b.rows.reduce((a, r) => a + (r.value || 0), 0), d = b.digits || 0;
  return table(['项目', { t: (b.valueLabel || '金额') + (b.unit ? `(${b.unit})` : ''), cls: 'n' }, '这个数怎么来的', '说明'], b.rows.map(r => `<tr><th>${c.inline(r.name)}</th><td class="n">${Plate.fmt(r.value, d)}</td><td class="c">${c.mk(r.src)}</td><td>${c.inline(r.note || '')}</td></tr>`),
    { foot: `<tr><th>合计</th><td class="n">${Plate.fmt(total, d)}</td><td colspan="2"></td></tr>`, note: b.note && c.inline(b.note) });
};
// 访谈:带去的假设逐条看
B.hypos = (b, c) => table(['带去的假设', '结果', '原话', '把握'], b.rows.map(r => `<tr><th>${c.inline(r.h)}</th><td class="c">${c.mk(r.result)}</td><td>${r.quote ? '「' + c.inline(r.quote) + '」' : '—'}</td><td>${c.inline(r.conf || '')}</td></tr>`), { note: b.note && c.inline(b.note) });
// 改错记录
B.corrections = (b, c) => table(['之前怎么说的', '现在怎么看', '依据'], b.rows.map(r => `<tr><th>${c.inline(r.was)}</th><td>${c.inline(r.now)}</td><td>${c.inline(r.why)}</td></tr>`), { note: b.note && c.inline(b.note) });
B.timeline = (b, c) => table([{ t: '时间', cls: 'c' }, '发生了什么'], b.rows.map(r => `<tr><th class="c"><span class="op-mono">${c.inline(r.t)}</span></th><td>${c.inline(r.what)}</td></tr>`), { note: b.note && c.inline(b.note) });
B.sources = (b, c) => `<ol class="op-src">${b.items.map(i => `<li>${c.inline(i)}</li>`).join('')}</ol>`;
export const BLOCKS = Object.keys(B);

function block(b, c) {
  if (typeof b === 'string') return B.p({ text: b }, c);
  const fn = B[b.type];
  if (!fn) throw new Error(`没有叫 ${b.type} 的块(有:${BLOCKS.join(' ')})`);
  return fn(b, c);
}

// 整页的块里数东西:待办几条、没指定的几条、风险几条高
function tally(page) {
  const t = { todos: 0, unassigned: 0, risks: 0, high: 0, gates: 0, gatesDone: 0 };
  for (const s of page.sections || []) for (const b of s.blocks || []) {
    if (b.type === 'todos') { t.todos += b.rows.length; t.unassigned += b.rows.filter(r => !r.who || !r.when).length; }
    if (b.type === 'risks') { t.risks += b.rows.length; t.high += b.rows.filter(r => r.level === 'high').length; }
    if (b.type === 'gates') { t.gates += b.rows.length; t.gatesDone += b.rows.filter(r => r.status === 'done').length; }
  }
  return t;
}

function hero(page, c, T) {
  const S = page.summary || {}, counts = arr => { const m = {}; (arr || []).forEach(i => { if (i.mark) m[i.mark] = (m[i.mark] || 0) + 1; }); return m; };
  const col = (title, items, more, cnt) => `<div><h3>${title}<span class="c">${cnt}</span></h3><ol>${(items || []).map(i => `<li>${i.mark ? c.mk(i.mark, { bare: true }) : ''}<b>${c.inline(i.h)}</b>${i.t ? ':' + c.inline(i.t) : ''}</li>`).join('')}</ol>${more ? `<a class="more" href="${more[0]}">${more[1]} →</a>` : ''}</div>`;
  const sc = counts(S.settled), oc = counts(S.open);
  const cntText = (m, n) => `${n} 条` + (Object.keys(m).length > 1 ? '(' + Object.keys(m).map(k => Plate.GLYPH[k].zh + ' ' + m[k]).join(' · ') + ')' : '');
  const title = page.hl && page.title.includes(page.hl) ? page.title.replace(page.hl, `<span class="op-hl">${page.hl}</span>`) : page.title;
  const kpis = page.kpis || [
    { value: (S.settled || []).filter(i => i.mark !== 'lean').length, unit: '条', label: '定了的' + (sc.lean ? `,另有 <b>${sc.lean} 条只是倾向</b>` : ''), ink: 'ab' },
    { value: (page.decide || []).length, unit: '件', label: '要你定的', ink: 'b' },
    { value: (S.open || []).length, unit: '条', label: '还没讲通的' },
    ...(T.todos ? [{ value: T.todos, unit: '条', label: '待办' + (T.unassigned ? `,其中 <b>${T.unassigned} 条没人认领或没日期</b>` : '') }] : []),
    ...(T.risks ? [{ value: T.risks, unit: '条', label: '风险' + (T.high ? `,其中 <b>${T.high} 条高</b>` : '') }] : []),
    ...(T.gates ? [{ value: `${T.gatesDone}/${T.gates}`, unit: '道', label: '验证门已过', ink: 'a' }] : []),
  ];
  return `<section class="op-hero" id="top"><div class="op-wrap">
  <p class="op-kicker"><b>${esc(page.kind || '总结')}</b>${page.date ? `<span>${esc(page.date)}</span>` : ''}${page.status ? `<span class="op-draft">${c.inline(page.status)}</span>` : ''}</p>
  <h1${page.answer ? ' class="op-h1-sm"' : ''}>${page.answer ? c.inline(page.title) : title}</h1>
  ${page.answer ? `<p class="op-answer">${c.inline(page.answer)}</p>` : ''}
  ${page.questions && page.questions.length ? `<ol class="op-qs" aria-label="本文回答的几个问题">${page.questions.map(q => typeof q === 'string' ? `<li>${c.inline(q)}</li>` : `<li><a href="${q.to}">${c.inline(q.q)}</a></li>`).join('')}</ol>` : ''}
  ${page.lede ? `<p class="op-lede">${c.inline(page.lede)}</p>` : ''}
  ${page.meta && page.meta.length ? `<dl class="op-meta">${page.meta.map(([k, v]) => `<div><dt>${c.inline(k)}</dt><dd>${c.inline(v)}</dd></div>`).join('')}</dl>` : ''}
  <div class="op-kpis">${kpis.map(k => `<div class="op-kpi"${k.ink ? ` data-c="${k.ink}"` : ''}><span class="n">${typeof k.value === 'number' ? Plate.fmt(k.value, k.digits) : esc(k.value)}${k.unit ? `<small>${esc(k.unit)}</small>` : ''}</span><span class="l">${c.inline(k.label)}${k.note ? ' · ' + c.inline(k.note) : ''}</span></div>`).join('')}</div>
  ${page.decide && page.decide.length ? `<div class="op-decide" id="decide"><div class="op-decide-h"><h2>要你定的 ${page.decide.length} 件事</h2><span>建议是整理者提的,框是空的:还没人定。</span></div>
  ${page.decide.map((d, i) => `<div class="op-dc"><div class="op-dc-t"><i>${i + 1}</i><span>${c.inline(d.title)}</span></div><div class="op-dc-a"><em>已定的</em>${c.inline(d.settled)}</div><div class="op-dc-b"><em>新听到的</em>${c.inline(d.heard)}</div><div class="op-dc-ab${d.decided ? ' is-set' : ''}"><em>${d.decided ? '已定' : '建议'}${d.adviser ? ' · ' + c.inline(d.adviser) : ''}${!d.decided && d.who ? ' · ' + c.inline(d.who) + '还没定' : ''}</em>${c.inline(d.advice)}${d.by || d.who ? `<br><span class="op-by">${[d.who && c.inline(d.who) + ' 定', d.by && c.inline(d.by)].filter(Boolean).join(' · ')}</span>` : ''}</div></div>`).join('')}</div>` : ''}
  <div class="op-three">
  ${col('定了什么', S.settled, S.settledMore, cntText(sc, (S.settled || []).length))}
  ${col('谁做什么', S.todo, S.todoMore || (T.todos ? ['#todo', '看待办表'] : null), `${(S.todo || []).length} 条` + (T.unassigned ? ` · 表里 ${T.unassigned} 条未指定` : ''))}
  ${col('还没讲通', S.open, S.openMore, cntText(oc, (S.open || []).length))}
  </div>
  <!--legend-->
  <p class="op-cut">读到这里够做决定 · 下面是依据</p>
</div></section>`;
}

function legend(c) {
  const groups = Plate.GROUPS.map(([g, zhName]) => [zhName, Object.keys(Plate.GLYPH).filter(k => Plate.GLYPH[k].g === g && c.used.has(k))]).filter(([, ks]) => ks.length);
  if (!groups.length) return '';
  return `<div class="op-legend" aria-label="本页用到的标记">${groups.map(([name, ks]) => `<span><b>${name}</b>${ks.map(k => Plate.mark(k)).join('')}</span>`).join('')}</div>`;
}

const BOOT = `try{var t=localStorage.getItem('overprint-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('op-js');`;
const PLAY_CSS = '';   // 以前在这里把没播放的版先藏起来,不滚动的截图里图就是空的;现在图一直是印好的样子

// page:页面内容;figs:drawFigures() 的结果;o: { css, js, fontLink, extraCss, bodyHtml(旧式 main() 的 HTML) }
export function renderPage(page, figs, o) {
  const c = makeCtx(figs), T = tally(page);
  let main;
  if (o.bodyHtml) main = o.bodyHtml(c);
  else {
    const secs = (page.sections || []).map((s, i) => `<section class="op-sec${s.band || i % 2 ? ' op-band' : ''}" id="${s.id}"><div class="op-wrap">
  <div class="op-sec-h">${REG}<div><span class="k">${String(i + 1).padStart(2, '0')}${s.kicker ? ' · ' + c.inline(s.kicker) : ''}</span><h2>${c.inline(s.title)}</h2></div></div>
  <div class="op-body">
${(s.blocks || []).map(b => block(b, c)).join('\n')}
  </div>
</div></section>`).join('\n');
    main = `<main>\n${hero(page, c, T)}\n${secs}\n</main>`;
  }
  main = main.replace('<!--legend-->', legend(c));
  const nav = (page.nav || (page.sections || []).filter(s => s.nav).map(s => ['#' + s.id, s.nav])).map(([h, t]) => `<a href="${h}">${t}</a>`).join('');
  const footer = [].concat(page.footer || []).map(f => /^\s*</.test(f) ? f : `<p>${c.inline(f)}</p>`).join('\n  ');
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.pageTitle || page.title || '总结')}</title>
<meta name="description" content="${esc(page.description || page.lede || '').replace(/\[\[[^\]]*\]\]|\{\{[^}]*\}\}|[*=`]/g, '')}">
<script>${BOOT}</script>
${o.fontLink || ''}
<style>
${o.css}
${PLAY_CSS}
${o.extraCss || ''}
</style>
</head>
<body class="op-page">
<header class="op-top"><div class="op-wrap op-top-in">
  <span class="op-brand">${c.inline(page.brand || page.title || '')}${page.brandSub ? `<i>${c.inline(page.brandSub)}</i>` : ''}</span>
  <nav aria-label="目录">${nav}</nav>
  <div class="op-tools"><button type="button" data-op-theme aria-label="切换深色和浅色">深 / 浅</button></div>
</div></header>
${main}
<footer class="op-foot"><div class="op-wrap">
  <div class="op-colorbar" aria-hidden="true"><i style="background:var(--op-k)"></i><i style="background:var(--op-a)"></i><i style="background:var(--op-ab)"></i><i style="background:var(--op-b)"></i><i style="background:var(--op-b-tint)"></i><i style="background:var(--op-a-tint)"></i></div>
  ${footer}
</div></footer>
<script>
${o.js}
</script>
</body>
</html>
`;
  return zhHtml(html);
}
