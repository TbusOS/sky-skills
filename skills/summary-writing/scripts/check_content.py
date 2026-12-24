#!/usr/bin/env python3
"""check_content.py —— 总结写出来有没有结论。只查机器查得准的那部分。

    python3 check_content.py 内容稿.md                    # 文字稿,默认就用这个
    python3 check_content.py content.json                 # 要接 riso-brief 时才写的 json
    python3 check_content.py page.html --sources sources.md
    python3 check_content.py 内容稿.md --audience team \\
        --allow-names team.txt --block-names external.txt    # 给团队、老板、外部看的
    python3 check_content.py --self-test

没过要改的(退出码 1):
  C0 有答案句        标题就是结论,或标题下面第一段(md)、answer(json)、riso-brief 的 .rb-answer(html);认不出就写跳过
  C1 免责句密度      正文里挂着「未查到 / 待确认 / 还不知道 / 只限 / 不能直接」这类话的段落太多
  C2 首屏不放出处统计 首屏里出现「有多硬」「共 N 处出处」这类元数据
  C3 每节先给判断    一节开头只写了做了什么,或者标题问了没回答。标题只是标签的只提醒;来源、名词、口径这类节不查
  C4 下一步有人有日子 下一步、待办里的每条,要写谁做或哪天前。表头行不算;整篇没有下一步只提醒
  C6 来源式小标题    小标题按「谁说了什么 / 手上有几条 / 还碰过几家 / 这周见了谁」排,不是一句判断。
                     「原话 / 牵线的人 / 人脉 / 联系人」这一类只在 --audience team 时报(个人版可以留)
  C7 外部人名        只在 --audience team 时查:--block-names 名单里的名字出现就报;
                     「王总 / 李经理 / 赵老师 / 孙工」这类称呼,不在 --allow-names 名单里的也报
  C8 空话            答案句、小标题、判断句是「稳步推进 / 取得进展 / 打下基础」,下一步是「继续跟进」却没说跟进什么
提醒自己看一眼的(不影响退出码):
  C5 材料清单        没给清单只提醒;给了清单就查每一行写没写读没读、读到哪、没读为什么(这几样不全算没过)
  C9 前后反着说      一处写「甲比乙便宜」,另一处写「乙比甲便宜」;或者答案说选甲因为便宜,正文里的数是乙低
  C10 说满了         「很多人 / 大多数 / 大半 / 普遍」同一句里没有数

读者:--audience self|team。不写就取内容稿里的(json 的 audience 字段;md 里「读者:团队」这样一行),
没有就是 self。老板、外部都按 team 查。
名单文件:一行一个名字,# 开头的行是注释,空行不算。团队成员被叫成「李工」的,把「李工」也写进 allow 名单。

退出码:0 没有要改的(可能有提醒);1 有没过的;2 用法错、文件打不开。

都是按词表和句式认的:换个说法就查不出来,也查不出数算得对不对、漏没漏大事。
全过不等于写得好。把关靠 references/after-draft.md 的九条和读者测试。
"""
import html as htmllib
import json
import os
import re
import sys
import tempfile
from html.parser import HTMLParser

# ---------------------------------------------------------------- 词表

HEDGE = re.compile(
    r'未查到|没查到|待确认|待核实|还没核实|没有核实|还不知道|尚不清楚|无法确认|未验证|没验证|未实测|没实测'
    r'|只限|仅限|仅此一例|只有一例|不代表|不能直接|不能用来|不能据此|样本有限|样本太少|仅供参考')
META = re.compile(r'有多硬|How firm|处出处|distinct sources|出处统计|来源统计|出处分级|\d+\s*处出处')
PROCESS_HEAD = re.compile(
    r'^(本周|这周|今天|今日|上周|我们|我|团队)?\s*(主要)?(完成了?|做了|整理了?|调研了?|查了|发了|参加了?|开了|写了|跟进了?|梳理了?|汇总了?|推进了?|收集了?|对接了?)')
JUDGE = re.compile(
    r'说明|意味着|所以|因此|结论|判断|应该|值得|不值得|不够|够用|卡在|取决于|才能|差距|建议|改成|改为|改做|先做|先试|不做|不再|'
    r'选[^项择]|定了|放弃|优先|比.{0,12}(高|低|贵|便宜|多|少|快|慢|好|差|大|小)|最(大|小|贵|便宜|好|差|快|慢|多|少)|'
    r'省|贵了|便宜了|涨|降|超过|不到|只够|翻倍|一半')
DATE = re.compile(r'\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\s*[-/.月]\s*\d{1,2}|周[一二三四五六日天]|下周|本周|月底|月初|月中|\d{1,2}\s*月|明天|后天|今天')
WHO = re.compile(r'负责|牵头|跟进人|owner|Owner|由\s*\S{1,8}\s*(做|负责|跟进|出|交)|@\S+')
NEXT_HEAD = re.compile(r'下一步|谁做什么|分工|下两周|下周|接下来|待办|Next|next|To-?do|to-?do')
OPEN_HEAD = re.compile(r'待确认|没把握|还没定|没核实|待核实|还要验证|没有回答|没顾上|没有碰|没做的|没做完|Open questions|风险')
REPORTED = re.compile(r'^\S{1,12}\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?\s*(提出|问|说|发|让|要)')  # 「某人 12-15 提出……」开头,转述起因,不是判断

# 结构性的节:标题本来就是标签,不要求带判断
STRUCT_HEAD = re.compile(
    r'来源|出处|参考(资料|文献)|附录|口径|怎么算的|做法说明|数据说明|名词|先说几个词|术语|结论摘要|结论$|摘要$'
    r'|要(你|我|老板)?定的|要定的|等.{0,4}定|需要配合|规格表|成本表|对比表|我的建议|总思路|目录|一行范围|这份给谁看|^标题$|^首屏|^页脚|^链接')
META_LINE = re.compile(r'^(\d{4}\s*[-/.年]\s*\d|草稿|版本|v\d|作者|写给|读者|单位|范围|状态|标签|说明|口径)', re.I)  # md 标题下面的说明行,不是答案句
TABLE_WHO = re.compile(r'谁|负责|owner|who', re.I)
TABLE_BY = re.compile(r'哪天|日期|日子|时间|期限|截止|by|when|due', re.I)
# C8 空话:去掉数以后什么也没说的话
FILLER = re.compile(
    r'(稳步|有序|顺利|扎实|全面|积极|正常)(地)?(推进|开展|进行|落实)|(继续|持续|不断)(保持|推进|跟进|完善|优化|做好|努力|开展|加强|发力|开发|调研|推动|提升|落实)'
    r'|进一步(完善|加强|推进|优化|提升|落实|跟进)|取得(了)?\S{0,6}(进展|成效|成果|突破)|打下(了)?\S{0,6}基础|奠定(了)?\S{0,6}基础'
    r'|(比较|较为|更加?|进一步)(顺利|全面|扎实|充分|深入|完善)|保持(节奏|势头|现状推进)|整体(向好|可控|顺利|进展)|各项工作|稳中有进|再接再厉|质量(也)?更高$')
# C10 说满了:没有数的多数词
SWEEP = re.compile(r'很多人|不少人|许多人|大多数|大部分|绝大多数|大半|普遍|几乎(所有|都|每)|所有人|人人都|大家都|没有人(会|愿意|想)')
SWEEP_OK = re.compile(r'\d|[两三四五六七八九十百千]\s*(人|家|场|条|份|个|位|次|成)|一半')
# C9 比较句:甲比乙便宜
COMPARE = re.compile(
    r'([A-Za-z0-9\u4e00-\u9fff]{1,10}?)比([A-Za-z0-9\u4e00-\u9fff]{1,10}?)(?:每[\u4e00-\u9fff]{1,2}|还|更|要|都|明显|略|再|平均)*'
    r'(?:\s*\d+(?:\.\d+)?\s*(?:美元|元|万元|%|倍|分|天|周)?)?(便宜|贵|高|低|快|慢|多|少|好|差)')
OPPOSITE = {'便宜': ('价', -1), '贵': ('价', 1), '高': ('高低', 1), '低': ('高低', -1), '快': ('快慢', 1), '慢': ('快慢', -1),
            '多': ('多少', 1), '少': ('多少', -1), '好': ('好坏', 1), '差': ('好坏', -1)}
