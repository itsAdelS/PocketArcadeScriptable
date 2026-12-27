const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const trace=[];
const S=vm.runInNewContext(fs.readFileSync(__dirname+'/../System/v2-seamless.js','utf8')+'\nSeamless',{trace,Date,Math,Promise,Set,Error});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const timerHandles=new Set();
class Timer{
 static schedule(ms,repeat,fn){
  const t={invalidate(){clearTimeout(id);clearInterval(id);timerHandles.delete(t)}};
  const id=repeat?setInterval(fn,ms):setTimeout(()=>{timerHandles.delete(t);fn()},ms);timerHandles.add(t);return t;
 }
}
class View{
 constructor(){this.active=0;this.max=0;this.loads=0;this.handlerWrites=0}
 set shouldAllowRequest(fn){this.handlerWrites++;if(typeof fn!=='function')throw TypeError('null is not an object')}
 async loadHTML(type){this.loads++;this.type=type;const w={nextAction(cb){w.waiter=cb},ack(){trace.push('ack')},getSave(){return 42}};this.w=w;this.ctx=vm.createContext({window:w,setTimeout,clearTimeout});}
 async evaluateJavaScript(code,cb){
  this.active++;this.max=Math.max(this.active,this.max);
  try{
   if(code===S.TAB){setTimeout(()=>{this.w.__pa23Return=true;this.w.__pa23Exit?.()},15);return}
   if(code===S.SUSPEND){if(this.type==='callback')this.w.waiter?.({state:'saved'});return true}
   if(cb)return await new Promise((resolve,reject)=>{this.ctx.completion=resolve;try{vm.runInContext(code,this.ctx)}catch(e){reject(e)}});
   return vm.runInContext(code,this.ctx);
  }finally{this.active--}
 }
}
const callback=`const v=new WebView();await v.loadHTML('callback');
let closed=false;const pump=async()=>{while(!closed){try{const a=await v.evaluateJavaScript("window.nextAction(completion)",true);trace.push(a.state);await v.evaluateJavaScript("window.ack()")}catch(_){return}}};pump();await v.present();closed=true;trace.push('cleanup');Script.complete();`;
const polling=`const v=new WebView();await v.loadHTML('polling');Timer.schedule(5,true,async()=>{try{const a=await v.evaluateJavaScript("window.getSave()");trace.push(a)}catch(_){}});await v.present();trace.push('poll cleanup');`;
const view=new View();
function runtime(source){return S.create({view,source,title:'Test',entryPath:'/test.js',fm:{},NativeTimer:Timer,sleep:ms=>wait(Math.min(ms,100)),drainMs:40,callbackMs:20})}
(async()=>{
 new Function(S.TAB);new Function(S.SUSPEND);
 let r=await runtime(callback).run();assert.equal(r.reason,'return');assert.equal(r.reusable,true);assert.deepEqual(trace,['saved','ack','cleanup']);assert.equal(view.max,1);assert.equal(view.handlerWrites,0);
 r=await runtime(polling).run();assert.equal(r.reason,'return');assert.equal(r.reusable,true);assert.ok(trace.includes(42));assert.ok(trace.includes('poll cleanup'));assert.equal(timerHandles.size,0);const n=trace.length;await wait(20);assert.equal(trace.length,n);assert.equal(view.loads,2);assert.equal(view.max,1);assert.equal(view.handlerWrites,0);
 r=await runtime('const v=new WebView();const other=new WebView();').run();assert.equal(r.reason,'error');assert.match(r.error,/one cartridge WebView/);
 r=await runtime('const v=new WebView();v.shouldAllowRequest=()=>true;').run();assert.equal(r.reason,'error');assert.match(r.error,/navigation handlers/);assert.equal(view.handlerWrites,0);
 const cand={enabled:true,state:{},game:{mode:'folder'},standalone:false,ready:true,source:'x',digest:'approved',matches:(_s,_g,d)=>d==='approved'};
 assert.equal(S.trustedCandidate(cand),true);for(const change of [{enabled:false},{standalone:true},{ready:false},{digest:'changed'},{source:''},{game:{mode:'standalone'}}])assert.equal(S.trustedCandidate({...cand,...change}),false);
 console.log('PASS callback exit, late save + acknowledgement, polling drain, timer cleanup, repeated shared view, single native evaluation, unsupported second view, exact trust gate');
})().catch(e=>{console.error(e);process.exitCode=1});
