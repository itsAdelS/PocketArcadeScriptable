
const E=createBowlingEngine(),fm=FileManager.local(),base=fm.documentsDirectory(),paths=[0,1].map(i=>fm.joinPath(base,"pocket-arcade-game-pocket-bowling-v1-"+i+".json"));
const validRecord=o=>o&&Number.isSafeInteger(o.rev)&&o.rev>=0&&E.valid(o.state);
function loadRecord(){let exists=false,found=[];for(const p of paths){if(!fm.fileExists(p))continue;exists=true;try{let x=JSON.parse(fm.readString(p));if(validRecord(x))found.push(x)}catch(_){}}
 if(found.length)return found.sort((a,b)=>b.rev-a.rev)[0];if(exists)throw Error("Existing save slots are unreadable. Saved progress was not reset.");return {rev:0,state:E.initial()}}
function writeRecord(state,rev){if(!E.valid(state))throw Error("Invalid bowling state");const x={rev:rev+1,state},s=JSON.stringify(x),p=paths[x.rev%2];fm.writeString(p,s);let check=JSON.parse(fm.readString(p));if(!validRecord(check)||JSON.stringify(check)!==s)throw Error("Save verification failed");return x}
const safeJSON=o=>JSON.stringify(o).replace(/</g,"\\u003c");
let rec=null,problem="";try{rec=loadRecord()}catch(e){problem=String(e.message||e)}
if(config.runsInWidget){
 const w=new ListWidget();w.backgroundColor=new Color("#213332");w.url=URLScheme.forRunningScript();w.setPadding(12,12,12,12);
 const label=(s,n,color,b=false)=>{let t=w.addText(s);t.font=b?Font.boldSystemFont(n):Font.mediumSystemFont(n);t.textColor=new Color(color);t.lineLimit=1;return t};
 label("POCKET BOWLING",12,"#eac086",true);w.addSpacer(7);if(problem)label("Save error",14,"#ffac94");else{label(String(rec.state.best),32,"#f8e5bd",true);label("PERSONAL BEST",10,"#afc2b4");w.addSpacer();let x=E.situation(rec.state.game);label(x.done?"GAME COMPLETE":"FRAME "+x.frame+" / 10",12,"#f8e5bd",true);label(rec.state.games+" GAMES · "+rec.state.strikes+" STRIKES",10,"#afc2b4")}
 Script.setWidget(w);Script.complete();
}else if(problem){const a=new Alert();a.title="Pocket Bowling save error";a.message=problem;a.addAction("Close");await a.presentAlert();Script.complete()}
else{
 const view=new WebView();let closed=false,pagePath=null;
 try{
  const html=PAGE.replace("__STATE__",()=>safeJSON(rec.state));
  try{pagePath=fm.joinPath(fm.temporaryDirectory(),"pocket-bowling-"+Date.now()+".html");fm.writeString(pagePath,html);await view.loadFile(pagePath)}catch(_){await view.loadHTML(html)}
  const pump=async()=>{while(!closed){let a;try{a=await view.evaluateJavaScript("window.nextAction(completion)",true)}catch(_){return}if(closed)return;let err="";try{if(!a||a.type!=="save"||!Number.isSafeInteger(a.seq)||!E.valid(a.state))throw Error("Invalid save");rec=writeRecord(a.state,rec.rev)}catch(_){err="Checkpoint failed. Previous record retained."}
   try{await view.evaluateJavaScript("window.receiveSave("+JSON.stringify(a?.seq??0)+","+safeJSON(err)+")",false)}catch(_){return}
  }};
  const running=pump();try{await view.present(true)}finally{closed=true}
 }catch(e){const a=new Alert();a.title="Pocket Bowling could not open";a.message=String(e.message||e)+"\nSaved progress was not reset.";a.addAction("Close");await a.presentAlert()}
 if(pagePath)try{if(fm.fileExists(pagePath))fm.remove(pagePath)}catch(_){}Script.complete()
}
