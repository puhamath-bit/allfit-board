/* 올핏 판서 엔진 v1 (board.js) - 2026-12-21
   강의안 HTML(#stage > section.slide, data-b 박자) 끝에 <script src="board.js"></script> 한 줄로 붙인다.
   빈 노트는 note.html 이 BOARD_CFG 로 부른다. */
(function(){
'use strict';
const ME=(document.currentScript&&document.currentScript.src)||location.href;
const BASE=ME.replace(/[^\/]*$/,'');
const CFG=window.BOARD_CFG||{};
const KEY='allfit-board:'+(CFG.key||decodeURIComponent(location.pathname.replace(/^.*\//,''))||'note');
const W=1920,H=1080;
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register(BASE+'sw.js').catch(()=>{})}
if(!document.querySelector('link[rel=manifest]')){const l=document.createElement('link');l.rel='manifest';l.href=BASE+'manifest.webmanifest';document.head.appendChild(l)}

// ---------------- CSS ----------------
const css=document.createElement('style');
css.textContent=`
html,body{margin:0;height:100%;background:#000;overflow:hidden;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#stage{position:absolute;width:1920px;height:1080px;transform-origin:0 0;background:#000;overflow:hidden}
#stage>.slide{position:absolute;inset:0;display:none}
#stage>.slide.on{display:block}
.slide.bg-black{background:#000}
.slide.bg-white{background:#fff}
.slide.bg-grid{background:#000;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:60px 60px}
.slide.bg-wgrid{background:#fff;background-image:linear-gradient(rgba(0,0,0,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.08) 1px,transparent 1px);background-size:60px 60px}
body.still [data-b],body.still .pcell,body.still .lens,body.still .ring{transition:none!important}
#ink{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;z-index:40;touch-action:none}
body.m-pen #ink,body.m-hl #ink,body.m-er #ink,body.m-se #ink,body.m-lasso #ink{pointer-events:auto;cursor:crosshair}
#spot{position:absolute;inset:0;z-index:45;pointer-events:none;display:none;background:radial-gradient(circle 190px at var(--x,960px) var(--y,540px),transparent 0,transparent 180px,rgba(0,0,0,.82) 195px)}
body.m-spot #spot{display:block}
#laser{position:absolute;z-index:46;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#ff3b3b;box-shadow:0 0 18px 6px rgba(255,59,59,.75);pointer-events:none;display:none}
body.m-laser #laser.v{display:block}
#ering{position:absolute;z-index:47;border:2px solid #aaa;border-radius:50%;pointer-events:none;display:none;transform:translate(-50%,-50%)}
body.m-er #ering.v,body.m-se #ering.v{display:block}
body.m-laser #stage,body.m-spot #stage{cursor:none}
#selmenu{position:absolute;z-index:48;display:none;gap:10px}
#selmenu button{font:700 26px 'Malgun Gothic',sans-serif;padding:12px 22px;border-radius:14px;border:1px solid #2EF2C2;background:#0c1a17;color:#2EF2C2;cursor:pointer}
#bdots{position:absolute;left:0;width:1280px;bottom:52px;text-align:center;pointer-events:none;z-index:30}
#tb{position:fixed;right:8px;top:50%;transform:translateY(-50%);transform-origin:right center;z-index:99;display:grid;grid-template-columns:58px 58px;gap:6px;opacity:.45;transition:opacity .2s;touch-action:manipulation}
#tb:hover,#tb.act{opacity:1}
#tb button{height:50px;border-radius:13px;border:1px solid #3a3d41;background:#26282b;color:#8f949b;font:700 13px 'Malgun Gothic',sans-serif;cursor:pointer;padding:0;line-height:1.15}
#tb button.on{background:#6b7077;color:#fff;border-color:#8a8f96}
#tb button.bad{background:#5a1020;border-color:#ff4f6a}
#tb .sw{height:32px;border:2px solid #000}
#tb .sw.on{outline:3px solid #9aa0a6;outline-offset:1px}
#tb .gap{grid-column:1/3;height:1px;background:#2a2d31;margin:1px 0}
#tb .pgn{display:flex;align-items:center;justify-content:center;color:#8A8F98;font:700 15px 'Malgun Gothic',sans-serif}
#bpop{position:fixed;z-index:100;display:none;flex-direction:column;gap:8px;background:#0b0c0d;border:1px solid #2a2d31;border-radius:16px;padding:12px;min-width:220px}
#bpop button{font:700 17px 'Malgun Gothic',sans-serif;padding:13px 16px;border-radius:12px;border:1px solid #333;background:#16181a;color:#e8eaed;text-align:left;cursor:pointer}
#bpop button.warn{color:#ff7a8a}
body{touch-action:none}
.bnav{position:fixed;z-index:99;border-radius:50%;border:3px solid #5c6066;background:rgba(30,32,35,.35);color:#8a8f96;font:700 15px 'Malgun Gothic',sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;box-shadow:none;padding:0;-webkit-user-select:none;user-select:none}
.bnav:active{background:#5c6066;color:#fff}
#bnext{width:50px;height:50px;font-size:19px;border-width:2px;opacity:.75}
#bprev{display:none!important}
#tb .pgn{grid-column:1/3;height:26px}
body.tbhide #tb>*:not([data-k=pen]):not([data-k=se]):not([data-k=lasso]):not([data-k=undo]):not([data-k=hide]){display:none}body.tbhide:not(.tbh) #tb{grid-template-columns:58px}body.tbh.tbhide #tb{left:auto}
body.tbh #tb{left:6px;right:6px;top:auto;bottom:3px;transform:none!important;grid-template-columns:none;grid-template-rows:38px;grid-auto-flow:column;grid-auto-columns:50px;gap:3px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;justify-content:start}
body.tbh #tb::-webkit-scrollbar{display:none}body.tbh #tb button{height:38px;font-size:11px;border-radius:9px}body.tbh #tb .sw{height:38px}body.tbh #tb .gap{display:none}body.tbh #tb .pgn{grid-column:auto;height:38px;font-size:12px}
#bhandle{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:99;width:34px;height:110px;border-radius:16px 0 0 16px;border:2px solid #5c6066;border-right:none;background:rgba(30,32,35,.45);color:#8a8f96;opacity:.75;font:700 14px 'Malgun Gothic',sans-serif;display:none;align-items:center;justify-content:center;writing-mode:vertical-rl;cursor:pointer;padding:0}

#printbox.shot{display:block;position:fixed;left:0;top:0;z-index:-5;pointer-events:none}
#printbox.shot .pp{width:1920px;height:1080px}
#printbox.shot .psc{position:relative;width:1920px;height:1080px;overflow:hidden}
#printbox.shot .pin,#printbox.shot .pink{position:absolute;left:0;top:0;width:1920px;height:1080px}
#printbox.shot .pin>.slide{position:absolute;inset:0;display:block!important}
#printbox.shot *{transition:none!important;animation:none!important}
#bdlg{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center}
#bdlg .in{background:#0b0c0d;border:1px solid #2EF2C2;border-radius:20px;padding:26px 28px;min-width:320px;color:#e8eaed;font:700 20px 'Malgun Gothic',sans-serif;text-align:center}
#bdlg .bt{display:flex;gap:10px;justify-content:center;margin-top:20px}
#bdlg button{font:700 18px 'Malgun Gothic',sans-serif;padding:13px 20px;border-radius:12px;border:1px solid #333;background:#16181a;color:#e8eaed;cursor:pointer}
#bdlg button.main{background:#2EF2C2;color:#000;border-color:#2EF2C2}
body.m-hand #ink{pointer-events:auto;cursor:grab}
#printbox{display:none}
@media print{
 @page{size:A4 landscape;margin:0}
 html,body{overflow:visible!important;height:auto!important;background:#fff!important}
 body.printing>*:not(#printbox){display:none!important}
 body.printing #printbox{display:block!important}
 #printbox *{-webkit-print-color-adjust:exact;print-color-adjust:exact;transition:none!important;animation:none!important}
 #printbox .pp{width:297mm;height:209.5mm;overflow:hidden;break-after:page;page-break-after:always;display:flex;align-items:center;justify-content:center}
 #printbox .psc{position:relative;width:1920px;height:1080px;zoom:.5845;flex:none;overflow:hidden}
 #printbox .pin,#printbox .pink{position:absolute;left:0;top:0;width:1920px;height:1080px}
 #printbox .pin>.slide{position:absolute;inset:0;display:block!important}
}
`;
document.head.appendChild(css);

// ---------------- stage & pages ----------------
let st=document.getElementById('stage');
if(!st){st=document.createElement('div');st.id='stage';document.body.appendChild(st)}
const lessonSlides=[...st.querySelectorAll(':scope>.slide')];
lessonSlides.forEach((s,i)=>{if(!s.dataset.id)s.dataset.id='s'+i});
const mk=(tag,id)=>{const e=document.createElement(tag);e.id=id;st.appendChild(e);return e};
const dots=mk('div','bdots');
const ink=mk('canvas','ink');ink.width=W*2;ink.height=H*2;
const spot=mk('div','spot'),las=mk('div','laser'),ring=mk('div','ering'),selmenu=mk('div','selmenu');
selmenu.innerHTML='<button data-s="shape">도형으로</button><button data-s="dup">복제</button><button data-s="del">삭제</button>';
const ctx=ink.getContext('2d');ctx.scale(2,2);
const bc=document.createElement('canvas');bc.width=W*2;bc.height=H*2;const bx=bc.getContext('2d');bx.scale(2,2);

let state={blanks:[],ink:{}};
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.ink&&j.blanks)state=j}catch(e){}
const IDB={db:null,open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('allfit-board',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async get(k){const db=await this.open();return new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  async put(k,v){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}};
const ready=IDB.get(KEY).then(v=>{if(v&&v.ink&&v.blanks)state=v}).catch(()=>{});
if(!lessonSlides.length&&!state.blanks.length)state.blanks.push({id:'b'+Date.now().toString(36),after:'',bg:CFG.bg||'black'});
let pages=[];
function mkBlank(b){const s=document.createElement('section');s.className='slide blank bg-'+b.bg;s.dataset.id=b.id;return s}
function layout(){
  const order=lessonSlides.slice();
  state.blanks.forEach(b=>{const el=st.querySelector(`:scope>.slide[data-id="${b.id}"]`)||mkBlank(b);const i=order.findIndex(s=>s.dataset.id===b.after);order.splice(i+1,0,el)});
  st.querySelectorAll(':scope>.slide.blank').forEach(el=>{if(!order.includes(el))el.remove()});
  order.forEach(el=>st.insertBefore(el,dots));
  pages=order}
layout();

// ---------------- navigation (엔터 박자) ----------------
let cur=0,beat=0;
const maxB=s=>Math.max(0,...[...s.querySelectorAll('[data-b],[data-lit],[data-off],[data-one]')].map(e=>+(e.dataset.b??e.dataset.lit??e.dataset.off??e.dataset.one)||0));
function apply(){const s=pages[cur];
  s.querySelectorAll('[data-b]').forEach(e=>e.classList.toggle('in',+e.dataset.b<=beat));
  s.querySelectorAll('[data-lit]').forEach(e=>e.classList.toggle('lit',+e.dataset.lit<=beat));
  s.querySelectorAll('[data-off]').forEach(e=>e.classList.toggle('off',+e.dataset.off<=beat));
  s.querySelectorAll('[data-one]').forEach(e=>e.classList.toggle('one',+e.dataset.one<=beat));
  const n=maxB(s);dots.innerHTML=n<1?'':Array.from({length:n+1},(_,k)=>`<span style="display:inline-block;width:10px;height:10px;margin:0 7px;border-radius:50%;background:${k<=beat?'#2EF2C2':'#2a2d31'}"></span>`).join('')}
function show(i,b=0){view.z=1;applyView();cur=Math.min(pages.length-1,Math.max(0,i));pages.forEach((s,k)=>s.classList.toggle('on',k===cur));beat=b;apply();sel=null;lassoPath=null;drawing=null;rebuild();pgUI()}
function next(){if(beat<maxB(pages[cur])){beat++;apply()}else if(cur<pages.length-1)show(cur+1)}
function prev(){if(beat>0){beat--;apply()}else if(cur>0)show(cur-1,maxB(pages[cur-1]))}
window.seek=(i,b)=>{document.body.classList.add('still');show(i,Math.min(b,maxB(pages[i])))};
// ---- 확대·축소 ----
const view={z:1,x:0,y:0};let base={s:1,l:0,t:0},pinch=null;
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);base={s,l:(innerWidth-W*s)/2,t:(innerHeight-H*s)/2};clampView();applyView()}
function clampView(){const k=base.s*view.z,w=W*k,h=H*k;let L=base.l+view.x,T=base.t+view.y;
  if(w>innerWidth)L=Math.min(Math.max(L,innerWidth-w-60),60);else L=(innerWidth-w)/2;
  if(h>innerHeight)T=Math.min(Math.max(T,innerHeight-h-60),60);else T=(innerHeight-h)/2;view.x=L-base.l;view.y=T-base.t}
function applyView(){if(view.z<=1.001){view.z=1;view.x=0;view.y=0}st.style.transform='scale('+(base.s*view.z)+')';st.style.left=(base.l+view.x)+'px';st.style.top=(base.t+view.y)+'px';
  const zb=document.querySelector('#tb [data-k="zoom"]');if(zb)zb.innerHTML=view.z>1?Math.round(view.z*100)+'%':'확대<br>축소'}
function zoomAt(z,cx,cy){z=Math.max(1,Math.min(5,z));const k=base.s*view.z,L=base.l+view.x,Tp=base.t+view.y,sx=(cx-L)/k,sy=(cy-Tp)/k,nk=base.s*z;view.z=z;view.x=cx-sx*nk-base.l;view.y=cy-sy*nk-base.t;clampView();applyView()}
addEventListener('resize',fit);fit();
const tdist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),tmid=t=>[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
document.addEventListener('touchstart',e=>{if(e.target.closest&&e.target.closest('#tb,#bpop'))return;if(e.touches.length===2){pinch={d:tdist(e.touches),m:tmid(e.touches),z:view.z,x:view.x,y:view.y};cancelDraw()}},{passive:false,capture:true});
document.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();const d=tdist(e.touches),m=tmid(e.touches);view.z=pinch.z;view.x=pinch.x;view.y=pinch.y;zoomAt(pinch.z*d/pinch.d,pinch.m[0],pinch.m[1]);if(view.z>1){view.x+=m[0]-pinch.m[0];view.y+=m[1]-pinch.m[1];clampView();applyView()}}},{passive:false,capture:true});
document.addEventListener('touchend',e=>{if(e.touches.length<2)pinch=null},{capture:true});
addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoomAt(view.z*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)}else if(view.z>1){e.preventDefault();view.x-=e.deltaX;view.y-=e.deltaY;clampView();applyView()}},{passive:false});
function cancelDraw(){clearTimeout(holdT);drawing=null;lassoPath=null;if(drag&&xf){drag=null;xf=null}else drag=null;activeId=null;rebuild()}

