// await SpectrDialogue.open([hero, npc], [{speaker:0,text:'Привет!'}])
// Resolves true on completion, false on dismissal. No game state is changed.
(function(root){
 'use strict';
 function mount(host,actors,lines,done){
  if(![1,2].includes(actors.length)||!lines.length||lines.some(l=>!Number.isInteger(l.speaker)||!actors[l.speaker]||typeof l.text!=='string'))throw new TypeError('Проверьте участников и реплики диалога');
  const panel=document.createElement('section');
  panel.className='sp-talk';
  panel.innerHTML='<header></header><div class="sp-line" aria-live="polite" aria-atomic="true"><b></b><p tabindex="0"></p></div><footer><small></small><button type="button" aria-label="Предыдущая реплика">←</button><button type="button"></button></footer>';
  const cards=actors.map(actor=>{
   const card=document.createElement('div');
   card.innerHTML=(Number.isInteger(actor.officer)?'<span aria-hidden="true" class="ex-face sp-officer" style="background-position:'+((actor.officer%4)*100/3)+'% '+(Math.floor(actor.officer/4)*25)+'%"></span>':root.SpectrVisuals.portrait(actor))+'<span></span>';
   card.lastChild.textContent=actor.name;
   panel.querySelector('header').append(card);
   return card;
  });
  const [back,next]=panel.querySelectorAll('button'),body=panel.querySelector('p');
  let i=0;
  function paint(){
   const {speaker,text}=lines[i];
   panel.dataset.side=speaker;
   cards.forEach((card,j)=>card.classList.toggle('speaking',j===speaker));
   panel.querySelector('b').textContent=actors[speaker].name;
   body.textContent=text;
   body.scrollTop=0;
   panel.querySelector('small').textContent=String(i+1).padStart(2,'0')+' / '+String(lines.length).padStart(2,'0');
   back.disabled=i===0;
   next.textContent=i===lines.length-1?'Завершить ✓':'Далее  →';
  }
  back.onclick=()=>{if(i){i--;paint();if(!i)next.focus();}};
  next.onclick=()=>{if(i+1<lines.length){i++;paint();}else{panel.remove();done?.();}};
  paint();
  host.replaceChildren(panel);
 }
 function open(actors,lines){
  const dialog=document.createElement('dialog');
  dialog.className='sp-window';
  dialog.setAttribute('aria-label','Разговор');
  mount(dialog,actors,lines,()=>dialog.close('done'));
  document.body.append(dialog);
  return new Promise(resolve=>{
   dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='done');};
   dialog.showModal();
   dialog.querySelector('button:last-child').focus();
  });
 }
 root.SpectrDialogue={open,mount};
})(globalThis);
