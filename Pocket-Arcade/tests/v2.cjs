const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const core=read('System/v2-core.js'),V2=vm.runInThisContext(core+'\nV2');
function fake(label='local'){
 const files=new Map(),dirs=new Set(['/docs']),writes=[],reads=[],cloud=new Set();
 const parent=p=>p.slice(0,p.lastIndexOf('/'))||'/';
 const mkdir=p=>{if(!dirs.has(p)){dirs.add(p);mkdir(parent(p))}};
 function put(p,s){mkdir(parent(p));files.set(p,s)}
 return {files,dirs,writes,reads,cloud,put,mkdir,documentsDirectory:()=>'/docs',temporaryDirectory:()=>'/tmp',joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p)||dirs.has(p),isDirectory:p=>dirs.has(p),listContents:p=>[...new Set([...dirs,...files.keys()].filter(x=>x!==p&&parent(x)===p).map(x=>x.split('/').pop()))],fileSize:p=>Buffer.byteLength(files.get(p)||''),readString:p=>{reads.push(p);if(!files.has(p))throw Error('missing');return files.get(p)},writeString:(p,s)=>{writes.push(p);put(p,s)},remove:p=>files.delete(p),isFileStoredIniCloud:p=>cloud.has(p),isFileDownloaded:p=>!cloud.has(p),async downloadFileFromiCloud(p){cloud.delete(p)}}
}
const local=fake(),cloud=fake(),managers=[{fm:local,label:'local'},{fm:cloud,label:'cloud'}];
for(const b of V2.builtins){const root='/docs/Pocket-Arcade/'+(b.kind==='museum'?'Museum':'Games/'+b.folder);local.put(root+'/'+b.entry,'throw Error("discovery must not execute this")');local.put(root+'/src/engine.js','helper');local.put(root+'/cartridge.json',JSON.stringify({...b,schema:1}));}
const unknown='/docs/Pocket-Arcade/Games/Community-Test';
cloud.put(unknown+'/cartridge.json',JSON.stringify({schema:1,id:'community-test',title:'Community Test',entry:'game.js'}));cloud.put(unknown+'/game.js','test');
cloud.put('/docs/Pocket-Arcade/Games/Duplicate/cartridge.json',JSON.stringify({schema:1,id:'pocket-pool',title:'Duplicate',entry:'game.js'}));cloud.put('/docs/Pocket-Arcade/Games/Duplicate/game.js','duplicate');
local.put('/docs/Pocket-Arcade/Games/Malicious/cartridge.json',JSON.stringify({schema:1,id:'bad',title:'Bad',entry:'../outside.js'}));
local.put('/docs/Pocket-Arcade/Games/Unrelated/helper.js','ignore me');
local.put('/docs/Pocket-Arcade/Games/Missing/cartridge.json',JSON.stringify({schema:1,id:'missing',title:'Missing',entry:'missing.js'}));
local.put('/docs/Pocket Pool.js','a'.repeat(10000));
local.put('/docs/Pocket Chess-v11.js','legacy');
local.put('/docs/My Game.js','// @pocket-arcade {"title":"My Game","genre":"Homebrew"}\n'+'a'.repeat(7000));
local.put('/docs/Other App.js','nothing');
local.put('/docs/Pocket Arcade V2.js','self');
const d=V2.folderDiscovery(managers),s=V2.discoverStandalone('Pocket Arcade V2',managers),r=V2.emptyRegistry();
const games=V2.catalog(d.folders,s,r,'Pocket Arcade V2');
assert.equal(d.folders.length,14);assert.equal(games.filter(x=>x.kind==='game').length,14);assert.equal(games.filter(x=>x.kind==='museum').length,1);
assert.equal(games.find(x=>x.id==='pocket-pool').standalone,'Pocket Pool');assert.equal(games.find(x=>x.id==='pocket-pool').location,'local');
assert(games.some(x=>x.title==='My Game'));assert(!games.some(x=>x.title==='Other App'));assert(d.warnings.some(x=>x.includes('duplicate')));assert(d.warnings.some(x=>x.includes('invalid')));assert(d.warnings.some(x=>x.includes('missing entry')));
assert(!local.reads.some(x=>x.includes('/Games/')&&x.endsWith('.js')));assert.equal(local.writes.length,0);
assert(!V2.manifest({schema:1,id:'bad',title:'Bad',entry:'../../x.js'}));assert(!V2.manifest({schema:1,id:'bad',title:'Bad',entry:'x.js',kind:'museum'}));
assert(V2.changeRegistry(r,{type:'remove',script:'cart:pocket-pool'},games,'Pocket Arcade V2'));assert(!V2.catalog(d.folders,s,r,'Pocket Arcade V2').some(x=>x.id==='pocket-pool'));
assert(V2.changeRegistry(r,{type:'add',entry:{script:'Pocket Pool'}},games,'Pocket Arcade V2'));assert(V2.catalog(d.folders,s,r,'Pocket Arcade V2').some(x=>x.id==='pocket-pool'));
const old=V2.importV1({version:1,manual:[{script:'Custom'}],hidden:['Pocket Pool'],last:'Pocket Chess'});assert.deepEqual(old.hidden,['cart:pocket-pool']);assert.equal(old.last,'cart:pocket-chess');assert.equal(old.manual[0].script,'Custom');
for(const b of V2.builtins){const plan=V2.migrationPlan(local,b.id);assert.equal(plan.active,'legacy-local');assert.equal(plan.writes,false);assert.deepEqual(plan.source,V2.legacyPaths(local,b.id));assert(plan.proposed.every(x=>x.includes('/Pocket-Arcade/Saves/')))}
assert.equal(local.writes.length,0);
console.log('PASS 12 official games + museum, community manifest, legacy names, duplicate priority, path validation, no auto execution, registry import and non-writing migration plans');
class El{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.classList={toggle(){}};this.events={}}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[]}setAttribute(){}scrollIntoView(){}}
const ids={},doc={getElementById:k=>ids[k]??=new El(),createElement:tag=>new El(tag),addEventListener(){}};
const page=read('System/v2-page.html').replace('__V2_BOOT__',JSON.stringify({games:games.map(V2.publicGame),scripts:s.map(x=>x.name),last:null,queuedLaunch:null,warnings:[]}));
const box=vm.createContext({document:doc,window:{},console});vm.runInContext(page.match(/<script>([\s\S]*?)<\/script>/)[1],box);
assert.equal(ids.games.children.length,15);ids.games.children[0].onclick({preventDefault(){}});let a=JSON.parse(box.window.takeAction());assert.equal(a.type,'launchAfterClose');assert.equal(box.window.takeAction(),'');box.window.receive({games:games.map(V2.publicGame),scripts:[],last:null,queuedLaunch:a.script,warnings:[]},'launchAfterClose','');assert.match(ids.status.textContent,/Tap Done/);
const gameModels=games.map(g=>V2.publicGame(g,{favorites:['cart:rift-hopper'],trust:{}}));
box.window.receive({games:gameModels,scripts:[],last:'cart:rift-hopper',queuedLaunch:null,warnings:[]},'cancelLaunch','');
assert.match(ids.resume.textContent,/Rift Hopper/);ids.resume.onclick();assert.equal(JSON.parse(box.window.takeAction()).script,'cart:rift-hopper');
box.window.receive({games:gameModels,scripts:[],last:'cart:rift-hopper',queuedLaunch:null,warnings:[]},'cancelLaunch','');
ids.favorite.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'favorite');
box.window.receive({games:gameModels,scripts:[],last:'cart:rift-hopper',queuedLaunch:null,warnings:[]},'favorite','');ids.systemOpen.onclick();ids.backup.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'backup');
box.window.receive({games:gameModels,scripts:[],last:'cart:rift-hopper',queuedLaunch:null,warnings:[]},'backup','Backup verified: 1 checkpoint');assert.match(ids.systemStatus.textContent,/Backup verified/);
ids.restore.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'restore');
box.window.receive({games:gameModels,scripts:[],last:'cart:rift-hopper',queuedLaunch:null,warnings:[],store:[]},'restore','');
ids.storeOpen.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'storeRefresh');
const store=[{id:'demo',title:'Demo',version:'1',developer:'Dev',source:'https://raw.githubusercontent.com/a/b/main/catalog.json',state:'install',detail:'Not installed',official:false}];
box.window.receive({games:gameModels,scripts:[],last:null,warnings:[],store,sources:[]},'storeRefresh','');
assert.equal(ids.storeList.children.length,1);ids.storeInstall.onclick();assert.equal(box.window.takeAction(),'');ids.storeInstall.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'storeInstall');
store[0].state='current';store[0].removable=true;box.window.receive({games:gameModels,scripts:[],last:null,warnings:[],store},'storeInstall','Installed');
ids.storeUninstall.onclick();assert.equal(box.window.takeAction(),'');ids.storeUninstall.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'storeUninstall');
console.log('PASS store list, explicit two-tap install and archive actions');
const pad=k=>{const i=['up','down','left','right','a','b','l','r','start','select','menu'].indexOf(k);ids.buttons.children[i].onclick({preventDefault(){}})};
const testRows=[{...store[0],id:'demo',state:'install',removable:false},{...store[0],id:'demo-two',title:'Demo 2',state:'update',removable:true},{...store[0],id:'rift-hopper',title:'Rift Hopper',state:'current',removable:true}];
const modelPad={games:gameModels,scripts:[],last:null,warnings:[],store:testRows,sources:['https://raw.githubusercontent.com/a/b/main/catalog.json']};
box.window.receive(modelPad,'storeUninstall','Archived');pad('b');pad('menu');pad('select');assert.equal(JSON.parse(box.window.takeAction()).type,'storeRefresh');
box.window.receive(modelPad,'storeRefresh','');pad('down');assert.match(ids.storeList.children[1].className,/selected/);pad('a');assert.equal(box.window.takeAction(),'');assert.match(ids.storeInstall.textContent,/Confirm update/);pad('b');assert.equal(box.window.takeAction(),'');assert.match(ids.storeInstall.textContent,/Update/);pad('a');pad('start');assert.equal(JSON.parse(box.window.takeAction()).id,'demo-two');
box.window.receive(modelPad,'storeInstall','Updated');pad('right');pad('a');assert.match(ids.storeUninstall.textContent,/Confirm archive/);pad('a');assert.equal(JSON.parse(box.window.takeAction()).type,'storeUninstall');
box.window.receive(modelPad,'storeUninstall','Archived');pad('down');assert.match(ids.storeInstall.textContent,/Play/);pad('a');assert.equal(JSON.parse(box.window.takeAction()).script,'cart:rift-hopper');
box.window.receive(modelPad,'launchAfterClose','');ids.storeOpen.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'storeRefresh');box.window.receive(modelPad,'storeRefresh','');pad('select');pad('a');assert.equal(box.window.takeAction(),'');pad('a');assert.equal(JSON.parse(box.window.takeAction()).type,'sourceRemove');
box.window.receive(modelPad,'sourceRemove','');pad('b');pad('b');pad('down');pad('a');assert.equal(JSON.parse(box.window.takeAction()).type,'launchAfterClose');
console.log('PASS Squirtle skin D-pad navigation, action cycling, confirmation cancellation, archive, play, source removal and library return');
box.window.receive({...modelPad,queuedLaunch:null,migration:[]},'cancelLaunch','');ids.systemOpen.onclick();ids.migrationOpen.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'migrationScan');
const migration=[{key:'source:x:pool.js',kind:'source',title:'Pocket Pool',file:'pool.js',label:'On My iPhone',detail:'Ready to copy',canCopy:true,widget:true},{key:'source:x:rift.js',kind:'source',title:'Rift Hopper',file:'rift.js',label:'iCloud',detail:'Matching folder',canTest:true,canArchive:false,webStorage:true}];
const mm={...modelPad,queuedLaunch:null,migration};box.window.receive(mm,'migrationScan','');assert.equal(ids.migrationList.children.length,2);pad('a');assert.equal(JSON.parse(box.window.takeAction()).type,'migrationCopy');box.window.receive(mm,'migrationCopy','Copied');pad('down');assert.match(ids.migrationList.children[1].className,/selected/);assert(ids.migrationArchive.disabled);pad('a');assert.equal(JSON.parse(box.window.takeAction()).type,'migrationTest');box.window.receive({...mm,queuedLaunch:'cart:rift-hopper'},'migrationTest','Tap Done');assert(ids.migrationTest.disabled);pad('b');assert.equal(JSON.parse(box.window.takeAction()).type,'cancelLaunch');migration[1].canArchive=true;box.window.receive({...mm,openPage:'migration'},'','');ids.migrationList.children[1].onclick();ids.migrationArchive.onclick();assert.equal(JSON.parse(box.window.takeAction()).type,'migrationArchive');
console.log('PASS migration UI, gamepad, queued folder test and archive gating');
console.log('PASS original handheld UI, embedded model, queued launch, no URL redirect, resume, favorites and backup actions');
(async()=>{globalThis.testHost=[];await V2.hosted('testHost.push(Script.name()); await Promise.resolve(); Script.complete(); testHost.push("returned")','Test');assert.deepEqual(globalThis.testHost,['Test','returned']);delete globalThis.testHost;console.log('PASS async host lifecycle and Script.complete interception (mock only)')})().catch(e=>{console.error(e);process.exitCode=1});
