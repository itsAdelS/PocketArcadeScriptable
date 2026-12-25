// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: dark-green; icon-glyph: sf:suit.spade.fill;
// @pocket-arcade {"title":"Pocket Solitaire","genre":"Classic card puzzles","icon":"puzzle"}
// Pocket Solitaire 1.1.0 • offline cartridge
__ENGINE__
const E=Solitaire(),PAGE=__PAGE__,fm=FileManager.local(),paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),'pocket-solitaire-v1-'+i+'.json'));
function load(){let records=[],exists=false;for(const p of paths){try{if(fm.fileExists(p)){exists=true;let r=JSON.parse(fm.readString(p));if(Number.isSafeInteger(r.rev)&&r.rev>=0&&E.validProfile(r.state))records.push(r)}}catch(e){}}records.sort((a,b)=>b.rev-a.rev);if(records.length)return records[0];if(exists)throw Error('Both save checkpoints are unreadable. Original files are preserved.');return {rev:0,state:E.profile()}}
let rec,problem;try{rec=load()}catch(e){problem=String(e.message||e)}
if(config.runsInWidget){let w=new ListWidget();w.backgroundColor=new Color('#163c2d');w.url=URLScheme.forRunningScript();let a=w.addText('POCKET SOLITAIRE');a.font=Font.boldSystemFont(13);a.textColor=new Color('#e7c688');w.addSpacer();let b=w.addText('♠  ♥  ♣  ♦');b.font=Font.boldSystemFont(25);b.textColor=Color.white();w.addSpacer();let n=rec?Object.values(rec.state.stats).reduce((sum,s)=>sum+s.wins,0):0;let t=w.addText(problem?'Save needs attention':n+' wins · Tap to play');t.font=Font.systemFont(12);t.textColor=Color.white();Script.setWidget(w);Script.complete()}
else if(problem){let a=new Alert();a.title='Pocket Solitaire';a.message=problem;a.addAction('Close');await a.presentAlert();Script.complete()}
else{let v=new WebView(),timer=null,pagePath=null,closed=false,busy=false,lastSaved=JSON.stringify(rec.state);try{
let html=PAGE.replace('__PROFILE__',()=>JSON.stringify(rec.state).replace(/</g,'\\u003c'));
try{pagePath=fm.joinPath(fm.temporaryDirectory(),'pocket-solitaire-'+Date.now()+'.html');fm.writeString(pagePath,html);await v.loadFile(pagePath)}catch(e){await v.loadHTML(html)}
let presented=v.present(true);
async function poll(){if(closed||busy)return;busy=true;try{let raw=await v.evaluateJavaScript('typeof window.getSave==="function"?window.getSave():""',false);if(closed||!raw||raw===lastSaved)return;let state=JSON.parse(raw);if(!E.validProfile(state))throw Error('Invalid save snapshot');let next={rev:rec.rev+1,state};let path=paths[next.rev%2];fm.writeString(path,JSON.stringify(next));let check=JSON.parse(fm.readString(path));if(check.rev!==next.rev||!E.validProfile(check.state))throw Error('Checkpoint verification failed');rec=next;lastSaved=raw}catch(e){if(!closed)console.log('Pocket Solitaire save: '+String(e.message||e))}finally{busy=false}}
timer=Timer.schedule(400,true,()=>poll());try{await presented}finally{closed=true;if(timer)timer.invalidate()}
}catch(e){closed=true;if(timer)timer.invalidate();let a=new Alert();a.title='Pocket Solitaire could not start';a.message=String(e.message||e);a.addAction('Close');await a.presentAlert()}
if(pagePath)try{if(fm.fileExists(pagePath))fm.remove(pagePath)}catch(_){}Script.complete()}
