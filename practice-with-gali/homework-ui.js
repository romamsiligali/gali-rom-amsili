/* דפי עבודה לפי מדיניות השיעור, שמירת תשובות וגיבוי עצמאי */
(function(){
"use strict";
var FORM_SUBMISSION_URL="https://docs.google.com/forms/d/e/1FAIpQLSeJqbkwGLAefPJzrXW9K_KC2vYOq_Nbshb716q7SizA1OfLBA/viewform";
var previousLesson=lesson;
lesson=function(s,l){
 previousLesson(s,l);
 var worksheetButton=document.getElementById("worksheet");
 if(worksheetButton)worksheetButton.textContent=PracticeWorksheetPolicy.count(l)===1?"📝 דף משימה לבית":"📝 דפי עבודה לבית";
};
function getHomeworks(l){
 return PracticeWorksheetPolicy.get(l);
}
var homeworkPending=new Map();
sheet=function(l){
 var pages=getHomeworks(l);
 var current="a",twoPages=pages.b.length>0;
 function reportSave(text){var n=document.getElementById("hwSaveStatus");if(n&&n.textContent!==text)n.textContent=text}
 function readAnswer(key){if(homeworkPending.has(key))return homeworkPending.get(key);try{return localStorage.getItem(key)||""}catch(e){return ""}}
 function writeAnswer(key,value){try{localStorage.setItem(key,value);if(localStorage.getItem(key)!==value)throw Error();homeworkPending.delete(key);return true}catch(e){homeworkPending.set(key,value);return false}}
 function questionsPending(){return pages[current].some((_,i)=>homeworkPending.has(storageKey(i)))}
 function backupText(fields){return [l.name+" | דף "+(current==="a"?"1":"2"),"שם: __________",...Array.from(fields,f=>(+f.dataset.i+1)+". "+f.value)].join("\n")}
 function storageKey(i){return "homework:v2:"+l.name+":"+current+":"+i}
 function archivedAnswers(){
  return (pages.archivedB||[]).map((question,i)=>({question:question,answer:readAnswer("homework:v2:"+l.name+":b:"+i)})).filter(item=>item.answer.trim());
 }
 function exportText(fields){
   var date=new Date().toLocaleDateString("he-IL");
   var lines=["תרגול עם גלי",l.name,"דף "+(current==="a"?"1":"2"),"תאריך: "+date,"","עותק של התשובות מהדפדפן. הקובץ אינו מהווה אישור הגשה למורה.",""];
   Array.from(fields).forEach(function(field,i){
     lines.push((i+1)+". "+(pages[current][i]||"משימה")+"\nתשובה: "+field.value+"\n");
   });
   return lines.join("\n");
 }
 async function saveTextCopy(fields){
   var txt=exportText(fields),base=(l.name+" דף "+(current==="a"?"1":"2")).replace(/[\\/:*?"<>|]/g,"-"),name="תרגול עם גלי - "+base+".txt";
   var file=new File(["\ufeff",txt],name,{type:"text/plain;charset=utf-8"});
   try {
     if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){
       await navigator.share({files:[file],title:"עותק תשובות - תרגול עם גלי"});
       reportSave("נפתח מסך השיתוף. ניתן לשמור את העותק בקבצים. העבודה עדיין לא הוגשה למורה.");
       return;
     }
   }catch(err){
     if(err&&err.name==="AbortError")return;
   }
   var url=URL.createObjectURL(file),a=document.createElement("a");
   a.href=url;a.download=name;a.style.display="none";document.body.appendChild(a);a.click();
   setTimeout(function(){a.remove();URL.revokeObjectURL(url)},2000);
   reportSave("הופעלה הורדת עותק. בדקו בתיקיית ההורדות שהקובץ נשמר. העבודה עדיין לא הוגשה למורה.");
 }
 function render(){
  var questions=pages[current];
  var title=twoPages?(current==="a"?"דף 1 | תרגול וביסוס":"דף 2 | המשך והעמקה"):"דף משימה | תרגול ויישום";
  var h="<div class='hw-picker noprint'><h2>משימות לבית</h2><p>"+(twoPages?"בשיעור זה נדרשים שני דפי העבודה. התחילו בדף 1 כדי לבסס את היסודות, ואז המשיכו לדף 2 ליישום ולהעמקה.":"בשיעור זה נדרש דף משימה אחד בלבד. ענו על כל השאלות בדף ושלחו פעם אחת למורה. בטופס בחרו דף 1.")+"</p>";
  h+="<div class='hw-buttons'><button id='hwA' class='"+(current==="a"?"active":"")+"'>"+(twoPages?"דף 1: יסודות":"דף משימה אחד")+" · "+pages.a.length+" משימות</button>";
  if(twoPages)h+="<button id='hwB' class='"+(current==="b"?"active":"")+"'>דף 2: העמקה · "+pages.b.length+" משימות</button>";
  h+="</div>";
  h+="<p class='note'>אפשר להקליד כאן או להדפיס. התשובות נשמרות במכשיר זה בלבד. כדי לשלוח למורה, שמרו את הדף כ-PDF והעלו אותו לטופס ההגשה המוסדי שבהמשך הדף.</p></div>";
  h+="<p id='hwSaveStatus' role='status' class='note noprint'>התשובות נשמרות במכשיר זה בלבד. כדאי לגבות לפני מעבר למכשיר אחר.</p>";
  h+="<button type='button' id='hwTxt' class='big blue noprint' style='margin:8px 0;font-size:1.06rem;padding:12px'>הורדת עותק של התשובות למכשיר (ללא PDF)</button>";
  h+="<p class='note noprint'>באייפון אפשר לבחור \u201eשמירה בקבצים\u201c בחלון השיתוף. הקובץ אינו נשלח למורה ולא מחליף את ההגשה.</p>";
  h+="<button type='button' id='hwBackup' class='noprint'>הצגת תשובות להעתקה</button><textarea id='hwBackupText' class='noprint' readonly hidden aria-label='תשובות לגיבוי' rows='8' style='width:100%;box-sizing:border-box'></textarea>";
  if(!twoPages&&archivedAnswers().length){h+="<details class='noprint'><summary>גיבוי תשובות מהגרסה הקודמת (דף 2, ללא הגשה נוספת)</summary><p>התשובות שנשמרו קודם נשארו זמינות להעתקה. אין צורך להגיש דף זה שוב או להשלימו.</p><textarea id='hwArchivedText' readonly aria-label='גיבוי תשובות מדף 2' rows='8' style='width:100%;box-sizing:border-box'></textarea></details>";}
  h+="<article class='hw-page'><h2>תרגול עם גלי</h2><p class='hw-subject'>"+safeText(l.name)+"</p><h3>"+title+"</h3>";
  h+="<div class='hw-identity'><span>שם: ________________________</span><span>תאריך: ______________</span></div>";
  h+="<p class='hw-instructions'><strong>הוראות:</strong> קראו את כל המשימות. כתבו תשובות מלאות, והסבירו כשמבקשים מכם לנמק. זמן עבודה משתנה לפי השאלות והקצב שלכם. "+(twoPages?"בצעו תחילה את דף 1 ואחריו את דף 2.":"יש להגיש את דף המשימה היחיד לאחר שהשלמתם אותו.")+"</p>";
  h+="<ol class='hw-questions'>";
  questions.forEach((question,i)=>{
    h+="<li><div class='hw-question-text'>"+safeText(question)+"</div>";
    h+="<textarea class='hw-answer noprint' data-i='"+i+"' rows='3' aria-label='תשובה למשימה "+(i+1)+"' placeholder='כתבו כאן תשובה...'></textarea>";
    h+="<div class='hw-print-answer' data-typed='"+i+"'></div><div class='hw-lines'></div></li>";
  });
  h+="</ol><div class='hw-footer'>בדקו: האם עניתם על כל סעיפי השאלה? האם נימקתם כשנדרשת הנמקה?</div></article>";
  h+="<div class='hw-bottom noprint'><h3 style='text-align:right;margin:0 0 10px'>סיימתם? כך מגישים למורה</h3>";
  h+="<p class='note' style='text-align:right'>1. לחצו על הכפתור הכחול ובחרו בחלון ההדפסה ״שמירה כ-PDF״. ודאו שהקובץ נשמר במכשיר. אם הקלדתם תשובות, הן יופיעו בקובץ.</p>";
  h+="<button class='big blue' id='hwPrint' style='font-size:1.18rem;padding:14px'>🖨️ שלב 1: שמירת הדף כ-PDF</button>";
  h+="<p class='note' style='text-align:right;margin-top:16px'>2. פתחו את טופס ההגשה, בחרו את המקצוע ואת שם השיעור, ציינו את מספר הדף וצרפו את קובץ ה-PDF ששמרתם. רק לחיצה על ״שליחה״ בטופס משלימה את ההגשה.</p>";
  h+="<a class='hw-submit-link' href='"+FORM_SUBMISSION_URL+"' target='_blank' rel='noopener noreferrer' aria-label='שלב 2: פתיחת טופס הגשת העבודה למורה'>📤 שלב 2: הגשת העבודה למורה</a>";
  h+="<p class='note' style='text-align:right'>הטופס נפתח בלשונית חדשה ומחייב כניסה לחשבון Google המוסדי. פתיחת הטופס לבדה אינה שולחת את העבודה.</p></div>";
  show(h,"דפי עבודה");
  document.getElementById("hwA").onclick=()=>{if(current!=="a"){current="a";render()}};
  var second=document.getElementById("hwB");if(second)second.onclick=()=>{if(current!=="b"){current="b";render()}};
  var archived=document.getElementById("hwArchivedText");if(archived)archived.value=archivedAnswers().map(item=>item.question+"\nתשובה: "+item.answer).join("\n\n");
  document.getElementById("hwPrint").onclick=()=>window.print();
  document.getElementById("hwTxt").onclick=()=>saveTextCopy(app.querySelectorAll(".hw-answer"));
  var fields=app.querySelectorAll(".hw-answer");
  var backupBox=document.getElementById("hwBackupText");
  document.getElementById("hwBackup").onclick=()=>{backupBox.value=backupText(fields);backupBox.hidden=false;backupBox.focus();backupBox.select();reportSave("העתיקו את התשובות המסומנות ושמרו עותק, או שלחו למייל המוסדי של גלי. התשובות לא נשלחו עדיין.")};
  if(questionsPending())reportSave("יש תשובות שלא נשמרו במכשיר. העתיקו אותן לגיבוי לפני סגירת הדף.");
  fields.forEach(field=>{
    var i=+field.dataset.i,stored=readAnswer(storageKey(i)),typed=app.querySelector("[data-typed='"+i+"']");
    field.value=stored;
    if(typed)typed.textContent=stored;
    field.addEventListener("input",()=>{
      var ok=writeAnswer(storageKey(i),field.value);
      if(!backupBox.hidden)backupBox.value=backupText(fields);
      reportSave(ok&&!questionsPending()?"נשמר במכשיר זה בלבד. עדיין לא נשלח.":"יש תשובות שלא נשמרו במכשיר. העתיקו אותן לגיבוי לפני סגירת הדף.");
      if(typed)typed.textContent=field.value;
    });
  });
 }
 render();
};
/* משוב למורה בלבד, ללא הופעה באפליקציה */
window.PRacticeHomeworkQuality=function(){
 var out=[];
 SUBJECTS.filter(s=>s.topics.length).forEach(s=>s.topics.forEach(t=>t.lessons.forEach(l=>{
   var w=getHomeworks(l);
   out.push({subject:s.name,lesson:l.name,numberOfWorksheets:PracticeWorksheetPolicy.count(l),foundation:w.a.length,deepening:w.b.length,minimum:w.b.length?Math.min(w.a.length,w.b.length):w.a.length});
 })));
 return out;
};
})();