// ---------------- ink model ----------------
const COLORS=[['#5CFFD6','민트'],['#FF8CC6','핑크'],['#FFE94D','옐로'],['#7CCBFF','블루'],['#C6FF3D','라임'],['#FFAE70','오렌지'],['#FFFFFF','흰색'],['#111111','검정']];
const PEN_WS=[4,6.5,10],HL_WS=[16,26,38],ER_W=34,SE_R=18,HOLD_MS=550;
let mode=lessonSlides.length?'':'pen',color='#5CFFD6',widx=1,drawing=null,holdT=null,anchor=null,penSeen=false,activeId=null;
let sel=null,lassoPath=null,drag=null,xf=null;
const HIST={},REDO={};
const pid=()=>pages[cur].dataset.id;
const strokes=()=>state.ink[pid()]||(state.ink[pid()]=[]);
const setStrokes=a=>{state.ink[pid()]=a};
const isLight=()=>/bg-white|bg-wgrid/.test(pages[cur].className);
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const R1=q=>[Math.round(q[0]*10)/10,Math.round(q[1]*10)/10];
function P(e){const r=st.getBoundingClientRect(),s=r.width/W;return[(e.clientX-r.left)/s,(e.clientY-r.top)/s]}
const BB=new WeakMap();
function bbox(s){let b=BB.get(s);if(b)return b;const pad=s.t==='txt'?(s.z||34)*.7:(s.w||0)/2;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;s.p.forEach(q=>{x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])});b={x0:x0-pad,y0:y0-pad,x1:x1+pad,y1:y1+pad};BB.set(s,b);return b}
const nearBox=(s,pt,r)=>{const b=bbox(s);return pt[0]>b.x0-r&&pt[0]<b.x1+r&&pt[1]>b.y0-r&&pt[1]<b.y1+r};

