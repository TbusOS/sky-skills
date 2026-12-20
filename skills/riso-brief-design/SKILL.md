---
name: riso-brief-design
description: "给总结页用的设计风格,出成单文件 HTML。两块:决策类(会议纪要、调研总结、多家供应商对比、阶段汇报,读完要定一件事)和进度类(周报、日报:推了什么、说好的做完没有、卡在谁那里)。首屏把这一页的答案印到最大,要紧字垫黄,右边一整块黄列「要你定的事」;宣纸底、松烟墨,四种低饱和的颜色各管一个意思(花青 = 我方 / 核实,赭石 = 对方 / 新听到,淡藤黄 = 等人定,石绿 = 已定);每句话带出处,六档出处是六种圆点,原文排在页边;数只写在 data.json 一处,首屏、图、表都从那里取。26 种图型、47 张图例(进度类 5 种 7 张),宽窄各画一张,手机上重排不缩小;深色另定一套值。scripts/build_summary.mjs 出页,check_figures.mjs 核对图里的数,check_taste.mjs 验口味参数,export.mjs 导出 SVG / PNG / PDF;接 design-taste(8 个量 2 个选项,越用越懂你)和 design-evolve(规矩自己改,分数涨了才留)。TRIGGER: 总结页 / 纪要页 / 会议纪要做成网页 / 调研总结 / 供应商对比页 / 阶段汇报页 / 周报页 / 日报页 / 周报做成网页 / 进度汇报 / 要你定的事 / 答案当海报 / 出处分级 / riso brief / riso-brief / brief page / decision memo page。DO NOT TRIGGER: 产品宣传页(anthropic-design、apple-design)、数据看板(atelier-design)、讲原理的图解(graphite-design、primer-design)、新拟态框图(relief-design)。"
last-verified: 2026-12-20
---

# Riso Brief:一页总结,首屏就是答案

给会议纪要、调研总结、多家对比、阶段汇报用的网页风格。首屏只做一件事:把这一页的答案印到最大,
旁边一块黄色列出等读者定的事。往下每句话都标着是谁说的、算哪一档,图里的数由代码从同一份数据里算出来。

**内容从 `summary-writing` 来**:本 skill 只管页面怎么画。写什么(材料读全、每件事的判断、策略、下一步)先按 `summary-writing` 写成内容稿,再按它 `references/content-format.md` 第 4 节转成这里的三个 json。

出处:名字借自孔版印刷(Risograph)「专色少、一种颜色一个活」的规矩,纸纹、套色错位、网点都没有用。
配色是 2026-12-20 换的「宣纸松烟」:原来的钴蓝、珊瑚、荧光黄绿、紫饱和度太高,换成低饱和的花青、赭石、淡藤黄、石绿,
每种颜色的意思不变(以前「已定」是紫,现在是石绿)。CSS 变量名:`--rb-blue`(花青)、`--rb-coral`(赭石)、`--rb-hi`(淡藤黄)沿用旧名,「已定」那一种改名为 `--rb-green`(石绿)。
版式是 2026-12-20 比过三个首屏方向后定的,比较记录在 `references/directions.md`。
字体 Noto Sans SC、IBM Plex Mono,都是 SIL OFL 1.1。
展示页 `demos/riso-brief-design/index.html`,图例页 `diagrams.html`,三张示范页在同一目录。

## 1. 什么时候用

| 用 | 不用 |
|---|---|
| 会议纪要、调研总结、多家供应商对比、阶段汇报 | 产品宣传页、产品介绍:读者不是来做决定的 |
| 读的人看完要定一件事,或者要知道定了什么 | 数据看板:要实时刷新、要筛选,这里的图是静态的 |
| 内容里有「谁说的」之分:对方口头说的、我们查到的、推断的 | 讲原理的图解:要画机制和比喻,这里只画数 |

## 2. 定死的五样(底线)

这五样是底线:五样都在,版式怎么排都还是它;少一样就不是它。色值和理由见 `references/material.md`。
除了这五样,图型、版式、画法都是默认做法和参考(第 3、5 节),模型判断别的做法更好时可以换,写明理由。

