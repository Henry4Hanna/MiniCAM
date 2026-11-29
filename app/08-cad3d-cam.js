/* MINI CAM by Ryan Nguyen — app part 8 of 8: Cad 3D solids, 2D drawing from 3D, CAM from Cad, versions, start-up.
   The parts load in order from index.html and share one global scope. */
function cConCard(){const c=CD(),vi=LANG==='vi';cConsClean();if(!c.cons.length)return'';const E=id=>c.ents.find(e=>e.id===id),nm=e=>e?(CTOOLS.find(x=>x[0]===e.t)?.[vi?1:2]||e.t):'?';
 return`<div class="card" style="--cc:#0e7c86"><h2>${vi?'Ràng buộc':'Constraints'} · ${c.cons.length}</h2><div style="display:grid;gap:6px">${c.cons.map(k=>{const e1=E(k.e1),e2=E(k.e2),hasV=['cLen','cRad','cDist','cAng'].includes(k.k);const v=k.k==='cRad'&&e1&&e1.t==='circle'?2*k.v:k.k==='cAng'?Math.abs(k.v):k.v;
  return`<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span class="pill" style="background:#e6f4f5;color:#0e7c86;font-weight:700">${CONK[k.k][2]}</span><span style="font-size:13px">${CONK[k.k][vi?0:1]} · ${esc(nm(e1))}${e2?' + '+esc(nm(e2)):''}</span>${hasV?`<input inputmode="decimal" data-ckv="${k.id}" value="${r4(v)}" style="width:86px"><button class="mini" data-ckp="${k.id}" title="${vi?'Gắn tham số':'Bind a parameter'}" aria-label="${vi?'Gắn tham số':'Bind a parameter'}">#</button>${k.k==='cRad'&&e1&&e1.t==='circle'?'<small>Ø</small>':k.k==='cAng'?'<small>°</small>':''}`:''}<button class="mini" data-ckx="${k.id}" title="${vi?'Xóa':'Delete'}" style="margin-left:auto">✕</button></div>`;}).join('')}</div>
  <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-cx="solve">⟳ ${vi?'Giải lại':'Re-solve'}</button><button class="btn sm" data-cx="conclr" style="color:var(--bad)">${IC.del}${vi?'Xóa hết ràng buộc':'Remove all'}</button></div></div>`;}
