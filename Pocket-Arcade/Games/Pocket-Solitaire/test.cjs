const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');let E=vm.runInNewContext(fs.readFileSync(__dirname+'/engine.js','utf8')+'\nSolitaire()');
for(let m of E.modes.filter(m=>!E.isClock(m))){let a=E.deal(m,123),b=E.deal(m,123);assert(E.valid(a));assert.equal(JSON.stringify(a),JSON.stringify(b));assert.equal(a.stock.length,E.sp(m)?50:24);assert.equal(a.cols.length,E.sp(m)?10:7);for(let i=0;i<250;i++){let h=E.hint(a);if(!h)break;assert(h.draw?E.draw(a):E.move(a,h.from,h.to));assert(E.valid(a));}console.log('PASS '+m+' deterministic deal, legal hints, state conservation')}
let g=E.deal('klondike3',55);E.draw(g);assert.equal(g.waste.length,3);for(let i=0;i<7;i++)E.draw(g);assert.equal(g.stock.length,0);let order=g.waste.map(c=>c.id);assert(E.draw(g));assert.equal(g.waste.length,0);E.draw(g);assert.equal(String(g.waste.map(c=>c.id)),String(order.slice(0,3)));assert(E.valid(g));console.log('PASS draw-three recycling order');
let s=E.deal('spider4',99);s.cols[0]=[];assert(!E.draw(s));console.log('PASS Spider blocks stock with empty columns');
let p=E.profile();p.games.klondike1=E.deal('klondike1',1);assert(E.validProfile(p));p.games.klondike1.stock[0].id=99;assert(!E.validProfile(p));console.log('PASS save validation');
let successes=0,failures=0;
for(let seed=0;seed<400;seed++){
 let a=E.deal('clockwork',seed);
 assert(E.valid(a));assert.deepEqual(Array.from(a.clock.down,p=>p.length),Array(13).fill(4));assert.equal(a.clock.next,12);assert.equal(a.clock.held,null);
 while(!E.finished(a)){
  let source=a.clock.next,snapshot=JSON.stringify(a);assert(!E.clockDraw(a,(source+1)%13));assert.equal(JSON.stringify(a),snapshot);assert(E.clockDraw(a,source));assert(E.valid(a));assert(!E.clockDraw(a,source));
  let target=a.clock.held.r-1;assert.equal(E.hint(a).clock,target);snapshot=JSON.stringify(a);assert(!E.clockPlace(a,(target+1)%13));assert.equal(JSON.stringify(a),snapshot);assert(E.clockPlace(a,target));assert(E.valid(a));assert.equal(a.clock.next,target);assert.equal(a.clock.up[target].at(-1).r,target+1);
 }
 assert.equal(a.clock.up[12].length,4);assert.equal(a.won,a.moves===52);assert.equal(a.lost,a.moves!==52);assert(!E.clockDraw(a,12));assert(!E.clockPlace(a,12));
 if(a.won)successes++;else failures++;
}
assert(successes>0&&failures>0);console.log('PASS 400 complete Clockwork deals: '+successes+' wins, '+failures+' losses; card conservation, legal routing, wrong taps, and fourth-king victory/loss');
let cp=E.profile();cp.active='clockwork';cp.games.clockwork=E.deal('clockwork',2);E.clockDraw(cp.games.clockwork,12);cp.history.clockwork=[E.deal('clockwork',2)];assert(E.validProfile(JSON.parse(JSON.stringify(cp))));cp.games.clockwork.clock.held.id=99;assert(!E.validProfile(cp));console.log('PASS Clockwork mid-draw save/resume and corrupt-save rejection');
