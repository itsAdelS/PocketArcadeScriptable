const fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'System',f),'utf8');
const header='// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: deep-blue; icon-glyph: sf:wand.and.stars;\n// Pocket Arcade 2.0 alpha 2 — experimental; V1 remains unchanged.\n';
fs.writeFileSync(path.join(__dirname,'pocketArcadeV2.js'),header+read('v2-core.js')+'\n'+read('v2-security.js')+'\n'+read('v2-backup.js')+'\nconst PAGE = '+JSON.stringify(read('v2-page.html'))+';\n'+read('v2-native.js'));
