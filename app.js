(function app(){
 const C=window.PracticeCore,$=id=>document.getElementById(id),main=$("app");
 const KEY="codelab-cpp-2026-v2", LEGACY_KEY="codelab-cpp-2026-v1";
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||"null");}catch{return null;}};
 const current=read(KEY), legacy=read(LEGACY_KEY), old=current||{}, state={codes:old.codes||{},results:old.results||{},clocks:old.clocks||{},custom:old.custom||null,minutes:old.minutes||legacy?.minutes||90,safeMode:current?!!old.safeMode:!!legacy?.safeMode};
 let bank,base,exam=null,qi=0,busy=false,hint=false,customInput="",runResult=null,view="home";
 const editorViews=new Map();
 function rememberEditor(){const ed=$("editor");if(ed?.dataset?.editingKey)editorViews.set(ed.dataset.editingKey,{start:ed.selectionStart,end:ed.selectionEnd,top:ed.scrollTop,left:ed.scrollLeft});}
 const local=(location.hostname==="localhost"||location.hostname==="127.0.0.1")&&new URLSearchParams(location.search).get("judge")==="local";
 $("judge-label").textContent=local?"C++17 · Local":"C++17 · Online";
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){console.warn(e);}}
 const question=id=>bank.questions.find(q=>q.id===id);
 const qNow=()=>question(exam.questions[qi]);
 const key=(e,index)=>e.id+"::"+e.questions[index];
 const currentKey=()=>key(exam,qi);
 const result=(e,i)=>{const saved=state.results[key(e,i)],q=question(e.questions[i]);return saved&&saved.total===q.tests.length&&Array.isArray(saved.tests)&&saved.tests.length===saved.total?{...saved,score:C.levels[q.level].points*saved.passed/saved.total}:null;};
 const score=e=>e.questions.reduce((s,id,i)=>s+(result(e,i)?.score||0),0);
 const ac=e=>e.questions.filter((id,i)=>{const r=result(e,i);return r&&r.passed===r.total;}).length;
 const attempted=e=>e.questions.filter((id,i)=>result(e,i)).length;
 const pill=l=>`<span class="pill ${l}">${C.levels[l].label}</span>`;
 const button=(label,action,cls="secondary",extra="")=>`<button class="button ${cls}" data-action="${action}" ${extra}>${label}</button>`;
 function download(name,content,type="text/plain;charset=utf-8"){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function modal(html){$("modal-content").innerHTML=html;$("modal").showModal();}
 function showHome(){
   if(busy)return;rememberEditor();view="home";exam=null;hint=false;runResult=null;
   const solved=bank.exams.reduce((s,e)=>s+ac(e),0), total=bank.exams.reduce((s,e)=>s+e.questions.length,0), finished=bank.exams.filter(e=>ac(e)===e.questions.length).length;
   main.innerHTML=`<section class="home-hero"><div><div class="eyebrow">LUYỆN THI LẬP TRÌNH CƠ BẢN</div><h1>Thực chiến C++<br><span>sẵn sàng vào phòng thi.</span></h1><p>Luyện đúng cấu trúc cuối kỳ: 3 câu, 10 điểm. Các tình huống thực tế chỉ dùng nhập xuất, tính toán, if-else, vòng lặp, hàm, mảng, chuỗi và struct.</p><div class="actions">${button("Bắt đầu luyện tập →","start","primary")}${button("Tạo đề từ ngân hàng","generate")}</div></div><div class="hero-panel"><div class="hero-panel-top"><span>Tiến độ của bạn</span><span class="status-dot">●</span></div><strong>${solved}<small> / ${total}</small></strong><p>Câu đạt điểm tối đa</p><div class="progress"><i style="width:${solved/total*100}%"></i></div><div class="mini-stats"><div><b>${bank.exams.length}</b>Đề luyện tập</div><div><b>${bank.questions.length}</b>Câu khác nhau</div><div><b>${finished}</b>Đề hoàn thành</div></div></div></section>
   <section class="section-heading"><div><h2>Chọn đề luyện tập</h2><p>Câu 1: Cơ bản (4đ) · Câu 2: Mảng (4đ) · Câu 3: Struct (2đ)</p></div><label class="minutes">Thời gian <select id="minutes">${[45,60,90,120,150].map(m=>`<option value="${m}" ${state.minutes===m?"selected":""}>${m} phút</option>`).join("")}</select></label></section>
   <div class="exam-grid">${bank.exams.map((e,i)=>`<article class="exam-card"><div class="card-top"><span class="exam-index">ĐỀ ${String(i+1).padStart(2,"0")}</span><span class="card-score">${attempted(e)?C.fmt(score(e))+"/10":"Chưa làm"}</span></div><h3>${esc(e.subtitle||e.title)}</h3><div class="card-questions">${e.questions.map(id=>{const q=question(id);return `<div><i class="dot ${q.level}"></i><span>${esc(q.title)}</span><small>${C.fmt(C.levels[q.level].points)}đ</small></div>`;}).join("")}</div><div class="card-bottom"><span>${ac(e)}/${e.questions.length} câu đạt tối đa</span>${button(attempted(e)||state.clocks[e.id]?"Tiếp tục →":"Làm đề →","open","small",`data-index="${i}"`)}</div></article>`).join("")}</div>
   <section class="notice"><b>Chế độ luyện tập</b><p>Điểm và code được lưu trên trình duyệt của bạn, không cần đăng nhập. Khi chạy hoặc nộp trên web, code và dữ liệu vào được gửi tới dịch vụ Wandbox để biên dịch C++17. Các test được lưu trong ngân hàng công khai; đây không phải hệ thống thi bảo mật.</p></section>`;
   $("minutes").onchange=e=>{state.minutes=Number(e.target.value);save();};
 }
 function openExam(e,i=0){
   if(busy||!e)return;exam=e;qi=i;view="exam";hint=false;runResult=null;customInput=qNow().tests[0].input;
   if(!state.clocks[e.id])state.clocks[e.id]={end:Date.now()+state.minutes*60000,minutes:state.minutes};
   save();renderExam();window.scrollTo(0,0);
 }
 function timer(){
   if(!exam||view!=="exam"||!$("clock"))return;
   const seconds=(state.clocks[exam.id].end-Date.now())/1000;
   $("clock").textContent=C.formatTime(seconds);
   $("clock").classList.toggle("expired",seconds<=0);
   $("clock").title=seconds<=0?"Hết thời gian mô phỏng; bạn vẫn có thể luyện tiếp.":"Đồng hồ luyện tập";
 }
 function renderResult(q,r){
   if(!r){const oldResult=state.results[currentKey()];return `<div class="empty-result">${oldResult?"Ngân hàng test đã cập nhật. Code cũ vẫn được lưu; hãy nộp lại để tính điểm theo bộ test mới.":"Chưa nộp bài. Nhấn <b>Nộp bài</b> để kiểm tra tất cả test case."}</div>`;}
   return `<div class="result-summary"><div><strong>${r.passed}/${r.total}</strong><small> test đúng</small></div><div><strong>${C.fmt(r.score)}/${C.fmt(C.levels[q.level].points)}</strong><small> điểm</small></div><span>${new Date(r.date).toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"})}</span></div>
   <div class="test-list">${r.tests.map((t,i)=>`<details ${t.status!=="AC"&&i===r.tests.findIndex(x=>x.status!=="AC")?"open":""}><summary><b>Test ${i+1}${i===0?" · Ví dụ":""}</b><span class="verdict ${esc(t.status)}">${esc(t.status)}</span></summary><div class="test-content"><div><label>Input</label><pre>${esc(q.tests[i].input)}</pre></div><div><label>Output mong đợi</label><pre>${esc(q.tests[i].output)}</pre></div><div><label>Output của bạn</label><pre>${esc(t.output||"(trống)")}</pre></div>${t.stderr?`<div><label>Thông báo trình biên dịch / thực thi</label><pre>${esc(t.stderr)}</pre></div>`:""}</div></details>`).join("")}</div>`;
 }
 function renderRun(){
   if(!runResult)return `<span class="muted">Kết quả chạy thử sẽ xuất hiện ở đây.</span>`;
   return `<span class="verdict ${runResult.status==="OK"?"AC":esc(runResult.status)}">${runResult.status==="OK"?"Đã chạy":esc(runResult.status)}</span><pre>${esc(runResult.output||"(không có output)")}</pre>${runResult.stderr?`<pre>${esc(runResult.stderr)}</pre>`:""}`;
 }
 function renderExam(){
   rememberEditor();
   const q=qNow(),r=result(exam,qi);
   main.innerHTML=`<section class="exam-header"><div class="exam-heading"><button class="back" data-action="home">← Tất cả đề</button><h1>${esc(exam.title)} <span>· ${esc(exam.subtitle||"Luyện tập")}</span></h1><p>${ac(exam)}/${exam.questions.length} câu đạt tối đa · Điểm lần nộp gần nhất: <b>${C.fmt(score(exam))}/10</b></p></div><div class="timer"><span>THỜI GIAN CÒN LẠI</span><strong id="clock">--:--:--</strong><button data-action="restart-clock" class="link-mini">Đặt lại</button></div></section>
   <nav class="question-nav">${exam.questions.map((id,i)=>{const x=question(id),a=result(exam,i);return `<button data-action="question" data-index="${i}" class="question-tab ${i===qi?"active":""}"><span class="q-number">${i+1}</span><span><b>${esc(x.title)}</b><small>${C.levels[x.level].label} · ${C.fmt(C.levels[x.level].points)}đ</small></span>${a?`<em class="${a.passed===a.total?"ok":"partial"}">${C.fmt(a.score)}đ</em>`:""}</button>`;}).join("")}</nav>
   <div class="workspace"><article class="statement panel"><div class="panel-title"><span>ĐỀ BÀI</span>${pill(q.level)}</div><h2>${esc(q.title)}</h2><div class="tags">${q.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div><div class="body-text">${esc(q.desc)}</div>${q.level==="hard"?'<div class="requirement">Câu 3: bắt buộc dùng mảng struct. Web kiểm tra có khai báo struct cơ bản, sau đó chấm kết quả input/output.</div>':""}<h3>Input</h3><div class="body-text">${esc(q.input)}</div><h3>Output</h3><div class="body-text">${esc(q.output)}</div><h3>Ví dụ</h3><div class="sample"><div><div class="sample-label">INPUT <button data-action="copy-input">Sao chép</button></div><pre>${esc(q.tests[0].input)}</pre></div><div><div class="sample-label">OUTPUT</div><pre>${esc(q.tests[0].output)}</pre></div></div><button class="hint-button" data-action="hint">${hint?"▾ Ẩn gợi ý":"▸ Xem gợi ý tư duy"}</button>${hint?`<div class="hint">${esc(q.hint||"Hãy tách dữ liệu, xử lý từng trường hợp và thử các giá trị biên.")}</div>`:""}</article>
   <section class="coding panel"><div class="panel-title editor-title"><span>TRÌNH SOẠN THẢO</span><span class="language">C++17</span></div><div class="editor-toolbar"><span class="editor-file"><span class="editor-file-mark">C++</span> main.cpp</span><div class="editor-file-actions"><button data-action="download-code">Tải code</button><button data-action="reset-code">Đặt lại</button></div></div><div class="cpp-controls"><button type="button" id="cpp-suggest" aria-pressed="true" title="Bật/tắt đề xuất tự động">Gợi ý: bật</button><span class="cpp-size"><button type="button" id="cpp-font-down" aria-label="Giảm cỡ chữ">A−</button><span id="cpp-font-size">14px</span><button type="button" id="cpp-font-up" aria-label="Tăng cỡ chữ">A+</button></span><span class="cpp-shortcut" title="Ctrl + Space mở gợi ý; Tab / Shift + Tab thụt dòng; Esc đóng gợi ý">Ctrl + Space · Gợi ý</span></div><div class="cpp-editor" id="cpp-shell"><div class="cpp-gutter" aria-hidden="true"><div class="cpp-gutter-inner"></div></div><div class="cpp-surface"><pre class="cpp-highlight" aria-hidden="true"><code></code></pre><textarea id="editor" wrap="off" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Code C++" aria-autocomplete="list" aria-controls="cpp-completion" placeholder="Viết chương trình C++ ở đây"></textarea></div><div class="cpp-complete" id="cpp-completion" role="listbox" aria-label="Gợi ý C++" hidden></div></div><div class="editor-bottom"><span id="editor-status">Tự động lưu trên trình duyệt</span><span id="lines">1 dòng · Cột 1</span></div><div class="submit-bar"><small>${local?"Chấm trên máy của bạn":'<label title="Biên dịch riêng từng test, dùng khi cần đối chiếu kết quả"><input type="checkbox" id="safe-mode" '+(state.safeMode?'checked':'')+'> Chấm riêng từng test</label>'}</small><div>${button("Chạy thử","run")}${button(state.safeMode&&!local?"Nộp bài":"Nộp nhanh →","submit","primary")}</div></div>
   <div id="job-status" role="status" aria-live="polite"></div>
   <details class="custom-run" ${runResult?"open":""}><summary>Chạy với input tự nhập</summary><textarea id="custom-input" spellcheck="false" aria-label="Input chạy thử">${esc(customInput)}</textarea><div id="run-output">${renderRun()}</div></details>
   <div class="grading"><h3>Kết quả chấm <small>· ${q.tests.length} test</small></h3>${renderResult(q,r)}</div></section></div>
   <div class="bottom-nav">${button("← Câu trước","prev","secondary",qi===0?"disabled":"")}${button(qi===exam.questions.length-1?"Tổng kết đề":"Câu tiếp →",qi===exam.questions.length-1?"summary":"next","primary")}</div>`;
   const ed=$("editor");ed.value=state.codes[currentKey()]??C.starter;
   const editingKey=currentKey();ed.dataset.editingKey=editingKey;
   const prior=editorViews.get(editingKey);
   if(prior){ed.setSelectionRange(Math.min(prior.start,ed.value.length),Math.min(prior.end,ed.value.length));ed.scrollTop=prior.top;ed.scrollLeft=prior.left;}
   else if(state.codes[editingKey]===undefined||state.codes[editingKey]===C.starter){const blank=ed.value.indexOf("\n    \n");if(blank!==-1)ed.setSelectionRange(blank+5,blank+5);}
   const saveCode=value=>{state.codes[editingKey]=value;save();};
   const setPosition=(total,line,col)=>{$("lines").textContent="Dòng "+line+", cột "+col+" · "+total+" dòng";};
   if(window.CppEditor){
     try{window.CppEditor.mount(ed,{change:saveCode,status:setPosition});}
     catch(e){console.warn("Không khởi động được trình soạn thảo nâng cao",e);initPlainEditor();}
   }else initPlainEditor();
   function initPlainEditor(){
     $("cpp-shell").classList.remove("is-enhanced");
     document.querySelector(".cpp-controls").hidden=true;
     const updateLines=()=>{$("lines").textContent=ed.value.split("\n").length+" dòng";};
     updateLines();
     ed.addEventListener("input",()=>{saveCode(ed.value);updateLines();});
     ed.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();ed.setRangeText("    ",ed.selectionStart,ed.selectionEnd,"end");ed.dispatchEvent(new Event("input"));}});
   }
   $("custom-input").oninput=e=>customInput=e.target.value;
   if($("safe-mode"))$("safe-mode").onchange=e=>{state.safeMode=e.target.checked;save();renderExam();};
   timer();setBusy(busy);
 }
 function switchQ(i){if(busy||i<0||i>=exam.questions.length)return;qi=i;hint=false;runResult=null;customInput=qNow().tests[0].input;renderExam();}
 function setBusy(v){
   busy=v;document.querySelectorAll("[data-action],#home,#browse,#manage").forEach(el=>{if(el.tagName==="BUTTON")el.disabled=v||(el.dataset.action==="prev"&&qi===0);});
   if($("editor"))$("editor").readOnly=v;if($("custom-input"))$("custom-input").disabled=v;if($("safe-mode"))$("safe-mode").disabled=v;
 }
 async function judge(graded){
   if(busy)return;
   const q=qNow(),k=currentKey(),code=$("editor").value;
   state.codes[k]=code;save();
   if(graded&&q.level==="hard"&&!C.hasStructDefinition(code)){$("job-status").textContent="Câu 3 bắt buộc khai báo và sử dụng struct. Chưa thấy định nghĩa struct trong code; hãy kiểm tra lại. Điểm cũ không thay đổi."; $("job-status").className="error-message";return;}
   setBusy(true);$("job-status").textContent="Đang kết nối trình chấm…";$("job-status").className="working";
   try{
     const inputs=graded?q.tests.map(t=>t.input):[customInput];
     const rs=await C.run(code,inputs,(done,n,mode)=>{const el=$("job-status");if(el)el.textContent=`${mode==="batch"?"Chấm nhanh (gom test)":mode==="local"?"Chấm trên máy":"Chấm từng test"} · ${done}/${n} test`;},{fast:!state.safeMode,expected:graded?q.tests.map(t=>t.output):undefined});
     if(graded){state.results[k]=C.assess(q,rs);save();}else runResult=rs[0];
     setBusy(false);renderExam();
     $("job-status").textContent=graded?"Đã chấm xong.":"Đã chạy xong."; $("job-status").className="success-message";
     if(!graded)document.querySelector(".custom-run").open=true;
   }catch(e){setBusy(false);$("job-status").className="error-message";$("job-status").textContent=e.message+" Hãy thử lại sau. Lần chấm trước không bị thay đổi.";}
 }
 function generate(){
   if(busy)return;
   const pool=l=>bank.questions.filter(q=>q.level===l);
   const choose=arr=>arr[Math.floor(Math.random()*arr.length)].id;
   if(bank.exams.length>=500){alert("Ngân hàng đã đủ 500 đề.");return;}
   const existing=new Set(bank.exams.map(e=>e.questions.join("|")));
   let qs;
   for(let i=0;i<500;i++){const ids=[choose(pool("easy")),choose(pool("medium")),choose(pool("hard"))];if(!existing.has(ids.join("|"))){qs=ids;break;}}
   if(!qs){alert("Đã hết tổ hợp mới. Hãy nhập thêm câu hỏi.");return;}
   const e={id:"mix-"+Date.now(),title:"Đề "+String(bank.exams.length+1).padStart(2,"0"),subtitle:"Đề luyện tập tổng hợp",questions:qs};
   bank={...bank,exams:[...bank.exams,e]};state.custom=bank;save();openExam(e);
 }
 function manage(){
   if(busy)return;modal(`<h2>Quản lý ngân hàng đề</h2><p>Thêm đề mới bằng tệp JSON hoặc tạo tổ hợp từ các câu đã có. Các đề thêm trên đây chỉ lưu ở trình duyệt này. Muốn mọi người đều nhận đề mới, cập nhật tệp <code>data/bank.json</code> trên GitHub.</p><div class="modal-actions">${button("Tải ngân hàng JSON","export","primary")}${button("Nhập / thêm đề JSON","import")}${button("Tạo tổ hợp mới","generate")}</div><p class="muted">Tệp JSON có hai mảng <code>questions</code> và <code>exams</code>. Mỗi đề có đúng 3 câu: cơ bản, mảng, struct theo thứ tự 4–4–2 điểm. JSON phải có version: 2. Mỗi câu có 2–20 test gồm input và output. ID mới không được trùng nội dung khác. Tải ngân hàng để xem cấu trúc mẫu.</p>${legacy?`<p class="muted">Dữ liệu luyện tập của bản 4 câu vẫn được giữ riêng trong trình duyệt.</p>${button("Tải bản sao dữ liệu cũ","legacy-export")}`:""}`);
 }
 function summary(){
   modal(`<h2>Kết quả ${esc(exam.title)}</h2><div class="summary-score">${C.fmt(score(exam))}<small>/10 điểm</small></div><div class="summary-list">${exam.questions.map((id,i)=>`<div><span>${i+1}. ${esc(question(id).title)}</span><b>${result(exam,i)?C.fmt(result(exam,i).score):"Chưa nộp"} / ${C.fmt(C.levels[question(id).level].points)}đ</b></div>`).join("")}</div><p>${ac(exam)}/${exam.questions.length} câu đúng toàn bộ test. Bạn có thể quay lại sửa và nộp lại bất cứ lúc nào.</p>${button("Về ngân hàng đề","home","primary")}`);
 }
 function closeModal(){if($("modal").open)$("modal").close();}
 $("modal-close").onclick=closeModal;
 $("browse").onclick=showHome;$("home").onclick=e=>{e.preventDefault();showHome();};$("manage").onclick=manage;
 $("import-file").onchange=async e=>{
   const f=e.target.files[0];e.target.value="";if(!f)return;
   try{
     if(f.size>4000000)throw Error("Tệp quá lớn.");
     const added=JSON.parse(await f.text());
     if(added.version!==2||!Array.isArray(added.questions)||!Array.isArray(added.exams))throw Error("Cần JSON version 2 theo cấu trúc 3 câu; hãy tải ngân hàng mẫu.");
     const merge=(a,b)=>{const map=new Map(a.map(x=>[x.id,x]));for(const x of b){if(!x||typeof x.id!=="string")throw Error("Thiếu ID.");if(map.has(x.id)&&JSON.stringify(map.get(x.id))!==JSON.stringify(x))throw Error("ID bị trùng nhưng nội dung khác: "+x.id);map.set(x.id,x);}return [...map.values()];};
     const b=C.validate({version:2,questions:merge(bank.questions,added.questions),exams:merge(bank.exams,added.exams)});
     bank=b;state.custom=b;save();closeModal();showHome();alert("Đã cập nhật ngân hàng: "+bank.exams.length+" đề, "+bank.questions.length+" câu.");
   }catch(err){alert("Không nhập được: "+err.message);}
 };
 document.addEventListener("click",async e=>{
   const el=e.target.closest("[data-action]");if(!el||busy||el.disabled)return;
   switch(el.dataset.action){
     case "home":closeModal();showHome();break;
     case "start":openExam(bank.exams.find(e=>ac(e)<e.questions.length)||bank.exams[0]);break;
     case "open":openExam(bank.exams[Number(el.dataset.index)]);break;
     case "generate":closeModal();generate();break;
     case "export":download("bank.json",JSON.stringify(bank,null,2)+"\n","application/json");break;
     case "legacy-export":if(legacy)download("codelab-ban-4-cau.json",JSON.stringify(legacy,null,2)+"\n","application/json");break;
     case "import":$("import-file").click();break;
     case "question":switchQ(Number(el.dataset.index));break;
     case "prev":switchQ(qi-1);break;
     case "next":switchQ(qi+1);break;
     case "summary":summary();break;
     case "restart-clock":if(confirm("Đặt lại đồng hồ? Code và kết quả vẫn được giữ.")){state.clocks[exam.id].end=Date.now()+state.clocks[exam.id].minutes*60000;save();timer();}break;
     case "hint":hint=!hint;renderExam();break;
     case "copy-input":try{await navigator.clipboard.writeText(qNow().tests[0].input);el.textContent="Đã sao chép";}catch{customInput=qNow().tests[0].input;$("custom-input").value=customInput;document.querySelector(".custom-run").open=true;}break;
     case "download-code":download(qNow().id+".cpp",$("editor").value);break;
     case "reset-code":if(confirm("Xóa code đang viết ở câu này? Kết quả lần chấm trước vẫn được giữ.")){state.codes[currentKey()]=C.starter;editorViews.delete(currentKey());delete $("editor").dataset.editingKey;save();renderExam();}break;
     case "submit":judge(true);break;
     case "run":judge(false);break;
   }
 });
 async function init(){
   try{
     const response=await fetch("./data/bank.json?v=7",{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);
     base=C.validate(await response.json());bank=base;
     if(!current&&legacy){
       // Only migrate retained questions with exactly the same test data. Keep the entire older key intact.
       const map={"final-2::h15b":"exam-8::h15b","final-6::h12b":"exam-6::h12b","final-7::h11b":"exam-6::h11b","final-8::h16b":"exam-8::h16b","final-9::h18b":"exam-9::h18b","final-11::h22b":"exam-11::h22b","final-12::h23":"exam-12::h23","final-14::m15":"exam-15::m15","final-14::h28b":"exam-14::h28b"};
       for(const [dest,src] of Object.entries(map)){
         if(typeof legacy.codes?.[src]==="string")state.codes[dest]=legacy.codes[src];
         const r=legacy.results?.[src];const q=bank.questions.find(x=>x.id===dest.split("::")[1]);
         if(r&&q&&r.total===q.tests.length&&Array.isArray(r.tests)&&r.tests.length===r.total&&Number.isInteger(r.passed)&&r.passed>=0&&r.passed<=r.total&&(q.level!=="hard"||C.hasStructDefinition(legacy.codes?.[src]||"")))state.results[dest]={...r,score:C.levels[q.level].points*r.passed/r.total};
       }
       save();
     }
     if(state.custom){try{const c=C.validate(state.custom);const extraQ=c.questions.filter(q=>!base.questions.some(x=>x.id===q.id));const extraE=c.exams.filter(e=>!base.exams.some(x=>x.id===e.id));bank=C.validate({version:2,questions:[...base.questions,...extraQ],exams:[...base.exams,...extraE]});}catch(e){console.warn("Không tải được đề tự tạo:",e);}}
     showHome();setInterval(timer,500);
   }catch(e){main.innerHTML=`<div class="loading">Không tải được ngân hàng đề: ${esc(e.message)}. Hãy mở website qua GitHub Pages (không mở trực tiếp tệp index.html) hoặc chạy judge.py.</div>`;}
 }
 init();
})();
