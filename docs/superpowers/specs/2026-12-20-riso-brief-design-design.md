# riso-brief-design 设计记录(改名前的第一版,旧名「套印」)

> **这是改名前(旧名「套印」)的设计稿。** 这个风格在 2026-12-20 改名并重做成 Riso Brief,
> 现行设计见 `skills/riso-brief-design/SKILL.md` 和 `skills/riso-brief-design/references/directions.md`。
> 下面的正文是第一版的记录,只把目录名和文件名里的旧名换成了新名,内容没有改:
> 颜色(墨、靛、朱、叠出的紫)、深浅靠网、宋体正文这些做法,重做时都换掉了;
> 文中提到的 `chart-choices.md`、`page-format.md`、`summary-html-bridge.md`、`build_summary.mjs`、
> `build.mjs`、`check_figures.mjs` 是第一版的文件,重做后不一定还在。

日期:2026-12-20。给总结类页面(会议纪要、供应商对比、调研总结、阶段总结、访谈总结)做一种专用的风格。

## 要解决的问题

读者是要拍板的人,三分钟里要看懂:定了什么、要他定什么、凭什么。总结页最常出的两种错:

1. 一方的想法被读成共识,建议被当成决定去执行。
2. 口头报的数、估的数,和书面的数放在一起,被当成一样硬。

另有两条写法上的要求:出处和分级不能把句子切碎;图要多,而且图里的数不能手写。
约束:不用手绘感(抖动线、纸纹、手写体都不要)。

## 判定:页型加图例库

它定的是「一张总结页长什么样」(首屏、要你定的事、各种表、页边注),所以是页型;
同时带一套图法和 30 多张图例。示范页在 `skills/riso-brief-design/references/canonical/`。

## 方向

做了三个方向的小样并排比:套印、航图、账页。小样是 `assets/riso-brief-directions.html`,
比较和取舍写在 `skills/riso-brief-design/references/chart-choices.md` 第一节。选了套印:
它是唯一让颜色本身带上「谁说的」的方向。

## 核心想法

- 墨印原文和事实,靛印我方和已定的,朱印对方和要当心的;靛朱叠出的紫只标两边都认的事。
- 深浅靠网(实地、网点、平网、空框),同时表示把握大小;不加第四种彩色。
- 出处进页边;分级用一套形状固定的小标记。
- 图画「要判断的那个量」,标题写结论,数由代码算。

每个视觉决定对应哪个阅读问题,见 `skills/riso-brief-design/SKILL.md` 的定死表(「没有它会怎样」一列)
和展示页 `demos/riso-brief-design/index.html` 的第二节。

## 图

每类判断(钱够不够、这笔账有多硬、谁更合适、什么时候改主意、时间来不来得及、风险、谁说的算不算数、
一家公司靠不靠谱)都把常规画法和自己想的画法并排比过,记录在 `chart-choices.md` 第二节。
中途还和出图模型出的六张位图设计稿比过,采纳了四个想法,记录在第三节。

## 内容格式和构建

页面内容是和画风无关的数据(`page.json` + `figures.json`),`scripts/build_summary.mjs` 出单文件 HTML。
格式见 `references/page-format.md`;和 summary-html 怎么接见 `references/summary-html-bridge.md`。

## 检查

`build.mjs --check`、`check_figures.mjs`(含反向验证)、`check_objective.mjs` 深浅两套、`check_fonts.py`。
做的过程中踩过的坑写在 SKILL.md「踩过的坑」和 design-review 的 known-bugs 里。
