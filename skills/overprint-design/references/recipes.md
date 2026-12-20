# 图型配方

这份文件是 `scripts/build.mjs` 从图例库生成的,不要手改。每种图型给一份能直接改的例子:把数换成你的,
放进 `figures.json`(加上 `id` 和 `title`)。画法和比较见 `chart-choices.md`,效果见图例库 `demos/overprint-design/diagrams.html`。

一共 33 种图型:`stack` `overlay` `waterfall` `multiples` `lanes` `quadrant` `track` `decision` `threshold` `scorecard` `rulers` `radar` `profile` `margin` `exposure` `flow` `kpi` `bars` `dumbbell` `range` `tornado` `budget` `agenda` `converge` `stance` `riskmap` `line` `slope` `waffle` `hardness` `milestones` `options` `amortize`

## margin

余量尺:三家各超上限多少。图例 `money-margin`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`over` `under` `tightest` `tightestBy` `worst` `worstBy` `least` `leastBy` `roomiest`

```json
{
 "type": "margin",
 "unit": "美元",
 "words": {
  "under": "余",
  "over": "超"
 },
 "line": {
  "label": "成本上限 2,205"
 },
 "rows": [
  {
   "name": "榆木",
   "note": "报价 2,240",
   "value": 35
  },
  {
   "name": "栖川",
   "note": "报价 2,350",
   "value": 145
  },
  {
   "name": "南屿",
   "note": "报价 2,590",
   "value": 385
  }
 ]
}
```

## stack

三家报价拆开比。图例 `money-stack`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`totals` `lowest` `highest` `spread` `spreadPct` `over`

```json
{
 "type": "stack",
 "unit": "美元",
 "parts": [
  {
   "name": "主板和芯片"
  },
  {
   "name": "内存 64G"
  },
  {
   "name": "外壳结构"
  },
  {
   "name": "电源散热"
  },
  {
   "name": "组装测试"
  },
  {
   "name": "认证摊销"
  }
 ],
 "rows": [
  {
   "name": "榆木",
   "parts": [
    1180,
    420,
    310,
    150,
    120,
    60
   ]
  },
  {
   "name": "栖川",
   "parts": [
    1240,
    380,
    360,
    160,
    140,
    70
   ]
  },
  {
   "name": "南屿",
   "parts": [
    1310,
    450,
    420,
    170,
    150,
    90
   ]
  }
 ],
 "limit": {
  "value": 2205,
  "label": "成本上限"
 }
}
```

## overlay

叠印条:两家逐项叠着比。图例 `money-overlay`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`totalA` `totalB` `net` `aMore` `bMore` `biggest` `biggestDiff`

```json
{
 "type": "overlay",
 "unit": "美元",
 "a": {
  "name": "榆木"
 },
 "b": {
  "name": "栖川"
 },
 "items": [
  {
   "name": "主板和芯片",
   "a": 1180,
   "b": 1240
  },
  {
   "name": "内存 64G",
   "a": 420,
   "b": 380
  },
  {
   "name": "外壳结构",
   "a": 310,
   "b": 360
  },
  {
   "name": "电源散热",
   "a": 150,
   "b": 160
  },
  {
   "name": "组装测试",
   "a": 120,
   "b": 140
  },
  {
   "name": "认证摊销",
   "a": 60,
   "b": 70
  }
 ]
}
```

## budget

从售价倒推成本上限。图例 `money-budget`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`ceiling` `gap` `gapPct` `cutSum`

```json
{
 "type": "budget",
 "unit": "美元",
 "price": 3500,
 "priceLabel": "目标售价",
 "cuts": [
  {
   "label": "毛利",
   "pct": 28
  },
  {
   "label": "渠道和支付",
   "pct": 6
  },
  {
   "label": "售后备机",
   "pct": 3
  }
 ],
 "current": {
  "label": "榆木报价",
  "value": 2240
 }
}
```

## waterfall

口头说的几笔,加到每台上。图例 `money-waterfall`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`end` `change` `changePct` `over`

