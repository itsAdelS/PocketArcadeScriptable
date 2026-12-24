function createPool(){
'use strict';
const W=900,H=450,R=11,POCKET=23,MINX=R,MAXX=W-R,MINY=R,MAXY=H-R,DT=1/120;
// Uniform visible mouths; a ball with its center at the lip is unsupported and drops.
const pockets=[{x:0,y:0},{x:W/2,y:0},{x:W,y:0},{x:0,y:H},{x:W/2,y:H},{x:W,y:H}].map(p=>({...p,radius:POCKET}));
const DROP_RADIUS=POCKET+2,LIP_RADIUS=POCKET+4,LIP_SPEED=100;
// Slow or stopped balls that overhang the inner rim settle into the pocket rather than
// remaining perched on a phantom cushion. Fast grazing balls need to enter the opening.
const captureRadius=speed=>DROP_RADIUS+(LIP_RADIUS-DROP_RADIUS)*Math.max(0,1-speed/LIP_SPEED);
const mouthAt=b=>pockets.find(p=>Math.hypot(p.x-b.x,p.y-b.y)<=captureRadius(Math.hypot(b.vx,b.vy)));
// Earliest contact along a unit ray, shared by the physics and both preview lines.
// A real cushion blocks trajectories outside the pocket mouth; there is no magnetic steering.
function traceBoundary(b,dx,dy,speed=Infinity){
 let length=Infinity,axis=null,pocket=null;
 const consider=(t,a)=>{if(t>=-1e-7&&t<length){length=Math.max(0,t);axis=a}};
 if(dx>1e-9)consider((MAXX-b.x)/dx,'x');else if(dx < -1e-9)consider((MINX-b.x)/dx,'x');
 if(dy>1e-9)consider((MAXY-b.y)/dy,'y');else if(dy < -1e-9)consider((MINY-b.y)/dy,'y');
 for(const p of pockets){
  const x=p.x-b.x,y=p.y-b.y,along=x*dx+y*dy,rad=x*x+y*y-along*along;
  const radius=captureRadius(speed);
  if(rad>radius*radius)continue;
  const root=Math.sqrt(Math.max(0,radius*radius-rad)),entry=along-root,exit=along+root;
  if(exit<0)continue;
  const t=Math.max(0,entry);
  if(t<=length+1e-7){length=t;axis=null;pocket=p}
 }
 return {length,axis,pocket};
}
const difficulties=['Easy','Normal','Hard','Expert'],colors=['#f5f1db','#e3ba41','#3d6fc9','#ce4944','#8055a6','#e58c35','#3c8a65','#87433d','#202423'];
const catalog={cue:[['maple','Classic Maple',0,'#d5aa71'],['obsidian','Obsidian',120,'#353d43'],['crimson','Crimson',220,'#cc4e49'],['royal','Royal Gold',350,'#dfbd60'],['neon','Neon',500,'#7ff0c7']],table:[['green','Classic Green',0,'#28654c'],['blue','Royal Blue',150,'#30528a'],['burgundy','Burgundy',250,'#823b48'],['midnight','Midnight',400,'#303e4b'],['gold','Golden Oak',550,'#78633c']],balls:[['classic','Classic',0,'classic'],['pastel','Pastel',160,'pastel'],['metal','Metallic',280,'metal'],['neon','Neon',420,'neon'],['monochrome','Monochrome',550,'mono']]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ball=(n,x,y)=>({n,x,y,vx:0,vy:0,sunk:false}),group=n=>n>=1&&n<=7?'solids':n>=9&&n<=15?'stripes':null,other=g=>g==='solids'?'stripes':'solids';
function rack(random=Math.random){
 const a=[1,2,3,4,5,6,7,9,10,11,12,13,14,15];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 // Standard rack: eight in center, opposite groups at back corners.
 const solid=a.find(n=>n<8),stripe=a.find(n=>n>8);a.splice(a.indexOf(solid),1);a.splice(a.indexOf(stripe),1);
 const order=[];for(let i=0;i<15;i++)order.push(i===4?8:i===10?solid:i===14?stripe:a.shift());
 const b=[ball(0,W*.25,H*.5)];let k=0;for(let row=0;row<5;row++)for(let j=0;j<=row;j++)b.push(ball(order[k++],W*.68+row*(Math.sqrt(3)*R+.2),H/2+(j-row/2)*(2*R+.25)));return b;
}
const trickLayouts=[{name:'Corner Pocket',shots:2,balls:[[0,210,225],[1,710,86],[2,710,365]]},{name:'Side Hustle',shots:3,balls:[[0,230,230],[1,440,115],[2,610,315],[3,780,100]]},{name:'Cross Table',shots:4,balls:[[0,450,225],[1,125,100],[2,775,100],[3,125,350],[4,775,350]]}];
function initial(){return {version:1,credits:0,unlocked:{cue:['maple'],table:['green'],balls:['classic']},equipped:{cue:'maple',table:'green',balls:'classic'},stats:{wins:0,losses:0,local:0,shots:0,potted:0,bestRun:0,streak:0,ladder:0,tricks:0},sound:true,match:null}}
function validState(s){return !!(s&&s.version===1&&Number.isFinite(s.credits)&&s.credits>=0&&s.stats&&s.unlocked&&s.equipped&&Object.keys(catalog).every(k=>Array.isArray(s.unlocked[k])&&s.unlocked[k].includes(s.equipped[k])&&catalog[k].some(i=>i[0]===s.equipped[k]))&&(!s.match||validMatch(s.match)))}
function validMatch(m){return !!(m&&['cpu','local','ladder','practice','trick'].includes(m.mode)&&['aim','moving','place','handoff','over'].includes(m.phase)&&[0,1].includes(m.turn)&&Array.isArray(m.balls)&&m.balls.length>=2&&m.balls.length<=16&&m.balls.some(b=>b.n===0)&&new Set(m.balls.map(b=>b.n)).size===m.balls.length&&m.balls.every(b=>Number.isInteger(b.n)&&b.n>=0&&b.n<=15&&['x','y','vx','vy'].every(k=>Number.isFinite(b[k])))&&Array.isArray(m.groups))}
function buy(s,k,id){let item=catalog[k]?.find(i=>i[0]===id);if(!item)return false;if(!s.unlocked[k].includes(id)){if(s.credits<item[2])return false;s.credits-=item[2];s.unlocked[k].push(id)}s.equipped[k]=id;return true}
function newMatch(mode='cpu',difficulty=1,stage=0,random=Math.random){
 let b=mode==='trick'?trickLayouts[stage%trickLayouts.length].balls.map(a=>ball(...a)):rack(random);
 return {mode,difficulty:clamp(difficulty|0,0,3),stage,balls:b,turn:0,groups:[null,null],phase:'aim',breakShot:mode!=='practice'&&mode!=='trick',angle:0,power:mode==='practice'||mode==='trick'?.65:1,shot:null,turnRun:0,shots:0,potted:0,bestRun:0,winner:null,result:'',credited:false,reason:mode==='trick'?'Sink every object ball in the shot limit.':'Break the rack.',handoffNext:'aim',limit:mode==='trick'?trickLayouts[stage%trickLayouts.length].shots:0}
}
const cue=m=>m.balls.find(b=>b.n===0),live=m=>m.balls.filter(b=>!b.sunk),remaining=(m,g)=>m.balls.filter(b=>!b.sunk&&group(b.n)===g).length;
function legalTargets(m){const g=m.groups[m.turn];return live(m).filter(b=>b.n!==0&&(m.breakShot?true:!g?b.n!==8:remaining(m,g)?group(b.n)===g:b.n===8))}
function positionOK(m,x,y){return Number.isFinite(x)&&Number.isFinite(y)&&x>=R+2&&x<=W-R-2&&y>=R+2&&y<=H-R-2&&!pockets.some(p=>dist(p,{x,y})<LIP_RADIUS+R)&&!m.balls.some(b=>b.n!==0&&!b.sunk&&dist(b,{x,y})<2*R+.5)}
function place(m,x,y){if(m.phase!=='place'||!positionOK(m,x,y))return false;const b=cue(m);b.x=x;b.y=y;b.sunk=false;b.vx=b.vy=0;return true}
function findSpot(m,preferred={x:W*.25,y:H*.5}){if(positionOK(m,preferred.x,preferred.y))return preferred;for(let step=18;step<Math.max(W,H);step+=18)for(let a=0;a<Math.PI*2;a+=Math.PI/8){let p={x:preferred.x+Math.cos(a)*step,y:preferred.y+Math.sin(a)*step};if(positionOK(m,p.x,p.y))return p}return {x:W*.25,y:H*.5}}
function confirmPlace(m){let b=cue(m);if(m.phase!=='place'||!positionOK(m,b.x,b.y)||b.sunk)return false;m.phase='aim';return true}
function shoot(m,angle,power){if(m.phase!=='aim'||!Number.isFinite(angle)||!Number.isFinite(power)||cue(m).sunk)return false;const b=cue(m),v=150+clamp(power,0,1)*1120;m.angle=angle;m.power=clamp(power,0,1);m.shot={first:null,potted:[],rails:[],afterRail:false,eligible:legalTargets(m).map(b=>b.n),wasBreak:m.breakShot,seconds:0};m.shots++;b.vx=Math.cos(angle)*v;b.vy=Math.sin(angle)*v;m.phase='moving';return true}
function rail(m,b,events){if(m.shot){if(!m.shot.rails.includes(b.n))m.shot.rails.push(b.n);if(m.shot.first!==null)m.shot.afterRail=true}events.push({type:'rail',speed:Math.hypot(b.vx,b.vy)})}
function sink(m,b,events){b.sunk=true;b.vx=b.vy=0;if(m.shot)m.shot.potted.push(b.n);events.push({type:'pocket',n:b.n})}
function spot8(m){const b=m.balls.find(b=>b.n===8);if(!b)return;const p=findSpot(m,{x:W*.68,y:H*.5});Object.assign(b,{x:p.x,y:p.y,vx:0,vy:0,sunk:false})}
function resetCue(m){const p=findSpot(m);Object.assign(cue(m),{...p,sunk:false,vx:0,vy:0})}
function finish(m,winner,reason){m.phase='over';m.winner=winner;m.result=reason;m.reason=reason}
function switchTurn(m,foul,reason){m.turn=1-m.turn;m.turnRun=0;m.reason=reason;m.handoffNext=foul?'place':'aim';if(foul)resetCue(m);m.phase=m.mode==='local'?'handoff':m.handoffNext}
function ready(m){if(m.phase!=='handoff')return false;m.phase=m.handoffNext;return true}
function resolve(m){
 const s=m.shot;if(!s)return;const object=s.potted.filter(n=>n>0);m.potted+=object.length;
 if(m.mode==='practice'||m.mode==='trick'){
  if(s.potted.includes(0))resetCue(m);
  if(m.mode==='trick'){if(!live(m).some(b=>b.n>0))return finish(m,0,'Challenge cleared!');if(m.shots>=m.limit)return finish(m,1,'Shot limit reached.')}
  if(m.mode==='practice'&&!live(m).some(b=>b.n>0))return finish(m,0,'Table cleared!');
  m.phase='aim';m.reason=s.potted.includes(0)?'Scratch — cue ball reset.':object.length?object.length+' pocketed.':'Try the next shot.';return;
 }
 const scratch=s.potted.includes(0),wrong=s.first===null||!s.eligible.includes(s.first),noRail=s.first!==null&&!s.afterRail&&object.length===0;
 // Simplified arcade break: any object pocketed or four distinct object balls touch rails.
 const badBreak=s.wasBreak&&object.length===0&&s.rails.filter(n=>n!==0).length<4;
 const foul=scratch||wrong||noRail||badBreak;
 if(s.wasBreak){m.breakShot=false;if(object.includes(8))spot8(m);if(foul){switchTurn(m,true,scratch?'Scratch on break — ball in hand.':'Illegal break — ball in hand.');return}if(object.some(n=>n!==8)){m.turnRun+=object.filter(n=>n!==8).length;if(m.turn===0||m.mode==='local')m.bestRun=Math.max(m.bestRun,m.turnRun);m.phase='aim';m.reason='Legal break — table open.'}else switchTurn(m,false,'Table open.');return}
 if(object.includes(8)){const win=!foul&&s.eligible.length===1&&s.eligible[0]===8;finish(m,win?m.turn:1-m.turn,win?'Eight ball legally pocketed!':'Illegal eight ball — match lost.');return}
 if(foul){switchTurn(m,true,scratch?'Scratch — ball in hand.':wrong?'Wrong ball / no contact — ball in hand.':'No cushion or pocket after contact — ball in hand.');return}
 if(!m.groups[m.turn]){const assigned=object.map(group).find(Boolean);if(assigned){m.groups[m.turn]=assigned;m.groups[1-m.turn]=other(assigned)}}
 const own=object.filter(n=>group(n)===m.groups[m.turn]).length;
 if(own){m.turnRun+=own;if(m.turn===0||m.mode==='local')m.bestRun=Math.max(m.bestRun,m.turnRun);m.phase='aim';m.reason=own+' '+m.groups[m.turn]+' pocketed — shoot again.'}else switchTurn(m,false,'No legal pocket — next player.');
}
function step(m,dt=DT){
 const events=[];if(m.phase!=='moving')return events;const s=m.shot;s.seconds+=dt;
 let active=live(m);
 // Sub-step every fixed tick; top velocity travels < 11 world units per tick.
 for(const b of active){
  if(mouthAt(b)){sink(m,b,events);continue}
  // Sweep the center to the first mouth or cushion contact, so fast balls cannot skip a pocket.
  b.x=clamp(b.x,MINX,MAXX);b.y=clamp(b.y,MINY,MAXY);
  const speed=Math.hypot(b.vx,b.vy),travel=speed*dt;
  if(speed>0){
   const dx=b.vx/speed,dy=b.vy/speed,hit=traceBoundary(b,dx,dy,speed),advance=Math.min(travel,hit.length);
   b.x+=dx*advance;b.y+=dy*advance;
   if(hit.length<=travel&&hit.pocket){sink(m,b,events);continue}
   const next=Math.max(0,speed-(36+speed*.54)*dt);
   b.vx=dx*next;b.vy=dy*next;
   if(hit.length<=travel&&hit.axis){if(hit.axis==='x')b.vx*=-.83;else b.vy*=-.83;rail(m,b,events)}
   if(next<4)b.vx=b.vy=0;
  }
 }
 active=live(m);
 for(let pass=0;pass<3;pass++)for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
  let a=active[i],b=active[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=2*R)continue;if(d<1e-6){dx=1;dy=0;d=1}
  const nx=dx/d,ny=dy/d,over=(2*R-d)/2+.01;a.x-=nx*over;a.y-=ny*over;b.x+=nx*over;b.y+=ny*over;
  const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel>0){if(s.first===null&&(a.n===0||b.n===0))s.first=a.n===0?b.n:a.n;const impulse=rel*.97;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;if(rel>25)events.push({type:'hit',speed:rel})}
 }
 for(const b of live(m)){
  if(mouthAt(b)){sink(m,b,events);continue}
  if(b.x<MINX||b.x>MAXX){if((b.x<MINX&&b.vx<0)||(b.x>MAXX&&b.vx>0)){b.vx*=-.83;rail(m,b,events)}b.x=clamp(b.x,MINX,MAXX)}
  if(b.y<MINY||b.y>MAXY){if((b.y<MINY&&b.vy<0)||(b.y>MAXY&&b.vy>0)){b.vy*=-.83;rail(m,b,events)}b.y=clamp(b.y,MINY,MAXY)}
 }
 if(s.seconds>18||!live(m).some(b=>Math.hypot(b.vx,b.vy)>4)){for(const b of live(m))b.vx=b.vy=0;resolve(m);events.push({type:'settle'})}
 return events;
}
function pointSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;if(!l)return dist(p,a);const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);return dist(p,{x:a.x+dx*t,y:a.y+dy*t})}
function clearLine(m,a,b,ignore){return live(m).every(o=>ignore.includes(o.n)||pointSegment(o,a,b)>2*R+.5)}
function ghostShot(m,target,route,penalty=0){const b=cue(m),p=route[0],dx=p.x-target.x,dy=p.y-target.y,d=Math.hypot(dx,dy);if(d<1)return null;const ghost={x:target.x-dx/d*2*R,y:target.y-dy/d*2*R};if(ghost.x<R||ghost.x>W-R||ghost.y<R||ghost.y>H-R)return null;const ld=dist(b,ghost);if(ld<1||!clearLine(m,b,ghost,[0,target.n]))return null;let last=target,len=0;for(const next of route){if(!clearLine(m,last,next,[0,target.n]))return null;len+=dist(last,next);last=next}const cos=((ghost.x-b.x)*dx+(ghost.y-b.y)*dy)/(ld*d);if(cos<.28)return null;const angle=Math.atan2(ghost.y-b.y,ghost.x-b.x),power=clamp((ld+len/(cos*.94)+120)/1370,.32,1);return {angle,power,score:cos*90-(ld+len)*.055-penalty+(target.n===8?8:0),target:target.n}}
function bankRoutes(target,pocket){const routes=[];for(const wall of ['top','bottom','left','right']){let horizontal=wall==='top'||wall==='bottom',axis=horizontal?'y':'x',other=horizontal?'x':'y',rail=wall==='top'||wall==='left'?R:horizontal?H-R:W-R;const reflected={...pocket,[axis]:2*rail-pocket[axis]},d=reflected[axis]-target[axis];if(!d)continue;let t=(rail-target[axis])/d;if(t<=0||t>=1)continue;let hit={x:target.x+(reflected.x-target.x)*t,y:target.y+(reflected.y-target.y)*t};if(hit[other]<35||hit[other]>(horizontal?W:H)-35||pockets.some(p=>dist(p,hit)<40))continue;routes.push([hit,pocket])}return routes}
function cpuPlan(m,random=Math.random){
 const d=m.difficulty,b=cue(m),targets=legalTargets(m);if(m.breakShot)return {angle:Math.atan2(H*.5-b.y,W*.68-b.x)+(random()-.5)*[.13,.06,.025,.009][d],power:1};
 let candidates=[];for(const t of targets)for(const p of pockets){let direct=ghostShot(m,t,[p]);if(direct)candidates.push(direct);if(d>=2)for(const route of bankRoutes(t,p)){let s=ghostShot(m,t,route,34);if(s)candidates.push(s)}}
 candidates.sort((a,b)=>b.score-a.score);let shot=candidates.length?candidates[Math.min(candidates.length-1,Math.floor(random()*[4,2,1,1][d]))]:null;
 if(!shot){let sorted=targets.slice().sort((a,b)=>dist(a,cue(m))-dist(b,cue(m))),t=sorted.find(t=>clearLine(m,b,t,[0,t.n]))||sorted[0];if(!t)return {angle:0,power:.55};shot={angle:Math.atan2(t.y-b.y,t.x-b.x),power:clamp(dist(b,t)/650+.35,.45,1)}}
 return {angle:shot.angle+(random()-.5)*[.19,.095,.055,.034][d],power:clamp(shot.power+(random()-.5)*[.20,.13,.09,.065][d],.2,1)}
}
function cpuPlace(m){const targets=legalTargets(m);let best=null;for(const t of targets)for(const p of pockets){const dx=p.x-t.x,dy=p.y-t.y,d=Math.hypot(dx,dy);if(!d)continue;let pos={x:t.x-dx/d*85,y:t.y-dy/d*85};if(positionOK(m,pos.x,pos.y)&&clearLine(m,pos,t,[0,t.n])){let score=-d;if(!best||score>best.score)best={...pos,score}}}const p=best||findSpot(m);place(m,p.x,p.y);confirmPlace(m)}
function award(s){let m=s.match;if(!m||m.phase!=='over'||m.credited)return 0;m.credited=true;let n=0;s.stats.shots+=m.shots;s.stats.potted+=m.potted;s.stats.bestRun=Math.max(s.stats.bestRun,m.bestRun);
 if(m.mode==='cpu'||m.mode==='ladder'){if(m.winner===0){s.stats.wins++;s.stats.streak++;n=70+40*m.difficulty;if(m.mode==='ladder'&&m.stage===s.stats.ladder){s.stats.ladder=Math.min(4,s.stats.ladder+1);n+=45}}else{s.stats.losses++;s.stats.streak=0;n=15}}
 else if(m.mode==='local'){s.stats.local++;n=35}else if(m.mode==='trick'&&m.winner===0){s.stats.tricks++;n=45}else if(m.mode==='practice'&&m.winner===0)n=10;
 s.credits+=n;return n}
return {W,H,R,POCKET,DROP_RADIUS,LIP_RADIUS,LIP_SPEED,DT,pockets,traceBoundary,difficulties,colors,catalog,trickLayouts,initial,validState,validMatch,buy,newMatch,cue,live,remaining,legalTargets,positionOK,place,confirmPlace,ready,shoot,step,resolve,cpuPlan,cpuPlace,award,group,other,findSpot,dist};
}
