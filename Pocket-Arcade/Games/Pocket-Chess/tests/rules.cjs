const assert=require('node:assert/strict'),{Chess,createPocketChess,choosePocketMove}=require('../rules-ready.cjs'),E=createPocketChess();
let g=new Chess();assert.deepEqual([g.perft(1),g.perft(2),g.perft(3)],[20,400,8902]);console.log('PASS orthodox opening perft');
function seq(g,list){for(let m of list)assert(g.move(m),m)}
seq(g,['f3','e5','g4','Qh4#']);assert(g.in_checkmate());
g=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert(g.move('O-O'));assert.equal(g.get('f1').type,'r');assert(g.move('O-O-O'));assert.equal(g.get('d8').type,'r');
g=new Chess();seq(g,['e4','a6','e5','d5','exd6']);assert.equal(g.get('d5'),null);assert.equal(g.get('d6').type,'p');
g=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');assert(g.move({from:'a7',to:'a8',promotion:'n'}));assert.equal(g.get('a8').type,'n');
g=new Chess('7k/5Q2/7K/8/8/8/8/8 b - - 0 1');assert(g.in_stalemate());
g=new Chess();seq(g,['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8']);assert(g.in_threefold_repetition());
console.log('PASS mate, castling, en passant, underpromotion, stalemate, repetition');
let s=E.initial(),m=s.match=E.newMatch('speed',1,'w',180,2);g=E.restore(m);assert.equal(E.tick(m,g,10),false);assert.equal(m.clock.w,170);assert(E.play(m,g,{from:'e2',to:'e4'}));assert.equal(m.clock.w,172);assert.equal(g.turn(),'b');assert(E.tick(m,g,180));assert.equal(m.result.winner,'w');assert(E.award(s)>0);assert.equal(E.award(s),0);assert.equal(E.restore(m).fen(),g.fen());assert(E.validState(s));console.log('PASS clocks, increment, timeout, idempotent awards, checkpoint replay');
s=E.initial();s.match=E.newMatch('practice');g=E.restore(s.match);assert(E.play(s.match,g,{from:'e2',to:'e4'}));assert(E.undo(s.match,g));assert.equal(g.fen(),E.START);
s.credits=300;assert(E.buy(s,'set','glass'));assert.equal(s.credits,200);assert(E.buy(s,'set','glass'));assert.equal(s.credits,200);assert(!E.buy(s,'board','gold'));console.log('PASS practice undo and cosmetic economy');
for(const [name,fen] of E.puzzles){g=new Chess(fen);assert(g.moves().some(m=>m.includes('#')),name)}console.log('PASS all four daily puzzle layouts have legal mate-in-one');
for(let level=0;level<4;level++){g=new Chess();let move=choosePocketMove(g.fen(),level,250,()=>.5);assert(g.move(move),'CPU must return legal move');console.log('PASS CPU',level,'depth',move.depth)}
g=new Chess('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');let move=choosePocketMove(g.fen(),3,250);assert(g.move(move));assert(g.in_checkmate());console.log('PASS strongest CPU finds mate in one');
