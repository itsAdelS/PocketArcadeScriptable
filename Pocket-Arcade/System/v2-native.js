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
let firstBoot=false;
function loadRegistry(){const v2=readRegistry(registryPaths,V2.validRegistry);if(v2.record)return {...v2.record,state:V2.upgradeRegistry(v2.record.state)};if(v2.exists)throw Error('V2 registry unreadable; files retained.');firstBoot=true;const v1=readRegistry(v1Paths,s=>s?.version===1&&Array.isArray(s.manual)&&Array.isArray(s.hidden));return {rev:0,state:V2.importV1(v1.record?.state)}}
function saveRegistry(state){const next={rev:record.rev+1,state};local.writeString(registryPaths[next.rev%2],JSON.stringify(next));record=next}
function managers(){const out=[{fm:local,label:'On My iPhone'}];try{out.push({fm:FileManager.iCloud(),label:'iCloud'})}catch(_){}return out}
function arcadeURL(key){return 'scriptable:///run?scriptName='+encodeURIComponent(self)+'&arcadeCart='+encodeURIComponent(key)}
function runURL(name){return 'scriptable:///run?scriptName='+encodeURIComponent(name)}
async function notice(title,message){const a=new Alert();a.title=title;a.message=message;a.addAction('OK');await a.presentAlert()}
let record,problem=null;try{record=loadRegistry()}catch(e){problem=String(e.message||e)}
let firmwareCandidate=null,firmwareState={base:__paBaseVersion,current:Beta.VERSION,rollback:null,preview:true,available:null};
function firmwareRefresh(){firmwareState={...Firmware.summary(local,__paBaseVersion,Beta.VERSION),available:firmwareCandidate?{version:firmwareCandidate.version,bytes:firmwareCandidate.bytes,notes:firmwareCandidate.notes,channel:firmwareCandidate.channel}:null}}
let scripts=[],games=[],warnings=[],folders=[],storeEntries=[],storeRows=[],migrationRows=[],migrationStatus="Scan standalone scripts when ready.",storeStatus="Open the store to check for cartridges.",networkStatus=Beta.prefs(record?.state).offline?"Offline mode":"Not checked",systemInfo=null,diagnosticReport=null;
function refresh(){const m=managers(),d=V2.folderDiscovery(m);folders=d.folders;scripts=V2.discoverStandalone(self,m);games=V2.catalog(d.folders,scripts,record.state,self);warnings=d.warnings}
function snapshot(pending,openPage=null){return {openPage,firmware:firmwareState,settings:Beta.prefs(record.state),networkStatus,systemInfo,diagnosticReport,version:Beta.VERSION,migration:migrationRows.map(Migration.publicRow),migrationStatus,games:games.map(g=>V2.publicGame(g,record.state)),scripts:scripts.map(s=>s.name),last:record.state.last,queuedLaunch:pending?.key||pending?.operation||null,warnings,store:storeRows.map(({id,title,genre,icon,kind,version,developer,official,state,detail,removable,source,hidden,bytes,description})=>({id,title,genre,icon,kind,version,developer,official,state,detail,removable,source,hidden,bytes,description:Beta.description({id,description}),installedVersion:folders.find(g=>g.id===id)?.version||(games.some(g=>g.script==='cart:'+id&&g.mode==='standalone')?'Unknown (standalone)':null)})),storeStatus,sources:sourceList()}}
function sourceList(){return (Array.isArray(record?.state?.sources)?record.state.sources:[]).filter(Store.sourceOK).filter(x=>x!==Store.OFFICIAL&&x!==Store.MAIN&&x!==Store.LARGE&&x!==Store.PREVIEW&&!Store.promotedSource(x,storeEntries)).slice(0,8)}
function storeRefreshRows(){storeRows=Store.find(storeEntries,folders,local).map(e=>({...e,hidden:record.state.hidden.includes('cart:'+e.id)}))}
async function loadStore(){
 const cached=Store.cached(local);let official=cached||Store.parse(STORE_CATALOG,Store.OFFICIAL,true),notes=[],offline=Beta.prefs(record.state).offline;networkStatus=offline?'Offline mode':'Catalog unavailable';
 if(offline)notes.push(cached?'Offline mode · cached catalog':'Offline mode · bundled catalog');else {
  let received=null;for(const url of [Store.LARGE,Store.MAIN,Store.PREVIEW])try{const doc=JSON.parse(await Store.fetchText(url,Store.CATALOG_MAX));official=Store.parse(doc,url,true);received=doc;networkStatus=(url===Store.LARGE||url===Store.MAIN)?'Official catalog reached':'V2.2 preview catalog reached';break}catch(_){}
  if(received){try{Store.remember(local,received)}catch(_){notes.push('Catalog cache unavailable')}}else notes.push(cached?'Offline official catalog (cached)':'Offline official catalog (bundled)');
 }
 const seen=new Set(official.map(e=>e.id)),all=[...official];
 for(const url of offline?[]:sourceList().filter(url=>!Store.promotedSource(url,official)))try{const list=Store.parse(JSON.parse(await Store.fetchText(url,200000)),url);for(const e of list){if(seen.has(e.id)){notes.push('Duplicate '+e.id+' ignored');continue}seen.add(e.id);all.push(e)}}catch(_){notes.push('Unavailable source: '+url.split('/').slice(3,5).join('/'))}
 storeEntries=all;refresh();storeRefreshRows();storeStatus=(notes.length?notes.join(' · '):'Catalog checked · '+all.length+' available')+' · '+storeRows.filter(e=>e.state==='update').length+' different builds';
}
async function storeAction(a){
 if(a.type==='storeRefresh'){await loadStore();return}
 if(a.type==='sourceAdd'||a.type==='sourceRemove'){
  const url=String(a.url||'').trim(),sources=sourceList();if(a.type==='sourceAdd'){if(!Store.sourceOK(url)||url===Store.OFFICIAL||url===Store.MAIN||url===Store.LARGE||url===Store.PREVIEW||Store.promotedSource(url,storeEntries)||sources.includes(url)||sources.length>=8)throw Error('Use a unique raw GitHub catalog JSON URL (max 8).');sources.push(url)}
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
  if(Beta.prefs(record.state).offline)throw Error('Disable offline mode before downloading a cartridge.');
  if(!['install','update'].includes(e.state))throw Error('This cartridge is not eligible for store installation.');
  const expected=e.state==='update'?Store.gitBlob(local.readString(existing.entryPath)).blob:null;
  const code=await Store.fetchText(e.url,V2.CARTRIDGE_MAX);Store.verify(e,code);
  // Recheck discovery after the network wait to avoid replacing a new installation.
  refresh();storeRefreshRows();const current=storeRows.find(x=>x.id===e.id);if(!current||current.state!==e.state)throw Error('Installation changed; refresh the store.');
  Store.install(local,e,code,{expected});delete next.trust[key];next.hidden=next.hidden.filter(x=>x!==key);storeStatus=e.title+' '+(expected?'updated':'installed')+' · approve before first run.';
 }else throw Error('Unknown store action.');
 saveRegistry(next);refresh();storeRefreshRows();
}
function scanMigration(){refresh();migrationRows=Migration.scan(managers(),folders,record.state,self,local)}
function migrationRow(key){return migrationRows.find(r=>r.key===key)}
function noteVerified(g,source){if(!V2.builtins.some(b=>b.id===g.id))return;const previous=record.state.migrationVerified?.[g.id];if(Migration.matches(previous,g,source))return;const next=JSON.parse(JSON.stringify(record.state));next.migrationVerified={...(next.migrationVerified||{}),[g.id]:Migration.verification(g,source)};saveRegistry(next)}
function backupForMigration(){return Backups.create(local)}
function migrationCopy(key){
 scanMigration();const rows=key?migrationRows.filter(r=>r.key===key&&(r.canCopy||r.canChoose)):migrationRows.filter(r=>r.canCopy);
 if(!rows.length)throw Error('No eligible scripts to copy. Existing folders and duplicate copies are protected.');
 const backup=backupForMigration(),results=[];let count=0;
 for(const candidate of rows){try{Migration.copy(local,candidate,folders);count++}catch(e){results.push(candidate.title+': '+String(e.message||e))}}
 scanMigration();migrationStatus=count+' copied; originals retained. '+(backup.count?'Save backup verified ('+backup.count+' files).':'No native checkpoints found.')+(results.length?' '+results.join(' · '):'');return migrationStatus
}
async function migrationAfterClose(request){
 try{
  scanMigration();const row=migrationRow(request.migrationKey);if(!row)throw Error('Script no longer available. Scan again.');
  if(request.operation==='migrationArchive'){
   if(!row.canArchive)throw Error('Test this exact folder build first.');
   const a=new Alert();a.title='Archive '+row.file+'?';a.message='Confirm you tested the folder cartridge and its saved progress. '+(row.same?'The source matches.':'The folder contains a DIFFERENT build. You are choosing that build instead.')+' The original will be stored in Pocket-Arcade/Migration-Archive in '+row.label+'. V1 shortcuts and individual widgets or automations that point to this script can stop working. '+(row.widget?'Widget code detected; keep the original if you use its widget. ':'')+(row.webStorage?'WebView storage detected; verify progress manually before proceeding. ':'')+'Native saves stay in place.';
   a.addAction('Archive original');a.addCancelAction('Keep original');if(await a.presentAlert()!==0){migrationStatus='Canceled · original retained.';return}
   scanMigration();const current=migrationRow(request.migrationKey);if(!current||current.digest!==row.digest||current.folderDigest!==row.folderDigest||!current.canArchive)throw Error('Contents changed; scan again.');
   const backup=backupForMigration();Migration.archive(current,record.state,folders);
   const next=JSON.parse(JSON.stringify(record.state));if(!managers().some(({fm})=>fm.fileExists(fm.joinPath(fm.documentsDirectory(),row.file))))next.manual=next.manual.filter(m=>m.script!==row.file.slice(0,-3));saveRegistry(next);
   migrationStatus='Original archived. '+(backup.count?'Native backup verified.':'Native saves untouched.')+' Restore it here if needed.';
  }else if(request.operation==='migrationRestore'){
   if(!row.canRestore)throw Error('Original filename occupied or archive invalid.');
   const a=new Alert();a.title='Restore '+row.file+'?';a.message='Restores the script into '+row.label+' without replacing an existing file. The archive and all save data remain.';a.addAction('Restore original');a.addCancelAction('Cancel');if(await a.presentAlert()!==0){migrationStatus='Restore canceled.';return}
   scanMigration();const current=migrationRow(request.migrationKey);if(!current||current.digest!==row.digest||!current.canRestore)throw Error('Archive or destination changed.');Migration.restore(current);migrationStatus='Original restored. Archive retained.';
  }
 }catch(e){migrationStatus=String(e.message||e);await notice('Migration stopped',migrationStatus)}finally{scanMigration()}
}
function markLaunch(g){const next=JSON.parse(JSON.stringify(record.state));if(V2.changeRegistry(next,{type:'launch',script:g.script},games,self))saveRegistry(next)}
async function runCartridge(request){
 refresh();const g=games.find(x=>x.script===request.key);if(!g){await notice('Cartridge unavailable','Refresh the library and check the installation.');return true}
 if(Beta.shouldStandalone(record.state,g,scripts,request)){
  if(!g.standalone){await notice('No standalone script','Install the game separately in Scriptable.');return true}
  try{markLaunch(g);Safari.open(runURL(g.standalone));return false}catch(e){await notice('Could not launch',String(e.message||e));return true}
 }
 // Read the specific installed entry and use its exact source fingerprint. No execution until approved.
 try{
  if(!V2.ready(g.fm,g.entryPath)){
   const download=new Alert();download.title='Download cartridge?';download.message='The installed iCloud file must be downloaded before its source can be checked.';download.addAction('Download');download.addCancelAction('Cancel');if(await download.presentAlert()!==0)return true;
   await g.fm.downloadFileFromiCloud(g.entryPath);
  }
  if(!g.fm.fileExists(g.entryPath)||g.fm.isDirectory(g.entryPath)||g.fm.fileSize(g.entryPath)>V2.CARTRIDGE_MAX)throw Error('Missing or oversized cartridge entry.');
  const source=g.fm.readString(g.entryPath),digest=Security.sha256(source);
  if(!V2.matchesTrust(record.state,g,digest)){
   const a=new Alert();a.title='Run '+g.title+'?';a.message='Only run JavaScript from a source you trust. Hosted cartridges have normal Scriptable file access, not a sandbox. '+(record.state.trust?.[g.script]?'The installed code or location has changed; review it before trusting again.':'Approval applies to this exact installed entry; changes require new approval.');a.addAction('Trust this version');a.addAction('Run once');a.addCancelAction('Cancel');const choice=await a.presentAlert();if(choice!==0&&choice!==1)return true;
   if(choice===0){const next=JSON.parse(JSON.stringify(record.state));V2.approve(next,g,digest);saveRegistry(next)}
   else if(record.state.trust?.[g.script]){const next=JSON.parse(JSON.stringify(record.state));delete next.trust[g.script];saveRegistry(next)}
  }
  markLaunch(g);
  await V2.hosted(source,g.title);
  noteVerified(g,source);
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
// No trust dialog is bypassed. Unreadable, changed, unapproved or standalone
// entries return null and use the existing queue + native approval path.
function seamlessSource(request){
 if(!Beta.prefs(record.state).seamless||request.standalone||request.migrationTest)return null;
 refresh();const g=games.find(x=>x.script===request.key);
 if(!g||g.mode!=='folder'||Beta.shouldStandalone(record.state,g,scripts,request))return null;
 try{
  const ready=V2.ready(g.fm,g.entryPath)&&g.fm.fileExists(g.entryPath)&&!g.fm.isDirectory(g.entryPath)&&g.fm.fileSize(g.entryPath)<=V2.CARTRIDGE_MAX;
  if(!ready)return null;
  const source=g.fm.readString(g.entryPath),digest=Security.sha256(source);
  return Seamless.trustedCandidate({enabled:true,state:record.state,game:g,standalone:false,ready,source,digest,matches:V2.matchesTrust})?{g,source,digest}:null;
 }catch(_){return null}
}
async function showLibrary(openPage=null,showBoot=false){
 let pending=null,closed=false,busy=false,timer=null,path=null,inFlight=null,activeRuntime=null,blocked=false,libraryVisible=true;
 const view=new WebView();
 async function loadLibrary(page=null,openStatus='',boot=false){
  const encoded=JSON.stringify({...snapshot(null,page),openStatus,showBoot:boot}).replace(/</g,'\\u003c'),html=PAGE.replace('__V2_BOOT_COVER__',()=>boot?'':'hidden').replace('__V2_BOOT__',()=>encoded);
  try{if(!path)path=local.joinPath(local.temporaryDirectory(),'pocket-arcade-v2-'+Date.now()+'.html');local.writeString(path,html);await view.loadFile(path)}
  catch(_){await view.loadHTML(html)}
  libraryVisible=true;
 }
 try{
  await loadLibrary(openPage,'',showBoot);
  const presentedAt=Date.now(),presenting=view.present(true);
  const poll=async()=>{
   if(closed||busy||blocked||Beta.prefs(record.state).seamless&&Date.now()-presentedAt<Seamless.OPEN_MS)return;busy=true;
   let action,error='',feedback='';
   try{
    const raw=await view.evaluateJavaScript('window.takeAction()',false);if(closed)return;__paAcknowledge();if(!raw)return;
    action=JSON.parse(String(raw));
    if(action.type==='firmwareOpen'){pending=null;firmwareRefresh()}
    else if(action.type==='firmwareCheck'){pending=null;firmwareCandidate=null;firmwareRefresh();if(Beta.prefs(record.state).offline)throw Error('Offline mode: firmware check disabled.');firmwareCandidate=await Firmware.check(action.channel,Beta.VERSION);firmwareRefresh();feedback=firmwareCandidate?'Firmware '+firmwareCandidate.version+' is available.':'Already up to date on this channel.'}
    else if(action.type==='firmwareInstall'){pending=null;if(Beta.prefs(record.state).offline)throw Error('Turn Offline mode off to install firmware.');if(!firmwareCandidate)throw Error('Check for firmware updates first.');pending={operation:'firmwareInstall',meta:firmwareCandidate};feedback='Tap Done to review and install firmware '+firmwareCandidate.version+'.'}
    else if(action.type==='firmwareRollback'){pending=null;firmwareRefresh();if(!firmwareState.rollback)throw Error('No downloaded firmware to roll back.');pending={operation:'firmwareRollback',version:firmwareState.rollback};feedback='Tap Done to review rollback to '+firmwareState.rollback+'.'}
    else if(action.type==='refresh'){pending=null;refresh()}
    else if(action.type==='systemInspect'){pending=null;refresh();systemInfo=Beta.inspect(local,folders,games)}
    else if(action.type==='diagnostics'){pending=null;refresh();diagnosticReport=Beta.diagnostics({state:record.state,games,folders,warnings,networkStatus,sourceCount:sourceList().length});feedback='Report ready. Review before sharing.'}
    else if(action.type==='diagnosticsCopy'){pending=null;if(!diagnosticReport)throw Error('Generate a report first.');Pasteboard.copyString(diagnosticReport);feedback='Report copied to clipboard.'}
    else if(action.type==='settings'){pending=null;const next=JSON.parse(JSON.stringify(record.state));if(!Beta.settings(next,action.patch))throw Error('Invalid settings.');saveRegistry(next);if(Beta.prefs(next).offline)networkStatus='Offline mode';else if(networkStatus==='Offline mode')networkStatus='Not checked';feedback='Settings saved.'}
    else if(action.type==='onboard'){pending=null;const next=JSON.parse(JSON.stringify(record.state));next.onboarded=true;saveRegistry(next);firstBoot=false;feedback='Setup complete.'}
    else if(action.type==='cancelLaunch')pending=null;
    else if(action.type==='backup'){pending=null;const b=Backups.create(local);feedback=b.count?'Backup verified: '+b.count+' checkpoint files.':'No local save files to back up.'}
    else if(action.type==='restore'){pending={operation:'restore'}}
    else if(action.type==='migrationScan'){pending=null;scanMigration();migrationStatus=migrationRows.length+' scripts / archives found. No files changed.';feedback=migrationStatus}
    else if(action.type==='migrationCopy'||action.type==='migrationCopyAll'){pending=null;feedback=migrationCopy(action.type==='migrationCopy'?action.key:null)}
    else if(['migrationTest','migrationArchive','migrationRestore'].includes(action.type)){
     pending=null;scanMigration();const row=migrationRow(action.key);if(!row)throw Error('Scan the migration list first.');
     if(action.type==='migrationTest'&&row.canTest)pending={key:'cart:'+row.id,standalone:false,migrationTest:true};
     else if(action.type==='migrationArchive'&&row.canArchive||action.type==='migrationRestore'&&row.canRestore)pending={operation:action.type,migrationKey:row.key};
     else throw Error('That migration action is not available.');feedback='Tap Done to continue. No files changed yet.';
    }
    else if(['storeRefresh','storeInstall','storeUninstall','storeReveal','sourceAdd','sourceRemove'].includes(action.type)){pending=null;await storeAction(action);feedback=storeStatus}
    else if(action.type==='launchAfterClose'||action.type==='standalone'){
     const g=games.find(x=>x.script===action.script);
     if(!g||action.type==='standalone'&&!g.standalone)error='Cartridge unavailable.';
     else{
      const request={key:g.script,standalone:action.type==='standalone'},candidate=seamlessSource(request);
      if(!candidate)pending=request;
      else{
       pending=null;markLaunch(candidate.g);libraryVisible=false;
       activeRuntime=Seamless.create({view,source:candidate.source,title:candidate.g.title,entryPath:candidate.g.entryPath,fm:candidate.g.fm,NativeTimer:Timer,importer:typeof importModule==='function'?importModule:null});
       const result=await activeRuntime.run();activeRuntime=null;
       if(closed||result.closed)return;
       if(!result.reusable){blocked=true;console.log('Seamless runtime could not drain. Close using Scriptable Done.');return}
       if(result.reason==='return'||result.reason==='finished')noteVerified(candidate.g,candidate.source);
       feedback=result.error?'Seamless launch stopped: '+result.error+' · Turn Seamless off to use classic launch.':'Returned to library · cartridge save drain finished.';
       refresh();await loadLibrary(null,feedback);
       // The fresh page already contains the complete snapshot. Do not send an
       // extra native evaluation immediately after navigating the shared view.
       action=null;
      }
     }
    }else{
     const next=JSON.parse(JSON.stringify(record.state));
     if(!V2.changeRegistry(next,action,games,self))error='That action is not available.';
     else{saveRegistry(next);pending=null;refresh()}
    }
   }catch(e){error=String(e.message||e);if(!libraryVisible){blocked=true;console.log('Seamless runtime stopped: '+error)}}
   finally{try{if(!closed&&!blocked&&libraryVisible&&action)await view.evaluateJavaScript('window.receive('+JSON.stringify(snapshot(pending))+','+JSON.stringify(action.type)+','+JSON.stringify(error||feedback)+')',false)}catch(_){}busy=false}
  };
  timer=Timer.schedule(250,true,()=>{if(!busy)inFlight=poll()});
  try{await presenting}finally{closed=true;if(timer)timer.invalidate();if(activeRuntime)activeRuntime.stop();if(inFlight)await inFlight}
 }finally{closed=true;if(timer)timer.invalidate();if(activeRuntime)activeRuntime.stop();if(path)try{if(local.fileExists(path))local.remove(path)}catch(_){}}
 return pending;
}
if(!problem)refresh();
if(config.runsInWidget){Script.setWidget(makeWidget(games,problem));if(!problem)__paAcknowledge();Script.complete()}
else if(problem){await notice('Pocket Arcade V2',problem);Script.complete()}
else{
 try{
  const requested=typeof args!=='undefined'&&args.queryParameters?.arcadeCart;
  let keep=true;if(requested&&games.some(g=>g.script===requested))keep=await runCartridge({key:requested,standalone:false});
  let openPage=firstBoot&&!requested?'welcome':null,showBoot=!requested;while(keep){refresh();if(openPage==='migration')scanMigration();const request=await showLibrary(openPage,showBoot);showBoot=false;openPage=null;if(!request)break;if(request.operation==='firmwareInstall'||request.operation==='firmwareRollback'){
   const updating=request.operation==='firmwareInstall',a=new Alert();a.title=updating?'Install firmware '+request.meta.version+'?':'Roll back to '+request.version+'?';
   a.message=updating?(request.meta.channel==='preview'?'PREVIEW BUILD: for testing, not a stable release. ':'')+'Download this verified official build from the Pocket Arcade repository. Your root script, games and saves remain untouched. Reopen Arcade afterward to activate it.':'Use the previous verified firmware or the embedded recovery version. Games and saves will not be changed.';
   a.addAction(updating?'Install update':'Roll back');a.addCancelAction('Cancel');
   if(await a.presentAlert()!==0){openPage='firmware';continue}
   try{const v=updating?await Firmware.install(local,request.meta,Beta.VERSION,__paBaseVersion):Firmware.rollback(local,__paBaseVersion,Beta.VERSION);await notice('Firmware '+v+' ready','Close and reopen the same Pocket Arcade script. No copy/paste required.');break}catch(e){await notice('Firmware operation stopped',String(e.message||e));openPage='firmware';continue}
  }if(request.operation==='restore'){await restoreBackup();continue}if(['migrationArchive','migrationRestore'].includes(request.operation)){await migrationAfterClose(request);openPage='migration';continue}keep=await runCartridge(request);if(request.migrationTest){migrationStatus='Folder test ended. Confirm your saved progress before archiving.';openPage='migration'}}
 }catch(e){await notice('Pocket Arcade V2',String(e.message||e))}
 Script.complete()
}
