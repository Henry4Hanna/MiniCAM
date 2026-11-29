/* MINI CAM by Ryan Nguyen — app part 9 of 9: 3D modelling the Fusion / SolidWorks way.
   Tap a face → sketch on it or press-pull it; drag the arrow to extrude (out = join, in = cut);
   a timeline of sketches and features; a view cube. Loads after the other parts and shares their scope. */

/* ---------- sketch planes ---------- */
const PLN0={XY:{o:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1]},XZ:{o:[0,0,0],u:[1,0,0],v:[0,0,1],n:[0,-1,0]},YZ:{o:[0,0,0],u:[0,1,0],v:[0,0,1],n:[1,0,0]}};
const plTo3=(pl,x,y,z)=>[pl.o[0]+pl.u[0]*x+pl.v[0]*y+pl.n[0]*(z||0),pl.o[1]+pl.u[1]*x+pl.v[1]*y+pl.n[1]*(z||0),pl.o[2]+pl.u[2]*x+pl.v[2]*y+pl.n[2]*(z||0)];
const plTo2=(pl,p)=>{const d=v3s(p,pl.o);return[v3d(d,pl.u),v3d(d,pl.v)];};
function planeOfFace(n,w){const N=v3n(n);let u;if(Math.abs(N[2])>0.9)u=[1,0,0];else if(Math.abs(N[2])<0.1)u=Math.abs(N[0])>0.9?[0,-Math.sign(N[0])||1,0].map(x=>-x):v3n([-N[1],N[0],0]);else u=v3n([-N[1],N[0],0]);
 u=v3n(v3a(u,N,-v3d(u,N)));const v=v3x(N,u);return{o:v3a([0,0,0],N,w),u,v,n:N};}
const SKS=()=>{const c=CD();if(!c.sks)c.sks=[];return c.sks;};
const skById=id=>SKS().find(s=>s.id===id);
const mainEnts=()=>{const c=CD();return c._main||c.ents;};

/* ---------- faces of the current solid ---------- */
function m3Proj(){return CADV._pj||null;}
function faceAt(x,y){const R=cSolid(),ps=R.ps||[],P=CADV._pj;if(!P||!ps.length)return null;let best=null,bz=-1e18;
 for(let i=0;i<ps.length;i++){const p=ps[i],V=p.v.map(v=>P(v[0],v[1],v[2]));for(let k=1;k<V.length-1;k++){const A=V[0],B=V[k],C_=V[k+1],den=(B[1]-C_[1])*(A[0]-C_[0])+(C_[0]-B[0])*(A[1]-C_[1]);if(Math.abs(den)<1e-9)continue;
  const l1=((B[1]-C_[1])*(x-C_[0])+(C_[0]-B[0])*(y-C_[1]))/den,l2=((C_[1]-A[1])*(x-C_[0])+(A[0]-C_[0])*(y-C_[1]))/den,l3=1-l1-l2;if(l1<-1e-3||l2<-1e-3||l3<-1e-3)continue;const z=-(l1*A[2]+l2*B[2]+l3*C_[2]);if(z>bz){bz=z;best=i;}}}
 if(best==null)return null;return faceCluster(ps,best);}