```json
{
 "type": "waterfall",
 "unit": "美元 / 台",
 "base": 2000,
 "start": {
  "label": "榆木现在的数",
  "value": 2240
 },
 "steps": [
  {
   "label": "开模费摊到 100 台",
   "delta": 380,
   "soft": true
  },
  {
   "label": "自己的外壳比公模贵",
   "delta": 45,
   "soft": true
  },
  {
   "label": "蓝牙沿用现成认证",
   "delta": -40,
   "soft": true
  }
 ],
 "end": {
  "label": "首批就开模,每台",
  "ink": "b"
 },
 "limit": {
  "value": 2205,
  "label": "成本上限"
 }
}
```

## hardness

这笔账有多硬。图例 `money-hardness`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`total` `hardPct` `softPct` `softest` `softestValue` `by` `hard` `soft` `rows`

```json
{
 "type": "hardness",
 "rows": [
  {
   "name": "主板和芯片",
   "value": 1180,
   "src": "written"
  },
  {
   "name": "内存 64G",
   "value": 420,
   "src": "oral"
  },
  {
   "name": "外壳结构",
   "value": 310,
   "src": "old"
  },
  {
   "name": "电源散热",
   "value": 150,
   "src": "retail"
  },
  {
   "name": "组装测试",
   "value": 120,
   "src": "written"
  },
  {
   "name": "认证摊销",
   "value": 60,
   "src": "derived"
  }
 ]
}
```

## tornado

最弱的一步:哪个数一变,结论就变。图例 `money-tornado`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`order` `widest` `widestSpan` `crossing`

```json
{
 "type": "tornado",
 "base": 2240,
 "baseLabel": "榆木现在",
 "flip": {
  "value": 2350,
  "label": "高过这条线就不如栖川"
 },
 "rows": [
  {
   "name": "外壳结构",
   "sub": "旧估算,没人报过",
   "lo": 2200,
   "hi": 2390
  },
  {
   "name": "内存 64G",
   "sub": "口头报,锁价到 1 月",
   "lo": 2210,
   "hi": 2330
  },
  {
   "name": "认证摊销",
   "sub": "推算",
   "lo": 2220,
   "hi": 2300
  },
  {
   "name": "组装测试",
   "sub": "书面",
   "lo": 2230,
   "hi": 2255
  }
 ]
}
```

## threshold

换结论的线在哪。图例 `money-threshold`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`zone` `nearest` `distance` `distancePct`

```json
{
 "type": "threshold",
 "label": "榆木的每台报价",
 "unit": "美元",
 "min": 2000,
 "max": 2600,
 "now": {
  "value": 2240,
  "label": "现在"
 },
 "zones": [
  {
   "to": 2205,
   "label": "直接签"
  },
  {
   "to": 2350,
   "label": "选榆木,继续压价"
  },
  {
   "label": "改选栖川"
  }
 ],
 "note": "左边那条线是成本上限,右边那条线是栖川的报价。"
}
```

## amortize

开模费摊到每台是多少。图例 `money-amortize`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`per` `at` `fixed`

```json
{
 "type": "amortize",
 "unit": "美元 / 台",
 "fixed": 38000,
 "qty": [
  100,
  300,
  1000,
  3000
 ],
 "at": 100,
 "atNote": "首批"
}
```

## range

三家的报价区间和上限。图例 `money-range`(`templates/src/10-money.mjs`)。

算出来给图注用的数(facts):`under` `straddle`

```json
{
 "type": "range",
 "unit": "美元",
 "min": 2000,
 "limit": {
  "value": 2205,
  "label": "成本上限"
 },
 "rows": [
  {
   "name": "榆木",
   "lo": 2150,
   "hi": 2330,
   "mark": 2240
  },
  {
   "name": "栖川",
   "lo": 2290,
   "hi": 2420,
   "mark": 2350,
   "ink": "k2"
  },
  {
   "name": "南屿",
   "lo": 2520,
   "hi": 2650,
   "mark": 2590,
   "ink": "b2"
  }
 ]
}
```

## scorecard

硬要求 × 三家。图例 `compare-scorecard`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`tally` `mustFail` `cols` `clean` `rows` `must` `allFirst` `noneFirst`

