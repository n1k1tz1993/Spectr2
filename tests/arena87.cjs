const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.87.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 function check(x,n){if(!x)throw Error(n)}
 function setup(w=1){
 const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Европа',null,'solo'))
 s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}}
 s.week=s.day=w;s.party[0].coins=10000;s.party[0].actions=6;save17=s;bind23(s);Season17.set(s);live25=null;match17=null
 return s}
 let s=setup()
 check(cast.length===44&&choices.length===44&&faceCount17===176&&pages17===9,'roster')
 go17('new');go17('page8')
 check(hub17.innerHTML.includes('new87')&&hub17.innerHTML.includes('Спектр № 176'),'page9')
 const faces=new Set()
 for(let n=160;n<176;n++){
  go17('change');go17('page8');go17('face'+n);go17('apply')
  check(s.player.avatar===n&&skinIndex===(n>>2)&&faceIndex===n%4&&face17(n).startsWith('data:image/webp'),'look '+n)
  faces.add(face17(n))
 }
 check(faces.size===16,'unique')
 console.log('PASS 16 new selectable portraits')
}.toString()+')()',ctx)