function faceCluster(ps,seed){const p0=ps[seed],B=SO.box(ps),span=Math.max(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1,eps=span*2e-5;
 const cop=[];ps.forEach((p,i)=>{if(v3d(p.n,p0.n)>0.99999&&Math.abs(p.w-p0.w)<eps*5)cop.push(i);});
 // connected through shared points (a vertex of one on an edge of the other)
 const onSeg=(m,a,b)=>{const ab=v3s(b,a),L2=v3d(ab,ab)||1e-18,t=Math.max(0,Math.min(1,v3d(v3s(m,a),ab)/L2));return Math.hypot(...v3s(m,v3a(a,ab,t)))<eps*5;};
 const touch=(A,Bp)=>{for(const v of A.v)for(let k=0;k<Bp.v.length;k++)if(onSeg(v,Bp.v[k],Bp.v[(k+1)%Bp.v.length]))return true;for(const v of Bp.v)for(let k=0;k<A.v.length;k++)if(onSeg(v,A.v[k],A.v[(k+1)%A.v.length]))return true;return false;};
 const inC=new Set([seed]),q=[seed];const rest=new Set(cop);rest.delete(seed);while(q.length){const a=q.pop();for(const b of[...rest])if(touch(ps[a],ps[b])){rest.delete(b);inC.add(b);q.push(b);}}
 const polys=[...inC].map(i=>ps[i]),pl=planeOfFace(p0.n,p0.w);
 // outline: edges of the neighbouring (non-coplanar) faces that lie in this plane and touch this face
 const P2=polys.map(p=>p.v.map(v=>plTo2(pl,v))),pip=(pt,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
 const d2s=(m,a,b)=>{const ab=[b[0]-a[0],b[1]-a[1]],L2=ab[0]*ab[0]+ab[1]*ab[1]||1e-18,t=Math.max(0,Math.min(1,((m[0]-a[0])*ab[0]+(m[1]-a[1])*ab[1])/L2));return Math.hypot(a[0]+ab[0]*t-m[0],a[1]+ab[1]*t-m[1]);};
 const nearFace=m=>P2.some(Q=>pip(m,Q)||Q.some((a,k)=>d2s(m,a,Q[(k+1)%Q.length])<eps*20));
 const segs=[],seen=new Set(),K=q=>Math.round(q[0]/eps)+','+Math.round(q[1]/eps);
 ps.forEach((p,i)=>{if(inC.has(i)||Math.abs(v3d(p.n,p0.n))>0.99999)return;const V=p.v;for(let k=0;k<V.length;k++){const a=V[k],b=V[(k+1)%V.length];if(Math.abs(v3d(p0.n,a)-p0.w)>eps*5||Math.abs(v3d(p0.n,b)-p0.w)>eps*5)continue;
  const A2=plTo2(pl,a),B2=plTo2(pl,b);if(Math.hypot(B2[0]-A2[0],B2[1]-A2[1])<eps)continue;const ka=K(A2),kb=K(B2),key=ka<kb?ka+'|'+kb:kb+'|'+ka;if(seen.has(key))continue;if(!nearFace([(A2[0]+B2[0])/2,(A2[1]+B2[1])/2]))continue;seen.add(key);segs.push([A2,B2]);}});
 return{polys,pl,segs,n:p0.n,w:p0.w,loops:chainSegs(segs,eps*10)};}
function chainSegs(segs,tol){const used=new Array(segs.length).fill(false),loops=[],near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<tol;
 for(let s=0;s<segs.length;s++){if(used[s])continue;used[s]=true;const L=[segs[s][0],segs[s][1]];for(let g=0;g<segs.length;g++){const end=L[L.length-1];let f=-1,rev=false;for(let k=0;k<segs.length;k++){if(used[k])continue;if(near(segs[k][0],end)){f=k;break;}if(near(segs[k][1],end)){f=k;rev=true;break;}}if(f<0)break;used[f]=true;L.push(rev?segs[f][0]:segs[f][1]);if(near(L[L.length-1],L[0]))break;}
  if(L.length>3&&near(L[L.length-1],L[0])){L.pop();// drop points that sit on a straight run
   const out=[];for(let i=0;i<L.length;i++){const a=L[(i-1+L.length)%L.length],b=L[i],c=L[(i+1)%L.length];const cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),l=Math.hypot(b[0]-a[0],b[1]-a[1])*Math.hypot(c[0]-b[0],c[1]-b[1]);if(l>0&&Math.abs(cr)/l<1e-4)continue;out.push(b);}if(out.length>2)loops.push(out);}}
 return loops;}

/* ---------- sketch mode ---------- */
function skNew(pl,name,refLoops){const c=CD(),id=cid(),n=SKS().length+1,vi=LANG==='vi';const sk={id,name:name||(vi?'Phác thảo ':'Sketch ')+n,pl,ents:[]};
 if(refLoops){LAYS();if(!c.layers.find(l=>l.id==='ref'))c.layers.push({id:'ref',vi:'Tham chiếu',en:'Reference',col:'#8a939b',lt:'dash',vis:true,lock:true});for(const L of refLoops)for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];sk.ents.push({id:cid(),t:'line',a:a.map(r4),b:b.map(r4),layer:'ref'});}}
 SKS().push(sk);return sk;}
