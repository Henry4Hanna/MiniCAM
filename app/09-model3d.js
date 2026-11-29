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
 if(best==null)return null;const F=faceCluster(ps,best);F.curved=curvedAt(ps,best,F.polys);if(F.curved){try{F.cyl=cylOf(ps,best);}catch(_){F.cyl=null;}const p0=ps[best],c0=p0.v.reduce((s_,q)=>v3a(s_,q,1/p0.v.length),[0,0,0]);F.pl=planeOfFace(p0.n,v3d(p0.n,c0));F.loops=[];}
 else{let bd=1e18;for(const L of F.loops)for(let i=0;i<L.length;i++){const a3=plTo3(F.pl,L[i][0],L[i][1],0),b3=plTo3(F.pl,L[(i+1)%L.length][0],L[(i+1)%L.length][1],0),A=P(...a3),B2=P(...b3),dx=B2[0]-A[0],dy=B2[1]-A[1],l2=dx*dx+dy*dy||1e-9,t=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/l2)),d=Math.hypot(A[0]+dx*t-x,A[1]+dy*t-y);if(d<bd){bd=d;F.hinge={a:a3,b:b3};}}
  if(F.hinge){const C3=F.polys.flatMap(p=>p.v).reduce((s_,q,i,arr)=>v3a(s_,q,1/arr.length),[0,0,0]);F.hinge.c=C3;}}
 return F;}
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
function skEnter(id){const c=CD(),sk=skById(id);if(!sk)return;if(CADV.sk)skFinish(false,true);c._main=c.ents;c.ents=sk.ents;c._mainCons=c.cons||[];c.cons=sk.cons||[];CADV.sk=id;CADV.sel=null;CADV.msel=[];CADV.hist=[];CADV.fut=[];S.tab='cad';persist();render();
 setTimeout(()=>{try{cFit&&cFit();}catch(_){}},60);toast(LANG==='vi'?'Đang vẽ trên mặt — vẽ hình kín rồi bấm Xong':'Sketching on the face — draw a closed shape, then tap Done');}
