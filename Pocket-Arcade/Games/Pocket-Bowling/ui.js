(function(){
"use strict";
const E=createBowlingEngine(),T=window.THREE,$=id=>document.getElementById(id),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rad=n=>n*Math.PI/180,host=$("view");
let state=E.migrate(E.valid(window.INITIAL)?window.INITIAL:E.initial()),world=E.newWorld(E.activeGame(state).rack,0,E.loadout(state)),displayIndex=0,cpuAt=0,cpuPlan=null,nextHandoff=false,phase="ready",gesture=null,acc=0,last=0,now=0,settleAt=0,reviewAt=0,power=.70,audio=null,saveSeq=0,saveQueue=null,waiter=null,showingEnd=false,rollingNoise=null;
window.nextAction=cb=>{if(saveQueue){let a=saveQueue;saveQueue=null;cb(a)}else waiter=cb};
function save(){const a={type:"save",seq:++saveSeq,state:JSON.parse(JSON.stringify(state))};$("status").textContent="SAVING…";if(waiter){const cb=waiter;waiter=null;cb(a)}else saveQueue=a}
window.receiveSave=(seq,error)=>{if(seq===saveSeq){$("status").textContent=error?"SAVE FAILED · TAP TO RETRY":"LOCAL SAVE · OFFLINE";$("status").onclick=error?save:null}};
function sound(){if(!state.settings.sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume().catch(()=>{})}catch(_){}}
function noise(t,vol,low,high){if(!audio||!state.settings.sound)return;try{const n=Math.floor(audio.sampleRate*t),buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.8);let src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buf;f.type="bandpass";f.frequency.value=low;f.Q.value=high;g.gain.value=vol;src.connect(f);f.connect(g);g.connect(audio.destination);src.start()}catch(_){}}
function chime(){if(!audio||!state.settings.sound)return;try{[523,659,784].forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.10;o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.31);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.32)})}catch(_){}}
let renderer,scene,camera,ballMesh,ballShadow,pinMeshes=[],guide,look=new T.Vector3(),cameraGoal=new T.Vector3(),lookGoal=new T.Vector3();
function tex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function wood(){let rand=rng(36);return tex(1024,1024,(c,w,h)=>{c.fillStyle="#c3975d";c.fillRect(0,0,w,h);let bw=w/39;for(let k=0;k<39;k++){let x=k*bw,t=rand();c.fillStyle="hsl("+(34+t*9)+","+(43+t*14)+"%,"+(56+t*15)+"%)";c.fillRect(x,0,bw+1,h);c.fillStyle="#79512a45";c.fillRect(x,0,1,h);for(let j=0;j<18;j++){let xx=x+rand()*bw,yy=rand()*h,dy=70+rand()*300;c.strokeStyle=rand()<.5?"#70492316":"#fff0c22b";c.lineWidth=.5+rand()*1.2;c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx+rand()*2,yy+dy*.3,xx-rand()*2,yy+dy*.7,xx,yy+dy);c.stroke()}for(let j=0;j<4;j++){let y=rand()*h;c.fillStyle="#65401b45";c.fillRect(x,y,bw,1)}}})}
function carpet(){let r=rng(71);return tex(512,512,(c,w,h)=>{c.fillStyle="#653c36";c.fillRect(0,0,w,h);for(let i=0;i<12000;i++){c.fillStyle=["#96554a","#442e35","#b27d57","#354e50"][Math.floor(r()*4)];c.globalAlpha=.35;c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}c.globalAlpha=1;for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){c.strokeStyle="#c49b646b";c.lineWidth=2;c.beginPath();c.moveTo(x+4,y+20);c.lineTo(x+32,y+4);c.lineTo(x+60,y+20);c.lineTo(x+32,y+36);c.closePath();c.stroke()}})}
function marble(base="#207a8e",index=0){if(index){let r=rng(104+index*13);return tex(512,256,(c,w,h)=>{let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#15202e");g.addColorStop(.2,base);g.addColorStop(.74,base);g.addColorStop(1,"#111827");c.fillStyle=g;c.fillRect(0,0,w,h);for(let k=0;k<35;k++){c.strokeStyle=k%3===0?"#fff3ca59":"#17213f51";c.lineWidth=1+r()*10;let y=r()*h;c.beginPath();for(let x=0;x<=w;x+=8){let yy=y+Math.sin(x*.012+k)*25+Math.sin(x*.027+k*2)*8+(index%3===0?x*.2:0);if(x===0)c.moveTo(x,yy);else c.lineTo(x,yy)}c.stroke()}if(index%4===0){for(let k=0;k<220;k++){c.fillStyle=k%3?"#ffffff65":"#0c13285e";c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}}})}const r=rng(104);return tex(512,256,(c,w,h)=>{let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#0b324e");g.addColorStop(.35,base);g.addColorStop(.7,"#102d59");g.addColorStop(1,"#3ba5a4");c.fillStyle=g;c.fillRect(0,0,w,h);for(let k=0;k<54;k++){c.strokeStyle=["#9bdbd32e","#121e5770","#2c8b9b99","#e4b46b55"][k%4];c.lineWidth=1+r()*7;let y=r()*h;c.beginPath();c.moveTo(0,y);for(let x=0;x<w;x+=14)c.lineTo(x,y+Math.sin(x*.017+k)*15+Math.sin(x*.029+k*2)*5);c.stroke()}})}
function satin(color,rough=.4,metal=0){return new T.MeshStandardMaterial({color,roughness:rough,metalness:metal})}
function box(w,h,d,x,y,z,m,parent=scene){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o}
function plane(w,d,x,y,z,m,parent=scene){let o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);parent.add(o);return o}
function label(w,h,lines,bg="#172c2d"){let t=tex(512,256,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle="#d1a56a";c.lineWidth=7;c.strokeRect(7,7,W-14,H-14);c.textAlign="center";c.textBaseline="middle";lines.forEach((a,i)=>{c.font=(i===0?"900 55px":"bold 26px")+" sans-serif";c.fillStyle=i===0?"#f1cb84":"#cce0d4";c.fillText(a,W/2,i===0?H*.40:H*.74)})});let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));return m}
function shadow(size,opacity=.35){let t=tex(64,64,(c,w,h)=>{let g=c.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,"rgba(22,15,10,"+opacity+")");g.addColorStop(1,"rgba(22,15,10,0)");c.fillStyle=g;c.fillRect(0,0,w,h)});return plane(size,size,0,.006,0,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))}
function pinVisual(){
 const skin=E.loadout(state).pin;
 const group=new T.Group(),profile=[[0.0,0],[.028,0],[.043,.012],[.058,.045],[.060,.083],[.053,.126],[.040,.179],[.030,.231],[.027,.260],[.031,.282],[.033,.310],[.025,.333],[.011,.347],[0,.350]].map(p=>new T.Vector2(...p));
 const g=new T.LatheGeometry(profile,24),white=new T.MeshPhysicalMaterial({color:skin.body,roughness:.26,metalness:.01,clearcoat:.35,clearcoatRoughness:.22});let body=new T.Mesh(g,white);body.position.y=-E.PIN_COM;group.add(body);
 for(let y of [.236,.257]){const m=new T.Mesh(new T.CylinderGeometry(.030,.031,.012,24,1,true),satin(skin.stripe,.33));m.position.y=y-E.PIN_COM;group.add(m)}scene.add(group);return group
}
let trailRibbons=[],trailHistory=[],trailAt=0,ballMaterials=[],shotFrames=[],lastStrikeReplay=null,replayStart=0,replayIndex=0;
// Two continuous mesh strips cross at the path center, like a soft glowing
// comet tail. All buffers are allocated once, not once per render frame.
const TRAIL_POINTS=48,TRAIL_DISTANCE=3.25,TRAIL_LIFE=.62;
function buildTrail(){
 const mask=tex(128,128,(c,w,h)=>{
  let edge=c.createLinearGradient(0,0,w,0);
  [[0,0],[.12,.045],[.28,.24],[.43,.72],[.5,1],[.57,.72],[.72,.24],[.88,.045],[1,0]].forEach(([p,a])=>edge.addColorStop(p,"rgba(255,255,255,"+a+")"));
  c.fillStyle=edge;c.fillRect(0,0,w,h);
  c.globalCompositeOperation="destination-in";
  let fade=c.createLinearGradient(0,0,0,h);[[0,.94],[.12,1],[.38,.8],[.72,.28],[1,0]].forEach(([p,a])=>fade.addColorStop(p,"rgba(255,255,255,"+a+")"));
  c.fillStyle=fade;c.fillRect(0,0,w,h);c.globalCompositeOperation="source-over";
 });
 const indexes=[];for(let i=0;i<TRAIL_POINTS-1;i++){let a=i*2;indexes.push(a,a+1,a+2,a+1,a+3,a+2)}
 for(const layer of [{wide:1,opacity:.75,vertical:false},{wide:.9,opacity:.47,vertical:true},{wide:.36,opacity:.78,vertical:false}]){
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.BufferAttribute(new Float32Array(TRAIL_POINTS*6),3).setUsage(T.DynamicDrawUsage));
  g.setAttribute("uv",new T.BufferAttribute(new Float32Array(TRAIL_POINTS*4),2).setUsage(T.DynamicDrawUsage));
  g.setAttribute("color",new T.BufferAttribute(new Float32Array(TRAIL_POINTS*6),3).setUsage(T.DynamicDrawUsage));
  g.setIndex(indexes);g.setDrawRange(0,0);
  const m=new T.MeshBasicMaterial({map:mask,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:layer.opacity,toneMapped:false});
  const mesh=new T.Mesh(g,m);mesh.name="trail-ribbon";mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=2;scene.add(mesh);trailRibbons.push({mesh,...layer});
 }
}
function updateTrail(b,trail){
 const rolling=phase==="rolling"&&!!trail.color,hide=()=>trailRibbons.forEach(r=>{r.mesh.visible=false;r.mesh.geometry.setDrawRange(0,0)});
 if(!rolling){trailHistory.length=0;hide();return}
 const t=world.time;
 if(!b.removed){
  let last=trailHistory[0],dist=last?Math.hypot(b.p.x-last.x,b.p.y-last.y,b.p.z-last.z):Infinity;
  if(dist>.045||t-trailAt>.045){trailAt=t;trailHistory.unshift({x:b.p.x,y:b.p.y,z:b.p.z,t});if(trailHistory.length>TRAIL_POINTS-1)trailHistory.pop()}
 }
 while(trailHistory.length&&t-trailHistory.at(-1).t>TRAIL_LIFE)trailHistory.pop();
 if(trailHistory.length<2){hide();return}
 let points=trailHistory,first=points[0],headDist=Math.hypot(b.p.x-first.x,b.p.y-first.y,b.p.z-first.z);
 if(!b.removed&&headDist>.002)points=[{x:b.p.x,y:b.p.y,z:b.p.z,t},...points];
 const path=[{...points[0],d:0}];let distance=0;
 // Clip at a fixed length, inserting an interpolated end so that the tail
 // never jumps by a complete segment as older points leave the history.
 for(let i=1;i<points.length;i++){
  let a=points[i-1],p=points[i],step=Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z);if(step<.001)continue;
  if(distance+step>=TRAIL_DISTANCE){let f=(TRAIL_DISTANCE-distance)/step;path.push({x:a.x+(p.x-a.x)*f,y:a.y+(p.y-a.y)*f,z:a.z+(p.z-a.z)*f,d:TRAIL_DISTANCE});distance=TRAIL_DISTANCE;break}
  distance+=step;path.push({...p,d:distance})
 }
 if(path.length<2||distance<.035){hide();return}
 const tint=new T.Color(trail.color),white=new T.Color(0xffffff),color=new T.Color(),vanish=b.removed?Math.max(0,1-(t-first.t)/.26):1;
 for(const r of trailRibbons){
  const g=r.mesh.geometry,positions=g.attributes.position,uvs=g.attributes.uv,colors=g.attributes.color;
  for(let i=0;i<path.length;i++){
   const p=path[i],a=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+1)],dx=q.x-a.x,dz=q.z-a.z,l=Math.hypot(dx,dz)||1,f=p.d/distance,width=(.008+.118*Math.pow(1-f,.78))*r.wide;
   const y=Math.max(.023,p.y*(1-.65*f));
   if(trail.name==="Prism")color.setHSL((.08+t*.30+f*.66)%1,.92,.60);else color.copy(tint);
   if(r.wide<.5)color.lerp(white,.48);
   for(let j=0;j<2;j++){const side=j===0?-1:1,k=i*2+j;positions.setXYZ(k,p.x+(r.vertical?0:side*dz/l*width),r.vertical?Math.max(.008,y+side*width):y+.003*(r.wide<.5),p.z+(r.vertical?0:-side*dx/l*width));uvs.setXY(k,j,1-f);colors.setXYZ(k,color.r,color.g,color.b)}
  }
  positions.needsUpdate=uvs.needsUpdate=colors.needsUpdate=true;g.setDrawRange(0,(path.length-1)*6);r.mesh.material.opacity=r.opacity*vanish;r.mesh.visible=vanish>0;
 }
}
function build(){
 const theme=E.loadout(state).alley,style=state.shop.alley;
 if(scene){const materials=new Set(ballMaterials),geos=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of [].concat(o.material||[])){materials.add(m);for(let v of Object.values(m))if(v&&v.isTexture)textures.add(v)}});for(const m of materials)for(const v of Object.values(m))if(v&&v.isTexture)textures.add(v);geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())}
 pinMeshes=[];trailRibbons=[];trailHistory=[];ballMaterials=[];lastStrikeReplay=null;
 scene=new T.Scene();scene.background=new T.Color(theme.background);scene.fog=new T.Fog(theme.background,18,35);camera=new T.PerspectiveCamera(55,1,.04,60);
 if(!renderer){renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;host.appendChild(renderer.domElement);window.addEventListener("resize",resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(host);}
 const amb=new T.HemisphereLight(theme.ambient,theme.background,2.0);scene.add(amb);let sun=new T.DirectionalLight(theme.light,style===1?1.5:2.1);sun.position.set(-4,8,7);scene.add(sun);let fill=new T.DirectionalLight(0xb2dded,.7);fill.position.set(4,3,20);scene.add(fill);
 const timber=wood(),floorMat=new T.MeshPhysicalMaterial({map:timber,roughness:.30,clearcoat:.85,clearcoatRoughness:.16,metalness:.02}),approachMat=floorMat.clone(),gutter=satin(style===1?0x332257:0x41575b,.34,.24),rail=satin(theme.rail,.36),dark=satin(theme.background,.53),trim=satin(theme.trim,.34),wall=satin(theme.wall,.6),ceiling=satin(theme.ceiling,.7),gold=satin(theme.gold,.44),lamp=new T.MeshBasicMaterial({color:theme.light});
 if(style){floorMat.color.set([0xffffff,0xa99fe3,0xffe7d6,0xffdfb0,0xb5d4ee,0xffd2ad][style]);approachMat.color.copy(floorMat.color)}
 let cp=carpet();cp.wrapS=cp.wrapT=T.RepeatWrapping;cp.repeat.set(3,2);plane(8,6,0,-.05,-3.0,new T.MeshStandardMaterial({map:cp,roughness:1}));
 for(let lane=-2;lane<=2;lane++){let x=lane*1.43;plane(1.06,E.PIT_START+.85,x,0,(E.PIT_START-.85)/2,floorMat);plane(1.06,3.8,x,.001,-1.9,approachMat);box(1.38,.12,E.KICK_END-E.PIT_START+.12,x,-.32,(E.KICK_END+E.PIT_START)/2,dark);for(let sign of [-1,1]){box(.16,.07,19.9,x+sign*.612,-.061,9.55,gutter);box(.023,.039,20,x+sign*.53,-.010,9.1,rail)}box(.045,.085,20,x+.715,-.025,9.1,rail);
  // Kickbacks extend alongside the pin deck and into the recessed pit.
  const wallZ=(E.KICK_START+E.KICK_END)/2,wallLength=E.KICK_END-E.KICK_START,wallWidth=1.43-2*E.KICK_X;
  if(lane===-2){let k=box(wallWidth,E.KICK_HEIGHT+.08,wallLength,x-.715,(E.KICK_HEIGHT-.08)/2,wallZ,rail);k.name="kickback";}
  let k=box(wallWidth,E.KICK_HEIGHT+.08,wallLength,x+.715,(E.KICK_HEIGHT-.08)/2,wallZ,rail);k.name="kickback";
  box(wallWidth+.009,.035,wallLength,x+.715,E.KICK_HEIGHT-.02,wallZ,trim);
  plane(1.055,.024,x,.003,.05,new T.MeshBasicMaterial({color:0x61382d}));
  for(let k=-3;k<=3;k++){const mark=new T.Mesh(new T.CircleGeometry(.009,12),new T.MeshBasicMaterial({color:0x4c3329}));mark.rotation.x=-Math.PI/2;mark.position.set(x+k*.136,.004,-.55);scene.add(mark);let arr=new T.Mesh(new T.ConeGeometry(.026,.075,3),new T.MeshStandardMaterial({color:0x77523a}));arr.rotation.x=Math.PI/2;arr.scale.z=.02;arr.position.set(x+k*.128,.003,4.3+Math.abs(k)*.24);scene.add(arr)}
  // Soft reflected overhead panels, kept subtle to suggest lacquer.
  for(let z=1;z<18;z+=3.5)plane(.66,.19,x,.002,z,new T.MeshBasicMaterial({color:0xffefc5,transparent:true,opacity:.075,depthWrite:false}));
  box(1.30,.45,.24,x,1.23,19.57,trim);box(1.32,.035,.27,x,1.48,19.57,gold);box(1.22,.66,.14,x,1.91,20.05,dark);let sign=label(1.12,.57,[lane===0?"04":String(4-lane).padStart(2,"0"),theme.name.toUpperCase()]);sign.position.set(x,1.91,19.96);sign.rotation.y=Math.PI;scene.add(sign);
  if(Math.abs(lane)===1)for(let p of E.rack){let v=pinVisual();v.position.set(x+p.x,E.PIN_COM,p.z)}
 }
 box(8,3.5,.26,0,1.65,20.49,wall);box(8,.16,.3,0,.81,20.32,gold);box(8,.13,.3,0,2.75,20.32,gold);box(8,.68,.18,0,.28,20.31,dark);
 for(let side of [-1,1]){box(.17,3.1,26,side*3.7,1.45,8,wall);box(.08,.14,23,side*3.59,.64,8,gold);for(let z=-1;z<20;z+=2.7){box(.10,1.2,1.0,side*3.59,1.55,z,trim);box(.14,.055,1.0,side*3.54,1.0,z,gold)}}
 box(8,.12,25,0,3.0,8,ceiling);for(let z=-2;z<20;z+=3.5){box(7.8,.09,.16,0,2.83,z,dark);for(let x=-2.86;x<=2.9;x+=1.43)box(.86,.025,.20,x,2.77,z,lamp)}
 // Distinct modeled scenery. Deck, kickbacks and pit geometry are unchanged.
 const glow=new T.MeshBasicMaterial({color:theme.gold}),accent=new T.MeshBasicMaterial({color:theme.light});
 if(style===1){for(let lane=-2;lane<=2;lane++){const x=lane*1.43;for(const side of [-1,1])box(.014,.016,16.3,x+side*.70,.015,8.15,glow);for(let k=0;k<3;k++)box(.17,.10,.06,x+(k-1)*.28,2.52,20.02,k===1?accent:glow)}for(let z=0;z<19;z+=2.3){box(.045,.045,1.8,-3.56,2.24,z,glow);box(.045,.045,1.8,3.56,2.24,z,glow)}}
 if(style===2){for(let z=1;z<20;z+=3.6){for(let side of [-1,1]){box(.13,2.4,.12,side*3.35,1.20,z,trim);box(.58,.09,.17,side*3.35,2.37,z,gold);let lantern=new T.Mesh(new T.SphereGeometry(.18,12,8),accent);lantern.position.set(side*3.2,2.03,z);scene.add(lantern)}}for(let x=-2.8;x<3;x+=1.4){box(.9,.11,.12,x,2.62,20.01,trim);box(.13,.65,.10,x-.5,2.36,20.02,trim);box(.13,.65,.10,x+.5,2.36,20.02,trim)}}
 if(style===3){for(const side of [-1,1])for(let z=0;z<20;z+=3.4){let column=new T.Mesh(new T.CylinderGeometry(.15,.18,2.55,12),satin(0xd6c8ad,.26,.12));column.position.set(side*3.35,1.28,z);scene.add(column);box(.42,.12,.42,side*3.35,2.54,z,gold);box(.40,.10,.40,side*3.35,.05,z,gold)}for(let z=2;z<20;z+=5){let ring=new T.Mesh(new T.TorusGeometry(.56,.037,8,32),gold);ring.rotation.x=Math.PI/2;ring.position.set(0,2.63,z);scene.add(ring);for(let a=0;a<8;a++){let o=new T.Mesh(new T.SphereGeometry(.07,8,6),accent);o.position.set(Math.cos(a*Math.PI/4)*.56,2.63,z+Math.sin(a*Math.PI/4)*.56);scene.add(o)}}}
 if(style===4){let startex=tex(512,256,(c,w,h)=>{c.fillStyle="#07162e";c.fillRect(0,0,w,h);let r=rng(561);for(let i=0;i<160;i++){c.fillStyle=i%7?"#a6c9f1":"#f7f0c3";let size=1+r()*2;c.fillRect(r()*w,r()*h,size,size)}let g=c.createRadialGradient(w*.68,h*.84,5,w*.68,h*.84,h*.6);g.addColorStop(0,"#a4d9f9");g.addColorStop(.8,"#2d699e");g.addColorStop(1,"#2d699e00");c.fillStyle=g;c.fillRect(0,0,w,h)});let panel=new T.Mesh(new T.PlaneGeometry(5.9,.54),new T.MeshBasicMaterial({map:startex,side:T.DoubleSide}));panel.position.set(0,2.43,20.10);scene.add(panel);for(let z=1;z<19;z+=3.8){for(let side of [-1,1]){box(.18,2.7,.28,side*3.43,1.4,z,rail);box(.16,.12,2.7,side*3.43,2.46,z,glow)}box(7,.13,.30,0,2.78,z,gold)}}
 if(style===5){for(let z=0;z<20;z+=2.0)for(let side of [-1,1]){box(.07,.37,1.05,side*3.54,1.45,z, z%4===0?gold:trim);box(.07,.05,1.05,side*3.54,1.68,z,accent)}for(let lane=-2;lane<=2;lane++){let x=lane*1.43;for(let j=0;j<4;j++){let o=new T.Mesh(new T.BoxGeometry(.26,.055,.04),j%2?accent:glow);o.position.set(x+(j-1.5)*.28,2.52,20.02);o.rotation.z=.20*(j-1.5);scene.add(o)}}}
 // Approach consoles and return housings.
 for(const x of [-.715,.715]){box(.27,.30,.75,x,.13,-1.14,trim);box(.32,.08,.55,x,.31,-1.10,dark);box(.31,.23,.22,x,.50,-1.45,trim);box(.24,.13,.025,x,.57,-1.56,new T.MeshBasicMaterial({color:0x8abfac}))}
 let ballMat=new T.MeshPhysicalMaterial({map:marble(E.loadout(state).ball.color,state.shop.ball),roughness:.16,metalness:.12,clearcoat:1,clearcoatRoughness:.11});ballMesh=new T.Group();ballMesh.add(new T.Mesh(new T.SphereGeometry(E.BALL_R,32,24),ballMat));ballMaterials=[ballMat,new T.MeshPhysicalMaterial({map:marble(),roughness:.16,metalness:.12,clearcoat:1})];let holes=[[-.33,.84,-.42],[.02,.87,-.50],[-.18,.48,-.86]];for(let a of holes){let n=new T.Vector3(...a).normalize(),o=new T.Mesh(new T.CircleGeometry(.013,16),new T.MeshBasicMaterial({color:0x06151e,side:T.DoubleSide}));o.position.copy(n.clone().multiplyScalar(E.BALL_R+.0005));o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);ballMesh.add(o)}scene.add(ballMesh);ballShadow=shadow(.32,.52);
 guide=new T.Group();for(let i=0;i<13;i++){let d=new T.Mesh(new T.CircleGeometry(.016,12),new T.MeshBasicMaterial({color:0xf9df9b,transparent:true,opacity:.9-i*.05}));d.rotation.x=-Math.PI/2;d.position.y=.008;guide.add(d)}scene.add(guide);
 for(let i=0;i<10;i++){let m=pinVisual(),s=shadow(.22,.36);pinMeshes.push({m,s})}buildTrail();resize();
}
function resize(){if(!renderer)return;let w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function position(){return -Number($("position").value)/100}
function angle(){return -rad(Number($("aim").value)/10)}
function spin(){return -Number($("spin").value)/100}
function preview(){let p=Number($("position").value),a=Number($("aim").value)/10,s=Number($("spin").value);$("posval").textContent=p===0?"C":Math.abs(p)+(p<0?" L":" R");$("aimval").textContent=a===0?"0°":Math.abs(a).toFixed(1)+"° "+(a<0?"L":"R");$("spinval").textContent=s===0?"0":Math.abs(s)+(s<0?" L":" R");if(phase==="ready"){world.ball.p.x=position();guide.children.forEach((o,i)=>{let z=.55+i*.30;o.position.x=position()+Math.tan(angle()*world.gear.control)*z;o.position.z=z})}}
function isMatch(){return state.mode==="match"&&!!state.match}
function activeGame(){return E.activeGame(state)}
function player(){return E.activePlayer(state)}
function done(){return isMatch()?state.match.done:E.situation(state.game).done}
function modeName(){return !isMatch()?"SOLO":state.match.kind==="cpu"?"VS "+state.match.level.toUpperCase():"LOCAL "+state.match.players.length+"P"}
function lockedUI(on){["position","aim","spin","bowl","new","mode","shop"].forEach(k=>$(k).disabled=on)}
function hud(){
 let m=isMatch()?state.match:null;let i=m?clamp(displayIndex,0,m.players.length-1):0,g=m?m.players[i].game:state.game,a=E.analyze(g.frames),q=E.situation(g);$("mode").textContent=modeName();$("subheading").textContent=E.loadout(state).alley.name.toUpperCase();$("alleycondition").textContent=E.loadout(state).alley.condition;
 $("players").hidden=!m;$("players").innerHTML=m?m.players.map((p,j)=>'<button id="tab'+j+'" class="'+(j===i?'selected ':'')+(j===m.turn&&!m.done?'turn':'')+'">'+p.name+'<b>'+E.analyze(p.game.frames).total+'</b></button>').join(""):"";
 if(m)m.players.forEach((p,j)=>{$("tab"+j).onclick=()=>{if(!["ready","done","handoff"].includes(phase))return;displayIndex=j;hud()}});
 $("scoreboard").innerHTML=a.symbols.map((f,i)=>'<div class="frame '+(!q.done&&q.frame===i+1?'active':'')+'"><small>'+(i+1)+'</small><div class="balls">'+Array.from({length:i===9?3:2},(_,j)=>'<span>'+(f[j]||'·')+'</span>').join("")+'</div><strong>'+(a.scores[i]??'—')+'</strong></div>').join("");
 $("frame").innerHTML=(m?m.players[i].name+" · ":"")+(q.done?"COMPLETE":'F <b>'+q.frame+'/10</b> · B'+q.ball);
 if(!m)$("frame").innerHTML=q.done?"GAME COMPLETE":'FRAME <b>'+q.frame+' / 10</b> · BALL '+q.ball;
 $("best").textContent=m?state.career[m.kind==="cpu"?m.level:"local"].best:state.best;$("total").textContent=a.total;
 const pins=phase==="review"?world.remaining:activeGame().rack,ids=new Set(pins.map(p=>p.id));$("pinmap").innerHTML=[[7,8,9,10],[4,5,6],[2,3],[1]].map(row=>'<div class="pinrow">'+row.map(i=>'<i class="dot '+(ids.has(i)?'':'off')+'"></i>').join("")+'</div>').join("");
}
function setPower(p){power=clamp(p,0,1);$("powerbar").style.width=Math.round(power*100)+"%";$("powertext").textContent=Math.round(power*100)+"%";$("bowl").textContent="BOWL · "+Math.round(power*100)+"%"}
function ready(handoff=false){
 $("skipreplay").hidden=true;
 displayIndex=isMatch()?state.match.turn:0;phase="ready";world=E.newWorld(activeGame().rack,position(),E.loadout(state,player()?.kind==="cpu"));trailHistory=[];trailAt=0;ballMesh.children[0].material=ballMaterials[player()?.kind==="cpu"?1:0];acc=0;gesture=null;guide.visible=true;$("announce").hidden=true;$("tip").hidden=false;$("tip").textContent="Swipe up to bowl";$("end").hidden=true;showingEnd=false;lockedUI(false);hud();preview();setPower(.70);snapCamera();
 if(done()){endGame();return}
 const p=player();if(p&&p.kind==="cpu"){phase="cpuWait";cpuPlan=E.cpuShot(p);world.ball.p.x=cpuPlan.placement;guide.visible=false;lockedUI(true);setPower(cpuPlan.power);$("tip").textContent=p.name+" IS BOWLING";cpuAt=now+.9}
 else if(handoff&&isMatch()&&state.match.kind==="local"){phase="handoff";lockedUI(true);$("mode").disabled=false;$("end").hidden=false;$("end").innerHTML='<h2>'+p.name+'’S TURN</h2><p>Frame '+E.situation(p.game).frame+' · Pass the phone</p><button id="handoff" class="primary">READY TO BOWL</button>';$("handoff").onclick=()=>{phase="ready";$("end").hidden=true;lockedUI(false);sound()}}
}
function launchShot(p,a,s){shotFrames=[];sound();if(!E.launch(world,a,p,s))return;displayIndex=isMatch()?state.match.turn:0;phase="rolling";lockedUI(true);guide.visible=false;$("tip").textContent="FOLLOW THE BALL";$("announce").hidden=true;noise(.24,.10,150,.65);acc=0;hud()}
function roll(p,a=angle()){if(phase!=="ready"||done()||player()?.kind==="cpu")return;launchShot(p,a,spin())}
function finish(){if(phase!=="rolling")return;phase="review";const p=player(),g=activeGame(),name=p?p.name:"YOU";let before=E.earned(state).length;let result=E.playRoll(state,world.knocked,world.remaining);let gained=E.earned(state).length-before;if(result.strike&&p?.kind!=="cpu"&&shotFrames.length){let hit=world.impact;lastStrikeReplay=shotFrames.filter(f=>f.time>=Math.max(0,hit-.75)&&f.time<=hit+3.1)}nextHandoff=result.turnChanged;save();hud();
 let title=result.strike?"STRIKE!":result.spare?"SPARE!":world.gutter?"GUTTER":world.knocked===0?"MISS":world.knocked+" PINS",flat=g.frames.flat(),streak=0;for(let j=flat.length-1;j>=0&&flat[j]===10;j--)streak++;
 if(result.strike&&streak>=3)title=streak===3?"TURKEY!":streak+" IN A ROW!";
 $("announce").className="announce"+(result.strike?" hype":"");
 const perfect=result.done&&result.score===300;$("announce").innerHTML=title+'<small>'+(perfect?"PERFECT 300 · OWN THE LANES!":result.done?name+" · FINAL SCORE "+result.score:world.remaining.length+" LEFT STANDING")+'</small>'+(gained>0?'<small>★ '+gained+' ACHIEVEMENT'+(gained===1?'':'S')+' UNLOCKED</small>':'');$("announce").hidden=false;$("tip").hidden=true;reviewAt=now+(result.strike?1.9:1.65);if(result.strike||result.spare)chime()
}
function endGame(){
 phase="done";guide.visible=false;showingEnd=true;$("announce").hidden=true;$("tip").hidden=true;$("end").hidden=false;lockedUI(true);$("new").disabled=false;$("mode").disabled=false;$("shop").disabled=false;
 if(isMatch()){const m=state.match,order=E.results(m),tie=order.filter(x=>x.score===order[0].score).length>1;let text=tie?"TIED GAME":order[0].name==="YOU"?"YOU OWN THE LANES!":order[0].name+" WINS";
  $("end").innerHTML='<h2>'+text+'</h2><div class="big matchbig">'+order[0].score+'</div><div class="ranklist">'+order.map((p,i)=>'<div><span>'+ (p.score===order[0].score?'★ ':String(i+1)+'. ')+p.name+'</span><b>'+p.score+'</b></div>').join("")+'</div><button class="primary" id="again">REMATCH</button><button id="resultmodes">PLAY MODES</button>';$("again").onclick=()=>{E.startMatch(state,m.kind,m.kind==="cpu"?m.level:m.players.length);save();ready()};$("resultmodes").onclick=openModes;
 }else{let score=E.analyze(state.game.frames).total;$("end").innerHTML='<h2>'+(score===300?"PERFECT GAME":"FINAL SCORE")+'</h2><div class="big">'+score+'</div><p>'+(score===300?"WHO DO YOU THINK YOU ARE!? I AM!<br>":"")+'PERSONAL BEST '+state.best+' · '+state.games+' GAMES PLAYED</p><button class="primary" id="again">BOWL AGAIN</button>';$("again").onclick=()=>{E.reset(state);save();ready()}}
}
function leaveMenu(){if(done())endGame();else ready()}
function chooseMatch(kind,option){const old=state.match;if(old&&!old.done&&old.players.some(p=>p.game.frames.length)){$("end").innerHTML='<h2>Replace competition?</h2><p>The current match will be cleared. Solo progress and career records are kept.</p><button id="startmatch" class="primary">START MATCH</button><button id="backmodes">CANCEL</button>';$("startmatch").onclick=()=>startMatch(kind,option);$("backmodes").onclick=openModes;return}startMatch(kind,option)}
function startMatch(kind,option){E.startMatch(state,kind,option);save();ready()}
function openModes(){
 if(["rolling","review","cpuWait","replay"].includes(phase))return;phase="menu";gesture=null;lockedUI(true);$("end").hidden=false;
 $("end").innerHTML='<h2>PLAY MODES</h2><div class="modemenu"><button id="solo" class="primary">SOLO · '+(E.situation(state.game).done?"RECORDS":"RESUME")+'</button>'+(state.match&&!state.match.done?'<button id="resumeMatch">RESUME COMPETITION</button>':'')+'<div class="menulabel">CPU MATCH</div><div class="rowbuttons"><button id="rookie">ROOKIE</button><button id="pro">PRO</button><button id="master">MASTER</button></div><div class="menulabel">PASS &amp; PLAY</div><div class="rowbuttons"><button id="local2">2P</button><button id="local3">3P</button><button id="local4">4P</button></div><button id="career">CAREER RECORDS</button><button id="openshop">PRO SHOP</button>'+(lastStrikeReplay?.length?'<button id="replaylast">LAST STRIKE REPLAY</button>':'')+'<button id="returngame">BACK</button></div>';
 $("solo").onclick=()=>{state.mode="solo";save();leaveMenu()};if(state.match&&!state.match.done)$("resumeMatch").onclick=()=>{state.mode="match";save();leaveMenu()};["rookie","pro","master"].forEach(k=>$(k).onclick=()=>chooseMatch("cpu",k));[2,3,4].forEach(n=>$("local"+n).onclick=()=>chooseMatch("local",n));$("career").onclick=showCareer;$("openshop").onclick=()=>openShop();if(lastStrikeReplay?.length)$("replaylast").onclick=startReplay;$("returngame").onclick=leaveMenu;
}
let shopTab="ball",shopIndex=0;
function openShop(tab=shopTab,index=null){
 if(["rolling","review","cpuWait","replay"].includes(phase))return;phase="menu";gesture=null;lockedUI(true);$("end").hidden=false;shopTab=tab;shopIndex=index===null?(tab==="achievements"?0:state.shop[tab]):index;
 const earned=E.earned(state),count=earned.length,labels=[["ball","BALLS"],["alley","ALLEYS"],["pin","PINS"],["trail","TRAILS"],["achievements","AWARDS"]];
 const tabs='<div class="shoptabs">'+labels.map(([k,l])=>'<button id="shop-'+k+'" class="'+(k===tab?'primary':'')+'">'+l+'</button>').join("")+'</div>';
 let content="";
 if(tab==="achievements"){let m=E.metrics(state),ids=new Set(earned.map(a=>a.id));content='<div class="awardlist">'+E.achievements.map(a=>'<div class="'+(ids.has(a.id)?'earned':'')+'"><span>'+(ids.has(a.id)?'★':'○')+' '+a.name+'</span><b>'+Math.min(m[a.metric],a.target)+' / '+a.target+'</b></div>').join("")+'</div>'}
 else{const items=E.shop[tab],item=items[shopIndex],owned=E.unlocked(state,tab,shopIndex),equipped=state.shop[tab]===shopIndex,swatch=tab==="ball"?item.color:tab==="pin"?item.body:tab==="trail"?item.color||"#43534e":"#"+item.wall.toString(16).padStart(6,"0"),detail=tab==="ball"?'Weight '+item.mass.toFixed(2)+' kg · Hook '+Math.round(item.hook*100)+'% · Response '+Math.round(item.control*100)+'%':tab==="alley"?item.condition+' · Hook '+Math.round(item.hook*100)+'%':tab==="pin"?'Pin finish / collar':item.name==="None"?"No trail":"Cosmetic ball trail";
 content='<div class="shopitem"><div class="pager"><button id="previtem" aria-label="Previous">‹</button><span>'+String(shopIndex+1).padStart(2,"0")+' / '+items.length+'</span><button id="nextitem" aria-label="Next">›</button></div><div class="swatch '+tab+'" style="--swatch:'+swatch+';--stripe:'+(item.stripe||swatch)+'"></div><h3>'+item.name+'</h3><p>'+detail+'</p><button id="equipitem" class="primary" '+(!owned||equipped?'disabled':'')+'>'+(equipped?'EQUIPPED':owned?'EQUIP':(tab==='ball'&&shopIndex===23?'LOCKED · 5 PERFECT GAMES':'LOCKED · '+item.unlock+' AWARDS'))+'</button></div>'}
 $("end").innerHTML='<h2>PRO SHOP</h2><p>'+count+' / '+E.achievements.length+' achievements · No purchases</p>'+tabs+content+'<button id="closeshop">BACK TO GAME</button>';
 labels.forEach(([k])=>$("shop-"+k).onclick=()=>openShop(k));$("closeshop").onclick=leaveMenu;
 if(tab!=="achievements"){const num=E.shop[tab].length;$("previtem").onclick=()=>openShop(tab,(shopIndex+num-1)%num);$("nextitem").onclick=()=>openShop(tab,(shopIndex+1)%num);$("equipitem").onclick=()=>{if(E.equip(state,tab,shopIndex)){save();build();world=E.newWorld(activeGame().rack,position(),E.loadout(state,player()?.kind==="cpu"));hud();snapCamera();openShop(tab,shopIndex)}}}
}
function showCareer(){
 phase="menu";const rows=[["SOLO","solo"],["ROOKIE","rookie"],["PRO","pro"],["MASTER","master"],["LOCAL · P1","local"]];
 $("end").innerHTML='<h2>CAREER</h2><div class="careerlist"><div class="careerhead"><span>MODE</span><span>AVG</span><span>BEST</span><span>300</span><span>W-L-T</span></div>'+rows.map(([label,k])=>{let r=state.career[k];return '<div><span>'+label+'</span><span>'+(r.games?Math.round(r.total/r.games):"—")+'</span><span>'+r.best+'</span><span>'+r.perfects+'</span><span>'+(k==="solo"?"—":r.wins+"-"+r.losses+"-"+r.ties)+'</span></div>'}).join("")+'</div><p>Solo average uses retained prior scorecards plus new games. Local records track Player 1.</p><button id="backmodes" class="primary">BACK TO MODES</button>';$("backmodes").onclick=openModes
}
function newGame(){
 if(["rolling","review","cpuWait","replay"].includes(phase))return;
 const m=isMatch()?state.match:null,progress=m?m.players.some(p=>p.game.frames.length):state.game.frames.length;
 const reset=()=>{if(m)E.startMatch(state,m.kind,m.kind==="cpu"?m.level:m.players.length);else E.reset(state);save();ready()};
 if(!done()&&progress){phase="menu";$("end").hidden=false;$("end").innerHTML='<h2>Start a new game?</h2><p>Your current scorecard will be cleared. Personal records are kept.</p><button id="confirmnew" class="primary">START NEW GAME</button><button id="cancelnew">KEEP PLAYING</button>';$("confirmnew").onclick=reset;$("cancelnew").onclick=leaveMenu;lockedUI(true);return}reset()
}
// Session-only replay stores actual world poses, never resimulates or scores a shot.
function captureReplay(){if(player()?.kind==="cpu")return;let prev=shotFrames.at(-1);if(prev&&world.time-prev.time<1/30)return;const copy=b=>({p:{...b.p},q:{...b.q},removed:b.removed});shotFrames.push({time:world.time,impact:world.impact,ball:copy(world.ball),pins:world.pins.map(copy)})}
function startReplay(){if(!lastStrikeReplay?.length)return;phase="replay";replayStart=now;replayIndex=0;world={...lastStrikeReplay[0]};ballMesh.children[0].material=ballMaterials[0];guide.visible=false;trailHistory=[];$("end").hidden=true;$("announce").hidden=true;$("tip").hidden=false;$("tip").textContent="STRIKE REPLAY · ½ SPEED";$("skipreplay").hidden=false;lockedUI(true);camera.position.set(world.ball.p.x*.7,.75,Math.max(-2,world.ball.p.z-1.8));look.set(0,.18,Math.min(19.3,world.ball.p.z+4));camera.lookAt(look)}
function endReplay(){$("skipreplay").hidden=true;leaveMenu()}
function updateReplay(){const elapsed=(now-replayStart)*.5,frames=lastStrikeReplay,target=frames[0].time+elapsed;while(replayIndex+1<frames.length&&frames[replayIndex+1].time<=target)replayIndex++;world={...frames[replayIndex]};if(target>frames.at(-1).time+.3)endReplay()}
function snapCamera(){camera.position.set(world.ball.p.x*.45,1.02,-2.05);look.set(0,.26,7.0);camera.lookAt(look)}
function render(dt){
 let b=world.ball,trail=E.loadout(state,player()?.kind==="cpu").trail;
 updateTrail(b,trail);
 ballMesh.visible=!b.removed&&phase!=="done";ballMesh.position.set(b.p.x,b.p.y,b.p.z);ballMesh.quaternion.set(b.q.x,b.q.y,b.q.z,b.q.w);ballShadow.visible=ballMesh.visible;ballShadow.position.set(b.p.x,.008,b.p.z);
 for(let i=0;i<10;i++){let o=pinMeshes[i],p=world.pins[i];o.m.visible=o.s.visible=!!p&&!p.removed;if(p&&!p.removed){o.m.position.set(p.p.x,p.p.y,p.p.z);o.m.quaternion.set(p.q.x,p.q.y,p.q.z,p.q.w);o.s.visible=p.p.z<E.PIT_START&&p.p.y>=-.04;o.s.position.set(p.p.x,.007,p.p.z)}}
 if(["ready","cpuWait","handoff","menu"].includes(phase)){cameraGoal.set(b.p.x*.45,1.02,-2.05);lookGoal.set(0,.26,7)}
 else if(world.impact<0&&!b.removed&&b.p.z<17.1){cameraGoal.set(b.p.x*.72,.66,Math.min(16.35,b.p.z-1.55));lookGoal.set(b.p.x*.35,.18,Math.min(19.3,b.p.z+4.5))}
 else{cameraGoal.set(.12,1.02,16.38);lookGoal.set(0,.18,18.76)}
 let f=1-Math.exp(-dt*(phase==="rolling"?8:5));camera.position.lerp(cameraGoal,f);look.lerp(lookGoal,f);camera.lookAt(look);renderer.render(scene,camera)
}
function frame(ms){now=ms/1000;let dt=last?Math.min(.06,now-last):.016;last=now;if(phase==="cpuWait"&&now>=cpuAt)launchShot(cpuPlan.power,cpuPlan.angle,cpuPlan.spin);if(phase==="rolling"){acc+=dt;while(acc>=1/180&&world.phase==="rolling"){E.step(world,1/180);acc-=1/180}for(let e of world.events.splice(0)){if(e.type==="hit")noise(.13,e.volume*.23,850,.48);if(e.type==="gutter")noise(.22,.16,180,.8)}captureReplay();if(world.phase==="settled")finish()}if(phase==="replay")updateReplay();if(phase==="review"&&now>=reviewAt){if(done())endGame();else ready(nextHandoff)}render(dt);requestAnimationFrame(frame)}
try{
 build();$("sound").textContent=state.settings.sound?"SFX ON":"SFX OFF";$("sound").onclick=()=>{state.settings.sound=!state.settings.sound;$("sound").textContent=state.settings.sound?"SFX ON":"SFX OFF";if(state.settings.sound)sound();save()};["position","aim","spin"].forEach(k=>$(k).oninput=preview);$("bowl").onclick=()=>roll(power);$("new").onclick=newGame;$("mode").onclick=openModes;$("shop").onclick=()=>openShop();$("skipreplay").onclick=endReplay;
 host.onpointerdown=e=>{if(phase!=="ready"||gesture)return;e.preventDefault();sound();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),orig:Number($("position").value),mode:null};try{host.setPointerCapture(e.pointerId)}catch(_){}};
 host.onpointermove=e=>{if(!gesture||gesture.id!==e.pointerId||phase!=="ready")return;e.preventDefault();let dx=e.clientX-gesture.x,dy=gesture.y-e.clientY;if(!gesture.mode&&Math.max(Math.abs(dx),Math.abs(dy))>10)gesture.mode=Math.abs(dx)>Math.abs(dy)*1.6?"place":"roll";if(gesture.mode==="place"){$("position").value=clamp(gesture.orig+dx*.30,-40,40);preview()}else if(gesture.mode==="roll"){setPower(clamp(dy/Math.max(75,host.clientHeight*.42),.10,1));$("tip").textContent="RELEASE TO BOWL"}};
 host.onpointerup=e=>{if(!gesture||gesture.id!==e.pointerId)return;let g=gesture;gesture=null;let dx=e.clientX-g.x,dy=g.y-e.clientY,t=Math.max(.075,(performance.now()-g.t)/1000);if((g.mode==="roll"||!g.mode)&&dy>25){let p=clamp(.24+dy/Math.max(100,host.clientHeight*.75)*.40+dy/t/1500*.35,.18,1),steer=clamp(dx/Math.max(70,dy)*.024,-.025,.025);setPower(p);roll(p,clamp(angle()-steer,-.09,.09))}else{$("tip").textContent="Swipe up to bowl";setPower(.70)}};host.onpointercancel=()=>{gesture=null;if(phase==="ready"){$("tip").textContent="Swipe up to bowl";setPower(.70)}};window.addEventListener("blur",()=>{gesture=null;last=0});document.addEventListener("visibilitychange",()=>{last=0;gesture=null});
 ready();window.__bowlingBoot.ready=true;window.__bowlingTest={get state(){return state},get world(){return world},get phase(){return phase},roll,preview};requestAnimationFrame(frame)
}catch(e){window.__bowlingBoot.error=String(e.message||e);$("error").hidden=false;$("error").textContent="Pocket Bowling could not start. "+window.__bowlingBoot.error;console.error(e)}
})();
