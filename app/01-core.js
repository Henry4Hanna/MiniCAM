/* MINI CAM by Ryan Nguyen — app part 1 of 8: state, undo, storage, header, machine / material pickers, import.
   The parts load in order from index.html and share one global scope. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=window.CAM;
const ICO={ai:'<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',ops:'<path d="M4 7h16M4 12h16M4 17h10"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',dot:'<circle cx="12" cy="12" r="5" fill="currentColor"/>',slow:'<path d="M20 12H8M13 6l-6 6 6 6"/>',fast:'<path d="M4 12h12M11 6l6 6-6 6"/>',hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.7-3.6a1.5 1.5 0 0 1 2.4-1.8L8 15"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',edit:'<path d="M4 20l4-1L19 8l-3-3L5 16z"/>',magnet:'<path d="M6 4v8a6 6 0 0 0 12 0V4"/><path d="M6 8h4M14 8h4"/>',pin:'<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',multi:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M5 7l1.5 1.5L9 6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',circpat:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="5" cy="12" r="1.6"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'};
const ico=(k,s_)=>`<svg class="ico" viewBox="0 0 24 24" width="${s_||16}" height="${s_||16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]||''}</svg>`;
const isDark=()=>{const t_=document.documentElement.dataset.theme;return t_==='dark'||(!t_&&matchMedia('(prefers-color-scheme: dark)').matches);};
const TH=()=>{const fr=document.documentElement.dataset.frame||'',B=fr==='paper'?TH0(false):TH0(isDark());if(fr==='blue')return{...TH0(true),grid:'#143a66',grid2:'#1d5089',halo:'#0b2547',stockF:'#0f2f57',stockS:'#7fa6d6',prof:'#ffffff',profF:'rgba(255,255,255,.08)',ink:'#e6f0ff',inv:'#0b2547',hole:'#7cc4ff',out:'#9ef0c8',pk:'#ffd479',used:'#7fa6d6'};if(!fr&&document.documentElement.dataset.shell==='panel')return{...TH0(true),grid:'#0e1013',grid2:'#181b1f',halo:'#000',stockF:'#141518',stockS:'#4b5058',prof:'#eaeaea',ink:'#f2f2f2',inv:'#000',hole:'#7dffcf',out:'#7dffcf',pk:'#ffb020',used:'#5d6168'};if(fr==='clean')return{...B,grid:B.grid2==='#262d35'?'#171b20':'#f3f5f7',grid2:B.grid2==='#262d35'?'#20262d':'#e3e8ed'};if(fr==='studio')return{...B,grid:'rgba(255,255,255,.025)',grid2:'rgba(255,255,255,.06)'};return B;};
const TH0=dk=>dk?{grid:'#1b2026',grid2:'#262d35',halo:'#101317',badge:'#123236',stockF:'#1a1f25',stockS:'#5b6670',prof:'#c9d1d9',profF:'rgba(201,209,217,.08)',off:'#3a434d',ink:'#e8ecf0',inv:'#101317',hole:'#5b8cff',out:'#3ecf8e',pk:'#b48cff',used:'#5b6670'}:{grid:'#eceff2',grid2:'#d5dbe1',halo:'#fbfcfd',badge:'#e6f4f5',stockF:'#eef1f4',stockS:'#9aa2aa',prof:'#3d454c',profF:'rgba(61,69,76,.10)',off:'#c3c9cf',ink:'#1d2328',inv:'#ffffff',hole:'#2457d6',out:'#0f8a5f',pk:'#8b4fd6',used:'#8a949e'};

/* ================= i18n ================= */
const TX={
 program:['Program','Chương trình'],tools:['Tools','Dao cụ'],fixtures:['Fixtures','Đồ gá'],sim:['Simulator','Mô phỏng'],calc:['Calculator','Máy tính'],setup:['Setup sheet','Phiếu setup'],fusion:['Fusion 360','Fusion 360'],solid:['3D','3D'],
 progTitle:['Drawing → G-code','Bản vẽ → G-code'],progSub:['Import a drawing or model (DXF, PDF, STL, STEP), auto-program 2.5D, 3D, 4th- and 5th-axis toolpaths, simulate, then post G-code for ProtoTRAK, Haas, Fanuc, Siemens 840D mills and lathes.','Nhập bản vẽ hoặc mô hình (DXF, PDF, STL, STEP), tự động lập trình 2.5D, 3D, trục 4 và trục 5, mô phỏng rồi xuất G-code cho máy phay và máy tiện ProtoTRAK, Haas, Fanuc, Siemens 840D.'],
 importDxf:['Import DXF','Nhập DXF'],demo:['Demo part','Chi tiết mẫu'],refImg:['Reference photo','Hình tham khảo'],dxfUnits:['DXF units','Đơn vị DXF'],auto:['Auto','Tự động'],
 dwgNote:['DWG is a closed format: in AutoCAD/Fusion/SolidWorks use "Save As DXF" (R12–2018), then import.','DWG là định dạng đóng: trong AutoCAD/Fusion/SolidWorks chọn "Save As DXF" (R12–2018) rồi nhập vào.'],
 noPart:['No part yet — import a drawing (DXF, PDF, STL, STEP) or load the demo part.','Chưa có chi tiết — nhập bản vẽ (DXF, PDF, STL, STEP) hoặc mở chi tiết mẫu.'],
 stock:['Stock & zero','Phôi & điểm 0'],sx:['Stock X','Phôi X'],sy:['Stock Y','Phôi Y'],sz:['Stock Z','Phôi Z'],face:['Face allowance','Lượng phay mặt'],partT:['Part thickness','Chiều dày chi tiết'],parAuto:['Auto parallels','Tự chọn căn đệm'],units:['Units','Đơn vị'],
 zero:['Part zero X0 Y0','Điểm 0 X0 Y0'],z0:['Z0 = top of finished part','Z0 = mặt trên chi tiết hoàn thiện'],
 ll:['Lower-left','Góc dưới trái'],tl:['Upper-left','Góc trên trái'],ctr:['Center','Tâm'],lr:['Lower-right','Góc dưới phải'],
 features:['Features found','Đặc trưng tìm thấy'],profile:['Outside profile','Biên ngoài'],pocket:['Pocket','Hốc'],holes:['Holes','Lỗ'],slot:['Open path / slot','Đường hở / rãnh'],
 ops:['Operations','Nguyên công'],autoProg:['Auto program','Tự động lập trình'],addOp:['Add operation','Thêm nguyên công'],gen:['Generate G-code','Xuất G-code'],copy:['Copy','Sao chép'],copied:['Copied','Đã chép'],
 type:['Type','Loại'],feature:['Feature','Đặc trưng'],tool:['Tool','Dao'],zTop:['Z top','Z trên'],zBot:['Z bottom','Z đáy'],doc:['Step-down (DOC)','Ăn sâu (DOC)'],woc:['Step-over (WOC)','Bước ngang (WOC)'],
 leave:['Stock to leave','Chừa lượng dư'],rpm:['RPM','Vòng/phút'],feed:['Feed','Bước tiến'],plunge:['Plunge','Tiến xuống'],ramp:['Ramp °','Góc xuống °'],peck:['Peck Q','Mổ Q'],chamferSz:['Chamfer size','Cỡ vát'],width:['Slot width','Bề rộng rãnh'],
 autoFeeds:['Auto feeds & speeds','Tự tính tốc độ & bước tiến'],del:['Delete','Xóa'],up:['Up','Lên'],down:['Down','Xuống'],
 face_:['Face','Phay mặt'],adaptive:['Adaptive clearing','Phay thô Adaptive'],pocket_:['Pocket clearing','Phay hốc'],contour:['Contour (finish)','Phay biên tinh'],slot_:['Slot','Phay rãnh'],
 spot:['Spot drill','Khoan mồi'],drill:['Drill','Khoan'],tap:['Tap','Taro'],ream:['Ream','Doa'],bore:['Bore (boring bar)','Móc lỗ (cán móc)'],circ:['Circular / helical bore','Phay lỗ xoắn ốc'],chamfer:['Chamfer','Vát mép'],radius:['Corner radius','Bo góc'],
 gcode:['G-code','G-code'],lines:['lines','dòng'],cycle:['Cycle time','Thời gian gia công'],toolsUsed:['tools','dao'],post:['Post','Hậu xử lý'],
 warnTooBig:['tool too large for this feature','dao quá lớn so với đặc trưng'],warnSlot:['Opening slot has no room for trochoidal loops — cut at half feed. Reduce DOC or use a smaller tool.','Rãnh mở đầu không đủ chỗ cho vòng trochoid — cắt với nửa tốc độ tiến. Giảm DOC hoặc dùng dao nhỏ hơn.'],warnHeavy:['Stock extends far beyond the outline — rings capped at 30. Rough it first (face / pocket / adaptive).','Phôi dư quá xa so với biên — giới hạn 30 vòng. Nên phay thô trước (phay mặt / hốc / adaptive).'],warnFeature:['wrong feature for this operation','đặc trưng không hợp với nguyên công'],warnNothing:['nothing to cut','không có gì để cắt'],
 verify:['Always verify with the simulator and a dry run (Z raised) before cutting.','Luôn kiểm tra bằng mô phỏng và chạy thử (nâng Z) trước khi cắt thật.'],
 copyHint:['Paste into a text file named PART.nc on a USB stick for the ProtoTRAK (Program In / CAM import).','Dán vào file văn bản tên PART.nc trên USB để nạp vào ProtoTRAK (Program In / CAM).'],
 toolsTitle:['Tool crib','Kho dao'],toolsSub:['Tap a tool to edit. Feeds are computed from tool + material + machine.','Chạm vào dao để sửa. Tốc độ được tính theo dao + vật liệu + máy.'],
 addTool:['Add tool','Thêm dao'],importJson:['Import JSON','Nhập JSON'],exportJson:['Copy library JSON','Chép thư viện JSON'],
 num:['Tool #','Số dao'],desc:['Description','Mô tả'],dia:['Diameter','Đường kính'],flutes:['Flutes','Số me'],tmat:['Tool material','Vật liệu dao'],coat:['Coating','Lớp phủ'],loc:['Flute length','Chiều dài me'],oal:['Overall length','Tổng chiều dài'],stick:['Stick-out','Chiều dài nhô'],
 cornerR:['Corner radius','Bán kính góc'],tipAngle:['Tip angle °','Góc mũi °'],tipDia:['Tip diameter','Đường kính mũi'],pitch:['Pitch (in/thread)','Bước ren'],save:['Done','Xong'],
 fixTitle:['Fixture & workholding','Đồ gá & kẹp phôi'],fixSub:['Pick how the part is held. The drawing checks stick-out against your deepest cut.','Chọn cách kẹp. Hình vẽ kiểm tra phần nhô so với độ sâu cắt lớn nhất.'],
 vise:['Vise','Ê-tô'],softjaw:['Soft jaws','Hàm mềm'],clamps:['Strap clamps','Kẹp bàn'],plate:['Fixture plate','Tấm gá'],collet:['5C collet block','Khối collet 5C'],angle:['Angle plate','Ke góc'],vise5:['5-axis vise (dovetail)','Ê-tô 5 trục (đuôi én)'],tomb:['Tombstone (4th axis)','Tombstone (trục 4)'],trunnion:['5-axis trunnion table','Bàn xoay 5 trục (trunnion)'],chuck4:['4th axis 3-jaw chuck','Mâm cặp 3 chấu trục 4'],zeropoint:['Zero-point pallet','Pallet zero-point'],magnet:['Magnetic chuck','Bàn từ'],vacuum:['Vacuum plate','Bàn hút chân không'],
 jawH:['Jaw height','Chiều cao hàm'],parH:['Parallel height','Chiều cao căn đệm'],viseSize:['Vise width','Bề rộng ê-tô'],stickout:['Stick-out above jaws','Phần nhô trên hàm'],deep:['Deepest cut','Cắt sâu nhất'],
 fixOk:['Clearance OK','Khoảng hở OK'],fixBad:['Cutter can reach the jaws — raise the part or use soft jaws / tabs.','Dao có thể chạm hàm kẹp — nâng phôi hoặc dùng hàm mềm / chừa tab.'],fixLow:['Very little grip — at least 1/8" in the jaws.','Kẹp quá ít — tối thiểu 1/8" trong hàm.'],
 notes:['Notes','Ghi chú'],
 simTitle:['Material-removal simulator','Mô phỏng cắt gọt'],play:['Play','Chạy'],pause:['Pause','Dừng'],reset:['Reset','Làm lại'],next:['Next op','NC tiếp'],speed:['Speed','Tốc độ'],
 view3d:['3D','3D'],viewTop:['Top','Từ trên'],crash:['Rapid into stock!','Chạy nhanh đâm vào phôi!'],noProg:['Generate a program first (Program tab).','Hãy tạo chương trình trước (tab Chương trình).'],
 calcTitle:['Shop calculators','Máy tính xưởng'],sf:['Speeds & feeds','Tốc độ & bước tiến'],tapChart:['Tap drill chart','Bảng mũi khoan taro'],bolt:['Bolt circle','Lỗ trên vòng tròn'],conv:['Converters','Đổi đơn vị'],chamCalc:['Chamfer depth','Độ sâu vát'],
 kind:['Cut type','Kiểu cắt'],sfm:['SFM','SFM'],fz:['Chip load','Lượng ăn/răng'],mrr:['MRR in³/min','MRR in³/phút'],hp:['Spindle HP','Công suất HP'],
 cx:['Center X','Tâm X'],cy:['Center Y','Tâm Y'],bcd:['Bolt circle Ø','Ø vòng lỗ'],count:['Holes','Số lỗ'],start:['Start angle °','Góc bắt đầu °'],holeDia:['Hole Ø','Ø lỗ'],addHoles:['Add holes to part','Thêm lỗ vào chi tiết'],
 setupTitle:['Setup sheet','Phiếu setup'],setupSub:['English + Vietnamese, ready to print. Fill in the header, then print from the full page view.','Song ngữ Anh + Việt, sẵn sàng in. Điền thông tin rồi in từ trang đầy đủ.'],
 print:['Print','In'],printFail:['Printing is blocked in this preview — open the artifact full page, then use Share → Print.','Bản xem trước chặn in — mở trang đầy đủ rồi chọn Chia sẻ → In.'],
 partName:['Part name','Tên chi tiết'],partNo:['Part number','Mã chi tiết'],rev:['Rev','Phiên bản'],qty:['Qty','Số lượng'],programmer:['Programmer','Người lập trình'],operator:['Operator','Thợ đứng máy'],date:['Date','Ngày'],customer:['Customer','Khách hàng'],
 machine:['Machine','Máy'],material:['Material','Vật liệu'],
 dxfSkipped:['Skipped entities (explode blocks / text):','Bỏ qua (hãy explode block / chữ):'],imported:['Imported','Đã nhập'],
 jsonOk:['Imported from JSON','Đã nhập từ JSON'],jsonBad:['JSON format not recognised — send me the file and I will map it.','Không nhận ra định dạng JSON — gửi file để mình map vào.'],
 fit:['Fit','Vừa khung'],paths:['Toolpaths','Đường dao'],
 importAny:['Import file','Nhập file'],tagline:['Import · Simulate · Post','Nhập · Mô phỏng · Xuất'],
 needMesh:['needs an STL model','cần mô hình STL'],needAxes:['needs a {n}-axis machine / rotary','cần máy {n} trục / bàn xoay'],
 lathe:['Lathe','Máy tiện'],latheTitle:['Turning program','Chương trình tiện'],latheSub:['Profile from a DXF half-section (X = axial, Y = radius) or the demo shaft. X is programmed in diameter, Z0 at the part face.','Biên dạng từ DXF nửa mặt cắt (X = dọc trục, Y = bán kính) hoặc trục mẫu. X lập trình theo đường kính, Z0 ở mặt đầu chi tiết.'],
 stockD:['Stock Ø','Ø phôi'],stockL:['Part length','Dài chi tiết'],faceStock:['Face stock','Lượng khỏa mặt'],lface:['Face','Khỏa mặt'],lrough:['OD rough','Tiện thô ngoài'],lfinish:['OD finish (G42)','Tiện tinh ngoài (G42)'],lgroove:['Groove','Cắt rãnh'],lthread:['Thread','Tiện ren'],ldrill:['Center drill / drill','Khoan tâm / khoan'],lpart:['Part off','Cắt đứt'],
 ltools:['Lathe tools','Dao tiện'],insert:['Insert','Mảnh dao'],nose:['Nose radius','Bán kính mũi'],zPos:['Z position','Vị trí Z'],dia:['Diameter','Đường kính'],pitchL:['Pitch','Bước ren'],passes2:['Passes','Số lượt'],depthL:['Depth','Độ sâu'],ipr:['Feed /rev','Tiến /vòng'],sfmL:['SFM (CSS)','SFM (tốc độ cắt không đổi)'],maxRpm:['Max RPM','RPM tối đa'],leaveX:['Leave X','Chừa X'],peckX:['Peck','Mổ'],demoShaft:['Demo shaft','Trục mẫu'],useDxf:['Use imported DXF','Dùng DXF đã nhập'],
 learn:['Learning','Học tập'],draw:['Drawing','Bản vẽ'],engrave:['Engrave','Khắc chữ'],engH:['Text height','Chiều cao chữ'],engX:['X centre','X tâm'],engY:['Y centre','Y tâm'],engD:['Depth','Sâu'],engText:['Text','Chữ'],engAng:['Angle °','Góc °'],clampF:['Vise clamping force (lbf)','Lực kẹp ê-tô (lbf)'],clampN:['Clamps','Số kẹp'],arcfitL:['Arcs G2/G3 (fit short moves)','Gộp cung G2/G3'],wearCompL:['Cutter comp at the machine (G41 D, wear only)','Bù dao tại máy (G41 D, chỉ hao mòn)'],restartL:['Safe restart block at each tool','Khối chạy lại an toàn mỗi dao'],mat:['Materials','Vật liệu'],settings:['Settings','Cài đặt'],useShopL:['Use shop data for feeds & speeds','Dùng dữ liệu xưởng để tính tốc độ'],createdBy:['Created by Ryan Nguyen','Tác giả: Ryan Nguyen'],help:['Guide','Hướng dẫn'],
 setTitle:['Settings','Cài đặt'],setSub:['Saved on this device.','Lưu trên thiết bị này.'],display:['Display','Hiển thị'],theme:['Theme','Giao diện'],thAuto:['Auto','Tự động'],thLight:['Light','Sáng'],thDark:['Dark','Tối'],
 layout:['Screen layout','Bố cục màn hình'],lyAuto:['Auto (follow phone)','Tự động (theo điện thoại)'],lyPort:['Portrait','Dọc'],lyLand:['Landscape','Ngang'],
 pageZoom:['Pinch-zoom the whole page','Chụm 2 ngón để zoom cả trang'],viewZoom:['Zoom in drawings & simulator','Zoom trong hình vẽ & mô phỏng'],uiScale:['Text & button size','Cỡ chữ & nút'],
 machDefs:['Machine & G-code','Máy & G-code'],safeZ:['Safe Z (clearance)','Z an toàn'],retractZ:['Retract above top','Nhấc dao trên mặt'],tcSec:['Tool change time (s)','Thời gian thay dao (giây)'],coolant:['Coolant M08','Nước làm mát M08'],
 dataT:['Data','Dữ liệu'],exportProj:['Save project (.json)','Lưu dự án (.json)'],importProj:['Open project / library','Mở dự án / thư viện'],resetAll:['Reset everything','Xoá hết, làm lại từ đầu'],resetConfirm:['Tap again to confirm','Chạm lần nữa để xác nhận'],
 about:['About','Giới thiệu'],helpTitle:['How to use MINI CAM','Cách dùng MINI CAM'],helpSearch:['Search the guide…','Tìm trong hướng dẫn…'],noHits:['Nothing found.','Không tìm thấy.'],
 contourRough:['Contour (rough)','Phay biên thô'],rest:['Rest machining','Phay phần sót (rest)'],surfScallop:['3D scallop (offset)','Phay tinh 3D scallop (offset)'],surfMorph:['3D morph spiral','Phay tinh 3D xoắn morph'],moulding:['Moulding (profile on rail)','Moulding (biên dạng theo đường dẫn)'],
 rotFinish:['4th axis rotary finish (spiral)','Trục 4 – phay tinh tròn xoay (xoắn)'],flow5:['5-axis flow (lead/lag/lean)','5 trục flow (lead/lag/lean)'],deburr5:['5-axis deburr','5 trục vát/bavia cạnh'],
 prof:['Profile','Biên dạng'],cove:['Cove','Lõm (cove)'],round:['Bead / round','Lồi (bead)'],ogee:['Ogee','Ogee (chữ S)'],vprof:['V groove','Rãnh V'],pw:['Profile width','Rộng biên dạng'],pd:['Profile depth','Sâu biên dạng'],
 lead5:['Lead (+) / lag (−) °','Lead (+) / lag (−) °'],lean5:['Lean °','Lean (nghiêng ngang) °'],maxTilt:['Max tilt °','Góc nghiêng tối đa °'],vcarve:['V-carve','Khắc V'],flute:['Fluting','Phay rãnh trang trí (fluting)'],thread:['Thread mill','Phay ren (thread mill)'],tslot:['T-slot / keyseat','Rãnh T / rãnh then'],probe:['Probe (set work offset)','Đầu dò (đặt gốc phôi)'],surfSpiral:['3D spiral finish','Tinh 3D xoắn ốc'],surfSteep:['3D steep & shallow','Tinh 3D dốc & phẳng'],pitchK:['Pitch','Bước ren'],majorK:['Major dia','Đường kính đỉnh ren'],passesK:['Radial passes','Số lượt ăn ngang'],extK:['External thread','Ren ngoài'],findK:['Find','Dò'],pFace:['Top face Z','Mặt trên Z'],pEdgeX:['X edge','Cạnh X'],pEdgeY:['Y edge','Cạnh Y'],pCorner:['Outside corner X+Y','Góc ngoài X+Y'],pBore:['Bore centre','Tâm lỗ'],pBoss:['Boss centre','Tâm trụ'],wcsK:['Write to','Ghi vào'],resK:['Result','Kết quả'],resSet:['Set offset','Đặt gốc'],resRep:['Report + stop','Báo + dừng'],ptolK:['Tolerance','Dung sai'],depthK:['Depth below edge','Sâu dưới cạnh'],bossDK:['Boss dia','Đk trụ'],widthK:['Cut width','Bề rộng cắt vào'],steepK:['Steep from (°)','Dốc từ (°)'],surfWater:['3D waterline','Phay tinh 3D theo đường đồng mức'],surfRadial:['3D radial','Phay tinh 3D hướng tâm'],
 pattern:['Pattern','Kiểu chạy dao'],offsetP:['Offset','Theo biên'],zigzagP:['Zigzag','Zigzag'],refDia:['Previous tool Ø','Ø dao trước'],rampLen:['Ramp length','Chiều dài vào/ra'],
 nest:['Nest','Xếp tấm'],nestTitle:['Nest parts on a sheet','Xếp chi tiết trên tấm phôi'],nestSub:['Place many 2D parts on one sheet, leave holding tabs, and cut the whole sheet in one program.','Xếp nhiều chi tiết 2D lên một tấm, chừa tab giữ, cắt cả tấm trong một chương trình.'],
 sheetW:['Sheet X','Tấm X'],sheetH:['Sheet Y','Tấm Y'],sheetT:['Sheet thickness','Dày tấm'],partT2:['Part thickness','Dày chi tiết'],margin:['Edge margin','Lề tấm'],qtyAuto:['Qty (0 = max)','Số lượng (0 = tối đa)'],
 tabW:['Tab width','Rộng tab'],tabT:['Tab thickness','Dày tab'],tabEvery:['One tab every','Mỗi tab cách'],tabFixed:['Tabs per part (0 = auto)','Số tab mỗi chi tiết (0 = tự động)'],contourTool:['Contour tool','Dao contour'],
 hold:['Hold sheet','Giữ tấm'],screw:['Screws to subplate','Bắt vít xuống subplate'],vacuum:['Vacuum table','Bàn hút chân không'],removal:['Remove tabs','Cắt tab'],breakFile:['Break & file','Bẻ & giũa'],millFix:['Mill on fixture (Setup 2)','Phay trên đồ gá (Setup 2)'],
 parts:['Parts','Chi tiết'],curPart:['Current part','Chi tiết hiện tại'],placed:['placed','đã xếp'],screws:['screw holes','lỗ vít'],tabsN:['tabs','tab'],nestGen:['Make nest G-code','Tạo G-code cả tấm'],
 order:['Machining order','Thứ tự gia công'],tabSection:['Tab section & G-code','Mặt cắt tab & G-code'],tabCheck:['Tab strength check','Kiểm tra sức bền tab'],
 nestMode:['Mode','Chế độ'],flatMode:['Flat sheet (nest on plate)','Tấm phẳng (nest on plate)'],twoSide:['3D two-sided (tabs at parting line)','3D hai mặt (tab ở đường phân khuôn)'],
 bboxNote:['Nesting uses each part\'s bounding rectangle (true-shape nesting comes later).','Xếp theo hình chữ nhật bao quanh chi tiết (xếp theo đúng hình sẽ làm sau).'],
 sampleNote:['Sample parts are synthetic, not shop parts.','Chi tiết mẫu là chi tiết tổng hợp, không phải chi tiết của xưởng.'],
 minW:['Minimize','Thu nhỏ'],maxW:['Maximize','Phóng to'],surfRough:['3D roughing (Z-level)','Phay thô 3D (theo lớp Z)'],surfFinish:['3D parallel finish','Phay tinh 3D song song'],wrap:['4th axis wrap','Trục 4 – quấn biên'],rotRough:['4th axis rotary rough','Trục 4 – phay thô tròn xoay'],swarf:['5-axis draft wall (TCPC)','5 trục – vách nghiêng (TCPC)'],
 defs:['Program defaults','Mặc định lập trình'],stockAuto:['Auto stock','Phôi tự động'],sideA:['Stock per side','Dư mỗi bên'],grip:['Grip in jaws','Phần kẹp trong hàm'],safety:['Safety','An toàn'],roughMethod:['Profile/pocket roughing','Phay thô biên/hốc'],
 byContour:['Contour step-down','Contour từng lớp'],byAdaptive:['Adaptive','Adaptive'],roughDoc:['Rough DOC per pass','Ăn sâu thô mỗi lớp'],finLeave:['Leave for finish','Chừa cho tinh'],finFull:['Finish full depth in 1 pass','Tinh hết chiều sâu 1 lần'],drillCycle:['Drill cycle','Chu trình khoan'],pocketDepth:['Default pocket depth','Độ sâu hốc mặc định'],
 cycle:['Cycle','Chu trình'],dwell:['Dwell (s)','Dừng đáy (giây)'],rings:['Rough rings','Số vòng thô'],aAng:['A index °','A xoay °'],bAng:['B tilt °','B nghiêng °'],cAng:['C rotate °','C xoay °'],wcs:['Work offset','Gốc phôi'],
 wrapD:['Wrap diameter','Đường kính quấn'],d0:['Start Ø','Ø ban đầu'],d1:['Finish Ø','Ø hoàn thiện'],x0:['X start','X bắt đầu'],x1:['X end','X kết thúc'],tilt:['Tilt °','Góc nghiêng °'],
 rotary:['Rotary','Bàn xoay'],axisNote:['4th axis: A turns around X, Z0 on the rotary centerline. 5-axis: verify kinematics and work offsets on the machine — rotary moves are not shown in the simulator.','Trục 4: A xoay quanh X, Z0 ở tâm trục xoay. 5 trục: kiểm tra động học và gốc phôi trên máy — chuyển động trục xoay chưa hiện trong mô phỏng.'],
 model3d:['3D','3D'],view2d:['2D','2D'],exportStl:['Export STL','Xuất STL'],savePdf:['Save PDF','Lưu PDF'],pdfMaking:['Making PDF…','Đang tạo PDF…'],pdfFail:['PDF needs internet to load the renderer — try again online, or Save HTML.','Tạo PDF cần mạng để tải bộ dựng — thử lại khi có mạng, hoặc Lưu HTML.'],
 fromDrawing:['3D model built from the drawing (depths from operations).','Mô hình 3D dựng từ bản vẽ (độ sâu lấy từ nguyên công).'],fmts:['DXF · PDF · STL · STEP · photo','DXF · PDF · STL · STEP · ảnh'],pdfScale:['PDF scale','Tỉ lệ PDF'],
 pdfNote:['PDF: vector lines are read from page 1; dimensions, text and the title block are filtered out. Tap a feature to exclude it.','PDF: đọc nét vẽ ở trang 1; bỏ kích thước, chữ và khung tên. Chạm vào đặc trưng để loại bỏ.'],
 meshNote:['3D model: Z up, machined from the top in one setup. Pocket and hole depths come from the model.','Mô hình 3D: trục Z hướng lên, gia công từ mặt trên trong 1 lần gá. Độ sâu hốc và lỗ lấy từ mô hình.'],
 ignoredFaces:['lower faces outside pockets were ignored (side steps need a 2nd setup or manual ops)','mặt bậc ngoài hốc bị bỏ qua (bậc cạnh cần gá lần 2 hoặc thêm nguyên công tay)'],
 entry:['Entry','Cách vào dao'],helix:['Helical','Xoắn ốc'],rampE:['Ramp','Xuống dốc'],plungeE:['Plunge','Cắm thẳng'],
 lead:['Lead in','Vào dao'],leadOut:['Lead out','Ra dao'],leadArc:['Arc','Cung tròn'],leadLA:['Line + arc','Thẳng + cung'],leadT:['Tangent line','Thẳng tiếp tuyến'],leadLine:['Perpendicular line','Thẳng vuông góc'],leadNone:['None (on the line)','Không (cắt ngay trên đường)'],leadSame:['Same as lead in','Giống vào dao'],leadR:['Lead radius','Bán kính vào/ra'],leadL:['Lead line length','Dài đoạn thẳng'],overlap:['Overlap past start','Chồng lấn qua điểm đầu'],entryK:['Go down','Cách xuống dao'],entPl:['Plunge (straight down)','Cắm thẳng'],entRp:['Ramp along the lead','Ramp theo đường vào'],warnLead:['no room for a lead — tool goes straight down on the line (may leave a mark)','không đủ chỗ vào/ra dao — dao xuống thẳng trên đường (có thể để vết)'],
 corner:['Corner feed %','Feed ở góc %'],passes:['passes','lớp'],through:['through','xuyên'],
 saveFile:['Save file','Lưu file'],saveHtml:['Save HTML','Lưu HTML'],fileType:['File type','Loại file'],
 gcdHint:['.gcd runs G-code directly. .cam makes the ProtoTRAK convert it into conversational events, which you can then save on the control as .pt4 (SMX/KMX) or .pt10 (RMX). G-code on ProtoTRAK may need the Converters option.','.gcd chạy G-code trực tiếp. .cam để ProtoTRAK tự đổi sang chương trình hội thoại (conversational), rồi lưu trên máy thành .pt4 (SMX/KMX) hoặc .pt10 (RMX). Chạy G-code trên ProtoTRAK có thể cần mở khoá tuỳ chọn Converters.'],
 zipHint:['Saved as a .zip (the viewer only allows certain types) — tap it in Files to unzip, then copy the file to USB.','Lưu dạng .zip (trình xem chỉ cho phép vài loại file) — chạm vào file trong ứng dụng Tệp để giải nén rồi chép sang USB.'],
 noSave:['Saving is not available in this view — use Copy.','Không lưu được ở chế độ xem này — hãy dùng Sao chép.'],savedOk:['Saved','Đã lưu'],
 colorBy:['Color by','Tô màu theo'],byOp:['Operation','Nguyên công'],byTool:['Tool','Dao'],byDepth:['Depth','Độ sâu'],hd:['HD','Nét cao'],
 approx:['specs approximate — check your machine plate','thông số gần đúng — kiểm tra bảng máy'],
};
let LANG='vi';
const t=k=>{const v=TX[k];return v?(LANG==='vi'?v[1]:v[0]):k;};
const both=k=>{const v=TX[k];return v?v[0]+' / '+v[1]:k;};