function skFinish(extrude,quiet){const c=CD(),sk=skById(CADV.sk);if(!sk||!c._main){CADV.sk=null;return;}sk.ents=c.ents;c.ents=c._main;delete c._main;sk.cons=c.cons||[];c.cons=c._mainCons||[];delete c._mainCons;CADV.sk=null;CADV.hist=[];CADV.fut=[];SOLC.key=null;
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
 if(CADV.hole)return holePanel();if(CADV.pat)return patPanel();if(CADV.pbind)return parBindPanel();if(CADV.parP)return parPanel();
 if(CADV.multi){return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Chọn nhiều mặt':'Several faces'}</b><span class="sub" style="font-size:12px">${(CADV.faces||[]).length} ${vi?'mặt — chạm thêm mặt khác':'faces — tap more'}</span>${(CADV.faces||[]).length?`<button class="btn sm pri" data-m3="pressAll">${vi?'Kéo / đẩy cùng lúc':'Press-pull together'}</button>`:''}<button class="mini" data-m3="fmulti" aria-label="${vi?'Thoát':'Close'}">✕</button></div>`;}
 if(CADV.cp)return cpPanelHTML();
 if(CADV.face&&CADV.face.curved){return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Mặt cong':'Curved face'}</b><span class="sub" style="font-size:12px">${vi?'vẽ trên mặt phẳng tiếp xúc tại chỗ chạm':'sketch on the plane touching it here'}</span><button class="btn sm pri" data-m3="cpface">${vi?'Mặt tiếp xúc':'Tangent plane'}</button>${CADV.face.cyl?`<button class="btn sm" data-m3="cyl">${CADV.face.cyl.hole?(vi?'Đổi Ø lỗ':'Hole Ø'):(vi?'Đổi Ø trụ':'Boss Ø')} (${+(2*CADV.face.cyl.r).toFixed(4)})</button>`:''}<button class="mini" data-m3="unface" aria-label="${vi?'Bỏ chọn':'Clear'}">✕</button></div>`;}
 if(CADV.face){return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Mặt đã chọn':'Face'}</b><button class="btn sm pri" data-m3="sketch">${vi?'Vẽ trên mặt':'Sketch on face'}</button><button class="btn sm" data-m3="press">${vi?'Kéo / đẩy mặt':'Press-pull'}</button><button class="btn sm" data-m3="cpface">${vi?'Mặt phụ…':'Plane…'}</button><button class="btn sm" data-m3="shell">${vi?'Vỏ rỗng':'Shell'}</button><button class="btn sm" data-m3="fmulti">${vi?'Chọn thêm mặt':'Add faces'}</button><button class="mini" data-m3="unface" aria-label="${vi?'Bỏ chọn':'Clear'}">✕</button></div>`;}
 return'';}
/* arrow: from the profile centre along the plane normal */
function m3Arrow(){const c=CD(),f=CADV.dx&&(c.feats||[]).find(x=>x.id===CADV.dx.fid);if(!f||!CADV._pj)return null;const pl=typeof f.plane==='object'?f.plane:PLN0[f.plane||'XY'];const L=cLoopsE(cEntsOf(f.prof));if(!L.length)return null;
 let cx=0,cy=0,n=0;for(const l of L)for(const p of l.outer||l.P||[]){cx+=p[0];cy+=p[1];n++;}if(!n)return null;cx/=n;cy/=n;const d=m3Dist(f),B=SO.box(cSolid().ps||[[0,0,0]].map(v=>({v:[v]})));const span=Math.max(0.5,Math.hypot(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1);
 const base=plTo3(pl,cx,cy,0),tip=plTo3(pl,cx,cy,d+(d>=0?1:-1)*span*0.12),P=CADV._pj;return{base,tip,B2:P(...base),T2:P(...tip),pl,f,span};}

/* ---------- drawing on top of the 3D view ---------- */
function m3Draw(g,PJ,W,H,ps){CADV._pj=PJ;const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#ff6a13';
 // sketches shown as thin blue lines on their planes
 for(const sk of SKS()){if(sk.hide)continue;g.strokeStyle=sk.id===CADV.skHi?acc:'rgba(36,87,214,.85)';g.lineWidth=1.2;for(const e of sk.ents){if(e.t==='dim')continue;let q;try{q=cEnt2P(e);}catch(_){continue;}const P=q.P;if(P.length<2)continue;g.setLineDash(e.layer==='ref'?[4,3]:[]);g.beginPath();P.forEach((p,i)=>{const s_=PJ(...plTo3(sk.pl,p[0],p[1],0));i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});if(q.closed)g.closePath();g.stroke();}}g.setLineDash([]);
 for(const F of(CADV.multi&&CADV.faces)||[]){g.fillStyle='rgba(36,87,214,.32)';for(const p of F.polys){g.beginPath();p.v.forEach((v,i)=>{const s_=PJ(...v);i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});g.closePath();g.fill();}}
 if(CADV.face){const F=CADV.face;g.fillStyle='rgba(36,87,214,.28)';g.strokeStyle='#2457d6';g.lineWidth=2;for(const p of F.polys){g.beginPath();p.v.forEach((v,i)=>{const s_=PJ(...v);i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});g.closePath();g.fill();}
  for(const L of F.loops){g.beginPath();L.forEach((p,i)=>{const s_=PJ(...plTo3(F.pl,p[0],p[1],0));i?g.lineTo(s_[0],s_[1]):g.moveTo(s_[0],s_[1]);});g.closePath();g.stroke();}}
 const A=m3Arrow();if(A){const[a,b]=[A.B2,A.T2],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);g.strokeStyle=acc;g.fillStyle=acc;g.lineWidth=3;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.beginPath();g.moveTo(b[0]+Math.cos(ang)*12,b[1]+Math.sin(ang)*12);g.lineTo(b[0]+Math.cos(ang+2.5)*10,b[1]+Math.sin(ang+2.5)*10);g.lineTo(b[0]+Math.cos(ang-2.5)*10,b[1]+Math.sin(ang-2.5)*10);g.closePath();g.fill();g.beginPath();g.arc(b[0],b[1],14,0,7);g.globalAlpha=.18;g.fill();g.globalAlpha=1;
  const d=m3Dist(A.f);g.font='700 13px Inter,system-ui,sans-serif';g.textAlign='left';const t=(d>=0?'+':'')+fl(d*(CD().units==='mm'?1/25.4:1),3);g.fillStyle='rgba(0,0,0,.65)';const tw=g.measureText(t).width;g.fillRect(b[0]+16,b[1]-10,tw+10,20);g.fillStyle='#fff';g.fillText(t,b[0]+21,b[1]+5);}
 if(CADV.cp)cpDraw(g,PJ);
 m3Cube();}

/* ---------- view cube ---------- */
const CUBEV={bottom:[0,3.1405],top:[0,0.001],front:[0,1.5707],right:[-1.5708,1.5707],back:[3.14159,1.5707],left:[1.5708,1.5707],iso:[-0.6,0.95]};
function m3Cube(){const cv=$('#m3cube');if(!cv)return;const dpr=Math.min(2,devicePixelRatio||1),W=72,H=72;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const vi=LANG==='vi';
 const yaw=CADV.yaw,pitch=CADV.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),s=17,PJ=(x,y,z)=>{const xr=x*cy-y*sy,yr=x*sy+y*cy;return[W/2+xr*s,H/2-(yr*cp+z*sp)*s,yr*sp-z*cp];};
 const F=[['top',[0,0,1],vi?'TRÊN':'TOP'],['front',[0,-1,0],vi?'TRƯỚC':'FRONT'],['right',[1,0,0],vi?'PHẢI':'RIGHT'],['back',[0,1,0],vi?'SAU':'BACK'],['left',[-1,0,0],vi?'TRÁI':'LEFT'],['bottom',[0,0,-1],vi?'DƯỚI':'BTM']];
 const out=[];for(const[k,n,l]of F){const u=Math.abs(n[2])>0.5?[1,0,0]:[-n[1],n[0],0],w=v3x(n,u),C_=[n[0],n[1],n[2]],Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>PJ(C_[0]+u[0]*a+w[0]*b,C_[1]+u[1]*a+w[1]*b,C_[2]+u[2]*a+w[2]*b)),z=Q.reduce((a,q)=>a+q[2],0)/4;
  const cr=(Q[1][0]-Q[0][0])*(Q[2][1]-Q[0][1])-(Q[1][1]-Q[0][1])*(Q[2][0]-Q[0][0]);out.push({k,l,Q,z,front:cr<0});}
 out.sort((a,b)=>b.z-a.z);CADV._cube=[];const isD=isDark();
 for(const f of out){if(!f.front)continue;g.beginPath();f.Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=CADV._cubeHot===f.k?'rgba(255,106,19,.85)':isD?'rgba(60,68,80,.92)':'rgba(236,240,244,.95)';g.fill();g.strokeStyle=isD?'#8a939b':'#6b737a';g.lineWidth=1;g.stroke();
  const cx=f.Q.reduce((a,q)=>a+q[0],0)/4,cy2=f.Q.reduce((a,q)=>a+q[1],0)/4,area=Math.abs((f.Q[1][0]-f.Q[0][0])*(f.Q[3][1]-f.Q[0][1])-(f.Q[1][1]-f.Q[0][1])*(f.Q[3][0]-f.Q[0][0]));if(area>160){g.fillStyle=isD?'#e6edf3':'#24292f';g.font='700 8.5px Inter,system-ui,sans-serif';g.textAlign='center';g.fillText(f.l,cx,cy2+3);}CADV._cube.push(f);}}
function m3CubeHit(x,y){for(const f of(CADV._cube||[]).slice().reverse()){let c=false;const Q=f.Q;for(let i=0,j=3;i<4;j=i++){const a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}if(c)return f.k;}return null;}
function m3ViewTo(k){const t=CUBEV[k];if(!t)return;const y0=CADV.yaw,p0=CADV.pitch,t0=performance.now();let dy=t[0]-y0;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
 const st=n=>{const u=Math.min(1,(n-t0)/320),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;CADV.yaw=y0+dy*e;CADV.pitch=p0+(t[1]-p0)*e;cad3D();if(u<1)requestAnimationFrame(st);};requestAnimationFrame(st);}

/* ---------- timeline ---------- */
function m3Timeline(){const c=CD(),vi=LANG==='vi';const items=[];if(c.base!==false&&mainEnts().some(e=>e.t!=='dim'))items.push({k:'base',l:vi?'Khối nền':'Base',ic:'▣'});
 const nm={extrude:vi?'Đùn':'Extrude',revolve:vi?'Xoay':'Revolve',sweep:vi?'Quét':'Sweep',loft:'Loft',mesh:'STL',edgeR:vi?'Bo':'Round',hole:vi?'Lỗ':'Hole',pattern:vi?'Mảng':'Pattern',cylmod:vi?'Đổi Ø':'Resize Ø'};const cnt={};
 const shown=new Set();for(const f of c.feats||[]){if(f.sk&&!shown.has(f.sk)){const sk=skById(f.sk);if(sk){shown.add(f.sk);items.push({k:'sk',id:sk.id,l:sk.name,ic:'✎',on:!sk.hide});}}cnt[f.type]=(cnt[f.type]||0)+1;
  items.push({k:'f',id:f.id,l:f.name||((f.type==='edgeR'&&f.kind==='chamfer')?(vi?'Vát':'Chamfer'):nm[f.type]||f.type)+' '+cnt[f.type],ic:f.type==='edgeR'?'◜':f.type==='hole'?'◎':f.type==='pattern'?'⋮⋮':f.op==='cut'?'⊟':'⊞',on:f.on!==false,err:!!(cSolid().err||{})[f.id],cut:f.op==='cut'});}
 for(const sk of SKS())if(!shown.has(sk.id))items.push({k:'sk',id:sk.id,l:sk.name,ic:'✎',on:!sk.hide});
 if(!items.length)return'';
 return`<div class="m3tl" role="list" aria-label="${vi?'Dòng thời gian':'Timeline'}">${items.map(it=>`<button role="listitem" class="m3ti ${it.on===false?'off':''} ${it.err?'err':''} ${(it.id&&(it.id===CADV.fedit||it.id===CADV.skHi))?'on':''}" data-m3="ti" data-k="${it.k}" data-id="${it.id||''}" title="${esc(it.l)}"><span>${it.ic}</span>${esc(it.l)}</button>`).join('')}</div>`+(CADV.tiMenu?m3TiMenu():'');}
function m3TiMenu(){const vi=LANG==='vi',m=CADV.tiMenu,c=CD();const f=m.k==='f'?(c.feats||[]).find(x=>x.id===m.id):null,sk=m.k==='sk'?skById(m.id):null;if(!f&&!sk)return'';
 const b=(a,l)=>`<button class="btn sm" data-m3="${a}" data-id="${m.id}">${l}</button>`;
 return`<div class="sec3 m3p" style="bottom:52px">${f?b('fedit',vi?'Sửa':'Edit')+(f.type==='extrude'?b('fdrag',vi?'Kéo lại':'Drag'):'')+(f.type!=='pattern'&&f.type!=='edgeR'?b('fpat',vi?'Nhân mảng':'Pattern'):'')+(PFIELDS[f.type]?b('fpar',vi?'Tham số':'Params'):'')+b('ftog',f.on!==false?(vi?'Tắt':'Suppress'):(vi?'Bật':'Unsuppress'))+b('fup','◀')+b('fdn','▶')+b('fdel',vi?'Xóa':'Delete'):b('skedit',vi?'Sửa phác thảo':'Edit sketch')+b('sktog',sk.hide?(vi?'Hiện':'Show'):(vi?'Ẩn':'Hide'))+b('skdel',vi?'Xóa':'Delete')}<button class="mini" data-m3="timenu0" aria-label="${vi?'Đóng':'Close'}">✕</button></div>`;}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-m3]');if(!b)return;if(b.closest('.crail')){CADV.fly3=null;CADV.fly=null;}const a=b.dataset.m3,c=CD(),vi=LANG==='vi';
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
 if(a==='fedit'){if(f&&f.type==='pattern'){CADV.pat=id;CADV.tiMenu=null;rCad();return;}if(f&&f.type==='hole'){CADV.hole={...HOLE0(),...f,kind:f.tap?'tap':f.kind,last:id};CADV.tiMenu=null;rCad();return;}CADV.fedit=id;CADV.ptab='f3d';CADV.tiMenu=null;rCad();return;}
 if(a==='fdrag'&&f){CADV.dx={fid:id};CADV.tiMenu=null;rCad();return;}
 if(a==='ftog'&&f){cPush();f.on=f.on===false;persist();rCad();return;}
 if((a==='fup'||a==='fdn')&&f){const j=fi+(a==='fup'?-1:1);if(j<0||j>=c.feats.length)return;cPush();[c.feats[fi],c.feats[j]]=[c.feats[j],c.feats[fi]];persist();rCad();return;}
 if(a==='fdel'&&f){cPush();c.feats.splice(fi,1);CADV.tiMenu=null;persist();rCad();return;}
 if(a==='skedit'){CADV.tiMenu=null;skEnter(id);return;}
 if(a==='sktog'){const sk=skById(id);if(sk){sk.hide=!sk.hide;persist();rCad();}return;}
 if(a==='skdel'){const sk=skById(id);if(!sk)return;if((c.feats||[]).some(x=>x.sk===id)&&!confirm(vi?'Phác thảo này đang dùng cho tính năng 3D. Xóa luôn các tính năng đó?':'Features use this sketch. Delete them too?'))return;cPush();c.feats=c.feats.filter(x=>x.sk!==id);c.sks=SKS().filter(x=>x.id!==id);CADV.tiMenu=null;persist();rCad();return;}});
