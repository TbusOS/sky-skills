// 示范页:三家代工厂对比总结。公司、人名、价格全是编的。
// 数从 ../../src/_story.mjs 来,和图例库是同一份,所以正文里的数和图里的数不会对不上。
import { QUOTE, PARTS, PRICE, CUTS, CEILING, MOLD, BATCH, total } from '../../src/_story.mjs';
import { REQS } from '../../src/20-compare.mjs';
import { RISKS, TRACK } from '../../src/50-decide.mjs';

const n = v => Math.round(v).toLocaleString('en-US');
const yumu = total('榆木'), qichuan = total('栖川'), nanyu = total('南屿');
const over = yumu - CEILING, moldEach = MOLD / BATCH;
const cutSum = CUTS.reduce((a, c) => a + c.pct, 0);

// 每格一句事实,判断档位仍然取图例里的那一份
const FACTS = [
  ['陈工当面答应,报价单按 100 台报', '许经理说 300 台起,「100 台要问老板」', '邮件里写明 1,000 台起'],
  ['板子能改;BIOS 说「可以谈」,没说给源码', '自己的板子,源码在自己手里', '只肯换开机画面'],
  ['按公模算 3 月 12 日能交;开模要晚 20 天', '排期表上 3 月 19 日', '现货平台,2 月就能交'],
  [`现在算 ${n(yumu)},超 ${n(over)},还在谈;内存和外壳两项没落到纸上`, `书面价 ${n(qichuan)},超 ${n(qichuan - CEILING)}`, `书面价 ${n(nanyu)},超 ${n(nanyu - CEILING)}`],
  ['报价单备注里写了归客户', '说「一般归我们」,合同没看到', '公模,不涉及'],
  ['没有海外网点,说可以寄备机', '有两个海外维修点', '有海外售后中心'],
  ['模组带证,报价单附了证书编号', '模组带证', '换了天线,要重测'],
  ['只做代工', '自己有同类机器在卖', '自有品牌在卖同类机器'],
];
const FROM = ['首批只做 100 台,见 11 月的立项纪要', '要加自己的开机自检和风扇策略', '3 月 20 日的交付日已经对外说了', '从售价倒推,见下一节', '第二批要换厂时不能被卡住', '首批用户有三成在海外', '重做认证要 6 周', '怕设计被拿去做竞品'];