| 样 | 怎么做 | 没有它会怎样 |
|---|---|---|
| 答案当海报 | 标题写成这一页回答的问题,下面一句答案印到最大(最大 112px,900 字重),要紧的几个字垫黄 | 读的人要翻到第三屏才知道结论,多数人翻不到 |
| 颜色就是含义 | 花青 `#3E5C76` 我方 / 核实,赭石 `#A8573A` 对方 / 新听到 / 当心,淡藤黄 `#EAD58F` 等人定(只做底),石绿 `#4E7D6A` 双方都认 / 已定;纸是宣纸色 `#F5F1E8`,别的地方松烟墨的黑白灰 | 颜色变成装饰,读的人得逐个看图例,下一页又要重学一遍 |
| 出处可查,长相就是分级 | 每句话都查得到是谁说的、算哪一档,出处不打断正文;默认是正文里一个带编号的小圆点,原文排在右边页边,六档出处六种圆点。出处要能查,但不当首屏主角:「这一页的话有多硬」统计条的位置由 `page.json` 的 `firm` 定,默认 `end`(页尾);要放首屏写 `hero` | 要么不知道谁说的,要么括号里的出处把正文切碎;反过来,统计条占了首屏,读者先看到「有多硬」,没看到判断 |
| 「要你定的事」单独一块 | 首屏一整块黄,只放还等人定的,每件写建议、谁定、哪天前;已定的收在黄块下面,不垫黄;全定了整块印绿 | 等人点头的事混在结论里,被当成已经定了 |
| 数只有一份 | 首屏、图、表、待办里的数都从 `data.json` 取,图由代码画、标题里的数由图算 | 首屏写 3 条,表里是 4 条;读的人发现一次,整页都不信了 |

## 3. 放开的

下面这些由内容和读者定,风格不管:

- 节的多少和顺序,要不要目录,正文长短。
- 用哪几张图,用不用图,怎么画。图例是例子,不是模板:学的是「图标题写结论、数由图算、颜色按含义上」,不是那 47 张的版式。
  26 种图型里没有合适的,就在页面目录里放 `figtypes.mjs` 自己写一个图型,走同一套出页和检查(`references/page-format.md` 第 8 节,例子 `examples/custom-figure/`)。
- 首屏的条数选哪几个数。
- 留白、答案句大小、行宽、正文字号、图中字号、色块粗细、淡色底浓淡、动画快慢、主题、出处放哪。这 10 项按读者口味调,见第 8 节。
- 页面之外的用法:单张图导出给幻灯片、聊天、文档,整页打印成 PDF。

放开的和定死的不重叠:颜色可以少用,不能换意思;出处可以收起,不能没有。

## 4. 动笔前:场景四问

写页面之前先答四个问题,答案决定用哪种页、首屏放什么:

1. **在哪看**:电脑上细读、手机上扫一眼、打印出来开会用。手机多就少用宽表,每张图都要有窄版(构建时自动出)。
2. **读者要得到什么**:定一件事、知道定了什么、知道进度。这决定答案句写什么,也决定场景组。
3. **动不动**:总结页默认不动。动画只用在进页和展开出处,`pace` 可以调到 0。
4. **有没有必须准确的东西**:价格、日期、人名、谁说的。有就全部走 `data.json` 和出处标记,不在正文里手写数。

