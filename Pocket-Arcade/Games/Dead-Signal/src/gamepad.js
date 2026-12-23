// Web Gamepad API adapter. No Bluetooth pairing is performed by the game.
function createGamepadInput(nav=typeof navigator!=='undefined'?navigator:null){
 const zero=()=>({x:0,y:0});
 let active=null,previous={},ready=false;
 const mappings={confirm:0,back:1,start:9,up:12,down:13,left:14,right:15};
 function vector(x,y){
  x=Number.isFinite(x)?Math.max(-1,Math.min(1,x)):0;
  y=Number.isFinite(y)?Math.max(-1,Math.min(1,y)):0;
  let m=Math.hypot(x,y);if(m<=.17)return zero();
  const strength=Math.min(1,(m-.17)/.83);
  return {x:x/m*strength,y:y/m*strength};
 }
 function clear(){active=null;previous={};ready=false}
 function poll(){
  const blank=(status)=>({connected:false,status,move:zero(),aim:zero(),edges:{}});
  if(!nav||typeof nav.getGamepads!=='function'){clear();return blank('CONTROLLER API UNAVAILABLE')}
  let pads;try{pads=Array.from(nav.getGamepads()||[]).filter(p=>p&&p.connected!==false)}catch(_){clear();return blank('CONTROLLER API BLOCKED')}
  const gp=pads.find(p=>p.index===active)||pads.find(p=>(p.axes||[]).length>=4)||pads[0];
  if(!gp){clear();return blank('CONTROLLER: PRESS A BUTTON')}
  const changed=active!==gp.index;if(changed){clear();active=gp.index}
  const axes=gp.axes||[],buttons=gp.buttons||[],standard=gp.mapping==='standard';
  const move=vector(axes[0],axes[1]),aim=vector(axes[2],axes[3]);
  const pressed=i=>{const b=buttons[i];return !!(b&&(typeof b==='number'?b>.5:b.pressed||b.value>.5))};
  const down={};for(const k of Object.keys(mappings))down[k]=pressed(mappings[k]);
  // D-pad and left stick can navigate menus. Edge triggers prevent repeated activation.
  down.up||=move.y<-.6;down.down||=move.y>.6;down.left||=move.x<-.6;down.right||=move.x>.6;
  const edges={};for(const k of Object.keys(down))edges[k]=!!down[k]&&!previous[k]&&ready;
  previous=down;ready=true;
  return {connected:true,status:axes.length<4?'PAD: ONLY '+axes.length+' AXES':standard?'CONTROLLER CONNECTED':'PAD CONNECTED • CHECK MAPPING',
   id:String(gp.id||'Controller'),move,aim,edges};
 }
 return {poll,clear,vector};
}
function preferInput(primary,secondary){return Math.hypot(primary.x,primary.y)>=Math.hypot(secondary.x,secondary.y)?primary:secondary}
