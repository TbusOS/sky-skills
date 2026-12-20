# 一页总结的三个文件

一页总结是一个目录,放三个文件,每个可以写成 `.json`,也可以写成 `.mjs`(`export default`)。没有图就不用 `figures.json`;
要用图法库里没有的图型,再加一个 `figtypes.mjs`(第 8 节):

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
- 图规格里写 `{"$data": "agenda"}` 取 data 里的值,`{"$calc": "式子"}` 现算。`page.json` 里也能这样写,比如待办清单 `"rows": {"$data": "todos"}`。
- 文字里写 `{=式子|格式}`。式子可以是路径(`crash[0].n`),也可以带运算(`yumu - limit`)。
- 取不到值、算出 `NaN` 或 `Infinity`,构建直接报错,并写明是哪张图、哪个字段里的哪个式子。
- 式子写在 `{=…}` 里时不能出现 `|` 和 `}`(`|` 后面是格式,`}` 是结尾):`a || b` 写成 `a ?? b`,复杂的放进 `data.json` 的 `$calc` 先算好。
  `{"$calc": "式子"}` 和 `data.$calc` 里没有这个限制。

**格式**:不写是千分位整数(带小数的留 1 位);`|1`、`|2` 留几位小数;`|+` 带正负号;`|abs` 取绝对值;`|raw` 原样;
`|zh` 把 0–99 的整数印成汉字条数(`2` 印「两」),节标题里的「定了三条」写成 `定了{=n.settled|zh}条`,不手写汉字数字。

**式子里能用的函数**:`sum(数组)`、`col(rows, 第几列)`、`min`、`max`、`round(值, 位数)`、`pct(a, b, 位数)`、`abs`、`days(日期1, 日期2)`(两个 `YYYY-MM-DD` 隔几天)、
`addDays(日期, 天数)`(返回 `YYYY-MM-DD`,比如最迟拿证日 `addDays(ship, -certNeed)`)、`md(日期)`(印成「4 月 12 日」)、
`byWho(todos)`(把待办排成 `lanes` 图要的样子,见第 5 节待办)。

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
| `file` | | 用 `build_summary.mjs <目录>` 不给 `-o` 时,输出 `<目录>/<file>.html`;不写是 `summary` |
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
| `firm` | | 「这一页的话有多硬」统计条放哪:`hero` 首屏(默认)· `end` 页尾 · `off` 不出(顶部和页脚的色条也不出)。周报、日报用 `end` |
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

「这一页的话有多硬」那条横条默认在首屏,`firm` 可以把它挪到页尾。它数的是出处:正文的 `[[…]]`、画像每一行、图里的分级(`assay`、`hardness`、`claims`、`coverage`、`sensitivity`)都算;同一条出处(档和原文都一样)在几处被引用,只算一次。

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
| `three` | 无,读顶层 `summary` | 一分钟版三栏:定了什么、谁做什么、还没讲通。纪要、阶段汇报用;多家对比页不用,首屏下面接结论摘要(`summary-writing` 4.1) |
| `decide` | 无,读顶层 `decide`;可选 `labels` | 要你定的事的展开版 |
| `flips` | `rows: [{ if, then, by }]` | 什么情况下改主意 |
| `gates` | `rows: [{ name, pass, status, by }]` | 一道道关:`status` 写 `done` `doing` `todo` `open` |
| `todos` | `rows`、`note` | 待办;没人领或没日期的那行自动垫黄。`rows` 建议写 `{"$data": "todos"}`,待办只在 `data.json` 里写一份(见下面) |
| `risks` | `rows: [{ name, desc, level, cost, costNote }]` | 风险,`level` 写 `high` `mid` `low`,按高到低排 |
| `profile` | `name`、`sub`、`verdict`、`tags`、`panels` | 公司画像:一句结论加几格,每格 `rows: [[项, 值, 档, 出处]]`。值写 `null` 印「还没查」,写 `false` 印「查了,没有」;问了没答就照实写「问了,没答」,档写 `open` |
| `html` | `html` | 原样放一段 HTML,只在展示页用 |

**待办只写一处。** 在 `data.json` 里写一份 `todos`,每条:

| 字段 | 是什么 |
|---|---|
| `id` | 一分钟版按它挑 |
| `what` | 事情,清单里印的那句 |
| `short` | 任务图条上印的短名字;不写用 `what` |
| `who` | 谁做;不写 = 没人领 |
| `start` `due` | 哪天开始、哪天到期(`YYYY-MM-DD`);清单里印 `due`(「1 月 8 日」),任务图用两个都有的才画条,缺一个就画成「未排期」 |
| `when` | 清单里想印别的说法时写,比如「到 1 月 15 日」「到拿证为止」 |
| `status` | `done` `doing` `todo` |
| `note` | 清单里的小字 |

然后:清单 `{"type": "todos", "rows": {"$data": "todos"}}`;一分钟版 `"summary": {"todo": {"pick": ["cell", "moldList"]}}`,
小字按实际挑法印「N 条待办里的前 M 条」或「N 条待办里挑了 M 条」(N 只数没做完的);任务图 `"lanes": {"$calc": "byWho(todos)"}`,
再写 `"to": "2027-01-08"` 画到哪天,超出去的事条尾有箭头。纪要、阶段汇报两张示范页和骨架都这么写;多家对比页没有一分钟版,只用清单和任务图。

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
- `spec.type` 是 26 种图型之一,怎么选见 `chart-choices.md`,字段见 `recipes.md`。
- 每张图构建时画宽(880)、窄(340)两张,手机上换成窄的那张。
- 字段写错、枚举写了别的值、数是 NaN,构建报错,报错里有图的 id。各图型的字段表、全部取值、能直接复制的最小例子在 `recipes.md`。
- 线是 0 的 `threshold` 一行要写 `scale`(尺子的全长);线不是 0 不许写,百分比按线算。

## 7. 口味和打印

- `--taste=<JSON 或文件>`:按读者口味出页,写进 `<body data-taste>`,图按 `labelSize`、`barWeight` 重画。值从 `design-taste` 的 `suggest --json` 来。
- 打印:样式里带了打印规则,去掉顶栏和目录,出处跟在段落后面。要 PDF 用 `scripts/export.mjs --page`。

## 8. 自己写图型

图例和 26 种图型是参考,不是全部能画的东西。库里没有合适的画法,就在页面目录里放一个 `figtypes.mjs`,自己登记一个图型。
它和库里的图型走同一条路:同一个 `chart()` 画宽窄两张、字段表(给了就查)、标题里的 `{=f.名字}`、`check_figures` 对账。
检查只查客观的几条,不因为「不是库里的图型」报错。最小例子在 `examples/custom-figure/`(一张库里没有的瀑布图 `bridge`)。

```js
// figtypes.mjs
export default function (Riso) {
  Riso.def('bridge', { zh: '从一个数走到另一个数', fields: { /* 可选,写法和 recipes.md 的字段表一样 */ } },
    (spec, c) => {
      // c.W 是宽(宽图 880,手机 340);c.narrow 为 true 时是手机那一张,要另排
      c.r(x, y, w, h, 'fb', { pt: 1 });            // 形状:颜色只用 class,数据形状带 pt: 1
      c.num(x, y, 2060, { a: 'end' });             // 印数用 c.num,带 data-v,check_figures 拿它对账
      return { h: 高, facts: { end: 2060 }, pts: 数据形状的个数 };
    });
}
```

要守的和库里的图型一样:

| 规矩 | 为什么 | 谁查 |
|---|---|---|
| 颜色只用 class(`fb` 花青、`fc` 赭石、`fy` 淡藤黄、`fv` 石绿、`fk` 墨、`fm` 灰……),按含义上色 | 写死的色值不跟深色主题走,也绕过了「颜色就是含义」 | `check_figures` F4 |
| 印出来的数用 `c.num()` | 带 `data-v`,印的字和画图用的数对不上会被查出来 | `check_figures` F2 |
| 数据形状带 `pt: 1`,返回的 `pts` 等于它们的个数 | 少画一个点、把图例算成数据都会被查出来 | `check_figures` F1 |
| 宽、窄两张都画(按 `c.narrow` 另排) | 手机上不能把宽图缩小 | `check_figures` F3、`check_objective` O4 |
| 标题里的数用 `{=f.名字}` 从 `facts` 取 | 数只有一份 | 构建时取不到就报错 |

- 名字不能和库里的图型重名,两个文件也不能起同一个名字,构建报错。
- `--live` 出的页面(口味实验室现场重画)里没有自己写的图型的代码,这类图不跟着口味重画,留构建时画好的那张。
- 自己写的图型不进 `recipes.md`。别的页也要用,就把它挪进 `assets/figs-*.js`,补上字段表和最小例子。