document.addEventListener('change',e=>{if(e.target.id!=='m3d'||!CADV.dx)return;const f=(CD().feats||[]).find(x=>x.id===CADV.dx.fid);if(!f)return;const v=+e.target.value;if(!isFinite(v)||v===0)return;m3SetDistGrp(f,v);persist();rCad();});
/* taps and drags on the 3D canvas (wired by m3Wire after each render) */
function m3Wire(){const cv=$('#cad3d');if(!cv)return;m3Touch(cv);if(cv._m3)return;cv._m3=1;let drag=null,dn=null;
 cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;dn={x,y,t:performance.now()};const A=m3Arrow();
  if(A&&Math.hypot(x-A.T2[0],y-A.T2[1])<26){drag={A,d0:m3Dist(A.f),x,y};cv.setPointerCapture(e.pointerId);e.stopImmediatePropagation();e.preventDefault();}},true);
 cv.addEventListener('pointermove',e=>{if(!drag)return;e.stopImmediatePropagation();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,A=drag.A;
  // screen direction of the normal and its length per unit
  const P=CADV._pj,s0=P(...A.base),s1=P(...plTo3(A.pl,...plTo2(A.pl,A.base),1)),dx=s1[0]-s0[0],dy=s1[1]-s0[1],L2=dx*dx+dy*dy;if(L2<1e-6)return;
  let d=drag.d0+((x-drag.x)*dx+(y-drag.y)*dy)/L2;const st=CD().units==='mm'?0.5:0.01;d=Math.round(d/st)*st;if(Math.abs(d)<st)d=d<0?-st:st;
  if(d!==m3Dist(A.f)){m3SetDistGrp(A.f,d);if(!drag.raf)drag.raf=requestAnimationFrame(()=>{drag&&(drag.raf=0);cad3D();const i=$('#m3d');if(i)i.value=+m3Dist(A.f).toFixed(4);});}},true);
 const up=e=>{if(drag){e.stopImmediatePropagation();drag=null;persist();rCad();return;}
  if(!dn)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const moved=Math.hypot(x-dn.x,y-dn.y);dn=null;if(moved<=6)window._m3tapT=performance.now();
  if(moved>6||S.tab!=='solid'||CADV.epick||CADV.m3||CADV.pp||CADV.dx||CADV.cp||CADV.pat)return;if(CADV.hole){holePlace(x,y);return;}const F=faceAt(x,y);
  if(CADV.multi){if(F&&F.loops.length&&!F.curved){CADV.faces=CADV.faces||[];const i=CADV.faces.findIndex(q=>Math.abs(q.w-F.w)<1e-6&&v3d(q.n,F.n)>0.9999&&q.polys[0]===F.polys[0]);if(i>=0)CADV.faces.splice(i,1);else CADV.faces.push(F);}rCad();return;}CADV.face=F&&(F.loops.length||F.curved)?F:null;CADV.cp=null;rCad();};
 cv.addEventListener('pointerup',up,true);
 const cube=$('#m3cube');if(cube&&!cube._m3){cube._m3=1;cube.addEventListener('click',e=>{const r=cube.getBoundingClientRect(),k=m3CubeHit(e.clientX-r.left,e.clientY-r.top);if(k)m3ViewTo(k);});cube.addEventListener('dblclick',()=>m3ViewTo('iso'));}}

/* start-up: a sketch left open when the app closed goes back to the main drawing; then draw again with this part loaded */
try{const c=CD();if(c&&c._main){c.ents=c._main;delete c._main;if(c._mainCons){c.cons=c._mainCons;delete c._mainCons;}}CADV.sk=null;if(S.tab==='solid'||S.tab==='cad')render();}catch(e){}

/* ================= construction planes: offset / angled (hinged on an edge), tangent plane on a curved face ================= */
function rotAbout(p,h,k,a){// rotate point p about the line through h with unit direction k
 const v=v3s(p,h),c=Math.cos(a),s=Math.sin(a),kv=v3x(k,v),kd=v3d(k,v);return v3a(h,v3a(v3a(v3a([0,0,0],v,c),kv,s),k,kd*(1-c)),1);}
function rotVec(v,k,a){const c=Math.cos(a),s=Math.sin(a);return v3a(v3a(v3a([0,0,0],v,c),v3x(k,v),s),k,v3d(k,v)*(1-c));}
function cpPlane(){const P=CADV.cp;if(!P)return null;let pl={o:P.base.o.slice(),u:P.base.u.slice(),v:P.base.v.slice(),n:P.base.n.slice()};const ang=(+P.ang||0)*Math.PI/180;
 if(ang){let h,k;if(P.hinge){h=P.hinge.a;k=v3n(v3s(P.hinge.b,P.hinge.a));}else{h=P.base.o;k=P.base.u;}
  // tilt away from the face (so +angle lifts the plane up off the part)
  const out=P.hinge?v3n(v3x(k,pl.n)):null;if(out&&P.hinge.c&&v3d(out,v3s(P.hinge.c,h))>0)k=k.map(x=>-x);
  pl={o:rotAbout(pl.o,h,k,ang),u:rotVec(pl.u,k,ang),v:rotVec(pl.v,k,ang),n:rotVec(pl.n,k,ang)};}
 const off=+P.off||0;if(off)pl.o=v3a(pl.o,pl.n,off);
 // keep the origin at the projection of the world origin (so sketch numbers stay readable)
 const w=v3d(pl.n,pl.o);pl.o=v3a([0,0,0],pl.n,w);return pl;}