function cFeatCard(){const c=CD(),vi=LANG==='vi',R=cSolid();const fs=c.feats||[];const opt=(k,v,list)=>list.map(([a,l1,l2])=>`<option value="${a}" ${v===a?'selected':''}>${vi?l1:l2}</option>`).join('');
 const NF=(f,k,l,v)=>`<label class="f">${l}<input inputmode="decimal" data-fid="${f.id}" data-fk="${k}" value="${v??f[k]}"></label>`;
 const SF=(f,k,l,list)=>`<label class="f">${l}<select data-fid="${f.id}" data-fk="${k}">${opt(k,f[k],list)}</select></label>`;
 const PB=(f,slot,l,col)=>{const on=CADV.fp&&CADV.fp.fid===f.id&&CADV.fp.slot===slot,n=slot==='axis'?null:(f[slot]||[]).length;return`<button class="btn sm ${on?'pri':''}" data-fpk="${slot}" data-fid="${f.id}" style="border-color:${col}">${on?'✓ '+(vi?'Xong':'Done'):''+l}${n!=null?' ('+n+')':''}</button>`;};
 const EDGE=[['','Không','None'],['fillet','Bo R','Fillet'],['chamfer','Vát','Chamfer']],DIR=[['up','Lên (+Z)','Up (+Z)'],['down','Xuống (−Z)','Down (−Z)'],['sym','Đối xứng','Symmetric']],PL=[['XY','XY (mặt bàn)','XY (top)'],['XZ','XZ (mặt trước)','XZ (front)'],['YZ','YZ (mặt bên)','YZ (side)']];
 const body=f=>{const T_=f.type;if(T_==='mesh')return`<p class="sub" style="margin:6px 0;font-size:12.5px">${vi?'Khối nhập từ file':'Imported solid'} · ${esc(f.name||'')} · ${(f.pos.length/9)|0} ${vi?'tam giác':'triangles'}</p><div class="fields">${NF(f,'dx','Dời X',f.dx||0)}${NF(f,'dy','Dời Y',f.dy||0)}${NF(f,'dz','Dời Z',f.dz||0)}</div>`;let o='<div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">'+PB(f,'prof',T_==='loft'?(vi?'Biên dạng 1':'Profile 1'):(vi?'Chọn biên dạng':'Pick profile'),'#0f8a5f');
  if(T_==='loft')o+=PB(f,'prof2',vi?'Biên dạng 2':'Profile 2','#2457d6');if(T_==='sweep')o+=PB(f,'path',vi?'Chọn đường quét':'Pick path','#e0701b');
  if(T_==='revolve')o+=PB(f,'axis',vi?'Trục = đường thẳng':'Axis = a line','#8b4fd6')+`<label class="chip">${vi?'Trục':'Axis'} <select data-fid="${f.id}" data-fk="axis"><option value="x" ${f.axis==='x'?'selected':''}>${vi?'Trục X phác thảo':'Sketch X axis'}</option><option value="y" ${f.axis==='y'?'selected':''}>${vi?'Trục Y phác thảo':'Sketch Y axis'}</option>${f.axis!=='x'&&f.axis!=='y'?`<option value="${f.axis}" selected>${vi?'Đường đã chọn':'Picked line'}</option>`:''}</select></label>`;
  o+='</div><div class="fields">';
  if(T_==='extrude'||T_==='loft')o+=NF(f,'h',T_==='loft'?(vi?'Chiều cao (tới biên dạng 2)':'Height (to profile 2)'):(vi?'Chiều dài đùn':'Distance'))+SF(f,'dir',vi?'Hướng':'Direction',DIR)+NF(f,'z0',vi?'Bắt đầu tại Z':'Start at Z')+NF(f,'draft',vi?'Góc thoát khuôn °':'Draft angle °');
  if(T_==='revolve')o+=NF(f,'angle',vi?'Góc xoay °':'Angle °')+NF(f,'start',vi?'Góc bắt đầu °':'Start angle °');
  if(T_==='sweep')o+=NF(f,'z0',vi?'Nâng đường quét Z':'Path height Z');
  if(T_==='extrude'||T_==='loft')o+=SF(f,'topK',vi?'Cạnh trên':'Top edges',EDGE)+NF(f,'topR',vi?'Cỡ R / vát trên':'Top size')+SF(f,'botK',vi?'Cạnh dưới':'Bottom edges',EDGE)+NF(f,'botR',vi?'Cỡ R / vát dưới':'Bottom size');
  o+=NF(f,'shell',vi?'Vỏ mỏng (dày, 0 = đặc)':'Shell wall (0 = solid)');
  if(T_==='extrude'||T_==='loft')o+=SF(f,'shellOpen',vi?'Mặt hở':'Open face',[['top','Trên','Top'],['bottom','Dưới','Bottom'],['none','Kín (rỗng trong)','None (hollow)']]);
  if(T_==='sweep')o+=SF(f,'shellOpen',vi?'Hai đầu':'Ends',[['ends','Hở (ống)','Open (pipe)'],['none','Kín','Closed']]);
  o+=SF(f,'plane',vi?'Mặt phác thảo':'Sketch plane',PL)+NF(f,'off',vi?'Dời theo pháp tuyến':'Plane offset')+NF(f,'mv0','ΔX',(f.mv||[0,0,0])[0])+NF(f,'mv1','ΔY',(f.mv||[0,0,0])[1])+NF(f,'mv2','ΔZ',(f.mv||[0,0,0])[2]);
  return o+'</div>';};
 return`<div class="card" style="--cc:#8b4fd6"><h2>${vi?'Tính năng 3D':'3D features'}</h2>
  <label class="chip" style="white-space:normal;height:auto;min-height:40px;padding:8px 12px"><input type="checkbox" id="cadBase" ${c.base!==false?'checked':''}> ${vi?'Khối nền: biên ngoài × chiều dày (hốc / lỗ theo độ sâu)':'Base: outline × thickness (pockets / holes by depth)'}</label>
  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${Object.entries(FTY).map(([k,[v,e,ic]])=>`<button class="btn sm" data-fx="add" data-ft="${k}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg> ${vi?v:e}</button>`).join('')}</div>
  <p class="sub" style="margin:6px 0 0;font-size:12.5px">${vi?'Chọn hình trên bản vẽ trước (hoặc bấm Chọn biên dạng sau) rồi thêm tính năng. Mỗi tính năng cộng / trừ / giao với khối trước nó. Bo / vát cạnh đứng: dùng Bo góc R / Vát mép 2D.':'Select shapes first (or tap Pick profile later), then add a feature. Each feature joins / cuts / intersects the solid before it. Vertical edges: use the 2D Fillet / Chamfer.'}</p>
  ${fs.length?`<div style="display:grid;gap:8px;margin-top:10px">${fs.map((f,i)=>{const open=CADV.fedit===f.id,er=R.err[f.id];return`<div style="border:1px solid var(--line,#d5dbe1);border-radius:12px;padding:8px;${f.on?'':'opacity:.55'}">
   <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><button class="btn sm ${open?'pri':''}" data-fx="open" data-fid="${f.id}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(FTY[f.type]||FTYM)[2]}</svg> ${i+1}. ${(FTY[f.type]||FTYM)[vi?0:1]}</button>
    <select data-fid="${f.id}" data-fk="op" style="height:40px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);padding:0 8px;font:inherit">${opt('op',f.op,FOPS)}</select><label class="chip"><input type="checkbox" data-fid="${f.id}" data-fk="on" ${f.on?'checked':''}> ${vi?'Bật':'On'}</label>
    <span style="margin-left:auto;display:flex;gap:4px"><button class="mini" data-fx="up" data-fid="${f.id}">↑</button><button class="mini" data-fx="dn" data-fid="${f.id}">↓</button><button class="mini" data-fx="dup" data-fid="${f.id}">⧉</button><button class="mini" data-fx="del" data-fid="${f.id}" style="color:var(--bad)">✕</button></span></div>
   ${er?`<p class="sub" style="color:var(--bad);margin:6px 0 0;font-size:12.5px">⚠ ${esc(ferr(er))}</p>`:''}${open?body(f):''}</div>`;}).join('')}</div>`:''}
  ${R.err.base?`<p class="sub" style="color:var(--bad);margin:6px 0 0">⚠ ${vi?'Khối nền':'Base'}: ${esc(ferr(R.err.base))}</p>`:''}
  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><label class="chip">${vi?'Độ mịn':'Quality'} <select id="cadQ">${[['coarse','Thô','Coarse'],['normal','Vừa','Normal'],['fine','Mịn','Fine']].map(([k,a,b])=>`<option value="${k}" ${(c.q||'normal')===k?'selected':''}>${vi?a:b}</option>`).join('')}</select></label><button class="btn sm" data-cx="v3" data-v="top">${vi?'Nhìn trên':'Top'}</button><button class="btn sm" data-cx="v3" data-v="front">${vi?'Trước':'Front'}</button><button class="btn sm" data-cx="v3" data-v="right">${vi?'Phải':'Right'}</button><button class="btn sm" data-cx="v3" data-v="back">${vi?'Sau':'Back'}</button><button class="btn sm" data-cx="v3" data-v="iso">ISO</button></div></div>`;}

/* ---------- events for the new panels ---------- */
document.addEventListener('click',e=>{if(!isCadT())return;const b=e.target.closest('[data-cx],[data-fx],[data-fpk],[data-ckx]');if(!b)return;const c=CD(),d=b.dataset,vi=LANG==='vi';
 if(d.ckx){cPush();c.cons=c.cons.filter(k=>k.id!==d.ckx);persist();rCad();return;}
 if(d.fpk){const f=c.feats.find(x=>x.id===d.fid);if(!f)return;if(CADV.fp&&CADV.fp.fid===f.id&&CADV.fp.slot===d.fpk)CADV.fp=null;else{CADV.fp={fid:f.id,slot:d.fpk};if(d.fpk!=='axis')cPush();toast(d.fpk==='axis'?(vi?'Chạm đường thẳng làm trục quay':'Tap the line to turn about'):(vi?'Chạm hình để thêm / bớt — bấm Xong khi chọn đủ':'Tap shapes to add / remove — tap Done when finished'));}CADV.sel=null;CADV.msel=[];rCad();return;}
 if(d.fx){const f=c.feats.find(x=>x.id===d.fid),i=c.feats.indexOf(f);
  if(d.fx==='add'){fNew(d.ft);return;}if(!f)return;
  if(d.fx==='open'){CADV.fedit=CADV.fedit===f.id?null:f.id;if(CADV.fp&&CADV.fp.fid!==CADV.fedit)CADV.fp=null;rCad();return;}
  cPush();if(d.fx==='del'){c.feats.splice(i,1);if(CADV.fp&&CADV.fp.fid===f.id)CADV.fp=null;}else if(d.fx==='up'&&i>0){c.feats.splice(i,1);c.feats.splice(i-1,0,f);}else if(d.fx==='dn'&&i<c.feats.length-1){c.feats.splice(i,1);c.feats.splice(i+1,0,f);}else if(d.fx==='dup'){const n=JSON.parse(JSON.stringify(f));n.id=cid();c.feats.splice(i+1,0,n);CADV.fedit=n.id;}
  persist();rCad();return;}
 const a=d.cx,x=c.xf;
 if(a==='big3'){CADV.big3=!CADV.big3;CADV.min3=false;rCad();return;}
 if(a==='min3'){CADV.min3=!CADV.min3;CADV.big3=false;rCad();return;}
 if(a==='cimp'){cadImportPick();return;}
 if(a==='multi'){CADV.multi=!CADV.multi;if(!CADV.multi)CADV.msel=CADV.sel?[CADV.sel]:[];rCad();return;}
 if(a==='all'){CADV.multi=true;CADV.msel=c.ents.map(e=>e.id);CADV.sel=CADV.msel[0]||null;rCad();return;}
 if(a==='solve'){cPush();const ok=cSolve([]);persist();rCad();if(ok)toast(vi?'Đã giải xong':'Solved');return;}
 if(a==='conclr'){cPush();c.cons=[];persist();rCad();return;}
 if(a==='d23'){CADV.fly=null;CADV.fly3=null;S.tab=S.tab==='solid'?'cad':'solid';render();return;}if(a==='grid'){const c_=CD();c_.gridOff=!c_.gridOff;persist();rCad();return;}if(a==='shade'){CADV.shade=CADV.shade===false;rCad();return;}if(a==='v3'){const v=d.v;if(v==='top'){CADV.yaw=0;CADV.pitch=0.001;}else if(v==='front'){CADV.yaw=0;CADV.pitch=1.5707;}else if(v==='right'){CADV.yaw=-1.5708;CADV.pitch=1.5707;}else if(v==='back'){CADV.yaw=3.14159;CADV.pitch=1.5707;}else{CADV.yaw=-0.6;CADV.pitch=0.95;}CADV.zoom=1;CADV.pan3=null;cad3D();return;}
 if(a==='pickc'){CADV.ptPick=CADV.ptPick==='center'?null:'center';rCad();if(CADV.ptPick)toast(vi?'Chạm điểm làm tâm (bắt điểm)':'Tap the center point (snaps)');return;}
 if(a==='mline'){CADV.ptPick='mirror';rCad();toast(vi?'Chạm đường thẳng làm trục đối xứng':'Tap the line to mirror about');return;}
 const ids=selIds();if(!ids.length)return;const ctr=x.about==='pt'?[+x.cx||0,+x.cy||0]:cSelCenter(ids);let nid=null;cPush();
 if(a==='move'){nid=cXfSel([1,0,0,1],[+x.dx||0,+x.dy||0],!!x.copy);}
 else if(a==='rot'){const m=mRot(+x.ang||0);nid=cXfSel(m,mAbout(m,ctr),!!x.copy);}
 else if(a==='scale'){const s=+x.sc||1;if(s<=0){toast(vi?'Tỉ lệ phải > 0':'Scale must be more than 0');CADV.hist.pop();return;}const m=[s,0,0,s];nid=cXfSel(m,mAbout(m,ctr),!!x.copy);}
 else if(a==='offset'){const dd=+x.off||0;if(!dd){CADV.hist.pop();return;}nid=cOffsetSel(dd);if(!nid.length){toast(vi?'Offset làm hình biến mất':'That offset makes the shape vanish');CADV.hist.pop();return;}}
 else if(a==='lpat'){const nx=Math.max(1,Math.round(+x.nx||1)),ny=Math.max(1,Math.round(+x.ny||1));if(nx*ny>400){toast(vi?'Tối đa 400 bản':'Up to 400 copies');CADV.hist.pop();return;}const src=ids.slice();nid=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if(!i&&!j)continue;CADV.msel=src;nid.push(...cXfSel([1,0,0,1],[i*(+x.px||0),j*(+x.py||0)],true));}CADV.msel=src.concat(nid);}
 else if(a==='cpat'){const n=Math.max(2,Math.round(+x.cn||2)),tot=+x.cang||360,st=Math.abs(tot)>=360-1e-6?tot/n:tot/(n-1),cc=[+x.cx||0,+x.cy||0];if(n>400){toast(vi?'Tối đa 400 bản':'Up to 400 copies');CADV.hist.pop();return;}const src=ids.slice();nid=[];for(let k=1;k<n;k++){CADV.msel=src;const m=mRot(st*k);nid.push(...cXfSel(m,mAbout(m,cc),true));}CADV.msel=src.concat(nid);}
 if(nid&&!['lpat','cpat'].includes(a)){if(x.copy||a==='offset'){CADV.msel=nid;CADV.sel=nid[0]||null;}else{CADV.msel=nid;CADV.sel=nid[0]||null;}}
 if(a!=='offset'&&!x.copy&&!['lpat','cpat'].includes(a))cSolve(nid,true);persist();rCad();});
document.addEventListener('change',e=>{const el=e.target;if(!isCadT())return;const c=CD();
 if(el.dataset.xk){const k=el.dataset.xk;c.xf[k]=k==='copy'?el.checked:k==='about'?el.value:(+el.value||0);persist();return;}
 if(el.dataset.ckv){const k=c.cons.find(x=>x.id===el.dataset.ckv);if(!k)return;let v=+el.value;if(!isFinite(v))return;const e1=c.ents.find(x=>x.id===k.e1);if(k.k==='cRad'&&e1&&e1.t==='circle')v/=2;if(k.k==='cAng')v=Math.sign(k.v||1)*Math.abs(v);if(['cLen','cRad','cDist'].includes(k.k)&&v<=0){rCad();return;}cPush();const old=k.v;k.v=v;if(!cSolve([],true)){k.v=old;cRestore(CADV.hist.pop());toast(LANG==='vi'?'Không đạt được số này — giữ số cũ':'Cannot reach that value — kept the old one');}persist();rCad();return;}
 if(el.dataset.fk){const f=c.feats.find(x=>x.id===el.dataset.fid);if(!f)return;const k=el.dataset.fk;cPush();
  if(k==='on')f.on=el.checked;else if(['op','dir','topK','botK','shellOpen','plane','axis'].includes(k))f[k]=el.value;else if(/^mv\d$/.test(k)){f.mv=f.mv||[0,0,0];f.mv[+k[2]]=+el.value||0;}else{const v=+el.value;f[k]=isFinite(v)?v:0;}
  persist();rCad();return;}
 if(el.id==='fxTail'){S.fixture.tail=el.checked;persist();buildProgram();toast(el.checked?(LANG==='vi'?'Có ụ động':'Tailstock on'):(LANG==='vi'?'Không ụ động':'Tailstock off'));return;}if(el.id==='cLay'){c.lay=el.value;persist();toast((LANG==='vi'?'Lớp vẽ: ':'Layer: ')+el.selectedOptions[0].text);return;}if(el.id==='cadBase'){cPush();c.base=el.checked;persist();rCad();return;}
 if(el.id==='cadQ'){c.q=el.value;persist();cad3D();return;}});
TABS.splice(TABS.indexOf('draw')+1,0,'cad');
/* ================= CAM: manual 2D programming (drawing from Cad or a file → stock & origin → operations → G-code) + project versions ================= */
const APP_VER='1.34.0';
const APP_LOG=[['1.8.1','Trim hình đang chọn (Cam và Auto): cắt theo chi tiết, cắt theo phôi, hoặc chạm cắt từng đoạn. Cam: bật/tắt đường dao, phóng to/thu nhỏ, kéo và chụm 2 ngón. “Auto program” đổi thành Auto, nằm ở thanh dưới (6 mục)','Trim the picked shape (Cam and Auto): to part, to stock, or tap a piece to cut it. Cam: toolpaths on/off, zoom in/out, drag and pinch. “Auto program” is now Auto, on the bottom bar (6 items)'],['1.8.0','Đọc ghi chú bản vẽ để lập trình: ren (taro đúng cỡ, đúng sâu), dung sai chặt (khoan + doa / bore), khoét bậc, vát côn, Ra (spring pass), vật liệu. Tab Cam có nút thêm nguyên công theo ghi chú; Cad giữ ghi chú khi gửi sang Cam','Uses the drawing notes: threads (right tap and depth), tight tolerances (drill + ream / bore), cbore, csk, Ra (spring pass), material. Cam has a button to add operations from the notes; Cad keeps the notes when sent to Cam'],['1.7.2','Bỏ máy TRAK DPM RX2, RX5, RX7 (máy đang chọn sẽ chuyển sang RX3)','Removed TRAK DPM RX2, RX5, RX7 (a selected one switches to RX3)'],['1.7.1','Tự động thêm dao cỡ chuẩn khi kho thiếu (dao phá thô, dao tinh vừa góc, dao phay lỗ, khoan mồi, vát mép)','Adds standard tools when the crib lacks one (roughing, corner-fitting finishing, hole-milling, spot, chamfer)'],['1.7.0','Tự động thông minh: đo hình để chọn dao phá thô / dao tinh, tự thêm phay phần còn lại ở góc, chọn kiểu vào dao, ghi lý do từng nguyên công','Smart auto program: measures each shape to pick roughing / finishing tools, adds rest machining for corners, picks the entry, explains each operation'],['1.6.1','Cad: nhập DXF vào bản vẽ, nút Xóa trên bản vẽ; khung 3D kéo dời / thu nhỏ được. Cam: nút Nhập / Từ Cad / Xóa bản vẽ trên bản vẽ','Cad: import a DXF into the sketch, Clear on the drawing; the 3D box can be dragged / hidden. Cam: Import / From Cad / Clear on the drawing'],['1.6.0','Lưu file chạy cả ngoài Claude (GitHub Pages, điện thoại); Cad · Cam lên đầu, Chương trình thành Tự động; hình minh hoạ theo nền tối; mở app nhanh hơn','Saving works outside Claude (GitHub Pages, phones); Cad · Cam first, Program becomes Auto; illustrations follow the dark theme; faster start'],['1.5.1','Dao cụ & đồ gá theo giao diện mới: thẻ dao gọn, bầu kẹp màu thép, chọn đồ gá gọn, hình đồ gá tông thép','Tools & fixtures in the new look: compact tool cards, steel holders, compact fixture advisor, steel-tone fixtures'],['1.5.0','Giao diện mới (hướng A · Xưởng tối): Cad/Cam dạng không gian làm việc, thanh công cụ gom nhóm, tab thông số nguyên công, thanh tab điện thoại 5 mục, chế độ tối mặc định','New look (direction A · dark shop): Cad / Cam workspaces, grouped toolbar, tabbed operation settings, 5-item phone tab bar, dark by default'],['1.4.0','Tab Cam: lập trình tay 2D, bảng biểu tượng nguyên công, phôi & gốc, phiên bản / khôi phục','Cam tab: manual 2D programming, operation icon palette, stock & origin, versions / rollback'],['1.3.0','Cad: ràng buộc, biến đổi & mảng, khối 3D (đùn, xoay, quét, loft, vỏ, thoát khuôn, bo / vát, cộng / trừ / giao)','Cad: constraints, transforms & patterns, 3D solids (extrude, revolve, sweep, loft, shell, draft, fillet / chamfer, booleans)']];
TX.cam=['Cam','Cam'];TABCOL.cam='#c2410c';
IC.cam='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6v5l-1.5 3h-3L9 8z"/><path d="M12 11v4"/><path d="M4 21c3-4 5-6 8-6s5 2 8 6"/></svg>';
OPI.thread=OPI.thread||'<path d="M12 4v16"/><path d="M7 7l10 2M7 11l10 2M7 15l10 2"/>';
OPI.tslot=OPI.tslot||'<path d="M12 3v9"/><path d="M5 12h14v4H5z"/><path d="M3 20h18"/>';
OPI.engrave=OPI.engrave||'<path d="M4 18l4-12 4 12M5.5 14h5"/><path d="M15 6v12M15 6h3a3 3 0 0 1 0 6h-3"/>';
const CAMV={feat:null,op:null};let CAMIMP=false;
/* palette: [type, vi, en, group, needs] — needs: '' (no feature), 'area' (outline / pocket), 'hole', 'slot', 'edge' (outline / pocket / hole) */
const CAMOPS=[['face','Phay mặt','Face','a',''],['contour','Contour 2D','2D Contour','a','area'],['pocket','Pocket 2D','2D Pocket','a','area'],['adaptive','Adaptive 2D','2D Adaptive','a','area'],['rest','Phay phần còn lại','Rest machining','a','area'],['slot','Rãnh','Slot','a','slot'],['tslot','Rãnh chữ T (undercut)','Slot undercut (T-slot)','a','edge'],['chamfer','Vát mép 2D','2D Chamfer','a','edge'],['radius','Bo góc cạnh','Corner radius','a','area'],
 ['spot','Khoan mồi','Spot drill','h','hole'],['drill','Khoan','Drill','h','hole'],['tap','Taro','Tap','h','hole'],['ream','Doa','Ream','h','hole'],['bore','Móc lỗ (boring bar)','Bore (boring bar)','h','hole'],['circ','Phay lỗ tròn / xoắn','Circular / helical bore','h','hole'],['thread','Phay ren','Thread mill','h','hole'],
 ['engrave','Khắc chữ','Engrave','e',''],['vcarve','Khắc V','V-Carve','e','area']];
const CAMGRP=[['a','Mặt & biên dạng','Faces & profiles'],['h','Lỗ','Holes'],['e','Khắc','Engraving']];
/* pictures for the palette: grey part, blue toolpath, orange entry */
const CAMIC={
 face:'<rect x="5" y="9" width="30" height="22" rx="2" fill="#c9cfd6"/><path d="M3 12h34M37 12v4M37 16H3M3 16v4M3 20h34M37 20v4M37 24H3M3 24v4M3 28h34" fill="none" stroke="#2457d6" stroke-width="1.8"/>',
 contour:'<rect x="9" y="9" width="22" height="22" rx="3" fill="#c9cfd6"/><rect x="5.5" y="5.5" width="29" height="29" rx="6" fill="none" stroke="#2457d6" stroke-width="2"/><path d="M5.5 20a6 6 0 0 0-5-5" fill="none" stroke="#ff6a13" stroke-width="2"/>',
 pocket:'<rect x="4" y="4" width="32" height="32" rx="3" fill="#c9cfd6"/><rect x="9" y="9" width="22" height="22" rx="3" fill="#8f98a2"/><path d="M12 12h16v16H12zM16 16h8v8h-8z" fill="none" stroke="#2457d6" stroke-width="1.8"/><circle cx="20" cy="20" r="1.8" fill="#ff6a13"/>',
 adaptive:'<rect x="4" y="4" width="32" height="32" rx="3" fill="#c9cfd6"/><rect x="9" y="9" width="22" height="22" rx="3" fill="#8f98a2"/><path d="M13 27c0-4 2-4 2-8s-2-4-2-6M17 27c0-4 2-4 2-8s-2-4-2-6M21 27c0-4 2-4 2-8s-2-4-2-6M25 27c0-4 2-4 2-8s-2-4-2-6" fill="none" stroke="#2457d6" stroke-width="1.6"/>',
 rest:'<rect x="4" y="4" width="32" height="32" rx="3" fill="#c9cfd6"/><path d="M9 9h22v22H9z" fill="#8f98a2"/><path d="M9 13a4 4 0 0 0 4-4M31 13a4 4 0 0 1-4-4M9 27a4 4 0 0 1 4 4M31 27a4 4 0 0 0-4 4" fill="none" stroke="#2457d6" stroke-width="2.2"/>',
 slot:'<rect x="4" y="8" width="32" height="24" rx="3" fill="#c9cfd6"/><rect x="7" y="16" width="26" height="8" rx="4" fill="#8f98a2"/><path d="M11 20h18" stroke="#2457d6" stroke-width="2"/><path d="M8 26l3-6" stroke="#ff6a13" stroke-width="2"/>',
 tslot:'<path d="M4 6h32v28H4z" fill="#c9cfd6"/><path d="M16 6h8v12h8v8H8v-8h8z" fill="#8f98a2"/><path d="M20 4v20" stroke="#2457d6" stroke-width="2"/><path d="M11 22h18" stroke="#2457d6" stroke-width="3"/>',
 chamfer:'<path d="M5 34V12l7-7h23v29z" fill="#c9cfd6"/><path d="M3 13l9-9" stroke="#2457d6" stroke-width="2.2"/><path d="M14 20l6-6 6 6" fill="none" stroke="#ff6a13" stroke-width="1.6"/>',
 radius:'<path d="M5 34V14a9 9 0 0 1 9-9h21v29z" fill="#c9cfd6"/><path d="M3 15A12 12 0 0 1 15 3" fill="none" stroke="#2457d6" stroke-width="2.2"/>',
 spot:'<rect x="4" y="22" width="32" height="14" fill="#c9cfd6"/><path d="M14 22l6 6 6-6z" fill="#8f98a2"/><path d="M15 4h10v10l-5 8-5-8z" fill="#2457d6"/>',
 drill:'<rect x="4" y="18" width="32" height="18" fill="#c9cfd6"/><rect x="16" y="18" width="8" height="18" fill="#5b636b"/><path d="M16 2h8v18l-4 5-4-5z" fill="#2457d6"/><path d="M16 7l8 3M16 12l8 3" stroke="#fff" stroke-width="1.2"/>',
 tap:'<rect x="4" y="18" width="32" height="18" fill="#c9cfd6"/><rect x="16" y="18" width="8" height="18" fill="#5b636b"/><path d="M16 21l8 2M16 25l8 2M16 29l8 2" stroke="#ff6a13" stroke-width="1.4"/><rect x="16" y="2" width="8" height="15" fill="#2457d6"/>',
 ream:'<rect x="4" y="18" width="32" height="18" fill="#c9cfd6"/><rect x="15" y="18" width="10" height="18" fill="#5b636b"/><path d="M15 2h10v20H15z" fill="#2457d6"/><path d="M18 4v16M22 4v16" stroke="#fff" stroke-width="1.2"/>',
 bore:'<rect x="4" y="18" width="32" height="18" fill="#c9cfd6"/><rect x="13" y="18" width="14" height="18" fill="#5b636b"/><path d="M18 2h4v24h4v3h-8z" fill="#2457d6"/>',
 circ:'<rect x="4" y="4" width="32" height="32" rx="3" fill="#c9cfd6"/><circle cx="20" cy="20" r="11" fill="#5b636b"/><circle cx="20" cy="20" r="7" fill="none" stroke="#2457d6" stroke-width="2"/><path d="M20 20l7 0" stroke="#ff6a13" stroke-width="2"/>',
 thread:'<rect x="4" y="4" width="32" height="32" rx="3" fill="#c9cfd6"/><circle cx="20" cy="20" r="11" fill="#5b636b"/><path d="M13 26q7-3 14-2M12 20q8-3 16-2M13 14q7-3 14-2" fill="none" stroke="#ff6a13" stroke-width="1.6"/><circle cx="20" cy="20" r="3" fill="#2457d6"/>',
 engrave:'<rect x="3" y="8" width="34" height="24" rx="3" fill="#c9cfd6"/><path d="M8 27l4-14 4 14M9.5 22h5M20 13v14M20 13h4a3.5 3.5 0 0 1 0 7h-4M20 20h5a3.5 3.5 0 0 1 0 7h-5" fill="none" stroke="#2457d6" stroke-width="1.8"/>',
 vcarve:'<rect x="3" y="6" width="34" height="28" rx="3" fill="#c9cfd6"/><path d="M8 12l6 16 6-16 6 16 6-16" fill="none" stroke="#2457d6" stroke-width="2"/><path d="M14 4l3 6h-6z" fill="#ff6a13"/>'};
const camIc=(ty,s)=>`<svg viewBox="0 0 40 40" width="${s||40}" height="${s||40}" aria-hidden="true">${CAMIC[ty]||''}</svg>`;
function camFits(need,f){if(!need)return true;if(!f)return false;if(need==='area')return f.kind==='profile'||f.kind==='pocket';if(need==='hole')return f.kind==='holes';if(need==='slot')return f.kind==='slot';if(need==='edge')return f.kind!=='slot';return true;}
/* default tool + depths for a new operation */
function camAdd(type){if(!CAMOPS.find(x=>x[0]===type)){camAddX(type);return;}const vi=LANG==='vi',row=CAMOPS.find(x=>x[0]===type),need=row[4];if(!S.geom&&need){toast(vi?'Chưa có bản vẽ — lấy từ Cad hoặc nhập file':'No drawing yet — take it from Cad or import a file');return;}
 const ex=new Set(S.excl||[]),cand=(S.feats||[]).filter(f=>!ex.has(f.id)&&camFits(need,f));let f=need?(cand.find(x=>x.id===CAMV.feat)||cand[0]):null;
 if(need&&!f){toast(vi?{area:'Không có biên dạng / hốc nào',hole:'Không có lỗ tròn nào trong bản vẽ',slot:'Không có đường rãnh (nét hở) nào',edge:'Không có cạnh nào'}[need]:{area:'No outline or pocket',hole:'No holes in the drawing',slot:'No open path to slot along',edge:'No edge'}[need]);return;}
 const th=thick(),D=S.def||{},m=mat(),flat=(maxD)=>findTool(x=>x.type==='flat'&&x.dia<=maxD)||findTool(x=>x.type==='flat',(a,b)=>a.dia-b.dia);
 const fw=f&&f.loop?(()=>{const b=C.bbox(f.loop);return Math.min(b[2]-b[0],b[3]-b[1]);})():1;
 const depA=f?(f.kind==='pocket'?(f.depth!=null&&f.depth!==undefined?f.depth:Math.min(D.pocketDepth||0.25,th)):f.kind==='holes'?(f.depth!=null?f.depth:th+0.02):th+0.02):0.25;
 let tl=null,ex_={};
 switch(type){
  case'face':tl=findTool(x=>x.type==='face')||findTool(x=>x.type==='flat');ex_={zTop:S.stock.face||0.03,zBot:0};break;
  case'contour':tl=flat(f.kind==='pocket'?fw*0.45:0.5);ex_={zBot:-depA,lead:'arc',leadEntry:'plunge'};break;
  case'pocket':tl=flat(fw*0.45);ex_={zBot:-depA,entry:'helix',leave:D.finLeave||0.01};break;
  case'adaptive':tl=flat(f.kind==='pocket'?fw*0.45:0.5);ex_={zBot:-depA,entry:'helix',leave:D.finLeave||0.01};break;
  case'rest':tl=flat(0.25);ex_={zBot:-depA,refDia:0.5};break;
  case'slot':tl=flat(0.25);ex_={zBot:-0.125,width:0};break;
  case'tslot':tl=ensureTool({type:'keyseat',desc:'Keyseat cutter 3/4 x 1/16',dia:0.75,flutes:6,mat:'carbide',coat:'tin',loc:0.0625,oal:2.5,shank:0.25});ex_={zBot:-0.25,width:0.0625};break;
  case'chamfer':tl=findTool(x=>x.type==='chamfer')||ensureTool({type:'chamfer',desc:'1/2 90° chamfer mill',dia:0.5,flutes:4,mat:'carbide',coat:'AlTiN',tipAngle:90,tipDia:0.03,loc:0.25,oal:2.5});ex_={chamfer:0.015,zBot:-0.015,lead:'arc'};break;
  case'radius':tl=findTool(x=>x.type==='cornerround')||ensureTool({type:'cornerround',desc:'1/16 R corner rounder',dia:0.5,flutes:4,mat:'hss',coat:'TiN',cornerR:0.0625,tipDia:0.155,loc:0.3,oal:2.5});ex_={zBot:-0.0625,lead:'arc'};break;
  case'spot':{tl=findTool(x=>x.type==='spot');if(tl){const dch=Math.min(f.dia+0.02,tl.dia*0.9);ex_={zBot:-(dch/2)/Math.tan((tl.tipAngle||90)/2*Math.PI/180),cycle:'G82',dwell:0.2};}break;}
  case'drill':{const met=S.rawUnits==='mm'||(S.rawUnits!=='in'&&S.units==='mm');const tap=C.TAPS.find(x=>(met?/^M/.test(x[0]):!/^M/.test(x[0]))&&Math.abs(x[3]-f.dia)<0.003);tl=ensureTool({type:'drill',desc:(tap?tap[4]+' ':'')+'Ø'+f.dia.toFixed(4)+' drill',dia:f.dia,flutes:2,mat:'hss',coat:'black',tipAngle:118,loc:Math.max(th+0.5,f.dia*8),oal:Math.max(th+1.5,f.dia*12)});
   const zb=f.depth!=null&&f.depth!==undefined?-(f.depth+0.3*f.dia):-(th+0.3*f.dia+0.03),dc=C.drillCycle(Math.abs(zb),f.dia,m);ex_={zBot:zb,cycle:dc.cycle,cycAuto:true,peck:(dc.cycle==='G83'||dc.cycle==='G73')?(dc.peck||+(f.dia*0.75).toFixed(4)):0};break;}
  case'tap':{const met=S.rawUnits==='mm'||(S.rawUnits!=='in'&&S.units==='mm'),sys=x=>met?/^M/.test(x[0]):!/^M/.test(x[0]);const tap=C.TAPS.find(x=>sys(x)&&Math.abs(x[3]-f.dia)<0.003)||C.TAPS.find(x=>sys(x)&&Math.abs(x[1]-f.dia)<0.003)||(S.rawUnits?null:C.TAPS.find(x=>Math.abs(x[3]-f.dia)<0.003));if(tap){tl=ensureTool({type:'tap',desc:tap[0]+' spiral point tap',dia:tap[1],flutes:3,mat:'hss',coat:'none',pitch:tap[2],loc:Math.max(0.75,tap[1]*3),oal:Math.max(2.2,tap[1]*9)});ex_={zBot:f.depth!=null?-Math.max(tap[2]*3,f.depth-3*tap[2]):-(th+0.05)};}
   else{toast(vi?'Lỗ Ø'+fl(f.dia,4)+' không phải lỗ mồi taro chuẩn — chọn nhóm lỗ khác':'Ø'+fl(f.dia,4)+' is not a standard tap drill — pick another hole group');return;}break;}
  case'ream':tl=ensureTool({type:'reamer',desc:'Ø'+f.dia.toFixed(4)+' reamer',dia:f.dia,flutes:6,mat:'carbide',coat:'none',loc:Math.max(1,th+0.25),oal:3});ex_={zBot:-(depA+0.02)};break;
  case'bore':tl=findTool(x=>x.type==='boring'&&x.dia<=f.dia)||findTool(x=>x.type==='boring');ex_={zBot:-depA,cycle:'G85'};break;
  case'circ':tl=flat(f.dia*0.7);ex_={zBot:-depA,leave:0};break;
  case'thread':tl=ensureTool({type:'threadmill',desc:'Single-profile thread mill',dia:Math.min(0.18,f.dia*0.6),flutes:3,mat:'carbide',coat:'altin',pitch:0.05,loc:0.5,oal:2.5});ex_={zBot:-Math.min(0.5,depA),passes:2};break;
  case'engrave':{tl=findTool(x=>x.type==='chamfer')||ensureTool({type:'chamfer',desc:'60° engraver .010 tip',dia:0.125,flutes:2,mat:'carbide',coat:'none',tipAngle:60,tipDia:0.01,loc:0.2,oal:2});const b=S.geom?C.geomBox(S.geom):[0,0,2,1];ex_={zBot:-0.01,text:'MINI CAM',th:0.2,x0:+((b[0]+b[2])/2).toFixed(3),y0:+((b[1]+b[3])/2).toFixed(3),align:'center'};break;}
  case'vcarve':tl=findTool(x=>x.type==='chamfer');ex_={zBot:-0.1,woc:0.01};break;}
 if(!tl){toast(vi?'Thiếu dao phù hợp — thêm dao ở tab Dao cụ':'No suitable tool — add one in Tools');return;}
 undoNow();const o=newOp(type,f?f.id:null,tl.id,ex_);if(SU()==='op2')o.setup='op2';S.ops.push(o);OPEN.clear();OPEN.add(o.id);CAMV.op=S.ops.length-1;CAMV.ptab='op';buildProgram();rCam();
 setTimeout(()=>{const el=document.querySelector(`.op[data-id="${o.id}"]`);if(el)el.scrollIntoView({block:'nearest',behavior:'smooth'});},60);}
/* drawing in: from the Cad tab, or a file */
function camFromCad(){const c=CD(),vi=LANG==='vi';if(!c.ents.length){toast(vi?'Tab Cad chưa có hình nào':'Nothing drawn in Cad yet');return;}verSave(vi?'Trước khi lấy bản vẽ từ Cad':'Before taking the Cad drawing',true);cadSend('cam');}
/* ---------- 2D view: stock, part, origin, toolpaths ---------- */
function camView(){const sv=$('#camSvg');if(!sv)return;const vi=LANG==='vi',g=S.geom,TC=TH();const sr=stockRect();let b=[sr[0],sr[1],sr[2],sr[3]];if(g){const gb=C.geomBox(g);b=[Math.min(b[0],gb[0]),Math.min(b[1],gb[1]),Math.max(b[2],gb[2]),Math.max(b[3],gb[3])];}b=[Math.min(b[0],0),Math.min(b[1],0),Math.max(b[2],0),Math.max(b[3],0)];
 const pad=Math.max(b[2]-b[0],b[3]-b[1])*0.08+0.2,vb0=[b[0]-pad,b[1]-pad,b[2]-b[0]+2*pad,b[3]-b[1]+2*pad];const z=CAMV.z||1,cx=CAMV.cx!=null?CAMV.cx:vb0[0]+vb0[2]/2,cy=CAMV.cy!=null?CAMV.cy:vb0[1]+vb0[3]/2,vb=[cx-vb0[2]/z/2,cy-vb0[3]/z/2,vb0[2]/z,vb0[3]/z];CAMV._vb0=vb0;const P=L=>L.map((p,i)=>(i?'L':'M')+(+p[0]).toFixed(4)+' '+(+p[1]).toFixed(4)).join('');
 let o=`<g transform="scale(1,-1)"><rect x="${sr[0]}" y="${sr[1]}" width="${sr[2]-sr[0]}" height="${sr[3]-sr[1]}" fill="${TC.stockF}" stroke="${TC.stockS}" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`;
 const ex=new Set(S.excl||[]);
 if(g)for(const f of S.feats||[]){const sel=f.id===CAMV.feat,off=ex.has(f.id),st=sel?'#ff6a13':off?TC.off:f.kind==='profile'?TC.prof:f.kind==='pocket'?TC.pk:f.kind==='holes'?TC.hole:TC.out,sw=sel?3.5:2;
  if(f.loop)o+=`<path data-cf="${f.id}" d="${P(f.loop)}Z" fill="${f.kind==='profile'?TC.profF:'rgba(140,100,230,.16)'}" stroke="${st}" stroke-width="${sw}" vector-effect="non-scaling-stroke" style="cursor:pointer"/>`;
  else if(f.kind==='holes')for(const p of f.pts)o+=`<circle data-cf="${f.id}" cx="${p[0]}" cy="${p[1]}" r="${f.dia/2}" fill="rgba(36,87,214,.14)" stroke="${st}" stroke-width="${sw}" vector-effect="non-scaling-stroke" style="cursor:pointer"/>`;
  else if(f.path)o+=`<path data-cf="${f.id}" d="${P(f.path)}" fill="none" stroke="${st}" stroke-width="${sw+2}" stroke-linecap="round" vector-effect="non-scaling-stroke" style="cursor:pointer"/>`;}
 // toolpaths from the simulator segments, feed moves coloured per operation
 const paths=new Map();let rp='';if(CAMV.tp!==false&&SEGS&&SEGS.length){for(const s of SEGS){const oi=s[9];if(s[6]===0){rp+=`M${s[0].toFixed(4)} ${s[1].toFixed(4)}L${s[3].toFixed(4)} ${s[4].toFixed(4)}`;continue;}let d=paths.get(oi)||'';d+=`M${s[0].toFixed(4)} ${s[1].toFixed(4)}L${s[3].toFixed(4)} ${s[4].toFixed(4)}`;paths.set(oi,d);}}
 o+=`<path d="${rp}" fill="none" stroke="#d93a3a" stroke-width="0.8" stroke-dasharray="3 3" opacity=".45" vector-effect="non-scaling-stroke" style="pointer-events:none"/>`;
 for(const[oi,d]of paths){const hi=CAMV.op==null||CAMV.op===oi;o+=`<path d="${d}" fill="none" stroke="${OPCOL[oi%OPCOL.length]}" stroke-width="${hi?1.6:0.8}" opacity="${hi?0.95:0.18}" vector-effect="non-scaling-stroke" style="pointer-events:none"/>`;}
 const L=Math.max(vb[2],vb[3])*0.07;o+=`<path d="M0 0H${L}" stroke="#d93a3a" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M0 0V${L}" stroke="#1c9b5f" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="0" cy="0" r="${L*0.22}" fill="${TC.inv}" stroke="${TC.ink}" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="M0 0L${L*0.22} 0A${L*0.22} ${L*0.22} 0 0 1 0 ${L*0.22}Z M0 0L${-L*0.22} 0A${L*0.22} ${L*0.22} 0 0 1 0 ${-L*0.22}Z" fill="${TC.ink}"/></g>`;
 if(CAMV.grid){const st_=S.units==='mm'?10/25.4:0.25;let gl='';for(let x=Math.ceil(vb[0]/st_)*st_;x<=vb[0]+vb[2];x+=st_)gl+=`<line x1="${x.toFixed(4)}" y1="${-(vb[1]+vb[3])}" x2="${x.toFixed(4)}" y2="${-vb[1]}" stroke="${TC.grid2}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;for(let y=Math.ceil(vb[1]/st_)*st_;y<=vb[1]+vb[3];y+=st_)gl+=`<line x1="${vb[0]}" y1="${(-y).toFixed(4)}" x2="${vb[0]+vb[2]}" y2="${(-y).toFixed(4)}" stroke="${TC.grid2}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;o=gl+o;}
 sv.setAttribute('viewBox',`${vb[0]} ${-(vb[1]+vb[3])} ${vb[2]} ${vb[3]}`);sv.innerHTML=o;cam3Draw();sv.style.touchAction=(CAMV.z||1)>1?'none':'pan-y';
 {const ct=$('#camTrim');if(ct){const f=(S.feats||[]).find(x=>x.id===CAMV.feat);if(!f||!f.loop)TRIM.on=false;ct.innerHTML=trimBtns(f,'data-camtrim');}}
 const inf=$('#camInfo');if(inf){const f=(S.feats||[]).find(x=>x.id===CAMV.feat);inf.textContent=f?(vi?'Đã chọn: ':'Picked: ')+featLabel(f)+(f.size?' · '+f.size:''):(g?(vi?'Chạm một hình để chọn — nguyên công mới dùng hình này':'Tap a shape to pick it — new operations use it'):(vi?'Chưa có bản vẽ':'No drawing yet'));}}
function camCode(){const el=$('#camCode');if(!el)return;const vi=LANG==='vi';const n=GCODE?GCODE.split('\n').length:0,mm=Math.floor((CT||0)/60),ss=Math.round((CT||0)%60);const on=S.ops.filter(o=>o.on).length;
 el.innerHTML=`<div class="kpi" style="margin-bottom:10px"><div><span>${vi?'Thời gian':'Cycle'}</span><b>${mm}:${String(ss).padStart(2,'0')}</b></div><div><span>${vi?'Nguyên công':'Operations'}</span><b>${on}/${S.ops.length}</b></div><div><span>${vi?'Dòng':'Lines'}</span><b>${PROG&&PROG.length?n:0}</b></div></div>
  ${WARN.length?`<div class="warn" style="margin-bottom:10px">${WARN.map(esc).join('<br>')}</div>`:''}
  <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px"><label class="chip">${vi?'Hậu xử lý':'Post'} <select id="camPost">${[['haas','Haas NGC'],['fanuc','Fanuc'],['siemens','Siemens 840D'],['prototrak','ProtoTRAK']].map(([k,l])=>`<option value="${k}" ${S.post===k?'selected':''}>${l}</option>`).join('')}</select></label><button class="btn sm go" data-act="saveG">${IC.save}${vi?'Lưu G-code':'Save G-code'}</button><button class="btn sm" data-act="copyG">${IC.copy}${vi?'Chép':'Copy'}</button><button class="btn sm" data-tab="sim">▶ ${vi?'Mô phỏng':'Simulate'}</button></div>
  ${PROG&&PROG.length?`<pre class="code" style="max-height:300px;overflow:auto;margin:0;font-size:12px;background:#1b2026;color:#e6e9ec;padding:10px;border-radius:10px">${hlG(GCODE.split('\n').slice(0,400).join('\n'))}${n>400?'\n…':''}</pre>`:`<p class="sub" style="margin:0">${vi?'Thêm nguyên công để ra G-code.':'Add operations to get G-code.'}</p>`}`;}
/* ---------- versions: snapshots of the whole job, kept in this browser ---------- */
const VER_KEY='miniVers';
function verList(){try{return JSON.parse(localStorage.getItem(VER_KEY)||'[]');}catch(_){return[];}}
function verSave(note,auto){const L=verList(),o={};for(const k in S)if(!UNSKIP.includes(k)&&!['ref','meshT','_hm','cylMap'].includes(k))o[k]=S[k];const n=(L.length?Math.max(...L.map(v=>v.n||0)):0)+1;
 L.push({n,t:Date.now(),note:note||'',auto:!!auto,ops:(S.ops||[]).length,name:(S.dxfName||S.hdr&&S.hdr.name||''),j:JSON.stringify(o)});while(L.length>30)L.shift();
 for(let k=0;k<6;k++){try{localStorage.setItem(VER_KEY,JSON.stringify(L));return n;}catch(e){if(L.length<=1)break;L.shift();}}toast(LANG==='vi'?'Bộ nhớ trình duyệt đầy — không lưu được phiên bản':'Browser storage is full — version not saved');return 0;}
function verRestore(n){const vi=LANG==='vi',v=verList().find(x=>x.n===n);if(!v)return;verSave((vi?'Trước khi khôi phục v':'Before restoring v')+n,true);undoNow();const tab=S.tab;undoApply(v.j);S.tab=tab;persist();render();toast((vi?'Đã khôi phục phiên bản v':'Restored version v')+n);}
function verCard(){const vi=LANG==='vi',L=verList().slice().reverse(),dt=t_=>{const d=new Date(t_);return d.toLocaleDateString(vi?'vi-VN':'en-US',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString(vi?'vi-VN':'en-US',{hour:'2-digit',minute:'2-digit'});};
 return`<div class="card" style="--cc:#5c6b7a"><h2>${vi?'Phiên bản':'Versions'}</h2><p class="sub" style="margin:0 0 8px">MINI CAM <b>v${APP_VER}</b> · ${vi?'Lưu lại cả chương trình (bản vẽ, phôi, gốc, dao, nguyên công) để quay về sau. Lưu trong trình duyệt này.':'Keeps the whole job (drawing, stock, origin, tools, operations) so you can go back. Stored in this browser.'}</p>
  <div class="row" style="gap:6px;flex-wrap:wrap"><input id="verNote" class="inp" style="flex:1;min-width:160px" placeholder="${vi?'Ghi chú (tuỳ chọn)':'Note (optional)'}"><button class="btn sm pri" data-cama="vsave">${IC.save}${vi?'Lưu phiên bản':'Save version'}</button></div>
  ${L.length?`<div style="display:grid;gap:6px;margin-top:10px">${L.map(v=>`<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;padding:6px 8px"><b>v${v.n}</b><span class="sub" style="margin:0;font-size:13px">${dt(v.t)} · ${v.ops} ${vi?'ng.công':'ops'}${v.name?' · '+esc(v.name):''}${v.note?' · '+esc(v.note):''}${v.auto?' · <i>'+(vi?'tự lưu':'auto')+'</i>':''}</span><span style="margin-left:auto;display:flex;gap:4px"><button class="btn sm" data-cama="vload" data-n="${v.n}">↺ ${vi?'Khôi phục':'Restore'}</button><button class="mini" data-cama="vdel" data-n="${v.n}" style="color:var(--bad)">✕</button></span></div>`).join('')}</div>`:`<p class="sub" style="margin:8px 0 0">${vi?'Chưa có phiên bản nào.':'No versions yet.'}</p>`}
  <details style="margin-top:10px"><summary class="sub" style="cursor:pointer;font-weight:700">${vi?'Có gì mới':'What is new'}</summary>${APP_LOG.map(([v,a,b])=>`<p class="sub" style="margin:6px 0 0;font-size:13px"><b>v${v}</b> — ${vi?a:b}</p>`).join('')}</details></div>`;}
/* ---------- page ---------- */

/* ---- cycle time per operation (from the simulated segments) ---- */
let _OPT={k:null,m:null};
function opTimes(){if(_OPT.k===SEGS)return _OPT.m;const mc=mach(),rap=mc.rapid||300,m=new Map();for(const s_ of SEGS){const d=Math.hypot(s_[3]-s_[0],s_[4]-s_[1],s_[5]-s_[2]);const t=(s_[6]===0?d/rap:d/Math.max(s_[8]||0,0.1))*60;m.set(s_[9],(m.get(s_[9])||0)+t);}_OPT={k:SEGS,m};return m;}
const fmtSec=v=>{v=Math.round(v);return v<60?v+'s':Math.floor(v/60)+':'+String(v%60).padStart(2,'0');};
/* ---- saved cutting parameters per material (shop presets) ---- */
const CUTP=(()=>{try{return JSON.parse(localStorage.getItem('miniCutPre')||'{}');}catch(_){return{};}})();
const cutKey=(o,tl)=>[S.mat,o.type,tl.type,(+tl.dia).toFixed(4),tl.mat==='hss'?'hss':'carbide'].join('|');
function cutSave(o){const tl=toolById(o.tool),vi=LANG==='vi';if(!tl)return;CUTP[cutKey(o,tl)]={rpm:o.rpm,feed:o.feed,plunge:o.plunge,doc:o.doc,woc:o.woc,t:Date.now()};try{localStorage.setItem('miniCutPre',JSON.stringify(CUTP));}catch(_){}toast(vi?`Đã lưu thông số cho ${mat().vi} · ${tl.desc}`:`Saved for ${mat().en} · ${tl.desc}`);}
function cutDel(o){const tl=toolById(o.tool);if(!tl)return;delete CUTP[cutKey(o,tl)];try{localStorage.setItem('miniCutPre',JSON.stringify(CUTP));}catch(_){}o.auto=true;applyFeeds(o);}
function cutApply(o,tl){const P=CUTP[cutKey(o,tl)];if(!P)return false;const mc=mach();o.rpm=Math.min(P.rpm,mc.rpmMax||P.rpm);o.feed=Math.min(P.feed,mc.fmax||P.feed);o.plunge=P.plunge;if(!o.docFix&&P.doc>0)o.doc=Math.min(P.doc,Math.abs(o.zTop-o.zBot)||P.doc);if(P.woc>0&&o.type!=='contour')o.woc=P.woc;o.note=(LANG==='vi'?'Thông số đã lưu cho vật liệu này':'Saved shop settings for this material');o.preset=true;return true;}
/* ---- thread sizes for thread milling ---- */
function thrSizeSel(o){const vi=LANG==='vi',L=C.TAPS.filter(x=>S.units==='mm'?x[0][0]==='M':x[0][0]!=='M'),cur=L.find(x=>Math.abs(x[1]-(o.major||0))<1e-4&&Math.abs(x[2]-(o.pitch||0))<1e-5);
 return`<label class="f">${vi?'Cỡ ren':'Thread size'}<select data-tsz="${o.id}"><option value="">${vi?'— chọn —':'— pick —'}</option>${L.map(x=>`<option value="${esc(x[0])}" ${cur===x?'selected':''}>${esc(x[0])}</option>`).join('')}</select></label>`;}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-tsz]');if(!el)return;const o=S.ops.find(q=>q.id===el.dataset.tsz),t_=C.TAPS.find(x=>x[0]===el.value);if(!o||!t_)return;const vi=LANG==='vi';o.major=t_[1];o.pitch=t_[2];
 let tl=toolById(o.tool);const minor=t_[3];if(!tl||tl.type!=='threadmill'||tl.dia>minor*0.75){const d=S.units==='mm'?[3,4,6,8,10,12].map(v=>v/25.4).filter(v=>v<=minor*0.72).pop():[0.09,0.12,0.155,0.19,0.25,0.31,0.375,0.5].filter(v=>v<=minor*0.72).pop();if(d){tl=ensureTool({type:'threadmill',desc:(S.units==='mm'?`Ø${+(d*25.4).toFixed(1)} mm`:`Ø${d}"`)+' single-form thread mill',dia:+d.toFixed(4),flutes:3,mat:'carbide',coat:'TiAlN',loc:Math.max(0.3,d*2),oal:2.5});o.tool=tl.id;}}
 if(o.auto)applyFeeds(o);buildProgram();persist();S.tab==='cam'?rCam():render();toast((vi?'Ren ':'Thread ')+t_[0]+(tl?` · T${tl.num}`:''));});
