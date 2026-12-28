const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.84.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 function check(x,n){if(!x)throw Error(n)}
 function setup(w=1){
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'))
 s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}}
 s.week=s.day=w;s.party[0].coins=10000;s.party[0].actions=6;save17=s;bind23(s);Season17.set(s);live25=null;match17=null
 return s}
 let s=setup(11);s.party[0].rating=2100
 go17('c81-team');check(hub17.innerHTML.includes('c81-pick-300'),'offers')
 go17('c81-pick-300');check(team84(s).bonus===1,'contract')
 for(let w=11;w<=44;w++){
  check(s.week===w,'calendar')
  rules17.nextDay(s)
 }
 check(s.tournaments.filter(t=>t.field84).length===8,'auto')
 check(tickets84(s,1).length===4&&week17().season===2,'next')
 console.log('auto save bytes',JSON.stringify(s).length)
 s=setup(12)
 go17('c81-team');hub17.querySelector('#name84').value='Мои';go17('c81-create');check(s.own84?.name==='Мои','save own')
 for(let k of ['bag','home','bureau','league','team84'])show17(k)
 go17('c81-own');check(s.tournaments.at(-1).participants.some(p=>p.human===0&&p.team84.name==='Мои'),'owner')
 check(match17?.bonus84===0,'own')
 for(let i=0;i<3;i++){if(i)careerFight17();end17(false)}
 check(s.tournaments.at(-1).winner&&s.tournaments.at(-1).results84.length===8,'lose')
 s=setup(12);const t=pros84()[0];s.party[0].club68={club:t.name,logo:t.logo,region:t.region,season:1}
 check(!invite84(s,week17())&&bonus84(s)===5,'pro')
 check(!launch81(s,0,true),'pro excluded');weekEnd81(s);check(cup81(s,1,0).participants.every(p=>p.team84.type!=='pro'),'pro sim')
 console.log('PASS')
}.toString()+')()',ctx)
