const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'work75/SpectreArena-0.75.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext(`
(()=>{const ok=(b,msg)=>{if(!b)throw Error(msg)}
const before=save17;setupLab();ok(labState76.party[0].strength===49,'lab strength')
openLab();runLab(true);ok(match17.lab&&p.strength===49&&enemies[0].strength===49,'boss battle');
end17(true);ok(recordLab[0]===1&&screen17==='resultLab','result');leaveLab76();ok(save17===before&&screen17==='polygon76','isolation no career')
const s=rules17.enableCareer(rules17.newGame(['Test'],['sword'],'Север',null,'solo'));s.player={bag:[make18(0,0,1),make18(-1,2,1)],hand:0,coat:1,weapon:0,avatar:0,seed:1,pack23:{owned:[17,1],slots:[17,1,null],pass:null}};s.party[0].coins=10000;save17=s;bind23(s);Season17.set(s)
const saved=JSON.stringify(s);openLab();lab.bo=3;runLab(true);end17(true);runLab(false);end17(true);leaveLab76();ok(JSON.stringify(s)===saved,'career unchanged')
let count=0;for(let w=0;w<9;w++)for(let q=0;q<4;q++)for(let m=0;m<modelCounts76[q];m++){const i=make18(w,q,0);i.model76=m;const v=visual76(gear[w],i);ok(v.color===modelColors76[q][m]&&v.model76===m&&v.reach===gear[w].reach&&v.dmg===gear[w].dmg,'model stats');count++}
const i=s.player.bag[0],old=i.model76;s.player.catalysts75=[1,0,0];reforge75(s,0,0,keys75.find(k=>!i.affixes75.includes(k)));ok(i.model76===old,'reforge retains model')
for(let l=1;l<=4;l++){const job={level:l,ids:[68],extra:[],title:'Bureau'};const rooms=raidPlan74(job,()=>.5);let kinds=new Set();for(const room of rooms.slice(0,-1)){for(const sp of room.specs){const u=raidUnit74(sp,room,job);kinds.add(u.bureau76);const b=makeBot17(u,1,100,100);ok(b.hp>0&&b.brain26.slots.length>=2,'npc combat')}}ok(kinds.has('agent')&&kinds.has('agent-f'),'both');if(l>=3)ok(kinds.has('hunter'),'hunter');else ok(!kinds.has('hunter'),'no hunter low rank');}
for(let region=0;region<5;region++){const base=67+4*region;for(let l=1;l<=4;l++){const job={level:l,ids:[base+2],extra:[],title:'Bureau'};const ids=bureauFinalIds76(job);ok(JSON.stringify(ids)===JSON.stringify(l===1?[]:l===2?[base+2]:l===3?[base+2,base+3]:[base+2,base+3,base+1]),'final lineup');const rooms=raidPlan74(job,()=>.5);ok(rooms.filter(r=>r.specs.some(x=>x.knight76)).length===(l===4?2:l===3?1:0),'knight minis');if(l>=3)ok(rooms[4].specs[0].hunter76,'hunter before knights');}ok(bureauFinalIds76({level:4,ids:[base],kind:'magister76'})[0]===base,'magister');}
const mag=plan19(4,'Европа',()=>.57);ok(mag.kind==='magister76'&&bureauFinalIds76(mag)[0]===71,'generated magister');
console.log('PASS',count,'models and visual-only stats, reforge, 4 bureau ranks, boss BO3 career isolation')
})()
`,ctx)
