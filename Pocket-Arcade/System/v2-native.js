function readPocketDepths(){
 const records=[];for(let n=0;n<2;n++)try{const p=local.joinPath(local.documentsDirectory(),'pocket-depths-v1-'+n+'.json');if(local.fileExists(p)){const x=JSON.parse(local.readString(p));if(x&&x.state&&Number.isFinite(x.rev))records.push(x)}}catch(_){}
 records.sort((a,b)=>b.rev-a.rev);const r=records[0]&&records[0].state.run;return r?'Floor '+r.floor+' · '+r.hp+'/'+r.maxHP+' HP':'New adventure';
}
function iconImage(icon,scale=3){
 const d=new DrawContext();d.size=new Size(28*scale,28*scale);d.opaque=false;d.respectScreenScale=false;
 const rect=(x,y,w,h,c)=>{d.setFillColor(new Color(c));d.fillRect(new Rect(x*scale,y*scale,w*scale,h*scale))};
 const light='#cfe3df',ink='#253a3f',green='#a5c89a',amber='#d8b77e';
 rect(2,2,24,24,'#20393d');
 if(icon==='dungeon'){rect(5,10,18,15,'#758c85');rect(8,6,12,4,'#758c85');rect(11,3,6,3,'#758c85');rect(10,11,8,14,ink);rect(12,15,3,6,amber);rect(10,22,8,3,amber)}
 else if(icon==='runner'){rect(8,4,12,10,green);rect(10,6,8,4,ink);rect(15,7,2,2,green);rect(10,15,8,6,green);rect(6,16,4,4,green);rect(18,17,4,4,green);rect(10,22,3,3,green);rect(16,22,3,3,green)}
 else if(icon==='space'){rect(12,3,4,4,light);rect(10,7,8,12,light);rect(7,14,3,6,amber);rect(18,14,3,6,amber);rect(12,10,4,4,ink);rect(12,21,4,4,amber)}
 else if(icon==='puzzle'){for(let y=0;y<3;y++)for(let x=0;x<3;x++)rect(5+x*6,5+y*6,5,5,(x+y)%2?green:light)}
 else if(icon==='pet'){rect(7,7,14,15,green);rect(5,4,6,5,green);rect(17,4,6,5,green);rect(10,11,2,3,ink);rect(17,11,2,3,ink);rect(12,17,4,2,ink)}
 else {rect(4,8,20,14,light);rect(6,12,8,3,ink);rect(9,9,3,9,ink);rect(18,11,3,3,amber);rect(21,15,2,2,amber)}
 return d.getImage();
}
function text(stack,s,size=12,color='#dce8df',bold=false){const t=stack.addText(String(s));t.font=bold?Font.boldSystemFont(size):Font.mediumSystemFont(size);t.textColor=new Color(color);t.lineLimit=1;t.minimumScaleFactor=.65;return t}
function card(stack,g,small=false){
 const tile=stack.addStack();tile.backgroundColor=new Color('#20393d');tile.cornerRadius=9;tile.setPadding(8,8,8,8);tile.url=arcadeURL(g.script);tile.centerAlignContent();
 const image=tile.addImage(iconImage(g.icon));image.imageSize=new Size(small?29:38,small?29:38);tile.addSpacer(7);
 const info=tile.addStack();info.layoutVertically();text(info,g.title,small?12:14,'#dfead9',true);
 const detail=g.icon==='dungeon'&&g.script==='cart:pocket-depths'?readPocketDepths():g.genre;
 text(info,detail,small?9:11,'#abc2b7');tile.addSpacer();return tile;
}
function makeWidget(games,problem){
 const w=new ListWidget();w.backgroundColor=new Color('#172b31');w.setPadding(12,12,12,12);w.url=URLScheme.forRunningScript();
 const f=config.widgetFamily;games=V2.widgetOrder(games,record?.state||{});
 if(problem){text(w,'POCKET ARCADE',13,'#d0e9e3',true);w.addSpacer();text(w,'Library needs attention',12,'#e7b684');return w}
 if(f==='small'||String(f).startsWith('accessory')){
   w.addSpacer();const im=w.addImage(iconImage('game'));im.imageSize=new Size(58,58);im.centerAlignImage();w.addSpacer(8);
   text(w,'POCKET ARCADE',13,'#d0e9e3',true).centerAlignText();w.addSpacer(4);text(w,games.filter(g=>g.kind!=='museum').length+' cartridges',11,'#9fbbb6').centerAlignText();w.addSpacer();return w;
 }
 const h=w.addStack();text(h,'POCKET ARCADE',14,'#d0e9e3',true);h.addSpacer();text(h,games.filter(g=>g.kind!=='museum').length+' games',11,'#9fbbb6');
 w.addSpacer(8);
 if(!games.length){w.addSpacer();text(w,'Tap to add a cartridge',13,'#d0e9e3',true);w.addSpacer();return w}
 if(f==='medium'){
   const row=w.addStack();row.spacing=7;
   for(const g of games.slice(0,2)){const col=row.addStack();col.layoutVertically();col.backgroundColor=new Color('#20393d');col.cornerRadius=8;col.setPadding(8,8,8,8);col.url=arcadeURL(g.script);const im=col.addImage(iconImage(g.icon));im.imageSize=new Size(29,29);im.centerAlignImage();col.addSpacer(4);text(col,g.title,11,'#dfead9',true).centerAlignText();}
   row.addSpacer();w.addSpacer();const open=w.addStack();open.url=URLScheme.forRunningScript();text(open,'OPEN LIBRARY  ›',10,'#abc2b7',true);return w;
 }
 for(const g of games.slice(0,4)){card(w,g,true);w.addSpacer(6)}
 w.addSpacer();const open=w.addStack();open.url=URLScheme.forRunningScript();open.addSpacer();text(open,'OPEN GAME LIBRARY  ›',12,'#d0e9e3',true);open.addSpacer();return w;
}
const self=Script.name(),local=FileManager.local();
const registryPaths=[0,1].map(i=>local.joinPath(local.documentsDirectory(),'pocket-arcade-registry-v2-'+i+'.json'));
const v1Paths=[0,1].map(i=>local.joinPath(local.documentsDirectory(),'pocket-arcade-registry-v1-'+i+'.json'));
function readRegistry(paths,validate){let exists=false,records=[];for(const p of paths)try{if(local.fileExists(p)){exists=true;const r=JSON.parse(local.readString(p));if(Number.isSafeInteger(r.rev)&&r.rev>=0&&validate(r.state))records.push(r)}}catch(_){}records.sort((a,b)=>b.rev-a.rev);return {record:records[0],exists}}
function loadRegistry(){const v2=readRegistry(registryPaths,V2.validRegistry);if(v2.record)return {...v2.record,state:V2.upgradeRegistry(v2.record.state)};if(v2.exists)throw Error('V2 registry unreadable; files retained.');const v1=readRegistry(v1Paths,s=>s?.version===1&&Array.isArray(s.manual)&&Array.isArray(s.hidden));return {rev:0,state:V2.importV1(v1.record?.state)}}
function saveRegistry(state){const next={rev:record.rev+1,state};local.writeString(registryPaths[next.rev%2],JSON.stringify(next));record=next}
function managers(){const out=[{fm:local,label:'On My iPhone'}];try{out.push({fm:FileManager.iCloud(),label:'iCloud'})}catch(_){}return out}
function arcadeURL(key){return 'scriptable:///run?scriptName='+encodeURIComponent(self)+'&arcadeCart='+encodeURIComponent(key)}
function runURL(name){return 'scriptable:///run?scriptName='+encodeURIComponent(name)}
async function notice(title,message){const a=new Alert();a.title=title;a.message=message;a.addAction('OK');await a.presentAlert()}
let record,problem=null;try{record=loadRegistry()}catch(e){problem=String(e.message||e)}
let scripts=[],games=[],warnings=[],folders=[],storeEntries=[],storeRows=[],storeStatus="Open the store to check for cartridges.";
function refresh(){const m=managers(),d=V2.folderDiscovery(m);folders=d.folders;scripts=V2.discoverStandalone(self,m);games=V2.catalog(d.folders,scripts,record.state,self);warnings=d.warnings}
function snapshot(pending){return {games:games.map(g=>V2.publicGame(g,record.state)),scripts:scripts.map(s=>s.name),last:record.state.last,queuedLaunch:pending?.key||pending?.operation||null,warnings,store:storeRows.map(({id,title,genre,icon,kind,version,developer,official,state,detail,removable,source,hidden})=>({id,title,genre,icon,kind,version,developer,official,state,detail,removable,source,hidden})),storeStatus,sources:sourceList()}}
function sourceList(){return (Array.isArray(record?.state?.sources)?record.state.sources:[]).filter(Store.sourceOK).filter(x=>x!==Store.OFFICIAL&&x!==Store.MAIN).slice(0,8)}
function storeRefreshRows(){storeRows=Store.find(storeEntries,folders,local).map(e=>({...e,hidden:record.state.hidden.includes('cart:'+e.id)}))}
async function loadStore(){
 let official=Store.parse(STORE_CATALOG,Store.OFFICIAL,true),notes=[];
 try{official=Store.parse(JSON.parse(await Store.fetchText(Store.OFFICIAL,200000)),Store.OFFICIAL,true)}
 catch(_){try{official=Store.parse(JSON.parse(await Store.fetchText(Store.MAIN,200000)),Store.MAIN,true)}catch(_){notes.push('Offline official catalog (bundled)')}}
 const seen=new Set(official.map(e=>e.id)),all=[...official];
 for(const url of sourceList())try{const list=Store.parse(JSON.parse(await Store.fetchText(url,200000)),url);for(const e of list){if(seen.has(e.id)){notes.push('Duplicate '+e.id+' ignored');continue}seen.add(e.id);all.push(e)}}catch(_){notes.push('Unavailable source: '+url.split('/').slice(3,5).join('/'))}
 storeEntries=all;refresh();storeRefreshRows();storeStatus=notes.length?notes.join(' · '):'Catalog checked · '+all.length+' available';
}
async function storeAction(a){
 if(a.type==='storeRefresh'){await loadStore();return}
 if(a.type==='sourceAdd'||a.type==='sourceRemove'){
  const url=String(a.url||'').trim(),sources=sourceList();if(a.type==='sourceAdd'){if(!Store.sourceOK(url)||url===Store.OFFICIAL||url===Store.MAIN||sources.includes(url)||sources.length>=8)throw Error('Use a unique raw GitHub catalog JSON URL (max 8).');sources.push(url)}
  else if(!sources.includes(url))throw Error('Source not registered.');
  const next=JSON.parse(JSON.stringify(record.state));next.sources=sources.filter(x=>a.type!=='sourceRemove'||x!==url);saveRegistry(next);await loadStore();return
 }
 refresh();storeRefreshRows();const e=storeRows.find(x=>x.id===a.id);if(!e)throw Error('Refresh the store first.');
 const existing=folders.find(x=>x.id===e.id);const next=JSON.parse(JSON.stringify(record.state)),key='cart:'+e.id;
 if(a.type==='storeReveal'){if(!e.hidden||!existing)throw Error('No hidden cartridge to show.');next.hidden=next.hidden.filter(x=>x!==key);storeStatus=e.title+' restored to library.';}else if(a.type==='storeUninstall'){
  if(!e.removable)throw Error('Only store-managed cartridges can be removed.');
  Store.uninstall(local,e);delete next.trust[key];if(next.last===key)next.last=null;
  storeStatus=e.title+' archived. Native saves retained.';
 }else if(a.type==='storeInstall'){
  if(!['install','update'].includes(e.state))throw Error('This cartridge is not eligible for store installation.');
  const expected=e.state==='update'?Store.gitBlob(local.readString(existing.entryPath)).blob:null;
  const code=await Store.fetchText(e.url,5*1024*1024);Store.verify(e,code);
  // Recheck discovery after the network wait to avoid replacing a new installation.
  refresh();storeRefreshRows();const current=storeRows.find(x=>x.id===e.id);if(!current||current.state!==e.state)throw Error('Installation changed; refresh the store.');
  Store.install(local,e,code,{expected});delete next.trust[key];next.hidden=next.hidden.filter(x=>x!==key);storeStatus=e.title+' '+(expected?'updated':'installed')+' · approve before first run.';
 }else throw Error('Unknown store action.');
 saveRegistry(next);refresh();storeRefreshRows();
}
function markLaunch(g){const next=JSON.parse(JSON.stringify(record.state));if(V2.changeRegistry(next,{type:'launch',script:g.script},games,self))saveRegistry(next)}
async function runCartridge(request){
 refresh();const g=games.find(x=>x.script===request.key);if(!g){await notice('Cartridge unavailable','Refresh the library and check the installation.');return true}
 if(request.standalone||g.mode==='standalone'){
  if(!g.standalone){await notice('No standalone script','Install the game separately in Scriptable.');return true}
  try{markLaunch(g);Safari.open(runURL(g.standalone));return false}catch(e){await notice('Could not launch',String(e.message||e));return true}
 }
 // Read the specific installed entry and use its exact source fingerprint. No execution until approved.
 try{
  if(!V2.ready(g.fm,g.entryPath)){
   const download=new Alert();download.title='Download cartridge?';download.message='The installed iCloud file must be downloaded before its source can be checked.';download.addAction('Download');download.addCancelAction('Cancel');if(await download.presentAlert()!==0)return true;
   await g.fm.downloadFileFromiCloud(g.entryPath);
  }
  if(!g.fm.fileExists(g.entryPath)||g.fm.isDirectory(g.entryPath)||g.fm.fileSize(g.entryPath)>5*1024*1024)throw Error('Missing or oversized cartridge entry.');
  const source=g.fm.readString(g.entryPath),digest=Security.sha256(source);
  if(!V2.matchesTrust(record.state,g,digest)){
   const a=new Alert();a.title='Run '+g.title+'?';a.message='Only run JavaScript from a source you trust. Hosted cartridges have normal Scriptable file access, not a sandbox. '+(record.state.trust?.[g.script]?'The installed code or location has changed; review it before trusting again.':'Approval applies to this exact installed entry; changes require new approval.');a.addAction('Trust this version');a.addAction('Run once');a.addCancelAction('Cancel');const choice=await a.presentAlert();if(choice!==0&&choice!==1)return true;
   if(choice===0){const next=JSON.parse(JSON.stringify(record.state));V2.approve(next,g,digest);saveRegistry(next)}
   else if(record.state.trust?.[g.script]){const next=JSON.parse(JSON.stringify(record.state));delete next.trust[g.script];saveRegistry(next)}
  }
  markLaunch(g);
  await V2.hosted(source,g.title);
 }catch(e){await notice('Cartridge could not run',String(e.message||e)+'\n\nIf installed as a separate script, try Run standalone. Existing saves were not migrated.')}
 return true;
}
async function restoreBackup(){
 try{
  const names=Backups.list(local).slice(0,8);if(!names.length){await notice('No backups','Create a backup from the System menu first.');return}
  const a=new Alert();a.title='Restore missing saves';a.message='Choose a snapshot. Existing save pairs will never be replaced.';for(const n of names)a.addAction(n.replace('pocket-arcade-','').replace('.json',''));a.addCancelAction('Cancel');const i=await a.presentAlert();if(i<0||i>=names.length)return;
  const b=Backups.read(local,names[i]),eligible=Backups.candidates(local,b);
  if(!eligible.length){await notice('Nothing to restore','All eligible cartridges already have saves, or the snapshot has no valid checkpoint. Existing data is unchanged.');return}
  const confirm=new Alert();confirm.title='Restore '+eligible.length+' missing checkpoint(s)?';confirm.message='Only cartridges with neither local save slot present are eligible. No current save will be overwritten.';confirm.addAction('Restore missing saves');confirm.addCancelAction('Cancel');if(await confirm.presentAlert()!==0)return;
  const done=Backups.restoreMissing(local,b);await notice('Restore complete',done.length+' missing checkpoints restored. Existing data retained.');
 }catch(e){await notice('Restore stopped',String(e.message||e))}
}
async function showLibrary(){
 let pending=null,closed=false,busy=false,timer=null,path=null,inFlight=null;
 const view=new WebView();
 const encoded=JSON.stringify(snapshot(null)).replace(/</g,'\\u003c');
 const html=PAGE.replace('__V2_BOOT__',()=>encoded);
 try{
  try{path=local.joinPath(local.temporaryDirectory(),'pocket-arcade-v2-'+Date.now()+'.html');local.writeString(path,html);await view.loadFile(path)}
  catch(_){await view.loadHTML(html)}
  const presenting=view.present(true);
  const poll=async()=>{
   if(closed||busy)return;busy=true;
   let action,error='',feedback='';
   try{
    const raw=await view.evaluateJavaScript('window.takeAction()',false);if(closed||!raw)return;
    action=JSON.parse(String(raw));
    if(action.type==='refresh'){pending=null;refresh()}
    else if(action.type==='cancelLaunch')pending=null;
    else if(action.type==='backup'){pending=null;const b=Backups.create(local);feedback=b.count?'Backup verified: '+b.count+' checkpoint files.':'No local save files to back up.'}
    else if(action.type==='restore'){pending={operation:'restore'}}
    else if(['storeRefresh','storeInstall','storeUninstall','storeReveal','sourceAdd','sourceRemove'].includes(action.type)){pending=null;await storeAction(action);feedback=storeStatus}
    else if(action.type==='launchAfterClose'||action.type==='standalone'){
     const g=games.find(x=>x.script===action.script);
     if(!g||action.type==='standalone'&&!g.standalone)error='Cartridge unavailable.';
     else pending={key:g.script,standalone:action.type==='standalone'};
    }else{
     const next=JSON.parse(JSON.stringify(record.state));
     if(!V2.changeRegistry(next,action,games,self))error='That action is not available.';
     else{saveRegistry(next);pending=null;refresh()}
    }
   }catch(e){error=String(e.message||e)}
   finally{try{if(!closed&&action)await view.evaluateJavaScript('window.receive('+JSON.stringify(snapshot(pending))+','+JSON.stringify(action.type)+','+JSON.stringify(error||feedback)+')',false)}catch(_){}busy=false}
  };
  timer=Timer.schedule(250,true,()=>{if(!busy)inFlight=poll()});
  try{await presenting}finally{closed=true;if(timer)timer.invalidate();if(inFlight)await inFlight}
 }finally{closed=true;if(timer)timer.invalidate();if(path)try{if(local.fileExists(path))local.remove(path)}catch(_){}}
 return pending;
}
if(!problem)refresh();
if(config.runsInWidget){Script.setWidget(makeWidget(games,problem));Script.complete()}
else if(problem){await notice('Pocket Arcade V2',problem);Script.complete()}
else{
 try{
  const requested=typeof args!=='undefined'&&args.queryParameters?.arcadeCart;
  let keep=true;if(requested&&games.some(g=>g.script===requested))keep=await runCartridge({key:requested,standalone:false});
  while(keep){refresh();const request=await showLibrary();if(!request)break;if(request.operation==='restore'){await restoreBackup();continue}keep=await runCartridge(request)}
 }catch(e){await notice('Pocket Arcade V2',String(e.message||e))}
 Script.complete()
}