function skEnter(id){const c=CD(),sk=skById(id);if(!sk)return;if(CADV.sk)skFinish(false);c._main=c.ents;c.ents=sk.ents;CADV.sk=id;CADV.sel=null;CADV.msel=[];CADV.hist=[];CADV.fut=[];S.tab='cad';persist();render();
 setTimeout(()=>{try{cFit&&cFit();}catch(_){}},60);toast(LANG==='vi'?'Đang vẽ trên mặt — vẽ hình kín rồi bấm Xong':'Sketching on the face — draw a closed shape, then tap Done');}
function skFinish(extrude,quiet){const c=CD(),sk=skById(CADV.sk);if(!sk||!c._main){CADV.sk=null;return;}sk.ents=c.ents;c.ents=c._main;delete c._main;CADV.sk=null;CADV.hist=[];CADV.fut=[];SOLC.key=null;
 if(extrude){const prof=sk.ents.filter(e=>e.layer!=='ref'&&e.t!=='dim'),L=cLoopsE(prof);if(L.length){const ids=[...new Set(L.flatMap(l=>l.ids))];m3StartExtrude(sk,ids);return;}else toast(LANG==='vi'?'Chưa có hình kín để đùn':'No closed shape to extrude');}
 persist();if(quiet)return;if(S.tab==='cad'){S.tab='solid';}render();}
function skBanner(){if(!CADV.sk||S.tab!=='cad')return'';const sk=skById(CADV.sk),vi=LANG==='vi';if(!sk)return'';
 return`<div class="skban"><b>${esc(sk.name)}</b><span class="sub">${vi?'vẽ trên mặt đã chọn':'on the picked face'}</span><button class="btn sm pri" data-m3="skdone">${vi?'Xong → Đùn':'Done → Extrude'}</button><button class="btn sm" data-m3="skexit">${vi?'Thoát':'Close'}</button></div>`;}

/* ---------- extrude with a drag arrow ---------- */
function m3StartExtrude(sk,ids){const c=CD(),mm=c.units==='mm';const f={id:cid(),type:'extrude',op:'join',on:true,prof:ids,prof2:[],path:[],axis:'x',angle:360,start:0,plane:{...sk.pl},sk:sk.id,off:0,mv:[0,0,0],h:mm?5:0.25,dir:'up',z0:0,draft:0,topK:'',topR:0.06,botK:'',botR:0.06,shell:0,shellOpen:'top',name:''};
 cPush();c.feats.push(f);CADV.dx={fid:f.id};CADV.face=null;persist();S.tab='solid';render();}