```json
{
 "type": "scorecard",
 "cols": [
  "榆木",
  "栖川",
  "南屿"
 ],
 "rows": [
  {
   "name": "100 台的小单肯接",
   "must": true,
   "cells": [
    "fit",
    "check",
    "no"
   ]
  },
  {
   "name": "板子和 BIOS 我们能改",
   "must": true,
   "cells": [
    "check",
    "fit",
    "unfit"
   ]
  },
  {
   "name": "3 月 20 日前交货",
   "must": true,
   "cells": [
    "fit",
    "fit",
    "fit"
   ]
  },
  {
   "name": "每台不超过成本上限",
   "must": true,
   "cells": [
    "unfit",
    "unfit",
    "no"
   ]
  },
  {
   "name": "外壳图纸和模具归我们",
   "must": true,
   "cells": [
    "fit",
    "check",
    "fit"
   ]
  },
  {
   "name": "海外售后能换机",
   "must": false,
   "cells": [
    "check",
    "fit",
    "fit"
   ]
  },
  {
   "name": "有现成的无线认证",
   "must": false,
   "cells": [
    "fit",
    "fit",
    "check"
   ]
  },
  {
   "name": "自己不做同类产品",
   "must": false,
   "cells": [
    "fit",
    "unfit",
    "unfit"
   ]
  }
 ],
 "pick": 0
}
```

## rulers

平行尺:线一交叉就是取舍。图例 `compare-rulers`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`lead` `leader` `dims`

```json
{
 "type": "rulers",
 "vendors": [
  {
   "name": "榆木"
  },
  {
   "name": "栖川"
  },
  {
   "name": "南屿"
  }
 ],
 "dims": [
  {
   "name": "每台报价",
   "values": [
    0.86,
    0.66,
    0.22
   ],
   "raw": [
    "2,240",
    "2,350",
    "2,590"
   ]
  },
  {
   "name": "交期",
   "values": [
    0.3,
    0.78,
    0.7
   ],
   "raw": [
    "11 周",
    "7 周",
    "8 周"
   ]
  },
  {
   "name": "做工",
   "values": [
    0.45,
    0.6,
    0.9
   ],
   "raw": [
    "5 分",
    "6 分",
    "9 分"
   ]
  },
  {
   "name": "肯改多少",
   "values": [
    0.8,
    0.62,
    0.25
   ],
   "raw": [
    "可开模",
    "可改板",
    "只换色"
   ]
  },
  {
   "name": "起订量",
   "values": [
    0.9,
    0.55,
    0.15
   ],
   "raw": [
    "100 台",
    "300 台",
    "1,000 台"
   ]
  }
 ]
}
```

## radar

叠印雷达:两家的本事叠起来看。图例 `compare-radar`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`aLead` `bLead` `same`

```json
{
 "type": "radar",
 "max": 5,
 "axes": [
  "结构开模",
  "主板定制",
  "BIOS 维护",
  "量产品控",
  "认证经验",
  "海外售后"
 ],
 "a": {
  "name": "榆木",
  "values": [
   5,
   3,
   2,
   3,
   4,
   2
  ]
 },
 "b": {
  "name": "南屿",
  "values": [
   2,
   4,
   4,
   5,
   3,
   5
  ]
 }
}
```

## multiples

三家并排,同一把尺。图例 `compare-multiples`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`max` `wins`

```json
{
 "type": "multiples",
 "unit": "周",
 "cats": [
  "打样",
  "开模",
  "试产",
  "认证",
  "量产交付"
 ],
 "panels": [
  {
   "name": "榆木",
   "sub": "合计 21 周",
   "values": [
    2,
    11,
    3,
    3,
    2
   ]
  },
  {
   "name": "栖川",
   "sub": "合计 14 周",
   "values": [
    2,
    5,
    2,
    3,
    2
   ]
  },
  {
   "name": "南屿",
   "sub": "认证没报",
   "values": [
    3,
    6,
    2,
    null,
    2
   ]
  }
 ]
}
```

## dumbbell

已有的和新听到的,差在哪。图例 `compare-dumbbell`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`diffs` `total` `worse`

```json
{
 "type": "dumbbell",
 "unit": "周",
 "aLabel": "计划里写的",
 "bLabel": "榆木会上说的",
 "rows": [
  {
   "name": "外观冻结到开模完成",
   "a": 8,
   "b": 11
  },
  {
   "name": "试产",
   "a": 3,
   "b": 3
  },
  {
   "name": "认证",
   "a": 4,
   "b": 3
  },
  {
   "name": "量产到交付",
   "a": 2,
   "b": 2
  }
 ]
}
```

