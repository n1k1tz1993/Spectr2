/* Presentation only: animation never advances or modifies game state. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.SpectrVisuals=factory();})(typeof window==='object'?window:globalThis,function(){'use strict';
const WEAPONS=['sword','ring','katana','daggers','spear'];
const names=['Кожанка','Серебряный боб','Тактик','Бордовая куртка','Пепельный плащ','Оливковый бомбер','Песочный мундир','Индиго','Ветеран','Белая куртка','Бирюзовый плащ','Медный боб','Дреды','Золотой кант','Тёмный мундир'];
const ROSTER=names.map((name,i)=>({id:i,name,file:'expedition/assets/v8/hero-'+String(i+1).padStart(2,'0')+'.png'}));
function hash(s){return Array.from(String(s||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);}
function skin(f){return Number.isInteger(f?.skin)&&f.skin>=0&&f.skin<15?f.skin:hash(f?.name)%15;}
function weapon(f){return WEAPONS.includes(f?.weapon?.type)?f.weapon.type:WEAPONS[hash(f?.name)%5];}
function frames(w,a){const base=Math.max(0,WEAPONS.indexOf(w))*10;return a==='item'?[50,51,52]:a==='hurt'?[53,54,55]:a==='guard'?[56]:a==='focus'?[57]:a==='super'?[5,6,7,8,9].map(n=>base+n):['attack','qi','skill'].includes(a)?[1,2,3,4].map(n=>base+n):[base];}
function frameAt(w,a,p){const fs=frames(w,a);return fs[Math.min(fs.length-1,Math.max(0,Math.floor(p*fs.length)))];}
function stageLayout(w,h){const size=Math.min(340,w*.58,h*.68);return {size,floor:h*.92,left:w/2-size*.32,right:w/2+size*.32};}
function auraFrame(stance,ms){return {row:stance==='rage'?0:stance==='bal'?1:2,col:Math.floor(ms/120)%6};}
function combatants(s){const q=s.quest;if(q.tournamentMatch)return {left:q.duel[0],right:q.duel[1]};return {left:s.party[s.active],right:q.enemy};}
function plan(before,after,requested){const q=before.quest,aq=after.quest||{},duel=!!q.tournamentMatch;
 let {left,right}=combatants(before),actor=duel?(q.side===0?'left':'right'):(q.turn==='boss'?'right':'left');
 if(!duel&&actor==='right'){const hit=(q.squad||before.party.map((_,i)=>i)).find(i=>before.party[i].hp>(after.party[i]?.hp??before.party[i].hp));if(hit!==undefined)left=before.party[hit];}
 const target=actor==='left'?right:left,source=actor==='left'?left:right;
 const afterTarget=duel?aq.duel?.[q.side===0?1:0]:actor==='left'?aq.enemy:after.party[before.party.indexOf(left)];
 const damage=Math.max(0,(target?.hp||0)-(afterTarget?.hp??target?.hp??0));
 let action=requested==='item'?'item':requested==='object'?'attack':requested;
 if(!['attack','qi','skill','super','guard','focus','item'].includes(action))action=aq.fx?.kind||'attack';
 if(requested==='auto'){const updated=duel?aq.duel?.[q.side]:actor==='left'?after.party[before.active]:aq.enemy;if(updated?.pack?.length<source.pack?.length)action='item';else if(updated?.ult&&!source.ult)action='super';else if((updated?.qi||0)-(source.qi||0)>=30)action='focus';}if(action==='boss')action=(right.qi||0)>=60?'qi':'attack';
 if(!['attack','qi','skill','super','guard','focus','item'].includes(action))action='attack';
 if(source.stun||source.fatigue)action='focus';
 const series=action==='attack'&&source.stance==='rage';
 return {left,right,actor,action,damage,series,duration:action==='super'?1300:series?1450:action==='item'?900:850};
}
const images=new Map();
function load(url){if(images.has(url))return images.get(url);while(images.size>=8)images.delete(images.keys().next().value);const p=new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{images.delete(url);resolve(null);};img.src=url;});images.set(url,p);return p;}
function preview(canvas,id,w){if(!canvas?.getContext)return;const ctx=canvas.getContext('2d');if(!ctx)return;let dead=false;load(ROSTER[skin({skin:id})].file).then(img=>{if(dead||!img)return;const meta=window.SpectrAtlas?.[id],f=frameAt(w,'idle',0),box=meta?.rects[f];ctx.clearRect(0,0,canvas.width,canvas.height);if(box){const [sx,sy,sw,sh,ax,ay]=box,scale=canvas.width*.85/meta.unit;ctx.drawImage(img,sx,sy,sw,sh,canvas.width/2-ax*scale,canvas.height*.95-ay*scale,sw*scale,sh*scale);}});return ()=>{dead=true;};}
function mount(canvas,s,replay,onDone){if(!canvas?.getContext)return ()=>{};const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 let dead=false,raf=0,start=null,last=-Infinity,done=false,began=false;const textures=new Array(4);ctx.clearRect(0,0,canvas.width,canvas.height);
 const pair=replay||combatants(s),left=pair.left,right=pair.right;
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=replay?(reduced?250:replay.duration):0;
 const paths=[ROSTER[skin(left)].file,ROSTER[skin(right)].file,'expedition/assets/v8/aura.png','expedition/assets/v8/effects.png'];
 const waiting=setTimeout(()=>{if(!dead){canvas.setAttribute('aria-label','Загрузка спрайтов. Проверьте соединение.');}},3000);
 function begin(){if(dead||began)return;began=true;
 function tile(img,col,row,cols,rows,x,y,size,flip=false,alpha=1){if(!img)return;const sw=img.width/cols,sh=img.height/rows;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,col*sw+.5,row*sh+.5,sw-1,sh-1,-size/2,-size,size,size);ctx.restore();}
 function render(now){if(dead)return;raf=requestAnimationFrame(render);if(document.hidden)return;if(now-last<(replay?30:65))return;last=now;if(start===null)start=now;
 const elapsed=now-start,p=replay?Math.min(1,elapsed/duration):0,rect=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=rect.width,h=rect.height;
 if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const layout=stageLayout(w,h),{size,floor}=layout,impact=.48,activeHit=replay&&replay.damage>0&&p>=impact&&p<.95;
 const stage=canvas.closest('.ex-stage-v8');if(stage)stage.dataset.impact=activeHit&&!reduced&&replay.action==='super'?'true':'false';
 [left,right].forEach((fighter,i)=>{const side=i===0?'left':'right',acting=replay?.actor===side,receiving=replay&&replay.actor!==side&&activeHit;
 const a=acting?replay.action:receiving?'hurt':fighter.guard?'guard':'idle';let phase=acting?p:receiving?(p-impact)/(.95-impact):0;
 if(acting&&replay.series)phase=Math.min(.999,(p*5)%1);
 const move=acting&&!reduced&&['attack','qi','skill','super'].includes(a)?Math.sin(p*Math.PI)*size*.09:0;
 const x=layout[side]+(i===0?1:-1)*move+(receiving&&!reduced?Math.sin(p*70)*3:0);
 const aura=auraFrame(fighter.stance||'bal',reduced?0:now);tile(textures[2],aura.col,aura.row,6,3,x,floor+size*.24,size*.95,false,.72);
 const f=frameAt(weapon(fighter),a,phase),meta=window.SpectrAtlas?.[skin(fighter)],box=meta?.rects[f];if(textures[i]&&box){const [sx,sy,sw,sh,ax,ay]=box,scale=size/meta.unit;ctx.save();ctx.translate(x,floor);if(i===1)ctx.scale(-1,1);ctx.drawImage(textures[i],sx,sy,sw,sh,-ax*scale,-ay*scale,sw*scale,sh*scale);ctx.restore();}else tile(textures[i],f%10,Math.floor(f/10),10,6,x,floor,size,i===1);
 if(!textures[i]){ctx.fillStyle='#eee';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText(textures[i]===undefined?'Загрузка образа…':'Спрайт недоступен',x,floor-size*.45);}
 if(fighter.stun||fighter.fatigue){ctx.fillStyle='#e2c47b';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(fighter.stun?'ОГЛУШЕНИЕ':'УСТАЛОСТЬ',x,floor-size*.98);}
 if(acting&&['qi','skill','super','attack'].includes(a)&&p>=impact&&p<.9){const f=Math.min(4,Math.floor((p-impact)/(.9-impact)*5));tile(textures[3],f,WEAPONS.indexOf(weapon(fighter)),5,5,layout[i===0?'right':'left']+(i===0?-1:1)*size*.18,floor-size*.28,size*(a==='super'?.65:.45),i===1,a==='attack'?.45:.9);}
 });
 if(activeHit){const target=layout[replay.actor==='left'?'right':'left'];ctx.textAlign='center';ctx.font='bold '+Math.max(20,size*.15)+'px system-ui';ctx.strokeStyle='#171b22';ctx.lineWidth=4;ctx.fillStyle='#f0d7a4';const y=floor-size*.82-(p-impact)*24;ctx.strokeText('−'+replay.damage,target,y);ctx.fillText('−'+replay.damage,target,y);}
 if(replay&&p>=1&&!done){done=true;cancelAnimationFrame(raf);onDone?.();}
 }
 raf=requestAnimationFrame(render);
 }
 const fallback=setTimeout(begin,8000);
 Promise.all(paths.map((url,i)=>load(url).then(img=>{textures[i]=img;}))).then(()=>{clearTimeout(waiting);clearTimeout(fallback);canvas.setAttribute('aria-label','Бой: '+left.name+' против '+right.name);begin();});
 if(!replay)begin();
 return ()=>{dead=true;clearTimeout(waiting);clearTimeout(fallback);cancelAnimationFrame(raf);};
}
return {WEAPONS,ROSTER,frames,frameAt,stageLayout,auraFrame,combatants,plan,mount,preview,skin,weapon};
});
