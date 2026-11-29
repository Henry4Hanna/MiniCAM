/* MINI CAM by Ryan Nguyen — app part 3 of 8: simulator, calculators, setup sheet, AI / drawing reading.
   The parts load in order from index.html and share one global scope. */
function sim4Draw(){const cv=$('#svc');if(!cv||!SIM||!SIM.rot)return;const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const{x0,res,nx,nth,R,R0}=SIM,len=(nx-1)*res,xc=x0+len/2,dth=2*Math.PI/nth;const cyw=Math.cos(SIMSTATE.yaw),syw=Math.sin(SIMSTATE.yaw),cp=Math.cos(SIMSTATE.pitch),sp=Math.sin(SIMSTATE.pitch);
 const span=Math.max(len,R0*2.6),sc=Math.min(W,H)/span*0.78*SIMSTATE.zoom;
 const P=(x,y,z)=>{const dx=x-xc,xr=dx*cyw-y*syw,yr=dx*syw+y*cyw;return[W/2+xr*sc,H*0.5-(yr*cp+z*sp)*sc,yr*sp-z*cp];};
 const si=Math.max(1,Math.ceil(nx/(SIMSTATE.playing?90:150))),sj=Math.max(1,Math.ceil(nth/(SIMSTATE.playing?72:120)));const base=hexRGB(mat().color),L=[-0.4,-0.5,0.77];
 const pt=(i,j)=>{const ii=Math.min(nx-1,i),jj=((j%nth)+nth)%nth,r=R[jj*nx+ii],th=jj*dth;return[x0+ii*res,r*Math.sin(th),r*Math.cos(th)];};const quads=[];
 for(let i=0;i<nx-1;i+=si)for(let j=0;j<nth;j+=sj){const a=pt(i,j),b=pt(i+si,j),c=pt(i+si,j+sj),d=pt(i,j+sj);const th=(j+sj/2)*dth;const nrm=[0,Math.sin(th),Math.cos(th)];
   const yr=nrm[1]*cyw;const lum=0.45+0.6*Math.max(0,(nrm[1]*L[1]+nrm[2]*L[2]));const A=P(...a),B=P(...b),Cc=P(...c),D=P(...d);
   const ow=SIM.own[(((j%nth)+nth)%nth)*nx+i];let col=base;if(ow>=0&&SIMSTATE.color!=='depth'){const o=S.ops[ow];const cc=hexRGB(SIMSTATE.color==='tool'?TOOLCOL[Math.max(0,S.tools.findIndex(x=>x.id===(o&&o.tool)))%TOOLCOL.length]:OPCOL[ow%OPCOL.length]);col=[cc[0]*0.62+base[0]*0.38,cc[1]*0.62+base[1]*0.38,cc[2]*0.62+base[2]*0.38];}
   else if(SIMSTATE.color==='depth'){const k=Math.min(1,(R0-R[(((j%nth)+nth)%nth)*nx+i])/Math.max(0.01,R0));col=[base[0]*(1-k)+42*k,base[1]*(1-k)+90*k,base[2]*(1-k)+160*k];}
   quads.push([(A[2]+Cc[2])/2,[A,B,Cc,D],`rgb(${Math.min(255,col[0]*lum)|0},${Math.min(255,col[1]*lum)|0},${Math.min(255,col[2]*lum)|0})`]);}
 // end caps
 for(const ii of[0,nx-1]){const ring=[];for(let j=0;j<=nth;j+=sj)ring.push(P(...pt(ii,j)));const cz=ring.reduce((a,p)=>a+p[2],0)/ring.length;quads.push([cz,ring,`rgb(${base[0]*0.55|0},${base[1]*0.55|0},${base[2]*0.55|0})`]);}
 quads.sort((a,b)=>b[0]-a[0]);for(const q of quads){const p=q[1];g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);g.closePath();g.fillStyle=q[2];g.strokeStyle=q[2];g.lineWidth=0.6;g.fill();g.stroke();}
 const s=SEGS4[Math.min(SIM.i,SEGS4.length-1)],tl=s?S.tools[s[7]]:null;
 if(tl&&SIMSTATE.sh.tool){const[x,z,a]=SIM.pos,th=a*Math.PI/180,u=[0,Math.sin(th),Math.cos(th)];const tip=P(x,z*u[1],z*u[2]),top=P(x,(z+1.2)*u[1],(z+1.2)*u[2]);g.lineCap='round';g.strokeStyle='#b9c0c6';g.lineWidth=Math.max(3,tl.dia*sc);g.beginPath();g.moveTo(tip[0],tip[1]);g.lineTo(top[0],top[1]);g.stroke();
  {const L_=Math.hypot(top[0]-tip[0],top[1]-tip[1])||1,ux=(top[0]-tip[0])/L_,uy=(top[1]-tip[1])/L_,w=Math.max(3,tl.dia*sc)/2;for(let k=0;k<4;k++){const a=SPINA+k*Math.PI/2;if(Math.cos(a)<0)continue;const off=Math.sin(a)*w;g.strokeStyle='rgba(60,64,70,.7)';g.lineWidth=1.5;g.beginPath();g.moveTo(tip[0]-uy*off,tip[1]+ux*off);g.lineTo(tip[0]+ux*L_*0.5-uy*Math.sin(a+0.8)*w,tip[1]+uy*L_*0.5+ux*Math.sin(a+0.8)*w);g.stroke();}}
  g.strokeStyle='#ff6a13';g.lineWidth=2;g.beginPath();g.arc(tip[0],tip[1],Math.max(3,tl.dia*sc/2),0,7);g.stroke();spinSpokes(g,tip[0],tip[1],Math.max(3,tl.dia*sc/2));}
 const o=s&&s[9]>=0?S.ops[s[9]]:null,info=$('#simInfo');if(info)info.textContent=(o?(s[9]+1)+' '+opLabel(o.type,o)+' · ':'')+(tl?'T'+tl.num+' · ':'')+'X'+fl(SIM.pos[0],3)+' Z'+fl(SIM.pos[1],3)+' A'+(+SIM.pos[2]).toFixed(1)+'° · '+Math.round(SIM.i/Math.max(1,SEGS4.length)*100)+'%';
 const cr=$('#simCrash');if(cr){const hc=(SIM.hcrash||[]).length;cr.style.display=SIM.crash.length||hc?'':'none';cr.textContent=SIM.crash.length?t('crash'):(LANG==='vi'?'⚠ Đầu kẹp chạm phôi':'⚠ Holder hits stock');}const sb=$('#simScrub');if(sb&&document.activeElement!==sb)sb.value=SIM.i;drawCube();}

/* ----- calculators ----- */
const CALC={hd:{v:30,s:'HRC'},type:'flat',kind:'adaptive',dia:0.5,fl:3,tm:'carbide',woc:0,doc:0,bc:{x:0,y:0,d:2,n:6,a:0,h:0.257},cv:{in:1},ch:{c:0.02,a:90,tip:0}};
function rCalc(){
 const c=CALC,tl={type:c.type,dia:c.dia,flutes:c.fl,mat:c.tm,loc:c.dia*3,pitch:1/20,tipAngle:118};const r=C.feeds(tl,mat(),c.kind,{machine:mach(),woc:c.woc,doc:c.doc});
 const bcPts=[];for(let i=0;i<c.bc.n;i++){const a=(c.bc.a+360*i/c.bc.n)*Math.PI/180;bcPts.push([c.bc.x+c.bc.d/2*Math.cos(a),c.bc.y+c.bc.d/2*Math.sin(a)]);}
 const ha=c.ch.a/2*Math.PI/180,chDepth=c.ch.c/Math.tan(ha)+ (c.ch.tip/2)/Math.tan(ha);
 const ci=(k,v,path,u)=>inp(k,u==='L'?fl(v):v,`data-c="${path}" data-u="${u||'N'}"`);
 $('#main').innerHTML=`<h1>${t('calcTitle')}</h1><p class="sub">${esc(LANG==='vi'?mat().vi:mat().en)} · ${esc(mach().name)} · ≤${mach().rpmMax} rpm · ${mach().hp} HP${mach().approx?' · '+t('approx'):''}</p>
 <details class="acc" open><summary>${t('sf')}</summary><div>
  <div class="kpi" style="margin-bottom:12px"><div><span>${t('rpm')}</span><b>${r.rpm}</b></div><div><span>${t('feed')} ${flab()}</span><b>${ffd(r.feed)}</b></div><div><span>${t('fz')}</span><b>${r.fz?fl(r.fz,4):fl(r.ipr,4)}</b></div><div><span>${t('sfm')}</span><b>${r.sfm}</b></div>${r.mrr?`<div><span>${t('mrr')}</span><b>${r.mrr.toFixed(2)}</b></div><div><span>${t('hp')}</span><b>${r.hp.toFixed(2)}</b></div>`:''}</div>
  <div class="fields"><label class="f">${t('type')}<select data-c="type" data-u="S">${['flat','ball','bull','face','drill','spot','tap','reamer','chamfer'].map(k=>`<option ${k===c.type?'selected':''}>${k}</option>`).join('')}</select></label>
  <label class="f">${t('kind')}<select data-c="kind" data-u="S">${['adaptive','rough','slot','finish','face','drill','spot','tap','ream','bore','chamfer'].map(k=>`<option ${k===c.kind?'selected':''}>${k}</option>`).join('')}</select></label>
  ${ci('dia',c.dia,'dia','L')}${ci('flutes',c.fl,'fl')}<label class="f">${t('tmat')}<select data-c="tm" data-u="S"><option value="carbide" ${c.tm==='carbide'?'selected':''}>Carbide</option><option value="hss" ${c.tm==='hss'?'selected':''}>HSS</option></select></label>
  ${ci('woc',c.woc||r.woc,'woc','L')}${ci('doc',c.doc||r.doc,'doc','L')}</div>
  ${r.note?`<p class="sub" style="margin:8px 0 0">${esc(r.note)}</p>`:''}
  ${(()=>{const km={adaptive:['mill','adaptive'],rough:['mill','rough'],slot:['mill','rough'],face:['face','face'],drill:['drill','drill'],spot:['spot','drill'],tap:['tap','drill'],ream:['ream','drill'],finish:[c.type==='ball'?'ball':'mill',c.type==='ball'?'finish':'rough']}[c.kind];const L=km&&learn(km[0],km[1],S.mat,c.dia,c.tm);if(!L)return'';const rpm=Math.min(mach().rpmMax,Math.round(L.sfm*3.82/c.dia));const Z=['drill','spot'].includes(c.kind)?2:c.fl;
   return`<div class="warn" style="margin-top:10px;background:color-mix(in srgb,#1c9b5f 12%,transparent);border-color:color-mix(in srgb,#1c9b5f 40%,transparent)"><b>${LANG==='vi'?'Dữ liệu xưởng':'Shop data'} ×${L.n}</b> · ${Math.round(L.sfm)} SFM · <b class="ro">${rpm} rpm</b> · <b class="ro">F${ffd(c.kind==='tap'?rpm*L.ipt:rpm*L.ipt*Z)}</b>${L.docR?' · DOC '+fl(L.docR*c.dia,3):''}${L.wocR?' · WOC '+fl(L.wocR*c.dia,3):''}</div>`;})()}</div></details>
${hardCard()}
 <details class="acc"><summary>${t('tapChart')}</summary><div class="scroll"><table><thead><tr><th>Tap</th><th>TPI / pitch</th><th>${LANG==='vi'?'Mũi khoan':'Drill'}</th><th class="n">in</th><th class="n">mm</th></tr></thead><tbody>
  ${C.TAPS.map(x=>`<tr><td>${x[0]}</td><td>${x[0].startsWith('M')?x[0].split('x')[1]+' mm':Math.round(1/x[2])}</td><td>${x[4]}</td><td class="n">${x[3].toFixed(4)}</td><td class="n">${(x[3]*25.4).toFixed(2)}</td></tr>`).join('')}</tbody></table></div></details>
 <details class="acc"><summary>${t('bolt')}</summary><div><div class="fields">${ci('cx',c.bc.x,'bc.x','L')}${ci('cy',c.bc.y,'bc.y','L')}${ci('bcd',c.bc.d,'bc.d','L')}${ci('count',c.bc.n,'bc.n')}${ci('start',c.bc.a,'bc.a')}${ci('holeDia',c.bc.h,'bc.h','L')}</div>
  <div class="scroll" style="margin-top:10px"><table><thead><tr><th>#</th><th class="n">X</th><th class="n">Y</th></tr></thead><tbody>${bcPts.map((p,i)=>`<tr><td>${i+1}</td><td class="n">${fl(p[0])}</td><td class="n">${fl(p[1])}</td></tr>`).join('')}</tbody></table></div>
  <button class="btn pri" style="margin-top:10px" data-act="addBolt" ${S.raw?'':'disabled'}>${IC.plus}${t('addHoles')}</button></div></details>
 <details class="acc"><summary>${t('chamCalc')}</summary><div><div class="fields">${ci('chamferSz',c.ch.c,'ch.c','L')}${ci('tipAngle',c.ch.a,'ch.a')}${ci('tipDia',c.ch.tip,'ch.tip','L')}</div>
  <div class="kpi" style="margin-top:10px"><div><span>Z</span><b>${fl(-chDepth,4)}</b></div><div><span>${LANG==='vi'?'Bù bán kính':'Tool offset'}</span><b>${fl((c.ch.tip/2)+0.0,4)}</b></div></div></div></details>
 <details class="acc"><summary>${t('conv')}</summary><div><div class="fields"><label class="f">inch<input inputmode="decimal" id="cvIn" value="${c.cv.in}"></label><label class="f">mm<input inputmode="decimal" id="cvMm" value="${(c.cv.in*25.4).toFixed(3)}"></label></div>
  <p class="sub" style="margin:10px 0 0">RPM = SFM × 3.82 ÷ D · IPM = RPM × ${LANG==='vi'?'số me':'flutes'} × IPT · ${LANG==='vi'?'Taro':'Tap'} F = RPM × ${LANG==='vi'?'bước ren':'pitch'}</p></div></details>`;
}

/* ----- hardness ----- */
// [HV, HB, HRB, HRC] approximate for steel (ASTM E140)
const HARD=[[95,90,49,null],[105,100,56,null],[126,120,67,null],[147,140,75,null],[168,160,83,null],[189,180,89,null],[210,200,93.8,null],[231,220,97,null],[252,240,100,22],[273,260,null,26],[295,280,null,29],[316,300,null,32],[370,350,null,37.5],[424,400,null,43],[480,450,null,47.5],[539,500,null,51.5],[600,550,null,55],[670,600,null,58.5],[697,null,null,60],[746,null,null,62],[832,null,null,65]];
function hardConv(v,s){const col={HV:0,HB:1,HRB:2,HRC:3}[s];const rows=HARD.filter(r=>r[col]!=null);let hv=null;
 for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1];if(v>=a[col]&&v<=b[col]){hv=a[0]+(b[0]-a[0])*(v-a[col])/(b[col]-a[col]);break;}}if(hv==null)return null;
 const at=(c)=>{const rr=HARD.filter(r=>r[c]!=null);for(let i=0;i<rr.length-1;i++){const a=rr[i],b=rr[i+1];if(hv>=a[0]&&hv<=b[0])return a[c]+(b[c]-a[c])*(hv-a[0])/(b[0]-a[0]);}return null;};
 const HB=at(1),HRB=at(2),HRC=at(3);const uts=HB?HB*0.5:hv*0.48;return{HV:hv,HB,HRB,HRC,ksi:uts,mpa:uts*6.895};}
function hardAdvice(r){const vi=LANG==='vi';const hb=r.HB||r.HV*0.95;
 if(hb<150)return vi?'Mềm (nhôm cứng, thép mềm): carbide hoặc HSS, tốc độ cao theo vật liệu.':'Soft (hard aluminum, mild steel): carbide or HSS, normal material speeds.';
 if(hb<280)return vi?'Thép thường / đã tôi nhẹ (≤ 28 HRC): carbide TiAlN, tốc độ bình thường.':'Normal / lightly hardened steel (≤ 28 HRC): carbide TiAlN, normal speeds.';
 if(hb<400)return vi?'Đã tôi trước 28–42 HRC: giảm SFM ~25–40%, AlTiN, giảm lượng ăn/răng, dao ngắn.':'Pre-hard 28–42 HRC: cut SFM ~25–40%, AlTiN, lower chip load, short tools.';
 if(hb<500)return vi?'Cứng 42–50 HRC: phay cứng — carbide hạt mịn, AlTiN/nACo, SFM ~150–250, WOC nhẹ, HSS không dùng được.':'Hard 42–50 HRC: hard milling — fine-grain carbide, AlTiN/nACo, ~150–250 SFM, light WOC, no HSS.';
 return vi?'Rất cứng > 50 HRC: dao phay cứng chuyên dụng / CBN, bước ngang rất nhẹ, hoặc mài / EDM. Không khoan hay taro được bình thường.':'Very hard > 50 HRC: dedicated hard-milling / CBN tools, very light stepover, or grind / EDM. Normal drilling and tapping will not work.';}
function hardCard(){const c=CALC.hd,r=hardConv(c.v,c.s),vi=LANG==='vi';const f=(x,d)=>x==null?'—':x.toFixed(d);
 return`<details class="acc" ${c.o?'open':''}><summary>${vi?'Độ cứng (HRC · HRB · HB · HV)':'Hardness (HRC · HRB · HB · HV)'}</summary><div>
 <div class="fields"><label class="f">${vi?'Giá trị':'Value'}<input inputmode="decimal" data-c="hd.v" data-u="N" value="${c.v}"></label><label class="f">${vi?'Thang đo':'Scale'}<select data-c="hd.s" data-u="S">${['HRC','HRB','HB','HV'].map(k=>`<option ${k===c.s?'selected':''}>${k}</option>`).join('')}</select></label></div>
 ${r?`<div class="kpi" style="margin-top:12px"><div><span>HRC</span><b>${f(r.HRC,1)}</b></div><div><span>HRB</span><b>${f(r.HRB,1)}</b></div><div><span>HB</span><b>${f(r.HB,0)}</b></div><div><span>HV</span><b>${f(r.HV,0)}</b></div><div><span>${vi?'Bền kéo':'Tensile'} ksi</span><b>${f(r.ksi,0)}</b></div><div><span>MPa</span><b>${f(r.mpa,0)}</b></div></div>
 <div class="warn" style="margin-top:10px">${esc(hardAdvice(r))}</div>`:`<p class="sub" style="color:var(--bad)">${vi?'Ngoài bảng (HRC 22–65, HRB 49–100, HB 90–600, HV 95–832).':'Out of range (HRC 22–65, HRB 49–100, HB 90–600, HV 95–832).'}</p>`}
 <svg viewBox="0 0 330 60" style="width:100%;margin-top:10px">${[['#c9ced3',0,60,vi?'Nhôm':'Al'],['#8d949a',60,140,vi?'Thép mềm':'Mild'],['#7b8187',140,210,'4140 PH'],['#e39b00',210,270,vi?'Tôi cứng':'Hard'],['#d93a3a',270,330,'60+ HRC']].map(z=>`<rect x="${z[1]}" y="10" width="${z[2]-z[1]}" height="22" fill="${z[0]}"/><text x="${(z[1]+z[2])/2}" y="48" text-anchor="middle" font-size="10" font-weight="600">${z[3]}</text>`).join('')}${r?`<path d="M${Math.max(2,Math.min(328,r.HV/832*330))} 4v32" stroke="#14181c" stroke-width="3"/>`:''}</svg>
 <p class="sub" style="margin:6px 0 0;font-size:13px">${vi?'Bảng quy đổi gần đúng cho thép (ASTM E140). Nhôm 6061-T6 ≈ 95 HB, inox 304 ≈ 150–200 HB.':'Approximate steel conversion (ASTM E140). 6061-T6 ≈ 95 HB, 304 stainless ≈ 150–200 HB.'}</p></div></details>`;}
/* ----- setup sheet ----- */

/* setup sheet extras: threads, inspection plan from the drawing's dimensions, cost */
function setupExtras(B){let o='';const c=(()=>{try{return CD();}catch(_){return null;}})();const ents=c&&c.ents||[];
 const th=new Map();for(const e of ents)if(e.t==='circle'&&e.thr){const k=e.thr+'|'+(e.thrD??'');const r_=th.get(k)||{e,n:0};r_.n++;th.set(k,r_);}
 for(const o_ of S.ops)if(o_.on&&/tap|thread/.test(o_.type)&&o_.thr){const k=o_.thr+'|op';if(!th.has(k))th.set(k,{e:{thr:o_.thr,thrD:o_.zBot!=null?Math.abs(o_.zBot):null},n:(o_.pts||[]).length||1});}
 if(th.size){o+=`<div class="sec">THREADS / REN</div><div class="scroll"><table><thead><tr><th>${B('Size','Cỡ ren')}</th><th class="n">${B('Pitch','Bước')}</th><th class="n">${B('Tap drill','Mũi khoan mồi')}</th><th class="n">${B('Depth','Sâu')}</th><th class="n">${B('Qty','SL')}</th><th>${B('Gauge','Calip')}</th></tr></thead><tbody>${[...th.values()].map(({e,n})=>{const t_=C.TAPS.find(x=>x[0]===e.thr)||[e.thr,0,0,0];const mm=String(t_[0])[0]==='M';return`<tr><td>${esc(t_[0])}</td><td class="n">${t_[2]?(mm?(+(t_[2]*25.4).toFixed(2))+' mm':Math.round(1/t_[2])+' TPI'):''}</td><td class="n">${t_[3]?fl(t_[3],4):''}</td><td class="n">${e.thrD!=null?fl(e.thrD,3):'THRU'}</td><td class="n">${n}</td><td>GO / NO-GO □</td></tr>`;}).join('')}</tbody></table></div>`;}
 const dims=ents.filter(e=>e.t==='dim');if(dims.length){const mm=c.units==='mm',dt=mm?0.1:0.005,dp=mm?2:4;
  o+=`<div class="sec">INSPECTION / KIỂM TRA</div><div class="scroll"><table><thead><tr><th>#</th><th>${B('Feature','Kích thước')}</th><th class="n">${B('Nominal','Danh nghĩa')}</th><th class="n">${B('Tol.','Dung sai')}</th><th class="n">Min</th><th class="n">Max</th><th class="n">${B('Measured','Đo được')}</th><th>OK</th></tr></thead><tbody>${dims.slice(0,40).map((e,i)=>{let G;try{G=cDimG(e);}catch(_){return'';}const tp=e.tp!=null&&e.tp!==''?+e.tp:dt,tm=e.tm!=null&&e.tm!==''?+e.tm:dt,v=G.val,pre=G.k==='dia'?'Ø':G.k==='rad'?'R':'';return`<tr><td>${i+1}</td><td>${pre||B('Length','Dài')}</td><td class="n">${pre}${(+v).toFixed(dp)}</td><td class="n">+${(+tp).toFixed(dp)} / −${(+tm).toFixed(dp)}</td><td class="n">${(v-tm).toFixed(dp)}</td><td class="n">${(v+tp).toFixed(dp)}</td><td class="n" style="min-width:70px"></td><td>□</td></tr>`;}).join('')}</tbody></table></div>`;}
 try{const tot=[...opTimes().values()].reduce((a,v)=>a+v,0);if(tot>0){const rate=+(S.hdr.rate||85);o+=`<div class="sec">COST / CHI PHÍ</div><p style="margin:4px 0">${B('Machine time '+fmtSec(tot)+' × $'+rate+'/h ≈ $'+(tot/3600*rate).toFixed(2)+' per part (cutting only, no setup).','Thời gian máy '+fmtSec(tot)+' × $'+rate+'/giờ ≈ $'+(tot/3600*rate).toFixed(2)+' mỗi chi tiết (chỉ thời gian cắt, chưa tính gá đặt).')}</p>`;}}catch(_){}
 return o;}