export default {
  kind: '供应商对比',
  date: '2026-12-18',
  status: '草稿 v0.3 · 等周序定',
  brand: '三家代工厂对比',
  brandSub: '首批 100 台',
  pageTitle: '三家代工厂,谁做首批 100 台',
  title: '三家代工厂,谁做首批 100 台',
  answer: '建议选==榆木==,首批用公模,不开模。',
  questions: [
    { q: '三家里选谁做主力,凭什么', to: '#pick' },
    { q: '报价差在哪,哪些数是落在纸上的', to: '#money' },
    { q: '定之前还要过哪几道验证,什么情况下改主意', to: '#flip' },
  ],
  lede: `榆木现在算下来每台 ${n(yumu)} 美元,三家里最低,但比成本上限高 ${n(over)} 美元,而且只有 ${n(QUOTE.榆木[0] + QUOTE.榆木[4])} 是写在报价单上的。签之前要过三件事:报价补全并谈到上限以内,量产机看过,模具归属写进合同。`,
  meta: [
    ['整理', '阿宁'],
    ['看了什么', '3 份书面报价、2 次到厂、1 次电话'],
    ['没看什么', '南屿没去现场;栖川的合同样本没拿到'],
    ['给谁看', '周序定主力,老贺核技术条款'],
  ],
  decide: [
    {
      title: '主力选哪家',
      settled: `首批 ${BATCH} 台,3 月 20 日前到手,每台成本不超过 ${n(CEILING)} 美元。`,
      heard: `榆木算下来 ${n(yumu)},最低,其中两项还只是口头和旧估算。栖川 ${n(qichuan)},而且 300 台起订。南屿不接 100 台的单。`,
      advice: '选榆木做主力,栖川留作备选,南屿这一轮不再跟。',
      adviser: '阿宁', who: '周序', by: '12-22 前',
    },
    {
      title: '首批要不要开模',
      settled: '计划里写的是首批就用自己的外壳,开模 8 周。',
      heard: `陈工说开模要 11 周,模具费 ${n(MOLD)} 美元。摊到 ${BATCH} 台,每台多 ${n(moldEach)}。`,
      advice: '首批用公模改配色,赶 3 月 20 日。开模放到第二批,那时摊到 1,000 台每台只多 38。',
      adviser: '阿宁', who: '周序', by: '12-22 前',
    },
    {
      title: '内存现在锁不锁价',
      settled: '成本测算里内存按每套 380 美元算。',
      heard: '榆木口头报 420,只肯把这个价留到 1 月 31 日。四个月里它的内存报价涨了 15%。',
      advice: `现在就付定金锁 ${BATCH} 套。比测算多花 ${n(40 * BATCH)} 美元,换来的是这一项不再变。`,
      adviser: '阿宁', who: '周序', by: '1-31 前',
    },
  ],
  summary: {
    settled: [
      { h: '报价按六项拆开报', t: '三家都照做了,所以这次能逐项比', mark: 'consensus' },
      { h: '南屿这一轮不再跟', t: '它 1,000 台起订,我们只要 100 台', mark: 'consensus' },
      { h: '主力倾向榆木', t: '周序和老贺都点了头,但还差三道验证', mark: 'lean' },
    ],
    todo: [
      { h: '老贺', t: '12-20 去榆木看量产机,带上桌上那台对照机' },
      { h: '阿宁', t: '12-19 前让榆木把内存那项补进书面报价' },
      { h: '周序', t: '12-22 前定主力和首批外观' },
    ],
    open: [
      { h: '首批外观', t: '老贺要开模,阿宁建议公模,没谈拢', mark: 'split' },
      { h: 'BIOS 源码', t: '榆木只说「可以谈」', mark: 'open' },
      { h: '栖川的 300 台起订能不能降', t: '许经理要回去问', mark: 'open' },
    ],
  },
  sections: [
    {
      id: 'pick', nav: '选谁', kicker: '结论', title: '建议选榆木,但它还没过完验证',
      blocks: [
        `我们要的是一家**肯接 100 台小单、板子又肯给我们改**的工厂。三家里只有榆木两样都占。栖川肯改,但要 300 台起;南屿做工最好,可它不接小单,自己还卖同类机器。`,
        { type: 'fig', id: 'decide-quadrant' },
        `榆木的短处是慢。它的开模周期比我们计划里写的长 3 周,首批如果坚持用自己的外壳,3 月 20 日一定交不了。所以这份建议是两件事绑在一起的:**选榆木,同时首批不开模**。只选前一半,交付日就保不住。`,
        { type: 'options', rows: [
          { name: '榆木做主力,首批用公模', pick: true, gain: '价格最低,3 月 12 日能交', cost: `每台约 ${n(yumu)};第二批再开模`, risk: '首批外观和别家的机器撞脸', back: '能退。公模不付模具费,换厂只损失改配色的两周' },
          { name: '榆木做主力,首批就开模', gain: '外观一步到位', cost: `另付 ${n(MOLD)} 模具费,每台多 ${n(moldEach)} 以上`, risk: '交付日晚 20 天', back: '退不回去。模具费付了就是付了' },
          { name: '改选栖川', gain: '交期最稳,BIOS 源码在它手里', cost: `每台多 ${n(qichuan - yumu)};要订 300 台`, risk: '它自己也卖同类机器', back: '能退,但多订的 200 台要自己消化' },
          { name: '维持现状,先不签', tag: '对照', gain: '多等一轮报价', cost: '每等一周,交付晚一周', risk: '榆木的内存价 1 月 31 日到期', back: '随时能签,但 1 月之后内存要按新价算' },
        ], note: '「先不签」也是一个方案,放进来是为了看清等待的代价。' },
      ],
    },
    {
      id: 'reqs', nav: '要求', kicker: '尺子', title: '先说我们要什么,再看谁够得上',
      blocks: [
        `比之前先把尺子定下来。下面 8 条里前 5 条是必须的,少一条就不签;后 3 条是加分。每条都写了它从哪来,免得比着比着尺子自己变了。`,
        { type: 'reqs', rows: REQS.map((r, i) => ({ name: r.name, level: r.must ? 'must' : 'plus', from: FROM[i] })) },
        { type: 'fig', id: 'compare-scorecard' },
        `没有一家 5 条必须项全过。榆木差在价格:还超 ${n(over)} 美元,要谈。交期那一格是按公模算的,开模就不过。南屿差的是「肯不肯接」,这不是谈得动的事。`,
        { type: 'matrix', cols: ['榆木电子', '栖川科技', '南屿制造'], rows: REQS.map((r, i) => ({ name: r.name, must: r.must, cells: r.cells.map((k, j) => ({ k, t: FACTS[i][j] })) })),
          note: '「待核实」的格子是对方说了、我们还没看到凭据的。榆木有 2 格,所以 12-20 那趟要带着这 2 个问题去。' },
        { type: 'fig', id: 'compare-rulers' },
      ],
    },
    {
      id: 'money', nav: '钱', kicker: '报价', title: '差在哪,哪些数是落在纸上的',
      blocks: [
        `三家的总价从 ${n(yumu)} 到 ${n(nanyu)},差 ${n(nanyu - yumu)} 美元。拆开看,差得最多的是主板和外壳,内存反而是榆木最贵。`,
        { type: 'fig', id: 'money-margin' },
        { type: 'fig', id: 'money-stack' },
        { type: 'fig', id: 'money-overlay' },
        { type: 'h3', text: '我们最多能花多少' },
        `目标售价 ${n(PRICE)} 美元。先扣掉 ${cutSum}%:毛利 ${CUTS[0].pct}%、渠道和支付 ${CUTS[1].pct}%、售后备机 ${CUTS[2].pct}%。剩下 ${n(CEILING)},这就是每台成本的上限。[[三个比例来自 11 月的成本测算表,不是这次新定的|orig]]榆木现在超 ${n(over)} 美元,这是还要谈下来的数。`,
        { type: 'fig', id: 'money-budget' },
        { type: 'h3', text: '哪些数已经落在纸上' },
        `榆木的 ${n(yumu)} 不全是报价单上的数。下面这张表每一行都标了来源:书面的可以拿去签合同,口头的和估的不行。`,
        { type: 'bom', unit: '美元 / 台', valueLabel: '榆木', rows: [
          { name: PARTS[0], value: QUOTE.榆木[0], src: 'written', note: '12-16 报价单第 1 行' },
          { name: PARTS[1], value: QUOTE.榆木[1], src: 'oral', note: '陈工电话里说的,报价单上这行是空的' },
          { name: PARTS[2], value: QUOTE.榆木[2], src: 'old', note: '10 月按公模估的,这次没人重报' },
          { name: PARTS[3], value: QUOTE.榆木[3], src: 'retail', note: '电源按零售标价,批量价会低一些' },
          { name: PARTS[4], value: QUOTE.榆木[4], src: 'written', note: '12-16 报价单第 5 行' },
          { name: PARTS[5], value: QUOTE.榆木[5], src: 'derived', note: '认证总费用除以 1,000 台,是我们自己算的' },
        ] },
        { type: 'fig', id: 'money-hardness' },
        { type: 'weak', title: '最要先核实的:外壳那 310 美元', text: [
          `整笔账里最没把握的是外壳。310 是 10 月估的,没有任何一家按现在的设计报过。如果实际是 460,榆木的总价就到 2,390,比栖川还贵,**推荐要换**。`,
          `内存和认证两项也是软的,但它们就算取到最高值,榆木仍然最低。所以 12-20 去厂里,第一件事是让陈工把外壳这一行写进报价单。`,
        ] },
        { type: 'fig', id: 'money-tornado' },
        { type: 'h3', text: '新听到的,和已有的计划对一遍' },
        { type: 'compare', rows: [
          { item: '开模周期', had: '8 周', heard: '陈工说 11 周[[12-15 到厂,陈工当面说的,没有书面排期|self]]', advice: '首批不开模。按 11 周改计划,不按 8 周' },
          { item: '模具费', had: '没列', heard: `${n(MOLD)} 美元,摊到 ${BATCH} 台每台 ${n(moldEach)}`, advice: '放进第二批的预算,摊到 1,000 台' },
          { item: '内存', had: '每套 380', heard: '每套 420,价格只留到 1-31', advice: `现在锁 ${BATCH} 套,测算表改成 420` },
          { item: '认证', had: '重做,6 周', heard: '榆木说沿用模组的证,不用重做', advice: '先不改计划。等它把证书编号对上再改' },
        ], note: '对方口头报的数都换算成了「每台多多少钱」,这样才能和上限比。' },
        { type: 'fig', id: 'money-waterfall' },
      ],
    },
    {
      id: 'who', nav: '三家', kicker: '公司', title: '这三家各是什么样的公司',
      blocks: [
        `看一家工厂,我们把它自己说的和查得到的分开放。说得大一点很常见,要看的是大多少,以及查不到的是哪几项。`,
        { type: 'fig', id: 'company-profile-factory' },
        `画像顶上那条带子先看:实的部分是有凭据的,网点和空框是只听说的。榆木过了一半多一点,因为老贺去过现场,产线和模具车间是亲眼看的。`,
        `查到的人数和营收都比它说的少三成左右。参保人数和它说的员工数,算法不一定一样,先记下,不下结论。要当心的是月产能:3 万台只有陈工一句话,我们没查到任何旁证。[[环评公示和招聘信息里都没提到产能数字。查了两处,不等于没有|infer]]好在首批只要 100 台,这个数暂时碰不到。`,
        { type: 'quote', who: '陈工', role: '榆木电子,项目经理', text: '一百台我们接,小客户做起来的也有。就是开模别催,十一周是十一周。', src: '12-15 到厂的录音逐字稿,第 3 页', grade: 'orig', side: 'b' },
        { type: 'fig', id: 'company-profile-brand' },
        `南屿的实力没有疑问,数字几乎都对得上。它出局是因为不合适:1,000 台起订,而且它自己的品牌就在卖同类机器。把设计图交给它,等于交给一个潜在的对手。`,
        `栖川没单独画像。它介于两者之间:有自己的板子和 BIOS,肯改,但销量主要靠自有机器。我们只和许经理通过一次电话,没去现场,所以它的信息比另外两家薄。`,
        { type: 'h3', text: '顺带看了南屿自己卖的那台机器' },
        { type: 'four', items: [
          { h: '和我们比', text: '体积比我们的设计大一圈,散热用的是双风扇。价格比我们的目标售价低 400 美元。' },
          { h: '威胁还是机会', text: '短期是威胁:它已经在卖了。但它不做我们要的静音和小体积,目标用户不完全重合。' },
          { h: '借鉴什么,不照搬什么', items: ['借鉴:它的前面板免工具拆装', '不照搬:双风扇方案,噪音是我们的卖点'] },
          { h: '要盯的信号', items: ['它出不出小体积的型号', '它的售价有没有再往下走'] },
        ] },
      ],
    },
    {
      id: 'time', nav: '时间', kicker: '排期', title: '哪条路赶得上 3 月 20 日',
      blocks: [
        `交付日是已经对外说过的,不能动。四条路里只有「榆木开模」会晚。`,
        { type: 'fig', id: 'time-margin' },
        { type: 'fig', id: 'time-lanes' },
        `栖川的排期只留了 1 天余量,任何一步拖一下就过线。榆木用公模有 8 天余量,这也是建议首批不开模的另一个理由。`,
      ],
    },
    {
      id: 'flip', nav: '改主意', kicker: '条件', title: '定之前要过的门,和会让结论翻过来的事',
      blocks: [
        `「推荐」和「定」之间隔着 ${TRACK.steps.filter(x => x.gate).length} 道门,现在只过了第一道。门是我们主动要去验的,过不了就不签。`,
        { type: 'gates', rows: TRACK.steps.filter(x => x.gate).map(x => ({ name: x.gate, pass: x.pass, status: x.status, by: x.by })) },
        `另一类是我们控制不了的事。它们一旦发生,结论就要跟着变。`,
        { type: 'flip', rows: [
          { if: `榆木补全后的书面价高过栖川的 ${n(qichuan)}`, then: '改选栖川,回头谈它的 300 台起订量' },
          { if: 'BIOS 既不给源码,也不肯签维护条款', then: '找第三方方案商做 BIOS,每台加约 15 美元,榆木仍然最低' },
          { if: '栖川肯把起订量降到 100 台', then: '两家重新比,栖川的交期和 BIOS 都更稳', c: 'a' },
        ] },
        { type: 'fig', id: 'decide-track' },
        { type: 'h3', text: '风险' },
        { type: 'risks', costLabel: '出事的话每台多花(美元)', rows: [
          { name: RISKS[3].name, desc: '首批三成发海外。税率按高的那档算是最坏情况', cost: RISKS[3].cost, level: 'mid' },
          { name: RISKS[1].name, desc: '榆木的价只留到 1-31,过期按市价', cost: RISKS[1].cost, level: 'high' },
          { name: RISKS[0].name, desc: '公模改配色,打样不过要重来一轮', cost: RISKS[0].cost, level: 'mid' },
          { name: RISKS[2].name, desc: '榆木说不用重做,证书编号还没对上', cost: RISKS[2].cost, level: 'low' },
          { name: RISKS[4].name, desc: '备机按 3% 留的,没有历史数据', cost: RISKS[4].cost, level: 'mid' },
        ] },
        { type: 'fig', id: 'decide-exposure' },
      ],
    },
    {
      id: 'views', nav: '谁说的', kicker: '分歧', title: '谁主张什么',
      blocks: [
        `有两件事内部还没谈拢,和榆木之间也有一件。分开列出来,免得一个人的想法被读成大家的共识。`,
        { type: 'quote', who: '老贺', role: '硬件', text: '公模那个壳我见过,进风口在底下,我们的风扇策略用不上。首批一百台是给最挑的那批人的,不能凑合。', src: '12-17 内部会,阿宁的笔记', grade: 'relay', side: 'a' },
        { type: 'quote', who: '阿宁', role: '整理者', text: '我的看法是先交货。晚 20 天,比外观撞脸更伤。', src: '这是整理者自己的意见,不是会上的结论', grade: 'advise', side: 'a' },
        { type: 'views', parties: ['老贺', '阿宁'], rows: [
          { topic: '首批外观', a: '首批就开模,外观和散热一次做对', b: '首批用公模,开模放第二批', mark: 'split', need: '周序定' },
          { topic: '内存', a: '现在锁,怕再涨', b: '现在锁', mark: 'consensus' },
          { topic: '栖川', a: '值得再谈一次起订量', b: '可以谈,但不等它', mark: 'lean' },
        ] },
        { type: 'fig', id: 'talk-stance' },
      ],
    },
    {
      id: 'todo', nav: '待办', kicker: '接下来', title: '谁做什么',
      blocks: [
        { type: 'todos', rows: [
          { what: '让榆木把内存和外壳两项补进书面报价', who: '阿宁', when: '12-19', status: 'doing' },
          { what: '去榆木看量产机', note: '带对照机;当面问 BIOS 源码和月产能', who: '老贺', when: '12-20', status: 'todo' },
          { what: '定主力和首批外观', who: '周序', when: '12-22', status: 'todo' },
          { what: '付定金锁 100 套内存', who: '周序', when: '1-31 前', status: 'todo' },
          { what: '问栖川起订量能不能降到 100 台', who: '阿宁', when: '', status: 'todo' },
          { what: '把模具归属写进合同正文', who: '', when: '签约前', status: 'todo' },
          { what: '对上榆木给的无线证书编号', who: '', when: '', status: 'todo' },
        ], note: '有 3 条没人认领或没有日期。会上没说,这里就写「未指定」。' },
      ],
    },
    {
      id: 'notdone', nav: '没做的', kicker: '边界', title: '这份总结没做什么,以及建议停掉的',
      blocks: [
        { type: 'h3', text: '没做的' },
        { type: 'notdone', items: [
          { t: '没去南屿现场', why: '它的信息全部来自官网、年报摘要和一封邮件' },
          { t: '没拿到栖川的合同样本', why: '模具归属那一格只能写「待核实」' },
          { t: '没有比售后条款的细节', why: '三家都只口头说了大概' },
          { t: '没算第二批以后的价格', why: '量变了,三家的排序可能不一样' },
        ] },
        { type: 'h3', text: '建议停掉的' },
        { type: 'stop', items: [
          { t: '不再跟南屿要 100 台的报价', why: '它已经书面说了 1,000 台起' },
          { t: '不再用 10 月那版成本估算', why: '外壳和内存两项都过期了,以后以书面报价为准' },
        ] },
        { type: 'h3', text: '几个词' },
        { type: 'gloss', items: [
          ['公模', '工厂现成的外壳模具,谁都能用。便宜、快,但外观和别家一样'],
          ['开模', '按我们的设计做一套新模具。贵、慢,外观是自己的'],
          ['起订量', '工厂肯接的最小一单'],
          ['锁价', '先付一笔定金,约定一段时间内按现在的价格供货'],
        ] },
      ],
    },
    {
      id: 'src', nav: '来源', kicker: '依据', title: '来源',
      blocks: [
        `下面是这份总结用到的全部材料。数字后面的五格标记说明它属于哪一类;正文里的小数字角标,点开能看到那句话的出处。`,
        { type: 'sources', items: [
          '榆木电子书面报价单,2026-12-16,共 2 页的 PDF(内存一行为空)。原始文件:[example.com/files/yumu-quote-1216.pdf](https://example.com/files/yumu-quote-1216.pdf)(示范用的假地址)',
          '到榆木工厂的录音逐字稿,2026-12-15,共 11 页',
          '和榆木陈工的电话记录,2026-12-17,阿宁手记',
          '栖川科技报价邮件和排期表,2026-12-12',
          '和栖川许经理的电话记录,2026-12-13,阿宁手记',
          '南屿制造报价邮件,2026-12-10;官网和公开年报摘要',
          '内部成本测算表,2026-11 版;立项纪要,2026-11-20',
        ] },
      ],
    },
  ],
  footer: [
    '这是 overprint-design 的示范页。里面的公司、人名、价格和日期全是编的。',
    '整理者的建议都标了「整理者建议」,推出来的话都标了「推断」;没标的是原文或对方的话。',
  ],
};
