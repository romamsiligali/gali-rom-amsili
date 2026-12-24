/* הדגמה בלבד: התחברות, גיבוי ואישור הגשה מדומים. ללא שרת או נתוני תלמידים. */
(function(){
"use strict";
var d=window.PWG_PILOT;if(!d)return;
var css=document.createElement("style");
css.textContent="#pwgPilotBar{background:#fff9df;border:2px solid #d7a139;border-radius:16px;margin:8px auto 15px;max-width:1050px;padding:14px;line-height:1.6}#pwgPilotBar strong{color:#684500;font-size:1.1rem}.pwgPilotRow{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin-top:10px}.pwgPilotRow button{font:inherit;font-weight:800;background:#6755dc;color:#fff;border:0;border-radius:12px;padding:10px 12px;cursor:pointer}.pwgPilotBox{background:#f1fcf9;border:2px solid #70c9aa;border-radius:18px;padding:15px;margin:15px 0;text-align:right}.pwgPilotBox button{font:inherit;display:block;width:100%;border:0;border-radius:14px;font-size:1.09rem;font-weight:800;background:#11875a;color:white;padding:14px;margin:10px 0;cursor:pointer}.pwgPilotBox button[disabled]{background:#8d9b97;cursor:default}.pwgPilotBox button.pwgPilotDl{background:#306bc6}.pwgPilotReceipt{background:white;padding:12px;border:1px solid #bddbc9;border-radius:12px;white-space:pre-wrap}.pwgPilotBox details{margin:16px 0}.pwgPilotBox summary{cursor:pointer;font-weight:700}@media print{#pwgPilotBar,.pwgPilotBox{display:none!important}}";
document.head.appendChild(css);
var hdr=document.querySelector("header"),bar=document.createElement("section");bar.id="pwgPilotBar";bar.className="noprint";hdr.parentNode.insertBefore(bar,hdr.nextSibling);
function b(t,fn){var e=document.createElement("button");e.type="button";e.textContent=t;e.onclick=fn;return e}
function p(t){var e=document.createElement("p");e.textContent=t;return e}
var head=document.createElement("strong");head.textContent="פיילוט לצפייה ואישור בלבד";bar.appendChild(head);
bar.appendChild(p("השיעורים ודפי העבודה אמיתיים. התחברות, מעבר מכשירים ואישור ההגשה מדומים, ולא נשלח דבר למורה."));
var row=document.createElement("div");row.className="pwgPilotRow";
row.appendChild(p("מכשיר בהדגמה: "+(d.device()==="phone"?"טלפון":"מחשב")));
row.appendChild(b("מעבר מדומה ל"+(d.device()==="phone"?"מחשב":"טלפון"),d.switchDevice));
row.appendChild(d.signed()?b("התנתקות מחשבון הדגמה",d.signOut):b("כניסה מדומה עם חשבון בית הספר",d.signIn));
bar.appendChild(row);
function lesson(){var e=document.querySelector(".hw-subject");return e?e.textContent.trim():""}
function page(){var a=document.getElementById("hwA");return a&&a.classList.contains("active")?"1":"2"}
function answers(){var q=document.querySelectorAll(".hw-question-text");return Array.from(document.querySelectorAll(".hw-answer"),(e,i)=>({q:q[i]?q[i].textContent.trim():"",a:e.value}))}
function sentKey(){return d.keyPrefix+"submitted:"+d.device()+":"+lesson()+":"+page()}
function status(t){var e=document.getElementById("pwgPilotReceipt");if(e)e.textContent=t}
function send(){
 if(!d.signed()){status("היכנסו תחילה עם חשבון ההדגמה.");return}
 var a=answers();if(!a.some(x=>x.a.trim())){status("כתבו לפחות תשובה אחת לפני השליחה.");return}
 var id="DEMO-"+Math.random().toString(36).slice(2,8).toUpperCase(),at=new Date().toLocaleString("he-IL");
 d.rawSet(sentKey(),JSON.stringify({id:id,at:at,answers:a}));
 status("אישור קבלה מדומה: "+id+"\n"+at+"\nלא נשלח דבר למורה. זוהי הדגמה בלבד.");
}
function download(){
 var body="תרגול עם גלי | "+lesson()+" | דף "+page()+"\nדוגמה בלבד. לא נשלח למורה.\n\n"+answers().map((x,i)=>(i+1)+". "+x.q+"\nתשובה: "+x.a).join("\n\n");
 var url=URL.createObjectURL(new Blob(["\ufeff"+body],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");
 a.href=url;a.download="דוגמה - "+lesson().replace(/[\\/:*?"<>|]/g,"-")+".txt";document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},1500);
}
function enhance(){
 var area=document.querySelector(".hw-bottom:not([data-pilot])");if(!area)return;area.dataset.pilot="1";
 var details=document.createElement("details"),summary=document.createElement("summary");summary.textContent="דרך חלופית: PDF וטופס ההגשה הישן (תצוגה בלבד)";details.appendChild(summary);
 Array.from(area.childNodes).forEach(n=>details.appendChild(n));
 var box=document.createElement("section");box.className="pwgPilotBox";var h=document.createElement("h3");h.textContent="סיימתם? שולחים למורה";box.appendChild(h);
 box.appendChild(p("בגרסה המתוכננת שולחים ישירות, בלי PDF ובלי טופס. כאן אפשר להתנסות בלי לשלוח."));
 var sendButton=b("שליחה למורה (הדגמה בלבד)",send);sendButton.disabled=!d.signed();box.appendChild(sendButton);
 if(!d.signed())box.appendChild(p("התחברו למעלה עם חשבון ההדגמה כדי לנסות שליחה."));
 var receipt=document.createElement("div");receipt.id="pwgPilotReceipt";receipt.className="pwgPilotReceipt";receipt.setAttribute("role","status");
 receipt.textContent="לא בוצעה שליחה. זהו מסך הדגמה.";box.appendChild(receipt);
 try{var old=JSON.parse(d.rawGet(sentKey())||"null");if(old)receipt.textContent="אישור קבלה מדומה קודם: "+old.id+"\n"+old.at}catch(e){}
 var dl=b("הורדת עותק (TXT)",download);dl.className="pwgPilotDl";box.appendChild(dl);
 box.appendChild(p("הסנכרון בין הטלפון והמחשב הוא הדמיה בדפדפן הזה, לא סנכרון Google אמיתי."));
 box.appendChild(details);area.appendChild(box);
}
var app=document.getElementById("app");if(app)new MutationObserver(enhance).observe(app,{childList:true,subtree:true});enhance();
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(a&&/docs\.google\.com\/forms\/|forms\.gle\//.test(a.href)){e.preventDefault();e.stopPropagation();alert("פיילוט בלבד. שליחת עבודות אמת מתבצעת באפליקציית הכיתה.")}},true);
})();