/* ================= state ================= */
const TOOLS0=[
 {num:1,type:'face',desc:'2" Face mill 5 ins.',dia:2,flutes:5,mat:'carbide',coat:'none',loc:0.25,oal:3},
 {num:2,type:'flat',desc:'1/2 3FL end mill',dia:0.5,flutes:3,mat:'carbide',coat:'ZrN',loc:1.25,oal:3},
 {num:3,type:'flat',desc:'3/8 3FL end mill',dia:0.375,flutes:3,mat:'carbide',coat:'ZrN',loc:1,oal:2.5},
 {num:4,type:'flat',desc:'1/4 3FL end mill',dia:0.25,flutes:3,mat:'carbide',coat:'ZrN',loc:0.75,oal:2.5},
 {num:5,type:'flat',desc:'1/8 2FL end mill',dia:0.125,flutes:2,mat:'carbide',coat:'AlTiN',loc:0.5,oal:1.5},
 {num:6,type:'spot',desc:'1/2 90° spot drill',dia:0.5,flutes:2,mat:'carbide',coat:'TiAlN',tipAngle:90,loc:0.6,oal:2.5},
 {num:7,type:'drill',desc:'#7 (.201) drill',dia:0.201,flutes:2,mat:'hss',coat:'black',tipAngle:118,loc:2.4,oal:3.6},
 {num:8,type:'tap',desc:'1/4-20 spiral point tap',dia:0.25,flutes:3,mat:'hss',coat:'none',pitch:0.05,loc:1,oal:2.5},
 {num:9,type:'chamfer',desc:'1/2 90° chamfer mill',dia:0.5,flutes:4,mat:'carbide',coat:'AlTiN',tipAngle:90,tipDia:0.03,loc:0.25,oal:2.5},
 {num:10,type:'reamer',desc:'.2500 reamer',dia:0.25,flutes:6,mat:'carbide',coat:'none',loc:1,oal:3},
 {num:11,type:'boring',desc:'Boring bar .500 min',dia:0.5,flutes:1,mat:'carbide',coat:'TiN',loc:1.5,oal:4},
 {num:12,type:'cornerround',desc:'1/16 R corner rounder',dia:0.5,flutes:4,mat:'hss',coat:'TiN',cornerR:0.0625,tipDia:0.155,loc:0.3,oal:2.5},
 {num:13,type:'bull',desc:'3/8 bull nose .030R',dia:0.375,flutes:3,mat:'carbide',coat:'TiAlN',cornerR:0.03,loc:1,oal:2.5},
 {num:14,type:'ball',desc:'1/4 ball end mill',dia:0.25,flutes:2,mat:'carbide',coat:'AlTiN',loc:0.75,oal:2.5}
];
let uid=1;const nid=p=>p+(uid++)+Math.random().toString(36).slice(2,5);
const S={tab:'cam',units:'in',mat:'al6061',machine:'vf3ss',post:'haas',
 stock:{x:4.25,y:3.25,z:1.25,face:0.03,part:0.75},zero:'ll',
 fixture:{type:'vise',jawH:1.75,parH:1.5,parAuto:true,vise:6,notes:''},
 hdr:{name:'BRACKET',no:'P-1001',rev:'A',qty:1,prog:'',oper:'',cust:'',date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),notes:''},
 raw:null,geom:null,feats:[],ops:[],tools:TOOLS0.map(x=>({...x,id:nid('t')})),ref:null,dxfName:'',lineNums:false,toolStop:true};
const OPEN=new Set();let FOREP=null,PROG=null,GCODE='',WARN=[],SEGS=[],SEGS4=[],CT=0;const CS=()=>SIMSTATE.axis==='4'?SEGS4:SEGS;
try{document.body&&document.body.classList.toggle('gwrap',true);}catch(e){}
const UNDO={st:[],rd:[],last:null,busy:false,t:0};const UNSKIP=['tab','_projOpen','_delArm','nestSel','nestTapOn','nestMoveOn','setup'];
function undoNow(){clearTimeout(UNDO.t);try{const o={};for(const k in S)if(!UNSKIP.includes(k)&&!['ref','meshT','_hm','cylMap'].includes(k))o[k]=S[k];const j=JSON.stringify(o);if(j===UNDO.last)return;if(UNDO.last!=null){UNDO.st.push(UNDO.last);if(UNDO.st.length>40)UNDO.st.shift();UNDO.rd.length=0;}UNDO.last=j;undoBtns();}catch(e){}}
function undoSnap(){if(UNDO.busy)return;clearTimeout(UNDO.t);UNDO.t=setTimeout(()=>{try{const o={};for(const k in S)if(!UNSKIP.includes(k)&&!['ref','meshT','_hm','cylMap'].includes(k))o[k]=S[k];const j=JSON.stringify(o);if(j===UNDO.last)return;if(UNDO.last!=null){UNDO.st.push(UNDO.last);if(UNDO.st.length>40)UNDO.st.shift();UNDO.rd.length=0;}UNDO.last=j;undoBtns();}catch(e){}},350);}
function undoApply(j){UNDO.busy=true;try{const o=JSON.parse(j);for(const k of Object.keys(S))if(!UNSKIP.includes(k)&&!['ref','meshT','_hm','cylMap'].includes(k))delete S[k];Object.assign(S,o);UNDO.last=j;MODEL=null;S._hm=null;SIMSTATE.dirty=true;buildProgram();render();}finally{UNDO.busy=false;}undoBtns();}
function undo(){if(!UNDO.st.length){toast(LANG==='vi'?'Không còn gì để hoàn tác':'Nothing to undo');return;}UNDO.rd.push(UNDO.last);undoApply(UNDO.st.pop());toast(LANG==='vi'?'Đã hoàn tác':'Undone');}
function redo(){if(!UNDO.rd.length){toast(LANG==='vi'?'Không còn gì để làm lại':'Nothing to redo');return;}UNDO.st.push(UNDO.last);undoApply(UNDO.rd.pop());toast(LANG==='vi'?'Đã làm lại':'Redone');}
function undoBtns(){const u=document.getElementById('btnUndo'),r=document.getElementById('btnRedo');if(u)u.style.opacity=UNDO.st.length?1:0.35;if(r)r.style.opacity=UNDO.rd.length?1:0.35;}
function persist(){if(typeof CLOUD!=='undefined'&&CLOUD.auto&&CLOUD.ready){clearTimeout(persist._t);persist._t=setTimeout(()=>CLOUD.save(true),15000);}try{localStorage.setItem('trakcam',JSON.stringify({...S,ref:null,meshT:null,_hm:null,cylMap:null}));}catch(e){}undoSnap();}
function restore(){try{const j=JSON.parse(localStorage.getItem('trakcam')||'null');if(j&&j.tools){Object.assign(S,j);S.tab=S.tab||'program';try{document.body.classList.toggle('gwrap',S.gwrap!==false);}catch(e){}return true;}}catch(e){}return false;}

/* ================= units / format ================= */
const K=()=>S.units==='mm'?25.4:1;
const fl=(v,dp)=>{if(v==null||isNaN(v))return'';const k=K();dp=dp??(S.units==='mm'?3:4);return(+(v*k).toFixed(dp)).toString();};
const ulab=()=>S.units==='mm'?'mm':'in';
const flab=()=>S.units==='mm'?'mm/min':'in/min';
const ffd=v=>S.units==='mm'?Math.round(v*25.4):(+v).toFixed(1);
const mat=()=>C.MATERIALS.find(m=>m.id===S.mat)||C.MATERIALS[0];
const mach0=()=>C.MACHINES.find(m=>m.id===S.machine)||C.MACHINES[0];
const mach=()=>{const m=mach0(),o=(S.mo||{})[m.id];return o?{...m,...Object.fromEntries(Object.entries(o).filter(([k,v])=>typeof v==='number'?v>0:!!v))}:m;};
const toolById=id=>S.tools.find(x=>x.id===id);
const featById=id=>{if(id&&String(id).endsWith('~m')){const b=S.feats.find(f=>f.id===String(id).slice(0,-2));return b?mirrorFeat(b):undefined;}return S.feats.find(f=>f.id===id);};
const _MF=new Map();function mirrorFeat(f){const sr=stockRect(),c=sr[1]+sr[3],key=f.id+':'+c+':'+(f.loop?f.loop.length:0);if(_MF.has(key))return _MF.get(key);const m={...f,id:f.id+'~m',mirror:true};if(f.loop)m.loop=f.loop.map(p=>[p[0],c-p[1]]).reverse();if(f.holes)m.holes=f.holes.map(h=>({...h,y:h.y!=null?c-h.y:h.y,cy:h.cy!=null?c-h.cy:h.cy}));if(f.pts)m.pts=f.pts.map(p=>[p[0],c-p[1]]);if(f.cy!=null)m.cy=c-f.cy;_MF.set(key,m);return m;}
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),1800);}
async function copyText(s){try{await navigator.clipboard.writeText(s);toast(t('copied'));}catch(e){const ta=document.createElement('textarea');ta.value=s;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(t('copied'));}catch(_){}ta.remove();}}

/* ================= icons ================= */
const IC={
  solid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5"/></svg>',
  fusion:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18V6l8 4 8-4v12l-8 4z"/><path d="M12 10v12M4 6l8-4 8 4"/></svg>',
 program:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6M8 15l2-2-2-2M12 16h4"/></svg>',
 tools:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 2h6v7H9z"/><path d="M9 9h6v8l-3 5-3-5z"/><path d="M9 12l6 2M9 15l6 2"/></svg>',
 fixtures:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 20h20M4 20v-5h4V8h3v12M20 20v-5h-4V8h-3"/><path d="M11 10h2"/></svg>',
 sim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>',
 calc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v4M8 19h4"/></svg>',
 draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18M13 15v6M7 7h6M7 10h4"/></svg>',
 mat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 8l9-5 9 5-9 5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></svg>',
 learn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/></svg>',
 about:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
 settings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
 help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/></svg>',
 nest:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="16" rx="2"/><rect x="5" y="7" width="6" height="5" rx="1"/><rect x="13" y="7" width="6" height="10" rx="1"/><path d="M5 15h6v2H5z"/></svg>',
 setup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2h12v20H6z"/><path d="M9 7h6M9 11h6M9 15h3"/></svg>',
 up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 15 6-6 6 6"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
 del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
 reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4v16l10-8zM16 4h3v16h-3z"/></svg>',
 file:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
 img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg>',
 minus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
 fit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 18c4 0 4-12 8-12s4 12 8 12"/></svg>',
 save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V4H3v13h5"/></svg>',
 print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V3h12v6M6 18H3v-8h18v8h-3M6 14h12v7H6z"/></svg>',
};
const OPI={surfScallop:'<path d="M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 12m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0"/>',surfMorph:'<path d="M12 12c0-2 3-2 3 0s-4 4-6 0 3-7 8-3 1 12-7 10-8-10-2-14"/>',moulding:'<path d="M3 8h4a5 5 0 0 0 10 0h4M3 16h18"/>',rotFinish:'<ellipse cx="12" cy="12" rx="4" ry="8"/><path d="M6 6l12 4M6 10l12 4M6 14l12 4"/>',flow5:'<path d="M3 18c4-10 14-10 18 0"/><path d="M12 4l-3 7" stroke-width="3"/>',deburr5:'<path d="M4 20V9l5-5h11"/><path d="M13 3l-6 8" stroke-width="3"/>',rest:'<path d="M4 20V4h16"/><path d="M4 9a5 5 0 0 0 5-5" stroke-width="3"/>',vcarve:'<path d="M4 6l8 12 8-12"/>',flute:'<path d="M3 12c3-6 6 6 9 0s6 6 9 0"/>',surfWater:'<path d="M4 18c3-8 13-8 16 0M7 18c2-5 8-5 10 0"/>',surfRadial:'<path d="M12 12L4 6M12 12l8-6M12 12v8M12 12L4 17M12 12l8 5"/>',surfRough:'<path d="M4 18h16M4 14h16M6 10h12M9 6h6"/>',surfFinish:'<path d="M3 18c4-12 14-12 18 0"/>',wrap:'<ellipse cx="12" cy="12" rx="5" ry="8"/><path d="M7 9h10"/>',rotRough:'<ellipse cx="12" cy="12" rx="4" ry="8"/><path d="M3 12h18"/>',swarf:'<path d="M6 20 10 4M14 20l4-16"/>',face:'<path d="M3 8h18M3 12h18M3 16h18"/>',adaptive:'<path d="M12 12m-1 0a1 1 0 1 1 2 0 3 3 0 1 1-5 0 5 5 0 1 1 9 0 7 7 0 1 1-13 0"/>',pocket:'<rect x="4" y="5" width="16" height="14" rx="3"/><rect x="8" y="9" width="8" height="6" rx="1.5"/>',
 contour:'<path d="M5 19V8a3 3 0 0 1 3-3h11v14z"/><path d="M2 12h3" stroke-dasharray="2 2"/>',slot:'<rect x="3" y="9" width="18" height="6" rx="3"/>',spot:'<path d="M8 3h8v8l-4 8-4-8z"/>',drill:'<path d="M9 2h6v12l-3 6-3-6z"/><path d="M9 6l6 3M9 10l6 3"/>',
 tap:'<path d="M9 2h6v16l-3 4-3-4z"/><path d="M8 6h8M8 9h8M8 12h8M8 15h8"/>',ream:'<path d="M9 2h6v17l-1 2h-4l-1-2z"/><path d="M11 5v13M13 5v13"/>',bore:'<path d="M10 2h4v12h4l-2 4h-6z"/>',circ:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 8 8" stroke-width="3"/>',
 chamfer:'<path d="M4 20V10l6-6h10"/><path d="M4 10l6-6" stroke-width="3"/>',radius:'<path d="M4 20V12a8 8 0 0 1 8-8h8"/>'};
const opIcon=(ty,col,n)=>`<span class="opi" style="background:${col}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${OPI[ty]||''}</svg>${n?`<em>${n}</em>`:''}</span>`;
const OPCOL=['#2457d6','#ff6a13','#1c9b5f','#a347d1','#d93a3a','#0aa3b5','#c48a00','#5c6bc0','#e0457b','#3d8b37'];
const FEATCOL={profile:'#2457d6',pocket:'#7a4fd6',holes:'#1c9b5f',slot:'#ff6a13'};

/* ================= tool drawing ================= */
const COATS={none:['#5f656b','#e9ecef','#a2a8ae','#43484d'],hss:['#7f858b','#fafbfc','#c3c8cc','#565b60'],TiN:['#7b5d17','#ffe58f','#d0a43a','#563f0d'],TiAlN:['#383049','#a597cc','#5f5478','#241f30'],AlTiN:['#1b1d20','#8d939a','#3a3e43','#0e0f11'],ZrN:['#857850','#f6eccb','#c5b484','#5b5236'],black:['#17191b','#6d7278','#2f3236','#0b0c0d']};
/* ----- tool holders ----- */
const HOLDERS={
 er11:{en:'ER11 collet chuck',vi:'Bầu kẹp collet ER11',max:0.276,d:0.75,len:2.0,kind:'er',runout:0.0004,gauge:2.75,why:['Tiny tools to 7 mm: very slim nose for engraving, small drills and micro end mills.','Dao rất nhỏ tới 7 mm: đầu rất thon, dùng khắc chữ, mũi khoan nhỏ, dao phay micro.']},
 er16:{en:'ER16 collet chuck',vi:'Bầu kẹp collet ER16',max:0.394,d:1.1,len:2.2,runout:0.0004,gauge:2.75,kind:'er',why:['Small tools to 10 mm (3/8"). Slim nose reaches into tight spots; good runout with a quality collet.','Dao nhỏ tới 10 mm (3/8"). Đầu thon, vào được chỗ hẹp; độ đảo tốt nếu collet tốt.']},
 er32:{en:'ER32 collet chuck',vi:'Bầu kẹp collet ER32',max:0.787,d:1.97,len:2.4,runout:0.0004,gauge:2.75,kind:'er',why:['Most common shop holder: one chuck takes 1/8"–3/4" tools by changing the collet. Fine for drills, spot drills, small end mills.','Bầu kẹp phổ biến nhất: một bầu kẹp dao 1/8"–3/4" chỉ cần đổi collet. Dùng tốt cho mũi khoan, khoan mồi, dao phay nhỏ.']},
 er20:{en:'ER20 collet chuck',vi:'Bầu kẹp collet ER20',max:0.512,d:1.34,len:2.3,kind:'er',runout:0.0004,gauge:2.75,why:['Tools to 13 mm (1/2"): a good middle size, slimmer than ER32.','Dao tới 13 mm (1/2"): cỡ giữa, thon hơn ER32.']},
 er25:{en:'ER25 collet chuck',vi:'Bầu kẹp collet ER25',max:0.630,d:1.65,len:2.4,kind:'er',runout:0.0004,gauge:2.75,why:['Tools to 16 mm (5/8"); common on BT30 and small machines.','Dao tới 16 mm (5/8"); hay dùng trên máy côn BT30 và máy nhỏ.']},
 er40:{en:'ER40 collet chuck',vi:'Bầu kẹp collet ER40',max:1.024,d:2.48,len:2.6,runout:0.0004,gauge:3.15,kind:'er',why:['Bigger ER for tools up to 1". More grip than ER32, bulkier nose.','ER lớn cho dao tới 1". Kẹp chắc hơn ER32, đầu to hơn.']},
 shrink:{en:'Shrink-fit holder',vi:'Bầu kẹp co nhiệt (shrink fit)',max:1.0,d:1.2,len:3.2,runout:0.0001,gauge:3.5,kind:'shrink',why:['Heated, then shrinks onto the shank: best runout (<.0001") and very slim — great for finishing, 3D and high RPM. Needs a shrink machine.','Nung nóng rồi co lại ôm cán dao: độ đảo tốt nhất (<.0001") và rất thon — tốt cho phay tinh, 3D và RPM cao. Cần máy co nhiệt.']},
 hydraulic:{en:'Hydraulic chuck',vi:'Bầu kẹp thủy lực',max:1.25,d:1.8,len:3.1,runout:0.0001,gauge:3.15,kind:'mill',why:['Oil pressure grips the shank: excellent runout and damping, quick tool changes with a hex key. Great for finishing and reaming.','Áp lực dầu kẹp cán dao: độ đảo rất tốt và giảm rung, thay dao nhanh bằng lục giác. Tốt cho phay tinh và doa.']},
 milling:{en:'Milling chuck (power chuck)',vi:'Bầu kẹp phay lực (milling chuck)',max:1.25,d:2.6,len:3.4,runout:0.0002,gauge:3.35,kind:'mill',why:['Very high clamping force: heavy roughing and adaptive with big end mills without the tool pulling out.','Lực kẹp rất lớn: phá thô nặng và adaptive với dao lớn mà dao không bị tuột.']},
 weldon:{en:'Side-lock / Weldon holder',vi:'Bầu kẹp vít cạnh (Weldon)',max:1.25,d:1.9,len:2.6,runout:0.0003,gauge:2.5,kind:'weldon',why:['A set screw on the shank flat: the tool can never pull out. Simple and cheap; runout is not as good as shrink or hydraulic.','Vít bắt vào mặt phẳng cán dao: dao không thể tuột. Đơn giản, rẻ; độ đảo không bằng co nhiệt hay thủy lực.']},
 drill:{en:'Drill chuck (keyless / Jacobs)',vi:'Bầu khoan (Jacobs / tự siết)',max:0.5,d:1.9,len:3.4,runout:0.002,gauge:4.25,kind:'drill',why:['Takes any straight-shank drill 0–1/2" fast. Fine for drilling, not for side milling (low grip, more runout).','Kẹp nhanh mọi mũi khoan chuôi thẳng 0–1/2". Dùng để khoan, không dùng phay ngang (kẹp yếu, đảo nhiều).']},
 tapfloat:{en:'Floating / tension-compression tap holder',vi:'Bầu taro tự lựa (kéo–nén)',max:0.56,d:1.5,len:3.6,runout:0.002,gauge:3.5,kind:'tap',why:['A spring lets the tap float in and out: needed when the spindle cannot rigid tap (knee mills, older controls). Prevents broken taps.','Lò xo cho mũi taro co giãn: cần khi máy không taro cứng được (máy phay đứng, bộ điều khiển cũ). Tránh gãy taro.']},
 rigidtap:{en:'Rigid tap holder (synchro / ER tap collet)',vi:'Bầu taro cứng (synchro / collet taro ER)',max:0.75,d:1.6,len:2.8,runout:0.0005,gauge:2.75,kind:'er',why:['For machines with rigid tapping (Haas G84): the spindle syncs RPM and feed. Square-drive collet stops the tap slipping.','Cho máy taro cứng (Haas G84): trục chính đồng bộ RPM và feed. Collet có vuông chặn để mũi taro không trượt.']},
 shell:{en:'Shell mill arbor',vi:'Cán dao phay mặt (arbor)',max:3,d:1.5,len:1.6,runout:0.0003,gauge:1.75,kind:'shell',why:['Holds face mills and shell mills on a pilot with drive keys and a center bolt.','Gá dao phay mặt trên chốt định tâm, có then dẫn và bu-lông giữa.']},
 boring:{en:'Boring head',vi:'Đầu móc lỗ (boring head)',max:1,d:2.8,len:3.2,runout:0.0005,gauge:4.0,kind:'boring',why:['Adjustable slide moves the bar by .0005" steps to bore exact sizes.','Bàn trượt chỉnh được từng .0005" để móc lỗ đúng kích thước.']},
 r8:{en:'R8 collet (direct)',vi:'Collet R8 (gắn thẳng trục chính)',max:0.75,d:0.95,len:0.6,runout:0.0005,gauge:0,kind:'r8',why:['Standard on ProtoTRAK knee/bed mills: the tool goes straight in the spindle — shortest and most rigid, but tool changes need the drawbar.','Chuẩn trên máy ProtoTRAK đứng/giường: dao lắp thẳng vào trục chính — ngắn và cứng nhất, nhưng thay dao phải mở ty kéo.']},
};
function mTaper(){const ov=((S.mo||{})[mach0().id]||{}).taper;if(ov)return ov;const t=(mach().taper||'R8');return t==='40'?(mach().id.startsWith('vf')||mach().id.startsWith('umc')?'CAT40':'CAT40'):t.includes('HSK')?'HSK-A63':t.includes('SK40')?'SK40':t;}
function defHolder(tl){const ty=tl.type,d=tl.dia||0.25,r8=mTaper()==='R8',mc=mach();
 if(ty==='face')return'shell';if(ty==='boring')return'boring';if(ty==='tap')return mc.type==='knee'?'tapfloat':'rigidtap';
 if(ty==='drill')return d<=0.5&&r8?'drill':'er32';if(['spot','chamfer','reamer','cornerround'].includes(ty))return d<=0.394?'er16':'er32';
 if(ty==='ball')return'shrink';if(d>=0.5)return r8?'er32':'milling';return d<=0.25?'er16':'er32';}