| 场景 | 读者要得到什么 | 优先什么 | 首屏 | 颜色 | 图 | 常见坑 |
|---|---|---|---|---|---|---|
| 会议纪要 `minutes` | 定了什么、谁去做、什么时候 | 已定和没定分开 | 答案句同时写定了的和没谈拢的 | 已定印绿,会后要定的印黄 | `agenda` 时间花在哪、`voices` 谁站哪边 | 把讨论过写成定了;原话不带录音时间 |
| 多家对比 `compare` | 选哪家、为什么、什么情况下改主意 | 同一把尺子量每家;节照 `summary-writing` 4.1 排:结论摘要 → 先说几个词 → 选项作列的表 → 各家优劣 → 我的建议六段 → 要你定的,示范页 `supplier-compare` | 答案句写选谁和最大的那条理由;下面接结论摘要,不放纪要的一分钟版 | 我方查到的蓝,对方说的赭石 | 表、`rulers` `matrix` `overrun` `claims` `switch` | 对方口头报价和书面报价写得一样硬;第一节套了纪要的「定了什么 / 谁做什么 / 还没讲通」 |
| 阶段汇报、调研总结 `report` | 进度到哪、卡在哪、要什么支持 | 风险和要的支持放前面 | 答案句写到没到、差多少 | 卡住的印赭石,要批的印黄 | `milestones` `lanes` `threshold` `hardness` | 只报做了什么,不报还差什么 |
| 进度类:排期周报、日报 `progress` | 这段时间推了什么、说好的做完没有、卡在谁那里、接下来做什么 | 按事归类,不按天罗列;每件写做了什么、为了什么、得到什么 | 答案句写推了什么、哪件卡了;黄块放要人定的或正在等人的事;出处统计条放页尾 | 这段时间做完的蓝,没动和拖了的赭石,在等人的黄 | `moves` `slips` `trail` `blocked` `fortnight`,示范页 `weekly-report` `daily-report` | 按天记流水账;只报做完的,不报说好了却没做完的;每句挂免责、没有判断 |
| 进度类:调研和商务周报 `progress` | 这周拿到了什么新信息、判断和打法因此怎么变 | 成果 / 问题 / 策略 / 下一步,每条带数据(骨架见 `summary-writing` 第 4 节) | 答案句写最大的那个判断和它对打法的影响;黄块放要人定的;出处统计条放页尾 | 我方查到的蓝,对方说的赭石,要定的黄 | 表、`claims` `rulers` `fortnight`;本周的对比页、汇总页放链接 | 照排期周报的骨架写出「计划对照」「没做完的」两节,真正的发现没位置;每句挂免责、没有判断 |

场景名就是口味记录里的 `--scene`:同一个人看纪要和看对比的口味分开记(第 8 节)。两种周报的口味都记在 `progress` 下。

## 5. 谁来画:默认用代码

默认全部用代码画。这是默认做法,不是禁令:模型判断别的做法对这一页更好(比如要放一张实拍照片、一张现成的流程截图),
可以用,在页面里写明为什么;第 2 节的底线(颜色的意思、数只有一份、出处可查)照样要守。

| 画什么 | 默认用谁 | 为什么 |
|---|---|---|
| 有数的图 | 代码:图法库(`assets/riso.js` 和 `figs-*.js`)的 26 种图型,或者页面目录里自己写的图型(`figtypes.mjs`) | 每张图都有数,标题里的结论也是算出来的;出图模型会写错字、印错数,检查也没法对账 |
| 首屏、表、卡片、出处 | 代码(`scripts/render.mjs` 和 `riso-brief.css`) | 一页里的数要和图对得上,只能从同一份数据出 |
| 照片、地图、产线实景 | 贴原图 | 代码画不了;贴的时候出处标 `ours`(我们拍的)或 `doc`(对方给的),写在第 12 节 |

没有插画这一类,所以也没有「代码一版、出图模型一版」的择优。

## 6. 怎么出一页

一页总结是一个目录:`data.json` 放数,`page.json` 放文字,有图再放 `figures.json`(图的规格),要自己写图型再放 `figtypes.mjs`。
文字和图里要用数的地方都写成取数的式子,不手抄。字段说明见 `references/page-format.md`,最小范例 `examples/skeleton/`。

```bash
R=skills/riso-brief-design/scripts
node $R/build_summary.mjs 页面目录 -o 总结.html    # 出一页,样式、图、字体链接都在一个文件里
node $R/build_summary.mjs --blocks                  # 有哪些块、图型、标记、出处分级
node $R/check_figures.mjs 总结.html                 # 图里该有的点都画了,印的数和数据对得上
```