function cpOpen(base,hinge,from){CADV.cp={base,hinge,off:0,ang:0,from:from||null};CADV.face=null;rCad();}
function curvedAt(ps,seed,cl){// a strip of a round surface: the width across it divided by the turn to its neighbour gives a radius smaller than the part
 const p0=ps[seed],B=SO.box(ps),span=Math.max(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1,eps=span*1e-4,V=(cl||[p0]).flatMap(p=>p.v);let rmin=1e18;
 for(const q of ps){if(q===p0)continue;const d=v3d(q.n,p0.n);if(d>0.99999||d<0.85)continue;const sh=q.v.filter(v=>p0.v.some(w=>Math.hypot(...v3s(v,w))<eps));if(sh.length<2)continue;
  const a=sh[0],k=v3n(v3s(sh[1],a));let w=0;for(const v of V){const r=v3s(v,a),perp=v3a(r,k,-v3d(r,k));w=Math.max(w,Math.hypot(...perp));}const th=Math.acos(Math.min(1,d));if(th>1e-6)rmin=Math.min(rmin,w/th);}
 return rmin<span*0.6;}
function cpPanelHTML(){const vi=LANG==='vi',P=CADV.cp;if(!P)return'';const base=P.from==='base';
 return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Mặt phẳng phụ':'Construction plane'}</b>${base?`<div class="seg">${['XY','XZ','YZ'].map(k=>`<button data-m3="cpb" data-k="${k}" class="${P.bk===k?'on':''}">${k}</button>`).join('')}</div>`:''}<label class="sub" style="font-size:12px;display:flex;gap:4px;align-items:center">${vi?'Cách':'Offset'}<input type="number" step="any" id="cpo" value="${+(+P.off||0).toFixed(4)}" style="width:70px"></label><label class="sub" style="font-size:12px;display:flex;gap:4px;align-items:center">${vi?'Nghiêng °':'Angle °'}<input type="number" step="any" id="cpa" value="${+(+P.ang||0)}" style="width:60px"></label>${P.hinge?`<span class="sub" style="font-size:11.5px">${vi?'quay quanh cạnh gần chỗ chạm':'hinged on the nearest edge'}</span>`:''}<button class="btn sm pri" data-m3="cpgo">${vi?'Vẽ trên mặt này':'Sketch here'}</button><button class="mini" data-m3="cpx" aria-label="${vi?'Bỏ':'Cancel'}">✕</button></div>`;}
function cpDraw(g,PJ){const pl=cpPlane();if(!pl)return;const R=cSolid(),B=(R.ps&&R.ps.length)?SO.box(R.ps):[-1,-1,-1,1,1,1],ctr=[(B[0]+B[3])/2,(B[1]+B[4])/2,(B[2]+B[5])/2],sz=Math.max(0.5,Math.hypot(B[3]-B[0],B[4]-B[1],B[5]-B[2])*0.4);
 const c0=v3a(ctr,pl.n,v3d(pl.n,pl.o)-v3d(pl.n,ctr)),C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>PJ(...v3a(v3a(c0,pl.u,a*sz),pl.v,b*sz)));
 g.beginPath();C.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle='rgba(255,106,19,.16)';g.fill();g.strokeStyle='rgba(255,106,19,.9)';g.lineWidth=1.5;g.setLineDash([6,4]);g.stroke();g.setLineDash([]);
 const a=PJ(...c0),b=PJ(...v3a(c0,pl.n,sz*0.35));g.strokeStyle='#ff6a13';g.lineWidth=2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-m3]');if(!b)return;const a=b.dataset.m3,vi=LANG==='vi';
 if(a==='planes'){CADV.cp={base:PLN0.XY,hinge:null,off:0,ang:0,from:'base',bk:'XY'};CADV.face=null;rCad();return;}
 if(a==='cpb'&&CADV.cp){CADV.cp.base=PLN0[b.dataset.k];CADV.cp.bk=b.dataset.k;rCad();return;}
 if(a==='cpface'&&CADV.face){const F=CADV.face;cpOpen(F.pl,F.hinge||null,'face');CADV.cp.refLoops=F.loops;CADV.cp.refPl=F.pl;return;}
 if(a==='cpx'){CADV.cp=null;rCad();return;}
 if(a==='cpgo'&&CADV.cp){const pl=cpPlane(),P=CADV.cp;let ref=null;if(P.refLoops){// the face outline projected onto the new plane, as reference lines
   ref=P.refLoops.map(L=>L.map(q=>plTo2(pl,plTo3(P.refPl,q[0],q[1],0))));}
  const sk=skNew(pl,(vi?'Phác thảo ':'Sketch ')+(SKS().length+1)+(vi?' (mặt phụ)':' (plane)'),ref);CADV.cp=null;skEnter(sk.id);return;}});
document.addEventListener('change',e=>{if(!CADV.cp)return;if(e.target.id==='cpo'){CADV.cp.off=+e.target.value||0;cad3D();}if(e.target.id==='cpa'){CADV.cp.ang=+e.target.value||0;cad3D();}});
document.addEventListener('input',e=>{if(!CADV.cp)return;if(e.target.id==='cpo'){CADV.cp.off=+e.target.value||0;cad3D();}if(e.target.id==='cpa'){CADV.cp.ang=+e.target.value||0;cad3D();}});

/* ================= touch: two fingers pinch to zoom and drag to pan (one finger still orbits) ================= */
function m3Touch(cv){if(cv._m3t)return;cv._m3t=1;const P=new Map();let T=null,sup=false;
 const mid=()=>{const[a,b]=[...P.values()];return{m:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:Math.hypot(a[0]-b[0],a[1]-b[1])};};
 cv.addEventListener('pointerdown',e=>{if(e.isPrimary){P.clear();T=null;sup=false;}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const M=mid();T={...M,z:CADV.zoom||1,pan:(CADV.pan3||[0,0,0]).slice()};sup=true;e.stopImmediatePropagation();}},true);
 cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(sup)e.stopImmediatePropagation();if(!T||P.size<2)return;const M=mid();
  CADV.zoom=Math.min(12,Math.max(0.2,T.z*M.d/Math.max(10,T.d)));
  // screen drag → world shift in the view plane
  const sc=CADV._sc||100,sx=M.m[0]-T.m[0],sy=M.m[1]-T.m[1],cy=Math.cos(CADV.yaw),sy_=Math.sin(CADV.yaw),cp=Math.cos(CADV.pitch),sp=Math.sin(CADV.pitch),R=[cy,-sy_,0],U=[sy_*cp,cy*cp,sp];
  const dl=v3a(v3a([0,0,0],R,-sx/sc),U,sy/sc);CADV.pan3=[T.pan[0]+dl[0],T.pan[1]+dl[1],(T.pan[2]||0)+dl[2]];if(!T.raf)T.raf=requestAnimationFrame(()=>{if(T)T.raf=0;cad3D();});},true);
 const end=e=>{P.delete(e.pointerId);if(P.size<2)T=null;if(sup){if(P.size===0)sup=false;else e.stopImmediatePropagation();}};
 cv.addEventListener('pointerup',end,true);cv.addEventListener('pointercancel',end,true);}

/* ================= shared helpers ================= */
const U3=()=>CD().units==='mm'?25.4:1;// inch-based tables → model units
function hitOnPlane(x,y,pl){const P=CADV._pj;if(!P)return null;const s0=P(...pl.o),su=P(...v3a(pl.o,pl.u,1)),sv=P(...v3a(pl.o,pl.v,1)),a=su[0]-s0[0],b=sv[0]-s0[0],c=su[1]-s0[1],d=sv[1]-s0[1],det=a*d-b*c;if(Math.abs(det)<1e-9)return null;
 const X=x-s0[0],Y=y-s0[1],uu=(X*d-b*Y)/det,vv=(a*Y-c*X)/det;return v3a(v3a(pl.o,pl.u,uu),pl.v,vv);}
function revZ(prof,seg){// prof: closed list of [r,z] (r ≥ 0) turned about +Z
 seg=seg||48;const raw=[];const P=(r,z,k)=>{const a=k/seg*Math.PI*2;return[r*Math.cos(a),r*Math.sin(a),z];};
 for(let i=0;i<prof.length;i++){const[r1,z1]=prof[i],[r2,z2]=prof[(i+1)%prof.length];for(let k=0;k<seg;k++){const A=P(r1,z1,k),B=P(r1,z1,k+1),C_=P(r2,z2,k+1),D=P(r2,z2,k);const V=[];if(r1>1e-9)V.push(A,B);else V.push(A);if(r2>1e-9)V.push(C_,D);else V.push(D);if(V.length>=3)raw.push({v:V});}}
 let ps=SO.xform(raw,p=>p);if(SO.volume(ps)<0)ps=SO.xform(ps,p=>p,true);return ps;}
