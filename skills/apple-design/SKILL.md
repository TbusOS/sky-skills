---
name: apple-design
description: "apple.com 风格的讲解页 / 产品页 / 技术介绍页 HTML。定死的是它的配色和克制:白 #FFFFFF 与浅灰 #F5F5F7 交替、正文 #1D1D1F、次要字 #6E6E73、蓝 #0066CC 是全页唯一的强调色,页面层级靠灰阶和留白,图里另有一组低饱和的分类色和材料色;版式、字体、动画由模型按内容自由发挥(推荐系统无衬线,Apple 设备上就是 SF Pro)。配图例库(templates/diagrams/ 201 张现成 SVG:产品和经营 · 结构和工业设计 · 电路光声无线 · 软件和 AI agent · 数据和界面 · 内核和显示 · 看内部 · 判断,全部带源码,改数据就能重画)和「让人看懂」三种做法的范例 demos/apple-design/explainer.html(首屏动画演示机制 · 证据模块 · 读者能点选的解释器)。检查只查客观缺陷:design-review/scripts/check_objective.mjs。TRIGGER: 'apple 风格' / 'apple style' / '苹果官网风格' / 'like apple.com' / SF Pro / apple 极简 / 产品叙事 / 巨字号统计 / 白底工程图 / 方案对比图 / 拆报价 / 成本瀑布 / 三视图 / 公差链 / 电源树 / 眼图 / agent 循环图 / 温度图 / 地铁图式系统图 / 发货路线图 / 把代码或架构画成图 / 别画成 PPT. DO NOT TRIGGER: iOS / macOS 原生 App UI、深色玻璃展示(glass-design)、anthropic 配色(anthropic-design)。"
last-verified: 2026-12-30
---

# Apple 风格的讲解页

配色和克制照 apple,其余自由。目标只有一个:读者看完能懂这件事。

**2026-10-07 改版(user 定,和 anthropic-design 同一思路)**:原来有 10 行写着「必须」——
图密度配额、动笔前先跑 `dr-cli --plan`、交付前嵌 self-diff、critic ≥ 75、canonical 当评分标准、hero 必须用某个容器类。

现在只定死配色和「蓝色只用一处」的克制,其余改成指引和案例。`references/` 里写的「MUST」当经验看;和本文件冲突时以本文件为准。

## 1. 定死的:配色和克制

| 用途 | 颜色 |
|---|---|
| 页面底 · 交替段落底 · 黑色章节 | `#FFFFFF` · `#F5F5F7` · `#000000` |
| 正文字 · 次要字 · 分隔线 | `#1D1D1F` · `#6E6E73` · `#D2D2D7` |
| 唯一的强调色 | 蓝 `#0066CC`:链接、主按钮、图里的焦点 |
| 状态(只在需要表达状态时用) | 绿 `#1F7A37` · 橙 `#B25000` · 红 `#D70015`(白底上 5.39 / 5.20 / 5.38,能当小字) |
| 图里的分类色(不用在页面上) | 低饱和的 teal · sage · sand · clay · rose · plum · mist,加铜、板子、木头这些材料色,值见 `references/diagram-craft.md` §1.1 |
| 深色框(终端 / 代码) | 底 `#1D1D1F` · 标题条 `#2C2C2E` · 字 `#F5F5F7` · 次要字 `#98989D` |

- **蓝色只用一处**:强调靠位置、字号和留白,不靠多加颜色。页面层级用灰阶区分。
- **图里可以有颜色**(2026-12-30 user 定):分「不同的东西」,或者画本来就有颜色的东西(铜、木头、温度、天色)。喊「看这里」的仍然只有蓝。
- 文字用色要过 WCAG AA。下面的数是 2026-10-07 按 WCAG 相对亮度公式算的:
  - 次要字 `#6E6E73` 在白底 5.07、在 `#F5F5F7` 4.66,放到更深的灰块(代码块、选中态)上就不够了,那里用 `#636366`(≥ 4.85)。
  - 蓝底按钮上用白字(5.57);深字在 `#0066CC` 上只有 3.0。
  - 深色框里的次要字用 `#98989D`(在 `#2C2C2E` 上 4.85),`#8E8E93` 只有 4.27。
- `assets/apple.css`(`apple-*` 组件)和 `assets/fonts.css` 可以用,不强制。

## 2. 让人看懂的三种做法(案例,不是规则)

