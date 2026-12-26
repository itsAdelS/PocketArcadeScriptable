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
 function initial(){return {version:1,best:0,games:0,strikes:0,spares:0,history:[],game:freshGame(),settings:{sound:true},mode:"solo",match:null,career:freshCareer(),matchHistory:[]}}
 function migrate(s){if(!s.career){s.career=freshCareer();for(const h of s.history||[])if(Number.isInteger(h.score)&&h.score>=0&&h.score<=300)addStats(s.career.solo,h.score);s.career.solo.best=s.best||0}if(!s.mode)s.mode="solo";if(!("match" in s))s.match=null;if(!Array.isArray(s.matchHistory))s.matchHistory=[];return s}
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
 function playRoll(s,knocked,remaining){if(s.mode!=="match")return {...recordRoll(s,knocked,remaining),turnChanged:false,matchDone:false};const m=s.match;if(!m||m.done)throw Error("Match complete");const i=m.turn,p=m.players[i],before=situation(p.game),r=recordRoll(p,knocked,remaining),after=situation(p.game);if(m.players.every(p=>situation(p.game).done)){completeMatch(s);return {...r,turnChanged:false,matchDone:true}}if(after.done||after.frame!==before.frame){for(let off=1;off<=m.players.length;off++){let j=(i+off)%m.players.length;if(!situation(m.players[j].game).done){m.turn=j;break}}}return {...r,turnChanged:m.turn!==i,matchDone:false}}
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
  const m=s.match;if(m!=null){if(!["cpu","local"].includes(m.kind)||!Array.isArray(m.players)||m.players.length<2||m.players.length>4||!Number.isInteger(m.turn)||m.turn<0||m.turn>=m.players.length||typeof m.done!=="boolean")return false;
   if(m.kind==="cpu"&&(m.players.length!==2||!profiles[m.level])||m.kind==="local"&&m.level!==null)return false;
   if(!m.players.every((p,i)=>validBase(p)&&p.kind===(m.kind==="cpu"&&i===1?"cpu":"human")&&p.name===(m.kind==="local"?"PLAYER "+(i+1):i===0?"YOU":profiles[m.level].name.toUpperCase())&&p.level===(p.kind==="cpu"?m.level:null)))return false;
   if(m.done!==m.players.every(p=>situation(p.game).done)||!m.done&&situation(m.players[m.turn].game).done)return false;
  }return true
 }
 function body(kind,p,id){return {kind,id,p,v:V(),w:V(),q:Q(),inv:kind==="ball"?1/6.5:1/1.55,ii:kind==="ball"?1/(.4*6.5*BALL_R*BALL_R):1/.026,active:kind==="ball",asleep:0,removed:false,points:[]}}
 function newWorld(pins,placement=0){let ball=body("ball",V(clamp(placement,-.4,.4),BALL_R,0),0);ball.active=false;return {pins:pins.map(p=>body("pin",V(p.x,PIN_COM,p.z),p.id)),ball,phase:"ready",time:0,impact:-1,lastHit:0,quiet:0,gutter:false,spin:0,knocked:0,remaining:[],events:[],pocket:false,wallHits:0,ricochetHits:0}}
 function launch(w,angle,power,spin){if(w.phase!=="ready")return false;let s=4.8+clamp(power,0,1)*4.8,a=clamp(angle,-.09,.09);w.ball.v=V(Math.sin(a)*s,0,Math.cos(a)*s);w.ball.w=V(s/BALL_R,0,-w.ball.v.x/BALL_R);w.ball.active=true;w.phase="rolling";w.spin=clamp(spin,-1,1);return true}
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
   else if(b.p.z<PIN_Z-.18){let f=clamp((b.p.z-7)/11,0,1);b.v.x+=w.spin*.70*f*f*dt;b.v.z*=Math.exp(-dt*.022);b.p.y=BALL_R;b.v.y=0;b.w.x=b.v.z/BALL_R;b.w.z=-b.v.x/BALL_R}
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
 return {initial,migrate,profiles,startMatch,activeGame,activePlayer,results,playRoll,cpuShot,valid,analyze,situation,capacity,recordRoll,reset,rack,newWorld,launch,step,standing,PIN_Z,BALL_R,HALF,PIN_COM,KICK_X,KICK_START,KICK_END,KICK_HEIGHT,PIT_START}
}
