const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.79.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
 const ok=(v,m)=>{if(!v)throw Error(m)}
function state(){const s=rules17.enableCareer(rules17.newGame(['Raid test'],['sword'],'Север',null,'solo'));s.player={bag:[make18(2,2,1),make18(-1,1,1),make18(3,0,0)],hand:0,coat:1,weapon:2,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}};s.party[0].coins=1234;s.history=[];return s}
function route(s,l,job=plan19(l,'Север',()=>.6)){const rooms=raidPlan74(job,()=>.6);s.route32={version74:1,job,rooms,index:0,phase:'ready',hp:200,maxHp:200,loot74:{coins:0,items:[],stones:[0,0,0]}}}
let s=state();save17=s;bind23(s);Season17.set(s);s.player.avatar=0;show17=()=>{};keep17=()=>{};audio=()=>{};preview22=()=>{};selectPlayer17=()=>{};screen17='route32'
for(let n=84;n<=90;n++)ok(active23.includes(n)&&!isPass23(n)&&second54.includes(n)&&art(n).includes('image/webp'),'skill '+n)
ok(buy23(s,86)&&s.party[0].coins===1134&&equip23(s,86,0),'starter')
const jobs=board19(s),boss=new Set()
for(let week=1;week<=67;week++)for(const j of contracts78(week))if(!j.seconds)boss.add(j.ids[0])
ok(boss.size===74,'rotation')
for(const job of jobs){
 if(!job.level)continue
 if(job.seconds)ok(job.level===(seven19.includes(job.ids[0])?3:1),'rank')
 if(job.kind==='pro')ok(job.level===3,'pro rank')
 if(job.kind==='seven')ok(job.level===4,'seven rank')
 if(raidTheme74(job)==='seven'){
  for(let i=0;i<20;i++){
   const rooms=raidPlan74({...job,region:'Европа'})
   for(const room of rooms){
    if(room.kind==='mini')ok(room.specs.length===2,'pair')
    for(const spec of room.specs){
     const u=raidUnit74(spec,room,job)
     ok(u.actor===spec.id78&&u.rank.hp>0,'actor '+spec.id78)
    }
   }
  }
 }
 if(job.seconds||['pro','seven'].includes(job.kind)){
  route(s,job.level,job);s.route32.index=job.level*5-1
  raidAction74('advance32',s)
  ok(s.match17.foes[0].actor===job.ids[0]&&!!enemies[0].immortal40===!!job.seconds,'boss '+job.title)
  if(job.seconds)ok(match17.field.limit===job.seconds,'timer')
  end17(true);screen17='route32'
 }
}
console.log('PASS weekly contracts, mini-bosses, timed and regular finals')
function loot(hp){
 route(s,1);const r=s.route32;r.phase='battle'
 let rolls=[0,.99,.99,.99,.95,.1]
 raidRecord74(s,hp,()=>rolls.shift());return r
}
let r=loot(180);ok(r.hp===200&&r.last74.heal78===20&&!r.loot74.items.length,'heal')
r=loot(200);ok(r.last74.convert78===25&&r.loot74.coins===65,'conversion')
console.log('PASS medkits')
match17=null;Math.random=()=>.75
function setup(n,points=[[580,300]]){
 p=fighter(500,300,0,500,'red');p.side=0;p.spell=n;p.swingA=0;p.strength=0
 enemies=points.map(([x,y])=>Object.assign(fighter(x,y,1,500,'blue'),{side:1,strength:0}))
 allies=[];areas=[];fx=[];time=1;release();draw14();return enemies[0]
}
function tick(k){for(let j=0;j<k;j++){time+=.01;zones14(.01);draw14()}}
let f=setup(84,[[580,300],[420,300],[500,380],[500,220]])
ok(areas.length===16,'fan count');tick(30);ok(enemies.every(v=>v.hp<500),'fan damage')
f=setup(85);tick(49);ok(f.hp===500,'early');tick(2);ok(f.stun>0&&f.burn45,'column');let hp=f.hp;time+=.51;burn45();ok(f.hp<hp,'burn')
f=setup(86,[[580,300],[630,300]]);tick(32);ok(f.hp<500&&enemies[1].hp===500,'single')
for(let n of [87,88]){
 f=setup(n,[[580,300],[560,344],[420,300]]);tick(35)
 ok(enemies[0].hp<500&&enemies[1].hp<500&&enemies[2].hp===500,'arc')
 ok(n===87?!!f.burn45:f.chill44>time,'effects')
}
f=setup(89);tick(30);ok(f.x>700&&f.hp===500,'push')
f=setup(90);tick(30);ok(f.x===532&&f.hp===500,'pull')
f=setup(89,[[500,125]]);match17={field:{rim:1,blocks:[]}};tick(30);ok(f.hp===0,'fall')
match17={field:{rim:0,blocks:[{edges:[{x:540,y:0,nx:-1,ny:0},{x:555,y:0,nx:1,ny:0},{x:0,y:280,nx:0,ny:-1},{x:0,y:320,nx:0,ny:1}]}]}};for(const id of [84,85,86,87,88,89,90]){f=setup(id);tick(70);ok(f.hp===500&&f.x===580,"wall "+id)}
console.log('PASS all 7 skills with damage, timers, CC, cliff')
}.toString()+')()',ctx)