function m3SetDist(f,d){const c=CD(),eps=(c.units==='mm'?0.002:0.0001);if(d>=0){f.op='join';f.dir='up';f.h=+Math.max(eps*10,d).toFixed(4);f.z0=0;}else{f.op='cut';f.dir='down';f.h=+Math.max(eps*10,-d).toFixed(4);f.z0=eps;}}
const m3Dist=f=>f.op==='cut'?-(+f.h):+f.h;
function m3Panel(){const vi=LANG==='vi',c=CD();if(CADV.dx){const f=(c.feats||[]).find(x=>x.id===CADV.dx.fid);if(!f){CADV.dx=null;return'';}const d=m3Dist(f);
  return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Đùn':'Extrude'}</b><span class="chip" style="${d<0?'background:#d93a3a;color:#fff':'background:var(--acc);color:#fff'}">${d<0?(vi?'Cắt':'Cut'):(vi?'Nối':'Join')}</span><input type="number" step="any" id="m3d" value="${+d.toFixed(4)}" style="width:86px" aria-label="${vi?'Khoảng đùn (âm = cắt vào)':'Distance (negative cuts in)'}"><span class="sub" style="font-size:12px">${vi?'kéo mũi tên':'drag the arrow'}</span><button class="mini" data-m3="dxok" aria-label="OK">✓</button><button class="mini" data-m3="dxno" aria-label="${vi?'Bỏ':'Cancel'}">✕</button></div>`;}
 if(CADV.face){return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Mặt đã chọn':'Face'}</b><button class="btn sm pri" data-m3="sketch">${vi?'Vẽ trên mặt':'Sketch on face'}</button><button class="btn sm" data-m3="press">${vi?'Kéo / đẩy mặt':'Press-pull'}</button><button class="mini" data-m3="unface" aria-label="${vi?'Bỏ chọn':'Clear'}">✕</button></div>`;}
 return'';}
/* arrow: from the profile centre along the plane normal */
function m3Arrow(){const c=CD(),f=CADV.dx&&(c.feats||[]).find(x=>x.id===CADV.dx.fid);if(!f||!CADV._pj)return null;const pl=typeof f.plane==='object'?f.plane:PLN0[f.plane||'XY'];const L=cLoopsE(cEntsOf(f.prof));if(!L.length)return null;
 let cx=0,cy=0,n=0;for(const l of L)for(const p of l.outer||l.P||[]){cx+=p[0];cy+=p[1];n++;}if(!n)return null;cx/=n;cy/=n;const d=m3Dist(f),B=SO.box(cSolid().ps||[[0,0,0]].map(v=>({v:[v]})));const span=Math.max(0.5,Math.hypot(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1);
 const base=plTo3(pl,cx,cy,0),tip=plTo3(pl,cx,cy,d+(d>=0?1:-1)*span*0.12),P=CADV._pj;return{base,tip,B2:P(...base),T2:P(...tip),pl,f,span};}

/* ---------- drawing on top of the 3D view ---------- */
function m3Draw(g,PJ,W,H,ps){CADV._pj=PJ;const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#ff6a13';
 // sketches shown as thin blue lines on their planes
 for(const sk of SKS()){if(sk.hide)continue;g.strokeStyle=sk.id===CADV.skHi?acc:'rgba(36,87,214,.85)';g.lineWidth=1.2;for(const e of sk.ents){if(e.t==='dim')continue;let q;try{q=cEnt2P(e);}catch(_){continue;}const P=q.P;if(P.length<2)continue;g.setLineDash(e.layer==='ref'?[4,3]:[]);g.beginPath();P.forEach((p,i)=>{const s_=PJ(...plTo3(sk.pl,p[0],p[1],0));i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});if(q.closed)g.closePath();g.stroke();}}g.setLineDash([]);
 if(CADV.face){const F=CADV.face;g.fillStyle='rgba(36,87,214,.28)';g.strokeStyle='#2457d6';g.lineWidth=2;for(const p of F.polys){g.beginPath();p.v.forEach((v,i)=>{const s_=PJ(...v);i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});g.closePath();g.fill();}
  for(const L of F.loops){g.beginPath();L.forEach((p,i)=>{const s_=PJ(...plTo3(F.pl,p[0],p[1],0));i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});g.closePath();g.stroke();}}
 const A=m3Arrow();if(A){const[a,b]=[A.B2,A.T2],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);g.strokeStyle=acc;g.fillStyle=acc;g.lineWidth=3;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.beginPath();g.moveTo(b[0]+Math.cos(ang)*12,b[1]+Math.sin(ang)*12);g.lineTo(b[0]+Math.cos(ang+2.5)*10,b[1]+Math.sin(ang+2.5)*10);g.lineTo(b[0]+Math.cos(ang-2.5)*10,b[1]+Math.sin(ang-2.5)*10);g.closePath();g.fill();g.beginPath();g.arc(b[0],b[1],14,0,7);g.globalAlpha=.18;g.fill();g.globalAlpha=1;
  const d=m3Dist(A.f);g.font='700 13px Inter,system-ui,sans-serif';g.textAlign='left';const t=(d>=0?'+':'')+fl(d*(CD().units==='mm'?1/25.4:1),3);g.fillStyle='rgba(0,0,0,.65)';const tw=g.measureText(t).width;g.fillRect(b[0]+16,b[1]-10,tw+10,20);g.fillStyle='#fff';g.fillText(t,b[0]+21,b[1]+5);}
 m3Cube();}

/* ---------- view cube ---------- */
const CUBEV={top:[0,0.001],front:[0,1.5707],right:[-1.5708,1.5707],back:[3.14159,1.5707],left:[1.5708,1.5707],iso:[-0.6,0.95]};
function m3Cube(){const cv=$('#m3cube');if(!cv)return;const dpr=Math.min(2,devicePixelRatio||1),W=72,H=72;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const vi=LANG==='vi';
 const yaw=CADV.yaw,pitch=CADV.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),s=17,PJ=(x,y,z)=>{const xr=x*cy-y*sy,yr=x*sy+y*cy;return[W/2+xr*s,H/2-(yr*cp+z*sp)*s,yr*sp-z*cp];};
 const F=[['top',[0,0,1],vi?'TRÊN':'TOP'],['front',[0,-1,0],vi?'TRƯỚC':'FRONT'],['right',[1,0,0],vi?'PHẢI':'RIGHT'],['back',[0,1,0],vi?'SAU':'BACK'],['left',[-1,0,0],vi?'TRÁI':'LEFT'],['bottom',[0,0,-1],vi?'DƯỚI':'BTM']];
 const out=[];for(const[k,n,l]of F){const u=Math.abs(n[2])>0.5?[1,0,0]:[-n[1],n[0],0],w=v3x(n,u),C_=[n[0],n[1],n[2]],Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>PJ(C_[0]+u[0]*a+w[0]*b,C_[1]+u[1]*a+w[1]*b,C_[2]+u[2]*a+w[2]*b)),z=Q.reduce((a,q)=>a+q[2],0)/4;
  const cr=(Q[1][0]-Q[0][0])*(Q[2][1]-Q[0][1])-(Q[1][1]-Q[0][1])*(Q[2][0]-Q[0][0]);out.push({k,l,Q,z,front:cr<0});}
 out.sort((a,b)=>b.z-a.z);CADV._cube=[];const isD=isDark();
 for(const f of out){if(!f.front)continue;g.beginPath();f.Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=CADV._cubeHot===f.k?'rgba(255,106,19,.85)':isD?'rgba(60,68,80,.92)':'rgba(236,240,244,.95)';g.fill();g.strokeStyle=isD?'#8a939b':'#6b737a';g.lineWidth=1;g.stroke();
  const cx=f.Q.reduce((a,q)=>a+q[0],0)/4,cy2=f.Q.reduce((a,q)=>a+q[1],0)/4,area=Math.abs((f.Q[1][0]-f.Q[0][0])*(f.Q[3][1]-f.Q[0][1])-(f.Q[1][1]-f.Q[0][1])*(f.Q[3][0]-f.Q[0][0]));if(area>160){g.fillStyle=isD?'#e6edf3':'#24292f';g.font='700 8.5px Inter,system-ui,sans-serif';g.textAlign='center';g.fillText(f.l,cx,cy2+3);}CADV._cube.push(f);}}