## slope

第一次报价到第二次报价。图例 `compare-slope`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`diffs` `up`

```json
{
 "type": "slope",
 "w": 720,
 "left": "11 月报价",
 "right": "12 月报价",
 "rows": [
  {
   "name": "榆木",
   "a": 2310,
   "b": 2240
  },
  {
   "name": "栖川",
   "a": 2350,
   "b": 2350
  },
  {
   "name": "南屿",
   "a": 2540,
   "b": 2590
  }
 ]
}
```

## options

四个方案,含「先不做」。图例 `compare-options`(`templates/src/20-compare.mjs`)。

算出来给图注用的数(facts):`pick` `count` `irreversible`

```json
{
 "type": "options",
 "options": [
  {
   "name": "榆木做主力,首批用公模",
   "pick": true,
   "gain": "价格最低,3 月能交",
   "cost": "每台约 2,240 美元;第二批再开模",
   "risk": "首批外观和别家机器撞脸",
   "reversible": 2
  },
  {
   "name": "榆木做主力,首批就开模",
   "gain": "外观一步到位",
   "cost": "另加 38,000 美元;晚 3 周",
   "risk": "错过 3 月 20 日",
   "reversible": 0
  },
  {
   "name": "改选栖川",
   "gain": "交期最稳",
   "cost": "每台多 110 美元;起订 300 台",
   "risk": "它自己也做同类机器",
   "reversible": 1
  },
  {
   "name": "维持现状,先不签",
   "tag": "对照",
   "gain": "多等一轮报价",
   "cost": "每等一周,交付晚一周",
   "risk": "内存锁价 1 月到期",
   "reversible": 3
  }
 ]
}
```

## profile

公司画像:一家肯接小单的工厂。图例 `company-profile-factory`(`templates/src/30-company.mjs`)。

算出来给图注用的数(facts):`total` `backed` `backedPct` `bySrc` `claims` `verified` `gaps` `capOk` `capSelf` `caps` `highRisks` `age`

```json
{
 "type": "profile",
 "name": "榆木电子",
 "kind": "代工厂 · 2011 年成立",
 "now": 2026,
 "verdict": "能用,但月产能和 BIOS 两件事只有它自己的话",
 "line": "三家里最像工厂:自己没有品牌,给两个海外牌子做整机。肯接小单,肯开模,慢。",
 "pos": {
  "stops": [
   "工厂",
   "方案商",
   "品牌"
  ],
  "at": 0.12,
  "note": "查到两份给别的牌子供货的报关记录;没查到它用自己的牌子卖过东西。"
 },
 "reg": [
  {
   "k": "成立",
   "v": "2011 年",
   "src": "third"
  },
  {
   "k": "注册资本",
   "v": "3,000 万元,实缴 1,200 万",
   "src": "third"
  },
  {
   "k": "股东",
   "v": "两个自然人,十年没变过",
   "src": "third"
  },
  {
   "k": "涉诉",
   "v": "近三年 2 起,都是货款纠纷,已结",
   "src": "third"
  },
  {
   "k": "资质",
   "v": "「质量体系证书在有效期内」",
   "src": "self"
  }
 ],
 "scale": [
  {
   "label": "员工",
   "claim": 1200,
   "found": 860,
   "unit": "人",
   "src": "查到的数是去年的社保参保人数"
  },
  {
   "label": "月产能",
   "claim": 30000,
   "found": null,
   "unit": "台",
   "src": "只有会上的口头数"
  },
  {
   "label": "年营收",
   "claim": 4.5,
   "found": 3.1,
   "unit": "亿元",
   "digits": 1,
   "src": "查到的数来自公开的年报摘要"
  }
 ],
 "plant": [
  {
   "k": "厂区",
   "v": "两处,老厂区自有,新厂区租的",
   "src": "third"
  },
  {
   "k": "产线",
   "v": "4 条组装线,当天开了 3 条",
   "src": "ours"
  },
  {
   "k": "模具",
   "v": "自己的模具车间,6 台加工中心",
   "src": "ours"
  },
  {
   "k": "老化房",
   "v": "能同时放约 400 台",
   "src": "ours"
  },
  {
   "k": "良率",
   "v": "「直通率九成六」",
   "src": "self"
  }
 ],
 "caps": [
  {
   "name": "结构设计和开模",
   "src": "ours"
  },
  {
   "name": "整机组装和老化测试",
   "src": "ours"
  },
  {
   "name": "主板改版",
   "src": "self"
  },
  {
   "name": "BIOS 源码维护",
   "src": "none"
  },
  {
   "name": "海外售后网点",
   "src": "none"
  }
 ],
 "clients": [
  {
   "name": "给两个海外品牌做迷你主机,有报关记录",
   "src": "third"
  },
  {
   "name": "「给一家上市公司做过工控机」",
   "src": "self"
  },
  {
   "name": "小客户不少:当天线上有一单只有 200 台",
   "src": "ours"
  }
 ],
 "risks": [
  {
   "name": "BIOS 靠外面的方案商,改一次要排队",
   "level": "high",
   "src": "self"
  },
  {
   "name": "开模周期比它说的长过一次",
   "level": "mid",
   "src": "infer"
  },
  {
   "name": "新厂区是租的,租约哪年到期没问到",
   "level": "low",
   "src": "infer"
  }
 ],
 "years": [
  {
   "y": 2011,
   "label": "成立"
  },
  {
   "y": 2016,
   "label": "建自己的模具车间"
  },
  {
   "y": 2021,
   "label": "开始做迷你主机"
  },
  {
   "y": 2025,
   "label": "第二个厂区投产",
   "ink": "a"
  }
 ]
}
```

