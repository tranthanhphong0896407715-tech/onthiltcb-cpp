window.PracticeCore=(function core(){
 const levels={easy:{label:"Cơ bản",points:4},medium:{label:"Mảng",points:4},hard:{label:"Struct",points:2}};
 const starter='#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
 const normalize=s=>String(s??"").trim().split(/\s+/).join(" ");
 const validate=b=>{
   if(!b||b.version!==2||!Array.isArray(b.questions)||!Array.isArray(b.exams)||!b.questions.length||!b.exams.length||b.questions.length>500||b.exams.length>500)throw Error("Ngân hàng không đúng cấu trúc.");
   const ids=new Set(), examIds=new Set();
   for(const q of b.questions){
     if(!q||typeof q.id!=="string"||!q.id||ids.has(q.id)||!Object.hasOwn(levels,q.level)||!["title","desc","input","output"].every(k=>typeof q[k]==="string"&&q[k].trim())||!Array.isArray(q.tags)||q.tags.some(t=>typeof t!=="string")||!Array.isArray(q.tests)||q.tests.length<2||q.tests.length>20||q.tests.some(t=>!t||typeof t.input!=="string"||typeof t.output!=="string"||t.input.length>20000||t.output.length>20000))throw Error("Câu hỏi không hợp lệ: "+(q?.id||"?"));
     if(q.level==="medium"&&!q.tags.includes("Mảng"))throw Error("Câu 2 phải có nhãn Mảng: "+q.id);
     if(q.level==="hard"&&(!q.tags.includes("Struct")||!q.tags.includes("Mảng")))throw Error("Câu 3 phải có nhãn Struct và Mảng: "+q.id);
     ids.add(q.id);
   }
   for(const e of b.exams){
     if(!e||typeof e.id!=="string"||!e.id||examIds.has(e.id)||typeof e.title!=="string"||!Array.isArray(e.questions)||e.questions.length!==3||new Set(e.questions).size!==3||e.questions.some(id=>!ids.has(id)))throw Error("Đề không hợp lệ: "+(e?.id||"?"));
     if(e.questions.map(id=>b.questions.find(q=>q.id===id).level).join(",")!=="easy,medium,hard") throw Error("Mỗi đề cần đúng 3 câu theo thứ tự Cơ bản (4đ), Mảng (4đ), Struct (2đ).");
     examIds.add(e.id);
   }
   return b;
 };
 // Basic declaration check for Câu 3; not a C++ parser or proof of semantic use.
 const hasStructDefinition=code=>/\bstruct(?:\s+[^\s{};]+)?\s*\{/.test(String(code).replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g," "));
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
 const batchHeader="// CodeLab batch runner (GNU/Linux). The student's main is not renamed.\n// A constructor starts a fresh child for each input before user globals initialize.\n#include <cstdio>\n#include <cstdlib>\n#include <cstring>\n#include <cerrno>\n#include <csignal>\n#include <unistd.h>\n#include <sys/types.h>\n#include <sys/wait.h>\n#include <sys/stat.h>\nnamespace codelab_batch_private_2026 {\nstatic bool write_all(int fd, const char* p, size_t n) {\n    while(n) { ssize_t k=::write(fd,p,n); if(k<0 && errno==EINTR) continue; if(k<=0) return false; p+=k; n-=static_cast<size_t>(k); }\n    return true;\n}\nstatic bool read_all(int fd, char* p, size_t n) {\n    while(n) { ssize_t k=::read(fd,p,n); if(k<0 && errno==EINTR) continue; if(k<=0) return false; p+=k; n-=static_cast<size_t>(k); }\n    return true;\n}\nstatic bool number(unsigned long &n) {\n    n=0; unsigned count=0; char c=0;\n    while(read_all(0,&c,1)) {\n        if(c=='\\n') return count>0;\n        if(c<'0'||c>'9'||++count>8) return false;\n        n=n*10+static_cast<unsigned>(c-'0');\n        if(n>500000) return false;\n    }\n    return false;\n}\nstatic void tell(const char* x) { write_all(1,x,strlen(x)); }\nstatic void fail() { tell(\"BATCH_UNAVAILABLE\\n\"); _Exit(0); }\nstatic bool input_file(int fd, unsigned long size) {\n    char b[4096];\n    while(size) {\n        size_t n=size>sizeof(b)?sizeof(b):static_cast<size_t>(size);\n        if(!read_all(0,b,n)||!write_all(fd,b,n)) return false;\n        size-=n;\n    }\n    return ::lseek(fd,0,SEEK_SET)>=0;\n}\nstatic bool oversized(int fd) {\n    struct stat st; return ::fstat(fd,&st)!=0 || st.st_size>40000;\n}\nstatic bool hex_file(int fd) {\n    if(::lseek(fd,0,SEEK_SET)<0) return false;\n    static const char digits[]=\"0123456789abcdef\";\n    unsigned char buf[2048]; char hex[4096]; unsigned long remaining=40000;\n    while(remaining) {\n        size_t cap=remaining<sizeof(buf)?static_cast<size_t>(remaining):sizeof(buf);\n        ssize_t n=::read(fd,buf,cap);\n        if(n<0&&errno==EINTR) continue;\n        if(n<0) return false;\n        if(n==0) break;\n        for(ssize_t i=0;i<n;i++){hex[2*i]=digits[buf[i]>>4];hex[2*i+1]=digits[buf[i]&15];}\n        if(!write_all(1,hex,static_cast<size_t>(n)*2))return false;\n        remaining-=static_cast<unsigned long>(n);\n    }\n    return write_all(1,\"\\n\",1);\n}\n__attribute__((constructor(101))) static void run() {\n    unsigned long count=0;\n    if(!number(count)||count<2||count>20) fail();\n    tell(\"CODELAB_BATCH_V3\\n\");\n    for(unsigned long i=0;i<count;i++) {\n        unsigned long len=0;\n        if(!number(len)) fail();\n        FILE *in=tmpfile(),*out=tmpfile(),*err=tmpfile();\n        if(!in||!out||!err) fail();\n        int fdin=fileno(in),fdout=fileno(out),fderr=fileno(err);\n        if(!input_file(fdin,len)) fail();\n        pid_t pid=::fork();\n        if(pid<0) fail();\n        if(pid==0) {\n            if(::dup2(fdin,0)<0 || ::dup2(fdout,1)<0 || ::dup2(fderr,2)<0) _Exit(125);\n            fclose(in); fclose(out); fclose(err);\n            return; // child proceeds through normal C++ initialization and main()\n        }\n        int ws=0; pid_t waited;\n        do { waited=::waitpid(pid,&ws,0); } while(waited<0&&errno==EINTR);\n        if(waited!=pid) fail();\n        const char* result=\"RE\";\n        if(WIFEXITED(ws)&&WEXITSTATUS(ws)==0) result=\"OK\";\n        else if(WIFSIGNALED(ws)&&WTERMSIG(ws)==SIGXCPU) result=\"TLE\";\n        // Exit 125 is reserved for setup failure; try original code if it occurs.\n        if(WIFEXITED(ws)&&WEXITSTATUS(ws)==125) fail();\n        // Never grade a truncated output as complete.\n        if(oversized(fdout)||oversized(fderr)) fail();\n        char header[80]; snprintf(header,sizeof(header),\"CASE %lu %s\\n\",i,result);\n        tell(header);\n        if(!hex_file(fdout)||!hex_file(fderr)) fail();\n        fclose(in);fclose(out);fclose(err);\n    }\n    tell(\"END\\n\");\n    _Exit(0);\n}\n}\n#line 1 \"main.cpp\"\n";
 let batchDisabled=false;
 const bytes=s=>new TextEncoder().encode(s).length;
 async function compileOnline(code,input){
   const c=await getCompiler();
   return fetchJSON("https://wandbox.org/api/compile.json",{
     method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({compiler:c.name,code,stdin:input,save:false,"compiler-option-raw":"-std=c++17"})
   });
 }
 async function onlineRun(code,input){
   const d=await compileOnline(code,input);
   if(typeof d.status==="undefined"&&!d.signal&&!d.compiler_error)throw Error("Dịch vụ trả kết quả không hợp lệ.");
   const output=d.program_output||"", stderr=[d.compiler_error,d.program_error,d.signal].filter(Boolean).join("\n");
   let status="OK";
   if(d.signal)status=/time|SIGXCPU|SIGKILL/i.test(d.signal)?"TLE":"RE";
   else if(String(d.status)!=="0")status=d.compiler_error&&!d.program_output&&!d.program_error?"CE":"RE";
   else if(d.compiler_error&&/fatal error:|(?:^|\n).*error:/m.test(d.compiler_error)&&!d.program_output)status="CE";
   return {status,output,stderr};
 }
 function unpackHex(s){
   if(s.length%2||s.length>80000||!/^[0-9a-f]*$/.test(s))throw Error("Khung kết quả không đầy đủ.");
   const u=new Uint8Array(s.length/2);
   for(let i=0;i<u.length;i++)u[i]=parseInt(s.slice(i*2,i*2+2),16);
   return new TextDecoder("utf-8",{fatal:true}).decode(u);
 }
 function parseBatch(d,count){
   const lines=String(d.program_output||"").split("\n"),frames=[];
   if(lines[0]!=="CODELAB_BATCH_V3")return {valid:false,complete:false,frames};
   let i=1;
   while(i+3<lines.length){
     const m=/^CASE (\d+) (OK|RE|TLE)$/.exec(lines[i]);
     if(!m||+m[1]!==frames.length||+m[1]>=count)break;
     try{frames.push({status:m[2],output:unpackHex(lines[i+1]),stderr:unpackHex(lines[i+2])});}
     catch{break;}
     i+=3;
   }
   return {valid:true,complete:frames.length===count&&lines[i]==="END",frames};
 }
 function planGroups(inputs,expected){
   const groups=[];let group=[],size=0,outSize=0;
   const close=()=>{if(group.length)groups.push(group);group=[];size=0;outSize=0;};
   for(let i=0;i<inputs.length;i++){
     const s=bytes(inputs[i]),o=expected?bytes(expected[i]):1000;
     if(s>45000||o>16000){close();groups.push([i]);continue;}
     if(group.length>=20||size+s>45000||outSize+o>16000)close();
     group.push(i);size+=s;outSize+=o;
   }
   close();return groups;
 }
 async function run(code,inputs,onProgress,options={}){
   if(!code.trim())throw Error("Bạn chưa nhập code.");
   if(code.length>100000)throw Error("Code quá dài (tối đa 100.000 ký tự).");
   if(!inputs.length||inputs.length>20)throw Error("Số lượng test không hợp lệ.");
   const local=location.hostname==="localhost"||location.hostname==="127.0.0.1";
   if(local&&new URLSearchParams(location.search).get("judge")==="local"){
     onProgress?.(0,inputs.length,"local");
     const d=await fetchJSON("./api/run",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code,inputs})},120000);
     if(d.error)throw Error(d.error);
     if(!Array.isArray(d.results)||d.results.length!==inputs.length)throw Error("Máy chấm local trả kết quả thiếu.");
     onProgress?.(inputs.length,inputs.length,"local");
     return d.results;
   }
   const total=inputs.length,results=new Array(total).fill(null);
   let done=0,mode="direct",batchFailed=false;
   const progress=()=>onProgress?.(done,total,mode);
   const accept=(i,value)=>{if(results[i]===null){results[i]=value;done++;progress();}};
   // Compile once per group, falling back to the original code when needed.
   if(total>1&&options.fast!==false&&!batchDisabled){
     mode="batch";progress();
     const groups=planGroups(inputs,options.expected).filter(g=>g.length>1);
     for(const g of groups){
       let raw;
       try{
         const packed=g.length+"\n"+g.map(i=>bytes(inputs[i])+"\n"+inputs[i]).join("");
         raw=await compileOnline(batchHeader+code,packed);
       }catch(e){
         if(/HTTP (400|413|422)/.test(e.message)){batchFailed=true;break;}
         throw e;
       }
       const parsed=parseBatch(raw,g.length);
       for(let j=0;j<parsed.frames.length;j++){
         // Recheck RE/TLE with the original standalone program, not the wrapper.
         if(parsed.frames[j].status==="OK")accept(g[j],parsed.frames[j]);
       }
       if(!parsed.complete){batchFailed=true;break;}
     }
   }
   if(done===total)return results;
   mode="direct";progress();
   const missing=results.map((r,i)=>r===null?i:-1).filter(i=>i>=0);
   const first=await onlineRun(code,inputs[missing[0]]);
   if(first.status==="CE"){
     if(done>0)throw Error("Trình biên dịch trả kết quả không nhất quán. Hãy thử chấm riêng từng test.");
     results.fill(first);done=total;progress();return results;
   }
   if(batchFailed)batchDisabled=true;
   accept(missing[0],first);
   let next=1,failure=null;
   async function worker(){
     while(!failure&&next<missing.length){
       const i=missing[next++];
       try{const r=await onlineRun(code,inputs[i]);if(r.status==="CE")throw Error("Trình biên dịch trả kết quả không nhất quán.");accept(i,r);}
       catch(err){if(!failure)failure=err;}
     }
   }
   await Promise.all(Array.from({length:Math.min(4,missing.length-1)},()=>worker()));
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
 return {levels,starter,normalize,validate,hasStructDefinition,formatTime,fmt,run,assess};
})();
