# 图型手册

> 这个文件是 `scripts/build.mjs` 生成的,别手改。字段表来自图法库的字段定义(`assets/figs-*.js` 里 `Riso.def` 的 `fields`),
> 构建时校验图规格用的是同一份;「最小例子」每次构建都真的画一遍,画不出来构建就失败。
> 共 26 种图型、47 张图例。

怎么读这一页:

- **字段**写在 `figures.json` 里那张图的 `spec` 里。`items[].name` 是「`items` 数组里每一项的 `name`」。
- 写错了构建直接报错,报错里有图 id、字段路径和能用的值:必填的没写、枚举写了别的值、该写数的写了字、写了表里没有的字段、数是 NaN / Infinity。
- 任何字段都可以写 `{"$data": "data 里的路径"}` 取数,或 `{"$calc": "式子"}` 现算;取不到值(undefined、NaN、Infinity)构建报错。
- **能取的数**是画完以后图自己算出来的:正文里写 `{=fig.<图的 id>.<名字>}`(id 里的 `-` 换成 `_`),图自己的标题和说明里写 `{=f.<名字>}`。
- **最小例子**是一整条 `figures.json` 里的图,复制进数组就能出图。
- 这些图型是参考,不是全部能画的东西:库里没有合适的,在页面目录里放 `figtypes.mjs` 自己写一个,走同一套构建和检查,
  写法见 `page-format.md` 第 8 节,例子在 `examples/custom-figure/`。

## 钱:报价、成本、这笔账有多硬

### `overrun` 超出上限多少

只适合「几家都超了，看谁超得少」。有人在上限以下时，线下那一截画得很短（最多 44 像素），省 10 元和省 50 元看不出差别；都在上限以下时换 rulers。

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `limit` | 必填 | 对象(下面几行) | 那条上限 |  |  |
| `limit.label` | 必填 | 字 | 上限叫什么,印在线旁边 |  |  |
| `limit.value` | 必填 | 数 | 上限的数 |  |  |
| `unit` |  | 字 | 单位,宽图左下印「单位:…」 |  |  |
| `pickLabel` |  | 字 | 建议那一家头上的小签 | `"建议"` |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每一家一项 |  |  |
| `items[].name` | 必填 | 字或数 | 名字 |  |  |
| `items[].value` | 必填 | 数 | 它的数(总价) |  |  |
| `items[].pick` |  | true / false | 是不是建议的那一家 | `false` |  |
| `items[].note` |  | 字 | 名字下面一行小字 |  |  |

最小例子:

```json
{
  "id": "over",
  "title": "{=f.nOver} 家超上限,{=f.min.name}超得最少",
  "spec": {
    "type": "overrun",
    "unit": "元 / 台",
    "limit": {"label":"成本上限","value":2205},
    "items": [{"name":"甲","value":2240,"pick":true},{"name":"乙","value":2350}]
  }
}
```

上面这段画出来的标题:「2 家超上限,甲超得最少」

能取的数:`limit` number · `n` number · `nOver` number · `min` { name, value, over, pick, note } · `max` { name, value, over, pick, note } · `pick` { name, value, over, pick, note } · `times` number · `pickPct` number · `spreadPct` number

图例库里的例子:

- `overrun-four`:几家都超了预算，要看谁超得少。标题:「四家都超上限,榆木只超 35 元,南屿超的是它的 11.3 倍」
- `overrun-under`:有人在预算里，有人超了。标题:「三个方案里只有租用仓在预算内,自建仓超 85 万」

### `breakdown` 拆开看差在哪一项

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `unit` |  | 字 | 单位,只写进说明,图上不印 |  |  |
| `limit` |  | 数 | 上限;给了就在合计下面印「超上限 / 低于上限」 |  |  |
| `cols` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每一家一列 |  |  |
| `cols[].name` | 必填 | 字 | 名字 |  |  |
| `cols[].pick` |  | true / false | 建议的那一家,整列垫蓝 | `false` |  |
| `rows` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每一项一行 |  |  |
| `rows[].name` | 必填 | 字 | 项目名 |  |  |
| `rows[].values` | 必填 | 数组,每项是数 | 每一家这一项的数,顺序和 cols 一样 |  |  |

另外要满足:

- 每一行 values 的个数和 cols 一样多

最小例子:

```json
{
  "id": "parts",
  "title": "差得最多的是{=f.big.name}",
  "spec": {
    "type": "breakdown",
    "unit": "元 / 台",
    "cols": [{"name":"甲","pick":true},{"name":"乙"}],
    "rows": [{"name":"电芯","values":[1180,1150]},{"name":"外壳","values":[260,300]}]
  }
}
```

上面这段画出来的标题:「差得最多的是外壳」

能取的数:`totals` [{ name, total, over }] · `big` { name, values, min, max, spread, maxName, minName } · `low` { name, total } · `high` { name, total } · `gap` number · `gapPct` number · `pick` { name, total, rowsCheapest } · `rows` number · `vs` { other, save, extra, nSave, nExtra, saveNames, extraNames, bigSave, bigExtra }

图例库里的例子:

- `breakdown-four`:几份报价要逐项对，找出差在哪一项。标题:「差得最多的是电芯:最高的砚池比最低的南屿贵 170 元」
- `breakdown-two`:两份报价对比。标题:「青禾在设备上省了 26 万,另外 2 项又多花 20 万」

### `hardness` 这笔账有多硬

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `unit` |  | 字 | 单位,只写进说明,图上不印 |  |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 总数拆成的每一项 |  |  |
| `items[].name` | 必填 | 字 | 项目名 |  |  |
| `items[].value` | 必填 | 数 | 这一项的数 |  |  |
| `items[].grade` | 必填 | 取值 | 这一项的数有什么依据<br>`doc` 原文;`ours` 我方所见;`self` 对方自述;`relay` 转述;`infer` 推断;`open` 待确认 |  |  |
| `items[].note` |  | 字 | 条后面一行小字(只在宽图) |  |  |
| `hardLabel` |  | 字 | 分界线左边(有原件或我们看过的那几项)叫什么,后面自动接百分比;报价单可以写「能直接拿去签」 | `"有原件或我们看过"` |  |
| `softLabel` |  | 字 | 分界线右边(口头、转述、推断、没核实)叫什么;报价单可以写「下单前要换成书面」 | `"还要落实"` |  |

最小例子:

```json
{
  "id": "firm",
  "title": "{=f.total} 元里有原件的占 {=f.hardPct}%",
  "spec": {
    "type": "hardness",
    "unit": "元 / 台",
    "items": [
      {"name":"电芯","value":1180,"grade":"self"},
      {"name":"外壳","value":260,"grade":"doc"},
      {"name":"包装","value":90,"grade":"infer"}
    ]
  }
}
```

上面这段画出来的标题:「1,530 元里有原件的占 17%」

能取的数:`total` number · `hard` number · `soft` number · `hardPct` number · `softPct` number · `nHard` number · `nSoft` number · `softTop` { name, value, grade } · `n` number

图例库里的例子:

- `hardness-quote`:一个总数里有几项只是口头说的。标题:「榆木报的 2,240 元里,写在纸上的只有 43%」
- `hardness-budget`:预算表里哪些是估的。标题:「明年 586 万预算里,192 万还没有合同或报价」

### `budget` 从售价倒推能花多少

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `unit` |  | 字 | 单位,只写进说明,图上不印 |  |  |
| `price` | 必填 | 对象(下面几行) | 起点(售价) |  |  |
| `price.label` | 必填 | 字 | 叫什么 |  |  |
| `price.value` | 必填 | 数 | 数 |  |  |
| `cuts` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 一刀一刀切走的钱,从左到右 |  |  |
| `cuts[].name` | 必填 | 字 | 切的是什么 |  |  |
| `cuts[].value` | 必填 | 数 | 切走多少 |  |  |
| `limitLabel` |  | 字 | 切完剩下那一段叫什么 | `"成本上限"` |  |
| `quote` | 必填 | 对象(下面几行) | 摆在下面比的报价 |  |  |
| `quote.name` | 必填 | 字 | 叫什么 |  |  |
| `quote.value` | 必填 | 数 | 数 |  |  |

最小例子:

```json
{
  "id": "cap",
  "title": "每台最多能花 {=f.limit} 元",
  "spec": {
    "type": "budget",
    "unit": "元 / 台",
    "price": {"label":"零售价","value":3500},
    "cuts": [{"name":"渠道分成","value":700},{"name":"毛利","value":300}],
    "quote": {"name":"甲的报价","value":2240}
  }
}
```

上面这段画出来的标题:「每台最多能花 2,500 元」

能取的数:`price` number · `cut` number · `limit` number · `quote` number · `over` number · `overPct` number · `n` number

图例库里的例子:

- `budget-back`:上限是怎么来的。标题:「零售价 3,500 元,一刀一刀切完,每台最多能花 2,205 元」

### `sensitivity` 哪个数一动结论就翻

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `unit` |  | 字 | 单位,只写进说明,图上不印 |  |  |
| `base` | 必填 | 对象(下面几行) | 现在的数(实线) |  |  |
| `base.label` | 必填 | 字 | 叫什么 |  |  |
| `base.value` | 必填 | 数 | 数 |  |  |
| `flip` | 必填 | 对象(下面几行) | 碰到就翻的那条线(虚线) |  |  |
| `flip.label` | 必填 | 字 | 叫什么 |  |  |
| `flip.value` | 必填 | 数 | 数 |  |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 会变的每一项;范围写 low + high,或写 down / up(相对现在的数往下、往上各多少) |  |  |
| `items[].name` | 必填 | 字 | 会变的是什么 |  |  |
| `items[].low` |  | 数 | 最低落到多少 |  |  |
| `items[].high` |  | 数 | 最高到多少 |  |  |
| `items[].down` |  | 数 | 比现在的数最多低多少 | `0` |  |
| `items[].up` |  | 数 | 比现在的数最多高多少 | `0` |  |
| `items[].grade` |  | 取值 | 这个范围有什么依据<br>`doc` 原文;`ours` 我方所见;`self` 对方自述;`relay` 转述;`infer` 推断;`open` 待确认 |  |  |
| `items[].note` |  | 字 | 备注(不印) |  |  |

另外要满足:

- 每一项要么写 low + high，要么写 down / up（至少一个）

最小例子:

```json
{
  "id": "swing",
  "title": "只有{=f.flippers[0]}够得着那条线",
  "spec": {
    "type": "sensitivity",
    "unit": "元 / 台",
    "base": {"label":"现在","value":2240},
    "flip": {"label":"对手的价","value":2350},
    "items": [{"name":"电芯价","down":40,"up":160,"grade":"self"},{"name":"返工","up":60,"grade":"infer"}]
  }
}
```

上面这段画出来的标题:「只有电芯价够得着那条线」

能取的数:`base` number · `flip` number · `room` number · `n` number · `widest` { name, grade, note, low, high } · `flippers` […] · `nFlip` number

图例库里的例子:

- `sensitivity-cell`:哪个假设一变，结论就翻。标题:「5 个会变的数里,只有电芯价够得着那条线」

## 比较:几家用同一把尺子量

### `matrix` 同一把尺子逐条对

判断 v 可以写 {"$calc": "式子"} 由数据和阈值算出来，别手填：数一改，判断跟着改。

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `cols` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每一家一列 |  |  |
| `cols[].name` | 必填 | 字 | 名字 |  |  |
| `cols[].pick` |  | true / false | 建议的那一家 | `false` |  |
| `pickLabel` |  | 字 | 建议那一家名字旁的小签 | `"建议"` |  |
| `rows` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每个条件一行 |  |  |
| `rows[].name` | 必填 | 字 | 条件名 |  |  |
| `rows[].need` |  | 字 | 要求写成什么样(名字下面一行小字) |  |  |
| `rows[].must` |  | true / false | 硬条件:有一家不满足,这一家就出局 | `false` |  |
| `rows[].cells` | 必填 | 数组,每项是对象(下面几行) | 每一家在这个条件上的判断,顺序和 cols 一样 |  |  |
| `rows[].cells[].v` | 必填 | 取值 | 判断<br>`pass` 满足;`part` 部分满足;`fail` 不满足;`ask` 待核实 |  |  |
| `rows[].cells[].t` |  | 字或数 | 格子里的字;不写就印判断的中文名 |  |  |

另外要满足:

- 每一行 cells 的格数和 cols 一样多
- 硬条件(must: true)的格子只能是 pass、fail、ask;part 会报错
- 标了 pick 的那一家在任何一条硬条件上是 fail，构建报错（推荐和出局不能同时成立）

最小例子:

```json
{
  "id": "screen",
  "title": "{=f.rows} 个条件,{=f.nOut} 家出局",
  "spec": {
    "type": "matrix",
    "cols": [{"name":"甲","pick":true},{"name":"乙"}],
    "rows": [
      {
        "name": "每台成本",
        "need": "超上限不到 8%",
        "must": true,
        "cells": [{"v":"pass","t":"超 1.6%"},{"v":"fail","t":"超 9.8%"}]
      },
      {"name":"模具归属","cells":[{"v":"ask","t":"还没谈"},{"v":"part","t":"共有"}]}
    ]
  }
}
```

上面这段画出来的标题:「2 个条件,1 家出局」

能取的数:`cols` [{ name, pick, pass, part, fail, ask, out, outBy }] · `pick` { name, pick, pass, part, fail, ask, out, outBy } · `nAsk` number · `asks` [{ row, col }] · `nOut` number · `out` [{ name, pick, pass, part, fail, ask, out, outBy }] · `rows` number · `must` number

图例库里的例子:

- `matrix-four`:多家用同一组条件筛。标题:「6 个条件对下来,砚池和南屿各有一条硬条件过不了」
- `matrix-two`:两个方案逐条对。标题:「两个方案都没有硬条件过不了,还有 2 处没核实」

### `rulers` 每把尺子上各家排在哪