function path(g,p,closed){g.beginPath();g.moveTo(p[0][0],p[0][1]);
  if(p.length>2&&!closed){for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;g.quadraticCurveTo(p[i][0],p[i][1],mx,my)}const l=p[p.length-1];g.lineTo(l[0],l[1])}
  else{for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);if(closed)g.closePath()}}
const IMG=new Map();
function imgOf(src){let im=IMG.get(src);if(!im){im=new Image();im.onload=()=>rebuild();im.src=src;IMG.set(src,im)}return im}
function drawStroke(g,s){g.save();g.globalAlpha=s.a??1;
  if(s.t==='img'){const[a,b]=s.p,im=imgOf(s.src);if(im.complete&&im.naturalWidth)g.drawImage(im,a[0],a[1],b[0]-a[0],b[1]-a[1]);else{g.strokeStyle='#555';g.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}g.restore();return}
  if(s.t==='txt'){g.fillStyle=s.c;g.font=`${s.z||34}px 'Bahnschrift SemiBold Condensed','Malgun Gothic',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s.s,s.p[0][0],s.p[0][1]);g.restore();return}
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=s.c;g.lineWidth=s.w;
  // 2026-12-28 원장님: 네온 번짐(shadowBlur) 삭제, 선명한 선만
  if(s.p.length===1){g.fillStyle=s.c;g.beginPath();g.arc(s.p[0][0],s.p[0][1],s.w/2,0,7);g.fill()}
  else{path(g,s.p,s.closed);g.stroke()}
  g.restore()}
function rebuild(excl){bx.clearRect(0,0,W,H);const a=strokes();a.filter(s=>s.t==='img').concat(a.filter(s=>s.t==='hl'),a.filter(s=>s.t!=='hl'&&s.t!=='img')).forEach(s=>{if(!excl||!excl.has(s))drawStroke(bx,s)});paint()}
function selBox(){if(!sel||!sel.items.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;sel.items.forEach(s=>{const b=bbox(s);x0=Math.min(x0,b.x0);y0=Math.min(y0,b.y0);x1=Math.max(x1,b.x1);y1=Math.max(y1,b.y1)});return{x0:x0-14,y0:y0-14,x1:x1+14,y1:y1+14}}
const T=(q,f)=>[f.ox+(q[0]-f.ox)*f.k+f.dx,f.oy+(q[1]-f.oy)*f.k+f.dy];
function xfStroke(s,f){const n={...s,p:s.p.map(q=>R1(T(q,f)))};if(s.t==='txt')n.z=(s.z||34)*f.k;else if(s.t!=='img')n.w=Math.max(1,s.w*f.k);return n}
function paint(){ctx.clearRect(0,0,W,H);ctx.drawImage(bc,0,0,W,H);
  if(xf&&sel)sel.items.forEach(s=>drawStroke(ctx,xfStroke(s,xf)));
  if(drawing&&drawing.p)drawStroke(ctx,drawing);
  if(lassoPath&&lassoPath.length>1){ctx.save();ctx.setLineDash([10,8]);ctx.strokeStyle='#2EF2C2';ctx.lineWidth=2.5;path(ctx,lassoPath,true);ctx.stroke();ctx.fillStyle='rgba(46,242,194,.06)';ctx.fill();ctx.restore()}
  let b=null;
  if(sel&&mode==='lasso'&&(b=selBox())){if(xf)b={x0:T([b.x0,b.y0],xf)[0],y0:T([b.x0,b.y0],xf)[1],x1:T([b.x1,b.y1],xf)[0],y1:T([b.x1,b.y1],xf)[1]};
    ctx.save();ctx.setLineDash([12,8]);ctx.strokeStyle='#2EF2C2';ctx.lineWidth=2.5;ctx.strokeRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);ctx.setLineDash([]);ctx.fillStyle='#2EF2C2';ctx.beginPath();ctx.arc(b.x1,b.y1,13,0,7);ctx.fill();ctx.restore()}
  if(b&&!xf){selmenu.style.display='flex';selmenu.style.left=Math.min(b.x0,W-460)+'px';selmenu.style.top=(b.y0>90?b.y0-76:Math.min(b.y1+14,H-70))+'px'}else selmenu.style.display='none'}
function save(){REDO[pid()]=[];const h=HIST[pid()]||(HIST[pid()]=[]);h.push(strokes().slice());if(h.length>80)h.shift()}
let saveT;
function commit(){clearTimeout(saveT);saveT=setTimeout(persist,400)}
function persist(){IDB.put(KEY,state).then(()=>{localStorage.removeItem(KEY);CFG.onSave&&CFG.onSave(state)}).catch(()=>{try{localStorage.setItem(KEY,JSON.stringify(state));CFG.onSave&&CFG.onSave(state)}catch(e){if(!persist.w){persist.w=1;alert('기기 저장 공간이 부족해서 판서가 저장되지 않았어요. 안 쓰는 노트를 지워 주세요.')}}})}

// ---------------- 도형·곡선 인식 ----------------
function segD(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function rdp(p,eps){if(p.length<3)return p.slice();let mi=0,md=0;for(let i=1;i<p.length-1;i++){const d=segD(p[i],p[0],p[p.length-1]);if(d>md){md=d;mi=i}}
  if(md>eps){const a=rdp(p.slice(0,mi+1),eps),b=rdp(p.slice(mi),eps);return a.slice(0,-1).concat(b)}return[p[0],p[p.length-1]]}
function dropFlat(v,closed){let ch=true;while(ch&&v.length>(closed?3:2)){ch=false;for(let i=0;i<v.length;i++){if(!closed&&(i===0||i===v.length-1))continue;
  const a=v[(i-1+v.length)%v.length],b=v[i],c=v[(i+1)%v.length];const u=[a[0]-b[0],a[1]-b[1]],w=[c[0]-b[0],c[1]-b[1]];
  const ang=Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1])/(Math.hypot(...u)*Math.hypot(...w)||1))))*180/Math.PI;
  if(ang>150||D(a,b)<12){v.splice(i,1);ch=true;break}}}return v}
function snapAxis(a,b){const r=((Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI)%180+180)%180;if(r<7||r>173)return[b[0],a[1]];if(Math.abs(r-90)<7)return[a[0],b[1]];return b}
function polyfit(xs,ys,deg){const n=xs.length,m=deg+1;const mx=xs.reduce((a,b)=>a+b,0)/n;const sx=Math.max(1,...xs.map(x=>Math.abs(x-mx)));const u=xs.map(x=>(x-mx)/sx);
  const A=Array.from({length:m},()=>new Array(m+1).fill(0));
  for(let i=0;i<n;i++){const pw=[1];for(let k=1;k<=2*deg;k++)pw.push(pw[k-1]*u[i]);for(let r=0;r<m;r++){for(let c=0;c<m;c++)A[r][c]+=pw[r+c];A[r][m]+=pw[r]*ys[i]}}
  for(let c=0;c<m;c++){let pv=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[pv][c]))pv=r;[A[c],A[pv]]=[A[pv],A[c]];if(Math.abs(A[c][c])<1e-12)return null;
    for(let r=0;r<m;r++)if(r!==c){const f=A[r][c]/A[c][c];for(let k=c;k<=m;k++)A[r][k]-=f*A[c][k]}}
  const co=A.map((row,i)=>row[m]/row[i]);
  return x=>{const t=(x-mx)/sx;let v=0;for(let k=deg;k>=0;k--)v=v*t+co[k];return v}}
function monotone(xs){let pos=0,neg=0;for(let i=1;i<xs.length;i++){const d=xs[i]-xs[i-1];if(d>0)pos+=d;else neg-=d}return pos+neg>0&&Math.min(pos,neg)/(pos+neg)<0.07}
function curveFit(p,dg){let best=null;
  for(const ax of [0,1]){const xs=p.map(q=>q[ax]),ys=p.map(q=>q[1-ax]);if(!monotone(xs))continue;
    const x0=Math.min(...xs),x1=Math.max(...xs);if(x1-x0<0.35*dg)continue;
    for(const deg of [2,3]){const f=polyfit(xs,ys,deg);if(!f)continue;
      const e=Math.sqrt(xs.reduce((s,x,i)=>{const sl=(f(x+1)-f(x-1))/2;return s+((f(x)-ys[i])**2)/(1+sl*sl)},0)/xs.length);
      const score=e*(deg===3?1.3:1);if(!best||score<best.score)best={ax,deg,f,e,score,x0,x1}}}
  if(!best||best.e>0.035*dg)return null;
  const pts=[];for(let k=0;k<=120;k++){const x=best.x0+(best.x1-best.x0)*k/120,y=best.f(x);pts.push(best.ax?[y,x]:[x,y])}
  if(D(pts[0],p[0])>D(pts[pts.length-1],p[0]))pts.reverse();
  return{p:pts,closed:false,name:best.deg===2?'이차곡선':'삼차곡선',e:best.e}}
function recognize(raw){const p=raw.map(q=>[q[0],q[1]]);if(p.length<3)return null;let L=0;for(let i=1;i<p.length;i++)L+=D(p[i-1],p[i]);if(L<45)return null;
  const a=p[0],b=p[p.length-1];
  if(D(a,b)/L>0.94)return{p:[a,snapAxis(a,b)],closed:false,name:'직선'};
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),bw=x1-x0,bh=y1-y0,dg=Math.hypot(bw,bh);
  if(D(a,b)<0.25*dg&&bw>25&&bh>25){
    const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=bw/2,ry=bh/2;
    const ee=p.reduce((s,q)=>s+Math.abs(Math.hypot((q[0]-cx)/rx,(q[1]-cy)/ry)-1),0)/p.length;
    let v=rdp(p.concat([p[0]]),0.07*dg);v.pop();v=dropFlat(v,true);
    if(ee<0.09||v.length>4&&ee<0.16){let RX=rx,RY=ry,nm='타원';if(Math.abs(rx-ry)/Math.max(rx,ry)<0.18){RX=RY=(rx+ry)/2;nm='원'}
      return{p:Array.from({length:73},(_,k)=>[cx+RX*Math.cos(k/72*Math.PI*2),cy+RY*Math.sin(k/72*Math.PI*2)]),closed:true,name:nm}}
    if(v.length===3)return{p:v,closed:true,name:'삼각형'};
    if(v.length===4){const ax=v.every((q,i)=>{const n=v[(i+1)%4],r=((Math.atan2(n[1]-q[1],n[0]-q[0])*180/Math.PI)%90+90)%90;return r<14||r>76});
      return ax?{p:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],closed:true,name:'사각형'}:{p:v,closed:true,name:'사각형'}}
    if(v.length<=6)return{p:v,closed:true,name:v.length+'각형'};
    return null}
  const vt=dropFlat(rdp(p,0.035*dg),false);
  const polyErr=p.reduce((s,q)=>{let m=1e9;for(let i=1;i<vt.length;i++)m=Math.min(m,segD(q,vt[i-1],vt[i]));return s+m},0)/p.length;
  const cf=curveFit(p,dg);
  if(cf&&(vt.length>4||cf.e<polyErr*0.85))return cf;
  if(vt.length<=4)return{p:vt.map((q,i)=>i?snapAxis(vt[i-1],q):q),closed:false,name:'꺾은선'};
  return cf}
function arm(x,y){if(!drawing||!(drawing.t==='pen'||drawing.t==='hl')||drawing.snapped)return;if(!anchor||D(anchor,[x,y])>7){anchor=[x,y];clearTimeout(holdT);holdT=setTimeout(()=>{if(!drawing||drawing.snapped)return;const r=recognize(drawing.p);if(r){drawing.p=r.p;drawing.closed=r.closed;drawing.snapped=true;paint()}},HOLD_MS)}}

// ---------------- 지우개 ----------------
function hit(s,pt){if(s.t==='img')return false;const r=SE_R+(s.w||0)/2;if(!nearBox(s,pt,r))return false;const p=s.p;if(s.t==='txt'||p.length===1)return D(p[0],pt)<r+(s.t==='txt'?12:0);
  for(let i=1;i<p.length;i++)if(segD(pt,p[i-1],p[i])<r)return true;if(s.closed&&segD(pt,p[p.length-1],p[0])<r)return true;return false}
let erSaved=false;
function strokeErase(pt){const arr=strokes(),keep=arr.filter(s=>!hit(s,pt));if(keep.length!==arr.length){if(!erSaved){save();erSaved=true}setStrokes(keep);rebuild()}}
function densify(p,closed){const pts=closed?p.concat([p[0]]):p;const out=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.ceil(D(a,b)/4);for(let k=1;k<=n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return out}
function pointErase(pt){const R=ER_W/2;let changed=false;const out=[];
  for(const s of strokes()){
    if(s.t==='img'||!nearBox(s,pt,R)){out.push(s);continue}
    if(s.t==='txt'||s.p.length===1){if(D(s.p[0],pt)<R+(s.t==='txt'?14:s.w/2)){changed=true;continue}out.push(s);continue}
    const r=R+s.w/4,dp=densify(s.p,s.closed);
    if(!dp.some(q=>D(q,pt)<r)){out.push(s);continue}
    changed=true;let seg=[];
    for(const q of dp){if(D(q,pt)<r){if(seg.length>1)out.push({...s,p:seg.map(R1),closed:false});seg=[]}else seg.push(q)}
    if(seg.length>1)out.push({...s,p:seg.map(R1),closed:false})}
  if(changed){if(!erSaved){save();erSaved=true}setStrokes(out);rebuild()}}
function eraseAlong(a,b,fn){const n=Math.max(1,Math.ceil(D(a,b)/8));for(let k=1;k<=n;k++)fn([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}

// ---------------- 올가미 ----------------
function inPoly(pt,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function lassoSelect(poly){if(poly.length<3)return null;const arr=strokes();
  let items=arr.filter(s=>{const pts=s.t==='img'?[s.p[0],s.p[1],[s.p[0][0],s.p[1][1]],[s.p[1][0],s.p[0][1]]]:s.p.length>40?s.p.filter((_,i)=>i%Math.ceil(s.p.length/40)===0):s.p;const n=pts.filter(q=>inPoly(q,poly)).length;return n>=Math.max(1,pts.length*0.5)});
  const g=new Set(items.map(s=>s.grp).filter(Boolean));if(g.size)items=arr.filter(s=>items.includes(s)||g.has(s.grp));
  return items.length?{items}:null}
function replaceItems(oldI,newI){const m=new Map(oldI.map((s,i)=>[s,newI[i]]));setStrokes(strokes().map(s=>m.has(s)?m.get(s):s));sel={items:newI}}
function selShape(){if(!sel)return false;const src=sel.items.filter(s=>s.t==='pen'||s.t==='hl');const pts=[];src.forEach(s=>pts.push(...s.p));
  const r=recognize(pts);if(!r||!src.length)return false;const ns={...src[0],p:r.p.map(R1),closed:r.closed};delete ns.grp;
  save();setStrokes(strokes().filter(s=>!src.includes(s)).concat([ns]));sel={items:[ns]};rebuild();commit();return true}
function selDup(){if(!sel)return;const gm={};const cp=sel.items.map(s=>{const n=xfStroke(s,{ox:0,oy:0,k:1,dx:40,dy:40});if(s.grp)n.grp=gm[s.grp]||(gm[s.grp]='g'+Math.random().toString(36).slice(2,8));return n});save();setStrokes(strokes().concat(cp));sel={items:cp};rebuild();commit()}
function selDel(){if(!sel)return;save();const k=new Set(sel.items);setStrokes(strokes().filter(s=>!k.has(s)));sel=null;rebuild();commit()}
function selColor(c){const items=sel.items.filter(s=>s.t!=='img');const ni=items.map(s=>({...s,c,g:s.t==='pen'&&!s.grp?glowFor(c):s.g}));save();replaceItems(items,ni);rebuild();commit()}
selmenu.addEventListener('pointerdown',e=>e.stopPropagation());
selmenu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.s;if(k==='shape'){if(!selShape())flash(b)}if(k==='dup')selDup();if(k==='del')selDel()});
const glowFor=c=>!isLight()&&c!=='#111111';

// ---------------- 좌표평면·수직선 넣기 ----------------
function placeCenter(){return pages[cur].classList.contains('blank')?[960,540,1]:[655,600,0]}
function insertItems(items){save();setStrokes(strokes().concat(items));setMode('lasso',true);sel={items};rebuild();commit()}
function insertCoord(){const light=isLight(),gc=light?'#000000':'#FFFFFF',ac=light?'#111111':'#F4F4F4',grp='g'+Date.now().toString(36);
  const[cx,cy,big]=placeCenter(),s=50,nx=big?12:9,ny=big?8:7,o=[];
  for(let i=-nx;i<=nx;i++)if(i)o.push({t:'pen',c:gc,a:.13,w:1.5,p:[[cx+i*s,cy-ny*s],[cx+i*s,cy+ny*s]],grp});
  for(let j=-ny;j<=ny;j++)if(j)o.push({t:'pen',c:gc,a:.13,w:1.5,p:[[cx-nx*s,cy+j*s],[cx+nx*s,cy+j*s]],grp});
  const ex=cx+nx*s+30,ey=cy-ny*s-30;
  o.push({t:'pen',c:ac,w:3,p:[[cx-nx*s-10,cy],[ex,cy]],grp},{t:'pen',c:ac,w:3,p:[[ex-18,cy-10],[ex,cy],[ex-18,cy+10]],grp});
  o.push({t:'pen',c:ac,w:3,p:[[cx,cy+ny*s+10],[cx,ey]],grp},{t:'pen',c:ac,w:3,p:[[cx-10,ey+18],[cx,ey],[cx+10,ey+18]],grp});
  o.push({t:'txt',s:'x',c:ac,z:36,p:[[ex+4,cy+30]],grp},{t:'txt',s:'y',c:ac,z:36,p:[[cx+28,ey+4]],grp},{t:'txt',s:'O',c:ac,z:34,p:[[cx-22,cy+26]],grp});
  insertItems(o)}
function insertNumLine(){const light=isLight(),ac=light?'#111111':'#F4F4F4',grp='g'+Date.now().toString(36);
  const[cx,cy]=placeCenter(),s=90,n=5,o=[];const x0=cx-n*s-50,x1=cx+n*s+60;
  o.push({t:'pen',c:ac,w:3,p:[[x0,cy],[x1,cy]],grp},{t:'pen',c:ac,w:3,p:[[x1-18,cy-10],[x1,cy],[x1-18,cy+10]],grp});
  for(let i=-n;i<=n;i++){o.push({t:'pen',c:ac,w:3,p:[[cx+i*s,cy-14],[cx+i*s,cy+14]],grp});o.push({t:'txt',s:i<0?'−'+(-i):String(i),c:ac,z:32,p:[[cx+i*s,cy+44]],grp})}
  insertItems(o)}

// ---------------- 사진 넣기 ----------------
const fileIn=document.createElement('input');fileIn.type='file';fileIn.accept='image/*';fileIn.style.display='none';document.body.appendChild(fileIn);
fileIn.onchange=()=>{const f=fileIn.files[0];fileIn.value='';if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{
  const M=1600,k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const src=c.toDataURL('image/jpeg',.85);
  const[cx,cy,big]=placeCenter(),s=Math.min((big?1100:900)/c.width,(big?720:640)/c.height,1.5),w=c.width*s,h=c.height*s;
  insertItems([{t:'img',src,w:0,c:'#fff',p:[[R1([cx-w/2,cy-h/2])[0],R1([cx-w/2,cy-h/2])[1]],R1([cx+w/2,cy+h/2])]}])};im.src=rd.result};rd.readAsDataURL(f)};

// ---------------- PDF 내보내기 ----------------
const hex2rgb=h=>{const n=parseInt(h.slice(1),16);return`rgb(${n>>16&255},${n>>8&255},${n&255})`};
function hsl2rgb(h,s,l){const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2;const[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return[(r+m)*255,(g+m)*255,(b+m)*255].map(Math.round)}
function pcol(str,isInk){if(str&&str[0]==='#')str=hex2rgb(str);const m=str&&str.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);const[r,g,b]=v,a=v.length>3?v[3]:1;if(!a)return null;
  const mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255,d=mx-mn,l=(mx+mn)/2,s=d===0?0:d/(1-Math.abs(2*l-1));let out;
  if(s<.2||d<.12)out=isInk?[17,17,17]:[255-r,255-g,255-b];
  else{const R=r/255,G=g/255,B=b/255;let h=mx===R?60*(((G-B)/d)%6):mx===G?60*((B-R)/d+2):60*((R-G)/d+4);if(h<0)h+=360;
    out=h>=150&&h<195?[21,101,192]:h>=195&&h<260?[30,58,138]:h>=38&&h<70?[184,134,11]:hsl2rgb(h,.8,.4)}
  return`rgba(${out[0]},${out[1]},${out[2]},${a})`}
function inkImage(id,pm){const c=document.createElement('canvas');c.width=W*1.5;c.height=H*1.5;const g=c.getContext('2d');g.scale(1.5,1.5);const a=state.ink[id]||[];
  a.filter(s=>s.t==='img').concat(a.filter(s=>s.t==='hl'),a.filter(s=>s.t!=='hl'&&s.t!=='img')).forEach(s=>drawStroke(g,pm&&s.t!=='img'&&s.t!=='hl'?{...s,g:false,c:pcol(s.c,true)||s.c}:pm?{...s,g:false}:s));return c.toDataURL('image/png')}
function recolor(root){const els=[root,...root.querySelectorAll('*')],snap=els.map(el=>{const c=getComputedStyle(el),o={};['color','backgroundColor','fill','stroke','border-top-color','border-right-color','border-bottom-color','border-left-color'].forEach(p=>o[p]=c[p]??c.getPropertyValue(p));o.getPropertyValue=p=>o[p];return o});
  els.forEach((el,i)=>{const c=snap[i],S=(p,v)=>{if(v)el.style.setProperty(p,v,'important')};
  S('color',pcol(c.color));const bg=pcol(c.backgroundColor);if(bg)S('background-color',bg);
  ['border-top-color','border-right-color','border-bottom-color','border-left-color'].forEach(p=>{const v=pcol(c.getPropertyValue(p));if(v)S(p,v)});
  if(el instanceof SVGElement){const f=c.fill&&c.fill!=='none'?pcol(c.fill):null,k=c.stroke&&c.stroke!=='none'?pcol(c.stroke):null;S('fill',f);S('stroke',k)}
  el.style.setProperty('text-shadow','none','important');el.style.setProperty('box-shadow','none','important');el.style.setProperty('filter','none','important')})}
async function buildBox(pm,noAns){document.getElementById('printbox')?.remove();const box=document.createElement('div');box.id='printbox';document.body.appendChild(box);const cs=getComputedStyle(st),imgs=[];
  pages.forEach(pg=>{const pp=document.createElement('div');pp.className='pp';const sc=document.createElement('div');sc.className='psc';
    const inner=document.createElement('div');inner.className='pin';inner.style.cssText=`font-family:${cs.fontFamily};color:${cs.color};font-weight:${cs.fontWeight};word-break:keep-all;background:#000`;
    const cl=pg.cloneNode(true);cl.classList.add('on');cl.querySelectorAll('[data-b]').forEach(e=>e.classList.add('in'));['lit','off','one'].forEach(k=>cl.querySelectorAll('[data-'+k+']').forEach(e=>e.classList.add(k)));
    if(noAns){cl.querySelectorAll('[data-ans],.ans').forEach(e=>e.remove());cl.querySelectorAll('.pill').forEach(e=>{if(/^\s*정답/.test(e.textContent))e.remove()})}
    const blank=pg.classList.contains('blank');
    if(blank){const g=/grid/.test(pg.className),w=/bg-white|bg-wgrid/.test(pg.className);if(pm)cl.className='slide blank on '+(g?'bg-wgrid':'bg-white');inner.style.background=pm||w?'#fff':'#000'}
    if(!pm&&!blank)inner.style.background=cs.backgroundColor;
    inner.appendChild(cl);sc.appendChild(inner);pp.appendChild(sc);box.appendChild(pp);if(pm&&!blank)recolor(inner);
    const im=new Image();im.className='pink';im.src=inkImage(pg.dataset.id,pm);sc.appendChild(im);imgs.push(im)});
  await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));return box}
