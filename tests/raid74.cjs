const fs=require('fs'),vm=require('vm'),assert=require('assert')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true})
ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'SpectreArena-0.74.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext(`
(()=>{
const ok=(v,m)=>{if(!v)throw Error(m)}
function state(){const s=rules17.enableCareer(rules17.newGame(['Raid test'],['sword'],'Север',null,'solo'));s.player={bag:[make18(2,2,1),make18(-1,1,1),make18(3,0,0)],hand:0,coat:1,weapon:2,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}};s.party[0].coins=1234;s.history=[];return s}
function route(s,l,job=plan19(l,'Север',()=>.6)){const rooms=raidPlan74(job,()=>.6);s.route32={version74:1,job,rooms,index:0,phase:'ready',hp:200,maxHp:200,loot74:{coins:0,items:[],stones:[0,0,0]}}}
for(let l=1;l<=4;l++){
 const s=state();route(s,l)
 const r=s.route32,base=s.party[0].coins,gearCount=s.player.bag.length
 ok(r.rooms.length===l*5,'count')
 ok(r.rooms.filter(x=>x.kind==='mini').length===l-1,'mini count')
 ok(r.rooms.at(-1).kind==='final','final')
 for(let j=0;j<r.rooms.length;j++){
  const room=r.rooms[j];if(room.kind!=='final')for(const sp of room.specs){const u=raidUnit74(sp,room,r.job);ok(u.rank.name===grade16[room.rank]&&u.rank.hp>0,'unit rank');ok(makeBot17(u,1,10,10).hp>0,'spawn')}
  r.index=j;r.phase='battle'
  ok(raidRecord74(s,200-j,()=>0),'record')
  ok(!raidRecord74(s,150,()=>0),'duplicate')
  ok(r.hp===200-j,'hp transfer')
  ok(s.party[0].coins===base&&s.player.bag.length===gearCount,'pending isolation')
 }
 const before=r.loot74.items.length,coins=r.loot74.coins
 ok(coins===Math.round(rules17.CONTRACT_PAY[l]*1.25),'cash total')
 const msg=raidCommit74(s,true);ok(msg&&(!s.route32)&&s.party[0].coins===base+coins&&s.player.bag.length===gearCount+before,'full settlement')
 ok(raidCommit74(s,true)===null,'repeat final')
 const counts=[0,0,0,0,0]
 for(let j=0;j<10000;j++)counts[[5,0,1,2,3].indexOf(raidTier74(l,()=> (j+.5)/10000))]++
 ok(counts.every((v,i)=>v===raidWeights74[l][i]*100),'weights')
 console.log(grade16[l],r.rooms.length,'stages',counts.join('/'))
}
let s=state();route(s,2);let r=s.route32;r.phase='battle';raidRecord74(s,109,()=>0);const coins=r.loot74.coins,items=r.loot74.items.length
s=JSON.parse(JSON.stringify(s));ok(s.route32.hp===109,'save HP');const old=s.party[0].rating
ok(raidCommit74(s,false)&&s.party[0].coins===1234+coins&&s.player.bag.length===3+items&&s.party[0].rating===old,'partial extraction')
s=state();route(s,4);r=s.route32;r.phase='battle';raidRecord74(s,109,()=>0);const lost=s.player.bag.slice(0,2).map(name18),stored=s.player.bag[2];s.match17={mission:r.job,dead32:true}
ok(raidFail74(s)&&s.party[0].coins===1234&&s.player.bag.includes(stored)&&s.player.bag.every(x=>!lost.includes(name18(x)))&&s.player.bag[s.player.hand].q===4&&s.player.bag[s.player.coat].q===4&&!s.match17&&!s.route32,'death loss')
ok(raidFail74(s)===null,'repeat death')
for(const [ids,theme] of [[[99],'cult'],[[96],'ren'],[[68],'bureau'],[[87],'seven'],[[0],'merc'],[[],'beast']]){const job={level:4,ids,extra:[],pets:ids.length?undefined:'wolf',title:'Test'};ok(raidTheme74(job)===theme,'theme');const rooms=raidPlan74(job,()=>.5);ok(rooms.length===20,'theme stages')}
const grey=raidItem74(1,()=>.01);ok(grey.q===5&&Number.isFinite(scale18(grey))&&Object.values(attrs18(grey)).every(Number.isFinite)&&resale35(grey)===75,'grey item')
// Exercise the real combat completion and next-round HP initialization hooks.
s=state();save17=s;bind23(s);Season17.set(s);route(s,1);s.route32.hp=s.route32.maxHp=stats18(s).hp;s.player.avatar=0;show17=()=>{};keep17=()=>{};audio=()=>{};preview22=()=>{};selectPlayer17=()=>{};screen17='route32'
for(let j=0;j<5;j++){
 const r=s.route32
 if(j){r.index++;r.phase='ready'}
 raidAction74('advance32',s)
 ok(match17&&p.hp===r.hp,'combat start health '+j+' '+p.hp+' vs '+r.hp)
 p.hp=Math.max(1,p.hp-9);end17(true)
 if(j<4)ok(s.route32.phase==='cleared'&&s.route32.hp===p.hp,'combat result')
}
ok(!s.route32&&!s.match17&&s.party[0].coins===1484,'end17 final settlement')
console.log('PASS extraction, final, death, save, all rarity distributions, themes, gray gear and 5 real combat callbacks')
})()
`,ctx)
