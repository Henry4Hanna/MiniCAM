/* MINI CAM by Ryan Nguyen — app part 2 of 8: operation list, G-code view, toolpath view, OP2 rest stock.
   The parts load in order from index.html and share one global scope. */
function passTxt(o){const tot=Math.abs(o.zTop-o.zBot);const n=Math.max(1,Math.ceil(tot/Math.max(o.doc,1e-4)-1e-6));return n+' '+t('passes')+' × '+fl(tot/n,3);}

/* ================= OP2 knows what OP1 cut: air-cutting per op and the depth that still has stock ================= */
let O2R=null;
function op2Rest(){const C1=carryOP1();if(!C1)return null;if(SU()!=='op2')return null;const sr=stockRect(),nx=C1.nx,ny=C1.ny,res=(sr[2]-sr[0])/Math.max(1,nx-1),top=op2Left(),part=S.stock.part;
 // material column in the OP2 frame: from colBot (bottom) up to `top`; empty where OP1 cut through
 const colBot=(i,j)=>{if(i<0||j<0||i>=nx||j>=ny)return null;const v=C1.h[(ny-1-j)*nx+i];return v>C1.bot+0.005?-(v+part):null;};
 const R=new Map();
 S.ops.forEach((o,oi)=>{if(!o.on||opSU(o)!=='op2')return;const tl=toolById(o.tool);if(!tl)return;const r=tl.dia/2,segs=SEGS.filter(q=>q[9]===oi&&q[6]!==0);if(!segs.length)return;
  let n=0,eng=0,zNeed=1e9,lenAir=0,lenAll=0;const ring=[[0,0]].concat(Array.from({length:8},(_,k)=>[Math.cos(k*Math.PI/4)*r*0.9,Math.sin(k*Math.PI/4)*r*0.9]));
  for(const q of segs){const L=Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2]),m=Math.max(1,Math.ceil(L/(res*1.5)));let segEng=0;
   for(let k=0;k<=m;k++){const u=k/m,x=q[0]+(q[3]-q[0])*u,y=q[1]+(q[4]-q[1])*u,z=q[2]+(q[5]-q[2])*u;n++;if(z>=top-1e-4)continue;let hit=false;
    for(const[dx,dy]of ring){const i=Math.round((x+dx-sr[0])/res),j=Math.round((y+dy-sr[1])/res),cb=colBot(i,j);if(cb==null)continue;hit=true;if(cb<zNeed)zNeed=cb;}
    if(hit){eng++;segEng++;}}
   lenAll+=L;if(!segEng)lenAir+=L;}
  const air=n?1-eng/n:0,deep=['pocket','contour','adaptive','slot','rest','circ'].includes(o.type)&&zNeed<1e8&&(+o.zBot)<zNeed-0.02?+(zNeed-0.01).toFixed(4):null;
  R.set(oi,{air,lenAir,lenAll,zNeed:zNeed<1e8?zNeed:null,deep,feed:o.feed||tl.feed||20});});
 return R;}
function op2RestHTML(){if(SU()!=='op2'||!S.ops.some(o=>o.on&&opSU(o)==='op2'))return'';const vi=LANG==='vi';
 let body='';if(O2R&&O2R.key===SEGS.length+':'+S.ops.length){const rows=[];for(const[oi,r]of O2R.r){const o=S.ops[oi];if(!o)continue;const pct=Math.round(r.air*100),bad=pct>=95,save=r.lenAir/Math.max(1,r.feed)*60;
   rows.push(`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;padding:6px 0;border-top:1px solid var(--line,#8883)"><b>${oi+1} ${esc(opLabel(o.type,o))}</b><span class="chip" style="${pct>40?'background:#d93a3a22':''}">${vi?'Cắt gió':'Air'} ${pct}%</span>${r.deep!=null?`<span>${vi?'Đáy':'Bottom'} ${fl(o.zBot,3)} → ${fl(r.deep,3)}</span><button class="btn sm" data-o2r="deep" data-i="${oi}">${vi?'Nâng đáy':'Raise bottom'}</button>`:''}${bad?`<button class="btn sm" data-o2r="off" data-i="${oi}">${vi?'Tắt bước này':'Turn this op off'}</button>`:''}${save>5?`<span class="sub" style="font-size:12px">≈ ${fmtSec(save)} ${vi?'chạy trong không khí':'in the air'}</span>`:''}</div>`);}
  body=rows.join('')||`<p class="sub" style="font-size:13px;margin:6px 0 0">${vi?'Các bước OP2 đều cắt vào phôi.':'All OP2 ops cut stock.'}</p>`;}
 return`<div class="card" style="--cc:#8b4fd6;margin-bottom:10px;padding:10px 12px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:13.5px">${vi?'Phôi còn lại sau OP1':'Stock left after OP1'}</b><button class="btn sm" data-o2r="run" style="margin-left:auto">${O2R?(vi?'Phân tích lại':'Analyse again'):(vi?'Phân tích':'Analyse')}</button></div><p class="sub" style="font-size:12.5px;margin:4px 0 0">${vi?'Chạy OP1, lật phôi, rồi xem mỗi bước OP2 còn cắt vào đâu: phần cắt gió, đáy có thể nâng, bước thừa.':'Runs OP1, flips the stock and checks where each OP2 op still meets material: air cutting, a bottom that can come up, ops that are not needed.'}</p>${body}</div>`;}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-o2r]');if(!b)return;const a=b.dataset.o2r,vi=LANG==='vi';
 if(a==='run'){toast(vi?'Đang chạy OP1 và so phôi…':'Running OP1 and comparing stock…');await new Promise(r=>setTimeout(r,40));CARRY=null;const r=op2Rest();SIMSTATE.dirty=true;if(!r){toast(vi?'Không phân tích được':'Could not analyse');return;}O2R={key:SEGS.length+':'+S.ops.length,r};render();return;}
 const o=S.ops[+b.dataset.i],r=O2R&&O2R.r.get(+b.dataset.i);if(!o||!r)return;undoNow&&undoNow();
 if(a==='deep'&&r.deep!=null){o.zBot=r.deep;o.auto=false;}if(a==='off')o.on=false;buildProgram();const rr=op2Rest();O2R=rr?{key:SEGS.length+':'+S.ops.length,r:rr}:null;render();toast(vi?'Đã sửa bước '+(+b.dataset.i+1):'Updated op '+(+b.dataset.i+1));});
function opTabs(){const vi=LANG==='vi',has2=S.ops.some(o=>opSU(o)==='op2'),L=op2Left(),n1=S.ops.filter(o=>opSU(o)==='op1'&&o.on).length,n2=S.ops.filter(o=>opSU(o)==='op2'&&o.on).length;
 return`<div class="seg" style="display:flex;margin-bottom:10px"><button class="${SU()==='op1'?'on':''}" data-su="op1" style="flex:1">OP1 · ${vi?'Mặt trên':'Top side'} (${n1})</button><button class="${SU()==='op2'?'on':''}" data-su="op2" style="flex:1">OP2 · ${vi?'Lật mặt':'Flip side'} (${n2})</button></div>
 ${SU()==='op2'?`<div class="warn" style="margin-bottom:10px;background:color-mix(in srgb,#8b4fd6 12%,transparent);font-size:13.5px;line-height:1.5"><b>${vi?'OP2 — lật chi tiết':'OP2 — flip the part'}</b><br>${vi?`1. Lật chi tiết 180° quanh trục X (mặt trên xuống dưới).<br>2. Kẹp vào 2 cạnh đã phay ở OP1 (hàm mềm hoặc kẹp trên thanh kê), mặt đã phay áp xuống thanh kê.<br>3. Đặt Z0 = mặt đáy hoàn thiện: chạm mặt trên hiện tại rồi trừ ${fl(L,3)} ${ulab()} (phần kẹp còn dư).<br>4. X0 Y0 = ${(ZN[ZFLIP[S.zero]||S.zero]||ZN.ll)[1]} (góc đổi chỗ vì đã lật). Chương trình O1002, gốc G55.`:`1. Flip the part 180° about X (top face down).<br>2. Grip the two sides finished in OP1 (soft jaws or on parallels), finished face down.<br>3. Set Z0 = finished bottom: touch the current top and subtract ${fl(L,3)} ${ulab()} (leftover grip).<br>4. X0 Y0 = ${(ZN[ZFLIP[S.zero]||S.zero]||ZN.ll)[0].toLowerCase()} (corner moves after the flip). Program O1002, offset G55.`}</div>`:''}
 ${op2RestHTML()}
 ${SU()==='op2'&&!has2?`<p class="sub" style="font-size:13.5px">${L<0.005?(vi?'Không còn phần dư dưới đáy — không cần OP2. Tăng "Phôi Z" hoặc phần kẹp để có OP2.':'No stock left under the part — OP2 not needed.'):(vi?'Chưa có bước OP2. Bấm Tự lập trình hoặc thêm bước.':'No OP2 ops yet. Tap Auto program or add one.')}</p>`:''}
 ${SU()==='op1'&&has2?`<p class="sub" style="font-size:13px;margin:0 0 8px">${vi?`Sau OP1 còn ${fl(L,3)} ${ulab()} phần kẹp dưới đáy → OP2 lật mặt phay đi.`:`After OP1, ${fl(L,3)} ${ulab()} of grip stock remains under the part → OP2 flips and faces it off.`}</p>`:''}`;}
