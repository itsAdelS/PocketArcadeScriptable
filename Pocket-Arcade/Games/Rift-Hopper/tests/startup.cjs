const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../riftHopper.js'),'utf8');
const template=source.match(/const html = `([\s\S]*?)`;/)[1];
function checkPage(native,legacy){
 const elements={}, handlers={}, writes={}, draws=[];
 const context=new Proxy({},{get:(_,p)=>p==='fillStyle'?undefined:(...a)=>draws.push([p,...a]),set:()=>true});
 const page={window:{addEventListener(){}},document:{
  getElementById(id){return elements[id]??=(id==='game'?{getContext:()=>context,getBoundingClientRect:()=>({width:320,height:180})}:{textContent:''})},
  addEventListener:(name,fn)=>handlers[name]=fn},localStorage:{getItem:()=>String(legacy),setItem:(k,v)=>writes[k]=v},requestAnimationFrame(){},Math,Number};
 vm.createContext(page);
 vm.runInContext(template.replace('__RIFT_BEST__',String(native)).match(/<script>([\s\S]*?)<\/script>/)[1],page);
 assert.equal(page.window.__riftBoot,true);
 assert.equal(page.window.getMuseumScore(),Math.max(native,legacy));
 assert.ok(draws.length>0);
 assert.equal(elements.best.textContent,String(Math.max(native,legacy)).padStart(5,'0'));
 handlers.pointerdown({preventDefault(){}});
 assert.equal(elements.status.textContent,'RUN!');
 vm.runInContext('distance=12000;crash()',page);
 assert.equal(page.window.getMuseumScore(),1000);
 assert.equal(writes.riftHopperBest,'1000');
}
checkPage(120,30);checkPage(20,150);
async function native({fallback=false,corrupt=false,widget=false,fail=false,seed=80}={}){
 const prefix='/docs/rift-hopper-museum-v1-', files=new Map([[prefix+'0.json',corrupt?'bad':JSON.stringify({rev:2,state:{version:1,best:seed}})]]);
 const events=[],writes=[];let presented=false, timer, complete=false, finish;
 const fm={joinPath:(a,b)=>a+'/'+b,documentsDirectory:()=>'/docs',temporaryDirectory:()=>'/tmp',fileExists:p=>files.has(p),readString:p=>files.get(p),writeString:(p,s)=>{files.set(p,s);writes.push(p)},remove:p=>files.delete(p)};
 const w={setPadding(){},addText(){return {}},addSpacer(){}};
 const sandbox={console:{log(){}},config:{runsInWidget:widget},FileManager:{local:()=>fm},Script:{complete(){complete=true},setWidget(){events.push('widget')}},URLScheme:{forRunningScript:()=>''},Color:class{},Font:{boldMonospacedSystemFont(){}},ListWidget:class{constructor(){return w}},Alert:class{addAction(){}async presentAlert(){events.push('alert')}},
 WebView:class{
  async loadFile(p){events.push('loadFile');assert.ok(files.get(p).includes('const nativeBest='+ (corrupt?0:seed)));if(fallback||fail)throw Error('fail')}
  async loadHTML(html){events.push('loadHTML');assert.ok(html.includes('const nativeBest='+(corrupt?0:seed)));if(fail)throw Error('fail')}
  present(){presented=true;events.push('present');return new Promise(r=>finish=r)}
  async evaluateJavaScript(_code,callback){assert.equal(presented,true);assert.equal(callback,false);events.push('poll');return JSON.stringify({boot:true,best:150})}
 },Timer:{schedule(_ms,_repeat,fn){assert.ok(presented);timer=fn;return {invalidate(){events.push('invalidate')}}}}};
 const promise=vm.runInNewContext('(async()=>{'+source+'})()',sandbox);
 if(!widget&&!fail){await new Promise(setImmediate);assert.ok(timer);timer();await new Promise(setImmediate);finish()}
 await promise;assert.ok(complete);
 if(widget){assert.deepEqual(events,['widget']);return}
 if(fail){assert.deepEqual(events,['loadFile','loadHTML','alert']);return}
 assert.deepEqual(events,fallback?['loadFile','loadHTML','present','poll','invalidate']:['loadFile','present','poll','invalidate']);
 if(corrupt||seed>150){assert.equal(writes.filter(p=>p.startsWith('/docs')).length,0)}
 else{assert.deepEqual(JSON.parse(files.get(prefix+'1.json')),{rev:3,state:{version:1,best:150}});assert.ok(files.has(prefix+'0.json'))}
 assert.ok(![...files.keys()].some(p=>p.startsWith('/tmp')));
}
(async()=>{await native();await native({fallback:true});await native({corrupt:true});await native({seed:200});await native({fail:true});await native({widget:true});console.log('PASS: initial canvas draw, score hydration, touch start, score export, native file startup, fallback, widget path, saved score preservation, corrupt data retained and cleanup')})().catch(e=>{console.error(e);process.exitCode=1});