const loadJS=u=>new Promise((res,rej)=>{if([...document.scripts].some(s=>s.src===u))return res();const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
const dlg=document.createElement('div');dlg.id='bdlg';dlg.innerHTML='<div class="in"><div id="bdmsg"></div><div class="bt" id="bdbt"></div></div>';document.body.appendChild(dlg);
function dialog(msg,btns){document.getElementById('bdmsg').textContent=msg;const bt=document.getElementById('bdbt');bt.innerHTML='';(btns||[]).forEach(([l,f,main])=>{const b=document.createElement('button');b.textContent=l;if(main)b.className='main';b.onclick=()=>{f&&f()};bt.appendChild(b)});dlg.style.display='flex'}
const closeDlg=()=>dlg.style.display='none';
async function sharePDF(pm,noAns){try{
  dialog('PDF 만드는 중...',[]);
  await Promise.all([loadJS('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'),loadJS('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js')]);
  const box=await buildBox(pm,noAns);box.classList.add('shot');const ps=[...box.querySelectorAll('.psc')];
  const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'}),ih=297*1080/1920;
  for(let i=0;i<ps.length;i++){document.getElementById('bdmsg').textContent='PDF 만드는 중... '+(i+1)+' / '+ps.length;
    const c=await html2canvas(ps[i],{width:1920,height:1080,scale:1,backgroundColor:pm?'#ffffff':'#000000',logging:false,useCORS:true});
    if(i)doc.addPage();if(!pm){doc.setFillColor(0,0,0);doc.rect(0,0,297,210,'F')}doc.addImage(c.toDataURL('image/jpeg',.88),'JPEG',0,(210-ih)/2,297,ih)}
  box.remove();
  const d=new Date(),nm=(document.title.split('·')[0].trim()||'올핏 판서').replace(/[\\/:*?"<>|]/g,' ')+' '+(d.getMonth()+1)+'월'+d.getDate()+'일'+(noAns?' (정답 없음)':'')+'.pdf';
  const file=new File([doc.output('blob')],nm,{type:'application/pdf'});
  const save=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=nm;document.body.appendChild(a);a.click();a.remove()};
  const canShare=navigator.canShare&&navigator.canShare({files:[file]});
  dialog('PDF 준비됐어요 ('+ps.length+'쪽)',[...(canShare?[['공유하기',async()=>{try{await navigator.share({files:[file],title:nm})}catch(e){}closeDlg()},1]]:[]),['기기에 저장',()=>{save();closeDlg()},!canShare],['닫기',closeDlg]]);
  window.__lastPDF=file;
}catch(e){document.getElementById('printbox')?.remove();dialog('PDF를 만들지 못했어요. 인터넷 연결을 확인해 주세요.',[['닫기',closeDlg]])}}
async function exportPDF(pm,noAns){const box=await buildBox(pm,noAns);document.body.classList.add('printing');
  const done=()=>{box.remove();document.body.classList.remove('printing');removeEventListener('afterprint',done)};addEventListener('afterprint',done);
  setTimeout(()=>{if(!window.__keepPrint){window.print();setTimeout(()=>addEventListener('pointerdown',done,{once:true,capture:true}),500)}},200)}

// ---------------- pointer ----------------
function track(x,y){spot.style.setProperty('--x',x+'px');spot.style.setProperty('--y',y+'px');las.style.left=x+'px';las.style.top=y+'px';las.classList.add('v');
  ring.style.left=x+'px';ring.style.top=y+'px';const d=mode==='er'?ER_W:SE_R*2;ring.style.width=ring.style.height=d+'px';ring.style.borderColor=mode==='se'?'#FF4FA3':'#aaa';ring.classList.add('v')}
let lastE=null;
ink.addEventListener('pointerdown',e=>{
  if(e.pointerType==='pen')penSeen=true;
  if(penSeen&&e.pointerType==='touch')return;
  if(activeId!==null||pinch)return;activeId=e.pointerId;
  e.preventDefault();closePop();try{ink.setPointerCapture(e.pointerId)}catch(_){}
  const[x,y]=P(e);track(x,y);lastE=[x,y];
  if(mode==='hand'){drag={t:'pan',sx:e.clientX,sy:e.clientY,x:view.x,y:view.y};return}
  if(mode==='lasso'){const b=selBox();
    if(b&&D([x,y],[b.x1,b.y1])<40){drag={t:'scale',b,sx:x,sy:y}}
    else if(b&&x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1){drag={t:'move',b,sx:x,sy:y}}
    if(drag){xf={ox:b.x0,oy:b.y0,k:1,dx:0,dy:0};rebuild(new Set(sel.items));return}
    sel=null;lassoPath=[[x,y]];paint();return}
  if(mode==='se'){erSaved=false;strokeErase([x,y]);drawing={t:'se'};return}
  if(mode==='er'){erSaved=false;pointErase([x,y]);drawing={t:'er'};return}
  const pr=e.pointerType==='pen'&&e.pressure?e.pressure:.5;
  if(mode==='hl')drawing={t:'hl',c:color==='#111111'&&!isLight()?'#FFE94D':color,a:.35,w:HL_WS[widx],p:[[x,y]],closed:false};
  else drawing={t:'pen',c:color,g:glowFor(color),w:PEN_WS[widx]*(0.7+0.6*pr),p:[[x,y]],closed:false};
  anchor=null;arm(x,y);paint()});
ink.addEventListener('pointermove',e=>{const[x,y]=P(e);track(x,y);if(e.pointerId!==activeId)return;
  const evs=e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e];
  if(drag&&drag.t==='pan'){view.x=drag.x+e.clientX-drag.sx;view.y=drag.y+e.clientY-drag.sy;clampView();applyView();return}
  if(drag){const b=drag.b;if(drag.t==='move'){xf.dx=x-drag.sx;xf.dy=y-drag.sy}else{xf.k=Math.max(.15,D([x,y],[b.x0,b.y0])/Math.max(1,D([b.x1,b.y1],[b.x0,b.y0])))}paint();return}
  if(lassoPath){evs.forEach(ev=>lassoPath.push(P(ev)));paint();return}
  if(!drawing)return;
  if(drawing.t==='se'||drawing.t==='er'){const fn=drawing.t==='se'?strokeErase:pointErase;evs.forEach(ev=>{const q=P(ev);eraseAlong(lastE,q,fn);lastE=q});return}
  if(drawing.snapped)return;
  evs.forEach(ev=>{const q=P(ev),l=drawing.p[drawing.p.length-1];if(D(q,l)>1.5)drawing.p.push(q)});arm(x,y);paint()});
function end(e){if(e&&e.pointerId!==activeId)return;activeId=null;clearTimeout(holdT);
  if(drag&&drag.t==='pan'){drag=null;return}
  if(drag){const moved=xf&&(xf.dx||xf.dy||xf.k!==1);if(moved){const ni=sel.items.map(s=>xfStroke(s,xf));save();replaceItems(sel.items,ni);commit()}drag=null;xf=null;rebuild();return}
  if(lassoPath){sel=lassoSelect(lassoPath);lassoPath=null;paint();return}
  if(!drawing)return;const s=drawing;drawing=null;
  if(s.t==='se'||s.t==='er'){if(erSaved)commit();return}
  save();delete s.snapped;s.p=s.p.map(R1);strokes().push(s);rebuild();commit()}
ink.addEventListener('pointerup',end);ink.addEventListener('pointercancel',end);
addEventListener('pointermove',e=>{if(e.target.closest&&e.target.closest('#tb,#bpop'))return;const[x,y]=P(e);track(x,y)});

// ---------------- toolbar ----------------
const tb=document.createElement('div');tb.id='tb';
const B=[['pen','펜'],['hl','형광펜'],['se','획<br>지우개'],['er','정밀<br>지우개'],['lasso','올가미'],['shape','도형'],['w','굵기'],['clr','전체<br>지우기'],['g'],
  ...COLORS.map(c=>[c[0],c[1]]),['g'],['undo','↶<br>되돌리기'],['redo','↷<br>복구'],['zoom','확대<br>축소'],['img','사진'],['add','+ 페이지'],['pdf','PDF<br>공유'],['hand','손<br>이동'],['home','목록'],['g'],
  ['prev','◀'],['next','▶'],['fs','전체<br>화면'],['ori','가로<br>세로'],['hide','도구<br>숨기기'],['thumb','미리<br>보기'],['pgn','']];
tb.innerHTML=B.map(([k,l])=>k==='g'?'<div class="gap"></div>':k==='pgn'?'<button class="pgn" id="pgn" data-k="pgn" title="쪽 번호로 이동 (G)"></button>':k[0]==='#'?`<button class="sw" data-k="${k}" title="${l}" style="background:${k};${k==='#111111'?'border-color:#555':''}"></button>`:`<button data-k="${k}">${l}</button>`).join('');
document.body.appendChild(tb);
const pop=document.createElement('div');pop.id='bpop';document.body.appendChild(pop);
function closePop(){pop.style.display='none'}
function openPop(btn,items){pop.innerHTML=items.map((it,i)=>`<button data-i="${i}" class="${it.warn?'warn':''}">${it.l}</button>`).join('');pop.style.display='flex';
  const r=btn.getBoundingClientRect(),tr=tb.getBoundingClientRect();if(document.body.classList.contains('tbh')){pop.style.right=Math.max(8,innerWidth-r.right)+'px';pop.style.top=Math.max(8,tr.top-pop.offsetHeight-8)+'px'}else{pop.style.right=(innerWidth-tr.left+8)+'px';pop.style.top=Math.max(8,Math.min(r.top,innerHeight-pop.offsetHeight-8))+'px'}
  pop.onclick=e=>{const b=e.target.closest('button');if(!b)return;closePop();items[+b.dataset.i].f()}}
addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('#bpop,#tb')))closePop()},true);
function flash(b){b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500)}
function pgUI(){const el=document.getElementById('pgn');if(el)el.textContent=(cur+1)+' / '+pages.length}
function wUI(){const b=tb.querySelector('[data-k="w"]');const d=[8,13,20][widx];b.innerHTML=`<span style="display:inline-block;width:${d}px;height:${d}px;border-radius:50%;background:currentColor;vertical-align:middle"></span><br>굵기`}
function setMode(m,force){const nm=force?m:(mode===m?'':m);if(nm!=='lasso')sel=null;mode=nm;['pen','hl','er','se','laser','spot','lasso','hand'].forEach(x=>document.body.classList.toggle('m-'+x,mode===x));ui();paint()}
function ui(){tb.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;b.classList.toggle('on',k===mode||(k[0]==='#'&&(mode==='pen'||mode==='hl')&&k===color))});tb.classList.toggle('act',!!mode)}
function undo(){const h=HIST[pid()];if(h&&h.length){(REDO[pid()]=REDO[pid()]||[]).push(strokes().slice());setStrokes(h.pop());sel=null;rebuild();commit()}}
function redo(){const r=REDO[pid()];if(r&&r.length){(HIST[pid()]=HIST[pid()]||[]).push(strokes().slice());setStrokes(r.pop());sel=null;rebuild();commit()}}
function clearPage(){if(strokes().length){save();setStrokes([]);sel=null;rebuild();commit()}}
function addPage(bg){const b={id:'b'+Date.now().toString(36),after:pid(),bg};state.blanks.push(b);layout();show(cur+1);commit()}
function delPage(){const id=pid();const b=state.blanks.find(x=>x.id===id);if(!b||pages.length<2)return false;if(!confirm('이 페이지를 지울까요? (판서도 같이 지워져요)'))return true;
  state.blanks.forEach(x=>{if(x.after===id)x.after=b.after});state.blanks=state.blanks.filter(x=>x!==b);delete state.ink[id];pages[cur].remove();const c=cur;layout();show(Math.max(0,c-1));commit();return true}
