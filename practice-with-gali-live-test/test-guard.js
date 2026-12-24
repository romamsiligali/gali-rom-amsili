/* מבודד לחלוטין את נתוני דפדפן הפיילוט מנתוני האפליקציה הרגילה, גם באותו דומיין. */
(function(){"use strict";
var ls=window.localStorage,ss=window.sessionStorage,prefix="pwg:live-test:v1:";
var proto=Storage.prototype,original={
 getItem:proto.getItem,setItem:proto.setItem,removeItem:proto.removeItem,key:proto.key,clear:proto.clear,
 length:Object.getOwnPropertyDescriptor(proto,"length")
};
var isTest=function(s){return s===ls||s===ss};
var prefixed=function(k){return prefix+String(k)};
function rawKeys(store){var out=[],len=original.length&&original.length.get?original.length.get.call(store):0;
 for(var i=0;i<len;i++){var key=original.key.call(store,i);if(key&&key.indexOf(prefix)===0)out.push(key.slice(prefix.length))}
 return out;
}
proto.getItem=function(key){return original.getItem.call(this,isTest(this)?prefixed(key):key)};
proto.setItem=function(key,value){return original.setItem.call(this,isTest(this)?prefixed(key):key,value)};
proto.removeItem=function(key){return original.removeItem.call(this,isTest(this)?prefixed(key):key)};
proto.key=function(index){if(!isTest(this))return original.key.call(this,index);return rawKeys(this)[+index]||null};
proto.clear=function(){if(!isTest(this))return original.clear.call(this);
 var keys=rawKeys(this);for(var i=0;i<keys.length;i++)original.removeItem.call(this,prefixed(keys[i]));};
if(original.length&&original.length.configurable)Object.defineProperty(proto,"length",{
 configurable:true,enumerable:original.length.enumerable,
 get:function(){return isTest(this)?rawKeys(this).length:original.length.get.call(this)}
});
})();