function renderOps(){
 const el=$('#ops');if(!el)return;
 el.innerHTML=opTabs()+S.ops.map((o,i)=>opSU(o)!==SU()?'':opHTML(o,i)).join('')||`<p class="sub">—</p>`;opTabify(el);
}
function opHTML(o,i,force){const tl=toolById(o.tool),f=featById(o.feat),open=force||OPEN.has(o.id);const col=OPCOL[i%OPCOL.length];
  const lenF=(k,v)=>inp(k,fl(v),`data-op="${o.id}" data-k="${k}" data-u="L"`),feedF=(k,v)=>`<label class="f">${esc(t(k))} (${flab()})<input inputmode="decimal" data-op="${o.id}" data-k="${k}" data-u="F" value="${ffd(v)}"></label>`;
  const isMill=['face','adaptive','pocket','contour','slot','circ','surfRough','wrap','rest','flute'].includes(o.type);
  return`<div class="op ${o.on?'':'off'} ${open?'open':''}" data-id="${o.id}">
  <div class="oph" data-tog="${o.id}">${opIcon(o.type,col,i+1)}<span class="opt"><b>${esc(opLabel(o.type,o))}${o.a!=null?' · A'+o.a+'°':''}${o.b!=null?' · B'+o.b+'°':''}${o.c!=null?' · C'+o.c+'°':''}${o.cycle?' · '+o.cycle:''}</b><span>${esc(featLabel(f))} · T${tl?tl.num:'?'} ${esc(tl?tl.desc:'')} · <b>${o.rpm} rpm · F${ffd(o.feed)}${isMill&&o.type!=='face'?' · '+passTxt(o):''}${o.type==='contour'&&(o.leave||0)>0?' · +'+fl(o.leave,3):''}</b></span></span>
  <label class="sw"><input type="checkbox" data-on="${o.id}" ${o.on?'checked':''}><i></i></label></div>
  <div class="opb">${window.OPSREF&&OPSREF.OPS.some(x=>x.id===o.type)?`<button class="btn sm" data-oref="${o.type}" style="margin-bottom:8px">${ico('help')} ${LANG==='vi'?'Giải thích nguyên công này':'About this operation'}</button>`:''}<div class="fields">
   <label class="f">${t('type')}<select data-op="${o.id}" data-k="type">${OPTYPES.map(x=>`<option value="${x}" ${x===o.type?'selected':''}>${esc(opLabel(x))}</option>`).join('')}</select></label>
   ${o.type==='face'||o.type==='engrave'?'':`<label class="f">${t('feature')}<select data-op="${o.id}" data-k="feat">${S.feats.map(x=>`<option value="${x.id}" ${x.id===o.feat?'selected':''}>${esc(featLabel(x))}</option>`).join('')}</select></label>`}
   <label class="f">${t('tool')}<select data-op="${o.id}" data-k="tool">${S.tools.map(x=>`<option value="${x.id}" ${x.id===o.tool?'selected':''}>T${x.num} ${esc(x.desc)}</option>`).join('')}</select></label>
   ${lenF('zTop',o.zTop)}${o.type==='chamfer'?lenF('chamferSz',o.chamfer):o.type==='radius'?'':lenF('zBot',o.zBot)}
   ${isMill?lenF('doc',o.doc):''}${isMill&&o.type!=='contour'?lenF('woc',o.woc):''}${['adaptive','pocket','contour','circ'].includes(o.type)?lenF('leave',o.leave):''}
   ${o.type==='slot'?lenF('width',o.width||0):''}${o.type==='engrave'?`<label class="f">${t('engText')}<input data-op="${o.id}" data-k="text" data-u="S" value="${esc(o.text||'')}"></label>`+lenF('engH',o.th||0.2).replace('data-k="engH"','data-k="th"')+lenF('engX',o.x0||0).replace('data-k="engX"','data-k="x0"')+lenF('engY',o.y0||0).replace('data-k="engY"','data-k="y0"')+inp('engAng',o.ang||0,`data-op="${o.id}" data-k="ang" data-u="N"`):''}
   ${['drill','spot','bore'].includes(o.type)?`<label class="f">${t('cycle')}<select data-op="${o.id}" data-k="cycle" data-u="S">${({drill:[['','Auto'],['G81','G81 drill'],['G82','G82 dwell'],['G83','G83 peck'],['G73','G73 chip-break']],spot:[['G81','G81'],['G82','G82 dwell']],bore:[['G85','G85 feed out'],['G86','G86 stop+rapid']]})[o.type].map(([v,l])=>`<option value="${v}" ${(o.cycle||'')===v?'selected':''}>${l}</option>`).join('')}</select></label>`:''}
   ${o.type==='drill'&&(!o.cycle||o.cycle==='G83'||o.cycle==='G73')?lenF('peck',o.peck):''}${['G82','G86'].includes(o.cycle)?inp('dwell',o.dwell??0.2,`data-op="${o.id}" data-k="dwell" data-u="N"`):''}
   ${o.type==='contour'?inp('rings',o.rings||1,`data-op="${o.id}" data-k="rings" data-u="N"`)+((o.rings||1)>1?lenF('woc',o.woc):''):''}
   ${o.type==='thread'?thrSizeSel(o)+lenF('pitchK',o.pitch||(tl&&tl.pitch)||0.05).replace('data-k="pitchK"','data-k="pitch"')+lenF('majorK',o.major||((f&&f.dia)||0.25)+0.04).replace('data-k="majorK"','data-k="major"')+`<label class="f">${t('passesK')}<input inputmode="numeric" data-op="${o.id}" data-k="passes" data-u="N" value="${o.passes||2}"></label><label class="f">${t('extK')}<select data-op="${o.id}" data-k="ext" data-u="S"><option value="" ${!o.ext?'selected':''}>${LANG==='vi'?'Không (ren trong)':'No (internal)'}</option><option value="1" ${o.ext?'selected':''}>${LANG==='vi'?'Có':'Yes'}</option></select></label>`:''}
   ${o.type==='probe'?`<label class="f">${t('findK')}<select data-op="${o.id}" data-k="find" data-u="S">${[['face','pFace'],['edgeX','pEdgeX'],['edgeY','pEdgeY'],['corner','pCorner'],['bore','pBore'],['boss','pBoss']].map(([v,k])=>`<option value="${v}" ${(o.find||'face')===v?'selected':''}>${t(k)}</option>`).join('')}</select></label><label class="f">${t('wcsK')}<select data-op="${o.id}" data-k="wcs" data-u="N">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${(o.wcs||1)===n?'selected':''}>G${53+n}</option>`).join('')}</select></label><label class="f">${t('resK')}<select data-op="${o.id}" data-k="result" data-u="S"><option value="set" ${o.result!=='report'?'selected':''}>${t('resSet')}</option><option value="report" ${o.result==='report'?'selected':''}>${t('resRep')}</option></select></label>${lenF('ptolK',o.ptol||0.02).replace('data-k="ptolK"','data-k="ptol"')}${lenF('depthK',o.depth||0.2).replace('data-k="depthK"','data-k="depth"')}${(o.find==='boss')?lenF('bossDK',o.bossD||1).replace('data-k="bossDK"','data-k="bossD"'):''}`:''}
   ${o.type==='tslot'?lenF('widthK',o.width||0.1).replace('data-k="widthK"','data-k="width"'):''}
   ${o.type==='surfSteep'?`<label class="f">${t('steepK')}<input inputmode="decimal" data-op="${o.id}" data-k="steepAng" data-u="N" value="${o.steepAng||40}"></label>`+lenF('doc',o.doc||0.02):''}
   ${o.type==='surfSpiral'||o.type==='surfSteep'?lenF('woc',o.woc):''}
   ${o.type==='surfFinish'||o.type==='surfRadial'||o.type==='vcarve'||o.type==='rest'?lenF('woc',o.woc):''}${o.type==='surfWater'?lenF('doc',o.doc):''}
   ${o.type==='pocket'?`<label class="f">${t('pattern')}<select data-op="${o.id}" data-k="pattern" data-u="S"><option value="offset" ${o.pattern!=='zigzag'?'selected':''}>${t('offsetP')}</option><option value="zigzag" ${o.pattern==='zigzag'?'selected':''}>${t('zigzagP')}</option></select></label>`:''}
   ${o.type==='rest'?lenF('refDia',o.refDia||0.5):''}${['surfScallop','surfMorph','rotFinish','flow5'].includes(o.type)?lenF('woc',o.woc):''}${['surfScallop','surfMorph','rotFinish','flow5'].includes(o.type)?lenF('leave',o.leave):''}
   ${o.type==='moulding'?`<label class="f">${t('prof')}<select data-op="${o.id}" data-k="prof" data-u="S">${[['cove','cove'],['round','round'],['ogee','ogee'],['v','vprof']].map(([v,k])=>`<option value="${v}" ${(o.prof||'cove')===v?'selected':''}>${t(k)}</option>`).join('')}</select></label>${lenF('pw',o.pw||0.75)}${lenF('pd',o.pd||0.25)}${lenF('woc',o.woc)}${lenF('doc',o.doc)}`:''}
   ${o.type==='flow5'?inp('lead5',o.lead5??5,`data-op="${o.id}" data-k="lead5" data-u="N"`)+inp('lean5',o.lean5??0,`data-op="${o.id}" data-k="lean5" data-u="N"`)+inp('maxTilt',o.maxTilt??60,`data-op="${o.id}" data-k="maxTilt" data-u="N"`):''}${o.type==='deburr5'?lenF('chamferSz',o.chamfer):''}${o.type==='flute'?lenF('rampLen',o.rampLen||0.5):''}${o.type.startsWith('surf')?lenF('leave',o.leave):''}
   ${o.type==='wrap'?lenF('wrapD',o.wrapD):''}${o.type==='rotRough'?lenF('d0',o.d0)+lenF('d1',o.d1)+lenF('x0',o.x0)+lenF('x1',o.x1)+lenF('woc',o.woc)+lenF('doc',o.doc):''}${o.type==='swarf'?inp('tilt',o.tilt,`data-op="${o.id}" data-k="tilt" data-u="N"`):''}
   ${axesAvail()>=4&&!MULTI.includes(o.type)?inp('aAng',o.a??'',`data-op="${o.id}" data-k="a" data-u="N" placeholder="—"`)+`<div class="row" style="grid-column:1/-1;gap:6px;flex-wrap:wrap">${[[2,'0° / 180°'],[3,'0° / 120° / 240°'],[4,'0° / 90° / 180° / 270°'],[6,'×6 · 60°']].map(([n,l])=>`<button class="btn sm" data-x4="${o.id}" data-n="${n}">${LANG==='vi'?'Chia':'Index'} ${l}</button>`).join('')}</div>`:''}
   ${axesAvail()>=5&&!MULTI.includes(o.type)?inp('bAng',o.b??'',`data-op="${o.id}" data-k="b" data-u="N" placeholder="—"`)+inp('cAng',o.c??'',`data-op="${o.id}" data-k="c" data-u="N" placeholder="—"`):''}
   ${axesAvail()>=4?`<label class="f">${t('wcs')}<select data-op="${o.id}" data-k="wcs" data-u="S">${['','G54','G55','G56','G57','G58','G59'].map(w=>`<option ${(o.wcs||'')===w?'selected':''} value="${w}">${w||'—'}</option>`).join('')}</select></label>`:''}
   ${['adaptive','pocket'].includes(o.type)?`<label class="f">${t('entry')}<select data-op="${o.id}" data-k="entry" data-u="S">${[['helix','helix'],['ramp','rampE'],['plunge','plungeE']].map(([v,k])=>`<option value="${v}" ${(o.entry||'ramp')===v?'selected':''}>${t(k)}</option>`).join('')}</select></label>`:''}
   ${['contour','chamfer','radius'].includes(o.type)?leadUI(o,tl,lenF):''}
   ${['adaptive','pocket','contour'].includes(o.type)?inp('corner',Math.round((o.corner==null?0.6:o.corner)*100),`data-op="${o.id}" data-k="corner" data-u="P"`):''}
   ${['adaptive','pocket','slot','circ'].includes(o.type)?inp('ramp',o.ramp,`data-op="${o.id}" data-k="ramp" data-u="N"`):''}
   ${inp('rpm',o.rpm,`data-op="${o.id}" data-k="rpm" data-u="N"`)}${feedF('feed',o.feed)}${['drill','spot','tap','ream','bore'].includes(o.type)?'':feedF('plunge',o.plunge)}
  <div class="row" style="grid-column:1/-1;gap:6px;flex-wrap:wrap"><button class="btn sm" data-cutsave="${o.id}">${IC.save}${LANG==='vi'?'Lưu thông số cho '+mat().vi:'Save for '+mat().en}</button>${tl&&CUTP[cutKey(o,tl)]?`<button class="btn sm" data-cutdel="${o.id}" style="color:var(--bad)">${LANG==='vi'?'Bỏ thông số đã lưu':'Forget saved'}</button>`:''}</div>
  </div>
  <div class="row" style="margin-top:10px;justify-content:space-between"><label class="row" style="gap:8px;font-weight:600;font-size:14px"><span class="sw"><input type="checkbox" data-auto="${o.id}" ${o.auto?'checked':''}><i></i></span>${t('autoFeeds')}</label>
  <div class="row"><button class="mini" data-mv="${o.id}" data-d="-1" aria-label="${t('up')}">${IC.up}</button><button class="mini" data-mv="${o.id}" data-d="1" aria-label="${t('down')}">${IC.down}</button><button class="mini" data-del="${o.id}" aria-label="${t('del')}" style="color:var(--bad)">${IC.del}</button></div></div>
  ${o.why?`<p class="why">${ico('bulb',14)} ${esc(o.why)}</p>`:''}${o.note?`<p class="sub" style="margin:8px 0 0;font-size:13px">${esc(o.note)}</p>`:''}${o.steps&&o.steps.length&&!o.shop?`<details style="margin-top:6px"><summary class="sub" style="cursor:pointer;font-size:13px;font-weight:700">${LANG==='vi'?'Cách tính':'How it was calculated'}${o.defl?` · ${LANG==='vi'?'võng':'defl.'} ${o.defl.toFixed(4)}"`:''}</summary><ol style="margin:6px 0 0;padding-left:20px;font-size:12.5px;line-height:1.5;font-family:ui-monospace,Menlo,monospace">${o.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></details>`:''}</div></div>`;}
const OPTAB=new Map(),OPK={tool:['type','feat','tool'],lead:['entry','lead','leadOut','leadEntry','leadR','leadL','overlap','corner','ramp'],speed:['rpm','feed','plunge']};
/* split an operation's fields into tabs: Tool · Depths · Entry & leads · Speeds */
function opTabify(root){const vi=LANG==='vi';root.querySelectorAll('.op').forEach(op=>{const id=op.dataset.id,b=op.querySelector('.opb'),fs=b&&b.querySelector(':scope > .fields');if(!fs)return;
 const G={tool:[],depth:[],lead:[],speed:[]};[...fs.children].forEach(ch=>{const el=ch.querySelector('[data-k]'),k=el?el.dataset.k:'';let g='depth';if(!k&&ch.querySelector('svg'))g='lead';else if(OPK.tool.includes(k))g='tool';else if(OPK.lead.includes(k))g='lead';else if(OPK.speed.includes(k))g='speed';G[g].push(ch);});
 const has=Object.keys(G).filter(k=>G[k].length);let cur=OPTAB.get(id);if(!has.includes(cur))cur=has[0];const L={tool:vi?'Dao':'Tool',depth:vi?'Độ sâu':'Depths',lead:vi?'Vào/ra dao':'Entry & leads',speed:vi?'Tốc độ':'Speeds'};
 const bar=document.createElement('div');bar.className='otabs';bar.setAttribute('role','tablist');bar.innerHTML=has.map(k=>`<button type="button" role="tab" data-optab="${id}|${k}" class="${k===cur?'on':''}">${L[k]}</button>`).join('');
 const wrap=document.createElement('div');has.forEach(k=>{const d=document.createElement('div');d.className='fields';d.dataset.g=k;d.hidden=k!==cur;G[k].forEach(ch=>d.appendChild(ch));wrap.appendChild(d);});
 fs.replaceWith(wrap);wrap.before(bar);});}
document.addEventListener('click',e=>{const b=e.target.closest('[data-optab]');if(!b)return;e.stopPropagation();const[id,k]=b.dataset.optab.split('|');OPTAB.set(id,k);const op=b.closest('.op');op.querySelectorAll('[data-optab]').forEach(x=>x.classList.toggle('on',x===b));op.querySelectorAll('.fields[data-g]').forEach(x=>x.hidden=x.dataset.g!==k);},true);
function hlG(s){return esc(s).split('\n').map(l=>{const i=l.indexOf('(');const a=i<0?l:l.slice(0,i),c=i<0?'':l.slice(i);return a.replace(/\b(G0?[0-3]|G8[0-9]|G43|G9[089])\b/g,'<span class="g">$1</span>').replace(/\b(M0?[0-9]+|T\d+)\b/g,'<span class="m">$1</span>')+(c?'<span class="c">'+c+'</span>':'');}).join('\n');}
function renderCode(){
 const el=$('#codeBox');if(!el)return;if(!PROG||!PROG.length){el.innerHTML=`<p class="sub">${t('noPart')}</p>`;return;}
 const n=GCODE.split('\n').length,mm=Math.floor(CT/60),ss=Math.round(CT%60);
 el.innerHTML=`<div class="kpi" style="margin-bottom:10px"><div><span>${t('cycle')}</span><b>${mm}:${String(ss).padStart(2,'0')}</b></div><div><span>${t('lines')}</span><b>${n}</b></div><div><span>${t('toolsUsed')}</span><b>${PROG.filter(b=>b.t==='tool').length}</b></div></div>
 ${WARN.length?`<div class="warn" style="margin-bottom:10px">${WARN.map(esc).join('<br>')}</div>`:''}
 ${multiCard()}<div class="row" style="margin-bottom:10px"><button class="btn go" data-act="saveG">${IC.save}${t('saveFile')}</button><label class="chip">${t('fileType')} <select id="extSel">${['gcd','cam','nc','ncc','tap','mpf','txt'].map(x=>`<option ${(S.ext||'gcd')===x?'selected':''}>${x}</option>`).join('')}</select></label><button class="btn" data-act="copyG">${IC.copy}${t('copy')}</button></div>
 <div class="row" style="margin-bottom:10px">
  <label class="chip">${t('post')} <select id="postSel"><option value="prototrak" ${S.post==='prototrak'?'selected':''}>ProtoTRAK RMX/KMX/SMX</option><option value="haas" ${S.post==='haas'?'selected':''}>Haas NGC</option><option value="fanuc" ${S.post==='fanuc'?'selected':''}>Fanuc</option><option value="siemens" ${S.post==='siemens'?'selected':''}>Siemens 840D</option></select></label>
  ${mach().rot?`<label class="chip">${t('rotary')} <select id="rotSel">${C.ROTARIES.map(r=>`<option value="${r.id}" ${(S.rotary||'none')===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>`:''}
  <label class="chip">${LANG==='vi'?'Dừng khi thay dao':'Stop at tool change'} <select id="tsSel"><option value="" ${!S.toolStop?'selected':''}>${LANG==='vi'?'Không':'None'}</option><option value="M00" ${S.toolStop&&(S.stopCode||'M00')==='M00'?'selected':''}>M00</option><option value="M01" ${S.toolStop&&S.stopCode==='M01'?'selected':''}>M01 (${LANG==='vi'?'tùy chọn':'optional'})</option></select></label>
  <label class="row" style="gap:6px;font-size:14px;font-weight:600"><span class="sw"><input type="checkbox" id="lnChk" ${S.lineNums?'checked':''}><i></i></span>N#</label>
  <label class="row" style="gap:6px;font-size:14px;font-weight:600"><span class="sw"><input type="checkbox" id="wrapChk" ${S.gwrap!==false?'checked':''}><i></i></span>${LANG==='vi'?'Xuống dòng':'Wrap'}</label>
  <label class="row" style="gap:6px;font-size:14px;font-weight:600"><span class="sw"><input type="checkbox" id="explChk" ${S.explain?'checked':''}><i></i></span>${LANG==='vi'?'Giải thích':'Explain'}</label></div>
 <pre class="code">${hlG(GCODE.length>60000?GCODE.slice(0,60000)+'\n( … )':GCODE)}</pre>`;
}

/* ----- 2D part view ----- */
const VIEW={sc:80,ox:0,oy:0,paths:true,fitted:false,mode:'2d',yaw:-0.6,pitch:0.9,z3:1};let MODEL=null;
function initView(){const cv=$('#pvc');if(!cv)return;const ro=new ResizeObserver(()=>{if(!VIEW.fitted)fitView();drawView();});ro.observe(cv);VIEW.ro=ro;
 const pts=new Map();let last=null;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);});
 cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);
  if(pts.size===1){if(VIEW.mode==='3d'){VIEW.yaw+=(e.clientX-p[0])*0.008;VIEW.pitch=Math.max(0.05,Math.min(1.45,VIEW.pitch+(e.clientY-p[1])*0.006));}else{VIEW.ox+=e.clientX-p[0];VIEW.oy+=e.clientY-p[1];}}
  else if(pts.size===2&&SETS().viewZoom){const o=[...pts.entries()].find(([k])=>k!==e.pointerId)[1];const d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(d0>0){if(VIEW.mode==='3d')VIEW.z3=Math.max(0.3,Math.min(8,VIEW.z3*d1/d0));else zoomAt((e.clientX+o[0])/2,(e.clientY+o[1])/2,d1/d0);}}
  pts.set(e.pointerId,[e.clientX,e.clientY]);drawView();});
 let down=null;cv.addEventListener('pointerdown',e=>{down=pts.size===1?[e.clientX,e.clientY,Date.now()]:null;});
 const up=e=>{const was=pts.size;pts.delete(e.pointerId);if(e.type==='pointerup'&&down&&was===1&&VIEW.mode!=='3d'&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<7&&Date.now()-down[2]<600){pickFeat(e.clientX,e.clientY);}down=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();if(!SETS().viewZoom)return;if(VIEW.mode==='3d')VIEW.z3*=e.deltaY<0?1.1:0.9;else zoomAt(e.clientX,e.clientY,e.deltaY<0?1.15:1/1.15);drawView();},{passive:false});
 cv.addEventListener('dblclick',()=>{fitView();drawView();});}
function zoomAt(cx,cy,f){const r=$('#pvc').getBoundingClientRect(),x=cx-r.left,y=cy-r.top;VIEW.ox=x-(x-VIEW.ox)*f;VIEW.oy=y-(y-VIEW.oy)*f;VIEW.sc*=f;}
function fitView(){const cv=$('#pvc');if(!cv)return;const W=cv.clientWidth,H=cv.clientHeight;const sr=stockRect();const w=sr[2]-sr[0],h=sr[3]-sr[1];if(!W||!H)return;VIEW.sc=Math.min(W/(w*1.25),H/(h*1.25));VIEW.ox=W/2-(sr[0]+sr[2])/2*VIEW.sc;VIEW.oy=H/2+(sr[1]+sr[3])/2*VIEW.sc;VIEW.fitted=true;}
function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
function drawView(){
 const cv=$('#pvc');if(!cv)return;if(VIEW.mode==='3d'&&S.geom){drawModel3D(cv);return;}const dpr=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const X=x=>VIEW.ox+x*VIEW.sc,Y=y=>VIEW.oy-y*VIEW.sc;const dark=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light'||document.documentElement.dataset.theme==='dark';
 // grid
 g.strokeStyle=dark?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';g.lineWidth=1;const step=S.units==='mm'?10/25.4:0.25;const gs=step*VIEW.sc;if(gs>6){g.beginPath();for(let x=VIEW.ox%gs;x<W;x+=gs){g.moveTo(x,0);g.lineTo(x,H);}for(let y=VIEW.oy%gs;y<H;y+=gs){g.moveTo(0,y);g.lineTo(W,y);}g.stroke();}
 if(!S.geom){$('#pvInfo')&&($('#pvInfo').textContent='');return;}
 const sr=stockRect();g.fillStyle=dark?'rgba(180,190,200,.10)':'rgba(140,150,160,.12)';g.strokeStyle=dark?'#56606a':'#9aa3ab';g.setLineDash([6,4]);g.fillRect(X(sr[0]),Y(sr[3]),(sr[2]-sr[0])*VIEW.sc,(sr[3]-sr[1])*VIEW.sc);g.strokeRect(X(sr[0]),Y(sr[3]),(sr[2]-sr[0])*VIEW.sc,(sr[3]-sr[1])*VIEW.sc);g.setLineDash([]);
 const path=p=>{g.moveTo(X(p[0][0]),Y(p[0][1]));for(let i=1;i<p.length;i++)g.lineTo(X(p[i][0]),Y(p[i][1]));g.closePath();};
 const EX=new Set(S.excl||[]),off=f=>EX.has(f.id),sty=f=>{if(off(f)){g.setLineDash([5,5]);g.globalAlpha=.45;}else{g.setLineDash([]);g.globalAlpha=1;}};
 for(const f of S.feats)if(f.kind==='profile'){sty(f);g.beginPath();path(f.loop);if(!off(f)){g.fillStyle='rgba(36,87,214,.22)';g.fill();}g.strokeStyle='#2457d6';g.lineWidth=2;g.stroke();}
 for(const f of S.feats){sty(f);if(f.kind==='pocket'){g.beginPath();path(f.loop);(f.islands||[]).forEach(path);if(!off(f)){g.fillStyle=dark?'#1f2429':'#f6f7f8';g.fill('evenodd');}g.strokeStyle='#7a4fd6';g.lineWidth=2;g.stroke();}
  if(f.kind==='holes'){g.strokeStyle='#1c9b5f';g.lineWidth=2;for(const p of f.pts){g.beginPath();g.arc(X(p[0]),Y(p[1]),f.dia/2*VIEW.sc,0,7);if(!off(f)){g.fillStyle=dark?'#1f2429':'#f6f7f8';g.fill();}g.stroke();}}
  if(f.kind==='slot'){g.beginPath();g.moveTo(X(f.path[0][0]),Y(f.path[0][1]));f.path.forEach(q=>g.lineTo(X(q[0]),Y(q[1])));g.strokeStyle='#ff6a13';g.lineWidth=2.5;g.stroke();}}
 g.setLineDash([]);g.globalAlpha=1;
 // selected feature: thick orange outline
 {const f=VIEW.sel&&featById(VIEW.sel);if(f){g.strokeStyle='#ff6a13';g.lineWidth=4;g.globalAlpha=.9;g.beginPath();if(f.loop)path(f.loop);if(f.kind==='holes')f.pts.forEach(p=>{g.moveTo(X(p[0])+f.dia/2*VIEW.sc+3,Y(p[1]));g.arc(X(p[0]),Y(p[1]),f.dia/2*VIEW.sc+3,0,7);});if(f.kind==='slot'){g.moveTo(X(f.path[0][0]),Y(f.path[0][1]));f.path.forEach(q=>g.lineTo(X(q[0]),Y(q[1])));}g.stroke();g.globalAlpha=1;}}
 if(VIEW.paths&&SEGS.length){g.lineWidth=1;let cur=-2;for(const s of SEGS){if(s[6]===0){continue;}if(s[9]!==cur){if(cur!==-2)g.stroke();cur=s[9];g.beginPath();g.strokeStyle=OPCOL[(cur<0?0:cur)%OPCOL.length];g.globalAlpha=.8;}g.moveTo(X(s[0]),Y(s[1]));g.lineTo(X(s[3]),Y(s[4]));}g.stroke();
  g.globalAlpha=.55;g.setLineDash([3,3]);g.strokeStyle='#d93a3a';g.beginPath();for(const s of SEGS)if(s[6]===0&&(s[0]!==s[3]||s[1]!==s[4])){g.moveTo(X(s[0]),Y(s[1]));g.lineTo(X(s[3]),Y(s[4]));}g.stroke();g.setLineDash([]);g.globalAlpha=1;}
 // zero
 const zx=X(0),zy=Y(0),zr=9;g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.arc(zx,zy,zr,0,7);g.fill();g.stroke();g.fillStyle='#111';g.beginPath();g.moveTo(zx,zy);g.arc(zx,zy,zr,-Math.PI/2,0);g.fill();g.beginPath();g.moveTo(zx,zy);g.arc(zx,zy,zr,Math.PI/2,Math.PI);g.fill();
 g.strokeStyle='#d93a3a';g.lineWidth=2;g.beginPath();g.moveTo(zx+zr,zy);g.lineTo(zx+40,zy);g.moveTo(zx,zy-zr);g.lineTo(zx,zy-40);g.stroke();g.fillStyle='#d93a3a';g.font='700 12px Barlow';g.fillText('X',zx+43,zy+4);g.fillText('Y',zx-4,zy-44);
 const info=$('#pvInfo');if(info)info.textContent=fl(sr[2]-sr[0],3)+' × '+fl(sr[3]-sr[1],3)+' × '+fl(S.stock.z,3)+' '+ulab();
}

/* ----- tools tab ----- */
function rTools(){const vi=LANG==='vi',lathe=mtypeOf(mach())==='lathe',all=!!TVIEW.all;
 const mill=`<div class="tgrid">${S.tools.slice().sort((a,b)=>a.num-b.num).map(x=>{const used=S.ops.some(o=>o.on&&o.tool===x.id),by=used?tUsedBy(x.id):[];return`<button class="tcard2 ${used?'used':''}" data-tool="${x.id}" title="${esc(twhy(x.type))}"><div class="pic">${toolSVG(x,{holder:true})}</div><div class="tinfo"><span class="tnum">T${x.num}</span><b>${esc(x.desc)}</b><span class="tspec">Ø${fl(x.dia)} ${ulab()} · ${x.flutes}FL · ${x.mat==='hss'?'HSS':'Carbide'}${x.coat&&x.coat!=='none'?' · '+esc(x.coat):''}</span><span class="thold">${ico('link',13)} ${esc(holderName(x))} · ${vi?'nhô':'stick-out'} ${fl(stickOf(x),3)}</span>${used?`<span class="tuse">${vi?'Dùng: ':'Used: '}${esc(by.slice(0,2).join(', '))}${by.length>2?' +'+(by.length-2):''}</span>`:''}</div></button>`;}).join('')}</div>`;
 L0();const lt=`<div class="tgrid">${S.ltools.map((x,i)=>`<div class="tcard2 lt" title="${esc(twhy(x.type))}"><div class="pic">${lToolSVG(x,true)}</div><div class="tinfo"><span class="tnum">T${x.num}</span><textarea class="inp tname" rows="2" data-lt="${i}" data-k="desc" data-u="S" aria-label="${vi?'Tên dao':'Tool name'}">${esc(x.desc)}</textarea>${x.type==='turn'||x.type==='bore'?`<select class="inp" data-lt="${i}" data-k="insert" data-u="S" aria-label="${vi?'Mảnh':'Insert'}">${['CNMG','DNMG','VNMG','TNMG','WNMG','CCMT','DCMT','VCMT'].map(k=>`<option ${x.insert===k?'selected':''}>${k}</option>`).join('')}</select>`:`<span class="tspec">${esc(String(x.type).toUpperCase())}</span>`}</div></div>`).join('')}</div>`;
 const nU=S.tools.filter(x=>S.ops.some(o=>o.on&&o.tool===x.id)).length;
 $('#main').innerHTML=`<h1>${t('toolsTitle')}</h1><p class="sub">${t('toolsSub')}</p>
 <div class="row" style="margin-bottom:12px"><button class="btn pri" data-act="addTool">${IC.plus}${t('addTool')}</button><button class="btn" data-act="importJson">${IC.file}${t('importJson')}</button><button class="btn" data-act="exportJson">${IC.copy}${t('exportJson')}</button><button class="btn" data-act="exportCSV">${IC.save}${vi?'Bảng dao CSV (PathPilot)':'Tool table CSV (PathPilot)'}</button></div>
 ${tlibHTML()}
 <div class="row" style="justify-content:space-between;margin:6px 0 10px"><h2 style="margin:0">${lathe?(vi?'Dao tiện':'Lathe tools'):(vi?'Dao phay':'Milling tools')} <span class="sub" style="font-size:13px;font-weight:500;margin:0">· ${lathe?S.ltools.length:S.tools.length} ${vi?'dao':'tools'}${lathe?'':` · ${nU} ${vi?'đang dùng':'in use'}`}</span></h2><label class="row" style="gap:8px;font-weight:600;font-size:13.5px"><span class="sw"><input type="checkbox" id="tAll" ${all?'checked':''}><i></i></span>${lathe?(vi?'Hiện cả dao phay':'Show milling tools too'):(vi?'Hiện cả dao tiện':'Show lathe tools too')}</label></div>
 ${lathe?lt:mill}${all?`<h2 style="margin:18px 0 10px">${lathe?(vi?'Dao phay':'Milling tools'):(vi?'Dao tiện':'Lathe tools')}</h2>${lathe?mill:lt}`:''}`;
}
const TVIEW={all:false};
/* ================= common tool library (inch + metric) — mill, lathe, grind, wire EDM ================= */
const TLIB=(()=>{const L=[],mm=v=>v/25.4,frac=v=>{const s={0.0625:'1/16',0.125:'1/8',0.1875:'3/16',0.25:'1/4',0.3125:'5/16',0.375:'3/8',0.5:'1/2',0.625:'5/8',0.75:'3/4',1:'1',1.25:'1-1/4',2:'2',3:'3'};return s[v]||String(v);};
 const M=(u,g,t,desc,x)=>L.push({u,cat:'mill',g,t:{type:t,desc,flutes:3,mat:'carbide',coat:'none',...x}});
 // ---- milling, inch
 for(const d of[0.0625,0.125,0.1875,0.25,0.3125,0.375,0.5,0.625,0.75,1])M('in','flat','flat',`${frac(d)}" ${d<=0.5?3:4}FL end mill`,{dia:d,flutes:d<=0.5?3:4,loc:+Math.min(d*3,1.5).toFixed(3),oal:d<=0.25?2.5:d<=0.5?3:4});
 for(const d of[0.0625,0.125,0.25,0.375,0.5])M('in','ball','ball',`${frac(d)}" ball end mill`,{dia:d,flutes:2,loc:+Math.min(d*3,1.25).toFixed(3),oal:d<=0.25?2.5:3});
 for(const[d,r]of[[0.25,0.015],[0.375,0.03],[0.5,0.03],[0.75,0.06]])M('in','bull','bull',`${frac(d)}" bull nose R${r}`,{dia:d,cornerR:r,flutes:4,loc:d*2,oal:d<=0.375?2.5:3.5});
 for(const[d,n]of[[2,5],[3,6]])M('in','face','face',`${d}" face mill ${n} ins.`,{dia:d,flutes:n,loc:0.25,oal:2});
 for(const d of[0.25,0.5])M('in','spot','spot',`${frac(d)}" spot drill 90°`,{dia:d,tipAngle:90,flutes:2,loc:d,oal:2.5});
 for(const d of[0.25,0.5])M('in','chamfer','chamfer',`${frac(d)}" chamfer mill 90°`,{dia:d,tipAngle:90,tipDia:0.015,flutes:3,loc:d/2,oal:2.5});
 for(const[n,d]of[['#43 (4-40)',0.089],['#36 (6-32)',0.1065],['#29 (8-32)',0.136],['#25 (10-24)',0.1495],['#21 (10-32)',0.159],['1/8',0.125],['#7 (1/4-20)',0.201],['1/4',0.25],['F (5/16-18)',0.257],['5/16 (3/8-16)',0.3125],['3/8',0.375],['27/64 (1/2-13)',0.4219],['1/2',0.5]])M('in','drill','drill',`Drill ${n}`,{dia:d,tipAngle:135,flutes:2,mat:'carbide',loc:+(d*6).toFixed(3),oal:+(d*8+1.5).toFixed(2)});
 for(const[n,d,tpi]of[['4-40',0.112,40],['6-32',0.138,32],['8-32',0.164,32],['10-24',0.19,24],['10-32',0.19,32],['1/4-20',0.25,20],['5/16-18',0.3125,18],['3/8-16',0.375,16],['1/2-13',0.5,13]])M('in','tap','tap',`Tap ${n} spiral point`,{dia:d,pitch:+(1/tpi).toFixed(5),flutes:3,mat:'hss',loc:d*2,oal:d*8+1.5});
 for(const d of[0.25,0.375,0.5])M('in','reamer','reamer',`${frac(d)}" reamer`,{dia:d,flutes:6,loc:d*3,oal:d*8+2});
 M('in','thread','threadmill','1/4" single-form thread mill',{dia:0.25,flutes:3,loc:0.5,oal:2.5});
 // ---- milling, metric
 for(const d of[2,3,4,5,6,8,10,12,16,20])M('mm','flat','flat',`Ø${d} mm ${d<=12?3:4}FL end mill`,{dia:mm(d),flutes:d<=12?3:4,loc:mm(Math.min(d*3,40)),oal:mm(d<=6?57:d<=12?75:100)});
 for(const d of[2,3,4,6,8,10,12])M('mm','ball','ball',`Ø${d} mm ball end mill`,{dia:mm(d),flutes:2,loc:mm(Math.min(d*3,30)),oal:mm(d<=6?57:75)});
 for(const[d,r]of[[6,0.5],[10,1],[12,1],[16,2]])M('mm','bull','bull',`Ø${d} mm bull nose R${r}`,{dia:mm(d),cornerR:mm(r),flutes:4,loc:mm(d*2),oal:mm(d<=10?63:83)});
 for(const[d,n]of[[50,4],[63,5],[80,6]])M('mm','face','face',`Ø${d} mm face mill ${n} ins.`,{dia:mm(d),flutes:n,loc:mm(6),oal:mm(50)});
 for(const d of[6,10])M('mm','spot','spot',`Ø${d} mm spot drill 90°`,{dia:mm(d),tipAngle:90,flutes:2,loc:mm(d),oal:mm(63)});
 for(const d of[6,10])M('mm','chamfer','chamfer',`Ø${d} mm chamfer mill 90°`,{dia:mm(d),tipAngle:90,tipDia:mm(0.4),flutes:3,loc:mm(d/2),oal:mm(63)});
 for(const[n,d]of[['2.5 (M3)',2.5],['3.3 (M4)',3.3],['4.2 (M5)',4.2],['5.0 (M6)',5],['6.8 (M8)',6.8],['8.5 (M10)',8.5],['10.2 (M12)',10.2],['3',3],['4',4],['6',6],['8',8],['10',10],['12',12]])M('mm','drill','drill',`Drill Ø${n} mm`,{dia:mm(d),tipAngle:135,flutes:2,loc:mm(d*6),oal:mm(d*8+40)});
 for(const[n,d,p]of[['M3×0.5',3,0.5],['M4×0.7',4,0.7],['M5×0.8',5,0.8],['M6×1',6,1],['M8×1.25',8,1.25],['M10×1.5',10,1.5],['M12×1.75',12,1.75]])M('mm','tap','tap',`Tap ${n} spiral point`,{dia:mm(d),pitch:+mm(p).toFixed(5),flutes:3,mat:'hss',loc:mm(d*2),oal:mm(d*8+40)});
 for(const d of[6,8,10,12])M('mm','reamer','reamer',`Ø${d} mm H7 reamer`,{dia:mm(d),flutes:6,loc:mm(d*3),oal:mm(d*8+50)});
 M('mm','thread','threadmill','Ø6 mm single-form thread mill',{dia:mm(6),flutes:3,loc:mm(12),oal:mm(57)});
 // ---- lathe (inserts are the same worldwide; sizes per unit system)
 const T=(u,g,x)=>L.push({u,cat:'lathe',g,t:x});
 for(const u of['in','mm']){const I=u==='in';
  T(u,'turn',{type:'turn',desc:`OD rough CNMG ${I?'432':'120408'} 80°`,insert:'CNMG',nose:I?0.031:mm(0.8),angle:80});
  T(u,'turn',{type:'turn',desc:`OD finish DNMG ${I?'431':'150404'} 55°`,insert:'DNMG',nose:I?0.016:mm(0.4),angle:55});
  T(u,'turn',{type:'turn',desc:`Profile VNMG ${I?'331':'160404'} 35°`,insert:'VNMG',nose:I?0.016:mm(0.4),angle:35});
  T(u,'turn',{type:'turn',desc:`Finish CCMT ${I?'32.51':'09T304'} 80°`,insert:'CCMT',nose:I?0.016:mm(0.4),angle:80});
  for(const w of I?[0.094,0.125]:[2,3])T(u,'groove',{type:'groove',desc:`Groove ${I?w:w+' mm'}`,width:I?w:mm(w)});
  T(u,'thread',{type:'thread',desc:'Thread 60° external',angle:60});T(u,'thread',{type:'thread',desc:'Thread 60° internal',angle:60,internal:true});
  for(const w of I?[0.094,0.125]:[2,3])T(u,'part',{type:'part',desc:`Part-off blade ${I?w:w+' mm'}`,width:I?w:mm(w)});
  for(const d of I?[0.375,0.5,0.75]:[10,12,16,20])T(u,'bore',{type:'bore',desc:`Boring bar ${I?'Ø'+d+' min':'Ø'+d+' mm min'} CCMT`,insert:'CCMT',nose:I?0.015:mm(0.4),dia:I?d:mm(d)});
  for(const d of I?[0.25,0.5]:[6,12])T(u,'drill',{type:'drill',desc:I?`Drill ${d}"`:`Drill Ø${d} mm`,dia:I?d:mm(d)});
  T(u,'drill',{type:'drill',desc:I?'Center drill #3':'Center drill A3.15',dia:I?0.25:mm(8)});}
 // ---- surface grinding wheels (D × W × bore)
 for(const[D,W,b,g]of[[7,0.5,1.25,'A60-J'],[7,0.5,1.25,'A46-H'],[8,0.75,1.25,'A60-J'],[8,1,1.25,'A46-K'],[10,1,3,'A60-J'],[14,1.5,5,'A46-J'],[7,0.5,1.25,'CBN 100']])L.push({u:'in',cat:'grind',g:'wheel',w:{D,W,desc:`Wheel ${D}" × ${W}" × ${b}" ${g}`}});
 for(const[D,W,b,g]of[[180,13,31.75,'A60J'],[200,20,31.75,'A60J'],[200,25,31.75,'A46K'],[250,25,76.2,'A60J'],[355,40,127,'A46J'],[180,13,31.75,'CBN B126']])L.push({u:'mm',cat:'grind',g:'wheel',w:{D:mm(D),W:mm(W),desc:`Wheel ${D} × ${W} × ${b} mm ${g}`}});
 // ---- wire EDM
 for(const k of['0.006','0.008','0.010','0.010c','0.012'])L.push({u:'in',cat:'edm',g:'wire',wk:k});
 for(const k of['0.10mm','0.15mm','0.20mm','0.25mm','0.25mmc','0.30mm'])L.push({u:'mm',cat:'edm',g:'wire',wk:k});
 return L;})();
const TLG={flat:['Dao phay ngón','Flat end mills'],ball:['Dao cầu','Ball end mills'],bull:['Dao bo góc','Bull nose'],face:['Dao phay mặt','Face mills'],spot:['Dao khoan tâm','Spot drills'],chamfer:['Dao vát mép','Chamfer mills'],drill:['Mũi khoan','Drills'],tap:['Mũi taro','Taps'],reamer:['Mũi doa','Reamers'],thread:['Dao phay ren','Thread mills'],turn:['Dao tiện ngoài','Turning'],groove:['Dao rãnh','Grooving'],part:['Dao cắt đứt','Part-off'],bore:['Dao móc lỗ','Boring bars'],wheel:['Đá mài','Grinding wheels'],wire:['Dây cắt','Wire']};
function tlibCat(){return TVIEW.cat||({lathe:'lathe',grind:'grind',wire:'edm'})[mtypeOf(mach())]||'mill';}
function tlibHTML(){const vi=LANG==='vi',u=S.units==='mm'?'mm':'in',cat=tlibCat(),items=TLIB.filter(x=>x.u===u&&x.cat===cat);const groups=[...new Set(items.map(x=>x.g))];
 const has=x=>x.cat==='mill'?S.tools.find(t=>t.type===x.t.type&&Math.abs(t.dia-x.t.dia)<1e-4&&(x.t.type!=='tap'||Math.abs((t.pitch||0)-x.t.pitch)<1e-5)):x.cat==='lathe'?(S.ltools||[]).find(t=>t.desc===x.t.desc):x.cat==='grind'?(Math.abs((mach().wheelD||0)-x.w.D)<1e-4&&Math.abs((mach().wheelW||0)-x.w.W)<1e-4):x.cat==='edm'?(S.wire&&S.wire.wire===x.wk):false;
 const lab=x=>x.t?x.t.desc:x.w?x.w.desc:(WIRES[x.wk]||{}).name||x.wk;
 return`<details class="card tlib" ${TVIEW.libOpen?'open':''} style="--cc:#ff6a13;margin:0 0 14px"><summary style="display:flex;align-items:center;gap:8px;cursor:pointer"><b>${vi?'Thư viện dao thường dùng':'Common tool library'}</b> <span class="pill">${u==='mm'?'MM':'INCH'}</span><span class="sub" style="margin:0 0 0 auto;font-size:12.5px">${items.length} ${vi?'mục':'items'}</span></summary>
 <div class="seg" style="margin:10px 0 4px">${[['mill',vi?'Phay':'Mill'],['lathe',vi?'Tiện':'Lathe'],['grind',vi?'Mài':'Grind'],['edm','EDM']].map(([k,l])=>`<button data-tlcat="${k}" class="${cat===k?'on':''}">${l}</button>`).join('')}</div>
 <p class="sub" style="margin:4px 0 8px;font-size:12.5px">${vi?`Chỉ hiện cỡ ${u==='mm'?'hệ mét (mm)':'inch'} — đổi IN/MM ở trên cùng để xem bộ kia.`:`Showing ${u==='mm'?'metric (mm)':'inch'} sizes only — switch IN/MM at the top for the other set.`}</p>
 ${groups.map(g=>`<div class="tlg"><span class="tgl">${esc(TLG[g]?TLG[g][vi?0:1]:g)}</span><div class="tlrow">${items.filter(x=>x.g===g).map(x=>{const i=TLIB.indexOf(x),h=has(x);return`<button class="tgc ${h?'on':''}" data-tlib="${i}" title="${esc(lab(x))}">${h?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'+'} ${esc(lab(x).replace(/ (end mill|spiral point|reamer|ball end mill)$/,''))}</button>`;}).join('')}</div></div>`).join('')}
 </details>`;}
document.addEventListener('input',e=>{if(!e.target.classList||!e.target.classList.contains('fsspd'))return;const sp=$('#simSpeed');if(sp){sp.value=e.target.value;sp.dispatchEvent(new Event('input',{bubbles:true}));}else SIMSTATE.speed=+e.target.value;});
document.addEventListener('toggle',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('tlib'))TVIEW.libOpen=e.target.open;},true);
function tlibAdd(i){const x=TLIB[i],vi=LANG==='vi';if(!x)return;
 if(x.cat==='mill'){const ex=S.tools.find(t=>t.type===x.t.type&&Math.abs(t.dia-x.t.dia)<1e-4&&(x.t.type!=='tap'||Math.abs((t.pitch||0)-x.t.pitch)<1e-5));if(ex){toast((vi?'Đã có: T':'Already in list: T')+ex.num);return;}
  const t_={id:nid('t'),num:Math.max(0,...S.tools.map(t=>t.num))+1,...JSON.parse(JSON.stringify(x.t))};for(const k of['dia','loc','oal','cornerR','tipDia'])if(t_[k]!=null)t_[k]=+(+t_[k]).toFixed(5);S.tools.push(t_);toast(`T${t_.num} · ${t_.desc}`);}
 else if(x.cat==='lathe'){L0();if(S.ltools.find(t=>t.desc===x.t.desc)){toast(vi?'Đã có trong danh sách':'Already in list');return;}const n=Math.max(0,...S.ltools.map(t=>t.num))+1;S.ltools.push({num:n,...JSON.parse(JSON.stringify(x.t))});toast(`T${n} · ${x.t.desc}`);}
 else if(x.cat==='grind'){const mc=mach0();if(mc.type!=='grind'&&mc.type!=='cylgrind'){toast(vi?'Chọn máy mài trước':'Pick a grinder first');return;}S.mo=S.mo||{};S.mo[mc.id]={...(S.mo[mc.id]||{}),wheelD:+x.w.D.toFixed(4),wheelW:+x.w.W.toFixed(4)};toast(x.w.desc);}
 else if(x.cat==='edm'){W0().wire=x.wk;toast((WIRES[x.wk]||{}).name||x.wk);}
 persist();buildProgram();rTools();}

