const fs=require("fs"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/pocketSquadron.js","utf8");
new (Object.getPrototypeOf(async function(){}).constructor)(src);
const code=src.slice(src.indexOf("function createSquadronEngine"),src.indexOf("const PAGE"));
const context=vm.createContext({Math,Date,console});vm.runInContext(code+"\nthis.engine=createSquadronEngine;this.ui=squadronUI",context);
let seed=12;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const E=context.engine(rng);
assert.equal(Object.keys(E.ships).length,12);
assert.equal(Object.keys(E.missions).length,15);
const progression=E.initialSave();
assert(!E.shipUnlocked(progression,"viper"));assert(!E.missionUnlocked(progression,2));
const legacy={version:1,ship:"titan",difficulty:"CADET",bestScore:41000,bestByShip:{falcon:30000,wraith:32000,titan:41000},clears:3,flights:3,bestTime:180,bestRank:"S",last:{ship:"titan",difficulty:"CADET",score:41000,time:185,phase:"cleared",rank:"S"},reported:[]};
E.migrate(legacy);assert.equal(legacy.clears,3);assert.equal(legacy.bestScore,41000);assert(E.shipUnlocked(legacy,"viper"));assert(E.missionUnlocked(legacy,2));assert.equal(legacy.missionRecords["1|CADET|titan"].bestRank,"S");assert(!legacy.missionRecords["1|CADET|falcon"]);
function sim(ship,mission,difficulty="CADET"){
 const r=E.newRun(ship,difficulty,ship+"-"+mission+"-"+difficulty,mission);
 assert.equal(r.hp,E.ships[ship].hp);assert(E.special(r));assert.equal(r.charge,0);assert(!E.special(r));
 if(ship==="wraith")assert.equal(r.cloak,6);if(ship==="falcon")assert.equal(r.shots.length,14);if(ship==="titan")assert.equal(r.shots.length,28);if(ship==="viper")assert(r.lance>0);if(ship==="barracuda")assert.equal(r.shots.length,28);if(ship==="phantom")assert.equal(r.decoys.length,2);if(ship==="cyclone")assert.equal(r.spin,6);if(ship==="sentinel")assert.equal(r.absorb,4);
 let i=0;
 while(r.phase==="playing"&&i++<60*620){
   r.inv=100;const b=r.boss;if(b){const p=b.phase===1?b.parts.find(p=>!p.dead):null;E.target(r,b.x+(p?p.dx:0),ship==="inferno"?Math.max(220,b.y+(p?p.dy:0)+80):E.H-45)}else{const enemy=r.enemies.find(e=>!e.dead);if(enemy)E.target(r,enemy.x,E.H-40)}
   if(r.charge>=1)E.special(r);E.tick(r,1/60);
   assert(Number.isFinite(r.score)&&r.shots.length<=520&&r.hostile.length<=300);
 }
 assert.equal(r.phase,"cleared",ship+" mission "+mission+" failed at "+r.time);assert(r.boss.parts.every(p=>p.dead));assert.equal(r.boss.name,E.missions[mission].boss);
 console.log(ship,"mission",mission,difficulty,Math.round(r.time)+"s",r.score,"score");
 return r;
}
function submit(r,s){const a={type:"report",id:r.id,ship:r.ship,difficulty:r.difficulty,mission:r.mission,score:r.score,time:r.time,phase:r.phase,rank:E.rank(r)};let clears=s.clears;assert(E.report(s,a));assert(E.report(s,a));assert.equal(s.clears,clears+1);assert.equal(s.missionRecords[E.recordKey(r.mission,r.difficulty,r.ship)].bestRank,"S")}
for(let m=1;m<=15;m++){submit(sim("falcon",m),progression);if(m<=7)assert(E.shipUnlocked(progression,["","viper","tempest","barracuda","phantom","cyclone","inferno","eclipse"][m]));}
for(const ship of Object.keys(E.ships))for(let m=1;m<=15;m++)if(ship!=="falcon")submit(sim(ship,m),progression);
assert(E.shipUnlocked(progression,"sentinel"));submit(sim("titan",15,"VETERAN"),progression);assert(E.shipUnlocked(progression,"sovereign"));
// New special mechanics and boss movement at real engine boundaries.
let ph=E.newRun("phantom");E.special(ph);const dec=ph.decoys[0];ph.hostile.push({x:dec.x,y:dec.y,vx:0,vy:0,kind:"orb"});E.tick(ph,.02);assert.equal(ph.hostile.length,0);assert(ph.shots.some(q=>q.kind==="pulse"));
let se=E.newRun("sentinel");E.special(se);se.hostile.push({x:se.x+30,y:se.y,vx:0,vy:0,kind:"orb"});E.tick(se,.02);assert.equal(se.stored,1);se.absorb=.01;E.tick(se,.02);assert(se.pulse>0);assert(se.shots.some(q=>q.kind==="pulse"));
let cy=E.newRun("cyclone");E.special(cy);E.tick(cy,.02);assert(cy.shots.length>=14);
let train=E.newRun("falcon","CADET",undefined,4);E.spawnBoss(train);train.boss.y=66;E.tick(train,.05);const first=train.boss.parts[0];const second=train.boss.parts[1],oldY=second.dy;E.bossHit(train,train.boss,{x:train.boss.x+first.dx,y:train.boss.y+first.dy,dmg:999,hits:[]});assert(first.dead&&train.detach.length===1);for(let i=0;i<20;i++)E.tick(train,.05);assert(second.dy<oldY,"remaining train cars should reconnect");
let kr=E.newRun("falcon","CADET",undefined,5);E.spawnBoss(kr);kr.boss.y=103;const px=kr.boss.parts[0].dx;for(let i=0;i<20;i++)E.tick(kr,.05);assert.notEqual(kr.boss.parts[0].dx,px);
kr.boss.parts.forEach(p=>p.dead=true);kr.boss.phase=2;kr.boss.age=0;E.tick(kr,.01);assert(kr.boss.armorClosed);let hp=kr.boss.hp;E.bossHit(kr,kr.boss,{x:kr.boss.x,y:kr.boss.y,dmg:10,hits:[]});assert.equal(kr.boss.hp,hp);kr.boss.age=2;E.tick(kr,.01);assert(!kr.boss.armorClosed);E.bossHit(kr,kr.boss,{x:kr.boss.x,y:kr.boss.y,dmg:10,hits:[]});assert.equal(kr.boss.hp,hp-10);
let gate=E.initialSave();gate.clearedMissions=[1,2,3,4,5];assert(E.shipUnlocked(gate,"cyclone"));assert(!E.shipUnlocked(gate,"sentinel"));gate.missionRecords["4|CADET|falcon"]={bestRank:"S"};assert(E.shipUnlocked(gate,"sentinel"));
let inf=E.newRun("inferno");assert(E.special(inf));assert(inf.shots.filter(q=>q.kind==="plasma").length===21);assert(inf.nova>0);
let ec=E.newRun("eclipse");E.special(ec);assert(ec.solarCharge>0);for(let i=0;i<20;i++)E.tick(ec,.05);assert(ec.solar>0);
let so=E.newRun("sovereign");E.special(so);E.tick(so,.02);assert(so.overdrive>0&&["rail","heavy","missile"].every(k=>so.shots.some(q=>q.kind===k)));
let orb=E.newRun("falcon","CADET",undefined,7);E.spawnBoss(orb);orb.boss.y=106;let oldX=orb.boss.parts[0].dx;E.tick(orb,.05);assert.notEqual(orb.boss.parts[0].dx,oldX);
orb.boss.parts.forEach(p=>p.dead=true);orb.boss.phase=2;orb.boss.launch=0;orb.inv=0;E.tick(orb,.01);assert(orb.boss.beam&&orb.boss.beam.t<orb.boss.beam.warn);let health=orb.hp;orb.boss.beam.t=orb.boss.beam.warn+.01;orb.boss.beam.x=orb.x;E.tick(orb,.01);assert.equal(orb.hp,health-1);
let gate2=E.initialSave();gate2.clearedMissions=[1,2,3,4,5,6,7];assert(!E.shipUnlocked(gate2,"sovereign"));gate2.missionRecords["6|CADET|falcon"]={bestRank:"S"};assert(E.shipUnlocked(gate2,"sovereign"));
// Directional travel, drag edge reversal and preserved ship speed ratios.
const move=(ship,x,y)=>{let r=E.newRun(ship);r.x=160;r.y=280;E.target(r,x,y);E.motion(r,.05);return {x:r.x-160,y:r.y-280}};
let rt=move("falcon",300,280),lt=move("falcon",20,280),dn=move("falcon",160,450),up=move("falcon",160,120),diag=move("falcon",300,420);
assert(Math.abs(rt.x-15.25)<1e-6);assert(Math.abs(rt.x+lt.x)<1e-6);assert(Math.abs(dn.y-14.75)<1e-6);assert(Math.abs(up.y+12.5)<1e-6);assert(diag.x>10&&diag.y>10&&Math.abs(diag.x-diag.y)<1e-6);
assert(Math.abs(move("wraith",300,280).x/rt.x-E.ships.wraith.speed/E.ships.falcon.speed)<1e-6);
let dr=E.newRun("falcon");E.dragBy(dr,999,999);assert.equal(dr.tx,304);assert.equal(dr.ty,462);dr.x=304;dr.y=462;E.dragBy(dr,-10,-10);assert(dr.tx<304&&dr.ty<462);E.motion(dr,.05);assert(dr.x<304&&dr.y<462);
dr.x=200;dr.tx=300;E.dragBy(dr,-5,0);assert(dr.tx<200,"direction reversal must clear backlog");
let carrier=E.newRun("falcon","CADET",undefined,8);E.spawnBoss(carrier);carrier.boss.y=114;carrier.boss.parts.forEach(p=>p.fire=100);let cat=carrier.boss.parts.find(p=>p.name.includes("CATAPULT"));cat.fire=0;E.tick(carrier,.02);assert(carrier.enemies.some(e=>e.kind==="deckfighter"&&e.y>0&&e.launchGlow>0));carrier.enemies=[];cat.dead=true;cat.fire=0;E.tick(carrier,.02);assert(!carrier.enemies.length);
let ty=E.newRun("falcon","CADET",undefined,9);E.spawnBoss(ty);ty.boss.y=105;let escort=ty.boss.parts[0],old=escort.dx;E.tick(ty,.05);assert.notEqual(escort.dx,old);E.bossHit(ty,ty.boss,{x:ty.boss.x+escort.dx,y:ty.boss.y+escort.dy,dmg:999,hits:[]});assert(escort.dead&&ty.detach.length===1);
let cer=E.newRun("falcon","CADET",undefined,10);E.spawnBoss(cer);cer.boss.y=110;let head=cer.boss.parts[0],before=head.dy;E.tick(cer,.05);assert.notEqual(head.dy,before);
for(const m of [9,10]){let h=E.newRun("falcon","CADET",undefined,m);h.time=30;h.inv=0;E.tick(h,.01);assert.equal(h.hazards.length,1);let q=h.hazards[0],hp=h.hp;assert(q.t<q.warn);if(m===10){h.x=q.gap;h.tx=q.gap}else{h.x=q.x;h.tx=q.x}q.t=q.warn+.01;E.tick(h,.01);assert.equal(h.hp,m===9?hp-1:hp);E.spawnBoss(h);assert.equal(h.hazards.length,0)}
// Final five boss mechanics: moving legs, reflected fire, separate hulls, field nodes, forced third phase.
let be=E.newRun("falcon","CADET",undefined,11);E.spawnBoss(be);be.boss.y=109;let leg=be.boss.parts[0],oldLeg=leg.dy;E.tick(be,.05);assert.notEqual(leg.dy,oldLeg);
let hel=E.newRun("falcon","CADET",undefined,12);E.spawnBoss(hel);hel.boss.y=111;hel.boss.parts.forEach(p=>p.dead=true);hel.boss.phase=2;hel.boss.age=0;E.tick(hel,.01);assert(hel.boss.armorClosed);
let hhp=hel.boss.hp;E.bossHit(hel,hel.boss,{x:hel.boss.x,y:hel.boss.y,dmg:10,hits:[]});assert.equal(hel.boss.hp,hhp);assert(hel.hostile.length>0&&hel.boss.reflect>0);hel.boss.age=2;E.tick(hel,.01);assert(!hel.boss.armorClosed);E.bossHit(hel,hel.boss,{x:hel.boss.x,y:hel.boss.y,dmg:10,hits:[]});assert.equal(hel.boss.hp,hhp-10);
let rev=E.newRun("falcon","CADET",undefined,13);E.spawnBoss(rev);rev.boss.y=111;let rp=rev.boss.parts[0],oldRX=rp.dx;E.tick(rev,.05);assert.notEqual(rp.dx,oldRX);
let ae=E.newRun("falcon","CADET",undefined,14);E.spawnBoss(ae);ae.boss.y=105;let gun=ae.boss.parts[2],gHp=gun.hp;const hitPart=(run,p,dmg)=>E.bossHit(run,run.boss,{x:run.boss.x+p.dx,y:run.boss.y+p.dy,dmg,hits:[]});hitPart(ae,gun,10);assert.equal(gun.hp,gHp);hitPart(ae,ae.boss.parts[0],999);hitPart(ae,ae.boss.parts[1],999);hitPart(ae,gun,10);assert.equal(gun.hp,gHp-10);
let mo=E.newRun("falcon","CADET",undefined,15);E.spawnBoss(mo);mo.boss.y=119;for(const p of mo.boss.parts)hitPart(mo,p,9999);assert.equal(mo.boss.phase,2);const coreHit=()=>E.bossHit(mo,mo.boss,{x:mo.boss.x,y:mo.boss.y,dmg:99999,hits:[]});coreHit();assert.equal(mo.boss.phase,3);assert(mo.boss.hp>0&&mo.boss.armorClosed&&!mo.winTimer);coreHit();assert(!mo.winTimer);let pos=mo.boss.x;for(let i=0;i<35;i++){mo.inv=100;E.tick(mo,.05)}assert(!mo.boss.armorClosed&&mo.boss.x!==pos);coreHit();assert(mo.winTimer>0);for(let i=0;i<90;i++)E.tick(mo,.05);assert.equal(mo.phase,"cleared");
assert(E.missionUnlocked(progression,15));assert(progression.clearedMissions.includes(15));assert(Object.keys(progression.missionRecords).filter(k=>k.includes("|CADET|")).length===180);
let r=E.newRun("wraith","VETERAN");r.inv=0;r.hp=1;r.hostile.push({x:r.x,y:r.y,vx:0,vy:0,kind:"orb"});E.tick(r,.02);assert.equal(r.phase,"down");
assert(E.report(progression,{type:"report",id:"fail",ship:"wraith",difficulty:"VETERAN",mission:1,score:0,time:3,phase:"down",rank:"—"}));assert.equal(progression.missionRecords["1|VETERAN|wraith"].bestRank,"—");
console.log("PASS: all 180 aircraft/mission combinations, Veteran boss, legacy migration, progression gates, rank isolation, duplicate prevention and fail state.");
// Post-game modes: locked for 0–14 clears, unlocked by all 15 regardless of difficulty.
const locked=E.initialSave(),arc=(r)=>({type:"report",id:r.id,ship:r.ship,difficulty:r.difficulty,mission:r.mission,mode:r.playMode,waves:r.wavesCleared,bosses:r.bossesDefeated,score:Math.floor(r.score),time:r.time,phase:r.phase,rank:E.rank(r)});
assert(!E.modeUnlocked(locked,"survival"));assert(!E.modeUnlocked(locked,"bossrush"));
const rush=E.newRun("eclipse","CADET","rush-test",15,"bossrush");assert.equal(rush.mission,1);
assert(!E.report(locked,arc(rush)));locked.clearedMissions=Array.from({length:14},(_,i)=>i+1);
assert(!E.modeUnlocked(locked,"survival"));assert(!E.report(locked,arc(rush)));locked.clearedMissions.push(15);assert(E.modeUnlocked(locked,"survival"));assert(E.modeUnlocked(locked,"bossrush"));
assert(!E.report(locked,arc(E.newRun("sovereign","CADET","ship-locked",1,"bossrush"))));
const campaignBefore=JSON.stringify([progression.missionRecords,progression.clearedMissions,progression.clears,progression.bestScore,progression.flights,progression.last,progression.mission]);
assert(E.report(progression,arc(rush)));assert(E.report(progression,arc(rush)));
function pilot(r){r.inv=100;const b=r.boss;if(b){const p=b.phase===1?b.parts.find(p=>!p.dead):null;E.target(r,b.x+(p?p.dx:0),r.ship==="inferno"?Math.max(220,b.y+(p?p.dy:0)+80):E.H-45)}else{const e=r.enemies.find(e=>!e.dead);if(e)E.target(r,e.x,E.H-40)}if(r.charge>=1)E.special(r);E.tick(r,.05);assert(r.shots.length<=500&&r.hostile.length<=300&&r.particles.length<=400)}
for(const ship of ["eclipse","titan"]){
 const r=ship==="eclipse"?rush:E.newRun(ship,"ACE","rush-titan",1,"bossrush");let seen=[],i=0;
 while(r.phase==="playing"&&i++<20*6000){pilot(r);if(r.boss&&!seen.includes(r.boss.name))seen.push(r.boss.name)}
 assert.equal(r.phase,"cleared",ship+" rushed "+r.bossesDefeated+" at "+r.time);assert.equal(r.bossesDefeated,15);assert.equal(seen.join("|"),Object.values(E.missions).map(m=>m.boss).join("|"));assert(E.report(progression,arc(r)));assert(E.report(progression,arc(r)));let rec=E.arcadeRecord(progression,"bossrush",r.difficulty,ship);assert.equal(rec.clears,1);assert.equal(rec.attempts,1);assert.equal(rec.bestProgress,15);assert.equal(rec.bestRank,"S");console.log("PASS: full 15-boss rush",ship,r.difficulty,Math.round(r.time)+"s");
}
// Accelerate boss and miniboss kills only to stress the endless transition and sector wrap.
const sr=E.newRun("falcon","VETERAN","survival-test",1,"survival");let names=[],prev=0;
for(let i=0;sr.wavesCleared<80&&i<20*5000;i++){
 sr.inv=100;
 if(sr.boss&&!sr.winTimer){let b=sr.boss;if(b.y>=40){b.parts.forEach(p=>{p.dead=true;p.hp=0});b.phase= b.kind==="dawn"?3:2;b.armorClosed=false;E.bossHit(sr,b,{x:b.x,y:b.y,dmg:999999,hits:[]})}if(!names.includes(b.name))names.push(b.name)}
 if(sr.wave%5===4)for(const e of sr.enemies)if(E.missions[sr.mission].timeline.some(t=>t[4]&&t[1]===e.kind))e.dead=true;
 E.tick(sr,.05);assert(sr.shots.length<=500&&sr.hostile.length<=300&&sr.spawnQueue.length<100&&sr.enemies.length<100);
 if(sr.wavesCleared!==prev){prev=sr.wavesCleared;assert(E.report(progression,arc(sr)))}
}
assert.equal(sr.wavesCleared,80);assert.equal(sr.bossesDefeated,16);assert.equal(sr.mission,1);assert.equal(names.length,15);
sr.inv=0;sr.hp=1;sr.shield=0;sr.hostile.push({x:sr.x,y:sr.y,vx:0,vy:0,kind:"orb"});E.tick(sr,.02);assert.equal(sr.phase,"down");assert(E.report(progression,arc(sr)));let rec=E.arcadeRecord(progression,"survival","VETERAN","falcon");assert.equal(rec.bestProgress,80);assert.equal(rec.attempts,1);assert.equal(rec.clears,0);
assert(!E.report(progression,{...arc(sr),id:"invalid",bosses:17}));assert(!E.report(progression,{...arc(rush),id:"invalid-rush",bosses:14}));assert(!E.report(progression,{...arc(rush),id:"unknown",mode:"unknown"}));
assert.equal(JSON.stringify([progression.missionRecords,progression.clearedMissions,progression.clears,progression.bestScore,progression.flights,progression.last,progression.mission]),campaignBefore);
assert.equal(E.arcadeRecord(progression,"bossrush","VETERAN","eclipse").bestProgress,0);
const copy=JSON.parse(JSON.stringify(progression));E.migrate(copy);assert.equal(E.arcadeRecord(copy,"survival","VETERAN","falcon").bestProgress,80);
console.log("PASS: gated arcade modes, save migration, 80 survival waves and 16 bosses with accelerated kills, sector wrap, bounded queues, death, independent records and deduplication.");
