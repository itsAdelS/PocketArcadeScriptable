const path=require('node:path');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const install=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/input.js'),'utf8')+'\ninstallSticks');
class Target{
 constructor(){this.listeners={};this.knob={style:{}}}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
 fire(type,e={}){for(const f of this.listeners[type]||[])f(e)}
 contains(t){return t===this.knob}
 querySelector(){return this.knob}
 getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}
 setPointerCapture(){throw Error('capture denied')}
 hasPointerCapture(){return false}
}
const win=new Target,doc=new Target,left=new Target,right=new Target,m={x:0,y:0},a={x:0,y:0};win.ontouchstart=null;let enabled=true;
const input=install([{el:left,out:m},{el:right,out:a}],()=>enabled,win,doc);
const t=(identifier,target,x=87,y=50)=>({identifier,target,clientX:x,clientY:y});
const fire=(type,touches,changedTouches)=>doc.fire(type,{touches,changedTouches,cancelable:true,preventDefault(){}});
const eq=(o,x,y=0)=>assert.deepEqual(o,{x,y});
const l=t(1,left),r=t(2,right,50,87);
let count=0;function test(name,fn){input.reset();enabled=true;fn();console.log('PASS',name);count++}
test('two independent thumbs, release only movement',()=>{fire('touchstart',[l],[l]);fire('touchstart',[l,r],[r]);eq(m,1);eq(a,0,1);fire('touchend',[r],[l]);eq(m,0);eq(a,0,1);fire('touchend',[],[r]);eq(a,0)});
test('release outside the stick',()=>{fire('touchstart',[l],[l]);const moved=t(1,doc,140,50);fire('touchmove',[moved],[moved]);eq(m,1);fire('touchend',[],[moved]);eq(m,0)});
test('missed end repaired by other thumb movement',()=>{fire('touchstart',[l,r],[l,r]);fire('touchmove',[r],[r]);eq(m,0);eq(a,0,1)});
test('new touch recovers stale owner',()=>{fire('touchstart',[l],[l]);let other=t(3,left,13,50);fire('touchstart',[other],[other]);eq(m,-1);fire('touchend',[],[other]);eq(m,0)});
test('new finger replaces old on same stick without old release canceling new',()=>{let other=t(3,left,13,50);fire('touchstart',[l],[l]);fire('touchstart',[l,other],[other]);eq(m,-1);fire('touchend',[other],[l]);eq(m,-1)});
test('stationary movement retained during other thumb activity',()=>{fire('touchstart',[l,r],[l,r]);for(let i=0;i<100;i++)fire('touchmove',[l,r],[r]);eq(m,1);eq(a,0,1)});
test('cancel resets only canceled thumb',()=>{fire('touchstart',[l,r],[l,r]);fire('touchcancel',[r],[l]);eq(m,0);eq(a,0,1)});
test('blur and orientation releases both',()=>{for(let event of ['blur','orientationchange','pagehide']){fire('touchstart',[l,r],[l,r]);win.fire(event);eq(m,0);eq(a,0)}});
test('hidden webview clears both',()=>{fire('touchstart',[l,r],[l,r]);doc.hidden=true;doc.fire('visibilitychange');eq(m,0);eq(a,0);doc.hidden=false});
test('pause clears thumb and ignores touch until reenabled',()=>{fire('touchstart',[l,r],[l,r]);enabled=false;input.reset();fire('touchmove',[l,r],[l,r]);eq(m,0);eq(a,0);enabled=true;fire('touchstart',[l],[l]);eq(m,1)});
const pointer=(pointerId,extra={})=>({pointerId,pointerType:'mouse',button:0,buttons:1,clientX:87,clientY:50,cancelable:true,preventDefault(){},...extra});
test('pointer capture failure and document up',()=>{left.fire('pointerdown',pointer(1));eq(m,1);doc.fire('pointerup',pointer(1));eq(m,0)});
test('lost mouse release recovered by no-button move',()=>{left.fire('pointerdown',pointer(1));doc.fire('pointermove',pointer(1,{buttons:0}));eq(m,0)});
test('touch pointer duplicate ignored',()=>{left.fire('pointerdown',pointer(1,{pointerType:'touch'}));eq(m,0);fire('touchstart',[l],[l]);doc.fire('pointerup',pointer(1,{pointerType:'touch'}));eq(m,1)});
test('right stick uses independent pointer cancellation',()=>{left.fire('pointerdown',pointer(1));right.fire('pointerdown',pointer(2));doc.fire('lostpointercapture',pointer(1));eq(m,0);eq(a,1)});
console.log(count+' input regression tests passed.');