const fsToggle=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})};
tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;e.stopPropagation();
  if(k==='prev')prev();else if(k==='next')next();
  else if(k[0]==='#'){if(sel&&mode==='lasso')selColor(k);else{color=k;setMode(mode==='hl'?'hl':'pen',true)}}
  else if(k==='undo')undo();else if(k==='redo')redo();else if(k==='clr')clearPage();
  else if(k==='w'){widx=(widx+1)%3;wUI()}
  else if(k==='fs')fsToggle();
  else if(k==='home')location.href=BASE+'index.html';
  else if(k==='thumb'){closePop();openThumbs()}
  else if(k==='pgn'){closePop();openGo()}
  else if(k==='shape'){const it=[];if(sel&&mode==='lasso')it.push({l:'선택한 것 도형으로 바꾸기',f:()=>{if(!selShape())flash(b)}});
    it.push({l:'좌표평면 (연한 모눈)',f:insertCoord},{l:'수직선',f:insertNumLine});openPop(b,it)}
  else if(k==='add'){const it=[{l:'빈 페이지 (검정)',f:()=>addPage('black')},{l:'빈 페이지 (흰색)',f:()=>addPage('white')},{l:'모눈 페이지 (검정)',f:()=>addPage('grid')},{l:'모눈 페이지 (흰색)',f:()=>addPage('wgrid')}];
    if(pages[cur].classList.contains('blank')&&pages.length>1)it.push({l:'이 페이지 지우기',warn:1,f:()=>{if(!delPage())flash(b)}});
    if(lessonSlides.length)it.push({l:'모든 페이지 판서 지우기',warn:1,f:()=>{if(confirm('이 강의안의 모든 판서를 지울까요?')){for(const id in state.ink){(HIST[id]=HIST[id]||[]).push(state.ink[id].slice())}state.ink={};rebuild();commit()}}});
    openPop(b,it)}
  else if(k==='img')fileIn.click();
  else if(k==='zoom')openPop(b,[{l:'확대 +',f:()=>zoomAt(view.z*1.4,innerWidth/2,innerHeight/2)},{l:'축소 −',f:()=>zoomAt(view.z/1.4,innerWidth/2,innerHeight/2)},{l:'원래 크기',f:()=>zoomAt(1,0,0)},{l:'손으로 옮기기',f:()=>setMode('hand',true)}]);
  else if(k==='pdf')openPop(b,[{l:'공유 · 출력용 정답 빼고',f:()=>sharePDF(true,true)},{l:'공유 · 출력용 정답 포함',f:()=>sharePDF(true,false)},{l:'공유 · 화면 그대로 (검정 바탕)',f:()=>sharePDF(false,false)},{l:'인쇄 · 출력용 정답 빼고',f:()=>exportPDF(true,true)},{l:'인쇄 · 출력용 정답 포함',f:()=>exportPDF(true,false)}]);
  else if(k==='ori'){const h=!document.body.classList.contains('tbh');document.body.classList.toggle('tbh',h);try{localStorage.setItem('allfit-tbori',h?'h':'v')}catch(_){}closePop();fitTb()}
  else if(k==='hide'){const h=!document.body.classList.contains('tbhide');document.body.classList.toggle('tbhide',h);b.innerHTML=h?'도구<br>펼치기':'도구<br>숨기기';closePop();fitTb()}
  else setMode(k)});
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();
  if(navOpen){e.preventDefault();navKey(k);return}
  if(k==='g'){e.preventDefault();openGo();return}
  if(k==='m'||k==='o'){e.preventDefault();openThumbs();return}
  if(['arrowright','pagedown',' ','enter','arrowdown'].includes(k)){e.preventDefault();next();return}
  if(['arrowleft','pageup','backspace','arrowup'].includes(k)){e.preventDefault();prev();return}
  if((e.ctrlKey||e.metaKey)&&(k==='y'||(k==='z'&&e.shiftKey))){e.preventDefault();redo();return}
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();undo();return}
  if(k==='f')fsToggle();if(k==='y')redo();if(k==='z')undo();
  if(k==='p')setMode('pen');if(k==='h')setMode('hl');if(k==='e')setMode('er');if(k==='w')setMode('se');if(k==='v')setMode('lasso');
  if(k==='+'||k==='=')zoomAt(view.z*1.25,innerWidth/2,innerHeight/2);if(k==='-')zoomAt(view.z/1.25,innerWidth/2,innerHeight/2);if(k==='0')zoomAt(1,0,0);
  if(k==='delete'&&sel)selDel();
  if(k>='1'&&k<='8'){color=COLORS[+k-1][0];setMode(mode==='hl'?'hl':'pen',true)}
  if(k==='escape'){closePop();if(mode)setMode('',true)}});
