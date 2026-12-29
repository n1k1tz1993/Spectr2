const vm=require('vm'),fs=require('fs'),html=fs.readFileSync(process.argv[2]||'SpectreArena.html','utf8')
function dom(){let a=new Proxy(function(){return dom()},{get(o,k){if(k in o)return o[k];if(k===Symbol.toPrimitive)return ()=>0;if(k===Symbol.iterator)return function*(){};return o[k]=dom()}});return Object.assign(a,{hidden:false,innerText:'',innerHTML:'',value:'',width:846,height:390,complete:true})}
let nodes={},document=dom();document.querySelector=k=>nodes[k]??=dom();document.querySelectorAll=()=>[];document.getElementById=k=>document.querySelector('#'+k)
const ctx=vm.createContext({crypto:require('crypto').webcrypto,TextDecoder,AbortController,setInterval(){},clearInterval(){},clearTimeout(){},document,location:{hash:'',protocol:'file:',search:''},localStorage:{getItem:k=>null,setItem(){}},navigator:{userAgent:''},screen:dom(),Image:dom(),performance,console,URL,URLSearchParams,TextEncoder,Blob,atob,btoa,innerWidth:846,innerHeight:390,devicePixelRatio:1,addEventListener(){},setTimeout(){},requestAnimationFrame(){},getComputedStyle:dom,matchMedia:dom,confirm:()=>true});ctx.window=ctx
for(let m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
vm.runInContext('('+function(){
const n=net94,opts=n.opts,ck=(v,t)=>{if(!v)throw Error(t)}
begin17()
const s=save17,H=hero17()
function exit(t,minimum=1){
 ck(panel25().includes('Покинуть турнир'),'board')
 const prior=t.matches.map(m=>m.maps.slice())
 const keep=confirm
 globalThis.confirm=()=>false
 command25('br-leave')
 ck(t.status==='active'&&!t.withdraw95,'cancel')
 globalThis.confirm=keep
 command25('br-leave')
 ck(t.status==='complete'&&!s.quest&&!s.match17&&!match17&&!next25(t)&&!canLeave95(t),'finish '+t.kind)
 const losses=t.matches.filter(m=>m.forfeit95)
 ck(losses.length>=minimum&&losses.every(m=>!me25(player25(t,m.winner))),'losses')
 ck(prior.every((a,i)=>a.every((id,j)=>t.matches[i].maps[j]===id)),'preserve')
 console.log(t.kind,t.matches.length,losses.length)
}
ck(panel22().includes('Покинуть турнир'),'pre')
exit(live25)
H.introWon=true;s.player.starterPhase=null;H.actions=10;s.weekPhase='actions'
go17('local')
modal('pause')
ck(!$('#leave95').hidden,'pause')
exit(live25,2)
go17('local')
end17(true)
exit(live25,2)
go17('local')
end17(true)
const first=live25.matches.find(m=>own25(live25,m))
console.log('bo',first.bo,first.score)
ck(first.maps.length===1,'first map')
if(first.status==='pending'){exit(live25,2);ck(first.score.includes(1)&&first.score.includes(2),'partial score')}else{exit(live25,2)}
go17('blitz53')
exit(live25)
go17('free')
command25('br-leave')
ck(!match17&&live25.status==='complete','free')
rules17.joinTournament(s,'rookie',0);rules17.finishWeekEvents(s);careerFight17();exit(live25)
console.log('PASS')
}.toString()+')()',ctx)
