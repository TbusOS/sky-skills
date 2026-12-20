# 一页总结的三个文件

一页总结是一个目录,放三个文件,每个可以写成 `.json`,也可以写成 `.mjs`(`export default`):

| 文件 | 放什么 | 不放什么 |
|---|---|---|
| `data.json` | 这一页所有的数:价格、条数、日期、人名表 | 文字 |
| `figures.json` | 每张图的规格:图型和数 | 颜色、字体、坐标 |
| `page.json` | 文字:问题、答案句、要你定的事、每一节的块 | 手写的数 |

最小范例在 `examples/skeleton/`,照着改最快。出页:`node scripts/build_summary.mjs <目录> -o 总结.html`。
字段名和块名以 `scripts/render.mjs`、`scripts/build_summary.mjs` 为准,`build_summary.mjs --blocks` 打印当前能用的全部名字。

## 1. 数只写一处

```
data.json ──$calc 算出合计、差值──┐
   │                              ├─→ page.json 里的 {=式子}
   └─→ figures.json 的 {"$data"} ─→ 图算出的数 {=fig.<图id>.<名字>}
                                    条数 {=n.todos} 由构建时数出来
```

- `data.json` 的 `"$calc": { "over": "yumu - limit" }`:按顺序算,结果放回 data,后面的式子可以用前面的。
- 图规格里写 `{"$data": "agenda"}` 取 data 里的值,`{"$calc": "式子"}` 现算。
- 文字里写 `{=式子|格式}`。式子可以是路径(`crash[0].n`),也可以带运算(`yumu - limit`)。
- 取不到值、算出 `NaN`,构建直接报错,并写明是哪个字段里的哪个式子。

**格式**:不写是千分位整数(带小数的留 1 位);`|1`、`|2` 留几位小数;`|+` 带正负号;`|abs` 取绝对值;`|raw` 原样。

**式子里能用的函数**:`sum(数组)`、`col(rows, 第几列)`、`min`、`max`、`round(值, 位数)`、`pct(a, b, 位数)`、`abs`、`days(日期1, 日期2)`(两个 `YYYY-MM-DD` 隔几天)。

**图算出的数**:每种图型画完会算出几样东西,比如 `overrun` 有 `nOver`(超了几家)、`pick`(选中那家)。
正文里写 `{=fig.overrun_four.nOver}`(图 id 里的 `-` 换成 `_`),图自己的标题和图注里写 `{=f.nOver}`。
每种图型能取哪些数见 `recipes.md`。

**条数**:由构建时数块里的行,不手写。首屏黄块标题、首屏条数、`build_summary.mjs` 的输出和正文里的 `{=n.…}` 用的是同一组数。

| 写法 | 数的是什么 |
|---|---|
| `{=n.decide}` | `decide` 里一共几件,**含已经定了的** |
| `{=n.decided}` `{=n.pending}` | 其中已定几件、还等人定几件(「要你定的 N 件事」用 `n.pending`) |
| `{=n.settled}` `{=n.lean}` | 一分钟版「定了什么」里共识几条、倾向几条(倾向不算定了) |
| `{=n.open}` `{=n.split}` `{=n.undecided}` | 「还没讲通」几条,其中分歧几条、待定几条 |
| `{=n.todos}` `{=n.done}` `{=n.todosOpen}` | 待办一共几条、做完几条、还没做完几条 |
| `{=n.unassigned}` | 没做完的待办里,没人领或没日期的几条 |
| `{=n.risks}` `{=n.high}` `{=n.mid}` `{=n.low}` | 风险几条,高、中、低各几条 |
| `{=n.gates}` `{=n.gatesDone}` `{=n.flips}` `{=n.sections}` | 关卡几道、过了几道,翻转条件几条,一共几节 |

## 2. page.json 的顶层字段

| 字段 | 必填 | 是什么 |
|---|---|---|
| `title` | 是 | 这一页回答的问题,写成问句 |
| `answer` | 是 | 答案句。`==字==` 垫黄,`|` 是建议的换行处 |
| `lead` | | 答案下面一段说明,最后一句常用 `**…**` 写要读者做什么 |
| `meta` | | `[["时间","…"],["到场","…"],["依据","…"]]`,首屏左下的小字 |
| `decide` | | 要你定的事,见第 3 节;有它首屏右边才有黄块 |
| `askTitle` `askNote` | | 黄块的标题和一句说明,不写按条数自动生成。「要你定」只对拍板的那个人成立,发给一群人看时可以写 `"askTitle": "要陆明远定的 1 件事"` |
| `cut` | | 首屏和正文之间那条虚线上的一句话;不写就只有虚线 |
| `summary` | | 一分钟版:`settled` 定了什么、`todo` 谁做什么、`open` 还没讲通,每条 `{ mark, h, t }` |
| `sections` | 是 | 每节 `{ id, nav, kicker, title, legend, blocks }`;`legend: true` 在这一节末尾放本页用到的标记图例 |
| `counts` | | 首屏那一排条数。不写就自动出:已定几条、要你定几件、还没讲通几条、待办几条 |
| `kind` `date` `status` | | 顶栏左边的类别、日期,右边的状态签 |
| `final` | | `true` 时整页按「已定」排,答案句的垫黄改绿 |
| `pageTitle` `description` | | 浏览器标签和分享卡片用 |
| `footer` | | 页脚几行字 |
| `decideLabels` | | 换掉「已有的 / 新听到的 / 建议 / 不定会怎样」四个小标题 |

## 3. 要你定的事

`decide` 里每件:

