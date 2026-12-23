const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const page=read('page.html').replace('__ART__',()=>read('assets.json')).replace('__ENGINE__',()=>read('engine.js')).replace('__INPUT__',()=>read('input.js')).replace('__GAMEPAD__',()=>read('gamepad.js'));
const header='// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: dark-green; icon-glyph: sf:scope;\n// @pocket-arcade {"title":"Dead Signal","genre":"Twin-stick survival","icon":"game"}\n// Dead Signal V1.2 • Pocket Arcade • three waves and controller support • self-contained\n';
const out=header+'const PAGE='+JSON.stringify(page)+';\n'+read('native.js');
fs.writeFileSync(path.join(__dirname,'deadSignal.js'),out);
console.log('Built deadSignal.js');
