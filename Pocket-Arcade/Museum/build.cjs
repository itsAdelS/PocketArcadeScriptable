const fs=require('node:fs'),p=require('node:path'),read=f=>fs.readFileSync(p.join(__dirname,'src',f),'utf8');
const core=read('core.js'),ui=read('ui.js').replace('// ART',()=>read('art.js')),page=read('page.html').replace('__CORE__',()=>core).replace('__UI__',()=>ui);
const header='// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: dark-green; icon-glyph: sf:building.columns.fill;\n// Pocket Museum V2.1 • The Arcade Collection\n';
fs.writeFileSync(p.join(__dirname,'pocketMuseum.js'),header+core+'\nconst PAGE='+JSON.stringify(page)+';\n'+read('native.js'));
fs.writeFileSync(p.join(__dirname,'page-ready.html'),page);
console.log('Built Pocket Museum V2');
