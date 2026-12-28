const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const messages=[],trace=[];
const {Firmware,Store}=vm.runInNewContext(['v2-core.js','v2-security.js','v2-store.js','v2-firmware.js'].map(n=>fs.readFileSync(__dirname+'/../System/'+n,'utf8')).join('\n')+'\n({Firmware,Store})',{trace,console});
class FM{
 constructor(){this.files=new Map();this.dirs=new Set(['/docs']);this.fail=null}
 documentsDirectory(){return '/docs'} joinPath(a,b){return a+'/'+b} fileExists(p){return this.files.has(p)||this.dirs.has(p)} isDirectory(p){return this.dirs.has(p)}
 createDirectory(p,r){for(let i=1;i<=p.split('/').length;i++)this.dirs.add(p.split('/').slice(0,i).join('/'))}
 fileSize(p){return Buffer.byteLength(this.files.get(p)||'')}readString(p){return this.files.get(p)}
 writeString(p,v){if(this.fail&&p.endsWith(this.fail)){this.fail=null;throw Error('simulated storage failure')}this.files.set(p,v)}
}
const base='2.3.0-rc.2',first='2.3.0-rc.3',next='2.3.0-rc.4',last='2.3.0';
const pkg=(v,body="trace.push('running');__paFirmwareReady();",channel='preview')=>{
 const source='// @pocket-arcade-firmware 1 version='+v+'\n'+body;
 return {source,meta:{schema:1,product:'pocket-arcade-firmware',channel,version:v,url:'https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/'+'a'.repeat(40)+'/Pocket-Arcade/pocketArcadeV2.js',bytes:Buffer.byteLength(source),blob:Store.gitBlob(source).blob,sha256:crypto.createHash('sha256').update(source).digest('hex'),notes:'Test release'}}
};
const install=(fm,p,current=base)=>Firmware.install(fm,p.meta,current,base,async(url,max)=>{assert.equal(url,p.meta.url);assert(max>0);return p.source});
const a=pkg(first),b=pkg(next),c=pkg(last,undefined,'stable');
(async()=>{
 assert(Firmware.compare(base,first)<0);assert(Firmware.compare(next,last)<0);assert(Firmware.compare('2.10.0','2.9.0')>0);assert.throws(()=>Firmware.compare('2.3','2.3.0'));
 assert.throws(()=>Firmware.parse({...a.meta,url:'https://evil.example/code.js'},'preview'));
 assert.throws(()=>Firmware.parse({...a.meta,channel:'stable'},'stable'));
 assert.throws(()=>Firmware.parse({...a.meta,url:a.meta.url.replace('a'.repeat(40),'main')},'preview'));
 assert.throws(()=>Firmware.verify(a.meta,a.source+'\n// tampered'));assert.throws(()=>Firmware.verify({...a.meta,version:next},a.source));
 let fetches=0;assert.equal((await Firmware.check('preview',base,async url=>{fetches++;assert.equal(url,Firmware.FEEDS.preview);return JSON.stringify(a.meta)})).version,first);assert.equal(fetches,1);
 assert.equal(await Firmware.check('preview',first,async()=>JSON.stringify(a.meta)),null);assert.equal(await Firmware.check('preview','2.3.0',async()=>JSON.stringify(a.meta)),null);
 const fm=new FM();fm.files.set('/docs/keep-save.json','save');assert.equal(await Firmware.dispatch(fm,base),false);
 await assert.rejects(Firmware.install(fm,a.meta,base,base,async()=>a.source+'x'));assert.equal(Firmware.summary(fm,base,base).active,base);
 await assert.rejects(install(fm,pkg(first,'let = #bad')));assert.equal(Firmware.summary(fm,base,base).active,base);
 assert.equal(await install(fm,a),first);assert.equal(Firmware.summary(fm,base,base).active,first);
 assert.equal(await Firmware.dispatch(fm,base,{background:true}),false);assert.deepEqual(trace,[]);
 assert.equal(await Firmware.dispatch(fm,base),true);assert.deepEqual(trace,['running']);
 assert.equal(await Firmware.dispatch(fm,base,{background:true}),true);assert.deepEqual(trace,['running','running']);
 await assert.rejects(install(fm,a,first));fm.fail='slot-1.json';await assert.rejects(install(fm,b,first));assert.equal(Firmware.summary(fm,base,first).active,first);
 fm.fail='active-0.json';await assert.rejects(install(fm,b,first));assert.equal(Firmware.summary(fm,base,first).active,first);
 assert.equal(await install(fm,b,first),next);assert.equal(Firmware.summary(fm,base,next).rollback,first);assert.equal(Firmware.rollback(fm,base,next),first);assert.equal(Firmware.rollback(fm,base,first),base);
 assert.equal(await Firmware.dispatch(fm,base),false);assert.equal(fm.files.get('/docs/keep-save.json'),'save');
 await install(fm,c);assert.equal(Firmware.summary(fm,base,last).active,last);assert.equal(await Firmware.dispatch(fm,last),false,'never load equal or older firmware on newer root');
 // An interrupted trial is rolled back without executing that image twice.
 const interrupted=new FM();await install(interrupted,pkg(first,"trace.push('unconfirmed');"));await Firmware.dispatch(interrupted,base);assert.equal(await Firmware.dispatch(interrupted,base,{onFailure:m=>messages.push(m)}),false);assert.match(messages.pop(),/did not finish/);assert.equal(Firmware.summary(interrupted,base,base).active,base);
 const broken=new FM();await install(broken,pkg(first,"throw Error('startup failed')"));assert.equal(await Firmware.dispatch(broken,base,{onFailure:m=>messages.push(m)}),true);assert.match(messages.pop(),/startup failed/);assert.equal(Firmware.summary(broken,base,base).active,base);
 // Torn active slot falls back to older intact pointer rather than running corrupted source.
 const torn=new FM();await install(torn,a);await install(torn,b,first);torn.files.set('/docs/Pocket-Arcade/Firmware/slot-1.json','{partial');assert.equal(Firmware.summary(torn,base,first).active,first);
 console.log('PASS strict official feeds, semver, pinned hash/size/source checks, syntax, no execution at install, A/B failures, rollback, background guard, interrupted trial and embedded recovery');
})().catch(e=>{console.error(e);process.exitCode=1});
