const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const f=n=>fs.readFileSync(path.join(__dirname,'../System',n),'utf8');
const {Store,V2}=vm.runInNewContext(f('v2-core.js')+'\n'+f('v2-store.js')+'\n({Store,V2})');
const repo='https://raw.githubusercontent.com/example/dev',url=repo+'/main/catalog.json',pin=repo+'/'+('a'.repeat(40))+'/game.js';
const src='// example 🕹️\nconst value=1;\n',next=src.replace('1','2');
const make=s=>({schema:1,id:'example-game',title:'Example',entry:'game.js',kind:'game',version:'1',url:pin,...Store.gitBlob(s)});
for(const s of ['',src,'é😀\n','x'.repeat(1200000)])assert.equal(Store.gitBlob(s).blob,crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex'));
const official=Store.parse(JSON.parse(f('store-catalog-v22.json')),Store.OFFICIAL,true);assert.equal(official.length,17);
assert(Store.sourceOK(url));for(const u of ['http://raw.githubusercontent.com/example/dev/main/catalog.json','https://evil.test/catalog.json',repo+'/../catalog.json',repo+'/main//catalog.json',repo+'/main/catalog.json?x=1'])assert(!Store.sourceOK(u));
const e=Store.parse({schema:1,entries:[make(src)]},url)[0];
for(const corrupt of [{...make(src),url:pin.replace('example/dev','other/dev')},{...make(src),url:repo+'/main/game.js'},{...make(src),id:'pocket-pool'},{...make(src),entry:'../game.js'}])assert.throws(()=>Store.parse({schema:1,entries:[corrupt]},url));
assert.throws(()=>Store.verify(e,next));
class FM {
 constructor(){this.files=new Map([['/docs/pocket-pool-v1-0.json','SAVE'],['/docs/unrelated.js','OTHER']]);this.dirs=new Set(['/docs']);this.failOnce=null}
 documentsDirectory(){return '/docs'} joinPath(a,b){return a+'/'+b} fileExists(p){return this.files.has(p)||this.dirs.has(p)} isDirectory(p){return this.dirs.has(p)}
 listContents(p){return [...this.dirs,...this.files.keys()].filter(x=>x.startsWith(p+'/')&&x.lastIndexOf('/')===p.length).map(x=>x.split('/').pop())}
 createDirectory(p){if(this.files.has(p))throw Error('file');for(let i=1;i<=p.split('/').length;i++){const x=p.split('/').slice(0,i).join('/');if(x)this.dirs.add(x)}}
 fileSize(p){return Buffer.byteLength(this.readString(p))} readString(p){if(!this.files.has(p))throw Error('missing');return this.files.get(p)} writeString(p,s){this.files.set(p,s)}
 move(a,b){if(this.failOnce===b){this.failOnce=null;throw Error('simulated failure')}if(this.fileExists(b))throw Error('exists');if(this.files.has(a)){this.files.set(b,this.files.get(a));this.files.delete(a)}else if(this.dirs.has(a)){for(const [p,s] of [...this.files])if(p.startsWith(a+'/')){this.files.set(b+p.slice(a.length),s);this.files.delete(p)}for(const p of [...this.dirs])if(p===a||p.startsWith(a+'/')){this.dirs.add(b+p.slice(a.length));this.dirs.delete(p)}}else throw Error('missing')}
 remove(p){this.files.delete(p);this.dirs.delete(p)}
}
const fm=new FM(),folders=()=>V2.folderDiscovery([{fm,label:'On My iPhone'}]).folders,status=(entry=e)=>Store.find([entry],folders(),fm)[0];
assert.equal(status().state,'install');assert.throws(()=>Store.install(fm,e,next));assert.equal(status().state,'install');const d=Store.install(fm,e,src);assert.equal(status().state,'current');assert(status().removable);
const updated=Store.parse({schema:1,entries:[{...make(next),version:'2'}]},url)[0];assert.equal(status(updated).state,'update');
assert.throws(()=>Store.install(fm,updated,next,{expected:'bad'}));assert.equal(fm.readString(d+'/game.js'),src);
fm.failOnce=d+'/cartridge.json';assert.throws(()=>Store.install(fm,updated,next,{expected:e.blob}));assert.equal(fm.readString(d+'/game.js'),src);assert.equal(status().state,'current');
Store.install(fm,updated,next,{expected:e.blob});assert.equal(status(updated).state,'current');assert.equal(fm.readString(d+'/game.js'),next);assert([...fm.files.values()].includes(src));
const archived=Store.uninstall(fm,updated);assert(!fm.fileExists(d));assert.equal(fm.readString(archived+'/cartridge/game.js'),next);assert.equal(status(updated).state,'install');assert.equal(fm.readString('/docs/pocket-pool-v1-0.json'),'SAVE');assert.equal(fm.readString('/docs/unrelated.js'),'OTHER');Store.install(fm,updated,next);assert.equal(status(updated).state,'current');
console.log('PASS pinned official catalog (17), Git blob integrity, community isolation, install, update, failed update rollback, archival removal and reinstall, existing saves untouched');

// Promote a real test-source install in place; no duplicate, no save writes and no unverifiable source takeover.
for(const id of ['pocket-solitaire','pocket-casino','pocket-kaiju','pocket-forge']){
 const b=V2.builtins.find(x=>x.id===id),url='https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/feature/'+id+'/Pocket-Arcade/Games/'+b.folder+'/test-catalog.json',p='/docs/Pocket-Arcade/Games/Store-'+id;
 assert(Store.promotedSource(url));fm.createDirectory(p);fm.writeString(p+'/'+b.entry,src);
 fm.writeString(p+'/cartridge.json',JSON.stringify({...b,schema:1,version:'test'}));fm.writeString(p+'/store-install.json',JSON.stringify({schema:1,id,source:url,blob:Store.gitBlob(src).blob}));
 const en={...official.find(x=>x.id===id),...Store.gitBlob(next)};
 const save='/docs/'+b.savePrefix+'0.json';fm.writeString(save,'SAVE-'+id);
 assert.equal(status(en).state,'update');fm.failOnce=p+'/cartridge.json';assert.throws(()=>Store.install(fm,en,next,{expected:Store.gitBlob(src).blob}));assert.equal(fm.readString(p+'/'+b.entry),src);assert.equal(status(en).state,'update');
 fm.writeString(p+'/'+b.entry,'edited');assert.equal(status(en).state,'manual');assert.throws(()=>Store.install(fm,en,next,{expected:Store.gitBlob('edited').blob}));
 fm.writeString(p+'/'+b.entry,src);Store.install(fm,en,next,{expected:Store.gitBlob(src).blob});assert.equal(status(en).state,'current');assert.equal(Store.marker(fm,p).source,Store.OFFICIAL);assert.equal(fm.readString(save),'SAVE-'+id);assert.equal(folders().filter(x=>x.id===id).length,1);assert(status(en).removable);
}
console.log('PASS all four test-to-official promotions, rollback, edited-file protection, save retention and deduplication');
// Same exact firmware handles a brand-new official ID from the catalog.
const legacyDoc=JSON.parse(f('store-catalog-v22.json')),futureId='example-future-cart',futureFolder='Example-Future',futureEntry='future.js';
const officialPin='https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/'+('b'.repeat(40))+'/Pocket-Arcade/Games/'+futureFolder+'/'+futureEntry;
const futureSource='https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/feature/'+futureId+'/Pocket-Arcade/Games/'+futureFolder+'/test-catalog.json';
const future={schema:1,id:futureId,title:'Synthetic Test Cartridge',entry:futureEntry,kind:'game',version:'1.0',url:officialPin,...Store.gitBlob(src)};
const officialDoc={schema:1,entries:[...legacyDoc.entries,future]};
assert(!V2.builtins.some(b=>b.id===futureId));
const fentry=Store.parse(officialDoc,Store.MAIN,true).find(x=>x.id===futureId);assert(fentry.dynamic&&fentry.official);assert.equal(fentry.repoFolder,futureFolder);
assert.equal(status(fentry).state,'install');assert.throws(()=>Store.install(fm,fentry,next));const fd=Store.install(fm,fentry,src);assert.equal(status(fentry).state,'current');assert(fd.endsWith('/Store-'+futureId));assert(status(fentry).removable);assert(V2.catalog(folders(),[],V2.emptyRegistry(),'Launcher').some(x=>x.script==='cart:'+futureId));
const fnext=Store.parse({schema:1,entries:[...legacyDoc.entries,{...future,version:'1.1',...Store.gitBlob(next)}]},Store.MAIN,true).find(x=>x.id===futureId);
assert.equal(status(fnext).state,'update');fm.failOnce=fd+'/cartridge.json';assert.throws(()=>Store.install(fm,fnext,next,{expected:fentry.blob}));assert.equal(fm.readString(fd+'/'+futureEntry),src);
Store.install(fm,fnext,next,{expected:fentry.blob});assert.equal(status(fnext).state,'current');
fm.writeString(fd+'/'+futureEntry,'edited');assert.equal(status(fnext).state,'manual');assert.throws(()=>Store.install(fm,fnext,next,{expected:Store.gitBlob('edited').blob}));fm.writeString(fd+'/'+futureEntry,next);
const fsave='/docs/pocket-arcade-game-'+futureId+'-v1-0.json';fm.writeString(fsave,'SAVED');Store.uninstall(fm,fnext);assert.equal(fm.readString(fsave),'SAVED');
const community=Store.parse({schema:1,entries:[future]},futureSource,false)[0];
Store.install(fm,community,src);assert.equal(status(fentry).state,'update');assert(Store.promotedSource(futureSource,[fentry]));Store.install(fm,fnext,next,{expected:fentry.blob});assert.equal(status(fnext).state,'current');assert.equal(fm.readString(fsave),'SAVED');assert.equal(folders().filter(x=>x.id===futureId).length,1);assert.equal(status(community).state,'manual');
// Cannot claim an arbitrary homebrew installation or accept an untrusted official feed.
Store.uninstall(fm,fnext);const other={...community,source:'https://raw.githubusercontent.com/other/dev/main/catalog.json'};Store.install(fm,other,src);assert.equal(status(fentry).state,'manual');assert.throws(()=>Store.install(fm,fentry,src,{expected:fentry.blob}));
const badDoc=e=>({schema:1,entries:[...legacyDoc.entries,e]});
for(const bad of [{...future,url:officialPin.replace('itsAdelS/PocketArcadeScriptable','other/dev')},{...future,url:officialPin.replace('/Games/Example-Future/','/System/')},{...future,url:officialPin.replace('Example-Future','Pocket-Pool')},{...future,kind:'museum'},{...future,id:'pocket-pool'},{...future,url:officialPin.replace('/Example-Future/','/../')}])assert.throws(()=>Store.parse(badDoc(bad),Store.MAIN,true));
assert.throws(()=>Store.parse(officialDoc,'https://raw.githubusercontent.com/other/dev/main/catalog.json',true));
Store.remember(fm,officialDoc);assert(Store.cached(fm).some(x=>x.id===futureId));fm.writeString('/docs/pocket-arcade-official-catalog-v22.json','{broken');assert.equal(Store.cached(fm),null);
console.log('PASS catalog-only synthetic game release, install, update, adoption, conflict and edit protection, cache and official-source restrictions');