function frameAt(o,n){const N=v3n(n),pl=planeOfFace(N,v3d(N,o));return{o,u:pl.u,v:pl.v,n:N};}
const toWorld=(fr,ps)=>SO.xform(ps,p=>v3a(v3a(v3a(fr.o,fr.u,p[0]),fr.v,p[1]),fr.n,p[2]));
function boxPolys(x0,y0,z0,x1,y1,z1){const P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],F=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];return SO.xform(F.map(f=>({v:f.map(i=>P[i])})),p=>p);}

/* ================= 1. holes: drill, tapped, counterbore, countersink ================= */
function holeSolid(f){const k=U3(),bb=window._curBody&&window._curBody.length?window._curBody:cSolid0Body(),B=bb.length?SO.box(bb):[0,0,0,1,1,1],span=Math.max(1,Math.hypot(B[3]-B[0],B[4]-B[1],B[5]-B[2]))*2,e=span*1e-3,r=Math.max(1e-4,+f.d/2),D=+f.D>0?+f.D:span,tip=+f.D>0&&f.tip!==false?r/Math.tan(59*Math.PI/180):0;
 let prof;if(f.kind==='cbore'){const R=Math.max(r*1.05,+f.cd/2),cD=Math.min(D,+f.cD||0.1*k);prof=[[0,e],[R,e],[R,-cD],[r,-cD],[r,-D],[0,-D-tip]];}
 else if(f.kind==='csk'){const R=Math.max(r*1.05,+f.sd/2),h=(R-r)/Math.tan((+f.sa||82)/2*Math.PI/180);prof=[[0,e],[R+e,e],[R,0],[r,-h],[r,-D],[0,-D-tip]];}
 else prof=[[0,e],[r,e],[r,-D],[0,-D-tip]];
 return toWorld(frameAt(f.o,f.n),revZ(prof,48));}
function cSolid0Body(){return(SOLC&&SOLC.ps)||[];}
const HOLE0=()=>{const mm=CD().units==='mm';return{kind:'drill',d:mm?6:0.25,D:0,thr:'',cd:mm?11:0.438,cD:mm?6.5:0.25,sd:mm?12:0.5,sa:82};};
function holePanel(){const vi=LANG==='vi',H=CADV.hole,c=CD(),mm=c.units==='mm';const last=(c.feats||[]).find(f=>f.id===H.last);
 const taps=C.TAPS.filter(t=>mm?String(t[0])[0]==='M':String(t[0])[0]!=='M');
 return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Lỗ':'Hole'}</b><div class="seg">${[['drill',vi?'Khoan':'Drill'],['tap',vi?'Ren':'Tap'],['cbore',vi?'Bậc':'C-bore'],['csk',vi?'Côn':'C-sink']].map(([k_,l])=>`<button data-m3="hk" data-k="${k_}" class="${H.kind===k_?'on':''}">${l}</button>`).join('')}</div>
 ${H.kind==='tap'?`<select id="hthr" aria-label="${vi?'Cỡ ren':'Thread size'}">${taps.map(t=>`<option ${H.thr===t[0]?'selected':''}>${t[0]}</option>`).join('')}</select>`:`<label class="sub" style="font-size:12px">Ø<input type="number" step="any" id="hd" value="${+(+H.d).toFixed(4)}" style="width:64px"></label>`}
 <label class="sub" style="font-size:12px">${vi?'Sâu (0 = thông)':'Depth (0 = thru)'}<input type="number" step="any" min="0" id="hD" value="${+(+H.D).toFixed(4)}" style="width:64px"></label>
 ${H.kind==='cbore'?`<label class="sub" style="font-size:12px">Ø${vi?'bậc':'cb'}<input type="number" step="any" id="hcd" value="${+H.cd}" style="width:60px"></label><label class="sub" style="font-size:12px">${vi?'sâu bậc':'cb depth'}<input type="number" step="any" id="hcD" value="${+H.cD}" style="width:60px"></label>`:''}
 ${H.kind==='csk'?`<label class="sub" style="font-size:12px">Ø${vi?'côn':'cs'}<input type="number" step="any" id="hsd" value="${+H.sd}" style="width:60px"></label><label class="sub" style="font-size:12px">°<input type="number" step="any" id="hsa" value="${+H.sa}" style="width:48px"></label>`:''}
 <span class="sub" style="font-size:12px">${vi?'Chạm mặt để đặt lỗ':'Tap a face to place'}</span>
 ${last?`<span class="sub" style="font-size:12px">${vi?'Lỗ vừa đặt':'Last'} X<input type="number" step="any" id="hx" value="${+last.o[0].toFixed(4)}" style="width:62px"> Y<input type="number" step="any" id="hy" value="${+last.o[1].toFixed(4)}" style="width:62px"> Z<input type="number" step="any" id="hz" value="${+last.o[2].toFixed(4)}" style="width:62px"></span>${Math.abs(last.n[2]-1)<1e-6?`<button class="btn sm" data-m3="h2cad">${vi?'Đưa sang bản vẽ để lập trình':'Add to drawing for CAM'}</button>`:''}`:''}
 <button class="mini" data-m3="hdone" aria-label="${vi?'Xong':'Done'}">✓</button></div>`;}
function holeSync(){const H=CADV.hole;if(H.kind==='tap'){const t=C.TAPS.find(x=>x[0]===H.thr)||C.TAPS.find(x=>CD().units==='mm'?String(x[0])[0]==='M':String(x[0])[0]!=='M');H.thr=t[0];H.d=+(t[3]*U3()).toFixed(4);}}
function holePlace(x,y){const F=faceAt(x,y);if(!F||F.curved){toast(LANG==='vi'?'Chạm vào một mặt phẳng':'Tap a flat face');return;}const p=hitOnPlane(x,y,F.pl);if(!p)return;const H=CADV.hole,c=CD();holeSync();
 const f={id:cid(),type:'hole',op:'cut',on:true,o:p.map(r4),n:F.n.map(v=>+v.toFixed(6)),kind:H.kind==='tap'?'drill':H.kind,tap:H.kind==='tap',thr:H.kind==='tap'?H.thr:'',d:+H.d,D:+H.D,cd:+H.cd,cD:+H.cD,sd:+H.sd,sa:+H.sa};cPush();c.feats.push(f);H.last=f.id;persist();rCad();}
function holeToCad(){const c=CD(),f=(c.feats||[]).find(x=>x.id===CADV.hole.last);if(!f)return;const M=mainEnts(),T=+c.T||0;const e={id:cid(),t:'circle',c:[r4(f.o[0]),r4(f.o[1])],r:r4(f.d/2),depth:+f.D>0?+f.D:'thru'};if(f.tap){e.thr=f.thr;if(+f.D>0)e.thrD=+f.D;}M.push(e);f.cadE=e.id;persist();toast(LANG==='vi'?'Đã thêm vào bản vẽ Cad — Cam / Auto sẽ khoan'+(f.tap?' và ta-rô':''):'Added to the Cad drawing — Cam / Auto will drill'+(f.tap?' and tap':''));}

/* ================= 2. pattern: row / grid, circular, mirror ================= */
function patXforms(f){const out=[],n=Math.max(1,Math.round(+f.n||2)),n2=Math.max(1,Math.round(+f.n2||1)),AX={x:[1,0,0],y:[0,1,0],z:[0,0,1]};
 if(f.kind==='lin'){const a=AX[f.ax||'x'],b=AX[f.ax2||'y'];for(let i=0;i<n;i++)for(let j=0;j<n2;j++){if(!i&&!j)continue;const t=v3a(v3a([0,0,0],a,i*(+f.sp||1)),b,j*(+f.sp2||1));out.push({fn:p=>v3a(p,t,1)});}}
 else if(f.kind==='circ'){const k=AX[f.ax||'z'],c0=f.c||[0,0,0],tot=(+f.ang||360)*Math.PI/180,step=Math.abs(+f.ang||360)>=359.999?tot/n:tot/Math.max(1,n-1);for(let i=1;i<n;i++){const a=step*i;out.push({fn:p=>rotAbout(p,c0,k,a)});}}
 else if(f.kind==='mir'){const k={XY:2,XZ:1,YZ:0}[f.mp||'YZ'],o=+f.mo||0;out.push({fn:p=>{const q=p.slice();q[k]=2*o-q[k];return q;},mir:true});}
 return out;}
function patApply(body,f,feats,err){const src=feats.filter(x=>(f.src||[]).includes(x.id)&&x.on!==false&&x.type!=='edgeR'&&x.type!=='pattern');for(const sf of src){let s;try{s=cFeatSolid(sf);}catch(e){err[f.id]=e.message;continue;}
  for(const T of patXforms(f)){const t=SO.xform(s,T.fn,!!T.mir);try{body=sf.op==='cut'?SO.subtract(body,t):sf.op==='int'?SO.intersect(body,t):SO.union(body,t);}catch(e){err[f.id]=e.message;}}}return body;}
function patPanel(){const vi=LANG==='vi',c=CD(),f=(c.feats||[]).find(x=>x.id===CADV.pat);if(!f){CADV.pat=null;return'';}const inp=(id,v,w)=>`<input type="number" step="any" data-pat="${id}" value="${+(+v).toFixed(4)}" style="width:${w||56}px">`,sel=(id,v,o)=>`<select data-pat="${id}">${o.map(x=>`<option ${v===x?'selected':''}>${x}</option>`).join('')}</select>`;
 return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Nhân mảng':'Pattern'}</b><div class="seg">${[['lin',vi?'Hàng / lưới':'Row / grid'],['circ',vi?'Vòng tròn':'Circular'],['mir',vi?'Đối xứng':'Mirror']].map(([k_,l])=>`<button data-m3="pk" data-k="${k_}" class="${f.kind===k_?'on':''}">${l}</button>`).join('')}</div>
 ${f.kind==='lin'?`<span class="sub" style="font-size:12px">${sel('ax',f.ax||'x',['x','y','z'])} × ${inp('n',f.n||2,44)} ${vi?'cách':'step'} ${inp('sp',f.sp||1)} · ${sel('ax2',f.ax2||'y',['x','y','z'])} × ${inp('n2',f.n2||1,44)} ${vi?'cách':'step'} ${inp('sp2',f.sp2||1)}</span>`:''}
 ${f.kind==='circ'?`<span class="sub" style="font-size:12px">${vi?'trục':'axis'} ${sel('ax',f.ax||'z',['x','y','z'])} ${vi?'tâm':'centre'} ${inp('c0',(f.c||[0,0,0])[0])}${inp('c1',(f.c||[0,0,0])[1])}${inp('c2',(f.c||[0,0,0])[2])} × ${inp('n',f.n||6,44)} ${vi?'góc':'angle'} ${inp('ang',f.ang||360,56)}°</span>`:''}
 ${f.kind==='mir'?`<span class="sub" style="font-size:12px">${vi?'qua mặt':'about'} ${sel('mp',f.mp||'YZ',['YZ','XZ','XY'])} ${vi?'tại':'at'} ${inp('mo',f.mo||0)}</span>`:''}
 <button class="mini" data-m3="pdone" aria-label="OK">✓</button><button class="mini" data-m3="pdel" aria-label="${vi?'Xóa':'Delete'}">✕</button></div>`;}