圆点里印的是名字的第一个字；几家名字第一个字相同时分不出来，先把名字改短。

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `cols` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每一家一列 |  |  |
| `cols[].name` | 必填 | 字 | 名字 |  |  |
| `cols[].pick` |  | true / false | 建议的那一家 | `false` |  |
| `rows` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每把尺子一行 |  |  |
| `rows[].name` | 必填 | 字 | 量的是什么 |  |  |
| `rows[].unit` |  | 字 | 单位 |  |  |
| `rows[].better` | 必填 | 取值 | 哪个方向是好的<br>`low` 越低越好;`high` 越高越好 |  |  |
| `rows[].limit` |  | 数 | 我们那条线;过线的一段垫赭石 |  |  |
| `rows[].limitLabel` |  | 字 | 线叫什么 | `"我们的线"` |  |
| `rows[].values` | 必填 | 数组,每项是数 | 每一家的数,顺序和 cols 一样 |  |  |
| `rows[].d` |  | 整数 | 印几位小数 | `0` |  |

另外要满足:

- 每一行 values 的个数和 cols 一样多

最小例子:

```json
{
  "id": "rank",
  "title": "{=f.pick} 在 {=f.n} 把尺子里有 {=f.pickLeads} 把排最前",
  "spec": {
    "type": "rulers",
    "cols": [{"name":"甲","pick":true},{"name":"乙"},{"name":"丙"}],
    "rows": [
      {"name":"报价","unit":"元","better":"low","limit":2315,"values":[2240,2350,2420]},
      {"name":"账期","unit":"天","better":"high","values":[60,30,45]}
    ]
  }
}
```

上面这段画出来的标题:「甲 在 2 把尺子里有 2 把排最前」

能取的数:`rows` [{ name, best, worst, bestValue, pickRank, pickLast, beyond, pickBeyond }] · `n` number · `pick` string · `pickLeads` number · `pickBeyond` […] · `nBeyond` number · `pickWorst` […]

图例库里的例子:

- `rulers-four`:几家在几个数上各排第几。标题:「榆木在 5 把尺子里有 2 把排最前,但做过的同类产品垫底」
- `rulers-three`:三个候选在几项指标上。标题:「三处选址里,河西在租金上最好,通勤上过了线」

### `versus` 两家正面比

标题里要写「哪一项差多少」时，按 id 取那一行：{=f.by.<id>.diff} {=f.by.<id>.unit}，别用 aBest / bBest 再拼一个写死的单位（它们是差的比例最大的那一行，不一定是你想说的那一行）。

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `a` | 必填 | 对象(下面几行) | 左边一家 |  |  |
| `a.name` | 必填 | 字 | 名字 |  |  |
| `a.pick` |  | true / false | 建议的那一家,印蓝 | `false` |  |
| `b` | 必填 | 对象(下面几行) | 右边一家 |  |  |
| `b.name` | 必填 | 字 | 名字 |  |  |
| `rows` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每一项一行 |  |  |
| `rows[].id` |  | 字 | 给这一行起个名字,标题里写 {=f.by.<id>.diff} 取这一行的差;不写就用 name |  |  |
| `rows[].name` | 必填 | 字 | 比的是什么 |  |  |
| `rows[].a` | 必填 | 数 | 左边一家的数 |  |  |
| `rows[].b` | 必填 | 数 | 右边一家的数 |  |  |
| `rows[].unit` |  | 字 | 单位,中间那句「谁低多少」和标题里都带上 |  |  |
| `rows[].better` | 必填 | 取值 | 哪个方向是好的<br>`low` 越低越好;`high` 越高越好 |  |  |
| `rows[].d` |  | 整数 | 印几位小数 | `0` |  |
| `rows[].words` |  | 数组,每项是字 | 中间那句用的两个字:[数小的一家怎么说, 数大的一家怎么说]。时间写 ["快","慢"],账期写 ["短","长"] | `["低","高"]` |  |

另外要满足:

- words 要正好两个

最小例子:

```json
{
  "id": "h2h",
  "title": "{=f.a} 赢 {=f.aWins} 项,{=f.b} 赢 {=f.bWins} 项",
  "spec": {
    "type": "versus",
    "a": {"name":"甲","pick":true},
    "b": {"name":"乙"},
    "rows": [
      {"name":"报价","a":2240,"b":2350,"unit":"元","better":"low"},
      {"name":"账期","a":60,"b":30,"unit":"天","better":"high"}
    ]
  }
}
```

上面这段画出来的标题:「甲 赢 2 项,乙 赢 0 项」

能取的数:`a` string · `b` string · `aWins` number · `bWins` number · `ties` number · `n` number · `aBest` { id, name, a, b, unit, d, win, winner, word, diff, pct, low } · `bBest` { id, name, a, b, unit, d, win, winner, word, diff, pct, low } · `bWinNames` […] · `aWinNames` […] · `rows` [{ id, name, a, b, unit, d, win, winner, word, diff, pct, low }] · `by` { 每台报价, 开模费, 首批交期, 电芯锁价, 同类产品, 账期 }

图例库里的例子:

- `versus-top2`:剩下两家，选一家等于放弃另一家的什么。标题:「榆木赢 4 项,栖川赢 2 项;选榆木,放弃的是电芯锁价」
- `versus-plan`:两个方案的硬指标。标题:「自建在 2 项上更好,外包上线快 3 个月」

## 公司画像:对方说的和查得到的差多少

### `claims` 自述对记录

只有时间、对象、范围都相同的两个数才判对得上、对不上；口径不同的写 scope，不判。

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `tolerance` |  | 数 | 差在百分之几以内算对得上(单位 %) | `10` |  |
| `rows` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每个数一行 |  |  |
| `rows[].name` | 必填 | 字 | 比的是什么 |  |  |
| `rows[].unit` |  | 字 | 单位 |  |  |
| `rows[].claim` | 必填 | 对象(下面几行) | 对方说的(画成线框) |  |  |
| `rows[].claim.value` | 必填 | 数 | 数 |  |  |
| `rows[].claim.label` |  | 字 | 叫什么 | `"对方自述"` |  |
| `rows[].found` | 必填 | 对象(下面几行) | 我们查到的 |  |  |
| `rows[].found.value` | 必填 | 数 | 数 |  |  |
| `rows[].found.grade` | 必填 | 取值 | 查到的这个数有什么依据<br>`doc` 原文;`ours` 我方所见;`self` 对方自述;`relay` 转述;`infer` 推断;`open` 待确认 |  |  |
| `rows[].found.label` |  | 字 | 叫什么,如「社保记录」;四个字以内,手机上这一栏只有 62 像素 |  |  |
| `rows[].scope` |  | 字 | 两个数的口径不同(年份、范围、对象不一样)时写一句为什么,这一行只摆出来不判「对得上 / 对不上」,比如「自报的是 2026 年全员,社保是 2025 年参保的」 |  |  |

最小例子:

```json
{
  "id": "said",
  "title": "{=f.n} 个数里 {=f.nOff} 个对不上",
  "spec": {
    "type": "claims",
    "rows": [
      {
        "name": "员工人数",
        "unit": "人",
        "claim": {"value":1200},
        "found": {"value":1150,"grade":"doc","label":"社保记录"}
      },
      {
        "name": "月产能",
        "unit": "台",
        "claim": {"value":60000},
        "found": {"value":34000,"grade":"infer","label":"按产线推的"}
      }
    ]
  }
}
```

