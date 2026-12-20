// 会议纪要示范页的图:取图例库里的四张。
import money from '../../src/10-money.mjs';
import time from '../../src/40-time.mjs';
import talk from '../../src/60-talk.mjs';

const all = [...money, ...time, ...talk];
const pick = (id, title) => {
  const f = all.find(x => x.id === id);
  if (!f) throw new Error('图例库里没有 ' + id);
  return { id, title: title === false ? '' : title || f.title.zh, spec: f.spec, desc: x => f.desc(x).zh };
};

export default [
  pick('time-agenda', f => `花时间最多的那件事,恰恰没谈拢`),
  pick('talk-converge', '两条线并成一条,才算谈拢'),
  pick('money-amortize', '模具费几乎全压在前 100 台上'),
  pick('time-milestones', '会后要盯的几个日子'),
];