范例:`demos/apple-design/explainer.html` —— whetstone 介绍站首页换成 apple 风格(白 / 浅灰交替、蓝色单一强调、系统无衬线粗标题)。

| 做法 | 为什么管用 | 范例里看哪 |
|---|---|---|
| **首屏用动画演示机制** | 读者第一眼看到的是这个东西怎么动 | 首屏右侧:经验被分进 L1–L4 四层 |
| **证据模块** | 页面越好看,内容越容易被当真;证据让读者能自己核对 | `#evidence`:命令输出终端、检查计数条、REFUSED 票据、局限一节 |
| **读者能点选的解释器** | 自己点一下,比读三段文字快 | `#evidence` 的置信度表、`#layers` 点选岩层、`#flow` 流程步进 |

- 示意图要注明是示意:范例 `#why` 的曲线图下面写着 "illustration, not measured data"。
- 巨字号统计是 apple 的老办法,适合「一个数字说明一件事」;数字要有出处。
- 动画演示机制里的某一步,只是装饰的能删就删;打开「减少动态效果」时内容必须完整。

## 3. 图例库

**先看 `references/draw-with-ai.md`**:从一句结论到一张图的走法 —— 按问题选形式、把东西画成东西、给颜色派活、
自己的产品怎么描述给 AI、可以直接说的话。图例是画法示范,不是产品大全;要讲的东西不在里面很正常,照画法画就行。

**越用越懂你**:动笔前跑 `node ../design-taste/scripts/taste.mjs --style=apple suggest`,读到的参数和提醒照着画;
对方一有反应(「太灰」「太满」「像 PPT」「字太小」)就 `… --style=apple say "原话"` 记下来,下次自动生效。
重画库里的图加 `--taste`;库本身永远是默认样子。参数表在 `assets/taste-profile.js`,`check_taste.mjs` 验每个量真的管用。

先按内容选图型。下表是起点,结构按实际内容改,可以混搭,也可以自创:

| 内容 | 可以用 | 内容 | 可以用 |
|---|---|---|---|
| 分镜、手势、谁在等谁、画面怎么走 | `storyboard` `gesture-sheet` `service-blueprint` `screen-map` | 看多远字要多大、设计稿漏了哪些状态 | `reading-distance` `state-coverage` |
| 架构、部署、流程、时序、状态 | `architecture` `deployment` `flow` `sequence` `state-machine` `timeline` | 芯片里面、总线、协议、波形、位域 | `soc-block` `bus-fabric` `die-floorplan` `protocol-stack` `hw-timing-waveform` `register-bitfield` |
| 一天怎么用、声音传到哪 | `day-ribbon` `sound-map` | 温度、装箱、选工艺、圆角 | `thermal-map` `pack-out` `process-crossover` `edge-highlight` |
| 接口、线缆、频谱 | `usb-c-pins` `cable-section` `spectrum-sharing` | 屏、光、仪器 | `colour-gamut` `light-budget` `scope-shot` |
| 一群 agent 在忙什么、卡在谁 | `agent-lanes` `attention-budget` `permission-map` `handoff-blur` `knowledge-strata` | 升级回滚、快照、断网、语音、服务之间 | `ab-slots` `snapshot-tree` `line-map` `voice-turn` `who-talks` |
| 发货、现金、关键路径、良率 | `sea-route` `cash-valley` `critical-path` `yield-chain` `spec-lines` `pledge-curve` | 分布、排名、流向、数量级 | `ridgeline` `beeswarm` `rank-lines` `dumbbell` `event-stream` `request-river` `latency-journey` |
| 数字对比 / 统计 | **巨字号统计**（apple 的视觉主角，计入视觉元素） | ≥3 步流程 / 启动链 / 数据流 | 流程图或时序图 |
| 系统结构 / 分层 / 依赖 | 架构图 | 时间演进 / 版本 / 里程碑 | 时间线 |
| 产品 / UI 描述 | 设备线稿 mock（diagram-craft §8 + `templates/diagrams/device-mock.svg`） | 连续纯文字 > 2 屏 | ≥ 1 个视觉元素 |
| 函数控制流 / 寄存器位域 | 函数流程图 / 位域图 | SoC 结构 / 信号时序 / 编译链 / 调度 | 对应内核图型（diagram-craft §12） |
| 选方案 / 拆报价 / 定价 / 要人拍板 | `option-compare` `quote-teardown` `bom-waterfall` `price-ladder` `decision-brief` | 周报 / 计划 / 调研 | `week-board` `okr-cascade` `phase-gates` `evidence-ladder` `market-map` |
| 结构、模具、可靠性 | `three-view` `tolerance-stack` `snap-fit` `parting-line` `hinge-torque` `drop-test` | 电源、信号、散热、布局 | `power-tree` `buck-converter` `eye-diagram` `thermal-ladder` `pcb-stackup` `emi-scan` |
| 服务慢、出错、上线 | `trace-waterfall` `race-interleave` `latency-percentiles` `canary-rollout` | AI agent、本地模型 | `agent-loop` `context-budget` `sandbox-pool` `model-memory-fit` `token-speed` |
| 切开 / 拆散 / 放大看 | `cross-section` `exploded-view` `see-inside` `scale-ladder` | 界面和数据 | `ui-browser` `ui-dashboard` `performance-curve` `small-multiples` `stage-funnel` |
| 排查一个具体故障 / 论证「改这里会影响那里」 | 调用链定位图（§17.5，每层挂 `file:line`、关键行贴原文；**不手画**，`gen_call_site_figure.py --style=apple` 从源文本生成） | 两条链共用了一个东西但彼此不调用 | 同上，并排画 · 蓝只给那道耦合 |

