// Variables used by Scriptable.
// icon-color: deep-blue; icon-glyph: plane;
// @pocket-arcade {"title":"Pocket Squadron","genre":"Arcade shooter","icon":"space"}
// POCKET SQUADRON — Operation Breakwater | development build 0.1.1
// Original aircraft, environments and fictional adversaries; no external assets.
function createSquadronEngine(random=Math.random){
 const W=320,H=480,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const ships={
  falcon:{name:"F-01 FALCON",role:"Multipurpose fighter",hp:5,speed:250,rate:.20,damage:1.25,charge:16,special:"MISSILE BARRAGE",color:"#80cbed",desc:"Twin cannons. Balanced handling. Guided missiles."},
  wraith:{name:"W-02 WRAITH",role:"Stealth interceptor",hp:3,speed:345,rate:.15,damage:.95,charge:18,special:"PHASE CLOAK",color:"#b5a6ff",desc:"Rapid precision cannon. Cloak grants six seconds of protection."},
  titan:{name:"T-03 TITAN",role:"Heavy assault aircraft",hp:8,speed:177,rate:.33,damage:1.25,charge:22,special:"CLUSTER BURST",color:"#e3c17c",desc:"Wide four-gun spread. Heavy armor. Clears nearby threats."}
 };
 const types={
  scout:{hp:2,w:18,h:22,speed:74,score:100,rate:2.5},
  interceptor:{hp:3,w:20,h:24,speed:115,score:150,rate:2.1},
  helicopter:{hp:6,w:26,h:26,speed:50,score:200,rate:1.65},
  gunboat:{hp:8,w:25,h:38,speed:42,score:250,rate:1.45},
  bomber:{hp:12,w:33,h:28,speed:48,score:300,rate:2.0},
  turret:{hp:9,w:20,h:20,speed:34,score:220,rate:1.3},
  frigate:{hp:150,w:88,h:76,speed:30,score:1500,rate:.85}
 };
 const modes={CADET:{enemySpeed:.78,damage:.80,health:.85},ACE:{enemySpeed:1,damage:1,health:1},VETERAN:{enemySpeed:1.23,damage:1.22,health:1.26}};
 const timeline=[
  [3,"scout",5,"vee"],[10,"scout",6,"line"],[17,"interceptor",4,"cross"],[24,"gunboat",3,"line"],[29,"helicopter",3,"sweep"],[36,"scout",7,"vee"],[42,"bomber",2,"line"],[46,"interceptor",5,"cross"],
  [53,"turret",4,"line"],[60,"gunboat",3,"line"],[65,"helicopter",4,"sweep"],[72,"scout",6,"vee"],[77,"bomber",3,"line"],[82,"interceptor",5,"cross"],
  [90,"frigate",1,"center","MINIBOSS · IRONCLAD"],[100,"scout",5,"vee"],[107,"gunboat",4,"line"],[114,"helicopter",4,"sweep"],[121,"turret",4,"line"],[127,"bomber",3,"line"],[133,"interceptor",6,"cross"],[140,"scout",7,"vee"],[148,"gunboat",3,"line"],[155,"bomber",3,"line"]
 ];
 function initialSave(){return {version:1,ship:"falcon",difficulty:"CADET",bestScore:0,bestByShip:{falcon:0,wraith:0,titan:0},clears:0,flights:0,bestTime:null,bestRank:"—",last:null,reported:[]}}
 function newRun(ship="falcon",difficulty="CADET",id=Date.now().toString(36)+"-"+Math.floor(random()*1e9).toString(36)){
  ship=ships[ship]?ship:"falcon";difficulty=modes[difficulty]?difficulty:"CADET";const s=ships[ship];
  return {id,ship,difficulty,phase:"playing",time:0,score:0,kills:0,hp:s.hp,maxHP:s.hp,weapon:1,charge:1,shield:0,inv:2,cloak:0,x:W/2,y:H-65,tx:W/2,ty:H-65,fire:0,events:0,spawnQueue:[],enemies:[],shots:[],hostile:[],drops:[],particles:[],boss:null,notice:"OPERATION BREAKWATER",noticeTime:3,nextId:1,combo:0,comboTime:0,maxCombo:0,shake:0,flash:0,sound:[],bossSpawned:false,winTimer:0,damageTaken:0};
 }
 const tell=(r,s,t=2.5)=>{r.notice=s;r.noticeTime=t};
 const sound=(r,s)=>{if(r.sound.length<8)r.sound.push(s)};
 function target(r,x,y){r.tx=clamp(x,16,W-16);r.ty=clamp(y,r.boss?210:100,H-18)}
 function burst(r,x,y,color,n=15,force=1){
  for(let i=0;i<n;i++){const a=random()*Math.PI*2,v=(22+random()*100)*force;r.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+random()*.62,max:.9,c:color,size:1+random()*3})}
  if(r.particles.length>400)r.particles.splice(0,r.particles.length-400)
 }
 function hit(r,n=1){
  if(r.phase!=="playing"||r.inv>0||r.cloak>0)return;
  if(r.shield){r.shield--;sound(r,"shield")}else{r.hp-=n;r.damageTaken+=n;sound(r,"hit")}
  r.inv=1.1;r.combo=0;r.shake=7;r.flash=.15;burst(r,r.x,r.y,"#ffad69",24);
  if(r.hp<=0){r.hp=0;r.phase="down";burst(r,r.x,r.y,"#ffd883",65,1.8);sound(r,"boom")}
 }
 function spawn(r,kind,x,dir=1){const t=types[kind],m=modes[r.difficulty];r.enemies.push({id:r.nextId++,kind,x,y:-t.h,bx:x,dir,age:0,hp:Math.ceil(t.hp*m.health),maxHP:Math.ceil(t.hp*m.health),w:t.w,h:t.h,fire:.5+random()*t.rate,hit:0})}
 function formation(r,kind,n,pattern){
  for(let i=0;i<n;i++){let x=n===1?160:38+i*(244/(n-1)),delay=i*.20,dir=i%2?1:-1;
   if(pattern==="cross"){x=i%2?W-26:26;delay=i*.38}
   if(pattern==="vee"){delay=Math.abs(i-(n-1)/2)*.21}
   if(pattern==="sweep"){x=32+i*(256/Math.max(1,n-1));delay=i*.45}
   r.spawnQueue.push({at:r.time+delay,kind,x,dir})
  }
 }
 function projectile(r,x,y,vx,vy,dmg,opts={}){r.shots.push({x,y,vx,vy,dmg,pierce:opts.pierce||1,kind:opts.kind||"bolt",hits:[],life:opts.life||2.5,homing:!!opts.homing})}
 function fire(r){
  const p=ships[r.ship],n=r.weapon;
  if(r.ship==="falcon"){for(const x of [-7,7])projectile(r,r.x+x,r.y-10,0,-455,p.damage);if(n>=2)projectile(r,r.x,r.y-16,0,-490,p.damage);if(n>=3)for(const v of [-65,65])projectile(r,r.x+v/10,r.y-8,v,-420,p.damage)}
  if(r.ship==="wraith"){projectile(r,r.x,r.y-15,0,-590,p.damage*(1+.32*(n-1)),{pierce:n,kind:"rail"});if(n===3)for(const v of [-36,36])projectile(r,r.x,r.y-10,v,-540,p.damage,{kind:"rail"})}
  if(r.ship==="titan"){for(const v of [-95,-30,30,95])projectile(r,r.x+v/9,r.y-8,v,-365,p.damage*(1+.18*(n-1)),{kind:"heavy"});if(n>=2)projectile(r,r.x,r.y-13,0,-380,p.damage*1.5,{kind:"heavy",pierce:2});if(n===3)for(const v of [-155,155])projectile(r,r.x+v/12,r.y-6,v,-335,p.damage,{kind:"heavy"})}
  sound(r,"fire");if(r.shots.length>500)r.shots.splice(0,r.shots.length-500)
 }
 function aim(r,x,y,spread=0,speed=125,kind="orb"){
  if(r.hostile.length>=300)return;
  let a=Math.atan2(r.y-y,r.x-x)+spread;speed*=modes[r.difficulty].enemySpeed;
  r.hostile.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind})
 }
 function angle(r,x,y,a,speed,kind="orb"){
  if(r.hostile.length<300){speed*=modes[r.difficulty].enemySpeed;r.hostile.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind})}
 }
 function enemyFire(r,e){
  if(e.kind==="frigate"){for(let i=-2;i<=2;i++)aim(r,e.x,e.y+32,i*.20,145,"heavy");return}
  if(e.kind==="bomber"){for(let i=-1;i<=1;i++)angle(r,e.x+i*10,e.y+15,Math.PI/2+i*.25,98,"heavy");return}
  if(e.kind==="gunboat"||e.kind==="turret"){for(const a of [-.14,.14])aim(r,e.x,e.y+5,a,130);return}
  if(e.kind==="helicopter"){for(const a of [-.33,0,.33])aim(r,e.x,e.y+10,a,112);return}
  aim(r,e.x,e.y+8,0,e.kind==="interceptor"?170:125)
 }
 function drop(r,x,y,kind){r.drops.push({x,y,kind,age:0})}
 function destroy(r,e){
  if(e.dead)return;e.dead=true;r.kills++;r.combo++;r.maxCombo=Math.max(r.maxCombo,r.combo);r.comboTime=3.5;r.score+=types[e.kind].score*(1+Math.min(4,Math.floor(r.combo/5)));
  burst(r,e.x,e.y,"#ffbd68",e.kind==="frigate"?85:22,e.kind==="frigate"?1.5:1);burst(r,e.x,e.y,"#f8efda",8);
  if(e.kind==="frigate"){r.shake=12;tell(r,"IRONCLAD DESTROYED");drop(r,e.x-20,e.y,"repair");drop(r,e.x+20,e.y,"power");sound(r,"boom")}
  else if(random()<.19){const n=random();drop(r,e.x,e.y,n<.40?"power":n<.65?"charge":n<.86?"shield":"repair")}
  sound(r,"pop");
 }
 function spawnBoss(r){
  r.bossSpawned=true;r.spawnQueue=[];r.hostile=[];r.enemies=[];r.drops=[];
  const h=modes[r.difficulty].health;
  const parts=[["PORT TURRET",-57,-29,32,28,46],["STARBOARD TURRET",57,-29,32,28,46],["PORT BATTERY",-57,20,30,36,55],["STARBOARD BATTERY",57,20,30,36,55],["FORWARD TURRET",0,-55,32,28,54],["HANGAR",0,43,42,29,62]];
  r.boss={x:160,y:-104,age:0,phase:1,hp:Math.round(280*h),maxHP:Math.round(280*h),fire:2,launch:5,hit:0,parts:parts.map((p,i)=>({id:10000+i,name:p[0],dx:p[1],dy:p[2],w:p[3],h:p[4],hp:Math.round(p[5]*h),maxHP:Math.round(p[5]*h),fire:1.1+i*.34,hit:0,dead:false}))};
  r.hp=Math.min(r.maxHP,r.hp+1);r.charge=1;r.inv=2;r.ty=Math.max(r.ty,210);tell(r,"WARNING · LEVIATHAN",4);sound(r,"warning")
 }
 function bossHit(r,b,shot){
  if(b.y<40)return false;
  if(b.phase===1){
   for(const p of b.parts){if(!p.dead&&!shot.hits.includes(p.id)&&Math.abs(shot.x-(b.x+p.dx))<p.w/2+3&&Math.abs(shot.y-(b.y+p.dy))<p.h/2+4){shot.hits.push(p.id);p.hp-=shot.dmg;p.hit=.10;if(p.hp<=0){p.dead=true;burst(r,b.x+p.dx,b.y+p.dy,"#ffad55",55,1.4);r.score+=700;r.kills++;r.shake=7;sound(r,"boom");if(b.parts.every(x=>x.dead)){b.phase=2;b.fire=1.1;r.hostile=[];r.flash=.25;tell(r,"ARMOR BREACHED · CORE EXPOSED",3.5);sound(r,"warning")}}return true}}
   // Shots can reach upper components through the decorative armored deck.
   // Only exposed functional components receive damage.
  }else if(!shot.hits.includes(99999)&&Math.abs(shot.x-b.x)<24&&Math.abs(shot.y-b.y)<33){
   shot.hits.push(99999);b.hp-=shot.dmg;b.hit=.09;
   if(b.hp<=0&&!r.winTimer){b.hp=0;r.winTimer=3;r.hostile=[];r.enemies=[];r.score+=4000;r.kills++;r.shake=18;r.flash=.6;for(let i=0;i<18;i++)burst(r,b.x+(random()-.5)*134,b.y+(random()-.5)*136,i%2?"#fff2b3":"#ff8953",20,1.8);sound(r,"boom")}
   return true
  }
  return false
 }
 function special(r){
  if(r.phase!=="playing"||r.winTimer||r.charge<1)return false;r.charge=0;sound(r,"special");
  if(r.ship==="falcon"){for(let i=0;i<14;i++){const a=-Math.PI/2+(i-6.5)*.14;projectile(r,r.x+(i-6.5)*2,r.y,Math.cos(a)*200,Math.sin(a)*250,7,{kind:"missile",homing:true,life:4,pierce:1})}tell(r,"MISSILE BARRAGE")}
  if(r.ship==="wraith"){r.cloak=6;r.inv=6;r.hostile=r.hostile.filter(b=>dist(b,r)>80);tell(r,"PHASE CLOAK")}
  if(r.ship==="titan"){r.hostile=[];for(const e of r.enemies){e.hp-=18;if(e.hp<=0)destroy(r,e)}if(r.boss){const b=r.boss;if(b.phase===1){for(const p of b.parts)if(!p.dead){const q={x:b.x+p.dx,y:b.y+p.dy,dmg:25,hits:[]};bossHit(r,b,q)}}else bossHit(r,b,{x:b.x,y:b.y,dmg:70,hits:[]})}for(let i=0;i<28;i++){const a=i*Math.PI*2/28;projectile(r,r.x,r.y,Math.cos(a)*290,Math.sin(a)*290,5,{kind:"heavy",life:1.8,pierce:2})}r.flash=.3;r.shake=10;tell(r,"CLUSTER BURST")}
  return true
 }
 function nearest(r,q){
  let best=null,d=Infinity;for(const e of r.enemies)if(!e.dead){const n=dist(e,q);if(n<d){best=e;d=n}}
  const b=r.boss;if(b&&!r.winTimer){if(b.phase===1){for(const p of b.parts)if(!p.dead){const e={x:b.x+p.dx,y:b.y+p.dy};const n=dist(e,q);if(n<d){best=e;d=n}}}else{const n=dist(b,q);if(n<d)best=b}}
  return best
 }
 function bossTick(r,dt){
  const b=r.boss;if(!b)return;b.age+=dt;b.hit=Math.max(0,b.hit-dt);
  if(r.winTimer){r.winTimer-=dt;b.y-=dt*14;if(r.winTimer<=0){r.winTimer=0;r.phase="cleared"}return}
  b.y=Math.min(113,b.y+32*dt);b.x=160+Math.sin(b.age*.43)*29;
  if(b.y<64)return;
  if(b.phase===1){for(const p of b.parts){p.hit=Math.max(0,p.hit-dt);if(p.dead)continue;p.fire-=dt;if(p.fire<=0){const x=b.x+p.dx,y=b.y+p.dy;if(p.name==="HANGAR"){if(r.enemies.length<4){spawn(r,"scout",x-30);spawn(r,"scout",x+30)}p.fire=7}else if(p.name.includes("BATTERY")){for(const a of [-.24,.24])aim(r,x,y,a,105,"heavy");p.fire=2.65}else{aim(r,x,y,-.10,148);aim(r,x,y,.10,148);p.fire=2.25}}}}
  else{b.fire-=dt;if(b.fire<=0){let wave=Math.floor(b.age/5)%3;
   if(wave===0)for(let i=0;i<11;i++)angle(r,b.x,b.y+55,.35+i*(Math.PI-.7)/10,135,"heavy");
   if(wave===1)for(let i=-3;i<=3;i++)aim(r,b.x,b.y+36,i*.17,155);
   if(wave===2)for(let i=0;i<12;i++)angle(r,b.x,b.y+30,b.age*.6+i*Math.PI/6,112,"orb");
   b.fire=b.hp<b.maxHP*.35?.62:.95;
  }}
 }
 function tick(r,dt){
  dt=clamp(dt,0,.05);r.shake=Math.max(0,r.shake-dt*18);r.flash=Math.max(0,r.flash-dt*2);r.noticeTime=Math.max(0,r.noticeTime-dt);
  for(const p of r.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}r.particles=r.particles.filter(p=>p.life>0);
  if(r.phase!=="playing")return;r.time+=dt;r.inv=Math.max(0,r.inv-dt);r.cloak=Math.max(0,r.cloak-dt);r.comboTime-=dt;if(r.comboTime<=0)r.combo=0;
  if(r.winTimer){bossTick(r,dt);return}
  r.charge=Math.min(1,r.charge+dt/ships[r.ship].charge);
  const dx=r.tx-r.x,dy=r.ty-r.y,l=Math.hypot(dx,dy),m=Math.min(l,ships[r.ship].speed*dt);
  if(l){r.x+=dx/l*m;r.y+=dy/l*m}
  r.fire-=dt;if(r.fire<=0){fire(r);r.fire=ships[r.ship].rate}
  if(!r.bossSpawned){
   if(r.time>160&&r.enemies.length===0&&r.spawnQueue.length===0)spawnBoss(r);
   else if(r.time>175)spawnBoss(r);
   while(r.events<timeline.length&&r.time>=timeline[r.events][0]){const t=timeline[r.events++];formation(r,t[1],t[2],t[3]);if(t[4])tell(r,t[4],3)}
   for(const t of r.spawnQueue)if(!t.done&&r.time>=t.at){spawn(r,t.kind,t.x,t.dir);t.done=true}r.spawnQueue=r.spawnQueue.filter(t=>!t.done)
  }
  for(const e of r.enemies){if(e.dead)continue;e.age+=dt;e.hit=Math.max(0,e.hit-dt);e.fire-=dt;const t=types[e.kind];
   if(e.kind==="frigate"){e.y=Math.min(e.y+32*dt,104);e.x=160+Math.sin(e.age*.65)*55}
   else if(e.kind==="helicopter"){e.y+=t.speed*dt*(e.age<3?1:.6);e.x=clamp(e.bx+Math.sin(e.age*1.4)*54,16,W-16)}
   else if(e.kind==="interceptor"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.2)*82*e.dir,16,W-16)}
   else if(e.kind==="scout"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.8)*20,14,W-14)}
   else{e.y+=t.speed*dt;e.x=e.bx+Math.sin(e.age*.7)*(e.kind==="gunboat"?8:2)}
   if(e.fire<=0&&e.y>8&&e.y<r.y-10){enemyFire(r,e);e.fire=t.rate/(modes[r.difficulty].enemySpeed)+random()*.4}
   if(e.y>H+60)e.dead=true;
  }
  bossTick(r,dt);
  for(const q of r.shots){q.life-=dt;
   if(q.homing){const e=nearest(r,q);if(e){const a=Math.atan2(e.y-q.y,e.x-q.x),v=375;q.vx+=(Math.cos(a)*v-q.vx)*Math.min(1,dt*9);q.vy+=(Math.sin(a)*v-q.vy)*Math.min(1,dt*9)}}
   q.x+=q.vx*dt;q.y+=q.vy*dt;
   for(const e of r.enemies){if(q.pierce<=0)break;if(!e.dead&&!q.hits.includes(e.id)&&Math.abs(q.x-e.x)<e.w/2+3&&Math.abs(q.y-e.y)<e.h/2+3){q.hits.push(e.id);q.pierce--;e.hp-=q.dmg;e.hit=.09;if(e.hp<=0)destroy(r,e);else burst(r,q.x,q.y,"#f6df91",3,.5)}}
   if(q.pierce>0&&r.boss&&!r.winTimer&&bossHit(r,r.boss,q))q.pierce--;
  }
  r.shots=r.shots.filter(q=>q.pierce>0&&q.life>0&&q.y>-40&&q.y<H+50&&q.x>-40&&q.x<W+40);
  for(const e of r.enemies)if(!e.dead&&Math.abs(e.x-r.x)<e.w/2+6&&Math.abs(e.y-r.y)<e.h/2+7){hit(r);if(e.kind!=="frigate")destroy(r,e)}
  r.enemies=r.enemies.filter(e=>!e.dead);
  for(const q of r.hostile){q.x+=q.vx*dt;q.y+=q.vy*dt;if(Math.hypot(q.x-r.x,q.y-r.y)<(q.kind==="heavy"?10:8)){q.dead=true;hit(r)}}
  r.hostile=r.hostile.filter(q=>!q.dead&&q.x>-25&&q.x<W+25&&q.y>-30&&q.y<H+25);
  for(const d of r.drops){d.y+=43*dt;d.age+=dt;if(dist(d,r)<22){d.dead=true;sound(r,"pick");if(d.kind==="power"){if(r.weapon<3)r.weapon++;else r.score+=300}if(d.kind==="charge")r.charge=Math.min(1,r.charge+.42);if(d.kind==="repair")r.hp=Math.min(r.maxHP,r.hp+2);if(d.kind==="shield")r.shield=Math.min(2,r.shield+1);burst(r,d.x,d.y,"#b2ffbd",12);tell(r,{power:"WEAPON LEVEL "+r.weapon,charge:"SPECIAL CHARGED",repair:"HULL REPAIRED",shield:"SHIELD ONLINE"}[d.kind],1.3)}}
  r.drops=r.drops.filter(d=>!d.dead&&d.y<H+25);
 }
 function rank(r){return r.phase!=="cleared"?"—":r.damageTaken<=2?"S":r.damageTaken<=5?"A":"B"}
 function report(s,a){
  if(!a||a.type!=="report"||!ships[a.ship]||!modes[a.difficulty]||typeof a.id!=="string"||!Number.isSafeInteger(a.score)||a.score<0||!Number.isFinite(a.time)||a.time<0||!["playing","down","cleared"].includes(a.phase))return false;
  s.ship=a.ship;s.difficulty=a.difficulty;s.bestScore=Math.max(s.bestScore,a.score);s.bestByShip[a.ship]=Math.max(s.bestByShip[a.ship]||0,a.score);
  let old=s.reported.find(x=>x.id===a.id);if(!old){old={id:a.id,cleared:false};s.reported.push(old);s.flights++;if(s.reported.length>100)s.reported.shift()}
  if(a.phase==="cleared"&&!old.cleared){old.cleared=true;s.clears++;s.bestTime=s.bestTime===null?a.time:Math.min(s.bestTime,a.time);if(["S","A","B"].includes(a.rank)&&({"—":0,B:1,A:2,S:3}[a.rank]||0)>({"—":0,B:1,A:2,S:3}[s.bestRank]||0))s.bestRank=a.rank}
  s.last={ship:a.ship,score:a.score,time:a.time,phase:a.phase,difficulty:a.difficulty,rank:a.rank};return true
 }
 return {W,H,ships,modes,types,timeline,initialSave,newRun,tick,target,special,rank,report,spawnBoss,bossHit}
}