document.addEventListener('change',e=>{if(e.target.id==='tAll'){TVIEW.all=e.target.checked;rTools();}});
const TWHY={flat:['Flat end mill — the workhorse: pockets, walls, slots, adaptive roughing. Sharp corner leaves a square floor.','Dao phay đầu bằng — dao chính: hốc, vách, rãnh, phá thô adaptive. Góc vuông nên đáy và góc hốc vuông.'],
 ball:['Ball end mill — 3D curved surfaces and fillets. Not for flat floors (center has zero speed).','Dao cầu — bề mặt cong 3D và góc bo. Không dùng cho đáy phẳng (tâm dao tốc độ bằng 0).'],
 bull:['Bull nose (corner radius) — strong edge for roughing steel and 3D roughing; leaves a small fillet on the floor.','Dao bo góc — mép cắt khoẻ, phá thô thép và phá thô 3D; để lại góc bo nhỏ ở đáy.'],
 face:['Face mill — large diameter, flattens the top fast and makes it your Z0.','Dao phay mặt — đường kính lớn, làm phẳng mặt trên nhanh, tạo chuẩn Z0.'],
 drill:['Drill — makes round holes fast. Spot first; peck (G83) when deeper than 3× diameter.','Mũi khoan — khoan lỗ tròn nhanh. Khoan mồi trước; khoan mổ (G83) khi sâu hơn 3 lần đường kính.'],
 spot:['Spot drill — makes a small cone so the drill starts exactly on position and does not walk. Also small chamfers.','Mũi khoan mồi — tạo lỗ côn nhỏ để mũi khoan vào đúng vị trí, không bị trượt. Cũng vát mép nhỏ.'],
 chamfer:['Chamfer mill — breaks sharp edges (deburr) and makes 45° chamfers on edges and holes.','Dao vát mép — làm cùn cạnh sắc (bavia) và vát 45° ở cạnh và miệng lỗ.'],
 tap:['Tap — cuts threads in a drilled hole (G84). Use the tap-drill chart for the hole size.','Mũi taro — cắt ren trong lỗ đã khoan (G84). Tra bảng mũi khoan taro để chọn lỗ.'],
 reamer:['Reamer — finishes a hole to an exact size (±.0005) and smooth wall. Drill .010–.015 under first.','Mũi doa — làm lỗ đúng kích thước chính xác (±.0005) và trơn. Khoan nhỏ hơn .010–.015 trước.'],
 boring:['Boring head/bar — adjusts to any hole size, fixes position and roundness; best for tight big holes.','Đầu móc lỗ / cây móc — chỉnh được mọi cỡ lỗ, sửa vị trí và độ tròn; tốt cho lỗ lớn dung sai chặt.'],
 cornerround:['Corner rounding mill — makes a radius on outside edges instead of a chamfer.','Dao bo cạnh — tạo góc bo tròn ở cạnh ngoài thay vì vát mép.'],
 turn:['Turning insert — OD facing, roughing (80° C) and finishing/profiling (35° V).','Mảnh tiện ngoài — tiện mặt, tiện thô (80° C) và tiện tinh/biên dạng (35° V).'],
 groove:['Grooving insert — O-ring and snap-ring grooves, plunge straight in X.','Mảnh tiện rãnh — rãnh gioăng O-ring, rãnh phe, ăn thẳng theo X.'],
 thread:['Threading insert — 60° threads with G76/G32, many light passes.','Mảnh tiện ren — ren 60° bằng G76/G32, nhiều lượt nhẹ.'],
 part:['Part-off blade — cuts the finished part from the bar; slow the feed near center.','Dao cắt đứt — cắt chi tiết khỏi phôi thanh; giảm feed khi gần tâm.'],
 bore:['Boring bar — opens and finishes inside diameters (ID).','Dao tiện lỗ — mở rộng và tiện tinh lỗ trong (ID).']};
