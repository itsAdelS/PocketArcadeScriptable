const fs=require("fs"),vm=require("vm"),assert=require("assert"),Three=require("./three.min.js");
const nodes={},calls=[],queue=[];let wallCount=0;const g={addColorStop(){}};const ctx=new Proxy({createLinearGradient:()=>g,createRadialGradient:()=>g},{get:(t,p)=>p in t?t[p]:()=>{}});
function node(id){return nodes[id]??={value:"0",innerHTML:"",textContent:"",hidden:false,disabled:false,style:{},clientWidth:370,clientHeight:450,appendChild(){},setPointerCapture(){},getContext:()=>ctx}}
const doc={getElementById:node,createElement:t=>({width:1,height:1,getContext:()=>ctx}),addEventListener(){}};
const T={...Three,WebGLRenderer:class {constructor(){this.domElement={};}setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld();wallCount=s.children.filter(o=>o.name==="kickback").length;assert(c.position.toArray().every(Number.isFinite));calls.push(c.position.z)}}};
let ms=0;const win={THREE:T,devicePixelRatio:1,addEventListener(){},__bowlingBoot:{ready:false,error:""}};
const context=vm.createContext({window:win,document:doc,console,performance:{now:()=>ms},Date,Math,requestAnimationFrame:f=>queue.push(f),ResizeObserver:undefined});
const engine=fs.readFileSync(__dirname+"/engine.js","utf8"),ui=fs.readFileSync(__dirname+"/ui.js","utf8");vm.runInContext(engine+"\nwindow.INITIAL=createBowlingEngine().initial();"+ui,context);
assert(win.__bowlingBoot.ready,win.__bowlingBoot.error);const tick=(n)=>{for(let i=0;i<n;i++){ms+=1000/60;queue.shift()(ms)}};tick(5);assert.equal(wallCount,6);assert(node("frame").innerHTML.includes("1 / 10"));
const view=node("view"),ev=(x,y)=>({pointerId:1,clientX:x,clientY:y,preventDefault(){}});
view.onpointerdown(ev(180,310));view.onpointermove(ev(280,310));view.onpointerup(ev(280,310));assert(Number(node("position").value)>0);assert.equal(win.__bowlingTest.phase,"ready");
node("position").value=0;node("position").oninput();node("aim").value=-2;node("aim").oninput();node("sound").onclick();assert.equal(win.__bowlingTest.state.settings.sound,false);
let saved;win.nextAction(a=>saved=a);assert.equal(saved.type,"save");
view.onpointerdown(ev(180,370));ms+=85;view.onpointermove(ev(180,120));view.onpointerup(ev(180,120));assert.equal(win.__bowlingTest.phase,"rolling");tick(120);assert(calls.at(-1)>2);tick(600);
assert(win.__bowlingTest.state.game.frames.length>0);assert(win.__bowlingTest.state.game.frames[0][0]===10);win.nextAction(a=>saved=a);assert.equal(saved.state.game.frames[0][0],10);win.receiveSave(saved.seq,"");assert.equal(node("status").textContent,"LOCAL SAVE · OFFLINE");assert.equal(win.__bowlingTest.phase,"ready");
node("new").onclick();assert(node("end").innerHTML.includes("Start a new game"));node("cancelnew").onclick();assert(node("end").hidden);
console.log("PASS: Three geometry construction, six shared lane kickbacks, mocked rendering, drag placement, swipe throw, tracking camera, strike result, persisted score, save acknowledgement, restart confirmation.");