/* ---- chamfer every edge: outline, pockets and holes, one op each ---- */
function chamferAll(){const vi=LANG==='vi';let ch=findTool(x=>x.type==='chamfer');if(!ch)ch=ensureTool({type:'chamfer',desc:'1/2 90° chamfer mill',dia:0.5,flutes:4,mat:'carbide',coat:'AlTiN',tipAngle:90,tipDia:0.03,loc:0.25,oal:2.5});
 const su=SU(),have=new Set(S.ops.filter(o=>o.type==='chamfer'&&opSU(o)===su).map(o=>o.feat));let n=0;
 for(const f of S.feats){if(f.bot)continue;const id=su==='op2'?f.id+'~m':f.id;if(have.has(id))continue;if(f.kind==='holes'&&f.dia<ch.tipDia+0.02)continue;S.ops.push(newOp('chamfer',id,ch.id,{chamfer:0.015,zBot:-0.015,setup:su==='op2'?'op2':undefined}));n++;}
 buildProgram();persist();rCam();toast(n?(vi?`Đã thêm vát mép cho ${n} cạnh / nhóm lỗ`:`Added chamfer to ${n} edges / hole groups`):(vi?'Mọi cạnh đã có vát mép':'Every edge already has a chamfer'));}
function camListHTML(){const vi=LANG==='vi';const _H=S.raw&&S.dwg?dwgHget():null;let _nh=_H?_H.thr.length+_H.fit.length+_H.cb.length+_H.csk.length:0;if(_nh){const hf=(S.feats||[]).filter(f=>{const h=dwgHint(f);return h.thr||h.fit||h.cb||h.csk;});if(!hf.length||hf.every(f=>S.ops.some(o=>o.feat===f.id)))_nh=0;}const rows=S.ops.map((o,i)=>{if(opSU(o)!==SU())return'';const tl=toolById(o.tool),col=OPCOL[i%OPCOL.length];return`<div class="orow ${CAMV.op===i?'on':''} ${o.on?'':'off'}" data-camsel="${i}" role="button" tabindex="0">${opIcon(o.type,col,i+1)}<span class="opt"><b>${esc(opLabel(o.type,o))}${o.cycle?' · '+o.cycle:''}</b><span>T${tl?tl.num:'?'} · ${o.rpm} rpm · F${ffd(o.feed)}${(()=>{const sec=opTimes().get(i);return sec?' · ⏱ '+fmtSec(sec):'';})()}</span></span><label class="sw" aria-label="${vi?'Bật':'On'}"><input type="checkbox" data-on="${o.id}" ${o.on?'checked':''}><i></i></label></div>`;}).join('');
 const n=GCODE?GCODE.split('\n').length:0,mm=Math.floor((CT||0)/60),ss=Math.round((CT||0)%60);
 return`<div class="lhead"><b>${vi?'Chương trình':'Program'}</b><span>${SU()==='op2'?'OP2':'OP1'} · G54</span>${S.feats&&S.feats.length?`<button class="chip" data-cama="chamall" title="${vi?'Vát mép mọi cạnh':'Chamfer every edge'}" style="margin-left:auto;height:28px">◢ ${vi?'Vát mép tất cả':'Chamfer all'}</button>`:''}</div>${_nh?`<button class="nhint" data-cama="notes">${ico('hole',16)||''}<span>${vi?`Bản vẽ có ${_nh} ghi chú lỗ (ren, dung sai…) — thêm nguyên công theo ghi chú`:`${_nh} hole notes on the drawing (threads, tolerances…) — add operations from them`}</span></button>`:''}${rows||`<p class="sub" style="margin:10px 12px">${vi?'Chưa có nguyên công. Chạm một hình trên bản vẽ, rồi chạm biểu tượng nguyên công bên dưới bản vẽ.':'No operations yet. Tap a shape in the drawing, then an operation icon under the drawing.'}</p>`}
 ${(S.autoNotes||[]).length&&S.ops.some(o=>o.why)?`<details class="anotes" open><summary>${vi?'Tự động đã nhận ra':'What auto noticed'} (${S.autoNotes.length})</summary>${S.autoNotes.map(n=>`<p>${esc(n)}</p>`).join('')}</details>`:''}<label class="row" style="gap:8px;padding:6px 12px 0;font-size:13px;font-weight:600;flex-wrap:nowrap"><span class="sw" style="transform:scale(.8)"><input type="checkbox" id="camAutoT" ${(S.def||{}).autoTools!==false?'checked':''}><i></i></span>${vi?'Tự động thêm dao cỡ chuẩn khi kho thiếu':'Add standard tools when the crib lacks one'}</label><div class="row" style="gap:6px;padding:8px 10px"><button class="btn sm" data-cama="auto">${ico('bolt')} ${vi?'Gợi ý tự động':'Suggest'}</button><button class="btn sm" data-cama="clearOps" style="color:var(--bad)">${IC.del}${vi?'Xóa hết':'Clear'}</button></div>
 <div class="lstat"><div>${vi?'Thời gian':'Cycle'}<b>${mm}:${String(ss).padStart(2,'0')}</b></div><div>${vi?'Dòng':'Lines'}<b>${PROG&&PROG.length?n:0}</b></div><div>${vi?'Dao':'Tools'}<b>${PROG?PROG.filter(b=>b.t==='tool').length:0}</b></div></div>`;}
function camEdHTML(){const vi=LANG==='vi',o=S.ops[CAMV.op];if(!o)return`<div class="card"><p class="sub" style="margin:0">${vi?'Chọn một nguyên công trong danh sách, hoặc chạm biểu tượng bên dưới bản vẽ để thêm.':'Pick an operation in the list, or tap an icon under the drawing to add one.'}</p></div>`;
 const i=CAMV.op,f=featById(o.feat);return`<div class="card camed"><div class="row" style="gap:10px;align-items:center;margin-bottom:10px">${opIcon(o.type,OPCOL[i%OPCOL.length],i+1)}<div style="flex:1;min-width:0"><b style="font-size:16px">${esc(opLabel(o.type,o))}</b><div class="sub" style="margin:0;font-size:12.5px">${esc(featLabel(f))}</div></div></div>${opHTML(o,i,true)}</div>`;}
function camRefresh(){const L=$('#camList');if(L)L.innerHTML=camListHTML();const E=$('#camEd');if(E){E.innerHTML=camEdHTML();opTabify(E);}camView();camCode();}
function rCam(){if(!['mill','m3d','m4','m5'].includes(mtypeOf(mach()))){rProgram();const h=$('#main h1');if(h)h.insertAdjacentHTML('afterend',`<p class="sub" style="margin-top:-4px">${LANG==='vi'?'Cam cho máy này dùng chung màn hình với Auto: sửa nguyên công, dao và xem đường chạy ngay đây.':'Cam for this machine shares the Auto screen: edit operations and tools and watch the path right here.'}</p>`);return;}const vi=LANG==='vi',sr=stockRect(),D=S.def||{};const N=(k,l)=>`<label class="f">${l} (${ulab()})<input inputmode="decimal" data-cst="${k}" data-u="L" value="${fl(S.stock[k])}"></label>`;
 const mt=mtypeOf(mach());const notMill=!['mill','m3d','m4','m5'].includes(mt);const pt=CAMV.ptab||'op';const fsel=(S.feats||[]).find(x=>x.id===CAMV.feat);
 const PT=[['op',vi?'Nguyên công':'Operation'],['stock',vi?'Phôi & gốc':'Stock & origin'],['draw',vi?'Bản vẽ':'Drawing'],['code','G-code'],['ver',vi?'Phiên bản':'Versions']];
 const body=pt==='stock'?`<div class="card"><h2>${vi?'Phôi & gốc toạ độ':'Stock & setup origin'}</h2>
   <label class="row" style="gap:10px;font-weight:600;margin-bottom:8px;flex-wrap:nowrap"><span class="sw"><input type="checkbox" id="camAuto" ${D.stockAuto?'checked':''}><i></i></span>${vi?'Phôi tự động (theo chi tiết + lượng dư)':'Auto stock (part + allowance)'}</label>
   <div class="fields">${N('x',vi?'Phôi X':'Stock X')}${N('y',vi?'Phôi Y':'Stock Y')}${N('z',vi?'Phôi Z':'Stock Z')}${N('face',vi?'Lượng phay mặt':'Face off')}${N('part',vi?'Dày chi tiết':'Part thickness')}<label class="f">${vi?'Z an toàn':'Safe Z'} (${ulab()})<input inputmode="decimal" data-cset="safeZ" data-u="L" value="${fl(SETS().safeZ)}"></label></div>
   <div class="row" style="gap:14px;align-items:center;margin-top:12px;flex-wrap:wrap"><div class="zgrid">${['tl','tc','tr','ml','c','mr','ll','bc','lr'].map(z=>`<button class="mini ${S.zero===z?'on':''}" data-camz="${z}" title="${esc(ZN[z][vi?1:0])}" aria-label="${esc(ZN[z][vi?1:0])}">${S.zero===z?'⊕':'·'}</button>`).join('')}</div>
    <p class="sub" style="margin:0;flex:1;min-width:150px">${vi?'Gốc X0 Y0':'X0 Y0 at'} <b>${esc((ZN[S.zero]||ZN.ll)[vi?1:0])}</b> ${vi?'của chi tiết':'of the part'}<br>Z0 = ${vi?'mặt trên chi tiết hoàn thiện':'top of the finished part'} · G54</p></div></div>`
  :pt==='draw'?`<div class="card"><h2>${vi?'Bản vẽ':'Drawing'}</h2><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm pri" data-cama="fromCad">${IC.cad||''}${vi?'Lấy từ Cad':'Take from Cad'}</button><button class="btn sm" data-cama="import">${ico('folder')} ${vi?'Nhập file':'Import file'}</button></div>
   <p class="sub" style="margin:8px 0 0;font-size:13px">${S.geom?`${esc(S.dxfName||'—')} · ${(S.feats||[]).length} ${vi?'hình':'shapes'} · ${fl(sr[2]-sr[0],3)} × ${fl(sr[3]-sr[1],3)} ${ulab()}`:(vi?'Chưa có bản vẽ. Nhận DXF, PDF, STL, STEP.':'No drawing yet. Takes DXF, PDF, STL, STEP.')}</p><p class="sub" style="margin:8px 0 0;font-size:12.5px">${vi?'PDF nhiều trang, ảnh chụp bản vẽ, chọn đặc trưng / độ sâu và mặt thứ 2: dùng tab <button class="linkb" data-tab="program">Tự động</button> — cùng một chương trình.':'Multi-page PDFs, photos of drawings, picking features / depths and the second side: use the <button class="linkb" data-tab="program">Auto program</button> tab — same program.'}</p></div>`+(()=>{const H=S.raw&&S.dwg?dwgHget():null;const L=H?dwgSum(H,vi):[];return`<div class="card"><h2>${vi?'Ghi chú bản vẽ → nguyên công':'Drawing notes → operations'}</h2>${L.length?`<div class="dnl">${L.map(x=>`<div class="dn"><span class="pill">${{thr:vi?'Ren':'Thread',fit:vi?'Dung sai':'Tolerance',cb:vi?'Khoét bậc':'Cbore',csk:vi?'Vát côn':'Csk',ra:'Ra',mat:vi?'Vật liệu':'Material'}[x.k]}</span><div><b>${esc(x.text)}</b><div class="sub" style="font-size:13px">→ ${esc(x.res)}</div></div></div>`).join('')}</div>${L.some(x=>['thr','fit','cb','csk'].includes(x.k))?`<button class="btn pri sm" data-cama="notes" style="margin-top:10px">${IC.plus||''}${vi?'Thêm nguyên công lỗ theo ghi chú':'Add hole operations from the notes'}</button><p class="sub" style="margin:6px 0 0;font-size:12.5px">${vi?'Chỉ thêm cho lỗ khớp ghi chú, bỏ qua nguyên công đã có.':'Only for holes that match a note; skips operations already there.'}</p>`:''}`:`<p class="sub" style="margin:0">${S.raw?(vi?'Không thấy ghi chú ren / dung sai / khoét bậc / Ra trên bản vẽ (cần DXF hoặc PDF có chữ).':'No thread / tolerance / cbore / Ra notes found (needs a DXF or PDF with text).'):(vi?'Chưa có bản vẽ.':'No drawing yet.')}</p>`}</div>`;})()
  :pt==='code'?`${multiCard()}<div class="card"><h2>G-code</h2><div id="camCode"></div></div>`
  :pt==='ver'?verCard()
  :`<div id="camEd"></div>`;
 $('#main').innerHTML=`<div class="wshead"><h1>Cam</h1><p class="sub">${vi?'Lấy bản vẽ từ tab Cad hoặc nhập file, đặt phôi và gốc, rồi thêm từng nguyên công: chạm hình trên bản vẽ, chạm biểu tượng. Mỗi nguyên công chỉnh được dao, độ sâu, bước, kiểu vào dao (xoắn / dốc / thẳng) và vào-ra dao (cung / đường thẳng).':'Take the drawing from Cad or import a file, set stock and origin, then add operations one by one: tap a shape, tap an icon. Each operation has its tool, depths, steps, entry (helix / ramp / plunge) and lead in / out (arc / line).'}</p></div>
 ${notMill?`<div class="warn" style="margin-bottom:10px">${vi?'Máy đang chọn không phải máy phay — tab Cam chỉ dành cho phay 2D. Chọn máy phay ở thanh trên.':'The selected machine is not a mill — Cam is for 2D milling. Pick a mill at the top.'}</div>`:''}
 <div class="ws cam"><aside class="wsleft" id="camList">${camListHTML()}</aside>
  <div class="wsmain"><svg id="camSvg" preserveAspectRatio="xMidYMid meet"></svg>
   <div class="cbar" style="left:8px;right:8px"><button class="btn sm" data-cama="import">${ico('folder')}<span class="lbl"> ${vi?'Nhập file':'Import'}</span></button><button class="btn sm" data-cama="fromCad">${IC.cad||''}<span class="lbl"> ${vi?'Từ Cad':'From Cad'}</span></button>${S.geom?`<button class="btn sm" data-cama="clearDraw" style="color:var(--bad)">${IC.del}<span class="lbl"> ${vi?'Xóa bản vẽ':'Clear drawing'}</span></button>`:''}</div><div class="ovl bl" style="bottom:78px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;pointer-events:none"><span class="pill" id="camInfo"></span><span id="camTrim" style="display:flex;flex-wrap:wrap;gap:6px;pointer-events:auto"></span></div><canvas id="cam3c" class="cam3c" ${CAMV.v3?'':'hidden'}></canvas><div class="vtools" role="toolbar"><button class="btn sm ${CAMV.tp!==false?'on':''}" data-camv="tp" title="${vi?'Bật / tắt đường dao':'Toolpaths on / off'}" aria-label="${vi?'Bật / tắt đường dao':'Toolpaths on / off'}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 17c3-6 5 2 8-4s5 2 10-6"/>${CAMV.tp===false?'<path d="M3 3l18 18"/>':''}</svg></button>${vcolHTML('cam',CAMV.v3,CAMV.grid===true,CAMV.shade!==false)}</div>
   <div class="ovl tr" style="pointer-events:none"><span class="pill">${vi?'Phôi':'Stock'} <b>${fl(S.stock.x,3)} × ${fl(S.stock.y,3)} × ${fl(S.stock.z,3)}</b></span></div>
   ${camGroupsHTML(fsel)}</div>
  <aside class="wspanel"><div class="ptabs" role="tablist">${PT.map(([k,l])=>`<button role="tab" data-campt="${k}" class="${pt===k?'on':''}" aria-selected="${pt===k}">${l}</button>`).join('')}</div><div class="pbody">${body}</div></aside></div>`;
 const E=$('#camEd');if(E){E.innerHTML=camEdHTML();opTabify(E);}camView();camCode();}


/* ===== trim drawing loops (Cam + Auto): clip to part / stock, or tap a piece to cut it off ===== */
const TRIM={on:false};
function tSegX(a,b,c,d){const r0=b[0]-a[0],r1=b[1]-a[1],s0=d[0]-c[0],s1=d[1]-c[1],den=r0*s1-r1*s0;if(Math.abs(den)<1e-15)return null;const q0=c[0]-a[0],q1=c[1]-a[1],t=(q0*s1-q1*s0)/den,u=(q0*r1-q1*r0)/den;return t>=-1e-9&&t<1-1e-9&&u>=-1e-9&&u<1-1e-9?[Math.max(0,t),Math.max(0,u)]:null;}
const tCCW=L=>C.area(L)<0?L.slice().reverse():L.slice();
const tAt=(L,s)=>{const n=L.length,i=((Math.floor(s)%n)+n)%n,t=s-Math.floor(s),a=L[i],b=L[(i+1)%n];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
function tOnB(q,P){for(let i=0;i<P.length;i++)if(dsegP(q,P[i],P[(i+1)%P.length])<1e-7)return true;return false;}
const tIn=(q,P)=>tOnB(q,P)||C.pip(q,P);
const tClean=L=>{const o=[];for(const p of L){const l=o[o.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>1e-7)o.push(p);}while(o.length>2&&Math.hypot(o[0][0]-o[o.length-1][0],o[0][1]-o[o.length-1][1])<=1e-7)o.pop();return o;};
// A ∩ B for two simple closed loops (Greiner–Hormann style walk)
function tClip(A,B){A=tCCW(A);B=tCCW(B);const X=[];
 for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++){const r=tSegX(A[i],A[(i+1)%A.length],B[j],B[(j+1)%B.length]);if(r)X.push({i,t:r[0],j,u:r[1],p:tAt(A,i+r[0])});}
 if(!X.length){if(tIn(A[0],B)&&tIn(tAt(A,0.5),B))return[A];if(C.pip(B[0],A))return[B];return[];}
 const build=(P,key,tk)=>{const L=[];for(let i=0;i<P.length;i++){L.push({p:P[i]});X.filter(x=>x[key]===i).sort((a,b)=>a[tk]-b[tk]).forEach(x=>{const n={p:x.p,x};L.push(n);x[key==='i'?'na':'nb']=n;});}return L;};
 const LA=build(A,'i','t'),LB=build(B,'j','u');LA.forEach((n,k)=>{n.L=LA;n.k=k;});LB.forEach((n,k)=>{n.L=LB;n.k=k;});
 const fwdIn=(n,O)=>{const L=n.L,m=L[(n.k+1)%L.length];const q=[(n.p[0]+m.p[0])/2,(n.p[1]+m.p[1])/2];return!tOnB(q,O)&&C.pip(q,O);};
 const out=[];
 for(const x of X){if(x.done||!fwdIn(x.na,B))continue;const R=[];let n=x.na,guard=0;
  while(guard++<(LA.length+LB.length)*2){R.push(n.p);if(n.x){n.x.done=true;const other=n.L===LA?n.x.nb:n.x.na,O=n.L===LA?A:B,Oo=n.L===LA?B:A;if(!fwdIn(n,n.L===LA?B:A)&&fwdIn(other,n.L===LA?A:B))n=other;}
   n=n.L[(n.k+1)%n.L.length];if(n.x&&n.x===x)break;}
  const c=tClean(R);if(c.length>=3&&Math.abs(C.area(c))>1e-8)out.push(c);}
 return out;}
