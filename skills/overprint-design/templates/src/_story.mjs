// 图例和示范页共用的一套虚构数据:一个小团队要做首批 100 台桌面主机,在三家代工厂里选一家。
// 公司、人名、价格全是编的。图例从这里取数,示范页也从这里取数,所以两边的数永远一致。
export const VENDORS = ['榆木电子', '栖川科技', '南屿制造'];
export const SHORT = ['榆木', '栖川', '南屿'];
export const PARTS = ['主板和芯片', '内存 64G', '外壳结构', '电源散热', '组装测试', '认证摊销'];
// 每台成本,美元,按 100 台报
export const QUOTE = {
  榆木: [1180, 420, 310, 150, 120, 60],
  栖川: [1240, 380, 360, 160, 140, 70],
  南屿: [1310, 450, 420, 170, 150, 90],
};
export const PRICE = 3500;                      // 目标售价
export const CUTS = [{ label: '毛利', pct: 28 }, { label: '渠道和支付', pct: 6 }, { label: '售后备机', pct: 3 }];
export const CEILING = PRICE * (100 - CUTS.reduce((a, c) => a + c.pct, 0)) / 100;   // 成本上限,由上面两行算出
export const total = name => QUOTE[name].reduce((a, b) => a + b, 0);
export const MOLD = 38000;                      // 榆木口头报的开模费,美元
export const BATCH = 100;
export const DEADLINE = '2027-03-20';           // 已定的首批交付日
export const TODAY = '2026-12-18';
