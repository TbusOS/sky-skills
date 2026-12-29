// hw3d-flow · 数据流的画法:数据有形状、按拍走、可以暂停单步
//
// 页面每帧往 FLOW.list 里放发光的小块(渲染在 hw3d.js 的 renderFlow 里):
//   {p 位置, s 尺寸, c 颜色, me 亮度, yaw 转角, orb: 0 方块 / 1 光点 / 2 竖着的圆柱}
// 引擎把相邻的光块并成最多 24 盏灯,照亮旁边的铜和板子 —— 数据看着是「在那个地方」,不是贴上去的。
const FLOW={ list:[], on:0, live:{}, light:1 };
const FC={ cmd:[1.0,0.52,0.13], data:[0.07,0.50,1.0], px:[1.0,0.32,0.72] };
const at=(w,x,y,z)=>[w[0]+x, w[1]+y, w[2]+z];
// —— 几何小工具 ——
const V=(a,b,t)=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
const dist3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function pathAt(pts,u){
  u=Math.max(0,Math.min(0.99999,u));
  let L=0; const seg=[]; for(let i=0;i<pts.length-1;i++){ const d=dist3(pts[i],pts[i+1]); seg.push(d); L+=d; }
  let s=u*L;
  for(let i=0;i<seg.length;i++){ if(s<=seg[i]) return V(pts[i],pts[i+1],seg[i]>0?s/seg[i]:0); s-=seg[i]; }
  return pts[pts.length-1].slice();
}
const pulse=(T,period,ph)=>0.5+0.5*Math.sin((T/period+(ph||0))*6.2831853);
function glow(p,scl,col,inten){ FLOW.list.push({p, s:scl, c:col, me:inten, orb:0}); }
function packets(T,pts,n,period,col,size,ph){
  for(let i=0;i<n;i++){ const u=((T/period)+i/n+(ph||0))%1;
    FLOW.list.push({p:pathAt(pts,u), s:[size,size,size], c:col, me:3.0, orb:1}); }
}
function ribbon(pts,col,inten,w){
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i], b=pts[i+1]; const dx=b[0]-a[0], dz=b[2]-a[2]; const len=Math.hypot(dx,dz);
    if(len<1e-3) continue;
    FLOW.list.push({p:V(a,b,0.5), s:[len,0.06,w], c:col, me:inten, yaw:Math.atan2(dz,dx), orb:0});
  }
}
// ---------- 全局时钟:数据按"拍"走,可暂停 / 单步 / 调速 ----------
const CLK={ t:0, speed:1.0, playing:true, last:0, tps:1.4 };   // tps = 每秒几拍
function clockStep(now){
  if(!CLK.last) CLK.last=now;
  if(CLK.playing) CLK.t += (now-CLK.last)/1000*CLK.tps*CLK.speed;
  CLK.last=now;
}
const tick =()=>Math.floor(CLK.t);
const phase=()=>CLK.t-Math.floor(CLK.t);
const h1=(a,b,c)=>{ const x=Math.sin(a*12.9898+b*78.233+(c||0)*37.719)*43758.5453; return x-Math.floor(x); };
const ease=(x)=>x<0.5?2*x*x:1-Math.pow(-2*x+2,2)/2;