const holderOf=tl=>HOLDERS[tl.holder]?tl.holder:defHolder(tl);
let TDEP={};
const stickOf=tl=>{if(tl.stick>0)return tl.stick;const base=tl.type==='face'?Math.max(0.7,(tl.loc||0.25)+0.45):+(Math.min(tl.oal||3,(tl.loc||1)+Math.max(0.2,(tl.dia||0.25)*0.5))).toFixed(3);const need=TDEP[tl.id]||0;return need>base?+Math.min(need,Math.max(base,(tl.oal||need+1)-0.5)).toFixed(3):base;};
const holderName=tl=>{const h=HOLDERS[holderOf(tl)];const tp=mTaper();return(h.kind==='r8'?'':tp+' ')+(LANG==='vi'?h.vi:h.en);};
function holderSVGpart(tl,yNose,sd,id){const h=HOLDERS[holderOf(tl)],tp=mTaper(),D=h.d,L=h.len,y1=yNose-L;let s='';const G=`url(#${id}h)`,G2=`url(#${id}k)`;
 const defs=`<linearGradient id="${id}h" x1="0" x2="1"><stop offset="0" stop-color="#3a3f45"/><stop offset=".3" stop-color="#dfe3e7"/><stop offset=".6" stop-color="#9aa1a8"/><stop offset="1" stop-color="#2b2f34"/></linearGradient><linearGradient id="${id}k" x1="0" x2="1"><stop offset="0" stop-color="#23272c"/><stop offset=".35" stop-color="#8d969f"/><stop offset=".62" stop-color="#4a5159"/><stop offset="1" stop-color="#1b1e22"/></linearGradient>`;
 const R=(x,y,w,hh,f,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx||0}" fill="${f}" stroke="#000" stroke-opacity=".3" stroke-width="${D*0.012}"/>`;
 switch(h.kind){
  case'er':s+=R(-D/2,y1,D,L*0.62,G,D*0.04);s+=`<path d="M${-D*0.56} ${y1+L*0.62}H${D*0.56}L${D*0.48} ${yNose}H${-D*0.48}Z" fill="${G}" stroke="#000" stroke-opacity=".3" stroke-width="${D*0.012}"/>`;for(let k=-2;k<=2;k++)s+=`<rect x="${k*D*0.18-D*0.03}" y="${y1+L*0.66}" width="${D*0.06}" height="${L*0.3}" fill="#000" opacity=".22"/>`;break;
  case'shrink':s+=`<path d="M${-D/2} ${y1}H${D/2}V${y1+L*0.35}L${sd/2+0.09} ${yNose}H${-sd/2-0.09}L${-D/2} ${y1+L*0.35}Z" fill="${G}" stroke="#000" stroke-opacity=".3" stroke-width="${D*0.012}"/>`;break;
  case'mill':s+=R(-D/2,y1,D,L*0.8,G,D*0.05)+R(-D*0.4,y1+L*0.8,D*0.8,L*0.2,G);s+=`<rect x="${-D/2}" y="${y1+L*0.3}" width="${D}" height="${L*0.06}" fill="#000" opacity=".25"/>`;break;
  case'weldon':s+=R(-D/2,y1,D,L,G,D*0.04)+`<rect x="${D/2-0.02}" y="${y1+L*0.55}" width="${D*0.14}" height="${L*0.16}" fill="#2b2f34"/>`;break;
  case'drill':s+=R(-D*0.3,y1,D*0.6,L*0.25,G)+`<path d="M${-D/2} ${y1+L*0.25}H${D/2}V${y1+L*0.75}L${D*0.22} ${yNose}H${-D*0.22}L${-D/2} ${y1+L*0.75}Z" fill="${G}" stroke="#000" stroke-opacity=".3" stroke-width="${D*0.012}"/>`;for(let k=0;k<6;k++)s+=`<path d="M${-D/2} ${y1+L*0.3+k*L*0.07}H${D/2}" stroke="#000" stroke-opacity=".2" stroke-width="${D*0.02}"/>`;break;
  case'tap':s+=R(-D/2,y1,D,L*0.45,G,D*0.05)+R(-D*0.36,y1+L*0.45,D*0.72,L*0.55,G);for(let k=0;k<5;k++)s+=`<path d="M${-D*0.36} ${y1+L*0.5+k*L*0.09}L${D*0.36} ${y1+L*0.54+k*L*0.09}" stroke="#ff6a13" stroke-width="${D*0.03}"/>`;break;
  case'shell':s+=R(-D/2,y1,D,L,G);break;
  case'boring':s+=R(-D/2,y1,D,L*0.7,G,D*0.05)+R(-D*0.3,y1+L*0.7,D*0.75,L*0.3,G)+`<path d="M${-D*0.4} ${y1+L*0.35}h${D*0.8}" stroke="#ff6a13" stroke-width="${D*0.03}"/>`;break;
  case'r8':s+=`<path d="M${-sd/2-0.12} ${y1}H${sd/2+0.12}L${sd/2+0.07} ${yNose}H${-sd/2-0.07}Z" fill="${G}" stroke="#000" stroke-opacity=".3" stroke-width="0.01"/>`;break;}
 // taper / flange
 let top=y1;if(tp==='R8'&&h.kind!=='r8'){s=`<rect x="-0.475" y="${y1-3.2}" width="0.95" height="3.2" rx="0.04" fill="${G}" stroke="#000" stroke-opacity=".3" stroke-width="0.012"/><rect x="-0.5" y="${y1-0.35}" width="1" height="0.35" fill="#000" opacity=".18"/>`+s;top=y1-3.2;}else if(h.kind!=='r8'){if(tp==='HSK-A63'){s=R(-1.24,y1-0.45,2.48,0.45,G2,0.05)+`<path d="M-0.95 ${y1-0.45}H0.95L0.8 ${y1-1.25}H-0.8Z" fill="${G2}"/>`+s;top=y1-1.25;}
  else{const fd=tp==='BT30'?1.81:2.5;s=R(-fd/2,y1-0.62,fd,0.62,G2,0.04)+`<path d="M${-fd/2} ${y1-0.31}h${fd}" stroke="#ff7a1a" stroke-width="0.09"/><path d="M-0.875 ${y1-0.62}H0.875L0.5 ${y1-2.4}H-0.5Z" fill="${G2}"/><rect x="-0.27" y="${y1-2.75}" width="0.54" height="0.36" fill="${G2}"/>`+s;top=y1-2.75;}}
 else{s=`<rect x="${-sd/2-0.12}" y="${y1-2.2}" width="${sd+0.24}" height="2.2" fill="${G}" opacity=".85"/>`+s;top=y1-2.2;}
 return{svg:s,defs,top,w:Math.max(D,tp==='HSK-A63'?2.48:(h.kind==='r8'||tp==='R8')?0:2.5)};}
let gid=0;
function toolSVG(tl,o){
 o=o||{};const d=Math.max(tl.dia||0.25,0.02),ty=tl.type,loc=tl.loc||d*2.5,oal=Math.max(tl.oal||loc+d*2,loc+0.3);
 let sd=ty==='face'?0.75:ty==='boring'?0.75:ty==='cornerround'?Math.max(d,(tl.tipDia||0.1)+2*(tl.cornerR||0.06)):ty==='tap'?d*0.82:Math.min(d,0.75);
 if(d<0.75&&['flat','ball','bull','drill','reamer','spot','chamfer'].includes(ty))sd=d;
 const id='g'+(gid++);const cc=COATS[tl.coat==='none'&&tl.mat==='hss'?'hss':(tl.coat||'none')]||COATS.none;const sh=COATS[tl.mat==='hss'?'hss':'none'];
 const W=Math.max(d,sd)*1.3,vbw=Math.max(W,oal*0.42),vbh=oal*1.08+(o.dims?oal*0.14:0);
 const grad=(gidn,c)=>`<linearGradient id="${gidn}" x1="0" x2="1"><stop offset="0" stop-color="${c[3]}"/><stop offset=".28" stop-color="${c[1]}"/><stop offset=".55" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient>`;
 let defs=grad(id+'s',sh)+grad(id+'b',cc),body='',top=oal*0.04;const y0=top,yb=top+oal;// tip at yb
 const fl0=yb-loc;const r=d/2;
 const shank=(w,y1,y2)=>`<rect x="${-w/2}" y="${y1}" width="${w}" height="${y2-y1}" rx="${w*0.04}" fill="url(#${id}s)"/>`;
 const helix=(clip,w,y1,y2,ang,col,n)=>{let s='';const step=(y2-y1)/Math.max(2,n);for(let y=y1-w*2;y<y2+w;y+=step)s+=`<path d="M${-w/2} ${y}L${w/2} ${y+w*Math.tan(ang)}" stroke="${col}" stroke-width="${w*0.09}" opacity=".55"/>`;return`<g clip-path="url(#${clip})">${s}</g>`;};
 let outline='';
 if(ty==='face'){const bh=Math.min(0.7,loc+0.45);body+=shank(sd,y0,yb-bh);outline=`M${-r} ${yb-bh}H${r}V${yb}H${-r}Z`;
  body+=`<path d="${outline}" fill="url(#${id}s)"/>`;const n=Math.min(tl.flutes||5,7);for(let i=0;i<n;i++){const x=-r+d*(i+0.5)/n;body+=`<path d="M${x-d*0.05} ${yb-0.18}h${d*0.1}l${-d*0.02} 0.18h${-d*0.07}z" fill="url(#${id}b)" stroke="#000" stroke-opacity=".25" stroke-width="${d*0.005}"/>`;}
  body+=`<rect x="${-r}" y="${yb-bh}" width="${d}" height="${bh*0.12}" fill="#000" opacity=".12"/>`;}
 else if(ty==='probe'){const br=r,body=[0.85,0.87,0.9];G.sphere(x,y,z+br,br,[0.75,0.08,0.12],20);G.rev([x,y,0],'z',[[z+br*1.6,0],[z+br*1.6,0.04],[z+1.2,0.04]],[0.15,0.15,0.17],16,0);G.rev([x,y,0],'z',[[z+1.2,0.3],[z+1.3,0.4],[z+stick,0.4]],body,40,3);G.rev([x,y,0],'z',[[z+stick-0.5,0.41],[z+stick-0.35,0.41]],[0.2,0.6,0.3],40,0);return z+stick;}
 else if(ty==='keyseat'){const w=Math.max(0.03,tl.loc||0.0625),sh=(tl.shank||0.25)/2;G.rev([x,y,0],'z',[[z,0],[z,r],[z+w,r],[z+w,sh*0.8]],col,48,0);for(let k=0;k<(tl.flutes||6);k++){const a=k/(tl.flutes||6)*Math.PI*2;G.box(x+Math.cos(a)*r*0.92-0.02,y+Math.sin(a)*r*0.92-0.02,z,x+Math.cos(a)*r*0.92+0.02,y+Math.sin(a)*r*0.92+0.02,z+w,[0.15,0.16,0.18]);}G.rev([x,y,0],'z',[[z+w,sh*0.8],[z+stick*0.6,sh*0.8],[z+stick*0.65,sh],[z+stick,sh]],shank,32,0);return z+stick;}
 else if(ty==='threadmill'){const p_=tl.pitch||0.05,ht=Math.min(loc,p_*1.2);G.rev([x,y,0],'z',[[z,0],[z,r*0.55],[z+ht*0.5,r],[z+ht,r*0.55]],col,40,0);G.flutes(x,y,z+ht,z+loc,r*0.5,n,0,col,0.2);zt=z+loc;G.rev([x,y,0],'z',[[z+loc,r*0.5],[z+loc+0.05,rs*0.9],[z+stick,rs]],shank,36,0);return z+stick;}
 else if(ty==='boring'){const bar=d*0.55;body+=shank(sd,y0,fl0);body+=`<rect x="${-bar/2}" y="${fl0}" width="${bar}" height="${loc}" fill="url(#${id}s)"/>`;body+=`<path d="M${bar/2-0.02} ${yb-0.12}L${r} ${yb-0.06}L${bar/2-0.02} ${yb}Z" fill="url(#${id}b)" stroke="#000" stroke-opacity=".3" stroke-width=".005"/>`;}
 else{
  let tipLen=0;if(['drill','spot','center'].includes(ty))tipLen=r/Math.tan((tl.tipAngle||(ty==='drill'?118:90))/2*Math.PI/180);
  if(ty==='chamfer')tipLen=(r-(tl.tipDia||0)/2)/Math.tan((tl.tipAngle||90)/2*Math.PI/180);
  const cr=ty==='bull'?Math.min(tl.cornerR||0.03,r*0.9):ty==='ball'?r:0;
  body+=shank(sd,y0,fl0+0.001);
  if(ty==='cornerround'){const tr=(tl.tipDia||0.15)/2,R=Math.min(tl.cornerR||0.0625,0.5),big=tr+R,yy=yb-R;
   outline=`M${-sd/2} ${fl0}H${sd/2}V${yy-0.05}H${big}V${yy}A${R} ${R} 0 0 0 ${tr} ${yb}H${-tr}A${R} ${R} 0 0 0 ${-big} ${yy}V${yy-0.05}H${-sd/2}Z`;}
  else if(cr>0){outline=`M${-r} ${fl0}H${r}V${yb-cr}A${cr} ${cr} 0 0 1 ${r-cr} ${yb}H${-r+cr}A${cr} ${cr} 0 0 1 ${-r} ${yb-cr}Z`;}
  else if(tipLen>0){const tr=ty==='chamfer'?(tl.tipDia||0)/2:0;const yc=yb-tipLen;outline=`M${-r} ${fl0}H${r}V${yc}L${tr} ${yb}H${-tr}L${-r} ${yc}Z`;}
  else if(ty==='tap'){let s=`M${-r} ${fl0}H${r}`;const p=Math.max(tl.pitch||0.05,0.01);let y=fl0+p;const ch=p*3;while(y<yb-0.0001){const rr=y>yb-ch?r-(y-(yb-ch))*0.4:r;s+=`L${rr} ${y-p/2}L${rr-p*0.55} ${y}`;y+=p;}s+=`L${r*0.6} ${yb}H${-r*0.6}`;let y2=yb;const left=[];y=fl0+p;while(y<yb-0.0001){const rr=y>yb-ch?r-(y-(yb-ch))*0.4:r;left.push(`L${-rr+p*0.55} ${y}L${-rr} ${y-p/2}`);y+=p;}s+=left.reverse().join('')+'Z';outline=s;}
  else if(ty==='reamer'){outline=`M${-r} ${fl0}H${r}V${yb-d*0.06}L${r-d*0.06} ${yb}H${-r+d*0.06}L${-r} ${yb-d*0.06}Z`;}
  else outline=`M${-r} ${fl0}H${r}V${yb}H${-r}Z`;
  defs+=`<clipPath id="${id}c"><path d="${outline}"/></clipPath>`;
  body+=`<path d="${outline}" fill="url(#${id}b)"/>`;
  const n=Math.round(loc/(d*0.45))+2;
  if(ty==='reamer'||ty==='tap')for(let i=1;i<(ty==='tap'?3:4);i++){const x=-r+d*i/(ty==='tap'?3:4);body+=`<rect x="${x-d*0.03}" y="${fl0}" width="${d*0.06}" height="${loc}" fill="#000" opacity=".28" clip-path="url(#${id}c)"/>`;}
  else if(ty!=='cornerround')body+=helix(id+'c',d,fl0,yb,ty==='drill'?0.5:0.62,'#000',n);
  body+=`<path d="${outline}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${d*0.012}"/>`;
 }
 let dims='';
 if(o.dims){const fs=oal*0.055,yy=yb+oal*0.05,c='currentColor';
  dims=`<g fill="${c}" stroke="${c}" stroke-width="${oal*0.004}" font-family="Barlow,system-ui,sans-serif" font-weight="600">
  <path d="M${-r} ${yy}h${d}M${-r} ${yy-fs*0.3}v${fs*0.6}M${r} ${yy-fs*0.3}v${fs*0.6}"/>
  <text x="0" y="${yy+fs*1.15}" font-size="${fs}" stroke="none" text-anchor="middle">Ø${fl(d)}</text>
  <path d="M${W/2+0.04} ${fl0}v${loc}M${W/2} ${fl0}h0.08M${W/2} ${yb}h0.08"/>
  <text x="${W/2+0.07}" y="${fl0+loc/2}" font-size="${fs*0.85}" stroke="none">LOC ${fl(loc,3)}</text></g>`;}
 const lab=o.label?`<title>${esc(tl.desc)}</title>`:'';
 if(o.holder){const hp=holderSVGpart(tl,yb-stickOf(tl),sd,id);const ytop=Math.min(0,hp.top-0.05),w=Math.max(vbw,hp.w*1.08);defs+=hp.defs;
  return`<svg viewBox="${-w/2} ${ytop} ${w} ${vbh-ytop}" preserveAspectRatio="xMidYMid meet" role="img">${lab}<defs>${defs}</defs>${body}${hp.svg}${dims}</svg>`;}
 return`<svg viewBox="${-vbw/2} 0 ${vbw} ${vbh}" preserveAspectRatio="xMidYMid meet" role="img">${lab}<defs>${defs}</defs><ellipse cx="0" cy="${yb+oal*0.012}" rx="${Math.max(d,sd)*0.55}" ry="${oal*0.012}" fill="#000" opacity=".12"/>${body}${dims}</svg>`;
}

/* ================= fixture drawing ================= */
function deepestCut(){let z=0;for(const o of S.ops)if(o.on&&o.zBot<z)z=o.zBot;return z;}
function fixtureSVG(type,small){
 const st=S.stock,fx=S.fixture,sx=st.y,sz=st.z;const jaw=fx.jawH,par=fx.parH,so=sz-(jaw-par),deep=-deepestCut();
 const W=Math.max(sx+3.2,7),H=jaw+2.8,ox=W/2;const base=H-0.5;
 const steel='#7c8389',steel2='#a8afb5',dk='#4c5258',blue='#2457d6';
 let s=`<defs><linearGradient id="fxm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c5cbd0"/><stop offset="1" stop-color="#7d848a"/></linearGradient><linearGradient id="fxs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b83ea"/><stop offset="1" stop-color="#1e46b4"/></linearGradient><pattern id="fxh" width=".18" height=".18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v.18" stroke="#000" stroke-opacity=".15" stroke-width=".04"/></pattern></defs>`;
 s+=`<rect x="0" y="${base}" width="${W}" height="0.5" fill="#5a6066"/><rect x="0" y="${base}" width="${W}" height="0.07" fill="#9aa1a7"/>`;
 const stockTop=base-(type==='clamps'||type==='plate'?0.9+sz:jaw+so),stockY=stockTop;
 const sxL=ox-sx/2;
 if(type==='vise'||type==='softjaw'){
  const bh=0.9,jt=base-bh-jaw;
  s+=`<rect x="${sxL-2.2}" y="${base-bh}" width="${sx+4.4}" height="${bh}" rx=".06" fill="url(#fxm)"/>`;
  const jc=type==='softjaw'?'#d6dadd':'url(#fxm)';
  s+=`<rect x="${sxL-1.4}" y="${jt}" width="1.4" height="${jaw}" fill="${jc}" stroke="${dk}" stroke-width=".02"/><rect x="${sxL+sx}" y="${jt}" width="1.4" height="${jaw}" fill="${jc}" stroke="${dk}" stroke-width=".02"/>`;
  if(type==='softjaw')s+=`<path d="M${sxL-0.12} ${jt}v${so>0?0.25:0}h0.12M${sxL+sx+0.12} ${jt}v0.25h-0.12" stroke="${dk}" stroke-width=".03" fill="none"/>`;
  if(par>0)s+=`<rect x="${sxL+0.05}" y="${base-bh-par}" width="${Math.min(0.35,sx/4)}" height="${par}" fill="${steel2}" stroke="${dk}" stroke-width=".015"/><rect x="${sxL+sx-0.05-Math.min(0.35,sx/4)}" y="${base-bh-par}" width="${Math.min(0.35,sx/4)}" height="${par}" fill="${steel2}" stroke="${dk}" stroke-width=".015"/>`;
  s+=`<rect x="${sxL}" y="${base-bh-par-sz}" width="${sx}" height="${sz}" fill="url(#fxs)" stroke="#16337f" stroke-width=".02"/>`;
  s+=`<rect x="${sxL+sx+1.4}" y="${base-bh-0.35}" width="0.5" height="0.3" fill="${steel}"/><rect x="${sxL+sx+1.9}" y="${base-bh-0.27}" width="1.2" height="0.14" rx=".07" fill="${dk}"/>`;
 }else if(type==='clamps'||type==='plate'){
  const riser=0.9;if(type==='plate')s+=`<rect x="0.2" y="${base-0.75}" width="${W-0.4}" height="0.75" fill="url(#fxm)"/>`;
  s+=`<rect x="${sxL+0.2}" y="${base-riser}" width="0.5" height="${riser-(type==='plate'?0.75:0)}" fill="${steel2}"/><rect x="${sxL+sx-0.7}" y="${base-riser}" width="0.5" height="${riser-(type==='plate'?0.75:0)}" fill="${steel2}"/>`;
  s+=`<rect x="${sxL}" y="${base-riser-sz}" width="${sx}" height="${sz}" fill="url(#fxs)" stroke="#16337f" stroke-width=".02"/>`;
  const ct=base-riser-sz;
  if(type==='clamps'){[[sxL-1.6,1],[sxL+sx+1.6,-1]].forEach(([x,dir])=>{s+=`<rect x="${x-0.25}" y="${ct-0.05}" width="0.5" height="${riser+sz+0.05}" fill="${steel}"/><path d="M${x-dir*0.9} ${ct-0.28}L${x+dir*1.35} ${ct-0.28}L${x+dir*1.35} ${ct}L${x-dir*0.9} ${ct-0.05}Z" fill="${dk}"/><rect x="${x-0.06}" y="${ct-0.9}" width="0.12" height="${riser+sz+0.9}" fill="#9aa1a7"/><rect x="${x-0.2}" y="${ct-0.55}" width="0.4" height="0.24" fill="#cfd4d8" stroke="${dk}" stroke-width=".02"/>`;});}
  else{[sxL-0.25,sxL+sx+0.05].forEach(x=>{s+=`<rect x="${x}" y="${ct-0.08}" width="0.2" height="0.75" fill="#cfd4d8" stroke="${dk}" stroke-width=".02"/>`;});s+=`<circle cx="${sxL+sx/2}" cy="${ct+sz/2}" r=".09" fill="#cfd4d8" stroke="${dk}" stroke-width=".02"/>`;}
 }else if(type==='collet'){
  const b=Math.max(sx,sz)+1.4,cy=base-b/2;s+=`<rect x="${ox-b/2}" y="${base-b}" width="${b}" height="${b}" fill="url(#fxm)" stroke="${dk}" stroke-width=".02"/><circle cx="${ox}" cy="${cy}" r="${Math.max(sx,sz)/2+0.3}" fill="${steel}"/><circle cx="${ox}" cy="${cy}" r="${Math.max(sx,sz)/2}" fill="url(#fxs)" stroke="#16337f" stroke-width=".02"/>`;
 }else if(type==='angle'){
  s+=`<path d="M${sxL-1.2} ${base}V${base-sz-2.2}h0.6V${base-0.6}H${sxL+sx+2}V${base}Z" fill="url(#fxm)" stroke="${dk}" stroke-width=".02"/><rect x="${sxL-0.6}" y="${base-0.6-sx}" width="${sz}" height="${sx}" fill="url(#fxs)" stroke="#16337f" stroke-width=".02"/>`;
 }
 // z0 line + deepest
 let zTop=type==='vise'||type==='softjaw'?base-0.9-par-sz+st.face:type==='clamps'||type==='plate'?base-0.9-sz+st.face:null;
 if(zTop!=null&&!small){const xs=1e-3;s+=`<path d="M0.1 ${zTop}H${W-0.1}" stroke="${'#1c9b5f'}" stroke-width=".025" stroke-dasharray=".12 .08"/><text x="0.15" y="${zTop-0.08}" font-size=".24" fill="#1c9b5f" font-weight="700">Z0</text>`;
  if(deep>0)s+=`<path d="M${sxL-0.5} ${zTop+deep}H${sxL+sx+0.5}" stroke="#ff6a13" stroke-width=".03" stroke-dasharray=".1 .06"/><text x="${sxL+sx+0.55}" y="${zTop+deep+0.08}" font-size=".22" fill="#ff6a13" font-weight="700">Z${fl(-deep,3)}</text>`;}
 return`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" font-family="Barlow,system-ui,sans-serif">${s}</svg>`;
}
function fixtureCheck(){const st=S.stock,fx=S.fixture;if(!['vise','softjaw'].includes(fx.type))return null;const so=st.z-(fx.jawH-fx.parH),deep=-deepestCut()+st.face;const grip=st.z-so;return{so,deep,bad:deep>so-0.005,low:grip<0.125};}

/* ================= part drawing (svg, program coords) ================= */
function partSVG(o){
 o=o||{};if(!S.geom)return'';const sr=stockRect(),pad=Math.max(sr[2]-sr[0],sr[3]-sr[1])*0.12;const x0=sr[0]-pad,y0=sr[1]-pad,w=sr[2]-sr[0]+2*pad,h=sr[3]-sr[1]+2*pad;const sw=w/300;
 const P=p=>p.map((q,i)=>(i?'L':'M')+q[0].toFixed(4)+' '+(-q[1]).toFixed(4)).join('')+'Z';
 let s=`<rect x="${sr[0]}" y="${-sr[3]}" width="${sr[2]-sr[0]}" height="${sr[3]-sr[1]}" fill="#e9edf2" stroke="#9aa3ab" stroke-width="${sw}" stroke-dasharray="${sw*6} ${sw*4}"/>`;
 for(const f of S.feats){if(f.kind==='profile')s+=`<path d="${P(f.loop)}" fill="#2457d6" fill-opacity=".16" stroke="#2457d6" stroke-width="${sw*1.6}"/>`;}
 for(const f of S.feats){if(f.kind==='pocket'){s+=`<path d="${P(f.loop)}${(f.islands||[]).map(P).join('')}" fill="#fff" fill-rule="evenodd" stroke="#4b2bb0" stroke-width="${sw*1.4}"/>`;}
  if(f.kind==='holes')for(const p of f.pts)s+=`<circle cx="${p[0]}" cy="${-p[1]}" r="${f.dia/2}" fill="#fff" stroke="#1c9b5f" stroke-width="${sw*1.4}"/>`;
  if(f.kind==='slot')s+=`<path d="${f.path.map((q,i)=>(i?'L':'M')+q[0]+' '+(-q[1])).join('')}" fill="none" stroke="#ff6a13" stroke-width="${sw*1.6}"/>`;}
 const zr=w*0.03;s+=`<g><circle r="${zr}" fill="#fff" stroke="#111" stroke-width="${sw*1.2}"/><path d="M0 0V${-zr}A${zr} ${zr} 0 0 1 ${zr} 0ZM0 0V${zr}A${zr} ${zr} 0 0 1 ${-zr} 0Z" fill="#111"/><path d="M0 0H${zr*3.2}M0 0V${-zr*3.2}" stroke="#d93a3a" stroke-width="${sw*1.6}"/><text x="${zr*3.3}" y="${zr*0.4}" font-size="${zr*1.2}" fill="#d93a3a" font-weight="700">X</text><text x="${-zr*0.4}" y="${-zr*3.4}" font-size="${zr*1.2}" fill="#d93a3a" font-weight="700">Y</text></g>`;
 const fs=w*0.035;s+=`<text x="${(sr[0]+sr[2])/2}" y="${-sr[1]+fs*1.4}" font-size="${fs}" text-anchor="middle" fill="#333">${fl(sr[2]-sr[0],3)} × ${fl(sr[3]-sr[1],3)} ${ulab()}</text>`;
 return`<svg viewBox="${x0} ${-y0-h} ${w} ${h}" font-family="Barlow,system-ui,sans-serif" style="width:100%;height:auto;max-height:${o.mh||360}px">${s}</svg>`;
}

