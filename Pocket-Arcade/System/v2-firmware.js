// Firmware is stored separately from the root Scriptable script. The root bundle
// is a permanent offline recovery image. Only the two official feeds are accepted.
const Firmware=(()=>{
const ROOT='https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/';
const FEEDS={stable:ROOT+'main/Pocket-Arcade/System/firmware-release.json',preview:ROOT+'feature/pocket-arcade-firmware-update/Pocket-Arcade/System/firmware-preview.json'};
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
