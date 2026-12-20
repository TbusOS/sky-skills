# riso-brief · supplier-compare 示范页

多家供应商对比怎么写成一页 Riso Brief。主题是虚构的:一款便携电源首批 100 台,四家代工厂(榆木、栖川、砚池、南屿)选一家。
HTML 是成品,这份写它为什么这么排。源在 `templates/pages/supplier-compare/`,改源再跑 `scripts/build.mjs`,别手改 HTML。

**用它当样子**:几家里选一家,读的人要知道选谁、凭什么、哪句话还不能当真、什么情况下改主意。
**换别的**:会上讨论的过程和谁站哪边,用 `meeting-minutes`;选完以后报进度,用 `stage-report`。

## 5 个让它成立的决策

### 1. 标题写成问题,答案印到最大

标题:「便携电源首批 100 台,交给四家代工厂里的哪一家做?」答案:「先和榆木谈,但电芯价要落到纸上。」「榆木」垫黄。
**为什么**:读的人带着「交给哪一家」来,标题写「供应商对比报告」他就要往下翻。答案的后半句是条件,把最大的风险也放进了首屏。

### 2. 要定的三件事放进首屏右边一整块黄

先只和榆木谈还是再比一轮、开模费谁出模具归谁、成本上限放不放。每件写建议、谁定、哪天前。
**为什么**:三件事都还没人定。写进正文的建议段,会被当成已经定了。

### 3. 四家放在同一组尺子上

先用 `matrix` 过硬条件(砚池、南屿卡在成本上),再用 `rulers` 看剩下的条件各排第几,最后 `versus` 只比榆木和栖川。
**为什么**:一家一张卡片,每家挑自己好看的写,没法横着比。同一把尺子上,谁好谁差一眼就看到。

### 4. 公司画像每条带出处,页脚数出几条没有硬依据

榆木一家做了画像:六格,每条信息后面一个出处圆点;`claims` 图把它自己说的数和查到的放在一起。
**为什么**:榆木自报 1,200 人(2026 年全员),社保记录 640 人(2025 年参保)。不标出处,读的人分不出哪条是它自己说的;
不写口径,两个数会被读成「对方虚报了一倍」——年份和范围都不同,只能说「待核实」。所以 `claims` 图里这一行写 `scope`,只摆出来不判。

### 5. 首屏、图、表、待办的数都从 data.json 取

首屏写的超 35 元、图标题里的 11.3 倍、表里的报价,都是同一份 `data.json` 算出来的。
**为什么**:上一版首屏的条数和表里的对不上,被评审指出来过。读的人发现一处对不上,整页都不信了。
## Typography rules

三张示范页共用一份样式,下表在 1440 宽量的(`getComputedStyle`),括号里是 390 宽。字体只有两种,字重只有 400、500、700、900 四档(等宽字另有 600)。

| 元素 | 字体 | 字号 | 字重、行高 |
|---|---|---|---|
| 首屏问题 `.rb-q` | Noto Sans SC | `clamp(16px,1.6vw,21px)` | 500,1.45,第二档灰 |
| 答案句 `.rb-answer` | Noto Sans SC | 最大 112px × `--rb-answer-scale`,按最长一段收(1440 量得 110.88px,390 量得 35px) | 900,1.08,字距 −0.035em |
| 答案下的说明 `.rb-lead` | Noto Sans SC | `clamp(17px,1.55vw,20px)` | 400,1.75,最宽 560px |
| 黄块标题 `.rb-ask h2` | Noto Sans SC | 22px(18px) | 900,1.2 |
| 黄块每件的标题 `.rb-ask .t` | Noto Sans SC | 21px(17px) | 900,1.35 |
| 首屏条数的大数字 `.rb-counts b` | Noto Sans SC | 60px(38px) | 900,1 |
| 节号 `.rb-sec-n` | IBM Plex Mono | 12px | 600 |
| 节的小标 `.rb-sec-k` | Noto Sans SC | 13px | 700,字距 .06em |
| 节标题 `.rb-sec-h h2` | Noto Sans SC | 44px(26px) | 900,1.18 |
| 节里的小标题 `.rb-body > h3` | Noto Sans SC | 23px(19px) | 900,1.35 |
| 正文 `.rb-body > p` | Noto Sans SC | 17px(`--rb-body`) | 400,1.8,最宽 34 字(`--rb-measure`) |
| 图标题 `.rb-fig-t` | Noto Sans SC | 26px(19px) | 900,1.3 |
| 图注 `figcaption` | Noto Sans SC | 14px | 400,1.7 |
| 图里的字 | Noto Sans SC | 宽图渲染后 11–36px,多数 12–15px;窄图最小 9.4px | 400 / 500 / 700 |
| 页边出处 `.rb-sn` | Noto Sans SC | 13px | 400,1.6 |
| 表格 `.rb-tbl` | Noto Sans SC | 14.5px,表头 12.5px | 400,表头 700 |
| 录音时间戳 `.rb-ts` | IBM Plex Mono | 0.78em | 500 |
| 顶栏 `.rb-brand` / `.rb-crumb` | Noto Sans SC / IBM Plex Mono | 13px / 12.5px | 900 / 500 |

## Colour rules

- 蓝:选中的榆木(`overrun`、`breakdown` 里榆木那一列垫蓝)、我们查到或到场看到的(`claims` 下面那条、`capacity` 里我们的单)。
- 赭石:超出上限的那一截、过了我们那条线的一段、对方自己说的数、改道以后的那条线。
- 黄:没核实的格子(`matrix` 里的问号)、模具归属里还没说定的那一栏、没人领的待办。只做底。
- 绿:已经定了、双方都认的那几条(一分钟版里「定了什么」一栏)。
- 每一行里最便宜的一家印黑,不另起颜色;砚池、南屿、栖川之间不按家上色。

## 已知取舍

- 页面长,桌面上约 17,000 像素。靠首屏、左侧目录和每节写成结论的标题,让人不用读完。
- 正文只有中文,界面上的小标题和按钮才有英文。
- 公司画像只做了榆木一家,其余三家只出现在比较图里。
- 页面单文件约 180 KB,评审工具读 HTML 源时会截在 100,000 字符处,后半页的源看不到。

## 跑检查

```bash
node skills/riso-brief-design/scripts/build.mjs --check
node skills/riso-brief-design/scripts/check_figures.mjs skills/riso-brief-design/references/canonical/supplier-compare.html
node skills/design-review/scripts/check_objective.mjs --themes=dark,light skills/riso-brief-design/references/canonical/supplier-compare.html
```