/* ================= geometry ================= */
function demoDXF(){
 const tq=Math.tan(Math.PI/8);const lw=(pts,c)=>{let s='0\nLWPOLYLINE\n8\n0\n90\n'+pts.length+'\n70\n'+(c?1:0)+'\n';for(const p of pts){s+='10\n'+p[0]+'\n20\n'+p[1]+'\n';if(p[2])s+='42\n'+p[2]+'\n';}return s;};
 let d='0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n1\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';
 d+=lw([[0.25,0],[2.5,0],[2.5,0.5,-1],[3,0.5],[3.75,0.5,tq],[4,0.75],[4,2.75,tq],[3.75,3],[0.25,3,tq],[0,2.75],[0,0.25,tq]],true);
 d+=lw([[1.25,1],[2.1,1,tq],[2.35,1.25],[2.35,2.25,tq],[2.1,2.5],[1.25,2.5,tq],[1,2.25],[1,1.25,tq]],true);
 d+=lw([[1.55,1.6],[1.8,1.6,1],[1.8,1.9],[1.55,1.9,1]],true);
 for(const[x,y]of[[0.375,0.375],[0.375,2.625],[3.625,2.625]])d+='0\nCIRCLE\n8\n0\n10\n'+x+'\n20\n'+y+'\n40\n0.1005\n';
 d+='0\nCIRCLE\n8\n0\n10\n3.25\n20\n1.75\n40\n0.375\n';
 d+='0\nLINE\n8\n0\n10\n2.85\n20\n0.95\n11\n3.6\n21\n0.95\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n3.0\n40\n0.1\n1\nPART NO: MC-1001\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n2.8\n40\n0.1\n1\nREV B\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n2.6\n40\n0.1\n1\nMATERIAL: AL 6061-T6\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n2.4\n40\n0.1\n1\nFINISH: ANODIZE CLEAR\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n2.2\n40\n0.1\n1\nTOLERANCES: .XX ±.01  .XXX ±.005  ANGLES ±0.5°\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n2.0\n40\n0.1\n1\n%%c.750 H7\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n1.7999999999999998\n40\n0.1\n1\n3X %%c.201 THRU  1/4-20 TAP\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n1.5999999999999999\n40\n0.1\n1\nBREAK ALL EDGES .010\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n1.4\n40\n0.1\n1\nA\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n1.2\n40\n0.1\n1\nB\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n1.0\n40\n0.1\n1\nC\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n0.7999999999999998\n40\n0.1\n1\n⌖ %%c.010 A B C\n';d+='0\nTEXT\n8\nNOTES\n10\n4.5\n20\n0.5999999999999996\n40\n0.1\n1\nRa 1.6\n';
 return d+'0\nENDSEC\n0\nEOF\n';
}
function importDXF(txt,name,uSel){
 const p=C.parseDXF(txt,0.0002);let units=uSel&&uSel!=='auto'?uSel:p.units;
 const g0=C.buildGeom(p,0.0002);if(g0.healed)setTimeout(()=>toast(LANG==='vi'?`Đã tự đóng ${g0.healed} biên hở (khe nhỏ)`:`Closed ${g0.healed} open outline(s) with small gaps`),400);const b=C.geomBox(g0);const ext=Math.max(b[2]-b[0],b[3]-b[1]);
 if(!units)units=ext>40?'mm':'in';const sc=units==='mm'?1/25.4:units==='cm'?1/2.54:units==='m'?39.37:1;
 S.raw=C.scaleGeom(g0,sc,0,0);S.rawUnits=units==='mm'||units==='cm'||units==='m'?'mm':'in';S.dxfName=name;S.excl=[];
 {const tx=(p.texts||[]).map(x=>x.text).join(' ').toUpperCase();const m=tx.match(/(\d*\.?\d+)\s*[X×]\s*(\d*\.?\d+)\s*[X×]\s*(\d*\.?\d+)/)||tx.match(/(?:THICK(?:NESS)?\s*[=:]?|\bDAY\s*[=:]?|\bT\s*[=:])\s*()()(\d*\.?\d+)/);if(m){const T=parseFloat(m[3])*sc;if(T>0.005&&T<20)S.stock.part=+T.toFixed(4);}}S.dwg={texts:(p.texts||[]).map(x=>({text:x.text,x:x.x*sc,y:x.y*sc,h:x.h*sc})).slice(0,400),dims:(p.dims||[]).map(d=>({text:d.text,val:d.val!=null?d.val*sc:null})).slice(0,300),u:S.rawUnits};if(DWG_CARRY){S.dwg=DWG_CARRY;DWG_CARRY=null;}{const H=dwgApply();if(H&&H.mat&&H.mat!==S.mat){S.mat=H.mat;setTimeout(()=>toast((LANG==='vi'?'Vật liệu theo bản vẽ: ':'Material from the drawing: ')+(H.matName||H.mat)),900);}}
 const bb=C.geomBox(S.raw);const w=bb[2]-bb[0],h=bb[3]-bb[1];S.stock.x=+(w+0.25).toFixed(3);S.stock.y=+(h+0.25).toFixed(3);
 applyZero();syncStock();autoProgram();
 const sk=Object.keys(p.skipped).filter(k=>!['TEXT','MTEXT','DIMENSION','HATCH','POINT','LEADER','SOLID','ATTDEF','VIEWPORT'].includes(k));
 toast(t('imported')+': '+S.feats.length+' '+t('features').toLowerCase());
 if(sk.length)WARN.push(t('dxfSkipped')+' '+sk.join(', '));
}
const ZFLIP={tl:'ll',tc:'bc',tr:'lr',ml:'ml',c:'c',mr:'mr',ll:'tl',bc:'tc',lr:'tr'};const ZK={tl:['l','t'],tc:['c','t'],tr:['r','t'],ml:['l','m'],c:['c','m'],mr:['r','m'],ll:['l','b'],bc:['c','b'],lr:['r','b']};
const ZN={tl:['TOP LEFT','Trên trái'],tc:['TOP CENTER','Trên giữa'],tr:['TOP RIGHT','Trên phải'],ml:['MIDDLE LEFT','Giữa trái'],c:['CENTER','Tâm'],mr:['MIDDLE RIGHT','Giữa phải'],ll:['LOWER LEFT','Dưới trái'],bc:['LOWER CENTER','Dưới giữa'],lr:['LOWER RIGHT','Dưới phải']};
/* bounds of the part: the outline plus anything outside it (open-pocket run-outs past the edge do not count) */
function partBounds(g){if(!g)return[0,0,0,0];if(!g.loops||!g.loops.length)return C.geomBox(g);let big=null,ba=0;g.loops.forEach(l=>{const a=Math.abs(C.area(l));if(a>ba){ba=a;big=l;}});const B=C.bbox(big);const add=b=>{B[0]=Math.min(B[0],b[0]);B[1]=Math.min(B[1],b[1]);B[2]=Math.max(B[2],b[2]);B[3]=Math.max(B[3],b[3]);};
 const cen=l=>{let x=0,y=0;l.forEach(q=>{x+=q[0];y+=q[1];});return[x/l.length,y/l.length];};
 g.loops.forEach(l=>{if(l!==big&&!C.pip(cen(l),big))add(C.bbox(l));});(g.circles||[]).forEach(c=>{if(!C.pip([c.x,c.y],big))add([c.x-c.r,c.y-c.r,c.x+c.r,c.y+c.r]);});(g.opens||[]).forEach(o=>add(C.bbox(o)));return B;}
function zeroOff(b){const k=ZK[S.zero]||ZK.ll;return[-(k[0]==='l'?b[0]:k[0]==='r'?b[2]:(b[0]+b[2])/2),-(k[1]==='b'?b[1]:k[1]==='t'?b[3]:(b[1]+b[3])/2)];}
function applyZero(){
 if(!S.raw)return;const b=partBounds(S.raw);let dx,dy;
 [dx,dy]=zeroOff(b);
 S._zoff=[dx,dy];S.geom=C.scaleGeom(S.raw,1,dx,dy);const old=S.feats;S.feats=C.classify(S.geom,0.0002);try{S.feats.push(...botFeats(dx,dy));}catch(_){}
 // keep op->feature links by id (deterministic ids)
 S.ops.forEach(o=>{if(!featById(o.feat))o.feat=S.feats[0]?.id;});
}
function stockRect(){if(!S.geom)return[0,0,S.stock.x,S.stock.y];const b=partBounds(S.geom),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;return[cx-S.stock.x/2,cy-S.stock.y/2,cx+S.stock.x/2,cy+S.stock.y/2];}
function thick(){return Math.max(0.01,S.stock.part||0.75);}
const DEF0={op2:true,perf:5,stockAuto:true,side:0.125,stdRound:true,grip:0.3,safety:0.1,roughMethod:'contour',roughDoc:0.25,finLeave:0.01,finFull:true,drillCycle:'auto',pocketDepth:0.25,autoTools:true};
function stdUp(v){if(!(S.def&&S.def.stdRound))return +v.toFixed(4);if(S.units==='mm'){const mm=v*25.4,st=mm<=50?1:5;return +(Math.ceil(mm/st-1e-6)*st/25.4).toFixed(5);}const st=v<=2.0001?0.125:v<=6.0001?0.25:0.5;return +(Math.ceil(v/st-1e-6)*st).toFixed(4);}
function partBox(){const g=S.geom||S.raw;if(!g)return null;const b=partBounds(g);return[b[2]-b[0],b[3]-b[1]];}
function stockCalc(){const D={...DEF0,...(S.def||{})};const pb=partBox()||[S.stock.x-2*D.side,S.stock.y-2*D.side];const z0=S.stock.part+S.stock.face+D.grip+D.safety;return{pw:pb[0],ph:pb[1],x0:pb[0]+2*D.side,y0:pb[1]+2*D.side,z0,x:stdUp(pb[0]+2*D.side),y:stdUp(pb[1]+2*D.side),z:stdUp(z0),D};}
function syncStock(){S.def={...DEF0,...(S.def||{})};if(S.def.stockAuto){const c=stockCalc();if(partBox()){S.stock.x=c.x;S.stock.y=c.y;}S.stock.z=c.z;}}
function stockFields(){for(const k of['x','y','z']){const e=document.querySelector('[data-b="stock.'+k+'"]');if(e&&document.activeElement!==e)e.value=fl(S.stock[k]);}const n=$('#stockWhy');if(n)n.innerHTML=stockWhy();}
function stockWhy(){const c=stockCalc(),vi=LANG==='vi',u=' '+ulab();if(!(S.def||{}).stockAuto)return vi?'Đang nhập phôi bằng tay. Bật "Phôi tự động" để app tự tính.':'Stock entered by hand. Turn on "Auto stock" to calculate it.';
 const r=(a,b)=>fl(a,3)+(Math.abs(a-b)>1e-4?' → <b>'+fl(b,3)+'</b>':'');
 return`X = ${fl(c.pw,3)} + 2×${fl(c.D.side,3)} = ${r(c.x0,c.x)}<br>Y = ${fl(c.ph,3)} + 2×${fl(c.D.side,3)} = ${r(c.y0,c.y)}<br>Z = ${fl(S.stock.part,3)} ${vi?'(chi tiết)':'(part)'} + ${fl(S.stock.face,3)} ${vi?'(phay mặt)':'(face)'} + ${fl(c.D.grip,3)} ${vi?'(kẹp)':'(grip)'} + ${fl(c.D.safety,3)} ${vi?'(an toàn)':'(safety)'} = ${r(c.z0,c.z)}${u}${c.D.stdRound?'<br>'+(vi?'→ làm tròn lên cỡ phôi chuẩn ':'→ rounded up to a standard size ')+(S.units==='mm'?(vi?'(1 mm, trên 50 mm thì 5 mm)':'(1 mm, 5 mm above 50 mm)'):(vi?'(1/8" tới 2", 1/4" tới 6", rồi 1/2")':'(1/8" to 2", 1/4" to 6", then 1/2")')):''}`;}
function autoPar(){const fx=S.fixture;if(!fx.parAuto||!['vise','softjaw'].includes(fx.type))return;const g=(S.def&&S.def.grip)||0.3;fx.parH=+Math.max(0,Math.min(fx.jawH,fx.jawH-g)).toFixed(3);}
function axesAvail(){const mc=mach();if(mc.axes===5)return 5;const r=C.ROTARIES.find(x=>x.id===S.rotary);if(mc.rot&&r&&r.id!=='none')return r.five?5:4;return 3;}

/* ================= operations ================= */
const OPTYPES=['probe','face','adaptive','pocket','contour','rest','slot','tslot','spot','drill','tap','thread','ream','bore','circ','chamfer','radius','vcarve','flute','surfRough','surfFinish','surfWater','surfSteep','surfSpiral','surfRadial','surfScallop','surfMorph','moulding','wrap','rotRough','rotFinish','swarf','flow5','deburr5','engrave'];
const MULTI=['wrap','rotRough','rotFinish','swarf','flow5','deburr5'];const ROT=['wrap','rotRough','rotFinish'];const FIVE=['swarf','flow5','deburr5'];
const opLabel=(ty,o)=>o&&ty==='contour'&&(o.leave||0)>0?t('contourRough'):t({face:'face_',pocket:'pocket_',slot:'slot_'}[ty]||ty);
const KIND={thread:'finish',tslot:'finish',surfSpiral:'finish',surfSteep:'finish',engrave:'chamfer',face:'face',adaptive:'adaptive',pocket:'rough',contour:'finish',slot:'slot',spot:'spot',drill:'drill',tap:'tap',ream:'ream',bore:'bore',circ:'circ',chamfer:'chamfer',radius:'radius',surfRough:'rough',surfFinish:'finish',rest:'rough',vcarve:'chamfer',flute:'finish',surfWater:'finish',surfRadial:'finish',surfScallop:'finish',surfMorph:'finish',moulding:'finish',rotFinish:'finish',flow5:'finish',deburr5:'chamfer',wrap:'slot',rotRough:'rough',swarf:'finish'};
function featLabel(f){if(!f)return'—';if(f.kind==='holes')return t('holes')+' Ø'+fl(f.dia,3)+' ×'+f.pts.length;if(f.kind==='slot')return t('slot')+' '+fl(f.len,2);return t(f.kind)+' '+f.id;}
function perfUI(){const{L,f,rig}=perfF(),vi=LANG==='vi';const lab=L<=2?(vi?'An toàn':'Safe'):L<=4?(vi?'Nhẹ':'Light'):L===5?(vi?'Chuẩn':'Standard'):L<=7?(vi?'Nhanh':'Fast'):L<=9?(vi?'Mạnh':'Aggressive'):(vi?'Tối đa':'Maximum');const col=L<=4?'#1c9b5f':L<=6?'#2457d6':L<=8?'#e39b00':'#d93a3a';
 return`<div class="row" style="justify-content:space-between;align-items:baseline"><h2 style="margin:0">${vi?'Hiệu suất chương trình':'Program performance'}</h2><b id="perfLab" style="color:${col};font-size:20px">${L} · ${lab}</b></div>
 <div class="row" style="gap:6px;margin:10px 0 4px;flex-wrap:nowrap">${Array.from({length:10},(_,k)=>k+1).map(k=>`<button data-perf="${k}" style="flex:1;min-width:0;height:40px;border-radius:9px;border:1px solid var(--line);font:700 15px Barlow,sans-serif;cursor:pointer;background:${k<=L?(k<=4?'#1c9b5f':k<=6?'#2457d6':k<=8?'#e39b00':'#d93a3a'):'var(--panel)'};color:${k<=L?'#fff':'var(--ink)'}">${k}</button>`).join('')}</div>
 <label class="row" style="gap:10px;font-weight:600;margin-top:10px;flex-wrap:nowrap"><span class="sw"><input type="checkbox" data-defsw="feedOpt" ${(S.def||{}).feedOpt?'checked':''}><i></i></span>${vi?'Feed theo tải dao (chậm ở góc, nhanh chỗ cắt nhẹ)':'Feed by tool load (slow in corners, faster in light cuts)'}</label>
 ${FOREP&&(S.def||{}).feedOpt?`<p class="sub" style="margin:4px 0 6px;font-size:13px">${vi?'Tiết kiệm':'Saves'} <b class="ro">${FOREP.saved.toFixed(1)} ${vi?'phút':'min'}</b> · ${FOREP.rep.map(r=>`${esc(r.label)} ×${r.min.toFixed(2)}–${r.max.toFixed(2)}`).join(' · ')}</p>`:''}
 <p class="sub" style="margin:6px 0 0;font-size:13.5px">${vi?'Feed':'Feed'} ×<b class="ro">${f.toFixed(2)}</b> · ${vi?'Độ cứng đồ gá':'Fixture rigidity'} ×${rig} · ${vi?'Giới hạn theo vật liệu, dao, đồ gá, công suất và RPM tối đa của máy.':'Limited by material, tool, fixture, machine power and max RPM.'}</p>`;}
function perfF(){const L=+((S.def&&S.def.perf)||5);let f=L<=5?0.6+0.1*(L-1):1+(L-5)*0.07;const rig={vise:1,softjaw:1,collet:0.95,clamps:0.9,plate:0.85,angle:0.8}[S.fixture.type]||1;if(f>1)f=1+(f-1)*rig;return{L,f,rig};}
function perfApply(o,tl,r){const{f}=perfF();if(Math.abs(f-1)<1e-6)return;const mc=mach();const sp=1+(f-1)*0.4;const rpm0=o.rpm;o.rpm=Math.min(mc.rpmMax,Math.round(o.rpm*sp));const rr=o.rpm/Math.max(1,rpm0);
 const isHole=['drill','spot','tap','ream','bore'].includes(KIND[o.type]);if(KIND[o.type]==='tap'){o.feed=+(o.feed*rr).toFixed(2);return;}
 let fe=o.feed*rr*(isHole?Math.min(f,1.15):f);let hp=r&&r.hp?r.hp*fe/Math.max(1e-6,o.feed):0;const lim=(mc.hp||3)*0.85;if(hp>lim)fe*=lim/hp;fe=Math.min(fe,mc.fmax||400);o.feed=+fe.toFixed(1);o.plunge=+(o.plunge*Math.min(f,1.2)*rr).toFixed(1);
 if(!o.docFix&&o.type==='adaptive'){o.woc=+Math.min(tl.dia*0.3,o.woc*f).toFixed(4);}if(f<1&&!o.docFix&&o.doc&&o.type!=='contour')o.doc=+(o.doc*Math.max(0.6,f)).toFixed(4);}
function applyFeeds(o){const tl=toolById(o.tool);if(!tl)return;if(o.type==='probe'||tl.type==='probe'){o.rpm=0;o.feed=50;o.plunge=20;return;}let kind=KIND[o.type];if(o.type==='slot'&&o.width>tl.dia+0.001)kind='adaptive';
 const r=C.feeds(tl,mat(),kind,{machine:mach(),stick:stickOf(tl),depth:Math.abs((o.zBot||0)-(o.zTop||0)),rigid:holderOf(tl)!=='tapfloat',doc:o.docFix&&o.type!=='contour'?o.doc:0});o.rpm=r.rpm;o.feed=r.feed;o.plunge=r.plunge;o.steps=r.steps;o.defl=r.defl;o.force=r.force;o.note=r.note+(r.capped?(r.note?' · ':'')+'RPM max':'');
 if(!o.docFix&&['face','adaptive','pocket','contour','slot','circ','surfRough','wrap','rotRough'].includes(o.type)){o.doc=+Math.max(0.005,Math.min(r.doc||0.1,Math.abs(o.zTop-o.zBot)||r.doc)).toFixed(4);if(o.type!=='contour')o.woc=+Math.max(0.003,r.woc||tl.dia*0.4).toFixed(4);}
 if(o.type==='contour'&&!o.docFix){o.doc=Math.min(Math.abs(o.zTop-o.zBot),(tl.loc||1)*0.95);}
 if(o.type==='surfFinish')o.woc=+(tl.dia*0.08).toFixed(4);
 if(o.type==='drill'&&(!o.cycle||o.cycAuto)&&r.cycle){o.cycle=r.cycle.cycle;o.peck=r.cycle.peck;o.cycAuto=true;}
 o.shop=false;o.preset=false;applyShop(o,tl);perfApply(o,tl,r);cutApply(o,tl);
}
const LEADS=[['arc','leadArc'],['linearc','leadLA'],['tline','leadT'],['line','leadLine'],['none','leadNone']];
function leadSVG(li,lo){const y=50,x=75,R=22;const g=(m,io)=>{if(m==='none')return'';const s=io;
  if(m==='arc')return io<0?`M${x-R} ${y-R} A${R} ${R} 0 0 0 ${x} ${y}`:`M${x} ${y} A${R} ${R} 0 0 0 ${x+R} ${y-R}`;
  if(m==='linearc')return io<0?`M${x-R} ${y-R-22} L${x-R} ${y-R} A${R} ${R} 0 0 0 ${x} ${y}`:`M${x} ${y} A${R} ${R} 0 0 0 ${x+R} ${y-R} L${x+R} ${y-R-22}`;
  if(m==='tline')return io<0?`M${x-45} ${y-3} L${x} ${y-3}`:`M${x} ${y-3} L${x+45} ${y-3}`;return`M${x+s*3} ${y} L${x+s*3} ${y-34}`;};
 return`<svg viewBox="0 0 150 80" width="170" height="90" style="display:block;margin:6px 0"><rect x="8" y="${y}" width="134" height="24" rx="3" fill="#8a96a3" opacity=".35"/><path d="M8 ${y}H142" stroke="#2457d6" stroke-width="3"/><path d="${g(li,-1)}" fill="none" stroke="#1c9b5f" stroke-width="3" stroke-linecap="round"/><path d="${g(lo,1)}" fill="none" stroke="#e0457b" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="#ff6a13"/><text x="8" y="10" font-size="10" font-weight="700" fill="#1c9b5f">${LANG==='vi'?'— vào':'— in'}</text><text x="104" y="10" font-size="10" font-weight="700" fill="#e0457b">${LANG==='vi'?'- - ra':'- - out'}</text><text x="12" y="${y+16}" font-size="9" fill="currentColor" opacity=".7">${LANG==='vi'?'chi tiết':'part'}</text></svg>`;}
function leadUI(o,tl,lenF){const li=o.lead||'arc',lo=!o.leadOut||o.leadOut==='same'?li:o.leadOut,sel=(k,v,opts)=>`<label class="f">${t(k)}<select data-op="${o.id}" data-k="${k}" data-u="S">${opts.map(([a,b])=>`<option value="${a}" ${v===a?'selected':''}>${t(b)}</option>`).join('')}</select></label>`;const d=tl?tl.dia:0.25;
 return sel('lead',li,LEADS)+sel('leadOut',o.leadOut||'same',[['same','leadSame'],...LEADS])+`<label class="f">${t('entryK')}<select data-op="${o.id}" data-k="leadEntry" data-u="S"><option value="plunge" ${o.leadEntry!=='ramp'?'selected':''}>${t('entPl')}</option><option value="ramp" ${o.leadEntry==='ramp'?'selected':''}>${t('entRp')}</option></select></label>`
  +lenF('leadR',o.leadR||Math.max(0.03,d*0.3))+lenF('leadL',o.leadL||o.leadR||Math.max(0.03,d*0.3))+lenF('overlap',o.overlap||0)
  +`<div style="grid-column:1/-1">${leadSVG(li,lo)}<div class="sub" style="font-size:12.5px">${LANG==='vi'?'Tự động: nếu không đủ chỗ, app thu nhỏ bán kính (100% → 60% → 35% → 20%), rồi đổi sang đường thẳng.':'Auto: if there is no room the app shrinks the radius (100% → 60% → 35% → 20%), then falls back to a line.'}</div></div>`;}
function newOp(type,feat,tool,extra){const o=Object.assign({id:nid('o'),type,feat,tool,on:true,auto:true,zTop:0,zBot:-0.25,doc:0.25,woc:0.05,leave:0,ramp:2,peck:0,chamfer:0.02,width:0,entry:'helix',lead:'arc',corner:0.6,cycle:'',dwell:0.2,rings:1,a:null,b:null,c:null,wcs:'',wrapD:1,d0:1,d1:0.75,x0:0,x1:1,tilt:5},extra||{});if(o.auto)applyFeeds(o);return o;}
function findTool(pred,sort){const c=S.tools.filter(pred);if(!c.length)return null;c.sort(sort||((a,b)=>b.dia-a.dia));return c[0];}
function ensureTool(spec){let tl=S.tools.find(x=>x.type===spec.type&&Math.abs(x.dia-spec.dia)<0.0015&&(!spec.pitch||Math.abs((x.pitch||0)-spec.pitch)<1e-4));if(tl)return tl;
 tl={...spec,id:nid('t'),num:Math.max(0,...S.tools.map(x=>x.num))+1};S.tools.push(tl);return tl;}
function stockGap(loop){const sr=stockRect(),n=70,dx=(sr[2]-sr[0])/n,dy=(sr[3]-sr[1])/n;let g=0;
 const dl=q=>{let b=1e18;for(let i=0;i<loop.length;i++){const a=loop[i],c=loop[(i+1)%loop.length],ex=c[0]-a[0],ey=c[1]-a[1],l=ex*ex+ey*ey;let t=l?((q[0]-a[0])*ex+(q[1]-a[1])*ey)/l:0;t=t<0?0:t>1?1:t;b=Math.min(b,Math.hypot(q[0]-a[0]-t*ex,q[1]-a[1]-t*ey));}return b;};
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const q=[sr[0]+i*dx,sr[1]+j*dy];if(C.pip(q,loop))continue;g=Math.max(g,dl(q));}return g;}
function op2Left(){return+(S.stock.z-S.stock.face-S.stock.part).toFixed(4);}
function op2Build(fm,ch,profiles){if(!S.def||S.def.op2===false)return;const L=op2Left();if(L<0.005||!fm)return;if(['magnet','vacuum','chuck4','tomb'].includes(S.fixture.type))return;
 const doc=Math.min(L,Math.max(0.05,(S.def.roughDoc||0.1)));S.ops.push(newOp('face',null,fm.id,{setup:'op2',zTop:L,zBot:0,doc}));
 if(ch)for(const f of profiles)S.ops.push(newOp('chamfer',f.id+'~m',ch.id,{setup:'op2',chamfer:0.015,zBot:-0.015}));}
function opSU(o){return o.setup||'op1';}
function SU(){return S.setup||'op1';}
/* ---------- smart auto program: shape analysis → tools, rest machining, entry, reasons ---------- */
function shapeField(f){let loops;if(f.kind==='pocket')loops=[f.loop,...(f.islands||[])];else{const sr=stockRect(),e=0.6;loops=[[[sr[0]-e,sr[1]-e],[sr[2]+e,sr[1]-e],[sr[2]+e,sr[3]+e],[sr[0]-e,sr[3]+e]],f.loop];}
 const b=C.bbox(f.loop),ext=Math.max(b[2]-b[0],b[3]-b[1]);try{return C.makeField(loops,Math.max(ext/240,0.004),80000);}catch(e){return null;}}
/* cells next to the wall that a tool of radius r cannot touch (inside corners, narrow necks) */
function restCells(fd,r,f){const{F,nx,ny,h,x0,y0}=fd,R=Math.ceil(r/h)+1,b=C.bbox(f.loop),m=0.06;let n=0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=F[j*nx+i];if(!(v>0.3*h&&v<1.5*h))continue;const x=x0+i*h,y=y0+j*h;if(f.kind!=='pocket'&&(x<b[0]-m||x>b[2]+m||y<b[1]-m||y>b[3]+m))continue;
  let ok=false;for(let dj=-R;dj<=R&&!ok;dj++){const jj=j+dj;if(jj<0||jj>=ny)continue;for(let di=-R;di<=R;di++){const ii=i+di;if(ii<0||ii>=nx)continue;if(F[jj*nx+ii]>=r-0.35*h&&(di*di+dj*dj)*h*h<=(r+0.6*h)*(r+0.6*h)){ok=true;break;}}}
  if(!ok)n++;}return n;}
