const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.80.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 const ok=(b,msg)=>{if(!b)throw Error(msg)}
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'));s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}};s.party[0].coins=10000;save17=s;bind23(s);Season17.set(s)
 const saved=JSON.stringify(s)
 ok(rosterLab.length===18,'Europe')
 openLab();commandLab('classic80');ok(lab.id===37,'classic');commandLab('trials80');ok(lab.id===45,'trial')
 for(let id of rosterLab){
  commandLab('id-'+id);lab.bo=3;runLab(true)
  let f=enemies[0],name=people16[id][1],trial=trials80[name]
  if(!trial){ok(f.eu42===name&&!f.trial80,'classic '+name);end17(true);continue}
  ok(f.trial80&&!f.brain26&&f.index===trial[0]&&f.kit22[0].w===trial[0]&&f.strength===lab.enemy,'trial '+name)
  for(const slot of [0,1,2]){
   Object.assign(f,{x:450,y:300,qi:100,turn80:slot,due80:0,lock80:0,stun:0,wind:0,swing:0,dashEnd:0,fields42:[],hp:f.max*(slot===2?.41:1)})
   Object.assign(p,{x:550,y:300,hp:5000,max:5000,inv:0,down:0})
   time=1;boss42(f,.01);ok(f.fields42.length&&f.qi===(slot===2?70:84),'cast '+slot+' '+name)
   for(let j=0;j<320;j++){time+=.016;p.inv-=.016;zones42(.016);paint42()}
   ok(!f.fields42.length&&Number.isFinite(p.hp+f.x+f.y+p.x+p.y),'zones '+name)
  }
  ok(f.used80,'ultimate')
  end17(true);runLab(false);f=enemies[0]
  ok(recordLab[0]===1&&!f.used80&&f.trial80,'next round '+name)
  p.hp=p.max=50000
  for(let j=0;j<1000;j++){tick(1/60);if(j%12===0)paint42()}
  ok(f.turn80>0&&Number.isFinite(f.hp+p.hp),'live '+name)
  end17(true)
  const u=unit19(id,{level:3,kind:'pro'}),regular=makeBot17(u,1,200,200)
  ok(!regular.trial80&&!regular.eu42&&!!regular.brain26,'career leak '+name)
  console.log(name,'PASS',f.turn80)
 }
 leaveLab76();ok(JSON.stringify(s)===saved,'save changed')
 console.log('PASS 18 Europeans, six trial kits, round resets and career isolation')
}.toString()+')()',ctx)