// cut the piece of loop L around the tap point q, between the nearest crossings (self, other geometry, stock); the gap is closed by a straight line
function tTrimAt(L,q,others){const n=L.length,cuts=[];
 for(let i=0;i<n;i++){const a=L[i],b=L[(i+1)%n];
  for(let j=0;j<n;j++){if(j===i||j===(i+1)%n||(j+1)%n===i)continue;const r=tSegX(a,b,L[j],L[(j+1)%n]);if(r)cuts.push(i+r[0]);}
  for(const O of others){const m=O.closed?O.pts.length:O.pts.length-1;for(let j=0;j<m;j++){const r=tSegX(a,b,O.pts[j],O.pts[(j+1)%O.pts.length]);if(r)cuts.push(i+r[0]);}}}
 let bs=0,bd=1e9;for(let i=0;i<n;i++){const a=L[i],b=L[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1e-18;let t=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l2;t=Math.max(0,Math.min(1-1e-9,t));const d=Math.hypot(a[0]+t*dx-q[0],a[1]+t*dy-q[1]);if(d<bd){bd=d;bs=i+t;}}
 const cs=[...new Set(cuts.map(v=>+v.toFixed(9)))].sort((a,b)=>a-b).filter((v,k,A)=>!k||v-A[k-1]>1e-7);if(cs.length<2)return null;
 let lo=cs.filter(v=>v<bs).pop(),hi=cs.find(v=>v>bs);if(lo==null)lo=cs[cs.length-1]-n;if(hi==null)hi=cs[0]+n;
 const end=lo+n;const R=[tAt(L,hi)];for(let k=Math.floor(hi)+1;k<end;k++)R.push(L[((k%n)+n)%n]);R.push(tAt(L,end));const c=tClean(R);
 return c.length>=3&&Math.abs(C.area(c))>1e-8?c:null;}
// where a feature's loop lives in the drawing: raw loop index, or the enclosing circle it came from
function tSrc(f){const g=S.raw,zx=S._zoff||[0,0];if(!g||!f.loop)return null;const b=C.bbox(f.loop);let bj=-1,bd=1e9;
 g.loops.forEach((l,j)=>{const a=C.bbox(l);const d=Math.abs(a[0]+zx[0]-b[0])+Math.abs(a[1]+zx[1]-b[1])+Math.abs(a[2]+zx[0]-b[2])+Math.abs(a[3]+zx[1]-b[3]);if(d<bd){bd=d;bj=j;}});
 if(bj>=0&&bd<1e-5)return{j:bj};const cx=(b[0]+b[2])/2-zx[0],cy=(b[1]+b[3])/2-zx[1],r=(b[2]-b[0])/2;const ci=g.circles.findIndex(c=>Math.abs(c.x-cx)<1e-4&&Math.abs(c.y-cy)<1e-4&&Math.abs(c.r-r)<2e-3);return ci>=0?{c:ci}:null;}
function tWrite(f,loops){const g=S.raw,zx=S._zoff||[0,0],src=tSrc(f);if(!src||!loops.length)return false;const R=loops.map(L=>L.map(p=>[+(p[0]-zx[0]).toFixed(6),+(p[1]-zx[1]).toFixed(6)]));
 let dep;if(src.c!=null){const c=g.circles[src.c];dep=c.depth;g.circles.splice(src.c,1);if(g.ld)g.ld=g.ld.concat([dep===undefined?null:dep]);g.loops.push(R[0]);}
 else{dep=g.ld?g.ld[src.j]:undefined;g.loops[src.j]=R[0];}
 for(const L of R.slice(1)){g.loops.push(L);if(g.ld)g.ld.push(dep===undefined?null:dep);}return true;}
function stockLoop(){const r=stockRect();return[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];}
function partLoop(f){const P=(S.feats||[]).filter(x=>x.kind==='profile'&&x!==f).sort((a,b)=>Math.abs(C.area(b.loop))-Math.abs(C.area(a.loop)));return P[0]?P[0].loop:null;}
function trimAfter(){const ctr=f=>{if(f.loop){const b=C.bbox(f.loop);return[(b[0]+b[2])/2,(b[1]+b[3])/2];}if(f.pts)return f.pts[0];if(f.path)return f.path[0];return[0,0];};const keep=new Map();(S.ops||[]).forEach(o=>{const f=featById(o.feat);if(f)keep.set(o,{k:f.kind,c:ctr(f)});});const selF=CAMV.feat&&featById(CAMV.feat),selC=selF?{k:selF.kind,c:ctr(selF)}:null,selV=VIEW.sel&&featById(VIEW.sel),selVC=selV?{k:selV.kind,c:ctr(selV)}:null;
 applyZero();const near=m=>{let b=null,bd=1e9;for(const f of S.feats){if(f.kind!==m.k)continue;const c=ctr(f),d=Math.hypot(c[0]-m.c[0],c[1]-m.c[1]);if(d<bd){bd=d;b=f;}}return b;};keep.forEach((m,o)=>{const f=near(m);if(f)o.feat=f.id;});if(selC){const f=near(selC);CAMV.feat=f?f.id:null;}if(selVC){const f=near(selVC);VIEW.sel=f?f.id:null;}
 if(S.tab==='program'){autoProgram();buildProgram();persist();rProgram();setTimeout(selBar,60);}else{buildProgram();persist();rCam();}}
function trimClip(f,to){const vi=LANG==='vi';if(!f||!f.loop){toast(vi?'Chọn một hình kín (hốc / biên dạng) trước':'Pick a closed shape (pocket / profile) first');return;}
 const B=to==='stock'?stockLoop():partLoop(f);if(!B){toast(vi?'Không thấy đường bao chi tiết':'No part outline found');return;}
 const R=tClip(f.loop,B);if(!R.length){toast(vi?'Hình nằm hoàn toàn ngoài — không còn gì':'The shape is fully outside — nothing left');return;}
 if(R.length===1&&Math.abs(Math.abs(C.area(R[0]))-Math.abs(C.area(f.loop)))<1e-6){toast(vi?'Hình đã nằm gọn bên trong, không cần cắt':'Already inside — nothing to trim');return;}
 undoNow();if(!tWrite(f,R)){toast(vi?'Không cắt được hình này':'Can’t trim this shape');return;}
 toast((vi?'Đã cắt theo ':'Trimmed to the ')+(to==='stock'?(vi?'phôi':'stock'):(vi?'chi tiết':'part'))+(R.length>1?(vi?` → ${R.length} hình`:` → ${R.length} shapes`):''));trimAfter();}
function trimTap(f,q){const vi=LANG==='vi';if(!f||!f.loop)return false;const zx=S._zoff||[0,0],g=S.geom,src=tSrc(f);const others=[];
 g.loops.forEach((l,j)=>{if(!(src&&src.j===j))others.push({pts:l,closed:true});});g.circles.forEach((c,k)=>{if(src&&src.c===k)return;const P=[];for(let i=0;i<64;i++){const a=i/64*2*Math.PI;P.push([c.x+c.r*Math.cos(a),c.y+c.r*Math.sin(a)]);}others.push({pts:P,closed:true});});
 (g.opens||[]).forEach(p=>others.push({pts:p,closed:false}));others.push({pts:stockLoop(),closed:true});
 const R=tTrimAt(f.loop,q,others);if(!R){toast(vi?'Đoạn này không có giao điểm hai đầu để cắt':'This piece has no crossing at both ends to cut to');return true;}
 undoNow();if(!tWrite(f,[R])){toast(vi?'Không cắt được hình này':'Can’t trim this shape');return true;}toast(vi?'Đã cắt đoạn — chạm đoạn khác để cắt tiếp, hoặc tắt Trim':'Piece cut — tap another, or turn Trim off');trimAfter();return true;}
function trimBtns(f,attr){const vi=LANG==='vi';if(!f||!f.loop)return'';return`<button class="btn sm" ${attr}="part">${vi?'Cắt theo chi tiết':'Trim to part'}</button><button class="btn sm" ${attr}="stock">${vi?'Cắt theo phôi':'Trim to stock'}</button><button class="btn sm ${TRIM.on?'pri':''}" ${attr}="tap">✂ ${TRIM.on?(vi?'Đang Trim — chạm đoạn cần bỏ':'Trimming — tap a piece'):(vi?'Chạm cắt đoạn':'Tap to trim')}</button>`;}
/* Cam view: drag to pan when zoomed, wheel / pinch to zoom */
{let pz=null;const sv=()=>$('#camSvg');
 const toW=(x,y)=>{const el=sv(),r=el.getBoundingClientRect(),v=el.viewBox.baseVal,k=Math.max(v.width/r.width,v.height/r.height);return[v.x+v.width/2+(x-r.left-r.width/2)*k,-(v.y+v.height/2+(y-r.top-r.height/2)*k),k];};
 const zoomAt=(f,x,y)=>{const V=CAMV._vb0;if(!V)return;const z0=CAMV.z||1,z1=Math.max(1,Math.min(40,z0*f));const w=toW(x,y);const cx=CAMV.cx!=null?CAMV.cx:V[0]+V[2]/2,cy=CAMV.cy!=null?CAMV.cy:V[1]+V[3]/2;const s=z0/z1;CAMV.cx=w[0]+(cx-w[0])*s;CAMV.cy=w[1]+(cy-w[1])*s;CAMV.z=z1;if(z1===1)CAMV.cx=CAMV.cy=null;camView();};
 document.addEventListener('wheel',e=>{if(S.tab!=='cam'||!e.target.closest('#camSvg'))return;e.preventDefault();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX,e.clientY);},{passive:false});
 const P=new Map();
 document.addEventListener('pointerdown',e=>{if(S.tab!=='cam'||!e.target.closest('#camSvg'))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const[a,b]=[...P.values()];pz={d:Math.hypot(a[0]-b[0],a[1]-b[1])};}else pz={x:e.clientX,y:e.clientY,moved:false};});
 document.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!pz)return;P.set(e.pointerId,[e.clientX,e.clientY]);
  if(P.size===2&&pz.d){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>0){zoomAt(d/pz.d,(a[0]+b[0])/2,(a[1]+b[1])/2);pz.d=d;pz.moved=true;}return;}
  if(P.size===1&&pz.x!=null&&(CAMV.z||1)>1){const dx=e.clientX-pz.x,dy=e.clientY-pz.y;if(!pz.moved&&Math.hypot(dx,dy)<6)return;pz.moved=true;const el=sv(),r=el.getBoundingClientRect(),v=el.viewBox.baseVal,k=Math.max(v.width/r.width,v.height/r.height),V=CAMV._vb0;
   CAMV.cx=(CAMV.cx!=null?CAMV.cx:V[0]+V[2]/2)-dx*k;CAMV.cy=(CAMV.cy!=null?CAMV.cy:V[1]+V[3]/2)+dy*k;pz.x=e.clientX;pz.y=e.clientY;camView();e.preventDefault();}},{passive:false});
 const up=e=>{P.delete(e.pointerId);if(pz&&pz.moved){const stop=ev=>{ev.stopPropagation();ev.preventDefault();};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,{capture:true}),50);}if(!P.size)pz=null;};
 document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);}
/* ---------- events ---------- */
document.addEventListener('click',e=>{if(S.tab!=='cam')return;const vi=LANG==='vi';
 const ctb=e.target.closest('[data-camtrim]');if(ctb){const f=(S.feats||[]).find(x=>x.id===CAMV.feat);const k=ctb.dataset.camtrim;if(k==='tap'){TRIM.on=!TRIM.on;camView();if(TRIM.on)toast(LANG==='vi'?'Chạm vào đoạn của đường cam cần cắt bỏ':'Tap the piece of the orange line to cut off');}else trimClip(f,k);return;}
 if(TRIM.on&&e.target.closest('#camSvg')){const f=(S.feats||[]).find(x=>x.id===CAMV.feat);if(f&&f.loop){const sv=$('#camSvg'),r=sv.getBoundingClientRect(),v=sv.viewBox.baseVal,k=Math.max(v.width/r.width,v.height/r.height);const x=v.x+v.width/2+(e.clientX-r.left-r.width/2)*k,y=-(v.y+v.height/2+(e.clientY-r.top-r.height/2)*k);
  let d=1e9;for(let i=0;i<f.loop.length;i++)d=Math.min(d,dsegP([x,y],f.loop[i],f.loop[(i+1)%f.loop.length]));if(d<=18*k){trimTap(f,[x,y]);return;}}}
 const cf=e.target.closest('[data-cf]');if(cf){CAMV.feat=CAMV.feat===cf.dataset.cf?null:cf.dataset.cf;TRIM.on=false;rCam();return;}
 const tg=e.target.closest('[data-tog]');if(tg){const i=S.ops.findIndex(o=>o.id===tg.dataset.tog);CAMV.op=i<0?null:i;setTimeout(camView,0);return;}
 const cv=e.target.closest('[data-camv]');if(cv){const k=cv.dataset.camv;if(k==='v3'||k==='grid'||k==='shade'){if(k==='v3')CAMV.v3=!CAMV.v3;else if(k==='grid')CAMV.grid=!CAMV.grid;else CAMV.shade=CAMV.shade===false;rCam();return;}if(k==='tp'){CAMV.tp=CAMV.tp===false;cv.classList.toggle('on',CAMV.tp!==false);cv.querySelector('svg').innerHTML='<path d="M3 17c3-6 5 2 8-4s5 2 10-6"/>'+(CAMV.tp===false?'<path d="M3 3l18 18"/>':'');}else if(k==='fit'){CAMV.z=1;CAMV.cx=CAMV.cy=null;}else{CAMV.z=Math.max(1,Math.min(40,(CAMV.z||1)*(k==='in'?1.5:1/1.5)));if(CAMV.z===1)CAMV.cx=CAMV.cy=null;}camView();return;}
 const b=e.target.closest('[data-camadd],[data-cama],[data-camz]');if(!b)return;const d=b.dataset;
 if(d.camadd){camAdd(d.camadd);return;}
 if(d.camz){S.zero=d.camz;applyZero();buildProgram();rCam();return;}
 const a=d.cama;
 if(a==='chamall'){undoNow();chamferAll();return;}if(a==='fromCad'){camFromCad();return;}if(a==='notes'){camFromNotes();return;}
 if(a==='import'){CAMIMP=true;verSave(vi?'Trước khi nhập file':'Before importing a file',true);$('#fileDxf').click();return;}
 if(a==='auto'){if(!S.geom){toast(vi?'Chưa có bản vẽ':'No drawing yet');return;}undoNow();verSave(vi?'Trước khi gợi ý tự động':'Before auto suggest',true);autoProgram();buildProgram();rCam();toast(vi?'Đã thêm nguyên công gợi ý — sửa / xóa tuỳ ý':'Suggested operations added — edit or delete as you like');return;}
 if(a==='clearDraw'){if(!S.geom)return;verSave(vi?'Trước khi xóa bản vẽ':'Before clearing the drawing',true);undoNow();Object.assign(S,{raw:{loops:[],circles:[],opens:[]},geom:null,feats:[],ops:[],excl:[],dwg:null,dxfName:'',src:'',ref:null,pdfInfo:null,pdfPage:0,meshT:null,meshInfo:null,meshAx:null,cylMap:null,_hm:null});PDFDOC=null;OPEN.clear();CAMV.feat=null;CAMV.op=null;WARN=[];buildProgram();rCam();toast(vi?'Đã xóa bản vẽ — bấm ↶ hoặc khôi phục phiên bản':'Drawing cleared — tap ↶ or restore a version');return;}
 if(a==='clearOps'){if(!S.ops.length)return;undoNow();verSave(vi?'Trước khi xóa hết nguyên công':'Before clearing operations',true);S.ops=[];OPEN.clear();CAMV.op=null;buildProgram();rCam();toast(vi?'Đã xóa — bấm ↶ hoặc khôi phục phiên bản':'Cleared — tap ↶ or restore a version');return;}
 if(a==='vsave'){const n=verSave(($('#verNote')||{}).value||'');if(n){rCam();toast((vi?'Đã lưu phiên bản v':'Saved version v')+n);}return;}
 if(a==='vload'){verRestore(+d.n);return;}
 if(a==='vdel'){const L=verList().filter(v=>v.n!==+d.n);try{localStorage.setItem(VER_KEY,JSON.stringify(L));}catch(_){}rCam();return;}});
document.addEventListener('change',e=>{if(S.tab!=='cam')return;const el=e.target;
 if(el.dataset.cst){const v=parseVal(el);if(v===null||v<0)return;const k=el.dataset.cst;S.stock[k]=v;S.def={...DEF0,...(S.def||{})};if(['x','y','z'].includes(k))S.def.stockAuto=false;syncStock();buildProgram();rCam();return;}
 if(el.dataset.cset){const v=parseVal(el);if(v===null)return;SETS()[el.dataset.cset]=v;buildProgram();rCam();return;}
 if(el.id==='camAutoT'){S.def={...DEF0,...(S.def||{})};S.def.autoTools=el.checked;persist();return;}
 if(el.id==='camAuto'){S.def={...DEF0,...(S.def||{})};S.def.stockAuto=el.checked;syncStock();buildProgram();rCam();return;}
 if(el.id==='camPost'){S.post=el.value;buildProgram();camCode();persist();return;}});
TABS.splice(TABS.indexOf('cad')+1,0,'cam');TABS.splice(TABS.indexOf('cad')+1,0,'solid');{const lead=['cad','solid','cam','program'],rest=TABS.filter(k=>!lead.includes(k));TABS.length=0;TABS.push(...lead,...rest);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cfly],[data-cpt],[data-campt],[data-camsel],[data-more]');if(!b){const tb=e.target.closest('#sheet [data-tab]');if(tb)setTimeout(closeSheet,0);return;}const d=b.dataset;
 if(d.more){const vi=LANG==='vi',PRI=['cad','solid','cam','program','sim'];openSheet(`<div class="grab"></div><h2>${vi?'Tất cả các mục':'Everything else'}</h2><div class="moregrid">${TABS.filter(k=>!PRI.includes(k)).map(k=>`<button data-tab="${k}" class="${S.tab===k?'on':''}">${IC[k]}<span>${esc(navL(k))}</span></button>`).join('')}</div>`);return;}
 if(S.tab==='cad'){if(d.cfly!=null){const g=+d.cfly;CADV.fly=CADV.fly===g?null:g;rCad();return;}if(d.cpt){CADV.ptab=d.cpt;rCad();return;}}
 if(S.tab==='cam'){if(d.campt){CAMV.ptab=d.campt;rCam();return;}if(d.camsel!=null){if(e.target.closest('.sw'))return;CAMV.op=+d.camsel;CAMV.ptab='op';rCam();return;}}});
document.addEventListener('keydown',e=>{if(S.tab==='cam'&&(e.key==='Enter'||e.key===' ')){const r=e.target.closest&&e.target.closest('[data-camsel]');if(r){e.preventDefault();r.click();}}});
/* ================= NEST (many parts on one sheet) ================= */
const NEST0={proc:'router',kerf:0.06,cutF:100,pierce:0.5,smallD:1.25,smallPct:65,leadL:0.2,overburn:0.04,onCode:'M03',offCode:'M05',mode:'flat',w:24,h:12,sheetT:0.5,partT:0.5,margin:0.5,tabW:0.25,tabT:0.03,tabEvery:5,tabFixed:0,hold:'screw',removal:'break',tool:'',items:[]};
let NESTR=null,NESTG='';
const NPDEF={L:[4,3],rib:[10,1],plate:[3,2]};
function demoPart(src,it){const R=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];const d=NPDEF[src],w=Math.max(0.2,(it&&+it.w)||(d&&d[0])||1),h=Math.max(0.2,(it&&+it.h)||(d&&d[1])||1);
 if(src==='L'){const t=Math.min(1,w/3,h/3),hr=Math.min(0.1005,t*0.25),e=t/2;return{name:'L-bracket',loops:[[[0,0],[w,0],[w,t],[t,t],[t,h],[0,h]]],circles:[{x:e,y:e,r:hr},{x:w-e,y:e,r:hr},{x:e,y:h-e,r:hr}]};}
 if(src==='rib'){const e=Math.min(0.5,h/2,w/4),hr=Math.min(0.1328,h*0.25);return{name:'Rib',loops:[R(0,0,w,h)],circles:[{x:e,y:h/2,r:hr},{x:w-e,y:h/2,r:hr}]};}
 if(src==='plate'){const e=Math.min(0.4,w/5,h/5),hr=Math.min(0.1005,e*0.5),cr=Math.min(0.375,Math.min(w,h)*0.2);return{name:'Plate',loops:[R(0,0,w,h)],circles:[{x:w/2,y:h/2,r:cr},{x:e,y:e,r:hr},{x:w-e,y:e,r:hr},{x:e,y:h-e,r:hr},{x:w-e,y:h-e,r:hr}]};}
 const p0=demoPart0(src);if(!p0||!it||!(+it.w>0))return p0;const ob=p0.loops.length?C.bbox(p0.loops.reduce((a,b)=>Math.abs(C.area(b))>Math.abs(C.area(a))?b:a)):[0,0,1,1];const f=(+it.w)/((ob[2]-ob[0])||1);if(Math.abs(f-1)<1e-6)return p0;
 return{...p0,loops:p0.loops.map(l=>l.map(q=>[q[0]*f,q[1]*f])),circles:(p0.circles||[]).map(c=>({...c,x:c.x*f,y:c.y*f,r:c.r*f}))};}
function nestNative(src){const p=NPDEF[src]?null:demoPart0(src);if(NPDEF[src])return NPDEF[src];if(!p||!p.loops.length)return[0,0];const b=C.bbox(p.loops.reduce((a,c)=>Math.abs(C.area(c))>Math.abs(C.area(a))?c:a));return[b[2]-b[0],b[3]-b[1]];}
function demoPart0(src){
 if(src&&src.startsWith('u:')){const u=(S.nestParts||[]).find(x=>x.id===src);if(u)return{name:u.name,loops:u.loops,circles:u.circles};}
 if(src==='current'&&S.geom){const b=C.geomBox(S.geom);const g=C.scaleGeom(S.geom,1,-b[0],-b[1]);const ex=new Set(S.excl||[]);return{name:S.hdr.name||'Part',loops:g.loops,circles:g.circles,ld:g.ld};}
 return null;}
function snapOuter(lp,w){let best=null,acc=0;for(let i=0;i<lp.length;i++){const a=lp[i],b=lp[(i+1)%lp.length],L=C.dist(a,b);if(L<1e-9)continue;let u=((w[0]-a[0])*(b[0]-a[0])+(w[1]-a[1])*(b[1]-a[1]))/(L*L);u=Math.max(0,Math.min(1,u));const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,d=Math.hypot(w[0]-x,w[1]-y);if(!best||d<best.d)best={x,y,d,s:acc+u*L,segL:L,u,ang:Math.atan2(b[1]-a[1],b[0]-a[0])};acc+=L;}return best;}
function nestInv(p,X,Y){let x=X-p.x,y=Y-p.y;const w=p.T.w,h=p.T.h;let ox,oy;if(p.rot===90){oy=h-x;ox=y;}else if(p.rot===180){ox=w-x;oy=h-y;}else if(p.rot===270){oy=x;ox=w-y;}else{ox=x;oy=y;}return[ox+p.T.bx,oy+p.T.by];}
function nestOv(p){S.nestPos=S.nestPos||{};return S.nestPos[p.key]||(S.nestPos[p.key]={x:p.x,y:p.y,rot:p.rot});}
function nestRotSel(){const p=NESTR.placed.find(q=>q.key===S.nestSel);if(!p)return;const o=nestOv(p);const cx=p.x+p.w/2,cy=p.y+p.h/2;o.rot=(o.rot+90)%360;const w=o.rot%180?p.T.h:p.T.w,h=o.rot%180?p.T.w:p.T.h;o.x=+(Math.round((cx-w/2)/0.05)*0.05).toFixed(4);o.y=+(Math.round((cy-h/2)/0.05)*0.05).toFixed(4);persist();rNest();}
function nestDragWire(sv){let drag=null;const upp=()=>1/sv.getScreenCTM().a;
 sv.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-pk]');if(!g)return;const p=NESTR.placed[+g.dataset.pk];S.nestSel=p.key;drag={p,g,x0:e.clientX,y0:e.clientY,ox:p.x,oy:p.y,moved:false};sv.setPointerCapture(e.pointerId);e.preventDefault();});
 sv.addEventListener('pointermove',e=>{if(!drag)return;const k=upp(),dx=(e.clientX-drag.x0)*k,dy=-(e.clientY-drag.y0)*k;if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>4)drag.moved=true;if(!drag.moved)return;const nx=Math.round((drag.ox+dx)/0.05)*0.05,ny=Math.round((drag.oy+dy)/0.05)*0.05;drag.nx=nx;drag.ny=ny;drag.g.setAttribute('transform',`translate(${nx-drag.ox} ${-(ny-drag.oy)})`);});
 const end=e=>{if(!drag)return;const d=drag;drag=null;if(d.moved&&d.nx!=null){const o=nestOv(d.p);o.x=+d.nx.toFixed(4);o.y=+d.ny.toFixed(4);o.rot=d.p.rot;}persist();rNest();};
 sv.addEventListener('pointerup',end);sv.addEventListener('pointercancel',end);}
function nestTap(e){if(!S.nestTapOn)return;const sv=e.currentTarget,pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse());const X=q.x,Y=-q.y;
 const vb=sv.viewBox.baseVal,th=26*vb.width/Math.max(1,sv.clientWidth),R=NESTR;S.nestTabs=S.nestTabs||{};const vi=LANG==='vi';
 let hit=null;for(const p of R.placed)for(const tb of p.tabs){const d=Math.hypot(tb.x-X,tb.y-Y);if(d<Math.max(th*0.6,S.nest.tabW*0.75)&&(!hit||d<hit.d))hit={p,tb,d};}
 const own=p=>{if(!Array.isArray(S.nestTabs[p.T.src]))S.nestTabs[p.T.src]=p.tabs.map(tb=>nestInv(p,tb.x,tb.y));return S.nestTabs[p.T.src];};
 if(hit){const L=own(hit.p);const iv=nestInv(hit.p,hit.tb.x,hit.tb.y);let bi=-1,bd=1e9;L.forEach((m,i)=>{const d=Math.hypot(m[0]-iv[0],m[1]-iv[1]);if(d<bd){bd=d;bi=i;}});if(bi>=0)L.splice(bi,1);toast(vi?'Đã bỏ tab':'Tab removed');}
 else{let best=null;for(const p of R.placed){const sn=snapOuter(p.outer,[X,Y]);if(sn&&sn.d<th&&(!best||sn.d<best.sn.d))best={p,sn};}
  if(!best){toast(vi?'Chạm gần đường viền chi tiết để đặt tab':'Tap near a part outline to place a tab');return;}
  const L=own(best.p);L.push(nestInv(best.p,best.sn.x,best.sn.y));const need=S.nest.tabW+R.D;toast((vi?'Đã thêm tab':'Tab added')+(best.sn.segL<need?(vi?' — cạnh ngắn hơn bề rộng tab':' — edge shorter than the tab'):''));}
 persist();rNest();}
async function nestImport(f){const vi=LANG==='vi';try{const txt=await f.text();const pr=C.parseDXF(txt,0.0002);const g0=C.buildGeom(pr,0.0002);const b=C.geomBox(g0);const ext=Math.max(b[2]-b[0],b[3]-b[1]);let units=pr.units;if(!units)units=ext>40?'mm':'in';
  const sc=units==='mm'?1/25.4:units==='cm'?1/2.54:units==='m'?39.37:1;const g=C.scaleGeom(g0,sc,0,0);if(!g.loops||!g.loops.length){toast(vi?'Không thấy đường viền kín trong DXF':'No closed outline in the DXF');return;}
  const bb=C.geomBox(g),g2=C.scaleGeom(g,1,-bb[0],-bb[1]);S.nestParts=S.nestParts||[];const id='u:'+Date.now().toString(36);const name=f.name.replace(/\.[^.]+$/,'');
  S.nestParts.push({id,name,loops:g2.loops,circles:g2.circles||[]});S.nest.items.push({src:id,qty:1});persist();rNest();toast((vi?'Đã thêm ':'Added ')+name+' · '+fl(bb[2]-bb[0],3)+' × '+fl(bb[3]-bb[1],3)+' '+ulab());}catch(err){toast((vi?'Lỗi đọc DXF: ':'DXF error: ')+err.message);}}
