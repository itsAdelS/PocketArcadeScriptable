const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const E=vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../src/engine.js'),'utf8')+'\ncreatePool')();
let passed=0;function test(name,fn){fn();console.log('PASS',name);passed++}
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
function settled(m){let k=0;while(m.phase==='moving'&&k++<2400)E.step(m);assert(m.phase!=='moving','shot never settled');return k}
function makeShot(m,{first=1,potted=[],rails=[1],afterRail=true}={}){const eligible=E.legalTargets(m).map(b=>b.n);m.phase='moving';m.shot={first,potted,rails,afterRail,eligible,wasBreak:m.breakShot,seconds:1};for(const n of potted){let b=m.balls.find(t=>t.n===n);if(b)b.sunk=true}E.resolve(m)}
test('rack 16 distinct balls including 8 center and opposite groups rear corners',()=>{for(let i=0;i<100;i++){let m=E.newMatch('cpu',1,0,rng(i));assert(E.validMatch(m));assert.equal(m.balls.length,16);assert.equal(m.balls[5].n,8);assert.notEqual(E.group(m.balls[11].n),E.group(m.balls[15].n));for(let j=0;j<16;j++)for(let k=j+1;k<16;k++)assert(E.dist(m.balls[j],m.balls[k])>=2*E.R)}});
test('real cue strike transfers velocity without tunneling and all balls settle',()=>{let m=E.newMatch('practice');m.balls=[{n:0,x:200,y:225,vx:0,vy:0,sunk:false},{n:1,x:450,y:225,vx:0,vy:0,sunk:false}];assert(E.shoot(m,0,.8));settled(m);assert.equal(m.shot.first,1);assert(m.balls[1].x!==450)});
test('real side pocket captures object ball',()=>{let m=E.newMatch('practice');m.balls=[{n:0,x:450,y:240,vx:0,vy:0,sunk:false},{n:1,x:450,y:105,vx:0,vy:0,sunk:false}];E.shoot(m,-Math.PI/2,.7);settled(m);assert(m.balls[1].sunk);assert.equal(m.phase,'over')});
test('off-center side and corner arrivals fall into all six pockets at multiple speeds',()=>{
 // Start the object ball well inside the table and send it toward each pocket with an
 // intentional miss of 18–22 world units (old capture circle rejected these).
 const shots=[
  {x:22,y:0,dx:0,dy:-1,p:0},{x:430,y:0,dx:0,dy:-1,p:1},{x:878,y:0,dx:0,dy:-1,p:2},
  {x:22,y:450,dx:0,dy:1,p:3},{x:470,y:450,dx:0,dy:1,p:4},{x:878,y:450,dx:0,dy:1,p:5},
 ];
 for(const shot of shots)for(const speed of [260,850,1270]){
  const m=E.newMatch('practice');const b={n:1,x:shot.x-shot.dx*90,y:shot.y-shot.dy*90,vx:shot.dx*speed,vy:shot.dy*speed,sunk:false};
  m.balls=[{n:0,x:190,y:225,vx:0,vy:0,sunk:false},b];m.phase='moving';
  m.shot={first:1,potted:[],eligible:[1],rails:[],afterRail:false,seconds:0};
  const hit=E.traceBoundary(b,shot.dx,shot.dy);assert.equal(hit.pocket,E.pockets[shot.p]);
  settled(m);assert(b.sunk,'pocket '+shot.p+' speed '+speed);assert(!m.shot.rails.includes(1),'phantom rail');
 }
});
test('uniform smaller holes; stationary and gently rolling lip balls fall, fast grazes bounce',()=>{
 assert(E.pockets.every(p=>p.radius===23));assert.equal(new Set(E.pockets.map(p=>p.radius)).size,1);
 // A supported ball center can be just outside the visible hole while the ball overhangs.
 for(const pocket of E.pockets){
  const x=pocket.x===0?23:pocket.x===E.W?E.W-23:pocket.x+23;
  const y=pocket.y===0?11:E.H-11;
  for(const speed of [0,35,700]){
   const m=E.newMatch('practice'),b={n:1,x,y,vx:0,vy:pocket.y===0?-speed:speed,sunk:false};
   m.balls=[{n:0,x:190,y:225,vx:0,vy:0,sunk:false},b];
   m.phase='moving';m.shot={first:1,potted:[],eligible:[1],rails:[],afterRail:false,seconds:0};
   E.step(m);
   if(speed<100){assert(b.sunk,'lip must drop at rest or slow speed');assert(!m.shot.rails.includes(1))}
   else {assert(!b.sunk,'fast graze outside normal opening must bounce');assert(m.shot.rails.includes(1))}
  }
 }
});
test('ordinary cushion and outside-mouth shots still bounce, no automatic pot',()=>{
 for(const x of [410,490,150,750]){
  const m=E.newMatch('practice');const b={n:1,x,y:75,vx:0,vy:-400,sunk:false};m.balls=[{n:0,x:190,y:225,vx:0,vy:0,sunk:false},b];m.phase='moving';m.shot={first:1,potted:[],eligible:[1],rails:[],afterRail:false,seconds:0};
  const hit=E.traceBoundary(b,0,-1);assert.equal(hit.axis,'y');assert.equal(hit.pocket,null);
  for(let i=0;i<100&&b.vy<0;i++)E.step(m);assert(b.vy>0);assert(!b.sunk);assert(m.shot.rails.includes(1));
 }
});
test('real off-center cue-to-object strike and angled cut pot',()=>{
 const m=E.newMatch('practice');m.balls=[{n:0,x:470,y:240,vx:0,vy:0,sunk:false},{n:1,x:470,y:105,vx:0,vy:0,sunk:false}];E.shoot(m,-Math.PI/2,.7);settled(m);assert(m.balls[1].sunk);
 const cut=E.newMatch('practice');const b={n:1,x:515,y:120,vx:0,vy:0,sunk:false},c={n:0,x:650,y:220,vx:0,vy:0,sunk:false};cut.balls=[c,b];
 const dx=465-b.x,dy=-b.y,len=Math.hypot(dx,dy),ghost={x:b.x-dx/len*2*E.R,y:b.y-dy/len*2*E.R};
 E.shoot(cut,Math.atan2(ghost.y-c.y,ghost.x-c.x),.85);settled(cut);assert(b.sunk,'angled cut should pot');
});
test('legal break leaves groups open, 8 on break spotted',()=>{let m=E.newMatch('local');makeShot(m,{first:1,potted:[1,8]});assert.equal(m.phase,'aim');assert.deepEqual(m.groups,[null,null]);assert(!m.balls.find(b=>b.n===8).sunk)});
test('illegal break / scratch gives ball in hand to next player',()=>{let m=E.newMatch('local');makeShot(m,{first:1,potted:[0],rails:[]});assert.equal(m.turn,1);assert.equal(m.phase,'handoff');assert(E.ready(m));assert.equal(m.phase,'place');assert(!E.place(m,0,0));let b=m.balls.find(b=>b.n===1);assert(!E.place(m,b.x,b.y));let spot=E.findSpot(m);assert(E.place(m,spot.x,spot.y));assert(E.confirmPlace(m));assert.equal(m.phase,'aim')});
test('open table group assignment and legal own pocket retains turn',()=>{let m=E.newMatch('cpu');m.breakShot=false;makeShot(m,{first:1,potted:[1]});assert.deepEqual(m.groups,['solids','stripes']);assert.equal(m.turn,0);assert.equal(m.phase,'aim')});
test('wrong first contact, scratch and no rail/Pocket foul',()=>{for(let shot of [{first:9,potted:[1]},{first:1,potted:[0]},{first:1,potted:[],rails:[],afterRail:false},{first:null,potted:[]}]){let m=E.newMatch('cpu');m.breakShot=false;m.groups=['solids','stripes'];makeShot(m,shot);assert.equal(m.turn,1);assert.equal(m.phase,'place')}});
test('legal contact but only opponent ball potted passes turn',()=>{let m=E.newMatch('local');m.breakShot=false;m.groups=['solids','stripes'];makeShot(m,{first:1,potted:[9]});assert.equal(m.phase,'handoff');assert.equal(m.turn,1);assert.equal(m.handoffNext,'aim')});
test('8-ball early or on foul loses, legal eight wins',()=>{for(let type of ['early','scratch','legal','sameShot']){let m=E.newMatch('cpu');m.breakShot=false;m.groups=['solids','stripes'];if(type==='scratch'||type==='legal')for(let b of m.balls)if(E.group(b.n)==='solids')b.sunk=true;if(type==='sameShot')for(let b of m.balls)if(E.group(b.n)==='solids'&&b.n!==1)b.sunk=true;makeShot(m,{first:type==='early'||type==='sameShot'?1:8,potted:type==='scratch'?[8,0]:type==='sameShot'?[1,8]:[8]});assert.equal(m.phase,'over');assert.equal(m.winner,type==='legal'?0:1)}});
test('cosmetics are persistent and have no physics effects; purchases charge once',()=>{let s=E.initial();assert(!E.buy(s,'cue','royal'));s.credits=500;assert(E.buy(s,'cue','royal'));assert.equal(s.credits,150);assert(E.buy(s,'cue','royal'));assert.equal(s.credits,150);assert.equal(s.equipped.cue,'royal');assert(E.validState(JSON.parse(JSON.stringify(s))))});
test('rewards and stats are idempotent and ladder unlocks only next rung',()=>{let s=E.initial();s.match=E.newMatch('ladder',0,0);s.match.phase='over';s.match.winner=0;assert.equal(E.award(s),115);assert.equal(s.stats.wins,1);assert.equal(s.stats.ladder,1);assert.equal(E.award(s),0);assert.equal(s.credits,115);s.match=E.newMatch('ladder',3,3);s.match.phase='over';s.match.winner=0;E.award(s);assert.equal(s.stats.ladder,1)});
test('trick mode clears or fails based on shot limit',()=>{let m=E.newMatch('trick',1,0);m.shots=m.limit;makeShot(m,{potted:[1,2]});assert.equal(m.winner,0);m=E.newMatch('trick',1,0);m.shots=m.limit;makeShot(m,{potted:[]});assert.equal(m.winner,1)});
test('mid-shot checkpoint reproduces results',()=>{let a=E.newMatch('cpu',1,0,rng(4));E.shoot(a,0,1);for(let i=0;i<100;i++)E.step(a);let b=JSON.parse(JSON.stringify(a));settled(a);settled(b);assert.deepEqual(a,b)});
test('all CPU levels produce finite legal plans and handle ball in hand',()=>{for(let d=0;d<4;d++){let m=E.newMatch('cpu',d);for(let k=0;k<10;k++){if(m.phase==='over')break;if(m.phase==='place'){E.cpuPlace(m);assert.equal(m.phase,'aim')}let p=E.cpuPlan(m,rng(d*100+k));assert(Number.isFinite(p.angle)&&p.power>=0&&p.power<=1);assert(E.shoot(m,p.angle,p.power));settled(m);assert(E.validMatch(m));for(let b of E.live(m))assert(Number.isFinite(b.x)&&Number.isFinite(b.y))}}});
test('expert has a measurable aim/power spread with no change to player shots',()=>{
 const widths=[];
 for(let d=0;d<4;d++){
  const m=E.newMatch('cpu',d);m.breakShot=false;m.balls=[{n:0,x:450,y:230,vx:0,vy:0,sunk:false},{n:1,x:450,y:90,vx:0,vy:0,sunk:false}];
  // Keep candidate choice fixed while sweeping final shot error.
  const seq=v=>{let n=0;return ()=>n++===0?0:v};
  const a=E.cpuPlan(m,seq(0)),b=E.cpuPlan(m,seq(.9999));
  widths.push(Math.abs(b.angle-a.angle));assert(Math.abs(b.power-a.power)>0);
 }
 assert(widths[3]>.03);assert(widths.every((v,i)=>!i||v<widths[i-1]));
});
test('seeded complete AI-vs-AI matches across difficulties',()=>{let random=rng(7);for(let d=0;d<4;d++){let m=E.newMatch('cpu',d,0,random);for(let i=0;i<180&&m.phase!=='over';i++){if(m.phase==='place')E.cpuPlace(m);let p=E.cpuPlan(m,random);assert(E.shoot(m,p.angle,p.power));settled(m)}assert.equal(m.phase,'over',E.difficulties[d]+' did not finish');assert([0,1].includes(m.winner))}});
console.log(passed+' pool regression tests passed.');
