# Sky Skills

[English](README.md)

精选 **Claude Code Skills** 合集 —— 可复用的领域专家提示模块，让 Claude Code 成为特定工作流的专业助手。

## 在线 Demo

十二个设计类 skill 各有一份 flagship demo，位于 [`demos/`](./demos/) 目录 —— 十二种画风，各自用最适合它的内容来展示。另有两个不属于设计类的 skill 也带 demo：`hardware-3d` 做的是渲染，不是排版；`explain-ladder` 把同一个题目按四级各讲一遍。

- [**graphite-design**](./demos/graphite-design/index.html) —— 暖纸上的铅笔画。首屏插画是出图模型画的,白板上那张图是代码在它上面当场画的。配套 [37 张图例库](./demos/graphite-design/diagrams.html)、[素材](./demos/graphite-design/assets.html)(壁纸、电影画面、贴纸)和逐帧导出的 [33 秒样片](./demos/graphite-design/reel.html)。
- [**hardware-3d demo**](./demos/hardware-3d/index.html) —— 一条数据从内存颗粒走到 CPU 寄存器，分五站。看着像拍的，其实没有一张照片：一个 HTML 文件里现场追光线，光在按真实尺寸搭的零件之间来回弹。数据按时钟一拍一拍走，能暂停、能单步，经过的地方会把铜照亮
- [**explain-ladder demo**](./demos/explain-ladder/index.html) —— 四级各演示一遍:一段真实的 STE 改写和检查输出、同一条调用链的文字版和 ASCII 图版、一个真的看懂就扔页(在固定提交下体检 25 份 SKILL.md,能逐字节重建),以及点头之后才出现的视频

- [**apple-design demo**](./demos/apple-design/index.html) —— apple.com 的冷感克制
- [**anthropic-design**](./demos/anthropic-design/index.html) —— 只定死配色:对比度试验台、按内容挑图、五项客观检查 · [用这套配色讲 sky-skills 的旧版演示](./demos/anthropic-design/story.html)
- [**ember-design demo**](./demos/ember-design/index.html) —— 手作 · 暖棕 · 文学式的咖啡色系（米白 + 巧克力 + 金）
- [**sage-design demo**](./demos/sage-design/index.html) —— 安静 · 北欧极简（米黄 + 抹茶绿 + 深靛蓝）
- [**glass-design demo**](./demos/glass-design/index.html) —— Apple 液态玻璃 / aurora 玻璃拟态（深藏青 + cyan + 毛玻璃面板，dark/light 双主题）
- [**atelier-design demo**](./demos/atelier-design/index.html) —— 暖玻璃**产品界面**（桃 / 玫红壁纸 + 一整块磨砂外壳 + 渐变圆球）；唯一画应用界面的一个，而且是真能点的
- [**eclat-design demo**](./demos/eclat-design/index.html) —— 产品发布会 keynote，哑光电影舞台（近黑 #040406 + 骨白 #f6f3ec + 单一冷蓝高光）
- [**lectern-design demo**](./demos/lectern-design/index.html) —— 会议室汇报 deck（纸白 #f5f6f8 + 深蓝墨 #16203a，KPI 卡 + 决议表）
- [**primer-design demo**](./demos/primer-design/index.html) —— 小白图解读本（纸白 + 紫 #7a5cd6 + 马克笔黄）；厚描边插画 + 比喻卡 + 术语翻译气泡，把「Agent Skill 是什么」讲给完全没听过的人
- [**anthropic 图表画廊**](./demos/anthropic-design/diagrams.html) —— 202 幅画法示范：架构画成一栋楼、状态机画成铁轨、切开的线缆和芯片、内核时间线、agent、现金、发货、数据图（寄存器、SoC 框图、时序波形、调度时间线、互连与地址空间映射、物理数据通路、多地址空间对照、剖面、爆炸视图、引脚图、对数刻度尺、四张带方向的流动线动图……）
- [**硬件数据通路专题页**](./demos/anthropic-design/hardware.html) —— 三张图讲清「像素在物理上怎么走到屏幕」：没有 GPU 的连接、加了 GPU 之后数据去了哪、以及有独立显存时字节到底怎么跨过 PCIe
- [**一块屏，从接上去到亮起来**](./demos/anthropic-design/bringup.html) —— 四张图：模组里面有十二层、FPC 三十根线怎么接、供电必须按什么顺序上来，以及屏一直不亮时在哪一块敲哪条命令
- [**一件产品是怎么装起来的**](./demos/anthropic-design/packaging.html) —— 跨三个数量级的放大链、把工序画成同一个零件的六次、以及一张回答「什么还拆得下来」的爆炸视图
- [**一个比特是怎么存住的**](./demos/anthropic-design/one-bit.html) —— 用符号之前先把它打开的阶梯、只让颜色动的三联图、把九个数量级放进一根轴的对数尺
- [**一张图怎么被读**](./demos/anthropic-design/reading.html) —— 五张图讲读者而不是题材：三种「把里面画出来」的画法、底图不动只动高亮、可拨的步进图、语法铁路图、以及一张被截屏发走仍然成立的卡
- [**时间去哪儿了**](./demos/anthropic-design/pressure.html) —— 两张会讲道理而不是汇报的图：给采样图的横轴加上单位，以及把等待画在利用率上、标出那个膝点
- [**anthropic 配色的讲解页**](./demos/anthropic-design/explainer.html) —— 2026-10-07 改版示范:只定死配色,版式和动画放开;首屏动画演示机制、证据模块(真实命令输出、计数的检查)、读者能点选的解释器
- [**apple 图表画廊**](./demos/apple-design/diagrams.html) —— 产品、软件、硬件电路、结构设计的画法示范，低饱和的颜色分东西、一处蓝标重点，能搜，共 202 幅。[一句话怎么变成一张好图](./skills/apple-design/references/draw-with-ai.md)
- [**apple 风格的讲解页**](./demos/apple-design/explainer.html) —— 同一页内容换成 apple.com 的配色:一个蓝色强调、灰阶分层、系统无衬线标题
- [**ember 图表画廊**](./demos/ember-design/diagrams.html) —— 同类图型的暖棕 + 金单焦点版本，共 8 幅
- [**sage 图表画廊**](./demos/sage-design/diagrams.html) —— 同类图型的抹茶绿 + 靛蓝墨版本，共 8 幅
- [**glass 图表画廊**](./demos/glass-design/diagrams.html) —— 同类图型的暗玻璃版本，共 25 幅（aurora 光场上的毛玻璃面板，SVG 墨色主题免疫）
- [**液态玻璃的讲解页**](./demos/glass-design/explainer.html) —— 同一页内容做成极光上的毛玻璃面板,前景强调只用 cyan(只有深色)
- [**eclat lookbook**](./demos/eclat-design/diagrams.html) —— 8 幅电影感发布会构图（聚光产品、产品线、参数揭示、那一刻、定价、开箱、跑分、细节）
- [**lectern board pack**](./demos/lectern-design/diagrams.html) —— 8 个会议室面板：折线 / 条形 / 环形 / 构成 / 分群留存图，加路线图时间线、KPI 块和决议表
- [**primer 图解集**](./demos/primer-design/diagrams.html) —— 25 幅厚描边插画，来自三个读本与 demo（书的索引、外卖跑一趟、封好的信封……），每幅只回答一个问题
- [**primer 技术图解集**](./demos/primer-design/tech/index.html) —— 九页硬件 / 内核图解，一页答一个问题：寄存器、一次 SPI 传输、一颗 SoC、两块芯片之间的两套门牌号、分层协议里那条不存在的横线、同一块内存的两个门牌号、IP core 内部、一个字从 `write()` 到串口引脚、对半砍

