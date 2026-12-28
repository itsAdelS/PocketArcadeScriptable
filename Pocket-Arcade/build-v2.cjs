const fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'System',f),'utf8');
const version=read('v2-beta.js').match(/const VERSION='([^']+)'/)[1];
const header='// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: deep-blue; icon-glyph: sf:wand.and.stars;\n// Pocket Arcade '+version+' — console boot sequence and seamless runtime; V1 remains unchanged.\n// @pocket-arcade-firmware 1 version='+version+'\n';
const prelude=`
const __paBaseVersion=typeof __paFirmwareBaseVersion==='string'?__paFirmwareBaseVersion:Beta.VERSION;
const __paAcknowledge=()=>{if(typeof __paFirmwareReady==='function')__paFirmwareReady()};
const __paDelegated=typeof __paFirmwareHosted!=='undefined'&&__paFirmwareHosted===true?false:await Firmware.dispatch(FileManager.local(),Beta.VERSION,{background:config.runsInWidget||!!(typeof args!=='undefined'&&args.queryParameters?.arcadeCart),onFailure:async(message,fatal)=>{console.log(message);if(!config.runsInWidget){try{const a=new Alert();a.title='Pocket Arcade firmware recovery';a.message=message;a.addAction('OK');await a.presentAlert()}catch(_){}}if(fatal)Script.complete()}});
if(!__paDelegated){
`;
fs.writeFileSync(path.join(__dirname,'pocketArcadeV2.js'),header+['v2-core.js','v2-security.js','v2-backup.js','v2-store.js','v2-migration.js','v2-beta.js','v2-seamless.js','v2-firmware.js'].map(read).join('\n')+'\nconst STORE_CATALOG = '+read('store-catalog-v24.json')+';\nconst PAGE = '+JSON.stringify(read('v2-page.html'))+';\n'+prelude+read('v2-native.js')+'\n}\n');
