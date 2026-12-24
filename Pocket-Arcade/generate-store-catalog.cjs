// Run in a Git checkout: node Pocket-Arcade/generate-store-catalog.cjs <full commit SHA>
const cp=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const commit=process.argv[2];if(!/^[a-f0-9]{40}$/.test(commit||''))throw Error('Pass a full commit SHA.');
const git=(...args)=>cp.execFileSync('git',args,{maxBuffer:10*1024*1024});
const entries=git('ls-tree','-r','--name-only',commit,'Pocket-Arcade').toString('utf8').split('\n').filter(p=>/^Pocket-Arcade\/(?:Games\/[^/]+|Museum)\/cartridge\.json$/.test(p)).map(p=>{
 const m=JSON.parse(git('show',commit+':'+p));if(!/^[A-Za-z0-9][A-Za-z0-9._ -]*\.js$/.test(m.entry))throw Error('Invalid entry');
 const file=p.replace(/cartridge\.json$/,m.entry),data=git('show',commit+':'+file);
 if(!data.length||data.length>5*1024*1024||!Buffer.from(data.toString('utf8')).equals(data))throw Error('Invalid UTF-8 or size: '+file);
 return {...m,developer:m.developer||'Adel Sliman',url:'https://raw.githubusercontent.com/itsAdelS/PocketArcadeScriptable/'+commit+'/'+file,blob:crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),bytes:data.length};
});if(entries.length!==17)throw Error('Expected 16 games and museum; adjust generator for new official cartridges.');
fs.writeFileSync(path.join(__dirname,'System','store-catalog-v21.json'),JSON.stringify({schema:1,entries},null,2)+'\n');
