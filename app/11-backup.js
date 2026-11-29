/* MINI CAM by Ryan Nguyen — app part 11: backup / restore of everything the app keeps in this browser,
   a weekly reminder, and "compare with a program that runs on my machine" for the post. */

/* ================= backup ================= */
const BK_KEYS=k=>/^(trak|mini|mc\.)/.test(k)&&k!=='mcPrevBackup';
function bkData(){const keys={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(BK_KEYS(k))keys[k]=localStorage.getItem(k);}
 let projects=0;try{projects=(JSON.parse(keys.miniProj||'[]')||[]).length;}catch(_){}return{app:'MINI CAM',kind:'backup',ver:APP_VER,date:new Date().toISOString(),projects,keys};}
function bkSave(){const d=bkData(),vi=LANG==='vi';const txt=JSON.stringify(d);const nm='MINICAM-backup-'+d.date.slice(0,10)+'.json';saveFile(nm,new TextEncoder().encode(txt));try{localStorage.setItem('mc.lastBackup',String(Date.now()));}catch(_){}
 toast((vi?'Đã sao lưu ':'Backed up ')+Math.round(txt.length/1024)+' KB · '+d.projects+(vi?' dự án':' projects'));if(S.tab==='settings')rSettings();}
function bkRestorePick(){const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const vi=LANG==='vi';let d;try{d=JSON.parse(await f.text());}catch(e){toast(vi?'File không đọc được':'Could not read the file');return;}
  if(!d||d.app!=='MINI CAM'||!d.keys||!d.keys.trakcam){toast(vi?'Đây không phải file sao lưu MINI CAM':'This is not a MINI CAM backup');return;}
  if(!confirm((vi?'Khôi phục bản sao lưu ngày ':'Restore the backup from ')+String(d.date).slice(0,10)+' ('+(d.projects||0)+(vi?' dự án)? Dữ liệu hiện tại sẽ được thay — app giữ lại một bản trước khi thay để có thể quay lại.':' projects)? The current data will be replaced — the app keeps one copy first so you can go back.')))return;
  try{localStorage.setItem('mcPrevBackup',JSON.stringify(bkData()));}catch(_){}
  try{for(const k of Object.keys(localStorage))if(BK_KEYS(k))localStorage.removeItem(k);for(const[k,v]of Object.entries(d.keys))localStorage.setItem(k,v);}catch(e){toast((vi?'Không ghi được: ':'Could not write: ')+e.message);return;}
  toast(vi?'Đã khôi phục — đang tải lại':'Restored — reloading');setTimeout(()=>location.reload(),600);};inp.click();}
function bkUndo(){const vi=LANG==='vi';let d;try{d=JSON.parse(localStorage.getItem('mcPrevBackup')||'null');}catch(_){}if(!d){toast(vi?'Không có bản trước khi khôi phục':'No earlier copy');return;}if(!confirm(vi?'Quay lại dữ liệu trước lần khôi phục?':'Go back to the data from before the restore?'))return;
 for(const k of Object.keys(localStorage))if(BK_KEYS(k))localStorage.removeItem(k);for(const[k,v]of Object.entries(d.keys))localStorage.setItem(k,v);localStorage.removeItem('mcPrevBackup');location.reload();}
