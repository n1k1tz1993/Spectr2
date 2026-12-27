const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'work75/SpectreArena-0.75.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext(`
(()=>{
const ok=(b,msg)=>{if(!b)throw Error(msg)}
let n=0
for(let q=0;q<4;q++)for(let j=0;j<100;j++){
 const i=make18(j%2?-1:j%9,q,0)
 ok(i.affixes75.length===counts75[q]&&new Set(i.affixes75).size===counts75[q],'count')
 ok(Object.values(attrs18(i)).every(Number.isFinite),'finite stats')
 ok(q<2?!i.special75:!!special75(i)&&i.special75.startsWith('orange')===(q===3),'special tier')
 ok(JSON.stringify(ensure75(JSON.parse(JSON.stringify(i))))===JSON.stringify(i),'persistence')
 n++
}
const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Север',null,'solo'));s.player={bag:[make18(0,0,1),make18(-1,2,1),make18(2,3,1),make18(3,1,1)],hand:0,coat:1,weapon:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}};s.party[0].coins=10000
save17=s;bind23(s);Season17.set(s)
const a=s.player; a.catalysts75=[6,5,5]
for(let round=0;round<2;round++)for(let j=0;j<3;j++){
 const i=a.bag[0],before=i.affixes75.slice();const k=keys75.find(k=>!before.includes(k))
 ok(reforge75(s,0,j,k),'reforge')
 ok(i.affixes75[j]===k&&i.affixes75.every((x,k)=>k===j||x===before[k]),'one chosen slot')
}
ok(catalysts75(s)[0]===0&&!reforge75(s,0,0,keys75.find(k=>!a.bag[0].affixes75.includes(k))),'six costs')
const purple=a.bag[1],sp=purple.special75;for(let j=0;j<5;j++)ok(reforge75(s,1,j,keys75.find(k=>!purple.affixes75.includes(k))),'purple')
ok(purple.special75===sp&&catalysts75(s)[2]===0,'fixed purple special')
const orange=JSON.stringify(a.bag[2]);ok(!reforge75(s,2,0,'hp')&&JSON.stringify(a.bag[2])===orange,'orange locked')
ok(buyCatalyst75(s,0)&&a.catalysts75[0]===1&&s.party[0].coins===9900,'purchase')
let legacy={w:0,q:1,lv:2,mod:0,skin:0}
ok(JSON.stringify(ensure75({...legacy}))===JSON.stringify(ensure75({...legacy})),'deterministic migration')
const html=forgePanel75(s);ok(html.includes('Перековка')&&html.includes('Катализаторы')&&html.includes('apply75-'),'UI')
const build=stats18(s);ok(Object.values(build).every(Number.isFinite),'player finite')
const u=raidUnit74({role:1},{rank:3,theme:'cult'},{});const f=makeBot17(u,1,300,300);ok(Object.values(f.bonus22).every(Number.isFinite),'bot finite')
const job=plan19(2,'Север',()=>.6),rooms=raidPlan74(job,()=>.6);s.route32={version74:1,job,rooms,index:4,phase:'battle',hp:100,maxHp:100,loot74:{coins:0,items:[],stones:[0,0,0]}};const old=a.catalysts75[1]
ok(raidRecord74(s,80,()=>0)&&s.route32.loot74.cats[1]===1&&a.catalysts75[1]===old,'pending catalysts')
ok(raidCommit74(s,false)&&a.catalysts75[1]===old+1,'extract catalysts')
const themes=raidPlan74(job),r=s.route32={version74:1,job,rooms:themes,index:4,phase:'battle',hp:100,maxHp:100,loot74:{coins:0,items:[],stones:[0,0,0]}};raidRecord74(s,80,()=>0);raidFail74(s);ok(a.catalysts75[1]===old+1,'death loses pending catalysts')
// Actual combat function with controlled proc rolls.
p=fighter(100,100,'p',200,aqua);p.build={power:1,armor:0};p.qi=50;p.inv=0;p.side=0;p.strength=0;wallet.pass=null;time=2;enemies=[];allies=[];fx=[];const enemy=fighter(200,100,'bot',200,red);enemy.side=1;enemy.strength=0;enemy.bonus22={};enemies.push(enemy)
let random=Math.random;Math.random=()=>0
const hit=(f,n,source)=>damage(f,n,0,0,false,false,0,source,true)
p.build.extraChance=100;p.build.extraAmt=50;let hp=enemy.hp;hit(enemy,20,p);ok(enemy.hp<hp-20,'extra damage proc')
p.build={power:1,armor:0,blockChance:100};hp=p.hp;hit(p,20,enemy);ok(p.hp===hp,'block proc')
p.build={power:1,armor:0,reflect:100,reflectAmt:50};hp=enemy.hp;hit(p,20,enemy);ok(p.hp===200&&enemy.hp<hp,'reflect proc')
Math.random=random
console.log('PASS',n,'generated items, six chosen replacements, immutable specials, purchase, migration, catalyst extraction/loss, UI and combat procs')
})()
`,ctx)