function m3CubeHit(x,y){for(const f of(CADV._cube||[]).slice().reverse()){let c=false;const Q=f.Q;for(let i=0,j=3;i<4;j=i++){const a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}if(c)return f.k;}return null;}
function m3ViewTo(k){const t=CUBEV[k];if(!t){toast(LANG==='vi'?'Chưa có hướng nhìn từ dưới':'No bottom view yet');return;}const y0=CADV.yaw,p0=CADV.pitch,t0=performance.now();let dy=t[0]-y0;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
 const st=n=>{const u=Math.min(1,(n-t0)/320),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;CADV.yaw=y0+dy*e;CADV.pitch=p0+(t[1]-p0)*e;cad3D();if(u<1)requestAnimationFrame(st);};requestAnimationFrame(st);}

/* ---------- timeline ---------- */
function m3Timeline(){const c=CD(),vi=LANG==='vi';const items=[];if(c.base!==false&&mainEnts().some(e=>e.t!=='dim'))items.push({k:'base',l:vi?'Khối nền':'Base',ic:'▣'});
 const nm={extrude:vi?'Đùn':'Extrude',revolve:vi?'Xoay':'Revolve',sweep:vi?'Quét':'Sweep',loft:'Loft',mesh:'STL',edgeR:vi?'Bo':'Round'};const cnt={};
 const shown=new Set();for(const f of c.feats||[]){if(f.sk&&!shown.has(f.sk)){const sk=skById(f.sk);if(sk){shown.add(f.sk);items.push({k:'sk',id:sk.id,l:sk.name,ic:'✎',on:!sk.hide});}}cnt[f.type]=(cnt[f.type]||0)+1;
  items.push({k:'f',id:f.id,l:f.name||((f.type==='edgeR'&&f.kind==='chamfer')?(vi?'Vát':'Chamfer'):nm[f.type]||f.type)+' '+cnt[f.type],ic:f.type==='edgeR'?'◜':f.op==='cut'?'⊟':'⊞',on:f.on!==false,err:!!(cSolid().err||{})[f.id],cut:f.op==='cut'});}
 for(const sk of SKS())if(!shown.has(sk.id))items.push({k:'sk',id:sk.id,l:sk.name,ic:'✎',on:!sk.hide});
 if(!items.length)return'';
 return`<div class="m3tl" role="list" aria-label="${vi?'Dòng thời gian':'Timeline'}">${items.map(it=>`<button role="listitem" class="m3ti ${it.on===false?'off':''} ${it.err?'err':''} ${(it.id&&(it.id===CADV.fedit||it.id===CADV.skHi))?'on':''}" data-m3="ti" data-k="${it.k}" data-id="${it.id||''}" title="${esc(it.l)}"><span>${it.ic}</span>${esc(it.l)}</button>`).join('')}</div>`+(CADV.tiMenu?m3TiMenu():'');}
