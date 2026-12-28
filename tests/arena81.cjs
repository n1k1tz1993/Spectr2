const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.81.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 function check(x,n){if(!x)throw Error(n)}
 function setup(w=1){
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'))
 s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}}
 s.week=s.day=w;s.party[0].coins=10000;s.party[0].actions=6;save17=s;bind23(s);Season17.set(s);live25=null;match17=null
 return s}
 let s=setup(),h=s.party[0]
 event81(s,{name:'Cup'},true,()=>0);check(s.offer81?.need.spar,'offer')
 show17('home');action81('c81-sign',s);check(h.coins===10400,'advance')
 show17('contract81');spar81(s)
 for(let i=0;i<5;i++){if(i)careerFight17();end17(i%2===0)}
 check(!s.match17&&s.deal81.done.spar===1,'sparring')
 for(;s.week<=3;s.week++){weekEnd81(s);weekEnd81(s)}
 check(s.lastDeal81.success&&h.coins===10760,'pay')
 s=setup();s.offer81=deal81(s,()=>0);sign81(s);s.party[0].coins=0
 for(;s.week<=3;s.week++)weekEnd81(s)
 check(s.party[0].coins===-40,'debt')
 for(let r of ['A','S'])check(pro81(r,new Set(),()=>.49)&&!pro81(r,new Set(),()=>.5),r)
 console.log('contracts ok')
 for(const full of [false,true]){
 s=setup();s.offer81=deal81(s,()=>.55);sign81(s);const coins=s.party[0].coins
 const job=plan19(1,s.region,()=>.6);job.delivery81=true
 s.route32={version74:1,job,rooms:[{}],index:0,phase:'cleared',loot74:{coins:444,items:[make18(2,2,1)],stones:[2,0,0],cats:[2,0,0]}}
 check(raidCommit74(s,full)&&s.player.bag.length===2&&s.party[0].coins===coins+(full?250:0)&&s.deal81.done.delivery===Number(full),'delivery')
 }
 for(const r of [0,2000,3000]){
 s=setup();s.party[0].rating=r;rules17.playImmediate(s,'local',()=>.1)
 const ids=s.tournaments.at(-1).participants.slice(1).map(x=>x.worldId)
 console.log(r,ids)
 check(new Set(ids).size===3&&ids.every(x=>x.startsWith(r?'pro-':'daily-')),'tier')
 }
 s=setup(16);weekEnd81(s);check(cup81(s,1,1)?.winner,'skipped')
 s=setup(5);let t=launch81(s,0,true),n=0
 while(t.status==='active'&&n++<35){careerFight17();end17(true)}
 console.log('major',t.status,t.winner,n,t.matches.length,t.summary23)
 check(t.winner==='h0','major')
 for(let a of ['groups','tree','calendar']){stage81=a;check(majorView81(s,week17()).length>300,a)}
 s=setup(44)
 for(let i=0;i<regions17.length;i++){
 table17=i
 for(const tab of ['region','world'])for(const stage of ['groups','tree','calendar']){
 seasonTab81=tab;stage81=stage;show17('league')
 check(hub17.innerHTML.length>450,tab+stage)
 }}
 console.log('season ok')
}.toString()+')()',ctx)