## lanes

排期泳道:哪家赶得上。图例 `time-lanes`(`templates/src/40-time.mjs`)。

算出来给图注用的数(facts):`slips` `late` `worst`

```json
{
 "type": "lanes",
 "start": "2026-12-14",
 "end": "2027-04-12",
 "tickDays": 14,
 "today": "2026-12-18",
 "deadline": {
  "at": "2027-03-20",
  "label": "已定的交付日"
 },
 "lanes": [
  {
   "name": "我们",
   "track": false,
   "bars": [
    {
     "from": "2026-12-14",
     "to": "2027-01-08",
     "label": "",
     "ink": "k3"
    }
   ],
   "marks": [
    {
     "at": "2026-12-22",
     "label": "定供应商",
     "ink": "k"
    },
    {
     "at": "2027-01-08",
     "label": "外观冻结",
     "ink": "k"
    }
   ]
  },
  {
   "name": "榆木 · 开模",
   "bars": [
    {
     "from": "2027-01-08",
     "to": "2027-03-26",
     "label": "开模 11 周"
    },
    {
     "from": "2027-03-26",
     "to": "2027-04-09",
     "label": "试产和交付"
    }
   ]
  },
  {
   "name": "榆木 · 公模",
   "bars": [
    {
     "from": "2027-01-08",
     "to": "2027-02-12",
     "label": "改配色 5 周"
    },
    {
     "from": "2027-02-12",
     "to": "2027-03-12",
     "label": "试产和交付"
    }
   ]
  },
  {
   "name": "栖川",
   "bars": [
    {
     "from": "2027-01-08",
     "to": "2027-02-26",
     "label": "改板 7 周"
    },
    {
     "from": "2027-02-26",
     "to": "2027-03-19",
     "label": "试产和交付"
    }
   ]
  }
 ]
}
```

## milestones

接下来的几个日子。图例 `time-milestones`(`templates/src/40-time.mjs`)。

算出来给图注用的数(facts):`days` `left`

```json
{
 "type": "milestones",
 "start": "2026-12-14",
 "end": "2027-03-24",
 "today": "2026-12-18",
 "marks": [
  {
   "at": "2026-12-22",
   "label": "定供应商",
   "ink": "b"
  },
  {
   "at": "2027-01-08",
   "label": "外观冻结"
  },
  {
   "at": "2027-01-31",
   "label": "内存锁价到期",
   "ink": "b"
  },
  {
   "at": "2027-02-12",
   "label": "首批试产"
  },
  {
   "at": "2027-03-20",
   "label": "交付 100 台",
   "ink": "a"
  }
 ]
}
```

## agenda

58 分钟的会,时间去哪了。图例 `time-agenda`(`templates/src/40-time.mjs`)。

