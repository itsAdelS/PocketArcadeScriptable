const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../System/v2-page.html','utf8');
const script=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
class Node {
 constructor(tagName='DIV'){this.tagName=tagName.toUpperCase();this.children=[];this.style={};this.classList={toggle(){}};this.disabled=false;this.value='';this.textContent=''}
 append(...nodes){this.children.push(...nodes)} replaceChildren(...nodes){this.children=nodes} setAttribute(){} scrollIntoView(){} focus(){}
}
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Node()]));
const document={getElementById:id=>{assert(nodes.has(id),'missing DOM element '+id);return nodes.get(id)},createElement:kind=>new Node(kind),addEventListener(){}};
const games=[{script:'cart:bowling',title:'Pocket Bowling',genre:'3D',kind:'game',mode:'folder',favorite:true},{script:'cart:squadron',title:'Pocket Squadron',genre:'Shooter',kind:'game',mode:'folder'},{script:'cart:chess',title:'Pocket Chess',genre:'Board',kind:'game',mode:'folder'}];
const state={games,scripts:[],last:'cart:bowling',queuedLaunch:null,warnings:[],settings:{sort:'az',launch:'folder',seamless:true}};
const window={};const ctx=vm.createContext({window,document});
vm.runInContext(script.replace('__V2_BOOT__',JSON.stringify(state)),ctx);
const resume=nodes.get('resume'),run=code=>vm.runInContext(code,ctx),ack=(patch,action)=>window.receive({...state,...patch},action,'');
assert.equal(resume.textContent,'CONTINUE · Pocket Bowling');
run('select(2)');assert.equal(resume.textContent,'PLAY · Pocket Squadron');
resume.onclick();assert.equal(JSON.parse(window.takeAction()).script,'cart:squadron');assert(resume.disabled);
ack({queuedLaunch:'cart:squadron'},'launchAfterClose');assert.equal(resume.textContent,'QUEUED · Pocket Squadron');assert(resume.disabled);
resume.onclick();assert.equal(window.takeAction(),'');
run('select(1)');assert.equal(resume.textContent,'PLAY · Pocket Chess');assert.equal(resume.disabled,false);
resume.onclick();assert.equal(JSON.parse(window.takeAction()).script,'cart:chess');
ack({queuedLaunch:'cart:chess'},'launchAfterClose');assert.equal(resume.textContent,'QUEUED · Pocket Chess');
nodes.get('cancelLaunch').onclick();assert.equal(JSON.parse(window.takeAction()).type,'cancelLaunch');
ack({},'cancelLaunch');assert.equal(resume.textContent,'PLAY · Pocket Chess');assert.equal(run('model.last'),'cart:bowling');
ack({last:'cart:chess',openStatus:'Returned to library'},'');assert.equal(resume.textContent,'CONTINUE · Pocket Chess');assert.equal(nodes.get('status').textContent,'Returned to library');
console.log('PASS real library page: selected vs last played, queue target, replace queue, cancel restores history, returned boot status');