上面这段画出来的标题:「2 个数里 1 个对不上」

能取的数:`n` number · `nCompared` number · `nScope` number · `scopeNames` […] · `nOff` number · `nOk` number · `worst` { name, unit, claim, found, pct, scope, off, grade, r } · `offNames` […] · `tolerance` number

图例库里的例子:

- `claims-yumu`:对方自己说的数，和查得到的记录对一遍。标题:「榆木说的 4 个数里,3 个和记录对不上,差得最多的是员工人数」
- `claims-shop`:门店、渠道这类自述数字。标题:「渠道商说的 3 个数,2 个对得上」

### `capacity` 我们的单占它多大

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `unit` | 必填 | 字 | 单位,如「台 / 月」 |  |  |
| `capacity` | 必填 | 对象(下面几行) | 它的产能(我们认的那个数) |  |  |
| `capacity.value` | 必填 | 数 | 数 |  |  |
| `capacity.label` |  | 字 | 叫什么 | `"查到的月产能"` |  |
| `capacity.grade` |  | 取值 | 这个数有什么依据<br>`doc` 原文;`ours` 我方所见;`self` 对方自述;`relay` 转述;`infer` 推断;`open` 待确认 |  |  |
| `claimed` |  | 对象(下面几行) | 它自己说的产能,画成虚线框 |  |  |
| `claimed.value` | 必填 | 数 | 数 |  |  |
| `claimed.label` |  | 字 | 叫什么 | `"对方自述产能"` |  |
| `booked` | 必填 | 对象(下面几行) | 已经排给别人的 |  |  |
| `booked.value` | 必填 | 数 | 数 |  |  |
| `booked.label` |  | 字 | 叫什么 | `"已经排给别人"` |  |
| `ours` | 必填 | 对象(下面几行) | 我们的单 |  |  |
| `ours.value` | 必填 | 数 | 数 |  |  |
| `ours.label` |  | 字 | 叫什么 | `"我们的单"` |  |

最小例子:

```json
{
  "id": "share",
  "title": "我们的单占它产能的 {=f.share}%",
  "spec": {
    "type": "capacity",
    "unit": "台 / 月",
    "capacity": {"value":34000},
    "booked": {"value":26000},
    "ours": {"value":3000}
  }
}
```

上面这段画出来的标题:「我们的单占它产能的 8.8%」

能取的数:`capacity` number · `booked` number · `ours` number · `free` number · `share` number · `freeShare` number · `fits` boolean · `shortBy` number · `left` number · `claimed` number · `claimGapPct` number · `bookedPct` number

图例库里的例子:

- `capacity-fit`:我们的单在它那儿算大客户还是小客户。标题:「我们每月 3,000 台,只占榆木产能的 8.8%,排得下」
- `capacity-short`:排不下的情况。标题:「砚池的空档只有 1,500 台,我们的单还差 1,500 台排不下」

### `coverage` 六个方面各查到多少

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `panels` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每个方面一行(工商、规模、工厂……) |  |  |
| `panels[].name` | 必填 | 字 | 方面 |  |  |
| `panels[].grades` | 必填 | 数组,每项取值,至少 1 项 | 这个方面每条信息的出处分级,一条一个方块<br>`doc` 原文;`ours` 我方所见;`self` 对方自述;`relay` 转述;`infer` 推断;`open` 待确认 |  |  |

最小例子:

```json
{
  "id": "depth",
  "title": "{=f.total} 条信息里 {=f.hard} 条有依据",
  "spec": {
    "type": "coverage",
    "panels": [
      {"name":"工商","grades":["doc","doc"]},
      {"name":"规模","grades":["self","doc"]},
      {"name":"风险","grades":["open"]}
    ]
  }
}
```

上面这段画出来的标题:「5 条信息里 3 条有依据」

能取的数:`total` number · `hard` number · `soft` number · `hardPct` number · `weakest` { name, grades, n, hard, soft, ratio } · `noHard` […] · `panels` [{ name, grades, n, hard, soft, ratio }] · `n` number

图例库里的例子:

- `coverage-yumu`:一家公司查到什么程度了。标题:「榆木的 24 条信息里 14 条有依据,最虚的是风险」
- `coverage-thin`:刚接触一家，还没怎么查。标题:「栖川只通过两次电话,14 条信息里只有 4 条有依据」

## 时间:哪一段最紧，谁同时压着几件事

### `milestones` 一条线上的节点

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `today` |  | 日期 YYYY-MM-DD | 今天;给了就画「今天」的位置,并算 daysLeft、next |  |  |
| `deadline` |  | 对象(下面几行) | 硬期限,画成赭石虚线 |  |  |
| `deadline.date` | 必填 | 日期 YYYY-MM-DD | 哪天 |  |  |
| `deadline.label` |  | 字 | 叫什么 | `"期限"` |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 2 项 | 节点,按日期排,不用自己排 |  |  |
| `items[].date` | 必填 | 日期 YYYY-MM-DD | 哪天 |  |  |
| `items[].name` | 必填 | 字 | 节点名 |  |  |
| `items[].status` |  | 取值 | 状态<br>`done` 过了(实心黑);`doing` 在做(蓝);`todo` 还没到(空心);`risk` 有风险(黄) | `"todo"` |  |
| `items[].who` |  | 字 | 谁负责,印在日期后面 |  |  |

最小例子:

```json
{
  "id": "road",
  "title": "离期限还有 {=f.daysLeft} 天,最紧的一段 {=f.tightest.days} 天",
  "spec": {
    "type": "milestones",
    "today": "2027-01-04",
    "deadline": {"date":"2027-04-30","label":"渠道要货"},
    "items": [
      {"date":"2027-01-08","name":"签意向书","status":"doing"},
      {"date":"2027-03-12","name":"试产"},
      {"date":"2027-04-22","name":"出货"}
    ]
  }
}
```

上面这段画出来的标题:「离期限还有 116 天,最紧的一段 41 天」

能取的数:`n` number · `done` number · `risk` […] · `next` { name, date, days } · `tightest` { from, to, days, i } · `slackDays` number · `totalDays` number · `last` { name, date } · `daysLeft` number

图例库里的例子:

- `milestones-ship`:到一个硬期限之前有哪几关。标题:「离渠道要货还有 130 天,最紧的一段只有 18 天」
- `milestones-review`:阶段汇报：做到哪一步了。标题:「5 个节点过了 3 个,下一个是 3 月 15 日的「小批试用」」

