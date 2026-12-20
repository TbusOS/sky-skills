#!/usr/bin/env bash
# visual_selftest.sh — visual-audit 2026-09-23 加的三样东西，每样两个方向都测：
#   --lang        切到中文再审；切不过去必须停下（exit 4），不能审完另一种语言报「干净」
#   语言泄漏       lang-both-showing / lang-leak 四种判法，各配一个该报的页和一个不该报的页
#   窄屏扫描      narrow-overflow-x：390/600/768/900 任一宽度撑宽都要报、报出是谁撑的；
#                 放进横向滚动容器就不报；只在 768 撑宽的页（390 和 1024 都放得下）也要报
#   窄屏讲解图    diagram-tiny-text 在 390/768 也查：跟着卡片缩小的图要报、报出图框该多宽；
#                 包进那么宽的图框就不报、图框不够宽照样报；标了 data-allow-shrink 的图片不报
#
# 为什么两个方向都要：只测「坏的报了」，检查可以靠「什么都报」通过；只测「好的没报」，
# 检查可以靠「什么都不报」通过。这个仓记过的教训里，后一种更常见（触发不了的检查是死代码）。

set -uo pipefail
PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:${PATH:-}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
VA="${VA_UNDER_TEST:-$HERE/visual-audit.mjs}"   # 反向验证时指向一份故意改坏的拷贝
cd "$REPO"

pass=0; fail=0
t() { if [ "$1" = "$2" ]; then echo "  ok   $3"; pass=$((pass+1));
      else echo "  FAIL $3 (expected $2, got $1)"; fail=$((fail+1)); fi; }
has() { if grep -qF -- "$2" <<<"$1"; then echo yes; else echo no; fi; }

command -v node >/dev/null 2>&1 || { echo "node is required"; exit 2; }
node -e "import('playwright')" >/dev/null 2>&1 || { echo "SKIP: playwright not installed"; exit 0; }

D="$REPO/.scratch/va-selftest"
R=".scratch/va-selftest"
trap 'rm -rf "$D"' EXIT
mkdir -p "$D"
export VISUAL_AUDIT_PORT=8971

