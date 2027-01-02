/* התקדמות אישית בדפדפן. דיווח הגשה ידני אינו אישור קליטה. */
(function(){
"use strict";
var PREFIX="gali:learning-progress:v1:";
function safe(s){return typeof safeText==="function"?safeText(String(s)):String(s)}
function key(l){return PREFIX+encodeURIComponent(l.name)}
function loadProgress(l){try{var a=JSON.parse(localStorage.getItem(key(l))||"{}");return a&&typeof a==="object"?a:{}}catch(e){return {}}}
function saveProgress(l,a){try{localStorage.setItem(key(l),JSON.stringify(a));return true}catch(e){return false}}
function bank(l){return PracticeWorksheetPolicy.get(l)}
function countAnswers(l,p){var q=bank(l)[p],n=0;for(var i=0;i<q.length;i++){try{if((localStorage.getItem("homework:v2:"+l.name+":"+p+":"+i)||"").trim())n++}catch(e){}}return {filled:n,total:q.length}}
function confirmed(l,p){try{var mail=localStorage.getItem("pwg:owner");return !!(mail&&localStorage.getItem("pwg:sent:"+mail+":"+l.name+":"+(p==="a"?"1":"2")))}catch(e){return false}}
function allowed(l,p){return bank(l)[p].length>0}
function flags(l){var a=loadProgress(l);return {studied:!!a.studied,quizDone:!!a.quizDone,a:!!a.a,b:!!a.b,reportedA:!!a.reportedA,reportedB:!!a.reportedB}}
function progress(l){var a=flags(l),hasQuiz=!!(l.quiz&&l.quiz.length),max=1+Number(hasQuiz)+Number(allowed(l,"a"))+Number(allowed(l,"b"));return {done:Number(a.studied)+Number(hasQuiz&&a.quizDone)+Number(allowed(l,"a")&&a.a)+Number(allowed(l,"b")&&a.b),max:max}}
function topicTotals(t){var d=0,n=0;for(var i=0;i<t.lessons.length;i++){var p=progress(t.lessons[i]);d+=p.done;n+=p.max}return {done:d,total:n}}
function element(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
var css=document.createElement("style");
css.textContent=".gali-track{direction:rtl;text-align:right;margin:12px 0;padding:16px;border:1px solid #d9dff5;border-radius:20px;background:linear-gradient(135deg,#fffdf6,#f2f8ff);box-shadow:0 2px 7px #22407516;color:#22314c}.gali-track h3{font-size:1.18rem;margin:0 0 8px}.gali-track p{margin:7px 0}.gali-track .track-small{color:#50617d;font-size:.88rem;line-height:1.5}.gali-track .track-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}.gali-track .track-step{border:2px solid #ccd7ed;background:white;color:#23416b;border-radius:14px;min-height:66px;cursor:pointer;padding:9px 5px;font:600 .94rem/1.3 system-ui,sans-serif;overflow-wrap:anywhere}.gali-track .track-step.active{background:#e9f6e9;border-color:#48a16a;color:#155735}.gali-track .track-step:disabled{cursor:not-allowed;opacity:.6}.gali-track .track-step:focus-visible{outline:3px solid #255bdf;outline-offset:2px}.gali-track .track-rows{border-top:1px solid #dce2f1;margin-top:9px;padding-top:8px}.gali-track .track-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:5px 0}.gali-track .track-report{border:1px solid #b5c8ea;border-radius:10px;background:#fff;color:#244e80;padding:7px 10px;font:600 .85rem system-ui;cursor:pointer}.gali-track .track-report.done{background:#fff2d6;border-color:#d6a650;color:#684900}.gali-track .track-meter{height:12px;background:#d9e6f9;border-radius:999px;overflow:hidden;direction:ltr;margin:7px 0}.gali-track .track-meter-fill{height:100%;background:linear-gradient(90deg,#5c90e8,#51ba9d);border-radius:999px}.gali-track .track-ok{color:#187341;font-weight:700}.gali-track .track-flag{color:#805612;font-weight:700}.gali-topic-progress{font-size:.86rem;color:#195d90;font-weight:700;margin:5px 0 8px}.gali-lesson-progress{font-size:.85rem;color:#1b5686;font-weight:700;margin:4px 0}@media(max-width:520px){.gali-track .track-steps{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.gali-track .track-step{font-size:.83rem;min-height:78px}}@media print{.gali-track,.gali-topic-progress,.gali-lesson-progress{display:none!important}}";
document.head.appendChild(css);
function meter(parent,done,total){var bar=element("div","track-meter");bar.setAttribute("role","progressbar");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(total));bar.setAttribute("aria-valuenow",String(done));var fill=element("div","track-meter-fill");fill.style.width=(total?Math.round(done/total*100):0)+"%";bar.appendChild(fill);parent.appendChild(bar)}
function miniSummary(l){var p=progress(l);var reported=flags(l);var submissions=Number(allowed(l,"a")&&(reported.reportedA||confirmed(l,"a")))+Number(allowed(l,"b")&&(reported.reportedB||confirmed(l,"b")));return p.done+"/"+p.max+" שלבי למידה"+(submissions?" · "+submissions+" דפי עבודה שסומנו כהגשה":"")}
function refreshTopic(s){var ps=app.querySelectorAll("div.panel");s.topics.forEach(function(t,i){var el=ps[i];if(!el)return;var old=el.querySelector(".gali-topic-progress");if(old)old.remove();var z=topicTotals(t);var label=element("div","gali-topic-progress","ההתקדמות שלי: "+z.done+"/"+z.total+" שלבים · "+(z.total?Math.round(z.done/z.total*100):0)+"%");var h=el.querySelector("h3");if(h)h.insertAdjacentElement("afterend",label);
 var bs=el.querySelectorAll("button.opt[data-l]");bs.forEach(function(b,j){var old=b.querySelector(".gali-lesson-progress");if(old)old.remove();var l=t.lessons[j];if(l){b.appendChild(element("small","gali-lesson-progress",miniSummary(l)))}});
 });}
function track(l,isSheet){var old=app.querySelector(".gali-track");if(old)old.remove();var f=flags(l),p=progress(l);var box=element("section","gali-track");box.setAttribute("aria-label","התקדמות אישית בלמידה");
 box.appendChild(element("h3",null,"ההתקדמות שלי"));
 box.appendChild(element("p","track-small","הסימונים נשמרים בדפדפן במכשיר זה. סיום התרגול מזוהה אוטומטית. סיום דף אינו אישור להגשתו למורה."));
 box.appendChild(element("p",null,p.done+" מתוך "+p.max+" שלבי למידה הושלמו"));
 meter(box,p.done,p.max);
 var steps=element("div","track-steps");
 var defs=[["studied","1. למדתי את הנושא",true]];if(l.quiz&&l.quiz.length)defs.push(["quizDone","2. סיימתי תרגול",false]);
 if(allowed(l,"a"))defs.push(["a",(defs.length+1)+". "+(allowed(l,"b")?"סיימתי דף 1":"סיימתי דף משימה"),true]);
 if(allowed(l,"b"))defs.push(["b",(defs.length+1)+". סיימתי דף 2",true]);
 defs.forEach(function(item){var on=!!f[item[0]],btn=element("button","track-step"+(on?" active":""),(on?"✓ ":"○ ")+item[1]);btn.type="button";btn.disabled=!item[2];btn.setAttribute("aria-pressed",on?"true":"false");btn.onclick=function(){var state=loadProgress(l);state[item[0]]=!state[item[0]];if(!saveProgress(l,state)){alert("לא ניתן לשמור במכשיר זה. בדקו את הגדרות הדפדפן.");return}track(l,isSheet)};steps.appendChild(btn)});
 box.appendChild(steps);
 var rows=element("div","track-rows");rows.appendChild(element("p","track-small","דפי העבודה: מילוי תשובות והגשה הם שני דברים שונים."));
 ["a","b"].forEach(function(page){if(!allowed(l,page))return;var z=countAnswers(l,page),row=element("div","track-row");var part=page==="a"?"1":"2",label=allowed(l,"b")?"דף "+part:"דף המשימה",rec=confirmed(l,page),report=page==="a"?f.reportedA:f.reportedB;
 row.appendChild(element("span",null,label+" · "+z.filled+"/"+z.total+" תשובות מולאו"));
 if(rec){row.appendChild(element("strong","track-ok","השרת אישר קליטה"))}
 else{var b=element("button","track-report"+(report?" done":""),report?"✓ סימנתי שהגשתי":"סימנתי שהגשתי");b.type="button";b.setAttribute("aria-pressed",report?"true":"false");b.onclick=function(){var st=loadProgress(l),k=page==="a"?"reportedA":"reportedB";st[k]=!st[k];if(!saveProgress(l,st)){alert("לא ניתן לשמור את הסימון במכשיר זה.");return}track(l,isSheet)};row.appendChild(b)}
 rows.appendChild(row);
 if(report&&!rec)rows.appendChild(element("p","track-small track-flag",label+": זהו סימון שלך בלבד. כדי לוודא שהעבודה נקלטה, יש לבדוק את טופס Google או לקבל אישור מהמורה."));
 });
 box.appendChild(rows);if(isSheet)box.appendChild(element("p","track-small","לאחר שמילאת את הדף אפשר לסמן כאן שסיימת. לאחר שליחה בפועל בטופס, אפשר לסמן שהגשת."));
 var target=isSheet?app.querySelector(".hw-picker")||app.firstElementChild:app.firstElementChild;
 if(target)target.insertAdjacentElement("afterend",box);else app.prepend(box);
}
var originalSubject=subject;
subject=function(s){originalSubject(s);refreshTopic(s)};
var originalLesson=lesson;
lesson=function(s,l){originalLesson(s,l);track(l,false)};
var activeSheet=null,inputTimer=null;
app.addEventListener("input",function(e){
 if(!activeSheet||!e.target||!e.target.matches(".hw-answer"))return;
 clearTimeout(inputTimer);inputTimer=setTimeout(function(){
  if(app.querySelector(".hw-questions")&&activeSheet)track(activeSheet,true);
 },140);
});
var originalSheet=sheet;
sheet=function(l){
 activeSheet=l;originalSheet(l);track(l,true);
 var a=app.querySelector("#hwA"),b=app.querySelector("#hwB");
 [a,b].forEach(function(x){if(!x)return;x.addEventListener("click",function(){
  setTimeout(function(){if(app.querySelector(".hw-questions"))track(l,true)},40);
 })});
};
var currentlyInQuiz=null;
var previousQuiz=quiz;
var previousShow=show;
quiz=function(l){currentlyInQuiz=l;previousQuiz(l)};
show=function(html,title){
 if(currentlyInQuiz&&title==="תרגול"&&typeof html==="string"&&html.includes("<h2>סיימתם!</h2>")){
  var st=loadProgress(currentlyInQuiz);st.quizDone=true;saveProgress(currentlyInQuiz,st);
  currentlyInQuiz=null;
 }
 return previousShow.apply(this,arguments);
};
})();
