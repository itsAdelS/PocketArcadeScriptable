const assert=require("assert"),fs=require("fs"),vm=require("vm");
const E=vm.runInNewContext(fs.readFileSync(__dirname+"/engine.js","utf8")+"\ncreateBowlingEngine()");
function game(rolls){let s=E.initial();for(let n of rolls){let cap=E.capacity(s.game),remain=s.game.rack.slice(n);E.recordRoll(s,n,remain);assert(E.valid(s))}assert(E.situation(s.game).done);return s}
assert.equal(game(Array(12).fill(10)).best,300);
assert.equal(game(Array(20).fill(0)).best,0);
assert.equal(game(Array(21).fill(5)).best,150);
assert.equal(game(Array.from({length:20},(_,i)=>i%2===0?9:0)).best,90);
assert.equal(game([10,7,3,9,0,10,0,8,8,2,0,6,10,10,10,8,1]).best,167);
let s=E.initial();for(let i=0;i<9;i++)E.recordRoll(s,10,[]);E.recordRoll(s,10,[]);assert.equal(E.capacity(s.game),10);E.recordRoll(s,7,s.game.rack.slice(7));assert.equal(E.capacity(s.game),3);E.recordRoll(s,3,[]);assert.equal(s.best,287);assert(E.valid(s));assert.equal(s.history.length,1);assert.throws(()=>E.recordRoll(s,1,[]));
assert.equal(E.analyze(s.game.frames).symbols[9].join(","),"X,7,/");
let ss=E.initial();E.recordRoll(ss,8,ss.game.rack.slice(8));assert.equal(ss.game.rack.length,2);assert.throws(()=>E.recordRoll(ss,3,[]));assert(E.valid(JSON.parse(JSON.stringify(ss))));E.reset(ss);assert.equal(ss.game.rack.length,10);assert.equal(ss.game.frames.length,0);
function shot(a,p=1,spin=0,start=0,rack=E.rack){let w=E.newWorld(rack,start);assert(E.launch(w,a,p,spin));assert(!E.launch(w,a,p,spin));for(let i=0;i<180*18&&w.phase==="rolling";i++){E.step(w,1/180);for(const p of w.pins)if(!p.removed)assert(Math.abs(p.p.x)<=E.KICK_X+.015,"pin escaped lane");}assert.equal(w.phase,"settled");assert.equal(w.knocked+w.remaining.length,rack.length);for(const b of [...w.pins,w.ball])assert([b.p.x,b.p.y,b.p.z,b.q.x,b.q.y,b.q.z,b.q.w].every(Number.isFinite));return w}
for(const a of [-.004,.004])assert.equal(shot(a).knocked,10,"pocket strike");
assert.equal(shot(0).knocked,6,"headpin split");assert.equal(shot(.08,1,0,.38).knocked,0,"gutter");
const left=shot(-.008),right=shot(.008);assert.equal(left.knocked,right.knocked);assert.notEqual(left.remaining.map(p=>p.id).join(","),right.remaining.map(p=>p.id).join(","));
let w=E.newWorld(E.rack,0),curved=E.newWorld(E.rack,0);E.launch(w,0,.7,0);E.launch(curved,0,.7,1);for(let i=0;i<360;i++){E.step(w,1/180);E.step(curved,1/180)}assert(curved.ball.p.x>w.ball.p.x+.03);
let n=0,total=0;for(let a=-.048;a<=.049;a+=.008)for(let p of [.30,.70,1]){const w=shot(a,p,0);n++;total+=w.knocked}console.log("PASS: perfect, zero, all spares, mixed scoring, tenth-frame bonuses, spare rack, save round-trip, strikes, split, gutter, symmetry, hook and",n,"varied full-rack shots; total pins:",total);

