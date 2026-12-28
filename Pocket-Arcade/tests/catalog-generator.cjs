const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'arcade-catalog-test-')),base=path.resolve(__dirname,'..'),dest=path.join(root,'Pocket-Arcade');
const git=(...args)=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
try{
 fs.mkdirSync(path.join(dest,'System'),{recursive:true});
 for(const f of ['v2-core.js','v2-store.js','store-catalog-v22.json'])fs.copyFileSync(path.join(base,'System',f),path.join(dest,'System',f));
 fs.copyFileSync(path.join(base,'generate-store-catalog.cjs'),path.join(dest,'generate-store-catalog.cjs'));
 const old=JSON.parse(fs.readFileSync(path.join(base,'System','store-catalog-v22.json'),'utf8'));
 for(const e of old.entries){const parts=e.url.split('/'),folder=e.kind==='museum'?'Museum':'Games/'+parts.at(-2),dir=path.join(dest,folder);fs.mkdirSync(dir,{recursive:true});const {url,blob,bytes,...m}=e;fs.writeFileSync(path.join(dir,'cartridge.json'),JSON.stringify(m));fs.writeFileSync(path.join(dir,e.entry),'// synthetic legacy fixture\n')}
 const dir=path.join(dest,'Games','Future-Example');fs.mkdirSync(dir,{recursive:true});const src='// test-only new cartridge\n';fs.writeFileSync(path.join(dir,'future.js'),src);fs.writeFileSync(path.join(dir,'cartridge.json'),JSON.stringify({schema:1,id:'future-example',title:'Synthetic Fixture',entry:'future.js',kind:'game',version:'1.0.0'}));
 git('init','-q');git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','fixture');let commit=git('rev-parse','HEAD');
 cp.execFileSync(process.execPath,[path.join(dest,'generate-store-catalog.cjs'),commit],{cwd:root});
 let doc=JSON.parse(fs.readFileSync(path.join(dest,'System','store-catalog-v22.json'),'utf8'));assert.equal(doc.entries.length,old.entries.length+1);let e=doc.entries.find(x=>x.id==='future-example');assert(e.url.includes(commit));assert.equal(e.blob,git('rev-parse',commit+':Pocket-Arcade/Games/Future-Example/future.js'));assert.equal(e.bytes,Buffer.byteLength(src));assert(!old.entries.some(e=>e.id==='future-example'));
 const oldPin=e.url;fs.writeFileSync(path.join(dir,'future.js'),'//'+ 'a'.repeat(15*1024*1024-2));git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','larger fixture');commit=git('rev-parse','HEAD');
 cp.execFileSync(process.execPath,[path.join(dest,'generate-store-catalog.cjs'),commit],{cwd:root});
 const large=JSON.parse(fs.readFileSync(path.join(dest,'System','store-catalog-v24.json'),'utf8')).entries.find(x=>x.id==='future-example'),compat=JSON.parse(fs.readFileSync(path.join(dest,'System','store-catalog-v22.json'),'utf8')).entries.find(x=>x.id==='future-example');
 assert.equal(large.bytes,15*1024*1024);assert.equal(compat.url,oldPin);
 fs.appendFileSync(path.join(dir,'future.js'),'a');git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','too large');commit=git('rev-parse','HEAD');assert.throws(()=>cp.execFileSync(process.execPath,[path.join(dest,'generate-store-catalog.cjs'),commit],{cwd:root,stdio:'pipe'}));
 console.log('PASS 15 MiB catalog generation, prior compatibility entry retained, oversized release rejected');
 console.log('PASS catalog generator adds a new game from a Git commit without changing firmware source');
}finally{fs.rmSync(root,{recursive:true,force:true})}