const twhy=(type)=>{const w=TWHY[type];return w?(LANG==='vi'?w[1]:w[0]):'';};
const tUsedBy=(id)=>S.ops.filter(o=>o.on&&o.tool===id).map(o=>opLabel(o.type)).filter((v,i,a)=>a.indexOf(v)===i);
function editTool(id){
 const x=toolById(id);if(!x)return;const L=(k,v)=>inp(k,fl(v),`data-tl="${id}" data-k="${k}" data-u="L"`),N=(k,v)=>inp(k,v??'',`data-tl="${id}" data-k="${k}" data-u="N"`);
 const types=['flat','ball','bull','face','drill','spot','chamfer','tap','reamer','boring','cornerround','threadmill','keyseat','probe'];
 openSheet(`<div class="grab"></div><div class="grid g2b grid" style="grid-template-columns:minmax(0,1fr)"><div class="big" style="height:300px;position:relative;padding:0;overflow:hidden"><canvas id="tl3d" data-tl="${x.id}" style="width:100%;height:100%;display:block;cursor:grab"></canvas><div id="tl3dFb" style="display:none"></div><span class="sub" style="position:absolute;left:10px;bottom:8px;font-size:12px">${LANG==='vi'?'Kéo để xoay · 3D':'Drag to rotate · 3D'}</span></div>
 <div class="big" style="height:240px;display:grid;place-items:center;color:var(--ink)" id="tlPic">${toolSVG(x,{dims:true,holder:true})}</div>
 ${(()=>{const h=HOLDERS[holderOf(x)],vi=LANG==='vi',bad=(x.dia||0)>h.max+1e-6,long=stickOf(x)>(x.dia||0.25)*4;return`<div class="card" style="--cc:#2457d6;margin:0 0 10px"><b>${vi?'Tại sao dùng đầu kẹp này?':'Why this holder?'} · ${esc(holderName(x))}</b><p style="margin:6px 0 0;line-height:1.5">${esc(h.why[vi?1:0])}</p><p class="sub" style="margin:6px 0 0;font-size:13px">${vi?'Kẹp tới':'Capacity'} Ø${fl(h.max,3)} · ${vi?'độ đảo':'runout'} ${h.runout}" · ${vi?'đường kính đầu':'nose'} Ø${fl(h.d,2)}${h.gauge?` · gauge ${fl(h.gauge,2)}`:''}</p>${bad?`<p style="margin:6px 0 0;color:var(--bad);font-weight:700">⚠ ${vi?'Dao lớn hơn khả năng kẹp':'Tool is larger than holder capacity'} (${fl(h.max,3)})</p>`:''}${long?`<p style="margin:6px 0 0;color:#b54200;font-weight:600">${vi?'Dao nhô dài hơn 4×D — dễ rung, nên giảm feed hoặc dùng dao/đầu kẹp ngắn hơn.':'Stick-out over 4×D — chatter risk; lower feed or use a shorter setup.'}</p>`:''}</div>`;})()}
 <div class="card" style="--cc:#ff6a13;margin:0 0 10px"><b>${LANG==='vi'?'Tại sao dùng dao này?':'Why use this tool?'}</b><p style="margin:6px 0 0;line-height:1.5">${esc(twhy(x.type))}</p>${tUsedBy(x.id).length?`<p class="sub" style="margin:6px 0 0">${LANG==='vi'?'Đang dùng cho: ':'Used for: '}${esc(tUsedBy(x.id).join(', '))}</p>`:''}${(()=>{const m=mat(),hard=['ss304','ss316','ss174','in718','ti64','s4140','a2','s4340'].includes(m.id);const soft=['al6061','al7075','al2024','al5052','mic6','delrin','brass','cu110','brz932'].includes(m.id);const tip=soft?(LANG==='vi'?'Vật liệu mềm: dao 2–3 me, không phủ / ZrN, bóng me.':'Soft material: 2–3 flutes, uncoated / ZrN, polished flutes.'):hard?(LANG==='vi'?'Vật liệu cứng/dai: carbide 4–5 me phủ AlTiN, dao ngắn, nhiều nước làm mát.':'Hard/tough material: carbide 4–5 flutes AlTiN, short stick-out, lots of coolant.'):(LANG==='vi'?'Thép thường: carbide 4 me phủ TiAlN.':'Steel: carbide 4 flutes TiAlN.');return`<p class="sub" style="margin:6px 0 0">${esc((LANG==='vi'?m.vi:m.en)+': '+tip)}</p>`;})()}</div>
 <div class="fields">${N('num',x.num)}<label class="f">${t('type')}<select data-tl="${id}" data-k="type">${types.map(k=>`<option ${k===x.type?'selected':''}>${k}</option>`).join('')}</select></label>
 <label class="f" style="grid-column:1/-1">${t('desc')}<input data-tl="${id}" data-k="desc" data-u="S" value="${esc(x.desc)}"></label>
 <label class="f">${LANG==='vi'?'Hãng':'Vendor'}<input data-tl="${id}" data-k="vendor" data-u="S" value="${esc(x.vendor||'')}"></label><label class="f">${LANG==='vi'?'Mã hàng':'Part no.'}<input data-tl="${id}" data-k="partNo" data-u="S" value="${esc(x.partNo||'')}"></label><label class="f" style="grid-column:1/-1">${LANG==='vi'?'Ghi chú':'Notes'}<input data-tl="${id}" data-k="notes" data-u="S" value="${esc(x.notes||'')}"></label>
 <label class="f" style="grid-column:1/-1">${LANG==='vi'?'Đầu kẹp dao':'Tool holder'} (${mTaper()})<select data-tl="${id}" data-k="holder">${Object.entries(HOLDERS).map(([k,h])=>`<option value="${k}" ${k===holderOf(x)?'selected':''}>${esc(LANG==='vi'?h.vi:h.en)}${(x.dia||0)>h.max+1e-6?' ⚠':''}</option>`).join('')}</select></label>
 <label class="f">${LANG==='vi'?'Độ nhô dao':'Stick-out'}<input inputmode="decimal" data-tl="${id}" data-k="stick" data-u="L" value="${fl(stickOf(x),3)}"></label>
 ${L('dia',x.dia)}${N('flutes',x.flutes)}<label class="f">${t('tmat')}<select data-tl="${id}" data-k="mat"><option value="carbide" ${x.mat!=='hss'?'selected':''}>Carbide</option><option value="hss" ${x.mat==='hss'?'selected':''}>HSS / Cobalt</option></select></label>
 <label class="f">${t('coat')}<select data-tl="${id}" data-k="coat">${Object.keys(COATS).filter(k=>k!=='hss').map(k=>`<option ${k===(x.coat||'none')?'selected':''}>${k}</option>`).join('')}</select></label>
 ${L('loc',x.loc)}${L('oal',x.oal)}${['bull','cornerround'].includes(x.type)?L('cornerR',x.cornerR):''}${['drill','spot','chamfer'].includes(x.type)?N('tipAngle',x.tipAngle):''}${['chamfer','cornerround'].includes(x.type)?L('tipDia',x.tipDia):''}${x.type==='tap'?L('pitch',x.pitch):''}</div>
 <div class="row" style="justify-content:space-between"><button class="btn" data-deltool="${id}" style="color:var(--bad)">${IC.del}${t('del')}</button><button class="btn pri" data-act="closeSheet">${t('save')}</button></div></div>`);setTimeout(()=>pv3Wire('tl3d','tool'),60);
}
function openSheet(h){$('#sheetBody').innerHTML=h;$('#sheet').classList.add('on');}
function closeSheet(){$('#sheet').classList.remove('on');if(S.tab==='tools')rTools();}

/* ----- fixtures tab ----- */
function rFixtures(){
 const fx=S.fixture,types=FXTYPES;const fc=fixtureCheck();
 fxAutoApply();$('#main').innerHTML=`<h1>${t('fixTitle')}</h1><p class="sub">${t('fixSub')}</p>
 ${fxAdvCard()}
 <div class="fixgrid" style="margin-bottom:14px">${types.map(k=>`<button class="fx ${fx.type===k?'on':''}" data-fx="${k}"><canvas data-fxpv="${k}" style="width:100%;height:74px;display:block"></canvas><span style="display:none" class="fxsvg">${OLDFX.includes(k)?fixtureSVG(k,true):''}</span>${t(k)}<small style="display:block;font-size:11px;opacity:.7;font-weight:600">${FXAX[k]}</small></button>`).join('')}</div>
 <div class="grid g2"><div class="card big"><div style="position:relative;height:320px;margin:-4px -4px 8px"><canvas id="fx3d" style="width:100%;height:100%;display:block;cursor:grab"></canvas><span class="sub" style="position:absolute;left:8px;bottom:6px;font-size:12px">${LANG==='vi'?'Kéo để xoay · 3D':'Drag to rotate · 3D'}</span></div><div id="fx3dFb" style="display:none">${fixtureSVG(fx.type)}</div>
  ${fc?`<div class="kpi" style="margin-top:10px"><div><span>${t('stickout')}</span><b>${fl(fc.so,3)}</b></div><div><span>${t('deep')}</span><b style="color:${fc.bad?'var(--bad)':'inherit'}">${fl(fc.deep,3)}</b></div></div>
  <p class="${fc.bad?'':'ok'}" style="font-weight:600;margin:10px 0 0;${fc.bad?'color:var(--bad)':''}">${fc.bad?t('fixBad'):t('fixOk')}${fc.low?' · '+t('fixLow'):''}</p>`:''}</div>
  <div class="grid" style="align-content:start"><div class="card"><div class="fields">${inp('viseSize',fl(fx.vise),'data-b="fixture.vise" data-u="L"')}${inp('jawH',fl(fx.jawH),'data-b="fixture.jawH" data-u="L"')}${inp('parH',fl(fx.parH),'data-b="fixture.parH" data-u="L"')}<label class="row" style="gap:8px;font-weight:600;font-size:14px;align-self:end;min-height:46px"><span class="sw"><input type="checkbox" id="parAuto" ${fx.parAuto?'checked':''}><i></i></span>${t('parAuto')}</label>
  ${inp('sz',fl(S.stock.z),'data-b="stock.z" data-u="L"')}${fx.type==='chuck4'?`<label class="row" style="gap:8px;font-weight:600;font-size:14px;align-self:end;min-height:46px"><span class="sw"><input type="checkbox" id="fxTail" ${fx.tail!==false?'checked':''}><i></i></span>${LANG==='vi'?'Có ụ động (kiểm tra va chạm)':'Tailstock (collision check)'}</label>`:''}</div>
  <label class="f" style="margin-top:10px">${t('notes')}<textarea data-b="fixture.notes" data-u="S">${esc(fx.notes)}</textarea></label></div>
  ${holdCard()}
  <div class="card"><h3>${t('zero')}</h3>${partSVG({mh:280})||`<p class="sub">${t('noPart')}</p>`}</div></div></div>`;setTimeout(()=>{pv3Wire('fx3d','fix');fxThumbs();},30);
}
function peakForce(){const m=mat(),p=C.mprops(m);let best={f:0,o:null};for(const o of S.ops){if(!o.on)continue;const tl=toolById(o.tool);if(!tl)continue;const k=KIND[o.type];
 let f=0;if(['drill','spot','tap','ream','bore'].includes(k))continue;/* thrust goes down into the parallels, friction holds the side force */f=C.sideForce(p.kc,tl.dia,Math.min(o.doc||tl.dia,Math.abs((o.zBot||0)-(o.zTop||0))||tl.dia),Math.min(o.woc||tl.dia,tl.dia),o.feed||1,o.rpm||1000);
 if(f>best.f)best={f,o,tl};}return best;}
function holdCard(){const fx=S.fixture,vi=LANG==='vi',pk=peakForce(),hold=C.fixtureHold(fx),sf=pk.f>0?hold/pk.f:99;const ok=sf>=3;
 const isV=['vise','softjaw'].includes(fx.type),isC=['clamps','plate'].includes(fx.type);
 return`<div class="card" style="--cc:${ok?'#1c9b5f':'#d93a3a'}"><h2>${vi?'Lực giữ phôi':'Holding force'}</h2>
 ${isV||isC?`<div class="fields">${isV?inp('clampF',fx.force||4000,'data-b="fixture.force" data-u="N"'):''}${isC?inp('clampN',fx.clamps||4,'data-b="fixture.clamps" data-u="N"'):''}</div>`:''}
 <div class="kpi" style="margin-top:10px"><div><span>${vi?'Lực giữ':'Holding'}</span><b>${Math.round(hold)} lbf</b></div><div><span>${vi?'Lực cắt lớn nhất':'Peak cut force'}</span><b>${Math.round(pk.f)} lbf</b></div><div><span>${vi?'Hệ số an toàn':'Safety factor'}</span><b style="color:${ok?'var(--ok)':'var(--bad)'}">${sf>=99?'—':sf.toFixed(1)}</b></div></div>
 <p class="sub" style="margin:8px 0 0;font-size:13px">${vi?'Lực giữ = hệ số ma sát × lực kẹp':'Holding = friction × clamping force'} (${isV?(fx.type==='softjaw'?'2 × 0.25':'2 × 0.20')+' × '+(fx.force||4000):isC?'0.25 × '+(fx.clamps||4)+' × 2000':fx.type==='collet'?'0.3 × 4000':'0.25 × 2 × 3000'}) · ${vi?'cần ≥ 3':'want ≥ 3'}${pk.o?` · ${vi?'mạnh nhất':'worst'}: ${esc(opLabel(pk.o.type))} T${pk.tl.num}`:''}</p>
 ${ok?'':`<p style="color:var(--bad);font-weight:700;margin:6px 0 0">${vi?'Kẹp chưa đủ chắc: tăng lực kẹp, thêm kẹp, hoặc giảm DOC/WOC/feed (hiệu suất thấp hơn).':'Not held well enough: more clamping, more clamps, or a lighter cut (lower performance).'}</p>`}</div>`;}

/* ----- simulator ----- */
const SIC={bp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18c3 0 3-6 6-6s3 6 6 6 3-8 6-8"/><path d="M8 4l4 3-4 3z" fill="currentColor"/></svg>',dev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/></svg>',gl:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l9 5v10l-9 5-9-5V7z" opacity=".35"/><path d="M12 2l9 5-9 5-9-5z"/><path d="M12 12v10l-9-5V7z" opacity=".7"/></svg>',"reset": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 12a8 8 0 1 0 2.3-5.6\"/><path d=\"M4 4v4h4\"/></svg>", "prev": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M19 4v16L9 12zM5 4h3v16H5z\"/></svg>", "next": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M5 4v16l10-8zM16 4h3v16h-3z\"/></svg>", "end": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M3 5v14l8-7zM11 5v14l8-7zM19 5h2v14h-2z\"/></svg>", "slow": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M4 15c0-4 3-7 7-7s7 3 7 7H4zM18 13h2a2 2 0 0 0 0-4M7 15v3M15 15v3\"/></svg>", "fast": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/></svg>", "path": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 18h6V6h6v12h6\"/></svg>", "all": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M12 3l9 5-9 5-9-5z\"/><path d=\"M3 13l9 5 9-5\"/></svg>", "rapid": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-dasharray=\"3 3\"><path d=\"M3 20L20 4\"/><path d=\"M12 4h8v8\" stroke-dasharray=\"0\"/></svg>", "tool": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"2\" width=\"8\" height=\"8\"/><path d=\"M8 10h8v8l-4 4-4-4z\"/><path d=\"M8 13l8-2M8 17l8-2\"/></svg>", "fix": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"15\" width=\"18\" height=\"5\"/><rect x=\"4\" y=\"7\" width=\"4\" height=\"8\"/><rect x=\"16\" y=\"7\" width=\"4\" height=\"8\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"4\" fill=\"currentColor\"/></svg>", "cube": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M12 2l9 5v10l-9 5-9-5V7z\"/><path d=\"M3 7l9 5 9-5M12 12v10\"/></svg>", "each": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M4 4v16l9-8zM15 4h3v16h-3zM20 4h2v16h-2z\"/></svg>"};
const SIMSTATE={sh:{bp:0,gl:1,dev:0,path:1,all:0,rapid:0,tool:1,fix:1,cube:1},stopAt:null,stopEach:0,axis:'3',dirty:true,playing:false,mode:'3d',yaw:-0.6,pitch:0.95,zoom:1,speed:2.5,color:'op',hd:false};
const TOOLCOL=['#e8590c','#2457d6','#1c9b5f','#a347d1','#d93a3a','#0aa3b5','#c48a00','#5c6bc0','#e0457b','#3d8b37','#7a5c3e','#00897b'];
let SIM=null;
/* height of the cutting edge above the tool tip at radius dd (same shape for heightmap and voxel sims) */
function tProf(tl){const r=Math.max(tl.dia/2,tl.type==='cornerround'?(tl.tipDia||0.1)/2+(tl.cornerR||0.06):0),ha=(tl.tipAngle||118)/2*Math.PI/180;
 switch(tl.type){case'ball':return dd=>r-Math.sqrt(Math.max(0,r*r-dd*dd));case'bull':{const c=tl.cornerR||0.03;return dd=>dd>r-c?c-Math.sqrt(Math.max(0,c*c-(dd-(r-c))**2)):0;}
  case'drill':case'spot':return dd=>dd/Math.tan(ha);case'chamfer':{const tr=(tl.tipDia||0)/2;return dd=>dd>tr?(dd-tr)/Math.tan(ha):0;}
  case'cornerround':{const tr=(tl.tipDia||0.1)/2,c=tl.cornerR||0.06;return dd=>dd<=tr?0:Math.sqrt(Math.max(0,c*c-(tr+c-dd)**2));}default:return null;}}
function toolKernel(tl,res){const r=Math.max(tl.dia/2,tl.type==='cornerround'?(tl.tipDia||0.1)/2+(tl.cornerR||0.06):0),n=Math.ceil(r/res),K=[];const ha=(tl.tipAngle||118)/2*Math.PI/180;
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=Math.hypot(i,j)*res;if(d>r+res*0.3)continue;const dd=Math.min(d,r);let z=0;
  switch(tl.type){case'ball':z=r-Math.sqrt(Math.max(0,r*r-dd*dd));break;case'bull':{const c=tl.cornerR||0.03;z=dd>r-c?c-Math.sqrt(Math.max(0,c*c-(dd-(r-c))**2)):0;break;}
   case'drill':case'spot':z=dd/Math.tan(ha);break;case'chamfer':{const tr=(tl.tipDia||0)/2;z=dd>tr?(dd-tr)/Math.tan(ha):0;break;}
   case'cornerround':{const tr=(tl.tipDia||0.1)/2,c=tl.cornerR||0.06;z=dd<=tr?0:Math.sqrt(Math.max(0,c*c-(tr+c-dd)**2));break;}
   default:z=0;}
  K.push(j,i,z);}return{K,r};}
function simInit(){if(SIMSTATE.axis==='4'){sim4Init();return;}
 const sr=stockRect(),W=sr[2]-sr[0],H=sr[3]-sr[1],res=Math.max(W,H)/(SIMSTATE.hd?620:380),nx=Math.ceil(W/res)+1,ny=Math.ceil(H/res)+1;
 const o2=SU()==='op2',top=o2?op2Left():S.stock.face,bot=o2?-S.stock.part:S.stock.face-S.stock.z;const h=new Float32Array(nx*ny).fill(top);if(o2&&!simInit._in){simInit._in=1;try{const C1=carryOP1();if(C1&&C1.nx===nx&&C1.ny===ny){const LO=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=C1.h[(ny-1-j)*nx+i];const k=j*nx+i;if(v>C1.bot+0.005){h[k]=top;LO[k]=-(v+S.stock.part);}else{h[k]=bot;LO[k]=bot;}}simInit._lo=LO;}}finally{simInit._in=0;}}
 VOX=null;SIM={sr,res,nx,ny,h,own:new Int16Array(nx*ny).fill(-1),top,bot,i:0,u:0,ker:{},crash:[],pos:[0,0,1],done:false,op:-1};SIM.lo=o2&&simInit._lo&&simInit._lo.length===nx*ny?simInit._lo:null;simInit._lo=null;SIMSTATE.dirty=false;SIM.ev=[];SIMSTATE._evn=0;simWasmAlloc();try{SIM.fx=simFixture(()=>[0,0,0],null,0).boxes.filter(b=>!b[6]&&b[5]>bot+0.002);}catch(_){SIM.fx=[];}
}
function holderHit(x,y,z,tl){const st=stickOf(tl),hz=z+st,R=HOLDERS[holderOf(tl)].d/2;if(hz>SIM.top+0.001)return;const{nx,ny,h,res,sr}=SIM;for(let a=0;a<12;a++){const px=x+R*Math.cos(a*0.5236),py=y+R*Math.sin(a*0.5236);const i=Math.round((px-sr[0])/res),j=Math.round((py-sr[1])/res);if(i<0||j<0||i>=nx||j>=ny)continue;if(h[j*nx+i]>hz+0.002){SIM.hcrash=SIM.hcrash||[];if(SIM.hcrash.length<200)SIM.hcrash.push([x,y,z]);simEv('holder',x,y,z);return;}}}
/* ---- Rust → WebAssembly kernel for stamping the tool into the stock (rust/sim.rs) ---- */
let SIMW=null;try{if(window.SIMWASM_B64&&window.WebAssembly&&!/nowasm/.test(location.search)){const b=Uint8Array.from(atob(window.SIMWASM_B64),c=>c.charCodeAt(0));SIMW=new WebAssembly.Instance(new WebAssembly.Module(b),{}).exports;}}catch(e){SIMW=null;}
function simWasmAlloc(){SIM.w=null;if(!SIMW||!SIM||SIM.rot)return;try{const mem=SIMW.memory,n=SIM.nx*SIM.ny;let off=131072;const al=b=>{const o=off;off+=Math.ceil(b/16)*16;return o;};
 const tis=[...new Set(CS().map(s=>s[7]))].filter(ti=>S.tools[ti]);const kers=tis.map(ti=>{const k=SIM.ker[ti]||(SIM.ker[ti]=toolKernel(S.tools[ti],SIM.res));return[ti,k.K];});
 const hO=al(n*4),oO=al(n*2),lO=SIM.lo?al(n*4):0,kO=kers.map(([ti,K])=>{const c=K.length/3;return[ti,al(c*8),al(c*4),c,K];});const need=off-mem.buffer.byteLength;if(need>0)mem.grow(Math.ceil(need/65536));
 const buf=mem.buffer,H=new Float32Array(buf,hO,n);H.set(SIM.h);SIM.h=H;const O=new Int16Array(buf,oO,n);O.set(SIM.own);SIM.own=O;if(SIM.lo){const L=new Float32Array(buf,lO,n);L.set(SIM.lo);SIM.lo=L;}
 const st0=Math.max(1,Math.ceil(Math.max(SIM.nx,SIM.ny)/640)),gx0=Math.floor((SIM.nx-1)/st0)+1,gy0=Math.floor((SIM.ny-1)/st0)+1,nv0=gx0*gy0;const zO=al(nv0*4),nO=al(nv0*12),iO=al(Math.max(1,(gx0-1)*(gy0-1))*24);const need2=off-mem.buffer.byteLength;if(need2>0){mem.grow(Math.ceil(need2/65536));}
 const W={h:hO,o:oO,l:lO,k:{},z:zO,n:nO,i:iO,nv:nv0};{const b2=mem.buffer;if(b2!==buf){SIM.h=new Float32Array(b2,hO,n);SIM.own=new Int16Array(b2,oO,n);if(SIM.lo)SIM.lo=new Float32Array(b2,lO,n);}}
 for(const[ti,oo,oz,c,K]of kO){const buf=mem.buffer;const I=new Int32Array(buf,oo,c*2),Z=new Float32Array(buf,oz,c);for(let q=0;q<c;q++){I[q*2]=K[q*3];I[q*2+1]=K[q*3+1];Z[q]=K[q*3+2];}W.k[ti]=[oo,oz,c];}SIM.w=W;}catch(e){console.warn('wasm sim off',e);SIM.w=null;}}
function stampAt(x,y,z,ti,rapid,oi){const tl=S.tools[ti];if(!tl)return;if(!rapid)holderHit(x,y,z,tl);
 if(SIM.w){const kk=SIM.w.k[ti];if(kk){if(z>SIM.top+0.0001)return;const ci=Math.round((x-SIM.sr[0])/SIM.res),cj=Math.round((y-SIM.sr[1])/SIM.res);if(SIMW.stamp(SIM.w.h,SIM.w.o,SIM.w.l,SIM.nx,SIM.ny,ci,cj,z,kk[0],kk[1],kk[2],oi,rapid?1:0,SIM.bot)){SIM.crash.push([x,y,z]);simEv('rapid',x,y,z);}return;}}
 let k=SIM.ker[ti];if(!k)k=SIM.ker[ti]=toolKernel(tl,SIM.res);if(z>SIM.top+0.0001)return;
 const ci=Math.round((x-SIM.sr[0])/SIM.res),cj=Math.round((y-SIM.sr[1])/SIM.res),K=k.K,nx=SIM.nx,ny=SIM.ny,h=SIM.h;
 for(let q=0;q<K.length;q+=3){const j=cj+K[q],i=ci+K[q+1];if(i<0||j<0||i>=nx||j>=ny)continue;const zz=z+K[q+2],id=j*nx+i;if(zz<h[id]){if(rapid){if(h[id]-zz>0.002){SIM.crash.push([x,y,z]);simEv('rapid',x,y,z);return;}}else{h[id]=(SIM.lo&&zz<=SIM.lo[id]+1e-4)?SIM.bot:zz;SIM.own[id]=oi;}}}}
function simEv(kind,x,y,z){const c=CS()[SIM.i];const last=SIM.ev[SIM.ev.length-1];if(last&&last.seg===SIM.i&&last.kind===kind)return;if(SIM.ev.length>=60)return;SIM.ev.push({kind,x,y,z,seg:SIM.i,op:c?c[9]:-1,g:c?c[6]:1});}
function fixHit(x,y,z,ti){const tl=S.tools[ti];if(!tl)return;const r=tl.dia/2,L=stickOf(tl)+((HOLDERS[holderOf(tl)]||{}).len||2);for(const b of SIM.fx){if(x>b[0]-r&&x<b[3]+r&&y>b[1]-r&&y<b[4]+r&&z<b[5]-0.001&&z+L>b[2]){simEv('fix',x,y,z);return;}}}
function simEvTxt(e){const vi=LANG==='vi',o=S.ops[e.op];return(o?(vi?'Bước ':'Op ')+(e.op+1)+' '+opLabel(o.type)+': ':'')+(e.kind==='rapid'?(vi?'G00 chạy nhanh xuyên qua phôi':'G00 rapid through the stock'):e.kind==='fix'?(vi?'dao chạm đồ gá':'tool hits the fixture'):(vi?'đầu kẹp chạm phôi':'holder hits the stock'))+` · X${fl(e.x,3)} Y${fl(e.y,3)} Z${fl(e.z,3)}`;}
function simEvList(){const el=$('#simEvs');if(!el||!SIM)return;const E=SIM.ev||[];el.style.display=E.length?'':'none';el.innerHTML=E.length?`<h2 style="color:var(--bad)">⚠ ${LANG==='vi'?'Va chạm':'Collisions'} (${E.length})</h2>${E.slice(0,30).map((e,i)=>`<div class="row" style="gap:8px;padding:6px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><b style="color:var(--bad);min-width:22px">${i+1}</b><span style="flex:1;font-size:14px">${esc(simEvTxt(e))}</span><button class="btn sm" data-simgo="${e.seg}">${LANG==='vi'?'Xem':'Show'}</button></div>`).join('')}<p class="sub" style="margin:8px 0 0;font-size:13px">${LANG==='vi'?'Sửa: nâng mặt phẳng an toàn (retract), đổi thứ tự bước, hoặc dời đồ gá / kẹp. Kiểm tra đồ gá dùng hình hộp gần đúng.':'Fix: raise the clearance plane, change the op order, or move the fixture / clamps. Fixture check uses approximate boxes.'}</p>`:'';}
/* ===== voxel stock: true 3D removal (undercuts, side and 5-axis cuts). Vertical tools carve whole columns along each move; tilted tools are stamped as a cylinder / ball along the move. ===== */
let VOX=null;
function voxInit(){if(!SIM||SIM.rot)return null;const sr=SIM.sr,W=sr[2]-sr[0],H=sr[3]-sr[1],D=Math.max(0.01,SIM.top-SIM.bot),n0=SIMSTATE.hd?150:100,res=Math.max(W,H,D)/n0,nx=Math.max(2,Math.ceil(W/res)),ny=Math.max(2,Math.ceil(H/res)),nz=Math.max(2,Math.ceil(D/res));
 VOX={sr,res,nx,ny,nz,z0:SIM.bot,v:new Uint8Array(nx*ny*nz).fill(1),crash:[],i:0,u:0,ver:0,meshVer:-1,mesh:null,cut:-1,key:CS()};return VOX;}
function voxCarveSeg(s,u0,u1){const tl=S.tools[s[7]];if(!tl)return;const rap=s[6]===0;let hit=0;const V=VOX,{res,nx,ny,nz,sr,z0,v}=V,r=Math.max(tl.dia/2,res*0.5),ball=tl.type==='ball'||tl.type==='bull',prof=tProf(tl);
 const A=[s[0]+(s[3]-s[0])*u0,s[1]+(s[4]-s[1])*u0,s[2]+(s[5]-s[2])*u0],B=[s[0]+(s[3]-s[0])*u1,s[1]+(s[4]-s[1])*u1,s[2]+(s[5]-s[2])*u1];
 let ax=[0,0,1];if(s.length>12&&s[10]!=null){const l=Math.hypot(s[10],s[11],s[12]);if(l>1e-9)ax=[s[10]/l,s[11]/l,s[12]/l];}
 const ci=x=>Math.floor((x-sr[0])/res),cj=y=>Math.floor((y-sr[1])/res),ck=z=>Math.floor((z-z0)/res);let ch=0;
 if(ax[2]>0.9999){// vertical tool: per column, lowest reach over the part of the move within reach
  const dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy;const i0=Math.max(0,ci(Math.min(A[0],B[0])-r)),i1=Math.min(nx-1,ci(Math.max(A[0],B[0])+r)),j0=Math.max(0,cj(Math.min(A[1],B[1])-r)),j1=Math.min(ny-1,cj(Math.max(A[1],B[1])+r));
  for(let j=j0;j<=j1;j++){const py=sr[1]+(j+0.5)*res;for(let i=i0;i<=i1;i++){const px=sr[0]+(i+0.5)*res;let zc=Infinity;
    const at=t=>{const qx=A[0]+dx*t-px,qy=A[1]+dy*t-py,d2=qx*qx+qy*qy;if(d2>r*r)return;const z=A[2]+(B[2]-A[2])*t+(prof?prof(Math.sqrt(d2)):0);if(z<zc)zc=z;};
    if(L2<1e-12){at(0);at(1);}else{const tc=Math.max(0,Math.min(1,((px-A[0])*dx+(py-A[1])*dy)/L2)),qx=A[0]+dx*tc-px,qy=A[1]+dy*tc-py,d2=qx*qx+qy*qy;if(d2<=r*r){const w=Math.sqrt((r*r-d2)/L2);at(tc);at(Math.max(0,tc-w));at(Math.min(1,tc+w));at(0);at(1);}}
    if(zc===Infinity)continue;const k0=Math.max(0,Math.ceil((zc-z0)/res-0.5));const base=(j*nx+i)*nz;for(let k=k0;k<nz;k++)if(v[base+k]){if(rap){hit=1;break;}v[base+k]=0;ch=1;}}}}
 else{// tilted tool: cylinder (with ball end) stamped along the move
  const Lh=Math.max(1,(SIM.top-SIM.bot)*2+1),len=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),n=Math.max(1,Math.ceil(len/(res*0.6)));
  for(let q=0;q<=n;q++){const t=q/n,P=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t],T=[P[0]+ax[0]*Lh,P[1]+ax[1]*Lh,P[2]+ax[2]*Lh];
   const i0=Math.max(0,ci(Math.min(P[0],T[0])-r)),i1=Math.min(nx-1,ci(Math.max(P[0],T[0])+r)),j0=Math.max(0,cj(Math.min(P[1],T[1])-r)),j1=Math.min(ny-1,cj(Math.max(P[1],T[1])+r)),k0=Math.max(0,ck(Math.min(P[2],T[2])-r)),k1=Math.min(nz-1,ck(Math.max(P[2],T[2])+r));
   const Pc=ball?[P[0]+ax[0]*r,P[1]+ax[1]*r,P[2]+ax[2]*r]:P;
   for(let i=i0;i<=i1;i++){const x=sr[0]+(i+0.5)*res-Pc[0];for(let j=j0;j<=j1;j++){const y=sr[1]+(j+0.5)*res-Pc[1],base=(j*nx+i)*nz;for(let k=k0;k<=k1;k++){if(!v[base+k])continue;const z=z0+(k+0.5)*res-Pc[2],d=x*ax[0]+y*ax[1]+z*ax[2],q2=x*x+y*y+z*z;
     if(d>=0?(q2-d*d<=r*r&&d<=Lh):(ball&&q2<=r*r)){if(rap){hit=1;continue;}v[base+k]=0;ch=1;}}}}}}
 if(ch)V.ver++;if(rap&&hit&&V.crash.length<200)V.crash.push(A);}
function voxCatchUp(){if(!VOX||VOX.key!==CS()||VOX.i>SIM.i)voxInit();if(!VOX)return;const c=CS(),tgt=SIM.i,tu=SIM.u;let guard=0;
 while((VOX.i<tgt||(VOX.i===tgt&&VOX.u<tu-1e-9))&&VOX.i<c.length&&guard++<4000){const s=c[VOX.i],end=VOX.i<tgt?1:tu;voxCarveSeg(s,VOX.u,end);if(end>=1){VOX.i++;VOX.u=0;}else VOX.u=end;}
 if(VOX.i<tgt)setTimeout(()=>{if(SIMSTATE.mode==='vox')voxDraw();},0);}
function voxMesh(){const V=VOX,{nx,ny,nz,res,sr,z0,v}=V,cut=SIMSTATE.voxCut??100,jMin=Math.min(ny-1,Math.floor(ny*(100-cut)/100)),jMax=ny;if(V.meshVer===V.ver&&V.cut===jMin)return V.mesh;
 const has=(i,j,k)=>i>=0&&j>=jMin&&k>=0&&i<nx&&j<jMax&&k<nz&&v[(j*nx+i)*nz+k]===1,F=[];const m=hexRGB(mat().color||'#b8c0c8').map(x=>x/255),cutC=[0.95,0.55,0.25];
 const X=i=>sr[0]+i*res,Y=j=>sr[1]+j*res,Z=k=>z0+k*res;
 for(let j=jMin;j<jMax;j++)for(let i=0;i<nx;i++){const base=(j*nx+i)*nz;for(let k=0;k<nz;k++){if(v[base+k]!==1)continue;const top=k===nz-1;
  if(!has(i,j,k+1))F.push([[X(i),Y(j),Z(k+1)],[X(i+1),Y(j),Z(k+1)],[X(i+1),Y(j+1),Z(k+1)],[X(i),Y(j+1),Z(k+1)],[0,0,1],top?m:cutC]);
  if(!has(i,j,k-1))F.push([[X(i),Y(j),Z(k)],[X(i),Y(j+1),Z(k)],[X(i+1),Y(j+1),Z(k)],[X(i+1),Y(j),Z(k)],[0,0,-1],k===0?m:cutC]);
  if(!has(i+1,j,k))F.push([[X(i+1),Y(j),Z(k)],[X(i+1),Y(j+1),Z(k)],[X(i+1),Y(j+1),Z(k+1)],[X(i+1),Y(j),Z(k+1)],[1,0,0],i===nx-1?m:cutC]);
  if(!has(i-1,j,k))F.push([[X(i),Y(j),Z(k)],[X(i),Y(j),Z(k+1)],[X(i),Y(j+1),Z(k+1)],[X(i),Y(j+1),Z(k)],[-1,0,0],i===0?m:cutC]);
  if(!has(i,j+1,k))F.push([[X(i),Y(j+1),Z(k)],[X(i),Y(j+1),Z(k+1)],[X(i+1),Y(j+1),Z(k+1)],[X(i+1),Y(j+1),Z(k)],[0,1,0],j===ny-1?m:cutC]);
  if(!has(i,j-1,k))F.push([[X(i),Y(j),Z(k)],[X(i+1),Y(j),Z(k)],[X(i+1),Y(j),Z(k+1)],[X(i),Y(j),Z(k+1)],[0,-1,0],j===0?m:j===jMin?[0.85,0.25,0.25]:cutC]);}}
 V.mesh=F;V.meshVer=V.ver;V.cut=jMin;return F;}
function voxDraw(){const cv=$('#svc');if(!cv||!SIM)return;const vi=LANG==='vi',dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 voxCatchUp();if(!VOX)return;const F=voxMesh(),sr=VOX.sr,span=Math.max(sr[2]-sr[0],sr[3]-sr[1],SIM.top-SIM.bot)*1.5/(SIMSTATE.zoom||1);
 const cam={cx:(sr[0]+sr[2])/2,cy:(sr[1]+sr[3])/2,zc:(SIM.top+SIM.bot)/2,yaw:SIMSTATE.yaw,pitch:SIMSTATE.pitch,span};cam.sc=Math.min(W,H)/span*0.95;
 const ok=glScene(g,W,H,dpr,cam,G=>{for(const f of F){G.tri(f[0],f[1],f[2],f[5],f[4]);G.tri(f[0],f[2],f[3],f[5],f[4]);}
  for(const q of VOX.crash){const R_=Math.max(0.04,VOX.res*1.5),c3=[0.95,0.15,0.15];G.tri([q[0]-R_,q[1],q[2]],[q[0]+R_,q[1],q[2]],[q[0],q[1],q[2]+R_*2],c3,[0,-1,0]);G.tri([q[0],q[1]-R_,q[2]],[q[0],q[1]+R_,q[2]],[q[0],q[1],q[2]+R_*2],c3,[1,0,0]);}
  const p=SIM.pos,s=CS()[Math.min(SIM.i,CS().length-1)],tl=s&&S.tools[s[7]];if(p&&tl){const r=tl.dia/2,n=16,h=Math.max(0.6,tl.dia*3),cc=[0.25,0.55,0.95];for(let a=0;a<n;a++){const a0=a/n*Math.PI*2,a1=(a+1)/n*Math.PI*2,q0=[p[0]+r*Math.cos(a0),p[1]+r*Math.sin(a0)],q1=[p[0]+r*Math.cos(a1),p[1]+r*Math.sin(a1)];
   G.tri([q0[0],q0[1],p[2]],[q1[0],q1[1],p[2]],[q1[0],q1[1],p[2]+h],cc,[Math.cos(a0),Math.sin(a0),0]);G.tri([q0[0],q0[1],p[2]],[q1[0],q1[1],p[2]+h],[q0[0],q0[1],p[2]+h],cc,[Math.cos(a0),Math.sin(a0),0]);}}});
 if(!ok){g.fillStyle='#9aa6b2';g.font='13px sans-serif';g.textAlign='center';g.fillText(vi?'Máy này chưa bật WebGL — dùng chế độ 3D thường':'WebGL is off on this device — use the normal 3D view',W/2,H/2);}
 g.fillStyle='#c9d1d9';g.font='11px sans-serif';g.textAlign='center';g.fillText(`Voxel ${VOX.nx}×${VOX.ny}×${VOX.nz} · ${vi?'cam = mặt đã cắt · đỏ = mặt cắt ngang':'orange = cut faces · red = section'}`,W/2,H-64);if(VOX.crash.length){g.fillStyle='#ff4d4d';g.font='bold 13px sans-serif';g.fillText(`⚠ ${VOX.crash.length} ${vi?'chỗ G00 chạy xuyên phôi (dấu đỏ)':'rapid move(s) through stock (red marks)'}`,W/2,H-82);}try{drawCube();}catch(_){}}
document.addEventListener('input',e=>{if(e.target.id!=='voxCut')return;SIMSTATE.voxCut=+e.target.value;voxDraw();});
function simAdvance(dist){if(SIMSTATE.axis==='4'){sim4Advance(dist);return;} // walk along segments by distance (inch)
 let left=dist;const lim=SIM.limit!=null?SIM.limit:CS().length;while(left>0&&SIM.i<lim){const s=CS()[SIM.i];const L=Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2]);const rem=L*(1-SIM.u);const take=Math.min(rem,left);const u0=SIM.u,u1=L>0?SIM.u+take/L:1;
  const n=Math.max(1,Math.ceil(take/(SIM.res*0.5)));for(let k=1;k<=n;k++){const u=u0+(u1-u0)*k/n;const x=s[0]+(s[3]-s[0])*u,y=s[1]+(s[4]-s[1])*u,z=s[2]+(s[5]-s[2])*u;if(s.length>10&&s[6]!==0)stamp5(x,y,z,s[10],s[11],s[12],s[7],s[9]);else stampAt(x,y,z,s[7],s[6]===0,s[9]);if(SIM.fx&&SIM.fx.length)fixHit(x,y,z,s[7]);SIM.pos=[x,y,z];}
  left-=take;SIM.u=u1;if(SIM.u>=1-1e-9){SIM.i++;SIM.u=0;}if(s[6]===0)left-=0;}
 if(SIM.i>=CS().length)SIM.done=true;}
function rSim(){if(SIMSTATE.mode==='top')SIMSTATE.mode='3d';if(mach().type==='lathe'){rLatheSim();return;}if(['grind','cylgrind'].includes(mach().type)){rGrind();return;}if(mach().type==='wire'){rWire();return;}
 if(!SEGS.length&&SEGS4.length)SIMSTATE.axis='4';if(!SEGS4.length)SIMSTATE.axis='3';
 const suBar=S.ops.some(o=>opSU(o)==='op2')?`<div class="seg" style="display:flex;margin-bottom:10px"><button class="${SU()==='op1'?'on':''}" data-su="op1" style="flex:1">OP1 · ${LANG==='vi'?'Mặt trên':'Top side'}</button><button class="${SU()==='op2'?'on':''}" data-su="op2" style="flex:1">OP2 · ${LANG==='vi'?'Lật mặt':'Flip side'}</button></div>`:'';
 if(!CS().length){$('#main').innerHTML=`<h1>${t('simTitle')}</h1>${suBar}${ncBar()}<p class="sub">${t('noProg')}</p><button class="btn pri" data-tab="program">${t('program')}</button>`;return;}
 $('#main').innerHTML=`<h1>${t('simTitle')}</h1>${suBar}${ncBar()}
 <div class="view" id="sv" style="height:min(62vh,600px)"><canvas id="svc"></canvas><div class="ovl bc fsplay">${[['simPrev','prev',LANG==='vi'?'Bước trước':'Previous op']].map(b=>`<button class="ib" data-act="${b[0]}" title="${b[2]}" aria-label="${b[2]}">${SIC[b[1]]}</button>`).join('')}<button class="ib play" data-act="simPlayFs" id="simPlayFs" aria-label="${t('play')}">${IC.play}</button>${[['simNext','next',LANG==='vi'?'Bước tiếp':'Next op'],['simEnd','end',LANG==='vi'?'Chạy tới cuối':'Run to end']].map(b=>`<button class="ib" data-act="${b[0]}" title="${b[2]}" aria-label="${b[2]}">${SIC[b[1]]}</button>`).join('')}<input type="range" class="fsspd" min="0" max="6" step="0.1" value="${SIMSTATE.speed}" aria-label="${t('speed')}"></div>
  <div class="ovl tl"><div class="seg" id="simMode"><button data-m="3d" class="${SIMSTATE.mode!=='vox'?'on':''}">${t('view3d')}</button>${SIMSTATE.axis==='4'?'':`<button data-m="vox" class="${SIMSTATE.mode==='vox'?'on':''}" title="${LANG==='vi'?'Phôi dạng khối nhỏ (voxel) — thấy được mặt khoét dưới, lỗ ngang, cắt 5 trục':'Voxel stock — shows undercuts, side cuts and 5-axis cuts'}">Voxel</button>`}</div>${SIMSTATE.mode==='vox'?`<label class="chip" style="margin-top:6px">${LANG==='vi'?'Cắt ngang':'Section'} <input type="range" id="voxCut" min="0" max="100" value="${SIMSTATE.voxCut??100}" style="width:110px"></label>`:''}<button class="btn sm ${SIMSTATE.hd?'pri':''}" data-act="simHD" title="${t('hd')}" aria-label="${t('hd')}" style="min-width:44px;padding:0 10px;font-weight:700">HD</button><button class="btn sm" data-vca="fit" title="${LANG==='vi'?'Vừa khung':'Fit'}" aria-label="FIT" style="min-width:44px;padding:0 10px"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg></button>${SEGS.length&&SEGS4.length?`<div class="seg"><button data-ax="3" class="${SIMSTATE.axis==='3'?'on':''}">XYZ</button><button data-ax="4" class="${SIMSTATE.axis==='4'?'on':''}">A</button></div>`:''}</div>
  <div class="ovl tr" style="top:${SIMSTATE.sh.cube?160:64}px;flex-direction:column;align-items:flex-end;gap:6px"><div style="display:flex;flex-direction:column;gap:6px"><button class="mini" data-zm="1.2">${IC.plus}</button><button class="mini" data-zm="0.83"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg></button></div></div><div id="vcube" style="position:absolute;right:12px;top:60px;z-index:3;width:84px;${SIMSTATE.sh.cube?'':'display:none'}"><canvas id="vcc" style="display:block;width:84px;height:84px;touch-action:none"></canvas></div>
  <div class="ovl bl"><span class="pill" id="simInfo"></span></div><div class="ovl br"><span class="pill" id="simCrash" style="display:none;color:var(--bad)">${t('crash')}</span></div></div>
 <div class="card" style="margin-top:12px"><div class="simbar">${[['simReset','reset',t('reset')],['simPrev','prev',LANG==='vi'?'Bước trước':'Previous op']].map(b=>`<button class="ib" data-act="${b[0]}" title="${b[2]}" aria-label="${b[2]}">${SIC[b[1]]}</button>`).join('')}<button class="ib play" id="simPlay" title="${t('play')}" aria-label="${t('play')}">${IC.play}</button>${[['simNext','next',LANG==='vi'?'Bước tiếp':'Next op'],['simEnd','end',LANG==='vi'?'Chạy tới cuối':'Run to end']].map(b=>`<button class="ib" data-act="${b[0]}" title="${b[2]}" aria-label="${b[2]}">${SIC[b[1]]}</button>`).join('')}</div>
  <div class="row" style="margin-top:10px;gap:8px;flex-wrap:nowrap"><i class="sico">${SIC.slow}</i><input type="range" id="simSpeed" min="0" max="6" step="0.1" value="${SIMSTATE.speed}" style="flex:1" aria-label="${t('speed')}"><i class="sico">${SIC.fast}</i></div>
  <input type="range" id="simScrub" min="0" max="${CS().length}" value="0" style="margin-top:6px">
  <div class="row" style="margin-top:6px"><span style="font-weight:600;font-size:14px">${t('colorBy')}</span><div class="seg" id="simColor">${[['op','byOp'],['tool','byTool'],['depth','byDepth']].map(([v,k])=>`<button data-sc="${v}" class="${SIMSTATE.color===v?'on':''}">${t(k)}</button>`).join('')}</div></div>
  ${(()=>{const vi=LANG==='vi',ck='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',chip=(on,attr,lab,tip)=>`<button class="tgc ${on?'on':''}" ${attr} title="${tip||lab}" aria-pressed="${on}">${ck}${lab}</button>`;
  const show=[['gl',vi?'Khối đặc':'Solid'],['path',vi?'Đường dao':'Toolpath'],['all',vi?'Toàn bộ':'Whole path'],['rapid',vi?'Chạy nhanh G0':'Rapids'],['tool',vi?'Dao':'Tool'],['fix',vi?'Đồ gá':'Fixture'],['cube',vi?'Khối xoay':'View cube']];
  return `<div class="tgg"><span class="tgl">${vi?'Hiển thị':'Show'}</span>${show.map(k=>chip(SIMSTATE.sh[k[0]],`data-shw="${k[0]}"`,k[1])).join('')}</div>
  <div class="tgg"><span class="tgl">${vi?'Kiểm tra':'Check'}</span>${(mach().axes||3)>=5?chip(!!SIMSTATE.kin,'data-act="simKin"',vi?'Bàn máy chuyển động':'Table motion',vi?'Khung nhìn xoay theo góc B / C của bàn máy':'The view turns with the table B / C angles'):''}${chip(SIMSTATE.sh.bp,'data-shw="bp"',vi?'Vẽ lại đường dao':'Backplot',vi?'Chạy đường dao (backplot) thay cho khối đặc':'Backplot instead of solid')}${chip(SIMSTATE.sh.dev,'data-shw="dev"',vi?'Sai lệch':'Deviation')}${chip(SIMSTATE.stopCrash!==false,'data-act="simStopCrash"',vi?'Dừng khi va chạm':'Stop on crash')}${chip(SIMSTATE.stopEach,'data-act="simEach"',vi?'Dừng mỗi bước':'Stop each op')}</div>`;})()}
  ${SIMSTATE.stopAt!=null?`<div style="margin-top:8px"><span class="pill" style="background:#8b4fd6;color:#fff">${LANG==='vi'?'Dừng sau bước':'Stop after op'} ${SIMSTATE.stopAt+1} <button data-act="simClrStop" style="border:0;background:none;color:#fff;font-weight:700;cursor:pointer">✕</button></span></div>`:''}
  <div class="legend" id="simLegend"></div></div>
 <div class="card" id="simEvs" style="margin-top:12px;display:none;border-color:var(--bad)"></div>
 <div class="ops" id="simOps" style="margin-top:12px"></div>`;
 if(SIMSTATE.dirty||!SIM)simInit();
 const cv=$('#svc');const ro=new ResizeObserver(()=>simDraw());ro.observe(cv);
 const pts=new Map();cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);});
 cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;if(pts.size===1){if(SIMSTATE.mode==='3d'){SIMSTATE.yaw+=(e.clientX-p[0])*0.008;SIMSTATE.pitch=Math.max(0,Math.min(Math.PI/2,SIMSTATE.pitch+(e.clientY-p[1])*0.006));}}
  else{const o=[...pts.entries()].find(([k])=>k!==e.pointerId)[1];const d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(d0>0&&SETS().viewZoom)SIMSTATE.zoom=Math.max(0.3,Math.min(8,SIMSTATE.zoom*d1/d0));}
  pts.set(e.pointerId,[e.clientX,e.clientY]);simDraw();});
 const upP=e=>{pts.delete(e.pointerId);};cv.addEventListener('pointerup',upP);cv.addEventListener('pointercancel',upP);cv.addEventListener('wheel',e=>{e.preventDefault();SIMSTATE.zoom*=e.deltaY<0?1.1:0.9;simDraw();},{passive:false});
 const vc=$('#vcc');if(vc){vc.addEventListener('click',e=>{const r=vc.getBoundingClientRect();cubeClick(e.clientX-r.left,e.clientY-r.top);});vc.addEventListener('pointermove',e=>{const r=vc.getBoundingClientRect();const h=cubeHit(e.clientX-r.left,e.clientY-r.top);const k=h&&h[0]==='face'?h[1]:null;if(k!==SIMSTATE._vh){SIMSTATE._vh=k;drawCube();}vc.style.cursor=h?'pointer':'default';});}
 const ops=[...new Set(CS().map(s=>s[9]))].filter(i=>i>=0);
 $('#simOps').innerHTML=ops.map(i=>{const o=S.ops[i],tl=toolById(o.tool);return`<div class="op"><div class="oph" data-simop="${i}">${opIcon(o.type,OPCOL[i%OPCOL.length],i+1)}<span class="opt"><b>${esc(opLabel(o.type))}</b><span>T${tl.num} ${esc(tl.desc)}</span></span><button class="ib sm" data-simto="${i}" style="margin-left:auto;"${SIMSTATE.stopAt===i?'background:#8b4fd6;color:#fff':''}" title="${LANG==='vi'?'Chạy tới hết bước này':'Run to end of this op'}">${SIC.next}</button></div></div>`;}).join('');
 simLegend();simDraw();
 if((mach().axes||3)>=5&&!SIMSTATE.v4&&!(S.nc&&S.nc.on)){$('#main').insertAdjacentHTML('beforeend',k5Card());requestAnimationFrame(()=>{k5Init();k5Draw();});}
}
function simMarks(g,P){const E=(SIM&&SIM.ev)||[];E.forEach((e,i)=>{const p=P(e.x,e.y,e.z);g.save();g.beginPath();g.arc(p[0],p[1],11,0,7);g.fillStyle='rgba(217,58,58,.25)';g.fill();g.lineWidth=2.5;g.strokeStyle='#d93a3a';g.stroke();g.beginPath();g.moveTo(p[0]-6,p[1]-6);g.lineTo(p[0]+6,p[1]+6);g.moveTo(p[0]+6,p[1]-6);g.lineTo(p[0]-6,p[1]+6);g.stroke();g.fillStyle='#d93a3a';g.font='700 12px system-ui';g.fillText(String(i+1),p[0]+12,p[1]-10);g.restore();});}
function simLegend(){const el=$('#simLegend');if(!el)return;const used=[...new Set(CS().map(s=>s[9]))].filter(i=>i>=0);
 if(SIMSTATE.color==='op')el.innerHTML=used.map(i=>`<span><i class="dot" style="background:${OPCOL[i%OPCOL.length]}"></i>${i+1} ${esc(opLabel(S.ops[i].type))}</span>`).join('');
 else if(SIMSTATE.color==='tool'){const ts=[...new Set(used.map(i=>S.ops[i].tool))];el.innerHTML=ts.map(id=>{const k=S.tools.findIndex(x=>x.id===id),x=S.tools[k];return`<span><i class="dot" style="background:${TOOLCOL[k%TOOLCOL.length]}"></i>T${x.num} ${esc(x.desc)}</span>`;}).join('');}
 else el.innerHTML=`<span style="background:linear-gradient(90deg,${mat().color},#2a5aa0);color:#fff">Z0 → Z${fl(SIM?SIM.bot:0,3)}</span>`;}
function simJump(target){simInit();const sav=CS();let guard=0;while(SIM.i<target&&guard++<1e7){const s=CS()[SIM.i];simAdvance(Math.hypot(s[3]-s[0],s[4]-s[1],s[5]-s[2])*(1-SIM.u)+1e-9);}simDraw();}
let simRAF=0,simLast=0;
function simLoop(ts){if(!SIMSTATE.playing){return;}const dt=Math.min(0.1,(ts-(simLast||ts))/1000);simLast=ts;
 const ips=0.6*Math.pow(3,SIMSTATE.speed);simSetLimit();simAdvance(ips*dt);if(SIM.ev&&SIM.ev.length>SIMSTATE._evn){SIMSTATE._evn=SIM.ev.length;if(SIMSTATE.stopCrash!==false){SIMSTATE.playing=false;SIM.limit=null;updPlay();simDraw();simEvList();toast('⚠ '+simEvTxt(SIM.ev[SIM.ev.length-1]));return;}}if(SIM.done||(SIM.limit!=null&&SIM.i>=SIM.limit)){const hitStop=!SIM.done;SIMSTATE.playing=false;if(SIM.done){simDraw();try{SIMSTATE.snap=$('#svc').toDataURL('image/jpeg',0.85);}catch(_){}}if(hitStop&&SIMSTATE.stopAt!=null&&SIM.i>=opEnd(SIMSTATE.stopAt))SIMSTATE.stopAt=null;SIM.limit=null;updPlay();simDraw();if(hitStop){const nx=CS()[SIM.i];toast((LANG==='vi'?'Dừng sau bước ':'Stopped after op ')+(CS()[SIM.i-1]?CS()[SIM.i-1][9]+1:''));}rSimOpsMark();return;}
 if(ts-(simLoop.d||0)>(SIMSTATE.mode==='3d'?90:40)){simDraw();simLoop.d=ts;}
 simRAF=requestAnimationFrame(simLoop);}
function opEnd(oi){const c=CS();let e=-1;for(let k=c.length-1;k>=0;k--)if(c[k][9]===oi){e=k+1;break;}return e;}
function simSetLimit(){let lim=null;const c=CS();if(SIMSTATE.stopAt!=null){const e=opEnd(SIMSTATE.stopAt);if(e>SIM.i)lim=e;}
 if(SIMSTATE.stopEach){let cur=-1;for(let k=SIM.i;k<c.length;k++){if(c[k][9]>=0){cur=c[k][9];break;}}if(cur>=0){const e=opEnd(cur);if(e>SIM.i&&(lim==null||e<lim))lim=e;}}SIM.limit=lim;}
function rSimOpsMark(){$$('[data-simto]').forEach(b=>{const on=SIMSTATE.stopAt===+b.dataset.simto;b.style.background=on?'#8b4fd6':'';b.style.color=on?'#fff':'';});}
/* ----- view cube ----- */
let vcAnim=0;
function viewTo(yaw,pitch,zoom){const y0=SIMSTATE.yaw,p0=SIMSTATE.pitch,z0=SIMSTATE.zoom;let dy=yaw-y0;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const t0=performance.now();cancelAnimationFrame(vcAnim);
 if(SIMSTATE.mode==='top'){SIMSTATE.mode='3d';$$('#simMode button').forEach(b=>b.classList.toggle('on',b.dataset.m==='3d'));}
 const step=(ts)=>{const u=Math.min(1,(ts-t0)/280),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;SIMSTATE.yaw=y0+dy*e;SIMSTATE.pitch=p0+(pitch-p0)*e;if(zoom!=null)SIMSTATE.zoom=z0+(zoom-z0)*e;simDraw();if(u<1)vcAnim=requestAnimationFrame(step);};vcAnim=requestAnimationFrame(step);}
const VFACES=[['top',[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],['Top','Trên']],['bot',[0,0,-1],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]],['Bottom','Dưới']],['front',[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],['Front','Trước']],['back',[0,1,0],[[1,1,-1],[-1,1,-1],[-1,1,1],[1,1,1]],['Back','Sau']],['right',[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],['Right','Phải']],['left',[-1,0,0],[[-1,1,-1],[-1,-1,-1],[-1,-1,1],[-1,1,1]],['Left','Trái']]];
function vcProj(){const cy=Math.cos(SIMSTATE.yaw),sy=Math.sin(SIMSTATE.yaw),cp=Math.cos(SIMSTATE.pitch),sp=Math.sin(SIMSTATE.pitch);return(v,s,c)=>{const xr=v[0]*cy-v[1]*sy,yr=v[0]*sy+v[1]*cy;return[c+xr*s,c-(yr*cp+v[2]*sp)*s,yr*sp-v[2]*cp];};}
function drawCube(){const cv=$('#vcc');if(!cv||!SIMSTATE.sh.cube)return;const dpr=Math.min(2,devicePixelRatio||1),W=84;cv.width=W*dpr;cv.height=W*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,W);
 const P=vcProj(),s=19,c=42,vi=LANG==='vi';const dark=matchMedia('(prefers-color-scheme: dark)').matches&&!document.documentElement.classList.contains('light');
 // axis triad from back-left-bottom corner
 const o=[-1.15,-1.15,-1.15],ax=[[[1.75,-1.15,-1.15],'#d93a3a','X'],[[-1.15,1.75,-1.15],'#1c9b5f','Y'],[[-1.15,-1.15,1.75],'#2457d6','Z']];const O=P(o,s,c);
 const faces=VFACES.map(f=>{const n=P(f[1],1,0);return{f,vis:n[2]<-0.02,pts:f[2].map(v=>P(v,s,c)),nz:n[2]};}).filter(x=>x.vis).sort((a,b)=>b.nz-a.nz);
 for(const a of ax){const A=P(a[0],s,c);g.strokeStyle=a[1];g.lineWidth=2;g.beginPath();g.moveTo(O[0],O[1]);g.lineTo(A[0],A[1]);g.stroke();g.fillStyle=a[1];g.font='700 10px Barlow,sans-serif';g.fillText(a[2],A[0]+2,A[1]+3);}
 SIMSTATE._vc=faces;
 for(const F of faces){const p=F.pts,hov=SIMSTATE._vh===F.f[0];g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let k=1;k<4;k++)g.lineTo(p[k][0],p[k][1]);g.closePath();const l=Math.round(200+50*Math.min(1,-F.nz));g.fillStyle=hov?'#cfe0ff':`rgb(${l},${l},${Math.min(255,l+6)})`;g.fill();g.strokeStyle='#8a939b';g.lineWidth=1.2;g.stroke();
  const cx=(p[0][0]+p[2][0])/2,cy=(p[0][1]+p[2][1])/2,ux=(p[1][0]-p[0][0]),uy=(p[1][1]-p[0][1]),vx=(p[3][0]-p[0][0]),vy=(p[3][1]-p[0][1]);const area=Math.abs(ux*vy-uy*vx);if(area<70)continue;
  g.save();g.translate(cx,cy);g.transform(ux/(2*s),uy/(2*s),-vx/(2*s),-vy/(2*s),0,0);g.fillStyle='#14181c';g.font='700 9px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(F.f[3][vi?1:0],0,0);g.restore();}
 // corner dots for iso
 SIMSTATE._vcc=[];for(const sx of[-1,1])for(const sy_ of[-1,1])for(const sz of[1,-1]){const q=P([sx,sy_,sz],s,c);const vis=faces.some(F=>F.f[2].some(v=>v[0]===sx&&v[1]===sy_&&v[2]===sz));if(!vis)continue;const front=P([sx,sy_,sz],1,0)[2]<-0.5;if(!front)continue;SIMSTATE._vcc.push([q[0],q[1],sx,sy_,sz]);}}
