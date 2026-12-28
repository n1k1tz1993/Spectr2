const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.86.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 function check(x,n){if(!x)throw Error(n)}
 function setup(w=1){
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'))
 s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}}
 s.week=s.day=w;s.party[0].coins=10000;s.party[0].actions=6;save17=s;bind23(s);Season17.set(s);live25=null;match17=null
 return s}
 let s=setup(12);s.party[0].rating=1600
 const win=()=>event81(s,{name:'Cup'},true,()=>0)
 win();check(s.offer81,'free agent offer')
 go17('c81-team');hub17.querySelector('#name84').value='Pulse';go17('c81-create')
 check(s.own84&&!s.offer81,'create')
 win();check(!s.offer81&&invite84(s,week17()),'only season offers')
 s.offer81=deal81(s);sign81(s);check(!s.offer81&&!s.deal81,'stale')
 s.offer81=deal81(s);migrate21(s);check(!s.offer81&&contract81(s).includes('Pulse'),'old save')
 const team=s.own84;s=setup(12);win();sign81(s);s.own84=team
 const before=s.party[0].coins;win();check(s.party[0].coins===before+s.deal81.bonus&&!s.offer81,'signed contract')
 console.log('PASS')
}.toString()+')()',ctx)
