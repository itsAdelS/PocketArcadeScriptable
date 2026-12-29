const fs=require('fs'),assert=require('assert'),r=n=>fs.readFileSync(n,'utf8');
let src=r('pocketKnight-v0150.js'),m=src.match(/const PAGE=(.*);\nconst E=/);assert(m);
let page=JSON.parse(m[1]),before=page;
for(const n of ['ui','engine','art']){
 let old=r(n+'-v0150.js').trim(),next=r(n+'.js').trim();assert(page.includes(old),n);page=page.replace(old,()=>next);
}
let oldEngine=r('engine-v0150.js').trim();assert(src.includes(oldEngine));src=src.replace(oldEngine,()=>r('engine.js').trim());
let css='.gear-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}';assert(page.includes(css));page=page.replace(css,css+'.landscape .gear-slots.crowned-slots{grid-template-columns:repeat(2,minmax(0,1fr))}.landscape .crowned-slots .gear-slot{min-height:44px;flex-direction:row;gap:3px;text-align:left}.landscape .crowned-slots .gear-icon{width:23px;height:23px}');
for(const k of ['KNIGHT_MUSIC','KNIGHT_REGIONAL','KNIGHT_BOSS_SCORE','KNIGHT_LOOP_SECONDS','KNIGHT_CINEMATICS','KNIGHT_AMBIENCE','KNIGHT_AMBIENCE_SECONDS']){let re=new RegExp('window\\.'+k+'=([^;]*);'),o=before.match(re),n=page.match(re);assert(o&&n&&o[1]===n[1],k);}
for(let m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
let out=src.replace('v0.15.0 — Echoes of Veyr development cartridge','v0.16.0-dev.1 — Secrets of Veyr (internal foundation; not a release)').replace(m[0],()=> 'const PAGE='+JSON.stringify(page)+';\nconst E=');
new (Object.getPrototypeOf(async function(){}).constructor)(out);
assert(Buffer.byteLength(out)<15*1024*1024);
fs.writeFileSync('pocketKnight-v0160-dev.js',out);fs.writeFileSync('game-v0160-dev.html',page);console.log('Internal prototype',Buffer.byteLength(out),'bytes; audio and cinematics unchanged.');