// ---- 쪽 이동 · 미리보기 ----
const nstyle=document.createElement('style');nstyle.textContent=`
#tb button.pgn{grid-column:1/3;height:34px;font-size:15px;color:#c3c7cd}body.tbh #tb button.pgn{grid-column:auto;height:38px;font-size:12px}
#bnav-ov{position:fixed;inset:0;z-index:210;display:none;background:rgba(0,0,0,.93);font-family:'Malgun Gothic',sans-serif;color:#e8eaed}
#bnav-ov button{font-family:'Malgun Gothic',sans-serif;font-weight:700;cursor:pointer;border-radius:14px;border:1px solid #333;background:#16181a;color:#e8eaed;touch-action:manipulation}
#bnav-ov button.main{background:#2EF2C2;border-color:#2EF2C2;color:#000}
#bnav-ov .top{position:absolute;left:0;right:0;top:0;height:70px;display:flex;align-items:center;gap:12px;padding:0 20px;font-size:20px;font-weight:700}
#bnav-ov .top span{margin-right:auto}#bnav-ov .top button{font-size:17px;padding:11px 20px}
#bnav-ov .grid{position:absolute;left:0;right:0;top:70px;bottom:0;overflow-y:auto;touch-action:pan-y;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;align-content:start;padding:6px 20px 24px}
#bnav-ov .card{position:relative;overflow:hidden;border:2px solid #34373b;border-radius:12px;background:#000;cursor:pointer;box-sizing:border-box}
#bnav-ov .card.cur{border-color:#2EF2C2;box-shadow:0 0 0 2px #2EF2C2}
#bnav-ov .card b{position:absolute;left:6px;bottom:6px;z-index:3;background:#26282b;color:#fff;border-radius:8px;padding:2px 9px;font-size:14px}
#bnav-ov .tin{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;pointer-events:none}
#bnav-ov .tin>.slide{position:absolute;inset:0;display:block!important}
#bnav-ov .tin *{transition:none!important;animation:none!important}
#bnav-ov .tin>img{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:60}
#bnav-ov .pad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:330px;background:#0b0c0d;border:1px solid #2EF2C2;border-radius:22px;padding:20px;text-align:center}
#bnav-ov .num{font-size:44px;font-weight:700;margin-bottom:14px}#bnav-ov .num small{font-size:20px;color:#8A8F98}
#bnav-ov .keys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#bnav-ov .keys button{height:62px;font-size:26px}
#bnav-ov .row{display:flex;gap:8px;margin-top:10px}#bnav-ov .row button{flex:1;height:50px;font-size:16px}
`;document.head.appendChild(nstyle);
const nov=document.createElement('div');nov.id='bnav-ov';document.body.appendChild(nov);
let navOpen='',typed='';
['pointerdown','pointermove','pointerup','click'].forEach(t=>nov.addEventListener(t,e=>e.stopPropagation()));
function closeNav(){navOpen='';nov.style.display='none';nov.innerHTML=''}
function goPage(n){if(!(n>=1))return false;closeNav();show(Math.min(pages.length,n)-1);return true}
function thumbScale(){nov.querySelectorAll('.card').forEach(c=>{c.style.height=(c.offsetWidth*9/16)+'px';c.firstChild.style.transform='scale('+(c.clientWidth/W)+')'})}
function openThumbs(){navOpen='thumb';nov.style.display='block';
  nov.innerHTML='<div class="top"><span>미리보기 · 누르면 그 쪽으로</span><button data-n="go">번호로 이동</button><button data-n="close">닫기</button></div><div class="grid"></div>';
  const grid=nov.querySelector('.grid'),cs=getComputedStyle(st);
  pages.forEach((pg,i)=>{const card=document.createElement('div');card.className='card'+(i===cur?' cur':'');card.dataset.i=i;
    const tin=document.createElement('div');tin.className='tin';tin.style.cssText='font-family:'+cs.fontFamily+';color:'+cs.color+';font-weight:'+cs.fontWeight+';word-break:keep-all';
    const cl=pg.cloneNode(true);cl.classList.add('on');cl.querySelectorAll('[data-b]').forEach(e=>e.classList.add('in'));['lit','off','one'].forEach(k=>cl.querySelectorAll('[data-'+k+']').forEach(e=>e.classList.add(k)));
    if(pg.classList.contains('blank'))tin.style.background=/bg-white|bg-wgrid/.test(pg.className)?'#fff':'#000';
    tin.appendChild(cl);
    if((state.ink[pg.dataset.id]||[]).length){const im=new Image();im.src=inkImage(pg.dataset.id,false);tin.appendChild(im)}
    const no=document.createElement('b');no.textContent=i+1;card.appendChild(tin);card.appendChild(no);grid.appendChild(card)});
  thumbScale();const c=grid.querySelector('.cur');if(c)grid.scrollTop=Math.max(0,c.offsetTop-grid.offsetTop-grid.clientHeight/3)}
