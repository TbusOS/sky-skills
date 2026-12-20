// 示范页用的图:直接取图例库里的那几张(同一份虚构数据),只改标题。
// 真实页面里这个文件就是一个数组:[{ id, title, type, …图型的数据 }],不写颜色和坐标。
import money from '../../src/10-money.mjs';
import compare from '../../src/20-compare.mjs';
import company from '../../src/30-company.mjs';
import time from '../../src/40-time.mjs';
import decide from '../../src/50-decide.mjs';
import talk from '../../src/60-talk.mjs';

const all = [...money, ...compare, ...company, ...time, ...decide, ...talk];
const pick = (id, title) => {
  const f = all.find(x => x.id === id);
  if (!f) throw new Error('图例库里没有 ' + id);
  return { id, title: title === false ? '' : title || f.title.zh, spec: f.spec, desc: x => f.desc(x).zh };   // title 可以是字符串,也可以是拿 facts 写标题的函数
};

const n = v => Math.round(v).toLocaleString('en-US');
// 图的标题写结论。带数的标题是函数:拿图自己算出来的数来写
export default [
  pick('decide-quadrant', f => `落进我们要的那一格的,只有${f.inSweet.join('和')}`),
  pick('compare-scorecard', f => `没有一家 ${f.must} 条必须项全过`),
  pick('compare-rulers', f => `${f.leader}在 ${f.dims} 项里有 ${Math.max(...f.lead)} 项最好,代价是交期和做工`),
  pick('money-margin', f => `三家都过线,${f.least}只超 ${n(f.leastBy)} 美元`),
  pick('money-stack', '拆开看,差得最多的是主板和外壳'),
  pick('money-overlay', '榆木和栖川逐项叠着比:紫色是两家都要花的'),
  pick('money-budget', '从售价倒推,成本最多能花多少'),
  pick('money-hardness', f => `榆木这笔账 ${f.rows} 个数,只有 ${f.hard} 个是书面的`),
  pick('money-tornado', '一次只动一项的话,只有外壳能让结论翻过来'),
  pick('money-waterfall', f => `首批就开模的话,每台要 ${n(f.end)} 美元`),
  pick('company-profile-factory', false),
  pick('company-profile-brand', false),
  pick('time-margin', f => `只有「${f.worst}」过线,晚 ${f.worstBy} 天`),
  pick('time-lanes', '我们的节点,和三种交付方案的排期'),
  pick('decide-track', f => `签之前还有 ${f.gates - f.passed} 道验证没过,路上有 ${f.switches} 个岔口`),
  pick('decide-exposure', f => `容易出事的几条要是都发生,吃掉每台毛利的 ${f.likelyPct}%`),
  pick('talk-stance', f => `和榆木谈的 ${f.rows} 件事,当场说定的只有 ${f.tally.consensus} 件`),
];