function squadronUI(E){
 const W=E.W,H=E.H,$=id=>document.getElementById(id),canvas=$("game"),g=canvas.getContext("2d"),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let save=window.INITIAL,run=null,screen="hangar",ship=save.ship,difficulty=save.difficulty,drag=null,last=0,checkpoint=0,muted=false,audio=null,lastFire=0,gamepadLast=false,pauseLast=false;
 let pending=[],waiter=null,dirty=false;
 window.nextAction=cb=>{if(pending.length)cb(pending.shift());else waiter=cb};
 function post(a){if(waiter){const f=waiter;waiter=null;f(a)}else{pending=pending.filter(x=>x.type!==a.type);pending.push(a)}dirty=true;$("status").textContent="Saving…"}
 window.receiveStats=(state,error)=>{if(!error){save=state;dirty=false}$("status").textContent=error||"LOCAL RECORD SAVED";if(screen==="hangar"||screen==="result")renderPanel()}
 function report(){if(!run)return;checkpoint=0;post({type:"report",id:run.id,ship:run.ship,difficulty:run.difficulty,score:Math.floor(run.score),time:run.time,phase:run.phase,rank:E.rank(run)})}
 function make(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingEnabled=false;fn(x);return c}
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}
 function line(c,x1,y1,x2,y2,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
 function sprite(c,img,x,y,scale=1){c.imageSmoothingEnabled=false;c.drawImage(img,Math.round(x-img.width*scale/2),Math.round(y-img.height*scale/2),img.width*scale,img.height*scale)}
 const shades={
  falcon:["#172c43","#346383","#749bb1","#c2d2d9","#eef4ee","#569ccc","#1a465d"],
  wraith:["#17182d","#363651","#636782","#9898b3","#d1d2dd","#856ec4","#1b2748"],
  titan:["#292c29","#626244","#90916c","#c6c49d","#eee1b2","#9c884a","#303e32"],
  scout:["#4a242b","#8a4440","#b96e53","#e4a779","#f4d8a1","#b84140","#512f38"],
  interceptor:["#321f34","#774b61","#a17a8d","#d3a7a4","#f7ddbd","#b83f5d","#542e43"],
  bomber:["#322f30","#5d5250","#997c6d","#c8ad95","#f2d6b4","#a37055","#48433e"]
 };
 // Hand-authored silhouette, panel lines and engine details at native pixel scale.
 function aircraft(kind){let p=shades[kind],dark=p[0],shadow=p[1],mid=p[2],light=p[3],hi=p[4],stripe=p[5],glass=p[6];return make(40,44,c=>{
  if(kind==="wraith"){
   poly(c,[[20,1],[23,7],[25,13],[38,33],[37,39],[28,33],[23,35],[20,42],[17,35],[12,33],[3,39],[2,33],[15,13],[17,7]],dark);
   poly(c,[[20,4],[24,15],[35,34],[28,30],[22,27],[20,37],[18,27],[12,30],[5,34],[16,15]],shadow);
   poly(c,[[20,6],[20,26],[7,32],[16,16]],mid);poly(c,[[20,6],[24,16],[33,32],[21,26]],light);
   poly(c,[[16,13],[20,9],[24,13],[23,21],[17,21]],glass);rect(c,19,11,2,5,"#9fe5ff");rect(c,12,29,3,2,stripe);rect(c,25,29,3,2,stripe);
   rect(c,17,35,6,4,dark);rect(c,18,38,4,3,"#b8a4ff");
  }else if(kind==="titan"||kind==="bomber"){
   poly(c,[[17,2],[23,2],[27,10],[27,15],[36,17],[39,22],[39,36],[31,40],[26,35],[24,41],[16,41],[14,35],[9,40],[1,36],[1,22],[4,17],[13,15],[13,10]],dark);
   rect(c,4,20,14,16,shadow);rect(c,22,20,14,16,shadow);rect(c,7,18,8,16,mid);rect(c,25,18,8,16,mid);
   poly(c,[[18,5],[22,5],[25,12],[25,33],[22,39],[18,39],[15,33],[15,12]],light);
   rect(c,17,11,6,12,glass);rect(c,18,12,2,6,"#8bd7dd");rect(c,17,25,6,6,shadow);rect(c,19,25,2,6,stripe);
   for(const x of [5,11,26,32]){rect(c,x,23,3,12,dark);rect(c,x,22,3,5,hi);rect(c,x,34,3,4,"#f8ad62")}
   rect(c,5,18,7,2,stripe);rect(c,28,18,7,2,stripe);rect(c,17,39,6,2,"#ffc482");
  }else{
   poly(c,[[20,1],[24,9],[25,17],[36,19],[39,28],[39,33],[28,30],[25,35],[25,40],[21,43],[19,43],[15,40],[15,35],[12,30],[1,33],[1,28],[4,19],[15,17],[16,9]],dark);
   poly(c,[[20,4],[23,12],[23,20],[35,21],[36,29],[27,26],[23,29],[22,39],[18,39],[17,29],[13,26],[4,29],[5,21],[17,20],[17,12]],mid);
   poly(c,[[20,4],[20,33],[17,29],[13,26],[5,28],[6,22],[17,19],[18,10]],light);rect(c,19,8,2,5,hi);
   poly(c,[[17,12],[20,10],[23,12],[23,20],[20,23],[17,20]],glass);rect(c,18,13,2,5,"#a6f1ff");
   rect(c,7,22,8,2,stripe);rect(c,25,22,8,2,stripe);rect(c,8,25,4,1,hi);rect(c,28,25,4,1,hi);rect(c,14,31,4,4,shadow);rect(c,22,31,4,4,shadow);
   rect(c,17,36,6,4,dark);rect(c,18,39,2,3,"#ffd987");rect(c,21,39,2,3,"#ffd987");
  }
 })}
 const sprites={};["falcon","wraith","titan","scout","interceptor","bomber"].forEach(k=>sprites[k]=aircraft(k));
 sprites.helicopter=make(35,42,c=>{rect(c,16,5,3,17,"#312c30");rect(c,13,5,9,3,"#a98769");poly(c,[[12,13],[23,13],[27,23],[24,35],[17,40],[10,35],[8,23]],"#322d32");poly(c,[[14,15],[22,15],[24,24],[21,34],[17,37],[13,34],[11,24]],"#a17b59");rect(c,14,25,7,8,"#3c4c5b");rect(c,15,30,4,2,"#82bdce");rect(c,4,20,8,6,"#634737");rect(c,23,20,8,6,"#634737");rect(c,15,17,5,5,"#dfbb85");rect(c,16,18,3,3,"#242f39")});
 sprites.gunboat=make(30,44,c=>{poly(c,[[11,1],[19,1],[26,12],[27,33],[23,41],[7,41],[3,33],[4,12]],"#263b48");poly(c,[[12,4],[18,4],[23,13],[23,35],[20,38],[10,38],[7,35],[7,13]],"#738b8e");rect(c,9,12,12,18,"#9da9a2");rect(c,11,13,8,8,"#3c5860");rect(c,12,14,6,3,"#cee0d6");rect(c,10,24,10,8,"#506769");rect(c,13,26,4,10,"#303e48");rect(c,10,33,10,3,"#a1bdb6");rect(c,8,38,4,2,"#364e58");rect(c,18,38,4,2,"#364e58")});
 sprites.turret=make(28,28,c=>{rect(c,3,3,22,22,"#4c4c48");rect(c,5,5,18,18,"#7c857d");rect(c,7,7,14,14,"#aeb8ae");rect(c,9,10,10,10,"#56676a");rect(c,12,15,4,11,"#283d43");rect(c,13,15,1,10,"#c2d0c0");for(let i=0;i<4;i++)rect(c,5+(i%2)*16,5+Math.floor(i/2)*16,2,2,"#e3d3a4")});
 sprites.frigate=make(90,78,c=>{poly(c,[[45,0],[68,12],[82,32],[82,62],[72,77],[18,77],[8,62],[8,32],[22,12]],"#1d3544");poly(c,[[45,5],[65,15],[76,34],[76,62],[68,72],[22,72],[14,62],[14,34],[25,15]],"#64808b");rect(c,28,21,34,40,"#9bb1b2");rect(c,30,24,30,11,"#395b68");rect(c,35,28,20,3,"#b6e6e4");rect(c,33,40,24,17,"#425d65");rect(c,37,43,16,10,"#b3b8a6");for(const x of [22,68]){rect(c,x-6,35,12,13,"#293f4a");rect(c,x-4,37,8,8,"#a8b8b4");rect(c,x-1,43,3,12,"#435e65")}rect(c,26,64,38,5,"#394f59");rect(c,29,65,5,3,"#e2b37a");rect(c,56,65,5,3,"#e2b37a")});
 // Pixel-textured scenery, pre-rendered once — no remote images or per-frame noise allocation.
 let seed=1987;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const ocean=make(320,480,c=>{rect(c,0,0,320,480,"#1d6179");for(let i=0;i<2600;i++){const x=rand()*320,y=rand()*480,w=3+rand()*16;rect(c,x,y,w,1,["#206a83","#246e87","#286f85","#368197","#19596f"][Math.floor(rand()*5)])}for(let i=0;i<120;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,4+rand()*10,1,"#4b94a4");rect(c,x+3,y+1,3,1,"#2e7b91")}});
 function island(side){return make(175,380,c=>{
  const pts=[[0,0],[49,0],[61,17],[91,26],[102,47],[132,58],[138,83],[151,103],[133,124],[155,152],[144,182],[164,211],[139,225],[132,257],[106,278],[103,307],[81,323],[70,354],[33,365],[0,380]];
  poly(c,pts.map(p=>[p[0]+6,p[1]]),"#6daca9");poly(c,pts,"#d8d5a0");poly(c,pts.map(p=>[Math.max(0,p[0]-11),p[1]]),"#577e66");poly(c,pts.map(p=>[Math.max(0,p[0]-25),p[1]]),"#386657");
  c.save();c.beginPath();pts.map(p=>[Math.max(0,p[0]-22),p[1]]).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
  for(let i=0;i<300;i++){let x=rand()*130,y=rand()*370;rect(c,x,y,4+rand()*8,3+rand()*5,["#4f795f","#345c50","#416f59","#67916b"][Math.floor(rand()*4)])}
  for(let y=20;y<370;y+=32){for(let k=0;k<3;k++){const x=rand()*115;rect(c,x-3,y+3,9,6,"#294b44");poly(c,[[x,y-5],[x+6,y+5],[x-6,y+5]],"#668b62");rect(c,x-1,y+3,2,5,"#394e41")}}
  rect(c,8,188,80,12,"#536567");rect(c,8,192,80,2,"#a3ae9e");for(let x=10;x<84;x+=13)rect(c,x,194,7,1,"#e2dcb9");
  for(const [x,y] of [[13,145],[45,159],[18,216],[65,213]]){rect(c,x+3,y+4,21,15,"#2c4b4a");rect(c,x,y,20,14,"#7f9290");rect(c,x+2,y+2,16,10,"#b9c2ac");rect(c,x+3,y+3,14,1,"#e2dec1");rect(c,x+4,y+9,6,3,"#647b7b")}
  c.restore();
 })}
 const land=island(),cloud=make(100,52,c=>{for(let i=0;i<130;i++){let x=rand()*90+5,y=rand()*44+4;if(Math.pow((x-50)/49,2)+Math.pow((y-26)/22,2)<1)rect(c,x,y,4+rand()*15,3+rand()*7,["#b8d0cb22","#dbe7d22e","#e9f0dd33"][Math.floor(rand()*3)])}});
 function landscape(t){
  g.imageSmoothingEnabled=false;let y=((t*35)%480);g.drawImage(ocean,0,y);g.drawImage(ocean,0,y-480);
  // Choreographed coast passages at successive mission sections.
  const islands=[{start:17,x:0,mirror:false},{start:51,x:0,mirror:true},{start:91,x:-35,mirror:false},{start:121,x:0,mirror:true}];
  for(const i of islands){let iy=(t-i.start)*31-390;if(iy>-390&&iy<H){g.save();if(i.mirror){g.translate(W,0);g.scale(-1,1)}g.drawImage(land,i.x,iy);g.restore()}}
  for(let i=0;i<5;i++){let cy=((t*57+i*137)%700)-120,cx=(i*91+Math.sin(t*.11+i)*32)%W;g.globalAlpha=.50;g.drawImage(cloud,cx-50,cy);g.globalAlpha=1}
  // Thin edge vignettes and surface haze.
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,"#061a2d45");gr.addColorStop(.15,"#061a2d00");gr.addColorStop(.85,"#061a2d00");gr.addColorStop(1,"#061a2d45");g.fillStyle=gr;g.fillRect(0,0,W,H);
 }
 function wake(x,y,w){for(let i=0;i<6;i++){const o=i*4;rect(g,x-w/2-o*.4,y+o,w+o*.8,1,"#b3e2dc"+["70","55","40","31","20","10"][i])}}
 function exhaust(x,y,col,t){let n=5+Math.sin(t*42)*2;rect(g,x-6,y+10,3,n,col);rect(g,x+3,y+10,3,n,col);rect(g,x-5,y+12,1,n,"#fff1b4");rect(g,x+4,y+12,1,n,"#fff1b4")}
 function drawEnemy(e,t){let im=sprites[e.kind];if(!im)return;let scale=e.kind==="frigate"?1:e.kind==="bomber"?.9:e.kind==="gunboat"?.86:e.kind==="helicopter"?.85:e.kind==="turret"?.85:.64;
  if(e.kind==="gunboat"||e.kind==="frigate")wake(e.x,e.y+e.h*.45,e.w*.8);
  g.globalAlpha=.23;sprite(g,im,e.x+7,e.y+8,scale);g.globalAlpha=1;
  g.save();g.translate(Math.round(e.x),Math.round(e.y));if(["scout","interceptor","bomber"].includes(e.kind))g.rotate(Math.PI);sprite(g,im,0,0,scale);g.restore();
  if(e.kind==="helicopter"){g.save();g.translate(e.x,e.y-4);g.rotate(t*32);rect(g,-18,-1,36,2,"#d0dad29b");rect(g,-1,-18,2,36,"#d0dad29b");g.restore()}
  if(e.hit>0){rect(g,e.x-3,e.y-3,6,6,"#fff4c68c")}
  if(e.maxHP>5){rect(g,e.x-e.w/2,e.y-e.h/2-6,e.w,2,"#153442");rect(g,e.x-e.w/2,e.y-e.h/2-6,e.w*Math.max(0,e.hp/e.maxHP),2,"#ffae78")}
 }
 const hull=make(174,184,c=>{
  poly(c,[[87,0],[114,11],[140,28],[155,52],[166,63],[166,147],[151,175],[23,175],[8,147],[8,63],[19,52],[34,28],[60,11]],"#172e3c");
  poly(c,[[87,5],[113,16],[137,33],[150,57],[160,68],[160,145],[148,169],[26,169],[14,145],[14,68],[24,57],[37,33],[61,16]],"#536d77");
  poly(c,[[87,9],[112,20],[133,35],[146,61],[153,72],[153,142],[143,163],[31,163],[21,142],[21,72],[28,61],[41,35],[62,20]],"#869d9c");
  poly(c,[[87,13],[111,24],[127,40],[139,65],[143,140],[135,158],[39,158],[31,140],[35,65],[47,40],[63,24]],"#657e83");
  rect(c,52,30,70,124,"#435f69");rect(c,56,33,62,116,"#a4b4ad");rect(c,60,37,54,108,"#788a87");rect(c,64,39,46,49,"#57737a");rect(c,67,42,40,18,"#b5c5bd");rect(c,70,45,34,10,"#34535f");rect(c,72,46,30,2,"#b8e9e4");rect(c,70,61,34,23,"#849891");
  for(let i=0;i<8;i++){rect(c,24,65+i*10,12,5,"#415b64");rect(c,138,65+i*10,12,5,"#415b64");rect(c,24,65+i*10,11,1,"#a0b4b1");rect(c,139,65+i*10,10,1,"#a0b4b1")}
  for(const x of [43,126])for(let y=67;y<152;y+=21){rect(c,x-4,y,9,15,"#324b56");rect(c,x-2,y+2,5,11,"#a6b4a9");rect(c,x-1,y+3,3,2,"#d9d7ab")}
  rect(c,55,99,64,41,"#3b555f");rect(c,59,102,56,35,"#7d908b");for(let y=104;y<135;y+=5)rect(c,60,y,54,1,"#546f75");
  rect(c,50,147,74,10,"#334c59");for(let i=0;i<9;i++)rect(c,53+i*8,149,4,5,i%2?"#c6b476":"#657980");
  for(const x of [32,142]){rect(c,x-7,153,14,9,"#1d3d4b");rect(c,x-4,157,8,3,"#a7d8dc")}
  rect(c,86,8,2,12,"#d2d4bc");rect(c,84,17,6,2,"#d2d4bc");
 });
 function drawBoss(b,t){
  wake(b.x,b.y+80,108);g.globalAlpha=.23;sprite(g,hull,b.x+7,b.y+8);g.globalAlpha=1;sprite(g,hull,b.x,b.y);
  for(const p of b.parts){const x=b.x+p.dx,y=b.y+p.dy,w=p.w,h=p.h;
   rect(g,x-w/2-2,y-h/2-2,w+4,h+4,"#374e58");
   if(p.dead){rect(g,x-w/2,y-h/2,w,h,"#26333b");rect(g,x-w/2+3,y-h/2+3,w-6,h-6,"#161f28");for(let i=0;i<7;i++){let xx=x-w/2+3+(i*13)%Math.max(3,w-6),yy=y-h/2+2+(i*11)%Math.max(3,h-4);rect(g,xx,yy,3,3,i%2?"#6e4339":"#49505a")}rect(g,x-2,y+Math.sin(t*5+p.id)*4,4,4,"#ff974b");for(let i=0;i<4;i++){let a=(t*14+i*8+p.id)%28;rect(g,x+Math.sin(a*.3)*6,y-a,4+a/4,3+a/5,"#36434a78")}continue}
   rect(g,x-w/2,y-h/2,w,h,p.hit>0?"#f4e5c8":"#80948e");rect(g,x-w/2+3,y-h/2+2,w-6,3,"#ced4b8");rect(g,x-w/2+3,y+h/2-4,w-6,2,"#425b64");
   if(p.name.includes("TURRET")){rect(g,x-8,y-8,16,16,"#435b65");rect(g,x-6,y-6,12,12,"#b7c4b4");g.save();g.translate(x,y);g.rotate(Math.atan2(run.y-y,run.x-x)-Math.PI/2);rect(g,-5,-2,3,17,"#293e4b");rect(g,2,-2,3,17,"#293e4b");rect(g,-4,0,1,14,"#c3dbcb");rect(g,3,0,1,14,"#c3dbcb");g.restore()}
   else if(p.name.includes("BATTERY")){for(let i=0;i<3;i++){rect(g,x-10,y-12+i*9,20,7,"#405764");rect(g,x-8,y-11+i*9,5,4,"#babc98");rect(g,x+3,y-11+i*9,5,4,"#babc98")}}
   else{rect(g,x-w/2+4,y-h/2+4,w-8,h-8,"#273f4d");for(let i=0;i<5;i++)rect(g,x-w/2+5,y-h/2+6+i*4,w-10,2,"#9bada0");rect(g,x-2,y-h/2+4,4,h-8,"#d5b777")}
   rect(g,x-w/2,y-h/2-5,w,2,"#273f4d");rect(g,x-w/2,y-h/2-5,w*Math.max(0,p.hp/p.maxHP),2,"#ffd075");
  }
  if(b.phase===2){rect(g,b.x-24,b.y-33,48,66,"#233c49");rect(g,b.x-21,b.y-30,42,60,"#405464");rect(g,b.x-16,b.y-25,32,50,b.hit>0?"#ffffff":"#171f32");let a=.7+Math.sin(t*10)*.3;g.globalAlpha=a;rect(g,b.x-10,b.y-19,20,38,"#ee7759");rect(g,b.x-6,b.y-15,12,30,"#ffd99c");rect(g,b.x-3,b.y-11,6,22,"#fff8df");g.globalAlpha=1}
 }
 function draw(t){
  landscape(run?run.time:t*.7);if(!run||screen==="hangar")return;
  g.save();if(run.shake>0)g.translate((Math.random()-.5)*run.shake,(Math.random()-.5)*run.shake);
  for(const e of run.enemies)drawEnemy(e,t);if(run.boss)drawBoss(run.boss,t);
  for(const q of run.shots){if(q.kind==="missile"){rect(g,q.x-2,q.y-4,4,8,"#b8e4e3");rect(g,q.x-1,q.y+3,2,5,"#ffac70")}else{let c=q.kind==="rail"?"#d5b7ff":q.kind==="heavy"?"#ffd083":"#9ceaff";rect(g,q.x-1,q.y-5,q.kind==="heavy"?4:3,10,c);rect(g,q.x,q.y-4,1,8,"#fff8df")}}
  for(const q of run.hostile){rect(g,q.x-3,q.y-3,6,6,"#c55349");rect(g,q.x-2,q.y-2,4,4,q.kind==="heavy"?"#ffb87c":"#ff9a82");rect(g,q.x-1,q.y-1,2,2,"#fff2c6")}
  for(const d of run.drops){let c={power:"#ffe08e",charge:"#bfaeff",shield:"#a3deff",repair:"#9ff3b6"}[d.kind];rect(g,d.x-8,d.y-8,16,16,"#173e47");rect(g,d.x-7,d.y-7,14,14,c);rect(g,d.x-5,d.y-5,10,10,"#23434c");g.fillStyle=c;g.font="bold 10px monospace";g.textAlign="center";g.fillText({power:"P",charge:"E",shield:"S",repair:"+"}[d.kind],d.x,d.y+4)}
  if(run.phase!=="down"){if(run.inv<=0||Math.floor(run.inv*12)%2===0||run.cloak>0){g.globalAlpha=run.cloak>0?.42:1;exhaust(run.x,run.y,run.ship==="wraith"?"#ac9bff":"#ffc583",t);sprite(g,sprites[run.ship],run.x,run.y,.76);g.globalAlpha=1}
   if(run.shield||run.cloak){g.strokeStyle=run.cloak?"#c7b3f0a8":"#9ce7faab";g.lineWidth=1.5;g.beginPath();g.arc(run.x,run.y,21,0,Math.PI*2);g.stroke()}}
  for(const p of run.particles){g.globalAlpha=Math.min(1,p.life*3);rect(g,p.x,p.y,p.size,p.size,p.c)}g.globalAlpha=1;g.restore();
  if(run.flash){g.fillStyle="rgba(255,220,160,"+Math.min(.3,run.flash*.6)+")";g.fillRect(0,0,W,H)}
 }
 function tone(freq,dur,vol,type="square",end=freq){if(muted||!audio)return;try{let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+dur);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+dur)}catch(_){}}
 function unlockSound(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume()}catch(_){}}
 function effects(){if(!run)return;for(const s of run.sound.splice(0)){if(s==="fire"){if(run.time-lastFire>.15){tone(350,.055,.008,"square",180);lastFire=run.time}}else if(s==="pop")tone(130,.12,.026,"sawtooth",48);else if(s==="boom")tone(95,.5,.06,"sawtooth",18);else if(s==="hit")tone(220,.18,.065,"square",55);else if(s==="pick"){tone(480,.1,.035,"sine",880)}else if(s==="special"){tone(150,.35,.06,"triangle",820)}else if(s==="warning")tone(190,.6,.04,"triangle",110);else if(s==="shield")tone(750,.17,.035,"sine",220)}}
 const fmt=n=>String(Math.floor(n)).padStart(7,"0"),clock=n=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
 function hud(){
  $("score").textContent=run?fmt(run.score):fmt(save.bestScore);$("hp").textContent=run?"▰".repeat(run.hp)+"▱".repeat(run.maxHP-run.hp):"—";$("weapon").textContent=run?"LV "+run.weapon+(run.shield?" • S"+run.shield:""):"—";$("timer").textContent=run?clock(run.time):"01";$("meter").style.width=(run?run.charge*100:0)+"%";$("special").disabled=screen!=="playing"||!run||run.charge<1;$("special").querySelector("b").textContent=run?E.ships[run.ship].special:"SPECIAL";
  $("notice").textContent=run&&run.noticeTime>0?run.notice:"";$("combo").textContent=run&&run.combo>2?"×"+(1+Math.min(4,Math.floor(run.combo/5)))+"  /  "+run.combo+" CHAIN":"";
  $("bossHUD").hidden=!(run&&run.boss&&run.phase==="playing");if(run&&run.boss){let b=run.boss,p=b.phase===1?b.parts.reduce((a,p)=>a+Math.max(0,p.hp),0)/b.parts.reduce((a,p)=>a+p.maxHP,0):b.hp/b.maxHP;$("bossFill").style.width=Math.max(0,p*100)+"%";$("bossLabel").textContent=b.phase===1?"LEVIATHAN  /  COMPONENTS "+b.parts.filter(p=>!p.dead).length+"/6":"LEVIATHAN  /  EXPOSED CORE"}
 }
 function choose(s){ship=s;renderPanel()}
 function renderPanel(){
  const o=$("overlay");o.hidden=screen==="playing";$("pause").disabled=screen==="hangar"||screen==="result";if(screen==="playing")return;
  if(screen==="hangar"){const a=E.ships[ship];$("panel").innerHTML='<div class="titlemark">POCKET ARCADE / SQUADRON</div><h1>POCKET<br><span>SQUADRON</span></h1><div class="mission"><span>MISSION 01</span><b>OPERATION BREAKWATER</b><small>Coastal advance · Leviathan</small></div><div class="label">SELECT AIRCRAFT</div><div class="aircraft">'+Object.keys(E.ships).map(k=>'<button class="plane '+(ship===k?"selected":"")+'" data-ship="'+k+'"><canvas width="64" height="64" data-preview="'+k+'"></canvas><b>'+E.ships[k].name.split(" ")[1]+'</b></button>').join("")+'</div><div class="craftinfo"><strong style="color:'+a.color+'">'+a.name+'</strong><p>'+a.desc+'</p><div class="ministats"><span>HULL '+a.hp+'</span><span>SPD '+Math.round(a.speed/3.5)+'</span><span>ATK '+Math.round((a.damage/a.rate)*10)+'</span></div></div><div class="label">DIFFICULTY</div><div class="difficulty">'+Object.keys(E.modes).map(m=>'<button class="'+(m===difficulty?"selected":"")+'" data-mode="'+m+'">'+m+'</button>').join("")+'</div><button class="launch" id="launch">SORTIE 01 <span>▶</span></button><div class="records">BEST '+fmt(save.bestScore)+' · CLEARS '+save.clears+' · RANK '+save.bestRank+'</div>';
   document.querySelectorAll("[data-ship]").forEach(b=>b.onclick=()=>choose(b.dataset.ship));document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{difficulty=b.dataset.mode;renderPanel()});document.querySelectorAll("[data-preview]").forEach(c=>sprite(c.getContext("2d"),sprites[c.dataset.preview],32,32,1.3));$("launch").onclick=start;
  }else if(screen==="paused"){$("panel").innerHTML='<div class="titlemark">FLIGHT PAUSED</div><h2>Awaiting orders</h2><p>Mission '+clock(run.time)+' · '+fmt(run.score)+'</p><button class="launch" id="resume">RESUME FLIGHT ▶</button><button class="wide" id="hangar">RETURN TO HANGAR</button>';$("resume").onclick=()=>{unlockSound();screen="playing";renderPanel()};$("hangar").onclick=()=>{report();run=null;screen="hangar";renderPanel();hud()}}
  else{const won=run.phase==="cleared";$("panel").innerHTML='<div class="titlemark">'+(won?"OPERATION COMPLETE":"AIRCRAFT LOST")+'</div><h2>'+ (won?"LEVIATHAN DOWN":"SORTIE FAILED")+'</h2><div class="rank">'+(won?E.rank(run):"—")+'</div><div class="resultgrid"><div>SCORE<b>'+fmt(run.score)+'</b></div><div>TIME<b>'+clock(run.time)+'</b></div><div>KILLS<b>'+run.kills+'</b></div><div>CHAIN<b>'+run.maxCombo+'</b></div></div><button class="launch" id="retry">FLY AGAIN ▶</button><button class="wide" id="hangar">HANGAR</button>';$("retry").onclick=start;$("hangar").onclick=()=>{run=null;screen="hangar";renderPanel();hud()}}
 }
 function start(){unlockSound();run=E.newRun(ship,difficulty);lastFire=0;checkpoint=0;screen="playing";renderPanel();hud();report()}
 function pause(){if(screen!=="playing")return;drag=null;screen="paused";report();renderPanel();hud()}
 $("pause").onclick=()=>screen==="paused"?(screen="playing",renderPanel()):pause();$("special").onclick=()=>{unlockSound();if(run&&screen==="playing")E.special(run)};$("mute").onclick=()=>{muted=!muted;$("mute").textContent=muted?"SFX OFF":"SFX ON";if(!muted)unlockSound()};
 function point(e){let b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}}
 canvas.addEventListener("pointerdown",e=>{if(screen!=="playing"||drag)return;e.preventDefault();unlockSound();let p=point(e);drag={id:e.pointerId,x:p.x,y:p.y,tx:run.tx,ty:run.ty};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
 canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId||screen!=="playing")return;e.preventDefault();let p=point(e);E.target(run,drag.tx+p.x-drag.x,drag.ty+p.y-drag.y)});
 for(const n of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(n,e=>{if(drag&&drag.id===e.pointerId)drag=null});
 const keys={};document.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Escape"].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.repeat)return;if(e.key===" "&&run&&screen==="playing")E.special(run);if(e.key==="Escape")screen==="paused"?(screen="playing",renderPanel()):pause()});document.addEventListener("keyup",e=>delete keys[e.key]);
 function control(dt){if(!run||screen!=="playing")return;let x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),y=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);try{let pad=Array.from(navigator.getGamepads?navigator.getGamepads():[]).find(Boolean);if(pad){x+=Math.abs(pad.axes[0]||0)>.18?pad.axes[0]:0;y+=Math.abs(pad.axes[1]||0)>.18?pad.axes[1]:0;const press=!!(pad.buttons[0]&&pad.buttons[0].pressed),start=!!(pad.buttons[9]&&pad.buttons[9].pressed);if(press&&!gamepadLast)E.special(run);if(start&&!pauseLast)pause();gamepadLast=press;pauseLast=start}}catch(_){}if(x||y){let l=Math.max(1,Math.hypot(x,y));E.target(run,run.tx+x/l*E.ships[run.ship].speed*dt,run.ty+y/l*E.ships[run.ship].speed*dt)}}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();last=0;drag=null});window.addEventListener("blur",()=>{drag=null;Object.keys(keys).forEach(k=>delete keys[k])});
 function frame(ms){const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;if(screen==="playing"&&run){control(dt);if(screen==="playing"){E.tick(run,dt);effects();checkpoint+=dt;if(run.phase!=="playing"){screen="result";report();renderPanel()}else if(checkpoint>=3)report();hud()}} draw(ms/1000);requestAnimationFrame(frame)}
 renderPanel();hud();requestAnimationFrame(frame);
}

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><title>Pocket Squadron</title><style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;background:#101d28;color:#dce8e3;color-scheme:dark;font:12px ui-monospace,Menlo,monospace;user-select:none;-webkit-user-select:none}body{--native-top:max(56px,calc(env(safe-area-inset-top,0px) + 12px));--native-bottom:max(8px,env(safe-area-inset-bottom,0px));min-height:100vh;min-height:100dvh;padding:var(--native-top) 10px var(--native-bottom)}main{width:min(100%,420px,calc((100dvh - var(--native-top) - var(--native-bottom) - 112px)*.6667));min-width:0;margin:auto}header{display:flex;align-items:center;justify-content:space-between;height:28px;gap:6px}.brand{font-weight:900;color:#e7e6cf;letter-spacing:1.5px;font-size:13px}button{font:inherit;font-weight:800;cursor:pointer;border:1px solid #526f79;border-radius:4px;background:#263b46;color:#dee8e2;touch-action:manipulation;min-height:38px;padding:8px}button:disabled{opacity:.50}header button{font-size:9px;min-height:24px;padding:4px 7px}.hud{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:6px 2px;font-size:9px;color:#96acb1}.hud b{display:block;font-size:13px;color:#f2e3b6;line-height:1.4}.hud #hp{color:#c9e3af;font-size:12px;letter-spacing:-1px}.stage{position:relative;border:2px solid #718b8b;box-shadow:0 0 0 3px #22343d;overflow:hidden;background:#245f78;touch-action:none}#game{display:block;width:100%;height:auto;aspect-ratio:320/480;image-rendering:pixelated;touch-action:none}.overlay{position:absolute;inset:0;background:linear-gradient(#102c39e8,#132536ed);display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;touch-action:pan-y}.overlay[hidden]{display:none}.panel{width:100%;text-align:center;max-height:100%;overflow:auto;padding:10px 3px;color:#e1e5d7}.titlemark{font-size:9px;letter-spacing:1.7px;color:#9cb6b6;margin-bottom:5px}h1{font-size:clamp(28px,8vw,42px);line-height:.91;margin:0 0 12px;letter-spacing:-1px;color:#e3e0bf;text-shadow:2px 3px #1a242d}h1 span{color:#e1b675;letter-spacing:.3px}h2{font-size:23px;color:#e8d5a6;margin:12px 0}.mission{display:flex;flex-direction:column;border:1px solid #65828a;background:#203d49;padding:7px 2px;margin:8px 0}.mission span{font-size:8px;color:#a9bfbd;letter-spacing:2px}.mission b{font-size:13px;margin:3px 0;color:#f2e4bf}.mission small{color:#a5b5b3;font-size:9px}.label{font-size:9px;letter-spacing:1.5px;color:#a5b9bb;text-align:left;margin:7px 0 4px}.aircraft,.difficulty{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.plane{padding:1px 0 4px;background:#1d3039;min-width:0;font-size:10px}.plane canvas{display:block;width:100%;max-width:64px;height:auto;margin:auto;image-rendering:pixelated}.selected{border-color:#e4c17e!important;color:#f7dc9e!important;background:#394b47!important;box-shadow:inset 0 0 0 1px #e4c17e55}.craftinfo{text-align:left;border-bottom:1px solid #47636b;padding:7px 3px 5px}.craftinfo strong{font-size:11px}.craftinfo p{font-size:9px;margin:4px 0;color:#bdcdca;line-height:1.3}.ministats{font-size:8px;display:flex;justify-content:space-between;color:#e5d6ac}.difficulty button{min-height:29px;font-size:9px;padding:5px}.launch{width:100%;margin-top:9px;background:#e1b977;color:#182b35;border-color:#f1dbab;font-size:15px;min-height:38px;box-shadow:0 3px #986f46}.launch span{float:right}.wide{width:100%;margin-top:9px}.records{font-size:8px;color:#a7bab8;margin-top:7px}.notice{position:absolute;top:21%;left:0;right:0;text-align:center;font-size:12px;font-weight:900;letter-spacing:.8px;text-shadow:1px 2px #122838;color:#fff2cb;pointer-events:none}.combo{position:absolute;left:7px;top:29px;font-size:10px;color:#ffe4a7;pointer-events:none;text-shadow:1px 1px #162938}.bossHUD{position:absolute;left:10px;right:10px;top:6px;pointer-events:none;text-shadow:1px 1px #112534}.bossHUD[hidden]{display:none}.bossHUD div{font-size:9px;font-weight:900;color:#ffdbb2;margin-bottom:3px}.bossHUD aside{height:6px;border:1px solid #ad7d65;background:#2b3e46}.bossHUD i{height:100%;display:block;background:linear-gradient(90deg,#d2665d,#ffb879)}.controls{display:flex;gap:6px;margin-top:9px;align-items:stretch}.controls button{flex:1}.controls #special{flex:3;position:relative;overflow:hidden;padding:5px;min-height:44px;font-size:10px}.controls #special b{position:relative;z-index:1;display:block}.meter{height:4px;background:#172a34;margin-top:5px}.meter i{height:100%;display:block;background:#e9c082}.status{text-align:center;margin-top:5px;font-size:8px;color:#9eb4b7;min-height:10px}.rank{color:#e9c183;font-size:56px;font-weight:900;line-height:1}.resultgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:14px 0}.resultgrid div{padding:9px 2px;border:1px solid #536e77;font-size:9px}.resultgrid b{display:block;font-size:17px;color:#e8d3a1;margin-top:4px}.panel p{color:#b7c9c7}.error{position:absolute;left:8px;right:8px;bottom:8px;z-index:10;color:#fff1d0;background:#772e33;padding:8px;display:none}
@media(max-height:720px){main{width:min(100%,420px,calc((100dvh - var(--native-top) - var(--native-bottom) - 105px)*.6667))}.panel{padding:5px 1px}.plane canvas{max-width:45px}h1{font-size:28px;margin-bottom:5px}.mission{padding:3px;margin:5px 0}.craftinfo{padding:4px 2px}.label{margin:5px 0 3px}.launch{min-height:31px;margin-top:5px}.records{margin-top:4px}.titlemark{margin-bottom:3px}}
</style></head><body><main><header><span class="brand">SQUADRON</span><button id="mute">SFX ON</button></header><div class="hud"><div>SCORE<b id="score">0000000</b></div><div>HULL<b id="hp">—</b></div><div>WEAPON<b id="weapon">—</b></div><div>FLIGHT<b id="timer">01</b></div></div><div class="stage"><canvas id="game" width="320" height="480"></canvas><div class="bossHUD" id="bossHUD" hidden><div id="bossLabel"></div><aside><i id="bossFill"></i></aside></div><div class="notice" id="notice"></div><div class="combo" id="combo"></div><div id="overlay" class="overlay"><div class="panel" id="panel">Loading hangar…</div></div><div id="error" class="error"></div></div><div class="controls"><button id="special"><b>SPECIAL</b><div class="meter"><i id="meter"></i></div></button><button id="pause">Ⅱ</button></div><div class="status" id="status">OFFLINE · FLIGHT RECORD</div></main><script>window.onerror=function(m,s,l){var e=document.getElementById("error");e.textContent="Game error: "+m+" ("+l+")";e.style.display="block"};__INITIAL__;const E=(__ENGINE__)();(__UI__)(E);</script></body></html>`;

// Native save pair recognized by Pocket Arcade V2.2. Keep outside cartridge.
const E=createSquadronEngine(),fm=FileManager.local(),paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),"pocket-arcade-game-pocket-squadron-v1-"+i+".json"));
function validateRecord(x){return x&&Number.isSafeInteger(x.rev)&&x.rev>=0&&x.state&&x.state.version===1&&E.ships[x.state.ship]&&E.modes[x.state.difficulty]&&Number.isFinite(x.state.bestScore)&&x.state.bestByShip&&Array.isArray(x.state.reported)}
function loadRecord(){let found=[],exists=false;for(const p of paths){try{if(fm.fileExists(p)){exists=true;const r=JSON.parse(fm.readString(p));if(validateRecord(r))found.push(r)}}catch(_){}}found.sort((a,b)=>b.rev-a.rev);if(found.length)return found[0];if(exists)throw Error("Both Squadron records are unreadable. Files retained.");return {rev:0,state:E.initialSave()}}
function saveRecord(state,rev){const x={rev:rev+1,state},str=JSON.stringify(x),path=paths[x.rev%2];fm.writeString(path,str);const check=JSON.parse(fm.readString(path));if(!validateRecord(check)||check.rev!==x.rev||JSON.stringify(check)!==str)throw Error("Save verification failed.");return x}
const safeJSON=x=>JSON.stringify(x).replace(/\x3c/g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
let record,problem;
try{record=loadRecord()}catch(e){problem=String(e.message||e)}
if(config.runsInWidget){
 const w=new ListWidget();w.backgroundColor=new Color("#142c3a");w.url=URLScheme.forRunningScript();w.setPadding(13,13,13,13);
 const label=(s,n,c,b=false)=>{const t=w.addText(s);t.font=b?Font.boldSystemFont(n):Font.mediumSystemFont(n);t.textColor=new Color(c);t.lineLimit=1;t.minimumScaleFactor=.6;return t};
 label("POCKET SQUADRON",12,"#ddc186",true);w.addSpacer(8);
 if(problem)label("Flight record error",13,"#ef9d83");else{label("BEST "+record.state.bestScore,20,"#e8e5cc",true);w.addSpacer(4);label("CLEARS "+record.state.clears+"  ·  RANK "+record.state.bestRank,12,"#a9c5c8");w.addSpacer(4);label(E.ships[record.state.ship].name,12,"#a9c5c8");w.addSpacer();label("OPERATION BREAKWATER",9,"#e8c78c",true)}
 Script.setWidget(w);Script.complete();
}else if(problem){const a=new Alert();a.title="Squadron save error";a.message=problem;a.addAction("Close");await a.presentAlert();Script.complete()}
else{
 let view=new WebView(),closed=false;
 const html=PAGE.replace("__INITIAL__",()=> "window.INITIAL="+safeJSON(record.state)).replace("__ENGINE__",()=>createSquadronEngine.toString()).replace("__UI__",()=>squadronUI.toString());
 try{
  await view.loadHTML(html);
  // Same callback-based bridge as the existing Star Drift cartridge.
  const pump=async()=>{while(!closed){let a;try{a=await view.evaluateJavaScript("window.nextAction(completion)",true)}catch(_){return}if(closed)return;let error="";try{const state=JSON.parse(JSON.stringify(record.state));if(E.report(state,a))record=saveRecord(state,record.rev);else error="Invalid flight record."}catch(_){error="Checkpoint failed. Previous record retained."}try{await view.evaluateJavaScript("window.receiveStats("+safeJSON(record.state)+","+safeJSON(error)+")",false)}catch(_){return}}};
  const running=pump();
  try{await view.present(true)}finally{closed=true}
 }catch(e){const a=new Alert();a.title="Squadron could not open";a.message=String(e.message||e);a.addAction("Close");await a.presentAlert()}
 Script.complete();
}
