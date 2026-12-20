# 示范页

这两张是「套印的总结页长什么样」的标准。审查工具拿它们当参照;改风格时先改它们。

| 文件 | 是什么 | 内容在哪 |
|---|---|---|
| `supplier-compare.html` | 三家代工厂对比。用到的组件最全:答案句、要你定的事、要求清单和逐条对照、报价拆分、这笔账有多硬、最弱的一步、公司画像、验证门、翻转条件、风险、谁主张什么、待办、没做的、该停的、来源 | `templates/pages/supplier-compare/` |
| `meeting-minutes.html` | 一场会的纪要。时间戳都能在同目录的 `source.txt` 里找到 | `templates/pages/meeting-minutes/` |

两张都是生成的,不要手改。改内容去 `templates/pages/`,然后跑 `node skills/overprint-design/scripts/build.mjs`。
里面的公司、人名、价格、逐字稿全是编的。
