const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict'), {webcrypto}=require('node:crypto');
const code=fs.readFileSync(require('path').join(__dirname,'sync.js'),'utf8');
function extract(name,next){let i=code.indexOf('function '+name+'('),j=code.indexOf('\nfunction '+next+'(',i+1);if(i<0||j<0)throw Error(name);return code.slice(i,j)}
const extracted=extract('accept','clearLocal')+'\n'+'async '+extract('submissionIdFor','fixTexts');
let passes=0;
function harness(initial={},shouldConfirm=true){
 let data=new Map(Object.entries(initial)), alerts=[], pulls=0, statuses=[], calls=[], status='', session=null;
 let ctx={window:{crypto:webcrypto,TextEncoder},crypto:webcrypto,TextEncoder,Uint8Array,Array,JSON,Date,Map,Math,Promise,OWNER:'pwg:owner',TOK:'pwg:tok',ses:null,verified:false,sending:false,state:'out',get:k=>data.get(k)||null,set:(k,v)=>data.set(k,String(v)),keys:()=>[...data.keys()].filter(k=>k.startsWith('homework:v2:')),alert:m=>alerts.push(m),confirm:()=>shouldConfirm,sessionStorage:{removeItem:()=>{}},setState:x=>statuses.push(x),renderBar:()=>{},enhanceAll:()=>{},pullMerge:()=>pulls++,document:{getElementById:()=>({disabled:false})},collect:()=>[{q:'שאלה',a:'תשובה'}],lessonName:()=> 'lesson',subjectName:()=> 'subject',pageNo:()=> '1',valid:()=> true,api:async b=>{calls.push(b);return {ok:true}},setStatus:x=>status=x,lastKey:()=> 'receipt',hhmm:()=> '12:00',updateSend:()=>{}};
 vm.createContext(ctx);vm.runInContext(extracted,ctx);
 return {ctx,data,alerts,pulls:()=>pulls,calls,statuses,status:()=>status};
}
(async()=>{
 let h=harness({'pwg:owner':'a@example.test','homework:v2:lesson':'existing'});
 h.ctx.accept('token',{email:'b@example.test',exp:9999999999});
 assert.equal(h.ctx.ses,null);assert.equal(h.data.get('homework:v2:lesson'),'existing');assert.equal(h.data.get('pwg:owner'),'a@example.test');assert.equal(h.pulls(),0);passes++;
 h=harness({'pwg:owner':'a@example.test','homework:v2:lesson':'existing'});
 h.ctx.accept('token',{email:'a@example.test'});assert.equal(h.pulls(),1);assert.equal(h.ctx.verified,false);assert.equal(h.data.get('homework:v2:lesson'),'existing');passes++;
 h=harness({'homework:v2:lesson':'legacy'},false);h.ctx.accept('token',{email:'a@example.test'});assert.equal(h.data.get('homework:v2:lesson'),'legacy');assert.equal(h.pulls(),0);passes++;
 h=harness({'homework:v2:lesson':'legacy'},true);h.ctx.accept('token',{email:'a@example.test'});assert.equal(h.data.has('pwg:owner'),false);assert.equal(h.pulls(),1);passes++;
 let h2=harness(); const args=['a@example.test','subject','lesson','1',[{q:'שאלה',a:'תשובה'}]];
 const id=await h.ctx.submissionIdFor(...args);assert.match(id,/^s[a-f0-9]{64}$/);assert.equal(id,await h2.ctx.submissionIdFor(...args));passes++;
 assert.notEqual(id,await h2.ctx.submissionIdFor('b@example.test',...args.slice(1)));passes++;
 assert.notEqual(id,await h2.ctx.submissionIdFor(...args.slice(0,4),[{q:'שאלה',a:'תשובה אחרת'}]));passes++;
 h2.ctx.ses={email:'a@example.test'}; await h2.ctx.send();assert.equal(h2.calls.length,0);passes++;
 h2.ctx.verified=true; await h2.ctx.send();assert.equal(h2.calls.length,1);assert.equal(h2.calls[0].submissionId,id);passes++;
 let h3=harness();h3.ctx.ses={email:'a@example.test'};h3.ctx.verified=true;await h3.ctx.send();assert.equal(h3.calls[0].submissionId,id);passes++;
 console.log(passes+' targeted synthetic checks passed (not browser or live Google tests)');
})().catch(e=>{console.error(e);process.exit(1)})
