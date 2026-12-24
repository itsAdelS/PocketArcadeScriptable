const E=createMuseum(),fm=FileManager.local(),paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),'pocket-museum-profile-v1-'+i+'.json'));
function loadProfile(){let recs=[];for(const p of paths)try{if(fm.fileExists(p)){const a=JSON.parse(fm.readString(p));if(Number.isInteger(a.rev)&&a.rev>=0&&E.validProfile(a.profile))recs.push(a)}}catch(_){}recs.sort((a,b)=>b.rev-a.rev);return recs[0]||{rev:0,profile:E.initial()}}
function saveProfile(rec,p){const next={rev:rec.rev+1,profile:p};fm.writeString(paths[next.rev%2],JSON.stringify(next));return next}
let rec=loadProfile(),exhibits=E.collect(fm);
function snapshot(){return {profile:rec.profile,exhibits}}
const gold='#e1c188',ink='#eee8d8',muted='#a7b7a6',bg='#1c2b23';
function label(st,v,size=12,col=muted,bold=false){let t=st.addText(String(v));t.font=bold?Font.boldSystemFont(size):Font.mediumSystemFont(size);t.textColor=new Color(col);t.lineLimit=1;t.minimumScaleFactor=.5;return t}
function art(){const d=new DrawContext(),k=4;d.size=new Size(108*k,68*k);d.opaque=false;d.respectScreenScale=false;const r=(x,y,w,h,c)=>{d.setFillColor(new Color(c));d.fillRect(new Rect(x*k,y*k,w*k,h*k))};r(3,3,102,62,'#69765e');r(5,5,98,58,'#263e33');r(8,9,92,51,'#435847');for(let i=0;i<3;i++){let w=E.wings[i],x=10+i*30;r(x,12,28,24,'#243b2f');r(x+2,14,24,20,w.color);r(x+5,17,18,14,'#20382f');for(let j=0;j<4;j++){let g=exhibits.find(g=>g.id===w.games[j]);r(x+3+j*6,31,5,2,g?.status==='ready'?w.color:'#637465')}}r(41,40,26,17,'#1e382c');r(45,43,18,11,'#d0ac64');r(48,42,12,5,'#ebd099');r(52,47,4,6,'#ebd099');r(48,53,12,2,'#ebd099');r(49,57,10,4,'#c2a16f');return d.getImage()}
function widget(){const s=E.summary(exhibits),ms=E.milestones(exhibits),earned=ms.filter(x=>x.earned).length,w=new ListWidget();w.backgroundColor=new Color(bg);w.url=URLScheme.forRunningScript();w.setPadding(12,12,12,12);const f=config.widgetFamily,head=w.addStack();label(head,'POCKET MUSEUM',13,gold,true);head.addSpacer();if(f!=='small')label(head,s.connected+'/'+s.rooms+' GAMES',10,muted,true);w.addSpacer(5);
 if(f==='small'||String(f).startsWith('accessory')){const im=w.addImage(art());im.imageSize=new Size(102,62);im.centerAlignImage();label(w,s.items+' EXHIBITS',14,gold,true).centerAlignText();label(w,s.connected+'/'+s.rooms+' GAMES · '+earned+' TROPHIES',9,muted,true).centerAlignText()}
 else if(f==='medium'){const row=w.addStack();row.centerAlignContent();const im=row.addImage(art());im.imageSize=new Size(108,68);row.addSpacer(10);const col=row.addStack();col.layoutVertically();label(col,s.items+' exhibits',20,gold,true);label(col,earned+'/'+ms.length+' trophies',12,ink,true);label(col,s.wingsReady+'/'+E.wings.length+' wings connected',11);label(col,rec.profile.name,11);row.addSpacer()}
 else{const im=w.addImage(art());im.imageSize=new Size(132,80);im.centerAlignImage();label(w,s.items+' EXHIBITS · '+earned+' TROPHIES',15,gold,true).centerAlignText();label(w,'THE ARCADE COLLECTION',10,muted,true).centerAlignText();w.addSpacer(7);for(let wing of E.wings){let g=wing.games.map(id=>exhibits.find(x=>x.id===id));let row=w.addStack();label(row,wing.name,12,wing.color,true);row.addSpacer();label(row,g.filter(x=>x.status==='ready').length+'/'+wing.games.length,11,ink,true);let tags=w.addStack();for(let x of g){let item=tags.addStack();item.backgroundColor=new Color(x.status==='ready'?'#40533f':'#2a3830');item.cornerRadius=4;item.setPadding(3,3,3,3);label(item,x.status==='ready'?'●':'○',10,x.status==='ready'?x.color:muted,true);tags.addSpacer(3)}tags.addSpacer();w.addSpacer(5)}}
 w.addSpacer();label(w,'TAP TO VISIT',10,gold,true).centerAlignText();return w}
if(config.runsInWidget){Script.setWidget(widget());Script.complete()}
else{
 const view=new WebView();let closed=false,busy=false,timer=null,pagePath=null,lastId=0,lastAck=null,logged=false;
 try{
 const html=PAGE.replace('__MUSEUM_STATE__',()=>JSON.stringify(snapshot()).replace(/</g,'\\u003c'));
 try{pagePath=fm.joinPath(fm.temporaryDirectory(),'pocket-museum-'+Date.now()+'.html');fm.writeString(pagePath,html);await view.loadFile(pagePath)}catch(e){console.log('Pocket Museum file loader fallback: '+String(e));await view.loadHTML(html)}
 const presenting=view.present(true);
 async function poll(){if(closed||busy)return;busy=true;try{const raw=await view.evaluateJavaScript('JSON.stringify({boot:window.__museumBoot||null,action:typeof window.getMuseumAction==="function"?window.getMuseumAction():""})',false);if(closed||!raw)return;const d=JSON.parse(String(raw));if(!logged){console.log('Pocket Museum V2: '+JSON.stringify(d.boot));logged=true}if(!d.action)return;const a=JSON.parse(d.action);if(!Number.isSafeInteger(a.id)||a.id<1)return;
 if(a.id>lastId){let err='';try{if(a.type==='refresh')exhibits=E.collect(fm);else if(a.type==='profile'&&E.validProfile(a.profile))rec=saveProfile(rec,a.profile);else err='Invalid museum request.'}catch(e){err='Unable to update museum. Game saves are unchanged.'}lastId=a.id;lastAck={id:a.id,data:snapshot(),error:err}}
 if(lastAck&&lastId===a.id){const q=lastAck;await view.evaluateJavaScript('window.receiveMuseum('+JSON.stringify(q.id)+','+JSON.stringify(q.data).replace(/</g,'\\u003c')+','+JSON.stringify(q.error)+')',false)}
 }catch(e){if(!closed)console.log('Pocket Museum poll: '+String(e))}finally{busy=false}}
 timer=Timer.schedule(500,true,()=>{poll()});try{await presenting}finally{closed=true;if(timer)timer.invalidate()}
 }catch(e){closed=true;if(timer)timer.invalidate();let a=new Alert();a.title='Pocket Museum could not open';a.message=String(e.message||e)+'\n\nNo game save was changed.';a.addAction('Close');await a.presentAlert()}
 if(pagePath)try{if(fm.fileExists(pagePath))fm.remove(pagePath)}catch(_){}
 Script.complete()
}
