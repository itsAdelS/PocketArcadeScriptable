// Beta-only presentation/preferences. Existing registry and save formats are unchanged.
const Beta=(()=>{
const VERSION='2.3.0-alpha.2';
const descriptions={
 'rift-hopper':'Leap past hazards and chase your best distance.',
 'pocket-depths':'Roll dice, navigate dungeon floors and survive encounters.',
 'star-drift':'Pilot through space in a retro arcade shooter.',
 'pocket-angler':'Cast, reel and collect fish while upgrading your gear.',
 'pocket-pursuit':'Race through an isometric driving challenge.',
 'pocket-grimoire':'Build your deck and battle in a quick card-based arena.',
 'pocket-beat':'Hit timed notes and chase a high score.',
 'pocket-pinball':'Keep the ball in play across retro pinball tables.',
 'pocket-abyss':'Explore the depths in an underwater adventure.',
 'dead-signal':'Survive waves of enemies in a twin-stick shooter.',
 'pocket-pool':'Play 8-ball against a friend or computer opponent.',
 'pocket-chess':'Play 3D chess against a friend or computer opponent.',
 'pocket-solitaire':'Play Klondike and Spider solitaire, including daily deals.',
 'pocket-casino':'Play Blackjack, Roulette and Slots with virtual credits only.',
 'pocket-kaiju':'Grow, mutate and conquer six districts as three kaiju.',
 'pocket-forge':'Forge equipment, fulfill commissions and build your collection.',
 'pocket-museum':'Explore your arcade collection and achievements.'
};
const sortOptions=['favorites','az','za','genre','recent'], launchOptions=['folder','standalone'];
function prefs(s){const p=s?.settings||{};return {sort:sortOptions.includes(p.sort)?p.sort:'favorites',launch:launchOptions.includes(p.launch)?p.launch:'folder',offline:p.offline===true,seamless:p.seamless===true}}
function settings(state,patch){const p=prefs(state);if(!patch||typeof patch!=='object'||Array.isArray(patch))return false;const keys=Object.keys(patch);if(!keys.length||keys.some(k=>!['sort','launch','offline','seamless'].includes(k)))return false;
 if('sort'in patch&&!sortOptions.includes(patch.sort)||'launch'in patch&&!launchOptions.includes(patch.launch)||'offline'in patch&&typeof patch.offline!=='boolean'||'seamless'in patch&&typeof patch.seamless!=='boolean')return false;
 state.settings={...p,...patch};return true}
function shouldStandalone(state,g,scripts,request={}){
 return !request.migrationTest&&(request.standalone===true||g.mode==='standalone'||prefs(state).launch==='standalone'&&!!g.standalone&&scripts.some(s=>s.name===g.standalone));
}
function description(g){return typeof g?.description==='string'&&g.description.trim()?g.description.trim().slice(0,180):descriptions[g?.id]||'Community cartridge'}
function safeSize(fm,p){try{if(!fm.fileExists(p)||fm.isDirectory(p)||!V2.ready(fm,p))return null;const n=fm.fileSize(p);return Number.isSafeInteger(n)&&n>=0?n:null}catch(_){return null}}
function inspect(local,folders,games){
 let bytes=0,available=0;for(const g of folders){const n=safeSize(g.fm,g.entryPath);if(n!==null){bytes+=n;available++}}
 const saves=V2.builtins.map(g=>{const slots=V2.legacyPaths(local,g.id).map(p=>safeSize(local,p));return {id:g.id,title:g.title,count:slots.filter(n=>n!==null).length,bytes:slots.reduce((n,x)=>n+(x||0),0)}});
 try{for(const id of Backups.dynamicIds(local)){const g=folders.find(f=>f.id===id),slots=Backups.slots(id).map(f=>safeSize(local,local.joinPath(local.documentsDirectory(),f)));saves.push({id,title:g?.title||id,count:slots.filter(n=>n!==null).length,bytes:slots.reduce((n,x)=>n+(x||0),0)})}}catch(_){}
 let backups=0;try{backups=Backups.list(local).length}catch(_){}
 return {version:VERSION,games:games.filter(g=>g.kind==='game').length,museum:games.some(g=>g.kind==='museum'),folders:folders.length,available,bytes,backups,saves};
}
// Privacy allowlist: do not serialize raw paths, arbitrary errors, source URLs,
// script names, trust hashes, device identifiers, save contents, or community metadata.
function diagnostics({state,games,folders,warnings,networkStatus,sourceCount}){
 const p=prefs(state),status=['Not checked','Offline mode','Catalog unavailable','Official catalog reached'].includes(networkStatus)?networkStatus:'Not checked';
 const lines=['Pocket Arcade diagnostic report','Firmware: '+VERSION,'Cartridge schema: 1','Launch preference: '+p.launch,'Offline mode: '+(p.offline?'on':'off'),'Seamless runtime: '+(p.seamless?'experimental':'off'),'Catalog: '+status,'Community source count: '+(Number.isSafeInteger(sourceCount)&&sourceCount>=0?sourceCount:0),'','Official cartridges:'];
 const version=v=>typeof v==='string'&&/^(?:legacy|migrated|Unspecified|v?\d{1,4}(?:\.\d{1,4}){0,3}(?:-(?:alpha|beta|rc)(?:\.\d{1,4})?)?)$/i.test(v)?v:'unknown';
 for(const b of V2.builtins){
  const f=folders.find(g=>g.id===b.id),g=games.find(g=>g.script==='cart:'+b.id);const mode=f?'folder':g?.mode==='standalone'?'standalone':'not installed';
  lines.push(b.id+': '+mode+(f?' · '+version(f.version)+' · '+(f.location==='iCloud'?'iCloud':f.location==='On My iPhone'?'local':'other storage')+(f.downloaded===false?' · download needed':''):'')+(f&&!g?' · hidden':''));
 }
 const ids=new Set(V2.builtins.map(b=>b.id));lines.push('Other library entries: '+games.filter(g=>!ids.has(g.id)).filter(g=>!V2.builtins.some(b=>g.script==='cart:'+b.id)).length,'','Discovery warning categories:');
 const cats=[['download manifest first','Manifest download needed'],['manifest too large','Oversized manifest'],['invalid manifest','Invalid manifest'],['missing entry','Missing cartridge entry'],['duplicate folder ignored','Duplicate folder']];
 const amounts=new Map();for(const w of warnings||[]){const name=cats.find(([k])=>typeof w==='string'&&(w.endsWith(': '+k)||k==='duplicate folder ignored'&&w.includes(': '+k+' (')))?.[1]||'Other discovery warning';amounts.set(name,(amounts.get(name)||0)+1)}
 if(!amounts.size)lines.push('None');else for(const [k,n] of amounts)lines.push(k+': '+n);
 lines.push('','No save contents, file paths, custom script names, URLs or device identifiers included.');return lines.join('\n');
}
return {VERSION,prefs,settings,shouldStandalone,description,inspect,diagnostics,sortOptions};
})();
