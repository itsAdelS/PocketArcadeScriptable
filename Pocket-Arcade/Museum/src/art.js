function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function text(c,s,x,y,size,col,align='center'){c.font='bold '+size+'px monospace';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function sprite(c,type,x,y,col='#e3c58e',scale=1,extra){c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);let r=(x,y,w,h,k)=>rect(c,x,y,w,h,k),dark='#283332',light='#efe1b7';if(type==='robot'){r(-2,-15,3,5,col);r(-8,-10,16,9,col);r(-5,-8,10,4,dark);r(2,-7,2,2,light);r(-5,0,10,7,col);r(-8,7,5,4,col);r(2,7,5,4,col)}else if(type==='hero'){r(-7,-13,14,13,dark);r(-5,-10,10,8,'#deb087');r(-3,-7,2,2,dark);r(2,-7,2,2,dark);r(-8,1,16,12,col);r(-4,2,3,9,light);r(-7,14,5,5,col);r(2,14,5,5,col);if(extra?.helmet==='Helm')r(-7,-14,14,4,col);if(extra?.armor==='Plate')r(-8,1,16,3,light)}
else if(type==='ship'){r(-3,-14,6,24,col);r(-9,-1,18,11,col);r(-2,-10,4,9,dark);r(-12,5,5,7,light);r(7,5,5,7,light);r(-3,12,6,4,'#e6a472')}
else if(type==='fish'){r(-10,-4,20,9,col);r(-6,-8,11,15,col);r(10,-7,5,14,col);r(-8,-2,3,3,dark);r(-2,1,7,2,light);if(extra?.legendary){r(-5,-12,3,4,light);r(0,-14,3,6,light);r(5,-12,3,4,light)}}
else if(type==='car'){r(-13,-4,26,11,col);r(-8,-10,16,8,col);r(-6,-8,12,5,'#76939d');r(-10,6,6,5,dark);r(5,6,6,5,dark);r(11,-2,4,4,light)}
else if(type==='familiar'){r(-10,-7,20,15,col);r(-10,-13,6,7,col);r(4,-13,6,7,col);r(-6,-3,3,4,light);r(3,-3,3,4,light);r(-4,8,3,4,col);r(4,8,3,4,col)}
else if(type==='cards'){r(-13,-9,15,21,'#c7bb9c');r(-8,-14,16,22,light);r(-5,-11,3,4,col);r(0,-5,4,8,'#ad554e');r(-2,-3,8,4,'#ad554e')}
else if(type==='chip'){r(-11,-11,22,22,dark);r(-8,-8,16,16,col);r(-5,-5,10,10,dark);r(-2,-3,4,6,light)}
else if(type==='kaiju'){r(-10,-9,17,16,col);r(-4,-17,14,12,col);r(7,-10,6,6,col);r(3,-14,2,2,light);r(-15,1,8,5,col);r(-7,7,5,6,col);r(2,7,5,6,col);r(-11,-12,4,5,dark)}
else if(type==='forge'){r(-14,-5,28,6,col);r(-8,1,16,6,col);r(-4,7,8,7,col);r(-11,14,22,3,dark);r(3,-16,11,6,light);r(7,-10,3,8,'#b78a5e')}
else if(type==='note'){r(2,-13,4,23,col);r(6,-13,7,5,col);r(-5,4,10,8,col);r(-6,6,2,4,light)}
else if(type==='pin'){r(-12,-14,24,29,col);r(-9,-11,18,22,dark);r(-7,-8,5,5,col);r(2,-6,5,5,col);r(-2,-2,4,4,light);r(-7,7,5,2,col);r(2,7,5,2,col)}
else if(type==='sub'){r(-13,-4,27,11,col);r(-9,-8,17,17,col);r(2,-5,8,8,dark);r(4,-3,4,4,light);r(-17,-2,5,5,col);r(14,-1,4,4,light)}
else if(type==='signal'){r(-15,-13,30,29,'#293c32');r(-13,-11,26,25,'#141f1c');r(-4,-11,8,24,col);r(-9,8,18,6,col);r(-11,-3,4,10,'#688071');r(7,-3,4,10,'#688071');r(-3,-9,6,17,'#c8f5a2');r(-2,-6,4,11,'#e1ffbc')}
else if(type==='sector'){r(-14,-9,28,21,'#27332d');r(-11,-7,22,17,col);r(-9,-4,4,12,'#29372e');r(5,-4,4,12,'#29372e');r(-2,-7,4,16,light);if(extra?.sector===3){r(-6,-10,12,14,'#4d674e');r(-3,-9,6,12,col)}}
else if(type==='pool'){r(-17,-10,34,21,'#604a35');r(-15,-8,30,17,col);for(let xx of [-14,0,14])for(let yy of [-7,7])r(xx-2,yy-1,4,3,dark);r(-6,-1,4,4,light);r(4,-4,4,4,'#e3bd6c');r(8,1,4,4,'#ad665a')}
else if(type==='cue'){r(-14,8,4,4,dark);for(let i=0;i<23;i++)r(-11+i,-i+9,3,3,i<9?'#493324':col);r(11,-13,3,3,light)}
else if(type==='ball'){r(-9,-12,18,24,col);r(-12,-9,24,18,col);r(-6,-6,12,12,dark);r(-4,-4,8,8,light);text(c,'8',0,0,8,dark)}
else if(type==='chess'){r(-11,12,22,4,dark);r(-9,8,18,4,col);r(-6,3,12,6,col);r(-5,-8,10,12,col);r(-3,-14,12,6,col);r(2,-11,11,6,col);r(5,-6,9,5,col);r(5,-10,3,2,dark);r(-7,-12,5,7,col);r(-9,11,18,3,col)}
else if(type==='chessboard'){r(-14,-14,28,28,dark);for(let j=0;j<4;j++)for(let i=0;i<4;i++)r(-12+i*6,-12+j*6,6,6,(i+j)%2?(extra?.other||'#544638'):col)}
else if(type==='trophy'){r(-12,-11,24,5,col);r(-10,-7,20,6,col);r(-6,-1,12,5,col);r(-3,4,6,7,col);r(-8,11,16,4,col);r(-15,-9,4,8,col);r(11,-9,4,8,col);r(-7,-9,3,8,light)}
else{r(-8,-11,16,22,col);r(-5,-7,10,14,dark);r(-2,-4,4,8,light);r(-8,-12,16,3,light)}c.restore()}
function avatar(ctx,x,y,p,scale=1,walk=0){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);const r=(a,b,w,h,col)=>rect(ctx,a,b,w,h,col),s=E.skins[p.skin],h=E.hairs[p.hair],sh=E.shirts[p.shirt];r(-7,-14,14,13,'#192d27');r(-6,-13,12,4,h);r(-5,-9,10,8,s);r(-3,-6,2,2,'#293332');r(2,-6,2,2,'#293332');r(-6,0,12,10,sh);r(-8,1,2,7,s);r(6,1,2,7,s);r(-5,10,4,4+(walk?1:0),'#343c40');r(1,10,4,4+(walk?0:1),'#343c40');ctx.restore()}