function nestCompute(){
 const N=S.nest={...NEST0,...(S.nest||{})};const tl=toolById(N.tool)||findTool(x=>x.type==='flat'&&x.dia<=0.25)||findTool(x=>x.type==='flat');N.tool=tl?tl.id:'';const JET=N.proc&&N.proc!=='router',D=JET?(N.kerf||0.06):(tl?tl.dia:0.25),gap=JET?Math.max(D*2,0.12):D+0.125;
 const types=[];N.items.forEach((it,ti)=>{const p=demoPart(it.src,it);if(!p||!p.loops.length)return;const outer=p.loops.reduce((a,b)=>Math.abs(C.area(b))>Math.abs(C.area(a))?b:a);const b=C.bbox(outer);types.push({...p,ti,src:it.src,qty:+it.qty||0,outer,w:b[2]-b[0],h:b[3]-b[1],bx:b[0],by:b[1],area:(b[2]-b[0])*(b[3]-b[1])});});
 types.sort((a,b)=>b.area-a.area);const placed=[],W=N.w-N.margin,H=N.h-N.margin,warn=[];
 const fits=(x,y,w,h)=>x>=N.margin-1e-9&&y>=N.margin-1e-9&&x+w<=W+1e-9&&y+h<=H+1e-9&&!placed.some(p=>x<p.x+p.w+gap-1e-9&&x+w+gap>p.x+1e-9&&y<p.y+p.h+gap-1e-9&&y+h+gap>p.y+1e-9);
 const tryPlace=T=>{let best=null;const cands=[[N.margin,N.margin]];placed.forEach(p=>{cands.push([p.x+p.w+gap,p.y],[p.x,p.y+p.h+gap],[N.margin,p.y+p.h+gap],[p.x+p.w+gap,N.margin]);});
  for(const rot of[0,90,180,270]){const w=rot%180?T.h:T.w,h=rot%180?T.w:T.h;for(const c of cands){if(fits(c[0],c[1],w,h)){if(!best||c[1]<best.y-1e-9||(Math.abs(c[1]-best.y)<1e-9&&c[0]<best.x))best={x:c[0],y:c[1],w,h,rot,T};}}}
  if(best){placed.push(best);return true;}return false;};
 for(const T of types){if(T.qty>0){let n=0;for(let i=0;i<T.qty;i++)if(tryPlace(T))n++;if(n<T.qty)warn.push(`${T.name}: ${n}/${T.qty} ${t('placed')} — ${LANG==='vi'?'không vừa tấm':'does not fit the sheet'}`);}}
 let guard=0,any=true;while(any&&guard++<300){any=false;for(const T of types)if(T.qty===0&&tryPlace(T))any=true;}
 // manual positions (drag / rotate)
 {const cnt={};S.nestPos=S.nestPos||{};placed.forEach(p=>{const k=p.T.src+'#'+(cnt[p.T.src]=(cnt[p.T.src]||0)+1);p.key=k;const o=S.nestPos[k];if(o){p.rot=o.rot;p.w=o.rot%180?p.T.h:p.T.w;p.h=o.rot%180?p.T.w:p.T.h;p.x=o.x;p.y=o.y;p.moved=true;}});
  placed.forEach((p,i)=>{if(!p.moved)return;if(p.x<-1e-6||p.y<-1e-6||p.x+p.w>N.w+1e-6||p.y+p.h>N.h+1e-6)warn.push(`${p.T.name}: ${LANG==='vi'?'nằm ngoài tấm':'off the sheet'}`);
   placed.forEach((q,j)=>{if(j<=i&&q.moved)return;if(j===i)return;if(p.x<q.x+q.w+gap-1e-6&&p.x+p.w+gap>q.x+1e-6&&p.y<q.y+q.h+gap-1e-6&&p.y+p.h+gap>q.y+1e-6)warn.push(`${p.T.name} ↔ ${q.T.name}: ${LANG==='vi'?'quá sát hoặc chồng nhau (cần hở ≥ dao + 1/8")':'too close or overlapping (need ≥ tool + 1/8")'}`);});});}
 // transform geometry
 const xf=(p,q)=>{let x=q[0]-p.T.bx,y=q[1]-p.T.by;const w=p.T.w,h=p.T.h;if(p.rot===90){[x,y]=[h-y,x];}else if(p.rot===180){[x,y]=[w-x,h-y];}else if(p.rot===270){[x,y]=[y,w-x];}return[x+p.x,y+p.y];};
 placed.forEach((p,k)=>{p.xf=q=>xf(p,q);p.id=k;p.loops=p.T.loops.map(l=>l.map(q=>xf(p,q)));p.circles=p.T.circles.map(c=>{const q=xf(p,[c.x,c.y]);return{x:q[0],y:q[1],r:c.r};});p.outer=p.T.outer.map(q=>xf(p,q));if(C.area(p.outer)<0)p.outer.reverse();
  // tabs on straight edges, away from corners
  const per=C.perim(p.outer,true),n=N.tabFixed>0?Math.round(N.tabFixed):Math.max(2,Math.ceil(per/N.tabEvery)),need=N.tabW+D+0.05;const segs=[];let acc=0;
  for(let i=0;i<p.outer.length;i++){const a=p.outer[i],b=p.outer[(i+1)%p.outer.length],L=C.dist(a,b);segs.push({a,b,L,s:acc});acc+=L;}
  const ok=segs.filter(s=>s.L>=need);const tabs=[];
  for(let k2=0;k2<n&&ok.length;k2++){const target=(k2+0.5)*per/n;let bs=null,bd=1e18;for(const s of ok){const lo=s.s+need/2,hi=s.s+s.L-need/2;const tt=Math.min(hi,Math.max(lo,target));const d=Math.abs(tt-target);if(d<bd&&!tabs.some(q=>Math.abs(q.s-tt)<need*1.5)){bd=d;bs={s:tt,seg:s};}}
   if(bs){const u=(bs.s-bs.seg.s)/bs.seg.L;tabs.push({s:bs.s,x:bs.seg.a[0]+(bs.seg.b[0]-bs.seg.a[0])*u,y:bs.seg.a[1]+(bs.seg.b[1]-bs.seg.a[1])*u,ang:Math.atan2(bs.seg.b[1]-bs.seg.a[1],bs.seg.b[0]-bs.seg.a[0])});}}
  const man=(S.nestTabs||{})[p.T.src];if(Array.isArray(man)){tabs.length=0;man.forEach((q,mi)=>{const w=xf(p,q),sn=snapOuter(p.outer,w);tabs.push({...sn,mi});});tabs.sort((a,b)=>a.s-b.s);p.manual=true;}
  p.tabs=tabs;p.per=per;
  if(!p.manual&&tabs.length<n)warn.push(`${p.T.name} #${k+1}: ${tabs.length}/${n} ${t('tabsN')} (${LANG==='vi'?'thiếu cạnh thẳng':'not enough straight edges'})`);
  if(p.manual&&!tabs.length)warn.push(`${p.T.name} #${k+1}: ${LANG==='vi'?'chưa có tab nào — chi tiết sẽ rời ra khi cắt':'no tabs — the part will come loose'}`);
  if(Math.max(p.w,p.h)>8&&tabs.length<3)warn.push(`${p.T.name} #${k+1}: ${LANG==='vi'?'chi tiết dài chỉ có':'long part has only'} ${tabs.length} ${t('tabsN')}`);});
 // screw holes in the skeleton
 const holes=[];if(N.hold==='screw'){const inset=Math.max(0.3,N.margin*0.6),clr=0.3+gap/2;const cand=[];const nx=Math.max(2,Math.round(N.w/6)+1),ny=Math.max(2,Math.round(N.h/6)+1);
  for(let i=0;i<nx;i++){const x=inset+(N.w-2*inset)*i/(nx-1);cand.push([x,inset],[x,N.h-inset]);}for(let j=1;j<ny-1;j++){const y=inset+(N.h-2*inset)*j/(ny-1);cand.push([inset,y],[N.w-inset,y]);}
  for(const c of cand)if(!placed.some(p=>c[0]>p.x-clr&&c[0]<p.x+p.w+clr&&c[1]>p.y-clr&&c[1]<p.y+p.h+clr))holes.push(c);
  // also gaps between parts
 }
 if(N.tabT<0.04&&N.hold==='vacuum')warn.push(LANG==='vi'?'Tab mỏng hơn .040" trên bàn hút: chi tiết dễ bị xê dịch.':'Tabs thinner than .040" on a vacuum table: parts may shift.');
 if(N.tabT<0.04&&N.mode==='twoSide')warn.push(LANG==='vi'?'Tab mỏng hơn .040" cho chi tiết 3D hai mặt.':'Tabs thinner than .040" for a two-sided 3D part.');
 if(N.tabW<D)warn.push(LANG==='vi'?`Tab rộng ${fl(N.tabW,3)} hẹp hơn Ø dao ${fl(D,3)}.`:`Tab ${fl(N.tabW,3)} is narrower than the cutter Ø${fl(D,3)}.`);
 if(N.removal==='break'&&N.tabT>0.06)warn.push(LANG==='vi'?'Tab dày hơn .060" khó bẻ bằng tay — chọn phay trên đồ gá.':'Tabs thicker than .060" are hard to break by hand — mill them instead.');
 if(N.sheetT<N.partT)warn.push(LANG==='vi'?'Tấm mỏng hơn chi tiết.':'Sheet is thinner than the part.');
 NESTR={placed,holes,warn,D,gap,tool:tl};return NESTR;}
const PROC={router:['CNC router / mill','Phay CNC / router'],plasma:['Plasma','Cắt plasma'],laser:['Laser','Cắt laser'],waterjet:['Waterjet','Cắt tia nước']};
const PROCDEF={plasma:{kerf:0.06,cutF:100,pierce:0.5,smallD:1.25,smallPct:65,leadL:0.2,overburn:0.04,onCode:'M03',offCode:'M05'},laser:{kerf:0.008,cutF:120,pierce:0.3,smallD:0.5,smallPct:60,leadL:0.08,overburn:0.01,onCode:'M03 S100',offCode:'M05'},waterjet:{kerf:0.03,cutF:12,pierce:1.0,smallD:0.5,smallPct:60,leadL:0.12,overburn:0,onCode:'M07',offCode:'M09'}};
function sArea(L){let a=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;}
function jetProgram(){const N=S.nest,R=NESTR||nestCompute(),k=K(),vi=LANG==='vi',m=mat(),mc=mach(),out=[],f4=v=>(+v*k).toFixed(4).replace(/0+$/,'').replace(/\.$/,'');if(!R.placed.length)return'';
 const L=x=>out.push(x),cm=x=>'('+String(x).toUpperCase().replace(/[()]/g,'').slice(0,60)+')';let len=0,pierces=0,last=[0,0];
 L('%');L('O2001 '+cm((S.hdr.name||'NEST')+' '+N.proc));[ 'MINI CAM '+N.proc.toUpperCase()+' NEST '+S.hdr.date,'MACHINE '+mc.name,'MATERIAL '+m.en+' '+fl(N.sheetT,3),'SHEET '+fl(N.w,3)+' X '+fl(N.h,3),'KERF '+fl(N.kerf,4)+' - OFFSET IN CAM (NO G41/G42)','CUT ORDER: HOLES FIRST, OUTLINE LAST','X0 Y0 LOWER LEFT OF SHEET'].forEach(h=>L(cm(h)));
 L((S.units==='mm'?'G21':'G20')+' G17 G40 G90 G94');
 const cut=(loop,isHole,small,name)=>{let P=loop.slice();if(sArea(P)<0)P.reverse();const kr=N.kerf/2;P=offPoly(P,isHole?-kr:kr);
  // plasma/laser convention: outer CW, holes CCW  (square edge on the part)
  if(!isHole)P.reverse();
  // start: midpoint of the longest edge
  let bi=0,bl=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>bl){bl=d;bi=i;}}const a=P[bi],b=P[(bi+1)%P.length],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];const seq=[mid,...P.slice(bi+1),...P.slice(0,bi+1),mid];
  const tx=(b[0]-a[0])/bl,ty=(b[1]-a[1])/bl;// scrap side normal: holes -> inside (left of CCW travel), outer CW -> left = outside
  const nxs=-ty,nys=tx;let pierce;let ll=Math.min(N.leadL,isHole?Math.max(0.02,Math.sqrt(Math.abs(sArea(P)))*0.3):N.leadL);
  if(small){const c=P.reduce((s_,q)=>[s_[0]+q[0]/P.length,s_[1]+q[1]/P.length],[0,0]);pierce=c;}else pierce=[mid[0]+nxs*ll-tx*ll*0.4,mid[1]+nys*ll-ty*ll*0.4];
  L(cm(name));L('G00 X'+f4(pierce[0])+' Y'+f4(pierce[1]));L(N.onCode);if(N.pierce>0)L('G04 P'+(+N.pierce).toFixed(2));pierces++;
  const F=N.cutF*(small?N.smallPct/100:1);L('G01 X'+f4(mid[0])+' Y'+f4(mid[1])+' F'+(+F*k).toFixed(1));len+=Math.hypot(mid[0]-pierce[0],mid[1]-pierce[1]);let pp=mid;
  const hm_=Math.floor(seq.length/2),simp=[...rdp(seq.slice(0,hm_+1),0.0005),...rdp(seq.slice(hm_),0.0005).slice(1)];for(const q of simp.slice(1)){L('X'+f4(q[0])+' Y'+f4(q[1]));len+=Math.hypot(q[0]-pp[0],q[1]-pp[1]);pp=q;}
  if(N.overburn>0){let rem=N.overburn;for(let i=0;i<seq.length-1&&rem>1e-6;i++){const u=seq[i],v=seq[i+1],d=Math.hypot(v[0]-u[0],v[1]-u[1]);if(d<1e-9)continue;const tt=Math.min(1,rem/d);L('X'+f4(u[0]+(v[0]-u[0])*tt)+' Y'+f4(u[1]+(v[1]-u[1])*tt));rem-=d*tt;len+=d*tt;}}
  L(N.offCode);last=pp;};
 const rdp=(P,e)=>{if(P.length<3)return P;const keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;const st=[[0,P.length-1]];while(st.length){const[i0,i1]=st.pop();let md=0,mi=-1;const a=P[i0],b=P[i1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let i=i0+1;i<i1;i++){const d=Math.abs((P[i][0]-a[0])*dy-(P[i][1]-a[1])*dx)/l;if(d>md){md=d;mi=i;}}if(md>e&&mi>0){keep[mi]=1;st.push([i0,mi],[mi,i1]);}}return P.filter((_,i)=>keep[i]);};
 R.placed.forEach((p,k_)=>{const nm=p.T.name+' '+(k_+1);p.circles.forEach((c,i)=>{const pts=[];for(let a=0;a<64;a++)pts.push([c.x+c.r*Math.cos(a/64*2*Math.PI),c.y+c.r*Math.sin(a/64*2*Math.PI)]);cut(pts,true,2*c.r<N.smallD,'HOLE D'+fl(2*c.r,3)+' '+nm);});
  p.loops.filter(l=>l!==p.outer).forEach((l,i)=>{const bb=C.bbox(l);cut(l,true,Math.max(bb[2]-bb[0],bb[3]-bb[1])<N.smallD,'INNER '+(i+1)+' '+nm);});
  cut(p.outer,false,false,'OUTLINE '+nm);});
 L('G00 X0 Y0');L('M30');L('%');R.time=len/Math.max(1,N.cutF)*60+pierces*(N.pierce||0)+pierces*2;R.pierces=pierces;R.cutLen=len;return gAscii(out.join('\n').toUpperCase());}
function nestProgram(){
 const N=S.nest,R=NESTR||nestCompute();if(!R.placed.length||!R.tool)return'';
 if(N.proc&&N.proc!=='router')return jetProgram();const tl=R.tool,m=mat(),mc=mach();const prog=[];let last=null,first=true,pos=null;const sr=[0,0,N.w,N.h];
 const ctxB=(tool,feat)=>({tool,feat,stockRect:sr,clear:1,retract:0.1,tol:0.0003,pos});
 const run=(tool,op,feat,name)=>{const o={...newOp(op.type,null,tool.id,op),...op};const r=C.genOp(o,ctxB(tool,feat));if(!r.moves.length)return;prog.push({t:'op',i:-1,name});
  if(last!==tool.id){prog.push({t:'tool',tool:{num:tool.num,desc:tool.desc+' D'+(+tool.dia.toFixed(4))},idx:S.tools.indexOf(tool)});prog.push({t:'spin',s:o.rpm,first});const fm=r.moves.find(q=>q.x!==undefined)||{x:0,y:0};prog.push({t:'g43',x:fm.x,y:fm.y,h:tool.num});first=false;last=tool.id;}
  prog.push(...r.moves);pos=r.end;};
 const thick=N.partT,top=0;
 // 1 screw holes
 if(N.hold==='screw'&&R.holes.length){const dr=ensureTool({type:'drill',desc:'17/64 drill (1/4-20 clearance)',dia:0.2656,flutes:2,mat:'hss',coat:'black',tipAngle:118,loc:Math.max(1,N.sheetT+0.5),oal:4});
  run(dr,{type:'drill',zTop:N.sheetT-thick,zBot:-thick-0.3*0.2656-0.05,cycle:'G83',peck:0.1},{kind:'holes',dia:0.2656,pts:R.holes},'1 SCREW HOLES 1/4-20');}
 // 2 face
 if(N.sheetT>thick+0.0005){const fm=findTool(x=>x.type==='face')||tl;run(fm,{type:'face',zTop:N.sheetT-thick,zBot:0},{kind:'none'},'2 FACE SHEET');}
 // 3 part holes by diameter
 const byD={};R.placed.forEach(p=>p.circles.forEach(c=>{const k=(2*c.r).toFixed(4);(byD[k]=byD[k]||[]).push([c.x,c.y]);}));
 const spot=findTool(x=>x.type==='spot');
 Object.keys(byD).sort().forEach(k=>{const d=+k;if(d>0.5)return;if(spot)run(spot,{type:'spot',zBot:-Math.min(d/2+0.01,spot.dia*0.45),cycle:'G82',dwell:0.2},{kind:'holes',dia:d,pts:byD[k]},'3 SPOT D'+k);});
 Object.keys(byD).sort().forEach(k=>{const d=+k;if(d>0.5){const em=findTool(x=>x.type==='flat'&&x.dia<=d*0.7)||tl;run(em,{type:'circ',zBot:-(thick+0.02)},{kind:'holes',dia:d,pts:byD[k]},'3 HELICAL BORE D'+k);return;}
  const tap=C.TAPS.find(x=>Math.abs(x[3]-d)<0.003);const dr=ensureTool({type:'drill',desc:(tap?tap[4]+' ':'')+'Ø'+d.toFixed(4)+' drill',dia:d,flutes:2,mat:'hss',coat:'black',tipAngle:118,loc:thick+0.5,oal:thick+2});
  run(dr,{type:'drill',zBot:-(thick+0.3*d+0.03),cycle:thick>3*d?'G83':'G81',peck:d},{kind:'holes',dia:d,pts:byD[k]},'3 DRILL D'+k);
  if(tap){const tp=ensureTool({type:'tap',desc:tap[0]+' spiral point tap',dia:tap[1],flutes:3,mat:'hss',coat:'none',pitch:tap[2],loc:1,oal:2.5});run(tp,{type:'tap',zBot:-(thick+0.05)},{kind:'holes',dia:d,pts:byD[k]},'3 TAP '+tap[0]);}});
 // 4 pockets + 5 contour with tabs
 R.placed.forEach((p,k)=>{const feats=C.classify({loops:p.loops,circles:[],opens:[]});feats.filter(f=>f.kind==='pocket').forEach(f=>run(tl,{type:'adaptive',zBot:-Math.min(0.25,thick),leave:0},f,'4 POCKET '+p.T.name+' '+(k+1)));});
 const tz=-(thick)+N.tabT;
 R.placed.forEach((p,k)=>{run(tl,{type:'contour',zBot:-(thick+0.02),leave:0,lead:'arc',tabs:{pts:p.tabs.map(q=>[q.x,q.y]),w:N.tabW,z:tz}},{kind:'profile',loop:p.outer},'5 CONTOUR+TABS '+p.T.name+' '+(k+1));});
 prog.push({t:'op',i:-1,name:'6 MEASURE PARTS ON MACHINE (M00)'});
 const k_=K(),scale=b=>{if(b.t==='cycle')return{...b,pts:b.pts.map(p=>[p[0]*k_,p[1]*k_]),z:b.z*k_,r:b.r*k_,q:b.q*k_,f:b.f*k_,clear:b.clear*k_};if(b.t==='g43')return{...b,x:b.x*k_,y:b.y*k_};if(b.g!==undefined){const o={...b,x:b.x*k_,y:b.y*k_,z:b.z*k_};if(b.f&&!b.inv)o.f=b.f*k_;if(b.g>1){o.i=b.i*k_;o.j=b.j*k_;}return o;}return b;};
 const g=(S.post==='siemens'?C.postSiemens:C.post)(prog.map(scale),{arcfit:SETS().arcfit!==false,units:S.units,clear:k_,post:S.post,name:(S.hdr.name||'NEST')+' NEST',progNo:2001,coolant:true,lineNums:S.lineNums,toolStop:S.toolStop,stopCode:S.stopCode||'M00',
  header:['MINI CAM NEST '+S.hdr.date,'MACHINE '+mc.name,'MATERIAL '+m.en,'SHEET '+fl(N.w,3)+' X '+fl(N.h,3)+' X '+fl(N.sheetT,3),'X0 Y0 LOWER LEFT OF SHEET - Z0 TOP OF FINISHED PART',(N.hold==='screw'?'SCREW SHEET TO SUBPLATE AFTER OP 1':'VACUUM HOLD'),'TABS '+fl(N.tabW,3)+' W X '+fl(N.tabT,3)+' T']});
 const segs=C.simSegs(prog,1);R.time=C.cycleTime(segs,mc.rapid,prog.filter(b=>b.t==='tool').length,S.toolStop?60:30);R.prog=prog;return gAscii(postCustom(g,prog));}
function nestSVG(){
 const N=S.nest,R=NESTR;const pad=0.6,W=N.w+2*pad,H=N.h+2*pad;const sw=W/500;const P=l=>l.map((q,i)=>(i?'L':'M')+q[0].toFixed(3)+' '+(-q[1]).toFixed(3)).join('')+'Z';
 const cols=['#2457d6','#8b4fd6','#1c9b5f','#e0457b','#0a9bb0','#c48a00'];
 let s=`<rect x="0" y="${-N.h}" width="${N.w}" height="${N.h}" rx="${sw*4}" fill="#dfe4e9" stroke="#8d969e" stroke-width="${sw*1.5}"/><rect x="${N.margin}" y="${-N.h+N.margin}" width="${N.w-2*N.margin}" height="${N.h-2*N.margin}" fill="none" stroke="#8d969e" stroke-dasharray="${sw*5} ${sw*4}" stroke-width="${sw}"/>`;
 R.placed.forEach((p,k)=>{const c=cols[p.T.ti%cols.length];s+=`<g data-pk="${k}" style="${S.nestMoveOn?'cursor:grab':''}">${S.nestMoveOn&&S.nestSel===p.key?`<rect x="${p.x-0.08}" y="${-(p.y+p.h)-0.08}" width="${p.w+0.16}" height="${p.h+0.16}" fill="none" stroke="#ff6a13" stroke-width="${sw*2.5}" stroke-dasharray="${sw*6} ${sw*4}"/>`:''}`;s+=`<path d="${p.loops.map(P).join('')}" fill="${c}" fill-opacity=".22" fill-rule="evenodd" stroke="${c}" stroke-width="${sw*1.6}"/>`;
  p.circles.forEach(q=>s+=`<circle cx="${q.x}" cy="${-q.y}" r="${q.r}" fill="#fff" stroke="${c}" stroke-width="${sw*1.2}"/>`);
  p.tabs.forEach(q=>s+=`<rect transform="rotate(${(-(q.ang||0)*180/Math.PI).toFixed(2)} ${q.x} ${-q.y})" x="${q.x-N.tabW/2-R.D/2}" y="${-q.y-R.D/2}" width="${N.tabW+R.D}" height="${R.D}" rx="${sw*2}" fill="#ff6a13" stroke="#b54200" stroke-width="${sw*0.8}"/>`);
  s+=`<text x="${p.x+p.w/2}" y="${-(p.y+p.h/2)}" font-size="${Math.min(0.45,Math.min(p.w,p.h)*0.3)}" text-anchor="middle" dominant-baseline="middle" fill="#14181c" font-weight="700">${k+1}</text></g>`;});
 R.holes.forEach(q=>s+=`<circle cx="${q[0]}" cy="${-q[1]}" r="0.17" fill="#1c9b5f" stroke="#0d5c37" stroke-width="${sw}"/>`);
 return`<svg id="nestSvg" viewBox="${-pad} ${-N.h-pad} ${W} ${H}" style="width:100%;height:auto;${S.nestTapOn?'cursor:crosshair;outline:3px solid #ff6a13;outline-offset:2px;border-radius:6px;':''}${S.nestMoveOn?'outline:3px solid #8b4fd6;outline-offset:2px;border-radius:6px;touch-action:none;':''}" font-family="Barlow,system-ui,sans-serif">${s}</svg>`;}
function tabSectionSVG(){const N=S.nest,R=NESTR;const T=N.partT,tt=N.tabT,w=N.tabW,D=R.D;
 const zone=w+D,W=Math.max(zone*3,1.6),sc=300/W,Hh=Math.max(T*sc+90,140);const X=v=>10+v*sc,Y=v=>40+v*sc;const cx=W/2;
 let s=`<rect x="${X(0)}" y="${Y(0)}" width="${W*sc}" height="${T*sc}" fill="#eef1f4" stroke="#9aa3ab" stroke-dasharray="4 3"/>`;
 s+=`<rect x="${X(cx-w/2)}" y="${Y(T-tt)}" width="${w*sc}" height="${tt*sc}" fill="#ff6a13"/>`;
 const zb=T+0.02,zt=T-tt;s+=`<path d="M${X(0)} ${Y(zb)}H${X(cx-zone/2)}L${X(cx-zone/2+0.02)} ${Y(zt)}H${X(cx+zone/2-0.02)}L${X(cx+zone/2)} ${Y(zb)}H${X(W)}" fill="none" stroke="#2457d6" stroke-width="2.4" stroke-dasharray="7 4"/>`;
 s+=`<rect x="${X(cx-D/2)}" y="${Y(zt)-T*sc*1.1}" width="${D*sc}" height="${T*sc*1.1}" rx="3" fill="#8f979e" opacity=".55"/>`;
 s+=`<text x="${X(cx)}" y="${Y(T-tt)-T*sc*1.1-8}" font-size="12" text-anchor="middle" fill="#b54200" font-weight="700">TAB ${fl(w,3)} × ${fl(tt,3)}</text>`;
 s+=`<text x="${X(0)}" y="${Y(zb)+22}" font-size="11.5" fill="#2457d6" font-weight="600">${LANG==='vi'?'Tâm dao nhấc lên qua tab (vùng = rộng tab + Ø dao)':'Tool centre lifts over the tab (zone = tab width + tool Ø)'}</text>`;
 return`<svg viewBox="0 0 ${W*sc+20} ${Hh}" style="width:100%;height:auto;max-height:240px;background:#fff;border-radius:10px" font-family="Barlow,system-ui,sans-serif">${s}</svg>`;}
