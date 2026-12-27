// Experimental shared-WebView runtime. Based on DarthQuintus's folder launcher
// proposal (Issue #6, PR #26), adapted with permission and credit.
// Trusted code host, not a sandbox. Only exact previously approved source enters.
const Seamless=(()=>{
const RETURN='__pa23Return', EXIT='__pa23Exit', LATE='__pa23Late';
const OPEN_MS=1200, POLL_DRAIN=2700, CALLBACK_DRAIN=600;
const TAB=`(function(){
 if(document.getElementById('pa23-shell'))return;
 var shell=document.createElement('div');shell.id='pa23-shell';
 var root=shell.attachShadow?shell.attachShadow({mode:'open'}):shell;
 var css=document.createElement('style');css.textContent=
 ':host{all:initial}button{font:700 13px -apple-system,system-ui,sans-serif;cursor:pointer;color:#f1e7cf;background:#263b3c;border:1px solid #718780;border-radius:8px;padding:12px;touch-action:manipulation}button:disabled{opacity:.6}#tab{position:fixed;left:env(safe-area-inset-left,0px);top:47%;z-index:2147483647;padding:0;width:22px;height:46px;border-radius:0 8px 8px 0;opacity:.82}#veil{position:fixed;inset:0;z-index:2147483647;background:#071417a8;display:grid;place-items:center;padding:18px;box-sizing:border-box}#veil[hidden]{display:none}#panel{width:min(100%,330px);box-sizing:border-box;background:#152829;color:#f1e7cf;border:1px solid #708681;border-radius:16px;padding:16px;font:15px -apple-system,system-ui,sans-serif;display:grid;gap:10px}strong{color:#e8c58b;font-size:17px}p{font-size:12px;color:#bdc9bd;line-height:1.4;margin:0}#leave{background:#e6c183;color:#172324;border-color:#e6c183}';
 var tab=document.createElement('button');tab.id='tab';tab.textContent='‹';tab.setAttribute('aria-label','Pocket Arcade menu');
 var veil=document.createElement('div');veil.id='veil';veil.hidden=true;
 var panel=document.createElement('div');panel.id='panel';
 var title=document.createElement('strong');title.textContent='POCKET ARCADE';
 var hint=document.createElement('p');hint.textContent='Return once your game has saved. Progress since its last checkpoint may be lost.';
 var resume=document.createElement('button');resume.textContent='Continue playing';
 var leave=document.createElement('button');leave.id='leave';leave.textContent='Save & return to library';
 panel.append(title,hint,resume,leave);veil.append(panel);root.append(css,tab,veil);
 // Keep system UI touches from reaching a cartridge's root controls.
 ['pointerdown','pointerup','pointermove','touchstart','touchend','touchmove','mousedown','mouseup','click','keydown'].forEach(function(n){shell.addEventListener(n,function(e){e.stopPropagation()})});
 tab.onclick=function(){veil.hidden=false};resume.onclick=function(){veil.hidden=true};
 leave.onclick=function(){leave.disabled=resume.disabled=true;leave.textContent='Returning…';hint.textContent='Waiting for the cartridge save bridge. If it stalls, use Scriptable’s Done button.';window.__pa23Return=true;if(typeof window.__pa23Exit==='function')window.__pa23Exit()};
 document.documentElement.appendChild(shell)
})()`;
const SUSPEND=`(function(){try{Object.defineProperty(document,'hidden',{get:function(){return true},configurable:true});Object.defineProperty(document,'visibilityState',{get:function(){return 'hidden'},configurable:true})}catch(_){}document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'));return true})()`;
// All requests to a native WebView are serialized. A waiting completion must
// be released from inside the page before another request can be processed.
function bridge(code,token,limit=0){
 return `(function(done){var over=false,timer=null;var key=${JSON.stringify(token)};
 function end(kind,value){if(over)return;over=true;window.__pa23Exit=null;if(timer!==null)clearTimeout(timer);done({key:key,kind:kind,value:value===undefined?null:value})}
 var late=window.__pa23Late||(window.__pa23Late=[]);
 if(late.length){end('value',late.shift());return}
 var completion=function(value){if(over){late.push(value);return}end('value',value)};
 window.__pa23Exit=function(){end('exit',null)};
 if(${limit})timer=setTimeout(function(){end('idle',null)},${limit});
 else if(window.__pa23Return){end('exit',null);return}
 ${code}
 })(completion)`;
}
function trustedCandidate({enabled,state,game,standalone,ready,source,digest,matches}){
 return !!(enabled&&game?.mode==='folder'&&!standalone&&ready&&typeof source==='string'&&source.length>0&&typeof digest==='string'&&matches(state,game,digest));
}
function create({view,source,title,entryPath,fm,NativeTimer,importer,sleep:providedSleep,now=()=>Date.now(),drainMs=POLL_DRAIN,callbackMs=CALLBACK_DRAIN}){
 let active=true,presented=false,loaded=false,primary=false,leaving=false,callbackSeen=false,callbackActive=false,closed=false,unsafe=false,queued=0,tail=Promise.resolve(),resolveEnd,ended=false,reason='',error='';
 const end=new Promise(r=>resolveEnd=r),timers=new Set(),hostTimers=new Set();
 const token='pa23-'+Math.random().toString(36).slice(2)+'-'+Date.now();
 const sleep=providedSleep||((ms)=>new Promise(r=>{let t=NativeTimer.schedule(ms,false,()=>{hostTimers.delete(t);r()});hostTimers.add(t)}));
 const stopGameTimers=()=>{for(const t of timers)try{t.invalidate()}catch(_){}timers.clear()};
 function finish(why){if(ended)return;ended=true;reason=why;active=false;stopGameTimers();resolveEnd(why)}
 function stop(){closed=true;finish('closed')}
 function insist(){if(!active)throw Error('Cartridge session ended')}
 function serial(fn){
  if(!active)return Promise.reject(Error('Cartridge session ended'));
  queued++;let operation=tail.then(()=>{insist();return fn()});tail=operation.catch(()=>{});
  return operation.finally(()=>{queued--})
 }
 const raw=(code,callback=false)=>serial(()=>view.evaluateJavaScript(code,callback));
 async function beginLeave(){
  if(leaving||!active)return;leaving=true;
  await raw(SUSPEND,false)
 }
 async function watch(){
  while(active){
   await sleep(250);if(!active)return;
   if(!presented||!loaded||callbackSeen||callbackActive)continue;
   try{if(!await raw('!!window.__pa23Return',false))continue;
    await beginLeave();
    // Polling cartridges save by their own timers, up to 1.2s between polls.
    // Keep timers alive for two cycles; no universal flush API exists yet.
    await sleep(drainMs);if(!active)return;
    if(callbackSeen)continue;
    // Drain all non-callback evaluations already queued before returning.
    await serial(()=>Promise.resolve());if(!active)return;
    finish('return');
   }catch(e){if(active){error=String(e.message||e);unsafe=queued>0;finish('error')}}
  }
 }
 class GameTimer{
  constructor(){insist();const t=new NativeTimer();timers.add(t);return t}
  static schedule(ms,repeats,fn){insist();const t=NativeTimer.schedule(ms,repeats,()=>{if(!active)return;try{Promise.resolve(fn()).catch(e=>{if(active){error=String(e.message||e);finish('error')}})}catch(e){if(active){error=String(e.message||e);finish('error')}}});timers.add(t);return t}
 }
 class GameView{
  constructor(){insist();if(primary)throw Error('Seamless mode supports one cartridge WebView. Use classic launch for this cartridge.');primary=true}
  async after(){await raw(TAB,false);loaded=true}
  async loadHTML(text,baseURL){await serial(()=>baseURL?view.loadHTML(String(text),baseURL):view.loadHTML(String(text)));await this.after()}
  async loadFile(path){await serial(()=>view.loadFile(path));await this.after()}
  async loadURL(){throw Error('Network WebViews are not supported in seamless mode. Use classic launch.')}
  async loadRequest(){throw Error('Network WebViews are not supported in seamless mode. Use classic launch.')}
  // Native request handlers belong to the lifetime of the real WebView.
  // Never assign null (or a cartridge callback) to the shared native view.
  get shouldAllowRequest(){return undefined}
  set shouldAllowRequest(_fn){throw Error('Custom navigation handlers require classic launch.')}
  async evaluateJavaScript(code,callback=false){
   insist();
   if(!callback)return raw(code,false);
   // The host watcher never enqueues work behind a pending callback. The page
   // UI signals EXIT through the wrapped completion instead.
   if(callbackActive)throw Error('Concurrent cartridge callbacks require classic launch.');
   callbackSeen=true;callbackActive=true;
   try{while(active){
    const packet=await raw(bridge(code,token,leaving?callbackMs:0),true);
    insist();if(!packet||packet.key!==token)throw Error('Invalid shared WebView callback');
    if(packet.kind==='value')return packet.value;
    if(packet.kind==='exit'){await beginLeave();continue}
    if(packet.kind==='idle'&&leaving){finish('return');throw Error('Cartridge returned to library')}
    throw Error('Invalid callback response');
   }}finally{callbackActive=false}
   throw Error('Cartridge session ended')
  }
  async getHTML(){return serial(()=>view.getHTML())}
  async waitForLoad(){return serial(()=>view.waitForLoad())}
  async present(){insist();presented=true;await end}
  static async loadHTML(t,b){const v=new GameView();await v.loadHTML(t,b);return v.present()}
  static async loadFile(p){const v=new GameView();await v.loadFile(p);return v.present()}
 }
 const shim={name:()=>title,complete(){},setWidget(){throw Error('Use the standalone cartridge for widgets.')},setShortcutOutput(){throw Error('Use classic launch for shortcut output.')}};
 const imports=name=>{insist();if(!importer)throw Error('Import unavailable');let n=String(name),base=entryPath.slice(0,entryPath.lastIndexOf('/')),p=fm.joinPath(base,n.replace(/(\.js)?$/,'.js'));return importer(fm.fileExists(p)?p:n)};
 async function run(){
  try{
   const Async=Object.getPrototypeOf(async function(){}).constructor;
   const invoke=new Async('WebView','Script','Timer','module','importModule',source);
   const task=invoke(GameView,shim,GameTimer,{filename:entryPath,exports:{}},imports);
   const settled=Promise.resolve(task).then(()=>{if(active)finish('finished')},e=>{if(active){error=String(e.message||e);finish('error')}});
   watch().catch(e=>{if(active){error=String(e.message||e);finish('error')}});
   await end;
   // The real native sheet may be closed while a callback is still pending.
   // Never reload a page behind an outstanding native request.
   const completed=await Promise.race([settled.then(()=>true),sleep(1500).then(()=>false)]);
   unsafe=unsafe||queued>0||(!completed&&!closed);
   return {reason,error,reusable:!closed&&!unsafe,closed,save:'best-effort'};
  }catch(e){error=String(e.message||e);finish('error');return {reason,error,reusable:!closed&&queued===0,closed,save:'best-effort'}}
  finally{stopGameTimers();for(const t of hostTimers)try{t.invalidate()}catch(_){}hostTimers.clear()}
 }
 return {run,stop,get pending(){return queued}};
}
return {create,bridge,TAB,SUSPEND,trustedCandidate,OPEN_MS,RETURN,EXIT,LATE};
})();
