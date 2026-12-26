// Variables used by Scriptable.
// icon-color: deep-blue; icon-glyph: plane;
// @pocket-arcade {"title":"Pocket Squadron","genre":"Arcade shooter","icon":"space"}
// POCKET SQUADRON — Campaign + post-game arcade modes | development build 0.7.0
// Original aircraft, environments and fictional adversaries; no external assets.
function createSquadronEngine(random=Math.random){
 const W=320,H=480,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const ships={
  falcon:{name:"F-01 FALCON",role:"Multipurpose fighter",hp:5,speed:250,rate:.20,damage:1.25,charge:16,special:"MISSILE BARRAGE",color:"#80cbed",desc:"Twin cannons. Balanced handling. Guided missiles."},
  wraith:{name:"W-02 WRAITH",role:"Stealth interceptor",hp:3,speed:345,rate:.15,damage:.95,charge:18,special:"PHASE CLOAK",color:"#b5a6ff",desc:"Rapid precision cannon. Cloak grants six seconds of protection."},
  titan:{name:"T-03 TITAN",role:"Heavy assault aircraft",hp:8,speed:177,rate:.33,damage:1.25,charge:22,special:"CLUSTER BURST",color:"#e3c17c",desc:"Wide four-gun spread. Heavy armor. Clears nearby threats."},
  viper:{name:"V-04 VIPER",role:"Precision rail fighter",hp:4,speed:288,rate:.30,damage:2.6,charge:19,special:"RAIL LANCE",color:"#a7efb7",desc:"Piercing linear cannon. Hold the firing line to slice armor with Rail Lance."},
  tempest:{name:"T-05 TEMPEST",role:"Electric attack craft",hp:5,speed:230,rate:.28,damage:1.15,charge:21,special:"CHAIN STORM",color:"#f1c0fa",desc:"Arcing electric rounds. Chain Storm jumps between up to eight targets."},
  barracuda:{name:"B-06 BARRACUDA",role:"Guided missile fighter",hp:5,speed:210,rate:.42,damage:1.9,charge:24,special:"MISSILE SWARM",color:"#f6aa85",desc:"Twin seeking missiles. Releases a huge swarm of guided projectiles."},
  phantom:{name:"P-07 PHANTOM",role:"Holographic strike fighter",hp:4,speed:305,rate:.19,damage:1.15,charge:20,special:"MIRROR FLIGHT",color:"#9bc4fa",desc:"Agile pulse cannons. Two holographic wingmen attract fire and shoot for seven seconds."},
  cyclone:{name:"C-08 CYCLONE",role:"Rotary weapons fighter",hp:5,speed:235,rate:.24,damage:1.15,charge:22,special:"CYCLONE BARRAGE",color:"#ffc58e",desc:"Forward gun and rotating side cannons. A sustained 360-degree special."},
  sentinel:{name:"S-09 SENTINEL",role:"Defensive energy fighter",hp:6,speed:195,rate:.25,damage:1.2,charge:25,special:"ABSORB & RELEASE",color:"#a4ecdf",desc:"Regenerating shield. Absorb nearby projectiles, then release their energy in a burst."},
  inferno:{name:"I-10 INFERNO",role:"Close-range plasma fighter",hp:7,speed:255,rate:.18,damage:2.6,charge:19,special:"PLASMA NOVA",color:"#ff996b",desc:"Short-lived plasma rounds hit hardest up close. A wide, advancing plasma wave burns through enemies."},
  eclipse:{name:"E-11 ECLIPSE",role:"Beam weapons specialist",hp:4,speed:225,rate:.36,damage:2.8,charge:22,special:"SOLAR LANCE",color:"#d6b8ff",desc:"Twin piercing beam emitters. Charges a broad, sustained energy lance that cuts through the firing lane."},
  sovereign:{name:"S-12 SOVEREIGN",role:"Experimental multi-role fighter",hp:6,speed:265,rate:.25,damage:1.45,charge:26,special:"ARSENAL OVERDRIVE",color:"#f4dda0",desc:"Alternates rail, spread and homing fire. Overdrive combines all three weapon systems for eight seconds."}
 };
 const types={
  scout:{hp:2,w:18,h:22,speed:74,score:100,rate:2.5},
  interceptor:{hp:3,w:20,h:24,speed:115,score:150,rate:2.1},
  helicopter:{hp:6,w:26,h:26,speed:50,score:200,rate:1.65},
  gunboat:{hp:8,w:25,h:38,speed:42,score:250,rate:1.45},
  bomber:{hp:12,w:33,h:28,speed:48,score:300,rate:2.0},
  turret:{hp:9,w:20,h:20,speed:34,score:220,rate:1.3},
  frigate:{hp:150,w:88,h:76,speed:30,score:1500,rate:.85},
  rover:{hp:8,w:25,h:30,speed:40,score:230,rate:1.7},
  drone:{hp:3,w:19,h:18,speed:85,score:140,rate:1.45},
  gunship:{hp:14,w:34,h:33,speed:49,score:340,rate:1.65},
  crawler:{hp:175,w:90,h:82,speed:30,score:1700,rate:.95},
  skyfort:{hp:195,w:96,h:72,speed:35,score:1900,rate:.79},
  skimmer:{hp:4,w:25,h:17,speed:101,score:170,rate:1.7},
  sentry:{hp:10,w:27,h:27,speed:38,score:280,rate:1.45},
  iceboat:{hp:11,w:25,h:42,speed:40,score:290,rate:1.6},
  railguard:{hp:210,w:64,h:90,speed:32,score:2100,rate:.85},
  icewarden:{hp:230,w:96,h:80,speed:31,score:2300,rate:.85},
  ember:{hp:5,w:22,h:22,speed:100,score:180,rate:1.5},
  foundry:{hp:15,w:32,h:34,speed:40,score:350,rate:1.6},
  satellite:{hp:7,w:30,h:20,speed:63,score:240,rate:1.65},
  forgeguard:{hp:250,w:94,h:90,speed:31,score:2500,rate:.9},
  orbitguard:{hp:265,w:100,h:80,speed:31,score:2700,rate:.83},
  deckfighter:{hp:5,w:26,h:23,speed:125,score:210,rate:1.6},
  destroyer:{hp:16,w:30,h:47,speed:48,score:370,rate:1.6},
  stormjet:{hp:6,w:29,h:27,speed:107,score:240,rate:1.35},
  drilltank:{hp:16,w:32,h:39,speed:42,score:390,rate:1.4},
  carrierescort:{hp:280,w:104,h:86,speed:30,score:2900,rate:.82},
  stormguard:{hp:295,w:100,h:83,speed:33,score:3100,rate:.80},
  tunnelguard:{hp:305,w:104,h:90,speed:30,score:3300,rate:.80},
  junglewing:{hp:7,w:28,h:26,speed:108,score:260,rate:1.4},
  mirrorpod:{hp:11,w:32,h:27,speed:57,score:330,rate:1.5},
  salvage:{hp:13,w:33,h:34,speed:50,score:365,rate:1.4},
  bastiondrone:{hp:10,w:29,h:30,speed:82,score:350,rate:1.45},
  royalguard:{hp:14,w:34,h:33,speed:92,score:420,rate:1.4},
  junglefort:{hp:320,w:108,h:88,speed:30,score:3500,rate:.82},
  solarfort:{hp:335,w:108,h:90,speed:30,score:3700,rate:.82},
  scrapfort:{hp:350,w:110,h:88,speed:30,score:3900,rate:.78},
  gatefort:{hp:370,w:112,h:94,speed:30,score:4100,rate:.78},
  crownfort:{hp:390,w:114,h:94,speed:30,score:4400,rate:.76}
 };
 const modes={CADET:{enemySpeed:.78,damage:.80,health:.85},ACE:{enemySpeed:1,damage:1,health:1},VETERAN:{enemySpeed:1.23,damage:1.22,health:1.26}};
 const timeline=[
  [3,"scout",5,"vee"],[10,"scout",6,"line"],[17,"interceptor",4,"cross"],[24,"gunboat",3,"line"],[29,"helicopter",3,"sweep"],[36,"scout",7,"vee"],[42,"bomber",2,"line"],[46,"interceptor",5,"cross"],
  [53,"turret",4,"line"],[60,"gunboat",3,"line"],[65,"helicopter",4,"sweep"],[72,"scout",6,"vee"],[77,"bomber",3,"line"],[82,"interceptor",5,"cross"],
  [90,"frigate",1,"center","MINIBOSS · IRONCLAD"],[100,"scout",5,"vee"],[107,"gunboat",4,"line"],[114,"helicopter",4,"sweep"],[121,"turret",4,"line"],[127,"bomber",3,"line"],[133,"interceptor",6,"cross"],[140,"scout",7,"vee"],[148,"gunboat",3,"line"],[155,"bomber",3,"line"]
 ];
 const desertTimeline=[
  [3,"scout",6,"vee"],[9,"rover",4,"line"],[16,"interceptor",5,"cross"],[23,"turret",5,"line"],[30,"drone",6,"sweep"],[37,"bomber",3,"line"],[45,"rover",5,"line"],[52,"gunship",3,"vee"],[60,"interceptor",6,"cross"],[68,"crawler",1,"center","MINIBOSS · SANDCRUSHER"],[78,"drone",6,"sweep"],[85,"rover",5,"line"],[94,"turret",5,"line"],[101,"gunship",4,"vee"],[109,"bomber",4,"line"],[117,"interceptor",6,"cross"],[125,"rover",5,"line"],[132,"drone",7,"sweep"],[140,"gunship",4,"line"],[148,"bomber",3,"vee"]
 ];
 const mountainTimeline=[
  [3,"drone",7,"vee"],[11,"interceptor",6,"cross"],[18,"gunship",3,"sweep"],[25,"turret",5,"line"],[33,"helicopter",5,"sweep"],[40,"drone",7,"line"],[48,"bomber",4,"vee"],[56,"interceptor",7,"cross"],[64,"skyfort",1,"center","MINIBOSS · STRATOFORT"],[75,"gunship",4,"line"],[83,"drone",8,"sweep"],[91,"turret",5,"line"],[98,"interceptor",7,"cross"],[106,"helicopter",5,"sweep"],[114,"bomber",5,"line"],[122,"gunship",4,"vee"],[131,"drone",8,"sweep"],[140,"interceptor",7,"cross"],[148,"bomber",5,"line"],[156,"gunship",4,"vee"]
 ];
 const cityTimeline=[
  [3,"skimmer",7,"vee"],[10,"sentry",5,"line"],[17,"drone",8,"sweep"],[24,"interceptor",6,"cross"],[31,"gunship",4,"line"],[38,"sentry",4,"sweep"],[45,"skimmer",7,"cross"],[52,"bomber",4,"vee"],[60,"railguard",1,"center","MINIBOSS · SWITCHBACK"],[72,"drone",8,"line"],[80,"skimmer",8,"sweep"],[87,"sentry",5,"line"],[94,"gunship",5,"vee"],[103,"interceptor",7,"cross"],[112,"bomber",4,"line"],[120,"skimmer",8,"vee"],[128,"sentry",6,"line"],[137,"drone",9,"sweep"],[146,"gunship",5,"line"],[155,"interceptor",8,"cross"]
 ];
 const iceTimeline=[
  [3,"iceboat",4,"line"],[11,"drone",7,"vee"],[18,"skimmer",6,"cross"],[25,"helicopter",5,"sweep"],[32,"iceboat",5,"line"],[40,"sentry",5,"line"],[48,"bomber",4,"vee"],[56,"gunship",4,"sweep"],[65,"icewarden",1,"center","MINIBOSS · ICEWARDEN"],[76,"iceboat",5,"line"],[84,"drone",9,"sweep"],[92,"interceptor",7,"cross"],[101,"gunship",5,"line"],[109,"sentry",6,"line"],[118,"iceboat",5,"vee"],[127,"skimmer",8,"cross"],[136,"bomber",5,"line"],[145,"drone",9,"vee"],[154,"gunship",5,"sweep"],[162,"iceboat",5,"line"]
 ];
 const forgeTimeline=[
  [3,"ember",7,"vee"],[10,"foundry",4,"line"],[18,"gunship",4,"sweep"],[26,"ember",8,"cross"],[34,"turret",5,"line"],[43,"foundry",5,"vee"],[51,"bomber",5,"line"],[61,"forgeguard",1,"center","MINIBOSS · CRUCIBLE"],[74,"ember",9,"sweep"],[83,"foundry",5,"line"],[92,"interceptor",8,"cross"],[101,"sentry",5,"line"],[111,"gunship",5,"vee"],[122,"ember",9,"cross"],[132,"foundry",6,"line"],[142,"bomber",5,"vee"],[153,"ember",9,"vee"],[165,"gunship",5,"sweep"]
 ];
 const orbitTimeline=[
  [3,"satellite",5,"line"],[12,"interceptor",7,"cross"],[22,"drone",9,"vee"],[31,"satellite",6,"sweep"],[41,"gunship",5,"line"],[51,"bomber",5,"vee"],[63,"orbitguard",1,"center","MINIBOSS · PARALLAX"],[76,"satellite",7,"line"],[86,"drone",9,"cross"],[96,"interceptor",8,"sweep"],[107,"gunship",5,"vee"],[118,"satellite",7,"sweep"],[129,"bomber",6,"line"],[140,"drone",10,"vee"],[151,"satellite",7,"line"],[162,"gunship",6,"cross"],[171,"interceptor",8,"vee"]
 ];
 const navyTimeline=[
  [3,"deckfighter",7,"vee"],[11,"destroyer",4,"line"],[20,"deckfighter",8,"pincer"],[29,"gunboat",5,"line"],[38,"bomber",5,"stagger"],[47,"destroyer",5,"line"],[56,"deckfighter",8,"cross"],[66,"carrierescort",1,"center","MINIBOSS · CUTLASS"],[79,"deckfighter",9,"vee"],[88,"destroyer",5,"line"],[98,"gunship",5,"pincer"],[108,"deckfighter",9,"stagger"],[118,"gunboat",6,"line"],[129,"bomber",5,"vee"],[139,"destroyer",6,"line"],[150,"deckfighter",10,"pincer"],[161,"gunship",5,"sweep"],[173,"destroyer",5,"line"]
 ];
 const stormTimeline=[
  [3,"stormjet",8,"pincer"],[12,"drone",9,"vee"],[22,"interceptor",8,"cross"],[32,"stormjet",9,"stagger"],[43,"gunship",5,"sweep"],[53,"bomber",5,"line"],[64,"stormguard",1,"center","MINIBOSS · THUNDERCLAP"],[77,"stormjet",9,"vee"],[87,"interceptor",8,"pincer"],[97,"gunship",6,"line"],[108,"drone",10,"stagger"],[119,"stormjet",10,"cross"],[130,"bomber",6,"vee"],[140,"interceptor",9,"sweep"],[151,"stormjet",10,"pincer"],[162,"gunship",6,"line"],[175,"stormjet",10,"stagger"]
 ];
 const tunnelTimeline=[
  [3,"drilltank",4,"line"],[13,"sentry",6,"stagger"],[23,"ember",9,"pincer"],[33,"drilltank",5,"line"],[43,"gunship",5,"vee"],[53,"turret",6,"stagger"],[65,"tunnelguard",1,"center","MINIBOSS · BORER"],[79,"drilltank",5,"line"],[89,"ember",10,"cross"],[100,"sentry",6,"stagger"],[110,"gunship",6,"pincer"],[121,"drilltank",6,"line"],[132,"bomber",6,"vee"],[143,"ember",10,"pincer"],[154,"drilltank",6,"stagger"],[166,"gunship",6,"line"],[179,"sentry",6,"stagger"]
 ];
 const jungleTimeline=[
  [3,"junglewing",9,"vee"],[12,"rover",6,"line"],[23,"junglewing",9,"pincer"],[34,"helicopter",6,"sweep"],[44,"turret",6,"stagger"],[55,"gunship",6,"vee"],[66,"junglefort",1,"center","MINIBOSS · CANOPY"],[81,"junglewing",10,"cross"],[92,"drilltank",5,"line"],[103,"helicopter",6,"stagger"],[114,"junglewing",10,"pincer"],[125,"sentry",6,"line"],[136,"bomber",6,"vee"],[147,"junglewing",10,"cross"],[158,"gunship",6,"sweep"],[171,"rover",7,"line"],[183,"junglewing",10,"vee"]
 ];
 const solarTimeline=[
  [3,"mirrorpod",6,"line"],[13,"interceptor",9,"cross"],[24,"mirrorpod",7,"stagger"],[35,"drone",10,"vee"],[46,"gunship",6,"pincer"],[57,"mirrorpod",7,"line"],[70,"solarfort",1,"center","MINIBOSS · PRISM"],[84,"mirrorpod",7,"stagger"],[95,"stormjet",9,"pincer"],[106,"bomber",6,"line"],[118,"mirrorpod",8,"vee"],[130,"drone",10,"cross"],[142,"gunship",6,"stagger"],[154,"mirrorpod",8,"line"],[166,"interceptor",10,"pincer"],[178,"mirrorpod",8,"sweep"],[190,"gunship",7,"vee"]
 ];
 const scrapTimeline=[
  [3,"salvage",6,"line"],[14,"ember",10,"pincer"],[25,"salvage",7,"stagger"],[36,"skimmer",10,"cross"],[47,"gunship",6,"vee"],[59,"salvage",7,"line"],[72,"scrapfort",1,"center","MINIBOSS · SCAVENGER"],[86,"salvage",7,"stagger"],[97,"deckfighter",10,"pincer"],[108,"drilltank",6,"line"],[120,"salvage",8,"vee"],[132,"bomber",6,"stagger"],[144,"skimmer",10,"cross"],[156,"salvage",8,"line"],[168,"gunship",7,"pincer"],[180,"ember",10,"vee"],[194,"salvage",8,"sweep"]
 ];
 const gateTimeline=[
  [3,"bastiondrone",8,"line"],[13,"sentry",7,"stagger"],[24,"bastiondrone",9,"pincer"],[35,"drilltank",6,"line"],[46,"gunship",7,"vee"],[58,"bastiondrone",9,"cross"],[70,"gatefort",1,"center","MINIBOSS · RAMPART"],[85,"bastiondrone",10,"vee"],[96,"turret",7,"line"],[107,"royalguard",7,"pincer"],[119,"bastiondrone",10,"stagger"],[131,"salvage",7,"line"],[143,"gunship",7,"vee"],[155,"royalguard",8,"pincer"],[167,"bastiondrone",10,"cross"],[180,"sentry",7,"stagger"],[194,"royalguard",8,"line"]
 ];
 const dawnTimeline=[
  [3,"royalguard",8,"vee"],[13,"deckfighter",10,"pincer"],[24,"royalguard",8,"cross"],[35,"stormjet",10,"stagger"],[46,"gunship",7,"line"],[58,"royalguard",9,"vee"],[71,"crownfort",1,"center","MINIBOSS · REGENT"],[86,"royalguard",9,"pincer"],[97,"satellite",8,"stagger"],[108,"deckfighter",10,"cross"],[119,"royalguard",9,"line"],[131,"bomber",7,"vee"],[143,"stormjet",10,"pincer"],[155,"royalguard",10,"stagger"],[167,"gunship",7,"line"],[179,"royalguard",10,"cross"],[191,"deckfighter",10,"vee"],[204,"royalguard",10,"pincer"]
 ];
 const missions={
  1:{name:"OPERATION BREAKWATER",short:"BREAKWATER",area:"Coastal advance",boss:"LEVIATHAN",miniboss:"IRONCLAD",theme:"ocean",timeline,end:160,force:175,core:280,parts:[["PORT TURRET",-57,-29,32,28,46],["STARBOARD TURRET",57,-29,32,28,46],["PORT BATTERY",-57,20,30,36,55],["STARBOARD BATTERY",57,20,30,36,55],["FORWARD TURRET",0,-55,32,28,54],["HANGAR",0,43,42,29,62]]},
  2:{name:"OPERATION DUST MERIDIAN",short:"DUST MERIDIAN",area:"Desert canyon siege",boss:"BASTION",miniboss:"SANDCRUSHER",theme:"desert",timeline:desertTimeline,end:154,force:169,core:330,parts:[["LEFT TREAD",-64,20,27,64,72],["RIGHT TREAD",64,20,27,64,72],["SIEGE CANNON",0,-53,36,35,81],["LEFT ROCKET POD",-43,-37,25,28,56],["RIGHT ROCKET POD",43,-37,25,28,56],["COOLANT ARRAY",0,49,38,25,65]]},
  3:{name:"OPERATION SKY CITADEL",short:"SKY CITADEL",area:"High-altitude mountain fortress",boss:"MANTICORE",miniboss:"STRATOFORT",theme:"mountain",timeline:mountainTimeline,end:162,force:180,core:390,parts:[["LEFT ENGINE",-68,20,30,43,68],["RIGHT ENGINE",68,20,30,43,68],["LEFT PULSE WING",-63,-35,32,28,60],["RIGHT PULSE WING",63,-35,32,28,60],["FORWARD ARRAY",0,-48,39,29,84],["DRONE BAY",0,49,42,30,80]]},
  4:{name:"OPERATION BLACKOUT",short:"BLACKOUT",area:"Neon industrial metropolis",boss:"GOLIATH",miniboss:"SWITCHBACK",theme:"city",timeline:cityTimeline,end:162,force:179,core:415,parts:[["SIGNAL CAR",0,26,44,35,66],["FLAK CAR",0,68,48,35,83],["PULSE CAR",0,110,48,35,87],["DRONE CAR",0,152,48,35,78],["GUARD CAR",0,194,48,35,82]]},
  5:{name:"OPERATION WHITEOUT",short:"WHITEOUT",area:"Arctic sea & research ruins",boss:"KRAKEN",miniboss:"ICEWARDEN",theme:"ice",timeline:iceTimeline,end:168,force:186,core:440,parts:[["LEFT CLAW",-65,-35,36,32,75],["RIGHT CLAW",65,-35,36,32,75],["LEFT ARM",-85,12,30,38,72],["RIGHT ARM",85,12,30,38,72],["LEFT TENDRIL",-54,70,28,40,65],["RIGHT TENDRIL",54,70,28,40,65]]},
  6:{name:"OPERATION EMBERFALL",short:"EMBERFALL",area:"Volcanic industrial foundry",boss:"COLOSSUS",miniboss:"CRUCIBLE",theme:"forge",timeline:forgeTimeline,end:174,force:190,core:470,parts:[["LEFT HAMMER",-76,25,34,43,80],["RIGHT HAMMER",76,25,34,43,80],["LEFT VENT",-42,-35,30,28,70],["RIGHT VENT",42,-35,30,28,70],["FURNACE",-0,-58,48,30,95],["COOLANT BANK",0,65,42,30,83]]},
  7:{name:"OPERATION EVENT HORIZON",short:"EVENT HORIZON",area:"Orbital defense perimeter",boss:"ZENITH",miniboss:"PARALLAX",theme:"orbit",timeline:orbitTimeline,end:181,force:198,core:520,parts:[["ARRAY A",78,0,32,28,85],["ARRAY B",39,52,32,28,85],["ARRAY C",-39,52,32,28,85],["ARRAY D",-78,0,32,28,85],["ARRAY E",-39,-52,32,28,85],["ARRAY F",39,-52,32,28,85]]},
  8:{name:"OPERATION IRON TIDE",short:"IRON TIDE",area:"Sunset naval armada",boss:"DREADNOUGHT",miniboss:"CUTLASS",theme:"navy",timeline:navyTimeline,end:184,force:201,core:545,parts:[["PORT FLAK",-75,-22,32,36,89],["STARBOARD FLAK",75,-22,32,36,89],["FORWARD CATAPULT",-38,-64,48,24,95],["AFT CATAPULT",-36,53,48,24,95],["BRIDGE",38,-61,35,32,105],["MISSILE BANK",46,51,40,35,95],["HANGAR LIFT",0,85,40,30,90]]},
  9:{name:"OPERATION THUNDERHEAD",short:"THUNDERHEAD",area:"Stormfront aerial assault",boss:"TYPHON",miniboss:"THUNDERCLAP",theme:"storm",timeline:stormTimeline,end:186,force:205,core:570,parts:[["PORT ESCORT",-92,-38,36,30,95],["STARBOARD ESCORT",92,-38,36,30,95],["PORT ENGINE",-57,40,36,42,100],["STARBOARD ENGINE",57,40,36,42,100],["STORM ARRAY",0,-61,42,30,108],["REACTOR COIL",0,64,44,30,105]]},
  10:{name:"OPERATION DEEPSTRIKE",short:"DEEPSTRIKE",area:"Subterranean machine complex",boss:"CERBERUS",miniboss:"BORER",theme:"tunnel",timeline:tunnelTimeline,end:190,force:210,core:600,parts:[["LEFT HEAD",-74,-20,42,35,115],["CENTER HEAD",0,-45,44,36,125],["RIGHT HEAD",74,-20,42,35,115],["LEFT NECK",-55,48,32,38,93],["CENTER NECK",0,73,35,32,105],["RIGHT NECK",55,48,32,38,93]]},
  11:{name:"OPERATION GREEN VEIL",short:"GREEN VEIL",area:"Rainforest river & ruins",boss:"BEHEMOTH",miniboss:"CANOPY",theme:"jungle",timeline:jungleTimeline,end:193,force:213,core:625,parts:[["FRONT LEFT LEG",-80,-40,31,38,112],["FRONT RIGHT LEG",80,-40,31,38,112],["REAR LEFT LEG",-80,46,31,38,112],["REAR RIGHT LEG",80,46,31,38,112],["SIEGE TURRET",0,-58,47,33,125],["DRONE HATCH",0,62,44,30,115]]},
  12:{name:"OPERATION MIRAGE",short:"MIRAGE",area:"Salt basin & solar arrays",boss:"HELIOSTAT",miniboss:"PRISM",theme:"solar",timeline:solarTimeline,end:199,force:218,core:650,parts:[["MIRROR A",-73,-46,43,32,112],["MIRROR B",73,-46,43,32,112],["MIRROR C",-86,30,43,32,112],["MIRROR D",86,30,43,32,112],["FOCUS ARRAY",0,-60,45,29,135],["CAPACITOR",0,64,42,30,125]]},
  13:{name:"OPERATION BONEFIELD",short:"BONEFIELD",area:"Derelict aircraft graveyard",boss:"REVENANT",miniboss:"SCAVENGER",theme:"scrap",timeline:scrapTimeline,end:203,force:223,core:680,parts:[["LEFT FORGE",-61,-42,40,36,125],["LEFT TURRET",-76,13,33,33,112],["LEFT DRIVE",-62,59,41,35,125],["RIGHT FORGE",61,-42,40,36,125],["RIGHT TURRET",76,13,33,33,112],["RIGHT DRIVE",62,59,41,35,125]]},
  14:{name:"OPERATION IRON GATE",short:"IRON GATE",area:"Fortified command perimeter",boss:"AEGIS",miniboss:"RAMPART",theme:"fortress",timeline:gateTimeline,end:204,force:224,core:720,parts:[["LEFT FIELD NODE",-79,37,35,35,115],["RIGHT FIELD NODE",79,37,35,35,115],["LEFT CANNON",-74,-41,40,38,132],["RIGHT CANNON",74,-41,40,38,132],["CENTRAL BATTERY",0,-59,50,31,145],["GATE MOTOR",0,69,49,33,130]]},
  15:{name:"OPERATION LAST DAWN",short:"LAST DAWN",area:"Dawn above the command citadel",boss:"MONARCH",miniboss:"REGENT",theme:"dawn",timeline:dawnTimeline,end:216,force:235,core:860,parts:[["LEFT ENGINE",-93,45,34,47,140],["RIGHT ENGINE",93,45,34,47,140],["LEFT LANCE",-85,-35,37,38,132],["RIGHT LANCE",85,-35,37,38,132],["CROWN ARRAY",0,-76,52,36,155],["LEFT HANGAR",-41,11,39,37,130],["RIGHT HANGAR",41,11,39,37,130],["REACTOR LOCK",0,78,48,33,145]]}
 };
 const rankValue={"—":0,B:1,A:2,S:3};
 function initialSave(){return {version:1,ship:"falcon",difficulty:"CADET",mission:1,bestScore:0,bestByShip:Object.fromEntries(Object.keys(ships).map(k=>[k,0])),clears:0,flights:0,bestTime:null,bestRank:"—",last:null,reported:[],missionRecords:{},clearedMissions:[],legacyImported:false,arcadeRecords:{},arcadeReported:[],arcadeLast:null}}
 function recordKey(m,d,s){return m+"|"+d+"|"+s}
 function migrate(s){
  if(!s.missionRecords){s.missionRecords={};s.clearedMissions=(s.clears>0)?[1]:[];s.legacyImported=!!s.clears;
   // Old format kept only the last result; do not fabricate earlier per-aircraft ranks.
   const a=s.last;if(a&&a.phase==="cleared"&&ships[a.ship]&&modes[a.difficulty]&&rankValue[a.rank]){
    s.missionRecords[recordKey(1,a.difficulty,a.ship)]={bestScore:a.score,bestRank:a.rank,bestTime:a.time,clears:1};
   }
  }
  if(!Array.isArray(s.clearedMissions))s.clearedMissions=[];
  for(const k of Object.keys(ships))if(!Number.isFinite(s.bestByShip[k]))s.bestByShip[k]=0;
  if(!s.arcadeRecords)s.arcadeRecords={};if(!Array.isArray(s.arcadeReported))s.arcadeReported=[];if(!s.arcadeLast)s.arcadeLast=null;
  if(!missions[s.mission])s.mission=1;return s
 }
 function missionUnlocked(s,m){return m===1||s.clearedMissions.includes(m-1)}
 const playModes={campaign:"CAMPAIGN",survival:"SURVIVAL",bossrush:"BOSS RUSH"};
 function modeUnlocked(s,mode){return mode==="campaign"||((mode==="survival"||mode==="bossrush")&&Object.keys(missions).every(m=>s.clearedMissions.includes(Number(m))))}
 function arcadeKey(mode,d,ship){return mode+"|"+d+"|"+ship}
 function arcadeRecord(s,mode,d,ship){return s.arcadeRecords[arcadeKey(mode,d,ship)]||{bestScore:0,bestProgress:0,bestTime:null,longest:0,bestRank:"—",attempts:0,clears:0}}
 const scaleHP=r=>r.playMode==="survival"?1+Math.min(2,(r.wave-1)*.035):1;
 const scaleSpeed=r=>r.playMode==="survival"?1+Math.min(.60,(r.wave-1)*.012):1;
 const shipGate={viper:1,tempest:2,barracuda:3,phantom:4,cyclone:5,sentinel:5,inferno:6,eclipse:7,sovereign:7};
 function shipUnlocked(s,k){if(!ships[k])return false;if(k==="sovereign")return s.clearedMissions.includes(7)&&Object.keys(s.missionRecords).some(key=>/^[67]\|/.test(key)&&s.missionRecords[key].bestRank==="S");if(k==="sentinel")return s.clearedMissions.includes(5)&&Object.keys(s.missionRecords).some(key=>/^[45]\|/.test(key)&&s.missionRecords[key].bestRank==="S");return !shipGate[k]||s.clearedMissions.includes(shipGate[k])}
 function unlockHint(k){return k==="sovereign"?"CLEAR 07 + S ON 06/07":k==="sentinel"?"CLEAR 05 + S ON 04/05":"CLEAR "+String(shipGate[k]||1).padStart(2,"0")}
 function newRun(ship="falcon",difficulty="CADET",id=Date.now().toString(36)+"-"+Math.floor(random()*1e9).toString(36),mission=1,playMode="campaign"){
  if(!playModes[playMode])playMode="campaign";if(playMode!=="campaign")mission=1;
  ship=ships[ship]?ship:"falcon";difficulty=modes[difficulty]?difficulty:"CADET";mission=missions[mission]?Number(mission):1;const s=ships[ship];
  return {id,ship,difficulty,mission,playMode,wave:1,wavesCleared:0,bossesDefeated:0,arcadeWait:2,waveStart:0,waveActive:false,waveDuration:0,wavePlan:[],phase:"playing",time:0,score:0,kills:0,hp:s.hp,maxHP:s.hp,weapon:playMode==="bossrush"?2:1,charge:1,shield:ship==="sentinel"?1:0,inv:2,cloak:0,x:W/2,y:H-65,tx:W/2,ty:H-65,fire:0,events:0,spawnQueue:[],enemies:[],shots:[],hostile:[],drops:[],particles:[],boss:null,notice:playMode==="campaign"?missions[mission].name:playModes[playMode],noticeTime:3,nextId:1,combo:0,comboTime:0,maxCombo:0,shake:0,flash:0,sound:[],bossSpawned:false,winTimer:0,damageTaken:0,lance:0,lanceTick:0,arcs:[],decoy:0,decoyFire:0,decoys:[],spin:0,spinFire:0,absorb:0,stored:0,shieldTimer:0,pulse:0,detach:[],nova:0,overdrive:0,volley:0,solar:0,solarTick:0,solarCharge:0,hazards:[],hazardEvent:0};
 }
 const tell=(r,s,t=2.5)=>{r.notice=s;r.noticeTime=t};
 const sound=(r,s)=>{if(r.sound.length<8)r.sound.push(s)};
 function target(r,x,y){r.tx=clamp(x,16,W-16);r.ty=clamp(y,r.boss?(r.boss.kind==="city"?305:r.boss.kind==="navy"?248:r.boss.kind==="dawn"?260:210):100,H-18)}
 const motionX=1.22,motionDown=1.18;
 function motion(r,dt){const dx=r.tx-r.x,dy=r.ty-r.y,dyGain=dy>0?motionDown:1,l=Math.hypot(dx/motionX,dy/dyGain);if(l){const f=Math.min(1,ships[r.ship].speed*dt/l);r.x+=dx*f;r.y+=dy*f}}
 function dragBy(r,dx,dy){
  // Incremental gestures discard out-of-bounds displacement; reversing direction cancels the old target backlog.
  const x=dx&&dx*(r.tx-r.x)<0?r.x:r.tx,y=dy&&dy*(r.ty-r.y)<0?r.y:r.ty;
  target(r,x+dx*1.13,y+dy*1.13)
 }
 function burst(r,x,y,color,n=15,force=1){
  for(let i=0;i<n;i++){const a=random()*Math.PI*2,v=(22+random()*100)*force;r.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+random()*.62,max:.9,c:color,size:1+random()*3})}
  if(r.particles.length>400)r.particles.splice(0,r.particles.length-400)
 }
 function hit(r,n=1){
  if(r.phase!=="playing"||r.inv>0||r.cloak>0)return;
  if(r.shield){r.shield--;sound(r,"shield")}else{r.hp-=n;r.damageTaken+=n;sound(r,"hit")}
  r.shieldTimer=0;r.inv=1.1;r.combo=0;r.shake=7;r.flash=.15;burst(r,r.x,r.y,"#ffad69",24);
  if(r.hp<=0){r.hp=0;r.phase="down";burst(r,r.x,r.y,"#ffd883",65,1.8);sound(r,"boom")}
 }
 function spawn(r,kind,x,dir=1){const t=types[kind],m=modes[r.difficulty];r.enemies.push({id:r.nextId++,kind,x,y:-t.h,bx:x,dir,age:0,hp:Math.ceil(t.hp*m.health*scaleHP(r)),maxHP:Math.ceil(t.hp*m.health*scaleHP(r)),w:t.w,h:t.h,fire:.5+random()*t.rate,hit:0})}
 function formation(r,kind,n,pattern){
  for(let i=0;i<n;i++){let x=n===1?160:38+i*(244/(n-1)),delay=i*.20,dir=i%2?1:-1;
   if(pattern==="cross"){x=i%2?W-26:26;delay=i*.38}
   if(pattern==="vee"){delay=Math.abs(i-(n-1)/2)*.21}
   if(pattern==="sweep"){x=32+i*(256/Math.max(1,n-1));delay=i*.45}
   if(pattern==="pincer"){x=i%2?W-28-(Math.floor(i/2)%3)*24:28+(Math.floor(i/2)%3)*24;delay=Math.floor(i/2)*.45;dir=i%2?-1:1}
   if(pattern==="stagger"){x=36+(i%2?n-1-Math.floor(i/2):Math.floor(i/2))*(248/Math.max(1,n-1));delay=i*.42;dir=i%2?1:-1}
   r.spawnQueue.push({at:r.time+delay,kind,x,dir})
  }
 }
 function projectile(r,x,y,vx,vy,dmg,opts={}){r.shots.push({x,y,vx,vy,dmg,pierce:opts.pierce||1,kind:opts.kind||"bolt",hits:[],life:opts.life||2.5,homing:!!opts.homing})}
 function fire(r){
  const p=ships[r.ship],n=r.weapon;
  if(r.ship==="falcon"){for(const x of [-7,7])projectile(r,r.x+x,r.y-10,0,-455,p.damage);if(n>=2)projectile(r,r.x,r.y-16,0,-490,p.damage);if(n>=3)for(const v of [-65,65])projectile(r,r.x+v/10,r.y-8,v,-420,p.damage)}
  if(r.ship==="wraith"){projectile(r,r.x,r.y-15,0,-590,p.damage*(1+.32*(n-1)),{pierce:n,kind:"rail"});if(n===3)for(const v of [-36,36])projectile(r,r.x,r.y-10,v,-540,p.damage,{kind:"rail"})}
  if(r.ship==="titan"){for(const v of [-95,-30,30,95])projectile(r,r.x+v/9,r.y-8,v,-365,p.damage*(1+.18*(n-1)),{kind:"heavy"});if(n>=2)projectile(r,r.x,r.y-13,0,-380,p.damage*1.5,{kind:"heavy",pierce:2});if(n===3)for(const v of [-155,155])projectile(r,r.x+v/12,r.y-6,v,-335,p.damage,{kind:"heavy"})}
  if(r.ship==="viper"){projectile(r,r.x,r.y-16,0,-660,p.damage*(1+.28*(n-1)),{pierce:3+n,kind:"rail"});if(n>=2)for(const x of [-5,5])projectile(r,r.x+x,r.y-13,0,-590,p.damage*.5,{pierce:2,kind:"rail"})}
  if(r.ship==="tempest"){for(const v of [-88,0,88])projectile(r,r.x+v/12,r.y-12,v,-390,p.damage*(1+.18*(n-1)),{kind:"spark",pierce:n});if(n>=2)for(const v of [-150,150])projectile(r,r.x,r.y-7,v,-345,p.damage*.65,{kind:"spark"})}
  if(r.ship==="barracuda"){for(let i=0;i<n+1;i++){const v=(i-n/2)*75;projectile(r,r.x+v/10,r.y-6,v,-220,p.damage,{kind:"missile",homing:true,life:3.8})}}
  if(r.ship==="phantom"){for(const x of [-7,7])projectile(r,r.x+x,r.y-12,0,-490,p.damage,{kind:"pulse"});if(n>=2)projectile(r,r.x,r.y-16,0,-580,p.damage*1.1,{kind:"pulse",pierce:2});if(n===3)for(const v of [-72,72])projectile(r,r.x,r.y-10,v,-450,p.damage*.8,{kind:"pulse"})}
  if(r.ship==="cyclone"){projectile(r,r.x,r.y-14,0,-455,p.damage*1.4,{kind:"heavy"});let a=r.time*6.8;for(let i=0;i<2+n;i++){let z=a+i*Math.PI*2/(2+n);projectile(r,r.x+Math.cos(z)*9,r.y+Math.sin(z)*9,Math.cos(z)*300,Math.sin(z)*300,p.damage,{kind:"heavy",life:1.6})}if(n>1)for(const x of [-8,8])projectile(r,r.x+x,r.y-12,0,-420,p.damage)}
  if(r.ship==="sentinel"){for(const x of [-8,8])projectile(r,r.x+x,r.y-12,0,-410,p.damage,{kind:"pulse",pierce:1+Math.floor(n/2)});if(n>=2)projectile(r,r.x,r.y-14,0,-490,p.damage*1.4,{kind:"rail"});if(n===3)for(const v of [-65,65])projectile(r,r.x,r.y-5,v,-390,p.damage*.9,{kind:"pulse"})}
  if(r.ship==="inferno"){for(const v of [-105,-45,0,45,105])projectile(r,r.x+v/13,r.y-12,v,-430,p.damage*(1+.17*(n-1)),{kind:"plasma",pierce:2,life:1.3});}
  if(r.ship==="eclipse"){for(const x of [-9,9])projectile(r,r.x+x,r.y-14,0,-650,p.damage*(1+.25*(n-1)),{kind:"beam",pierce:3+n});}
  if(r.ship==="sovereign"){let mode=r.volley++%3,all=r.overdrive>0;if(mode===0||all)projectile(r,r.x,r.y-14,0,-610,p.damage*2,{kind:"rail",pierce:3+n});if(mode===1||all)for(let i=-n;i<=n;i++)projectile(r,r.x+i*5,r.y-10,i*48,-440,p.damage,{kind:"heavy"});if(mode===2||all)for(const x of [-12,12])projectile(r,r.x+x,r.y-7,x*6,-260,p.damage*1.5,{kind:"missile",homing:true,life:4});}
  sound(r,"fire");if(r.shots.length>500)r.shots.splice(0,r.shots.length-500)
 }
 function aim(r,x,y,spread=0,speed=125,kind="orb"){
  if(r.hostile.length>=300)return;
  let t=r.decoy>0&&r.decoys.length?r.decoys.slice().sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0]:r;let a=Math.atan2(t.y-y,t.x-x)+spread;speed*=modes[r.difficulty].enemySpeed*scaleSpeed(r);
  r.hostile.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind})
 }
 function angle(r,x,y,a,speed,kind="orb"){
  if(r.hostile.length<300){speed*=modes[r.difficulty].enemySpeed*scaleSpeed(r);r.hostile.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind})}
 }
 function enemyFire(r,e){
  if(e.kind==="junglewing"){for(const a of [-.24,.24])aim(r,e.x,e.y+8,a,183);return}
  if(e.kind==="mirrorpod"){for(let i=0;i<7;i++)angle(r,e.x,e.y,.23+i*.45,143);return}
  if(e.kind==="salvage"){for(let i=-2;i<=2;i++)angle(r,e.x+i*6,e.y+10,Math.PI/2+i*.15,164,"heavy");return}
  if(e.kind==="bastiondrone"){for(let i=-1;i<=1;i++)aim(r,e.x,e.y+9,i*.22,175);return}
  if(e.kind==="royalguard"){for(let i=-2;i<=2;i++)aim(r,e.x+i*4,e.y+10,i*.12,188,"heavy");return}
  if(e.kind==="junglefort"){for(let i=-3;i<=3;i++)angle(r,e.x+i*9,e.y+30,Math.PI/2+i*.12,169,"heavy");return}
  if(e.kind==="solarfort"){for(let i=0;i<12;i++)angle(r,e.x,e.y,e.age*.9+i*Math.PI/6,148);return}
  if(e.kind==="scrapfort"){for(let i=-2;i<=2;i++){aim(r,e.x-24,e.y+24,i*.18,160);aim(r,e.x+24,e.y+24,i*.18,160)}return}
  if(e.kind==="gatefort"){let gap=Math.floor(e.age)%7;for(let i=0;i<9;i++)if(i!==gap&&i!==gap+1)angle(r,e.x-70+i*17,e.y+35,Math.PI/2,173,"heavy");return}
  if(e.kind==="crownfort"){for(let i=0;i<14;i++)angle(r,e.x,e.y,e.age*.7+i*Math.PI/7,157);return}
  if(e.kind==="deckfighter"){aim(r,e.x,e.y+8,0,190);return}
  if(e.kind==="destroyer"){for(let i=-2;i<=2;i++)aim(r,e.x+i*5,e.y+15,i*.13,147,"heavy");return}
  if(e.kind==="stormjet"){for(const a of [-.22,.22])aim(r,e.x,e.y+8,a,179);return}
  if(e.kind==="drilltank"){for(let i=-1;i<=1;i++)angle(r,e.x+i*8,e.y+12,Math.PI/2+i*.13,165,"heavy");return}
  if(e.kind==="carrierescort"){for(let i=-3;i<=3;i++)aim(r,e.x+i*9,e.y+30,i*.15,160,"heavy");return}
  if(e.kind==="stormguard"){for(let i=0;i<10;i++)angle(r,e.x,e.y,e.age*.8+i*Math.PI/5,151);return}
  if(e.kind==="tunnelguard"){let gap=Math.floor(e.age)%7;for(let i=0;i<9;i++)if(i!==gap&&i!==gap+1)angle(r,e.x-68+i*17,e.y+32,Math.PI/2,152,"heavy");return}
  if(e.kind==="ember"){for(const a of [-.14,.14])aim(r,e.x,e.y+8,a,185);return}
  if(e.kind==="foundry"){for(let i=-2;i<=2;i++)angle(r,e.x+i*6,e.y+10,Math.PI/2+i*.13,152,"heavy");return}
  if(e.kind==="satellite"){for(let i=0;i<6;i++)angle(r,e.x,e.y,e.age*1.1+i*Math.PI/3,126);return}
  if(e.kind==="forgeguard"){for(let i=-3;i<=3;i++)aim(r,e.x+i*9,e.y+35,i*.18,162,"heavy");return}
  if(e.kind==="orbitguard"){for(let i=0;i<12;i++)angle(r,e.x,e.y,e.age*.85+i*Math.PI/6,140);return}
  if(e.kind==="railguard"){for(let i=-2;i<=2;i++)angle(r,e.x+i*10,e.y+36,Math.PI/2+i*.16,148,"heavy");return}
  if(e.kind==="icewarden"){for(let i=0;i<10;i++)angle(r,e.x,e.y+28,.22+i*(Math.PI-.44)/9,132,"orb");return}
  if(e.kind==="skimmer"){aim(r,e.x,e.y+8,0,178);return}
  if(e.kind==="sentry"){for(let i=-2;i<=2;i++)angle(r,e.x,e.y+6,Math.PI/2+i*.21,112);return}
  if(e.kind==="iceboat"){for(const a of [-.25,0,.25])aim(r,e.x,e.y+10,a,126,"heavy");return}
  if(e.kind==="frigate"){for(let i=-2;i<=2;i++)aim(r,e.x,e.y+32,i*.20,145,"heavy");return}
  if(e.kind==="crawler"){for(let i=-2;i<=2;i++)angle(r,e.x+i*13,e.y+30,Math.PI/2+i*.10,145,"heavy");return}
  if(e.kind==="skyfort"){for(let i=0;i<9;i++)angle(r,e.x,e.y+20,.25+i*(Math.PI-.5)/8,135,"orb");return}
  if(e.kind==="gunship"){for(let i=-2;i<=2;i++)aim(r,e.x,e.y+14,i*.19,135,"heavy");return}
  if(e.kind==="rover"){for(let i=-1;i<=1;i++)angle(r,e.x+i*5,e.y+10,Math.PI/2+i*.18,120);return}
  if(e.kind==="drone"){aim(r,e.x,e.y,0,157);return}
  if(e.kind==="bomber"){for(let i=-1;i<=1;i++)angle(r,e.x+i*10,e.y+15,Math.PI/2+i*.25,98,"heavy");return}
  if(e.kind==="gunboat"||e.kind==="turret"){for(const a of [-.14,.14])aim(r,e.x,e.y+5,a,130);return}
  if(e.kind==="helicopter"){for(const a of [-.33,0,.33])aim(r,e.x,e.y+10,a,112);return}
  aim(r,e.x,e.y+8,0,e.kind==="interceptor"?170:125)
 }
 function drop(r,x,y,kind){r.drops.push({x,y,kind,age:0})}
 function destroy(r,e){
  if(e.dead)return;e.dead=true;r.kills++;r.combo++;r.maxCombo=Math.max(r.maxCombo,r.combo);r.comboTime=3.5;r.score+=types[e.kind].score*(1+Math.min(4,Math.floor(r.combo/5)));
  burst(r,e.x,e.y,"#ffbd68",["frigate","crawler","skyfort","railguard","icewarden","forgeguard","orbitguard","carrierescort","stormguard","tunnelguard","junglefort","solarfort","scrapfort","gatefort","crownfort"].includes(e.kind)?85:22,["frigate","crawler","skyfort","railguard","icewarden","forgeguard","orbitguard","carrierescort","stormguard","tunnelguard","junglefort","solarfort","scrapfort","gatefort","crownfort"].includes(e.kind)?1.5:1);burst(r,e.x,e.y,"#f8efda",8);
  if(["frigate","crawler","skyfort","railguard","icewarden","forgeguard","orbitguard","carrierescort","stormguard","tunnelguard","junglefort","solarfort","scrapfort","gatefort","crownfort"].includes(e.kind)){r.shake=12;tell(r,missions[r.mission].miniboss+" DESTROYED");drop(r,e.x-20,e.y,"repair");drop(r,e.x+20,e.y,"power");sound(r,"boom")}
  else if(random()<.19){const n=random();drop(r,e.x,e.y,n<.40?"power":n<.65?"charge":n<.86?"shield":"repair")}
  sound(r,"pop");
 }
 function spawnBoss(r){
  r.bossSpawned=true;r.spawnQueue=[];r.hostile=[];r.enemies=[];r.drops=[];r.hazards=[];
  const h=modes[r.difficulty].health*scaleHP(r),m=missions[r.mission],parts=m.parts;
  r.boss={kind:m.theme,name:m.boss,x:160,y:m.theme==="city"?-235:m.theme==="navy"?-150:m.theme==="dawn"?-180:-104,age:0,phase:1,hp:Math.round(m.core*h),maxHP:Math.round(m.core*h),fire:2,launch:5,hit:0,beam:null,reflect:0,escape:0,parts:parts.map((p,i)=>({id:10000+i,name:p[0],dx:p[1],dy:p[2],baseDX:p[1],baseDY:p[2],w:p[3],h:p[4],hp:Math.round(p[5]*h),maxHP:Math.round(p[5]*h),fire:1.1+i*.34,hit:0,dead:false}))};
  r.hp=Math.min(r.maxHP,r.hp+1);r.charge=1;r.inv=2;r.ty=Math.max(r.ty,m.theme==="city"?305:m.theme==="navy"?248:m.theme==="dawn"?260:210);tell(r,"WARNING · "+m.boss,4);sound(r,"warning")
 }
 function bossHit(r,b,shot){
  if(b.y<40)return false;
  if(b.phase===1){
   for(const p of b.parts){if(!p.dead&&!shot.hits.includes(p.id)&&Math.abs(shot.x-(b.x+p.dx))<p.w/2+3&&Math.abs(shot.y-(b.y+p.dy))<p.h/2+4){shot.hits.push(p.id);if(b.kind==="fortress"&&!p.name.includes("FIELD NODE")&&b.parts.some(q=>!q.dead&&q.name.includes("FIELD NODE"))){burst(r,shot.x,shot.y,"#a9ddff",4,.4);return true}p.hp-=shot.dmg;p.hit=.10;if(p.hp<=0){p.dead=true;if(b.kind==="city"||b.kind==="storm")r.detach.push({x:b.x+p.dx,y:b.y+p.dy,w:p.w,h:p.h,name:p.name,life:2.4});burst(r,b.x+p.dx,b.y+p.dy,"#ffad55",55,1.4);r.score+=700;r.kills++;r.shake=7;sound(r,"boom");if(b.parts.every(x=>x.dead)){b.phase=2;b.fire=1.1;r.hostile=[];r.flash=.25;tell(r,b.kind==="city"?"LAST CAR DETACHED · LOCOMOTIVE EXPOSED":b.kind==="ice"?"ARMS DESTROYED · CORE EXPOSED":b.kind==="navy"?"FLIGHT DECK DISABLED · CORE EXPOSED":b.kind==="storm"?"ESCORTS DOWN · CORE EXPOSED":b.kind==="tunnel"?"HEADS SILENCED · CORE EXPOSED":b.kind==="dawn"?"MONARCH · REACTOR EXPOSED":b.kind==="fortress"?"GATE BREACHED · CORE EXPOSED":b.kind==="scrap"?"HULLS DISABLED · CORE EXPOSED":"ARMOR BREACHED · CORE EXPOSED",3.5);sound(r,"warning")}}return true}}
   // Shots can reach upper components through the decorative armored deck.
   // Only exposed functional components receive damage.
  }else if(!shot.hits.includes(99999)&&Math.abs(shot.x-b.x)<24&&Math.abs(shot.y-b.y)<33){
   shot.hits.push(99999);if(b.armorClosed){burst(r,shot.x,shot.y,"#b2ddf1",3,.4);if(b.kind==="solar"&&b.reflect<=0){aim(r,b.x,b.y+20,0,160,"orb");b.reflect=.45}return true}b.hp-=shot.dmg;b.hit=.09;
   if(b.kind==="dawn"&&b.phase===2&&b.hp<=b.maxHP*.42){b.hp=Math.ceil(b.maxHP*.42);b.phase=3;b.escape=1.4;b.armorClosed=true;b.fire=1.4;b.launch=4;r.hostile=[];r.enemies=[];r.flash=.37;r.shake=13;tell(r,"MONARCH · CORE EJECTED",3.5);sound(r,"warning");return true}
   if(b.hp<=0&&!r.winTimer){b.hp=0;r.winTimer=b.kind==="dawn"?4:3;r.hostile=[];r.enemies=[];r.score+=4000;r.kills++;r.shake=18;r.flash=.6;for(let i=0;i<18;i++)burst(r,b.x+(random()-.5)*134,b.y+(random()-.5)*136,i%2?"#fff2b3":"#ff8953",20,1.8);sound(r,"boom")}
   return true
  }
  return false
 }
 function special(r){
  if(r.phase!=="playing"||r.winTimer||r.charge<1)return false;r.charge=0;sound(r,"special");
  if(r.ship==="falcon"){for(let i=0;i<14;i++){const a=-Math.PI/2+(i-6.5)*.14;projectile(r,r.x+(i-6.5)*2,r.y,Math.cos(a)*200,Math.sin(a)*250,7,{kind:"missile",homing:true,life:4,pierce:1})}tell(r,"MISSILE BARRAGE")}
  if(r.ship==="wraith"){r.cloak=6;r.inv=6;r.hostile=r.hostile.filter(b=>dist(b,r)>80);tell(r,"PHASE CLOAK")}
  if(r.ship==="titan"){r.hostile=[];for(const e of r.enemies){e.hp-=18;if(e.hp<=0)destroy(r,e)}if(r.boss){const b=r.boss;if(b.phase===1){for(const p of b.parts)if(!p.dead){const q={x:b.x+p.dx,y:b.y+p.dy,dmg:25,hits:[]};bossHit(r,b,q)}}else bossHit(r,b,{x:b.x,y:b.y,dmg:70,hits:[]})}for(let i=0;i<28;i++){const a=i*Math.PI*2/28;projectile(r,r.x,r.y,Math.cos(a)*290,Math.sin(a)*290,5,{kind:"heavy",life:1.8,pierce:2})}r.flash=.3;r.shake=10;tell(r,"CLUSTER BURST")}
  if(r.ship==="viper"){r.lance=2.6;r.lanceTick=0;tell(r,"RAIL LANCE")}
  if(r.ship==="tempest"){
   let points=targets(r),origin={x:r.x,y:r.y};for(let i=0;i<8&&points.length;i++){points.sort((a,b)=>dist(a,origin)-dist(b,origin));const q=points.shift();r.arcs.push({x:origin.x,y:origin.y,ex:q.x,ey:q.y,life:.8});damageTarget(r,q,28);origin=q}r.hostile=r.hostile.filter(b=>dist(b,r)>100);r.shake=5;tell(r,"CHAIN STORM")
  }
  if(r.ship==="barracuda"){for(let i=0;i<28;i++){const a=-Math.PI/2+(i-13.5)*.17;projectile(r,r.x+(i-13.5)*1.2,r.y,Math.cos(a)*240,Math.sin(a)*220,6,{kind:"missile",homing:true,life:5})}tell(r,"MISSILE SWARM")}
  if(r.ship==="phantom"){r.decoy=7;r.decoyFire=0;r.decoys=[{x:clamp(r.x-35,12,W-12),y:r.y+13},{x:clamp(r.x+35,12,W-12),y:r.y+13}];tell(r,"MIRROR FLIGHT")}
  if(r.ship==="cyclone"){r.spin=6;r.spinFire=0;tell(r,"CYCLONE BARRAGE")}
  if(r.ship==="sentinel"){r.absorb=4;r.stored=0;tell(r,"ABSORPTION FIELD")}
  if(r.ship==="inferno"){r.nova=1.4;for(let i=0;i<21;i++){let a=-Math.PI/2+(i-10)*.09;projectile(r,r.x,r.y-8,Math.cos(a)*360,Math.sin(a)*360,10,{kind:"plasma",pierce:4,life:1.6})}r.hostile=r.hostile.filter(q=>dist(q,r)>88);r.shake=7;tell(r,"PLASMA NOVA")}
  if(r.ship==="eclipse"){r.solarCharge=.85;r.solar=0;r.solarTick=0;tell(r,"SOLAR LANCE · CHARGING")}
  if(r.ship==="sovereign"){r.overdrive=8;r.fire=0;tell(r,"ARSENAL OVERDRIVE")}
  return true
 }
 function targetable(b,p){return !p.dead&&(b.kind!=="fortress"||p.name.includes("FIELD NODE")||!b.parts.some(q=>!q.dead&&q.name.includes("FIELD NODE")))}
 function targets(r){
  const a=r.enemies.filter(e=>!e.dead).map(e=>({x:e.x,y:e.y,e})),b=r.boss;
  if(b&&!r.winTimer&&b.y>=40){if(b.phase===1){for(const p of b.parts){if(targetable(b,p))a.push({x:b.x+p.dx,y:b.y+p.dy,b,p})}}else a.push({x:b.x,y:b.y,b})}return a
 }
 function damageTarget(r,q,n){if(q.e&&!q.e.dead){q.e.hp-=n;q.e.hit=.1;if(q.e.hp<=0)destroy(r,q.e)}else if(q.b&&!r.winTimer)bossHit(r,q.b,{x:q.x,y:q.y,dmg:n,hits:[]})}
 function nearest(r,q){
  let best=null,d=Infinity;for(const e of r.enemies)if(!e.dead){const n=dist(e,q);if(n<d){best=e;d=n}}
  const b=r.boss;if(b&&!r.winTimer){if(b.phase===1){for(const p of b.parts)if(targetable(b,p)){const e={x:b.x+p.dx,y:b.y+p.dy};const n=dist(e,q);if(n<d){best=e;d=n}}}else{const n=dist(b,q);if(n<d)best=b}}
  return best
 }
 function bossTick(r,dt){
  const b=r.boss;if(!b)return;b.age+=dt;b.hit=Math.max(0,b.hit-dt);b.reflect=Math.max(0,b.reflect-dt);
  if(r.winTimer){r.winTimer-=dt;b.y-=dt*14;if(r.winTimer<=0){r.winTimer=0;if(r.playMode==="campaign")r.phase="cleared";else finishArcadeBoss(r)}return}
  if(b.kind==="city"){
   b.y=Math.min(66,b.y+48*dt);b.x=160+Math.sin(b.age*.65)*48;
   let j=0;for(const p of b.parts){if(p.dead)continue;const dy=42+42*j++,dx=160+Math.sin((b.age-dy/52)*.65)*48-b.x;p.dx=dx;p.dy+= (dy-p.dy)*Math.min(1,dt*5)}
  }else if(b.kind==="ice"){
   b.y=Math.min(103,b.y+30*dt);b.x=160+Math.sin(b.age*.43)*28;
   for(const p of b.parts){if(p.dead)continue;const sign=Math.sign(p.baseDX),a=b.age*1.6+p.id*.9;p.dx=p.baseDX+sign*(Math.sin(a)*19);p.dy=p.baseDY+Math.cos(a)*21}
   b.armorClosed=b.phase===2&&(b.age%5.5)<1.45;
  }else if(b.kind==="navy"){
   b.y=Math.min(114,b.y+33*dt);b.x=160+Math.sin(b.age*.32)*19;
  }else if(b.kind==="storm"){
   b.y=Math.min(105,b.y+34*dt);b.x=160+Math.sin(b.age*.63)*24;
   for(const p of b.parts){if(p.name.includes("ESCORT")){let f=b.age*1.1+p.id*1.7,sign=Math.sign(p.baseDX);p.dx=sign*(89+Math.sin(f)*23);p.dy=p.baseDY+Math.cos(f*.86)*38}}
  }else if(b.kind==="tunnel"){
   b.y=Math.min(110,b.y+31*dt);b.x=160+Math.sin(b.age*.36)*19;
   for(const p of b.parts){if(p.name.includes("HEAD")){p.dy=p.baseDY+30*Math.sin(b.age*1.35+p.id*1.9);p.dx=p.baseDX+12*Math.sin(b.age*.92+p.id)}}
  }else if(b.kind==="jungle"){
   b.y=Math.min(109,b.y+31*dt);let legs=b.parts.filter(p=>!p.dead&&p.name.includes("LEG")).length;b.x=160+Math.sin(b.age*.6)*(8+legs*6);
   for(const p of b.parts){if(p.name.includes("LEG")){let a=b.age*(1.2+legs*.17)+p.id*1.9;p.dx=p.baseDX+Math.sign(p.baseDX)*Math.sin(a)*11;p.dy=p.baseDY+Math.cos(a)*24}}
  }else if(b.kind==="solar"){
   b.y=Math.min(111,b.y+32*dt);b.x=160+Math.sin(b.age*.47)*22;
   for(const p of b.parts){if(p.name.includes("MIRROR")){p.dx=p.baseDX+Math.sign(p.baseDX)*Math.sin(b.age*.95+p.id)*12;p.dy=p.baseDY+Math.cos(b.age*.95+p.id)*17}}
   b.armorClosed=b.phase===2&&b.age%5.6<1.25
  }else if(b.kind==="scrap"){
   b.y=Math.min(111,b.y+30*dt);b.x=160+Math.sin(b.age*.36)*18;
   for(const p of b.parts){let sign=Math.sign(p.baseDX),a=b.age*.8+sign*1.7;p.dx=p.baseDX+sign*(10+Math.sin(a)*19);p.dy=p.baseDY+Math.cos(a)*21}
  }else if(b.kind==="fortress"){
   b.y=Math.min(105,b.y+24*dt);b.x=160;
  }else if(b.kind==="dawn"){
   if(b.phase===3){b.escape=Math.max(0,b.escape-dt);b.armorClosed=b.escape>0;const tx=160+Math.sin(b.age*1.12)*89,ty=95+Math.cos(b.age*.83)*25;b.x+=(tx-b.x)*Math.min(1,dt*3.2);b.y+=(ty-b.y)*Math.min(1,dt*3.2)}
   else{b.y=Math.min(119,b.y+29*dt);b.x=160+Math.sin(b.age*.42)*22}
  }else if(b.kind==="forge"){
   b.y=Math.min(112,b.y+30*dt);b.x=160+Math.sin(b.age*.48)*25;
   for(const p of b.parts){if(p.name.includes("HAMMER")){const f=(Math.sin(b.age*1.2+p.id)+1)/2;p.dy=p.baseDY+f*42;p.dx=p.baseDX+Math.sign(p.baseDX)*f*12}}
   b.armorClosed=false;
  }else if(b.kind==="orbit"){
   b.y=Math.min(106,b.y+29*dt);b.x=160+Math.sin(b.age*.38)*22;
   for(const p of b.parts){let a=b.age*.65+(p.id-10000)*Math.PI/3;p.dx=Math.cos(a)*88;p.dy=Math.sin(a)*70}
  }else{b.y=Math.min(113,b.y+32*dt);b.x=160+Math.sin(b.age*(b.kind==="mountain"?.67:.43))*(b.kind==="desert"?18:b.kind==="mountain"?39:29)}
  if(b.y<64)return;
  // A locked firing lane is telegraphed before the beam becomes dangerous.
  if(b.beam){b.beam.t+=dt;if(b.beam.t>=b.beam.warn&&b.beam.t<b.beam.warn+b.beam.duration&&Math.abs(r.x-b.beam.x)<b.beam.w/2+5)hit(r);if(b.beam.t>=b.beam.warn+b.beam.duration)b.beam=null}
  if((b.kind==="forge"||b.kind==="orbit")&&b.phase===2&&!b.beam){b.launch-=dt;if(b.launch<=0){b.beam={x:clamp(r.x,25,W-25),w:b.kind==="orbit"?50:68,t:0,warn:1.25,duration:.8};b.launch=b.kind==="orbit"?4.8:5.7;tell(r,b.kind==="orbit"?"ORBITAL BEAM · EVADE":"THERMAL COLUMN · EVADE",1.25);sound(r,"warning")}}

  if((b.kind==="fortress"&&b.phase===2||b.kind==="dawn"&&b.phase===3)&&!b.beam&&!b.armorClosed){b.launch-=dt;if(b.launch<=0){b.beam={x:clamp(r.x,28,W-28),w:b.kind==="dawn"?60:80,t:0,warn:1.55,duration:.62};b.launch=b.kind==="dawn"?4.7:5.6;tell(r,b.kind==="dawn"?"CROWN BEAM · EVADE":"GATE LANCE · EVADE",1.55);sound(r,"warning")}}
  if(b.phase===1){for(const p of b.parts){p.hit=Math.max(0,p.hit-dt);if(p.dead)continue;p.fire-=dt;if(p.fire<=0){const x=b.x+p.dx,y=b.y+p.dy;
   if(b.kind==="city"){
    if(p.name==="DRONE CAR"){if(r.enemies.length<5){spawn(r,"drone",x-26);spawn(r,"drone",x+26)}p.fire=5.3}
    else if(p.name==="FLAK CAR"){for(let i=-2;i<=2;i++)aim(r,x,y,i*.18,155,"heavy");p.fire=2.9}
    else if(p.name==="PULSE CAR"){for(let i=0;i<7;i++)angle(r,x,y,.18+i*(Math.PI-.36)/6,130);p.fire=2.7}
    else if(p.name==="GUARD CAR"){for(let i=-1;i<=1;i++)angle(r,x+i*12,y,Math.PI/2+i*.14,150,"heavy");p.fire=2.2}
    else {aim(r,x,y,-.18,160);aim(r,x,y,.18,160);p.fire=2.3}
   }else if(b.kind==="ice"){
    if(p.name.includes("CLAW")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.22,142,"heavy");p.fire=3.2}
    else if(p.name.includes("ARM")){for(let i=0;i<8;i++)angle(r,x,y,.22+i*(Math.PI-.44)/7,112,"orb");p.fire=3.5}
    else {for(let i=-1;i<=1;i++)aim(r,x,y,i*.27,182);p.fire=2.7}
   }else if(b.kind==="navy"){
    if(p.name.includes("CATAPULT")||p.name==="HANGAR LIFT"){if(r.enemies.length<8){spawn(r,"deckfighter",clamp(x,18,W-18),Math.sign(x-b.x)||1);let e=r.enemies[r.enemies.length-1];e.y=y+7;e.launchGlow=1.4}p.fire=4.8}
    else if(p.name.includes("FLAK")){for(let i=-3;i<=3;i++)angle(r,x,y,Math.PI/2+i*.16,160,"heavy");p.fire=3.0}
    else if(p.name==="MISSILE BANK"){for(let i=-2;i<=2;i++)aim(r,x,y,i*.22,184);p.fire=3.1}
    else{for(const a of [-.16,0,.16])aim(r,x,y,a,160);p.fire=2.9}
   }else if(b.kind==="storm"){
    if(p.name.includes("ESCORT")){for(const a of [-.3,0,.3])aim(r,x,y,a,183);p.fire=2.5}
    else if(p.name.includes("ENGINE")){for(let i=0;i<8;i++)angle(r,x,y,b.age*.9+i*Math.PI/4,132);p.fire=3.2}
    else{for(let i=-3;i<=3;i++)aim(r,x,y,i*.19,176,"heavy");p.fire=3.2}
   }else if(b.kind==="tunnel"){
    if(p.name==="LEFT HEAD"){for(let i=0;i<9;i++)angle(r,x,y,.25+i*.33,146);p.fire=3.1}
    else if(p.name==="RIGHT HEAD"){for(let i=-2;i<=2;i++)aim(r,x,y,i*.15,205,"heavy");p.fire=2.8}
    else if(p.name==="CENTER HEAD"){for(let i=-2;i<=2;i++)angle(r,x+i*9,y,Math.PI/2+i*.10,194,"heavy");p.fire=2.7}
    else{for(const a of [-.24,.24])aim(r,x,y,a,135);p.fire=3.5}
   }else if(b.kind==="jungle"){
    if(p.name.includes("LEG")){for(let i=-1;i<=1;i++)angle(r,x+i*6,y,Math.PI/2+i*.20,160,"heavy");p.fire=3.4}
    else if(p.name==="DRONE HATCH"){if(r.enemies.length<6){spawn(r,"junglewing",clamp(x-18,20,W-20));r.enemies[r.enemies.length-1].y=y;spawn(r,"junglewing",clamp(x+18,20,W-20));r.enemies[r.enemies.length-1].y=y}p.fire=6}
    else{for(let i=-3;i<=3;i++)aim(r,x,y,i*.16,177,"heavy");p.fire=3.3}
   }else if(b.kind==="solar"){
    if(p.name.includes("MIRROR")){for(let i=0;i<6;i++)angle(r,x,y,b.age*.7+i*Math.PI/3,135);p.fire=3.4}
    else{for(let i=-2;i<=2;i++)aim(r,x,y,i*.18,176,"heavy");p.fire=3.2}
   }else if(b.kind==="scrap"){
    if(p.name.includes("FORGE")){for(let i=-2;i<=2;i++)angle(r,x+i*6,y,Math.PI/2+i*.15,168,"heavy");p.fire=3.3}
    else if(p.name.includes("DRIVE")){for(let i=0;i<6;i++)angle(r,x,y,.3+i*.47,139);p.fire=3.5}
    else{for(let i=-2;i<=2;i++)aim(r,x,y,i*.16,190);p.fire=2.8}
   }else if(b.kind==="fortress"){
    if(p.name.includes("FIELD NODE")){for(let i=0;i<8;i++)angle(r,x,y,b.age*.5+i*Math.PI/4,124);p.fire=3.7}
    else if(p.name.includes("CANNON")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.14,195,"heavy");p.fire=3.2}
    else{for(let i=-3;i<=3;i++)angle(r,x+i*6,y,Math.PI/2+i*.14,167,"heavy");p.fire=3}
   }else if(b.kind==="dawn"){
    if(p.name.includes("HANGAR")){if(r.enemies.length<6){spawn(r,"royalguard",clamp(x,20,W-20));r.enemies[r.enemies.length-1].y=y+8}p.fire=5.6}
    else if(p.name.includes("ENGINE")){for(let i=0;i<8;i++)angle(r,x,y,b.age*.68+i*Math.PI/4,142);p.fire=3.7}
    else if(p.name.includes("LANCE")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.15,191,"heavy");p.fire=3.4}
    else{for(let i=-3;i<=3;i++)angle(r,x+i*6,y,Math.PI/2+i*.14,177,"heavy");p.fire=3.3}
   }else if(b.kind==="forge"){
    if(p.name.includes("HAMMER")){for(let i=-3;i<=3;i++)angle(r,x+i*6,y,Math.PI/2+i*.16,154,"heavy");p.fire=3.3}
    else if(p.name.includes("VENT")){for(let i=0;i<7;i++)angle(r,x,y,.3+i*.43,118);p.fire=3.1}
    else{for(let i=-2;i<=2;i++)aim(r,x,y,i*.15,174,"heavy");p.fire=2.7}
   }else if(b.kind==="orbit"){
    for(let i=0;i<5;i++)angle(r,x,y,b.age*.65+i*Math.PI*2/5,130,"orb");p.fire=3.4
   }else if(b.kind==="desert"){
    if(p.name.includes("TREAD")){for(let i=-1;i<=1;i++)angle(r,x+i*5,y,Math.PI/2+i*.10,125,"heavy");p.fire=2.6}
    else if(p.name.includes("POD")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.18,105,"heavy");p.fire=3.5}
    else if(p.name.includes("CANNON")){for(let i=-1;i<=1;i++)aim(r,x,y,i*.10,190,"heavy");p.fire=2.8}
    else {for(let i=0;i<7;i++)angle(r,x,y,.3+i*(Math.PI-.6)/6,108);p.fire=3.4}
   }else if(b.kind==="mountain"){
    if(p.name==="DRONE BAY"){if(r.enemies.length<5){spawn(r,"drone",x-38);spawn(r,"drone",x+38)}p.fire=5.5}
    else if(p.name.includes("ENGINE")){for(let i=0;i<7;i++)angle(r,x,y,i*Math.PI*2/7+b.age*.4,112,"orb");p.fire=3.3}
    else if(p.name.includes("WING")){for(let i=-2;i<=2;i++)aim(r,x,y,i*.2,148);p.fire=2.6}
    else{for(let i=-2;i<=2;i++)angle(r,x,y,Math.PI/2+i*.26,160,"heavy");p.fire=2.3}
   }else if(p.name==="HANGAR"){if(r.enemies.length<4){spawn(r,"scout",x-30);spawn(r,"scout",x+30)}p.fire=7}else if(p.name.includes("BATTERY")||p.name.includes("POD")){for(const a of [-.24,.24])aim(r,x,y,a,105,"heavy");p.fire=2.65}else{aim(r,x,y,-.10,148);aim(r,x,y,.10,148);p.fire=2.25}
  }}}
  else{b.fire-=dt;if(b.fire<=0){let wave=Math.floor(b.age/5)%3;
   if(b.kind==="city"){
    if(wave===0)for(let i=-3;i<=3;i++)angle(r,b.x+i*8,b.y+30,Math.PI/2+i*.09,190,"heavy");
    if(wave===1)for(let i=0;i<11;i++)if(i!==Math.floor(b.age)%10)angle(r,15+i*29,b.y+38,Math.PI/2,134);
    if(wave===2)for(let i=-3;i<=3;i++)aim(r,b.x,b.y+26,i*.2,170);
   }else if(b.kind==="ice"){
    if(wave===0)for(let i=0;i<14;i++)angle(r,b.x,b.y+25,b.age*.8+i*Math.PI/7,134,"orb");
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+40,i*.19,154,"heavy");
    if(wave===2)for(let i=0;i<9;i++){angle(r,b.x-32,b.y,.22+i*.34,143);angle(r,b.x+32,b.y,.22+i*.34,143)}
   }else if(b.kind==="navy"){
    if(wave===0)for(let i=-4;i<=4;i++)angle(r,b.x+i*10,b.y+42,Math.PI/2+i*.11,170,"heavy");
    if(wave===1)for(let i=0;i<12;i++)if(i!==Math.floor(b.age)%10&&i!==Math.floor(b.age)%10+1)angle(r,13+i*27,b.y+50,Math.PI/2,145);
    if(wave===2)for(let i=-3;i<=3;i++)aim(r,b.x,b.y+26,i*.22,185);
   }else if(b.kind==="storm"){
    if(wave===0)for(let i=0;i<16;i++)angle(r,b.x,b.y,b.age*1.2+i*Math.PI/8,148);
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+30,i*.17,195);
    if(wave===2)for(let i=0;i<7;i++){angle(r,b.x-60,b.y,.25+i*.43,141);angle(r,b.x+60,b.y,.25+i*.43,141)}
   }else if(b.kind==="tunnel"){
    if(wave===0){let gap=Math.floor(b.age*1.5)%10;for(let i=0;i<12;i++)if(i!==gap&&i!==gap+1)angle(r,14+i*26,b.y+48,Math.PI/2,161,"heavy")}
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+37,i*.18,194,"heavy");
    if(wave===2)for(let i=0;i<14;i++)angle(r,b.x,b.y+20,b.age*.9+i*Math.PI/7,150);
   }else if(b.kind==="jungle"){
    if(wave===0)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+32,i*.18,167,"heavy");
    if(wave===1)for(let i=0;i<10;i++)angle(r,b.x,b.y+30,.15+i*.31,153);
    if(wave===2)for(let i=0;i<12;i++)if(i!==Math.floor(b.age)%10&&i!==Math.floor(b.age)%10+1)angle(r,16+i*26,b.y+40,Math.PI/2,145,"heavy");
   }else if(b.kind==="solar"){
    if(wave===0)for(let i=0;i<14;i++)angle(r,b.x,b.y,b.age*.9+i*Math.PI/7,146);
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+30,i*.18,175,"heavy");
    if(wave===2)for(let i=0;i<7;i++){angle(r,b.x-56,b.y,.25+i*.43,145);angle(r,b.x+56,b.y,.25+i*.43,145)}
   }else if(b.kind==="scrap"){
    if(wave===0)for(let i=-3;i<=3;i++){aim(r,b.x-36,b.y,i*.19,158);aim(r,b.x+36,b.y,i*.19,158)}
    if(wave===1)for(let i=0;i<12;i++)angle(r,b.x,b.y+20,b.age*.7+i*Math.PI/6,157,"heavy");
    if(wave===2)for(let i=0;i<12;i++)if(i!==Math.floor(b.age)%10&&i!==Math.floor(b.age)%10+1)angle(r,15+i*26,b.y+35,Math.PI/2,159);
   }else if(b.kind==="fortress"){
    if(wave===0){let gap=Math.floor(b.age*1.4)%10;for(let i=0;i<12;i++)if(i!==gap&&i!==gap+1)angle(r,14+i*26,b.y+45,Math.PI/2,165,"heavy")}
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+28,i*.18,195,"heavy");
    if(wave===2)for(let i=0;i<8;i++){angle(r,b.x-64,b.y,.22+i*.37,148);angle(r,b.x+64,b.y,.22+i*.37,148)}
   }else if(b.kind==="dawn"){
    if(!b.armorClosed){
     if(b.phase===3){for(let i=0;i<10;i++)angle(r,b.x,b.y,b.age*1.35+i*Math.PI/5,159);if(wave===1)for(const a of [-.23,0,.23])aim(r,b.x,b.y,a,197,"heavy")}
     else if(wave===0)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+33,i*.18,191,"heavy");
     else if(wave===1)for(let i=0;i<14;i++)angle(r,b.x,b.y,b.age*.88+i*Math.PI/7,158);
     else for(let i=0;i<12;i++)if(i!==Math.floor(b.age)%10&&i!==Math.floor(b.age)%10+1)angle(r,14+i*26,b.y+42,Math.PI/2,164,"heavy");
    }
   }else if(b.kind==="forge"){
    if(wave===0)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+45,i*.18,170,"heavy");
    if(wave===1)for(let i=0;i<11;i++)angle(r,18+i*28,b.y+50,Math.PI/2,132);
    if(wave===2)for(let i=0;i<12;i++)angle(r,b.x,b.y+28,b.age*.8+i*Math.PI/6,133,"heavy");
   }else if(b.kind==="orbit"){
    if(wave===0)for(let i=0;i<14;i++)angle(r,b.x,b.y,b.age*1.1+i*Math.PI/7,148);
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+20,i*.19,187);
    if(wave===2)for(let i=0;i<7;i++){angle(r,b.x-55,b.y,.26+i*.43,130);angle(r,b.x+55,b.y,.26+i*.43,130)}
   }else if(b.kind==="desert"){
    if(wave===0){let gap=Math.floor((b.age*1.7)%9);for(let i=0;i<11;i++)if(i!==gap&&i!==gap+1)angle(r,25+i*27,b.y+56,Math.PI/2,145,"heavy")}
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+36,i*.15,165,"heavy");
    if(wave===2)for(let i=0;i<12;i++)angle(r,b.x-35+(i%2)*70,b.y+35,.20+i*(Math.PI-.4)/11,128);
   }else if(b.kind==="mountain"){
    if(wave===0)for(let i=0;i<16;i++)angle(r,b.x,b.y+40,b.age*.85+i*Math.PI/8,142,"orb");
    if(wave===1)for(let i=-4;i<=4;i++)aim(r,b.x,b.y+40,i*.20,185,"heavy");
    if(wave===2){for(let i=0;i<8;i++){angle(r,b.x-60,b.y+25,.25+i*.36,132);angle(r,b.x+60,b.y+25,.25+i*.36,132)}}
   }else{
    if(wave===0)for(let i=0;i<11;i++)angle(r,b.x,b.y+55,.35+i*(Math.PI-.7)/10,135,"heavy");
    if(wave===1)for(let i=-3;i<=3;i++)aim(r,b.x,b.y+36,i*.17,155);
    if(wave===2)for(let i=0;i<12;i++)angle(r,b.x,b.y+30,b.age*.6+i*Math.PI/6,112,"orb");
   }
   b.fire=b.kind==="dawn"&&b.phase===3?.72:b.hp<b.maxHP*.35?.62:.95;
  }}
 }
 function hazardTick(r,dt){
  if(r.bossSpawned)return;
  const schedule=r.mission===9?[28,56,89,126,158]:r.mission===10?[25,52,88,122,156]:r.mission===12?[31,58,98,140,176]:r.mission===14?[28,59,98,139,179]:[];
  if(r.hazardEvent<schedule.length&&r.time>=schedule[r.hazardEvent]){
   r.hazardEvent++;let storm=r.mission===9||r.mission===12;
   r.hazards.push(storm?{kind:"lightning",solar:r.mission===12,x:clamp(r.x,28,W-28),w:48,t:0,warn:1.65,duration:.48}:{kind:"shutter",gap:66+(r.hazardEvent%3)*94,w:102,t:0,warn:1.9,duration:.72});
   tell(r,storm?(r.mission===12?"SOLAR FLARE · EVADE":"LIGHTNING LANE · EVADE"):(r.mission===14?"DEFENSE GATE · FIND THE GAP":"SHUTTERS · FIND THE GAP"),1.65);sound(r,"warning");
  }
  for(const h of r.hazards){h.t+=dt;if(h.t>=h.warn&&h.t<h.warn+h.duration){if(h.kind==="lightning"?Math.abs(r.x-h.x)<h.w/2+5:Math.abs(r.x-h.gap)>h.w/2-5)hit(r)}}
  r.hazards=r.hazards.filter(h=>h.t<h.warn+h.duration)
 }
 function arcadeReset(r){
  r.boss=null;r.bossSpawned=false;r.waveActive=false;r.wavePlan=[];r.arcadeWait=2;
  for(const k of ["enemies","spawnQueue","shots","hostile","drops","hazards","detach","arcs","decoys"])r[k]=[];
  for(const k of ["lance","solar","solarCharge","spin","decoy","absorb","stored","overdrive","cloak","nova","combo","comboTime"])r[k]=0;
  r.inv=Math.max(r.inv,2);target(r,r.x,H-50);
 }
 function finishWave(r){
  r.wavesCleared++;r.wave++;arcadeReset(r);
  if(r.wavesCleared%3===0)r.hp=Math.min(r.maxHP,r.hp+1);
  if(r.wavesCleared===2||r.wavesCleared===6)r.weapon=Math.min(3,r.weapon+1);
  tell(r,"WAVE "+r.wavesCleared+" CLEAR",2);
 }
 function finishArcadeBoss(r){
  r.bossesDefeated++;
  if(r.playMode==="survival"){finishWave(r);return}
  if(r.bossesDefeated===15){r.phase="cleared";return}
  arcadeReset(r);r.mission=r.bossesDefeated+1;
  if(r.bossesDefeated===3)r.weapon=3;
  if(r.bossesDefeated%5===0)r.shield=Math.min(2,r.shield+1);
  tell(r,"BOSS "+r.bossesDefeated+"/15 DEFEATED",2);
 }
 function arcadeTick(r,dt){
  if(r.bossSpawned)return;
  if(!r.waveActive){
   r.arcadeWait-=dt;if(r.arcadeWait>0)return;
   if(r.playMode==="bossrush"){spawnBoss(r);return}
   r.mission=Math.floor((r.wave-1)/5)%15+1;
   if(r.wave%5===0){spawnBoss(r);return}
   r.waveActive=true;r.waveStart=r.time;r.waveDuration=Math.max(18,24-Math.floor(r.wave/10));
   const rows=missions[r.mission].timeline.filter(t=>!t[4]),mini=missions[r.mission].timeline.find(t=>t[4]);
   const count=3+Math.min(2,Math.floor(r.wave/15)),spacing=r.waveDuration/(count+1);
   for(let i=0;i<count;i++){let row=rows[(r.wave*3+i*5+Math.floor(random()*rows.length))%rows.length];r.wavePlan.push([i*spacing,row[1],Math.min(12,row[2]+Math.floor(r.wave/10)),row[3]])}
   if(r.wave%5===4&&mini)r.wavePlan.push([r.waveDuration*.65,mini[1],1,"center",mini[4]]);
   r.wavePlan.sort((a,b)=>a[0]-b[0]);tell(r,"WAVE "+r.wave+" · "+missions[r.mission].short,2.5);
  }
  const elapsed=r.time-r.waveStart;
  while(r.wavePlan.length&&elapsed>=r.wavePlan[0][0]){const t=r.wavePlan.shift();formation(r,t[1],t[2],t[3]);if(t[4])tell(r,t[4],3)}
  // Regular waves are timed survival; every fourth wave also requires the miniboss.
  const mini=missions[r.mission].timeline.find(t=>t[4]);
  if(elapsed>=r.waveDuration&&!r.wavePlan.length&&!r.spawnQueue.length&&!(r.wave%5===4&&mini&&r.enemies.some(e=>!e.dead&&e.kind===mini[1])))finishWave(r);
 }
 function tick(r,dt){
  dt=clamp(dt,0,.05);r.shake=Math.max(0,r.shake-dt*18);r.flash=Math.max(0,r.flash-dt*2);r.noticeTime=Math.max(0,r.noticeTime-dt);r.arcs.forEach(a=>a.life-=dt);r.arcs=r.arcs.filter(a=>a.life>0);r.pulse=Math.max(0,r.pulse-dt);for(const q of r.detach){q.life-=dt;q.y+=dt*72;q.x+=Math.sin(q.life*4)*dt*15}r.detach=r.detach.filter(q=>q.life>0);
  for(const p of r.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}r.particles=r.particles.filter(p=>p.life>0);
  if(r.phase!=="playing")return;r.time+=dt;r.inv=Math.max(0,r.inv-dt);r.cloak=Math.max(0,r.cloak-dt);r.comboTime-=dt;if(r.comboTime<=0)r.combo=0;
  if(r.winTimer){bossTick(r,dt);return}
  r.charge=Math.min(1,r.charge+dt/ships[r.ship].charge);
  motion(r,dt);
  if(r.decoy>0){r.decoy=Math.max(0,r.decoy-dt);r.decoys=[{x:clamp(r.x-37+Math.sin(r.time*4)*6,12,W-12),y:clamp(r.y+14,16,H-12)},{x:clamp(r.x+37+Math.cos(r.time*4)*6,12,W-12),y:clamp(r.y+14,16,H-12)}];r.decoyFire-=dt;if(r.decoyFire<=0){r.decoyFire=.26;for(const q of r.decoys)projectile(r,q.x,q.y-12,0,-470,1.45,{kind:"pulse"})}}else r.decoys=[];
  if(r.spin>0){r.spin=Math.max(0,r.spin-dt);r.spinFire-=dt;if(r.spinFire<=0){r.spinFire=.24;for(let i=0;i<14;i++){const a=r.time*7+i*Math.PI*2/14;projectile(r,r.x,r.y,Math.cos(a)*360,Math.sin(a)*360,2.5,{kind:"heavy",pierce:2,life:1.65})}for(let i=-1;i<=1;i++)projectile(r,r.x+i*7,r.y-12,i*28,-500,2,{kind:"heavy"})}}
  if(r.ship==="sentinel"){r.shieldTimer+=dt;if(r.shieldTimer>=11&&r.shield<2){r.shield++;r.shieldTimer=0;sound(r,"shield")}if(r.absorb>0){r.absorb=Math.max(0,r.absorb-dt);if(!r.absorb){let n=16+Math.min(22,r.stored),damage=2.4+Math.min(5,r.stored*.22);for(let i=0;i<n;i++){let a=i*Math.PI*2/n;projectile(r,r.x,r.y,Math.cos(a)*350,Math.sin(a)*350,damage,{kind:"pulse",pierce:2,life:1.7})}for(let i=-2;i<=2;i++)projectile(r,r.x+i*5,r.y-8,i*35,-490,damage,{kind:"pulse",pierce:2});r.pulse=.75;r.shake=4;tell(r,"ENERGY RELEASE · "+r.stored);sound(r,"special")}}}
  r.nova=Math.max(0,r.nova-dt);r.overdrive=Math.max(0,r.overdrive-dt);
  if(r.solarCharge>0){r.solarCharge=Math.max(0,r.solarCharge-dt);if(!r.solarCharge){r.solar=3.4;r.solarTick=0;tell(r,"SOLAR LANCE");sound(r,"special")}}
  r.fire-=dt;if(r.fire<=0){fire(r);r.fire=ships[r.ship].rate*(r.overdrive>0?.66:1)}
  if(r.playMode!=="campaign")arcadeTick(r,dt);else{
  hazardTick(r,dt);
  const mission=missions[r.mission],timeline=mission.timeline;
  if(!r.bossSpawned){
   if(r.time>mission.end&&r.enemies.length===0&&r.spawnQueue.length===0)spawnBoss(r);
   else if(r.time>mission.force)spawnBoss(r);
   while(r.events<timeline.length&&r.time>=timeline[r.events][0]){const t=timeline[r.events++];formation(r,t[1],t[2],t[3]);if(t[4])tell(r,t[4],3)}
  }}
  for(const t of r.spawnQueue)if(!t.done&&r.time>=t.at){spawn(r,t.kind,t.x,t.dir);t.done=true}r.spawnQueue=r.spawnQueue.filter(t=>!t.done)
  for(const e of r.enemies){if(e.dead)continue;e.age+=dt;e.hit=Math.max(0,e.hit-dt);e.fire-=dt;const t=types[e.kind];
   if(["frigate","crawler","skyfort","railguard","icewarden","forgeguard","orbitguard","carrierescort","stormguard","tunnelguard","junglefort","solarfort","scrapfort","gatefort","crownfort"].includes(e.kind)){e.y=Math.min(e.y+32*dt,104);e.x=160+Math.sin(e.age*(e.kind==="skyfort"?.95:.65))*(e.kind==="crawler"||e.kind==="railguard"?23:55)}
   else if(e.kind==="junglewing"||e.kind==="royalguard"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.3)*54*e.dir,17,W-17)}
   else if(e.kind==="mirrorpod"||e.kind==="bastiondrone"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.6)*35*e.dir,18,W-18)}
   else if(e.kind==="deckfighter"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.5)*50*e.dir,15,W-15);e.launchGlow=Math.max(0,(e.launchGlow||0)-dt)}
   else if(e.kind==="stormjet"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.9)*72*e.dir,15,W-15)}
   else if(e.kind==="ember"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*3.2)*60*e.dir,15,W-15)}
   else if(e.kind==="satellite"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.1)*30,18,W-18)}
   else if(e.kind==="skimmer"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.8)*72*e.dir,15,W-15)}
   else if(e.kind==="drone"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*3.8)*46*e.dir,14,W-14)}
   else if(e.kind==="gunship"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.2)*32,20,W-20)}
   else if(e.kind==="helicopter"){e.y+=t.speed*dt*(e.age<3?1:.6);e.x=clamp(e.bx+Math.sin(e.age*1.4)*54,16,W-16)}
   else if(e.kind==="interceptor"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*2.2)*82*e.dir,16,W-16)}
   else if(e.kind==="scout"){e.y+=t.speed*dt;e.x=clamp(e.bx+Math.sin(e.age*1.8)*20,14,W-14)}
   else{e.y+=t.speed*dt;e.x=e.bx+Math.sin(e.age*.7)*(e.kind==="gunboat"?8:2)}
   if(e.fire<=0&&e.y>8&&e.y<r.y-10){enemyFire(r,e);e.fire=t.rate/(modes[r.difficulty].enemySpeed*scaleSpeed(r))+random()*.4}
   if(e.y>H+60)e.dead=true;
  }
  bossTick(r,dt);
  if(r.lance>0){r.lance=Math.max(0,r.lance-dt);r.lanceTick-=dt;if(r.lanceTick<=0){r.lanceTick=.12;for(const q of targets(r))if(Math.abs(q.x-r.x)<25&&q.y<r.y)damageTarget(r,q,9);r.hostile=r.hostile.filter(q=>!(Math.abs(q.x-r.x)<17&&q.y<r.y))}}
  if(r.solar>0){r.solar=Math.max(0,r.solar-dt);r.solarTick-=dt;if(r.solarTick<=0){r.solarTick=.12;for(const q of targets(r))if(Math.abs(q.x-r.x)<32&&q.y<r.y)damageTarget(r,q,10);r.hostile=r.hostile.filter(q=>!(Math.abs(q.x-r.x)<24&&q.y<r.y))}}
  for(const q of r.shots){q.life-=dt;
   if(q.homing){const e=nearest(r,q);if(e){const a=Math.atan2(e.y-q.y,e.x-q.x),v=375;q.vx+=(Math.cos(a)*v-q.vx)*Math.min(1,dt*9);q.vy+=(Math.sin(a)*v-q.vy)*Math.min(1,dt*9)}}
   q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.kind==="plasma"&&q.life<.8)q.dmg*=Math.pow(.40,dt);
   for(const e of r.enemies){if(q.pierce<=0)break;if(!e.dead&&!q.hits.includes(e.id)&&Math.abs(q.x-e.x)<e.w/2+3&&Math.abs(q.y-e.y)<e.h/2+3){q.hits.push(e.id);q.pierce--;e.hp-=q.dmg;e.hit=.09;if(e.hp<=0)destroy(r,e);else burst(r,q.x,q.y,"#f6df91",3,.5)}}
   if(q.pierce>0&&r.boss&&!r.winTimer&&bossHit(r,r.boss,q))q.pierce--;
  }
  r.shots=r.shots.filter(q=>q.pierce>0&&q.life>0&&q.y>-40&&q.y<H+50&&q.x>-40&&q.x<W+40);if(r.shots.length>500)r.shots.splice(0,r.shots.length-500);
  for(const e of r.enemies)if(!e.dead&&Math.abs(e.x-r.x)<e.w/2+6&&Math.abs(e.y-r.y)<e.h/2+7){hit(r);if(!["frigate","crawler","skyfort","railguard","icewarden","forgeguard","orbitguard","carrierescort","stormguard","tunnelguard","junglefort","solarfort","scrapfort","gatefort","crownfort"].includes(e.kind))destroy(r,e)}
  r.enemies=r.enemies.filter(e=>!e.dead);
  for(const q of r.hostile){q.x+=q.vx*dt;q.y+=q.vy*dt;
   if(r.absorb>0&&dist(q,r)<69){q.dead=true;r.stored++;burst(r,q.x,q.y,"#a4ecdf",2,.4);continue}
   if(r.decoy>0&&r.decoys.some(d=>dist(q,d)<11)){q.dead=true;burst(r,q.x,q.y,"#b5d5ff",3,.4);continue}
   if(Math.hypot(q.x-r.x,q.y-r.y)<(q.kind==="heavy"?10:8)){q.dead=true;hit(r)}}
  r.hostile=r.hostile.filter(q=>!q.dead&&q.x>-25&&q.x<W+25&&q.y>-30&&q.y<H+25);
  for(const d of r.drops){d.y+=43*dt;d.age+=dt;if(dist(d,r)<22){d.dead=true;sound(r,"pick");if(d.kind==="power"){if(r.weapon<3)r.weapon++;else r.score+=300}if(d.kind==="charge")r.charge=Math.min(1,r.charge+.42);if(d.kind==="repair")r.hp=Math.min(r.maxHP,r.hp+2);if(d.kind==="shield")r.shield=Math.min(2,r.shield+1);burst(r,d.x,d.y,"#b2ffbd",12);tell(r,{power:"WEAPON LEVEL "+r.weapon,charge:"SPECIAL CHARGED",repair:"HULL REPAIRED",shield:"SHIELD ONLINE"}[d.kind],1.3)}}
  r.drops=r.drops.filter(d=>!d.dead&&d.y<H+25);
 }
 function rank(r){return r.phase!=="cleared"?"—":r.damageTaken<=2?"S":r.damageTaken<=5?"A":"B"}
 function reportArcade(s,a){
  if(!modeUnlocked(s,a.mode)||!shipUnlocked(s,a.ship)||!Number.isSafeInteger(a.waves)||a.waves<0||!Number.isSafeInteger(a.bosses)||a.bosses<0)return false;
  const rush=a.mode==="bossrush";
  if(rush?(a.waves!==0||a.bosses>15||(a.phase==="cleared")!==(a.bosses===15)):(a.phase==="cleared"||a.bosses!==Math.floor(a.waves/5)))return false;
  const key=arcadeKey(a.mode,a.difficulty,a.ship),rec=s.arcadeRecords[key]||(s.arcadeRecords[key]=arcadeRecord(s,a.mode,a.difficulty,a.ship));
  let old=s.arcadeReported.find(x=>x.id===a.id&&x.mode===a.mode);
  if(old&&(old.key!==key||old.done))return old.key===key;
  if(!old){old={id:a.id,mode:a.mode,key,done:false};s.arcadeReported.push(old);rec.attempts++;if(s.arcadeReported.length>150)s.arcadeReported.shift()}
  rec.bestScore=Math.max(rec.bestScore,a.score);rec.bestProgress=Math.max(rec.bestProgress,rush?a.bosses:a.waves);rec.longest=Math.max(rec.longest,a.time);
  if(a.phase==="cleared"){rec.clears++;rec.bestTime=rec.bestTime===null?a.time:Math.min(rec.bestTime,a.time);if(rankValue[a.rank]>rankValue[rec.bestRank])rec.bestRank=a.rank}
  old.done=a.phase!=="playing";s.arcadeLast={mode:a.mode,ship:a.ship,difficulty:a.difficulty,score:a.score,time:a.time,waves:a.waves,bosses:a.bosses,phase:a.phase};return true
 }
 function report(s,a){
  if(!a||a.type!=="report"||!ships[a.ship]||!modes[a.difficulty]||typeof a.id!=="string"||!Number.isSafeInteger(a.score)||a.score<0||!Number.isFinite(a.time)||a.time<0||!["playing","down","cleared"].includes(a.phase))return false;
  migrate(s);if(a.mode&&a.mode!=="campaign")return reportArcade(s,a);const mission=Number(a.mission||1);if(!missions[mission]||!missionUnlocked(s,mission)||!shipUnlocked(s,a.ship))return false;
  s.ship=a.ship;s.difficulty=a.difficulty;s.mission=mission;s.bestScore=Math.max(s.bestScore,a.score);s.bestByShip[a.ship]=Math.max(s.bestByShip[a.ship]||0,a.score);
  const key=recordKey(mission,a.difficulty,a.ship);const rec=s.missionRecords[key]||(s.missionRecords[key]={bestScore:0,bestRank:"—",bestTime:null,clears:0});
  rec.bestScore=Math.max(rec.bestScore,a.score);
  let old=s.reported.find(x=>x.id===a.id);if(!old){old={id:a.id,cleared:false};s.reported.push(old);s.flights++;if(s.reported.length>100)s.reported.shift()}
  if(a.phase==="cleared"&&!old.cleared){old.cleared=true;s.clears++;rec.clears++;
   s.bestTime=s.bestTime===null?a.time:Math.min(s.bestTime,a.time);rec.bestTime=rec.bestTime===null?a.time:Math.min(rec.bestTime,a.time);
   if(rankValue[a.rank]>rankValue[s.bestRank])s.bestRank=a.rank;if(rankValue[a.rank]>rankValue[rec.bestRank])rec.bestRank=a.rank;
   if(!s.clearedMissions.includes(mission))s.clearedMissions.push(mission)
  }
  s.last={ship:a.ship,score:a.score,time:a.time,phase:a.phase,difficulty:a.difficulty,rank:a.rank,mission};return true
 }
 return {W,H,ships,modes,types,timeline,missions,initialSave,migrate,missionUnlocked,modeUnlocked,playModes,arcadeKey,arcadeRecord,shipUnlocked,shipGate,unlockHint,recordKey,newRun,tick,target,motion,dragBy,special,rank,report,spawnBoss,bossHit}

}