PRICED = re.compile(r'([A-Za-z\u4e00-\u9fff]{1,6}?)\s*(\d+(?:\.\d+)?)\s*(美元|万元|元)')
CHOSE = re.compile(r'选(?:择|了|用)?\s*([A-Za-z\u4e00-\u9fff]{1,6}?)(?=[,，。;；、:：]|$|因为|来|做).{0,20}?(便宜|省)')

# C6 来源式小标题:按「谁说的 / 手上有什么 / 见了谁」排,而不是按事排。四类,第五类只在 team 时报
SRC_KINDS = [
    ('谁说了什么', re.compile(
        r'(各|都|分别)?(说过|说了|讲过|讲了|提过|提了|聊过|聊了|谈过|谈了|反馈过?|表态)(些)?(什么|啥|哪些)'
        r'|(?<!之前)(?<!以前)(?<!原来)(?<!当时)(?<!上次)(?<!过去)(?<!本来)怎么(说|讲)的?$'
        # 「的说法」前面要是一方(各家、对方、供应商、客户),「要改的说法」「四类以外的意见」不算
        r'|(?<!我)(家|方|厂|商|们|户|人|甲|乙|丙|丁)的(说法|看法|观点|意见|反馈|表态)$|各自的?(说法|看法|观点|意见)')),
    ('手上有几条', re.compile(
        r'(手上|手里|手头|收到|拿到|攒下?|收集到?)(的)?(这|那)?(周|次)?(的)?[几两三四五六七八九十百\d]+\s*(条|份|个|张|家|轮)')),
    ('还碰过几家', re.compile(
        r'(还|另外|另|其他|其余|此外)\S{0,4}?(碰过|碰了|见过|见了|接触过|接触了|聊过|聊了|问过|问了|联系过|联系了|拜访过|拜访了|约过|约了)'
        r'|(碰过|接触过|见过|聊过|问过|拜访过|联系过)\S{0,2}[几两三四五六七八九十百\d]+\s*(家|个|位|人)')),
    ('这周见了谁', re.compile(
        r'^(这周|本周|上周|今天|昨天|周[一二三四五六日天]|\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?)?\s*(先|又|还|也)?'
        r'(见了|拜访了|回访了|去了|约了|聊了|跑了|走访了|参观了)')),
]
# 「原话 / 牵线的人」这一类要是标题的结尾(「张三的原话」「牵线的人」「联系人名单」),
# 「原话后面跟录音时间」「原话和转述」这种讲写法的标题不算
SRC_PERSONAL = ('原话和人脉', re.compile(
    r'(原话|语录|发言|牵线|引荐|介绍人|中间人|人脉|联系人)(摘录|记录|汇总|列表|名单|清单|合集|的人|们)?$'))
JUDGE_EXTRA = re.compile(r'对不上|不一致|只有|没有|都没|不做|不接|不能|不够|不含|贵|便宜|高于|低于|高出|差\s*\d|差了')
HEAD_NUM = re.compile(r'^\s*(\d+(\.\d+)*\s*[.、)）]?|[一二三四五六七八九十]+、|§\s*\d+)\s*')

# C7 外部人名:名单 + 「姓 + 称呼」。姓只收常见的单姓和复姓,去掉了和常用字重的
# (和、时、全、应、明、成、单、商、车、路、方、尚、房、池、万 …),否则「供应商总经理」「对方总说」「电池总容量」「840 万总开发者」都会被当成称呼
SURNAME_2 = '欧阳|司马|上官|诸葛|东方|皇甫|尉迟|公孙|慕容|令狐|司徒|夏侯|长孙|宇文|端木|南宫|呼延'
SURNAME_1 = ('王李张刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜'
             '崔钟谭陆汪范金石廖贾夏韦付白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵钱严覃武戴莫孔汤温康施文牛樊'
             '葛邢乔伍庞颜倪庄聂章鲁岳翟殷詹欧耿兰焦俞左柳甘祝包宁符舒阮柯纪梅童凌毕季裴霍涂苗谷盛曲翁冉骆蓝游辛靳'
             '柴蒙鲍华喻祁蒲滕屈饶牟艾尤穆卓吉缪褚娄窦戚岑费卜冷晏卫柏瞿桂佟臧闵苟邬卞姬栾隋刁巫寇桑郎甄仲虞敖巩'
             '佘迟邝关')
TITLE_RE = re.compile(r'(%s|[%s])(总经理|总监|经理|老师|主任|主管|厂长|老板|博士|教授|总|工)' % (SURNAME_2, SURNAME_1))
TITLE_NEXT_BAD = {  # 称呼后面跟着这些字,多半是别的词(「最高总价」「周总结」「施工期」)
    '总': set('价计共数量额和体成线结部账表包费重功裁署则长是要得会算值装台产资投销收营预时周分评人面容思目纲览括论图'),
    '工': set('厂程作艺期资具位序业人时种件装单地商会伤龄号费'),
}
TITLE_WORD_BAD = {'施工', '代工', '包工', '金工', '童工', '石工', '费工', '华工', '高工'}  # 「高工」多指高级工程师
# 姓前面那个字和姓连成一个常用词(「工程总监」「允许经理」「两周总结」),这个姓就不是姓
PREV_WORD_BAD = set('工程 过程 流程 课程 日程 进程 行程 规程 章程 允许 也许 或许 不许 准许 '
                    '每周 本周 这周 上周 下周 一周 两周 几周 提高 最高 很高 太高 较高 偏高 更高 拉高 '
                    '资金 现金 租金 基金 合金 美金 定金 押金 订金 奖金 黄金 五金 钣金 百万 千万 上万 几万 数万 '
                    '中华 豪华 精华 大陆 登陆 历史 阶段 分段 手段 地段 时段 '
                    '新任 担任 出任 现任 前任 继任 兼任 首任 历任 曾任 升任 接任 '
                    '对于 关于 由于 至于 等于 属于 用于 基于 处于 位于 便于 利于 助于 在于 终于 过于 易于 '
                    '谢谢 感谢 多谢 致谢 答谢 道谢 鸣谢'.split())

# ---------------------------------------------------------------- HTML 读成树

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
SKIP_TAGS = {'script', 'style', 'svg', 'nav', 'footer', 'template', 'noscript', 'button'}
SKIP_CLASS = {'rb-sn', 'rb-ref', 'rb-src', 'rb-legend', 'lang-en', 'rb-rail', 'rb-top', 'rb-strip', 'rb-foot'}


class Node:
    __slots__ = ('tag', 'attrs', 'kids', 'parent')

    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.kids, self.parent = tag, dict(attrs), [], parent

    @property
    def cls(self):
        return set((self.attrs.get('class') or '').split())

    def skipped(self):
        return (self.tag in SKIP_TAGS or self.cls & SKIP_CLASS or self.attrs.get('role') == 'note'
                or self.attrs.get('aria-hidden') == 'true')

    def text(self):
        out = []
        for k in self.kids:
            if isinstance(k, str):
                out.append(k)
            elif not k.skipped():
                out.append(k.text())
        return re.sub(r'\s+', ' ', ''.join(out)).strip()

    def walk(self):
        for k in self.kids:
            if isinstance(k, Node):
                if k.skipped():
                    continue
                yield k
                yield from k.walk()

    def find(self, pred):
        return [n for n in self.walk() if pred(n)]


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('#root', [], None)
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.kids.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.kids.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is not self.root:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.kids.append(data)


def parse_html(s):
    t = Tree()
    t.feed(s)
    t.close()
    return t.root


def has_cls(c):
    return lambda n: c in n.cls


BLOCK_TAGS = {'p', 'div', 'li', 'td', 'th', 'tr', 'br', 'section', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'dd', 'dt',
              'figcaption', 'caption', 'header', 'footer', 'nav', 'aside', 'article', 'ul', 'ol', 'table', 'text', 'tspan'}


