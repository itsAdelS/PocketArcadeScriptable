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
const fmodel={base:'2.3.0-rc.2',current:'2.3.0-rc.2',rollback:null,preview:true,available:null};
nodes.get('firmwareOpen').onclick();assert.equal(JSON.parse(window.takeAction()).type,'firmwareOpen');
window.receive({...state,firmware:fmodel},'firmwareOpen','');assert.match(nodes.get('firmwareInfo').textContent,/Recovery image: 2.3.0-rc.2/);assert(nodes.get('firmwareInstall').disabled);
nodes.get('firmwarePreview').onclick();assert.deepEqual(JSON.parse(window.takeAction()),{type:'firmwareCheck',channel:'preview'});
const available={version:'2.3.0-rc.3',bytes:210000,notes:'Updater test',channel:'preview'};
window.receive({...state,firmware:{...fmodel,available}},'firmwareCheck','Available');assert.equal(nodes.get('firmwareInstall').textContent,'Install 2.3.0-rc.3');assert(!nodes.get('firmwareInstall').disabled);
nodes.get('firmwareInstall').onclick();assert.equal(JSON.parse(window.takeAction()).type,'firmwareInstall');
window.receive({...state,firmware:{...fmodel,available},queuedLaunch:'firmwareInstall'},'firmwareInstall','Tap Done');assert(nodes.get('firmwareInstall').disabled);assert(!nodes.get('firmwareCancel').disabled);
nodes.get('firmwareCancel').onclick();assert.equal(JSON.parse(window.takeAction()).type,'cancelLaunch');
window.receive({...state,firmware:{...fmodel,available},settings:{...state.settings,offline:true}},'cancelLaunch','Canceled');assert(nodes.get('firmwareCheck').disabled);assert(nodes.get('firmwarePreview').disabled);assert(nodes.get('firmwareInstall').disabled);
window.receive({...state,firmware:{...fmodel,current:'2.3.0-rc.3',rollback:'2.3.0-rc.2'}},'firmwareOpen','');assert(!nodes.get('firmwareRollback').disabled);nodes.get('firmwareRollback').onclick();assert.equal(JSON.parse(window.takeAction()).type,'firmwareRollback');
console.log('PASS firmware menu, preview check, install queue/cancel, offline guard and rollback action');