/* standard end mill sizes (inch drawings: fractions, mm drawings: whole mm), in inches */
function stdFlats(){return S.rawUnits==='mm'?[1,1.5,2,2.5,3,4,5,6,8,10,12,16,20].map(v=>v/25.4):[1/16,3/32,1/8,5/32,3/16,7/32,1/4,5/16,3/8,7/16,1/2,5/8,3/4,1];}
const fracTxt=d=>{if(S.rawUnits==='mm')return Math.round(d*25.4*10)/10+'mm';const n=Math.round(d*64);let a=n,b=64;while(a%2===0&&b>1){a/=2;b/=2;}return b===1?a+'"':a+'/'+b;};
/* the tool a feature needs, from the crib if one is close enough, else a new standard tool added to the crib */
function wantFlat(d,dep,notes,vi,keep){const m=mat(),hard=/steel|inox|stainless|ti|inconel|tool/i.test(m.en||''),loc=Math.max(d*3,Math.min(dep+0.1,d*6)),auto=(S.def||{}).autoTools!==false;
 const have=S.tools.filter(x=>x.type==='flat'&&x.dia<=d+1e-4&&(x.loc||x.dia*3)>=Math.min(dep+0.03,x.dia*6)).sort((a,b)=>b.dia-a.dia)[0];
 if(have&&(have.dia>=d*keep||!auto))return{t:have,made:false};if(!auto)return{t:have||null,made:false};
 const n0=S.tools.length;const t=ensureTool({type:'flat',desc:fracTxt(d)+' '+(hard?4:3)+'FL end mill'+(loc>d*3.5?' long':''),dia:+d.toFixed(4),flutes:hard?4:3,mat:'carbide',coat:hard?'AlTiN':'ZrN',loc:+loc.toFixed(3),oal:+Math.max(loc+1.25,2.5).toFixed(2)});
 const made=S.tools.length>n0;if(made)notes.push(vi?`Đã thêm dao mới T${t.num}: ${t.desc} (Ø${fl(t.dia,4)}, me ${fl(t.loc,3)})`:`Added a new tool T${t.num}: ${t.desc} (Ø${fl(t.dia,4)}, flute ${fl(t.loc,3)})`);return{t,made};}
function smartPlan(f,dep,D,useC,notes,vi){const name=featLabel(f),flats=S.tools.filter(x=>x.type==='flat').sort((a,b)=>b.dia-a.dia);if(!flats.length)return null;
 const reach=flats.filter(x=>(x.loc||x.dia*3)>=dep+0.03),pool=reach.length?reach:flats;if(!reach.length)notes.push((vi?`${name}: sâu ${fl(dep,3)} — dài hơn me cắt của mọi dao, cắt nhiều tầng bằng dao dài nhất`:`${name}: ${fl(dep,3)} deep — longer than every flute, stepped with the longest tool`));
 const fd=shapeField(f),wide=fd?fd.fmax:1;// half of the widest open spot
 // roughing: biggest tool that fits the shape with room to move (½" cap on outlines keeps it rigid)
 const cap=f.kind==='pocket'?Math.min(0.75,Math.max(0.03,wide*2*0.75)):0.5;let rt=pool.find(x=>x.dia<=cap)||pool[pool.length-1];
 {const std=stdFlats().filter(d=>d<=cap+1e-6&&dep<=d*6+1e-6).pop();if(std){const w=wantFlat(std,dep,notes,vi,0.6);if(w.t)rt=w.t;}}
 const lim=fd&&f.kind==='pocket'&&rt.dia/2>=wide;if(lim)notes.push(vi?`${name}: hốc quá hẹp cho dao nhỏ nhất (Ø${fl(rt.dia,3)})`:`${name}: too narrow even for the smallest tool (Ø${fl(rt.dia,3)})`);
 // finishing: biggest tool that leaves no material in the corners
 let ft=rt,sharp=false;if(fd){const ok=r_=>restCells(fd,r_/2*1.15,f)<=6;if(!ok(rt.dia)){const floor=wide*2<0.3?0.0625:0.125,cand=stdFlats().filter(d=>d<rt.dia-1e-6&&d>=floor-1e-6&&dep<=d*8).reverse();const best=cand.find(ok);
   if(best){const w=wantFlat(best,dep,notes,vi,0.8);ft=w.t&&w.t.dia<rt.dia?w.t:(pool.filter(x=>x.dia<rt.dia).find(x=>ok(x.dia))||rt);}
   else{const w=wantFlat(cand.length?cand[cand.length-1]:floor,dep,notes,vi,0.8);ft=w.t||pool[pool.length-1];sharp=true;}}}
 const z=-dep,leave=D.finLeave||0.01,rough=[],rest=[],fin=[];
 const room=wide/(rt.dia/2);const entry=f.kind!=='pocket'?'ramp':room>=1.8?'helix':room>=1.15?'ramp':'plunge';
 const whyR=vi?`Dao lớn nhất vừa ${f.kind==='pocket'?'chỗ rộng nhất của hốc (Ø'+fl(wide*2,3)+')':'biên ngoài, ≤ 1/2" cho cứng'}${reach.length?'':', me cắt ngắn hơn độ sâu'}${f.kind==='pocket'?' · vào dao '+(entry==='helix'?'xoắn — đủ chỗ':entry==='ramp'?'dốc — không đủ chỗ xoắn':'thẳng — hốc rất hẹp, cần dao cắt tâm'):''}`:`Biggest tool that fits ${f.kind==='pocket'?'the widest spot (Ø'+fl(wide*2,3)+')':'the outline, ≤ 1/2" for rigidity'}${reach.length?'':', flutes shorter than the depth'}${f.kind==='pocket'?' · '+(entry==='helix'?'helical entry — room to spiral':entry==='ramp'?'ramp entry — no room to spiral':'plunge — very narrow, needs a center-cutting tool'):''}`;
 if(f.kind==='pocket'){rough.push(newOp(useC?'pocket':'adaptive',f.id,rt.id,{zBot:z,leave,entry,...(useC?{doc:D.roughDoc,docFix:true}:{}),why:whyR}));}
 else{const fb=C.bbox(f.loop),irr=Math.abs(C.area(f.loop))/Math.max(1e-6,(fb[2]-fb[0])*(fb[3]-fb[1]))<0.8||stockGap(f.loop)>3*rt.dia;
  if(useC&&!irr){const gap=stockGap(f.loop),st=rt.dia*0.75,rings=Math.max(1,Math.ceil((gap+0.03-rt.dia-leave)/st)+1);rough.push(newOp('contour',f.id,rt.id,{zBot:z,leave,doc:D.roughDoc,docFix:true,rings,woc:+st.toFixed(4),lead:'arc',why:whyR}));}
  else rough.push(newOp('adaptive',f.id,rt.id,{zBot:z,leave,entry,why:whyR}));}
 if(ft.id!==rt.id){rest.push(newOp('rest',f.id,ft.id,{zBot:z,refDia:rt.dia,leave,why:vi?`Dao phá thô Ø${fl(rt.dia,3)} không vào được góc trong — dao Ø${fl(ft.dia,3)} lấy phần còn lại trước khi tinh`:`The Ø${fl(rt.dia,3)} roughing tool cannot reach the inside corners — Ø${fl(ft.dia,3)} clears what is left before finishing`}));
  notes.push(vi?`${name}: góc trong nhỏ hơn R${fl(rt.dia/2,3)} → thêm phay phần còn lại + tinh bằng Ø${fl(ft.dia,3)}`:`${name}: inside corners tighter than R${fl(rt.dia/2,3)} → rest machining + finish with Ø${fl(ft.dia,3)}`);}
 if(sharp)notes.push(vi?`${name}: có góc trong sắc (không bo) — dao nào cũng để lại R ${fl(ft.dia/2,3)}. Vẽ bo R trong bản vẽ, hoặc cắt dây / EDM góc.`:`${name}: sharp inside corners (no radius) — every tool leaves R ${fl(ft.dia/2,3)}. Add a corner radius to the drawing, or EDM the corners.`);
 const finDoc_=D.finFull?Math.min(dep,(ft.loc||1)*0.95):Math.min(dep,D.roughDoc);
 fin.push(newOp('contour',f.id,ft.id,{zBot:z,doc:finDoc_,docFix:true,lead:'arc',why:vi?`Tinh vách bằng dao Ø${fl(ft.dia,3)}${ft.id===rt.id?' (cùng dao phá thô — không đổi dao)':' — vừa góc trong nhỏ nhất'}, vào/ra dao cung tròn`:`Finish the walls with Ø${fl(ft.dia,3)}${ft.id===rt.id?' (same as roughing — no tool change)':' — fits the tightest inside corner'}, arc lead in / out`}));
 return{rough,rest,fin};}
function autoProgram(){
 syncStock();const D=S.def;
 S.ops=[];if(!S.feats.length)return;const th=thick(),m=mat();const ex=new Set(S.excl||[]);const FE=S.feats.filter(f=>!ex.has(f.id)&&!f.bot);
 const flats=S.tools.filter(x=>x.type==='flat');const fm=findTool(x=>x.type==='face')||flats.sort((a,b)=>b.dia-a.dia)[0];
 if(S.stock.face>0.0005&&fm)S.ops.push(newOp('face',null,fm.id,{zTop:S.stock.face,zBot:0}));
 const pockets=FE.filter(f=>f.kind==='pocket'),profiles=FE.filter(f=>f.kind==='profile');
 const pd0=Math.min(D.pocketDepth,th);const pdep=f=>f.depth!==undefined?(f.depth==null?th+0.02:f.depth):pd0;
 const useC=D.roughMethod==='contour';
 const finDoc=(tl,dep)=>D.finFull?Math.min(dep,(tl.loc||1)*0.95):Math.min(dep,D.roughDoc);
 // smart plan: look at each pocket / outline, size the tools to the shape, add rest machining where the roughing tool cannot reach
 const notes=[];S.autoNotes=notes;const vi=LANG==='vi';const PL=[];
 for(const f of [...pockets,...profiles]){const dep=f.kind==='pocket'?pdep(f):th+0.02;const pl=smartPlan(f,dep,D,useC,notes,vi);if(pl)PL.push(pl);}
 const dia=o=>(toolById(o.tool)||{dia:0}).dia;
 S.ops.push(...PL.flatMap(pl=>pl.rough).map((o,i)=>({o,i})).sort((a,b)=>dia(b.o)-dia(a.o)||a.i-b.i).map(x=>x.o));
 {const ch=PL.map(pl=>[...pl.rest,...pl.fin]).filter(c=>c.length);let cur=(S.ops[S.ops.length-1]||{}).tool;
  while(ch.some(c=>c.length)){const heads=ch.filter(c=>c.length);let c=heads.find(c=>c[0].tool===cur);if(!c){const cnt={};heads.forEach(h=>cnt[h[0].tool]=(cnt[h[0].tool]||0)+1);c=heads.slice().sort((a,b)=>cnt[b[0].tool]-cnt[a[0].tool]||dia(b[0])-dia(a[0]))[0];}
   const o=c.shift();S.ops.push(o);cur=o.tool;}}
 const tc=new Set();let last=null,nTC=0;S.ops.forEach(o=>{if(o.tool!==last){nTC++;last=o.tool;}tc.add(o.tool);});if(PL.length)notes.push(vi?`Sắp thứ tự: phá thô hết trước, rồi tinh — gom nguyên công cùng dao để chỉ ${nTC} lần lấy dao cho phần phay`:`Order: all roughing first, then finishing — same-tool operations grouped, ${nTC} tool loads for the milling`);
 const holes=FE.filter(f=>f.kind==='holes');S.ops.push(...holeOps(holes,{notes}));
 {const H=dwgHget();if(H&&H.n){const used=holes.map(dwgHint).filter(h=>h.thr||h.fit||h.cb||h.csk).length;if(used)notes.push(vi?`Đọc ghi chú bản vẽ: ${used} nhóm lỗ làm theo ghi chú (ren, dung sai, khoét bậc, vát côn)`:`Drawing notes: ${used} hole groups follow the notes (threads, tolerances, cbore, csk)`);
  if(H.ra&&H.ra.uin<=32){const fins=S.ops.filter(o=>o.type==='contour'&&!(o.leave>0));fins.forEach(o=>{const sp=Object.assign(JSON.parse(JSON.stringify(o)),{id:nid('o'),spring:1,why:(vi?`Lượt không ăn (spring pass) cho ${H.ra.text}: đi lại đường tinh để lấy phần dao bị đẩy`:`Spring pass for ${H.ra.text}: repeat the finish path to take out tool push-off`)});S.ops.splice(S.ops.indexOf(o)+1,0,sp);});if(fins.length)notes.push(vi?`${H.ra.text}: thêm ${fins.length} lượt spring pass`:`${H.ra.text}: added ${fins.length} spring pass(es)`);}}}
 const ch=findTool(x=>x.type==='chamfer')||(D.autoTools!==false&&profiles.length?ensureTool({type:'chamfer',desc:'1/2 90° chamfer mill',dia:0.5,flutes:4,mat:'carbide',coat:'AlTiN',tipAngle:90,tipDia:0.03,loc:0.25,oal:2.5}):null);if(ch)for(const f of profiles)S.ops.push(newOp('chamfer',f.id,ch.id,{chamfer:0.015,zBot:-0.015}));
 if(S.meshT){const bl=findTool(x=>x.type==='ball');const fl_=findTool(x=>x.type==='flat'&&x.dia<=0.5);if(fl_)S.ops.push(newOp('surfRough',null,fl_.id,{zBot:-th,leave:0.02,on:false}));if(bl)S.ops.push(newOp('surfFinish',null,bl.id,{zBot:-th,on:false}));}
 op2Build(fm,ch,profiles);
 {const BH=S.feats.filter(f=>f.bot&&!ex.has(f.id));if(BH.length){const vi=LANG==='vi',ops=holeOps(BH,{notes});ops.forEach(o=>{o.setup='op2';o.feat=o.feat+'~m';});if(ops.length&&!S.ops.some(o=>opSU(o)==='op2'&&o.type==='face')&&fm&&op2Left()>0.005)S.ops.push(newOp('face',null,fm.id,{setup:'op2',zTop:op2Left(),zBot:0}));S.ops.push(...ops);notes.push(vi?`Mặt dưới có ${BH.reduce((a,f)=>a+f.pts.length,0)} lỗ không xuyên → làm ở OP2 (lật mặt)`:`${BH.reduce((a,f)=>a+f.pts.length,0)} blind holes open on the bottom → machined in OP2 (flip)`);}}
}
function opOK(o){const f=featById(o.feat);if(['face','rotRough','engrave'].includes(o.type))return true;if(o.type==='probe')return o.find==='bore'?!!(f&&f.kind==='holes'):true;if(o.type==='rotFinish'||o.type==='flow5')return!!S.meshT;if(o.type.startsWith('surf'))return!!S.meshT;if(!f)return false;
 if(o.type==='flute'||o.type==='moulding')return f.kind==='slot';if(o.type==='deburr5')return f.kind!=='slot';if(o.type==='flow5')return!!S.meshT;if(['rest','vcarve'].includes(o.type))return f.kind==='profile'||f.kind==='pocket';
 if(o.type==='wrap')return true;
 if(['adaptive','pocket','contour','radius','swarf'].includes(o.type))return f.kind==='profile'||f.kind==='pocket';
 if(o.type==='chamfer')return f.kind!=='slot';if(o.type==='slot')return f.kind==='slot';if(o.type==='tslot')return f.kind!=='slot';return f.kind==='holes';}
function getHM(){if(!S.meshT||!S.meshInfo)return null;const key=S.zero+'|'+S.stock.part;if(S._hm&&S._hmKey===key)return S._hm;const mi=S.meshInfo,z=S._zoff||[0,0];const b=C.geomBox(S.raw),ext=Math.max(b[2]-b[0],b[3]-b[1]);
 S._hm=C.meshHeightmap(S.meshT,mi.sc,z[0],z[1],mi.zTop*mi.sc,-thick()-0.05,Math.max(ext/320,0.004));S._hmKey=key;return S._hm;}
function getCyl(){if(!S.meshT||!S.meshInfo)return null;if(S.cylMap)return S.cylMap;const sc=S.meshInfo.sc;let y0=1e18,y1=-1e18,z0=1e18,z1=-1e18,x0=1e18,x1=-1e18;for(const t_ of S.meshT)for(let k=0;k<9;k+=3){x0=Math.min(x0,t_[k]);x1=Math.max(x1,t_[k]);y0=Math.min(y0,t_[k+1]);y1=Math.max(y1,t_[k+1]);z0=Math.min(z0,t_[k+2]);z1=Math.max(z1,t_[k+2]);}
 S.cylMap=C.meshCylMap(S.meshT,sc,(y0+y1)/2*sc,(z0+z1)/2*sc,Math.max((x1-x0)*sc/220,0.005),120);return S.cylMap;}
function buildProgram(){TDEP={};for(const o of (S.ops||[])){if(!o.on||!o.tool)continue;const d=Math.max(0,-(+o.zBot||0))+(S.stock&&S.stock.face||0)+0.15;if(d>(TDEP[o.tool]||0))TDEP[o.tool]=+d.toFixed(3);}fxAutoApply();
 syncStock();
 WARN=WARN.filter(w=>w.startsWith(t('dxfSkipped'))||w.includes(t('ignoredFaces'))||w.startsWith('🤖')||/^(Chi tiết tiện|Turned part)/.test(w));const prog=[];let last=null,first=true,pos=null,lastS=0;const sr=stockRect(),mc=mach(),ax=axesAvail();
 S.ops.forEach((o,i)=>{if(!o.on||opSU(o)!==SU())return;const tl=toolById(o.tool);if(!tl){WARN.push('#'+(i+1)+': '+t('tool')+'?');return;}
  if(!opOK(o)){WARN.push('#'+(i+1)+' '+opLabel(o.type)+': '+(o.type.startsWith('surf')?t('needMesh'):t('warnFeature')));return;}
  const need=FIVE.includes(o.type)?5:ROT.includes(o.type)||o.a!=null?4:(o.b!=null||o.c!=null)?5:3;if(need>ax)WARN.push('#'+(i+1)+' '+opLabel(o.type)+': '+t('needAxes').replace('{n}',need)+' ('+mc.name+')');
  const ctx={tool:tl,feat:featById(o.feat)||{kind:'none'},stockRect:sr,clear:SETS().safeZ,retract:SETS().retract,tol:0.0002,pos,hm:(o.type.startsWith('surf')||o.type==='flow5')?getHM():null,cyl:o.type==='rotFinish'?getCyl():null};
  const r=C.genOp(o,ctx);r.warn.forEach(w=>WARN.push('#'+(i+1)+' '+opLabel(o.type)+': '+(w==='tooBig'?t('warnTooBig'):w==='nothing'?t('warnNothing'):w==='slot'?t('warnSlot'):w==='heavyStock'?t('warnHeavy'):w==='feature'?t('warnFeature'):w==='mesh'?t('needMesh'):w==='leadNone'?t('warnLead'):w)));
  if(!r.moves.length)return;
  const idx=o.a!=null||o.b!=null||o.c!=null||o.wcs;
  const FIN=(o.type==='contour'&&!(o.leave>0))||['surfFinish'].includes(o.type);prog.push({meta:{i,label:(i+1)+' '+opLabel(o.type,o),dia:tl.dia,tune:['adaptive','pocket','contour','slot','circ','rest'].includes(o.type),finish:FIN,r0:['adaptive','pocket','rest'].includes(o.type)?Math.min(0.5,(o.woc||tl.dia*0.4)/tl.dia):0.5,noStamp:['tap','engrave','chamfer','radius','spot'].includes(o.type)||o.a!=null||o.b!=null||o.c!=null},t:'op',i,multi:ROT.includes(o.type)?'rot':(o.a||o.b||o.c)?'idx':false,name:(i+1)+' '+(TX[{face:'face_',pocket:'pocket_',slot:'slot_'}[o.type]||o.type]||[o.type])[0]+' '+(featById(o.feat)?featLabelEN(featById(o.feat)):'')});
  const fm=(()=>{const m0=r.moves.find(m=>m.x!==undefined||(m.t==='cycle'&&m.pts&&m.pts.length));if(!m0)return{x:0,y:0};return m0.t==='cycle'?{x:m0.pts[0][0],y:m0.pts[0][1]}:m0;})();
  if(tl.type==='probe'||o.type==='probe'){prog.push({t:'tool',tool:{num:tl.num,desc:tl.desc},idx:S.tools.indexOf(tl)});prog.push({t:'raw',lines:['G00 G90 G54 X'+(+fm.x).toFixed(4)+' Y'+(+fm.y).toFixed(4),'G43 H'+tl.num+' Z'+(+SETS().safeZ).toFixed(4)]});last=tl.id;prog.push(...r.moves);pos=r.end;return;}
  if(last!==tl.id){prog.push({t:'tool',tool:{num:tl.num,desc:tl.desc+' D'+(+tl.dia.toFixed(4))},idx:S.tools.indexOf(tl)});prog.push({t:'spin',s:o.rpm,first});if(idx)prog.push({t:'index',a:o.a,b:o.b,c:o.c,wcs:o.wcs,dwo:o.b!=null&&mc.axes===5});prog.push({t:'g43',x:fm.x,y:fm.y,h:tl.num});first=false;last=tl.id;lastS=o.rpm;}
  else{if(o.rpm!==lastS){prog.push({t:'spin',s:o.rpm});lastS=o.rpm;}if(idx)prog.push({t:'index',a:o.a,b:o.b,c:o.c,wcs:o.wcs,dwo:o.b!=null&&mc.axes===5});}
  if(SETS().wearComp&&o.type==='contour'&&!idx&&S.post!=='prototrak')prog.push({t:'comp',side:'G41',d:tl.num});
  prog.push(...r.moves);if(idx&&o.b!=null&&mc.axes===5)prog.push({t:'dwoOff'});pos=r.end;});
 FOREP=null;if(S.def&&S.def.feedOpt&&prog.length){const hasFace=S.ops.some(o=>o.on&&o.type==='face');const r=C.feedOpt(prog,sr,hasFace?0:(S.stock.face||0));prog.length=0;prog.push(...r.prog);FOREP=r;}
 multiPart(prog);PROG=prog;
 const k=K(),scale=b=>{if(b.t==='cycle')return{...b,pts:b.pts.map(p=>[p[0]*k,p[1]*k]),z:b.z*k,r:b.r*k,q:b.q*k,f:b.f*k,clear:b.clear*k};if(b.t==='g43')return{...b,x:b.x*k,y:b.y*k};if(b.g!==undefined){const o={...b,x:b.x*k,y:b.y*k,z:b.z*k};if(b.f&&!b.inv)o.f=b.f*k;if(b.g>1){o.i=b.i*k;o.j=b.j*k;}return o;}return b;};
 const m=mat();GCODE=(S.post==='siemens'?C.postSiemens:C.post)(prog.map(scale),{arcfit:SETS().arcfit!==false,wearComp:!!SETS().wearComp&&S.post!=='prototrak',restart:!!SETS().restart,units:S.units,clear:SETS().safeZ*k,post:S.post,name:S.hdr.name,progNo:SU()==='op2'?1002:1001,coolant:SETS().coolant,lineNums:S.lineNums,toolStop:S.toolStop,stopCode:S.stopCode||'M00',
  header:['MINI CAM BY RYAN NGUYEN '+S.hdr.date,'MACHINE '+mc.name+(S.rotary&&S.rotary!=='none'?' + '+C.ROTARIES.find(x=>x.id===S.rotary).name:''),'MATERIAL '+m.en,'STOCK '+fl(S.stock.x,3)+' X '+fl(S.stock.y,3)+' X '+fl(S.stock.z,3)+' '+ulab(),...(SU()==='op2'?['OP2 - FLIP PART 180 DEG ABOUT X','GRIP FINISHED SIDES - SOFT JAWS OR PARALLELS','X0 Y0 '+((ZN[ZFLIP[S.zero]||S.zero]||ZN.ll)[0])+' - Z0 FINISHED BOTTOM (TOP NOW) - REMOVE '+fl(op2Left(),3)+' '+ulab()]:[(S.ops.some(o=>o.on&&opSU(o)==='op2')?'OP1 - TOP SIDE':'OP1'),'X0 Y0 '+((ZN[S.zero]||ZN.ll)[0])+' - Z0 TOP OF FINISHED PART'])]});
 GCODE=postCustom(GCODE,prog);
 if(SU()==='op2'&&S.post!=='prototrak')GCODE=GCODE.replace(/^G54$/m,'G55').replace(/^(N\d+ )G54$/m,'$1G55');
 GCODE=gAscii(GCODE);if(S.explain)GCODE=explainG(GCODE);SEGS=C.simSegs(MPORIG||prog,1);if(MPORIG){const m=MP0(),n=Math.max(1,Math.min(48,Math.round(+m.n||1))),sr=stockRect(),dx=+m.dx||((sr[2]-sr[0])+0.75),dy=+m.dy||0,one=SEGS;SEGS=[];for(let i=0;i<n;i++)for(const q of one){const c=q.slice();c[0]+=i*dx;c[3]+=i*dx;c[1]+=i*dy;c[4]+=i*dy;SEGS.push(c);}}SEGS4=C.simSegs4(prog);const tc=prog.filter(b=>b.t==='tool').length;CT=C.cycleTime(SEGS,mc.rapid,tc,SETS().tcSec);
 const b=C.geomBox(S.geom||{loops:[],circles:[],opens:[]});if(S.geom&&(b[2]-b[0]>mc.tx||b[3]-b[1]>mc.ty))WARN.push(mc.name+': travel X'+mc.tx+' Y'+mc.ty+' in');try{axisLimitWarn().forEach(w_=>WARN.push(w_));}catch(_){}
 autoPar();const fc=fixtureCheck();if(fc&&fc.bad)WARN.push(t('fixBad'));{const pk=peakForce();if(pk.f>0&&C.fixtureHold(S.fixture)/pk.f<3)WARN.push(LANG==='vi'?'Lực giữ phôi thấp (hệ số an toàn < 3) — xem tab Đồ gá':'Low holding force (SF < 3) — see Fixtures');}if(fc&&fc.low)WARN.push(t('fixLow'));
 if(S.nc&&S.nc.on)try{ncApply();}catch(e){WARN.push('G-code: '+e.message);}
 SIMSTATE.dirty=true;MODEL=null;persist();
}