算出来给图注用的数(facts):`total` `longest` `longestMin` `longestPct` `unsettledMin` `unsettledPct`

```json
{
 "type": "agenda",
 "items": [
  {
   "name": "外观走公模还是开模",
   "min": 21,
   "mark": "split"
  },
  {
   "name": "报价拆分",
   "min": 12,
   "mark": "consensus"
  },
  {
   "name": "内存锁价",
   "min": 6,
   "mark": "lean"
  },
  {
   "name": "交期",
   "min": 9,
   "mark": "consensus"
  },
  {
   "name": "认证谁做",
   "min": 7,
   "mark": "open"
  },
  {
   "name": "售后",
   "min": 3,
   "mark": "lean"
  }
 ]
}
```

## line

内存报价这四个月怎么走的。图例 `time-line`(`templates/src/40-time.mjs`)。

算出来给图注用的数(facts):`last` `change`

```json
{
 "type": "line",
 "unit": "美元 / 套(64G)",
 "min": 300,
 "x": [
  "9 月",
  "10 月",
  "11 月",
  "12 月"
 ],
 "series": [
  {
   "name": "榆木",
   "values": [
    365,
    380,
    405,
    420
   ]
  },
  {
   "name": "栖川",
   "values": [
    360,
    362,
    371,
    380
   ],
   "ink": "b"
  },
  {
   "name": "零售标价",
   "values": [
    410,
    425,
    450,
    470
   ],
   "ink": "k",
   "dash": true
  }
 ]
}
```

## track

道岔图:从推荐到定,要过的门和可能的岔路。图例 `decide-track`(`templates/src/50-decide.mjs`)。

算出来给图注用的数(facts):`gates` `passed` `left` `switches`

```json
{
 "type": "track",
 "w": 1040,
 "from": "推荐:榆木做主力",
 "fromSub": "首批用公模",
 "to": "定",
 "toSub": "签首批 100 台",
 "steps": [
  {
   "gate": "报价按六项拆开",
   "pass": "三家都给了书面的",
   "status": "done",
   "by": "12-16 收齐"
  },
  {
   "gate": "榆木把报价补全",
   "pass": "六项都有数,合计不超过 2,240",
   "status": "doing",
   "by": "阿宁 · 12-19"
  },
  {
   "if": "补全后高过栖川",
   "then": "改选栖川,起订量再谈"
  },
  {
   "gate": "看量产机",
   "pass": "做工不低于桌上那台对照机",
   "status": "todo",
   "by": "老贺 · 12-20"
  },
  {
   "if": "BIOS 不给源码也不签维护",
   "then": "找第三方方案商,每台加约 15 美元"
  },
  {
   "gate": "模具归属写进合同",
   "pass": "合同正文里有这一条",
   "status": "todo",
   "by": "没人认领 · 签约前"
  }
 ]
}
```

## decision

判断链(常规画法,留作对照)。图例 `decide-chain`(`templates/src/50-decide.mjs`)。

算出来给图注用的数(facts):`checks`

```json
{
 "type": "decision",
 "start": "推荐:榆木做主力",
 "startSub": "首批用公模",
 "end": "维持推荐,签首批 100 台",
 "checks": [
  {
   "if": "书面报价高过栖川的 2,350 美元",
   "then": "改选栖川,起订量再谈"
  },
  {
   "if": "BIOS 不肯给源码,也不肯签维护条款",
   "then": "找第三方方案商,每台加约 15 美元"
  },
  {
   "if": "量产机做工明显不如样机",
   "then": "首批降到 50 台,先验一轮"
  }
 ]
}
```

## quadrant

定位:谁落在我们要的那一格。图例 `decide-quadrant`(`templates/src/50-decide.mjs`)。

算出来给图注用的数(facts):`inSweet`

