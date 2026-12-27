// Generate a release manifest from an immutable, already committed launcher.
const {execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const [revision,channel,...notes]=process.argv.slice(2);
if(!/^[a-f0-9]{40}$/.test(revision||'')||!['stable','preview'].includes(channel))throw Error('Usage: node generate-firmware-manifest.cjs <full commit SHA> <stable|preview> [notes]');
const sha=execFileSync('git',['rev-parse','--verify',revision+'^{commit}'],{encoding:'utf8'}).trim();if(sha!==revision)throw Error('Expected exact commit');
const path='Pocket-Arcade/pocketArcadeV2.js',buf=execFileSync('git',['show',sha+':'+path],{maxBuffer:6*1024*1024});
const source=buf.toString('utf8'),version=source.slice(0,512).match(/^\/\/ @pocket-arcade-firmware 1 version=(\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?)$/m)?.[1];
if(!version||buf.length>5*1024*1024||channel==='stable'&&version.includes('-')||!Buffer.from(source).equals(buf))throw Error('Firmware marker, encoding, version or size invalid');
const manifest={schema:1,product:'pocket-arcade-firmware',channel,version,url:'https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/'+sha+'/'+path,bytes:buf.length,blob:createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex'),sha256:createHash('sha256').update(buf).digest('hex'),notes:notes.join(' ').slice(0,420)};
console.log(JSON.stringify(manifest,null,2));
