const E=createPool(),fm=FileManager.local(),paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),'pocket-pool-v1-'+i+'.json'));
function load(){const a=[];let exists=false;for(let p of paths)try{if(fm.fileExists(p)){exists=true;let r=JSON.parse(fm.readString(p));if(Number.isInteger(r.rev)&&E.validState(r.state))a.push(r)}}catch(_){}a.sort((a,b)=>b.rev-a.rev);if(a.length)return a[0];if(exists)throw Error('Both Pocket Pool saves are unreadable. The originals have been retained.');return {rev:0,state:E.initial()}}
let rec,problem=null;try{rec=load()}catch(e){problem=String(e.message||e)}
const bg='#13251c',gold='#d5b97b',ink='#e8e2ca',muted='#a9c0ad';
function label(s,t,n=12,c=ink,b=false){const a=s.addText(String(t));a.font=b?Font.boldSystemFont(n):Font.mediumSystemFont(n);a.textColor=new Color(c);a.lineLimit=1;a.minimumScaleFactor=.5;return a}
function oval(d,x,y,w,h,c){d.setFillColor(new Color(c));d.fillEllipse(new Rect(x,y,w,h))}
function rect(d,x,y,w,h,c){d.setFillColor(new Color(c));d.fillRect(new Rect(x,y,w,h))}
function badgeArt(){const d=new DrawContext();d.size=new Size(120,120);d.opaque=false;d.respectScreenScale=false;oval(d,6,6,108,108,'#0a110d');oval(d,20,17,81,81,'#26372c');oval(d,28,30,53,53,'#e8e2ca');d.setTextColor(new Color('#172019'));d.setFont(Font.boldSystemFont(35));d.setTextAlignedCenter();d.drawTextInRect('8',new Rect(29,36,51,45));return d.getImage()}
function tableArt(s){const d=new DrawContext();d.size=new Size(260,140);d.opaque=true;d.respectScreenScale=false;let color=E.catalog.table.find(x=>x[0]===s.equipped.table)[3];rect(d,0,0,260,140,'#4e3525');rect(d,5,5,250,130,'#95744b');rect(d,12,12,236,116,color);for(let x of [12,130,248])for(let y of [12,128])oval(d,x-7,y-7,14,14,'#0a140d');let m=s.match,bs=m?m.balls.filter(b=>!b.sunk):E.newMatch('practice').balls;for(let b of bs){let c=E.colors[b.n>8?b.n-8:b.n];oval(d,12+b.x/900*236-3,12+b.y/450*116-3,6,6,c||'#fff')}return d.getImage()}
function widget(s){let w=new ListWidget();w.backgroundColor=new Color(bg);w.setPadding(13,13,13,13);w.url=URLScheme.forRunningScript();label(w,'POCKET POOL',14,gold,true);if(problem){w.addSpacer();label(w,'Save needs attention',11);return w}let f=config.widgetFamily,active=s.match&&s.match.phase!=='over';if(f==='small'||String(f).startsWith('accessory')){w.addSpacer();let im=w.addImage(badgeArt());im.imageSize=new Size(62,62);im.centerAlignImage();label(w,s.stats.wins+'–'+s.stats.losses+'  CPU RECORD',11,ink,true).centerAlignText();label(w,active?'TAP TO RESUME':'TAP TO PLAY',10,gold,true).centerAlignText();w.addSpacer()}else if(f==='medium'){w.addSpacer(5);let row=w.addStack();row.centerAlignContent();let im=row.addImage(tableArt(s));im.imageSize=new Size(130,70);row.addSpacer(10);let col=row.addStack();col.layoutVertically();label(col,s.stats.wins+'–'+s.stats.losses+' CPU',19,ink,true);label(col,s.credits+' C · '+s.stats.streak+' streak',12,gold);label(col,active?'MATCH IN PROGRESS':'TAP TO PLAY',10,muted,true);row.addSpacer();w.addSpacer()}else{w.addSpacer(8);let im=w.addImage(tableArt(s));im.imageSize=new Size(234,126);im.centerAlignImage();w.addSpacer(8);label(w,s.stats.wins+'–'+s.stats.losses+' CPU RECORD',19,ink,true).centerAlignText();label(w,s.credits+' C · '+s.stats.streak+' WIN STREAK',13,gold,true).centerAlignText();w.addSpacer(8);label(w,'LOCAL MATCHES '+s.stats.local+' · LADDER '+s.stats.ladder+'/4',12,muted);label(w,'TRICK CLEARS '+s.stats.tricks+' · BALLS '+s.stats.potted,12,muted);for(let k of ['cue','table','balls'])label(w,E.catalog[k].find(i=>i[0]===s.equipped[k])[1],12,ink);w.addSpacer();label(w,active?'TAP TO RESUME':'TAP TO BREAK',11,gold,true).centerAlignText()}return w}
if(config.runsInWidget){Script.setWidget(widget(rec?.state));Script.complete()}
else if(problem){const a=new Alert();a.title='Pocket Pool save error';a.message=problem;a.addAction('Close');await a.presentAlert();Script.complete()}
else{
 const v=new WebView();
 let closed=false,busy=false,timer=null,pagePath=null,lastSaved="",logged=false;
 try{
  // Embed the already validated checkpoint. No evaluation or callback is required to show the first frame.
  const escaped=JSON.stringify(rec.state).replace(/</g,'\\u003c');
  const html=PAGE.replace('__POOL_STATE__',()=>escaped);
  // Prefer a real local HTML document over the in-memory WebView HTML loader.
  try{pagePath=fm.joinPath(fm.temporaryDirectory(),'pocket-pool-'+Date.now()+'.html');fm.writeString(pagePath,html);await v.loadFile(pagePath)}
  catch(e){console.log('Pocket Pool file loader fallback: '+String(e.message||e));await v.loadHTML(html)}
  const presenting=v.present(true);
  const poll=async()=>{
   if(closed||busy)return;
   busy=true;
   try{
    const raw=await v.evaluateJavaScript('JSON.stringify({boot:window.__poolBoot||null,save:typeof window.getSave==="function"?window.getSave():"",width:innerWidth,height:innerHeight})',false);
    if(closed||!raw)return;
    const result=JSON.parse(String(raw));
    if(!logged){console.log('Pocket Pool V1.2 WebView: '+JSON.stringify({boot:result.boot,width:result.width,height:result.height}));logged=true}
    if(!result.save||result.save===lastSaved)return;
    const a=JSON.parse(result.save);
    if(a?.type==='save'&&E.validState(a.state)){
     const next={rev:rec.rev+1,state:a.state};fm.writeString(paths[next.rev%2],JSON.stringify(next));rec=next;lastSaved=result.save;
    }
   }catch(e){if(!closed)console.log('Pocket Pool save poll: '+String(e.message||e))}
   finally{busy=false}
  };
  // Poll short, synchronous JS expressions only, after presentation. No outstanding completion callback.
  timer=Timer.schedule(800,true,()=>{poll()});
  try{await presenting}finally{closed=true;if(timer)timer.invalidate()}
 }catch(e){closed=true;if(timer)timer.invalidate();const a=new Alert();a.title='Pocket Pool could not start';a.message=String(e.message||e)+'\n\nYour saved progress has not been reset.';a.addAction('Close');await a.presentAlert()}
 if(pagePath)try{if(fm.fileExists(pagePath))fm.remove(pagePath)}catch(_){}
 Script.complete()
}
