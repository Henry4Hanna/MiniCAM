/* MINI CAM by Ryan Nguyen — app part 7 of 8: Cad: drawing, layers, dimensions, tolerances, 3D views.
   The parts load in order from index.html and share one global scope. */
/* photo / scan of a paper drawing → lines and circles (runs in the browser: Otsu → clean → thin → trace → simplify → circle fit) */
const I2D={gray(img,mx=1100){const k=Math.min(1,mx/Math.max(img.width,img.height)),W=Math.max(8,Math.round(img.width*k)),H=Math.max(8,Math.round(img.height*k)),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H).data,g=new Uint8Array(W*H);for(let i=0;i<W*H;i++)g[i]=(d[i*4]*299+d[i*4+1]*587+d[i*4+2]*114)/1000;return{W,H,g};},
 otsu(g){const h=new Array(256).fill(0);g.forEach(v=>h[v]++);const N=g.length;let sum=0;for(let i=0;i<256;i++)sum+=i*h[i];let sB=0,wB=0,best=0,th=128;for(let t=0;t<256;t++){wB+=h[t];if(!wB)continue;const wF=N-wB;if(!wF)break;sB+=t*h[t];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)**2;if(v>best){best=v;th=t;}}return th;},
 bin({W,H,g},th,minB){const B=new Uint8Array(W*H);for(let i=0;i<g.length;i++)B[i]=g[i]<th?1:0;let dk=0;B.forEach(v=>dk+=v);if(dk>B.length*0.5)for(let i=0;i<B.length;i++)B[i]^=1;const seen=new Uint8Array(W*H);for(let s0=0;s0<B.length;s0++){if(!B[s0]||seen[s0])continue;const st=[s0],cp=[];seen[s0]=1;while(st.length){const c_=st.pop();cp.push(c_);const x=c_%W,y=(c_/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const k=yy*W+xx;if(B[k]&&!seen[k]){seen[k]=1;st.push(k);}}}if(cp.length<minB)cp.forEach(c_=>B[c_]=0);}return B;},
 thin(B,W,H){const N=(x,y)=>(x<0||y<0||x>=W||y>=H)?0:B[y*W+x];let ch=true,it=0;while(ch&&it++<60){ch=false;for(let ps=0;ps<2;ps++){const del=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!B[y*W+x])continue;const p2=N(x,y-1),p3=N(x+1,y-1),p4=N(x+1,y),p5=N(x+1,y+1),p6=N(x,y+1),p7=N(x-1,y+1),p8=N(x-1,y),p9=N(x-1,y-1),b=p2+p3+p4+p5+p6+p7+p8+p9;if(b<2||b>6)continue;const q=[p2,p3,p4,p5,p6,p7,p8,p9,p2];let a=0;for(let k=0;k<8;k++)if(!q[k]&&q[k+1])a++;if(a!==1)continue;if(ps===0?(p2*p4*p6||p4*p6*p8):(p2*p4*p8||p2*p6*p8))continue;del.push(y*W+x);}if(del.length){ch=true;del.forEach(i=>B[i]=0);}}}return B;},
 trace(B,W,H){const at=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&B[y*W+x];const nb=i=>{const x=i%W,y=(i/W)|0,o=[];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+dx,y+dy))o.push((y+dy)*W+x+dx);for(const[dx,dy]of[[1,1],[1,-1],[-1,1],[-1,-1]])if(at(x+dx,y+dy)&&!at(x+dx,y)&&!at(x,y+dy))o.push((y+dy)*W+x+dx);return o;};
  const dg=new Uint8Array(W*H);for(let i=0;i<B.length;i++)if(B[i])dg[i]=nb(i).length;const used=new Set(),ek=(a,b)=>a<b?a+','+b:b+','+a,paths=[];
  const walk=(s0,n1)=>{const p_=[s0,n1];used.add(ek(s0,n1));let pv=s0,cu=n1,g=0;while(dg[cu]===2&&g++<1e6){const nx=nb(cu).find(q=>q!==pv&&!used.has(ek(cu,q)));if(nx==null)break;used.add(ek(cu,nx));p_.push(nx);pv=cu;cu=nx;if(cu===s0)break;}return p_;};
  for(let i=0;i<B.length;i++)if(B[i]&&dg[i]!==2)nb(i).forEach(q=>{if(!used.has(ek(i,q)))paths.push(walk(i,q));});for(let i=0;i<B.length;i++)if(B[i]&&dg[i]===2){const q=nb(i)[0];if(!used.has(ek(i,q)))paths.push(walk(i,q));}
  const ends=new Map(),ad=(k,p_)=>{if(!ends.has(k))ends.set(k,[]);ends.get(k).push(p_);};paths.forEach(p_=>{ad(p_[0],p_);ad(p_[p_.length-1],p_);});let mg=true;while(mg){mg=false;for(const[k,Ls]of ends){const lv=Ls.filter(p_=>!p_.dead);if(lv.length!==2||lv[0]===lv[1])continue;let[a,b]=lv;if(a[a.length-1]!==k)a.reverse();if(b[0]!==k)b.reverse();const c_=a.concat(b.slice(1));a.dead=b.dead=true;ends.delete(k);ad(c_[0],c_);ad(c_[c_.length-1],c_);paths.push(c_);mg=true;break;}}
  return paths.filter(p_=>!p_.dead).map(p_=>p_.map(i=>[i%W,(i/W)|0]));},
 dp(P,tol){if(P.length<3)return P;let md=0,mi=0;const A=P[0],B=P[P.length-1],L=Math.hypot(B[0]-A[0],B[1]-A[1]);for(let i=1;i<P.length-1;i++){const d=L<1e-9?Math.hypot(P[i][0]-A[0],P[i][1]-A[1]):Math.abs((B[0]-A[0])*(A[1]-P[i][1])-(A[0]-P[i][0])*(B[1]-A[1]))/L;if(d>md){md=d;mi=i;}}return md>tol?[...this.dp(P.slice(0,mi+1),tol).slice(0,-1),...this.dp(P.slice(mi),tol)]:[A,B];},
 cfit(P){const n=P.length;if(n<10)return null;let cx=0,cy=0;P.forEach(q=>{cx+=q[0];cy+=q[1];});cx/=n;cy/=n;const rs=P.map(q=>Math.hypot(q[0]-cx,q[1]-cy)),r=rs.reduce((a,b)=>a+b,0)/n,dev=Math.max(...rs.map(v=>Math.abs(v-r)));return r>3&&dev<Math.max(1.6,r*0.07)?{c:[cx,cy],r}:null;},
 run(img,o){const G=this.gray(img),th=o.th||this.otsu(G.g),B=this.bin(G,th,12);this.thin(B,G.W,G.H);const paths=this.trace(B,G.W,G.H).filter(p_=>p_.length>=3),all=paths.flat();if(!all.length)return{ents:[],th,W:G.W,H:G.H};
  const mnX=Math.min(...all.map(p_=>p_[0])),mxX=Math.max(...all.map(p_=>p_[0])),mxY=Math.max(...all.map(p_=>p_[1])),sc=(+o.width>0?+o.width:(mxX-mnX)/100)/Math.max(1,mxX-mnX),minL=(o.minPct??2)/100*(mxX-mnX);
  const T=q=>[r4((q[0]-mnX)*sc),r4((mxY-q[1])*sc)],ents=[],plen=p_=>p_.reduce((a,q,i)=>i?a+Math.hypot(q[0]-p_[i-1][0],q[1]-p_[i-1][1]):0,0);
  paths.forEach(p_=>{if(plen(p_)<minL)return;const cl=Math.hypot(p_[0][0]-p_[p_.length-1][0],p_[0][1]-p_[p_.length-1][1])<3,cf=cl&&this.cfit(p_);if(cf){ents.push({t:'circle',c:T(cf.c),r:r4(cf.r*sc)});return;}
   let q=this.dp(p_,o.tol??1.4);q=q.map((v,i)=>{if(!i)return v;const a=q[i-1],an=Math.atan2(v[1]-a[1],v[0]-a[0])*180/Math.PI,m=((an%90)+90)%90;if(m<2.5||m>87.5)return Math.abs(v[1]-a[1])<Math.abs(v[0]-a[0])?[v[0],a[1]]:[a[0],v[1]];return v;});
   for(let i=0;i<q.length-1;i++){const a=T(q[i]),b=T(q[i+1]);if(Math.hypot(b[0]-a[0],b[1]-a[1])>1e-4)ents.push({t:'line',a,b});}});return{ents,th,sc,W:G.W,H:G.H,mnX,mxY};}};
function cImgDlg(){const vi=LANG==='vi',inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=()=>{const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>cImgShow(img,f.name);img.src=r.result;};r.readAsDataURL(f);};inp.click();}
function cImgShow(img,name){const vi=LANG==='vi',c=CD(),ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px';
 ov.innerHTML=`<div class="card" style="max-width:640px;width:100%;max-height:92vh;overflow:auto"><h2>📷 ${vi?'Ảnh bản vẽ → DXF':'Drawing photo → DXF'}</h2><p class="sub" style="margin:0 0 6px;font-size:12.5px">${esc(name||'')}</p><canvas id="i2c" style="width:100%;max-height:42vh;object-fit:contain;background:#fff;border-radius:8px"></canvas>
 <div class="fields" style="margin-top:8px"><label class="f">${vi?'Chiều rộng thật':'Real width'} (${c.units==='mm'?'mm':'in'})<input inputmode="decimal" id="i2w" placeholder="${vi?'vd. 4.0':'e.g. 4.0'}"></label><label class="f">${vi?'Ngưỡng đen/trắng':'Threshold'}<input type="range" min="40" max="230" id="i2t"></label><label class="f">${vi?'Bỏ nét ngắn hơn (% rộng)':'Drop strokes shorter than (% width)'}<input inputmode="decimal" id="i2m" value="2"></label><label class="f">${vi?'Độ mượt (px)':'Smoothing (px)'}<input inputmode="decimal" id="i2s" value="1.4"></label></div>
 <p class="sub" id="i2i" style="font-size:12.5px">${vi?'Chụp thẳng, đủ sáng, nền trắng. Chữ và mũi tên kích thước cũng thành nét — tăng “Bỏ nét ngắn” rồi xóa bớt sau. Nhập chiều rộng thật để đúng tỉ lệ. Chạy ngay trong máy, không tốn lượt AI.':'Shoot straight on, well lit, white paper. Text and arrows become strokes too — raise “Drop short strokes” and delete leftovers. Type the real width for the scale. Runs on your device, no AI usage.'}</p>
 <div class="row" style="gap:6px;justify-content:flex-end"><button class="btn" id="i2x">${vi?'Đóng':'Close'}</button><button class="btn" id="i2r">${vi?'Vector hóa lại':'Vectorise again'}</button><button class="btn go" id="i2o" disabled>${vi?'Thêm vào bản vẽ':'Add to the drawing'}</button></div></div>`;document.body.appendChild(ov);let res=null;
 const run=()=>{const q=k=>ov.querySelector(k);res=I2D.run(img,{width:+q('#i2w').value||0,th:+q('#i2t').value||0,minPct:+q('#i2m').value,tol:+q('#i2s').value});const cv=q('#i2c');cv.width=res.W;cv.height=res.H;const x=cv.getContext('2d');x.globalAlpha=0.35;x.drawImage(img,0,0,res.W,res.H);x.globalAlpha=1;
  if(res.ents.length){const s_=1/res.sc,P2=p_=>[p_[0]*s_+res.mnX,res.mxY-p_[1]*s_];x.strokeStyle='#e5484d';x.lineWidth=2;res.ents.forEach(e=>{x.beginPath();if(e.t==='circle'){const[a,b]=P2(e.c);x.arc(a,b,e.r*s_,0,7);}else{const[a,b]=P2(e.a),[a2,b2]=P2(e.b);x.moveTo(a,b);x.lineTo(a2,b2);}x.stroke();});}
  q('#i2t').value=res.th;const nc=res.ents.filter(e=>e.t==='circle').length;q('#i2i').textContent=vi?`${res.ents.length} nét · ${nc} vòng tròn · ngưỡng ${res.th}`:`${res.ents.length} strokes · ${nc} circles · threshold ${res.th}`;q('#i2o').disabled=!res.ents.length;};
 ov.querySelector('#i2r').onclick=run;ov.querySelector('#i2t').onchange=run;ov.querySelector('#i2w').onchange=run;ov.querySelector('#i2x').onclick=()=>ov.remove();
 ov.querySelector('#i2o').onclick=()=>{if(!res||!res.ents.length)return;cPush();CD().ents.push(...res.ents.map(e=>({id:cid(),depth:'',...e})));ov.remove();persist();CADV.view=null;rCad();toast(vi?'Đã thêm '+res.ents.length+' nét':'Added '+res.ents.length+' strokes');};setTimeout(run,30);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cz]');if(!b)return;const k=b.dataset.cz;
 if(k==='osn'){CADV.osnOpen=!CADV.osnOpen;rCad();return;}if(k.startsWith('os_')){const f=OSN(),kk=k.slice(3);f[kk]=f[kk]?0:1;persist();rCad();return;}
 if(k==='adim'){cAutoDim();return;}if(k==='filAll'){cornersAll('fillet');return;}if(k==='chaAll'){cornersAll('chamfer');return;}if(k==='adimx'){cPush();CD().ents=CD().ents.filter(e=>!(e.t==='dim'&&e.auto));persist();rCad();return;}if(k==='img'){cImgDlg();return;}if(k==='text'){cTextAdd();return;}});
