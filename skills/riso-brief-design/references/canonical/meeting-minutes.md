# riso-brief · meeting-minutes 示范页

会议纪要怎么写成一页 Riso Brief。主题是一场虚构的选厂会:90 分钟,四个人;要定的三件里会上定了两件,一件没谈拢,代工厂本身还没定。
HTML 是成品,这份写它为什么这么排。源在 `templates/pages/meeting-minutes/`,改源再跑 `scripts/build.mjs`,别手改 HTML。

**用它当样子**:读纪要的人多半没到会,要知道定了什么、谁去做、哪件还悬着。
**换别的**:要在几家里选一家,用 `supplier-compare`;要报进度和能不能往下走,用 `stage-report`。

## 4 个让它成立的决策

### 1. 答案句同时写定了的和没谈拢的

「厂还没定,先只和榆木谈到 1 月 8 日。」问题问的是「把代工厂定下来了吗」,答案先答这一句,垫黄;后半句是会上真正定了的那件事。
**为什么**:纪要的读者要的是「定了没有」。2026-12-20 以前这一句写的是「定了先和榆木谈」,只看首屏的人会转述成「厂定了,找榆木」(评审 A3);
会上定的是先跟谁谈,不是用谁。只写会议主题,首屏又没有可印大的东西。

### 2. 会上已定的印绿,会后要定的印黄

首屏黄块里只有第 2 件(留给陆明远 12 月 29 日前定),签上写「陆明远 · 12 月 29 日前」;会上定了的第 1、3 件收在黄块下面,一件一行,绿签「已定 · 陆明远」,不垫黄。
展开的「要你定的事」一节里,定了的那两件建议格整格印绿。
**为什么**:定了的和等人定的要一眼分开。三件一个样子,读的人要逐件读完才知道哪件还要他管。

### 3. 90 分钟按议题画成一条

`agenda` 图把整场会画成一条,一段是一个议题,宽度按分钟。有共识的印绿,有分歧的画成一段灰底、带蓝和赭石两个点,没定的黄。
标题由图算:「90 分钟的会,33 分钟花在模具上,最后还是分歧」。
**为什么**:议程列表看不出 37% 的时间花在一条没结论的议题上,画成一条一眼就看到。节标题里的这个数由图算(`{=fig.agenda.longest.pct}`),不手写。

### 4. 原话后面跟录音时间

分歧那一条引了两句原话(沈砚秋、周见山),每句后面跟 `[00:41:05]` 这样的时间戳,`voices` 图画出每个议题上谁站哪边。
**为什么**:有分歧的话要能回去听原文。转述会把「我反对」改成「有不同看法」,分寸就变了。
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

- 绿:会上定了的两件(首屏日期签、展开块的建议格)、`agenda` 和 `voices` 里有共识的议题。
- 黄:留给陆明远的那一件,首屏黄块的底;待办里没人领或没日期的那一行。
- 蓝和赭石:`voices` 图里蓝是赞成桌上的方案,赭石是反对,算「当心」那一层意思。两句引语说话的都是我方的人(`side: ours`),引号印蓝。
- 其余黑白灰。议题之间不按类别上色。

## 已知取舍

- 原话只挑了分歧那一条的两句,其余议题没有放原话。
- 录音时间戳是等宽小字,手机上偏小(0.78em,约 13px)。
- `voices` 图在手机上改成一个议题一行,人和人之间的列对不齐了。

## 跑检查

```bash
node skills/riso-brief-design/scripts/build.mjs --check
node skills/riso-brief-design/scripts/check_figures.mjs skills/riso-brief-design/references/canonical/meeting-minutes.html
node skills/design-review/scripts/check_objective.mjs --themes=dark,light skills/riso-brief-design/references/canonical/meeting-minutes.html
```