| 字段 | 是什么 |
|---|---|
| `title` | 要定的是什么,写成一个选择 |
| `had` | 原来怎么打算 |
| `heard` | 这次听到什么,带出处 |
| `advice` | 建议怎么定;`short` 是首屏黄块里的短版 |
| `adviser` | 谁提的建议。只是提建议的人,不当拍板人印 |
| `who` `by` | 谁定、哪天前;已经定了的写谁定的。还没定的缺 `who` 或 `by`,构建时会提醒(D6) |
| `ifnot` | 不定会怎样 |
| `decided` | 已经定了 |

首屏黄块只放还没定的那几件,每件下面一个签写「谁 · 哪天前」;已经定了的收在黄块下面,一件一行小字,带绿色「已定 · 谁」,不垫黄。
全部 `decided` 以后,首屏只剩一块绿,标题变成「N 件事都定了」。手机上黄块排在答案说明后面、依据和出处横条前面。

答案句下面自动出一行条数(已定、要你定、还没讲通、待办),和首屏最底下那排是同一组数;页面里没有一分钟版就不出前后两项,没有待办就不出待办,每一项链到真有那一块的那一节。

## 4. 正文里的记号

| 写法 | 出来是什么 |
|---|---|
| `[[原文或说明\|self]]` | 句末一个带编号的小圆点,原文进页边;档写 `doc` `ours` `self` `relay` `infer` `open`,不写是 `doc`;写了别的(比如 `oral`)构建报错 |
| `[00:41:05]` | 录音时间戳,等宽小字。只标「在录音哪个位置」,**不算一处出处**:要分档就写成 `[[录音 00:41:05\|self]]` |
| `{{agree}}` | 带字的小标记;`{{agree!}}` 只要图形 |
| `**粗**` `==垫黄==` `` `等宽` `` `[字](网址)` | 粗体、垫黄、等宽、链接 |

首屏「这一页的话有多硬」那条横条数的是出处:正文的 `[[…]]`、画像每一行、图里的分级(`assay`、`hardness`、`claims`、`coverage`、`sensitivity`)都算;同一条出处(档和原文都一样)在几处被引用,只算一次。

标记有三组:进度 `done` `doing` `todo` `none`;核对 `pass` `part` `fail` `ask`;讨论 `agree` `lean` `split` `open`。
汉字旁的半角逗号、冒号、问号和含汉字的括号,构建时换成全角,写的时候不用管。

## 5. 块

一节的 `blocks` 是一个数组。直接写字符串就是一段正文。

| 块 | 字段 | 用在 |
|---|---|---|
| `p` / `lede` | `text` | 一段正文;`lede` 字大一点,放节首 |
| `h3` | `text` | 节里的小标题 |
| `fig` | `id`,可选 `caption` 换掉图注 | 放一张 `figures.json` 里的图 |
| `table` | `head`、`rows`、`note`、`cards` | 表。`head` 里 `{ "t": "价格", "n": true }` 是数字列,右对齐;一行写 `{ cells, pick, warn }`,`pick` 是选中的那行,印淡蓝底加蓝边;`warn` 是要当心或等人定的那行,印淡黄底加黑边;手机上默认变卡片,`cards: false` 不变 |
| `quote` | `who`、`role`、`text`、`src`、`grade`、`side` | 引原话,`side` 写 `ours`(引号印蓝)或 `theirs`(引号印赭石) |
| `callout` / `weak` / `note` | `title`、`text` | `weak` 写最弱的一步,`note` 写要记住的 |
| `list` / `notdone` | `items`、`kind` | 列表;`notdone` 每条 `{ t, why }`,写没做的事和为什么 |
| `sources` | `items` | 来源清单 |
| `three` | 无,读顶层 `summary` | 一分钟版三栏:定了什么、谁做什么、还没讲通 |
| `decide` | 无,读顶层 `decide`;可选 `labels` | 要你定的事的展开版 |
| `flips` | `rows: [{ if, then, by }]` | 什么情况下改主意 |
| `gates` | `rows: [{ name, pass, status, by }]` | 一道道关:`status` 写 `done` `doing` `todo` `open` |
| `todos` | `rows: [{ what, note, who, when, status }]`、`note` | 待办;没人领或没日期的那行自动垫黄 |
| `risks` | `rows: [{ name, desc, level, cost, costNote }]` | 风险,`level` 写 `high` `mid` `low`,按高到低排 |
| `profile` | `name`、`sub`、`verdict`、`tags`、`panels` | 公司画像:一句结论加几格,每格 `rows: [[项, 值, 档, 出处]]`,值写 `null` 印「没查到」 |
| `html` | `html` | 原样放一段 HTML,只在展示页用 |

## 6. figures.json

```json
[
  { "id": "line",
    "title": "失败的用例比说好的线多 {=failed - maxFailed} 条",
    "caption": "竖线是发版前说好的线,圆点是现在的数。",
    "spec": { "type": "threshold", "items": [ { "name": "失败的用例", "value": { "$data": "failed" }, "limit": { "$data": "maxFailed" } } ] } }
]
```

- `title` 写这张图的结论,里面的数用 `{=f.名字}` 让图自己算,或者用 `{=data 里的路径}`。
- `caption` 写怎么看:哪个颜色是什么、竖线是什么。
- `spec.type` 是 21 种图型之一,怎么选见 `chart-choices.md`,字段见 `recipes.md`。
- 每张图构建时画宽(880)、窄(340)两张,手机上换成窄的那张。

## 7. 口味和打印

- `--taste=<JSON 或文件>`:按读者口味出页,写进 `<body data-taste>`,图按 `labelSize`、`barWeight` 重画。值从 `design-taste` 的 `suggest --json` 来。
- 打印:样式里带了打印规则,去掉顶栏和目录,出处跟在段落后面。要 PDF 用 `scripts/export.mjs --page`。
