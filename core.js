window.PracticeCore=(function core(){
 const levels={easy:{label:"Dễ",points:1.5},medium:{label:"Trung bình",points:2.5},hard:{label:"Khó",points:3}};
 const starter='#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
 const normalize=s=>String(s??"").trim().split(/\s+/).join(" ");
 const validate=b=>{
   if(!b||!Array.isArray(b.questions)||!Array.isArray(b.exams)||!b.questions.length||!b.exams.length||b.questions.length>500||b.exams.length>500)throw Error("Ngân hàng không đúng cấu trúc.");
   const ids=new Set(), examIds=new Set();
   for(const q of b.questions){
     if(!q||typeof q.id!=="string"||!q.id||ids.has(q.id)||!Object.hasOwn(levels,q.level)||!["title","desc","input","output"].every(k=>typeof q[k]==="string"&&q[k].trim())||!Array.isArray(q.tags)||q.tags.some(t=>typeof t!=="string")||!Array.isArray(q.tests)||q.tests.length<2||q.tests.length>20||q.tests.some(t=>!t||typeof t.input!=="string"||typeof t.output!=="string"||t.input.length>20000||t.output.length>20000))throw Error("Câu hỏi không hợp lệ: "+(q?.id||"?"));
     ids.add(q.id);
   }
   for(const e of b.exams){
     if(!e||typeof e.id!=="string"||!e.id||examIds.has(e.id)||typeof e.title!=="string"||!Array.isArray(e.questions)||e.questions.length!==4||new Set(e.questions).size!==4||e.questions.some(id=>!ids.has(id)))throw Error("Đề không hợp lệ: "+(e?.id||"?"));
     if(e.questions.map(id=>b.questions.find(q=>q.id===id).level).join(",")!=="easy,medium,hard,hard") throw Error("Mỗi đề cần đúng thứ tự Dễ, Trung bình, Khó, Khó.");
     examIds.add(e.id);
   }
   return b;
 };
 const formatTime=seconds=>{
   const s=Math.max(0,Math.ceil(seconds));
   return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":");
 };
 const fmt=n=>Number(n.toFixed(2)).toLocaleString("vi-VN",{maximumFractionDigits:2});
 const fetchJSON=async(url,opt={},ms=50000)=>{
   const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),ms);
   try { const r=await fetch(url,{...opt,signal:ctrl.signal}); if(!r.ok)throw Error(r.status===429?"Dịch vụ đang giới hạn lượt chạy (HTTP 429). Hãy đợi một lát.":"HTTP "+r.status); return await r.json(); }
   catch(err){throw Error(err.name==="AbortError"?"Dịch vụ phản hồi quá lâu.":"Không kết nối được dịch vụ chấm: "+err.message);}
   finally{clearTimeout(tm);}
 };
 let compiler;
 async function getCompiler(){
   if(compiler)return compiler;
   try{
     const list=await fetchJSON("https://wandbox.org/api/list.json",{},12000);
     const gcc=list.filter(c=>c.language==="C++"&&/^gcc[- ]/.test(c.name));
     compiler=gcc.find(c=>c.name==="gcc-head")||gcc.find(c=>/^gcc-1[345]\./.test(c.name))||gcc[0];
     if(!compiler)throw Error("Không tìm thấy GCC C++.");
   }catch(e){compiler={name:"gcc-head"};}
   return compiler;
 }
 async function onlineRun(code,input){
   const c=await getCompiler();
   const d=await fetchJSON("https://wandbox.org/api/compile.json",{
     method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({compiler:c.name,code,stdin:input,save:false,"compiler-option-raw":"-std=c++17"})
   });
   if(typeof d.status==="undefined"&&!d.signal&&!d.compiler_error)throw Error("Dịch vụ trả kết quả không hợp lệ.");
   const output=d.program_output||"", stderr=[d.compiler_error,d.program_error,d.signal].filter(Boolean).join("\n");
   let status="OK";
   if(d.signal)status=/time|SIGXCPU|SIGKILL/i.test(d.signal)?"TLE":"RE";
   else if(String(d.status)!=="0")status=d.compiler_error&&!d.program_output&&!d.program_error?"CE":"RE";
   else if(d.compiler_error&&/fatal error:|(?:^|\n).*error:/m.test(d.compiler_error)&&!d.program_output)status="CE";
   return {status,output,stderr};
 }
 async function run(code,inputs,onProgress){
   if(!code.trim())throw Error("Bạn chưa nhập code.");
   if(code.length>100000)throw Error("Code quá dài (tối đa 100.000 ký tự).");
   const local=location.hostname==="localhost"||location.hostname==="127.0.0.1";
   if(local && new URLSearchParams(location.search).get("judge")==="local"){
     onProgress?.(0,inputs.length);
     const d=await fetchJSON("./api/run",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code,inputs})},120000);
     if(d.error)throw Error(d.error);
     if(!Array.isArray(d.results)||d.results.length!==inputs.length)throw Error("Máy chấm local trả kết quả thiếu.");
     return d.results;
   }
   // First test checks compilation before making any more requests.
   // Remaining tests are independent, with a maximum of four active requests.
   // Keep results at their original test index even if responses arrive out of order.
   const total=inputs.length;
   if(!total||total>20)throw Error("Số lượng test không hợp lệ.");
   const results=new Array(total);
   let done=0;
   onProgress?.(done,total);
   const first=await onlineRun(code,inputs[0]);
   results[0]=first;
   if(first.status==="CE"){
     results.fill(first);
     onProgress?.(total,total);
     return results;
   }
   onProgress?.(++done,total);
   let next=1, failure=null;
   async function worker(){
     while(!failure&&next<total){
       const i=next++;
       try{
         results[i]=await onlineRun(code,inputs[i]);
         onProgress?.(++done,total);
       }catch(err){
         // Do not schedule more calls after a network/rate-limit failure.
         // Let existing calls settle before re-enabling the submission button.
         if(!failure)failure=err;
       }
     }
   }
   await Promise.all(Array.from({length:Math.min(4,total-1)},()=>worker()));
   if(failure)throw failure;
   return results;
 }
 function assess(q,results){
   if(results.length!==q.tests.length)throw Error("Kết quả chấm thiếu test.");
   const limit=s=>String(s??"").length>16000?String(s).slice(0,16000)+"\n[… đã rút gọn phần hiển thị …]":String(s??"");
   const tests=results.map((r,i)=>({status:r.status==="OK"?(normalize(r.output)===normalize(q.tests[i].output)?"AC":"WA"):r.status,output:limit(r.output),stderr:limit(r.stderr)}));
   const passed=tests.filter(t=>t.status==="AC").length;
   return {tests,passed,total:tests.length,score:levels[q.level].points*passed/tests.length,date:Date.now()};
 }
 return {levels,starter,normalize,validate,formatTime,fmt,run,assess};
})();