- 取数:正文写 `{=limit}`、`{=yumu - limit}`、`{=fig.agenda.total}`、`{=n.todos}`;图规格写 `{"$data":"agenda"}`。取不到值构建直接报错。
- 出处:句末写 `[[原文或说明|self]]`,六档是 `doc` `ours` `self` `relay` `infer` `open`。
- 出处统计条放哪:`page.json` 的 `firm`,默认 `end`(页尾);要放首屏写 `"firm": "hero"`,不出写 `"off"`;写错值构建报错。
- 图怎么选:先看 `references/chart-choices.md`(按要回答的问题选图型),字段和能取的数看 `references/recipes.md`。
- 示范页的源在 `templates/pages/<页>/`,全量重建 `node $R/build.mjs`。
- 字体:`build_summary.mjs` 默认链 Google Fonts(`--fonts=cdn`)。国内打不开时回落到系统字体,PingFang SC 最粗只到 Semibold,
  答案句的 900 字重出不来,首屏的力度会掉一截[推断:依据 `riso-brief.css` 的字体栈,没有断网实测]。
  要离线看,用 `--fonts=<自己的 fonts.css 路径>` 指到本地的 Noto Sans SC;`--fonts=none` 不链字体。
  仓库里的 `assets/fonts/` 是按仓库用到的字切的子集,不够一页新内容用,不要拿它当离线字体。

## 7. 深色另画,不反相

深色是另一套纸和墨,每个值单独定,不是把浅色反过来:

- 纸 `#181715`(带一点暖的近黑),花青提亮到 `#8FA9BF`,赭石 `#CE7E70`,淡藤黄 `#D9C47E`,石绿 `#8DB5A3`。
- 淡色底在深色纸上要更浓才分得出(基数 0.12 → 0.2),但封顶 0.28:再浓,第二档灰字就压不住了。
- 实心色块上的字在深色下换成近黑:白字压在深色的花青 `#8FA9BF` 上只有 2.44:1。

两套值都在 `assets/riso-brief.css` 第 1 段(`prefers-color-scheme: dark` 和 `[data-theme="dark"]` 两处,内容相同)。

## 8. 越用越懂你:口味参数

学口味的引擎在 `design-taste`,这里只有一张参数表 `assets/taste-profile.js`。8 个量、2 个选项,每个落在页面上真的会变的一处:

| 量 | 默认 | 范围 | 落在哪 | 量哪里验证 |
|---|---|---|---|---|
| `air` 留白 | 1 | 0.78–1.3 | `--rb-air`,节距、段距 | 节的上内边距 |
| `answerScale` 答案句大小 | 1 | 0.7–1.12 | `--rb-answer-scale` | 答案句字号 |
| `measure` 一行几个字 | 34 | 28–40 | `--rb-measure` | 最宽一段正文的宽 |
| `bodySize` 正文字号 | 17 | 15–20 | `--rb-body` | 正文字号 |
| `labelSize` 图中字号 | 13 | 11.5–16 | 图法库 `label` 参数,图重画 | 图里文字的平均字号 |
| `barWeight` 色块粗细 | 1 | 0.7–1.4 | 图法库 `weight` 参数,图重画 | 数据条的平均高度 |
| `inkLoad` 淡色底浓淡 | 1 | 0.5–1.8 | `--rb-tint-k` | 淡色底离卡片底色的色差 |
| `pace` 动画快慢 | 1 | 0.4–2 | `--rb-pace` | 顶栏过渡时长 |
| `theme` 主题 | auto | light / dark / auto | `<html data-theme>` | 页面底色 |
| `noteMode` 出处放哪 | margin | margin / inline / off | `<html data-notes>` | 出处小字的排法 |

```bash
T=skills/design-taste/scripts/taste.mjs
node $T --style=riso-brief say "太挤了,图里字太小"                 # 读者说的话按词表换成方向
node $T --style=riso-brief --scene=compare suggest --json > taste.json
node skills/riso-brief-design/scripts/build_summary.mjs 页面目录 --taste=taste.json
```

- 展示页「口味」一节是同一套算法的页面版:左右两张只差一个量,选一次那个量往你选的那边挪一点,记录只存在浏览器里,导出后 `taste.mjs import` 接上命令行。
- 「颜色数」这个各风格通用的量没有接:这里一种颜色就是一种意思,少一种就少一种意思,不归口味管。
- 对比度是下限:`inkLoad` 拉到两头,深浅两套主题,正文和图里的字都要过 AA。