### `lanes` 谁在什么时候做什么

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `today` |  | 日期 YYYY-MM-DD | 今天;给了就画一条虚线 |  |  |
| `from` |  | 日期 YYYY-MM-DD | 图从哪天画起;不写就从最早的开始日 |  |  |
| `to` |  | 日期 YYYY-MM-DD | 图画到哪天;超出去的事在右边加「→ 到哪天」 |  |  |
| `lanes` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 一人一行;也可以写 {"$calc": "byWho(todos)"} 从待办数据生成 |  |  |
| `lanes[].who` | 必填 | 字 | 谁 |  | `null` = 没人领(这一行垫黄) |
| `lanes[].tasks` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 这个人手上的事 |  |  |
| `lanes[].tasks[].name` | 必填 | 字 | 事情(条上印的字,写短) |  |  |
| `lanes[].tasks[].start` |  | 日期 YYYY-MM-DD | 哪天开始;start 或 end 不写 = 还没排期,画成虚线小签 |  |  |
| `lanes[].tasks[].end` |  | 日期 YYYY-MM-DD | 哪天结束 |  |  |
| `lanes[].tasks[].status` |  | 取值 | 状态<br>`done` 做完了(实心黑);`doing` 在做(蓝);`todo` 还没开始(空心) | `"todo"` |  |

最小例子:

```json
{
  "id": "who",
  "title": "{=f.busiest.who}同时压着 {=f.busiest.atOnce} 件事,{=f.nUnscheduled} 件还没排期",
  "spec": {
    "type": "lanes",
    "today": "2026-12-22",
    "to": "2027-01-08",
    "lanes": [
      {
        "who": "周见山",
        "tasks": [
          {"name":"拿书面报价","start":"2026-12-22","end":"2027-01-08","status":"doing"},
          {"name":"谈模具","start":"2026-12-28","end":"2027-01-15"}
        ]
      },
      {"who":null,"tasks":[{"name":"查诉讼"}]}
    ]
  }
}
```

上面这段画出来的标题:「周见山同时压着 2 件事,1 件还没排期」

能取的数:`n` number · `people` number · `unowned` number · `unownedNames` […] · `busiest` { who, atOnce, n } · `overloaded` […] · `days` number · `start` string · `end` string · `nUnscheduled` number · `unscheduled` […] · `nBeyond` number · `beyond` […]

图例库里的例子:

- `lanes-january`:接下来几周谁在做什么。标题:「一月上半月周见山同时压着 2 件事;1 件没人领,也还没排期」
- `lanes-launch`:上线前两周的分工。标题:「上线前 11 天,3 个人 5 件事,没有人同时压两件」

### `agenda` 会上的时间花在哪

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `unit` |  | 字 | 时间的单位 | `"分钟"` |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 议题,按开会的顺序 |  |  |
| `items[].name` | 必填 | 字 | 议题 |  |  |
| `items[].minutes` | 必填 | 数 | 谈了多久 |  |  |
| `items[].outcome` | 必填 | 取值 | 最后怎样<br>`agree` 共识;`lean` 倾向(还没拍板);`split` 分歧;`open` 待定 |  |  |

最小例子:

```json
{
  "id": "time",
  "title": "{=f.total} 分钟的会,{=f.longest.minutes} 分钟花在「{=f.longest.name}」上",
  "spec": {
    "type": "agenda",
    "items": [
      {"name":"报价","minutes":16,"outcome":"agree"},
      {"name":"模具归谁","minutes":33,"outcome":"split"},
      {"name":"谁去查诉讼","minutes":8,"outcome":"open"}
    ]
  }
}
```

上面这段画出来的标题:「57 分钟的会,33 分钟花在「模具归谁」上」

能取的数:`total` number · `n` number · `longest` { name, minutes, outcome, outcomeZh, pct } · `longestUnsettled` boolean · `agreeN` number · `agreeMin` number · `agreePct` number · `leanN` number · `leanMin` number · `leanPct` number · `splitN` number · `splitMin` number · `splitPct` number · `openN` number · `openMin` number · `openPct` number · `unsettledN` number · `unsettledMin` number · `unsettledPct` number · `unsettledNames` […]

图例库里的例子:

- `agenda-meeting`:会议纪要：时间花在哪。标题:「90 分钟的会,31 分钟花在「模具归谁」上,最后是分歧」
- `agenda-weekly`:例会。标题:「例会 55 分钟,2 个议题达成共识,2 个还没拍板」

## 决策:什么情况下要改主意

### `switch` 计划在哪几处会改道

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `main` | 必填 | 对象(下面几行) | 现在的计划(蓝色直线) |  |  |
| `main.label` | 必填 | 字 | 计划是什么 |  |  |
| `main.goal` |  | 字 | 线的终点写什么,如「4 月 22 日出货」 |  |  |
| `forks` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 岔口,按时间排 |  |  |
| `forks[].when` | 必填 | 字 | 什么时候到这个岔口,如「1 月 8 日」 |  |  |
| `forks[].if` | 必填 | 字 | 如果…… |  |  |
| `forks[].then` | 必填 | 字 | 就改成…… |  |  |

最小例子:

```json
{
  "id": "turns",
  "title": "有 {=f.n} 处可能改道,最早在 {=f.first.when}",
  "spec": {
    "type": "switch",
    "main": {"label":"和甲做首批","goal":"4 月 22 日出货"},
    "forks": [
      {"when":"1 月 8 日","if":"书面报价高于 1,290 元","then":"改和乙谈"},
      {"when":"3 月 12 日","if":"试产良率低于 92%","then":"首批推到 5 月"}
    ]
  }
}
```

上面这段画出来的标题:「有 2 处可能改道,最早在 1 月 8 日」

能取的数:`n` number · `first` { when, if, then } · `whens` […] · `nFirst` number

图例库里的例子:

- `switch-yumu`:结论成立的前提，和前提不成立时改成什么。标题:「到出货前有 3 处可能改道,最早的一处在 1 月 8 日」
- `switch-plan`:方案汇报里的退路。标题:「自建方案有 2 个退出点」

### `threshold` 离那条线还有多远

所有行共用一把尺（余量占线的百分比），余量差得很远的几行（比如 5% 和 500%）放在一起，小的那行会短到看不清，分成两张图。

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每条线一行 |  |  |
| `items[].name` | 必填 | 字 | 量的是什么 |  |  |
| `items[].value` | 必填 | 数 | 现在的数 |  | `null` = 还没测:这一行排在最后,画虚线框,不进「离线最近」的排名 |
| `items[].limit` | 必填 | 数 | 那条线 |  |  |
| `items[].unit` |  | 字 | 单位 |  |  |
| `items[].better` | 必填 | 取值 | 哪个方向是好的<br>`low` 越低越好;`high` 越高越好 |  |  |
| `items[].note` |  | 字 | 名字下面一行小字,写过线了会怎样 |  |  |
| `items[].d` |  | 整数 | 印几位小数 | `0` |  |
| `items[].scale` |  | 数 | 只在线是 0 时写:这把尺子的全长,余量的百分比按它算(线不是 0 时百分比按线算,写了 scale 会报错) |  |  |
| `items[].when` |  | 字 | value 是 null 时写哪天验证,如「3 月 12 日验证」 |  |  |

另外要满足:

- 线(limit)是 0 时必须写 scale；线不是 0 时不许写 scale
- 百分比 = 余量 ÷ 线；线是 0 时 = 余量 ÷ scale

最小例子:

```json
{
  "id": "lines",
  "title": "离线最近的是{=f.closest.name},余量只有 {=f.closest.marginPct}%",
  "spec": {
    "type": "threshold",
    "items": [
      {"name":"电芯价","value":1180,"limit":1290,"unit":"元","better":"low"},
      {"name":"良率","value":94,"limit":92,"unit":"个百分点","better":"high"},
      {"name":"试产良率","value":null,"limit":92,"unit":"个百分点","better":"high","when":"3 月 12 日验证"}
    ]
  }
}
```

上面这段画出来的标题:「离线最近的是良率,余量只有 2.2%」

能取的数:`n` number · `nMeasured` number · `nPending` number · `pending` […] · `nCrossed` number · `crossed` […] · `nSafe` number · `closest` { name, value, limit, unit, margin, marginPct } · `farthest` { name, value, limit, unit, margin, marginPct } · `order` […]

图例库里的例子:

- `threshold-flip`:几个翻转条件，哪个最近。标题:「离线最近的是出货到渠道要货的余量,余量 6.2%;另有 1 个还没测」
- `threshold-crossed`:已经有条件过线了。标题:「1 个条件已经过线:月活」

## 谁说的:谁站哪边，结论站在什么上面

### `voices` 谁在哪件事上站哪边

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `people` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 到场的人,一人一列 |  |  |
| `people[].name` | 必填 | 字 | 名字 |  |  |
| `people[].role` |  | 字 | 角色,印在名字下面 |  |  |
| `topics` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 议题,一行一个 |  |  |
| `topics[].name` | 必填 | 字 | 议题,写成桌上的那个方案 |  |  |
| `topics[].stances` | 必填 | 数组,每项取值 | 每个人的态度,顺序和 people 一样<br>`for` 赞成桌上的方案(蓝);`against` 反对(赭石);`hold` 有保留(空心) |  | `null` = 没表态(短横) |
| `topics[].outcome` | 必填 | 取值 | 这个议题最后怎样<br>`agree` 共识;`lean` 倾向;`split` 分歧;`open` 待定 |  |  |

另外要满足:

- 每个议题 stances 的个数和 people 一样多，没表态写 null

最小例子:

```json
{
  "id": "stand",
  "title": "{=f.topics} 个议题里 {=f.nSplit} 个有分歧",
  "spec": {
    "type": "voices",
    "people": [{"name":"陆明远","role":"产品"},{"name":"周见山","role":"采购"}],
    "topics": [
      {"name":"先只和甲谈","stances":["for","for"],"outcome":"agree"},
      {"name":"模具归我们","stances":["hold","against"],"outcome":"split"},
      {"name":"谁去查诉讼","stances":[null,"against"],"outcome":"open"}
    ]
  }
}
```

上面这段画出来的标题:「3 个议题里 1 个有分歧」

能取的数:`topics` number · `people` number · `nSplit` number · `splitNames` […] · `nOpen` number · `nAgree` number · `quiet` { name, n } · `against` { name, n } · `unanimous` number

图例库里的例子:

- `voices-meeting`:会议纪要：每个议题上谁站哪边。标题:「5 个议题里 1 个有分歧:我们出开模费,模具归我们」
- `voices-review`:评审会。标题:「评审的 3 条意见里,2 条全票通过」

### `assay` 每条结论站在什么上面

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每条结论一行 |  |  |
| `items[].name` | 必填 | 字 | 结论 |  |  |
| `items[].grades` | 必填 | 数组,每项取值,至少 1 项 | 这条结论的每处出处,一处一个方块<br>`doc` 原文;`ours` 我方所见;`self` 对方自述;`relay` 转述;`infer` 推断;`open` 待确认 |  |  |

最小例子:

```json
{
  "id": "rests",
  "title": "{=f.n} 条结论里有 {=f.nNoHard} 条没有硬依据",
  "spec": {
    "type": "assay",
    "items": [{"name":"甲的报价最低","grades":["doc","doc"]},{"name":"甲能锁价 90 天","grades":["self"]}]
  }
}
```

上面这段画出来的标题:「2 条结论里有 1 条没有硬依据」

能取的数:`n` number · `nNoHard` number · `noHard` […] · `solid` number · `one` number · `sources` number · `weakest` { name, grades, n, hard }

图例库里的例子:

- `assay-claims`:几条结论各自有多少依据。标题:「5 条结论里有 2 条没有任何硬依据」
- `assay-research`:调研总结的几条发现。标题:「调研的 3 条发现用了 10 处出处,1 条有两处以上硬依据」

### `hops` 一句话转了几道手

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `us` |  | 字 | 最后听到的人,画在最右边 | `"我们"` |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每句话一行 |  |  |
| `items[].claim` | 必填 | 字 | 那句话 |  |  |
| `items[].hops` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 从最初说这话的人,排到传给我们的人 |  |  |
| `items[].hops[].who` | 必填 | 字 | 谁 |  |  |

最小例子:

```json
{
  "id": "hands",
  "title": "{=f.n} 句话里 {=f.nFar} 句不是当面听到的",
  "spec": {
    "type": "hops",
    "items": [
      {"claim":"电芯 1,180 元","hops":[{"who":"电芯厂"},{"who":"甲的销售"}]},
      {"claim":"排期留到 1 月 15 日","hops":[{"who":"乙的销售"}]}
    ]
  }
}
```

上面这段画出来的标题:「2 句话里 1 句不是当面听到的」

能取的数:`n` number · `nDirect` number · `nFar` number · `farNames` […] · `farthest` { claim, hops, layers }

图例库里的例子:

- `hops-quotes`:一个数是怎么传到我们这儿的。标题:「4 句关键的话里,2 句不是当面听到的」
- `hops-news`:传闻。标题:「「对手要降价」这句话转了 2 道才到我们这」

## 关系:东西从谁到谁，哪样归谁

### `flow` 东西从谁到谁

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `cols` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 一列一层,从左到右(手机上从上到下) |  |  |
| `cols[].title` |  | 字 | 这一层叫什么,印在顶上 |  |  |
| `cols[].nodes` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 这一层的节点 |  |  |
| `cols[].nodes[].id` | 必填 | 字 | 连线用的名字 |  |  |
| `cols[].nodes[].name` | 必填 | 字 | 印出来的名字 |  |  |
| `cols[].nodes[].sub` |  | 字 | 名字下面一行小字 |  |  |
| `cols[].nodes[].side` |  | 取值 | 是谁的;不写 = 第三方(只画灰框)<br>`ours` 我们(蓝);`theirs` 对方(赭石框);`open` 还没定(黄) |  |  |
| `cols[].nodes[].single` |  | true / false 或 字 | 只有这一个可选:写 true 节点下面标「只有这一家」,写一句话就标这句话(比如「只有一个人能批」) | `false` |  |
| `links` | 必填 | 数组,每项是对象(下面几行) | 连线 |  |  |
| `links[].from` | 必填 | 字 | 起点节点的 id |  |  |
| `links[].to` | 必填 | 字 | 终点节点的 id |  |  |
| `links[].label` |  | 字 | 线上的字 |  |  |
| `links[].weak` |  | true / false | 还不稳的一条,画赭石虚线 | `false` |  |

另外要满足:

- links 的 from / to 要是 nodes 里有的 id

最小例子:

