/* Standalone art demonstration. No game engine, progression or save access. */
(function(root){
 'use strict';
 const ACTIONS={idle:'Стойка',attack:'Атака',qi:'Поток',super:'Разрушительная',item:'Предмет',hurt:'Получение урона',guard:'Защита',focus:'Концентрация',stun:'Оглушение',fatigue:'Усталость'};
 const standard={idle:[0],attack:[1,2,3,4,5],qi:[6,7,8,9],super:[10,11,12,13],item:[14,15,16],hurt:[17,18,19],guard:[20],focus:[21],stun:[22],fatigue:[23]};
 const FIGHTERS=[
  {id:'qi-fists',name:'Удары Ци',style:'Кулаки · энергетические удары',color:'#8bf1ff',moves:standard},
  {id:'black-flame',name:'Чёрное пламя',style:'Катана · узоры чёрного огня',color:'#bf8cff',moves:{...standard,super:[10,11,12,13,14],item:[15,16,17],hurt:[18,19,20],guard:[21],focus:[22],stun:[23],fatigue:[24]}},
  {id:'frost-dagger',name:'Холод и тёмная Ци',style:'Кинжал — атаки · рука — способности',color:'#95f9bd',moves:standard},
  {id:'heavy-fists',name:'Тяжёлые удары',style:'Кулаки · ударные волны',color:'#ffb994',moves:{...standard,attack:[1,2,3,4],qi:[5,6,7,8],super:[9,10,11,12,13]}}
 ].map(n=>({...n,file:'expedition/assets/npc-cn/'+n.id+'.png'}));
 function fighter(id){return FIGHTERS.find(n=>n.id===id)||FIGHTERS[0];}
 function frames(id,action){return fighter(id).moves[action]||[0];}
 function frameAt(id,action,progress){const sequence=frames(id,action);return sequence[Math.min(sequence.length-1,Math.max(0,Math.floor(progress*sequence.length)))];}
 function start(doc){
  const $=s=>doc.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d');
  const controls=['#left','#right','#actor','#stance','#speed'].map($);
  let images={},ready=false,stopped=false,raf=0,last=0,clock=0,play=null,auto=false,queue=[],nextAt=0;
  const reduced=root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const id of ['left','right'])$('#'+id).innerHTML=FIGHTERS.map(n=>`<option value="${n.id}">${n.name}</option>`).join('');
  $('#right').value=FIGHTERS[1].id;
  $('#actions').innerHTML=Object.entries(ACTIONS).map(([k,v])=>`<button type="button" data-action="${k}" ${k==='idle'?'aria-pressed="true"':'aria-pressed="false"'}>${v}</button>`).join('');
  const buttons=[...doc.querySelectorAll('[data-action]')];
  function status(text){$('#status').textContent=text;}
  function stopAuto(){auto=false;queue=[];$('#showcase').textContent='▶ Показать всех';$('#showcase').setAttribute('aria-pressed','false');}
  function labels(){
   for(const side of ['left','right']){const n=fighter($('#'+side).value);$('#'+side+'-name').textContent=n.name;$('#'+side+'-style').textContent=n.style;}
  }
  function launch(action){
   if(!ready)return;
   play=action==='idle'?null:{action,side:$('#actor').value,start:clock,duration:action==='super'?1800:action==='item'?1200:1400};
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.action===action)));
   status((auto?'Автопоказ · ':'')+fighter($('#'+$('#actor').value).value).name+' / '+ACTIONS[action]);
   if(!play)nextAt=clock+700;
  }
  buttons.forEach(b=>b.onclick=()=>{stopAuto();launch(b.dataset.action);});
  controls.forEach(c=>c.onchange=()=>{stopAuto();play=null;labels();launch('idle');});
  $('#showcase').onclick=()=>{
   if(auto){stopAuto();launch('idle');return;}
   auto=true;queue=FIGHTERS.flatMap((n,i)=>['attack','qi','super','item','hurt','guard','focus','stun','fatigue'].map(action=>({i,action})));
   play=null;nextAt=clock;$('#showcase').textContent='■ Остановить показ';$('#showcase').setAttribute('aria-pressed','true');
  };
  function drawFighter(side,frame,x,y,size){
   const n=fighter($('#'+side).value),meta=root.SpectrNPCAtlas[n.id];
   const [sx,sy,sw,sh,ax,ay]=meta.rects[frame],scale=size/meta.unit;
   ctx.save();ctx.translate(x,y);if(side==='right')ctx.scale(-1,1);
   ctx.drawImage(images[n.id],sx,sy,sw,sh,-ax*scale,-ay*scale,sw*scale,sh*scale);ctx.restore();
  }
  function aura(x,y,size,t){
   const colors={bal:'#55b4ff',rage:'#ff4f5c',def:'#70e7ad'},color=colors[$('#stance').value];
   ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=12;
   ctx.lineWidth=2;ctx.globalAlpha=.55;
   for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,size*(.29+i*.025),size*(.055+i*.009),0,t*.001+i,Math.PI*1.6+t*.001+i);ctx.stroke();}
   ctx.restore();
  }
  function impact(from,to,y,size,p,n,action){
   if(p<.36||p>.85)return;
   const t=Math.min(1,(p-.36)/.3),x=from+(to-from)*t;
   ctx.save();ctx.strokeStyle=n.color;ctx.fillStyle=n.color;ctx.shadowColor=n.color;ctx.shadowBlur=18;
   ctx.globalAlpha=Math.min(1,(.85-p)*7);ctx.lineWidth=action==='super'?5:3;
   const direction=to>from?1:-1;
   if(n.id==='black-flame'){
    ctx.beginPath();ctx.ellipse(x,y,size*.14,size*.3,direction*.3,-Math.PI/2,Math.PI/2);ctx.stroke();
   }else if(n.id==='heavy-fists'){
    ctx.beginPath();ctx.ellipse(x,y+size*.1,size*.08,size*.25,0,0,Math.PI*2);ctx.stroke();
   }else{
    for(let i=0;i<(action==='super'?5:1);i++){
     const py=y+(i-(action==='super'?2:0))*size*.11;
     ctx.beginPath();ctx.moveTo(x-direction*size*.36,py+size*.025);ctx.lineTo(x,py);ctx.stroke();
     ctx.beginPath();ctx.ellipse(x,py,size*.065,size*.04,0,0,Math.PI*2);ctx.stroke();
    }
   }
   if(t>.85){
    for(let i=0;i<10;i++){const angle=i*Math.PI/5;ctx.beginPath();ctx.moveTo(to+Math.cos(angle)*size*.07,y+Math.sin(angle)*size*.07);ctx.lineTo(to+Math.cos(angle)*size*.22,y+Math.sin(angle)*size*.22);ctx.stroke();}
   }
   ctx.restore();
  }
  function tick(now){
   if(stopped)return;
   raf=root.requestAnimationFrame(tick);
   if(doc.hidden){last=now;return;}
   if(last&&now-last<32)return;
   const elapsed=last?Math.min(now-last,100):0;last=now;clock+=elapsed*Number($('#speed').value);
   const bounds=canvas.getBoundingClientRect(),w=bounds.width,h=bounds.height,dpr=Math.min(root.devicePixelRatio||1,2);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   if(!ready)return;
   if(play&&clock-play.start>=play.duration){play=null;nextAt=clock+500;if(!auto)launch('idle');}
   if(auto&&!play&&clock>=nextAt){
    const next=queue.shift();
    if(!next){stopAuto();launch('idle');}
    else{$('#left').value=FIGHTERS[next.i].id;$('#right').value=FIGHTERS[(next.i+1)%4].id;$('#actor').value='left';labels();launch(next.action);}
   }
   const p=play?(clock-play.start)/play.duration:0,action=play?.action||'idle',side=play?.side||'left';
   const attack=['attack','qi','super'].includes(action),hit=attack&&p>.57&&p<.92;
   const size=Math.min(h*.70,w*.35,440),floor=h*.93,pos={left:w*.25,right:w*.75};
   const n=fighter($('#'+side).value);
   ctx.save();
   if(hit&&!reduced&&(action==='super'||n.id==='heavy-fists'))ctx.translate(Math.sin(clock*.055)*3,Math.cos(clock*.04)*2);
   aura(pos.left,floor-2,size,reduced?0:clock);aura(pos.right,floor-2,size,reduced?0:clock);
   for(const s of ['left','right']){
    const id=$('#'+s).value;
    const move=s===side?action:hit?'hurt':'idle',phase=s===side?p:hit?(p-.57)/.35:0;
    const lunge=attack&&s===side&&action==='attack'?Math.sin(p*Math.PI)*Math.min(w*.10,80)*(s==='left'?1:-1):0;
    const recoil=s!==side&&hit?Math.sin((p-.57)/.35*Math.PI)*12*(s==='left'?-1:1):0;
    drawFighter(s,frameAt(id,move,phase),pos[s]+lunge+recoil,floor,size);
   }
   if(attack)impact(pos[side],pos[side==='left'?'right':'left'],floor-size*.56,size,p,n,action);
   ctx.restore();
  }
  labels();controls.forEach(c=>c.disabled=true);buttons.forEach(b=>b.disabled=true);$('#showcase').disabled=true;
  status('Загружаем четыре набора движений…');
  const loading=FIGHTERS.map(n=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{images[n.id]=img;resolve();};img.onerror=()=>reject(new Error(n.name));img.src=n.file;}));
  Promise.all(loading).then(()=>{if(stopped)return;ready=true;controls.forEach(c=>c.disabled=false);buttons.forEach(b=>b.disabled=false);$('#showcase').disabled=false;launch('idle');}).catch(e=>status('Не удалось загрузить: '+e.message+'. Обновите страницу.'));
  raf=root.requestAnimationFrame(tick);
  const cleanup=()=>{stopped=true;root.cancelAnimationFrame(raf);};
  root.addEventListener('pagehide',cleanup,{once:true});
  root.addEventListener('pageshow',e=>{if(e.persisted){stopped=false;last=0;raf=root.requestAnimationFrame(tick);root.addEventListener('pagehide',cleanup,{once:true});}});
  return cleanup;
 }
 const api={FIGHTERS,ACTIONS,frames,frameAt,start};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.SpectrNPCDemo=api;
})(typeof window==='object'?window:globalThis);
