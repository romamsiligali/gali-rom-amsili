/* פיילוט מצגת בלבד. סביבת אחסון מדומה מבודדת מהאפליקציה הפעילה. */
(function () {
 "use strict";
 var pre="pwg:pilot:20261224:", deviceKey=pre+"device";
 var get0=Storage.prototype.getItem, set0=Storage.prototype.setItem, del0=Storage.prototype.removeItem, key0=Storage.prototype.key;
 var real=window.localStorage;
 function rawGet(k){try{return get0.call(real,k)}catch(e){return null}}
 function rawSet(k,v){try{return set0.call(real,k,String(v))}catch(e){return null}}
 var device=rawGet(deviceKey)||"phone";
 function signed(){return rawGet(pre+"signed:"+device)==="yes"}
 function isCloudKey(k){return /^(homework:v2:|stars:)/.test(k)}
 function localKey(k){return pre+"device:"+device+":"+k}
 function cloudKey(k){return pre+"cloud:"+k}
 Storage.prototype.getItem=function(k){
   if(this!==real)return get0.call(this,k);
   var v=rawGet(localKey(k));
   if(v===null&&signed()&&isCloudKey(k)){
     v=rawGet(cloudKey(k));
     if(v!==null)rawSet(localKey(k),v);
   }
   return v;
 };
 Storage.prototype.setItem=function(k,v){
   if(this!==real)return set0.call(this,k,v);
   var r=rawSet(localKey(k),v);
   if(signed()&&isCloudKey(k))rawSet(cloudKey(k),v);
   return r;
 };
 Storage.prototype.removeItem=function(k){
   if(this!==real)return del0.call(this,k);
   del0.call(real,localKey(k));
   if(signed()&&isCloudKey(k))del0.call(real,cloudKey(k));
 };
 // "שמירת ענן" כאן היא סימולציה מקומית בלבד. אין גישה לחשבונות או לשרת תלמידים.
 window.PWG_PILOT={
   device:function(){return device},
   signed:signed,
   signIn:function(){
     rawSet(pre+"signed:"+device,"yes");
     try{
       for(var i=0;i<real.length;i++){
         var k=key0.call(real,i), p=pre+"device:"+device+":";
         if(k&&k.indexOf(p)===0){
           var logical=k.slice(p.length);
           if(isCloudKey(logical)&&rawGet(cloudKey(logical))===null){
             rawSet(cloudKey(logical),rawGet(k));
           }
         }
       }
     }catch(e){}
     location.reload();
   },
   signOut:function(){rawSet(pre+"signed:"+device,"no");location.reload()},
   switchDevice:function(){rawSet(deviceKey,device==="phone"?"computer":"phone");location.reload()},
   rawGet:rawGet,
   rawSet:rawSet,
   keyPrefix:pre
 };
})();