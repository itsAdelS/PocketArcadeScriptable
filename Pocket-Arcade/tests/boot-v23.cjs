const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../System/v2-page.html','utf8');
const js=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
class El{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.classes=new Set();this.classList={toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};this.hidden=true;this.disabled=false;this.value=''}
 append(...xs){this.children.push(...xs)}replaceChildren(...xs){this.children=xs}setAttribute(){}scrollIntoView(){}
}
const game={script:'cart:bowling',title:'Pocket Bowling',genre:'3D bowling',kind:'game',mode:'folder'};
function page({showBoot=true,reduced=false,blocked=false}={}){
 let timerId=0;const timers=new Map(),events=new Map(),nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));const doc={getElementById:id=>{assert(nodes.has(id),id);return nodes.get(id)},createElement:tag=>new El(tag),addEventListener:(k,fn)=>events.set(k,fn)};
 const data={games:[game],scripts:[],last:game.script,warnings:[],settings:{seamless:true},showBoot};
 const sounds=[];class Audio{constructor(src){assert(src.startsWith('data:audio/mp4;base64,'));this.plays=0;this.pauses=0;this.currentTime=0;sounds.push(this)}play(){assert(nodes.get('bootScreen').classes.has('running'),'animation must start before sound');this.plays++;this.currentTime=1;return blocked?Promise.reject(Error('autoplay denied')):Promise.resolve()}pause(){this.pauses++}}
 const window={};const ctx=vm.createContext({document:doc,window,Audio,matchMedia:()=>({matches:reduced}),setTimeout:(f,ms)=>{const i=++timerId;timers.set(i,{f,ms});return i},clearTimeout:i=>timers.delete(i)});
 vm.runInContext(js.replace('__V2_BOOT__',JSON.stringify(data)),ctx);
 const screen=nodes.get('bootScreen'),resume=nodes.get('resume');
 const runTimer=ms=>{const entry=[...timers].find(([,t])=>t.ms===ms);assert(entry,'expected '+ms+'ms timer');timers.delete(entry[0]);entry[1].f()};
 return {screen,resume,window,ctx,timers,events,data,runTimer,sounds};
}
assert.equal((html.match(/class="boot-part /g)||[]).length,5);assert.equal((html.match(/class="boot-wordmark"/g)||[]).length,1);
for(const cls of ['frame-left','frame-right','ribbon-mid','ribbon-top','ribbon-bottom'])assert(html.includes('running .'+cls));
assert(html.includes('prefers-reduced-motion'));assert(!html.includes('boot-fade'));assert(html.includes('class="boot-screen" __V2_BOOT_COVER__'));const native=fs.readFileSync(__dirname+'/../System/v2-native.js','utf8');assert(native.includes("replace('__V2_BOOT_COVER__',()=>boot?'':'hidden')"));
let p=page();assert.equal(p.screen.hidden,false);assert(!p.screen.classes.has('running'));p.resume.onclick();assert.equal(p.window.takeAction(),'');assert(p.screen.classes.has('running'));assert.equal(p.timers.size,1);assert.equal(p.sounds[0].plays,1);p.window.takeAction();assert.equal(p.sounds[0].plays,1);p.runTimer(2800);assert.equal(p.sounds[0].pauses,1);assert.equal(p.sounds[0].currentTime,0);assert.equal(p.screen.hidden,true);p.resume.onclick();assert.equal(JSON.parse(p.window.takeAction()).script,game.script);
p.window.receive({...p.data,showBoot:false},'seamlessReturn','Returned');assert(p.screen.hidden);assert.equal(p.sounds.length,1);
p=page();p.runTimer(650);assert(p.screen.classes.has('running'));p.screen.onclick();assert(p.screen.hidden);assert.equal(p.timers.size,0);assert.equal(p.sounds[0].pauses,1);
p=page();p.events.get('keydown')({preventDefault(){}});assert(p.screen.hidden);assert.equal(p.timers.size,0);
p=page({reduced:true});p.window.takeAction();p.runTimer(420);assert(p.screen.hidden);assert.equal(p.sounds.length,0);
p=page({showBoot:false});assert(p.screen.hidden);assert.equal(p.sounds.length,0);assert.equal(p.timers.size,0);p.resume.onclick();assert.equal(JSON.parse(p.window.takeAction()).script,game.script);
p=page({blocked:true});p.window.takeAction();p.runTimer(2800);assert(p.screen.hidden);assert.equal(p.sounds[0].plays,1);
console.log('PASS embedded shared sound, animation before audio, opaque first paint, autoplay denial fallback, first-poll start, fallback start, input blocking, tap/key skip, reduced motion, no replay on return and immediate warm library');
