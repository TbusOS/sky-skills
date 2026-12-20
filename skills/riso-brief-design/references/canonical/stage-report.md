# riso-brief · stage-report 示范页

阶段汇报怎么写成一页 Riso Brief。主题接着供应商对比那一页:试产做完了,首批的单现在能不能下。
HTML 是成品,这份写它为什么这么排。源在 `templates/pages/stage-report/`,改源再跑 `scripts/build.mjs`,别手改 HTML。

**用它当样子**:读的人要知道能不能往下走、哪里晚了、要他批什么。
**换别的**:选供应商用 `supplier-compare`;会上的讨论用 `meeting-minutes`。

## 4 个让它成立的决策

### 1. 先答「有条件能下」,再写那个条件的最后期限

答案:「有条件能下,4 月 12 日前必须拿证。」「有条件」垫黄。
4 月 12 日不是手写的:出货日 4 月 22 日减去贴标装箱至少要的 10 天(`data.$calc` 的 `certLatest`),合同顺延条款、关卡、翻转条件都引用同一个数。
2026-12-20 以前答案是「能下。认证晚了 9 天,要盯」,把机构说的「最快 4 月 8 日」当成了确定日期,顺延条件还写的是 4 月 15 日 ——
4 月 13、14 日拿到证也不触发顺延,可装箱时间已经不够(评审 A5)。
**为什么**:阶段汇报的读者要的是能不能往下走。按时间顺序讲做了什么,结论要翻到最后才有。

### 2. 关卡一行排开,过了的印黑,在验的印蓝

「进度」一节的 `gates` 块把下单前的几道关排成一行,每道写怎么算过、现在什么状态;没人领的那道顶上一条黄线。
**为什么**:哪一道没过要一眼看到。写成一段进度描述,读的人要自己数。

### 3. 三条线画成同一种图,离线最近的排最上

试产良率、每台成本、认证到出货的间隔,三条线都用 `threshold`:竖线是线,圆点是现在,蓝色一段是余量。
**为什么**:三个指标卡片只有数,看不出离线还有多远;排在同一种图里,最危险的那条在最上面。

### 4. 节点按真实日期摆,余量单独标出来

`milestones` 按日期画,线段长短就是时间长短;最后一个节点到期限之间的余量印黄。
**为什么**:等距画看不出压缩的是哪一段。这次认证推迟 9 天,压缩的是认证到出货之间那一段,出货到渠道要货的余量没动。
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

- 黄:「有条件」垫黄;有风险的节点;余量那一段;要你定的那一件(现在下单还是等证)。
- 蓝:在验的关卡、离线还剩的余量。
- 赭石:过了线的一侧;风险的高、中两档(高三格全印赭石,中两格,低一格灰)。
- 黑:过了的关卡、过了的节点、写进合同的那部分报价。过了不用颜色,只有还要看的地方才有颜色。

## 已知取舍

- 只有一件要定的事,首屏右边那块黄比另外两页矮,首屏下半部偏空。
- 试产只有一个批次,良率那条线的余量可信度有限,页面里写了,图上看不出来。
- 风险只按高低排,没有画概率。

## 跑检查

```bash
node skills/riso-brief-design/scripts/build.mjs --check
node skills/riso-brief-design/scripts/check_figures.mjs skills/riso-brief-design/references/canonical/stage-report.html
node skills/design-review/scripts/check_objective.mjs --themes=dark,light skills/riso-brief-design/references/canonical/stage-report.html
```