function patNew(srcId){const c=CD(),B=SO.box(cSolid().ps||[]),ctr=[(B[0]+B[3])/2,(B[1]+B[4])/2,(B[2]+B[5])/2].map(r4),sp=r4(Math.max(B[3]-B[0],B[4]-B[1])/4||1);const f={id:cid(),type:'pattern',op:'join',on:true,src:[srcId],kind:'lin',ax:'x',n:3,sp,ax2:'y',n2:1,sp2:sp,c:ctr,ang:360,mp:'YZ',mo:ctr[0]};
 const i=c.feats.findIndex(x=>x.id===srcId);cPush();c.feats.splice(i+1,0,f);CADV.pat=f.id;CADV.tiMenu=null;persist();rCad();}

/* ================= 3. parameters: named sizes bound to feature fields and sketch dimensions ================= */
const PARS=()=>{const c=CD();if(!c.params)c.params=[];return c.params;};
function parEval(ex,seen){const s=String(ex??'').trim();if(/^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(s))return+s;const vars={};seen=seen||new Set();for(const p of PARS()){if(seen.has(p.name))continue;}
 const expr=s.replace(/[A-Za-z_][A-Za-z0-9_]*/g,nm=>{if(/^(PI|pi)$/.test(nm))return String(Math.PI);if(['sqrt','sin','cos','tan','abs','min','max','round'].includes(nm))return'Math.'+nm;const p=PARS().find(q=>q.name===nm);if(!p||seen.has(nm))throw new Error(nm);const ss=new Set(seen);ss.add(nm);return'('+parEval(p.ex,ss)+')';});
 if(!/^[-+*/().,\d\sMath.a-z]*$/i.test(expr))throw new Error('expr');return Function('"use strict";return('+expr+')')();}
const PFIELDS={extrude:['h','draft','topR','shell'],revolve:['angle'],hole:['d','D','cd','cD','sd'],pattern:['n','sp','n2','sp2','ang','mo'],edgeR:['r'],sweep:['shell'],loft:['h']};
function parApply(){const c=CD();let bad=0;for(const p of PARS()){let v;try{v=parEval(p.ex);}catch(e){bad++;continue;}if(!isFinite(v))continue;p.val=v;
  for(const r of p.refs||[]){if(r.t==='f'){const f=(c.feats||[]).find(x=>x.id===r.id);if(f)f[r.k]=v;}
   else if(r.t==='c'){const run=(ents,cons)=>{const k=(cons||[]).find(x=>x.id===r.id);if(!k)return;const e1=ents.find(e=>e.id===k.e1);k.v=k.k==='cRad'&&e1&&e1.t==='circle'?v/2:v;return true;};
    const inSk=r.sk&&r.sk!=='main';const active=(inSk&&CADV.sk===r.sk)||(!inSk&&!CADV.sk);
    if(active){if(run(c.ents,c.cons))try{cSolve(null,true);}catch(_){}}
    else{const keepE=c.ents,keepC=c.cons;const sk=inSk?skById(r.sk):null;const E=inSk?(sk&&sk.ents):(c._main||c.ents),K=inSk?(sk&&(sk.cons=sk.cons||[])):(c._mainCons||c.cons);if(!E)continue;c.ents=E;c.cons=K;try{if(run(E,K))cSolve(null,true);}catch(_){}finally{if(inSk){sk.ents=c.ents;sk.cons=c.cons;}else{if(c._main)c._main=c.ents;else keepE===c.ents;if(c._mainCons)c._mainCons=c.cons;}c.ents=keepE;c.cons=keepC;}}}}}
 SOLC.key=null;return bad;}
function parPanel(){const vi=LANG==='vi',P=PARS();const refN=p=>(p.refs||[]).length;
 return`<div class="sec3 m3p" style="flex-direction:column;align-items:stretch;max-height:46vh;overflow:auto"><div style="display:flex;gap:8px;align-items:center"><b style="font-size:13px">${vi?'Tham số':'Parameters'}</b><span class="sub" style="font-size:11.5px">${vi?'giá trị có thể là phép tính, ví dụ dai/2':'values can be maths, e.g. len/2'}</span><button class="btn sm" data-m3="padd" style="margin-left:auto">+ ${vi?'Thêm':'Add'}</button><button class="mini" data-m3="pclose" aria-label="OK">✓</button></div>
 ${P.length?P.map((p,i)=>`<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><input data-par="name" data-i="${i}" value="${esc(p.name)}" style="width:90px" aria-label="${vi?'Tên':'Name'}">=<input data-par="ex" data-i="${i}" value="${esc(p.ex)}" style="width:110px" aria-label="${vi?'Giá trị':'Value'}"><span class="sub" style="font-size:12px">${p.val!=null?'= '+(+(+p.val).toFixed(4)):''} · ${refN(p)} ${vi?'chỗ dùng':'uses'}</span><button class="mini" data-m3="pdelp" data-i="${i}" aria-label="${vi?'Xóa':'Delete'}">✕</button></div>`).join(''):`<span class="sub" style="font-size:12.5px">${vi?'Chưa có tham số. Thêm rồi gắn vào kích thước: menu của tính năng → Tham số, hoặc nút # cạnh ràng buộc trong Cad.':'No parameters yet. Add one, then bind it: feature menu → Parameters, or the # next to a constraint in Cad.'}</span>`}</div>`;}