/* ---- layers ---- */
const LAY0=[{id:'0',vi:'0',en:'0',col:'#c9d1d9',lt:'solid'},{id:'prof',vi:'Biên dạng',en:'Profile',col:'#5ab0ff',lt:'solid'},{id:'ctr',vi:'Đường tâm',en:'Centre line',col:'#9aa1a8',lt:'center'},{id:'dim',vi:'Kích thước',en:'Dimensions',col:'#e8b65a',lt:'solid'},{id:'hid',vi:'Nét khuất',en:'Hidden',col:'#a78bfa',lt:'hidden'}];
const LTD={solid:'',center:'14 4 3 4',hidden:'6 4',dot:'2 4'},NOMACH=['ctr','hid','dim'];
function LAYS(){const c=CD();if(!c.layers)c.layers=LAY0.map(l=>({...l,vis:true,lock:false}));if(!c.lay)c.lay='0';return c.layers;}
function eLay(e){const L=LAYS();return L.find(l=>l.id===(e.layer||'0'))||L[0];}
function cMach(e){const L=eLay(e);return L.vis!==false&&!NOMACH.includes(L.id)&&!L.nomach&&e.t!=='pt';}
function cTolT(e){const p=+e.tp||0,m=e.tm!=null?+e.tm:p;if(!p&&!m)return'';return Math.abs(p-m)<1e-9?' ±'+cFmt(p):' +'+cFmt(p)+'/−'+cFmt(m);}
function cLayCard(){const vi=LANG==='vi',c=CD(),L=LAYS(),cnt=id=>c.ents.filter(e=>(e.layer||'0')===id).length;
 return`<div class="card"><h2>${vi?'Lớp (layer)':'Layers'} · ${L.length}</h2><p class="sub" style="margin:0 0 8px;font-size:12.5px">${vi?'Chạm tên để đặt làm lớp hiện tại — hình vẽ mới vào lớp đó. Đường tâm, kích thước, nét khuất không đem đi gia công.':'Tap a name to make it current — new shapes go there. Centre lines, dimensions and hidden lines are not machined.'}</p>
 ${L.map(l=>`<div class="row" style="gap:8px;align-items:center;padding:6px 8px;border:1px solid ${c.lay===l.id?'var(--acc,#0f8a5f)':'var(--line)'};border-radius:10px;margin-bottom:6px"><input type="color" data-lay="${l.id}" data-k="col" value="${l.col}" style="width:30px;height:30px;padding:0;border:0;background:none"><span style="flex:1;min-width:0;cursor:pointer" data-layset="${l.id}"><b>${esc(vi?l.vi:l.en)}</b><br><small class="sub">${({solid:vi?'Nét liền':'Solid',center:vi?'Nét tâm':'Centre',hidden:vi?'Nét khuất':'Hidden',dot:vi?'Chấm':'Dotted'})[l.lt]} · ${cnt(l.id)} ${vi?'hình':'shapes'}${c.lay===l.id?(vi?' · hiện tại':' · current'):''}</small></span>
  <select data-lay="${l.id}" data-k="lt" style="max-width:92px">${['solid','center','hidden','dot'].map(t=>`<option value="${t}" ${l.lt===t?'selected':''}>${({solid:vi?'Liền':'Solid',center:vi?'Tâm':'Centre',hidden:vi?'Khuất':'Hidden',dot:vi?'Chấm':'Dot'})[t]}</option>`).join('')}</select>
  <button class="btn sm" data-layt="${l.id}" data-k="vis" title="${vi?'Ẩn / hiện':'Show / hide'}">${l.vis?'👁':'🚫'}</button><button class="btn sm" data-layt="${l.id}" data-k="lock" title="${vi?'Khóa':'Lock'}">${l.lock?'🔒':'🔓'}</button>${l.id==='0'?'':`<button class="btn sm" data-laydel="${l.id}" style="color:var(--bad)">✕</button>`}</div>`).join('')}
 <div class="row" style="gap:6px"><input class="inp" id="layNew" placeholder="${vi?'Tên lớp mới':'New layer name'}" style="flex:1"><button class="btn sm pri" data-layadd="1">${IC.plus}${vi?'Thêm lớp':'Add layer'}</button></div></div>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-layset],[data-layt],[data-laydel],[data-layadd]');if(!b||!isCadT())return;const c=CD(),L=LAYS(),d=b.dataset;
 if(d.layset){c.lay=d.layset;}else if(d.layt){const l=L.find(x=>x.id===d.layt);l[d.k]=!l[d.k];if(d.k==='vis'&&!l.vis&&c.lay===l.id)c.lay='0';}
 else if(d.laydel){cPush();c.ents.forEach(x=>{if(x.layer===d.laydel)x.layer='0';});c.layers=L.filter(x=>x.id!==d.laydel);if(c.lay===d.laydel)c.lay='0';}
 else if(d.layadd){const nm=($('#layNew')||{}).value||'';if(!nm.trim())return;const id='L'+Date.now().toString(36);L.push({id,vi:nm.trim(),en:nm.trim(),col:'#4ade80',lt:'solid',vis:true,lock:false});c.lay=id;}
 persist();rCad();});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.lay||!isCadT())return;const l=LAYS().find(x=>x.id===el.dataset.lay);if(!l)return;l[el.dataset.k]=el.value;persist();rCad();});
/* ---- 3-point arc ---- */
function cFeed(m){if(CADV.feed){CADV.feed(m);}}
function cArc3(a,b,c){const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]));if(Math.abs(d)<1e-12)return null;const A=a[0]*a[0]+a[1]*a[1],B=b[0]*b[0]+b[1]*b[1],C_=c[0]*c[0]+c[1]*c[1];const ux=(A*(b[1]-c[1])+B*(c[1]-a[1])+C_*(a[1]-b[1]))/d,uy=(A*(c[0]-b[0])+B*(a[0]-c[0])+C_*(b[0]-a[0]))/d,r=Math.hypot(a[0]-ux,a[1]-uy);
 const an=p=>Math.atan2(p[1]-uy,p[0]-ux)*180/Math.PI,nr=v=>((v%360)+360)%360;let a0=an(a),a1=an(c);const am=nr(an(b)-a0),ae=nr(a1-a0);if(am>ae){const t_=a0;a0=a1;a1=t_;}return{t:'arc',c:[r4(ux),r4(uy)],r:r4(r),a0:r4(a0),a1:r4(a1)};}
/* ---- tap tools: move / copy / rotate / mirror (pick shape → base → target), extend to the next crossing, explode ---- */
const GICO={Snap:'<circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'};
const SVI=ic=>ic;
const GEXTRA={
 Pick:()=>{const c=CD(),vi=LANG==='vi';return[['data-cx="multi"','Chọn nhiều','Multi-select','<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M5 7l2 2 3-4"/>',CADV.multi],
  ['data-cx="all"','Chọn hết','Select all','<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 2"/><path d="M8 12l3 3 5-6"/>'],
  ['data-cad="snap"','Bắt lưới','Grid snap','<path d="M6 3v9a6 6 0 0 0 12 0V3"/><path d="M6 7h4M14 7h4"/>',c.snap],
  ['data-cz="cmd"','Bàn phím','Keyboard','<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',CADV.cmdOpen],
  ['data-cx="cimp"','Nhập file','Import file','<path d="M4 4h10l6 6v10H4z"/><path d="M12 9v7M9 13l3 3 3-3"/>'],
  ['data-cz="img"','Ảnh → DXF','Photo → DXF','<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l2-3h4l2 3"/>'],
  ['data-cz="keys"','Phím tắt','Shortcuts','<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h2M11 10h2M16 10h2M7 14h10"/>'],
  ['data-cad="clear"','Xóa hết','Clear all','<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',false,'bad']];},
 Snap:()=>{const o=OSN(),I={end:'<circle cx="6" cy="18" r="2.5"/><path d="M8 16L19 5"/>',mid:'<path d="M3 18L21 6"/><rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)"/>',cen:'<circle cx="12" cy="12" r="8"/><path d="M12 9v6M9 12h6"/>',quad:'<circle cx="12" cy="12" r="8"/><rect x="9.5" y="1.5" width="5" height="5"/>',int:'<path d="M4 4l16 16M20 4L4 20"/><circle cx="12" cy="12" r="2.5"/>',perp:'<path d="M4 20h16M12 20V5"/><path d="M12 16h4v4"/>',ortho:'<path d="M4 20V4M4 20h16"/><path d="M4 12h8M12 20v-8"/>'};
  return Object.keys(OSN0).map(k=>[`data-cz="os_${k}"`,OSNL[k][0],OSNL[k][1],I[k]||'',!!o[k]]);},
 Modify:()=>[['data-cz="filAll"','Bo tất cả góc','Fillet all','<path d="M4 20V10a6 6 0 0 1 6-6h10"/><path d="M4 4h2M18 20h2" stroke-dasharray="2 2"/>'],['data-cz="chaAll"','Vát tất cả góc','Chamfer all','<path d="M4 20V9l5-5h11"/>']],
 Annotate:()=>[['data-cz="adim"','Tự ghi','Auto dims','<path d="M3 17h18M3 14v6M21 14v6"/><path d="M14 3l1.2 2.8L18 7l-2.8 1.2L14 11l-1.2-2.8L10 7l2.8-1.2z"/>'],['data-cz="text"','Chữ khắc','Engrave text','<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'],['data-cz="adimx"','Xóa tự ghi','Clear auto dims','<path d="M3 17h18M3 14v6M21 14v6"/><path d="M8 4l8 8M16 4l-8 8"/>',false,'bad']]};
function vcolHTML(w,v3,grid,shade){const M_=w==='cad'?'mini':'btn sm',vi=LANG==='vi',A=w==='cad'?'data-cad':'data-camv',B=w==='cad'?'data-cx':'data-camv',S_=d=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
 return`<button class="${M_}" ${A}="${w==='cad'?'zin':'in'}" aria-label="${vi?'Phóng to':'Zoom in'}">${S_('<path d="M12 5v14M5 12h14"/>')}</button><button class="${M_}" ${A}="${w==='cad'?'zout':'out'}" aria-label="${vi?'Thu nhỏ':'Zoom out'}">${S_('<path d="M5 12h14"/>')}</button><button class="${M_}" ${A}="fit" aria-label="${vi?'Vừa màn hình':'Fit'}">${S_('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect x="9" y="9" width="6" height="6" rx="1"/>')}</button><i class="vsep"></i>
 <button class="${M_} ${v3?'on':''}" ${B}="${w==='cad'?'d23':'v3'}" aria-label="2D / 3D" style="font:800 12px Inter,system-ui,sans-serif">${v3?'3D':'2D'}</button><button class="${M_} ${grid?'on':''}" ${B}="grid" aria-label="${vi?'Lưới':'Grid'}">${S_('<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>')}</button><button class="${M_} ${shade?'on':''}" ${B}="shade" aria-label="${vi?'Tô bóng':'Shading'}">${S_(shade?'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>':'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/><path d="M4 12h16"/>')}</button>`;}
function cDimRD(tool,p){const c=CD(),vi=LANG==='vi',h=cHit(p);if(!h||!(h.t==='circle'||h.t==='arc')){const ii=$('#cadInfo');if(ii)ii.textContent=vi?'Chạm vào đường tròn hoặc cung':'Tap a circle or an arc';return;}
 cPush();c.ents.push({id:cid(),t:'dim',k:tool==='dimr'?'rad':'dia',c:h.c.slice(),r:h.r,ang:r4(Math.atan2(p[1]-h.c[1],p[0]-h.c[0])*180/Math.PI),layer:'dim',depth:''});persist();rCad();}
let CAM3D=null;
function cam3Draw(){const cv=$('#cam3c');if(!cv||!CAMV.v3||!S.geom)return;VIEW.wire=CAMV.shade===false;try{drawModel3D(cv);}catch(e){}VIEW.wire=false;
 if(!cv._w){cv._w=1;let d=null;cv.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY,VIEW.yaw,VIEW.pitch];cv.setPointerCapture(e.pointerId);});cv.addEventListener('pointermove',e=>{if(!d)return;VIEW.yaw=d[2]+(e.clientX-d[0])*0.01;VIEW.pitch=Math.max(0.05,Math.min(1.55,d[3]+(e.clientY-d[1])*0.01));cam3Draw();});cv.addEventListener('pointerup',()=>{d=null;});}}
/* ---- Cam: operations in groups, like the Cad tool groups ---- */
const CAMG=[
 ['set','Thiết lập','Setup','<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.5"/><circle cx="10" cy="17" r="2.5"/>',[['@stock','Phôi & gốc','Stock & origin'],['probe','Đo dò','Probing'],['@fix','Đồ gá','Fixtures'],['@multi','Nhiều chi tiết','Multi-part'],['@order','Tối ưu thứ tự','Optimise order']]],
 ['p2','Phay 2D','2D milling','<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/>',['face','contour','pocket','adaptive','rest','slot','tslot','chamfer','radius','flute']],
 ['hole','Lỗ & ren','Holes & threads','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',['spot','drill','tap','ream','bore','circ','thread']],
 ['s3','3D','3D','<path d="M3 19c3-9 6-12 9-12s6 3 9 12"/><path d="M3 19h18"/>',['surfRough','surfFinish','surfWater','surfSteep','surfSpiral','surfRadial','surfScallop','surfMorph','moulding'],3],
 ['a4','Trục 4','4th axis','<ellipse cx="12" cy="12" rx="9" ry="5"/><path d="M12 7v10"/><path d="M18 4l3 2-3 2"/>',['wrap','rotRough','rotFinish'],4],
 ['a5','5 trục','5-axis','<path d="M5 20L12 4l7 16"/><path d="M8.5 13h7"/><path d="M17 3l3 3"/>',['swarf','flow5','deburr5'],5],
 ['eng','Khắc','Engrave','<path d="M4 19l5-14 5 14M6 14h6"/><path d="M15 19l3-8 3 8"/>',['engrave','vcarve']]];
function camGroupsHTML(fsel){const vi=LANG==='vi',ax=axesAvail(),has3=!!(S.meshT||S.geom&&S.geom.levels&&S.geom.levels.length>1);const SV_=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const lab=k=>{const r=CAMOPS.find(x=>x[0]===k);return r?(vi?r[1]:r[2]):opLabel(k);};let fly='';
 const row=CAMG.map((g,gi)=>{const[id,v,e,ic,items,need]=g,dimG=need===4&&ax<4||need===5&&ax<5;if(CAMV.fly===gi)fly=`<div class="fly cfly">${items.map(it=>{if(Array.isArray(it)){const[k,iv,ie]=it;return`<button class="rb" data-camact="${k}" title="${vi?iv:ie}">${camIc(k.replace('@','set_'),30)}<small>${vi?iv:ie}</small></button>`;}const r=CAMOPS.find(x=>x[0]===it),fit=!r||!r[4]||!fsel||camFits(r[4],fsel);return`<button class="rb ${fit&&!dimG?'':'dim'}" data-camadd="${it}" title="${esc(lab(it))}">${camIc(it,30)}<small>${esc(lab(it))}</small></button>`;}).join('')}</div>`;
  return`<div class="cgrp"><button class="rb ${CAMV.fly===gi?'open on':''} ${dimG?'dim':''}" data-camfly="${gi}" aria-expanded="${CAMV.fly===gi}" title="${vi?v:e}">${SV_(ic)}<small>${vi?v:e}</small></button></div>`;}).join('');
 return`<div class="crail camrail" role="toolbar" aria-label="${vi?'Thêm nguyên công':'Add operation'}"><div class="crs">${row}</div>${fly}</div>`;}
function camAddX(type){const vi=LANG==='vi',ax=axesAvail();if(ROT.includes(type)&&ax<4){toast(vi?'Máy này chưa có bàn xoay trục 4 — chọn bàn xoay trong Cài đặt máy':'This machine has no 4th-axis rotary — pick one in the machine settings');return;}if(FIVE.includes(type)&&ax<5){toast(vi?'Cần máy 5 trục (vd. UMC-750) để chạy nguyên công này':'Needs a 5-axis machine (e.g. UMC-750)');return;}
 const ft=x=>findTool(x),th=thick();let tl=null,ex={};
 if(type==='probe'){tl=ft(x=>x.type==='probe');ex={};}
 else if(type.startsWith('surf')||type==='moulding'){tl=type==='surfRough'?(ft(x=>x.type==='bull')||ft(x=>x.type==='flat')):(ft(x=>x.type==='ball')||ft(x=>x.type==='bull')||ft(x=>x.type==='flat'));ex={zBot:-th,leave:type==='surfRough'?0.02:0};}
 else if(ROT.includes(type)){tl=ft(x=>x.type==='flat');}else if(type==='deburr5'){tl=ft(x=>x.type==='chamfer');}else if(FIVE.includes(type)){tl=ft(x=>x.type==='flat')||ft(x=>x.type==='ball');}
 else if(type==='flute'){tl=ft(x=>x.type==='ball')||ft(x=>x.type==='flat');}
 if(!tl){toast(vi?'Chưa có dao phù hợp trong tab Dao cụ':'No suitable tool in Tools yet');return;}
 const o=newOp(type,CAMV.feat||null,tl.id,ex);S.ops.push(o);CAMV.op=S.ops.length-1;CAMV.fly=null;buildProgram();persist();rCam();toast((vi?'Đã thêm ':'Added ')+opLabel(type));}
document.addEventListener('click',e=>{if(S.tab!=='cam')return;const f=e.target.closest('[data-camfly]');if(f){const gi=+f.dataset.camfly;CAMV.fly=CAMV.fly===gi?null:gi;rCam();return;}
 const a=e.target.closest('[data-camact]');if(a){const k=a.dataset.camact;CAMV.fly=null;if(k==='probe'){camAddX('probe');return;}if(k==='@stock'){CAMV.ptab='stock';rCam();return;}if(k==='@multi'){CAMV.ptab='code';rCam();setTimeout(()=>{const m=document.querySelector('[data-mp]');m&&m.scrollIntoView({block:'center'});},60);return;}if(k==='@order'){opOrderOpt();rCam();return;}if(k==='@fix'){S.tab='fixtures';render();return;}return;}
 if(e.target.closest('[data-camadd]')){CAMV.fly=null;return;}
 if(CAMV.fly!=null&&!e.target.closest('.camrail')){CAMV.fly=null;const fl=document.querySelector('.camrail .fly');if(fl)fl.remove();document.querySelectorAll('[data-camfly].open').forEach(b=>b.classList.remove('open','on'));}},true);
function cOffTap(p){const c=CD(),vi=LANG==='vi',ii=$('#cadInfo'),h=cHit(p);if(!h||h.t==='dim'||h.t==='pt'){if(ii)ii.textContent=vi?'Chạm hình cần vẽ song song — chạm phía muốn vẽ ra':'Tap the shape to offset — on the side you want';return;}
 const d=Math.abs(+cF('offset').d||0.1),ids=cComp(h).map(e=>e.id),keepSel=[CADV.sel,CADV.msel];cPush();CADV.sel=ids[0];CADV.msel=ids.slice();const near=out=>Math.min(...out.map(id=>{const e=c.ents.find(x=>x.id===id);return e?cDist(e,p):1e9;}));
 let best=null;for(const sg of[1,-1]){const out=cOffsetSel(sg*d);if(!out.length)continue;const dd=near(out);if(!best||dd<best.dd){if(best)c.ents=c.ents.filter(x=>!best.out.includes(x.id));best={out,dd};}else c.ents=c.ents.filter(x=>!out.includes(x.id));}
 CADV.sel=null;CADV.msel=[];if(!best){CADV.hist.pop();toast(vi?'Không vẽ song song được hình này':'Cannot offset this shape');return;}const lay=h.layer;c.ents.forEach(e=>{if(best.out.includes(e.id)&&lay)e.layer=lay;});persist();rCad();toast((vi?'Song song ':'Offset ')+cFmt(d)+(vi?' · gõ số để đổi khoảng':' · type a number to change it'));}
function cEd2(tool,p){const c=CD(),vi=LANG==='vi',ii=$('#cadInfo'),say=t_=>{if(ii)ii.textContent=t_;},q=CADV.exact?p:cSnap(p).p;CADV.exact=false;
 if(tool==='explode'){const h=cHit(p);if(!h){say(vi?'Chạm vào chữ nhật, đa giác hoặc rãnh':'Tap a rectangle, polygon or slot');return;}if(!['rect','poly','slot'].includes(h.t)){say(vi?'Hình này đã là nét rời':'Already single strokes');return;}cPush();cReplace(h,cExplode(h).map(x=>({...x,layer:h.layer})));persist();rCad();return;}
 if(tool==='extend'){const h=cHit(p);if(!h||h.t!=='line'){say(vi?'Chạm gần đầu đường thẳng cần kéo dài':'Tap near the end of the line to extend');return;}const ka=Math.hypot(p[0]-h.a[0],p[1]-h.a[1])<Math.hypot(p[0]-h.b[0],p[1]-h.b[1])?'a':'b',E=h[ka],O=h[ka==='a'?'b':'a'],dx=E[0]-O[0],dy=E[1]-O[1],l=Math.hypot(dx,dy)||1,u=[dx/l,dy/l];let best=null;
  for(const[s0,s1]of cSegs(h)){const ex=s1[0]-s0[0],ey=s1[1]-s0[1],den=u[0]*ey-u[1]*ex;if(Math.abs(den)<1e-12)continue;const t=((s0[0]-E[0])*ey-(s0[1]-E[1])*ex)/den,w=((s0[0]-E[0])*u[1]-(s0[1]-E[1])*u[0])/den;if(t>1e-6&&w>=-1e-9&&w<=1+1e-9&&(best==null||t<best))best=t;}
  if(best==null){say(vi?'Không có hình nào phía trước để chạm tới':'Nothing ahead to extend to');return;}cPush();h[ka]=[r4(E[0]+u[0]*best),r4(E[1]+u[1]*best)];persist();rCad();toast(vi?'Đã kéo dài '+cFmt(best):'Extended '+cFmt(best));return;}
 const T=CADV.tx=CADV.tx&&CADV.tx.tool===tool?CADV.tx:{tool,ids:null,pts:[]};
 if(!T.ids){const pre=CADV.msel&&CADV.msel.length?CADV.msel.slice():CADV.sel?[CADV.sel]:null;if(pre){T.ids=pre;}else{const h=cHit(p);if(!h){say(vi?'Chạm hình cần '+({tmove:'dời',tcopy:'chép',trot:'xoay',tmir:'đối xứng'})[tool]:'Tap the shape to '+({tmove:'move',tcopy:'copy',trot:'rotate',tmir:'mirror'})[tool]);return;}T.ids=[h.id];CADV.sel=h.id;cDraw();say(vi?(tool==='trot'?'Chạm tâm xoay':tool==='tmir'?'Chạm điểm thứ nhất của đường đối xứng':'Chạm điểm gốc'):(tool==='trot'?'Tap the rotation centre':tool==='tmir'?'Tap the first point of the mirror line':'Tap the base point'));return;}}
 T.pts.push(q);if(T.pts.length<2){say(vi?(tool==='trot'?'Chạm hướng góc xoay (hoặc gõ góc ở thanh lệnh)':tool==='tmir'?'Chạm điểm thứ hai của đường đối xứng':'Chạm điểm đích (hoặc gõ @dx,dy)'):(tool==='trot'?'Tap the angle direction (or type the angle)':tool==='tmir'?'Tap the second point of the mirror line':'Tap the target (or type @dx,dy)'));return;}
 const[A,B]=T.pts,tg=c.ents.filter(e=>T.ids.includes(e.id));cPush();
 if(tool==='tmove'||tool==='tcopy'){const dx=B[0]-A[0],dy=B[1]-A[1];if(tool==='tcopy'){const cp=tg.map(e=>({...JSON.parse(JSON.stringify(e)),id:cid()}));cp.forEach(e=>cMove(e,dx,dy));c.ents.push(...cp);CADV.sel=cp[0]&&cp[0].id;}else tg.forEach(e=>cMove(e,dx,dy));}
 else{let F,det;if(tool==='trot'){const t=T.ang!=null?T.ang*Math.PI/180:Math.atan2(B[1]-A[1],B[0]-A[0]),cs=Math.cos(t),sn=Math.sin(t);F=v=>[A[0]+(v[0]-A[0])*cs-(v[1]-A[1])*sn,A[1]+(v[0]-A[0])*sn+(v[1]-A[1])*cs];det=1;}else{const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;F=v=>{const wx=v[0]-A[0],wy=v[1]-A[1],d=wx*ux+wy*uy;return[A[0]+2*d*ux-wx,A[1]+2*d*uy-wy];};det=-1;}
  const list=tool==='tmir'?tg.map(e=>({...JSON.parse(JSON.stringify(e)),id:cid()})):tg;const out=[];for(const e of list){const r=cAffF(e,F,det);if(tool==='tmir')out.push(...r);else if(r.length!==1||r[0]!==e)cReplace(e,r);}if(out.length)c.ents.push(...out);}
 CADV.tx=null;persist();rCad();toast(vi?'Xong':'Done');}
function cAffF(e,F,det){const sc=Math.sqrt(Math.abs(det)),ang=(c_,p)=>r4(Math.atan2(p[1]-c_[1],p[0]-c_[0])*180/Math.PI),m=p=>F(p).map(r4);
 if(e.t==='pt'){e.p=m(e.p);return[e];}
 if(e.t==='rect'){const P=cEnt2P({...e,r:0}).P.map(F);const ok=P.every((p,i)=>{const q=P[(i+1)%4];return Math.abs(p[0]-q[0])<1e-7||Math.abs(p[1]-q[1])<1e-7;});if(ok){const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);Object.assign(e,{x:r4(Math.min(...xs)),y:r4(Math.min(...ys)),w:r4(Math.max(...xs)-Math.min(...xs)),h:r4(Math.max(...ys)-Math.min(...ys))});return[e];}return cExplode(e).map(x=>({...x,layer:e.layer})).flatMap(x=>cAffF(x,F,det));}
 if(e.t==='line'){e.a=m(e.a);e.b=m(e.b);return[e];}if(e.t==='circle'){e.c=m(e.c);e.r=r4(e.r*sc);return[e];}
 if(e.t==='arc'){const P=cEnt2P(e).P,s0=F(P[0]),s1=F(P[P.length-1]);e.c=m(e.c);let a0=ang(e.c,s0),a1=ang(e.c,s1);if(det<0){const t_=a0;a0=a1;a1=t_;}e.a0=a0;e.a1=a1;return[e];}
 if(e.t==='poly'){const v0=F(cEnt2P(e).P[0]);e.c=m(e.c);e.rot=ang(e.c,v0);return[e];}if(e.t==='slot'){e.a=m(e.a);e.b=m(e.b);return[e];}
 if(e.t==='dim'){if(e.a){e.a=m(e.a);e.b=m(e.b);e.o=m(e.o);if(e.ax&&det!==1)delete e.ax;}if(e.c){const q=F([e.c[0]+Math.cos(e.ang*Math.PI/180),e.c[1]+Math.sin(e.ang*Math.PI/180)]);e.c=m(e.c);e.ang=ang(e.c,q);}return[e];}return[e];}
/* ---- command line: 25,40 · @30,0 · @50<30 · 12 (length / radius / angle) ---- */
function cCmd(txt){const c=CD(),vi=LANG==='vi',t=String(txt||'').trim().replace(/\s+/g,'');if(!t)return;if(/^(c|close|đóng|dong)$/i.test(t)){if(c.tool==='line'&&CADV.chain0&&CADV.pts&&CADV.pts.length){cFeed({p:CADV.chain0.slice(),k:'cmd'});}else toast(vi?'Chưa có đường nối liên tục để đóng':'No open chain to close');return;}const num=v=>+v.replace(',','.');
 const last=(CADV.tx&&CADV.tx.pts&&CADV.tx.pts.length?CADV.tx.pts[CADV.tx.pts.length-1]:null)||(CADV.pts&&CADV.pts.length?CADV.pts[CADV.pts.length-1]:null);let p=null,m;
 if((m=t.match(/^@?(-?[\d.]+)<(-?[\d.]+)$/))){const b=last||[0,0],L=+m[1],a=+m[2]*Math.PI/180;p=[b[0]+L*Math.cos(a),b[1]+L*Math.sin(a)];}
 else if((m=t.match(/^@(-?[\d.]+)[,;](-?[\d.]+)$/))){const b=last||[0,0];p=[b[0]+(+m[1]),b[1]+(+m[2])];}
 else if((m=t.match(/^(-?[\d.]+)[,;](-?[\d.]+)$/)))p=[+m[1],+m[2]];
 else if((m=t.match(/^-?[\d.]+$/))){const v=+t;if(c.tool==='trot'&&CADV.tx&&CADV.tx.pts&&CADV.tx.pts.length===1){CADV.tx.ang=v;p=CADV.tx.pts[0].map((q,i)=>q+(i?0:1));}
  else if(last){const cur=CADV.cur||[last[0]+1,last[1]],dx=cur[0]-last[0],dy=cur[1]-last[1],l=Math.hypot(dx,dy)||1;p=c.tool==='circle'||c.tool==='poly'?[last[0]+v,last[1]]:[last[0]+dx/l*v,last[1]+dy/l*v];}
  else if(['fillet','chamfer','offset'].includes(c.tool)){const f=cF(c.tool);f[c.tool==='fillet'?'r':c.tool==='chamfer'?'c':'d']=v;persist();rCad();toast((c.tool==='fillet'?'R ':c.tool==='chamfer'?'C ':(LANG==='vi'?'Khoảng song song ':'Offset '))+v);return;}
  else{toast(vi?'Chạm điểm đầu trước':'Tap a first point');return;}}
 if(!p){toast(vi?'Lệnh chưa hiểu: '+t:'Unknown command: '+t);return;}p=[r4(p[0]),r4(p[1])];
 if(['tmove','tcopy','trot','tmir'].includes(c.tool)){CADV.exact=true;cEd2(c.tool,p);return;}
 if(CNEED[c.tool]){cFeed({p,k:'cmd'});return;}toast(vi?'Chọn công cụ vẽ trước':'Pick a drawing tool first');}
document.addEventListener('submit',e=>{if(e.target.id!=='ccmdF')return;e.preventDefault();const i=$('#ccmd');cCmd(i.value);const keep=$('#ccmd');if(keep){keep.value='';keep.focus();}});
function CMDWIDE(){return matchMedia('(min-width:900px) and (pointer:fine)').matches;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cz]');if(!isCadT()){return;}
 if(!b){if(CADV.more){CADV.more=false;if(!e.target.closest('.cmore'))rCad();}return;}const k=b.dataset.cz;
 if(k==='more'){CADV.more=!CADV.more;rCad();e.stopImmediatePropagation();return;}
 if(k==='cmd'){CADV.cmdOpen=!CADV.cmdOpen;rCad();if(CADV.cmdOpen)setTimeout(()=>{const i=$('#ccmd');i&&i.focus();},50);return;}
 if(k==='keys'){CADV.more=false;keysDlg();return;}
 if(k==='close'){cCmd('c');return;}
 if(k==='frame'){const st=SETS(),i=FRAMES.findIndex(f=>f.id===(st.frame||''));st.frame=FRAMES[(i+1)%FRAMES.length].id;persist();applySettings();rCad();e.stopImmediatePropagation();return;}
 if(['adim','img'].includes(k))CADV.more=false;},true);
function keysDlg(){const vi=LANG==='vi',K=(a,b)=>`<div class="row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start;padding:4px 0"><span style="flex:0 0 132px;display:flex;gap:4px;flex-wrap:wrap">${a.map(x=>`<kbd>${x}</kbd>`).join('')}</span><span>${b}</span></div>`;
 const d=document.createElement('div');d.className='kdlg';d.innerHTML=`<div class="kbox" role="dialog"><h2 style="margin:0 0 8px">${vi?'Phím tắt & nhập lệnh':'Shortcuts & commands'}</h2>
 ${K(['Ctrl Z','Ctrl Y'],vi?'Hoàn tác / làm lại':'Undo / redo')}${K(['Esc'],vi?'Hủy lệnh, bỏ chọn':'Cancel, deselect')}${K(['Del'],vi?'Xóa hình đang chọn':'Delete the selection')}${K(['Ctrl A'],vi?'Chọn hết':'Select all')}
 ${K(['S','L','.','R','C','A','3','G','N','K'],vi?'Chọn, đoạn thẳng (nối liên tục = đa tuyến), điểm, chữ nhật, tròn, cung, cung 3 điểm, đa giác, rãnh, kích thước':'Select, line (chained = polyline), point, rectangle, circle, arc, 3-point arc, polygon, slot, dimension')}
 ${K(['M','Y','Q','I','T','E','F','H','X','O'],vi?'Di chuyển, sao chép, xoay, đối xứng, cắt tỉa, kéo dài, bo góc, vát, phá khối, song song':'Move, copy, rotate, mirror, trim, extend, fillet, chamfer, explode, offset')}
 ${K(['F8'],vi?'Bật / tắt ortho (vuông góc)':'Ortho on / off')}${K(['F3'],vi?'Bật / tắt bắt điểm':'Object snap on / off')}${K(['F9'],vi?'Bắt lưới':'Grid snap')}${K(['Z','Home'],vi?'Vừa màn hình':'Zoom to fit')}${K(['Enter'],vi?'Xong nét (khi đang vẽ)':'End the chain while drawing')}
 ${K(['0-9','@'],vi?'Gõ số hoặc @ là vào thanh lệnh ngay':'Typing a digit or @ jumps into the command line')}
 <h3 style="margin:12px 0 4px">${vi?'Thanh lệnh':'Command line'}</h3><p class="sub" style="margin:0">${vi?'<b>25,40</b> tọa độ tuyệt đối · <b>@30,0</b> tương đối · <b>@50&lt;30</b> dài 50 góc 30° · <b>12</b> chiều dài / bán kính / góc xoay / R bo góc / khoảng song song · <b>C</b> đóng kín đường nối':'<b>25,40</b> absolute · <b>@30,0</b> relative · <b>@50&lt;30</b> length 50 at 30° · <b>12</b> length / radius / rotate angle / fillet R / offset distance · <b>C</b> closes the chain'}</p>
 <h3 style="margin:12px 0 4px">${vi?'Chuột & cảm ứng':'Mouse & touch'}</h3><p class="sub" style="margin:0">${vi?'Lăn chuột phóng to tại con trỏ · kéo chuột giữa để kéo hình · 2 ngón để kéo và thu phóng.':'Wheel zooms at the cursor · middle-drag pans · two fingers pan and zoom.'}</p>
 <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" data-kclose="1">${vi?'Đóng':'Close'}</button></div></div>`;
 document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-kclose]'))d.remove();});}
const CKEY={o:'offset',s:'select',l:'line',p:'line','.':'pt',r:'rect',c:'circle',a:'arc','3':'arc3',g:'poly',n:'slot',k:'dim',m:'tmove',y:'tcopy',q:'trot',i:'tmir',t:'trim',e:'extend',f:'fillet',h:'chamfer',x:'explode'};
document.addEventListener('keydown',e=>{if(!isCadT())return;const tg=(e.target.tagName||'').toLowerCase(),inField=tg==='input'||tg==='textarea'||tg==='select';const c=CD(),ctl=e.ctrlKey||e.metaKey,k=e.key;
 if(inField){if(k==='Escape'&&e.target.id==='ccmd'){e.target.blur();CADV.pts=[];CADV.tx=null;CADV.chain0=null;rCad();}return;}
 const tool=n=>{c.tool=n;CADV.pts=[];CADV.tx=null;CADV.chain0=null;persist();rCad();};
 if(ctl&&!e.shiftKey&&k.toLowerCase()==='z'){e.preventDefault();e.stopImmediatePropagation();$('[data-cad=undo]')?.click();return;}
 if(ctl&&(k.toLowerCase()==='y'||(e.shiftKey&&k.toLowerCase()==='z'))){e.preventDefault();e.stopImmediatePropagation();$('[data-cad=redo]')?.click();return;}
 if(ctl&&k.toLowerCase()==='a'){e.preventDefault();CADV.multi=true;CADV.msel=c.ents.map(x=>x.id);CADV.sel=CADV.msel[0]||null;rCad();return;}
 if(ctl||e.altKey)return;
 if(k==='Escape'){CADV.pts=[];CADV.tx=null;CADV.chain0=null;CADV.fp=null;CADV.ptPick=null;CADV.sel=null;CADV.msel=[];CADV.more=false;rCad();return;}
 if(k==='Delete'||k==='Backspace'){const ids=CADV.msel&&CADV.msel.length?CADV.msel:CADV.sel?[CADV.sel]:[];if(!ids.length)return;e.preventDefault();cPush();c.ents=c.ents.filter(x=>!ids.includes(x.id));CADV.sel=null;CADV.msel=[];persist();rCad();return;}
 if(k==='Enter'){$('[data-cad=done]')?.click();return;}
 if(k==='F8'){e.preventDefault();OSN();c.osn.ortho=c.osn.ortho?0:1;persist();rCad();toast('Ortho '+(c.osn.ortho?'ON':'OFF'));return;}
 if(k==='F3'){e.preventDefault();OSN();const on=Object.keys(OSN0).filter(x=>x!=='ortho').some(x=>c.osn[x]);Object.keys(OSN0).filter(x=>x!=='ortho').forEach(x=>c.osn[x]=on?0:1);persist();rCad();toast((LANG==='vi'?'Bắt điểm ':'Object snap ')+(on?'OFF':'ON'));return;}
 if(k==='F9'){e.preventDefault();$('[data-cad=snap]')?.click();return;}
 if(k==='z'||k==='Z'||k==='Home'){$('[data-cad=fit]')?.click();return;}
 if(/^[0-9@\-]$/.test(k)&&k!=='3'||(k==='3'&&CADV.pts&&CADV.pts.length)){CADV.cmdOpen=true;if(!$('#ccmd'))rCad();const i=$('#ccmd');if(i){i.focus();i.value='';}return;}
 const t_=CKEY[k.toLowerCase()];if(t_){e.preventDefault();tool(t_);}},true);
function cDimSVG(e,X,Y,sel){const G=cDimG(e),col=sel?'#ff6a13':'#c2410c',ah=(p,dir)=>{const x=X(p[0]),y=Y(p[1]),a=Math.atan2(-dir[1],dir[0]);return`<path d="M${x} ${y} L${x-9*Math.cos(a-0.35)} ${y-9*Math.sin(a-0.35)} L${x-9*Math.cos(a+0.35)} ${y-9*Math.sin(a+0.35)}Z" fill="${col}"/>`;};let o='';
 const txt=(p,ang,t_)=>{let a=-ang*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;return`<text x="${X(p[0])}" y="${Y(p[1])}" transform="rotate(${a.toFixed(1)} ${X(p[0])} ${Y(p[1])})" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="700" fill="${col}" stroke="${TH().halo}" stroke-width="3" paint-order="stroke">${t_}</text>`;};
 if(G.k==='lin'){const sg=Math.sign(G.d)||1;o+=`<line x1="${X(e.a[0])}" y1="${Y(e.a[1])}" x2="${X(G.A[0]+G.n[0]*sg*0.0)}" y2="${Y(G.A[1])}" stroke="${col}" stroke-width="0.8"/><line x1="${X(e.b[0])}" y1="${Y(e.b[1])}" x2="${X(G.B[0])}" y2="${Y(G.B[1])}" stroke="${col}" stroke-width="0.8"/><line x1="${X(G.A[0])}" y1="${Y(G.A[1])}" x2="${X(G.B[0])}" y2="${Y(G.B[1])}" stroke="${col}" stroke-width="1.2"/>`+ah(G.A,[-G.u[0],-G.u[1]])+ah(G.B,G.u);
  const m=[(G.A[0]+G.B[0])/2,(G.A[1]+G.B[1])/2],s_=CADV.view.s,off=10*s_*sg;o+=txt([m[0]+G.n[0]*off,m[1]+G.n[1]*off],Math.atan2(G.u[1],G.u[0]),cFmt(G.val)+cTolT(e));return o;}
 const s_=CADV.view.s,ext=[G.P1[0]+G.u[0]*28*s_,G.P1[1]+G.u[1]*28*s_];o+=`<line x1="${X(G.P0[0])}" y1="${Y(G.P0[1])}" x2="${X(ext[0])}" y2="${Y(ext[1])}" stroke="${col}" stroke-width="1.2"/>`+ah(G.P1,G.u)+(G.k==='dia'?ah(G.P0,[-G.u[0],-G.u[1]]):'');
 o+=txt([ext[0]+G.u[0]*14*s_,ext[1]+G.u[1]*14*s_],Math.atan2(G.u[1],G.u[0]),(e.pre||'')+(G.k==='dia'?'Ø':'R')+cFmt(G.val)+cTolT(e));return o;}
function cDimPick(p){const c=CD(),vi=LANG==='vi',ii=$('#cadInfo'),say=t_=>{if(ii)ii.textContent=t_;},sn=cSnap(p);CADV.dimPts=CADV.dimPts||[];
 if(!CADV.dimPts.length){const h=cHit(p);if(h&&(h.t==='circle'||h.t==='arc')&&Math.hypot(sn.p[0]-h.c[0],sn.p[1]-h.c[1])>1e-6){cPush();c.ents.push({id:cid(),t:'dim',k:h.t==='circle'?'dia':'rad',c:h.c.slice(),r:h.r,ang:r4(Math.atan2(p[1]-h.c[1],p[0]-h.c[0])*180/Math.PI)});persist();rCad();return;}
  if(h&&h.t==='line'&&sn.k!=='pt'){CADV.dimPts=[h.a.slice(),h.b.slice()];cDraw();say(vi?'Chạm chỗ đặt đường kích thước':'Tap where the dimension line goes');return;}}
 CADV.dimPts.push(CADV.dimPts.length<2?sn.p:p);
 if(CADV.dimPts.length===1){say(vi?'Chạm điểm thứ hai':'Tap the second point');return;}
 if(CADV.dimPts.length===2){if(Math.hypot(CADV.dimPts[1][0]-CADV.dimPts[0][0],CADV.dimPts[1][1]-CADV.dimPts[0][1])<1e-6){CADV.dimPts=[CADV.dimPts[0]];return;}say(vi?'Chạm chỗ đặt đường kích thước':'Tap where the dimension line goes');return;}
 const[a,b,o]=CADV.dimPts;CADV.dimPts=[];cPush();c.ents.push({id:cid(),t:'dim',k:'lin',a,b,o:[r4(o[0]),r4(o[1])]});persist();rCad();}
function cadPick(tool,p){if(tool==='dimr'||tool==='dimd'){cDimRD(tool,p);return;}if(tool==='offset'){cOffTap(p);return;}if(['tmove','tcopy','trot','tmir','extend','explode'].includes(tool)){cEd2(tool,p);return;}const c=CD(),vi=LANG==='vi',h=cHit(p);const ii=$('#cadInfo');const say=t_=>{if(ii)ii.textContent=t_;};
 if(tool==='dim'){cDimPick(p);return;}
 if(!h){say(vi?'Chưa chạm trúng hình nào':'Missed — tap on a shape');return;}
 if(tool==='erase'){cPush();c.ents=c.ents.filter(x=>x!==h);persist();rCad();return;}
 if(tool==='trim'){cPush();if(cTrim(h,p)){persist();rCad();}else CADV.hist.pop();return;}
 const f=cF(tool),sz=tool==='fillet'?+f.r||0.125:+f.c||0.06;
 if(['rect','poly','slot'].includes(h.t)&&!CADV.pick1){if(h.t==='slot'){say(vi?'Rãnh dài đã tròn sẵn':'A slot is already round');return;}cPush();if(cCornersAll(h,tool,sz)){persist();rCad();toast(vi?'Đã làm tất cả các góc':'All corners done');}else{CADV.hist.pop();toast(vi?'Cỡ quá lớn cho cạnh này':'Too big for these edges');}return;}
 if(h.t!=='line'){say(vi?'Chọn đường thẳng (hoặc chữ nhật / đa giác)':'Pick a line (or a rectangle / polygon)');return;}
 if(!CADV.pick1||CADV.pick1===h.id){CADV.pick1=h.id;CADV.pickP=p;cDraw();say(vi?'Giờ chạm cạnh thứ hai':'Now tap the second edge');return;}
 const L1=c.ents.find(x=>x.id===CADV.pick1);CADV.pick1=null;if(!L1){cDraw();return;}const r=cCorner(L1,CADV.pickP,h,p,tool,sz);
 if(!r){toast(vi?'Hai cạnh song song':'The edges are parallel');cDraw();return;}if(r==='big'){toast(vi?'Cỡ quá lớn cho cạnh này':'Too big for these edges');cDraw();return;}
 cPush();Object.assign(L1,r.n1);Object.assign(h,r.n2);c.ents.push(r.mid);persist();rCad();}
