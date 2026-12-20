# 页面内容的格式

一页 = 一个目录,里面两个文件(各二选一):

| 文件 | 是什么 |
|---|---|
| `page.json` 或 `page.mjs` | 正文:首屏、各节、块。`page.mjs` 用 `export default {…}`,好处是能从数据算出句子里的数 |
| `figures.json` 或 `figures.mjs` | 图:一个数组,每项是「id + 标题 + 图型 + 数」 |
| `data.json`(可选) | 共用的数。图规格里写 `{"$data": "键.子键"}` 的地方会换成这里的值 |

两个文件都不写颜色、字体、坐标。换一种画风,这两个文件不用动。

```bash
node skills/overprint-design/scripts/build_summary.mjs <页面目录> -o <输出.html>
node skills/overprint-design/scripts/build_summary.mjs <页面目录> --fonts=none     # 不联网时不挂字体链接
node skills/overprint-design/scripts/build_summary.mjs --blocks                    # 列出块、图型、标记
```

也能在代码里调:`import { buildSummary } from './build_summary.mjs'`,`const { html } = await buildSummary(dir)`。

## 文字里的记号

| 写法 | 变成什么 |
|---|---|
| `[[出处文字\|档]]` | 一个角标,出处进页边注。档可省;写了会带上来源标记,例如 `[[12-16 报价单第 1 行\|third]]` |
| `{{档}}` | 带字的标记,例如 `{{infer}}` 出「推断」;`{{档!}}` 只出图形 |
| `**字**` | 加粗。一段最多一处 |
| `==字==` | 朱笔划线,给最要紧的那几个字 |
| `` `字` `` | 等宽 |
| `[字](网址)` | 链接 |
| `[00:12:48]` | 时间戳(逐字稿里的位置) |

档的名字跑 `--blocks` 看,或看图例库最下面的「全套标记」。

## page 的字段

| 字段 | 说明 |
|---|---|
| `kind` `date` `status` | 首屏最上面一行:类型(会议纪要、供应商对比…)、日期、状态(草稿 v0.3) |
| `title` | 标题。写成这页回答的问题,或一句陈述 |
| `answer` | 可选。一句话的答案,用最大的字号放在首屏正中;有它时 `title` 变小放在上面 |
| `hl` | 可选。没有 `answer` 时,标题里要划朱线的那几个字 |
| `questions` | 「本文回答的几个问题」:`[{ q, to }]`,`to` 是节的锚点 |
| `lede` | 开头一段 |
| `meta` | 说明行:`[["整理", "某某"], ["看了什么", "…"], ["没看什么", "…"]]` |
| `decide` | 「要你定的事」:`[{ title, settled, heard, advice, adviser, who, by }]`。`settled` 已定的,`heard` 新听到的,`advice` 建议,`who` 谁定,`by` 哪天前 |
| `summary` | 首屏三栏:`{ settled: [{ h, t, mark }], todo: [{ h, t }], open: [{ h, t, mark }] }`。`mark` 用 consensus / lean / split / open |
| `kpis` | 可选。不写就自动数:定了几条、要定几件、没讲通几条、待办几条(其中几条未指定)、风险几条、验证门过了几道 |
| `sections` | 各节:`[{ id, nav, kicker, title, blocks }]` |
| `brand` `brandSub` `footer` `pageTitle` `description` | 顶栏、页脚、网页标题 |

## 块

`blocks` 里一个字符串就是一段正文。其余是 `{ "type": … }`:

| type | 用来放什么 | 字段 |
|---|---|---|
| `p` `h3` `html` | 段落、小标题、自己写的 HTML | `text` / `html` |
| `fig` | 一张图 | `id`(figures 里的 id),`caption` 可选 |
| `quote` | 引原话 | `who` `role` `text` `src` `grade` `side`(a 我方 / b 对方) |
| `note` `weak` | 提醒;「最弱的一步」 | `title` `text`(字符串或数组) |
| `list` `notdone` `stop` | 列表;没做的;该停的 | `items`:字符串,或 `{ t, why }` |
| `gloss` | 名词解释 | `items: [[词, 解释]]` |
| `table` | 普通表 | `head` `rows` `note` |
| `reqs` | 硬要求清单 | `rows: [{ name, level: must / plus, from }]` |
| `matrix` | 多家用同一把尺子逐条对 | `cols`,`rows: [{ name, must, cells: [{ k, t }] }]`,`k` 是 fit / check / unfit / no |
| `compare` | 已有的 \| 新听到的 \| 建议 | `rows: [{ item, had, heard, advice }]` |
| `bom` | 一笔账,每个数带来源 | `unit` `valueLabel`,`rows: [{ name, value, src, note }]`,`src` 是 written / oral / retail / old / derived;合计自动算 |
| `options` | 方案表 | `rows: [{ name, pick, tag, gain, cost, risk, back }]`。要有一行「维持现状 / 先不做」;`back` 写选错了能不能退回去 |
| `gates` | 验证门 | `rows: [{ name, pass, status, by }]` |
| `flip` | 翻转条件 | `rows: [{ if, then, c }]`,`c: "a"` 表示这个翻转对我们有利 |
| `risks` | 风险表 | `rows: [{ name, desc, cost, level }]`,按等级自动排 |
| `todos` | 待办 | `rows: [{ what, note, who, when, status }]`。`who` 或 `when` 留空会显示成醒目的「未指定」 |
| `views` | 谁主张什么 | `parties: [甲, 乙]`,`rows: [{ topic, a, b, mark, need }]` |
| `four` | 看别人的东西四步 | `items: [{ h, text, items }]`:和我们比、威胁还是机会、借鉴什么不照搬什么、要盯的信号 |
| `hypos` | 带去的假设 | `rows: [{ h, result, quote, conf }]`,`result` 是 support / weaken / overturn / noanswer |
| `corrections` | 改错记录 | `rows: [{ was, now, why }]` |
| `timeline` | 时间线表 | `rows: [{ t, what }]` |
| `sources` | 来源 | `items` |

## 图

`figures` 是数组。每项:

```json
{ "id": "over", "title": "三家都过线", "type": "margin", "unit": "美元",
  "line": { "label": "成本上限 2,205" },
  "rows": [{ "name": "甲", "value": 35 }, { "name": "乙", "value": 145 }] }
```

- `id`:正文里 `{ "type": "fig", "id": "over" }` 用它。
- `title`:写结论。`figures.mjs` 里可以写成函数,拿图算出来的数写标题:``title: f => `只有「${f.worst}」过线` ``。
- `desc`:图下面那句「读图」。同样可以是函数。
- 其余字段是图型自己的数据。也可以把它们放进 `spec: {…}` 里。

每种图型的字段和一份能直接改的例子在 `recipes.md`(由 `build.mjs` 从图例库生成,所以例子一定能画出来)。

## 满足总结页的几条硬规矩

- 首屏有「定了什么 / 谁做什么 / 还没讲通」三栏,带条数:写 `summary`。
- 有待办表,表头是「事项 | 谁负责 | 时间 | 状态」:用 `todos` 块。
- 有「来源」:最后一节用 `sources` 块。
- 推断和整理者的建议单独标:用 `{{infer}}`、`[[…|infer]]`、`[[…|advise]]`,或 `decide` 里的 `adviser`。
- 中文旁不用半角标点:构建时自动把 `, : ; ? !` 换成全角,包括图里的字和 aria-label。
- 时间戳写成 `[hh:mm:ss]`,要能在逐字稿里找到。
