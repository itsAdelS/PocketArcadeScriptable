function Forge(){
'use strict';
const materials=[['Copper',8,0,'#c98c66'],['Bronze',15,2,'#d3a55f'],['Iron',24,5,'#aeb9bd'],['Steel',40,10,'#dbe6e7'],['Mithril',65,17,'#83d9e5'],['Adamantine',100,26,'#aad18e']];
const shapes=[['Dagger',0,1],['Sword',1,1.4],['Axe',3,1.55],['Spear',6,1.7],['Greatsword',12,2.2],['Warhammer',20,2.4]];
const trims=[['Oak','#9c6940'],['Leather','#9a4542'],['Silver','#b8c7ce'],['Obsidian','#47425c']];
const stages=['Heat','Hammer','Quench','Grind','Assemble'];
const grades=['Poor','Common','Fine','Superior','Masterwork','Legendary'];
const tools=['Furnace','Anvil','Quench vat','Grinding wheel'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const cost=(m,s)=>Math.ceil(materials[m][1]*shapes[s][2]);
const level=p=>p.rep;
function fresh(){return {schema:1,gold:40,rep:0,crafted:0,best:0,sound:true,upgrades:[0,0,0,0],gallery:[],job:null,contracts:orders(0,0),nextId:1}}
function orders(rep,seed){let m=materials.map((v,i)=>i).filter(i=>materials[i][2]<=rep),s=shapes.map((v,i)=>i).filter(i=>shapes[i][1]<=rep);return [0,1,2].map(i=>{let mi=m[(seed+i)%m.length],si=s[(seed*3+i)%s.length];return {id:seed*3+i+1,material:mi,shape:si,trim:(seed+i)%trims.length,grade:Math.min(4,1+Math.floor(rep/8)+(i===2?1:0)),bonus:12+rep*2+i*4,client:['Town guard','Wandering knight','Guild quartermaster'][i]}})}
function start(p,m,s,contract=null){if(p.job||!Number.isInteger(m)||!Number.isInteger(s)||!materials[m]||!shapes[s]||materials[m][2]>p.rep||shapes[s][1]>p.rep)return false;let c=contract===null?null:p.contracts.find(o=>o.id===contract);if(contract!==null&&(!c||c.material!==m||c.shape!==s))return false;let price=cost(m,s);if(p.gold<price)return false;p.gold-=price;p.job={id:p.nextId++,material:m,shape:s,contract:c?{...c}:null,stage:0,scores:[],hits:[],trim:0,guard:0,result:null};return true}
function tolerance(p,phase){return [0.15,.13,.14,.13][phase]+.035*(p.upgrades[phase]||0)}
function accuracy(p,phase,v,target){return Math.round(clamp(100-Math.max(0,Math.abs(v-target)-.035)/(tolerance(p,phase)*2)*100,0,100))}
function hit(p,v,target){let j=p.job;if(!j||j.result||j.stage>=4||!Number.isFinite(v)||!Number.isFinite(target))return false;let a=accuracy(p,j.stage,clamp(v,0,1),clamp(target,0,1));j.hits.push(a);if(j.hits.length>=[1,6,1,5][j.stage]){j.scores.push(Math.round(j.hits.reduce((x,y)=>x+y,0)/j.hits.length));j.hits=[];j.stage++}return a}
function assemble(p,trim,guard){let j=p.job;if(!j||j.result||j.stage!==4||!trims[trim]||!Number.isInteger(trim)||![0,1,2].includes(guard))return false;j.trim=trim;j.guard=guard;j.scores.push(100);let quality=Math.round(j.scores.reduce((a,b)=>a+b,0)/5);let grade=quality>=94?5:quality>=85?4:quality>=73?3:quality>=57?2:quality>=40?1:0;let c=j.contract,filled=!!c&&grade>=c.grade&&trim===c.trim;let sale=Math.round(cost(j.material,j.shape)*(.85+quality/85))+8+(filled?c.bonus:0);j.result={quality,grade,sale,filled};return true}
function settle(p,keep=false){let j=p.job;if(!j?.result)return false;let res=j.result;if(keep&&p.gallery.length>=80)return false;if(keep){p.gallery.push({id:j.id,material:j.material,shape:j.shape,trim:j.trim,guard:j.guard,quality:res.quality,grade:res.grade});p.gold+=Math.ceil(cost(j.material,j.shape)*.65)}else p.gold+=res.sale;p.rep+=1+(res.filled&&!keep?1:0)+(res.grade>=4?1:0);p.crafted++;p.best=Math.max(p.best,res.quality);p.job=null;p.contracts=orders(p.rep,p.crafted);return true}
function abandon(p){if(!p.job)return false;p.gold+=cost(p.job.material,p.job.shape);p.job=null;return true}
function upgradeCost(p,i){return 30+40*p.upgrades[i]}
function buy(p,i){if(!Number.isInteger(i)||i<0||i>3||p.upgrades[i]>=3||p.job||p.gold<upgradeCost(p,i))return false;p.gold-=upgradeCost(p,i);p.upgrades[i]++;return true}
function rescue(p){if(p.job||p.gold>=cost(0,0))return false;p.gold=cost(0,0);return true}
function valid(p){try{let f=n=>Number.isSafeInteger(n)&&n>=0,idx=(n,a)=>f(n)&&n<a.length,score=n=>f(n)&&n<=100,order=c=>f(c.id)&&idx(c.material,materials)&&idx(c.shape,shapes)&&idx(c.trim,trims)&&idx(c.grade,grades)&&f(c.bonus)&&typeof c.client==='string';if(p.schema!==1||![p.gold,p.rep,p.crafted,p.nextId].every(f)||!score(p.best)||typeof p.sound!=='boolean'||p.upgrades.length!==4||!p.upgrades.every(n=>f(n)&&n<=3)||p.gallery.length>80||!p.gallery.every(g=>f(g.id)&&idx(g.material,materials)&&idx(g.shape,shapes)&&idx(g.trim,trims)&&g.guard>=0&&g.guard<=2&&score(g.quality)&&idx(g.grade,grades))||p.contracts.length!==3||!p.contracts.every(order))return false;let j=p.job;if(!j)return true;return f(j.id)&&idx(j.material,materials)&&idx(j.shape,shapes)&&(!j.contract||order(j.contract))&&idx(j.stage,stages)&&j.scores.length===j.stage+(j.result?1:0)&&j.scores.every(score)&&j.hits.every(score)&&j.hits.length<([1,6,1,5,1][j.stage])&&idx(j.trim,trims)&&[0,1,2].includes(j.guard)&&(!j.result||(j.stage===4&&score(j.result.quality)&&idx(j.result.grade,grades)&&f(j.result.sale)&&typeof j.result.filled==='boolean'))}catch(_){return false}}
return {materials,shapes,trims,stages,grades,tools,cost,level,fresh,start,tolerance,accuracy,hit,assemble,settle,abandon,upgradeCost,buy,rescue,valid};
}
