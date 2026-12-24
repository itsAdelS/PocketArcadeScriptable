// Dependency-free DOM/canvas harness, including hostile WebView global names.
// This exercises game logic, not physical device rendering.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.dataset={};this.value='65';this.hidden=false;this.listeners={};this._classes=new Set;this.classList={add:k=>this._classes.add(k),remove:k=>this._classes.delete(k),toggle:(k,v)=>v?this._classes.add(k):this._classes.delete(k)}}
 get firstChild(){return this.children[0]||null}append(...x){this.children.push(...x)}appendChild(x){this.children.push(x);return x}removeChild(x){this.children.splice(this.children.indexOf(x),1);return x}addEventListener(k,f){(this.listeners[k]??=[]).push(f)}getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)})}setPointerCapture(){}setAttribute(k,v){this[k]=v}getBoundingClientRect(){return {left:0,top:0,width:980,height:530}}
 click(){if(!this.disabled)this.onclick?.()}
}
const engine=fs.readFileSync(path.join(__dirname,'../src/engine.js'),'utf8'),page=fs.readFileSync(path.join(__dirname,'../src/page.html'),'utf8').replace('__ENGINE__',()=>engine);
function harness(fail=false,saved=null){const ids={},events={},document={getElementById(id){if(fail&&id==='table')return null;return ids[id]??=new Element(id==='table'?'canvas':'div')},createElement:tag=>new Element(tag),addEventListener(){},hidden:false},sandbox={document,performance:{now:()=>0},requestAnimationFrame(){},addEventListener(k,f){(events[k]??=[]).push(f)},console};sandbox.window=sandbox;Object.defineProperty(sandbox,'screen',{value:{width:402,height:874},configurable:false});vm.createContext(sandbox);for(let m of page.replace('__POOL_STATE__',()=>JSON.stringify(saved)).matchAll(/<script>([\s\S]*?)<\/script>/g)){vm.runInContext(m[1].replace('// TEST_HOOK','window.__testEval=code=>eval(code);'),sandbox)}return {ids,sandbox,events,run:s=>sandbox.__testEval(s)}}
const {ids,sandbox,run}=harness();assert.equal(sandbox.__poolBoot.ready,true);assert.equal(run('viewMode'),'menu');assert.equal(run('queue'),null,'unhydrated startup must not overwrite save');assert.equal(sandbox.loadRecord(run('E.initial()')),'ready');assert.equal(run('queue.type'),'save');assert.equal(sandbox.screen.width,402);run('start("local",1)');assert.equal(run('viewMode'),'game');assert.equal(run('state.match.mode'),'local');run('drawTable()');ids.shoot.click();assert.equal(run('state.match.phase'),'moving');run('while(state.match.phase==="moving")E.step(state.match);refresh();drawTable()');assert.notEqual(run('state.match.phase'),'moving');ids.back.click();assert.equal(run('viewMode'),'menu');run('state.credits=500;showShop("cue")');const find=(n,text)=>n.textContent===text?n:n.children.map(c=>find(c,text)).find(Boolean);let b=find(ids.menu,'120 C');assert(b);b.click();assert.equal(run('state.equipped.cue'),'obsidian');assert.equal(run('state.credits'),380);run('showMenu();resume()');assert.equal(run('viewMode'),'game');const saved=run('JSON.stringify(state)');assert.equal(sandbox.loadRecord(JSON.parse(saved)),'ready');assert.equal(run('state.equipped.cue'),'obsidian');assert.equal(run('viewMode'),'menu');console.log('PASS UI startup, global-name isolation, hydration, start, draw, shoot, settle, shop, resume, saved state');
const restored=harness(false,JSON.parse(saved));assert.equal(restored.sandbox.__poolBoot.ready,true);assert.equal(restored.run('state.equipped.cue'),'obsidian');assert.equal(restored.run('viewMode'),'menu');assert.equal(JSON.parse(restored.sandbox.getSave()).state.credits,380);console.log('PASS embedded checkpoint restores without native evaluation');
const failed=harness(true);assert.equal(failed.sandbox.__poolBoot.ready,false);assert.match(failed.sandbox.__poolBoot.error,/getContext|null/);assert(failed.ids.menu.children.some(n=>/STARTUP ERROR/.test(n.textContent)));console.log('PASS startup error is displayed instead of a blank screen');

