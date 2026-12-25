function Rumble(){
 const bots=[
 {name:'RIVET',tag:'Scrapyard rookie',body:'#c77c3d',light:'#ffd28b',dark:'#714322',hp:110,tell:1.05,rest:1.15,damage:10,pattern:['left','right','jab','left','jab']},
 {name:'COIL',tag:'Voltage specialist',body:'#448e9c',light:'#a7f6e2',dark:'#234c5b',hp:155,tell:.88,rest:1,damage:13,pattern:['jab','right','pulse','left','jab','pulse']},
 {name:'BULWARK',tag:'Foundry heavyweight',body:'#798270',light:'#c8d4a9',dark:'#414b43',hp:220,tell:1.1,rest:.94,damage:19,pattern:['slam','left','right','slam','jab']},
 {name:'VIPER-9',tag:'Precision prototype',body:'#9d537f',light:'#ffc0ec',dark:'#582c57',hp:200,tell:.66,rest:.85,damage:17,pattern:['right','jab','left','pulse','right','slam']},
 {name:'CROWN ZERO',tag:'Circuit champion',body:'#b7a15a',light:'#fff0ae',dark:'#665736',hp:280,tell:.72,rest:.78,damage:22,pattern:['jab','slam','right','pulse','left','jab','slam']}
 ];
 const moves={left:{label:'SWEEP →',hint:'Dodge right or guard',safe:['right']},right:{label:'← SWEEP',hint:'Dodge left or guard',safe:['left']},jab:{label:'PISTON JAB',hint:'Dodge either way or guard',safe:['left','right']},slam:{label:'CRUSHER',hint:'Dodge either way — breaks guard',safe:['left','right']},pulse:{label:'ARC PULSE',hint:'Guard to ground the charge',safe:['guard']}};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function fresh(){return {unlocked:0,wins:0,bouts:0,best:[null,null,null,null,null]}}
 function valid(s){return !!s&&Number.isInteger(s.unlocked)&&s.unlocked>=0&&s.unlocked<bots.length&&Number.isSafeInteger(s.wins)&&s.wins>=0&&Number.isSafeInteger(s.bouts)&&s.bouts>=s.wins&&Array.isArray(s.best)&&s.best.length===bots.length&&s.best.every(x=>x===null||(Number.isFinite(x)&&x>0&&x<=90))}
 function start(i){if(!Number.isInteger(i)||!bots[i])throw Error('Unknown challenger');return {i,hp:100,enemy:bots[i].hp,energy:100,charge:0,time:90,phase:'idle',left:1.4,serial:0,move:'jab',pose:'idle',poseTime:0,cd:0,chain:0,hits:0,flash:0,impact:0,msg:'READY',msgTime:1.3,recorded:false}}
 function say(r,msg){r.msg=msg;r.msgTime=.95}
 function finish(r,win){r.phase=win?'won':'lost';r.left=0;r.pose='idle';say(r,win?'HEAD RELEASE!':'SYSTEM OFFLINE')}
 function act(r,a){if(!r||['won','lost'].includes(r.phase))return false;
 if(['left','right','guard'].includes(a)){if(r.cd>0||r.energy<8)return false;r.pose=a;r.poseTime=a==='guard'?.58:.48;r.cd=.17;r.energy-=a==='guard'?8:12;return true}
 if(!['punchL','punchR','burst'].includes(a)||r.cd>0)return false;
 let burst=a==='burst';if(burst&&r.charge<100)return false;let cost=burst?18:13;if(r.energy<cost)return false;
 r.energy-=cost;r.cd=burst?.55:.30;r.pose=a;r.poseTime=.25;
 if(r.phase==='open'){let damage=burst?30:8+r.chain*2;r.enemy=clamp(r.enemy-damage,0,bots[r.i].hp);r.hits++;r.chain=Math.min(5,r.chain+1);r.impact=.20;if(!burst)r.charge=clamp(r.charge+10,0,100);else r.charge=0;say(r,burst?'OVERDRIVE!':'COUNTER +'+damage);if(r.enemy<=0)finish(r,true)}
 else{r.chain=0;if(burst)r.charge=0;say(r,'ARMOR BLOCKED')}
 return true}
 function step(r,dt){if(!r||['won','lost'].includes(r.phase))return;dt=clamp(dt,0,.1);r.time=Math.max(0,r.time-dt);if(!r.time){finish(r,false);return}
 r.cd=Math.max(0,r.cd-dt);r.poseTime=Math.max(0,r.poseTime-dt);if(!r.poseTime)r.pose='idle';r.flash=Math.max(0,r.flash-dt);r.impact=Math.max(0,r.impact-dt);r.msgTime=Math.max(0,r.msgTime-dt);r.energy=clamp(r.energy+dt*(r.pose==='idle'?27:11),0,100);r.left-=dt;if(r.left>0)return;
 const b=bots[r.i];if(r.phase==='idle'){r.move=b.pattern[r.serial++%b.pattern.length];r.phase='tell';r.left=b.tell+(r.move==='slam'?.18:0);r.chain=0}
 else if(r.phase==='tell'){let safe=moves[r.move].safe.includes(r.pose),guard=r.pose==='guard'&&!['slam','pulse'].includes(r.move);if(safe||guard){if(guard){r.hp=Math.max(0,r.hp-Math.ceil(b.damage*.2));say(r,'GLANCING BLOCK')}else{say(r,'PERFECT DEFENSE');r.charge=clamp(r.charge+15,0,100)}r.phase='open';r.left=b.rest+(safe?.24:0)}else{r.hp=clamp(r.hp-b.damage,0,100);r.flash=.28;r.phase='open';r.left=b.rest*.55;say(r,'CORE HIT −'+b.damage)} if(r.hp<=0)finish(r,false)}
 else if(r.phase==='open'){r.phase='idle';r.left=.60+(.12*(r.serial%3));r.chain=0}
 }
 function record(s,r){if(!['won','lost'].includes(r.phase)||r.recorded)return false;r.recorded=true;s.bouts++;if(r.phase==='won'){s.wins++;s.unlocked=Math.max(s.unlocked,Math.min(bots.length-1,r.i+1));let t=Math.max(.01,90-r.time);if(s.best[r.i]===null||t<s.best[r.i])s.best[r.i]=t}return true}
 return {bots,moves,fresh,valid,start,act,step,record}
}
