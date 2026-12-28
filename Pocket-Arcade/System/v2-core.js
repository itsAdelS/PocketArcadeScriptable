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
