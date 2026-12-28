const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.83.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 function check(x,n){if(!x)throw Error(n)}
 function setup(w=1){
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'))
 s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}}
 s.week=s.day=w;s.party[0].coins=10000;s.party[0].actions=6;save17=s;bind23(s);Season17.set(s);live25=null;match17=null
 return s}
 for(const [rp,str,rank,cut,cash,after] of [[0,0,'D',50,100,0],[1,1,'D',50,100,1],[299,10,'D',50,100,150],[300,11,'C',55,200,135],[1000,25,'B',60,500,400],[1800,32,'A',65,1000,630],[2600,45,'A',65,1000,910],[2600,46,'S',70,2000,780],[3000,50,'S',70,2000,900]]){
 let s=setup(43),h=s.party[0];Object.assign(h,{strength:str,rating:rp,coins:-40})
 rules17.nextDay(s);check(h.rating===rp&&!h.season83&&h.coins===-40,'early')
 s.weekPhase='tournaments';rules17.finishTournamentWeek(s)
 check(week17().week===1&&week17().season===2,'date')
 check(h.rating===after&&h.coins===cash-40&&h.strength===str&&h.license===rules17.careerRank(h),'payout '+rp+' '+h.rating+' '+h.coins)
 check(h.season83.cut===cut&&h.season83.rank===rank,'rank')
 s=save17=JSON.parse(JSON.stringify(s));Season17.set(s);h=s.party[0]
 for(let i=0;i<2;i++)check(weekPanel36(s,week17()).includes('+'+cash+' ◆'),'recap')
 rules17.nextDay(s);check(h.coins===cash-40&&h.rating===after&&!weekPanel36(s,week17()).includes('Итоги сезона 1'),'repeat')
 console.log(rank,rp,after,cash)
 }
 let s=setup(44),h=s.party[0];h.rating=3000;h.strength=50
 rules17.nextSeason(s);s.week=s.day=88;rules17.nextDay(s)
 check(h.rating===405&&h.coins===12200&&week17().season===3,'second season')
 console.log('PASS')
}.toString()+')()',ctx)
