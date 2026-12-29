// hw3d-ui · 页面外壳:切站 / 相机缓动 / 3D 标签 / 术语表 / 时钟 / 鼠标和触摸 / 主循环
//
// 页面要提供:
//   SCENES{}    场景名 → () => Scene      STATIONS[]  每站 {act,scene,title,cam,labels,body,flow}
//   ACTS[]      幕名                      GLOSSARY[]  [缩写, 全名, 一句话]
//   buildFlow(kind, 秒)                   BI(en,zh)   中英一对
//
//   1 同一个场景里切站:镜头飞过去,1.7 秒,距离走指数插值(线性会先冲远再拉回)
//   2 换场景:画面淡出,换好、追过几轮光线再淡入 —— 中间那段噪点不给人看
//   3 标签是 HTML,按 3D 锚点投影定位,挤在一起自动让开;live:'键名' 每帧取 FLOW.live[键名]

//==============================================================
// S13 · 站点切换(相机缓动) / 3D 标签层 / 交互
//==============================================================
let cur=0, tween=null, labelsOn=false;
const $=id=>document.getElementById(id);
function snapshot(){ return {cam:{tgt:cam.tgt.slice(),az:cam.az,el:cam.el,dist:cam.dist,fov:cam.fov,ap:cam.ap,fy:cam.fy,ex:cam.ex,lit:cam.lit}}; }
function applyPose(p){
  cam.tgt=p.cam.tgt.slice(); cam.az=p.cam.az; cam.el=p.cam.el; cam.dist=p.cam.dist;
  cam.fov=p.cam.fov; cam.ap=p.cam.ap; cam.fy=p.cam.fy; cam.ex=p.cam.ex; cam.lit=p.cam.lit??1;
}
const lerp=(a,b,t)=>a+(b-a)*t;
function goTo(i, instant){
  i=Math.max(0,Math.min(STATIONS.length-1,i)); cur=i;
  const st=STATIONS[i];
  const to={cam:stationCam(st)};
  const from=snapshot(), same=active===BUILT[st.scene];
  let dAz=to.cam.az-from.cam.az;
  while(dAz>Math.PI) dAz-=2*Math.PI; while(dAz<-Math.PI) dAz+=2*Math.PI;
  to.cam.az=from.cam.az+dAz; labelsOn=false; tween=null; CLK.t=0;
  const land=()=>{ cam.focus=st.cam.focus||'plane'; useScene(st.scene); applyPose(to); buildLabels(); labelsOn=true; reset(); if(typeof updateLabels==='function') updateLabels(); };
  if(instant||!active){ land(); moving=-1e9; cv.style.opacity=1; }
  else if(same){ cam.focus=st.cam.focus||'plane'; buildLabels(); tween={t0:performance.now(), dur:REDUCE?1:1700, from, to}; }
  else { cv.style.opacity=0; const k=++swapId; setTimeout(()=>{ if(k!==swapId) return; land(); moving=-1e9; const w=()=>{ if(k!==swapId) return; if(spp>=6) cv.style.opacity=1; else requestAnimationFrame(w); }; w(); }, 260); }
  renderUI(); reset();
}
let swapId=0; const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
// 站点的机位是按 16:10 的宽屏定的;窗口变窄就退远,主体不会被切掉
function stationCam(st){ const c=Object.assign({},st.cam), as=W/Math.max(1,H), k=as<1.45?Math.min(2.4,1.45/as):1; c.dist*=as<1.45?(as<1?k*.82:k):1; if(as<1){ if(st.cam.narrow) c.tgt=st.cam.narrow; const s=c.dist*Math.tan(c.fov*Math.PI/360)*.36, e=Math.sin(c.el); c.tgt=[c.tgt[0]+Math.sin(c.az)*e*s, c.tgt[1]-Math.cos(c.el)*s, c.tgt[2]+Math.cos(c.az)*e*s]; } return c; }   // 竖屏:说明占下半屏,把主体抬到上半屏
function stepTween(now){
  if(!tween) return false;
  let t=(now-tween.t0)/tween.dur;
  if(t>=1){ applyPose(tween.to); tween=null; labelsOn=true; reset(); return false; }
  const e=t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const f=tween.from, o=tween.to;
  applyPose({
    cam:{ tgt:[lerp(f.cam.tgt[0],o.cam.tgt[0],e),lerp(f.cam.tgt[1],o.cam.tgt[1],e),lerp(f.cam.tgt[2],o.cam.tgt[2],e)],
          az:lerp(f.cam.az,o.cam.az,e), el:lerp(f.cam.el,o.cam.el,e),
          dist:Math.exp(lerp(Math.log(f.cam.dist),Math.log(o.cam.dist),e)),
          fov:lerp(f.cam.fov,o.cam.fov,e), ap:lerp(f.cam.ap,o.cam.ap,e), fy:lerp(f.cam.fy,o.cam.fy,e), ex:lerp(f.cam.ex,o.cam.ex,e), lit:lerp(f.cam.lit??1,o.cam.lit??1,e) }
  });
  reset(); return true;
}
// —— 标签层:HTML 元素按 3D 锚点投影定位,SVG 画引线 ——
const labelEls=[];
function resolveAnchor(p){
  let a = (typeof p==='string') ? active.pos[p] : p;
  if(!a) return null;
  if(Array.isArray(a[0])) a=a[Math.floor(a.length/2)];
  return a;
}
function buildLabels(){
  const box=$('labels'), svg=$('leaders');
  box.innerHTML=''; svg.innerHTML=''; labelEls.length=0;
  for(const lb of (STATIONS[cur].labels||[])){
    const p=resolveAnchor(lb.p); if(!p){ console.warn('标签没有锚点',lb.p); continue; }
    const el=document.createElement('div'); el.className='lb';
    el.innerHTML=lb.t+(lb.s?'<small>'+lb.s+'</small>':'');
    box.appendChild(el);
    const ln=document.createElementNS('http://www.w3.org/2000/svg','line');
    const pt=document.createElementNS('http://www.w3.org/2000/svg','circle'); pt.setAttribute('r','3.6'); svg.appendChild(ln); svg.appendChild(pt);
    labelEls.push({el,ln,pt,p,dy:lb.dy||-34,dx:lb.dx||0,live:lb.live||null,base:lb.t+(lb.s?'<small>'+lb.s+'</small>':''),last:null});
  }
}
// 标签自动避让。以前靠每站手调 dy,换个视角 / 窗口宽度 / 实时文字一变长就又叠上了
// (2026-09-29 demo 第 3 站「行缓冲」被「列选」压住半行,第 1 站 CPU 标签被渲染状态面板截断)。
//   1 先按原位放;撞了先试上一帧的错开量 —— 实时文字每帧宽度不同,不这样会来回跳
//   2 还撞就由近到远试:先沿自己 dy 的方向,再反方向,再左右、斜向;取第一个不撞的
//   3 要躲的:已经放好的标签 + 固定面板(渲染状态 / 章节条 / 站点圆点 / 标题)+ 屏幕边
//   4 说明卡照旧不躲:压在它底下就不显示 —— 它太大,躲开会把引线拉得老长
const LB_PANELS=['hud','acts','langBtn','gBtn'];
const rectOf=el=>(el&&el.getClientRects().length)?el.getBoundingClientRect():null;
const hitRect=(a,b,m)=>a.l<b.right+m && a.r>b.left-m && a.t<b.bottom+m && a.b>b.top-m;
function updateLabels(){
  if(!labelEls.length) return;
  const vp=viewProj(), cw=cv.clientWidth, ch=cv.clientHeight;
  // getClientRects 而不是 offsetParent：面板是 position:fixed，它的 offsetParent 永远是 null
  const cap=rectOf(document.getElementById('caption'));
  const obs=LB_PANELS.map(id=>rectOf(document.getElementById(id))).filter(Boolean)
    .concat([...document.querySelectorAll('.title')].map(rectOf).filter(Boolean));
  const placed=[], M=6;
  for(const L of labelEls){
    const [x,y,z]=L.p;
    const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
    if(w<=0.01){ L.el.classList.remove('show'); L.ln.setAttribute('opacity','0'); L.pt.setAttribute('opacity','0'); continue; }
    const sx=((vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/w*0.5+0.5)*cw;
    const sy=(1-((vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/w*0.5+0.5))*ch;
    // 实时文字先换上,量到的宽度才是这一帧真实的宽度
    if(L.live && FLOW.live && FLOW.live[L.live]!=null && FLOW.live[L.live]!==L.last){
      L.last=FLOW.live[L.live]; L.el.innerHTML=L.base.replace(/<small>.*<\/small>/,'')+'<small>'+L.last+'</small>'; }
    // bx / by = 标签底边中点。dx 让标签横向让开 —— 数据路径在屏幕上是竖线时,只调 dy 躲不开
    const lw=L.el.offsetWidth, lh=L.el.offsetHeight, bx=sx+L.dx, by=sy+L.dy;
    const R=(ox,oy)=>({l:bx+ox-lw/2, r:bx+ox+lw/2, t:by+oy-lh, b:by+oy});
    const blocked=r=>r.l<4 || r.r>cw-4 || r.t<4 || r.b>ch-4 ||
      obs.some(o=>hitRect(r,o,M)) || placed.some(o=>hitRect(r,{left:o.l,right:o.r,top:o.t,bottom:o.b},M));
    let off=[0,0];
    if(blocked(R(0,0))){
      if(L.off && !blocked(R(L.off[0],L.off[1]))) off=L.off;
      else {
        const dir=L.dy<0?-1:1; let got=null;
        for(let s=1;s<=16 && !got;s++){ const d=s*10;
          for(const c of [[0,dir*d],[0,-dir*d],[d,0],[-d,0],[d,dir*d],[-d,dir*d]])
            if(!blocked(R(c[0],c[1]))){ got=c; break; } }
        off=got||[0,0];
      }
    }
    L.off=(off[0]||off[1])?off:null;
    const r=R(off[0],off[1]);
    // 标注被说明面板遮住时不显示：面板在上层、底是半透明加模糊，压在下面的标注只剩
    // 一团看不清的影子（390px 下面板占了大半屏，几乎每站都这样）。按标注自己的矩形判。
    const under=cap && hitRect(r,cap,0);
    const on=labelsOn && !under && sx>-50 && sx<cw+50 && sy>-50 && sy<ch+50;
    if(on) placed.push(r);
    L.el.style.left=(bx+off[0])+'px'; L.el.style.top=(by+off[1])+'px';
    L.el.classList.toggle('show',on);
    L.ln.setAttribute('x1',sx); L.ln.setAttribute('y1',sy);
    L.ln.setAttribute('x2',Math.max(r.l+12,Math.min(r.r-12,sx))); L.ln.setAttribute('y2',sy>r.b?r.b:sy<r.t?r.t:(r.t+r.b)/2);
    L.ln.setAttribute('opacity',on?'1':'0'); L.pt.setAttribute('opacity',on?'1':'0'); L.pt.setAttribute('cx',sx); L.pt.setAttribute('cy',sy);
  }
}
// 窗口尺寸变了（平板转屏）也要重算：画面收敛后渲染循环会停，只靠每帧调用的话，
// 标注会一直停在旧布局的位置上，被挪了位置的说明面板遮住。
window.addEventListener('resize',()=>updateLabels());
// —— UI ——
function renderUI(){
  const st=STATIONS[cur];
  document.querySelectorAll('#acts button').forEach((b,k)=>b.classList.toggle('on',k===st.act));
  document.querySelectorAll('#stations button').forEach((b,k)=>{
    b.classList.toggle('on',k===cur); b.classList.toggle('done',k<cur); });
  $('cK').innerHTML=ACTS[st.act]+' <span class="n">· '+String(cur+1).padStart(2,'0')+' / '+String(STATIONS.length).padStart(2,'0')+'</span>';
  $('cT').innerHTML=st.title;
  $('cB').innerHTML=st.body;
  $('bPrev').disabled=(cur===0);
  $('clk').classList.toggle('on', !!st.flow);
  $('bNext').innerHTML=(cur===STATIONS.length-1)
    ? BI('Start over','回到开头') : BI('Next','下一站');
  const sl=$('hAp'); if(sl) sl.value=50;
  const ts=$('hTs'); if(ts) ts.checked=((st.cam.focus||'plane')==='plane');
}
function buildUI(){
  const acts=$('acts');
  ACTS.forEach((n,i)=>{ const b=document.createElement('button'); b.innerHTML=n;
    b.onclick=()=>goTo(STATIONS.findIndex(s=>s.act===i)); acts.appendChild(b); });
  const sts=$('stations');
  STATIONS.forEach((s,i)=>{ const b=document.createElement('button'); b.textContent=i+1;
    b.setAttribute('aria-label',i+1); b.title=s.title.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    b.onclick=()=>goTo(i); sts.appendChild(b); });
  $('bPrev').onclick=()=>goTo(cur-1);
  $('bNext').onclick=()=>goTo((cur+1)%STATIONS.length);
  const gl_=$('gList');
  GLOSSARY.forEach(([en,zh,ex])=>{ const dt=document.createElement('dt'); dt.innerHTML=en+'<span>'+zh+'</span>';
    const dd=document.createElement('dd'); dd.innerHTML=ex; gl_.appendChild(dt); gl_.appendChild(dd); });
  // 说明卡收起:它占着左下一大块,挡住主体时收成一条。收起状态跨站保留
  const cap=$('caption'), capBtn=$('cHide');
  const setMini=(on)=>{ cap.classList.toggle('mini',on);
    document.body.classList.toggle('wide',on); capBtn.innerHTML = on ? BI('Show text','展开') : BI('Hide','收起');
    capBtn.title = on ? '展开说明卡（H）' : '收起说明卡（H）';
    capBtn.setAttribute('aria-expanded', String(!on)); };
  const toggleMini=()=>setMini(!cap.classList.contains('mini'));
  // 渲染状态同理:收起后只留标题和累积进度条
  const hud=$('hud'), hudBtn=$('hHide');
  const setHud=(on)=>{ hud.classList.toggle('mini',on);
    hudBtn.innerHTML = on ? BI('More','展开') : BI('Less','收起');
    hudBtn.title = on ? '展开渲染状态（R）' : '收起渲染状态（R）';
    hudBtn.setAttribute('aria-expanded', String(!on)); };
  const toggleHud=()=>setHud(!hud.classList.contains('mini'));
  hudBtn.onclick=toggleHud;
  // 默认收起:采样数 / 帧时间 / 三角形数是给做页面的人看的,读者用不上,还占着右上一块。
  // 收起后仍留标题和累积进度条(看得出"还在变清楚");要调光圈 / 移轴按 R 展开
  setHud(true);
  capBtn.onclick=toggleMini; setMini(false);
  // 中英切换:整页靠 html[data-lang] 一个属性驱动,不用重建 DOM
  const langBtn=$('langBtn'), docEl=document.documentElement;
  // 说明卡最高只长到标题下沿。标题在窄一点的屏幕上会折成三四行,写死的 max-height
  // 在 1024×700 下 5 站里 4 站压住标题(改前就这样);标题高度随语言和字体加载变,都要重量
  const fitCap=()=>{ const t=document.querySelector('.title'); if(!t) return;
    docEl.style.setProperty('--title-b', Math.round(t.getBoundingClientRect().bottom)+'px'); };
  fitCap(); window.addEventListener('resize',fitCap);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitCap);
  langBtn.onclick=()=>{ const zh = docEl.getAttribute('data-lang')==='zh';
    docEl.setAttribute('data-lang', zh?'en':'zh');
    docEl.setAttribute('lang', zh?'en':'zh');
    langBtn.textContent = zh ? '中文' : 'English'; fitCap(); };
  if(/^zh/i.test(navigator.language||'')&&!/[?&]lang=en/.test(location.search)||/[?&]lang=zh/.test(location.search)) langBtn.onclick();
  $('gBtn').onclick=()=>$('gPanel').classList.toggle('open');
  $('gClose').onclick=()=>$('gPanel').classList.remove('open');
  window.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='PageDown'){ goTo(Math.min(cur+1,STATIONS.length-1)); }
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){ goTo(Math.max(cur-1,0)); }
    else if(e.key==='h'||e.key==='H'){ toggleMini(); }
    else if(e.key==='r'||e.key==='R'){ toggleHud(); }
    else if(e.key==='Escape'){ $('gPanel').classList.remove('open'); }
  });
  const pl=on=>{ CLK.playing=on; $('cPlay').innerHTML=on?BI('Pause','暂停'):BI('Play','继续'); };
  $('cPlay').onclick=()=>pl(!CLK.playing);
  $('cStep').onclick=()=>{ pl(false); CLK.t=Math.floor(CLK.t)+1; };
  $('cSpd').addEventListener('input',e=>{ CLK.speed=e.target.value/100; });
  $('hAp').addEventListener('input',e=>{ cam.ap=STATIONS[cur].cam.ap*(e.target.value/50); reset(); moving=-1e9; });
  $('hTs').addEventListener('change',e=>{ cam.focus=e.target.checked?'plane':'point'; reset(); moving=-1e9; });
}
// —— 鼠标:接管相机时取消缓动 ——
let drag=null; const hideTip=()=>$('tip')&&$('tip').classList.add('gone');
// 不许钻到桌面底下,也不许推到零件里面去
function orbit(dx,dy){ hideTip(); cam.az-=dx*0.0052; cam.el=Math.max(0.09,Math.min(1.5,cam.el+dy*0.0042)); reset(); }
function zoom(k){ hideTip(); const d=STATIONS[cur].cam.dist; cam.dist=Math.max(d*.3,Math.min(d*2.6,cam.dist*k)); reset(); }
// 触摸:一指转,两指捏
let tch=null; cv.addEventListener('touchstart',e=>{ tween=null; labelsOn=true; tch=[...e.touches].map(t=>[t.clientX,t.clientY]); },{passive:true});
cv.addEventListener('touchmove',e=>{ const n=[...e.touches].map(t=>[t.clientX,t.clientY]); if(tch&&n.length===tch.length){ if(n.length===1) orbit(n[0][0]-tch[0][0],n[0][1]-tch[0][1]); else { const d=q=>Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]); zoom(d(tch)/Math.max(1,d(n))); } } tch=n; e.preventDefault(); },{passive:false});
cv.addEventListener('mousedown',e=>{ drag={x:e.clientX,y:e.clientY,btn:e.button}; tween=null; labelsOn=true; e.preventDefault(); });
window.addEventListener('mouseup',()=>drag=null);
window.addEventListener('mousemove',e=>{
  if(!drag) return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY;
  if(drag.btn===2||e.shiftKey){
    const rx=Math.cos(cam.az), rz=-Math.sin(cam.az), k=cam.dist*0.0016;
    cam.tgt[0]-=dx*rx*k; cam.tgt[2]-=dx*rz*k; cam.tgt[1]+=dy*k;
  } else {
    orbit(dx,dy);
  }
  reset();
});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{ e.preventDefault(); tween=null;
  zoom(Math.exp(e.deltaY*0.0011)); },{passive:false});