function tabCheckRes(){const N=S.nest,R=NESTR;const tl=R.tool;if(!tl)return null;const minTabs=Math.max(1,Math.min(...R.placed.map(p=>p.tabs.length||1)));const m=mat();
 const f=C.feeds(tl,m,'contour',{machine:mach(),stick:stickOf(tl)});const ap=Math.min(N.partT,(tl.loc||1)*0.9,f.doc||N.partT),p=C.mprops(m);/* last step-down frees the part: only that pass loads the tabs */const ft=C.sideForce(p.kc,tl.dia,ap,tl.dia,f.feed,f.rpm);
 const vi=LANG==='vi';const loads=[{dir:'inplane',force:ft,label:vi?`Lực ngang khi cắt biên Ø${fl(tl.dia,3)}, sâu ${fl(ap,3)}, F${f.feed} S${f.rpm}`:`Side force, contour Ø${fl(tl.dia,3)} ${fl(ap,3)} deep at F${f.feed} S${f.rpm}`},{dir:'through',force:0.3*ft,label:vi?'Lực kéo lên (0.3 × lực ngang)':'Helix pull (0.3 × side force)'}];
 return Object.assign(C.tabCheck(m,N.tabW,N.tabT,Math.max(R.D||tl.dia,0.05),minTabs,loads),{n:minTabs});}
function tabCheckRows(){const r=tabCheckRes();if(!r)return'';const c=v=>`<b style="color:${v<2?'var(--bad)':'var(--ok)'}">${v>=999?'—':v.toFixed(2)}</b>`;
 return r.rows.map(x=>`<tr><td>${esc(x.label)}</td><td class="n">${Math.round(x.force)} lbf</td><td class="n">${Math.round(x.holds)} lbf</td><td class="n">${c(x.sf)}</td><td class="n">${x.minT?fl(x.minT,3):'—'}</td></tr>`).join('');}
function tabCheckNotes(){const r=tabCheckRes(),N=S.nest,vi=LANG==='vi';if(!r)return'';const out=[];
 out.push(`${esc(vi?r.p.vi:r.p.name)}: ${vi?'giới hạn chảy':'yield'} ${r.p.yield.toLocaleString()} psi · ${vi?'bền cắt':'shear'} ${r.p.tau.toLocaleString()} psi · ${r.n} ${vi?'tab/chi tiết (một nửa chịu lực)':'tabs/part (half take the load)'}`);
 if(r.sf!=null&&r.sf<1)out.push(`<b style="color:var(--bad)">${vi?'Tab sẽ cong hoặc gãy':'Tabs bend or break'} (${r.sf.toFixed(2)})</b>`);else if(r.sf!=null&&r.sf<2)out.push(`<b style="color:#b54200">${vi?'Tab giữ được nhưng ít dư (muốn ≥ 2)':'Tabs hold with little margin (want ≥ 2)'}</b>`);
 if(r.minT&&r.minT>N.tabT+1e-9)out.push(vi?`Làm tab dày ${fl(r.minT,3)} (hoặc rộng hơn / thêm tab) để đạt hệ số 2.`:`Make tabs ${fl(r.minT,3)} thick (or wider / more) for a factor of 2.`);
 if(!r.breakable)out.push(vi?`Tab dày hơn ${fl(r.breakMax,3)} khó bẻ tay với vật liệu này — nên phay bỏ.`:`Tabs over ${fl(r.breakMax,3)} are hard to snap in this metal — mill them off.`);
 if(r.p.elong<2)out.push(vi?'Vật liệu giòn: tab gãy gọn nhưng dễ mẻ cạnh — giũa, đừng vặn.':'Brittle material: tabs snap clean but can chip — file, do not twist.');
 return`<ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px;line-height:1.5">${out.map(x=>`<li>${x}</li>`).join('')}</ul>`;}
function rNest(){
 S.nest={...NEST0,...(S.nest||{})};const N=S.nest;nestCompute();NESTG=nestProgram();const R=NESTR;
 const L=(k,p)=>inp(k,fl(N[p]),`data-nb="${p}" data-u="L"`),Nn=(k,p)=>inp(k,N[p],`data-nb="${p}" data-u="N"`);
 const srcs=[['current',t('curPart')],['L','L-bracket'],['rib','Rib'],['plate','Plate'],...(S.nestParts||[]).map(u=>[u.id,'DXF · '+u.name])];
 const totTabs=R.placed.reduce((a,p)=>a+p.tabs.length,0);const lines=NESTG.split('\n');const ti=lines.findIndex(l=>new RegExp('Z'+(fl(-N.partT+N.tabT,4)).replace('.','\\.')+'\\b').test(l));
 $('#main').innerHTML=`<h1>${t('nestTitle')}</h1><p class="sub">${t('nestSub')}</p>
 <div class="grid g2"><div class="grid" style="align-content:start">
  <div class="card"><h2>${t('nest')} · ${fl(N.w,2)} × ${fl(N.h,2)}</h2>
   <div class="row" style="gap:8px;margin-bottom:10px"><button class="btn sm ${S.nestTapOn?'go':''}" data-act="nestTap">${ico('hand')} ${S.nestTapOn?(LANG==='vi'?'Đang chọn tab — bấm để xong':'Placing tabs — tap to finish'):(LANG==='vi'?'Chọn chỗ tab':'Place tabs')}</button>${S.nestTabs&&Object.keys(S.nestTabs).length?`<button class="btn sm" data-act="nestTabAuto">${IC.bolt}${LANG==='vi'?'Tab tự động lại':'Auto tabs again'}</button>`:''}<button class="btn sm ${S.nestMoveOn?'go':''}" data-act="nestMove">${S.nestMoveOn?(LANG==='vi'?'✥ Đang sắp xếp — bấm để xong':'✥ Arranging — tap to finish'):(LANG==='vi'?'✥ Sắp xếp tay':'✥ Arrange by hand')}</button>${S.nestMoveOn&&S.nestSel?`<button class="btn sm" data-act="nestRot">⟳ ${LANG==='vi'?'Xoay 90°':'Rotate 90°'}</button>`:''}${S.nestPos&&Object.keys(S.nestPos).length?`<button class="btn sm" data-act="nestPosReset">${IC.reset||''}${LANG==='vi'?'Xếp tự động lại':'Auto arrange again'}</button>`:''}<button class="btn sm" data-act="nestDxf">${IC.plus}${LANG==='vi'?'Thêm bản vẽ DXF':'Add DXF part'}</button></div>
   ${S.nestMoveOn?`<div class="warn" style="margin-bottom:10px;background:color-mix(in srgb,#8b4fd6 14%,transparent)">${LANG==='vi'?'Kéo chi tiết để dời chỗ (bước 0.05"). Chạm để chọn rồi bấm <b>Xoay 90°</b>. App báo nếu chi tiết chồng nhau hoặc ra ngoài tấm.':'Drag a part to move it (0.05" steps). Tap to select, then <b>Rotate 90°</b>. The app warns if parts overlap or leave the sheet.'}</div>`:''}
   ${S.nestTapOn?`<div class="warn" style="margin-bottom:10px;background:color-mix(in srgb,#ff6a13 14%,transparent)">${LANG==='vi'?'Chạm lên đường viền chi tiết để <b>thêm tab</b>. Chạm lên tab cam để <b>bỏ</b>. Tab áp dụng cho mọi chi tiết cùng loại (kể cả khi bị xoay).':'Tap a part outline to <b>add a tab</b>. Tap an orange tab to <b>remove</b> it. Tabs apply to every copy of the same part (rotated too).'}</div>`:''}
   ${nestSVG()}
   <h3 style="margin:14px 0 6px">${LANG==='vi'?'Mô phỏng 2D đường dao':'2D toolpath playback'}</h3>${pvBox(320)}
   <div class="kpi" style="margin-top:10px"><div><span>${t('parts')}</span><b>${R.placed.length}</b></div><div><span>${t('tabsN')}</span><b>${totTabs}</b></div><div><span>${t('screws')}</span><b>${R.holes.length}</b></div><div><span>${t('cycle')}</span><b>${R.time?(R.time/60).toFixed(1)+' min':'—'}</b></div></div>
   <div class="legend"><span><i class="dot" style="background:#ff6a13"></i>Tab</span><span><i class="dot" style="background:#1c9b5f"></i>${LANG==='vi'?'Lỗ vít':'Screw hole'}</span></div>
   ${R.warn.length?`<div class="warn" style="margin-top:10px">${R.warn.map(esc).join('<br>')}</div>`:''}
   <p class="sub" style="margin:8px 0 0;font-size:13px">${t('bboxNote')} ${t('sampleNote')}</p></div>
  <div class="card"><h2>${t('order')}</h2><ol style="margin:0;padding-left:20px;line-height:1.7">
   ${N.hold==='screw'?`<li>${LANG==='vi'?'Khoan lỗ bắt vít 1/4-20 trên khung tấm, rồi bắt vít xuống subplate':'Drill 1/4-20 screw holes in the skeleton, then screw the sheet to the subplate'}</li>`:''}
   ${N.sheetT>N.partT?`<li>${LANG==='vi'?'Phay mặt tấm xuống đúng chiều dày':'Face the sheet to thickness'}</li>`:''}
   <li>${LANG==='vi'?'Khoan / doa / taro lỗ chi tiết':'Drill / ream / tap part holes'}</li><li>${LANG==='vi'?'Phay hốc':'Pockets'}</li><li>${LANG==='vi'?'Contour chừa tab':'Contour with tabs'}</li><li>${LANG==='vi'?'Đo trên máy (M00)':'Measure on the machine (M00)'}</li>
   <li>${N.removal==='break'?(LANG==='vi'?'Bẻ tab và giũa chân tab':'Break tabs and file the stubs'):(LANG==='vi'?'Setup 2: bắt từng chi tiết lên tấm gá qua lỗ của nó, phay phẳng chân tab':'Setup 2: bolt each part to a fixture plate through its holes, mill the tab stubs flush')}</li></ol>
   ${N.mode==='twoSide'?`<div class="warn" style="margin-top:10px">${LANG==='vi'?'3D hai mặt: Setup 1 phá thô + tinh 3D mặt trên, đường quanh chi tiết xuống quá đường phân khuôn ~.050", nhấc dao qua tab (.250 × .060). Setup 2: lật, kẹp khung phôi, phay 3D mặt dưới đến gặp setup 1. Phần G-code 3D hai mặt dùng nguyên công 3D ở tab Chương trình (cần STL).':'3D two-sided: Setup 1 roughs + finishes the top, the cut around the part goes ~.050" past the parting line and lifts over tabs (.250 × .060). Setup 2: flip, clamp the frame, machine the underside to meet Setup 1. Use the 3D operations in the Program tab (needs an STL) for that G-code.'}</div>`:''}</div>
  <div class="card"><h2>${t('tabSection')}</h2>${tabSectionSVG()}<pre class="code" style="margin-top:10px;max-height:200px">${ti>0?hlG(lines.slice(Math.max(0,ti-3),ti+5).join('\n')):'—'}</pre></div>
  <div class="card"><h2>${t('tabCheck')}</h2><div class="scroll"><table><thead><tr><th>${LANG==='vi'?'Lực':'Load'}</th><th class="n">${LANG==='vi'?'Lực':'Force'}</th><th class="n">${LANG==='vi'?'Tab chịu được':'Tabs hold'}</th><th class="n">SF</th><th class="n">${LANG==='vi'?'Dày tối thiểu':'Min thick'}</th></tr></thead><tbody>${tabCheckRows()}</tbody></table></div>${tabCheckNotes()}
   <p class="sub" style="margin:8px 0 0;font-size:13px">${LANG==='vi'?'Ước lượng theo lực cắt riêng của vật liệu, chưa tính rung hay dao mòn — vì vậy cần hệ số an toàn ≥ 2. Tab bẻ tay (.030–.060) chỉ dùng khi lực nằm trong mặt phẳng tab. Hàng “lực kéo lên” là khi dao xoắn ốc kéo chi tiết lên.':'Estimated from specific cutting force; vibration and tool wear are not included — so the target safety factor is ≥ 2. Hand-break tabs (.030–.060) only when the load stays in the tab plane. The helix-pull row is the cutter pulling the part up.'}</p></div>
 </div><div class="grid" style="align-content:start">
  <div class="card"><h2>${t('parts')}</h2><div class="grid" style="gap:8px">${N.items.map((it,i)=>`<div class="row"><select class="inp" style="flex:1" data-ni="${i}" data-k="src">${srcs.map(([v,l])=>`<option value="${v}" ${it.src===v?'selected':''}>${esc(l)}</option>`).join('')}</select><input class="inp" style="width:70px" inputmode="numeric" data-ni="${i}" data-k="qty" value="${it.qty}" aria-label="${t('qtyAuto')}"><button class="mini" data-nidel="${i}" style="color:var(--bad)">${IC.del}</button></div>${(()=>{const nat=nestNative(it.src),par=!!NPDEF[it.src],w=+it.w||nat[0],h=par?(+it.h||nat[1]):(nat[0]?nat[1]*w/nat[0]:0);return w?`<div class="row" style="gap:6px;margin:-2px 0 6px;align-items:center;font-size:14px"><span class="sub" style="margin:0">${LANG==='vi'?'Cỡ':'Size'}</span><input class="inp" style="width:84px" inputmode="decimal" data-ni="${i}" data-k="w" value="${fl(w,3)}" aria-label="W"><span>×</span><input class="inp" style="width:84px" inputmode="decimal" data-ni="${i}" data-k="h" value="${fl(h,3)}" aria-label="H"><span class="sub" style="margin:0">${ulab()}${par?'':(LANG==='vi'?' · giữ tỉ lệ':' · keeps ratio')}</span></div>`:'';})()}`).join('')||`<p class="sub" style="margin:0">${LANG==='vi'?'Chưa có chi tiết nào. Bấm <b>+ Chi tiết</b> hoặc <b>Thêm bản vẽ DXF</b>.':'No parts yet. Tap <b>+ Parts</b> or <b>Add DXF drawing</b>.'}</p>`}
   <button class="btn sm" data-act="nestAdd">${IC.plus}${t('parts')}</button><p class="sub" style="margin:0;font-size:13px">${t('qtyAuto')}</p></div></div>
  <div class="card"><h2>${t('stock')}</h2><div class="fields">${L('sheetW','w')}${L('sheetH','h')}${L('sheetT','sheetT')}${L('partT2','partT')}${L('margin','margin')}
   <label class="f">${t('contourTool')}<select data-nb="tool" data-u="S">${S.tools.filter(x=>x.type==='flat').map(x=>`<option value="${x.id}" ${x.id===N.tool?'selected':''}>T${x.num} ${esc(x.desc)}</option>`).join('')}</select></label></div></div>
  <div class="card"><h2>Tab</h2><div class="fields">${L('tabW','tabW')}${L('tabT','tabT')}${L('tabEvery','tabEvery')}${Nn('tabFixed','tabFixed')}
   <label class="f">${t('nestMode')}<select data-nb="mode" data-u="S"><option value="flat" ${N.mode==='flat'?'selected':''}>${t('flatMode')}</option><option value="twoSide" ${N.mode==='twoSide'?'selected':''}>${t('twoSide')}</option></select></label>
   <label class="f">${LANG==='vi'?'Cách cắt':'Process'}<select data-nb="proc" data-u="S">${Object.keys(PROC).map(k=>`<option value="${k}" ${(N.proc||'router')===k?'selected':''}>${PROC[k][LANG==='vi'?1:0]}</option>`).join('')}</select></label>
   ${N.proc&&N.proc!=='router'?[['kerf',LANG==='vi'?'Bề rộng vết cắt (kerf)':'Kerf width','L'],['cutF',LANG==='vi'?'Tốc độ cắt':'Cut feed','F'],['pierce',LANG==='vi'?'Thời gian xuyên (s)':'Pierce delay (s)','N'],['smallD',LANG==='vi'?'Lỗ nhỏ dưới':'Small hole below','L'],['smallPct',LANG==='vi'?'Tốc độ lỗ nhỏ (%)':'Small-hole feed (%)','N'],['leadL',LANG==='vi'?'Dài đường vào':'Lead-in length','L'],['overburn',LANG==='vi'?'Cắt lố (overburn)':'Overburn','L'],['onCode',LANG==='vi'?'Mã bật':'On code','S'],['offCode',LANG==='vi'?'Mã tắt':'Off code','S']].map(([k,l,u])=>`<label class="f">${l}<input ${u==='S'?'':'inputmode="decimal"'} data-nb="${k}" data-u="${u==='L'?'L':u==='F'?'F':u}" value="${u==='L'?fl(N[k]):u==='F'?ffd(N[k]):N[k]}"></label>`).join(''):''}
   <label class="f">${t('hold')}<select data-nb="hold" data-u="S"><option value="screw" ${N.hold==='screw'?'selected':''}>${t('screw')}</option><option value="vacuum" ${N.hold==='vacuum'?'selected':''}>${t('vacuum')}</option></select></label>
   <label class="f">${t('removal')}<select data-nb="removal" data-u="S"><option value="break" ${N.removal==='break'?'selected':''}>${t('breakFile')}</option><option value="mill" ${N.removal==='mill'?'selected':''}>${t('millFix')}</option></select></label></div></div>
  <div class="card"><h2>${t('gcode')}</h2><div class="row" style="margin-bottom:10px"><button class="btn go" data-act="nestSave">${IC.save}${t('saveFile')}</button><button class="btn" data-act="nestCopy">${IC.copy}${t('copy')}</button><span class="ro" style="font-weight:600">${lines.length} ${t('lines')}</span></div>
   <pre class="code" style="max-height:300px">${hlG(NESTG.slice(0,20000))}</pre></div>
 </div></div>`;const sv=$('#nestSvg');if(sv){sv.addEventListener('click',nestTap);if(S.nestMoveOn)nestDragWire(sv);}setTimeout(()=>pvNest(N),40);}
/* parse the nest G-code into 2D moves and play it back */
function gcodeMoves(code){const out=[];let g=0,x=0,y=0,z=0,can=false;for(const raw of code.split('\n')){const l=raw.replace(/\(.*?\)/g,'').replace(/;.*$/,'').toUpperCase();if(!l.trim())continue;const W=k=>{const m=l.match(new RegExp(k+'(-?\\d*\\.?\\d+)'));return m?parseFloat(m[1]):null;};
 const gs=[...l.matchAll(/G(\d+)/g)].map(m=>+m[1]);for(const v of gs){if(v<=3)g=v;if(v>=81&&v<=89)can=true;if(v===80)can=false;}if(can&&/^\s*(N\d+\s*)?(G8[1-9]|X|Y)/.test(l)){const nx_=W('X'),ny_=W('Y');if(nx_!=null||ny_!=null){const X_=nx_??x,Y_=ny_??y;out.push({g:0,a:[x,y],b:[X_,Y_],z0:z,z1:z,drill:true});x=X_;y=Y_;}continue;}const nx=W('X'),ny=W('Y'),nz=W('Z');if(nx==null&&ny==null&&nz==null)continue;const X=nx??x,Y=ny??y,Z=nz??z;
 if(X===x&&Y===y){out.push({g,a:[x,y],b:[x,y],z0:z,z1:Z});z=Z;continue;}
 if(g===2||g===3){let I=W('I'),J=W('J');const R_=W('R');if(I==null&&J==null&&R_!=null){const mx=(x+X)/2,my=(y+Y)/2,dx=X-x,dy=Y-y,q=Math.hypot(dx,dy),hh=Math.sqrt(Math.max(0,R_*R_-q*q/4));const s_=(g===2?-1:1)*(R_<0?-1:1);I=mx-x+s_*hh*(-dy/q);J=my-y+s_*hh*(dx/q);}
  const cx=x+(I||0),cy=y+(J||0),r=Math.hypot(x-cx,y-cy);let a0=Math.atan2(y-cy,x-cx),a1=Math.atan2(Y-cy,X-cx);if(g===2){if(a1>=a0-1e-9)a1-=2*Math.PI;}else{if(a1<=a0+1e-9)a1+=2*Math.PI;}const n=Math.max(4,Math.ceil(Math.abs(a1-a0)*r/0.05));let px=x,py=y;for(let i=1;i<=n;i++){const a=a0+(a1-a0)*i/n,qx=i===n?X:cx+r*Math.cos(a),qy=i===n?Y:cy+r*Math.sin(a);out.push({g,a:[px,py],b:[qx,qy],z0:z,z1:Z});px=qx;py=qy;}}
 else out.push({g,a:[x,y],b:[X,Y],z0:z,z1:Z});x=X;y=Y;z=Z;}return out;}
function pvNest(N){const cv=$('#pvc');if(!cv||!NESTG)return;const vi=LANG==='vi',mv=gcodeMoves(NESTG);if(!mv.length)return;const path=[mv[0].a],meta=[{}];mv.forEach(m=>{path.push(m.b);meta.push(m);});
 const tl=toolById(N.tool),D=N.proc&&N.proc!=='router'?(N.kerf||0.06):(tl?tl.dia:0.25);const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
 pvStart(cv,(g,w,h,cur,t)=>{const T=fitT(w,h,[-0.5,-0.5,N.w+0.5,N.h+0.5],10),S1=Math.abs(T([1,0])[0]-T([0,0])[0]);g.fillStyle='#eef1f4';g.fillRect(0,0,w,h);
  const a=T([0,N.h]),b=T([N.w,0]);g.fillStyle='#d9cfb8';g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);g.strokeStyle='#8a7f68';g.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
  const done=t*cum[cum.length-1];g.lineCap='round';
  g.strokeStyle='rgba(36,87,214,.3)';g.lineWidth=1;g.beginPath();for(let i=1;i<path.length;i++){if(meta[i].g===0)continue;g.moveTo(...T(path[i-1]));g.lineTo(...T(path[i]));}g.stroke();
  g.strokeStyle='#3b3f44';g.lineWidth=Math.max(1.5,D*S1);g.beginPath();for(let i=1;i<path.length&&cum[i-1]<done;i++){if(meta[i].g===0||!(Math.min(meta[i].z0,meta[i].z1)<0))continue;const p1=cum[i]<=done?path[i]:cur;g.moveTo(...T(path[i-1]));g.lineTo(...T(p1));}g.stroke();
  g.strokeStyle='rgba(217,58,58,.8)';g.lineWidth=1;g.setLineDash([4,3]);g.beginPath();for(let i=1;i<path.length&&cum[i-1]<done;i++){if(meta[i].g!==0)continue;const p1=cum[i]<=done?path[i]:cur;g.moveTo(...T(path[i-1]));g.lineTo(...T(p1));}g.stroke();g.setLineDash([]);
  g.fillStyle='#1c9b5f';for(let i=1;i<path.length&&cum[i]<=done;i++){if(!meta[i].drill)continue;const q=T(path[i]);g.beginPath();g.arc(q[0],q[1],3.5,0,7);g.fill();}
  const c=T(cur);g.fillStyle='rgba(255,106,19,.35)';g.strokeStyle='#ff6a13';g.lineWidth=2;g.beginPath();g.arc(c[0],c[1],Math.max(4,D/2*S1),0,7);g.fill();g.stroke();
  return T;},path,{noPath:true,tool:()=>{},text:(k)=>{const m=meta[Math.min(k,meta.length-1)]||{};return(m.drill?(vi?'Khoan':'Drill'):m.g===0?(vi?'Chạy nhanh G0':'Rapid G0'):(vi?'Cắt':'Cut'))+(m.z1!=null?' · Z'+f4(m.z1):'');}});
 PV.speed=Math.max(0.02,Math.min(1,150/Math.max(1,cum[cum.length-1])));pvDraw();}


/* ================= 3D model from drawing ================= */
function modelGrid(){
 if(MODEL)return MODEL;const sr=stockRect(),W=sr[2]-sr[0],H=sr[3]-sr[1],res=Math.max(W,H)/170,nx=Math.max(2,Math.ceil(W/res)),ny=Math.max(2,Math.ceil(H/res)),th=thick(),h=new Float32Array(nx*ny).fill(NaN);
 const hm=getHM();const ex=new Set(S.excl||[]);const F=S.feats.filter(f=>!ex.has(f.id));const profs=F.filter(f=>f.kind==='profile'),pocks=F.filter(f=>f.kind==='pocket'),holes=F.filter(f=>f.kind==='holes');
 const depthOf=f=>{let d=null;for(const o of S.ops)if(o.on&&o.feat===f.id&&['adaptive','pocket','contour','circ','drill'].includes(o.type))d=Math.max(d??0,o.type==='drill'?-o.zBot-0.3*f.dia:-o.zBot);if(d==null)d=f.depth===undefined?(f.kind==='holes'?th+1:((S.def&&S.def.pocketDepth)||0.25)):(f.depth==null?th+1:f.depth);return d;};
 const pd=pocks.map(depthOf),hd=holes.map(depthOf);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=sr[0]+(i+0.5)*res,y=sr[1]+(j+0.5)*res,k=j*nx+i;
  if(hm){const ii=Math.round((x-hm.x0)/hm.res),jj=Math.round((y-hm.y0)/hm.res);const z=ii>=0&&jj>=0&&ii<hm.nx&&jj<hm.ny?hm.h[jj*hm.nx+ii]:-1e9;h[k]=z<-th+0.002?NaN:Math.min(0,z);continue;}
  let z=profs.length?(profs.some(f=>C.pip([x,y],f.loop))?0:NaN):0;if(isNaN(z))continue;
  pocks.forEach((f,q)=>{if(C.pip([x,y],f.loop)&&!(f.islands||[]).some(l=>C.pip([x,y],l)))z=Math.min(z,-pd[q]);});
  holes.forEach((f,q)=>{const r=f.dia/2;for(const p of f.pts)if((x-p[0])**2+(y-p[1])**2<r*r)z=Math.min(z,-hd[q]);});
  h[k]=z<=-th+1e-4?NaN:z;}
 return MODEL={h,nx,ny,res,sr,bot:-th};}
