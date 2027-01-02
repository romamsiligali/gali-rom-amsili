/* Run: node --test practice-with-gali/tests/worksheet-policy.test.cjs.
   Uses authored lesson catalogue and synthetic browser storage; never accesses real submissions. */
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=["data-core.js","data-hebrew.js","data-science.js","bible.js","history.js","history-next.js","technology-units.js","new-subjects.js","learning-plus.js","homework-hebrew.js","homework-science.js","homework-humanities.js","bible-deepening.js","homework-progression.js","new-subjects-homework.js","new-curriculum-homework.js","worksheet-policy.js"];
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const catalogueSource=files.map(read).join('\n;\n');
const pre='var readAny=function(){},lesson=function(){},sheet=function(){},window={};\n';
const catalogue=new Function(pre+catalogueSource+'\nreturn SUBJECTS.flatMap(s=>s.topics.flatMap(t=>t.lessons.map(l=>({name:l.name,sourceBank:!!l.homeworkBank,pages:PracticeWorksheetPolicy.get(l),count:PracticeWorksheetPolicy.count(l)}))));')();
test('legacy requirements remain two pages',()=>{
 const legacy=catalogue.filter(l=>!l.sourceBank&&l.pages.a.length);
 assert.equal(legacy.length>=28,true);
 for(const name of ["שם עצם, שם תואר ופועל","שבעת בנייני הפועל","עובדה ודעה","כתיבת פסקת עמדה","מילות קישור: הוספה, ניגוד, ויתור ומסקנה","משפט פשוט, משפט מורכב ומשפט מחובר","מילים נרדפות, הפכים, שורש, משפחת מילים, דימוי והאנשה","מבוא להיסטוריה | חוקרים את העבר","יוון העתיקה | ערי המדינה והפוליס","אלי יוון | מיתוסים, סמלים ואמונות","חיי התרבות ביוון | ספורט ותיאטרון","החינוך בספרטה ובאתונה","יהושע ח׳ | מהכישלון בעי לברית בהר עיבל","יהושע ט׳ | חלק א׳: איך הצליחו הגבעונים להטעות?","יהושע ט׳ | חלק ב׳: השקר התגלה, מה עושים עכשיו?","יהושע י׳ | הברית עם הגבעונים ושמש בגבעון דום","יהושע י״א | מלכי הצפון וחצור","יהושע י״ב–כ״ג | גשר קצר לחלוקת הנחלות","יהושע כ״ד | נאום הפרידה והברית בשכם","מורשת | סיפורים, מקומות וערכים","מורשת | אזורי הארץ והסיפורים שלהם","תקשורת | מוען, מסר, נמען ומשוב","תקשורת | שפת גוף, הקשר והקשבה","חזרה: בעקבות האנרגיה","חזרה: אנרגיית האור","חזרה: אנרגיית הקול","חזרה: אנרגיה חשמלית","חזרה מסכמת: כל הפרק"]){
  const lesson=legacy.find(l=>l.name===name);assert.ok(lesson,name);assert.equal(lesson.count,2,name);
 }
});
test('nine new Dec 29 lessons expose exactly one required worksheet, retain archived B',()=>{
 for(const name of ["אלכסנדר הגדול | ממקדוניה לאימפריה","מפגש בין תרבויות | העולם ההלניסטי","היוונים וסיפורי האלים | בודקים מקור היסטורי","מערכת טכנולוגית | צורך, מטרה ורכיבים","איך מערכת פועלת? | קלט, תהליך, פלט ובקרה","תחנת חשמל | טורבינה, מחולל והמרות אנרגיה","מקורות חשמל, רשת החשמל ואחריות לסביבה","איך מייצרים מוצר? | תכנון, חומרים ותהליך ייצור","ייצור ידני ותעשייתי | איכות, סביבה וצרכנות"]){
  const lesson=catalogue.find(l=>l.name===name);assert.ok(lesson,name);assert.equal(lesson.count,1,name);assert.equal(lesson.pages.a.length,8,name);assert.equal(lesson.pages.b.length,0,name);assert.equal(lesson.pages.archivedB.length,8,name);
 }
});
test('unknown future title defaults to one required page',()=>{
 const p=new Function(pre+catalogueSource+'\nreturn PracticeWorksheetPolicy.get({name:"Synthetic future",homeworkBank:{a:["A"],b:["B"]}})')();
 assert.deepEqual(p,{a:['A'],b:[],archivedB:['B']});
});
const fake="var trace=[],html=\"\",ids={},storage=new Map(),trackBox=null;\nvar window={print:function(){}};\nvar localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))};\nvar readAny=function(){},lesson=function(){},sheet=function(){},subject=function(){},quiz=function(){};\nfunction safeText(v){return String(v).replace(/&/g,\"&amp;\").replace(/</g,\"&lt;\")}\nfunction node(tag){return {tagName:tag,className:\"\",textContent:\"\",children:[],style:{},dataset:{},hidden:true,setAttribute:function(){},appendChild:function(el){this.children.push(el)},insertAdjacentElement:function(pos,el){trackBox=el},remove:function(){},addEventListener:function(){},focus:function(){},select:function(){},matches:function(){return false},querySelector:function(){return null}}}\nvar document={head:node(\"head\"),body:node(\"body\"),createElement:node,getElementById:id=>ids[id]||null};\nvar topEl=node(\"top\");\nvar app={firstElementChild:topEl,querySelector:function(sel){if(sel===\".hw-picker\")return topEl;if(sel.startsWith(\"#\"))return ids[sel.slice(1)]||null;return null},querySelectorAll:function(){return []},addEventListener:function(){},prepend:function(el){trackBox=el}};\nfunction show(h,t){html=h;ids={};for(var m of h.matchAll(/id='([^']+)'(?: class='([^']*)')?/g)){var n=node(\"control\");n.className=m[2]||\"\";ids[m[1]]=n}}\nfunction tree(x){return [x.textContent].concat(...x.children.map(tree)).join(\"|\")}\nfunction setTimeout(){}\n";
const testCode="var l=SUBJECTS.flatMap(s=>s.topics.flatMap(t=>t.lessons)).find(l=>l.homeworkBank),old=SUBJECTS[0].topics[0].lessons[0];\nstorage.set(\"homework:v2:\"+l.name+\":b:0\",\"synthetic archive answer\");\nstorage.set(\"gali:learning-progress:v1:\"+encodeURIComponent(l.name),JSON.stringify({studied:true,quizDone:true,a:true,b:true,reportedA:true,reportedB:true}));\nsheet(l);\nvar one={html:html,archive:ids.hwArchivedText?.value,stepTree:tree(trackBox),hwA:ids.hwA?.className,hasB:!!ids.hwB};\nsheet(old);\nvar two={html:html,stepTree:tree(trackBox),hwA:ids.hwA?.className,hasB:!!ids.hwB};ids.hwB.onclick();\nvar b={html:html,hwB:ids.hwB?.className};\nreturn {one,two,b,quality:window.PRacticeHomeworkQuality()};";
const result=new Function(fake+catalogueSource+'\n'+read('homework-ui.js')+'\n'+read('learning-progress.js')+'\n'+testCode)();
test('single worksheet UI has no second page; archived answer still copyable; 3-step progress',()=>{
 assert.equal(result.one.hasB,false);assert.equal(result.one.hwA,'active');
 assert.ok(result.one.html.includes('דף משימה אחד בלבד'));assert.ok(result.one.archive.includes('synthetic archive answer'));
 assert.ok(result.one.stepTree.includes('3 מתוך 3'));assert.ok(!result.one.stepTree.includes('סיימתי דף 2'));
});
test('legacy UI preserves switching and 4-step progress',()=>{
 assert.equal(result.two.hasB,true);assert.ok(result.two.stepTree.includes('מתוך 4'));assert.ok(result.two.stepTree.includes('סיימתי דף 2'));assert.equal(result.b.hwB,'active');
});
