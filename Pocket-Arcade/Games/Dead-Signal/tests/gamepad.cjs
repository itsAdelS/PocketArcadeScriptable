const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createGamepadInput,preferInput}=vm.runInThisContext(fs.readFileSync(path.join(__dirname,'../src/gamepad.js'),'utf8')+'\n({createGamepadInput,preferInput})');
let count=0;function test(name,fn){fn();console.log('PASS',name);count++}
const make=(mapping='standard')=>({index:0,connected:true,mapping,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0})),id:'MCON test device'});
const fixture=(mapping)=>{let gp=make(mapping),pads=[gp],nav={getGamepads:()=>pads};return {gp,pad:createGamepadInput(nav),disconnect:()=>pads=[],reconnect:()=>pads=[gp]}};
const zeros=o=>assert.deepEqual(o,{x:0,y:0});
test('missing or blocked API leaves touch fallback safe',()=>{for(let nav of [{},{getGamepads(){throw Error('blocked')}}]){let s=createGamepadInput(nav).poll();assert.equal(s.connected,false);zeros(s.move);zeros(s.aim)}});
test('standard independent analog axes and drift deadzone',()=>{let {gp,pad}=fixture();gp.axes=[.08,-.09,1,0];let s=pad.poll();zeros(s.move);assert.deepEqual(s.aim,{x:1,y:0});gp.axes=[1,1,-1,0];s=pad.poll();assert(Math.abs(Math.hypot(s.move.x,s.move.y)-1)<1e-9);assert.equal(s.aim.x,-1)});
test('disconnect and reconnect clear stale movement and button edges',()=>{let f=fixture();f.gp.axes=[1,0,0,1];assert.equal(f.pad.poll().move.x,1);f.disconnect();let s=f.pad.poll();assert(!s.connected);zeros(s.move);zeros(s.aim);f.reconnect();f.gp.axes=[0,0,0,0];f.gp.buttons[0].pressed=true;s=f.pad.poll();assert(s.connected);assert(!s.edges.confirm);zeros(s.move)});
test('button action is edge-triggered, not repeated on hold',()=>{let {gp,pad}=fixture();pad.poll();for(let i of [0,9,13])gp.buttons[i].pressed=true;let s=pad.poll();assert(s.edges.confirm&&s.edges.start&&s.edges.down);s=pad.poll();assert(!s.edges.confirm&&!s.edges.start&&!s.edges.down)});
test('left thumb menu direction is edge-triggered',()=>{let {gp,pad}=fixture();pad.poll();gp.axes[1]=-1;assert(pad.poll().edges.up);assert(!pad.poll().edges.up);gp.axes[1]=0;pad.poll();gp.axes[1]=-1;assert(pad.poll().edges.up)});
test('nonstandard mapping is identified instead of claimed compatible',()=>{let {pad}=fixture('');assert.match(pad.poll().status,/CHECK MAPPING/)});
test('sparse gamepad arrays, invalid axes and mixed input',()=>{let gp=make();gp.index=3;gp.axes=[NaN,undefined,0,1];let s=createGamepadInput({getGamepads:()=>[null,null,null,gp]}).poll();assert(s.connected);zeros(s.move);assert.equal(s.aim.y,1);assert.deepEqual(preferInput({x:0,y:0},s.aim),s.aim);assert.deepEqual(preferInput({x:1,y:0},{x:-.2,y:0}),{x:1,y:0})});
console.log(count+' gamepad regression tests passed.');
