const fs=require("fs"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/pocketSquadron.js","utf8");
const code=src.slice(src.indexOf("function createSquadronEngine"),src.indexOf("// Native save pair"));
const gradient={addColorStop(){}};
const canvasctx=new Proxy({createLinearGradient:()=>gradient},{get:(t,p)=>p in t?t[p]:()=>{}});
const map={},queue=[];
function node(id){return map[id]??= {id,width:64,height:64,style:{},dataset:{},textContent:"",innerHTML:"",hidden:false,onclick:null,disabled:false,getContext:()=>canvasctx,addEventListener(){},querySelector:()=>node(id+"child"),getBoundingClientRect(){return {left:0,top:0,width:320,height:480}}}}
const doc={getElementById:node,createElement:()=>({width:0,height:0,getContext:()=>canvasctx}),querySelectorAll:s=>s==="[data-preview]"?["falcon","wraith","titan"].map(k=>({...node("p"+k),dataset:{preview:k}})):[],addEventListener(){}};
const win={addEventListener(){}};
const ctx=vm.createContext({document:doc,window:win,Math,Date,console,navigator:{getGamepads:()=>[]},requestAnimationFrame:f=>queue.push(f)});
vm.runInContext(code+"\nwindow.INITIAL=createSquadronEngine().initialSave();squadronUI(createSquadronEngine());",ctx);
assert(node("panel").innerHTML.includes("OPERATION BREAKWATER"));
assert(node("launch").onclick);queue.shift()(16);
node("launch").onclick();assert(node("overlay").hidden);let first;win.nextAction(a=>first=a);assert.equal(first.type,"report");
for(let i=0;i<120;i++)queue.shift()(32+i*16);
node("special").onclick();queue.shift()(2000);
node("pause").onclick();assert(!node("overlay").hidden);assert(node("panel").innerHTML.includes("Awaiting orders"));
console.log("PASS: canvas creation, hangar layout, start, game frames, special, pause and report bridge (mock DOM).");
