const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/preview.html','utf8'),engine=fs.readFileSync(__dirname+'/engine.js','utf8'),E=new Function(engine+';return Solitaire()')();
function launch(profile){
 const els={},handlers={};let panelMarkup='';
 function el(id){return els[id]??(els[id]={style:{},classList:{toggle(){},add(){}},dataset:{},clientWidth:360,hidden:id==='overlay',textContent:'',addEventListener(k,f){handlers[id+':'+k]=f},querySelectorAll(sel){let k=sel.slice(6,-1);return Array.from(panelMarkup.matchAll(new RegExp('data-'+k+'="([^"]+)"','g')),m=>{let e=el('choice-'+k+'-'+m[1]);e.dataset={[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]:m[1]};return e})},set innerHTML(v){this.markup=v;if(id==='panel')panelMarkup=v},get innerHTML(){return this.markup||''},setPointerCapture(){}})}
 let ctx={document:{getElementById:el,body:{dataset:{}},hidden:false},window:{addEventListener(){}},setInterval(){},Date,Math,JSON};vm.createContext(ctx);
 for(const m of html.replace('Solitaire().profile()',JSON.stringify(profile)).matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
 function tap(k,i){let zone={dataset:{k,i:String(i)}};let target={closest:q=>q==='[data-k]'?zone:null};let e={button:0,pointerId:1,clientX:0,clientY:0,target};handlers['table:pointerdown'](e);handlers['table:pointerup'](e)}
 return {el,tap,state:()=>JSON.parse(ctx.window.getSave()),boot:ctx.window.__solitaireBoot}
}
for(const seed of [0,2]){
 let p=E.profile();p.active='clockwork';p.games.clockwork=E.deal('clockwork',seed);p.games.klondike1=E.deal('klondike1',9);E.draw(p.games.klondike1);let old=JSON.stringify(p.games.klondike1),ui=launch(p);assert.equal(ui.boot,'ready');assert.equal((ui.el('top').innerHTML.match(/data-k="clock"/g)||[]).length,13);let g=()=>ui.state().games.clockwork;
 ui.tap('clock',0);assert.equal(g().clock.held,null);ui.tap('clock',12);assert(g().clock.held);assert.equal(g().moves,0);let c=g().clock.held;ui.tap('clock',(c.r)%13);assert.equal(g().clock.held.id,c.id);ui.el('hint').onclick();assert.match(ui.el('msg').textContent,/highlighted hour/);ui.tap('clock',c.r-1);assert.equal(g().moves,1);ui.el('undo').onclick();assert.equal(g().moves,0);assert.equal(g().clock.held.id,c.id);
 // Resume while holding a card and switch away/back before completing.
 ui=launch(ui.state());assert.equal(g().clock.held.id,c.id);ui.el('menu').onclick();ui.el('choice-mode-klondike1').onclick();assert.equal(JSON.stringify(ui.state().games.klondike1),old);ui.el('menu').onclick();ui.el('choice-mode-clockwork').onclick();assert.equal(g().clock.held.id,c.id);
 while(!E.finished(g())){let a=g();if(a.clock.held)ui.tap('clock',a.clock.held.r-1);else ui.tap('clock',a.clock.next)}
 assert.equal(g().won,seed===2);assert.equal(g().lost,seed===0);assert.equal(ui.el('undo').disabled,true);assert.equal(ui.el('hint').disabled,true);assert.equal(ui.state().stats.clockwork?.wins||0,seed===2?1:0);assert.match(ui.el('top').innerHTML,seed===2?/CLOCK COMPLETE/:/FOURTH KING/);assert(E.validProfile(ui.state()));
 ui.el('new').onclick();assert.equal(g().moves,0);assert(!E.finished(g()));
}
console.log('PASS simulated WebView Clockwork touch paths: incorrect taps, hint, undo, held-card resume, switching, terminal loss and win, records, new game.');
