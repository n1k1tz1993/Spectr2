const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.85.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 function check(x,n){if(!x)throw Error(n)}
 function setup(w=1){
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'))
 s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}}
 s.week=s.day=w;s.party[0].coins=10000;s.party[0].actions=6;save17=s;bind23(s);Season17.set(s);live25=null;match17=null
 return s}
 let s=setup(12),h=s.party[0];h.rating=2200;h.strength=40
 console.log('logos',logos84().length,'pros',pros84().length)
 s.league84={season:1,team:semis84()[0]}
 function play(t,loser=0){
  let n=0
  while(t.status==='active'&&n++<35){careerFight17();end17(n>loser)}
  console.log(t.name,t.status,n,t.matches.length,t.winner)
  check(t.winner==='h0','win')
 }
 for(let i=0;i<4;i++){
  s.day=s.week=majors81[i][0]
  const t=launch81(s,i,true)
  check(t.participants.length===64&&t.participants.filter(x=>x.team84.type==='semi').length===36&&t.participants.filter(x=>x.team84.type==='own').length===28&&new Set(t.participants.map(x=>x.team84.logo)).size===64,'field')
  play(t)
  check(t.matches.length===63&&t.matches.every(m=>m.bo===5)&&t.results84.length===8,'bo')
  major81=i
  for(stage81 of ['groups','tree','calendar'])check(majorView81(s,week17()).length>600,'view')
 }
 check(standings84(s,1)[0].pts===400,'pts')
 s.week=s.day=36;const t=qualify84(s,true);play(t,2)
 check(t.matches.length===6&&t.matches.at(-1).bo===5&&t.matches.slice(0,5).every(m=>m.bo===3),'double')
 check(tickets84(s,1).length===4,'tickets')
 major81=5;console.log(majorView81(s,week17()).length)
 s=save17=JSON.parse(JSON.stringify(s));Season17.set(s)
 let n=0
 for(let w=38;w<=44;w++){
  s.week=s.day=w
  schedule61(s)
  while(s.match17&&n++<40){careerFight17();end17(true)}
 }
 const cup=Season17.international({season:1,week:34},s)
 console.log('world',n,cup.pools.map(g=>g.length),cup.matches.filter(m=>m.title.startsWith('ЧМ')).length,cup.winner?.name)
 check(n===0&&cup.winner&&cup.pools.flat().length===20,'champ')
 check(cup.pools.flat().every(t=>t.stats51.rr===8),'rr')
 const ms=cup.matches.filter(m=>m.title.startsWith('ЧМ'));check(ms.length===87&&ms.filter(m=>m.st==='RR'&&m.title.endsWith('BO1')).length===80&&ms.filter(m=>m.st!=='RR'&&m.title.endsWith('BO5')).length===7,'format');check(ms.every(m=>m.w>=28&&m.w<=34)&&ms.at(-1).w===34,'weeks')
 console.log('PASS')
}.toString()+')()',ctx)