// ---------- 数据对象原语(全部落到叠加层) ----------
// 平片(无圆角):通用"格子"
function pad(p,sx,sz,col,inten,yaw){ FLOW.list.push({p, s:[sx,0.02,sz], c:col, me:inten, yaw:yaw||0, orb:0, flat:1}); }
// 一行 n 位:亮 = 1,暗 = 0;dir 为行方向(弧度,0 = +x)
function wordRow(center,yaw,nbits,pitch,bitFn,col,inten,cellW){
  const dx=Math.cos(yaw), dz=-Math.sin(yaw);
  for(let i=0;i<nbits;i++){
    const o=(i-(nbits-1)/2)*pitch;
    const on=bitFn(i);
    pad([center[0]+dx*o, center[1], center[2]+dz*o], cellW||pitch*0.72, cellW?cellW*1.6:pitch*0.72*1.6, col, inten*(on?1.0:0.12), yaw+Math.PI/2);
  }
}
// n 根并行导线(xz 平面内,a→b,垂直方向等距展开)
function wires(a,b,n,spacing,col,inten,w){
  const dx=b[0]-a[0], dz=b[2]-a[2], len=Math.hypot(dx,dz); if(len<1e-3) return;
  const yaw=Math.atan2(dz,dx);
  const nx=-dz/len, nz=dx/len;            // 垂直单位向量
  for(let i=0;i<n;i++){
    const o=(i-(n-1)/2)*spacing;
    FLOW.list.push({p:[(a[0]+b[0])/2+nx*o,(a[1]+b[1])/2,(a[2]+b[2])/2+nz*o], s:[len,0.02,w||0.10], c:col, me:inten, yaw, orb:0, flat:1});
  }
}
// 沿导线束移动的一行位(u∈[0,1] 沿 a→b)
function wordOnWires(a,b,u,n,spacing,bitFn,col,inten){
  const p=V(a,b,u); const dx=b[0]-a[0], dz=b[2]-a[2], len=Math.hypot(dx,dz);
  const yaw=Math.atan2(dz,dx);
  wordRow(p, yaw+Math.PI/2, n, spacing, bitFn, col, inten, spacing*0.8);
  // 拖尾:身后几道横跨整束线的淡光。单帧截图里只有一行格子,看不出往哪走
  const g=Math.max(spacing*2.2,0.9);
  for(let k=1;k<=4 && len>1e-3;k++){ const uu=u-k*g/len; if(uu<=0) break;
    pad(V(a,b,uu), g*0.8, n*spacing, col, (inten||1)*0.16*Math.pow(0.55,k-1), yaw); }
}
// 一块(缓存行 / 矩阵 / 帧缓冲片)网格
function gridObj(center,yaw,cols,rows,cell,colFn,inten){
  const cy=Math.cos(yaw), sy=-Math.sin(yaw);
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
    const ox=(i-(cols-1)/2)*cell, oz=(j-(rows-1)/2)*cell;
    const c=colFn(i,j); if(!c) continue;
    pad([center[0]+ox*cy-oz*sy, center[1], center[2]+ox*sy+oz*cy], cell*0.9, cell*0.9, c.col||c, c.inten!=null?c.inten:inten, yaw);
  }
}
// 一张"卡"(命令 / 指令):底板 + 三条短线
function cardObj(p,yaw,col,inten,scale){
  const s=scale||1;
  pad(p,3.0*s,2.0*s,col,inten*0.35,yaw);
  const cy=Math.cos(yaw), sy=-Math.sin(yaw);
  for(let k=0;k<3;k++){ const oz=(k-1)*0.55*s, ox=-0.2*s;
    pad([p[0]+ox*cy-oz*sy, p[1]+0.03, p[2]+ox*sy+oz*cy], 1.8*s, 0.22*s, col, inten, yaw); }
}

// ---------- 组合原语 ----------
// 上面那段已给出基础原语(pathAt / pad / glow / wordRow / gridObj / cardObj / wires /
// wordOnWires / packets)。下面四个是从它们拼出来的常用件。
// 完整用法和"什么时候用哪个"见 ../references/flow-craft.md

// 光球:包 / 粒子 / 光子。不能用圆角盒代替 —— 26 个面各自算边缘发光会变花皮足球
function orb(p,r,col,inten){ FLOW.list.push({p, s:[r,r,r], c:col, me:inten, orb:1}); }
// 拖尾:数据身后留几块渐暗的淡光。单帧截图 / 暂停时也看得出它从哪来、往哪去
const pathLen=(pts)=>{ let L=0; for(let i=0;i<pts.length-1;i++) L+=dist3(pts[i],pts[i+1]); return L; };
function trail(P,u,gap,n,sx,sz,col,inten){
  const L=pathLen(P); if(L<1e-3) return;
  for(let k=1;k<=n;k++){ const uu=u-k*gap/L; if(uu<=0) break;
    const p=pathAt(P,uu); glow([p[0],p[1]-0.3,p[2]],[sx,0.02,sz],col,inten*Math.pow(0.5,k-1)); }
}
// 数据块沿路径走(底下垫一层淡光,远看也有形;身后带拖尾)
function tileAlong(P,u,cols,rows,col,seed,inten,cell){
  const p=pathAt(P,u), c=cell||1.45;
  gridObj(p,0,cols,rows,c,(i,j)=>({col,inten:(inten||1.4)*1.5*(h1(seed,i,j)>0.5?1:0.22)}),1);
  glow([p[0],p[1]-0.1,p[2]],[cols*c+.5,0.02,rows*c+.5],col,0.10);
  const fp=Math.max(cols,rows)*c;
  trail(P,u,fp*0.55,4,cols*c*0.8,rows*c*0.8,col,0.07);
}
// 一张卡沿路径走
function tokenAlong(P,u,col){
  const p=pathAt(P,u); cardObj(p,0,col,2.6,1.9); orb([p[0],p[1]+0.9,p[2]],2.2,col,1.6); }
// 逻辑块表面的"在忙"高亮
function blockGlow(p,sx,sz,col,inten){ glow([p[0],p[1]+0.05,p[2]],[sx,0.02,sz],col,inten); }


// 竖着的发光圆柱:电容里的电荷。y0 是底,h 是高
function column(x,y0,z,d,h,col,inten){ if(h>0.02) FLOW.list.push({p:[x,y0+h/2,z], s:[d,h,d], c:col, me:inten, orb:2}); }
