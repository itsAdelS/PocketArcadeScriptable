// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: sf:wand.and.stars;
// Pocket Arcade 2.4.0 — console boot sequence and seamless runtime; V1 remains unchanged.
// @pocket-arcade-firmware 1 version=2.4.0
// Pocket Arcade 2.0 alpha: pure discovery, registry and legacy-save contracts.
const V2=(()=>{
'use strict';
const CARTRIDGE_MAX=15*1024*1024;
function utf8Length(s){let n=0;for(const c of s){const v=c.codePointAt(0);n+=v<128?1:v<2048?2:v<65536?3:4}return n}
function hashBytes(s,header=''){const n=utf8Length(s)+utf8Length(header),a=new Uint8Array(Math.ceil((n+9)/64)*64);let i=0;
 for(const text of [header,s])for(const c of text){let v=c.codePointAt(0);if(v>=0xd800&&v<=0xdfff)v=0xfffd;if(v<128)a[i++]=v;else if(v<2048){a[i++]=192|(v>>6);a[i++]=128|(v&63)}else if(v<65536){a[i++]=224|(v>>12);a[i++]=128|((v>>6)&63);a[i++]=128|(v&63)}else{a[i++]=240|(v>>18);a[i++]=128|((v>>12)&63);a[i++]=128|((v>>6)&63);a[i++]=128|(v&63)}}
 a[i]=128;const bits=n*8;for(let k=0;k<8;k++)a[a.length-1-k]=Math.floor(bits/2**(8*k))&255;return a;
}
const ICONS=['game','dungeon','runner','space','puzzle','pet'];
const rows=[
 ['rift-hopper','Rift Hopper','Endless runner','runner','Rift-Hopper','riftHopper.js','rift-hopper-museum-v1-'],
 ['pocket-depths','Pocket Depths','Dice roguelike','dungeon','Pocket-Depths','pocketDepths.js','pocket-depths-v1-'],
 ['star-drift','Star Drift','Space shooter','space','Star-Drift','stardrift.js','star-drift-v1-'],
 ['pocket-angler','Pocket Angler','Cozy fishing','pet','Pocket-Angler','pocketAngler.js','pocket-angler-v1-'],
 ['pocket-pursuit','Pocket Pursuit','Isometric driving','runner','Pocket-Pursuit','pocketPursuit.js','pocket-pursuit-v1-'],
 ['pocket-grimoire','Pocket Grimoire','Card battler','pet','Pocket-Grimoire','pocketGrimoire.js','pocket-grimoire-v1-'],
 ['pocket-beat','Pocket Beat','Rhythm arcade','game','Pocket-Beat','pocketBeat.js','pocket-beat-v1-'],
 ['pocket-pinball','Pocket Pinball','Physics arcade','game','Pocket-Pinball','pocketPinball.js','pocket-pinball-v1-'],
 ['pocket-abyss','Pocket Abyss','Underwater exploration','game','Pocket-Abyss','pocketAbyss.js','pocket-abyss-v1-'],
 ['dead-signal','Dead Signal','Twin-stick survival','game','Dead-Signal','deadSignal.js','dead-signal-v1-'],
 ['pocket-pool','Pocket Pool','8-ball billiards','game','Pocket-Pool','pocketPool.js','pocket-pool-v1-'],
 ['pocket-chess','Pocket Chess','3D chess strategy','puzzle','Pocket-Chess','pocketChess.js','pocket-chess-v1-'],
 ['pocket-solitaire','Pocket Solitaire','Card puzzle','puzzle','Pocket-Solitaire','pocketSolitaire.js','pocket-solitaire-v1-'],
 ['pocket-casino','Pocket Casino','Offline casino','game','Pocket-Casino','pocketCasino.js','pocket-casino-v1-'],
 ['pocket-kaiju','Pocket Kaiju','Isometric destruction','game','Pocket-Kaiju','pocketKaiju.js','pocket-kaiju-v1-'],
 ['pocket-forge','Pocket Forge','Blacksmith crafting','game','Pocket-Forge','pocketForge.js','pocket-forge-v1-'],
 ['pocket-museum','Pocket Museum','Achievement gallery','game','Museum','pocketMuseum.js','pocket-museum-profile-v1-']
];
const builtins=rows.map(([id,title,genre,icon,folder,entry,savePrefix])=>({id,title,genre,icon,folder,entry,savePrefix,developer:'Adel Sliman',kind:id==='pocket-museum'?'museum':'game'}));
const clean=(v,n=80)=>typeof v==='string'?v.trim().slice(0,n):'';
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases=s=>norm(s).replace(/v\d+(?:\d+)?$/,'');
const builtinByName=name=>builtins.find(b=>aliases(name)===norm(b.title)||aliases(name)===norm(b.entry.slice(0,-3))||(b.id==='star-drift'&&aliases(name)==='spacedrift'));
const safePart=s=>typeof s==='string'&&/^[A-Za-z0-9][A-Za-z0-9._ -]{0,99}$/.test(s)&&s!=='.'&&s!=='..';
const manifestID=s=>typeof s==='string'&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(s)&&s.length<=60;
function manifest(m){
 if(!m||m.schema!==1||!manifestID(m.id)||!clean(m.title,40)||!safePart(m.entry)||!/^.+\.js$/i.test(m.entry)||!['game','museum'].includes(m.kind||'game'))return null;
 const known=builtins.find(b=>b.id===m.id);
 if((m.kind||'game')==='museum'&&m.id!=='pocket-museum'||known&&known.kind!==(m.kind||'game'))return null;
 return {id:m.id,title:clean(m.title,40),genre:clean(m.genre,40)||'Homebrew game',icon:ICONS.includes(m.icon)?m.icon:'game',entry:m.entry,kind:m.kind||'game',version:clean(m.version,24)||'Unspecified',developer:clean(m.developer,60)||(known?'Adel Sliman':'Unspecified'),saveMode:known?'legacy-local':'cartridge-managed'};
}
function ready(fm,p){return !fm.isFileStoredIniCloud?.(p)||!!fm.isFileDownloaded?.(p)}
function existsFile(fm,p){return fm.fileExists(p)&&!fm.isDirectory(p)}
function folderDiscovery(managers){
 const found=new Map(),warnings=[];
 for(const {fm,label} of managers){
  try{
   const root=fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade'),games=fm.joinPath(root,'Games');
   const scan=(folder,dir,kind)=>{
    if(!safePart(folder)||!fm.fileExists(dir)||!fm.isDirectory(dir))return;
    const mp=fm.joinPath(dir,'cartridge.json');let meta;
    if(existsFile(fm,mp)){
     if(!ready(fm,mp)){warnings.push(folder+': download manifest first');return}
     if(fm.fileSize(mp)>16384){warnings.push(folder+': manifest too large');return}
     try{meta=manifest(JSON.parse(fm.readString(mp)))}catch(_){}
     if(!meta||meta.kind!==kind){warnings.push(folder+': invalid manifest');return}
    }else{
     const b=builtins.find(x=>x.folder===folder&&x.kind===kind);
     if(!b)return;
     meta=manifest({...b,schema:1,version:'legacy'});
    }
    const entry=fm.joinPath(dir,meta.entry);
    if(!existsFile(fm,entry)){warnings.push(folder+': missing entry');return}
    if(found.has(meta.id)){warnings.push(meta.id+': duplicate folder ignored ('+label+')');return}
    found.set(meta.id,{...meta,entryPath:entry,directory:dir,fm,location:label,downloaded:ready(fm,entry)});
   };
   if(fm.fileExists(games)&&fm.isDirectory(games))for(const f of fm.listContents(games).sort())if(safePart(f))scan(f,fm.joinPath(games,f),'game');
   scan('Museum',fm.joinPath(root,'Museum'),'museum');
  }catch(e){warnings.push(label+': '+String(e.message||e))}
 }
 return {folders:[...found.values()],warnings};
}
function discoverStandalone(self,managers){
 const found=new Map();
 for(const {fm} of managers)try{const dir=fm.documentsDirectory();for(const file of fm.listContents(dir)){
  if(!safePart(file)||!/\.js$/i.test(file))continue;
  const name=file.slice(0,-3),p=fm.joinPath(dir,file);if(norm(name)===norm(self)||found.has(name)||fm.isDirectory(p)||/^pocketarcade(?:v\d+)?$/.test(norm(name)))continue;
  let tag=null;
  // Known games work regardless of size. Unknown files are bounded before reading metadata.
  if(!builtinByName(name)&&ready(fm,p)&&fm.fileSize(p)<=2*1024*1024){try{const l=fm.readString(p).slice(0,8192).split(/\r?\n/).find(x=>/^\s*\/\/\s*@pocket-arcade\s+\{/.test(x));if(l){const a=JSON.parse(l.replace(/^\s*\/\/\s*@pocket-arcade\s+/,''));if(clean(a.title,40))tag={title:clean(a.title,40),genre:clean(a.genre,40)||'Homebrew game',icon:ICONS.includes(a.icon)?a.icon:'game'}}}catch(_){}}
  found.set(name,{name,tag});
 }}catch(_){}
 return [...found.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function emptyRegistry(){return {version:2,manual:[],hidden:[],last:null,favorites:[],trust:{}}}
function upgradeRegistry(r){return {...r,favorites:Array.isArray(r.favorites)?r.favorites:[],trust:r.trust&&typeof r.trust==='object'&&!Array.isArray(r.trust)?r.trust:{}}}
function trustRecord(t){return !!t&&typeof t.location==='string'&&typeof t.entryPath==='string'&&/^[a-f0-9]{64}$/.test(t.digest)}
function matchesTrust(r,g,digest){const t=r.trust?.[g.script];return trustRecord(t)&&t.location===g.location&&t.entryPath===g.entryPath&&t.digest===digest}
function approve(r,g,digest){if(g.mode!=='folder'||!(/^[a-f0-9]{64}$/.test(digest)))return false;r.trust={...(r.trust||{}),[g.script]:{location:g.location,entryPath:g.entryPath,digest}};return true}
function prioritize(games,r){return [...games].sort((a,b)=>(a.kind==='museum')-(b.kind==='museum')||Number((r.favorites||[]).includes(b.script))-Number((r.favorites||[]).includes(a.script))||a.title.localeCompare(b.title))}
function widgetOrder(games,r){return [...games].sort((a,b)=>Number(b.script===r.last)-Number(a.script===r.last))}

function validRegistry(r){return !!r&&r.version===2&&Array.isArray(r.manual)&&r.manual.every(e=>e&&typeof e.script==='string')&&Array.isArray(r.hidden)&&r.hidden.every(s=>typeof s==='string')&&(r.last===null||typeof r.last==='string')&&(r.favorites===undefined||Array.isArray(r.favorites)&&r.favorites.every(x=>typeof x==='string'))&&(r.trust===undefined||r.trust&&typeof r.trust==='object'&&!Array.isArray(r.trust)&&Object.values(r.trust).every(trustRecord))}
function importV1(r){const out=emptyRegistry();if(r&&r.version===1){out.manual=Array.isArray(r.manual)?r.manual.filter(e=>e&&typeof e.script==='string'):[];out.hidden=Array.isArray(r.hidden)?r.hidden.filter(x=>typeof x==='string').map(x=>builtinByName(x)?.id?'cart:'+builtinByName(x).id:'script:'+x):[];out.last=typeof r.last==='string'?(builtinByName(r.last)?'cart:'+builtinByName(r.last).id:'script:'+r.last):null}return out}
function catalog(folders,scripts,r,self){
 const result=new Map(),byId=new Map(folders.map(f=>[f.id,f]));
 const manual=new Map((r.manual||[]).filter(x=>x&&x.script!==self).map(x=>[x.script,x]));
 for(const b of builtins){
  const f=byId.get(b.id);const names=scripts.filter(s=>builtinByName(s.name)?.id===b.id).map(s=>s.name);
  for(const name of manual.keys())if(builtinByName(name)?.id===b.id&&!names.includes(name))names.push(name);
  const standalone=names.find(n=>norm(n)===norm(b.title))||names[0]||null;
  if(f||standalone)result.set('cart:'+b.id,{...(f||b),script:'cart:'+b.id,standalone,installed:true,mode:f?'folder':'standalone'});
 }
 for(const f of folders)if(!result.has('cart:'+f.id))result.set('cart:'+f.id,{...f,script:'cart:'+f.id,standalone:null,installed:true,mode:'folder'});
 for(const s of scripts){if(builtinByName(s.name))continue;const m=manual.get(s.name),tag=m||s.tag;if(tag)result.set('script:'+s.name,{script:'script:'+s.name,title:clean(tag.title,40)||s.name,genre:clean(tag.genre,40)||'Homebrew game',icon:ICONS.includes(tag.icon)?tag.icon:'game',kind:'game',standalone:s.name,mode:'standalone',installed:true})}
 for(const m of manual.values())if(!builtinByName(m.script)&&!result.has('script:'+m.script))result.set('script:'+m.script,{script:'script:'+m.script,title:clean(m.title,40)||m.script,genre:clean(m.genre,40)||'Homebrew game',icon:ICONS.includes(m.icon)?m.icon:'game',kind:'game',standalone:m.script,mode:'standalone',installed:null});
 return prioritize([...result.values()].filter(g=>!(r.hidden||[]).includes(g.script)),r);
}
function publicGame(g,r={}){const {script,title,genre,icon,kind,standalone,installed,mode,location,downloaded,version,developer}=g;return {script,title,genre,icon,kind,standalone,installed,mode,location,downloaded,version,developer,favorite:(r.favorites||[]).includes(script),approval:!!r.trust?.[script]}}
function changeRegistry(r,a,games,self){
 if(!a||typeof a.type!=='string')return false;
 if(a.type==='add'){const e=a.entry||{},script=clean(e.script,100);if(!script||norm(script)===norm(self)||/^pocketarcade(?:v\d+)?$/.test(norm(script)))return false;
  const b=builtinByName(script),key=b?'cart:'+b.id:'script:'+script;
  r.manual=r.manual.filter(x=>x.script!==script);r.manual.push({script,title:clean(e.title,40)||script,genre:clean(e.genre,40)||'Homebrew game',icon:ICONS.includes(e.icon)?e.icon:'game'});r.hidden=r.hidden.filter(x=>x!==key);return true}
 const g=games.find(x=>x.script===a.script);if(!g)return false;
 if(a.type==='remove'){r.hidden=[...new Set([...r.hidden,g.script])];if(r.last===g.script)r.last=null;return true}
 if(a.type==='launch'){r.last=g.script;return true}
 if(a.type==='favorite'){const f=r.favorites||[];r.favorites=f.includes(g.script)?f.filter(x=>x!==g.script):[...f,g.script];return true}
 if(a.type==='forgetTrust'){if(!r.trust?.[g.script])return false;delete r.trust[g.script];return true}return false;
}
function legacyPaths(fm,id){const b=builtins.find(x=>x.id===id);return b?[0,1].map(n=>fm.joinPath(fm.documentsDirectory(),b.savePrefix+n+'.json')):[]}
function migrationPlan(fm,id){const b=builtins.find(x=>x.id===id);if(!b)return null;const root=fm.joinPath(fm.joinPath(fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade'),'Saves'),id);
 return {id,active:'legacy-local',source:legacyPaths(fm,id),proposed:[0,1].map(n=>fm.joinPath(root,b.savePrefix+n+'.json')),writes:false}}
async function hosted(source,title){
 // This is a trusted-code host, NOT a sandbox. Only called after explicit confirmation.
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const scriptShim={name:()=>title,complete:()=>{},setWidget:()=>{throw Error('Hosted cartridges cannot set widgets. Run standalone.')}};
 const fn=new AsyncFunction('Script',source);
 await fn(scriptShim);
}
return {CARTRIDGE_MAX,utf8Length,hashBytes,builtins,manifest,folderDiscovery,discoverStandalone,builtinByName,emptyRegistry,validRegistry,upgradeRegistry,matchesTrust,approve,prioritize,widgetOrder,importV1,catalog,publicGame,changeRegistry,legacyPaths,migrationPlan,hosted,ready};
})();

// SHA-256 over UTF-8 source text; no network or external dependency.
const Security=(()=>{
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rotr=(n,k)=>(n>>>k)|(n<<(32-k));
function sha256(s){
 const bytes=V2.hashBytes(String(s));
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Int32Array(64);
 for(let o=0;o<bytes.length;o+=64){
  for(let i=0;i<16;i++){const j=o+i*4;w[i]=(bytes[j]<<24)|(bytes[j+1]<<16)|(bytes[j+2]<<8)|bytes[j+3]}
  for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rotr(x,7)^rotr(x,18)^(x>>>3))+w[i-7]+(rotr(y,17)^rotr(y,19)^(y>>>10)))|0}
  let [a,b,c,d,e,f,g,j]=h;
  for(let i=0;i<64;i++){const t1=(j+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&b)^(a&c)^(b&c)))|0;j=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
  const q=[a,b,c,d,e,f,g,j];for(let i=0;i<8;i++)h[i]=(h[i]+q[i])|0;
 }
 return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
return {sha256};
})();

// Backups cover legacy checkpoint pairs and the reserved dynamic-game checkpoint namespace.
const Backups=(()=>{
const MAX_FILE=2*1024*1024,MAX_BUNDLE=20*1024*1024;
const legacyFiles=()=>V2.builtins.flatMap(b=>[0,1].map(n=>({id:b.id,file:b.savePrefix+n+'.json'})));
function dynamicId(file){const m=typeof file==='string'&&/^pocket-arcade-game-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)-v1-[01]\.json$/.exec(file);return m&&m[1].length<=60&&!V2.builtins.some(b=>b.id===m[1])?m[1]:null}
function slots(id){const b=V2.builtins.find(b=>b.id===id);const prefix=b?b.savePrefix:'pocket-arcade-game-'+id+'-v1-';return [0,1].map(n=>prefix+n+'.json')}
function knownFiles(fm){const names=fm.listContents(fm.documentsDirectory()),more=names.filter(file=>dynamicId(file)).map(file=>({id:dynamicId(file),file}));return [...legacyFiles(),...more]}
function dynamicIds(fm){return [...new Set(knownFiles(fm).filter(e=>dynamicId(e.file)).map(e=>e.id))]}

const root=fm=>fm.joinPath(fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade'),'Backups');
const recordOK=(raw,id)=>{try{const x=JSON.parse(raw);return Number.isSafeInteger(x.rev)&&x.rev>=0&&(id==='pocket-museum'?x.profile&&x.profile.version===1&&typeof x.profile.name==='string':x.state&&typeof x.state==='object'&&!Array.isArray(x.state))}catch(_){return false}};
function capture(fm,now=new Date()){
 const entries=[];let total=0;for(const {id,file} of knownFiles(fm)){const p=fm.joinPath(fm.documentsDirectory(),file);if(!fm.fileExists(p))continue;if(fm.isDirectory(p)||fm.fileSize(p)>MAX_FILE)throw Error('Cannot safely back up '+file);const raw=fm.readString(p);total+=raw.length;if(total>MAX_BUNDLE)throw Error('Backup too large');entries.push({id,file,raw,digest:Security.sha256(raw)})}
 return {schema:1,created:now.toISOString(),entries};
}
function validate(b){if(!b||b.schema!==1||typeof b.created!=='string'||!Number.isFinite(Date.parse(b.created))||!Array.isArray(b.entries)||b.entries.length>1058)return false;
 const allowed=new Map(legacyFiles().map(x=>[x.file,x.id])),seen=new Set();let total=0;
 for(const e of b.entries){if(!e||(allowed.get(e.file)!==e.id&&dynamicId(e.file)!==e.id)||typeof e.id!=='string'||seen.has(e.file)||typeof e.raw!=='string'||e.raw.length>MAX_FILE||e.digest!==Security.sha256(e.raw))return false;seen.add(e.file);total+=e.raw.length;if(total>MAX_BUNDLE)return false}return true;
}
function create(fm,now=new Date()){
 const b=capture(fm,now);if(!b.entries.length)return {count:0,path:null};
 const dir=root(fm);if(!fm.fileExists(dir))fm.createDirectory(dir,true);if(!fm.isDirectory(dir))throw Error('Backup directory unavailable');
 const stamp=now.toISOString().replace(/[^0-9]/g,'');let i=0,p;do{p=fm.joinPath(dir,'pocket-arcade-'+stamp+'-'+i+++'.json')}while(fm.fileExists(p));
 const raw=JSON.stringify(b);fm.writeString(p,raw);if(fm.readString(p)!==raw||!validate(JSON.parse(raw)))throw Error('Backup could not be verified');return {count:b.entries.length,path:p};
}
function list(fm){const dir=root(fm);if(!fm.fileExists(dir)||!fm.isDirectory(dir))return [];return fm.listContents(dir).filter(x=>/^pocket-arcade-\d{17}-\d+\.json$/.test(x)&&!fm.isDirectory(fm.joinPath(dir,x))).sort().reverse()}
function read(fm,name){if(!list(fm).includes(name))throw Error('Unknown backup');const p=fm.joinPath(root(fm),name);if(fm.fileSize(p)>MAX_BUNDLE*2)throw Error('Backup too large');const b=JSON.parse(fm.readString(p));if(!validate(b))throw Error('Invalid backup or checksum');return b}
function candidates(fm,b){if(!validate(b))throw Error('Invalid backup or checksum');return [...new Set(b.entries.map(e=>e.id))].flatMap(id=>slots(id).some(file=>fm.fileExists(fm.joinPath(fm.documentsDirectory(),file)))?[]:b.entries.filter(e=>e.id===id&&recordOK(e.raw,e.id)))}
function restoreMissing(fm,b){const allowed=candidates(fm,b),restored=[];for(const id of new Set(allowed.map(e=>e.id))){if(slots(id).some(file=>fm.fileExists(fm.joinPath(fm.documentsDirectory(),file))))continue;for(const e of allowed.filter(x=>x.id===id)){const p=fm.joinPath(fm.documentsDirectory(),e.file);if(fm.fileExists(p))continue;fm.writeString(p,e.raw);if(fm.readString(p)!==e.raw)throw Error('Could not verify '+e.file);restored.push(e.file)}}return restored}
return {capture,validate,create,list,read,candidates,restoreMissing,dynamicIds,slots};
})();

// Catalogs are data only. Downloads are never evaluated here.
const Store=(()=>{
const ROOT='https://raw.githubusercontent.com/',REPO='itsAdelS/PocketArcadeScriptable',OFFICIAL=ROOT+REPO+'/feature/pocket-arcade-v2/Pocket-Arcade/System/store-catalog.json',MAIN=ROOT+REPO+'/main/Pocket-Arcade/System/store-catalog-v22.json',LARGE=ROOT+REPO+'/main/Pocket-Arcade/System/store-catalog-v24.json',PREVIEW=ROOT+REPO+'/feature/pocket-arcade-v22/Pocket-Arcade/System/store-catalog-v22.json';
const MAX=V2.CARTRIDGE_MAX,CATALOG_MAX=1024*1024, sourcePattern=/^https:\/\/raw\.githubusercontent\.com\/([A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+)\/[A-Za-z0-9_.\/-]+\.json$/;
function repo(url){const m=sourcePattern.exec(url);return m&&!url.slice(ROOT.length).split('/').some(x=>x==='..'||x==='.'||!x)&&m[1]||null}
function sourceOK(url){return typeof url==='string'&&url.length<=400&&!!repo(url)}
function gitBlob(s){const n=V2.utf8Length(s),a=V2.hashBytes(s,'blob '+n+'\0');const h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],w=new Int32Array(80),rot=(x,n)=>x<<n|x>>>(32-n);
for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++){const p=o+i*4;w[i]=a[p]<<24|a[p+1]<<16|a[p+2]<<8|a[p+3]}for(let i=16;i<80;i++)w[i]=rot(w[i-3]^w[i-8]^w[i-14]^w[i-16],1);let [v,b,c,d,e]=h;for(let i=0;i<80;i++){const f=i<20?(b&c)|(~b&d):i<40?b^c^d:i<60?(b&c)|(b&d)|(c&d):b^c^d,k=i<20?0x5a827999:i<40?0x6ed9eba1:i<60?0x8f1bbcdc:0xca62c1d6,t=(rot(v,5)+f+e+k+w[i])|0;e=d;d=c;c=rot(b,30);b=v;v=t}for(const [i,x] of [v,b,c,d,e].entries())h[i]=(h[i]+x)|0}
return {blob:h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join(''),bytes:n}}
function parse(doc,source,official=false){
 const owner=repo(source);if(!owner||official&&(![LARGE,MAIN,PREVIEW,OFFICIAL].includes(source)||owner!==REPO)||doc?.schema!==1||!Array.isArray(doc.entries)||doc.entries.length>512)throw Error('Invalid catalog.');
 const ids=new Set(),out=[],officialFolders=new Set();
 for(const item of doc.entries){const m=V2.manifest(item),known=m&&V2.builtins.find(b=>b.id===m.id);
 if(!m||/^pocket-arcade(?:-v[0-9]+)?$/.test(m.id)||ids.has(m.id)||(!official&&(known||m.kind!=='game'))||(official&&known&&(known.entry!==m.entry||known.kind!==m.kind))||(official&&!known&&m.kind!=='game'))throw Error('Invalid or reserved cartridge ID.');
 const prefix=ROOT+owner+'/',p=typeof item.url==='string'&&item.url.startsWith(prefix)?item.url.slice(prefix.length):'';
 if(!/^[a-f0-9]{40}\/[A-Za-z0-9_.\/-]+\.js$/.test(p)||p.split('/').some(x=>!x||x==='.'||x==='..')||p.split('/').pop()!==m.entry||!Number.isSafeInteger(item.bytes)||item.bytes<1||item.bytes>MAX||!(/^[a-f0-9]{40}$/.test(item.blob)))throw Error('Invalid pinned download for '+m.id);
 let folder=null;
 if(official){const parts=p.split('/');if(known?.kind==='museum'){if(parts.length!==4||parts[1]!=='Pocket-Arcade'||parts[2]!=='Museum')throw Error('Invalid museum path');folder='Museum'}
 else{if(parts.length!==5||parts[1]!=='Pocket-Arcade'||parts[2]!=='Games'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(parts[3])||known&&parts[3]!==known.folder)throw Error('Invalid official game path');folder=parts[3];}
 const key=folder.toLowerCase();if(officialFolders.has(key)||!known&&V2.builtins.some(b=>b.folder.toLowerCase()===key))throw Error('Duplicate or reserved official folder');officialFolders.add(key);}
 ids.add(m.id);out.push({...m,description:typeof item.description==='string'?item.description.trim().slice(0,180):'',schema:1,url:item.url,blob:item.blob,bytes:item.bytes,source:official?OFFICIAL:source,official,dynamic:official&&!known,repoFolder:folder});
 }if(official&&!V2.builtins.every(b=>ids.has(b.id)))throw Error('Official catalog missing legacy entries');return out;
}
function cachePath(fm,legacy=false){return fm.joinPath(fm.documentsDirectory(),'pocket-arcade-official-catalog-'+(legacy?'v22':'v24')+'.json')}
function cached(fm){for(const legacy of [false,true])try{const path=cachePath(fm,legacy);if(!fm.fileExists(path)||fm.isDirectory(path)||fm.fileSize(path)>CATALOG_MAX)continue;return parse(JSON.parse(fm.readString(path)),legacy?MAIN:LARGE,true)}catch(_){}return null}
function remember(fm,doc){parse(doc,LARGE,true);const raw=JSON.stringify(doc);if(V2.utf8Length(raw)>CATALOG_MAX)throw Error('Catalog too large');const path=cachePath(fm);if(fm.fileExists(path)&&fm.isDirectory(path))throw Error('Catalog cache is a directory');fm.writeString(path,raw);if(fm.readString(path)!==raw)throw Error('Catalog cache verification failed')}
function verify(e,s){if(typeof s!=='string'||s.length>MAX||!Number.isSafeInteger(e.bytes)||e.bytes<1||e.bytes>MAX||V2.utf8Length(s)>MAX)throw Error('Download is missing or too large.');const g=gitBlob(s);if(g.bytes!==e.bytes||g.blob!==e.blob)throw Error('Download failed integrity verification. Nothing installed.');return s}
function root(fm){return fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade')}
const promotions=['pocket-solitaire','pocket-casino','pocket-kaiju','pocket-forge'];
function testSource(id,folder){const b=V2.builtins.find(b=>b.id===id);if(b&&!promotions.includes(id))return null;if(!b&&!folder)return null;return ROOT+REPO+'/feature/'+id+'/Pocket-Arcade/Games/'+(b?b.folder:folder)+'/test-catalog.json'}
function promotedSource(url,entries=[]){return promotions.some(id=>testSource(id)===url)||entries.some(e=>e.official&&e.dynamic&&testSource(e.id,e.repoFolder)===url)}
function isPromotion(e,mark){const source=testSource(e.id,e.repoFolder);return e.official&&mark?.schema===1&&mark.id===e.id&&source!==null&&mark.source===source}
function dir(fm,e){if(e.kind==='museum')return fm.joinPath(root(fm),'Museum');const games=fm.joinPath(root(fm),'Games'),alternate=fm.joinPath(games,'Store-'+e.id);if(!e.official||e.dynamic)return alternate;const canonical=fm.joinPath(games,V2.builtins.find(b=>b.id===e.id).folder);if(!fm.fileExists(canonical)&&promotions.includes(e.id)){const mark=marker(fm,alternate);if(isPromotion(e,mark)||mark?.id===e.id&&mark.source===OFFICIAL)return alternate}return canonical}
function marker(fm,d){try{return JSON.parse(fm.readString(fm.joinPath(d,'store-install.json')))}catch(_){return null}}
function find(entries,folders,fm){return entries.map(e=>{const g=folders.find(g=>g.id===e.id),d=dir(fm,e);let state='install',detail='Not installed';if(g){const local=g.fm===fm&&g.directory===d&&g.entry===e.entry;const mark=local&&marker(fm,d);if(!local||e.dynamic&&(!mark||mark.id!==e.id||mark.schema!==1)||!e.official&&mark?.source!==e.source||mark&&mark.source!==e.source&&!isPromotion(e,mark)){state='manual';detail='Installed outside this store source'}else if(g.downloaded===false){state='manual';detail='Download installed file first'}else{try{if(fm.fileSize(g.entryPath)>MAX)throw Error('Oversized entry');const actual=gitBlob(fm.readString(g.entryPath)).blob,same=actual===e.blob;if(e.dynamic&&mark.blob!==actual){state='manual';detail='Installed cartridge was locally edited'}else if(isPromotion(e,mark)){state=mark.blob===actual?'update':'manual';detail=state==='update'?'Ready to adopt official build':'Test cartridge was locally edited'}else{state=same?'current':'update';detail=same?'Installed · current':'Different build available'}}catch(_){state='manual';detail='Installed file unreadable'}}}else if(fm.fileExists(d)){state='manual';detail='Folder already exists; inspect in Files'}return {...e,state,detail,removable:!!(g&&g.fm===fm&&g.directory===d&&marker(fm,d)?.source===e.source)}})}
function metadata(e){const {schema,id,title,genre,icon,entry,kind,version,developer}=e;return {schema,id,title,genre,icon,entry,kind,version,developer}}
function mkdir(fm,p){if(!fm.fileExists(p))fm.createDirectory(p,true)}
function archive(fm,e){const base=fm.joinPath(root(fm),'Store-Archive');mkdir(fm,base);let n=0,p;do{p=fm.joinPath(base,e.id+'-'+Date.now()+'-'+n++)}while(fm.fileExists(p));mkdir(fm,p);return p}
function install(fm,e,source,{expected=null}={}){
 verify(e,source);const d=dir(fm,e),exists=fm.fileExists(d),entry=fm.joinPath(d,e.entry),manifest=fm.joinPath(d,'cartridge.json'),tag=fm.joinPath(d,'store-install.json');
 if(exists){if(!expected||!fm.isDirectory(d)||!fm.fileExists(entry)||fm.isDirectory(entry)||fm.fileSize(entry)>MAX||gitBlob(fm.readString(entry)).blob!==expected)throw Error('Installed cartridge changed; refresh first.');const m=V2.manifest(JSON.parse(fm.readString(manifest)));if(!m||m.id!==e.id||m.entry!==e.entry)throw Error('Installed manifest does not match.');const mark=marker(fm,d);if(e.dynamic&&(!mark||mark.schema!==1||mark.id!==e.id||mark.blob!==expected)||mark&&mark.source!==e.source&&!(isPromotion(e,mark)&&mark.blob===expected)||!e.official&&!mark)throw Error('Different installation source.')}
 else if(expected)throw Error('Installed cartridge disappeared.');
 const a=archive(fm,e),stage=fm.joinPath(a,'staged');mkdir(fm,stage);const names=[e.entry,'cartridge.json','store-install.json'];const values=[source,JSON.stringify(metadata(e),null,2),JSON.stringify({schema:1,id:e.id,source:e.source,blob:e.blob})];
 for(let i=0;i<names.length;i++){const p=fm.joinPath(stage,names[i]);fm.writeString(p,values[i]);if(fm.readString(p)!==values[i])throw Error('Staging verification failed.')}
 const moved=[],placed=[];try{mkdir(fm,d);for(const name of names){const p=fm.joinPath(d,name);if(fm.fileExists(p)){if(fm.isDirectory(p))throw Error('Unexpected directory');fm.move(p,fm.joinPath(a,name));moved.push(name)}fm.move(fm.joinPath(stage,name),p);placed.push(name)}verify(e,fm.readString(entry))}
 catch(err){for(const name of placed.reverse()){try{fm.remove(fm.joinPath(d,name))}catch(_){}}for(const name of moved.reverse()){try{fm.move(fm.joinPath(a,name),fm.joinPath(d,name))}catch(_){}}if(!exists)try{if(fm.listContents(d).length===0)fm.remove(d)}catch(_){}throw Error('Installation stopped. Previous files retained in '+a+'. '+err.message)}
 return d;
}
function uninstall(fm,e){const d=dir(fm,e),tag=marker(fm,d);if(!tag||tag.id!==e.id||tag.source!==e.source)throw Error('Only store-managed cartridges can be removed.');const a=archive(fm,e);fm.move(d,fm.joinPath(a,'cartridge'));return a}
async function fetchText(url,max){const r=new Request(url);r.timeoutInterval=25;const s=await r.loadString();if(r.response?.statusCode!==200||typeof s!=='string'||s.length>max||V2.utf8Length(s)>max)throw Error('Download unavailable or oversized.');return s}
return {OFFICIAL,LARGE,MAIN,PREVIEW,CATALOG_MAX,cached,remember,promotedSource,sourceOK,parse,gitBlob,verify,find,install,uninstall,fetchText,dir,marker};
})();

// Inspect and migrate known standalone cartridges without modifying game saves.
// Originals are moved only after a successful folder launch and explicit confirmation.
const Migration=(()=>{
const MAX=V2.CARTRIDGE_MAX, safeName=s=>typeof s==='string'&&/^[A-Za-z0-9][A-Za-z0-9._ -]{0,99}\.js$/i.test(s)&&!s.includes('..');
const safeArchive=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{1,60}-\d{13}-\d+$/.test(s);
const root=fm=>fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade');
const archiveRoot=fm=>fm.joinPath(root(fm),'Migration-Archive');
function mkdir(fm,p){if(!fm.fileExists(p))fm.createDirectory(p,true);if(!fm.isDirectory(p))throw Error('Directory unavailable: '+p)}
function read(fm,p){if(!fm.fileExists(p)||fm.isDirectory(p)||!V2.ready(fm,p)||fm.fileSize(p)>MAX)throw Error('File missing, not downloaded or too large. Use Files to download it first.');const s=fm.readString(p);if(typeof s!=='string'||!s.length)throw Error('Empty source.');return s}
function sourceKey(label,name){return 'source:'+label+':'+name}
function archiveKey(label,name){return 'archive:'+label+':'+name}
function verification(g,source){return {entryPath:g.entryPath,location:g.location,digest:Security.sha256(source)}}
function matches(v,g,source){return !!v&&v.entryPath===g.entryPath&&v.location===g.location&&v.digest===Security.sha256(source)}
function scan(managers,folders,state,self,local){
 const out=[],counts={};for(const {fm,label} of managers){
  try{for(const file of fm.listContents(fm.documentsDirectory()).sort()){
   if(!safeName(file)||file.slice(0,-3)===self)continue;
   const b=V2.builtinByName(file.slice(0,-3));if(!b)continue;
   const p=fm.joinPath(fm.documentsDirectory(),file);if(fm.isDirectory(p))continue;
   const row={key:sourceKey(label,file),kind:'source',id:b.id,title:b.title,file,label,fm,path:p,b,canCopy:false,canTest:false,canArchive:false,widget:false,webStorage:false};
   try{const code=read(fm,p);row.digest=Security.sha256(code);row.widget=/\b(?:runsInWidget|setWidget)\b/.test(code);row.webStorage=/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(code);
    const g=folders.find(x=>x.id===b.id);if(g){row.folder=g;const hosted=read(g.fm,g.entryPath);row.folderDigest=Security.sha256(hosted);row.same=row.digest===row.folderDigest;row.canTest=!(state.hidden||[]).includes('cart:'+b.id);row.canArchive=row.canTest&&matches(state.migrationVerified?.[b.id],g,hosted);row.detail=row.canArchive?(row.same?'Verified folder · ready to archive':'Different build · verified folder'):(row.same?'Matching folder · test first':'Different build · test folder first')}
    else{const d=Store.dir(local,{...b,official:true});row.canCopy=!local.fileExists(d);row.detail=row.canCopy?'Ready to copy':'Destination exists · inspect in Files'}
   }catch(e){row.detail=String(e.message||e)}
   out.push(row);counts[b.id]=(counts[b.id]||0)+1;
  }}catch(_){}
  try{const ar=archiveRoot(fm);if(!fm.fileExists(ar)||!fm.isDirectory(ar))continue;for(const name of fm.listContents(ar).sort().reverse()){
    if(!safeArchive(name))continue;const d=fm.joinPath(ar,name),mp=fm.joinPath(d,'migration.json');if(!fm.isDirectory(d)||!fm.fileExists(mp)||fm.isDirectory(mp)||fm.fileSize(mp)>16384||!V2.ready(fm,mp))continue;
    try{const m=JSON.parse(fm.readString(mp));if(m.schema!==1||!safeName(m.file)||!V2.builtins.some(b=>b.id===m.id&&V2.builtinByName(m.file.slice(0,-3))?.id===b.id)||m.label!==label||!(/^[a-f0-9]{64}$/.test(m.digest)))continue;const p=fm.joinPath(d,m.file),dest=fm.joinPath(fm.documentsDirectory(),m.file);if(!fm.fileExists(p))continue;const valid=Security.sha256(read(fm,p))===m.digest;out.push({key:archiveKey(label,name),kind:'archive',id:m.id,title:V2.builtins.find(b=>b.id===m.id).title,file:m.file,label,fm,path:p,digest:m.digest,canRestore:valid&&!fm.fileExists(dest),detail:!valid?'Archive checksum mismatch':fm.fileExists(dest)?'Original name occupied':'Archived · ready to restore'})}catch(_){}
  }}catch(_){}
 }
 for(const r of out)if(r.kind==='source'&&counts[r.id]>1&&!r.folder){r.canCopy=false;r.detail='Multiple standalone copies · choose individually';r.canChoose=true}
 return out;
}
function copy(local,row,folders){if(row.kind!=='source'||(!row.canCopy&&!row.canChoose)||folders.some(g=>g.id===row.id))throw Error('A folder version already exists or the source is unavailable.');
 const code=read(row.fm,row.path);if(Security.sha256(code)!==row.digest)throw Error('Source changed; scan again.');
 const b=row.b,d=Store.dir(local,{...b,official:true});if(local.fileExists(d))throw Error('Destination already exists. No files replaced.');
 const staging=local.joinPath(root(local),'Migration-Staging');mkdir(local,staging);let i=0,tmp;do{tmp=local.joinPath(staging,b.id+'-'+Date.now()+'-'+i++)}while(local.fileExists(tmp));mkdir(local,tmp);
 const ep=local.joinPath(tmp,b.entry),mp=local.joinPath(tmp,'cartridge.json'),meta=JSON.stringify({schema:1,id:b.id,title:b.title,genre:b.genre,icon:b.icon,entry:b.entry,kind:b.kind,version:'migrated',developer:b.developer},null,2);
 local.writeString(ep,code);local.writeString(mp,meta);if(Security.sha256(read(local,ep))!==row.digest||local.readString(mp)!==meta)throw Error('Copy verification failed; original retained.');
 if(local.fileExists(d))throw Error('Destination appeared during copy.');if(b.kind!=='museum')mkdir(local,local.joinPath(root(local),'Games'));local.move(tmp,d);
 if(Security.sha256(read(local,local.joinPath(d,b.entry)))!==row.digest)throw Error('Installed copy verification failed. Original retained.');
 return d;
}
function archive(row,state,folders){if(row.kind!=='source'||!row.canArchive)throw Error('Test the folder-based cartridge before archiving.');
 const g=folders.find(x=>x.id===row.id);if(!g||!matches(state.migrationVerified?.[row.id],g,read(g.fm,g.entryPath)))throw Error('Folder source changed; test it again.');
 const code=read(row.fm,row.path);if(Security.sha256(code)!==row.digest)throw Error('Original changed; scan again.');
 const fm=row.fm,ar=archiveRoot(fm);mkdir(fm,ar);let i=0,d;do{d=fm.joinPath(ar,row.id+'-'+Date.now()+'-'+i++)}while(fm.fileExists(d));mkdir(fm,d);
 const p=fm.joinPath(d,row.file),mp=fm.joinPath(d,'migration.json'),meta=JSON.stringify({schema:1,id:row.id,file:row.file,label:row.label,digest:row.digest,folderDigest:Security.sha256(read(g.fm,g.entryPath)),created:new Date().toISOString()});
 fm.writeString(mp,meta);if(fm.readString(mp)!==meta)throw Error('Could not verify archive metadata.');
 // Same-storage move; never delete the original or overwrite an archive.
 fm.move(row.path,p);try{if(Security.sha256(read(fm,p))!==row.digest)throw Error('Archive failed verification.')}catch(e){if(!fm.fileExists(row.path)&&fm.fileExists(p))try{fm.move(p,row.path)}catch(_){}throw Error('Archive verification failed; inspect '+d+' in Files.')}
 return d;
}
function restore(row){if(row.kind!=='archive'||!row.canRestore)throw Error('Original filename already occupied or archive invalid.');
 const code=read(row.fm,row.path);if(Security.sha256(code)!==row.digest)throw Error('Archive changed; scan again.');
 const dest=row.fm.joinPath(row.fm.documentsDirectory(),row.file);if(row.fm.fileExists(dest))throw Error('Original name occupied. No overwrite.');
 // Keep archive as a second, verified copy after rollback.
 row.fm.writeString(dest,code);if(Security.sha256(read(row.fm,dest))!==row.digest)throw Error('Restored copy failed verification; archive retained.');
 return dest;
}
function publicRow(r){const {key,kind,id,title,file,label,detail,canCopy,canChoose,canTest,canArchive,canRestore,widget,webStorage,same}=r;return {key,kind,id,title,file,label,detail,canCopy,canChoose,canTest,canArchive,canRestore,widget,webStorage,same}}
return {scan,copy,archive,restore,verification,matches,publicRow};
})();

// Beta-only presentation/preferences. Existing registry and save formats are unchanged.
const Beta=(()=>{
const VERSION='2.4.0';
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
function prefs(s){const p=s?.settings||{};return {sort:sortOptions.includes(p.sort)?p.sort:'favorites',launch:launchOptions.includes(p.launch)?p.launch:'folder',offline:p.offline===true,seamless:p.seamless!==false}}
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
 const lines=['Pocket Arcade diagnostic report','Firmware: '+VERSION,'Cartridge schema: 1','Launch preference: '+p.launch,'Offline mode: '+(p.offline?'on':'off'),'Seamless runtime: '+(p.seamless?'on':'off'),'Catalog: '+status,'Community source count: '+(Number.isSafeInteger(sourceCount)&&sourceCount>=0?sourceCount:0),'','Official cartridges:'];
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

// Experimental shared-WebView runtime. Based on DarthQuintus's folder launcher
// proposal (Issue #6, PR #26), adapted with permission and credit.
// Trusted code host, not a sandbox. Only exact previously approved source enters.
const Seamless=(()=>{
const RETURN='__pa23Return', EXIT='__pa23Exit', LATE='__pa23Late';
const OPEN_MS=1200, POLL_DRAIN=2700, CALLBACK_DRAIN=600;
const TAB=`(function(){
 if(document.getElementById('pa23-shell'))return;
 var shell=document.createElement('div');shell.id='pa23-shell';
 var root=shell.attachShadow?shell.attachShadow({mode:'open'}):shell;
 var css=document.createElement('style');css.textContent=
 ':host{all:initial}button{font:700 13px -apple-system,system-ui,sans-serif;cursor:pointer;color:#f1e7cf;background:#263b3c;border:1px solid #718780;border-radius:8px;padding:12px;touch-action:manipulation}button:disabled{opacity:.6}#tab{position:fixed;left:env(safe-area-inset-left,0px);top:47%;z-index:2147483647;padding:0;width:22px;height:46px;border-radius:0 8px 8px 0;opacity:.82}#veil{position:fixed;inset:0;z-index:2147483647;background:#071417a8;display:grid;place-items:center;padding:18px;box-sizing:border-box}#veil[hidden]{display:none}#panel{width:min(100%,330px);box-sizing:border-box;background:#152829;color:#f1e7cf;border:1px solid #708681;border-radius:16px;padding:16px;font:15px -apple-system,system-ui,sans-serif;display:grid;gap:10px}strong{color:#e8c58b;font-size:17px}p{font-size:12px;color:#bdc9bd;line-height:1.4;margin:0}#leave{background:#e6c183;color:#172324;border-color:#e6c183}';
 var tab=document.createElement('button');tab.id='tab';tab.textContent='‹';tab.setAttribute('aria-label','Pocket Arcade menu');
 var veil=document.createElement('div');veil.id='veil';veil.hidden=true;
 var panel=document.createElement('div');panel.id='panel';
 var title=document.createElement('strong');title.textContent='POCKET ARCADE';
 var hint=document.createElement('p');hint.textContent='Return once your game has saved. Progress since its last checkpoint may be lost.';
 var resume=document.createElement('button');resume.textContent='Continue playing';
 var leave=document.createElement('button');leave.id='leave';leave.textContent='Save & return to library';
 panel.append(title,hint,resume,leave);veil.append(panel);root.append(css,tab,veil);
 // Keep system UI touches from reaching a cartridge's root controls.
 ['pointerdown','pointerup','pointermove','touchstart','touchend','touchmove','mousedown','mouseup','click','keydown'].forEach(function(n){shell.addEventListener(n,function(e){e.stopPropagation()})});
 tab.onclick=function(){veil.hidden=false};resume.onclick=function(){veil.hidden=true};
 leave.onclick=function(){leave.disabled=resume.disabled=true;leave.textContent='Returning…';hint.textContent='Waiting for the cartridge save bridge. If it stalls, use Scriptable’s Done button.';window.__pa23Return=true;if(typeof window.__pa23Exit==='function')window.__pa23Exit()};
 document.documentElement.appendChild(shell)
})()`;
const SUSPEND=`(function(){try{Object.defineProperty(document,'hidden',{get:function(){return true},configurable:true});Object.defineProperty(document,'visibilityState',{get:function(){return 'hidden'},configurable:true})}catch(_){}document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'));return true})()`;
// All requests to a native WebView are serialized. A waiting completion must
// be released from inside the page before another request can be processed.
function bridge(code,token,limit=0){
 return `(function(done){var over=false,timer=null;var key=${JSON.stringify(token)};
 function end(kind,value){if(over)return;over=true;window.__pa23Exit=null;if(timer!==null)clearTimeout(timer);done({key:key,kind:kind,value:value===undefined?null:value})}
 var late=window.__pa23Late||(window.__pa23Late=[]);
 if(late.length){end('value',late.shift());return}
 var completion=function(value){if(over){late.push(value);return}end('value',value)};
 window.__pa23Exit=function(){end('exit',null)};
 if(${limit})timer=setTimeout(function(){end('idle',null)},${limit});
 else if(window.__pa23Return){end('exit',null);return}
 ${code}
 })(completion)`;
}
function trustedCandidate({enabled,state,game,standalone,ready,source,digest,matches}){
 return !!(enabled&&game?.mode==='folder'&&!standalone&&ready&&typeof source==='string'&&source.length>0&&typeof digest==='string'&&matches(state,game,digest));
}
function create({view,source,title,entryPath,fm,NativeTimer,importer,sleep:providedSleep,now=()=>Date.now(),drainMs=POLL_DRAIN,callbackMs=CALLBACK_DRAIN}){
 let active=true,presented=false,loaded=false,primary=false,leaving=false,callbackSeen=false,callbackActive=false,closed=false,unsafe=false,queued=0,tail=Promise.resolve(),resolveEnd,ended=false,reason='',error='';
 const end=new Promise(r=>resolveEnd=r),timers=new Set(),hostTimers=new Set();
 const token='pa23-'+Math.random().toString(36).slice(2)+'-'+Date.now();
 const sleep=providedSleep||((ms)=>new Promise(r=>{let t=NativeTimer.schedule(ms,false,()=>{hostTimers.delete(t);r()});hostTimers.add(t)}));
 const stopGameTimers=()=>{for(const t of timers)try{t.invalidate()}catch(_){}timers.clear()};
 function finish(why){if(ended)return;ended=true;reason=why;active=false;stopGameTimers();resolveEnd(why)}
 function stop(){closed=true;finish('closed')}
 function insist(){if(!active)throw Error('Cartridge session ended')}
 function serial(fn){
  if(!active)return Promise.reject(Error('Cartridge session ended'));
  queued++;let operation=tail.then(()=>{insist();return fn()});tail=operation.catch(()=>{});
  return operation.finally(()=>{queued--})
 }
 const raw=(code,callback=false)=>serial(()=>view.evaluateJavaScript(code,callback));
 async function beginLeave(){
  if(leaving||!active)return;leaving=true;
  await raw(SUSPEND,false)
 }
 async function watch(){
  while(active){
   await sleep(250);if(!active)return;
   if(!presented||!loaded||callbackSeen||callbackActive)continue;
   try{if(!await raw('!!window.__pa23Return',false))continue;
    await beginLeave();
    // Polling cartridges save by their own timers, up to 1.2s between polls.
    // Keep timers alive for two cycles; no universal flush API exists yet.
    await sleep(drainMs);if(!active)return;
    if(callbackSeen)continue;
    // Drain all non-callback evaluations already queued before returning.
    await serial(()=>Promise.resolve());if(!active)return;
    finish('return');
   }catch(e){if(active){error=String(e.message||e);unsafe=queued>0;finish('error')}}
  }
 }
 class GameTimer{
  constructor(){insist();const t=new NativeTimer();timers.add(t);return t}
  static schedule(ms,repeats,fn){insist();const t=NativeTimer.schedule(ms,repeats,()=>{if(!active)return;try{Promise.resolve(fn()).catch(e=>{if(active){error=String(e.message||e);finish('error')}})}catch(e){if(active){error=String(e.message||e);finish('error')}}});timers.add(t);return t}
 }
 class GameView{
  constructor(){insist();if(primary)throw Error('Seamless mode supports one cartridge WebView. Use classic launch for this cartridge.');primary=true}
  async after(){await raw(TAB,false);loaded=true}
  async loadHTML(text,baseURL){await serial(()=>baseURL?view.loadHTML(String(text),baseURL):view.loadHTML(String(text)));await this.after()}
  async loadFile(path){await serial(()=>view.loadFile(path));await this.after()}
  async loadURL(){throw Error('Network WebViews are not supported in seamless mode. Use classic launch.')}
  async loadRequest(){throw Error('Network WebViews are not supported in seamless mode. Use classic launch.')}
  // Native request handlers belong to the lifetime of the real WebView.
  // Never assign null (or a cartridge callback) to the shared native view.
  get shouldAllowRequest(){return undefined}
  set shouldAllowRequest(_fn){throw Error('Custom navigation handlers require classic launch.')}
  async evaluateJavaScript(code,callback=false){
   insist();
   if(!callback)return raw(code,false);
   // The host watcher never enqueues work behind a pending callback. The page
   // UI signals EXIT through the wrapped completion instead.
   if(callbackActive)throw Error('Concurrent cartridge callbacks require classic launch.');
   callbackSeen=true;callbackActive=true;
   try{while(active){
    const packet=await raw(bridge(code,token,leaving?callbackMs:0),true);
    insist();if(!packet||packet.key!==token)throw Error('Invalid shared WebView callback');
    if(packet.kind==='value')return packet.value;
    if(packet.kind==='exit'){await beginLeave();continue}
    if(packet.kind==='idle'&&leaving){finish('return');throw Error('Cartridge returned to library')}
    throw Error('Invalid callback response');
   }}finally{callbackActive=false}
   throw Error('Cartridge session ended')
  }
  async getHTML(){return serial(()=>view.getHTML())}
  async waitForLoad(){return serial(()=>view.waitForLoad())}
  async present(){insist();presented=true;await end}
  static async loadHTML(t,b){const v=new GameView();await v.loadHTML(t,b);return v.present()}
  static async loadFile(p){const v=new GameView();await v.loadFile(p);return v.present()}
 }
 const shim={name:()=>title,complete(){},setWidget(){throw Error('Use the standalone cartridge for widgets.')},setShortcutOutput(){throw Error('Use classic launch for shortcut output.')}};
 const imports=name=>{insist();if(!importer)throw Error('Import unavailable');let n=String(name),base=entryPath.slice(0,entryPath.lastIndexOf('/')),p=fm.joinPath(base,n.replace(/(\.js)?$/,'.js'));return importer(fm.fileExists(p)?p:n)};
 async function run(){
  try{
   const Async=Object.getPrototypeOf(async function(){}).constructor;
   const invoke=new Async('WebView','Script','Timer','module','importModule',source);
   const task=invoke(GameView,shim,GameTimer,{filename:entryPath,exports:{}},imports);
   const settled=Promise.resolve(task).then(()=>{if(active)finish('finished')},e=>{if(active){error=String(e.message||e);finish('error')}});
   watch().catch(e=>{if(active){error=String(e.message||e);finish('error')}});
   await end;
   // The real native sheet may be closed while a callback is still pending.
   // Never reload a page behind an outstanding native request.
   const completed=await Promise.race([settled.then(()=>true),sleep(1500).then(()=>false)]);
   unsafe=unsafe||queued>0||(!completed&&!closed);
   return {reason,error,reusable:!closed&&!unsafe,closed,save:'best-effort'};
  }catch(e){error=String(e.message||e);finish('error');return {reason,error,reusable:!closed&&queued===0,closed,save:'best-effort'}}
  finally{stopGameTimers();for(const t of hostTimers)try{t.invalidate()}catch(_){}hostTimers.clear()}
 }
 return {run,stop,get pending(){return queued}};
}
return {create,bridge,TAB,SUSPEND,trustedCandidate,OPEN_MS,RETURN,EXIT,LATE};
})();

// Firmware is stored separately from the root Scriptable script. The root bundle
// is a permanent offline recovery image. Only the two official feeds are accepted.
const Firmware=(()=>{
const ROOT='https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/';
const FEEDS={stable:ROOT+'main/Pocket-Arcade/System/firmware-release.json',preview:ROOT+'main/Pocket-Arcade/System/firmware-preview.json'};
const MAX=5*1024*1024, META_MAX=16384, PRODUCT='pocket-arcade-firmware',MARK='// @pocket-arcade-firmware 1 version=';
const versionRE=/^(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})(?:-(alpha|beta|rc)\.(0|[1-9]\d{0,3}))?$/;
function version(v){const m=typeof v==='string'&&versionRE.exec(v);return m?[+m[1],+m[2],+m[3],m[4]?{alpha:0,beta:1,rc:2}[m[4]]:3,+(m[5]||0)]:null}
function compare(a,b){const x=version(a),y=version(b);if(!x||!y)throw Error('Invalid firmware version.');for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]>y[i]?1:-1;return 0}
function parse(doc,channel){
 if(!doc||doc.schema!==1||doc.product!==PRODUCT||!Object.prototype.hasOwnProperty.call(FEEDS,channel)||doc.channel!==channel||!version(doc.version)||channel==='stable'&&doc.version.includes('-'))throw Error('Invalid official firmware manifest.');
 const p=typeof doc.url==='string'&&doc.url.startsWith(ROOT)?doc.url.slice(ROOT.length):'';
 if(!/^[a-f0-9]{40}\/Pocket-Arcade\/pocketArcadeV2\.js$/.test(p)||!Number.isSafeInteger(doc.bytes)||doc.bytes<1||doc.bytes>MAX||!(/^[a-f0-9]{40}$/.test(doc.blob))||!(/^[a-f0-9]{64}$/.test(doc.sha256)))throw Error('Invalid pinned firmware download.');
 return {schema:1,product:PRODUCT,channel,version:doc.version,url:doc.url,bytes:doc.bytes,blob:doc.blob,sha256:doc.sha256,notes:typeof doc.notes==='string'?doc.notes.slice(0,420):''}
}
function verify(meta,source){
 const m=parse(meta,meta?.channel);
 if(typeof source!=='string'||source.length>MAX||!source.slice(0,512).split('\n').includes(MARK+m.version))throw Error('Firmware identity or version does not match.');
 const g=Store.gitBlob(source);if(g.bytes!==m.bytes||g.blob!==m.blob||Security.sha256(source)!==m.sha256)throw Error('Firmware integrity check failed. Nothing installed.');
 return m
}
const Async=Object.getPrototypeOf(async function(){}).constructor;
function compile(source){return new Async('__paFirmwareHosted','__paFirmwareBaseVersion','__paFirmwareReady',source)}
function dir(fm){return fm.joinPath(fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade'),'Firmware')}
function path(fm,name){return fm.joinPath(dir(fm),name)}
function prepare(fm){const d=dir(fm);if(!fm.fileExists(d))fm.createDirectory(d,true);if(!fm.isDirectory(d))throw Error('Firmware folder unavailable.')}
function json(fm,name,max){try{const p=path(fm,name);if(!fm.fileExists(p)||fm.isDirectory(p)||fm.fileSize(p)>max)return null;return JSON.parse(fm.readString(p))}catch(_){return null}}
function write(fm,name,value){prepare(fm);const p=path(fm,name),raw=JSON.stringify(value);if(fm.fileExists(p)&&fm.isDirectory(p))throw Error('Unexpected firmware directory.');fm.writeString(p,raw);if(fm.readString(p)!==raw)throw Error('Firmware storage verification failed.')}
function pointer(fm,i){const p=json(fm,'active-'+i+'.json',META_MAX);return p?.schema===1&&Number.isSafeInteger(p.rev)&&p.rev>=0&&(p.slot===null&&p.sha256===null||[0,1].includes(p.slot)&&typeof p.sha256==='string'&&/^[a-f0-9]{64}$/.test(p.sha256))?p:null}
function slot(fm,i){if(![0,1].includes(i))return null;const r=json(fm,'slot-'+i+'.json',MAX*3+META_MAX);try{if(r?.schema!==1)return null;const meta=verify(r.meta,r.source);return {slot:i,meta,source:r.source}}catch(_){return null}}
function pointers(fm){return [pointer(fm,0),pointer(fm,1)].filter(Boolean).sort((a,b)=>b.rev-a.rev)}
function active(fm,base){
 const ps=pointers(fm);for(const p of ps){if(p.slot===null)return {pointer:p,package:null};const r=slot(fm,p.slot);if(r&&r.meta.sha256===p.sha256){if(compare(r.meta.version,base)<=0)return {pointer:p,package:null};return {pointer:p,package:r}}}
 return {pointer:ps[0]||null,package:null}
}
function activate(fm,r){
 const latest=pointers(fm)[0],rev=(latest?.rev??0)+1;if(!Number.isSafeInteger(rev))throw Error('Firmware revision overflow.');
 const p={schema:1,rev,slot:r?.slot??null,sha256:r?.meta.sha256??null};write(fm,'active-'+(rev%2)+'.json',p);return p
}
function previous(fm,base,current){
 const a=active(fm,base),r=a.package;
 if(!r||compare(r.meta.version,current)!==0)return null;
 const prior=slot(fm,1-r.slot);return prior&&compare(prior.meta.version,base)>0&&compare(prior.meta.version,current)<0?prior:null
}
function summary(fm,base,current){
 const a=active(fm,base),r=a.package,p=r&&previous(fm,base,current);
 return {base,current,active:r?.meta.version||base,rollback:compare(current,base)>0?(p?.meta.version||base):null,preview:true,local:true}
}
async function check(channel,current,fetch=Store.fetchText){
 if(!Object.prototype.hasOwnProperty.call(FEEDS,channel))throw Error('That firmware channel is unavailable.');
 const raw=await fetch(FEEDS[channel],META_MAX);if(typeof raw!=='string'||raw.length>META_MAX)throw Error('Firmware manifest is oversized.');
 const meta=parse(JSON.parse(raw),channel);return compare(meta.version,current)>0?meta:null
}
async function install(fm,meta,current,base,fetch=Store.fetchText){
 const m=parse(meta,meta?.channel);if(compare(m.version,current)<=0)throw Error('Firmware is not newer.');
 const before=active(fm,base);if(compare(before.package?.meta.version||base,current)!==0)throw Error('Firmware changed. Reopen Arcade before updating.');
 const source=await fetch(m.url,MAX);verify(m,source);compile(source);
 const latest=active(fm,base);if((latest.pointer?.rev??null)!==(before.pointer?.rev??null)||compare(latest.package?.meta.version||base,current)!==0)throw Error('Firmware changed during download. Nothing installed.');
 const i=latest.package?1-latest.package.slot:0;
 write(fm,'slot-'+i+'.json',{schema:1,meta:m,source});
 const staged=slot(fm,i);if(!staged||staged.meta.sha256!==m.sha256)throw Error('Staged firmware could not be verified.');
 activate(fm,staged);return m.version
}
function rollback(fm,base,current){
 const a=active(fm,base);if(!a.package||a.package.meta.version!==current)throw Error('No active downloaded firmware to roll back.');
 const prior=previous(fm,base,current);activate(fm,prior);return prior?.meta.version||base
}
function trial(fm,p){const t=json(fm,'trial.json',META_MAX);return t?.schema===1&&t.rev===p.rev&&t.sha256===p.sha256&&['trying','ok'].includes(t.state)?t.state:null}
function markTrial(fm,p,state){write(fm,'trial.json',{schema:1,rev:p.rev,sha256:p.sha256,state})}
async function dispatch(fm,base,{background=false,onFailure=()=>{}}={}){
 const a=active(fm,base);if(!a.package)return false;
 const p=a.pointer,r=a.package,t=trial(fm,p);
 // First boot of a staged release must be a normal launcher run. Widgets and
 // direct shortcuts continue using the embedded firmware until confirmed.
 if(t!=='ok'&&background)return false;
 if(t==='trying'){
  try{rollback(fm,base,r.meta.version)}catch(_){}
  await onFailure('Previous firmware startup did not finish; recovery selected. Reopen Arcade to use it.',false);
  return false
 }
 let acknowledged=t==='ok';
 try{
  const run=compile(r.source);
  if(!acknowledged)markTrial(fm,p,'trying');
  await run(true,base,()=>{if(!acknowledged){markTrial(fm,p,'ok');acknowledged=true}});
  // A new firmware that returns without the library becoming ready is not
  // promoted. Next normal launch safely recovers.
  return true
 }catch(e){
  try{rollback(fm,base,r.meta.version)}catch(_){}
  await onFailure('Firmware could not start. Recovery selected. Reopen Arcade. '+String(e.message||e),true);
  return true
 }
}
return {FEEDS,MAX,MARK,version,compare,parse,verify,compile,active,summary,check,install,rollback,dispatch};
})();

const STORE_CATALOG = {
  "schema": 1,
  "entries": [
    {
      "schema": 1,
      "id": "dead-signal",
      "title": "Dead Signal",
      "genre": "Twin-stick survival",
      "icon": "game",
      "entry": "deadSignal.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Dead-Signal/deadSignal.js",
      "blob": "c953271ae8e34091f8c1154276327a7e0361d3cc",
      "bytes": 1155536
    },
    {
      "schema": 1,
      "id": "pocket-abyss",
      "title": "Pocket Abyss",
      "genre": "Underwater exploration",
      "icon": "game",
      "entry": "pocketAbyss.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Abyss/pocketAbyss.js",
      "blob": "07561b28179876ca9af715291bdee7b2b3d7e4fa",
      "bytes": 51076
    },
    {
      "schema": 1,
      "id": "pocket-angler",
      "title": "Pocket Angler",
      "genre": "Cozy fishing",
      "icon": "pet",
      "entry": "pocketAngler.js",
      "kind": "game",
      "version": "1.1",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Angler/pocketAngler.js",
      "blob": "7c364190821f6130cac4410efc005f8602893882",
      "bytes": 502433
    },
    {
      "schema": 1,
      "id": "pocket-beat",
      "title": "Pocket Beat",
      "genre": "Rhythm arcade",
      "icon": "game",
      "entry": "pocketBeat.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Beat/pocketBeat.js",
      "blob": "800c5346ecfe5f7a5e931368dfab4ef748376422",
      "bytes": 44208
    },
    {
      "schema": 1,
      "id": "pocket-bowling",
      "title": "Pocket Bowling",
      "genre": "3D bowling",
      "icon": "game",
      "entry": "pocketBowling.js",
      "kind": "game",
      "version": "0.3.1",
      "developer": "Adel Sliman",
      "description": "Six modeled alleys, 24 balls with physical attributes, 8 pin sets, 10 flowing ribbon trails, 30 achievements, strike replays and solo/CPU/local bowling. Offline.",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/efa36a3521d019a3ab773e57d6e592cdb33106f4/Pocket-Arcade/Games/Pocket-Bowling/pocketBowling.js",
      "blob": "9b9e8d34eb01cdfc1bbf7c79469fe4ffdcefc778",
      "bytes": 783543
    },
    {
      "schema": 1,
      "id": "pocket-casino",
      "title": "Pocket Casino",
      "genre": "Offline casino games",
      "icon": "game",
      "entry": "pocketCasino.js",
      "kind": "game",
      "version": "1.0.0",
      "developer": "Adel Sliman",
      "description": "Offline Blackjack, Roulette and Slots with fictional chips and original lounge music.",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a723c74276c78794e401762928d54fb26eda8456/Pocket-Arcade/Games/Pocket-Casino/pocketCasino.js",
      "blob": "937a5f96fabe51e28e708868b3a7305a31fabeec",
      "bytes": 299094
    },
    {
      "schema": 1,
      "id": "pocket-chess",
      "title": "Pocket Chess",
      "genre": "3D chess strategy",
      "icon": "puzzle",
      "entry": "pocketChess.js",
      "kind": "game",
      "version": "1.1",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Chess/pocketChess.js",
      "blob": "0e3b182b299b6b65bd3d2d258e6d36d15cba4112",
      "bytes": 855585
    },
    {
      "schema": 1,
      "id": "pocket-depths",
      "title": "Pocket Depths",
      "genre": "Dice roguelike",
      "icon": "dungeon",
      "entry": "pocketDepths.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Depths/pocketDepths.js",
      "blob": "de686a491ebe7ad35f00c8945ff9b3b52f282556",
      "bytes": 94095
    },
    {
      "schema": 1,
      "id": "pocket-forge",
      "title": "Pocket Forge",
      "genre": "Blacksmith crafting",
      "icon": "game",
      "entry": "pocketForge.js",
      "kind": "game",
      "version": "1.0.0",
      "developer": "Adel Sliman",
      "description": "Five interactive crafting stages, commissions, workshop upgrades, a collection and offline sound effects.",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/802b24a2787ee4a75d9afe26a4ddbcff14cff91a/Pocket-Arcade/Games/Pocket-Forge/pocketForge.js",
      "blob": "403dfc0a7df333ec2963f182354fb3a8becd76b0",
      "bytes": 107764
    },
    {
      "schema": 1,
      "id": "pocket-grimoire",
      "title": "Pocket Grimoire",
      "genre": "Card battler",
      "icon": "pet",
      "entry": "pocketGrimoire.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Grimoire/pocketGrimoire.js",
      "blob": "e8c966721dd27f0ca8c34530ff86ed2e9fad20ea",
      "bytes": 64951
    },
    {
      "schema": 1,
      "id": "pocket-kaiju",
      "title": "Pocket Kaiju",
      "genre": "Isometric destruction",
      "icon": "game",
      "entry": "pocketKaiju.js",
      "kind": "game",
      "version": "1.1.0",
      "developer": "Adel Sliman",
      "description": "Original isometric destruction arcade with six districts, three playable kaiju and evolving mutations.",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/542c38722f13b1ac1f5c73a32f2bb6904a9f446d/Pocket-Arcade/Games/Pocket-Kaiju/pocketKaiju.js",
      "blob": "238d39eff06a3a5353446e735fcd926aed5186d5",
      "bytes": 303295
    },
    {
      "schema": 1,
      "id": "pocket-museum",
      "title": "Pocket Museum",
      "genre": "Achievement gallery",
      "icon": "game",
      "entry": "pocketMuseum.js",
      "kind": "museum",
      "version": "2.1.0",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/74219633e2143acf86ab937a3d1870f78426642f/Pocket-Arcade/Museum/pocketMuseum.js",
      "blob": "a6d467b322d81dee95b08a8d3f2146f7981f2106",
      "bytes": 71542,
      "description": "Explore sixteen arcade exhibits, four wings, trophies and game records."
    },
    {
      "schema": 1,
      "id": "pocket-pinball",
      "title": "Pocket Pinball",
      "genre": "Physics arcade",
      "icon": "game",
      "entry": "pocketPinball.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Pinball/pocketPinball.js",
      "blob": "170539564cefce16cc88efa3d500c56f86d66014",
      "bytes": 46672
    },
    {
      "schema": 1,
      "id": "pocket-pool",
      "title": "Pocket Pool",
      "genre": "8-ball billiards",
      "icon": "game",
      "entry": "pocketPool.js",
      "kind": "game",
      "version": "1.5",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Pool/pocketPool.js",
      "blob": "51758b2a0f70dfc21e6984c77e37fc7558f75e5d",
      "bytes": 69219
    },
    {
      "schema": 1,
      "id": "pocket-pursuit",
      "title": "Pocket Pursuit",
      "genre": "Isometric driving",
      "icon": "runner",
      "entry": "pocketPursuit.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Pocket-Pursuit/pocketPursuit.js",
      "blob": "3bc08f5a64f258c9a25335a2c34b4d6d093bcd90",
      "bytes": 46238
    },
    {
      "schema": 1,
      "id": "pocket-rumble",
      "title": "Pocket Rumble",
      "genre": "Robot arena fighter",
      "icon": "game",
      "entry": "pocketRumble.js",
      "kind": "game",
      "version": "1.0.1",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/860e8b7fd3d15f843f14061cada1c9e86a0d9d16/Pocket-Arcade/Games/Pocket-Rumble/pocketRumble.js",
      "blob": "fe46bd3e80a5bed819e89c8c24aaf706b5fa8cb9",
      "bytes": 24436
    },
    {
      "schema": 1,
      "id": "pocket-solitaire",
      "title": "Pocket Solitaire",
      "genre": "Classic card puzzles",
      "icon": "puzzle",
      "entry": "pocketSolitaire.js",
      "kind": "game",
      "version": "1.1.0",
      "developer": "Adel Sliman",
      "description": "Offline Klondike, Spider and Clockwork solitaire with daily deals, undo, hints and win-unlocked themes.",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/f2f22cb74966e5f5240cbf31c242fa6d31c72326/Pocket-Arcade/Games/Pocket-Solitaire/pocketSolitaire.js",
      "blob": "f4896eb38c12d0c201c4acc5d92d11252df481ab",
      "bytes": 43089
    },
    {
      "schema": 1,
      "id": "pocket-squadron",
      "title": "Pocket Squadron",
      "genre": "Vertical arcade shooter",
      "icon": "space",
      "entry": "pocketSquadron.js",
      "kind": "game",
      "version": "0.7.0",
      "developer": "Adel Sliman",
      "description": "Fifteen-mission campaign, twelve aircraft, thirty bosses, and unlockable Endless Survival and Boss Rush with independent flight records.",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/8f23c04602f2c2fa0a10c480f515d1580774c3a7/Pocket-Arcade/Games/Pocket-Squadron/pocketSquadron.js",
      "blob": "7560c642d30e546ac5f8837dbc51593a2bfff0de",
      "bytes": 180369
    },
    {
      "schema": 1,
      "id": "rift-hopper",
      "title": "Rift Hopper",
      "genre": "Endless runner",
      "icon": "runner",
      "entry": "riftHopper.js",
      "kind": "game",
      "version": "1.1",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Rift-Hopper/riftHopper.js",
      "blob": "8f8803727bc5996ee1a68053a1b7b2569560231b",
      "bytes": 9751
    },
    {
      "schema": 1,
      "id": "star-drift",
      "title": "Star Drift",
      "genre": "Space shooter",
      "icon": "space",
      "entry": "stardrift.js",
      "kind": "game",
      "version": "legacy",
      "developer": "Adel Sliman",
      "url": "https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/a6e28eee8828ce3589a5607706565d9b9f4438ad/Pocket-Arcade/Games/Star-Drift/stardrift.js",
      "blob": "80a550d0ea7484a5c493f5deb109b4b7d667c6cf",
      "bytes": 34172
    }
  ]
}
;
const PAGE = "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><title>Pocket Arcade</title>\n<style>\n:root{color-scheme:dark;--shell:#8fc7db;--ink:#172725;--lcd:#bbd59b;--line:#77936a;--dark:#344536}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:#142026;font-family:ui-monospace,Menlo,monospace;color:var(--lcd);user-select:none;-webkit-user-select:none;min-height:100vh;display:flex;justify-content:center}\n.console{width:100%;max-width:480px;display:flex;flex-direction:column;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 0 max(0px,env(safe-area-inset-bottom));min-height:100vh}\n.top{padding:0 12px 10px}.header{display:flex;align-items:center;justify-content:space-between;margin:4px 6px 12px;color:#b9d9d8;font-size:11px;letter-spacing:2px}.light{display:inline-block;width:7px;height:7px;border-radius:50%;background:#a8da86;box-shadow:0 0 8px #a8da86;margin-right:7px}.bezel{background:#263239;padding:13px;border:2px solid #44525a;border-radius:20px 20px 14px 14px;box-shadow:inset 0 0 0 2px #141f25}.screen{background:#bdd49b;color:var(--ink);border:6px solid #121e22;border-radius:7px;padding:13px;min-height:260px;box-shadow:inset 0 0 9px #637b55;position:relative;overflow:hidden}\nh1{font-weight:900;letter-spacing:-1.7px;font-size:28px;margin:0;line-height:1.05}h2{font-size:17px;margin:0 0 12px}.sub{font-size:10px;letter-spacing:1px;margin:5px 0 12px;border-bottom:1px solid #8ba27a;padding-bottom:9px}.screenview{display:none}.screenview.show{display:block}\n.list{display:flex;flex-direction:column;gap:6px;max-height:260px;overflow:auto}.game{border:1px solid #8ba27a;border-radius:4px;background:#c5daa8;color:var(--ink);text-align:left;display:flex;align-items:center;padding:8px;gap:8px;width:100%;min-height:54px;cursor:pointer;font:inherit}.game{text-decoration:none}.game.selected{background:#344b36;color:#e1efc0;border-color:#344b36;box-shadow:2px 2px 0 #82966c}.game .icon{width:36px;height:36px;flex:none;display:grid;place-items:center;background:#789165;color:#e5efd0;border:1px solid #58754c;border-radius:3px;font-size:21px}.game.selected .icon{background:#8aa67a;color:#26392b}.game .info{flex:1;min-width:0}.game .name{font-size:13px;font-weight:bold;word-break:break-word}.game .genre{font-size:10px;opacity:.75;margin-top:3px}.game .arrow{font-size:13px}.status{border-top:1px solid #8ba27a;margin-top:9px;padding-top:8px;font-size:10px;min-height:22px;line-height:1.35;word-break:break-word}\nbutton,input,select{font:inherit}button{cursor:pointer;touch-action:manipulation;color:inherit}button:disabled{opacity:.5}input,select{width:100%;padding:7px;border:1px solid #789265;background:#d8e6b5;border-radius:3px;color:#192920;font-size:12px;user-select:text}label{display:block;font-size:10px;margin-bottom:3px;font-weight:bold}.form{display:grid;gap:7px}.formrow{display:grid;grid-template-columns:1fr 1fr;gap:7px}.actionrow{display:flex;gap:6px;margin-top:7px}.action{flex:1;background:#344b36;color:#e1efc0;border:0;border-radius:3px;padding:9px;font-size:11px;font-weight:bold}.action.secondary{background:#95ad7e;color:#203422}.action.padfocus,input.padfocus,select.padfocus{outline:2px solid #243d30;outline-offset:2px;box-shadow:0 0 0 1px #e6efc9}.action.danger{background:#734940;color:#f0e7cf}.muted{font-size:10px;line-height:1.35;opacity:.75}.empty{text-align:center;font-size:12px;padding:18px 6px}.meta{display:flex;gap:4px;justify-content:space-between;margin-top:8px;color:#91a4a6;font-size:9px}.skin{position:relative;width:100%;aspect-ratio:320/274;margin-top:0;background:#8fc7db;overflow:hidden}.skin img{position:absolute;width:100%;height:100%;object-fit:fill;pointer-events:none;-webkit-user-drag:none}.hit{position:absolute;border:0;background:transparent;z-index:2;border-radius:14%;padding:0;outline:0;touch-action:manipulation;min-width:0}.hit{text-decoration:none}.hit:active,.hit.pressed{background:#ffffff2b;box-shadow:inset 0 0 12px #542a2a40}.hit:focus-visible{outline:2px solid white}.footer{text-align:center;font-size:10px;margin-top:8px;color:#adc4c7;letter-spacing:1px}.hint{margin:6px 0;font-size:10px;line-height:1.4}.selectedGame{padding:9px;background:#a9c18c;border-radius:4px;font-size:13px;line-height:1.4}\n@media(min-width:700px) and (orientation:landscape){.console{max-width:900px;min-height:100vh;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:10px;padding:10px}.skin{max-width:430px;border-radius:12px}.footer{grid-column:1/-1}}\n@media(max-height:730px) and (orientation:portrait){.screen{min-height:205px;padding:9px}.list{max-height:190px}.header{margin-bottom:7px}.top{padding-bottom:6px}.game{min-height:47px;padding:5px}.bezel{padding:9px}.console{justify-content:flex-start}}\n\n/* One cold-start-only, offline pixel boot sequence. All sprites are embedded. */\n.boot-screen[hidden]{display:none!important}\n.boot-screen{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;overflow:hidden;background:#101c31;color:#d9f4ff;isolation:isolate;padding:24px;cursor:pointer;touch-action:manipulation}\n.boot-screen::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:2;opacity:.19;background:repeating-linear-gradient(0deg,transparent 0,transparent 3px,#061020 3px,#061020 4px)}\n.boot-screen::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 40%,#07111e90 100%);z-index:-1}\n.boot-center{display:flex;flex-direction:column;align-items:center;gap:22px;width:100%;transform:translateY(-10px)}\n.boot-mark{width:min(52vw,192px,35vh);aspect-ratio:1;position:relative;filter:drop-shadow(0 12px 0 #08122455)}\n.boot-part{position:absolute;width:100%;height:100%;left:0;top:0;image-rendering:pixelated;opacity:0;pointer-events:none}\n.boot-wordmark{width:min(78vw,300px);height:auto;image-rendering:pixelated;opacity:0}\n.boot-skip{position:absolute;bottom:max(28px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;font-size:10px;letter-spacing:2px;color:#86a4c1;opacity:0;pointer-events:none}\n.boot-screen.running{animation:boot-fade .34s 2.24s both}\n.boot-screen.running .frame-left{animation:boot-left .42s .04s steps(10,end) both}\n.boot-screen.running .frame-right{animation:boot-right .42s .12s steps(10,end) both}\n.boot-screen.running .ribbon-mid{animation:boot-mid .35s .49s steps(9,end) both}\n.boot-screen.running .ribbon-top{animation:boot-top .38s .69s steps(10,end) both}\n.boot-screen.running .ribbon-bottom{animation:boot-bottom .38s .85s steps(10,end) both}\n.boot-screen.running .boot-mark{animation:boot-lock .22s 1.22s steps(4,end) both}\n.boot-screen.running .boot-wordmark{animation:boot-name .30s 1.28s steps(5,end) both}\n.boot-screen.running .boot-skip{animation:boot-name .25s .35s both}\n@keyframes boot-left{from{opacity:0;transform:translate(-70px,-12px)}20%{opacity:1}to{opacity:1;transform:none}}\n@keyframes boot-right{from{opacity:0;transform:translate(70px,12px)}20%{opacity:1}to{opacity:1;transform:none}}\n@keyframes boot-mid{from{opacity:0;transform:translateX(56px)}20%{opacity:1}to{opacity:1;transform:none}}\n@keyframes boot-top{from{opacity:0;transform:translate(-42px,-52px)}20%{opacity:1}to{opacity:1;transform:none}}\n@keyframes boot-bottom{from{opacity:0;transform:translate(42px,52px)}20%{opacity:1}to{opacity:1;transform:none}}\n@keyframes boot-lock{0%,100%{filter:drop-shadow(0 12px 0 #08122455)}50%{filter:drop-shadow(0 0 10px #00baff70)}}\n@keyframes boot-name{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}\n@keyframes boot-fade{from{opacity:1}to{opacity:0}}\n@media(prefers-reduced-motion:reduce){.boot-screen.running{animation:none}.boot-screen.running .boot-part,.boot-screen.running .boot-wordmark,.boot-screen.running .boot-skip{animation:none;opacity:1;transform:none}.boot-screen.running .boot-mark{animation:none}}\n</style></head><body><div id=\"bootScreen\" class=\"boot-screen\" hidden role=\"button\" aria-label=\"Pocket Arcade startup. Tap to skip.\" tabindex=\"0\"><div class=\"boot-center\"><div class=\"boot-mark\" aria-hidden=\"true\"><img class=\"boot-part frame-left\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABU0lEQVR42u3bwQqCQBAG4DG8SOdA6NKxp+lhfYyeoKMXQQi6iQRCnRYMXHXXtZ2Z/edUINh8+88aWkQoFCpWHc+3T+zPkKfauKlDys3/NQFTjZ8uV+qaSjeArXEiomf90JsA7o3vCmBrnlPjuwBIWfXgABIbDwYgKe5BASSv+iYA2xcZSavuBTDXuLRVdwbQEndnAG1xdwLQvOrOI6Cx8VmA8eprirvX/QDNzUe5IQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4Aww9G16AF1TZeZ1XpQ09K1aiFWPxvKi/EmDea96BMYpGEOYRGipbM1BU0+KQ6VhCprdVWApDZIT4axv+9HE0LdeaYidAO+ThxoLsQBLEGsRROwBPvuDlL0hqL7PWIgfga1jIX4EpI/F7vpLY6FyBFwg3q97GgA2CJV7AOfrPqvi9h9CVIr1BTFVtjKXfbmzAAAAAElFTkSuQmCC\" alt=\"\" draggable=\"false\"><img class=\"boot-part frame-right\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABS0lEQVR42u3asQqDMBAG4Ci3FGeh4OLo0/iwfRpHl4LgXFwEOxSL1GgUm+Ry+W+0gtyXP9FqlEKhUD4rK+opK+rJ1/XT2CFSjomICiAvK5WXlbc0JFxGfEbo22Z1zuv5SMQDLBPhEoLdGtC3jerbZjUtbK0P7BLgOg2sAVxAsJsCrqdFEAmwmYbgAJYQOoSzEMECmNJwFCJogH9MCxEAV6ZFEHeBM3cL3X+LPWiS9n5hToBpfRCZANOzgy4FYgF+ExFdAkQ9CgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADtY4dLu/k/TG6Xb/HtN9H6QYGo8mAePQbTa+9XWYpI+6aX8ASY77kR0iFFPcRQBciXvwAFujfmWzJMU46sEA2GycPYCNuAcB4GLUWQK4bpwNgK/G2QD4apzt+wCXzbNaA1w3jkJ96g2KEMKVxcw8QQAAAABJRU5ErkJggg==\" alt=\"\" draggable=\"false\"><img class=\"boot-part ribbon-mid\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAnklEQVR42u3YwRXCQAgFwJCbDaYMi7EMG/RoevCFBeJMBZsP7FuybQAAAAAA5Hocr2+Xs0T1x37ez7hVAL9UtzKE6NTKFUFEx7ldGURUV706iL1zdVaEHd0PmB18TKlUVhAxrWWvDiEmzu2VQaRdaFOCKH8KVwexT5rXjLCXPj07dkPJEtJphyhdRTtsjqUBTPhfcMv7AQAAAAAA+E8n3rRH9BBCd2wAAAAASUVORK5CYII=\" alt=\"\" draggable=\"false\"><img class=\"boot-part ribbon-top\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAzUlEQVR42u3Yyw3CMBBF0RkpRUAj9MHa9bF2H/QRmS6GFUhBsIj8mTG5Z+VNorznj5KIAAAAeMnFjhs8F0ur2Wvs8RjqNePpchIRkdv9sRnL9az/W0Autgn7waMIjRDcswiNFPxbEe/rOhWhEYOPXA0aNfioIjR68N7bovoGaTUbEfznaqgsQmcK3mNb6IzBWxahe/d5pOAtzoddBYRMXXkQLtN8PHV6EVqOEjRWAYND+hUQKGjfAiYI2uxHBgAAAAAAAAAAAAAAAADM5AkqRHr0FOfQ1gAAAABJRU5ErkJggg==\" alt=\"\" draggable=\"false\"><img class=\"boot-part ribbon-bottom\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA1klEQVR42u3Yuw3CMBRGYSNliLAAI2QPJs0e9DQsELYwFQVShMz1fcWcr0p7/hSxUwoAAAAAAAAAAAAAAACAkZ1GCVnutb6fb49nKddzU9t09NiPaIHpn2LTD2Adm2aAvVCP2JABIt5q2ADZY1UHOGJs3zlg3epymfPHNn7/5QehdatpX+eP8X0nwUxDCML1jsLRQ3TE690FIkboDLe5DHkMoRRuexu0GkI53v46rDWEQbjv/wDpEIbhvgNIhnCI9x+gZQSn8LgBvg3hHJ9D5qM1AABjewHsLFbSyLHczQAAAABJRU5ErkJggg==\" alt=\"\" draggable=\"false\"></div><img class=\"boot-wordmark\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAE0AAAAKCAYAAADxVNNkAAABJElEQVR42u1VsRGDMAyUc5S0zJAhoGcNMpmzBj0MwQy09EqRE9EJCSRIiSpber//MbIB7ghHAgCYFkSefJYp0ZjXrDzVpgVRYigvN97La0I1HV7d1pojHktfQZOmfYFm9lmmVNUd7uUBAGhc1R3O43uD4fyEo/rQ57VO6+UH03R4dRPv0GeI8Fi6VxDfgObevFbnG1h4uc5bv6rvKs+DBkOfYVoQZYtFg58m/2M4/1lebX1Ud1SHhlfb82c4hw027Qs0Azp/jJcb4Xlqb49ui8eDJ/6CA6JGrNAehX/w/9Zn9OwX5TnGiz9tzzyRU9vJvPbqSSPfU7Xx/zwojz6tDaVPS3fytAy/DDlGXpLz+N7cZTTXLlQNZ5na47V4ruizOO44GR9q2dBADQAzNgAAAABJRU5ErkJggg==\" alt=\"Pocket Arcade\" draggable=\"false\"></div><div class=\"boot-skip\">TAP TO SKIP</div></div><main class=\"console\">\n<div class=\"top\"><div class=\"header\"><span><i class=\"light\"></i>POCKET ARCADE</span><span>V2.4.0</span></div><div class=\"bezel\"><section class=\"screen\">\n<div id=\"library\" class=\"screenview show\"><h1>CARTRIDGES</h1><div class=\"sub\" id=\"count\">Loading local library…</div><button id=\"resume\" class=\"action\" style=\"display:none;width:100%;margin-bottom:7px\">Continue playing</button><div class=\"actionrow\" style=\"margin-bottom:7px\"><button id=\"storeOpen\" class=\"action secondary\">CARTRIDGE STORE</button><button id=\"filtersOpen\" class=\"action secondary\">FILTER / SORT</button></div><div id=\"games\" class=\"list\"></div><div class=\"status\" id=\"status\">D-pad: select · A / Start: launch</div><button class=\"action secondary\" id=\"cancelLaunch\" style=\"display:none;width:100%;margin-top:5px\">Cancel queued launch</button></div>\n<div id=\"add\" class=\"screenview\"><h2>ADD CARTRIDGE</h2><div class=\"form\"><div><label for=\"installed\">Choose installed script</label><select id=\"installed\"></select></div><div><label for=\"script\">Exact Scriptable script name</label><input id=\"script\" placeholder=\"My Game\" maxlength=\"100\"></div><div><label for=\"title\">Cartridge title</label><input id=\"title\" placeholder=\"My Game\" maxlength=\"40\"></div><div class=\"formrow\"><div><label for=\"genre\">Genre</label><input id=\"genre\" maxlength=\"40\" placeholder=\"Homebrew\"></div><div><label for=\"icon\">Icon</label><select id=\"icon\"><option value=\"game\">Game</option><option value=\"dungeon\">Dungeon</option><option value=\"runner\">Runner</option><option value=\"space\">Space</option><option value=\"puzzle\">Puzzle</option><option value=\"pet\">Pet</option></select></div></div></div><div class=\"actionrow\"><button class=\"action secondary\" id=\"cancelAdd\">Cancel</button><button class=\"action\" id=\"saveAdd\">Add game</button></div><div class=\"hint\" id=\"addStatus\">Registers a shortcut only. Your script stays unchanged.</div></div>\n<div id=\"menu\" class=\"screenview\"><h2>CARTRIDGE OPTIONS</h2><div id=\"selectedGame\" class=\"selectedGame\"></div><div class=\"actionrow\"><button id=\"favorite\" class=\"action\">Favorite</button><button id=\"forgetTrust\" class=\"action secondary\">Forget trust</button></div><div class=\"actionrow\"><button class=\"action\" id=\"refresh\">Refresh library</button><button class=\"action secondary\" id=\"menuAdd\">Add game</button></div><div class=\"actionrow\"><button class=\"action\" id=\"launchAfterClose\">Launch cartridge</button><button class=\"action secondary\" id=\"standalone\">Run standalone</button><button class=\"action danger\" id=\"remove\">Hide game</button><button class=\"action secondary\" id=\"closeMenu\">Back</button></div><div class=\"actionrow\"><button class=\"action secondary\" id=\"systemOpen\">System / saves</button><button class=\"action\" id=\"menuStore\">Store (SELECT)</button><button class=\"action secondary\" id=\"menuFilters\">Filter</button></div><div class=\"hint\">Hiding only removes the shortcut, not the actual script or saved game.</div></div><div id=\"system\" class=\"screenview\"><h2>SYSTEM / SAVES</h2><div class=\"hint\">Back up your official cartridge and museum checkpoints. Existing saves are never moved or replaced.</div><div class=\"actionrow\"><button id=\"backup\" class=\"action\">Create backup</button><button id=\"restore\" class=\"action secondary\">Restore missing</button></div><div class=\"actionrow\"><button id=\"migrationOpen\" class=\"action\">Migration assistant (SELECT)</button><button id=\"systemBack\" class=\"action secondary\">Back</button></div><div class=\"actionrow\"><button id=\"settingsOpen\" class=\"action\">Settings</button><button id=\"infoOpen\" class=\"action secondary\">System info</button><button id=\"savesOpen\" class=\"action secondary\">Save overview</button></div><div class=\"actionrow\"><button id=\"diagnosticsOpen\" class=\"action secondary\">Diagnostics</button><button class=\"action\" id=\"firmwareOpen\">Firmware updates</button></div><div id=\"systemStatus\" class=\"status\"></div></div>\n<div id=\"store\" class=\"screenview\"><h2>CARTRIDGE STORE</h2><div class=\"actionrow\"><button class=\"action\" id=\"storeRefresh\">Check for updates</button><button class=\"action secondary\" id=\"sourcesOpen\">Sources</button></div><div id=\"storeList\" class=\"list\" style=\"margin-top:8px\"></div><div id=\"storeDetails\" class=\"hint\"></div><div class=\"actionrow\"><button id=\"storeInstall\" class=\"action\">Install</button><button id=\"storeUninstall\" class=\"action danger\">Archive</button><button id=\"storeBack\" class=\"action secondary\">Back</button></div><div id=\"storeStatus\" class=\"status\"></div><div class=\"hint\">↑ ↓ Cartridge · ← → Action · A Confirm · B Back · SELECT Sources</div></div>\n<div id=\"sources\" class=\"screenview\"><h2>COMMUNITY SOURCES</h2><div class=\"hint\">Only add catalogs from developers you trust. Installed code still requires approval before running.</div><label for=\"sourceURL\">Raw GitHub catalog JSON URL</label><input id=\"sourceURL\" placeholder=\"https://raw.githubusercontent.com/…\" maxlength=\"400\"><div class=\"actionrow\"><button class=\"action\" id=\"sourceAdd\">Add source</button><button class=\"action secondary\" id=\"sourcesBack\">Back</button></div><div id=\"sourceList\" class=\"list\"></div><div id=\"sourceStatus\" class=\"status\"></div><div class=\"hint\">↑ ↓ Source · A Remove / confirm · START Add URL · B Back</div></div>\n<div id=\"migration\" class=\"screenview\"><h2>MIGRATION ASSISTANT</h2><div class=\"hint\">Copy first. Test the folder cartridge and saved progress. Archive originals only if you no longer need their standalone widgets or shortcuts.</div><div class=\"actionrow\"><button id=\"migrationScan\" class=\"action secondary\">Scan</button><button id=\"migrationBulk\" class=\"action\">Copy missing</button></div><div id=\"migrationList\" class=\"list\" style=\"margin-top:7px\"></div><div id=\"migrationDetails\" class=\"hint\"></div><div class=\"actionrow\"><button id=\"migrationCopy\" class=\"action\">Copy</button><button id=\"migrationTest\" class=\"action\">Test folder</button><button id=\"migrationArchive\" class=\"action danger\">Archive</button><button id=\"migrationRestore\" class=\"action\">Restore</button></div><div class=\"actionrow\"><button id=\"migrationCancel\" class=\"action secondary\">Cancel queue</button><button id=\"migrationBack\" class=\"action secondary\">Back</button></div><div id=\"migrationStatus\" class=\"status\"></div><div class=\"hint\">↑ ↓ Script · ← → Action · A Confirm · B Back</div></div>\n<div id=\"welcome\" class=\"screenview\"><h1>WELCOME</h1><div class=\"sub\">POCKET ARCADE V2</div><div class=\"hint\">Your games stay yours. Install cartridges from the store or copy your existing scripts with Migration Assistant. Nothing moves until you choose it.</div><div class=\"form\"><button id=\"welcomeStore\" class=\"action\">Browse cartridge store</button><button id=\"welcomeMigrate\" class=\"action\">Migrate existing games</button><button id=\"welcomeLibrary\" class=\"action secondary\">Open library / skip</button></div><div id=\"welcomeStatus\" class=\"status\"></div></div>\n<div id=\"filters\" class=\"screenview\"><h2>LIBRARY FILTERS</h2><label for=\"searchGames\">Search title or genre</label><input id=\"searchGames\" placeholder=\"Search…\" maxlength=\"60\"><div class=\"form\"><button id=\"genreCycle\" class=\"action secondary\">Genre: all</button><button id=\"favFilter\" class=\"action secondary\">Favorites: all</button><button id=\"sortCycle\" class=\"action secondary\">Sort: favorites</button><button id=\"filtersClear\" class=\"action secondary\">Clear filters</button><button id=\"filtersBack\" class=\"action\">Show library</button></div><div id=\"filterStatus\" class=\"status\"></div></div>\n<div id=\"settings\" class=\"screenview\"><h2>SYSTEM SETTINGS</h2><div class=\"form\"><button id=\"launchPref\" class=\"action\">Launch: folder preferred</button><button id=\"seamlessPref\" class=\"action\">Seamless launch: OFF</button><button id=\"offlinePref\" class=\"action\">Offline mode: off</button><button id=\"settingsSort\" class=\"action secondary\">Sort: favorites</button><button id=\"guideOpen\" class=\"action secondary\">Setup guide</button><button id=\"settingsBack\" class=\"action secondary\">Back</button></div><div class=\"hint\">Seamless launch runs compatible, previously approved folder cartridges. Turn it off to use the original queue + Done flow. New or changed games still need approval. Offline mode disables store downloads and network checks.</div><div id=\"settingsStatus\" class=\"status\"></div></div>\n<div id=\"firmware\" class=\"screenview\"><h2>FIRMWARE UPDATES</h2><div id=\"firmwareInfo\" class=\"selectedGame\" style=\"white-space:pre-line\"></div><div id=\"firmwareDetails\" class=\"hint\" style=\"white-space:pre-line\"></div><div class=\"form\"><button id=\"firmwareCheck\" class=\"action\">Check for updates</button><button id=\"firmwarePreview\" class=\"action secondary\">Check preview (testing)</button><button id=\"firmwareInstall\" class=\"action\">Install update</button><button id=\"firmwareRollback\" class=\"action secondary\">Roll back firmware</button><button id=\"firmwareCancel\" class=\"action secondary\">Cancel queued operation</button><button id=\"firmwareBack\" class=\"action secondary\">Back</button></div><div id=\"firmwareStatus\" class=\"status\"></div></div><div id=\"sysinfo\" class=\"screenview\"><h2>SYSTEM INFORMATION</h2><div id=\"infoText\" class=\"selectedGame\" style=\"white-space:pre-line\"></div><div class=\"actionrow\"><button id=\"infoRefresh\" class=\"action\">Refresh</button><button id=\"infoBack\" class=\"action secondary\">Back</button></div></div>\n<div id=\"saves\" class=\"screenview\"><h2>SAVE OVERVIEW</h2><div class=\"hint\">Native checkpoint files only. WebView-only progress and community saves are not included.</div><div id=\"saveList\" class=\"list\"></div><div class=\"actionrow\"><button id=\"savesRefresh\" class=\"action\">Refresh</button><button id=\"savesBack\" class=\"action secondary\">Back</button></div></div>\n<div id=\"diagnostics\" class=\"screenview\"><h2>DIAGNOSTICS</h2><div class=\"hint\">Review this report before sharing it with a bug report. Nothing is transmitted automatically.</div><textarea readonly id=\"diagnosticText\" aria-label=\"Diagnostic report\" style=\"width:100%;height:180px;resize:vertical;background:#d8e6b5;color:#172725;border:1px solid #789265;border-radius:3px;padding:6px;font:11px ui-monospace,Menlo,monospace;user-select:text;-webkit-user-select:text\"></textarea><div class=\"actionrow\"><button id=\"diagnosticsRefresh\" class=\"action secondary\">Refresh</button><button id=\"diagnosticsCopy\" class=\"action\">Copy report</button><button id=\"diagnosticsBack\" class=\"action secondary\">Back</button></div><div id=\"diagnosticStatus\" class=\"status\"></div></div>\n</section><div class=\"meta\"><span>LOCAL CARTRIDGE SYSTEM</span><span>V2.4.0</span></div></div></div>\n<div class=\"skin\" id=\"skin\"><img src=\"data:image/jpeg;base64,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\" alt=\"Supplied handheld controller skin\"><div id=\"buttons\"></div></div>\n<div class=\"footer\">D-PAD · A START · SELECT ADD · MENU OPTIONS</div>\n</main>\n<script>\n'use strict';\nconst $=id=>document.getElementById(id);let model={games:[],scripts:[],last:null,queuedLaunch:null,warnings:[]},selected=0,page='library',waiting=null,queued=null,busy=false,status='',storeSelected=null,storeConfirm=null,storeFocus='storeInstall',sourceSelected=0,sourceConfirm=null,migrationSelected=null,migrationFocus='migrationCopy',query='',genreFilter='',onlyFavorites=false,menuFocus=null,welcomeTarget=null,saveSelected=0;\nlet bootActive=false,bootSeen=false,bootStarted=false,bootStartTimer=null,bootEndTimer=null;\nfunction finishBoot(){\n if(!bootActive)return;bootActive=false;\n if(bootStartTimer!==null)clearTimeout(bootStartTimer);if(bootEndTimer!==null)clearTimeout(bootEndTimer);\n bootStartTimer=bootEndTimer=null;const screen=$('bootScreen');screen.hidden=true;screen.classList.toggle('running',false)\n}\nfunction startBoot(){\n if(!bootActive||bootStarted)return;bootStarted=true;\n if(bootStartTimer!==null)clearTimeout(bootStartTimer);bootStartTimer=null;\n $('bootScreen').classList.toggle('running',true);\n const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;\n bootEndTimer=setTimeout(finishBoot,reduced?420:2640)\n}\nfunction armBoot(){\n if(bootSeen)return;bootSeen=true;bootActive=true;const screen=$('bootScreen');screen.hidden=false;\n screen.onclick=finishBoot;\n // A native poll begins the animation after presentation; the local\n // fallback keeps the boot screen from ever blocking the library.\n bootStartTimer=setTimeout(startBoot,650)\n}\nconst runURL=name=>'scriptable:///run?scriptName='+encodeURIComponent(name);\nconst icons={dungeon:'▤',runner:'⚡',space:'✦',puzzle:'▦',pet:'♥',game:'◆'};\nfunction send(a,quiet=false){if(busy||bootActive)return;busy=true;status=a.type==='launchAfterClose'||a.type==='standalone'?(prefs().seamless&&a.type==='launchAfterClose'?'Opening cartridge…':'Queueing cartridge…'):'Updating library…';if(!quiet)render();if(waiting){let cb=waiting;waiting=null;cb(a)}else queued=a}\nfunction noteLaunch(g){if(!g||busy||model.queuedLaunch===g.script)return false;send({type:'launchAfterClose',script:g.script});return true;}\nwindow.takeAction=()=>{if(bootActive){startBoot();return \"\"}const a=queued;queued=null;return a?JSON.stringify(a):''};\nconst sortNames={favorites:'Favorites first',az:'A–Z',za:'Z–A',genre:'Genre',recent:'Last played first'};\nconst sortModes=Object.keys(sortNames);\nfunction prefs(){return model.settings||{sort:'favorites',launch:'folder',offline:false,seamless:true}}\nfunction visibleGames(){let rows=(model.games||[]).filter(g=>(!query||(g.title+' '+g.genre).toLowerCase().includes(query.toLowerCase()))&&(!genreFilter||g.genre===genreFilter)&&(!onlyFavorites||g.favorite));const sort=prefs().sort;const names=(a,b)=>a.title.localeCompare(b.title);if(sort==='az')rows.sort(names);if(sort==='za')rows.sort((a,b)=>names(b,a));if(sort==='genre')rows.sort((a,b)=>a.genre.localeCompare(b.genre)||names(a,b));if(sort==='recent')rows.sort((a,b)=>Number(b.script===model.last)-Number(a.script===model.last));return rows}\nfunction chosen(){return visibleGames()[selected]||null}\nfunction primaryAction(){const g=chosen();return {game:g,queued:!!g&&model.queuedLaunch===g.script,continuing:!!g&&model.last===g.script}}\nfunction cycleSort(){const i=sortModes.indexOf(prefs().sort);send({type:'settings',patch:{sort:sortModes[(Math.max(0,i)+1)%sortModes.length]}})}\nfunction cycleGenre(){const genres=['',...new Set((model.games||[]).map(g=>g.genre))];genreFilter=genres[(Math.max(0,genres.indexOf(genreFilter))+1)%genres.length];selected=0;render()}\nfunction bytesLabel(n){return Number.isFinite(n)?n>=1024*1024?(n/1024/1024).toFixed(2)+' MiB':Math.round(n/1024)+' KiB':'—'}\nfunction filterOpen(){show('filters');$('searchGames').value=query}\nfunction inspectPage(p){show(p);send({type:'systemInspect'})}\nfunction onboarding(target){welcomeTarget=target;send({type:'onboard'})}\n\nfunction show(name){page=name;menuFocus=null;storeConfirm=null;sourceConfirm=null;storeFocus='storeInstall';render()}\nfunction select(n){const nGames=visibleGames().length;if(!nGames)return;selected=(n+nGames)%nGames;render()}\nfunction launch(){const g=chosen();if(!g){if(model.games.length)filterOpen();else openAdd();return}noteLaunch(g)}\nfunction storeRow(){return (model.store||[]).find(x=>x.id===storeSelected)}\nfunction storeGame(e){return e&&model.games.find(g=>g.script==='cart:'+e.id)}\nfunction storeActions(){return ['storeInstall','storeUninstall','storeRefresh','sourcesOpen','storeBack'].filter(id=>!$(id).disabled)}\nfunction moveStore(delta){const rows=model.store||[];if(!rows.length)return;let i=rows.findIndex(x=>x.id===storeSelected);storeSelected=rows[(Math.max(0,i)+delta+rows.length)%rows.length].id;storeFocus='storeInstall';storeConfirm=null;render()}\nfunction cycleStore(delta){const actions=storeActions();if(!actions.length)return;const i=actions.indexOf(storeFocus);storeFocus=actions[(Math.max(0,i)+delta+actions.length)%actions.length];storeConfirm=null;render()}\nfunction storeActivate(){const id=storeFocus;if(id&&!$(id).disabled)$(id).onclick?.()}\nfunction sourceActivate(){const url=(model.sources||[])[sourceSelected];if(!url){$('sourceURL').focus?.();return}if(sourceConfirm!==url){sourceConfirm=url;render();return}sourceConfirm=null;send({type:'sourceRemove',url})}\nfunction move(delta){if(busy)return;if(page==='library')select(selected+delta);else if(page==='store')moveStore(delta);else if(page==='sources'){const n=(model.sources||[]).length;if(n){sourceSelected=(sourceSelected+delta+n)%n;sourceConfirm=null;render()}}}\nfunction openAdd(){if(busy)return;status='';$('script').value='';$('title').value='';$('genre').value='';$('icon').value='game';show('add');renderInstalled()}\nfunction renderInstalled(){\n const sel=$('installed');sel.replaceChildren();const first=document.createElement('option');first.value='';first.textContent='Enter name manually';sel.append(first);\n for(const script of model.scripts){const o=document.createElement('option');o.value=script;o.textContent=script;sel.append(o)}\n}\nfunction saveAdd(){const name=$('script').value.trim();if(!name){$('addStatus').textContent='Enter the exact script name first.';return}send({type:'add',entry:{script:name,title:$('title').value,genre:$('genre').value,icon:$('icon').value}})}\nfunction migrationRow(){return (model.migration||[]).find(r=>r.key===migrationSelected)}\nconst migrationActions=['migrationCopy','migrationTest','migrationArchive','migrationRestore','migrationBulk','migrationScan','migrationCancel','migrationBack'];\nfunction migrationMove(delta){const rows=model.migration||[];if(!rows.length)return;let i=rows.findIndex(r=>r.key===migrationSelected);migrationSelected=rows[(Math.max(0,i)+delta+rows.length)%rows.length].key;migrationFocus='migrationCopy';render()}\nfunction migrationCycle(delta){const a=migrationActions.filter(id=>!$(id).disabled);if(!a.length)return;const i=a.indexOf(migrationFocus);migrationFocus=a[(Math.max(0,i)+delta+a.length)%a.length];render()}\nfunction openMigration(){if(busy)return;status='';show('migration');send({type:'migrationScan'})}\nconst menuPages={welcome:['welcomeStore','welcomeMigrate','welcomeLibrary'],menu:['favorite','forgetTrust','refresh','menuAdd','launchAfterClose','standalone','remove','systemOpen','menuStore','menuFilters','closeMenu'],system:['backup','restore','migrationOpen','settingsOpen','infoOpen','savesOpen','diagnosticsOpen','firmwareOpen','systemBack'],settings:['launchPref','seamlessPref','offlinePref','settingsSort','guideOpen','settingsBack'],filters:['searchGames','genreCycle','favFilter','sortCycle','filtersClear','filtersBack'],firmware:['firmwareCheck','firmwarePreview','firmwareInstall','firmwareRollback','firmwareCancel','firmwareBack'],sysinfo:['infoRefresh','infoBack'],saves:['savesRefresh','savesBack'],diagnostics:['diagnosticsRefresh','diagnosticsCopy','diagnosticsBack'],add:['installed','script','title','genre','icon','saveAdd','cancelAdd']};\nfunction menuActions(){return (menuPages[page]||[]).filter(id=>!$(id).disabled)}\nfunction menuCycle(delta){const a=menuActions();if(!a.length)return;const index=a.indexOf(menuFocus);menuFocus=a[(Math.max(0,index)+delta+a.length)%a.length];render()}\nfunction menuActivate(){const id=menuFocus;if(!id||$(id).disabled)return;if(['INPUT','SELECT','TEXTAREA'].includes($(id).tagName)||['searchGames','installed','script','title','genre','icon'].includes(id)){$(id).focus?.();return}$(id).onclick?.()}\nfunction menuBack(){if(page==='welcome')onboarding('library');else if(page==='firmware'&&model.queuedLaunch)send({type:'cancelLaunch'});else show(({menu:'library',system:'menu',settings:'system',filters:'library',sysinfo:'system',firmware:'system',saves:'system',diagnostics:'system',add:'library'})[page]||'library')}\nfunction press(key){\n if(bootActive){finishBoot();return}\n if(busy)return;\n if(page==='migration'){\n  if(model.queuedLaunch){if(key==='b')send({type:'cancelLaunch'});return}\n  if(key==='up'||key==='down')migrationMove(key==='up'?-1:1);\n  else if(['left','right','l','r'].includes(key))migrationCycle(key==='left'||key==='l'?-1:1);\n  else if(key==='a'||key==='start'){if(!$(migrationFocus).disabled)$(migrationFocus).onclick?.()}\n  else if(key==='b'){if(model.queuedLaunch)send({type:'cancelLaunch'});else show('system')}\n  else if(key==='select')send({type:'migrationScan'});\n  else if(key==='menu')show('menu');\n  return;\n }\n if(page==='system'&&key==='select'){openMigration();return}\n if(page==='store'){\n  if(key==='up'||key==='down')move(key==='up'?-1:1);\n  else if(key==='left'||key==='right'||key==='l'||key==='r')cycleStore(key==='left'||key==='l'?-1:1);\n  else if(key==='a'||key==='start')storeActivate();\n  else if(key==='b'){if(storeConfirm){storeConfirm=null;render()}else show('library')}\n  else if(key==='select')show('sources');\n  else if(key==='menu')show('menu');\n  return;\n }\n if(page==='sources'){\n  if(key==='up'||key==='left'||key==='l')move(-1);\n  else if(key==='down'||key==='right'||key==='r')move(1);\n  else if(key==='a')sourceActivate();\n  else if(key==='start'){if(($('sourceURL').value||'').trim())$('sourceAdd').onclick();else $('sourceURL').focus?.()}\n  else if(key==='b'){if(sourceConfirm){sourceConfirm=null;render()}else show('store')}\n  else if(key==='select')$('sourceURL').focus?.();\n  else if(key==='menu')show('menu');\n  return;\n }\n if(page==='menu'&&key==='select'){$('storeOpen').onclick();return}\n if(menuPages[page]){\n  if(page==='saves'&&(key==='up'||key==='down')){const total=(model.systemInfo?.saves||[]).length;if(total){saveSelected=(saveSelected+(key==='up'?-1:1)+total)%total;render()}return}\n  if(['up','left','l','down','right','r'].includes(key))menuCycle(['up','left','l'].includes(key)?-1:1);\n  else if(key==='a'||key==='start'){if(page==='add'&&key==='start')saveAdd();else menuActivate()}\n  else if(key==='b')menuBack();\n  else if(key==='select'&&page==='filters')$('searchGames').focus?.();\n  else if(key==='menu')show('menu');\n  return;\n }\n if(key==='up'||key==='left'||key==='l')move(-1);\n if(key==='down'||key==='right'||key==='r')move(1);\n if(key==='a'||key==='start'){if(page==='library')launch();else if(page==='add')saveAdd();else show('library')}\n if(key==='b'){if(page!=='library')show('library')}\n if(key==='select')openAdd();\n if(key==='menu'){if(page==='menu')show('library');else show('menu')}\n}\nconst hitboxes=[\n ['up',48,58,51,43],['down',48,145,51,43],['left',7,101,45,45],['right',95,101,43,45],\n ['a',241,62,64,64],['b',176,121,64,64],['l',0,0,97,29],['r',224,0,96,29],\n ['start',172,202,30,29],['select',120,202,30,29],['menu',8,203,29,35]\n];\nconst launchLinks=[];\nfor(const [key,x,y,w,h] of hitboxes){\n const isLaunch=key==='a'||key==='start';const e=document.createElement(isLaunch?'a':'button');e.className='hit';\n e.setAttribute('aria-label',key==='a'?'A: select or confirm':key==='start'?'Start: confirm':key==='select'?'Select: add cartridge':key==='menu'?'Menu options':key.toUpperCase());\n Object.assign(e.style,{left:x/320*100+'%',top:y/274*100+'%',width:w/320*100+'%',height:h/274*100+'%'});\n if(isLaunch){launchLinks.push(e);e.onclick=event=>{event&&event.preventDefault();press(key);}}\n else e.onclick=()=>press(key);\n $('buttons').append(e)\n}\nfunction renderStore(){\n const rows=model.store||[],list=$('storeList');list.replaceChildren();\n if(!rows.some(e=>e.id===storeSelected))storeSelected=rows[0]?.id||null;\n for(const e of rows){const b=document.createElement('button');b.className='game'+(e.id===storeSelected?' selected':'');b.disabled=busy;b.textContent=e.title+' · '+e.version+' — '+e.detail;b.onclick=()=>{storeSelected=e.id;storeFocus='storeInstall';storeConfirm=null;render()};list.append(b)}\n const e=storeRow(),game=storeGame(e);$('storeDetails').textContent=e?e.developer+' · '+(e.official?'Official':e.source.split('/').slice(3,5).join('/'))+' · '+bytesLabel(e.bytes)+' · Installed: '+(e.installedVersion||'—')+' · '+(e.description||'')+(storeConfirm?' · Tap again to confirm.':''):'Check for available cartridges.';\n $('storeInstall').textContent=storeConfirm==='storeInstall'?'Confirm '+(e?.state==='update'?'update':'install'):e?.hidden&&e.state!=='install'?'Show in library':e?.state==='update'?(prefs().offline&&game?'Play (offline)':'Update'):e?.state==='install'?(prefs().offline&&game?'Play (offline)':'Install'):game?'Play':e?.state==='current'?'Installed':e?.state==='manual'?'Unavailable':'Install';$('storeInstall').disabled=busy||!e||(!e.hidden&&!game&&!['install','update'].includes(e.state))||(prefs().offline&&['install','update'].includes(e.state)&&!game&&!(e.hidden&&e.state!=='install'));\n $('storeUninstall').textContent=storeConfirm==='storeUninstall'?'Confirm archive':'Archive';$('storeUninstall').disabled=busy||!e?.removable;$('storeRefresh').disabled=busy;$('sourceAdd').disabled=busy;\n $('storeStatus').textContent=busy?'Working…':(status||model.storeStatus||'')+' · '+(model.networkStatus||'Not checked');$('sourceStatus').textContent=$('storeStatus').textContent;\n const actions=storeActions();if(!busy&&!actions.includes(storeFocus))storeFocus=actions[0]||'storeRefresh';for(const id of ['storeInstall','storeUninstall','storeRefresh','sourcesOpen','storeBack'])$(id).classList.toggle('padfocus',page==='store'&&id===storeFocus&&!busy);\n const active=list.children[rows.findIndex(x=>x.id===storeSelected)];if(active&&page==='store')active.scrollIntoView?.({block:'nearest',inline:'nearest'});\n const sl=$('sourceList'),sources=model.sources||[];sourceSelected=Math.max(0,Math.min(sources.length-1,sourceSelected));sl.replaceChildren();sources.forEach((url,i)=>{const b=document.createElement('button');b.className='game'+(i===sourceSelected?' selected':'');b.textContent=(sourceConfirm===url?'Confirm remove · ':'Remove source · ')+url.split('/').slice(3,5).join('/');b.disabled=busy;b.onclick=()=>{sourceSelected=i;sourceActivate()};sl.append(b)});if(page==='sources')sl.children[sourceSelected]?.scrollIntoView?.({block:'nearest',inline:'nearest'});\n}\nfunction storeClick(type){if(busy||!storeSelected)return;storeFocus=type==='storeInstall'?'storeInstall':'storeUninstall';if(storeConfirm!==type){storeConfirm=type;render();return}storeConfirm=null;send({type,id:storeSelected})}\nfunction renderMigration(){\n const rows=model.migration||[],list=$('migrationList');list.replaceChildren();if(!rows.some(r=>r.key===migrationSelected))migrationSelected=rows[0]?.key||null;\n for(const r of rows){const b=document.createElement('button');b.className='game'+(r.key===migrationSelected?' selected':'');b.disabled=busy;b.textContent=r.title+' · '+r.file+' · '+r.label+' — '+r.detail;b.onclick=()=>{migrationSelected=r.key;migrationFocus='migrationCopy';render()};list.append(b)}\n const r=migrationRow(),locked=busy||!!model.queuedLaunch;$('migrationDetails').textContent=r?(r.widget?'Widget capable · ':'')+(r.webStorage?'WebView storage detected · ':'')+(r.same===false?'Folder is a different build. ':'')+r.detail:'No scripts selected. Scan to begin.';\n $('migrationCopy').disabled=locked||!r||!(r.canCopy||r.canChoose);$('migrationTest').disabled=locked||!r?.canTest;$('migrationArchive').disabled=locked||!r?.canArchive;$('migrationRestore').disabled=locked||!r?.canRestore;$('migrationBulk').disabled=locked||!rows.some(r=>r.canCopy);$('migrationScan').disabled=locked;$('migrationCancel').disabled=busy||!model.queuedLaunch;$('migrationCancel').style.display=model.queuedLaunch?'block':'none';$('migrationBack').disabled=locked;\n const actions=migrationActions.filter(id=>!$(id).disabled);if(!busy&&!actions.includes(migrationFocus))migrationFocus=actions[0]||'migrationScan';for(const id of migrationActions)$(id).classList.toggle('padfocus',page==='migration'&&id===migrationFocus&&!busy);\n $('migrationStatus').textContent=busy?'Working…':status||model.migrationStatus||'';const active=list.children[rows.findIndex(r=>r.key===migrationSelected)];if(active&&page==='migration')active.scrollIntoView?.({block:'nearest',inline:'nearest'});\n}\nfunction renderBeta(){\n const p=prefs(),info=model.systemInfo,f=model.firmware||{},fw=f.available,queuedFW=['firmwareInstall','firmwareRollback'].includes(model.queuedLaunch);\n $('firmwareInfo').textContent='Running '+(f.current||model.version||'—')+'\\nRecovery image: '+(f.base||'—');\n $('firmwareDetails').textContent=fw?'Available '+fw.version+' · '+bytesLabel(fw.bytes)+' · '+fw.channel+'\\n'+fw.notes:'Check the official release channel. Updates install locally; reopen Arcade to activate.';\n $('firmwareCheck').disabled=busy||p.offline||queuedFW;$('firmwarePreview').style.display=f.preview?'block':'none';$('firmwarePreview').disabled=busy||p.offline||!f.preview||queuedFW;\n $('firmwareInstall').disabled=busy||p.offline||!fw||queuedFW;$('firmwareInstall').textContent=fw?'Install '+fw.version:'Install update';\n $('firmwareRollback').disabled=busy||!f.rollback||queuedFW;$('firmwareRollback').textContent=f.rollback?'Roll back to '+f.rollback:'Roll back firmware';\n $('firmwareCancel').style.display=queuedFW?'block':'none';$('firmwareCancel').disabled=busy||!queuedFW;$('firmwareBack').disabled=busy||queuedFW;$('firmwareStatus').textContent=page==='firmware'?status:'';\n\n $('genreCycle').textContent='Genre: '+(genreFilter||'All');$('favFilter').textContent='Favorites: '+(onlyFavorites?'Only favorites':'All');$('sortCycle').textContent=$('settingsSort').textContent='Sort: '+(sortNames[p.sort]||sortNames.favorites);$('filterStatus').textContent=visibleGames().length+' matching entries';$('launchPref').textContent='Launch: '+(p.launch==='standalone'?'Standalone preferred':'Folder preferred');$('offlinePref').textContent='Offline mode: '+(p.offline?'ON':'OFF');$('seamlessPref').textContent='Seamless launch: '+(p.seamless?'ON':'OFF');\n $('settingsStatus').textContent=page==='settings'?status:'';$('welcomeStatus').textContent=page==='welcome'?status:'';\n $('infoText').textContent=info?['Firmware '+info.version,'Cartridge schema 1','Games: '+info.games+' · Museum: '+(info.museum?'Installed':'Not installed'),'Folder cartridges: '+info.folders,'Downloaded entry files: '+info.available+' · '+bytesLabel(info.bytes),'Local backups: '+info.backups,'Community sources: '+(model.sources||[]).length,'Catalog: '+(model.networkStatus||'Not checked')].join('\\n'):'Inspecting local storage…';\n const saves=info?.saves||[],sl=$('saveList');sl.replaceChildren();saveSelected=Math.max(0,Math.min(saves.length-1,saveSelected));saves.forEach((r,i)=>{const b=document.createElement('button');b.className='game'+(i===saveSelected?' selected':'');b.textContent=r.title+' · '+r.count+'/2 files · '+bytesLabel(r.bytes);b.onclick=()=>{saveSelected=i;render()};sl.append(b)});if(page==='saves')sl.children[saveSelected]?.scrollIntoView?.({block:'nearest',inline:'nearest'});\n $('diagnosticText').value=model.diagnosticReport||'Generate a report to review.';$('diagnosticsCopy').disabled=busy||!model.diagnosticReport;$('diagnosticsRefresh').disabled=busy;$('diagnosticStatus').textContent=page==='diagnostics'?status:'';const ids=menuActions();if(!busy&&!ids.includes(menuFocus))menuFocus=ids[0]||null;for(const a of Object.values(menuPages))for(const id of a)$(id).classList.toggle('padfocus',id===menuFocus&&!busy&&ids.includes(id));\n}\nfunction render(){\n for(const id of ['library','add','menu','system','store','sources','migration','welcome','filters','settings','firmware','sysinfo','saves','diagnostics'])$(id).classList.toggle('show',id===page);\n $('status').textContent=status||(model.warnings?.length?model.warnings[0]:'D-pad: select · A / Start: launch');\n for(const link of launchLinks)link.href='#'\n $('cancelLaunch').style.display=model.queuedLaunch?'block':'none';const visible=visibleGames();selected=Math.max(0,Math.min(visible.length-1,selected));const total=model.games.filter(g=>g.kind!=='museum').length;$('count').textContent=(query||genreFilter||onlyFavorites?visible.filter(g=>g.kind!=='museum').length+'/'+total:total)+' CARTRIDGES · V2.4.0';\n const primary=primaryAction();$('resume').style.display=primary.game?'block':'none';$('resume').disabled=busy||primary.queued;$('resume').textContent=primary.game?(primary.queued?'QUEUED · ':primary.continuing?'CONTINUE · ':'PLAY · ')+primary.game.title:'Play cartridge';const list=$('games');list.replaceChildren();\n if(!visible.length){const el=document.createElement('div');el.className='empty';el.textContent=model.games.length?'No matching cartridges. Clear filters.':'No cartridges yet. Open the store or press SELECT.';list.append(el)}\n visible.forEach((g,i)=>{\n   const b=document.createElement(i===selected?'a':'button');b.className='game'+(i===selected?' selected':'');b.disabled=busy;if(i===selected)b.href='#';b.setAttribute('aria-label',g.title+(i===selected?', selected':''));\n   const icon=document.createElement('div');icon.className='icon';icon.textContent=icons[g.icon]||icons.game;\n   const info=document.createElement('div');info.className='info';const name=document.createElement('div');name.className='name';name.textContent=(g.favorite?'★ ':'')+g.title;const genre=document.createElement('div');genre.className='genre';genre.textContent=g.genre+(g.script===model.queuedLaunch?' · Queued':g.script===model.last?' · Last played':'')+(g.kind==='museum'?' · Museum':g.mode==='folder'?' · Folder':' · Script')+(g.downloaded===false?' · Download needed':'')+(g.installed===null?' · Shortcut':'');info.append(name,genre);\n   const arrow=document.createElement('div');arrow.className='arrow';arrow.textContent=i===selected?'›':'';b.append(icon,info,arrow);\n   b.onclick=event=>{if(i===selected){event&&event.preventDefault();noteLaunch(g)}else select(i)};list.append(b);\n });\n const active=list.children[selected];if(active&&active.scrollIntoView&&page==='library')active.scrollIntoView({block:'nearest',inline:'nearest'});\n renderStore();renderMigration();const g=chosen();$('selectedGame').textContent=g?g.title+' · '+(g.version||'Version unknown')+' · '+(g.developer||'Developer unspecified')+' · '+(g.mode==='folder'?(g.location||'Folder')+(g.downloaded===false?' (download needed)':''):'Standalone')+(g.approval?' · Approval saved':''):'No game selected';$('favorite').textContent=g?.favorite?'Unfavorite':'Favorite';$('favorite').disabled=busy||!g;$('forgetTrust').disabled=busy||!g?.approval;$('backup').disabled=$('restore').disabled=busy;$('remove').disabled=busy||!chosen();$('saveAdd').disabled=busy;$('refresh').disabled=busy;$('launchAfterClose').disabled=busy||!chosen();$('standalone').disabled=busy||!chosen()?.standalone;renderBeta();\n}\n$('welcomeStore').onclick=()=>onboarding('store');$('welcomeMigrate').onclick=()=>onboarding('migration');$('welcomeLibrary').onclick=()=>onboarding('library');$('filtersOpen').onclick=filterOpen;$('menuFilters').onclick=filterOpen;\n $('searchGames').oninput=()=>{query=String($('searchGames').value||'').trim();selected=0;render()};$('genreCycle').onclick=cycleGenre;$('favFilter').onclick=()=>{onlyFavorites=!onlyFavorites;selected=0;render()};$('sortCycle').onclick=cycleSort;$('settingsSort').onclick=cycleSort;$('filtersClear').onclick=()=>{query='';genreFilter='';onlyFavorites=false;$('searchGames').value='';selected=0;render()};$('filtersBack').onclick=()=>show('library');\n $('diagnosticsOpen').onclick=()=>{show('diagnostics');send({type:'diagnostics'})};$('diagnosticsRefresh').onclick=()=>send({type:'diagnostics'});$('diagnosticsCopy').onclick=()=>send({type:'diagnosticsCopy'});$('diagnosticsBack').onclick=()=>show('system');$('settingsOpen').onclick=()=>show('settings');$('settingsBack').onclick=()=>show('system');$('launchPref').onclick=()=>send({type:'settings',patch:{launch:prefs().launch==='folder'?'standalone':'folder'}});$('seamlessPref').onclick=()=>send({type:'settings',patch:{seamless:!prefs().seamless}});$('offlinePref').onclick=()=>send({type:'settings',patch:{offline:!prefs().offline}});$('guideOpen').onclick=()=>show('welcome');\n $('infoOpen').onclick=()=>inspectPage('sysinfo');$('infoRefresh').onclick=()=>send({type:'systemInspect'});$('infoBack').onclick=()=>show('system');$('savesOpen').onclick=()=>inspectPage('saves');$('savesRefresh').onclick=()=>send({type:'systemInspect'});$('savesBack').onclick=()=>show('system');\n $('installed').onchange=()=>{if($('installed').value){$('script').value=$('installed').value;$('title').value=$('installed').value}};\n$('saveAdd').onclick=saveAdd;$('cancelAdd').onclick=()=>show('library');$('menuAdd').onclick=openAdd;$('closeMenu').onclick=()=>show('library');\n$('launchAfterClose').onclick=()=>{if(chosen())send({type:'launchAfterClose',script:chosen().script})};$('cancelLaunch').onclick=()=>send({type:'cancelLaunch'});$('standalone').onclick=()=>{if(chosen()?.standalone)send({type:'standalone',script:chosen().script})};\n$('resume').onclick=()=>{const p=primaryAction();if(p.game&&!p.queued)noteLaunch(p.game)};\n$('favorite').onclick=()=>{if(chosen())send({type:'favorite',script:chosen().script})};$('forgetTrust').onclick=()=>{if(chosen())send({type:'forgetTrust',script:chosen().script})};\n$('storeOpen').onclick=()=>{if(busy)return;status='';show('store');send({type:'storeRefresh'})};$('menuStore').onclick=()=>$('storeOpen').onclick();$('storeRefresh').onclick=()=>send({type:'storeRefresh'});$('storeBack').onclick=()=>show('library');$('storeInstall').onclick=()=>{const e=storeRow(),game=storeGame(e);if(!e||$('storeInstall').disabled)return;if(e.hidden&&e.state!=='install')send({type:'storeReveal',id:e.id});else if(prefs().offline&&game)noteLaunch(game);else if(['install','update'].includes(e.state))storeClick('storeInstall');else if(game)noteLaunch(game)};$('storeUninstall').onclick=()=>storeClick('storeUninstall');$('sourcesOpen').onclick=()=>show('sources');$('sourcesBack').onclick=()=>show('store');$('sourceAdd').onclick=()=>{const url=String($('sourceURL').value||'').trim();if(url)send({type:'sourceAdd',url})};\n$('migrationOpen').onclick=openMigration;$('migrationScan').onclick=()=>send({type:'migrationScan'});$('migrationBulk').onclick=()=>send({type:'migrationCopyAll'});$('migrationBack').onclick=()=>show('system');$('migrationCancel').onclick=()=>send({type:'cancelLaunch'});\n for(const [id,type] of [['migrationCopy','migrationCopy'],['migrationTest','migrationTest'],['migrationArchive','migrationArchive'],['migrationRestore','migrationRestore']])$(id).onclick=()=>{const r=migrationRow();if(r&&!$(id).disabled)send({type,key:r.key})};\n $('firmwareOpen').onclick=()=>{show('firmware');send({type:'firmwareOpen'})};$('firmwareCheck').onclick=()=>send({type:'firmwareCheck',channel:'stable'});$('firmwarePreview').onclick=()=>send({type:'firmwareCheck',channel:'preview'});$('firmwareInstall').onclick=()=>{if(! $('firmwareInstall').disabled)send({type:'firmwareInstall'})};$('firmwareRollback').onclick=()=>{if(!$('firmwareRollback').disabled)send({type:'firmwareRollback'})};$('firmwareCancel').onclick=()=>send({type:'cancelLaunch'});$('firmwareBack').onclick=()=>show('system');\n $('systemOpen').onclick=()=>show('system');$('systemBack').onclick=()=>show('menu');$('backup').onclick=()=>send({type:'backup'});$('restore').onclick=()=>send({type:'restore'});\n$('refresh').onclick=()=>send({type:'refresh'});$('remove').onclick=()=>{if(chosen())send({type:'remove',script:chosen().script})};\ndocument.addEventListener('keydown',e=>{if(bootActive){e.preventDefault();finishBoot();return}if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'a',Escape:'b',a:'a',b:'b',s:'select',m:'menu'}[e.key];if(key){e.preventDefault();if(!e.repeat||['up','down','left','right'].includes(key))press(key)}});\nwindow.receive=(data,action,error)=>{\n const prev=chosen();model=data;if(['migration','welcome','firmware'].includes(data.openPage)){page=data.openPage;menuFocus=null}const list=visibleGames();selected=Math.max(0,Math.min(list.length-1,selected));\n if(prev){const i=list.findIndex(g=>g.script===prev.script);if(i>=0)selected=i}\n else if(model.last){const i=list.findIndex(g=>g.script===model.last);if(i>=0)selected=i}\n busy=false;if(data.openPage==='migration'||['migrationScan','migrationCopy','migrationCopyAll','cancelLaunch'].includes(action))migrationFocus='migrationCopy';if(['storeRefresh','storeInstall','storeUninstall','storeReveal'].includes(action))storeFocus='storeInstall';status=error||data.openStatus||(action==='launch'?'If the game did not open, use Menu → Launch after closing.':(action==='launchAfterClose'||action==='standalone')?'Tap Done to launch the queued game.':action==='restore'?'Tap Done to choose a backup to restore.':action==='cancelLaunch'?'Queued launch canceled.':action==='refresh'?'Library refreshed.':action==='seamlessReturn'?'Returned to library.':'');\n if(action==='add'&&!error||action==='remove'&&!error||action==='refresh'||action==='launchAfterClose'||action==='standalone'||action==='cancelLaunch'&&page!=='migration'&&page!=='firmware')page='library';if(error&&page==='add')$('addStatus').textContent=error;if(action==='backup'||action==='restore')$('systemStatus').textContent=status;if(action==='restore'&&!error)page='library';\n if(action==='onboard'&&welcomeTarget&&error==='Setup complete.'){const target=welcomeTarget;welcomeTarget=null;if(target==='store'){$('storeOpen').onclick();return}if(target==='migration'){openMigration();return}show('library');return}\n render();if(data.showBoot&&!action)armBoot();\n};\nwindow.receive(__V2_BOOT__,'','');\n</script></body></html>\n";

const __paBaseVersion=typeof __paFirmwareBaseVersion==='string'?__paFirmwareBaseVersion:Beta.VERSION;
const __paAcknowledge=()=>{if(typeof __paFirmwareReady==='function')__paFirmwareReady()};
const __paDelegated=typeof __paFirmwareHosted!=='undefined'&&__paFirmwareHosted===true?false:await Firmware.dispatch(FileManager.local(),Beta.VERSION,{background:config.runsInWidget||!!(typeof args!=='undefined'&&args.queryParameters?.arcadeCart),onFailure:async(message,fatal)=>{console.log(message);if(!config.runsInWidget){try{const a=new Alert();a.title='Pocket Arcade firmware recovery';a.message=message;a.addAction('OK');await a.presentAlert()}catch(_){}}if(fatal)Script.complete()}});
if(!__paDelegated){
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
  const encoded=JSON.stringify({...snapshot(null,page),openStatus,showBoot:boot}).replace(/</g,'\\u003c'),html=PAGE.replace('__V2_BOOT__',()=>encoded);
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

}
