// Pocket Bowling: original standalone scoring and small rigid-body solver.
function createBowlingEngine(){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), V=(x=0,y=0,z=0)=>({x,y,z}), add=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),mul=(a,s)=>V(a.x*s,a.y*s,a.z*s),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x),len=a=>Math.hypot(a.x,a.y,a.z),unit=a=>mul(a,1/(len(a)||1)),Q=()=>({x:0,y:0,z:0,w:1});
 const rot=(q,p)=>{const u=V(q.x,q.y,q.z),t=mul(cross(u,p),2);return add(p,add(mul(t,q.w),cross(u,t)))};
 function advanceQ(b,dt){const q=b.q,w=b.w,x=q.x,y=q.y,z=q.z,a=q.w,h=.5*dt;q.x+=h*(w.x*a+w.y*z-w.z*y);q.y+=h*(-w.x*z+w.y*a+w.z*x);q.z+=h*(w.x*y-w.y*x+w.z*a);q.w+=h*(-w.x*x-w.y*y-w.z*z);let n=Math.hypot(q.x,q.y,q.z,q.w);q.x/=n;q.y/=n;q.z/=n;q.w/=n}
 const PIN_Z=18.29, BALL_R=.108, HALF=.53, PIN_COM=.145, KICK_X=.69,KICK_START=16.65,KICK_END=20.25,KICK_HEIGHT=.64,PIT_START=19.43;
 const shape=[[-.107,.038],[-.054,.060],[.013,.056],[.079,.040],[.147,.031],[.198,.033]];
 const rack=Array.from({length:10},(_,id)=>{let row=0;while(id>=(row+1)*(row+2)/2)row++;let j=id-row*(row+1)/2;return {id:id+1,x:(row/2-j)*.305,z:PIN_Z+row*.264}});
 function freshGame(){return {frames:[],rack:rack.map(p=>({...p}))}}
 function newStats(){return {games:0,total:0,best:0,wins:0,losses:0,ties:0,perfects:0}}
 const profiles={rookie:{name:"Rookie",error:.23,power:.62,spread:.21},pro:{name:"Pro",error:.115,power:.83,spread:.14},master:{name:"Master",error:.040,power:.96,spread:.05}};
 function freshCareer(){return {solo:newStats(),rookie:newStats(),pro:newStats(),master:newStats(),local:newStats()}}
 // Pro Shop: achievements and equipment are all local, with no purchases.
 const ballNames=["House Marble","Sunburst","Jade Roller","Cherry Bomb","Glacier","Copperhead","Violet Vortex","Nightfall","Lemon Drop","Sea Glass","Black Pearl","Firestorm","Blue Comet","Rose Quartz","Solar Flare","Ironclad","Emerald Crown","Ghost","Thunderbolt","Obsidian","Aurora","Gold Rush","Celestial","Hall of Fame"];
 const ballColors=["#207a8e","#f6ad39","#188f65","#f03454","#95dcff","#b66837","#9b55da","#242662","#eed951","#52c7bc","#343a43","#fc5521","#3175cf","#f1a0b8","#e7bc41","#7b91a6","#14976f","#e2e9f4","#6858f4","#323039","#49d5aa","#e7bd51","#7474dd","#eece84"];
 const balls=ballNames.map((name,i)=>{const pattern=i===0?[6.5,1,1]:[5.8+(i%6)*.26,.82+((i*3)%7)*.06,1.10-((i*5)%8)*.025];return {name,color:ballColors[i],mass:pattern[0],hook:pattern[1],control:pattern[2],unlock:i}});
 const alleys=[
 {name:"Classic Lanes",condition:"MAPLE / HOUSE",unlock:0,hook:1,drag:1,wall:0x324847,trim:0x245152,rail:0x7b5035,ceiling:0x273436,gold:0xcaa16b,light:0xffdab0,ambient:0xffecd6,background:0x253639},
 {name:"Neon Nights",condition:"SLICK / BLACKLIGHT",unlock:3,hook:.80,drag:.84,wall:0x191735,trim:0x512e83,rail:0x7845a6,ceiling:0x131127,gold:0x35dfff,light:0xa4a0ff,ambient:0xcb9bff,background:0x19152e},
 {name:"Tokyo Strike",condition:"DRY / ARCADE",unlock:6,hook:1.18,drag:1.13,wall:0x28394d,trim:0xbd354c,rail:0x642f40,ceiling:0x253041,gold:0xeca9a8,light:0xffd1b4,ambient:0xffc4cf,background:0x29394b},
 {name:"The Monarch",condition:"BALANCED / POLISHED",unlock:9,hook:1.02,drag:.93,wall:0x27322e,trim:0x2e4c40,rail:0x705438,ceiling:0x242f2b,gold:0xe5bd69,light:0xffdf9e,ambient:0xffedce,background:0x23332b},
 {name:"Outpost 09",condition:"LONG OIL / STATION",unlock:12,hook:.90,drag:.80,wall:0x30445b,trim:0x3e6b84,rail:0x546d82,ceiling:0x243141,gold:0x73e6f3,light:0xc7f2ff,ambient:0x9ccaff,background:0x1c2b43},
 {name:"Midnight Bowl",condition:"DRY / VINTAGE",unlock:15,hook:1.12,drag:1.08,wall:0x5b3b3d,trim:0x327b78,rail:0x795340,ceiling:0x463739,gold:0xfa9b70,light:0xffd3a0,ambient:0xffd5b8,background:0x4b3439}
 ];
 const pins=[["Classic","fff5dc","a33a34",0],["Midnight","252b39","ecb55b",2],["Royal","f5dfad","b38a38",4],["Ice","9ddfff","375d9e",6],["Neon","c3ff72","893bdb",8],["Cherry","ffb4ba","a62845",10],["Chrome","ccd4da","56636f",12],["Cosmic","7164d2","8cf4ff",15]].map(([name,body,stripe,unlock])=>({name,body:"#"+body,stripe:"#"+stripe,unlock}));
 const trails=[["None","",0],["Amber","#ffc96b",1],["Aqua","#4be6e5",3],["Rose","#ff70a4",5],["Lime","#b2ff73",7],["Violet","#aa88ff",9],["Ice","#bdeaff",11],["Ember","#ff6345",13],["Gold","#ffe29f",16],["Prism","#faf0ff",19]].map(([name,color,unlock])=>({name,color,unlock}));
 const shop={ball:balls,alley:alleys,pin:pins,trail:trails};
 const achievements=[
 ["first","First Game","games",1],["five","Regular","games",5],["ten","League Night","games",10],["twenty","Dedicated","games",20],["fifty","Lane Veteran","games",50],
 ["strike1","First Strike","strikes",1],["strike10","Strike Zone","strikes",10],["strike30","Pin Crusher","strikes",30],["strike75","Heavy Hitter","strikes",75],["strike150","Strike Machine","strikes",150],
 ["spare1","Clean Up","spares",1],["spare10","Spare Change","spares",10],["spare30","Spare Specialist","spares",30],
 ["score100","Triple Digits","best",100],["score150","On a Roll","best",150],["score200","Double Century","best",200],["score250","Almost Perfect","best",250],["score275","Elite Bowler","best",275],
 ["perfect1","Perfect Game","perfects",1],["perfect3","Three Crowns","perfects",3],["perfect5","Hall of Fame","perfects",5],["perfect10","Immortal","perfects",10],
 ["rookie","Rookie Rival","rookieWins",1],["pro","Pro Challenger","proWins",1],["master","Master Tamer","masterWins",1],["master5","Master Class","masterWins",5],["local","House Champion","localWins",1],["win10","Champion Streak","wins",10],["cpu3","Across the Divisions","divisions",3],["turkey","Gobble Gobble","streak",3]
 ].map(([id,name,metric,target])=>({id,name,metric,target}));
 function freshShop(){return {ball:0,alley:0,pin:0,trail:0,matchStrikes:0,matchSpares:0,streak:0}}
 function metrics(s){const c=s.career||freshCareer(),rows=Object.values(c),solo=s.history||[],last=s.game?.frames||[],q=s.shop||freshShop();let streak=q.streak;for(const f of [...solo.map(h=>h.frames||[]),last]){let n=0;for(const v of f.flat()){n=v===10?n+1:0;streak=Math.max(streak,n)}}return {games:Math.max(s.games||0,c.solo.games)+rows.slice(1).reduce((n,r)=>n+r.games,0),strikes:(s.strikes||0)+q.matchStrikes,spares:(s.spares||0)+q.matchSpares,best:Math.max(s.best||0,...rows.map(r=>r.best)),perfects:rows.reduce((n,r)=>n+r.perfects,0),rookieWins:c.rookie.wins,proWins:c.pro.wins,masterWins:c.master.wins,localWins:c.local.wins,wins:rows.reduce((n,r)=>n+r.wins,0),divisions:[c.rookie,c.pro,c.master].filter(r=>r.wins>0).length,streak}}
 function earned(s){let m=metrics(s);return achievements.filter(a=>m[a.metric]>=a.target)}
 function unlocked(s,kind,index){const item=shop[kind]?.[index];return !!item&&(kind==="ball"&&index===23?metrics(s).perfects>=5:earned(s).length>=item.unlock)}
 function equip(s,kind,index){migrate(s);if(!Number.isInteger(index)||!unlocked(s,kind,index))return false;s.shop[kind]=index;return true}
 function loadout(s,cpu=false){let q=s.shop||freshShop();return {ball:balls[cpu?0:q.ball]||balls[0],alley:alleys[q.alley]||alleys[0],pin:pins[q.pin]||pins[0],trail:trails[cpu?0:q.trail]||trails[0]}}
 function noteRoll(s,g,r,match){if(!s.shop)s.shop=freshShop();if(match){if(r.strike)s.shop.matchStrikes++;if(r.spare)s.shop.matchSpares++}let n=0,f=g.frames.flat();for(let i=f.length-1;i>=0&&f[i]===10;i--)n++;s.shop.streak=Math.max(s.shop.streak,n)}
 function initial(){return {version:1,best:0,games:0,strikes:0,spares:0,history:[],game:freshGame(),settings:{sound:true},mode:"solo",match:null,career:freshCareer(),matchHistory:[],shop:freshShop()}}
 function migrate(s){if(!s.career){s.career=freshCareer();for(const h of s.history||[])if(Number.isInteger(h.score)&&h.score>=0&&h.score<=300)addStats(s.career.solo,h.score);s.career.solo.best=s.best||0}if(!s.mode)s.mode="solo";if(!("match" in s))s.match=null;if(!Array.isArray(s.matchHistory))s.matchHistory=[];if(!s.shop){s.shop=freshShop();let p=s.match?.players?.[0];if(p){s.shop.matchStrikes=p.strikes||0;s.shop.matchSpares=p.spares||0;noteRoll(s,p.game,{strike:false,spare:false},false)}}return s}
 function addStats(r,score,outcome){r.games++;r.total+=score;r.best=Math.max(r.best,score);if(score===300)r.perfects++;if(outcome)r[outcome]++}
 function makePlayer(name,kind,level=null){return {name,kind,level,best:0,games:0,strikes:0,spares:0,history:[],game:freshGame()}}
 function startMatch(s,kind,option){migrate(s);if(kind==="cpu"&&!profiles[option]||kind==="local"&&![2,3,4].includes(option)||!["cpu","local"].includes(kind))throw Error("Invalid match");
  const players=kind==="cpu"?[makePlayer("YOU","human"),makePlayer(profiles[option].name.toUpperCase(),"cpu",option)]:Array.from({length:option},(_,i)=>makePlayer("PLAYER "+(i+1),"human"));
  s.match={kind,level:kind==="cpu"?option:null,players,turn:0,done:false};s.mode="match";return s.match
 }
 function activeGame(s){return s.mode==="match"&&s.match?s.match.players[s.match.turn].game:s.game}
 function activePlayer(s){return s.mode==="match"&&s.match?s.match.players[s.match.turn]:null}
 function results(m){return m.players.map((p,i)=>({i,name:p.name,score:analyze(p.game.frames).total,kind:p.kind})).sort((a,b)=>b.score-a.score||a.i-b.i)}
 function completeMatch(s){const m=s.match;if(m.done)return;m.done=true;const order=results(m),first=order.find(p=>p.i===0),top=order[0].score,tie=order.filter(p=>p.score===top).length>1;const outcome=first.score<top?"losses":tie?"ties":"wins",key=m.kind==="cpu"?m.level:"local";addStats(s.career[key],first.score,outcome);s.matchHistory.unshift({kind:m.kind,level:m.level,result:outcome,scores:order.map(p=>({name:p.name,score:p.score})),date:new Date().toISOString()});s.matchHistory=s.matchHistory.slice(0,20)}
 function playRoll(s,knocked,remaining){if(s.mode!=="match"){let r=recordRoll(s,knocked,remaining);noteRoll(s,s.game,r,false);return {...r,turnChanged:false,matchDone:false}};const m=s.match;if(!m||m.done)throw Error("Match complete");const i=m.turn,p=m.players[i],before=situation(p.game),r=recordRoll(p,knocked,remaining),after=situation(p.game);if(i===0)noteRoll(s,p.game,r,true);if(m.players.every(p=>situation(p.game).done)){completeMatch(s);return {...r,turnChanged:false,matchDone:true}}if(after.done||after.frame!==before.frame){for(let off=1;off<=m.players.length;off++){let j=(i+off)%m.players.length;if(!situation(m.players[j].game).done){m.turn=j;break}}}return {...r,turnChanged:m.turn!==i,matchDone:false}}
 // The CPU aims at the pocket or a standing pin/cluster, with skill-based release error.
 // No lookahead into physics results and no assigned pin counts.
 function cpuShot(p,random=Math.random){const q=profiles[p.level];if(!q||!p.game.rack.length)throw Error("No CPU shot");const pins=p.game.rack,side=random()<.5?-1:1;let x=side*.075,z=PIN_Z;if(pins.length<10){const sorted=pins.slice().sort((a,b)=>a.z-b.z||Math.abs(a.x)-Math.abs(b.x));const lead=sorted[0],close=sorted.filter(p=>Math.abs(p.x-lead.x)<.20);x=close.reduce((n,p)=>n+p.x,0)/close.length;z=lead.z}let power=clamp(q.power+(random()-.5)*2*q.spread,.25,1);const placement=clamp(x*.65+side*.08,-.36,.36),miss=(random()+random()-1)*q.error*(pins.length<10?.85:1);return {placement,angle:clamp(Math.atan2(x-placement+miss,z),-.09,.09),power,spin:0}}
 
 function analyze(frames){
  const flat=frames.flat(),scores=[],symbols=[],total=0;let k=0,sum=0;
  for(let i=0;i<10;i++){const f=frames[i]||[],a=f[0],b=f[1];let n=null;
   if(i===9){if(f.length>=2&&((a!==10&&a+b<10)||f.length===3))n=f.reduce((s,x)=>s+x,0)}
   else if(a===10){if(flat.length>=k+3)n=10+flat[k+1]+flat[k+2]}
   else if(f.length===2){if(a+b===10){if(flat.length>=k+3)n=10+flat[k+2]}else n=a+b}
   if(n!==null){sum+=n;scores.push(sum)}else scores.push(null);
   symbols.push(f.map((v,j)=>v===10?'X':j>0&&f[j-1]!==10&&f[j-1]+v===10&&(i<9||j===1||f[0]===10)?'/':v===0?'–':String(v)));
   k+=f.length;
  }
  return {scores,symbols,total:sum}
 }
 function frameComplete(f,i){return i<9?(f[0]===10||f.length===2):(f.length>=2&&((f[0]!==10&&f[0]+f[1]<10)||f.length===3))}
 function situation(game){for(let i=0;i<10;i++){let f=game.frames[i]||[];if(!frameComplete(f,i))return {frame:i+1,ball:f.length+1,done:false}}return {frame:10,ball:3,done:true}}
 function capacity(game){let s=situation(game);if(s.done)return 0;let f=game.frames[s.frame-1]||[];if(!f.length)return 10;if(s.frame<10)return 10-f[0];if(f.length===1)return f[0]===10?10:10-f[0];return f[0]!==10||f[1]===10?10:10-f[1]}
 function recordRoll(state,knocked,remaining){
  let g=state.game,s=situation(g),cap=capacity(g);if(s.done||!Number.isInteger(knocked)||knocked<0||knocked>cap)throw Error("Invalid roll");
  const i=s.frame-1,f=g.frames[i]||(g.frames[i]=[]);f.push(knocked);
  const next=situation(g),spare=s.ball===2&&f[0]!==10&&f[0]+f[1]===10,strike=knocked===10;
  if(strike)state.strikes++;if(spare)state.spares++;
  if(next.done){let score=analyze(g.frames).total;state.games++;state.best=Math.max(state.best,score);state.history.unshift({score,date:new Date().toISOString(),frames:g.frames.map(f=>f.slice())});state.history=state.history.slice(0,20);if(state.career)addStats(state.career.solo,score);g.rack=[]}
  else if(capacity(g)===10)g.rack=rack.map(p=>({...p}));
  else {if(!Array.isArray(remaining)||remaining.length!==capacity(g))throw Error("Pin count mismatch");g.rack=remaining.map(p=>({id:p.id,x:p.x,z:p.z}))}
  return {strike,spare,done:next.done,score:analyze(g.frames).total}
 }
 function reset(state){state.game=freshGame()}
 function validBase(s){
  if(!s||!["best","games","strikes","spares"].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)||s.best>300||!Array.isArray(s.history)||s.history.length>20||!s.game||!Array.isArray(s.game.frames)||s.game.frames.length>10||!Array.isArray(s.game.rack))return false;
  const f=s.game.frames,tmp={frames:[],rack:[]};for(let i=0;i<f.length;i++){if(!Array.isArray(f[i])||!f[i].length||f[i].length>3)return false;for(const n of f[i]){let t=situation(tmp);if(t.done||t.frame!==i+1||!Number.isInteger(n)||n<0||n>capacity(tmp))return false;(tmp.frames[i]||(tmp.frames[i]=[])).push(n)}}
  return s.game.rack.length===capacity(s.game)&&new Set(s.game.rack.map(p=>p.id)).size===s.game.rack.length&&s.game.rack.every(p=>Number.isInteger(p.id)&&p.id>=1&&p.id<=10&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<.65&&p.z>=17.5&&p.z<19.55);
 }
 function valid(s){
  if(!s||s.version!==1||!s.settings||typeof s.settings.sound!=="boolean"||!validBase(s))return false;
  if(s.mode!==undefined&&!["solo","match"].includes(s.mode)||s.mode==="match"&&!s.match)return false;
  if(s.career!==undefined){if(!s.career||!Object.keys(freshCareer()).every(k=>{const r=s.career[k];return r&&Object.keys(newStats()).every(n=>Number.isSafeInteger(r[n])&&r[n]>=0)&&r.best<=300&&r.total<=300*r.games&&r.perfects<=r.games&&r.wins+r.losses+r.ties<=r.games}))return false}
  if(s.matchHistory!==undefined&&(!Array.isArray(s.matchHistory)||s.matchHistory.length>20))return false;
  if(s.shop!==undefined){const q=s.shop;if(!q||!["matchStrikes","matchSpares","streak"].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0)||!Object.keys(shop).every(k=>Number.isInteger(q[k])&&q[k]>=0&&q[k]<shop[k].length))return false}
  const m=s.match;if(m!=null){if(!["cpu","local"].includes(m.kind)||!Array.isArray(m.players)||m.players.length<2||m.players.length>4||!Number.isInteger(m.turn)||m.turn<0||m.turn>=m.players.length||typeof m.done!=="boolean")return false;
   if(m.kind==="cpu"&&(m.players.length!==2||!profiles[m.level])||m.kind==="local"&&m.level!==null)return false;
   if(!m.players.every((p,i)=>validBase(p)&&p.kind===(m.kind==="cpu"&&i===1?"cpu":"human")&&p.name===(m.kind==="local"?"PLAYER "+(i+1):i===0?"YOU":profiles[m.level].name.toUpperCase())&&p.level===(p.kind==="cpu"?m.level:null)))return false;
   if(m.done!==m.players.every(p=>situation(p.game).done)||!m.done&&situation(m.players[m.turn].game).done)return false;
  }return true
 }
 function body(kind,p,id){return {kind,id,p,v:V(),w:V(),q:Q(),inv:kind==="ball"?1/6.5:1/1.55,ii:kind==="ball"?1/(.4*6.5*BALL_R*BALL_R):1/.026,active:kind==="ball",asleep:0,removed:false,points:[]}}
 function newWorld(pins,placement=0,gear=null){let ball=body("ball",V(clamp(placement,-.4,.4),BALL_R,0),0);ball.active=false;const spec=gear?.ball||balls[0],lane=gear?.alley||alleys[0];ball.inv=1/spec.mass;ball.ii=1/(.4*spec.mass*BALL_R*BALL_R);return {gear:{hook:spec.hook*lane.hook,drag:lane.drag,control:spec.control},pins:pins.map(p=>body("pin",V(p.x,PIN_COM,p.z),p.id)),ball,phase:"ready",time:0,impact:-1,lastHit:0,quiet:0,gutter:false,spin:0,knocked:0,remaining:[],events:[],pocket:false,wallHits:0,ricochetHits:0}}
 function launch(w,angle,power,spin){if(w.phase!=="ready")return false;let s=4.8+clamp(power,0,1)*4.8,a=clamp(angle*w.gear.control,-.09,.09);w.ball.v=V(Math.sin(a)*s,0,Math.cos(a)*s);w.ball.w=V(s/BALL_R,0,-w.ball.v.x/BALL_R);w.ball.active=true;w.phase="rolling";w.spin=clamp(spin,-1,1);return true}
 function points(b){if(b.kind==="ball")return [{c:b.p,r:BALL_R}];return shape.map(([y,r])=>({c:add(b.p,rot(b.q,V(0,y,0))),r}))}
 function vel(b,r){return add(b.v,cross(b.w,r))}
 function impulse(b,j,r){b.v=add(b.v,mul(j,b.inv));b.w=add(b.w,mul(cross(r,j),b.ii));b.active=true}
 function denom(b,r,n){return b.inv+b.ii*dot(cross(r,n),cross(r,n))}
 function pair(a,b,n,depth,contact,w){
  let ra=sub(contact,a.p),rb=sub(contact,b.p),relative=sub(vel(b,rb),vel(a,ra)),vn=dot(relative,n);
  if(vn<0){let e=vn<-.5?(a.kind==="ball"||b.kind==="ball"?.34:.32):0,mag=-(1+e)*vn/(denom(a,ra,n)+denom(b,rb,n));let j=mul(n,mag);impulse(a,mul(j,-1),ra);impulse(b,j,rb);
   let t=sub(relative,mul(n,vn)),l=len(t);if(l>.0001){t=mul(t,1/l);let friction=clamp(-l/(denom(a,ra,t)+denom(b,rb,t)),-mag*.14,mag*.14);j=mul(t,friction);impulse(a,mul(j,-1),ra);impulse(b,j,rb)}
   if(mag>.16){a.asleep=b.asleep=0;if(a.kind==="pin"&&b.kind==="pin"&&(a.rebounded||b.rebounded)){w.ricochetHits++;if(a.rebounded)b.rebounded=true;else a.rebounded=true}w.lastHit=w.time;if(w.events.length<10)w.events.push({type:"hit",volume:clamp(mag/3,.12,1)});if(w.impact<0&&(a.kind==="ball"||b.kind==="ball"))w.impact=w.time}
  }
  let c=Math.max(0,depth-.001)*.38/(a.inv+b.inv);a.p=sub(a.p,mul(n,c*a.inv));b.p=add(b.p,mul(n,c*b.inv));
 }
 // Real side kickbacks: impulses at the deepest sphere contact cause both
 // inward linear rebound and rotational deflection. They are not a velocity clamp.
 function kickback(w,b){
  if(b.removed||!b.active)return;
  for(let side of [-1,1]){
   let best=null;for(const p of points(b)){
    if(p.c.z+p.r<KICK_START||p.c.z-p.r>KICK_END||p.c.y-p.r>KICK_HEIGHT)continue;
    let depth=side*p.c.x+p.r-KICK_X;if(depth>0&&(!best||depth>best.depth))best={depth,p};
   }
   if(!best)continue;let n=V(-side,0,0),contact=V(side*KICK_X,best.p.c.y,best.p.c.z),r=sub(contact,b.p),v=vel(b,r),vn=dot(v,n);
   if(vn<0){
    let mag=-(1+(vn<-.3?.72:0))*vn/denom(b,r,n);impulse(b,mul(n,mag),r);
    let tangent=sub(v,mul(n,vn)),speed=len(tangent);if(speed>.00001){let t=mul(tangent,1/speed);impulse(b,mul(t,-Math.min(mag*.11,speed/denom(b,r,t))),r)}
    if(mag>.15){b.asleep=0;b.rebounded=true;w.wallHits++;w.lastHit=w.time;if(w.events.length<10)w.events.push({type:"hit",volume:clamp(mag/4,.1,.85)})}
   }
   // Resolve all penetrating collision spheres, including rotating pin tips.
   b.p.x-=side*Math.max(0,best.depth-.0005);
  }
 }
 function floor(b){
  if(!b.active||b.removed)return;let ps=points(b);for(const p of ps){if(p.c.z>PIT_START)continue;let height=Math.abs(p.c.x)>HALF?-.045:0,depth=height+p.r-p.c.y;if(depth<=0)continue;let n=V(0,1,0),r=sub(V(p.c.x,p.c.y-p.r,p.c.z),b.p),v=vel(b,r),vn=v.y;
   if(vn<0){let j=-(1+(vn<-.8?.18:0))*vn/denom(b,r,n);impulse(b,V(0,j,0),r);let t=V(v.x,0,v.z),l=len(t);if(l>.00001){t=mul(t,1/l);let k=Math.min(j*.22,l/denom(b,r,t));impulse(b,mul(t,-k),r)}}
   b.p.y+=Math.max(0,depth-.001)*.68;
  }
 }
 function contacts(w,a,b){
  if(a.removed||b.removed||(!a.active&&!b.active))return;
  if(Math.abs(a.p.z-b.p.z)>.60||Math.abs(a.p.x-b.p.x)>.60||Math.abs(a.p.y-b.p.y)>.55)return;
  let A=points(a),B=points(b),best=null;for(const p of A)for(const q of B){let vec=sub(q.c,p.c),d=len(vec),depth=p.r+q.r-d;if(depth>0&&(!best||depth>best.depth)){let n=d>.00001?mul(vec,1/d):V(1,0,0);best={n,depth,contact:add(p.c,mul(n,p.r-depth*.5))}}}if(best)pair(a,b,best.n,best.depth,best.contact,w);
 }
 function standing(p){return !p.removed&&rot(p.q,V(0,1,0)).y>.76&&Math.abs(p.p.x)<.58&&p.p.z>17.5&&p.p.z<19.5}
 function settle(w){w.remaining=w.pins.filter(standing).map(p=>({id:p.id,x:clamp(p.p.x,-.57,.57),z:clamp(p.p.z,17.51,19.49)}));w.knocked=w.pins.length-w.remaining.length;w.phase="settled"}
 function step(w,dt){
  if(w.phase!=="rolling")return;w.time+=dt;let b=w.ball;
  if(!b.removed){
   if(!w.gutter&&b.p.z<18.0&&Math.abs(b.p.x)>HALF+.015){w.gutter=true;w.events.push({type:"gutter"});b.p.x=Math.sign(b.p.x)*.66;b.v.x=0}
   if(w.gutter){b.p.x=Math.sign(b.p.x)*.66;b.p.y=.062;b.v.x=0;b.v.y=0}
   else if(b.p.z<PIN_Z-.18){let f=clamp((b.p.z-7)/11,0,1);b.v.x+=w.spin*.70*w.gear.hook*f*f*dt;b.v.z*=Math.exp(-dt*.022*w.gear.drag);b.p.y=BALL_R;b.v.y=0;b.w.x=b.v.z/BALL_R;b.w.z=-b.v.x/BALL_R}
   else b.v.y-=9.81*dt;
   b.p=add(b.p,mul(b.v,dt));advanceQ(b,dt);
   if(!w.gutter&&b.p.y<BALL_R){b.p.y=BALL_R;b.v.y=Math.max(0,b.v.y)}
   if(b.p.z>19.8||b.p.z<-.5||w.time>8){b.removed=true;w.lastHit=Math.max(w.lastHit,w.time)}
  }
  for(const p of w.pins)if(p.active&&!p.removed){p.v.y-=9.81*dt;p.v=mul(p.v,Math.exp(-dt*.26));p.w=mul(p.w,Math.exp(-dt*.62));p.p=add(p.p,mul(p.v,dt));advanceQ(p,dt);if(p.p.z>KICK_END||p.p.y<-.62)p.removed=true}
  for(let iter=0;iter<3;iter++){
   if(!b.removed&&!w.gutter)for(const p of w.pins)contacts(w,b,p);
   for(let i=0;i<w.pins.length;i++){let a=w.pins[i];for(let j=i+1;j<w.pins.length;j++)contacts(w,a,w.pins[j]);floor(a);kickback(w,a)}
  }
  for(const p of w.pins)if(p.active&&!p.removed){if(p.p.z<PIT_START&&p.p.y>=-.04&&len(p.v)<.065&&len(p.w)<.28){p.asleep+=dt;if(p.asleep>.85){p.active=false;p.v=V();p.w=V()}}else p.asleep=0}
  if(b.removed&&w.time-w.lastHit>.85){let active=w.pins.some(p=>p.active&&!p.removed&&(len(p.v)>.075||len(p.w)>.32||p.p.z>=PIT_START));w.quiet=active?0:w.quiet+dt;if(w.quiet>.75||w.time>16)settle(w)}
 }
 return {initial,migrate,profiles,shop,achievements,metrics,earned,unlocked,equip,loadout,startMatch,activeGame,activePlayer,results,playRoll,cpuShot,valid,analyze,situation,capacity,recordRoll,reset,rack,newWorld,launch,step,standing,PIN_Z,BALL_R,HALF,PIN_COM,KICK_X,KICK_START,KICK_END,KICK_HEIGHT,PIT_START}
}