function parBindPanel(){const vi=LANG==='vi',c=CD(),f=(c.feats||[]).find(x=>x.id===CADV.pbind);if(!f){CADV.pbind=null;return'';}const F=PFIELDS[f.type]||[];const P=PARS();const cur=k=>{const p=P.find(p=>(p.refs||[]).some(r=>r.t==='f'&&r.id===f.id&&r.k===k));return p?p.name:'';};
 return`<div class="sec3 m3p"><b style="font-size:13px">${vi?'Gắn tham số':'Bind parameters'}</b>${F.map(k=>`<label class="sub" style="font-size:12px">${k} = <select data-pb="${k}"><option value="">${+(+f[k]||0).toFixed(4)}</option>${P.map(p=>`<option ${cur(k)===p.name?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`).join('')}<button class="mini" data-m3="pbclose" aria-label="OK">✓</button></div>`;}
function parBind(name,ref){const P=PARS();for(const p of P)p.refs=(p.refs||[]).filter(r=>!(r.t===ref.t&&r.id===ref.id&&r.k===ref.k));if(name){let p=P.find(q=>q.name===name);if(!p)return;p.refs.push(ref);}parApply();persist();}

/* ================= 4. move a cylinder face: change a hole / boss diameter ================= */
function cylOf(ps,seed){// grow over the round surface, fit its axis and radius
 const p0=ps[seed],B=SO.box(ps),eps=(Math.max(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1)*1e-4,grp=new Set([seed]),q=[seed];
 while(q.length){const a=ps[q.pop()];for(let i=0;i<ps.length;i++){if(grp.has(i))continue;const b=ps[i],d=v3d(a.n,b.n);if(d<0.85||d>0.99999)continue;if(b.v.some(v=>a.v.some(w=>Math.hypot(...v3s(v,w))<eps))){grp.add(i);q.push(i);}}}
 const G=[...grp].map(i=>ps[i]);let ax=null;for(const a of G){for(const b of G){const c_=v3x(a.n,b.n);if(Math.hypot(...c_)>0.3){ax=v3n(c_);break;}}if(ax)break;}if(!ax)return null;
 const fr=frameAt([0,0,0],ax);const pts=G.flatMap(p=>p.v),P2=pts.map(v=>[v3d(v,fr.u),v3d(v,fr.v)]);let sx=0,sy=0,sxx=0,syy=0,sxy=0,sxz=0,syz=0,sz=0;const n=P2.length;for(const[x,y]of P2){const z=x*x+y*y;sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;sxz+=x*z;syz+=y*z;sz+=z;}
 const M=[[sxx,sxy,sx],[sxy,syy,sy],[sx,sy,n]],R_=[sxz,syz,sz],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D=det(M);if(Math.abs(D)<1e-18)return null;
 const s=[0,1,2].map(c=>det(M.map((row,ri)=>row.map((v,ci)=>ci===c?R_[ri]:v)))/D),cx=s[0]/2,cy=s[1]/2,r=Math.sqrt(Math.max(0,s[2]+cx*cx+cy*cy));const zs=pts.map(v=>v3d(v,ax));const z0=Math.min(...zs),z1=Math.max(...zs);
 const c3=v3a(v3a(v3a([0,0,0],fr.u,cx),fr.v,cy),ax,z0),mid=G[0].v[0],toAx=v3s(v3a(v3a(v3a([0,0,0],fr.u,cx),fr.v,cy),ax,v3d(mid,ax)),mid),hole=v3d(G[0].n,toAx)>0;return{c:c3,ax,r,len:z1-z0,hole};}
function cylmodSolid(f){const k=Math.max(1e-4,+f.len),e=k*1e-3,r0=+f.r0,r1=+f.r1;let prof;
 if(f.hole){if(r1>r0)prof=[[0,-e],[r1,-e],[r1,k+e],[0,k+e]];else prof=[[r1,-e],[r0+e,-e],[r0+e,k+e],[r1,k+e]];}
 else{if(r1<r0)prof=[[r1,-e],[r0+k,-e],[r0+k,k+e],[r1,k+e]];else prof=[[r0-e,0],[r1,0],[r1,k],[r0-e,k]];}
 return toWorld({o:f.c,...(()=>{const fr=frameAt(f.c,f.ax);return{u:fr.u,v:fr.v,n:fr.n};})()},revZ(prof,64));}
function cylmodOp(f){return f.hole?(+f.r1>+f.r0?'cut':'join'):(+f.r1<+f.r0?'cut':'join');}

/* ================= 5. shell from a face (extruded solids) ================= */
function shellFromFace(F,t){const c=CD(),vi=LANG==='vi';for(const f of(c.feats||[]).slice().reverse()){if(f.type!=='extrude'||f.on===false||f.op==='cut')continue;const pl=typeof f.plane==='object'?f.plane:PLN0[f.plane||'XY'],h=+f.h,z0=+f.z0||0,zr=f.dir==='down'?[z0-h,z0]:f.dir==='sym'?[z0-h/2,z0+h/2]:[z0,z0+h],off=typeof f.plane==='object'?0:+f.off||0;
  const base=v3d(pl.n,pl.o)+off,eps=Math.max(1e-4,h*1e-3);
  if(v3d(F.n,pl.n)>0.9999&&Math.abs(F.w-(base+zr[1]))<eps){cPush();f.shell=t;f.shellOpen='top';persist();rCad();toast(vi?'Đã làm vỏ, mở mặt trên':'Shelled, top open');return true;}
  if(v3d(F.n,pl.n)<-0.9999&&Math.abs(F.w+(base+zr[0]))<eps){cPush();f.shell=t;f.shellOpen='bottom';persist();rCad();toast(vi?'Đã làm vỏ, mở mặt dưới':'Shelled, bottom open');return true;}}
 toast(vi?'Vỏ rỗng chỉ làm được trên mặt trên / dưới của một khối đùn':'Shell works on the top / bottom face of an extruded solid');return false;}

/* ================= 6. ball corners where three rounded edges meet ================= */
function cornerBalls(body,R){const out=[];const near=(p,q)=>Math.hypot(...v3s(p,q))<1e-5*Math.max(1,Math.hypot(...p));const ends=[];for(const e of R){ends.push({p:e.a,d:v3n(v3s(e.b,e.a)),r:+e.r});ends.push({p:e.b,d:v3n(v3s(e.a,e.b)),r:+e.r});}
 const used=new Set();for(let i=0;i<ends.length;i++){if(used.has(i))continue;const grp=[i];for(let j=i+1;j<ends.length;j++)if(!used.has(j)&&near(ends[i].p,ends[j].p))grp.push(j);if(grp.length!==3)continue;const E=grp.map(k=>ends[k]);
  if(Math.abs(v3d(E[0].d,E[1].d))>0.05||Math.abs(v3d(E[0].d,E[2].d))>0.05||Math.abs(v3d(E[1].d,E[2].d))>0.05)continue;const r=E[0].r;if(E.some(x=>Math.abs(x.r-r)>r*0.02))continue;grp.forEach(k=>used.add(k));
  let fr={o:E[0].p,u:E[0].d,v:E[1].d,n:E[2].d};if(v3d(v3x(fr.u,fr.v),fr.n)<0)fr={o:fr.o,u:E[1].d,v:E[0].d,n:E[2].d};
  const e=r*0.02,box=boxPolys(-e,-e,-e,r,r,r),ball=SO.xform(revZ(Array.from({length:17},(_,k)=>{const a=-Math.PI/2+Math.PI*k/16;return[Math.max(0,r*Math.cos(a)),r*Math.sin(a)];}),32),p=>[p[0]+r,p[1]+r,p[2]+r]);
  try{out.push(toWorld(fr,SO.subtract(box,ball)));}catch(_){}}
 for(const cut of out)body=SO.subtract(body,cut);return body;}

/* ================= 7. several faces at once (press-pull) ================= */
function m3SetDistGrp(f,d){const c=CD();if(f.grp){for(const g of c.feats)if(g.grp===f.grp)m3SetDist(g,d);}else m3SetDist(f,d);}

/* ================= wiring for 1–7 ================= */
document.addEventListener('click',e=>{const b=e.target.closest('[data-m3]');if(!b)return;const a=b.dataset.m3,c=CD(),vi=LANG==='vi';
 if(a==='hole'){CADV.hole=CADV.hole?null:{...HOLE0(),...(CADV._holeLast||{})};if(CADV.hole&&CADV.hole.kind==='tap')holeSync();CADV.face=null;CADV.cp=null;CADV.dx=null;rCad();return;}
 if(a==='hk'&&CADV.hole){CADV.hole.kind=b.dataset.k;if(b.dataset.k==='tap')holeSync();rCad();return;}
 if(a==='hdone'){CADV._holeLast={...CADV.hole,last:null};CADV.hole=null;rCad();return;}
 if(a==='h2cad'){holeToCad();rCad();return;}
 if(a==='pk'){const f=c.feats.find(x=>x.id===CADV.pat);if(f){f.kind=b.dataset.k;persist();rCad();}return;}
 if(a==='pdone'){CADV.pat=null;rCad();return;}
 if(a==='pdel'){c.feats=c.feats.filter(x=>x.id!==CADV.pat);CADV.pat=null;persist();rCad();return;}
 if(a==='fpat'){patNew(b.dataset.id);return;}
 if(a==='params'){CADV.parP=!CADV.parP;rCad();return;}
 if(a==='pclose'){CADV.parP=false;rCad();return;}
 if(a==='padd'){const P=PARS();let i=P.length+1;while(P.some(p=>p.name==='p'+i))i++;P.push({name:'p'+i,ex:'1',refs:[]});parApply();persist();rCad();return;}
 if(a==='pdelp'){PARS().splice(+b.dataset.i,1);persist();rCad();return;}
 if(a==='fpar'){CADV.pbind=b.dataset.id;CADV.tiMenu=null;rCad();return;}
 if(a==='pbclose'){CADV.pbind=null;rCad();return;}
 if(a==='cyl'&&CADV.face&&CADV.face.cyl){const Y=CADV.face.cyl,k=U3(),cur=+(2*Y.r).toFixed(4),v=prompt(vi?'Đường kính mới (đang '+cur+')':'New diameter (now '+cur+')',cur);if(!v)return;const d=+v;if(!(d>0))return;
  const f={id:cid(),type:'cylmod',on:true,c:Y.c.map(r4),ax:Y.ax.map(x=>+x.toFixed(6)),r0:+Y.r.toFixed(5),r1:d/2,len:+Y.len.toFixed(5),hole:Y.hole};f.op=cylmodOp(f);cPush();c.feats.push(f);CADV.face=null;persist();rCad();return;}
 if(a==='shell'&&CADV.face){const k=U3(),v=prompt(vi?'Thành dày':'Wall thickness',k===1?'0.1':'2.5');if(!v||!(+v>0))return;shellFromFace(CADV.face,+v);CADV.face=null;return;}
 if(a==='fmulti'){CADV.multi=!CADV.multi;CADV.faces=CADV.multi&&CADV.face&&!CADV.face.curved?[CADV.face]:[];CADV.face=null;rCad();return;}
 if(a==='pressAll'&&CADV.faces&&CADV.faces.length){const grp=cid();let first=null;cPush();for(const F of CADV.faces){const sk=skNew(F.pl,(vi?'Mặt ':'Face ')+(SKS().length+1),null);for(const L of F.loops)for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];sk.ents.push({id:cid(),t:'line',a:p.map(r4),b:q.map(r4)});}
   const mm=c.units==='mm',f={id:cid(),type:'extrude',op:'join',on:true,prof:sk.ents.map(x=>x.id),prof2:[],path:[],axis:'x',angle:360,start:0,plane:{...sk.pl},sk:sk.id,off:0,mv:[0,0,0],h:mm?5:0.25,dir:'up',z0:0,draft:0,topK:'',topR:0.06,botK:'',botR:0.06,shell:0,shellOpen:'top',grp};c.feats.push(f);first=first||f;}
  CADV.faces=[];CADV.multi=false;CADV.face=null;CADV.dx={fid:first.id};persist();rCad();return;}});
document.addEventListener('change',e=>{const t=e.target,c=CD();
 if(CADV.hole&&['hd','hD','hcd','hcD','hsd','hsa','hthr'].includes(t.id)){const k={hd:'d',hD:'D',hcd:'cd',hcD:'cD',hsd:'sd',hsa:'sa',hthr:'thr'}[t.id];CADV.hole[k]=t.id==='hthr'?t.value:+t.value;if(k==='thr')holeSync();
  const f=(c.feats||[]).find(x=>x.id===CADV.hole.last);if(f&&k!=='thr'){f[k]=+t.value;persist();}rCad();return;}
 if(CADV.hole&&['hx','hy','hz'].includes(t.id)){const f=(c.feats||[]).find(x=>x.id===CADV.hole.last);if(f){f.o[{hx:0,hy:1,hz:2}[t.id]]=+t.value;persist();rCad();}return;}
 if(t.dataset&&t.dataset.pat&&CADV.pat){const f=c.feats.find(x=>x.id===CADV.pat);if(!f)return;const k=t.dataset.pat,v=t.tagName==='SELECT'?t.value:+t.value;if(/^c[012]$/.test(k)){f.c=f.c||[0,0,0];f.c[+k[1]]=v;}else f[k]=v;persist();rCad();return;}
 if(t.dataset&&t.dataset.par){const p=PARS()[+t.dataset.i];if(!p)return;if(t.dataset.par==='name'){const nm=t.value.trim().replace(/[^A-Za-z0-9_]/g,'_');if(/^[A-Za-z_]/.test(nm)&&!PARS().some(q=>q!==p&&q.name===nm)){p.name=nm;}else{toast(LANG==='vi'?'Tên phải bắt đầu bằng chữ và không trùng':'Names start with a letter and must be unique');}}else p.ex=t.value;const bad=parApply();if(bad)toast(LANG==='vi'?'Có tham số chưa tính được — kiểm tra tên trong phép tính':'Some parameters could not be worked out — check the names used');persist();rCad();return;}
 if(t.dataset&&t.dataset.pb&&CADV.pbind){parBind(t.value,{t:'f',id:CADV.pbind,k:t.dataset.pb});rCad();return;}});

document.addEventListener('click',e=>{const b=e.target.closest('[data-ckp]');if(!b)return;const vi=LANG==='vi',c=CD(),k=(c.cons||[]).find(x=>x.id===b.dataset.ckp);if(!k)return;const P=PARS();
 const nm=prompt(vi?'Tên tham số (có sẵn: '+(P.map(p=>p.name).join(', ')||'chưa có')+')':'Parameter name (have: '+(P.map(p=>p.name).join(', ')||'none')+')','');if(!nm)return;const n=nm.trim().replace(/[^A-Za-z0-9_]/g,'_');if(!/^[A-Za-z_]/.test(n))return;
 if(!P.some(p=>p.name===n)){const e1=c.ents.find(x=>x.id===k.e1);P.push({name:n,ex:String(+(k.k==='cRad'&&e1&&e1.t==='circle'?2*k.v:k.v).toFixed(4)),refs:[]});}parBind(n,{t:'c',sk:CADV.sk||'main',id:k.id});render();toast((vi?'Đã gắn ':'Bound ')+n);});

/* a finger tap on the 3D view re-draws the panels under the finger: swallow the click the browser sends right after it */
document.addEventListener('click',e=>{if(window._m3tapT&&performance.now()-window._m3tapT<450&&!e.target.closest('#cad3d')){window._m3tapT=0;e.stopPropagation();e.preventDefault();}},true);
