const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../pocketAngler.js'),'utf8');
const engine=source.slice(source.indexOf('function createAngler'),source.indexOf('// Shared original pixel fish artwork'));
const EFactory=vm.runInNewContext(engine+'\ncreateAngler');
const page=JSON.parse(source.split('\n').find(l=>l.startsWith('const PAGE = ')).slice('const PAGE = '.length,-1));
assert(page.includes(engine),'native and WebView engines must match');
const seed=(n)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/2**32};
function setup(value,spot='willow',rod=4){const E=EFactory(typeof value==='function'?value:()=>value),s=E.initial();s.owned=4;s.rod=rod;s.spot=spot;return {E,s}}
function cast(E,s){assert(E.action(s,{type:'cast'}));return E.find(s.encounter.id)}
function cancel(E,s){assert(E.action(s,{type:'cancel'}))}
function land(E,s){for(let i=0;i<100&&s.phase==='waiting';i++)E.tick(s,.05,false);assert(E.action(s,{type:'hook'}));let hold=true;for(let i=0;i<1200&&s.phase==='fight';i++){if(s.encounter.tension>=70)hold=false;if(s.encounter.tension<=36)hold=true;E.tick(s,.05,hold)}assert.equal(s.phase,'caught')}
for(const spot of ['willow','reed','moon'])for(let rod=1;rod<=4;rod++){
 const expected=(spot==='willow'?.01:.02)*[1,1.5,2,3][rod-1];
 for(const [offset,legendary] of [[-1e-7,false],[1e-7,true]]){
  const {E,s}=setup(1-expected+offset,spot,rod);
  assert(Math.abs(E.legendaryChance(s)-expected)<1e-12);
  assert.equal(cast(E,s).rarity===4,legendary);
  assert.equal(s.legendaryMisses[spot],legendary?0:1);
 }
}
console.log('PASS exact legendary odds for all 12 rod/location combinations');
{
 const {E,s}=setup(0,'willow',4);
 for(let i=1;i<=99;i++){assert.notEqual(cast(E,s).rarity,4);cancel(E,s);assert.equal(s.legendaryMisses.willow,i);if(i===29)assert.equal(E.legendaryChance(s),.03);if(i===30)assert(Math.abs(E.legendaryChance(s)-.0325)<1e-12)}
 assert.equal(E.legendaryChance(s),1);assert.equal(cast(E,s).id,'crownfin');assert.equal(s.legendaryMisses.willow,0);assert.equal(E.legendaryChance(s),.03);land(E,s);assert.equal(s.journal.crownfin.count,1);
}
console.log('PASS pity starts after 30 misses, 100th cast guaranteed, legendary reel and reward intact');
{
 const {E,s}=setup(0,'willow',4);
 s.legendaryMisses.willow=99;assert(E.action(s,{type:'spot',id:'moon'}));assert.equal(cast(E,s).rarity,0);assert.equal(s.legendaryMisses.moon,1);assert.equal(s.legendaryMisses.willow,99);cancel(E,s);
 assert(E.action(s,{type:'spot',id:'reed'}));assert.equal(cast(E,s).rarity,0);cancel(E,s);assert.equal(s.legendaryMisses.reed,1);
 const saved=JSON.parse(JSON.stringify(s));assert(E.action(saved,{type:'spot',id:'willow'}));assert.equal(cast(E,saved).id,'crownfin');
 assert.equal(saved.legendaryMisses.willow,0);assert.equal(saved.legendaryMisses.reed,1);assert.equal(saved.legendaryMisses.moon,1);
 assert(!E.action(saved,{type:'cast'}));assert.equal(saved.legendaryMisses.willow,0);
}
console.log('PASS separate per-location counters, persisted state, no duplicate active cast');
{
 const {E,s}=setup(.999,'moon',4);delete s.legendaryMisses;s.coins=123;s.journal['moon-koi']={count:2,bestWeight:4};s.catches=2;
 const old=JSON.parse(JSON.stringify(s));assert.equal(E.legendaryChance(old),.06);assert.equal(cast(E,old).id,'celestial-koi');assert.equal(old.coins,123);assert.equal(old.journal['moon-koi'].count,2);assert.equal(old.catches,2);
 const native=source.slice(source.indexOf('const E=createAngler(),fm='),source.indexOf('function sprite(f)'));
 const files=new Map(),fm={joinPath:(a,b)=>a+'/'+b,documentsDirectory:()=>'/local',fileExists:p=>files.has(p),readString:p=>files.get(p),writeString:(p,v)=>files.set(p,v)};
 const c=vm.createContext({FileManager:{local:()=>fm}});vm.runInContext(engine+'\n'+native,c);
 c.oldSave=JSON.parse(JSON.stringify(s));assert(vm.runInContext('valid(oldSave)',c));vm.runInContext('const rec=save(oldSave,0)',c);assert.equal(vm.runInContext('load().state.coins',c),123);
 c.newSave=old;assert(vm.runInContext('valid(newSave)',c));vm.runInContext('const newer=save(newSave,1)',c);assert.equal(vm.runInContext('load().state.legendaryMisses.moon',c),0);
 c.newSave.legendaryMisses.moon=100;assert(!vm.runInContext('valid(newSave)',c));
 files.set('/local/pocket-angler-v1-0.json','broken');assert.equal(vm.runInContext('load().rev',c),1);
}
console.log('PASS legacy save migration, validation and revision fallback');
{
 const {E,s}=setup(seed(314159),'moon',4);let counts=[0,0,0,0,0];
 for(let i=0;i<100000;i++){s.legendaryMisses.moon=0;counts[cast(E,s).rarity]++;cancel(E,s)}
 assert(Math.abs(counts[4]/100000-.06)<.003);
 assert(Math.abs(counts[0]/(100000-counts[4])-45/98)<.006);
 console.log('PASS seeded 100,000-cast sample (Silver Tide / Moonlit): '+(counts[4]/1000).toFixed(2)+'% legendary; nonlegendary proportions retained');
}
{
 const ctx2d=new Proxy({}, {get:(o,k)=>o[k]||(()=>{})});
 class El{constructor(){this.style={};this.classList={toggle(){}};this.events={};this.children=[]}getContext(){return ctx2d}append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}setAttribute(){}addEventListener(n,fn){this.events[n]=fn}setPointerCapture(){}}
 const els={},doc={getElementById:id=>els[id]??=new El(),createElement:()=>new El(),addEventListener(){},hidden:false};
 const c=vm.createContext({document:doc,window:{},requestAnimationFrame(){},console});
 vm.runInContext(page.match(/<script>([\s\S]*?)<\/script>/)[1],c);
 const v=x=>vm.runInContext(x,c);
 v('window.loadRecord(E.initial());s.owned=4;s.rod=4;s.spot="moon";render()');
 assert.match(els.legendaryOdds.textContent,/6% legendary/);
 v('s.legendaryMisses.moon=99;render()');assert.match(els.legendaryOdds.textContent,/GUARANTEED/);
 els.action.onclick();assert.equal(v('s.encounter.id'),'celestial-koi');assert.equal(els.legendaryOdds.style.display,'none');v('s.encounter.wait=0;frame(0);frame(16)');assert.equal(els.action.textContent,'HOOK FISH!');els.action.onclick();assert.equal(v('s.phase'),'fight');
 els.action.events.pointerdown({preventDefault(){},pointerId:1});v('s.encounter.progress=99;s.encounter.tension=0;frame(76)');assert.equal(v('s.phase'),'caught');assert.equal(v('s.legendaryMisses.moon'),0);assert.match(els.legendaryOdds.textContent,/6% legendary/);
 let saved;c.window.nextAction(a=>saved=a);assert.equal(saved.state.legendaryMisses.moon,0);els.journalTab.onclick();assert.equal(els.journalList.children.length,18);els.shopTab.onclick();assert.equal(els.rods.children.length,4);
}
console.log('PASS UI odds, no active encounter spoilers, actual guaranteed cast/hook/catch, journal and shop');
