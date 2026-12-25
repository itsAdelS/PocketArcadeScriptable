// Catalogs are data only. Downloads are never evaluated here.
const Store=(()=>{
const ROOT='https://raw.githubusercontent.com/',REPO='itsAdelS/PocketArcadeScriptable',OFFICIAL=ROOT+REPO+'/feature/pocket-arcade-v2/Pocket-Arcade/System/store-catalog.json',MAIN=ROOT+REPO+'/main/Pocket-Arcade/System/store-catalog-v22.json',PREVIEW=ROOT+REPO+'/feature/pocket-arcade-v22/Pocket-Arcade/System/store-catalog-v22.json';
const MAX=5*1024*1024,CATALOG_MAX=1024*1024, sourcePattern=/^https:\/\/raw\.githubusercontent\.com\/([A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+)\/[A-Za-z0-9_.\/-]+\.json$/;
function repo(url){const m=sourcePattern.exec(url);return m&&!url.slice(ROOT.length).split('/').some(x=>x==='..'||x==='.'||!x)&&m[1]||null}
function sourceOK(url){return typeof url==='string'&&url.length<=400&&!!repo(url)}
function utf8(s){const a=[];for(const c of s){let n=c.codePointAt(0);if(n>=0xd800&&n<=0xdfff)n=65533;if(n<128)a.push(n);else if(n<2048)a.push(192|n>>6,128|n&63);else if(n<65536)a.push(224|n>>12,128|n>>6&63,128|n&63);else a.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|n&63)}return a}
function gitBlob(s){const b=utf8(s),n=b.length,a=utf8('blob '+n+'\0').concat(b),bits=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(bits/2**(i*8))&255);const h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],w=new Int32Array(80),rot=(x,n)=>x<<n|x>>>(32-n);
for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++){const p=o+i*4;w[i]=a[p]<<24|a[p+1]<<16|a[p+2]<<8|a[p+3]}for(let i=16;i<80;i++)w[i]=rot(w[i-3]^w[i-8]^w[i-14]^w[i-16],1);let [v,b,c,d,e]=h;for(let i=0;i<80;i++){const f=i<20?(b&c)|(~b&d):i<40?b^c^d:i<60?(b&c)|(b&d)|(c&d):b^c^d,k=i<20?0x5a827999:i<40?0x6ed9eba1:i<60?0x8f1bbcdc:0xca62c1d6,t=(rot(v,5)+f+e+k+w[i])|0;e=d;d=c;c=rot(b,30);b=v;v=t}for(const [i,x] of [v,b,c,d,e].entries())h[i]=(h[i]+x)|0}
return {blob:h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join(''),bytes:n}}
function parse(doc,source,official=false){
 const owner=repo(source);if(!owner||official&&(![MAIN,PREVIEW,OFFICIAL].includes(source)||owner!==REPO)||doc?.schema!==1||!Array.isArray(doc.entries)||doc.entries.length>512)throw Error('Invalid catalog.');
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
function cachePath(fm){return fm.joinPath(fm.documentsDirectory(),'pocket-arcade-official-catalog-v22.json')}
function cached(fm){try{const path=cachePath(fm);if(!fm.fileExists(path)||fm.isDirectory(path)||fm.fileSize(path)>CATALOG_MAX)return null;return parse(JSON.parse(fm.readString(path)),MAIN,true)}catch(_){return null}}
function remember(fm,doc){parse(doc,MAIN,true);const raw=JSON.stringify(doc);if(utf8(raw).length>CATALOG_MAX)throw Error('Catalog too large');const path=cachePath(fm);if(fm.fileExists(path)&&fm.isDirectory(path))throw Error('Catalog cache is a directory');fm.writeString(path,raw);if(fm.readString(path)!==raw)throw Error('Catalog cache verification failed')}
function verify(e,s){if(typeof s!=='string'||s.length>MAX)throw Error('Download is missing or too large.');const g=gitBlob(s);if(g.bytes!==e.bytes||g.blob!==e.blob)throw Error('Download failed integrity verification. Nothing installed.');return s}
function root(fm){return fm.joinPath(fm.documentsDirectory(),'Pocket-Arcade')}
const promotions=['pocket-solitaire','pocket-casino','pocket-kaiju','pocket-forge'];
function testSource(id,folder){const b=V2.builtins.find(b=>b.id===id);if(b&&!promotions.includes(id))return null;if(!b&&!folder)return null;return ROOT+REPO+'/feature/'+id+'/Pocket-Arcade/Games/'+(b?b.folder:folder)+'/test-catalog.json'}
function promotedSource(url,entries=[]){return promotions.some(id=>testSource(id)===url)||entries.some(e=>e.official&&e.dynamic&&testSource(e.id,e.repoFolder)===url)}
function isPromotion(e,mark){const source=testSource(e.id,e.repoFolder);return e.official&&mark?.schema===1&&mark.id===e.id&&source!==null&&mark.source===source}
function dir(fm,e){if(e.kind==='museum')return fm.joinPath(root(fm),'Museum');const games=fm.joinPath(root(fm),'Games'),alternate=fm.joinPath(games,'Store-'+e.id);if(!e.official||e.dynamic)return alternate;const canonical=fm.joinPath(games,V2.builtins.find(b=>b.id===e.id).folder);if(!fm.fileExists(canonical)&&promotions.includes(e.id)){const mark=marker(fm,alternate);if(isPromotion(e,mark)||mark?.id===e.id&&mark.source===OFFICIAL)return alternate}return canonical}
function marker(fm,d){try{return JSON.parse(fm.readString(fm.joinPath(d,'store-install.json')))}catch(_){return null}}
function find(entries,folders,fm){return entries.map(e=>{const g=folders.find(g=>g.id===e.id),d=dir(fm,e);let state='install',detail='Not installed';if(g){const local=g.fm===fm&&g.directory===d&&g.entry===e.entry;const mark=local&&marker(fm,d);if(!local||e.dynamic&&(!mark||mark.id!==e.id||mark.schema!==1)||!e.official&&mark?.source!==e.source||mark&&mark.source!==e.source&&!isPromotion(e,mark)){state='manual';detail='Installed outside this store source'}else if(g.downloaded===false){state='manual';detail='Download installed file first'}else{try{const actual=gitBlob(fm.readString(g.entryPath)).blob,same=actual===e.blob;if(e.dynamic&&mark.blob!==actual){state='manual';detail='Installed cartridge was locally edited'}else if(isPromotion(e,mark)){state=mark.blob===actual?'update':'manual';detail=state==='update'?'Ready to adopt official build':'Test cartridge was locally edited'}else{state=same?'current':'update';detail=same?'Installed · current':'Different build available'}}catch(_){state='manual';detail='Installed file unreadable'}}}else if(fm.fileExists(d)){state='manual';detail='Folder already exists; inspect in Files'}return {...e,state,detail,removable:!!(g&&g.fm===fm&&g.directory===d&&marker(fm,d)?.source===e.source)}})}
function metadata(e){const {schema,id,title,genre,icon,entry,kind,version,developer}=e;return {schema,id,title,genre,icon,entry,kind,version,developer}}
function mkdir(fm,p){if(!fm.fileExists(p))fm.createDirectory(p,true)}
function archive(fm,e){const base=fm.joinPath(root(fm),'Store-Archive');mkdir(fm,base);let n=0,p;do{p=fm.joinPath(base,e.id+'-'+Date.now()+'-'+n++)}while(fm.fileExists(p));mkdir(fm,p);return p}
function install(fm,e,source,{expected=null}={}){
 verify(e,source);const d=dir(fm,e),exists=fm.fileExists(d),entry=fm.joinPath(d,e.entry),manifest=fm.joinPath(d,'cartridge.json'),tag=fm.joinPath(d,'store-install.json');
 if(exists){if(!expected||!fm.isDirectory(d)||!fm.fileExists(entry)||fm.isDirectory(entry)||gitBlob(fm.readString(entry)).blob!==expected)throw Error('Installed cartridge changed; refresh first.');const m=V2.manifest(JSON.parse(fm.readString(manifest)));if(!m||m.id!==e.id||m.entry!==e.entry)throw Error('Installed manifest does not match.');const mark=marker(fm,d);if(e.dynamic&&(!mark||mark.schema!==1||mark.id!==e.id||mark.blob!==expected)||mark&&mark.source!==e.source&&!(isPromotion(e,mark)&&mark.blob===expected)||!e.official&&!mark)throw Error('Different installation source.')}
 else if(expected)throw Error('Installed cartridge disappeared.');
 const a=archive(fm,e),stage=fm.joinPath(a,'staged');mkdir(fm,stage);const names=[e.entry,'cartridge.json','store-install.json'];const values=[source,JSON.stringify(metadata(e),null,2),JSON.stringify({schema:1,id:e.id,source:e.source,blob:e.blob})];
 for(let i=0;i<names.length;i++){const p=fm.joinPath(stage,names[i]);fm.writeString(p,values[i]);if(fm.readString(p)!==values[i])throw Error('Staging verification failed.')}
 const moved=[],placed=[];try{mkdir(fm,d);for(const name of names){const p=fm.joinPath(d,name);if(fm.fileExists(p)){if(fm.isDirectory(p))throw Error('Unexpected directory');fm.move(p,fm.joinPath(a,name));moved.push(name)}fm.move(fm.joinPath(stage,name),p);placed.push(name)}verify(e,fm.readString(entry))}
 catch(err){for(const name of placed.reverse()){try{fm.remove(fm.joinPath(d,name))}catch(_){}}for(const name of moved.reverse()){try{fm.move(fm.joinPath(a,name),fm.joinPath(d,name))}catch(_){}}if(!exists)try{if(fm.listContents(d).length===0)fm.remove(d)}catch(_){}throw Error('Installation stopped. Previous files retained in '+a+'. '+err.message)}
 return d;
}
function uninstall(fm,e){const d=dir(fm,e),tag=marker(fm,d);if(!tag||tag.id!==e.id||tag.source!==e.source)throw Error('Only store-managed cartridges can be removed.');const a=archive(fm,e);fm.move(d,fm.joinPath(a,'cartridge'));return a}
async function fetchText(url,max){const r=new Request(url);r.timeoutInterval=25;const s=await r.loadString();if(r.response?.statusCode!==200||typeof s!=='string'||s.length>max)throw Error('Download unavailable or oversized.');return s}
return {OFFICIAL,MAIN,PREVIEW,CATALOG_MAX,cached,remember,promotedSource,sourceOK,parse,gitBlob,verify,find,install,uninstall,fetchText,dir,marker};
})();