```json
{
  "id": "chain",
  "title": "{=f.nodes} 个环节里 {=f.nSingle} 个只有一家",
  "spec": {
    "type": "flow",
    "cols": [
      {"title":"料","nodes":[{"id":"cell","name":"电芯厂","side":"theirs","single":true}]},
      {"title":"做","nodes":[{"id":"oem","name":"代工厂","side":"theirs"}]},
      {"title":"卖","nodes":[{"id":"us","name":"我们的仓","side":"ours"}]}
    ],
    "links": [{"from":"cell","to":"oem","label":"电芯"},{"from":"oem","to":"us","label":"整机"}]
  }
}
```

上面这段画出来的标题:「3 个环节里 1 个只有一家」

能取的数:`nodes` number · `links` number · `hub` { name, in } · `singles` […] · `nSingle` number · `weak` number · `open` […]

图例库里的例子:

- `flow-supply`:一台产品里的东西从哪来。标题:「7 个环节里有 1 个只有一家可选:电芯厂」
- `flow-approve`:一件事要经过谁。标题:「一笔付款要过 4 个人,都汇到财务这里」

### `owners` 哪样东西归谁

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `ours` |  | 字 | 我们这边叫什么 | `"我们"` |  |
| `theirs` |  | 字 | 对方叫什么 | `"对方"` |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 每样东西一行 |  |  |
| `items[].name` | 必填 | 字 | 东西 |  |  |
| `items[].note` |  | 字 | 名字下面一行小字 |  |  |
| `items[].owner` | 必填 | 取值 | 归谁<br>`ours` 归我们(蓝);`theirs` 归对方(赭石框);`shared` 两边各一份(绿);`open` 没说定(黄) |  |  |

最小例子:

```json
{
  "id": "own",
  "title": "{=f.n} 样东西里 {=f.nOpen} 样还没说定",
  "spec": {
    "type": "owners",
    "theirs": "甲",
    "items": [
      {"name":"图纸","owner":"ours"},
      {"name":"模具","owner":"open","note":"甲想要"},
      {"name":"治具","owner":"theirs"}
    ]
  }
}
```

上面这段画出来的标题:「3 样东西里 1 样还没说定」

能取的数:`n` number · `nOurs` number · `nTheirs` number · `nOpen` number · `nShared` number · `openNames` […] · `theirsNames` […] · `oursNames` […]

图例库里的例子:

- `owners-yumu`:换一家厂的时候，哪些带得走。标题:「7 样东西里,2 样归我们,2 样还没说定」
- `owners-agency`:外包合同里的归属。标题:「外包做完以后,1 样东西留在对方手里」

## 进度:推了什么，说好的做完没有，卡在谁那里

### `moves` 每件事往前走了几步

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `period` |  | 字 | 这段时间叫什么,印在图头和分组上 | `"这周"` |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 一件事一行;推进了的在前,没动的自动排到后面 |  |  |
| `items[].name` | 必填 | 字 | 事情 |  |  |
| `items[].steps` | 必填 | 数组,每项是字,至少 2 项 | 这件事从头到尾分几步,每步一个名字(写短) |  |  |
| `items[].from` | 必填 | 整数 | 这段时间开始前做完了几步 |  |  |
| `items[].to` | 必填 | 整数 | 现在做完了几步;和 from 一样 = 没动 |  |  |
| `items[].why` |  | 字 | 为了什么,印在名字下面 |  |  |
| `items[].did` |  | 字 | 做了什么 |  |  |
| `items[].got` |  | 字 | 得到什么(推进了的写) |  |  |
| `items[].stuck` |  | 字 | 没动的写卡在哪 |  |  |

另外要满足:

- from 在 0 到步数之间；to 不比步数多，也不比 from 小（进度不往回算，返工写进 stuck）

最小例子:

```json
{
  "id": "week",
  "title": "{=f.period} {=f.n} 件事推了 {=f.moved} 件,{=f.stalled} 件没动",
  "spec": {
    "type": "moves",
    "items": [
      {"name":"电芯锁价","steps":["口头价","书面价","进合同","锁价函"],"from":3,"to":4,"got":"锁到 6 月底"},
      {"name":"包装","steps":["设计","打样","跌落","定稿"],"from":1,"to":1,"stuck":"打样厂没复工"}
    ]
  }
}
```

上面这段画出来的标题:「这周 2 件事推了 1 件,1 件没动」

能取的数:`period` string · `n` number · `moved` number · `stalled` number · `movedNames` […] · `stalledNames` […] · `steps` number · `finished` number · `finishedNames` […] · `top` { name, steps, now } · `stuckAt` [{ name, step }]

图例库里的例子:

- `moves-week`:周报：这周每件事往前走了几步，哪几件没动。标题:「这周 5 件事推了 3 件,一共往前走了 3 步;2 件没动」
- `moves-day`:日报：今天推了什么，做了什么、得到什么。标题:「今天 3 件事推了 2 件,充电口换料在等样」

### `slips` 说好的日子和做完的日子

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `today` | 必填 | 日期 YYYY-MM-DD | 今天;没做完的事按它算过了几天 |  |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 说好要做完的事,一件一行,按说好的日子排 |  |  |
| `items[].name` | 必填 | 字 | 事情 |  |  |
| `items[].who` |  | 字 | 谁做,印在名字下面 |  |  |
| `items[].plan` | 必填 | 日期 YYYY-MM-DD | 说好哪天做完 |  |  |
| `items[].done` |  | 日期 YYYY-MM-DD | 哪天做完的;没做完不写 |  |  |
| `items[].eta` |  | 日期 YYYY-MM-DD | 没做完的:新说的哪天做完;没人给新日子就不写 |  |  |

另外要满足:

- done 和 eta 不同时写；done 不晚于 today

最小例子:

```json
{
  "id": "promised",
  "title": "说好的 {=f.n} 件,按时 {=f.onTime} 件,{=f.slipped} 件没按时",
  "spec": {
    "type": "slips",
    "today": "2027-02-19",
    "items": [
      {"name":"锁价函","plan":"2027-02-18","done":"2027-02-17"},
      {"name":"第一次试模","plan":"2027-02-19","eta":"2027-02-23"},
      {"name":"渠道回首批数量","plan":"2027-02-17"}
    ]
  }
}
```

上面这段画出来的标题:「说好的 3 件,按时 1 件,2 件没按时」

能取的数:`n` number · `today` string · `done` number · `onTime` number · `early` number · `late` number · `lateNames` […] · `moved` number · `movedNames` […] · `lost` number · `lostNames` […] · `open` number · `notDone` number · `slipped` number · `worst` { name, days, to, done } · `slipDays` number

图例库里的例子:

- `slips-week`:周报：上周说好这周做完的，做完没有。标题:「说好这周做完的 6 件,按时 2 件;包装第一版打样推得最远,5 天」
- `slips-launch`:阶段汇报、周报：一个月里定过的几个日子守住没有。标题:「上线前定的 5 个日子,3 个没守住;安全评审连新日子都没有」