function cubeHit(x,y){for(const q of SIMSTATE._vcc||[])if(Math.hypot(q[0]-x,q[1]-y)<9)return['corner',q];const F=(SIMSTATE._vc||[]).slice().reverse();for(const f of F){const p=f.pts;let ins=false;for(let i=0,j=3;i<4;j=i++){if(((p[i][1]>y)!==(p[j][1]>y))&&(x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]))ins=!ins;}if(ins)return['face',f.f[0]];}return null;}
function cubeClick(x,y){const h=cubeHit(x,y);if(!h)return;const snap=Math.round(SIMSTATE.yaw/(Math.PI/2))*(Math.PI/2);
 if(h[0]==='corner'){const q=h[1];viewTo(Math.atan2(-q[2],-q[3]),q[4]>0?0.96:Math.PI/2);return;}
 const V={top:[snap,0],bot:[snap,Math.PI/2],front:[0,Math.PI/2],back:[Math.PI,Math.PI/2],right:[-Math.PI/2,Math.PI/2],left:[Math.PI/2,Math.PI/2]}[h[1]];viewTo(V[0],V[1]);}
function updPlay(){for(const b of [$('#simPlay'),$('#simPlayFs')])if(b){b.innerHTML=SIMSTATE.playing?IC.pause:IC.play;b.title=SIMSTATE.playing?t('pause'):t('play');}}
function shade(nx_,ny_,nz_){const l=[-0.45,-0.55,0.7],ln=Math.hypot(...l);let d=(nx_*l[0]+ny_*l[1]+nz_*l[2])/ln/Math.hypot(nx_,ny_,nz_);return 0.5+0.62*Math.max(0,d);}
const _HXC={};function hexRGB(h){const k0=h;if(_HXC[k0])return _HXC[k0].slice();const r=_hexRGB(h);_HXC[k0]=r;return r.slice();}
function _hexRGB(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function cellColor(z,lum,ow){if(ow!=null&&ow>=0&&SIMSTATE.color!=='depth'&&SIM.top-z>0.0005){const o=S.ops[ow];const col=SIMSTATE.color==='tool'?TOOLCOL[Math.max(0,S.tools.findIndex(x=>x.id===(o&&o.tool)))%TOOLCOL.length]:OPCOL[ow%OPCOL.length];const c=hexRGB(col),b=hexRGB(mat().color);return[Math.min(255,(c[0]*0.62+b[0]*0.38)*lum),Math.min(255,(c[1]*0.62+b[1]*0.38)*lum),Math.min(255,(c[2]*0.62+b[2]*0.38)*lum)];}const base=hexRGB(mat().color),depth=(SIM.top-z)/Math.max(0.01,SIM.top-SIM.bot);const cut=SIM.top-z>0.0005;
 let r=base[0],g=base[1],b=base[2];if(cut){const k=Math.min(1,depth);r=r*(1-0.25*k)+40*0.25*k;g=g*(1-0.2*k)+90*0.2*k;b=b*(1-0.1*k)+200*0.1*k;}else{r=r*0.92+36*0.08;g=g*0.92+87*0.08;b=b*0.92+214*0.08;}
 return[Math.min(255,r*lum),Math.min(255,g*lum),Math.min(255,b*lum)];}
let SPINA=0;const spinOn=()=>{if(SIMSTATE.playing)SPINA+=0.35;};
function spinSpokes(g,cx,cy,r,ry){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(1.5,r*0.12);for(let k=0;k<3;k++){const a=SPINA+k*2.0944;g.beginPath();g.moveTo(cx+Math.cos(a)*r*0.15,cy+Math.sin(a)*(ry??r)*0.15);g.lineTo(cx+Math.cos(a)*r*0.92,cy+Math.sin(a)*(ry??r)*0.92);g.stroke();}}
function simDraw(){spinOn();if(SIMSTATE.axis==='4'){sim4Draw();return;}if(SIMSTATE.mode==='vox'){voxDraw();return;}
 const cv=$('#svc');if(!cv||!SIM)return;const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const{nx,ny,h,res,sr}=SIM;const s=CS()[Math.min(SIM.i,CS().length-1)];const ti=s?s[7]:-1,tl=S.tools[ti];
 if(SIMSTATE.mode==='top'){
  const img=g.createImageData(nx,ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,zl=h[j*nx+Math.max(0,i-1)],zr=h[j*nx+Math.min(nx-1,i+1)],zd=h[Math.max(0,j-1)*nx+i],zu=h[Math.min(ny-1,j+1)*nx+i];
   const lum=shade(-(zr-zl)/(2*res),-(zu-zd)/(2*res),1);const c=cellColor(h[k],lum,SIM.own[k]);const o=((ny-1-j)*nx+i)*4;img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2];img.data[o+3]=255;}
  const oc=document.createElement('canvas');oc.width=nx;oc.height=ny;oc.getContext('2d').putImageData(img,0,0);
  const sc=Math.min(W/nx,H/ny)*0.9*SIMSTATE.zoom,ox=(W-nx*sc)/2,oy=(H-ny*sc)/2;g.imageSmoothingEnabled=true;g.drawImage(oc,ox,oy,nx*sc,ny*sc);
  const X=x=>ox+(x-sr[0])/res*sc,Y=y=>oy+(ny-1-(y-sr[1])/res)*sc;
  simPaths(g,(x,y,z)=>[X(x),Y(y)]);
  if(SIMSTATE.sh.fix&&['vise','softjaw'].includes(S.fixture.type)){g.fillStyle=S.fixture.type==='softjaw'?'rgba(201,162,74,.85)':'rgba(60,111,209,.85)';const jl=Math.max(sr[2]-sr[0]+0.8,S.fixture.vise||6)/res*sc,xc=(X(sr[0])+X(sr[2]))/2,jw=0.7/res*sc;g.fillRect(xc-jl/2,Y(sr[1]),jl,jw);g.fillRect(xc-jl/2,Y(sr[3])-jw,jl,jw);}
  simMarks(g,(x,y,z)=>[X(x),Y(y)]);
  if(tl&&SIMSTATE.sh.tool){const tr=tl.dia/2/res*sc;g.beginPath();g.arc(X(SIM.pos[0]),Y(SIM.pos[1]),tr,0,7);g.fillStyle='rgba(255,106,19,.35)';g.fill();g.strokeStyle='#ff6a13';g.lineWidth=2;g.stroke();spinSpokes(g,X(SIM.pos[0]),Y(SIM.pos[1]),Math.max(4,tr));}
 }else if(SIMSTATE.sh.gl&&glReady()){simGL(g,W,H,dpr,tl);
 }else{
  const st=Math.max(1,Math.ceil(Math.max(nx,ny)/(SIMSTATE.playing?120:(SIMSTATE.hd?230:170)))),cx=(sr[0]+sr[2])/2,cy=(sr[1]+sr[3])/2,zc=(SIM.top+SIM.bot)/2;
  const cyw=Math.cos(SIMSTATE.yaw),syw=Math.sin(SIMSTATE.yaw),cp=Math.cos(SIMSTATE.pitch),sp=Math.sin(SIMSTATE.pitch);
  const span=Math.max(sr[2]-sr[0],sr[3]-sr[1],S.stock.z*1.5)*(SIMSTATE.sh.fix?1.3:1);const sc=Math.min(W,H)/span*0.72*SIMSTATE.zoom;
  const P=(x,y,z)=>{const dx=x-cx,dy=y-cy,xr=dx*cyw-dy*syw,yr=dx*syw+dy*cyw,zz=z-zc;return[W/2+xr*sc,H*0.52-(yr*cp+zz*sp)*sc,yr*sp-zz*cp];};
  const gx=Math.floor((nx-1)/st),gy=Math.floor((ny-1)/st);const Z=(i,j)=>h[Math.min(ny-1,j*st)*nx+Math.min(nx-1,i*st)];const OW=(i,j)=>{let best=-1,bz=1e9;for(let jj=j*st;jj<Math.min(ny,(j+1)*st+1);jj++)for(let ii=i*st;ii<Math.min(nx,(i+1)*st+1);ii++){const k=jj*nx+ii;if(h[k]<bz){bz=h[k];best=SIM.own[k];}}return best;};const wx=i=>sr[0]+Math.min(nx-1,i*st)*res,wy=j=>sr[1]+Math.min(ny-1,j*st)*res;
  const quads=[];
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const z00=Z(i,j),z10=Z(i+1,j),z01=Z(i,j+1),z11=Z(i+1,j+1);const a=P(wx(i),wy(j),z00),b=P(wx(i+1),wy(j),z10),c=P(wx(i+1),wy(j+1),z11),d=P(wx(i),wy(j+1),z01);
   const lum=shade(-((z10+z11)-(z00+z01))/(2*st*res),-((z01+z11)-(z00+z10))/(2*st*res),1);quads.push([(a[2]+b[2]+c[2]+d[2])/4,[a,b,c,d],cellColor((z00+z10+z01+z11)/4,lum,OW(i,j))]);}
  const side=(pts,lum)=>{const c=hexRGB(mat().color).map(v=>v*lum);quads.push([pts.reduce((s,p)=>s+p[2],0)/pts.length,pts,c]);};
  for(let i=0;i<gx;i++){side([P(wx(i),wy(0),Z(i,0)),P(wx(i+1),wy(0),Z(i+1,0)),P(wx(i+1),wy(0),SIM.bot),P(wx(i),wy(0),SIM.bot)],0.62);side([P(wx(i),wy(gy),Z(i,gy)),P(wx(i+1),wy(gy),Z(i+1,gy)),P(wx(i+1),wy(gy),SIM.bot),P(wx(i),wy(gy),SIM.bot)],0.5);}
  for(let j=0;j<gy;j++){side([P(wx(0),wy(j),Z(0,j)),P(wx(0),wy(j+1),Z(0,j+1)),P(wx(0),wy(j+1),SIM.bot),P(wx(0),wy(j),SIM.bot)],0.55);side([P(wx(gx),wy(j),Z(gx,j)),P(wx(gx),wy(j+1),Z(gx,j+1)),P(wx(gx),wy(j+1),SIM.bot),P(wx(gx),wy(j),SIM.bot)],0.72);}
  const FX=SIMSTATE.sh.fix?simFixture(P,null,P((sr[0]+sr[2])/2,(sr[1]+sr[3])/2,(SIM.top+SIM.bot)/2)[2]):{pre:[],post:[]};
  const drawQ=(L)=>{L.sort((a,b)=>b[0]-a[0]);for(const q of L){const p=q[1],c=q[2];g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);g.closePath();const col=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;g.fillStyle=col;g.strokeStyle=col;g.lineWidth=0.6;g.fill();g.stroke();}};
  for(const b of FX.pre)drawQ(b);drawQ(quads);for(const b of FX.post)drawQ(b);
  // upcoming path
  simPaths(g,P);SIM._P=P;
  if(tl&&SIMSTATE.sh.tool){const[x,y,z]=SIM.pos,r=tl.dia/2,len=stickOf(tl);{const H=HOLDERS[holderOf(tl)],hr=H.d/2,hb=P(x,y,z+len),ht=P(x,y,z+len+H.len),hx=hr*sc,hy=Math.max(1,hr*sc*cp);const gh=g.createLinearGradient(hb[0]-hx,0,hb[0]+hx,0);gh.addColorStop(0,'#2b2f34');gh.addColorStop(.35,'#c9ced3');gh.addColorStop(.6,'#8a9198');gh.addColorStop(1,'#25292d');g.globalAlpha=.92;g.fillStyle=gh;g.fillRect(hb[0]-hx,ht[1],2*hx,hb[1]-ht[1]);g.beginPath();g.ellipse(hb[0],hb[1],hx,hy,0,0,Math.PI);g.fill();g.fillStyle='#d5d9dd';g.beginPath();g.ellipse(ht[0],ht[1],hx,hy,0,0,7);g.fill();g.globalAlpha=1;}const b0=P(x,y,z),t0=P(x,y,z+len);const rx=r*sc,ry=r*sc*cp;const grd=g.createLinearGradient(b0[0]-rx,0,b0[0]+rx,0);grd.addColorStop(0,'#555');grd.addColorStop(.35,'#f2f4f6');grd.addColorStop(.6,'#aab0b6');grd.addColorStop(1,'#444');
   const ey=Math.max(1,ry);g.fillStyle=grd;g.fillRect(b0[0]-rx,t0[1],2*rx,b0[1]-t0[1]);g.beginPath();g.ellipse(b0[0],b0[1],rx,ey,0,0,Math.PI);g.fill();g.fillStyle='#e3e7ea';g.beginPath();g.ellipse(t0[0],t0[1],rx,ey,0,0,7);g.fill();
   for(let k=0;k<4;k++){const a=SPINA+k*Math.PI/2;if(Math.cos(a)<0)continue;const xs=b0[0]+rx*Math.sin(a),xt=t0[0]+rx*Math.sin(a+0.9);g.strokeStyle='rgba(60,64,70,'+(0.25+0.45*Math.cos(a))+')';g.lineWidth=1.5;g.beginPath();g.moveTo(xs,b0[1]);g.lineTo(xt,t0[1]);g.stroke();}
   g.strokeStyle='#ff6a13';g.lineWidth=2;g.beginPath();g.ellipse(b0[0],b0[1],rx,Math.max(1,ry),0,0,7);g.stroke();spinSpokes(g,b0[0],b0[1],rx,Math.max(1,ry));}
 }
 if(SIMSTATE.mode!=='top'&&SIM._P)simMarks(g,SIM._P);
 if(SIMSTATE.sh.dev&&SIM._P){const dv=devStats();if(dv){const vi=LANG==='vi',P=SIM._P;const mk=(pt,col,lab)=>{if(!pt)return;const q=P(pt[0],pt[1],pt[2]);g.save();g.lineWidth=3;g.strokeStyle=col;g.beginPath();g.arc(q[0],q[1],13,0,7);g.stroke();g.fillStyle=col;g.font='700 12px system-ui';g.fillText(lab,q[0]+15,q[1]+4);g.restore();};
  if(dv.gouge>0.002)mk(dv.gougeAt,'#d93a3a',(vi?'lố ':'gouge ')+fl(dv.gouge,4));if(dv.rest>0.002)mk(dv.restAt,'#2457d6',(vi?'dư ':'rest ')+fl(dv.rest,3));
  const tx=[`✓ ${dv.okPct.toFixed(0)}% ${vi?'đạt':'in tol'}`,`${vi?'Dư max':'Max rest'} ${fl(dv.rest,3)}`,`${vi?'Lố max':'Max gouge'} ${fl(dv.gouge,4)}`];g.save();g.translate(0,52);g.fillStyle='rgba(20,24,28,.78)';g.fillRect(8,8,150,62);g.font='600 12px system-ui';[['#4cc27a',tx[0]],['#6fa0ff',tx[1]],['#ff6b6b',tx[2]]].forEach(([c,t_],i)=>{g.fillStyle=c;g.fillText(t_,16,26+i*18);});g.restore();}}
 const o=s&&s[9]>=0?S.ops[s[9]]:null;const info=$('#simInfo');
 if(info)info.textContent=(o?(s[9]+1)+' '+opLabel(o.type)+' · ':'')+(tl?'T'+tl.num+' · ':'')+'X'+fl(SIM.pos[0],3)+' Y'+fl(SIM.pos[1],3)+' Z'+fl(SIM.pos[2],3)+' · '+Math.round(SIM.i/CS().length*100)+'%';
 const cr=$('#simCrash');if(cr){const hc=(SIM.hcrash||[]).length;const ne=(SIM.ev||[]).length;cr.style.display=ne||SIM.crash.length||hc?'':'none';cr.textContent='⚠ '+ne+' '+(LANG==='vi'?'va chạm':'collision'+(ne===1?'':'s'));}simEvList();const sb=$('#simScrub');if(sb&&document.activeElement!==sb)sb.value=SIM.i;drawCube();
}