window.addEventListener('resize',()=>{ resize(); if(!tween&&STATIONS[cur]&&active){ applyPose({cam:stationCam(STATIONS[cur])}); reset(); } });



// —— 主循环 ——
let REC=false;
function loop(now){
  if(REC) return;
  stepTween(now); clockStep(now);
  const fl=STATIONS[cur].flow; frame(now, fl&&labelsOn&&!tween&&spp>0 ? ()=>{ FLOW.list.length=0; FLOW.live={}; buildFlow(fl,now/1000); } : null);
  updateLabels();
  $('hSpp').textContent=spp+' / '+QUAL.maxSPP; $('hMs').textContent=lastMs?lastMs.toFixed(0)+' ms':'—';
  $('hTri').textContent=active?active.gpu.n.toLocaleString('en-US'):'—'; $('hFst').textContent=cam.ap<0.001?'0':cam.ap.toFixed(2)+(cam.focus==='plane'?' · tilt':'');
  $('hBar').style.width=(100*spp/QUAL.maxSPP).toFixed(1)+'%'; 
  requestAnimationFrame(loop);
}
async function bootPage(){
  buildUI(); const ld=$('loading'); cv.style.opacity=0; await new Promise(r=>setTimeout(r,30));
  await bootEngine(); await new Promise(r=>setTimeout(r,20)); goTo(Math.max(0,Math.min(STATIONS.length-1,(+location.hash.slice(1)||1)-1)),true); cv.style.opacity=0;
  requestAnimationFrame(loop); const w=()=>{ if(spp>=4){ cv.style.opacity=1; if(ld) ld.remove(); } else requestAnimationFrame(w); }; w();
  // 检查脚本和录制用的钩子
  window.__hw3d={ caps:()=>({webgl2:true, passes:['path-trace','denoise','flow-light','bloom','agx'], shapes:active.gpu.n, tris:active.gpu.n, stations:STATIONS.length}),
    spp:()=>spp, maxSpp:()=>QUAL.maxSPP, converged:()=>spp>=QUAL.maxSPP&&!tween, busy:()=>!!tween, cur:()=>cur, ms:()=>lastMs, go:(i,instant)=>goTo(i,!!instant), setSpp:n=>{ QUAL.maxSPP=n; reset(); moving=-1e9; }, errs:()=>GLERR.slice(),
    glError:()=>{ const e=[]; for(let k=0;k<8;k++){ const x=gl.getError(); if(!x) break; e.push('0x'+x.toString(16)); } return e; } };
  // 录制:先把这一站的画面追干净,之后每帧只重画数据流
  window.__rec={ begin(){ REC=true; CLK.playing=false; }, end(){ REC=false; requestAnimationFrame(loop); },
    enter(i,n){ goTo(i,true); tween=null; labelsOn=true; QUAL.still=true; rw=W; rh=H; bands=1; while(spp<(n||128)) sample(); composite(); updateLabels(); return {station:i,spp}; },
    frame(t){ CLK.t=t*CLK.tps; const fl=STATIONS[cur].flow; if(fl){ FLOW.list.length=0; FLOW.live={}; buildFlow(fl,t); renderFlow(); FLOW.on=1; } else FLOW.on=0; composite(); updateLabels(); }, stations:()=>STATIONS.map((s,i)=>({i,act:s.act,title:s.title,flow:s.flow||null})) };
  window.__setCam=c=>{ Object.assign(cam,c); tween=null; reset(); moving=-1e9; updateLabels(); };
}