**怎么证明每个量真的接上了**:`node skills/riso-brief-design/scripts/check_taste.mjs --self-test`。
正向把每个量改到最小和最大,在浏览器里量上表最后一列,必须一小一大、默认值在中间;出页那条路(`--taste`)也走一遍。
反向把 11 处实现逐个删掉(样式里不用那个变量、图法库不收那个参数、`apply()` 漏传),对应的量必须报「没变」。

## 9. 规矩怎么改:design-evolve(第一轮试了,退回了)

口味管一个人的偏好,改的是第 8 节那些量。风格本身的规矩写得对不对,交给 `design-evolve`:

| | design-taste | design-evolve |
|---|---|---|
| 改什么 | 一个读者的 10 个口味值 | 这个风格的规矩、模板、样式(`references/dos-and-donts.md`、`assets/riso-brief.css`、`scripts/render.mjs`) |
| 谁说了算 | 这个读者挑的、说的 | 冻结的评估器(`verify.py`、`visual-audit.mjs`、四个专项评审)打 3 次分取平均 |
| 什么时候留 | 每条记录都算,旧的减半 | 分数涨 2 分以上,而且三张示范页都没退步(`regression-gate.mjs --check`) |
| 记在哪 | `~/.config/sky-skills/taste.jsonl` | `skills/design-review/evolution/ledger.tsv`、`rules.json` |

两边会接上:同一类抱怨(比如「太挤」)在很多人的口味记录里反复出现,说明默认值该改,它就成了下一轮 evolve 的题目。
评估器的判定标准在 evolve 里一律不动。

到现在只跑过一轮(2026-12-20),记在 `ledger.tsv` 里 `riso-brief` 那一行:改的是 `threshold` 的百分比按线算(规则
`rb-threshold-pct-from-line`)。冻结评审插图一轴 3 次平均 76.33 → 76.00,没有涨,**退回了**;3 次评审都指向「尺子不从 0 起」。
同一天两份人工评审又指出同一张图每行一样长,于是按评审重做了这张图(所有行共用一把从线起的尺,`dos-and-donts` D29)——
那是评审修改,不是 evolve 留下的,`rules.json` 里那条规则的文字和 D29 对得上,但 ledger 里那一轮的结论仍是退回。

## 10. 导出

```bash
E=skills/riso-brief-design/scripts/export.mjs
node $E overrun-four -o 超支.svg          # 一张图例,单独能打开的 SVG,跟随系统深浅色
node $E overrun-four --narrow             # 手机那一版,宽 340
node $E overrun-four --png --dark         # PNG,深色那套值
node $E --spec 我的图.json -o 图.png       # 自己写的图型加数
node $E --page 总结.html -o 总结.pdf       # 整页打印成 A4,出处展开在段落下面
```

## 11. 检查

发布前全跑,都要过:

```bash
R=skills/riso-brief-design/scripts; D=skills/design-review/scripts
node $R/build.mjs --check                 # 图例、示范页、展示页、两个例子是不是最新生成的(63 个产物)
node $R/check_figures.mjs                 # 核对图:点数、印出的数、宽窄成对、不写死色值
node $R/check_figures.mjs --self-test     # 7 种改坏都要报出来
node $R/check_taste.mjs --self-test       # 口味参数:改值必变,删实现必报
node $R/check_logic.mjs --self-test       # 判断对不对:决策计数、等于阈值、过线、余量长短、改一个数全页跟着变、写错报错
node $D/check_objective.mjs --themes=dark,light demos/riso-brief-design/index.html   # 每页都跑
python3 $D/check_fonts.py                 # 写了新汉字时:字体子集够不够(要 fontTools)
bin/design-review --skill=riso-brief demos/riso-brief-design/meeting-minutes.html
```

中文用词另有两张词表和去 AI 味检查(`tech-writing-gate` 的 `check_buzzwords.py --strict`,加 `--rules jargon.tsv` 再跑一次;
`tech-writing-style` 的 `check_ai_tone.py`)。**这两个检查不在本仓库**,是另一套 skill 里的,装了它们的机器上才有;没有就跳过,
上面那几条不依赖它们。

