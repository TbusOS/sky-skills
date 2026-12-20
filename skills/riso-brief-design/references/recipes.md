# 图型手册

> 这个文件是 `scripts/build.mjs` 从图例库(`templates/src/*.mjs`)生成的,别手改。
> 共 26 种图型、47 张图例。字段是从图例里读出来的:图例用到的字段这里才有。

怎么读这一页:**字段**是写在 `figures.json` 里那张图的 `spec` 里的东西;**能取的数**是画完以后图自己算出来的,
正文里写 `{=fig.<图的 id>.<名字>}` 取(id 里的 `-` 换成 `_`),图自己的标题和说明里写 `{=f.<名字>}`。

## 钱:报价、成本、这笔账有多硬

### `overrun` 超出上限多少

- `overrun-four`:几家都超了预算，要看谁超得少。标题:「四家都超上限,榆木只超 35 元,南屿超的是它的 11.3 倍」
- `overrun-under`:有人在预算里，有人超了。标题:「三个方案里只有租用仓在预算内,自建仓超 85 万」

字段:

- `unit`: `"…"`
- `limit`: `{ label: "…", value: number }`
- `items`: `[{ name: "…", value: number, pick: boolean }, …]`
- `pickLabel`: `"…"`

能取的数:

- `limit`: number
- `n`: number
- `nOver`: number
- `min`: { name, value, over, pick, note }
- `max`: { name, value, over, pick, note }
- `pick`: { name, value, over, pick, note }
- `times`: number
- `pickPct`: number
- `spreadPct`: number

### `breakdown` 拆开看差在哪一项

- `breakdown-four`:几份报价要逐项对，找出差在哪一项。标题:「差得最多的是电芯:最高的砚池比最低的南屿贵 170 元」
- `breakdown-two`:两份报价对比。标题:「青禾在设备上省了 26 万,另外 2 项又多花 20 万」

字段:

- `unit`: `"…"`
- `limit`: `number`
- `cols`: `[{ name: "…", pick: boolean }, …]`
- `rows`: `[{ name: "…", values: [number, …] }, …]`

能取的数:

- `totals`: [{ name, total, over }]
- `big`: { name, values, min, max, spread, maxName, minName }
- `low`: { name, total }
- `high`: { name, total }
- `gap`: number
- `gapPct`: number
- `pick`: { name, total, rowsCheapest }
- `rows`: number
- `vs`: { other, save, extra, nSave, nExtra, saveNames, extraNames, bigSave, bigExtra }

### `hardness` 这笔账有多硬

- `hardness-quote`:一个总数里有几项只是口头说的。标题:「榆木报的 2,240 元里,写在纸上的只有 43%」
- `hardness-budget`:预算表里哪些是估的。标题:「明年 586 万预算里,192 万还没有合同或报价」

字段:

- `unit`: `"…"`
- `items`: `[{ name: "…", value: number, grade: "…" }, …]`

能取的数:

- `total`: number
- `hard`: number
- `soft`: number
- `hardPct`: number
- `softPct`: number
- `nHard`: number
- `nSoft`: number
- `softTop`: { name, value, grade }
- `n`: number

### `budget` 从售价倒推能花多少

- `budget-back`:上限是怎么来的。标题:「零售价 3,500 元,一刀一刀切完,每台最多能花 2,205 元」

字段:

- `unit`: `"…"`
- `price`: `{ label: "…", value: number }`
- `cuts`: `[{ name: "…", value: number }, …]`
- `quote`: `{ name: "…", value: number }`

能取的数:

- `price`: number
- `cut`: number
- `limit`: number
- `quote`: number
- `over`: number
- `overPct`: number
- `n`: number

### `sensitivity` 哪个数一动结论就翻

- `sensitivity-cell`:哪个假设一变，结论就翻。标题:「5 个会变的数里,只有电芯价够得着那条线」

字段:

- `unit`: `"…"`
- `base`: `{ label: "…", value: number }`
- `flip`: `{ label: "…", value: number }`
- `items`: `[{ name: "…", down: number, up: number, grade: "…" }, …]`

