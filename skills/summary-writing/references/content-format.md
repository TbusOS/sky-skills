# 要接 riso-brief 自动出页时,才看这份

平时写 `内容稿.md` 就够,画风 skill 照着它画。
文字稿的标题就是结论;riso-brief 的 `title` 要放问题、`answer` 放结论,搬过去时把标题放进 `answer`,`title` 另写这一页回答的问题。
下面三种文件是给 riso-brief 的构建脚本读的:数只在内容稿里写一次,页面从这里取,不手抄。

## 1. 材料清单 `sources.md`

一份材料一行。材料多、要交给别人接着做时才写成文件;`check_content.py --sources` 的 C5 读这张表。

```markdown
| 材料 | 在哪 | 读了没 | 读到哪 | 备注 |
|---|---|---|---|---|
| 团队日报(2 月 16–20 日) | 共享文档「项目日报」 | 读完 | | |
| 和电芯厂乙的群聊 | 导出的聊天记录 2 月 16–22 日 | 读完 | | 含 3 张报价截图,已识别文字 |
| 外壳厂丙的报价单 | 共享盘 / 报价 / 丙厂_0219.pdf | 部分 | 第 1 页价格表 | 第 2 页是付款条款,本周不涉及 |
| 去年的评审记录 | 旧盘 | 没读 | | 和本周的事无关 |
```

- **读了没**只写三个词:读完 / 部分 / 没读。写成「看过」「大概看了」,C5 不认。
- **部分**要写读到哪,**没读**要写为什么(写在「读到哪」或「备注」)。
- 清单先列,再读。读的过程中发现新材料就加一行,不要读完再补。

## 2. 内容稿 `content.json`

```json
{
  "scene": "research-weekly",
  "audience": "team",
  "title": "这周拿到了什么,打法因此怎么变?",
  "answer": "电芯有了每台便宜 6 美元的货源,外壳做工是下单前最大的坎",
  "lead": "见了两家电芯厂、一家外壳厂。电芯换乙厂,外壳先带参考机去谈做工。",
  "sources": "sources.md",
  "decide": [
    { "title": "外壳先找谁改", "advice": "先带参考机去丙厂,问改到参考机水平加多少钱", "who": "陆明远", "by": "3 月 2 日" }
  ],
  "sections": [
    {
      "id": "cell",
      "title": "电芯换乙厂,每台省 6 美元",
      "judgement": "乙厂电芯比甲厂每颗便宜 0.5 美元,一台 12 颗,省 6 美元,值得换",
      "data": [
        { "text": "甲厂 2.1 美元一颗,乙厂 1.6 美元一颗", "src": "乙厂报价单第 1 页(书面)", "grade": "doc" }
      ],
      "strategy": "乙厂做主供,甲厂留作备份",
      "next": [ { "what": "乙厂寄 20 颗样品做循环测试", "who": "采购", "by": "2 月 26 日" } ]
    }
  ],
  "open": [
    { "what": "乙厂的报价含不含税", "missing": "报价单没写", "ask": "采购问乙厂", "by": "2 月 25 日" }
  ],
  "next": [ { "what": "下单前把三家的总价再比一次", "who": "陆明远", "by": "3 月 5 日" } ]
}
```