/* ----- WebGL solid renderer (depth-tested, lit) ----- */
const GL3={};
function glReady(){if(GL3.gl!==undefined)return!!GL3.gl;GL3.gl=null;try{const c=document.createElement('canvas');const o={antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true};let gl=c.getContext('webgl2',o),v2=!!gl;if(!gl){gl=c.getContext('webgl',o)||c.getContext('experimental-webgl',o);if(gl&&!gl.getExtension('OES_standard_derivatives'))gl=null;}if(!gl)return false;
 const H2=v2?'#version 300 es\n':'',IN=v2?'in':'attribute',VO=v2?'out':'varying',FI=v2?'in':'varying';
 const PROJ=`uniform vec4 uC;uniform vec4 uR;uniform vec4 uS;vec4 proj(vec3 p){float dx=p.x-uC.x,dy=p.y-uC.y;float xr=dx*uR.x-dy*uR.y,yr=dx*uR.y+dy*uR.x,zz=p.z-uC.z;float v=yr*uR.z+zz*uR.w,d=yr*uR.w-zz*uR.z;return vec4(2.*xr*uS.x/uS.y,-0.04+2.*v*uS.x/uS.z,d/uS.w,1.);}`;
 const vs=H2+`precision highp float;${IN} vec3 aP;${IN} vec3 aC;${IN} vec3 aN;${VO} vec3 vP;${VO} vec3 vC;${VO} vec3 vN;${PROJ}uniform float uOff;void main(){vP=aP;vC=aC;vN=aN;vec4 q=proj(aP);q.z-=uOff;gl_Position=q;}`;
 const fs=H2+(v2?'':'#extension GL_OES_standard_derivatives : enable\n')+`precision highp float;${FI} vec3 vP;${FI} vec3 vC;${FI} vec3 vN;uniform vec3 uV;uniform float uLine;${v2?'out vec4 oC;':''}
 void main(){vec3 c=vC;if(uLine>0.5){${v2?'oC':'gl_FragColor'}=vec4(c,1.);return;}vec3 N=length(vN)>0.5?normalize(vN):normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,uV)<0.)N=-N;
  vec3 L1=normalize(uV+vec3(-0.35,0.25,0.55)),L2=normalize(vec3(0.5,-0.4,0.9)),Hh=normalize(L1+uV);float df=max(dot(N,L1),0.),f2=max(dot(N,L2),0.),sp=pow(max(dot(N,Hh),0.),48.);
  float amb=0.30+0.12*N.z;vec3 col=c*(amb+0.62*df+0.16*f2)+vec3(0.33)*sp;float rim=pow(1.-max(dot(N,uV),0.),3.);col+=vec3(0.06)*rim;${v2?'oC':'gl_FragColor'}=vec4(min(col,vec3(1.)),1.);}`;
 const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(pr,0,'aP');gl.bindAttribLocation(pr,1,'aC');gl.bindAttribLocation(pr,2,'aN');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
 const U={};['uC','uR','uS','uV','uLine','uOff'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));Object.assign(GL3,{gl,c,pr,U,v2,u32:v2||!!gl.getExtension('OES_element_index_uint'),buf:{}});return true;}catch(e){console.warn('GL',e);GL3.gl=null;return false;}}
function glMesh(name,P,C,N,I){const gl=GL3.gl;let b=GL3.buf[name];if(!b){b=GL3.buf[name]={p:gl.createBuffer(),c:gl.createBuffer(),n:gl.createBuffer(),i:I?gl.createBuffer():null};}
 gl.bindBuffer(gl.ARRAY_BUFFER,b.p);gl.bufferData(gl.ARRAY_BUFFER,P,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,b.c);gl.bufferData(gl.ARRAY_BUFFER,C,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,b.n);gl.bufferData(gl.ARRAY_BUFFER,N||new Float32Array(P.length),gl.DYNAMIC_DRAW);
 if(I){if(!b.i)b.i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.DYNAMIC_DRAW);b.it=I instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;}b.n_=I?I.length:P.length/3;return b;}
function glDraw(b,mode,first,count){const gl=GL3.gl;[[0,b.p],[1,b.c],[2,b.n]].forEach(([l,o])=>{gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);});
 if(b.i){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(mode,count??b.n_,b.it,(first||0)*(b.it===gl.UNSIGNED_INT?4:2));}else gl.drawArrays(mode,first||0,count??b.n_);}
// geometry builders: triangle soup with explicit normals
function GB(){const P=[],C=[],N=[];return{P,C,N,tri(a,b,c,col,n){for(const v of[a,b,c]){P.push(v[0],v[1],v[2]);C.push(col[0],col[1],col[2]);const q=n?(n.length===3&&typeof n[0]==='number'?n:n[[a,b,c].indexOf(v)]):[0,0,0];N.push(q[0],q[1],q[2]);}},
 quad(a,b,c,d,col,n){this.tri(a,b,c,col,n);this.tri(a,c,d,col,n);},
 box(x0,y0,z0,x1,y1,z1,col){const q=this.quad.bind(this);q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,[0,0,1]);q([x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],col,[0,0,-1]);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col,[0,-1,0]);q([x1,y1,z0],[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],col,[0,1,0]);q([x0,y1,z0],[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],col,[-1,0,0]);q([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],col,[1,0,0]);},
 cyl(x,y,z0,z1,r0,r1,col,caps,seg){seg=seg||36;for(let k=0;k<seg;k++){const a0=k/seg*2*Math.PI,a1=(k+1)/seg*2*Math.PI,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);const p00=[x+r0*c0,y+r0*s0,z0],p01=[x+r0*c1,y+r0*s1,z0],p10=[x+r1*c0,y+r1*s0,z1],p11=[x+r1*c1,y+r1*s1,z1];this.tri(p00,p01,p11,col,[[c0,s0,0],[c1,s1,0],[c1,s1,0]]);this.tri(p00,p11,p10,col,[[c0,s0,0],[c1,s1,0],[c0,s0,0]]);if(caps&1)this.tri([x,y,z0],p01,p00,col,[0,0,-1]);if(caps&2)this.tri([x,y,z1],p10,p11,col,[0,0,1]);}},
 sphere(x,y,z,r,col,seg){seg=seg||24;for(let i=0;i<seg/2;i++)for(let k=0;k<seg;k++){const t0=Math.PI/2+i/(seg/2)*Math.PI/2,t1=Math.PI/2+(i+1)/(seg/2)*Math.PI/2,a0=k/seg*2*Math.PI,a1=(k+1)/seg*2*Math.PI;const V=(t,a)=>[Math.sin(t)*Math.cos(a),Math.sin(t)*Math.sin(a),Math.cos(t)];const n00=V(t0,a0),n01=V(t0,a1),n10=V(t1,a0),n11=V(t1,a1),pp=n=>[x+r*n[0],y+r*n[1],z+r*n[2]];this.tri(pp(n00),pp(n10),pp(n11),col,[n00,n10,n11]);this.tri(pp(n00),pp(n11),pp(n01),col,[n00,n11,n01]);}},
 rev(c,ax,prof,col,seg,caps){seg=seg||40;const M=(u,a,b)=>ax==='x'?[c[0]+u,c[1]+a,c[2]+b]:ax==='y'?[c[0]+b,c[1]+u,c[2]+a]:[c[0]+a,c[1]+b,c[2]+u],MN=(nu,na,nb)=>ax==='x'?[nu,na,nb]:ax==='y'?[nb,nu,na]:[na,nb,nu];
  for(let i=0;i<prof.length-1;i++){const[u0,r0]=prof[i],[u1,r1]=prof[i+1];if(Math.abs(u1-u0)<1e-9&&Math.abs(r1-r0)<1e-9)continue;const L=Math.hypot(u1-u0,r1-r0),nr=(u1-u0)/L,nu=-(r1-r0)/L;const cl=prof[i][2]||col;
   for(let k=0;k<seg;k++){const a0=k/seg*2*Math.PI,a1=(k+1)/seg*2*Math.PI,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);const p00=M(u0,r0*c0,r0*s0),p01=M(u0,r0*c1,r0*s1),p10=M(u1,r1*c0,r1*s0),p11=M(u1,r1*c1,r1*s1);
    const n0=seg<=8?[0,0,0]:MN(nu,nr*c0,nr*s0),n1=seg<=8?[0,0,0]:MN(nu,nr*c1,nr*s1);this.tri(p00,p01,p11,cl,[n0,n1,n1]);this.tri(p00,p11,p10,cl,[n0,n1,n0]);}}
  const cap=(u,r,sg,cl)=>{if(r<=1e-6)return;const n=MN(sg,0,0);for(let k=0;k<seg;k++){const a0=k/seg*2*Math.PI,a1=(k+1)/seg*2*Math.PI;this.tri(M(u,0,0),M(u,r*Math.cos(a0),r*Math.sin(a0)),M(u,r*Math.cos(a1),r*Math.sin(a1)),cl,n);}};
  if(caps&1)cap(prof[0][0],prof[0][1],-1,prof[0][2]||col);if(caps&2)cap(prof[prof.length-1][0],prof[prof.length-1][1],1,prof[prof.length-1][2]||col);},
 flutes(x,y,z0,z1,r,n,helixDeg,col,depth,pitch){const nz=Math.max(6,Math.min(60,Math.ceil((z1-z0)/(r*0.18)))),na=Math.max(36,n*16),k=Math.tan((helixDeg||0)*Math.PI/180)/Math.max(r,1e-3),dp=depth==null?0.2:depth;
  const R=(zz,a)=>{let rr=r*(1-dp*Math.pow(Math.max(0,Math.cos(n*(a-(zz-z0)*k))),5));if(pitch){const f=((zz-z0)/pitch)%1;rr*=0.9+0.1*(1-Math.abs(2*f-1)*2>0?1-Math.abs(2*f-1):0)*2;}return rr;};
  const V=(i,j)=>{const zz=z0+(z1-z0)*i/nz,a=j/na*2*Math.PI,rr=R(zz,a);return[x+rr*Math.cos(a),y+rr*Math.sin(a),zz];};
  for(let i=0;i<nz;i++)for(let j=0;j<na;j++){const a=V(i,j),b=V(i,j+1),c_=V(i+1,j+1),d=V(i+1,j);this.tri(a,b,c_,col,null);this.tri(a,c_,d,col,null);}},
 out(){return[new Float32Array(P),new Float32Array(C),new Float32Array(N)];}};}
/* ----- realistic tool + holder + spindle ----- */
const TCOL={tin:[0.86,0.68,0.26],altin:[0.36,0.34,0.44],tialn:[0.40,0.36,0.48],zrn:[0.80,0.74,0.52],black:[0.16,0.17,0.19],none:[0.80,0.82,0.85],dlc:[0.22,0.22,0.25]};
function toolCol(tl){const c=String(tl.coat||'').toLowerCase().replace(/[^a-z]/g,'');return TCOL[c]||(tl.mat==='hss'?[0.72,0.74,0.77]:TCOL.none);}
function glTool(G,tl,x,y,z,o){o=o||{};const r=tl.dia/2,ty=tl.type,col=toolCol(tl),shank=[0.83,0.85,0.88],stick=o.stick!=null?o.stick:stickOf(tl),loc=Math.min(stick,Math.max(tl.loc||tl.dia*2.5,r*0.6)),n=Math.max(1,tl.flutes||(ty==='drill'?2:3));
 const rs=ty==='face'?Math.min(r,0.75):Math.min(r,Math.max(0.125,r));let zt=z;
 if(ty==='face'){const bh=Math.max(0.6,Math.min(1.6,stick*0.6)),body=[0.30,0.32,0.35];G.rev([x,y,0],'z',[[z+0.06,r*0.82],[z+bh*0.55,r*0.95],[z+bh,r*0.62],[z+bh,0]],body,48,1);
  for(let k=0;k<n;k++){const a=k/n*2*Math.PI+0.3,ix=x+Math.cos(a)*(r-0.17),iy=y+Math.sin(a)*(r-0.17);G.box(ix-0.17,iy-0.17,z,ix+0.17,iy+0.17,z+0.2,[0.86,0.68,0.26]);G.box(ix-0.1,iy-0.1,z+0.2,ix+0.1,iy+0.1,z+0.45,[0.18,0.19,0.2]);}
  G.rev([x,y,0],'z',[[z+bh,0.6],[z+stick,0.6]],[0.55,0.58,0.62],32,2);return z+stick;}
 if(ty==='ball'){G.rev([x,y,0],'z',Array.from({length:13},(_,i)=>{const t=i/12*Math.PI/2;return[z+r-r*Math.cos(t),r*Math.sin(t)];}),col,40,0);zt=z+r;G.flutes(x,y,zt,z+loc,r,n,30,col,0.18);}
 else if(ty==='drill'||ty==='spot'||ty==='chamfer'||ty==='engrave'){const ang=(tl.tipAngle||(ty==='drill'?118:90))*Math.PI/360,td=(tl.tipDia||0)/2,hh=(r-td)/Math.tan(ang);G.rev([x,y,0],'z',[[z,td],[z+hh,r]],col,40,1);zt=z+hh;if(ty==='chamfer'||ty==='engrave'){G.rev([x,y,0],'z',[[zt,r],[zt+0.05,r*0.7],[z+loc,rs*0.7]],col,40,0);zt=z+loc;}else G.flutes(x,y,zt,z+loc,r,n,ty==='drill'?30:15,col,0.32);}
 else if(ty==='tap'){const lead=r*0.8;G.rev([x,y,0],'z',[[z,r*0.72],[z+lead,r]],col,40,1);G.flutes(x,y,z+lead,z+loc,r,n,0,col,0.3,tl.pitch||0.05);zt=z+loc;}
 else if(ty==='boring'){G.rev([x,y,0],'z',[[z,0],[z,r*0.55],[z+stick,r*0.55]],[0.25,0.26,0.28],32,0);G.box(x+r*0.2,y-0.05,z,x+r,y+0.05,z+0.12,[0.86,0.68,0.26]);return z+stick;}
 else{const cr=ty==='bull'?Math.min(r,tl.cornerR||0.03):0;if(cr>0){G.rev([x,y,0],'z',Array.from({length:7},(_,i)=>{const t=i/6*Math.PI/2;return[z+cr-cr*Math.cos(t),r-cr+cr*Math.sin(t)];}).map((p,i)=>i===0?[p[0],0]:p),col,40,0);}else G.rev([x,y,0],'z',[[z,0],[z,r]],col,40,0);zt=z+cr;G.flutes(x,y,zt,z+loc,r,n,ty==='reamer'?0:38,col,ty==='reamer'?0.12:0.22);}
 // neck + shank
 G.rev([x,y,0],'z',[[z+loc,r*0.92],[z+loc+0.04,rs*0.9],[z+stick,rs]],shank,36,0);return z+stick;}
function glHolder(G,tl,x,y,zb,o){o=o||{};const H=HOLDERS[holderOf(tl)]||HOLDERS.er32,kind=H.kind,len=H.len,d=H.d/2,stl=[0.50,0.53,0.57],dk=[0.22,0.23,0.25],nut=[0.62,0.65,0.68],zt=zb+len,tp=mTaper(),r=tl.dia/2,fr=tp==='R8'?1:1.18;
 if(kind==='er'){G.rev([x,y,0],'z',[[zb,r+0.06],[zb+0.06,d*0.78],[zb+0.55,d]],nut,8,1);G.rev([x,y,0],'z',[[zb+0.55,d],[zb+0.62,d*0.9],[zb+len*0.55,d*0.88],[zt,d*fr]],stl,40,0);}
 else if(kind==='shrink'){G.rev([x,y,0],'z',[[zb,r+0.09],[zb+len*0.7,Math.max(r+0.3,d*0.8)],[zt,d*fr]],stl,40,1);}
 else if(kind==='drill'){G.rev([x,y,0],'z',[[zb,r+0.05],[zb+0.35,d*0.55],[zb+0.9,d],[zb+len*0.6,d],[zb+len*0.6,d*0.75],[zt,d*0.75]],[0.30,0.31,0.33],40,1);}
 else if(kind==='tap'){G.rev([x,y,0],'z',[[zb,r+0.1],[zb+0.3,d*0.7],[zb+0.4,d],[zb+len*0.5,d],[zb+len*0.5+0.06,d*0.85],[zb+len*0.5+0.12,d],[zt,d]],[0.70,0.55,0.18],40,1);}
 else if(kind==='shell'){G.rev([x,y,0],'z',[[zb,d],[zt,d*1.1]],stl,40,1);G.box(x-0.12,y-d*0.9,zb-0.12,x+0.12,y-d*0.5,zb,dk);G.box(x-0.12,y+d*0.5,zb-0.12,x+0.12,y+d*0.9,zb,dk);}
 else if(kind==='boring'){G.rev([x,y,0],'z',[[zb+0.4,d],[zt,d]],stl,40,1);G.box(x-d*0.9,y-0.45,zb,x+d*0.9,y+0.45,zb+0.4,dk);}
 else if(kind==='r8'){G.rev([x,y,0],'z',[[zb,r+0.08],[zb+0.2,d],[zt,d]],stl,32,1);}
 else{G.rev([x,y,0],'z',[[zb,r+0.12],[zb+0.15,d*0.9],[zb+len*0.4,d],[zb+len*0.4,d*0.94],[zb+len*0.45,d],[zt,d*fr]],stl,40,1);if(kind==='weldon')G.box(x+d*0.85,y-0.14,zb+len*0.3,x+d*1.08,y+0.14,zb+len*0.5,dk);}
 let ztop=zt;
 if(tp!=='R8'&&!o.noTaper){const fl=1.25;G.rev([x,y,0],'z',[[zt,d*1.18],[zt+0.06,fl],[zt+0.24,fl],[zt+0.36,fl-0.12],[zt+0.48,fl],[zt+0.62,fl],[zt+0.62,0.85]],[0.40,0.42,0.45],48,2);ztop=zt+0.62;
  if(tp.includes('HSK'))G.rev([x,y,0],'z',[[ztop,0.95],[ztop+0.9,0.8]],[0.55,0.57,0.6],32,2);else G.rev([x,y,0],'z',[[ztop,0.85],[ztop+1.6,0.5]],[0.55,0.57,0.6],32,2);}
 if(o.spindle!==false){const sd=tp==='R8'?1.1:1.55;G.rev([x,y,0],'z',[[ztop+0.02,sd],[ztop+(o.spH||2.2),sd]],[0.16,0.17,0.19],48,1);}
 return zt;}
/* ----- realistic fixtures ----- */
function glTable(G,x0,y0,x1,y1,z){const c=[0.20,0.22,0.24],sl=[0.09,0.10,0.11],th=0.6,w=0.75,pitch=2.5;G.box(x0,y0,z-th-0.4,x1,y1,z-th,c);let y=y0;const slots=[];for(let yy=(y0+y1)/2-pitch*Math.floor((y1-y0)/2/pitch);yy<y1;yy+=pitch)if(yy>y0+0.5&&yy<y1-0.5)slots.push(yy);
 for(const ys of slots){if(ys-w/2>y)G.box(x0,y,z-th,x1,ys-w/2,z,c);G.box(x0,ys-w/2,z-th,x1,ys+w/2,z-th+0.05,sl);y=ys+w/2;}if(y<y1)G.box(x0,y,z-th,x1,y1,z,c);}
function glFixture(G,sr,bot,top){const fx=S.fixture,t=fx.type;if(!OLDFX.includes(t)){glFixtureMore(G,t,sr,bot,top);return;}const W=sr[2]-sr[0],H=sr[3]-sr[1],ext=Math.max(0.6,Math.min(W,H)*0.25),blue=[0.38,0.42,0.47],steel=[0.74,0.76,0.79],gp=[0.82,0.84,0.86],blk=[0.17,0.18,0.2];
 if(t==='vise'||t==='softjaw'){const fc=fixtureCheck(),par=Math.max(0.1,fx.parH||0.5),jawH=fx.jawH||1.75,jl=Math.max(W+0.8,(fx.vise||6)),xc=(sr[0]+sr[2])/2,plate=t==='softjaw'?[0.80,0.80,0.82]:steel;
  // the stock sits on parallels, the parallels sit on the vise ways; the jaw tops are jawH above the ways
  const base=bot-par,jt=Math.min(base+jawH,SIM.top-0.03),bedB=base-1.1,pt=0.35,mvT=1.7,fxT=1.5;
  // jaw plates (touch the stock faces) — full jaw height, bolted flush to the jaw bodies
  G.box(xc-jl/2,sr[1]-pt,base,xc+jl/2,sr[1],jt,plate);G.box(xc-jl/2,sr[3],base,xc+jl/2,sr[3]+pt,jt,plate);
  for(const[xs,yy]of[[-1,sr[1]-pt-0.001],[1,sr[1]-pt-0.001]])G.rev([xc+xs*jl*0.3,yy,(base+jt)/2],'y',[[-0.02,0.0],[-0.02,0.14],[0.0,0.14]],blk,6,0);
  for(const[xs,yy]of[[-1,sr[3]+pt+0.001],[1,sr[3]+pt+0.001]])G.rev([xc+xs*jl*0.3,yy,(base+jt)/2],'y',[[0,0.0],[0,0.14],[0.02,0.14]],blk,6,0);
  // movable jaw (front, −Y) and fixed jaw (back, +Y): solid bodies standing on the ways, tops flush with the plates
  G.box(xc-jl/2,sr[1]-pt-mvT,base,xc+jl/2,sr[1]-pt,jt-0.01,blue);G.box(xc-jl/2,sr[3]+pt,bedB,xc+jl/2,sr[3]+pt+fxT,jt-0.01,blue);
  // vise body: bed under everything, ways (ground top) between the jaws
  const yb0=sr[1]-pt-mvT-2.4,yb1=sr[3]+pt+fxT;G.box(xc-jl/2,yb0,bedB,xc+jl/2,yb1,base-0.002,blue);
  G.box(xc-jl/2+0.15,sr[1]-pt-mvT-2.4,base-0.002,xc-jl/2+0.75,sr[3]+pt,base,[0.66,0.69,0.73]);G.box(xc+jl/2-0.75,sr[1]-pt-mvT-2.4,base-0.002,xc+jl/2-0.15,sr[3]+pt,base,[0.66,0.69,0.73]);
  // screw nut block at the front end + screw + handle
  G.box(xc-1.0,yb0,base,xc+1.0,yb0+0.7,base+0.9,blue);G.rev([xc,yb0,base+0.45],'y',[[-1.2,0.0],[-1.2,0.3],[0,0.3],[0,0.4],[0.2,0.4]],blk,8,1);G.rev([xc,yb0-1.2,base+0.45],'x',[[-2.0,0.11],[2.0,0.11]],[0.6,0.62,0.65],16,3);
  // parallels on the ways under the stock
  G.box(sr[0]+0.1,sr[1]+0.02,base,sr[2]-0.1,sr[1]+Math.min(0.25,H*0.2),bot,gp);G.box(sr[0]+0.1,sr[3]-Math.min(0.25,H*0.2),base,sr[2]-0.1,sr[3]-0.02,bot,gp);
  glTable(G,xc-jl/2-3,yb0-2.5,xc+jl/2+3,yb1+2,bedB);}
 else if(t==='clamps'||t==='plate'){const px0=sr[0]-ext,py0=sr[1]-ext,px1=sr[2]+ext,py1=sr[3]+ext,pz=bot;G.box(px0,py0,pz-0.75,px1,py1,pz,t==='plate'?[0.60,0.63,0.67]:[0.36,0.38,0.42]);
  if(t==='plate')for(let x=px0+0.5;x<px1-0.2;x+=1)for(let y=py0+0.5;y<py1-0.2;y+=1){if(x>sr[0]-0.2&&x<sr[2]+0.2&&y>sr[1]-0.2&&y<sr[3]+0.2)continue;G.rev([x,y,pz],'z',[[-0.01,0.13],[0.003,0.13]],blk,12,2);}
  if(t==='clamps')for(const[x,y]of[[sr[0],sr[1]],[sr[2],sr[1]],[sr[0],sr[3]],[sr[2],sr[3]]]){const dx=x<sr[0]+W/2?-1:1,zt=bot+S.stock.z*0.98;
   G.box(Math.min(x-dx*0.15,x+dx*1.6),y-0.3,zt,Math.max(x-dx*0.15,x+dx*1.6),y+0.3,zt+0.32,blk);// strap
   G.rev([x+dx*0.85,y,0],'z',[[pz,0.19],[zt+0.75,0.19]],[0.55,0.57,0.6],16,2);G.rev([x+dx*0.85,y,0],'z',[[zt+0.32,0.4],[zt+0.36,0.4],[zt+0.36,0.3],[zt+0.62,0.3]],[0.7,0.72,0.75],6,2);
   for(let k=0;k<4;k++){const sx=x+dx*1.5;G.box(Math.min(sx,sx+dx*0.6),y-0.32,pz+k*(zt-pz)/4,Math.max(sx,sx+dx*0.6)+(dx>0?-k*0.1:k*0.1),y+0.32,pz+(k+1)*(zt-pz)/4,[0.75,0.55,0.18]);}}
  else for(const[x,y]of[[sr[0]-ext/2,(sr[1]+sr[3])/2],[sr[2]+ext/2,(sr[1]+sr[3])/2]]){G.box(x-0.25,y-0.5,pz,x+0.25,y+0.5,pz+0.45,[0.2,0.4,0.75]);G.rev([x,y,0],'z',[[pz+0.45,0.15],[pz+0.6,0.15]],blk,6,2);}
  glTable(G,px0-2,py0-2,px1+2,py1+2,pz-0.75);}
 else if(t==='angle'){G.box(sr[0]-0.3,sr[1]-1.1,bot-0.5,sr[2]+0.3,sr[1],bot+S.stock.z*0.8,[0.36,0.39,0.43]);G.box(sr[0]-0.3,sr[1]-1.1,bot-1.2,sr[2]+0.3,sr[3]+0.5,bot-0.5,[0.30,0.33,0.37]);for(const xx of[sr[0]-0.3,sr[2]+0.1])for(let k=0;k<5;k++)G.box(xx,sr[1]-1.1+k*0.2,bot-0.5,xx+0.2,sr[1]-1.1+(k+1)*0.2,bot-0.5+(5-k)*0.25,[0.33,0.36,0.4]);glTable(G,sr[0]-3,sr[1]-3,sr[2]+3,sr[3]+3,bot-1.2);}
 else if(t==='collet'){const xc=(sr[0]+sr[2])/2,yc=(sr[1]+sr[3])/2,r=Math.max(W,H)/2+0.4;G.rev([xc,yc,0],'z',[[bot-1.5,r*1.15],[bot,r*1.15]],blue,6,3);G.rev([xc,yc,0],'z',[[bot,r],[bot+0.25,r*0.9]],steel,40,2);glTable(G,xc-r-3,yc-r-3,xc+r+3,yc+r+3,bot-1.5);}}
