const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(path.join(__dirname,'../pocketPool.js'),'utf8');
async function launch(mode){
 const events=[],writes=[],alerts=[],files=new Map();let saved,fire;
 const fm={documentsDirectory:()=>'/saves',temporaryDirectory:()=>'/tmp',joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p),writeString:(p,s)=>{files.set(p,s);if(p.startsWith('/saves/'))writes.push([p,s])},remove:p=>{files.delete(p);events.push('cleanup')}};
 function check(page){assert(page.includes('Opening the club'));assert(page.includes('window.__poolBoot'));assert(!page.includes('__POOL_STATE__'));saved=JSON.parse(page.match(/window\.__poolSaved=(.*);/)[1]);}
 class WebView{
 async loadFile(p){events.push('file');if(mode!=='ok')throw Error('simulated file loader error');check(files.get(p))}
 async loadHTML(page){events.push('html');if(mode==='fail')throw Error('simulated HTML loader error');check(page)}
 async evaluateJavaScript(code,callback){assert(events.includes('present'));assert.equal(callback,false);events.push('poll');saved.credits=42;return JSON.stringify({boot:{ready:true,error:''},save:JSON.stringify({type:'save',state:saved}),width:402,height:874})}
 present(){events.push('present');return new Promise(resolve=>{setImmediate(async()=>{fire();await new Promise(r=>setImmediate(r));fire();await new Promise(r=>setImmediate(r));resolve()})})}
 }
 class Alert{addAction(){}async presentAlert(){alerts.push({title:this.title,message:this.message})}}
 const sandbox={FileManager:{local:()=>fm},config:{runsInWidget:false},WebView,Alert,Timer:{schedule(ms,repeat,fn){assert.equal(ms,800);assert.equal(repeat,true);events.push('timer');fire=fn;return {invalidate:()=>events.push('invalidate')}}},Script:{complete:()=>events.push('complete')},console:{log(){}}};
 await vm.runInNewContext('(async()=>{'+script+'\n})()',sandbox);return {events,writes,alerts}
}
(async()=>{let ok=await launch('ok');assert.deepEqual(ok.events,['file','present','timer','poll','poll','invalidate','cleanup','complete']);assert.equal(ok.writes.length,1);assert.equal(JSON.parse(ok.writes[0][1]).state.credits,42);assert.equal(ok.alerts.length,0);
 let fallback=await launch('fallback');assert.deepEqual(fallback.events,['file','html','present','timer','poll','poll','invalidate','cleanup','complete']);assert.equal(fallback.writes.length,1);
 let bad=await launch('fail');assert.deepEqual(bad.events,['file','html','cleanup','complete']);assert.equal(bad.writes.length,0);assert.match(bad.alerts[0].message,/simulated HTML loader error/);console.log('PASS local file startup, HTML fallback, embedded save, post-presentation polling, deduplication and failure alert');})().catch(e=>{console.error(e);process.exit(1)})
