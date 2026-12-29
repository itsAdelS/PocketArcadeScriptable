const fs=require('fs'),assert=require('assert'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas'),E=require('./engine.js')();
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.style={};this.events={};this.dataset={};this._classes=new Set();this.classList={add:(...v)=>v.forEach(x=>this._classes.add(x)),remove:(...v)=>v.forEach(x=>this._classes.delete(x)),contains:v=>this._classes.has(v),toggle:(v,on)=>{if(on===undefined)on=!this._classes.has(v);on?this._classes.add(v):this._classes.delete(v)}};this.clientWidth=390;this.clientHeight=240;if(tag==='canvas')this.c=createCanvas(384,240);}
 set className(s){this._classes=new Set(s.split(/\s+/));}get className(){return [...this._classes].join(' ')}
 get width(){return this.c.width}set width(v){this.c.width=v}get height(){return this.c.height}set height(v){this.c.height=v}getContext(t){return this.c.getContext(t)}
 append(...nodes){for(let n of nodes){if(n.parent)n.parent.children=n.parent.children.filter(c=>c!==n);n.parent=this;this.children.push(n);}}replaceChildren(...n){this.children=[];this.append(...n)}
 addEventListener(k,f){this.events[k]=f}setAttribute(k,v){this[k]=v}querySelectorAll(t){return this.children.flatMap(c=>[...(c.tag===t?[c]:[]),...c.querySelectorAll(t)])}getBoundingClientRect(){return this.rect||{left:0,top:0,width:390,height:350}}focus(){context.document.activeElement=this}click(){this.events.click?.({})}
}
const ids={};for(let id of ['main','map','gear','pad','pause','hp','room','count','frame','game','banner','notice','overlay','dpad','dashLabel','save','connection'])ids[id]=new El(id==='game'?'canvas':'div');ids.banner.append(new El(),new El());
const old={room:15,hp:20,visited:Array.from({length:17},(_,i)=>i),victory:true,kills:125,progress:{xp:7000,owned:['rusted-sword','traveller-coat','regent-plate'],weapon:'rusted-sword',armor:'regent-plate',villageCleared:true,cryptCleared:true}};
let cb,now=1;const context={Image:class extends require('@napi-rs/canvas').Image {set src(v){super.src=fs.readFileSync('cinematic-atlas.webp')}},console,performance:{now:()=>now},requestAnimationFrame:f=>{cb=f},setTimeout:()=>{},navigator:{getGamepads:()=>[]},document:{addEventListener(){},getElementById:id=>ids[id],querySelectorAll:()=>[],createElement:t=>new El(t),createTextNode:t=>Object.assign(new El('text'),{textContent:t}),activeElement:null},localStorage:{setItem(){}},window:{KNIGHT_CINEMATICS:'data:image/webp;base64,test',INITIAL:{...E.def(),slots:[old,null,null]},PREVIEW:true,innerWidth:390,innerHeight:800,addEventListener(){}}};
context.Audio=class{constructor(src){this.src=src;this.paused=true;this.currentTime=0;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};
context.window.KNIGHT_MUSIC='AAAA';context.window.KNIGHT_REGIONAL=Object.fromEntries(['ramparts','village','crypts','spire','conservatory','archive','cisterns','heights','throne'].map(x=>[x,'AAAA']));context.window.KNIGHT_BOSS_SCORE=Object.fromEntries(['boss','bailiff','regent','horologist','matron','archivist','reflection','colossus','diver','harrier','marshal','king','curse','bell'].map(x=>['boss:'+x,'AAAA']));
vm.createContext(context);for(let f of ['engine.js','art.js','atlas.js','ui.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);

const api=context.window.__knight;
api.start(0);cb(now+=16);
let p=api.game.progress;Object.assign(p,{endings:Object.keys(E.endings),kingCleared:true,harrierCleared:true,marshalCleared:true,cisternCleared:true,archiveCleared:true,gardenCleared:true,spireCleared:true,cryptCleared:true,villageCleared:true,owned:[...p.owned,'spring-charm','tide-charm']});
let priorGame=api.game;api.confirmNewGamePlus(()=>api.pause());assert.equal(api.screen,'Begin New Game+');
let buttons=()=>ids.overlay.querySelectorAll('button');
buttons().find(b=>b.textContent==='Cancel').click();assert.equal(api.screen,'Paused');assert.equal(api.game,priorGame);
api.confirmNewGamePlus();buttons().find(b=>b.textContent==='Begin the Crowned journey').click();assert(api.game.progress.ngPlus);assert.equal(api.game.room,0);assert.equal(api.screen,'play');assert(E.valid(JSON.parse(JSON.stringify(api.save))));
api.inventory();let slots=buttons().filter(x=>x.classList.contains('gear-slot'));assert.equal(slots.length,4);slots[3].click();let tile=buttons().find(b=>b.classList.contains('gear-tile')&&b['aria-label'].startsWith('Pearl of Still Water'));tile.click();buttons().find(b=>b.classList.contains('gear-equip')).click();assert.equal(api.game.progress.accessory2,'tide-charm');assert.equal(api.game.progress.accessory,null);
console.log('PASS New Game+ confirmation, non-destructive cancellation, save migration and secondary charm equipment UI');
