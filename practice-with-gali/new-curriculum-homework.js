/* טעינת מאגר השאלות בלי שינוי מנגנון ההגשה. בשיעורים חדשים דף א הוא דף ההגשה היחיד; דף ב הישן נשמר לגיבוי תשובות קיימות בלבד. */
(function(){
"use strict";
if(typeof MORE_HOMEWORK==="undefined")window.MORE_HOMEWORK={};
SUBJECTS.forEach(function(s){
 (s.topics||[]).forEach(function(t){
  (t.lessons||[]).forEach(function(l){
   if(l.homeworkBank && !MORE_HOMEWORK[l.name]){
    MORE_HOMEWORK[l.name]={
      a:(l.homeworkBank.a||[]).slice(),
      b:(l.homeworkBank.b||[]).slice()
    };
   }
  });
 });
});
})();