能取的数:

- `base`: number
- `flip`: number
- `room`: number
- `n`: number
- `widest`: { name, grade, note, low, high }
- `flippers`: […]
- `nFlip`: number

## 比较:几家用同一把尺子量

### `matrix` 同一把尺子逐条对

- `matrix-four`:多家用同一组条件筛。标题:「6 个条件对下来,砚池和南屿各有一条硬条件过不了」
- `matrix-two`:两个方案逐条对。标题:「两个方案都没有硬条件过不了,还有 2 处没核实」

字段:

- `cols`: `[{ name: "…", pick: boolean }, …]`
- `rows`: `[{ name: "…", need: "…", must: boolean, cells: [{…}, …] }, …]`
- `pickLabel`: `"…"`

能取的数:

- `cols`: [{ name, pick, pass, part, fail, ask, out, outBy }]
- `pick`: { name, pick, pass, part, fail, ask, out, outBy }
- `nAsk`: number
- `asks`: [{ row, col }]
- `nOut`: number
- `out`: [{ name, pick, pass, part, fail, ask, out, outBy }]
- `rows`: number
- `must`: number

### `rulers` 每把尺子上各家排在哪

- `rulers-four`:几家在几个数上各排第几。标题:「榆木在 5 把尺子里有 2 把排最前,但做过的同类产品垫底」
- `rulers-three`:三个候选在几项指标上。标题:「三处选址里,河西在租金上最好,通勤上过了线」

字段:

- `cols`: `[{ name: "…", pick: boolean }, …]`
- `rows`: `[{ name: "…", unit: "…", better: "…", limit: number, limitLabel: "…", values: [number, …] }, …]`

能取的数:

- `rows`: [{ name, best, worst, bestValue, pickRank, pickLast, beyond, pickBeyond }]
- `n`: number
- `pick`: string
- `pickLeads`: number
- `pickBeyond`: […]
- `nBeyond`: number
- `pickWorst`: […]

### `versus` 两家正面比

- `versus-top2`:剩下两家，选一家等于放弃另一家的什么。标题:「榆木赢 4 项,栖川赢 2 项;选榆木,放弃的是电芯锁价」
- `versus-plan`:两个方案的硬指标。标题:「自建在 2 项上更好,外包上线快 3 个月」

字段:

- `a`: `{ name: "…", pick: boolean }`
- `b`: `{ name: "…" }`
- `rows`: `[{ name: "…", a: number, b: number, unit: "…", better: "…" }, …]`

能取的数:

- `a`: string
- `b`: string
- `aWins`: number
- `bWins`: number
- `ties`: number
- `n`: number
- `aBest`: { id, name, a, b, unit, d, win, winner, word, diff, pct, low }
- `bBest`: { id, name, a, b, unit, d, win, winner, word, diff, pct, low }
- `bWinNames`: […]
- `aWinNames`: […]
- `rows`: [{ id, name, a, b, unit, d, win, winner, word, diff, pct, low }]
- `by`: { 每台报价, 开模费, 首批交期, 电芯锁价, 同类产品, 账期 }

## 公司画像:对方说的和查得到的差多少

### `claims` 自述对记录

- `claims-yumu`:对方自己说的数，和查得到的记录对一遍。标题:「榆木说的 4 个数里,3 个和记录对不上,差得最多的是员工人数」
- `claims-shop`:门店、渠道这类自述数字。标题:「渠道商说的 3 个数,2 个对得上」

字段:

- `rows`: `[{ name: "…", unit: "…", claim: {…}, found: {…} }, …]`
- `tolerance`: `number`

能取的数:

- `n`: number
- `nOff`: number
- `nOk`: number
- `worst`: { name, unit, claim, found, pct, off, grade, r }
- `offNames`: […]
- `tolerance`: number

### `capacity` 我们的单占它多大

- `capacity-fit`:我们的单在它那儿算大客户还是小客户。标题:「我们每月 3,000 台,只占榆木产能的 8.8%,排得下」
- `capacity-short`:排不下的情况。标题:「砚池的空档只有 1,500 台,我们的单还差 1,500 台排不下」