function goUI(){const el=nov.querySelector('.num');if(el)el.innerHTML=(typed||'<span style="color:#55595f">'+(cur+1)+'</span>')+' <small>/ '+pages.length+'쪽</small>'}
function openGo(){navOpen='go';typed='';nov.style.display='block';
  nov.innerHTML='<div class="pad"><div class="num"></div><div class="keys">'+['1','2','3','4','5','6','7','8','9','⌫','0'].map(k=>'<button data-d="'+k+'">'+k+'</button>').join('')+'<button class="main" data-n="enter">이동</button></div><div class="row"><button data-n="thumb">미리보기</button><button data-n="close">닫기</button></div></div>';goUI()}
function typeKey(k){if(k==='⌫')typed=typed.slice(0,-1);else{const v=typed+k;typed=+v>pages.length?String(pages.length):(+v?v:'')}goUI()}
function navKey(k){if(k==='escape')closeNav();else if(navOpen==='go'){if(/^[0-9]$/.test(k))typeKey(k);else if(k==='backspace')typeKey('⌫');else if(k==='enter'){if(!goPage(+typed))closeNav()}}}
nov.addEventListener('click',e=>{const card=e.target.closest('.card');if(card){goPage(+card.dataset.i+1);return}
  const b=e.target.closest('button');if(!b){if(e.target===nov&&navOpen==='go')closeNav();return}
  if(b.dataset.d)typeKey(b.dataset.d);else if(b.dataset.n==='enter'){if(!goPage(+typed))closeNav()}else if(b.dataset.n==='thumb')openThumbs();else if(b.dataset.n==='go')openGo();else closeNav()});