function drawModel3D(cv){
 const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const M=modelGrid(),{h,nx,ny,res,sr,bot}=M,cx=(sr[0]+sr[2])/2,cy=(sr[1]+sr[3])/2,zc=bot/2;const cyw=Math.cos(VIEW.yaw),syw=Math.sin(VIEW.yaw),cp=Math.cos(VIEW.pitch),sp=Math.sin(VIEW.pitch);
 const span=Math.max(sr[2]-sr[0],sr[3]-sr[1],-bot*1.5),sc=Math.min(W,H)/span*0.78*VIEW.z3;
 const P=(x,y,z)=>{const dx=x-cx,dy=y-cy,xr=dx*cyw-dy*syw,yr=dx*syw+dy*cyw,zz=z-zc;return[W/2+xr*sc,H*0.5-(yr*cp+zz*sp)*sc,yr*sp-zz*cp];};
 const base=hexRGB('#5a82e6'),mc=hexRGB(mat().color),polys=[];const col=(c,l)=>`rgb(${Math.min(255,c[0]*l)|0},${Math.min(255,c[1]*l)|0},${Math.min(255,c[2]*l)|0})`;
 const topC=z=>{const k=Math.min(1,-z/Math.max(0.01,-bot));return[base[0]*(1-k)+mc[0]*k,base[1]*(1-k)+mc[1]*k,base[2]*(1-k)+mc[2]*k];};
 const vis=(nx_,ny_)=>(nx_*syw+ny_*cyw)<0;
 const Hn=(i,j)=>i<0||j<0||i>=nx||j>=ny?NaN:h[j*nx+i];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const z=h[j*nx+i];if(isNaN(z))continue;const x0=sr[0]+i*res,x1=x0+res,y0=sr[1]+j*res,y1=y0+res;
  const q=[P(x0,y0,z),P(x1,y0,z),P(x1,y1,z),P(x0,y1,z)];polys.push([(q[0][2]+q[2][2])/2,q,col(topC(z),z>-1e-4?1:0.9)]);
  for(const[di,dj,ax,ay,bx,by,l] of [[0,-1,x0,y0,x1,y0,0.62],[0,1,x1,y1,x0,y1,0.5],[-1,0,x0,y1,x0,y0,0.56],[1,0,x1,y0,x1,y1,0.74]]){if(!vis(di,dj))continue;let nz=Hn(i+di,j+dj);if(isNaN(nz))nz=bot;if(nz>=z-1e-6)continue;
   const w=[P(ax,ay,z),P(bx,by,z),P(bx,by,nz),P(ax,ay,nz)];polys.push([(w[0][2]+w[2][2])/2+1e-4,w,col(isNaN(Hn(i+di,j+dj))?mc:topC(nz),l)]);}}
 polys.sort((a,b)=>b[0]-a[0]);const wire_=VIEW.wire;for(const p of polys){const q=p[1];g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let k=1;k<4;k++)g.lineTo(q[k][0],q[k][1]);g.closePath();if(wire_){g.strokeStyle=p[2];g.lineWidth=0.6;g.stroke();continue;}g.fillStyle=p[2];g.strokeStyle=p[2];g.lineWidth=0.7;g.fill();g.stroke();}
 const info=$('#pvInfo');if(info)info.textContent=fl(sr[2]-sr[0],3)+' × '+fl(sr[3]-sr[1],3)+' × '+fl(-bot,3)+' '+ulab();}
function modelQuads(){
 const M=modelGrid(),{h,nx,ny,res,sr,bot}=M,Q=[];const H=(i,j)=>i<0||j<0||i>=nx||j>=ny?NaN:h[j*nx+i];const X=i=>sr[0]+i*res,Y=j=>sr[1]+j*res;
 const rects=(key)=>{const used=new Uint8Array(nx*ny),out=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k0=key(i,j);if(k0==null||used[j*nx+i])continue;let i2=i;while(i2+1<nx&&!used[j*nx+i2+1]&&key(i2+1,j)===k0)i2++;let j2=j;
   for(;;){if(j2+1>=ny)break;let ok=true;for(let q=i;q<=i2;q++)if(used[(j2+1)*nx+q]||key(q,j2+1)!==k0){ok=false;break;}if(!ok)break;j2++;}
   for(let r=j;r<=j2;r++)for(let q=i;q<=i2;q++)used[r*nx+q]=1;out.push([i,j,i2+1,j2+1,k0]);}return out;};
 for(const[i0,j0,i1,j1,z] of rects((i,j)=>{const z=H(i,j);return isNaN(z)?null:z;}))Q.push([[X(i0),Y(j0),z],[X(i1),Y(j0),z],[X(i1),Y(j1),z],[X(i0),Y(j1),z]]);
 for(const[i0,j0,i1,j1] of rects((i,j)=>isNaN(H(i,j))?null:1))Q.push([[X(i0),Y(j0),bot],[X(i0),Y(j1),bot],[X(i1),Y(j1),bot],[X(i1),Y(j0),bot]]);
 const wall=(i,j,di,dj)=>{const z=H(i,j);if(isNaN(z))return null;let nz=H(i+di,j+dj);if(isNaN(nz))nz=bot;return nz>=z-1e-6?null:z+'|'+nz;};
 for(const dj of[-1,1])for(let j=0;j<ny;j++){let i=0;while(i<nx){const k=wall(i,j,0,dj);if(k==null){i++;continue;}let e=i;while(e+1<nx&&wall(e+1,j,0,dj)===k)e++;const[z,nz]=k.split('|').map(Number);
   if(dj<0){const y=Y(j),a=[X(i),y],b=[X(e+1),y];Q.push([[...a,nz],[...b,nz],[...b,z],[...a,z]]);}else{const y=Y(j+1),a=[X(e+1),y],b=[X(i),y];Q.push([[...a,nz],[...b,nz],[...b,z],[...a,z]]);}i=e+1;}}
 for(const di of[-1,1])for(let i=0;i<nx;i++){let j=0;while(j<ny){const k=wall(i,j,di,0);if(k==null){j++;continue;}let e=j;while(e+1<ny&&wall(i,e+1,di,0)===k)e++;const[z,nz]=k.split('|').map(Number);
   if(di<0){const x=X(i),a=[x,Y(e+1)],b=[x,Y(j)];Q.push([[...a,nz],[...b,nz],[...b,z],[...a,z]]);}else{const x=X(i+1),a=[x,Y(j)],b=[x,Y(e+1)];Q.push([[...a,nz],[...b,nz],[...b,z],[...a,z]]);}j=e+1;}}
 return Q;}
function qNorm(q){const[a,b,c]=q;const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const L=Math.hypot(x,y,z)||1;return[x/L,y/L,z/L];}
function partBase(){return(S.hdr.name||'PART').replace(/[^\w-]/g,'_');}
function stlBytes(Q,k){const n=Q.length*2,out=new ArrayBuffer(84+n*50),o=new DataView(out);o.setUint32(80,n,true);let t_=0;
 for(const q of Q)for(const tri of[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){const nn=qNorm(tri),off=84+t_*50;[...nn,...tri[0].map(v=>v*k),...tri[1].map(v=>v*k),...tri[2].map(v=>v*k)].forEach((v,m)=>o.setFloat32(off+m*4,v,true));t_++;}
 return new Uint8Array(out);}
function exportSTL(){const Q=modelQuads(),b=partBase();saveFile(b+'.zip',makeZip([{name:b+'_'+ulab()+'.stl',data:stlBytes(Q,K())}]),true);}
function stepText(Q,name,mmK){const L=[];let id=0;const E=s=>{L.push('#'+(++id)+'='+s+';');return'#'+id;};const R=v=>{let s=(Math.abs(v)<5e-7?0:v).toFixed(4);return s;};const mm=mmK||25.4;
 E("APPLICATION_CONTEXT('automotive design')");const ctx='#1';E("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,"+ctx+")");
 const pc=E("PRODUCT_CONTEXT(''," + ctx + ",'mechanical')"),pr=E("PRODUCT('"+name+"','"+name+"','',("+pc+"))");E("PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,("+pr+"))");
 const pf=E("PRODUCT_DEFINITION_FORMATION('','',"+pr+")"),pdc=E("PRODUCT_DEFINITION_CONTEXT('part definition',"+ctx+",'design')"),pd=E("PRODUCT_DEFINITION('design','',"+pf+","+pdc+")"),pds=E("PRODUCT_DEFINITION_SHAPE('','',"+pd+")");
 const lu=E("( LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.) )"),au=E("( NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.) )"),su=E("( NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT() )");
 const un=E("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-03),"+lu+",'distance_accuracy_value','')");
 const gc=E("( GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(("+un+")) GLOBAL_UNIT_ASSIGNED_CONTEXT(("+lu+","+au+","+su+")) REPRESENTATION_CONTEXT('','3D') )");
 const P=new Map(),pt=v=>{const k=v.map(x=>R(x*mm)).join(',');if(!P.has(k))P.set(k,E("CARTESIAN_POINT('',("+k+"))"));return P.get(k);};
 const D=new Map(),dir=v=>{const k=v.map(x=>R(x).replace(/0+$/,'0')).join(',');if(!D.has(k))D.set(k,E("DIRECTION('',("+k+"))"));return D.get(k);};
 const PL=new Map(),plane=(n,p)=>{const ax_=Math.max(...n.map(Math.abs))>0.9999,r=ax_?n.map(Math.round):n.map(v=>+v.toFixed(6));const d=r[0]*p[0]+r[1]*p[1]+r[2]*p[2];const k=r.join(',')+'@'+R(d*mm);if(PL.has(k))return PL.get(k);let ref=Math.abs(r[2])>0.5?[1,0,0]:[0,0,1];if(!ax_){const d_=ref[0]*r[0]+ref[1]*r[1]+ref[2]*r[2];ref=ref.map((v,i)=>v-d_*r[i]);const l_=Math.hypot(...ref)||1;ref=ref.map(v=>+(v/l_).toFixed(6));}
  const ax=E("AXIS2_PLACEMENT_3D('',"+pt(p)+","+dir(r)+","+dir(ref)+")");const pl=E("PLANE(''," + ax + ")");PL.set(k,pl);return pl;};
 const F=[];for(const q of Q){const n=qNorm(q),lp=E("POLY_LOOP('',("+q.map(pt).join(',')+"))"),fb=E("FACE_OUTER_BOUND(''," + lp + ",.T.)");F.push(E("FACE_SURFACE('',("+fb+"),"+plane(n,q[0])+",.T.)"));}
 const sh=E("CLOSED_SHELL('',("+F.join(',')+"))"),br=E("FACETED_BREP('"+name+"',"+sh+")");
 const o=E("AXIS2_PLACEMENT_3D('',"+pt([0,0,0])+","+dir([0,0,1])+","+dir([1,0,0])+")");
 const rep=E("FACETED_BREP_SHAPE_REPRESENTATION('"+name+"',("+o+","+br+"),"+gc+")");E("SHAPE_DEFINITION_REPRESENTATION("+pds+","+rep+")");
 const now=new Date().toISOString().slice(0,19);
 return"ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('MINI CAM MODEL'),'2;1');\nFILE_NAME('"+name+".stp','"+now+"',('RYAN NGUYEN'),(''),'MINI CAM','MINI CAM','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));\nENDSEC;\nDATA;\n"+L.join('\n')+"\nENDSEC;\nEND-ISO-10303-21;\n";}
function exportSTEP(){const Q=modelQuads(),b=partBase();saveFile(b+'.zip',makeZip([{name:b+'.step',data:new TextEncoder().encode(stepText(Q,b.toUpperCase()))}]),true);}
/* ================= setup sheet PDF ================= */
function b64(s_){const b=atob(s_),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function makePDF(pages,pw,ph,m){const enc=new TextEncoder(),ch=[];let len=0;const offs=[];const add=x=>{const u=typeof x==='string'?enc.encode(x):x;ch.push(u);len+=u.length;};
 add('%PDF-1.4\n');const n=pages.length;const obj=(id,body)=>{offs[id]=len;add(id+' 0 obj\n'+body+'\nendobj\n');};
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] /Count '+n+' >>');
 pages.forEach((p,i)=>{const pid=3+3*i,cid=pid+1,iid=pid+2;obj(pid,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im${i} ${iid} 0 R >> >> /Contents ${cid} 0 R >>`);
  const cs=`q ${p.dw.toFixed(2)} 0 0 ${p.dh.toFixed(2)} ${m} ${(ph-m-p.dh).toFixed(2)} cm /Im${i} Do Q`;obj(cid,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  offs[iid]=len;add(`${iid} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);add(p.jpg);add('\nendstream\nendobj\n');});
 const total=3+3*n,xref=len;let x='xref\n0 '+total+'\n0000000000 65535 f \n';for(let i=1;i<total;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';add(x+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
 const out=new Uint8Array(len);let p=0;for(const u of ch){out.set(u,p);p+=u.length;}return out;}
async function setupPDF(){const el=$('.ss');if(!el)return;toast(t('pdfMaking'));
 try{if(!window.html2canvas)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');}catch(e){toast(t('pdfFail'));return;}
 let cv;try{cv=await window.html2canvas(el,{scale:2,backgroundColor:'#ffffff'});}catch(e){toast(t('pdfFail')+' ('+e.message+')');return;}
 const pw=612,ph=792,m=30,cw=pw-2*m,chh=ph-2*m,ppp=cv.width/cw,slice=Math.floor(chh*ppp),pages=[];
 for(let y=0;y<cv.height;y+=slice){const hh=Math.min(slice,cv.height-y),c=document.createElement('canvas');c.width=cv.width;c.height=hh;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,hh);g.drawImage(cv,0,y,cv.width,hh,0,0,cv.width,hh);
  pages.push({jpg:b64(c.toDataURL('image/jpeg',0.9).split(',')[1]),w:c.width,h:hh,dw:cw,dh:hh/ppp});}
 saveFile(((S.hdr.name||'PART')+'-setup').replace(/[^\w-]/g,'_')+'.pdf',makePDF(pages,pw,ph,m));}

/* ================= save files ================= */
let DL=null;setTimeout(()=>{const go=()=>{if(!window.OPSREF)loadScript('opsref.js').then(()=>{if(S.tab==='help')rHelp();}).catch(()=>{});};'requestIdleCallback' in window?requestIdleCallback(go,{timeout:3000}):setTimeout(go,1200);},300);try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{document.documentElement.classList.toggle('dk',isDark());});}catch(_){}
(async()=>{try{if(window.claude&&window.claude.use)DL=await window.claude.use('downloads');}catch(_){DL=null;}})();
const CRC=(()=>{const t_=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t_[n]=c>>>0;}return t_;})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function makeZip(files){const parts=[],cd=[];let off=0;const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1)),dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate());
 for(const f of files){const nm=new TextEncoder().encode(f.name),c=crc32(f.data),n=f.data.length;const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,c,true);h.setUint32(18,n,true);h.setUint32(22,n,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,f.data);const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(12,dt,true);ch.setUint16(14,dd,true);ch.setUint32(16,c,true);ch.setUint32(20,n,true);ch.setUint32(24,n,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);cd.push(new Uint8Array(ch.buffer),nm);off+=30+nm.length+n;}
 const cdl=cd.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
 const all=[...parts,...cd,new Uint8Array(e.buffer)],out=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;for(const a of all){out.set(a,p);p+=a.length;}return out;}
async function saveFile(name,data,isZip){
 if(!DL&&window.claude&&window.claude.use){try{DL=await window.claude.use('downloads');}catch(_){}}
 if(DL){try{await DL.save({filename:name,data});toast(t('savedOk')+' '+name);if(isZip)setTimeout(()=>toast(t('zipHint')),1900);return;}catch(err){if(err&&err.code==='declined')return;}}
 webSave(name,data,isZip);}
/* outside Claude (GitHub Pages, phone home screen): a normal browser download */
const MIME={zip:'application/zip',pdf:'application/pdf',html:'text/html',json:'application/json',csv:'text/csv',stl:'application/octet-stream',step:'application/octet-stream',dxf:'application/dxf'};
function webSave(name,data,isZip){try{const ext=(name.split('.').pop()||'').toLowerCase(),type=MIME[ext]||'text/plain';const blob=data instanceof Blob?data:new Blob([data],{type});
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);
 toast(t('savedOk')+' '+name);if(isZip)setTimeout(()=>toast(t('zipHint')),1900);}catch(e){toast(t('noSave'));}}
function setupHTML(){const css=[...document.querySelectorAll('style')].map(x=>x.textContent).join('\n');const ss=document.querySelector('.ss');
 return'<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(S.hdr.name)+' setup sheet</title><style>'+css+'body{background:#fff;padding:16px}</style></head><body>'+(ss?ss.outerHTML:'')+'</body></html>';}

/* ================= windows: minimize / maximize ================= */
const WIN=new Set((()=>{try{return JSON.parse(localStorage.getItem('miniWin')||'[]');}catch(_){return[];}})());
function winKey(c,i){const h=c.querySelector('h2');return S.tab+':'+(h?h.textContent.trim().slice(0,30):i);}
function tidyHead(){const h=$('#main h1');if(!h||h.dataset.tidy)return;const p=h.nextElementSibling;if(!p||!p.matches('p.sub')||p.textContent.length<70)return;h.dataset.tidy=1;p.hidden=true;const b=document.createElement('button');b.type='button';b.className='hbtn';b.textContent='?';b.setAttribute('aria-label',LANG==='vi'?'Giải thích trang này':'About this page');b.setAttribute('aria-expanded','false');b.onclick=()=>{p.hidden=!p.hidden;b.classList.toggle('on',!p.hidden);b.setAttribute('aria-expanded',String(!p.hidden));};h.appendChild(b);}
function enhance(){
 tidyHead();$$('#main .card').forEach((c,i)=>{if(c.dataset.enh||c.closest('.ws'))return;const h=c.querySelector(':scope > h2, :scope > .row > h2');if(!h)return;c.dataset.enh=1;const key=winKey(c,i);c.dataset.key=key;const PAL=['#2457d6','#ff6a13','#1c9b5f','#8b4fd6','#0a9bb0','#e0457b','#e39b00'];if(!c.style.getPropertyValue('--cc'))c.style.setProperty('--cc',PAL[(TABS.indexOf(S.tab)+i)%PAL.length]);
  const host=h.parentElement===c?null:h.parentElement;let bar;
  if(host){bar=host;}else{bar=document.createElement('div');bar.className='winbar';c.insertBefore(bar,h);bar.appendChild(h);}
  const w=document.createElement('div');w.className='winbtns';w.innerHTML=`<button class="wb" data-win="min" aria-label="${t('minW')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 12h12"/></svg></button><button class="wb" data-win="max" aria-label="${t('maxW')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>`;
  bar.appendChild(w);if(WIN.has(key))c.classList.add('min');});
 try{cardOrderApply();}catch(_){}
 $$('#main .view').forEach(v=>{if(v.dataset.enh||v.closest('.ws'))return;v.dataset.enh=1;const b=document.createElement('button');b.className='mini vmax';b.dataset.win='vmax';b.setAttribute('aria-label',t('maxW'));b.innerHTML=IC.fit;const o=document.createElement('div');o.className='ovl br';o.appendChild(b);v.appendChild(o);});}
new MutationObserver(()=>enhance()).observe(document.getElementById('main'),{childList:true,subtree:true});
/* hold a card header ~0.45 s, then drag to move the card up or down — order kept per tab */
const CORD=(()=>{try{return JSON.parse(localStorage.getItem('miniCardOrd')||'{}');}catch(_){return{};}})();
function cardOrderApply(){const L=CORD[S.tab];if(!L||!L.length)return;const par=new Set($$('#main .card[data-key]').filter(c=>!c.closest('.ws')).map(c=>c.parentNode));
 for(const P of par){const cards=[...P.children].filter(c=>c.matches('.card[data-key]'));if(cards.length<2)continue;let prev=-1;const rk=cards.map((c,i)=>{const k=L.indexOf(c.dataset.key);const r=k>=0?k:prev+0.001;prev=r;return[r,i,c];});
  const sorted=rk.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);if(sorted.every((c,i)=>c===cards[i]))continue;const slots=cards.map(c=>{const m=document.createComment('');c.before(m);return m;});sorted.forEach((c,i)=>slots[i].after(c));slots.forEach(m=>m.remove());}}
{const D={t:null,card:null,on:false,y0:0,x0:0,list:null};
 const end=()=>{clearTimeout(D.t);D.t=null;document.body.classList.remove('dragging-op');};
 document.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('input,select,textarea,label.sw,button,a,canvas'))return;const bar=e.target.closest('#main .winbar, #main .card[data-key] > .row');if(!bar)return;const c=bar.closest('.card[data-key]');if(!c||c.closest('.ws')||c.classList.contains('maxi'))return;
  D.card=c;D.x0=e.clientX;D.y0=e.clientY;D.on=false;D.t=setTimeout(()=>{D.on=true;D.list=[...c.parentNode.children].filter(x=>x.matches('.card[data-key]'));if(D.list.length<2){D.card=null;D.on=false;return;}c.classList.add('dragrow');document.body.classList.add('dragging-op');try{navigator.vibrate&&navigator.vibrate(15);}catch(_){}},450);},true);
 document.addEventListener('pointermove',e=>{if(!D.card)return;if(!D.on){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)>8){clearTimeout(D.t);D.t=null;D.card=null;}return;}
  e.preventDefault();D.card.style.transform=`translateY(${e.clientY-D.y0}px)`;const m=D.card.getBoundingClientRect(),cy=m.top+m.height/2;let hit=null;for(const x of D.list){if(x===D.card)continue;const b=x.getBoundingClientRect();if(cy<b.top+b.height/2){hit=x;break;}}D.list.forEach(x=>x.classList.toggle('dropabove',x===hit));
  if(e.clientY<60)window.scrollBy(0,-12);else if(e.clientY>innerHeight-90)window.scrollBy(0,12);},{passive:false});
 document.addEventListener('touchmove',e=>{if(D.on)e.preventDefault();},{passive:false});
 const finish=(cancel)=>{const c=D.card;if(!c){end();return;}if(!D.on){end();D.card=null;return;}const tgt=D.list.find(x=>x.classList.contains('dropabove'));D.list.forEach(x=>x.classList.remove('dropabove'));c.classList.remove('dragrow');c.style.transform='';
  if(!cancel){const P=c.parentNode;if(tgt)P.insertBefore(c,tgt);else{const last=D.list.filter(x=>x!==c).pop();if(last)last.after(c);}CORD[S.tab]=$$('#main .card[data-key]').filter(x=>!x.closest('.ws')).map(x=>x.dataset.key);try{localStorage.setItem('miniCardOrd',JSON.stringify(CORD));}catch(_){}toast(LANG==='vi'?'Đã đổi thứ tự khung':'Card order saved');}
  const sw=ev=>{ev.stopPropagation();ev.preventDefault();};document.addEventListener('click',sw,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',sw,true),350);D.card=null;D.on=false;end();};
 document.addEventListener('pointerup',()=>finish(false),true);document.addEventListener('pointercancel',()=>finish(true),true);}

document.addEventListener('click',e=>{const b=e.target.closest('[data-win]');if(!b)return;e.stopPropagation();const w=b.dataset.win;
 if(w==='vmax'){const v=b.closest('.view');v.classList.toggle('maxi');document.body.classList.toggle('noscroll',v.classList.contains('maxi'));setTimeout(()=>{drawView();simDraw();},60);return;}
 const c=b.closest('.card');if(w==='min'){c.classList.remove('maxi');c.classList.toggle('min');const k=c.dataset.key;c.classList.contains('min')?WIN.add(k):WIN.delete(k);try{localStorage.setItem('miniWin',JSON.stringify([...WIN]));}catch(_){}}
 if(w==='max'){c.classList.remove('min');c.classList.toggle('maxi');document.body.classList.toggle('noscroll',c.classList.contains('maxi'));setTimeout(()=>{drawView();simDraw();},60);}},true);

document.addEventListener('click',e=>{const b=e.target.closest('#btnUndo,#btnRedo');if(!b)return;b.id==='btnUndo'?undo():redo();},true);
document.addEventListener('keydown',e=>{const tg=(e.target.tagName||'').toLowerCase();if(tg==='input'||tg==='textarea'||tg==='select')return;const c=e.ctrlKey||e.metaKey;if(c&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}else if(c&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();redo();}else if(c&&e.key.toLowerCase()==='s'){e.preventDefault();projSave(false);}else if(c&&e.key.toLowerCase()==='p'){e.preventDefault();postGate();}else if(!c&&e.key===' '&&S.tab==='sim'){e.preventDefault();const pb=document.getElementById('simPlay');pb&&pb.click();}});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='projBox')S._projOpen=e.target.open?1:0;},true);
if('serviceWorker' in navigator&&/github\.io$|^localhost$/.test(location.hostname)){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});}
/* tap a line / arc / circle / rectangle in the 2D view to select its feature */
function pickFeat(cx,cy){const cv=$('#pvc');if(!cv||!S.geom)return;const r=cv.getBoundingClientRect(),px=cx-r.left,py=cy-r.top,x=(px-VIEW.ox)/VIEW.sc,y=(VIEW.oy-py)/VIEW.sc,tolP=14/VIEW.sc;
 if(TRIM.on){const f=VIEW.sel&&featById(VIEW.sel);if(f&&f.loop){let d=1e9;for(let i=0;i<f.loop.length;i++)d=Math.min(d,dsegP([x,y],f.loop[i],f.loop[(i+1)%f.loop.length]));if(d<=18/VIEW.sc){trimTap(f,[x,y]);return;}}}
 let best=null,bd=1e9;const dl=l=>{let m=1e9;for(let i=0;i<l.length;i++)m=Math.min(m,dsegP([x,y],l[i],l[(i+1)%l.length]));return m;};
 for(const f of S.feats){let d=1e9;if(f.kind==='holes')f.pts.forEach(p=>{const q=Math.hypot(x-p[0],y-p[1]);d=Math.min(d,q<f.dia/2?0:Math.abs(q-f.dia/2));});else if(f.loop)d=dl(f.loop);else if(f.path){for(let i=0;i<f.path.length-1;i++)d=Math.min(d,dsegP([x,y],f.path[i],f.path[i+1]));}
  if(d<bd){bd=d;best=f;}}
 if(!best||bd>tolP){const inner=S.feats.filter(f=>f.kind==='pocket'&&C.pip([x,y],f.loop)).sort((a,b)=>Math.abs(C.area(a.loop))-Math.abs(C.area(b.loop)))[0]||S.feats.find(f=>f.kind==='profile'&&C.pip([x,y],f.loop));best=inner||null;}
 VIEW.sel=best?best.id:null;drawView();selBar();}
