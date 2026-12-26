// Variables used by Scriptable.
// icon-color: deep-blue; icon-glyph: plane;
// @pocket-arcade {"title":"Pocket Squadron","genre":"Arcade shooter","icon":"space"}
// POCKET SQUADRON — Three-mission campaign | development build 0.2.0
// Original aircraft, environments and fictional adversaries; no external assets.
function createSquadronEngine(random=Math.random){
 const W=320,H=480,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const ships={
  falcon:{name:"F-01 FALCON",role:"Multipurpose fighter",hp:5,speed:250,rate:.20,damage:1.25,charge:16,special:"MISSILE BARRAGE",color:"#80cbed",desc:"Twin cannons. Balanced handling. Guided missiles."},
  wraith:{name:"W-02 WRAITH",role:"Stealth interceptor",hp:3,speed:345,rate:.15,damage:.95,charge:18,special:"PHASE CLOAK",color:"#b5a6ff",desc:"Rapid precision cannon. Cloak grants six seconds of protection."},
  titan:{name:"T-03 TITAN",role:"Heavy assault aircraft",hp:8,speed:177,rate:.33,damage:1.25,charge:22,special:"CLUSTER BURST",color:"#e3c17c",desc:"Wide four-gun spread. Heavy armor. Clears nearby threats."},
  viper:{name:"V-04 VIPER",role:"Precision rail fighter",hp:4,speed:288,rate:.30,damage:2.6,charge:19,special:"RAIL LANCE",color:"#a7efb7",desc:"Piercing linear cannon. Hold the firing line to slice armor with Rail Lance."},
  tempest:{name:"T-05 TEMPEST",role:"Electric attack craft",hp:5,speed:230,rate:.28,damage:1.15,charge:21,special:"CHAIN STORM",color:"#f1c0fa",desc:"Arcing electric rounds. Chain Storm jumps between up to eight targets."},
  barracuda:{name:"B-06 BARRACUDA",role:"Guided missile fighter",hp:5,speed:210,rate:.42,damage:1.9,charge:24,special:"MISSILE SWARM",color:"#f6aa85",desc:"Twin seeking missiles. Releases a huge swarm of guided projectiles."}
 };
 const types={
  scout:{hp:2,w:18,h:22,speed:74,score:100,rate:2.5},
  interceptor:{hp:3,w:20,h:24,speed:115,score:150,rate:2.1},
  helicopter:{hp:6,w:26,h:26,speed:50,score:200,rate:1.65},
  gunboat:{hp:8,w:25,h:38,speed:42,score:250,rate:1.45},
  bomber:{hp:12,w:33,h:28,speed:48,score:300,rate:2.0},
  turret:{hp:9,w:20,h:20,speed:34,score:220,rate:1.3},
  frigate:{hp:150,w:88,h:76,speed:30,score:1500,rate:.85},
  rover:{hp:8,w:25,h:30,speed:40,score:230,rate:1.7},
  drone:{hp:3,w:19,h:18,speed:85,score:140,rate:1.45},
  gunship:{hp:14,w:34,h:33,speed:49,score:340,rate:1.65},
  crawler:{hp:175,w:90,h:82,speed:30,score:1700,rate:.95},
  skyfort:{hp:195,w:96,h:72,speed:35,score:1900,rate:.79}
 };
 const modes={CADET:{enemySpeed:.78,damage:.80,health:.85},ACE:{enemySpeed:1,damage:1,health:1},VETERAN:{enemySpeed:1.23,damage:1.22,health:1.26}};
 const timeline=[
  [3,"scout",5,"vee"],[10,"scout",6,"line"],[17,"interceptor",4,"cross"],[24,"gunboat",3,"line"],[29,"helicopter",3,"sweep"],[36,"scout",7,"vee"],[42,"bomber",2,"line"],[46,"interceptor",5,"cross"],
  [53,"turret",4,"line"],[60,"gunboat",3,"line"],[65,"helicopter",4,"sweep"],[72,"scout",6,"vee"],[77,"bomber",3,"line"],[82,"interceptor",5,"cross"],
  [90,"frigate",1,"center","MINIBOSS · IRONCLAD"],[100,"scout",5,"vee"],[107,"gunboat",4,"line"],[114,"helicopter",4,"sweep"],[121,"turret",4,"line"],[127,"bomber",3,"line"],[133,"interceptor",6,"cross"],[140,"scout",7,"vee"],[148,"gunboat",3,"line"],[155,"bomber",3,"line"]
 ];
 const desertTimeline=[
  [3,"scout",6,"vee"],[9,"rover",4,"line"],[16,"interceptor",5,"cross"],[23,"turret",5,"line"],[30,"drone",6,"sweep"],[37,"bomber",3,"line"],[45,"rover",5,"line"],[52,"gunship",3,"vee"],[60,"interceptor",6,"cross"],[68,"crawler",1,"center","MINIBOSS · SANDCRUSHER"],[78,"drone",6,"sweep"],[85,"rover",5,"line"],[94,"turret",5,"line"],[101,"gunship",4,"vee"],[109,"bomber",4,"line"],[117,"interceptor",6,"cross"],[125,"rover",5,"line"],[132,"drone",7,"sweep"],[140,"gunship",4,"line"],[148,"bomber",3,"vee"]
 ];
 const mountainTimeline=[
  [3,"drone",7,"vee"],[11,"interceptor",6,"cross"],[18,"gunship",3,"sweep"],[25,"turret",5,"line"],[33,"helicopter",5,"sweep"],[40,"drone",7,"line"],[48,"bomber",4,"vee"],[56,"interceptor",7,"cross"],[64,"skyfort",1,"center","MINIBOSS · STRATOFORT"],[75,"gunship",4,"line"],[83,"drone",8,"sweep"],[91,"turret",5,"line"],[98,"interceptor",7,"cross"],[106,"helicopter",5,"sweep"],[114,"bomber",5,"line"],[122,"gunship",4,"vee"],[131,"drone",8,"sweep"],[140,"interceptor",7,"cross"],[148,"bomber",5,"line"],[156,"gunship",4,"vee"]
 ];
 const missions={
  1:{name:"OPERATION BREAKWATER",short:"BREAKWATER",area:"Coastal advance",boss:"LEVIATHAN",miniboss:"IRONCLAD",theme:"ocean",timeline,end:160,force:175,core:280,parts:[["PORT TURRET",-57,-29,32,28,46],["STARBOARD TURRET",57,-29,32,28,46],["PORT BATTERY",-57,20,30,36,55],["STARBOARD BATTERY",57,20,30,36,55],["FORWARD TURRET",0,-55,32,28,54],["HANGAR",0,43,42,29,62]]},
  2:{name:"OPERATION DUST MERIDIAN",short:"DUST MERIDIAN",area:"Desert canyon siege",boss:"BASTION",miniboss:"SANDCRUSHER",theme:"desert",timeline:desertTimeline,end:154,force:169,core:330,parts:[["LEFT TREAD",-64,20,27,64,72],["RIGHT TREAD",64,20,27,64,72],["SIEGE CANNON",0,-53,36,35,81],["LEFT ROCKET POD",-43,-37,25,28,56],["RIGHT ROCKET POD",43,-37,25,28,56],["COOLANT ARRAY",0,49,38,25,65]]},
  3:{name:"OPERATION SKY CITADEL",short:"SKY CITADEL",area:"High-altitude mountain fortress",boss:"MANTICORE",miniboss:"STRATOFORT",theme:"mountain",timeline:mountainTimeline,end:162,force:180,core:390,parts:[["LEFT ENGINE",-68,20,30,43,68],["RIGHT ENGINE",68,20,30,43,68],["LEFT PULSE WING",-63,-35,32,28,60],["RIGHT PULSE WING",63,-35,32,28,60],["FORWARD ARRAY",0,-48,39,29,84],["DRONE BAY",0,49,42,30,80]]}
 };
 const rankValue={"—":0,B:1,A:2,S:3};
 function initialSave(){return {version:1,ship:"falcon",difficulty:"CADET",mission:1,bestScore:0,bestByShip:Object.fromEntries(Object.keys(ships).map(k=>[k,0])),clears:0,flights:0,bestTime:null,bestRank:"—",last:null,reported:[],missionRecords:{},clearedMissions:[],legacyImported:false}}
 function recordKey(m,d,s){return m+"|"+d+"|"+s}
 function migrate(s){
  if(!s.missionRecords){s.missionRecords={};s.clearedMissions=(s.clears>0)?[1]:[];s.legacyImported=!!s.clears;
   // Old format kept only the last result; do not fabricate earlier per-aircraft ranks.
   const a=s.last;if(a&&a.phase==="cleared"&&ships[a.ship]&&modes[a.difficulty]&&rankValue[a.rank]){
    s.missionRecords[recordKey(1,a.difficulty,a.ship)]={bestScore:a.score,bestRank:a.rank,bestTime:a.time,clears:1};
   }
  }
  if(!Array.isArray(s.clearedMissions))s.clearedMissions=[];
  for(const k of Object.keys(ships))if(!Number.isFinite(s.bestByShip[k]))s.bestByShip[k]=0;
  if(!missions[s.mission])s.mission=1;return s
 }
 function missionUnlocked(s,m){return m===1||s.clearedMissions.includes(m-1)}
 const shipGate={viper:1,tempest:2,barracuda:3};
 function shipUnlocked(s,k){return !!ships[k]&&(!shipGate[k]||s.clearedMissions.includes(shipGate[k]))}
 function newRun(ship="falcon",difficulty="CADET",id=Date.now().toString(36)+"-"+Math.floor(random()*1e9).toString(36),mission=1){
  ship=ships[ship]?ship:"falcon";difficulty=modes[difficulty]?difficulty:"CADET";mission=missions[mission]?Number(mission):1;const s=ships[ship];
  return {id,ship,difficulty,mission,phase:"playing",time:0,score:0,kills:0,hp:s.hp,maxHP:s.hp,weapon:1,charge:1,shield:0,inv:2,cloak:0,x:W/2,y:H-65,tx:W/2,ty:H-65,fire:0,events:0,spawnQueue:[],enemies:[],shots:[],hostile:[],drops:[],particles:[],boss:null,notice:missions[mission].name,noticeTime:3,nextId:1,combo:0,comboTime:0,maxCombo:0,shake:0,flash:0,sound:[],bossSpawned:false,winTimer:0,damageTaken:0,lance:0,lanceTick:0,arcs:[]};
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
  if(r.ship==="viper"){projectile(r,r.x,r.y-16,0,-660,p.damage*(1+.28*(n-1)),{pierce:3+n,kind:"rail"});if(n>=2)for(const x of [-5,5])projectile(r,r.x+x,r.y-13,0,-590,p.damage*.5,{pierce:2,kind:"rail"})}
  if(r.ship==="tempest"){for(const v of [-88,0,88])projectile(r,r.x+v/12,r.y-12,v,-390,p.damage*(1+.18*(n-1)),{kind:"spark",pierce:n});if(n>=2)for(const v of [-150,150])projectile(r,r.x,r.y-7,v,-345,p.damage*.65,{kind:"spark"})}
  if(r.ship==="barracuda"){for(let i=0;i<n+1;i++){const v=(i-n/2)*75;projectile(r,r.x+v/10,r.y-6,v,-220,p.damage,{kind:"missile",homing:true,life:3.8})}}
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
  if(e.kind==="crawler"){for(let i=-2;i<=2;i++)angle(r,e.x+i*13,e.y+30,Math.PI/2+i*.10,145,"heavy");return}
  if(e.kind==="skyfort"){for(let i=0;i<9;i++)angle(r,e.x,e.y+20,.25+i*(Math.PI-.5)/8,135,"orb");return}
  if(e.kind==="gunship"){for(let i=-2;i<=2;i++)aim(r,e.x,e.y+14,i*.19,135,"heavy");return}
  if(e.kind==="rover"){for(let i=-1;i<=1;i++)angle(r,e.x+i*5,e.y+10,Math.PI/2+i*.18,120);return}
  if(e.kind==="drone"){aim(r,e.x,e.y,0,157);return}
  if(e.kind==="bomber"){for(let i=-1;i<=1;i++)angle(r,e.x+i*10,e.y+15,Math.PI/2+i*.25,98,"heavy");return}
  if(e.kind==="gunboat"||e.kind==="turret"){for(const a of [-.14,.14])aim(r,e.x,e.y+5,a,130);return}
  if(e.kind==="helicopter"){for(const a of [-.33,0,.33])aim(r,e.x,e.y+10,a,112);return}
  aim(r,e.x,e.y+8,0,e.kind==="interceptor"?170:125)
 }
 function drop(r,x,y,kind){r.drops.push({x,y,kind,age:0})}
 function destroy(r,e){
  if(e.dead)return;e.dead=true;r.kills++;r.combo++;r.maxCombo=Math.max(r.maxCombo,r.combo);r.comboTime=3.5;r.score+=types[e.kind].score*(1+Math.min(4,Math.floor(r.combo/5)));
  burst(r,e.x,e.y,"#ffbd68",["frigate","crawler","skyfort"].includes(e.kind)?85:22,["frigate","crawler","skyfort"].includes(e.kind)?1.5:1);burst(r,e.x,e.y,"#f8efda",8);
  if(["frigate","crawler","skyfort"].includes(e.kind)){r.shake=12;tell(r,missions[r.mission].miniboss+" DESTROYED");drop(r,e.x-20,e.y,"repair");drop(r,e.x+20,e.y,"power");sound(r,"boom")}
  else if(random()<.19){const n=random();drop(r,e.x,e.y,n<.40?"power":n<.65?"charge":n<.86?"shield":"repair")}
  sound(r,"pop");
 }
 function spawnBoss(r){
  r.bossSpawned=true;r.spawnQueue=[];r.hostile=[];r.enemies=[];r.drops=[];
  const h=modes[r.difficulty].health,m=missions[r.mission],parts=m.parts;
  r.boss={kind:m.theme,name:m.boss,x:160,y:-104,age:0,phase:1,hp:Math.round(m.core*h),maxHP:Math.round(m.core*h),fire:2,launch:5,hit:0,parts:parts.map((p,i)=>({id:10000+i,name:p[0],dx:p[1],dy:p[2],w:p[3],h:p[4],hp:Math.round(p[5]*h),maxHP:Math.round(p[5]*h),fire:1.1+i*.34,hit:0,dead:false}))};
  r.hp=Math.min(r.maxHP,r.hp+1);r.charge=1;r.inv=2;r.ty=Math.max(r.ty,210);tell(r,"WARNING · "+m.boss,4);sound(r,"warning")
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
  if(r.ship==="viper"){r.lance=2.6;r.lanceTick=0;tell(r,"RAIL LANCE")}
  if(r.ship==="tempest"){
   let points=targets(r),origin={x:r.x,y:r.y};for(let i=0;i<8&&points.length;i++){points.sort((a,b)=>dist(a,origin)-dist(b,origin));const q=points.shift();r.arcs.push({x:origin.x,y:origin.y,ex:q.x,ey:q.y,life:.8});damageTarget(r,q,28);origin=q}r.hostile=r.hostile.filter(b=>dist(b,r)>100);r.shake=5;tell(r,"CHAIN STORM")
  }
  if(r.ship==="barracuda"){for(let i=0;i<28;i++){const a=-Math.PI/2+(i-13.5)*.17;projectile(r,r.x+(i-13.5)*1.2,r.y,Math.cos(a)*240,Math.sin(a)*220,6,{kind:"missile",homing:true,life:5})}tell(r,"MISSILE SWARM")}
  return true
 }
 function targets(r){
  const a=r.enemies.filter(e=>!e.dead).map(e=>({x:e.x,y:e.y,e})),b=r.boss;
  if(b&&!r.winTimer&&b.y>=40){if(b.phase===1)for(const p of b.parts){if(!p.dead)a.push({x:b.x+p.dx,y:b.y+p.dy,b,p})}else a.push({x:b.x,y:b.y,b})}return a
 }
 function damageTarget(r,q,n){if(q.e&&!q.e.dead){q.e.hp-=n;q.e.hit=.1;if(q.e.hp<=0)destroy(r,q.e)}else if(q.b&&!r.winTimer)bossHit(r,q.b,{x:q.x,y:q.y,dmg:n,hits:[]})}
 function nearest(r,q){
  let best=null,d=Infinity;for(const e of r.enemies)if(!e.dead){const n=dist(e,q);if(n<d){best=e;d=n}}
  const b=r.boss;if(b&&!r.winTimer){if(b.phase===1){for(const p of b.parts)if(!p.dead){const e={x:b.x+p.dx,y:b.y+p.dy};const n=dist(e,q);if(n<d){best=e;d=n}}}else{const n=dist(b,q);if(n<d)best=b}}
  return best
 }
 function bossTick(r,dt){
  const b=r.boss;if(!b)return;b.age+=dt;b.hit=Math.max(0,b.hit-dt);
  if(r.winTimer){r.winTimer-=dt;b.y-=dt*14;if(r.winTimer<=0){r.winTimer=0;r.phase="cleared"}return}
  b.y=Math.min(113,b.y+32*dt);b.x=160+Math.sin(b.age*(b.kind==="mountain"?.67:.43))*(b.kind==="desert"?18:b.kind==="mountain"?39:29);
  if(b.y<64)return;
  if(b.phase===1){for(const p of b.parts){p.hit=Math.max(0,p.hit-dt);if(p.dead)continue;p.fire-=dt;if(p.fire<=0){const x=b.x+p.dx,y=b.y+p.dy;
   if(b.kind==="desert"){
    if(p.name.includes("TREAD")){for(let i=-1;i<=1;i++)angle(r,x+i*5,y,Math.PI/2+i*.10,125,"heavy");p.fire=2.6}
    else if(p.name.includes("POD")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.18,105,"heavy");p.fire=3.5}
    else if(p.name.includes("CANNON")){for(let i=-1;i<=1;i++)aim(r,x,y,i*.10,190,"heavy");p.fire=2.8}
    else {for(let i=0;i<7;i++)angle(r,x,y,.3+i*(Math.PI-.6)/6,108);p.fire=3.4}
   }else if(b.kind==="mountain"){
    if(p.name==="DRONE BAY"){if(r.enemies.length<5){spawn(r,"drone",x-38);spawn(r,"drone",x+38)}p.fire=5.5}
    else if(p.name.includes("ENGINE")){for(let i=0;i<7;i++)angle(r,x,y,i*Math.PI*2/7+b.age*.4,112,"orb");p.fire=3.3}
    else if(p.name.includes("WING")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.2,148);p.fire=2.6}
    else{for(let i=-2;i<=2;i++)angle(r,x,y,Math.PI/2+i*.26,160,"heavy");p.fire=2.3}
   }else if(p.name==="HANGAR"){if(r.enemies.length<4){spawn(r,"scout",x-30);spawn(r,"scout",x+30)}p.fire=7}else if(p.name.includes("BATTERY")||p.name.includes("POD")){for(const a of [-.24,.24])aim(r,x,y,a,105,"heavy");p.fire=2.65}else{aim(r,x,y,-.10,148);aim(r,x,y,.10,148);p.fire=2.25}
  }}}
  else{b.fire-=dt;if(b.fire<=0){let wave=Math.floor(b.age/5)%3;
   if(b.kind==="desert"){
    if(wave===0){let gap=Math.floor((b.age*1.7)%9);for(let i=0;i<11;i++)if(i!==gap&&i!==gap+1)angle(r,25+i*27,b.y+56,Math.PI/2,145,"heavy")}
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+36,i*.15,165,"heavy");
    if(wave===2)for(let i=0;i<12;i++)angle(r,b.x-35+(i%2)*70,b.y+35,.20+i*(Math.PI-.4)/11,128);
   }else if(b.kind==="mountain"){
    if(wave===0)for(let i=0;i<16;i++)angle(r,b.x,b.y+40,b.age*.85+i*Math.PI/8,142,"orb");
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+40,i*.20,185,"heavy");
    if(wave===2){for(let i=0;i<8;i++){angle(r,b.x-60,b.y+25,.25+i*.36,132);angle(r,b.x+60,b.y+25,.25+i*.36,132)}}
   }else{
    if(wave===0)for(let i=0;i<11;i++)angle(r,b.x,b.y+55,.35+i*(Math.PI-.7)/10,135,"heavy");
    if(wave===1)for(let i=-3;i<=3;i++)aim(r,b.x,b.y+36,i*.17,155);
    if(wave===2)for(let i=0;i<12;i++)angle(r,b.x,b.y+30,b.age*.6+i*Math.PI/6,112,"orb");
   }
   b.fire=b.hp<b.maxHP*.35?.62:.95;
  }}
 }
 function tick(r,dt){
  dt=clamp(dt,0,.05);r.shake=Math.max(0,r.shake-dt*18);r.flash=Math.max(0,r.flash-dt*2);r.noticeTime=Math.max(0,r.noticeTime-dt);r.arcs.forEach(a=>a.life-=dt);r.arcs=r.arcs.filter(a=>a.life>0);
  for(const p of r.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}r.particles=r.particles.filter(p=>p.life>0);
  if(r.phase!=="playing")return;r.time+=dt;r.inv=Math.max(0,r.inv-dt);r.cloak=Math.max(0,r.cloak-dt);r.comboTime-=dt;if(r.comboTime<=0)r.combo=0;
  if(r.winTimer){bossTick(r,dt);return}
  r.charge=Math.min(1,r.charge+dt/ships[r.ship].charge);
  const dx=r.tx-r.x,dy=r.ty-r.y,l=Math.hypot(dx,dy),m=Math.min(l,ships[r.ship].speed*dt);
  if(l){r.x+=dx/l*m;r.y+=dy/l*m}
  r.fire-=dt;if(r.fire<=0){fire(r);r.fire=ships[r.ship].rate}
  const mission=missions[r.mission],timeline=mission.timeline;
  if(!r.bossSpawned){
   if(r.time>mission.end&&r.enemies.length===0&&r.spawnQueue.length===0)spawnBoss(r);
   else if(r.time>mission.force)spawnBoss(r);
   while(r.events<timeline.length&&r.time>=timeline[r.events][0]){const t=timeline[r.events++];formation(r,t[1],t[2],t[3]);if(t[4])tell(r,t[4],3)}
   for(const t of r.spawnQueue)if(!t.done&&r.time>=t.at){spawn(r,t.kind,t.x,t.dir);t.done=true}r.spawnQueue=r.spawnQueue.filter(t=>!t.done)
  }
  for(const e of r.enemies){if(e.dead)continue;e.age+=dt;e.hit=Math.max(0,e.hit-dt);e.fire-=dt;const t=types[e.kind];
   if(["frigate","crawler","skyfort"].includes(e.kind)){e.y=Math.min(e.y+32*dt,104);e.x=160+Math.sin(e.age*(e.kind==="skyfort"?.95:.65))*(e.kind==="crawler"?23:55)}
   else if(e.kind==="drone"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*3.8)*46*e.dir,14,W-14)}
   else if(e.kind==="gunship"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.2)*32,20,W-20)}
   else if(e.kind==="helicopter"){e.y+=t.speed*dt*(e.age<3?1:.6);e.x=clamp(e.bx+Math.sin(e.age*1.4)*54,16,W-16)}
   else if(e.kind==="interceptor"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.2)*82*e.dir,16,W-16)}
   else if(e.kind==="scout"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.8)*20,14,W-14)}
   else{e.y+=t.speed*dt;e.x=e.bx+Math.sin(e.age*.7)*(e.kind==="gunboat"?8:2)}
   if(e.fire<=0&&e.y>8&&e.y<r.y-10){enemyFire(r,e);e.fire=t.rate/(modes[r.difficulty].enemySpeed)+random()*.4}
   if(e.y>H+60)e.dead=true;
  }
  bossTick(r,dt);
  if(r.lance>0){r.lance=Math.max(0,r.lance-dt);r.lanceTick-=dt;if(r.lanceTick<=0){r.lanceTick=.12;for(const q of targets(r))if(Math.abs(q.x-r.x)<25&&q.y<r.y)damageTarget(r,q,9);r.hostile=r.hostile.filter(q=>!(Math.abs(q.x-r.x)<17&&q.y<r.y))}}
  for(const q of r.shots){q.life-=dt;
   if(q.homing){const e=nearest(r,q);if(e){const a=Math.atan2(e.y-q.y,e.x-q.x),v=375;q.vx+=(Math.cos(a)*v-q.vx)*Math.min(1,dt*9);q.vy+=(Math.sin(a)*v-q.vy)*Math.min(1,dt*9)}}
   q.x+=q.vx*dt;q.y+=q.vy*dt;
   for(const e of r.enemies){if(q.pierce<=0)break;if(!e.dead&&!q.hits.includes(e.id)&&Math.abs(q.x-e.x)<e.w/2+3&&Math.abs(q.y-e.y)<e.h/2+3){q.hits.push(e.id);q.pierce--;e.hp-=q.dmg;e.hit=.09;if(e.hp<=0)destroy(r,e);else burst(r,q.x,q.y,"#f6df91",3,.5)}}
   if(q.pierce>0&&r.boss&&!r.winTimer&&bossHit(r,r.boss,q))q.pierce--;
  }
  r.shots=r.shots.filter(q=>q.pierce>0&&q.life>0&&q.y>-40&&q.y<H+50&&q.x>-40&&q.x<W+40);
  for(const e of r.enemies)if(!e.dead&&Math.abs(e.x-r.x)<e.w/2+6&&Math.abs(e.y-r.y)<e.h/2+7){hit(r);if(!["frigate","crawler","skyfort"].includes(e.kind))destroy(r,e)}
  r.enemies=r.enemies.filter(e=>!e.dead);
  for(const q of r.hostile){q.x+=q.vx*dt;q.y+=q.vy*dt;if(Math.hypot(q.x-r.x,q.y-r.y)<(q.kind==="heavy"?10:8)){q.dead=true;hit(r)}}
  r.hostile=r.hostile.filter(q=>!q.dead&&q.x>-25&&q.x<W+25&&q.y>-30&&q.y<H+25);
  for(const d of r.drops){d.y+=43*dt;d.age+=dt;if(dist(d,r)<22){d.dead=true;sound(r,"pick");if(d.kind==="power"){if(r.weapon<3)r.weapon++;else r.score+=300}if(d.kind==="charge")r.charge=Math.min(1,r.charge+.42);if(d.kind==="repair")r.hp=Math.min(r.maxHP,r.hp+2);if(d.kind==="shield")r.shield=Math.min(2,r.shield+1);burst(r,d.x,d.y,"#b2ffbd",12);tell(r,{power:"WEAPON LEVEL "+r.weapon,charge:"SPECIAL CHARGED",repair:"HULL REPAIRED",shield:"SHIELD ONLINE"}[d.kind],1.3)}}
  r.drops=r.drops.filter(d=>!d.dead&&d.y<H+25);
 }
 function rank(r){return r.phase!=="cleared"?"—":r.damageTaken<=2?"S":r.damageTaken<=5?"A":"B"}
 function report(s,a){
  if(!a||a.type!=="report"||!ships[a.ship]||!modes[a.difficulty]||typeof a.id!=="string"||!Number.isSafeInteger(a.score)||a.score<0||!Number.isFinite(a.time)||a.time<0||!["playing","down","cleared"].includes(a.phase))return false;
  migrate(s);const mission=Number(a.mission||1);if(!missions[mission]||!missionUnlocked(s,mission)||!shipUnlocked(s,a.ship))return false;
  s.ship=a.ship;s.difficulty=a.difficulty;s.mission=mission;s.bestScore=Math.max(s.bestScore,a.score);s.bestByShip[a.ship]=Math.max(s.bestByShip[a.ship]||0,a.score);
  const key=recordKey(mission,a.difficulty,a.ship);const rec=s.missionRecords[key]||(s.missionRecords[key]={bestScore:0,bestRank:"—",bestTime:null,clears:0});
  rec.bestScore=Math.max(rec.bestScore,a.score);
  let old=s.reported.find(x=>x.id===a.id);if(!old){old={id:a.id,cleared:false};s.reported.push(old);s.flights++;if(s.reported.length>100)s.reported.shift()}
  if(a.phase==="cleared"&&!old.cleared){old.cleared=true;s.clears++;rec.clears++;
   s.bestTime=s.bestTime===null?a.time:Math.min(s.bestTime,a.time);rec.bestTime=rec.bestTime===null?a.time:Math.min(rec.bestTime,a.time);
   if(rankValue[a.rank]>rankValue[s.bestRank])s.bestRank=a.rank;if(rankValue[a.rank]>rankValue[rec.bestRank])rec.bestRank=a.rank;
   if(!s.clearedMissions.includes(mission))s.clearedMissions.push(mission)
  }
  s.last={ship:a.ship,score:a.score,time:a.time,phase:a.phase,difficulty:a.difficulty,rank:a.rank,mission};return true
 }
 return {W,H,ships,modes,types,timeline,missions,initialSave,migrate,missionUnlocked,shipUnlocked,shipGate,recordKey,newRun,tick,target,special,rank,report,spawnBoss,bossHit}

}