## 12. 现在做不到的

| 做不到 | 现在怎么办 |
|---|---|
| 示范页正文只有中文 | 小标题和按钮有英文;要英文页就另写一份 `page.json` |
| 图不能交互,没有悬停看数和筛选 | 数都直接印在图上 |
| 没有地图和照片 | 用文字和数字说;要放照片,贴原图并标出处 |
| 打印只做了基本处理 | 打印时去掉顶栏和目录,出处跟在段落后面;没有分页排版 |

## 13. 踩过的坑

| 现象 | 原因 | 怎么办 |
|---|---|---|
| 深色下待办高亮行的小字只有 3.7:1 | 第三档灰压在深色淡底上 | 铺了淡色底的块里第三档灰改指第二档(`riso-brief.css` 第 1 段末) |
| 口味 `inkLoad` 拉满后深色正文不到 AA | 淡色底跟着变浓,没有上限 | `--rb-tint-max` 封顶,深色 0.28 |
| 展示页在 390 宽横滚 | 口味实验室的小样固定 760 宽再缩放 | 窄屏改成重排(`.is-narrow`),不缩放 |
| `voices` 图多出 4 个数据点 | 图例里的圆点也带了 `data-pt` | 图例的点不算数据点;`check_figures` F1 抓这一类 |
| 窄图里基准线穿过行名 | 竖线画了通长 | 每行只画数据那一段 |
| 新写的汉字显示成系统字体,不报错 | 字体是按仓库用到的字切的子集 | 写完跑 `check_fonts.py`,缺字就重跑 `build_fonts.py` |
| 标题在不该断的地方换行 | 中文按字断行 | 标题类元素 `word-break:keep-all`,只在标点处换行 |
| 标题断成「…3」/「个和记录对不上」 | 数字两边留的空格在 keep-all 下也能换行 | 构建时把标题里「数字 + 空格 + 汉字」的空格换成不换行空格(`render.mjs` 的 `keepNum`) |
| 图标题「外包快 2 个月」,图里是 7 对 4 | 标题取了差的比例最大的那一行,单位写死 | 按行取:`{=f.by.<id>.diff} {=f.by.<id>.unit}`;`check_logic` 那类用例查判断,`check_figures` 只对账 |
| 首屏「书面 11」,正文说有一条还是口头的 | 录音时间戳被算成一处书面出处 | 时间戳只是位置,不计数;对方在录音里答应的事标 `self` |

## 14. 文件

```
assets/riso-brief.css      色值(浅 / 深)· 图里的 class · 页面组件
assets/riso.js             图法库:宽窄两张、取数、印数(带 data-v)、数据点(带 data-pt)
assets/figs-*.js           8 类 26 种图型(决策类 7 类,进度类 1 类)
assets/page.js             页面:主题、出处展开、目录、RisoPage.applyTaste
assets/taste-profile.js    口味参数表(引擎在 design-taste)
assets/taste-lab.js        展示页的口味实验室
templates/src/*.mjs        47 张图例的源 → templates/figures/*.svg
templates/pages/           三张示范页的源(data / figures / page)
examples/skeleton/         最小范例
examples/custom-figure/    自己写图型(figtypes.mjs)的最小一页
scripts/build_summary.mjs  出一页
scripts/build.mjs          全量重建(--check)
scripts/check_figures.mjs  核对图里的数
scripts/check_taste.mjs    口味参数验证
scripts/check_logic.mjs    判断对不对的回归用例
scripts/export.mjs         导出 SVG / PNG / PDF
references/material.md     色值和理由
references/page-format.md  几个文件的字段、待办只写一处、自己写图型
references/chart-choices.md  按问题选图
references/recipes.md      26 种图型的字段和能取的数(生成的)
references/directions.md   首屏三个方向的比较
references/dos-and-donts.md  该做和不该做的,评审和 evolve 都读它
references/canonical/      三张示范页,各配一份 .md 写为什么这么排
```
