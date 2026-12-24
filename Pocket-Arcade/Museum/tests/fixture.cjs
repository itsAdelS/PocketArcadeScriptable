const fixture={hopper:{version:1,best:321},depths:{version:1,run:{hero:{name:'Adel',palette:'Royal',armor:'Plate',helmet:'Helm'},floor:11,kills:5},fallen:[{hero:{name:'Ancient',palette:'Gold'},floor:42,kills:99}]},star:{version:1,bestScore:2000,bestWave:13,totalKills:150},angler:{version:1,catches:3,journal:{crownfin:{count:2,bestWeight:12.3},'moon-koi':{count:1,bestWeight:3.2}}},pursuit:{version:1,owned:[0,2,5],bestScore:4500,bestTime:90},grimoire:{version:1,owned:['emberling','mosskin','tidepup','voltkit'],xp:{voltkit:300},wins:12,bestGauntlet:5},beat:{version:1,plays:2,bestCombo:80,records:{'neon:easy':{score:3000,rank:'A'},'crystal:expert':{score:4000,rank:'S'}}},pinball:{version:1,bestScore:120000,games:3,records:{depths:{score:120000,combo:27}}},abyss:{version:1,bestDepth:1802,successful:3,journal:{relic:{depth:1802},jelly:{depth:300}}}}
fixture.dead={best:18500,highest:4,fastest:383,run:{stage:3,wave:3,kills:82,difficulty:'hard',phase:'won'}};
fixture.pool={version:1,credits:320,unlocked:{cue:['maple','obsidian'],table:['green','blue'],balls:['classic','neon']},equipped:{cue:'obsidian',table:'blue',balls:'neon'},stats:{wins:8,losses:3,local:2,potted:53,bestRun:5,streak:2,ladder:4,tricks:2}};
fixture.chess={version:1,credits:170,rating:935,unlocked:{set:['wood','glass'],board:['walnut','marble']},equipped:{set:'glass',board:'marble'},stats:{wins:5,losses:1,draws:2,local:3,ladder:4,daily:2}};

fixture.solitaire={schema:1,stats:{klondike1:{wins:3,best:75}},dailyWins:{'klondike1:1':true}};
fixture.casino={schema:1,balance:900,stats:{blackjack:{rounds:10,wins:4},roulette:{rounds:5,wins:1},slots:{rounds:3,wins:1}}};
fixture.kaiju={schema:1,best:5000,kills:88,clears:1,run:{stage:4,score:2000,species:'ironback'}};
fixture.forge={schema:1,gold:100,rep:20,crafted:7,best:97,gallery:[{id:1,material:4,shape:4,quality:97,grade:5}]};
module.exports=fixture;
