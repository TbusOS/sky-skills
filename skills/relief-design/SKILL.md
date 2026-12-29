---
name: relief-design
description: 用新拟态（neumorphism / soft UI）画**技术框图和控件**的 HTML 页面 —— 凸起 = 一个存在的东西，凹陷 = 够不到的地方 / 一个条件 / 刻进面料的一道槽，深度本身就是图例。七套皮肤(暖米白 / 中性灰 / 磨砂黑 / 墨黑 / 雾青 / 陶土 / 鼠尾草)，含状态机 · 时序图 · 寄存器位域 · IP 内部框图 · 内存布局 · 数据通路 · 时钟树七种硬件图，流程链 · 树状 · 左右对比 · 分层调用 · 结构体字段五种通用框图，启动链 · 分区表 · 编号翻译 · 引脚复用 · 缓存一致性 · DMA 描述符链 · 电源域七种平台框图，函数堆栈（含两栈对比 · 栈溢出 · 中断栈）· 调用关系 · 代码架构 · 运行调度 · 函数时序图 · 总线时序 · 结构体指针 · 缩进调用树 · 调用链定位（file:line + 关键行原文）十三种代码框图，probe 绑定 · 锁持有 · 引用计数 · 竞态窗口 · oops 解读 · 等待队列六种排查框图，分支合并 · 仓库拓扑 · 补丁流向 · 领先落后四种 git 关系图，以及结构体内存布局 · 嵌入指针链表三种关系 · 私有指针链 · 设备树到字段 · 越界落点 · dmesg 空档 · 位域与 __packed · 联合体八种数据结构关系图。TRIGGER 当用户提到 新拟态 / neumorphism / neomorphism / soft UI / 凹凸感 / 浮雕风格 / relief 风格 / 拟物按钮，或要画 框图 / 状态机 / 时序图 / 寄存器位域 / 芯片内部框图 / 内存布局 / 数据通路 / 时钟树 / 架构框图 时使用。DO NOT TRIGGER：玻璃拟态 aurora 展示页(用 glass)、应用界面 / 仪表盘(用 atelier)、科普图解读本(用 primer)、营销落地页(用 apple / ember / anthropic)、商务汇报 deck(用 lectern)、发布会(用 eclat)、照片级 3D 硬件动画(用 hardware-3d)。
last-verified: 2026-12-30
---

# Relief Design — 浮雕技术图

**深浅就是图例。** 凸起 = 有这个东西；凹下 = 空着、够不到、一个条件，或者一道槽。读者不用看图例。

别的都可以按内容自由发挥，只有这一条不变：控件和方块的底色跟页面底色一样，单独填了色，凹凸就没了（强调色块除外，它靠颜色跳出来）。

## 两条路，先选一条

| | SVG 图例 | 网页元素 |
|---|---|---|
| 是什么 | 124 张现成的图，单个文件，能拷进任何地方 | 用 `relief.css` 的部件搭，里面是真的文字和代码 |
| 适合 | 架构、状态机、芯片里面、板子、波形、剖开看、agent | 代码栈、锁和竞态、引用计数、结构体布局、git 历史；要能选中、搜索、换皮肤的 |
| 怎么开始 | 看图集 `demos/relief-design/diagrams.html`，找一张画法接近的，改源码重画 | `references/snippets.md` 里拷部件 |

### SVG：改数据，重画

图源码和 apple-design、anthropic-design 是同一份（`skills/apple-design/figures/*.mjs`），这边只换主题：

```bash
node skills/relief-design/scripts/build_figures.mjs --list                        # 有哪些
node skills/relief-design/scripts/build_figures.mjs --out /tmp/out state-machine  # 试画
node skills/relief-design/scripts/build_figures.mjs --out /tmp/out --taste soc-block   # 按这个人的口味画
node skills/apple-design/scripts/check_figures.mjs --theme relief /tmp/out/*.svg  # 压字、出界、看不清
```

写新图时方块照常 `f.rect(...)`：主题自己决定凸还是凹（底板色 `zone` 凹下去，别的凸起来），太小的不动。

**一句话怎么变成一张好图**，三个 skill 共用一份：`skills/apple-design/references/draw-with-ai.md`。
标题写结论，能画成东西就不画方框，强调色只给一处，数在代码里算。

