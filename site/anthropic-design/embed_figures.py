#!/usr/bin/env python3
"""讲解页里内嵌的图例跟着图例库走:模板改了,跑一下这个脚本,页面里的副本就一起换。

demos/anthropic-design/*.html 里每张库图用一对注释包住,脚本按名字从
skills/anthropic-design/templates/diagrams/ 读新图放进去:

    <div class="anth-scroll" style="--pan-w:820px"><!--fig:pinout--><svg …>…</svg><!--/fig--></div>

外层的 --pan-w(手机上左右拖的宽度)也由脚本算:图宽 × 9.1 ÷ 图里最小的字号,取整到 10,
拖着看的时候最小的字正好在 9px 以上。

用法:
  python3 site/anthropic-design/embed_figures.py           # 同步
  python3 site/anthropic-design/embed_figures.py --check   # 只比对,对不上退出 1

只换图,不改文字。图换了内容(编号、颜色、数字),前后的正文和图注要自己读一遍再改。
页面里没包注释的图不归它管。加一张新的:先写一对空注释 <!--fig:名字--><!--/fig-->,再跑一次。
"""
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
DIAGRAMS = os.path.join(ROOT, 'skills', 'anthropic-design', 'templates', 'diagrams')
PAGES = os.path.join(ROOT, 'demos', 'anthropic-design', '*.html')
MIN_PX = 9.1

FIG = re.compile(r'<!--fig:([\w-]+)-->(.*?)<!--/fig-->', re.S)
WRAP = re.compile(r'(--pan-w:)\d+(px[^>]*>\s*)(<!--fig:([\w-]+)-->)')


def load(name):
    path = os.path.join(DIAGRAMS, name + '.svg')
    if not os.path.isfile(path):
        sys.exit(f'图例库里没有 {name}.svg')
    with open(path, encoding='utf-8') as f:
        return f.read().strip()


def pan_width(svg):
    width = float(re.search(r'viewBox="[\d.-]+ [\d.-]+ ([\d.]+)', svg).group(1))
    sizes = [float(s) for s in re.findall(r'font-size(?:="|:\s*)([\d.]+)', svg)]
    return round(width * MIN_PX / min(sizes) / 10) * 10


def sync(page):
    page = FIG.sub(lambda m: f'<!--fig:{m[1]}-->{load(m[1])}<!--/fig-->', page)
    return WRAP.sub(lambda m: f'{m[1]}{pan_width(load(m[4]))}{m[2]}{m[3]}', page)


def problems(page):
    """同步之后还得成立的两件事:注释成对,整页的 id 不重复(渐变、箭头按 id 找,重了会用错)。"""
    out = []
    if page.count('<!--fig:') != len(FIG.findall(page)) or page.count('<!--/fig-->') != len(FIG.findall(page)):
        out.append('fig 注释不成对')
    ids = re.findall(r'\sid="([^"]+)"', page)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        out.append('id 重复:' + '、'.join(dup))
    return out


def main():
    args = sys.argv[1:]
    if args not in ([], ['--check']):
        sys.exit(__doc__)
    check, bad, total = bool(args), False, 0
    for path in sorted(glob.glob(PAGES)):
        with open(path, encoding='utf-8') as f:
            old = f.read()
        if '<!--fig:' not in old:
            continue
        new, rel = sync(old), os.path.relpath(path, ROOT)
        names = [m[0] for m in FIG.findall(new)]
        total += len(names)
        for p in problems(new):
            print(f'✗ {rel}  {p}')
            bad = True
        if new == old:
            print(f'  {rel}  {len(names)} 张,一致')
        elif check:
            stale = [n for (n, a), (_, b) in zip(FIG.findall(old), FIG.findall(new)) if a != b]
            print(f'✗ {rel}  和图例库对不上:{"、".join(stale) or "只有 --pan-w"}')
            bad = True
        else:
            with open(path, 'w', encoding='utf-8') as f:
                f.write(new)
            print(f'→ {rel}  {len(names)} 张,已更新')
    print(f'共 {total} 张')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
