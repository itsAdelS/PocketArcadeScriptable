// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: green; icon-glyph: sf:wand.and.stars;
// Rift Hopper V1.1 — an original offline runner for Scriptable.
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<title>Rift Hopper</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;min-height:100vh;background:#151915;color:#dfefaa;font-family:monospace;display:flex;align-items:center;justify-content:center;padding:24px;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
main{width:100%;max-width:760px}
header{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-bottom:16px}
h1{font-size:clamp(20px,5vw,32px);margin:0;letter-spacing:-1px}
small{font-size:10px;letter-spacing:2px;color:#9ba879}
.stats{text-align:right;font-size:12px;white-space:nowrap;line-height:1.6}
.stats strong{font-size:24px;color:#f4ffc8;display:block;font-variant-numeric:tabular-nums}
.screen{border:2px solid #718254;border-radius:12px;background:#c4d69a;padding:5px;box-shadow:0 8px 0 #0b100c;position:relative}
canvas{display:block;width:100%;height:clamp(150px,42vh,320px);image-rendering:pixelated;background:#c4d69a;border-radius:5px;touch-action:none}
#status{text-align:center;font-weight:bold;margin:25px 0 10px;font-size:15px;letter-spacing:1px;min-height:20px}
footer{text-align:center;color:#a8b38a;font-size:11px;letter-spacing:1px}
@media(max-height:430px){body{padding:12px 30px}header{margin-bottom:6px}#status{margin:10px 0 4px}canvas{height:42vh}}
</style></head><body>
<main>
<header><div><small>OFFLINE ARCADE</small><h1>RIFT HOPPER</h1></div><div class="stats">BEST <span id="best">00000</span><strong id="score">00000</strong></div></header>
<div class="screen"><canvas id="game" aria-label="Robot running game"></canvas></div>
<div id="status" aria-live="polite">TAP TO START</div><footer>TAP / SPACE TO JUMP</footer>
</main>
<script>
'use strict';
const c=document.getElementById('game'), ctx=c.getContext('2d');
const statusEl=document.getElementById('status'), scoreEl=document.getElementById('score'), bestEl=document.getElementById('best');
const ink='#35492d', mid='#8a9e69', light='#c4d69a';
let W=320,H=180,ground=145;
let mode='ready', distance=0, best=0, speed=135, y=0, vy=0, obstacles=[], gap=0, phase=0;
// Hydrate the first frame without waiting for a native WebView evaluation.
const nativeBest=__RIFT_BEST__;
if(Number.isSafeInteger(nativeBest)&&nativeBest>=0)best=nativeBest;
try{const legacy=Number(localStorage.getItem('riftHopperBest'));if(Number.isSafeInteger(legacy)&&legacy>best)best=legacy;
if(best>0)localStorage.setItem('riftHopperBest',String(best))}catch(e){}
window.getMuseumScore=()=>best;
const fmt=n=>String(Math.floor(n)).padStart(5,'0');
bestEl.textContent=fmt(best);
const px=()=>Math.round(W*.16);
function resize(){
  const r=c.getBoundingClientRect();
  H=180; W=Math.max(160,Math.round(H*r.width/Math.max(1,r.height)));
  c.width=W;c.height=H;ground=145;
}
window.addEventListener('resize',resize);resize();
function reset(){
  mode='running';distance=0;speed=135;y=0;vy=0;obstacles=[];phase=0;gap=130;
  scoreEl.textContent=fmt(0);statusEl.textContent='RUN!';
}
function jump(){
  if(mode!=='running')reset();
  if(y===0)vy=330;
}
document.addEventListener('pointerdown',e=>{e.preventDefault();jump()},{passive:false});
document.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)jump()}
});
function rect(x,y,w,h,color=ink){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function addObstacle(){
  const tall=Math.random()<.4;
  obstacles.push({x:W+8,w:tall?13:20,h:tall?30:15,tall});
  // Minimum time between obstacles grows fairer as speed increases.
  gap=speed*(.95+Math.random()*.65)+24;
}
function crash(){
  mode='over';const score=Math.floor(distance/12);
  if(score>best){best=score;try{localStorage.setItem('riftHopperBest',String(best))}catch(e){}}
  bestEl.textContent=fmt(best);statusEl.textContent='CRASH! TAP TO RETRY';
}
function update(dt){
  if(mode!=='running')return;
  const dx=speed*dt;distance+=dx;phase+=dt;
  speed=Math.min(280,135+distance*.023);
  vy-=900*dt;y+=vy*dt;
  if(y<=0){y=0;vy=0}
  gap-=dx;if(gap<=0)addObstacle();
  for(const o of obstacles){
    o.x-=dx;
    // Smaller collision box than the visible robot.
    if(o.x+o.w>px()+3 && o.x<px()+17 && y<o.h-2){crash();break}
  }
  obstacles=obstacles.filter(o=>o.x+o.w>0);
  scoreEl.textContent=fmt(distance/12);
}
function draw(){
  ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
  // Distant mountain ridges, moving slower than the ground.
  for(let i=-1;i<Math.ceil(W/83)+1;i++){
    const x=i*83-Math.floor(distance*.13)%83;
    ctx.fillStyle=mid;ctx.beginPath();ctx.moveTo(x,ground-22);
    ctx.lineTo(x+30,ground-64);ctx.lineTo(x+50,ground-48);
    ctx.lineTo(x+83,ground-22);ctx.fill();
  }
  rect(0,ground-22,W,22,light);
  rect(0,ground,W,2);
  for(let i=-1;i<W/21+1;i++)rect(i*21-Math.floor(distance)%21,ground+8,8,2,mid);
  // Obstacles are signal pylons and chunks of lunar rock.
  for(const o of obstacles){
    const t=ground-o.h;
    if(o.tall){rect(o.x+4,t,o.w-8,o.h);rect(o.x,t+4,o.w,5);
      rect(o.x+2,t+6,o.w-4,2,light);rect(o.x-2,ground-3,o.w+4,3)}
    else{rect(o.x+4,t,o.w-8,4);rect(o.x+1,t+4,o.w-2,o.h-4);rect(o.x+4,t+7,4,3,mid)}
  }
  // Original square-headed rover, with antenna and animated legs.
  const x=px(),b=ground-y;
  rect(x+4,b-31,2,5);rect(x+3,b-33,4,2);
  rect(x+2,b-26,17,12);rect(x+6,b-24,11,6,light);
  rect(x+13,b-23,3,4);rect(x+5,b-13,11,8);
  rect(x,b-12,4,5);rect(x+16,b-11,4,4);
  const step=mode==='running'&&y===0&&Math.floor(phase*12)%2;
  rect(x+5,b-5,4,step?3:5);rect(x+12,b-5,4,step?5:3);
}
let prev=null;
function frame(t){
  const dt=prev===null?0:Math.min(.05,(t-prev)/1000);prev=t;
  update(dt);draw();requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{prev=null});
draw();
window.__riftBoot=true;
requestAnimationFrame(frame);
</script></body></html>`;

if (config.runsInWidget) {
  const widget = new ListWidget();
  widget.backgroundColor = new Color("#151915");
  widget.setPadding(16, 16, 16, 16);

  const title = widget.addText("RIFT HOPPER");
  title.font = Font.boldMonospacedSystemFont(20);
  title.textColor = new Color("#DFEFAA");

  widget.addSpacer();

  const art = widget.addText("▣  ▂▃▂     ▆");
  art.font = Font.boldMonospacedSystemFont(26);
  art.textColor = new Color("#C4D69A");

  widget.addSpacer();

  const play = widget.addText("▶ TAP TO PLAY");
  play.font = Font.boldMonospacedSystemFont(12);
  play.textColor = new Color("#DFEFAA");

  widget.url = URLScheme.forRunningScript();
  Script.setWidget(widget);

} else {
  // Keep the same museum checkpoint schema and never reset an unreadable save.
  const fm=FileManager.local(), paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),'rift-hopper-museum-v1-'+i+'.json'));
  let record={rev:0,state:{version:1,best:0}}, hasValid=false, hasExisting=false;
  for(const path of paths)try{
    if(!fm.fileExists(path))continue;
    hasExisting=true;
    const r=JSON.parse(fm.readString(path));
    if(Number.isSafeInteger(r.rev)&&r.rev>=0&&r.state?.version===1&&Number.isSafeInteger(r.state.best)&&r.state.best>=0&&(!hasValid||r.rev>=record.rev)){record=r;hasValid=true}
  }catch(e){console.log('Rift Hopper save read: '+String(e.message||e))}
  const canWrite=!hasExisting||hasValid;
  if(!canWrite)console.log('Rift Hopper: unreadable score files retained.');
  const view=new WebView(), page=html.replace('__RIFT_BEST__',String(record.state.best));
  let closed=false,busy=false,timer=null,pagePath=null,logged=false;
  try{
    // Use the same local-document startup path that fixed Pocket Pool.
    try{
      pagePath=fm.joinPath(fm.temporaryDirectory(),'rift-hopper-'+Date.now()+'.html');
      fm.writeString(pagePath,page);
      await view.loadFile(pagePath);
    }catch(e){
      console.log('Rift Hopper file loader fallback: '+String(e.message||e));
      await view.loadHTML(page);
    }
    // Present BEFORE evaluating any JavaScript; no pending completion callback.
    const presenting=view.present(true);
    const poll=async()=>{
      if(closed||busy)return;
      busy=true;
      try{
        const raw=await view.evaluateJavaScript('JSON.stringify({boot:window.__riftBoot===true,best:typeof window.getMuseumScore==="function"?window.getMuseumScore():null})',false);
        if(closed||!raw)return;
        const data=JSON.parse(String(raw));
        if(!data.boot)return;
        if(!logged){console.log('Rift Hopper V1.1 ready');logged=true}
        const n=data.best;
        if(canWrite&&Number.isSafeInteger(n)&&n>=0&&(n>record.state.best||(!hasValid&&record.rev===0))){
          const next={rev:record.rev+1,state:{version:1,best:Math.max(n,record.state.best)}};
          fm.writeString(paths[next.rev%2],JSON.stringify(next));record=next;hasValid=true;
        }
      }catch(e){if(!closed)console.log('Rift Hopper score poll: '+String(e.message||e))}
      finally{busy=false}
    };
    timer=Timer.schedule(400,true,()=>{poll()});
    try{await presenting}finally{closed=true;if(timer)timer.invalidate()}
  }catch(e){
    closed=true;if(timer)timer.invalidate();
    const a=new Alert();a.title='Rift Hopper could not start';a.message=String(e.message||e)+'\n\nYour high-score files have not been reset.';a.addAction('Close');await a.presentAlert();
  }
  if(pagePath)try{if(fm.fileExists(pagePath))fm.remove(pagePath)}catch(e){}
}

Script.complete();
