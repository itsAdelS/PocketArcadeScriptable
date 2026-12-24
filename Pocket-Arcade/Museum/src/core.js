// @pocket-arcade {"title":"Pocket Museum","genre":"Achievement gallery","icon":"game"}
// Read-only adapters for Pocket Arcade save formats. No game state is written here.
function createMuseum(){
const games=[
{id:'hopper',name:'Rift Hopper',prefix:'rift-hopper-museum-v1-',color:'#b8cf8b',icon:'robot'},
{id:'depths',name:'Pocket Depths',prefix:'pocket-depths-v1-',color:'#d5bd8b',icon:'hero'},
{id:'star',name:'Star Drift',prefix:'star-drift-v1-',color:'#a8c9ec',icon:'ship'},
{id:'angler',name:'Pocket Angler',prefix:'pocket-angler-v1-',color:'#85c9bb',icon:'fish'},
{id:'pursuit',name:'Pocket Pursuit',prefix:'pocket-pursuit-v1-',color:'#e5b275',icon:'car'},
{id:'grimoire',name:'Pocket Grimoire',prefix:'pocket-grimoire-v1-',color:'#c2a9e1',icon:'familiar'},
{id:'beat',name:'Pocket Beat',prefix:'pocket-beat-v1-',color:'#e39fba',icon:'note'},
{id:'pinball',name:'Pocket Pinball',prefix:'pocket-pinball-v1-',color:'#dfc98d',icon:'pin'},
{id:'abyss',name:'Pocket Abyss',prefix:'pocket-abyss-v1-',color:'#81b6d5',icon:'sub'},
{id:'dead',name:'Dead Signal',prefix:'dead-signal-v1-',color:'#91c27c',icon:'signal'},
{id:'pool',name:'Pocket Pool',prefix:'pocket-pool-v1-',color:'#d1bc75',icon:'pool'},
{id:'chess',name:'Pocket Chess',prefix:'pocket-chess-v1-',color:'#e6c9a0',icon:'chess'},
{id:'solitaire',name:'Pocket Solitaire',prefix:'pocket-solitaire-v1-',color:'#b9cda2',icon:'cards'},
{id:'casino',name:'Pocket Casino',prefix:'pocket-casino-v1-',color:'#e0c381',icon:'chip'},
{id:'kaiju',name:'Pocket Kaiju',prefix:'pocket-kaiju-v1-',color:'#9acca2',icon:'kaiju'},
{id:'forge',name:'Pocket Forge',prefix:'pocket-forge-v1-',color:'#e3aa75',icon:'forge'}
];
const wings=[
{id:'action',name:'Action Arcade',subtitle:'Speed, survival & high scores',color:'#d59b68',games:['hopper','star','pursuit','dead']},
{id:'adventure',name:'Adventure & Discovery',subtitle:'Heroes, creatures & the deep',color:'#78bfa9',games:['depths','angler','grimoire','abyss']},
{id:'club',name:'Clubhouse',subtitle:'Rhythm, skill & strategy',color:'#c2a0e1',games:['beat','pinball','pool','chess']},
{id:'annex',name:'Arcade Annex',subtitle:'Cards, chance, monsters & crafts',color:'#e1ae76',games:['solitaire','casino','kaiju','forge']}
];
const sectors=[['Crash Perimeter','#c1a478'],['Urban Block','#a3a9aa'],['Military Blockade','#889d72'],['Signal Core','#8dd769']];
const poolCatalog={cue:[['maple','Classic Maple','#d5aa71'],['obsidian','Obsidian','#353d43'],['crimson','Crimson','#cc4e49'],['royal','Royal Gold','#dfbd60'],['neon','Neon','#7ff0c7']],table:[['green','Classic Green','#28654c'],['blue','Royal Blue','#30528a'],['burgundy','Burgundy','#823b48'],['midnight','Midnight','#303e4b'],['gold','Golden Oak','#78633c']],balls:[['classic','Classic','#dfc18b'],['pastel','Pastel','#a8c6bc'],['metal','Metallic','#a4adb5'],['neon','Neon','#75e2a1'],['monochrome','Monochrome','#d3d3d3']]};
const chessCatalog={set:[['wood','Walnut & Maple','#e8c899','#573421'],['glass','Frosted Glass','#cfe8e9','#375966'],['porcelain','Porcelain','#f5f1da','#214b88'],['plastic','Retro Plastic','#ffb447','#276b70'],['ebony','Ebony & Ivory','#fff2ce','#1b1c22'],['metal','Gold & Silver','#d6dce1','#b08937']],board:[['walnut','Walnut & Maple','#e2c7a0','#79533c'],['marble','Marble','#f3ede0','#41444e'],['glass','Frosted Glass','#cee3e2','#5c828b'],['green','Tournament Green','#e4e8c9','#52805c'],['slate','Slate & Sandstone','#d2b99b','#565c65'],['violet','Purple & Charcoal','#c6a4d4','#39323f'],['neon','Retro Neon','#61bfbb','#38405c'],['gold','Gold & Obsidian','#e0b968','#26272c']]};
const fish=[['willow-minnow','Willow Minnow','#a1b3b2'],['copperfin','Copperfin','#c89267'],['moss-carp','Mossback Carp','#7f9a59'],['sun-perch','Sunburst Perch','#d79d4d'],['crownfin','Crownfin','#e4b76e'],['ribbon-dace','Ribbon Dace','#94c4cb'],['amber-perch','Amber Perch','#d6a754'],['drift-pike','Drift Pike','#6c9c81'],['reedscale','Reedscale','#71ba91'],['glassfin','Glassfin','#8dc9e8'],['moon-koi','Moon Koi','#d2d7df'],['dusky-bass','Dusky Bass','#8493ba'],['lantern-bass','Lantern Bass','#bf966a'],['star-eel','Starlight Eel','#9c92df'],['celestial-koi','Celestial Koi','#d3a6eb']];
const cars=[['Hatchback','#e6b455'],['Muscle','#d36b67'],['Interceptor','#78a8e0'],['Off-Roader','#91a47d'],['Supercar','#c987d7'],['Armored Van','#b7c5c9']];
const familiars=[['emberling','Emberling','#d18460'],['mosskin','Mosskin','#78a780'],['tidepup','Tidepup','#78b6c9'],['pebblor','Pebblor','#ab9b87'],['voltkit','Voltkit','#d4b45e'],['duskfang','Dusk Fang','#9c84bc']];
const tracks=[['neon','Neon Circuit','#f0a86d'],['lunar','Lunar Bounce','#8bc8e9'],['crystal','Crystal Drive','#b89bf2'],['overdrive','Overdrive','#ef778e']];
const tables=[['depths','Dungeon Descent','#a2ba89'],['star','Star Reactor','#7eafda'],['angler','Moonlit Cove','#7ab4ad']];
const abyss=[['copper','Copper deposit'],['pearl','Glass pearl'],['ray','Sunray'],['cache','Lost cargo'],['jelly','Lantern jelly'],['eel','Rift eel'],['wreck','Sunken research vessel'],['crystal','Violet crystal'],['angler','Ghost angler'],['squid','Veil squid'],['relic','Ancient relic'],['leviathan','Abyssal watcher'],['gate','Silent gate']];
const shirts=['#cf9379','#87b4a0','#80a9d6','#c7a6d3','#ddb66e','#a8b5b1'],skins=['#f0c49a','#d6a37c','#a86e4e','#805039'],hairs=['#4b3939','#b8804b','#293333','#d4c6aa'];
const text=(x,n=64)=>typeof x==='string'?x.trim().slice(0,n):'',num=x=>Number.isFinite(x)&&x>=0?x:0,fmt=x=>Math.floor(num(x)).toLocaleString('en-US'),obj=x=>x&&typeof x==='object'&&!Array.isArray(x),array=x=>Array.isArray(x)?x:[],validNum=x=>Number.isFinite(x)&&x>=0;
const initial=()=>({version:1,name:'Visitor',shirt:0,skin:0,hair:0});
function validProfile(s){return obj(s)&&s.version===1&&typeof s.name==='string'&&s.name.length<=24&&['shirt','skin','hair'].every((k,i)=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<[shirts.length,skins.length,hairs.length][i])}
function valid(id,s){if(!obj(s))return false;if(id==='dead')return (s.version===undefined||s.version===1)&&validNum(s.best)&&validNum(s.highest)&&validNum(s.fastest)&&(s.run==null||obj(s.run));if(['solitaire','casino','kaiju','forge'].includes(id)){if(s.schema!==1)return false;switch(id){case'solitaire':return obj(s.stats)&&obj(s.dailyWins)&&Object.values(s.stats).every(x=>obj(x)&&validNum(x.wins)&&validNum(x.best));case'casino':return validNum(s.balance)&&obj(s.stats)&&['blackjack','roulette','slots'].every(k=>obj(s.stats[k])&&validNum(s.stats[k].rounds)&&validNum(s.stats[k].wins)&&s.stats[k].wins<=s.stats[k].rounds);case'kaiju':return [s.best,s.kills,s.clears].every(validNum)&&(s.run==null||obj(s.run)&&validNum(s.run.stage)&&validNum(s.run.score));case'forge':return [s.gold,s.rep,s.crafted,s.best].every(validNum)&&Array.isArray(s.gallery)&&s.gallery.length<=80&&s.gallery.every(g=>obj(g)&&Number.isInteger(g.material)&&g.material>=0&&g.material<6&&Number.isInteger(g.shape)&&g.shape>=0&&g.shape<6&&Number.isInteger(g.grade)&&g.grade>=0&&g.grade<6&&validNum(g.quality))}}if(s.version!==1)return false;switch(id){case'hopper':return validNum(s.best);case'depths':return Array.isArray(s.fallen)&&(s.run===null||obj(s.run)&&obj(s.run.hero));case'star':return validNum(s.bestScore)&&validNum(s.bestWave);case'angler':return obj(s.journal)&&validNum(s.catches);case'pursuit':return Array.isArray(s.owned)&&validNum(s.bestScore);case'grimoire':return Array.isArray(s.owned)&&obj(s.xp)&&validNum(s.wins);case'beat':return obj(s.records)&&validNum(s.plays);case'pinball':return obj(s.records)&&validNum(s.bestScore);case'abyss':return obj(s.journal)&&validNum(s.bestDepth);case'pool':return obj(s.stats)&&obj(s.unlocked)&&obj(s.equipped)&&validNum(s.credits)&&['cue','table','balls'].every(k=>Array.isArray(s.unlocked[k])&&s.unlocked[k].includes(s.equipped[k])&&poolCatalog[k].some(a=>a[0]===s.equipped[k]));case'chess':return obj(s.stats)&&obj(s.unlocked)&&obj(s.equipped)&&validNum(s.credits)&&validNum(s.rating)&&['set','board'].every(k=>Array.isArray(s.unlocked[k])&&s.unlocked[k].includes(s.equipped[k])&&chessCatalog[k].some(a=>a[0]===s.equipped[k]));default:return false}}
function read(g,fm){let exists=false,records=[];for(let i=0;i<2;i++){try{const p=fm.joinPath(fm.documentsDirectory(),g.prefix+i+'.json');if(!fm.fileExists(p))continue;exists=true;const r=JSON.parse(fm.readString(p));if(Number.isSafeInteger(r.rev)&&r.rev>=0&&valid(g.id,r.state))records.push(r)}catch(_){}}records.sort((a,b)=>b.rev-a.rev);return records.length?{state:records[0].state,status:'ready'}:{state:null,status:exists?'unreadable':'missing'}}
function exhibit(g,read){const s=read.state,items=[],stats=[];const add=(name,detail,icon=g.icon,color=g.color,extra=null)=>items.push({name,detail,icon,color,extra});const stat=(label,value)=>stats.push({label,value:String(value)});let headline='No save detected';
if(read.status==='unreadable')headline='Save unavailable';
if(s){switch(g.id){
case'solitaire':{const modes=[['klondike1','Klondike Draw 1'],['klondike3','Klondike Draw 3'],['spider1','Spider 1 suit'],['spider2','Spider 2 suits'],['spider4','Spider 4 suits']];let wins=0;for(const [id,name] of modes){let r=s.stats[id];if(obj(r)){wins+=num(r.wins);if(r.wins>0)add(name,fmt(r.wins)+' wins · best '+fmt(r.best)+' s','cards')}}headline=fmt(wins)+' deals won';stat('DEALS WON',fmt(wins));stat('DAILY CLEARS',Object.values(s.dailyWins).filter(v=>v===true).length);break}
case'casino':{let total=0;for(const [id,name] of [['blackjack','Blackjack'],['roulette','Roulette'],['slots','Slots']]){let r=s.stats[id];total+=r.rounds;stat(name.toUpperCase(),fmt(r.wins)+' / '+fmt(r.rounds)+' wins');if(r.rounds>0)add(name,fmt(r.wins)+' wins · '+fmt(r.rounds)+' plays','chip')}headline=fmt(total)+' virtual rounds';stat('VIRTUAL CREDITS',fmt(s.balance));break}
case'kaiju':{headline=fmt(s.best)+' best score';stat('BEST SCORE',fmt(s.best));stat('TARGETS DESTROYED',fmt(s.kills));stat('CAMPAIGNS CLEARED',fmt(s.clears));if(s.clears>0)add('City Conqueror',fmt(s.clears)+' completed campaigns','trophy');if(obj(s.run)){let names={mirefang:'Mirefang',ironback:'Ironback',voltwing:'Voltwing'};stat('LATEST DISTRICT',fmt(s.run.stage));add(names[s.run.species]||'Mirefang','District '+fmt(s.run.stage)+' · '+fmt(s.run.score)+' score','kaiju')}break}
case'forge':{let metals=['Copper','Bronze','Iron','Steel','Mithril','Adamantine'],shapes=['Dagger','Sword','Axe','Spear','Greatsword','Warhammer'],grades=['Poor','Common','Fine','Superior','Masterwork','Legendary'],colors=['#c98c66','#d3a55f','#aeb9bd','#dbe6e7','#83d9e5','#aad18e'];headline=fmt(s.crafted)+' pieces forged';stat('PIECES FORGED',fmt(s.crafted));stat('REPUTATION',fmt(s.rep));stat('BEST QUALITY',fmt(s.best)+'%');stat('COLLECTION',s.gallery.length+'/80');for(let x of s.gallery)add(metals[x.material]+' '+shapes[x.shape],grades[x.grade]+' · '+fmt(x.quality)+'%','forge',colors[x.material]);break}
case'hopper':headline=fmt(s.best)+' best score';stat('BEST SCORE',fmt(s.best));if(s.best>0)add('Rover record',fmt(s.best)+' points');break;
case'depths':{const fallen=array(s.fallen).filter(r=>obj(r)&&obj(r.hero)),all=[...(s.run?[{...s.run,alive:true}]:[]),...fallen].sort((a,b)=>num(b.floor)-num(a.floor));headline=all.length?'Floor '+fmt(all[0].floor)+' record':'No heroes yet';stat('DEEPEST FLOOR',all.length?fmt(all[0].floor):'—');stat('FALLEN HEROES',fallen.length);for(const h of all.slice(0,60)){const a=h.hero;add(text(a.name)||'Unnamed hero','Floor '+fmt(h.floor)+' · '+fmt(h.kills)+' defeated · '+(h.alive?'Active':'Fallen'),'hero',({'Emerald':'#84b18b','Crimson':'#d37f78','Royal':'#839dd0','Obsidian':'#555b66','Gold':'#d9b279'})[a.palette]||g.color,{armor:text(a.armor),helmet:text(a.helmet),skin:text(a.skin)})}break}
case'star':headline='Wave '+fmt(s.bestWave)+' record';stat('BEST SCORE',fmt(s.bestScore));stat('BEST WAVE',fmt(s.bestWave));stat('ENEMIES DEFEATED',fmt(s.totalKills));if(s.bestScore||s.bestWave)add('Flight record',fmt(s.bestScore)+' pts · wave '+fmt(s.bestWave));break;
case'angler':{const known=fish.filter(f=>obj(s.journal[f[0]])&&num(s.journal[f[0]].count)>0);headline=known.length+'/15 fish discovered';stat('SPECIES',known.length+'/15');stat('TOTAL CATCHES',fmt(s.catches));for(const [id,name,color] of known){const f=s.journal[id];const legendary=['crownfin','glassfin','celestial-koi'].includes(id);add(name,(legendary?'Legendary · ':'')+num(f.bestWeight).toFixed(1)+' kg best · '+fmt(f.count)+' caught','fish',color,{legendary})}break}
case'pursuit':{const owned=cars.filter((_,i)=>s.owned.includes(i));headline=owned.length+'/6 cars unlocked';stat('GARAGE',owned.length+'/6');stat('BEST SCORE',fmt(s.bestScore));stat('LONGEST RUN',fmt(s.bestTime)+' s');for(let i=0;i<cars.length;i++)if(s.owned.includes(i))add(cars[i][0],i===0?'Starter vehicle':'Unlocked vehicle','car',cars[i][1]);break}
case'grimoire':{const owned=familiars.filter(f=>s.owned.includes(f[0]));headline=owned.length+'/6 familiars';stat('FAMILIARS',owned.length+'/6');stat('WINS',fmt(s.wins));stat('GAUNTLET',fmt(s.bestGauntlet));for(const [id,name,color] of owned)add(name,'Level '+Math.min(20,1+Math.floor(Math.sqrt(num(s.xp[id])/30)))+' · '+fmt(s.xp[id])+' XP','familiar',color);break}
case'beat':{let n=0,best=0;for(const [id,name,color] of tracks){let rs=['easy','normal','expert'].map(d=>[d,s.records[id+':'+d]]).filter(([d,r])=>obj(r)&&validNum(r.score));if(rs.length){n++;best=Math.max(best,...rs.map(([d,r])=>r.score));for(const [d,r] of rs)add(name,text(d).toUpperCase()+' · '+text(r.rank,4)+' · '+fmt(r.score)+' pts','note',color)}}headline=n+'/4 tracks recorded';stat('BEST SCORE',fmt(best));stat('BEST COMBO',fmt(s.bestCombo));stat('PLAYS',fmt(s.plays));break}
case'pinball':{headline=fmt(s.bestScore)+' best score';stat('BEST SCORE',fmt(s.bestScore));stat('GAMES',fmt(s.games));stat('TABLES UNLOCKED',1+(s.bestScore>=40000?1:0)+(s.bestScore>=100000?1:0)+'/3');for(const [id,name,color] of tables){const r=s.records[id];if(obj(r))add(name,fmt(r.score)+' pts · '+fmt(r.combo)+' combo','pin',color)}break}
case'abyss':{const known=abyss.filter(a=>obj(s.journal[a[0]])&&validNum(s.journal[a[0]].depth));headline=known.length+'/13 discoveries';stat('DEEPEST DIVE',fmt(s.bestDepth)+' m');stat('SAFE RETURNS',fmt(s.successful));stat('DISCOVERIES',known.length+'/13');for(const [id,name] of known)add(name,'First seen at '+fmt(s.journal[id].depth)+' m','relic',g.color,{id});break}
case'dead':{
 const highest=Math.max(num(s.highest),obj(s.run)&&validNum(s.run.stage)?s.run.stage+1:0);headline=highest?'Sector '+fmt(highest)+' reached':'No deployment yet';
 stat('BEST SCORE',fmt(s.best));stat('HIGHEST SECTOR',fmt(highest));stat('FASTEST CAMPAIGN',s.fastest>0?fmt(Math.floor(s.fastest/60))+'m '+fmt(s.fastest%60)+'s':'—');
 for(let i=0;i<Math.min(4,Math.floor(highest));i++)add(sectors[i][0],'Sector '+(i+1)+' reached','sector',sectors[i][1],{sector:i});
 if(s.fastest>0)add('Signal silenced','Campaign completed · '+fmt(s.fastest)+' s','trophy','#e4c483');
 if(obj(s.run)){let r=s.run;stat('LATEST RUN KILLS',fmt(r.kills));if(validNum(r.wave))stat('LATEST WAVE',fmt(r.wave));if(typeof r.difficulty==='string')stat('DIFFICULTY',text(r.difficulty,16).toUpperCase());}
 break}
case'pool':{
 const st=s.stats;headline=fmt(st.wins)+'–'+fmt(st.losses)+' CPU record';stat('CPU WINS',fmt(st.wins));stat('CPU LOSSES',fmt(st.losses));stat('BALLS POTTED',fmt(st.potted));stat('BEST RUN',fmt(st.bestRun));stat('WIN STREAK',fmt(st.streak));stat('LOCAL MATCHES',fmt(st.local));stat('LADDER',fmt(st.ladder)+'/4');stat('TRICK CLEARS',fmt(st.tricks));stat('CREDITS',fmt(s.credits));
 const names={cue:'Cue',table:'Table',balls:'Ball set'},icons={cue:'cue',table:'pool',balls:'ball'};
 for(const k of ['cue','table','balls'])for(const [id,name,col] of poolCatalog[k])if(s.unlocked[k].includes(id))add(name,names[k]+' · '+(s.equipped[k]===id?'Equipped':id===poolCatalog[k][0][0]?'Starter':'Unlocked'),icons[k],col,{category:k,equipped:s.equipped[k]===id});
 if(num(st.ladder)>=4)add('Arcade Ladder champion','All four opponents cleared','trophy','#e4c483');
 break}
case'chess':{
 const st=s.stats;headline=fmt(s.rating)+' club rating';stat('CLUB RATING',fmt(s.rating));stat('CPU RECORD',fmt(st.wins)+'–'+fmt(st.losses)+'–'+fmt(st.draws));stat('LOCAL MATCHES',fmt(st.local));stat('LADDER',fmt(st.ladder)+'/4');stat('DAILY CLEARS',fmt(st.daily));stat('CREDITS',fmt(s.credits));
 for(const k of ['set','board'])for(const [id,name,col,other] of chessCatalog[k])if(s.unlocked[k].includes(id))add(name,(k==='set'?'Piece material':'Board finish')+' · '+(s.equipped[k]===id?'Equipped':id===chessCatalog[k][0][0]?'Starter':'Unlocked'),k==='set'?'chess':'chessboard',col,{category:k,other,equipped:s.equipped[k]===id});
 if(num(st.ladder)>=4)add('Grandmaster Ladder complete','All four difficulty presets cleared','trophy','#e4c483');
 break}
}}
return {id:g.id,name:g.name,color:g.color,icon:g.icon,status:read.status,headline,stats,items,wing:wings.find(w=>w.games.includes(g.id)).id}}
function collect(fm){return games.map(g=>exhibit(g,read(g,fm)))}
function summary(a){const connected=a.filter(g=>g.status==='ready').length,items=a.reduce((n,g)=>n+g.items.length,0),wingsReady=wings.filter(w=>w.games.every(id=>a.some(g=>g.id===id&&g.status==='ready'))).length;return {connected,items,rooms:games.length,wingsReady}}
function milestones(a){const s=summary(a),has=(id,label,value)=>a.some(g=>g.id===id&&g.status==='ready'&&g.stats.some(x=>x.label===label&&x.value===value));return [
{name:'First steps',detail:'Connect any cartridge',earned:s.connected>=1},
{name:'Half the collection',detail:'Connect six cartridges',earned:s.connected>=6},
{name:'The Original Twelve',detail:'Connect all twelve cartridges',earned:games.slice(0,12).every(g=>a.some(x=>x.id===g.id&&x.status==='ready'))},
{name:'The Complete Sixteen',detail:'Connect all sixteen cartridges',earned:s.connected===games.length},
{name:'Daily Dealer',detail:'Win a daily Solitaire deal',earned:a.some(g=>g.id==='solitaire'&&g.stats.some(x=>x.label==='DAILY CLEARS'&&Number(x.value)>0))},
{name:'City Conqueror',detail:'Complete a Kaiju campaign',earned:a.some(g=>g.id==='kaiju'&&g.items.some(x=>x.name==='City Conqueror'))},
{name:'Legendary Smith',detail:'Keep a legendary piece in Forge',earned:a.some(g=>g.id==='forge'&&g.items.some(x=>x.detail.startsWith('Legendary')))},
...wings.map(w=>({name:w.name+' complete',detail:'Connect all four cartridges in this wing',earned:w.games.every(id=>a.some(g=>g.id===id&&g.status==='ready'))})),
{name:'Master Angler',detail:'Discover all 15 fish species',earned:has('angler','SPECIES','15/15')},
{name:'Full Garage',detail:'Unlock all six vehicles',earned:has('pursuit','GARAGE','6/6')},
{name:'Familiar Keeper',detail:'Collect all six familiars',earned:has('grimoire','FAMILIARS','6/6')},
{name:'Deep Archive',detail:'Discover all 13 abyss journal entries',earned:has('abyss','DISCOVERIES','13/13')},
{name:'Signal Silenced',detail:'Record a completed campaign',earned:a.some(g=>g.id==='dead'&&g.items.some(i=>i.name==='Signal silenced'))},
{name:'Pool Champion',detail:'Clear the four-opponent ladder',earned:has('pool','LADDER','4/4')},
{name:'Chess Ladder Champion',detail:'Clear the four difficulty presets',earned:has('chess','LADDER','4/4')}
]}
return {games,wings,shirts,skins,hairs,initial,validProfile,valid,read,exhibit,collect,summary,milestones}
}