class AllText(HTMLParser):
    """C7 用:读者在页面上能看到的全部文字,包括出处小字、页脚、图里的字、悬停提示(title / alt)。
    C0–C6 用的 Node.text() 会跳过出处小字和页脚,查人名不能跳 —— 名字写在出处里,团队一样看得见。"""
    HIDE = {'script', 'style', 'template'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth, self.out = 0, []

    def handle_starttag(self, tag, attrs):
        if tag in self.HIDE:
            self.depth += 1
        if tag in BLOCK_TAGS:
            self.out.append('\n')
        for k, v in attrs:
            if k in ('title', 'alt', 'aria-label') and v:
                self.out.append('\n%s\n' % v)

    def handle_endtag(self, tag):
        if tag in self.HIDE and self.depth:
            self.depth -= 1
        if tag in BLOCK_TAGS:
            self.out.append('\n')

    def handle_data(self, data):
        if not self.depth:
            self.out.append(data)


def all_text(s):
    p = AllText()
    p.feed(s)
    p.close()
    return ''.join(p.out)


def _json_strings(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from _json_strings(v)
    elif isinstance(x, list):
        for v in x:
            yield from _json_strings(v)


# ---------------------------------------------------------------- 把两种输入变成同一个样子

def from_json(d):
    """内容稿 → {answer, hero[], sections[{title, judge, paras[], next[{text,who,by}]}], next[], sources}"""
    secs = []
    for s in d.get('sections', []):
        paras = [s.get('judgement', '')] + [x if isinstance(x, str) else x.get('text', '') for x in s.get('data', [])]
        paras += [s.get('strategy', '')] + [x if isinstance(x, str) else x.get('text', '') for x in s.get('body', [])]
        secs.append({'title': s.get('title', ''), 'judge': s.get('judgement', ''),
                     'first': s.get('judgement', ''), 'paras': [p for p in paras if p],
                     'next': [{'text': n.get('what', ''), 'who': n.get('who', ''), 'by': n.get('by', '')}
                              for n in s.get('next', [])],
                     'open': False})
    nxt = [{'text': n.get('what', ''), 'who': n.get('who', ''), 'by': n.get('by', '')} for n in d.get('next', [])]
    heads = []
    for s in d.get('sections', []):
        heads.append(s.get('title', ''))
        heads += [b.get('text', '') for b in s.get('body', []) if isinstance(b, dict) and b.get('type') in ('h3', 'h4')]
    aud = d.get('audience')
    return {'kind': 'json', 'answer': d.get('answer', ''), 'answer_known': True,
            'hero': [d.get('answer', ''), d.get('lead', '')] + [x.get('advice', '') for x in d.get('decide', [])],
            'sections': secs, 'next': nxt, 'sources': d.get('sources'),
            'headings': [h for h in heads if h],
            'alltext': '\n'.join(_json_strings(d)),
            # 不认识的值按 team 算:读者写错了,宁可多查人名
            'audience': None if aud is None else ('self' if aud == 'self' else 'team')}


def from_html(s):
    root = parse_html(s)
    ans = root.find(has_cls('rb-answer'))
    hero = root.find(has_cls('rb-hero'))
    if hero:
        hero_text = [hero[0].text()]
        hero_meta = bool(hero[0].find(has_cls('rb-assay')))
    else:
        # 认不出首屏:取第一个 h2 之前的文字
        body = root.find(lambda n: n.tag == 'body') or [root]
        pre, seen_h2 = [], False
        for n in body[0].walk():
            if n.tag == 'h2':
                seen_h2 = True
                break
            if n.tag in ('p', 'h1', 'li', 'dd'):
                pre.append(n.text())
        hero_text, hero_meta = pre, False
    secs = []
    sec_nodes = root.find(has_cls('rb-sec')) or root.find(lambda n: n.tag == 'section' and 'rb-hero' not in n.cls)
    for sn in sec_nodes:
        h = sn.find(lambda n: n.tag in ('h2', 'h3'))
        title = h[0].text() if h else ''
        paras = [p.text() for p in sn.find(lambda n: n.tag in ('p', 'li', 'td'))
                 if not (p.parent and p.parent.tag == 'header' or 'rb-sec-k' in p.cls)]
        paras = [p for p in paras if len(p) >= 4]
        first = next((p for p in paras if len(p) >= 8), '')
        nxt = []
        for ul in sn.find(has_cls('rb-todos')):
            for li in ul.find(lambda n: n.tag == 'li'):
                t = li.text()
                if len(t) >= 4:
                    nxt.append({'text': t, 'who': '', 'by': ''})
        if not nxt and NEXT_HEAD.search(title) and not OPEN_HEAD.search(title):
            for tb in sn.find(lambda n: n.tag == 'table'):
                trs = [[c.text() for c in tr.find(lambda n: n.tag in ('td', 'th'))] for tr in tb.find(lambda n: n.tag == 'tr')]
                trs = [r for r in trs if r]
                if len(trs) > 1:
                    nxt += _table_items(trs[0], trs[1:])
            for li in sn.find(lambda n: n.tag == 'li'):
                t = li.text()
                if len(t) >= 4:
                    nxt.append({'text': t, 'who': '', 'by': ''})
        secs.append({'title': title, 'judge': '', 'first': first, 'paras': paras, 'next': nxt,
                     'open': bool(OPEN_HEAD.search(title))})
    heads = [n.text() for n in root.find(lambda n: n.tag in ('h2', 'h3', 'h4'))]
    return {'kind': 'html', 'answer': ans[0].text() if ans else '', 'answer_known': bool(ans),
            'hero': hero_text, 'hero_meta': hero_meta, 'sections': secs, 'next': [], 'sources': None,
            'headings': [h for h in heads if h], 'alltext': all_text(s), 'audience': None}


MD_ROW = re.compile(r'^\s*\|(.+)\|\s*$')
MD_AUD = re.compile(r'^\s*[>*-]*\s*\**(?:读者|写给|audience)\**\s*[:：]\s*\**\s*(\S+)', re.I)


def _md_plain(t):
    t = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', t)
    t = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', t)
    return re.sub(r'[*_`]{1,3}', '', t).strip()


def _cells(line):
    return [_md_plain(c) for c in re.split(r'(?<!\\)\|', MD_ROW.match(line).group(1))]


def _table_items(head, rows):
    """下一步写成表格:按表头找「谁」「哪天」两列;找不到就把整行当一句话"""
    wi = next((i for i, h in enumerate(head) if TABLE_WHO.search(h)), None)
    bi = next((i for i, h in enumerate(head) if TABLE_BY.search(h)), None)
    out = []
    for r in rows:
        if not any(r):
            continue
        get = lambda i: r[i] if i is not None and i < len(r) else ''
        rest = [c for i, c in enumerate(r) if i not in (wi, bi)]
        out.append({'text': ' '.join(r), 'what': max(rest, key=len) if rest else '', 'who': get(wi), 'by': get(bi)})
    return out


def from_md(s):
    s = re.sub(r'\A---\n.*?\n---\n', '', s, flags=re.S)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    aud, title, lead, secs, cur, heads = None, '', [], [], None, []
    lines, i, code = s.split('\n'), 0, False
    buf = []

    def flush():
        if buf:
            t = _md_plain(' '.join(x.strip() for x in buf))
            strong = buf[0].lstrip().startswith(('>', '**'))
            if t:
                (cur['paras'].append(t) if cur else lead.append((strong, t.lstrip('> ').strip())))
            buf.clear()
    while i < len(lines):
        ln = lines[i]
        if ln.strip().startswith('```'):
            flush(); code = not code; i += 1; continue
        if code:
            i += 1; continue
        m = MD_AUD.match(ln)
        if m and aud is None:
            aud = 'self' if m.group(1).startswith(('自己', '个人', 'self')) else 'team'
        h = re.match(r'^(#{1,4})\s+(.*)$', ln)
        if h:
            flush(); t = _md_plain(h.group(2)); lv = len(h.group(1))
            if lv == 1 and not title:
                title = t
            elif lv <= 2:
                cur = {'title': t, 'judge': '', 'paras': [], 'next': [], 'tables': [], 'items': [], 'subs': [], 'open': bool(OPEN_HEAD.search(t))}
                secs.append(cur); heads.append(t)
            else:
                heads.append(t)
                if cur:
                    cur['subs'].append(t)
            i += 1; continue
        if MD_ROW.match(ln):
            flush(); rows = []
            while i < len(lines) and MD_ROW.match(lines[i]):
                rows.append(_cells(lines[i])); i += 1
            rows = [r for r in rows if not all(re.fullmatch(r':?-+:?', c or '-') for c in r)]
            if rows and cur:
                cur['tables'].append((rows[0], rows[1:]))
                cur['paras'] += [' '.join(r) for r in rows[1:]]
            continue
        li = re.match(r'^\s*(?:[-*+]|\d+[.、)])\s+(.*)$', ln)
        if li:
            flush(); t = _md_plain(li.group(1))
            if t:
                if cur:
                    cur['paras'].append(t); cur['items'].append(t)
                else:
                    lead.append((False, t))
            i += 1; continue
        if ln.strip():
            buf.append(ln)
        else:
            flush()
        i += 1
    flush()
    for c in secs:
        c['first'] = next((p for p in c['paras'] if len(p) >= 8), '')
        if NEXT_HEAD.search(c['title']) and not c['open']:
            for head, rows in c['tables']:
                c['next'] += _table_items(head, rows)
            if not c['next']:
                c['next'] = [{'text': t, 'who': '', 'by': ''} for t in c['items']]
    texts = [t for _, t in lead if not MD_AUD.match(t)]
    cand = [(st, t) for st, t in lead if not MD_AUD.match(t) and not META_LINE.match(t)]
    ans = next((t for st, t in cand if st and len(t) >= 6), '')
    if not ans and len(title) >= 8 and not _question(title) and not _label(title) and JUDGE.search(title):
        ans = title  # 标题本身就是结论
    ans = ans or (cand[0][1] if cand else '')
    return {'kind': 'md', 'answer': ans, 'answer_known': True, 'hero': texts, 'sections': secs, 'next': [], 'sources': None,
            'headings': [h for h in heads if h], 'alltext': s, 'audience': aud, 'title': title}


# ---------------------------------------------------------------- 逐项检查

def c0(doc):
    if doc['kind'] == 'html' and not doc['answer_known']:
        return 'skip', '认不出答案句(不是 riso-brief 页面),没查。查文字稿最准:把内容稿 .md 给我'
    a = (doc['answer'] or '').strip()
    if not a:
        return ('warn' if doc['kind'] == 'md' else 'fail'), '没有答案句:标题下面要有一句话回答这一页的问题'
    if HEDGE.search(a):
        return 'fail', '答案句里就挂着免责:「%s」' % a[:40]
    return 'pass', '答案句:「%s」' % a[:40]


def c1(doc, ratio=0.25, floor=3):
    paras = [p for s in doc['sections'] if not s['open'] for p in s['paras'] if len(p) >= 15]
    hit = [p for p in paras if HEDGE.search(p)]
    if not paras:
        return 'fail', '正文一段都没读到'
    r = len(hit) / len(paras)
    msg = '%d 段正文里 %d 段挂着免责(%.0f%%,上限 %.0f%%)' % (len(paras), len(hit), r * 100, ratio * 100)
    if len(hit) >= floor and r > ratio:
        ex = ';'.join('「%s」' % HEDGE.search(p).group(0) for p in hit[:4])
        return 'fail', msg + '。待确认的事集中放进一节,正文只写判断。例:' + ex
    return 'pass', msg


def c2(doc):
    bad = [t for t in doc['hero'] if t and META.search(t)]
    if doc.get('hero_meta') or bad:
        what = META.search(bad[0]).group(0) if bad else '出处统计块'
        return 'fail', '首屏放了出处统计(%s)。出处要能查,但放到页尾' % what
    return 'pass', '首屏没有出处统计'


def _label(t):
    """短标签当标题:「电芯调研」「其他」「背景」—— 只说了是哪块,没说怎么样"""
    core = re.sub(r'[\s,，。、:：;；!！?？()（）「」]', '', t)
    return len(core) <= 6 and not re.search(r'\d', core) and not JUDGE.search(core)


def _question(t):
    return t.rstrip().endswith(('?', '？'))


def _process(t):
    return bool(PROCESS_HEAD.match(t) or REPORTED.match(t))


def c3(doc):
    """一节不过的三种:标题是短标签、标题是问句而第一段没回答、第一段只写了做了什么。
    标题本身是一句陈述(「四家都超上限,差别在超多少」)就算有判断,不管第一段。"""
    secs = [s for s in doc['sections'] if not s['open'] and not NEXT_HEAD.search(s['title'])
            and not (doc['kind'] != 'json' and STRUCT_HEAD.search(s['title']))]
    if not doc['sections']:
        return 'fail', '一节都没认出来(md 用「## 小标题」分节)'
    if not secs:
        return 'pass', '只有来源、名词、待办这类节,没有要查的'
    bad, soft = [], []
    for s in secs:
        title, first = s['title'].strip(), (s['judge'] or s['first']).strip()
        if doc['kind'] == 'json':
            if not first:
                bad.append('「%s」没写 judgement' % title[:20])
            elif _question(first) or (_process(first) and not JUDGE.search(first)):
                bad.append('「%s」的 judgement 只写了做了什么或是问句' % title[:20])
            continue
        subs = s.get('subs') or []
        if len(subs) >= 2 and sum(not _label(x) and not _process(x) for x in subs) * 2 >= len(subs):
            continue  # 「成果」下面每件事各有一个判断式小标题,这一节就算有判断
        if not title and not first:
            bad.append('有一节是空的')
        elif _label(title) and not (first and JUDGE.search(first) and not _process(first)):
            (bad if not first or _process(first) else soft).append('「%s」标题只是个标签,第一段也没给判断' % title[:20])
        elif _question(title) and (not first or _process(first) or not JUDGE.search(first)):
            bad.append('「%s」标题是问句,第一段没回答' % title[:24])
        elif not _question(title) and not _label(title):
            continue
    if bad:
        return 'fail', '%d 节里 %d 节开头没有判断:%s' % (len(secs), len(bad), ';'.join(bad[:5]))
    if soft:
        return 'warn', '%d 节里 %d 节的标题是标签,第一段没看出判断(规格、清单类的节可以不管):%s' % (len(secs), len(soft), ';'.join('「%s」' % x.split('」')[0][1:] for x in soft[:5]))
    return 'pass', '%d 节开头都有判断' % len(secs)


def c4(doc):
    items = list(doc['next']) + [x for s in doc['sections'] for x in s['next']]
    if not items:
        return 'warn', '没找到下一步或待办(标题含「下一步 / 下两周 / 接下来 / 待办」的一节)。规格、资料类的可以没有'
    bad = []
    for x in items:
        ok = (x['who'] or x['by']) or (doc['kind'] != 'json' and (DATE.search(x['text']) or WHO.search(x['text'])))
        if not ok:
            bad.append('「%s」' % x['text'][:24])
    if bad:
        return 'fail', '%d 条下一步里 %d 条没写谁做也没写哪天:%s' % (len(items), len(bad), ';'.join(bad[:5]))
    return 'pass', '%d 条下一步都写了谁做或哪天' % len(items)


STATUS = {'读完', '部分', '没读'}


def c5(path):
    if not path:
        return 'warn', '没给材料清单(--sources)。读过哪些、哪些没读完,自己心里要有数'
    if not os.path.isfile(path):
        return 'fail', '材料清单不存在:%s' % path
    rows, head = [], None
    for line in open(path, encoding='utf-8'):
        line = line.strip()
        if not line.startswith('|'):
            continue
        cells = [c.strip() for c in line.strip('|').split('|')]
        if all(re.fullmatch(r':?-{2,}:?', c) for c in cells if c):
            continue
        if head is None:
            head = cells
            continue
        rows.append(cells)
    if head is None or not rows:
        return 'fail', '材料清单里没有表格行'
    try:
        si = next(i for i, c in enumerate(head) if '读了没' in c)
    except StopIteration:
        return 'fail', '材料清单表头里没有「读了没」这一列'
    wi = next((i for i, c in enumerate(head) if '读到哪' in c), None)
    ri = next((i for i, c in enumerate(head) if c in ('备注', '为什么', '说明')), None)
    bad = []
    for r in rows:
        name = r[0][:16] if r else '?'
        st = r[si] if si < len(r) else ''
        if st not in STATUS:
            bad.append('「%s」读了没写的是「%s」(要写 读完 / 部分 / 没读)' % (name, st))
        elif st == '部分' and not (wi is not None and wi < len(r) and r[wi]):
            bad.append('「%s」读了一部分,没写读到哪' % name)
        elif st == '没读' and not any(r[i] for i in (wi, ri) if i is not None and i < len(r)):
            bad.append('「%s」没读,没写为什么' % name)
    if bad:
        return 'fail', '%d 份材料里 %d 份没写清:%s' % (len(rows), len(bad), ';'.join(bad[:4]))
    n_read = sum(1 for r in rows if r[si] == '读完')
    return 'pass', '%d 份材料,读完 %d 份,其余写了读到哪或为什么没读' % (len(rows), n_read)


def src_kind(head, team):
    """小标题是来源式标签就返回是哪一类,否则 None。标题里同时有一句判断就放过。"""
    t = HEAD_NUM.sub('', head).strip()
    if not t or JUDGE.search(t) or JUDGE_EXTRA.search(t):
        return None
    for name, rx in SRC_KINDS + ([SRC_PERSONAL] if team else []):
        if rx.search(t):
            return name
    return None


def c6(doc, audience):
    team = audience == 'team'
    heads = doc.get('headings') or []
    if not heads:
        return 'pass', '没有小标题'
    bad = [(h, k) for h in heads for k in [src_kind(h, team)] if k]
    note = '' if team else ';「原话 / 牵线的人」这类读者是自己时不查'
    if bad:
        ex = ';'.join('「%s」(%s)' % (h[:28], k) for h, k in bad[:6])
        return 'fail', ('%d 个小标题里 %d 个按来源排,不是判断:%s。小标题写这一节的判断,'
                        '谁说的、在哪拿到的写进出处%s') % (len(heads), len(bad), ex, note)
    return 'pass', '%d 个小标题没有按来源排的%s' % (len(heads), note)


def _ctx(text, m, w=10):
    a, b = max(0, m.start() - w), min(len(text), m.end() + w)
    return re.sub(r'\s+', ' ', text[a:b]).strip()


def find_titles(text):
    """「姓 + 称呼」:王总、李经理、赵老师、孙工。去掉三种看着像、其实是别的词的"""
    for m in TITLE_RE.finditer(text):
        word, title = m.group(0), m.group(2)
        nxt = text[m.end():m.end() + 1]
        prev = (text[m.start() - 1] + m.group(1)[0]) if m.start() else ''
        if word in TITLE_WORD_BAD or nxt in TITLE_NEXT_BAD.get(title, ()) or prev in PREV_WORD_BAD:
            continue
        yield m


def c7(doc, audience, allow=(), block=()):
    if audience != 'team':
        extra = ',给了名单也没查' if (allow or block) else ''
        return 'skip', '读者是自己(audience self)%s;给团队、老板、外部看的加 --audience team' % extra
    orig = text = doc.get('alltext') or ''
    for n in sorted(allow, key=len, reverse=True):   # 先盖掉团队成员,「张三丰」在 allow 里时不会被「张三」误报
        text = text.replace(n, '□' * len(n))        # 盖的时候长度不变,例句按同样的位置从原文取
    named, ex = {}, []
    for n in sorted(block, key=len, reverse=True):
        for m in re.finditer(re.escape(n), text):
            named[n] = named.get(n, 0) + 1
            if len(ex) < 3:
                ex.append(_ctx(orig, m))
        text = text.replace(n, '■' * len(n))
    titled = {}
    for m in find_titles(text):
        word = m.group(0)
        titled[word] = titled.get(word, 0) + 1
        if len(ex) < 5:
            ex.append(_ctx(orig, m))
    lists = 'allow %d 个、block %d 个' % (len(allow), len(block)) + ('' if block else ',没给 --block-names,只查了称呼')
    if not named and not titled:
        return 'pass', '没有外部人名,也没有名单外的称呼(%s)' % lists
    n1, n2 = sum(named.values()), sum(titled.values())
    parts = []
    if named:
        parts.append('名单里的外部人名 %d 处:%s' % (n1, '、'.join('%s ×%d' % kv for kv in
                                                         sorted(named.items(), key=lambda kv: -kv[1])[:6])))
    if titled:
        parts.append('名单外的称呼 %d 处:%s' % (n2, '、'.join('%s ×%d' % kv for kv in
                                                     sorted(titled.items(), key=lambda kv: -kv[1])[:6])))
    return 'fail', ('%s(%s)。外部的人写成「公司 + 角色」,人名和原话留在个人版;团队成员加进 --allow-names。例:%s'
                    % (';'.join(parts), lists, ';'.join('「%s」' % e for e in ex[:3])))


# ---------------------------------------------------------------- 跑

def _sentences(doc, heads=True):
    """全文按句拆开:答案句、首屏、小标题、正文"""
    ts = [doc['answer']] + list(doc['hero'])
    for x in doc['sections']:
        ts += ([x['title']] if heads else []) + [x['judge']] + list(x['paras'])
    seen, out = set(), []
    for t in ts:
        for q in re.split(r'[。;；!！\n]', t or ''):
            q = q.strip()
            if len(q) >= 4 and q not in seen:
                seen.add(q); out.append(q)
    return out


GENERIC = re.compile(r'本周|这周|上周|下周|今天|整体|总体|各项|工作|团队|我们|进度|进展|项目|方面|这块|情况|后续|目前|已经|比|更|的|了|也|得|在|和|与')


def vague(t):
    """有空话词,去掉空话词和虚词以后剩不下 8 个字,又没有数"""
    if not t or not FILLER.search(t) or re.search(r'\d', t):
        return False
    rest = GENERIC.sub('', FILLER.sub('', t))
    return len(re.findall(r'[\u4e00-\u9fffA-Za-z]', rest)) < 8


def c8(doc):
    bad, hard = [], False
    if vague(doc['answer']):
        bad.append('答案句「%s」' % doc['answer'][:26]); hard = True
    for x in doc['sections']:
        if x['open'] or STRUCT_HEAD.search(x['title']):
            continue
        for t in (x['title'], x['judge'] or x['first']):
            if vague(t):
                bad.append('「%s」' % t[:26])
    for n in list(doc['next']) + [n for x in doc['sections'] for n in x['next']]:
        t = n.get('what') or n['text']
        if vague(t):
            bad.append('下一步「%s」' % t[:20]); hard = True
    if not bad:
        return 'pass', '答案句、小标题、下一步没有空话'
    msg = '%d 处说了等于没说:%s。写清推了哪件事、到哪一步、差什么' % (len(bad), ';'.join(bad[:5]))
    return ('fail' if hard or len(bad) >= 2 else 'warn'), msg


LEAD_WORDS = re.compile(r'^(但是?|而且?|因为|说明|所以|其中|不过|只有|这次|现在|目前|同样|同一|这|那|是|让|按|从|对)+')


def _same(a, b):
    a, b = LEAD_WORDS.sub('', a), LEAD_WORDS.sub('', b)
    if not a or not b:
        return False
    short, long_ = sorted((a, b), key=len)
    return short == long_ or (len(short) >= 2 and (long_.startswith(short) or long_.endswith(short)))


def c9(doc):
    """同一对东西,两处比出来的方向相反。带条件的句子(如果、按…算)不算,只提醒,不拦"""
    rel = []
    for q in _sentences(doc):
        if re.search(r'如果|要是|假如|的话|按.{0,12}算|之前|以前|原来|去年|上周', q):
            continue
        for m in COMPARE.finditer(q):
            ax, sg = OPPOSITE[m.group(3)]
            rel.append((m.group(1), m.group(2), ax, sg, q))
        ps = [(LEAD_WORDS.sub('', a), float(v), u) for a, v, u in PRICED.findall(q)]
        for i in range(len(ps) - 1):
            (a, x, u), (b, y, w) = ps[i], ps[i + 1]
            if u == w and a and b and x != y and not _same(a, b) and len(ps) == 2:
                rel.append((a, b, '价', 1 if x > y else -1, q))
    bad = []
    for i, (a, b, ax, sg, q) in enumerate(rel):
        for c, d, ax2, sg2, q2 in rel[i + 1:]:
            if ax != ax2 or q == q2:
                continue
            if (_same(a, d) and _same(b, c) and sg == sg2) or (_same(a, c) and _same(b, d) and sg != sg2):
                bad.append('「%s」和「%s」' % (q[:30], q2[:30]))
    for q in [doc['answer']] + list(doc['hero']):
        m = CHOSE.search(q or '')
        if m:
            for a, b, ax, sg, q2 in rel:
                dear = a if sg > 0 else b
                if ax == '价' and _same(dear, m.group(1)):
                    bad.append('答案说选「%s」因为便宜,正文「%s」' % (m.group(1), q2[:30]))
    bad = list(dict.fromkeys(bad))
    if bad:
        return 'warn', '%d 处像是反着说的,回去看一眼:%s' % (len(bad), ';'.join(bad[:3]))
    return 'pass', '没找到前后反着说的比较'


def c10(doc):
    bad = [q for q in _sentences(doc) if SWEEP.search(q) and not SWEEP_OK.search(q)]
    if bad:
        ex = ';'.join('「%s」' % q[max(0, SWEEP.search(q).start() - 8):SWEEP.search(q).end() + 14] for q in bad[:4])
        return 'warn', '%d 句用了多数词却没给数:%s。写成「几个里的几个」,或者写明是谁说的' % (len(bad), ex)
    return 'pass', '多数词都带着数'


def load_names(path):
    """名单文件:一行一个名字;# 开头的行是注释;空行不算"""
    out = []
    for line in open(path, encoding='utf-8'):
        s = line.strip()
        if s and not s.startswith('#'):
            out.append(s)
    return out


def run(target, sources=None, skip=(), audience=None, allow=(), block=()):
    raw = open(target, encoding='utf-8').read()
    if target.endswith(('.md', '.markdown', '.txt')):
        doc, src = from_md(raw), sources
    elif target.endswith('.json'):
        doc = from_json(json.loads(raw))
        src = sources or (os.path.join(os.path.dirname(os.path.abspath(target)), doc['sources'])
                          if doc['sources'] else None)
    else:
        doc = from_html(raw)
        src = sources
    aud = audience or doc.get('audience') or 'self'
    res = {'C0': c0(doc), 'C1': c1(doc), 'C2': c2(doc), 'C3': c3(doc), 'C4': c4(doc), 'C5': c5(src),
           'C6': c6(doc, aud), 'C7': c7(doc, aud, allow, block), 'C8': c8(doc), 'C9': c9(doc), 'C10': c10(doc)}
    for k in skip:
        res[k] = ('skip', '你指定跳过')
    return res


NAMES = {'C0': '有答案句', 'C1': '免责句密度', 'C2': '首屏不放出处统计', 'C3': '每节先给判断',
         'C4': '下一步有人有日子', 'C5': '材料清单读全了', 'C6': '小标题不按来源排', 'C7': '外部人名',
         'C8': '没有空话', 'C9': '前后没反着说', 'C10': '没说满'}


def report(target, res):
    by = {st: [k for k, (x, _) in res.items() if x == st] for st in ('fail', 'warn', 'skip')}
    head = '没过 %d 项(%s)' % (len(by['fail']), ' '.join(by['fail'])) if by['fail'] else '没有要改的'
    if by['warn']:
        head += ',%d 条提醒(%s)' % (len(by['warn']), ' '.join(by['warn']))
    print('check_content %s:%s%s' % (target, head, ',跳过 %s' % ' '.join(by['skip']) if by['skip'] else ''))
    for k, (st, msg) in res.items():
        print('  %-3s %s %s:%s' % (k, {'pass': '过', 'fail': '没过', 'skip': '跳过', 'warn': '提醒'}[st], NAMES[k], msg))
    if not by['fail']:
        print('  这里查不出:数算得对不对、漏没漏大事、判断值不值钱。那几样照 references/after-draft.md 自己查。')
    return 1 if by['fail'] else 0


# ---------------------------------------------------------------- 自测

GOOD_SOURCES = """| 材料 | 在哪 | 读了没 | 读到哪 | 备注 |
|---|---|---|---|---|
| 团队日报 | 共享文档 | 读完 | | |
| 供应商群聊 | 导出的聊天记录 | 读完 | | |
| 两份报价单 | 共享盘/报价 | 部分 | 第 1 页价格表 | 第 2 页是条款,本周不涉及 |
| 去年的评审记录 | 旧盘 | 没读 | | 和本周无关 |
"""

GOOD_JSON = {
    'scene': 'research-weekly', 'title': '这周拿到了什么,打法因此怎么变?',
    'answer': '电芯有了更便宜的货源,外壳做工是下单前最大的坎',
    'lead': '两家电芯厂报了价,外壳样品比预期差。', 'sources': 'sources.md',
    'decide': [{'title': '外壳先找谁改', 'advice': '先带样品去外壳厂问改到旗舰水平的费用', 'who': '项目经理', 'by': '3 月 2 日'}],
    'sections': [
        {'id': 'cell', 'title': '电芯换供应商每台省 6 美元',
         'judgement': '乙厂电芯比甲厂每颗便宜 0.5 美元,12 颗一台省 6 美元,值得换',
         'data': [{'text': '甲厂 2.1 美元一颗,乙厂 1.6 美元一颗(书面报价)'}],
         'strategy': '乙厂做主供,甲厂留作备份', 'next': [{'what': '乙厂寄 20 颗样品做循环测试', 'who': '采购', 'by': '2 月 26 日'}]},
        {'id': 'shell', 'title': '外壳做工差距比价格差距大',
         'judgement': '外壳厂丙的样品做工明显不如参考机,做工上不去价格再低也卖不动',
         'data': [{'text': '两位工程师给丙厂样品打 5 分,参考机 9 分'}],
         'strategy': '先问丙厂能不能改到参考机水平、加多少钱', 'next': [{'what': '带参考机去丙厂谈', 'who': '结构工程师', 'by': ''}]},
    ],
    'open': [{'what': '乙厂报价含不含税', 'ask': '采购问乙厂', 'by': '2 月 25 日'}],
    'next': [{'what': '下单前再比一次总价', 'who': '项目经理', 'by': '3 月 5 日'}],
}

GOOD_HTML = """<html><body>
<section class="rb-hero"><h1 class="rb-q">这周拿到了什么?</h1>
<p class="rb-answer">电芯有了更便宜的货源,外壳做工是下单前最大的坎</p><p class="rb-lead">两家电芯厂报了价。</p></section>
<section class="rb-sec"><header class="rb-sec-h"><h2>电芯换供应商每台省 6 美元</h2></header><div class="rb-body">
<p>乙厂电芯比甲厂每颗便宜 0.5 美元,值得换。<span class="rb-sn" role="note">报价单第 1 页,书面,未查到含税情况</span></p>
<p>甲厂 2.1 美元一颗,乙厂 1.6 美元一颗,一台 12 颗。</p></div></section>
<section class="rb-sec"><header class="rb-sec-h"><h2>外壳做工差距比价格差距大</h2></header><div class="rb-body">
<p>丙厂样品打 5 分,参考机 9 分,做工上不去价格再低也卖不动。</p></div></section>
<section class="rb-sec"><header class="rb-sec-h"><h2>下一步</h2></header><div class="rb-body">
<ul><li>乙厂寄 20 颗样品做循环测试,采购负责,2 月 26 日</li><li>带参考机去丙厂谈改做工,3 月 2 日前</li></ul></div></section>
<section class="rb-sec"><header class="rb-sec-h"><h2>待确认</h2></header><div class="rb-body">
<p>乙厂报价含不含税还待确认,采购去问。</p><p>丙厂改做工的费用未查到。</p><p>参考机的成本还不知道。</p></div></section>
</body></html>"""


def _case_json(mut=None):
    d = json.loads(json.dumps(GOOD_JSON))
    if mut:
        mut(d)
    return d


def _hedgy(d):
    for s in d['sections']:
        s['data'] = [{'text': '甲厂报价只限这批样本,还不知道含不含税'}, {'text': '乙厂的数未验证,不能直接相减'},
                     {'text': '外壳打分仅此一例,不代表量产水平'}]


def _process_only(d):
    d['sections'][0]['title'] = '电芯调研'
    d['sections'][0]['judgement'] = '本周完成了两家电芯厂的拜访和报价收集'


def _no_owner(d):
    d['next'] = [{'what': '再看看', 'who': '', 'by': ''}]


def _html_add(extra):
    """在 GOOD_HTML 第二节第一段后面插一段(小标题、段落)"""
    anchor = '做工上不去价格再低也卖不动。</p>'
    assert anchor in GOOD_HTML
    return GOOD_HTML.replace(anchor, anchor + extra)


def _h3(head, para='两位工程师各打一次分,结果一致。'):
    return _html_add('<h3>%s</h3><p>%s</p>' % (head, para))


def _json_dump(mut):
    return json.dumps(_case_json(mut), ensure_ascii=False)


# C6、C7 的名单样例都用虚构的名字。名单写成文件内容,自测时落成文件再读,顺带测 load_names(注释、空行)
BLOCK_TXT = '# 外部的人(虚构)\n张三\n\n李四\n'
ALLOW_TXT = '# 团队成员(虚构)\n李工\n陆明远\n'
NEAR_MISS = ('本周总结:最高总价 12 万,两周总思路不变;施工和代工厂都按项目经理的排期走,'
             '结构工程师跟进,对于老板来说先看做工。')


GOOD_MD = '''# 外壳交给哪家做?

读者:团队

> 选乙厂:做工接近参考机,每套只贵 1 美元。

询价阶段,两家都是书面报价,美元,不含税。

## 乙厂的做工最接近参考机

两位工程师给乙厂打 8 分,甲厂 5 分,参考机 9 分。

| 项 | 甲厂 | 乙厂 |
|---|---|---|
| 每套 | 8 美元 | 9 美元 |

## 贵的 1 美元,少退两台就回来了

- 500 套多花 500 美元;一台退货要赔 260 美元。

## 下一步

| 做什么 | 谁 | 哪天前 |
|---|---|---|
| 乙厂先出 50 套试产 | 采购 | 3 月 2 日 |
| 拿试产件跑跌落 | 结构工程师 | 3 月 9 日 |

## 来源

报价单两份,评分表一份。
'''
EMPTY_MD = '''# 这周做得怎么样?

> 本周各项工作稳步推进,整体进展比上周更好

## 供应商工作比上周更扎实

供应商这块推进得比较顺利,比上周更深入。

## 下一步

- 继续跟进供应商,小王,下周
- 继续完善调研,小王,下周
'''


def self_test():
    cases = []  # (名字, 文件名, 内容, 材料清单内容或 None, 应该没过的项[, 读者和名单])
    cases.append(('好的内容稿', 'c.json', json.dumps(GOOD_JSON, ensure_ascii=False), GOOD_SOURCES, set()))
    cases.append(('好的 HTML', 'p.html', GOOD_HTML, GOOD_SOURCES, set()))
    cases.append(('没有答案句', 'c.json', json.dumps(_case_json(lambda d: d.update(answer='')), ensure_ascii=False), GOOD_SOURCES, {'C0'}))
    cases.append(('答案句挂免责', 'c.json', json.dumps(_case_json(lambda d: d.update(answer='电芯便宜了,但只限这批样本')), ensure_ascii=False), GOOD_SOURCES, {'C0'}))
    cases.append(('每段挂免责', 'c.json', json.dumps(_case_json(_hedgy), ensure_ascii=False), GOOD_SOURCES, {'C1'}))
    cases.append(('首屏放出处统计(内容稿)', 'c.json', json.dumps(_case_json(lambda d: d.update(lead='这一页的话有多硬:共 29 处出处')), ensure_ascii=False), GOOD_SOURCES, {'C2'}))
    cases.append(('首屏放出处统计块(HTML)', 'p.html', GOOD_HTML.replace('<p class="rb-lead">', '<div class="rb-assay"><h2>这一页的话有多硬</h2></div><p class="rb-lead">'), GOOD_SOURCES, {'C2'}))
    cases.append(('一节只写做了什么', 'c.json', json.dumps(_case_json(_process_only), ensure_ascii=False), GOOD_SOURCES, {'C3'}))
    cases.append(('一节没写 judgement', 'c.json', json.dumps(_case_json(lambda d: d['sections'][1].update(judgement='')), ensure_ascii=False), GOOD_SOURCES, {'C3'}))
    cases.append(('HTML 一节标题和首段都是流水账', 'p.html', GOOD_HTML.replace('电芯换供应商每台省 6 美元', '电芯调研').replace('乙厂电芯比甲厂每颗便宜 0.5 美元,值得换。', '本周完成了两家电芯厂的拜访。'), GOOD_SOURCES, {'C3'}))
    cases.append(('下一步没人没日子', 'c.json', json.dumps(_case_json(_no_owner), ensure_ascii=False), GOOD_SOURCES, {'C4'}))
    cases.append(('HTML 下一步没人没日子', 'p.html', GOOD_HTML.replace('采购负责,2 月 26 日', '再说'), GOOD_SOURCES, {'C4'}))
    cases.append(('HTML 没有下一步只提醒', 'p.html', GOOD_HTML.replace('<h2>下一步</h2>', '<h2>建议先改外壳做工</h2>'), GOOD_SOURCES, set(), {'warn': {'C4'}}))
    cases.append(('材料清单缺「读了没」', 'c.json', json.dumps(GOOD_JSON, ensure_ascii=False), GOOD_SOURCES.replace('读了没', '状态'), {'C5'}))
    cases.append(('材料读了一部分没写读到哪', 'c.json', json.dumps(GOOD_JSON, ensure_ascii=False), GOOD_SOURCES.replace('第 1 页价格表', ''), {'C5'}))
    cases.append(('没读也没写为什么', 'c.json', json.dumps(GOOD_JSON, ensure_ascii=False), GOOD_SOURCES.replace('和本周无关', ''), {'C5'}))
    cases.append(('读了没写了别的词', 'c.json', json.dumps(GOOD_JSON, ensure_ascii=False), GOOD_SOURCES.replace('| 团队日报 | 共享文档 | 读完 |', '| 团队日报 | 共享文档 | 看过 |'), {'C5'}))
    cases.append(('没有材料清单文件', 'c.json', json.dumps(GOOD_JSON, ensure_ascii=False), None, {'C5'}))
    team = {'audience': 'team'}
    # C6 来源式小标题:5 条该报,4 条不该报
    cases.append(('C6 小标题是谁各说过什么', 'p.html', _h3('三家的做工,张三各说过什么'), GOOD_SOURCES, {'C6'}))
    cases.append(('C6 小标题是还碰过几家', 'c.json', _json_dump(lambda d: d['sections'][1].update(title='另外碰过十一家厂家')), GOOD_SOURCES, {'C6'}))
    cases.append(('C6 内容稿 h3 是手上几条', 'c.json', _json_dump(lambda d: d['sections'][0].update(body=[{'type': 'h3', 'text': '现成小主机:这周手上的几条价'}])), GOOD_SOURCES, {'C6'}))
    cases.append(('C6 节标题是这周见了谁', 'p.html', GOOD_HTML.replace('外壳做工差距比价格差距大', '这周见了甲厂、回访了乙厂;丙厂改到下周'), GOOD_SOURCES, {'C6'}))
    cases.append(('C6 团队版有牵线的人一节', 'p.html', _h3('牵线的人', '两家同行介绍的。'), GOOD_SOURCES, {'C6'}, team))
    cases.append(('C6 见了几家但有判断', 'p.html', _h3('另外见了两家,只有乙厂做工到 9 分'), GOOD_SOURCES, set()))
    cases.append(('C6 这周见了谁但有判断', 'p.html', _h3('这周见了乙厂,做工比甲厂高 4 分'), GOOD_SOURCES, set(), team))
    cases.append(('C6 团队版的来源一节', 'p.html', _h3('来源', '报价单、样品评分表。'), GOOD_SOURCES, set(), team))
    cases.append(('C6 个人版可以有牵线的人', 'p.html', _h3('牵线的人', '两家同行介绍的。'), GOOD_SOURCES, set()))
    # C7 外部人名:4 条该报,4 条不该报
    cases.append(('C7 团队版写了名单里的人', 'p.html', _html_add('<p>张三说 3 月起涨价,乙厂书面确认了。</p>'), GOOD_SOURCES, {'C7'}, dict(team, block=BLOCK_TXT)))
    cases.append(('C7 团队版有名单外的王总', 'p.html', _html_add('<p>王总说 3 月起涨 10%,乙厂书面确认了。</p>'), GOOD_SOURCES, {'C7'}, team))
    cases.append(('C7 名字只在出处小字里', 'p.html', _html_add('<p>乙厂 3 月起涨 10%。<span class="rb-sn" role="note">李四 2 月 18 日微信</span></p>'), GOOD_SOURCES, {'C7'}, dict(team, block=BLOCK_TXT)))
    cases.append(('C7 内容稿 audience=team 有赵老师', 'c.json', _json_dump(lambda d: (d.update(audience='team'), d['decide'][0].update(who='赵老师'))), GOOD_SOURCES, {'C7'}))
    cases.append(('C7 个人版不查人名', 'p.html', _html_add('<p>张三说 3 月起涨价,乙厂书面确认了。</p>'), GOOD_SOURCES, set(), {'block': BLOCK_TXT}))
    cases.append(('C7 团队成员在 allow 里', 'p.html', _html_add('<p>李工说外壳能改到 9 分,陆明远同意。</p>'), GOOD_SOURCES, set(), dict(team, allow=ALLOW_TXT, block=BLOCK_TXT)))
    cases.append(('C7 像称呼其实不是', 'p.html', _html_add('<p>%s</p>' % NEAR_MISS), GOOD_SOURCES, set(), team))
    cases.append(('C7 内容稿 team 只写角色', 'c.json', _json_dump(lambda d: d.update(audience='team')), GOOD_SOURCES, set()))
    # md 文字稿、去误报、空话、反着说、说满
    md = lambda a='', b='': GOOD_MD.replace(a, b) if a else GOOD_MD
    cases.append(('md 好的文字稿', 'x.md', md(), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('md 没有答案句', 'x.md', md('> 选乙厂:做工接近参考机,每套只贵 1 美元。\n\n询价阶段,两家都是书面报价,美元,不含税。\n', ''), GOOD_SOURCES, set(), {'warn': {'C0'}}))
    cases.append(('md 标题就是结论,没有第一段也算有答案', 'x.md', md('> 选乙厂:做工接近参考机,每套只贵 1 美元。\n\n询价阶段,两家都是书面报价,美元,不含税。\n', '').replace(md().split('\n')[0], '# 外壳选乙厂,首批不开模'), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('md 「谁做什么」当待办查', 'x.md', md('| 采购 | 3 月 2 日 |', '| | |').replace('## 下一步', '## 谁做什么'), GOOD_SOURCES, {'C4'}))
    cases.append(('md 表格里缺人缺日子', 'x.md', md('| 采购 | 3 月 2 日 |', '| | |'), GOOD_SOURCES, {'C4'}))
    cases.append(('md 来源一节不要求判断', 'x.md', md('## 来源', '## 来源和做法'), GOOD_SOURCES, set()))
    cases.append(('md 小标题是标签、没判断', 'x.md', md('## 乙厂的做工最接近参考机\n\n两位工程师给乙厂打 8 分,甲厂 5 分,参考机 9 分。', '## 外壳调研\n\n本周整理了两家的资料。'), GOOD_SOURCES, {'C3'}))
    cases.append(('md 节名是标签、首段没流水账', 'x.md', md('## 乙厂的做工最接近参考机', '## 做工'), GOOD_SOURCES, set(), {'warn': {'C3'}}))
    cases.append(('md 标题下是日期说明行', 'x.md', md('读者:团队\n', '> 2026-03-01 · 草稿:没询价、没实测\n'), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('md 节名是标签、下面小标题有判断', 'x.md', md('## 乙厂的做工最接近参考机\n\n', '## 成果\n\n本周完成了两家的询价。\n\n### 乙厂的做工最接近参考机\n\n').replace('## 贵的 1 美元', '### 贵的 1 美元'), GOOD_SOURCES, set()))
    cases.append(('md 没把握的事不当待办', 'x.md', md('## 来源', '## 没把握的事下一步怎么验\n\n- 乙厂含不含税\n\n## 来源'), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('md 读者写团队,查外部称呼', 'x.md', md('两位工程师给乙厂打', '王总说两位工程师给乙厂打'), GOOD_SOURCES, {'C7'}))
    cases.append(('HTML 表头行不当待办', 'p.html', GOOD_HTML.replace('<ul><li>乙厂寄 20 颗样品做循环测试,采购负责,2 月 26 日</li><li>带参考机去丙厂谈改做工,3 月 2 日前</li></ul>',
                  '<table><tr><th>做什么</th><th>谁</th><th>哪天前</th></tr><tr><td>乙厂寄 20 颗样品</td><td>采购</td><td>2 月 26 日</td></tr></table>'), GOOD_SOURCES, set()))
    cases.append(('C8 全是空话', 'x.md', EMPTY_MD, GOOD_SOURCES, {'C8'}))
    cases.append(('C8 继续跟进但说清了什么', 'x.md', md('乙厂先出 50 套试产', '继续跟进乙厂的报价单里写没写含税和有效期'), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('C9 答案选甲说便宜,数是乙低', 'x.md', md('> 选乙厂:做工接近参考机,每套只贵 1 美元。', '> 选乙厂,每套便宜 1 美元。').replace('500 套多花 500 美元', '甲厂 8 美元,乙厂 9 美元,500 套差 500'), GOOD_SOURCES, set(), {'warn': {'C9'}}))
    cases.append(('C9 两处比较反着说', 'x.md', md('一台退货要赔 260 美元', '乙厂比甲厂贵。甲厂比乙厂贵'), GOOD_SOURCES, set(), {'warn': {'C9'}}))
    cases.append(('C9 带条件的不算', 'x.md', md('一台退货要赔 260 美元', '乙厂比甲厂贵。如果含税,甲厂比乙厂贵'), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('C10 很多人,没有数', 'x.md', md('一台退货要赔 260 美元', '很多人都嫌甲厂的做工差'), GOOD_SOURCES, set(), {'warn': {'C10'}}))
    cases.append(('C10 多数词带着数', 'x.md', md('一台退货要赔 260 美元', '大多数人嫌甲厂做工差:12 个里 9 个'), GOOD_SOURCES, set(), {'warn': set()}))
    cases.append(('没给材料清单只提醒', 'x.md', md(), None, set(), {'warn': {'C5'}}))
    ok = 0
    with tempfile.TemporaryDirectory() as td:
        for case in cases:
            name, fn, content, src, want = case[:5]
            opts = case[5] if len(case) > 5 else {}
            sub = tempfile.mkdtemp(dir=td)
            p = os.path.join(sub, fn)
            open(p, 'w', encoding='utf-8').write(content)
            sp = None
            if src is not None:
                sp = os.path.join(sub, 'sources.md')
                open(sp, 'w', encoding='utf-8').write(src)
            names = {}
            for key in ('allow', 'block'):
                names[key] = []
                if opts.get(key):
                    np_ = os.path.join(sub, key + '.txt')
                    open(np_, 'w', encoding='utf-8').write(opts[key])
                    names[key] = load_names(np_)
            res = run(p, sources=sp if fn.endswith(('.html', '.md')) else None, audience=opts.get('audience'),
                      allow=names['allow'], block=names['block'])
            got = {k for k, (st, _) in res.items() if st == 'fail'}
            warned = {k for k, (st, _) in res.items() if st == 'warn'}
            good = got == want and ('warn' not in opts or warned == opts['warn'])
            ok += good
            print('%s %-24s 应没过 %-6s 实际没过 %s' % ('✓' if good else '✗', name, ','.join(sorted(want)) or '无',
                                                   ','.join(sorted(got)) or '无'))
            if 'warn' in opts and not good:
                print('      应提醒 %s 实际提醒 %s' % (','.join(sorted(opts['warn'])) or '无', ','.join(sorted(warned)) or '无'))
            if not good:
                for k, (st, msg) in res.items():
                    print('      %s %s %s' % (k, st, msg))
        # 名单文件的读法:注释和空行不能当成名字
        np_ = os.path.join(td, 'names.txt')
        open(np_, 'w', encoding='utf-8').write(BLOCK_TXT)
        got_names = load_names(np_)
        good = got_names == ['张三', '李四']
        ok += good
        print('%s %-24s 应读出 张三,李四 实际读出 %s' % ('✓' if good else '✗', '名单跳过注释和空行', ','.join(got_names)))
    total = len(cases) + 1
    neg = sum(1 for c in cases if c[4] or (len(c) > 5 and c[5].get('warn')))
    print('自测 %d/%d 通过(其中 %d 条是故意写坏、必须报或必须提醒的)' % (ok, total, neg))
    return 0 if ok == total else 1


def main(argv):
    if '--self-test' in argv:
        return self_test()
    args, sources, skip, audience, allow_f, block_f = [], None, (), None, None, None
    it = iter(argv)
    for a in it:
        if a == '--sources':
            sources = next(it, None)
        elif a == '--skip':
            skip = tuple(x.strip().upper() for x in next(it, '').split(',') if x.strip())
        elif a == '--audience':
            audience = next(it, None)
        elif a == '--allow-names':
            allow_f = next(it, None)
        elif a == '--block-names':
            block_f = next(it, None)
        elif a.startswith('-'):
            print(__doc__)
            return 2
        else:
            args.append(a)
    if len(args) != 1:
        print(__doc__)
        return 2
    if not os.path.isfile(args[0]):
        print('打不开:%s' % args[0])
        return 2
    bad = [k for k in skip if k not in NAMES]
    if bad:
        print('--skip 只认 C0-C7,写的是 %s' % ' '.join(bad))
        return 2
    if audience is not None and audience not in ('self', 'team'):
        print('--audience 只认 self / team(老板、外部都写 team),写的是 %s' % audience)
        return 2
    names = {}
    for key, f in (('allow', allow_f), ('block', block_f)):
        if f is None:
            names[key] = []
        elif not os.path.isfile(f):
            print('名单打不开:%s' % f)
            return 2
        else:
            names[key] = load_names(f)
    both = sorted(set(names['allow']) & set(names['block']))
    if both:
        print('这些名字同时在 allow 和 block 名单里,先定是团队成员还是外部的人:%s' % '、'.join(both))
        return 2
    return report(args[0], run(args[0], sources, skip, audience, names['allow'], names['block']))


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