function m3TiMenu(){const vi=LANG==='vi',m=CADV.tiMenu,c=CD();const f=m.k==='f'?(c.feats||[]).find(x=>x.id===m.id):null,sk=m.k==='sk'?skById(m.id):null;if(!f&&!sk)return'';
 const b=(a,l)=>`<button class="btn sm" data-m3="${a}" data-id="${m.id}">${l}</button>`;
 return`<div class="sec3 m3p" style="bottom:52px">${f?b('fedit',vi?'Sửa':'Edit')+(f.type==='extrude'?b('fdrag',vi?'Kéo lại':'Drag'):'')+b('ftog',f.on!==false?(vi?'Tắt':'Suppress'):(vi?'Bật':'Unsuppress'))+b('fup','◀')+b('fdn','▶')+b('fdel',vi?'Xóa':'Delete'):b('skedit',vi?'Sửa phác thảo':'Edit sketch')+b('sktog',sk.hide?(vi?'Hiện':'Show'):(vi?'Ẩn':'Hide'))+b('skdel',vi?'Xóa':'Delete')}<button class="mini" data-m3="timenu0" aria-label="${vi?'Đóng':'Close'}">✕</button></div>`;}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-m3]');if(!b)return;const a=b.dataset.m3,c=CD(),vi=LANG==='vi';
 if(a==='sketch'&&CADV.face){const F=CADV.face,sk=skNew(F.pl,null,F.loops);CADV.face=null;skEnter(sk.id);return;}
 if(a==='press'&&CADV.face){const F=CADV.face,sk=skNew(F.pl,(vi?'Mặt ':'Face ')+(SKS().length+1),null);for(const L of F.loops)for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];sk.ents.push({id:cid(),t:'line',a:p.map(r4),b:q.map(r4)});}
  const ids=sk.ents.map(x=>x.id);CADV.face=null;m3StartExtrude(sk,ids);return;}
 if(a==='unface'){CADV.face=null;cad3D();rCad();return;}
 if(a==='skdone'){skFinish(true);return;}if(a==='skexit'){skFinish(false);return;}
 if(a==='dxok'){CADV.dx=null;persist();rCad();toast(vi?'Đã đùn':'Extruded');return;}
 if(a==='dxno'){const i=(c.feats||[]).findIndex(x=>x.id===CADV.dx.fid);if(i>=0)c.feats.splice(i,1);CADV.dx=null;persist();rCad();return;}
 if(a==='ti'){const k=b.dataset.k,id=b.dataset.id;if(k==='base'){CADV.ptab='f3d';rCad();return;}CADV.tiMenu={k,id};if(k==='f')CADV.fedit=id;else CADV.skHi=id;rCad();return;}
 if(a==='timenu0'){CADV.tiMenu=null;CADV.skHi=null;rCad();return;}
 const id=b.dataset.id,fi=(c.feats||[]).findIndex(x=>x.id===id),f=c.feats[fi];
 if(a==='fedit'){CADV.fedit=id;CADV.ptab='f3d';CADV.tiMenu=null;rCad();return;}
 if(a==='fdrag'&&f){CADV.dx={fid:id};CADV.tiMenu=null;rCad();return;}
 if(a==='ftog'&&f){cPush();f.on=f.on===false;persist();rCad();return;}
 if((a==='fup'||a==='fdn')&&f){const j=fi+(a==='fup'?-1:1);if(j<0||j>=c.feats.length)return;cPush();[c.feats[fi],c.feats[j]]=[c.feats[j],c.feats[fi]];persist();rCad();return;}
 if(a==='fdel'&&f){cPush();c.feats.splice(fi,1);CADV.tiMenu=null;persist();rCad();return;}
 if(a==='skedit'){CADV.tiMenu=null;skEnter(id);return;}
 if(a==='sktog'){const sk=skById(id);if(sk){sk.hide=!sk.hide;persist();rCad();}return;}
 if(a==='skdel'){const sk=skById(id);if(!sk)return;if((c.feats||[]).some(x=>x.sk===id)&&!confirm(vi?'Phác thảo này đang dùng cho tính năng 3D. Xóa luôn các tính năng đó?':'Features use this sketch. Delete them too?'))return;cPush();c.feats=c.feats.filter(x=>x.sk!==id);c.sks=SKS().filter(x=>x.id!==id);CADV.tiMenu=null;persist();rCad();return;}});
