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
