const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/preview.html','utf8');
function launch(profile){
 let els={},queued,markup='',paint=new Proxy({},{get:(o,k)=>o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const staticIds=new Set(['error','app','stats','sound','work','comm','up','gal','scene','cv','sceneTag','main']);
 function element(id){if(!els[id]){let e={style:{},classList:{toggle(){}},value:'',textContent:'',getContext:()=>paint,setPointerCapture(){},querySelectorAll(sel){let key=sel.slice(6,-1),re=new RegExp('data-'+key+'="([^"]+)"','g');return Array.from(markup.matchAll(re),m=>{let item=element('data-'+key+'-'+m[1]);item.dataset={[key]:m[1]};return item})}};Object.defineProperty(e,'innerHTML',{get:()=>id==='main'?markup:'',set:v=>{if(id==='main')markup=v}});els[id]=e}return els[id]}
 function get(id){return staticIds.has(id)||markup.includes('id="'+id+'"')?element(id):null}
 let context={document:{getElementById:get,addEventListener(){},hidden:false},window:{addEventListener(){}},navigator:{getGamepads:()=>[]},requestAnimationFrame:f=>queued=f,confirm:()=>true,Math,Date,JSON};vm.createContext(context);
 for(const m of html.replace('p=Forge().fresh()','p='+JSON.stringify(profile)).matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],context);
 return {get,element,state:()=>JSON.parse(context.window.getSave()),frame:t=>queued(t),markup:()=>markup};
}
const E=vm.runInNewContext(fs.readFileSync(__dirname+'/engine.js','utf8')+'\nForge()');let a=launch(E.fresh());assert.match(a.markup(),/Free forge/);a.get('comm').onclick();let c=a.element('data-order-1');c.onclick();assert.equal(a.state().job.stage,0);a.get('stoke').onpointerdown({pointerId:1});for(let i=1;i<=30;i++)a.frame(i*50);a.get('stoke').onpointerup();a.get('action').onclick();assert.equal(a.state().job.stage,1);
for(let i=0;i<6;i++)a.get('action').onclick();assert.equal(a.state().job.stage,2);a.get('action').onclick();assert.equal(a.state().job.stage,3);
for(let i=0;i<5;i++){a.get('slide').oninput({target:{value:50}});a.get('action').onclick()}assert.equal(a.state().job.stage,4);a.get('assemble').onclick();assert(a.state().job.result);a.get('keep').onclick();a.get('gal').onclick();assert.match(a.markup(),/data-piece/);let p=a.state();assert.equal(p.crafted,1);assert(E.valid(p));a=launch(p);a.get('gal').onclick();assert.match(a.markup(),/data-piece/);a.frame(100);console.log('PASS mocked WebView: all five stage controls, collection, restoration, render loop');