function cadSend(kind){const c=CD(),vi=LANG==='vi';if(!c.ents.length){toast(vi?'Chưa vẽ gì':'Nothing drawn yet');return;}const dxf=cadDXF(),name=(S.hdr.name||'CAD-PART').replace(/[^A-Za-z0-9_-]/g,'')+'.dxf';
 const pick=t_=>{const cur=mach();if(mtypeOf(cur)===t_||(t_==='mill'&&['mill','m3d','m4','m5'].includes(mtypeOf(cur))))return;const id=(C.MACHINES.find(m=>m.id===(t_==='mill'?'vf3ss':t_==='lathe'?'st10':''))||C.MACHINES.find(m=>mtypeOf(m)===t_)).id;const el=$('#selMachine');el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));};
 undoNow();WARN=[];S.meshT=null;S.ref=null;S.pdfInfo=null;PDFDOC=null;DWG_CARRY=c.dwg?JSON.parse(JSON.stringify(c.dwg)):null;importDXF(dxf,name,c.units==='mm'?'mm':'in');S.src='dxf';S.excl=[];S.stock.part=+(c.units==='mm'?c.T/25.4:c.T).toFixed(4);
 if(kind==='lathe'){L0();S.lathe.src='dxf';pick('lathe');}else if(kind==='wire')pick('wire');else{pick('mill');S.millK='mill';}
 if(kind==='cam'){S.ops=[];OPEN.clear();CAMV.feat=null;CAMV.op=null;}
 buildProgram();VIEW.fitted=false;S.tab=kind==='cam'?'cam':'program';persist();render();toast(kind==='cam'?(vi?'Đã lấy bản vẽ từ Cad — chọn hình rồi chạm biểu tượng nguyên công':'Cad drawing loaded — pick a shape, then tap an operation icon'):(vi?'Đã gửi bản vẽ Cad sang chương trình':'Cad drawing sent to the program'));}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ctool],[data-cad],[data-ctpl]');if(!b||!isCadT())return;const c=CD(),d=b.dataset,vi=LANG==='vi';
 if(d.ctool){c.tool=d.ctool;CADV.fly=null;CADV.ptab=CONK[d.ctool]?'cons':(CADV.ptab==='cons'?'shape':(CADV.ptab||'shape'));CADV.pick1=null;CADV.dimPts=[];CADV.cpick=null;CADV.ptPick=null;CADV.fp=null;CADV.sel=null;CADV.msel=[];CADV.pts=[];CADV.chain0=null;persist();rCad();return;}
 if(d.ctpl){cPush();const T_=cadTemplates(d.ctpl);if(T_){c.ents=T_.ents;c.T=T_.T;c.feats=[];c.cons=[];c.base=true;CADV.fedit=null;CADV.fp=null;c.units='in';c.grid=0.125;CADV.sel=null;CADV.view=null;persist();rCad();}return;}
 const a=d.cad,sel=c.ents.find(x=>x.id===CADV.sel),V=CADV.view;if(a==='fromJob'){if((c.ents.length||(c.feats||[]).length)&&!confirm(vi?'Thay bản vẽ hiện tại bằng chi tiết đang mở ở Auto / Cam?':'Replace the current drawing with the part open in Auto / Cam?'))return;jobToCad(false);return;}
 if(CADV.v3&&(a==='zin'||a==='zout'||a==='fit')){CADV.zoom=a==='fit'?1:Math.max(0.2,Math.min(20,(CADV.zoom||1)*(a==='zin'?1.3:1/1.3)));if(a==='fit')CADV.pan3=null;cad3D();return;}
 if(a==='zin'||a==='zout'){V.s*=a==='zin'?1/1.3:1.3;cDraw();return;}if(a==='fit'){cFit();cDraw();return;}
 if(a==='undo'){if(CADV.hist.length){CADV.fut.push(cSnapS());cRestore(CADV.hist.pop());CADV.sel=null;CADV.msel=[];persist();rCad();}return;}
 if(a==='redo'){if(CADV.fut.length){CADV.hist.push(cSnapS());cRestore(CADV.fut.pop());CADV.sel=null;CADV.msel=[];persist();rCad();}return;}
 if(a==='done'){CADV.pts=[];CADV.chain0=null;cPrev(null);const ii=$('#cadInfo');if(ii)ii.textContent=vi?'Đã kết thúc nét':'Chain ended';return;}
 if(a==='snap'){c.snap=!c.snap;persist();rCad();return;}
 if(a==='clear'){if(!c.ents.length&&!(c.feats||[]).length)return;cPush();c.ents=[];c.feats=[];c.cons=[];c.dwg=null;CADV.fp=null;CADV.fedit=null;CADV.sel=null;CADV.pts=[];persist();rCad();toast(vi?'Đã xóa — bấm Hoàn tác nếu cần':'Cleared — Undo brings it back');return;}
 if(a==='addNum'){const en=cEntFromF(c.tool,cF(c.tool));if(en&&cEntOk(en)){cPush();c.ents.push({id:cid(),depth:'',...en});persist();rCad();toast('✓ '+cDimTxt(en));}else toast(vi?'Số chưa hợp lệ':'Check the numbers');return;}
 if(a==='send3'){cadSend3D();return;}if(a==='stl'){cadSTL();return;}if(a==='step3'){cadSTEP3();return;}if(a==='obj3'){cadOBJ();return;}if(a==='fus'){cadFusion();return;}if(a==='imp3'){cadImp3Pick();return;}if(a==='send'){cadSend('mill');return;}if(a==='sendL'){cadSend('lathe');return;}if(a==='sendW'){cadSend('wire');return;}
 if(a==='pdf'){cadSheetPDF();return;}if(a==='draw3'){cad3DSheet();return;}if(a==='dxf'){const name=(S.hdr.name||'CAD-PART').replace(/[^A-Za-z0-9_-]/g,'')+'.dxf';saveFile(name,new TextEncoder().encode(cadDXF()));return;}
 if(!sel)return;
 if(a==='unsel'){CADV.sel=null;CADV.msel=[];rCad();return;}
 if(a==='del'){cPush();const ds=new Set(selIds());c.ents=c.ents.filter(x=>x!==sel&&!ds.has(x.id));CADV.sel=null;CADV.msel=[];persist();rCad();return;}
 if(a==='dup'){cPush();const n=JSON.parse(JSON.stringify(sel));n.id=cid();const off=(+c.grid||0.125)*2;cMove(n,off,-off);c.ents.push(n);CADV.sel=n.id;persist();rCad();return;}
 const P=cEnt2P(sel).P,cx=(Math.min(...P.map(p=>p[0]))+Math.max(...P.map(p=>p[0])))/2,cy=(Math.min(...P.map(p=>p[1]))+Math.max(...P.map(p=>p[1])))/2;cPush();
 if(a==='mx')cXform(sel,p=>[2*cx-p[0],p[1]],'mx');else if(a==='my')cXform(sel,p=>[p[0],2*cy-p[1]],'my');else if(a==='rot')cXform(sel,p=>[cx-(p[1]-cy),cy+(p[0]-cx)],'rot');persist();rCad();});
document.addEventListener('change',e=>{const el=e.target;if(!isCadT())return;const c=CD();
 if(el.dataset.cf){const f=cF(c.tool);f[el.dataset.cf]=+el.value||0;persist();return;}
 if(el.dataset.ce){const sel=c.ents.find(x=>x.id===CADV.sel);if(!sel)return;cPush();const k=el.dataset.ce;
  if(sel.t==='dim'&&(k==='tp'||k==='tm')){sel[k]=Math.abs(+el.value||0);if(k==='tp'&&sel.tm==null)sel.tm=sel.tp;}else if(sel.t==='pt'&&(k==='x'||k==='y')){sel.p[k==='x'?0:1]=+el.value||0;}else if(k==='layer'){sel.layer=el.value;}else if(k==='depth'){sel.depth=el.value==='thru'||el.value===''?el.value:+el.value;}else if(k==='depthN'){const v=el.value.trim();sel.depth=v===''?'':(+v>=+c.T?'thru':+v);}
  else{const f=cF4E(sel);f[k]=+el.value||0;const n=cEntFromF(sel.t,f);if(n&&cEntOk(n)){if(sel.t==='poly')n.rot=sel.rot||0;Object.keys(sel).forEach(x=>{if(!['id','depth'].includes(x))delete sel[x];});Object.assign(sel,n);cSolve([sel.id]);}}persist();rCad();return;}
 if(el.id==='cadT'){c.T=Math.max(0.001,+el.value||c.T);persist();cad3D();return;}
 if(el.id==='cadGrid'){c.grid=+el.value;persist();cDraw();return;}
 if(el.id==='cadUnits'){c.units=el.value;c.grid=c.units==='mm'?1:0.125;persist();rCad();return;}});
/* ================= CAD+: transforms & patterns · constraints · 3D solid features (extrude / revolve / sweep / loft, draft, shell, edge fillet / chamfer, booleans) ================= */
const SO=window.SOLID;
const rr=v=>Math.round(v*1e6)/1e6;
function selIds(){const c=CD(),ids=(CADV.msel||[]).filter(id=>c.ents.some(e=>e.id===id));if(ids.length)return ids;return CADV.sel&&c.ents.some(e=>e.id===CADV.sel)?[CADV.sel]:[];}
function cSnapS(){const c=CD();return JSON.stringify({e:c.ents,f:c.feats||[],k:c.cons||[],b:c.base!==false});}
function cRestore(j){const c=CD(),o=JSON.parse(j);if(Array.isArray(o))c.ents=o;else{c.ents=o.e||[];c.feats=o.f||[];c.cons=o.k||[];c.base=o.b!==false;}}
/* ---------- entity end points / chains ---------- */
function cEnds(e){if(e.t==='line')return[e.a,e.b];if(e.t==='arc'){const P=cEnt2P(e).P;return[P[0],P[P.length-1]];}return null;}
const near=(p,q,t)=>Math.hypot(p[0]-q[0],p[1]-q[1])<(t||1e-4);
/* the connected chain an entity belongs to (closed shapes stand alone) */
function cComp(e){const c=CD();if(!cEnds(e))return[e];const out=[e],seen=new Set([e.id]);let grow=true;while(grow){grow=false;for(const f of c.ents){if(seen.has(f.id)||!cEnds(f))continue;const F=cEnds(f);if(out.some(g=>{const G=cEnds(g);return G.some(p=>F.some(q=>near(p,q)));})){out.push(f);seen.add(f.id);grow=true;}}}return out;}
/* ordered chains with direction: [{items:[{e,rev}],closed}] */
function cChains(ents){const open=ents.filter(e=>cEnds(e)),used=new Set(),out=[];for(const e0 of open){if(used.has(e0.id))continue;used.add(e0.id);const items=[{e:e0,rev:false}];
  const head=()=>{const it=items[0],E=cEnds(it.e);return it.rev?E[1]:E[0];},tail=()=>{const it=items[items.length-1],E=cEnds(it.e);return it.rev?E[0]:E[1];};let grow=true;
  while(grow){grow=false;for(const f of open){if(used.has(f.id))continue;const F=cEnds(f);if(near(tail(),F[0])){items.push({e:f,rev:false});}else if(near(tail(),F[1])){items.push({e:f,rev:true});}else if(near(head(),F[1])){items.unshift({e:f,rev:false});}else if(near(head(),F[0])){items.unshift({e:f,rev:true});}else continue;used.add(f.id);grow=true;}}
  out.push({items,closed:items.length>1&&near(head(),tail())});}return out;}
/* closed loops from a list of entities, CCW, with nesting depth (even = solid, odd = hole) */
function cLoopsE(ents){const loops=[];for(const e of ents){if(e.t==='dim')continue;const q=cEnt2P(e);if(q.closed&&q.P.length>2)loops.push({P:q.P.map(p=>p.slice()),ids:[e.id]});}
 for(const ch of cChains(ents)){if(!ch.closed)continue;let P=[];for(const it of ch.items){let Q=cEnt2P(it.e).P;if(it.rev)Q=Q.slice().reverse();P=P.concat(P.length?Q.slice(1):Q);}P.pop();if(P.length>2)loops.push({P,ids:ch.items.map(i=>i.e.id)});}
 const ar=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;};const pip=(p,P)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;};
 loops.forEach(l=>{if(ar(l.P)<0)l.P.reverse();l.A=ar(l.P);});loops.sort((a,b)=>b.A-a.A);
 loops.forEach((l,i)=>{l.par=null;l.depth=0;for(let j=i-1;j>=0;j--){if(pip(l.P[0],loops[j].P)){l.par=loops[j];break;}}let d=0,p=l.par;while(p){d++;p=p.par;}l.depth=d;});
 return loops.filter(l=>l.depth%2===0).map(o=>({outer:o.P,holes:loops.filter(h=>h.par===o).map(h=>h.P),A:o.A,ids:o.ids}));}
function cPathE(ents){const cl=ents.filter(e=>!cEnds(e)&&e.t!=='dim');if(cl.length)return{P:cEnt2P(cl[0]).P,closed:true};const ch=cChains(ents).sort((a,b)=>b.items.length-a.items.length)[0];if(!ch)return null;let P=[];for(const it of ch.items){let Q=cEnt2P(it.e).P;if(it.rev)Q=Q.slice().reverse();P=P.concat(P.length?Q.slice(1):Q);}if(ch.closed)P.pop();return{P,closed:ch.closed};}
/* entities a 3D feature uses are not part of the 2D base part */
function fUsed(){const c=CD(),s=new Set();for(const f of c.feats||[]){if(!f.on)continue;[...(f.prof||[]),...(f.prof2||[]),...(f.path||[])].forEach(id=>s.add(id));if(f.axis&&f.axis!=='x'&&f.axis!=='y')s.add(f.axis);}return s;}

/* ---------- 2D transforms ---------- */
/* apply p → A·p + t (2×2 matrix m=[a,b,c,d]) to one entity; returns the entity list that replaces it */
function cAff(e,m,t){const[a,b,c_,d]=m,det=a*d-b*c_,s=Math.sqrt(Math.abs(det)),mir=det<0,th=Math.atan2(c_,a)*180/Math.PI;const F=p=>[rr(a*p[0]+b*p[1]+t[0]),rr(c_*p[0]+d*p[1]+t[1])];const ang=x=>mir?th-x:x+th;
 const n=JSON.parse(JSON.stringify(e));
 if(n.t==='dim'){if(n.k==='lin'){n.a=F(n.a);n.b=F(n.b);n.o=F(n.o);}else{n.c=F(n.c);n.r=rr(n.r*s);n.ang=rr(ang(n.ang));}return[n];}
 if(n.t==='line'){n.a=F(n.a);n.b=F(n.b);return[n];}
 if(n.t==='slot'){n.a=F(n.a);n.b=F(n.b);n.w=rr(n.w*s);return[n];}
 if(n.t==='circle'){n.c=F(n.c);n.r=rr(n.r*s);return[n];}
 if(n.t==='arc'){n.c=F(n.c);n.r=rr(n.r*s);if(mir){const a0=th-n.a1,a1=th-n.a0;n.a0=rr(a0);n.a1=rr(a1);}else{n.a0=rr(n.a0+th);n.a1=rr(n.a1+th);}return[n];}
 if(n.t==='poly'){n.c=F(n.c);n.r=rr(n.r*s);n.rot=rr(ang(n.rot||0));return[n];}
 if(n.t==='rect'){const q=((th%90)+90)%90;if(q<1e-6||q>90-1e-6){const P=cEnt2P({...n,r:0}).P.map(F),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);Object.assign(n,{x:Math.min(...xs),y:Math.min(...ys),w:rr(Math.max(...xs)-Math.min(...xs)),h:rr(Math.max(...ys)-Math.min(...ys)),r:rr((+n.r||0)*s)});return[n];}
  return cExplode(n).flatMap(x=>cAff(x,m,t).map(y=>({...y,id:cid()})));}
 return[n];}
function cSelCenter(ids){const P=CD().ents.filter(e=>ids.includes(e.id)).flatMap(e=>e.t==='dim'?[]:cEnt2P(e).P);if(!P.length)return[0,0];return[(Math.min(...P.map(p=>p[0]))+Math.max(...P.map(p=>p[0])))/2,(Math.min(...P.map(p=>p[1]))+Math.max(...P.map(p=>p[1])))/2];}
/* run a transform on the selection: copy = keep originals; returns new ids */
function cXfSel(m,t,copy){const c=CD(),ids=selIds(),out=[];for(const id of ids){const e=c.ents.find(x=>x.id===id);if(!e)continue;const L=cAff(e,m,t);if(copy){L.forEach(x=>{x.id=cid();c.ents.push(x);out.push(x.id);});}else{if(L.length===1&&L[0].id===e.id){Object.keys(e).forEach(k=>delete e[k]);Object.assign(e,L[0]);out.push(e.id);}else{cReplace(e,L);out.push(...L.map(x=>x.id));}}}return out;}
const mRot=(deg,s)=>{const r=deg*Math.PI/180,k=s||1;return[k*Math.cos(r),-k*Math.sin(r),k*Math.sin(r),k*Math.cos(r)];};
const mAbout=(m,p)=>[p[0]-(m[0]*p[0]+m[1]*p[1]),p[1]-(m[2]*p[0]+m[3]*p[1])];
function cMirLine(L){const u=[L.b[0]-L.a[0],L.b[1]-L.a[1]],f=Math.atan2(u[1],u[0]),m=[Math.cos(2*f),Math.sin(2*f),Math.sin(2*f),-Math.cos(2*f)];return{m,t:mAbout(m,L.a)};}
/* offset (always a copy): + = outward for closed shapes / to the right of an open chain's direction */
function cOffsetSel(d){const c=CD(),ids=selIds(),ents=c.ents.filter(e=>ids.includes(e.id)),out=[];const push=x=>{x.id=cid();c.ents.push(x);out.push(x.id);};
 for(const e of ents){if(cEnds(e))continue;const n=JSON.parse(JSON.stringify(e));
  if(e.t==='circle'){n.r=rr(e.r+d);if(n.r<=1e-6)continue;}else if(e.t==='rect'){const x0=Math.min(e.x,e.x+e.w),y0=Math.min(e.y,e.y+e.h);Object.assign(n,{x:rr(x0-d),y:rr(y0-d),w:rr(Math.abs(e.w)+2*d),h:rr(Math.abs(e.h)+2*d),r:(+e.r||0)>0?rr(Math.max(0,e.r+d)):0});if(n.w<=0||n.h<=0)continue;}
  else if(e.t==='poly'){n.r=rr(e.r+d/Math.cos(Math.PI/e.n));if(n.r<=1e-6)continue;}else if(e.t==='slot'){n.w=rr(e.w+2*d);if(n.w<=1e-6)continue;}else if(e.t==='dim')continue;push(n);}
 for(const ch of cChains(ents)){let A=0;if(ch.closed){const P=[];for(const it of ch.items){let Q=cEnt2P(it.e).P;if(it.rev)Q=Q.slice().reverse();P.push(...Q);}for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];}}const sg=A<0?-1:1;
  const nl=ch.items.map(({e,rev})=>{const n=JSON.parse(JSON.stringify(e));if(e.t==='line'){const p=rev?e.b:e.a,q=rev?e.a:e.b,l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,rn=[(q[1]-p[1])/l,-(q[0]-p[0])/l];n.a=[rr(e.a[0]+rn[0]*d*sg),rr(e.a[1]+rn[1]*d*sg)];n.b=[rr(e.b[0]+rn[0]*d*sg),rr(e.b[1]+rn[1]*d*sg)];}else{n.r=rr(e.r+d*sg*(rev?-1:1));}return{n,rev};});
  // close the corners between two straight pieces
  const m=nl.length;for(let i=0;i<(ch.closed?m:m-1);i++){const A_=nl[i],B_=nl[(i+1)%m];if(A_.n.t!=='line'||B_.n.t!=='line')continue;const a=A_.n,b=B_.n,d1=[a.b[0]-a.a[0],a.b[1]-a.a[1]],d2=[b.b[0]-b.a[0],b.b[1]-b.a[1]],den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<1e-12)continue;const tt=((b.a[0]-a.a[0])*d2[1]-(b.a[1]-a.a[1])*d2[0])/den,X=[rr(a.a[0]+d1[0]*tt),rr(a.a[1]+d1[1]*tt)];
   if(A_.rev)a.a=X;else a.b=X;if(B_.rev)b.b=X;else b.a=X;}
  for(const{n}of nl){if(n.t==='arc'&&n.r<=1e-6)continue;push(n);}}
 return out;}

/* ---------- constraints ---------- */
const CONK={cH:['Ngang','Horizontal','H'],cV:['Dọc','Vertical','V'],cPar:['Song song','Parallel','∥'],cPerp:['Vuông góc','Perpendicular','⊥'],cEq:['Bằng nhau','Equal','='],cCoin:['Trùng điểm','Coincident','●'],cConc:['Đồng tâm','Concentric','◎'],cTan:['Tiếp tuyến','Tangent','T'],cFix:['Cố định','Fix','⊗'],cLen:['Độ dài','Length','L'],cRad:['Bán kính / Ø','Radius / Ø','R'],cDist:['Khoảng cách 2 điểm','Point distance','↔'],cAng:['Góc','Angle','∠']};
const CICON={cH:'<path d="M4 12h16"/><circle cx="4" cy="12" r="1.8"/><circle cx="20" cy="12" r="1.8"/>',cV:'<path d="M12 4v16"/><circle cx="12" cy="4" r="1.8"/><circle cx="12" cy="20" r="1.8"/>',cPar:'<path d="M5 18L13 4M11 20L19 6"/>',cPerp:'<path d="M5 19h14M12 19V5"/><path d="M12 15h4v4"/>',cEq:'<path d="M5 9h14M5 15h14"/>',cCoin:'<path d="M4 19l8-7M12 12l8-6"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>',cConc:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',cTan:'<circle cx="12" cy="14" r="6"/><path d="M3 8h18"/>',cFix:'<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>',cLen:'<path d="M4 15h16M4 11v8M20 11v8"/><path d="M8 7h8"/>',cRad:'<circle cx="12" cy="12" r="8"/><path d="M12 12l6-5"/>',cDist:'<circle cx="5" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/><path d="M7 12h10M9 10l-2 2 2 2M15 10l2 2-2 2"/>',cAng:'<path d="M4 20h16M4 20L16 6"/><path d="M11 20a7 7 0 0 0-2-5"/>'};
CTOOLS.push(...Object.keys(CONK).map(k=>[k,CONK[k][0],CONK[k][1],CICON[k]]));
const isLin=e=>e&&(e.t==='line'||e.t==='slot'),isRnd=e=>e&&(e.t==='circle'||e.t==='arc');
/* parameter names per entity type (angles in radians inside the solver) */
const PK={line:['ax','ay','bx','by'],slot:['ax','ay','bx','by','w'],circle:['cx','cy','r'],arc:['cx','cy','r','s','e'],poly:['cx','cy','r','rot'],rect:['x','y','W','H']};
const D2R=Math.PI/180;
function pGet(e,k){switch(k){case'ax':return e.a[0];case'ay':return e.a[1];case'bx':return e.b[0];case'by':return e.b[1];case'cx':return e.c[0];case'cy':return e.c[1];case'r':return e.r;case's':return e.a0*D2R;case'e':return e.a1*D2R;case'w':return e.w;case'rot':return(e.rot||0)*D2R;case'x':return e.x;case'y':return e.y;case'W':return e.w;case'H':return e.h;}return 0;}
function pSet(e,k,v){v=Math.round(v*1e8)/1e8;switch(k){case'ax':e.a[0]=v;break;case'ay':e.a[1]=v;break;case'bx':e.b[0]=v;break;case'by':e.b[1]=v;break;case'cx':e.c[0]=v;break;case'cy':e.c[1]=v;break;case'r':e.r=v;break;case's':e.a0=Math.round(v/D2R*1e6)/1e6;break;case'e':e.a1=Math.round(v/D2R*1e6)/1e6;break;case'w':e.w=v;break;case'rot':e.rot=Math.round(v/D2R*1e6)/1e6;break;case'x':e.x=v;break;case'y':e.y=v;break;case'W':e.w=v;break;case'H':e.h=v;break;}}
/* named points: a / b (ends), c (center), s / e (arc ends), m (line middle) */
function cPt(e,w,G){G=G||(k=>pGet(e,k));if(w==='a')return[G('ax'),G('ay')];if(w==='b')return[G('bx'),G('by')];if(w==='m')return[(G('ax')+G('bx'))/2,(G('ay')+G('by'))/2];
 if(w==='c'){if(e.t==='rect')return[G('x')+G('W')/2,G('y')+G('H')/2];return[G('cx'),G('cy')];}if(w==='s'||w==='e'){const a=G(w);return[G('cx')+G('r')*Math.cos(a),G('cy')+G('r')*Math.sin(a)];}
 if(/^p\d$/.test(w)){const i=+w[1],x=G('x'),y=G('y'),W=G('W'),H=G('H');return[[x,y],[x+W,y],[x+W,y+H],[x,y+H]][i];}return[0,0];}
function cPtRefs(e){if(isLin(e))return['a','b','m'];if(e.t==='circle'||e.t==='poly')return['c'];if(e.t==='arc')return['c','s','e'];if(e.t==='rect')return['c','p0','p1','p2','p3'];return[];}
function cPickPt(p){const c=CD(),s=CADV.view.s;let best=null,bd=16*s;for(const e of c.ents){if(!PK[e.t])continue;for(const w of cPtRefs(e)){const q=cPt(e,w),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;best={id:e.id,w};}}}return best;}
function cConsClean(){const c=CD();if(!c.cons)c.cons=[];const ids=new Set(c.ents.map(e=>e.id));c.cons=c.cons.filter(k=>(!k.e1||ids.has(k.e1))&&(!k.e2||ids.has(k.e2)));}
/* current measured value of a value constraint */
function cConVal(k,G){const c=CD(),E=id=>c.ents.find(e=>e.id===id);const e1=E(k.e1),e2=E(k.e2);G=G||((e,n)=>pGet(e,n));const g1=n=>G(e1,n),g2=n=>e2?G(e2,n):0;
 if(k.k==='cLen'){const a=cPt(e1,'a',g1),b=cPt(e1,'b',g1);return Math.hypot(b[0]-a[0],b[1]-a[1]);}if(k.k==='cRad')return g1('r');
 if(k.k==='cDist'){const a=cPt(e1,k.w1,g1),b=cPt(e2,k.w2,g2);return Math.hypot(b[0]-a[0],b[1]-a[1]);}
 if(k.k==='cAng'){const d1=[g1('bx')-g1('ax'),g1('by')-g1('ay')],d2=[g2('bx')-g2('ax'),g2('by')-g2('ay')];return Math.atan2(d1[0]*d2[1]-d1[1]*d2[0],d1[0]*d2[0]+d1[1]*d2[1])/D2R;}return 0;}