本地预览：在仓库根目录执行 `python3 -m http.server 8000`，然后打开上面的 URL。

## 可用 Skills

> **开发中:**`kernel-review` —— 内核 / BSP patch 审查者,基于 [masoncl/review-prompts](https://github.com/masoncl/review-prompts)([sashiko](https://github.com/sashiko-dev/sashiko) 所用的审查规则)。需求、设计、实施计划、当前进度和下一步见 [docs/superpowers/ROADMAP.md](docs/superpowers/ROADMAP.md)。

| Skill | 语言 | 说明 |
|-------|------|------|
| [linux-kernel-dev](skills/linux-kernel-dev/) | EN | Linux 内核与驱动开发 —— 编码规范、模块/驱动/字符设备模板、Kconfig、Makefile、设备树绑定、调试工具、并发模型、内核 API 速查 |
| [wechat-video-publisher](skills/wechat-video-publisher/) | ZH | 微信公众号视频制作全流水线 —— edge-tts 配音、Playwright 逐帧录制、ffmpeg 字幕烧录、微信兼容 inline-style 文章模板 |
| [doc-to-markdown](skills/doc-to-markdown/) | EN/ZH | 文档转 Markdown —— 批量 PDF/DOCX 转换为格式清晰的 Markdown，自动提取图片、表格转换、EMF/WMF 处理、中文支持 |
| [md-to-pdf](skills/md-to-pdf/) | EN/ZH | Markdown 转 PDF —— 基于 PyMuPDF Story HTML 渲染，完整中文支持、自动书签、页码 |
| [tech-pdf-reader](skills/tech-pdf-reader/) | ZH | **技术 PDF 阅读** —— datasheet、原理图、协议文档，答案常在时序图和引脚表里而不在文字层。按关键词定位章节、把整页渲染出来让图真的看得见、渲染失败时兜底抠内嵌图。核心纪律是把**「工具不行」**和**「文件坏了」**分开 —— 二者现象相同（都是空白），处理方式完全相反。`scripts/pdf_probe.py` 逐页报文字层 / 内嵌图数 / 有无 `/Contents`，遍历对象图区分「引用断了还能修」和「内容真的不在文件里」，再读 `Page N of M` 页脚揪出截断副本。技术参数错一位就是硬件问题，所以读不到就写读不到，绝不按「应该是这样」补全 |
| [datasheet-reading](skills/datasheet-reading/) | EN/ZH | **在工程 PDF 里查事实** —— 寄存器某一位的定义、时序最小值、引脚从哪路供电、某个元件到底贴没贴（NC）、这份文档有没有提到 X。先定位到页，再读表或读图，答案连着页号 + 表号一起给，方便复查。硬规则：**「我没提取出来」永远不写成「文档里没有」** |
| [hardware-3d](skills/hardware-3d/) | ZH | **写实硬件 / 芯片原理讲解页** —— 单个 HTML、手写 WebGL2、零外部依赖。用的是路径追踪：光真的在零件之间弹来弹去，板子把绿色映到电容底边，铜线缝里自己发暖。元件库按真实毫米尺寸搭好了带焊锡坡的电容、翼形引脚、锡球、内存条、裸片处理器、连接器、阻焊漆下的走线。镜头一停，画面越来越干净；拖动时有降噪跟着，不会满屏雪花。第二层更难：**看得懂的数据流** —— 一位是一小段亮，一条总线是 64 根线，电荷从一根根圆柱里流下来，按时钟拍走，能暂停、能单步。检查管六样：引擎是不是同一份、有没有外部引用、渲染对不对、有没有退回霓虹风、标签挡没挡、帧时间 —— 见 [demo](demos/hardware-3d/index.html) |
| [explain-ladder](skills/explain-ladder/) | ZH | **先选形式再动笔:文字 < 图 < 网页 < 视频**(Karpathy 2026-10-02)。文字按 ASD-STE100 打八折写 —— 一句一事、写出谁做、一个东西一个名字、句子短 —— 中英文都适用;说「用 STE 讲」本次会话打开,说「停止」关掉。`check_ste.py` 查长句、中文虚动词、英文被动、一步里做两件事、超过 80 列的图(汉字算两列)。讲关系先给图,正式出图用设计 skill 的图例库。第三级是**看懂就扔的单文件网页**:`page_kit.py` 从真实文件生成(每个数由 `build.py` 算出、页尾列出处和 sha256、不引外部资源),`check_page.py` 重跑一遍逐字节比对,手改过的数过不了。视频**默认不做**:模型提一句,user 点头才做;`record_page.cjs` 把动画页录成 webm,并核对能播、画面在动 |
| [kernel-explain](skills/kernel-explain/) | ZH | **讲 Linux 内核原理:先全貌,后细节。**只放思路,不放内核事实:事实每次在 user 指定的那棵树上现查。动笔前定树、定版本、定架构,把小白的疑问按依赖排好。七层:这块在解决什么矛盾;全貌图(硬件自己做什么、内核代码做什么、两边靠什么衔接:软件写好让硬件读的表和寄存器,硬件做不下去时进内核的异常);最常走的主路径,一个例子贯穿;挂在步骤号上的岔路;演变线,每环写朴素做法、带数字的问题、加了什么、代价;细节和 `file:line` 放最后;30 秒和 2 分钟口述版。每层写明材料去代码哪里取(设计意图用 `why_this_code.sh`,岔路条件用 `show_guard_chain.py`,真实路径用 ftrace)。`check_explain.py` 查 Markdown 或 HTML 讲义的结构(E1–E9,带必须报错的反向自测) |
| [summary-writing](skills/summary-writing/) | ZH | **读完就能做决定的总结。**周报、日报、会议纪要、访谈和调研总结、多家对比、阶段汇报都先走这里:管写什么,长什么样交给画风 skill。先定读者(团队版不写外部人名和人脉),材料读全;然后不套模板,放手写初稿,只有多家对比有固定骨架;初稿存盘以后才打开九条清单逐条查:说没说过头、最反对自己的话写没写、标题是不是结论、验证分不分得出输赢、同一件事讲了几遍、下一步有没有人和日子。早先照骨架写的版本,盲评输给了什么都不照的稿子,数在 `references/cases.md`。`check_content.py` 查 `.md` / `.json` / `.html`(11 项,自测 57 条):空话、流水账、没人没日子的下一步、外部人名、前后反着说。 |
| [apple-design](skills/apple-design/) | EN/ZH | 以 **apple.com** 网页美学渲染 HTML/CSS —— SF Pro 字体、白/浅灰/黑交替段落、克制的文字链、巨字号统计、产品摄影主导、灰阶加一处蓝的工程图。[图表画廊](demos/apple-design/diagrams.html)按产品和经营、数据和界面、结构、硬件电路、软件和 agent、内核、看内部、判断分八组，158 个 SVG 模板多数带源码，改数据就能重画 |
| [anthropic-design](skills/anthropic-design/) | EN/ZH | 以 **anthropic.com** 网页美学渲染 HTML/CSS —— 暖米白 + 橙色强调、Poppins 标题 + Lora 衬线正文、实心胶囊按钮、编辑式卡片、抽象 SVG 插画、低饱和图表。**v2 (2026-04) 新增：** 给 canonical 没覆盖的版式 / 控件 / 动效 / 文案各加一层 scenario recipes（dashboard / form / table / tab / accordion / modal / sidebar / changelog / video / empty-state · input / select / check / switch / toast / dialog / banner / tooltip / skeleton · hero / stagger / hover / route），加一份 `references/ux-writing.md`（CTA / empty / error / placeholder / 禁用词清单），所有 recipe class 已落到 `assets/anthropic.css`。配 `bin/design-review --audit <dir-or-url>` 批量审存量页面。**v3 (2026-05) 新增：** `scripts/` 下 4 件套 md 渲染管线 —— `md-mirror`（1 个 `.md` → 1 个 anthropic 风格 `.html`，内联 CSS）/ `md-rewrite-links`（原地 `.md`→`.html` href 替换）/ `md-pack`（把链到的 `.md` 折叠到扁平 `_md/` 子目录 + 重写 href + basename 救援源文档 `../` typo）/ `cross-link-pack`（跨目录 sibling `.html` 也折叠进同款 `_md/`）。在文档目录跑 pack + cross-link-pack 一次，`cp -r` 到任何地方所有链接全活。**diagram-craft v3 (2026-06) 新增：** 内核级 SVG 制图规范 + 模板库扩到 67 件（register-bitfield / soc-block / hw-timing-waveform / sched-timeline / interconnect-map / protocol-stack / address-map……）—— 见 [202 图画廊](demos/anthropic-design/diagrams.html) |
| [ember-design](skills/ember-design/) | EN/ZH | 以 **手作编辑** 美学渲染 HTML/CSS —— 暖米 (#fff2df) + 深巧克力 (#312520) + 棕色 CTA (#492d22) + 金色 (#c49464)，Fraunces 展示衬线 + Inter 正文。适合咖啡工坊 / 精品酒店 / 文学期刊 / 独立品牌。**diagram-craft (2026-06) 新增：** 暖棕灰阶结构 + 金单焦点制图规范 + 8 件 SVG 图示模板 —— 见 [8 图画廊](demos/ember-design/diagrams.html) |
| [sage-design](skills/sage-design/) | EN/ZH | 以 **安静 · 北欧极简** 美学渲染 HTML/CSS —— 米黄 (#f8faec) + 抹茶绿 (#97B077) + 深靛蓝 (#393C54)，Instrument Serif + Inter + JetBrains Mono。适合阅读 app / 植物工作室 / 现代期刊 / 安静的科技品牌。**diagram-craft (2026-06) 新增：** 绿单焦点 + 靛蓝墨制图规范 + 8 件 SVG 图示模板 —— 见 [8 图画廊](demos/sage-design/diagrams.html) |
| [glass-design](skills/glass-design/) | EN/ZH | 以 **Apple 液态玻璃 / aurora 玻璃拟态** 美学渲染 HTML/CSS —— 深藏青画布 (#0B1020) + aurora 光晕 + 三层毛玻璃面板（真 `backdrop-filter` + 1px 渐变折射环）+ 唯一前景彩色 cyan (#22D3EE)，Space Grotesk + Inter + JetBrains Mono。**dark/light 双主题**（`data-theme`，渲染 / 可达性 / 截图检查双主题各跑一遍）+ **可冻结动画引擎**（`glass.js`：滚动浮现 / count-up / 3D tilt / SVG 路径绘制 / 视差，`prefers-reduced-motion` 下全部塌缩为静态 markup，截图确定性）。为图表 / 图示 / 数据类内容的高冲击力展示而生 —— 见 [图示画廊 canonical](skills/glass-design/references/canonical/diagram-gallery.html) 与 24 件 SVG 图示模板 |
| [eclat-design](skills/eclat-design/) | ZH | 以**产品发布会 keynote** 美学渲染 HTML/CSS —— 近黑哑光画布 (#040406) + 骨白字 (#f6f3ec) + 满屏巨字标题 + 聚光与地面反射 + 单一冷蓝 flare (#bcd2ff) + 产品 hero + 满屏「那一刻」叙事。暗调电影感，克制如熄了灯的发布厅。**不要**用它做玻璃拟态（那是 `glass-design`）、会议室 deck（`lectern-design`）或浅白消费极简官网（`apple-design`）—— 见 [8 图 lookbook](demos/eclat-design/diagrams.html) |
| [lectern-design](skills/lectern-design/) | ZH | 以**会议室汇报 deck** 美学渲染 HTML/CSS —— 纸白画布 (#f5f6f8) + 衬线标题 + 深蓝墨 (#16203a) + 低饱和深蓝图表 (#1d3a6e) + 结构化议程 / 章节 + KPI 卡 + 决议·行动项表 + 状态药丸。对内、商务、数据前置，可信而不喧哗，像一份尊重读者时间的董事会评审 —— 见 [8 面板 board pack](demos/lectern-design/diagrams.html) |
| [atelier-design](skills/atelier-design/) | EN/ZH | 渲染**产品应用界面，而不是页面** —— 桃色玫红 mesh 壁纸上浮着**一整块**磨砂应用外壳（#E8AE86 / #E39BA8 停位压在 #E9C3A8 底色上，外壳 0.32 → 侧栏合成 0.46 → 数据卡 0.80 → 表格 0.94，`blur(42px) saturate(1.45)`），渐变圆球图标（珊瑚 #F5854F → 玫红 #DD4F92），灰轨道上的圆头柱状图，每屏恰好一张近黑锚点卡。全局 Plus Jakarta Sans。**JavaScript 是交付物的一半**：侧栏能路由、标签能切换、手风琴能折叠、结果行能展开、表格能排序、开关能翻、KPI 会滚动 —— 全部属性驱动（`data-route` / `data-tab` / `data-sort` / `data-count-to` …），且全部可冻结以保证截图确定性。双主题（亮色为准，暗色是暖咖啡色的 warm-night）。随附 **6 个范本屏** —— [控制台](skills/atelier-design/references/canonical/dashboard.html) / [预订](skills/atelier-design/references/canonical/booking.html) / [记录](skills/atelier-design/references/canonical/detail.html) / [设置](skills/atelier-design/references/canonical/settings.html) / [登录](skills/atelier-design/references/canonical/signin.html) / [图控制台](skills/atelier-design/references/canonical/console.html)，另有 [13 图图集](demos/atelier-design/diagrams.html)，其中最后四张是**界面内图示** —— 可点的服务拓扑、带状态的流水线、权限归属图、编排画布（`references/diagram-craft.md` §7）。**不要**用它做落地页（它根本没有 hero 档——应用没有 hero）、深色 aurora 玻璃（`glass-design`）、或任何要打印的东西（`backdrop-filter` 不进打印管线） |
| [primer-design](skills/primer-design/) | EN/ZH | 小白图解读本 —— 厚描边插画 + 比喻卡 + 术语翻译气泡，把任何主题讲到零基础也能看懂 |
| [relief-design](skills/relief-design/) | EN/ZH | **用新拟态画技术框图** —— 深度本身就是图例：凸起是一个存在的东西，凹陷是够不到的地方、一个条件、或刻进面料的一道槽。七套皮肤（暖米白 / 中性灰 / 磨砂黑 / 墨黑 / 雾青 / 陶土 / 鼠尾草）由 `data-theme` 切换，两道检查下全部 4.5:1 达标。**[124 张能直接拷的 SVG](demos/relief-design/diagrams.html)**(架构、内核、芯片、板子、agent)和 apple、anthropic 两套图集是同一份源码，改了数就能重画。要留成真文字的图(锁、竞态、结构体布局、git 历史)另有 **8 张网页版范本页** —— [控件](skills/relief-design/references/canonical/controls.html)（四档质感，含一个故意做错的样本，加按钮 / 开关 / 滑块 / 输入框 / 分段）/ [框图](skills/relief-design/references/canonical/diagram.html)（流程链 · 树状 · 左右对比 · 分层调用 · 结构体字段）/ [硬件框图](skills/relief-design/references/canonical/hardware.html)（状态机 · 时序 · 寄存器位域 · IP 内部框图 · 内存布局 · 数据通路 · 时钟树）/ [平台框图](skills/relief-design/references/canonical/platform.html)（启动链 · 分区表 · 编号翻译 · 引脚复用 · 电源域）/ [代码框图](skills/relief-design/references/canonical/code.html)（函数堆栈及三种变体 · 调用关系 · 代码架构 · 运行调度 · 函数时序图 · 结构体指针）/ [排查框图](skills/relief-design/references/canonical/debug.html)（probe 为什么没跑 · 锁持有与死锁环 · 引用计数生命周期 · 竞态窗口 · oops 解读 · 丢失的唤醒）/ [数据结构关系](skills/relief-design/references/canonical/struct.html)（内存布局及填充空洞 · 嵌入/指针/链表三种关系 · 私有指针链 · 设备树属性到字段 —— **每张图左边都贴着它对应的源码**）/ [git 关系图](skills/relief-design/references/canonical/git.html)（分支与合并 · 仓库拓扑 · 补丁流向 · 领先与落后），另有一张 [49 张图集](demos/relief-design/diagrams.html)和一张 [flagship demo](demos/relief-design/index.html) 跟着一次触摸从玻璃走到应用。两道对比度检查缺一不可，因为它们看到的不是一回事：`check_skin_contrast.py` 查**渐变底**上的字（axe 根本算不了渐变背景），`axe-audit.mjs --theme=<皮肤>` 查真实 DOM 每个元素（脚本不扫 DOM）。**不要**用它做 aurora 玻璃（`glass-design`）、应用界面（`atelier-design`）、零基础图解（`primer-design`） |
| [graphite-design](skills/graphite-design/) | EN/ZH | **暖纸上的石墨铅笔画风** —— [ai-doc](http://doc.tbusos.com/ai-doc/) 论文图解的那种画。定死五样:暖纸、会抖会冲出角的深灰褐石墨线、来回涂的少量彩铅、霞鹜文楷手写批注、按讲故事顺序一笔一笔画(先线后色);版式、角色、动画都自由。`assets/sketch.js` 画带种子的手绘线和彩铅排线并排好时间,`props.js` 有机器人、人物、物件、框图节点和代码卡。**37 张图例(32 张会动)**:角色 · 场景 · 电影画风 · 框图架构 · 流程图 · 代码大白话 · 数学算法 · 数据图 · 标注 · 越用越懂你,其中有傅立叶级数、拉格朗日插值和乘数、LRU 缓存、调用栈、CFS 调度、read() 在内核里的调用路径。大场景、电影画面、壁纸交给出图模型(`codex -m gpt-6-astra`,提示词和挑选记录在 `references/image-prompts.md`),图表类用代码画,[展示页](demos/graphite-design/index.html)把两者并排比较。`scripts/export.mjs` 把任意页面或图逐帧导出成 MP4 / GIF / PNG([33 秒样片](demos/graphite-design/reel.html));`scripts/taste.mjs` 按人记下挑了哪张、说了什么、审查器查出什么,下次按他的口味调参数。**不要**用它画新拟态框图(`relief-design`)或零基础图画书(`primer-design`) |
| [design-taste](skills/design-taste/) | EN/ZH | **所有设计风格共用的口味学习** —— 挑了哪张、说了什么、留下删掉哪张、审查意见、喜欢的参考图都记进一份本机日志;每个参数是能手算核对的加权平均,按场景分开记;「字太小」这类话以半份分量传到其他风格;能从你喜欢的图里量留白和颜色数;画上一方小印点开看为什么这样画。新风格写一个 `taste-profile.js` 就能接入(目前接了 graphite、riso-brief)。 |
| [riso-brief-design](skills/riso-brief-design/) | EN/ZH | **Riso Brief：给总结页用的风格** —— 会议纪要、调研总结、多家供应商对比、阶段汇报，以及周报、日报这类进度汇总，每份是一个单文件 HTML。宣纸色纸底（#F5F1E8）、松烟墨色的字，颜色都是低饱和的；全部用黑体 Noto Sans SC，配 IBM Plex Mono；不用宋体，不用手写体，没有手绘感。页面默认是灰的，每种颜色只表示一件事：花青（#3E5C76）是我方和核实过的；赭石（#A8573A）是对方说的、新听到的、要当心的；淡藤黄（#EAD58F，只做底色）是还等人定的；石绿（#4E7D6A）是两边都认的和已定的。首屏是「问题小、答案大」：一句超大的答案，右边「要你定的事」整块印淡藤黄，下面一排条数。每句话的出处是一个带编号的小圆点，圆点的样子就是可信分级（原文 / 我方所见 / 对方自述 / 转述 / 推断 / 待确认），出处的文字进页边注；页顶一条成色条，把整页出处按这几档数出来。每个图表宽屏和窄屏各画一遍，手机上不用横滑；图里的数由 `assets/riso.js` 和 `assets/figs-*.js` 从数据算出来。深色主题的色值单独定，不是反相。[介绍页](demos/riso-brief-design/index.html) · [图例库](demos/riso-brief-design/diagrams.html) · 示范页：[多家供应商对比](demos/riso-brief-design/supplier-compare.html)、[会议纪要](demos/riso-brief-design/meeting-minutes.html)、[阶段汇报](demos/riso-brief-design/stage-report.html)。**不用手绘感** —— 要铅笔和纸的画风用 graphite-design。 |
| [design-review](skills/design-review/) | EN/ZH | **12 个设计 skill 的独立评审员** —— 四道机械检查（`verify.py` 静态 + `visual-audit.mjs` Playwright 渲染 + `axe-audit.mjs` 可达性（axe-core，color-contrast 阻断；2026-08-27 起全仓两主题实测 0 违规，见 known-bugs §6.6）+ `screenshot.mjs` 截图），外加可选 `pixel-gate.mjs` 像素回归（阈值实测校准）与 `critic.mjs` LLM 口味评审 + 仓库内已知 bug 清单。另带 `multi-critic.mjs`（4 个固定权重的专项评审员）、learning loop（critic 抓到的问题经 `design-learner` agent 固化成新的机械检查规则）、`bin/design-review` 命令行（默认跑检查链，另有 `--plan` / `--audit` / `--distill` 模式）。参考 Anthropic 的 [harness design for long-running apps](https://www.anthropic.com/engineering/harness-design-long-running-apps)：generator 和 evaluator 分离，reviewer 不继承 generator 的立场。完整 [9 组件 harness 路线图](docs/HARNESS-ROADMAP.html)（用十一种声音里的五种各渲一版） |
| [gated-dual-clone](skills/gated-dual-clone/) | EN/ZH | **双仓库 git 工作流搭建器(2 仓默认 · 可选 3 仓加 reproducibility 关卡)。** 适用于上游分支受保护(必须走 MR / PR)、编译重会污染工作树的项目。一条命令创建 `gateway` 仓库(push 源) + `satellite` 仓库(只读编译树)——编译树在物理上够不到远程。搭完自动跑三道安全检查:协议墙、显式 push-URL 禁用、pre-push hook。加 `--clean-verify-dir` 启用第 3 仓(冷盘冷启动)+ stamp-match pre-push 关卡,没经从零全量编认证的 commit 推不出。完整[设计稿](docs/design-mr-gated-dual-repo.md) + [anthropic demo](demos/gated-dual-clone/index.html) |
| [gated-dual-clone-audit](skills/gated-dual-clone-audit/) | EN/ZH | **独立评估器**,和 `gated-dual-clone` 配对。不 import 任何 generator 代码,只读成品拓扑 · 重验安全检查。四层:structural(文件系统 / hook / hardlink, 8 项) → configuration(git-config, 8 项) → behavioural(安全 `--dry-run` + 直接调 hook, 3 项) → taste(LLM critic subagent · 不阻塞 exit code)。传 `--clean-verify-dir` 自动加 4 gate(S9-S11 + C9 + B4)覆盖 3 仓拓扑。可按需跑、作 `pre-push` hook 跑、作 cron drift 检查跑。`--json` 喂给 `learning-loop` 固化野外 drift。和 `design-review` 一样的 generator / evaluator 分离原则 |
| [doc-review-loop](skills/doc-review-loop/) | ZH | **给认真的决策书做的双 agent 评审循环。** `writer` agent 拿代码 / 实测证据出稿，`reviewer` agent 扮演没接触过项目的严苛 PM，每个论断都质疑，问题分 A (阻塞) / B (必改) / C (建议改) 三档。主对话把 reviewer 问题清单喂回 writer 出 v2，最多 3 轮。每轮 diff + reviewer 问题留在 `<doc>.review.log`。触发：发版评审决策、跨团队统一口径、复杂改动论证、改 vs 不改类问题。**不要触发** 简单 README、单页 memo、个人笔记 —— 杀鸡用牛刀 |
| [design-planner](skills/design-planner/) | ZH | **brief→sprint contract 计划器**，服务 12 个设计 skill —— 在写任何 HTML 之前把一句模糊需求展开成 page-type + 受众 + section 计划 + 硬指标（图密度 / 双语 / 品牌），包装 `bin/design-review --plan`。没有 canonical 的 page-type 借最近的结构并标注 LOW-CONFIDENCE |
| [design-evolve](skills/design-evolve/) | EN | **自进化循环（harness 组件 09）** —— 让 harness 自己提出更好的生成器规则 / 模板 / 手法，只保留分数确实更高的那些。每轮：诊断最弱的评审轴 → 提一个改动 → 重新生成 → 用**冻结的**评审器打分 → 严格高于锁定基线、且没有任何留出的 canonical 退步，才保留，否则 `git revert`。评审器保持冻结，生成器就没法靠挪动标尺取胜 |
| [skills-sync](skills/skills-sync/) | ZH | **手动检查并更新 skills 仓。** 检测远端是否领先、列出更新了什么（commit 标题），用户确认后才跑 `git pull --ff-only` 并给新到的 skill 补 symlink。不擅自更新；本地有改动或分支已分叉时中止 pull 并如实报告 |

## 什么是 Claude Code Skills？

[Claude Code Skills](https://docs.anthropic.com/en/docs/claude-code/skills) 是 Markdown 文件（SKILL.md），为 Claude Code 提供领域专业知识、编码规范、代码模板和工作流指引。安装后，它们会根据触发条件自动激活，无需手动调用。

例如，当你开始编辑内核模块代码时，`linux-kernel-dev` skill 会自动加载内核编码规范、驱动模板和 API 参考。

## 安装方法

> **两种安装作用域。** 装到某个项目的 `.claude/skills/` 只在那个仓库生效；装到 `~/.claude/skills/` 在本机所有仓库生效。下面命令都用用户级 `~/.claude/skills/`，要装到项目级把目的地换掉即可。完整双语安装指南见 [docs/INSTALL.html](docs/INSTALL.html)。
>
> **注意——仓库里有两种 skill。** 只有四个是光杆 `SKILL.md`：`skills-sync` / `design-planner` / `design-evolve` / `wechat-video-publisher`。**其余二十一个在 `SKILL.md` 之外还带 `scripts/` / `references/` / `templates/`，必须按整目录安装**——只 copy 单 `SKILL.md` 会让 skill 起来但脚本跑不动。看着小的也在此列（`md-to-pdf` / `doc-to-markdown` / `tech-pdf-reader` 各带一个脚本），最大的 `linux-kernel-dev` 有 233 个文件。另外 `design-review` learning loop 用的 `design-learner` agent 不在 skill 目录里：要单独把 `.claude/agents/design-learner.md` 复制到你的 `~/.claude/agents/`。
>
> **装完之后退出 Claude Code 重进**——skill 清单是启动时扫描一次冻结的。

### 方法一：clone + 复制（推荐）

```bash
git clone https://github.com/TbusOS/sky-skills.git

# 单文件 skill
cp sky-skills/skills/skills-sync/SKILL.md \
  ~/.claude/skills/skills-sync.md

# 多文件 skill —— 整目录复制
cp -r sky-skills/skills/linux-kernel-dev       ~/.claude/skills/
cp -r sky-skills/skills/gated-dual-clone       ~/.claude/skills/
cp -r sky-skills/skills/gated-dual-clone-audit ~/.claude/skills/
cp -r sky-skills/skills/design-review          ~/.claude/skills/
```

### 方法二：符号链接（`git pull` 上游 = 本地自动同步）

```bash
git clone https://github.com/TbusOS/sky-skills.git
cd sky-skills

# 单文件 skill
ln -s "$(pwd)/skills/skills-sync/SKILL.md" \
  ~/.claude/skills/skills-sync.md

# 多文件 skill —— 整目录 symlink
ln -s "$(pwd)/skills/linux-kernel-dev"       ~/.claude/skills/linux-kernel-dev
ln -s "$(pwd)/skills/gated-dual-clone"       ~/.claude/skills/gated-dual-clone
ln -s "$(pwd)/skills/gated-dual-clone-audit" ~/.claude/skills/gated-dual-clone-audit
ln -s "$(pwd)/skills/design-review"          ~/.claude/skills/design-review
```

### 方法三：Claude Code CLI（如果你的版本支持）

部分 Claude Code 版本带 `claude install` 子命令，可自动处理两种形态：

```bash
claude install github:TbusOS/sky-skills/skills/linux-kernel-dev
claude install github:TbusOS/sky-skills/skills/design-review
```

如果你的版本没有这个子命令，用方法一或方法二。

### 三种方法怎么选

| 方法 | 好处 | 不足 |
|---|---|---|
| 一 · 复制 | 不依赖工具 · 可携带 | 上游更新要重新 copy |
| 二 · symlink | `git pull` 上游 = 本地跟新 | 依赖 clone 路径不动 |
| 三 · CLI | 最少打字 · 自动识别形态 | 依赖你的 CLI 版本有 `claude install` |

## 部分 skill 详解

下面详解 5 个 skill，其余的以各自 `SKILL.md` 为准：
[md-to-pdf](skills/md-to-pdf/SKILL.md) ·
[tech-pdf-reader](skills/tech-pdf-reader/SKILL.md) ·
[ember-design](skills/ember-design/SKILL.md) ·
[sage-design](skills/sage-design/SKILL.md) ·
[glass-design](skills/glass-design/SKILL.md) ·
[design-review](skills/design-review/SKILL.md) ·
[gated-dual-clone](skills/gated-dual-clone/SKILL.md) ·
[gated-dual-clone-audit](skills/gated-dual-clone-audit/SKILL.md) ·
[doc-review-loop](skills/doc-review-loop/SKILL.md) ·
[design-planner](skills/design-planner/SKILL.md)

### linux-kernel-dev

全面的 Linux 内核开发助手，覆盖：

- **编码规范** —— Tab 缩进、K&R 花括号风格、命名规范、checkpatch.pl 合规检查
- **代码模板** —— 内核模块、平台驱动、字符设备、Makefile、Kconfig
- **设备树** —— YAML binding schema、DTS 节点示例
- **内存管理** —— kmalloc/kzalloc、devm_* 托管 API、GFP 标志
- **并发同步** —— mutex、spinlock、RCU、completion、wait queue
- **调试工具** —— printk/dev_*、ftrace、kprobe、perf、crash/kdump
- **内核 API 速查** —— 内存、I/O、中断、定时、工作队列
- **上游提交流程** —— commit message 格式、git format-patch、get_maintainer.pl

**自动触发条件：** 编辑内核模块、设备驱动、内核子系统、Kconfig、Makefile、设备树文件，或使用内核 API 的 C 代码时。

### wechat-video-publisher

从交互式 HTML 动画到配音视频教程和微信公众号文章的端到端流水线：

- **配音生成** —— edge-tts 微软晓晓女声，自动生成时间轴数据
- **逐帧录制** —— 基于 Playwright 的精确 30fps 逐帧截图（非屏幕录制，零丢帧）
- **字幕烧录** —— 从文稿自动生成 SRT + ffmpeg libass 渲染
- **微信文章** —— 全 inline-style HTML 模板（微信会删除 `<style>` 标签和 CSS class）
- **自动截图** —— 每个步骤自动截取高清配图

**自动触发条件：** 为 HTML 动画制作配音视频、添加字幕、编写微信公众号兼容文章时。

### doc-to-markdown

将 PDF 和 DOCX 文件转换为格式清晰的 Markdown，自动提取并整理图片：

- **PDF 转换** —— 文本提取+标题检测、嵌入图片提取、扫描版 PDF 自动导出 2x 高清页面图片
- **DOCX 转换** —— 保留标题/列表/代码样式、提取 PNG/JPEG 图片、通过 LibreOffice 或 PIL 处理 EMF/WMF 图表
- **表格提取** —— PDF 表格（PyMuPDF find_tables）、DOCX 表格均转为 Markdown 格式
- **图片管理** —— 按文档分子目录存放，按章节命名（`sec{章节号}_{序号}_{描述}.png`），自动过滤微小装饰图
- **批量处理** —— 支持单文件或整个目录批量转换
- **后处理指引** —— 提供审查、重命名、整理提取图片的工作流

**自动触发条件：** 转换文档为 Markdown、提取 PDF/DOCX 内容、批量转换文件夹，或涉及"convert to markdown"/"转成markdown"/"文档转换"的请求。

### apple-design

以 apple.com 的视觉语言渲染任何 HTML/CSS：

- **设计 token** —— 完整 CSS 自定义属性色板、SF Pro 字号层级、4px 间距网格、12/18px 圆角、柔和阴影、`cubic-bezier(0.25, 1, 0.5, 1)` 缓动
- **版式** —— 白/浅灰/黑交替段落、居中 hero、5 列产品 lineup、3 栏文档、newsroom 卡片网格、事件页
- **组件** —— 27 个 `.apple-*` 开箱即用：毛玻璃 sticky nav、5 栏页脚、仅 Buy 用的填色按钮、表单控件、颜色/容量选项卡、分段控件、标签页、轮播、视频（带 ASL badge）、徽章、pull quote、details 折叠、info/warning/success/danger 四种 admonition、面包屑、全屏搜索
- **模板** —— 9 个可直接打开的 HTML（landing / article / docs / slide-deck / stat-callout / nav-footer / form / product-configurator / specs-page）
- **图表** —— 201 个 SVG 模板：方案对比、拆报价、成本瀑布、三视图、公差链、转轴扭矩、电源树、眼图、热阻、请求耗时瀑布、agent 循环、爆炸图等 —— 全部可在[图表画廊](demos/apple-design/diagrams.html)预览
- **交付** —— 纯 `apple.css`（零构建），配套 Tailwind preset

**自动触发条件：** 用户说"apple 风格"/"apple style"/"苹果官网风格"/"like apple.com"，或要求做落地页 / 幻灯片 / 文档 / 图表 / 选配器贴合苹果官网。
**不触发于：** iOS/macOS 原生应用界面（用 Apple HIG 专属 skill），或泛泛的"做个好看页面"。

### anthropic-design

以 anthropic.com 的视觉语言渲染任何 HTML/CSS：

- **设计 token** —— 暖米白 `#faf9f5` 底、`#141413` 文字、`#d97757` 橙主强调、`#6a9bcc` 蓝、`#788c5d` 绿、`#e8e6dc` 浅灰分隔
- **排版** —— Poppins 标题 + **Lora 衬线正文**（与 Apple 无衬线正文是最大差异），JetBrains Mono 代码
- **版式** —— 编辑式卡片网格、长文 720px 单栏、研究论文含内联低饱和图表、产品总览、三档 pricing 卡、企业页（logo 墙）
- **组件** —— 27 个 `.anth-*` 含：实心橙胶囊按钮、Lora 斜体 + 橙色左边 + 客户 logo 的 pull quote、低饱和柱/折/散/地图 调色板、带 `01 / 21` 计数器的引用轮播、pricing 卡（推荐款橙细边）、grayscale hover 还原的 logo 墙
- **模板** —— 9 个 HTML（landing / article / docs / slide-deck / pricing / data-report / enterprise / product-overview / nav-footer）
- **图表** —— 65 个 SVG 模板（橙/蓝/绿节点分类、菱形决策 gate），含内核级图型（register-bitfield / soc-block / hw-timing-waveform / sched-timeline / state-machine / deployment）—— 全部可在 [24 图画廊](demos/anthropic-design/diagrams.html)预览
- **交付** —— 纯 `anthropic.css` + `fonts.css`（Google Fonts 导入 Poppins/Lora/JetBrains Mono），配套 Tailwind preset

**自动触发条件：** 用户说"anthropic 风格"/"anthropic style"/"claude 官网风格"/"Anthropic 品牌"，或要求做编辑式长文、研究文章、pricing 卡片、带温度的填色按钮风格。
**不触发于：** 泛泛的"好看页面"（用 `frontend-design`）或 Apple 美学（用 `apple-design`）。

## 贡献指南

欢迎贡献新的 skill！步骤：

1. 在 `skills/` 目录下创建以 skill 名称命名的子目录
2. 添加 `SKILL.md` 文件，包含规范的 frontmatter：

```markdown
---
name: your-skill-name
description: "简要描述。TRIGGER when: ... DO NOT TRIGGER when: ..."
---

# Skill 标题

Skill 内容：规范、模板、参考资料...
```

3. 更新 `README.md` 和 `README_zh.md` 中的 skill 列表
4. 提交 Pull Request

### Skill 编写建议

- 在 description frontmatter 中写明 **触发条件**
- 提供可以直接使用的 **代码模板**
- 添加 **API 参考** 和速查表
- 内容要 **可执行** —— 写 Claude 能遵循的指引，而不是纯文档
- 建议 **200–600 行**，便于 skill 加载

## 许可证

MIT
