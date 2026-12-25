const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/preview.html','utf8'),script=html.match(/<script>([\s\S]*)<\/script>/)[1];
const els={},handlers={};let queued,paint=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function element(id){return els[id]??(els[id]={style:{},children:[],hidden:false,classList:{toggle(k,v){els[id].hidden=v}},getContext:()=>paint,addEventListener(k,f){handlers[id+':'+k]=f},setPointerCapture(){},appendChild(x){this.children.push(x)},set textContent(v){this.txt=v;this.children=[]},get textContent(){return this.txt}})}
const controls=['left','right','guard','burst','punchL','punchR'].map(a=>Object.assign(element(a),{dataset:{act:a}}));
const ctx={document:{getElementById:element,querySelectorAll:()=>controls,createElement:()=>element('new'+Object.keys(els).length),addEventListener(){}},window:{addEventListener(){}},requestAnimationFrame:f=>queued=f,Math,JSON};vm.createContext(ctx);vm.runInContext(script,ctx);

const state=()=>JSON.parse(ctx.window.getSave());
const run=src=>vm.runInContext(src,ctx);
function press(a,id=1){handlers[a+':pointerdown']({preventDefault(){},pointerId:id})}
function release(a,id=1){handlers[a+':pointerup']({pointerId:id})}
assert.equal(element('list').children.length,5);assert.equal(element('list').children[1].disabled,true);queued(1);element('list').children[0].onclick();assert.equal(element('fight').hidden,false);queued(17);element('back').onclick();assert.equal(element('result').hidden,false);element('again').onclick();assert.equal(element('result').hidden,true);press('left');queued(33);handlers['left:pointercancel']({pointerId:1});assert.equal(run('held.size'),0);
// Regression: pointerdown happens BETWEEN animation frames, not in the RAF update.
run("r.phase='open';r.enemy=1;r.cd=0");
press('punchL');assert.equal(state().wins,1);assert.equal(state().unlocked,1);assert.equal(element('result').hidden,false);assert.equal(element('fight').hidden,true);assert.equal(run('held.size'),0);
for(let t=50;t<=2000;t+=16)queued(t);
assert.equal(state().wins,1);assert.equal(state().bouts,1);assert.equal(run('r.impact'),0);release('punchL');
element('continue').onclick();assert.equal(run('r.i'),1);assert.equal(element('result').hidden,true);
// Second path: a terminal state produced outside input must be settled on the next frame.
run("r.phase='open';r.enemy=1;r.cd=0;E.act(r,'punchR')");queued(2020);assert.equal(state().wins,2);assert.equal(element('result').hidden,false);
element('again').onclick();assert.equal(run('r.i'),1);assert.equal(run('r.phase'),'idle');
// Timeout loss in the frame loop uses the same result path.
run('r.time=.01');queued(2040);assert.equal(state().bouts,3);assert.equal(state().wins,2);assert.equal(element('resultTitle').textContent,'SYSTEM OFFLINE');element('continue').onclick();assert.equal(element('menu').hidden,false);
console.log('UI regressions passed: actual pointerdown KO between frames, exactly-once save, finite impact, next challenger, fallback frame settlement, rematch, timeout and circuit.');
