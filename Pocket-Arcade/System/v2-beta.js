// Beta-only presentation/preferences. Existing registry and save formats are unchanged.
const Beta=(()=>{
const VERSION='2.0.0-beta.1';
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
 'pocket-museum':'Explore your arcade collection and achievements.'
};
const sortOptions=['favorites','az','za','genre','recent'], launchOptions=['folder','standalone'];
function prefs(s){const p=s?.settings||{};return {sort:sortOptions.includes(p.sort)?p.sort:'favorites',launch:launchOptions.includes(p.launch)?p.launch:'folder',offline:p.offline===true}}
function settings(state,patch){const p=prefs(state);if(!patch||typeof patch!=='object'||Array.isArray(patch))return false;const keys=Object.keys(patch);if(!keys.length||keys.some(k=>!['sort','launch','offline'].includes(k)))return false;
 if('sort'in patch&&!sortOptions.includes(patch.sort)||'launch'in patch&&!launchOptions.includes(patch.launch)||'offline'in patch&&typeof patch.offline!=='boolean')return false;
 state.settings={...p,...patch};return true}
function shouldStandalone(state,g,scripts,request={}){
 return !request.migrationTest&&(request.standalone===true||g.mode==='standalone'||prefs(state).launch==='standalone'&&!!g.standalone&&scripts.some(s=>s.name===g.standalone));
}
function description(g){return typeof g?.description==='string'&&g.description.trim()?g.description.trim().slice(0,180):descriptions[g?.id]||'Community cartridge'}
function safeSize(fm,p){try{if(!fm.fileExists(p)||fm.isDirectory(p)||!V2.ready(fm,p))return null;const n=fm.fileSize(p);return Number.isSafeInteger(n)&&n>=0?n:null}catch(_){return null}}
function inspect(local,folders,games){
 let bytes=0,available=0;for(const g of folders){const n=safeSize(g.fm,g.entryPath);if(n!==null){bytes+=n;available++}}
 const saves=V2.builtins.map(g=>{const slots=V2.legacyPaths(local,g.id).map(p=>safeSize(local,p));return {id:g.id,title:g.title,count:slots.filter(n=>n!==null).length,bytes:slots.reduce((n,x)=>n+(x||0),0)}});
 let backups=0;try{backups=Backups.list(local).length}catch(_){}
 return {version:VERSION,games:games.filter(g=>g.kind==='game').length,museum:games.some(g=>g.kind==='museum'),folders:folders.length,available,bytes,backups,saves};
}
return {VERSION,prefs,settings,shouldStandalone,description,inspect,sortOptions};
})();
