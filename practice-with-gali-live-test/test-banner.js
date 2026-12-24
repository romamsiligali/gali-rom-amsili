/* סימון בולט של סביבת הניסוי ומניעת פתיחת טופס הגשות אמת. */
(function(){"use strict";
var style=document.createElement("style");
style.textContent=".pwg-live-test-warning{background:#fff1b8;color:#513806;border-bottom:3px solid #bf850e;padding:12px 16px;font:700 1rem/1.55 system-ui,sans-serif;text-align:center;position:relative;z-index:30}.pwg-live-test-warning strong{display:block;font-size:1.18rem}.pwg-live-test-warning span{font-size:.93rem}.pwg-live-test-warning a{color:#13528b;text-decoration:underline}@media print{.pwg-live-test-warning{display:none!important}}";
document.head.appendChild(style);
var banner=document.createElement("div");banner.className="pwg-live-test-warning";banner.setAttribute("role","note");
var bold=document.createElement("strong");bold.textContent="סביבת ניסוי אמיתית למורה בלבד. אין לשלוח לתלמידים.";banner.appendChild(bold);
var sub=document.createElement("span");sub.textContent="התחברות וסנכרון מחוברים לשרת הבדיקה. יש להזין תשובות דמה בלבד. התשובות כאן מבודדות מהאפליקציה של הכיתה. ההגשה תיצור שורת בדיקה בגיליון החדש.";banner.appendChild(sub);
var header=document.querySelector("header");if(header)header.parentNode.insertBefore(banner,header);
document.addEventListener("click",function(event){var link=event.target.closest&&event.target.closest("a");
 if(link&&/docs\.google\.com\/forms\/|forms\.gle\//i.test(link.href)){
 event.preventDefault();event.stopPropagation();alert("טופס ההגשה הישן אינו זמין בניסוי כדי למנוע הגשת אמת בטעות. בדקי את הכפתור הירוק: שליחה למורה.");
 }},true);
})();