DEFAULT_HIDE='html[data-lang="en"] .lang-zh{display:none!important} html[data-lang="zh"] .lang-en{display:none!important}'
# 最小的页面骨架：不挂任何 skill 的 CSS，免得别的检查（品牌色、字体）来搅局。
# 默认带好双语隐藏规则；$1 = 额外的 <style>，$2 = body。
page() {
  cat <<EOF
<!doctype html><html lang="en" data-lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title>
<style>
body{font:16px/1.5 sans-serif;color:#111;background:#fff;margin:24px}
${HIDE-$DEFAULT_HIDE}
$1
</style></head><body><main>
<h2><span class="lang-en">Overview</span><span class="lang-zh">概览</span></h2>
$2
</main></body></html>
EOF
}
# 这些样例页故意不属于任何风格，所以每次调用都明说 --skill=none。
# 2026-12-20 起 visual-audit 认不出风格就拒绝运行（以前是不出声地跳过品牌色和串风格检查）；
# 这条新行为自己的正反用例在最下面「which style」一节，那里不带这个参数。
run() { node "$VA" --skill=none --no-second-viewport "$@" 2>&1; }

# ────────────────────────────── --lang ──────────────────────────────
echo "--lang"
page "" "<p><span class=\"lang-en\">Hello there.</span><span class=\"lang-zh\">你好。</span></p>" > "$D/ok.html"
out="$(run --lang=de "$R/ok.html")"; rc=$?
t "$rc" "2" "--lang=de is refused"
out="$(run --lang=zh "$R/ok.html")"; rc=$?
t "$rc" "0" "a clean bilingual page passes in zh"
t "$(has "$out" "[lang=zh]")" "yes" "and the result line says which language it audited"

HIDE='html[data-lang="en"] .lang-zh{display:none!important}' page "" \
  "<p><span class=\"lang-en\">Hello there.</span><span class=\"lang-zh\">你好。</span></p>" > "$D/half.html"
out="$(run --lang=zh "$R/half.html")"; rc=$?
t "$rc" "4" "zh hide rule missing: --lang=zh stops with exit 4"
t "$(has "$out" "DID NOT TAKE")" "yes" "and says the switch did not take"
t "$(has "$out" "error(s)")" "no" "and prints no audit result at all"

HIDE='.lang-zh{display:none!important}' page "" \
  "<p><span class=\"lang-en\">Hello there.</span><span class=\"lang-zh\">你好。</span></p>" > "$D/never.html"
out="$(run --lang=zh "$R/never.html")"; rc=$?
t "$rc" "4" "zh side can never show: exit 4"

cat > "$D/mono.html" <<'EOF'
<!doctype html><html lang="en"><head><meta charset="utf-8"><title>m</title>
<style>body{font:16px sans-serif;color:#111;background:#fff}</style></head>
<body><main><p>Only English here.</p></main></body></html>
EOF
out="$(run --lang=zh "$R/mono.html")"; rc=$?
t "$rc" "0" "monolingual page with --lang=zh: audited as authored, not a failure"
t "$(has "$out" "no .lang-en/.lang-zh markup")" "yes" "and says there was nothing to switch"

# ─────────────────────────── language leaks ───────────────────────────
echo "language leaks"
HIDE=' ' page "" "<p><span class=\"lang-en\">Hello there.</span><span class=\"lang-zh\">你好。</span></p>" > "$D/both.html"
out="$(run "$R/both.html")"; rc=$?
t "$(has "$out" "lang-both-showing")" "yes" "no hide rules at all: lang-both-showing in the default run"
t "$rc" "1" "and it is an error"

page "" "<p>设备树 · device tree</p>" > "$D/cjk.html"
out="$(run "$R/cjk.html")"
t "$(has "$out" "lang-leak (cjk-in-english-view)")" "yes" "Chinese outside .lang-zh in the English view"
page "" "<p><span lang=\"zh-CN\">设备树</span> · device tree</p>" > "$D/cjk-declared.html"
out="$(run "$R/cjk-declared.html")"; rc=$?
t "$(has "$out" "lang-leak")" "no" "same text declared lang=\"zh-CN\": not a leak"
t "$rc" "0" "and the page is clean"
page "" "<div class=\"lang-toggle\"><button>EN</button><button>中文</button></div>" > "$D/toggle.html"
out="$(run "$R/toggle.html")"
t "$(has "$out" "lang-leak")" "no" "the language toggle's own 中文 label is not a leak"

page "" "<div class=\"bars\"><span>Feb</span><span>Mar</span></div>" > "$D/month.html"
out="$(run --lang=zh "$R/month.html")"
t "$(has "$out" "lang-leak (month-or-weekday)")" "yes" "month names in the Chinese view"
page "" "<p>2026-02 · v2.1 · 44%</p>" > "$D/month-no.html"
out="$(run --lang=zh "$R/month-no.html")"
t "$(has "$out" "lang-leak")" "no" "dates and numbers are not"

page "" "<nav><span class=\"lang-en\">Dashboard</span><span class=\"lang-zh\">控制台</span></nav><h1>Dashboard</h1>" > "$D/elsewhere.html"
out="$(run --lang=zh "$R/elsewhere.html")"
t "$(has "$out" "lang-leak (translated-elsewhere)")" "yes" "a word the page translates elsewhere, left untranslated"
page "" "<p><span class=\"lang-en\">i2c_transfer()</span><span class=\"lang-zh\">i2c_transfer() 函数</span></p><b>i2c_transfer()</b><p><span class=\"lang-en\">Skypad</span><span class=\"lang-zh\">Skypad</span></p><a>Skypad</a>" > "$D/elsewhere-no.html"
out="$(run --lang=zh "$R/elsewhere-no.html")"
t "$(has "$out" "lang-leak")" "no" "identifiers, and names the zh side also keeps in English, are not"

page "" "<p>the engine raises an interrupt</p>" > "$D/sentence.html"
out="$(run --lang=zh "$R/sentence.html")"
t "$(has "$out" "lang-leak (english-sentence)")" "yes" "an English sentence in the Chinese view"
page "" "<p><code>the engine raises an interrupt</code></p><p lang=\"en\">Unable to handle kernel NULL pointer dereference at virtual address</p><p>Trail of Bits</p><svg width=\"300\" height=\"40\"><text x=\"4\" y=\"20\">the engine has not been told anything yet</text></svg>" > "$D/sentence-no.html"
out="$(run --lang=zh "$R/sentence-no.html")"
t "$(has "$out" "lang-leak")" "no" "inside <code>, declared lang=en, a two-word name, or SVG: not reported"
# 上面那一页的每个反例都得「本来会被报」才有意义：同一句话挪出 <code>/SVG 必须被报。
# 第一版的 SVG 反例只含一个虚词，本来就不会被判成句子 —— 把「不查 SVG」那行删掉，
# 自检照样全过。反向验证抓出来的。
page "" "<p>the engine has not been told anything yet</p>" > "$D/sentence-control.html"
out="$(run --lang=zh "$R/sentence-control.html")"
t "$(has "$out" "lang-leak (english-sentence)")" "yes" "(control) the SVG sentence, moved into a <p>, is reported"

# ─────────────────────────── sr-only text ───────────────────────────
# 读屏专用的文字（1×1px + overflow:hidden + clip）不画出来，但它的矩形按整段文字算。
# 双语图表名这么放之后，被重叠检查报成了和坐标轴 94% 重叠（atelier dashboard）。
echo "sr-only text"
SR=".sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}"
page "$SR .box{position:relative;height:40px}" "<div class=\"box\"><span class=\"sr\"><span>Average review score by month, seven values</span></span><span>100%</span></div>" > "$D/sr.html"
out="$(run "$R/sr.html")"
t "$(has "$out" "text-overlap")" "no" "a visually-hidden label is not an overlap"
page ".box{position:relative;height:40px} .abs{position:absolute;left:0;top:0;white-space:nowrap}" "<div class=\"box\"><span class=\"abs\"><span>Average review score by month, seven values</span></span><span>100%</span></div>" > "$D/sr-control.html"
out="$(run "$R/sr-control.html")"
t "$(has "$out" "text-overlap")" "yes" "(control) the same label drawn on top of it is"
# 外层透明度 0、里面的字透明度 1：看不见。只读文字自己透明度的第一版把它算成重叠
# （hardware-3d 被说明面板遮住后淡出的场景标注）。
page ".box{position:relative;height:40px} .abs{position:absolute;left:0;top:0;white-space:nowrap;opacity:0}" "<div class=\"box\"><span class=\"abs\"><span>Average review score by month, seven values</span></span><span>100%</span></div>" > "$D/faded.html"
out="$(run "$R/faded.html")"
t "$(has "$out" "text-overlap")" "no" "text inside a wrapper faded to opacity 0 is not an overlap"
# 吸底的购买条遮住滚到它下面的正文：这是它的用途，不是排版错误。
# 但两个浮层互相压（浮动按钮压在固定面板的按钮上）照样要报。
page "main p{margin:0 0 8px} .bar{position:sticky;bottom:0;background:#fff;padding:8px}" "$(for i in $(seq 1 60); do printf '<p>line %s of body copy that scrolls</p>' $i; done)<div class=\"bar\"><b>Buy it now for less than you think</b></div>" > "$D/stickybar.html"
out="$(run "$R/stickybar.html")"
t "$(has "$out" "text-overlap")" "no" "a bottom-pinned bar over body copy is not an overlap"
page ".pan{position:fixed;left:10px;bottom:10px;width:300px;background:#eee;padding:10px} .fab{position:fixed;left:20px;bottom:18px}" "<div class=\"pan\"><button>Next station please</button></div><button class=\"fab\">Language switch</button>" > "$D/twofloat.html"
out="$(run "$R/twofloat.html")"
t "$(has "$out" "text-overlap")" "yes" "two overlays stacked on each other still are"

# ─────────────────────────── narrow widths ───────────────────────────
echo "narrow widths"
page ".wide{width:900px;height:40px;background:#eee}" "<div class=\"row\"><div class=\"wide\">wide</div></div>" > "$D/wide.html"
out="$(node "$VA" --skill=none "$R/wide.html" 2>&1)"; rc=$?
t "$(has "$out" "narrow-overflow-x")" "yes" "a 900px block overflows at 390"
t "$rc" "1" "and it is an error"
t "$(has "$out" "div.row > div.wide")" "yes" "and it names what pushed the page wide"
t "$(has "$out" "page-overflow-x:")" "no" "at 1440 the same page does not overflow (the check is width-specific)"
out="$(node "$VA" --skill=none --no-narrow "$R/wide.html" 2>&1)"; rc=$?
t "$rc" "0" "--no-narrow skips it"
out="$(node "$VA" --skill=none '--waive=visual-audit:narrow-overflow-x|desktop-only tool' "$R/wide.html" 2>&1)"; rc=$?
t "$rc" "0" "a DESIGN.md waiver demotes it"
t "$(has "$out" "[waived] visual-audit:narrow-overflow-x")" "yes" "and the waiver is printed, not hidden"
# 盒子没越界、里面的字越界了：清单要指到那个装字的元素，而不是无关的邻居。
# 第一版清单只看盒子边缘，在真实页面上（64px 的「237,950★」挤在半屏格子里）
# 指错了元素。minmax(0,1fr) 是还原那页的条件：格子不许被字撑开（普通 1fr 会被撑开，
# 页面根本不溢出，这个探针就打空了 —— 第一版就是这样；数字放第二列也是同一个原因：
# 放第一列时从左边排 290px 还没到屏幕边）。
page ".cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)} .num{display:block;font-size:64px;white-space:nowrap}" "<div class=\"cols\"><div>a</div><div><span class=\"num\">237,950★</span></div></div>" > "$D/spill.html"
out="$(node "$VA" --skill=none --no-second-viewport "$R/spill.html" 2>&1)"
t "$(has "$out" "div > span.num")" "yes" "text spilling out of a box that fits: the list names the box holding it"
page ".wide{width:900px;height:40px;background:#eee} .pan{overflow-x:auto}" "<div class=\"pan\"><div class=\"wide\">wide</div></div>" > "$D/pan.html"
out="$(node "$VA" --skill=none "$R/pan.html" 2>&1)"; rc=$?
t "$(has "$out" "narrow-overflow-x")" "no" "the same block inside a pan container does not"
# 390 放得下（≤600 一列、图缩到 300），1024 也放得下（两列各 488），只有 768/900 两列
# 放不下两张 450 的图（两列都要放图：只放一列时 1fr 会把空间让给它，探针打空）。只测 390 的第一版就放过了这种页 —— 全仓扫出来 11 页。
page ".two{display:grid;grid-template-columns:1fr 1fr;gap:0} .fig{width:450px;height:30px;background:#eee} @media (max-width:600px){.two{grid-template-columns:1fr} .fig{width:300px}}" "<div class=\"two\"><div class=\"fig\">f</div><div class=\"fig\">g</div></div>" > "$D/tablet.html"
out="$(node "$VA" --skill=none "$R/tablet.html" 2>&1)"; rc=$?
t "$(has "$out" "in a 768px viewport")" "yes" "a page that only overflows between phone and desktop widths is reported at 768"
t "$(has "$out" "in a 390px viewport")" "no" "and not at 390, where it fits"
t "$rc" "1" "and it fails the page"

# ─────────────────────────── pan containers ───────────────────────────
# 横向滚动容器只能往右拖。居中的一行比容器宽，会往两边溢出，左边那段永远拖不到
# （relief 流水线图在 390px 下前 308px 看不见，就是这样）。
echo "pan containers"
PAN=".pan{overflow-x:auto;width:300px} .row{display:flex;gap:10px} .row span{flex:none;width:120px;background:#eee}"
page "$PAN .row{justify-content:center}" "<div class=\"pan\"><div class=\"row\"><span>first step</span><span>second</span><span>third</span><span>fourth</span></div></div>" > "$D/pancut.html"
out="$(run "$R/pancut.html")"; rc=$?
t "$(has "$out" "pan-unreachable")" "yes" "a centred row wider than its scroller: the left part is reported as unreachable"
t "$rc" "1" "and it is an error"
page "$PAN .row{justify-content:safe center}" "<div class=\"pan\"><div class=\"row\"><span>first step</span><span>second</span><span>third</span><span>fourth</span></div></div>" > "$D/pansafe.html"
out="$(run "$R/pansafe.html")"
t "$(has "$out" "pan-unreachable")" "no" "the same row with safe center is not"
page ".pan{overflow-x:auto;width:300px}" "<div class=\"pan\"><svg width=\"500\" height=\"60\" viewBox=\"0 0 500 60\"><circle cx=\"20\" cy=\"30\" r=\"200\" fill=\"#eee\"/><text x=\"10\" y=\"30\">label</text></svg></div>" > "$D/panclip.html"
out="$(run "$R/panclip.html")"
t "$(has "$out" "pan-unreachable")" "no" "(control) a shape bleeding past its own svg is clipped by it, not unreachable"

# 只在手机宽度才出现的重叠：以 warn 报出，并写明是在哪个宽度。
# 格子里放行内 span：行内盒子按字宽算。直接把字写在网格项里，网格项的盒子就是那一格，
# 溢出的只是字，重叠检查量的是盒子 —— 第一版探针就这样打空了。
page ".two{display:grid;grid-template-columns:1fr 1fr;gap:4px} .two div{white-space:nowrap;font-size:22px} @media (max-width:500px){.two{grid-template-columns:120px 120px}}" "<div class=\"two\"><div><span>Departure date</span></div><div><span>Return date</span></div></div>" > "$D/phonelap.html"
out="$(node "$VA" --skill=none "$R/phonelap.html" 2>&1)"
t "$(has "$out" "only at 390px viewport")" "yes" "an overlap that only exists at 390 is reported, tagged with the width"

# ─────────────────────────── narrow diagrams ───────────────────────────
# 桌面上 900 宽、手机上跟着卡片缩到 280 的图：标签 14 → 4.4px。
# 第一版检查用「渲染宽 < 300 就当图标跳过」，手机上的图正好落在 250–294，全都漏了。
# 卡片必须 < 300：探针第一版用了 342 宽的卡片，把那句跳过改回去自检照样全过 —— 打空了。
echo "narrow diagrams"
CARD=".card{width:900px} @media (max-width:1023px){.card{width:auto;max-width:280px}} .pan{overflow-x:auto;contain:inline-size} .pan>svg{display:block;min-width:var(--pan-w);height:auto}"
dia() { printf '<svg %s viewBox="0 0 900 300" role="img" aria-label="%s" style="width:100%%;height:auto">' "$1" "$2"
        for x in 40 240 440 640; do printf '<text x="%s" y="150" font-size="14">node %s</text>' "$x" "$x"; done; printf '</svg>'; }
page "$CARD" "<div class=\"card\">$(dia '' 'shrinks')</div>" > "$D/diashrink.html"
out="$(run "$R/diashrink.html")"; rc=$?
t "$(has "$out" "diagram smallest text renders at")" "yes" "a diagram that shrinks with its card on a phone is reported"
t "$(has "$out" "only at 390px viewport")" "yes" "at the phone width, not at 1440 where it is 900px wide"
t "$(has "$out" "--pan-w:")" "yes" "and the finding says how wide the pan box has to be"
t "$rc" "0" "as a warning"
panw="$(grep -o -- '--pan-w:[0-9]*px' <<<"$out" | head -1)"
page "$CARD" "<div class=\"card\"><div class=\"pan\" style=\"$panw\">$(dia '' 'pans')</div></div>" > "$D/diapan.html"
out="$(run "$R/diapan.html")"
t "$(has "$out" "diagram smallest text renders at")" "no" "wrapped in a pan box at the width it printed ($panw): not reported"
page "$CARD" "<div class=\"card\"><div class=\"pan\" style=\"--pan-w:400px\">$(dia '' 'stale')</div></div>" > "$D/diastale.html"
out="$(run "$R/diastale.html")"
t "$(has "$out" "diagram smallest text renders at")" "yes" "a pan box narrower than it needs to be still is"
page "$CARD" "<div class=\"card\">$(dia 'data-allow-shrink' 'picture')</div><div class=\"card\" data-allow-shrink>$(dia '' 'picture in a card')</div>" > "$D/diapic.html"
out="$(run "$R/diapic.html")"
t "$(has "$out" "diagram smallest text renders at")" "no" "a picture marked data-allow-shrink (on itself or an ancestor) is not"
page "$CARD" "<div class=\"card\">$(dia '' 'first')</div><div class=\"card\">$(dia '' 'second')</div>" > "$D/diatwo.html"
out="$(run "$R/diatwo.html")"
t "$(grep -c "diagram smallest text renders at" <<<"$out")" "2" "two shrinking diagrams on one page are two findings, not one"
# 缩放写在 <g transform> 里：渲染宽 / viewBox 宽算出来是 1 倍、14px，实际是 7px。
page "" "<svg viewBox=\"0 0 900 300\" width=\"900\" role=\"img\" aria-label=\"scaled group\"><g transform=\"scale(0.5)\">$(for x in 40 440 840 1240; do printf '<text x="%s" y="150" font-size="14">node</text>' "$x"; done)</g></svg>" > "$D/diagroup.html"
out="$(run "$R/diagroup.html")"
t "$(has "$out" "renders at 7px")" "yes" "the size comes from the real scale (a <g transform> halving it), not rendered/viewBox width"

# ─────────────────────────── which style ───────────────────────────
# 认不出风格：以前 skillId 是 null，品牌色和串风格两项不出声地跳过，结果行照样是干净的。
# 现在必须三选一：认得出 / --skill=<名> 指定 / --skill=none 声明不属于任何风格。
# 这一节直接调 node "$VA"，不走上面带 --skill=none 的 run()。
echo "which style"
raw() { node "$VA" --no-second-viewport --no-narrow "$@" 2>&1; }
page "" "<p>plain page of no style</p>" > "$D/nostyle.html"
out="$(raw "$R/nostyle.html")"; rc=$?
t "$rc" "2" "a page of no recognisable style is refused"
t "$(has "$out" "cannot tell which style")" "yes" "and the refusal says why"
t "$(has "$out" "--skill=none")" "yes" "and names the way out"
t "$(has "$out" "error(s)")" "no" "and prints no summary line, so nothing reads as audited"
out="$(raw --skill=none "$R/nostyle.html")"; rc=$?
t "$rc" "0" "--skill=none lets the same page through"
t "$(has "$out" "cannot tell which style")" "no" "without the refusal"
t "$(has "$out" "brand-presence and cross-skill checks NOT run")" "yes" "and the run says which checks it skipped"
out="$(raw --skill=anthropic "$R/nostyle.html")"; rc=$?
t "$(has "$out" "cannot tell which style")" "no" "--skill=<name> lets it through too"
t "$(has "$out" "brand not visible in top region: \"anthropic orange\"")" "yes" "and the named style's brand check really runs"
out="$(raw --skill=nonsense "$R/nostyle.html")"; rc=$?
t "$rc" "2" "an unknown --skill is refused"
t "$(has "$out" "is not one of")" "yes" "and lists the names it knows"
# 名字里带连字符的风格（riso-brief）：路径和 <link> 两条认法都要认得出。
# 路径那条以前的写法是 skills/([a-z]+)-design/，认不出带连字符的名字。
mkdir -p "$D/skills/riso-brief-design"
page "" "<p>recognised by its path</p>" > "$D/skills/riso-brief-design/bypath.html"
out="$(raw "$R/skills/riso-brief-design/bypath.html")"
t "$(has "$out" "cannot tell which style")" "no" "a hyphenated style is recognised from skills/<name>-design/ in the path"
t "$(has "$out" "brand not visible in top region: \"riso-brief")" "yes" "and it is checked as that style"
page "" "<p>recognised by its link</p>" | sed 's|<title>t</title>|<title>t</title><link rel="stylesheet" href="./absent/riso-brief.css">|' > "$D/bylink.html"
out="$(raw "$R/bylink.html")"
t "$(has "$out" "cannot tell which style")" "no" "and from a <link href=…/riso-brief.css>"
t "$(has "$out" "brand not visible in top region: \"riso-brief")" "yes" "and it is checked as that style"
# 路径里有 skills/<名>-design/、名字也带连字符，但没有登记过这个风格：正则抓得到 foo-bar，
# SKILL_SIGNATURES 里没有它，必须照样拒绝 —— 不能因为路径「长得像」就当认出来了。
mkdir -p "$D/skills/foo-bar-design"
page "" "<p>an unregistered hyphenated style</p>" > "$D/skills/foo-bar-design/unknown.html"
out="$(raw "$R/skills/foo-bar-design/unknown.html")"; rc=$?
t "$rc" "2" "skills/foo-bar-design/ (hyphenated, but no style registered under it) is refused"
t "$(has "$out" "cannot tell which style")" "yes" "with the same refusal as a page of no style"
# --skill=none 只给谁都认不出的页用。认得出的页再说 none，就是把它那一套品牌色和串风格检查关掉，
# 正是这一节要堵的「跳过」，所以也拒绝。路径和 <link> 两条认法各测一次。
out="$(raw --skill=none "$R/skills/riso-brief-design/bypath.html")"; rc=$?
t "$rc" "2" "--skill=none on a page recognised from its path is refused"
t "$(has "$out" "recognised as riso-brief")" "yes" "and the refusal names the style it was recognised as"
t "$(has "$out" "error(s)")" "no" "and prints no summary line"
out="$(raw --skill=none "$R/bylink.html")"; rc=$?
t "$rc" "2" "--skill=none on a page recognised from its <link> is refused too"
# --skill=none 放行的那一页，其余检查照常跑完：结果行在（上面只验了不拒绝、说了跳过哪两项）。
out="$(raw --skill=none "$R/nostyle.html")"
t "$(grep -cE '^visual-audit: (OK|[0-9]+ error\(s\))' <<<"$out")" "1" "--skill=none still runs every other check and prints the summary line"

echo ""
echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]
