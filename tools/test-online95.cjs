const vm=require('vm'),fs=require('fs'),html=fs.readFileSync(process.argv[2]||'SpectreArena.html','utf8')
function dom(){let a=new Proxy(function(){return dom()},{get(o,k){if(k in o)return o[k];if(k===Symbol.toPrimitive)return ()=>0;if(k===Symbol.iterator)return function*(){};return o[k]=dom()}});return Object.assign(a,{hidden:false,innerText:'',innerHTML:'',value:'',width:846,height:390,complete:true})}
let nodes={},document=dom();document.querySelector=k=>nodes[k]??=dom();document.querySelectorAll=()=>[];document.getElementById=k=>document.querySelector('#'+k)
const ctx=vm.createContext({crypto:require('crypto').webcrypto,TextDecoder,AbortController,setInterval(){},clearInterval(){},clearTimeout(){},document,location:{hash:'',protocol:'file:',search:''},localStorage:{getItem:k=>null,setItem(){}},navigator:{userAgent:''},screen:dom(),Image:dom(),performance,console,URL,URLSearchParams,TextEncoder,Blob,atob,btoa,innerWidth:846,innerHeight:390,devicePixelRatio:1,addEventListener(){},setTimeout(){},requestAnimationFrame(){},getComputedStyle:dom,matchMedia:dom,confirm:()=>true});ctx.window=ctx
for(let m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1].replace('return {home,spawn,finish,move,visible:', 'return {home,spawn,finish,move,visible:').replace('visible:()=>!root.hidden','opts,build,launch,fresh95,encode95,decode95,actor95,decision95,reward95,next95,cast95,wave,get s(){return season95},professional,receive,stopRound,returnToRoom,connect,profile,field,get game(){return game}, get view(){return view},get members(){return members},visible:()=>!root.hidden'),ctx)
vm.runInContext('('+function(){
const n=net94,opts=n.opts,ck=(v,t)=>{if(!v)throw Error(t)}
go17('online94');n.connect('solo');console.log('start',n.members.length)
function add(i){n.members.push({...n.profile('user'+i,i%9),id:'g'+i,team:Math.floor(i/2)+1})}
const play=(i=true)=>{n.launch();tick(.02);end17(i)}
const cup=()=>{let maps=0;while(!n.view.done&&maps++<240)play(!n.view.title.includes('Гранд-'));ck(n.view.done,'loop');return n.game.rounds.flat()}
for(const size of [4,6,10,16,20,32]){
 n.returnToRoom()
 while(n.members.length<Math.min(10,size))add(n.members.length)
 opts.size=size;opts.source=0;n.build()
 const rows=cup()
 ck(rows.length===({4:7,6:16,10:50,16:15,20:87,32:31})[size],size+' '+rows.length)
 console.log('cup',size,rows.length,rows.at(-1).bo)
}
const m=n.members[0],h=n.fresh95(m)
h.kit=[make18(3,3,7),make18(-1,2,2)];h.index=3;h.strength=42;h.slots=[85,86,87];h.pass=22;h.name='Ёжик'
let code=n.encode95(h)
m.hero=n.decode95(code)
ck(m.hero.kit[1].special75===h.kit[1].special75&&m.hero.name===h.name,'code')
let bad=false;try{n.decode95(code+'!')}catch{bad=true}ck(bad,'bad import')
n.returnToRoom();opts.power=0;opts.kind=6;n.build();n.launch()
ck(enemies.length===10&&new Set(enemies.map(x=>x.side)).size===10,'free')
const f=enemies.find(x=>x.id94===m.id)
ck(f.strength===42&&f.index===3&&f.keys95[0]===85&&f.brain26.pass===22,'import')
for(let i=84;i<=90;i++){f.qi=100;n.cast95(f,i,enemies[2]);tick(.01)}
enemies.forEach(v=>{if(v!==f)v.hp=0});tick(.02)
ck(n.view.done&&n.game.champ[0]===f,'last survivor')
console.log('import survival OK')
n.returnToRoom();while(n.members.length<10)add(n.members.length);opts.power=37;opts.kind=4;n.build();n.game.rooms[0].specs=[{animal:'rat'},{animal:'rat'}];n.game.rooms[0].theme='cult';n.wave();n.launch()
console.log('rats',enemies.length,enemies[0]?.factor95,allies.map(x=>x.strength),n.game.rooms[0].kind)
ck(enemies.length===20&&enemies.every(f=>f.factor95===2)&&allies.every(f=>f.strength===37),'20 rats')
for(let j=0;j<20;j++)tick(.01)
end17(false)
console.log('20 rats OK')
n.returnToRoom();while(n.members.length<10)add(n.members.length);opts.kind=7;n.build()
const op=(i,k)=>n.decision95(n.members[i].id,k)
op(3,'train');ck(n.members[3].ap===3,'turn')
op(0,'duo');op(0,'pick1');op(0,'send');op(1,'yes')
op(0,'trio');op(0,'pick1');op(0,'pick2');op(0,'send');op(1,'yes');op(2,'yes')
op(0,'m10');op(0,'pick3');op(0,'send');op(3,'no')
ck(n.game.heroes.length===1,'decline')
play(false);n.reward95();n.next95()
ck(n.s.turn===1,'turn')
op(1,'league');op(1,'alone')
op(2,'free');op(2,'alone')
while(n.game.desk)op(n.s.turn,'end')
for(const k of ['duo','trio','league','free']){
 ck(n.s.event.kind===k,k)
 if(k==='free')play()
 else cup()
 n.reward95();n.next95()
}
ck(n.s.week===2&&n.s.turn===0&&n.members.every(m=>m.ap===3),'week')
console.log('PASS 10 career',n.s.log)
}.toString()+')()',ctx)