document.addEventListener('change',e=>{if(e.target.id!=='m3d'||!CADV.dx)return;const f=(CD().feats||[]).find(x=>x.id===CADV.dx.fid);if(!f)return;const v=+e.target.value;if(!isFinite(v)||v===0)return;m3SetDist(f,v);persist();rCad();});
/* taps and drags on the 3D canvas (wired by m3Wire after each render) */
function m3Wire(){const cv=$('#cad3d');if(!cv||cv._m3)return;cv._m3=1;let drag=null,dn=null;
 cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;dn={x,y,t:performance.now()};const A=m3Arrow();
  if(A&&Math.hypot(x-A.T2[0],y-A.T2[1])<26){drag={A,d0:m3Dist(A.f),x,y};cv.setPointerCapture(e.pointerId);e.stopImmediatePropagation();e.preventDefault();}},true);
 cv.addEventListener('pointermove',e=>{if(!drag)return;e.stopImmediatePropagation();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,A=drag.A;
  // screen direction of the normal and its length per unit
  const P=CADV._pj,s0=P(...A.base),s1=P(...plTo3(A.pl,...plTo2(A.pl,A.base),1)),dx=s1[0]-s0[0],dy=s1[1]-s0[1],L2=dx*dx+dy*dy;if(L2<1e-6)return;
  let d=drag.d0+((x-drag.x)*dx+(y-drag.y)*dy)/L2;const st=CD().units==='mm'?0.5:0.01;d=Math.round(d/st)*st;if(Math.abs(d)<st)d=d<0?-st:st;
  if(d!==m3Dist(A.f)){m3SetDist(A.f,d);if(!drag.raf)drag.raf=requestAnimationFrame(()=>{drag&&(drag.raf=0);cad3D();const i=$('#m3d');if(i)i.value=+m3Dist(A.f).toFixed(4);});}},true);
 const up=e=>{if(drag){e.stopImmediatePropagation();drag=null;persist();rCad();return;}
  if(!dn)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const moved=Math.hypot(x-dn.x,y-dn.y);dn=null;
  if(moved>6||S.tab!=='solid'||CADV.epick||CADV.m3||CADV.pp||CADV.dx)return;const F=faceAt(x,y);CADV.face=F&&F.loops.length?F:null;rCad();};
 cv.addEventListener('pointerup',up,true);
 const cube=$('#m3cube');if(cube&&!cube._m3){cube._m3=1;cube.addEventListener('click',e=>{const r=cube.getBoundingClientRect(),k=m3CubeHit(e.clientX-r.left,e.clientY-r.top);if(k)m3ViewTo(k);});cube.addEventListener('dblclick',()=>m3ViewTo('iso'));}}

/* start-up: a sketch left open when the app closed goes back to the main drawing; then draw again with this part loaded */
try{const c=CD();if(c&&c._main){c.ents=c._main;delete c._main;}CADV.sk=null;if(S.tab==='solid'||S.tab==='cad')render();}catch(e){}