function squadronUI(E){
 const W=E.W,H=E.H,$=id=>document.getElementById(id),canvas=$("game"),g=canvas.getContext("2d"),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let save=E.migrate(window.INITIAL),run=null,screen="hangar",ship=save.ship,difficulty=save.difficulty,mission=save.mission,recordMission=1,recordMode="CADET",playMode="campaign",recordType="campaign",drag=null,last=0,checkpoint=0,muted=false,audio=null,lastFire=0,gamepadLast=false,pauseLast=false;
 let pending=[],waiter=null,dirty=false;
 window.nextAction=cb=>{if(pending.length)cb(pending.shift());else waiter=cb};
 function post(a){if(waiter){const f=waiter;waiter=null;f(a)}else{pending=pending.filter(x=>!(x.type===a.type&&x.id===a.id&&x.phase==="playing"));pending.push(a)}dirty=true;$("status").textContent="Saving…"}
 window.receiveStats=(state,error)=>{if(!error){save=state;dirty=false}$("status").textContent=error||"LOCAL RECORD SAVED";if(screen==="hangar"||screen==="result"||screen==="records")renderPanel()}
 function report(){if(!run)return;checkpoint=0;post({type:"report",id:run.id,ship:run.ship,difficulty:run.difficulty,mission:run.mission,mode:run.playMode,waves:run.wavesCleared,bosses:run.bossesDefeated,score:Math.floor(run.score),time:run.time,phase:run.phase,rank:E.rank(run)})}
 function make(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingEnabled=false;fn(x);return c}
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}
 function line(c,x1,y1,x2,y2,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
 function sprite(c,img,x,y,scale=1){c.imageSmoothingEnabled=false;c.drawImage(img,Math.round(x-img.width*scale/2),Math.round(y-img.height*scale/2),img.width*scale,img.height*scale)}
 const shades={
  falcon:["#172c43","#346383","#749bb1","#c2d2d9","#eef4ee","#569ccc","#1a465d"],
  wraith:["#17182d","#363651","#636782","#9898b3","#d1d2dd","#856ec4","#1b2748"],
  titan:["#292c29","#626244","#90916c","#c6c49d","#eee1b2","#9c884a","#303e32"],
  scout:["#4a242b","#8a4440","#b96e53","#e4a779","#f4d8a1","#b84140","#512f38"],
  interceptor:["#321f34","#774b61","#a17a8d","#d3a7a4","#f7ddbd","#b83f5d","#542e43"],
  bomber:["#322f30","#5d5250","#997c6d","#c8ad95","#f2d6b4","#a37055","#48433e"]
 };
 // Hand-authored silhouette, panel lines and engine details at native pixel scale.
 function aircraft(kind){let p=shades[kind],dark=p[0],shadow=p[1],mid=p[2],light=p[3],hi=p[4],stripe=p[5],glass=p[6];return make(40,44,c=>{
  if(kind==="wraith"){
   poly(c,[[20,1],[23,7],[25,13],[38,33],[37,39],[28,33],[23,35],[20,42],[17,35],[12,33],[3,39],[2,33],[15,13],[17,7]],dark);
   poly(c,[[20,4],[24,15],[35,34],[28,30],[22,27],[20,37],[18,27],[12,30],[5,34],[16,15]],shadow);
   poly(c,[[20,6],[20,26],[7,32],[16,16]],mid);poly(c,[[20,6],[24,16],[33,32],[21,26]],light);
   poly(c,[[16,13],[20,9],[24,13],[23,21],[17,21]],glass);rect(c,19,11,2,5,"#9fe5ff");rect(c,12,29,3,2,stripe);rect(c,25,29,3,2,stripe);
   rect(c,17,35,6,4,dark);rect(c,18,38,4,3,"#b8a4ff");
  }else if(kind==="titan"||kind==="bomber"){
   poly(c,[[17,2],[23,2],[27,10],[27,15],[36,17],[39,22],[39,36],[31,40],[26,35],[24,41],[16,41],[14,35],[9,40],[1,36],[1,22],[4,17],[13,15],[13,10]],dark);
   rect(c,4,20,14,16,shadow);rect(c,22,20,14,16,shadow);rect(c,7,18,8,16,mid);rect(c,25,18,8,16,mid);
   poly(c,[[18,5],[22,5],[25,12],[25,33],[22,39],[18,39],[15,33],[15,12]],light);
   rect(c,17,11,6,12,glass);rect(c,18,12,2,6,"#8bd7dd");rect(c,17,25,6,6,shadow);rect(c,19,25,2,6,stripe);
   for(const x of [5,11,26,32]){rect(c,x,23,3,12,dark);rect(c,x,22,3,5,hi);rect(c,x,34,3,4,"#f8ad62")}
   rect(c,5,18,7,2,stripe);rect(c,28,18,7,2,stripe);rect(c,17,39,6,2,"#ffc482");
  }else{
   poly(c,[[20,1],[24,9],[25,17],[36,19],[39,28],[39,33],[28,30],[25,35],[25,40],[21,43],[19,43],[15,40],[15,35],[12,30],[1,33],[1,28],[4,19],[15,17],[16,9]],dark);
   poly(c,[[20,4],[23,12],[23,20],[35,21],[36,29],[27,26],[23,29],[22,39],[18,39],[17,29],[13,26],[4,29],[5,21],[17,20],[17,12]],mid);
   poly(c,[[20,4],[20,33],[17,29],[13,26],[5,28],[6,22],[17,19],[18,10]],light);rect(c,19,8,2,5,hi);
   poly(c,[[17,12],[20,10],[23,12],[23,20],[20,23],[17,20]],glass);rect(c,18,13,2,5,"#a6f1ff");
   rect(c,7,22,8,2,stripe);rect(c,25,22,8,2,stripe);rect(c,8,25,4,1,hi);rect(c,28,25,4,1,hi);rect(c,14,31,4,4,shadow);rect(c,22,31,4,4,shadow);
   rect(c,17,36,6,4,dark);rect(c,18,39,2,3,"#ffd987");rect(c,21,39,2,3,"#ffd987");
  }
 })}
 const sprites={};["falcon","wraith","titan","scout","interceptor","bomber"].forEach(k=>sprites[k]=aircraft(k));
 sprites.viper=make(40,46,c=>{
  poly(c,[[20,0],[24,11],[27,23],[37,30],[38,39],[28,34],[24,43],[16,43],[12,34],[2,39],[3,30],[13,23],[16,11]],"#172f34");
  poly(c,[[20,3],[23,13],[25,24],[34,31],[35,35],[26,30],[23,40],[17,40],[14,30],[5,35],[6,31],[15,24],[17,13]],"#3d7e69");
  poly(c,[[20,5],[20,39],[17,39],[14,29],[7,32],[17,21]],"#9dc5a0");poly(c,[[20,5],[24,21],[33,32],[25,28],[22,39],[20,39]],"#6d9c83");
  rect(c,18,0,4,13,"#d5ead1");rect(c,19,0,2,11,"#a2ffce");rect(c,17,13,6,10,"#234a53");rect(c,18,14,2,6,"#b2ffe0");rect(c,9,29,5,2,"#d1eac6");rect(c,26,29,5,2,"#d1eac6");rect(c,16,38,8,5,"#233d3c");rect(c,18,42,4,3,"#b4ffd7")
 });
 sprites.tempest=make(46,44,c=>{
  poly(c,[[23,2],[27,9],[30,17],[42,10],[45,15],[44,31],[34,38],[29,32],[26,42],[20,42],[17,32],[12,38],[2,31],[1,15],[4,10],[16,17],[19,9]],"#292740");
  poly(c,[[23,5],[27,17],[39,14],[42,18],[41,29],[34,34],[29,27],[25,39],[21,39],[17,27],[12,34],[5,29],[4,18],[7,14],[19,17]],"#80709c");
  poly(c,[[23,5],[23,37],[19,32],[16,25],[6,28],[6,18],[12,20],[19,19]],"#c0a7ca");poly(c,[[23,5],[27,19],[34,20],[40,18],[40,28],[30,25],[26,32],[23,37]],"#a488bd");
  for(const x of [8,32]){rect(c,x,15,6,11,"#433957");rect(c,x+1,17,4,7,"#e5c5fc");rect(c,x+2,18,2,5,"#f9e8ff");rect(c,x,27,6,4,"#4c405e")}
  rect(c,20,11,6,10,"#3d496d");rect(c,21,12,2,7,"#b2e3ff");rect(c,18,35,10,6,"#45394f");rect(c,20,40,6,3,"#efb7ff")
 });
 sprites.barracuda=make(46,44,c=>{
  poly(c,[[23,1],[27,8],[28,16],[40,12],[44,16],[44,35],[37,41],[31,36],[27,40],[19,40],[15,36],[9,41],[2,35],[2,16],[6,12],[18,16],[19,8]],"#432b35");
  poly(c,[[23,4],[26,12],[26,23],[36,17],[41,18],[41,33],[36,37],[29,31],[25,38],[21,38],[17,31],[10,37],[5,33],[5,18],[10,17],[20,23]],"#a56656");
  poly(c,[[23,4],[23,37],[20,31],[18,26],[9,32],[6,30],[6,19],[18,22],[20,12]],"#d9a58b");poly(c,[[23,4],[26,12],[28,22],[40,19],[40,30],[37,32],[28,26],[26,31],[23,37]],"#bf806b");
  rect(c,20,12,6,11,"#513b4e");rect(c,21,13,2,6,"#b9def3");for(const x of [7,32]){rect(c,x,20,7,12,"#503b43");for(let i=0;i<3;i++)rect(c,x+1,21+i*3,5,2,"#f4c490");rect(c,x+1,32,5,4,"#ef8d60")}
  rect(c,18,35,10,4,"#4e3942");rect(c,20,39,2,4,"#ffd9a4");rect(c,24,39,2,4,"#ffd9a4")
 });
 sprites.phantom=make(46,44,c=>{
  poly(c,[[23,0],[28,9],[30,17],[42,12],[45,15],[43,29],[35,36],[29,29],[27,40],[23,43],[19,40],[17,29],[11,36],[3,29],[1,15],[4,12],[16,17],[18,9]],"#202c45");
  poly(c,[[23,3],[27,12],[28,21],[40,16],[42,18],[39,28],[35,32],[28,25],[25,39],[21,39],[18,25],[11,32],[7,28],[4,18],[6,16],[18,21],[19,12]],"#465e81");
  poly(c,[[23,4],[23,39],[19,33],[17,25],[10,30],[7,27],[6,17],[18,21],[20,11]],"#829cba");poly(c,[[23,4],[27,13],[28,23],[40,18],[37,27],[35,30],[29,25],[26,34],[23,39]],"#607da0");
  rect(c,20,11,6,11,"#304063");rect(c,21,13,2,6,"#a2d6fa");for(const x of [7,32]){rect(c,x,19,7,7,"#2d3d59");rect(c,x+1,20,5,2,"#a5d5ff");rect(c,x+1,25,5,2,"#6a9eda")}
  rect(c,19,34,8,6,"#293b53");rect(c,20,39,2,4,"#80c4ff");rect(c,24,39,2,4,"#80c4ff");
 });
 sprites.cyclone=make(48,46,c=>{
  poly(c,[[24,1],[29,9],[31,17],[42,15],[47,22],[45,35],[36,41],[30,34],[28,44],[20,44],[18,34],[12,41],[3,35],[1,22],[6,15],[17,17],[19,9]],"#40313a");
  poly(c,[[24,4],[28,12],[28,24],[41,19],[44,22],[42,33],[36,37],[28,30],[25,41],[23,41],[20,30],[12,37],[6,33],[4,22],[7,19],[20,24],[20,12]],"#ad7d66");
  poly(c,[[24,5],[24,40],[21,32],[18,27],[11,35],[7,30],[8,21],[19,24],[21,13]],"#ddbb91");poly(c,[[24,5],[28,15],[29,24],[41,21],[41,30],[36,35],[30,27],[27,35],[24,40]],"#bf946e");
  rect(c,21,11,6,11,"#414a60");rect(c,22,13,2,6,"#b9e7ee");for(const x of [10,31]){rect(c,x-3,21,10,11,"#51434a");rect(c,x-1,23,6,7,"#d7d3b4");rect(c,x,24,4,2,"#433d42");rect(c,x+1,25,2,6,"#e6a762")}
  rect(c,20,36,8,6,"#524345");rect(c,22,42,4,3,"#ffcb7d");
 });
 sprites.sentinel=make(48,46,c=>{
  poly(c,[[24,0],[30,6],[34,17],[45,19],[47,27],[41,40],[31,37],[28,44],[20,44],[17,37],[7,40],[1,27],[3,19],[14,17],[18,6]],"#213e48");
  poly(c,[[24,4],[29,9],[32,20],[43,22],[44,27],[39,36],[29,33],[26,41],[22,41],[19,33],[9,36],[4,27],[5,22],[16,20],[19,9]],"#74a4a3");
  poly(c,[[24,5],[24,40],[20,32],[17,29],[9,34],[6,27],[8,23],[17,21],[20,11]],"#d3e7d7");poly(c,[[24,5],[29,12],[31,21],[40,23],[42,27],[39,34],[31,29],[28,32],[24,40]],"#a8c5bd");
  rect(c,20,11,8,11,"#285361");rect(c,21,12,3,7,"#9cf8e5");for(const x of [8,32]){rect(c,x,22,8,10,"#416f78");rect(c,x+1,24,6,5,"#a8ffe3");rect(c,x+2,25,4,3,"#effff4");rect(c,x+1,31,6,3,"#749b9b")}
  rect(c,20,35,8,6,"#315460");rect(c,21,41,6,3,"#9cf8e5");
 });
 sprites.inferno=make(46,44,c=>{
  poly(c,[[23,0],[29,11],[30,17],[42,19],[45,31],[40,40],[30,34],[27,43],[19,43],[16,34],[6,40],[1,31],[4,19],[16,17],[17,11]],"#452e33");
  poly(c,[[23,4],[27,13],[28,24],[40,23],[42,30],[38,35],[28,29],[25,40],[21,40],[18,29],[8,35],[4,30],[6,23],[18,24],[19,13]],"#a84f3d");
  poly(c,[[23,6],[23,38],[18,28],[8,32],[8,25],[19,20]],"#ecae73");poly(c,[[23,6],[27,20],[38,25],[38,32],[28,28],[23,38]],"#c77d55");
  rect(c,20,12,6,11,"#513b48");rect(c,21,13,3,7,"#ffd6a4");for(const x of [7,32]){rect(c,x,21,7,10,"#652f32");rect(c,x+1,22,5,6,"#ffb45d");rect(c,x+2,23,3,4,"#fff0af")}rect(c,18,35,10,5,"#5d3b3c");rect(c,20,40,6,3,"#ff8e49")
 });
 sprites.eclipse=make(44,48,c=>{
  poly(c,[[22,0],[28,10],[30,25],[41,12],[43,18],[40,39],[29,34],[26,46],[18,46],[15,34],[4,39],[1,18],[3,12],[14,25],[16,10]],"#292944");
  poly(c,[[22,5],[26,14],[28,30],[38,20],[37,34],[29,30],[24,43],[20,43],[15,30],[7,34],[6,20],[16,30],[18,14]],"#76679e");
  poly(c,[[22,5],[22,43],[17,29],[8,32],[7,23],[17,26],[19,13]],"#c1acce");rect(c,19,13,6,14,"#413e68");rect(c,20,15,2,8,"#b9bbff");
  for(const x of [5,32]){rect(c,x,9,7,26,"#53517b");rect(c,x+1,10,5,21,"#b3a5e8");rect(c,x+2,11,3,16,"#e1d1ff");rect(c,x+3,7,1,14,"#f9e8ff")}rect(c,18,39,8,5,"#484260");rect(c,20,44,4,3,"#c8aaff")
 });
 sprites.sovereign=make(50,46,c=>{
  poly(c,[[25,0],[31,8],[33,16],[45,12],[49,20],[47,34],[38,42],[31,36],[28,45],[22,45],[19,36],[12,42],[3,34],[1,20],[5,12],[17,16],[19,8]],"#333c42");
  poly(c,[[25,4],[29,11],[30,23],[43,17],[45,21],[44,32],[38,37],[30,31],[26,42],[24,42],[20,31],[12,37],[6,32],[5,21],[7,17],[20,23],[21,11]],"#8c927e");
  poly(c,[[25,5],[25,41],[20,28],[13,34],[8,30],[8,20],[20,23],[22,12]],"#d6cfad");poly(c,[[25,5],[29,14],[30,23],[42,20],[42,31],[38,34],[31,28],[25,41]],"#b9ac82");
  rect(c,21,11,8,12,"#324f69");rect(c,23,12,3,7,"#a7f0f7");for(const x of [8,35]){rect(c,x,19,7,13,"#56594f");rect(c,x+1,20,5,4,"#ffe0a1");rect(c,x+2,25,3,6,"#b6d9da")}rect(c,19,35,12,5,"#424a4c");rect(c,20,41,3,4,"#f7d991");rect(c,27,41,3,4,"#9de3f0")
 });
 sprites.helicopter=make(35,42,c=>{rect(c,16,5,3,17,"#312c30");rect(c,13,5,9,3,"#a98769");poly(c,[[12,13],[23,13],[27,23],[24,35],[17,40],[10,35],[8,23]],"#322d32");poly(c,[[14,15],[22,15],[24,24],[21,34],[17,37],[13,34],[11,24]],"#a17b59");rect(c,14,25,7,8,"#3c4c5b");rect(c,15,30,4,2,"#82bdce");rect(c,4,20,8,6,"#634737");rect(c,23,20,8,6,"#634737");rect(c,15,17,5,5,"#dfbb85");rect(c,16,18,3,3,"#242f39")});
 sprites.gunboat=make(30,44,c=>{poly(c,[[11,1],[19,1],[26,12],[27,33],[23,41],[7,41],[3,33],[4,12]],"#263b48");poly(c,[[12,4],[18,4],[23,13],[23,35],[20,38],[10,38],[7,35],[7,13]],"#738b8e");rect(c,9,12,12,18,"#9da9a2");rect(c,11,13,8,8,"#3c5860");rect(c,12,14,6,3,"#cee0d6");rect(c,10,24,10,8,"#506769");rect(c,13,26,4,10,"#303e48");rect(c,10,33,10,3,"#a1bdb6");rect(c,8,38,4,2,"#364e58");rect(c,18,38,4,2,"#364e58")});
 sprites.turret=make(28,28,c=>{rect(c,3,3,22,22,"#4c4c48");rect(c,5,5,18,18,"#7c857d");rect(c,7,7,14,14,"#aeb8ae");rect(c,9,10,10,10,"#56676a");rect(c,12,15,4,11,"#283d43");rect(c,13,15,1,10,"#c2d0c0");for(let i=0;i<4;i++)rect(c,5+(i%2)*16,5+Math.floor(i/2)*16,2,2,"#e3d3a4")});
 sprites.frigate=make(90,78,c=>{poly(c,[[45,0],[68,12],[82,32],[82,62],[72,77],[18,77],[8,62],[8,32],[22,12]],"#1d3544");poly(c,[[45,5],[65,15],[76,34],[76,62],[68,72],[22,72],[14,62],[14,34],[25,15]],"#64808b");rect(c,28,21,34,40,"#9bb1b2");rect(c,30,24,30,11,"#395b68");rect(c,35,28,20,3,"#b6e6e4");rect(c,33,40,24,17,"#425d65");rect(c,37,43,16,10,"#b3b8a6");for(const x of [22,68]){rect(c,x-6,35,12,13,"#293f4a");rect(c,x-4,37,8,8,"#a8b8b4");rect(c,x-1,43,3,12,"#435e65")}rect(c,26,64,38,5,"#394f59");rect(c,29,65,5,3,"#e2b37a");rect(c,56,65,5,3,"#e2b37a")});
 sprites.rover=make(28,34,c=>{rect(c,2,5,7,25,"#403d37");rect(c,19,5,7,25,"#403d37");for(let y=6;y<29;y+=4){rect(c,3,y,5,2,"#81786a");rect(c,20,y,5,2,"#81786a")}rect(c,7,3,14,28,"#706557");rect(c,9,5,10,24,"#bc9c70");rect(c,10,11,8,9,"#5d6864");rect(c,12,16,4,14,"#433e39");rect(c,13,16,1,12,"#d0b590")});
 sprites.drone=make(28,26,c=>{poly(c,[[14,1],[18,6],[26,4],[27,15],[20,23],[14,25],[8,23],[1,15],[2,4],[10,6]],"#343548");poly(c,[[14,4],[18,9],[23,7],[24,14],[18,20],[14,22],[10,20],[4,14],[5,7],[10,9]],"#9b9eaa");rect(c,11,8,6,9,"#46516a");rect(c,12,9,4,3,"#f198af");rect(c,6,12,3,3,"#f5c3b5");rect(c,19,12,3,3,"#f5c3b5")});
 sprites.gunship=make(40,40,c=>{poly(c,[[20,1],[27,6],[30,14],[37,15],[39,25],[33,33],[26,30],[24,39],[16,39],[14,30],[7,33],[1,25],[3,15],[10,14],[13,6]],"#383547");poly(c,[[20,4],[26,9],[27,18],[35,18],[36,24],[31,29],[25,26],[23,36],[17,36],[15,26],[9,29],[4,24],[5,18],[13,18],[14,9]],"#a3848c");rect(c,16,10,8,13,"#36515d");rect(c,17,12,5,4,"#c6e2df");for(const x of [5,28]){rect(c,x,20,7,9,"#50424d");rect(c,x+1,21,5,3,"#d7ad94");rect(c,x+2,28,3,6,"#e5aa75")}rect(c,18,35,4,3,"#f1ccb0")});
 sprites.crawler=make(90,82,c=>{for(const x of [3,67]){rect(c,x,7,20,70,"#3f423a");for(let y=9;y<76;y+=6)rect(c,x+2,y,16,3,"#787364")}rect(c,19,4,52,74,"#6f6452");rect(c,24,9,42,62,"#bd9b6d");rect(c,28,14,34,22,"#8c805f");rect(c,35,25,20,28,"#514f42");rect(c,40,38,10,39,"#363c39");rect(c,43,39,4,36,"#9eb7a3");for(const x of [25,57]){rect(c,x,48,8,19,"#4e5144");rect(c,x+1,50,6,5,"#d7c19d")}rect(c,27,12,36,3,"#e2ca9e")});
 sprites.skyfort=make(96,72,c=>{poly(c,[[48,0],[58,10],[91,22],[94,44],[80,64],[58,57],[53,70],[43,70],[38,57],[16,64],[2,44],[5,22],[38,10]],"#273a4c");poly(c,[[48,5],[57,15],[87,27],[88,42],[78,58],[57,51],[52,64],[44,64],[39,51],[18,58],[8,42],[9,27],[39,15]],"#788c9d");poly(c,[[48,7],[48,62],[39,47],[19,54],[12,41],[14,28],[40,18]],"#bac8ce");rect(c,39,19,18,22,"#415369");rect(c,42,21,12,10,"#afd6dd");for(const x of [16,69]){rect(c,x,30,12,19,"#34475b");rect(c,x+2,32,8,8,"#c6d0d4");rect(c,x+3,45,6,5,"#7ad4f4")}rect(c,42,50,12,10,"#415569")});
 sprites.skimmer=make(32,25,c=>{poly(c,[[16,1],[20,7],[30,9],[31,16],[24,23],[16,20],[8,23],[1,16],[2,9],[12,7]],"#352e43");poly(c,[[16,4],[20,10],[27,11],[28,15],[23,20],[16,17],[9,20],[4,15],[5,11],[12,10]],"#9b6b84");rect(c,13,7,6,9,"#3c5064");rect(c,14,9,4,3,"#f2abc0");for(const x of [4,24]){rect(c,x,12,4,4,"#e5c494");rect(c,x+1,18,2,4,"#f39486")}});
 sprites.sentry=make(30,30,c=>{poly(c,[[8,1],[22,1],[29,8],[29,22],[22,29],[8,29],[1,22],[1,8]],"#29303e");poly(c,[[9,3],[21,3],[27,9],[27,21],[21,27],[9,27],[3,21],[3,9]],"#687b8c");rect(c,8,8,14,14,"#405363");rect(c,10,10,10,10,"#b9bdad");rect(c,13,13,4,15,"#354453");rect(c,14,15,1,10,"#e3ad75");for(const x of [5,23])rect(c,x,6,2,4,"#f7ad78")});
 sprites.iceboat=make(30,48,c=>{poly(c,[[15,0],[26,12],[27,36],[23,45],[7,45],[3,36],[4,12]],"#314b64");poly(c,[[15,4],[23,14],[23,34],[20,42],[10,42],[7,34],[7,14]],"#a8bec7");rect(c,9,16,12,18,"#6c8c9e");rect(c,11,18,8,8,"#36566c");rect(c,12,19,6,3,"#b4deea");rect(c,10,28,10,8,"#d7e2e0");rect(c,13,30,4,11,"#4b7187");rect(c,8,39,14,2,"#c2d9dc")});
 sprites.railguard=make(64,90,c=>{rect(c,5,1,54,87,"#27343e");rect(c,9,4,46,81,"#52667a");rect(c,12,7,40,75,"#9d9d98");for(let y=9;y<80;y+=14){rect(c,13,y,38,2,"#57616a");rect(c,15,y+4,5,6,"#e1b575");rect(c,44,y+4,5,6,"#e1b575")}rect(c,20,16,24,28,"#4c5965");rect(c,23,19,18,15,"#c0c9c5");rect(c,28,29,8,38,"#35424d");rect(c,30,30,3,35,"#b4cbd0");rect(c,19,69,26,10,"#5b6872")});
 sprites.icewarden=make(96,80,c=>{poly(c,[[48,1],[69,10],[88,27],[94,51],[80,75],[16,75],[2,51],[8,27],[27,10]],"#213c55");poly(c,[[48,5],[66,14],[83,29],[88,50],[75,70],[21,70],[8,50],[13,29],[30,14]],"#7d9aab");poly(c,[[48,8],[48,66],[23,65],[15,48],[19,30],[31,17]],"#bfced0");rect(c,31,21,34,39,"#466b81");rect(c,36,25,24,16,"#c5e8e8");rect(c,38,27,20,8,"#497f9c");for(const x of [16,69]){rect(c,x,33,12,20,"#3e5b70");rect(c,x+3,37,6,13,"#a9e5fa");rect(c,x+5,51,3,14,"#d0eef0")}rect(c,36,59,24,6,"#334c64")});
 sprites.ember=make(28,28,c=>{poly(c,[[14,1],[26,11],[22,23],[14,26],[6,23],[2,11]],"#542f39");poly(c,[[14,5],[22,12],[19,21],[14,23],[9,21],[6,12]],"#bd654d");rect(c,11,9,6,9,"#523b48");rect(c,12,11,4,4,"#ffcf88");rect(c,4,15,4,5,"#f49f69");rect(c,20,15,4,5,"#f49f69")});
 sprites.foundry=make(36,38,c=>{rect(c,3,4,30,31,"#382d35");rect(c,6,7,24,27,"#855e50");for(const x of [6,24]){rect(c,x,8,6,24,"#53454a");for(let y=10;y<31;y+=5)rect(c,x+1,y,4,2,"#df9b66")}rect(c,13,9,10,18,"#bb9775");rect(c,16,17,4,18,"#502e35");rect(c,17,18,2,15,"#ffb35e")});
 sprites.satellite=make(36,24,c=>{rect(c,0,5,11,14,"#374361");rect(c,25,5,11,14,"#374361");for(const x of [2,7,27,32]){rect(c,x,6,3,12,"#8797d1");rect(c,x,11,3,1,"#d0c6ec")}rect(c,10,10,16,3,"#b6a8bd");poly(c,[[18,1],[24,6],[24,18],[18,23],[12,18],[12,6]],"#777d9f");rect(c,15,7,6,10,"#41455f");rect(c,17,9,2,6,"#dccfff")});
 sprites.forgeguard=make(94,90,c=>{poly(c,[[47,1],[76,15],[91,37],[86,76],[69,87],[25,87],[8,76],[3,37],[18,15]],"#412e35");poly(c,[[47,7],[72,20],[85,39],[80,73],[66,81],[28,81],[14,73],[9,39],[22,20]],"#a27760");rect(c,31,20,32,43,"#573b3d");for(let y=23;y<61;y+=7){rect(c,34,y,26,4,"#ffac58");rect(c,39,y+1,16,2,"#ffe0a0")}for(const x of [14,65]){rect(c,x,33,15,36,"#57454b");rect(c,x+3,36,9,22,"#c2a27d");rect(c,x+5,48,5,21,"#412d38")}rect(c,23,74,48,4,"#e2a375")});
 sprites.orbitguard=make(100,80,c=>{poly(c,[[50,1],[67,14],[91,20],[98,40],[91,61],[67,67],[50,79],[33,67],[9,61],[2,40],[9,20],[33,14]],"#353650");poly(c,[[50,7],[64,20],[87,24],[92,40],[87,57],[64,61],[50,73],[36,61],[13,57],[8,40],[13,24],[36,20]],"#7883a6");for(const x of [13,68]){rect(c,x,29,19,23,"#474d72");for(let i=0;i<4;i++)rect(c,x+2+i*4,31,2,19,"#bcb9e8")}rect(c,38,23,24,35,"#3b496d");rect(c,43,29,14,23,"#d7c8ff");rect(c,47,33,6,15,"#f2e6ff")});
 sprites.deckfighter=make(34,32,c=>{poly(c,[[17,1],[22,11],[32,18],[32,26],[23,23],[21,30],[13,30],[11,23],[2,26],[2,18],[12,11]],"#3d353c");poly(c,[[17,4],[20,13],[29,19],[29,23],[21,19],[19,27],[15,27],[13,19],[5,23],[5,19],[14,13]],"#c18d72");rect(c,14,10,6,10,"#485365");rect(c,15,11,3,6,"#d4e4de");rect(c,6,19,6,2,"#f1c599");rect(c,22,19,6,2,"#f1c599")});
 sprites.destroyer=make(36,52,c=>{poly(c,[[18,0],[31,13],[33,37],[26,49],[10,49],[3,37],[5,13]],"#343a48");poly(c,[[18,4],[27,15],[29,36],[24,45],[12,45],[7,36],[9,15]],"#807c76");rect(c,11,12,14,25,"#b4a69a");rect(c,14,16,8,8,"#4d5666");rect(c,15,17,6,3,"#bac8d0");rect(c,11,28,14,7,"#625d62");rect(c,15,30,6,16,"#414852");rect(c,17,31,2,13,"#ddc496");rect(c,9,39,4,3,"#e4a96f");rect(c,23,39,4,3,"#e4a96f")});
 sprites.stormjet=make(36,34,c=>{poly(c,[[18,0],[23,8],[26,17],[35,20],[34,28],[24,25],[21,33],[15,33],[12,25],[2,28],[1,20],[10,17],[13,8]],"#252d4c");poly(c,[[18,4],[21,11],[24,20],[31,22],[30,25],[22,22],[19,30],[17,30],[14,22],[6,25],[5,22],[12,20],[15,11]],"#788caa");poly(c,[[18,5],[18,29],[15,22],[7,24],[8,21],[14,17]],"#c0cbd6");rect(c,15,10,6,10,"#3b4d70");rect(c,16,11,4,6,"#c8bdff");rect(c,15,28,6,4,"#b9d7fc")});
 sprites.drilltank=make(36,42,c=>{for(const x of [2,27]){rect(c,x,5,7,30,"#353238");for(let y=7;y<34;y+=5)rect(c,x+1,y,5,2,"#a79a82")}rect(c,9,4,18,30,"#67645e");rect(c,11,6,14,24,"#c2976b");rect(c,12,10,12,10,"#4c4b54");poly(c,[[12,22],[24,22],[22,36],[18,41],[14,36]],"#555360");for(let y=23;y<38;y+=4)rect(c,15,y,6,2,"#e2c4a1")});
 sprites.carrierescort=make(104,86,c=>{poly(c,[[52,1],[83,12],[98,25],[101,66],[85,84],[19,84],[3,66],[6,25],[21,12]],"#3b3945");poly(c,[[52,6],[80,17],[93,29],[95,64],[82,79],[22,79],[9,64],[11,29],[24,17]],"#898279");rect(c,25,14,54,62,"#a39989");rect(c,33,17,38,56,"#4f5660");for(let y=20;y<73;y+=11)rect(c,50,y,3,6,"#e4c797");for(const x of [14,78]){rect(c,x,35,12,21,"#464b57");rect(c,x+2,37,8,11,"#c2b4a0");rect(c,x+5,45,2,12,"#3a3d49")}rect(c,54,24,16,24,"#65707b");rect(c,56,27,12,5,"#d7d2ba")});
 sprites.stormguard=make(100,83,c=>{poly(c,[[50,1],[63,15],[92,19],[99,41],[84,71],[64,66],[56,82],[44,82],[36,66],[16,71],[1,41],[8,19],[37,15]],"#242c49");poly(c,[[50,8],[61,21],[88,24],[93,40],[81,65],[62,60],[54,75],[46,75],[38,60],[19,65],[7,40],[12,24],[39,21]],"#8494b2");rect(c,36,25,28,27,"#455370");rect(c,41,29,18,13,"#b6c6e8");for(const x of [16,68]){rect(c,x,31,16,24,"#39465f");rect(c,x+3,34,10,15,"#c1cee0");rect(c,x+5,50,6,4,"#a3c9ff")}rect(c,44,61,12,11,"#6b609d")});
 sprites.tunnelguard=make(104,90,c=>{for(const x of [2,82]){rect(c,x,10,20,70,"#35343c");for(let y=13;y<78;y+=6)rect(c,x+3,y,14,3,"#89887b")}rect(c,20,2,64,80,"#75685e");rect(c,25,6,54,72,"#b89c78");rect(c,30,13,44,26,"#4a4c50");rect(c,34,16,36,19,"#767d77");poly(c,[[39,36],[65,36],[65,63],[52,88],[39,63]],"#4b4a51");for(let y=41;y<73;y+=6)rect(c,42,y,20,2,"#d9c39b");for(const x of [26,70]){rect(c,x,45,8,21,"#513c3e");rect(c,x+2,49,4,11,"#f0ae66")}});
 sprites.junglewing=make(36,34,c=>{poly(c,[[18,1],[23,9],[26,16],[34,10],[35,24],[28,29],[22,24],[20,33],[16,33],[14,24],[8,29],[1,24],[2,10],[10,16],[13,9]],"#293f39");poly(c,[[18,5],[21,12],[23,20],[31,15],[31,23],[27,25],[21,21],[18,30],[15,21],[9,25],[5,23],[5,15],[13,20],[15,12]],"#8ba478");rect(c,15,10,6,11,"#344f54");rect(c,16,11,3,7,"#c7e5c0");rect(c,7,19,4,3,"#d6bb77");rect(c,25,19,4,3,"#d6bb77")});
 sprites.mirrorpod=make(36,30,c=>{poly(c,[[7,1],[28,1],[35,10],[35,20],[28,29],[7,29],[1,20],[1,10]],"#4d5261");poly(c,[[8,4],[27,4],[32,11],[32,19],[27,26],[8,26],[4,19],[4,11]],"#b6c4c9");for(const x of [7,21]){rect(c,x,7,8,16,"#54768c");rect(c,x+1,8,6,3,"#ddf1e9");rect(c,x+2,12,2,10,"#99ccd6")}rect(c,16,8,4,14,"#d8ae6a")});
 sprites.salvage=make(37,40,c=>{rect(c,3,5,31,30,"#42393b");rect(c,5,8,11,23,"#9a7761");rect(c,20,4,13,27,"#777f7a");rect(c,9,12,18,21,"#b09276");rect(c,13,14,11,10,"#44494e");rect(c,16,20,5,18,"#484048");for(let i=0;i<4;i++){rect(c,6,9+i*5,6,2,"#dcb285");rect(c,25,7+i*5,6,2,"#a9aa91")}rect(c,15,24,7,3,"#e6ad65")});
 sprites.bastiondrone=make(36,36,c=>{poly(c,[[9,1],[27,1],[35,9],[35,27],[27,35],[9,35],[1,27],[1,9]],"#35414d");poly(c,[[10,4],[26,4],[32,10],[32,26],[26,32],[10,32],[4,26],[4,10]],"#9aa9b0");rect(c,8,8,20,20,"#566878");rect(c,12,12,12,12,"#b2dbe2");rect(c,15,15,6,6,"#e4f1ec");rect(c,4,16,6,4,"#eab876");rect(c,26,16,6,4,"#eab876")});
 sprites.royalguard=make(40,38,c=>{poly(c,[[20,1],[27,8],[30,15],[39,11],[39,29],[31,36],[26,30],[23,37],[17,37],[14,30],[9,36],[1,29],[1,11],[10,15],[13,8]],"#3b3549");poly(c,[[20,4],[25,11],[28,20],[36,16],[36,27],[31,32],[26,25],[22,34],[18,34],[14,25],[9,32],[4,27],[4,16],[12,20],[15,11]],"#aca189");rect(c,16,11,8,13,"#4e526d");rect(c,18,12,4,7,"#dbe1ff");for(const x of [7,28]){rect(c,x,18,5,10,"#686078");rect(c,x+1,19,3,6,"#ecd195")}rect(c,17,33,6,4,"#e5bd8c")});
 sprites.junglefort=make(108,88,c=>{for(const x of [2,83]){rect(c,x,9,23,68,"#33423a");for(let y=12;y<76;y+=6)rect(c,x+3,y,17,3,"#788674")}poly(c,[[29,4],[79,4],[91,29],[83,76],[25,76],[17,29]],"#5b6753");rect(c,30,10,48,60,"#9d9d76");rect(c,37,18,34,30,"#486259");rect(c,43,23,22,15,"#abc4a1");rect(c,49,39,10,42,"#384a44");rect(c,52,40,4,37,"#d6c48c");for(const x of [25,72])rect(c,x,51,11,14,"#4b5950")});
 sprites.solarfort=make(108,90,c=>{poly(c,[[54,1],[91,16],[106,43],[95,75],[54,89],[13,75],[2,43],[17,16]],"#394d60");poly(c,[[54,7],[87,21],[100,43],[90,71],[54,83],[18,71],[8,43],[21,21]],"#a4b9c0");for(const x of [14,70]){rect(c,x,32,24,25,"#527994");for(let i=0;i<4;i++)rect(c,x+2+i*5,34,3,21,"#b8d9e0")}rect(c,41,24,26,43,"#4a687d");rect(c,46,29,16,33,"#d5e8e0");rect(c,51,32,6,27,"#ecce80")});
 sprites.scrapfort=make(110,88,c=>{rect(c,4,8,48,70,"#575054");rect(c,58,3,48,78,"#515d5e");rect(c,8,12,40,61,"#a68064");rect(c,62,8,40,68,"#88978f");for(const x of [10,70]){rect(c,x,18,29,26,"#4d5058");rect(c,x+3,21,23,13,"#b7b39a");rect(c,x+12,31,5,36,"#3d4148")}rect(c,48,24,14,35,"#b8a47e");rect(c,49,31,12,5,"#eea670")});
 sprites.gatefort=make(112,94,c=>{rect(c,2,3,108,86,"#333f4c");rect(c,7,8,98,78,"#7f8d95");for(const x of [10,78]){rect(c,x,15,24,59,"#4f6576");for(let y=18;y<70;y+=8)rect(c,x+3,y,18,4,"#acc4c7")}rect(c,37,20,38,54,"#353f52");rect(c,43,25,26,44,"#a7c6ca");rect(c,49,30,14,36,"#465e77");rect(c,53,34,6,30,"#e9cf85")});
 sprites.crownfort=make(114,94,c=>{poly(c,[[57,1],[77,12],[105,18],[113,46],[99,74],[78,70],[63,92],[51,92],[36,70],[15,74],[1,46],[9,18],[37,12]],"#3c3b50");poly(c,[[57,7],[73,19],[101,24],[106,46],[95,68],[77,63],[61,86],[53,86],[37,63],[19,68],[8,46],[13,24],[41,19]],"#aaa48e");rect(c,44,21,26,38,"#535973");rect(c,49,25,16,16,"#d4d8e2");for(const x of [17,82]){rect(c,x,31,15,26,"#676179");rect(c,x+3,34,9,17,"#e1cf9c")}rect(c,49,67,16,14,"#59566d")});
 // Pixel-textured scenery, pre-rendered once — no remote images or per-frame noise allocation.
 let seed=1987;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const ocean=make(320,480,c=>{rect(c,0,0,320,480,"#1d6179");for(let i=0;i<2600;i++){const x=rand()*320,y=rand()*480,w=3+rand()*16;rect(c,x,y,w,1,["#206a83","#246e87","#286f85","#368197","#19596f"][Math.floor(rand()*5)])}for(let i=0;i<120;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,4+rand()*10,1,"#4b94a4");rect(c,x+3,y+1,3,1,"#2e7b91")}});
 function island(side){return make(175,380,c=>{
  const pts=[[0,0],[49,0],[61,17],[91,26],[102,47],[132,58],[138,83],[151,103],[133,124],[155,152],[144,182],[164,211],[139,225],[132,257],[106,278],[103,307],[81,323],[70,354],[33,365],[0,380]];
  poly(c,pts.map(p=>[p[0]+6,p[1]]),"#6daca9");poly(c,pts,"#d8d5a0");poly(c,pts.map(p=>[Math.max(0,p[0]-11),p[1]]),"#577e66");poly(c,pts.map(p=>[Math.max(0,p[0]-25),p[1]]),"#386657");
  c.save();c.beginPath();pts.map(p=>[Math.max(0,p[0]-22),p[1]]).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
  for(let i=0;i<300;i++){let x=rand()*130,y=rand()*370;rect(c,x,y,4+rand()*8,3+rand()*5,["#4f795f","#345c50","#416f59","#67916b"][Math.floor(rand()*4)])}
  for(let y=20;y<370;y+=32){for(let k=0;k<3;k++){const x=rand()*115;rect(c,x-3,y+3,9,6,"#294b44");poly(c,[[x,y-5],[x+6,y+5],[x-6,y+5]],"#668b62");rect(c,x-1,y+3,2,5,"#394e41")}}
  rect(c,8,188,80,12,"#536567");rect(c,8,192,80,2,"#a3ae9e");for(let x=10;x<84;x+=13)rect(c,x,194,7,1,"#e2dcb9");
  for(const [x,y] of [[13,145],[45,159],[18,216],[65,213]]){rect(c,x+3,y+4,21,15,"#2c4b4a");rect(c,x,y,20,14,"#7f9290");rect(c,x+2,y+2,16,10,"#b9c2ac");rect(c,x+3,y+3,14,1,"#e2dec1");rect(c,x+4,y+9,6,3,"#647b7b")}
  c.restore();
 })}
 const land=island(),cloud=make(100,52,c=>{for(let i=0;i<130;i++){let x=rand()*90+5,y=rand()*44+4;if(Math.pow((x-50)/49,2)+Math.pow((y-26)/22,2)<1)rect(c,x,y,4+rand()*15,3+rand()*7,["#b8d0cb22","#dbe7d22e","#e9f0dd33"][Math.floor(rand()*3)])}});
 const desert=make(320,480,c=>{
  rect(c,0,0,320,480,"#b78c64");for(let i=0;i<100;i++){const x=rand()*320,y=rand()*480,w=25+rand()*90;poly(c,[[x,y],[x+w*.45,y-10],[x+w,y+4],[x+w*.6,y+11]],["#c7986d","#cfa579","#aa7c56","#d5af80"][Math.floor(rand()*4)])}
  for(let i=0;i<2500;i++)rect(c,rand()*320,rand()*480,1+rand()*6,1,["#c19369","#d2aa7c","#9f7656","#b0835b"][Math.floor(rand()*4)]);
  for(let i=0;i<40;i++){const x=rand()*320,y=rand()*480;poly(c,[[x,y],[x+9,y-5],[x+15,y+4],[x+6,y+7]],"#8e654d");poly(c,[[x,y],[x+9,y-5],[x+11,y+1],[x+3,y+3]],"#d0a078")}
 });
 const canyon=make(146,480,c=>{
  let edge=[[0,0],[70,0],[92,34],[111,78],[90,110],[118,162],[99,218],[132,262],[97,310],[116,358],[80,410],[65,480],[0,480]];
  poly(c,edge.map(x=>[x[0]+8,x[1]]),"#735743");poly(c,edge,"#936648");poly(c,edge.map(x=>[Math.max(0,x[0]-14),x[1]]),"#ce9565");poly(c,edge.map(x=>[Math.max(0,x[0]-32),x[1]]),"#b77e56");
  c.save();c.beginPath();edge.map(x=>[Math.max(0,x[0]-19),x[1]]).forEach((x,i)=>i?c.lineTo(...x):c.moveTo(...x));c.closePath();c.clip();for(let i=0;i<120;i++){let x=rand()*100,y=rand()*480;rect(c,x,y,9+rand()*20,2,"#e2bc8a55")}c.restore();
  for(let y=45;y<440;y+=86){rect(c,12,y,42,30,"#5e5c50");rect(c,15,y+3,36,24,"#8a8d76");rect(c,18,y+6,30,5,"#c1b99b");rect(c,26,y+12,13,10,"#465a5a")}
 });
 const mountain=make(320,480,c=>{
  rect(c,0,0,320,480,"#5e7686");for(let i=0;i<39;i++){const x=rand()*320,y=rand()*480,w=45+rand()*100,h=32+rand()*82;poly(c,[[x-w/2,y+h*.25],[x-w*.2,y-h*.3],[x,y-h*.6],[x+w*.3,y-h*.15],[x+w/2,y+h*.25],[x,y+h*.55]],"#455e72");poly(c,[[x-w/2,y+h*.25],[x-w*.2,y-h*.3],[x,y-h*.6],[x+3,y+h*.35]],"#a2b6b9");poly(c,[[x-w*.22,y-h*.29],[x,y-h*.6],[x+w*.22,y-h*.2],[x+w*.07,y-h*.16],[x-4,y-h*.05]],"#e1e9e4");poly(c,[[x,y-h*.6],[x+w*.3,y-h*.15],[x+w/2,y+h*.25],[x+4,y+h*.35]],"#677f90")}
  for(let i=0;i<800;i++)rect(c,rand()*320,rand()*480,2+rand()*4,1,"#d5e5e21c");
 });
 const outpost=make(152,350,c=>{
  poly(c,[[0,0],[58,0],[88,38],[127,68],[115,120],[141,172],[118,215],[128,274],[63,350],[0,350]],"#304e64");
  poly(c,[[0,0],[48,0],[77,43],[108,72],[98,122],[122,173],[95,214],[105,266],[49,342],[0,350]],"#b6c7ca");poly(c,[[0,36],[57,54],[83,87],[54,123],[85,181],[69,220],[91,259],[0,315]],"#6a8693");
  rect(c,8,118,98,102,"#405764");rect(c,12,122,90,94,"#9cb0b2");rect(c,20,131,74,76,"#536e7d");rect(c,24,137,66,16,"#b8c8c8");rect(c,28,141,58,8,"#415b6b");rect(c,32,160,50,40,"#344e62");for(let y=164;y<198;y+=7)rect(c,37,y,40,3,"#8299a1");for(const x of [16,91]){rect(c,x,125,6,89,"#e0dfc6");rect(c,x,155,6,9,"#dda270")}
 });
 const city=make(320,480,c=>{
  rect(c,0,0,320,480,"#1b263a");for(let y=0;y<480;y+=80){rect(c,0,y+62,320,15,"#31434d");rect(c,0,y+69,320,1,"#bca477");for(let x=6;x<320;x+=18)rect(c,x,y+69,8,1,"#e2c48a")}
  for(let x=0;x<320;x+=64){rect(c,x+54,0,9,480,"#273b4b");for(let y=4;y<480;y+=19)rect(c,x+58,y,1,8,"#879794")}
  for(let y=0;y<480;y+=80)for(let x=0;x<320;x+=64){
   if(x>108&&x<203)continue;let w=38+Math.floor(rand()*11),h=37+Math.floor(rand()*18),bx=x+4,by=y+5;
   rect(c,bx+5,by+7,w,h,"#101a2d");rect(c,bx,by,w,h,"#465366");rect(c,bx+3,by+3,w-6,h-6,"#293d54");rect(c,bx,by,w,2,"#697f8d");rect(c,bx+w-2,by,2,h,"#202d44");
   for(let iy=by+6;iy<by+h-4;iy+=8)for(let ix=bx+5;ix<bx+w-4;ix+=8)rect(c,ix,iy,4,3,rand()<.65?["#d5b87e","#6fc9d6","#c38db1"][Math.floor(rand()*3)]:"#364b63");
   if(rand()<.7){rect(c,bx+5,by+5,w-10,8,"#536577");rect(c,bx+8,by+7,w-16,4,"#283a4c")}
  }
  rect(c,112,0,96,480,"#263543");rect(c,117,0,86,480,"#34434c");for(let i=0;i<2;i++){const x=132+i*45;rect(c,x-8,0,16,480,"#1c2a34");for(let y=0;y<480;y+=9)rect(c,x-8,y,16,2,"#5e6365");rect(c,x-5,0,2,480,"#c9c2a4");rect(c,x+3,0,2,480,"#c9c2a4")}
  for(let y=19;y<480;y+=75){rect(c,103,y,4,9,"#8decdf");rect(c,213,y+26,4,9,"#f6a48f")}
 });
 const industrial=make(148,310,c=>{
  rect(c,0,0,148,310,"#26394b");rect(c,5,5,138,300,"#43566a");rect(c,9,9,130,292,"#273f54");
  for(let y=16;y<285;y+=42){rect(c,12,y,50,32,"#687789");rect(c,16,y+4,42,24,"#3b5365");for(let x=20;x<55;x+=8)rect(c,x,y+11,5,10,"#b4d9d9");rect(c,80,y+7,53,20,"#54677a");for(let i=0;i<6;i++)rect(c,84+i*7,y+12,4,9,"#a6a9a3")}
  rect(c,67,8,8,292,"#162a3a");for(let y=12;y<290;y+=17)rect(c,69,y,4,6,"#d59d80");rect(c,8,292,132,3,"#75cbd1");
 });
 const iceSea=make(320,480,c=>{
  rect(c,0,0,320,480,"#285c79");for(let i=0;i<1800;i++)rect(c,rand()*320,rand()*480,2+rand()*14,1,["#326985","#417d98","#2e6383","#396e89"][Math.floor(rand()*4)]);
  for(let i=0;i<40;i++){let x=rand()*320,y=rand()*480,w=9+rand()*48,h=9+rand()*38;
   poly(c,[[x-w/2,y],[x-w*.25,y-h*.48],[x+w*.3,y-h*.38],[x+w*.5,y+h*.12],[x+w*.08,y+h*.47],[x-w*.35,y+h*.26]],"#6f9eae");
   poly(c,[[x-w/2,y-3],[x-w*.25,y-h*.48-3],[x+w*.3,y-h*.38-3],[x+w*.5,y+h*.12-3],[x+w*.08,y+h*.47-3],[x-w*.35,y+h*.26-3]],"#c4dee1");
   poly(c,[[x-w*.25,y-h*.48-3],[x+w*.3,y-h*.38-3],[x+w*.06,y],[x-w*.2,y+h*.1]],"#e6f0e9");line(c,x-w*.17,y-h*.1,x+w*.11,y+h*.15,"#8eb5c3",1)
  }
 });
 const glacier=make(153,430,c=>{
  const edge=[[0,0],[76,0],[105,27],[90,60],[129,96],[116,144],[146,188],[121,241],[134,281],[91,333],[105,377],[59,430],[0,430]];
  poly(c,edge.map(p=>[p[0]+4,p[1]+3]),"#6d99b1");poly(c,edge,"#afcdd3");poly(c,edge.map(p=>[Math.max(0,p[0]-15),p[1]]),"#e7eee6");
  for(let i=0;i<110;i++){const x=rand()*58,y=rand()*430;rect(c,x,y,4+rand()*15,1,"#9cbcca75")}
  for(let i=0;i<5;i++){const y=37+i*78;line(c,0,y,36,y+24,"#7da7b9",2);line(c,36,y+24,70,y+13,"#8bb5c5",1)}
  rect(c,7,172,82,76,"#6b879a");rect(c,11,177,74,66,"#c4d5d7");rect(c,15,181,66,57,"#778f9f");rect(c,18,185,60,13,"#cbd7d9");for(let x=22;x<74;x+=11)rect(c,x,188,7,6,"#355b78");rect(c,27,204,37,27,"#42677d");for(let y=207;y<229;y+=6)rect(c,30,y,31,2,"#b6cbd0");rect(c,21,234,48,3,"#e6ab73")
 });
 const snow=make(320,480,c=>{for(let i=0;i<260;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,rand()<.12?2:1,1,"#d5edf17c")}});
 const forge=make(320,480,c=>{
  rect(c,0,0,320,480,"#352b32");for(let i=0;i<1000;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,3+rand()*16,1,["#4b3436","#5d3c38","#3c3034","#65473d"][Math.floor(rand()*4)])}
  for(let i=0;i<4;i++){let y=i*120;poly(c,[[0,y+7],[62,y+17],[83,y+52],[151,y+57],[191,y+81],[242,y+80],[320,y+110],[320,y+127],[240,y+95],[181,y+97],[145,y+72],[72,y+70],[46,y+33],[0,y+21]],"#8b4537");line(c,0,y+14,55,y+25,"#f19a51",5);line(c,55,y+25,79,y+60,"#f19a51",5);line(c,79,y+60,148,y+65,"#f3a759",5);line(c,148,y+65,187,y+90,"#f3a759",5);line(c,187,y+90,242,y+87,"#f6bf69",4);line(c,242,y+87,320,y+117,"#f19a51",5)}
  for(let side=0;side<2;side++){let x=side?240:8;for(let y=17;y<480;y+=118){rect(c,x,y,72,79,"#2b2d35");rect(c,x+3,y+4,66,69,"#6d625c");rect(c,x+7,y+7,58,12,"#9e826c");for(let i=0;i<6;i++)rect(c,x+10,y+24+i*6,50,3,"#3d3c44");for(const dx of [8,57]){rect(c,x+dx,y+58,7,14,"#4b3536");rect(c,x+dx+2,y+61,3,8,"#eaa169")}}}
 });
 const orbit=make(320,480,c=>{
  rect(c,0,0,320,480,"#11192f");for(let i=0;i<330;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,rand()<.10?2:1,1,["#394863","#61738e","#b6c4da","#f0dbce"][Math.floor(rand()*4)])}
  for(let i=0;i<55;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,1,2,"#7777ab")}
  gPlanet(c);
 });
 function gPlanet(c){c.fillStyle="#253955";c.beginPath();c.arc(258,222,166,0,Math.PI*2);c.fill();c.save();c.beginPath();c.arc(258,222,162,0,Math.PI*2);c.clip();for(let i=0;i<26;i++){let y=61+i*13;poly(c,[[92,y],[164,y+7],[201,y-5],[268,y+9],[338,y-3],[415,y+8],[415,y+18],[338,y+11],[268,y+21],[201,y+6],[164,y+18],[92,y+10]],i%2?"#374f6e":"#435b76")}for(let i=0;i<12;i++){let x=138+rand()*270,y=76+rand()*300;poly(c,[[x,y],[x+26,y-9],[x+65,y+4],[x+58,y+15],[x+18,y+20]],"#8192a266")}c.restore();c.strokeStyle="#89b1ca";c.lineWidth=2;c.beginPath();c.arc(258,222,165,0,Math.PI*2);c.stroke()}
 const starLayer=make(320,480,c=>{for(let i=0;i<100;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,1,rand()<.15?2:1,"#d7e3f4ad")}})
 const naval=make(320,480,c=>{
  rect(c,0,0,320,480,"#3c526b");for(let i=0;i<1600;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,5+rand()*19,1,["#465d74","#6c7180","#997d7f","#586a80","#b89383"][Math.floor(rand()*5)])}
  for(let y=0;y<480;y+=29){let start=rand()*32;for(let x=start;x<320;x+=32+rand()*28){line(c,x,y+Math.sin(x*.07)*4,x+15,y+Math.sin((x+15)*.07)*4,"#d7ae9460",1);rect(c,x+4,y+3,6,1,"#b98e7b")}}
  for(let i=0;i<24;i++){let x=110+rand()*100,y=rand()*480;rect(c,x,y,4+rand()*22,1,"#d3a28d55")}
 });
 const escortShip=make(56,132,c=>{poly(c,[[28,0],[45,18],[51,95],[43,126],[13,126],[5,95],[11,18]],"#293747");poly(c,[[28,5],[41,20],[46,94],[39,120],[17,120],[10,94],[15,20]],"#696e74");rect(c,18,25,20,64,"#a9a39a");rect(c,20,29,16,12,"#575d68");rect(c,22,32,12,4,"#cbd4ce");for(const y of [49,79]){rect(c,19,y,18,12,"#4e5662");rect(c,25,y+3,5,18,"#373a48")}rect(c,21,107,14,3,"#e4b486")});
 const stormSky=make(320,480,c=>{
  rect(c,0,0,320,480,"#222e48");for(let i=0;i<110;i++){let x=rand()*360-20,y=rand()*480,ww=24+rand()*90,hh=12+rand()*22;poly(c,[[x-ww*.5,y],[x-ww*.3,y-hh*.6],[x,y-hh],[x+ww*.3,y-hh*.6],[x+ww*.5,y],[x+ww*.2,y+hh*.4],[x-ww*.3,y+hh*.4]],["#31415b","#40506b","#4b5872","#27374f"][Math.floor(rand()*4)])}
 });
 const stormCloud=make(128,70,c=>{for(let i=0;i<24;i++){let x=rand()*120,y=rand()*60;poly(c,[[x-18,y],[x-10,y-12],[x+7,y-15],[x+24,y],[x+8,y+9],[x-10,y+8]],"#91a7c21b")}});
 const tunnel=make(320,480,c=>{
  rect(c,0,0,320,480,"#252931");rect(c,50,0,220,480,"#3e4448");for(let y=0;y<480;y+=48){rect(c,55,y+1,210,45,"#4b5051");rect(c,55,y+43,210,2,"#2b3036");for(let x=64;x<267;x+=32)rect(c,x,y+6,1,31,"#555a58")}
  for(const x of [0,272]){rect(c,x,0,48,480,"#3e373b");for(let y=0;y<480;y+=48){rect(c,x+3,y+3,41,42,"#77746a");rect(c,x+7,y+6,33,29,"#4b4f53");for(let j=0;j<5;j++)rect(c,x+9,y+10+j*4,29,2,"#777c76");rect(c,x+5,y+38,37,3,"#d4aa6a");for(let j=0;j<4;j++)rect(c,x+6+j*9,y+38,4,3,"#403c3f")}}
  for(const x of [62,252]){rect(c,x,0,6,480,"#222d38");rect(c,x+2,0,2,480,"#87928b");for(let y=0;y<480;y+=24)rect(c,x-3,y,12,3,"#77746a")}
  for(let i=0;i<150;i++){let x=75+rand()*170,y=rand()*480;rect(c,x,y,3+rand()*10,1,"#91918635")}
 });
 const jungle=make(320,480,c=>{
  rect(c,0,0,320,480,"#304a43");poly(c,[[104,0],[197,0],[216,70],[192,140],[215,215],[190,285],[210,360],[197,480],[104,480],[89,395],[112,315],[89,230],[114,150],[91,75]],"#446e6b");
  for(let i=0;i<780;i++){let y=rand()*480,x=rand()*320;if(x>112&&x<192){rect(c,x,y,4+rand()*13,1,"#638c81");continue}let size=7+rand()*14,col=["#263f39","#3b6048","#527852","#698454","#8a9661"][Math.floor(rand()*5)];poly(c,[[x-size*.6,y],[x-size*.3,y-size*.55],[x+size*.2,y-size*.7],[x+size*.7,y-size*.14],[x+size*.45,y+size*.5],[x-size*.35,y+size*.4]],col)}
  for(let i=0;i<4;i++){let x=i%2?242:15,y=i*115+22;rect(c,x,y,61,68,"#515d53");rect(c,x+4,y+4,53,60,"#8b9073");rect(c,x+9,y+9,43,50,"#536659");rect(c,x+14,y+14,33,40,"#a0a080");for(let j=0;j<4;j++)rect(c,x+17,y+17+j*9,27,3,"#65725f");rect(c,x+22,y+21,17,25,"#374e47")}
 });
 const solarField=make(320,480,c=>{
  rect(c,0,0,320,480,"#d4c5a7");for(let i=0;i<300;i++){let x=rand()*320,y=rand()*480;line(c,x,y,x+12+rand()*10,y+4,"#b6aa95",1)}
  for(let side=0;side<2;side++){for(let yy=12;yy<480;yy+=74){for(let i=0;i<3;i++){let x=side?219+i*27:9+i*27;rect(c,x-2,yy-2,25,50,"#757d7c");rect(c,x,yy,21,46,"#546d86");for(let j=0;j<4;j++)rect(c,x+2+j*5,yy+2,3,42,"#8caac0");for(let y=yy+6;y<yy+44;y+=9)rect(c,x+1,y,19,1,"#cfdae0")}}}
  rect(c,139,0,42,480,"#aaa89b");rect(c,143,0,34,480,"#bab9ae");for(let y=0;y<480;y+=24)rect(c,159,y,2,13,"#f0e4b3")
 });
 const scrapField=make(320,480,c=>{
  rect(c,0,0,320,480,"#756d65");for(let i=0;i<800;i++){let x=rand()*320,y=rand()*480;rect(c,x,y,3+rand()*12,1,["#5b5559","#a18b74","#8a7c70","#555b5d"][Math.floor(rand()*4)])}
  for(let i=0;i<22;i++){let x=i%2?223+rand()*65:5+rand()*65,y=i*43%480,w=24+rand()*38,h=25+rand()*40;rect(c,x,y,w,h,"#4c484c");rect(c,x+3,y+3,w-6,h-6,i%2?"#9b8069":"#858d86");rect(c,x+6,y+8,w-12,h/3,"#5d6064");for(let j=0;j<4;j++)rect(c,x+5,y+h-17+j*4,w-10,2,"#b6a086")}
  for(let y=12;y<480;y+=96){rect(c,100,y,120,5,"#4c4849");for(let x=102;x<220;x+=15){rect(c,x,y+5,7,6,"#8a7e6e")}}
 });
 const fortGround=make(320,480,c=>{
  rect(c,0,0,320,480,"#555f66");rect(c,82,0,156,480,"#6f7879");for(let y=0;y<480;y+=44){rect(c,85,y+2,150,40,"#777f7e");rect(c,85,y+40,150,2,"#505d65");rect(c,157,y+6,6,25,"#acb6b1")}
  for(const x of [0,250])for(let y=0;y<480;y+=80){rect(c,x,y,70,77,"#394853");rect(c,x+3,y+3,64,70,"#889499");rect(c,x+8,y+8,54,60,"#526773");for(let j=0;j<5;j++)rect(c,x+12,y+12+j*9,46,4,"#a2b4b8");rect(c,x+25,y+25,20,26,"#334858");rect(c,x+29,y+29,12,13,"#cfdecc")}
  for(let y=20;y<480;y+=96){rect(c,70,y,12,27,"#2c3d4d");rect(c,238,y,12,27,"#2c3d4d");rect(c,74,y+4,4,14,"#cbe1d8");rect(c,242,y+4,4,14,"#cbe1d8")}
 });
 const dawnSky=make(320,480,c=>{
  const sky=c.createLinearGradient(0,0,0,480);sky.addColorStop(0,"#453e58");sky.addColorStop(.22,"#725767");sky.addColorStop(.50,"#d3a18a");sky.addColorStop(.78,"#725767");sky.addColorStop(1,"#453e58");c.fillStyle=sky;c.fillRect(0,0,320,480);
  // Distant ridges and high cloud decks, textured in pixel-scale bands.
  for(let i=0;i<95;i++){let x=rand()*340-20,y=rand()*480,w=20+rand()*84,h=5+rand()*15;poly(c,[[x-w*.5,y],[x-w*.23,y-h],[x+6,y-h*.7],[x+w*.37,y-h*.4],[x+w*.5,y+4],[x-w*.15,y+7]],["#d6a99a55","#d9b7a777","#866a8666","#f0c6a34c"][Math.floor(rand()*4)])}
  for(let i=0;i<100;i++){let x=rand()*320,y=rand()*150;rect(c,x,y,1,1,"#e7d1c0")}
 });
 const dawnStation=make(144,210,c=>{poly(c,[[72,2],[105,31],[137,71],[136,178],[105,208],[39,208],[8,178],[7,71],[39,31]],"#333c52");poly(c,[[72,11],[100,35],[129,75],[129,174],[101,201],[43,201],[15,174],[15,75],[44,35]],"#8d888d");for(let y=75;y<188;y+=23){rect(c,29,y,86,18,"#5a6475");for(let x=34;x<114;x+=12)rect(c,x,y+4,7,6,"#d7c39f")}rect(c,62,34,20,151,"#b9ada1");rect(c,66,45,12,110,"#777486")});
 function landscape(t,theme){
  g.imageSmoothingEnabled=false;let y=((t*35)%480),tile=theme==="desert"?desert:theme==="mountain"?mountain:theme==="city"?city:theme==="ice"?iceSea:theme==="forge"?forge:theme==="orbit"?orbit:theme==="navy"?naval:theme==="storm"?stormSky:theme==="tunnel"?tunnel:theme==="jungle"?jungle:theme==="solar"?solarField:theme==="scrap"?scrapField:theme==="fortress"?fortGround:theme==="dawn"?dawnSky:ocean;g.drawImage(tile,0,y);g.drawImage(tile,0,y-480);
  if(theme==="jungle"){
   for(let i=0;i<22;i++){let xx=111+(i*37)%91,yy=(i*47+t*54)%H;rect(g,xx,yy,8,1,"#b5d2ae42")}
   for(let i=0;i<4;i++){g.globalAlpha=.32;g.drawImage(stormCloud,(i*87)%W-28,(t*23+i*141)%550-70)}g.globalAlpha=1;return
  }
  if(theme==="solar"){for(let i=0;i<24;i++){let x=(i*71+Math.sin(t*.7+i)*6)%W,y=(i*37+t*42)%H;rect(g,x,y,2,1,"#f6edcf85")}return}
  if(theme==="scrap"){for(let i=0;i<16;i++){let x=(i*67+t*11)%W,y=(i*41+t*37)%H;rect(g,x,y,4,2,"#d9bb8d40")}return}
  if(theme==="fortress"){for(let i=0;i<6;i++){let y=(t*36+i*82)%H;g.globalAlpha=.36;line(g,71,y,96+Math.sin(t+i)*12,y+32,"#d2d7ad",2);line(g,249,y,224-Math.sin(t+i)*12,y+32,"#d2d7ad",2)}g.globalAlpha=1;return}
  if(theme==="dawn"){for(let i=0;i<2;i++){g.globalAlpha=.50;sprite(g,dawnStation,i?288:32,((t*19+i*350)%770)-160,.66)}g.globalAlpha=1;for(let i=0;i<5;i++){g.globalAlpha=.4;g.drawImage(stormCloud,(i*81)%W-30,(t*53+i*111)%560-70)}g.globalAlpha=1;return}
  if(theme==="navy"){
   for(let i=0;i<4;i++){let x=i%2?280:40,yy=((t*26+i*175)%730)-140;g.globalAlpha=.45;for(let j=0;j<10;j++){line(g,x-15-j,yy+60+j*5,x+15+j,yy+60+j*5,"#c6c5b0",1)}g.globalAlpha=1;sprite(g,escortShip,x,yy,.82)}
   for(let i=0;i<27;i++){let xx=(i*73+Math.sin(t*.9+i)*16)%W,yy=(t*52+i*41)%H;rect(g,xx,yy,9+Math.sin(t+i)*4,1,"#e4bca06b")}return
  }
  if(theme==="storm"){
   for(let i=0;i<6;i++){g.globalAlpha=.75;g.drawImage(stormCloud,(i*79+Math.sin(t*.5+i)*30)%W-30,(t*68+i*87)%560-75)}g.globalAlpha=1;
   for(let i=0;i<40;i++){let xx=(i*81+t*65)%W,yy=(i*71+t*230)%H;line(g,xx,yy,xx-5,yy+15,"#92b0d44c",1)}
   let q=t%8.7;if(q<.14){g.fillStyle="#c4d9ff30";g.fillRect(0,0,W,H);let xx=35+Math.floor(t/8.7)%4*75;line(g,xx,0,xx+16,40,"#d4e4ff",2);line(g,xx+16,40,xx-1,69,"#b9cdff",2);line(g,xx-1,69,xx+28,131,"#cbd9ff",1)}return
  }
  if(theme==="tunnel"){
   for(let side=0;side<2;side++){let xx=side?285:35;for(let i=0;i<3;i++){let yy=(t*35+i*165)%H,teeth=12;g.save();g.translate(xx,yy);g.rotate(t*(side?-1:1)*.8);for(let k=0;k<teeth;k++){let a=k*Math.PI*2/teeth;line(g,Math.cos(a)*13,Math.sin(a)*13,Math.cos(a)*21,Math.sin(a)*21,"#a1a59b",5)}g.strokeStyle="#a4a095";g.lineWidth=6;g.beginPath();g.arc(0,0,13,0,Math.PI*2);g.stroke();rect(g,-4,-4,8,8,"#30353c");g.restore()}}return
  }
  if(theme==="forge"){for(let i=0;i<14;i++){let x=(i*71+t*5)%W,yy=(i*47+t*56)%H;rect(g,x,yy,2,2,"#ffbd7380")}return}
  if(theme==="orbit"){let sy=(t*80)%H;g.globalAlpha=.8;g.drawImage(starLayer,0,sy);g.drawImage(starLayer,0,sy-H);g.globalAlpha=1;return}
  if(theme==="city"){for(let i=0;i<2;i++){g.save();if(i){g.translate(W,0);g.scale(-1,1)}let cy=((t*45+i*300)%730)-320;g.drawImage(industrial,-32,cy);g.restore()}return}
  if(theme==="ice"){for(let i=0;i<2;i++){g.save();if(i){g.translate(W,0);g.scale(-1,1)}let cy=((t*39+i*360)%850)-430;g.drawImage(glacier,-44,cy);g.restore()}let dy=(t*82)%480;g.globalAlpha=.52;g.drawImage(snow,0,dy);g.drawImage(snow,0,dy-480);g.globalAlpha=1;return}
  if(theme==="desert"){for(let i=0;i<2;i++){g.save();if(i){g.translate(W,0);g.scale(-1,1)}let cy=(t*39+i*225)%480;g.drawImage(canyon,-20,cy);g.drawImage(canyon,-20,cy-480);g.restore()}return}
  if(theme==="mountain"){for(let i=0;i<2;i++){g.save();if(i){g.translate(W,0);g.scale(-1,1)}let cy=((t*49+i*310)%680)-350;g.drawImage(outpost,-10,cy);g.restore()}for(let i=0;i<5;i++){g.globalAlpha=.65;g.drawImage(cloud,(i*91)%W-50,((t*71+i*129)%630)-85);g.globalAlpha=1}return}
  // Choreographed coast passages at successive mission sections.
  const islands=[{start:17,x:0,mirror:false},{start:51,x:0,mirror:true},{start:91,x:-35,mirror:false},{start:121,x:0,mirror:true}];
  for(const i of islands){let iy=(t-i.start)*31-390;if(iy>-390&&iy<H){g.save();if(i.mirror){g.translate(W,0);g.scale(-1,1)}g.drawImage(land,i.x,iy);g.restore()}}
  for(let i=0;i<5;i++){let cy=((t*57+i*137)%700)-120,cx=(i*91+Math.sin(t*.11+i)*32)%W;g.globalAlpha=.50;g.drawImage(cloud,cx-50,cy);g.globalAlpha=1}
  // Thin edge vignettes and surface haze.
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,"#061a2d45");gr.addColorStop(.15,"#061a2d00");gr.addColorStop(.85,"#061a2d00");gr.addColorStop(1,"#061a2d45");g.fillStyle=gr;g.fillRect(0,0,W,H);
 }
 function wake(x,y,w){for(let i=0;i<6;i++){const o=i*4;rect(g,x-w/2-o*.4,y+o,w+o*.8,1,"#b3e2dc"+["70","55","40","31","20","10"][i])}}
 function exhaust(x,y,col,t){let n=5+Math.sin(t*42)*2;rect(g,x-6,y+10,3,n,col);rect(g,x+3,y+10,3,n,col);rect(g,x-5,y+12,1,n,"#fff1b4");rect(g,x+4,y+12,1,n,"#fff1b4")}
 function drawEnemy(e,t){let im=sprites[e.kind];if(!im)return;let scale=["frigate","crawler","skyfort","railguard","icewarden","forgeguard","orbitguard","carrierescort","stormguard","tunnelguard","junglefort","solarfort","scrapfort","gatefort","crownfort"].includes(e.kind)?1:e.kind==="rover"?.9:e.kind==="gunship"?.9:e.kind==="drone"?.72:e.kind==="bomber"?.9:e.kind==="gunboat"?.86:e.kind==="helicopter"?.85:e.kind==="turret"?.85:.64;
  if(e.kind==="gunboat"||e.kind==="frigate"||e.kind==="iceboat"||e.kind==="icewarden"||e.kind==="destroyer"||e.kind==="carrierescort")wake(e.x,e.y+e.h*.45,e.w*.8);
  g.globalAlpha=.23;sprite(g,im,e.x+7,e.y+8,scale);g.globalAlpha=1;
  g.save();g.translate(Math.round(e.x),Math.round(e.y));if(["scout","interceptor","bomber","gunship","drone","skimmer","ember","deckfighter","stormjet","junglewing","royalguard"].includes(e.kind))g.rotate(Math.PI);sprite(g,im,0,0,scale);g.restore();
  if(e.launchGlow>0){g.globalAlpha=Math.min(1,e.launchGlow);rect(g,e.x-3,e.y-15,6,12,"#ffe2a2");rect(g,e.x-1,e.y-21,2,17,"#fff4d0");g.globalAlpha=1}
  if(e.kind==="helicopter"){g.save();g.translate(e.x,e.y-4);g.rotate(t*32);rect(g,-18,-1,36,2,"#d0dad29b");rect(g,-1,-18,2,36,"#d0dad29b");g.restore()}
  if(e.hit>0){rect(g,e.x-3,e.y-3,6,6,"#fff4c68c")}
  if(e.maxHP>5){rect(g,e.x-e.w/2,e.y-e.h/2-6,e.w,2,"#153442");rect(g,e.x-e.w/2,e.y-e.h/2-6,e.w*Math.max(0,e.hp/e.maxHP),2,"#ffae78")}
 }
 const hull=make(174,184,c=>{
  poly(c,[[87,0],[114,11],[140,28],[155,52],[166,63],[166,147],[151,175],[23,175],[8,147],[8,63],[19,52],[34,28],[60,11]],"#172e3c");
  poly(c,[[87,5],[113,16],[137,33],[150,57],[160,68],[160,145],[148,169],[26,169],[14,145],[14,68],[24,57],[37,33],[61,16]],"#536d77");
  poly(c,[[87,9],[112,20],[133,35],[146,61],[153,72],[153,142],[143,163],[31,163],[21,142],[21,72],[28,61],[41,35],[62,20]],"#869d9c");
  poly(c,[[87,13],[111,24],[127,40],[139,65],[143,140],[135,158],[39,158],[31,140],[35,65],[47,40],[63,24]],"#657e83");
  rect(c,52,30,70,124,"#435f69");rect(c,56,33,62,116,"#a4b4ad");rect(c,60,37,54,108,"#788a87");rect(c,64,39,46,49,"#57737a");rect(c,67,42,40,18,"#b5c5bd");rect(c,70,45,34,10,"#34535f");rect(c,72,46,30,2,"#b8e9e4");rect(c,70,61,34,23,"#849891");
  for(let i=0;i<8;i++){rect(c,24,65+i*10,12,5,"#415b64");rect(c,138,65+i*10,12,5,"#415b64");rect(c,24,65+i*10,11,1,"#a0b4b1");rect(c,139,65+i*10,10,1,"#a0b4b1")}
  for(const x of [43,126])for(let y=67;y<152;y+=21){rect(c,x-4,y,9,15,"#324b56");rect(c,x-2,y+2,5,11,"#a6b4a9");rect(c,x-1,y+3,3,2,"#d9d7ab")}
  rect(c,55,99,64,41,"#3b555f");rect(c,59,102,56,35,"#7d908b");for(let y=104;y<135;y+=5)rect(c,60,y,54,1,"#546f75");
  rect(c,50,147,74,10,"#334c59");for(let i=0;i<9;i++)rect(c,53+i*8,149,4,5,i%2?"#c6b476":"#657980");
  for(const x of [32,142]){rect(c,x-7,153,14,9,"#1d3d4b");rect(c,x-4,157,8,3,"#a7d8dc")}
  rect(c,86,8,2,12,"#d2d4bc");rect(c,84,17,6,2,"#d2d4bc");
 });
 const bastionHull=make(186,184,c=>{
  for(const x of [4,142]){rect(c,x,19,40,151,"#333b38");rect(c,x+4,24,32,142,"#565a4d");for(let y=27;y<162;y+=10){rect(c,x+5,y,30,5,"#9a886a");rect(c,x+5,y+5,30,2,"#403f38")}}
  poly(c,[[44,6],[142,6],[161,31],[161,151],[142,179],[44,179],[25,151],[25,31]],"#4d5043");
  poly(c,[[47,10],[139,10],[154,34],[154,148],[139,173],[47,173],[32,148],[32,34]],"#b79d73");
  poly(c,[[51,16],[135,16],[145,37],[145,143],[135,166],[51,166],[41,143],[41,37]],"#827c60");
  rect(c,56,31,74,116,"#b8ad82");rect(c,61,37,64,105,"#695f4f");rect(c,65,42,56,96,"#a39b77");rect(c,69,46,48,26,"#575d52");rect(c,74,50,38,7,"#c4d5b0");
  for(const x of [46,131])for(let y=49;y<140;y+=19){rect(c,x,y,9,13,"#5b5d50");rect(c,x+1,y+1,7,3,"#d3b889")}
  rect(c,53,151,80,10,"#535c50");for(let x=56;x<131;x+=9)rect(c,x,153,5,5,"#d6bb88");rect(c,85,9,16,17,"#3d4d45")
 });
 const manticoreHull=make(190,180,c=>{
  poly(c,[[95,0],[117,14],[140,35],[183,17],[188,27],[183,104],[167,150],[140,166],[118,146],[109,173],[81,173],[72,146],[50,166],[23,150],[7,104],[2,27],[7,17],[50,35],[73,14]],"#203444");
  poly(c,[[95,5],[114,19],[138,42],[179,24],[181,32],[177,103],[162,145],[140,160],[117,138],[106,167],[84,167],[73,138],[50,160],[28,145],[13,103],[9,32],[11,24],[52,42],[76,19]],"#7c96a7");
  poly(c,[[95,7],[95,165],[84,162],[73,133],[49,154],[29,140],[19,103],[14,31],[54,48],[80,22]],"#b3c5ca");poly(c,[[95,7],[111,22],[136,48],[176,31],[171,103],[161,140],[141,154],[117,133],[106,162],[95,165]],"#708da1");
  for(const x of [27,131]){rect(c,x,47,32,70,"#3c5668");rect(c,x+4,52,24,61,"#9fb3bd");for(let y=55;y<111;y+=9)rect(c,x+6,y,20,4,"#4c6879");rect(c,x+10,114,12,17,"#345467");rect(c,x+13,124,6,13,"#8cecff")}
  rect(c,68,26,54,119,"#40596b");rect(c,72,31,46,110,"#9db1bd");rect(c,76,35,38,33,"#4a6277");rect(c,81,39,28,11,"#c3e2e1");rect(c,77,75,36,58,"#526d80");for(let y=78;y<131;y+=8)rect(c,80,y,30,3,"#a2c3c7");rect(c,82,144,26,13,"#426675");rect(c,87,153,16,8,"#77d8f0")
 });
 const engineCar=make(66,82,c=>{
  poly(c,[[19,0],[47,0],[60,15],[60,76],[53,81],[13,81],[6,76],[6,15]],"#222e3a");poly(c,[[20,4],[46,4],[55,17],[55,73],[50,77],[16,77],[11,73],[11,17]],"#768794");
  rect(c,14,20,38,50,"#b0b9b1");rect(c,17,22,32,11,"#3c586d");rect(c,20,24,13,6,"#9dd9e2");rect(c,35,24,11,6,"#9dd9e2");rect(c,20,35,26,30,"#566b79");for(let y=39;y<65;y+=5)rect(c,23,y,20,2,"#c1c6ad");
  for(const x of [8,52])for(let y=19;y<75;y+=14){rect(c,x,y,6,8,"#202e3a");rect(c,x+1,y+1,4,2,"#919c99")}
  rect(c,14,69,38,7,"#455866");for(let i=0;i<6;i++)rect(c,17+i*5,71,3,3,"#edbb78");rect(c,29,77,8,5,"#25303c");
 });
 const trainCar=make(58,44,c=>{rect(c,4,1,50,42,"#283343");rect(c,8,4,42,36,"#718794");rect(c,11,6,36,32,"#a9b2ab");rect(c,13,8,32,3,"#d5d6b9");rect(c,15,13,28,19,"#526b78");for(const x of [5,48])for(const y of [8,29]){rect(c,x,y,5,7,"#172b39");rect(c,x+1,y+1,3,2,"#a8b5b3")}rect(c,26,0,6,5,"#303d45");rect(c,26,39,6,5,"#303d45");rect(c,11,35,36,2,"#e0bc83")});
 const krakenHull=make(132,136,c=>{
  poly(c,[[66,0],[93,10],[112,26],[128,55],[126,90],[110,117],[88,131],[44,131],[22,117],[6,90],[4,55],[20,26],[39,10]],"#203b53");
  poly(c,[[66,5],[90,15],[107,30],[122,57],[120,87],[104,112],[85,126],[47,126],[28,112],[12,87],[10,57],[25,30],[42,15]],"#577d98");
  poly(c,[[66,9],[66,123],[48,123],[30,109],[15,85],[14,56],[28,32],[44,17]],"#b0c6ce");poly(c,[[66,9],[88,17],[104,32],[118,56],[117,85],[102,109],[84,123],[66,123]],"#7298ad");
  poly(c,[[66,23],[90,35],[98,66],[89,96],[66,110],[43,96],[34,66],[42,35]],"#365a75");poly(c,[[66,28],[86,39],[93,66],[85,91],[66,104],[47,91],[39,66],[46,39]],"#789cae");
  for(let i=0;i<8;i++){let a=i*Math.PI/4,x=66+Math.cos(a)*46,y=68+Math.sin(a)*47;rect(c,x-6,y-4,12,8,"#31536d");rect(c,x-4,y-2,8,4,"#b0e3f0")}
  rect(c,48,43,36,19,"#2c4b63");rect(c,51,46,30,10,"#b0d8e0");rect(c,54,48,24,4,"#609eb9");rect(c,49,68,34,31,"#3d617b");for(let y=71;y<96;y+=6)rect(c,53,y,26,2,"#b8cbd0");
 });
 function drawTrain(b,t){
  // Every surviving car is physically connected; dead cars use independent debris motion.
  let px=b.x,py=b.y;sprite(g,engineCar,b.x,b.y);
  for(const p of b.parts){if(p.dead)continue;let x=b.x+p.dx,y=b.y+p.dy;line(g,px,py,x,y,"#202f3c",9);line(g,px,py,x,y,"#a0a6a1",2);px=x;py=y;sprite(g,trainCar,x,y);
   if(p.name==="DRONE CAR"){rect(g,x-16,y-11,32,22,"#263e52");for(let i=0;i<4;i++)rect(g,x-14,y-9+i*5,28,2,"#8299a2");rect(g,x-1,y-9,2,18,"#f4ca85")}
   else if(p.name==="PULSE CAR"){for(const dx of [-9,9]){rect(g,x+dx-5,y-11,10,21,"#3f5669");rect(g,x+dx-3,y-9,6,14,"#b6e0dc");rect(g,x+dx-2,y+5,4,6,"#79dbee")}}
   else {rect(g,x-10,y-10,20,19,"#536777");rect(g,x-8,y-8,16,14,"#c6c9b4");g.save();g.translate(x,y);g.rotate(Math.atan2(run.y-y,run.x-x)-Math.PI/2);rect(g,-5,-1,3,18,"#263949");rect(g,2,-1,3,18,"#263949");g.restore()}
   if(p.hit>0)rect(g,x-17,y-13,34,26,"#fff3cc75");rect(g,x-p.w/2,y-p.h/2-5,p.w,2,"#20323d");rect(g,x-p.w/2,y-p.h/2-5,p.w*Math.max(0,p.hp/p.maxHP),2,"#ffd075");
  }
  for(const q of run.detach){g.globalAlpha=Math.min(1,q.life);g.save();g.translate(q.x,q.y);g.rotate((2.4-q.life)*.45);sprite(g,trainCar,0,0);rect(g,-17,-12,34,24,"#2c3038bb");rect(g,-4,-5,8,6,"#ff9c62");g.restore();g.globalAlpha=1}
  if(b.phase===2){rect(g,b.x-15,b.y-19,30,37,"#2a3946");rect(g,b.x-11,b.y-15,22,29,b.hit>0?"#fff7d9":"#ef9661");rect(g,b.x-6,b.y-9,12,19,"#ffe1a0")}
 }
 function drawKraken(b,t){
  // Segmented tentacle joints follow independently animated component endpoints.
  for(const p of b.parts){let x=b.x+p.dx,y=b.y+p.dy,sign=Math.sign(p.baseDX),sx=b.x+sign*24,sy=b.y+p.baseDY*.30;if(p.dead){let ex=sx+(x-sx)*.25,ey=sy+(y-sy)*.25;line(g,sx,sy,ex,ey,"#324d64",12);rect(g,ex-4,ey-4,8,8,"#504851");continue}
   let px=sx,py=sy;for(let i=1;i<=5;i++){let f=i/5,nx=sx+(x-sx)*f+Math.sin(t*4+i+p.id)*8*Math.sin(f*Math.PI),ny=sy+(y-sy)*f+Math.cos(t*3+i)*5*Math.sin(f*Math.PI);line(g,px,py,nx,ny,"#203c55",13-i);line(g,px,py,nx,ny,"#779eae",9-i*.75);rect(g,nx-3,ny-3,6,6,"#344f67");rect(g,nx-1,ny-2,3,3,"#b7dde0");px=nx;py=ny}
   poly(g,[[x-14,y-13],[x+14,y-13],[x+17,y+6],[x+7,y+15],[x-7,y+15],[x-17,y+6]],"#284962");poly(g,[[x-10,y-10],[x+10,y-10],[x+12,y+4],[x+5,y+10],[x-5,y+10],[x-12,y+4]],p.hit>0?"#f6f5e9":"#aac5d0");rect(g,x-5,y-6,10,12,"#365971");rect(g,x-3,y-3,6,6,"#8bdff5");
   rect(g,x-p.w/2,y-p.h/2-4,p.w,2,"#223844");rect(g,x-p.w/2,y-p.h/2-4,p.w*Math.max(0,p.hp/p.maxHP),2,"#f3cca0")
  }
  sprite(g,krakenHull,b.x,b.y);
  if(b.phase===2){rect(g,b.x-24,b.y-32,48,64,"#2b4c61");if(b.armorClosed){for(let i=0;i<4;i++){rect(g,b.x-20,b.y-26+i*13,40,10,"#7896a8");rect(g,b.x-18,b.y-24+i*13,36,2,"#d3e6e9")}g.strokeStyle="#b9f0ff";g.lineWidth=2;g.beginPath();g.ellipse(b.x,b.y,29,37,0,0,Math.PI*2);g.stroke()}else{rect(g,b.x-18,b.y-25,36,50,b.hit>0?"#fff7d8":"#376583");rect(g,b.x-11,b.y-19,22,38,"#63a7c5");rect(g,b.x-6,b.y-14,12,28,"#b4ffff");rect(g,b.x-2,b.y-10,4,20,"#effff7")}}
 }
 const forgeHull=make(156,172,c=>{
  poly(c,[[78,0],[111,15],[135,42],[151,84],[140,139],[112,166],[44,166],[16,139],[5,84],[21,42],[45,15]],"#422e35");
  poly(c,[[78,5],[107,20],[130,45],[145,84],[134,135],[109,160],[47,160],[22,135],[11,84],[26,45],[49,20]],"#876456");
  for(const x of [18,111]){rect(c,x,61,27,55,"#4d3c3c");for(let y=65;y<115;y+=8)rect(c,x+3,y,21,4,"#be9779")}
  rect(c,48,38,60,92,"#51383b");rect(c,53,43,50,82,"#b17b55");for(let y=49;y<123;y+=11){rect(c,58,y,40,6,"#532f35");rect(c,62,y+1,32,4,"#f2ab5d")}rect(c,50,137,56,11,"#c1a17c");
 });
 const orbitHull=make(102,112,c=>{
  poly(c,[[51,0],[76,14],[96,38],[100,66],[84,92],[51,111],[18,92],[2,66],[6,38],[26,14]],"#292b48");poly(c,[[51,5],[73,19],[91,41],[94,65],[80,88],[51,105],[22,88],[8,65],[11,41],[29,19]],"#7886a7");
  for(let i=0;i<8;i++){let a=i*Math.PI/4;rect(c,51+Math.cos(a)*36-4,56+Math.sin(a)*39-4,8,8,"#d1c6ed")}
  c.fillStyle="#3d4569";c.beginPath();c.arc(51,56,30,0,Math.PI*2);c.fill();c.fillStyle="#9b90c7";c.beginPath();c.arc(51,56,23,0,Math.PI*2);c.fill();c.fillStyle="#242e4e";c.beginPath();c.arc(51,56,16,0,Math.PI*2);c.fill()
 });
 function drawNewBoss(b,t){
  if(b.kind==="forge"){
   for(const p of b.parts.filter(q=>q.name.includes("HAMMER"))){let x=b.x+p.dx,y=b.y+p.dy;line(g,b.x+Math.sign(p.dx)*34,b.y,x,y,"#3b353b",18);line(g,b.x+Math.sign(p.dx)*34,b.y,x,y,"#8c7261",11)}
   sprite(g,forgeHull,b.x,b.y);
  }else{
   g.strokeStyle="#766f9d";g.lineWidth=5;g.beginPath();g.ellipse(b.x,b.y,88,70,0,0,Math.PI*2);g.stroke();g.strokeStyle="#c2bce8";g.lineWidth=1;g.beginPath();g.ellipse(b.x,b.y,88,70,0,0,Math.PI*2);g.stroke();
   sprite(g,orbitHull,b.x,b.y)
  }
  for(const p of b.parts){let x=b.x+p.dx,y=b.y+p.dy,w=p.w,h=p.h;if(p.dead){rect(g,x-8,y-6,16,12,"#36313c");continue}
   rect(g,x-w/2-2,y-h/2-2,w+4,h+4,"#333745");
   rect(g,x-w/2,y-h/2,w,h,p.hit>0?"#fff2d3":b.kind==="forge"?"#a67b60":"#9595bd");
   rect(g,x-w/2+3,y-h/2+3,w-6,h-6,b.kind==="forge"?"#563c41":"#454a70");
   for(let i=0;i<4;i++)rect(g,x-w/2+5,y-h/2+5+i*(h-10)/4,w-10,2,b.kind==="forge"?"#f6a85d":"#cec1ff");
   rect(g,x-w/2,y-h/2-5,w,2,"#222c40");rect(g,x-w/2,y-h/2-5,w*Math.max(0,p.hp/p.maxHP),2,"#ffce80")
  }
  if(b.phase===2){let col=b.kind==="forge"?"#ff9c5d":"#bcb1ff";g.fillStyle=col;g.beginPath();g.ellipse(b.x,b.y,18,25,0,0,Math.PI*2);g.fill();g.fillStyle=b.hit>0?"#ffffff":"#fff1d5";g.beginPath();g.ellipse(b.x,b.y,8+Math.sin(t*8)*2,15,0,0,Math.PI*2);g.fill()}
  if(b.beam){let q=b.beam,active=q.t>=q.warn;rect(g,q.x-q.w/2,b.y+34,q.w,H-b.y-34,active?"#ffc19c88":"#ff6d7730");if(active){rect(g,q.x-q.w/4,b.y+34,q.w/2,H-b.y-34,"#fff4c9b0");rect(g,q.x-2,b.y+34,4,H-b.y-34,"#ffffff")}else{line(g,q.x-q.w/2,b.y+34,q.x-q.w/2,H,"#ff9a80",2);line(g,q.x+q.w/2,b.y+34,q.x+q.w/2,H,"#ff9a80",2)}}
 }
 const carrierHull=make(224,218,c=>{
  poly(c,[[112,0],[165,12],[202,35],[219,73],[219,179],[202,211],[22,211],[5,179],[5,73],[22,35],[59,12]],"#333a4b");
  poly(c,[[112,6],[161,18],[198,40],[213,75],[213,176],[198,205],[26,205],[11,176],[11,75],[26,40],[63,18]],"#767d80");
  rect(c,28,31,168,168,"#a09c90");poly(c,[[47,36],[106,26],[106,190],[38,190],[38,53]],"#505961");rect(c,125,29,22,158,"#696d70");
  for(let y=39;y<190;y+=13){rect(c,70,y,3,8,"#e4d2a8");rect(c,136,y,2,6,"#ddd0af")}for(let x=45;x<101;x+=10)rect(c,x,177,5,13,"#c1b49b");
  for(const x of [18,191])for(let y=66;y<177;y+=18){rect(c,x,y,12,12,"#424d5b");rect(c,x+2,y+2,8,2,"#bab8ab")}
  rect(c,152,70,30,54,"#525b6a");rect(c,156,75,22,44,"#99a09f");rect(c,159,80,16,7,"#3b5569");rect(c,154,126,27,10,"#4f5b68");
  rect(c,38,194,148,4,"#4c5560")
 });
 const typhonHull=make(152,154,c=>{
  poly(c,[[76,0],[100,12],[115,35],[145,51],[151,86],[137,129],[103,122],[89,151],[63,151],[49,122],[15,129],[1,86],[7,51],[37,35],[52,12]],"#28344d");
  poly(c,[[76,6],[97,18],[110,42],[138,57],[144,85],[132,122],[100,116],[85,144],[67,144],[52,116],[20,122],[8,85],[14,57],[42,42],[55,18]],"#788ba7");
  poly(c,[[76,8],[76,142],[62,119],[43,105],[22,114],[14,85],[19,59],[46,42],[58,20]],"#b0bdcc");poly(c,[[76,8],[97,25],[108,43],[136,59],[140,85],[129,116],[103,106],[89,122],[76,142]],"#627692");
  rect(c,58,31,36,50,"#3a4b65");rect(c,63,36,26,16,"#b7cedb");rect(c,67,38,18,6,"#627c9e");rect(c,59,85,34,45,"#4d597a");for(let y=88;y<128;y+=6)rect(c,64,y,24,3,"#a3afd3")
 });
 const cerberusHull=make(154,158,c=>{
  poly(c,[[77,3],[113,18],[143,48],[152,97],[129,145],[103,156],[51,156],[25,145],[2,97],[11,48],[41,18]],"#3c353b");
  poly(c,[[77,9],[109,23],[137,51],[145,96],[124,139],[100,150],[54,150],[30,139],[9,96],[17,51],[45,23]],"#8b8171");
  for(const x of [21,108]){rect(c,x,52,25,62,"#49454b");for(let y=56;y<111;y+=7)rect(c,x+3,y,19,3,"#b9aa8a")}
  rect(c,57,39,40,85,"#4c4b4f");rect(c,62,46,30,69,"#a99477");for(let y=51;y<113;y+=9)rect(c,66,y,22,4,"#56525b");rect(c,54,131,46,11,"#d6b280")
 });
 const headSprite=make(48,40,c=>{poly(c,[[4,2],[12,7],[36,7],[44,2],[47,19],[40,35],[31,38],[17,38],[8,35],[1,19]],"#37343d");poly(c,[[5,7],[13,12],[35,12],[43,7],[43,19],[37,32],[30,35],[18,35],[11,32],[5,19]],"#a89b81");rect(c,9,15,30,8,"#4c4149");rect(c,11,17,9,4,"#ff9d6c");rect(c,28,17,9,4,"#ff9d6c");rect(c,14,26,20,8,"#4a4349");for(let x=17;x<32;x+=5)rect(c,x,27,2,5,"#d9c5a6")});
 function drawCampaignBoss(b,t){
  if(b.kind==="navy"){wake(b.x,b.y+104,174);sprite(g,carrierHull,b.x,b.y)}
  if(b.kind==="storm"){sprite(g,typhonHull,b.x,b.y);for(const q of run.detach){g.globalAlpha=Math.min(1,q.life);g.save();g.translate(q.x,q.y);g.rotate((2.4-q.life)*1.7);sprite(g,sprites.stormjet,0,0,1.15);g.restore();g.globalAlpha=1}}
  if(b.kind==="tunnel"){
   for(const p of b.parts.filter(p=>p.name.includes("HEAD"))){let x=b.x+p.dx,y=b.y+p.dy,ox=b.x+p.baseDX*.43,oy=b.y+42;let prevX=ox,prevY=oy;for(let k=1;k<=5;k++){let f=k/5,nx=ox+(x-ox)*f+Math.sin(t*3+k+p.id)*6*Math.sin(f*Math.PI),ny=oy+(y-oy)*f;line(g,prevX,prevY,nx,ny,"#403940",15);line(g,prevX,prevY,nx,ny,"#968875",10);rect(g,nx-3,ny-3,6,6,"#4d4851");prevX=nx;prevY=ny}}
   sprite(g,cerberusHull,b.x,b.y)
  }
  for(const p of b.parts){
   let x=b.x+p.dx,y=b.y+p.dy,w=p.w,h=p.h;
   if(p.dead){if(b.kind==="storm"&&p.name.includes("ESCORT"))continue;rect(g,x-w/2,y-h/2,w,h,"#31313b");rect(g,x-w/2+4,y-h/2+4,w-8,h-8,"#211f27");for(let k=0;k<5;k++)rect(g,x-w/2+4+(k*9)%Math.max(1,w-8),y-h/2+4+(k*7)%Math.max(1,h-8),3,3,"#996653");rect(g,x-2,y-2,4,4,"#ffa064");for(let i=0;i<3;i++){let q=(t*12+i*9+p.id)%23;rect(g,x+Math.sin(q*.3)*5,y-q,4+q*.2,3+q*.2,"#28283188")}continue}
   if(b.kind==="storm"&&p.name.includes("ESCORT")){g.save();g.translate(x,y);g.rotate(Math.PI);sprite(g,sprites.stormjet,0,0,1.15);g.restore();if(p.hit>0)rect(g,x-9,y-10,18,20,"#fff4e47f")}
   else if(b.kind==="tunnel"&&p.name.includes("HEAD")){sprite(g,headSprite,x,y,.91);if(p.hit>0)rect(g,x-12,y-8,24,16,"#fff2d27f")}
   else{rect(g,x-w/2-2,y-h/2-2,w+4,h+4,"#3a424d");rect(g,x-w/2,y-h/2,w,h,p.hit>0?"#fff0d1":b.kind==="storm"?"#a8b5cc":"#ad9d87");rect(g,x-w/2+3,y-h/2+3,w-6,h-6,b.kind==="storm"?"#465873":"#56535b");
    if(p.name.includes("CATAPULT")||p.name==="HANGAR LIFT"){rect(g,x-w/2+5,y-h/2+5,w-10,h-10,"#343d4b");line(g,x,y-h/2+3,x,y+h/2-3,"#e1d4ab",2);g.save();g.translate(x,y);g.rotate(Math.PI);sprite(g,sprites.deckfighter,0,0,.63);g.restore()}
    else if(p.name.includes("FLAK")||p.name==="MISSILE BANK"){g.save();g.translate(x,y);g.rotate(Math.atan2(run.y-y,run.x-x)-Math.PI/2);rect(g,-9,-8,18,16,"#9e9a8e");rect(g,-5,-1,3,20,"#3b4654");rect(g,2,-1,3,20,"#3b4654");g.restore()}
    else for(let i=0;i<4;i++)rect(g,x-w/2+5,y-h/2+5+i*(h-10)/4,w-10,2,b.kind==="storm"?"#b9caff":"#d6b384")
   }
   rect(g,x-w/2,y-h/2-5,w,2,"#25303b");rect(g,x-w/2,y-h/2-5,w*Math.max(0,p.hp/p.maxHP),2,"#ffce80")
  }
  if(b.phase===2){rect(g,b.x-23,b.y-30,46,60,"#292c39");rect(g,b.x-16,b.y-24,32,48,b.kind==="storm"?"#7b91c2":"#c77b53");rect(g,b.x-9,b.y-17,18,34,b.hit>0?"#fff":b.kind==="storm"?"#cec3ff":"#ffdb91");rect(g,b.x-3,b.y-12,6,24,"#fff3dd")}
 }
 const behemothHull=make(148,168,c=>{
  poly(c,[[74,1],[113,14],[137,43],[145,111],[123,157],[25,157],[3,111],[11,43],[35,14]],"#303e37");
  poly(c,[[74,7],[109,20],[131,46],[139,109],[119,151],[29,151],[9,109],[17,46],[39,20]],"#728477");
  for(const x of [17,108]){rect(c,x,47,23,78,"#3e5951");for(let y=51;y<123;y+=9)rect(c,x+3,y,17,5,"#9ca580")}
  rect(c,49,26,50,112,"#505c50");rect(c,54,31,40,100,"#acb088");for(let y=36;y<129;y+=11)rect(c,58,y,32,4,"#637361");rect(c,57,57,34,46,"#3c5750");rect(c,62,63,24,33,"#c1c1a0")
 });
 const heliostatHull=make(132,144,c=>{
  poly(c,[[66,1],[100,14],[126,46],[130,91],[100,130],[66,142],[32,130],[2,91],[6,46],[32,14]],"#344760");
  poly(c,[[66,7],[96,20],[120,50],[124,89],[96,125],[66,136],[36,125],[8,89],[12,50],[36,20]],"#b0c0c9");
  c.fillStyle="#58768d";c.beginPath();c.ellipse(66,72,43,52,0,0,Math.PI*2);c.fill();c.strokeStyle="#dbe4d9";c.lineWidth=3;c.beginPath();c.ellipse(66,72,35,43,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<8;i++){let a=i*Math.PI/4;rect(c,66+Math.cos(a)*44-3,72+Math.sin(a)*54-3,7,7,"#d5c38e")}
  rect(c,49,49,34,50,"#435f75");rect(c,53,53,26,42,"#c4dce2")
 });
 const revenantHalf=make(91,153,c=>{
  poly(c,[[44,1],[74,12],[88,41],[86,115],[69,145],[24,150],[3,117],[4,34]],"#413a40");
  poly(c,[[44,7],[70,17],[82,43],[80,113],[65,140],[28,144],[9,114],[10,38]],"#8d796c");
  rect(c,16,26,59,38,"#59626a");rect(c,21,30,49,29,"#9a9c8b");rect(c,18,73,55,58,"#5b524f");for(let y=77;y<129;y+=9)rect(c,24,y,43,5,"#9d917f");rect(c,35,20,23,19,"#45505a");rect(c,38,23,17,5,"#cfbd9b");rect(c,33,126,26,12,"#45474e")
 });
 const aegisHull=make(232,180,c=>{
  rect(c,2,11,228,158,"#2c3b4d");rect(c,7,16,218,148,"#778b96");rect(c,15,23,202,134,"#a5b3b7");
  for(const x of [19,166]){rect(c,x,29,47,121,"#536977");for(let y=33;y<149;y+=11)rect(c,x+5,y,37,5,"#93a5ac")}
  rect(c,72,20,88,142,"#404e60");rect(c,79,27,74,128,"#6e818c");for(let y=34;y<153;y+=12)rect(c,84,y,64,7,"#42596c");rect(c,111,31,10,120,"#c9baa0");rect(c,103,68,26,47,"#d5bd84")
 });
 const monarchHull=make(248,230,c=>{
  poly(c,[[124,1],[156,15],[179,44],[231,63],[246,105],[234,167],[209,205],[171,188],[149,228],[99,228],[77,188],[39,205],[14,167],[2,105],[17,63],[69,44],[92,15]],"#38374c");
  poly(c,[[124,8],[152,21],[174,50],[226,69],[239,105],[228,163],[205,197],[169,181],[145,221],[103,221],[79,181],[43,197],[20,163],[9,105],[22,69],[74,50],[96,21]],"#8f8ca0");
  poly(c,[[124,9],[124,216],[103,216],[81,178],[44,193],[24,158],[15,105],[27,74],[78,52],[99,25]],"#c0b8ae");poly(c,[[124,9],[149,25],[170,52],[222,74],[233,105],[224,158],[204,191],[170,178],[145,216],[124,216]],"#9992a4");
  for(const x of [32,180]){rect(c,x,89,36,78,"#53536b");for(let y=94;y<165;y+=11){rect(c,x+4,y,28,5,"#aaa6ad");rect(c,x+8,y+1,20,2,"#e1d1af")}}
  rect(c,99,42,50,132,"#4b4b65");rect(c,105,48,38,120,"#b5ac9d");rect(c,109,54,30,29,"#4e5a76");rect(c,113,58,22,8,"#c5d6e5");for(let y=93;y<165;y+=9)rect(c,109,y,30,4,"#66627a");rect(c,114,183,20,27,"#5d536b")
 });
 const crownCore=make(88,94,c=>{poly(c,[[44,1],[63,11],[84,36],[86,61],[65,86],[44,93],[23,86],[2,61],[4,36],[25,11]],"#41415c");poly(c,[[44,7],[60,17],[78,39],[79,59],[61,81],[44,87],[27,81],[9,59],[10,39],[28,17]],"#b3a9b6");for(let i=0;i<8;i++){let a=i*Math.PI/4;rect(c,44+Math.cos(a)*31-4,47+Math.sin(a)*34-4,8,8,"#d9c78e")}c.fillStyle="#52516f";c.beginPath();c.ellipse(44,47,25,30,0,0,Math.PI*2);c.fill();c.fillStyle="#d4b8ff";c.beginPath();c.ellipse(44,47,16,22,0,0,Math.PI*2);c.fill();c.fillStyle="#fff1ce";c.beginPath();c.ellipse(44,47,7,13,0,0,Math.PI*2);c.fill()});
 function drawFinalCampaignBoss(b,t){
  if(b.kind==="dawn"&&b.phase===3){sprite(g,crownCore,b.x,b.y);g.strokeStyle=b.armorClosed?"#ffe6a7":"#d3bdff";g.lineWidth=2;g.beginPath();g.ellipse(b.x,b.y,44+Math.sin(t*7)*3,47,0,0,Math.PI*2);g.stroke();
   for(let i=0;i<4;i++){let a=t*4+i*Math.PI/2;let x=b.x+Math.cos(a)*36,y=b.y+Math.sin(a)*37;rect(g,x-4,y-4,8,8,"#e6ceff");rect(g,x-1,y-1,3,3,"#fff0d8")}
  }else{
   if(b.kind==="jungle"){
    for(const p of b.parts.filter(q=>q.name.includes("LEG"))){let x=b.x+p.dx,y=b.y+p.dy,sign=Math.sign(p.dx),sx=b.x+sign*39,sy=b.y+p.baseDY*.5,kx=sx+sign*23,ky=y-15;line(g,sx,sy,kx,ky,"#35433c",16);line(g,sx,sy,kx,ky,"#91a086",10);if(!p.dead){line(g,kx,ky,x,y,"#35433c",15);line(g,kx,ky,x,y,"#718675",9)}}
    sprite(g,behemothHull,b.x,b.y)
   }else if(b.kind==="solar"){sprite(g,heliostatHull,b.x,b.y)}
   else if(b.kind==="scrap"){
    for(const sign of [-1,1]){let p=b.parts.find(p=>Math.sign(p.baseDX)===sign),x=b.x+p.dx,y=b.y+p.dy-p.baseDY;g.save();g.translate(x,y);if(sign===1)g.scale(-1,1);sprite(g,revenantHalf,0,0);g.restore();line(g,b.x,b.y,x,y,"#4c4c52",7);line(g,b.x,b.y,x,y,"#b3a08a",2)}
    if(b.phase===2)sprite(g,crownCore,b.x,b.y,.66);
   }else if(b.kind==="fortress"){sprite(g,aegisHull,b.x,b.y)}
   else sprite(g,monarchHull,b.x,b.y);
   for(const p of b.parts){let x=b.x+p.dx,y=b.y+p.dy,w=p.w,h=p.h;
    if(p.dead){rect(g,x-w/2,y-h/2,w,h,"#30343c");rect(g,x-w/2+4,y-h/2+4,w-8,h-8,"#24272e");for(let j=0;j<6;j++)rect(g,x-w/2+5+(j*11)%Math.max(1,w-9),y-h/2+5+(j*7)%Math.max(1,h-9),3,3,"#76564d");rect(g,x-2,y-2,4,4,"#ffad69");continue}
    if(p.name.includes("MIRROR")){g.save();g.translate(x,y);g.rotate(Math.sin(t*1.1+p.id)*.36);rect(g,-w/2,-h/2,w,h,"#415973");rect(g,-w/2+3,-h/2+3,w-6,h-6,p.hit>0?"#fff": "#82adc5");for(let k=0;k<5;k++)rect(g,-w/2+5+k*(w-10)/5,-h/2+5,3,h-10,"#ceebed");line(g,-w/2+4,h/2-4,w/2-4,-h/2+4,"#f3f3dc",2);g.restore()}
    else{rect(g,x-w/2-2,y-h/2-2,w+4,h+4,"#343c48");rect(g,x-w/2,y-h/2,w,h,p.hit>0?"#fff2d2":b.kind==="jungle"?"#9da78a":b.kind==="dawn"?"#c0b5a1":"#a8aaa5");rect(g,x-w/2+3,y-h/2+3,w-6,h-6,"#4e5662");
     if(p.name.includes("FIELD NODE")){g.fillStyle="#6cadcf";g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fill();g.fillStyle="#ddf9fc";g.beginPath();g.arc(x,y,5+Math.sin(t*6+p.id)*2,0,Math.PI*2);g.fill()}
     else if(p.name.includes("HANGAR")||p.name==="DRONE HATCH"){for(let j=0;j<4;j++)rect(g,x-w/2+5,y-h/2+5+j*(h-10)/4,w-10,2,"#a2a5b7");rect(g,x-2,y-h/2+4,4,h-8,"#d6c196")}
     else if(p.name.includes("TURRET")||p.name.includes("CANNON")||p.name.includes("LANCE")){g.save();g.translate(x,y);g.rotate(Math.atan2(run.y-y,run.x-x)-Math.PI/2);rect(g,-9,-8,18,16,"#a2a4a1");rect(g,-5,-1,3,20,"#343f4d");rect(g,2,-1,3,20,"#343f4d");g.restore()}
     else for(let j=0;j<4;j++)rect(g,x-w/2+5,y-h/2+5+j*(h-10)/4,w-10,2,p.name.includes("LEG")?"#bbbf9b":"#d8c9a7")
    }
    rect(g,x-w/2,y-h/2-5,w,2,"#25303b");rect(g,x-w/2,y-h/2-5,w*Math.max(0,p.hp/p.maxHP),2,"#ffce80")
   }
   if(b.kind==="fortress"&&b.phase===1&&b.parts.some(p=>!p.dead&&p.name.includes("FIELD NODE"))){g.strokeStyle="#9fdfff9d";g.lineWidth=2;g.beginPath();g.ellipse(b.x,b.y-8,112,86,0,0,Math.PI*2);g.stroke();rect(g,b.x-44,b.y-36,88,66,"#91d4ff20")}
   if(b.phase===2){rect(g,b.x-23,b.y-30,46,60,"#242e40");rect(g,b.x-16,b.y-24,32,48,b.hit>0?"#fff":"#b88071");rect(g,b.x-8,b.y-16,16,32,b.kind==="solar"?"#ffeea5":"#e7bbd2");rect(g,b.x-3,b.y-11,6,22,"#fff4d4");if(b.armorClosed){g.strokeStyle="#d6f5ff";g.lineWidth=3;g.beginPath();g.ellipse(b.x,b.y,30,36,0,0,Math.PI*2);g.stroke();rect(g,b.x-18,b.y-25,36,50,"#b7e0f06b")}}
  }
  if(b.beam){let q=b.beam,active=q.t>=q.warn;rect(g,q.x-q.w/2,b.y+27,q.w,H-b.y-27,active?"#e8c3ff91":"#ff946a35");line(g,q.x-q.w/2,b.y+27,q.x-q.w/2,H,"#ffb987",2);line(g,q.x+q.w/2,b.y+27,q.x+q.w/2,H,"#ffb987",2);if(active){rect(g,q.x-q.w/4,b.y+27,q.w/2,H-b.y-27,"#fff4d5bc");rect(g,q.x-3,b.y+27,6,H-b.y-27,"#fff")}}
 }
 function drawBoss(b,t){
  if(["jungle","solar","scrap","fortress","dawn"].includes(b.kind)){drawFinalCampaignBoss(b,t);return}
  if(b.kind==="navy"||b.kind==="storm"||b.kind==="tunnel"){drawCampaignBoss(b,t);return}
  if(b.kind==="forge"||b.kind==="orbit"){drawNewBoss(b,t);return}
  if(b.kind==="city"){drawTrain(b,t);return}if(b.kind==="ice"){drawKraken(b,t);return}
  const im=b.kind==="desert"?bastionHull:b.kind==="mountain"?manticoreHull:hull;if(b.kind==="ocean")wake(b.x,b.y+80,108);g.globalAlpha=.23;sprite(g,im,b.x+7,b.y+8);g.globalAlpha=1;sprite(g,im,b.x,b.y);
  for(const p of b.parts){const x=b.x+p.dx,y=b.y+p.dy,w=p.w,h=p.h;
   rect(g,x-w/2-2,y-h/2-2,w+4,h+4,"#374e58");
   if(p.dead){rect(g,x-w/2,y-h/2,w,h,"#26333b");rect(g,x-w/2+3,y-h/2+3,w-6,h-6,"#161f28");for(let i=0;i<7;i++){let xx=x-w/2+3+(i*13)%Math.max(3,w-6),yy=y-h/2+2+(i*11)%Math.max(3,h-4);rect(g,xx,yy,3,3,i%2?"#6e4339":"#49505a")}rect(g,x-2,y+Math.sin(t*5+p.id)*4,4,4,"#ff974b");for(let i=0;i<4;i++){let a=(t*14+i*8+p.id)%28;rect(g,x+Math.sin(a*.3)*6,y-a,4+a/4,3+a/5,"#36434a78")}continue}
   rect(g,x-w/2,y-h/2,w,h,p.hit>0?"#f4e5c8":"#80948e");rect(g,x-w/2+3,y-h/2+2,w-6,3,"#ced4b8");rect(g,x-w/2+3,y+h/2-4,w-6,2,"#425b64");
   if(p.name.includes("TREAD")){for(let i=0;i<8;i++){rect(g,x-w/2+3,y-h/2+3+i*7,w-6,4,"#4f5149");rect(g,x-w/2+4,y-h/2+3+i*7,w-8,1,"#c6ae84")}}
   else if(p.name.includes("ENGINE")){rect(g,x-10,y-h/2+3,20,h-6,"#41566d");for(let i=0;i<6;i++)rect(g,x-8,y-h/2+5+i*5,16,2,"#9cc5d1");rect(g,x-6,y+h/2-5,12,5,"#8ae5ff")}
   else if(p.name.includes("TURRET")||p.name.includes("CANNON")||p.name.includes("ARRAY")||p.name.includes("WING")){rect(g,x-8,y-8,16,16,"#435b65");rect(g,x-6,y-6,12,12,"#b7c4b4");g.save();g.translate(x,y);g.rotate(Math.atan2(run.y-y,run.x-x)-Math.PI/2);rect(g,-5,-2,3,17,"#293e4b");rect(g,2,-2,3,17,"#293e4b");rect(g,-4,0,1,14,"#c3dbcb");rect(g,3,0,1,14,"#c3dbcb");g.restore()}
   else if(p.name.includes("BATTERY")||p.name.includes("POD")){for(let i=0;i<3;i++){rect(g,x-10,y-12+i*9,20,7,"#405764");rect(g,x-8,y-11+i*9,5,4,"#babc98");rect(g,x+3,y-11+i*9,5,4,"#babc98")}}
   else{rect(g,x-w/2+4,y-h/2+4,w-8,h-8,"#273f4d");for(let i=0;i<5;i++)rect(g,x-w/2+5,y-h/2+6+i*4,w-10,2,"#9bada0");rect(g,x-2,y-h/2+4,4,h-8,"#d5b777")}
   rect(g,x-w/2,y-h/2-5,w,2,"#273f4d");rect(g,x-w/2,y-h/2-5,w*Math.max(0,p.hp/p.maxHP),2,"#ffd075");
  }
  if(b.phase===2){rect(g,b.x-24,b.y-33,48,66,"#233c49");rect(g,b.x-21,b.y-30,42,60,"#405464");rect(g,b.x-16,b.y-25,32,50,b.hit>0?"#ffffff":"#171f32");let a=.7+Math.sin(t*10)*.3;g.globalAlpha=a;rect(g,b.x-10,b.y-19,20,38,"#ee7759");rect(g,b.x-6,b.y-15,12,30,"#ffd99c");rect(g,b.x-3,b.y-11,6,22,"#fff8df");g.globalAlpha=1}
 }
 function draw(t){
  landscape(run?run.time:t*.7,E.missions[run?run.mission:mission].theme);if(!run||screen==="hangar"||screen==="records")return;
  g.save();if(run.shake>0)g.translate((Math.random()-.5)*run.shake,(Math.random()-.5)*run.shake);
  for(const h of run.hazards){let active=h.t>=h.warn;if(h.kind==="lightning"){rect(g,h.x-h.w/2,0,h.w,H,active?(h.solar?"#ffe2a099":"#b6d3ff99"):"#ff7c8138");line(g,h.x-h.w/2,0,h.x-h.w/2,H,"#ffc0a7",2);line(g,h.x+h.w/2,0,h.x+h.w/2,H,"#ffc0a7",2);if(active){let px=h.x,py=0;for(let k=1;k<=12;k++){let x=h.x+Math.sin(k*8+t*30)*12,y=k*H/12;line(g,px,py,x,y,"#f2f5ff",5);px=x;py=y}}}
   else{let l=h.gap-h.w/2,r=h.gap+h.w/2;rect(g,0,0,l,H,active?"#6e737dc9":"#f49a6735");rect(g,r,0,W-r,H,active?"#6e737dc9":"#f49a6735");for(let y=0;y<H;y+=24){if(active){rect(g,0,y,l,3,"#343e49");rect(g,r,y,W-r,3,"#343e49")}rect(g,l-3,y,3,10,"#ffd58c");rect(g,r,y,3,10,"#ffd58c")}line(g,l,0,l,H,"#f7d58c",2);line(g,r,0,r,H,"#f7d58c",2)}
  }
  for(const e of run.enemies)drawEnemy(e,t);if(run.boss)drawBoss(run.boss,t);
  for(const q of run.shots){if(q.kind==="missile"){rect(g,q.x-2,q.y-4,4,8,"#b8e4e3");rect(g,q.x-1,q.y+3,2,5,"#ffac70")}else{let c=q.kind==="plasma"?"#ff9c65":q.kind==="beam"?"#e1c6ff":q.kind==="rail"?"#d5b7ff":q.kind==="spark"?"#f4b8ff":q.kind==="pulse"?"#b1ffe5":q.kind==="heavy"?"#ffd083":"#9ceaff";rect(g,q.x-1,q.y-5,q.kind==="heavy"?4:3,10,c);rect(g,q.x,q.y-4,1,8,"#fff8df")}}
  if(run.lance>0){rect(g,run.x-12,0,24,run.y,"#99ffbf55");rect(g,run.x-5,0,10,run.y,"#caffcaa8");rect(g,run.x-1,0,3,run.y,"#fffde3")}
  if(run.solarCharge>0){g.strokeStyle="#d8baff";g.lineWidth=2;g.beginPath();g.arc(run.x,run.y,22+run.solarCharge*12,0,Math.PI*2);g.stroke()}
  if(run.solar>0){rect(g,run.x-28,0,56,run.y,"#bf9dff50");rect(g,run.x-14,0,28,run.y,"#e6d0ffb0");rect(g,run.x-4,0,8,run.y,"#fff8ff")}
  if(run.nova>0){g.strokeStyle="#ffb36f";g.lineWidth=3;g.beginPath();g.arc(run.x,run.y,25+80*(1-run.nova/1.4),Math.PI,Math.PI*2);g.stroke()}
  if(run.overdrive>0){for(let i=0;i<3;i++){let a=t*5+i*Math.PI*2/3;rect(g,run.x+Math.cos(a)*25-2,run.y+Math.sin(a)*25-2,4,4,["#b9e5ff","#ffd28c","#d5bbff"][i])}}
  for(const a of run.arcs){g.globalAlpha=Math.min(1,a.life*2);let ox=a.x,oy=a.y;for(let i=1;i<=6;i++){let f=i/6,x=a.x+(a.ex-a.x)*f+(i===6?0:Math.sin(i*17+t*25)*6),y=a.y+(a.ey-a.y)*f;line(g,ox,oy,x,y,"#e7abff",4);line(g,ox,oy,x,y,"#fff8fa",1);ox=x;oy=y}g.globalAlpha=1}
  for(const q of run.hostile){rect(g,q.x-3,q.y-3,6,6,"#c55349");rect(g,q.x-2,q.y-2,4,4,q.kind==="heavy"?"#ffb87c":"#ff9a82");rect(g,q.x-1,q.y-1,2,2,"#fff2c6")}
  for(const d of run.drops){let c={power:"#ffe08e",charge:"#bfaeff",shield:"#a3deff",repair:"#9ff3b6"}[d.kind];rect(g,d.x-8,d.y-8,16,16,"#173e47");rect(g,d.x-7,d.y-7,14,14,c);rect(g,d.x-5,d.y-5,10,10,"#23434c");g.fillStyle=c;g.font="bold 10px monospace";g.textAlign="center";g.fillText({power:"P",charge:"E",shield:"S",repair:"+"}[d.kind],d.x,d.y+4)}
  if(run.decoy>0){for(const d of run.decoys){g.globalAlpha=.44+.16*Math.sin(t*12);sprite(g,sprites.phantom,d.x,d.y,.76);g.globalAlpha=.8;for(let i=0;i<5;i++)rect(g,d.x-13,d.y-11+i*5,26,1,"#93d1ffa0");g.globalAlpha=1}}
  if(run.absorb>0||run.pulse>0){let radius=run.absorb>0?69:40+(1-run.pulse)*80;g.strokeStyle=run.absorb>0?"#a4ecdfb0":"#defce8a0";g.lineWidth=2;g.beginPath();g.arc(run.x,run.y,radius,0,Math.PI*2);g.stroke();if(run.absorb>0){g.fillStyle="#9fe8dc13";g.beginPath();g.arc(run.x,run.y,radius,0,Math.PI*2);g.fill();g.fillStyle="#d3fff0";g.font="bold 9px monospace";g.textAlign="center";g.fillText("ENERGY "+run.stored,run.x,run.y+35)}}
  if(run.spin>0){for(let i=0;i<4;i++){let a=t*9+i*Math.PI/2;line(g,run.x+Math.cos(a)*10,run.y+Math.sin(a)*10,run.x+Math.cos(a)*25,run.y+Math.sin(a)*25,"#ffd08a",3)}}
  if(run.phase!=="down"){if(run.inv<=0||Math.floor(run.inv*12)%2===0||run.cloak>0){g.globalAlpha=run.cloak>0?.42:1;exhaust(run.x,run.y,run.ship==="wraith"?"#ac9bff":"#ffc583",t);sprite(g,sprites[run.ship],run.x,run.y,.76);g.globalAlpha=1}
   if(run.shield||run.cloak){g.strokeStyle=run.cloak?"#c7b3f0a8":"#9ce7faab";g.lineWidth=1.5;g.beginPath();g.arc(run.x,run.y,21,0,Math.PI*2);g.stroke()}}
  for(const p of run.particles){g.globalAlpha=Math.min(1,p.life*3);rect(g,p.x,p.y,p.size,p.size,p.c)}g.globalAlpha=1;g.restore();
  if(run.flash){g.fillStyle="rgba(255,220,160,"+Math.min(.3,run.flash*.6)+")";g.fillRect(0,0,W,H)}
 }
 function tone(freq,dur,vol,type="square",end=freq){if(muted||!audio)return;try{let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+dur);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+dur)}catch(_){}}
 function unlockSound(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume()}catch(_){}}
 function effects(){if(!run)return;for(const s of run.sound.splice(0)){if(s==="fire"){if(run.time-lastFire>.15){tone(350,.055,.008,"square",180);lastFire=run.time}}else if(s==="pop")tone(130,.12,.026,"sawtooth",48);else if(s==="boom")tone(95,.5,.06,"sawtooth",18);else if(s==="hit")tone(220,.18,.065,"square",55);else if(s==="pick"){tone(480,.1,.035,"sine",880)}else if(s==="special"){tone(150,.35,.06,"triangle",820)}else if(s==="warning")tone(190,.6,.04,"triangle",110);else if(s==="shield")tone(750,.17,.035,"sine",220)}}
 const fmt=n=>String(Math.floor(n)).padStart(7,"0"),clock=n=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
 function hud(){
  $("score").textContent=run?fmt(run.score):fmt(save.bestScore);$("hp").textContent=run?"▰".repeat(run.hp)+"▱".repeat(run.maxHP-run.hp):"—";$("weapon").textContent=run?"LV "+run.weapon+(run.shield?" • S"+run.shield:""):"—";$("flightLabel").textContent=run&&run.playMode==="survival"?"WAVE "+run.wave:run&&run.playMode==="bossrush"?"BOSS "+Math.min(15,run.bossesDefeated+1)+"/15":"FLIGHT";$("timer").textContent=run?clock(run.time):String(mission).padStart(2,"0");$("meter").style.width=(run?run.charge*100:0)+"%";$("special").disabled=screen!=="playing"||!run||run.charge<1;$("special").querySelector("b").textContent=run?E.ships[run.ship].special:"SPECIAL";
  $("notice").textContent=run&&run.noticeTime>0?run.notice:"";$("combo").textContent=run&&run.combo>2?"×"+(1+Math.min(4,Math.floor(run.combo/5)))+"  /  "+run.combo+" CHAIN":"";
  $("bossHUD").hidden=!(run&&run.boss&&run.phase==="playing");if(run&&run.boss){let b=run.boss,p=b.phase===1?b.parts.reduce((a,p)=>a+Math.max(0,p.hp),0)/b.parts.reduce((a,p)=>a+p.maxHP,0):b.hp/b.maxHP;$("bossFill").style.width=Math.max(0,p*100)+"%";$("bossLabel").textContent=b.phase===1?b.name+"  /  "+(b.kind==="fortress"&&b.parts.some(p=>!p.dead&&p.name.includes("FIELD NODE"))?"FIELD NODES ACTIVE":"COMPONENTS "+b.parts.filter(p=>!p.dead).length+"/"+b.parts.length):b.name+"  /  "+(b.phase===3?"FINAL FORM":b.armorClosed?"ARMOR SEALED":"EXPOSED CORE")}
 }
 const shipKeys=Object.keys(E.ships),missionKeys=Object.keys(E.missions).map(Number);
 const shift=(list,value,delta)=>list[(list.indexOf(value)+delta+list.length)%list.length];
 function choose(s){if(!E.ships[s])return;ship=s;renderPanel();hud()}
 function chooseMission(m){if(!E.missions[m])return;mission=m;renderPanel();hud()}
 function rankCell(m,d,k){let rec=save.missionRecords[E.recordKey(m,d,k)];return rec||{bestRank:"—",bestScore:0,bestTime:null,clears:0}}
 function missionOptions(value,records=false){return missionKeys.map(m=>'<option value="'+m+'"'+(m===value?' selected':'')+'>'+String(m).padStart(2,"0")+' · '+E.missions[m].short+(records?'':E.missionUnlocked(save,m)?'':' · LOCKED')+'</option>').join("")}
 function modeStrip(selected,attr){return '<div class="playmodes">'+Object.keys(E.playModes).map(k=>'<button data-'+attr+'="'+k+'" class="'+(selected===k?"selected":"")+'">'+E.playModes[k]+(!E.modeUnlocked(save,k)?' · 🔒':'')+'</button>').join('')+'</div>'}
 function modeDetail(){return '<div class="missiondetail"><b>'+E.playModes[playMode]+'</b><small>'+(!E.modeUnlocked(save,playMode)?'COMPLETE ALL 15 CAMPAIGN MISSIONS · '+save.clearedMissions.length+'/15':playMode==="survival"?'ENDLESS WAVES · BOSS EVERY 5':'15 BOSSES · ONE CONTINUOUS FLIGHT')+'</small></div>'}
 function summary(k){if(playMode==="campaign")return rankCell(mission,difficulty,k).bestRank;const r=E.arcadeRecord(save,playMode,difficulty,k);return (playMode==="survival"?"W":"B")+r.bestProgress}
 function carouselCard(k,center=false){let a=E.ships[k],unlocked=E.shipUnlocked(save,k);return '<div class="craftcard '+(center?'current':'neighbor')+(unlocked?'':' locked')+'"><canvas width="84" height="64" data-preview="'+k+'"></canvas><b>'+a.name.split(" ")[1]+'</b><small>'+(unlocked?summary(k):'LOCKED')+'</small></div>'}
 function renderPanel(){
  const o=$("overlay");o.hidden=screen==="playing";$("pause").disabled=screen!=="playing"&&screen!=="paused";if(screen==="playing")return;
  if(screen==="hangar"){
   if(!E.ships[ship])ship="falcon";if(!E.missions[mission])mission=1;
   const a=E.ships[ship],m=E.missions[mission],r=playMode==="campaign"?rankCell(mission,difficulty,ship):E.arcadeRecord(save,playMode,difficulty,ship),unlocked=E.shipUnlocked(save,ship),missionOpen=playMode==="campaign"?E.missionUnlocked(save,mission):E.modeUnlocked(save,playMode),prev=shift(shipKeys,ship,-1),next=shift(shipKeys,ship,1);
   $("panel").innerHTML='<h1>POCKET <span>SQUADRON</span></h1>'+modeStrip(playMode,'playmode')+(playMode==='campaign'?'<div class="sectionhead"><span>MISSION</span><span>'+String(mission).padStart(2,"0")+' / '+missionKeys.length+'</span></div><div class="missionnav"><button id="prevmission" aria-label="Previous mission">‹</button><select id="missionselect" aria-label="Select mission">'+missionOptions(mission)+'</select><button id="nextmissionselect" aria-label="Next mission">›</button></div><div class="missiondetail"><b>'+m.name+'</b><small>'+m.area+' · '+m.boss+(missionOpen?'':' · LOCKED')+'</small></div>':modeDetail())+'<div class="sectionhead"><span>HANGAR · '+shipKeys.filter(k=>E.shipUnlocked(save,k)).length+'/'+shipKeys.length+' UNLOCKED</span><span>'+String(shipKeys.indexOf(ship)+1).padStart(2,"0")+' / '+shipKeys.length+'</span></div><div class="carousel" id="shipcarousel" aria-label="Swipe to browse aircraft"><button class="cararrow" id="prevship" aria-label="Previous aircraft">‹</button>'+carouselCard(prev)+carouselCard(ship,true)+carouselCard(next)+'<button class="cararrow" id="nextship" aria-label="Next aircraft">›</button></div><div class="craftinfo"><strong style="color:'+a.color+'">'+a.name+' · '+a.special+'</strong><p>'+a.desc+'</p><div class="ministats"><span>HULL '+a.hp+'</span><span>SPD '+Math.round(a.speed/3.5)+'</span><span>ATK '+Math.round((a.damage/a.rate)*10)+'</span></div>'+(!unlocked?'<div class="gate">'+E.unlockHint(ship)+'</div>':'')+'</div><div class="difficulty">'+Object.keys(E.modes).map(d=>'<button class="'+(d===difficulty?"selected":"")+'" data-mode="'+d+'">'+d+'</button>').join("")+'</div><button class="launch" id="launch" '+(!unlocked||!missionOpen?'disabled':'')+'>'+(!unlocked?'AIRCRAFT LOCKED':!missionOpen?(playMode==='campaign'?'MISSION LOCKED':'CAMPAIGN REQUIRED'):(playMode==='campaign'?'SORTIE '+String(mission).padStart(2,"0"):E.playModes[playMode])+' <span>▶</span>')+'</button><button class="recordbutton" id="records">FLIGHT RECORDS · '+summary(ship)+' / '+fmt(r.bestScore)+'</button>';
   document.querySelectorAll("[data-playmode]").forEach(b=>b.onclick=()=>{playMode=b.dataset.playmode;renderPanel();hud()});
   if(playMode==="campaign"){$("prevmission").onclick=()=>chooseMission(shift(missionKeys,mission,-1));$("nextmissionselect").onclick=()=>chooseMission(shift(missionKeys,mission,1));$("missionselect").onchange=e=>chooseMission(Number(e.target.value))}
   $("prevship").onclick=()=>choose(prev);$("nextship").onclick=()=>choose(next);
   let swipe=null,car=$("shipcarousel");car.onpointerdown=e=>{if(e.target&&e.target.closest&&e.target.closest("button"))return;swipe={x:e.clientX,y:e.clientY,id:e.pointerId};try{car.setPointerCapture(e.pointerId)}catch(_){}};
   car.onpointerup=e=>{if(!swipe||e.pointerId!==swipe.id)return;let dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy)*1.3)choose(dx<0?next:prev)};car.onpointercancel=()=>swipe=null;
   document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{difficulty=b.dataset.mode;renderPanel()});document.querySelectorAll("[data-preview]").forEach(c=>sprite(c.getContext("2d"),sprites[c.dataset.preview],42,32,c.dataset.preview===ship?1.27:.85));
   $("launch").onclick=start;$("records").onclick=()=>{recordMission=mission;recordMode=difficulty;recordType=playMode;screen="records";renderPanel()};
  }else if(screen==="records"){
   if(recordType!=="campaign"){
    const rush=recordType==="bossrush";
    $("panel").innerHTML='<h2>Flight records</h2>'+modeStrip(recordType,'recordtype')+(!E.modeUnlocked(save,recordType)?'<div class="gate">COMPLETE THE CAMPAIGN TO UNLOCK</div>':'')+'<div class="difficulty">'+Object.keys(E.modes).map(d=>'<button data-recordmode="'+d+'" class="'+(d===recordMode?"selected":"")+'">'+d+'</button>').join("")+'</div><div class="recordlist">'+shipKeys.map(k=>{let rec=E.arcadeRecord(save,recordType,recordMode,k);return '<div class="recordrow"><span>'+E.ships[k].name.split(" ")[1]+'</span><b>'+rec.bestProgress+'</b><span>'+fmt(rec.bestScore)+'</span><span>'+(rush?(rec.bestTime===null?"—":clock(rec.bestTime)):(rec.longest?clock(rec.longest):"—"))+'</span></div>'}).join("")+'</div><div class="records">Aircraft · '+(rush?'Bosses /15':'Waves')+' · Score · '+(rush?'Fastest clear':'Longest flight')+'</div><button class="launch" id="hangar">BACK TO HANGAR</button>';
    document.querySelectorAll("[data-recordtype]").forEach(b=>b.onclick=()=>{recordType=b.dataset.recordtype;renderPanel()});document.querySelectorAll("[data-recordmode]").forEach(b=>b.onclick=()=>{recordMode=b.dataset.recordmode;renderPanel()});$("hangar").onclick=()=>{screen="hangar";renderPanel()};return
   }
   $("panel").innerHTML='<div class="titlemark">PERSISTENT CAMPAIGN DATA</div><h2>Flight records</h2>'+modeStrip(recordType,'recordtype')+'<div class="records">BEST '+fmt(save.bestScore)+' · CLEARS '+save.clears+' · RANK '+save.bestRank+'</div><div class="missionnav"><button id="recordprev" aria-label="Previous record mission">‹</button><select id="recordselect" aria-label="Record mission">'+missionOptions(recordMission,true)+'</select><button id="recordnext" aria-label="Next record mission">›</button></div><div class="difficulty">'+Object.keys(E.modes).map(d=>'<button data-recordmode="'+d+'" class="'+(d===recordMode?"selected":"")+'">'+d+'</button>').join("")+'</div><div class="recordlist">'+shipKeys.map(k=>{let rec=rankCell(recordMission,recordMode,k);return '<div class="recordrow"><span>'+E.ships[k].name.split(" ")[1]+'</span><b class="rank'+rec.bestRank+'">'+rec.bestRank+'</b><span>'+fmt(rec.bestScore)+'</span><span>'+(rec.bestTime==null?"—":clock(rec.bestTime))+'</span></div>'}).join("")+'</div><div class="records">Aircraft · Rank · Score · Fastest clear</div>'+(save.legacyImported?'<p class="legacy">Earlier aggregate totals retained. Only the last available legacy result could be imported individually.</p>':'')+'<button class="launch" id="hangar">BACK TO HANGAR</button>';
   document.querySelectorAll("[data-recordtype]").forEach(b=>b.onclick=()=>{recordType=b.dataset.recordtype;renderPanel()});$("recordprev").onclick=()=>{recordMission=shift(missionKeys,recordMission,-1);renderPanel()};$("recordnext").onclick=()=>{recordMission=shift(missionKeys,recordMission,1);renderPanel()};$("recordselect").onchange=e=>{let v=Number(e.target.value);if(E.missions[v]){recordMission=v;renderPanel()}};document.querySelectorAll("[data-recordmode]").forEach(b=>b.onclick=()=>{recordMode=b.dataset.recordmode;renderPanel()});$("hangar").onclick=()=>{screen="hangar";renderPanel()};
  }else if(screen==="paused"){$("panel").innerHTML='<div class="titlemark">FLIGHT PAUSED</div><h2>Awaiting orders</h2><p>'+(run.playMode==='campaign'?E.missions[run.mission].short:run.playMode==='survival'?'WAVE '+run.wave:'BOSS '+Math.min(15,run.bossesDefeated+1)+'/15')+' · '+clock(run.time)+' · '+fmt(run.score)+'</p><button class="launch" id="resume">RESUME FLIGHT ▶</button><button class="wide" id="hangar">RETURN TO HANGAR</button>';$("resume").onclick=()=>{unlockSound();screen="playing";renderPanel()};$("hangar").onclick=()=>{report();run=null;screen="hangar";renderPanel();hud()}}
  else if(run.playMode!=="campaign"){
   const rush=run.playMode==="bossrush",won=run.phase==="cleared";
   $("panel").innerHTML='<div class="titlemark">'+E.playModes[run.playMode]+'</div><h2>'+(won?"BOSS RUSH COMPLETE":rush?"AIRCRAFT LOST":"SURVIVAL OVER")+'</h2><div class="rank">'+(won?E.rank(run):rush?run.bossesDefeated+"/15":run.wavesCleared)+'</div><div class="resultgrid"><div>SCORE<b>'+fmt(run.score)+'</b></div><div>TIME<b>'+clock(run.time)+'</b></div><div>'+(rush?"BOSSES":"WAVES")+'<b>'+(rush?run.bossesDefeated+"/15":run.wavesCleared)+'</b></div><div>'+(rush?"DAMAGE":"BOSSES")+'<b>'+(rush?run.damageTaken:run.bossesDefeated)+'</b></div></div><button class="launch" id="retry">FLY AGAIN ▶</button><button class="wide" id="hangar">HANGAR</button>';
   $("retry").onclick=start;$("hangar").onclick=()=>{run=null;screen="hangar";renderPanel();hud()}
  }else{const won=run.phase==="cleared",next=won&&run.mission<Object.keys(E.missions).length&&E.missionUnlocked(save,run.mission+1);
   const earned=Object.keys(E.shipGate).filter(k=>E.shipGate[k]===run.mission&&E.shipUnlocked(save,k)),avail=won&&earned.length;
   $("panel").innerHTML='<div class="titlemark">'+(won?(run.mission===15?"CAMPAIGN COMPLETE":"OPERATION COMPLETE"):"AIRCRAFT LOST")+'</div><h2>'+ (won?E.missions[run.mission].boss+" DOWN":"SORTIE FAILED")+'</h2><div class="rank">'+(won?E.rank(run):"—")+'</div><div class="resultgrid"><div>SCORE<b>'+fmt(run.score)+'</b></div><div>TIME<b>'+clock(run.time)+'</b></div><div>KILLS<b>'+run.kills+'</b></div><div>CHAIN<b>'+run.maxCombo+'</b></div></div>'+(won&&run.mission===15?'<div class="unlockmsg">MONARCH FALLEN · SURVIVAL &amp; BOSS RUSH UNLOCKED</div>':'')+(avail?'<div class="unlockmsg">HANGAR ACCESS · '+earned.map(k=>E.ships[k].name).join(' · ')+'</div>':'')+(next?'<button class="launch" id="nextmission">NEXT MISSION ▶</button>':'')+'<button class="'+(next?"wide":"launch")+'" id="retry">FLY AGAIN ▶</button><button class="wide" id="hangar">HANGAR</button>';
   if(next)$("nextmission").onclick=()=>{mission=run.mission+1;run=null;screen="hangar";renderPanel();hud()};$("retry").onclick=start;$("hangar").onclick=()=>{run=null;screen="hangar";renderPanel();hud()}
  }
 }
 function start(){unlockSound();if(!E.shipUnlocked(save,ship)||!(playMode==="campaign"?E.missionUnlocked(save,mission):E.modeUnlocked(save,playMode)))return;run=E.newRun(ship,difficulty,undefined,mission,playMode);lastFire=0;checkpoint=0;screen="playing";renderPanel();hud();report()}
 function pause(){if(screen!=="playing")return;drag=null;screen="paused";report();renderPanel();hud()}
 $("pause").onclick=()=>screen==="paused"?(screen="playing",renderPanel()):pause();$("special").onclick=()=>{unlockSound();if(run&&screen==="playing")E.special(run)};$("mute").onclick=()=>{muted=!muted;$("mute").textContent=muted?"SFX OFF":"SFX ON";if(!muted)unlockSound()};
 function point(e){let b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}}
 canvas.addEventListener("pointerdown",e=>{if(screen!=="playing"||drag)return;e.preventDefault();unlockSound();let p=point(e);E.target(run,run.x,run.y);drag={id:e.pointerId,x:p.x,y:p.y};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
 canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId||screen!=="playing")return;e.preventDefault();let p=point(e);E.dragBy(run,p.x-drag.x,p.y-drag.y);drag.x=p.x;drag.y=p.y});
 for(const n of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(n,e=>{if(drag&&drag.id===e.pointerId)drag=null});
 const keys={};document.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Escape"].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.repeat)return;if(e.key===" "&&run&&screen==="playing")E.special(run);if(e.key==="Escape")screen==="paused"?(screen="playing",renderPanel()):pause()});document.addEventListener("keyup",e=>delete keys[e.key]);
 function control(dt){if(!run||screen!=="playing")return;let x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),y=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);try{let pad=Array.from(navigator.getGamepads?navigator.getGamepads():[]).find(Boolean);if(pad){x+=Math.abs(pad.axes[0]||0)>.18?pad.axes[0]:0;y+=Math.abs(pad.axes[1]||0)>.18?pad.axes[1]:0;const press=!!(pad.buttons[0]&&pad.buttons[0].pressed),start=!!(pad.buttons[9]&&pad.buttons[9].pressed);if(press&&!gamepadLast)E.special(run);if(start&&!pauseLast)pause();gamepadLast=press;pauseLast=start}}catch(_){}if(x||y){let l=Math.max(1,Math.hypot(x,y)),v=E.ships[run.ship].speed*dt;E.target(run,run.x+x/l*v*1.22,run.y+y/l*v*(y>0?1.18:1))}}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();last=0;drag=null});window.addEventListener("blur",()=>{drag=null;Object.keys(keys).forEach(k=>delete keys[k])});
 function frame(ms){const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;if(screen==="playing"&&run){control(dt);if(screen==="playing"){const progress=run.wavesCleared+run.bossesDefeated;E.tick(run,dt);effects();checkpoint+=dt;if(run.phase!=="playing"){screen="result";report();renderPanel()}else if(checkpoint>=3||progress!==run.wavesCleared+run.bossesDefeated)report();hud()}} draw(ms/1000);requestAnimationFrame(frame)}
 renderPanel();hud();requestAnimationFrame(frame);
}

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><title>Pocket Squadron</title><style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;background:#101d28;color:#dce8e3;color-scheme:dark;font:12px ui-monospace,Menlo,monospace;user-select:none;-webkit-user-select:none}body{--native-top:max(56px,calc(env(safe-area-inset-top,0px) + 12px));--native-bottom:max(8px,env(safe-area-inset-bottom,0px));min-height:100vh;min-height:100dvh;padding:var(--native-top) 10px var(--native-bottom)}main{width:min(100%,420px,calc((100dvh - var(--native-top) - var(--native-bottom) - 112px)*.6667));min-width:0;margin:auto}header{display:flex;align-items:center;justify-content:space-between;height:28px;gap:6px}.brand{font-weight:900;color:#e7e6cf;letter-spacing:1.5px;font-size:13px}button{font:inherit;font-weight:800;cursor:pointer;border:1px solid #526f79;border-radius:4px;background:#263b46;color:#dee8e2;touch-action:manipulation;min-height:38px;padding:8px}button:disabled{opacity:.50}header button{font-size:9px;min-height:24px;padding:4px 7px}.hud{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:6px 2px;font-size:9px;color:#96acb1}.hud b{display:block;font-size:13px;color:#f2e3b6;line-height:1.4}.hud #hp{color:#c9e3af;font-size:12px;letter-spacing:-1px}.stage{position:relative;border:2px solid #718b8b;box-shadow:0 0 0 3px #22343d;overflow:hidden;background:#245f78;touch-action:auto}#game{display:block;width:100%;height:auto;aspect-ratio:320/480;image-rendering:pixelated;touch-action:none}.overlay{position:absolute;inset:0;background:linear-gradient(#102c39e8,#132536ed);display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;touch-action:pan-y}.overlay[hidden]{display:none}.panel{width:100%;text-align:center;max-height:100%;overflow:auto;padding:10px 3px;color:#e1e5d7}.titlemark{font-size:9px;letter-spacing:1.7px;color:#9cb6b6;margin-bottom:5px}h1{font-size:clamp(28px,8vw,42px);line-height:.91;margin:0 0 12px;letter-spacing:-1px;color:#e3e0bf;text-shadow:2px 3px #1a242d}h1 span{color:#e1b675;letter-spacing:.3px}h2{font-size:23px;color:#e8d5a6;margin:12px 0}.mission{display:flex;flex-direction:column;border:1px solid #65828a;background:#203d49;padding:7px 2px;margin:8px 0}.mission span{font-size:8px;color:#a9bfbd;letter-spacing:2px}.mission b{font-size:13px;margin:3px 0;color:#f2e4bf}.mission small{color:#a5b5b3;font-size:9px}.label{font-size:9px;letter-spacing:1.5px;color:#a5b9bb;text-align:left;margin:7px 0 4px}.aircraft,.difficulty{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.plane{padding:1px 0 4px;background:#1d3039;min-width:0;font-size:10px}.plane canvas{display:block;width:100%;max-width:64px;height:auto;margin:auto;image-rendering:pixelated}.selected{border-color:#e4c17e!important;color:#f7dc9e!important;background:#394b47!important;box-shadow:inset 0 0 0 1px #e4c17e55}.craftinfo{text-align:left;border-bottom:1px solid #47636b;padding:7px 3px 5px}.craftinfo strong{font-size:11px}.craftinfo p{font-size:9px;margin:4px 0;color:#bdcdca;line-height:1.3}.ministats{font-size:8px;display:flex;justify-content:space-between;color:#e5d6ac}.difficulty button{min-height:29px;font-size:9px;padding:5px}.launch{width:100%;margin-top:9px;background:#e1b977;color:#182b35;border-color:#f1dbab;font-size:15px;min-height:38px;box-shadow:0 3px #986f46}.launch span{float:right}.wide{width:100%;margin-top:9px}.records{font-size:8px;color:#a7bab8;margin-top:7px}.notice{position:absolute;top:21%;left:0;right:0;text-align:center;font-size:12px;font-weight:900;letter-spacing:.8px;text-shadow:1px 2px #122838;color:#fff2cb;pointer-events:none}.combo{position:absolute;left:7px;top:29px;font-size:10px;color:#ffe4a7;pointer-events:none;text-shadow:1px 1px #162938}.bossHUD{position:absolute;left:10px;right:10px;top:6px;pointer-events:none;text-shadow:1px 1px #112534}.bossHUD[hidden]{display:none}.bossHUD div{font-size:9px;font-weight:900;color:#ffdbb2;margin-bottom:3px}.bossHUD aside{height:6px;border:1px solid #ad7d65;background:#2b3e46}.bossHUD i{height:100%;display:block;background:linear-gradient(90deg,#d2665d,#ffb879)}.controls{display:flex;gap:6px;margin-top:9px;align-items:stretch}.controls button{flex:1}.controls #special{flex:3;position:relative;overflow:hidden;padding:5px;min-height:44px;font-size:10px}.controls #special b{position:relative;z-index:1;display:block}.meter{height:4px;background:#172a34;margin-top:5px}.meter i{height:100%;display:block;background:#e9c082}.status{text-align:center;margin-top:5px;font-size:8px;color:#9eb4b7;min-height:10px}.rank{color:#e9c183;font-size:56px;font-weight:900;line-height:1}.resultgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:14px 0}.resultgrid div{padding:9px 2px;border:1px solid #536e77;font-size:9px}.resultgrid b{display:block;font-size:17px;color:#e8d3a1;margin-top:4px}.panel p{color:#b7c9c7}.error{position:absolute;left:8px;right:8px;bottom:8px;z-index:10;color:#fff1d0;background:#772e33;padding:8px;display:none}
@media(max-height:720px){main{width:min(100%,420px,calc((100dvh - var(--native-top) - var(--native-bottom) - 105px)*.6667))}.panel{padding:5px 1px}.plane canvas{max-width:45px}h1{font-size:28px;margin-bottom:5px}.mission{padding:3px;margin:5px 0}.craftinfo{padding:4px 2px}.label{margin:5px 0 3px}.launch{min-height:31px;margin-top:5px}.records{margin-top:4px}.titlemark{margin-bottom:3px}}
.panel h1{font-size:clamp(23px,6.8vw,31px);line-height:1.0;margin:0 0 6px;letter-spacing:-1.5px}.missionstrip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:4px 0}.missionstrip button{font-size:11px;padding:4px 1px;min-height:36px;white-space:nowrap;overflow:hidden}.missionstrip small,.plane small{display:block;font-size:7px;color:#b3c4bc;line-height:1.3;letter-spacing:-.2px}.aircraft{grid-template-columns:repeat(3,minmax(0,1fr))}.plane canvas{max-width:49px}.plane b{font-size:9px}.plane small{color:#dfc78c}.plane.locked{opacity:.64}.plane.locked canvas{filter:grayscale(1);opacity:.5}.plane.locked small{color:#d5b99b}.recordbutton{font-size:8px;min-height:27px;margin-top:5px;width:100%;padding:4px}.recordlist{margin-top:10px;display:grid;gap:4px}.recordrow{display:grid;grid-template-columns:1.2fr .5fr 1fr .65fr;gap:3px;align-items:center;font-size:10px;border:1px solid #526d75;padding:8px 3px;background:#203946;text-align:left}.recordrow b{font-size:15px;text-align:center}.rankS{color:#f6d177}.rankA{color:#b8e4bd}.rankB{color:#bfd7ed}.legacy{font-size:9px;line-height:1.3;color:#a8bcb9}.unlockmsg{font-size:10px;color:#e7d8a8;padding:6px;border:1px solid #a78e61;background:#3d4a42}.panel{scrollbar-width:thin}@media(max-height:720px){.plane canvas{max-width:39px}.panel h1{font-size:22px}.recordrow{padding:5px 3px}}
.missionstrip{grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}.missionstrip small{font-size:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.missionstrip button{font-size:10px;min-height:32px}.plane canvas{max-width:38px}.plane small{font-size:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.plane{min-height:52px}.recordrow{font-size:9px;padding:6px 3px}@media(max-height:720px){.plane canvas{max-width:32px}.plane{min-height:43px}.recordrow{padding:4px 2px}}

/* Hangar layout is constant-size as the campaign grows. */
.panel h1{font-size:clamp(22px,6.7vw,30px);margin:0 0 9px;letter-spacing:-1.5px}.sectionhead{display:flex;justify-content:space-between;align-items:center;color:#9eb9b9;font-size:9px;letter-spacing:.3px;margin:8px 0 4px}.missionnav{display:grid;grid-template-columns:36px minmax(0,1fr) 36px;gap:4px;align-items:stretch;margin:4px 0}.missionnav button,.cararrow{font-size:24px;line-height:1;min-height:34px;padding:0}.missionnav select{width:100%;min-width:0;font:800 10px ui-monospace,Menlo,monospace;color:#f3dfad;background:#2c424c;border:1px solid #67838a;border-radius:4px;padding:5px 3px;min-height:35px}.missiondetail{display:flex;flex-direction:column;gap:3px;padding:5px 3px;background:#203944;border:1px solid #42616b}.missiondetail b{font-size:10px;color:#f2e4bf}.missiondetail small{font-size:8px;color:#b3c4bd}.carousel{display:grid;grid-template-columns:30px minmax(0,.7fr) minmax(0,1.35fr) minmax(0,.7fr) 30px;gap:3px;align-items:center;touch-action:pan-y}.cararrow{height:48px;min-height:44px}.craftcard{min-width:0;background:#1b3039;border:1px solid #47616b;border-radius:4px;padding:3px 0;text-align:center;overflow:hidden}.craftcard.current{background:#344646;border:1px solid #e4c17e;box-shadow:inset 0 0 0 1px #e4c17e33}.craftcard canvas{display:block;width:100%;height:auto;max-width:84px;image-rendering:pixelated;margin:auto}.craftcard b,.craftcard small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.craftcard b{font-size:9px;color:#e4dfcc}.craftcard small{font-size:8px;color:#e8c580;margin-top:2px}.craftcard.neighbor{opacity:.66}.craftcard.neighbor canvas{max-width:49px}.craftcard.neighbor b{font-size:7px}.craftcard.locked canvas{filter:grayscale(1);opacity:.48}.craftinfo{min-height:75px;padding:8px 2px 6px;margin-bottom:4px}.craftinfo strong{font-size:10px}.craftinfo p{font-size:9px;line-height:1.3;margin:4px 0}.gate{color:#f1b98b;font-size:8px;margin-top:4px}.launch:disabled{box-shadow:none}.recordbutton{min-height:31px}.difficulty button{min-height:32px}.recordlist{max-height:220px;overflow:auto;touch-action:pan-y}.panel{touch-action:pan-y}.overlay{touch-action:pan-y}
@media(max-height:720px){.panel h1{font-size:21px;margin-bottom:5px}.sectionhead{margin:5px 0 3px}.missionnav button,.missionnav select{min-height:29px}.missiondetail{padding:3px}.craftcard.current canvas{max-width:65px}.craftcard.neighbor canvas{max-width:40px}.craftinfo{min-height:65px;padding:5px 1px}.difficulty button{min-height:28px}.recordbutton{min-height:25px}.carousel{grid-template-columns:27px minmax(0,.7fr) minmax(0,1.35fr) minmax(0,.7fr) 27px}.recordlist{max-height:165px}}
.playmodes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:3px 0 5px}.playmodes button{font-size:8px;min-height:25px;padding:3px 1px;white-space:nowrap}.playmodes button:not(.selected){background:#20343e}
</style></head><body><main><header><span class="brand">SQUADRON</span><button id="mute">SFX ON</button></header><div class="hud"><div>SCORE<b id="score">0000000</b></div><div>HULL<b id="hp">—</b></div><div>WEAPON<b id="weapon">—</b></div><div><span id="flightLabel">FLIGHT</span><b id="timer">01</b></div></div><div class="stage"><canvas id="game" width="320" height="480"></canvas><div class="bossHUD" id="bossHUD" hidden><div id="bossLabel"></div><aside><i id="bossFill"></i></aside></div><div class="notice" id="notice"></div><div class="combo" id="combo"></div><div id="overlay" class="overlay"><div class="panel" id="panel">Loading hangar…</div></div><div id="error" class="error"></div></div><div class="controls"><button id="special"><b>SPECIAL</b><div class="meter"><i id="meter"></i></div></button><button id="pause">Ⅱ</button></div><div class="status" id="status">OFFLINE · FLIGHT RECORD</div></main><script>window.onerror=function(m,s,l){var e=document.getElementById("error");e.textContent="Game error: "+m+" ("+l+")";e.style.display="block"};__INITIAL__;const E=(__ENGINE__)();(__UI__)(E);</script></body></html>`;

// Native save pair recognized by Pocket Arcade V2.2. Keep outside cartridge.
const E=createSquadronEngine(),fm=FileManager.local(),paths=[0,1].map(i=>fm.joinPath(fm.documentsDirectory(),"pocket-arcade-game-pocket-squadron-v1-"+i+".json"));
function validateRecord(x){return x&&Number.isSafeInteger(x.rev)&&x.rev>=0&&x.state&&x.state.version===1&&E.ships[x.state.ship]&&E.modes[x.state.difficulty]&&Number.isFinite(x.state.bestScore)&&x.state.bestByShip&&Array.isArray(x.state.reported)}
function loadRecord(){let found=[],exists=false;for(const p of paths){try{if(fm.fileExists(p)){exists=true;const r=JSON.parse(fm.readString(p));if(validateRecord(r))found.push(r)}}catch(_){}}found.sort((a,b)=>b.rev-a.rev);if(found.length){found[0].state=E.migrate(found[0].state);return found[0]}if(exists)throw Error("Both Squadron records are unreadable. Files retained.");return {rev:0,state:E.initialSave()}}
function saveRecord(state,rev){const x={rev:rev+1,state},str=JSON.stringify(x),path=paths[x.rev%2];fm.writeString(path,str);const check=JSON.parse(fm.readString(path));if(!validateRecord(check)||check.rev!==x.rev||JSON.stringify(check)!==str)throw Error("Save verification failed.");return x}
const safeJSON=x=>JSON.stringify(x).replace(/\x3c/g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
let record,problem;
try{record=loadRecord()}catch(e){problem=String(e.message||e)}
if(config.runsInWidget){
 const w=new ListWidget();w.backgroundColor=new Color("#142c3a");w.url=URLScheme.forRunningScript();w.setPadding(13,13,13,13);
 const label=(s,n,c,b=false)=>{const t=w.addText(s);t.font=b?Font.boldSystemFont(n):Font.mediumSystemFont(n);t.textColor=new Color(c);t.lineLimit=1;t.minimumScaleFactor=.6;return t};
 label("POCKET SQUADRON",12,"#ddc186",true);w.addSpacer(8);
 if(problem)label("Flight record error",13,"#ef9d83");else{label("BEST "+record.state.bestScore,20,"#e8e5cc",true);w.addSpacer(4);label("CLEARS "+record.state.clears+"  ·  RANK "+record.state.bestRank,12,"#a9c5c8");w.addSpacer(4);label(E.ships[record.state.ship].name,12,"#a9c5c8");w.addSpacer();label(E.missions[record.state.mission].name,9,"#e8c78c",true)}
 Script.setWidget(w);Script.complete();
}else if(problem){const a=new Alert();a.title="Squadron save error";a.message=problem;a.addAction("Close");await a.presentAlert();Script.complete()}
else{
 let view=new WebView(),closed=false;
 const html=PAGE.replace("__INITIAL__",()=> "window.INITIAL="+safeJSON(record.state)).replace("__ENGINE__",()=>createSquadronEngine.toString()).replace("__UI__",()=>squadronUI.toString());
 try{
  await view.loadHTML(html);
  // Same callback-based bridge as the existing Star Drift cartridge.
  const pump=async()=>{while(!closed){let a;try{a=await view.evaluateJavaScript("window.nextAction(completion)",true)}catch(_){return}if(closed)return;let error="";try{const state=JSON.parse(JSON.stringify(record.state));if(E.report(state,a))record=saveRecord(state,record.rev);else error="Invalid flight record."}catch(_){error="Checkpoint failed. Previous record retained."}try{await view.evaluateJavaScript("window.receiveStats("+safeJSON(record.state)+","+safeJSON(error)+")",false)}catch(_){return}}};
  const running=pump();
  try{await view.present(true)}finally{closed=true}
 }catch(e){const a=new Alert();a.title="Squadron could not open";a.message=String(e.message||e);a.addAction("Close");await a.presentAlert()}
 Script.complete();
}