/* residuals for one constraint */
function cRes(k,G,ents){const e1=ents.get(k.e1),e2=k.e2?ents.get(k.e2):null;if(!e1||(k.e2&&!e2))return[];const g1=n=>G(e1,n),g2=n=>G(e2,n);
 const dir=(g)=>[g('bx')-g('ax'),g('by')-g('ay')];
 switch(k.k){case'cH':return[g1('by')-g1('ay')];case'cV':return[g1('bx')-g1('ax')];
  case'cPar':case'cPerp':{const a=dir(g1),b=dir(g2),la=Math.hypot(...a)||1e-9,lb=Math.hypot(...b)||1e-9;return[k.k==='cPar'?(a[0]*b[1]-a[1]*b[0])/la/lb:(a[0]*b[0]+a[1]*b[1])/la/lb];}
  case'cEq':{if(isLin(e1)&&isLin(e2))return[Math.hypot(...dir(g1))-Math.hypot(...dir(g2))];return[g1('r')-g2('r')];}
  case'cCoin':{const a=cPt(e1,k.w1,g1),b=cPt(e2,k.w2,g2);return[a[0]-b[0],a[1]-b[1]];}
  case'cConc':{const a=cPt(e1,'c',g1),b=cPt(e2,'c',g2);return[a[0]-b[0],a[1]-b[1]];}
  case'cTan':{if(isLin(e1)||isLin(e2)){const L=isLin(e1)?g1:g2,R=isLin(e1)?g2:g1,a=[L('ax'),L('ay')],d=dir(L),l=Math.hypot(...d)||1e-9,cc=[R('cx'),R('cy')];const sd=(d[0]*(cc[1]-a[1])-d[1]*(cc[0]-a[0]))/l;return[(k.sd||1)*sd-R('r')];}
   const dd=Math.hypot(g1('cx')-g2('cx'),g1('cy')-g2('cy'));return[k.inner?dd-Math.abs(g1('r')-g2('r')):dd-(g1('r')+g2('r'))];}
  case'cLen':{const a=cPt(e1,'a',g1),b=cPt(e1,'b',g1);return[Math.hypot(b[0]-a[0],b[1]-a[1])-k.v];}
  case'cRad':return[g1('r')-k.v];
  case'cDist':{const a=cPt(e1,k.w1,g1),b=cPt(e2,k.w2,g2);return[Math.hypot(b[0]-a[0],b[1]-a[1])-k.v];}
  case'cAng':{const a=dir(g1),b=dir(g2);let t=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])-k.v*D2R;while(t>Math.PI)t-=2*Math.PI;while(t<-Math.PI)t+=2*Math.PI;return[t];}}
 return[];}
/* solve the sketch: least change that meets every constraint (Gauss-Newton, minimum norm step). pin = ids that must not move */
function cSolve(pin,quiet){const c=CD();cConsClean();if(!c.cons.length)return true;const ents=new Map(c.ents.map(e=>[e.id,e]));
 const act=new Set();for(const k of c.cons){if(k.e1)act.add(k.e1);if(k.e2)act.add(k.e2);}
 // pull in everything joined end-to-end so chains stay closed
 let grow=true;while(grow){grow=false;for(const e of c.ents){if(act.has(e.id)||!cEnds(e))continue;const E=cEnds(e);for(const id of act){const f=ents.get(id),F=f&&cEnds(f);if(F&&E.some(p=>F.some(q=>near(p,q,1e-6)))){act.add(e.id);grow=true;break;}}}}
 const A=[...act].map(id=>ents.get(id)).filter(e=>e&&PK[e.t]);
 const auto=[];for(let i=0;i<A.length;i++){const Ei=cEnds(A[i]);if(!Ei)continue;const wi=A[i].t==='arc'?['s','e']:['a','b'];for(let j=i+1;j<A.length;j++){const Ej=cEnds(A[j]);if(!Ej)continue;const wj=A[j].t==='arc'?['s','e']:['a','b'];for(let p=0;p<2;p++)for(let q=0;q<2;q++)if(near(Ei[p],Ej[q],1e-6))auto.push({k:'cCoin',e1:A[i].id,w1:wi[p],e2:A[j].id,w2:wj[q]});}}
 const run=pins=>{const fixed=new Set(pins||[]);for(const k of c.cons)if(k.k==='cFix')fixed.add(k.e1);
  const idx=new Map(),x=[];for(const e of A){if(fixed.has(e.id))continue;for(const n of PK[e.t]){idx.set(e.id+'|'+n,x.length);x.push(pGet(e,n));}}
  if(!x.length)return null;const cons=c.cons.filter(k=>k.k!=='cFix').concat(auto);
  const R=X=>{const G=(e,n)=>{const i=idx.get(e.id+'|'+n);return i==null?pGet(e,n):X[i];};const o=[];for(const k of cons)o.push(...cRes(k,G,ents));return o;};
  let X=x.slice(),r=R(X),nr=Math.hypot(...r);const n=X.length;
  for(let it=0;it<60&&nr>1e-10;it++){const m=r.length,J=[];for(let j=0;j<n;j++){const h=1e-7*(1+Math.abs(X[j]));const X2=X.slice();X2[j]+=h;const r2=R(X2);for(let i=0;i<m;i++){(J[i]||(J[i]=new Array(n)))[j]=(r2[i]-r[i])/h;}}
   // (J Jᵀ + λI) y = r ; step = −Jᵀ y
   let lam=1e-10,ok=false;for(let tr=0;tr<8&&!ok;tr++){const M=[];for(let i=0;i<m;i++){M.push(new Array(m+1));for(let k=0;k<m;k++){let s=0;for(let j=0;j<n;j++)s+=J[i][j]*J[k][j];M[i][k]=s+(i===k?lam:0);}M[i][m]=r[i];}
    for(let col=0;col<m;col++){let pv=col;for(let i=col+1;i<m;i++)if(Math.abs(M[i][col])>Math.abs(M[pv][col]))pv=i;[M[col],M[pv]]=[M[pv],M[col]];const d=M[col][col]||1e-18;for(let i=0;i<m;i++){if(i===col)continue;const f=M[i][col]/d;if(!f)continue;for(let k=col;k<=m;k++)M[i][k]-=f*M[col][k];}}
    const y=M.map((row,i)=>row[m]/(row[i]||1e-18));const st=new Array(n).fill(0);for(let j=0;j<n;j++){let s=0;for(let i=0;i<m;i++)s+=J[i][j]*y[i];st[j]=-s;}
    let a=1;for(let ls=0;ls<10;ls++){const X2=X.map((v,j)=>v+a*st[j]),r2=R(X2),n2=Math.hypot(...r2);if(n2<nr){X=X2;r=r2;nr=n2;ok=true;break;}a/=2;}if(!ok)lam=lam*1000+1e-8;}
   if(!ok)break;}
  return{X,nr,idx};};
 let S_=run(pin);if(pin&&pin.length&&(!S_||S_.nr>1e-6)){const S2=run([]);if(S2&&(!S_||S2.nr<S_.nr))S_=S2;}
 if(!S_)return true;// nothing free to move
 for(const e of A)for(const n of PK[e.t]){const i=S_.idx.get(e.id+'|'+n);if(i!=null)pSet(e,n,S_.X[i]);}
 const good=S_.nr<1e-6;if(!good&&!quiet)toast(LANG==='vi'?'Ràng buộc mâu thuẫn hoặc thừa — xem lại danh sách':'Constraints conflict or over-define the sketch — check the list');return good;}
function cConAdd(k){const c=CD();cConsClean();cPush();c.cons.push({id:cid(),...k});const ok=cSolve([],true);if(!ok){toast(LANG==='vi'?'Ràng buộc này mâu thuẫn — đã bỏ':'That constraint conflicts — not added');CADV.fut=[];cRestore(CADV.hist.pop());}persist();rCad();}
function cConPick(tool,p){const c=CD(),vi=LANG==='vi',ii=$('#cadInfo'),say=t_=>{if(ii)ii.textContent=t_;};
 if(tool==='cCoin'||tool==='cDist'){const q=cPickPt(p);if(!q){say(vi?'Chạm gần một điểm (đầu, tâm, giữa)':'Tap near a point (end, center, middle)');return;}
  if(!CADV.cpick){CADV.cpick=q;cDraw();say(vi?'Giờ chạm điểm thứ hai':'Now tap the second point');return;}const a=CADV.cpick;CADV.cpick=null;if(a.id===q.id&&a.w===q.w){cDraw();return;}
  if(tool==='cCoin')cConAdd({k:'cCoin',e1:a.id,w1:a.w,e2:q.id,w2:q.w});else{const E=id=>c.ents.find(e=>e.id===id);const P1=cPt(E(a.id),a.w),P2=cPt(E(q.id),q.w);cConAdd({k:'cDist',e1:a.id,w1:a.w,e2:q.id,w2:q.w,v:rr(Math.hypot(P2[0]-P1[0],P2[1]-P1[1]))});}return;}
 const h=cHit(p);if(!h||!PK[h.t]){say(vi?'Chạm trúng một hình':'Tap on a shape');return;}
 const one={cH:isLin,cV:isLin,cFix:e=>!!PK[e.t],cLen:isLin,cRad:isRnd};
 if(one[tool]){if(!one[tool](h)){say(vi?(tool==='cRad'?'Chọn vòng tròn hoặc cung':'Chọn đường thẳng'):(tool==='cRad'?'Pick a circle or an arc':'Pick a line'));return;}
  const k={k:tool,e1:h.id};if(tool==='cLen')k.v=rr(Math.hypot(h.b[0]-h.a[0],h.b[1]-h.a[1]));if(tool==='cRad')k.v=rr(h.r);cConAdd(k);return;}
 const okA={cPar:isLin,cPerp:isLin,cAng:isLin,cEq:e=>isLin(e)||isRnd(e),cConc:e=>isRnd(e)||e.t==='poly',cTan:e=>isLin(e)||isRnd(e)};
 if(!okA[tool](h)){say(vi?'Hình này không dùng được cho ràng buộc này':'That shape does not fit this constraint');return;}
 if(!CADV.cpick||CADV.cpick.id===h.id){CADV.cpick={id:h.id};cDraw();say(vi?'Giờ chạm hình thứ hai':'Now tap the second shape');return;}
 const e1=c.ents.find(e=>e.id===CADV.cpick.id);CADV.cpick=null;if(!e1){cDraw();return;}
 if(tool==='cEq'&&isLin(e1)!==isLin(h)){toast(vi?'Hai đường thẳng hoặc hai cung / tròn':'Two lines, or two arcs / circles');cDraw();return;}
 if(tool==='cTan'){if(isLin(e1)&&isLin(h)){toast(vi?'Cần ít nhất một cung / tròn':'Needs at least one arc / circle');cDraw();return;}const k={k:'cTan',e1:e1.id,e2:h.id};
  if(isLin(e1)||isLin(h)){const L=isLin(e1)?e1:h,R=isLin(e1)?h:e1,d=[L.b[0]-L.a[0],L.b[1]-L.a[1]];k.sd=Math.sign(d[0]*(R.c[1]-L.a[1])-d[1]*(R.c[0]-L.a[0]))||1;}else{const dd=Math.hypot(e1.c[0]-h.c[0],e1.c[1]-h.c[1]);k.inner=Math.abs(dd-Math.abs(e1.r-h.r))<Math.abs(dd-(e1.r+h.r));}cConAdd(k);return;}
 const k={k:tool,e1:e1.id,e2:h.id};if(tool==='cAng')k.v=rr(cConVal(k));cConAdd(k);}
function cConHelp(tool){const vi=LANG==='vi',H={cH:['Chạm đường thẳng để làm nằm ngang.','Tap a line to make it horizontal.'],cV:['Chạm đường thẳng để làm thẳng đứng.','Tap a line to make it vertical.'],cPar:['Chạm 2 đường thẳng — đường thứ hai xoay cho song song.','Tap 2 lines to make them parallel.'],cPerp:['Chạm 2 đường thẳng để vuông góc.','Tap 2 lines to make them square.'],cEq:['Chạm 2 đường thẳng (dài bằng nhau) hoặc 2 cung / tròn (R bằng nhau).','Tap 2 lines (same length) or 2 arcs / circles (same R).'],cCoin:['Chạm 2 điểm (đầu mút, tâm, điểm giữa) để chập vào nhau.','Tap 2 points (ends, centers, middles) to join them.'],cConc:['Chạm 2 cung / vòng tròn để chung tâm.','Tap 2 arcs / circles to share a center.'],cTan:['Chạm đường thẳng + cung, hoặc 2 cung / tròn, để tiếp xúc.','Tap a line + an arc, or 2 arcs / circles, to make them tangent.'],cFix:['Chạm hình để khóa vị trí và kích thước.','Tap a shape to lock its place and size.'],cLen:['Chạm đường thẳng — độ dài hiện tại thành kích thước điều khiển; sửa số trong danh sách bên dưới.','Tap a line — its length becomes a driving size; change the number in the list below.'],cRad:['Chạm cung / tròn — sửa R trong danh sách bên dưới.','Tap an arc / circle — change R in the list below.'],cDist:['Chạm 2 điểm — sửa khoảng cách trong danh sách.','Tap 2 points — change the distance in the list.'],cAng:['Chạm 2 đường thẳng — sửa góc trong danh sách.','Tap 2 lines — change the angle in the list.']}[tool];return(H?H[vi?0:1]:'')+' '+(vi?'Hình nối đầu với nhau sẽ đi theo.':'Shapes joined end to end follow along.');}
/* small badges on the sketch */
function cConSVG(X,Y){const c=CD();if(!c.cons||!c.cons.length)return'';const E=new Map(c.ents.map(e=>[e.id,e])),cnt=new Map();let o='';
 const anchor=e=>{const P=cEnt2P(e).P;if(isLin(e))return[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2];if(e.t==='circle'||e.t==='arc'||e.t==='poly'){const p=e.t==='arc'?P[Math.floor(P.length/2)]:[e.c[0]+e.r*0.707,e.c[1]+e.r*0.707];return p;}return P[0]||[0,0];};
 const badge=(e,txt,col)=>{const w=Math.max(16,txt.length*7+8),n=cnt.get(e.id)||0;cnt.set(e.id,n+w+4);const a=anchor(e),x=X(a[0])+4+n+w/2,y=Y(a[1])-12;return`<g><rect x="${x-w/2}" y="${y-8}" width="${w}" height="16" rx="8" fill="${TH().badge}" stroke="${col}" stroke-width="1"/><text x="${x}" y="${y+0.5}" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="700" fill="${col}">${esc(txt)}</text></g>`;};
 for(const k of c.cons){const e1=E.get(k.e1),e2=E.get(k.e2),col='#0e7c86',g=CONK[k.k][2];if(!e1)continue;
  if(k.k==='cCoin'){const p=cPt(e1,k.w1);o+=`<rect x="${X(p[0])-4}" y="${Y(p[1])-4}" width="8" height="8" fill="${col}"/>`;continue;}
  if(k.k==='cDist'&&e2){const a=cPt(e1,k.w1),b=cPt(e2,k.w2);o+=`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${col}" stroke-dasharray="3 3"/><text x="${(X(a[0])+X(b[0]))/2}" y="${(Y(a[1])+Y(b[1]))/2-6}" text-anchor="middle" font-size="11" font-weight="700" fill="${col}" stroke="${TH().halo}" stroke-width="3" paint-order="stroke">↔${cFmt(k.v)}</text>`;continue;}
  const val=k.k==='cLen'?g+' '+cFmt(k.v):k.k==='cRad'?(e1.t==='circle'?'Ø'+cFmt(2*k.v):'R'+cFmt(k.v)):k.k==='cAng'?Math.abs(+k.v).toFixed(1)+'°':g;
  o+=badge(e1,val,col);if(e2&&!['cDist'].includes(k.k))o+=badge(e2,g,col);}
 return o;}

/* ---------- 3D features ---------- */
const FTYM=['Khối nhập','Imported','<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12v9M12 12l8-4.5M12 12L4 7.5"/>'];
const FTY={extrude:['Đùn khối','Extrude','<path d="M5 17l7 4 7-4V8l-7-4-7 4z"/><path d="M12 12v9M5 8l7 4 7-4"/>'],revolve:['Xoay tròn','Revolve','<path d="M12 3v18"/><ellipse cx="12" cy="12" rx="8" ry="3.2"/><path d="M17 6.5l2-1.5M17 6.5l-.5 2.4"/>'],sweep:['Quét theo đường','Sweep','<path d="M3 18c4 0 5-12 9-12s5 12 9 12"/><circle cx="3" cy="18" r="2"/>'],loft:['Loft (nối 2 biên dạng)','Loft','<rect x="4" y="15" width="16" height="5" rx="1"/><circle cx="12" cy="6" r="3"/><path d="M4 15l5-7M20 15l-5-7"/>']};
const FOPS=[['join','Cộng (Join)','Join'],['cut','Trừ (Cut)','Cut'],['int','Giao (Intersect)','Intersect']];
let SOLC={key:'',ps:[],err:{}};
function cBaseSolid(){const c=CD(),T=Math.max(0.001,+c.T||0.5),lp=cLoops();if(!lp.outer)return[];const ex=1e-3;
 const thru=[],pk=[];for(const l of lp.inner){const d=cDepth(l.e,T);if(d>=T-1e-6)thru.push(l.P);else pk.push({P:l.P,d});}
 let body=SO.extrude({outer:lp.outer.P,holes:thru,h:T,z0:0});let cut=[];for(const p of pk)cut=SO.union(cut,SO.extrude({outer:p.P,h:p.d+ex,z0:T-p.d}));return cut.length?SO.subtract(body,cut):body;}
const cEntsOf=ids=>{const c=CD(),s=new Set(ids||[]);const pool=[c.ents,c._main||[],...((c.sks||[]).map(k=>k.ents))];const out=[],seen=new Set();for(const L of pool)for(const e of L)if(s.has(e.id)&&!seen.has(e.id)){seen.add(e.id);out.push(e);}return out;};
function cFeatSolid(f){if(f.type==='mesh')return cMeshPolys(f);if(f.type==='hole')return holeSolid(f);if(f.type==='cylmod')return cylmodSolid(f);if(f.type==='edgeR')return edgeCutter(f);const c=CD(),q={coarse:36,normal:72,fine:120}[c.q||'normal'];const L=cLoopsE(cEntsOf(f.prof));if(!L.length)throw new Error('prof');
 const big=L.slice().sort((a,b)=>b.A-a.A)[0];const com={h:+f.h,dir:f.dir,z0:+f.z0||0,draft:+f.draft||0,topK:f.topK,topR:+f.topR||0,botK:f.botK,botR:+f.botR||0,shell:+f.shell||0,shellOpen:f.shellOpen,seg:8};let s=[];
 if(f.type==='extrude'){for(const l of L)s=SO.union(s,SO.extrude({...com,outer:l.outer,holes:l.holes}));}
 else if(f.type==='revolve'){let A=[0,0],u=[1,0];if(f.axis==='y')u=[0,1];else if(f.axis!=='x'){const e=c.ents.find(x=>x.id===f.axis);if(!e||!isLin(e))throw new Error('axis');A=e.a;u=[e.b[0]-e.a[0],e.b[1]-e.a[1]];}
  for(const l of L){let b=SO.revolve({loop:l.outer,A,u,angle:+f.angle||360,start:+f.start||0,shell:+f.shell||0,seg:q});for(const H of l.holes)b=SO.subtract(b,SO.revolve({loop:H,A,u,angle:+f.angle||360,start:+f.start||0,seg:q}));s=SO.union(s,b);}}
 else if(f.type==='sweep'){const pth=cPathE(cEntsOf(f.path));if(!pth||pth.P.length<2)throw new Error('path');const ob=big.outer,cx=(Math.min(...ob.map(p=>p[0]))+Math.max(...ob.map(p=>p[0])))/2,cy=(Math.min(...ob.map(p=>p[1]))+Math.max(...ob.map(p=>p[1])))/2;
  let b=SO.sweep({prof:big.outer,center:[cx,cy],path:pth.P,closed:pth.closed,z0:+f.z0||0,shell:+f.shell||0,shellOpen:f.shellOpen==='none'?'none':'ends'});for(const H of big.holes)b=SO.subtract(b,SO.sweep({prof:H,center:[cx,cy],path:pth.P,closed:pth.closed,z0:+f.z0||0}));s=b;}
 else if(f.type==='loft'){const L2=cLoopsE(cEntsOf(f.prof2));if(!L2.length)throw new Error('prof2');const b2=L2.slice().sort((a,b)=>b.A-a.A)[0];s=SO.loft({...com,A:big.outer,B:b2.outer});}
 if(f.plane&&typeof f.plane==='object'){const pl=f.plane;return SO.xform(s,p=>plTo3(pl,p[0],p[1],p[2]));}
 return SO.place(s,f.plane||'XY',+f.off||0,(f.mv||[0,0,0]).map(v=>+v||0));}
const FERR={prof:['Chưa chọn biên dạng kín','Pick a closed profile'],prof2:['Chưa chọn biên dạng 2','Pick profile 2'],path:['Chưa chọn đường quét','Pick a sweep path'],axis:['Biên dạng cắt qua trục quay — vẽ ở một phía trục','The profile crosses the axis — keep it on one side'],offset:['Cỡ bo / vát / vỏ quá lớn cho hình này','Round / chamfer / shell size too big for this shape'],edge:['Bo trên + bo dưới lớn hơn chiều cao','Top + bottom round are more than the height'],shell:['Vỏ dày quá so với chi tiết','Shell is too thick for the part'],height:['Chiều cao phải > 0','Height must be more than 0'],empty:['Không ra khối nào','Makes no solid']};
const ferr=m=>{const v=FERR[m];return v?v[LANG==='vi'?0:1]:m;};
function cSolid(){const c=CD();if(c._main){const keep=c.ents;c.ents=c._main;try{return cSolid0(c);}finally{c.ents=keep;}}return cSolid0(c);}
function cSolid0(c){const key=JSON.stringify([c.ents,c.feats,c.base,c.T,c.q,(c.sks||[]).map(k=>k.ents)]);if(SOLC.key===key)return SOLC;const err={};let body=[];const t0=performance.now();
 if(c.base!==false){try{body=cBaseSolid();}catch(e){err.base=e.message;}}
 const RND=[];for(const f of c.feats||[]){if(!f.on)continue;window._curBody=body;if(f.type==='pattern'){if(typeof patApply==='function')body=patApply(body,f,c.feats,err);continue;}if(f.type==='edgeR'){try{const R_=edgeResolve(f,body);if(!R_){err[f.id]='edge';continue;}let segs=[{a:R_.a,b:R_.b}];const cut=f.chain?(()=>{const ch=edgeChain(R_,sharpEdges(body));if(ch.segs.length>1){segs=ch.closed?[]:[ch.segs[0],ch.segs[ch.segs.length-1]].map(q=>({a:q.a,b:q.b}));if(!ch.closed&&ch.segs.length>1){segs=[{a:ch.segs[0].a,b:ch.segs[0].b},{a:ch.segs[ch.segs.length-1].a,b:ch.segs[ch.segs.length-1].b}];}return chainCutter(R_,ch);}return edgeCutter(R_);})():edgeCutter(R_);body=R_.cc?SO.union(body,cut):SO.subtract(body,cut);if(!R_.cc&&f.kind!=='chamfer')for(const q of segs)RND.push({a:q.a,b:q.b,r:+f.r});}catch(e){err[f.id]=e.message;}continue;}let s;try{s=cFeatSolid(f);}catch(e){err[f.id]=e.message;continue;}if(!s.length){err[f.id]='empty';continue;}
  try{body=f.op==='cut'?SO.subtract(body,s):f.op==='int'?SO.intersect(body,s):SO.union(body,s);}catch(e){err[f.id]=e.message;}}
 if(RND.length>=3&&typeof cornerBalls==='function')try{body=cornerBalls(body,RND);}catch(e){err.balls=e.message;}window._curBody=null;
 SOLC={key,ps:body,err,ms:performance.now()-t0};return SOLC;}
function fNew(type){const c=CD(),R=cSolid(),b=R.ps.length?SO.box(R.ps):null,top=b?rr(b[5]):0;
 const f={id:cid(),type,op:'join',on:true,prof:[],prof2:[],path:[],axis:'x',angle:360,start:0,plane:'XY',off:0,mv:[0,0,0],h:type==='loft'?1:0.5,dir:'up',z0:type==='extrude'||type==='loft'?top:0,draft:0,topK:'',topR:0.06,botK:'',botR:0.06,shell:0,shellOpen:type==='sweep'?'ends':'top'};
 const ids=selIds();if(ids.length){const s=new Set();for(const id of ids){const e=c.ents.find(x=>x.id===id);if(e&&e.t!=='dim')cComp(e).forEach(x=>s.add(x.id));}f.prof=[...s];}
 cPush();c.feats.push(f);CADV.fedit=f.id;CADV.ptab='f3d';CADV.fp=f.prof.length?null:{fid:f.id,slot:'prof'};CADV.sel=null;CADV.msel=[];persist();rCad();}
function cFPick(p){const c=CD(),fp=CADV.fp,f=(c.feats||[]).find(x=>x.id===fp.fid);if(!f){CADV.fp=null;rCad();return;}const h=cHit(p),ii=$('#cadInfo');if(!h||h.t==='dim'){if(ii)ii.textContent=LANG==='vi'?'Chạm trúng một hình':'Tap on a shape';return;}
 if(fp.slot==='axis'){if(!isLin(h)){toast(LANG==='vi'?'Trục quay phải là đường thẳng':'The axis must be a line');return;}f.axis=h.id;CADV.fp=null;persist();rCad();return;}
 const comp=cComp(h).map(e=>e.id),cur=new Set(f[fp.slot]||[]);const had=comp.every(id=>cur.has(id));comp.forEach(id=>had?cur.delete(id):cur.add(id));f[fp.slot]=[...cur];persist();rCad();}
function cPtPick(p){const c=CD(),m=cSnap(p).p,k=CADV.ptPick;CADV.ptPick=null;if(k==='mirror'){const h=cHit(p);if(!h||!isLin(h)){toast(LANG==='vi'?'Chạm một đường thẳng làm trục đối xứng':'Tap a line to mirror about');rCad();return;}const{m:M,t}=cMirLine(h);cPush();const n=cXfSel(M,t,!!c.xf.copy);cSolve(n,true);persist();rCad();return;}
 c.xf.cx=rr(m[0]);c.xf.cy=rr(m[1]);persist();rCad();}

/* ---------- Cad: hole pattern (bolt circle / grid) ---------- */
function holesDlg(p){const c=CD(),vi=LANG==='vi',H=c.holes=Object.assign({mode:'circ',bc:2,d:0.257,n:6,a0:0,nx:3,ny:2,px:1,py:1},c.holes||{});H.cx=p?p[0]:(H.cx||0);H.cy=p?p[1]:(H.cy||0);
 const F=(k,l,len)=>`<label class="f">${l}<input inputmode="decimal" data-hk="${k}" value="${len?fl(H[k]):H[k]}"></label>`;
 const pres=S.units==='mm'?[['M3',2.5],['M4',3.3],['M5',4.2],['M6',5],['M8',6.8],['M10',8.5],['M12',10.2],['Ø6.6 (M6 clr)',6.6],['Ø9 (M8 clr)',9]]:[['#7 (1/4-20)',0.201],['F (5/16-18)',0.257],['5/16 (3/8-16)',0.3125],['27/64 (1/2-13)',0.4219],['#29 (8-32)',0.136],['#25 (10-24)',0.1495],['.266 (1/4 clr)',0.266],['.332 (5/16 clr)',0.332]];
 openSheet(`<div class="grab"></div><h2>${vi?'Dãy lỗ':'Hole pattern'}</h2><div class="seg" style="display:flex;margin:4px 0 10px"><button data-hmd="circ" class="${H.mode==='circ'?'on':''}" style="flex:1">${vi?'Vòng tròn (bolt circle)':'Bolt circle'}</button><button data-hmd="grid" class="${H.mode==='grid'?'on':''}" style="flex:1">${vi?'Lưới':'Grid'}</button></div>
 <div class="fields">${F('cx',H.mode==='circ'?(vi?'Tâm X':'Center X'):(vi?'Góc X':'Corner X'),1)}${F('cy',H.mode==='circ'?(vi?'Tâm Y':'Center Y'):(vi?'Góc Y':'Corner Y'),1)}${F('d',vi?'Ø lỗ':'Hole Ø',1)}
 ${H.mode==='circ'?F('bc',vi?'Ø vòng lỗ':'Bolt circle Ø',1)+F('n',vi?'Số lỗ':'Holes')+F('a0',vi?'Góc bắt đầu °':'Start angle °'):F('nx',vi?'Số cột':'Columns')+F('ny',vi?'Số hàng':'Rows')+F('px',vi?'Bước X':'Pitch X',1)+F('py',vi?'Bước Y':'Pitch Y',1)}</div>
 <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${pres.map(([l,v])=>`<button class="chip" data-hpre="${S.units==='mm'?v/25.4:v}">${esc(l)}</button>`).join('')}</div>
 <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-act="closeSheet">${vi?'Huỷ':'Cancel'}</button><button class="btn pri" data-hgo="1">${vi?'Tạo lỗ':'Add holes'}</button></div>`);}
