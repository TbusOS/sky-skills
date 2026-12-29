// 帧时间:拖动时跟不跟手,静止时页面卡不卡
//
//   拖动  上限 33 ms。这时引擎用半分辨率、每个像素一条光线加降噪,手感就看这个数
//   静止  上限 60 ms。全分辨率追一遍(可能分成几条横带,一帧画一条)。超过 60 引擎该自己再分,
//         还超就是没分住,翻页、点按钮会发涩。它只影响多久变干净,不影响能不能看
//
// 2026-12-30 换成路径追踪之前只量静止、上限 40 ms,那是旧引擎一次采样的耗时,两者不能直接比。
// 用法: node check_perf.mjs <页面.html> [拖动上限] [静止上限]
import {open, SOFTWARE_GL, ANGLE} from './_launch.mjs';
const file = process.argv[2], LD = Number(process.argv[3] || 33), LS = Number(process.argv[4] || 60);
if(!file){ console.error('用法: node check_perf.mjs <页面.html> [拖动毫秒上限] [静止毫秒上限]'); process.exit(2); }
const {browser, page} = await open(file);
const n = (await page.evaluate(()=>window.__hw3d.caps())).stations || 1;
const mean = drag => page.evaluate(drag=>new Promise(res=>{
  const t=[]; let last=performance.now();
  const step=()=>{ const now=performance.now(); t.push(now-last); last=now;
    if(drag){ cam.az+=0.004; reset(); }                    // 等于用手在拖
    if(t.length<60) requestAnimationFrame(step); else res(t.reduce((a,b)=>a+b,0)/t.length); };   // 取平均:显卡忙时帧是一长几短地来,中位数会漏掉长的那帧
  requestAnimationFrame(step); }), drag);
let bad=0; const rows=[];
for(let i=0;i<n;i++){
  await page.evaluate(k=>{ window.__hw3d.go(k,true); window.__hw3d.setSpp(100000); }, i); await page.waitForTimeout(1600);
  const s = await mean(false), d = await mean(true), x = d>LD || s>LS; if(x) bad++;
  rows.push(`站 ${String(i+1).padStart(2,'0')}  拖动 ${d.toFixed(1)} ms  静止 ${s.toFixed(1)} ms  ${x?'✗':'✓'}`);
}
const px = await page.evaluate(()=>`${W}×${H}`); await browser.close();
console.log(rows.join('\n')); console.log(`画布 ${px},上限:拖动 ${LD} ms,静止 ${LS} ms`);
if(SOFTWARE_GL){ console.log(`软件渲染(ANGLE ${ANGLE})不判上限:量的是 CPU,不是显卡。要判就在 macOS 上跑,或加 HW3D_ANGLE=gl / vulkan。`); process.exit(0); }
console.log(bad ? `不通过:${bad} 站超了` : '通过'); process.exit(bad?1:0);
