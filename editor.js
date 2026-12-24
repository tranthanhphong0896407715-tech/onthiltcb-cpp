(function cppEditorModule(){
 "use strict";
 const INDENT="    ", PREFS="codelab-editor-prefs-v1";
 const keywords=new Set("alignas alignof auto bool break case char const constexpr continue default do double else enum extern false float for if inline int long namespace noexcept nullptr register return short signed sizeof static struct switch true typedef union unsigned using void volatile while class public private protected template typename new delete try catch throw".split(" "));
 const basic="int long short double float char bool void string const unsigned if else for while do switch case break continue return struct true false using namespace std auto sizeof".split(" ");
 const library="cin cout cerr endl getline string stoi stoll stod to_string length size empty substr find erase insert push_back pop_back clear append compare swap min max abs pow sqrt round ceil floor setprecision fixed setw left right isdigit isalpha isalnum toupper tolower sort reverse fill begin end ios sync_with_stdio tie INT_MAX INT_MIN LLONG_MAX LLONG_MIN".split(" ");
 const headers=["iostream","string","iomanip","cmath","algorithm","climits","cctype","bits/stdc++.h"];
 const snippets=[
  {label:"for",detail:"Vòng lặp for",body:"for (int i = 0; i < n; i++) {\n    \u0001\n}"},
  {label:"if",detail:"Điều kiện if",body:"if (\u0001) {\n    \n}"},
  {label:"if else",detail:"Hai nhánh if-else",body:"if (\u0001) {\n    \n} else {\n    \n}"},
  {label:"while",detail:"Vòng lặp while",body:"while (\u0001) {\n    \n}"},
  {label:"struct",detail:"Khai báo struct",body:"struct \u0001 {\n    \n};"},
  {label:"main",detail:"Hàm main",body:"int main() {\n    \u0001\n    return 0;\n}"}
 ];
 const html=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const lineStart=(s,p)=>p>0?s.lastIndexOf("\n",p-1)+1:0;
 const lineEnd=(s,p)=>{const n=s.indexOf("\n",p);return n<0?s.length:n;};
 const prefixIndent=s=>s.match(/^[ \t]*/)[0];
 const columns=s=>{let n=0;for(const c of s)n+=c==="\t"?4-n%4:1;return n;};
 const lessIndent=s=>{const n=columns(s);return " ".repeat(Math.max(0,n-(n%4||4)));};
 function lex(s){
  // Tokenize only for display and editing assistance, not for compilation.
  const re=/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[^\n]|[^"\\\n])*"?|'(?:\\[^\n]|[^'\\\n])*'?|#[ \t]*[a-zA-Z_]\w*|\b(?:0[xX][\da-fA-F]+|0[bB][01]+|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)[uUlLfF]*\b|[a-zA-Z_]\w*|[{}()[\];,.<>+\-*/%=!&|^~?:]/g;
  const out=[];let m;
  while((m=re.exec(s))){
   const v=m[0];let type="";
   if(v.startsWith("//")||v.startsWith("/*"))type="comment";
   else if(v[0]==='"'||v[0]==="'")type="string";
   else if(v[0]==="#")type="directive";
   else if(/[0-9]/.test(v[0]))type="number";
   else if(keywords.has(v))type="keyword";
   else if(library.includes(v)||v==="std")type="builtin";
   else if(/^[a-zA-Z_]/.test(v))type="identifier";
   else type="operator";
   out.push({v,start:m.index,end:re.lastIndex,type});
  }
  return out;
 }
 function mask(s){let start=0,out="";for(const t of lex(s)){if(t.type!=="comment"&&t.type!=="string")continue;out+=s.slice(start,t.start)+t.v.replace(/[^\n]/g," ");start=t.end;}return out+s.slice(start);}
 function protectedAt(s,p){
  for(const t of lex(s)){
   if(t.start>=p)break;
   if(t.type!=="comment"&&t.type!=="string")continue;
   if(p<t.end)return true;
   if(p===t.end){
    if(t.v.startsWith("//"))return true;
    if(t.type==="comment"&&!t.v.endsWith("*/"))return true;
    if(t.type==="string"){
     let backslashes=0;for(let i=t.v.length-2;i>=0&&t.v[i]==="\\";i--)backslashes++;
     if(t.v.length===1||t.v.at(-1)!==t.v[0]||backslashes%2)return true;
    }
   }
  }
  return false;
 }
 function highlight(s){
  let at=0,out="";
  for(const t of lex(s)){
   out+=html(s.slice(at,t.start));
   out+=t.type==="identifier"?html(t.v):'<span class="cpp-'+t.type+'">'+html(t.v)+'</span>';
   at=t.end;
  }
  return out+html(s.slice(at))+"\u200b";
 }
 function matchingBraceIndent(s,p){
  const before=mask(s.slice(0,p));let depth=0;
  for(let i=before.length-1;i>=0;i--){
   if(before[i]==="}")depth++;
   else if(before[i]==="{"){if(depth===0)return prefixIndent(s.slice(lineStart(s,i),i));depth--;}
  }
  return null;
 }
 function edit(a,b,text,offset=text.length,selectEnd=offset){return {a,b,text,cursor:a+offset,end:a+selectEnd};}
 function newline(s,a,b){
  const ls=lineStart(s,a),raw=s.slice(ls,a),indent=prefixIndent(raw);
  const clean=mask(s.slice(0,a)),last=clean.slice(ls).trimEnd(),right=s.slice(b,lineEnd(s,b));
  const inside=protectedAt(s,a);
  if(inside)return edit(a,b,"\n"+indent);
  const opener=last.endsWith("{");
  const isControl=/^\s*(?:(?:if|for|while)\s*\(.*\)|else(?:\s+if\s*\(.*\))?|do)\s*$/.test(last);
  if(opener&&/^[ \t]*}/.test(right)){
   const spaces=right.match(/^[ \t]*/)[0].length;
   return edit(a,b+spaces,"\n"+indent+INDENT+"\n"+indent,1+indent.length+INDENT.length);
  }
  if((opener||isControl))return edit(a,b,"\n"+indent+INDENT);
  if(/^[ \t]*}/.test(right)&&!last.trim()){
   const parent=matchingBraceIndent(s,a)??lessIndent(indent);
   return edit(a,b,"\n"+parent);
  }
  // Unbraced control statement: after a simple body, return to controller indentation.
  if(ls>0&&/;\s*$/.test(last)){
   const prevStart=lineStart(s,ls-1),prev=s.slice(prevStart,ls-1);
   const parent=prefixIndent(prev);
   if(columns(indent)>columns(parent)&&/^\s*(?:(?:if|for|while)\s*\(.*\)|else(?:\s+if\s*\(.*\))?|do)\s*$/.test(mask(prev)))
    return edit(a,b,"\n"+parent);
  }
  return edit(a,b,"\n"+indent);
 }
 const pairs={"(":")","[":"]","{":"}",'"':'"',"'":"'"};
 function pairEdit(s,a,b,k){
  const selected=a!==b,pre=s.slice(lineStart(s,a),a),after=s[b]||"";
  if(!selected&&k==="}"&&/^[ \t]*$/.test(pre)&&!protectedAt(s,a)){
   const indent=matchingBraceIndent(s,a)??lessIndent(pre);
   return edit(lineStart(s,a),b+(after==="}"?1:0),indent+"}");
  }
  if(!selected&&[")","]","}","'",'"'].includes(k)&&s[a]===k){
   if((k==="'"||k==='"')&&/\\+$/.test(s.slice(0,a))&&s.slice(0,a).match(/\\+$/)[0].length%2)return null;
   return edit(a,a+1,k);
  }
  if(!Object.hasOwn(pairs,k)||protectedAt(s,a))return null;
  if((k==="'"||k==='"')&&!selected&&(/[\w\\]/.test(s[a-1]||"")||/[\w]/.test(after)))return null;
  if(!selected&&after&&!/[\s)\]};,:]/.test(after)&&k!=="{")return null;
  const content=s.slice(a,b);
  return selected?edit(a,b,k+content+pairs[k],1,1+content.length):edit(a,b,k+pairs[k],1);
 }
 function backspace(s,a,b){
  if(a!==b||a===0)return null;
  if(Object.hasOwn(pairs,s[a-1])&&pairs[s[a-1]]===s[a]&&(!protectedAt(s,a)||s[a-1]==="'"||s[a-1]==='"'))return edit(a-1,a+1,"");
  const start=lineStart(s,a),pre=s.slice(start,a);
  if(pre&&/^[ \t]*$/.test(pre))return edit(start,a,lessIndent(pre));
  return null;
 }
 function tabEdit(s,a,b,shift){
  const start=lineStart(s,a);
  if(a===b&&!shift)return edit(a,b," ".repeat(4-columns(s.slice(start,a))%4));
  if(a===b&&shift){
   const old=prefixIndent(s.slice(start,lineEnd(s,a))),reduced=lessIndent(old);
   if(old===reduced)return null;
   return edit(start,start+old.length,reduced,Math.max(0,a-start-old.length+reduced.length));
  }
  const finish=lineEnd(s,b>a&&s[b-1]==="\n"?b-1:b);
  const old=s.slice(start,finish),parts=old.split("\n");
  const changed=parts.map(p=>shift?lessIndent(prefixIndent(p))+p.slice(prefixIndent(p).length):INDENT+p);
  const delta=changed.map((p,i)=>p.length-parts[i].length),text=changed.join("\n");
  const newA=Math.max(0,a-start+delta[0]);
  const newB=Math.max(newA,b-start+delta.reduce((x,y)=>x+y,0));
  return edit(start,finish,text,Math.min(text.length,newA),Math.min(text.length,newB));
 }
 function candidates(s,p,manual=false){
  const ls=lineStart(s,p),pre=s.slice(ls,p);
  const include=pre.match(/^\s*#\s*include\s*[<"]([\w./]*)$/);
  if(include){
   const word=include[1];
   if(!word&&!manual)return null;
   const items=headers.filter(h=>h.startsWith(word)&&h!==word).map(h=>({label:h,detail:"Thư viện",body:h}));
   return {start:p-word.length,word,items};
  }
  if(protectedAt(s,p))return null;
  const match=pre.match(/[a-zA-Z_]\w*$/),word=match?.[0]||"";
  if(!word&&!manual)return null;
  const start=p-word.length;
  const symbols=new Set();
  for(const t of lex(s)){
   if(t.type==="identifier"&&t.start!==start&&t.v!==word&&!keywords.has(t.v)&&!library.includes(t.v))symbols.add(t.v);
  }
  const matches=x=>x.startsWith(word)&&(manual||x!==word);
  const locals=[...symbols].filter(matches).map(label=>({label,detail:"Trong code",body:label}));
  const built=basic.filter(matches).map(label=>({label,detail:"Từ khóa",body:label}));
  const funcs=library.filter(matches).map(label=>({label,detail:"C++",body:label}));
  const templates=snippets.filter(x=>matches(x.label)).map(x=>({...x,detail:"Mẫu · "+x.detail,template:true}));
  let items;
  if(!word)items=[...templates,...locals,...funcs.filter(x=>["cin","cout","getline","endl"].includes(x.label)),...built];
  else items=[...locals,...built,...funcs,...templates].sort((a,b)=>(a.label===word?-1:0)-(b.label===word?-1:0)||a.label.length-b.label.length||a.label.localeCompare(b.label));
  return {start,word,items:items.slice(0,12)};
 }
 function insertCompletion(s,p,info,item){
  const start=info.start;
  let end=p;
  if(info.word&&/^[a-zA-Z_]\w*$/.test(info.word)&&!s.slice(lineStart(s,p),p).match(/^\s*#\s*include/)){
   const m=s.slice(p).match(/^\w+/);if(m)end+=m[0].length;
  }
  let body=item.body,ind=prefixIndent(s.slice(lineStart(s,start),start));
  if(item.template)body=body.replace(/\n/g,"\n"+ind);
  let at=body.indexOf("\u0001");
  if(at<0)at=body.length;else body=body.replace("\u0001","");
  return edit(start,end,body,at);
 }
 function safePrefs(){try{const p=JSON.parse(localStorage.getItem(PREFS)||"{}");return {suggest:p.suggest!==false,font:Math.max(12,Math.min(20,Number(p.font)||14))};}catch{return {suggest:true,font:14};}}
 function mount(ed,{change=()=>{},status=()=>{}}={}){
  const shell=ed.closest(".cpp-editor"),surface=ed.closest(".cpp-surface"),shade=shell.querySelector(".cpp-highlight code"),gutter=shell.querySelector(".cpp-gutter-inner"),popup=shell.querySelector(".cpp-complete"),prefs=safePrefs();
  const suggestBtn=document.getElementById("cpp-suggest"),fontDown=document.getElementById("cpp-font-down"),fontUp=document.getElementById("cpp-font-up"),fontLabel=document.getElementById("cpp-font-size");
  let info=null,active=0,composing=false,programmatic=false,lastText=null,lastLine=-1;
  const savePrefs=()=>{try{localStorage.setItem(PREFS,JSON.stringify(prefs));}catch{}};
  function styleFont(){shell.style.setProperty("--cpp-font",prefs.font+"px");shell.style.setProperty("--cpp-line",Math.round(prefs.font*1.65)+"px");fontLabel.textContent=prefs.font+"px";fontDown.disabled=prefs.font<=12;fontUp.disabled=prefs.font>=20;}
  function updateSuggestButton(){suggestBtn.setAttribute("aria-pressed",String(prefs.suggest));suggestBtn.textContent=prefs.suggest?"Gợi ý: bật":"Gợi ý: tắt";}
  styleFont();updateSuggestButton();
  function hide(){info=null;popup.hidden=true;ed.removeAttribute("aria-activedescendant");ed.setAttribute("aria-expanded","false");}
  function scrollSync(){
   shade.style.transform="translate("+(-ed.scrollLeft)+"px,"+(-ed.scrollTop)+"px)";
   gutter.style.transform="translateY("+(-ed.scrollTop)+"px)";
  }
  function sync(){
   const value=ed.value,pos=ed.selectionEnd??0;
   const upto=value.slice(0,pos),line=upto.split("\n").length,col=columns(value.slice(lineStart(value,pos),pos))+1;
   if(value!==lastText){
    shade.innerHTML=highlight(value);
    const n=value.split("\n").length;
    gutter.innerHTML=Array.from({length:n},(_,i)=>"<div>"+(i+1)+"</div>").join("");
    shell.style.setProperty("--cpp-gutter",Math.max(40,18+String(n).length*prefs.font*.65)+"px");
    lastText=value;lastLine=-1;
   }
   if(line!==lastLine){gutter.querySelector(".active")?.classList.remove("active");gutter.children[line-1]?.classList.add("active");lastLine=line;}
   status(value.split("\n").length,line,col);
   scrollSync();
  }
  function position(){
   const css=getComputedStyle(ed),lh=parseFloat(css.lineHeight),paddingX=parseFloat(css.paddingLeft),paddingY=parseFloat(css.paddingTop);
   const p=ed.selectionEnd,line=ed.value.slice(0,p).split("\n").length;
   const before=ed.value.slice(lineStart(ed.value,p),p);
   const ctx=document.createElement("canvas").getContext("2d");let width=columns(before)*prefs.font*.6;
   if(ctx){ctx.font=css.font;const expanded=before.replace(/\t/g,(_,offset)=>" ".repeat(4-columns(before.slice(0,offset))%4));width=ctx.measureText(expanded).width;}
   const x=surface.offsetLeft+paddingX+width-ed.scrollLeft;
   const y=surface.offsetTop+paddingY+(line-1)*lh-ed.scrollTop;
   if(y<0||y+lh>shell.clientHeight){hide();return;}
   popup.style.left=Math.max(4,Math.min(x,shell.clientWidth-popup.offsetWidth-5))+"px";
   const bottom=y+lh+popup.offsetHeight;
   popup.style.top=Math.max(4,bottom>shell.clientHeight?y-popup.offsetHeight:y+lh)+"px";
  }
  function renderList(){
   popup.innerHTML=info.items.map((x,i)=>'<button type="button" role="option" id="cpp-option-'+i+'" tabindex="-1" aria-selected="'+(i===active)+'" class="'+(i===active?'selected':'')+'" data-completion="'+i+'"><span class="cpp-suggest-icon">'+(x.template?"{}":x.detail==="Trong code"?"v":x.detail==="Từ khóa"?"k":"ƒ")+'</span><span class="cpp-suggest-name">'+html(x.label)+'</span><small>'+html(x.detail)+'</small></button>').join("")+'<div class="cpp-complete-footer">↑ ↓ Chọn · Tab / Enter · Esc</div>';
   popup.hidden=false;ed.setAttribute("aria-expanded","true");ed.setAttribute("aria-activedescendant","cpp-option-"+active);position();
   const selected=popup.querySelector(".selected");
   if(selected){if(selected.offsetTop<popup.scrollTop)popup.scrollTop=selected.offsetTop;else if(selected.offsetTop+selected.offsetHeight>popup.scrollTop+popup.clientHeight)popup.scrollTop=selected.offsetTop+selected.offsetHeight-popup.clientHeight;}
  }
  function show(manual=false){
   if(ed.readOnly||composing||(!manual&&!prefs.suggest)||ed.selectionStart!==ed.selectionEnd){hide();return;}
   const next=candidates(ed.value,ed.selectionEnd,manual);
   if(!next?.items.length){hide();return;}
   info=next;active=0;renderList();
  }
  function apply(e){
   if(!e||ed.readOnly)return;
   const before=ed.value,wanted=before.slice(0,e.a)+e.text+before.slice(e.b);
   programmatic=true;
   ed.setSelectionRange(e.a,e.b);
   let native=false;
   // Keep native undo history when supported; use textarea API as a fallback.
   try{native=document.execCommand("insertText",false,e.text);}catch{}
   if(!native||ed.value!==wanted){
    if(ed.value===before)ed.setRangeText(e.text,e.a,e.b,"end");else if(ed.value!==wanted)ed.value=wanted;
    ed.dispatchEvent(new Event("input",{bubbles:true}));
   }
   ed.setSelectionRange(e.cursor,e.end);
   programmatic=false;
   hide();sync();
  }
  function accept(i){
   if(!info||!info.items[i])return;
   const p=ed.selectionEnd;
   if(ed.value.slice(info.start,p)!==info.word){hide();return;}
   apply(insertCompletion(ed.value,p,info,info.items[i]));
  }
  function onInput(){sync();change(ed.value);if(!programmatic&&!composing)show();else hide();}
  ed.addEventListener("input",onInput);
  ed.addEventListener("scroll",()=>{scrollSync();hide();});
  ed.addEventListener("click",()=>{sync();hide();});
  ed.addEventListener("keyup",e=>{if(!composing)sync();if(["Home","End","PageUp","PageDown"].includes(e.key))hide();});
  ed.addEventListener("select",()=>{sync();if(ed.selectionStart!==ed.selectionEnd)hide();});
  ed.addEventListener("blur",hide);
  ed.addEventListener("compositionstart",()=>{composing=true;hide();});
  ed.addEventListener("compositionend",()=>{composing=false;sync();show();});
  ed.addEventListener("keydown",e=>{
   if(e.isComposing||composing||ed.readOnly)return;
   const k=e.key,a=ed.selectionStart,b=ed.selectionEnd,s=ed.value;
   const ctrl=e.ctrlKey||e.metaKey;
   if(ctrl&&k===" "){e.preventDefault();show(true);return;}
   if(ctrl||e.altKey){hide();return;}
   if(info){
    if(k==="ArrowDown"||k==="ArrowUp"){e.preventDefault();active=(active+(k==="ArrowDown"?1:-1)+info.items.length)%info.items.length;renderList();return;}
    if((k==="Tab"&&!e.shiftKey)||k==="Enter"){e.preventDefault();accept(active);return;}
    if(k==="Escape"){e.preventDefault();hide();return;}
    if(["ArrowLeft","ArrowRight","Home","End"].includes(k))hide();
   }
   let changed;
   if(k==="Enter"){changed=newline(s,a,b);}
   else if(k==="Tab"){e.preventDefault();changed=tabEdit(s,a,b,e.shiftKey);}
   else if(k==="Backspace")changed=backspace(s,a,b);
   else if(Object.hasOwn(pairs,k)||[")","]","}"].includes(k))changed=pairEdit(s,a,b,k);
   if(changed){e.preventDefault();apply(changed);}
  });
  popup.addEventListener("pointerdown",e=>{const option=e.target.closest("[data-completion]");if(option){e.preventDefault();accept(Number(option.dataset.completion));}});
  suggestBtn.onclick=()=>{prefs.suggest=!prefs.suggest;savePrefs();updateSuggestButton();hide();ed.focus();};
  function fontDelta(delta){prefs.font=Math.max(12,Math.min(20,prefs.font+delta));savePrefs();styleFont();hide();sync();ed.focus();}
  fontDown.onclick=()=>fontDelta(-1);fontUp.onclick=()=>fontDelta(1);
  sync();shell.classList.add("is-enhanced");
  return {refresh:sync,hide};
 }
 window.CppEditor={mount,helpers:{lex,mask,protectedAt,highlight,newline,pairEdit,backspace,tabEdit,candidates,insertCompletion,columns}};
})();
