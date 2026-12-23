// Touch identifiers are authoritative on iOS. Pointer events are a desktop fallback.
function installSticks(sticks, enabled, win=window, doc=document){
 const touchMode=('ontouchstart' in win)||(win.navigator&&win.navigator.maxTouchPoints>0);
 const states=sticks.map(({el,out})=>({el,out,knob:el.querySelector('.knob'),owner:null,kind:null}));
 function reset(s){
  const old=s.owner,kind=s.kind;
  s.owner=null;s.kind=null;s.out.x=s.out.y=0;s.knob.style.transform='';
  // Clear state before releasing capture, since lostpointercapture may fire synchronously.
  if(kind==='pointer'&&old!==null)try{if(s.el.hasPointerCapture(old))s.el.releasePointerCapture(old)}catch(_){}
 }
 function resetAll(){for(const s of states)reset(s)}
 function update(s,t){
  const b=s.el.getBoundingClientRect();if(!b.width||!b.height){reset(s);return}
  let x=(t.clientX-b.left-b.width/2)/(b.width*.37),y=(t.clientY-b.top-b.height/2)/(b.height*.37);
  if(!Number.isFinite(x)||!Number.isFinite(y)){reset(s);return}
  const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
  s.out.x=x;s.out.y=y;s.knob.style.transform='translate('+x*b.width*.27+'px,'+y*b.height*.27+'px)';
 }
 function ownerAt(target){return states.find(s=>s.el===target||s.el.contains(target))}
 function reconcile(touches){
  const active=new Map(Array.from(touches||[],t=>[t.identifier,t]));
  for(const s of states)if(s.kind==='touch'){
   const t=active.get(s.owner);if(t)update(s,t);else reset(s);
  }
 }
 const opt={capture:true,passive:false};
 doc.addEventListener('touchstart',e=>{
  reconcile(e.touches);
  if(!enabled()){resetAll();return}
  let claimed=false;
  for(const t of Array.from(e.changedTouches||[])){
   const s=ownerAt(t.target);if(!s)continue;
   // A new finger on this stick replaces even a previously missed release.
   reset(s);s.kind='touch';s.owner=t.identifier;update(s,t);claimed=true;
  }
  if(claimed&&e.cancelable)e.preventDefault();
 },opt);
 for(const type of ['touchmove','touchend','touchcancel'])doc.addEventListener(type,e=>{
  const had=states.some(s=>s.kind==='touch');
  if(!enabled()){resetAll();return}
  if(type==='touchcancel'||type==='touchend')for(const t of Array.from(e.changedTouches||[])){
   const s=states.find(s=>s.kind==='touch'&&s.owner===t.identifier);if(s)reset(s);
  }
  reconcile(e.touches);
  if(had&&type==='touchmove'&&e.cancelable)e.preventDefault();
 },opt);
 for(const s of states)s.el.addEventListener('pointerdown',e=>{
  if((touchMode&&e.pointerType==='touch')||!enabled()||(e.pointerType==='mouse'&&e.button!==0))return;
  reset(s);s.kind='pointer';s.owner=e.pointerId;update(s,e);
  // Capture is optional: document-level release listeners still work if it fails.
  try{s.el.setPointerCapture(e.pointerId)}catch(_){}
  if(e.cancelable)e.preventDefault();
 });
 doc.addEventListener('pointermove',e=>{
  const s=states.find(s=>s.kind==='pointer'&&s.owner===e.pointerId);if(!s)return;
  if(!enabled()||(e.pointerType==='mouse'&&e.buttons===0)){reset(s);return}
  update(s,e);
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])doc.addEventListener(type,e=>{
  const s=states.find(s=>s.kind==='pointer'&&s.owner===e.pointerId);if(s)reset(s);
 },true);
 for(const type of ['blur','pagehide','orientationchange'])win.addEventListener(type,resetAll);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)resetAll()});
 doc.addEventListener('contextmenu',e=>{if(ownerAt(e.target)){resetAll();if(e.cancelable)e.preventDefault()}});
 return {reset:resetAll};
}