| 字段 | 必填 | 是什么 | 写的时候想什么 |
|---|---|---|---|
| `scene` | | 场景,用 SKILL.md 第 4 节的名字 | 决定节骨架 |
| `audience` | | 读者:`self` 给自己,`team` 给团队;老板、外部也写 `team`。不写按 `self` | 决定页面上能不能有外部人名和原话(SKILL.md 2.1);`check_content.py` 按它决定查不查 C7 |
| `title` | 是 | 这一页回答的问题,写成问句;只问一个 | 读者打开它是想知道什么 |
| `answer` | 是 | 一句答案 | 读者只读这一句,能带走什么。不挂免责 |
| `lead` | | 答案下面一两句 | 答案的依据,或者要读者做什么 |
| `decide[]` | | 要人定的事:`title` `advice` `who` `by` | 只放还没定的;写建议,不写「请你定」 |
| `sections[].title` | 是 | 小标题,写成判断 | 「电芯换乙厂,每台省 6 美元」,不写「电芯调研」,也不写「乙厂说过什么」「这周手上的几条价」(C6) |
| `sections[].judgement` | 是 | 这一节的一句判断 | 五个问题里的「说明什么」 |
| `sections[].data[]` | | 数据:`text` `src` `grade`,可加 `value` `unit` | 数带单位、币种、含不含税;`grade` 是出处档(见下)。`audience` 是 `team` 时,`text` 和 `src` 里外部的人写「公司 + 角色」 |
| `sections[].strategy` | | 策略因此怎么变 | 五个问题里的第四问;没变就写「不变,因为…」 |
| `sections[].next[]` | | `what` `who` `by` | 谁做、哪天前;两样至少写一样 |
| `open[]` | | 待确认:`what` `missing` `ask` `by` | 全页的免责都收到这里 |
| `next[]` | | 全局的下一步 | 同上 |
| `sources` | 是 | 材料清单的路径(相对 content.json) | C5 按它找 |

出处档沿用 riso-brief 的六档:`doc` 书面 · `ours` 我方所见 · `self` 对方自述 · `relay` 转述 · `infer` 推断 · `open` 待确认。
别的画风没有出处档的,就把档写进出处小字里。

## 3. 图的打算 `figures_spec.json`

```json
[
  {
    "id": "cell-price",
    "section": "cell",
    "judgement": "乙厂每颗便宜 0.5 美元,一台省 6 美元",
    "data": [
      { "label": "甲厂", "value": 2.1, "unit": "美元/颗", "src": "甲厂报价(口头)", "grade": "self" },
      { "label": "乙厂", "value": 1.6, "unit": "美元/颗", "src": "乙厂报价单第 1 页", "grade": "doc" }
    ],
    "chart": "两根横条,差值标在条尾",
    "caption": "一台 12 颗;甲厂是口头价",
    "dont": "不要把口头价和书面价画成同一种实心条"
  }
]
```

- `judgement` 必须是内容稿里已经有的判断,图不新增结论。
- `chart` 写成人话(「两根横条」「时间线」),不写某个画风的图型名;画风 skill 再翻成自己的图型。
- `dont` 写这张图最容易画错的地方:口头和书面混成一种、可能画成定论、单位不一样还放一根轴。

## 4. 转成 riso-brief

riso-brief 一页是三个文件:`data.json` 放数,`page.json` 放文字,`figures.json` 放图。对照:

| 内容稿 | riso-brief |
|---|---|
| `title` `answer` `lead` | `page.json` 的 `title` `answer` `lead`;答案里要垫黄的字写 `==…==` |
| `decide[]` | `page.json` 的 `decide[]`(字段同名,`advice` 照搬) |
| `sections[]` | `page.json` 的 `sections[]`:`id`、`title` 照搬;`blocks` 第一段写 `judgement`,后面写数据句和 `strategy` |
| `data[].value` | 放进 `data.json`,正文写 `{=键名}` 取数,不手抄 |
| `data[].src` + `grade` | 句末 `[[src\|grade]]` |
| `next[]`(全局和各节合起来) | `data.json` 的 `todos`(`who` `by` 字段),页面里 `{"type": "todos", "rows": {"$data": "todos"}}` |
| `open[]` | 最后一节「待确认」,一个 `list` 块 |
| `figures_spec.json` | `figures.json`:按 riso-brief `references/chart-choices.md` 把 `chart` 翻成图型,数用 `{"$data": …}` 取 |
| 出处统计条放哪 | `page.json` 的 `firm` 默认 `end`(页尾),不用写;要放首屏写 `hero` |

画完再跑一次 `check_content.py 页面.html --sources sources.md`:转写时漏了判断、把待确认又撒回正文,这一步能看出来。