function bkAge(){const t=+(localStorage.getItem('mc.lastBackup')||0);return t?(Date.now()-t)/86400000:Infinity;}
function bkCard(){const vi=LANG==='vi',age=bkAge(),d=bkData(),kb=Math.round(JSON.stringify(d).length/1024),prev=!!localStorage.getItem('mcPrevBackup');
 const when=age===Infinity?(vi?'chưa sao lưu lần nào':'never backed up'):age<1?(vi?'hôm nay':'today'):Math.floor(age)+(vi?' ngày trước':' days ago');
 return`<div class="card" id="bkcard" style="--cc:#1c9b5f"><h2>${vi?'Sao lưu dự án':'Back up your projects'}</h2>
 <p class="sub" style="margin:0 0 8px">${vi?'Dự án, dao, máy, cài đặt chỉ nằm trong trình duyệt của máy này. Xóa dữ liệu Safari hoặc mất máy là mất hết — lưu một file sao lưu vào iCloud Drive / Files.':'Projects, tools, machines and settings live only in this browser. Clearing Safari data or losing the phone loses them — save a backup file to iCloud Drive / Files.'}</p>
 <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><span class="chip" style="${age>7?'background:#d93a3a;color:#fff':''}">${vi?'Lần cuối':'Last'}: ${when}</span><span class="chip">${d.projects} ${vi?'dự án':'projects'} · ${kb} KB</span></div>
 <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-bk="save">${vi?'Sao lưu ngay':'Back up now'}</button><button class="btn" data-bk="restore">${vi?'Khôi phục từ file':'Restore from a file'}</button>${prev?`<button class="btn" data-bk="undo">${vi?'Quay lại trước khi khôi phục':'Undo the restore'}</button>`:''}</div>
 <p class="sub" style="font-size:12.5px;margin:8px 0 0">${vi?'Trên iPhone: bấm Sao lưu → Lưu vào Tệp → iCloud Drive. Nên thêm app vào Màn hình chính — Safari có thể xóa dữ liệu của trang web không mở trong 7 ngày.':'On iPhone: Back up → Save to Files → iCloud Drive. Add the app to the Home Screen — Safari can clear data of a website not opened for 7 days.'}</p></div>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(!b)return;const a=b.dataset.bk;if(a==='save')bkSave();else if(a==='restore')bkRestorePick();else if(a==='undo')bkUndo();});
/* show the card at the top of Settings, and remind once a day when the last backup is over a week old */
{const _rs=rSettings;rSettings=function(){_rs.apply(this,arguments);const m=$('#main');if(m&&!$('#bkcard')){const h=m.querySelector('h1');const html=bkCard()+(typeof pcCard==='function'?pcCard():'');if(h)h.insertAdjacentHTML('afterend',html);else m.insertAdjacentHTML('afterbegin',html);}};}
setTimeout(()=>{try{const has=(JSON.parse(localStorage.getItem('miniProj')||'[]')||[]).length>0||(S.ops&&S.ops.length);const today=new Date().toISOString().slice(0,10);if(has&&bkAge()>7&&localStorage.getItem('mc.bkRemind')!==today){localStorage.setItem('mc.bkRemind',today);toast(LANG==='vi'?'Đã hơn 7 ngày chưa sao lưu — Thêm → Cài đặt → Sao lưu ngay':'Over 7 days since the last backup — More → Settings → Back up now');}}catch(_){}},4000);

/* ================= compare the post with a program that already runs on the machine ================= */
function pcAnalyse(txt){const L=String(txt).split(/\r?\n/),C_=L.map(l=>l.replace(/\(.*?\)|;.*$/g,'').trim().toUpperCase()).filter(Boolean),all=C_.join('\n');const r={};
 r.units=/G21/.test(all)?'G21 (mm)':/G20/.test(all)?'G20 (inch)':'?';r.prog=(C_.find(l=>/^O\d+/.test(l))||'').match(/^O\d+/)?.[0]||'';
 r.safety=C_.find(l=>/G40|G49|G80/.test(l)&&/G17|G90|G40/.test(l))||'';
 const tl=C_.findIndex(l=>/\bM0?6\b/.test(l));r.tcall=tl>=0?C_[tl].replace(/^N\d+\s*/,''):'';
 const tc=[];C_.forEach((l,i)=>{if(/\bM0?6\b/.test(l))tc.push(i);});const before=i=>C_.slice(Math.max(0,i-6),i).join(' | ');r.home=(()=>{for(const i of tc.slice(1)){const m=before(i).match(/(G91\s*G28\s*Z0\.?|G28\s*G91\s*Z0\.?|G53\s*(G0?0\s*)?(G49\s*)?Z0\.?|G30[^|]*)/);if(m)return m[0];}return tc.length>1?'—':'';})();
 r.stop=(()=>{for(const i of tc.slice(1)){const b=before(i);if(/\bM0?0\b/.test(b))return'M00';if(/\bM0?1\b/.test(b))return'M01';}return tc.length>1?'—':'';})();
 r.g43=(C_.find(l=>/G43/.test(l))||'').replace(/^N\d+\s*/,'');r.hpad=/H0\d/.test(r.g43);
 r.cool=[...new Set((all.match(/\bM(0?7|0?8|88|50|51|30)\b/g)||[]).filter(x=>x!=='M30'))].join(' ');
 r.dec=(()=>{const m=all.match(/\b[XYZ]-?\d+\.(?!\d)/g),n=all.match(/\b[XYZ]-?\d+\.\d+/g);return m&&m.length?'X1.':n&&n.length?'X1.0':'?';})();
 r.nums=/^N\d+/m.test(L.join('\n'));r.cycles=[...new Set(all.match(/\bG(73|74|76|8[1-9])\b/g)||[])].join(' ');r.rigid=/M29/.test(all)?'M29':'';
 r.end=(C_.slice(-8).join(' | ').match(/G53[^|]*|G28[^|]*|M30|M0?2/g)||[]).join(' · ');r.spin=(()=>{const i=tc[0];if(i==null)return'';const nx=C_.slice(i+1,i+5).find(l=>/S\d+/.test(l)&&/M0?3/.test(l));return nx?(/[XY]/.test(nx)?(LANG==='vi'?'cùng dòng chạy tới':'on the move line'):(LANG==='vi'?'dòng riêng':'own line')):'';})();
 r.g187=(all.match(/G187\s*P\d[^\n]*/)||[''])[0];return r;}
let PCMP=null;
function pcCard(){const vi=LANG==='vi';
 return`<div class="card" id="pccard" style="--cc:#2457d6"><h2>${vi?'So post với máy của anh':'Check the post against your machine'}</h2><p class="sub" style="margin:0 0 8px">${vi?'Mở một chương trình đã chạy tốt trên máy (file .nc từ máy hoặc từ phần mềm CAM khác). App so cách viết với G-code của app: đơn vị, dòng an toàn, gọi dao, về Z trước thay dao, G43, làm mát, dấu chấm thập phân, chu trình khoan / ta-rô, kết thúc chương trình.':'Open a program that already runs well on the machine (.nc from the control or another CAM). The app compares how it is written with the app’s G-code: units, safety line, tool call, Z home before tool change, G43, coolant, decimal points, drill / tap cycles, program end.'}</p>
 <button class="btn" data-pcm="pick">${vi?'Mở chương trình mẫu của máy':'Open a proven program'}</button>${PCMP?pcTable():''}</div>`;}
function pcTable(){const vi=LANG==='vi',A=PCMP.mine,B=PCMP.app,row=(l,a,b,warn,fix)=>`<tr><td>${l}</td><td style="font-family:var(--mono,monospace);font-size:12px">${esc(a||'—')}</td><td style="font-family:var(--mono,monospace);font-size:12px">${esc(b||'—')}</td><td>${warn?`<b style="color:#d93a3a">≠</b>${fix?` <button class="btn sm" data-pcm="fix" data-k="${fix}">${vi?'Theo máy':'Match'}</button>`:''}`:'✓'}</td></tr>`;
 const eqH=(a,b)=>!a||!b||a.replace(/\s/g,'').replace(/\.$/,'')===b.replace(/\s/g,'').replace(/\.$/,'');
 return`<div class="scroll" style="margin-top:10px"><table style="width:100%;font-size:13px"><thead><tr><th></th><th>${vi?'Máy của anh':'Your machine'} (${esc(PCMP.name)})</th><th>MINI CAM</th><th></th></tr></thead><tbody>
 ${row(vi?'Đơn vị':'Units',A.units,B.units,A.units!=='?'&&A.units!==B.units,'units')}
 ${row(vi?'Dấu chấm thập phân':'Decimal points',A.dec,B.dec,A.dec!=='?'&&B.dec==='?'&&A.dec!=='?')}
 ${row(vi?'Dòng an toàn':'Safety line',A.safety,B.safety,!!A.safety&&!B.safety)}
 ${row(vi?'Gọi dao':'Tool call',A.tcall,B.tcall,!!A.tcall&&A.tcall.replace(/\d+/g,'#')!==B.tcall.replace(/\d+/g,'#'),'tcall')}
 ${row(vi?'Về Z trước thay dao':'Z home before tool change',A.home,B.home,!!A.home&&A.home!=='—'&&!eqH(A.home,B.home),'home')}
 ${row(vi?'Dừng giữa các dao':'Stop between tools',A.stop,B.stop,!!A.stop&&A.stop!==B.stop,'stop')}
 ${row('G43',A.g43,B.g43,false)}
 ${row(vi?'Làm mát':'Coolant',A.cool,B.cool,!!A.cool&&A.cool.split(' ')[0].replace(/^M0?/,'')!==B.cool.split(' ')[0].replace(/^M0?/,''),'cool')}
 ${row(vi?'Bật trục chính':'Spindle start',A.spin,B.spin,false)}
 ${row(vi?'Chu trình khoan':'Drill cycles',A.cycles,B.cycles,false)}
 ${row(vi?'Ta-rô cứng':'Rigid tap',A.rigid||(/G84/.test(A.cycles)?'G84':''),B.rigid||(/G84/.test(B.cycles)?'G84':''),/G84/.test(A.cycles)&&A.rigid!==B.rigid&&!!A.rigid)}
 ${A.g187?row('G187',A.g187,B.g187,!B.g187,'g187'):''}
 ${row(vi?'Kết thúc':'Program end',A.end,B.end,false)}
 ${row(vi?'Số dòng N':'Line numbers',A.nums?(vi?'có':'yes'):(vi?'không':'no'),B.nums?(vi?'có':'yes'):(vi?'không':'no'),A.nums!==B.nums,'nums')}
 </tbody></table></div><p class="sub" style="font-size:12.5px;margin:8px 0 0">${vi?'“Theo máy” ghi vào Post tùy chỉnh (Cài đặt → Post). Chạy thử bản Z+1 sau khi đổi.':'“Match” writes it into the custom post (Settings → Post). Run the Z+1 copy after any change.'}</p>`;}
function pcFix(k){const A=PCMP&&PCMP.mine;if(!A)return;const P=PCX();P.on=true;const vi=LANG==='vi';
 if(k==='units')S.units=/G21/.test(A.units)?'mm':'in';
 else if(k==='tcall'){P.tcall=A.tcall.replace(/T0*(\d+)(\d{2})?/,(m,a)=>'T{num}').replace(/M0?6/,'M06').replace(/\bT\{num\}\s*M06/,'T{num} M06');}
 else if(k==='home'){P.home=A.home.replace(/\s+/g,' ').trim();}
 else if(k==='stop'){if(A.stop==='—')S.toolStop=false;else{S.toolStop=true;S.stopCode=A.stop;}}
 else if(k==='cool'){const c=A.cool.split(' ')[0];if(c&&c!=='M08'&&c!=='M8'){P.cmode=P.cmode||'flood';P[P.cmode]=c;}}
 else if(k==='g187'){P.head=(P.head?P.head+'|':'')+A.g187;}
 else if(k==='nums')S.lineNums=A.nums;
 S.pc[(mach()||{}).id||'x']=P;persist();buildProgram();PCMP.app=pcAnalyse(GCODE);rSettings();toast(vi?'Đã chỉnh post theo máy — chạy thử Z+1 trước':'Post updated to match — dry-run first');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pcm]');if(!b)return;const a=b.dataset.pcm;
 if(a==='pick'){const inp=document.createElement('input');inp.type='file';inp.accept='.nc,.tap,.gcode,.ngc,.cnc,.txt,.min,.h,.mpf,.eia,text/plain';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const t=await f.text();try{buildProgram();}catch(_){}PCMP={name:f.name,mine:pcAnalyse(t),app:pcAnalyse(typeof GCODE==='string'?GCODE:'')};rSettings();setTimeout(()=>{const c=$('#pccard');c&&c.scrollIntoView({block:'start'});},50);};inp.click();return;}
 if(a==='fix')pcFix(b.dataset.k);});
