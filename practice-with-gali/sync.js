/* כניסה עם חשבון בית הספר, סנכרון התקדמות בין מכשירים והגשה ישירה למורה.
   לא משנה קבצים קיימים: עוטף את localStorage ומשפר את אזור ההגשה בדף העבודה.
   אם PWG_SYNC לא הוגדר, הקובץ לא עושה דבר. */
(function(){
"use strict";
var C=window.PWG_SYNC||{};
if(!C.ENDPOINT||!C.CLIENT_ID)return;
var SYNC_RE=/^(homework:v2:|stars:)/,TS="pwg:ts:",OWNER="pwg:owner",TOK="pwg:tok";
var origSet=Storage.prototype.setItem,origGet=Storage.prototype.getItem,origRemove=Storage.prototype.removeItem;
var ses=null,verified=false,sending=false,dirty={},serial=0,timer=null,retry=null,applying=false,pendingRefresh=false,state="out",bar,gisReady=false;
function store(){try{return window.localStorage}catch(e){return null}}
function get(k){try{return origGet.call(store(),k)}catch(e){return null}}
function set(k,v){try{origSet.call(store(),k,String(v))}catch(e){}}
function del(k){try{origRemove.call(store(),k)}catch(e){}}
function keys(){var o=[],s=store();if(!s)return o;try{for(var i=0;i<s.length;i++){var k=s.key(i);if(SYNC_RE.test(k))o.push(k)}}catch(e){}return o}
Storage.prototype.setItem=function(k,v){
 var r=origSet.apply(this,arguments);
 if(!applying&&this===store()&&SYNC_RE.test(k)){set(TS+k,Math.max(Date.now(),(+get(TS+k)||0)+1));dirty[k]=++serial;schedule()}
 return r;
};
function parseJwt(t){try{var p=t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");var j=decodeURIComponent(escape(atob(p+"===".slice((p.length+3)%4))));return JSON.parse(j)}catch(e){return null}}
function valid(){return ses&&ses.exp*1000>Date.now()+30000}
function api(body){
 if(!valid()){setState("expired");return Promise.reject(new Error("expired"))}
 if(body.action!=="load"&&!verified)return Promise.reject(new Error("auth"));
 body.token=ses.token;
 return fetch(C.ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)}).then(function(r){return r.json()}).then(function(j){
  if(!j||!j.ok){if(j&&(j.error==="auth"||j.error==="not_allowed")){setState(j.error)}throw new Error(j&&j.error||"server")}
  return j;
 });
}
/* ממשק */
var css=document.createElement("style");
css.textContent="#pwgBar{background:#fff7d6;color:#3b2f00;padding:8px 14px;font-size:.95rem;text-align:right;border-bottom:2px solid #f3d36b;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}#pwgBar button,.pwg-btn{font-family:inherit;font-weight:700;border:0;border-radius:12px;padding:8px 14px;background:#6b4eff;color:#fff;cursor:pointer}#pwgBar button:focus-visible,.pwg-btn:focus-visible{outline:4px solid #2563eb;outline-offset:2px}.pwg-send{display:block;width:100%;font-size:1.25rem;padding:16px 12px;margin:10px 0;border-radius:18px;background:#147d57;color:#fff;font-weight:800;border:0;box-shadow:0 4px 0 rgba(0,0,0,.14);cursor:pointer;font-family:inherit}.pwg-send:disabled{opacity:.55;cursor:not-allowed}.pwg-dl{display:block;width:100%;font-size:1.1rem;padding:13px 12px;margin:8px 0;border-radius:18px;background:#2f6fd6;color:#fff;font-weight:800;border:0;cursor:pointer;font-family:inherit}.pwg-box details{margin-top:14px;text-align:right}.pwg-box summary{cursor:pointer;font-weight:700}@media print{#pwgBar{display:none!important}}";
document.head.appendChild(css);
bar=document.createElement("div");bar.id="pwgBar";bar.className="noprint";bar.setAttribute("role","region");bar.setAttribute("aria-label","כניסה וסנכרון");
var hdr=document.querySelector("header");hdr.parentNode.insertBefore(bar,hdr.nextSibling);
function firstName(){return ses?(ses.given||ses.name||ses.email):""}
function setState(s){state=s;renderBar();enhanceAll()}
var MSG={connecting:"מתחברים לחשבון ובודקים מה נשמר...",out:"כדי לשמור את ההתקדמות בכל המכשירים ולשלוח עבודות למורה, היכנסו עם חשבון בית הספר.",expired:"הכניסה פגה. היכנסו שוב כדי להמשיך לשמור ולשלוח.",auth:"הכניסה לא אושרה. ודאו שנכנסתם עם חשבון בית הספר.",not_allowed:"החשבון הזה אינו ברשימת הכיתה. פנו למורה.",offline:"אין חיבור לשירות הכניסה. אפשר להמשיך לעבוד, והתשובות נשמרות במכשיר."};
function renderBar(){
 bar.innerHTML="";
 var t=document.createElement("span");t.setAttribute("role","status");
 if(state==="in"||state==="saving"||state==="saved"||state==="syncerr"){
  var m={in:"ההתקדמות נשמרת בחשבון שלך ומופיעה בכל מכשיר.",saving:"שומר...",saved:"נשמר בחשבון שלך.",syncerr:"אין חיבור כרגע. הכול נשמר במכשיר, ונשמור בחשבון כשהחיבור יחזור."}[state];
  t.textContent="שלום "+firstName()+". "+m;bar.appendChild(t);
  var b=document.createElement("button");b.type="button";b.textContent="התנתקות";b.onclick=signOut;bar.appendChild(b);
 }else{
  t.textContent=MSG[state]||MSG.out;bar.appendChild(t);
  if(state!=="offline"){var d=document.createElement("div");d.className="pwg-gbtn";bar.appendChild(d);renderGoogleBtn(d)}
 }
}
function renderGoogleBtn(el){
 if(!gisReady||!window.google||!google.accounts)return;
 try{google.accounts.id.renderButton(el,{theme:"filled_blue",size:"large",text:"signin_with",shape:"pill",locale:"he"})}catch(e){}
}
/* כניסה */
function loadGis(){
 if(window.google&&google.accounts&&google.accounts.id){return initGis()}
 var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.async=true;s.onload=initGis;s.onerror=function(){setState("offline")};document.head.appendChild(s);
}
function initGis(){
 gisReady=true;
 google.accounts.id.initialize({client_id:C.CLIENT_ID,callback:onCredential,auto_select:false,cancel_on_tap_outside:false});
 var saved=null;try{saved=sessionStorage.getItem(TOK)}catch(e){}
 if(saved){var p=parseJwt(saved);if(p&&p.exp*1000>Date.now()+30000&&okDomain(p)){accept(saved,p);renderBar();return}}
 renderBar();
}
function okDomain(p){return !C.DOMAIN||(p.hd===C.DOMAIN&&p.email_verified!==false)}
function onCredential(resp){
 var p=parseJwt(resp.credential);
 if(!p||!okDomain(p)){setState("auth");return}
 try{sessionStorage.setItem(TOK,resp.credential)}catch(e){}
 accept(resp.credential,p);
}
function accept(tok,p){
 var candidate={token:tok,exp:p.exp,email:String(p.email||"").toLowerCase(),name:p.name,given:p.given_name};
 var owner=get(OWNER),local=keys();
 if(local.length&&owner&&owner!==candidate.email){
  alert("במכשיר יש תשובות של חשבון אחר. היכנסו לחשבון הקודם, סנכרנו וגבו את התשובות, ורק אז התנתקו. לא נמחקו תשובות.");
  try{sessionStorage.removeItem(TOK)}catch(e){}
  ses=null;verified=false;setState("out");return;
 }
 if(local.length&&!owner&&!confirm("נמצאו תשובות שנכתבו לפני כניסה לחשבון. האם לשייך אותן לחשבון זה?")){
  try{sessionStorage.removeItem(TOK)}catch(e){}
  ses=null;verified=false;setState("out");return;
 }
 ses=candidate;verified=false;state="connecting";renderBar();enhanceAll();pullMerge();
}
function clearLocal(){keys().forEach(function(k){del(k);del(TS+k)});dirty={}}
function signOut(){
 var done=function(){
  try{sessionStorage.removeItem(TOK)}catch(e){}
  clearLocal();del(OWNER);ses=null;verified=false;
  try{google.accounts.id.disableAutoSelect()}catch(e){}
  state="out";renderBar();enhanceAll();
  try{window.stack=[];home()}catch(e){}
 };
 if(Object.keys(dirty).length&&!valid()){
  alert("יש שינויים שעדיין לא סונכרנו וההתחברות פגה. שמרו עותק של התשובות והתחברו מחדש לפני התנתקות.");return;
 }
 flush().then(function(){
  if(Object.keys(dirty).length){alert("עדיין יש תשובות שלא נשמרו בחשבון. נסו שוב להתנתק אחרי שהשמירה תסתיים.");return}
  done();
 },function(){
  alert("לא הצלחנו לשמור את השינויים האחרונים בחשבון. כדי שלא יאבדו, שמרו עותק ונסו להתנתק לאחר שהחיבור יחזור.");
 });
}
/* סנכרון */
function schedule(){if(!valid()||!verified)return;clearTimeout(timer);timer=setTimeout(function(){flush().catch(function(){})},1800)}
function flush(){
 var ks=Object.keys(dirty);if(!ks.length)return Promise.resolve();if(!valid()||!verified)return Promise.reject(new Error("auth"));
 var items={},snapshot={};ks.forEach(function(k){var v=get(k);snapshot[k]=dirty[k];if(v!==null)items[k]={v:v,t:+get(TS+k)||Date.now()}});
 state="saving";renderBar();
 return api({action:"save",items:items}).then(function(){
  ks.forEach(function(k){if(dirty[k]===snapshot[k])delete dirty[k]});
  clearTimeout(retry);
  if(Object.keys(dirty).length){state="saving";renderBar();schedule()}
  else{state="saved";renderBar()}
 },function(e){
  state=(state==="expired"||state==="auth"||state==="not_allowed")?state:"syncerr";renderBar();
  enhanceAll();
  if(state==="syncerr"){clearTimeout(retry);retry=setTimeout(function(){flush().catch(function(){})},20000)}
  throw e;
 });
}
function pullMerge(){
 if(!valid())return;
 var loadingSession=ses;
 api({action:"load"}).then(function(r){
  if(ses!==loadingSession)return;
  var savedOwner=get(OWNER);if(keys().length&&savedOwner&&savedOwner!==loadingSession.email){verified=false;ses=null;setState("out");return;}
  set(OWNER,loadingSession.email);if(get(OWNER)!==loadingSession.email){ses=null;verified=false;setState("offline");return;}verified=true;
  var server=r.items||{},changed=false,push={};
  Object.keys(server).forEach(function(k){
   if(!SYNC_RE.test(k))return;
   var lt=+get(TS+k)||(get(k)!==null?1:0),st=+server[k].t||0;
   if(st>lt){applying=true;try{set(k,server[k].v);set(TS+k,st)}finally{applying=false}changed=true}
   else if(lt>st){push[k]=1}
  });
  keys().forEach(function(k){if(!server[k]){if(!get(TS+k))set(TS+k,Date.now());push[k]=1}});
  Object.keys(push).forEach(function(k){dirty[k]=++serial});
  if(Object.keys(push).length)flush().catch(function(){});else{state="saved";renderBar()}
  if(changed)refreshScreen();
  enhanceAll();
 }).catch(function(){if(ses!==loadingSession)return;if(!verified){ses=null;try{sessionStorage.removeItem(TOK)}catch(e){}if(state!=="auth"&&state!=="not_allowed")state="offline";renderBar();enhanceAll();return;}if(state==="connecting"||state==="in"||state==="saving"){state="syncerr";renderBar()}});
}
function refreshScreen(){
 var a=document.activeElement;
 if(a&&a.tagName==="TEXTAREA"){pendingRefresh=true;return}
 try{var p=window.stack&&window.stack.length&&window.stack[window.stack.length-1];if(p&&p.fn)p.fn();else home()}catch(e){}
}
document.addEventListener("focusout",function(e){if(pendingRefresh&&e.target&&e.target.tagName==="TEXTAREA"){pendingRefresh=false;setTimeout(refreshScreen,50)}});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&valid())pullMerge()});
window.addEventListener("online",function(){flush().catch(function(){});pullMerge()});
window.addEventListener("pagehide",function(){if(Object.keys(dirty).length&&valid()&&verified){try{var items={};Object.keys(dirty).forEach(function(k){items[k]={v:get(k),t:+get(TS+k)}});fetch(C.ENDPOINT,{method:"POST",keepalive:true,headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"save",token:ses.token,items:items})})}catch(e){}}});
/* אזור הגשה */
function lessonName(){var n=document.querySelector(".hw-subject");return n?n.textContent.trim():""}
function pageNo(){var a=document.getElementById("hwA");return a&&/active/.test(a.className)?"1":"2"}
function subjectName(l){try{for(var i=0;i<SUBJECTS.length;i++){var s=SUBJECTS[i];for(var j=0;j<s.topics.length;j++)for(var k=0;k<s.topics[j].lessons.length;k++)if(s.topics[j].lessons[k].name===l)return s.name}}catch(e){}return ""}
function collect(){
 var qs=document.querySelectorAll(".hw-question-text"),fs=document.querySelectorAll(".hw-answer"),out=[];
 for(var i=0;i<fs.length;i++)out.push({q:qs[i]?qs[i].textContent.trim():"",a:fs[i].value});
 return out;
}
function newId(){return window.crypto&&crypto.randomUUID?crypto.randomUUID():"s"+Date.now()+Math.random().toString(16).slice(2)}
function hhmm(d){return d.toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"})}
function copyText(){
 var l=lessonName(),h="תרגול עם גלי | "+l+" | דף "+pageNo()+"\n"+(ses?"שם: "+(ses.name||ses.email)+"\n":"")+"תאריך: "+new Date().toLocaleDateString("he-IL")+"\n\n";
 return h+collect().map(function(x,i){return (i+1)+". "+x.q+"\nתשובה: "+x.a}).join("\n\n")+"\n";
}
function download(){
 var l=lessonName(),name=(l+" דף "+pageNo()).replace(/[\\\/:*?"<>|]/g,"-")+".txt";
 var blob=new Blob(["\ufeff"+copyText()],{type:"text/plain;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=u;a.download=name;document.body.appendChild(a);a.click();
 setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u)},1500);
}
function enhance(b){
 b.setAttribute("data-pwg","1");b.className+=" pwg-box";
 var kids=Array.prototype.slice.call(b.childNodes),box=document.createElement("div");
 var det=document.createElement("details"),sum=document.createElement("summary");sum.textContent="דרך חלופית: שמירה כ-PDF והגשה בטופס";det.appendChild(sum);
 kids.forEach(function(n){det.appendChild(n)});
 box.innerHTML="<h3 style='text-align:right;margin:0 0 8px'>סיימתם? שולחים למורה</h3><p class='note' style='text-align:right'>העבודה נשלחת ישירות למורה מהחשבון שלכם, בלי PDF ובלי טופס. אפשר גם להוריד עותק לעצמכם.</p><div class='pwg-signin'></div><button type='button' class='pwg-send' id='pwgSend'>שליחה למורה</button><p id='pwgSendStatus' role='status' class='note' style='text-align:right'></p><button type='button' class='pwg-dl' id='pwgDl'>הורדת עותק למכשיר</button>";
 b.appendChild(box);b.appendChild(det);
 box.querySelector("#pwgDl").onclick=download;
 box.querySelector("#pwgSend").onclick=send;
 var key=lastKey();var t=get(key);if(t)setStatus("נשלח בעבר ב־"+new Date(+t).toLocaleString("he-IL")+". אפשר לשלוח שוב גרסה מעודכנת.");
 updateSend();
}
function lastKey(){return "pwg:sent:"+(ses&&verified?ses.email:"none")+":"+lessonName()+":"+pageNo()}
function setStatus(t){var n=document.getElementById("pwgSendStatus");if(n)n.textContent=t}
function updateSend(){
 var btn=document.getElementById("pwgSend");if(!btn)return;
 var signed=!!(ses&&valid()&&verified);btn.disabled=!signed||sending;
 var si=document.querySelector(".pwg-signin");
 if(si){var sg=signed?"1":"0";if(si.dataset.s===sg)return;si.dataset.s=sg;si.innerHTML="";if(!signed){var p=document.createElement("p");p.className="note";p.style.textAlign="right";p.textContent="כדי לשלוח, היכנסו קודם עם חשבון בית הספר.";si.appendChild(p);var d=document.createElement("div");si.appendChild(d);renderGoogleBtn(d)}}
}
async function submissionIdFor(principal,subject,lesson,page,answers){
 if(!window.crypto||!crypto.subtle||!window.TextEncoder)throw new Error("secure_id_unavailable");
 var payload=JSON.stringify([principal,subject,lesson,page,answers]);
 var digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(payload));
 return "s"+Array.from(new Uint8Array(digest)).map(function(b){return b.toString(16).padStart(2,"0")}).join("");
}
async function send(){
 if(sending||!verified||!valid())return;
 var btn=document.getElementById("pwgSend"),ans=collect();
 if(!ans.some(function(x){return x.a.trim()})){setStatus("כתבו לפחות תשובה אחת לפני השליחה.");return}
 sending=true;btn.disabled=true;setStatus("שולחים...");
 var l=lessonName(),pg=pageNo(),sub=subjectName(l),initialSession=ses;
 try{
  var sid=await submissionIdFor(initialSession.email,sub,l,pg,ans);
  if(ses!==initialSession||!verified||!valid())throw new Error("auth");
  var r=await api({action:"submit",submissionId:sid,subject:sub,lesson:l,page:pg,answers:ans});
  if(ses!==initialSession)return;
  if(l===lessonName()&&pg===pageNo()){
   set(lastKey(),Date.now());
   setStatus(r.duplicate?"העבודה כבר נקלטה אצל המורה. לא נשלחה כפילות.":"נשלח למורה בהצלחה ב־"+hhmm(new Date())+". אפשר להמשיך לתרגל.");
  }
 }catch(e){
  if(ses===initialSession&&l===lessonName()&&pg===pageNo())setStatus(e.message==="expired"||e.message==="auth"?"הכניסה פגה. היכנסו שוב ושלחו שוב.":"לא התקבל אישור שהעבודה נקלטה. גבו את התשובות ונסו שוב.");
 }finally{sending=false;updateSend();}
}
function fixTexts(){
 if(!(ses&&valid()&&verified)||state==="connecting"||state==="syncerr")return;
 var n=document.getElementById("hwSaveStatus");
 if(n&&/במכשיר זה בלבד/.test(n.textContent)){
  n.textContent=n.textContent.replace("נשמר במכשיר זה בלבד. עדיין לא נשלח.","נשמר, ומסתנכרן עם החשבון שלך. עדיין לא נשלח למורה.").replace("התשובות נשמרות במכשיר זה בלבד. כדאי לגבות לפני מעבר למכשיר אחר.","התשובות נשמרות בחשבון שלך ומופיעות בכל מכשיר. עדיין לא נשלחו למורה.");
 }
 var pn=document.querySelector(".hw-picker p.note");
 if(pn&&/במכשיר זה בלבד/.test(pn.textContent))pn.textContent="אפשר להקליד כאן או להדפיס. התשובות נשמרות בחשבון שלך. כדי לשלוח למורה, גללו למטה ולחצו על ״שליחה למורה״.";
}
function enhanceAll(){
 var b=document.querySelector(".hw-bottom:not([data-pwg])");if(b)enhance(b);
 updateSend();fixTexts();
}
new MutationObserver(function(){enhanceAll()}).observe(document.getElementById("app"),{childList:true,subtree:true});
renderBar();loadGis();
})();