function squadronUI(E){
 const W=E.W,H=E.H,$=id=>document.getElementById(id),canvas=$("game"),g=canvas.getContext("2d"),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let save=E.migrate(window.INITIAL),run=null,screen="hangar",ship=save.ship,difficulty=save.difficulty,mission=save.mission,recordMission=1,recordMode="CADET",drag=null,last=0,checkpoint=0,muted=false,audio=null,lastFire=0,gamepadLast=false,pauseLast=false;
 let pending=[],waiter=null,dirty=false;
 window.nextAction=cb=>{if(pending.length)cb(pending.shift());else waiter=cb};
 function post(a){if(waiter){const f=waiter;waiter=null;f(a)}else{pending=pending.filter(x=>!(x.type===a.type&&x.id===a.id&&x.phase==="playing"));pending.push(a)}dirty=true;$("status").textContent="Saving…"}
 window.receiveStats=(state,error)=>{if(!error){save=state;dirty=false}$("status").textContent=error||"LOCAL RECORD SAVED";if(screen==="hangar"||screen==="result"||screen==="records")renderPanel()}
 function report(){if(!run)return;checkpoint=0;post({type:"report",id:run.id,ship:run.ship,difficulty:run.difficulty,mission:run.mission,score:Math.floor(run.score),time:run.time,phase:run.phase,rank:E.rank(run)})}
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
 sprites.viper=make(40,46,c=>{
  poly(c,[[20,0],[24,11],[27,23],[37,30],[38,39],[28,34],[24,43],[16,43],[12,34],[2,39],[3,30],[13,23],[16,11]],"#172f34");
  poly(c,[[20,3],[23,13],[25,24],[34,31],[35,35],[26,30],[23,40],[17,40],[14,30],[5,35],[6,31],[15,24],[17,13]],"#3d7e69");
  poly(c,[[20,5],[20,39],[17,39],[14,29],[7,32],[17,21]],"#9dc5a0");poly(c,[[20,5],[24,21],[33,32],[25,28],[22,39],[20,39]],"#6d9c83");
  rect(c,18,0,4,13,"#d5ead1");rect(c,19,0,2,11,"#a2ffce");rect(c,17,13,6,10,"#234a53");rect(c,18,14,2,6,"#b2ffe0");rect(c,9,29,5,2,"#d1eac6");rect(c,26,29,5,2,"#d1eac6");rect(c,16,38,8,5,"#233d3c");rect(c,18,42,4,3,"#b4ffd7")
 });
 sprites.tempest=make(46,44,c=>{
  poly(c,[[23,2],[27,9],[30,17],[42,10],[45,15],[44,31],[34,38],[29,32],[26,42],[20,42],[17,32],[12,38],[2,31],[1,15],[4,10],[16,17],[19,9]],"#292740");
  poly(c,[[23,5],[27,17],[39,14],[42,18],[41,29],[34,34],[29,27],[25,39],[21,39],[17,27],[12,34],[5,29],[4,18],[7,14],[19,17]],"#80709c");
  poly(c,[[23,5],[23,37],[19,32],[16,25],[6,28],[6,18],[12,20],[19,19]],"#c0a7ca");poly(c,[[23,5],[27,19],[34,20],[40,18],[40,28],[30,25],[26,32],[23,37]],"#a488bd");
  for(const x of [8,32]){rect(c,x,15,6,11,"#433957");rect(c,x+1,17,4,7,"#e5c5fc");rect(c,x+2,18,2,5,"#f9e8ff");rect(c,x,27,6,4,"#4c405e")}
  rect(c,20,11,6,10,"#3d496d");rect(c,21,12,2,7,"#b2e3ff");rect(c,18,35,10,6,"#45394f");rect(c,20,40,6,3,"#efb7ff")
 });
 sprites.barracuda=make(46,44,c=>{
  poly(c,[[23,1],[27,8],[28,16],[40,12],[44,16],[44,35],[37,41],[31,36],[27,40],[19,40],[15,36],[9,41],[2,35],[2,16],[6,12],[18,16],[19,8]],"#432b35");
  poly(c,[[23,4],[26,12],[26,23],[36,17],[41,18],[41,33],[36,37],[29,31],[25,38],[21,38],[17,31],[10,37],[5,33],[5,18],[10,17],[20,23]],"#a56656");
  poly(c,[[23,4],[23,37],[20,31],[18,26],[9,32],[6,30],[6,19],[18,22],[20,12]],"#d9a58b");poly(c,[[23,4],[26,12],[28,22],[40,19],[40,30],[37,32],[28,26],[26,31],[23,37]],"#bf806b");
  rect(c,20,12,6,11,"#513b4e");rect(c,21,13,2,6,"#b9def3");for(const x of [7,32]){rect(c,x,20,7,12,"#503b43");for(let i=0;i<3;i++)rect(c,x+1,21+i*3,5,2,"#f4c490");rect(c,x+1,32,5,4,"#ef8d60")}
  rect(c,18,35,10,4,"#4e3942");rect(c,20,39,2,4,"#ffd9a4");rect(c,24,39,2,4,"#ffd9a4")
 });
 sprites.helicopter=make(35,42,c=>{rect(c,16,5,3,17,"#312c30");rect(c,13,5,9,3,"#a98769");poly(c,[[12,13],[23,13],[27,23],[24,35],[17,40],[10,35],[8,23]],"#322d32");poly(c,[[14,15],[22,15],[24,24],[21,34],[17,37],[13,34],[11,24]],"#a17b59");rect(c,14,25,7,8,"#3c4c5b");rect(c,15,30,4,2,"#82bdce");rect(c,4,20,8,6,"#634737");rect(c,23,20,8,6,"#634737");rect(c,15,17,5,5,"#dfbb85");rect(c,16,18,3,3,"#242f39")});
 sprites.gunboat=make(30,44,c=>{poly(c,[[11,1],[19,1],[26,12],[27,33],[23,41],[7,41],[3,33],[4,12]],"#263b48");poly(c,[[12,4],[18,4],[23,13],[23,35],[20,38],[10,38],[7,35],[7,13]],"#738b8e");rect(c,9,12,12,18,"#9da9a2");rect(c,11,13,8,8,"#3c5860");rect(c,12,14,6,3,"#cee0d6");rect(c,10,24,10,8,"#506769");rect(c,13,26,4,10,"#303e48");rect(c,10,33,10,3,"#a1bdb6");rect(c,8,38,4,2,"#364e58");rect(c,18,38,4,2,"#364e58")});
 sprites.turret=make(28,28,c=>{rect(c,3,3,22,22,"#4c4c48");rect(c,5,5,18,18,"#7c857d");rect(c,7,7,14,14,"#aeb8ae");rect(c,9,10,10,10,"#56676a");rect(c,12,15,4,11,"#283d43");rect(c,13,15,1,10,"#c2d0c0");for(let i=0;i<4;i++)rect(c,5+(i%2)*16,5+Math.floor(i/2)*16,2,2,"#e3d3a4")});
 sprites.frigate=make(90,78,c=>{poly(c,[[45,0],[68,12],[82,32],[82,62],[72,77],[18,77],[8,62],[8,32],[22,12]],"#1d3544");poly(c,[[45,5],[65,15],[76,34],[76,62],[68,72],[22,72],[14,62],[14,34],[25,15]],"#64808b");rect(c,28,21,34,40,"#9bb1b2");rect(c,30,24,30,11,"#395b68");rect(c,35,28,20,3,"#b6e6e4");rect(c,33,40,24,17,"#425d65");rect(c,37,43,16,10,"#b3b8a6");for(const x of [22,68]){rect(c,x-6,35,12,13,"#293f4a");rect(c,x-4,37,8,8,"#a8b8b4");rect(c,x-1,43,3,12,"#435e65")}rect(c,26,64,38,5,"#394f59");rect(c,29,65,5,3,"#e2b37a");rect(c,56,65,5,3,"#e2b37a")});
 sprites.rover=make(28,34,c=>{rect(c,2,5,7,25,"#403d37");rect(c,19,5,7,25,"#403d37");for(let y=6;y<29;y+=4){rect(c,3,y,5,2,"#81786a");rect(c,20,y,5,2,"#81786a")}rect(c,7,3,14,28,"#706557");rect(c,9,5,10,24,"#bc9c70");rect(c,10,11,8,9,"#5d6864");rect(c,12,16,4,14,"#433e39");rect(c,13,16,1,12,"#d0b590")});
 sprites.drone=make(28,26,c=>{poly(c,[[14,1],[18,6],[26,4],[27,15],[20,23],[14,25],[8,23],[1,15],[2,4],[10,6]],"#343548");poly(c,[[14,4],[18,9],[23,7],[24,14],[18,20],[14,22],[10,20],[4,14],[5,7],[10,9]],"#9b9eaa");rect(c,11,8,6,9,"#46516a");rect(c,12,9,4,3,"#f198af");rect(c,6,12,3,3,"#f5c3b5");rect(c,19,12,3,3,"#f5c3b5")});
 sprites.gunship=make(40,40,c=>{poly(c,[[20,1],[27,6],[30,14],[37,15],[39,25],[33,33],[26,30],[24,39],[16,39],[14,30],[7,33],[1,25],[3,15],[10,14],[13,6]],"#383547");poly(c,[[20,4],[26,9],[27,18],[35,18],[36,24],[31,29],[25,26],[23,36],[17,36],[15,26],[9,29],[4,24],[5,18],[13,18],[14,9]],"#a3848c");rect(c,16,10,8,13,"#36515d");rect(c,17,12,5,4,"#c6e2df");for(const x of [5,28]){rect(c,x,20,7,9,"#50424d");rect(c,x+1,21,5,3,"#d7ad94");rect(c,x+2,28,3,6,"#e5aa75")}rect(c,18,35,4,3,"#f1ccb0")});
 sprites.crawler=make(90,82,c=>{for(const x of [3,67]){rect(c,x,7,20,70,"#3f423a");for(let y=9;y<76;y+=6)rect(c,x+2,y,16,3,"#787364")}rect(c,19,4,52,74,"#6f6452");rect(c,24,9,42,62,"#bd9b6d");rect(c,28,14,34,22,"#8c805f");rect(c,35,25,20,28,"#514f42");rect(c,40,38,10,39,"#363c39");rect(c,43,39,4,36,"#9eb7a3");for(const x of [25,57]){rect(c,x,48,8,19,"#4e5144");rect(c,x+1,50,6,5,"#d7c19d")}rect(c,27,12,36,3,"#e2ca9e")});
 sprites.skyfort=make(96,72,c=>{poly(c,[[48,0],[58,10],[91,22],[94,44],[80,64],[58,57],[53,70],[43,70],[38,57],[16,64],[2,44],[5,22],[38,10]],"#273a4c");poly(c,[[48,5],[57,15],[87,27],[88,42],[78,58],[57,51],[52,64],[44,64],[39,51],[18,58],[8,42],[9,27],[39,15]],"#788c9d");poly(c,[[48,7],[48,62],[39,47],[19,54],[12,41],[14,28],[40,18]],"#bac8ce");rect(c,39,19,18,22,"#415369");rect(c,42,21,12,10,"#afd6dd");for(const x of [16,69]){rect(c,x,30,12,19,"#34475b");rect(c,x+2,32,8,8,"#c6d0d4");rect(c,x+3,45,6,5,"#7ad4f4")}rect(c,42,50,12,10,"#415569")});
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
 const desert=make(320,480,c=>{
  rect(c,0,0,320,480,"#b78c64");for(let i=0;i<100;i++){const x=rand()*320,y=rand()*480,w=25+rand()*90;poly(c,[[x,y],[x+w*.45,y-10],[x+w,y+4],[x+w*.6,y+11]],["#c7986d","#cfa579","#aa7c56","#d5af80"][Math.floor(rand()*4)])}
  for(let i=0;i<2500;i++)rect(c,rand()*320,rand()*480,1+rand()*6,1,["#c19369","#d2aa7c","#9f7656","#b0835b"][Math.floor(rand()*4)]);
  for(let i=0;i<40;i++){const x=rand()*320,y=rand()*480;poly(c,[[x,y],[x+9,y-5],[x+15,y+4],[x+6,y+7]],"#8e654d");poly(c,[[x,y],[x+9,y-5],[x+11,y+1],[x+3,y+3]],"#d0a078")}
 });
 const canyon=make(146,480,c=>{
  let edge=[[0,0],[70,0],[92,34],[111,78],[90,110],[118,162],[99,218],[132,262],[97,310],[116,358],[80,410],[65,480],[0,480]];
  poly(c,edge.map(x=>[x[0]+8,x[1]]),"#735743");poly(c,edge,"#936648");poly(c,edge.map(x=>[Math.max(0,x[0]-14),x[1]]),"#ce9565");poly(c,edge.map(x=>[Math.max(0,x[0]-32),x[1]]),"#b77e56");
  c.save();c.beginPath();edge.map(x=>[Math.max(0,x[0]-19),x[1]]).forEach((x,i)=>i?c.lineTo(...x):c.moveTo(...x));c.closePath();c.clip();for(let i=0;i<120;i++){let x=rand()*100,y=rand()*480;rect(c,x,y,9+rand()*20,2,"#e2bc8a55")}c.restore();
  for(let y=45;y<440;y+=86){rect(c,12,y,42,30,"#5e5c50");rect(c,15,y+3,36,24,"#8a8d76");rect(c,18,y+6,30,5,"#c1b99b");rect(c,26,y+12,13,10,"#465a5a")}
 });
 const mountain=make(320,480,c=>{
  rect(c,0,0,320,480,"#5e7686");for(let i=0;i<39;i++){const x=rand()*320,y=rand()*480,w=45+rand()*100,h=32+rand()*82;poly(c,[[x-w/2,y+h*.25],[x-w*.2,y-h*.3],[x,y-h*.6],[x+w*.3,y-h*.15],[x+w/2,y+h*.25],[x,y+h*.55]],"#455e72");poly(c,[[x-w/2,y+h*.25],[x-w*.2,y-h*.3],[x,y-h*.6],[x+3,y+h*.35]],"#a2b6b9");poly(c,[[x-w*.22,y-h*.29],[x,y-h*.6],[x+w*.22,y-h*.2],[x+w*.07,y-h*.16],[x-4,y-h*.05]],"#e1e9e4");poly(c,[[x,y-h*.6],[x+w*.3,y-h*.15],[x+w/2,y+h*.25],[x+4,y+h*.35]],"#677f90")}
  for(let i=0;i<800;i++)rect(c,rand()*320,rand()*480,2+rand()*4,1,"#d5e5e21c");
 });
 const outpost=make(152,350,c=>{
  poly(c,[[0,0],[58,0],[88,38],[127,68],[115,120],[141,172],[118,215],[128,274],[63,350],[0,350]],"#304e64");
  poly(c,[[0,0],[48,0],[77,43],[108,72],[98,122],[122,173],[95,214],[105,266],[49,342],[0,350]],"#b6c7ca");poly(c,[[0,36],[57,54],[83,87],[54,123],[85,181],[69,220],[91,259],[0,315]],"#6a8693");
  rect(c,8,118,98,102,"#405764");rect(c,12,122,90,94,"#9cb0b2");rect(c,20,131,74,76,"#536e7d");rect(c,24,137,66,16,"#b8c8c8");rect(c,28,141,58,8,"#415b6b");rect(c,32,160,50,40,"#344e62");for(let y=164;y<198;y+=7)rect(c,37,y,40,3,"#8299a1");for(const x of [16,91]){rect(c,x,125,6,89,"#e0dfc6");rect(c,x,155,6,9,"#dda270")}
 });
 function landscape(t,theme){
  g.imageSmoothingEnabled=false;let y=((t*35)%480),tile=theme==="desert"?desert:theme==="mountain"?mountain:ocean;g.drawImage(tile,0,y);g.drawImage(tile,0,y-480);
  if(theme==="desert"){for(let i=0;i<2;i++){g.save();if(i){g.translate(W,0);g.scale(-1,1)}let cy=(t*39+i*225)%480;g.drawImage(canyon,-20,cy);g.drawImage(canyon,-20,cy-480);g.restore()}return}
  if(theme==="mountain"){for(let i=0;i<2;i++){g.save();if(i){g.translate(W,0);g.scale(-1,1)}let cy=((t*49+i*310)%680)-350;g.drawImage(outpost,-10,cy);g.restore()}for(let i=0;i<5;i++){g.globalAlpha=.65;g.drawImage(cloud,(i*91)%W-50,((t*71+i*129)%630)-85);g.globalAlpha=1}return}
  // Choreographed coast passages at successive mission sections.
  const islands=[{start:17,x:0,mirror:false},{start:51,x:0,mirror:true},{start:91,x:-35,mirror:false},{start:121,x:0,mirror:true}];
  for(const i of islands){let iy=(t-i.start)*31-390;if(iy>-390&&iy<H){g.save();if(i.mirror){g.translate(W,0);g.scale(-1,1)}g.drawImage(land,i.x,iy);g.restore()}}
  for(let i=0;i<5;i++){let cy=((t*57+i*137)%700)-120,cx=(i*91+Math.sin(t*.11+i)*32)%W;g.globalAlpha=.50;g.drawImage(cloud,cx-50,cy);g.globalAlpha=1}
  // Thin edge vignettes and surface haze.
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,"#061a2d45");gr.addColorStop(.15,"#061a2d00");gr.addColorStop(.85,"#061a2d00");gr.addColorStop(1,"#061a2d45");g.fillStyle=gr;g.fillRect(0,0,W,H);
 }
 function wake(x,y,w){for(let i=0;i<6;i++){const o=i*4;rect(g,x-w/2-o*.4,y+o,w+o*.8,1,"#b3e2dc"+["70","55","40","31","20","10"][i])}}
 function exhaust(x,y,col,t){let n=5+Math.sin(t*42)*2;rect(g,x-6,y+10,3,n,col);rect(g,x+3,y+10,3,n,col);rect(g,x-5,y+12,1,n,"#fff1b4");rect(g,x+4,y+12,1,n,"#fff1b4")}
 function drawEnemy(e,t){let im=sprites[e.kind];if(!im)return;let scale=["frigate","crawler","skyfort"].includes(e.kind)?1:e.kind==="rover"?.9:e.kind==="gunship"?.9:e.kind==="drone"?.72:e.kind==="bomber"?.9:e.kind==="gunboat"?.86:e.kind==="helicopter"?.85:e.kind==="turret"?.85:.64;
  if(e.kind==="gunboat"||e.kind==="frigate")wake(e.x,e.y+e.h*.45,e.w*.8);
  g.globalAlpha=.23;sprite(g,im,e.x+7,e.y+8,scale);g.globalAlpha=1;
  g.save();g.translate(Math.round(e.x),Math.round(e.y));if(["scout","interceptor","bomber","gunship","drone"].includes(e.kind))g.rotate(Math.PI);sprite(g,im,0,0,scale);g.restore();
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
 const bastionHull=make(186,184,c=>{
  for(const x of [4,142]){rect(c,x,19,40,151,"#333b38");rect(c,x+4,24,32,142,"#565a4d");for(let y=27;y<162;y+=10){rect(c,x+5,y,30,5,"#9a886a");rect(c,x+5,y+5,30,2,"#403f38")}}
  poly(c,[[44,6],[142,6],[161,31],[161,151],[142,179],[44,179],[25,151],[25,31]],"#4d5043");
  poly(c,[[47,10],[139,10],[154,34],[154,148],[139,173],[47,173],[32,148],[32,34]],"#b79d73");
  poly(c,[[51,16],[135,16],[145,37],[145,143],[135,166],[51,166],[41,143],[41,37]],"#827c60");
  rect(c,56,31,74,116,"#b8ad82");rect(c,61,37,64,105,"#695f4f");rect(c,65,42,56,96,"#a39b77");rect(c,69,46,48,26,"#575d52");rect(c,74,50,38,7,"#c4d5b0");
  for(const x of [46,131])for(let y=49;y<140;y+=19){rect(c,x,y,9,13,"#5b5d50");rect(c,x+1,y+1,7,3,"#d3b889")}
  rect(c,53,151,80,10,"#535c50");for(let x=56;x<131;x+=9)rect(c,x,153,5,5,"#d6bb88");rect(c,85,9,16,17,"#3d4d45")
 });
 const manticoreHull=make(190,180,c=>{
  poly(c,[[95,0],[117,14],[140,35],[183,17],[188,27],[183,104],[167,150],[140,166],[118,146],[109,173],[81,173],[72,146],[50,166],[23,150],[7,104],[2,27],[7,17],[50,35],[73,14]],"#203444");
  poly(c,[[95,5],[114,19],[138,42],[179,24],[181,32],[177,103],[162,145],[140,160],[117,138],[106,167],[84,167],[73,138],[50,160],[28,145],[13,103],[9,32],[11,24],[52,42],[76,19]],"#7c96a7");
  poly(c,[[95,7],[95,165],[84,162],[73,133],[49,154],[29,140],[19,103],[14,31],[54,48],[80,22]],"#b3c5ca");poly(c,[[95,7],[111,22],[136,48],[176,31],[171,103],[161,140],[141,154],[117,133],[106,162],[95,165]],"#708da1");
  for(const x of [27,131]){rect(c,x,47,32,70,"#3c5668");rect(c,x+4,52,24,61,"#9fb3bd");for(let y=55;y<111;y+=9)rect(c,x+6,y,20,4,"#4c6879");rect(c,x+10,114,12,17,"#345467");rect(c,x+13,124,6,13,"#8cecff")}
  rect(c,68,26,54,119,"#40596b");rect(c,72,31,46,110,"#9db1bd");rect(c,76,35,38,33,"#4a6277");rect(c,81,39,28,11,"#c3e2e1");rect(c,77,75,36,58,"#526d80");for(let y=78;y<131;y+=8)rect(c,80,y,30,3,"#a2c3c7");rect(c,82,144,26,13,"#426675");rect(c,87,153,16,8,"#77d8f0")
 });
 function drawBoss(b,t){
  const im=b.kind==="desert"?bastionHull:b.kind==="mountain"?manticoreHull:hull;if(b.kind==="ocean")wake(b.x,b.y+80,108);g.globalAlpha=.23;sprite(g,im,b.x+7,b.y+8);g.globalAlpha=1;sprite(g,im,b.x,b.y);
  for(const p of b.parts){const x=b.x+p.dx,y=b.y+p.dy,w=p.w,h=p.h;
   rect(g,x-w/2-2,y-h/2-2,w+4,h+4,"#374e58");
   if(p.dead){rect(g,x-w/2,y-h/2,w,h,"#26333b");rect(g,x-w/2+3,y-h/2+3,w-6,h-6,"#161f28");for(let i=0;i<7;i++){let xx=x-w/2+3+(i*13)%Math.max(3,w-6),yy=y-h/2+2+(i*11)%Math.max(3,h-4);rect(g,xx,yy,3,3,i%2?"#6e4339":"#49505a")}rect(g,x-2,y+Math.sin(t*5+p.id)*4,4,4,"#ff974b");for(let i=0;i<4;i++){let a=(t*14+i*8+p.id)%28;rect(g,x+Math.sin(a*.3)*6,y-a,4+a/4,3+a/5,"#36434a78")}continue}
   rect(g,x-w/2,y-h/2,w,h,p.hit>0?"#f4e5c8":"#80948e");rect(g,x-w/2+3,y-h/2+2,w-6,3,"#ced4b8");rect(g,x-w/2+3,y+h/2-4,w-6,2,"#425b64");
   if(p.name.includes("TREAD")){for(let i=0;i<8;i++){rect(g,x-w/2+3,y-h/2+3+i*7,w-6,4,"#4f5149");rect(g,x-w/2+4,y-h/2+3+i*7,w-8,1,"#c6ae84")}}
   else if(p.name.includes("ENGINE")){rect(g,x-10,y-h/2+3,20,h-6,"#41566d");for(let i=0;i<6;i++)rect(g,x-8,y-h/2+5+i*5,16,2,"#9cc5d1");rect(g,x-6,y+h/2-5,12,5,"#8ae5ff")}
   else if(p.name.includes("TURRET")||p.name.includes("CANNON")||p.name.includes("ARRAY")||p.name.includes("WING")){rect(g,x-8,y-8,16,16,"#435b65");rect(g,x-6,y-6,12,12,"#b7c4b4");g.save();g.translate(x,y);g.rotate(Math.atan2(run.y-y,run.x-x)-Math.PI/2);rect(g,-5,-2,3,17,"#293e4b");rect(g,2,-2,3,17,"#293e4b");rect(g,-4,0,1,14,"#c3dbcb");rect(g,3,0,1,14,"#c3dbcb");g.restore()}
   else if(p.name.includes("BATTERY")||p.name.includes("POD")){for(let i=0;i<3;i++){rect(g,x-10,y-12+i*9,20,7,"#405764");rect(g,x-8,y-11+i*9,5,4,"#babc98");rect(g,x+3,y-11+i*9,5,4,"#babc98")}}
   else{rect(g,x-w/2+4,y-h/2+4,w-8,h-8,"#273f4d");for(let i=0;i<5;i++)rect(g,x-w/2+5,y-h/2+6+i*4,w-10,2,"#9bada0");rect(g,x-2,y-h/2+4,4,h-8,"#d5b777")}
   rect(g,x-w/2,y-h/2-5,w,2,"#273f4d");rect(g,x-w/2,y-h/2-5,w*Math.max(0,p.hp/p.maxHP),2,"#ffd075");
  }
  if(b.phase===2){rect(g,b.x-24,b.y-33,48,66,"#233c49");rect(g,b.x-21,b.y-30,42,60,"#405464");rect(g,b.x-16,b.y-25,32,50,b.hit>0?"#ffffff":"#171f32");let a=.7+Math.sin(t*10)*.3;g.globalAlpha=a;rect(g,b.x-10,b.y-19,20,38,"#ee7759");rect(g,b.x-6,b.y-15,12,30,"#ffd99c");rect(g,b.x-3,b.y-11,6,22,"#fff8df");g.globalAlpha=1}
 }
 function draw(t){
  landscape(run?run.time:t*.7,E.missions[run?run.mission:mission].theme);if(!run||screen==="hangar"||screen==="records")return;
  g.save();if(run.shake>0)g.translate((Math.random()-.5)*run.shake,(Math.random()-.5)*run.shake);
  for(const e of run.enemies)drawEnemy(e,t);if(run.boss)drawBoss(run.boss,t);
  for(const q of run.shots){if(q.kind==="missile"){rect(g,q.x-2,q.y-4,4,8,"#b8e4e3");rect(g,q.x-1,q.y+3,2,5,"#ffac70")}else{let c=q.kind==="rail"?"#d5b7ff":q.kind==="spark"?"#f4b8ff":q.kind==="heavy"?"#ffd083":"#9ceaff";rect(g,q.x-1,q.y-5,q.kind==="heavy"?4:3,10,c);rect(g,q.x,q.y-4,1,8,"#fff8df")}}
  if(run.lance>0){rect(g,run.x-12,0,24,run.y,"#99ffbf55");rect(g,run.x-5,0,10,run.y,"#caffcaa8");rect(g,run.x-1,0,3,run.y,"#fffde3")}
  for(const a of run.arcs){g.globalAlpha=Math.min(1,a.life*2);let ox=a.x,oy=a.y;for(let i=1;i<=6;i++){let f=i/6,x=a.x+(a.ex-a.x)*f+(i===6?0:Math.sin(i*17+t*25)*6),y=a.y+(a.ey-a.y)*f;line(g,ox,oy,x,y,"#e7abff",4);line(g,ox,oy,x,y,"#fff8fa",1);ox=x;oy=y}g.globalAlpha=1}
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
  $("score").textContent=run?fmt(run.score):fmt(save.bestScore);$("hp").textContent=run?"▰".repeat(run.hp)+"▱".repeat(run.maxHP-run.hp):"—";$("weapon").textContent=run?"LV "+run.weapon+(run.shield?" • S"+run.shield:""):"—";$("timer").textContent=run?clock(run.time):String(mission).padStart(2,"0");$("meter").style.width=(run?run.charge*100:0)+"%";$("special").disabled=screen!=="playing"||!run||run.charge<1;$("special").querySelector("b").textContent=run?E.ships[run.ship].special:"SPECIAL";
  $("notice").textContent=run&&run.noticeTime>0?run.notice:"";$("combo").textContent=run&&run.combo>2?"×"+(1+Math.min(4,Math.floor(run.combo/5)))+"  /  "+run.combo+" CHAIN":"";
  $("bossHUD").hidden=!(run&&run.boss&&run.phase==="playing");if(run&&run.boss){let b=run.boss,p=b.phase===1?b.parts.reduce((a,p)=>a+Math.max(0,p.hp),0)/b.parts.reduce((a,p)=>a+p.maxHP,0):b.hp/b.maxHP;$("bossFill").style.width=Math.max(0,p*100)+"%";$("bossLabel").textContent=b.phase===1?b.name+"  /  COMPONENTS "+b.parts.filter(p=>!p.dead).length+"/"+b.parts.length:b.name+"  /  EXPOSED CORE"}
 }
 function choose(s){if(E.shipUnlocked(save,s)){ship=s;renderPanel()}else{$("status").textContent="Unlock by clearing Mission "+String(E.shipGate[s]).padStart(2,"0")}}
 function chooseMission(m){if(E.missionUnlocked(save,m)){mission=m;renderPanel();hud()}else $("status").textContent="Clear the preceding mission first"}
 function rankCell(m,d,k){let rec=save.missionRecords[E.recordKey(m,d,k)];return rec||{bestRank:"—",bestScore:0,bestTime:null,clears:0}}
 function renderPanel(){
  const o=$("overlay");o.hidden=screen==="playing";$("pause").disabled=screen!=="playing"&&screen!=="paused";if(screen==="playing")return;
  if(screen==="hangar"){
   if(!E.shipUnlocked(save,ship))ship="falcon";if(!E.missionUnlocked(save,mission))mission=1;const a=E.ships[ship],m=E.missions[mission],r=rankCell(mission,difficulty,ship);
   $("panel").innerHTML='<div class="titlemark">POCKET ARCADE / SQUADRON</div><h1>POCKET <span>SQUADRON</span></h1><div class="mission"><span>MISSION '+String(mission).padStart(2,"0")+'</span><b>'+m.name+'</b><small>'+m.area+' · '+m.boss+'</small></div><div class="missionstrip">'+Object.keys(E.missions).map(k=>'<button class="'+(mission===Number(k)?"selected":"")+'" data-mission="'+k+'">'+(E.missionUnlocked(save,Number(k))?'0'+k:'🔒 0'+k)+'<small>'+E.missions[k].short+'</small></button>').join("")+'</div><div class="label">HANGAR · '+Object.keys(E.ships).filter(k=>E.shipUnlocked(save,k)).length+'/6</div><div class="aircraft">'+Object.keys(E.ships).map(k=>{const unlocked=E.shipUnlocked(save,k);return '<button class="plane '+(ship===k?"selected":"")+(unlocked?'':' locked')+'" data-ship="'+k+'"><canvas width="64" height="54" data-preview="'+k+'"></canvas><b>'+E.ships[k].name.split(" ")[1]+'</b><small>'+ (unlocked?rankCell(mission,difficulty,k).bestRank:'CLEAR 0'+E.shipGate[k])+'</small></button>'}).join("")+'</div><div class="craftinfo"><strong style="color:'+a.color+'">'+a.name+'</strong><p>'+a.desc+'</p><div class="ministats"><span>HULL '+a.hp+'</span><span>SPD '+Math.round(a.speed/3.5)+'</span><span>ATK '+Math.round((a.damage/a.rate)*10)+'</span></div></div><div class="difficulty">'+Object.keys(E.modes).map(d=>'<button class="'+(d===difficulty?"selected":"")+'" data-mode="'+d+'">'+d+'</button>').join("")+'</div><button class="launch" id="launch">SORTIE 0'+mission+' <span>▶</span></button><button class="recordbutton" id="records">FLIGHT RECORDS · '+r.bestRank+' / '+fmt(r.bestScore)+'</button>';
   document.querySelectorAll("[data-ship]").forEach(b=>b.onclick=()=>choose(b.dataset.ship));document.querySelectorAll("[data-mission]").forEach(b=>b.onclick=()=>chooseMission(Number(b.dataset.mission)));document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{difficulty=b.dataset.mode;renderPanel()});document.querySelectorAll("[data-preview]").forEach(c=>sprite(c.getContext("2d"),sprites[c.dataset.preview],32,27,1.08));$("launch").onclick=start;$("records").onclick=()=>{recordMission=mission;recordMode=difficulty;screen="records";renderPanel()};
  }else if(screen==="records"){
   $("panel").innerHTML='<div class="titlemark">PERSISTENT CAMPAIGN DATA</div><h2>Flight records</h2><div class="records">BEST '+fmt(save.bestScore)+' · CLEARS '+save.clears+' · RANK '+save.bestRank+'</div><div class="missionstrip">'+Object.keys(E.missions).map(k=>'<button data-recordmission="'+k+'" class="'+(Number(k)===recordMission?"selected":"")+'">0'+k+'<small>'+E.missions[k].short+'</small></button>').join("")+'</div><div class="difficulty">'+Object.keys(E.modes).map(d=>'<button data-recordmode="'+d+'" class="'+(d===recordMode?"selected":"")+'">'+d+'</button>').join("")+'</div><div class="recordlist">'+Object.keys(E.ships).map(k=>{let rec=rankCell(recordMission,recordMode,k);return '<div class="recordrow"><span>'+E.ships[k].name.split(" ")[1]+'</span><b class="rank'+rec.bestRank+'">'+rec.bestRank+'</b><span>'+fmt(rec.bestScore)+'</span><span>'+(rec.bestTime==null?"—":clock(rec.bestTime))+'</span></div>'}).join("")+'</div><div class="records">Aircraft · Rank · Score · Fastest clear</div>'+(save.legacyImported?'<p class="legacy">Earlier aggregate totals retained. Only the last available legacy result could be imported individually.</p>':'')+'<button class="launch" id="hangar">BACK TO HANGAR</button>';
   document.querySelectorAll("[data-recordmission]").forEach(b=>b.onclick=()=>{recordMission=Number(b.dataset.recordmission);renderPanel()});document.querySelectorAll("[data-recordmode]").forEach(b=>b.onclick=()=>{recordMode=b.dataset.recordmode;renderPanel()});$("hangar").onclick=()=>{screen="hangar";renderPanel()};
  }else if(screen==="paused"){$("panel").innerHTML='<div class="titlemark">FLIGHT PAUSED</div><h2>Awaiting orders</h2><p>'+E.missions[run.mission].short+' · '+clock(run.time)+' · '+fmt(run.score)+'</p><button class="launch" id="resume">RESUME FLIGHT ▶</button><button class="wide" id="hangar">RETURN TO HANGAR</button>';$("resume").onclick=()=>{unlockSound();screen="playing";renderPanel()};$("hangar").onclick=()=>{report();run=null;screen="hangar";renderPanel();hud()}}
  else{const won=run.phase==="cleared",next=won&&run.mission<3&&E.missionUnlocked(save,run.mission+1);
   const earned=Object.keys(E.shipGate).find(k=>E.shipGate[k]===run.mission),avail=won&&earned&&E.shipUnlocked(save,earned);
   $("panel").innerHTML='<div class="titlemark">'+(won?"OPERATION COMPLETE":"AIRCRAFT LOST")+'</div><h2>'+ (won?E.missions[run.mission].boss+" DOWN":"SORTIE FAILED")+'</h2><div class="rank">'+(won?E.rank(run):"—")+'</div><div class="resultgrid"><div>SCORE<b>'+fmt(run.score)+'</b></div><div>TIME<b>'+clock(run.time)+'</b></div><div>KILLS<b>'+run.kills+'</b></div><div>CHAIN<b>'+run.maxCombo+'</b></div></div>'+(avail?'<div class="unlockmsg">HANGAR ACCESS · '+E.ships[earned].name+'</div>':'')+(next?'<button class="launch" id="nextmission">NEXT MISSION ▶</button>':'')+'<button class="'+(next?"wide":"launch")+'" id="retry">FLY AGAIN ▶</button><button class="wide" id="hangar">HANGAR</button>';
   if(next)$("nextmission").onclick=()=>{mission=run.mission+1;run=null;screen="hangar";renderPanel();hud()};$("retry").onclick=start;$("hangar").onclick=()=>{run=null;screen="hangar";renderPanel();hud()}
  }
 }
 function start(){unlockSound();if(!E.shipUnlocked(save,ship)||!E.missionUnlocked(save,mission))return;run=E.newRun(ship,difficulty,undefined,mission);lastFire=0;checkpoint=0;screen="playing";renderPanel();hud();report()}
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
.panel h1{font-size:clamp(23px,6.8vw,31px);line-height:1.0;margin:0 0 6px;letter-spacing:-1.5px}.missionstrip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:4px 0}.missionstrip button{font-size:11px;padding:4px 1px;min-height:36px;white-space:nowrap;overflow:hidden}.missionstrip small,.plane small{display:block;font-size:7px;color:#b3c4bc;line-height:1.3;letter-spacing:-.2px}.aircraft{grid-template-columns:repeat(3,minmax(0,1fr))}.plane canvas{max-width:49px}.plane b{font-size:9px}.plane small{color:#dfc78c}.plane.locked{opacity:.64}.plane.locked canvas{filter:grayscale(1);opacity:.5}.plane.locked small{color:#d5b99b}.recordbutton{font-size:8px;min-height:27px;margin-top:5px;width:100%;padding:4px}.recordlist{margin-top:10px;display:grid;gap:4px}.recordrow{display:grid;grid-template-columns:1.2fr .5fr 1fr .65fr;gap:3px;align-items:center;font-size:10px;border:1px solid #526d75;padding:8px 3px;background:#203946;text-align:left}.recordrow b{font-size:15px;text-align:center}.rankS{color:#f6d177}.rankA{color:#b8e4bd}.rankB{color:#bfd7ed}.legacy{font-size:9px;line-height:1.3;color:#a8bcb9}.unlockmsg{font-size:10px;color:#e7d8a8;padding:6px;border:1px solid #a78e61;background:#3d4a42}.panel{scrollbar-width:thin}@media(max-height:720px){.plane canvas{max-width:39px}.panel h1{font-size:22px}.recordrow{padding:5px 3px}}
</style></head><body><main><header><span class="brand">SQUADRON</span><button id="mute">SFX ON</button></header><div class="hud"><div>SCORE<b id="score">0000000</b></div><div>HULL<b id="hp">—</b></div><div>WEAPON<b id="weapon">—</b></div><div>FLIGHT<b id="timer">01</b></div></div><div class="stage"><canvas id="game" width="320" height="480"></canvas><div class="bossHUD" id="bossHUD" hidden><div id="bossLabel"></div><aside><i id="bossFill"></i></aside></div><div class="notice" id="notice"></div><div class="combo" id="combo"></div><div id="overlay" class="overlay"><div class="panel" id="panel">Loading hangar…</div></div><div id="error" class="error"></div></div><div class="controls"><button id="special"><b>SPECIAL</b><div class="meter"><i id="meter"></i></div></button><button id="pause">Ⅱ</button></div><div class="status" id="status">OFFLINE · FLIGHT RECORD</div></main><script>window.onerror=function(m,s,l){var e=document.getElementById("error");e.textContent="Game error: "+m+" ("+l+")";e.style.display="block"};__INITIAL__;const E=(__ENGINE__)();(__UI__)(E);</script></body></html>`;

// Native save pair recognized by Pocket Arcade V2.2. Keep outside cartridge.
const E=createSquadronEngine(),fm=FileManager.local(),paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),"pocket-arcade-game-pocket-squadron-v1-"+i+".json"));
function validateRecord(x){return x&&Number.isSafeInteger(x.rev)&&x.rev>=0&&x.state&&x.state.version===1&&E.ships[x.state.ship]&&E.modes[x.state.difficulty]&&Number.isFinite(x.state.bestScore)&&x.state.bestByShip&&Array.isArray(x.state.reported)}
function loadRecord(){let found=[],exists=false;for(const p of paths){try{if(fm.fileExists(p)){exists=true;const r=JSON.parse(fm.readString(p));if(validateRecord(r))found.push(r)}}catch(_){}}found.sort((a,b)=>b.rev-a.rev);if(found.length){found[0].state=E.migrate(found[0].state);return found[0]}if(exists)throw Error("Both Squadron records are unreadable. Files retained.");return {rev:0,state:E.initialSave()}}
function saveRecord(state,rev){const x={rev:rev+1,state},str=JSON.stringify(x),path=paths[x.rev%2];fm.writeString(path,str);const check=JSON.parse(fm.readString(path));if(!validateRecord(check)||check.rev!==x.rev||JSON.stringify(check)!==str)throw Error("Save verification failed.");return x}
const safeJSON=x=>JSON.stringify(x).replace(/\x3c/g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
let record,problem;
try{record=loadRecord()}catch(e){problem=String(e.message||e)}
if(config.runsInWidget){
 const w=new ListWidget();w.backgroundColor=new Color("#142c3a");w.url=URLScheme.forRunningScript();w.setPadding(13,13,13,13);
 const label=(s,n,c,b=false)=>{const t=w.addText(s);t.font=b?Font.boldSystemFont(n):Font.mediumSystemFont(n);t.textColor=new Color(c);t.lineLimit=1;t.minimumScaleFactor=.6;return t};
 label("POCKET SQUADRON",12,"#ddc186",true);w.addSpacer(8);
 if(problem)label("Flight record error",13,"#ef9d83");else{label("BEST "+record.state.bestScore,20,"#e8e5cc",true);w.addSpacer(4);label("CLEARS "+record.state.clears+"  ·  RANK "+record.state.bestRank,12,"#a9c5c8");w.addSpacer(4);label(E.ships[record.state.ship].name,12,"#a9c5c8");w.addSpacer();label(E.missions[record.state.mission].name,9,"#e8c78c",true)}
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
