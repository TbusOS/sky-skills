---
name: hardware-3d
description: 做「看着像照片」的硬件 / 芯片原理 3D 讲解页(单文件 HTML + WebGL2,零外部依赖)。浏览器里做路径追踪,光在零件之间真的弹来弹去;元件库按真实毫米尺寸搭好了电容、电阻、引脚芯片、BGA、内存条、处理器、连接器、螺丝和板上走线;数据流按拍走、有形状,还会照亮旁边的铜。TRIGGER 当用户说 写实 3D / 真实的芯片效果 / 产品照片级渲染 / 电路板渲染 / 硬件原理动画 / 芯片内部数据流 / die 内部 / 总线怎么走 / 做成视频那种真实感 / hardware-3d,或要给技术文档配可交互的硬件 3D 图解时使用。DO NOT TRIGGER:2D 页面风格(用 anthropic/apple/glass 等 *-design)、纯图表(用 dataviz)、手绘风(用 graphite-design)。
---

# hardware-3d · 写实硬件 3D 讲解页

先看成品:`demos/hardware-3d/index.html`,一条数据从内存颗粒走到 CPU 寄存器,五站。没有一张贴图是照片,都是浏览器现场算的。

## 三层

| 层 | 管什么 | 在哪 |
|---|---|---|
| **画面** | 像不像照片 | `assets/hw3d.js`(渲染)· `assets/hw3d-parts.js`(元件和板子)· `references/materials.md` · `shots.md` |
| **画法** | 数据怎么走才看得懂 | `assets/hw3d-flow.js` · `references/flow-craft.md` |
| **外壳** | 说明、站点、标签、中英切换 | `assets/hw3d-ui.js` · `hw3d-ui.css` · `templates/shell-body.html` · `references/visual-language.md` |

只做第一层,得到一张好看的板子;第二层做好了,看的人才懂原理。

## 从哪开始

```bash
S=skills/hardware-3d
node $S/scripts/build_page.mjs $S/templates/starter.html out.html         # 只有画面,一块小板子
node $S/scripts/build_page.mjs $S/templates/station-page.html out.html    # 完整的一页,两站,带数据流
```

源页里写 `<!--use:skill:hw3d.js-->`,脚本把引擎拼进去,出来一个能直接双击打开的文件。引擎只有 `assets/` 那一份,别手工往页面里贴。

大一点的页照 `site/hardware-3d/`:`scenes.js` 放场景,`story.js` 放站点、文案和数据流,`page.html` 把它们串起来。

## 为什么看着真,按重要性排

| # | 靠什么 | 做错的样子 | 引擎 / 库里怎么做 |
|---|---|---|---|
| 1 | **光会来回弹** | 每样东西单独打光,互相没有影响,像贴图拼的 | 路径追踪,最多弹 5 次。板子把绿色映到电容底边,铜缝里自己发暖 |
| 2 | **零件长得对** | 一堆倒了角的方盒子 | 按真实尺寸搭:端头、焊锡坡、翼形引脚、锡球、焊盘、压槽 |
| 3 | **表面有东西** | 干净的纯色 | 走线鼓起来一点、清漆、激光刻字、丝印、过孔、细划痕 |
| 4 | **灯放对地方** | 平光,金属发白 | 主灯在镜头对面高处,边缘很柔,让反光面上有一道渐变 |
| 5 | **不完美** | 整齐得像复制粘贴 | 贴片歪一点点,高矮颜色有小差别,微距里有灰 |
| 6 | **镜头** | 处处清楚,或者虚得像玩具 | 真的薄透镜,能移轴;光圈按 `shots.md` |

前面的没做对,后面做得再好也没用。

## 搭一个场景

```js
SCENES.board = () => {
  const S = new Scene({ lights: [{ at: [40, 90, -80], w: 48, h: 24, e: 8, soft: .9 }] });   // 单位毫米
  S.decals = new Decals(4096);                       // 芯片上的字
  const B = new Board(60, 40, 4096), P = new Pen(S, B); S.maps.push(B);
  S.box([0, -.8, 0], [60, 1.6, 40], MT.maskGreen);   // 板子
  B.pour(0, 0, 58, 38); bus(B, [-9, -4], [16, 0], 14, .42, .5, .16);          // 铺铜、一把并行线
  P.at(-15, 0, 0, () => P.bga(9, 13, 1.1, ['MEM 4G', '2451 A']));             // 放零件:x、z、转角
  for (let i = 0; i < 8; i++) P.jit(-8, i * 1.4, 0, () => P.mlcc('0402'));    // jit = 放歪一点点
  S.decals.bake(); B.bake(); S.pos = { mem: [-15, 1.2, 0] };                  // pos:标签的锚点
  return S; };
```

现成的零件:`mlcc` `res` `tantalum` `can` `choke` · `soic` `tssop` `qfp` `qfn` `bga` `crystal` `cpu` · `sodimm` `fpc` `header` `usbc` · `shield` `screw` `standoff` `hole`。
库里没有的,用 `P.box / cyl / ball / rod / put` 按实物拼。拼之前找一张实物照片,数一数它由几块组成、哪里有倒角、哪里是金属。

**自己的产品:没公开的结构不要放进公开仓库。** 场景文件和截图都放私有目录,换个名字、改组尺寸不算脱敏。

## 说明怎么写

每站三问,顺序不换:**这是什么**(本质)→ **没有它**(去掉它系统在哪一步失效)→ **为什么做成这样**(别的做法是什么,为什么没选)。
每问两三句。标题写结论。文案里的数要能算出来或者有出处。

## 数据流三条规矩

1. **数据有形状。** 一位是一小段亮,一个字是一排,一条缓存行是一块。别用一个光点滑过去代表一切。
2. **画里面。** 原理在芯片内部,板子只能讲谁连着谁。
3. **按拍走,能暂停、能一拍一拍看。** 标签上写第几拍、在干什么。

## 提交前跑

```bash
C=skills/hardware-3d/scripts
node $C/check_engine_sync.mjs                 # 成品和源重新拼出来的逐字节相同
$C/check_selfcontained.sh <页.html>           # 没有外部引用
node $C/check_pipeline.mjs <页.html>          # 每站都算得完,没有 GL 错误
node $C/check_realism.mjs <页.html>           # 没有退回霓虹风,画布上真的有东西
node $C/check_labels.mjs <页.html>            # 标签不重叠、不被挡、不出屏
node $C/check_perf.mjs <页.html>              # 每帧用时
```

检查只管坏没坏。像不像照片要自己看:截图放大到 100%,盯着焊点、字边、阴影交界三处看。

macOS 用真显卡;Linux 默认软件渲染,慢几十倍,帧时间不作数(`HW3D_ANGLE=gl / vulkan` 换真显卡)。

## 限制

- 要 WebGL2 和浮点画布。2020 年以后的电脑和手机基本都有。
- 不画透明材质里的折射(厚玻璃、透明塑料)。要拍玻璃,先想想能不能换个角度讲。
- 一个场景大约 5 千个零件形状时,Apple M4 Pro 上 2.6 百万像素每遍约 70 毫秒。慢的显卡会自动分条、降分辨率。

踩过的坑:`references/pitfalls.md`;换引擎以前的:`references/pitfalls-raster.md`。
