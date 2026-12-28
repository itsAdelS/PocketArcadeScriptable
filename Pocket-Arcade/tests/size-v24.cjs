const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {V2,Store,Security}=vm.runInNewContext(['v2-core.js','v2-security.js','v2-store.js'].map(f=>fs.readFileSync(__dirname+'/../System/'+f,'utf8')).join('\n')+'\n({V2,Store,Security})');
(async()=>{
const limit=15*1024*1024,old=5*1024*1024;assert.equal(V2.CARTRIDGE_MAX,limit);
const url='https://raw.githubusercontent.com/a/b/main/catalog.json',pin='https://raw.githubusercontent.com/a/b/'+'a'.repeat(40)+'/game.js';
const entry={schema:1,id:'large-test',title:'Large test',kind:'game',entry:'game.js',url:pin,blob:'a'.repeat(40)};
for(const n of [old,old+1,limit-1,limit]) assert.equal(Store.parse({schema:1,entries:[{...entry,bytes:n}]},url)[0].bytes,n);
for(const n of [0,limit+1,Infinity,1.5])assert.throws(()=>Store.parse({schema:1,entries:[{...entry,bytes:n}]},url));
const source='//'+ 'a'.repeat(limit-6)+'😀';assert.equal(Buffer.byteLength(source),limit);
const digest=Store.gitBlob(source);assert.equal(digest.bytes,limit);assert.equal(digest.blob,crypto.createHash('sha1').update('blob '+limit+'\0').update(source).digest('hex'));assert.equal(Security.sha256(source),crypto.createHash('sha256').update(source).digest('hex'));
assert.equal(Store.verify({...entry,...digest},source),source);
assert.throws(()=>Store.verify({...entry,...digest},source+'a'),/too large/);
assert.throws(()=>Store.verify({...entry,...digest,blob:'0'.repeat(40)},source),/integrity/);
assert.throws(()=>Store.verify({...entry,...digest,bytes:limit+1},source));
for(const n of [0,1,55,56,57,63,64,65,120,128]){const s='x'.repeat(n)+'\ud800🎮';assert.equal(Security.sha256(s),crypto.createHash('sha256').update(s).digest('hex'));assert.equal(Store.gitBlob(s).blob,crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex'))}
console.log('PASS 5 MiB+1, exact 15 MiB UTF-8, 15 MiB+1 rejection, hash match and Unicode padding');
})().catch(e=>{console.error(e);process.exitCode=1});