### 网页元素：从部件搭

```html
<link rel="stylesheet" href="<skill>/assets/fonts.css">
<link rel="stylesheet" href="<skill>/assets/relief.css">
<div class="relief-wrap">
  <h1 class="relief-h1">…</h1>
  <div class="relief-board relief-raised">
    <div class="relief-bt">这张图的结论<em>一句注解</em></div>
    …部件…
  </div>
</div>
```

- 图直接长在页面上，`relief-board` 不再是一块凸起的板。凸起只留给「有这个东西」。要单独导出成卡片才加 `relief-card`。
- 影子的大小跟着件走：`relief-thin`（按钮、小方块）· 默认 · `relief-thick`（大块）。
- 七套皮肤，暖米白是默认，暗的两套要单独看一遍。

## 越用越懂你

动笔前看这个人的口味，他一有反应就记下来。`depth` 管影子深浅，`colour` 管颜色浓淡：

```bash
node skills/design-taste/scripts/taste.mjs --style=relief suggest
node skills/design-taste/scripts/taste.mjs --style=relief say "影子太重了"
```

## 触发关键词

新拟态 · neumorphism · neomorphism · soft UI · 凹凸感 · 浮雕风格 · relief 风格 · 拟物按钮 ·
框图 · 状态机 · 时序图 · 寄存器位域 · 位域图 · 芯片内部框图 · IP 框图 · SoC 框图 ·
内存布局 · 地址空间图 · 数据通路 · 时钟树 · 架构框图 · 流程链 · 分层调用图 ·
启动链 · 分区表 · GPT 布局 · 中断路径 · 引脚复用 · pinmux ·
函数堆栈 · 栈回溯 · backtrace · 栈溢出 · 调用关系 · call graph · 代码架构 · 调度关系 ·
执行上下文 · 函数时序图 · sequence diagram · 缓存一致性 · MESI · DMA 描述符链 · 电源域 ·
probe 没跑 · 死锁 · deadlock · lockdep · 引用计数 · use-after-free · 竞态 · race ·
oops · panic · 空指针 · 丢失唤醒 · 总线时序 · i2c 时序 · git 分支图 · 提交图 ·
仓库拓扑 · cherry-pick · 领先落后 · ahead behind · 结构体布局 · pahole · 内存对齐 ·
container_of · list_head · 私有数据 · drvdata · 设备树属性 · 越界 · KASAN · dmesg 空档 ·
调用链定位 · 为什么卡在这一行 · file:line · 改这里会影响哪里 · 影响面 · 隐式耦合

## 不要用于

| 需求 | 用这个 |
|---|---|
| 玻璃拟态 / aurora 暗色展示页 | `glass-design` |
| 应用界面 / 仪表盘 / 后台 | `atelier-design` |
| 零基础科普图解读本 | `primer-design` |
| 营销落地页 / 定价页 | `apple` / `ember` / `anthropic` |
| 商务汇报 deck | `lectern-design` |
| 产品发布会 | `eclat-design` |
| 照片级 3D 硬件动画 | `hardware-3d` |

## 参考

- `references/snippets.md` — 网页部件，直接拷。每段都渲染核对过
- `references/diagram-craft.md` — 每种图要交代清楚什么
- `references/design-tokens.md` — 变量和七套皮肤
- `references/dos-and-donts.md` — 踩过的坑，带实测数字
- `references/canonical/` — 八张网页版参考页

## 改了什么跑什么

只画一张 SVG，跑上面那条 `check_figures` 就够。改了公用部件或参考页才跑下面这些

```bash
R=skills/relief-design
python3 skills/design-review/scripts/verify.py $R/references/canonical/<页>.html
node    skills/design-review/scripts/visual-audit.mjs $R/references/canonical/<页>.html   # 0 error
python3 $R/scripts/check_skin_contrast.py $R/assets/relief.css                            # 全部皮肤通过
for t in gray ink matte mist clay sage; do
  node skills/design-review/scripts/axe-audit.mjs --theme=$t $R/references/canonical/<页>.html
done
node    $R/scripts/build_figures.mjs --check       # 图和源码对得上
node    site/relief-design/diagrams/build.mjs --check   # 图集页是最新的
node    $R/scripts/check_gallery_links.mjs        # 改过图集页或任何 canonical 页就跑
node    $R/scripts/check_snippets.mjs             # 改过 relief.css 或 snippets.md 就跑
python3 $R/scripts/gen_struct_figure.py --check    # 结构体布局图和 pahole 对不对得上
node    skills/design-review/scripts/check_call_site_figures.mjs   # 画过调用链定位图就跑
python3 skills/design-review/scripts/gen_call_site_figure.py --check  # 定位图和源、和真实文件对得上
```

