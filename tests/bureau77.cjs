const vm=require('vm'),fs=require('fs')
const dummy=new Proxy(function(){return dummy},{get:(t,k)=>k===Symbol.iterator?[][Symbol.iterator].bind([]):k===Symbol.toPrimitive?()=>0:k==='querySelectorAll'?()=>[]:k==='getItem'?()=>null:k in t?t[k]:dummy,construct:()=>dummy})
const ctx=vm.createContext({console,performance,innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{protocol:'file:'},navigator:{userAgent:''},setTimeout:dummy,requestAnimationFrame:dummy,addEventListener:dummy,localStorage:dummy,Image:dummy,document:dummy,matchMedia:()=>({matches:false}),URL,TextEncoder,Blob,atob,btoa,confirm:()=>true});ctx.window=ctx
for(const m of fs.readFileSync(process.argv[2]||'work75/SpectreArena-0.75.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext(`
(()=>{const ok=(b,m)=>{if(!b)throw Error(m)}
ok(people16.length===130&&actorFiles.length===23,'atlas count');
const kinds=['agent','agent-f','hunter'];for(let i=0;i<3;i++){let id=127+i;let u=bureauUnit76({rank:3,step:5},{role:0,hunter76:i===2,female76:i===1},{});ok(u.actor===id&&u.bureau76===kinds[i],'unit actor '+id);const f=makeBot17(u,1,100,100);ok(f.actor===id&&f.hp>0,'spawn');delete u.actor;unit21(u);ok(u.actor===id,'migration');ok(face16(id).includes(bureauPortrait77)&&face16(id).includes('background-position:'+i*50+'%'),'original portrait')};
for(let i=67;i<87;i++){ok(face16(i).includes('portraitAtlas')&&!face16(i).includes(bureauPortrait77),'arb portrait unchanged');ok(identity21(i)?.rank,'arb identity')}
ok(weapon16(127)===7&&weapon16(128)===7&&weapon16(129)===2,'weapons');ok(identity21(129).rank==='A','hunter rank')
console.log('PASS 3 dedicated actors, migration, authentic portraits and 20 unchanged Arbiters')
})()`,ctx)
