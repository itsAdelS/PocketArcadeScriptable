const fs=require("fs"),path=require("path"),read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const html=read("page.html").replace("__THREE__",()=>read("three.min.js")).replace("__ENGINE__",()=>read("engine.js")).replace("__UI__",()=>read("ui.js"));
const output=read("native-head.js")+read("engine.js")+"\nconst PAGE="+JSON.stringify(html)+";\n"+read("native-tail.js");
new (Object.getPrototypeOf(async function(){}).constructor)(output);
fs.writeFileSync(path.join(__dirname,"pocketBowling.js"),output);
console.log("Built",Buffer.byteLength(output),"bytes.");