addEventListener('resize',()=>{if(navOpen==='thumb')thumbScale()});
// ---- 엔터 동그라미 (도구 막대 왼쪽) ----
const bnext=document.createElement('button'),bprev=document.createElement('button');bnext.id='bnext';bprev.id='bprev';bnext.className=bprev.className='bnav';bnext.innerHTML='▶';bprev.innerHTML='◀';bnext.title='다음 (엔터)';bprev.title='이전';
document.body.appendChild(bnext);document.body.appendChild(bprev);
[bnext,bprev].forEach(b=>{b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();closePop();(b===bnext?next:prev)()})});
const handle=document.createElement('button');handle.id='bhandle';handle.textContent='도구';document.body.appendChild(handle);
handle.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();document.body.classList.remove('tbhide');fitTb()});
function placeNav(){const hid=false;if(!hid&&document.body.classList.contains('tbh')){const r=tb.getBoundingClientRect();bnext.style.left=(innerWidth-62)+'px';bnext.style.top=(r.top-60)+'px';bprev.style.left=(r.left-82)+'px';bprev.style.top=(innerHeight-46)+'px';return}const r=hid?{left:innerWidth-34,top:innerHeight*.2,height:innerHeight*.6}:tb.getBoundingClientRect();const x=r.left-14;bnext.style.left=(x-50)+'px';bnext.style.top=Math.min(innerHeight-62,r.top+r.height*.62)+'px';bprev.style.left=(x-30)+'px';bprev.style.top=(parseFloat(bnext.style.top)-36)+'px'}
function fitTb(){if(document.body.classList.contains('tbh')){tb.style.transform='';placeNav();return}tb.style.transform='translateY(-50%)';const h=tb.offsetHeight,k=Math.min(1,(innerHeight-16)/h,Math.max(.5,innerWidth/1400));tb.style.transform='translateY(-50%) scale('+k+')';placeNav()}
try{if(localStorage.getItem('allfit-tbori')==='h')document.body.classList.add('tbh')}catch(_){}
addEventListener('resize',fitTb);setTimeout(fitTb,0);
wUI();setMode(mode,true);
Promise.all([document.fonts&&document.fonts.ready||0,ready]).then(()=>{layout();show(0)});
window.__board={exportPDF,zoomAt,view,state:()=>state,strokes,recognize,show,setMode,insertCoord,insertNumLine,get sel(){return sel},get cur(){return cur},get pages(){return pages}};
})();
