// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: green; icon-glyph: sf:wand.and.stars;
// Rift Hopper — an original offline runner for Scriptable.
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
const status=document.getElementById('status'), scoreEl=document.getElementById('score'), bestEl=document.getElementById('best');
const ink='#35492d', mid='#8a9e69', light='#c4d69a';
let W=320,H=180,ground=145;
let mode='ready', distance=0, best=0, speed=135, y=0, vy=0, obstacles=[], gap=0, phase=0;
try{best=Number(localStorage.getItem('riftHopperBest'))||0}catch(e){}
// Publish a numeric high score only; gameplay and localStorage remain unchanged.
let museumWait=null,museumQueued=true;
function museumExport(){museumQueued=true;if(museumWait){const cb=museumWait;museumWait=null;museumQueued=false;cb(best)}}
window.nextMuseumScore=cb=>{museumWait=cb;if(museumQueued)museumExport()};
window.importMuseumScore=n=>{if(Number.isFinite(n)&&n>best){best=Math.floor(n);try{localStorage.setItem('riftHopperBest',String(best))}catch(e){}bestEl.textContent=fmt(best)}museumExport()};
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
  scoreEl.textContent=fmt(0);status.textContent='RUN!';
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
  if(score>best){best=score;try{localStorage.setItem('riftHopperBest',String(best))}catch(e){}museumExport()}
  bestEl.textContent=fmt(best);status.textContent='CRASH! TAP TO RETRY';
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
  const view = new WebView();
  await view.loadHTML(html);
  // Mirror the best score to a dedicated, read-only museum record.
  const fm=FileManager.local(), paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),'rift-hopper-museum-v1-'+i+'.json'));
  let record={rev:0,state:{version:1,best:0}};
  for(const path of paths)try{if(fm.fileExists(path)){const r=JSON.parse(fm.readString(path));if(Number.isSafeInteger(r.rev)&&r.rev>=0&&r.state?.version===1&&Number.isFinite(r.state.best)&&r.state.best>=0&&r.rev>=record.rev)record=r}}catch(_){}
  await view.evaluateJavaScript('window.importMuseumScore('+JSON.stringify(record.state.best)+')',false);
  let closed=false;
  const pump=async()=>{while(!closed){let n;try{n=await view.evaluateJavaScript('window.nextMuseumScore(completion)',true)}catch(_){return}if(closed)return;if(Number.isSafeInteger(n)&&n>=0&&(n>record.state.best||record.rev===0)){const next={rev:record.rev+1,state:{version:1,best:Math.max(n,record.state.best)}};try{fm.writeString(paths[next.rev%2],JSON.stringify(next));record=next}catch(_){}}}};
  const running=pump();try{await view.present(true)}finally{closed=true}
}

Script.complete();