### `trail` 一件事一周一周走到哪

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `name` |  | 字 | 这件事叫什么,图算出的数里带着它 |  |  |
| `stages` | 必填 | 数组,每项是字,至少 2 项 | 从头到尾的几步,按顺序,写短 |  |  |
| `from` |  | 整数 | 第一周开始前已经做完几步 | `0` |  |
| `weeks` | 必填 | 数组,每项是对象(下面几行),至少 2 项 | 一周一项,按时间排 |  |  |
| `weeks[].label` | 必填 | 字 | 这一周叫什么,如「2/15 周」 |  |  |
| `weeks[].at` | 必填 | 整数 | 这一周结束时一共做完了几步 |  |  |
| `weeks[].plan` |  | 整数 | 计划这一周结束时做完几步(画成虚线) |  |  |
| `weeks[].note` |  | 字 | 这一周发生了什么,写短 |  |  |

另外要满足:

- from、每周的 at 和 plan 都在 0 到步数之间；at 一周比一周不小（返工写进 note）

最小例子:

```json
{
  "id": "mold",
  "title": "{=f.name}走了 {=f.weeks} 周,{=f.slow} 周该走没走,比计划慢 {=f.behind} 步",
  "spec": {
    "type": "trail",
    "name": "模具",
    "stages": ["图纸","钢料","前模","后模","试模"],
    "weeks": [
      {"label":"1 周","at":1,"plan":1},
      {"label":"2 周","at":1,"plan":2},
      {"label":"3 周","at":3,"plan":4}
    ]
  }
}
```

上面这段画出来的标题:「模具走了 3 周,1 周该走没走,比计划慢 1 步」

能取的数:`name` string · `weeks` number · `stages` number · `from` number · `at` number · `moved` number · `now` string · `next` string · `flat` number · `flatWeeks` […] · `slow` number · `slowWeeks` […] · `pause` number · `pauseWeeks` […] · `behind` number · `ahead` number · `planNow` string · `first` string · `last` string

图例库里的例子:

- `trail-mold`:周报：一件事走了好几周，哪几周没动，比计划差多少。标题:「模具走了 6 周,做到「后模加工」;2 周该走没走,比计划慢 2 步」

### `blocked` 卡着的事在等谁

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `today` | 必填 | 日期 YYYY-MM-DD | 今天 |  |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 卡着的事,一件一行;按等了多久自动排 |  |  |
| `items[].name` | 必填 | 字 | 卡着的事 |  |  |
| `items[].who` | 必填 | 字 | 在等谁 |  |  |
| `items[].since` | 必填 | 日期 YYYY-MM-DD | 从哪天开始等 |  |  |
| `items[].need` |  | 日期 YYYY-MM-DD | 最晚哪天要拿到;过了就耽误后面 |  |  |
| `items[].promised` |  | 日期 YYYY-MM-DD | 对方答应哪天给;没答应就不写(印「没给日期」,垫黄) |  |  |
| `items[].holds` |  | 字 | 它卡着后面哪件事 |  |  |
| `items[].next` |  | 字 | 我这边下一步做什么 |  |  |

另外要满足:

- since 不晚于 today;need 不早于 since

最小例子:

```json
{
  "id": "wait",
  "title": "{=f.n} 件事卡着,最久的等了 {=f.longest.days} 天,{=f.noDate} 件对方没给日期",
  "spec": {
    "type": "blocked",
    "today": "2027-02-19",
    "items": [
      {"name":"首批数量","who":"渠道","since":"2027-02-10","need":"2027-02-26"},
      {"name":"包装打样","who":"包装厂","since":"2027-02-12","promised":"2027-02-24"}
    ]
  }
}
```

上面这段画出来的标题:「2 件事卡着,最久的等了 9 天,1 件对方没给日期」

能取的数:`n` number · `longest` { name, who, days, left, promised } · `total` number · `byWho` [{ who, n }] · `whoTop` { who, n } · `people` number · `noDate` number · `noDateNames` […] · `overdue` number · `overdueNames` […] · `dueSoon` { name, who, left, need }

图例库里的例子:

- `blocked-wait`:周报、日报：卡着的事在等谁，等了多久，还剩几天。标题:「4 件事卡着,最久的「首批到底要几台」等了 9 天,2 件对方没给日期」

### `fortnight` 下两周排在哪几天

| 字段 | 必填 | 写什么 | 说明和取值 | 不写时 | 能写 null |
|---|---|---|---|---|---|
| `start` | 必填 | 日期 YYYY-MM-DD | 第一天,一般是下周一 |  |  |
| `days` |  | 整数 | 画几天 | `14` |  |
| `today` |  | 日期 YYYY-MM-DD | 今天;落在范围里画一条虚线 |  |  |
| `off` |  | 数组,每项是日期 YYYY-MM-DD | 放假的日子;周六周日不用写 |  |  |
| `items` | 必填 | 数组,每项是对象(下面几行),至少 1 项 | 一件事一行,按开始的日子排 |  |  |
| `items[].name` | 必填 | 字 | 事情 |  |  |
| `items[].who` |  | 字 | 谁做 |  |  |
| `items[].start` | 必填 | 日期 YYYY-MM-DD | 哪天开始;早于第一天的从第一天画起 |  |  |
| `items[].end` | 必填 | 日期 YYYY-MM-DD | 哪天做完 |  |  |
| `items[].status` |  | 取值 | 状态<br>`doing` 已经在做(蓝);`todo` 还没开始(空心) | `"todo"` |  |
| `items[].out` |  | 字 | 做完那天要交的东西或要开的会,画成菱形,写短 |  |  |
| `items[].wait` |  | 对象(下面几行) | 要先拿到别人的东西,画成黄点 |  |  |
| `items[].wait.who` | 必填 | 字 | 等谁 |  |  |
| `items[].wait.by` | 必填 | 日期 YYYY-MM-DD | 最晚哪天要拿到 |  |  |
| `items[].wait.what` |  | 字 | 等什么 |  |  |

另外要满足:

- days 在 5 到 28 之间；每件事的 end 不早于 start，而且和画的这几天有重叠；wait.by 落在画的这几天里

最小例子:

```json
{
  "id": "next",
  "title": "下两周 {=f.n} 件事,{=f.outs} 样要交,{=f.waits} 件要先等别人",
  "spec": {
    "type": "fortnight",
    "start": "2027-02-22",
    "items": [
      {"name":"试模","start":"2027-02-22","end":"2027-02-23","out":"第一次试模"},
      {
        "name": "包装打样",
        "start": "2027-02-24",
        "end": "2027-03-03",
        "wait": {"who":"包装厂","by":"2027-02-24"}
      }
    ]
  }
}
```

上面这段画出来的标题:「下两周 2 件事,1 样要交,1 件要先等别人」

能取的数:`n` number · `days` number · `start` string · `end` string · `outs` number · `outNames` […] · `firstOut` { name, out, date } · `waits` number · `waitWho` […] · `firstWait` { name, who, what, by } · `peak` { n, date, days } · `people` number

图例库里的例子:

- `fortnight-next`:周报：下两周排在哪几天，哪天要交，哪件要先等人。标题:「下两周 5 件事,5 样要交;2 件要先等别人,最早的是 2 月 24 日」

