function createPocketChess(){
 const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 const levels=[{name:'Beginner',rating:'600–900 target',depth:1,ms:80,noise:230},{name:'Intermediate',rating:'1200–1500 target',depth:2,ms:250,noise:65},{name:'Advanced',rating:'1800–2100 target',depth:4,ms:750,noise:12},{name:'Grandmaster',rating:'2500+ aspirational',depth:6,ms:1800,noise:0}];
 const controls=[['Classic',0,0],['Bullet',60,0],['Blitz 3+2',180,2],['Blitz 5+0',300,0],['Rapid 10+5',600,5]];
 const sets=[['wood','Walnut & Maple',0,'#e8c899','#573421'],['glass','Frosted Glass',100,'#cfe8e9','#375966'],['porcelain','Porcelain',150,'#f5f1da','#214b88'],['plastic','Retro Plastic',180,'#ffb447','#276b70'],['ebony','Ebony & Ivory',240,'#fff2ce','#1b1c22'],['metal','Gold & Silver',300,'#d6dce1','#b08937']];
 const boards=[['walnut','Walnut & Maple',0,'#e2c7a0','#79533c','#4c3324'],['marble','Marble',120,'#f3ede0','#41444e','#202229'],['glass','Frosted Glass',150,'#cee3e2','#5c828b','#173340'],['green','Tournament Green',180,'#e4e8c9','#52805c','#2f4c39'],['slate','Slate & Sandstone',220,'#d2b99b','#565c65','#333940'],['violet','Purple & Charcoal',250,'#c6a4d4','#39323f','#24212a'],['neon','Retro Neon',300,'#61bfbb','#38405c','#151b30'],['gold','Gold & Obsidian',350,'#e0b968','#26272c','#17181b']];
 // Original mate-in-one layouts, each validated by the rules engine.
 const puzzles=[['Corner finish','7k/5Q2/6K1/8/8/8/8/8 w - - 0 1'],['Back rank','6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1'],['Quiet queen','k7/2Q5/1K6/8/8/8/8/8 w - - 0 1'],['Rook and king','7k/5K2/8/8/8/8/8/R7 w - - 0 1']];
 const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const puzzleFor=d=>puzzles[Math.abs([...d].reduce((n,c)=>(n*31+c.charCodeAt(0))|0,0))%puzzles.length];
 const initial=()=>({version:1,credits:0,rating:800,stats:{wins:0,losses:0,draws:0,local:0,ladder:0,daily:0},days:[],unlocked:{set:['wood'],board:['walnut']},equipped:{set:'wood',board:'walnut'},prefs:{sound:true,overhead:false,flip:true},match:null});
 const validState=s=>!!(s&&s.version===1&&Number.isFinite(s.credits)&&s.credits>=0&&Number.isFinite(s.rating)&&s.stats&&s.prefs&&Array.isArray(s.days)&&['set','board'].every(k=>Array.isArray(s.unlocked?.[k])&&s.unlocked[k].includes(s.equipped?.[k])&&(k==='set'?sets:boards).some(x=>x[0]===s.equipped[k]))&&(!s.match||validMatch(s.match)));
 function validMatch(m){return !!(m&&['cpu','local','speed','ladder','practice','daily'].includes(m.mode)&&Number.isInteger(m.difficulty)&&m.difficulty>=0&&m.difficulty<4&&['w','b','local'].includes(m.human)&&typeof m.fen==='string'&&Array.isArray(m.moves)&&m.moves.length<=10000&&m.moves.every(x=>/^[a-h][1-8]$/.test(x.from)&&/^[a-h][1-8]$/.test(x.to)&&(!x.promotion||/^[qrbn]$/.test(x.promotion)))&&m.clock&&['w','b'].every(k=>Number.isFinite(m.clock[k])&&m.clock[k]>=0)&&Number.isFinite(m.increment)&&m.increment>=0&&typeof m.timed==='boolean'&&(!m.result||['w','b','draw'].includes(m.result.winner)))}
 function newMatch(mode,difficulty=1,human='w',seconds=0,increment=0,day=dayKey()){
  return {mode,difficulty,human:mode==='local'||mode==='practice'?'local':human,fen:mode==='daily'?puzzleFor(day)[1]:START,moves:[],clock:{w:seconds,b:seconds},increment,timed:seconds>0,day:mode==='daily'?day:null,result:null,awarded:false};
 }
 function restore(m){const g=new Chess();if(!g.load(m.fen))throw Error('Invalid saved starting position.');for(const x of m.moves)if(!g.move(x))throw Error('Invalid saved move.');return g}
 function finish(m,winner,reason){if(!m.result)m.result={winner,reason};return m.result}
 function outcome(m,g){
  if(g.in_checkmate())return finish(m,g.turn()==='w'?'b':'w','Checkmate');
  if(g.in_stalemate())return finish(m,'draw','Stalemate');
  if(g.insufficient_material())return finish(m,'draw','Insufficient material');
  if(g.in_threefold_repetition())return finish(m,'draw','Threefold repetition');
  if(Number(g.fen().split(' ')[4])>=100)return finish(m,'draw','Fifty-move rule');
  if(m.mode==='daily'&&m.moves.length)return finish(m,'b','Not mate in one');
  return null;
 }
 function canMate(g,color){let pieces=g.board().flat().filter(p=>p&&p.color===color).map(p=>p.type);if(pieces.some(p=>['p','q','r'].includes(p)))return true;let minors=pieces.filter(p=>['b','n'].includes(p));let others=g.board().flat().filter(p=>p&&p.color!==color&&p.type!=='k');return minors.length>=2||minors.length===1&&others.length>0}
 function tick(m,g,seconds){if(!m||m.result||!m.timed||seconds<=0)return false;let side=g.turn();m.clock[side]=Math.max(0,m.clock[side]-seconds);if(m.clock[side]<=0){let other=side==='w'?'b':'w';finish(m,canMate(g,other)?other:'draw','Time expired');return true}return false}
 function play(m,g,move){if(m.result)return null;const x=g.move(move);if(!x)return null;m.moves.push({from:x.from,to:x.to,...(x.promotion?{promotion:x.promotion}:{})});if(m.timed)m.clock[x.color]+=m.increment;outcome(m,g);return x}
 function undo(m,g){if(m.mode!=='practice'||!m.moves.length)return false;g.undo();m.moves.pop();m.result=null;m.awarded=false;return true}
 function award(s){const m=s.match;if(!m?.result||m.awarded)return 0;m.awarded=true;if(m.mode==='practice')return 0;let w=m.result.winner,earned=0;
  if(m.mode==='daily'){if(w==='w'&&!s.days.includes(m.day)){s.days.push(m.day);s.days=s.days.slice(-366);s.stats.daily++;earned=40}}
  else if(m.human==='local'){s.stats.local++;earned=10}
  else{let win=w===m.human,draw=w==='draw';if(win)s.stats.wins++;else if(draw)s.stats.draws++;else s.stats.losses++;let target=[800,1350,1850,2300][m.difficulty],expected=1/(1+10**((target-s.rating)/400));s.rating=Math.max(100,Math.round(s.rating+32*((win?1:draw?.5:0)-expected)));earned=win?40+25*m.difficulty:draw?20:5;if(m.mode==='ladder'&&win&&m.difficulty===s.stats.ladder){s.stats.ladder=Math.min(4,s.stats.ladder+1);earned+=30}}
  s.credits+=earned;return earned
 }
 function buy(s,k,id){let a=(k==='set'?sets:boards).find(x=>x[0]===id);if(!a)return false;if(!s.unlocked[k].includes(id)){if(s.credits<a[2])return false;s.credits-=a[2];s.unlocked[k].push(id)}s.equipped[k]=id;return true}
 return {START,levels,controls,sets,boards,puzzles,dayKey,puzzleFor,initial,validState,validMatch,newMatch,restore,finish,outcome,tick,play,undo,award,buy}
}