/* ================= open a G-code file and simulate it (G0–G3, R or IJK arcs, G17, G20/G21, G90/G91, G81–G89 cycles, T/M6) ================= */
const NCC={key:null,r:null};
function ncParseSim(text){const lines=String(text).split(/\r?\n/),segs=[],warn=[],tools=new Map();let mm=false,abs=true,mode=0,plane=17,f=0,ti=-1,tnum=null,pend=null,cyc=null,ret98=true,rPlane=null,clear=null,unk=new Set();
 let p=[0,0,1];const toIn=v=>mm?v/25.4:v,tIdx=n=>{let i=S.tools.findIndex(t=>+t.num===+n);if(i<0){i=S.tools.findIndex(t=>t.type==='flat'||t.type==='endmill');if(i<0)i=0;tools.set(n,{T:n,idx:i,found:false});}else tools.set(n,{T:n,idx:i,found:true});return i;};
 const add=(q,g,ff)=>{segs.push([p[0],p[1],p[2],q[0],q[1],q[2],g,ti,ff||0,-1]);p=q;};
 for(let ln=0;ln<lines.length;ln++){let L=lines[ln].replace(/\([^)]*\)/g,'').replace(/;.*$/,'').toUpperCase().replace(/\s+/g,'');if(!L||L[0]==='%'||L[0]==='O'&&!/[GXYZ]/.test(L.slice(1)))continue;
  const W={},G=[],M=[];const re=/([A-Z])([-+]?\d*\.?\d+)/g;let m;while((m=re.exec(L))){const k=m[1],v=+m[2];if(k==='G')G.push(v);else if(k==='M')M.push(v);else W[k]=v;}
  for(const g of G){if(g===20)mm=false;else if(g===21)mm=true;else if(g===90)abs=true;else if(g===91)abs=false;else if(g===17||g===18||g===19)plane=g;else if(g===98)ret98=true;else if(g===99)ret98=false;else if(g===80){cyc=null;mode=0;}
   else if(g===0||g===1||g===2||g===3)mode=g,cyc=null;else if([73,74,76,81,82,83,84,85,86,87,88,89].includes(g)){cyc=g;mode=-1;}else if(g===28||g===53||g===30){pend='home';}
   else if(![4,10,15,16,40,41,42,43,44,49,50,51,52,54,55,56,57,58,59,61,64,68,69,94,95,96,97,98,99,100,187,103,5,65,8,9,93].includes(Math.floor(g)))unk.add('G'+g);}
  if(W.T!=null){tnum=W.T;}
  if(M.includes(6)&&tnum!=null){ti=tIdx(tnum);const z=clear!=null?clear:Math.max(p[2],1);add([p[0],p[1],z],0);}
  else if(W.T!=null&&ti<0&&!G.length&&W.X==null){/* tool preselect */}
  if(W.F!=null)f=toIn(W.F);
  if(pend==='home'){pend=null;if(W.Z!=null||!('X' in W)){const z=clear!=null?clear:Math.max(p[2],1);if(z>p[2])add([p[0],p[1],z],0);}continue;}
  const has=W.X!=null||W.Y!=null||W.Z!=null;if(!has)continue;if(ti<0&&tnum!=null)ti=tIdx(tnum);if(ti<0){ti=tIdx(1);}
  const nx=W.X!=null?(abs?toIn(W.X):p[0]+toIn(W.X)):p[0],ny=W.Y!=null?(abs?toIn(W.Y):p[1]+toIn(W.Y)):p[1],nz=W.Z!=null?(abs?toIn(W.Z):p[2]+toIn(W.Z)):p[2];
  if(segs.length===0&&mode===0&&W.Z!=null&&clear==null)clear=nz;
  if(mode===-1&&cyc){// canned cycle at X Y
   if(W.R!=null)rPlane=abs?toIn(W.R):p[2]+toIn(W.R);const zb=W.Z!=null?(abs?toIn(W.Z):(rPlane??p[2])+toIn(W.Z)):(cyc.zb??nz);cyc={g:cyc.g||cyc,zb};const init=p[2],r=rPlane??init;
   add([nx,ny,p[2]],0);if(r<p[2])add([nx,ny,r],0);add([nx,ny,zb],1,f);add([nx,ny,ret98?Math.max(init,r):r],0);if(!ret98)p=[nx,ny,r];continue;}
  if(mode===0||mode===1){add([nx,ny,nz],mode,f);continue;}
  if(mode===2||mode===3){if(plane!==17){add([nx,ny,nz],1,f);warn.push('G18/G19');continue;}let cx,cy;
   if(W.R!=null){const r=toIn(W.R),dx=nx-p[0],dy=ny-p[1],d=Math.hypot(dx,dy);if(d<1e-9){continue;}const h=Math.sqrt(Math.max(0,r*r-d*d/4)),mx=(p[0]+nx)/2,my=(p[1]+ny)/2,ux=-dy/d,uy=dx/d,sg=((mode===2)!==(r<0))?-1:1;cx=mx+ux*h*sg;cy=my+uy*h*sg;}
   else{cx=p[0]+toIn(W.I||0);cy=p[1]+toIn(W.J||0);}
   const r=Math.hypot(p[0]-cx,p[1]-cy),a0=Math.atan2(p[1]-cy,p[0]-cx);let sw=Math.atan2(ny-cy,nx-cx)-a0;const full=Math.hypot(nx-p[0],ny-p[1])<1e-7;
   if(mode===3){while(sw<=1e-9)sw+=Math.PI*2;if(full)sw=Math.PI*2;}else{while(sw>=-1e-9)sw-=Math.PI*2;if(full)sw=-Math.PI*2;}
   const n=Math.max(4,Math.ceil(Math.abs(sw)/(Math.PI*2/48))),z0=p[2];for(let k=1;k<=n;k++){const a=a0+sw*k/n;add([cx+r*Math.cos(a),cy+r*Math.sin(a),z0+(nz-z0)*k/n],1,f);}continue;}}
 if(unk.size)warn.push((LANG==='vi'?'Bỏ qua mã: ':'Ignored codes: ')+[...unk].slice(0,8).join(' '));
 return{segs,warn,tools:[...tools.values()],mm,lines:lines.length};}
function ncApply(){const n=S.nc;if(!n||!n.on||!n.text)return false;const key=n.text.length+':'+n.text.slice(0,200)+n.text.slice(-200)+S.tools.map(t=>t.num+'/'+t.dia).join(',');if(NCC.key!==key){NCC.r=ncParseSim(n.text);NCC.key=key;}
 const R=NCC.r;GCODE=n.text;SEGS=R.segs.map(q=>q.slice());SEGS4=[];const mc=mach();CT=C.cycleTime(SEGS,mc.rapid,R.tools.length,SETS().tcSec);
 for(const t_ of R.tools)if(!t_.found)WARN.push((LANG==='vi'?'File G-code: T'+t_.T+' không có trong thư viện dao — mô phỏng bằng T'+S.tools[t_.idx].num:'G-code file: T'+t_.T+' is not in the tool library — simulated with T'+S.tools[t_.idx].num));R.warn.forEach(w=>WARN.push('G-code: '+w));return true;}
function ncBar(){const vi=LANG==='vi',n=S.nc;if(n&&n.on)return`<div class="card" style="--cc:#2457d6;padding:10px 12px;margin-bottom:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:13.5px">${vi?'Đang mô phỏng file':'Simulating file'} ${esc(n.name||'G-code')}</b><span class="sub" style="font-size:12px">${NCC.r?NCC.r.segs.length+(vi?' đoạn · ':' moves · ')+NCC.r.tools.map(t=>'T'+t.T).join(' '):''}${NCC.r&&NCC.r.mm?' · mm':''}</span><button class="btn sm" data-nc="pick" style="margin-left:auto">${vi?'Mở file khác':'Open another'}</button><button class="btn sm" data-nc="off">${vi?'Về chương trình app':'Back to app program'}</button></div>`;
 return`<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><button class="btn sm" data-nc="pick">${IC.save||''}${vi?'Mở file G-code (.nc) để mô phỏng':'Open a G-code file (.nc) to simulate'}</button></div>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nc]');if(!b)return;const a=b.dataset.nc;
 if(a==='off'){S.nc={...(S.nc||{}),on:false};buildProgram();render();return;}
 if(a==='use'&&NCV.d&&NCV.d.txt){S.nc={name:NCV.d.name||'G-code',text:NCV.d.txt,on:true};NCC.key=null;buildProgram();SIMSTATE.dirty=true;try{simInit();}catch(_){}render();window.scrollTo(0,0);return;}
 if(a==='pick'){const inp=document.createElement('input');inp.type='file';inp.accept='.nc,.tap,.gcode,.ngc,.cnc,.txt,.eia,.min,.h,.mpf,.iso,.ptp,text/plain';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const text=await f.text();if(text.length>8e6){toast(LANG==='vi'?'File quá lớn (> 8 MB)':'File too large (> 8 MB)');return;}
  S.nc={name:f.name,text,on:true};NCC.key=null;buildProgram();SIMSTATE.dirty=true;if(typeof simInit==='function')try{simInit();}catch(_){}render();const R=NCC.r;toast(R&&R.segs.length?(LANG==='vi'?'Đã mở '+f.name+' · '+R.segs.length+' đoạn':'Opened '+f.name+' · '+R.segs.length+' moves'):(LANG==='vi'?'Không đọc được chuyển động nào':'No moves found'));};inp.click();}});
function featLabelEN(f){if(f.kind==='holes')return'HOLES D'+f.dia.toFixed(4)+' X'+f.pts.length;return f.kind.toUpperCase()+' '+f.id;}
let regenT=0;function regen(){clearTimeout(regenT);regenT=setTimeout(()=>{buildProgram();if(S.tab==='cam')camRefresh();if(S.tab==='program'){renderOps();renderCode();drawView();}},120);}

/* ================= render shell ================= */
const isCadT=()=>S.tab==='cad'||S.tab==='solid';
const TABS=['program','draw','nest','tools','mat','fixtures','sim','calc','setup','fusion','learn','help','settings','look','about'];const navL=k=>k==='program'?'Auto':t(k);
const TABCOL={draw:'#0f766e',mat:'#6b737a',learn:'#c2410c',about:'#2457d6',help:'#3d8b37',settings:'#5c6b7a',nest:'#e39b00',program:'#2457d6',tools:'#ff6a13',fixtures:'#1c9b5f',sim:'#8b4fd6',calc:'#0a9bb0',setup:'#e0457b',fusion:'#ff6b00',solid:'#7c5cff'};
function lumi(h){const c=hexRGB(h);return(0.299*c[0]+0.587*c[1]+0.114*c[2])/255;}
const MTYPES=[['mill','Phay','Mill','#2457d6','<path d="M9 2h6v5H9zM12 7v6M8 13h8l-1 3H9zM4 21h16"/>'],['lathe','Tiện','Lathe','#0a9bb0','<circle cx="7" cy="12" r="4"/><path d="M11 12h9M16 9v6"/>'],['grind','Mài','Grinding','#c2410c','<circle cx="12" cy="8" r="5"/><path d="M3 18h18M5 21h14"/>'],['wire','Cắt dây EDM','Wire EDM','#e0457b','<path d="M12 2v20M7 7h10M7 17h10"/><path d="M9 11l3 2 3-2"/>'],['m3d','3D','3D','#1c9b5f','<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>'],['m4','Trục 4','4th axis','#0a7bb0','<ellipse cx="12" cy="12" rx="9" ry="4"/><path d="M12 8v8"/><path d="M17 5l3 3-3 3"/>'],['m5','5 trục','5-axis','#8b4fd6','<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3"/>']];
function mtypeOf(m){if(m.type==='cylgrind')return'grind';if(['lathe','grind','wire'].includes(m.type))return m.type;if(m.axes===5)return'm5';if(S.rotary&&S.rotary!=='none'&&m.rot){const r=C.ROTARIES.find(x=>x.id===S.rotary);return r&&r.five?'m5':'m4';}return S.millK==='m3d'?'m3d':'mill';}
function renderShell(){
 const PRI=['cad','solid','cam','program','sim'];$('#tabs').innerHTML=TABS.map(k=>`<button data-tab="${k}" class="${S.tab===k?'on':''} ${PRI.includes(k)?'':'sec'}" style="--c:${TABCOL[k]}" aria-label="${esc(navL(k))}"><span class="ti">${IC[k]}</span><span>${esc(navL(k))}</span></button>`).join('')+`<button class="more ${PRI.includes(S.tab)?'':'on'}" data-more="1" aria-label="${LANG==='vi'?'Thêm':'More'}"><span class="ti">${ico('more',21)}</span><span>${PRI.includes(S.tab)?(LANG==='vi'?'Thêm':'More'):esc(navL(S.tab))}</span></button>`;
 $('#selMat').innerHTML=C.MATERIALS.map(m=>`<option value="${m.id}" ${m.id===S.mat?'selected':''}>${esc(LANG==='vi'?m.vi:m.en)}</option>`).join('');
 $('#selMachine').innerHTML=MTYPES.map(([k,vi,en])=>{const L=C.MACHINES.filter(m=>mtypeOf(m)===k);return L.length?`<optgroup label="${esc(LANG==='vi'?vi:en)}">${L.map(m=>`<option value="${m.id}" ${m.id===S.machine?'selected':''}>${esc(m.name)}</option>`).join('')}</optgroup>`:'';}).join('');
 {const cur=mtypeOf(mach());$('#mtypes').innerHTML=MTYPES.map(([k,vi,en,col,ic])=>`<button data-mtype="${k}" class="${cur===k?'on':''}" style="--mc:${col}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>${esc(LANG==='vi'?vi:en)}</button>`).join('');}
 const mc=mach(),m=mat();$('#lblMach').textContent=t('machine')+' · '+mc.rpmMax+' rpm';$('#valMach').textContent=mc.name.replace(/^TRAK /,'').replace(/ \(.*\)$/,'');
 $('#lblMat').textContent=t('material');$('#valMat').textContent=LANG==='vi'?m.vi:m.en;const mi=$('#matIc');mi.style.background=`linear-gradient(135deg,${m.color},color-mix(in srgb,${m.color} 55%,#000))`;mi.querySelector('svg').setAttribute('stroke',lumi(m.color)>0.72?'#1d2328':'#fff');{const tg=$('#tagline');tg.textContent=(({cad:'Cad',cam:'Cam'})[S.tab]||navL(S.tab));tg.hidden=false;tg.className='pgname';}{const n=$('#ptName'),sb=$('#ptSub'),uc=$('#unitChip');if(n)n.textContent=S.hdr.name||'MINI CAM';if(sb)sb.textContent=document.documentElement.dataset.shell==='panel'?((({cad:'Cad',cam:'Cam'})[S.tab]||navL(S.tab))+' · '+(S.units==='mm'?'MM':'IN')+' · '+(mach().name||'').replace(/^(Haas|DMG MORI|TRAK|Okamoto) /,'').replace(/ \(.*\)$/,'')).toUpperCase():(({cad:'Cad',cam:'Cam'})[S.tab]||navL(S.tab));if(uc){uc.textContent=S.units==='mm'?'MM':'IN';uc.onclick=()=>{S.units=S.units==='mm'?'in':'mm';syncStock();buildProgram();persist();render();};}}$$('#langSeg button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));$$('#unitSeg button').forEach(b=>b.classList.toggle('on',b.dataset.hu===(S.units==='mm'?'mm':'in')));document.documentElement.lang=LANG;
}

/* ================= Fusion 360: add-in palette bridge ================= */
const FUS={info:null};
const fusOn=()=>!!(window.adsk&&typeof window.adsk.fusionSendData==='function');
window.fusionJavaScriptHandler={handle:function(action,data){try{if(action==='refresh'&&S.tab==='fusion')rFusion();}catch(_){}return 'OK';}};
function fusCall(act,data){return new Promise((res,rej)=>{try{const r=window.adsk.fusionSendData(act,JSON.stringify(data||{}));const done=v=>{try{res(JSON.parse(v||'{}'));}catch(e){res({ok:false,err:String(v)});}};if(r&&typeof r.then==='function')r.then(done,rej);else done(r);}catch(e){rej(e);}});}
async function fusPull(kind){const vi=LANG==='vi';if(!fusOn()){toast(vi?'Chỉ dùng được khi mở trong Fusion 360':'Only works inside Fusion 360');return;}
 toast(kind==='dxf'?(vi?'Đang lấy biên dạng…':'Reading profile…'):(vi?'Đang lấy khối 3D…':'Reading 3D body…'));let r;try{r=await fusCall(kind);}catch(e){r={ok:false,err:e.message};}
 if(!r.ok){toast((vi?'Fusion: ':'Fusion: ')+(r.err||'error').split('\n')[0]);return;}WARN=[];
 try{if(kind==='dxf'){S.meshT=null;importDXF(r.dxf,r.name,'auto');S.src='dxf';S.excl=[];}
  else{const T=C.parseSTL(new TextEncoder().encode(r.stl).buffer);let mx=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const t of T)for(let k=0;k<9;k+=3){for(let a=0;a<3;a++){mx[a]=Math.min(mx[a],t[k+a]);mx[a+3]=Math.max(mx[a+3],t[k+a]);}}
   const ext=Math.max(mx[3]-mx[0],mx[4]-mx[1],mx[5]-mx[2]),ratio=r.extCm>0?ext/r.extCm:10;const u=Math.abs(ratio-1)<0.05?'cm':Math.abs(ratio-0.3937)<0.03?'in':Math.abs(ratio-0.01)<0.002?'m':'mm';
   const M=C.meshLevels(T,1e-3);S.meshT=T;importMesh(M,r.name,u,null);}
  buildProgram();}catch(e){WARN.push(r.name+': '+e.message);}
 VIEW.fitted=false;S.tab='program';render();persist();toast(r.name);}
async function fusSaveNC(){const vi=LANG==='vi';if(!fusOn())return;const ext=S.ext||'nc',base=(S.hdr.name||'PART').toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,20)||'PART';
 let r;try{r=await fusCall('saveNC',{name:base+'.'+ext,code:GCODE});}catch(e){r={ok:false,err:e.message};}toast(r.ok?((vi?'Đã lưu: ':'Saved: ')+r.path):r.err==='cancelled'?(vi?'Đã huỷ':'Cancelled'):('Fusion: '+(r.err||'error').split('\n')[0]));}