- `templates/diagrams/`:201 张现成 SVG,外加可点的 `stepper.html`。图集 `demos/apple-design/diagrams.html` 分九组,能搜,每张带 Copy SVG。
- 图例是参考,不是菜单:内容不像任何一张时就自己画,只守配色和「蓝只给一处」。
- 要画场景、手、屏幕画面,先看 `figures/_props.mjs`:屏里的画面、杯子、水壶、人、手机,调函数就有;自己的产品照这个写法另做一份;等距立体用 `scripts/isokit.mjs`,`M.pcb` `M.copper` 这些是现成的材料。
- **改内容不用改坐标**:2026-12-25 起加的图在 `figures/*.mjs` 里有源码。复制那一段 `draw`,改字、改数,
  `node scripts/build_figures.mjs --out <目录> <图名>` 画出来;`--list` 看有哪些。工具包 `scripts/figkit.mjs`(按字宽定大小、尺寸线、坐标轴、表格、图标)可用可不用。
- 画完跑 `node scripts/check_figures.mjs <图.svg>`:压字、出界、撑出卡片、线穿过字、配色之外的颜色。手写的 SVG 也能查。
- `references/diagram-craft.md`:画图手法(灰阶为本、蓝色一处、柔影白卡、先定尺寸再画)。
- 调用链定位图不手画:`python3 ~/.claude/skills/design-review/scripts/gen_call_site_figure.py <源文本> --style=apple`。
- 手机上的宽图包进 `<div class="apple-scroll" style="--pan-w:NNNpx">` 左右拖,`--pan-w` 是最小字刚好 9px 时图的宽度;不需要读字的图片类标 `data-allow-shrink`。

## 4. 检查:只查客观缺陷

```bash
node ~/.claude/skills/design-review/scripts/check_objective.mjs page.html [...]
```

六项:O1 JS 报错 · O2 文字对比度 · O3 真实横向滚动 · O4 手机上图里的字 ≥ 9px · O5 关掉动画也完整 ·
O6 图里的字对比度(暂时只提醒)。
版式、字体、组件写法一概不查。每项怎么判、为什么这么判,见 `anthropic-design/SKILL.md` 第 4 节。

O2 用的 axe 不查 SVG 里文字的对比度,O6 补的就是这一块。图里的次要字用 `#6e6e73`(白底 5.07、`#f5f5f7` 底 4.66);
早先的图例用过 `#86868b`(白底只有 3.62)和 `#0071e3`,2026-12-25 已经统一换掉。

## 5. 可选:想要风格上的第二意见时

- `design-review` 的四道检查 + critic 评分、`dr-cli --audit`:还能用,不是交付门槛。critic 拿 canonical 当靶子,偏离范例的版式会被扣分,在本 skill 里不算问题。
- 参考资料都当案例和经验看:`references/` 下 design-tokens / typography / layout-patterns / components(28 组件)/
  diagram-craft / motion(入场缓动 + 手势 spring)/ imagery / data-display / responsive / dos-and-donts,
  `references/canonical/` 10 个范例页,`templates/` 页面模板。
- 旧经验仍然有用的一条:apple 默认容器较窄(980px),信息密集的大图放进宽容器(`apple-container--hero`,1280px)再横跨整行,否则字会被压到 9px 以下。