function rSetup(){
 const h=S.hdr,m=mat(),mc=mach();const used=[];S.ops.forEach(o=>{if(o.on&&!used.includes(o.tool))used.push(o.tool);});
 const zDesc=S.zero==='c'?['center of part','tâm chi tiết']:[(ZN[S.zero]||ZN.ll)[0].toLowerCase()+' of part',((ZN[S.zero]||ZN.ll)[1]).toLowerCase()+' chi tiết'];
 const fx=S.fixture,fc=fixtureCheck();let OT=new Map();try{if(typeof SEGS!=='undefined'&&SEGS&&SEGS.length)OT=opTimes();}catch(_){}const B=(en,vi)=>`${esc(en)}<br><span class="bi">${esc(vi)}</span>`;
 const steps=[
  ['Clean the table and the '+t('vise').toLowerCase()+'; indicate the fixed jaw within 0.0005".','Vệ sinh bàn máy và đồ gá; rà hàm cố định trong 0.0005".'],
  [`Load stock ${fl(S.stock.x,3)} × ${fl(S.stock.y,3)} × ${fl(S.stock.z,3)} ${ulab()} (${m.en}) in the ${TX[fx.type][0].toLowerCase()}`+(fc?`, on ${fl(fx.parH,3)} parallels — stick-out ${fl(fc.so,3)}.`:'.'),`Kẹp phôi ${fl(S.stock.x,3)} × ${fl(S.stock.y,3)} × ${fl(S.stock.z,3)} ${ulab()} (${m.vi}) trên ${TX[fx.type][1].toLowerCase()}`+(fc?`, căn đệm ${fl(fx.parH,3)} — nhô ${fl(fc.so,3)}.`:'.')],
  ['Set X0 Y0 at the '+zDesc[0]+' with an edge finder.','Lấy X0 Y0 tại '+zDesc[1]+' bằng đầu dò cạnh.'],
  [`Set Z0 at the top of the finished part (stock top − ${fl(S.stock.face,3)}).`,`Lấy Z0 tại mặt trên chi tiết hoàn thiện (mặt phôi − ${fl(S.stock.face,3)}).`],
  ['Load the tools below and set each tool length offset.','Lắp các dao bên dưới và đo bù chiều dài từng dao.'],
  ['Dry-run the program with Z raised 1.00" and feed override low; watch the first plunge of every tool.','Chạy thử với Z nâng 1.00" và giảm feed; quan sát lần ăn xuống đầu tiên của mỗi dao.'],
  ['Run the operations in order. Check coolant and chip clearing in pockets.','Chạy các nguyên công theo thứ tự. Kiểm tra nước làm mát và thoát phoi trong hốc.'],
  ...(S.stock.z-S.stock.face-thick()>0.01?[[`Op 2: flip the part, face off the extra stock to ${fl(thick(),3)} thick.`,`Nguyên công 2: lật chi tiết, phay mặt bỏ phần phôi dư còn dày ${fl(thick(),3)}.`]]:[]),
  ['Deburr all edges, inspect critical dimensions, record on the inspection sheet.','Làm sạch bavia, đo kiểm kích thước quan trọng, ghi vào phiếu kiểm.'],
 ];
 const hf=(k,path,v)=>`<label class="f">${both(k)}<input data-b="hdr.${path}" data-u="S" value="${esc(v)}"></label>`;
 $('#main').innerHTML=`<div class="noprint"><h1>${t('setupTitle')}</h1><p class="sub">${t('setupSub')}</p>
 <div class="card" style="margin-bottom:14px"><div class="fields">${hf('partName','name',h.name)}${hf('partNo','no',h.no)}${hf('rev','rev',h.rev)}${hf('qty','qty',h.qty)}${hf('customer','cust',h.cust)}${hf('programmer','prog',h.prog)}${hf('operator','oper',h.oper)}${hf('date','date',h.date)}</div>
 <label class="f" style="margin-top:10px">${both('notes')}<textarea data-b="hdr.notes" data-u="S">${esc(h.notes)}</textarea></label>
 <div class="row" style="margin-top:10px"><button class="btn go" data-act="savePdf">${IC.save}${t('savePdf')}</button><button class="btn" data-act="saveHtml">${IC.save}${t('saveHtml')}</button><button class="btn" data-act="print">${IC.print}${t('print')}</button></div></div>${quoteCard()}</div>
 <div class="ss">
  <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1>${esc(h.name||'PART')}</h1><div class="bi">SETUP SHEET / PHIẾU SETUP</div></div><div style="text-align:right;font-weight:700">${esc(h.no)} · Rev ${esc(h.rev)}</div></div>
  <div class="hdr">${[['partNo',h.no],['qty',h.qty],['customer',h.cust],['material',m.en+' / '+m.vi],['machine',mc.name],['programmer',h.prog],['operator',h.oper],['date',h.date],['cycle',Math.floor(CT/60)+':'+String(Math.round(CT%60)).padStart(2,'0')+' min']].map(([k,v])=>`<div><span>${esc(both(k))}</span><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="two"><div><div class="sec">${both('zero')}</div>${partSVG({mh:300})}
   <p style="margin:6px 0">X0 Y0: ${B(zDesc[0],zDesc[1])}<br>Z0: ${B('top of finished part','mặt trên chi tiết hoàn thiện')}</p></div>
   <div><div class="sec">${both('fixtures')} — ${esc(both(fx.type))}</div>${fixtureSVG(fx.type)}
   ${fc?`<p style="margin:6px 0">${both('stickout')}: <b>${fl(fc.so,3)}</b> · ${both('deep')}: <b>${fl(fc.deep,3)}</b></p>`:''}${fx.notes?`<p>${esc(fx.notes)}</p>`:''}</div></div>
  ${(()=>{const m3=snap3D(),sn=SIMSTATE.snap;return m3||sn?`<div class="two">${m3?`<div><div class="sec">3D ${LANG==='vi'?'chi tiết':'part'} / ${LANG==='vi'?'Part':'Chi tiết'} 3D</div><img src="${m3}" style="width:100%;max-height:300px;object-fit:contain;border:1px solid #ccd;border-radius:6px"></div>`:''}${sn?`<div><div class="sec">${LANG==='vi'?'Mô phỏng / Simulation':'Simulation / Mô phỏng'}</div><img src="${sn}" style="width:100%;max-height:300px;object-fit:contain;border:1px solid #ccd;border-radius:6px"></div>`:''}</div>`:'';})()}
  ${S.ref?`<div class="sec">${both('refImg')}</div><img src="${S.ref}" style="max-width:100%;max-height:300px">`:''}
  <div class="sec">${both('tools')}</div>
  <div class="scroll"><table><thead><tr><th></th><th>T#</th><th>${B('Description','Mô tả')}</th><th class="n">Ø</th><th class="n">${B('Flutes','Me')}</th><th class="n">LOC</th><th>${B('Notes','Ghi chú')}</th></tr></thead><tbody>
  ${used.map(id=>{const x=toolById(id);return`<tr><td style="width:44px;height:64px;padding:2px">${toolSVG(x,{holder:true}).replace('<svg','<svg style="height:60px;width:40px"')}</td><td><b>T${x.num}</b></td><td>${esc(x.desc)}<br><span style="font-size:.85em;color:#2457d6">${esc(holderName(x))} · ${LANG==='vi'?'nhô':'stick'} ${fl(stickOf(x),3)}</span></td><td class="n">${fl(x.dia)}</td><td class="n">${x.flutes}</td><td class="n">${fl(x.loc,3)}</td><td>${x.mat==='hss'?'HSS':'Carbide'} ${x.coat&&x.coat!=='none'?esc(x.coat):''}</td></tr>`;}).join('')}</tbody></table></div>
  <div class="sec">${both('ops')}</div>
  <div class="scroll"><table><thead><tr><th>#</th><th>${B('Operation','Nguyên công')}</th><th>T#</th><th class="n">RPM</th><th class="n">${B('Feed','Bước tiến')}</th><th class="n">DOC</th><th class="n">WOC</th><th class="n">Z</th><th class="n">${B('Time','T.gian')}</th></tr></thead><tbody>
  ${S.ops.map((o,i)=>o.on?`<tr><td>${i+1}</td><td>${B(((TX[{face:'face_',pocket:'pocket_',slot:'slot_'}[o.type]||o.type]||[o.type])[0])+' — '+featLabelX(o,'en'),((TX[{face:'face_',pocket:'pocket_',slot:'slot_'}[o.type]||o.type]||[0,o.type])[1])+' — '+featLabelX(o,'vi'))}</td><td>T${toolById(o.tool)?.num}</td><td class="n">${o.rpm}</td><td class="n">${ffd(o.feed)}</td><td class="n">${['face','adaptive','pocket','contour','slot','circ'].includes(o.type)?fl(o.doc,3):''}</td><td class="n">${['face','adaptive','pocket','slot','circ'].includes(o.type)?fl(o.woc,3):''}</td><td class="n">${fl(o.zBot,3)}</td><td class="n">${OT.has(i)?fmtSec(OT.get(i)):''}</td></tr>`:'').join('')}${OT.size?`<tr><td></td><td><b>${B('Total cycle time','Tổng thời gian chạy')}</b></td><td colspan="6"></td><td class="n"><b>${fmtSec([...OT.values()].reduce((a,v)=>a+v,0))}</b></td></tr>`:''}</tbody></table></div>
  ${setupExtras(B)}
  <div class="sec">INSTRUCTIONS / HƯỚNG DẪN</div><ol>${steps.map(s=>`<li>${B(s[0],s[1])}</li>`).join('')}</ol>
  ${h.notes?`<div class="sec">${both('notes')}</div><p style="white-space:pre-wrap">${esc(h.notes)}</p>`:''}
  <p style="margin:14px 0 0;font-size:11px;color:#666">MINI CAM · ${esc(both('createdBy'))} · © 2026 Ryan Nguyen. ${LANG==='vi'?'Kiểm tra chương trình trước khi chạy.':'Verify the program before running.'}</p>
  <div class="hdr" style="margin-top:18px"><div><span>${both('operator')} — sign / ký</span><b>&nbsp;</b></div><div><span>${both('programmer')} — sign / ký</span><b>&nbsp;</b></div><div><span>QC — sign / ký</span><b>&nbsp;</b></div></div>
 </div>`;
}
function featLabelX(o,l){const f=featById(o.feat);if(!f)return l==='en'?'stock top':'mặt phôi';const nm={profile:['outside profile','biên ngoài'],pocket:['pocket','hốc'],holes:['holes','lỗ'],slot:['slot','rãnh']}[f.kind][l==='en'?0:1];return f.kind==='holes'?nm+' Ø'+fl(f.dia,3)+' ×'+f.pts.length+(f.tap?' ('+f.tap+')':''):nm+' '+f.id;}

/* ================= events ================= */
function setPath(obj,path,v){const ks=path.split('.');let o=obj;for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v;}
function parseVal(el){const u=el.dataset.u;if(u==='S'||el.tagName==='SELECT'&&u!=='L'&&u!=='N')return el.value;const n=parseFloat(String(el.value).replace(',','.'));if(isNaN(n))return null;if(u==='L'||u==='F')return n/K();if(u==='P')return Math.max(0.1,Math.min(1,n/100));return n;}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.fsel==='depth'){const f=featById(VIEW.sel);if(f){const v=el.value.trim()===''?null:parseFloat(el.value);if(v===null||v>0){setFeatDepth(f,v==null?null:v/K());autoProgram();buildProgram();persist();rProgram();setTimeout(selBar,50);}}return;}
 if(el.id==='selMat'){S.mat=el.value;S.ops.forEach(o=>o.auto&&applyFeeds(o));buildProgram();render();return;}
 if(el.id==='selMachine'){S.machine=el.value;S.post=mach().post||'prototrak';if(!mach().rot)S.rotary='none';S.ops.forEach(o=>o.auto&&applyFeeds(o));buildProgram();render();return;}
 if(el.id==='fxAuto'){S.fxAuto=el.checked;fxAutoApply();persist();buildProgram();rFixtures();return;}
 if(el.id==='postSel'){S.post=el.value;if(mach().type==='lathe'){rLathe();return;}regen();return;}if(el.id==='tsChk'){S.toolStop=el.checked;regen();return;}if(el.id==='tsSel'){S.toolStop=!!el.value;if(el.value)S.stopCode=el.value;persist();regen();return;}if(el.id==='explChk'){S.explain=el.checked;regen();return;}if(el.id==='wrapChk'){S.gwrap=el.checked;document.body.classList.toggle('gwrap',S.gwrap);persist();return;}if(el.id==='lnChk'){S.lineNums=el.checked;regen();return;}
 if(el.id==='partName'){const v=el.value.trim().slice(0,60);if(v){S.hdr.name=v;S.dxfName=v;persist();}return;}
 if(el.id==='rotSel'){S.rotary=el.value;regen();setTimeout(()=>rProgram(),200);return;}
 if(el.dataset.defsw){S.def={...DEF0,...(S.def||{})};S.def[el.dataset.defsw]=el.checked;if(el.dataset.defsw==='feedOpt'){buildProgram();persist();rProgram();return;}if(el.dataset.defsw==='stockAuto'||el.dataset.defsw==='stdRound'){syncStock();buildProgram();persist();rProgram();return;}autoProgram();buildProgram();rProgram();return;}
 if(el.dataset.q){S.quote=S.quote||{};const v=parseFloat(String(el.value).replace(',','.'));if(!isNaN(v))S.quote[el.dataset.q]=v;persist();rSetup();return;}
 if(el.dataset.nb){S.nest[el.dataset.nb]=el.dataset.u==='S'?el.value:parseVal(el);if(el.dataset.nb==='mode'&&el.value==='twoSide'&&S.nest.tabT<0.06)S.nest.tabT=0.06;if(el.dataset.nb==='proc'&&PROCDEF[el.value])Object.assign(S.nest,PROCDEF[el.value]);persist();rNest();return;}
 if(el.dataset.ni!=null){const it=S.nest.items[+el.dataset.ni],k=el.dataset.k;if(k==='w'||k==='h'){const v=parseFloat(el.value)/K();if(v>0){if(NPDEF[it.src])it[k]=v;else{const nat=nestNative(it.src);it.w=k==='w'?v:(nat[1]?v*nat[0]/nat[1]:v);}S.nestPos={};S.nestTabs={};}}else if(k==='src'){it.src=el.value;delete it.w;delete it.h;}else it[k]=k==='qty'?Math.max(0,parseInt(el.value)||0):el.value;persist();rNest();return;}
 if(el.dataset.lb){S.lathe[el.dataset.lb]=parseVal(el);persist();rLathe();return;}
 if(el.dataset.lo!=null){const o=S.lathe.ops[+el.dataset.lo];const v2=el.dataset.u==='S'?el.value:parseVal(el);o[el.dataset.k]=el.dataset.k==='tool'?+el.value:v2;persist();rLathe();return;}
 if(el.dataset.lon!=null){S.lathe.ops[+el.dataset.lon].on=el.checked;persist();rLathe();return;}
 if(el.dataset.lt!=null){const x=S.ltools[+el.dataset.lt];x[el.dataset.k]=el.dataset.u==='S'?el.value:parseVal(el);persist();rTools();return;}
 if(el.dataset.fc){S._fc={...(S._fc||{nom:20,code:'H7',unit:'mm'}),[el.dataset.fc]:el.value};rDraw();const q=$(`[data-fc="${el.dataset.fc}"]`);if(q&&q.tagName==='INPUT'){q.focus();q.setSelectionRange(q.value.length,q.value.length);}return;}
 if(el.dataset.setsw){SETS()[el.dataset.setsw]=el.checked;persist();applySettings();if(['arcfit','wearComp','restart'].includes(el.dataset.setsw))buildProgram();if(S.tab==='settings')rSettings();else if(S.tab==='look')rLook();return;}
 if(el.dataset.sb){SETS()[el.dataset.sb]=parseVal(el);persist();buildProgram();return;}
 if(el.id==='uiScale'){SETS().uiScale=+el.value;persist();applySettings();rSL();return;}
 if(el.id==='postSel2'){S.post=el.value;buildProgram();persist();return;}
 if(el.id==='extSel'){S.ext=el.value;persist();return;}
 if(el.id==='pdfSc'){S.pdfScale=parseFloat(el.value)||1;persist();return;}
 if(el.id==='parAuto'){S.fixture.parAuto=el.checked;buildProgram();rFixtures();return;}
 if(el.id==='simSpeed'){SIMSTATE.speed=+el.value;return;}
 if(el.id==='simScrub'){SIMSTATE.playing=false;updPlay();simJump(+el.value);return;}
 if(el.id==='cvIn'){CALC.cv.in=parseFloat(el.value)||0;$('#cvMm').value=(CALC.cv.in*25.4).toFixed(3);return;}
 if(el.id==='cvMm'){CALC.cv.in=(parseFloat(el.value)||0)/25.4;$('#cvIn').value=CALC.cv.in.toFixed(4);return;}
 if(el.dataset.on){const o=S.ops.find(x=>x.id===el.dataset.on);o.on=el.checked;regen();return;}
 if(el.dataset.auto){const o=S.ops.find(x=>x.id===el.dataset.auto);o.auto=el.checked;if(o.auto)applyFeeds(o);regen();return;}
 const v=parseVal(el);if(v===null){if(el.dataset.op&&['a','b','c'].includes(el.dataset.k)&&!el.value.trim()){S.ops.find(x=>x.id===el.dataset.op)[el.dataset.k]=null;regen();}return;}
 if(el.dataset.b){if(el.dataset.b.startsWith('mo.')){setPath(S,el.dataset.b,v);S.ops.forEach(o=>o.auto&&applyFeeds(o));buildProgram();renderShell();persist();return;}setPath(S,el.dataset.b,v);if(el.dataset.b==='fixture.parH')S.fixture.parAuto=false;if(/^stock\.[xyz]$/.test(el.dataset.b)){S.def={...DEF0,...(S.def||{})};S.def.stockAuto=false;const sw_=document.querySelector('[data-defsw=stockAuto]');if(sw_)sw_.checked=false;}if(el.dataset.b==='stock.part'||el.dataset.b.startsWith('def.')){S.def={...DEF0,...(S.def||{})};if(el.dataset.b.startsWith('def.'))S.def[el.dataset.b.slice(4)]=v;autoProgram();}if(el.dataset.b.startsWith('stock')||el.dataset.b.startsWith('def.')){syncStock();stockFields();}buildProgram();if(S.tab==='fixtures')rFixtures();else if(S.tab==='program'){VIEW.fitted=false;fitView();renderOps();renderCode();drawView();}else{persist();if(S.tab==='setup'&&el.dataset.b==='hdr.qty')rSetup();}return;}
 if(el.dataset.op&&el.dataset.k==='cycle'){const oo=S.ops.find(x=>x.id===el.dataset.op);if(oo)oo.cycAuto=false;}
 if(el.dataset.op){const o=S.ops.find(x=>x.id===el.dataset.op);let k=el.dataset.k;if(k==='type'||k==='cycle')OPEN.add(o.id);if(k==='chamferSz'){o.chamfer=v;o.zBot=-v;}else o[k]=v;
  if(k==='type'){const need={thread:{type:'threadmill',desc:'Single-profile thread mill',dia:0.18,flutes:3,mat:'carbide',coat:'altin',pitch:0.05,loc:0.5,oal:2.5},tslot:{type:'keyseat',desc:'Keyseat cutter 3/4 x 1/16',dia:0.75,flutes:6,mat:'carbide',coat:'tin',loc:0.0625,oal:2.5,shank:0.25},probe:{type:'probe',desc:'Renishaw touch probe 3mm ruby',dia:0.118,flutes:1,mat:'carbide',coat:'none',loc:1.6,oal:4}}[v];if(need){const tl_=ensureTool(need);o.tool=tl_.id;}if(v==='probe'){o.find=o.find||'face';o.zTop=0;}}
  if(['type','tool','feat','zBot','zTop'].includes(k)&&o.auto)applyFeeds(o);if(['rpm','feed','plunge'].includes(k))o.auto=false;if(['doc','woc'].includes(k))o.docFix=true;regen();if(['type','cycle','rings'].includes(k))setTimeout(renderOps,180);return;}
 if(el.dataset.tl){const x=toolById(el.dataset.tl);x[el.dataset.k]=el.dataset.k==='num'||el.dataset.k==='flutes'?Math.round(v):v;$('#tlPic').innerHTML=toolSVG(x,{dims:true,holder:true});pv3Draw('tl3d','tool');S.ops.forEach(o=>o.tool===x.id&&o.auto&&applyFeeds(o));buildProgram();if(el.dataset.k==='type'||el.dataset.k==='holder'||el.dataset.k==='stick')editTool(x.id);return;}
 if(el.dataset.c){if(el.dataset.c.startsWith('hd'))CALC.hd.o=1;setPath(CALC,el.dataset.c,v);rCalc();const d=$$('details.acc');return;}
});
document.addEventListener('click',e=>{
 if(e.target.closest('.sw'))return;
 const b=e.target.closest('button,[data-tog],[data-simop]');if(!b)return;const d=b.dataset;
 if(d.pdfpg){closeSheet();pdfUse(+d.pdfpg);return;}
 if(d.gproc){setGProc(d.gproc);return;}
 if(d.ptrim){const f=featById(VIEW.sel);if(d.ptrim==='tap'){TRIM.on=!TRIM.on;selBar();if(TRIM.on)toast(LANG==='vi'?'Chạm vào đoạn của đường cam cần cắt bỏ':'Tap the piece of the orange line to cut off');}else trimClip(f,d.ptrim);return;}
 if(d.fsel){const f=featById(VIEW.sel);if(d.fsel==='close'||!f){VIEW.sel=null;TRIM.on=false;drawView();selBar();return;}if(d.fsel==='thru'){setFeatDepth(f,null);autoProgram();buildProgram();persist();rProgram();setTimeout(selBar,50);}return;}
 if(d.tab){S.tab=d.tab;render();persist();return;}
 if(d.tlcat){TVIEW.cat=d.tlcat;TVIEW.libOpen=true;rTools();return;}if(d.tlib!=null&&e.target.closest('[data-tlib]')){TVIEW.libOpen=true;tlibAdd(+d.tlib);return;}if(d.cutsave){const o=S.ops.find(q=>q.id===d.cutsave);if(o){cutSave(o);S.tab==='cam'?rCam():render();}return;}if(d.cutdel){const o=S.ops.find(q=>q.id===d.cutdel);if(o){cutDel(o);buildProgram();persist();S.tab==='cam'?rCam():render();}return;}if(d.hu){if(S.units!==d.hu){S.units=d.hu;syncStock();buildProgram();persist();toast(d.hu==='mm'?'Millimet (mm)':(LANG==='vi'?'Inch (in)':'Inches (in)'));}render();return;}if(d.l){LANG=d.l;try{localStorage.setItem('trakLang',LANG);}catch(_){}render();return;}
 if(d.u){S.units=d.u;syncStock();buildProgram();render();return;}
 if(d.z){S.zero=d.z;applyZero();buildProgram();VIEW.fitted=false;rProgram();return;}
 if(d.tog){const id=d.tog;OPEN.has(id)?OPEN.delete(id):OPEN.add(id);renderOps();return;}
 if(d.mv){const i=S.ops.findIndex(o=>o.id===d.mv),j=i+(+d.d);if(j<0||j>=S.ops.length)return;[S.ops[i],S.ops[j]]=[S.ops[j],S.ops[i]];regen();renderOps();return;}
 if(d.del){S.ops=S.ops.filter(o=>o.id!==d.del);regen();renderOps();return;}
 if(d.pv){VIEW.mode=d.pv;$$('#pvMode button').forEach(x=>x.classList.toggle('on',x.dataset.pv===d.pv));const sub=$('#pv')?.parentElement.querySelector('.card .sub');drawView();return;}
 if(d.nidel!=null){S.nest.items.splice(+d.nidel,1);rNest();return;}
 if(d.lsrc){S.lathe.src=d.lsrc;persist();rLathe();return;}
 if(d.set){SETS()[d.set]=d.v;persist();applySettings();rSL();setTimeout(()=>{drawView&&drawView();},50);return;}
 if(d.hq){S._hq=d.hq;rHelp();return;}
 if(d.mi){S._mi=d.mi;S.tab==='mat'?rMat():rLearn();if(S.tab==='mat'){const el=$('#matDet');el&&window.scrollTo({top:el.getBoundingClientRect().top+scrollY-200,behavior:'smooth'});}return;}
 if(d.lmgo){S._lm=d.lmgo;S._la={};S.tab='learn';render();return;}
 if(d.usemat){S.mat=d.usemat;S.ops.forEach(o=>o.auto&&applyFeeds(o));buildProgram();render();toast(LANG==='vi'?'Đã chọn vật liệu':'Material selected');return;}
 if(d.lm!=null){S._lm=d.lm||null;S._la={};rLearn();window.scrollTo(0,0);return;}
 if(d.lq!=null){const m=LEARN.find(x=>x.id===S._lm);S._la=S._la||{};S._la[+d.lq]=+d.lo2;const n=Object.keys(S._la).length;if(n===m.quiz.length){const sc=m.quiz.filter((q,i)=>S._la[i]===q[2]).length;S.learnP=S.learnP||{};S.learnP[m.id]={score:sc,pass:sc===m.quiz.length};persist();}rLearn();return;}
 if(d.feat){S.excl=S.excl||[];const i=S.excl.indexOf(d.feat);i<0?S.excl.push(d.feat):S.excl.splice(i,1);if(!b.closest('#pvSel'))VIEW.sel=d.feat;autoProgram();buildProgram();rProgram();persist();setTimeout(()=>{drawView();selBar();},60);return;}
 if(d.tool){editTool(d.tool);return;}
 if(d.deltool){S.tools=S.tools.filter(x=>x.id!==d.deltool);closeSheet();buildProgram();return;}
 if(d.fx){S.fixture.type=d.fx;if(d.fx==='softjaw'&&S.fixture.parH>0)S.fixture.parH=0;rFixtures();persist();return;}
 if(d.m){const was=SIMSTATE.mode;SIMSTATE.mode=d.m;$$('#simMode button').forEach(x=>x.classList.toggle('on',x.dataset.m===d.m));if((was==='vox')!==(d.m==='vox'))rSim();else simDraw();return;}
 if(d.ax){SIMSTATE.axis=d.ax;SIMSTATE.playing=false;SIM=null;SIMSTATE.dirty=true;rSim();return;}
 if(d.zm){SIMSTATE.zoom*=+d.zm;simDraw();return;}
 if(d.perf){S.def={...DEF0,...(S.def||{})};S.def.perf=+d.perf;S.ops.forEach(o=>o.auto&&applyFeeds(o));buildProgram();persist();if(S.tab==='program')rProgram();toast((LANG==='vi'?'Hiệu suất ':'Performance ')+d.perf);return;}
 if(d.shw){SIMSTATE.sh[d.shw]=SIMSTATE.sh[d.shw]?0:1;if(d.shw==='bp'&&SIMSTATE.sh.bp){SIMSTATE.sh.tool=1;rSim();simInit();SIMSTATE.playing=true;updPlay();simLast=0;simRAF=requestAnimationFrame(simLoop);toast(LANG==='vi'?'Chạy đường dao: xanh = cắt, đỏ = chạy nhanh G0':'Backplot: blue = cut, red = rapid');return;}const pl=SIMSTATE.playing;rSim();if(pl){SIMSTATE.playing=true;updPlay();simLast=0;simRAF=requestAnimationFrame(simLoop);}return;}
 if(d.vca){const D=Math.PI/12;const A={up:[0,-D],dn:[0,D],lf:[D,0],rt:[-D,0],ccw:[Math.PI/2,0],cw:[-Math.PI/2,0]}[d.vca];if(d.vca==='fit'){viewTo(SIMSTATE.yaw,SIMSTATE.pitch,1);}else if(d.vca==='home'){viewTo(-0.785,0.96,1);}else viewTo(SIMSTATE.yaw+A[0],Math.max(0,Math.min(Math.PI/2,SIMSTATE.pitch+A[1])));return;}
 if(d.hmode){S._hmode=d.hmode;S._hq='';rHelp();return;}if(d.oref){const x=OPSREF.OPS.find(q=>q.id===d.oref);S.tab='help';S._hmode='ops';S._ocat=x?x.cat:'2d';render();setTimeout(()=>{const el=document.getElementById('oref-'+d.oref);if(el)el.scrollIntoView({block:'start'});},120);return;}if(d.ocat){S._ocat=d.ocat;rHelp();window.scrollTo(0,0);return;}if(d.ojump){const el=document.getElementById('oref-'+d.ojump);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return;}if(d.gsec){e&&e.preventDefault&&e.preventDefault();S._gsec=d.gsec;rHelp();window.scrollTo(0,0);return;}
 if(d.su){S.setup=d.su;buildProgram();persist();if(S.tab==='sim'){SIMSTATE.dirty=true;rSim();}else{renderOps();renderCode();VIEW.fitted=false;drawView&&drawView();}return;}
 if(d.tpl){tplApply(d.tpl);return;}if(d.tpldel){const L=tplList().filter(x=>x.id!==d.tpldel);try{localStorage.setItem('miniTpl',JSON.stringify(L));}catch(_){}rProgram();return;}
 if(d.proj){projOpen(d.proj);return;}if(d.projdel){if(!confirmDel())return;const L=projList().filter(x=>x.id!==d.projdel);try{localStorage.setItem('miniProj',JSON.stringify(L));}catch(_){}if(S.projId===d.projdel)S.projId=null;S._projOpen=1;rProgram();return;}
 if(d.mtype&&['mill','m3d','m4','m5'].includes(d.mtype)){const k=d.mtype;S.millK=k;const cur=mach(),ct=mtypeOf(cur),isMill=['mill','m3d','m4','m5'].includes(ct);let id=S.machine;
   if(cur.axes===5)S.lastM5=cur.id;else if(isMill)S.lastMill=cur.id;
   if(k==='m5'){if(cur.axes!==5)id=(C.MACHINES.find(m=>m.id===S.lastM5)||C.MACHINES.find(m=>m.axes===5)).id;}
   else if(!isMill||cur.axes===5)id=(C.MACHINES.find(m=>m.id===S.lastMill)||C.MACHINES.find(m=>m.id==='vf3ss')).id;
   if(id!==S.machine){const el=$('#selMachine');el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));}
   if(k==='m4'&&mach().rot){const r=C.ROTARIES.find(x=>x.id===S.rotary&&!x.five&&x.id!=='none')||C.ROTARIES.find(x=>x.id==='hrt160');S.rotary=r?r.id:'none';}else if(k!=='m5'||mach().axes===5)S.rotary='none';
   S.millK=k;if(!['program','sim','setup','tools','calc','learn','help','settings','about','draw'].includes(S.tab))S.tab='program';persist();regen();render();
   if(k!=='mill'&&!S.meshT)setTimeout(()=>toast(LANG==='vi'?'Mở mô hình STL hoặc bấm chi tiết mẫu '+(k==='m3d'?'3D':k==='m4'?'Trục 4':'5 trục'):'Open an STL model or tap the '+(k==='m3d'?'3D':k==='m4'?'4th axis':'5-axis')+' demo part'),300);return;}
 if(d.mtype){const k=d.mtype;S.lastByType=S.lastByType||{};S.lastByType[mtypeOf(mach())]=S.machine;const id=S.lastByType[k]&&C.MACHINES.find(m=>m.id===S.lastByType[k])?S.lastByType[k]:(C.MACHINES.find(m=>mtypeOf(m)===k)||{}).id;if(id&&id!==S.machine){const el=$('#selMachine');el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));}if(!['program','sim','setup','tools','calc','learn','help','settings','about'].includes(S.tab)){S.tab='program';render();}return;}
 if(d.simgo!=null){SIMSTATE.playing=false;updPlay();simJump(+d.simgo+1);SIMSTATE._evn=SIM.ev.length;$('#sv')&&$('#sv').scrollIntoView({behavior:'smooth',block:'center'});return;}
 if(d.simto!=null){const oi=+d.simto,c=CS(),st=c.findIndex(q=>q[9]===oi),en=opEnd(oi);if(SIM.i>=en||SIM.done){simInit();}SIMSTATE.stopAt=oi;rSimOpsMark();SIMSTATE.playing=true;updPlay();simLast=0;cancelAnimationFrame(simRAF);simRAF=requestAnimationFrame(simLoop);$('#sv').scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(d.sv){const V={fit:null,iso:[-0.785,0.96],top:[0,0.05],front:[0,1.45],side:[-Math.PI/2,1.45]}[d.sv];SIMSTATE.zoom=1;if(V){SIMSTATE.mode='3d';SIMSTATE.yaw=V[0];SIMSTATE.pitch=V[1];$$('#simMode button').forEach(b=>b.classList.toggle('on',b.dataset.m==='3d'));}simDraw();return;}
 if(d.sc){SIMSTATE.color=d.sc;$$('#simColor button').forEach(x=>x.classList.toggle('on',x.dataset.sc===d.sc));simLegend();simDraw();return;}
 if(d.simop!==undefined){const k=CS().findIndex(s=>s[9]===+d.simop);SIMSTATE.playing=false;updPlay();simJump(Math.max(0,k));$('#sv').scrollIntoView({behavior:'smooth',block:'start'});return;}

 if(d.act==='simKin'){SIMSTATE.kin=!SIMSTATE.kin;rSim();return;}if(d.act==='simPlayFs'){const pb=$('#simPlay');if(pb)pb.click();return;}if(b.id==='simPlay'){if(SIM.done)simInit();SIMSTATE.playing=!SIMSTATE.playing;updPlay();if(SIMSTATE.playing){simLast=0;simRAF=requestAnimationFrame(simLoop);}else simDraw();return;}
 switch(d.act){
  case'import':$('#fileDxf').click();break;
  case'fusDxf':fusPull('dxf');break;case'fusJob':fusSendJob();break;case'fusJobZip':fusJobZip();break;case'fusTools':fusToolsJSON();break;case'fusStl':fusPull('stl');break;case'fusNC':fusSaveNC();break;case'fusZip':fusZip();break;case'fusHello':FUS.info=null;rFusion();break;
  case'img':$('#fileImg').click();break;
  case'demo':WARN=[];S.meshT=null;importDXF(demoDXF(),'demo-bracket.dxf','in');S.src='dxf';S.excl=[];buildProgram();VIEW.fitted=false;rProgram();break;
  case'fit':fitView();drawView();break;
  case'zIn':case'zOut':{if(VIEW.mode==='3d'){VIEW.z3*=d.act==='zIn'?1.25:0.8;drawView();break;}const cv=$('#pvc'),r=cv.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,d.act==='zIn'?1.3:1/1.3);drawView();break;}
  case'togglePaths':VIEW.paths=!VIEW.paths;b.style.color=VIEW.paths?'var(--blue)':'';drawView();break;
  case'auto':autoProgram();buildProgram();rProgram();break;
  case'addOp':{const f=S.feats.find(x=>x.kind!=='holes')||S.feats[0];const tl=findTool(x=>x.type==='flat');if(!tl)break;const o=newOp(f&&f.kind==='holes'?'drill':'contour',f?f.id:null,tl.id,{zBot:-0.25});if(SU()==='op2')o.setup='op2';S.ops.push(o);OPEN.add(o.id);regen();renderOps();break;}
  case'copyG':copyText(GCODE);break;
  case'saveG':postGate();break;
  case'pdfPick':pdfPicker();break;
  case'aiRead':aiRead();break;
  case'renamePart':S._ren=true;render();setTimeout(()=>{const i=$('#partName');if(i){i.focus();i.select();}},50);break;
  case'renameOk':{const i=$('#partName');if(i){const v=i.value.trim().slice(0,60);if(v){S.hdr.name=v;S.dxfName=v;}}S._ren=false;persist();render();toast(LANG==='vi'?'Đã đổi tên':'Renamed');break;}
  case'clearPart':{const vi=LANG==='vi';undoNow();Object.assign(S,{raw:{loops:[],circles:[],opens:[]},geom:null,feats:[],ops:[],excl:[],dwg:null,dxfName:'',src:'',ref:null,pdfInfo:null,pdfPage:0,meshT:null,meshInfo:null,meshAx:null,cylMap:null,_hm:null});PDFDOC=null;VIEW.sel=null;WARN=[];buildProgram();render();persist();toast(vi?'Đã xóa bản vẽ — bấm ↶ (Hoàn tác) nếu muốn lấy lại':'Drawing removed — tap ↶ (Undo) to bring it back');break;}
  case'gateForce':{closeSheet&&closeSheet();const ext=S.ext||'gcd',base=(S.hdr.name||'PART').toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,20)||'PART';const body=GCODE.replace(/\n/g,'\r\n');
   if(S.ops.some(o=>o.on&&opSU(o)==='op2')){const keep=SU(),F=[];for(const su of['op1','op2']){S.setup=su;buildProgram();F.push({name:base+'_'+su.toUpperCase()+'.'+ext,data:new TextEncoder().encode(GCODE.replace(/\n/g,'\r\n'))});}S.setup=keep;buildProgram();saveFile(base+'.zip',makeZip(F),true);toast(LANG==='vi'?'Đã lưu OP1 + OP2 (2 chương trình)':'Saved OP1 + OP2 (2 programs)');break;}
   if(ext==='txt')saveFile(base+'.txt',body);else saveFile(base+'.zip',makeZip([{name:base+'.'+ext,data:new TextEncoder().encode(body)}]),true);break;}
  case'stl':exportSTL();break;case'step':exportSTEP();break;
  case'simPrev':{const c=CS();const cur=SIM.i>0?c[Math.min(SIM.i,c.length)-1][9]:-1;let k=SIM.i;while(k>0&&c[k-1][9]===cur)k--;const prevOp=k>0?c[k-1][9]:-1;if(prevOp>=0){while(k>0&&c[k-1][9]===prevOp)k--;}SIMSTATE.playing=false;updPlay();simJump(k);break;}
  case'simEnd':SIMSTATE.playing=false;updPlay();simJump(CS().length);break;
  case'moReset':if(S.mo)delete S.mo[mach0().id];S.ops.forEach(o=>o.auto&&applyFeeds(o));buildProgram();persist();render();break;
  case'cmdRun':{const tx=$('#cmdTxt').value.trim()||cmdEx();S._cmd=tx;const R=cmdParse(tx);if(R.err){S._cmdRes=[R.err];rDraw();break;}cmdBuild(R);S._cmdRes=R.understood.concat([(LANG==='vi'?'→ ':'→ ')+S.feats.length+' '+t('features').toLowerCase()+', '+S.ops.length+' '+t('ops').toLowerCase()]);persist();rDraw();toast(LANG==='vi'?'Đã tạo chương trình':'Program made');break;}
  case'engAdd':{const tx=$('#engT').value||'MINI CAM',h=+$('#engH').value||0.2,x=+$('#engX').value||0,y=+$('#engY').value||0,d=+$('#engD').value||0.01;S._eng={t:tx,h,x,y,d};const tl=findTool(q=>q.type==='chamfer'||q.type==='spot',(a,b)=>a.dia-b.dia);if(!tl){toast(LANG==='vi'?'Cần dao vát mép hoặc khoan mồi':'Needs a chamfer or spot tool');break;}
   S.ops.push(newOp('engrave',null,tl.id,{text:tx,th:h,x0:x,y0:y,align:'center',zBot:-Math.abs(d)}));buildProgram();persist();toast(LANG==='vi'?'Đã thêm bước khắc chữ':'Engraving op added');break;}
  case'simEach':SIMSTATE.stopEach=!SIMSTATE.stopEach;rSim();break;case'simStopCrash':SIMSTATE.stopCrash=SIMSTATE.stopCrash===false;rSim();break;
  case'simClrStop':SIMSTATE.stopAt=null;rSim();break;
  case'lqReset':S._la={};rLearn();break;
  case'projSave':{const j=JSON.stringify({miniCamProject:1,...S,ref:S.ref,meshT:null,_hm:null,cylMap:null});saveFile(((S.hdr.name||'project').replace(/[^\w-]/g,'_'))+'.json',j);break;}
  case'resetAll':if(b.dataset.armed){try{localStorage.clear();}catch(_){}location.reload();}else{b.dataset.armed=1;b.innerHTML=IC.del+t('resetConfirm');setTimeout(()=>{delete b.dataset.armed;if(b.isConnected)b.innerHTML=IC.del+t('resetAll');},3000);}break;
  case'lSave':{const L=S.lathe,base=(S.hdr.name||'SHAFT').toUpperCase().replace(/[^A-Z0-9_-]/g,'');const ext=S.post==='siemens'?'mpf':(S.ext||'nc');saveFile(base+'.zip',makeZip([{name:base+'.'+ext,data:new TextEncoder().encode(L.gcode.replace(/\n/g,'\r\n'))}]),true);break;}
  case'lCopy':copyText(S.lathe.gcode);break;
  case'lAdd':{const ty=$('#lAddSel').value;S.lathe.ops.push({type:ty,tool:{lface:1,lrough:1,lfinish:2,lgroove:3,lthread:4,ldrill:5,lpart:6}[ty],on:true,doc:0.06,leaveX:0.01,zPos:-0.5,width:0.125,dia:0.9,peckX:0.05,pitch:0.05,zEnd:-0.75,passes:8,depth:0.5,peck:0.15});rLathe();break;}
  case'lReset':if(LSIM){LSIM.playing=false;LSIM.k=0;LSIM.r.fill(S.lathe.stockD/2);latheDraw($('#lcv'),0);}break;
  case'demo3':loadDemo('3');break;case'demo4':loadDemo('4');break;case'demo5':loadDemo('5');break;
  case'jStock':{const e=document.querySelector('[data-b="stock.x"]');e&&e.scrollIntoView({behavior:'smooth',block:'center'});break;}case'jFix':S.tab='fixtures';render();break;case'jTools':S.tab='tools';render();break;case'jOps':{const e=$('#ops');e&&e.scrollIntoView({behavior:'smooth',block:'start'});break;}case'jSim':S.tab='sim';render();break;
  case'tplSave':{const n=($('#tplName')||{}).value;tplSave(n&&n.trim());rProgram();toast(LANG==='vi'?'Đã lưu mẫu':'Template saved');break;}case'quoteCopy':{const tx=quoteText();(navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(()=>toast(LANG==='vi'?'Đã chép báo giá':'Quote copied')).catch(()=>toast(tx.slice(0,80)));break;}case'pjSave':S._projOpen=1;projSave(false);rProgram();break;case'projSaveNew':S._projOpen=1;projSave(true);rProgram();break;
  case'nestAdd':S.nest.items.push({src:'plate',qty:1});rNest();break;case'nestTap':S.nestTapOn=!S.nestTapOn;if(S.nestTapOn)S.nestMoveOn=false;rNest();break;case'nestMove':S.nestMoveOn=!S.nestMoveOn;if(S.nestMoveOn)S.nestTapOn=false;else S.nestSel=null;rNest();break;case'nestRot':nestRotSel();break;case'nestPosReset':S.nestPos={};S.nestSel=null;persist();rNest();break;case'nestTabAuto':S.nestTabs={};persist();rNest();break;case'nestDxf':$('#fileNest').click();break;
  case'nestCopy':copyText(NESTG);break;
  case'nestSave':{const base=((S.hdr.name||'NEST')+'_NEST').toUpperCase().replace(/[^A-Z0-9_-]/g,'');const ext=S.ext||'gcd';const body=NESTG.replace(/\n/g,'\r\n');if(ext==='txt')saveFile(base+'.txt',body);else saveFile(base+'.zip',makeZip([{name:base+'.'+ext,data:new TextEncoder().encode(body)}]),true);break;}
  case'savePdf':setupPDF();break;
  case'saveHtml':saveFile(((S.hdr.name||'PART')+'-setup').replace(/[^\w-]/g,'_')+'.html',setupHTML());break;
  case'addTool':{const x={id:nid('t'),num:Math.max(0,...S.tools.map(x=>x.num))+1,type:'flat',desc:'New end mill',dia:0.25,flutes:3,mat:'carbide',coat:'none',loc:0.75,oal:2.5};S.tools.push(x);editTool(x.id);break;}
  case'closeSheet':closeSheet();persist();break;
  case'importJson':$('#fileJson').click();break;
  case'exportJson':{const body=JSON.stringify({format:'minicam-tools',version:1,units:'in',tools:S.tools.map(({id,...r})=>r)},null,1);saveFile(((S.hdr.name||'TOOLS')+'_tools.json').replace(/[^\w.-]/g,'_'),body);break;}
  case'exportCSV':{const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const rows=[['Tool','Description','Diameter','Length','Diameter Wear','Length Wear','Type','Flutes','Vendor','Part No','Notes'].map(q).join(',')];S.tools.slice().sort((a,b)=>a.num-b.num).forEach(x=>rows.push([x.num,x.desc,(+x.dia).toFixed(4),'0.0000','0.0000','0.0000',x.type,x.flutes||'',x.vendor||'',x.partNo||'',x.notes||''].map(q).join(',')));saveFile(((S.hdr.name||'TOOLS')+'_tooltable.csv').replace(/[^\w.-]/g,'_'),rows.join('\r\n'));break;}
  case'simHD':{SIMSTATE.hd=!SIMSTATE.hd;b.classList.toggle('pri',SIMSTATE.hd);const at=SIM?SIM.i:0;simJump(at);break;}
  case'simReset':SIMSTATE.playing=false;updPlay();simInit();simDraw();break;
  case'simNext':{const cur=CS()[SIM.i]?CS()[SIM.i][9]:-1;let k=CS().findIndex((s,i)=>i>SIM.i&&s[9]!==cur);if(k<0)k=CS().length;SIMSTATE.playing=false;updPlay();const t0=SIM.i;while(SIM.i<k){const s=SEGS[SIM.i];simAdvance(Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])*(1-SIM.u)+1e-9);}simDraw();break;}
  case'addBolt':{const c=CALC.bc;for(let i=0;i<c.n;i++){const a=(c.a+360*i/c.n)*Math.PI/180;S.raw.circles.push({x:0,y:0,r:c.h/2,_p:[c.x+c.d/2*Math.cos(a),c.y+c.d/2*Math.sin(a)]});}
   // bolt-circle coordinates are in program coords: convert back to raw coords
   const b=partBounds(S.raw);let[dx,dy]=zeroOff(b);
   S.raw.circles.forEach(q=>{if(q._p){q.x=q._p[0]-dx;q.y=q._p[1]-dy;delete q._p;}});applyZero();autoProgram();buildProgram();toast(t('imported'));break;}
  case'print':try{window.print();}catch(_){toast(t('printFail'));}setTimeout(()=>toast(t('printFail')),400);break;
 }
});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'){closeSheet();persist();}});
$('#fileNest').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)nestImport(f);});
$('#fileDxf').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';const ext=(f.name.split('.').pop()||'').toLowerCase();const uSel=$('#dxfU')?.value||'auto';WARN=[];
 try{
  if(ext==='dwg'){toast('DWG → DXF');WARN=[t('dwgNote')];}
  else if(!['dxf','dwg','stl','step','stp','pdf'].includes(ext)&&(/^image\//.test(f.type)||['jpg','jpeg','png','heic','webp'].includes(ext))){setRef(f,()=>{if(AIS)aiRead();else toast(LANG==='vi'?'Ảnh đã gắn làm hình tham khảo — đọc tự động bằng AI chỉ có khi mở app trong Claude':'Image kept as reference — AI reading needs the app opened inside Claude');});return;}
  else if(ext==='stl'){toast('STL…');const T=C.parseSTL(await f.arrayBuffer());const M=C.meshLevels(T,1e-3);S.meshT=T;importMesh(M,f.name,uSel,null);}
  else if(ext==='step'||ext==='stp'){toast('STEP…');S.meshT=null;const txt=await f.text();let su='mm';try{const r=stepTris(txt),T=[];su=r.mmK===25.4?'in':r.mmK===1000?'m':'mm';for(let i=0;i+8<r.tris.length;i+=9)T.push(r.tris.slice(i,i+9));if(T.length&&T.length<=60000)S.meshT=T;}catch(_){S.meshT=null;}let M=null;try{M=C.parseSTEP(txt,1e-3);}catch(_){}if((!M||!M.levels.length)&&S.meshT){M=C.meshLevels(S.meshT,1e-3);M.unit=su;}if(!M||!M.levels.length)throw new Error('no flat faces found');importMesh(M,f.name,uSel,M.unit);}
  else if(ext==='pdf'){toast('PDF…');S.meshT=null;await importPDF(await f.arrayBuffer(),f.name);if(PDFDOC){S.tab='program';render();persist();return;}}
  else{S.meshT=null;importDXF(await f.text(),f.name,uSel);S.src='dxf';}
  buildProgram();
 }catch(err){WARN.push(f.name+': '+err.message);}
 VIEW.fitted=false;if(CAMIMP){CAMIMP=false;S.ops=[];OPEN.clear();CAMV.feat=null;CAMV.op=null;buildProgram();S.tab='cam';}else S.tab='program';render();});
/* ---------- read a raster drawing (jpg / png / webp / scanned PDF) with Claude ---------- */
let AIS=null,AIBUSY=false;
try{if(window.claude&&window.claude.use)window.claude.use('sample').then(x=>{AIS=x;if(x&&S.tab==='program')rProgram();}).catch(()=>{});}catch(e){}
const AIPROMPT=`You are reading ONE mechanical / machining drawing image for a CAM program. Read every dimension text carefully (use the printed numbers, not pixel measurements). Answer with ONLY a JSON object, no prose, in this shape:
{"units":"in"|"mm","kind":"mill"|"lathe","material":string|null,"thickness":number|null,
 "outline":[[x,y],...],
 "pockets":[{"pts":[[x,y],...],"depth":number,"name":string}],
 "holes":[{"x":number,"y":number,"dia":number,"depth":number|null,"cbore":{"dia":number,"depth":number}|null,"csk":{"dia":number,"angle":number}|null,"thread":string|null}],
 "lathe":{"profile":[[z,diameter],...]}|null,
 "notes":[string],"uncertain":[string]}
Rules:
- Mill parts: coordinates of the TOP view, origin at the part's lower-left corner, x to the right, y up, in the drawing's units. outline = closed outer boundary; approximate arcs and fillets with points every 10 degrees.
- thickness = overall part height (from the side / section view).
- pockets: closed boundary of each recessed area, depth below the top face. A slot or step that runs out through the part edge must extend 0.25 in (6 mm) past that edge.
- holes: one entry per hole; depth null means through; thread like "M8x1.25" or "1/4-20" when the drawing calls a thread.
- Lathe parts (turned, round): kind "lathe", fill lathe.profile from the left end z=0 to the right end, with the OUTER diameter at each change; outline may be [].
- If something is not dimensioned, estimate it from the proportions and add a short note to "uncertain".`;
async function aiBlob(){const r=await fetch(S.ref);return await r.blob();}
async function aiRead(){const vi=LANG==='vi';if(!AIS){toast(vi?'Chỉ có khi mở MINI CAM trong Claude':'Only available inside Claude');return;}if(!S.ref){toast(vi?'Chưa có ảnh bản vẽ':'No drawing image yet');return;}if(AIBUSY)return;
 AIBUSY=true;rProgram();toast(vi?'Đang đọc ảnh bản vẽ… (10–40 giây)':'Reading the drawing… (10–40 s)');
 try{const blob=await aiBlob();const res=await AIS(AIPROMPT,{images:[blob],modelTier:'complex',cache:false});let t=(res&&res.text)||'';const m=t.match(/\{[\s\S]*\}/);if(!m)throw new Error(vi?'AI không trả về dữ liệu':'no data from AI');const J=JSON.parse(m[0]);aiApply(J);}
 catch(e){const code=e&&e.code;WARN.push((vi?'Đọc ảnh bằng AI: ':'AI read: ')+(code==='rate_limited'?(vi?'đang bận, thử lại sau ít phút':'busy, try again in a few minutes'):code==='not_granted'?(vi?'chưa cho phép':'not allowed'):(e.message||e)));if(code==='not_granted')AIS=null;}
 AIBUSY=false;S.tab='program';render();}
function aiApply(J){const vi=LANG==='vi',mm=/mm/i.test(J.units||''),k=mm?1/25.4:1;const P=a=>(a||[]).filter(q=>Array.isArray(q)&&q.length>=2&&isFinite(q[0])&&isFinite(q[1])).map(q=>[+q[0],+q[1]]);
 const loops=[],ld=[],circles=[],opens=[];const out=P(J.outline);if(out.length>=3){loops.push(out);ld.push(undefined);}
 (J.pockets||[]).forEach(pk=>{const q=P(pk.pts);if(q.length>=3){loops.push(q);ld.push(isFinite(pk.depth)&&pk.depth>0?+pk.depth:undefined);}});
 const taps=[];(J.holes||[]).forEach(h=>{if(!isFinite(h.x)||!isFinite(h.y)||!(h.dia>0))return;let d=+h.dia;const tp=h.thread?C.TAPS.find(x=>x[0].toLowerCase().replace(/\s/g,'')===String(h.thread).toLowerCase().replace(/\s/g,'').replace('×','x')):null;if(tp){d=tp[3]/k;taps.push(tp[0]);}
  const c={x:+h.x,y:+h.y,r:d/2};c.depth=h.depth==null||!(h.depth>0)?null:+h.depth;circles.push(c);if(h.cbore&&h.cbore.dia>d)circles.push({x:+h.x,y:+h.y,r:h.cbore.dia/2,depth:+h.cbore.depth||0.1*(1/k)});});
 if(J.kind==='lathe'&&J.lathe&&Array.isArray(J.lathe.profile)&&J.lathe.profile.length>1){const pr=P(J.lathe.profile).map(q=>[q[0],q[1]/2]);opens.push([[pr[0][0],0]].concat(pr,[[pr[pr.length-1][0],0]]));}
 if(!loops.length&&!circles.length&&!opens.length)throw new Error(vi?'AI không thấy hình chi tiết':'AI found no part geometry');
 let g={loops,circles,opens};if(ld.some(x=>x!==undefined))g.ld=ld;g=C.scaleGeom(g,k,0,0);
 S.raw=g;S.src='ai';S.rawUnits=mm?'mm':'in';S.dwg={texts:(J.notes||[]).concat(J.material?['MATERIAL: '+J.material]:[]).map(x=>({text:String(x),x:0,y:0,h:0.1})),dims:[],title:J.material?{material:J.material}:null};
 if(J.thickness>0)S.stock.part=+(J.thickness*k).toFixed(4);
 if(J.material){for(const[re,kk]of MATWORDS)if(re.test(String(J.material).toUpperCase())){S.mat=kk;break;}}
 finishImport((S.refName||'image')+' (AI)');
 if(J.kind==='lathe'&&opens.length){L0();S.lathe.src='dxf';WARN.push(vi?'Chi tiết tiện: bấm Tiện để xem chương trình tiện từ biên dạng AI đọc được.':'Turned part: tap Lathe to see the program from the profile.');}
 WARN.push((vi?'🤖 AI đã đọc ảnh — kiểm tra lại kích thước trước khi chạy máy.':'🤖 Read by AI — check the dimensions before cutting.')+((J.uncertain||[]).length?(vi?' Chưa chắc: ':' Not sure: ')+J.uncertain.join(' · '):''));
 buildProgram();VIEW.fitted=false;persist();toast((vi?'AI đọc xong: ':'AI read: ')+S.feats.length+' '+t('features').toLowerCase());}
function setRef(f,then){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),sc=Math.min(1,1600/Math.max(im.width,im.height));c.width=im.width*sc;c.height=im.height*sc;const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.drawImage(im,0,0,c.width,c.height);S.ref=c.toDataURL('image/jpeg',0.88);S.refName=f.name;render();if(then)then();};im.src=r.result;};r.readAsDataURL(f);}
function finishImport(name){S.dxfName=name;S.excl=[];const bb=partBounds(S.raw);S.stock.x=+(bb[2]-bb[0]+0.25).toFixed(3);S.stock.y=+(bb[3]-bb[1]+0.25).toFixed(3);applyZero();autoProgram();toast(t('imported')+': '+S.feats.length+' '+t('features').toLowerCase());}
function meshAnalyze(){if(!S.meshT||!S.meshInfo){S.meshAx=null;return;}try{const h=C.meshHoles(S.meshT,S.meshInfo.sc);const dirs=[[0,0,1]];h.holes.filter(x=>x.axis!=='Z').forEach(x=>{const d=[0,0,0];d['XYZ'.indexOf(x.axis)]=x.open[0]||1;dirs.push(d);});if(h.undercut>0.01)dirs.push([0,0,-1]);
 S.meshAx={...C.decideAxes(dirs,h.undercut),holes:h.holes,undercut:h.undercut};}catch(e){S.meshAx=null;}}
/* blind holes that open on the bottom of a 3D model: drilled from OP2 after the flip */
function botFeats(dx,dy){if(S.src!=='mesh'||!S.meshAx||!S.meshAx.holes)return[];const H=S.meshAx.holes.filter(h=>h.axis==='Z'&&!h.through&&h.open&&h.open.length===1&&h.open[0]===-1);const G=new Map();
 for(const h of H){const k=h.dia.toFixed(3);if(!G.has(k))G.set(k,{id:'HB'+k.replace('.','_'),kind:'holes',dia:+h.dia.toFixed(4),pts:[],depth:+h.len.toFixed(4),bot:true});const g=G.get(k);g.pts.push([+(h.at[0]+dx).toFixed(4),+(h.at[1]+dy).toFixed(4)]);g.depth=Math.max(g.depth,+h.len.toFixed(4));}return[...G.values()];}
function importMesh(M,name,uSel,unit){
 const g=C.levelsTo25D(M,1e-3);if(!g)throw new Error('no top face');
 const b=C.geomBox(g),ext=Math.max(b[2]-b[0],b[3]-b[1]);let u=uSel!=='auto'?uSel:unit||(ext>40?'mm':'in');const sc=u==='mm'?1/25.4:u==='cm'?1/2.54:u==='m'?39.37:1;
 S.raw=C.scaleGeom(g,sc,0,0);S.src='mesh';S.dwg=null;S.meshInfo={sc,zTop:Math.max(...M.levels.map(l=>l.z))};S._hm=null;S.cylMap=null;S.stock.part=+(g.thick*sc).toFixed(4);
 meshAnalyze();finishImport(name);if(g.ignored)WARN.push(g.ignored+' '+t('ignoredFaces'));}
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('cannot load '+src));document.head.appendChild(s);});}
async function loadPDFjs(){if(window.pdfjsLib)return;
 // same pdf.js generation the importer is tested with (v6, ES module); old browsers fall back to v3
 try{const B6='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/';const L=await import(B6+'pdf.min.mjs');L.GlobalWorkerOptions.workerSrc=B6+'pdf.worker.min.mjs';window.pdfjsLib=L;return;}catch(e){console.warn('pdf.js 6 failed, using 3',e);}
 const B='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';await loadScript(B+'pdf.worker.min.js');await loadScript(B+'pdf.min.js');window.pdfjsLib.GlobalWorkerOptions.workerSrc=B+'pdf.worker.min.js';}
let PDFDOC=null;
async function pdfPage(doc,L,n){const page=await doc.getPage(n);const ol=await page.getOperatorList(),O=L.OPS,sc=1/72;let m=[1,0,0,1,0,0];
 let gs={lw:1,col:'k',dash:false};const st=[];const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const P=(x,y)=>[(m[0]*x+m[2]*y+m[4])*sc,(m[1]*x+m[3]*y+m[5])*sc];const pieces=[];let path=[],cur=null,last=[0,0];
 const flush=c=>{if(cur&&cur.length>1)path.push({pts:cur,closed:!!c});cur=null;};
 const bez=(p0,p1,p2,p3)=>{for(let i=1;i<=10;i++){const t_=i/10,u=1-t_;cur.push([u*u*u*p0[0]+3*u*u*t_*p1[0]+3*u*t_*t_*p2[0]+t_*t_*t_*p3[0],u*u*u*p0[1]+3*u*u*t_*p1[1]+3*u*t_*t_*p2[1]+t_*t_*t_*p3[1]]);}};
 const colOf=a=>{let r,g,b;if(typeof a[0]==='string'&&a[0][0]==='#'){const h=a[0];r=parseInt(h.slice(1,3),16);g=parseInt(h.slice(3,5),16);b=parseInt(h.slice(5,7),16);}else{[r,g,b]=a;}return Math.max(r,g,b)<40?'k':'c';};
 const paint=(stroke,fill)=>{flush();const lw=gs.lw*Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));if(stroke)path.forEach(q=>pieces.push({...q,lw:+lw.toFixed(3),col:gs.col,dash:gs.dash,fill:!!fill}));path=[];};
 const SK=new Set([O.stroke,O.closeStroke,O.fillStroke,O.eoFillStroke,O.closeFillStroke,O.closeEOFillStroke]),FS=new Set([O.fillStroke,O.eoFillStroke,O.closeFillStroke,O.closeEOFillStroke]),FL=new Set([O.fill,O.eoFill,O.endPath]);
 for(let i=0;i<ol.fnArray.length;i++){const fn=ol.fnArray[i],a=ol.argsArray[i];
  if(fn===O.save)st.push([m.slice(),{...gs}]);else if(fn===O.restore){const q=st.pop();if(q){m=q[0];gs=q[1];}}else if(fn===O.transform)m=mul(m,a);
  else if(fn===O.paintFormXObjectBegin){st.push([m.slice(),{...gs}]);if(a&&a[0])m=mul(m,a[0]);}else if(fn===O.paintFormXObjectEnd){const q=st.pop();if(q){m=q[0];gs=q[1];}}
  else if(fn===O.setLineWidth)gs.lw=a[0];else if(fn===O.setDash)gs.dash=!!(a[0]&&a[0].length);else if(fn===O.setStrokeRGBColor)gs.col=colOf(a);
  else if(fn===O.setGState&&a&&a[0]){for(const[k,v]of a[0]){if(k==='LW')gs.lw=v;if(k==='D')gs.dash=!!(v&&v[0]&&v[0].length);}}
  else if(SK.has(fn))paint(true,FS.has(fn));else if(FL.has(fn))paint(false);
  else if(fn===O.constructPath&&typeof a[0]==='number'){ // pdf.js 4+: [paintOp,[pathData],minMax]
   const d=a[1]&&a[1][0];if(d&&d.length!=null){let k=0;while(k<d.length){const op=d[k++];
    if(op===0){flush();last=P(d[k],d[k+1]);cur=[last];k+=2;}else if(op===1){if(!cur)cur=[last];last=P(d[k],d[k+1]);cur.push(last);k+=2;}
    else if(op===2){if(!cur)cur=[last];const p1=P(d[k],d[k+1]),p2=P(d[k+2],d[k+3]),p3=P(d[k+4],d[k+5]);bez(last,p1,p2,p3);last=p3;k+=6;}
    else if(op===3){if(!cur)cur=[last];const q1=P(d[k],d[k+1]),p3=P(d[k+2],d[k+3]);bez(last,[last[0]+2/3*(q1[0]-last[0]),last[1]+2/3*(q1[1]-last[1])],[p3[0]+2/3*(q1[0]-p3[0]),p3[1]+2/3*(q1[1]-p3[1])],p3);last=p3;k+=4;}
    else if(op===4){if(cur&&cur.length>2&&C.dist(cur[0],cur[cur.length-1])<1e-6)cur.pop();flush(true);}else break;}}
   flush();if(SK.has(a[0]))paint(true,FS.has(a[0]));else if(FL.has(a[0])||a[0]!=null)paint(false);}
  else if(fn===O.constructPath){const ops=a[0],c=a[1];let k=0;
   for(const op of ops){
    if(op===O.moveTo){flush();last=P(c[k],c[k+1]);cur=[last];k+=2;}
    else if(op===O.lineTo){if(!cur)cur=[last];last=P(c[k],c[k+1]);cur.push(last);k+=2;}
    else if(op===O.curveTo){if(!cur)cur=[last];const p1=P(c[k],c[k+1]),p2=P(c[k+2],c[k+3]),p3=P(c[k+4],c[k+5]);bez(last,p1,p2,p3);last=p3;k+=6;}
    else if(op===O.curveTo2){if(!cur)cur=[last];const p2=P(c[k],c[k+1]),p3=P(c[k+2],c[k+3]);bez(last,last,p2,p3);last=p3;k+=4;}
    else if(op===O.curveTo3){if(!cur)cur=[last];const p1=P(c[k],c[k+1]),p3=P(c[k+2],c[k+3]);bez(last,p1,p3,p3);last=p3;k+=4;}
    else if(op===O.closePath){if(cur&&cur.length>2&&C.dist(cur[0],cur[cur.length-1])<1e-6)cur.pop();flush(true);}
    else if(op===O.rectangle){flush();const x=c[k],y=c[k+1],w=c[k+2],h=c[k+3];path.push({pts:[P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)],closed:true});k+=4;}}
   flush();}}
 const v=page.view,pw=(v[2]-v[0])*sc,ph=(v[3]-v[1])*sc;const tc=await page.getTextContent();const texts=[];
 const lines=[];tc.items.forEach(it=>{if(!it.str||!it.str.trim())return;lines.push({s:it.str.trim(),x:(it.transform[4]-v[0])*sc,y:(it.transform[5]-v[1])*sc,w:(it.width||0)*sc});const T=it.transform,h=Math.hypot(T[0],T[1])||1,ux=T[0]/h,uy=T[1]/h;let off=0;it.str.split(/(\s+)/).forEach(w=>{const cw=(it.width||0)*(w.length/Math.max(1,it.str.length));if(w.trim())texts.push({s:w,x:(T[4]+ux*(off+cw/2)-v[0])*sc,y:(T[5]+uy*(off+cw/2)-v[1])*sc});off+=cw;});});
 pieces.forEach(q=>{q.pts=q.pts.map(p=>[p[0]-v[0]*sc,p[1]-v[1]*sc]);});
 const vp=page.getViewport({scale:2}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);await page.render({canvasContext:cx,viewport:vp}).promise;
 const tcv=document.createElement('canvas');tcv.width=300;tcv.height=Math.round(300*cv.height/cv.width);tcv.getContext('2d').drawImage(cv,0,0,tcv.width,tcv.height);
 return{n,pw,ph,pieces,texts,lines,ref:cv.toDataURL('image/jpeg',0.8),thumb:tcv.toDataURL('image/jpeg',0.7)};}
async function importPDF(buf,name){
 await loadPDFjs();const L=window.pdfjsLib,doc=await L.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise;const N=Math.min(doc.numPages,12);const pages=[];
 for(let n=1;n<=N;n++){try{pages.push(await pdfPage(doc,L,n));}catch(e){}}
 if(!pages.some(p=>p.pieces.length)){if(pages[0])S.ref=pages[0].ref;throw new Error(LANG==='vi'?'PDF không có nét vector (có thể là bản scan) — đã gắn làm hình tham khảo':'no vector lines (scanned?) — kept as reference image');}
 const isoOnly=p=>{const tx=(p.lines||[]).map(q=>q.s).join(' ');return/ISO(METRIC)?\s*VIEW|3D\s*VIEWS?|PICTORIAL/i.test(tx)&&!/(FRONT|TOP|SIDE|END|RIGHT|LEFT|BOTTOM)\s*VIEW|SECTION\s+[A-Z]|ELEVATION|PLAN VIEW/i.test(tx);};
 const det=C.pdfRescale(pages.map(p=>{if(isoOnly(p))return null;try{const r=C.pdfDetect(p.pieces,p.texts,p.pw,p.ph,{scale:S.pdfScale||1});return r.main>=0?r:null;}catch(e){return null;}}));
 if(!det.some(Boolean)&&pages.some(isoOnly)){S.ref=pages[0].ref;throw new Error(LANG==='vi'?'PDF này chỉ có hình 3D (isometric) để xem — app cần bản vẽ 2D có hình chiếu (FRONT / TOP VIEW). Hãy mở file bản vẽ 2D; hình 3D đã gắn làm hình tham khảo.':'This PDF only has 3D (isometric) pictures — the app needs a 2D drawing with projected views (FRONT / TOP VIEW). Open the 2D drawing; the 3D sheet is kept as a reference image.');}
 const notes=[].concat(...det.map(r=>r?r.notes:[])).join(' ');
 const score=r=>r?r.geom.loops.length*3+r.geom.circles.length+(r.sure?0.5:0):-1;let best=0;det.forEach((r,i)=>{if(score(r)>score(det[best]))best=i;});
 PDFDOC={name,pages:pages.map(p=>({n:p.n,ref:p.ref,thumb:p.thumb,lines:p.lines,np:p.pieces.length,nf:p.pieces.filter(q=>q.fill).length})),det,notes};
 if(!det[best]){S.ref=pages[0].ref;throw new Error(LANG==='vi'?'Không tìm thấy hình chiếu chi tiết trong PDF':'no part view found in the PDF');}
 pdfUse(best,true);if(pages.length>1)setTimeout(pdfPicker,60);}
function pdfThread(notes){const out=[];const re=/(\d+)\s*X\s+(#?\d+(?:\/\d+)?-\d+|M\d+(?:\.\d+)?\s*[xX×]\s*\d+(?:\.\d+)?)/g;let m;while((m=re.exec(notes))){const nm=m[2].replace(/\s/g,'').replace('×','x');const tp=C.TAPS.find(x=>x[0].toLowerCase()===nm.toLowerCase()||x[0].toLowerCase()==='#'+nm.toLowerCase());if(tp){const rest=notes.slice(m.index,m.index+80);const dm=rest.match(/(\d*\.\d+)\s*MIN/i);out.push({n:+m[1],tap:tp,depth:dm?parseFloat(dm[1]):null});}}return out;}
function pdfUse(i,quiet){const D=PDFDOC;if(!D||!D.det[i])return;let r=D.det[i];S.ref=D.pages[i].ref;S.pdfPage=i;
 const thr=pdfThread(D.notes);if(!r.thick){const o=D.det.find(x=>x&&x.thick);if(o)r.thick=o.thick;}const g={loops:r.geom.loops.map(l=>l.map(p=>[+p[0].toFixed(4),+p[1].toFixed(4)])),circles:r.geom.circles.map(c=>({x:+c.x.toFixed(4),y:+c.y.toFixed(4),r:c.r})),opens:[]};
 // metric sheet → numbers were millimetres
 const metric=(/MILLIMET|\bMM\b|毫米/i.test(D.notes)&&!/\bINCH/i.test(D.notes))||(r.W>40&&!/\bINCH/i.test(D.notes));S.rawUnits=metric?'mm':'in';
 let gm=g;if(metric){gm=C.scaleGeom(g,1/25.4,0,0);g.loops=gm.loops;g.circles=gm.circles;r={...r,W:r.W/25.4,H:r.H/25.4,thick:r.thick?r.thick/25.4:r.thick};}
 // tapped holes from the callout (e.g. 7X 10-32 UNF-2B): matching count of same-size holes → tap-drill size
 const tapped=[];thr.forEach(t=>{const cand=g.circles.filter(c=>!c._t&&2*c.r>t.tap[3]*0.8&&2*c.r<t.tap[1]*1.35);if(cand.length>=t.n){cand.forEach(c=>{c.r=t.tap[3]/2;c._t=1;if(t.depth!=null)c.depth=+(t.depth+3*t.tap[2]).toFixed(4);});tapped.push({dia:t.tap[3],depth:t.depth!=null?+(t.depth+3*t.tap[2]).toFixed(4):undefined});}});g.circles.forEach(c=>delete c._t);
 g.circles.forEach(c=>{c.r=+c.r.toFixed(4);});
 S.dwg=pdfDwg(D,i);if(S.dwg.title&&S.dwg.title.matKey&&S.dwg.title.matKey!==S.mat){S.mat=S.dwg.title.matKey;setTimeout(()=>toast((LANG==='vi'?'Vật liệu theo bản vẽ: ':'Material from the drawing: ')+S.dwg.title.material),900);}
 // a pocket edge drawn a hair inside the outline (edge chamfer line) means the pocket runs out through that side
 const RUN=0.25;if(g.loops.length>1){const ob=C.bbox(g.loops[0]),e=0.03;for(let j=1;j<g.loops.length;j++){let open=false;g.loops[j]=g.loops[j].map(p=>{let x=p[0],y=p[1];if(Math.abs(x-ob[0])<e){x=ob[0]-RUN;open=true;}else if(Math.abs(x-ob[2])<e){x=ob[2]+RUN;open=true;}if(Math.abs(y-ob[1])<e){y=ob[1]-RUN;open=true;}else if(Math.abs(y-ob[3])<e){y=ob[3]+RUN;open=true;}return[x,y];});}}
 S.tapOnly=tapped.map(t=>t.dia).filter(Boolean);S.raw=g;S.src='pdf';S.pdfInfo={page:i+1,of:D.pages.length,W:r.W,H:r.H,how:r.how,thick:r.thick};dwgApply();if(r.thick)S.stock.part=r.thick;
 // pocket depths from "2X .500" style callouts on this sheet (deepest → biggest pocket); kept in the drawing so re-zeroing keeps them
 {const N=r.notes||[],dp=[];for(let j=0;j<N.length-1;j++)if(/^\d+X$/i.test(N[j])&&/^\d*\.\d+[^\d°]?$/.test(N[j+1])){const v=parseFloat(N[j+1]);if(v>0.02&&(!r.thick||v<r.thick)&&!dp.includes(v))dp.push(v);}
  const idx=g.loops.map((l,j)=>j).slice(1).sort((a,b)=>Math.abs(C.area(g.loops[b]))-Math.abs(C.area(g.loops[a])));dp.sort((a,b)=>b-a);
  if(idx.length&&dp.length===idx.length){g.ld=g.loops.map(()=>null);idx.forEach((j,k)=>g.ld[j]=dp[k]);}}
 {const allTxt=(D.pages[i].lines||[]).map(q=>q.s).join('\n');
  // a round loop around a hole that the drawing calls a BOSS is raised material, not a pocket
  if(/\bBOSS\b/i.test(allTxt)){for(let j2=g.loops.length-1;j2>=1;j2--){const l=g.loops[j2],cx=l.reduce((a,q)=>a+q[0],0)/l.length,cy=l.reduce((a,q)=>a+q[1],0)/l.length,rs=l.map(q=>Math.hypot(q[0]-cx,q[1]-cy)),rm=rs.reduce((a,b)=>a+b,0)/rs.length;
   if(rm<0.6&&rs.every(r_=>Math.abs(r_-rm)<rm*0.15)&&g.circles.some(c=>Math.hypot(c.x-cx,c.y-cy)<rm*0.3&&c.r<rm)){g.loops.splice(j2,1);if(g.ld)g.ld.splice(j2,1);}}}
  // "pockets … .04 deep" note → depth for pockets that have none
  const pm=allTxt.replace(/\n/g,' ').match(/POCKETS?[^.\d]{0,40}?~?\s*(\d*\.\d+)\s*(?:"|IN)?\s*DEEP/i);if(pm&&g.loops.length>1){const dv=parseFloat(pm[1]);if(dv>0&&(!r.thick||dv<r.thick)){g.ld=g.ld||g.loops.map(()=>undefined);for(let j2=1;j2<g.loops.length;j2++)if(g.ld[j2]==null)g.ld[j2]=dv;g.ld[0]=null;}}}
 finishImport(D.name);
 buildProgram();VIEW.fitted=false;
 if(!quiet){S.tab='program';render();persist();}
 toast((LANG==='vi'?'Trang ':'Sheet ')+(i+1)+': '+fl(r.W,3)+' × '+fl(r.H,3)+(r.thick?' × '+fl(r.thick,3):'')+' · '+S.feats.length+' '+t('features').toLowerCase());}
function pdfTitle(L){const out={},near=(re,below)=>{const l=L.find(q=>re.test(q.s));if(!l)return null;{const m_=l.s.match(/^[^:]{2,20}:\s*(.+)$/);if(m_&&m_[1].trim().length>1&&!re.test(m_[1]))return m_[1].trim();}const isLab=q=>/^(MATERIAL|DRAWN|CHECKED|APPROVED|SIZE|REV|SCALE|SHEET|PART|FINISH|SURFACE|TOLERANCES|ANGLES|DIMENSIONS|NOTES)\b/i.test(q.s);
  const lx=l.x+(l.w||0);let r=L.filter(q=>q!==l&&!isLab(q)&&Math.abs(q.y-l.y)<0.25&&q.x>lx-0.02&&q.x<lx+3.5).sort((a,b)=>Math.abs(a.y-l.y)*3+(a.x-lx)-(Math.abs(b.y-l.y)*3+(b.x-lx)))[0];
  if(!r||below)r=L.filter(q=>q!==l&&!isLab(q)&&q.y<l.y-0.05&&q.y>l.y-0.4&&Math.abs(q.x-l.x)<0.8).sort((a,b)=>(l.y-a.y)-(l.y-b.y))[0]||r;return r?r.s:null;};
 out.part=near(/^PART\s*(#|NO|NUMBER)|^P\/N|^DWG\.?\s*NO/i);out.rev=near(/^REV(ISION)?\b/i,true);if(out.rev&&out.rev.length>4)out.rev=null;out.material=near(/^MAT(ERIA)?L\b|^MAT'L/i);
 const fn=L.find(q=>/^FINISH\b/i.test(q.s));if(fn)out.finish=near(/^FINISH\b/i);
 if(out.material)for(const[re,k]of MATWORDS)if(re.test(out.material.toUpperCase())){out.matKey=k;break;}
 const tol={},ang=L.find(q=>/^ANGLES?\b/i.test(q.s));L.forEach(q=>{const m=q.s.match(/^(X{1,4})\s*=\s*±?\s*(\d*\.?\d+)?/i);if(!m)return;let v=m[2]?parseFloat(m[2]):null;if(v==null){const r=L.filter(o=>Math.abs(o.y-q.y)<0.06&&o.x>q.x&&o.x<q.x+0.8&&/^±?\s*\d*\.?\d+°?$/.test(o.s)).sort((a,b)=>a.x-b.x)[0];if(r)v=parseFloat(r.s.replace(/[±°\s]/g,''));}
  if(v==null)return;if(ang&&Math.abs(q.x-ang.x)<0.3&&q.y<ang.y)tol.ang=v;else tol['x'+m[1].length]=v;});L.forEach(q=>{const m=q.s.match(/^TOL(?:ERANCE)?S?\.?\s*:?\s*±\s*(\d*\.\d+)/i);if(m&&!tol.x2){tol.x2=tol.x3=parseFloat(m[1]);}});if(Object.keys(tol).length){out.tol={};['x1','x2','x3','x4','ang'].forEach(k=>{if(tol[k]!=null)out.tol[k]=tol[k];});}
 const sf=L.find(q=>/^SURFACE\s+FINISH/i.test(q.s));if(sf){const r=L.find(q=>q!==sf&&/^\d+(\.\d+)?$/.test(q.s)&&q.y<sf.y&&q.y>sf.y-0.3&&Math.abs(q.x-sf.x)<0.6);if(r)out.ra=r.s;}
 Object.keys(out).forEach(k=>out[k]==null&&delete out[k]);return out;}
function pdfDwg(D,i){const keep=[],seen=new Set();const order=[i].concat(D.pages.map((_,j)=>j).filter(j=>j!==i));
 const junk=/intellectual property|right to copy|commercial purposes|redistribute|outside of the|PROPRIETARY|CONFIDENTIAL|DO NOT SCALE|^SHEET \d+ OF|^\d{1,2}\/\d{1,2}\/\d{2,4}$/i;
 order.forEach(j=>{const p=D.pages[j],L=p.lines||[],r=D.det[j],z=r&&r.zone,pw=Math.max(...L.map(q=>q.x),1),ph=Math.max(...L.map(q=>q.y),1);
  const cnt={};L.forEach(q=>{if(/^[A-Z]$/.test(q.s))cnt[q.s]=(cnt[q.s]||0)+1;});const sect=L.map(q=>q.s).join(' ');
  L.forEach(q=>{const s=q.s;if(seen.has(s)||junk.test(s))return;if(/^\d+$/.test(s))return;if(/^[\d.\s°RXØ⌀#±-]+[CL]?$/.test(s)&&!/[A-Z]{2}/.test(s))return;
   if(/^[A-Z]$/.test(s)){if(cnt[s]>1||new RegExp('(SECTION|DETAIL|VIEW)\\s+'+s+'\\b').test(sect)||(s==='L'&&/\dC\b/.test(sect)))return;}
   if(z&&q.x>z[0]&&q.y<z[3]&&j!==i)return;seen.add(s);keep.push({text:s,x:q.x,y:q.y,h:0.1,tb:!!(z&&q.x>z[0]&&q.y<z[3])});});});
 const sf=pdfTitle(D.pages[i].lines||[]);if(sf.ra)keep.push({text:'SURFACE FINISH '+sf.ra+' UIN',x:0,y:0,h:0.1,tb:true});
 return{texts:keep,dims:[],title:sf,src:'pdf'};}
function pdfPicker(){const D=PDFDOC;if(!D)return;const vi=LANG==='vi';
 openSheet(`<div class="grab"></div><h2 style="margin:0 0 4px">${vi?'Bản vẽ PDF — chọn trang':'PDF drawing — pick a sheet'}</h2><p class="sub" style="margin:0 0 10px;font-size:13px">${vi?'App đã bỏ khung, khung tên, logo, hình 3D và đường kích thước; tự đọc tỉ lệ từ kích thước ghi trên bản vẽ.':'Border, title block, logo, iso view and dimension lines are ignored; the scale is read from the numbers on the drawing.'}</p>
 <div style="display:grid;gap:10px">${D.pages.map((p,i)=>{const r=D.det[i];const nh=r?r.geom.circles.length:0,nl=r?Math.max(0,r.geom.loops.length-1):0;
  return`<button class="btn" data-pdfpg="${i}" style="display:flex;gap:10px;align-items:center;text-align:left;padding:8px;${S.pdfPage===i?'outline:2px solid var(--acc)':''}"><img src="${p.thumb}" style="width:120px;border-radius:6px;border:1px solid var(--line);background:#fff;flex:none"><span style="font-size:14px;line-height:1.35"><b>${vi?'Trang':'Sheet'} ${i+1}</b>${S.pdfPage===i?' ✓':''}<br>${r?`${fl(r.W,3)} × ${fl(r.H,3)}${r.thick?' × '+fl(r.thick,3):''}<br><span class="sub">${nl} ${vi?'hốc/biên trong':'inner shapes'} · ${nh} ${vi?'lỗ':'holes'}<br>${vi?'tỉ lệ':'scale'}: ${esc(r.how||'')}</span>`:`<span class="sub">${vi?'không thấy hình chiếu':'no view found'}</span>`}</span></button>`;}).join('')}</div>`);}

$('#fileImg').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),s=Math.min(1,1400/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.ref=c.toDataURL('image/jpeg',0.85);render();};im.src=r.result;};r.readAsDataURL(f);e.target.value='';});
$('#fileJson').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;const tx=await f.text();e.target.value='';if(/\.csv$/i.test(f.name)){const n=importCSVTools(tx);toast(n?(LANG==='vi'?'Đã nhập '+n+' dao từ CSV':'Imported '+n+' tools from CSV'):t('jsonBad'));if(n){buildProgram();render();}return;}let j;try{j=JSON.parse(tx);}catch(_){toast(t('jsonBad'));return;}
 const n=importJSON(j);toast(n?t('jsonOk')+': '+n:t('jsonBad'));if(n){buildProgram();render();}});
function importCSVTools(tx){const L=tx.split(/\r?\n/).filter(l=>l.trim());if(L.length<2)return 0;const sp=l=>{const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch==='"'&&l[i+1]==='"'){c+='"';i++;}else if(ch==='"')q=false;else c+=ch;}else if(ch==='"')q=true;else if(ch===','){o.push(c);c='';}else c+=ch;}o.push(c);return o.map(s_=>s_.trim());};
 const H=sp(L[0]).map(h=>h.toLowerCase()),ix=k=>H.findIndex(h=>k.some(w=>h.includes(w)));const iN=ix(['tool','pocket','no']),iD=ix(['desc','name']),iDia=ix(['diam']),iT=ix(['type']),iF=ix(['flute']),iV=ix(['vendor']),iP=ix(['part']),iNo=ix(['note']);if(iN<0||iDia<0)return 0;let n=0;
 for(const l of L.slice(1)){const c=sp(l),num=parseInt(c[iN]),dia=parseFloat(c[iDia]);if(!(num>0)||!(dia>0))continue;const desc=iD>=0?c[iD]:'T'+num;const ty=iT>=0&&c[iT]?c[iT].toLowerCase():/drill/i.test(desc)?'drill':/tap/i.test(desc)?'tap':/ball/i.test(desc)?'ball':/chamf/i.test(desc)?'chamfer':/face/i.test(desc)?'face':/spot/i.test(desc)?'spot':'flat';
  let x=S.tools.find(t_=>t_.num===num);if(!x){x=ensureTool({type:ty,desc,dia,flutes:iF>=0?(+c[iF]||3):3,mat:'carbide',coat:'none',loc:dia*3,oal:Math.max(2,dia*6)});x.num=num;}else{x.desc=desc;x.dia=dia;x.type=ty;}if(iV>=0)x.vendor=c[iV];if(iP>=0)x.partNo=c[iP];if(iNo>=0)x.notes=c[iNo];n++;}return n;}
function importJSON(j){if(j&&j.format==='minicam-tools')j={tools:j.tools};if(j&&j.autocam_lessons&&Array.isArray(j.samples)){const base=new Set(((window.MINI_LESSONS||{}).samples||[]).map(s=>JSON.stringify(s)));const add=j.samples.filter(s=>!base.has(JSON.stringify(s)));S.extraLessons=(S.extraLessons||[]).concat(add);S.ops.forEach(o=>o.auto&&applyFeeds(o));return add.length||j.samples.length;}if(j&&j.miniCamProject){delete j.miniCamProject;Object.assign(S,j);if(S.raw)applyZero();return 1;}
 const tmap={'flat end mill':'flat','ball end mill':'ball','bull nose end mill':'bull','face mill':'face','drill':'drill','spot drill':'spot','center drill':'spot','chamfer mill':'chamfer','tap right hand':'tap','tap left hand':'tap','reamer':'reamer','boring bar':'boring','radius mill':'cornerround','counter sink':'chamfer'};
 let n=0;const arr=Array.isArray(j)?j:Array.isArray(j.data)?j.data:Array.isArray(j.tools)?j.tools:Array.isArray(j.materials)?j.materials:null;if(!arr)return 0;
 for(const x of arr){
  if(x.geometry){const g=x.geometry,sc=/milli/i.test(x.unit||'')?1/25.4:1,ty=tmap[(x.type||'').toLowerCase()];if(!ty)continue;
   S.tools.push({id:nid('t'),num:(x['post-process']&&x['post-process'].number)||S.tools.length+1,type:ty,desc:x.description||x['product-id']||ty,dia:(g.DC||0.25)*sc,flutes:g.NOF||2,mat:/hss|high speed/i.test(x.BMC||'')?'hss':'carbide',coat:'none',loc:(g.LCF||g.LB||1)*sc,oal:(g.OAL||3)*sc,cornerR:(g.RE||0)*sc,tipAngle:g.SIG||(ty==='drill'?118:90),tipDia:(g['tip-diameter']||0)*sc,pitch:g.TP?g.TP*sc:(g['thread-pitch']||0.05)*sc});n++;continue;}
  if(x.sfm||x.sfmC||x.SFM){const id=x.id||String(x.name||x.en||'mat'+n).toLowerCase().replace(/\W+/g,'');const base=C.MATERIALS.find(m=>m.id===id)||{...C.MATERIALS[5],id};Object.assign(base,{en:x.name||x.en||base.en,vi:x.vi||x.name||base.vi,sfmC:x.sfmC||x.sfm||x.SFM||base.sfmC,sfmH:x.sfmH||(x.sfm||x.SFM||base.sfmC)*0.3,cl:x.cl||x.chipload||base.cl});if(!C.MATERIALS.includes(base))C.MATERIALS.push(base);n++;continue;}
  const dia=x.dia??x.diameter??x.D;if(dia){S.tools.push({id:nid('t'),num:x.num??x.number??S.tools.length+1,type:x.type&&tmap[x.type.toLowerCase()]||x.type||'flat',desc:x.desc||x.description||x.name||'tool',dia:+dia,flutes:x.flutes||x.z||2,mat:x.mat||'carbide',coat:x.coat||'none',loc:x.loc||x.fluteLength||dia*3,oal:x.oal||x.length||dia*8,cornerR:x.cornerR||0,tipAngle:x.tipAngle||118,tipDia:x.tipDia||0,pitch:x.pitch||0.05});n++;}
 }
 return n;
}

/* ================= SHOP DATA (learned lessons) ================= */
function lessons(){const base=(window.MINI_LESSONS&&window.MINI_LESSONS.samples)||[];return base.concat(S.extraLessons||[]);}
function matKey(m){m=String(m||'').toUpperCase();const fam=/ALUM/.test(m)?'AL':/STAIN|SS ?3|17-4/.test(m)?'SS':/STEEL|1018|4140|4340|1045|12L14/.test(m)?'ST':/TITAN/.test(m)?'TI':/BRASS|BRONZE|COPPER/.test(m)?'CU':'?';
 const id=/6061/.test(m)?'al6061':/7075/.test(m)?'al7075':/2024/.test(m)?'al2024':/5052/.test(m)?'al5052':/1018/.test(m)?'s1018':/4140/.test(m)?'s4140':/4340/.test(m)?'s4340':/1045/.test(m)?'s1045':/12L14/.test(m)?'s12l14':/304/.test(m)?'ss304':/316/.test(m)?'ss316':null;return{fam,id};}
const MATFAM=id=>/^al|mic6/.test(id)?'AL':/^ss/.test(id)?'SS':/^s|a2/.test(id)?'ST':/^ti/.test(id)?'TI':/brass|cu|brz/.test(id)?'CU':'?';
function learn(kind,opg,matId,D,tm){if(!SETS().useShop)return null;const fam=MATFAM(matId);let c=lessons().filter(s=>s.kind===kind&&(opg==null||s.op===opg)&&!s.lathe&&s.sfm>0&&s.ipt>0);
 c=c.map(s=>{const k=matKey(s.material);return{s,sc:k.id===matId?3:k.fam===fam?1:0};}).filter(x=>x.sc>0);if(!c.length)return null;const chartC=c.filter(x=>x.s.src==='chart');if(chartC.length){const bc=Math.max(...chartC.map(x=>x.sc));c=chartC.filter(x=>x.sc===bc).map(x=>x.s);}else{const best=Math.max(...c.map(x=>x.sc));c=c.filter(x=>x.sc===best).map(x=>x.s);}
 if(tm){const t2=c.filter(s=>!s.tm||s.tm===tm);if(t2.length)c=t2;}
 const ch=c.filter(s=>s.src==='chart'&&s.dia>0).sort((a,b)=>a.dia-b.dia);let r=null;
 if(ch.length){let a=ch[0],b=ch[ch.length-1];for(let i=0;i<ch.length-1;i++)if(D>=ch[i].dia&&D<=ch[i+1].dia){a=ch[i];b=ch[i+1];break;}
   const t_=b.dia>a.dia?Math.min(1,Math.max(0,(D-a.dia)/(b.dia-a.dia))):0;const L=(p,q)=>p==null||q==null?(p??q):p+(q-p)*t_;
   r={sfm:L(a.sfm,b.sfm),ipt:L(a.ipt,b.ipt),docR:L(a.doc,b.doc),wocR:L(a.woc,b.woc),n:ch.length,src:'chart'};
   if(D<ch[0].dia||D>ch[ch.length-1].dia){const e=D<ch[0].dia?ch[0]:ch[ch.length-1];r.ipt=e.ipt*(kind==='tap'?1:Math.min(2,Math.max(0.5,D/e.dia)));}}
 else{const pr=c.filter(s=>s.dia>0&&D/s.dia>0.5&&D/s.dia<2&&!(kind!=='tap'&&s.sfm<30));if(!pr.length)return null;const wm=key=>{const a=pr.map(s=>({v:s[key],w:1/(1+Math.abs(Math.log(D/s.dia))*4)})).filter(x=>x.v!=null).sort((p,q)=>p.v-q.v);if(!a.length)return null;const W=a.reduce((p,x)=>p+x.w,0);let acc=0;for(const x of a){acc+=x.w;if(acc>=W/2)return x.v;}return a[a.length-1].v;};
   r={sfm:wm('sfm'),ipt:wm('ipt'),docR:null,wocR:wm('woc'),n:pr.length,src:'program'};}
 return r;}
function learnLathe(kind,opg){if(!SETS().useShop)return null;const fam=MATFAM(S.mat);const c=lessons().filter(s=>s.lathe&&s.kind===kind&&s.op===opg&&matKey(s.material).fam===fam&&s.sfm>0);if(c.length<2)return null;
 const med=k=>{const a=c.map(s=>s[k]).filter(v=>v!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};return{sfm:med('sfm'),ipr:med('ipt'),doc:med('doc'),n:c.length};}
const LKIND={thread:['mill','finish'],tslot:['mill','finish'],surfSpiral:['ball','finish'],surfSteep:['ball','finish'],face:['face','face'],adaptive:['mill','adaptive'],pocket:['mill','rough'],slot:['mill','rough'],rest:['mill','rough'],circ:['mill','adaptive'],spot:['spot','drill'],drill:['drill','drill'],tap:['tap','drill'],ream:['ream','drill'],surfFinish:['ball','finish'],surfWater:['ball','finish'],surfRadial:['ball','finish'],surfScallop:['ball','finish'],surfMorph:['ball','finish'],flow5:['ball','finish'],moulding:['ball','finish'],surfRough:['mill','rough']};
function applyShop(o,tl){let m=LKIND[o.type];if(o.type==='contour'&&(o.leave||0)>0)m=['mill','rough'];if(!m)return;if(m[1]==='adaptive'&&!learn(m[0],'adaptive',S.mat,tl.dia,tl.mat))m=['mill','rough'];
 const L=learn(m[0],m[1],S.mat,tl.dia,tl.mat==='hss'?'hss':'carbide');if(!L)return;const mc=mach();const rpm=Math.max(mc.rpmMin||40,Math.min(mc.rpmMax,Math.round(L.sfm*3.82/Math.max(tl.dia,0.01)/10)*10));
 const Z=['drill','spot'].includes(o.type)?2:Math.max(1,tl.flutes||2);let feed=o.type==='tap'?rpm*(tl.pitch||L.ipt):rpm*L.ipt*Z;feed=Math.min(feed,mc.fmax);o.rpm=rpm;o.feed=Math.round(feed*10)/10;o.plunge=Math.round(o.feed*0.35*10)/10;
 if(!o.docFix&&['face','adaptive','pocket','slot','surfRough'].includes(o.type)){if(L.docR)o.doc=+Math.min(L.docR*tl.dia,(tl.loc||1)*0.9,Math.abs(o.zTop-o.zBot)||9).toFixed(4);if(L.wocR)o.woc=+Math.min(L.wocR*tl.dia,tl.dia*0.95).toFixed(4);}
 o.note=(LANG==='vi'?'Dữ liệu xưởng':'Shop data')+' ×'+L.n+' ('+(L.src==='chart'?(LANG==='vi'?'bảng feed':'feed chart'):(LANG==='vi'?'chương trình cũ':'past programs'))+') · '+Math.round(L.sfm)+' SFM · '+(+L.ipt).toFixed(4)+(o.type==='tap'?' ipr':' ipt');o.shop=true;}

/* ================= DRAWING (AutoCAM drawcheck / datums / command) ================= */
const DNUM='(\\d*\\.\\d+|\\d+(?:\\.\\d+)?)';
function dclean(t){t=String(t||'').replace(/%%[cC]/g,'Ø').replace(/%%[dD]/g,'°').replace(/%%[pP]/g,'±');t=t.replace(/\\[A-Za-z][^;]*;/g,'').replace(/[{}]/g,'').replace(/\\P/g,' ');return t.split(/\s+/).join(' ').trim();}
const MATWORDS=[[/6061/,'al6061'],[/7075/,'al7075'],[/2024/,'al2024'],[/5052/,'al5052'],[/MIC-?6/,'mic6'],[/\b303\b/,'ss303'],[/\b304\b/,'ss304'],[/\b316\b/,'ss316'],[/17-?4/,'ss174'],[/4140|4130/,'s4140'],[/4340/,'s4340'],[/12L14/,'s12l14'],[/1018|A36|MILD/,'s1018'],[/1045/,'s1045'],[/\bA2\b/,'a2'],[/BRASS|C360/,'brass'],[/BRONZE|C932|932/,'brz932'],[/COPPER|C110/,'cu110'],[/DELRIN|ACETAL|POM/,'delrin'],[/PLASTIC|NYLON|\bABS\b|PETG|\bPLA\b|POLY|MOLDED|GLASS-?FILLED|UHMW|PEEK|HDPE/,'delrin'],[/TI-?6AL|TITANIUM|GR\s*5/,'ti64'],[/INCONEL|718/,'in718'],[/CAST IRON|GRAY IRON|CI\b/,'ci']];
function dTitle(texts){const U=texts.map(x=>dclean(x).toUpperCase());const out={};
 const after=(pats,cut)=>{for(let i=0;i<U.length;i++)for(const p of pats){const m=U[i].match(new RegExp(p+'\\s*[:#.]?\\s*(.*)'));if(m){let v=m[1].trim();if(!v&&i+1<U.length)v=U[i+1].trim();if(cut)v=v.split(cut)[0].trim();if(v)return v;}}return null;};
 out.part=after(['\\bPART\\s*(?:NO|NUMBER|#)','\\bP/N\\b','\\bDWG\\.?\\s*(?:NO|NUMBER)','\\bDRAWING\\s*(?:NO|NUMBER)'],/\s{2,}|\bREV\b/);
 const rv=after(['\\bREV(?:ISION)?\\b'],/\s/);out.rev=rv&&rv.length<=4?rv:null;
 out.material=after(['\\bMAT(?:ERIA)?L\\b',"\\bMAT'L\\b"],/\s{2,}/);out.finish=after(['(?<!SURFACE )\\bFINISH\\b'],/\s{3,}/);
 if(out.material)for(const[re,k]of MATWORDS)if(re.test(out.material)){out.matKey=k;break;}
 const tol={};for(const u0 of U){const u=u0.replace(/\+\/-/g,'±');for(const m of u.matchAll(new RegExp('(?:^|[\\s.])(X{1,4})\\s*=?\\s*±\\s*'+DNUM,'g')))tol['x'+m[1].length]=parseFloat(m[2]);const a=u.match(new RegExp('ANG(?:LES|ULAR|\\.)?\\s*=?\\s*±\\s*'+DNUM));if(a)tol.ang=parseFloat(a[1]);}
 if(Object.keys(tol).length)out.tol=tol;return out;}
function dCallouts(notes){const out=[];for(const raw of notes){let u=dclean(raw).toUpperCase().replace(/C'BORE/g,'CBORE').replace(/C'SINK|CSINK/g,'CSK').replace(/SPOTFACE|SFACE/g,'CBORE').replace(/⌴/g,' CBORE ').replace(/⌵/g,' CSK ').replace(/↧/g,' DP ').replace(/DEEP/g,'DP').replace(/DIA /g,'Ø');
 if(!/CBORE|CSK/.test(u))continue;const n=u.match(/(\d+)\s*X\b/),dr=u.match(new RegExp('Ø\\s*'+DNUM));if(!dr)continue;const rest=u.slice(u.indexOf(/CBORE/.test(u)?'CBORE':'CSK'));
 const c={count:n?+n[1]:null,drill:parseFloat(dr[1]),text:dclean(raw)};const m=rest.match(new RegExp('Ø\\s*'+DNUM));
 if(rest.startsWith('CBORE')){const dp=rest.match(new RegExp('DP\\s*'+DNUM))||(m?rest.slice(m.index+m[0].length).match(new RegExp('X\\s*'+DNUM)):null);if(m&&dp)Object.assign(c,{kind:'cbore',dia:parseFloat(m[1]),depth:parseFloat(dp[1])});}
 else{const a=rest.match(new RegExp(DNUM+'\\s*°'));if(m)Object.assign(c,{kind:'csk',dia:parseFloat(m[1]),angle:a?parseFloat(a[1]):82});}
 if(c.kind)out.push(c);}return out;}

/* ===== drawing notes → program: threads, fits / tight tolerances, cbore / csk, Ra, material ===== */
let DWG_CARRY=null,DWGH=null,DWGH_OF=null;
function dwgHget(){if(!S.dwg)return null;if(DWGH_OF!==S.dwg){DWGH=dwgParse();DWGH_OF=S.dwg;}return DWGH;}
const dwgU=()=>(S.dwg&&S.dwg.u)||S.rawUnits;
function dwgNotesAll(tb){const dw=S.dwg;if(!dw)return[];const k=dwgU()==='mm'?25.4:1;
 return (dw.texts||[]).filter(x=>tb||!x.tb).map(x=>x.text).concat((dw.dims||[]).map(d=>{let t=d.text||'';if(t.includes('<>')&&d.val!=null)t=t.replace('<>',String(+(d.val*k).toFixed(4)));return t;}).filter(x=>x&&x!=='<>'));}
function dwgParse(){const N=dwgNotesAll(false),k=dwgU()==='mm'?1/25.4:1;const H={thr:[],fit:[],cb:[],csk:[],ra:null,mat:null};
 const NUMR='(\\d*\\.\\d+|\\d+(?:\\.\\d+)?)';
 for(const raw of N){const u=' '+dclean(raw).toUpperCase().replace(/×/g,'X').replace(/↧/g,' DP ').replace(/⌴/g,' CBORE ').replace(/⌵/g,' CSK ')+' ';
  const re=/(?:(\d+)\s*X\s+)?(#\d+\s*-\s*\d+|\d+\/\d+\s*-\s*\d+|M\d+(?:\.\d+)?(?:\s*X\s*\d*\.?\d+)?)(?=[\s\-]|UN)/g;let m;
  while((m=re.exec(u))){let nm=m[2].replace(/\s/g,'');let tp=null;
   if(nm[0]==='M'){const mm=nm.match(/^M(\d+(?:\.\d+)?)(?:X(\d*\.?\d+))?$/);if(!mm)continue;const L=C.TAPS.filter(x=>x[0].startsWith('M'+mm[1]+'x'));tp=mm[2]?L.find(x=>Math.abs(x[2]*25.4-parseFloat(mm[2]))<0.01):L[0];}
   else tp=C.TAPS.find(x=>x[0].toUpperCase()===nm);
   if(!tp)continue;const rest=u.slice(m.index+m[0].length,m.index+m[0].length+60).split(/\d+\s*X\s+(?:#|\d+\/|M\d)/)[0];
   const dm=rest.match(new RegExp('(?:\\bDP\\b|\\bDEEP\\b)\\s*'+NUMR))||rest.match(new RegExp(NUMR+'\\s*(?:\\bDP\\b|\\bDEEP\\b|\\bMIN\\b|\\bTHD\\b|\\bFULL\\b)'));
   const thru=/\bTHRU\b/.test(rest)&&!dm;H.thr.push({n:m[1]?+m[1]:null,tap:tp,depth:dm?+(parseFloat(dm[1])*k).toFixed(4):null,thru,text:dclean(raw).trim()});}
  // explicit limits / ± on a diameter
  const pm=u.match(new RegExp('Ø\\s*'+NUMR+'\\s*(?:±\\s*'+NUMR+'|\\+\\s*'+NUMR+'\\s*/?\\s*-\\s*'+NUMR+')'));
  if(pm){const nom=parseFloat(pm[1])*k;let lo,hi;if(pm[2]){const t=parseFloat(pm[2])*k;lo=nom-t;hi=nom+t;}else{hi=nom+parseFloat(pm[3])*k;lo=nom-parseFloat(pm[4])*k;}H.fit.push({nom,lo,hi,mid:(lo+hi)/2,text:dclean(raw).trim()});}
  else{const lm=u.match(new RegExp('Ø\\s*'+NUMR+'\\s*[/\\-]\\s*'+NUMR));if(lm){const a=parseFloat(lm[1])*k,b=parseFloat(lm[2])*k;if(Math.abs(a-b)<0.01*Math.max(a,b)&&a!==b){const lo=Math.min(a,b),hi=Math.max(a,b);H.fit.push({nom:lo,lo,hi,mid:(lo+hi)/2,text:dclean(raw).trim()});}}}}
 for(const f of dFits(N))if(f.hole!==false&&!H.fit.some(x=>Math.abs(x.nom-f.nominal_in)<1e-4))H.fit.push({nom:f.nominal_in,lo:f.lo,hi:f.hi,mid:f.mid,text:f.text});
 for(const c of dCallouts(N)){const o={...c,drill:c.drill*k,dia:c.dia!=null?c.dia*k:null,depth:c.depth!=null?c.depth*k:null};(c.kind==='cbore'?H.cb:H.csk).push(o);}
 H.ra=dRa(N);const ti=dTitle(dwgNotesAll(true));H.mat=ti&&ti.matKey||null;H.matName=ti&&ti.material||null;
 H.n=H.thr.length+H.fit.length+H.cb.length+H.csk.length+(H.ra?1:0);return H;}
// changes the drawing itself: thread holes → tap-drill size + depth, majors dropped; cbore circles get their depth (added if not drawn)
function dwgApply(){if(!S.raw)return null;const H=dwgParse();DWGH=H;DWGH_OF=S.dwg;const CI=S.raw.circles||(S.raw.circles=[]);const key=c=>c.x.toFixed(3)+','+c.y.toFixed(3);
 if(H.thr.length){const drop=new Set(),tap=[],sameC=(a,b)=>Math.abs(a.x-b.x)<1e-3&&Math.abs(a.y-b.y)<1e-3,near=(d,v)=>Math.abs(d-v)<=Math.max(0.004,v*0.025);
  for(const t of H.thr){const T=t.tap,live=CI.filter(c=>!drop.has(c));let dr=live.filter(c=>near(2*c.r,T[3]));const mj=live.filter(c=>near(2*c.r,T[1]));
   if(!dr.length){const cs=[];mj.forEach(c=>{if(!cs.some(o=>sameC(o,c)))cs.push(c);});if(cs.length&&(t.n==null||cs.length===t.n)){dr=cs;cs.forEach(c=>{c.r=+(T[3]/2).toFixed(5);});}}
   else mj.forEach(c=>{if(dr.some(d=>sameC(d,c)))drop.add(c);});
   for(const c of dr){c.thr=T[0];if(t.depth!=null)c.depth=+(t.depth+3*T[2]).toFixed(4);}if(dr.length)tap.push(T[3]);}
  S.raw.circles=CI.filter(c=>!drop.has(c));S.tapOnly=[...new Set([...(S.tapOnly||[]),...tap])];S.tapStrict=true;}
 else S.tapStrict=S.src==='pdf';
 for(const cb of H.cb){if(!(cb.dia>0&&cb.depth>0))continue;const hs=S.raw.circles.filter(c=>Math.abs(2*c.r-cb.drill)<=Math.max(0.006,cb.drill*0.03));
  for(const h of hs){let o=S.raw.circles.find(c=>c!==h&&Math.abs(c.x-h.x)<1e-3&&Math.abs(c.y-h.y)<1e-3&&Math.abs(2*c.r-cb.dia)<=0.012);if(!o){o={x:h.x,y:h.y,r:+(cb.dia/2).toFixed(5)};S.raw.circles.push(o);}o.depth=+cb.depth.toFixed(4);o.cb=1;}}
 return H;}
function dwgHint(f){const H=dwgHget();if(!H||!f||f.kind!=='holes')return{};const d=f.dia,o={};
 o.thr=H.thr.find(t=>Math.abs(t.tap[3]-d)<0.003)||null;
 o.fit=!o.thr&&H.fit.find(x=>Math.abs(x.nom-d)<=Math.max(0.002,d*0.004)&&x.hi-x.lo<=0.0015)||null;
 o.cb=H.cb.find(x=>x.dia&&Math.abs(x.dia-d)<=0.012&&f.depth!=null&&Math.abs((x.depth||0)-f.depth)<0.002)||null;
 o.csk=H.csk.find(x=>x.dia&&Math.abs(x.drill-d)<=Math.max(0.006,d*0.03))||null;return o;}
function dwgSum(H,vi){H=H||dwgHget();if(!H)return[];const L=[],f=v=>fl(v,4);
 H.thr.forEach(t=>L.push({k:'thr',text:t.text,res:(t.n?t.n+'× ':'')+(vi?`khoan ${t.tap[4]} (Ø${f(t.tap[3])}) + taro ${t.tap[0]}`:`drill ${t.tap[4]} (Ø${f(t.tap[3])}) + tap ${t.tap[0]}`)+(t.depth!=null?(vi?` sâu ren ${f(t.depth)}`:` thread depth ${f(t.depth)}`):t.thru?(vi?' xuyên':' thru'):'')}));
 H.fit.forEach(x=>L.push({k:'fit',text:x.text,res:(x.hi-x.lo<=0.0015?(x.nom<=0.5?(vi?'khoan nhỏ hơn rồi doa tới ':'drill under, ream to '):(vi?'phay để dư rồi bore tới ':'mill under, bore to ')):(vi?'cắt tới ':'cut to '))+'Ø'+fl(x.mid,5)+` (${fl(x.lo,5)}–${fl(x.hi,5)})`}));
 H.cb.forEach(x=>L.push({k:'cb',text:x.text,res:(vi?'khoét bậc Ø':'cbore Ø')+f(x.dia)+' × '+f(x.depth)+(vi?' bằng dao phay đáy bằng':' with a flat end mill')}));
 H.csk.forEach(x=>L.push({k:'csk',text:x.text,res:(vi?'vát côn Ø':'csk Ø')+f(x.dia)+' '+x.angle+'°'}));
 if(H.ra)L.push({k:'ra',text:H.ra.text,res:H.ra.uin<=32?(vi?`Ra ${H.ra.uin} µin → thêm 1 lượt tinh không ăn (spring pass) trên biên dạng`:`Ra ${H.ra.uin} µin → adds a spring pass on finished walls`):(vi?`Ra ${H.ra.uin} µin → tinh bình thường là đạt`:`Ra ${H.ra.uin} µin → normal finishing is enough`)});
 if(H.mat)L.push({k:'mat',text:H.matName||'',res:(vi?'vật liệu: ':'material: ')+(C.MATERIALS.find(x=>x.id===H.mat)||{})[vi?'vi':'en']});return L;}
// hole operations for a list of hole features (used by Auto program and by the Cam tab's "from drawing notes")
function holeOps(holes,o_){const D=S.def||{},th=thick(),m=mat(),vi=LANG==='vi',out=[],notes=o_&&o_.notes||S.autoNotes||[];const blind=f=>f.depth!=null&&f.depth!==undefined;
 const HN=new Map(holes.map(f=>[f.id,dwgHint(f)]));const tagN=h=>h&&(h.thr||h.fit||h.cb||h.csk)?(vi?' · theo bản vẽ: “':' · per drawing: “')+(h.thr||h.fit||h.cb||h.csk).text+'”':'';
 const cbC=holes.filter(f=>HN.get(f.id).cb).flatMap(f=>(f.pts||[]).map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)));const inCb=f=>(f.pts||[]).some(p=>cbC.includes(p[0].toFixed(3)+','+p[1].toFixed(3)))&&!HN.get(f.id).cb;
 const spot=findTool(x=>x.type==='spot')||(D.autoTools!==false&&holes.some(f=>f.dia<=0.5&&!HN.get(f.id).cb)?ensureTool({type:'spot',desc:'1/2 90° spot drill',dia:0.5,flutes:2,mat:'carbide',coat:'TiAlN',tipAngle:90,loc:0.6,oal:2.5}):null);
 const flatFor=(f,dep)=>{let tl=findTool(x=>x.type==='flat'&&x.dia<=f.dia*0.7&&x.dia>=f.dia*0.3);if(!tl&&D.autoTools!==false){const d=stdFlats().filter(v=>v<=f.dia*0.65).pop();if(d)tl=wantFlat(d,dep,notes,vi,0.5).t;}if(!tl)tl=findTool(x=>x.type==='flat'&&x.dia<f.dia*0.9);return tl;};
 for(const f of holes){const h=HN.get(f.id);if(!(f.dia>0.5||h.cb))continue;const dep=blind(f)?f.depth:th+0.02,tl=flatFor(f,dep);if(!tl)continue;
  const bore=h.fit&&f.dia>0.5;out.push(newOp('circ',f.id,tl.id,{zBot:-dep,leave:bore?0.008:0,why:(h.cb?(vi?`Khoét bậc Ø${fl(f.dia,3)} sâu ${fl(dep,3)}: phay xoắn bằng dao đáy bằng Ø${fl(tl.dia,3)} — đáy phẳng cho đầu vít`:`Counterbore Ø${fl(f.dia,3)} × ${fl(dep,3)}: helical-mill with flat Ø${fl(tl.dia,3)} — flat seat for the screw head`):bore?(vi?`Lỗ chính xác Ø${fl(h.fit.mid,4)}: phay chừa 0.008 cho bore tinh`:`Precision Ø${fl(h.fit.mid,4)}: mill leaving 0.008 for the finish bore`):(vi?`Lỗ Ø${fl(f.dia,3)} > 0.5": phay xoắn bằng dao Ø${fl(tl.dia,3)} thay cho mũi khoan to — một dao làm được nhiều cỡ lỗ`:`Ø${fl(f.dia,3)} hole > 0.5": helical-mill with Ø${fl(tl.dia,3)} instead of a big drill — one tool covers many hole sizes`))+tagN(h)}));
  if(bore){const bt=findTool(x=>x.type==='boring'&&x.dia<=f.dia*0.9)||(D.autoTools!==false?ensureTool({type:'boring',desc:'Fine boring head (set Ø'+fl(h.fit.mid,4)+')',dia:+Math.min(f.dia*0.8,1.5).toFixed(3),flutes:1,mat:'carbide',coat:'none',loc:Math.max(1,dep+0.25),oal:4}):null);
   if(bt)out.push(newOp('bore',f.id,bt.id,{zBot:-dep,cycle:'G85',why:(vi?`Dung sai ${fl(h.fit.lo,5)}–${fl(h.fit.hi,5)}: bore tinh, chỉnh đầu bore tới Ø${fl(h.fit.mid,5)} (giữa dung sai)`:`Tolerance ${fl(h.fit.lo,5)}–${fl(h.fit.hi,5)}: finish bore, set the head to Ø${fl(h.fit.mid,5)} (mid tolerance)`)+tagN(h)}));}}
 const drillHoles=holes.filter(f=>f.dia<=0.5&&!HN.get(f.id).cb);
 if(spot)for(const f of drillHoles){if(inCb(f))continue;const h=HN.get(f.id);let dch=Math.min(f.dia+0.02,spot.dia*0.9),cs=false;if(h.csk&&h.csk.dia<=spot.dia*0.9&&Math.abs((spot.tipAngle||90)-h.csk.angle)<=10){dch=h.csk.dia;cs=true;}
  out.push(newOp('spot',f.id,spot.id,{zBot:-(dch/2)/Math.tan((spot.tipAngle||90)/2*Math.PI/180),cycle:'G82',dwell:0.2,why:cs?(vi?`Vát côn Ø${fl(dch,3)} bằng mũi khoan mồi ${spot.tipAngle||90}°`:`Countersink Ø${fl(dch,3)} with the ${spot.tipAngle||90}° spot drill`)+tagN(h):(vi?`Khoan mồi tới Ø${fl(dch,3)} để mũi khoan không trượt, kiêm luôn vát mép miệng lỗ`:`Spot to Ø${fl(dch,3)} so the drill starts true — doubles as the hole chamfer`)}));if(cs)h.cskDone=1;}
 for(const f of drillHoles){const h=HN.get(f.id);const sys=x=>S.rawUnits==='mm'?/^M/.test(x[0]):S.rawUnits==='in'?!/^M/.test(x[0]):true;
  const tap=C.TAPS.find(x=>Math.abs(x[3]-f.dia)<0.003&&sys(x))&&(!(S.src==='pdf'||S.tapStrict)||(S.tapOnly||[]).some(d=>Math.abs(d-f.dia)<0.001))?(h.thr?h.thr.tap:C.TAPS.find(x=>Math.abs(x[3]-f.dia)<0.003&&sys(x))):null;
  const rm=!tap&&h.fit;const dd=rm?+(h.fit.nom-Math.max(0.006,Math.min(0.016,h.fit.nom*0.04))).toFixed(4):f.dia;
  const dr=ensureTool({type:'drill',desc:(tap?tap[4]+' ':'')+'Ø'+dd.toFixed(4)+' drill',dia:dd,flutes:2,mat:'hss',coat:'black',tipAngle:118,loc:Math.max(th+0.5,dd*8),oal:Math.max(th+1.5,dd*12)});
  const zb=blind(f)?-(f.depth+0.3*dd):-(th+0.3*dd+0.03);const dc=C.drillCycle(Math.abs(zb),dd,m),cyc=D.drillCycle==='auto'||!D.drillCycle?dc.cycle:D.drillCycle;
  out.push(newOp('drill',f.id,dr.id,{zBot:zb,cycle:cyc,cycAuto:D.drillCycle==='auto',peck:(cyc==='G83'||cyc==='G73')?(dc.peck||+(dd*0.75).toFixed(4)):0,why:(vi?`Sâu ${fl(Math.abs(zb),3)} = ${(Math.abs(zb)/dd).toFixed(1)}×D → `:`${fl(Math.abs(zb),3)} deep = ${(Math.abs(zb)/dd).toFixed(1)}×D → `)+(cyc==='G83'?(vi?'G83 khoan mổ, rút hẳn ra để thoát phoi':'G83 full-retract peck to clear chips'):cyc==='G73'?(vi?'G73 bẻ phoi, rút ngắn':'G73 chip-break peck'):(vi?'G81 khoan thẳng một lần':'G81 straight drill'))+(tap?(vi?` · mũi lỗ mồi taro ${tap[0]}`:` · tap drill for ${tap[0]}`):'')+(rm?(vi?` · khoan nhỏ hơn ${fl(h.fit.nom-dd,4)} để chừa doa`:` · ${fl(h.fit.nom-dd,4)} under to leave ream stock`):'')+(inCb(f)?(vi?' · khoan từ đáy khoét bậc (không cần khoan mồi)':' · drilled from the cbore floor (no spot needed)'):'')}));
  if(rm){const rt=ensureTool({type:'reamer',desc:'Ø'+h.fit.mid.toFixed(4)+' reamer',dia:+h.fit.mid.toFixed(4),flutes:6,mat:'carbide',coat:'none',loc:Math.max(1,th+0.25),oal:3});
   out.push(newOp('ream',f.id,rt.id,{zBot:blind(f)?-f.depth:-(th+0.05),why:(vi?`Dung sai ${fl(h.fit.lo,5)}–${fl(h.fit.hi,5)} chặt hơn mũi khoan làm được → doa Ø${fl(h.fit.mid,4)}`:`Tolerance ${fl(h.fit.lo,5)}–${fl(h.fit.hi,5)} is tighter than a drill holds → ream Ø${fl(h.fit.mid,4)}`)+tagN(h)}));}
  if(tap){const tp=ensureTool({type:'tap',desc:tap[0]+' spiral point tap',dia:tap[1],flutes:3,mat:'hss',coat:'none',pitch:tap[2],loc:Math.max(0.75,tap[1]*3),oal:Math.max(2.2,tap[1]*9)});f.tap=tap[0];
   out.push(newOp('tap',f.id,tp.id,{zBot:blind(f)?-Math.max(tap[2]*3,f.depth-3*tap[2]):-(th+0.05),why:(vi?`Lỗ Ø${fl(f.dia,4)} đúng cỡ mồi taro ${tap[0]} → taro cứng G84`:`Ø${fl(f.dia,4)} is the ${tap[0]} tap drill → rigid tap G84`)+tagN(h)}));}
  if(h.csk&&!h.cskDone){const w=+((h.csk.dia-(tap?tap[1]:f.dia))/2).toFixed(4);const cm=w>0?findTool(x=>x.type==='chamfer'&&(x.dia-(x.tipDia||0))/2>=w*1.1)||(D.autoTools!==false?(w*1.1<=0.235?ensureTool({type:'chamfer',desc:'1/2 90° chamfer mill',dia:0.5,flutes:4,mat:'carbide',coat:'AlTiN',tipAngle:90,tipDia:0.03,loc:0.25,oal:2.5}):ensureTool({type:'chamfer',desc:'3/4 90° chamfer mill',dia:0.75,flutes:4,mat:'carbide',coat:'AlTiN',tipAngle:90,tipDia:0.05,loc:0.375,oal:3})):null):null;
   if(cm)out.push(newOp('chamfer',f.id,cm.id,{chamfer:w,zBot:-w,why:(vi?`Vát côn Ø${fl(h.csk.dia,3)} lớn hơn mũi khoan mồi → phay vát quanh lỗ`:`Csk Ø${fl(h.csk.dia,3)} is bigger than the spot drill → chamfer-mill around the hole`)+tagN(h)}));}}
 return out;}
function camFromNotes(){const vi=LANG==='vi';if(!S.raw){toast(vi?'Chưa có bản vẽ':'No drawing yet');return;}const H=dwgApply();if(!H||!H.n){toast(vi?'Bản vẽ không có ghi chú lỗ (ren, dung sai, khoét bậc…)':'No hole notes (threads, tolerances, cbore…) on this drawing');return;}
 undoNow();applyZero();const ex=new Set(S.excl||[]);const holes=S.feats.filter(f=>f.kind==='holes'&&!ex.has(f.id)).filter(f=>{const h=dwgHint(f);return h.thr||h.fit||h.cb||h.csk;});{const all=S.feats.filter(f=>f.kind==='holes'&&!ex.has(f.id)),K=p=>p[0].toFixed(3)+','+p[1].toFixed(3),cbk=new Set(all.filter(f=>dwgHint(f).cb).flatMap(f=>(f.pts||[]).map(K)));all.forEach(f=>{if(!holes.includes(f)&&(f.pts||[]).some(p=>cbk.has(K(p))))holes.push(f);});}
 if(!holes.length){toast(vi?'Không khớp ghi chú với lỗ nào trên hình':'No hole on the drawing matches the notes');return;}
 const have=new Set(S.ops.filter(o=>holes.some(f=>f.id===o.feat)).map(o=>o.feat+':'+o.type));const add=holeOps(holes,{notes:[]}).filter(o=>!have.has(o.feat+':'+o.type));
 if(SU()==='op2')add.forEach(o=>o.setup='op2');S.ops.push(...add);buildProgram();CAMV.op=S.ops.length-1;rCam();toast(add.length?(vi?'Đã thêm ':'Added ')+add.length+(vi?' nguyên công theo ghi chú':' operations from the notes'):(vi?'Nguyên công theo ghi chú đã có đủ':'The note operations are already there'));}
/* ISO 286 fits */
const FIT_R=[3,6,10,18,30,50,80,120,180,250,315,400,500];
const FIT_IT={5:[4,5,6,8,9,11,13,15,18,20,23,25,27],6:[6,8,9,11,13,16,19,22,25,29,32,36,40],7:[10,12,15,18,21,25,30,35,40,46,52,57,63],8:[14,18,22,27,33,39,46,54,63,72,81,89,97],9:[25,30,36,43,52,62,74,87,100,115,130,140,155],10:[40,48,58,70,84,100,120,140,160,185,210,230,250],11:[60,75,90,110,130,160,190,220,250,290,320,360,400]};
const FIT_UP={f:[-6,-10,-13,-16,-20,-25,-30,-36,-43,-50,-56,-62,-68],g:[-2,-4,-5,-6,-7,-9,-10,-12,-14,-15,-17,-18,-20],h:Array(13).fill(0)};
const FIT_LO={k:[0,1,1,1,2,2,2,3,3,4,4,4,5],m:[2,4,6,7,8,9,11,13,15,17,20,21,23],n:[4,8,10,12,15,17,20,23,27,31,34,37,40],p:[6,12,15,18,22,26,32,37,43,50,56,62,68]};
function isoLimits(mm,code){const m=String(code).match(/^([A-Za-z]{1,2})(\d{1,2})$/);if(!m||mm<=0||mm>500)return null;const L=m[1],g=+m[2];if(!FIT_IT[g])return null;const i=FIT_R.findIndex(r=>mm<=r),it=FIT_IT[g][i],lo=L.toLowerCase();
 if(lo==='js')return[-it/2,it/2];if(L===L.toLowerCase()){if(FIT_UP[lo]){const es=FIT_UP[lo][i];return[es-it,es];}if(FIT_LO[lo]){const ei=FIT_LO[lo][i];return[ei,ei+it];}return null;}
 if(L==='H')return[0,it];if(L==='G'||L==='F'){const ei=-FIT_UP[L.toLowerCase()][i];return[ei,ei+it];}return null;}
function fitCalc(nom,code,unit){const mm=unit==='mm'?nom:(nom>=2.5&&unit!=='in'?nom:nom*25.4);const lim=isoLimits(mm,code);if(!lim)return null;const lo=(mm+lim[0]/1000)/25.4,hi=(mm+lim[1]/1000)/25.4;
 return{code,nominal_mm:mm,nominal_in:mm/25.4,lo,hi,mid:(lo+hi)/2,hole:code[0]===code[0].toUpperCase(),um:lim};}
function dFits(notes){const out=[];for(const raw of notes){const u=dclean(raw);for(const m of u.matchAll(/(?:Ø|DIA\s*)?\s*(\d*[.,]\d+|\d+)\s*(?:MM)?\s*([A-HJ-NP-Za-hj-np-z]{1,2}\d{1,2})\b(?!\s*-)/g)){const code=m[2];if(/^(UN|M|X|R|DP)/i.test(code))continue;const f=fitCalc(parseFloat(m[1].replace(',','.')),code,'auto');if(f)out.push({...f,text:m[0].trim()});}}return out;}
function dRa(notes){let best=null;for(const raw of notes){const u=dclean(raw).toUpperCase().replace(/µ/g,'U');for(const m of u.matchAll(new RegExp('(?:RA\\s*'+DNUM+'|'+DNUM+'\\s*(?:√|RA\\b|UIN|MICRO\\s*IN))|√\\s*'+DNUM,'g'))){const v=parseFloat(m[1]||m[2]||m[3]);const um=(v<=6.3&&/RA/.test(m[0])&&!/UIN/.test(u))?v:v*0.0254;if(!best||um<best.um)best={um,uin:Math.round(um/0.0254),text:m[0].trim()};}}return best;}
function dNotes(notes){const used=[[/\d+\/\d+-\d+|M\d+(?:X[\d.]+)?\b|#\d+-\d+|UN[CF]/,['thread: drill + tap','ren: khoan + taro']],[/CBORE|⌴|C'BORE|CSK|⌵|CSINK|SPOTFACE/,['counterbore / countersink','khoét bậc / vát côn']],[/FLATNESS|PERPENDICULAR|POSITION|PARALLEL|PROFILE|⏥|⟂|⌖|∥|RUNOUT|CONCENTRIC/,['GD&T: finishing passes','GD&T: ảnh hưởng phay tinh']],[/\bRA\b|√/,['surface finish','độ nhám bề mặt']],[/\bMAT(?:ERIA)?L\b|MAT'L/,['material','vật liệu']],[/\.X+\s*±|TOLERANCE/,['general tolerance','dung sai chung']],[/(?:Ø|\d)\s*[A-HJ-NP-Z]\d{1,2}\b|(?:Ø|\d)\s*[a-hj-np-z]\d{1,2}\b/,['fit: cut to the middle','lắp ghép: cắt giữa dung sai']],[/BREAK.*EDGE|DEBURR|CHAMFER|X\s*45/,['edge break: chamfer pass','làm cạnh: lượt vát mép']]];
 const todo=[[/HEAT\s*TREAT|HARDEN|HRC|CASE/,['Heat treat: leave grind stock?','Nhiệt luyện: chừa lượng mài?']],[/ANODI[ZS]E/,['Anodize: cut tight holes to the low side','Anod: lỗ chặt cắt về phía nhỏ']],[/PLAT|ZINC|NICKEL|CHROME|BLACK OXIDE/,['Plating: coating thickness on fits','Mạ: tính chiều dày lớp mạ']],[/PASSIVAT/,['Passivate after machining','Thụ động hoá sau gia công']],[/MARK|ENGRAVE|LASER ETCH|STAMP/,['Marking: add an engrave op?','Khắc chữ: thêm bước khắc?']],[/WELD/,['Weldment: machine after welding?','Hàn: gia công sau khi hàn?']],[/STRESS\s*RELIEVE/,['Stress relieve between rough and finish','Khử ứng suất giữa thô và tinh']]];
 const vi=LANG==='vi',out=[];for(const raw of notes){const u=dclean(raw).toUpperCase();if(u.length<2||/^[\d.\s]+$/.test(u))continue;const td=todo.find(x=>x[0].test(u)),us=used.find(x=>x[0].test(u));out.push({text:dclean(raw),status:td?'todo':us?'used':'info',what:td?td[1][vi?1:0]:us?us[1][vi?1:0]:(vi?'để tham khảo':'for information')});}return out.slice(0,60);}
/* standard drills */
const DRILLS=(()=>{const o=[];const num=[.2280,.2210,.2130,.2090,.2055,.2040,.2010,.1990,.1960,.1935,.1910,.1890,.1850,.1820,.1800,.1770,.1730,.1695,.1660,.1610,.1590,.1570,.1540,.1520,.1495,.1470,.1440,.1405,.1360,.1285,.1200,.1160,.1130,.1110,.1100,.1065,.1040,.1015,.0995,.0980,.0960,.0935,.0890,.0860,.0820,.0810,.0785,.0760,.0730,.0700,.0670,.0635,.0595,.0550,.0520,.0465,.0430,.0420,.0410,.0400];num.forEach((d,i)=>o.push(['#'+(i+1),d]));
 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((L,i)=>o.push(['Letter '+L,[.234,.238,.242,.246,.25,.257,.261,.266,.272,.277,.281,.29,.295,.302,.316,.323,.332,.339,.348,.358,.368,.377,.386,.397,.404,.413][i]]));
 for(let i=1;i<=64;i++){const g=(a,b)=>b?g(b,a%b):a,k=g(i,64);o.push([(i/k)+'/'+(64/k)+'"',i/64]);}for(let i=2;i<=40;i++)o.push([(i*0.5).toFixed(1)+' mm',i*0.5/25.4]);return o.sort((a,b)=>a[1]-b[1]);})();
function nearestDrill(d){return DRILLS.reduce((a,b)=>Math.abs(b[1]-d)<Math.abs(a[1]-d)?b:a);}
function minCornerR(pts,skip){const n=pts.length;let best=9e9;if(n<3)return 0;for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],b=pts[i],c=pts[(i+1)%n];if(skip&&skip(b))continue;const v1=[b[0]-a[0],b[1]-a[1]],v2=[c[0]-b[0],c[1]-b[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2);if(l1<1e-6||l2<1e-6)continue;
 const turn=Math.abs(Math.atan2(v1[0]*v2[1]-v1[1]*v2[0],v1[0]*v2[0]+v1[1]*v2[1]));if(turn<4*Math.PI/180)continue;if(turn>Math.PI/3&&Math.min(l1,l2)>0.03)return 0;const ca=Math.hypot(c[0]-a[0],c[1]-a[1]),ar=Math.abs(v1[0]*v2[1]-v1[1]*v2[0])/2;if(ar>1e-12)best=Math.min(best,l1*l2*ca/(4*ar));}return best<9e8?best:null;}
function dsegP(p,a,b){const L2=(b[0]-a[0])**2+(b[1]-a[1])**2,t=L2<1e-12?0:Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L2));return Math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1]));}
function dpolyP(p,pts){let b=1e9;for(let i=0;i<pts.length;i++)b=Math.min(b,dsegP(p,pts[i],pts[(i+1)%pts.length]));return b;}
function dDfm(){const vi=LANG==='vi',out=[],th=thick(),D={...DEF0,...(S.def||{})};if(!S.feats.length)return out;const prof=S.feats.find(f=>f.kind==='profile');
 for(const f of S.feats){if(f.kind==='holes'){const d=f.dia,dep=f.through||f.depth==null?th:f.depth;if(d<=0.5){const nd=nearestDrill(d);if(Math.abs(nd[1]-d)>0.0012&&!C.TAPS.some(x=>Math.abs(x[3]-d)<0.003))out.push({sev:'warn',where:(vi?'Lỗ Ø':'Hole Ø')+d.toFixed(4),text:vi?`không có mũi khoan chuẩn (gần nhất ${nd[0]} = ${nd[1].toFixed(4)})`:`no standard drill (nearest ${nd[0]} = ${nd[1].toFixed(4)})`,fix:vi?`Hỏi dùng ${nd[1].toFixed(4)}, hoặc khoan nhỏ rồi doa / móc`:`Ask for ${nd[1].toFixed(4)}, or drill under and ream / bore`});}
   if(!f.through&&f.depth&&dep>6*d)out.push({sev:'warn',where:(vi?'Lỗ Ø':'Hole Ø')+d.toFixed(4),text:vi?`sâu ${(dep/d).toFixed(1)} × Ø, lỗ kín`:`${(dep/d).toFixed(1)} × Ø deep, blind`,fix:vi?'Khoan mổ, hoặc làm lỗ xuyên nếu được':'Peck drill, or make it through if allowed'});continue;}
  if(f.kind!=='pocket')continue;const dep=f.through?th:(f.depth||D.pocketDepth||0.25),r=minCornerR(f.loop,prof?(q=>dpolyP(q,prof.loop)<0.035||!C.pip(q,prof.loop)):null),b=C.bbox(f.loop),w=Math.min(b[2]-b[0],b[3]-b[1]);
  if(r!=null){if(r===0)out.push({sev:'bad',where:(vi?'Hốc ':'Pocket ')+f.id,text:vi?'góc trong sắc — dao phay không cắt được':'sharp inside corner — an end mill can’t cut it',fix:vi?`Hỏi R ≥ ${Math.max(0.0625,Math.round(dep/8*16)/16).toFixed(3)}, hoặc cắt dây / chuốt góc`:`Ask for R ≥ ${Math.max(0.0625,Math.round(dep/8*16)/16).toFixed(3)}, or EDM the corners`});
   else{const ld=dep/(2*r);if(ld>4)out.push({sev:ld>6?'bad':'warn',where:(vi?'Hốc ':'Pocket ')+f.id,text:vi?`R${r.toFixed(3)} sâu ${dep.toFixed(3)} cần dao Ø${(2*r*0.95).toFixed(3)} dài ${ld.toFixed(1)} × Ø`:`R${r.toFixed(3)} ${dep.toFixed(3)} deep needs a Ø${(2*r*0.95).toFixed(3)} tool ${ld.toFixed(1)} × Ø long`,fix:vi?`Hỏi R${Math.max(r,Math.round(dep/8*32)/32).toFixed(3)} (sâu / 8) hoặc hốc nông hơn`:`Ask for R${Math.max(r,Math.round(dep/8*32)/32).toFixed(3)} (depth / 8) or a shallower pocket`});}}
  if(dep>4*w)out.push({sev:'warn',where:(vi?'Hốc ':'Pocket ')+f.id,text:vi?`sâu ${dep.toFixed(3)} trong hốc rộng ${w.toFixed(3)} (${(dep/w).toFixed(1)} × bề rộng)`:`${dep.toFixed(3)} deep in a ${w.toFixed(3)} wide pocket (${(dep/w).toFixed(1)} ×)`,fix:vi?'Dao dài chạy chậm — hoặc hốc rộng / nông hơn':'Long-reach tool, slow — or a wider / shallower pocket'});
  if(prof){const dmin=Math.min(...f.loop.filter(p=>C.pip(p,prof.loop)).map(p=>dpolyP(p,prof.loop)));if(dmin>0.002&&(dmin<0.03||(dmin<0.06&&dep>10*dmin)))out.push({sev:dmin<0.03?'bad':'warn',where:(vi?'Hốc ':'Pocket ')+f.id,text:vi?`vách ngoài dày ${dmin.toFixed(3)}, cao ${dep.toFixed(3)}`:`outside wall ${dmin.toFixed(3)} thick, ${dep.toFixed(3)} tall`,fix:vi?'Hỏi dày ≥ 0.060, hoặc đỡ vách và phay tinh nhẹ':'Ask for ≥ 0.060, or support it and finish lightly'});}}
 for(const f of S.feats.filter(x=>x.kind==='holes'&&x.tap)){const tp=C.TAPS.find(x=>x[0]===f.tap);const dep=f.through?th:(f.depth||th);if(tp&&dep>3*tp[1]&&!f.through)out.push({sev:'warn',where:(vi?'Ren ':'Thread ')+f.tap,text:vi?`sâu ${dep.toFixed(3)} = ${(dep/tp[1]).toFixed(1)} × Ø — dễ gãy taro`:`${dep.toFixed(3)} deep = ${(dep/tp[1]).toFixed(1)} × Ø — taps break`,fix:vi?`Hỏi sâu ${(2*tp[1]).toFixed(3)} (2 × Ø), hoặc phay ren`:`Ask for ${(2*tp[1]).toFixed(3)} deep (2 × Ø), or thread mill`});}
 return out;}
function dDatums(texts,notes){const L=[];for(const t of texts){const m=dclean(t.text).match(/^\s*-?\s*([A-HJ-NPR-Z])\s*-?\s*$/);if(m&&!L.includes(m[1]))L.push(m[1]);}
 const frames=[];for(const n of notes){const u=dclean(n).toUpperCase();const m=u.match(/(⌖|POSITION|⏥|FLATNESS|⟂|PERPENDICULAR|∥|PARALLEL|⌓|PROFILE|↗|RUNOUT)[^A-Z]*?Ø?\s*(\d*\.\d+)\s*(?:Ⓜ|\(M\)|MMC)?\s*((?:\|?\s*[A-HJ-NPR-Z]\b\s*){0,3})/);if(m){const ds=(m[3].match(/[A-Z]/g)||[]);frames.push({sym:m[1],tol:parseFloat(m[2]),datums:ds,text:dclean(n)});ds.forEach(d=>{if(!L.includes(d))L.push(d);});}}
 return{letters:L.sort(),frames};}
/* ----- program from a sentence (AutoCAM command) ----- */
function cmdNorm(t){t=String(t).replace(/đ/g,'d').replace(/Đ/g,'D').replace(/×/g,'x').replace(/[Øø⌀]/g,' dia ');t=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();t=t.replace(/(\d),(\d)/g,'$1.$2').replace(/\b(phi|duong kinh|diameter|dia\.)\b/g,' dia ');return t.split(/\s+/).join(' ');}
const CMD_MATS=[[/\b(nhom|alu|aluminum|aluminium|6061)\b/,'al6061'],[/\b7075\b/,'al7075'],[/\b(inox|stainless|304)\b/,'ss304'],[/\b316\b/,'ss316'],[/\b(4140|chromoly)\b/,'s4140'],[/\b1045\b/,'s1045'],[/\b(1018|thep|steel|mild)\b/,'s1018'],[/\b(dong thau|brass|360)\b/,'brass'],[/\b(dong do|copper|c110)\b/,'cu110'],[/\b(nhua|delrin|pom|plastic)\b/,'delrin'],[/\b(titan|titanium|ti64)\b/,'ti64'],[/\b17-4\b/,'ss174']];
const CMD_MACH=[[/dmv\s*-?\s*185/,'dmv185'],[/dmu\s*-?\s*50/,'dmu50'],[/umc/,'umc750'],[/vf\s*-?\s*3/,'vf3ss'],[/rx\s*-?\s*3/,'dpmrx3'],[/sx\s*-?\s*2/,'dpmsx2p'],[/kmx|prototrak|trak/,'k3kmx']];
function cmdParse(text){const t=cmdNorm(text),N='(\\d*\\.\\d+|\\d+)',vi=LANG==='vi',U=[],R={pockets:[],holes:[],engr:[]};const mm=/\bmm\b/.test(t),k=mm?1/25.4:1;
 let m=t.match(new RegExp('(?:khoi|block|tam|plate|phoi|part)\\s*'+N+'\\s*x\\s*'+N+'(?:\\s*x\\s*'+N+')?'))||t.match(new RegExp(N+'\\s*x\\s*'+N+'\\s*x\\s*'+N));
 if(!m)return{err:vi?'Chưa thấy kích thước khối (ví dụ: khối 6x4x1)':'No block size found (e.g. block 6x4x1)'};R.W=+m[1]*k;R.D=+m[2]*k;R.T=m[3]?+m[3]*k:0.5;U.push((vi?'Khối ':'Block ')+`${R.W.toFixed(3)} × ${R.D.toFixed(3)} × ${R.T.toFixed(3)}`);
 const parts=t.split(/,|;|\bva\b|\band\b/);
 const place=(n,d,seg)=>{const inset=Math.max(0.375,1.5*d);let pts=[];const bc=seg.match(new RegExp('(?:bolt circle|vong tron|pcd|bc)\\s*(?:dia\\s*)?'+N));
  if(/goc|corner/.test(seg)){pts=[[inset,inset],[R.W-inset,inset],[R.W-inset,R.D-inset],[inset,R.D-inset]].slice(0,Math.max(1,Math.min(4,n)));}
  else if(bc){const r=+bc[1]*k/2;for(let i=0;i<n;i++){const a=i*2*Math.PI/n;pts.push([R.W/2+r*Math.cos(a),R.D/2+r*Math.sin(a)]);}}
  else if(n===1||/giua|center/.test(seg))pts=[[R.W/2,R.D/2]];else{for(let i=0;i<n;i++)pts.push([inset+(R.W-2*inset)*i/Math.max(1,n-1),R.D/2]);}return pts;};
 for(const seg of parts){
  let q=seg.match(new RegExp('(?:hoc|pocket)\\s*'+N+'\\s*x\\s*'+N));if(q){const w=+q[1]*k,h=+q[2]*k;const dp=seg.match(new RegExp('(?:sau|deep|depth)\\s*'+N)),rr=seg.match(new RegExp('\\br\\s*'+N));const thru=/xuyen|thru|through/.test(seg);
   R.pockets.push({w,h,depth:thru?null:(dp?+dp[1]*k:0.25),r:rr?+rr[1]*k:Math.min(0.125,Math.min(w,h)/4)});U.push((vi?'Hốc ':'Pocket ')+`${w.toFixed(3)} × ${h.toFixed(3)} ${thru?(vi?'xuyên':'thru'):(vi?'sâu ':'deep ')+(dp?(+dp[1]*k).toFixed(3):'0.250')}`);continue;}
  q=seg.match(new RegExp('(?:taro|tap)\\s*(\\d+)?\\s*(?:lo\\s*)?(m\\d+(?:x[\\d.]+)?|#?\\d+-\\d+|\\d+\\/\\d+-\\d+)'));if(q){const n=q[1]?+q[1]:1,nm=q[2].toUpperCase().replace('X','x');const tp=C.TAPS.find(x=>x[0].toUpperCase()===nm.toUpperCase()||x[0].toUpperCase().startsWith(nm.toUpperCase()+'X')||x[0].toUpperCase()===nm.toUpperCase().replace(/^#?/,'#'));
   if(!tp){U.push((vi?'Không biết ren ':'Unknown thread ')+nm);continue;}const dp=seg.match(new RegExp('(?:sau|deep|depth)\\s*'+N)),thru=/xuyen|thru|through/.test(seg)||!dp;
   R.holes.push({d:tp[3],depth:thru?null:+dp[1]*k,pts:place(n,tp[3],seg)});U.push((vi?'Taro ':'Tap ')+`${n} × ${tp[0]} (${vi?'khoan':'drill'} ${tp[4]}) ${thru?(vi?'xuyên':'thru'):(vi?'sâu ':'deep ')+(+dp[1]*k).toFixed(3)}`);continue;}
  q=seg.match(new RegExp('(\\d+)?\\s*(?:lo|holes?)\\s*dia\\s*'+N));if(q){const n=q[1]?+q[1]:1,d=+q[2]*k,dp=seg.match(new RegExp('(?:sau|deep|depth)\\s*'+N)),thru=/xuyen|thru|through/.test(seg)||!dp;
   R.holes.push({d,depth:thru?null:+dp[1]*k,pts:place(n,d,seg)});U.push((vi?'Lỗ ':'Holes ')+`${n} × Ø${d.toFixed(4)} ${thru?(vi?'xuyên':'thru'):(vi?'sâu ':'deep ')+(+dp[1]*k).toFixed(3)}`);continue;}
  q=String(text).split(/,|;/).find(x=>cmdNorm(x)===seg.trim()||cmdNorm(x).trim()===seg.trim());const eg=seg.match(new RegExp('(?:khac|engrave)\\s*(?:chu\\s*)?["“\']?([^"”\']+?)["”\']?(?:\\s*(?:cao|height)\\s*'+N+')?\\s*$'));
  if(eg){R.engr.push({text:eg[1].trim().toUpperCase(),h:eg[2]?+eg[2]*k:0.2});U.push((vi?'Khắc chữ ':'Engrave ')+'"'+eg[1].trim().toUpperCase()+'"');continue;}}
 for(const[re,id]of CMD_MATS)if(re.test(t)){R.mat=id;U.push((vi?'Vật liệu ':'Material ')+C.MATERIALS.find(x=>x.id===id)[vi?'vi':'en']);break;}
 for(const[re,id]of CMD_MACH)if(re.test(t)){R.machine=id;U.push((vi?'Máy ':'Machine ')+C.MACHINES.find(x=>x.id===id).name);break;}
 R.understood=U;return R;}
function rrect(cx,cy,w,h,r){r=Math.min(r,w/2-1e-4,h/2-1e-4);const pts=[];for(const[ox,oy,a0]of[[w/2-r,-h/2+r,-90],[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180]])for(let k=0;k<=8;k++){const a=(a0+90*k/8)*Math.PI/180;pts.push([cx+ox+r*Math.cos(a),cy+oy+r*Math.sin(a)]);}return pts;}
function cmdEx(){return LANG==='vi'?'khối 6x4x1, hốc 2x1.5 sâu 0.5 R0.125, 4 lỗ Ø0.25 xuyên ở 4 góc, taro 2 lỗ M6 sâu 0.5, khắc ABC cao 0.2, nhôm, VF-3':'block 6x4x1, pocket 2x1.5 deep 0.5 R0.125, 4 holes dia 0.25 thru at corners, tap 2 M6 deep 0.5, engrave ABC height 0.2, aluminum, VF-3';}
function cmdBuild(R){const loops=[[[0,0],[R.W,0],[R.W,R.D],[0,R.D]]],ld=[null];for(const p of R.pockets){loops.push(rrect(R.W/2,R.D/2,p.w,p.h,p.r));ld.push(p.depth);}
 const circles=[];for(const h of R.holes)for(const q of h.pts)circles.push({x:q[0],y:q[1],r:h.d/2,depth:h.depth});
 if(R.mat)S.mat=R.mat;if(R.machine){S.machine=R.machine;S.post=mach().post||'prototrak';}
 S.raw={loops,circles,opens:[],ld};S.dxfName='sentence';S.src='dxf';S.meshT=null;S.excl=[];S.stock.part=R.T;S.stock.x=+(R.W+0.25).toFixed(3);S.stock.y=+(R.D+0.25).toFixed(3);syncStock();
 S.def={...DEF0,...(S.def||{}),pocketDepth:R.pockets[0]&&R.pockets[0].depth?R.pockets[0].depth:(S.def||{}).pocketDepth};applyZero();autoProgram();
 for(const e of R.engr){const tl=findTool(x=>x.type==='chamfer'||x.type==='spot',(a,b)=>a.dia-b.dia);if(!tl)break;const o0=S._zoff||[0,0];S.ops.push(newOp('engrave',null,tl.id,{text:e.text,th:e.h,x0:R.W/2+o0[0],y0:o0[1]+(R.pockets.length?(R.D-Math.max(...R.pockets.map(p=>p.h)))/4:R.D/2),align:'center',zBot:-0.01}));}
 buildProgram();VIEW.fitted=false;}
/* ----- drawing tab ----- */
function rDraw(){const vi=LANG==='vi',dw=S.dwg||{texts:[],dims:[]};const notes=dw.texts.map(x=>x.text).concat(dw.dims.map(d=>d.text).filter(x=>x&&x!=='<>'));
 const ti=dw.title?{...dTitle(notes),...dw.title}:dTitle(notes),fits=dFits(notes),ra=dRa(notes),co=dCallouts(notes),nt=dNotes(dw.texts.filter(x=>!x.tb).map(x=>x.text).concat(dw.dims.map(d=>d.text).filter(x=>x&&x!=='<>'))),dfm=dDfm(),dt=dDatums(dw.texts,notes),fc=S._fc||(fits[0]?{nom:parseFloat((fits[0].text.match(/\d*[.,]?\d+/)||['0'])[0].replace(',','.')),code:(fits[0].text.match(/[A-Za-z]{1,2}\d{1,2}$/)||['H7'])[0],unit:'auto'}:{nom:'',code:'H7',unit:'in'}),fr=fc.nom===''||!(+fc.nom>0)?null:fitCalc(+fc.nom,fc.code,fc.unit);
 const card=(col,h,body)=>`<div class="card" style="--cc:${col}"><h2>${h}</h2>${body}</div>`;
 $('#main').innerHTML=`<h1>${t('draw')}</h1><p class="sub">${vi?'Đọc chữ trên bản vẽ DXF / PDF: khung tên, dung sai, lắp ghép, ghi chú, chuẩn — và kiểm tra chỗ khó gia công.':'Reads the DXF / PDF text: title block, tolerances, fits, notes, datums — and checks what is hard to machine.'}${S.dxfName?' · <b>'+esc(S.dxfName)+'</b>':''}</p>
 <div class="grid g2">
 ${card('#ff6a13',vi?'Lập trình bằng câu':'Program from a sentence',`<textarea id="cmdTxt" rows="3" style="width:100%" placeholder="${esc(cmdEx())}">${esc(S._cmd!=null&&S._cmd!==''?S._cmd:cmdEx())}</textarea>
  <div class="row" style="margin-top:8px"><button class="btn pri" data-act="cmdRun">${IC.bolt}${vi?'Tạo chương trình':'Make program'}</button></div>
  ${S._cmdRes?`<ul style="margin:10px 0 0;padding-left:18px;line-height:1.6">${S._cmdRes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="sub" style="margin:8px 0 0;font-size:13px">${vi?'Hiểu: khối/block, hốc/pocket, lỗ/holes Ø, taro/tap M6 1/4-20, sâu/deep, xuyên/thru, 4 góc/corners, vòng tròn/bolt circle, khắc/engrave, vật liệu, máy. Inch, hoặc ghi "mm".':'Knows: block, pocket, holes dia, tap M6 1/4-20, deep, thru, corners, bolt circle, engrave, material, machine. Inches, or write "mm".'}</p>`}`)}
 ${card('#2457d6',vi?'Khung tên':'Title block',Object.keys(ti).length?`<div class="kpi">${[['part',vi?'Số chi tiết':'Part no'],['rev','Rev'],['material',vi?'Vật liệu':'Material'],['finish',vi?'Hoàn thiện':'Finish']].filter(x=>ti[x[0]]).map(x=>`<div><span>${x[1]}</span><b style="font-size:16px">${esc(ti[x[0]])}</b></div>`).join('')}</div>
  ${ti.tol?`<p class="sub" style="margin:8px 0 0">${vi?'Dung sai chung':'General tolerance'}: ${Object.entries(ti.tol).map(([k,v])=>k==='ang'?'∠ ±'+v+'°':'.'+'X'.repeat(+k.slice(1))+' ±'+v).join(' · ')}</p>`:''}
  ${ti.matKey&&ti.matKey!==S.mat?`<button class="btn pri sm" data-usemat="${ti.matKey}" style="margin-top:8px">${vi?'Dùng vật liệu bản vẽ':'Use drawing material'}: ${esc(C.MATERIALS.find(x=>x.id===ti.matKey)[vi?'vi':'en'])}</button>`:''}`:`<p class="sub">${vi?'Chưa đọc được khung tên (cần file DXF/PDF có chữ).':'No title block found (needs a DXF/PDF with text).'}</p>`)}
 ${card(dfm.some(x=>x.sev==='bad')?'#d93a3a':dfm.length?'#e39b00':'#1c9b5f',vi?'Khó gia công (DFM)':'Hard to machine (DFM)',dfm.length?dfm.map(x=>`<div style="display:flex;gap:10px;margin-bottom:10px"><i style="flex:none;width:6px;border-radius:3px;background:${x.sev==='bad'?'#d93a3a':'#e39b00'}"></i><div><b>${esc(x.where)}</b>: ${esc(x.text)}<div class="sub" style="font-size:13px">→ ${esc(x.fix)}</div></div></div>`).join(''):`<p class="ok" style="font-weight:700">${vi?'Không thấy chỗ khó: góc trong, vách, lỗ sâu, mũi khoan đều ổn.':'Nothing hard found: corners, walls, hole depths and drill sizes look fine.'}</p>`)}
 ${card('#8b4fd6',vi?'Dung sai lắp ghép ISO':'ISO fits',`<div class="fields"><label class="f">${vi?'Kích thước danh nghĩa':'Nominal size'}<input inputmode="decimal" data-fc="nom" value="${esc(fc.nom)}"></label><label class="f">${vi?'Cấp':'Fit'}<input data-fc="code" value="${esc(fc.code)}" placeholder="H7, h6, g6, js6…"></label><label class="f">${vi?'Đơn vị':'Unit'}<select data-fc="unit">${['mm','in'].map(u=>`<option ${fc.unit===u?'selected':''}>${u}</option>`).join('')}</select></label></div>
  ${fr?`<div class="kpi" style="margin-top:10px"><div><span>${vi?'Nhỏ nhất':'Min'}</span><b>${fr.lo.toFixed(5)}"</b></div><div><span>${vi?'Lớn nhất':'Max'}</span><b>${fr.hi.toFixed(5)}"</b></div><div><span>${vi?'Cắt tới':'Cut to'}</span><b>${fr.mid.toFixed(5)}"</b></div><div><span>µm</span><b>${fr.um[0]>=0?'+':''}${fr.um[0]} / ${fr.um[1]>=0?'+':''}${fr.um[1]}</b></div></div><p class="sub" style="margin:6px 0 0;font-size:13px">${fr.hole?(vi?'Lỗ (chữ hoa)':'Hole (capital)'):(vi?'Trục (chữ thường)':'Shaft (lower case)')} · ${fr.nominal_mm.toFixed(3)} mm = ${fr.nominal_in.toFixed(4)}"${fr.hole&&fr.hi-fr.lo<0.0008?(vi?' · dung sai chặt: doa hoặc móc lỗ':' · tight: ream or bore'):''}</p>`:!(+fc.nom>0)?`<p class="sub" style="margin:8px 0 0;font-size:13px">${vi?'Nhập kích thước và cấp (vd 0.500 H7) để tính cắt tới đâu. Lắp ghép ghi trên bản vẽ sẽ tự hiện ở đây.':'Enter a size and fit (e.g. 0.500 H7) to get the cut-to size. Fits on the drawing show up here.'}</p>`:`<p class="sub" style="color:var(--bad)">${vi?'Cấp này chưa có trong bảng (có: H, G, F, f, g, h, js, k, m, n, p; IT5–11).':'Not in the table (H, G, F, f, g, h, js, k, m, n, p; IT5–11).'}</p>`}
  ${fits.length?`<h3 style="margin:12px 0 6px">${vi?'Trên bản vẽ':'On the drawing'}</h3>${fits.map(f=>`<div>${esc(f.text)} → ${f.lo.toFixed(5)} – ${f.hi.toFixed(5)} · ${vi?'cắt':'cut'} <b>${f.mid.toFixed(5)}</b></div>`).join('')}`:''}`)}
 ${card('#0a9bb0',vi?'Chuẩn & GD&T':'Datums & GD&T',(dt.letters.length||dt.frames.length)?`<p style="margin:0 0 8px">${vi?'Chuẩn':'Datums'}: <b>${dt.letters.join(', ')||'—'}</b></p>${dt.frames.map(f=>`<div class="sub" style="font-size:13.5px">${esc(f.text)}</div>`).join('')}
  <ol style="margin:8px 0 0;padding-left:20px;line-height:1.6">${dt.letters.slice(0,3).map((d,i)=>`<li>${vi?['Mặt chuẩn '+d+' (chính, 3 điểm) đặt xuống căn đệm','Chuẩn '+d+' (phụ, 2 điểm) áp vào hàm cố định','Chuẩn '+d+' (thứ ba, 1 điểm) chạm cữ chặn'][i]:['Datum '+d+' (primary, 3 points) down on the parallels','Datum '+d+' (secondary, 2 points) against the fixed jaw','Datum '+d+' (tertiary, 1 point) against the stop'][i]}</li>`).join('')}<li>${vi?'Đặt G54 tại giao các mặt chuẩn để máy đo giống bản vẽ.':'Put G54 where the datum faces meet so the machine measures like the print.'}</li></ol>`:`<p class="sub">${vi?'Chưa thấy chữ chuẩn (A, B, C) hay khung dung sai.':'No datum letters (A, B, C) or feature control frames found.'}</p>`)}
 ${(co.length||ra)?card('#1c9b5f',vi?'Khoét bậc / vát côn / độ nhám':'Counterbores / countersinks / finish',co.map(c=>`<div>${esc(c.text)} → ${c.kind==='cbore'?(vi?'khoét bậc Ø':'cbore Ø')+c.dia+' × '+c.depth:(vi?'vát côn Ø':'csk Ø')+c.dia+' × '+c.angle+'°'} (${vi?'khoan':'drill'} Ø${c.drill})</div>`).join('')+(ra?`<p style="margin:8px 0 0">Ra ${ra.um.toFixed(2)} µm = ${ra.uin} µin${ra.uin<=32?(vi?' — cần phay tinh nhẹ, dao sắc':' — light finish pass, sharp tool'):''}</p>`:'')):''}
 ${card('#6b737a',vi?'Ghi chú trên bản vẽ':'Drawing notes',nt.length?`<div class="scroll"><table><tbody>${nt.map(x=>`<tr><td><span class="pill" style="white-space:nowrap;display:inline-block;backdrop-filter:none;background:${x.status==='todo'?'#e39b00':x.status==='used'?'#1c9b5f':'#9aa3ab'};color:#fff">${x.status==='todo'?(vi?'cần làm':'to do'):x.status==='used'?(vi?'đã dùng':'used'):'info'}</span></td><td>${esc(x.text)}<div class="sub" style="font-size:12.5px">${esc(x.what)}</div></td></tr>`).join('')}</tbody></table></div>`:`<p class="sub">${vi?'Không có chữ trong bản vẽ.':'No text in the drawing.'}</p>`)}
 ${card('#c2410c',vi?'Khắc chữ':'Engraving',`<div class="fields"><label class="f">${vi?'Chữ':'Text'}<input id="engT" value="${esc(S._eng?.t||'MINI CAM')}"></label>${inp('engH',S._eng?.h||0.2,'id="engH" data-u="N"')}${inp('engX',S._eng?.x??0,'id="engX" data-u="N"')}${inp('engY',S._eng?.y??0,'id="engY" data-u="N"')}${inp('engD',S._eng?.d||0.01,'id="engD" data-u="N"')}</div>
  <p class="sub" style="margin:6px 0 0;font-size:13px">${vi?'Font nét đơn: chữ hoa, số, - . / # + : ( ). X, Y là tâm dòng chữ (theo điểm 0).':'Single-stroke font: capitals, digits, - . / # + : ( ). X, Y = centre of the text (from zero).'}</p><button class="btn pri" data-act="engAdd" style="margin-top:8px">${IC.plus}${vi?'Thêm bước khắc':'Add engraving op'}</button>`)}
 </div>`;}

/* ================= NEW MACHINES: grinding, wire EDM, mill-turn (from AutoCAM grinding / cylgrind / grind_gcode / wire / millturn) ================= */
(function addMachines(){const M=C.MACHINES;if(M.some(m=>m.id==='okamoto618'))return;const lt=M.find(m=>m.id==='st10'),nl=M.find(m=>m.id==='nlx2500');
 M.push({id:'okamoto618',name:'Okamoto ACC-618 DX (surface grinder)',type:'grind',grind:'h',ctrl:'Manual',post:'fanuc',cnc:false,axes:3,table:[18,6],height:15.75,wheelD:7,wheelW:0.5,rpmMin:0,rpmMax:3450,hp:2,tx:18,ty:6,tz:15.75,rapid:200,fmax:200},
  {id:'okamoto1224',name:'Okamoto ACC-1224 CA (CNC surface grinder)',type:'grind',grind:'h',ctrl:'Fanuc',post:'fanuc',cnc:true,axes:3,table:[24,12],height:19.7,wheelD:14,wheelW:1.5,rpmMin:0,rpmMax:1750,hp:7.5,tx:24,ty:12,tz:19.7,rapid:400,fmax:400},
  {id:'jungj600',name:'Jung J600 (UNITED GRINDING)',type:'grind',grind:'h',ctrl:'ISO',post:'fanuc',cnc:true,axes:3,table:[23.6,11.8],height:13.5,wheelD:12,wheelW:2,rpmMin:0,rpmMax:5000,hp:10.7,tableLoad:882,tx:27.5,ty:17.7,tz:13.5,rapid:400,fmax:400},
  {id:'vgr500',name:'Vertical grinding machine Ø20" rotary table (generic)',type:'cylgrind',vertical:true,ctrl:'Fanuc',post:'fanuc',cnc:true,axes:2,maxOD:20,maxLen:16,wheelD:4,wheelW:1,rpmMin:0,rpmMax:6000,idRpm:12000,idWheelMax:3,idReach:10,workRpm:400,hp:15,tx:12,tz:16,rapid:400,fmax:400},
  {id:'studers33',name:'Studer S33 (cylindrical grinder)',type:'cylgrind',ctrl:'Fanuc (StuderWIN)',post:'fanuc',cnc:true,axes:2,maxOD:13.75,maxLen:25.6,wheelD:20,wheelW:3.15,rpmMin:0,rpmMax:3200,idRpm:42000,idWheelMax:2.0,idReach:4.7,workRpm:1500,hp:10.7,centerH:6.9,maxWt:330,tx:14.6,tz:31.5,rapid:590,fmax:590},
  {id:'okamotougm',name:'Okamoto UGM-360NC (cylindrical)',type:'cylgrind',ctrl:'Fanuc 0i-TF',post:'fanuc',cnc:true,axes:2,maxOD:14.2,maxLen:23.6,wheelD:14,wheelW:1.5,rpmMin:0,rpmMax:2200,idRpm:15000,idWheelMax:1.5,idReach:3.9,workRpm:600,hp:5,tx:14,tz:24,rapid:400,fmax:400},
  {id:'robocut400',name:'FANUC ROBOCUT α-C400iC (wire EDM)',type:'wire',ctrl:'Fanuc',post:'robocut',axes:4,travel:[15.75,11.81,9.84],maxThick:9.8,rpmMin:0,rpmMax:0,hp:0,tx:15.75,ty:11.81,rapid:40,fmax:40},
  {id:'robocut600',name:'FANUC ROBOCUT α-C600iC (wire EDM)',type:'wire',ctrl:'Fanuc',post:'robocut',axes:4,travel:[23.62,15.75,12.99],maxThick:12.9,rpmMin:0,rpmMax:0,hp:0,tx:23.62,ty:15.75,rapid:40,fmax:40},
  {...lt,id:'haasds30y',name:'Haas DS-30Y (mill-turn, Y, sub)',hp:30,rpmMax:4800,chuck:8.3,maxDia:12,live:true,y:true,sub:true,liveRpm:4000,liveHp:5,yStroke:4,turret:'BOT (ER20)'},
  {...nl,id:'dmgntx2000',name:'DMG MORI NTX 2000 (mill-turn, B-axis)',post:'siemens',hp:25,rpmMax:5000,live:true,y:true,sub:true,b:true,liveRpm:20000,liveHp:12,yStroke:8,turret:'Capto C5 B-axis'});})();
const GW={A46H8V:['A46-H8-V Brown aluminum oxide','Nhôm oxit nâu',6500,'#8B5A3C'],WA46H8V:['WA46-H8-V White aluminum oxide','Nhôm oxit trắng',6500,'#d9d6cc'],'32A46H8VBE':['32A46-H8VBE Norton 32A (tool steel)','Norton 32A (thép dụng cụ)',6500,'#E9E4D4'],'37C60J8V':['37C60-J8-V Green silicon carbide','Silic cacbua xanh',6500,'#3E8E5A'],CBN126R:['CBN B126 resin','CBN liên kết nhựa',6500,'#2B3A57'],D91R:['Diamond D91 resin','Kim cương D91',6000,'#2E3135'],SEG24A:['A24-I segments (Blanchard)','Đá mảnh A24 (Blanchard)',6500,'#9A6B44'],SEG24C:['37C24-I segments','Đá mảnh 37C24',6500,'#3E7A50']};
/* wheel facts: abrasive, grit, grade (A soft … Z hard), bond, best for */
const GWI={A46H8V:{abr:'A',grit:46,grade:'H',bond:'V',use:['General steel, soft/annealed (< 35 HRC)','Thép thường, thép mềm (< 35 HRC)']},
 WA46H8V:{abr:'WA',grit:46,grade:'H',bond:'V',use:['Hardened steel 35–50 HRC, cool friable cut','Thép tôi 35–50 HRC, cắt mát, đá dễ vỡ hạt']},
 '32A46H8VBE':{abr:'32A',grit:46,grade:'H',bond:'V',use:['Tool steel 50–62 HRC (A2, D2, O1, S7)','Thép dụng cụ 50–62 HRC (A2, D2, O1, S7)']},
 '32A60I8VBE':{abr:'32A',grit:60,grade:'I',bond:'V',use:['Tool steel, fine finish (Ra ≤ 16)','Thép dụng cụ, bóng mịn (Ra ≤ 16)']},
 WA60J8V:{abr:'WA',grit:60,grade:'J',bond:'V',use:['Hardened steel, fine finish','Thép tôi, mài bóng']},
 '5SG46IVS':{abr:'SG',grit:46,grade:'I',bond:'V',use:['Ceramic grain: stainless, tough alloys, long life','Hạt gốm: inox, hợp kim dai, bền đá']},
 '37C60J8V':{abr:'C',grit:60,grade:'J',bond:'V',use:['Cast iron, aluminum, brass, non-ferrous','Gang, nhôm, đồng, kim loại màu']},
 CBN126R:{abr:'CBN',grit:126,grade:'—',bond:'B',use:['Very hard steel ≥ 58 HRC (HSS, D2, M2)','Thép rất cứng ≥ 58 HRC (HSS, D2, M2)']},
 D91R:{abr:'D',grit:91,grade:'—',bond:'B',use:['Carbide, ceramic, glass — never steel','Hợp kim cứng, gốm, kính — không dùng cho thép']},
 SEG24A:{abr:'A',grit:24,grade:'I',bond:'V',use:['Blanchard segments for steel','Đá mảnh Blanchard cho thép']},
 SEG24C:{abr:'C',grit:24,grade:'I',bond:'V',use:['Blanchard segments for cast iron / non-ferrous','Đá mảnh Blanchard cho gang / kim loại màu']}};
GW['32A60I8VBE']=['32A60-I8VBE Norton 32A fine','Norton 32A hạt mịn',6500,'#EFEADB'];GW.WA60J8V=['WA60-J8-V White aluminum oxide fine','Nhôm oxit trắng hạt mịn',6500,'#e6e3da'];GW['5SG46IVS']=['5SG46-IVS Norton SG ceramic','Norton SG hạt gốm',6500,'#4A7CB5'];
const ABRN={A:['Brown aluminum oxide','Nhôm oxit nâu'],WA:['White aluminum oxide','Nhôm oxit trắng'],'32A':['Norton 32A (mono-crystal)','Norton 32A (đơn tinh thể)'],SG:['Seeded-gel ceramic','Gốm SG'],C:['Green silicon carbide','Silic cacbua xanh'],CBN:['Cubic boron nitride','CBN (bo nitrua lập phương)'],D:['Diamond','Kim cương']};
/* score every wheel for this job: abrasive vs material, hardness, finish, machine kind */
function wheelRank(m,hrc,kind,ra){const g=C.mprops(m).group,vi=LANG==='vi',ferr=['steel','stainless','superalloy'].includes(g)||/ss|steel|a2|d2|4140|1018/i.test(m.id),nonf=['castiron','aluminum','copper','plastic'].includes(g);
 return Object.keys(GWI).map(k=>{const w=GWI[k];let sc=50;const why=[];const add=(d,en,vt)=>{sc+=d;why.push((d>0?'+':'')+d+'  '+(vi?vt:en));};
  const seg=/^SEG/.test(k);if(kind==='v'&&!seg)add(-60,'not a segment wheel for a rotary (Blanchard) grinder','không phải đá mảnh cho máy mài quay');if(kind!=='v'&&seg)add(-60,'segments fit only rotary grinders','đá mảnh chỉ dùng máy mài quay');
  if(w.abr==='D'){if(ferr)add(-50,'diamond reacts with steel (carbon dissolves)','kim cương phản ứng với thép');else add(-15,'diamond is for carbide / ceramic','kim cương dành cho hợp kim cứng / gốm');}
  if(w.abr==='C'){if(nonf)add(30,'SiC cuts cast iron & non-ferrous best','SiC mài gang & kim loại màu tốt nhất');else add(-25,'SiC dulls fast on steel','SiC mau cùn trên thép');}
  if(['A','WA','32A','SG'].includes(w.abr)){if(nonf&&g!=='castiron')add(-20,'aluminum oxide loads up on soft non-ferrous','nhôm oxit dễ bám phoi kim loại mềm');else if(g==='castiron')add(-5,'works on cast iron, SiC is better','dùng được cho gang, SiC tốt hơn');else add(15,'aluminum oxide family suits steel','họ nhôm oxit hợp với thép');}
  if(w.abr==='CBN'){if(ferr&&hrc>=58)add(35,'CBN holds size on very hard steel','CBN giữ kích thước trên thép rất cứng');else if(ferr&&hrc>=50)add(5,'CBN works but costs more','CBN dùng được nhưng đắt');else add(-25,'CBN wasted on soft or non-ferrous','CBN phí trên vật liệu mềm / màu');}
  if(ferr){if(hrc<35){if(w.abr==='A')add(20,'tough brown grain for soft steel','hạt nâu dai cho thép mềm');if(['32A','WA'].includes(w.abr))add(5,'friable grain is fine but not needed','hạt dễ vỡ dùng được nhưng không cần');}
   else if(hrc<50){if(w.abr==='WA')add(20,'white friable grain runs cool on 35–50 HRC','hạt trắng dễ vỡ mài mát cho 35–50 HRC');if(w.abr==='A')add(-10,'brown grain burns hardened steel','hạt nâu dễ cháy thép tôi');}
   else{if(['32A','SG'].includes(w.abr))add(20,'mono-crystal / ceramic grain for hard tool steel','hạt đơn tinh thể / gốm cho thép dụng cụ cứng');if(w.abr==='A')add(-20,'brown grain glazes and burns hard steel','hạt nâu bị bóng, cháy thép cứng');}
   if(g==='stainless'&&w.abr==='SG')add(15,'ceramic grain resists loading on stainless','hạt gốm ít bám inox');
   if(hrc>=45&&/[HI]/.test(w.grade))add(5,'soft grade sheds dull grain on hard steel','độ cứng đá mềm, tự thay hạt khi mài thép cứng');}
  if(ra&&ra<=16){if(w.grit>=60&&w.grit<100)add(10,'60 grit reaches Ra ≤ 16 µin','hạt 60 đạt Ra ≤ 16 µin');else if(w.grit<=46)add(-5,'46 grit: needs a fine dress for Ra ≤ 16','hạt 46: cần sửa đá mịn mới đạt Ra ≤ 16');}
  else if(w.grit>=60&&w.grit<100)add(-3,'finer grit removes stock slower','hạt mịn ăn chậm hơn');
  return{k,sc:Math.max(0,Math.min(100,Math.round(sc))),why};}).sort((a,b)=>b.sc-a.sc);}

const HARD_DEF={a2:58,s4140:30,ss174:35};
function wheelPick(m,hrc,kind){const g=C.mprops(m).group;if(kind==='v')return['castiron','copper','aluminum'].includes(g)?'SEG24C':'SEG24A';if(['castiron','aluminum','copper'].includes(g))return'37C60J8V';if(hrc>=62)return'CBN126R';if(hrc>=50)return'32A46H8VBE';if(hrc>=35)return'WA46H8V';return'A46H8V';}
const SPEC_E={aluminum:5,copper:6,plastic:3,steel:15,castiron:12,stainless:18,superalloy:25};
function safeRpm(dia,sfpm,maxS,label,mach){const want=sfpm*12/(Math.PI*dia),printed=label||Math.floor(maxS*12/(Math.PI*dia)/10)*10,cap=Math.min(printed,mach||printed),rpm=Math.min(want,cap);return{rpm:Math.floor(rpm),want:Math.floor(want),printed,cap,sfpm:Math.round(Math.PI*dia*rpm/12),capped:want>cap+0.5};}
const f4=v=>(+v).toFixed(4);
/* ---------- surface grinding ---------- */
function G0(){S.grind={L:4,W:2,T:0.5,stock:0.006,sides:2,ra:16,hrc:'',label:0,...(S.grind||{})};return S.grind;}
function grindFace(M,g,L,W,stock,wheelKey,hard,u,tag,sr){const out=[],D=M.wheelD,Ww=M.wheelW,rpm=sr.rpm,sfpm=Math.PI*D*rpm/12,fin=stock>0.002?0.001:stock/2;
 if(M.grind==='v'){let r=hard?0.003:0.006;const f=0.0005,spark=0.3,pieces=Math.max(1,Math.floor(Math.PI*(M.table[0]/2)**2*0.55/Math.max(L*W,0.5)));const area=pieces*L*W;let mrr=r*area,hp=mrr*u;const steps=[`Wheel Ø${D} × ${rpm} rpm → ${Math.round(sfpm)} SFPM`,`Rough downfeed ${f4(r)} in/min, finish ${f4(f)} in/min, spark-out ${spark} min`,`~${pieces} parts per load (55% chuck coverage)`];
  while(hp>0.8*M.hp&&r>0.0005){r*=0.85;mrr=r*area;hp=mrr*u;}steps.push(`MRR ≈ ${mrr.toFixed(3)} in³/min → ${hp.toFixed(1)} hp (u ${u})`);
  out.push({kind:'vrough',tag,rpm,sfpm,downfeed:r,stock:stock-fin,time:(stock-fin)/r,hp,steps},{kind:'vfinish',tag,rpm,sfpm,downfeed:f,stock:fin,spark,time:fin/f+spark,steps:[`Finish ${f4(fin)} at ${f4(f)} in/min + ${spark} min spark-out`]});return out;}
 let cfR=+(Ww/(hard?4:3)).toFixed(4),cfF=+(Ww/(hard?8:6)).toFixed(4),tvR=hard?60:75,tvF=45,dfR=hard?0.001:0.002,dfF=(g.ra||16)<=16?0.0002:0.0004;const spark=2,over=1;
 const strokeMin=tv=>(L+2*over)/(tv*12),strokes=cf=>Math.ceil((W+Ww)/cf),mrrOf=()=>dfR*cfR*tvR*12*(L/(L+2*over));const adj=[];
 while(mrrOf()*u>0.8*M.hp){if(cfR>Ww/8){cfR=+(cfR*0.85).toFixed(4);adj.push('crossfeed → '+cfR);}else if(dfR>0.0003){dfR=+(dfR*0.85).toFixed(5);adj.push('downfeed → '+dfR);}else if(tvR>25){tvR=Math.round(tvR*0.9);adj.push('table → '+tvR);}else break;}
 const pR=Math.max(1,Math.ceil((stock-fin)/dfR)),pF=Math.max(1,Math.ceil(fin/dfF)),mrr=mrrOf(),hp=mrr*u;
 out.push({kind:'dress',tag,time:1,steps:[`${GW[wheelKey]&&/CBN|D91/.test(wheelKey)?'Aluminum oxide dressing stick':'Single-point diamond'}: 0.0005 per pass`]});
 out.push({kind:'rough',tag,rpm,sfpm,cf:cfR,tv:tvR,df:dfR,passes:pR,stock:stock-fin,hp,time:pR*strokes(cfR)*strokeMin(tvR),adj,
  steps:[`Wheel SFPM = π × ${D} × ${rpm} / 12 = ${Math.round(sfpm)}`,`Crossfeed = ${Ww} / ${hard?4:3} = ${f4(cfR)} per stroke; table ${tvR} ft/min`,`Downfeed ${f4(dfR)} × ${pR} passes (leave ${f4(fin)})`,`Strokes per pass = (W ${W} + wheel ${Ww}) / ${f4(cfR)} = ${strokes(cfR)}`,`MRR = ${mrr.toFixed(4)} in³/min → ${hp.toFixed(2)} hp (limit ${(0.8*M.hp).toFixed(1)})`].concat(adj.length?['Auto-adjust: '+adj.slice(-3).join(', ')]:[])});
 out.push({kind:'finish',tag,rpm,sfpm,cf:cfF,tv:tvF,df:dfF,passes:pF,spark,stock:fin,time:(pF+spark)*strokes(cfF)*strokeMin(tvF),steps:[`Finish ${f4(dfF)} × ${pF}, then ${spark} spark-out passes; crossfeed ${f4(cfF)}, table ${tvF} ft/min`]});return out;}
function grindBuild(){const g=G0(),M=mach(),m=mat(),vi=LANG==='vi',p=C.mprops(m);const hrc=g.hrc!==''?+g.hrc:(HARD_DEF[m.id]||0),hard=hrc>=45,u=(SPEC_E[p.group]||15)*(hard?1.3:1);const rank=wheelRank(m,hrc,M.grind,g.ra);const wk=g.wheel&&GW[g.wheel]?g.wheel:rank[0].k,wh=GW[wk];
 const L=Math.max(g.L,g.W),W=Math.min(g.L,g.W),T=g.T;const MM={...M,wheelD:+g.wheelD>0?+g.wheelD:M.wheelD,wheelW:+g.wheelW>0?+g.wheelW:M.wheelW};const sfT=Math.min(wh[2],5500);let sr=safeRpm(MM.wheelD,sfT,wh[2],+g.label||0,M.rpmMax);
 if(+g.rpm>0){const r=Math.round(+g.rpm),lim=Math.min(sr.printed,M.rpmMax||1e9);sr={...sr,rpm:Math.min(r,lim),asked:r,over:r>lim,sfpm:Math.round(Math.PI*MM.wheelD*Math.min(r,lim)/12),capped:r>lim};}
 const ferrous=['steel','castiron'].includes(p.group)||m.id==='ss174';const hold=ferrous?(T<0.25?(vi?'Bàn từ cực mịn':'Fine-pole magnetic chuck'):(vi?'Bàn từ vĩnh cửu':'Permanent magnetic chuck')):(vi?'Bàn hút chân không (không nhiễm từ)':'Vacuum chuck (non-magnetic)');
 const setups=[[vi?'Mặt A (chuẩn)':'Side A (datum)',L,W],[(vi?'Mặt B tới chiều dày ':'Side B to thickness ')+f4(T),L,W]];if(+g.sides===6&&M.grind==='h')setups.push([vi?'Cạnh 1-2 (vuông góc)':'Edges 1-2 (square)',L,T],[vi?'Cạnh 3-4 (vuông góc)':'Edges 3-4 (square)',W,T]);
 const ops=[];setups.forEach((s,i)=>ops.push(...grindFace(MM,g,s[1],s[2],g.stock,wk,hard,u,s[0],sr).map(o=>({...o,su:i}))));
 const checks=[];const ok=(n,c,d)=>checks.push({n,c,d});
 if(M.grind==='h')ok(vi?'Kích thước bàn':'Table size',L<=M.table[0]-1&&W<=M.table[1],`${L} × ${W} / ${M.table.join(' × ')}`);else ok(vi?'Kích thước bàn':'Table size',L<=M.table[0]*0.45,`${L} / Ø${M.table[0]}`);
 ok(vi?'Chiều cao dưới đá':'Height under wheel',T+1<=M.height,`${f4(T)} + ${vi?'bàn từ':'chuck'} / ${M.height}`);
 ok(vi?'RPM đá':'Wheel RPM',!sr.over,`${sr.rpm} ≤ ${sr.printed} ${vi?'ghi trên đá':'on the label'} (${sr.sfpm} SFPM)${sr.over?(vi?` — bạn nhập ${sr.asked}, vượt giới hạn nên đã hạ xuống`:` — you asked ${sr.asked}, above the limit, so it was lowered`):sr.capped?(vi?' — đã giới hạn':' — capped'):''}`);
 if(sr.sfpm<3500&&!/CBN|D91/.test(wk))ok(vi?'Tốc độ mặt đá':'Wheel surface speed',false,vi?`${sr.sfpm} SFPM thấp (nên 4500–6500): đá mềm đi, mòn nhanh — tăng RPM hoặc nhập Ø đá thật`:`${sr.sfpm} SFPM is low (aim 4500–6500): wheel acts soft and wears — raise RPM or enter the real wheel Ø`);
 const hpMax=Math.max(0,...ops.map(o=>o.hp||0));ok(vi?'Công suất':'Spindle power',hpMax<=0.8*M.hp,`${hpMax.toFixed(2)} / ${(0.8*M.hp).toFixed(1)} hp`);
 const sl=L/Math.max(T,1e-3);if(T<0.25||sl>=30){const fl=sl<30?2:sl<60?3:sl<120?4:6;ok(vi?'Chi tiết mỏng':'Thin part',sl<60,(vi?`${f4(T)} dày, ${sl.toFixed(0)}:1 — lật ${fl} lần mỗi mặt, mỗi lần ~${f4(g.stock/fl)}; chêm giấy góc vênh trước khi bật từ; khử từ giữa các lần lật`:`${f4(T)} thick, ${sl.toFixed(0)}:1 — ${fl} flips per side, ~${f4(g.stock/fl)} each; shim rocking corners before switching on; demagnetize between flips`));}
 if(M.tableLoad){const wt=L*W*T*(p.group==='aluminum'?0.098:0.284);ok(vi?'Tải bàn':'Table load',wt<=M.tableLoad,`${wt.toFixed(0)} / ${M.tableLoad} lb`);}
 const time=ops.reduce((s,o)=>s+(o.time||0),0);const job={M:MM,m,hrc,wk,wh,sr,L,W,T,ops,setups,checks,time,hold,stock:g.stock,rank,auto:!(g.wheel&&GW[g.wheel])};job.gcode=grindGcode(job);return job;}
function grindGcode(J){const M=J.M,vi=LANG==='vi';if(!M.cnc)return`(${M.name.toUpperCase().replace(/[()]/g,'')} - ${vi?'MAY TAY: KHONG CO CHUONG TRINH. DUNG BANG CHU TRINH MAI BEN DUOI':'MANUAL MACHINE: NO PROGRAM. USE THE GRIND CYCLE TABLE'})`;
 const L=[],r=J.ops.find(o=>o.kind==='rough'||o.kind==='vrough'),f=J.ops.find(o=>o.kind==='finish'||o.kind==='vfinish');
 L.push('%','O2000 ('+(S.hdr.name||'PART').toUpperCase().slice(0,16)+' - SURFACE GRIND - MACRO B)','(MINI CAM BY RYAN NGUYEN - CHANGE THE # VARIABLES AT THE MACHINE)','(MACHINE: '+M.name.toUpperCase().replace(/[()]/g,'')+')','(WHEEL '+J.wk+' D'+M.wheelD+' X '+M.wheelW+' - LABEL MAX '+J.sr.printed+' RPM)','(PART '+f4(J.L)+' X '+f4(J.W)+' X '+f4(J.T)+' - '+(J.m.en||'').toUpperCase().replace(/[()]/g,'').slice(0,20).trim()+(J.hrc?' '+J.hrc+' HRC':'')+')','(Z0 = FINISHED SURFACE, X = TABLE, Y = CROSS FEED)');
 if(M.grind==='v'){L.push('#100 = '+f4(J.stock)+' (STOCK ABOVE FINISH)','#104 = '+f4(f.stock)+' (FINISH ALLOWANCE)','#116 = '+f4(r.downfeed)+' (ROUGH DOWNFEED IN/MIN)','#117 = '+f4(f.downfeed)+' (FINISH DOWNFEED IN/MIN)','#118 = '+(f.spark*60).toFixed(1)+' (SPARK-OUT SEC)','#110 = '+J.sr.rpm+' (WHEEL RPM)','#111 = '+J.sr.printed+' (WHEEL RPM ON LABEL)','IF [#110 GT #111] THEN #3000 = 1 (WHEEL RPM ABOVE LABEL)','G20 G90 G94','M03 S#110','(ROTARY TABLE ON - MACHINE M-CODE)','M08','G00 Z[#100 + 0.0200]','G01 Z#104 F#116 (ROUGH)','G01 Z0 F#117 (FINISH)','G04 X#118 (SPARK-OUT)','G00 Z1.0000','M09','M05','M30','%');return L.join('\n');}
 L.push('#100 = '+f4(J.stock)+' (STOCK ABOVE FINISH)','#101 = 0.0000 (FINISH Z)','#102 = '+f4(r.df)+' (ROUGH DOWNFEED PER PASS)','#103 = '+f4(f.df)+' (FINISH DOWNFEED PER PASS)','#104 = '+f4(f.stock)+' (FINISH ALLOWANCE)','#105 = '+f.spark+' (SPARK-OUT PASSES)',
  '#120 = '+f4(J.L)+' (PART LENGTH X - CHANGE FOR A NEW PART)','#121 = '+f4(J.W)+' (PART WIDTH Y - CHANGE FOR A NEW PART)','#122 = '+f4(M.wheelW)+' (WHEEL WIDTH)','#123 = 1.0000 (OVERTRAVEL EACH END)',
  '#106 = -#123 (X LEFT)','#107 = #120 + #123 (X RIGHT)','#108 = -#122 / 2 (Y START)','#109 = #121 + #122 / 2 (Y END)','#110 = '+f4(r.cf)+' (ROUGH CROSSFEED PER STROKE)','#111 = '+f4(f.cf)+' (FINISH CROSSFEED PER STROKE)',
  '#112 = '+(r.tv*12).toFixed(1)+' (ROUGH TABLE IN/MIN)','#113 = '+(f.tv*12).toFixed(1)+' (FINISH TABLE IN/MIN)','#114 = '+J.sr.rpm+' (WHEEL RPM)','#115 = '+J.sr.printed+' (WHEEL RPM ON LABEL - DO NOT EXCEED)','IF [#114 GT #115] THEN #3000 = 1 (WHEEL RPM ABOVE LABEL)',
  'G20 G17 G90 G94','M03 S#114','(MAGNETIC CHUCK ON - CHECK)','M08',...dressVars('surf',M.wheelW),'M98 P9100 (DRESS BEFORE GRINDING)','G00 X#106 Y#108','G00 Z[#100 + 0.0200]','#1 = #100','#3 = 1');
 const mid='[#106 + #107] / 2 + #3 * [#107 - #106] / 2';const layer=(dv,tg,cf,fd,lab)=>['('+lab+')','WHILE [#1 GT '+tg+' + 0.00001] DO1','  #1 = #1 - '+dv,'  IF [#1 LT '+tg+'] THEN #1 = '+tg,'  G01 Z#1 F2.','  #6 = #108','  WHILE [#6 LE #109] DO2','    #4 = '+mid,'    G01 X#4 F'+fd,'    #3 = -#3','    #6 = #6 + '+cf,'    G01 Y#6 F'+fd,'  END2','  G00 Y#108','END1'];
 L.push(...layer('#102','[#101 + #104]','#110','#112','ROUGH'),'G00 Z[#1 + 0.5000]','M98 P9100 (DRESS BEFORE FINISH)','G00 X#106 Y#108','G00 Z[#1 + 0.0200]',...layer('#103','#101','#111','#113','FINISH'),'(SPARK-OUT)','#5 = 0','WHILE [#5 LT #105] DO1','  #6 = #108','  WHILE [#6 LE #109] DO2','    #4 = '+mid,'    G01 X#4 F#113','    #3 = -#3','    #6 = #6 + #111','    G01 Y#6 F#113','  END2','  G00 Y#108','  #5 = #5 + 1','END1','G00 Z1.0000','M09','M05','(DEMAGNETIZE THE PART)','M30',...dressSub('surf',M.wheelW),'%');return L.join('\n');}
/* ---------- cylindrical grinding ---------- */
function CY0(){if(mach().vertical){S.vcyl={zones:[{side:'id',dia:6,z0:-0.5,z1:-3.5},{side:'od',dia:9,z0:-0.5,z1:-3.5}],len:4,maxD:10,stockOD:0.012,stockID:0.010,ra:16,hrc:'',label:0,...(S.vcyl||{})};return S.vcyl;}S.cyl={zones:[{side:'od',dia:1.0,z0:-0.5,z1:-2.5}],len:4,maxD:1.25,stockOD:0.012,stockID:0.010,ra:16,hrc:'',label:0,...(S.cyl||{})};return S.cyl;}
function cylBuild(){const c=CY0(),M=mach(),m=mat(),vi=LANG==='vi',p=C.mprops(m),hrc=c.hrc!==''?+c.hrc:(HARD_DEF[m.id]||0),hard=hrc>=45,u=(SPEC_E[p.group]||15)*(hard?1.3:1);const rank=wheelRank(m,hrc,'h',c.ra);const wk=c.wheel&&GW[c.wheel]?c.wheel:rank[0].k,wh=GW[wk],sup=/CBN|D91/.test(wk);
 const ops=[],checks=[];const ok=(n,c_,d)=>checks.push({n,c:c_,d});const idf=c.zones.filter(z=>z.side==='id');
 for(const z of c.zones){if(z.side==='id'&&!M.idRpm){ok(vi?'Trục mài lỗ':'ID spindle',false,vi?'máy không có trục mài lỗ':'no ID spindle');continue;}
  const d=+z.dia,Lf=Math.abs(z.z0-z.z1),id=z.side==='id';const stock=id?c.stockID:c.stockOD,allow=c.ra<=8?0.0015:0.002,spark={32:2,16:3,8:4,4:5}[[32,16,8,4].reduce((a,b)=>Math.abs(b-c.ra)<Math.abs(a-c.ra)?b:a)];
  const wd=id?(+c.wdID>0?+c.wdID:+Math.min(M.idWheelMax||1,d*0.75).toFixed(3)):(+c.wdOD>0?+c.wdOD:M.wheelD);let W=id?(+c.wwID>0?+c.wwID:+Math.min(Lf*0.6,wd*0.8,1).toFixed(3)):(+c.wwOD>0?+c.wwOD:M.wheelW);if(id&&wd>=d*0.95)ok(vi?'Ø đá mài lỗ':'ID wheel Ø',false,vi?`đá Ø${wd} quá lớn cho lỗ Ø${d} (nên ≤ ${f4(d*0.8)})`:`Ø${wd} wheel too big for a Ø${d} bore (keep ≤ ${f4(d*0.8)})`);const sp=id?M.idRpm:M.rpmMax;const sr=safeRpm(wd,id?6000:Math.min(6000,wh[2]),wh[2],+c.label||0,sp);
  const vwR=id?150:(hard?70:100),vwF=(id?100:(hard?50:70))*(c.ra<=8?0.8:1);const wrR=Math.min(M.workRpm,vwR*12/(Math.PI*d)),wrF=Math.min(M.workRpm,vwF*12/(Math.PI*d));
  let infR=(sup?0.0008:hard?0.001:0.002)*(id?0.75:1);const infF=c.ra<=8?0.0002:0.0003,trR=(hard?W/3:W/2)*(id?0.8:1),trF=c.ra<=8?W/8:W/5;
  const mrrOf=()=>Math.PI*d*(infR/2)*trR*wrR;const adj=[];while(mrrOf()*u>0.8*M.hp&&infR>0.0002){infR=+(infR*0.8).toFixed(5);adj.push('infeed → '+infR);}
  const meth=c.method||'auto',tpr=(+z.dia2>0&&z.side!=='face'&&Lf>0)?(+z.dia2-d)/(z.z1-z.z0):0,plunge=!id&&z.side!=='face'&&!tpr&&(meth==='plunge'||(meth==='auto'&&Lf<=W*0.9));if(plunge&&Lf<=W*0.9&&W>Lf-0.02)W=+Math.max(Lf-0.02,0.05).toFixed(4);
  const steps=[`${vi?'Đá':'Wheel'} ${wk} Ø${wd} × ${W}`,`Wheel RPM = SFPM × 12 / (π × ${wd}) = ${sr.want}${sr.capped?' → '+sr.cap+(vi?' (giới hạn)':' (capped)'):''}`,`Work RPM = ${vwR} SFM × 12 / (π × ${f4(d)}) = ${Math.round(wrR)} (q = ${Math.round(sr.sfpm/Math.max(Math.PI*d*wrR/12,1))})`];
  const zc=(+z.z0+ +z.z1)/2,start=id?d-stock:d+stock;const base={zone:z,side:z.side,dia:d,z0:Math.max(z.z0,z.z1),z1:Math.min(z.z0,z.z1),wd,W,rpm:sr.rpm,printed:sr.printed,allow,start,tp:tpr,zref:+z.z0,dia2:+z.dia2||0,gauge:c.gauge==='on'};
  if(z.side==='face'){const d2=+z.dia2>0?+z.dia2:d*0.7,stk=Math.max(0.001,c.stockOD/2),fa=0.0006,prR=(hard?0.003:0.006)*(sup?0.7:1),prF=0.0006,revs=spark+2,dwell=+(revs*60/wrF).toFixed(2),xw=+(d2+0.006).toFixed(4);
   steps.push(vi?`Mài mặt vai ở Z${f4(z.z0)}: Ø${f4(d)} → Ø${f4(d2)} bằng mặt bên của đá`:`Shoulder face at Z${f4(z.z0)}: Ø${f4(d)} down to Ø${f4(d2)} with the side of the wheel`,vi?`Đá đứng trên Ø nhỏ X${f4(xw)} (cách .003), ăn Z vào ${f4(stk)}: thô ${f4(prR)} in/ph, tinh ${f4(prF)} in/ph, spark-out ${dwell} s`:`Wheel rides X${f4(xw)} over the small Ø (.003 clear), feeds Z ${f4(stk)}: rough ${f4(prR)} in/min, finish ${f4(prF)} in/min, spark-out ${dwell} s`,vi?'Sửa mặt bên đá lõm (chừa gờ hẹp ~.060) để không cháy mặt':'Dress the wheel side relieved (narrow ~.060 land) so the face does not burn');
   ops.push({...base,kind:'face',mode:'face',face:+z.z0,dia2:d2,xw,stk,fa,prR,prF,dwell,workR:Math.round(wrR),hp:prR*Math.PI*(d*d-d2*d2)/4*u,time:(stk-fa)/prR+fa/prF+dwell/60+0.1,steps});continue;}
  if(tpr)steps.push((vi?'Côn: Ø':'Taper: Ø')+f4(d)+' @ Z'+f4(z.z0)+' → Ø'+f4(+z.dia2)+' @ Z'+f4(z.z1)+' ('+(vi?'độ côn':'slope')+' '+f4(Math.abs(tpr))+(vi?' trên Ø mỗi inch, X và Z chạy cùng lúc)':' on Ø per inch, X and Z move together)'));
  ops.push({...base,kind:'dress',time:0.8,steps:[vi?'Sửa đá bằng kim cương 1 điểm: 0.0005 thô / 0.0002 tinh':'Single-point diamond: 0.0005 rough / 0.0002 finish']});
  if(plunge){const prR=(hard?0.004:0.008)*(sup?0.7:1),prF=0.0008,revs=spark+2,dwell=+(revs*60/wrF).toFixed(2);steps.push(`${vi?'Ăn thẳng (plunge)':'Plunge'}: ${f4(Lf)} ≤ ${vi?'bề rộng đá':'wheel'} ${W} → ${f4(prR)} in/min`);
   // long zone: several plunges from the Z1 end toward Z0, each one overlapping the last by 25 % of the wheel
   const zLo=Math.min(z.z0,z.z1)+W/2,zHi=Math.max(z.z0,z.z1)+0.05-W/2,nP=zHi>zLo+1e-6?Math.ceil((zHi-zLo)/(0.75*W))+1:1,stepP=nP>1?(zHi-zLo)/(nP-1):0;const zcs=nP>1?Array.from({length:nP},(_,i)=>zLo+i*stepP):[zc];const ev=Math.max(1,+DR0().every||4);
   if(nP>1)steps.push(`${vi?'Ăn thẳng nhiều lần':'Multi-plunge'}: ${nP} × ${vi?'bước':'step'} ${f4(stepP)} (${vi?'chồng':'overlap'} ${Math.round((1-stepP/W)*100)}%), ${vi?'mặt trái đá ở Z1':'wheel left face on Z1'} ${f4(zLo-W/2)}, ${vi?'mặt phải đá tới Z0 + .050':'right face to Z0 + .050'} ${f4(zHi+W/2)}, ${vi?'sửa đá sau mỗi':'dress every'} ${ev}`);
   ops.push({...base,kind:'plunge',mode:'plunge',prR,prF,dwell,zc,zcs,stepP,dressEvery:ev,workR:Math.round(wrR),hp:prR/2*Math.PI*d*Math.min(Lf,W)*u,time:nP*((stock-allow)/prR+allow/prF+dwell/60+0.05)+Math.floor(nP/ev)*0.8,steps});continue;}
  const over=W/3,stroke=Math.max(Lf-W+2*over,W*0.25),tR=trR*wrR,tF=trF*wrF,pR=Math.max(1,Math.ceil((stock-allow)/infR)),pF=Math.max(1,Math.ceil(allow/infF));
  steps.push(`Traverse = ${f4(trR)} in/rev × ${Math.round(wrR)} rpm = ${tR.toFixed(1)} ipm`,`Infeed ${f4(infR)} × ${pR} ${vi?'lượt':'passes'} (${vi?'chừa':'leave'} ${f4(allow)})`,`MRR = ${mrrOf().toFixed(4)} in³/min → ${(mrrOf()*u).toFixed(2)} hp`);if(adj.length)steps.push('Auto-adjust: '+adj.slice(-2).join(', '));
  const za=base.z0-W/2+over,zb=base.z1+W/2-over;
  ops.push({...base,kind:'traverse',mode:'traverse',infR,infF,tR,tF,pR,pF,spark,za:za<zb?zc:za,zb:za<zb?zc:zb,workR:Math.round(wrR),workF:Math.round(wrF),hp:mrrOf()*u,time:pR*stroke/tR+(pF+spark)*stroke/tF,steps});}
 ok(vi?'Vừa máy':'Part fits',c.maxD<=M.maxOD&&c.len<=M.maxLen,`Ø${c.maxD} × ${c.len} / Ø${M.maxOD} × ${M.maxLen}`);
 if(M.centerH)ok(vi?'Chiều cao tâm':'Center height',c.maxD/2<=M.centerH-0.1,`${(c.maxD/2).toFixed(2)} / ${M.centerH}`);
 if(M.maxWt){const wt=Math.PI*c.maxD**2/4*c.len*(p.group==='aluminum'?0.098:0.284);ok(vi?'Khối lượng':'Weight',wt<=M.maxWt,`${wt.toFixed(1)} / ${M.maxWt} lb`);}
 for(const o of ops.filter(o=>o.side==='id'&&o.kind!=='dress')){const dep=Math.abs(o.z1);ok('ID reach',dep<=(M.idReach||9),`${dep.toFixed(2)} / ${M.idReach}`);}
 const hpMax=Math.max(0,...ops.map(o=>o.hp||0));ok(vi?'Công suất':'Spindle power',hpMax<=0.8*M.hp,`${hpMax.toFixed(2)} / ${(0.8*M.hp).toFixed(1)} hp`);
 const hold=idf.length?(vi?'Mâm cặp 3 chấu (mài lỗ)':'3-jaw chuck (ID grinding)'):(vi?'Hai mũi tâm + tốc kẹp':'Between centers + drive dog');
 const J={M,m,hrc,wk,wh,ops,checks,hold,time:ops.reduce((s,o)=>s+(o.time||0),0),c,rank,auto:!(c.wheel&&GW[c.wheel])};J.gcode=cylGcode(J);return J;}
function cylGcode(J){const M=J.M,c=J.c,L=[],xc=f4(Math.max(c.maxD+0.5,1.5)),ctr=J.ops.some(o=>o.side==='id')?'WHEEL CLEAR OF THE PART':'WHEEL CLEAR OF THE CENTERS';let n=10;const ln=s=>{L.push('N'+n+' '+s);n+=10;};
 L.push('%','O2000 ('+(S.hdr.name||'PART').toUpperCase().slice(0,16)+' - '+M.name.toUpperCase().replace(/[()]/g,'').slice(0,28)+')','(MINI CAM BY RYAN NGUYEN - FANUC MACRO B GRIND)','(CHECK WORKHEAD AND GAUGE M-CODES FOR YOUR MACHINE)','(X IS DIAMETER, Z0 AT THE FRONT FACE)','(PART D'+f4(c.maxD)+' MAX X '+f4(c.len)+' LONG)','(WORKHOLDING '+(J.ops.some(o=>o.side==='id')?'3-JAW CHUCK':'CENTERS + DRIVE DOG')+')');
 L.push('(DRESSER)',...dressVars('cyl',J.ops.find(o=>o.kind!=='dress')?.W||M.wheelW,M));ln('G18 G90 G94 G20 G40');ln('G00 X'+xc+' ('+ctr+')');ln('M08');
 let k=0;for(const o of J.ops){if(o.kind==='dress')continue;const od=o.side==='od',B=100+20*(k++);const V=i=>'#'+(B+i);const vv=(i,val,c)=>L.push(V(i)+' = '+val+' ('+c.replace(/[()]/g,'')+')');
  L.push('('+o.side.toUpperCase()+' D'+f4(o.dia)+' - WHEEL '+J.wk+' D'+o.wd+' W'+o.W+' - CHANGE #'+B+'-#'+(B+13)+' AT THE MACHINE)');
  vv(0,f4(o.dia),'FINISH DIAMETER');vv(2,f4(o.allow),'FINISH ALLOWANCE ON DIA');vv(10,Math.min(o.rpm,o.printed),'WHEEL RPM');vv(11,o.printed,'WHEEL RPM ON LABEL - DO NOT EXCEED');
  if(o.mode==='face'){vv(1,f4(o.xw),'WHEEL X - JUST ABOVE THE SMALL DIAMETER');vv(3,f4(o.stk),'STOCK ON THE FACE');vv(4,f4(o.fa),'FINISH ALLOWANCE ON THE FACE');vv(5,f4(o.prR),'ROUGH Z FEED IN/MIN');vv(6,f4(o.prF),'FINISH Z FEED IN/MIN');vv(7,f4(o.face),'SHOULDER FACE Z');vv(12,o.dwell.toFixed(2),'SPARK-OUT DWELL SEC');vv(13,f4(o.W/2),'HALF THE WHEEL WIDTH - WHEEL CENTER TO LEFT FACE');}
  else if(o.mode==='plunge'){vv(5,f4(o.prR),'ROUGH PLUNGE IN/MIN');vv(6,f4(o.prF),'FINISH PLUNGE IN/MIN');vv(12,o.dwell.toFixed(2),'SPARK-OUT DWELL SEC');const zs=o.zcs||[o.zc];vv(13,f4(zs[0]),'FIRST WHEEL CENTER Z - LEFT FACE OF THE WHEEL ON Z1');vv(14,f4(zs[zs.length-1]),'LAST WHEEL CENTER Z - RIGHT FACE AT Z0 + .050 OVERLAP');vv(15,f4(o.stepP||0),'PLUNGE STEP (WHEEL - 25 PCT OVERLAP)');vv(16,o.dressEvery||4,'DRESS AFTER EVERY N PLUNGES');}
  else{vv(1,f4(o.start),'START DIAMETER (WITH STOCK)');vv(3,f4(o.infR),'ROUGH INFEED PER PASS ON DIA');vv(4,f4(o.infF),'FINISH INFEED PER PASS ON DIA');vv(5,o.tR.toFixed(2),'ROUGH TRAVERSE IN/MIN');vv(6,o.tF.toFixed(2),'FINISH TRAVERSE IN/MIN');vv(7,f4(o.za),'Z END 1');vv(8,f4(o.zb),'Z END 2');vv(9,o.spark,'SPARK-OUT PASSES');if(o.tp){vv(17,f4(o.tp),'TAPER - CHANGE OF DIA PER INCH OF Z');vv(18,f4(o.zref),'Z WHERE THE FINISH DIAMETER IS MEASURED');}}
  L.push('IF ['+V(10)+' GT '+V(11)+'] THEN #3000 = 1 (WHEEL RPM ABOVE LABEL)');ln('M03 S'+V(10));L.push('(WORKHEAD ON AT '+o.workR+' RPM - MACHINE M-CODE)');ln('G00 X'+xc);ln('M98 P9100 (DRESS BEFORE GRINDING)');
  if(o.mode==='face'){const zc_=e=>'['+V(7)+' + '+V(13)+(e?' + '+e:'')+']';ln('G00 Z'+zc_(V(3)+' + 0.03')+' (WHEEL LEFT FACE CLEAR OF THE SHOULDER)');ln('G00 X'+V(1)+' (WHEEL OVER THE SMALL DIAMETER)');ln('G01 Z'+zc_(V(4))+' F'+V(5)+' (ROUGH INTO THE SHOULDER FACE)');ln('G01 Z'+zc_()+' F'+V(6)+' (FINISH TO THE FACE)');ln('G04 X'+V(12)+' (SPARK-OUT)');ln('G00 Z'+zc_('0.03'));ln('G00 X'+xc+' (WHEEL BACK OFF THE PART)');continue;}
  if(o.mode==='plunge'){ln('G00 X'+xc);
   L.push('(ROUGH PLUNGES - FROM Z1 TOWARD Z0, DRESS EVERY '+V(16)+')','#10 = '+V(13)+' (WHEEL CENTER Z)','#11 = 0 (PLUNGES SINCE DRESS)','WHILE [#10 LE '+V(14)+' + 0.0001] DO1','  G00 Z#10','  G00 X['+V(0)+' + '+V(2)+' + 0.03]','  G01 X['+V(0)+' + '+V(2)+'] F'+V(5),'  G00 X['+V(0)+' + '+V(2)+' + 0.03]','  #11 = #11 + 1','  IF [#11 LT '+V(16)+'] GOTO'+(900+k),'  G00 X'+xc,'  M98 P9100 (DRESS)','  #11 = 0','  N'+(900+k),'  #10 = #10 + '+V(15),'  IF ['+V(15)+' EQ 0] THEN #10 = '+V(14)+' + 1.','END1');
   ln('G00 X'+xc);ln('M98 P9100 (DRESS BEFORE FINISH)');
   L.push('(FINISH PLUNGES + SPARK-OUT)','#10 = '+V(13),'WHILE [#10 LE '+V(14)+' + 0.0001] DO1','  G00 Z#10','  G00 X['+V(0)+' + '+V(2)+' + 0.01]',...(o.gauge?['  M50 (GAUGE HEAD IN - CHECK M-CODE)','  G31 X['+V(0)+' - 0.0010] F'+V(6)+' (SKIP WHEN THE GAUGE GIVES THE SIZE SIGNAL)']:['  G01 X'+V(0)+' F'+V(6)]),'  G04 X'+V(12),...(o.gauge?['  M51 (GAUGE HEAD OUT)']:[]),'  G00 X['+V(0)+' + 0.03]','  #10 = #10 + '+V(15),'  IF ['+V(15)+' EQ 0] THEN #10 = '+V(14)+' + 1.','END1');
   ln('G00 X'+xc+' (WHEEL BACK OFF THE PART)');continue;}
  const tp=!!o.tp,XZ=zv=>tp?'[#1 + ['+zv+' - '+V(18)+'] * '+V(17)+']':'#1',ZM=f=>'  G01 '+(tp?'X'+XZ('#3')+' ':'')+'Z#3 F'+f;
  if(od){ln('G00 X'+xc);ln('G00 Z'+V(7));ln('G00 X['+V(1)+(tp?' + ['+V(7)+' - '+V(18)+'] * '+V(17):'')+' + 0.02]');}else{ln('G00 Z'+f4(o.W/2+0.1)+' (WHEEL CLEAR OF THE FACE)');ln('G00 X'+f4(o.wd)+' (WHEEL ON THE BORE CENTER)');ln('G01 Z'+V(7)+' F'+V(5));ln('G00 X['+V(1)+' - 0.02]');}
  const GT=od?'GT':'LT',LT=od?'LT':'GT',SG=od?'-':'+',TG=x=>'['+V(0)+(od?' + ':' - ')+x+']';
  L.push('#1 = '+V(1)+' (CURRENT DIA'+(tp?' AT Z '+V(18):'')+')','#2 = 1 (DIRECTION)','#4 = '+V(7)+' (CURRENT Z)');
  for(const[lab,tgt,inf,fd]of[['ROUGH',TG(V(2)),V(3),V(5)],['FINISH',o.gauge?TG('2 * '+V(4)):V(0),V(4),V(6)]]){if(lab==='FINISH'){if(od)L.push('G00 X'+xc,'M98 P9100 (DRESS BEFORE FINISH)','G00 Z'+V(7),'#2 = 1','#4 = '+V(7),'G00 X['+XZ(V(7))+' + 0.02]');else L.push('G00 X'+f4(o.wd),'G00 Z'+f4(o.W/2+0.3),'M98 P9100 (DRESS BEFORE FINISH)','G00 X'+f4(o.wd),'G01 Z'+V(7)+' F'+V(5),'#2 = 1','#4 = '+V(7),'G00 X['+XZ(V(7))+' - 0.02]');}L.push('('+lab+')','WHILE [#1 '+GT+' '+tgt+' '+(od?'+':'-')+' 0.00001] DO1','  #1 = #1 '+SG+' '+inf,'  IF [#1 '+LT+' '+tgt+'] THEN #1 = '+tgt,'  G01 X'+XZ('#4')+' F['+fd+' * 0.2]','  #3 = '+V(7),'  IF [#2 EQ 1] THEN #3 = '+V(8),ZM(fd),'  #4 = #3','  #2 = -#2','END1');}
  if(o.gauge)L.push('(IN-PROCESS GAUGE - LAST '+(od?'':'')+'BIT TO SIZE ON THE GAUGE SIGNAL)','M50 (GAUGE HEAD IN - CHECK M-CODE)','G04 X0.5','#6 = 0','WHILE [#1000 EQ 0] DO2 (#1000 = GAUGE SIZE INPUT - CHECK YOUR WIRING)','  #1 = #1 '+SG+' 0.0001','  G01 X'+XZ('#4')+' F['+V(6)+' * 0.2]','  #3 = '+V(7),'  IF [#2 EQ 1] THEN #3 = '+V(8),ZM(V(6)),'  #4 = #3','  #2 = -#2','  #6 = #6 + 1','  IF [#6 GT 40] THEN #3000 = 2 (NO GAUGE SIZE SIGNAL - CHECK THE GAUGE)','END2','M51 (GAUGE HEAD OUT)');
  L.push('(SPARK-OUT)','#5 = 0','WHILE [#5 LT '+V(9)+'] DO1','  #3 = '+V(7),'  IF [#2 EQ 1] THEN #3 = '+V(8),ZM(V(6)),'  #4 = #3','  #2 = -#2','  #5 = #5 + 1','END1');
  if(od)ln('G00 X'+xc);else{ln('G00 X'+f4(o.wd));ln('G00 Z'+f4(o.W/2+0.3));}}
 ln('M09');ln('M05');ln('M30');L.push(...dressSub('cyl'),'%');return L.filter(x=>x!=='').join('\n');}