async function fusZip(){const vi=LANG==='vi';toast(vi?'Đang đóng gói add-in…':'Packing the add-in…');
 const files=['index.html','app/01-core.js','app/02-ops.js','app/03-sim-setup.js','app/04-wire-grind.js','app/05-projects-fixtures.js','app/06-help-lathe.js','app/07-cad.js','app/08-cad3d-cam.js','app/09-model3d.js','app/10-shop.js','app/11-backup.js','engine.js','solid.js','simwasm.js','opsref.js','lessons.js','manifest.json','icon-192.png','icon-512.png','icon-180.png'],F=[];
 try{let py='';for(const u of['fusion/MiniCAM.py.txt','fusion/MiniCAM.py']){try{const r=await fetch(u,{cache:'no-store'});if(r.ok){py=await r.text();if(/def run\(/.test(py))break;}}catch(_){}}if(!/def run\(/.test(py))throw new Error('MiniCAM.py');F.push({name:'MiniCAM/MiniCAM.py',data:new TextEncoder().encode(py)});for(const u of['fusion/MiniCAMJob.py.txt','fusion/MiniCAMJob.py']){try{const r=await fetch(u,{cache:'no-store'});if(r.ok){const t_=await r.text();if(/def build_job/.test(t_)){F.push({name:'MiniCAM/MiniCAMJob.py',data:new TextEncoder().encode(t_)});break;}}}catch(_){}}
  F.push({name:'MiniCAM/MiniCAM.manifest',data:new TextEncoder().encode(JSON.stringify({autodeskProduct:'Fusion360',type:'addin',id:'6f1c2d4e-8a3b-4c5d-9e7f-0a1b2c3d4e5f',author:'Ryan Nguyen',description:{'':'MINI CAM — DXF / STL to G-code inside Fusion 360'},version:APP_VER,runOnStartup:true,supportedOS:'windows|mac',editEnabled:true},null,1))});
  for(const f of files){try{const b=await (await fetch(f,{cache:'no-store'})).arrayBuffer();F.push({name:'MiniCAM/app/'+f,data:new Uint8Array(b)});}catch(_){}}
  // toolbar icons for Fusion (16 / 32 / 64 px), drawn from the app icon
  const img=new Image();img.src='icon-192.png';await img.decode().catch(()=>{});for(const z of[16,32,64]){const c=document.createElement('canvas');c.width=c.height=z;const g=c.getContext('2d');try{g.drawImage(img,0,0,z,z);}catch(_){g.fillStyle='#ff7a1a';g.fillRect(0,0,z,z);}const blob=await new Promise(r=>c.toBlob(r,'image/png'));F.push({name:`MiniCAM/resources/${z}x${z}.png`,data:new Uint8Array(await blob.arrayBuffer())});}
  saveFile('MiniCAM-Fusion360.zip',makeZip(F),true);toast(vi?'Đã tạo MiniCAM-Fusion360.zip':'MiniCAM-Fusion360.zip ready');}
 catch(e){toast((vi?'Không đóng gói được: ':'Could not pack: ')+e.message);}}

/* ---- MINI CAM job → Fusion 360 (model, fixture, setup, tools, operations) ---- */
const uuid=()=>{try{return crypto.randomUUID();}catch(_){return'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));}};
function fusionJob(){if(!S.geom)return null;const T=thick(),sr=stockRect(),r4_=v=>+(+v).toFixed(5),P=pts=>pts.map(q=>[r4_(q[0]),r4_(q[1])]);
 const base=id=>String(id||'').replace(/~m$/,''),fb=id=>S.feats.find(f=>f.id===base(id));
 const opsOn=S.ops.filter(o=>o.on&&toolById(o.tool));const depthOf=f=>{const z=opsOn.filter(o=>base(o.feat)===f.id&&opSU(o)==='op1').map(o=>-(o.zBot||0));return z.length?Math.min(T,Math.max(...z)):(f.depth!=null?f.depth:T);};
 const prof=S.feats.filter(f=>f.kind==='profile'&&f.loop&&!f.bot);const b=prof.length?C.bbox(prof.flatMap(f=>f.loop)):sr;
 const cuts=S.feats.filter(f=>!f.bot&&(f.kind==='pocket'&&f.loop||f.kind==='holes'&&f.pts)).map(f=>f.kind==='holes'?{id:f.id,kind:'holes',dia:r4_(f.dia),pts:P(f.pts),depth:r4_(f.depth!=null?f.depth:depthOf(f))}:{id:f.id,kind:'pocket',loop:P(f.loop),islands:(f.islands||[]).map(P),depth:r4_(depthOf(f))});
 const used=new Set(opsOn.map(o=>o.tool));const tools=S.tools.filter(t=>used.has(t.id)).map(t=>{const o=opsOn.find(q=>q.tool===t.id);return{num:t.num,type:t.type,desc:t.desc,dia:t.dia,flutes:t.flutes,loc:t.loc,oal:t.oal,cornerR:t.cornerR,tipAngle:t.tipAngle,tipDia:t.tipDia,pitch:t.pitch,mat:t.mat,guid:uuid(),pguid:uuid(),preset:{rpm:o.rpm,feed:o.feed,plunge:o.plunge,doc:o.doc,woc:o.woc}};});
 const ops=opsOn.map((o,i)=>{const f=fb(o.feat),t=toolById(o.tool);return{name:`${i+1} ${opLabel(o.type,o)}`,type:o.type,setup:opSU(o),tool:t.num,rpm:o.rpm,feed:o.feed,plunge:o.plunge,doc:o.doc,woc:o.woc,leave:o.leave,cycle:o.cycle,feat:f?{kind:f.kind,loop:f.loop?P(f.loop):null,islands:(f.islands||[]).map(P),dia:f.dia,pts:f.pts?P(f.pts):null}:null};});
 const fx=S.fixture||{};
 return{app:'MINI CAM '+APP_VER,units:S.units==='mm'?'mm':'in',name:(S.hdr.name||S.dxfName||'MINI CAM job').replace(/\.\w+$/,''),thick:T,
  stock:{x0:sr[0],y0:sr[1],x1:sr[2],y1:sr[3],z0:-T,side:Math.max(0,((sr[2]-sr[0])-(b[2]-b[0]))/2),top:Math.max(0,(S.stock.z||T)-T)},
  outlines:prof.map(f=>P(f.loop)),cuts,tools,ops,fixture:{type:fx.type,parH:fx.parH,jawH:fx.jawH,vise:fx.vise},wcsPoint:S.zero==='c'?'top center':'top 1'};}
function fusionToolLib(){const J=fusionJob();if(!J)return null;const mm=J.units==='mm',k=mm?25.4:1;const TY={flat:'flat end mill',ball:'ball end mill',bull:'bull nose end mill',face:'face mill',chamfer:'chamfer mill',spot:'spot drill',drill:'drill',tap:'tap right hand',reamer:'reamer',threadmill:'thread mill',bore:'boring bar',engrave:'chamfer mill',cornerround:'radius mill',dovetail:'dovetail mill',lollipop:'lollipop mill'};
 const all=S.tools.map(t=>({...t,preset:(J.tools.find(x=>x.num===t.num)||{}).preset||{}}));
 return{data:all.map(t=>{const g={DC:t.dia*k,NOF:t.flutes||2,LCF:(t.loc||t.dia*3)*k,OAL:(t.oal||3)*k,SFDM:t.dia*k,LB:(t.oal||3)*0.6*k,'shoulder-length':(t.loc||t.dia*3)*1.05*k,RE:(t.type==='ball'?t.dia/2:t.cornerR||0)*k,HAND:true,CSP:false};
  if(['drill','spot'].includes(t.type))g.SIG=t.tipAngle||118;if(['chamfer','engrave'].includes(t.type)){g.TA=(t.tipAngle||90)/2;g['tip-diameter']=(t.tipDia||0)*k;}if(['tap','threadmill'].includes(t.type)){g.TP=(t.pitch||0.05)*k;g['thread-profile-angle']=60;}const pr=t.preset;
  return{type:TY[t.type]||'flat end mill',unit:mm?'millimeters':'inches',description:t.desc||'',guid:uuid(),BMC:t.mat==='hss'?'hss':'carbide',GRADE:'Mill Generic',vendor:'MINI CAM','product-id':'T'+t.num,geometry:g,
   'post-process':{number:t.num,'length-offset':t.num,'diameter-offset':t.num,turret:0,comment:t.desc||'','manual-tool-change':false,'break-control':false,live:true},
   'start-values':{presets:[{guid:uuid(),name:'MINI CAM',n:pr.rpm||5000,v_f:(pr.feed||20)*k,v_f_plunge:(pr.plunge||10)*k,v_f_ramp:(pr.feed||20)*k,'tool-coolant':'flood','use-stepdown':!!pr.doc,stepdown:(pr.doc||0)*k,'use-stepover':!!pr.woc,stepover:(pr.woc||0)*k}]}};}),version:13};}
async function fusSendJob(){const vi=LANG==='vi',J=fusionJob();if(!J){toast(vi?'Chưa có bản vẽ':'No drawing yet');return;}if(!fusOn()){fusJobZip();return;}
 toast(vi?'Đang dựng job trong Fusion…':'Building the job in Fusion…');let r;try{r=await fusCall('job',J);}catch(e){r={ok:false,err:e.message};}if(!r.ok)toast('Fusion: '+(r.err||'error').split('\n')[0]);}
async function fusJobZip(){const vi=LANG==='vi',J=fusionJob();if(!J){toast(vi?'Chưa có bản vẽ':'No drawing yet');return;}
 let src='';for(const u of['fusion/MiniCAMJob.py.txt','fusion/MiniCAMJob.py']){try{const r=await fetch(u,{cache:'no-store'});if(r.ok){src=await r.text();if(/def build_job/.test(src))break;}}catch(_){}}
 if(!/def build_job/.test(src)){toast(vi?'Không tải được mã script':'Could not load the script source');return;}
 const js=JSON.stringify(J).replace(/'''/g,"\\u0027\\u0027\\u0027");
 const nm='MiniCAM_Job',py=src+"\n\n# ---- job exported from "+J.app+" ----\nJOB = json.loads(r'''"+js+"''')\n\n\ndef run(context):\n    try:\n        build_job(JOB)\n    except Exception:\n        adsk.core.Application.get().userInterface.messageBox(traceback.format_exc())\n";
 const te=new TextEncoder(),F=[{name:nm+'/'+nm+'.py',data:te.encode(py)},{name:nm+'/'+nm+'.manifest',data:te.encode(JSON.stringify({autodeskProduct:'Fusion360',type:'script',author:'Ryan Nguyen',description:{'':'MINI CAM job → Fusion 360 (model, fixture, setup, tools, operations)'},supportedOS:'windows|mac',editEnabled:true},null,1))},{name:'MiniCAM-tools.json',data:te.encode(JSON.stringify(fusionToolLib(),null,1))}];
 const base=(J.name||'job').replace(/[^\w.-]+/g,'_').slice(0,30);saveFile(base+'-Fusion360.zip',makeZip(F),true);toast(vi?'Đã tạo script Fusion + thư viện dao':'Fusion script + tool library ready');}

function fusToolsJSON(){const L=fusionToolLib();if(!L){toast(LANG==='vi'?'Chưa có bản vẽ':'No drawing yet');return;}saveFile('MiniCAM-tools.json',JSON.stringify(L,null,1));}
function rFusion(){const vi=LANG==='vi',on=fusOn(),I=FUS.info;
 if(on&&!I){fusCall('hello').then(r=>{FUS.info=r;if(S.tab==='fusion')rFusion();}).catch(()=>{});}
 const step=(n,txt)=>`<li style="margin:0 0 8px">${txt}</li>`;
 $('#main').innerHTML=`<h1>Fusion 360</h1><p class="sub">${vi?'Chạy MINI CAM ngay trong Autodesk Fusion 360: lấy sketch / mặt phẳng / khối 3D từ Fusion, làm đường dao ở đây, lưu G-code ra máy.':'Run MINI CAM inside Autodesk Fusion 360: pull sketches, flat faces or bodies from Fusion, make toolpaths here and save the G-code.'}</p>
 <div class="card" style="--cc:${on?'#1c9b5f':'#6b737a'}"><h2>${on?(vi?'Đang chạy trong Fusion 360':'Running inside Fusion 360'):(vi?'Chưa chạy trong Fusion 360':'Not running inside Fusion 360')}</h2>
  ${on?`<p class="sub" style="margin:0 0 10px">${I?`${esc(I.doc||'')} · ${esc(I.units||'')} · ${I.sel||0} ${vi?'mục đang chọn':'selected'}`:'…'}</p>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="fusDxf">${IC.file}${vi?'Lấy biên dạng (DXF)':'Get profile (DXF)'}</button><button class="btn" data-act="fusStl">${IC.file}${vi?'Lấy khối 3D (STL)':'Get 3D body (STL)'}</button><button class="btn" data-act="fusNC" ${GCODE?'':'disabled'}>${IC.save}${vi?'Lưu G-code':'Save G-code'}</button><button class="btn" data-act="fusHello">↻</button></div>
  <p class="sub" style="margin:10px 0 0;font-size:13px">${vi?'Biên dạng: chọn sketch, profile hoặc một mặt phẳng trong Fusion rồi bấm. Khối 3D: chọn body (không chọn thì lấy cả thiết kế).':'Profile: select a sketch, profile or flat face in Fusion first. 3D body: select a body (nothing selected = whole design).'}</p>`
  :`<p style="margin:0">${vi?'Cài add-in bên dưới, rồi mở MINI CAM từ thanh công cụ của Fusion. Các nút lấy dữ liệu sẽ hiện ở đây.':'Install the add-in below, then open MINI CAM from the Fusion toolbar. The pull buttons appear here.'}</p>`}</div>
 <div class="card" style="--cc:#8b4fd6"><h2>${vi?'Đưa job sang Fusion 360':'Send the job to Fusion 360'}</h2>
  <p class="sub" style="margin:0 0 10px">${vi?'Dựng lại trong Fusion: mô hình chi tiết (biên ngoài, hốc, lỗ), ê tô / đồ gá, setup có phôi và gốc G54, thư viện dao (số dao, cỡ, tốc độ, bước) và các nguyên công đã bật — gắn sẵn hình (lỗ, đáy hốc, biên) khi tìm thấy.':'Rebuilds in Fusion: the part model (outline, pockets, holes), the vise / fixture, a setup with stock and G54 origin, the tool library (numbers, sizes, speeds, steps) and the enabled operations — with their geometry picked when it can be found.'}</p>
  ${S.geom?`<div class="kpi" style="margin-bottom:10px"><div><span>${vi?'Dao':'Tools'}</span><b>${new Set(S.ops.filter(o=>o.on).map(o=>o.tool)).size}</b></div><div><span>${vi?'Nguyên công':'Operations'}</span><b>${S.ops.filter(o=>o.on).length}</b></div><div><span>${vi?'Đồ gá':'Fixture'}</span><b class="kt">${esc(({vise:vi?'Ê tô':'Vise',softjaw:vi?'Má mềm':'Soft jaws',clamp:vi?'Kẹp':'Clamps',plate:vi?'Tấm gá':'Fixture plate',magnet:vi?'Bàn từ':'Magnet',vacuum:vi?'Hút chân không':'Vacuum',chuck4:vi?'Mâm cặp A':'A-axis chuck',tomb:vi?'Tháp gá':'Tombstone'})[(S.fixture||{}).type]||(S.fixture||{}).type||'—')}</b></div></div>
  <div class="row" style="gap:8px;flex-wrap:wrap">${on?`<button class="btn pri" data-act="fusJob">${IC.fusion}${vi?'Dựng job trong Fusion':'Build job in Fusion'}</button>`:''}<button class="btn ${on?'':'pri'}" data-act="fusJobZip">${IC.save}${vi?'Tải script Fusion (.zip)':'Download Fusion script (.zip)'}</button><button class="btn" data-act="fusTools">${IC.save}${vi?'Thư viện dao (.json)':'Tool library (.json)'}</button></div>
  ${on?'':`<p class="sub" style="margin:10px 0 0;font-size:13px">${vi?'Script: giải nén → Fusion: UTILITIES → ADD-INS → Scripts and Add-Ins → Scripts → + → chọn thư mục <b>MiniCAM_Job</b> → Run. Thư viện dao: MANUFACTURE → Tool Library → chuột phải Local → Import → chọn <b>MiniCAM-tools.json</b>.':'Script: unzip → Fusion: UTILITIES → ADD-INS → Scripts and Add-Ins → Scripts → + → pick the <b>MiniCAM_Job</b> folder → Run. Tool library: MANUFACTURE → Tool Library → right-click Local → Import → pick <b>MiniCAM-tools.json</b>.'}</p>`}`:`<p class="sub" style="margin:0">${vi?'Mở hoặc vẽ một chi tiết và tạo nguyên công trước.':'Open or draw a part and make operations first.'}</p>`}</div>
 <div class="card" style="--cc:#ff6a13"><h2>${vi?'Cài add-in MINI CAM':'Install the MINI CAM add-in'}</h2>
  <button class="btn pri" data-act="fusZip" style="margin-bottom:12px">${IC.save}${vi?'Tải add-in (.zip)':'Download add-in (.zip)'} · v${APP_VER}</button>
  <ol style="margin:0;padding-left:18px;line-height:1.5">
  ${step(1,vi?'Giải nén <b>MiniCAM-Fusion360.zip</b> — được thư mục <b>MiniCAM</b>.':'Unzip <b>MiniCAM-Fusion360.zip</b> — you get a <b>MiniCAM</b> folder.')}
  ${step(2,vi?'Chép thư mục <b>MiniCAM</b> vào thư mục AddIns của Fusion:<br><code>Windows: %appdata%\\Autodesk\\Autodesk Fusion 360\\API\\AddIns</code><br><code>Mac: ~/Library/Application Support/Autodesk/Autodesk Fusion 360/API/AddIns</code>':'Copy the <b>MiniCAM</b> folder into Fusion\'s AddIns folder:<br><code>Windows: %appdata%\\Autodesk\\Autodesk Fusion 360\\API\\AddIns</code><br><code>Mac: ~/Library/Application Support/Autodesk/Autodesk Fusion 360/API/AddIns</code>')}
  ${step(3,vi?'Trong Fusion: <b>UTILITIES → ADD-INS → Scripts and Add-Ins</b> (phím Shift+S) → tab <b>Add-Ins</b> → chọn <b>MiniCAM</b> → <b>Run</b>. Đánh dấu <b>Run on Startup</b> để tự mở mỗi lần.':'In Fusion: <b>UTILITIES → ADD-INS → Scripts and Add-Ins</b> (Shift+S) → <b>Add-Ins</b> tab → pick <b>MiniCAM</b> → <b>Run</b>. Tick <b>Run on Startup</b>.')}
  ${step(4,vi?'Nút <b>MINI CAM</b> nằm trong <b>UTILITIES → ADD-INS</b> (Design) và <b>MANUFACTURE → ADD-INS</b>. Bấm để mở khung MINI CAM bên phải.':'The <b>MINI CAM</b> button is in <b>UTILITIES → ADD-INS</b> (Design) and in <b>MANUFACTURE → ADD-INS</b>. Click it to open the MINI CAM panel on the right.')}
  ${step(5,vi?'Cập nhật: tải lại zip và chép đè thư mục cũ.':'To update: download the zip again and replace the folder.')}</ol></div>
 <div class="card" style="--cc:#2457d6"><h2>${vi?'Không cần add-in':'Without the add-in'}</h2>
  <ul style="margin:0;padding-left:18px;line-height:1.55">
  <li>${vi?'Fusion → chuột phải vào sketch → <b>Save As DXF</b> → mở file DXF trong MINI CAM (Auto → Nhập file).':'Fusion → right-click a sketch → <b>Save As DXF</b> → open it in MINI CAM (Auto → Import).'}</li>
  <li>${vi?'Fusion → <b>File → Export</b> → STEP hoặc STL → nhập vào MINI CAM để làm 3D.':'Fusion → <b>File → Export</b> → STEP or STL → import into MINI CAM for 3D work.'}</li>
  <li>${vi?'Ngược lại: bản vẽ trong Cad → nút <b>Script Fusion</b> tạo file .py để vẽ lại sketch trong Fusion.':'The other way: a Cad drawing → <b>Fusion script</b> makes a .py that redraws the sketch in Fusion.'}</li></ul></div>`;}
/* ================= NC file simulation: read any G-code (G0/G1/G2/G3, I J / R, G90/G91, G20/G21, drill cycles, T M06) ================= */
function ncParse(txt){const out=[],warn=[],tools=new Set();let x=0,y=0,z=0,abs=true,g=0,f=0,tool=0,mm=false,cyc=null,ret98=true,initZ=0,plane=17;const lines=txt.split(/\r?\n/);
 const seg=(b,k,li)=>{out.push({a:[x,y,z],b,g:k,t:tool,f,li});[x,y,z]=b;};
 lines.forEach((raw,li)=>{let s=raw.replace(/\(.*?\)/g,'').replace(/;.*$/,'').toUpperCase().trim();if(!s||s[0]==='%'||/^O\d/.test(s)&&!/[GXYZ]/.test(s.replace(/^O\d+/,'')))return;
  const W={},G=[];let m;const re=/([A-Z])\s*([-+]?\d*\.?\d+)/g;while((m=re.exec(s))){const k=m[1],v=+m[2];if(k==='G')G.push(v);else if(k==='M'){if(v===6&&W.T==null&&tool)tools.add(tool);}else W[k]=v;}
  if(W.T!=null){tool=W.T;tools.add(tool);}
  for(const q of G){if(q===90)abs=true;else if(q===91)abs=false;else if(q===20)mm=false;else if(q===21)mm=true;else if(q===17||q===18||q===19)plane=q;else if(q===98)ret98=true;else if(q===99)ret98=false;else if(q===80)cyc=null;else if([0,1,2,3].includes(q))g=q;else if([73,74,76,81,82,83,84,85,86,89].includes(q)){cyc={g:q};initZ=z;}}
  if(W.F!=null)f=W.F;if(G.some(q=>q===28||q===53||q===4||q===10||q===92))return;
  const has=['X','Y','Z'].some(k=>W[k]!=null);if(!has&&!(g>1&&(W.I!=null||W.J!=null)))return;
  const nx=W.X!=null?(abs?W.X:x+W.X):x,ny=W.Y!=null?(abs?W.Y:y+W.Y):y,nz=W.Z!=null?(abs?W.Z:z+W.Z):z;
  if(cyc&&(W.X!=null||W.Y!=null||W.Z!=null||W.R!=null)){if(W.Z!=null)cyc.z=W.Z;if(W.R!=null)cyc.r=W.R;const R=cyc.r??z,Zb=cyc.z??z;seg([nx,ny,Math.max(z,R)],0,li);if(z>R)seg([nx,ny,R],0,li);seg([nx,ny,Zb],1,li);seg([nx,ny,ret98?Math.max(initZ,R):R],0,li);return;}
  if(g===0||g===1){if(g===0&&nz<-1e-4&&(nx!==x||ny!==y)&&z<-1e-4)warn.push({li,msg:'G00 XY move below Z0'});seg([nx,ny,nz],g,li);return;}
  const ax=plane===17?[0,1,2,'I','J']:plane===18?[2,0,1,'K','I']:[1,2,0,'J','K'],P0=[x,y,z],P1=[nx,ny,nz];const u0=P0[ax[0]],v0=P0[ax[1]],u1=P1[ax[0]],v1=P1[ax[1]],w0=P0[ax[2]],w1=P1[ax[2]],cw=g===2;
  let cx,cy;if(W.R!=null){const dx=u1-u0,dy=v1-v0,d=Math.hypot(dx,dy),r=Math.abs(W.R);if(d<1e-9||r<d/2-1e-6){warn.push({li,msg:'Arc R too small'});seg([nx,ny,nz],1,li);return;}const h=Math.sqrt(Math.max(0,r*r-d*d/4)),mx=(u0+u1)/2,my=(v0+v1)/2,ux=-dy/d,uy=dx/d,sg=(cw?-1:1)*(W.R<0?-1:1);cx=mx+ux*h*sg;cy=my+uy*h*sg;}else{cx=u0+(W[ax[3]]||0);cy=v0+(W[ax[4]]||0);}
  const r0=Math.hypot(u0-cx,v0-cy),r1=Math.hypot(u1-cx,v1-cy);if(Math.abs(r0-r1)>Math.max(0.002,r0*0.01))warn.push({li,msg:'Arc radius mismatch '+r0.toFixed(4)+' / '+r1.toFixed(4)});
  let a0=Math.atan2(v0-cy,u0-cx),a1=Math.atan2(v1-cy,u1-cx);if(cw){while(a1>=a0-1e-9)a1-=2*Math.PI;}else{while(a1<=a0+1e-9)a1+=2*Math.PI;}const n=Math.max(4,Math.ceil(Math.abs(a1-a0)/(Math.PI/24)));
  for(let i=1;i<=n;i++){const a=a0+(a1-a0)*i/n,rr=r0+(r1-r0)*i/n,q=[0,0,0];q[ax[0]]=cx+rr*Math.cos(a);q[ax[1]]=cy+rr*Math.sin(a);q[ax[2]]=w0+(w1-w0)*i/n;seg(q,1,li);}});
 return{segs:out,warn,tools:[...tools],mm,lines};}
const NCV={d:null,k:0,play:false,yaw:-0.75,pitch:0.62,spd:3,acc:0};
function ncCard(){const vi=LANG==='vi',d=NCV.d;let st='';if(d){let lr=0,lf=0,tf=0;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const s_ of d.segs){const l=Math.hypot(s_.b[0]-s_.a[0],s_.b[1]-s_.a[1],s_.b[2]-s_.a[2]);if(s_.g===0)lr+=l;else{lf+=l;tf+=s_.f>0?l/s_.f:0;}for(let i=0;i<3;i++){b[i]=Math.min(b[i],s_.b[i]);b[i+3]=Math.max(b[i+3],s_.b[i]);}}const tm=tf+lr/(d.mm?7600:300);
  st=`${d.txt?`<button class="btn sm pri" data-nc="use" style="margin-top:8px">${vi?'Cắt phôi + kiểm va chạm với file này':'Cut the stock + check collisions with this file'}</button>`:''}<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px;font-size:13px"><span class="chip">${d.lines.length} ${vi?'dòng':'lines'}</span><span class="chip">${d.segs.length} ${vi?'đoạn':'moves'}</span><span class="chip">${vi?'Dao':'Tools'}: ${d.tools.map(t=>'T'+t).join(' ')||'—'}</span><span class="chip">${vi?'Cắt':'Feed'} ${fl(lf,1)} · ${vi?'Chạy nhanh':'Rapid'} ${fl(lr,1)} ${d.mm?'mm':'in'}</span><span class="chip">≈ ${Math.round(tm)} ${vi?'phút':'min'}</span><span class="chip">X ${fl(b[0],3)}…${fl(b[3],3)} · Y ${fl(b[1],3)}…${fl(b[4],3)} · Z ${fl(b[2],3)}…${fl(b[5],3)}</span></div>${d.warn.length?`<div class="warn" style="margin-top:8px">${d.warn.slice(0,6).map(w=>`⚠ ${vi?'Dòng':'Line'} ${w.li+1}: ${esc(w.msg)}`).join('<br>')}${d.warn.length>6?'<br>…':''}</div>`:''}`;}
 return`<div class="card" id="ncCard" style="--cc:#0a9bb0"><h2>${vi?'Mô phỏng file NC có sẵn':'Simulate an existing NC file'}</h2><p class="sub" style="margin:0 0 8px;font-size:13px">${vi?'Mở file .nc / .tap / .gcd / .txt (từ MINI CAM, Fusion, Mastercam…) để xem lại đường dao trước khi chạy máy: G0 / G1 / G2 / G3 (I J hoặc R), G90 / G91, chu trình khoan G81–G89, thay dao.':'Open a .nc / .tap / .gcd / .txt file (MINI CAM, Fusion, Mastercam…) and check the toolpath before running it: G0 / G1 / G2 / G3 (I J or R), G90 / G91, drill cycles G81–G89, tool changes.'}</p>
 <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn pri" data-ncv="open">${IC.file}${vi?'Mở file NC':'Open NC file'}</button><button class="btn" data-ncv="mine">${vi?'Chương trình hiện tại':'Current program'}</button></div>${st}
 ${d?`<div class="view" style="height:min(46vh,380px);margin-top:10px;position:relative;background:#11161b;border-radius:12px"><canvas id="ncCv" style="width:100%;height:100%;display:block;touch-action:none"></canvas><div class="ovl bl"><span class="pill" id="ncInfo"></span></div></div>
  <div class="row" style="gap:8px;margin-top:8px;align-items:center;flex-wrap:nowrap"><button class="ib sm" data-ncv="play" id="ncPlay">${NCV.play?IC.pause:IC.play}</button><input type="range" id="ncSl" min="0" max="${d.segs.length}" value="${NCV.k}" style="flex:1"><select id="ncSp">${[1,2,3,4,5,6].map(v=>`<option value="${v}" ${NCV.spd===v?'selected':''}>${['¼×','½×','1×','4×','16×','64×'][v-1]}</option>`).join('')}</select></div>
  <pre class="code" id="ncLine" style="margin-top:8px;max-height:96px;overflow:auto;font-size:12px"></pre>`:''}</div>`;}
function ncDraw(){const cv=$('#ncCv'),d=NCV.d;if(!cv||!d)return;const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#11161b';g.fillRect(0,0,W,H);
 const cy=Math.cos(NCV.yaw),sy=Math.sin(NCV.yaw),cp=Math.cos(NCV.pitch),sp=Math.sin(NCV.pitch);const pr=p=>{const X=p[0]*cy-p[1]*sy,Y=p[0]*sy+p[1]*cy;return[X,-(Y*sp+p[2]*cp)];};
 if(!NCV.fit||NCV.fit.key!==NCV.yaw+'|'+NCV.pitch+'|'+W+'|'+H){let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const s_ of d.segs)for(const p of[s_.a,s_.b]){const q=pr(p);a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);e=Math.max(e,q[1]);}const k=Math.min((W-24)/((c-a)||1),(H-34)/((e-b)||1));NCV.fit={key:NCV.yaw+'|'+NCV.pitch+'|'+W+'|'+H,k,ox:(W-(c-a)*k)/2-a*k,oy:(H-30-(e-b)*k)/2-b*k+4};}
 const F=NCV.fit,T=p=>{const q=pr(p);return[q[0]*F.k+F.ox,q[1]*F.k+F.oy];};
 {const o=T([0,0,0]),xa=T([F.k?40/F.k:1,0,0]),ya=T([0,F.k?40/F.k:1,0]),za=T([0,0,F.k?40/F.k:1]);[[xa,'#d93a3a'],[ya,'#1c9b5f'],[za,'#2457d6']].forEach(([q,c_])=>{g.strokeStyle=c_;g.lineWidth=2;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(q[0],q[1]);g.stroke();});}
 const TC=['#ffb020','#3fd08a','#4aa3ff','#e879f9','#ff7a59','#a3e635','#22d3ee','#f472b6'],ti=t=>TC[(d.tools.indexOf(t)+8)%8];
 const n=NCV.k;g.lineWidth=1;g.globalAlpha=0.18;g.strokeStyle='#8a939b';g.beginPath();for(let i=n;i<d.segs.length;i++){const s_=d.segs[i],a=T(s_.a),b=T(s_.b);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);}g.stroke();g.globalAlpha=1;
 let lastT=null,cur=null;g.lineWidth=1.4;for(let i=0;i<n;i++){const s_=d.segs[i],a=T(s_.a),b=T(s_.b);if(s_.g===0){g.setLineDash([4,3]);g.strokeStyle='#ff5a5a';}else{g.setLineDash([]);g.strokeStyle=ti(s_.t);}g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}g.setLineDash([]);
 const s_=d.segs[Math.max(0,n-1)];if(s_){const p=T(s_.b),top=T([s_.b[0],s_.b[1],s_.b[2]+(d.mm?25:1)]);g.strokeStyle='#e6ebef';g.lineWidth=5;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(top[0],top[1]);g.stroke();g.fillStyle='#ff6a13';g.beginPath();g.arc(p[0],p[1],4,0,7);g.fill();
  const ii=$('#ncInfo');if(ii)ii.textContent=`T${s_.t} · ${s_.g===0?'G00':'G01'} X${fl(s_.b[0],3)} Y${fl(s_.b[1],3)} Z${fl(s_.b[2],3)}${s_.g?' F'+fl(s_.f,1):''} · ${Math.round(n/d.segs.length*100)}%`;
  const ln=$('#ncLine');if(ln){const L=d.lines,i=s_.li,lo=Math.max(0,i-2),hi=Math.min(L.length,i+3);ln.innerHTML=L.slice(lo,hi).map((t_,j)=>`<span style="${lo+j===i?'background:#ff6a1355;color:#fff':'opacity:.6'}">${String(lo+j+1).padStart(5,' ')}  ${esc(t_)}</span>`).join('\n');}}
 const sl=$('#ncSl');if(sl)sl.value=n;}
function ncMount(){if(S.tab!=='sim'||$('#ncCard'))return;$('#main').insertAdjacentHTML('beforeend',ncCard());ncWire();ncDraw();}
function ncRefresh(){const c=$('#ncCard');if(!c)return;c.outerHTML=ncCard();ncWire();ncDraw();}
function ncLoad(txt,name){const vi=LANG==='vi';const d=ncParse(txt);d.txt=txt;if(!d.segs.length){toast(vi?'Không thấy đường chạy dao trong file':'No moves found in the file');return;}d.name=name;NCV.d=d;NCV.k=d.segs.length;NCV.play=false;NCV.fit=null;ncRefresh();toast((name?name+' · ':'')+d.segs.length+(vi?' đoạn':' moves'));}
function ncWire(){const cv=$('#ncCv');if(cv&&!cv._w){cv._w=1;let dr=null;cv.addEventListener('pointerdown',e=>{dr={x:e.clientX,y:e.clientY,yw:NCV.yaw,pt:NCV.pitch};cv.setPointerCapture(e.pointerId);});cv.addEventListener('pointermove',e=>{if(!dr)return;NCV.yaw=dr.yw+(e.clientX-dr.x)*0.01;NCV.pitch=Math.max(0,Math.min(1.5,dr.pt+(e.clientY-dr.y)*0.01));ncDraw();});cv.addEventListener('pointerup',()=>dr=null);new ResizeObserver(()=>{NCV.fit=null;ncDraw();}).observe(cv);}
 const sl=$('#ncSl');if(sl)sl.oninput=e=>{NCV.k=+e.target.value;NCV.play=false;const b=$('#ncPlay');if(b)b.innerHTML=IC.play;ncDraw();};const sp=$('#ncSp');if(sp)sp.onchange=e=>{NCV.spd=+e.target.value;};}
function ncLoop(){if(!NCV.play||!$('#ncCv')){NCV.play=false;return;}const d=NCV.d;NCV.acc+=Math.pow(4,NCV.spd-3);const n=Math.floor(NCV.acc);NCV.acc-=n;NCV.k=Math.min(d.segs.length,NCV.k+n);ncDraw();if(NCV.k>=d.segs.length){NCV.play=false;const b=$('#ncPlay');if(b)b.innerHTML=IC.play;return;}requestAnimationFrame(ncLoop);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ncv]');if(!b)return;const k=b.dataset.ncv;
 if(k==='open'){const inp=document.createElement('input');inp.type='file';inp.accept='.nc,.ncc,.tap,.gcd,.cam,.mpf,.txt,.ngc,.gcode,.eia,text/plain';inp.onchange=async()=>{const f=inp.files[0];if(f)ncLoad(await f.text(),f.name);};inp.click();return;}
 if(k==='mine'){try{buildProgram();}catch(_){}if(!GCODE){toast(LANG==='vi'?'Chưa có chương trình':'No program yet');return;}ncLoad(GCODE,S.hdr.name||'PROGRAM');return;}
 if(k==='play'&&NCV.d){if(NCV.k>=NCV.d.segs.length)NCV.k=0;NCV.play=!NCV.play;b.innerHTML=NCV.play?IC.pause:IC.play;if(NCV.play)requestAnimationFrame(ncLoop);}});

/* ---- several parts in one program: G54…G59 then G54.1 Pn (Fanuc) / G154 Pn (Haas), by tool or part by part ---- */
function MP0(){S.mp={n:1,start:1,order:'tool',...(S.mp||{})};return S.mp;}
function mpWcs(i){const k=MP0().start-1+i;return k<6?'G'+(54+k):(S.post==='haas'?'G154 P'+(k-5):'G54.1 P'+(k-5));}
let MPORIG=null;
function multiPart(prog){MPORIG=null;const m=MP0(),n=Math.max(1,Math.min(48,Math.round(+m.n||1)));if(n<2||S.post==='prototrak')return;MPORIG=prog.slice();
 const pre=[],groups=[];let cur=null;for(const b of prog){if(b.t==='tool'){cur={head:[b],body:[]};groups.push(cur);continue;}if(!cur){pre.push(b);continue;}if(b.t==='spin'&&!cur.body.length&&cur.head.length<3){cur.head.push({...b,first:false});continue;}cur.body.push(b);}
 const wl=i=>({t:'raw',lines:[mpWcs(i)]}),out=[...pre];
 if(m.order==='part'){for(let i=0;i<n;i++)for(const g of groups){out.push(...g.head,wl(i),...g.body);}}
 else for(const g of groups){out.push(...g.head);for(let i=0;i<n;i++){out.push(wl(i));out.push(...g.body.map(b=>b.t==='g43'&&i>0?{t:'raw',lines:['G00 G90 X'+(+b.x).toFixed(4)+' Y'+(+b.y).toFixed(4)]}:b));}}
 prog.length=0;prog.push(...out);}
/* ---- operation order: face → rough → finish → spot → drill → bore / ream → tap → chamfer, same tool kept together ---- */
function opRank(o){const t=o.type;if(t==='face')return 0;if(['adaptive','pocket','slot','rest','zigzag','surfRough','undercut'].includes(t))return 1;if(t==='contour')return(+o.leave>0)?1:2;if(['surfFinish','scallop','flow5','rotFinish'].includes(t))return 2;if(t==='spot')return 3;if(t==='drill')return 4;if(['bore','ream','circ'].includes(t))return 5;if(['tap','thread'].includes(t))return 6;if(['chamfer','radius','engrave','vcarve','deburr5'].includes(t))return 7;if(t==='probe')return -1;return 2;}
function opOrderOpt(){const vi=LANG==='vi',tc=L=>{let n=0,l=null;for(const o of L)if(o.on){if(o.tool!==l)n++;l=o.tool;}return n;};const before=tc(S.ops);
 const su=[...new Set(S.ops.map(o=>opSU(o)))],out=[];for(const u of su){const L=S.ops.filter(o=>opSU(o)===u),n=L.length,done=new Array(n).fill(false);
  /* o must wait for every earlier-ranked op on the same feature, and for any face op */
  const ok=j=>{for(let i=0;i<n;i++){if(done[i]||i===j)continue;const a=L[i],b=L[j];if(a.type==='face'&&b.type!=='face')return false;if(a.feat!=null&&a.feat===b.feat&&(opRank(a)<opRank(b)||(opRank(a)===opRank(b)&&i<j)))return false;}return true;};
  let last=null;for(let k=0;k<n;k++){let pick=-1;for(let j=0;j<n;j++)if(!done[j]&&ok(j)&&L[j].tool===last){pick=j;break;}if(pick<0)for(let j=0;j<n;j++)if(!done[j]&&ok(j)){pick=j;break;}if(pick<0)pick=done.indexOf(false);done[pick]=true;out.push(L[pick]);if(L[pick].on)last=L[pick].tool;}}
 const after=tc(out);if(after>=before){toast(vi?`Thứ tự đã tốt (${before} lần thay dao)`:`Order is already good (${before} tool changes)`);return;}
 S.ops=out;persist();buildProgram();render();toast(vi?`Thay dao: ${before} → ${after}`:`Tool changes: ${before} → ${after}`);}
function multiCard(){const vi=LANG==='vi',m=MP0(),n=Math.max(1,Math.round(+m.n||1));return`<div class="card" style="--cc:#0a9bb0"><h2>${vi?'Nhiều chi tiết · thứ tự':'Multiple parts · order'}</h2>
 <div class="fields"><label class="f">${vi?'Số chi tiết trên bàn':'Parts on the table'}<input inputmode="numeric" data-mp="n" value="${n}"></label><label class="f">${vi?'Gốc đầu tiên':'First offset'}<select data-mp="start">${[1,2,3,4,5,6].map(k=>`<option value="${k}" ${+m.start===k?'selected':''}>G${53+k}</option>`).join('')}</select></label><label class="f">${vi?'Khoảng cách gá X (mô phỏng)':'Fixture spacing X (simulation)'}<input inputmode="decimal" data-mp="dx" value="${m.dx??''}" placeholder="${vi?'tự động':'auto'}"></label><label class="f">${vi?'Khoảng cách gá Y':'Fixture spacing Y'}<input inputmode="decimal" data-mp="dy" value="${m.dy??''}" placeholder="0"></label><label class="f">${vi?'Cách chạy':'Run order'}<select data-mp="order"><option value="tool" ${m.order!=='part'?'selected':''}>${vi?'Theo dao (ít thay dao)':'By tool (fewer tool changes)'}</option><option value="part" ${m.order==='part'?'selected':''}>${vi?'Xong từng chi tiết':'Part by part'}</option></select></label></div>
 <p class="sub" style="margin:6px 0 0;font-size:12.5px">${n>1?(vi?'Gốc dùng: ':'Offsets: ')+Array.from({length:n},(_,i)=>mpWcs(i)).join(', ')+(S.post==='prototrak'?(vi?' — ProtoTRAK không hỗ trợ, chỉ ra 1 chi tiết':' — not on ProtoTRAK, one part only'):''):(vi?'1 chi tiết (G54). Tăng số để lặp chương trình cho nhiều ê-tô / gá.':'One part (G54). Raise it to repeat the program on several vises / fixtures.')}</p>
 <div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" data-mp="opt">⇅ ${vi?'Sắp thứ tự nguyên công (ít thay dao)':'Re-order operations (fewer tool changes)'}</button></div></div>`;}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-mp="opt"]');if(b)opOrderOpt();});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.mp||el.dataset.mp==='opt')return;const m=MP0(),k=el.dataset.mp;m[k]=k==='order'?el.value:(k==='dx'||k==='dy')?(el.value.trim()===''?'':+el.value):+el.value||1;persist();buildProgram();render();});
function render(){if(typeof CADV!=='undefined'&&CADV.sk&&S.tab!=='cad'&&typeof skFinish==='function')skFinish(false,true);if(typeof CADV!=='undefined'&&S.tab!=='solid'){CADV.face=null;CADV.tiMenu=null;}applySettings();$('#main').classList.toggle('wide',['cad','solid','cam'].includes(S.tab));document.body.classList.toggle('ws-on',['cad','solid','cam'].includes(S.tab));document.body.classList.remove('noscroll');document.body.style.setProperty('--tc',TABCOL[S.tab]||'#2457d6');renderShell();const fn={fusion:rFusion,draw:rDraw,mat:rMat,learn:rLearn,about:rAbout,settings:rSettings,look:rLook,help:rHelp,nest:rNest,program:rProgram,tools:rTools,fixtures:rFixtures,sim:rSim,calc:rCalc,setup:rSetup,cad:rCad,solid:rCad,cam:rCam}[S.tab];SIMSTATE.playing=false;$('#main').innerHTML='';fn();if(S.tab==='sim')try{ncMount();}catch(e){console.warn(e);}window.scrollTo(0,0);}
const inp=(k,v,attrs)=>`<label class="f">${esc(t(k))}<input inputmode="decimal" ${attrs||''} value="${esc(v)}"></label>`;

/* ----- program tab ----- */
function axCard(){const A=S.meshAx;if(!A)return'';const vi=LANG==='vi',side=A.holes.filter(h=>h.axis!=='Z'),mc=mach(),n=axesAvail();
 const lab={'3':vi?'3 trục':'3-axis','4':vi?'Trục 4 xoay chia độ ('+A.rotary+')':'4th axis indexed ('+A.rotary+')','5_32':vi?'5 trục 3+2':'5-axis 3+2'}[A.mode];
 const why=A.mode==='3'?(vi?'Mọi đặc trưng mở lên +Z'+(A.flip?' (lật mặt cho mặt dưới)':''):'All features open to +Z'+(A.flip?' (flip for the bottom)':'')):A.mode==='4'?(vi?'Các hướng vào dao đều vuông góc với trục '+(A.rotary==='A'?'X':'Y')+' → xoay '+A.rotary+' '+A.index.join('°, ')+'°':'All approach directions square to '+(A.rotary==='A'?'X':'Y')+' → index '+A.rotary+' '+A.index.join('°, ')+'°'):(vi?'Hướng vào dao không nằm trên một mặt xoay → nghiêng 3+2':'Directions not on one rotary plane → tilt 3+2');
 const need=A.mode==='3'?3:A.mode==='4'?4:5;
 return`<div class="card" style="--cc:#5c6bc0"><h2>${vi?'Hướng gia công đề nghị':'Suggested axis mode'}: ${lab}</h2><p style="margin:0">${esc(why)}</p>
 ${need>n?`<p style="color:#b54200;font-weight:700;margin:8px 0 0">${vi?`${mc.name} có ${n} trục: gá lại từng mặt (đứng chi tiết trong ê-tô), hoặc chọn máy có trục 4/5.`:`${mc.name} has ${n} axes: re-fixture per side (stand the part in the vise), or pick a 4/5-axis machine.`}</p>`:''}
 ${side.length?`<h3 style="margin:10px 0 4px">${vi?'Lỗ ngang tìm thấy trong mô hình':'Side holes found in the model'}</h3>${side.map(h=>`<div>Ø${h.dia.toFixed(4)} ${vi?'theo trục':'along'} ${h.axis} · ${vi?'tâm':'at'} ${h.at.map(v=>v.toFixed(3)).join(', ')} · ${h.through?(vi?'xuyên':'thru'):(vi?'sâu ':'deep ')+h.len.toFixed(3)}${C.TAPS.some(x=>Math.abs(x[3]-h.dia)<0.004)?` · ${vi?'có thể là lỗ taro':'maybe tapped'} ${C.TAPS.find(x=>Math.abs(x[3]-h.dia)<0.004)[0]}`:''}</div>`).join('')}<p class="sub" style="margin:6px 0 0;font-size:13px">${vi?'Lỗ ngang chưa tự lập trình: thêm nguyên công khoan với góc A/B, hoặc gá lại mặt bên.':'Side holes are not programmed yet: add a drill op with an A/B angle, or a side setup.'}</p>`:''}
 ${A.undercut>0.01?`<p class="sub" style="margin:6px 0 0">${vi?'Có mặt hướng xuống (lẹm) ~':'Down-facing surfaces ~'}${(A.undercut*100).toFixed(1)}% — ${vi?'cần lật mặt hoặc 5 trục.':'needs a flip or 5-axis.'}</p>`:''}</div>`;}
function jobBar(){const vi=LANG==='vi',on=S.ops.filter(o=>o.on),st=[
 ['import',vi?'Bản vẽ':'Model',!!S.geom,'M4 4h10l6 6v10H4z M14 4v6h6'],
 ['jStock',vi?'Phôi & điểm 0':'Stock & origin',S.stock.x>0,'M4 8l8-4 8 4v8l-8 4-8-4z'],
 ['jFix',vi?'Đồ gá':'Workholding',!!S.fixture.type,'M4 18h16M7 18V9h10v9M9 9V5h6v4'],
 ['jTools',vi?'Dao':'Tools',on.length>0&&on.every(o=>toolById(o.tool)),'M10 3h4v8l-2 3-2-3z M12 14v7'],
 ['jOps',vi?'Nguyên công':'Operations',on.length>0,'M5 6h14M5 12h14M5 18h9'],
 ['jSim',vi?'Mô phỏng':'Simulate',!!(SIM&&SIM.done),'M7 4l12 8-12 8z'],
 ['saveG',vi?'Kiểm tra & xuất':'Check & post',false,'M12 3v12M7 10l5 5 5-5M4 20h16']];
 return`<div class="jobbar" style="display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 14px;padding-bottom:2px">${st.map(([a,l,ok,ic],i)=>`<button data-act="${a}" style="flex:0 0 auto;display:flex;align-items:center;gap:6px;height:38px;padding:0 12px 0 6px;border-radius:999px;border:1px solid ${ok?'#1c9b5f':'var(--line)'};background:${ok?'color-mix(in srgb,#1c9b5f 12%,transparent)':'var(--panel2)'};color:inherit;font:600 13.5px/1 inherit;font-family:inherit;cursor:pointer"><span style="width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:${ok?'#1c9b5f':a==='saveG'?'#ff6a13':'var(--line)'};color:#fff;font-size:12px;font-weight:800">${ok?'✓':i+1}</span><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${ic}"/></svg>${l}</button>${i<st.length-1?'<span style="align-self:center;opacity:.4">›</span>':''}`).join('')}</div>`;}

/* ---------- job cost estimate ---------- */
const DENS={al:0.098,mic6:0.097,s:0.284,a2:0.284,ss:0.289,ci:0.26,brass:0.307,cu110:0.323,brz932:0.32,delrin:0.051,in718:0.296,ti64:0.16};
const MPRICE={al:4.5,mic6:5,s:2.2,a2:6,ss:6,ci:2,brass:7.5,cu110:9,brz932:12,delrin:6,in718:40,ti64:28};
const matKeyC=id=>DENS[id]!=null?id:id.startsWith('al')?'al':id.startsWith('ss')?'ss':id.startsWith('s')?'s':id;
function costCard(){if(!S.geom||!S.ops.length)return'';const vi=LANG==='vi',m=mat(),k=matKeyC(m.id),c=S.cost=Object.assign({rate:95,setup:30,qty:10,price:MPRICE[k]||5,tool:2},S.cost||{});
 const vol=S.stock.x*S.stock.y*S.stock.z,lb=vol*(DENS[k]||0.1),kg=lb*0.4536,metric=S.units==='mm',run=(CT||0)/60,op2=S.ops.some(o=>o.on&&opSU(o)==='op2');
 let run2=0;if(op2){const key=SU()+'|'+GCODE.length+'|'+S.ops.length;if(costCard._k!==key){try{const keep=SU();S.setup=keep==='op2'?'op1':'op2';buildProgram();costCard._v=(CT||0)/60;S.setup=keep;buildProgram();}catch(_){costCard._v=0;}costCard._k=SU()+'|'+GCODE.length+'|'+S.ops.length;}run2=costCard._v||0;}
 const runMin=run+run2,setupMin=c.setup*(op2?1.5:1),matC=lb*c.price*(metric?1:1),machC=(runMin/60)*c.rate,setupC=(setupMin/60)*c.rate/Math.max(1,c.qty),toolC=c.tool,unit=matC+machC+setupC+toolC;
 const F=(key,l,v,st)=>`<label class="f">${l}<input inputmode="decimal" data-cost="${key}" value="${v}" step="${st||1}"></label>`,$$m=v=>'$'+v.toFixed(2);
 return`<div class="card" style="--cc:#1c9b5f"><h2>${vi?'Ước giá thành':'Cost estimate'}</h2>
 <div class="kpi" style="margin-bottom:10px"><div><span>${vi?'Mỗi chi tiết':'Per part'}</span><b>${$$m(unit)}</b></div><div><span>${vi?'Cả lô':'Whole lot'} (${c.qty})</span><b>${$$m(unit*c.qty)}</b></div><div><span>${vi?'Thời gian máy / chi tiết':'Machine time / part'}</span><b>${fmtSec(runMin*60)}</b></div></div>
 <table class="ctab" style="width:100%;font-size:13.5px;border-collapse:collapse;margin-bottom:10px"><tr><td>${vi?'Phôi':'Stock'} ${fl(S.stock.x)}×${fl(S.stock.y)}×${fl(S.stock.z)} ${ulab()} · ${metric?kg.toFixed(2)+' kg':lb.toFixed(2)+' lb'}</td><td style="text-align:right">${$$m(matC)}</td></tr>
 <tr><td>${vi?'Chạy máy':'Machining'} ${fmtSec(runMin*60)} × $${c.rate}/h</td><td style="text-align:right">${$$m(machC)}</td></tr><tr><td>${vi?'Gá đặt':'Setup'} ${Math.round(setupMin)} ${vi?'phút':'min'} ÷ ${c.qty}</td><td style="text-align:right">${$$m(setupC)}</td></tr><tr><td>${vi?'Hao mòn dao':'Tool wear'}</td><td style="text-align:right">${$$m(toolC)}</td></tr></table>
 <div class="fields">${F('qty',vi?'Số lượng':'Quantity',c.qty)}${F('rate',vi?'Giá máy $/giờ':'Shop rate $/h',c.rate)}${F('setup',vi?'Gá đặt (phút)':'Setup (min)',c.setup)}${F('price',vi?`Giá phôi $/${'lb'}`:'Stock $/lb',c.price,0.1)}${F('tool',vi?'Dao $/chi tiết':'Tools $/part',c.tool,0.1)}</div>
 <p class="sub" style="margin:8px 0 0;font-size:12.5px">${vi?'Ước tính: thời gian lấy từ đường dao (có thay dao), phôi theo khối lượng riêng của vật liệu. Chưa tính thuế, vận chuyển, xử lý bề mặt.':'Estimate: time from the toolpaths (incl. tool changes), stock by material density. No tax, shipping or finishing included.'}</p></div>`;}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-cost]');if(!el)return;const v=+String(el.value).replace(',','.');if(isNaN(v)||v<0)return;S.cost=S.cost||{};S.cost[el.dataset.cost]=el.dataset.cost==='qty'?Math.max(1,Math.round(v)):v;persist();if(S.tab==='program')rProgram();});
function rProgram(){if(mach().type==='lathe'){rLathe();return;}if(['grind','cylgrind'].includes(mach().type)){rGrind();return;}if(mach().type==='wire'){rWire();return;}
 const z=S.zero;
 $('#main').innerHTML=`

 ${jobBar()}
 <div class="grid g2">
  <div class="grid" style="align-content:start">
   <div class="view" id="pv"><canvas id="pvc"></canvas>${S.geom?'':`<div class="empty"><div><p>${t('noPart')}</p><div class="row" style="justify-content:center"><button class="btn pri" data-act="import">${IC.file}${t('importAny')}</button><button class="btn" data-act="demo">${t('demo')}</button></div></div></div>`}
    <div class="ovl tr"><button class="mini" data-act="zIn" aria-label="zoom in">${IC.plus}</button><button class="mini" data-act="zOut" aria-label="zoom out">${IC.minus}</button><button class="mini" data-act="fit" aria-label="${t('fit')}">${IC.fit}</button><button class="mini" data-act="togglePaths" aria-label="${t('paths')}" style="${VIEW.paths?'color:var(--blue)':''}">${IC.path}</button></div>
    <div class="ovl bl"><span class="pill" id="pvInfo"></span></div>
    <div class="ovl tl"><div class="seg" id="pvMode"><button data-pv="2d" class="${VIEW.mode!=='3d'?'on':''}">${t('view2d')}</button><button data-pv="3d" class="${VIEW.mode==='3d'?'on':''}">${t('model3d')}</button></div></div></div>
   ${axCard()}${sideCard()}${costCard()}
   <div class="card"><h2 style="margin:0">${t('features')}</h2>${S.geom?`<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-act="stl">${IC.save}${t('exportStl')}</button><button class="btn sm" data-act="step">${IC.save}${LANG==='vi'?'Xuất STEP':'Export STEP'}</button></div>`:''}<p class="sub" style="margin:4px 0 8px;font-size:13px">${VIEW.mode==='3d'?t('fromDrawing'):''}</p><div class="feats">${S.feats.map(f=>`<button class="feat ${(S.excl||[]).includes(f.id)?'off':''}" data-feat="${f.id}"><i class="dot" style="background:${FEATCOL[f.kind]}"></i>${esc(featLabel(f))}${f.tap?' · '+esc(f.tap):''}${f.kind!=='profile'&&f.depth!==undefined?' · '+(f.depth==null?t('through'):'↧'+fl(f.depth,3)):''}</button>`).join('')||'<span class="sub">—</span>'}</div></div>

   <div class="row"><button class="btn pri" data-act="import" style="flex:1 1 220px;min-height:56px;justify-content:flex-start">${IC.file}<span style="display:grid;text-align:left;line-height:1.15">${t('importAny')}<small style="font-weight:500;opacity:.85;font-size:12.5px">${t('fmts')}</small></span></button><button class="btn" data-act="img">${IC.img}${t('refImg')}</button>${S.ref&&AIS?`<button class="btn go" data-act="aiRead" ${AIBUSY?'disabled':''}>${ico('ai')} ${AIBUSY?(LANG==='vi'?'Đang đọc ảnh…':'Reading…'):(LANG==='vi'?'Đọc ảnh bản vẽ bằng AI':'Read drawing image with AI')}</button>`:''}${S.geom||S.ref?`<button class="btn" data-act="renamePart">${ico('edit')} ${LANG==='vi'?'Đổi tên':'Rename'}</button>`:''}${S.geom||S.ref?`<button class="btn" data-act="clearPart" style="color:var(--bad);border-color:color-mix(in srgb,var(--bad) 40%,transparent)">${IC.del}${LANG==='vi'?'Xóa bản vẽ':'Remove drawing'}</button>`:''}</div>
   <div class="row" style="gap:6px;align-items:center"><b style="font-size:14px">${LANG==='vi'?'Chi tiết mẫu:':'Demo parts:'}</b>${[['demo','2.5D','#2457d6'],['demo3','3D','#1c9b5f'],['demo4',LANG==='vi'?'Trục 4':'4th axis','#0a9bb0'],['demo5',LANG==='vi'?'5 trục':'5-axis','#8b4fd6']].map(([a,l,c])=>`<button class="btn sm" data-act="${a}" style="border-color:${c};color:${c};font-weight:700">${l}</button>`).join('')}</div>
   <div class="row"><label class="chip">${t('dxfUnits')} <select id="dxfU"><option value="auto">${t('auto')}</option><option value="in">in</option><option value="mm">mm</option></select></label><label class="chip">${t('pdfScale')} 1 : <input id="pdfSc" inputmode="decimal" value="${S.pdfScale||1}" style="width:48px;border:0;background:none;font:inherit;font-size:16px"></label>${PDFDOC?`<button class="btn sm" data-act="pdfPick">PDF · ${LANG==='vi'?'trang':'sheet'} ${(S.pdfPage||0)+1}/${PDFDOC.pages.length}</button>`:''}</div>${S.pdfInfo&&S.src==='pdf'?`<p class="sub" style="margin:6px 0 0;font-size:12.5px">PDF: ${fl(S.pdfInfo.W,3)} × ${fl(S.pdfInfo.H,3)}${S.pdfInfo.thick?' × '+fl(S.pdfInfo.thick,3):''} · ${LANG==='vi'?'tỉ lệ':'scale'} ${esc(S.pdfInfo.how||'')}</p>`:''}
   <p class="sub" style="margin:0;font-size:13.5px">${S.src==='pdf'?t('pdfNote'):S.src==='mesh'?t('meshNote'):t('dwgNote')}${S._ren?` · <input id="partName" class="inp" style="width:220px;display:inline-block" value="${esc(S.hdr.name||S.dxfName||'')}" placeholder="${LANG==='vi'?'Tên bản vẽ / chi tiết':'Drawing / part name'}"> <button class="btn sm pri" data-act="renameOk">OK</button>`:(S.hdr.name||S.dxfName?' · <b>'+esc(S.hdr.name||S.dxfName)+'</b>':'')}</p>
   ${S.ref?`<img src="${S.ref}" alt="" style="max-width:100%;border-radius:12px;border:1px solid var(--line)">`:''}
   <div class="card"><h2>${t('gcode')}</h2><div id="codeBox"></div></div>
  </div>
  <div class="grid" style="align-content:start">
   ${projCard()}
   <div class="card"><h2>${t('stock')}</h2>
    <div class="row" style="margin-bottom:10px"><div class="seg" id="unitSeg"><button data-u="in" class="${S.units==='in'?'on':''}">inch</button><button data-u="mm" class="${S.units==='mm'?'on':''}">mm</button></div></div>
    <div class="fields">${inp('sx',fl(S.stock.x),'data-b="stock.x" data-u="L"')}${inp('sy',fl(S.stock.y),'data-b="stock.y" data-u="L"')}${inp('sz',fl(S.stock.z),'data-b="stock.z" data-u="L"')}${inp('face',fl(S.stock.face),'data-b="stock.face" data-u="L"')}${inp('partT',fl(S.stock.part),'data-b="stock.part" data-u="L"')}${inp('sideA',fl((S.def||DEF0).side??0.125),'data-b="def.side" data-u="L"')}</div>
    <div class="row" style="margin-top:8px;gap:14px"><label class="row" style="gap:8px;font-weight:700;font-size:14.5px"><span class="sw"><input type="checkbox" data-defsw="stockAuto" ${(S.def||DEF0).stockAuto?'checked':''}><i></i></span>${LANG==='vi'?'Phôi tự động':'Auto stock'}</label><label class="row" style="gap:8px;font-weight:600;font-size:14px"><span class="sw"><input type="checkbox" data-defsw="stdRound" ${(S.def||DEF0).stdRound!==false?'checked':''}><i></i></span>${LANG==='vi'?'Làm tròn cỡ chuẩn':'Round to standard'}</label></div>
    <p class="sub ro" id="stockWhy" style="margin:6px 0 0;font-size:13px;line-height:1.55">${stockWhy()}</p>
    <h3 style="margin-top:14px">${t('zero')}</h3><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="position:relative;width:180px;height:120px;margin:12px 14px"><div style="position:absolute;inset:0;border:2px solid var(--line);border-radius:8px;background:color-mix(in srgb,#5b83ea 14%,transparent)"></div>${['tl','tc','tr','ml','c','mr','ll','bc','lr'].map((k,i)=>{const cx=(i%3)*50,cy=Math.floor(i/3)*50;return`<button data-z="${k}" title="${esc(ZN[k][LANG==='vi'?1:0])}" aria-label="${esc(ZN[k][LANG==='vi'?1:0])}" style="position:absolute;left:${cx}%;top:${cy}%;transform:translate(-50%,-50%);width:${z===k?34:26}px;height:${z===k?34:26}px;border-radius:50%;border:2px solid ${z===k?'#d93a3a':'var(--line)'};background:${z===k?'conic-gradient(#14181c 0 25%,#fff 0 50%,#14181c 0 75%,#fff 0)':'var(--panel)'};cursor:pointer;padding:0;box-shadow:0 1px 4px #0003"></button>`;}).join('')}</div>
 <div><b style="font-size:17px">${esc(ZN[z][LANG==='vi'?1:0])}</b><div class="sub" style="font-size:13px">${LANG==='vi'?'Bấm 1 trong 9 điểm':'Tap one of the 9 points'}</div></div></div>
    <p class="sub" style="margin:8px 0 0;font-size:13.5px">${t('z0')}</p></div>
   <div class="card"><h2>${t('defs')}</h2>${(()=>{const D={...DEF0,...(S.def||{})};const L=(k,p)=>inp(k,fl(D[p]),`data-b="def.${p}" data-u="L"`);const sw=(k,p)=>`<label class="row" style="gap:8px;font-weight:600;font-size:14px;min-height:46px"><span class="sw"><input type="checkbox" data-defsw="${p}" ${D[p]?'checked':''}><i></i></span>${t(k)}</label>`;
    return`<div class="fields">${L('grip','grip')}${L('safety','safety')}${L('roughDoc','roughDoc')}${L('finLeave','finLeave')}${L('pocketDepth','pocketDepth')}
    <label class="f">${t('roughMethod')}<select data-b="def.roughMethod" data-u="S"><option value="contour" ${D.roughMethod==='contour'?'selected':''}>${t('byContour')}</option><option value="adaptive" ${D.roughMethod==='adaptive'?'selected':''}>${t('byAdaptive')}</option></select></label>
    <label class="f">${t('drillCycle')}<select data-b="def.drillCycle" data-u="S">${[['auto','Auto (G81/G83)'],['G81','G81'],['G82','G82'],['G83','G83'],['G73','G73']].map(([v,l])=>`<option value="${v}" ${D.drillCycle===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
    <div class="row" style="margin-top:6px">${sw('finFull','finFull')}</div>
    <p class="sub" style="margin:6px 0 0;font-size:13px"><span class="ro">${t('sz')} = ${fl(S.stock.part,3)} + ${fl(S.stock.face,3)} + ${fl(D.grip,3)} + ${fl(D.safety,3)} = <b>${fl(S.stock.part+S.stock.face+D.grip+D.safety,3)}</b></span> · ${t('axisNote')}</p>
    <button class="btn sm" style="margin-top:8px" data-act="auto">${IC.bolt}${t('autoProg')}</button>`;})()}</div>
   <div class="card" style="--cc:#ff6a13">${perfUI()}</div>
   ${tplCard()}
   <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">${t('ops')}</h2><div class="row"><button class="btn sm" data-act="auto">${IC.bolt}${t('autoProg')}</button><button class="btn sm" data-act="addOp">${IC.plus}</button></div></div><div class="ops" id="ops"></div></div>
  </div></div>`;
 renderOps();renderCode();initView();
}