```json
{
 "type": "quadrant",
 "sweet": "tr",
 "x": {
  "label": "肯为我们改多少",
  "lo": "只换色",
  "hi": "肯开模改板"
 },
 "y": {
  "label": "肯接多小的单",
  "lo": "1,000 台起",
  "hi": "100 台就接"
 },
 "quads": {
  "tl": "接小单,但改不动",
  "tr": "接小单,也肯改",
  "bl": "不接小单,也改不动",
  "br": "肯改,但要订得多"
 },
 "points": [
  {
   "name": "榆木",
   "x": 0.8,
   "y": 0.86,
   "ink": "a",
   "note": "100 台起,慢:开模 11 周"
  },
  {
   "name": "栖川",
   "x": 0.62,
   "y": 0.4,
   "ink": "k",
   "note": "300 台起,板子是自己的"
  },
  {
   "name": "南屿",
   "x": 0.16,
   "y": 0.1,
   "ink": "bi",
   "note": "1,000 台起,做工最好"
  },
  {
   "name": "公模现货",
   "x": 0.1,
   "y": 0.72,
   "ink": "n",
   "note": "对照:直接买现成的"
  }
 ]
}
```

## exposure

风险折成钱:出事的话每台多花多少。图例 `decide-exposure`(`templates/src/50-decide.mjs`)。

算出来给图注用的数(facts):`likely` `likelyPct` `top` `eats`

```json
{
 "type": "exposure",
 "unit": "美元 / 台",
 "margin": {
  "value": 945.0000000000001,
  "label": "每台毛利"
 },
 "risks": [
  {
   "name": "改配色打样返工",
   "cost": 95,
   "p": "mid"
  },
  {
   "name": "内存锁价到期后涨价",
   "cost": 60,
   "p": "high"
  },
  {
   "name": "无线认证要重做",
   "cost": 120,
   "p": "low"
  },
  {
   "name": "关税按高税率算",
   "cost": 210,
   "p": "mid"
  },
  {
   "name": "首批返修率高于备机比例",
   "cost": 45,
   "p": "mid"
  }
 ]
}
```

## riskmap

风险九宫格(常规画法,留作对照)。图例 `decide-riskmap`(`templates/src/50-decide.mjs`)。

算出来给图注用的数(facts):`high` `total`

```json
{
 "type": "riskmap",
 "risks": [
  {
   "name": "开模拖期,首批晚到",
   "p": 2,
   "i": 3
  },
  {
   "name": "内存锁价到期后涨价",
   "p": 3,
   "i": 2
  },
  {
   "name": "无线认证要重做",
   "p": 1,
   "i": 3
  },
  {
   "name": "关税按高税率算",
   "p": 2,
   "i": 3
  },
  {
   "name": "首批返修率高于备机比例",
   "p": 2,
   "i": 1
  }
 ]
}
```

## converge

两股线:一场会上,两边怎么靠拢的。图例 `talk-converge`(`templates/src/60-talk.mjs`)。

算出来给图注用的数(facts):`tally` `moved` `total`

```json
{
 "type": "converge",
 "left": "我们",
 "right": "榆木",
 "rows": [
  {
   "topic": "报价怎么拆",
   "start": 1,
   "end": 0,
   "mark": "consensus",
   "note": "按六项拆开报"
  },
  {
   "topic": "交期",
   "start": 1,
   "end": 0,
   "mark": "consensus",
   "note": "用公模,3 月 12 日前"
  },
  {
   "topic": "内存",
   "start": 2,
   "end": 1,
   "mark": "lean",
   "note": "我们提锁价,对方没反对"
  },
  {
   "topic": "售后",
   "start": 1,
   "end": 1,
   "mark": "lean",
   "note": "对方提换机不修,我们没反对"
  },
  {
   "topic": "外观",
   "start": 2,
   "end": 2,
   "mark": "split",
   "note": "我们要开模,对方劝用公模"
  },
  {
   "topic": "认证",
   "start": 1,
   "end": 1,
   "mark": "open",
   "note": "都不确定要不要重做"
  }
 ]
}
```

## stance

谁主张什么。图例 `talk-stance`(`templates/src/60-talk.mjs`)。

算出来给图注用的数(facts):`tally` `rows`

```json
{
 "type": "stance",
 "left": "我们",
 "right": "榆木",
 "topicW": 84,
 "rows": [
  {
   "topic": "外观",
   "l": "首批就开模,外观要和别家不一样",
   "r": "先用公模改配色,省 38,000 美元和 3 周",
   "mark": "split"
  },
  {
   "topic": "内存",
   "l": "现在就锁价,锁到首批出货",
   "r": "可以锁到 1 月底,之后跟市价",
   "mark": "lean"
  },
  {
   "topic": "交期",
   "l": "3 月 20 日前要 100 台到手",
   "r": "用公模的话 3 月 12 日能交",
   "mark": "consensus"
  },
  {
   "topic": "认证",
   "l": "蓝牙和 Wi-Fi 认证要重做吗",
   "r": "沿用模组的证,不用重做",
   "mark": "open"
  }
 ]
}
```

