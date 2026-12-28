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