字段:

- `unit`: `"…"`
- `capacity`: `{ value: number, label: "…" }`
- `claimed`: `{ value: number }`
- `booked`: `{ value: number, label: "…" }`
- `ours`: `{ value: number, label: "…" }`

能取的数:

- `capacity`: number
- `booked`: number
- `ours`: number
- `free`: number
- `share`: number
- `freeShare`: number
- `fits`: boolean
- `shortBy`: number
- `left`: number
- `claimed`: number
- `claimGapPct`: number
- `bookedPct`: number

### `coverage` 六个方面各查到多少

- `coverage-yumu`:一家公司查到什么程度了。标题:「榆木的 24 条信息里 14 条有依据,最虚的是风险」
- `coverage-thin`:刚接触一家，还没怎么查。标题:「栖川只通过两次电话,14 条信息里只有 4 条有依据」

字段:

- `panels`: `[{ name: "…", grades: ["…", …] }, …]`

能取的数:

- `total`: number
- `hard`: number
- `soft`: number
- `hardPct`: number
- `weakest`: { name, grades, n, hard, soft, ratio }
- `noHard`: […]
- `panels`: [{ name, grades, n, hard, soft, ratio }]
- `n`: number

## 时间:哪一段最紧，谁同时压着几件事

### `milestones` 一条线上的节点

- `milestones-ship`:到一个硬期限之前有哪几关。标题:「离渠道要货还有 130 天,最紧的一段只有 18 天」
- `milestones-review`:阶段汇报：做到哪一步了。标题:「5 个节点过了 3 个,下一个是 3 月 15 日 的「小批试用」」

字段:

- `today`: `"…"`
- `deadline`: `{ date: "…", label: "…" }`
- `items`: `[{ date: "…", name: "…", status: "…" }, …]`

能取的数:

- `n`: number
- `done`: number
- `risk`: […]
- `next`: { name, date, days }
- `tightest`: { from, to, days, i }
- `slackDays`: number
- `totalDays`: number
- `last`: { name, date }
- `daysLeft`: number

### `lanes` 谁在什么时候做什么

- `lanes-january`:接下来几周谁在做什么。标题:「一月上半月周见山同时压着 2 件事,还有 1 件没人领」
- `lanes-launch`:上线前两周的分工。标题:「上线前 11 天,3 个人 5 件事,没有人同时压两件」

字段:

- `today`: `"…"`
- `lanes`: `[{ who: "…", tasks: [{…}, …] }, …]`

能取的数:

- `n`: number
- `people`: number
- `unowned`: number
- `unownedNames`: […]
- `busiest`: { who, atOnce, n }
- `overloaded`: […]
- `days`: number
- `start`: string
- `end`: string

### `agenda` 会上的时间花在哪

- `agenda-meeting`:会议纪要：时间花在哪。标题:「90 分钟的会,31 分钟花在「模具归谁」上,最后是分歧」
- `agenda-weekly`:例会。标题:「例会 55 分钟,2 个议题达成共识,2 个还没拍板」

字段:

- `items`: `[{ name: "…", minutes: number, outcome: "…" }, …]`

能取的数:

- `total`: number
- `n`: number
- `longest`: { name, minutes, outcome, outcomeZh, pct }
- `longestUnsettled`: boolean
- `agreeN`: number
- `agreeMin`: number
- `agreePct`: number
- `leanN`: number
- `leanMin`: number
- `leanPct`: number
- `splitN`: number
- `splitMin`: number
- `splitPct`: number
- `openN`: number
- `openMin`: number
- `openPct`: number
- `unsettledN`: number
- `unsettledMin`: number
- `unsettledPct`: number
- `unsettledNames`: […]

## 决策:什么情况下要改主意

### `switch` 计划在哪几处会改道

- `switch-yumu`:结论成立的前提，和前提不成立时改成什么。标题:「到出货前有 3 处可能改道,最早的一处在 1 月 8 日」
- `switch-plan`:方案汇报里的退路。标题:「自建方案有 2 个退出点」

字段:

- `main`: `{ label: "…", goal: "…" }`
- `forks`: `[{ when: "…", if: "…", then: "…" }, …]`

能取的数:

- `n`: number
- `first`: { when, if, then }
- `whens`: […]

### `threshold` 离那条线还有多远

- `threshold-flip`:几个翻转条件，哪个最近。标题:「离线最近的是出货到渠道要货的余量,余量 6.2%;另有 1 个还没测」
- `threshold-crossed`:已经有条件过线了。标题:「1 个条件已经过线:月活」

字段:

- `items`: `[{ name: "…", note: "…", value: number, limit: number, unit: "…", better: "…" }, …]`

能取的数:

- `n`: number
- `nMeasured`: number
- `nPending`: number
- `pending`: […]
- `nCrossed`: number
- `crossed`: […]
- `nSafe`: number
- `closest`: { name, value, limit, unit, margin, marginPct }
- `farthest`: { name, value, limit, unit, margin, marginPct }
- `order`: […]

## 谁说的:谁站哪边，结论站在什么上面

### `voices` 谁在哪件事上站哪边

- `voices-meeting`:会议纪要：每个议题上谁站哪边。标题:「5 个议题里 1 个有分歧:我们出开模费,模具归我们」
- `voices-review`:评审会。标题:「评审的 3 条意见里,2 条全票通过」

字段:

- `people`: `[{ name: "…", role: "…" }, …]`
- `topics`: `[{ name: "…", stances: ["…", …], outcome: "…" }, …]`

能取的数:

- `topics`: number
- `people`: number
- `nSplit`: number
- `splitNames`: […]
- `nOpen`: number
- `nAgree`: number
- `quiet`: { name, n }
- `against`: { name, n }
- `unanimous`: number

### `assay` 每条结论站在什么上面

- `assay-claims`:几条结论各自有多少依据。标题:「5 条结论里有 2 条没有任何硬依据」
- `assay-research`:调研总结的几条发现。标题:「调研的 3 条发现用了 10 处出处,1 条有两处以上硬依据」

字段:

- `items`: `[{ name: "…", grades: ["…", …] }, …]`

能取的数:

- `n`: number
- `nNoHard`: number
- `noHard`: […]
- `solid`: number
- `one`: number
- `sources`: number
- `weakest`: { name, grades, n, hard }

### `hops` 一句话转了几道手

- `hops-quotes`:一个数是怎么传到我们这儿的。标题:「4 句关键的话里,2 句不是当面听到的」
- `hops-news`:传闻。标题:「「对手要降价」这句话转了 2 道才到我们这」

字段:

- `items`: `[{ claim: "…", hops: [{…}, …] }, …]`

能取的数:

- `n`: number
- `nDirect`: number
- `nFar`: number
- `farNames`: […]
- `farthest`: { claim, hops, layers }

## 关系:东西从谁到谁，哪样归谁

### `flow` 东西从谁到谁

- `flow-supply`:一台产品里的东西从哪来。标题:「7 个环节里有 1 个只有一家可选:电芯厂」
- `flow-approve`:一件事要经过谁。标题:「一笔付款要过 4 个人,都汇到财务这里」

字段:

- `cols`: `[{ title: "…", nodes: [{…}, …] }, …]`
- `links`: `[{ from: "…", to: "…", label: "…" }, …]`

能取的数:

- `nodes`: number
- `links`: number
- `hub`: { name, in }
- `singles`: […]
- `nSingle`: number
- `weak`: number
- `open`: […]

### `owners` 哪样东西归谁

- `owners-yumu`:换一家厂的时候，哪些带得走。标题:「7 样东西里,2 样归我们,2 样还没说定」
- `owners-agency`:外包合同里的归属。标题:「外包做完以后,1 样东西留在对方手里」

字段:

- `theirs`: `"…"`
- `items`: `[{ name: "…", owner: "…" }, …]`

能取的数:

- `n`: number
- `nOurs`: number
- `nTheirs`: number
- `nOpen`: number
- `nShared`: number
- `openNames`: […]
- `theirsNames`: […]
- `oursNames`: […]

