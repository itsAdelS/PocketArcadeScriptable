const fs=require("fs"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/pocketSquadron.js","utf8");
new (Object.getPrototypeOf(async function(){}).constructor)(src);
const code=src.slice(src.indexOf("function createSquadronEngine"),src.indexOf("const PAGE"));
const context=vm.createContext({Math,Date,console});vm.runInContext(code+"\nthis.engine=createSquadronEngine;this.ui=squadronUI",context);
let seed=12;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const E=context.engine(rng);
assert.equal(Object.keys(E.ships).length,3);
for(const ship of Object.keys(E.ships)){
 const r=E.newRun(ship,"CADET",ship);assert.equal(r.hp,E.ships[ship].hp);
 assert(E.special(r));assert.equal(r.charge,0);assert(!E.special(r));
 if(ship==="wraith")assert.equal(r.cloak,6);
 if(ship==="falcon")assert.equal(r.shots.length,14);
 if(ship==="titan")assert.equal(r.shots.length,28);
 let i=0;
 while(r.phase==="playing"&&i++<60*420){
   r.inv=100; // exercise full campaign and collision paths without player death
   const b=r.boss;
   if(b){const p=b.phase===1?b.parts.find(p=>!p.dead):null;E.target(r,b.x+(p?p.dx:0),H()-45)}
   else {const enemy=r.enemies.find(e=>!e.dead);if(enemy)E.target(r,enemy.x,H()-40)}
   if(r.charge>=1)E.special(r);
   E.tick(r,1/60);
   assert(Number.isFinite(r.score)&&r.shots.length<=500&&r.hostile.length<=300);
 }
 assert.equal(r.phase,"cleared",ship+" failed to clear, "+r.time);
 assert(r.boss.parts.every(p=>p.dead));
 const s=E.initialSave(),a={type:"report",id:r.id,ship:r.ship,difficulty:r.difficulty,score:r.score,time:r.time,phase:r.phase,rank:E.rank(r)};
 assert(E.report(s,a));assert(E.report(s,a));assert.equal(s.clears,1);assert.equal(s.flights,1);assert.equal(s.bestScore,r.score);
 console.log(ship,Math.round(r.time)+"s",r.score,"score; all components and reactor destroyed");
}
function H(){return E.H}
// Verify hit/death and formation timing
let r=E.newRun("wraith","VETERAN");r.inv=0;r.hp=1;r.hostile.push({x:r.x,y:r.y,vx:0,vy:0,kind:"orb"});E.tick(r,.02);assert.equal(r.phase,"down");
console.log("Campaign, aircraft abilities, fail state, score idempotence and syntax checks passed.");