function holesRead(){const H=CD().holes;$$('[data-hk]').forEach(i=>{const k=i.dataset.hk,v=+String(i.value).replace(',','.');if(isNaN(v))return;H[k]=['n','nx','ny','a0'].includes(k)?v:v/K();});return H;}
function holesMake(){const H=holesRead(),vi=LANG==='vi',c=CD(),r=Math.max(0.001,H.d/2),P=[];
 if(H.mode==='circ'){const n=Math.max(1,Math.min(360,Math.round(H.n)));for(let k=0;k<n;k++){const a=(H.a0+k*360/n)*Math.PI/180;P.push([H.cx+H.bc/2*Math.cos(a),H.cy+H.bc/2*Math.sin(a)]);}}
 else{const nx=Math.max(1,Math.min(100,Math.round(H.nx))),ny=Math.max(1,Math.min(100,Math.round(H.ny)));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)P.push([H.cx+i*H.px,H.cy+j*H.py]);}
 cPush();const lay=(CADV.layer!=null?CADV.layer:undefined);for(const q of P){const e={id:cid(),t:'circle',c:[r4(q[0]),r4(q[1])],r:r4(r)};if(lay!==undefined)e.layer=lay;c.ents.push(e);}
 closeSheet();persist();rCad();toast(vi?`Đã tạo ${P.length} lỗ Ø${fl(H.d)}`:`Added ${P.length} holes Ø${fl(H.d)}`);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hmd],[data-hpre],[data-hgo]');if(!b)return;const H=holesRead();
 if(b.dataset.hmd){H.mode=b.dataset.hmd;holesDlg(null);return;}if(b.dataset.hpre){H.d=+b.dataset.hpre;const i=$('[data-hk=d]');if(i)i.value=fl(H.d);return;}if(b.dataset.hgo)holesMake();});
/* ---------- Cad: measure distance / angle between two picks ---------- */
function measTap(p){const vi=LANG==='vi',ii=$('#cadInfo'),say=t_=>{if(ii)ii.textContent=t_;};const sn=cSnap(p).p,h=cHit(p);
 if(!CADV.meas){CADV.meas={p:sn,h};say(vi?'Chạm điểm / hình thứ hai':'Tap the second point / shape');return;}
 const A=CADV.meas;CADV.meas=null;const B={p:sn,h};const u=ulab();let txt;
 const dir=e=>{const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l];};
 if(A.h&&B.h&&A.h!==B.h&&A.h.t==='line'&&B.h.t==='line'){const d1=dir(A.h),d2=dir(B.h);let ang=Math.acos(Math.min(1,Math.abs(d1[0]*d2[0]+d1[1]*d2[1])))*180/Math.PI;
  if(ang<0.05){const n=[-d1[1],d1[0]],gap=Math.abs((B.h.a[0]-A.h.a[0])*n[0]+(B.h.a[1]-A.h.a[1])*n[1]);txt=(vi?'Hai đường song song · khoảng cách ':'Parallel lines · distance ')+fl(gap)+' '+u;}
  else txt=(vi?'Góc giữa 2 đường: ':'Angle between lines: ')+ang.toFixed(2)+'° / '+(180-ang).toFixed(2)+'°';}
 else if(A.h&&B.h&&A.h!==B.h&&['circle','arc'].includes(A.h.t)&&['circle','arc'].includes(B.h.t)){const d=Math.hypot(B.h.c[0]-A.h.c[0],B.h.c[1]-A.h.c[1]);txt=(vi?'Tâm – tâm: ':'Center to center: ')+fl(d)+' '+u+' · ΔX '+fl(B.h.c[0]-A.h.c[0])+' · ΔY '+fl(B.h.c[1]-A.h.c[1]);}
 else{const dx=B.p[0]-A.p[0],dy=B.p[1]-A.p[1];txt=(vi?'Khoảng cách: ':'Distance: ')+fl(Math.hypot(dx,dy))+' '+u+' · ΔX '+fl(dx)+' · ΔY '+fl(dy)+' · '+(Math.atan2(dy,dx)*180/Math.PI).toFixed(2)+'°';}
 CADV.measR={a:A.p,b:B.p,txt};say(txt);toast(txt);try{cDraw();}catch(_){}}

/* ---------- Cad: thread callout on a hole (circle) ---------- */
function thrCard(e){const vi=LANG==='vi',L=C.TAPS.filter(x=>S.units==='mm'||CD().units==='mm'?x[0][0]==='M':x[0][0]!=='M');return`<div class="card" style="--cc:#e0457b"><h2>${vi?'Ren cho lỗ này':'Thread on this hole'}</h2><div class="fields"><label class="f">${vi?'Cỡ ren':'Thread'}<select id="cThr"><option value="">${vi?'— không ren —':'— plain hole —'}</option>${L.map(x=>`<option value="${esc(x[0])}" ${e.thr===x[0]?'selected':''}>${esc(x[0])}</option>`).join('')}</select></label><label class="f">${vi?'Sâu ren':'Thread depth'}<input id="cThrD" inputmode="decimal" placeholder="${vi?'xuyên':'thru'}" value="${e.thrD!=null?fl(e.thrD):''}"></label></div><p class="sub" style="margin:8px 0 0;font-size:12.5px">${vi?'Chọn ren thì lỗ đổi về Ø mũi khoan taro. Gửi sang chương trình: Auto tự thêm khoan tâm → khoan → taro.':'Picking a thread sets the hole to the tap-drill size. Sent to the program, Auto adds spot → drill → tap.'}</p></div>`;}
function thrLabel(e){const t_=C.TAPS.find(x=>x[0]===e.thr);if(!t_)return'';const mm=t_[0][0]==='M';return(mm?t_[0]+'×'+ +(t_[2]*25.4).toFixed(2):t_[0])+(e.thrD!=null?' ↧'+fl(e.thrD):' '+(LANG==='vi'?'XUYÊN':'THRU'));}
document.addEventListener('change',e=>{const el=e.target;if(el.id!=='cThr'&&el.id!=='cThrD')return;const c=CD(),sel=c.ents.find(x=>x.id===CADV.sel);if(!sel||sel.t!=='circle')return;cPush();
 if(el.id==='cThr'){if(!el.value){delete sel.thr;}else{sel.thr=el.value;const t_=C.TAPS.find(x=>x[0]===el.value);if(t_)sel.r=+((t_[3]/2)*(c.units==='mm'?25.4:1)).toFixed(5);}}
 else{const v=parseFloat(String(el.value).replace(',','.'));if(isNaN(v))delete sel.thrD;else sel.thrD=v/(K())*(c.units==='mm'?25.4:1)/(c.units==='mm'?25.4:1);}persist();rCad();});
/* ---------- Cad: fillet / chamfer every corner where two lines meet ---------- */
function cornersAll(kind){const c=CD(),vi=LANG==='vi',ids=new Set(selIds&&selIds().length?selIds():c.ents.filter(e=>e.t==='line').map(e=>e.id)),L=c.ents.filter(e=>e.t==='line'&&ids.has(e.id)),R=+(cF(kind)[kind==='fillet'?'r':'c'])||0.0625,eps=1e-6;
 cPush();let nr=0;const ids2=new Set(selIds&&selIds().length?selIds():c.ents.filter(e=>e.t==='rect').map(e=>e.id));for(const e of c.ents.filter(x=>x.t==='rect'&&ids2.has(x.id))){const mx=Math.min(Math.abs(e.w),Math.abs(e.h))/2*0.98;if(kind==='fillet'){e.r=r4(Math.min(R,mx));nr+=4;}else{const x0=Math.min(e.x,e.x+e.w),y0=Math.min(e.y,e.y+e.h),x1=Math.max(e.x,e.x+e.w),y1=Math.max(e.y,e.y+e.h),Q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];c.ents=c.ents.filter(q=>q!==e);for(let i=0;i<4;i++){const ln_={id:cid(),t:'line',a:Q[i].slice(),b:Q[(i+1)%4].slice(),layer:e.layer};c.ents.push(ln_);L.push(ln_);}}}
 const key=p=>p[0].toFixed(5)+','+p[1].toFixed(5),M=new Map();for(const e of L)for(const end of['a','b']){const k=key(e[end]);if(!M.has(k))M.set(k,[]);M.get(k).push([e,end]);}
 let n=nr;for(const[,list]of M){if(list.length!==2)continue;const[[e1,k1],[e2,k2]]=list;const V=e1[k1],A=e1[k1==='a'?'b':'a'],B=e2[k2==='a'?'b':'a'];const l1=Math.hypot(A[0]-V[0],A[1]-V[1]),l2=Math.hypot(B[0]-V[0],B[1]-V[1]);if(l1<eps||l2<eps)continue;
  const u1=[(A[0]-V[0])/l1,(A[1]-V[1])/l1],u2=[(B[0]-V[0])/l2,(B[1]-V[1])/l2],th=Math.acos(Math.max(-1,Math.min(1,u1[0]*u2[0]+u1[1]*u2[1])));if(th<0.02||th>Math.PI-0.02)continue;
  const t=kind==='fillet'?R/Math.tan(th/2):R;if(t>0.49*l1||t>0.49*l2)continue;const P1=[r4(V[0]+u1[0]*t),r4(V[1]+u1[1]*t)],P2=[r4(V[0]+u2[0]*t),r4(V[1]+u2[1]*t)];e1[k1]=P1;e2[k2]=P2;
  if(kind==='fillet'){const bx=u1[0]+u2[0],by=u1[1]+u2[1],bl=Math.hypot(bx,by),d=R/Math.sin(th/2),Cc=[V[0]+bx/bl*d,V[1]+by/bl*d];let a0=Math.atan2(P1[1]-Cc[1],P1[0]-Cc[0])*180/Math.PI,a1=Math.atan2(P2[1]-Cc[1],P2[0]-Cc[0])*180/Math.PI;let sw=a1-a0;while(sw<=-180)sw+=360;while(sw>180)sw-=360;if(sw<0){const t_=a0;a0=a1;a1=t_;}
   c.ents.push({id:cid(),t:'arc',c:[r4(Cc[0]),r4(Cc[1])],r:r4(R),a0:r4(a0),a1:r4(a1),layer:e1.layer});}else c.ents.push({id:cid(),t:'line',a:P1,b:P2,layer:e1.layer});n++;}
 persist();rCad();toast(n?(vi?`Đã ${kind==='fillet'?'bo R':'vát C'}${fl(R)} cho ${n} góc`:`${kind==='fillet'?'Filleted R':'Chamfered C'}${fl(R)} at ${n} corners`):(vi?'Không tìm thấy góc nào (2 đoạn thẳng chung đỉnh)':'No corners found (two lines sharing an end)'));}
/* ---------- Cad: drawing sheet PDF with title block and tolerances ---------- */

/* engrave text: single-stroke letters become line entities on the 'engrave' layer, so CAM can trace them */
function cTextAdd(){const c=CD(),vi=LANG==='vi',mm=c.units==='mm';const txt=prompt(vi?'Chữ cần khắc (A–Z, 0–9):':'Text to engrave (A–Z, 0–9):',S.hdr.name||'MINI CAM');if(!txt||!txt.trim())return;const hs=prompt(vi?'Chiều cao chữ ('+(mm?'mm':'in')+'):':'Letter height ('+(mm?'mm':'in')+'):',mm?'5':'0.2');const h=+hs;if(!(h>0))return;
 const P=c.ents.filter(e=>e.t!=='dim').flatMap(e=>{try{return cEnt2P(e).P;}catch(_){return[];}});let x0=0,y0=0;const w=C.textWidth(txt.trim(),h);if(P.length){const b=[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];x0=(b[0]+b[2])/2-w/2;y0=b[1]+(b[3]-b[1])*0.12;}
 cPush();{const L=LAYS();if(!L.find(l=>l.id==='engrave'))L.push({id:'engrave',vi:'Khắc chữ',en:'Engrave',col:'#ff7ab6',lt:'solid',vis:true,lock:false});}const ids=[];for(const st of C.textStrokes(txt.trim(),x0,y0,h,0))for(let i=1;i<st.length;i++){const e={id:cid(),t:'line',a:st[i-1].map(r4),b:st[i].map(r4),layer:'engrave'};if(Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])>1e-6){c.ents.push(e);ids.push(e.id);}}
 CADV.msel=[];CADV.sel=null;persist();rCad();toast((vi?'Đã thêm chữ · ':'Text added · ')+ids.length+(vi?' nét trên lớp Khắc chữ':' strokes on the Engrave layer'));}

/* ================= drawing from the 3D solid: top / front / right / iso + section A-A, hidden lines, overall sizes ================= */
function dwEdges(ps){// feature edges with their two face normals; T-junction fragments of one flat face are dropped
 const n=ps.length,bx=ps.map(p=>{const b=[1e18,1e18,1e18,-1e18,-1e18,-1e18];for(const v of p.v)for(let k=0;k<3;k++){if(v[k]<b[k])b[k]=v[k];if(v[k]>b[k+3])b[k+3]=v[k];}return b;});
 const B=SO.box(ps),span=Math.max(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1,eps=span*2e-5,G=Math.max(span/40,1e-6),grid=new Map(),key=(i,j,k)=>i+','+j+','+k;
 bx.forEach((b,pi)=>{for(let i=Math.floor(b[0]/G);i<=Math.floor(b[3]/G);i++)for(let j=Math.floor(b[1]/G);j<=Math.floor(b[4]/G);j++)for(let k=Math.floor(b[2]/G);k<=Math.floor(b[5]/G);k++){const K_=key(i,j,k);let a=grid.get(K_);if(!a)grid.set(K_,a=[]);a.push(pi);}});
 const onPoly=(q,m,strict,edgeOnly)=>{const p=ps[q];if(Math.abs(v3d(p.n,m)-p.w)>eps*5)return false;const V=p.v;if(!strict)for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length],ab=v3s(b,a),L2=v3d(ab,ab)||1e-18,t=Math.max(0,Math.min(1,v3d(v3s(m,a),ab)/L2));if(Math.hypot(...v3s(m,v3a(a,ab,t)))<eps*5)return true;}if(edgeOnly)return false;
  // inside test (projected)
  const ax=Math.abs(p.n[0])>Math.abs(p.n[1])?(Math.abs(p.n[0])>Math.abs(p.n[2])?0:2):(Math.abs(p.n[1])>Math.abs(p.n[2])?1:2),u=(ax+1)%3,w=(ax+2)%3;let c=false;for(let i=0,j=V.length-1;i<V.length;j=i++){const a=V[i],b=V[j];if((a[w]>m[w])!==(b[w]>m[w])&&m[u]<(b[u]-a[u])*(m[w]-a[w])/(b[w]-a[w])+a[u])c=!c;}return c;};
 const out=[],seen=new Set(),K=v=>v.map(x=>Math.round(x/eps)).join(',');
 ps.forEach((p,pi)=>{const V=p.v;for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length],L=Math.hypot(...v3s(b,a));if(L<eps*3)continue;const ka=K(a),kb=K(b),kk=ka<kb?ka+'|'+kb:kb+'|'+ka;if(seen.has(kk))continue;seen.add(kk);
  const mid=v3a(a,v3s(b,a),0.5),ed=v3n(v3s(b,a));let out_=v3n(v3x(ed,p.n));{const c=V.reduce((s_,q)=>v3a(s_,q,1/V.length),[0,0,0]);if(v3d(out_,v3s(c,mid))>0)out_=out_.map(x=>-x);}
  const m2=v3a(mid,out_,eps*20),gi=key(Math.floor(m2[0]/G),Math.floor(m2[1]/G),Math.floor(m2[2]/G));let nb=null,flat=false;
  for(const tt of[0.2,0.8]){if(flat)break;const m3=v3a(v3a(a,v3s(b,a),tt),out_,eps*20),g3=key(Math.floor(m3[0]/G),Math.floor(m3[1]/G),Math.floor(m3[2]/G));for(const q of grid.get(g3)||[]){if(q===pi)continue;const Q=ps[q];if(v3d(Q.n,p.n)>0.99999&&Math.abs(Q.w-p.w)<eps*5&&onPoly(q,m3)){flat=true;break;}}}
  if(onPoly(pi,v3a(mid,out_,eps*20),true))continue;for(const q of grid.get(gi)||[]){if(q===pi)continue;const Q=ps[q];if(v3d(Q.n,p.n)>0.99999&&Math.abs(Q.w-p.w)<eps*5){if(onPoly(q,m2)){flat=true;break;}continue;}if(!nb&&onPoly(q,mid,false,true))nb=Q.n;}
  if(flat)continue;out.push({a,b,n1:p.n,n2:nb,crease:!nb||v3d(p.n,nb)<0.94});}});
 return out;}
function dwView(ps,E,dir,up,occ){// orthographic: d = view direction (from eye into the part), up vector → 2D lines with hidden flag
 const d=v3n(dir),r=v3n(v3x(d,up)),u=v3x(r,d),P=v=>[v3d(v,r),v3d(v,u),-v3d(v,d)];// z: larger = nearer the eye
 let b=[1e18,1e18,-1e18,-1e18];for(const p of ps)for(const v of p.v){const q=P(v);if(q[0]<b[0])b[0]=q[0];if(q[1]<b[1])b[1]=q[1];if(q[0]>b[2])b[2]=q[0];if(q[1]>b[3])b[3]=q[1];}
 const span=Math.max(b[2]-b[0],b[3]-b[1])||1,R=900/span,W=Math.ceil((b[2]-b[0])*R)+3,H=Math.ceil((b[3]-b[1])*R)+3,Z=new Float32Array(W*H).fill(-1e30),X=q=>(q[0]-b[0])*R+1,Y=q=>(q[1]-b[1])*R+1;
 for(const p of ps){const V=p.v.map(P);for(let i=1;i<V.length-1;i++){const A=V[0],B_=V[i],C_=V[i+1],ax=X(A),ay=Y(A),bx_=X(B_),by=Y(B_),cx=X(C_),cy=Y(C_),den=(by-cy)*(ax-cx)+(cx-bx_)*(ay-cy);if(Math.abs(den)<1e-9)continue;
  const x0=Math.max(0,Math.floor(Math.min(ax,bx_,cx))),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx_,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const l1=((by-cy)*(x-cx)+(cx-bx_)*(y-cy))/den,l2=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den,l3=1-l1-l2;if(l1<-0.02||l2<-0.02||l3<-0.02)continue;const z=l1*A[2]+l2*B_[2]+l3*C_[2],k=y*W+x;if(z>Z[k])Z[k]=z;}
  // thin slivers: also stamp along the edges so they leave no gaps in the depth buffer
  for(const[P0,P1,x0_,y0_,x1_,y1_]of[[A,B_,ax,ay,bx_,by],[B_,C_,bx_,by,cx,cy],[C_,A,cx,cy,ax,ay]]){const n_=Math.ceil(Math.hypot(x1_-x0_,y1_-y0_)*2)+1;for(let k_=0;k_<=n_;k_++){const t_=k_/n_,x=Math.round(x0_+(x1_-x0_)*t_),y=Math.round(y0_+(y1_-y0_)*t_);if(x<0||y<0||x>=W||y>=H)continue;const z=P0[2]+(P1[2]-P0[2])*t_,k=y*W+x;if(z>Z[k])Z[k]=z;}}}}
 const tol=3/R,lines=[];
 for(const e of E){const sil=e.n2&&(v3d(e.n1,d)>1e-6)!==(v3d(e.n2,d)>1e-6);if(!e.crease&&!sil)continue;if(!e.n2&&Math.abs(v3d(e.n1,d))>0.9999)continue;
  const A=P(e.a),B_=P(e.b),len=Math.hypot(X(B_)-X(A),Y(B_)-Y(A));if(len<1.2)continue;const N=Math.max(2,Math.ceil(len/1.5));let cur=null,start=0;
  const e3=e,vis=t=>{if(occ&&occ(v3a(e3.a,v3s(e3.b,e3.a),t)))return false;const q=[A[0]+(B_[0]-A[0])*t,A[1]+(B_[1]-A[1])*t,A[2]+(B_[2]-A[2])*t];let best=-1e30;const xi=Math.round(X(q)),yi=Math.round(Y(q));for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=xi+dx,y=yi+dy;if(x>=0&&y>=0&&x<W&&y<H){const z=Z[y*W+x];if(z>best)best=z;}}return q[2]>=best-tol;};
  for(let k=0;k<=N;k++){const t=k/N,v=vis(t);if(cur===null){cur=v;start=0;continue;}if(v!==cur||k===N){const t1=v!==cur?(k-0.5)/N:1;lines.push({p:[A[0]+(B_[0]-A[0])*start,A[1]+(B_[1]-A[1])*start],q:[A[0]+(B_[0]-A[0])*t1,A[1]+(B_[1]-A[1])*t1],h:!cur});cur=v;start=t1;}}}
 return{lines,b};}

/* vertical cylindrical holes (and bosses) from the wall facets: circle, depth, thru */
function dwHoles(ps){const B=SO.box(ps),span=Math.max(B[3]-B[0],B[4]-B[1],B[5]-B[2])||1,tol=span*2e-4,K=(x,y)=>Math.round(x/tol)+','+Math.round(y/tol);const segs=new Map();
 for(const p of ps){if(Math.abs(p.n[2])>0.02)continue;// project the facet to its XY segment
  let lo=null,hi=null,zl=1e18,zh=-1e18;const d=[-p.n[1],p.n[0]];for(const v of p.v){const t=v[0]*d[0]+v[1]*d[1];if(!lo||t<lo[0])lo=[t,v[0],v[1]];if(!hi||t>hi[0])hi=[t,v[0],v[1]];if(v[2]<zl)zl=v[2];if(v[2]>zh)zh=v[2];}
  if(Math.hypot(hi[1]-lo[1],hi[2]-lo[2])<tol*2)continue;const ka=K(lo[1],lo[2]),kb=K(hi[1],hi[2]),key=ka<kb?ka+'|'+kb:kb+'|'+ka;const sg=segs.get(key);if(sg){sg.zl=Math.min(sg.zl,zl);sg.zh=Math.max(sg.zh,zh);}else segs.set(key,{a:[lo[1],lo[2]],b:[hi[1],hi[2]],ka,kb,n:p.n,zl,zh});}
 // group touching segments (union-find over a grid), then fit a circle to each group
 const SG=[...segs.values()],par=SG.map((_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},G2=new Map(),gc=(x,y)=>Math.floor(x/(tol*20))+','+Math.floor(y/(tol*20));
 SG.forEach((q,i)=>{for(const v of[q.a,q.b]){const k=gc(v[0],v[1]);let L=G2.get(k);if(!L)G2.set(k,L=[]);L.push(i);}});
 const dps=(v,q)=>{const ab=[q.b[0]-q.a[0],q.b[1]-q.a[1]],L2=ab[0]*ab[0]+ab[1]*ab[1]||1e-18,t=Math.max(0,Math.min(1,((v[0]-q.a[0])*ab[0]+(v[1]-q.a[1])*ab[1])/L2));return Math.hypot(q.a[0]+ab[0]*t-v[0],q.a[1]+ab[1]*t-v[1]);};
 SG.forEach((q,i)=>{for(const v of[q.a,q.b]){const c0=gc(v[0],v[1]).split(',').map(Number);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const j of G2.get((c0[0]+a)+','+(c0[1]+b))||[]){if(j===i)continue;if(dps(v,SG[j])<tol*2){const x=fd(i),y=fd(j);if(x!==y)par[x]=y;}}}});
 const comp=new Map();SG.forEach((q,i)=>{const r=fd(i);let L=comp.get(r);if(!L)comp.set(r,L=[]);L.push(q);});
 const out=[];
 for(const ch of comp.values()){if(ch.length<8)continue;const P=[];for(const q of ch){P.push(q.a,q.b);}
  // Kasa least-squares circle
  let sx=0,sy=0,sxx=0,syy=0,sxy=0,sxz=0,syz=0,sz=0;const n=P.length;for(const[x,y]of P){const z=x*x+y*y;sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;sxz+=x*z;syz+=y*z;sz+=z;}
  const M=[[sxx,sxy,sx],[sxy,syy,sy],[sx,sy,n]],R_=[sxz,syz,sz],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D=det(M);if(Math.abs(D)<1e-18)continue;
  const sol=[0,1,2].map(c=>det(M.map((row,ri)=>row.map((v,ci)=>ci===c?R_[ri]:v)))/D),cx=sol[0]/2,cy=sol[1]/2,r=Math.sqrt(Math.max(0,sol[2]+cx*cx+cy*cy));
  if(r<tol*5||P.some(([x,y])=>Math.abs(Math.hypot(x-cx,y-cy)-r)>Math.max(r*0.03,tol*3)))continue;
  const ang=P.map(([x,y])=>Math.atan2(y-cy,x-cx)).sort((a,b)=>a-b);let gap=ang[0]+Math.PI*2-ang[ang.length-1];for(let i=1;i<ang.length;i++)gap=Math.max(gap,ang[i]-ang[i-1]);if(gap>0.6)continue;
  const s1=ch[0],m=[(s1.a[0]+s1.b[0])/2,(s1.a[1]+s1.b[1])/2],hole=(s1.n[0]*(cx-m[0])+s1.n[1]*(cy-m[1]))>0,zl=Math.min(...ch.map(q=>q.zl)),zh=Math.max(...ch.map(q=>q.zh));
  const nseg=Math.max(8,Math.round(Math.PI*2/((ang.length>1?(Math.PI*2)/(ang.length/2):1)))),rr=r;// fitted radius sits between the facet corners and flats
  out.push({c:[cx,cy],r:rr,hole,zl,zh,thru:zl<=B[2]+tol*5&&zh>=B[5]-tol*5,depth:zh-zl,n:ch.length});}
 // the same circle can show up twice (two stacked wall bands): keep one
 const res=[];for(const h of out){const o=res.find(q=>Math.hypot(q.c[0]-h.c[0],q.c[1]-h.c[1])<tol*10&&Math.abs(q.r-h.r)<tol*10);if(o){o.zl=Math.min(o.zl,h.zl);o.zh=Math.max(o.zh,h.zh);o.depth=o.zh-o.zl;o.thru=o.zl<=B[2]+tol*5&&o.zh>=B[5]-tol*5;}else res.push(h);}
 return res.filter(h=>h.hole).sort((a,b)=>a.c[1]-b.c[1]||a.c[0]-b.c[0]);}
function dwSection(ps){// cut at the middle of Y, keep the far half, plus cap faces at the cut
 const B=SO.box(ps),cut=(B[1]+B[4])/2,out=[];for(const p of ps){const V=p.v,R_=[];for(let i=0;i<V.length;i++){const a=V[i],b_=V[(i+1)%V.length],ia=a[1]>=cut-1e-9,ib=b_[1]>=cut-1e-9;if(ia)R_.push(a);if(ia!==ib){const t=(cut-a[1])/(b_[1]-a[1]);R_.push([a[0]+(b_[0]-a[0])*t,cut,a[2]+(b_[2]-a[2])*t]);}}if(R_.length>=3)out.push({v:R_,n:p.n,w:p.w});}
 const sv=CADV.sec;CADV.sec={ax:'y',t:50};let loops=[];try{window._secLoopsOut=1;secCaps(ps);loops=Array.isArray(window._secLoopsOut)?window._secLoopsOut:[];}catch(e){}window._secLoopsOut=null;CADV.sec=sv;
 const inL=(z,x)=>{let c_=false;for(const L of loops)for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[i],d=L[j];if((a[1]>x)!==(d[1]>x)&&z<(d[0]-a[0])*(x-a[1])/(d[1]-a[1])+a[0])c_=!c_;}return c_;};
 return{ps:out,loops,cut,occ:q=>q[1]>cut+1e-6&&inL(q[2],q[0])};}