**两道对比度检查查的不是一回事，缺一不可：**

| 检查 | 查什么 | 另一道为什么查不到 |
|---|---|---|
| `check_skin_contrast.py` | 渐变底上的文字 | **axe 算不了渐变背景**，白字压在橙渐变上它一条都不报 |
| `axe-audit.mjs --theme=<皮肤>` | 真实 DOM 每个元素 | 脚本只查列出的角色对，不扫 DOM |

**结构体布局图是生成的，不许手敲。** `references/structs/tp_data.c` 里放图上
展示的那段结构体，`gen_struct_figure.py` 用真编译器编出 DWARF、让 `pahole` 算布局，
再渲染成 `.relief-layout` 写回 `<!-- gen:struct X -->` 块。
**一张算错的布局图比没有图更糟** —— 读者会拿它当依据去改代码，
而第一版手写的图就写过「两个空洞共 15 字节」，实际 7+7=14。
生成器还比人细：它标出了我手写时漏掉的那处非对齐（`u16` 落在偏移 1）。

**改过 `relief.css` 就跑 `check_snippets.mjs`。** 片段库最容易的坏法不是写错，
是**跟着 CSS 一起老掉** —— 类名改了名，片段还写着旧的，复制过去渲染出来是一堆
没有凹凸的方块，不报错。它查四件事：类名都有定义（**不分前缀** —— 漏写 `relief-`
写成 `class="sn"` 正是最常见的那个错）· 每段渲染得出尺寸 · 七套皮肤下文字都够 4.5:1 ·
`diagram-craft.md` 点名的部件都有对应片段。

**图集页改过就跑 `check_gallery_links.mjs`。** 它点一遍 50 个按钮，核对落到的那张图
是不是按钮上写的那张。这道检查不看链接字符串 —— 看的是浏览器解析出来的 `:target`
元素自己的标题。**用同一套字符串匹配去改、再去验，改错了它也说过。**

**调用链定位图（`.relief-site`）不手画，从源文本生成**：`gen_call_site_figure.py`，格式在 `skills/design-review/references/callsites/README.md`。它按行号去文件里读原文、核对每一层的行号，`--check` 在 runner 里跑。

**画过调用链定位图（`.relief-site`）就跑 `check_call_site_figures.mjs`。** 这类图的价值
全在「读者能自己去核」上，而它坏掉的方式全都不报错：少一个 `file:line`，那一层就核不了；
「给不出行号」那格只写个破折号，等于没写；关键行写成转述，读者只能选择相信。
这三条都是能机器查的，所以查。它还带 `--self-test` —— 七种坏法的探针，改过判据就跑一遍。

**`--theme` 不传就等于没测。** 七个皮肤不传参数会报出一模一样的数字，看着像「都过了」，
其实是把默认皮肤测了七遍（本仓 glass 的浅色主题因此漏测 11 天、带着 84 个阻塞元素）。

## 做网页版时容易错的

1. **SVG 描边吃不到 `box-shadow`。** 框图里占比最大的元素是连线，只能用成对
   `filter: drop-shadow()` 起浮雕，否则整页方块是凸的、线是平的，而且没有任何报错。
2. **`<b>` 不是 SVG 元素。** 在 `<text>` 里加粗要用 `<tspan font-weight="700">`。
3. **并联的支路不连线。** 凹槽表示「信号从这走到那」，把并联的兄弟节点串起来 = 把并联画成了串联。
4. **`<button>` 要显式写 `background`。** 浏览器默认按钮底色在浅皮肤下碰巧接近面料看不出来，
   暗皮肤下就是一块浅灰。
5. **写死的色值不跟皮肤走。** 一律用变量层的角色名（见 design-tokens.md §1）。
6. **暗色皮肤的高光不能用白。** 白边在近黑底上读作发光灯管，不是受光边缘。
