const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../pocketArcadeV2.js'),'utf8');
async function scenario({widget=false,cancel=false,shortcut=false,fallback=false}={}){
 const files=new Map(),dirs=new Set(['/docs','/docs/Pocket-Arcade','/docs/Pocket-Arcade/Games','/docs/Pocket-Arcade/Games/Rift-Hopper']),writes=[],events=[];
 const manifest='/docs/Pocket-Arcade/Games/Rift-Hopper/cartridge.json',entry='/docs/Pocket-Arcade/Games/Rift-Hopper/riftHopper.js';
 files.set(manifest,JSON.stringify({schema:1,id:'rift-hopper',title:'Rift Hopper',entry:'riftHopper.js'}));
 files.set(entry,'trace.push("hosted:"+Script.name());await Promise.resolve();Script.complete();trace.push("hosted returned")');
 files.set('/docs/rift-hopper-museum-v1-0.json',JSON.stringify({rev:2,state:{version:1,best:100}}));
 files.set('/docs/pocket-arcade-registry-v1-0.json',JSON.stringify({rev:1,state:{version:1,manual:[],hidden:[],last:'Rift Hopper'}}));
 const fm={documentsDirectory:()=>'/docs',temporaryDirectory:()=>'/tmp',joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p)||dirs.has(p),isDirectory:p=>dirs.has(p),listContents:p=>[...dirs,...files.keys()].filter(x=>x.lastIndexOf('/')===p.length&&x.startsWith(p+'/')).map(x=>x.split('/').pop()),fileSize:p=>Buffer.byteLength(files.get(p)||''),readString:p=>{if(p===entry)events.push('read entry');return files.get(p)},writeString:(p,s)=>{writes.push(p);files.set(p,s)},remove:p=>files.delete(p)};
 let viewCount=0,activeView=null,completed=0;
 class View{constructor(){this.id=++viewCount;this.presented=false}async loadFile(p){assert(files.get(p).includes('cart:rift-hopper'));if(fallback)throw Error('file');events.push('file')}async loadHTML(h){assert(h.includes('cart:rift-hopper'));events.push('html')}present(){this.presented=true;activeView=this;events.push('present'+this.id);if(this.id!==1||shortcut)return Promise.resolve();return new Promise(r=>this.finish=r)}async evaluateJavaScript(expr,callback){assert(this.presented);assert.equal(callback,false);if(expr==='window.takeAction()'&&!this.sent){this.sent=true;return JSON.stringify({type:'launchAfterClose',script:'cart:rift-hopper'})}if(expr.startsWith('window.receive(')){events.push('ack');this.finish?.()}return ''}}
 class Widget{constructor(){this.children=[]}addText(x){this.children.push(x);return {centerAlignText(){}}}addSpacer(){}setPadding(){}addImage(){return {centerAlignImage(){}}}}
 class Draw{setFillColor(){}fillRect(){}getImage(){return {}}}
 class Alert{addAction(){}addCancelAction(){}async presentAlert(){events.push('trust prompt');return cancel?1:0}}
 const ctx=vm.createContext({trace:events,FileManager:{local:()=>fm,iCloud:()=>{throw Error('none')}},Script:{name:()=> 'Pocket Arcade V2',complete(){completed++},setWidget(w){events.push('widget');assert(w.children.some(x=>String(x).includes('1 cartridges')))}},config:{runsInWidget:widget,widgetFamily:'small'},args:{queryParameters:shortcut?{arcadeCart:'cart:rift-hopper'}:{}},WebView:View,Timer:{schedule(_ms,_repeat,fn){const t=setTimeout(fn,0);return {invalidate(){clearTimeout(t)}}}},Alert,Color:class{},DrawContext:Draw,Size:class{},Rect:class{},Font:{boldSystemFont(){},mediumSystemFont(){}},ListWidget:Widget,URLScheme:{forRunningScript:()=>''},Safari:{open(){throw Error('unexpected URL')}},console});
 await vm.runInContext('(async()=>{'+code+'})()',ctx);
 assert.equal(completed,1);assert(!writes.includes('/docs/rift-hopper-museum-v1-0.json'));assert(!writes.includes('/docs/pocket-arcade-registry-v1-0.json'));
 if(widget){assert.deepEqual(events,['widget']);assert.equal(writes.length,0)}
 else if(cancel){assert(events.includes('trust prompt'));assert(!events.includes('read entry'));assert.equal(viewCount,2)}
 else{assert(events.indexOf('trust prompt')<events.indexOf('read entry'));assert(events.includes('hosted:Rift Hopper'));assert(events.includes('hosted returned'));assert.equal(viewCount,shortcut?1:2);assert(writes.some(x=>x.includes('registry-v2')))}
 assert(![...files.keys()].some(x=>x.startsWith('/tmp/')));
}
(async()=>{await scenario();await scenario({cancel:true});await scenario({widget:true});await scenario({shortcut:true});await scenario({fallback:true});console.log('PASS native simulated library → queue → trust → hosted game → library, cancel, widget, direct shortcut, HTML fallback, no save migration')})().catch(e=>{console.error(e);process.exitCode=1});
