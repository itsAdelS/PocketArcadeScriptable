const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(path.join(__dirname,'../pocketPool.js'),'utf8');
async function launch(fail){
 const events=[],writes=[],alerts=[];
 const fm={documentsDirectory:()=>'/saves',joinPath:(a,b)=>a+'/'+b,fileExists:()=>false,writeString:(p,s)=>writes.push([p,s])};
 class WebView{async loadHTML(page){events.push('load');assert(page.includes('Opening the club'));assert(page.includes('window.__poolBoot'))}async evaluateJavaScript(code,callback){if(code.includes('JSON.stringify(window.__poolBoot')){events.push('probe');return JSON.stringify(fail?{ready:false,error:'simulated initialization error'}:{ready:true,error:''})}if(code.startsWith('window.loadRecord')){events.push('hydrate');return 'ready'}if(callback){events.push('pump');return new Promise(()=>{})}throw Error('unexpected evaluation')}present(){events.push('present');return Promise.resolve()}}
 class Alert{addAction(){}async presentAlert(){alerts.push({title:this.title,message:this.message})}}
 const sandbox={FileManager:{local:()=>fm},config:{runsInWidget:false},WebView,Alert,Script:{complete:()=>events.push('complete')},console};
 await vm.runInNewContext('(async()=>{'+script+'\n})()',sandbox);return {events,writes,alerts}
}
(async()=>{let ok=await launch(false);assert.deepEqual(ok.events,['load','probe','hydrate','present','pump','complete']);assert.equal(ok.writes.length,0);assert.equal(ok.alerts.length,0);
 let bad=await launch(true);assert.deepEqual(bad.events,['load','probe','complete']);assert.equal(bad.writes.length,0);assert.match(bad.alerts[0].message,/simulated initialization error/);console.log('PASS native WebView presentation order and failure alert; neither startup path writes before hydration');})().catch(e=>{console.error(e);process.exit(1)})