async function cad3DSheet(){const c=CD(),vi=LANG==='vi';let R;try{R=cSolid();}catch(e){R={ps:[]};}const ps=R.ps||[];if(!ps.length){toast(vi?'Chưa có khối 3D':'No 3D solid yet');return;}
 toast(vi?'Đang dựng bản vẽ từ khối 3D…':'Building the drawing from the solid…');await new Promise(r=>setTimeout(r,30));
 const E=dwEdges(ps),B=SO.box(ps),dx=B[3]-B[0],dy=B[4]-B[1],dz=B[5]-B[2];
 const VT=dwView(ps,E,[0,0,-1],[0,1,0]),VF=dwView(ps,E,[0,1,0],[0,0,1]),VR=dwView(ps,E,[-1,0,0],[0,0,1]),VI=dwView(ps,E,[-1,1,-0.8165*1.2],[0,0,1]);
 let SEC=null;try{const sc=dwSection(ps);if(sc.loops.length){const E2=dwEdges(sc.ps);SEC={v:dwView(sc.ps,E2,[0,1,0],[0,0,1],sc.occ),loops:sc.loops};}}catch(e){}
 // layout (third angle): top above front, right beside front, section beside right, iso top right
 const W=1100,H=850,mg=30,tbH=120,gap=70,cols=[dx,dy,SEC?dx:0].filter(v=>v>0),rows=[dy,dz];const sumW=dx+dy+(SEC?dx:0),sumH=dy+dz;
 const sc=Math.min((W-2*mg-gap*(SEC?3:2)-40)/sumW,(H-2*mg-tbH-gap*2-40)/sumH),fx=mg+gap*0.7,fy=mg+gap*0.6+dy*sc+gap,fw=dx*sc,fh=dz*sc;
 const unit=c.units==='mm'?'mm':'in',fmt=v=>(+v).toFixed(c.units==='mm'?2:3);
 const draw=(V,ox,oy,s_,flipX)=>V.lines.map(L=>{const T=q=>[(ox+((flipX?V.b[2]-q[0]:q[0]-V.b[0]))*s_).toFixed(1),(oy+(V.b[3]-q[1])*s_).toFixed(1)];const a=T(L.p),b=T(L.q);return`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${L.h?'#666':'#111'}" stroke-width="${L.h?0.9:1.6}" ${L.h?'stroke-dasharray="5 3"':''} stroke-linecap="round"/>`;}).join('');
 const dimH=(x1,x2,y,txt)=>`<g stroke="#c2410c" fill="#c2410c" font-size="12"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke-width="0.8"/><line x1="${x1}" y1="${y-6}" x2="${x1}" y2="${y+6}" stroke-width="0.8"/><line x1="${x2}" y1="${y-6}" x2="${x2}" y2="${y+6}" stroke-width="0.8"/><text x="${(x1+x2)/2}" y="${y-5}" text-anchor="middle" stroke="none">${txt}</text></g>`;
 const dimV=(x,y1,y2,txt,off_=0)=>`<g stroke="#c2410c" fill="#c2410c" font-size="12"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke-width="0.8"/><line x1="${x-6}" y1="${y1}" x2="${x+6}" y2="${y1}" stroke-width="0.8"/><line x1="${x-6}" y1="${y2}" x2="${x+6}" y2="${y2}" stroke-width="0.8"/><text x="${x-6}" y="${(y1+y2)/2+off_}" text-anchor="middle" stroke="none" transform="rotate(-90 ${x-6} ${(y1+y2)/2+off_})">${txt}</text></g>`;
 const lab=(x,y,t_)=>`<text x="${x}" y="${y}" font-size="12" font-weight="700" fill="#333">${t_}</text>`;
 let o=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif"><defs><pattern id="hat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#333" stroke-width="1"/></pattern></defs><rect width="${W}" height="${H}" fill="#fff"/><rect x="${mg}" y="${mg}" width="${W-2*mg}" height="${H-2*mg}" fill="none" stroke="#111" stroke-width="2"/>`;
 const ty_=mg+gap*0.6;o+=draw(VT,fx,ty_,sc)+lab(fx,ty_-8,vi?'HÌNH CHIẾU BẰNG':'TOP VIEW')+dimH(fx,fx+fw,ty_-24+0,fmt(dx)+' '+unit)+dimV(fx-14,ty_,ty_+dy*sc,fmt(dy),dy*sc*0.22);
 let HO=[];try{HO=dwHoles(ps);}catch(e){HO=[];}
 if(HO.length){const TX=x=>fx+(x-VT.b[0])*sc,TY=y=>ty_+(VT.b[3]-y)*sc,grp=new Map();HO.forEach((h,i)=>{h.id=String.fromCharCode(65+Math.min(25,Math.floor(i/99)))+(i+1);const lab_='Ø'+fmt(h.r*2)+' '+(h.thru?(vi?'THÔNG':'THRU'):'↧'+fmt(h.depth));h.lab=lab_;const g_=grp.get(lab_)||[];g_.push(h);grp.set(lab_,g_);});
  // hole IDs next to each hole, and one leader per hole size
  for(const h of HO){o+=`<text x="${(TX(h.c[0])+h.r*sc*0.75+2).toFixed(1)}" y="${(TY(h.c[1])-h.r*sc*0.75-2).toFixed(1)}" font-size="9.5" fill="#2457d6">${h.id}</text><path d="M${(TX(h.c[0])-3).toFixed(1)} ${TY(h.c[1]).toFixed(1)}h6M${TX(h.c[0]).toFixed(1)} ${(TY(h.c[1])-3).toFixed(1)}v6" stroke="#2457d6" stroke-width="0.7"/>`;}
  let li=0;for(const[lab_,g_]of grp){const tx0_=fx+fw+14,ty0_=ty_+12+li*16,h=g_.slice().sort((a,b)=>Math.hypot(TX(a.c[0])-tx0_,TY(a.c[1])-ty0_)-Math.hypot(TX(b.c[0])-tx0_,TY(b.c[1])-ty0_))[0],x0=TX(h.c[0]),y0=TY(h.c[1]),ang=-Math.PI/4,px=x0+Math.cos(ang)*h.r*sc,py=y0+Math.sin(ang)*h.r*sc,tx_=fx+fw+14,ty2=ty_+12+li*16;li++;
   o+=`<g stroke="#2457d6" fill="#2457d6"><path d="M${px.toFixed(1)} ${py.toFixed(1)}L${(tx_-4).toFixed(1)} ${(ty2-4).toFixed(1)}" stroke-width="0.7" fill="none"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.6" stroke="none"/><text x="${tx_}" y="${ty2}" font-size="11" stroke="none">${g_.length>1?g_.length+'× ':''}${esc(lab_)}</text></g>`;}
  // hole table (X / Y from the lower-left corner of the part)
  const rows=HO.slice(0,24),tx0=mg+14,ty0=fy+fh+60,cw=[38,70,70,70,82];o+=`<g font-size="10.5" fill="#111"><text x="${tx0}" y="${ty0-8}" font-weight="700" font-size="11.5">${vi?'BẢNG LỖ (gốc: góc trái dưới)':'HOLE TABLE (origin: lower-left)'}</text>`;
  const hdr=['ID','X','Y','Ø',vi?'SÂU':'DEPTH'];let cx_=tx0;hdr.forEach((t_,i)=>{o+=`<text x="${cx_+4}" y="${ty0+10}" font-weight="700">${t_}</text>`;cx_+=cw[i];});
  rows.forEach((h,r_)=>{const y_=ty0+10+(r_+1)*14,vals=[h.id,fmt(h.c[0]-B[0]),fmt(h.c[1]-B[1]),fmt(h.r*2),h.thru?(vi?'THÔNG':'THRU'):fmt(h.depth)];let x_=tx0;vals.forEach((v,i)=>{o+=`<text x="${x_+4}" y="${y_}">${v}</text>`;x_+=cw[i];});});
  const tw=cw.reduce((a,v)=>a+v,0),th_=(rows.length+1)*14+4;o+=`<rect x="${tx0}" y="${ty0}" width="${tw}" height="${th_}" fill="none" stroke="#111" stroke-width="0.8"/><line x1="${tx0}" y1="${ty0+14}" x2="${tx0+tw}" y2="${ty0+14}" stroke="#111" stroke-width="0.8"/>${HO.length>rows.length?`<text x="${tx0}" y="${ty0+th_+12}">+${HO.length-rows.length}…</text>`:''}</g>`;}
 o+=draw(VF,fx,fy,sc)+lab(fx,fy+fh+28,vi?'HÌNH CHIẾU ĐỨNG':'FRONT VIEW')+dimV(fx-14,fy,fy+fh,fmt(dz));
 const rx=fx+fw+gap;o+=draw(VR,rx,fy,sc)+lab(rx,fy+fh+28,vi?'HÌNH CHIẾU CẠNH':'RIGHT VIEW');
 if(SEC){const sx=rx+dy*sc+gap,sb=SEC.v.b,T=q=>[(sx+(q[0]-sb[0])*sc).toFixed(1),(fy+(sb[3]-q[2])*sc).toFixed(1)];o+=`<path fill-rule="evenodd" fill="url(#hat)" stroke="none" d="${SEC.loops.map(L=>'M'+L.map(q=>T([q[1],0,q[0]]).join(' ')).join('L')+'Z').join('')}"/>`+draw(SEC.v,sx,fy,sc)+lab(sx,fy+fh+28,vi?'MẶT CẮT A-A':'SECTION A-A');
  const cy=fy-gap/2+ (0);o+=`<g stroke="#c2410c" stroke-width="1.4" fill="#c2410c" font-size="13" font-weight="700"><line x1="${fx-10}" y1="${ty_+dy*sc/2}" x2="${fx+fw+10}" y2="${ty_+dy*sc/2}" stroke-dasharray="14 4 3 4"/><text x="${fx-30}" y="${ty_+dy*sc/2-6}" stroke="none">A</text><text x="${fx+fw+14}" y="${ty_+dy*sc/2+4}" stroke="none">A</text></g>`;}
 {const ib=VI.b,iw=ib[2]-ib[0],ih=ib[3]-ib[1],avW=W-mg-(fx+fw+gap)-20,avH=fy-mg-gap*0.6-20,s2=Math.min(avW/iw,avH/ih,sc*1.2);if(s2>0){const ix=W-mg-20-iw*s2,iy=mg+20;o+=draw({lines:VI.lines.filter(l=>!l.h),b:ib},ix,iy,s2)+lab(ix,iy+ih*s2+18,vi?'HÌNH CHIẾU TRỤC ĐO':'ISOMETRIC');}}
 const tx=W-mg-430,ty=H-mg-tbH,tolL=c.units==='mm'?['X ±0.5','X.X ±0.2','X.XX ±0.1','∠ ±0.5°']:['.X ±.030','.XX ±.010','.XXX ±.005','∠ ±0.5°'],d=new Date().toISOString().slice(0,10),vol=SO.volume(ps);
 o+=`<g stroke="#111" fill="none"><rect x="${tx}" y="${ty}" width="430" height="${tbH}" stroke-width="2"/><path d="M${tx} ${ty+34}h430M${tx} ${ty+68}h430M${tx} ${ty+94}h430M${tx+215} ${ty+34}v86M${tx+320} ${ty+68}v52"/></g><g fill="#111"><text x="${tx+10}" y="${ty+24}" font-size="20" font-weight="700">${esc((S.hdr.name||'PART').toUpperCase().slice(0,30))}</text><text x="${tx+330}" y="${ty+24}" font-size="12">MINI CAM</text>
  <text x="${tx+10}" y="${ty+52}" font-size="11">${vi?'VẬT LIỆU':'MATERIAL'}</text><text x="${tx+10}" y="${ty+64}" font-size="13" font-weight="700">${esc((vi?mat().vi:mat().en)||'')}</text><text x="${tx+225}" y="${ty+52}" font-size="11">${vi?'ĐƠN VỊ · THỂ TÍCH':'UNITS · VOLUME'}</text><text x="${tx+225}" y="${ty+64}" font-size="13" font-weight="700">${unit.toUpperCase()} · ${(+vol).toFixed(c.units==='mm'?0:3)} ${unit}³</text>
  <text x="${tx+10}" y="${ty+86}" font-size="11">${vi?'DUNG SAI CHUNG (trừ khi ghi)':'GENERAL TOLERANCES (unless noted)'}</text><text x="${tx+10}" y="${ty+112}" font-size="10">${tolL.join('  ')}</text><text x="${tx+225}" y="${ty+86}" font-size="11">${vi?'NGƯỜI VẼ':'DRAWN BY'}</text><text x="${tx+225}" y="${ty+110}" font-size="13" font-weight="700">Ryan Nguyen</text><text x="${tx+330}" y="${ty+86}" font-size="11">${vi?'NGÀY':'DATE'}</text><text x="${tx+330}" y="${ty+110}" font-size="13">${d}</text></g>
  <text x="${mg+12}" y="${H-mg-12}" font-size="11" fill="#555">${vi?'Hình chiếu góc thứ ba. Nét đứt = cạnh khuất. Phá cạnh sắc .010 max.':'Third-angle projection. Dashed = hidden edges. Break sharp edges .010 max.'}</text></svg>`;
 window._dw3={svg:o,W,H};openSheet(`<h2 style="margin:0 0 8px">${vi?'Bản vẽ từ khối 3D':'Drawing from the 3D solid'}</h2><div style="background:#fff;border-radius:10px;overflow:auto;max-height:62vh"><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(o)}" style="width:100%;min-width:560px;display:block" alt="${vi?'Bản vẽ':'Drawing'}"></div><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-dw3="pdf">${vi?'Tải PDF':'Save PDF'}</button><button class="btn" data-dw3="svg">${vi?'Tải SVG':'Save SVG'}</button></div><p class="sub" style="font-size:12.5px;margin:8px 0 0">${vi?'Kích thước bao tự ghi; thêm kích thước chi tiết trong Cad nếu cần.':'Overall sizes are added; add detail dimensions in Cad when needed.'}</p>`);}
async function dw3Save(kind){const D=window._dw3;if(!D)return;const name=((S.hdr.name||'PART')+'-3D-drawing').replace(/[^\w-]/g,'_');if(kind==='svg'){saveFile(name+'.svg',new TextEncoder().encode(D.svg));return;}
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(D.svg);try{await img.decode();}catch(e){toast('SVG?');return;}const cv=document.createElement('canvas');cv.width=D.W*2;cv.height=D.H*2;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);
 const pw=792,ph=612,m=18;saveFile(name+'.pdf',makePDF([{jpg:b64(cv.toDataURL('image/jpeg',0.92).split(',')[1]),w:cv.width,h:cv.height,dw:pw-2*m,dh:ph-2*m}],pw,ph,m),true);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dw3]');if(b)dw3Save(b.dataset.dw3);});