function glScene(g,W,H,dpr,cam,build){if(!glReady())return false;const gl=GL3.gl,c=GL3.c;if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
 const cyw=Math.cos(cam.yaw),syw=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(GL3.pr);const U=GL3.U;
 gl.uniform4f(U.uC,cam.cx,cam.cy,cam.zc,0);gl.uniform4f(U.uR,cyw,syw,cp,sp);gl.uniform4f(U.uS,cam.sc,W,H,cam.span*4);gl.uniform3f(U.uV,-syw*sp,-cyw*sp,cp);gl.uniform1f(U.uLine,0);gl.uniform1f(U.uOff,0);
 const G=GB();build(G);const[a,cc,n]=G.out();glDraw(glMesh('scene',a,cc,n),gl.TRIANGLES);g.clearRect(0,0,W,H);g.drawImage(c,0,0,W,H);return true;}
/* 3D previews (tool sheet, fixtures tab): drag to rotate */
const PV3={yaw:-0.7,pitch:1.05,zoom:1},PVT={yaw:-0.5,pitch:1.32,zoom:1};const pvS=k=>k==='tool'?PVT:PV3;
function pv3Draw(id,kind){const cv=document.getElementById(id);if(!cv)return;const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 let cam,build;if(kind==='tool'){const tl=toolById(cv.dataset.tl);if(!tl)return;const st=stickOf(tl),hl=(HOLDERS[holderOf(tl)]||{len:2}).len,tot=st+hl+(mTaper()==='R8'?0.3:2.4);cam={cx:0,cy:0,zc:(st+hl+(mTaper()==='R8'?0:0.62))/2,yaw:PVT.yaw,pitch:PVT.pitch,span:(st+hl+0.9)*1.05/PVT.zoom};cam.sc=Math.min(W,H)/cam.span*0.95;build=G=>{const zt=glTool(G,tl,0,0,0);glHolder(G,tl,0,0,zt,{spindle:false});};}
 else{const sr=[0,0,S.stock.x,S.stock.y],bot=-S.stock.z;const ft=S.fixture.type,vz=['vise','softjaw'].includes(ft),bg=ft==='trunnion'?2.4:['tomb','chuck4'].includes(ft)?1.6:1,sp_=(Math.max(S.stock.x,S.stock.y)*1.5+(vz?8:5))*bg;cam={cx:S.stock.x/2,cy:S.stock.y/2-(vz?2.2:0.4),zc:-S.stock.z-0.6-(ft==='trunnion'?5:bg>1?2:0),yaw:PV3.yaw,pitch:PV3.pitch,span:sp_/PV3.zoom};cam.sc=Math.min(W,H)/cam.span*0.95;
  const mc=hexRGB(mat().color).map(v=>v/255);build=G=>{G.box(0,0,bot,S.stock.x,S.stock.y,0,mc);glFixture(G,sr,bot,0);};}
 if(!glScene(g,W,H,dpr,cam,build)){cv.style.display='none';const fb=document.getElementById(id+'Fb');if(fb)fb.style.display='';}}
function pv3Wire(id,kind){const cv=document.getElementById(id);if(!cv)return;let d=null;cv.style.touchAction='none';const V=pvS(kind);cv.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,yw:V.yaw,pt:V.pitch};cv.setPointerCapture(e.pointerId);});cv.addEventListener('pointermove',e=>{if(!d)return;V.yaw=d.yw+(e.clientX-d.x)*0.012;V.pitch=Math.min(1.57,Math.max(0.1,d.pt-(e.clientY-d.y)*0.01));pv3Draw(id,kind);});const up=()=>{d=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();V.zoom=Math.min(4,Math.max(0.4,V.zoom*(e.deltaY<0?1.1:0.9)));pv3Draw(id,kind);},{passive:false});pv3Draw(id,kind);}


/* ================= 5-axis machine view: trunnion (B tilts about Y) + rotary table (C about Z) carrying the part ================= */
const K5={i:0,b:0,c:0,tb:0,tc:0,yaw:-0.7,pitch:0.45,z:1,anim:null,play:false};
function k5Steps(){const on=S.ops.map((o,i)=>[o,i]).filter(([o])=>o.on&&opSU(o)===SU());return on.map(([o,i])=>{const sg=SEGS.find(q=>q[9]===i&&q[6]!==0)||SEGS.find(q=>q[9]===i);const cont=/flow5|swarf5|multi5|5ax/.test(o.type);return{o,i,b:cont&&!o.b?Math.max(8,Math.min(60,+(o.lean5||o.tilt||15)*3)):(+o.b||0),c:+o.c||0,cont,p:sg?[sg[0],sg[1],sg[2]]:null,label:(i+1)+' '+opLabel(o.type,o)};});}

/* 5-axis collision check (estimate): tool shank / holder / spindle nose vs the part, rotary table and trunnion at each op's B / C */
function k5M(){const m=S.k5m||{};const mm=S.units==='mm',k=mm?1/25.4:1;return{tableD:+m.tableD>0?+m.tableD:0,pivot:+m.pivot>0?+m.pivot:1.2,noseD:+m.noseD>0?+m.noseD:3.8,noseL:+m.noseL>0?+m.noseL:4,set:!!(S.k5m&&S.k5m.tableD)};}
function k5Frame(bDeg,cDeg){const M5=k5M(),sr=stockRect(),T=Math.max(0.3,S.stock.z||thick()),pw=sr[2]-sr[0],ph=sr[3]-sr[1],R=M5.tableD>0?M5.tableD/2/0.92:Math.max(3,Math.hypot(pw,ph)*0.62),pcx=(sr[0]+sr[2])/2,pcy=(sr[1]+sr[3])/2,zp=-M5.pivot;
 const B=bDeg*Math.PI/180,Cc=cDeg*Math.PI/180,cb=Math.cos(B),sb=Math.sin(B),cc=Math.cos(Cc),sc_=Math.sin(Cc);const rotC=p=>[p[0]*cc-p[1]*sc_,p[0]*sc_+p[1]*cc,p[2]],rotB=p=>{const z=p[2]-zp;return[p[0]*cb+z*sb,p[1],-p[0]*sb+z*cb+zp];};
 return{sr,T,R,pcx,pcy,zp,TB:p=>rotB(rotC(p)),TBc:rotB};}
function k5ToolZones(tl){const H_=HOLDERS[holderOf(tl)]||{d:1.5,len:2.5},st=stickOf(tl),loc=Math.min(st,Math.max(tl.loc||tl.dia*2.5,tl.dia*0.6)),sh=(tl.shank||tl.dia)/2;
 return[{k:'shank',z0:loc,z1:st,r:sh},{k:'holder',z0:st,z1:st+(H_.len||2.5),r:(H_.d||1.5)/2},{k:'spindle',z0:st+(H_.len||2.5),z1:st+(H_.len||2.5)+k5M().noseL,r:k5M().noseD/2}];}
const K5C={key:null,res:[]};
function k5Check(){const st=k5Steps(),key=[SEGS.length,SEGS[0]&&SEGS[0].join(),st.map(x=>x.b+','+x.c+','+x.i).join('|'),S.meshT?S.meshT.length:0,JSON.stringify(S.k5m||{})].join('#');if(K5C.key===key)return K5C.res;
 const res=st.map(stp=>{const o=stp.o,tl=toolById(o.tool);if(!tl)return{ok:true,n:0};const F=k5Frame(stp.b,stp.c),Z=k5ToolZones(tl);
  // obstacles in world (part frame → TB, cradle frame → TBc)
  const obs=[];const add=(q,w)=>obs.push([q,w]);
  const pm=S.meshT&&S.meshInfo?S.meshT:null;if(pm){const sc=S.meshInfo.sc||1,z_=S._zoff||[0,0];let zmin=1e9;for(const t of pm)for(let j=2;j<9;j+=3)zmin=Math.min(zmin,t[j]);const step=Math.max(1,Math.floor(pm.length/2500));for(let i=0;i<pm.length;i+=step){const t=pm[i];for(let k=0;k<9;k+=3)add(F.TB([t[k]*sc+z_[0]-F.pcx,t[k+1]*sc+z_[1]-F.pcy,(t[k+2]-zmin)*sc]),'part');}}
  else{const[x0,y0,x1,y1]=[F.sr[0]-F.pcx,F.sr[1]-F.pcy,F.sr[2]-F.pcx,F.sr[3]-F.pcy],n=10;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*j/n;add(F.TB([x,y,F.T]),'stock');}for(let i=0;i<=n;i++)for(let k=0;k<=4;k++){const z=F.T*k/4;for(const[x,y]of[[x0+(x1-x0)*i/n,y0],[x0+(x1-x0)*i/n,y1],[x0,y0+(y1-y0)*i/n],[x1,y0+(y1-y0)*i/n]])add(F.TB([x,y,z]),'stock');}}
  for(let r_=0.3;r_<=F.R*0.92;r_+=Math.max(0.25,F.R/10))for(let a=0;a<64;a++){const t=a/64*Math.PI*2;add(F.TB([r_*Math.cos(t),r_*Math.sin(t),0]),'table');}
  for(const sx of[-1,1])for(let i=0;i<=6;i++)for(let k=0;k<=4;k++)add(F.TBc([sx*(F.R+0.4),-1+2*i/6,F.zp-0.5+k/4]),'cradle');
  // tool tips from this op's cutting moves
  const tips=[];const segs=SEGS.filter(q=>q[9]===stp.i&&q[6]!==0);const every=Math.max(1,Math.floor(segs.length/300));for(let i=0;i<segs.length;i+=every){const q=segs[i];tips.push(F.TB([q[3]-F.pcx,q[4]-F.pcy,q[5]+(S.stock.z||F.T)]));}
  let hit=null;const partZ=new Set(['part','stock']);
  outer:for(const tp of tips)for(const[q,w]of obs){const dz=q[2]-tp[2];if(dz<0)continue;const rr=Math.hypot(q[0]-tp[0],q[1]-tp[1]);for(const z of Z){if(dz<z.z0||dz>z.z1)continue;if(z.k==='shank'&&w==='stock')continue;if(rr<z.r-0.005){hit={zone:z.k,obj:w,q,tp};break outer;}}}
  return{ok:!hit,hit,n:tips.length};});
 K5C.key=key;K5C.res=res;return res;}

document.addEventListener('change',e=>{const el=e.target.closest('[data-k5m]');if(!el)return;const k=el.dataset.k5m,v=+el.value,mm=S.units==='mm';S.k5m=S.k5m||{};if(v>0)S.k5m[k]=mm?v/25.4:v;else delete S.k5m[k];persist();K5C.key=null;const r_=$('#k5res');if(r_)r_.innerHTML=k5ResHTML();k5Draw();});
function k5ResHTML(){const vi=LANG==='vi',st=k5Steps();let R_=[];try{R_=k5Check();}catch(e){return'';}const ZN_={shank:vi?'Cán dao':'Shank',holder:vi?'Đầu kẹp':'Holder',spindle:vi?'Mũi trục chính':'Spindle nose'},ON_={part:vi?'chi tiết':'the part',stock:vi?'phôi':'the stock',table:vi?'mâm xoay':'the rotary table',cradle:vi?'nôi nghiêng':'the trunnion'};const bad=R_.filter(r=>!r.ok).length;
  return`<div style="margin-top:10px;display:grid;gap:4px"><b style="font-size:13px">${bad?'⚠ '+(vi?bad+' bước có thể va chạm':bad+' ops may collide'):'✓ '+(vi?'Không thấy va chạm ở các góc B / C':'No collisions found at these B / C angles')}</b>${st.map((s_,i)=>{const r=R_[i]||{ok:true};return`<div style="font-size:12.5px;display:flex;gap:6px;align-items:baseline"><span style="color:${r.ok?'var(--ok,#1c9b5f)':'#d93a3a'};font-weight:700">${r.ok?'✓':'⚠'}</span><span>${esc(s_.label)} · B${s_.b.toFixed(1)}° C${s_.c.toFixed(1)}°${r.ok?'':' — '+ZN_[r.hit.zone]+' '+(vi?'chạm':'hits')+' '+ON_[r.hit.obj]}</span></div>`;}).join('')}<span class="sub" style="font-size:11.5px">${vi?'Ước lượng theo kích thước dao, đầu kẹp và mô hình máy chung; kiểm lại với máy thật.':'Estimate from tool, holder and a generic machine model; confirm on the real machine.'}</span></div>`;}
function k5Card(){const vi=LANG==='vi',st=k5Steps(),cur=st[Math.min(K5.i,Math.max(0,st.length-1))],mc=mach();if(!st.length)return'';
 return`<div class="card" id="k5card" style="--cc:#e0457b;margin-top:14px"><h2>${vi?'Máy 5 trục — bàn nghiêng xoay':'5-axis machine — tilting rotary table'}</h2>
 <div class="view" style="height:min(48vh,420px);position:relative"><canvas id="k5c" style="touch-action:none;cursor:grab"></canvas><div class="ovl bl"><span class="pill" id="k5i">${esc(cur.label)} · B${K5.b.toFixed(1)}° C${K5.c.toFixed(1)}°</span></div></div>
 <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center"><button class="btn sm" data-k5="prev" aria-label="${vi?'Bước trước':'Previous'}">◀</button><button class="btn sm pri" data-k5="play">${K5.play?'❚❚':'▶'} ${vi?'Chạy các góc':'Run angles'}</button><button class="btn sm" data-k5="next" aria-label="${vi?'Bước tiếp':'Next'}">▶</button><span class="sub" style="font-size:12.5px">${esc(mc.name)} · B ${mc.bMin??'−'}…${mc.bMax??'+'}° · C 360°</span></div>
 <div id="k5res">${k5ResHTML()}</div>
 <details style="margin-top:10px"><summary style="font-size:13px;font-weight:700;cursor:pointer">${vi?'Kích thước máy của anh':'Your machine sizes'} ${k5M().set?'✓':''}</summary><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${[['tableD',vi?'Ø mâm xoay':'Rotary table Ø',k5M().tableD||''],['pivot',vi?'Trục B dưới mặt bàn':'B axis below table top',k5M().pivot],['noseD',vi?'Ø mũi trục chính':'Spindle nose Ø',k5M().noseD],['noseL',vi?'Dài mũi trục chính':'Spindle nose length',k5M().noseL]].map(([k,l,v])=>`<label class="f" style="min-width:130px">${l} (${ulab()})<input type="number" step="any" min="0" data-k5m="${k}" value="${v===''?'':fl(v,3)}" placeholder="${vi?'tự động':'auto'}"></label>`).join('')}</div><p class="sub" style="font-size:12px;margin:6px 0 0">${vi?'Lấy số trong sổ tay máy (bản vẽ bàn và trục chính). Để trống Ø mâm = app tự ước theo phôi.':'Take these from the machine manual (table and spindle drawings). Leave the table Ø empty to size it from the stock.'}</p></details>
 <p class="sub" style="margin:8px 0 0;font-size:12.5px">${vi?'Bàn nghiêng (B) và mâm xoay (C) mang chi tiết; đầu dao luôn đứng thẳng. Kéo để xoay khung nhìn, cuộn để phóng.':'The trunnion (B) and rotary table (C) carry the part; the spindle stays vertical. Drag to orbit, wheel to zoom.'}</p></div>`;}
function k5Draw(){const cv=$('#k5c');if(!cv)return;const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 // part frame (origin at the table centre, table top z=0) → world: rotate C about Z, then B about Y (pivot at trunnion axis height zp)
 const F5=k5Frame(K5.b,K5.c),{sr,T,R,pcx,pcy,zp,TB,TBc}=F5;
 const G=[];const tri=(a,b,c,col)=>G.push([a,b,c,col]);const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col);};
 const box=(x0,y0,z0,x1,y1,z1,col,f)=>{const P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(f||(q=>q));const F=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];for(const q of F)quad(P[q[0]],P[q[1]],P[q[2]],P[q[3]],col);};
 const cyl=(cx,cy,z0,z1,r,col,f,n)=>{n=n||40;const ring=(z)=>Array.from({length:n},(_,k)=>{const a=k/n*Math.PI*2;return[cx+r*Math.cos(a),cy+r*Math.sin(a),z];});const A=ring(z0).map(f||(q=>q)),Bq=ring(z1).map(f||(q=>q)),c0=(f||(q=>q))([cx,cy,z0]),c1=(f||(q=>q))([cx,cy,z1]);for(let k=0;k<n;k++){const k2=(k+1)%n;quad(A[k],A[k2],Bq[k2],Bq[k],col);tri(c1,Bq[k],Bq[k2],col);tri(c0,A[k2],A[k],col);}};
 const steel=[0.55,0.59,0.63],dark=[0.28,0.31,0.35],blue=[0.24,0.42,0.78],mc=hexRGB(mat().color||'#b8c0c8').map(v=>v/255*0.7);
 // static: base + trunnion supports
 box(-R-3,-R-1,zp-3.2,R+3,R+1,zp-2.4,dark);box(-R-2.4,-1.4,zp-2.4,-R-1.2,1.4,zp+1.2,steel);box(R+1.2,-1.4,zp-2.4,R+2.4,1.4,zp+1.2,steel);
 // tilting cradle (B): pivot shafts, side plates, bottom plate
 cyl(0,0,0,0,0.0001,steel,null,4);box(-R-1.2,-1.0,zp-0.5,-R-0.4,1.0,zp+0.5,steel,TBc);box(R+0.4,-1.0,zp-0.5,R+1.2,1.0,zp+0.5,steel,TBc);box(-R-0.4,-R*0.55,zp-1.4,R+0.4,R*0.55,zp-0.9,blue,TBc);box(-R-0.4,-R*0.55,zp-1.4,-R,R*0.55,zp+0.5,blue,TBc);box(R,-R*0.55,zp-1.4,R+0.4,R*0.55,zp+0.5,blue,TBc);
 // rotary table (C) on the cradle, with T-slots shown as lighter ring
 cyl(0,0,zp-0.9,-0.05,R*0.92,steel,TBc,56);cyl(0,0,-0.05,0,R*0.92,[0.72,0.75,0.78],p=>TB(p),56);
 // part (stock box, or the mesh when there is one) centred on the table
 const pm=S.meshT&&S.meshT.length<=6000&&S.meshInfo?S.meshT:null;if(pm){const sc=S.meshInfo.sc||1,z_=S._zoff||[0,0];let zmin=1e9;for(const t of pm)for(let j=2;j<9;j+=3)zmin=Math.min(zmin,t[j]);for(const t of pm){const v=k=>TB([t[k]*sc+z_[0]-pcx,t[k+1]*sc+z_[1]-pcy,(t[k+2]-zmin)*sc]);tri(v(0),v(3),v(6),mc);}}
 else box(sr[0]-pcx,sr[1]-pcy,0,sr[2]-pcx,sr[3]-pcy,T,mc,TB);
 // spindle: tool tip at the op's first cutting point, carried by B / C, tool vertical in the world
 const st=k5Steps(),cur=st[Math.min(K5.i,Math.max(0,st.length-1))];let tip=[0,0,T+1.5];if(cur&&cur.p)tip=TB([cur.p[0]-pcx,cur.p[1]-pcy,cur.p[2]+(S.stock.z||T)]);const tlD=0.5;
 const tlx=cur&&toolById(cur.o.tool);let hitQ=null;try{const R_=k5Check()[K5.i];if(R_&&!R_.ok&&Math.abs(K5.b-cur.b)<0.5&&Math.abs(K5.c-cur.c)<0.5)hitQ=R_.hit.q;}catch(e){}
 if(tlx){const Z=k5ToolZones(tlx);cyl(tip[0],tip[1],tip[2],tip[2]+Z[0].z0,tlx.dia/2,[0.85,0.68,0.25]);for(const z of Z.slice(0,2))cyl(tip[0],tip[1],tip[2]+z.z0,tip[2]+z.z1,z.r,z.k==='holder'?[0.42,0.45,0.5]:steel);cyl(tip[0],tip[1],tip[2]+Z[2].z0,tip[2]+Z[2].z1,Z[2].r,dark);}
 else{cyl(tip[0],tip[1],tip[2],tip[2]+2.2,tlD/2,[0.85,0.68,0.25]);cyl(tip[0],tip[1],tip[2]+2.2,tip[2]+3.4,0.9,steel);box(tip[0]-1.6,tip[1]-1.6,tip[2]+3.4,tip[0]+1.6,tip[1]+1.6,tip[2]+7.5,dark);}
 if(hitQ){const q=hitQ,e=0.35;box(q[0]-e,q[1]-e,q[2]-e,q[0]+e,q[1]+e,q[2]+e,[0.9,0.15,0.15]);}
 const span=(2*R+8)/K5.z,cam={cx:0,cy:0,zc:zp+1,yaw:K5.yaw,pitch:K5.pitch,span};cam.sc=Math.min(W,H)/span*0.95;
 const ok=glScene(g,W,H,dpr,cam,GB_=>{for(const[a,b,c,col]of G){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;GB_.tri(a,b,c,col,[n[0]/l,n[1]/l,n[2]/l]);}});
 if(!ok){const cyw=Math.cos(cam.yaw),syw=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);const PJ=q=>{const dx=q[0]-cam.cx,dy=q[1]-cam.cy,xr=dx*cyw-dy*syw,yr=dx*syw+dy*cyw,zz=q[2]-cam.zc;return[W/2+xr*cam.sc,H/2-(yr*cp+zz*sp)*cam.sc,yr*sp-zz*cp];};
  G.map(t_=>{const Q=t_.slice(0,3).map(PJ);return{Q,d:(Q[0][2]+Q[1][2]+Q[2][2])/3,c:t_[3]};}).sort((a,b)=>b.d-a.d).forEach(f=>{g.beginPath();g.moveTo(f.Q[0][0],f.Q[0][1]);g.lineTo(f.Q[1][0],f.Q[1][1]);g.lineTo(f.Q[2][0],f.Q[2][1]);g.closePath();g.fillStyle=`rgb(${f.c.map(v=>Math.round(v*230)).join(',')})`;g.fill();});}
 const info=$('#k5i');if(info&&cur)info.textContent=`${cur.label} · B${K5.b.toFixed(1)}° C${K5.c.toFixed(1)}°`;}
function k5Go(i){const st=k5Steps();if(!st.length)return;K5.i=(i+st.length)%st.length;const tg=st[K5.i],b0=K5.b,c0=K5.c,t0=performance.now();cancelAnimationFrame(K5.anim);
 const step=now=>{const u=Math.min(1,(now-t0)/700),e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;K5.b=b0+(tg.b-b0)*e;K5.c=c0+(tg.c-c0)*e;k5Draw();if(u<1)K5.anim=requestAnimationFrame(step);else if(tg.cont){const t1=performance.now(),c1=K5.c;const sw=n2=>{const u2=Math.min(1,(n2-t1)/3200);K5.c=c1+360*u2;k5Draw();if(u2<1)K5.anim=requestAnimationFrame(sw);else{K5.c=c1;if(K5.play)setTimeout(()=>{if(K5.play)k5Go(K5.i+1);},400);}};K5.anim=requestAnimationFrame(sw);}else if(K5.play)setTimeout(()=>{if(K5.play)k5Go(K5.i+1);},500);};K5.anim=requestAnimationFrame(step);}
