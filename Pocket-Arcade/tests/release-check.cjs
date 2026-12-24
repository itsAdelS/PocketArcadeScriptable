// Run against the Pocket-Arcade folder in a checkout (or a byte-identical verification copy).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(__dirname,'../System',n),'utf8');
const {V2,Store}=vm.runInNewContext(read('v2-core.js')+'\n'+read('v2-store.js')+'\n({V2,Store})');
const entries=Store.parse(JSON.parse(read('store-catalog-v21.json')),Store.OFFICIAL,true);assert.equal(entries.length,V2.builtins.length);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
for(const e of entries){const b=V2.builtins.find(b=>b.id===e.id),folder=path.join(root,b.kind==='museum'?'Museum':'Games/'+b.folder);const m=V2.manifest(JSON.parse(fs.readFileSync(path.join(folder,'cartridge.json'),'utf8')));assert.equal(m.id,e.id);assert.equal(m.entry,e.entry);const raw=fs.readFileSync(path.join(folder,e.entry));assert.equal(raw.length,e.bytes);assert.equal(crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),e.blob);assert.doesNotThrow(()=>new AsyncFunction('Script',raw.toString('utf8')));console.log('PASS '+e.id+' manifest, exact published bytes and hosted-source compilation')}
