const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const f=n=>fs.readFileSync(path.join(__dirname,'../System',n),'utf8');
const {V2,Migration,Security}=vm.runInNewContext(f('v2-core.js')+'\n'+f('v2-security.js')+'\n'+f('v2-store.js')+'\n'+f('v2-migration.js')+'\n({V2,Migration,Security})');
class FM {
 constructor(){this.files=new Map([['/docs/pocket-pool-v1-0.json','SAVE'],['/docs/unrelated.js','OTHER']]);this.dirs=new Set(['/docs']);this.failOnce=null}
 documentsDirectory(){return '/docs'} joinPath(a,b){return a+'/'+b} fileExists(p){return this.files.has(p)||this.dirs.has(p)} isDirectory(p){return this.dirs.has(p)}
 listContents(p){return [...this.dirs,...this.files.keys()].filter(x=>x.startsWith(p+'/')&&x.lastIndexOf('/')===p.length).map(x=>x.split('/').pop())}
 createDirectory(p){if(this.files.has(p))throw Error('file');for(let i=1;i<=p.split('/').length;i++){const x=p.split('/').slice(0,i).join('/');if(x)this.dirs.add(x)}}
 fileSize(p){return Buffer.byteLength(this.readString(p))} readString(p){if(!this.files.has(p))throw Error('missing');return this.files.get(p)} writeString(p,s){this.files.set(p,s)}
 move(a,b){if(this.failOnce===b){this.failOnce=null;throw Error('simulated failure')}if(this.fileExists(b))throw Error('exists');if(this.files.has(a)){this.files.set(b,this.files.get(a));this.files.delete(a)}else if(this.dirs.has(a)){for(const [p,s] of [...this.files])if(p.startsWith(a+'/')){this.files.set(b+p.slice(a.length),s);this.files.delete(p)}for(const p of [...this.dirs])if(p===a||p.startsWith(a+'/')){this.dirs.add(b+p.slice(a.length));this.dirs.delete(p)}}else throw Error('missing')}
 remove(p){this.files.delete(p);this.dirs.delete(p)}
}

const local=new FM(),cloud=new FM(),s=V2.emptyRegistry(),managers=[{fm:local,label:'On My iPhone'},{fm:cloud,label:'iCloud'}],folders=()=>V2.folderDiscovery(managers).folders;
const scan=()=>Migration.scan(managers,folders(),s,'Pocket Arcade V2',local);
const pool='/docs/Pocket Pool-v15.js',rift='/docs/Rift Hopper.js',unknown='/docs/Other App.js',code='// config.runsInWidget\nlet game=1;',riftCode='// localStorage\nlet game=2;';
local.writeString(pool,code);cloud.writeString(rift,riftCode);local.writeString(unknown,'unrelated');local.writeString('/docs/Pocket Arcade V2.js','launcher');
let rows=scan();assert.equal(rows.length,2);let p=rows.find(r=>r.id==='pocket-pool'),r=rows.find(r=>r.id==='rift-hopper');assert(p.widget);assert(r.webStorage);assert(p.canCopy&&r.canCopy);
Migration.copy(local,p,folders());Migration.copy(local,r,folders());assert.equal(local.readString(pool),code);assert.equal(cloud.readString(rift),riftCode);assert.equal(folders().length,2);
p=scan().find(r=>r.id==='pocket-pool');assert(p.same);assert(p.canTest&&!p.canArchive);assert.throws(()=>Migration.archive(p,s,folders()));assert.throws(()=>Migration.copy(local,p,folders()));
const g=folders().find(g=>g.id==='pocket-pool');s.migrationVerified={'pocket-pool':Migration.verification(g,code)};p=scan().find(r=>r.id==='pocket-pool');assert(p.canArchive);
local.writeString(g.entryPath,code+'// changed');assert.throws(()=>Migration.archive(p,s,folders()));assert(!scan().find(r=>r.id==='pocket-pool').canArchive);
s.migrationVerified['pocket-pool']=Migration.verification(g,code+'// changed');p=scan().find(r=>r.id==='pocket-pool');assert(p.canArchive&&!p.same);
const d=Migration.archive(p,s,folders());assert(!local.fileExists(pool));assert.equal(local.readString(d+'/Pocket Pool-v15.js'),code);
let a=scan().find(r=>r.kind==='archive');assert(a.canRestore);local.writeString(pool,'conflict');assert.throws(()=>Migration.restore(a));assert.equal(local.readString(pool),'conflict');local.remove(pool);a=scan().find(r=>r.kind==='archive');Migration.restore(a);assert.equal(local.readString(pool),code);assert.equal(local.readString(d+'/Pocket Pool-v15.js'),code);
assert.equal(local.readString('/docs/pocket-pool-v1-0.json'),'SAVE');assert.equal(local.readString(unknown),'unrelated');assert.equal(local.readString('/docs/Pocket Arcade V2.js'),'launcher');
const rg=folders().find(g=>g.id==='rift-hopper');s.migrationVerified['rift-hopper']=Migration.verification(rg,riftCode);r=scan().find(r=>r.id==='rift-hopper');assert(r.canArchive);const ar=Migration.archive(r,s,folders());assert(!cloud.fileExists(rift));assert.equal(cloud.readString(ar+'/Rift Hopper.js'),riftCode);Migration.restore(scan().find(x=>x.kind==='archive'&&x.id==='rift-hopper'));assert.equal(cloud.readString(rift),riftCode);
local.writeString('/docs/Star Drift.js','a');cloud.writeString('/docs/Star Drift-v1.js','b');const dup=scan().filter(r=>r.id==='star-drift');assert.equal(dup.length,2);assert(dup.every(r=>!r.canCopy&&r.canChoose));Migration.copy(local,dup[0],folders());assert.equal(folders().filter(g=>g.id==='star-drift').length,1);assert.throws(()=>Migration.copy(local,dup[1],folders()));assert(local.fileExists('/docs/Star Drift.js'));assert(cloud.fileExists('/docs/Star Drift-v1.js'));
console.log('PASS migration detection, local and iCloud copy, widget and WebView warnings, duplicate protection, exact-build test requirement, divergent-build archive, no overwrite rollback, original and saves retained');