// Side kickbacks must physically return a pin to the lane and transfer its
// momentum to another pin; both left/right banks are tested independently.
for(const side of [-1,1]){
 const bank=E.newWorld([{id:1,x:side*.4,z:18.60},{id:2,x:side*.18,z:18.60}]);
 bank.phase="rolling";bank.ball.removed=true;const p=bank.pins[0];p.active=true;p.v.x=side*3;
 let inward=false;for(let i=0;i<180*5&&bank.phase==="rolling";i++){E.step(bank,1/180);if(bank.wallHits&&p.v.x*side<-.1)inward=true;for(const b of bank.pins)if(!b.removed)assert(Math.abs(b.p.x)<=E.KICK_X+.015)}
 assert(bank.wallHits>0);assert(inward,"wall absorbed pin instead of rebounding");assert(bank.ricochetHits>0,"rebounding pin did not hit another pin");
}
const bankStrike=shot(.004);assert(bankStrike.wallHits>0&&bankStrike.ricochetHits>0);assert(bankStrike.time-bankStrike.impact>2,"scored while pins still moving");
console.log("PASS: left/right wall rebounds, inward momentum, secondary pin contacts, full-rack pin containment, bank strike and post-impact settling.");
// Old saves keep the 300 and existing scorecard; mode state is optional in V1.
let legacy=game(Array(12).fill(10));delete legacy.mode;delete legacy.match;delete legacy.career;delete legacy.matchHistory;assert(E.valid(legacy));const oldScore=JSON.stringify(legacy.game);E.migrate(legacy);assert.equal(legacy.best,300);assert.equal(legacy.career.solo.perfects,1);assert.equal(legacy.career.solo.total,300);
function play(s,n){const g=E.activeGame(s);return E.playRoll(s,n,g.rack.slice(n))}
for(const count of [2,3,4]){
 const m=E.startMatch(legacy,"local",count);assert.equal(m.players.length,count);assert.equal(JSON.stringify(legacy.game),oldScore);
 let turn=m.turn;play(legacy,7);assert.equal(m.turn,turn);assert.equal(E.activeGame(legacy).rack.length,3);play(legacy,3);assert.equal(m.turn,1);assert.equal(E.activeGame(legacy).rack.length,10);
 for(let i=0;i<150&&!m.done;i++){let t=m.turn,g=E.activeGame(legacy),before=E.situation(g);play(legacy,t===0?E.capacity(g):0);assert(E.valid(legacy));if(m.turn!==t)assert(E.situation(g).done||E.situation(g).frame!==before.frame)}
 assert(m.done);assert.equal(E.results(m)[0].i,0);assert.equal(JSON.stringify(legacy.game),oldScore);assert.throws(()=>play(legacy,0));assert(E.valid(JSON.parse(JSON.stringify(legacy))));
}
assert.equal(legacy.career.local.wins,3);assert.equal(legacy.career.local.games,3);
let tie=E.initial();E.startMatch(tie,"cpu","pro");while(!tie.match.done)play(tie,0);assert.equal(tie.career.pro.ties,1);assert.equal(tie.career.pro.losses,0);assert.equal(tie.games,0);
let loss=E.initial();E.startMatch(loss,"cpu","master");while(!loss.match.done)play(loss,loss.match.turn===1?10:0);assert.equal(loss.career.master.losses,1);assert.equal(E.results(loss.match)[0].score,300);
let seed=99,random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(const level of Object.keys(E.profiles)){
 let a=E.initial();E.startMatch(a,"cpu",level);let p=a.match.players[1],total=0;for(let i=0;i<9;i++){let q=E.cpuShot(p,random);let r=shot(q.angle,q.power,q.spin,q.placement,p.game.rack);total+=r.knocked}console.log("CPU",level,"9 physics-driven opening rolls:",total,"pins");
 p.game.rack=[{id:10,x:-.4575,z:19.082}];const q=E.cpuShot(p,()=>.5);const spare=shot(q.angle,q.power,q.spin,q.placement,p.game.rack);assert.equal(spare.knocked,1,"CPU spare targeting "+level);
}
console.log("PASS: legacy perfect score, local 2/3/4-player turn order, isolated racks, CPU win/loss/tie stats, tenth-frame fill shots, deterministic physics-driven CPU aim and spare conversion.");
// Pro Shop migration and earned unlocks. The legacy career remains authoritative.
let veteran=E.initial();delete veteran.shop;
for(let i=0;i<6;i++){E.reset(veteran);for(let j=0;j<12;j++)play(veteran,10)}
delete veteran.shop;assert(E.valid(veteran));E.migrate(veteran);assert.equal(veteran.best,300);assert.equal(E.metrics(veteran).perfects,6);assert(E.earned(veteran).some(a=>a.id==="perfect5"));assert(E.equip(veteran,"ball",23));assert.equal(veteran.shop.ball,23);
const newbie=E.initial();assert.equal(E.earned(newbie).length,0);assert(!E.equip(newbie,"alley",5));assert(!E.equip(newbie,"ball",23));assert(!E.equip(newbie,"trail",100));assert.equal(newbie.shop.ball,0);
assert.deepEqual(Object.fromEntries(Object.entries(E.shop).map(([k,v])=>[k,v.length])),{ball:24,alley:6,pin:8,trail:10});assert.equal(E.achievements.length,30);assert.equal(new Set(E.achievements.map(a=>a.id)).size,30);
let eq=E.loadout(veteran),base=E.newWorld(E.rack),custom=E.newWorld(E.rack,0,eq);assert.notEqual(base.ball.inv,custom.ball.inv);assert.notEqual(base.gear.hook,custom.gear.hook);assert(E.valid(JSON.parse(JSON.stringify(veteran))));
let adjusted=E.newWorld(E.rack,0,{ball:E.shop.ball[3],alley:E.shop.alley[2]});E.launch(adjusted,.01,.80,1);for(let i=0;i<180*4&&adjusted.phase==="rolling";i++)E.step(adjusted,1/180);assert(Number.isFinite(adjusted.ball.p.x));
let mtest=E.initial();E.startMatch(mtest,"local",2);play(mtest,10);play(mtest,10);assert.equal(mtest.shop.matchStrikes,1);assert.equal(E.metrics(mtest).strikes,1);
console.log("PASS: six legacy perfect games -> Hall of Fame, gear unlock gating, 24/6/8/10 catalog, 30 awards, physical ball mass/hook, match player-one stats and saved equipment.");