function k5Init(){const cv=$('#k5c');if(!cv)return;new ResizeObserver(()=>k5Draw()).observe(cv);let dn=null;cv.onpointerdown=e=>{dn={x:e.clientX,y:e.clientY,yaw:K5.yaw,pitch:K5.pitch};cv.setPointerCapture(e.pointerId);};cv.onpointermove=e=>{if(!dn)return;K5.yaw=dn.yaw-(e.clientX-dn.x)*0.01;K5.pitch=Math.max(-0.2,Math.min(1.5,dn.pitch+(e.clientY-dn.y)*0.01));k5Draw();};cv.onpointerup=()=>dn=null;cv.onwheel=e=>{e.preventDefault();K5.z=Math.max(0.4,Math.min(6,K5.z*(e.deltaY<0?1.12:1/1.12)));k5Draw();};}
document.addEventListener('click',e=>{const b=e.target.closest('[data-k5]');if(!b)return;const a=b.dataset.k5;if(a==='prev'){K5.play=false;k5Go(K5.i-1);}else if(a==='next'){K5.play=false;k5Go(K5.i+1);}else if(a==='play'){K5.play=!K5.play;b.innerHTML=(K5.play?'❚❚':'▶')+' '+(LANG==='vi'?'Chạy các góc':'Run angles');if(K5.play)k5Go(K5.i+1);}});
function simGL(g,W,H,dpr,tl){const gl=GL3.gl,c=GL3.c,{nx,ny,h,res,sr}=SIM;if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
 let yawK=SIMSTATE.yaw,pitK=SIMSTATE.pitch;if(SIMSTATE.kin){const sg=SEGS[Math.max(0,Math.min(SEGS.length-1,(SIM.i||0)))],oo=sg?S.ops[sg[9]]:null;if(oo){yawK-=((+oo.c||0))*Math.PI/180;pitK=Math.max(-1.55,Math.min(1.55,pitK+(+oo.b||0)*Math.PI/180*0.6));}}
 const cx=(sr[0]+sr[2])/2,cy=(sr[1]+sr[3])/2,zc=(SIM.top+SIM.bot)/2,cyw=Math.cos(yawK),syw=Math.sin(yawK),cp=Math.cos(pitK),sp=Math.sin(pitK);
 const span=Math.max(sr[2]-sr[0],sr[3]-sr[1],S.stock.z*1.5)*(SIMSTATE.sh.fix?1.3:1),sc=Math.min(W,H)/span*0.72*SIMSTATE.zoom;
 const P=(x,y,z)=>{const dx=x-cx,dy=y-cy,xr=dx*cyw-dy*syw,yr=dx*syw+dy*cyw,zz=z-zc;return[W/2+xr*sc,H*0.52-(yr*cp+zz*sp)*sc,yr*sp-zz*cp];};SIM._P=P;
 gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.useProgram(GL3.pr);const U=GL3.U;
 gl.uniform4f(U.uC,cx,cy,zc,0);gl.uniform4f(U.uR,cyw,syw,cp,sp);gl.uniform4f(U.uS,sc,W,H,span*4);gl.uniform3f(U.uV,-syw*sp,-cyw*sp,cp);gl.uniform1f(U.uLine,0);gl.uniform1f(U.uOff,0);
 // stock heightmap as an indexed grid
 const lim=SIMSTATE.playing?(GL3.u32?240:150):(GL3.u32?(SIMSTATE.hd?640:400):254),st=Math.max(1,Math.ceil(Math.max(nx,ny)/lim)),gx=Math.floor((nx-1)/st)+1,gy=Math.floor((ny-1)/st)+1,nv=gx*gy;
 let ZA,NN;const WM=!!(SIM.w&&SIM.w.z&&nv<=SIM.w.nv);if(WM){SIMW.mesh(SIM.w.h,nx,ny,st,gx,gy,res,SIM.w.z,SIM.w.n);const b_=SIMW.memory.buffer;ZA=new Float32Array(b_,SIM.w.z,nv);NN=new Float32Array(b_,SIM.w.n,nv*3);}
 else{ZA=new Float32Array(nv);{const H_=(ii,jj)=>h[Math.max(0,Math.min(ny-1,jj))*nx+Math.max(0,Math.min(nx-1,ii))];for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const ii=Math.min(nx-1,i*st),jj=Math.min(ny-1,j*st),r_=Math.max(1,st>>1);let sm=0,n_=0;for(let dj=-r_;dj<r_;dj++)for(let di=-r_;di<r_;di++){sm+=H_(ii+di+(st>1?0:1)-(st>1?0:1)+ (st>1?0:0),jj+dj);n_++;}ZA[j*gx+i]=st>1?sm/n_:(4*H_(ii,jj)+2*(H_(ii-1,jj)+H_(ii+1,jj)+H_(ii,jj-1)+H_(ii,jj+1))+H_(ii-1,jj-1)+H_(ii+1,jj-1)+H_(ii-1,jj+1)+H_(ii+1,jj+1))/16;}}
 NN=new Float32Array(nv*3);{const d2=4*st*res;for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const zl=ZA[j*gx+Math.max(0,i-2)]+ZA[j*gx+Math.max(0,i-1)],zr=ZA[j*gx+Math.min(gx-1,i+2)]+ZA[j*gx+Math.min(gx-1,i+1)],zd=ZA[Math.max(0,j-2)*gx+i]+ZA[Math.max(0,j-1)*gx+i],zu=ZA[Math.min(gy-1,j+2)*gx+i]+ZA[Math.min(gy-1,j+1)*gx+i];let a_=-(zr-zl)/(d2*1.5),b_=-(zu-zd)/(d2*1.5),c_=1;const l_=Math.hypot(a_,b_,c_);const v=(j*gx+i)*3;NN[v]=a_/l_;NN[v+1]=b_/l_;NN[v+2]=c_/l_;}}}
 let DEVT=null;if(SIMSTATE.sh.dev){if(!SIM._T||SIM._Tk!==SIM.nx+'x'+SIM.ny){SIM._T=devTarget();SIM._Tk=SIM.nx+'x'+SIM.ny;}DEVT=SIM._T;}
 const PP=new Float32Array(nv*3),CC=new Float32Array(nv*3);for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const ii=Math.min(nx-1,i*st),jj=Math.min(ny-1,j*st),k=jj*nx+ii,v=(j*gx+i)*3;const z=h[k];PP[v]=sr[0]+ii*res;PP[v+1]=sr[1]+jj*res;PP[v+2]=ZA[j*gx+i];if(DEVT){if(!SIM._E||SIM._Ek!==SIM._Tk)devEdge();let tt=DEVT[k];if(SIM._E[k]){CC[v]=0.30;CC[v+1]=0.72;CC[v+2]=0.42;continue;}const out=isNaN(tt);if(out)tt=-S.stock.part;if(SU()==='op2')tt=out?-S.stock.part:0;const dc=devColor(out&&z<=-S.stock.part+0.002?0:z-tt);CC[v]=dc[0];CC[v+1]=dc[1];CC[v+2]=dc[2];}else{const col=cellColor(z,1,SIM.own[k]);CC[v]=col[0]/255;CC[v+1]=col[1]/255;CC[v+2]=col[2]/255;}}
 if(WM){const wide=nv>=65536,cnt=SIMW.tri_index(SIM.w.z,gx,gy,SIM.w.i,wide?1:0),b_=SIMW.memory.buffer;GL3.idx=wide?new Uint32Array(b_,SIM.w.i,cnt):new Uint16Array(b_,SIM.w.i,cnt);GL3.idxKey=gx+'x'+gy;GL3.idxDirty=true;}else {/* split every cell along the diagonal with the smaller height jump — keeps steep walls straight instead of saw-toothed */const n6=(gx-1)*(gy-1)*6;if(!GL3.idx||GL3.idx.length!==n6||(nv<65536)!==(GL3.idx instanceof Uint16Array))GL3.idx=nv<65536?new Uint16Array(n6):new Uint32Array(n6);const I=GL3.idx;let o=0;for(let j=0;j<gy-1;j++)for(let i=0;i<gx-1;i++){const a=j*gx+i,b=a+1,c2=a+gx+1,d=a+gx;if(Math.abs(ZA[a]-ZA[c2])<=Math.abs(ZA[b]-ZA[d])){I[o++]=a;I[o++]=b;I[o++]=c2;I[o++]=a;I[o++]=c2;I[o++]=d;}else{I[o++]=a;I[o++]=b;I[o++]=d;I[o++]=b;I[o++]=c2;I[o++]=d;}}GL3.idxKey=gx+'x'+gy;GL3.idxDirty=true;}
 if(GL3.idx instanceof Uint32Array&&!GL3.u32){simGLfail();return;}
 const BP=SIMSTATE.sh.bp;const bt=glMesh('top',PP,CC,NN,GL3.idx);if(!BP)glDraw(bt,gl.TRIANGLES);
 // stock walls + bottom
 {const G=GB(),mc=hexRGB(mat().color).map(v=>v/255*0.92),Zv=(i,j)=>h[Math.min(ny-1,j*st)*nx+Math.min(nx-1,i*st)],X=i=>sr[0]+Math.min(nx-1,i*st)*res,Y=j=>sr[1]+Math.min(ny-1,j*st)*res,b=SIM.bot;
  for(let i=0;i<gx-1;i++){G.quad([X(i),Y(0),b],[X(i+1),Y(0),b],[X(i+1),Y(0),Zv(i+1,0)],[X(i),Y(0),Zv(i,0)],mc,[0,-1,0]);G.quad([X(i+1),Y(gy-1),b],[X(i),Y(gy-1),b],[X(i),Y(gy-1),Zv(i,gy-1)],[X(i+1),Y(gy-1),Zv(i+1,gy-1)],mc,[0,1,0]);}
  for(let j=0;j<gy-1;j++){G.quad([X(0),Y(j+1),b],[X(0),Y(j),b],[X(0),Y(j),Zv(0,j)],[X(0),Y(j+1),Zv(0,j+1)],mc,[-1,0,0]);G.quad([X(gx-1),Y(j),b],[X(gx-1),Y(j+1),b],[X(gx-1),Y(j+1),Zv(gx-1,j+1)],[X(gx-1),Y(j),Zv(gx-1,j)],mc,[1,0,0]);}
  G.quad([X(0),Y(0),b],[X(0),Y(gy-1),b],[X(gx-1),Y(gy-1),b],[X(gx-1),Y(0),b],mc,[0,0,-1]);const[a,cc,n]=G.out();if(!BP)glDraw(glMesh('walls',a,cc,n),gl.TRIANGLES);}
 // fixture (realistic models; collision still uses simple boxes)
 if(SIMSTATE.sh.fix&&!BP){const key=JSON.stringify([S.fixture,sr,SIM.bot,SIM.top,S.stock]);if(GL3.fixKey!==key){const G=GB();try{glFixture(G,sr,SIM.bot,SIM.top);}catch(e){console.warn(e);}const[a,cc,n]=G.out();glMesh('fix',a,cc,n);GL3.fixKey=key;}glDraw(GL3.buf.fix,gl.TRIANGLES);}
 // tool + holder + spindle
 if(tl&&SIMSTATE.sh.tool){const[x,y,z]=SIM.pos,key=tl.id+':'+holderOf(tl)+':'+stickOf(tl)+':'+tl.dia+':'+tl.type;if(GL3.toolKey!==key){const G=GB();const zt=glTool(G,tl,0,0,0);glHolder(G,tl,0,0,zt,{spH:1.4});GL3.toolGeo=G.out();GL3.toolKey=key;}
  // spindle turns: spin the tool + holder about its own axis (≈ 2 rev/s on screen while the program runs)
  const[a0,cc,n0]=GL3.toolGeo,a=new Float32Array(a0.length),n=new Float32Array(n0.length);if(SIMSTATE.playing)GL3.spin=(GL3.spin||0)+0.35;const ph=-(GL3.spin||0),cs=Math.cos(ph),sn=Math.sin(ph);
  for(let k=0;k<a0.length;k+=3){const ax=a0[k],ay=a0[k+1];a[k]=ax*cs-ay*sn+x;a[k+1]=ax*sn+ay*cs+y;a[k+2]=a0[k+2]+z;const nx=n0[k],ny=n0[k+1];n[k]=nx*cs-ny*sn;n[k+1]=nx*sn+ny*cs;n[k+2]=n0[k+2];}glDraw(glMesh('tool',a,cc,n),gl.TRIANGLES);}
 // toolpath lines (depth tested, pulled slightly toward camera)
 const sh=SIMSTATE.sh,CSx=CS();if(sh.path||sh.rapid||BP){const key=CSx.length+':'+(CSx[0]||[]).join(',');if(GL3.pathKey!==key){const cut=[],rap=[],cutAt=new Int32Array(CSx.length+1),rapAt=new Int32Array(CSx.length+1);for(let k=0;k<CSx.length;k++){const q=CSx[k];cutAt[k]=cut.length/3;rapAt[k]=rap.length/3;(q[6]===0?rap:cut).push(q[0],q[1],q[2],q[3],q[4],q[5]);}cutAt[CSx.length]=cut.length/3;rapAt[CSx.length]=rap.length/3;
   GL3.cutB=glMesh('cut',new Float32Array(cut),new Float32Array(cut.length));GL3.rapB=glMesh('rap',new Float32Array(rap),new Float32Array(rap.length));GL3.cutAt=cutAt;GL3.rapAt=rapAt;GL3.pathKey=key;}
  gl.uniform1f(U.uLine,1);gl.uniform1f(U.uOff,0.004);const setC=(r_,g_,b_)=>{gl.disableVertexAttribArray(1);gl.vertexAttrib3f(1,r_,g_,b_);};
  const drawL=(b,f,t,col)=>{if(t<=f)return;[[0,b.p],[2,b.n]].forEach(([l,o])=>{gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);});setC(...col);gl.drawArrays(gl.LINES,f,t-f);};
  const i0=SIM.i,a1=sh.all?CSx.length:Math.min(CSx.length,SIM.i+2500);
  if(BP){ // backplot: no stock — the path already run in strong colour, the rest faint
   drawL(GL3.cutB,0,GL3.cutAt[i0],[0.05,0.45,0.95]);drawL(GL3.rapB,0,GL3.rapAt[i0],[0.90,0.22,0.22]);if(sh.all)drawL(GL3.cutB,GL3.cutAt[i0],GL3.cutAt[CSx.length],[0.78,0.80,0.84]);}
  else if(sh.path){if(sh.all)drawL(GL3.cutB,0,GL3.cutAt[i0],[0.55,0.58,0.62]);drawL(GL3.cutB,GL3.cutAt[i0],GL3.cutAt[a1],[0.20,0.40,0.92]);}
  if(sh.rapid&&!BP)drawL(GL3.rapB,GL3.rapAt[sh.all?0:i0],GL3.rapAt[a1],[0.88,0.25,0.25]);gl.uniform1f(U.uLine,0);gl.uniform1f(U.uOff,0);}
 g.drawImage(c,0,0,W,H);}
function simGLfail(){SIMSTATE.sh.gl=0;toast(LANG==='vi'?'Máy này không vẽ được khối đặc 3D — dùng chế độ thường':'Solid 3D not supported here — using basic view');}

function simPaths(g,P){const sh=SIMSTATE.sh,c=CS();
 if(sh.bp){const st=Math.max(1,Math.ceil(SIM.i/15000));[[1,'#0b72f0',1.3,[]],[0,'#e03a3a',1,[5,4]]].forEach(([cut,col,lw,dash])=>{g.globalAlpha=.9;g.strokeStyle=col;g.lineWidth=lw;g.setLineDash(dash);g.beginPath();for(let k=0;k<SIM.i;k+=(cut?st:1)){const q=c[k];if((q[6]!==0)!==!!cut)continue;const a=P(q[0],q[1],q[2]),b=P(q[3],q[4],q[5]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);}g.stroke();});g.setLineDash([]);g.globalAlpha=1;return;}
 if(!sh.path&&!sh.rapid)return;const a0=sh.all?0:SIM.i,a1=sh.all?c.length:Math.min(c.length,SIM.i+2500),st=Math.max(1,Math.ceil((a1-a0)/12000));
 const seg=(cut)=>{g.beginPath();for(let k=a0;k<a1;k+=(cut?st:1)){const q=c[k];if((q[6]===0)===cut)continue;const a=P(q[0],q[1],q[2]),b=P(q[3],q[4],q[5]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);}g.stroke();};
 if(sh.path){if(sh.all&&SIM.i>0){g.globalAlpha=.25;g.strokeStyle='#8a939b';g.lineWidth=1;g.beginPath();for(let k=0;k<SIM.i;k+=st){const q=c[k];if(q[6]===0)continue;const a=P(q[0],q[1],q[2]),b=P(q[3],q[4],q[5]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);}g.stroke();}
  g.globalAlpha=.55;g.strokeStyle='#2457d6';g.lineWidth=1;g.beginPath();for(let k=SIM.i;k<a1;k+=st){const q=c[k];if(q[6]===0)continue;const a=P(q[0],q[1],q[2]),b=P(q[3],q[4],q[5]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);}g.stroke();}
 if(sh.rapid){g.globalAlpha=.75;g.strokeStyle='#d93a3a';g.lineWidth=1.2;g.setLineDash([5,4]);seg(false);g.setLineDash([]);}g.globalAlpha=1;}
/* ----- fixture in 3D sim ----- */
function simFixture(P,quads,stockD){const fx=S.fixture,sr=SIM.sr,bot=SIM.bot,W=sr[2]-sr[0],H=sr[3]-sr[1];
 const OUT={pre:[],post:[],boxes:[]};const box=(x0,y0,z0,x1,y1,z1,hex,under)=>{OUT.boxes.push([Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1),Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1),!!under,hex]);const c=hexRGB(hex),Q=[],F=(pts,l)=>{const pp=pts.map(p=>P(...p));Q.push([pp.reduce((s,p)=>s+p[2],0)/4,pp,c.map(v=>v*l)]);};
  F([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],1.05);F([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],0.62);F([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],0.5);F([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],0.55);F([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],0.72);
  const cd=P((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)[2];(!under&&cd<stockD?OUT.post:OUT.pre).push(Q);};
 const t=fx.type,ext=Math.max(0.6,Math.min(W,H)*0.25);
 if(t==='vise'||t==='softjaw'){const grip=Math.max(0.1,S.stock.z-(fixtureCheck()?fixtureCheck().so:S.stock.z-0.3)),jt=bot+grip,jw=0.7,par=Math.max(0.1,fx.parH||0.5),jl=Math.max(W+0.8,(fx.vise||6));const xc=(sr[0]+sr[2])/2;
  box(xc-jl/2,sr[1]-jw,jt-(fx.jawH||1.75),xc+jl/2,sr[1],jt,t==='softjaw'?'#c9a24a':'#3c6fd1');box(xc-jl/2,sr[3],jt-(fx.jawH||1.75),xc+jl/2,sr[3]+jw,jt,t==='softjaw'?'#c9a24a':'#2f5fbf');
  box(xc-jl/2,sr[1]-jw,bot-par-0.6,xc+jl/2,sr[3]+jw,bot-par,'#4a5560',1);box(sr[0]+0.1,sr[1]+0.02,bot-par,sr[2]-0.1,sr[1]+Math.min(0.25,H*0.2),bot,'#d7dbdf',1);box(sr[0]+0.1,sr[3]-Math.min(0.25,H*0.2),bot-par,sr[2]-0.1,sr[3]-0.02,bot,'#d7dbdf',1);}
 else if(t==='clamps'||t==='plate'){box(sr[0]-ext,sr[1]-ext,bot-0.75,sr[2]+ext,sr[3]+ext,bot,t==='plate'?'#8a939b':'#5d666e',1);
  if(t==='clamps')for(const[x,y]of[[sr[0],sr[1]],[sr[2],sr[1]],[sr[0],sr[3]],[sr[2],sr[3]]]){const dx=x<sr[0]+W/2?-1:1;box(x-dx*0.15,y-0.2,bot+S.stock.z*0.98,x+dx*0.9,y+0.2,bot+S.stock.z*0.98+0.25,'#e39b00');}
  else for(const[x,y]of[[sr[0]-ext/2,sr[1]-ext/2],[sr[2]+ext/2,sr[1]-ext/2],[sr[0]-ext/2,sr[3]+ext/2],[sr[2]+ext/2,sr[3]+ext/2]])box(x-0.12,y-0.12,bot,x+0.12,y+0.12,bot+0.15,'#30363c');}
 else if(t==='angle'){box(sr[0]-0.3,sr[1]-1.1,bot-0.5,sr[2]+0.3,sr[1],bot+S.stock.z*0.8,'#6b737a');box(sr[0]-0.3,sr[1]-1.1,bot-1.2,sr[2]+0.3,sr[3]+0.5,bot-0.5,'#4a5560',1);}
 else if(t==='collet'){const xc=(sr[0]+sr[2])/2,yc=(sr[1]+sr[3])/2,r=Math.max(W,H)/2+0.4;box(xc-r,yc-r,bot-1.5,xc+r,yc+r,bot+0.25,'#3c6fd1');}
 else{const L=fxLayout(t,sr,bot);for(const b of L.boxes)box(b[0],b[1],b[2],b[3],b[4],b[5],b[6]||'#5d666e',b[7]);}return OUT;}
/* ----- 5-axis stamping (tilted tool) ----- */
function stamp5(x,y,z,vx,vy,vz,ti,oi){const tl=S.tools[ti];if(!tl)return;const r=tl.dia/2,res=SIM.res,nx=SIM.nx,ny=SIM.ny,h=SIM.h,sr=SIM.sr;
 const disk=(cx,cy,cz,rad,sph)=>{if(cz>SIM.top+rad)return;const n=Math.ceil(rad/res),ci=Math.round((cx-sr[0])/res),cj=Math.round((cy-sr[1])/res);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const ii=ci+i,jj=cj+j;if(ii<0||jj<0||ii>=nx||jj>=ny)continue;const d2=(i*i+j*j)*res*res;if(d2>rad*rad)continue;const zz=sph?cz-Math.sqrt(rad*rad-d2):cz;const k=jj*nx+ii;if(zz<h[k]){h[k]=zz;SIM.own[k]=oi;}}};
 if(tl.type==='ball')disk(x+r*vx,y+r*vy,z+r*vz,r,true);else{const L=Math.min(tl.loc||1,1.5);for(let k=0;k<=L;k+=res)disk(x+vx*k,y+vy*k,z+vz*k,r,false);}}
/* ----- 4th axis simulator (cylindrical stock, part frame) ----- */
function sim4Init(){const S4=SEGS4;let x0=1e9,x1=-1e9,zmax=0;for(const s of S4){x0=Math.min(x0,s[0],s[3]);x1=Math.max(x1,s[0],s[3]);if(s[6]===1)zmax=Math.max(zmax,s[1],s[4]);}
 let R0=0;S.ops.forEach(o=>{if(!o.on)return;if(o.type==='rotRough')R0=Math.max(R0,(o.d0||1)/2);if(o.type==='wrap')R0=Math.max(R0,(o.wrapD||1)/2);});if(S.cylMap)R0=Math.max(R0,Math.max(...S.cylMap.R)+0.05);if(!R0)R0=zmax+0.02;
 const tlMax=Math.max(0.1,...S.tools.map(t_=>t_.dia/2));x0-=tlMax;x1+=tlMax;const len=Math.max(0.2,x1-x0),res=len/(SIMSTATE.hd?320:200),nx=Math.ceil(len/res)+1,nth=SIMSTATE.hd?240:150;
 SIM={rot:true,x0,res,nx,nth,R:new Float32Array(nx*nth).fill(R0),own:new Int16Array(nx*nth).fill(-1),R0,i:0,u:0,pos:[x0,R0+0.3,0],crash:[],done:false};SIMSTATE.dirty=false;simWasmAlloc4();}
function simWasmAlloc4(){SIM.w=null;if(!SIMW)return;try{const mem=SIMW.memory,n=SIM.nx*SIM.nth,half=Math.ceil(SIM.nth/2);let off=131072;const al=b=>{const o=off;off+=Math.ceil(b/16)*16;return o;};
 const tO=al((half+1)*24),rO=al(n*4),oO=al(n*2);const need=off-mem.buffer.byteLength;if(need>0)mem.grow(Math.ceil(need/65536));const buf=mem.buffer,dth=2*Math.PI/SIM.nth;
 const T=new Float64Array(buf,tO,(half+1)*3);for(let a=0;a<=half;a++){const ph=a*dth;T[a*3]=Math.cos(ph);T[a*3+1]=Math.sin(ph)**2;T[a*3+2]=ph>=Math.PI/2?-1:Math.tan(ph);}
 const R=new Float32Array(buf,rO,n);R.set(SIM.R);SIM.R=R;const O=new Int16Array(buf,oO,n);O.set(SIM.own);SIM.own=O;SIM.w={t:tO,r:rO,o:oO,half};}catch(e){console.warn('wasm sim4 off',e);SIM.w=null;}}
function stamp4(x,z,a,ti,oi,rapid){const tl=S.tools[ti];if(!tl)return;const r=tl.dia/2,{x0,res,nx,nth,R}=SIM,dth=2*Math.PI/nth,th=a*Math.PI/180,ball=tl.type==='ball';
 const ni=Math.ceil(r/res),nj=Math.ceil(Math.asin(Math.min(1,r/Math.max(z,r)))/dth)+1,ci=Math.round((x-x0)/res),cj=Math.round(th/dth);
 if(SIM.w&&SIM.w.half!=null){if(SIMW.stamp4(SIM.w.r,SIM.w.o,nx,nth,x0,res,x,z,cj,nj,r,ball?1:0,SIM.w.t,SIM.w.half,oi,rapid?1:0))SIM.crash.push([x,z,a]);return;}
 for(let di=-ni;di<=ni;di++){const ii=ci+di;if(ii<0||ii>=nx)continue;const dx=di*res;if(dx*dx>r*r)continue;for(let dj=-nj;dj<=nj;dj++){const jj=((cj+dj)%nth+nth)%nth,ph=dj*dth;let lim;
   if(ball){const c=z+r,q=r*r-dx*dx-c*c*Math.sin(ph)**2;if(q<0)continue;lim=c*Math.cos(ph)-Math.sqrt(q);}else{const lat=z*Math.tan(Math.abs(ph));if(Math.abs(ph)>=Math.PI/2||lat*lat+dx*dx>r*r)continue;lim=z/Math.cos(ph);}
   const k=jj*nx+ii;if(lim<R[k]){if(rapid){if(R[k]-lim>0.002){SIM.crash.push([x,z,a]);return;}}else{R[k]=Math.max(0,lim);SIM.own[k]=oi;}}}}}
function sim4Advance(dist){let left=dist;const S4=SEGS4;const lim=SIM.limit!=null?SIM.limit:S4.length;while(left>0&&SIM.i<lim){const s=S4[SIM.i];const rr=Math.max(0.05,(s[1]+s[4])/2);const L=Math.hypot(s[3]-s[0],s[4]-s[1],(s[5]-s[2])*Math.PI/180*rr);const rem=L*(1-SIM.u),take=Math.min(rem,left),u0=SIM.u,u1=L>0?SIM.u+take/L:1;
  const n=Math.max(1,Math.ceil(take/(SIM.res*0.5)));for(let k=1;k<=n;k++){const u=u0+(u1-u0)*k/n;const x=s[0]+(s[3]-s[0])*u,z=s[1]+(s[4]-s[1])*u,a=s[2]+(s[5]-s[2])*u;stamp4(x,z,a,s[7],s[9],s[6]===0);SIM.pos=[x,z,a];}
  left-=take;SIM.u=u1;if(SIM.u>=1-1e-9){SIM.i++;SIM.u=0;}}if(SIM.i>=S4.length)SIM.done=true;}