## 进度:推了什么，说好的做完没有，卡在谁那里

### `moves` 每件事往前走了几步

- `moves-week`:周报：这周每件事往前走了几步，哪几件没动。标题:「这周 5 件事推了 3 件,一共往前走了 3 步;2 件没动」
- `moves-day`:日报：今天推了什么，做了什么、得到什么。标题:「今天 3 件事推了 2 件,充电口换料在等样」

字段:

- `period`: `"…"`
- `items`: `[{ name: "…", why: "…", steps: ["…", …], from: number, to: number, got: "…" }, …]`

能取的数:

- `period`: string
- `n`: number
- `moved`: number
- `stalled`: number
- `movedNames`: […]
- `stalledNames`: […]
- `steps`: number
- `finished`: number
- `finishedNames`: […]
- `top`: { name, steps, now }
- `stuckAt`: [{ name, step }]

### `slips` 说好的日子和做完的日子

- `slips-week`:周报：上周说好这周做完的，做完没有。标题:「说好这周做完的 6 件,按时 2 件;包装第一版打样推得最远,5 天」
- `slips-launch`:阶段汇报、周报：一个月里定过的几个日子守住没有。标题:「上线前定的 5 个日子,3 个没守住;安全评审连新日子都没有」

字段:

- `today`: `"…"`
- `items`: `[{ name: "…", who: "…", plan: "…", done: "…" }, …]`

能取的数:

- `n`: number
- `today`: string
- `done`: number
- `onTime`: number
- `early`: number
- `late`: number
- `lateNames`: […]
- `moved`: number
- `movedNames`: […]
- `lost`: number
- `lostNames`: […]
- `open`: number
- `notDone`: number
- `slipped`: number
- `worst`: { name, days, to, done }
- `slipDays`: number

### `trail` 一件事一周一周走到哪

- `trail-mold`:周报：一件事走了好几周，哪几周没动，比计划差多少。标题:「模具走了 6 周,做到「后模加工」;2 周该走没走,比计划慢 2 步」

字段:

- `name`: `"…"`
- `stages`: `["…", …]`
- `weeks`: `[{ label: "…", at: number, plan: number, note: "…" }, …]`

能取的数:

- `name`: string
- `weeks`: number
- `stages`: number
- `from`: number
- `at`: number
- `moved`: number
- `now`: string
- `next`: string
- `flat`: number
- `flatWeeks`: […]
- `slow`: number
- `slowWeeks`: […]
- `pause`: number
- `pauseWeeks`: […]
- `behind`: number
- `ahead`: number
- `planNow`: string
- `first`: string
- `last`: string

### `blocked` 卡着的事在等谁

- `blocked-wait`:周报、日报：卡着的事在等谁，等了多久，还剩几天。标题:「4 件事卡着,最久的「首批到底要几台」等了 9 天,2 件对方没给日期」

字段:

- `today`: `"…"`
- `items`: `[{ name: "…", who: "…", since: "…", need: "…", holds: "…", next: "…" }, …]`

能取的数:

- `n`: number
- `longest`: { name, who, days, left, promised }
- `total`: number
- `byWho`: [{ who, n }]
- `whoTop`: { who, n }
- `people`: number
- `noDate`: number
- `noDateNames`: […]
- `overdue`: number
- `overdueNames`: […]
- `dueSoon`: { name, who, left, need }

### `fortnight` 下两周排在哪几天

- `fortnight-next`:周报：下两周排在哪几天，哪天要交，哪件要先等人。标题:「下两周 5 件事,5 样要交;2 件要先等别人,最早的是 2 月 24 日」

字段:

- `start`: `"…"`
- `today`: `"…"`
- `items`: `[{ name: "…", who: "…", start: "…", end: "…", status: "…", out: "…" }, …]`

能取的数:

- `n`: number
- `days`: number
- `start`: string
- `end`: string
- `outs`: number
- `outNames`: […]
- `firstOut`: { name, out, date }
- `waits`: number
- `waitWho`: […]
- `firstWait`: { name, who, what, by }
- `peak`: { n, date, days }
- `people`: number