const gestures=harness(false,JSON.parse(JSON.stringify(run('E.initial()'))));
const gr=gestures.run,gi=gestures.ids;
function pointer(target,type,id,x,y){const e={pointerId:id,clientX:x,clientY:y,preventDefault(){}};for(const f of (target?gi[target].listeners[type]:gestures.events[type])||[])f(e)}
gr('start("practice",1)');const initialAngle=gr('state.match.angle');
pointer('table','pointerdown',1,200,100);assert.equal(gr('state.match.angle'),initialAngle);
pointer('table','pointermove',1,260,130);pointer(null,'pointerup',1,415,130);
let angle=gr('state.match.angle');assert(Math.abs(angle-initialAngle-.168)<1e-9);
pointer('table','pointerdown',2,30,440);assert.equal(gr('state.match.angle'),angle,'new touch must not snap angle');
pointer('table','pointermove',2,60,440);pointer(null,'pointercancel',2,60,440);assert(Math.abs(gr('state.match.angle')-angle-.084)<1e-9);assert.equal(gr('aimPointer'),null);
gi.power.getBoundingClientRect=()=>({height:142});
// Even a distant release, cancelled touch, or stray finger cannot rotate the cue.
const stable=gr('state.match.angle');
pointer('table','pointerdown',11,100,100);pointer(null,'pointerup',11,400,400);
assert.equal(gr('state.match.angle'),stable);
pointer('table','pointerdown',12,100,100);pointer('table','pointermove',99,400,100);
pointer(null,'lostpointercapture',12,400,100);assert.equal(gr('state.match.angle'),stable);
gi.aimR.click();assert(Math.abs(gr('state.match.angle')-stable-.0025)<1e-9);
gi.aimL.click();assert(Math.abs(gr('state.match.angle')-stable)<1e-9);
let previous=gr('state.match.power'),shots=gr('state.match.shots');
pointer('power','pointerdown',3,20,200);pointer(null,'pointerup',3,20,200);assert.equal(gr('state.match.shots'),shots);assert.equal(gr('state.match.power'),previous);
pointer('power','pointerdown',4,20,200);pointer('power','pointermove',4,20,256);assert(Math.abs(gr('state.match.power')-.5)<1e-9);pointer(null,'pointercancel',4,20,256);assert.equal(gr('state.match.power'),previous);assert.equal(gr('state.match.shots'),shots);
pointer('power','pointerdown',5,20,200);pointer('power','pointermove',5,20,270);pointer('power','pointermove',5,20,200);pointer(null,'pointerup',5,20,200);assert.equal(gr('state.match.shots'),shots);
pointer('power','pointerdown',6,20,200);pointer('power','pointermove',6,20,256);pointer(null,'pointerup',6,145,330);assert.equal(gr('state.match.phase'),'moving');assert.equal(gr('state.match.shots'),shots+1);assert(Math.abs(gr('state.match.angle')-stable)<1e-9);assert(Math.abs(gr('state.match.power')-.5)<1e-9);pointer(null,'lostpointercapture',6,20,256);assert.equal(gr('state.match.shots'),shots+1);assert.equal(gr('powerPointer'),null);
console.log('PASS re-grab aiming, relative swipes, pull power, no-fire taps, cancel, retract and release exactly once');
gr('state.match=E.newMatch("practice");state.match.balls=[{n:0,x:100,y:225,vx:0,vy:0,sunk:false},{n:1,x:400,y:225,vx:0,vy:0,sunk:false}];state.match.angle=0;state.match.power=.05');
let weak=gr('shotGuide(state.match)');assert.equal(weak.hit,null);assert(weak.length<278);
gr('state.match.power=.25');let medium=gr('shotGuide(state.match)');assert.equal(medium.hit.n,1);
gr('state.match.power=.95');let strong=gr('shotGuide(state.match)');assert.equal(strong.hit.n,1);assert(strong.length>=medium.length);assert(strong.objectLength>medium.objectLength);
gr('state.match.balls[1].x=400;state.match.balls.push({n:2,x:500,y:225,vx:0,vy:0,sunk:false})');assert(gr('shotGuide(state.match).objectLength')<=78.00001);
console.log('PASS power-sensitive cue and object-ball guide respects reach and obstacles');

// Preview geometry must end at the actual pocket mouth instead of a phantom cushion.
gr('state.match.balls=[{n:0,x:470,y:125,vx:0,vy:0,sunk:false},{n:1,x:700,y:200,vx:0,vy:0,sunk:false}];state.match.angle=-Math.PI/2;state.match.power=.9');
const guide=gr('shotGuide(state.match)'), boundary=gr('E.traceBoundary(E.cue(state.match),0,-1)');
assert(boundary.pocket);assert.equal(boundary.pocket.x,450);assert(Math.abs(guide.length-boundary.length)<1e-6);
console.log('PASS preview terminates at the same off-center pocket mouth as physics');