function selBar(){const pv=$('#pv');if(!pv)return;let el=$('#pvSel');const f=VIEW.sel&&featById(VIEW.sel);if(!f){if(el)el.remove();return;}const vi=LANG==='vi',isOff=(S.excl||[]).includes(f.id),th=thick();
 if(!el){el=document.createElement('div');el.id='pvSel';el.className='selbar';pv.appendChild(el);}
 const dep=f.kind==='profile'?null:(f.depth===undefined?(f.kind==='holes'?null:((S.def&&S.def.pocketDepth)||0.25)):f.depth);
 el.innerHTML=`<b style="white-space:nowrap">${esc(featLabel(f))}</b>${f.kind!=='profile'?`<label class="chip" style="gap:4px">${vi?'Sâu':'Depth'} <input data-fsel="depth" inputmode="decimal" value="${dep==null?'':fl(dep,3)}" placeholder="${vi?'xuyên':'thru'}" style="width:62px;border:0;background:none;font:inherit;color:inherit"></label><button class="btn sm" data-fsel="thru">${vi?'Xuyên':'Thru'}</button>`:''}<button class="btn sm ${isOff?'':'pri'}" data-feat="${f.id}">${isOff?(vi?'Bật':'Turn on'):(vi?'Tắt':'Turn off')}</button>${trimBtns(f,'data-ptrim')}<button class="btn sm" data-fsel="close" aria-label="close">✕</button>`;}
function setFeatDepth(f,v){// write into the drawing so it survives re-zeroing / re-classify
 const g=S.raw;if(!g)return;const zx=S._zoff||[0,0];if(f.kind==='holes'){f.pts.forEach(p=>{const c=g.circles.find(c=>Math.hypot(c.x+zx[0]-p[0],c.y+zx[1]-p[1])<1e-3);if(c)c.depth=v;});}
 else if(f.loop){let bj=-1,bd=1e9;g.loops.forEach((l,j)=>{const a=C.bbox(l),b=C.bbox(f.loop);const d=Math.abs(a[0]+zx[0]-b[0])+Math.abs(a[1]+zx[1]-b[1])+Math.abs(a[2]+zx[0]-b[2])+Math.abs(a[3]+zx[1]-b[3]);if(d<bd){bd=d;bj=j;}});
  if(bj>=0){if(!g.ld){g.ld=g.loops.map(()=>undefined);}g.ld[bj]=v;}}
 f.depth=v;}
/* desktop nav rail starts under the header, whatever its height */
{const hd=document.querySelector('header.top');const setH=()=>{if(hd)document.documentElement.style.setProperty('--hh',Math.round(hd.getBoundingClientRect().height)+'px');};setH();window.addEventListener('resize',setH);if(window.ResizeObserver&&hd)new ResizeObserver(setH).observe(hd);}
/* fixed scale on phones: no pinch / double-tap page zoom (canvases handle their own gestures) */
['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>{if(!SETS().pageZoom)e.preventDefault();},{passive:false}));
document.addEventListener('touchmove',e=>{if(!SETS().pageZoom&&e.touches&&e.touches.length>1&&!(e.target.closest&&e.target.closest('canvas')))e.preventDefault();},{passive:false});
{let lastT=0;document.addEventListener('touchend',e=>{const now=Date.now();if(!SETS().pageZoom&&now-lastT<300&&!(e.target.closest&&e.target.closest('input,textarea,select,canvas')))e.preventDefault();lastT=now;},{passive:false});}
/* ================= boot ================= */
try{LANG=localStorage.getItem('trakLang')||'vi';}catch(_){}
const had=restore();
if(had&&['blanchard18','vrot24','cless220'].includes(S.machine)){S.machine='okamoto1224';S.post='fanuc';}
if(['dpmrx2','dpmrx5','dpmrx7'].includes(S.machine))S.machine='dpmrx3';if(S.lastByType)for(const k in S.lastByType)if(['dpmrx2','dpmrx5','dpmrx7'].includes(S.lastByType[k]))S.lastByType[k]='dpmrx3';if(had&&!S._mig75){S._mig75=1;if(S.machine==='dpmrx2'){S.machine='vf3ss';S.post='haas';}if(S.nest&&JSON.stringify(S.nest.items)===JSON.stringify([{src:'current',qty:0},{src:'L',qty:2},{src:'rib',qty:2},{src:'plate',qty:0}])){S.nest.items=[];S.nestPos={};S.nestTabs={};}}
if(!had||!S.raw||S.dxfName==='demo-bracket.dxf'){WARN=[];S.raw={loops:[],circles:[],opens:[]};S.feats=[];S.ops=[];S.dwg=null;S.dxfName='';S.src='';S.ref=null;S.geom=null;}
else{try{applyZero();}catch(e){}}
/* ===== MINI CAM icon set "Bảng máy" — designed for MINI CAM by Ryan Nguyen: 2 px outline + one solid accent part (var(--ia)) ===== */
{const W=b=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`,A='fill="var(--ia,currentColor)" stroke="none"';
 const N={
 cad:W(`<path d="M5 27V7M5 27h20"/><path d="M9 23l11-11 4 4-11 11H9z" ${A}/><path d="M9 23l11-11 4 4-11 11H9z"/><path d="M20 12l3-3 4 4-3 3"/>`),
 cam:W(`<rect x="12" y="3" width="8" height="8" rx="1.5"/><path d="M14 11h4v8l-2 3-2-3z" ${A}/><path d="M14 11h4v8l-2 3-2-3z"/><path d="M4 27c4 0 4-3.5 8-3.5s4 3.5 8 3.5 4-3.5 8-3.5" stroke-dasharray="3 2.6"/>`),
 program:W(`<path d="M7 4h11l6 6v18H7z"/><path d="M11 15h6M11 19h9M11 23h5"/><path d="M24.5 1.5l1.5 3.3 3.3 1.5-3.3 1.5-1.5 3.3-1.5-3.3-3.3-1.5 3.3-1.5z" ${A}/>`),
 tools:W(`<path d="M10 3h12l-2 6h-8z"/><rect x="11" y="9" width="10" height="5" rx="1" ${A}/><rect x="11" y="9" width="10" height="5" rx="1"/><path d="M13 14h6v10l-3 5-3-5z"/><path d="M13 18l6 2M13 22l6 2"/>`),
 sim:W(`<path d="M4 11l12-6 12 6v11l-12 6-12-6z"/><path d="M4 11l12 6 12-6M16 17v11"/><path d="M10 12.5l6 3 6-3-6-3z" ${A}/>`),
 draw:W(`<rect x="4" y="5" width="24" height="22" rx="2"/><path d="M4 21h24M19 21v6"/><path d="M8 9h9v8H8z" ${A}/><path d="M21 10h3M21 14h3"/>`),
 nest:W(`<rect x="3" y="5" width="26" height="22" rx="2"/><rect x="6" y="8" width="9" height="7" rx="1" ${A}/><rect x="17" y="8" width="9" height="7" rx="1"/><rect x="6" y="17" width="9" height="7" rx="1"/><rect x="17" y="17" width="9" height="7" rx="1"/>`),
 mat:W(`<path d="M16 3l12 6.5v13L16 29 4 22.5v-13z"/><path d="M4 9.5L16 16l12-6.5M16 16v13"/><path d="M16 16l12-6.5v13L16 29z" ${A} opacity=".9"/>`),
 fixtures:W(`<path d="M3 27h26"/><path d="M5 27v-7h5V9h4v18M27 27v-7h-5V9h-4v18"/><rect x="13" y="12" width="6" height="6" rx="1" ${A}/>`),
 calc:W(`<rect x="6" y="3" width="20" height="26" rx="3"/><rect x="9.5" y="6.5" width="13" height="6" rx="1" ${A}/><path d="M10.5 17h1M16 17h1M21 17h1M10.5 21.5h1M16 21.5h1M21 21.5h1M10.5 25.5h1M16 25.5h6"/>`),
 setup:W(`<path d="M8 3h16v26H8z"/><path d="M12 9h8M12 13h8M12 17h5"/><circle cx="20" cy="23" r="3" ${A}/>`),
 learn:W(`<path d="M2 12l14-7 14 7-14 7z"/><path d="M8 15v6c3 3 13 3 16 0v-6"/><path d="M16 12l-8 3" /><circle cx="8" cy="22" r="2" ${A}/>`),
 help:W(`<circle cx="16" cy="16" r="12"/><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v.5"/><circle cx="16" cy="23" r="1.7" ${A}/>`),
 settings:W(`<path d="M5 9h22M5 16h22M5 23h22"/><rect x="9" y="6" width="5" height="6" rx="1.5" ${A}/><rect x="18" y="13" width="5" height="6" rx="1.5" ${A}/><rect x="11" y="20" width="5" height="6" rx="1.5" ${A}/>`),
 look:W(`<path d="M16 3a13 13 0 1 0 0 26c2 0 2.5-1.5 1.5-3s-.5-3.5 1.5-3.5h3A6 6 0 0 0 28 16 13 13 0 0 0 16 3z"/><circle cx="9.5" cy="14" r="2" ${A}/><circle cx="14" cy="8.5" r="2"/><circle cx="21" cy="9.5" r="2" ${A}/>`),
 about:W(`<rect x="4" y="4" width="24" height="24" rx="4"/><path d="M11 22V10h10M16 10v6h5"/><circle cx="21.5" cy="21.5" r="2.5" ${A}/>`)};
 Object.assign(IC,N);ICO.more='<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="var(--ia,currentColor)" stroke="none"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>';
 /* operation pictograms: dark stock block, amber toolpath, mint tool */
 const B='fill="#2a2d32" stroke="#4b5058" stroke-width="1.4"',P='fill="none" stroke="#ffb020" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"',T='fill="#7dffcf"',K='fill="#121316" stroke="#4b5058" stroke-width="1.2"';
 Object.assign(CAMIC,{
 face:`<rect x="4" y="12" width="32" height="20" rx="2" ${B}/><path d="M6 15h28M34 15v4M34 19H6M6 19v4M6 23h28" ${P}/><rect x="15" y="3" width="10" height="7" rx="1" ${T}/>`,
 contour:`<rect x="10" y="10" width="20" height="20" rx="2" ${B}/><rect x="5.5" y="5.5" width="29" height="29" rx="6" ${P}/><circle cx="5.5" cy="20" r="3" ${T}/>`,
 pocket:`<rect x="4" y="4" width="32" height="32" rx="2" ${B}/><rect x="10" y="10" width="20" height="20" rx="2" ${K}/><path d="M13 13h14v14H13zM17 17h6v6h-6z" ${P}/><circle cx="20" cy="20" r="2" ${T}/>`,
 adaptive:`<rect x="4" y="4" width="32" height="32" rx="2" ${B}/><rect x="10" y="10" width="20" height="20" rx="2" ${K}/><path d="M13 27c0-4 2-4 2-8s-2-4-2-6M18 27c0-4 2-4 2-8s-2-4-2-6M23 27c0-4 2-4 2-8s-2-4-2-6" ${P}/>`,
 rest:`<rect x="4" y="4" width="32" height="32" rx="2" ${B}/><rect x="9" y="9" width="22" height="22" ${K}/><path d="M9 14a5 5 0 0 0 5-5M31 14a5 5 0 0 1-5-5M9 26a5 5 0 0 1 5 5M31 26a5 5 0 0 0-5 5" ${P}/>`,
 slot:`<rect x="4" y="8" width="32" height="24" rx="2" ${B}/><rect x="7" y="16" width="26" height="8" rx="4" ${K}/><path d="M11 20h18" ${P}/><circle cx="11" cy="20" r="2.4" ${T}/>`,
 tslot:`<path d="M4 6h32v28H4z" ${B}/><path d="M16 6h8v12h8v8H8v-8h8z" ${K}/><path d="M20 4v18M11 22h18" ${P}/>`,
 chamfer:`<path d="M5 34V13l8-8h22v29z" ${B}/><path d="M3 14l11-11" ${P}/><circle cx="8.5" cy="8.5" r="2.4" ${T}/>`,
 radius:`<path d="M5 34V15a10 10 0 0 1 10-10h20v29z" ${B}/><path d="M3 16A13 13 0 0 1 16 3" ${P}/>`,
 spot:`<rect x="4" y="22" width="32" height="14" ${B}/><path d="M14 22l6 6 6-6z" ${K}/><path d="M15 4h10v9l-5 8-5-8z" ${T}/>`,
 drill:`<rect x="4" y="18" width="32" height="18" ${B}/><rect x="16" y="18" width="8" height="18" ${K}/><path d="M16 2h8v18l-4 5-4-5z" ${T}/><path d="M16 7l8 3M16 12l8 3" stroke="#121316" stroke-width="1.4"/>`,
 tap:`<rect x="4" y="18" width="32" height="18" ${B}/><rect x="16" y="18" width="8" height="18" ${K}/><path d="M16 21l8 2M16 25l8 2M16 29l8 2" ${P}/><rect x="16" y="2" width="8" height="15" rx="1" ${T}/>`,
 ream:`<rect x="4" y="18" width="32" height="18" ${B}/><rect x="15" y="18" width="10" height="18" ${K}/><path d="M15 2h10v20H15z" ${T}/><path d="M18.5 4v16M21.5 4v16" stroke="#121316" stroke-width="1.4"/>`,
 bore:`<rect x="4" y="18" width="32" height="18" ${B}/><rect x="12" y="18" width="16" height="18" ${K}/><path d="M18 2h4v24h5v3h-9z" ${T}/>`,
 circ:`<rect x="4" y="4" width="32" height="32" rx="2" ${B}/><circle cx="20" cy="20" r="11" ${K}/><circle cx="20" cy="20" r="7" ${P}/><circle cx="27" cy="20" r="2.4" ${T}/>`,
 thread:`<rect x="4" y="4" width="32" height="32" rx="2" ${B}/><circle cx="20" cy="20" r="11" ${K}/><path d="M13 26q7-3 14-2M12 20q8-3 16-2M13 14q7-3 14-2" ${P}/><circle cx="20" cy="20" r="2.6" ${T}/>`,
 engrave:`<rect x="3" y="8" width="34" height="24" rx="2" ${B}/><path d="M8 27l4-14 4 14M9.5 22h5M20 13v14M20 13h4a3.5 3.5 0 0 1 0 7h-4M20 20h5a3.5 3.5 0 0 1 0 7h-5" ${P}/>`,
 vcarve:`<rect x="3" y="8" width="34" height="26" rx="2" ${B}/><path d="M8 13l6 16 6-16 6 16 6-16" ${P}/><path d="M11 3l3 6 3-6z" ${T}/>`,
 set_stock:`<path d="M6 14l14-7 14 7v14l-14 7-14-7z" ${B}/><path d="M6 14l14 7 14-7M20 21v14" fill="none" stroke="#4b5058" stroke-width="1.4"/><circle cx="20" cy="21" r="3" ${T}/><path d="M20 21h9M20 21l-7 4" ${P}/>`,
 probe:`<rect x="4" y="24" width="32" height="12" ${B}/><rect x="16" y="3" width="8" height="10" rx="1.5" ${K}/><path d="M20 13v8" stroke="#9aa0a8" stroke-width="2"/><circle cx="20" cy="22" r="3" ${T}/><path d="M9 20l-3-3M31 20l3-3" ${P}/>`,
 set_fix:`<path d="M3 34h34" ${P}/><path d="M6 34v-9h7V12h4v22M34 34v-9h-7V12h-4v22" ${B}/><rect x="16" y="16" width="8" height="8" rx="1" ${T}/>`,
 set_multi:`<rect x="4" y="6" width="14" height="12" rx="2" ${B}/><rect x="22" y="6" width="14" height="12" rx="2" ${B}/><rect x="4" y="22" width="14" height="12" rx="2" ${B}/><rect x="22" y="22" width="14" height="12" rx="2" ${B}/><circle cx="11" cy="12" r="2.4" ${T}/><path d="M29 12h.01M11 28h.01M29 28h.01" ${P}/>`,
 set_order:`<path d="M8 8h18M8 20h12M8 32h20" ${P}/><path d="M32 6v10l3-3M32 16l-3-3" fill="none" stroke="#7dffcf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
 flute:`<rect x="4" y="12" width="32" height="22" rx="2" ${B}/><path d="M6 16q4 12 8 0t8 0 8 0 8 0" ${P}/><circle cx="14" cy="8" r="3" ${T}/>`,
 surfRough:`<path d="M3 34V22l7-6 6 4 8-10 7 6 6-2v20z" ${B}/><path d="M5 26h30M5 30h30M8 22h24" ${P}/>`,
 surfFinish:`<path d="M3 34V22c6-10 10-12 17-12s11 2 17 12v12z" ${B}/><path d="M8 18v16M14 13v21M20 10v24M26 13v21M32 18v16" ${P}/>`,
 surfWater:`<path d="M3 34V24c6-12 10-14 17-14s11 2 17 14v10z" ${B}/><path d="M7 28h26M11 22h18M15 16h10" ${P}/>`,
 surfSteep:`<path d="M10 34V8h20v26z" ${B}/><path d="M8 14h24M8 20h24M8 26h24" ${P}/><path d="M6 8v26M34 8v26" stroke="#7dffcf" stroke-width="2"/>`,
 surfSpiral:`<path d="M3 34V24c6-12 10-14 17-14s11 2 17 14v10z" ${B}/><path d="M20 22a2 2 0 1 1 2-2 5 5 0 1 1-6 5 8 8 0 1 1 12-4" ${P}/>`,
 surfRadial:`<path d="M3 34V24c6-12 10-14 17-14s11 2 17 14v10z" ${B}/><path d="M20 22L8 30M20 22L12 14M20 22l8-8M20 22l12 8M20 22v-12" ${P}/>`,
 surfScallop:`<path d="M3 34V24c6-12 10-14 17-14s11 2 17 14v10z" ${B}/><path d="M8 27c4-10 8-12 12-12s8 2 12 12M13 28c2-5 4-7 7-7s5 2 7 7" ${P}/>`,
 surfMorph:`<path d="M3 34V22c5-8 9 2 17-8s11 2 17 8v12z" ${B}/><path d="M6 27c5-6 9 2 14-6s9 0 14 6M6 31c5-4 9 1 14-3s9 0 14 3" ${P}/>`,
 moulding:`<path d="M3 34V14h8c0 8 4 10 9 10s9-2 9-10h8v20z" ${B}/><path d="M5 12h6c0 10 4 14 9 14s9-4 9-14h6" ${P}/>`,
 wrap:`<ellipse cx="20" cy="20" rx="15" ry="9" ${B}/><path d="M9 14c3 4 3 8 0 12M17 11c3 5 3 13 0 18M25 11c3 5 3 13 0 18" ${P}/><path d="M33 6l4 3-4 3" fill="none" stroke="#7dffcf" stroke-width="2.2" stroke-linecap="round"/>`,
 rotRough:`<rect x="4" y="12" width="32" height="16" rx="8" ${B}/><path d="M10 12v16M16 12v16M22 12v16M28 12v16" ${P}/><path d="M33 4l4 3-4 3" fill="none" stroke="#7dffcf" stroke-width="2.2" stroke-linecap="round"/>`,
 rotFinish:`<rect x="4" y="12" width="32" height="16" rx="8" ${B}/><path d="M6 20c4-6 8 6 12 0s8 6 12 0 4-3 4-3" ${P}/><path d="M33 4l4 3-4 3" fill="none" stroke="#7dffcf" stroke-width="2.2" stroke-linecap="round"/>`,
 swarf:`<path d="M6 34l8-26h12l8 26z" ${B}/><path d="M14 8l-8 26" ${P}/><path d="M12 4l-4 12" stroke="#7dffcf" stroke-width="4" stroke-linecap="round"/>`,
 flow5:`<path d="M3 34V22c6-10 10-12 17-12s11 2 17 12v12z" ${B}/><path d="M6 22c5-8 9-10 14-10s9 2 14 10M8 28c4-7 8-9 12-9s8 2 12 9" ${P}/><path d="M24 4l-4 8" stroke="#7dffcf" stroke-width="3.5" stroke-linecap="round"/>`,
 deburr5:`<path d="M5 34V13l8-8h22v29z" ${B}/><path d="M3 14l11-11M5 34V14" ${P}/><path d="M16 4l-6 6" stroke="#7dffcf" stroke-width="3.5" stroke-linecap="round"/>`});}

/* hold an operation ~0.4 s, then drag it up or down to change the order (Cam list and Auto list) */
{const D={t:null,row:null,on:false,y0:0,x0:0,list:null,ph:null,dy:0,swallow:false};
 const rowOf=el=>el.closest('.orow[data-camsel]')||(el.closest('.oph')&&el.closest('.op[data-id]'));
 const idOf=r=>r.dataset.id||(S.ops[+r.dataset.camsel]||{}).id;
 const end=()=>{clearTimeout(D.t);D.t=null;document.body.classList.remove('dragging-op');};
 document.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('input,select,label.sw,button'))return;const r=rowOf(e.target);if(!r)return;D.row=r;D.x0=e.clientX;D.y0=e.clientY;D.on=false;
  D.t=setTimeout(()=>{D.on=true;D.list=[...r.parentNode.children].filter(x=>x.matches('.orow[data-camsel],.op[data-id]'));r.classList.add('dragrow');document.body.classList.add('dragging-op');try{navigator.vibrate&&navigator.vibrate(15);}catch(_){}},380);},true);
 document.addEventListener('pointermove',e=>{if(!D.row)return;if(!D.on){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)>8){clearTimeout(D.t);D.t=null;D.row=null;}return;}
  e.preventDefault();D.dy=e.clientY-D.y0;D.row.style.transform=`translateY(${D.dy}px)`;const mid=D.row.getBoundingClientRect();const cy=mid.top+mid.height/2;
  D.list.forEach(x=>{if(x===D.row)return;const b=x.getBoundingClientRect(),xm=b.top+b.height/2;x.classList.toggle('dropabove',cy<xm&&cy>xm-b.height);});},{passive:false});
 document.addEventListener('touchmove',e=>{if(D.on)e.preventDefault();},{passive:false});
 document.addEventListener('pointerup',e=>{if(!D.row){end();return;}if(!D.on){end();D.row=null;return;}
  const r=D.row,b=r.getBoundingClientRect(),cy=b.top+b.height/2;let tgt=null;for(const x of D.list){if(x===r)continue;const q=x.getBoundingClientRect();if(cy<q.top+q.height/2){tgt=x;break;}}
  D.list.forEach(x=>x.classList.remove('dropabove'));r.classList.remove('dragrow');r.style.transform='';const id=idOf(r);const from=S.ops.findIndex(o=>o.id===id);
  if(from>=0){const op=S.ops.splice(from,1)[0];let to=tgt?S.ops.findIndex(o=>o.id===idOf(tgt)):-1;if(tgt&&idOf(tgt)===id)to=-1;if(to<0){const last=D.list.filter(x=>x!==r).pop();const li=last?S.ops.findIndex(o=>o.id===idOf(last)):S.ops.length-1;to=li+1;}S.ops.splice(to,0,op);
   if(typeof CAMV!=='undefined')CAMV.op=S.ops.indexOf(op);buildProgram();persist();toast(LANG==='vi'?'Đã đổi thứ tự':'Order changed');if(S.tab==='cam')rCam();else render();}
  D.swallow=true;setTimeout(()=>D.swallow=false,350);D.row=null;D.on=false;end();},true);
 document.addEventListener('pointercancel',()=>{if(D.row){D.row.classList.remove('dragrow');D.row.style.transform='';}(D.list||[]).forEach(x=>x.classList.remove('dropabove'));D.row=null;D.on=false;end();},true);
 document.addEventListener('click',e=>{if(D.swallow){e.stopImmediatePropagation();e.preventDefault();D.swallow=false;}},true);
 document.addEventListener('contextmenu',e=>{if(D.row)e.preventDefault();},true);}
/* page titles and intro lines are dropped on every tab — the header already names the page */
{const strip=()=>{const m=$('#main');if(!m)return;const ws=m.querySelector(':scope>.wshead');if(ws)ws.remove();const h=m.querySelector(':scope>h1, :scope>.noprint>h1');if(h&&h===h.parentNode.firstElementChild){const nx=h.nextElementSibling;h.remove();if(nx&&nx.matches('p.sub')&&!['calc','program'].includes(S.tab))nx.remove();}};
 new MutationObserver(strip).observe($('#main'),{childList:true});}
buildProgram();render();
if(/debug/.test(location.search))window.__mc={get S(){return S},get CADV(){return CADV},get K5(){return K5},X1:{draw3:()=>cad3DSheet(),SEGS:()=>SEGS,VOXG:()=>VOX,voxRap:(s)=>{voxInit();voxCarveSeg(s,0,1);return VOX.crash.length},cOffTap:p=>cOffTap(p),lint:c=>gcodeLint(c),go:t=>{S.tab=t;render();},voxTest:(s)=>{voxInit();const n0=VOX.v.reduce((a,b)=>a+b,0);voxCarveSeg(s,0,1);return [n0,VOX.v.reduce((a,b)=>a+b,0),VOX.res]},loadDemo:k=>loadDemo(k),SIMG:()=>SIM,GC:()=>GCODE,postCustom:(c,p)=>postCustom(c,p),cCmd:(t)=>cCmd(t),cEd2:(t,p)=>cEd2(t,p),cArc3:(a,b,c)=>cArc3(a,b,c),stepTris:t=>stepTris(t),cSolid:()=>cSolid(),stepText:(q,n,k)=>stepText(q,n,k),cadAddMesh:(r,n)=>cadAddMesh(r,n),cSnap:(p)=>cSnap(p),cInts:()=>cInts(),cAutoDim:()=>cAutoDim(),I2D,cImgShow:(i,n)=>cImgShow(i,n),CADV:()=>CADV},get SIM(){return SIM},MG(){return modelGrid()},DT(){return devTarget()},DS(){return devStats()},b(){buildProgram();return GCODE},get W(){return WARN},open(id){OPEN.add(id);rProgram();},PD(){return PDFDOC},get V(){return VIEW},get AIS(){return AIS},CADX(){return cadDXF()},CP(t,p){return cadPick(t,p)},CV(){return CADV}};
