# 怎么和 summary-html 接上

summary-html 是另一个 skill:它定总结页的规矩(首屏三件事、出处、推断标注、评审、检查),
原来用石墨画风出页面。这份说明讲怎么让它改用套印出页面。**这里不改 summary-html,只写接法。**

## 两边的对应

| summary-html 现在 | 套印这边 |
|---|---|
| `build_summary.mjs` 读 `page.mjs` + `figures.mjs` | `skills/overprint-design/scripts/build_summary.mjs` 读同名文件 |
| `page.mjs` 导出 `meta` + `main(ctx)`,返回一段 HTML | 新写法:`export default { … }` 一份数据(字段见 `page-format.md`);旧写法也认 |
| `figures.mjs` 导出 `FIGS`,每张图是 `draw(S, P)` 的石墨画法 | `FIGS` 或 `export default` 都认;每张图是「图型 + 数」 |
| `check_summary.py`(H1–H6) | 套印出的页面照样能过,见下 |

## 三种接法,从省事到彻底

**一、新页面直接用套印(推荐)。** 把内容写成 `page.json` / `page.mjs` 的数据,图写成图型规格,然后:

```bash
node skills/overprint-design/scripts/build_summary.mjs <页面目录> -o <名字>_v0.1.html
```

在 summary-html 的 SKILL.md 里把「构建」那一步的命令换成上面这条,画风那一节指向 overprint-design 即可。

**二、旧页面先换壳。** 旧的 `page.mjs`(`meta` + `main(ctx)`)不用改,直接拿上面的命令跑:
顶栏、字体、深浅色换成套印的,正文 HTML 原样放进去,旧类名(`.wrap .hero .tbl .box .quote .tag .ts` 等)
带一份套印配色的样式。`ctx.figure(id)`、`ctx.ts()`、`ctx.infer`、`ctx.open`、`ctx.mine` 都还在。
旧图是石墨画法,不能直接用:页面里原来放图的地方会出一个提示框,命令行也会列出还没重画的图。

**三、旧页面完全迁过来。** 按下表把 `main(ctx)` 里的 HTML 换成块:

| 旧写法 | 换成 |
|---|---|
| `.hero` 里的标题、`.lede`、`.meta` | `title` / `answer` / `lede` / `meta` |
| `.notes` 三张便签(定了什么 / 谁做什么 / 没讲通) | `summary: { settled, todo, open }` |
| 「要你定」的 `.box` | `decide` |
| `.tbl` 表格 | 对应的块:`todos` `risks` `compare` `matrix` `options`,都不是就用 `table` |
| `.quote` | `quote` 块 |
| `<span class="tag">推断</span>` | `{{infer}}`;整理者的建议用 `{{advise}}` |
| `ctx.ts('00:12:48')` | 直接写 `[00:12:48]` |
| 句子里的「(出处:…)」 | `[[…\|档]]`,进页边 |
| `ctx.figure(id, 图注)` | `{ "type": "fig", "id": … }` |
| `draw(S, P)` 的图 | 在 `recipes.md` 里找图型,把数填进去。找不到合适的图型,先用 `table` 顶上,再提需求加图型 |

## 检查

套印出的页面满足 `check_summary.py` 查的六条:

| 规则 | 套印怎么满足 |
|---|---|
| H1 时间戳在原文里 | 时间戳写成 `[hh:mm:ss]`,渲染后文字不变;逐字稿放同目录 |
| H2 中文旁无半角标点 | 构建时自动转全角,含图里的字、`aria-label`、`meta` |
| H3 首屏三件事 | 首屏三栏的标题就是「定了什么 / 谁做什么 / 还没讲通」 |
| H4 待办表和来源 | `todos` 块的表头是「事项 / 谁负责 / 时间 / 状态」;`sources` 块所在节的标题写「来源」 |
| H5 链接旁有来源字样,文件名带版本 | 链接写在 `sources` 块里;输出文件名自己起成 `_v0.1.html` 这种 |
| H6 推断或整理者建议 | 标记的名字就是「推断」「整理者建议」 |

另外跑套印自己的两条:

```bash
node skills/overprint-design/scripts/check_figures.mjs <页面.html>
node skills/design-review/scripts/check_objective.mjs --themes=dark,light <页面.html>
```

## 要注意的

- 单文件页面的字体走在线字体链接;不联网时加 `--fonts=none`,会退到系统黑体和宋体。
- 套印没有手绘图。旧页面里靠手绘小人、场景讲的内容,要改成图型或文字。
- 颜色有固定意思(靛 = 我方和已定的,朱 = 对方和要当心的,紫 = 两边都认的)。旧页面里随手上的颜色要按这个意思重新分。
