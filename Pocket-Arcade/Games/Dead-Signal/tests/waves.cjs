const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const art=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/assets.json'))),E=vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../src/engine.js'),'utf8')+'\ncreateDeadSignal')(art.stages.map(s=>Buffer.from(s.mask,'base64')));
let count=0;function test(name,fn){fn();console.log('PASS',name);count++}
const step=(sim,dt=1/60,elapsed=dt)=>sim.update(dt,0,0,0,0,false,elapsed);
function clearRegular(r,sim){r.spawned=r.goal;r.enemies=[];step(sim)}
function breakThenSpawn(r,sim,wave){assert.equal(r.wave,wave);assert.equal(r.intermission,5);assert.equal(r.spawned,0);assert.equal(r.bossSpawned,false);for(let i=0;i<4;i++){step(sim,.05,1);assert.equal(r.intermission,4-i);assert.equal(r.enemies.length,0)}step(sim,.05,.99);assert(r.intermission>0);assert.equal(r.enemies.length,0);step(sim,.01,.01);assert.equal(r.intermission,0);assert.equal(r.spawned,1);assert.equal(r.enemies.length,1);assert.equal(r.enemies[0].boss,false)}
test('all four stages contain three waves, exactly two five-second breaks, and the next-type boss',()=>{
 let r=E.newRun(),sim=E.engine(r);
 for(let stage=0;stage<4;stage++){
  assert.equal(r.stage,stage);assert.equal(r.wave,1);assert.equal(r.goal,E.waveGoal(stage,1));
  for(let wave=1;wave<3;wave++){
   const previous=r.goal;clearRegular(r,sim);assert(r.goal>previous);breakThenSpawn(r,sim,wave+1);
  }
  clearRegular(r,sim);assert.equal(r.wave,3);assert.equal(r.bossSpawned,true);assert.equal(r.enemies.length,1);
  const boss=r.enemies[0];assert.equal(boss.t,Math.min(3,stage+1));assert.equal(boss.r,31);assert.equal(boss.boss,true);assert(boss.maxHP>E.types[boss.t].hp);
  boss.hp=0;step(sim);assert.equal(r.phase,stage===3?'won':'upgrade');assert.equal(r.kills,stage+1);
  if(stage<3){E.upgrade(r,0);sim=E.engine(r)}
 }
});
test('active enemies prevent advancement',()=>{let r=E.newRun(),sim=E.engine(r);r.spawned=r.goal;r.enemies=[{x:512,y:250,r:16,t:0,hp:1,maxHP:1,anim:0,speed:0}];step(sim);assert.equal(r.wave,1);assert.equal(r.intermission,0)});
test('intermission resumes at same remaining seconds after checkpoint',()=>{let r=E.newRun(),sim=E.engine(r);clearRegular(r,sim);step(sim,.05,2);assert.equal(r.intermission,3);r=JSON.parse(JSON.stringify(r));sim=E.engine(r);step(sim,.05,2);assert.equal(r.intermission,1);assert.equal(r.enemies.length,0)});
test('old saves migrate regular wave to wave one and keep boss encounters in wave three',()=>{let r=E.newRun();delete r.waveVersion;delete r.intermission;r.wave=1;r.spawned=4;E.engine(r);assert.equal(r.wave,1);assert.equal(r.spawned,4);assert.equal(r.intermission,0);delete r.waveVersion;r.bossSpawned=true;E.engine(r);assert.equal(r.wave,3);assert.equal(r.bossSpawned,true)});
test('endless advances beyond sector four rather than winning',()=>{let r=E.newRun('normal',true);r.stage=3;r.wave=3;r.spawned=r.goal;let sim=E.engine(r);step(sim);assert(r.bossSpawned);r.enemies[0].hp=0;step(sim);assert.equal(r.phase,'upgrade');E.upgrade(r,2);assert.equal(r.stage,4);assert.equal(r.wave,1);assert.equal(r.intermission,0)});
test('no time or wave progress when upgrade screen is active',()=>{const r=E.newRun(),sim=E.engine(r);r.phase='upgrade';r.intermission=5;step(sim,.05,5);assert.equal(r.intermission,5);assert.equal(r.time,0)});
console.log(count+' wave regression tests passed.');