async function cadSheetPDF(){const c=CD(),vi=LANG==='vi';if(!c.ents.length){toast(vi?'Chưa vẽ gì':'Nothing drawn yet');return;}toast(vi?'Đang tạo bản vẽ PDF…':'Making the drawing PDF…');
 const W=1100,H=850,mg=30,tbH=120;const P=c.ents.flatMap(e=>e.t==='dim'?cDimBox(e):cEnt2P(e).P);const b=[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
 const aw=W-2*mg-40,ah=H-2*mg-tbH-40,sc=Math.min(aw/Math.max(1e-6,b[2]-b[0]),ah/Math.max(1e-6,b[3]-b[1])),ox=mg+20+(aw-(b[2]-b[0])*sc)/2,oy=mg+20+(ah-(b[3]-b[1])*sc)/2;const X=x=>ox+(x-b[0])*sc,Y=y=>oy+(b[3]-y)*sc;
 const LC={ctr:'#555',hid:'#555',dim:'#111'};let o=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif"><rect width="${W}" height="${H}" fill="#fff"/><rect x="${mg}" y="${mg}" width="${W-2*mg}" height="${H-2*mg}" fill="none" stroke="#111" stroke-width="2"/>`;
 for(const e of c.ents){if(e.t==='dim'||e.t==='pt')continue;const R_=cEnt2P(e);if(!R_.P.length)continue;const dash=e.layer==='ctr'?'12 4 3 4':e.layer==='hid'?'6 4':'';o+=`<path d="${R_.P.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join(' ')}${R_.closed?' Z':''}" fill="none" stroke="${LC[e.layer]||'#111'}" stroke-width="${e.layer==='ctr'||e.layer==='hid'?1:1.8}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  if(e.t==='circle'&&e.thr){const q=[X(e.c[0]+e.r*0.7),Y(e.c[1]+e.r*0.7)];o+=`<path d="M${q[0]} ${q[1]} l26 -22 h40" fill="none" stroke="#111"/><text x="${q[0]+30}" y="${q[1]-26}" font-size="13">${esc(thrLabel(e))}</text>`;}}
 for(const e of c.ents)if(e.t==='dim'){try{o+=cDimSVG(e,X,Y,false).replace(/var\(--[^)]*\)/g,'#111').replace(/#c2410c|#ff6a13/g,'#111');}catch(_){}}
 const tx=W-mg-430,ty=H-mg-tbH,unit=c.units==='mm'?'mm':'in',tolL=c.units==='mm'?['X ±0.5','X.X ±0.2','X.XX ±0.1','∠ ±0.5°']:['.X ±.030','.XX ±.010','.XXX ±.005','∠ ±0.5°'],d=new Date().toISOString().slice(0,10);
 o+=`<g stroke="#111" fill="none"><rect x="${tx}" y="${ty}" width="430" height="${tbH}" stroke-width="2"/><path d="M${tx} ${ty+34}h430M${tx} ${ty+68}h430M${tx} ${ty+94}h430M${tx+215} ${ty+34}v86M${tx+320} ${ty+68}v52"/></g><g fill="#111"><text x="${tx+10}" y="${ty+24}" font-size="20" font-weight="700">${esc((S.hdr.name||'PART').toUpperCase().slice(0,30))}</text><text x="${tx+330}" y="${ty+24}" font-size="12">MINI CAM</text>
  <text x="${tx+10}" y="${ty+52}" font-size="11">${vi?'VẬT LIỆU':'MATERIAL'}</text><text x="${tx+10}" y="${ty+64}" font-size="13" font-weight="700">${esc((vi?mat().vi:mat().en)||'')}</text><text x="${tx+225}" y="${ty+52}" font-size="11">${vi?'ĐƠN VỊ · TỶ LỆ':'UNITS · SCALE'}</text><text x="${tx+225}" y="${ty+64}" font-size="13" font-weight="700">${unit.toUpperCase()} · ${vi?'VỪA TRANG':'FIT TO SHEET'}</text>
  <text x="${tx+10}" y="${ty+86}" font-size="11">${vi?'DUNG SAI CHUNG (trừ khi ghi)':'GENERAL TOLERANCES (unless noted)'}</text><text x="${tx+10}" y="${ty+112}" font-size="10">${tolL.join('  ')}</text><text x="${tx+225}" y="${ty+86}" font-size="11">${vi?'NGƯỜI VẼ':'DRAWN BY'}</text><text x="${tx+225}" y="${ty+110}" font-size="13" font-weight="700">Ryan Nguyen</text><text x="${tx+330}" y="${ty+86}" font-size="11">${vi?'NGÀY':'DATE'}</text><text x="${tx+330}" y="${ty+110}" font-size="13">${d}</text></g>
  <text x="${mg+12}" y="${H-mg-12}" font-size="11" fill="#555">${vi?'Phá cạnh sắc 0.2 mm / .010 max. Kích thước tính bằng':'Break sharp edges .010 max. Dimensions in'} ${unit}.</text></svg>`;
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(o);try{await img.decode();}catch(e){toast(vi?'Không vẽ được trang':'Could not draw the sheet');return;}
 const cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);
 const pw=792,ph=612,m=18;saveFile(((S.hdr.name||'PART')+'-drawing').replace(/[^\w-]/g,'_')+'.pdf',makePDF([{jpg:b64(cv.toDataURL('image/jpeg',0.92).split(',')[1]),w:cv.width,h:cv.height,dw:pw-2*m,dh:ph-2*m}],pw,ph,m),true);}
function cTapMode(){const c=CD();return!!(CADV.fp||CADV.ptPick||CONK[c.tool]);}
function cTap(tool,p){if(tool==='holes'){holesDlg(cSnap(p).p);return;}if(tool==='meas'){measTap(p);return;}if(CADV.fp){cFPick(p);return;}if(CADV.ptPick){cPtPick(p);return;}if(CONK[tool]){cConPick(tool,p);return;}cadPick(tool,p);}
/* ---------- 3D view of the solid ---------- */

/* ================= 3D tab: solids, primitives, view, files, 3D CAM ================= */
function rail3Groups(vi){const L=(a,b)=>vi?a:b;
 return[[L('Khối','Solids'),'<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5"/>',[
   ['data-fx="add" data-ft="extrude"',L('Đùn','Extrude'),'<rect x="5" y="13" width="14" height="7" rx="1"/><path d="M12 11V3M8.5 6.5L12 3l3.5 3.5"/>'],
   ['data-fx="add" data-ft="revolve"',L('Xoay','Revolve'),'<path d="M12 3v18"/><path d="M12 6c4 0 7 2.7 7 6s-3 6-7 6"/><path d="M16 16.5l-2.5 1.6 1.4 2.5"/>'],
   ['data-fx="add" data-ft="sweep"',L('Quét','Sweep'),'<path d="M4 18c4 0 4-12 9-12s5 6 7 6"/><circle cx="4" cy="18" r="2"/>'],
   ['data-p3="round"',L('Bo cạnh trên','Round top edges'),'<path d="M4 20V11a7 7 0 0 1 7-7h9"/><path d="M4 20h16"/>'],
   ['data-p3="cham"',L('Vát cạnh trên','Chamfer top edges'),'<path d="M4 20V9l5-5h11"/><path d="M4 20h16"/>'],
   ['data-p3="epick"',L('Chạm cạnh để bo','Tap edges to round'),'<path d="M4 20V11a7 7 0 0 1 7-7h9"/><circle cx="8.5" cy="8.5" r="2"/><path d="M14 14l6 6"/>',!!CADV.epick],
   ['data-m3="hole"',L('Lỗ','Hole'),'<circle cx="12" cy="9" r="4"/><path d="M8 9v9l4 3 4-3V9"/>',!!CADV.hole],
   ['data-m3="params"',L('Tham số','Parameters'),'<path d="M4 7h10M4 12h16M4 17h7"/><circle cx="17" cy="7" r="2"/><circle cx="14" cy="17" r="2"/>',!!CADV.parP],
   ['data-m3="planes"',L('Mặt phẳng phụ','Construction plane'),'<path d="M3 15l6-8h12l-6 8z"/><path d="M12 11v10M9 18l3 3 3-3"/>'],
   ['data-p3="m3"',L('Đo 3D','Measure 3D'),'<path d="M3 17l14-14 4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',!!CADV.m3],
   ['data-p3="pp"',L('Kéo mặt','Push / pull'),'<rect x="5" y="12" width="14" height="8" rx="1"/><path d="M12 10V3M9 6l3-3 3 3"/>',!!CADV.pp],
   ['data-fx="add" data-ft="loft"','Loft','<rect x="4" y="15" width="16" height="5" rx="1"/><circle cx="12" cy="6" r="3"/><path d="M4 15l5-7M20 15l-5-7"/>']]],
  [L('Cơ bản','Basics'),'<rect x="3.5" y="9" width="9" height="9" rx="1"/><ellipse cx="17" cy="7" rx="3.5" ry="1.6"/><path d="M13.5 7v7c0 .9 1.6 1.6 3.5 1.6s3.5-.7 3.5-1.6V7"/>',[
   ['data-p3="box"',L('Hộp','Box'),'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>'],
   ['data-p3="cyl"',L('Trụ','Cylinder'),'<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M6 6v12c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/>'],
   ['data-p3="tube"',L('Ống','Tube'),'<ellipse cx="12" cy="6" rx="6" ry="2.5"/><ellipse cx="12" cy="6" rx="3" ry="1.2"/><path d="M6 6v12c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/>'],
   ['data-p3="plate"',L('Tấm có lỗ','Plate + holes'),'<path d="M3 10l9-4 9 4-9 4z"/><path d="M3 10v3l9 4 9-4v-3"/><circle cx="12" cy="10" r="1.3"/>']]],
  [L('Xem','View'),'<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',[
   ['data-cx="v3" data-v="iso"','ISO','<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5L12 12l8-4.5M12 12v9"/>'],
   ['data-cx="v3" data-v="top"',L('Trên','Top'),'<rect x="5" y="5" width="14" height="14" rx="1"/><path d="M12 9v6M9 12h6"/>'],
   ['data-cx="v3" data-v="front"',L('Trước','Front'),'<rect x="4" y="8" width="16" height="10" rx="1"/><path d="M4 8l3-3h13l-3 3"/>'],
   ['data-cx="v3" data-v="right"',L('Phải','Right'),'<rect x="8" y="6" width="10" height="13" rx="1"/><path d="M8 6L5 9v13l3-3"/>'],
   ['data-cx="shade"',CADV.shade===false?L('Tô bóng','Shaded'):L('Khung dây','Wireframe'),CADV.shade===false?'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>':'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5L12 12l8-4.5M12 12v9M4 16.5l8-4.5 8 4.5"/>'],
   ['data-sec="toggle"',L('Mặt cắt','Section'),'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M3 13l18-4" stroke-dasharray="3 2"/>',!!CADV.sec]]],
  [L('Tệp','Files'),'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',[
   ['data-cad="fromJob"',L('Chi tiết đang mở','Part from program'),'<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>'],
   ['data-cad="imp3"',L('Nhập STEP/STL','Import STEP/STL'),'<path d="M12 15V3M7 10l5 5 5-5"/><path d="M5 21h14"/>'],
   ['data-cad="stl"','STL','<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 21h14"/>'],
   ['data-cad="step3"','STEP','<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 21h14"/>'],
   ['data-cad="obj3"','OBJ','<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 21h14"/>'],
   ['data-cad="draw3"',L('Bản vẽ 2D','2D drawing'),'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M7 15h5V8H7zM15 8h2v7h-2"/>']]],
  [L('CAM 3D','3D CAM'),'<path d="M12 2v6M9 8h6l-1 6h-4z"/><path d="M3 21c3-4 6-5 9-5s6 1 9 5"/>',[
   ['data-cad="send3"',L('Đường dao 3D','3D toolpaths'),'<path d="M3 18c3 0 3-6 6-6s3 6 6 6 3-8 6-8"/>'],
   ['data-tab="cam"',L('Mở Cam','Open Cam'),'<path d="M12 2v6M9 8h6l-1 6h-4z"/><path d="M5 20h14"/>'],
   ['data-tab="sim"',L('Mô phỏng','Simulate'),'<path d="M8 5l11 7-11 7z"/>']]]];}


/* ---- pick-an-edge round / chamfer: sharp edges of the current solid, a cutter prism along the picked edge ---- */
const v3s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v3d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v3n=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},v3a=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
function sharpEdges(ps){const E=new Map(),K=v=>v.map(x=>x.toFixed(4)).join(',');for(const p of ps){if(p.cap)continue;const V=p.v,cen=V.reduce((s_,q)=>[s_[0]+q[0]/V.length,s_[1]+q[1]/V.length,s_[2]+q[2]/V.length],[0,0,0]);for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length],ka=K(a),kb=K(b),key=ka<kb?ka+'|'+kb:kb+'|'+ka;const r_=E.get(key);if(r_)r_.f.push({n:p.n,c:cen});else E.set(key,{a,b,f:[{n:p.n,c:cen}]});}}
 // T-junctions: edges seen by one face only are paired with collinear, overlapping edges of another face
 {const LN=new Map();for(const[k,e]of E){if(e.f.length!==1)continue;let d=v3n(v3s(e.b,e.a));if(d[0]<-1e-9||Math.abs(d[0])<1e-9&&(d[1]<-1e-9||Math.abs(d[1])<1e-9&&d[2]<0))d=d.map(x=>-x);const o=v3a(e.a,d,-v3d(e.a,d)),lk=d.map(x=>x.toFixed(3)).join(',')+'|'+o.map(x=>x.toFixed(4)).join(',');let L=LN.get(lk);if(!L)LN.set(lk,L=[]);L.push({e,k,d,s0:Math.min(v3d(e.a,d),v3d(e.b,d)),s1:Math.max(v3d(e.a,d),v3d(e.b,d)),o});}
  for(const L of LN.values()){if(L.length<2)continue;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];if(v3d(A.e.f[0].n,B.e.f[0].n)>0.9999)continue;const lo=Math.max(A.s0,B.s0),hi=Math.min(A.s1,B.s1);if(hi-lo<1e-6)continue;
    const pa=v3a(A.o,A.d,lo),pb=v3a(A.o,A.d,hi);E.set('tj'+i+'_'+j+'_'+E.size,{a:pa,b:pb,f:[A.e.f[0],B.e.f[0]]});}}}
 const out=[];for(const[,e]of E){if(e.f.length!==2)continue;const[f1,f2]=e.f;if(v3d(f1.n,f2.n)>0.94)continue;const d=v3n(v3s(e.b,e.a));const pr=(c,n)=>{let t=v3s(c,e.a);t=v3a(t,d,-v3d(t,d));t=v3a(t,n,-v3d(t,n));return v3n(t);};const t1=pr(f1.c,f1.n),t2=pr(f2.c,f2.n),cx=v3d(t1,f2.n);if(Math.abs(cx)<0.02)continue;out.push({a:e.a,b:e.b,d,t1,t2,n1:f1.n,n2:f2.n,cc:cx>0});}
 // merge collinear pieces that share the same two faces
 if(out.length>5000)return out;const used=new Set(),M=[];out.forEach((e,i)=>{if(used.has(i))return;used.add(i);let lo=0,hi=v3d(v3s(e.b,e.a),e.d);const grow=()=>{let ch=false;out.forEach((q,j)=>{if(used.has(j)||q.cc!==e.cc)return;if(Math.abs(Math.abs(v3d(q.d,e.d))-1)>1e-4||v3d(q.n1,e.n1)+v3d(q.n2,e.n2)<1.99&&v3d(q.n1,e.n2)+v3d(q.n2,e.n1)<1.99)return;const w=v3s(q.a,e.a),off=v3a(w,e.d,-v3d(w,e.d));if(Math.hypot(...off)>1e-4)return;const s0=v3d(v3s(q.a,e.a),e.d),s1=v3d(v3s(q.b,e.a),e.d),mn=Math.min(s0,s1),mx=Math.max(s0,s1);if(mn>hi+1e-4||mx<lo-1e-4)return;lo=Math.min(lo,mn);hi=Math.max(hi,mx);used.add(j);ch=true;});return ch;};while(grow());M.push({...e,a:v3a(e.a,e.d,lo),b:v3a(e.a,e.d,hi)});});return M;}

/* find the picked edge again on the current body (so a round survives size changes): same face directions, nearest to where it was */
function edgeResolve(f,body){const mid=v3a(f.a,v3s(f.b,f.a),0.5),T1=v3n(f.t1),T2=v3n(f.t2),cc=!!f.cc;let best=null,bd=1e18;const b=body.length?SO.box(body):[0,0,0,1,1,1],diag=Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2]);
 for(const e of sharpEdges(body)){if(!!e.cc!==cc)continue;const same=v3d(e.t1,T1)>0.98&&v3d(e.t2,T2)>0.98,sw=v3d(e.t1,T2)>0.98&&v3d(e.t2,T1)>0.98;if(!same&&!sw)continue;
  const ab=v3s(e.b,e.a),L2=v3d(ab,ab)||1e-12,t=Math.max(0,Math.min(1,v3d(v3s(mid,e.a),ab)/L2)),q=v3a(e.a,ab,t),d=Math.hypot(...v3s(mid,q));if(d<bd){bd=d;best={...f,a:e.a,b:e.b,t1:sw?e.t2:e.t1,t2:sw?e.t1:e.t2,cc};}}
 return best&&bd<=Math.max(0.25*diag,1e-3)?best:null;}

/* ---- edge chains: from the picked edge follow the edges that continue it smoothly (same kind, < 40° turn) ---- */
function edgeChain(seed,SE){const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<1e-5*Math.max(1,Math.hypot(...p)),used=new Set(),same=e=>e.a===seed.a&&e.b===seed.b||near(e.a,seed.a)&&near(e.b,seed.b)||near(e.a,seed.b)&&near(e.b,seed.a);
 const s0=SE.find(same)||seed;used.add(s0);const segs=[{a:s0.a,b:s0.b,t1:s0.t1,t2:s0.t2}];
 const grow=(fwd)=>{for(let g=0;g<5000;g++){const last=fwd?segs[segs.length-1]:segs[0],p=fwd?last.b:last.a,d0=v3n(v3s(last.b,last.a));let best=null,bs=-2;
   for(const e of SE){if(used.has(e)||!!e.cc!==!!seed.cc)continue;let a,b;if(near(e.a,p))[a,b]=fwd?[e.a,e.b]:[e.b,e.a];else if(near(e.b,p))[a,b]=fwd?[e.b,e.a]:[e.a,e.b];else continue;
    const d=v3n(fwd?v3s(b,a):v3s(a,b)),c=v3d(d,d0);if(c<0.766)continue;const k1=v3d(e.t1,last.t1)+v3d(e.t2,last.t2),k2=v3d(e.t2,last.t1)+v3d(e.t1,last.t2),sw=k2>k1;if(Math.max(k1,k2)<1.2)continue;if(c>bs){bs=c;best={e,a:fwd?a:b,b:fwd?b:a,t1:sw?e.t2:e.t1,t2:sw?e.t1:e.t2};}}
   if(!best)return;used.add(best.e);const sg={a:best.a,b:best.b,t1:best.t1,t2:best.t2};if(fwd)segs.push(sg);else segs.unshift(sg);if(near(segs[segs.length-1].b,segs[0].a))return'closed';}};
 // make all pieces run the same way as the seed
 const r1=grow(true);if(r1!=='closed')grow(false);const closed=segs.length>2&&near(segs[segs.length-1].b,segs[0].a);return{segs,closed};}
function chainCutter(f,ch){const r=Math.max(1e-4,+f.r||0.05),Z=[0,0,0],S_=ch.segs,n=S_.length,V=[],T1=[],T2=[],D=[];
 const L0=S_.reduce((a,q)=>a+Math.hypot(...v3s(q.b,q.a)),0),ex=Math.max(L0,r)*0.002+1e-4;
 for(let k=0;k<=n;k++){if(ch.closed&&k===n)break;const pv=S_[Math.max(0,k-1)],nx=S_[Math.min(n-1,k)],A=k===0?(ch.closed?S_[n-1]:nx):pv,Bq=k===n?pv:nx;
  const dA=v3n(v3s(A.b,A.a)),dB=v3n(v3s(Bq.b,Bq.a));let d=v3n(v3a(dA,dB,1));const t1=v3n(v3a(A.t1,Bq.t1,1)),t2=v3n(v3a(A.t2,Bq.t2,1));let p=k===n?S_[n-1].b:S_[k].a;
  if(!ch.closed&&k===0)p=v3a(p,dB,-ex);if(!ch.closed&&k===n)p=v3a(p,dA,ex);
  // keep the profile in the plane square to the path: drop any component of t1 / t2 along d
  const pr=t=>v3n(v3a(t,d,-v3d(t,d)));V.push(p);T1.push(pr(t1));T2.push(pr(t2));D.push(d);}
 const prof=(t1,t2)=>{const th=Math.acos(Math.max(-1,Math.min(1,v3d(t1,t2)))),O=v3a(Z,v3n([-(t1[0]+t2[0]),-(t1[1]+t2[1]),-(t1[2]+t2[2])]),r*0.6);
  if(f.kind==='chamfer')return[O,v3a(Z,t1,r),v3a(Z,t2,r)];const tl=r/Math.tan(th/2),bis=v3n(v3a(t1,t2,1)),C0=v3a(Z,bis,r/Math.sin(th/2)),T1_=v3a(Z,t1,tl),T2_=v3a(Z,t2,tl),u=v3n(v3s(T1_,C0)),w=v3n(v3s(T2_,C0)),ang=Math.acos(Math.max(-1,Math.min(1,v3d(u,w)))),vv=v3n(v3a(w,u,-v3d(u,w))),Q=[O];for(let k=0;k<=12;k++){const t=ang*k/12;Q.push(v3a(v3a(C0,u,r*Math.cos(t)),vv,r*Math.sin(t)));}return Q;};
 const SEC=V.map((p,k)=>{let Q=prof(T1[k],T2[k]);let nq=[0,0,0];for(let i=0;i<Q.length;i++)nq=v3a(nq,v3x(Q[i],Q[(i+1)%Q.length]),1);if(v3d(nq,D[k])<0)Q=[Q[0]].concat(Q.slice(1).reverse());return Q.map(q=>v3a(p,q,1));});
 const polys=[],mk=(A,B,C)=>{const n=v3n(v3x(v3s(B,A),v3s(C,A)));if(!isFinite(n[0])||Math.hypot(...n)<0.5)return;polys.push({v:[A,B,C],n,w:v3d(n,A)});};
 const m=SEC.length,q=SEC[0].length,segN=ch.closed?m:m-1;
 for(let k=0;k<segN;k++){const P0=SEC[k],P1=SEC[(k+1)%m];for(let i=0;i<q;i++){const j=(i+1)%q;mk(P0[i],P0[j],P1[j]);mk(P0[i],P1[j],P1[i]);}}
 if(!ch.closed){const A=SEC[0],B=SEC[m-1];for(let i=1;i<q-1;i++){mk(A[0],A[i+1],A[i]);mk(B[0],B[i],B[i+1]);}}
 return polys;}
function edgeCutter(f){const a=f.a,b=f.b,d=v3n(v3s(b,a)),t1=v3n(f.t1),t2=v3n(f.t2),r=Math.max(1e-4,+f.r||0.05),L=Math.hypot(...v3s(b,a)),ex=Math.max(L,r)*0.002+1e-4;
 const th=Math.acos(Math.max(-1,Math.min(1,v3d(t1,t2)))),Z=[0,0,0],O=v3a(Z,v3n([-(t1[0]+t2[0]),-(t1[1]+t2[1]),-(t1[2]+t2[2])]),r*0.6);let Q;
 if(f.kind==='chamfer')Q=[O,v3a(Z,t1,r),v3a(Z,t2,r)];
 else{const tl=r/Math.tan(th/2),bis=v3n([t1[0]+t2[0],t1[1]+t2[1],t1[2]+t2[2]]),C0=v3a(Z,bis,r/Math.sin(th/2)),T1=v3a(Z,t1,tl),T2=v3a(Z,t2,tl),u=v3n(v3s(T1,C0)),w=v3n(v3s(T2,C0)),ang=Math.acos(Math.max(-1,Math.min(1,v3d(u,w)))),vv=v3n(v3a(w,u,-v3d(u,w))),n=Math.max(6,Math.round(ang/(Math.PI/2)*16));Q=[O];for(let k=0;k<=n;k++){const t=ang*k/n;Q.push(v3a(v3a(C0,u,r*Math.cos(t)),vv,r*Math.sin(t)));}}
 // make Q counter-clockwise about d
 let nq=[0,0,0];for(let i=0;i<Q.length;i++){const p_=Q[i],q=Q[(i+1)%Q.length];nq=v3a(nq,v3x(p_,q),1);}if(v3d(nq,d)<0)Q=[Q[0]].concat(Q.slice(1).reverse());
 const A0=v3a(a,d,-ex),B0=v3a(b,d,ex),P0=Q.map(q=>v3a(A0,q,1)),P1=Q.map(q=>v3a(B0,q,1)),polys=[],mk=(V,n)=>polys.push({v:V,n,w:v3d(n,V[0])});
 for(let i=1;i<Q.length-1;i++){mk([P0[0],P0[i+1],P0[i]],[-d[0],-d[1],-d[2]]);mk([P1[0],P1[i],P1[i+1]],d);}
 for(let i=0;i<Q.length;i++){const j=(i+1)%Q.length;mk([P0[i],P0[j],P1[j],P1[i]],v3n(v3x(v3s(Q[j],Q[i]),d)));}return polys;}
function ePickAt(x,y){const E=CADV._e3||[];let best=null,bd=16;for(const e of E){const[A,B]=[e.A,e.B],dx=B[0]-A[0],dy=B[1]-A[1],l2=dx*dx+dy*dy||1e-9,t=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/l2)),d=Math.hypot(A[0]+dx*t-x,A[1]+dy*t-y);if(d<bd){bd=d;best=e;}}
 if(!best)return false;const c=CD(),ep=CADV.epick,vi=LANG==='vi';cPush();c.feats.push({id:cid(),type:'edgeR',op:'cut',on:true,kind:ep.k,r:+ep.r,a:best.a.map(r4),b:best.b.map(r4),t1:best.t1.map(v=>+v.toFixed(6)),t2:best.t2.map(v=>+v.toFixed(6)),cc:!!best.cc,chain:ep.chain!==false});persist();cad3D();toast((ep.k==='chamfer'?(vi?'Vát cạnh C':'Chamfer C'):(vi?'Bo cạnh R':'Round R'))+(+(+ep.r).toFixed(4))+(c.units==='mm'?' mm':'"'));return true;}
function f3Target(){const c=CD(),F=(c.feats||[]).filter(f=>f.on!==false);return F.find(f=>f.id===CADV.fedit&&(f.type==='extrude'))||F.filter(f=>f.type==='extrude').pop()||null;}
function edge3(kind){const vi=LANG==='vi',f=f3Target(),c=CD();if(!f){toast(vi?'Chưa có khối đùn để bo / vát':'No extrude to round / chamfer yet');return;}cPush();const want=kind==='round'?'fillet':'chamfer';if(f.topK===want){f.topK='';}else{f.topK=want;f.topR=+(Math.min((+f.topR||0)||(c.units==='mm'?1.5:0.06),Math.abs(+f.h||1)/3)).toFixed(4);}CADV.fedit=f.id;CADV.fly3=null;persist();rCad();toast(f.topK?(vi?(want==='fillet'?'Bo cạnh trên R':'Vát cạnh trên C')+f.topR:(want==='fillet'?'Top edges R':'Top edges C')+f.topR):(vi?'Bỏ bo / vát':'Edge treatment off'));}
/* quick solids: sketch on a free spot + an extrude feature */
function prim3(kind){const c=CD(),vi=LANG==='vi',mm=c.units==='mm',k=mm?25.4:1,R=cSolid(),b=R.ps.length?SO.box(R.ps):null;const x0=b?rr(b[3]+0.5*k):0,y0=0;cPush();const ids=[];const add=e=>{e.id=cid();c.ents.push(e);ids.push(e.id);return e;};
 if(kind==='box')add({t:'rect',x:x0,y:y0,w:2*k,h:1*k,r:0});
 else if(kind==='cyl')add({t:'circle',c:[x0+0.5*k,y0+0.5*k],r:0.5*k});
 else if(kind==='tube'){add({t:'circle',c:[x0+0.5*k,y0+0.5*k],r:0.5*k});add({t:'circle',c:[x0+0.5*k,y0+0.5*k],r:0.3*k});}
 else if(kind==='plate'){add({t:'rect',x:x0,y:y0,w:3*k,h:2*k,r:0.125*k});for(const[px,py]of[[0.35,0.35],[2.65,0.35],[0.35,1.65],[2.65,1.65]])add({t:'circle',c:[x0+px*k,y0+py*k],r:0.1325*k});}
 const f={id:cid(),type:'extrude',op:'join',on:true,prof:ids,prof2:[],path:[],axis:'x',angle:360,start:0,plane:'XY',off:0,mv:[0,0,0],h:(kind==='plate'?0.375:kind==='box'?0.75:1)*k,dir:'up',z0:0,draft:0,topK:'',topR:0.06*k,botK:'',botR:0.06*k,shell:0,shellOpen:'top'};
 if(c.base!==false&&c.ents.length===ids.length)c.base=false;c.feats=c.feats||[];c.feats.push(f);CADV.fedit=f.id;CADV.ptab='f3d';CADV.fly3=null;persist();rCad();
 toast(vi?({box:'Đã thêm hộp',cyl:'Đã thêm trụ',tube:'Đã thêm ống',plate:'Đã thêm tấm có 4 lỗ'})[kind]+' — sửa kích thước trong Cad, chiều cao ở thẻ Khối':'Added — edit sizes in Cad, height in the Solids card');}
/* solid properties: size, volume, area, weight */
function solidProps(ps){let V=0,A=0;for(const p of ps){const v=p.v;for(let i=1;i<v.length-1;i++){const a=v[0],b=v[i],c_=v[i+1];V+=(a[0]*(b[1]*c_[2]-b[2]*c_[1])-a[1]*(b[0]*c_[2]-b[2]*c_[0])+a[2]*(b[0]*c_[1]-b[1]*c_[0]))/6;const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c_[0]-a[0],c_[1]-a[1],c_[2]-a[2]];A+=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2;}}return{V:Math.abs(V),A};}
function info3HTML(){const vi=LANG==='vi',c=CD(),R=cSolid(),ps=R.ps||[];if(!ps.length)return`<div class="card"><p class="sub" style="margin:0">${vi?'Chưa có khối 3D.':'No 3D solid yet.'}</p></div>`;
 const b=SO.box(ps),P=solidProps(ps),mm=c.units==='mm',u=mm?'mm':'in',m=mat(),kk=matKeyC(m.id),dens=DENS[kk]||0.1,lb=(mm?P.V/16387.064:P.V)*dens,f_=v=>(+v).toFixed(mm?2:4),ne=Object.keys(R.err||{}).length;
 return`<div class="card"><h2>${vi?'Thông số khối':'Solid properties'}</h2><div class="kpi"><div><span>${vi?'Kích thước':'Size'}</span><b class="kt">${f_(b[3]-b[0])} × ${f_(b[4]-b[1])} × ${f_(b[5]-b[2])} ${u}</b></div><div><span>${vi?'Thể tích':'Volume'}</span><b>${f_(P.V)} ${u}³</b></div><div><span>${vi?'Diện tích mặt':'Surface area'}</span><b>${f_(P.A)} ${u}²</b></div><div><span>${vi?'Khối lượng':'Weight'} (${esc(vi?m.vi:m.en)})</span><b class="kt">${lb.toFixed(3)} lb · ${(lb*0.4536).toFixed(3)} kg</b></div><div><span>${vi?'Mặt':'Faces'}</span><b>${ps.length}</b></div><div><span>${vi?'Tính năng':'Features'}</span><b>${(c.feats||[]).length}${ne?' · ⚠ '+ne:''}</b></div></div>
 <p class="sub" style="margin:8px 0 0;font-size:12.5px">${vi?'Khối lượng theo vật liệu đang chọn ở trên cùng. Thời gian tính khối':'Weight uses the material picked at the top. Solid built in'} ${Math.round(R.ms||0)} ms.</p></div>`;}

/* section cap: chain the cut edges into loops, bridge holes into their outer loop, triangulate */
function secCaps(ps0){const S_=CADV.sec;if(!S_||!ps0.length)return[];const b=SO.box(ps0),ax='xyz'.indexOf(S_.ax),cut=b[ax]+(b[ax+3]-b[ax])*S_.t/100,u=(ax+1)%3,v=(ax+2)%3,seg=[];
 for(const p of ps0){const V=p.v,X=[];for(let i=0;i<V.length;i++){const a=V[i],c_=V[(i+1)%V.length],da=a[ax]-cut,dc=c_[ax]-cut;if((da<0&&dc>=0)||(da>=0&&dc<0)){const t=da/(da-dc);X.push([a[u]+(c_[u]-a[u])*t,a[v]+(c_[v]-a[v])*t]);}}if(X.length>=2)seg.push([X[0],X[1]]);}
 if(!seg.length)return[];const tol=Math.max(1e-6,(b[3]-b[0]+b[4]-b[1]+b[5]-b[2])*1e-6),K=q=>Math.round(q[0]/tol/50)+','+Math.round(q[1]/tol/50);const adj=new Map();seg.forEach((sg,i)=>{for(const e of[0,1]){const k=K(sg[e]);if(!adj.has(k))adj.set(k,[]);adj.get(k).push([i,e]);}});
 const used=new Set(),loops=[];for(let i=0;i<seg.length;i++){if(used.has(i))continue;used.add(i);const L=[seg[i][0],seg[i][1]];let cur=seg[i][1],guard=0;while(guard++<seg.length+2){const nx=(adj.get(K(cur))||[]).find(([j])=>!used.has(j));if(!nx)break;used.add(nx[0]);const q=seg[nx[0]][1-nx[1]];if(K(q)===K(L[0]))break;L.push(q);cur=q;}if(L.length>=3)loops.push(L);}
 const A2=L=>{let a=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;},pin=(p,L)=>{let c_=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[i],d=L[j];if((a[1]>p[1])!==(d[1]>p[1])&&p[0]<(d[0]-a[0])*(p[1]-a[1])/(d[1]-a[1])+a[0])c_=!c_;}return c_;};
 if(window._secLoopsOut){window._secLoopsOut=loops;return[];}
 const depth=loops.map((L,i)=>loops.filter((M,j)=>j!==i&&pin(L[0],M)).length),out=[];
 loops.forEach((L,i)=>{if(depth[i]%2)return;let P=A2(L)<0?L.slice().reverse():L.slice();const holes=loops.filter((M,j)=>depth[j]===depth[i]+1&&pin(M[0],L)).map(M=>A2(M)>0?M.slice().reverse():M.slice()).sort((a,b_)=>Math.max(...b_.map(q=>q[0]))-Math.max(...a.map(q=>q[0])));
  for(const Hh of holes){let hi=0;Hh.forEach((q,k)=>{if(q[0]>Hh[hi][0])hi=k;});const hp=Hh[hi];let bi=-1,bd=1e18;P.forEach((q,k)=>{if(q[0]>=hp[0]-1e-9){const d=Math.hypot(q[0]-hp[0],q[1]-hp[1]);if(d<bd){bd=d;bi=k;}}});if(bi<0)continue;const ring=Hh.slice(hi).concat(Hh.slice(0,hi+1));P=P.slice(0,bi+1).concat(ring,[P[bi]],P.slice(bi+1));}
  let T=[];try{T=SO.triangulate(P);}catch(_){T=[];}const to3=q=>{const r=[0,0,0];r[ax]=cut;r[u]=q[0];r[v]=q[1];return r;},n=[0,0,0];n[ax]=1;for(const[a,b_,c_]of T)out.push({v:[to3(P[a]),to3(P[b_]),to3(P[c_])],n,cap:1});});return out;}
/* clip the solid by a plane for the section view */
function secClip(ps){const S_=CADV.sec;if(!S_||!ps.length)return ps;const b=SO.box(ps),ax='xyz'.indexOf(S_.ax),lo=b[ax],hi=b[ax+3],cut=lo+(hi-lo)*S_.t/100,out=[];
 for(const p of ps){const V=p.v,R_=[];for(let i=0;i<V.length;i++){const a=V[i],b_=V[(i+1)%V.length],ia=a[ax]<=cut+1e-9,ib=b_[ax]<=cut+1e-9;if(ia)R_.push(a);if(ia!==ib){const t=(cut-a[ax])/(b_[ax]-a[ax]);R_.push([a[0]+(b_[0]-a[0])*t,a[1]+(b_[1]-a[1])*t,a[2]+(b_[2]-a[2])*t]);}}if(R_.length>=3)out.push({...p,v:R_});}return out;}
document.addEventListener('click',e=>{if(S.tab!=='solid')return;const b=e.target.closest('[data-c3fly],[data-p3],[data-sec]');if(!b)return;const d=b.dataset;
 if(d.c3fly!=null){const g=+d.c3fly;CADV.fly3=CADV.fly3===g?null:g;rCad();return;}
 if(d.p3==='round'||d.p3==='cham'){edge3(d.p3);return;}if(d.p3==='m3'){CADV.m3=CADV.m3?null:{pts:[]};CADV.epick=null;CADV.fly3=null;rCad();return;}if(d.p3==='epick'){CADV.m3=null;const mm=CD().units==='mm';CADV.epick=CADV.epick?null:{k:'fillet',r:mm?2:0.06};CADV.pp=false;CADV.fly3=null;rCad();return;}if(d.p3==='ek'){CADV.epick.k=d.k;rCad();return;}if(d.p3==='echain'){CADV.epick.chain=CADV.epick.chain===false;rCad();return;}if(d.p3==='eundo'){const c=CD(),i=(c.feats||[]).map(f=>f.type).lastIndexOf('edgeR');if(i>=0){cPush();c.feats.splice(i,1);persist();rCad();}return;}if(d.p3==='pp'){CADV.pp=!CADV.pp;CADV.fly3=null;if(CADV.pp&&!f3Target())toast(LANG==='vi'?'Chưa có khối đùn':'No extrude yet');rCad();return;}
 if(d.p3){undoNow&&undoNow();prim3(d.p3);return;}
 if(d.sec){if(d.sec==='toggle')CADV.sec=CADV.sec?null:{ax:'z',t:50};else if(d.sec==='off')CADV.sec=null;else CADV.sec={...(CADV.sec||{t:50}),ax:d.sec};CADV.fly3=null;rCad();}});
document.addEventListener('input',e=>{if(e.target.id==='ep3r'&&CADV.epick){const v=+e.target.value;if(v>0)CADV.epick.r=v;return;}if(e.target.id==='pp3r'){const f=f3Target();if(!f)return;f.h=+(+e.target.value).toFixed(4)*(f.dir==='down'?1:1);const sp=$('#pp3v');if(sp)sp.textContent=fl(f.h*(CD().units==='mm'?1/25.4:1));cad3D();clearTimeout(window._ppT);window._ppT=setTimeout(persist,400);return;}if(e.target.id!=='sec3r'||!CADV.sec)return;CADV.sec.t=+e.target.value;cad3D();});
function cad3D(){const cv=$('#cad3d');if(!cv)return;const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(!r.width)return;cv.width=r.width*dpr;cv.height=r.height*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);const W=r.width,H=r.height;g.clearRect(0,0,W,H);
 const c=CD(),vi=LANG==='vi',info=$('#cad3i');let R;try{R=cSolid();}catch(e){R={ps:[],err:{x:e.message}};}const ps0=R.ps||[],ps=S.tab==='solid'&&CADV.sec?secClip(ps0).concat(secCaps(ps0)):ps0;
 const ne=Object.keys(R.err||{}).length;
 if(!ps.length){g.fillStyle=isDark()?'#9aa6b2':'#6b737a';g.font=(W<320?'12px':'13px')+' Inter,system-ui,sans-serif';g.textAlign='center';const msg=W<320?(vi?'Chưa có khối 3D — vẽ hình kín hoặc thêm Đùn / Xoay':'No 3D solid yet — draw a closed shape or add Extrude / Revolve'):(vi?'Vẽ một hình kín, hoặc thêm tính năng 3D (Đùn / Xoay / Quét / Loft)':'Draw a closed shape, or add a 3D feature (Extrude / Revolve / Sweep / Loft)');const words=msg.split(' '),lines=[];let ln='';for(const w_ of words){const tt=ln?ln+' '+w_:w_;if(g.measureText(tt).width>W-24&&ln){lines.push(ln);ln=w_;}else ln=tt;}if(ln)lines.push(ln);lines.forEach((l,i)=>g.fillText(l,W/2,H/2+(i-(lines.length-1)/2)*16));if(info)info.textContent=ne?'⚠ '+ne:'';return;}
 const b=SO.box(ps0.length?ps0:ps),yaw=CADV.yaw,pitch=CADV.pitch,zm=CADV.zoom||1;const span=Math.max(Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2]),0.1)*1.08/zm;
 const cam={cx:(b[0]+b[3])/2+(CADV.pan3?CADV.pan3[0]:0),cy:(b[1]+b[4])/2+(CADV.pan3?CADV.pan3[1]:0),zc:(b[2]+b[5])/2+(CADV.pan3?CADV.pan3[2]||0:0),yaw,pitch,span};cam.sc=Math.min(W,H)/span*0.95;CADV._sc=cam.sc;
 const mc=hexRGB(mat().color||'#b8c0c8').map(v=>v/255);
 const wire=CADV.shade===false;const capC=[0.86,0.33,0.24];const ok=wire?true:glScene(g,W,H,dpr,cam,G=>{for(const p of ps){const V=p.v;for(let i=1;i<V.length-1;i++)G.tri(V[0],V[i],V[i+1],p.cap?capC:mc,p.n);}});
 const cyw=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const PJ=(x,y,z)=>{const dx=x-cam.cx,dy=y-cam.cy,xr=dx*cyw-dy*syw,yr=dx*syw+dy*cyw,zz=z-cam.zc;return[W/2+xr*cam.sc,H/2+0.02*H-(yr*cp+zz*sp)*cam.sc,yr*sp-zz*cp];};
 if(wire){const E=new Map(),K=v=>v.map(x=>x.toFixed(4)).join(',');for(const p of ps){const V=p.v;for(let i=0;i<V.length;i++){const a=V[i],b_=V[(i+1)%V.length],ka=K(a),kb=K(b_),key=ka<kb?ka+'|'+kb:kb+'|'+ka;const r_=E.get(key);if(r_)r_.n.push(p.n);else E.set(key,{a,b:b_,n:[p.n]});}}g.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#ffb020';g.lineWidth=1.3;g.beginPath();for(const[,ed]of E){const n=ed.n;if(n.length===2&&Math.abs(n[0][0]*n[1][0]+n[0][1]*n[1][1]+n[0][2]*n[1][2])>0.985)continue;const A=PJ(...ed.a),B_=PJ(...ed.b);g.moveTo(A[0],A[1]);g.lineTo(B_[0],B_[1]);}g.stroke();}
 if(!ok){const L=[-syw*sp,-cyw*sp,cp],T_=[];for(const p of ps){const V=p.v.map(v=>PJ(v[0],v[1],v[2]));const d=V.reduce((s,q)=>s+q[2],0)/V.length;T_.push({V,d,l:Math.abs(p.n[0]*L[0]+p.n[1]*L[1]+p.n[2]*L[2])});}T_.sort((u,v)=>v.d-u.d);
  for(const t_ of T_){g.beginPath();t_.V.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();const k=0.35+0.65*t_.l;g.fillStyle=`rgb(${Math.round(mc[0]*255*k)},${Math.round(mc[1]*255*k)},${Math.round(mc[2]*255*k)})`;g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=0.5;g.stroke();}}
 if(CADV.m3&&S.tab==='solid'){const SE=sharpEdges(ps0),seen=new Map();for(const e of SE)for(const q of[e.a,e.b]){const k=q.map(v=>v.toFixed(4)).join(',');if(!seen.has(k))seen.set(k,q);}CADV._v3=[...seen.values()].map(q=>({q,P:PJ(...q)}));g.fillStyle='rgba(36,87,214,.55)';for(const v of CADV._v3){g.beginPath();g.arc(v.P[0],v.P[1],2.6,0,7);g.fill();}
  const M=CADV.m3.pts||[];M.forEach(q=>{const P_=PJ(...q);g.fillStyle='#2457d6';g.beginPath();g.arc(P_[0],P_[1],6,0,7);g.fill();});if(M.length===2){const A=PJ(...M[0]),B_=PJ(...M[1]);g.strokeStyle='#2457d6';g.lineWidth=2.5;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B_[0],B_[1]);g.stroke();const dx=M[1][0]-M[0][0],dy=M[1][1]-M[0][1],dz=M[1][2]-M[0][2],t_=fl3(Math.hypot(dx,dy,dz))+'  (ΔX '+fl3(Math.abs(dx))+' ΔY '+fl3(Math.abs(dy))+' ΔZ '+fl3(Math.abs(dz))+')';g.font='bold 12.5px Inter,system-ui,sans-serif';const tw=g.measureText(t_).width,mx=Math.max(tw/2+6,Math.min(W-tw/2-6,(A[0]+B_[0])/2)),my=(A[1]+B_[1])/2-14;g.fillStyle='rgba(255,255,255,.92)';g.fillRect(mx-tw/2-6,my-11,tw+12,22);g.fillStyle='#2457d6';g.textAlign='center';g.fillText(t_,mx,my+4);}}
 if(CADV.epick&&S.tab==='solid'){const SE=sharpEdges(ps0);CADV._e3=SE.map(e=>{const A=PJ(...e.a),B_=PJ(...e.b);return{...e,A,B:B_};});g.lineWidth=2.2;g.setLineDash([]);for(const cc of[false,true]){g.strokeStyle=cc?'#13b5a5':'#ff5a8a';g.beginPath();for(const e of CADV._e3)if(!!e.cc===cc){g.moveTo(e.A[0],e.A[1]);g.lineTo(e.B[0],e.B[1]);}g.stroke();}}
 if(S.tab==='solid'&&typeof m3Draw==='function')try{m3Draw(g,PJ,W,H,ps0);}catch(e){console.warn(e);}
 // axis triad
 const o=S.tab==='solid'?[30,H-34]:[30,28];[[1,0,0,'#d93a3a','X'],[0,1,0,'#1c9b5f','Y'],[0,0,1,'#2457d6','Z']].forEach(([x,y,z,col,l])=>{const xr=x*cyw-y*syw,yr=x*syw+y*cyw,v=yr*cp+z*sp;const e=[o[0]+xr*20,o[1]-v*20];g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(e[0],e[1]);g.stroke();g.fillStyle=col;g.font='bold 10px Barlow';g.textAlign='center';g.fillText(l,o[0]+(e[0]-o[0])*1.35,o[1]+(e[1]-o[1])*1.35+3);});
 if(info){const v=SO.volume(ps),u=c.units==='mm'?'mm³':'in³';info.textContent=fl3(b[3]-b[0])+' × '+fl3(b[4]-b[1])+' × '+fl3(b[5]-b[2])+' · V '+(+v.toFixed(c.units==='mm'?0:3))+' '+u+(ne?' · ⚠ '+ne:'');}}
const fl3=v=>(+(+v).toFixed(CD().units==='mm'?2:3)).toString();
function cadSend3D(){const c=CD(),vi=LANG==='vi',R=cSolid();if(!R.ps.length){toast(vi?'Chưa có khối 3D':'No 3D solid yet');return;}const T=SO.tris(R.ps),name=(S.hdr.name||'CAD-PART').replace(/[^A-Za-z0-9_-]/g,'')+'.stl';
 undoNow();WARN=[];S.ref=null;S.pdfInfo=null;PDFDOC=null;S.meshT=T;
 try{let M=C.meshLevels(T,1e-3);
  // the 2.5D outline comes from the top face; when a boss sits on a plate, use the biggest flat outline instead so stock and the outside contour cover the whole part
  const lv=M.levels.slice().sort((a,b)=>b.z-a.z),top=lv[0];let big=null;for(const L of lv)for(const l of L.loops){const a=C.area(l);if(a>0&&(!big||a>big.a))big={l,a,L};}
  const topA=top?top.loops.reduce((s_,l)=>s_+Math.max(0,C.area(l)),0):0;
  if(big&&top&&big.L!==top&&big.a>topA*1.02)M={...M,levels:M.levels.map(L=>L===top?{...L,loops:[big.l,...top.loops.filter(l=>C.area(l)<0)]}:L)};
  importMesh(M,name,c.units==='mm'?'mm':'in',null);S.ops.forEach(o=>{if(o.type==='surfRough'||o.type==='surfFinish')o.on=true;});}catch(e){WARN.push(name+': '+e.message);}
 const cur=mach();if(!['mill','m3d','m4','m5'].includes(mtypeOf(cur))){const id=(C.MACHINES.find(m=>m.id==='vf3ss')||C.MACHINES.find(m=>mtypeOf(m)==='mill')).id;const el=$('#selMachine');el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));}
 S.millK='m3d';buildProgram();VIEW.fitted=false;S.tab='program';persist();render();toast(vi?'Đã gửi khối 3D sang chương trình (đường dao 3D)':'3D solid sent to the program (3D toolpaths)');}
function cadImportPick(){const f=document.createElement('input');f.type='file';f.accept='.dxf,.DXF';f.onchange=async()=>{const x=f.files[0];if(x)cadImportDXF(await x.text(),x.name);};f.click();}
function cadImportDXF(txt,name){const c=CD(),vi=LANG==='vi';let P;try{P=C.parseDXF(txt,1e-4);}catch(e){toast((vi?'Không đọc được DXF: ':'Cannot read the DXF: ')+e.message);return;}
 const fu=P.units==='mm'?'mm':'in',sk=c.ents.length?c.units:fu,k=fu===sk?1:(fu==='mm'?1/25.4:25.4),q=v=>Math.round(v*k*1e5)/1e5,pt=p=>[q(p[0]),q(p[1])],dep=d=>d===null?'thru':d===undefined?'':Math.round(d*k*1e5)/1e5;
 const out=[];const arcFrom=(A)=>{// fit a run of points on one circle → arc
  if(A.length<5)return null;const[a,b,c_]=[A[0],A[Math.floor(A.length/2)],A[A.length-1]];const d=2*(a[0]*(b[1]-c_[1])+b[0]*(c_[1]-a[1])+c_[0]*(a[1]-b[1]));if(Math.abs(d)<1e-12)return null;
  const ux=((a[0]**2+a[1]**2)*(b[1]-c_[1])+(b[0]**2+b[1]**2)*(c_[1]-a[1])+(c_[0]**2+c_[1]**2)*(a[1]-b[1]))/d,uy=((a[0]**2+a[1]**2)*(c_[0]-b[0])+(b[0]**2+b[1]**2)*(a[0]-c_[0])+(c_[0]**2+c_[1]**2)*(b[0]-a[0]))/d,r=Math.hypot(a[0]-ux,a[1]-uy);
  if(!(r>1e-6)||A.some(p=>Math.abs(Math.hypot(p[0]-ux,p[1]-uy)-r)>Math.max(1e-3,r*2e-3)))return null;let a0=Math.atan2(a[1]-uy,a[0]-ux)*180/Math.PI,a1=Math.atan2(c_[1]-uy,c_[0]-ux)*180/Math.PI;const cr=(b[0]-a[0])*(c_[1]-a[1])-(b[1]-a[1])*(c_[0]-a[0]);if(cr<0){const t_=a0;a0=a1;a1=t_;}return{t:'arc',c:[ux,uy],r,a0,a1};};
 for(const pc of P.pieces){const V=pc.pts.slice();if(pc.closed&&V.length)V.push(V[0]);const D=dep(pc.depth);
  // split the polyline into straight runs and arc runs (DXF arcs arrive as many short segments)
  let i=0;while(i<V.length-1){let j=i+1;let best=null;for(let e=Math.min(V.length-1,i+400);e>=i+4;e--){const ar=arcFrom(V.slice(i,e+1));if(ar){best={e,ar};break;}}
   if(best){out.push({...best.ar,c:pt(best.ar.c),r:q(best.ar.r),a0:Math.round(best.ar.a0*1e4)/1e4,a1:Math.round(best.ar.a1*1e4)/1e4,depth:D});i=best.e;}else{out.push({t:'line',a:pt(V[i]),b:pt(V[j]),depth:D});i=j;}}}
 for(const ci of P.circles)out.push({t:'circle',c:pt([ci.x,ci.y]),r:q(ci.r),depth:dep(ci.depth)});
 const ents=out.filter(e=>e.t!=='line'||Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])>1e-6);if(!ents.length){toast(vi?'File DXF không có nét nào dùng được':'No usable geometry in that DXF');return;}
 cPush();if(!c.ents.length){c.units=sk;c.grid=sk==='mm'?1:0.125;}ents.forEach(e=>c.ents.push({id:cid(),...e}));const th=(P.texts||[]).map(x=>String(x.text||x)).join(' ').match(/THICK=([\d.]+)/);{const ki=fu==='mm'?1/25.4:1;const nd={u:fu,texts:(P.texts||[]).map(x=>({text:x.text,x:x.x*ki,y:x.y*ki,h:x.h*ki})).slice(0,400),dims:(P.dims||[]).map(d=>({text:d.text,val:d.val!=null?d.val*ki:null})).slice(0,300)};if(nd.texts.length||nd.dims.length)c.dwg=nd;}if(th)c.T=+th[1];
 CADV.view=null;CADV.sel=null;CADV.msel=[];persist();rCad();toast((vi?'Đã nhập ':'Imported ')+ents.length+(vi?' hình từ ':' shapes from ')+name+(fu!==sk?(vi?' (đổi '+fu+' → '+sk+')':' ('+fu+' → '+sk+')'):''));}
function cMeshPolys(f){const P=f.pos,o=[+f.dx||0,+f.dy||0,+f.dz||0],out=[];for(let i=0;i+8<P.length;i+=9){const V=[[P[i]+o[0],P[i+1]+o[1],P[i+2]+o[2]],[P[i+3]+o[0],P[i+4]+o[1],P[i+5]+o[2]],[P[i+6]+o[0],P[i+7]+o[1],P[i+8]+o[2]]];const a=V[0],b=V[1],c_=V[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c_[0]-a[0],c_[1]-a[1],c_[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n);if(l<1e-12)continue;n=n.map(x=>x/l);out.push({v:V,n,w:n[0]*a[0]+n[1]*a[1]+n[2]*a[2]});}return out;}
function cadBase3(){return(S.hdr.name||'CAD-PART').replace(/[^A-Za-z0-9_-]/g,'')||'CAD-PART';}
function cadSTEP3(){const R=cSolid(),vi=LANG==='vi';if(!R.ps.length){toast(vi?'Chưa có khối 3D':'No 3D solid yet');return;}const b=cadBase3(),k=CD().units==='mm'?1:25.4;saveFile(b+'.step',new TextEncoder().encode(stepText(R.ps.map(p=>p.v),b.toUpperCase(),k)));}
function cadOBJ(){const R=cSolid(),vi=LANG==='vi';if(!R.ps.length){toast(vi?'Chưa có khối 3D':'No 3D solid yet');return;}const b=cadBase3(),V=new Map(),L=['# MINI CAM by Ryan Nguyen — units: '+(CD().units||'in'),'o '+b],F=[];const vid=p=>{const k=p.map(x=>(+x).toFixed(5)).join(' ');if(!V.has(k)){V.set(k,V.size+1);L.push('v '+k);}return V.get(k);};
 for(const p of R.ps){const ids=p.v.map(vid);if(new Set(ids).size>=3)F.push('f '+ids.join(' '));}saveFile(b+'.obj',new TextEncoder().encode(L.concat(F).join('\n')+'\n'));}
function cadImp3Pick(){const f=document.createElement('input');f.type='file';f.accept='.step,.stp,.STEP,.STP,.stl,.STL';f.onchange=async()=>{const x=f.files[0];if(!x)return;const vi=LANG==='vi';try{let r;if(/\.stl$/i.test(x.name)){r={tris:C.parseSTL(await x.arrayBuffer()).flat(),mmK:CD().units==='mm'?1:25.4,ok:0,skip:{}};r.unknownUnit=true;}else r=stepTris(await x.text());cadAddMesh(r,x.name);}catch(e){toast((vi?'Không đọc được file: ':'Cannot read the file: ')+e.message);}};f.click();}
function cadAddMesh(r,name){const c=CD(),vi=LANG==='vi';if(!r.tris.length){toast(vi?'Không dựng được mặt nào':'No faces could be built');return;}let T=r.tris;if(T.length/9>30000){toast(vi?'File quá nặng (>30 000 tam giác)':'File too heavy (>30,000 triangles)');return;}
 const k=(c.units==='mm'?1:1/25.4)*(r.mmK||1);const pos=T.map(v=>Math.round(v*k*1e4)/1e4);let zmin=Infinity;for(let i=2;i<pos.length;i+=3)zmin=Math.min(zmin,pos[i]);
 cPush();c.feats=c.feats||[];c.feats.push({id:cid(),type:'mesh',op:'join',on:true,name:name.replace(/\.\w+$/,''),pos,dx:0,dy:0,dz:0});if(!c.ents.length)c.base=false;CADV.ptab='f3d';persist();rCad();
 const E_=Object.entries(r.skip||{}),ap=E_.filter(([a])=>a[0]==='~').reduce((t,[,b])=>t+b,0),sk=E_.filter(([a])=>a[0]!=='~').map(([a,b])=>a+'×'+b).join(', ');toast((vi?'Đã nhập ':'Imported ')+(pos.length/9|0)+(vi?' tam giác':' triangles')+(ap?(vi?` · ${ap} mặt cong dựng gần đúng`:` · ${ap} curved faces approximated`):'')+(sk?(vi?' · bỏ qua: ':' · skipped: ')+sk:''));}
/* STEP (AP203/214) → triangles: planes, cylinders and cones; lines, circles, ellipses, splines (control polygon). Ported from EasyCAM. */
function stepTris(text){if(!/ISO-10303-21/.test(text))throw new Error(LANG==='vi'?'không phải file STEP':'not a STEP file');
 const data=text.slice(text.indexOf('DATA;')+5,text.lastIndexOf('ENDSEC')),E=new Map();const re=/#(\d+)\s*=\s*([\s\S]*?);\s*(?=#\d+\s*=|$)/g;let m;
 const args=s=>{let i=0;const val=()=>{while(/\s/.test(s[i]))i++;const ch=s[i];
   if(ch==='('){i++;const o=[];while(true){while(/\s/.test(s[i]))i++;if(s[i]===')'){i++;return o;}o.push(val());while(/\s/.test(s[i]))i++;if(s[i]===',')i++;if(i>s.length)return o;}}
   if(ch==="'"){let j=i+1;while(j<s.length&&!(s[j]==="'"&&s[j+1]!=="'"))j+=s[j]==="'"?2:1;const v=s.slice(i+1,j);i=j+1;return v;}
   if(ch==='#'){const mm=s.slice(i).match(/^#(\d+)/);i+=mm[0].length;return{r:+mm[1]};}
   if(ch==='.'){const mm=s.slice(i).match(/^\.([A-Z_]+)\./);i+=mm[0].length;return mm[1];}
   if(ch==='$'||ch==='*'){i++;return null;}
   const ty=s.slice(i).match(/^[A-Z_]+\s*\(/);if(ty){i+=ty[0].length-1;return{typed:ty[0].slice(0,-1).trim(),v:val()};}
   const n=s.slice(i).match(/^[-+]?[\d.]+(E[-+]?\d+)?/i);if(!n){i++;return null;}i+=n[0].length;return +n[0];};return val();};
 while((m=re.exec(data))){const body=m[2].trim(),t=body.match(/^([A-Z0-9_]+)\s*\(/);try{E.set(+m[1],t?{t:t[1],a:args(body.slice(t[0].length-1))}:{t:'COMPLEX',raw:body});}catch(e){}}
 const g=id=>E.get(id&&id.r!=null?id.r:id),TAU=Math.PI*2;
 const mmK=/CONVERSION_BASED_UNIT\s*\(\s*'INCH'/i.test(text)?25.4:/SI_UNIT\s*\(\s*\$\s*,\s*\.METRE\./.test(text)&&!/\.MILLI\./.test(text)?1000:1;
 const pt=r=>g(r).a[1].slice(0,3),dir=r=>{const v=g(r).a[1],l=Math.hypot(...v)||1;return v.map(x=>x/l);};
 const sub=(a,b)=>a.map((v,k)=>v-b[k]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add3=(a,b,s_=1)=>a.map((v,k)=>v+b[k]*s_);
 const ax=r=>{const e=g(r),o=pt(e.a[1]),z=e.a[2]?dir(e.a[2]):[0,0,1];let x=e.a[3]?dir(e.a[3]):(Math.abs(z[2])<.9?[0,0,1]:[1,0,0]);const d=dot(x,z);x=x.map((v,k)=>v-d*z[k]);const l=Math.hypot(...x);x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return{o,x,y,z};};
 const edgePts=oe=>{const O=g(oe),ec=g(O.a[3]),fwd=O.a[4]!=='F',v1=pt(g(ec.a[1]).a[1]),v2=pt(g(ec.a[2]).a[1]),cur=g(ec.a[3]),same=ec.a[4]!=='F';let pts;
  if(cur.t==='CIRCLE'||cur.t==='ELLIPSE'){const A=ax(cur.a[1]),R=cur.a[2],R2=cur.t==='ELLIPSE'?cur.a[3]:R;const an=p=>{const d=sub(p,A.o);return Math.atan2(dot(d,A.y)/R2,dot(d,A.x)/R);};let a0=an(v1),a1=an(v2);if(!same)[a0,a1]=[a1,a0];let sw=a1-a0;while(sw<=1e-9)sw+=TAU;if(Math.hypot(...sub(v1,v2))<1e-6)sw=TAU;const n=Math.max(4,Math.ceil(sw/(TAU/64)));pts=[];for(let k=0;k<=n;k++){const a=a0+sw*k/n;pts.push(add3(add3(A.o,A.x,R*Math.cos(a)),A.y,R2*Math.sin(a)));}if(!same)pts.reverse();}
  else if(cur.t==='B_SPLINE_CURVE_WITH_KNOTS'||cur.t==='B_SPLINE_CURVE'){const cps=cur.a[2].map(r=>pt(r));pts=[v1,...(same?cps.slice(1,-1):cps.slice(1,-1).reverse()),v2];}
  else pts=[v1,v2];if(!fwd)pts.reverse();return pts;};
 const area2=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;};
 const tris=[];let ok=0;const skip={};
 for(const[,e]of E){
  if(e.t==='FACE'){try{e.a[1].forEach(b=>{const B=g(b),L=g(B.a[1]);if(!L||L.t!=='POLY_LOOP')return;const q=L.a[1].map(pt);for(let k=1;k+1<q.length;k++)tris.push(...q[0],...q[k],...q[k+1]);});ok++;}catch(er){skip.err=(skip.err||0)+1;}continue;}
  if(e.t!=='ADVANCED_FACE'&&e.t!=='FACE_SURFACE')continue;
  try{const surf=g(e.a[2]),same=e.a[3]!=='F';
   const loops=e.a[1].map(b=>{const B=g(b),L=g(B.a[1]);if(!L)return null;let pts=[];if(L.t==='POLY_LOOP')pts=L.a[1].map(pt);else if(L.t==='EDGE_LOOP')L.a[1].forEach(oe=>{const q=edgePts(oe);pts=pts.concat(pts.length?q.slice(1):q);});else return null;if(pts.length>1&&Math.hypot(...sub(pts[0],pts[pts.length-1]))<1e-6)pts.pop();return{pts,outer:B.t==='FACE_OUTER_BOUND'};}).filter(Boolean);
   if(!loops.length)continue;
   let A0=null;if(surf.t!=='PLANE'&&surf.t!=='CYLINDRICAL_SURFACE'&&surf.t!=='CONICAL_SURFACE'){const P=(loops.find(l=>l.outer)||loops[0]).pts;if(P.length<3){skip[surf.t]=(skip[surf.t]||0)+1;continue;}let n=[0,0,0],o=[0,0,0];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);o=add3(o,a,1/P.length);}const l=Math.hypot(...n);if(l<1e-12){skip[surf.t]=(skip[surf.t]||0)+1;continue;}const z=n.map(v=>v/l);let x=Math.abs(z[2])<.9?[0,0,1]:[1,0,0];const d=dot(x,z);x=x.map((v,k)=>v-d*z[k]);const lx=Math.hypot(...x);x=x.map(v=>v/lx);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];A0={o,x,y,z};skip['~'+surf.t]=(skip['~'+surf.t]||0)+1;}
   if(surf.t==='PLANE'||A0){const A=A0||ax(surf.a[1]),to2=p=>{const d=sub(p,A.o);return[dot(d,A.x),dot(d,A.y)];};
    let outer=loops.find(l=>l.outer)||loops.reduce((a,b)=>Math.abs(area2(b.pts.map(to2)))>Math.abs(area2(a.pts.map(to2)))?b:a);
    // bridge holes into the outer loop, then ear-clip
    let ring=outer.pts.map(p=>({p,q:to2(p)}));if(area2(ring.map(r=>r.q))<0)ring.reverse();
    const holes=loops.filter(l=>l!==outer).map(l=>{let h=l.pts.map(p=>({p,q:to2(p)}));if(area2(h.map(r=>r.q))>0)h.reverse();return h;}).sort((a,b)=>Math.max(...b.map(r=>r.q[0]))-Math.max(...a.map(r=>r.q[0])));
    for(const h of holes){let hi=0;h.forEach((r,i)=>{if(r.q[0]>h[hi].q[0])hi=i;});const H=h[hi].q;let bi=0,bd=Infinity;ring.forEach((r,i)=>{if(r.q[0]>=H[0]-1e-9){const d=Math.hypot(r.q[0]-H[0],r.q[1]-H[1]);if(d<bd){bd=d;bi=i;}}});if(bd===Infinity)ring.forEach((r,i)=>{const d=Math.hypot(r.q[0]-H[0],r.q[1]-H[1]);if(d<bd){bd=d;bi=i;}});
     const hs=h.slice(hi).concat(h.slice(0,hi+1));ring=ring.slice(0,bi+1).concat(hs,[ring[bi]],ring.slice(bi+1));}
    const fs=SO.triangulate(ring.map(r=>r.q));const flip=A0?false:!same;const nz=dot(A.z,[0,0,1]);
    fs.forEach(([a,b,c])=>{const P1=ring[a].p,P2=ring[b].p,P3=ring[c].p;if(flip)tris.push(...P1,...P3,...P2);else tris.push(...P1,...P2,...P3);});ok++;}
   else if(surf.t==='CYLINDRICAL_SURFACE'||surf.t==='CONICAL_SURFACE'){const A=ax(surf.a[1]),R0=surf.a[2],semi=surf.t==='CONICAL_SURFACE'?surf.a[3]*(Math.abs(surf.a[3])>6.3?Math.PI/180:1):0;
    const prm=p=>{const d=sub(p,A.o);return{th:Math.atan2(dot(d,A.y),dot(d,A.x)),h:dot(d,A.z)};};const P3=(th,h)=>{const r=R0+h*Math.tan(semi);return add3(add3(add3(A.o,A.z,h),A.x,r*Math.cos(th)),A.y,r*Math.sin(th));};
    const pp=loops.flatMap(l=>l.pts.map(prm));const h0=Math.min(...pp.map(q=>q.h)),h1=Math.max(...pp.map(q=>q.h));const ths=pp.map(q=>q.th).sort((a,b)=>a-b);let gap=0,gi=-1;for(let k=0;k<ths.length;k++){const d=(k+1<ths.length?ths[k+1]:ths[0]+TAU)-ths[k];if(d>gap){gap=d;gi=k;}}
    let t0,t1;if(gap<.3){t0=0;t1=TAU;}else{t0=gi+1<ths.length?ths[gi+1]:ths[0]+TAU;t1=ths[gi]+TAU;if(t1<t0)t1+=TAU;if(t1-t0>TAU)t1-=TAU;}
    const n=Math.max(2,Math.ceil((t1-t0)/(TAU/48)));for(let k=0;k<n;k++){const a=t0+(t1-t0)*k/n,b=t0+(t1-t0)*(k+1)/n,p1=P3(a,h0),p2=P3(b,h0),p3=P3(b,h1),p4=P3(a,h1);if(same)tris.push(...p1,...p2,...p3,...p1,...p3,...p4);else tris.push(...p1,...p3,...p2,...p1,...p4,...p3);}ok++;}
   else skip[surf.t]=(skip[surf.t]||0)+1;}catch(er){skip.err=(skip.err||0)+1;}}
 return{tris,mmK,ok,skip};}
function cadSTL(){const R=cSolid(),vi=LANG==='vi';if(!R.ps.length){toast(vi?'Chưa có khối 3D':'No 3D solid yet');return;}saveFile((S.hdr.name||'CAD-PART').replace(/[^A-Za-z0-9_-]/g,'')+'.stl',SO.stlBin(SO.tris(R.ps),'MINI CAM CAD'));}
/* ---------- panels ---------- */
function cXfCard(){const c=CD(),vi=LANG==='vi',ids=selIds();if(!ids.length)return'';const x=c.xf,N=(k,l)=>`<label class="f">${l}<input inputmode="decimal" data-xk="${k}" value="${x[k]}"></label>`;
 return`<div class="card" style="--cc:#e0701b"><h2>${vi?'Biến đổi & mảng':'Transform & pattern'} · ${ids.length} ${vi?'hình':'shape'+(ids.length>1?'s':'')}</h2>
 <label class="chip" style="margin-bottom:8px"><input type="checkbox" data-xk="copy" ${x.copy?'checked':''}> ${vi?'Giữ bản gốc (sao chép)':'Keep the original (copy)'}</label>
 <div class="fields">${N('dx','ΔX')}${N('dy','ΔY')}</div><div class="row" style="gap:6px;margin:6px 0 10px"><button class="btn sm" data-cx="move">✥ ${vi?'Dời':'Move'}</button></div>
 <div class="fields">${N('ang',vi?'Góc xoay °':'Rotate °')}${N('sc',vi?'Tỉ lệ':'Scale')}<label class="f">${vi?'Quanh tâm':'About'}<select data-xk="about"><option value="sel" ${x.about!=='pt'?'selected':''}>${vi?'Tâm hình chọn':'Selection center'}</option><option value="pt" ${x.about==='pt'?'selected':''}>${vi?'Điểm X,Y dưới':'Point X,Y below'}</option></select></label>${N('cx',vi?'Tâm X':'Center X')}${N('cy',vi?'Tâm Y':'Center Y')}</div>
 <div class="row" style="gap:6px;margin:6px 0 10px;flex-wrap:wrap"><button class="btn sm" data-cx="rot">⟲ ${vi?'Xoay':'Rotate'}</button><button class="btn sm" data-cx="scale">⤢ ${vi?'Phóng':'Scale'}</button><button class="btn sm" data-cx="mline">⟋ ${vi?'Đối xứng qua đường':'Mirror about a line'}</button><button class="btn sm ${CADV.ptPick==='center'?'pri':''}" data-cx="pickc">${ico('pin')} ${vi?'Chọn tâm':'Pick center'}</button></div>
 <div class="fields">${N('off',vi?'Offset (+ ra ngoài)':'Offset (+ out)')}</div><div class="row" style="gap:6px;margin:6px 0 10px"><button class="btn sm" data-cx="offset">⧈ Offset</button></div>
 <div class="fields">${N('nx',vi?'Số cột':'Columns')}${N('px',vi?'Bước X':'Step X')}${N('ny',vi?'Số hàng':'Rows')}${N('py',vi?'Bước Y':'Step Y')}</div><div class="row" style="gap:6px;margin:6px 0 10px"><button class="btn sm" data-cx="lpat">▦ ${vi?'Mảng thẳng':'Linear pattern'}</button></div>
 <div class="fields">${N('cn',vi?'Số bản':'Count')}${N('cang',vi?'Tổng góc °':'Total angle °')}</div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-cx="cpat">${ico('circpat')} ${vi?'Mảng tròn (quanh Tâm X,Y)':'Circular pattern (about Center X,Y)'}</button></div></div>`;}
