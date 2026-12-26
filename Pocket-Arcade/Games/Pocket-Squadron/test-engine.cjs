const fs=require("fs"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/pocketSquadron.js","utf8");
new (Object.getPrototypeOf(async function(){}).constructor)(src);
const code=src.slice(src.indexOf("function createSquadronEngine"),src.indexOf("const PAGE"));
const context=vm.createContext({Math,Date,console});vm.runInContext(code+"\nthis.engine=createSquadronEngine;this.ui=squadronUI",context);
let seed=12;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const E=context.engine(rng);
assert.equal(Object.keys(E.ships).length,6);
assert.equal(Object.keys(E.missions).length,3);
const progression=E.initialSave();
assert(!E.shipUnlocked(progression,"viper"));assert(!E.missionUnlocked(progression,2));
const legacy={version:1,ship:"titan",difficulty:"CADET",bestScore:41000,bestByShip:{falcon:30000,wraith:32000,titan:41000},clears:3,flights:3,bestTime:180,bestRank:"S",last:{ship:"titan",difficulty:"CADET",score:41000,time:185,phase:"cleared",rank:"S"},reported:[]};
E.migrate(legacy);assert.equal(legacy.clears,3);assert.equal(legacy.bestScore,41000);assert(E.shipUnlocked(legacy,"viper"));assert(E.missionUnlocked(legacy,2));assert.equal(legacy.missionRecords["1|CADET|titan"].bestRank,"S");assert(!legacy.missionRecords["1|CADET|falcon"]);
function sim(ship,mission,difficulty="CADET"){
 const r=E.newRun(ship,difficulty,ship+"-"+mission+"-"+difficulty,mission);
 assert.equal(r.hp,E.ships[ship].hp);assert(E.special(r));assert.equal(r.charge,0);assert(!E.special(r));
 if(ship==="wraith")assert.equal(r.cloak,6);if(ship==="falcon")assert.equal(r.shots.length,14);if(ship==="titan")assert.equal(r.shots.length,28);if(ship==="viper")assert(r.lance>0);if(ship==="barracuda")assert.equal(r.shots.length,28);
 let i=0;
 while(r.phase==="playing"&&i++<60*480){
   r.inv=100;const b=r.boss;if(b){const p=b.phase===1?b.parts.find(p=>!p.dead):null;E.target(r,b.x+(p?p.dx:0),E.H-45)}else{const enemy=r.enemies.find(e=>!e.dead);if(enemy)E.target(r,enemy.x,E.H-40)}
   if(r.charge>=1)E.special(r);E.tick(r,1/60);
   assert(Number.isFinite(r.score)&&r.shots.length<=520&&r.hostile.length<=300);
 }
 assert.equal(r.phase,"cleared",ship+" mission "+mission+" failed at "+r.time);assert(r.boss.parts.every(p=>p.dead));assert.equal(r.boss.name,E.missions[mission].boss);
 console.log(ship,"mission",mission,difficulty,Math.round(r.time)+"s",r.score,"score");
 return r;
}
function submit(r,s){const a={type:"report",id:r.id,ship:r.ship,difficulty:r.difficulty,mission:r.mission,score:r.score,time:r.time,phase:r.phase,rank:E.rank(r)};let clears=s.clears;assert(E.report(s,a));assert(E.report(s,a));assert.equal(s.clears,clears+1);assert.equal(s.missionRecords[E.recordKey(r.mission,r.difficulty,r.ship)].bestRank,"S")}
for(let m=1;m<=3;m++){submit(sim("falcon",m),progression);assert(E.shipUnlocked(progression,["","viper","tempest","barracuda"][m]));}
for(const ship of Object.keys(E.ships))for(let m=1;m<=3;m++)if(ship!=="falcon")submit(sim(ship,m),progression);
submit(sim("titan",3,"VETERAN"),progression);
let r=E.newRun("wraith","VETERAN");r.inv=0;r.hp=1;r.hostile.push({x:r.x,y:r.y,vx:0,vy:0,kind:"orb"});E.tick(r,.02);assert.equal(r.phase,"down");
assert(E.report(progression,{type:"report",id:"fail",ship:"wraith",difficulty:"VETERAN",mission:1,score:0,time:3,phase:"down",rank:"—"}));assert.equal(progression.missionRecords["1|VETERAN|wraith"].bestRank,"—");
console.log("PASS: all 18 aircraft/mission combinations, Veteran boss, legacy migration, progression gates, rank isolation, duplicate prevention and fail state.");