## waffle

这次问了多少,答上了多少。图例 `talk-waffle`(`templates/src/60-talk.mjs`)。

算出来给图注用的数(facts):`total` `shares`

```json
{
 "type": "waffle",
 "unit": " 个问题",
 "perRow": 12,
 "groups": [
  {
   "label": "答了,有书面或原文",
   "n": 9,
   "ink": "k"
  },
  {
   "label": "答了,只是口头",
   "n": 7,
   "ink": "a"
  },
  {
   "label": "答得含糊,要再问",
   "n": 4,
   "ink": "b3"
  },
  {
   "label": "没问到",
   "n": 4,
   "ink": "n"
  }
 ]
}
```

## flow

谁留什么,交出去什么。图例 `rel-keep`(`templates/src/70-relation.mjs`)。

算出来给图注用的数(facts):`nodes` `links`

```json
{
 "type": "flow",
 "nodeW": 230,
 "gapX": 70,
 "heads": [
  "留在我们手里",
  "写进合同",
  "交给代工厂"
 ],
 "nodes": [
  {
   "id": "goal",
   "col": 0,
   "row": 0,
   "label": "目标和验收标准",
   "sub": "做成什么样算合格",
   "ink": "a3"
  },
  {
   "id": "price",
   "col": 0,
   "row": 1,
   "label": "价格红线",
   "sub": "每台成本上限",
   "ink": "a3"
  },
  {
   "id": "ip",
   "col": 0,
   "row": 2,
   "label": "外壳图纸和模具",
   "sub": "我们出钱,归我们",
   "ink": "a3"
  },
  {
   "id": "c1",
   "col": 1,
   "row": 0,
   "label": "验货后付尾款",
   "ink": "n"
  },
  {
   "id": "c2",
   "col": 1,
   "row": 1,
   "label": "报价按六项拆开",
   "ink": "n"
  },
  {
   "id": "c3",
   "col": 1,
   "row": 2,
   "label": "模具归属和独家范围",
   "ink": "n"
  },
  {
   "id": "v1",
   "col": 2,
   "row": 0,
   "label": "组装和老化测试",
   "ink": "b3"
  },
  {
   "id": "v2",
   "col": 2,
   "row": 1,
   "label": "备料和排产",
   "ink": "b3"
  },
  {
   "id": "v3",
   "col": 2,
   "row": 2,
   "label": "开模和试产",
   "ink": "b3"
  }
 ],
 "links": [
  {
   "from": "goal",
   "to": "c1"
  },
  {
   "from": "c1",
   "to": "v1"
  },
  {
   "from": "price",
   "to": "c2"
  },
  {
   "from": "c2",
   "to": "v2"
  },
  {
   "from": "ip",
   "to": "c3"
  },
  {
   "from": "c3",
   "to": "v3"
  }
 ]
}
```

## kpi

大数字:一排最多五个。图例 `rel-kpi`(`templates/src/70-relation.mjs`)。

算出来给图注用的数(facts):无

```json
{
 "type": "kpi",
 "items": [
  {
   "value": 2240,
   "unit": "美元",
   "label": "榆木每台报价",
   "note": "三家最低",
   "ink": "a"
  },
  {
   "value": 35,
   "unit": "美元",
   "label": "比成本上限高",
   "note": "谈价要抹掉的数",
   "ink": "b"
  },
  {
   "value": 380,
   "unit": "美元",
   "label": "开模费摊到每台",
   "note": "按首批 100 台",
   "ink": "b"
  },
  {
   "value": 11,
   "unit": "周",
   "label": "开模要多久",
   "note": "计划里写的是 8 周"
  },
  {
   "value": 3,
   "unit": "道",
   "label": "定之前要过的门",
   "note": "已过 1 道",
   "ink": "ab"
  }
 ]
}
```

## 图例库里还没有例子的图型

`bars`:字段看 `assets/plate.js` 里同名函数上面的注释。
