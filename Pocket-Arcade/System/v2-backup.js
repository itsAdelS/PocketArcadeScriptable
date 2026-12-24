// Backups include only the allowlisted legacy checkpoint pairs; never touch active saves on capture.
const Backups=(()=>{
const MAX_FILE=2*1024*1024,MAX_BUNDLE=20*1024*1024;
const knownFiles=()=>V2.builtins.flatMap(b=>[0,1].map(n=>({id:b.id,file:b.savePrefix+n+'.json'})));
const root=fm=>fm.joinPath(fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade'),'Backups');
const recordOK=(raw,id)=>{try{const x=JSON.parse(raw);return Number.isSafeInteger(x.rev)&&x.rev>=0&&(id==='pocket-museum'?x.profile&&x.profile.version===1&&typeof x.profile.name==='string':x.state&&typeof x.state==='object'&&!Array.isArray(x.state))}catch(_){return false}};
function capture(fm,now=new Date()){
 const entries=[];let total=0;for(const {id,file} of knownFiles()){const p=fm.joinPath(fm.documentsDirectory(),file);if(!fm.fileExists(p))continue;if(fm.isDirectory(p)||fm.fileSize(p)>MAX_FILE)throw Error('Cannot safely back up '+file);const raw=fm.readString(p);total+=raw.length;if(total>MAX_BUNDLE)throw Error('Backup too large');entries.push({id,file,raw,digest:Security.sha256(raw)})}
 return {schema:1,created:now.toISOString(),entries};
}
function validate(b){if(!b||b.schema!==1||typeof b.created!=='string'||!Number.isFinite(Date.parse(b.created))||!Array.isArray(b.entries)||b.entries.length>knownFiles().length)return false;
 const allowed=new Map(knownFiles().map(x=>[x.file,x.id])),seen=new Set();let total=0;
 for(const e of b.entries){if(!e||!allowed.has(e.file)||allowed.get(e.file)!==e.id||seen.has(e.file)||typeof e.raw!=='string'||e.raw.length>MAX_FILE||e.digest!==Security.sha256(e.raw))return false;seen.add(e.file);total+=e.raw.length;if(total>MAX_BUNDLE)return false}return true;
}
function create(fm,now=new Date()){
 const b=capture(fm,now);if(!b.entries.length)return {count:0,path:null};
 const dir=root(fm);if(!fm.fileExists(dir))fm.createDirectory(dir,true);if(!fm.isDirectory(dir))throw Error('Backup directory unavailable');
 const stamp=now.toISOString().replace(/[^0-9]/g,'');let i=0,p;do{p=fm.joinPath(dir,'pocket-arcade-'+stamp+'-'+i+++'.json')}while(fm.fileExists(p));
 const raw=JSON.stringify(b);fm.writeString(p,raw);if(fm.readString(p)!==raw||!validate(JSON.parse(raw)))throw Error('Backup could not be verified');return {count:b.entries.length,path:p};
}
function list(fm){const dir=root(fm);if(!fm.fileExists(dir)||!fm.isDirectory(dir))return [];return fm.listContents(dir).filter(x=>/^pocket-arcade-\d{17}-\d+\.json$/.test(x)&&!fm.isDirectory(fm.joinPath(dir,x))).sort().reverse()}
function read(fm,name){if(!list(fm).includes(name))throw Error('Unknown backup');const p=fm.joinPath(root(fm),name);if(fm.fileSize(p)>MAX_BUNDLE*2)throw Error('Backup too large');const b=JSON.parse(fm.readString(p));if(!validate(b))throw Error('Invalid backup or checksum');return b}
function candidates(fm,b){if(!validate(b))throw Error('Invalid backup or checksum');return V2.builtins.flatMap(g=>V2.legacyPaths(fm,g.id).some(p=>fm.fileExists(p))?[]:b.entries.filter(e=>e.id===g.id&&recordOK(e.raw,e.id)))}
function restoreMissing(fm,b){const allowed=candidates(fm,b),restored=[];for(const g of V2.builtins){if(V2.legacyPaths(fm,g.id).some(p=>fm.fileExists(p)))continue;for(const e of allowed.filter(x=>x.id===g.id)){const p=fm.joinPath(fm.documentsDirectory(),e.file);if(fm.fileExists(p))continue;fm.writeString(p,e.raw);if(fm.readString(p)!==e.raw)throw Error('Could not verify '+e.file);restored.push(e.file)}}return restored}
return {capture,validate,create,list,read,candidates,restoreMissing};
})();
