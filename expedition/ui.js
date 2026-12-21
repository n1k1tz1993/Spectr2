/* View layer for the shared-party expedition prototype. */
(function(){'use strict';
const E=window.Expedition,V=window.SpectrVisuals,KEY='spectr2.expedition.v7',root=document.createElement('main');root.id='expedition';document.body.appendChild(root);
let inspecting=false,finishPending=false;
const watchReady=new WeakSet();
let state=null,timer=null,notice='',setupCount=1,dialog=null,setupIndex=0,drafts=[],auto=false,packOpen=false,playback=null,stopVisual=null,battleTab='actions',suspended=false,visualEpoch=0;
// Isolated previews share the real screens but never read/write a career slot.
const previewPro=['?demo=pro1','?demo=pro2'].includes(window.location?.search);
const previewRegulars=window.location?.search==='?demo=regulars';
const previewStory=window.location?.search==='?demo=intro',previewGM=previewPro||previewRegulars||window.location?.search==='?demo=gm';
const previewLevels=window.location?.search==='?demo=levels';
const previewBelts=window.location?.search==='?demo=belts';
const demoDraft=window.location?.search==='?demo=draft',demoSpeech=window.location?.search==='?demo=speech';
const previewLeague=demoDraft||window.location?.search==='?demo=league'||previewBelts||previewLevels;
const previewWeek=window.location?.search==='?demo=week';
const previewLadder=window.location?.search==='?demo=ladder',previewHomes=window.location?.search==='?demo=homes',previewStock=window.location?.search==='?demo=stock',previewBags=previewHomes||previewStock||window.location?.search==='?demo=bags',previewAssistant=window.location?.search==='?demo=assistant';
const previewShelf=window.location?.search==='?demo=shelf';
const demoTargets=window.location?.search==='?demo=targets';
const isolated=demoSpeech||demoTargets||previewShelf||previewLadder||previewBags||previewGM||previewStory||previewLeague||previewWeek;
const hudDemo=['?demo=hud','?demo=stacks'].includes(window.location?.search);
const training=hudDemo||previewAssistant||window.location?.search==='?demo=combat';
const previewDaily=window.location?.search==='?demo=daily';
const previewBracket=training||previewDaily||window.location?.search==='?demo=bracket';
const previewFaces=window.location?.search==='?demo=portraits';
if(demoDraft){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Север',[25]));
 Object.assign(state,{week:10,day:10,view:'board'});state.party[0].rating=3200;state.party[0].location='city';
 E.enterDraft(state,'Север');
}else if(demoSpeech){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Север',[25]));
 state.board=[E.dOffer(()=>.001,state.region,3)];E.start(state,0,[0]);E.advance(state);
}else if(demoTargets){
 state=E.enableCareer(E.newGame(['Спектр','Вега','Искра'],['sword','ring','daggers'],'Север',[25,26,27]));
 state.party[0].strength=22;
 state.party[0].pack=['teamHeal','teamGuard','gren'];
 state.board=[E.dOffer(()=>.01,state.region,0)];
 E.start(state,0,[0,1,2]);E.advance(state);E.advance(state);E.advance(state);
}else if(previewBracket){
 state=E.newGame(['Спектр'],['ring'],'Азия',[25]);
 state.party[0].portrait=1;
 E.board(state);
 if(previewDaily){E.enableCareer(state);state.party[0].rating=1000;E.playImmediate(state,'local',()=>.37);}else{
 if(training){
  const h=state.party[0];h.capacity=6;h.pack=['flash','stim','gren','batt','ins','tag'];
  if(previewAssistant){h.bagModel='field';h.capacity=10;h.storage=E.CONSUMABLES.filter(x=>x.team).map(x=>x.id).concat(['teamGuard','gren']);battleTab='items';h.pack=['gren'];}
 }else E.joinTournament(state,'regional',0);
 E.joinTournament(state,'rookie',0);
 state.weekPhase='tournaments';
 E.prepareTournaments(state,training?()=>.67:Math.random);
 if(training){
  const t=state.tournaments[0],m=E.TOURNAMENTS.pending(t)[0];
  const demoRolls=m.a==='h0'?[.8,.3]:[.3,.8];
  E.startTournamentMatch(state,t.id,m.id,()=>demoRolls.shift()??Math.random());
  const foe=state.quest.duel.find((h,i)=>state.quest.entrants[i].human==null);
  foe.skill={eff:'frenzy',name:'Натиск',icon:'✦'};
  if(hudDemo){
   const q=state.quest,main=q.duel.find(x=>x!==foe);
   q.round=4;q.steps=6;main.effects.frenzy=3;main.bleed=2;foe.effects.barrier=14;foe.effects.barT=3;foe.skipped='Ци исчерпана';foe.qi=20;foe.defUses=1;
   q.log.push(foe.name+' · Демонстрация барьера от способности.');q.log.push(foe.name+' пропускает ход из-за истощения Ци (+20 Ци).');
  }
 }}
  }else if(previewLadder){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Север',[25]));
 Object.assign(state.party[0],{rating:1538,strength:62,location:'city'});state.view='ladder';
 }else if(previewBags){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Север',[25]));state.view=previewHomes?'housing':'shop';state.party[0].location='city';state.party[0].coins=60000;if(previewStock){state.party[0].pack=['med'];state.party[0].storage=['med'];}
 }else if(previewShelf){
 state=E.enableCareer(E.newGame(['Спектр · демо'],['sword'],'Север',[25]));
 Object.assign(state,{view:'shelf',week:10,day:10});
 Object.assign(state.party[0],{rating:1350,strength:24});
 state.tournaments=['Ежедневный турнир','Кубок новичков','Чемпионы Дуо'].map((name,i)=>{
  const id='demo'+i,kind=['local','rookie','duo'][i],place=[2,1,1][i],p=i===2?{id,name:'Север',members:[{human:0}]}:{id,name:state.party[0].name,human:0};
  return {id,kind,name,status:'complete',paid:true,participants:[p,{id:'npc',name:'Ронин'}],winner:i?id:'npc',startWeek:i+6,due:i+6,matches:[{a:id,b:'npc',status:'done',winner:i?id:'npc'}],podium:[{participantId:id,place,name:p.name,own:true,gift:['Стимулятор','Кубок · 3 камня','Трофей'][i]}]};
 });
 }else if(previewWeek){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Север',[25]));
 Object.assign(state,{season:1,weekOpening:1,week:1,day:1,view:'room'});
}else if(previewLeague){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Корея',[25]));
 Object.assign(state,{season:2,seasonStarts:[{season:1,week:1},{season:2,week:45}],week:78,day:78,view:previewBelts?'club':'board'});
 state.party[0].location='city';
}else if(previewGM){
 state=E.enableCareer(E.newGame(['Спектр'],['sword'],'Север',[25]));
 state.view='gm';
}else if(!previewFaces&&!isolated)try{const raw=localStorage.getItem(KEY)||localStorage.getItem('spectr2.expedition.v6')||localStorage.getItem('spectr2.expedition.v5')||localStorage.getItem('spectr2.expedition.v4')||localStorage.getItem('spectr2.expedition.v3')||localStorage.getItem('spectr2.expedition.v2')||localStorage.getItem('spectr2.expedition.v1');if(raw){const saved=JSON.parse(raw);if(saved)state=E.enableCareer(E.migrate(saved),true);}}catch(e){notice='Не удалось загрузить сохранение: '+e.message;}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let saveWarning="";
function save(){if(isolated||gmSource||previewBracket||previewFaces)return;try{localStorage.setItem(KEY,JSON.stringify(state));saveWarning="";}catch(e){saveWarning=notice='Не удалось сохранить игру. Проверьте свободное место браузера.';}}
const clock='<span class="ex-clock" aria-label="Требуется действие" title="Расходуется действие">◷</span>';
function costsAction(action,value='',text=''){
 if(!state||state.quest)return false;
 if(['coach','ladderFight','localTour','joinTournament','activityPrompt','restPrompt','parkWalk','news','start','tournamentPrompt'].includes(action))return !String(text).includes('записан');
 if(['city','board','tournaments','shop','cafe','club','lore','housing','park','bank','casino'].includes(action))return state.weekPhase==='actions'&&state.party[state.active].location!=='city'&&E.homeTier(state)<2;
 return false;
}
const button=(text,action,value='',disabled=false,cls='')=>`<button type="button" class="ex-btn ${cls}" data-ex="${action}" data-value="${esc(value)}" ${disabled?'disabled':''}>${costsAction(action,value,text)?clock:''}${text}</button>`;
const streetUrl=name=>'expedition/assets/v8/street/'+name+'.webp';
const districtIcon=i=>`<em class="district-icon" aria-hidden="true" style="background-position:${i%3*50}% ${[0,48,100][Math.floor(i/3)]}%"></em>`;
const bureauArt=['dayCup','weekCup','ranking','trainer','regionCup','teamCup','historyCup','contracts','cabinet'];
const bureauIcon=i=>`<em class="district-icon bureau63" aria-hidden="true" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></em>`;
const streetArt=(name,label='')=>name==='district'?districtIcon(6):bureauArt.includes(name)?bureauIcon(bureauArt.indexOf(name)):`<img class="ex-street-art" src="${streetUrl(name)}" alt="${esc(label)}" decoding="async">`;
const streetTile=(name,title,sub,action,value='',disabled=false)=>`<button type="button" class="ex-street-tile" data-ex="${action}" data-value="${esc(value)}" ${disabled?'disabled':''}>${streetArt(name)}<span><b>${esc(title)}</b><small>${esc(sub)}</small></span><i aria-hidden="true">${costsAction(action,value,title)?clock:''} ›</i></button>`;
const gearSheets={
 sword:['swords',0,1,2],katana:['katanas',0,1,2,3],ring:['rings',0,1,2,3],
 daggers:['knives',2],knife:['knives',0,1,3],dagger:['knives',0,3],
 spear:['pole',0],claws:['pole',3],fist:['pole',1],staff:['pole',2],
 axe:['heavy',0],hammer:['heavy',1],rapier:['heavy',2],scythe:['heavy',3],
 blade:['blades',0,2,3],jacket:['coats',0,1,2,3]
};
function equipmentArt(item,type){
 let [sheet,...rows]=gearSheets[type];
 const tier=Math.min(4,Math.max(0,Math.trunc(item.tier)||0));
 const seed=item.name?.endsWith(' Новичка')?0:String(item.name||item.id||'').split('').reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0);
 const model=item.artModel;
 if(model>=4&&(type==='jacket'||type==='katana'))sheet+='2';
 const row=type==='jacket'&&rows.includes(item.starter)?item.starter:Number.isInteger(model)?rows[model%rows.length]:rows[seed%rows.length];
 return '<span class="ex-street-item-icon ex-gear-art art-'+sheet+' tier-'+tier+'" style="--ix:'+tier*25+'%;--iy:'+row*100/3+'%"></span>';
}
function logisticsArt(i,name){return '<span role="img" aria-label="'+esc(name)+'" class="ex-street-item-icon logistics851" style="--bagx:'+i%3*50+'%;--bagy:'+([1,44,100][Math.floor(i/3)])+'%;--bagh:'+(i>=6?260:335)+'%"></span>'}
const iconArt=(item)=>{const t=typeof item==='string'?item:item.type,slot=item?.slot;
 if(slot==='weapon'&&Object.hasOwn(gearSheets,t))return equipmentArt(item,t);
 if(slot==='jacket')return equipmentArt(item,'jacket');
 const supply=E.CONSUMABLES.findIndex(c=>c.id===(item?.consumable||item?.id||t));
 if(E.CONSUMABLES[supply]?.team){
  const c=E.CONSUMABLES[supply];return logisticsArt({teamGuard:0,teamHeal:1,teamAttack:2,teamQi:3,teamClean:4}[c.id],c.name);
 }
 if(supply>=0)return '<span class="ex-street-item-icon supply845" role="img" aria-label="'+esc(E.CONSUMABLES[supply].name)+'" style="--sx:'+supply%6*20+'%;--sy:'+Math.floor(supply/6)*50+'%"></span>';
 let ix=slot==='weapon'?({sword:0,katana:1,daggers:2,rapier:3,claws:4,axe:6}[t]??0):(['med','stim','neut','ana'].includes(t)?12:['stab','batt','rage','serum','leech','vamp','crit'].includes(t)?14:15);return `<span class="ex-street-item-icon tier-${item?.tier??0}" style="--ix:${ix%4*100/3}%;--iy:${Math.floor(ix/4)*100/3}%"></span>`};
let bureauFolders=previewLevels?'daily':previewLeague?'league':false, wardrobeFilter='all', packSelected=0, shopSection=previewBags&&!previewStock?'bags':'shop', auctionIndex=-1, checkOpen=false;
const art=(tile,cls='',label='')=>`<div class="ex-art ${cls}" style="--sx:${tile%4*100/3}%;--sy:${Math.floor(tile/4)*100/3}%" role="img" aria-label="${esc(label||'Иллюстрация события')}"></div>`;
const sprite=(tile,cls='')=>V?`<canvas class="ex-look ${cls}" data-look="${V.skin({skin:tile})}" width="360" height="360" aria-label="Выбранный образ"></canvas>`:'';
const meter=(v,max,cls)=>`<span class="ex-meter ${cls}" role="meter" aria-label="${cls==='hp'?'Здоровье':'Ци'}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${v}"><i style="width:${Math.max(0,Math.min(100,v/max*100))}%"></i></span>`;
const face=h=>h&&V?.portrait?V.portrait(h):'';
function skillFields(h={}){return powerEditor(h);}
function readSkills(fd){
 const eff=fd.get('effect'),idx=E.EFFECTS.findIndex(row=>row[0]===eff);
 return [{name:fd.get('specialName'),eff,icon:E.ICONS[idx]},{name:fd.get('ultName'),icon:fd.get('ultIcon'),phrase:fd.get('phrase').trim().slice(0,100)},fd.get('flowName')];
}


function loadout(){const h=state.party[state.active];return `<section class="ex-panel"><span class="ex-kicker">ПОДГОТОВКА · ${state.preparationIndex+1} / ${state.registration.squad.length}</span><h2>Собирается ${esc(h.name)}</h2><p>Миссия: ${esc(state.registration.offer.title)}. Выберите экипировку, способность и расходники. ${state.preparationIndex===state.registration.squad.length-1?'После готовности начнётся миссия.':'Потом передайте устройство следующему игроку.'}</p>${button('Оружие, куртка и способности','gear')}${button('Собрать рюкзак','packs')}${button('Торговый квартал','shop')}<p>В рюкзаке ${E.packSize(h)}/${h.capacity} предметов.</p></section>${gearView()}`;}
const lookPoses={idle:'Стойка',attack:'Удар',hurt:'Урон',item:'Предмет',focus:'Медитация',guard:'Защита'};
function posePicker(){
 if(!V)return '';
 const buttons=Object.entries(lookPoses).map(([id,title])=>'<button type="button" class="ex-btn" data-ex="lookPose" data-value="'+id+'" aria-pressed="'+(id==='idle')+'">'+title+'</button>').join('');
 return '<div class="ex-pose-grid" role="group" aria-label="Просмотр поз">'+buttons+'</div>';
}
function selectedFace(item){
 const name=V.choices.find(x=>x.id===item.skin).name;
 return face(item)+'<span><small>На арене</small><strong>'+esc(name)+'</strong></span>';
}
function appearancePicker(id,portrait=0,compact=false){
 if(!V)return '<input type="hidden" name="faceId" value="'+id+'.0">';
 const selected=V.portraits.find(f=>f.skin===id&&f.portrait===portrait)??V.portraits[0];
 const cards=V.portraits.map((f,i)=>{
  const title=V.choices.find(s=>s.id===f.skin).name+' · портрет '+(i+1);
  return `<label title="${esc(title)}"><input type="radio" name="faceId" value="${f.key}" aria-label="${esc(title)}" ${selected===f?'checked':''}>${face(f)}</label>`;
 });
 return `<div class="ex-picker" ${compact?'style="display:block"':''}>
  <div class="ex-face-list">
   <h3>Выберите портрет <small>${cards.length}</small></h3>
   <div class="ex-face-grid" role="radiogroup" aria-label="Портрет Спектра">${cards.join('')}</div>
  </div>
  ${compact?'':`<div class="ex-look-card">
   <div class="ex-picked" aria-live="polite">${selectedFace(selected)}</div>
   <div id="ex-look-preview">${sprite(selected.skin,'ex-portrait')}</div>
   ${posePicker()}
  </div>`}
 </div>`;
}
function setup(){
 if(previewFaces)return '<section class="ex-panel"><header class="ex-header"><strong>Спектр 2 · примерка без сохранения</strong><a class="ex-lab-link" href="./?v=8.11">В игру</a></header><form>'+appearancePicker(25)+'</form></section>';
 const i=setupIndex,h=drafts[i]||{},skin=h.skin??V?.choices[i]?.id??(25+i);
 return `<section class="ex-panel"><span class="ex-kicker">${previewStory?'ПРОБА · БЕЗ СОХРАНЕНИЯ':'СОЗДАНИЕ ГЕРОЕВ'}　/　${setupCount>1?'Игрок '+(i+1)+' из '+setupCount:'Новый Спектр'}</span><form id="ex-setup">
 <label>Никнейм<input name="heroName" maxlength="24" autocomplete="off" placeholder="Введите никнейм" value="${esc(h.name||'')}" required></label>
 ${appearancePicker(skin,h.portrait,true)}${i?button('Назад','setupBack'):''}<button class="ex-btn primary">${i+1<setupCount?'Передать устройство игроку '+(i+2):'Войти в Бюро'}</button></form></section>`;}
const markIcon=n=>'<i aria-hidden="true" class="in-symbol" style="background-position:'+n%5*25+'% '+Math.floor(n/5)*100/3+'%"></i>';
function dossierIcon(h){
 const n=E.EFFECTS.findIndex(x=>x[0]===h.skill.eff);
 return h.signed&&n>=0?markIcon(n):rune(h.skill.icon);
}
const openingLines=[
 'Я доберусь до вершины!','Видите ту башню? С её крыши я когда-нибудь покажу вам свой кубок.','Обещал маме позвонить после первого боя. Лучше бы с хорошими новостями.',
 'Слышите? Это уже трибуны или у меня сердце так стучит?','Если встретимся в финале, никаких поддавков!','А я свой коронный приём даже во сне отрабатывал.',
 'Первую победу посвящаю тренеру. Он единственный в меня поверил.','Запомните этот день. Через год нас будет знать каждая лига.','Кто займёт первое место, тот и угощает всю компанию!','Всю дорогу хотел спросить… А как здесь записаться сразу на два турнира?'
];
const techniqueNames={
 ultName:['Нулевой горизонт','Затмение','Последняя сверхновая','Гром небес','Предел тишины','Судный час','Разлом спектра','Восход дракона'],
 phrase:['А теперь смотри внимательно!','Трибуны, громче!','До встречи на той стороне!','Запомни этот миг!','Моя очередь!','Ещё один шаг к вершине!','Слышишь гром?','Пора заканчивать!'],
 specialName:['Чёрная метка','Отзвук','Срыв печати','Тайный знак','Алый след','Скрытая грань'],
 flowName:['Второе дыхание','Пульс города','Прилив','Течение Ци','Попутный ветер','Быстрина']
};
function effectCard(id){
 const i=E.EFFECTS.findIndex(row=>row[0]===id),[,name]=E.EFFECTS[i];
 return markIcon(i)+'<span><b>'+esc(name)+'</b><small>'+esc(E.skillInfo(id))+'</small></span>';
}
function powerEditor(h={}){
 const chosen=E.EFFECTS.find(x=>x[0]===h.skill?.eff)?.[0]||E.EFFECTS[0][0];
 const field=(key,label,value,iconKey,icon)=>{
  const current=E.ICONS.includes(icon)?icon:E.ICONS[7];
  return `<div class="power-row"><label>${label}<input required maxlength="${key==='phrase'?100:40}" pattern=".*\\S.*" name="${key}" value="${esc(value||techniqueNames[key][0])}"></label>
   ${iconKey?`<details class="power-icons"><summary aria-label="Значок · ${label}">${rune(current)}</summary><div>${E.ICONS.map(v=>`<label><input type="radio" name="${iconKey}" value="${v}" ${v===current?'checked':''}><span>${rune(v)}</span></label>`).join('')}</div></details>`:''}</div>`;
 };
 return `<div class="power-fields">
 ${field('ultName','Коронный приём',h.ultimate?.name,'ultIcon',h.ultimate?.icon)}
 ${field('phrase','Боевая фраза',h.ultimate?.phrase)}
 ${field('flowName','Поток',h.impulseName,'flowIcon',h.flowIcon||'🌀')}
 ${field('specialName','Личная способность',h.skill?.name)}
 <details class="power-effects"><summary><span class="power-caption">Эффект способности</span><span class="effect-row">${effectCard(chosen)}</span></summary>
 <div role="radiogroup" aria-label="Эффекты">${E.EFFECTS.map(([id])=>`<label class="effect-row"><input type="radio" name="effect" value="${id}" ${id===chosen?'checked':''}>${effectCard(id)}</label>`).join('')}</div></details>
 ${button('Случайно','inRandom','','','power-random')}</div>`;
}
function updatePower(form){

 for(const key of ['ultIcon','flowIcon']){
  const input=form.querySelector('input[name="'+key+'"]:checked');
  input.closest('details').querySelector('summary').innerHTML=rune(input.value);
 }
 form.querySelector('.power-effects summary .effect-row').innerHTML=effectCard(form.elements.namedItem('effect').value);
}
function randomizePower(form){
 const roll=(key,values,exclude)=>{
  const field=form.elements.namedItem(key),options=values.filter(x=>x!==field.value&&x!==exclude);
  field.value=options[Math.floor(Math.random()*options.length)];
  return field.value;
 };
 for(const key of Object.keys(techniqueNames))roll(key,techniqueNames[key]);
 const ult=roll('ultIcon',E.ICONS);
 roll('flowIcon',E.ICONS,ult);
 roll('effect',E.EFFECTS.map(x=>x[0]));
 form.querySelectorAll('.power-fields details').forEach(el=>el.open=false);
 updatePower(form);
}
function inductionView(){
 const d=state.induction,h=state.party[d.index],step=d.step;
 const form=(title,body,label)=>`<form class="in-card" id="in-${step}"><span class="ex-kicker">БЮРО　/　${esc(h.name)}</span><h2>${title}</h2>${body}<button class="ex-btn primary">${label}</button></form>`;
 const option=(key,value,checked,content)=>`<label class="in-choice"><input type="radio" name="${key}" value="${esc(value)}" ${checked?'checked':''} required>${content}</label>`;
 const box=(title,info)=>`<span><b>${esc(title)}</b><small>${esc(info)}</small></span>`;
 if(step==='bus'||step==='arrival'){
 const bus=step==='bus',speaker=bus?state.party[d.speaker]:{art:d.agent};
 return `<section class="in-card story-card"><span class="ex-kicker">${bus?'В ПУТИ　/　'+(d.speaker+1)+' из '+state.party.length:'У ВХОДА'}</span>
 ${bus?'':'<h2>Автобус прибывает в Бюро Спектров.</h2>'}
 <div class="story-line">${face(speaker)}<div><b>${bus?esc(speaker.name):'Агент Бюро'}</b><p>${bus?openingLines[d.lines[d.speaker]]:'Добро пожаловать в Бюро, новички! Прошу за мной!'}</p></div></div>
 ${button(bus?'Далее':'Войти в Бюро','inNext','',false,'primary')}</section>`;
 }
 if(step==='kit')return form('Выдача снаряжения',
  '<h3>Оружие</h3>'+E.WEAPONS.map((w,i)=>option('weapon',w.id,!i,iconArt({slot:'weapon',type:w.id})+box(w.name,'Урон '+w.damage+' · крит '+w.crit+'% · '+w.desc))).join('')+
  '<h3>Серые куртки</h3>'+E.START_COATS.map(([name,,,info],i)=>option('coat',i,!i,iconArt({slot:'jacket',starter:i})+box(name,info))).join(''),'Получить комплект');
 if(step==='power')return form('Досье Спектра',powerEditor(),'Внести в протокол');
 if(step==='sign')return form('Заявка на турнир',`<p>${esc(h.name)} · Группа ${d.index+1}</p><p>4 бойца · полуфинал и финал до одной победы.</p><p>За победу — ранг D и 500 крипты.</p>`,'Подписать за '+esc(h.name));
 if(step==='cup')return `<section class="in-card"><span class="ex-kicker">ВСТУПИТЕЛЬНЫЙ ТУРНИР</span><h2>Кубок ваш!</h2>${state.party.map(p=>'<p>'+esc(p.name)+'　·　Ранг D　·　+500 крипты</p>').join('')}${button('Выбрать лигу','inLeagues','',false,'primary')}</section>`;
 if(step==='leagues')return `<section class="in-card"><h2>${state.party.length>1?'Общая лига партии':'Выберите лигу'}</h2>${E.REGIONS.map((r,i)=>button(`<i aria-hidden="true" style="--league:${i*25}%"></i>`+box(r.label+' · '+E.CITIES[r.label].name,r.league),'inRegion',r.label,false,'in-league')).join('')}</section>`;
 return '<div class="in-talk"></div>';
}
function inductionTalk(host){
 const d=state.induction,h=state.party[d.index],officers=E.WORLD.arbiters;
 const officer=id=>officers.find(x=>x.id===id);
 const [first,second,third]=d.knights.map(officer),captain=officer(d.captain);
 const greetings={
  Север:'Две победы. Чёткая работа. Благодарю за выбор Севера. Мои люди проводят вас до апартаментов. Сегодня отдыхайте.',
  Европа:'Примите мои поздравления с первым кубком! Спасибо, что оказали Конкорду честь своим выбором. Мои коллеги проводят вас до апартаментов.',
  Америка:'Вот это дебют! Поздравляю с победой. Спасибо, что выбрали Америку. Машина у входа, наши ребята проводят вас до апартаментов.',
  Корея:'Зал всё ещё аплодирует вам! Поздравляю с первым титулом и благодарю за выбор Кореи. За сценой вас встретят и проводят до апартаментов.',
  Азия:'Первая победа открывает долгий путь. Поздравляю и благодарю за доверие к нашей лиге. Мои ученики проводят вас до апартаментов.'
 };
 const scenes={
  welcome:[first,'Добро пожаловать в Бюро, '+h.name+'! Сегодня ты здесь новичок. К вечеру у тебя уже может быть первый кубок.','За снаряжением иди в соседний зал. Тебя ждёт рыцарь '+second.name+'.','quarter'],
  quarter:[second,'Оружейная в твоём распоряжении. Примерь куртку, сделай пару выпадов. Ничего не тянет в плечах?','kit'],
  clerk:[third,'Эй, '+h.name+'! Погоди. Твой первый бой уже в сетке, а у меня в досье пустая строка.','Как зовётся твой коронный приём? Хочу услышать это от тебя, пока трибуны не придумали ему своё имя.','power'],
  locker:[captain,'Слышишь гул за дверью, '+h.name+'? Они уже ждут. С тебя подпись, а с меня место в сетке.','sign'],
  master:[officers.find(o=>o.role==='Магистр'&&o.region===state.region),greetings[state.region],'room']
 };
 const [who,...text]=scenes[d.step],next=text.pop();
 window.SpectrDialogue.mount(host,[{name:who.role+' · '+who.name,officer:officers.indexOf(who)}],text.map(text=>({speaker:0,text})),()=>{
  if(next==='room')E.graduate(state);else d.step=next;
  save();render();
 });
}
function storyArt(step){
 const art={bus:'bus',arrival:'arrival',clerk:'hall'}[step];
 return art?'<img class="story-art" src="expedition/assets/v8/story/'+art+'.webp" alt="'+({bus:'Новички в автобусе',arrival:'Сад и остановка перед Бюро',hall:'Атриум Бюро'})[step]+'">':'';
}
function showInduction(){
 const step=state.induction.step;
 document.body.classList.add('expedition-open');root.hidden=false;root.className='in-start';
 root.innerHTML=`<div class="in-screen in-${step}">${button('⌂ Главное меню','mainMenu')}${notice?'<p role="alert">'+esc(notice)+'</p>':''}${storyArt(step)}${inductionView()}</div>`;
 const host=root.querySelector?.('.in-talk');
 if(host)inductionTalk(host);
 root.scrollTop=0;
}
function calendarLabel(w){const d=E.calendarDate(state,w);if(!d.week)return "Сезон "+d.season+" · межсезонье";while(d.week>44){d.week-=44;d.season++}return 'Сезон '+d.season+' · неделя '+d.week+(d.week<=10?' · межсезонье':'');}
function header(){if(!previewBracket&&!state.quest){const names={gm:'ГМ-режим',room:'Комната',shelf:'Трофейный стеллаж',fridge:'Холодильник',city:'Город',board:'Бюро',tournaments:'Турниры',gear:'Шкаф',world:'Карта мира',computer:'Остальное',shop:'Торговый квартал',ladder:'Рейтинг',prepare:'Запись на миссию',loadout:'Подготовка',housing:'Жильё',club:'Клуб',park:'Парк',bank:'Банк',casino:'Казино',cafe:'Ресторан',lore:'Архив',activity:'Результат'};return '<h1 class="ex-page-title">'+(names[state.view]||'Карьера')+'</h1>';}if(previewBracket)return '<header class="ex-header"><strong>Демо · без сохранения</strong><a class="ex-lab-link" href="./?v=8.11">В игру</a></header>';const title=state.quest?.tournamentMatch?'Турнирная арена':state.quest?'Операция Бюро':state.view==='city'?'Город':state.view==='room'?'Личная комната':({board:'Бюро',shop:'Центральный молл',housing:'Жильё',park:'Парк',bank:'Банк',casino:'Казино',gear:'Личный шкаф',computer:'Компьютер',cafe:'Ресторан',club:'Бойцовский клуб',tournaments:'Арена',lore:'Архив',prepare:'Запись',loadout:'Подготовка'})[state.view]||'Между миссиями';return `<header class="ex-header"><div><span class="ex-kicker">SPECTR / 2170</span><h1>${title}</h1>${state.testing?'<b>ТЕСТОВЫЙ РЕЖИМ</b>':''}</div><div class="ex-meta">${esc(state.induction?'Бюро':state.region)}<br><span>${calendarLabel(state.week||state.day)} · Перебросы ${state.stones} · Кубки ${state.cups.length}/5</span></div><div class="ex-header-actions">${!state.quest?button('⌂ Комната','room')+button('◇ Город'+(state.party[state.active].location!=='city'&&E.homeTier(state)<2&&state.weekPhase==='actions'?' · 1 действие':''),'city'):''}${state.weekPhase==='preparation'?button('К подготовке','loadout'):state.sandbox?button('Завершить сцену','gmExit'):state.quest&&!state.quest.tournamentMatch?button('Эвакуация','abandonPrompt'):''}</div></header>`;}
function party(){const q=state.quest;if(!q){
 const h=state.party[state.active],c=E.careerInfo(h),match=E.upcomingMatch(state),date=calendarLabel(state.week);
 return `<section class="ex-player-panel"><div class="ex-player-main"><button class="ex-player-avatar" type="button" data-ex="profile" aria-label="Профиль">${face(h)||esc(h.name.slice(0,1))}</button><div class="ex-player-id"><label class="ex-player-label"><select aria-label="Выбрать персонажа" id="ex-player" ${state.weekPhase==='preparation'||introActive()?'disabled':''}>${state.party.map((h,i)=>`<option value="${i}" ${i===state.active?'selected':''}>${esc(h.name)}</option>`).join('')}</select></label><div class="ex-player-rating"><b class="ex-rank-badge" data-rank="${c.rank}">Ранг ${c.rank}</b><strong>${(h.rating||0).toLocaleString('ru-RU')}</strong></div></div><div class="ex-player-wallet"><strong>${h.coins.toLocaleString('ru-RU')}</strong><small>Крипта</small></div></div><button type="button" class="ex-player-weapon" data-ex="gear" aria-label="Оружие · открыть шкаф">${weaponTag(h.weapon)}<small>›</small></button><div class="ex-player-power"><span>${c.status}${c.strength===70?' · турнирный предел':''}</span><b>Сила ${c.strength}/100${h.satiety?` · Сытость +${h.satiety}`:""}</b></div><div class="ex-strength-track"><i style="width:${c.strength}%"></i>${E.STRENGTH_STATUSES.slice(1).map(x=>`<em style="left:${x.min}%" title="${x.name}"></em>`).join('')}</div><div class="ex-player-week"><span>${date}</span><span class="ex-action-dots">${Array.from({length:E.actionLimit(state,h)},(_,i)=>`<i class="${i<h.actions?'on':''}"></i>`).join('')} <b>${h.actions}/${E.actionLimit(state,h)} действия</b></span></div>${match?`<button type="button" class="ex-next-match" data-ex="${match.ready?'tournamentMatch':'calendar'}" data-value="${match.ready?match.tid+'|'+match.mid:''}"><span><small>Ближайший матч</small><b>${esc(match.name)}${match.opponent?' · '+esc(match.opponent):''}</b></span><span>${calendarLabel(match.week)} ›</span></button>`:''}${h.coins<0?'<small class="ex-debt">Долг · урон −40%</small>':''}</section>`;
 }return `<nav class="ex-party" aria-label="Участники миссии">${state.party.map((h,i)=>{if(q.squad&&!q.squad.includes(i))return "";const st=E.stats(h);return `<button class="ex-member ${state.active===i?'active':''} ${h.hp<=0?'down':''}" data-ex="select" data-value="${i}" ${q&&q.stage==='battle'&&(playback||q.turn!=='party'||h.hp<=0||q.acted.includes(i)||!q.squad?.includes(i)&&!!q.squad)?'disabled':''}><b>${face(h)}${esc(h.name)}</b><span>${h.hp}/${st.hp} HP · ${h.qi} Ци</span>${meter(h.hp,st.hp,'hp')}<small>${q?(q.squad&&!q.squad.includes(i)?'На базе':h.hp<=0?'Выведен из боя':h.stun?'Оглушение':q.acted?.includes(i)?'Ход сделан':E.STANCES[h.stance].name):`${h.actions}/${E.actionLimit(state,h)} действия · ${h.coins} крипты · ★${h.fame}`}</small></button>`;}).join('')}</nav>`;}
function roomScene(){return `<svg class="ex-location-art" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="room-wall" x2="0" y2="1"><stop stop-color="#314c61"/><stop offset="1" stop-color="#152b3c"/></linearGradient><linearGradient id="window-sky" x2="0" y2="1"><stop stop-color="#93deef"/><stop offset="1" stop-color="#f9e8b6"/></linearGradient><pattern id="floor-lines" width="90" height="42" patternUnits="userSpaceOnUse"><path d="M0 42H90V0" fill="none" stroke="#8eaaac" stroke-opacity=".12"/></pattern></defs><rect width="1000" height="620" fill="#182c3a"/><path d="M0 0H1000V430H0Z" fill="url(#room-wall)"/><path d="M0 430H1000V620H0Z" fill="#354c56"/><path d="M0 430H1000V620H0Z" fill="url(#floor-lines)"/><path d="M0 430H1000" stroke="#77a0aa" stroke-width="5"/><rect x="350" y="60" width="330" height="255" rx="8" fill="#122c3a" stroke="#7197a2" stroke-width="8"/><rect x="365" y="75" width="300" height="225" fill="url(#window-sky)"/><circle cx="602" cy="116" r="29" fill="#fff2bd"/><g fill="#789eac"><path d="M365 300V218H393V177H416V239H449V148H478V226H504V184H524V250H551V166H580V201H614V235H665V300Z"/></g><g fill="#b1c9cb"><path d="M365 300V260H410V229H432V269H480V248H512V282H566V244H603V272H665V300Z"/></g><path d="M515 75V300M365 185H665" stroke="#244657" stroke-width="8"/><path d="M350 60H325V330L355 298M680 60H705V330L675 298" fill="#617b88"/>
<ellipse cx="500" cy="527" rx="255" ry="70" fill="#172e3b" opacity=".8"/><rect x="324" y="467" width="370" height="100" rx="40" fill="#657a7a"/><path d="M350 485H667M350 504H667M350 523H667M350 542H667" stroke="#829693" stroke-width="2"/>
<rect x="66" y="126" width="172" height="314" rx="5" fill="#203545" stroke="#74949e" stroke-width="4"/><rect x="77" y="137" width="71" height="294" fill="#385360"/><rect x="155" y="137" width="71" height="294" fill="#304a58"/><path d="M139 263V310M164 263V310" stroke="#e9c779" stroke-width="4"/><path d="M67 445H237" stroke="#0d202f" stroke-width="10"/>
<rect x="364" y="338" width="276" height="92" rx="20" fill="#50808a"/><rect x="355" y="382" width="295" height="66" rx="15" fill="#3e6574"/><rect x="365" y="376" width="28" height="67" rx="12" fill="#66939a"/><rect x="614" y="376" width="27" height="67" rx="12" fill="#66939a"/><rect x="410" y="354" width="59" height="48" rx="9" fill="#d5ba77" transform="rotate(-10 410 354)"/><rect x="541" y="352" width="61" height="47" rx="10" fill="#82a69f" transform="rotate(8 541 352)"/>
<path d="M730 362H954L966 385H718Z" fill="#beaa82"/><path d="M736 385V464M942 385V464" stroke="#152b3a" stroke-width="10"/><rect x="783" y="260" width="124" height="88" rx="8" fill="#0b1c2a" stroke="#537e90" stroke-width="5"/><rect x="793" y="271" width="104" height="66" fill="#193e50"/><path d="M835 276L855 304L835 331L815 304Z" fill="#72e8d0"/><path d="M845 349V365" stroke="#91afb6" stroke-width="7"/><rect x="803" y="366" width="91" height="7" rx="3" fill="#244658"/><path d="M748 360V313L777 286" stroke="#b8c5bb" stroke-width="5" fill="none"/><path d="M764 286H794L785 302H771Z" fill="#edd190"/><rect x="918" y="338" width="17" height="25" rx="3" fill="#e2d5b9"/>
<path d="M285 359V402" stroke="#6e8d61" stroke-width="7"/><ellipse cx="285" cy="354" rx="28" ry="45" fill="#669878"/><ellipse cx="266" cy="368" rx="19" ry="32" fill="#7bab86"/><path d="M260 400H311L301 442H270Z" fill="#b89b79"/><path d="M755 478H881L889 551H744Z" fill="#183f4e" stroke="#4d8793" stroke-width="3"/><circle cx="805" cy="510" r="20" fill="none" stroke="#79c9c4" stroke-width="3"/>
<path d="M72 40H230" stroke="#dbba7e" stroke-width="3"/><text x="72" y="64" fill="#92acb5" font-size="14" letter-spacing="5">SPECTR / RESIDENCE</text></svg>`;}
function cityScene(){const buildings=[[95,80,150,85],[283,63,118,92],[455,80,143,70],[698,68,92,80],[831,96,118,95],[71,246,139,92],[263,230,141,100],[456,231,123,100],[690,252,95,100],[835,270,115,90],[80,440,133,91],[269,445,126,82],[459,442,134,91],[685,440,103,103],[836,455,110,87]];return `<svg class="ex-location-art" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="city-ground" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#c2dad8" stroke-opacity=".12"/></pattern></defs><rect width="1000" height="620" fill="#4d6c6d"/><rect width="1000" height="620" fill="url(#city-ground)"/><path d="M624 0C601 190 673 260 630 390S609 550 649 620" fill="none" stroke="#365f77" stroke-width="72"/><path d="M624 0C601 190 673 260 630 390S609 550 649 620" fill="none" stroke="#71b5c5" stroke-width="48"/><path d="M0 194H1000M0 389H1000M238 0V620M425 0V620M812 0V620" stroke="#2c4653" stroke-width="34"/><path d="M0 194H1000M0 389H1000M238 0V620M425 0V620M812 0V620" stroke="#9caeaa" stroke-width="2" stroke-dasharray="12 12"/><path d="M585 177H678M589 406H680" stroke="#d5c9a5" stroke-width="5"/>${buildings.map(([x,y,w,h],i)=>`<g><rect x="${x+10}" y="${y+13}" width="${w}" height="${h}" rx="6" fill="#193441" opacity=".5"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${['#a8b8b2','#718e91','#c2b79d','#869aa1'][i%4]}" stroke="#d0d5c0" stroke-width="2"/><rect x="${x+12}" y="${y+12}" width="${w-24}" height="${h-24}" rx="3" fill="${i%3?'#547583':'#6d8d85'}"/><path d="M${x+20} ${y+20}H${x+w-20}M${x+20} ${y+30}H${x+w-20}" stroke="#b5c9bd" stroke-width="3" opacity=".5"/></g>`).join('')}<rect x="470" y="239" width="95" height="75" rx="8" fill="#d9dbc4"/><path d="M517 248L538 277L517 305L496 277Z" fill="#68dbc9" stroke="#f2f5d6" stroke-width="3"/><ellipse cx="892" cy="137" rx="49" ry="33" fill="#d6cba8"/><ellipse cx="892" cy="137" rx="36" ry="22" fill="#456d7d"/><ellipse cx="892" cy="137" rx="25" ry="13" fill="#83b6ba"/>${Array.from({length:20},(_,i)=>{const x=[43,185,304,555,731,966][i%6],y=38+Math.floor(i/6)*175;return `<circle cx="${x+4}" cy="${y+5}" r="16" fill="#294f46"/><circle cx="${x}" cy="${y}" r="14" fill="#7a9c74"/><circle cx="${x-4}" cy="${y-4}" r="8" fill="#9ab38b"/>`;}).join('')}<path d="M66 581H158" stroke="#e0cf9a" stroke-width="3"/><text x="66" y="604" fill="#e3e1c4" font-size="13" letter-spacing="3">CITY / 2170</text><path d="M947 580V542L937 557M947 542L957 557" fill="none" stroke="#e2e4cf" stroke-width="3"/><text x="941" y="601" fill="#e2e4cf" font-size="12">N</text></svg>`;}
function placePin(label,sub,action,x,y,icon){return `<button type="button" class="ex-place-pin" style="--pin-x:${x}%;--pin-y:${y}%" data-ex="${action}" data-value=""><span class="ex-pin-icon" aria-hidden="true">${icon}</span>${costsAction(action)?clock:""}<span><b>${label}</b><small>${sub}</small></span></button>`;}

function venue(kind){const cafe=kind==='cafe';return `<section class="ex-panel ex-venue"><span class="ex-kicker">${esc(E.CITIES[state.region].name)} · ${cafe?'РЕСТОРАН':'БОЙЦОВСКИЙ КЛУБ'}</span><h2>${cafe?'Столик у окна':'Бойцовский клуб'}</h2>${streetArt(cafe?'cafe':'club')}<p>${cafe?'За окном город готовится к вечерним матчам. Можно сделать перерыв или открыть свежий выпуск газеты.':'Здесь отрабатывают приёмы между миссиями. На табло — расписание ближайших турниров.'}</p><p>Сейчас здесь ${esc(state.party[state.active].name)}. Действия и награды принадлежат этому герою.</p>${button(cafe?'Отдохнуть · 1 действие':'Тренироваться · 1 действие','activityPrompt',cafe?'rest':'train',state.party[state.active].actions<1,'primary')}${button(cafe?'Открыть газету':'Турнирный календарь',cafe?'computer':'tournaments')}${button('В город','city')}</section>`;}

function shelf(){
 const h=state.party[state.active],r=E.trophyRecord(state),c=E.careerInfo(h);
 const metrics=[['Матчи',r.played],['Победы',r.wins],['Поражения',r.losses],['Доля побед',r.played?Math.round(r.wins*100/r.played)+'%':'—'],['Лестница · победы',r.ladderWins+' / '+r.ladder],['Турниры · титулы',r.titles+' / '+r.events]];
 const cards=r.awards.map(x=>`<details class="medal63 place${x.place}"><summary>${x.place===1&&beltImage(x.kind)||bureauIcon(x.kind==='local'?0:x.team?5:1)}<small>${x.place} место</small><b>${esc(x.name)}</b><span>${x.week?calendarLabel(x.week):'Архив'}</span></summary><p>${x.team?esc(x.team)+' · ':''}${x.gift&&x.gift!=='—'?esc(x.gift):'Призовое место'}</p></details>`).join('');
 return `<section class="ex-panel shelf63">${button('‹ В комнату','room')}
 <header>${face(h)}<div><small>${esc(c.status)} · ранг ${c.rank}</small><h2>${esc(h.name)}</h2>Рейтинг ${h.rating||0} · Сила ${c.strength}</div></header>
 <div class="metrics63">${metrics.map(([k,n])=>`<div><b>${n}</b><small>${k}</small></div>`).join('')}</div>
 <h3>Личные награды · ${r.awards.length}</h3>
 ${cards?'<div class="rack63">'+cards+'</div>':'<div class="empty63">'+bureauIcon(8)+'<p>Займи одно из первых трёх мест на турнире, чтобы поставить сюда первую награду.</p></div>'}
 ${state.cups?.length?'<h3>Кубки отряда</h3><div class="rack63">'+state.cups.map(x=>'<article class="medal63">'+bureauIcon(4)+'<b>'+esc(x)+'</b></article>').join('')+'</div>':''}
 </section>`;
}
function room(){const h=state.party[state.active],reg=state.registration;return `${contractCard(h)}<section class="ex-location">${roomArt(E.homeTier(state))}<div class="ex-location-heading"><h2>${esc(E.HOUSING.find(x=>x.tier===E.homeTier(state))?.name||'Комната в пригороде')}</h2></div></section><div class="ex-street-tiles">${streetTile('wardrobe','Шкаф','Оружие, куртки, предметы','gear')}${streetTile('fridge','Холодильник','Запасы еды','fridge')}${streetTile('cabinet','Трофейный стеллаж','Награды и статистика','shelf')}${streetTile('computer','Остальное','Компьютер и почта','computer')}${streetTile('bag','Сумка','Предметы для миссий','packs')}${button('Отдохнуть','restPrompt')}${button('В город','city')}</div>${reg?`<section class="ex-panel"><h3>Запись на миссию</h3><p>${esc(reg.offer.title)} · ${E.RANKS[reg.offer.rank].id}</p>${button('Изменить','missionBoard')}${button('Отменить','cancelEnrollment')}</section>`:''}<details class="ex-panel"><summary>Настройки и тестирование</summary>${auctionSetting()}${button('Новая игра','resetPrompt')}${button('Тестирование миссий','testPrompt')}${state.testBackup?button('Вернуть сохранение до теста','restoreTest'):''}</details>`;}
function meals(where){
 const h=state.party[state.active],cafe=where==='cafe',stock=where==='fridge',cols=cafe?5:3;
 const cards=E.FOODS.filter(f=>f.cafe===cafe).map(f=>{
 const batches=(h.fridge||[]).filter(b=>b.id===f.id);
 if(stock&&!batches.length)return '';
 const remaining=batches.map(b=>b.count+' шт. · '+(b.expires-state.week===1?'до конца недели':'ещё 2 недели')).join('<br>');
 const label=stock?'Съесть':(cafe?'Заказать':'Купить')+' · '+f.price;
 return `<article class="meal"><i style="background-image:url(expedition/assets/v8/story/${cafe?'dishes':'snacks'}.webp);background-size:${cols*100}% 200%;background-position:${100*(f.tile%cols)/(cols-1)}% ${Math.floor(f.tile/cols)*100}%"></i><b>${f.name}</b><strong>Сытость +${f.value}</strong>${stock?'<small>'+remaining+'</small>':''}${button(label,stock?'foodSelect':cafe?'foodBuy':'foodStockBuy',f.id,!stock&&E.availableCoins(h)<f.price)}</article>`;
 }).join('');
 return `<section class="ex-panel"><span class="ex-kicker">${esc(h.name)}　/　Сытость +${h.satiety||0}</span><h2>${cafe?'Меню ресторана':stock?'Холодильник':'Продукты'}</h2><p>${cafe?'Заказ подают сразу. Действие не требуется.':stock?'Сначала расходуются самые ранние покупки.':'Покупка сразу попадёт в холодильник и хранится две недели.'} До начала следующей недели действует только самый высокий бонус.</p><div class="meals">${cards||'<p>Здесь пока пусто. Продукты можно купить в торговом квартале.</p>'}</div>${cafe?button('В город','city'):stock?button('В торговый квартал','shop')+button('В комнату','room'):''}</section>`;
}
function fridge(){return streetArt('fridge','Холодильник')+meals('fridge');}

function careerMeter(h){const c=E.careerInfo(h);return `<div class="ex-career-meter"><div><b>Ранг ${c.rank} · ${h.rating} рейтинга</b><span>Сила ${c.strength}/100${h.satiety?` · Сытость +${h.satiety}`:""}</span></div><div class="ex-strength-status" data-status="${c.statusId}"><b>${c.status}</b><small>${c.nextStatus?'До статуса «'+c.nextStatus+'»: '+Math.max(0,c.cap-c.strength):c.strength===100?'Потенциал раскрыт':'Турнирный предел достигнут'}</small></div><div class="ex-strength-track"><i style="width:${c.strength}%"></i>${E.STRENGTH_STATUSES.slice(1).map(x=>`<em style="left:${x.min}%" title="${x.name}"></em>`).join('')}</div><small>${c.strength>=100?'Рост силы завершён':c.strength>=c.tournamentCap?'Сила растёт только в миссиях A–S':c.strength>=c.dailyCap?'Сила растёт в еженедельных турнирах и доступных миссиях':'Сила растёт в турнирах и миссиях'}${c.next?' · следующий ранг: '+c.next+' рейтинга':''}</small></div>`;}
let ladderPage=0;
function ladder(){
 const h=state.party[state.active],l=E.ladderView(state,state.ladderRank,ladderPage),rank=l.filter,enemy=l.opponent;
 const fmt=n=>n.toLocaleString('ru-RU'),result=state.ladderResult;
 const tab=(id,title)=>`<button type="button" data-ex="ladderRank" data-value="${id}" aria-pressed="${rank===id}">${title}</button>`;
 const entries=l.entries;
 const row=x=>`<tr><td>${fmt(x.place)}</td><td><div>${V.rankBadge(x.rank)}<span><b>${esc(x.name)}</b><small>${esc(x.region)}</small></span></div></td><td>${fmt(x.rating)}</td><td>${x.strength}</td></tr>`;
 const band=E.CAREER_LEVELS.findIndex(x=>x.id===rank),next=E.CAREER_LEVELS[band+1];
 return `<section class="ex-panel ladder857">
 <span class="ex-kicker">БЮРО · ВСЕ РЕГИОНЫ</span><h2>Мировая лестница</h2><p>${(h.calibration||0)<10?'Калибровка · '+(h.calibration||0)+'/10 · победа +150 · поражение −50 · максимум 1500':'Калибровка завершена · 10/10'}</p>
 <div class="lr-tabs">${tab('world','Все')}${E.CAREER_LEVELS.map(r=>tab(r.id,r.id)).join('')}</div>
 <div class="lr-summary"><b>${band<0?'Все ранги':'Ранг '+rank+' · '+E.CAREER_LEVELS[band].rating+(next?'–'+(next.rating-1):'+')}</b><span>Бойцов · ${fmt(l.rankTotal)}</span></div>
 <div class="lr-jump">${button('Лидеры','ladderPage',0,l.current===0)}${button('Рядом со мной','ladderNear')}</div>
 ${entries.length?`<table aria-label="Рейтинг соперников"><thead><tr><th>№</th><th>Спектр</th><th>Рейтинг</th><th>Сила</th></tr></thead><tbody>${entries.map(row).join('')}</tbody></table>`:'<p>На этой странице нет других бойцов.</p>'}
 ${l.pages>1?`<div class="lr-pages">${button('‹ Назад','ladderPage',l.current-1,l.current===0)}<span>${l.current+1} / ${l.pages}</span>${button('Далее ›','ladderPage',l.current+1,l.current+1===l.pages)}</div>`:''}
 <article class="lr-self"><div>${face(h)}<span><small>ВАША ПОЗИЦИЯ · ${l.own.rank}</small><b>${esc(h.name)}</b></span>${V.rankBadge(l.own.rank)}</div>
 <dl>${[['В мире','#'+fmt(l.worldPlace)],['В ранге '+l.own.rank,'#'+fmt(l.ownPlace)],['Рейтинг',fmt(l.own.rating)],['Сила',l.own.strength]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 ${result?`<p>${result.won?'Победа':'Поражение'} · ${esc(result.name)} · ${result.delta>=0?'+':''}${result.delta} рейтинга</p>`:''}</article>
 ${enemy?`<div class="lr-rival">${V.rankBadge(enemy.rank)}<span><small>Следующий соперник · ${esc(enemy.region)}</small><b>${esc(enemy.name)}</b></span><span><small>Рейтинг</small><b>${fmt(enemy.rating)}</b></span></div>`:'<p>В вашем ранге пока нет соперников.</p>'}
 ${button('Рейтинговый бой · 1 действие','ladderFight','',h.actions<1||state.weekPhase!=='actions'||!enemy,'primary')}
 ${button('Назад в Бюро','bureauHome')}</section>`;
}
let leagueRegion='',leaguePage='overview';
const leagueCodes={'Америка':'usl','Европа':'eut','Корея':'krt','Север':'rut','Азия':'cnt'};
// Legacy bracket generators use local season state, never the classic save.
const GL=['A','B','C','D'], WC_SW_ROUNDS=5, WF_BLOCKS=['G1','G1','G2','G2','QF','SF','F'];
const lgRating=(L,i)=>L.teams[i].power, wcRating=lgRating;
function rrRounds(ids) {   // круговая система: список туров, в туре — пары
  ids = ids.slice(); const n = ids.length, R = [];
  for (let k = 0; k < n - 1; k++) {
    const rd = []; for (let i = 0; i < n / 2; i++) rd.push(k % 2 ? [ids[n - 1 - i], ids[i]] : [ids[i], ids[n - 1 - i]]);
    R.push(rd); ids.splice(1, 0, ids.pop());
  }
  return R;
}
const lgGroupTable = (L, g) => lgTable(L).filter(x => L.groups[g].includes(x.i));
function lgNextRU(L) {   // Северная лига: 1-е место — в полуфинал, места 2–6 играют плей-ин Bo3, из группы выходит один
  const st = (k, g) => lgStage(L, k).filter(m => m.grp === g), W = m => m.w;
  const add = (k, g, a, b, label) => Object.assign(lgAdd(L, k, a, b, 3, label), { grp: g });
  const G2 = [0, 1];
  if (L.phase === 'RR') {
    L.gt = G2.map(g => lgGroupTable(L, g).map(x => x.i)); L.gtop = L.gt.map(t => t[0]); L.top = L.gtop.slice();
    L.phase = 'RPA'; return G2.map(g => add('RPA', g, L.gt[g][4], L.gt[g][5], `Группа ${GL[g]} · 5-е против 6-го`));
  }
  if (L.phase === 'RPA') { L.phase = 'RPB'; return [].concat(...G2.map(g => [add('RPB', g, L.gt[g][2], L.gt[g][3], `Группа ${GL[g]} · 3-е против 4-го`), add('RPB', g, L.gt[g][1], W(st('RPA', g)[0]), `Группа ${GL[g]} · 2-е против победителя 5–6`)])); }
  if (L.phase === 'RPB') { L.phase = 'RPC'; return G2.map(g => { const [x, y] = st('RPB', g); return add('RPC', g, W(y), W(x), `Группа ${GL[g]} · финал плей-ина`); }); }
  if (L.phase === 'RPC') { const pi = G2.map(g => W(st('RPC', g)[0])); L.phase = 'SF'; return [lgAdd(L, 'SF', L.gtop[0], pi[1], 5, '1-е группы A против плей-ина B'), lgAdd(L, 'SF', L.gtop[1], pi[0], 5, '1-е группы B против плей-ина A')]; }
  return null;
}
function lgNextEU(L) {   // стадии после групп в лиге Европы
  if (L.fmt === 'ru20') return lgNextRU(L);
  const st = (k, g) => lgStage(L, k).filter(m => m.grp === g), W = m => m.w, Lo = m => m.w === m.a ? m.b : m.a;
  const add = (k, g, a, b, bo, label) => Object.assign(lgAdd(L, k, a, b, bo, label), { grp: g });
  const G4 = [0, 1, 2, 3];
  if (L.phase === 'RR') {
    const T = G4.map(g => lgGroupTable(L, g).map(x => x.i));
    L.gtop = T.map(t => t[0]); L.top = L.gtop.slice();
    L.phase = 'EPA';
    return [].concat(...G4.map(g => [add('EPA', g, T[g][1], T[g][4], 3, `Группа ${GL[g]} · 2-е против 5-го`), add('EPA', g, T[g][2], T[g][3], 3, `Группа ${GL[g]} · 3-е против 4-го`)]));
  }
  if (L.phase === 'EPA') {
    L.phase = 'EPB';
    return [].concat(...G4.map(g => { const [x, y] = st('EPA', g); return [add('EPB', g, W(x), W(y), 3, `Группа ${GL[g]} · верхняя сетка`), add('EPB', g, Lo(x), Lo(y), 3, `Группа ${GL[g]} · нижняя сетка`)]; }));
  }
  if (L.phase === 'EPB') {
    L.phase = 'EPC';
    return G4.map(g => { const [u, l] = st('EPB', g); return add('EPC', g, Lo(u), W(l), 3, `Группа ${GL[g]} · финал нижней сетки`); });
  }
  if (L.phase === 'EPC') {
    L.phase = 'EPD';
    return G4.map(g => { const u = st('EPB', g)[0], l = st('EPC', g)[0]; return add('EPD', g, W(u), W(l), 3, `Группа ${GL[g]} · финал плей-ина`); });
  }
  if (L.phase === 'EPD') {
    const pi = G4.map(g => W(st('EPD', g)[0]));
    L.phase = 'QF';
    return [[0, 1], [1, 0], [2, 3], [3, 2]].map(([a, b]) => lgAdd(L, 'QF', L.gtop[a], pi[b], 5, `1-е группы ${GL[a]} против плей-ина ${GL[b]}`));
  }
  if (L.phase === 'QF') { const w = lgStage(L, 'QF').map(W); L.phase = 'SF'; return [lgAdd(L, 'SF', w[0], w[1], 5), lgAdd(L, 'SF', w[2], w[3], 5)]; }
  return null;
}
function lgTable(L) {
  const t = L.teams.map((T, i) => ({ i, pts: 0, w: 0, d: 0, l: 0, gw: 0, gl: 0, pl: 0 }));
  for (const m of L.M) {
    if (m.st !== 'RR' || !m.done) continue;
    const wa = m.g.filter(x => x === m.a).length, wb = m.g.length - wa, A = t[m.a], B = t[m.b];
    A.pl++; B.pl++; A.gw += wa; A.gl += wb; B.gw += wb; B.gl += wa;
    if (m.w === null) { A.d++; B.d++; A.pts++; B.pts++; } else { const W = t[m.w], Ls = t[m.w === m.a ? m.b : m.a]; W.w++; Ls.l++; W.pts += 3; }
  }
  return t.sort((x, y) => y.pts - x.pts || (y.gw - y.gl) - (x.gw - x.gl) || lgRating(L, y.i) - lgRating(L, x.i));
}
const lgStage = (L, st) => L.M.filter(m => m.st === st);
const lgAdd = (L, st, a, b, bo, label) => { const m = { st, a, b, bo, g: [], done: false, w: null, wk: L.week, label: label || '' }; L.M.push(m); return m; };
function lgNextRound(L) {   // создать следующий «матч лиги» (тур или стадию плей-офф); null — сезон закончен

  if (L.wc) return wcNext(L);
  if (L.wf) return wfNext(L);
  const win = st => lgStage(L, st).map(m => m.w);
  if ((L.fmt === 'eu40' || L.fmt === 'ru20') && L.phase !== 'SF' && L.phase !== 'F' && !(L.phase === 'RR' && L.ri < L.sched.length)) return lgNextEU(L);
  if (L.phase === 'RR') {
    if (L.ri < L.sched.length) { const rd = L.sched[L.ri++]; return rd.map(([a, b]) => lgAdd(L, 'RR', a, b, L.rrBo || 2, 'Тур ' + L.ri)); }
    const t = lgTable(L).map(x => x.i); L.top = t.slice(0, 2); L.final10 = t;
    if (L.fmt === 'kr12') { L.phase = 'KP'; return [lgAdd(L, 'KP', t[2], t[5], 3, '3-е против 6-го'), lgAdd(L, 'KP', t[3], t[4], 3, '4-е против 5-го')]; }
    L.phase = 'PI1'; return [[2, 9], [3, 8], [4, 7], [5, 6]].map(([x, y]) => lgAdd(L, 'PI1', t[x], t[y], 3, `${x + 1}-е против ${y + 1}-го`));
  }
  if (L.phase === 'KP') {   // 1-е место играет с худшим по таблице победителем плей-ина
    const ord = L.final10, w = lgStage(L, 'KP').map(m => m.w).sort((a, b) => ord.indexOf(a) - ord.indexOf(b));
    L.phase = 'SF'; return [lgAdd(L, 'SF', L.top[0], w[1], 5), lgAdd(L, 'SF', L.top[1], w[0], 5)];
  }
  if (L.phase === 'PI1') { const w = win('PI1'); L.phase = 'PI2'; return [lgAdd(L, 'PI2', w[0], w[3], 3), lgAdd(L, 'PI2', w[1], w[2], 3)]; }
  if (L.phase === 'PI2') { const w = win('PI2'); L.phase = 'SF'; return [lgAdd(L, 'SF', L.top[0], w[1], 5), lgAdd(L, 'SF', L.top[1], w[0], 5)]; }
  if (L.phase === 'SF') { const w = win('SF'); L.phase = 'F'; return [lgAdd(L, 'F', w[0], w[1], 5)]; }
  if (L.phase === 'F') { L.phase='done'; return null; }
  return null;
}
function wcSwissTable(L) {
  const t = L.sw.map(i => ({ i, w: 0, l: 0, opp: [] }));
  for (const m of L.M) if (m.st[0] === 'W' && m.done) {
    const A = t.find(x => x.i === m.a), B = t.find(x => x.i === m.b);
    if (A) A.opp.push(m.b); if (B) B.opp.push(m.a);
    const W = t.find(x => x.i === m.w), Lo = t.find(x => x.i === (m.w === m.a ? m.b : m.a)); if (W) W.w++; if (Lo) Lo.l++;
  }
  t.forEach(x => { x.w += (L.bye || {})[x.i] || 0; });
  const wins = i => (t.find(x => x.i === i) || { w: 0 }).w;
  t.forEach(x => { x.bh = x.opp.reduce((a, o) => a + wins(o), 0); });
  return t.sort((a, b) => b.w - a.w || b.bh - a.bh || wcRating(L, b.i) - wcRating(L, a.i));
}
function wcNext(L) {
  const W = m => m.w;
  if (L.phase === 'K1' || L.phase === 'K2') {   // этап 1, часть 1: отбор Bo3 — 100 → 50 → 25
    const st = L.phase, ent = st === 'K1' ? L.ko : lgStage(L, 'K1').map(W);
    const o = ent.slice().sort((a, b) => wcRating(L, b) - wcRating(L, a)), out = [];
    for (let k = 0; k < Math.floor(o.length / 2); k++) out.push(lgAdd(L, st, o[k], o[o.length - 1 - k], 3, 'Этап 1 · отбор'));
    L.phase = st === 'K1' ? 'K2' : 'KD'; return out;
  }
  if (L.phase === 'KD') { L.sw = lgStage(L, 'K2').map(W); L.phase = 'W'; }   // этап 1, часть 2: швейцарка для 25
  if (L.phase === 'W' && L.wsr < WC_SW_ROUNDS && L.sw.length > 1) {   // раунд швейцарки
    const t = wcSwissTable(L), free = t.map(x => x.i), out = [];
    L.wsr++;
    if (free.length % 2) { const b = free.pop(); L.bye = L.bye || {}; L.bye[b] = (L.bye[b] || 0) + 1; }   // нечётное число — последний в таблице отдыхает с победой
    while (free.length > 1) {
      const a = free.shift(), played = t.find(x => x.i === a).opp;
      let k = free.findIndex(b => !played.includes(b)); if (k < 0) k = 0;
      const b = free.splice(k, 1)[0];
      out.push(lgAdd(L, 'W' + L.wsr, a, b, 1, 'Этап 1 · швейцарская система'));
    }
    return out;
  }
  if (L.phase === 'W') {   // этап 2: сетка до степени двойки, посев по рейтингу (1-й и 2-й встречаются только в финале)
    let B = 1; while (B < L.n2 + 1) B *= 2;
    const need = Math.max(0, B - L.n2), q = wcSwissTable(L).slice(0, need).map(x => x.i);
    const seeds = [...Array(L.n2).keys()].concat(q).sort((a, b) => wcRating(L, b) - wcRating(L, a));
    let ord = [0, 1]; while (ord.length < B) ord = [].concat(...ord.map(x => [x, 2 * ord.length - 1 - x]));
    L.slots = ord.map(k => seeds[k] != null ? seeds[k] : null);
    L.phase = 'B';
  } else if (L.pairs) {   // победители прошлого раунда
    const st = L.lastSt, ms = lgStage(L, st);
    L.slots = L.pairs.map(([a, b]) => a == null ? b : b == null ? a : ms.find(m => m.a === a && m.b === b).w);
  }
  if (L.slots.length <= 1) return null;
  const n = L.slots.length, st = n === 2 ? 'F' : n === 4 ? 'SF' : n === 8 ? 'QF' : 'R' + n;
  L.pairs = []; for (let k = 0; k < n; k += 2) L.pairs.push([L.slots[k], L.slots[k + 1]]);
  L.lastSt = st;
  const out = L.pairs.filter(([a, b]) => a != null && b != null).map(([a, b]) => lgAdd(L, st, a, b, st === 'F' ? 5 : 3, 'Wild Card'));
  return out.length ? out : wcNext(L);
}
const wcNextStage = L => L.phase === 'K1' || L.phase === 'K2' ? 1 : L.phase === 'KD' ? 2 : L.phase === 'W' ? (L.wsr < WC_SW_ROUNDS && L.sw.length > 1 ? 2 : 3) : (L.pairs ? (L.pairs.length * 2 > 16 ? 3 : 4) : 3);
const WC_PART = ['', 'этап 1 · отбор Bo3', 'этап 1 · швейцарская система', 'этап 2 · сетка Bo3', 'этап 3 · плей-офф'];
function wfNext(L) {
  const b = WF_BLOCKS[L.block];
  if (!b) return null;
  if (b === 'G1' || b === 'G2') {
    const gs = L.block % 2 ? [2, 3] : [0, 1];
    if (L.rIn < 3) {
      const k = L.rIn++, out = [];
      for (const g of gs) for (const [a, c] of L.rr[g][k]) out.push(Object.assign(lgAdd(L, 'RR', b === 'G1' ? a : c, b === 'G1' ? c : a, 1, `Группа ${GL[g]} · круг ${b === 'G1' ? 1 : 2}`), { grp: g }));
      return out;
    }
    L.block++; L.rIn = 0; return [];
  }
  if (L.rIn) { L.block++; L.rIn = 0; return WF_BLOCKS[L.block] ? [] : null; }   // стадия плей-офф сыграна — следующая в новый ход; после финала — итоги
  L.rIn = 1;
  const W = m => m.w;
  if (b === 'QF') {
    const T = [0, 1, 2, 3].map(g => lgGroupTable(L, g).map(x => x.i));
    L.phase = 'QF';
    return [[0, 1], [1, 0], [2, 3], [3, 2]].map(([x, y]) => lgAdd(L, 'QF', T[x][0], T[y][1], 5, `1-е группы ${GL[x]} против 2-го группы ${GL[y]}`));
  }
  if (b === 'SF') { const w = lgStage(L, 'QF').map(W); L.phase = 'SF'; return [lgAdd(L, 'SF', w[0], w[2], 5), lgAdd(L, 'SF', w[1], w[3], 5)]; }
  if (b === 'F') { const w = lgStage(L, 'SF').map(W); L.phase = 'F'; return [lgAdd(L, 'F', w[0], w[1], 5)]; }
  return null;
}
function seasonPhase(w){
 if(w<=10)return 'Межсезонье · '+w+'/10';
 w-=10;
 if(w<=8)return 'Регулярный сезон';
 if(w<=13)return w===13?'Региональные финалы':w===12?'Региональные полуфиналы':'Региональный плей-офф';
 if(w<19)return 'Перерыв перед Wild Card · '+(w-13)+'/5';
 if(w<23)return 'Wild Card · '+['отбор','швейцарская система','сетка','плей-офф'][w-19];
 if(w<28)return 'Перерыв перед ЧМ · '+(w-22)+'/5';
 if(w<35)return 'Чемпионат мира · '+(w<32?'группы': ['четвертьфиналы','полуфиналы','финал'][w-32]);
 return 'Межсезонье';
}
function seasonRoll(key){
 let n=2166136261;
 for(const c of key)n=Math.imul(n^c.charCodeAt(0),16777619);
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
function resolveRound(L,round,w,roll,history,visible,prefix=''){
 for(const m of round){
  const a=L.teams[m.a],b=L.teams[m.b],score=[0,0],maps=[],x=a.players[0],y=b.players[0];
  while(m.bo===2?maps.length<2:Math.max(...score)<=m.bo/2){
   const side=Number(roll()>1/(1+10**((b.power-a.power)/850)));
   score[side]++;m.g.push(side?m.b:m.a);maps.push({x,y,side});
   if(visible&&!prefix)[x,y].forEach((p,k)=>{p.games++;p.wins+=Number(k===side);p.streak=k===side?p.streak+1:0;p.best=Math.max(p.best,p.streak)});
  }
  m.done=true;m.w=score[0]===score[1]?null:score[0]>score[1]?m.a:m.b;
  const title=prefix+({F:'Финал',SF:'Полуфинал',QF:'Четвертьфинал'}[m.st]||m.label||'Плей-ин')+' · BO'+m.bo;
  history.push({a,b,w,st:m.st,title,done:visible,win:visible?L.teams[m.w]:null,lose:visible&&m.w!=null?m.w===m.a?b:a:null,score:visible?score:[],maps:visible?maps:[]});
 }
}
function snakeGroups(n,count){
 const groups=Array.from({length:count},()=>[]);
 for(let i=0;i<n;i++)groups[Math.floor(i/count)%2?count-1-i%count:i%count].push(i);
 return groups;
}
// Fixed slots keep names stable across weeks without consuming match RNG.
const leagueAliases = new Set(`Kairo Shiroku Velvet RushHour Aster Vandal Riftborn Kintsugi StrayDog Noir Solstice Wildcard Prowler Breakbeat Afterglow Falken Synapse Noxis Arashi NeonDust Fenrir Warden Vortex Driftwood Shatter Skylance Cipher Morrow Jettison GhostNote Undertow Wintermute LowKey Omen Sable Tempest Rook Sundown Flint Vespera Jinx Kuroha Avalanche Blink Swerve Renzo Mistral Copperhead Vireo Nightfall Hollow Lyric Kinoko EchoStep Quill Snowblind Aether Outrun Tilt Mirage Hush Northwind MadJack Torii Fable Haru Yurei Raiden Grit Stryke Zenith Ronin Voltage SlowBurn Tsuki Orion Vexel Nimbus Eon Strix Switchback Halo NineLives Maven Lucid Shard Blizzard Riven Ashen Skylark PaperCut Spectral Ripple Sundial Emberfall Grim Dawnfall VoltageKid`.split(' '));
for(const a of 'Aki Rei Kai Zen Rin Tao Zev Val Kor Tal Nox Sen Kyo Ren Yor Rai Jin Fen Sil Vael Sol Mir Tor Ryu'.split(' '))
 for(const b of 'do shi ka rin to zen ra ki ko mi xel on is yan en ryx'.split(' '))leagueAliases.add(a+b);
for(const a of 'Salt Neon Retro Black Night Silent Void Pixel Cold Wild Chrome Velvet Zero Red Lunar Static Pale Glass'.split(' '))
 for(const b of 'Rush Drift Beat Fox Hawk Shift Core Wave Bloom Ray Dust Fang Spark Tide Rain'.split(' '))leagueAliases.add(a+b);
function leagueNames(season,save){
 const reserved=new Set([...(window.spectrPros||[]),...(save?.party||[])].map(p=>p.name.toLowerCase()));
 const names=[];
 for(const n of leagueAliases){
  const key=n.toLowerCase();
  if(!reserved.has(key)){reserved.add(key);names.push(n);}
 }
 const roll=seasonRoll('aliases:'+season);
 for(let i=names.length-1;i>0;i--){
  const j=Math.floor(roll()*(i+1));
  [names[i],names[j]]=[names[j],names[i]];
 }
 return names;
}
function regionalNames(region,season,save){
 const start=Object.keys(leagueCodes).indexOf(region)*50;
 return leagueNames(season,save).slice(start,start+50);
}
function candidates68(region,season){
 const aliases=regionalNames(region,season,state);
 const code=leagueCodes[region],clubs=gmTeams[0].filter(x=>x[1].startsWith(code+'_'));
 if(code==='eut')clubs.push(...gmTeams[1].slice(0,15));
 const pool=(window.spectrPros||[]).filter(p=>({'Россия':'Север','Китай':'Азия'}[p.region]||p.region)===region).map(p=>({...p}));
 const roll=seasonRoll(code+season+'draft');
 while(pool.length<clubs.length){
  const i=pool.length;
  pool.push({name:aliases[i],rating:1650+Math.floor(roll()*300),skin:25+i%6});
 }
 return {clubs,pool};
}
E.configureLeague({candidates:candidates68,matches(s,season,w){
 const regions=[...new Set(s.party.filter(h=>h.club68).map(h=>h.club68.region))];
 return w<=13?regions.flatMap(r=>clubSeason(r,season,w,s).played):w>=19&&(w<=22||w>=28)?international({season,week:w},s).played:[];
}});
function contractCard(h){
 const c=h.club68;
 if(!c)return '';
 return `<article class="contract68"><img src="img/team/${esc(c.logo)}.webp?v=869" alt=""><div><small>КОНТРАКТ · СЕЗОН ${c.season} · ДО 44-Й НЕДЕЛИ</small><b>${esc(c.club)} · ${esc(h.name)}</b><span>250 в неделю · 100 за матч · +120 за победу</span>
 ${c.last?'<span>Неделя '+c.last.week+' · матчей '+c.last.games+' · побед '+c.last.wins+' · +'+c.last.total+' крипты</span>':'<span>За подписание +200 крипты</span>'}
 <strong>За сезон · ${c.matches} матчей · ${c.total} крипты</strong></div></article>`;
}
function draftView(region,now){
 const preview=demoDraft?'<div class="draft68"><small>ДЕМО · БЕЗ СОХРАНЕНИЯ</small>'+button(now.week===10?'Провести драфт':'Рассчитать неделю','demoPay68','',now.week>=44,'primary')+'</div>':'';
 const h=state.party[state.active],{clubs,pool}=candidates68(region,now.season);
 if(now.week>10){
  const picks=state.draft68?.season===now.season&&state.draft68.byRegion[region];
  return preview+contractCard(h)+(picks?`<details class="draft68"><summary>Итоги драфта · ${clubs.length} команд</summary>${picks.map((p,i)=>'<div class="lg-line"><img src="img/team/'+esc(clubs[i][1])+'.webp?v=869" alt=""><span><b>'+esc(clubs[i][0])+'</b><small>'+esc(p.name)+' · '+p.rating+'</small></span></div>').join('')}</details>`:'');
 }
 const registered=h.application?.season===now.season?h.application.region:'';
 const rank=1+pool.concat(state.party.filter(x=>x!==h&&x.application?.season===now.season&&x.application.region===region)).filter(p=>p.rating>h.rating).length;
 return preview+`<article class="draft68"><small>ДРАФТ · НЕДЕЛИ 6–10</small><h3>${esc(h.name)} · рейтинг ${h.rating}</h3>
 <p>Прогноз · место ${rank} из ${clubs.length} доступных. ${rank>clubs.length?'Пока ниже проходного рейтинга.':'Пока проходите в состав.'}</p>
 <p>На 11-й неделе команды подпишут игроков по рейтингу. Профессионала клуб выбирает из трёх лучших свободных кандидатов. Матчи лиги рассчитываются автоматически.</p>
 <p>До конца сезона · 200 за подписание, 250 в неделю, 100 за матч и +120 за победу.</p>
 ${registered?'<b>Заявка · '+esc(registered)+'</b>':''}
 ${now.week<6?'<small>Приём заявок начнётся на 6-й неделе</small>':button(registered===region?'Отозвать заявку':registered?'Перенести заявку · '+region:'Подать заявку · '+region,'apply68',region,state.weekPhase!=='actions','primary')}</article>`;
}
function clubSeason(region,season,week,save=state){
 const code=leagueCodes[region],clubs=gmTeams[0].filter(x=>x[1].startsWith(code+'_'));
 if(!clubs.length)return null;
 if(code==='eut')clubs.push(...gmTeams[1].slice(0,15));
 const aliases=regionalNames(region,season,save);
 const locked=[save?.draft68,save?.previous68].find(d=>d?.season===season)?.byRegion[region];
 const roster=locked||(window.spectrPros||[]).filter(p=>({'Россия':'Север','Китай':'Азия'}[p.region]||p.region)===region).sort((a,b)=>b.rating-a.rating);
 const roll=seasonRoll(code+season),teams=clubs.map(([name,logo],i)=>{
  const p=roster[i]||{name:aliases[i],rating:1650+Math.floor(roll()*300),skin:25+i%6};
  return {name,logo,power:p.rating,players:[{...p,club:name,games:0,wins:0,best:0,streak:0}]};
 }).sort((a,b)=>b.power-a.power);
 const groups=snakeGroups(teams.length,code==='eut'?4:code==='rut'?2:1),rr=groups.map(rrRounds);
 const first=rr[0].map((_,k)=>rr.flatMap(r=>r[k])),sched=first.concat(first.map(r=>r.map(([a,b])=>[b,a])));
 const L={teams,groups,sched,phase:'RR',M:[],ri:0,fmt:({eut:'eu40',rut:'ru20',krt:'kr12'})[code],rrBo:['cnt','usl'].includes(code)?2:1};
 const schedule=[];
 while(L.phase!=='F'){
  if(L.ri>=sched.length&&week<8)break;
  const round=lgNextRound(L);if(!round)break;
  const w=L.phase==='RR'?Math.ceil(L.ri*8/sched.length):({F:13,SF:12,QF:11,EPA:9,EPB:9,EPC:10,EPD:10,RPA:9,RPB:10,RPC:11,PI1:9,PI2:10,KP:11})[L.phase];
  resolveRound(L,round,w,roll,schedule,w<=week);
  if(w>week&&L.phase!=='RR')break;
 }
 const played=schedule.filter(m=>m.done),rows=lgTable({...L,M:L.M.filter((m,i)=>schedule[i].done)});
 const table=rows.map(r=>Object.assign(teams[r.i],{wins:r.w,losses:r.l,draws:r.d,pts:r.pts})),pools=groups.map(g=>table.filter(t=>g.includes(teams.indexOf(t))));
 const final=played.find(m=>m.st==='F'),champ=final?.win,second=final?.lose,third=table.find(t=>played.some(m=>m.st==='SF'&&m.lose===t));
 const players=teams.flatMap(t=>t.players).filter(p=>p.games),pct=players.slice().sort((a,b)=>b.wins/b.games-a.wins/a.games)[0],streak=players.slice().sort((a,b)=>b.best-a.best)[0];
 const feature=played.filter(m=>m.lose&&m.lose.power>m.win.power).sort((a,b)=>(b.lose.power-b.win.power)-(a.lose.power-a.win.power))[0]||played.at(-1);
 return {teams,table,pools,played,schedule,champ,second,third,streak,pct,feature};
}
function international(now,save=state){
 if(now.week<19)return null;
 const roll=seasonRoll('global'+now.season),finals=E.REGIONS.map(r=>clubSeason(r.label,now.season,13,save)),direct=finals.flatMap(f=>[f.champ,f.second,f.third]);
 const low=finals.flatMap(f=>f.pools.flatMap(g=>g.slice(f.teams.length===20?-4:-2))).filter(t=>!direct.includes(t));
 const high=finals.flatMap(f=>f.teams).filter(t=>!direct.includes(t)&&!low.includes(t));
 const reserves=gmTeams[1].slice(15),aliases=leagueNames(now.season,save).slice(250);
 while(low.length<100){
  const i=low.length,[n,logo]=reserves[i%reserves.length],name=n+' · '+String.fromCharCode(65+Math.floor(i/reserves.length));
  low.push({name,logo,power:1450+Math.floor(roll()*500),players:[{name:aliases[i]}]});
 }
 const L={M:[],teams:high.concat(low),n2:high.length,ko:low.map((_,k)=>high.length+k),sw:[],bye:{},wsr:0,phase:'K1'},matches=[];
 for(let rd;(rd=wcNext(L));){
  const st=rd[0].st,w=st.startsWith('K')?19:st.startsWith('W')?20:st.startsWith('R')?21:22;
  if(w>now.week)break;
  resolveRound(L,rd,w,roll,matches,true,'Wild Card · '+st+' · ');
 }
 const ticket=matches.find(m=>m.st==='F')?.win;
 let pools=[];
 if(now.week>=28&&ticket){
  const groups=snakeGroups(16,4),teams=direct.concat(ticket).sort((a,b)=>b.power-a.power);
  const F={M:[],teams,groups,rr:groups.map(rrRounds),phase:'RR',block:0,rIn:0};
  for(let rd;28+F.block<=now.week&&(rd=wfNext(F));)resolveRound(F,rd,28+F.block,roll,matches,true,'ЧМ · ');
  pools=groups.map((_,i)=>lgGroupTable(F,i).map(r=>({...teams[r.i],pts:r.pts})));
 }
 return {matches,played:matches,pools,ticket,winner:matches.find(m=>m.w===34)?.win};
}
const cities61={'Север':'moscow','Европа':'berlin','Корея':'seoul','Америка':'newyork','Азия':'beijing'};
function cityArt(region){
 return '<img class="city61" src="expedition/'+cities61[region]+'.png" alt="'+esc(E.CITIES[region].name)+'" decoding="async">';
}
function seasonTrack(w){
 const stages=[
  [1,10,'Межсезонье','#6eeac0'],
  [11,18,'Региональные лиги · регулярный сезон','#49d6e8'],
  [19,22,'Региональные лиги · плей-офф','#bc96ff'],
  [23,23,'Финал региона','#ffda67'],
  [24,28,'Перерыв перед Wild Card','#94a4c7'],
  [29,32,'Wild Card','#ff9874'],
  [33,37,'Перерыв перед ЧМ','#94a4c7'],
  [38,44,'Чемпионат мира','#f980ce']
 ];
 const team=['league2','league3','cup2','cup3'].map(k=>{
  const c=E.circuits[k];return [c.start,c.start+(k.startsWith('league')?8:0),c.name,c.n===2?'#5caaff':'#b4e56b']
 }).sort((a,b)=>a[0]-b[0]);
 function block([from,to,name,color]){
  const live=w>=from&&w<=to;
  return `<div class="phase61 ${live?'live61':''}" style="--ink:${color}"><span>${name}</span><b>${from===to?from:from+'–'+to}</b><div>${Array.from({length:to-from+1},(_,i)=>`<i title="Неделя ${from+i}" ${w===from+i?'aria-current="date"':w>from+i?'class="passed"':''}></i>`).join('')}</div></div>`
 }
 return `<section class="track61" aria-label="Календарь сезона">${w===0?'<div class="opening61">Межсезонье · подготовка к старту</div>':''}${stages.map(block).join('')}<h3>Командные лиги и чемпионаты</h3>${team.map(block).join('')}</section>`
}
function dailyBlock(h){
 const fee=E.coachPrice(h),ready=h.actions>0&&!h.weekDone&&state.weekPhase==='actions';
 return `<section class="weekly61 daily62"><small>1 действие за участие</small><h2>Ежедневные события</h2>
 <div class="ex-street-tiles">
 ${streetTile('dayCup','Ежедневный турнир','Регистрация · 1 действие','dailyLobby')}
 ${streetTile('ranking','Мировая лестница','Рейтинговый бой · 1 действие','ladder')}
 ${fee?streetTile('trainer','Тренировка с тренером',fee+' крипты · 1 действие · +1 к силе'+(!ready?' · Нет действий':h.coins<fee?' · Не хватает крипты':''),'coach','',!ready||h.coins<fee):''}
 </div></section>`
}
function weeklyBlock(){
 const enrolled=(state.tournaments||[]).filter(t=>t.startWeek===state.week&&E.TOURNAMENTS.WEEKLY_PRIZES[t.kind]&&t.entries.includes(state.active)&&t.status==='registration');
 return `<section class="weekly61"><div><small>${calendarLabel(state.week)}</small><h2>Еженедельные события</h2></div>
 <div class="ex-street-tiles">${streetTile('weekCup','Еженедельный турнир',enrolled.length?'Заявки · '+enrolled.map(t=>t.name).join(', '):'1 действие · бои в конце недели','regionalLobby')}
</div></section>`
}

function weekOpening(){
 const now=E.calendarDate(state),w=Math.max(0,now.week-10),region=E.REGIONS.find(r=>r.label===state.region);
 const league=clubSeason(state.region,now.season,w),world=international({...now,week:w});
 const phase=seasonPhase(now.week);
 const focus=!w||w>34?null:world?.winner||world?.ticket||league?.champ||league?.table[0];
 const caption=world?.winner?'Чемпион мира':world?.ticket?'Победитель Wild Card':league?.champ?'Чемпион региона':'Лидер таблицы';
 const target=[11,19,22,23,24,29,30,31,32,33,38,42,43,44].find(n=>n>now.week);
 const next=target?'Неделя '+target+' · '+(target===11?'Старт региональных лиг':seasonPhase(target)):'Межсезонье · сезон '+(now.season+1);
 return `<section class="week847 ${w>=19&&w<=34?'global847':''}"><article><header><span>Сезон ${now.season}</span><b>${esc(w>=19&&w<=34?'Мировая серия':state.region)}</b></header>
 <h1>Неделя <strong>${String(now.week).padStart(2,'0')}</strong></h1>
 ${seasonTrack(now.week)}
 <div class="wk-body"><small>${esc(w<19||w>34?region?.league:w<28?'Межрегиональный отбор':'Мировая арена')}</small>
 <h2>${phase}</h2>
 ${focus?`<div class="wk-club"><img src="img/team/${esc(focus.logo)}.webp?v=869" alt=""><div><small>${caption}</small><b>${esc(focus.name)}</b></div></div>`:''}
 <footer><small>Далее</small>${next}${Object.entries(E.circuits).filter(([k,c])=>E.circuitDue(state,k)===state.week&&c.every!==1).map(([k,c])=>'<small>'+c.name+'</small>').join('')}</footer></div>
 ${button('Начать неделю','beginWeek',state.week,false,'primary')}</article></section>`;
}

function leagueView(){
 const now=E.calendarDate(state),region=leagueRegion||state.region,week=now.week,roundWeek=Math.max(0,week-10);
 const league=clubSeason(region,now.season,roundWeek),back=button('‹ В Бюро','bureauHome');
 if(!league)return back+'<p>Составы лиги недоступны.</p>';
 const {table,played,schedule,champ,second,streak,pct,feature}=league;
 const starts=state.seasonStarts||[],prev=starts.find(x=>x.season===now.season-1),cur=starts.find(x=>x.season===now.season);
 const past=prev&&cur?clubSeason(region,prev.season,cur.week-prev.week-10)?.champ:null;
 const crest=t=>'<img alt="" src="img/team/'+esc(t.logo)+'.webp?v=869">';
 const club=t=>t?crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+t.players.map(p=>esc(p.name)).join(' · ')+'</small></span>':'';
 const team=(t,title)=>'<article><small>'+title+'</small><div class="lg-line">'+(t?club(t):now.season===1?'Первый сезон лиги':'Прошлый сезон завершён до финала')+'</div></article>';
 const star=(p,title,info)=>'<article><small>'+title+'</small><div class="lg-line">'+face(p)+'<span><b>'+esc(p.name)+'</b><small>'+esc(p.club)+'</small><strong>'+info+'</strong></span></div></article>';
 function match(m){
  const side=(t,i)=>'<div class="'+(t&&t===m.win?'lg-win':'')+'">'+(t?crest(t)+esc(t.name):m.w===11?'Победитель ПФ '+(i+1):m.w===10?'Победитель ЧФ '+((m===world.matches[14]?1:3)+i):m.w===7?'Победитель ПФ '+(i+1):([1,4,2,3][(m===schedule[15]?0:2)+i])+' место')+'</div>';
  const content='<small>'+esc(m.title)+' · неделя '+(m.w+10)+'</small><div class="lg-pair">'+side(m.a,0)+'<strong>'+(m.done?m.score.join(' : '):'VS')+'</strong>'+side(m.b,1)+'</div>';
  return m.done?'<details><summary>'+content+'</summary>'+m.maps.map(({x,y,side},i)=>'<p>Карта '+(i+1)+' · '+esc(x.name)+' '+(side?'0 : 1':'1 : 0')+' '+esc(y.name)+'</p>').join('')+'</details>':'<article>'+content+'</article>';
 }
 const world=international({...now,week:roundWeek});
 const calendar='<details class="events848"><summary>Календарь сезона · 44 недели</summary>'+seasonTrack(week)+'<p>На ЧМ выходят по три клуба из каждого региона и победитель Wild Card. Четыре группы по четыре клуба, два круга BO1. Два лучших клуба каждой группы выходят в сетку BO5.</p></details>';
 const worldGrid=world?'<h3>Wild Card · одна путёвка на ЧМ</h3>'+(world.ticket?team(world.ticket,'Победитель отбора'):'')+'<details><summary>Матчи Wild Card</summary>'+world.matches.filter(m=>m.w<28).map(match).join('')+'</details>'+world.pools.map((g,i)=>'<h3>ЧМ · группа '+GL[i]+'</h3>'+g.map(t=>'<div class="lg-line">'+club(t)+'<b>'+t.pts+' оч.</b></div>').join('')).join('')+world.matches.filter(m=>m.w>=28).map(match).join(''):'';
 const standings='<small>Два круга · победа, ничья, поражение · очки</small>'+league.pools.map((g,k)=>'<h3>Группа '+GL[k]+'</h3>'+g.map((t,i)=>'<div class="lg-line lg-place"><strong>'+(i+1)+'</strong>'+club(t)+'<b>'+t.wins+'–'+t.draws+'–'+t.losses+' · '+t.pts+'</b></div>').join('')).join('');
 const news=(world?'<h3>'+seasonPhase(week)+'</h3>'+(world.winner?team(world.winner,'Чемпион мира'):match(world.played.at(-1))):'')+(champ?team(champ,'Чемпион сезона '+now.season):'')+
 (streak?.best>=3?star(streak,'Серия побед на картах',streak.best+' подряд'+(streak.streak===streak.best?' · продолжается':'')):'')+
 (pct?star(pct,'Лучший процент побед',Math.round(100*pct.wins/pct.games)+'% · '+pct.wins+' из '+pct.games+' карт'):'')+
 (feature?'<h3>Интересный матч</h3><small>'+([feature.a,feature.b].includes(table[0])&&[feature.a,feature.b].includes(table[1])?'Встреча лидеров':feature.win&&feature.win.power<feature.lose.power?'Победа над фаворитом':'Матч тура')+'</small>'+match(feature):'')+
 '<h3>Команды</h3>'+team(past,'Прошлый чемпион')+(played.length?team(table[0],'Фаворит · лидер регулярного сезона')+team(table[1],'Претендент · 2 место'):'<p>Старт региональных лиг на 11-й неделе.</p>');
 const grid=worldGrid+standings+'<h3>Плей-офф</h3>'+schedule.filter(m=>m.st!=='RR').map(match).join('')+'<details><summary>Матчи по турам</summary>'+schedule.filter(m=>m.st==='RR').map(match).join('')+'</details>';
 return `<section class="ex-panel league846">${back}<div class="lg-regions">${E.REGIONS.map(r=>button(r.label,'leagueRegion',r.label,false,r.label===region?'chosen':'')).join('')}</div>
 <span class="ex-kicker">${calendarLabel(state.week)}</span><h2>${esc(E.REGIONS.find(r=>r.label===region).league)}</h2>
 ${draftView(region,now)}<p>${seasonPhase(week)} · сыграно в регионе — ${played.length}</p>
 <div class="tour-buttons">${[['overview','Обзор'],['grid','Турнирная сетка'],['scores','Результаты']].map(([key,title])=>button(title,'leagueTab',key,false,leaguePage===key?'chosen':'')).join('')}</div>
 ${calendar}${leaguePage==='grid'?grid:leaguePage==='scores'?(world?world.played.slice().reverse().map(match).join(''):'')+played.slice().reverse().map(match).join(''):news}</section>`;
}

let dailyLevel=1;
function dailyLobby(){
 const current=state.tournaments?.find(t=>t.immediate&&t.status==='active');
 if(current?.dailyLevel)dailyLevel=current.dailyLevel;
 const band=E.DAILY_LEVELS[dailyLevel-1];
 return `<section class="ex-panel league846">${button('‹ В Бюро','bureauHome')}<h2>Ежедневный турнир</h2><p>4 бойца · верхняя и нижняя сетки BO1 · финал BO3</p>
 <label class="daily850">Уровень соперников<select id="daily850" ${current?'disabled':''}>${E.DAILY_LEVELS.map((b,i)=>'<option value="'+(i+1)+'" '+(dailyLevel===i+1?'selected':'')+'>'+(i+1)+' · '+(i===0?'Новички':b.rank)+' · рейтинг '+b.min+'–'+b.max+'</option>').join('')}</select></label>
 <div class="band850"><b>Ранг ${band.rank}</b><b>Сила ${band.low}–${band.high}</b><b>Награда · ${Math.round(band.coins*E.mods(state).coins)} крипты</b></div>
 <p>Победа даёт до 3 силы, пока сила ниже 20. Рейтинг не меняется. Первые два места — расходник или камень (10%, не выше синего).</p>
 ${current?button('Продолжить · '+esc(current.name),'calendar','','','primary'):state.party.map((h,i)=>`<article><div class="lg-line">${face(h)}<span><b>${esc(h.name)}</b><small>Ранг ${E.careerRank(h)} · рейтинг ${h.rating} · сила ${h.strength}</small></span></div>${button('Записаться · 1 действие','localTour',i,h.actions<1||state.weekPhase!=='actions','primary')}</article>`).join('')}</section>`;
}
function bureauNav(){const h=state.party[state.active];return `<section class="ex-location">${streetArt('bureau','Бюро Спектров')}</section>${dailyBlock(h)}${weeklyBlock()}<div class="ex-street-tiles">${streetTile('regionCup','Региональная лига','Драфт · контракты · результаты','leagueHome')}${streetTile('teamCup','Командные турниры','Лиги и чемпионаты 2×2 и 3×3','teamLobby')}${streetTile('historyCup','Прошедшие турниры','Сетки и результаты','pastTours')}${streetTile('contracts','Доска миссий Бюро','Контракты','missionBoard')}</div>`;}
function archiveView(){
 const past=(state.tournaments||[]).filter(t=>t.status==='complete'&&t.kind!=='ladder').reverse();
 return `<section class="ex-panel"><span class="ex-kicker">БЮРО СПЕКТРОВ</span><h2>Прошедшие турниры</h2>${button('‹ В Бюро','bureauHome')}</section>${past.map(t=>`<details class="ex-panel tour-history" data-history="${esc(t.id)}"><summary>${esc(t.name)} · ${calendarLabel(t.startWeek)}<small>Победитель · ${esc(E.TOURNAMENTS.participant(t,t.winner)?.name||'—')}</small></summary><div></div></details>`).join('')||'<section class="ex-panel">Пока нет завершённых турниров.</section>'}`;
}
root.addEventListener('toggle',ev=>{
 const el=ev.target;
 if(!el.open||!el.dataset?.history||el.lastElementChild.childElementCount)return;
 const t=state.tournaments.find(x=>x.id===el.dataset.history);
 if(t)el.lastElementChild.innerHTML=tourBracket(t);
},true);
function board(){if(bureauFolders==='teams')return eventLobby(false);if(bureauFolders==='league')return leagueView();if(bureauFolders==='daily')return dailyLobby();if(bureauFolders==='regional'&&state.weekPhase==='actions')return button('‹ В Бюро','bureauHome')+tournamentsView(true);if(bureauFolders==='history')return archiveView();const list=E.weeklyMissionBoard(state),h=state.party[state.active],rank=E.careerInfo(h).i,reg=state.registration;state.board=list;if(!bureauFolders)return bureauNav();return `<section class="ex-panel"><h2>Доска миссий Бюро</h2><div class="ex-folder-grid">${list.map((o,i)=>{const booked=reg&&(o.missionId?reg.offer.missionId===o.missionId:reg.offer.weeklyId===o.weeklyId),locked=rank<Math.min(o.rank,2),r=E.RANKS[o.rank].id;return `<button type="button" class="ex-folder" data-ex="prepare" data-value="${i}" data-rank="${r}" ${locked||state.weekPhase!=='actions'?'disabled':''}><span>${r}</span><b>${esc(o.title)}</b>${booked?'✓':locked?'🔒':clock}</button>`;}).join('')}</div>${button('Назад в Бюро','bureauHome')}</section>`;}

function gearView(){const h=state.party[state.active],st=E.stats(h);return `<section class="ex-panel"><span class="ex-kicker">СНАРЯЖЕНИЕ / ${esc(h.name)}</span><h2>Личный шкаф</h2>${streetArt('wardrobe','Домашнее хранилище')}<details class="ex-advanced"><summary>Внешность</summary>${V?`<form id="ex-appearance" class="ex-appearance">${appearancePicker(V.skin(h),h.portrait)}<div><p class="ex-muted">Портрет определяет облик на арене. Экипировка сохраняется.</p><p><a class="ex-lab-link" href="sprites.html" target="_blank" rel="noopener">Посмотреть все движения</a></p><button class="ex-btn" type="submit">Сохранить образ</button></div></form>`:''}<div class="ex-stats">${Object.entries({'Боевой опыт':h.xp,'Телосложение':st.constitution,'Здоровье':st.hp,'Урон':st.damage,'Защита':st.defense,'Шанс крита':st.crit+'%','Критический урон':st.critDamage+'%'}).map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div></details><div class="ex-equipment">${[h.weapon,h.jacket].map(item=>`<div class="ex-item tier-${item.tier}">${iconArt(item)}<small>${item.slot==='weapon'?'Оружие':'Куртка'}</small><h3>${esc(item.customName||item.name)}</h3><p>${E.affixText(item).map(esc).join(' · ')}</p>${item.slot==='weapon'?`<p>${E.WEAPONS.find(w=>w.id===item.type).desc}</p>`:'<p>Повышает телосложение и защиту.</p>'}</div>`).join('')}</div><h3>Домашнее хранилище</h3><div class="ex-filter-row">${[['all','Все'],['weapon','Оружие'],['jacket','Куртки'],['cons','Расходники']].map(([k,n])=>button(n,'wardrobeFilter',k,false,wardrobeFilter===k?'chosen':'')).join('')}</div><div class="ex-wardrobe-grid">${h.bag.length?h.bag.map((item,i)=>wardrobeFilter!=='all'&&wardrobeFilter!==item.slot?'':`<div class="ex-inventory tier-${item.tier}">${iconArt(item)}<span>${esc(item.customName||item.name)} · ${E.affixText(item).map(esc).join(' · ')}</span>${button('Надеть','equip',i)}${button('На аукцион','auctionList',i)}</div>`).join(''):'<p class="ex-muted">Встреченные в заданиях персонажи помогут найти новое снаряжение.</p>'}${['all','cons'].includes(wardrobeFilter)?h.storage.map((id,i)=>`<div class='ex-inventory'>${iconArt(id)}<span>${esc(E.ITEMS.find(x=>x.id===id)?.name)}<small> · В шкафу ${E.stockCount(h,id)}/10</small></span>${button('В сумку','pack',i,E.packSize(h)>=h.capacity)}</div>`).join(''):''}</div>${button('Торговый квартал','shop')}${button('Открыть сумку','packs')}<details class='ex-advanced'><summary>Способности</summary><h3>Способности</h3><form id="ex-skills" class="power-editor">${skillFields(h)}<button class="ex-btn primary" type="submit">Сохранить способности</button></form><p class="ex-muted">Критический урон 200% означает двойной урон. Каждое попадание в серии проверяется отдельно.</p></details></section>`;}
function diceControls(kind){return `<div class="ex-dice-controls">${button('Бросить d20','roll',kind,false,'primary')}<form id="ex-dice" data-kind="${kind}"><label>Результат своего кубика<input name="dice" type="number" min="1" max="20" step="1" placeholder="1–20" required inputmode="numeric"></label><button class="ex-btn" type="submit">Применить</button></form></div>`;}
function storyFaces(){
 const q=state.quest;
 if(!q||!V?.portrait)return '';
 const lead=state.party[q.check?.hero??(q.squad?.includes(state.active)?state.active:q.squad?.[0])];
 const people=q.tournamentMatch?q.duel:[lead,(['settlement','defeat'].includes(q.stage)||q.stage==='storyResult'&&!q.check&&q.afterStory!=='battle')?q.enemy:null];
 return '<div class="ex-story-faces">'+people.filter(Boolean).map(h=>'<span>'+face(h)+esc(h.name)+'</span>').join('')+'</div>';
}
function combatRisk(){const q=state.quest;if(!q||q.tournamentMatch)return '';const n=q.missionId?E.storyNode(state):null,label=q.d?(['complete','defeat'].includes(q.stage)?'Завершено':q.d.nodes[q.di].foe?'Бой предстоит':q.d.nodes[q.di].dc?'Проверка d20':q.di===q.d.nodes.length-1||q.d.kind===2&&q.di>0?'Бой не ожидается':'Возможен бой'):q.rank===0?'Бой не ожидается':n?.mandatory?'Бой неизбежен':q.afterStory==='battle'?'Бой предстоит':n?.enemy?'Возможен бой':'Бой не ожидается';return `<div class="ex-risk" data-danger="${n?.mandatory||q.afterStory==='battle'?'high':n?.enemy?'medium':'low'}"><small>Вероятность боя</small><b>${label}</b></div>`;}
function missionLine(q,plain,line,tail){
 const n=q.d?.nodes[q.di],src=plain.slice(-145),after=tail.slice(0,55);
 let who='',portrait='';
 const known=E.WORLD.arbiters.find(p=>src.includes(p.name));
 if(known&&line.startsWith('Происшествий'))who='Сводка Бюро';
 else if(known){who=known.role+' · '+known.name;portrait=face({npc:known});}
 else if(n?.foe){who=n.foe.name;portrait=face(n.foe.seven?{art:n.foe.seven==='satori'?'satori0':n.foe.seven}:n.foe);}
 else if(n?.title.includes('Седьмая печать')){who='Семёрка · '+src.split('стоит ').at(-1).split(' из Семёрки')[0];portrait=face({art:q.d.member==='satori'?'satori0':q.d.member});}
 else{
  const roles=['координатор','диспетчер','дежурный','капитан','водитель','смотритель','управляющая','парень','агент','охранник','курьер','тренер','пилот','врач','старший','строитель','механик','директор','оператор','проводник','мастер','девушка','рыцарь','заказчик','ветеринар','учёный','рабочий','инженер'];
  const role=(after.match(/^\s*[,!.…?]?\s*—[^.!?]{0,40}/u)?.[0]||'').toLowerCase();
  const found=roles.find(x=>role.includes(x))||roles.filter(x=>src.toLowerCase().includes(x)).sort((a,b)=>src.toLowerCase().lastIndexOf(b)-src.toLowerCase().lastIndexOf(a))[0];
  who=found?found[0].toUpperCase()+found.slice(1):'Реплика';
 }
 return '<button type="button" class="voice68" data-ex="voice68">'+portrait+'<span><small>'+esc(who)+'</small><strong>«'+line+'»</strong><small>Открыть диалог ›</small></span></button>';
}
function missionSpeech(q,text){
 if(q?.kind!=='bureau')return text;
 return text.replace(/«([^«»<>]+)»/gu,(all,line,offset)=>{
  if(!/[\s!?.…]/u.test(line)||/^(Кейс вскрыт|Батарея Ци|Рудная батарея|Усиленный стимулятор)$/.test(line))return all;
  const before=text.slice(0,offset);
  if(/<[^>]*$/.test(before)||/расходник\s*$/i.test(before))return all;
  return missionLine(q,before.replace(/<[^>]*>/g,''),line,text.slice(offset+all.length));
 });
}
function showSpeech68(el){
 const win=document.createElement('dialog');
 win.className='speech68';win.setAttribute('aria-label','Диалог миссии');
 const lines=Array.from(root.querySelectorAll('.voice68')),next=document.createElement('button'),content=document.createElement('div');
 let i=lines.indexOf(el);
 if(i<0)return;
 const draw=()=>{content.innerHTML=lines[i].innerHTML;next.textContent=i+1<lines.length?'Следующая реплика ›':'К заданию';};
 next.type='button';next.onclick=()=>{if(++i===lines.length)win.close();else draw()};
 win.addEventListener('close',()=>win.remove(),{once:true});
 draw();win.append(content,next);document.body.appendChild(win);win.showModal();
}
function story(tile,kicker,title,text,controls){return `<article class="ex-story"><img class="ex-street-art break68" src="expedition/intermission.webp" alt="Бойцы выходят из тоннеля на арену"><div class="ex-story-copy">${storyFaces()}${combatRisk()}<span class="ex-kicker">${kicker}</span><h2>${title}</h2><div class="narration68">${missionSpeech(state.quest,text)}</div>${controls||''}</div></article>`;}

function challengeView(){const q=state.quest,c=q.challenge,d=E.CHALLENGES[c.scene];
 const history=c.attempts.map(a=>`<p>${esc(state.party[a.hero].name)} · ${E.APPROACHES[a.approach]}: ${a.roll} — ${a.ok?'успех':'неудача'}</p>`).join('');
 const risk=`<details><summary>Условия проверки</summary><p><b>С первой попытки</b> · ${esc(d.bonus)}.</p><p><b>Третья попытка или обход</b> · ${esc(d.penalty)}.</p></details>`;
 if(q.stage==='challengeResult')return story(q.scene,'ИТОГ ВЫЗОВА',d.title,esc(c.result),history+(c.outcome==='bypass'?`<p>Обход: ${esc(d.penalty)}.</p>${button('Обойти и продолжить','challengeContinue')}${d.fight?'<p>Силовой прорыв: враг +15% HP. Поражение — потеря рюкзаков и надетого снаряжения.</p>'+button('Пробиться силой','challengeFight'):''}`:button(c.outcome==='clean'?'Продолжить':'Начать бой','challengeContinue')));
 return story(q.scene,'ВЫЗОВ · ПОПЫТКА '+(c.used.length+1)+' / 3',d.title,d.text,risk+history+`<form id="ex-challenge"><label>Кто действует<select name="hero">${q.squad.filter(i=>state.party[i].hp>0&&!c.used.includes(i)).map(i=>`<option value="${i}">${esc(state.party[i].name)}</option>`).join('')}</select></label><p>Порог ${q.dc} · d20</p><div class="ex-approaches">${Object.entries(E.APPROACHES).map(([k,v],i)=>`<label><input type="radio" name="approach" value="${k}" ${i===0?'checked':''}> ${v}</label>`).join('')}</div><label>Свой d20 (необязательно)<input name="dice" type="number" min="1" max="20" step="1" placeholder="Пусто — бросить в игре"></label><button class="ex-btn primary" type="submit">Сделать попытку</button></form>`);
}

function dView(q){
 const d=q.d,n=d.nodes[q.di],lost=q.stage==='defeat';
 if(lost||q.stage==='complete'){
  const title=lost?'Миссия провалена':q.partial?'Кейс вскрыт':'Миссия выполнена';
  const details=lost?esc(q.reason)+' Снаряжение сохранено.':q.partial?esc(q.result):'Заказчик подтвердил выполнение. Каждый участник получает '+q.earned+' крипты.'+(state.career&&!state.sandbox?' При возвращении +10 рейтинга.':'');
  return story(0,'БЮРО · D',title,details+((lost||q.partial)?' Награда за контракт не начислена.':''),state.sandbox?button('Вернуться в ГМ','gmExit'):button('Вернуться на базу','leave','','','primary'));
 }
 let controls=button(n.action,'advance','','','primary'),body=esc(n.text);
 if(n.choice)controls+=button('Забрать ампулу · '+esc(state.party[state.active].name),'dTake');
 if(n.dc){
  body+='<br><br>Проверка '+(q.di-1)+' / 3 · d20 ≥ '+n.dc+' · Успехов '+(q.passes||0);
  if(q.roll==null)controls=diceControls('quest');
  else body+='<br><b>d20 · '+q.roll+' · '+(q.roll>=n.dc?'Успех':'Промах')+'</b> '+esc(q.roll>=n.dc?n.good:n.bad);
 }
 return story(0,'D · '+E.dTitles[d.kind]+' / '+esc(state.region),esc(n.title),body,controls);
}
function questView(){const q=state.quest;if(q.d&&q.stage!=='battle')return dView(q);
 if(q.watch)return watchBattle(q);
 if(q.regulars){
  if(q.stage==='battle')return battle();
  return `<section class="ex-panel"><h2>${q.won?'Победа':'Поражение'}</h2><p>Отряд ренегатов · Раунд ${q.round}</p>${q.teams.map((team,i)=>'<h3>'+(i?'Ренегаты':'Ваша партия')+'</h3>'+team.map(f=>'<p>'+esc(f.name)+' · '+(f.hp>0?f.hp+' HP':'Выбыл')+'</p>').join('')).join('')}${button('Вернуться в ГМ-режим','gmExit')}</section>`;
 }
 if(q.kind==='gm'&&q.stage!=='battle')return '<section class="ex-panel"><h2>'+(q.won?'Победа':'Поражение')+'</h2><p>'+esc(q.enemy.name)+' · '+q.enemy.class+' · Раунд '+q.round+'</p>'+button('Вернуться в ГМ-режим','gmExit')+'</section>';
 if(q.tournamentMatch)return tournamentDuelView();if(q.missionId&&q.stage!=='battle')return campaignView();const r=E.RANKS[q.rank],scene=E.SCENES[q.scene||0];if(q.stage==='battle')return battle();if(q.stage==='narration'){const b=q.bricks[q.brickIndex],text=E.NARRATIONS[Math.min(4,Math.floor(q.brickIndex*5/q.bricks.length))];return story(q.scene,'РАССКАЗЧИК · ЭТАП '+(q.brickIndex+1)+' / '+q.bricks.length,'Путь отряда',text+' '+(b.kind==='challenge'?E.CHALLENGES[b.scene].text:b.kind==='errand'?'Агент в белом поднимает руку, заметив вас.':b.kind==='decision'?'За последние две минуты вы получили три запроса на передачу данных.':'За поворотом вспыхивает чужая Ци.'),button(b.kind==='challenge'?'Обсудить действия':b.kind==='errand'?'Выслушать поручение':b.kind==='decision'?'Принять решение':'Вступить в бой','advance'));}if(['challenge','challengeResult'].includes(q.stage))return challengeView();if(q.stage==='brickComplete')return story(q.scene,'ПОБЕДА','Рубеж пройден','Снова тихо. Издалека доносится гул машин.',button('Продолжить миссию','advance'));if(q.stage==='errand')return story(q.scene,'ПОРУЧЕНИЕ','Доставка документов','Агент сверяет оттиск на конверте с печатью на своём жетоне. «Всё сходится. Давайте пакет».',button('Выполнить поручение','advance'));if(q.stage==='worldChoice')return story(q.scene,'РЕШЕНИЕ','Кому передать результаты?','В архиве всего один ключ. Второй копии отчёта не будет.',button('Бюро','worldChoice','bureau')+button('Корпорации','worldChoice','corporations')+button('Подполье','worldChoice','underground'));if(q.stage==='situation')return story(q.scene,'СИТУАЦИЯ',E.SITUATIONS[q.situation].title,E.SITUATIONS[q.situation].text,button(E.SITUATIONS[q.situation].test,'choose','test')+button(E.SITUATIONS[q.situation].safe,'choose','safe'));if(q.stage==='sceneCheck')return story(q.scene,'ПРОВЕРКА',esc(state.party[q.roller].name),'Порог 12',diceControls('quest'));if(q.stage==='sceneResult')return story(q.scene,'РЕШЕНИЕ ПРИНЯТО','Путь продолжается',esc(q.result),button('Продолжить','advance'));if(q.stage==='intro')return story(q.scene,'РАНГ '+r.id+' / '+esc(state.region),esc(q.title),q.rank===0?'«Конверт в руки агенту. Он покажет жетон с такой же печатью», — говорит диспетчер.':scene[1],button(q.bricks?'Начать миссию':'К первой проверке','advance','','','primary'));
if(q.stage==='check'){const h=state.party[q.roller];return story(q.scene,scene[2],'Проверку проходит '+esc(h.name),`Порог ${q.dc} · d20`,q.roll===null?diceControls('quest'):`<p>Бросок ${q.roll}: ${q.success?'успех':'осложнение'}</p>${button('Продолжить','advance')}${!q.rerolled&&state.stones>0?button('Перебросить · 1 заряд','reroll'):''}`);}
if(q.stage==='outcome')return story(q.success?10:11,q.success?'ПРОВЕРКА ПРОЙДЕНА':'ПРОВЕРКА НЕ ПРОЙДЕНА',q.tool?esc(q.tool)+' — успешный обход':`${q.roll} против ${q.dc}`,q.success?'Вы выходите из тени раньше, чем противник успевает собрать Ци.':'Вас замечают на подходе. Волна Ци сбивает отряд с ног.',button('Начать бой','advance','','','primary'));
if(q.stage==='interlude')return story((q.scene+1)%10,'ПУТЬ ПРОДОЛЖАЕТСЯ','След ведёт глубже','За первым рубежом на стене ещё тлеет след от удара. Впереди кто-то негромко зовёт подкрепление.',button('Продолжить путь','advance','','','primary'));
if(q.stage==='encounter'){const npc=E.NPCS[q.npc];return story(npc.tile,'ВСТРЕЧА',npc.name,npc.text+` Награды: ${(q.drops||[]).map(d=>esc(state.party[d.owner].name)+' — '+esc(d.item.name)).join('; ')}.`,button('Выслушать дальше','advance','','','primary'));}
if(q.stage==='decision')return story(9,'НЕОБЯЗАТЕЛЬНЫЙ ФИНАЛ','Источник ещё активен','Шлюз ещё под напряжением. Из рации доносится голос пилота. «Я могу забрать вас сейчас. Дольше ждать не смогу».',button('Войти в шлюз','advance','','','primary')+button('Вернуться с наградой','leave'));
if(q.stage==='tournamentLore'){const round=q.battleIndex;return story(14,'КУБОК БЮРО / '+['ОТБОР','ПОЛУФИНАЛ','ФИНАЛ'][round],['Первый выход','Трибуны запомнили вас','Последний рубеж'][round],['Судья проверяет печать на ваших браслетах. На другом конце арены разминается чемпион прошлогоднего кубка.','Секундант перетягивает вам запястье. «Они видели наш первый бой. На ту же уловку дважды не попадутся».','На трибунах гаснет свет. В круге прожектора чемпион снимает капюшон и коротко кланяется. Звенит гонг.'][round],button('Выйти на арену','advance','','','primary'));}
return story(q.stage==='defeat'?11:10,q.stage==='defeat'?'ЭВАКУАЦИЯ':'МИССИЯ ВЫПОЛНЕНА',q.stage==='defeat'?'Бюро забирает раненых':'Отряд возвращается в Бюро',`Заработано по ${q.earned} крипты каждому участнику. ${q.stage==='defeat'?esc(q.reason||'Операция завершилась неудачей.')+' '+(q.kind==='tournament'?'Снаряжение сохранено.':'Деньги и вещи в шкафу сохранены.'):'Диспетчер ставит печать на отчёте. «С возвращением, Спектры». '+(q.drops||[]).map(d=>esc(state.party[d.owner].name)+': '+esc(d.item.name)).join('; ')}`,button('Вернуться на базу','leave','','','primary'));}
const statusTypes=[
 ['wound','Рана'],['burn','Горение','charge'],['weak','Ослабление'],['mark','Метка'],['seal','Подавление'],['drain','Иссушение'],
 ['fracture','Пробой брони'],['stun','Оглушение'],['lock','Печать'],['charge','Заряд','bomb'],['tag','Маячок'],['smoke','Дым'],
 ['bleed','Кровотечение'],['extraHp','Дополнительные HP','ana'],['teamGuard','Защита отряда'],['teamAttack','Атака отряда'],['veil','Завеса'],['ins','Точность'],
 ['crit','Линза фокуса'],['vamp','Кровавый кристалл'],['serum','Сыворотка'],['control','Контроль'],['vulnerable','Уязвимость'],['barrier','Барьер'],
 ['barT','Время барьера'],['regen','Лечение'],['reflect','Отражение'],['frenzy','Натиск'],['rage','Ярость'],['leech','Лечение ударом'],
 ['dry','Ци исчерпана'],['noQi','Ци подавлена'],['out','Выбыл'],['venomDmg','Отравление'],['snare','Обездвиживание'],['guard','Блок']
];
function statuses(f){
 const rows=[];
 function add(k,value,description){
  const n=statusTypes.findIndex(x=>x[0]===k),[,name,id=k]=statusTypes[n]||[k,k];
  const info=description||E.EFFECTS.find(x=>x[0]===id)?.[2]||E.CONSUMABLES.find(x=>x.id===id)?.desc||'';
  const unit=['extraHp','barrier','venomDmg'].includes(k)?' HP':['teamGuard','teamAttack','guard'].includes(k)?'%':'';
  const count=typeof value==='number'&&value>0&&!['ins','crit','vamp','veil','serum','leech','reflect','control'].includes(k)?value:'';
  rows.push({k,count,n:n<0?33:n,label:name+(typeof value==='number'?' · '+value+unit:''),info});
 }
 if(f.hp<=0){add('out');return rows}
 if(f.noQi)add('noQi');
 else if(f.skipped?.includes('Ци')||f.qi===0&&(f.weapon||f.qiSpent))add('dry',null,'Пропуск хода восстанавливает 20 Ци.');
 if(f.skipped?.includes('Оглушение')&&!f.stun)add('stun',null,'Ход пропущен.');
 for(const [k] of statusTypes.slice(0,14).concat(statusTypes.slice(33)))if(f[k]>0)add(k,f[k],k==='bleed'?'Урон в начале хода — '+(8*f[k])+' HP.':k==='stun'?'Боец пропускает ход.':'');
 for(const [k,v] of Object.entries(f.effects||{}))if(v>0&&k!=='barT')add(k==='seal'?'control':k,v,k==='barrier'?'Поглощает урон.'+(f.effects.barT?' Осталось ходов противника — '+f.effects.barT+'.':''):'');
 rows.sort((a,b)=>['barrier','bleed'].includes(b.k)-['barrier','bleed'].includes(a.k));
 return rows;
}
function statusArt({n,label,count,k}){
 return `<i class="effect64 ${k==='barrier'?'hp65':''}" title="${esc(label)}" aria-hidden="true" style="background-position:${n%6*20}% ${Math.floor(n/6)*20}%">${count!==''?`<span>${count}${k==='barrier'?'<small>HP</small>':''}</span>`: ''}</i>`;
}
function statusStrip(f,watch=false){
 const rows=statuses(f);if(!rows.length)return '';
 const tag=watch?'span':'button',more=rows.length>5,labels=esc(rows.map(x=>x.label).join(', '));
 return `<${tag} class="effects64" ${watch?'':'type="button" data-ex="battleTab" data-value="log"'} aria-label="${labels}" title="${labels}">${rows.slice(0,more?4:5).map(statusArt).join('')}${more?'<small>+'+(rows.length-4)+'</small>':''}</${tag}>`;
}
function effectLog(f){
 const rows=statuses(f);
 const block=Number.isInteger(f.defUses)?' · Следующий блок '+E.guardPercent(f.defUses)+'%':'';
 return '<section class="summary64"><strong>'+esc(f.name)+'</strong>'+(E.STANCES[f.stance]?' · '+E.STANCES[f.stance].name:'')+block+rows.map(x=>'<div>'+statusArt(x)+'<span><b>'+esc(x.label)+'</b> '+esc(x.info)+'</span></div>').join('')+'</section>';
}
function fightLog(q,pair,m){
 return '<div class="ex-battle-log" aria-live="polite">'+(q.initiative?'<p class="initiative65">'+esc(q.initiative)+'</p>':'')+effectLog(pair.left)+effectLog(pair.right)+(q.seven?'<p>'+esc(q.enemy.ability||'')+'</p>':'')+gmEquipment(q.enemy||{})+(m?'<p>Карта '+(m.maps.length+1)+' · Нокаут сохраняет экипировку</p>':'')+q.log.filter(x=>x!==q.initiative).reverse().map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>';
}
function loadoutRow(pair){
 return '<div class="loadout64">'+['left','right'].map(side=>{
  const f=pair[side];
  return '<div class="'+side+'" aria-label="'+esc(f.name)+'">'+battleTools(f,side)+(Number.isInteger(f.defUses)?'<button class="block64" type="button" data-ex="battleTab" data-value="log" title="Следующий блок '+E.guardPercent(f.defUses)+'%">'+shieldIcons(f)+'</button>':'')+'</div>';
 }).join('')+'</div>';
}
function battleSlots(f){
 const gear=f.equipment||f.loadout||f,idx=E.EFFECTS.findIndex(row=>row[0]===f.skill?.eff);
 const slots=['weapon','jacket'].map((key,i)=>{
  const item=gear[key],label=i?'Куртка':'Оружие';
  if(!item?.slot)return {label,art:i?'♢':'⚔',text:i?'Куртка отсутствует':'Нет экипированного оружия'};
  const w=E.WEAPONS.find(w=>w.id===item.type),tier=item.tier||0;
  const lines=[item.customDesc||item.desc,...E.affixText(item)];
  if(i)lines.unshift('HP +'+(E.grade(item)*6)+' · защита +'+(E.grade(item)+(item.variant?6:0)));
  else lines.unshift('Базовый урон '+((w?.damage??30)+Math.round(E.grade(item)*1.5))+' · крит '+((w?.crit??10)+Math.round(E.grade(item)/4)+(item.variant?5:0))+'% · урон крита '+((w?.critDamage??160)+Math.round(E.grade(item)*1.25))+'%',w?.desc,item.variant?'Урон +6%':'',item.legendary?'Урон +15%':'');
  if(f.weapon&&f.jacket){const st=E.stats(f);lines.push(i?'У бойца '+st.hp+' HP · защита '+st.defense:'Урон бойца '+st.damage+' · крит '+st.crit+'% · урон крита '+st.critDamage+'%')}
  else lines.push(i?'Броня бойца '+f.armor:'Урон бойца '+f.damage);
  return {label:item.customName||item.name||label,art:iconArt(item),text:lines.filter(Boolean).join('\n')};
 });
 slots.push(idx>=0?{label:E.EFFECTS[idx][1],art:markIcon(idx),text:E.skillInfo(f.skill.eff,gear.jacket)}:
 {label:'Особенность',art:'✦',text:f.ability||f.intent||f.npc?.ability||'Нет активного эффекта'});
 return slots;
}
function battleTools(f,side){
 return '<div class="tools850">'+battleSlots(f).map((slot,i)=>'<button type="button" aria-label="'+esc(slot.label)+'" data-ex="battleInfo" data-value="'+side+'|'+i+'">'+slot.art+'</button>').join('')+'</div>';
}
function inspectBattle(v){
 const [side,i]=v.split('|'),q=state.quest;
 const f=q.watch?(playback?.before.quest.watch||q.watch).fighters[+side]:V.combatants(state)[side];
 if(!f)return;
 const info=battleSlots(f)[i],modal=document.createElement('dialog');
 clearTimeout(timer);
 inspecting=true;modal.className='inspect850';
 modal.innerHTML='<small>'+esc(f.name)+'</small><div>'+info.art+'</div><h3>'+esc(info.label)+'</h3><p>'+esc(info.text)+'</p><form method="dialog"><button class="ex-btn primary">Закрыть</button></form>';
 root.appendChild(modal);
 modal.addEventListener('close',()=>{modal.remove();inspecting=false;if(finishPending){finishPending=false;finishPlayback()}else schedule()},{once:true});
 modal.showModal();
}
function shieldIcons(h){
 const left=Math.max(0,3-(h.defUses||0));
 return '<span class="ex-shields" aria-label="Блоков по 90% осталось '+left+' из 3">'+[0,1,2].map(n=>'<i class="'+(n<left?'ready':'spent')+'"></i>').join('')+'</span>';
}
function gmEquipment(e){
 if(e.art&&e.ability)return '<p>'+esc(e.ability)+'</p>';
 if(!e.equipment)return '';
 return Object.values(e.equipment).map(item=>'<p data-rank="'+E.RANKS[item.tier].id+'">'+iconArt(item)+esc(item.name)+'</p>').join('');
}
function battleRoster(q,can){
 if(q.relay||q.watch||(!q.teams&&!q.foes&&(!q.squad?.length||q.squad.length<2||q.tournamentMatch)))return '';
 const teams=q.teams||[E.squadParty(state),q.foes||[q.enemy]];
 const pos=q.teams?q.positions:[q.squad.indexOf(state.active),q.foeIndex||0];
 const side=q.teams?q.side:0,active=q.teams?side:q.turn==='boss'?1:0;
 const own=q.teams?(q.turn==='party'?side:teams.findIndex(t=>t.some(f=>f.owner!=null))):0;
 const enabled=can&&!auto;
 return '<section class="roster67" aria-label="Составы и здоровье">'+teams.map((team,i)=>{
  const aiming=enabled&&i!==side,live=team.filter(f=>f.hp>0).length;
  return '<div><header>'+(aiming?'Выберите цель':i===own?'Ваша партия':'Противники')+' <small>'+live+'/'+team.length+'</small></header>'+team.map((f,j)=>{
   const hp=Math.max(0,Math.round(f.hp)),max=f.maxHp||E.stats(f).hp,marked=pos[i]===j&&hp>0;
   const switchHero=!q.teams&&i===0&&enabled&&!q.acted.includes(q.squad[j]);
   const target=aiming&&hp>0;
   const name=esc(f.name),txt=hp?hp+' / '+max+' HP':'Выбыл';
   const label=(target?'Цель · ':switchHero?'Выбрать бойца · ':'')+name+' · '+txt;
   const attrs=target?'data-ex="target67" data-value="'+j+'" aria-pressed="'+marked+'"':switchHero&&hp?'data-ex="select" data-value="'+q.squad[j]+'"':'disabled';
   return '<button type="button" class="'+(hp?marked?i===active?'actor':'marked':'':'down')+'" '+attrs+' aria-label="'+label+'"><span>'+(marked?i===active?'▶ ':'◎ ':'')+name+'</span><b>'+txt+'</b><i style="width:'+Math.min(100,hp*100/max)+'%"></i></button>';
  }).join('')+'</div>';
 }).join('')+'</section>';
}
function battle(){if(playback?.ending)return victoryView(playback.ending);const q=state.quest,duel=!!q.tournamentMatch,h=duel?q.duel[q.side]:state.party[state.active],can=q.turn==='party'&&!playback&&(duel||!q.acted.includes(state.active)&&E.squadParty(state).includes(h)),cost=h.weapon.type==='ring'?5:0;
 const pair=V?V.combatants(state):{left:h,right:q.enemy},t=duel&&!q.regulars?state.tournaments.find(t=>t.id===q.tournamentId):null,m=t?.matches.find(m=>m.id===q.tournamentMatch);
 const bars=(f,side)=>{
  const maxHp=f.maxHp||(f.weapon?E.stats(f).hp:f.hp);
  const ownRank=duel?E.careerRank(f):f.npc?.class||f.class||(f.weapon?E.rankOf(f):E.RANKS[Math.min(q.rank,3)]?.id);
  const rank=ownRank==='S+'||f.sevenRank?'S+':ownRank==='Мастер'?'S':ownRank?.[0];
  if(V){const hud=V.fighterHud({...f,maxHp,...(duel?{rating:f.rating??0}:{})},side,rank,'',statusStrip(f));return hud;}
  return '<div class="ex-hud '+side+'">'+esc(f.name)+' · '+esc(rank)+meter(f.hp,maxHp,'hp')+meter(f.qi||0,100,'qi')+'</div>';
 };
 const actions=[button((V?.attackIcon?.(h.weapon.type)||'')+E.attackLabel(h),'action','attack',!can,'primary'),button(rune(h.flowIcon||'🌀')+' '+esc(h.impulseName)+' · '+(20-cost),'action','qi',!can||!!h.lock||h.qi<20-cost),button(dossierIcon(h)+' '+esc(h.skill.name)+' · '+(25-cost),'action','skill',!can||!!h.lock||h.qi<25-cost||!!h.effects.seal),button(rune(h.ultimate.icon)+' '+esc(h.ultimate.name)+' · '+(70-cost),'action','super',!can||!!h.lock||h.qi<70-cost||h.ult||!!h.effects.seal),button('Блок '+String(E.guardPercent(h.defUses)).replace('.',',')+'%','action','guard',!can),button('Медитация +40 Ци','action', 'focus',!can||h.noQi)].join('');
 const itemButton=(id,i,storage=false)=>{const it=E.CONSUMABLES.find(x=>x.id===id);const reason=E.blockedItem(h,id,storage?'storage':'pack');
 return button(iconArt(id)+'<span>'+esc(it.name)+(storage?' ×'+h.storage.filter(x=>x===id).length:'')+(it.team?' · отряд':'')+' · '+(reason?esc(reason):it.quick?'Без потери хода':'За ход')+'<small>'+esc(it.desc)+'</small></span>',storage?'useWardrobe':duel?'duelItem':'useItem',storage||duel?id:i,!can||!!reason);};
 const items=(h.pack.map((id,i)=>itemButton(id,i)).join('')||'<p class="ex-muted">Рюкзак пуст</p>');
 const arena=E.battleArena(state);return `<section class="ex-battle-v8" data-arena="${arena}"><div class="ex-battle-strip"><div><span class="ex-kicker">${q.seven?'СЕМЁРКА · '+esc(q.enemy.role)+' · '+esc(q.enemy.alias)+' · S+':q.regulars?'ГМ · Отряд ренегатов · '+q.teams.map(team=>team.filter(f=>f.hp>0).length).join(' × '):state.sandbox?'ГМ · РАНГ '+E.RANKS[q.rank].id+(q.enemy.gmTeam?' · <img width="24" height="24" src="img/team/'+esc(q.enemy.gmTeam[1])+'.webp?v=869" alt=""> '+esc(q.enemy.gmTeam[0]):''):demoTargets?'Демо · 3 × 3 · Без сохранения':hudDemo?'Демо · Эффекты в бою · BO1':training?'Тренировка · без сохранения':duel?esc(t.name)+' · BO'+m.bo+(q.teams?q.relay?' · 1×1':' · общий бой':''):'ОПЕРАЦИЯ · РАНГ '+E.RANKS[q.rank].id}</span><b role="status">${duel&&!q.regulars?m.score.join(' : ')+' · ':''}Раунд ${q.round} · ${playback?(playback.plan.action==='tired'?'Пропуск хода':'Действие'):(!duel&&q.turn==='boss'&&(q.enemy.stun||q.enemy.qiSpent)?'Противник пропускает ход':(can?'Ход: '+esc(h.name):'Ход противника'))}</b></div><div>${button(auto?'Стоп':'Автобой','auto','',!!playback)}${button(duel&&!q.regulars?'Досчитать карту':'Досчитать бой','fast','',!!playback)}</div></div><div class="ex-stage-v8">${bars(pair.left,'left')}${bars(pair.right,'right')}<canvas id="ex-combat-canvas" aria-label="Бой: ${esc(pair.left.name)} против ${esc(pair.right.name)}"></canvas><span class="ex-arena-caption">${arena==='forest'?'БЮРО / ЛЕСНАЯ ЗОНА':state.induction?'БЮРО / ВСТУПИТЕЛЬНЫЙ ТУРНИР':'БЮРО / АРЕНА '+state.region.toUpperCase()}</span></div>${loadoutRow(pair)}${battleRoster(q,can)}<aside class="ex-command-v8"><div class="ex-command-name"><span class="ex-kicker">${esc(h.name)}</span>${weaponTag(h.weapon)}</div><nav class="ex-battle-tabs" aria-label="Боевые команды">${[['actions','Приёмы'],['items','Рюкзак '+E.packSize(h)],['log','Ход боя']].map(([key,title])=>button(title,'battleTab',key,!!playback,battleTab===key?'chosen':'')).join('')}</nav><div class="ex-command-content">${battleTab==='items'?'<div class="ex-item-actions">'+items+'</div>':battleTab==='log'?fightLog(q,pair,m):`<div class="ex-stances">${Object.entries(E.STANCES).map(([key,v])=>button(v.name,'stance',key,!can,h.stance===key?'chosen':'')).join('')}</div><div class="ex-actions">${actions}</div><details class="ex-move-help"><summary>Эффекты и стойка</summary><p>${h.noQi?'Цы подавлена. Доступны обычные атаки, блок и предметы.':'Блок даёт 10 Ци. В начале каждого следующего хода вы получаете +'+E.qiRate(h)+' Ци.'} Первые три блока поглощают 90% урона, затем 60%, 30%, 15%, 7,5% и по 5% до конца боя.</p><p>${esc(E.skillInfo(h.skill.eff,h.jacket))}</p><p>${h.stance==='rage'?'5 ударов по 25%; получаемый урон +25%.':h.stance==='bal'?'Один удар полной силы; получаемый урон +10%.':'Удар на 70%; получаемый урон −25%.'}</p></details>`}</div><div class="ex-battle-exits">${!duel&&q.enemy.objects?button('Разрушить опору · '+q.enemy.objects,'object','',!can):''}${state.sandbox?button('Завершить сцену','gmExit'):duel?(t.intro?'':button('Сдать карту','tournamentSurrender','',!can)):q.missionId?button('Отступить','retreat','',!can):''}</div></aside><div class="ex-battle-bottom">${hudDemo?'':previewAssistant?'<p>Тренировка с рюкзаком · Без сохранения</p>':training?'<p>Для проверки начните с «Сотрясающего удара» без предметов. Первый бросок задан для оглушения. <a class="ex-lab-link" href="?demo=combat">Заново</a></p>':q.foes||q.teams&&!q.relay||!duel&&q.squad?.length>1?'':q.teams?'<div class="sides848">'+q.teams.map((team,i)=>'<div>'+team.map((f,j)=>'<span class="'+(f.hp<=0?'out':q.positions[i]===j?'live':'')+'">'+esc(f.name)+' · '+(f.hp<=0?'Выбыл':q.relay&&j>q.positions[i]?'в резерве':f.hp+' HP')+'</span>').join('')+'</div>').join('')+'</div>':duel?'':party()}</div></section>`;
}

function preparation(){const o=state.board[state.preparing],selected=state.registration&&(o.missionId?state.registration.offer.missionId===o.missionId:state.registration.offer.weeklyId===o.weeklyId)?state.registration.squad:[state.active];return `<section class="ex-panel"><span class="ex-kicker">РАНГ ${E.RANKS[o.rank].id}</span><h2>Запись на миссию</h2><h3>${esc(o.title)}</h3>${o.d?'<p>'+esc(o.description)+'</p>':''}<small>Базовая оплата · ${Math.round(E.CONTRACT_PAY[o.rank]*E.mods(state).coins)} крипты каждому</small><br><small>+ ${E.MISSION_RATING[o.rank]} рейтинга · ${clock} 1 действие каждого участника</small><form id="ex-launch">${state.party.map((h,i)=>`<label class="ex-invite"><input type="checkbox" name="squad" value="${i}" ${selected.includes(i)?'checked':''}> ${esc(h.name)} · ${h.actions}/${E.actionLimit(state,h)} действия</label>`).join('')}<button class="ex-btn primary" type="submit">${clock} Записаться на конец недели</button></form>${button('Назад к заданиям','backBoard')}</section>`;}

function lore(){return database()+ `<section class="ex-panel"><h2>Мир Спектров · 2170</h2><p>Камень пробуждает Ци, которая уже заложена в человеке. Бюро регистрирует Спектров и организует официальные поединки на защищённых аренах.</p>${state.lore.map(n=>`<h3>${esc(n.title)}</h3><p>${esc(n.text)+'<p class="ex-world-detail">'+esc(E.missionDetail(state))+'</p>'}</p>`).join('')||'<p>Истории оружия откроются с кубками регионов.</p>'}</section>`;}
function packs(){const h=state.party[state.active],battle=state.quest?.stage==='battle',i=Math.min(packSelected,Math.max(0,h.pack.length-1)),id=h.pack[i],it=E.ITEMS.find(x=>x.id===id),members=state.quest?.squad||state.party.map((_,j)=>j);return `<section class="ex-panel"><h2>Сумка ${esc(h.name)}</h2>${!state.quest?E.bagOf(h)?'<div class="worn851">'+logisticsArt(E.bagOf(h).art,E.bagOf(h).name)+E.bagOf(h).name+'</div>':streetArt('bag','Походная сумка'):''}<div class="ex-bag-owners">${members.map(j=>`<button data-ex="select" data-value="${j}" class="ex-btn ${j===state.active?'chosen':''}" ${battle?'disabled':''}>${face(state.party[j])}${esc(state.party[j].name)}<small>${E.packSize(state.party[j])}/${state.party[j].capacity}</small></button>`).join('')}</div><div class="ex-player-power"><span>Вместимость</span><b>${E.packSize(h)}/${h.capacity}</b></div>${meter(E.packSize(h),h.capacity,'qi')}<div class="ex-bag-grid">${Array.from({length:h.capacity},(_,j)=>h.pack[j]?`<button data-ex="packSelected" data-value="${j}" class="${j===i?'chosen':''}">${iconArt(h.pack[j])}<small>${esc(E.ITEMS.find(x=>x.id===h.pack[j])?.name)}</small></button>`:h.carry?.[j-h.pack.length]?'<div class="ex-item">'+iconArt(h.carry[j-h.pack.length])+'</div>':'<div class="ex-empty-slot">+</div>').join('')}</div>${(h.carry||[]).map((x,n)=>`<article class="ex-item">${iconArt(x)}<b>${esc(x.name)}</b><small>${E.affixText(x).map(esc).join(' · ')}</small>${state.quest?'':button('Надеть','wearCarry',n)+button('В шкаф','carry',n)}</article>`).join('')}${it?`<div class="ex-item"><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p>${!state.quest?button('В шкаф','unpack',i):!battle?button('Использовать','useItem',i):''}${members.filter(j=>j!==state.active).length&&!battle?`<form class="ex-transfer" data-index="${i}"><label>Передать кому<select name="target">${members.filter(j=>j!==state.active).map(j=>`<option value="${j}">${esc(state.party[j].name)} · ${E.packSize(state.party[j])}/${state.party[j].capacity}</option>`).join('')}</select></label><button class="ex-btn primary">Передать предмет</button></form>`:''}</div>`:''}${!state.quest?button('Открыть шкаф','openWardrobe'):''}${button(state.quest?'Вернуться к миссии':'Закрыть сумку','packsClose','','','primary')}${!state.quest?`<details class="ex-advanced" ${state.weekPhase==='preparation'?'open':''}><summary>Взять предметы из шкафа</summary>${h.storage.map((id,j)=>`<div class="ex-inventory">${iconArt(id)}<span>${esc(E.ITEMS.find(x=>x.id===id)?.name)}<small> · В шкафу ${E.stockCount(h,id)}/10</small></span>${button('В сумку','pack',j,E.packSize(h)>=h.capacity)}</div>`).join('')}</details>`:''}</section>`;}

let computerPage='news';
function computer(){
 const journal=computerPage==='journal';
 const articles=journal?state.history.map(x=>`<article><small>${calendarLabel(x.day||state.week)}</small><h3>${esc(x.title)}</h3><p>${esc(x.result)}</p></article>`).join(''):
 (state.news||[]).map(n=>`<article><small>${calendarLabel(n.week)}</small><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${n.event&&!n.claimed?button(n.event==='spar'?'Официальный спарринг · действие каждого и взнос':'Участвовать · 1 действие','news',n.id):''}</article>`).join('');
 return `<section class="ex-panel ex-computer">${streetArt('computer','Компьютер')}<nav>
 ${button('Новости','computerPage','news',false,journal?'':'chosen')}${button('Журнал','computerPage','journal',false,journal?'chosen':'')}${button('Почта','activityPrompt','mail')}</nav>
 <span class="ex-kicker">${journal?'ХРОНИКА СЕЗОНА':'ГАЗЕТА СПЕКТРОВ'} · ${calendarLabel(state.week)}</span>
 ${articles||'<p>'+(journal?'В журнале ещё нет записей.':'Свежий выпуск пока не вышел.')+'</p>'}
 ${button('В комнату','room')}</section>`;
}
function activity(){const a=state.event;return story(a.ok?10:11,a.ok?'УСПЕХ':'ОПЫТ ПОЛУЧЕН',`${esc(a.name)} · d20: ${a.roll}`,`${a.ok?'Действие прошло удачно.':'Не всё получилось, но попытка была полезной.'} Получено ${a.xp} опыта и ${a.coins} крипты. Порог проверки: ${a.dc}.`,button('На базу','room','','','primary'));}
function auctionSetting(){return button('NPC на аукционе: '+(state.auction?.enabled===false?'выкл.':'вкл.'),'auctionToggle');}
function auctionView(){const a=E.auctionState(state),h=state.party[state.active];return `<section class="ex-panel">${streetArt('shop')}<h2>Аукцион</h2>${auctionSetting()}<p>Баланс: ${h.coins} крипты</p><div class="ex-wardrobe-grid">${a.lots.map(l=>`<article class="ex-inventory tier-${l.item.tier}">${iconArt(l.item)}<span><b>${esc(l.item.name)}</b><small>${esc(l.seller)} · ${l.price} крипты</small><small>${E.affixText(l.item).map(esc).join(' · ')}</small></span>${l.owner===state.active?button('Снять','auctionRemove',l.id):button('Купить','auctionBuy',l.id,E.availableCoins(h)<l.price)}</article>`).join('')||'<p>Лотов пока нет</p>'}</div>${button('Выставить из шкафа','gear')}${a.last?'<p>'+esc(a.last)+'</p>':''}</section>`;}
function dialogView(){if(dialog?.type==='auctionList'){const it=state.party[state.active].bag[auctionIndex];if(!it)return '';return `<div class="ex-overlay"><section class="ex-dialog ex-panel"><h2>Выставить лот</h2>${iconArt(it)}<p>${esc(it.name)}</p><form id="ex-auction-list"><label>Цена в крипте<input name="price" type="number" min="1" max="1000000" required value="${Math.max(1,it.price||100)}"></label><p>Комиссия 5% при продаже · срок 2 недели</p><button class="ex-btn primary" type="submit">Выставить</button></form>${button('Отмена','close')}</section></div>`;}if(!dialog)return '';let body='';if(dialog.type==='surrender'){body='<h2>Сдать текущую карту?</h2><p>Соперник получит одно очко в серии. Экипировка сохранится.</p>'+button('Сдать карту','confirmSurrender');}else if(dialog.type==='test'){body='<h2>Тестовая партия</h2><p>Сохраним текущую партию отдельно внутри сохранения. Выдадим лицензию B, экипировку и по одному расходнику каждого вида. После проверки можно вернуть исходную партию. Тестовые числа — временный баланс.</p>'+[1,2,3,4].map(r=>button('Подготовить к рангу '+E.RANKS[r].id,'testParty',r)).join('');}else if(dialog.type==='activity'){const names={train:'Тренировка',rest:'Отдых',mail:'Разобрать почту'};body=`<h2>${names[dialog.key]}</h2><p>${esc(state.party[state.active].name)} · 1 действие. Успех: 12 опыта и 20 крипты; провал: 4 опыта и 5 крипты. Порог: ${dialog.key==='train'?12:dialog.key==='mail'?10:8}.</p>${diceControls(dialog.key)}`;}else if(dialog.type==='season')body='<h2>Завершить сезон?</h2><p>Временное влияние Бюро, корпораций и подполья вернётся к исходному значению. События останутся в хронике. Герои, предметы, деньги и опыт сохранятся.</p>'+button('Начать новый сезон','season');else if(dialog.type==='day')body='<h2>Завершить день?</h2><p>Оставшиеся действия сгорят. На следующий день у каждого снова будет три.</p>'+button('Начать следующий день','day','','','primary');else if(dialog.type==='reset')body='<h2>Создать новую партию?</h2><p>Это заменит сохранение только этого режима Spectr2.</p>'+button('Создать новую','reset');else if(dialog.type==='abandon')body='<h2>Прервать операцию?</h2><p>На заданиях C–S при полной отключке полевой отряд потеряет надетое снаряжение и содержимое рюкзаков. Отмена D-поручения безопасна. Вещи в шкафу и деньги сохранятся. На турнире потерь снаряжения нет.</p>'+button('Эвакуироваться','abandon');else body='<h2>Кубок Бюро</h2><p>Три боя с сюжетными вступлениями. Партия действует вместе, здоровье между раундами сохраняется. Стоимость: по одному действию каждому.</p>'+button('С наблюдателем · 15 крипты с героя','tournament','official',false,'primary')+button('Без наблюдателя · бесплатно','tournament','unofficial');return `<div class="ex-overlay"><section class="ex-dialog" role="dialog" aria-modal="true" aria-label="Подтверждение действия">${button('Закрыть','close','','','ex-close')}${state.quest?storyFaces():face(state.party[state.active])}${body}</section></div>`;}
function database(){return `<section class="ex-panel"><h2>База данных Бюро</h2><p>2170 год. Камень будит Ци. Рейтинг и медийность — разные показатели. Арбитры носят белую военную форму; перчатка применяется только после боя. R обозначает статус ренегата, а не класс силы.</p><details><summary>Коул · Просто звоните Коулу</summary><p>Известный юрист, Спектр A+, отошедший от боёв. Помогает в переговорах с Бюро. Его помощь открывает вариант решения, но не гарантирует отмену последствий.</p></details>${E.WORLD.clans.map(c=>`<details><summary>${esc(c.region)} · ${esc(c.name)}</summary><p>${esc(c.bio)}</p></details>`).join('')}${[['Арбитры',E.WORLD.arbiters],['Ренегаты',E.WORLD.renegades]].map(([label,list])=>`<h3>${label}</h3>${list.map(n=>`<details class="ex-item"><summary>${esc(n.name)} · ${esc(n.class)} · ${esc(n.role)}</summary><p>${esc(n.region)} · ${esc(n.faction)}${n.alias?' · '+esc(n.alias):''}</p><p>${esc(n.uniform||'')}</p><p>${esc(n.bio)}</p><p><b>${esc(n.ability)}</b> · ${esc(n.detail||'')}</p><blockquote>${esc(n.quote)}</blockquote>${n.bounty?`<p>Награда: ${n.bounty} крипты на отряд при задержании в присутствии Арбитра.</p>`:''}<p>Состояние: ${esc(({detained:'Задержан',retreated:'Отступил',active:'На свободе'})[state.npcState?.[n.id]?.state]||'Нет подтверждённых сведений')}</p></details>`).join('')}`).join('')}</section>`;}
function campaignView(){const q=state.quest,n=E.storyNode(state);if(q.stage==='intro')return story(q.scene,'МИССИЯ '+E.RANKS[q.rank].id,esc(q.title),esc(n.text)+'<p class="ex-world-detail">'+esc(E.missionDetail(state))+'</p>',button('Осмотреться','advance'));if(q.stage==='complete'||q.stage==='defeat')return story(q.scene,q.stage==='defeat'?'МИССИЯ ПРЕРВАНА':q.partial?'ЧАСТИЧНОЕ ВЫПОЛНЕНИЕ':'МИССИЯ ВЫПОЛНЕНА',esc(q.title),esc(q.reason||q.result||'Отряд возвращается.')+`<p>Начислено по ${q.earned} крипты участникам. Награды уже в шкафу.</p><details><summary>Записи приключения</summary>${(q.storyLog||[]).map(x=>`<p>${esc(x.result)}</p>`).join('')}</details>`,button('Вернуться · события недели','leave'));if(q.stage==='settlement')return story(q.scene,'БЮРО','Урегулирование',esc(q.result),button('Принять · +5% медийности на 5 недель','settlement','accept')+(!q.publicized?button('Договориться на своих условиях · +10% к награде','settlement','persuade')+button('Опубликовать победу','settlement','publish'):'')+(q.escalationOffered&&(q.escalation||0)<2?button('Принять ответный бой','settlement','fight'):''));if(q.stage==='storyResult')return story(q.scene,'РАССКАЗЧИК',q.check?(q.check.ok?'Проверка пройдена':'Осложнение'):q.afterStory==='battle'?'Решение принято':'После столкновения',esc(q.result)+(q.check?`<p>${esc(state.party[q.check.hero].name)}: d20 ${q.check.roll} против ${q.check.dc}.</p>`:''),button(q.afterStory==='battle'?'Далее · бой':'Далее · следующее событие','advance'));
const form=n.mandatory?'':`<form id="ex-story"><label>Кто действует?<select name="hero">${q.squad.filter(i=>state.party[i].hp>0).map(i=>`<option value="${i}">${esc(state.party[i].name)}</option>`).join('')}</select></label><div class="ex-approaches ex-choice-buttons">${Object.entries(E.ROLE_SKILLS).map(([k,v],i)=>`<label><input type="radio" name="skill" value="${k}" ${i===0?'checked':''}>${esc(n.approaches?.[i]||'Подготовить решение')}<small>Порог ${E.storyDC(state,k)} · ${E.storyDC(state,k)<=10?'просто':E.storyDC(state,k)<=14?'обычно':'сложно'}</small></label>`).join('')}<label><input type="radio" name="skill" value="custom">Свой план<small>d20 · порог ${E.storyDC(state,'custom')}</small></label></div><label>d20<input name="dice" type="number" min="1" max="20" step="1" placeholder="Пусто — бросить в игре"></label><button class="ex-btn primary" type="submit">Выполнить проверку</button></form>`;
return story(q.scene,'ЭТАП '+(q.storyIndex+1)+' / '+(q.storyNodes||E.WORLD.missions.find(m=>m.id===q.missionId).nodes).length,esc(n.title),esc(n.text)+'<p class="ex-world-detail">'+esc(E.missionDetail(state))+'</p>',form+(n.cargoEncounter?button('Передать кейсы · без боя','surrenderCargo'):'')+(q.stage==='storyChoice'&&n.enemy?button(n.mandatory?'Вступить в бой':'Сразиться','storyFight'):'')+((n.arbiter||n.camp)&&!n.mandatory?button('Обратиться к Коулу · частичное выполнение','cole'):'')+`<p>${n.safe?'Учебное столкновение: вещи при поражении сохраняются.':'Риск потери снаряжения при разгроме отряда.'}</p>`);}


function weaponTag(item){
 if(!item||item.slot!=='weapon')return '';
 const name=item.customName||item.name||E.WEAPONS.find(w=>w.id===item.type)?.name||'Оружие';
 return `<span class="ex-weapon-tag" title="${esc(name)}">${iconArt(item)}<span>${esc(name)}</span></span>`;
}
function weaponCatalogue(){
 return `<details class="ex-weapon-catalogue"><summary>Все виды оружия · базовые характеристики</summary><div class="ex-weapon-catalogue-grid">${E.WEAPONS.map(w=>`<article>${iconArt({type:w.id,slot:'weapon',tier:0})}<div><b>${esc(w.name)}</b><small>Урон ${w.damage} · крит ${w.crit}%</small><p>${esc(w.desc)}</p></div></article>`).join('')}</div></details>`;
}
function seedRating(p){return p.rating??(p.human!=null?state.party[p.human]:p.fighter)?.rating??0}
function tourName(t,id){
 const p=E.TOURNAMENTS.participant(t,id);
 if(!p)return '';
 const local=p.human!=null,h=local?state.party[p.human]:p.fighter;
 const rating=seedRating(p),rank=p.startRank||E.careerRank({rating,strength:h?.strength});
 return `<span class="ex-entry ${local?'ex-human':''}" title="${esc(p.name)}">${face(h)||'<span class="ex-face ex-face-empty">?</span>'}<span class="ex-entry-id"><b>${esc(p.name)}${local?'<small> • Вы</small>':''}</b><span class="ex-entry-rating"><span class="ex-rank-badge" data-rank="${rank}" aria-label="Ранг ${rank}">${rank}</span><strong aria-label="Рейтинг ${rating}">${rating}</strong></span>${h?.strength!=null?'<small class="lg-power">Сила '+h.strength+'</small>':''}</span></span>`;
}
const eventInfo={
 elite:'16 бойцов · BO3, финал BO5. Победитель встречается с чемпионом в BO3.',
 duo:'8 дуэтов · сетка BO3 и титульный бой BO3.',
 trio:'8 троек · сетка BO3 и титульный бой BO3.',
 first:'16 бойцов · 5 раундов швейцарки BO1. Первые двое в полуфинале, места 3–6 играют плей-ин BO1. Дальше BO3, включая защиту пояса.',
 absolute:'Две недели. Сначала 4 группы по 5, два круга BO1. Затем вторые и третьи места играют плей-ин BO3. Победителей ждут лидеры других групп. Все серии до титула — BO3.'
};
const stageNames={last16:'1/8 финала',qual1:'Отбор · 100 → 50',qual2:'Отбор · 50 → 25',swiss:'Швейцарская система',groups:'Групповой этап',playin:'Плей-ин',quarter:'Четвертьфинал',semi:'Полуфинал',final:'Финал',title:'Бой за титул'};
function beltImage(k,size=''){
 const file={elite:'0',first:'1',absolute:'2',duo:'team_0',trio:'team_1'}[k];
 return file?'<img class="belt849 '+size+'" src="expedition/belt_'+file+'.webp" alt="'+esc(E.circuits[k].name)+'">':'';
}
function eventLobby(club){
 const list=state.tournaments||[];
 return '<section class="ex-panel events848">'+(club?'':button('‹ В Бюро','bureauHome'))+'<h2>'+(club?'Титулы клуба':'Командные турниры')+'</h2><p>Запись до конца недели старта · 1 действие с каждого. Свободные места в команде займут напарники из Бюро. '+(club?'Дуо и Трио сражаются всем составом. Выберите цель под ареной перед атакой. Когда у бойца заканчиваются HP, команда продолжает без него.':'Дуэли 1×1 в порядке заявки. Победитель остаётся, вместо выбывшего выходит следующий. Каждая дуэль начинается с полными HP и Ци.')+'</p>'+
 Object.entries(E.circuits).filter(([k,c])=>!!c.every===club).map(([k,c])=>{
  const previous=list.slice().reverse().find(t=>t.kind===k&&t.status==='complete');
  const active=list.find(t=>t.kind===k&&t.status==='active'),booked=(state.bookings||[]).filter(b=>b.k===k),belt=state.belts?.[k];
  const info=eventInfo[k]||(k.startsWith('cup')?'16 команд · на выбывание, все серии BO3.':'100 команд · два отбора BO1, пять раундов швейцарки BO1. Топ-4 в четвертьфинале BO3, места 5–12 в плей-ине BO1. Полуфиналы и финал BO5.');
  const when=active?'Следующий этап · '+calendarLabel(active.due):'Старт · '+calendarLabel(E.circuitDue(state,k));
  return '<details><summary>'+beltImage(k)+'<small>'+when+'</small><h3>'+c.name+'</h3>'+(belt?'♛ '+esc(belt.name):previous?'♛ '+esc(E.TOURNAMENTS.participant(previous,previous.winner)?.name):'')+'</summary><p>'+(c.every?c.every===1?'Каждую неделю. ':'Каждые '+c.every+' нед. ':'')+info+'</p><p>Победителям по '+E.CIRCUIT_PRIZE[k]+' крипты каждому.</p>'+
   (active?tourBracket(active):booked.map(b=>'<p>Заявка · '+b.ids.map(i=>esc(state.party[i].name)).join(' / ')+'</p>').join('')+
   state.party.map((h,i)=>{
    const champion=belt?.members.some(m=>m.human===i),taken=booked.some(b=>b.ids.includes(i));
    return '<label><input type="checkbox" data-team="'+k+'" value="'+i+'" '+(champion||taken||!h.actions?'disabled':'')+'>'+face(h)+esc(h.name)+(champion?' · защита титула':taken?' · в заявке':'')+'</label>';
   }).join('')+button('Записаться · до '+c.n+' чел.','bookCircuit',k,false,'primary'))+(previous?'<details><summary>Последний розыгрыш</summary>'+tourBracket(previous)+'</details>':'')+'</details>';
 }).join('')+'</section>';
}
function circuitView(t){
 const P=id=>E.TOURNAMENTS.participant(t,id),name=id=>esc(P(id).name);
 const ready=t.due<=state.week&&state.weekPhase==='tournaments';
 function card(m,play=false){
  return '<article><small>'+stageNames[m.stage]+(m.group!=null?' · '+(m.stage==='swiss'?m.group:GL[m.group]):'')+' · BO'+m.bo+'</small>'+
   [m.a,m.b].map((id,i)=>'<div class="'+(id===m.winner?'won':'')+'">'+(play?P(id).members.map(f=>face(f.human==null?E.circuitFace(f):state.party[f.human])).join(''):'')+'<span>'+name(id)+'</span><b>'+m.score[i]+'</b></div>').join('')+(play&&ready?button('Играть матч','tournamentMatch',t.id+'|'+m.id,false,'primary'):'')+'</article>';
 }
 const pending=E.TOURNAMENTS.pending(t).filter(m=>P(m.a).human!=null||P(m.b).human!=null);
 const table=rows=>rows.map((r,i)=>'<p>'+(i+1)+'. '+name(r.id)+' · '+r.wins+'–'+r.losses+'</p>').join('');
 return '<div class="events848">'+beltImage(t.kind,'arena849')+(t.holder?'<p>♛ Защищает титул · '+name(t.holder)+'</p>':'')+(t.challenger?'<p>Претендент · '+name(t.challenger)+'</p>':'')+
 pending.map(m=>card(m,true)).join('')+(t.winner?'<h3>Победа · '+name(t.winner)+'</h3>':'')+
 (t.sw?'<details><summary>Швейцарская таблица</summary>'+table(E.circuitRows(t))+'</details>':'')+
 (t.pools||[]).map((g,i)=>'<details><summary>Группа '+GL[i]+'</summary>'+table(E.TOURNAMENTS.table(t,g,'groups',i))+'</details>').join('')+
 [...new Set(t.matches.map(m=>m.stage))].reverse().map(stage=>'<details><summary>'+stageNames[stage]+'</summary>'+t.matches.filter(m=>m.stage===stage).map(m=>card(m)).join('')+'</details>').join('')+'</div>';
}
function tourBracket(t){if(t.circuit)return circuitView(t);
 if(!t.participants.length)return '';
 const T=E.TOURNAMENTS,played=t.matches.filter(m=>m.status==='done').length;
 const human=id=>T.participant(t,id)?.human!=null;
 const own=m=>human(m.a)||human(m.b);
 const ready=t.status==='active'&&t.due<=state.week&&(t.immediate?state.weekPhase==='actions':state.weekPhase==='tournaments');
 const upcoming=T.pending(t).filter(own);
 const rounds=t.matches.filter(m=>m.stage==='playoff');
 const size=rounds.filter(m=>m.round===1).length*2;
 const label=n=>({2:'Финал',4:'Полуфинал',8:'Четвертьфинал'})[n]||'1/'+n/2+' финала';
 const group=g=>'Группа '+String.fromCharCode(65+g);
 const stage=m=>t.kind==='ladder'?'Рейтинговый бой':m.stage==='bronze'?'Матч за 3-е место':m.stage==='upper'?'Верхняя сетка':m.stage==='lower'?'Нижняя сетка':m.stage==='final'?'Гранд-финал':m.stage==='groups'?group(m.group):m.stage==='swiss'?'Швейцарка · '+m.round+'/'+t.rounds:m.stage==='roundrobin'?'Круговой этап':label(size/2**(m.round-1));
 function card(m,caption,play=false,route=''){
  const done=m.status==='done',draw=done&&!m.winner;
  return `<article class="ex-pair ${own(m)?'ex-owned':''}"><header><span>${caption}</span><span>${draw?'Ничья':done?'Завершён':m.maps.length?'В игре':'Предстоит'} · BO${m.bo}</span></header>
   ${[m.a,m.b].map((id,i)=>`<div class="ex-side ${id===m.winner?'won':''}">${tourName(t,id)}${id===m.winner?'<span aria-label="Победа">✓</span>':''}<b>${done||m.maps.length?m.score[i]:'–'}</b></div>`).join('')}
   ${route?'<footer class="ex-bracket-route">'+route+'</footer>':''}${play&&ready?button(m.maps.length?'Продолжить серию':'Играть матч','tournamentMatch',t.id+'|'+m.id,false,'primary'):''}
  </article>`;
 }
 const table=(ids,phase,g,cut)=>{
  const swiss=phase==='swiss',rows=T.table(t,ids,phase,g);
  const finished=!t.matches.some(m=>m.stage===phase&&(g==null||m.group===g)&&m.status==='pending');
  return `<div class="ex-table-scroll"><table class="ex-standings"><thead><tr><th>№</th><th>Спектр</th><th>В–Н–П</th><th>Карты</th>${swiss?'<th title="Бухгольц">Бх</th>':''}<th>Очки</th></tr></thead><tbody>
  ${rows.map((r,i)=>`<tr class="${i<cut?'ex-qualified':''}"><td>${i+1}</td><td>${tourName(t,r.id)}</td><td>${r.wins}–${r.draws}–${r.losses}</td><td>${r.for}:${r.against}</td>${swiss?'<td>'+r.buchholz+'</td>':''}<td><b>${r.points}</b></td></tr>`).join('')}
  </tbody></table></div><p class="ex-legend">${cut?'Топ-'+cut+' · '+(finished?'вышли дальше':'зона выхода')+' · ':''}В–Н–П · победы, ничьи, поражения${swiss?' · Бх — сумма очков соперников':''}</p>`;
 };
 const panes=[];
 function add(title,content,current){panes.push({title,content,current});}
 const matchList=ms=>`<div class="ex-pairs">${ms.map((m,i)=>card(m,'Матч '+(i+1))).join('')}</div>`;
 for(const [g,ids] of (t.groupIds||[]).entries()){
  const ms=t.matches.filter(m=>m.stage==='groups'&&m.group===g);
  add(group(g),table(ids,'groups',g,t.qualify)+matchList(ms),t.phase==='groups'&&ms.some(m=>m===upcoming[0]));
 }
 if(t.swissIds){
  const rounds=Array.from({length:t.swissRound},(_,i)=>t.swissRound-i);
  add('Швейцарка',table(t.swissIds,'swiss',null,t.kind==='regional'?4:0)+rounds.map(r=>`<details ${r===t.swissRound?'open':''}><summary>Раунд ${r} из ${t.rounds}</summary>${matchList(t.matches.filter(m=>m.stage==='swiss'&&m.round===r))}</details>`).join(''),t.phase==='swiss'||t.status==='complete'&&!size);
 }
 if(t.matches.some(m=>m.stage==='bronze'))add('Матч за 3-е место',matchList(t.matches.filter(m=>m.stage==='bronze')),upcoming.some(m=>m.stage==='bronze'));
 if(t.format==='roundrobin')add('Круговой этап',table(t.participants.map(p=>p.id),'roundrobin',null,0)+matchList(t.matches),true);
 // One shared coordinate grid; the connectors are positioned from the same
 // row spans as the matches, so the next round always aligns to its feeders.
 const cell=(content,col,row,span=1)=>`<div class="ex-tree-node" style="grid-column:${col};grid-row:${row}/span ${span}">${content}</div>`;
 const connector=(col,row,span,kind='join')=>`<div aria-hidden="true" class="ex-tree-link ${kind}" style="grid-column:${col};grid-row:${row}/span ${span}"><i></i><i></i><i></i></div>`;
 const heading=(title,col)=>`<div class="ex-tree-heading" style="grid-column:${col};grid-row:1">${title}</div>`;
 const placeholder=(caption,bo,slots,route='')=>`<article class="ex-pair ex-future"><header><span>${caption}</span><span>BO${bo}</span></header>${slots.map(slot=>`<div class="ex-side ex-future-side">${slot}</div>`).join('')}${route?'<footer class="ex-bracket-route">'+route+'</footer>':''}</article>`;
 const layout=(cols,rows,html)=>`<p class="ex-tree-hint">Прокручивайте сетку вправо → · бирюзовым выделены ваши матчи</p><div class="ex-tree-scroll" tabindex="0" aria-label="Турнирная сетка"><div class="ex-tree" style="--cols:${cols};--rows:${rows};grid-template-columns:${cols===1?'232px':'repeat('+(cols-1)+',232px 34px) 232px'}">${html}</div></div>`;
 if(size){
  const count=Math.log2(size),rows=size/2;let html='';
  for(let n=size,r=1;n>=2;n/=2,r++){
   const col=2*r-1,span=2**(r-1),ms=rounds.filter(m=>m.round===r),previous=rounds.filter(m=>m.round===r-1);
   html+=heading(label(n),col);
   for(let j=0;j<n/2;j++){
    const m=ms[j],caption='Пара '+(j+1);
    const slots=[2*j,2*j+1].map(k=>previous[k]?.winner?tourName(t,previous[k].winner):'Победитель пары '+(k+1));
    html+=cell(m?card(m,caption):placeholder(caption,n===2?t.finalBo:t.format==='knockout'?t.bo:t.playoffBo,slots),col,2+j*span,span);
    if(r>1)html+=connector(col-1,2+j*span,span);
   }
  }
  add('Сетка плей-офф',layout(count,rows,html),t.phase==='playoff'||t.status==='complete');
 }
 if(t.format==='double'){
  const ms=t.matches, outcome=(m,win,fallback)=>m?.winner?tourName(t,win?m.winner:m.winner===m.a?m.b:m.a):fallback;
  const draw=(m,caption,bo,slots,route)=>m?card(m,caption,false,route):placeholder(caption,bo,slots,route);
  const win=(m,n)=>outcome(m,true,'Победитель '+n),lose=(m,n)=>outcome(m,false,'Проигравший '+n);
  let html=heading('Первый раунд',1)+heading('Финалы сеток',3)+heading('Гранд-финал',5);
  html+=cell(draw(ms[0],'Верхняя · U1',1,[],'Победитель → U3 · проигравший → L1'),1,2);
  html+=cell(draw(ms[1],'Верхняя · U2',1,[],'Победитель → U3 · проигравший → L1'),1,3);
  html+=connector(2,2,2);
  html+=cell(draw(ms[2],'Верхняя · U3',1,[win(ms[0],'U1'),win(ms[1],'U2')],'Проигравший → L2'),3,2,2);
  html+=cell(draw(ms[3],'Нижняя · L1',1,[lose(ms[0],'U1'),lose(ms[1],'U2')],'Победитель → L2'),1,4,2);
  html+=connector(2,4,2,'straight');
  html+=cell(draw(ms[4],'Нижняя · L2',1,[lose(ms[2],'U3'),win(ms[3],'L1')],'Победитель → гранд-финал'),3,4,2);
  html+=connector(4,2,4);
  html+=cell(draw(ms[5],'Гранд-финал',3,[win(ms[2],'U3'),win(ms[4],'L2')],''),5,2,4);
  add('Верхняя и нижняя сетки',layout(3,4,html),true);
 }
 const current=Math.max(0,panes.findIndex(x=>x.current));
 const next=upcoming.map((m,i)=>`<article class="tour-duel" ${i?'hidden':''}>
 <header>${stage(m)} · BO${m.bo}${ready?'':' · '+calendarLabel(t.due)}</header>
 <div class="tour-vs">${tourName(t,m.a)}<em>${m.maps.length?m.score.join(':'):'VS'}</em>${tourName(t,m.b)}</div>
 ${ready?button(m.maps.length?'Продолжить серию':'Играть матч','tournamentMatch',t.id+'|'+m.id,false,'primary'):''}</article>`).join('');
 const champ=t.winner?`<div class="ex-champion">★ Победитель ${tourName(t,t.winner)}</div>`:'';
 const lineup=t.participants.slice().sort((a,b)=>seedRating(b)-seedRating(a));
 const results=t.matches.filter(m=>m.status==='done'||m.maps.length).reverse();
 return `<div class="ex-bracket tour845">${champ}${next}
 ${upcoming.length>1?'<div class="tour-pick">'+upcoming.map((m,i)=>button('Матч '+(i+1),'tourPick',i,i===0)).join('')+'</div>':''}
 <div class="tour-buttons">${['Участники','Турнирная сетка','Результаты'].map((title,i)=>`<button type="button" class="ex-btn" data-ex="tourTab" data-value="${i}" aria-pressed="false">${title}</button>`).join('')}</div>
 <div data-tour-panel="0" hidden><h3>Участники · ${lineup.length}</h3>${lineup.map((p,i)=>`<div class="tour-seed"><em>${i+1}</em>${tourName(t,p.id)}</div>`).join('')}</div>
 <div data-tour-panel="2" hidden><h3>Сыграно матчей · ${played}</h3>${t.payouts?.length?'<div class="ex-weekly-prizes">'+t.payouts.map(p=>`<div><span>${p.place} · ${esc(p.name)}</span><b>+${p.coins} крипты · +${p.rating} рейтинга</b></div>`).join('')+'</div>':''}${results.map(m=>card(m,stage(m),false,m.maps.length>1?'Карты · '+m.maps.map(id=>esc(T.participant(t,id)?.name||'—')).join(' / '):'')).join('')||'<p>Пока нет сыгранных карт.</p>'}</div>
 <div data-tour-panel="1" hidden>
 <div class="ex-rounds" ${panes.length===1?'hidden':''} role="group" aria-label="Этапы турнира">${panes.map((p,i)=>`<button type="button" data-ex="roundPane" data-value="${i}" aria-pressed="${i===current}">${p.title}</button>`).join('')}</div>
 ${panes.map((p,i)=>`<div class="ex-round-pane" ${i===current?'':'hidden'}>${p.content}</div>`).join('')}</div></div>`;
}

function introActive(){return state?.tournaments?.find(t=>t.intro&&t.status==='active');}
function tournamentsView(signup=false){
 const active=(state.tournaments||[]).filter(t=>t.status==='active'&&t.due<=state.week&&(t.immediate?state.weekPhase==='actions':state.weekPhase==='tournaments'));
 if(!signup&&active.length)return active.map(t=>`<section class="ex-panel"><span class="ex-kicker">${calendarLabel(state.week)}</span><h2>${esc(t.name)}</h2>${t.intro?'<p>Приз победителю · 500 крипты</p>':''}${tourBracket(t)}</section>`).join('');
 const T=E.TOURNAMENTS,list=state.tournaments||[],open=state.weekPhase==='actions'&&(signup||!list.some(t=>t.immediate&&t.status==='active')),due=list.some(t=>t.status==='active'&&t.due<=state.week);const rules={rookie:'32 игрока · сетка BO1 · финал BO3 · вся сетка в конце недели. Кубок победителю.',semi:'16 игроков · 4 группы по 4 · круг BO2 в первую неделю · топ-2 в плей-офф BO1 во вторую · финал BO3 в третью.',regional:'20 игроков · 5 групп по 4 · круг BO2 в первую неделю · топ-2 в швейцарку BO1 (4 раунда) во вторую · топ-4 в полуфиналы и финал BO3 в третью.'};const label=t=>({registration:'Открыта запись',active:'Идёт турнир',complete:'Завершён',cancelled:'Отменён'})[t.status];return `<section class="ex-panel"><span class="ex-kicker">ТУРНИРНЫЙ КАЛЕНДАРЬ</span><h2>${signup?'Еженедельный турнир':'Региональные турниры'} · ${calendarLabel(state.week)}</h2>${button('Прошедшие турниры','pastTours')}${open?'<p>Запись открыта всем рангам: 1 действие. Бои проходят в конце недели после заданий. Первые 4 места получают крипту и рейтинг.</p>':''}${state.weekPhase==='tournaments'&&!due?button('Завершить турнирную неделю','tournamentWeek','',due,'primary'):''}<details><summary>Очки и равенство результатов</summary><p>BO2 — две карты, возможна ничья 1:1. Победа 3 очка, ничья 1, поражение 0. В группах: очки, разница карт, выигранные карты, жеребьёвка. В швейцарке после очков — Бухгольц (сумма очков соперников), затем карты и жеребьёвка. Повторных пар нет.</p></details></section>${open?`<details class="ex-panel" ${open?'open':''}><summary>Запись на конец недели</summary><div class="ex-offers">${Object.entries(T.PRESETS).map(([key,c])=>`<article class="ex-panel"><h3>${c.name}</h3>${state.career?'<b>Сила соперников · '+({rookie:'26–38',semi:'46–66',regional:'58–85'})[key]+'</b>':''}<p>${state.career?(key==='rookie'?'Любительский · 32 игрока · BO1, финал BO3.':key==='semi'?'Полупро · группы BO2, плей-офф BO1, финал BO3.':'Профессиональный · группы, швейцарка, финальная сетка BO3.')+' Все этапы после завершения недели.':rules[key]}</p>${state.career?`<div class="ex-weekly-prizes">${T.WEEKLY_PRIZES[key].map((coins,i)=>`<div><span>${i+1} место</span><b>${coins} крипты</b><small>+${T.WEEKLY_RATING[key][i]} рейтинга${i<3?' · '+(key==='semi'?'Фиолетовый ◆ ×1':(key==='rookie'?'Зелёный':'Синий')+' ◆ ×'+(3-i)):''}</small></div>`).join('')}</div><small>Победитель получает силу, пока не достигнут статус «Профессионал».</small>`:`<p>Победителю: ${c.reward.coins} крипты, ${c.reward.rating} рейтинга.</p>`}${state.party.map((h,i)=>{const entered=list.some(t=>t.kind===key&&t.startWeek===state.week&&t.entries.includes(i));return button(face(h)+esc(h.name)+(entered?' · записан':' · записаться за 1 действие'),'joinTournament',key+'|'+i,!open||entered||state.career&&h.actions<1);}).join('')}</article>`).join('')}</div></details><details class="ex-panel"><summary>Создать свой турнир</summary><p>Участие добровольное. Сетка, группы с плей-офф, швейцарка или круговая лига. Свои турниры не создают крипту и официальный рейтинг.</p><form id="ex-custom-tournament" class="ex-loadout"><label>Название<input name="name" maxlength="60" value="Турнир друзей" required></label><label>Формат<select name="format"><option value="knockout">Сетка на выбывание</option><option value="groups">Группы → плей-офф</option><option value="swiss">Швейцарка</option><option value="roundrobin">Один круг</option></select></label><label>Всего игроков<select name="size">${[4,8,16,20,32].map(n=>`<option ${n===8?'selected':''}>${n}</option>`).join('')}</select></label><label>Серия основного этапа<select name="bo">${[1,2,3,5].map(n=>`<option value="${n}">BO${n}</option>`).join('')}</select></label><label>Групп (для группового формата)<select name="groups">${[2,4,5,8].map(n=>`<option>${n}</option>`).join('')}</select></label><label>Выходят из группы<select name="qualify"><option>1</option><option selected>2</option></select></label><label>Плей-офф<select name="playoffBo">${[1,3,5].map(n=>`<option value="${n}">BO${n}</option>`).join('')}</select></label><label>Финал<select name="finalBo">${[1,3,5].map(n=>`<option value="${n}" ${n===3?'selected':''}>BO${n}</option>`).join('')}</select></label><label>Раундов швейцарки (не больше половины игроков)<input name="rounds" type="number" min="2" max="7" value="3"></label><p>Сетка: 4/8/16/32 игрока и BO1/3/5. В групповом формате размер групп одинаковый, выход в сетку — 2/4/8/16 участников. Группы и плей-офф своего турнира разделены неделей; остальные свои форматы играются за одну неделю.</p><button class="ex-btn" ${open?'':'disabled'}>Создать · без автоматической записи</button></form></details>`:''}${list.filter(t=>!t.immediate&&['registration','active'].includes(t.status)).reverse().sort((a,b)=>Number(b.status==='active')-Number(a.status==='active')).map(t=>`<section class="ex-panel"><h3>${esc(t.name)} · ${label(t)}</h3><p>Старт: ${calendarLabel(t.startWeek)}. ${t.status==='active'?'Следующий этап: '+calendarLabel(t.due):''}</p><p>Игроки: ${t.entries.map(i=>esc(state.party[i].name)).join(', ')||'пока никто'}</p>${t.status==='registration'?state.party.map((h,i)=>button(face(h)+esc(h.name)+(t.entries.includes(i)?' · отменить запись':' · участвовать'),t.entries.includes(i)?'unjoinTournament':'joinTournament',t.id+'|'+i,!open||!t.entries.includes(i)&&(t.entries.length>=t.size||state.career&&h.actions<1))).join(''):''}${t.payouts?.length?`<h4>Призовые места</h4><div class="ex-weekly-prizes">${t.payouts.map(p=>`<div><span>${p.place} · ${esc(p.name)}</span><b>+${p.coins} крипты${p.rating?' · +'+p.rating+' рейтинга':''}${p.strength?' · +'+p.strength+' силы':''}</b></div>`).join('')}</div>`:""}${t.kind==='local'?`<p>Победителю: ${t.reward.coins} крипты и до статуса «Боец» +3 силы. Рейтинг не меняется. Первые два места — расходник или камень (10%, не выше синего).</p>`:""}${tourBracket(t)}</section>`).join('')}<section class="ex-panel"><h3>Личные кубки</h3>${state.party.map(h=>`<p>${esc(h.name)}: ${(h.trophies||[]).map(c=>beltImage(Object.keys(E.circuits).find(k=>E.circuits[k].name===c.name),'mini849')+esc(c.name)+' · '+calendarLabel(c.week)).join(', ')||'пока нет'} · рейтинг ${h.rating||0}</p>`).join('')}</section>`;}
function tournamentDuelView(){if(training&&state.quest.stage==='tournamentMapResult')return '<section class="ex-panel"><h2>Тренировка завершена</h2><p>'+esc(state.quest.result)+'</p><a class="ex-lab-link" href="?demo=combat">Ещё раз</a> · <a class="ex-lab-link" href="./?v=8.11">В игру</a></section>';const q=state.quest,t=state.tournaments.find(t=>t.id===q.tournamentId),m=t.matches.find(m=>m.id===q.tournamentMatch);if(q.stage==='tournamentMapResult')return story(14,'РЕЗУЛЬТАТ КАРТЫ',esc(t.name),esc(q.result),button(m.status==='pending'?'Следующая карта серии':'К турнирной сетке','tournamentContinue','','','primary'));return battle();}

function travelLabel(){const h=state.party[state.active];return h.location==='city'||E.homeTier(state)>=2||state.weekPhase!=='actions'?'Перемещение бесплатно':'Выезд из пригорода · 1 действие';}
function roomArt(tier){
 const lot=E.HOUSING.find(x=>x.tier===tier);
 return tier===1?streetArt('room',lot.name):`<img class="ex-street-art" src="expedition/${lot.art}.webp" alt="${esc(lot.name)}">`;
}
function city(){const c=E.CITIES[state.region];return `<section class="ex-location panorama61" style="--city:${c.accent}">${cityArt(state.region)}<div class="ex-location-heading"><h2>${esc(c.name)}</h2><small>${esc(state.region)}</small></div></section><div class="ex-street-tiles">${[['bureau','Бюро','Миссии и рейтинг','board'],['trophy','Арена','Турнирная неделя','tournaments'],['district','Торговый квартал','Магазины · аукцион · заточка','shop'],['club','Бойцовский клуб','Поединки за пояса','club'],['cafe','Ресторан','Питание','cafe'],['park','Парк','Восстановление','park'],['bank','Банк','Вклады и кредит','bank'],['casino','Казино','Игровые ставки','casino'],['home','Недвижимость','Квартиры','housing'],['archive','Архив Бюро','История мира','lore']].map(x=>streetTile(...x)).join('')}</div>`;}

function itemCard(it,slot,i){if(!it)return `<article class="ex-item ex-sold"><span class="ex-kicker">ЛОТ ${i+1}</span><h3>Продано</h3><p>Новая поставка в начале следующей недели.</p></article>`;const h=state.party[state.active],copy={...h,[it.slot]:it},st=E.stats(copy);return `<article class="ex-item ex-quality-${it.tier}">${iconArt(it)}<span class="ex-kicker">${E.RARITIES[it.tier]}</span><h3>${esc(it.name)}</h3><p>${it.slot==='weapon'?'Урон '+st.damage+' · крит '+st.crit+'%':'HP '+st.hp+' · защита '+st.defense}</p><small>${E.affixText(it).map(esc).join(' · ')}</small>${button((destination==='pack'?'В рюкзак · ':'В шкаф · ')+it.price+' крипты','mallBuy',slot+'|'+i,E.availableCoins(h)<it.price,'primary')}</article>`;}
function bagShop(h){
 const current=E.bagOf(h);
 return `<section class="ex-panel"><span class="ex-kicker">ЦЕНТРАЛЬНЫЙ МОЛЛ · ${esc(h.name)}</span><h2>Боевые сумки</h2>

 <p>${h.coins.toLocaleString('ru-RU')} крипты · ${current?.name||'Стартовая сумка'} · ${E.packSize(h)} / ${h.capacity}</p>
 <div class="bags851">${E.BAGS.map(b=>{
 const equipped=b===current,locked=b.slots<=h.capacity,poor=E.availableCoins(h)<b.price;
 return `<article data-model="${b.id}">${logisticsArt(b.art,b.name)}<div><strong>${b.name}</strong><p>${b.slots} ${b.slots===3?'ячейки':'ячеек'}</p><b>${b.price.toLocaleString('ru-RU')} крипты</b></div>
 ${button(equipped?'Надето':locked?'Есть лучше':poor?'Не хватает крипты':'Купить и надеть','buyPack',b.id,locked||poor||equipped)}</article>`
 }).join('')}</div></section>`
}
function rune(v){
 const n=Number(String(v).slice(4));
 return /^nova\d+$/.test(v)&&n<20?'<i class="nova" style="background-position:'+n%5*25+'% '+Math.floor(n/5)*100/3+'%"></i>':esc(v)
}
const wards=[
 ['equipment','Экипировка','Три лота недели'],
 ['supply','Расходники','За ход, быстрые и протоколы'],
 ['bags','Сумки','До 10 ячеек'],
 ['food','Продукты','В холодильник'],
 ['auction','Аукцион','Купить или выставить'],
 ['forge','Заточка','Оружие и броня']
];
let destination='storage';
function shop(){
 const h=state.party[state.active],k=shopSection;
 if(!state.mall)E.mallStock(state);
 const title=wards.find(x=>x[0]===k)?.[1];
 if(!title)return `<section class="ex-panel"><span class="ex-kicker">${esc(E.CITIES[state.region].name)} / ${calendarLabel(state.week)}</span><h2>Торговый квартал</h2><div class="avenue">${wards.map(([key,label,info],i)=>`<button type="button" data-ex="shopSection" data-value="${key}">${districtIcon(i)}<b>${label}</b><span>${info}</span></button>`).join('')}</div></section>`;
 const bar=`<section class="ex-panel stores">${button('‹ Все магазины','shopSection','shop')} <b>${h.coins.toLocaleString('ru-RU')} крипты</b>${['equipment','supply','auction'].includes(k)?`<div>Доставка　${button('В шкаф','deliver','storage',false,destination==='storage'?'primary':'')}${button('В рюкзак · '+E.packSize(h)+'/'+h.capacity,'deliver','pack',false,destination==='pack'?'primary':'')}</div>`:''}</section>`;
 if(k==='bags')return bar+bagShop(h);
 if(k==='auction')return bar+auctionView();
 if(k==='forge')return bar+forge(h);
 if(k==='food')return bar+'<section class="ex-panel"><h2>Продукты</h2>'+meals('shop')+'</section>';
 if(k==='equipment')return bar+`<section class="ex-panel"><h2>Экипировка</h2><p>Три лота · обновление в начале недели</p><div class="ex-market-grid">${['weapons','jackets'].map(key=>state.mall[key].map((it,i)=>itemCard(it,key,i)).join('')).join('')}</div>${weaponCatalogue()}</section>`;
 return bar+'<section class="ex-panel"><h2>Расходники</h2>'+['turn','quick','protocol'].map(group=>`<h3>${group==='protocol'?'Протоколы · весь отряд, тратят ход':group==='quick'?'Быстрые · каждый вид раз за бой':'Тратят ход · без лимита за бой'}</h3><div class="ex-market-grid">${E.CONSUMABLES.filter(it=>(it.team?'protocol':it.quick?'quick':'turn')===group).map(it=>{
 const held=E.stockCount(h,it.id),left=Math.max(0,destination==='pack'?h.capacity-E.packSize(h):10-held);
 return `<form id="ex-buy-${it.id}" class="ex-item ex-buy-form">${iconArt(it.id)}<h3>${it.name}</h3><p>${it.team?'Весь отряд · ':''}${it.desc}</p><small>В сумке ${h.pack.filter(x=>x===it.id).length} · В шкафу ${held}/10</small><label>${Math.round(it.price*E.mods(state).coins)} крипты / шт.<input name="quantity" type="number" min="1" max="${left}" step="1" value="${left?1:0}" ${left?'required':'disabled'}></label><button class="ex-btn" type="submit" ${left?'':'disabled'}>${left?(destination==='pack'?'В рюкзак':'В шкаф'):'Нет места'}</button></form>`
 }).join('')}</div>`).join('')+'</section>';
}
function forge(h){
 const gems=E.gems(h);
 return `<section class="ex-panel"><h2>Заточка</h2><p>Один камень за уровень · успех 100% · предел +10</p><div class="gems">${E.STONES.map((x,i)=>i?'<b>'+x+' ◆ '+gems[i]+'</b>':'').join('')}</div><p>Зелёный камень подходит и для серых вещей. Оранжевые уже на максимуме.</p><div class="ex-market-grid">${E.forgeItems(h).map((it,i)=>{
 const level=it.sharpen||0,c=Math.max(1,it.tier),fee=E.FEES[it.tier],max=it.tier===4||level>=10;
 const stat=n=>{const x=E.stats({...h,[it.slot]:{...it,sharpen:n}});return it.slot==='weapon'?x.damage+' урона':x.hp+' HP · '+x.defense+' защиты'};
 return `<article class="ex-item forge860 ex-quality-${it.tier}">${iconArt(it)}<small>${i<2?'Надето':i<2+h.bag.length?'Шкаф':'Рюкзак'} · ${E.RARITIES[it.tier]}</small><h3>${esc(it.customName||it.name)} ${it.tier===4?'': '+'+level}</h3><p>${stat(level)}${max?'':' → '+stat(level+1)}</p>${max?'<b>Максимум</b>':'<small>'+E.STONES[c]+' ◆ ×1 · '+fee+' крипты</small>'+button(!gems[c]?'Нет камня':E.availableCoins(h)<fee?'Не хватает крипты':'Улучшить до +'+(level+1),'forge',i,!gems[c]||E.availableCoins(h)<fee,'primary')}</article>`
 }).join('')}</div></section>`
}
function resultsView(r){
 return `<div class="podium"><section><small>${esc(r.name)}</small><h2>${r.rows[0]?.own?'Победа!':'Итоги турнира'}</h2>${r.rows.map(x=>`<article class="${x.own?'mine':''}"><strong>${x.place}</strong><div><b>${esc(x.name)}</b><span>${esc(x.gift)}</span></div></article>`).join('')}${button('Продолжить','dismissResults','',false,'primary')}</section></div>`
}

function cityVenue(kind){const h=state.party[state.active],c=E.CITIES[state.region];if(kind==='housing')return `<section class="ex-panel"><span class="ex-kicker">${esc(c.name)} / НЕДВИЖИМОСТЬ</span><h2>Город за вашим окном</h2><p>Сейчас: ${E.HOUSING.find(x=>x.tier===E.homeTier(state))?.name||'базовая комната в пригороде'}. Баланс · ${h.coins.toLocaleString('ru-RU')} крипты.</p></section><div class="ex-market-grid">${E.HOUSING.map(x=>`<article class="ex-panel ex-home-card"><div class="ex-home-preview">${roomArt(x.tier)}</div><h3>${x.name}</h3><p>${x.desc}</p>${button(E.homeTier(state)===x.tier?'Ваше жильё':E.homeTier(state)>x.tier?'Пройдено':'Купить · '+x.price,'homeBuy',x.tier,E.homeTier(state)>=x.tier||E.availableCoins(h)<x.price)}</article>`).join('')}</div>`;
if(kind==='cafe')return meals('cafe');
if(kind==='park')return `<section class="ex-panel ex-venue"><span class="ex-kicker">${esc(c.name)} / ПАРК</span><h2>Тихий маршрут</h2><p>Листья заслоняют городские экраны. У фонтана играют дети, на дорожке тренируются будущие участники лиги. Можно пройти круг и восстановить контроль Ци.</p><p>Прогулка снимает все отрицательные эффекты, оглушение и усталость. Долг и юридические санкции остаются. HP прогулка не восстанавливает.</p>${button('Прогуляться · 1 действие','parkWalk','',h.actions<1,'primary')}</section>`;
if(kind==='bank')return `<section class="ex-panel"><span class="ex-kicker">${esc(c.name)} / БАНК</span><h2>Ваш счёт: ${h.coins} крипты</h2><p>Вклад на 10 недель: 2% от исходной суммы за неделю, всего +20%. Выплата в конце срока, без капитализации.</p><form id="ex-deposit" class="ex-inline-form"><label>Сумма из собственных средств<input name="amount" type="number" min="1" step="1" max="${Math.max(0,h.coins)}" required></label><button class="ex-btn primary" type="submit">Открыть вклад</button></form><div class="ex-deposits">${h.deposits.map(d=>`<p>${d.principal} крипты · ${d.status==='paid'?'выплачено '+d.payout:'возврат '+Math.floor(d.principal*1.2)+' · '+calendarLabel(d.due)+' · осталось '+Math.max(0,d.due-state.week)}</p>`).join('')||'<p>Вкладов пока нет.</p>'}</div><h3>Кредитный лимит · 5000</h3><p>Разрешает оплачивать покупки в минус до −5000. Отдельные деньги не начисляются. Пока баланс отрицательный, урон героя снижен на 40%. Любой доход сначала погашает долг.</p><p>Лимит ${h.credit?'включён · доступно '+E.availableCoins(h):'выключен'}. Кредит нельзя положить во вклад или поставить в казино.</p>${button(h.credit?'Отключить лимит':'Включить кредитный лимит','credit',h.credit?'off':'on',h.credit&&h.coins<0)}</section>`;
if(kind==='casino'){const r=state.casinoResult?.hero===state.active?state.casinoResult:null;return `<section class="ex-panel"><span class="ex-kicker">${esc(c.name)} / КАЗИНО</span><h2>Одна ставка — один результат</h2><p>Только игровая крипта. Ставка 1–5000, без кредитных средств. Выплата включает ставку.</p>${r?`<div class="ex-casino-result" role="status"><b>${r.game==='roulette'?({'red':'Красное','black':'Чёрное','green':'Зелёное'})[r.color]+' · '+r.number:r.reels.map(n=>['◇','★','☾','♠','7'][n]).join('　')}</b><p>×${r.multiplier} · выплата ${r.payout} · итог ${r.net>0?'+':''}${r.net} крипты</p></div>`:''}<div class="ex-offers"><form id="ex-roulette" class="ex-item"><h3>Рулетка «Сто граней»</h3><p>Совпал цвет — ×2. Цвет и число — ×10 вместо ×2.</p><label>Число 0–99<input type="number" name="number" min="0" max="99" step="1" value="7" required></label><label>Цвет<select name="color"><option value="red">Красный</option><option value="black">Чёрный</option></select></label><label>Ставка<input type="number" name="bet" min="1" max="5000" step="1" value="10" required></label><button class="ex-btn primary" type="submit">Крутить рулетку</button><small>Красный 45% · чёрный 45% · зелёный 10%. Число выпадает независимо. Шанс ×10: 0,45%.</small></form><form id="ex-slot" class="ex-item"><h3>Автомат «Кристалл»</h3><p>Три одинаковых знака — ×10. Два одинаковых — возврат ставки. Иначе ставка сгорает.</p><label>Ставка<input type="number" name="bet" min="1" max="5000" step="1" value="10" required></label><button class="ex-btn primary" type="submit">Запустить автомат</button><small>Пять равновероятных знаков на каждом барабане. Тройка: 4%.</small></form></div></section>`;}return '';}

function replayAction(before,kind){if(!V||!before)return;let after=state;
 if(before.quest.foes){const q=state.quest;after={...state,quest:{...q,enemy:q.foes[before.quest.foeIndex]}};}else if(before.quest.teams){
  const q=state.quest;after={...state,quest:{...q,duel:q.teams.map((team,i)=>team[before.quest.positions[i]])}};
 }else if(before.quest.watch){
  const q=state.quest,duel=before.quest.duel.map(f=>q.watch.fighters.find(x=>x.watchId===f.watchId));
  after={...state,quest:{...q,duel}};
 }
 playback={before,plan:V.plan(before,after,kind)};if(!before.quest.tournamentMatch&&playback.plan.actor==='right'){const i=before.party.indexOf(playback.plan.left);if(i>=0)before.active=i;}}
function holdVictory(before){
 const q=state.quest;
 if(!q||q.stage==='battle'||!before)return false;
 let left,right,wonLeft;
 if(q.regulars){wonLeft=q.won;[left,right]=q.duel;}
 else if(q.tournamentMatch){
  const m=state.tournaments.find(t=>t.id===q.tournamentId)?.matches.find(m=>m.id===q.tournamentMatch);
  const win=m?.maps.at(-1);
  if(!win||q.stage!=='tournamentMapResult')return false;
  wonLeft=q.entrants[0].id===win;
  [left,right]=q.duel;
 }else{
  if(q.kind!=='gm'&&(q.missionId?!q.storyLog?.at(-1)?.victory:q.fx?.kind!=='win'&&!(q.enemy?.hp<=0)))return false;
  wonLeft=q.kind==='gm'?q.won:true;
  const idx=before.party[before.active]?.hp>0?before.active:before.quest.squad?.find(i=>state.party[i].hp>0);
  left=state.party[idx]||state.party[state.active];right=q.enemy||before.quest.enemy;
 }
 if(!left||!right)return false;
 auto=false;
 const loser=wonLeft?'right':'left',winner=wonLeft?left:right;
 playback={before,ending:{left:{...left,guard:0},right:{...right,guard:0},loser,winner}};
 return true;
}
function victoryView({left,right,loser,winner}){
 return `<section class="ex-finale" data-arena="${E.battleArena(state)}"><div class="ex-stage-v8"><canvas id="ex-combat-canvas" aria-label="Финал боя"></canvas><div class="ex-ko ${loser}">ПОВЕРЖЕН</div></div><div class="ex-victor" role="status">${face(winner)}<div><b>${esc(winner.name)}</b><strong>ПОБЕДИТЕЛЬ!</strong></div></div>${button('Продолжить','victoryNext','',false,'primary')}</section>`;
}
function finishPlayback(){
 if(inspecting){finishPending=true;return;}
 if(suspended)return;
 if(!holdVictory(playback?.before))playback=null;
 render();
}
function worldView(){return `<section class="ex-panel"><h2>Регионы</h2><div class="ex-world-regions">${E.REGIONS.map(r=>`<div class="${r.label===state.region?'current':''}" style="--city:${E.CITIES[r.label].accent}">${cityArt(r.label)}<b>${esc(E.CITIES[r.label]?.name||r.label)}</b><span>${esc(r.label)}</span>${r.label===state.region?'<small>Вы здесь</small>':''}</div>`).join('')}</div>${button('Лиги и турниры','calendar')}</section>`;}
let mobCounts=previewRegulars?[2,3]:[1,0];
let gmEnabled=false,gmSource=null,gmGroup=previewRegulars?'regulars':'cast',gmRows=[],gmSelection=null;
try{gmEnabled=localStorage.getItem('spectr2.gm')==='1';}catch{}
if(previewGM)gmEnabled=true;
window.spectrGmEnabled=()=>gmEnabled;
window.spectrGmReady=()=>gmEnabled&&state?.weekPhase==='actions'&&!state.quest&&!state.induction&&!introActive();
window.spectrGmToggle=()=>{
 gmEnabled=!gmEnabled;
 if(!isolated)try{localStorage.setItem('spectr2.gm',gmEnabled?'1':'0');}catch{}
 if(!gmEnabled&&state?.view==='gm')state.view='room';
};
const gmGroups={cast:'Противники',regulars:'Отряд ренегатов',seven:'Семёрка',random:'Случайный Спектр',ladder:'Спектры',pros:'Профи',renegades:'Ренегаты',arbiters:'Арбитры',party:'Игроки',missions:'Квесты'};
const rosterSearch=text=>text.trim().toLowerCase().replaceAll('ё','е').replaceAll('.','');
function gmResults(query='',page=0){
 const rows=gmRows.filter(x=>rosterSearch([x.name,x.region,x.role,x.alias,x.ability,x.rank].join(' ')).includes(rosterSearch(query)));
 const pages=Math.ceil(rows.length/24);
 return rows.slice(page*24,page*24+24).map(x=>{
  const label=x.ranks?x.ranks.length===1?x.ranks:x.ranks[0]+'–'+x.ranks.at(-1):x.class||x.rank;

  const sub=[x.role||x.faction,x.alias&&x.faction==='7 смертных грехов'?'«'+x.alias+'»':x.region,x.ability].filter(Boolean).join(' · ');
  const icon=x.proFace?face(x):x.art?face({art:x.id==='satori'?'satori0':x.art}):x.type?face({art:x.id}):/^(arb|ren\d)/.test(x.id)?face({npc:x}):gmGroup==='party'?face(state.party[x.human]):'';
  return '<label class="gm-row"><input type="radio" name="opponent" value="'+esc(x.id)+'" required>'+icon+'<span class="gm-copy"><span class="gm-title"><b>'+esc(x.name)+'</b><strong data-rank="'+label+'">'+(label==='S+'?V.rankBadge(label):esc(label))+'</strong></span>'+(x.rating!=null?'<span class="gm-numbers">Рейтинг <b>'+esc(x.rating)+'</b> · Сила <b>'+esc(x.strength)+'</b></span>':'')+'<small>'+esc(sub)+'</small>'+(x.faction==='7 смертных грехов'?'<small>'+esc(x.bio)+'</small>':'')+'</span></label>';
 }).join('')+(pages>1?'<div class="gm-pages">'+button('‹','gmPage',page-1,!page)+(page+1)+' / '+pages+button('›','gmPage',page+1,page+1>=pages)+'</div>':'')||'<p>Никого не найдено</p>';
}
const gmTeams=[[["Tide Riders","usl_0"],["Nimbus Nine","usl_1"],["Umbra Genesis","usl_2"],["Sovereign Mid","usl_3"],["Azure Dominion","usl_4"],["Paradox Engine","usl_5"],["Xeno Foundry","usl_6"],["Immortal Pact","usl_7"],["Phoenix Protocol","usl_8"],["Fractal Core","usl_9"],["Prism Horizon","usl_10"],["Echo Union","usl_11"],["Fantastiq","eut_1"],["Ronin Two","eut_2"],["Violet Lynx","eut_3"],["Astral Foundry","eut_4"],["Origin Ward","eut_5"],["Veil Order","eut_6"],["Concord Nexus","eut_7"],["Shadow Protocol","eut_8"],["Burrow Vector","eut_9"],["Cobalt Regalia","eut_10"],["Heroic Bastion","eut_11"],["Iron Legion","eut_12"],["Volt Falcons","eut_13"],["Boreal Equity","eut_14"],["Frost Polar","eut_15"],["Rhein Rams","eut_16"],["Rogue Mirage","eut_17"],["Iberian Pride","eut_18"],["Serrate Industries","eut_19"],["Nine Ascent","eut_20"],["Tundra Vault","eut_21"],["Guild Grid","eut_22"],["Rational Dynamics","eut_23"],["Wolven Capital","eut_24"],["Verdant Genesis","eut_25"],["Wraith","rut_1"],["Winter Prime","rut_2"],["Northern Apex","rut_3"],["АКС","rut_4"],["Spartans Nexus","rut_5"],["Zenith Stream","rut_6"],["Redline","rut_7"],["Furnace Industries","rut_8"],["Aurora Systems","rut_9"],["Nemora Core","rut_10"],["Empire Crown","rut_11"],["Dynamic Pulse","rut_12"],["Transit","rut_13"],["Almaz Matrix","rut_14"],["Samara Wings","rut_15"],["Cometstrike Orbit","rut_16"],["Emberhorn Forge","rut_17"],["Steppe Nomad","rut_18"],["Vela Array","rut_19"],["Hard Legion","rut_20"],["Legacy Dragon","cnt_1"],["Invicta Orbit","cnt_2"],["Royal Nexus","cnt_3"],["Eclipse Ward","cnt_4"],["Jade Dominion","cnt_5"],["Summit Ascend","cnt_6"],["Pixel Vision","cnt_7"],["Weave Signal","cnt_8"],["Victor Matrix","cnt_9"],["Ebon Dynasty","cnt_10"],["Tyrong Forge","cnt_11"],["Venom Coil","cnt_12"],["K1 Sovereign","krt_1"],["Galactix Crown","krt_2"],["Polaris Gold","krt_3"],["Seoul Eclipse","krt_4"],["Venus Proxima","krt_5"],["Rotor Velocity","krt_6"],["Longshen Imperial","krt_7"],["Najienx Ember","krt_8"],["Aero Command","krt_9"],["Arcanis Order","krt_10"],["Jade Wings","krt_11"],["Helion Vanguard","krt_12"]],[["Rift Foxes","semi_0"],["Neon Rooks","semi_1"],["Iron Moths","semi_2"],["Static Fangs","semi_3"],["Night Circuit","semi_4"],["NBees Vanguard","semi_5"],["Aster Bloom","semi_6"],["Austral Kings","semi_7"],["Imperial Verde","semi_8"],["Northern Guard","semi_9"],["Berlin Axiom","semi_10"],["Paris Aurel","semi_11"],["London Regent","semi_12"],["Milano Forma","semi_13"],["Madrid Solaris","semi_14"],["Amsterdam Delta","semi_15"],["Stockholm Nord","semi_16"],["Copenhagen Vector","semi_17"],["Helsinki Halo","semi_18"],["Warsaw Bastion","semi_19"],["Zurich Vault","semi_20"],["Lisbon Maré","semi_21"],["Spartans Squadron","semi_22"],["Lightning Seven","semi_23"],["Gotham Volt","us_0"],["Pacific Mirage","us_1"],["Lone Star Fangs","us_2"],["Neon Jackpots","us_3"],["Great Lakes Forge","us_4"],["Everglade Vipers","us_5"],["Cascade Circuit","us_6"],["Mile High Talons","us_7"],["Crescent Hex","us_8"],["Varsity Union","us_9"],["Sentinel Command","us_10"],["Detroit Overdrive","us_11"]]];
// Repair only auto-generated draft placeholders, including the archived season.
for(const draft of [state?.draft68,state?.previous68]){
 if(!draft?.byRegion)continue;
 for(const [region,picks] of Object.entries(draft.byRegion)){
  const {clubs}=candidates68(region,draft.season);
  const names=regionalNames(region,draft.season,state);
  for(const p of picks){
   if(p.human!=null||p.proFace)continue;
   const slot=clubs.findIndex(([club])=>p.name===club+' Ace');
   if(slot>=0)p.name=names[slot];
  }
 }
}
// Preserve salary and match history when a sponsor changes its name.
for(const hero of state?.party||[]){
 for(const deal of [hero.club68,hero.lastClub68]){
  if(!deal)continue;
  const team=gmTeams.flat().find(t=>t[1]===deal.logo);
  if(team)deal.club=team[0];
 }
}
let grantTarget=null,grantKind='jacket',grantTier=0;
function gmGrant(E,state,index,kind,tier,amount,level=0,to="storage"){
 const h=state.party[index];
 if(!Number.isInteger(index)||!h||state.quest||state.sandbox||state.weekPhase!=='actions'||state.view!=='gm')throw Error('Выберите игрока в режиме ГМ');
 if(kind==='resetCal'){h.calibration=0;h.rating=0;h.license='D';return 'Калибровка и рейтинг обнулены'}
 if(kind==='bag10'){h.capacity=10;h.bagModel='field';return 'Рюкзак · 10 ячеек'}
 if(kind.startsWith('gem-')){const i=Number(kind.slice(4));if(!E.STONES[i]||!Number.isInteger(amount)||amount<1||amount>9999)throw Error('Количество камней от 1 до 9999');E.gems(h)[i]+=amount;return h.name+' · '+E.STONES[i]+' камень ×'+amount}
 if(kind==='coins'){
  if(!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(h.coins+amount))throw Error('Введите целую положительную сумму в пределах точности баланса');
  h.coins+=amount;
  return h.name+' · +'+amount+' крипты · баланс '+h.coins;
 }
 const c=E.ITEMS.find(x=>'use-'+x.id===kind);
 if(to==='pack'&&E.packSize(h)>=h.capacity)throw Error('Рюкзак заполнен');if(c){if(to==='pack'){h.pack.push(c.id);return 'Добавлено в рюкзак'}E.addCons(h,c.id);return h.name+' · в шкаф добавлено: '+c.name;}
 if(!Number.isInteger(tier)||tier<0||tier>4||kind!=='jacket'&&!E.WEAPONS.some(x=>x.id===kind))throw Error('Проверьте предмет и качество');
 const item=E.mallItem(Math.random,kind==='jacket'?'jacket':'weapon',tier,kind==='jacket'?undefined:kind);
 if(tier!==4&&Number.isInteger(level)&&level>=0&&level<=10)item.sharpen=level;
 if(to==='pack'){(h.carry??=[]).push(item);return 'В рюкзаке · '+item.name}
 h.bag.push(item);
 return h.name+' · в шкаф добавлено: '+item.name;
}
function gmTools(){
 const opts=(rows)=>rows.map(([id,label])=>'<option value="'+esc(id)+'">'+esc(label)+'</option>').join('');
 return `<form id="gm-grant" class="ex-panel" style="display:grid;gap:10px;margin-bottom:12px">
 <h2>Выдать игроку</h2><select name="recipient" aria-label="Получатель">${state.party.map((h,i)=>'<option value="'+i+'" '+(i===(grantTarget??state.active)?'selected':'')+'>'+(i+1)+' · '+esc(h.name)+' · '+h.coins+' крипты</option>').join('')}</select>
 <select name="gift" aria-label="Предмет"><option value="jacket">Куртка</option><option value="bag10">Рюкзак на 10 ячеек</option>${opts(E.STONES.slice(1).map((x,i)=>['gem-'+(i+1),x+' камень']))}<option value="resetCal">Сбросить рейтинг и калибровку</option>${opts(E.WEAPONS.map(w=>[w.id,w.name]))}<optgroup label="Расходники без качества">${opts(E.ITEMS.map(c=>['use-'+c.id,c.name]))}</optgroup></select>
 <select name="quality" aria-label="Качество">${opts(E.RARITIES.map((x,i)=>[String(i),x]))}</select>
 <label>Заточка · кроме оранжевых<select name="upgrade">${opts(Array.from({length:11},(_,i)=>[String(i),'+'+i]))}</select></label>
 <label>Количество камней<input type="number" name="gemCount" value="1" min="1" max="9999"></label>
 <select name="target"><option value="storage">В шкаф</option><option value="pack">В рюкзак</option></select>
 <button type="submit" class="ex-btn primary" value="gear">Применить</button>
 <input name="cash" inputmode="numeric" placeholder="Количество крипты" aria-label="Количество крипты">
 <button type="submit" class="ex-btn" value="coins">Начислить крипту</button>
 <small>Выдача сохраняется в карьере. Действия не тратятся.</small>
 <details><summary>Атлас курток</summary><p>5 столбцов по качеству от серого до оранжевого, 4 ряда моделей. Хранится на этом устройстве.</p><input type="file" name="coatAtlas" accept="image/png,image/webp,image/jpeg"></details></form>`;
}
const atlasKey='spectr2.coats.v1';
let coatAtlas='';
try{coatAtlas=localStorage.getItem(atlasKey)||''}catch{}
function applyCoats(){
 if(/^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(coatAtlas))root.style.setProperty('--coat-art','url('+coatAtlas+')');
 else coatAtlas='';
}
applyCoats();
root.addEventListener('change',async ev=>{if(ev.target.id==='daily850'){dailyLevel=Number(ev.target.value);render();return}
 const el=ev.target;
 if(el.name==='gift')el.form.elements.quality.disabled=el.value.startsWith('use-');
 if(el.name!=='coatAtlas'||!el.files?.length||!gmEnabled)return;
 try{
 const img=await createImageBitmap(el.files[0]);
 if(Math.abs(img.width/img.height-1.25)>.03)throw Error('Нужен атлас 5 × 4');
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=800;
 canvas.getContext('2d').drawImage(img,0,0,1000,800);img.close();
 const data=canvas.toDataURL('image/webp',.91);
 if(!data.startsWith('data:image/webp;'))throw Error('Браузер не поддерживает WebP');
 localStorage.setItem(atlasKey,data);coatAtlas=data;applyCoats();notice='Атлас курток подключён';
 }catch(e){notice=e.message}render();
});
function gmTeamPicker(){
 return '<label>Команда соперника<select name="gmTeam"><option value="">Без команды</option>'+gmTeams.map((rows,i)=>'<optgroup label="'+(i?'Полупрофессионалы':'Профессионалы')+'">'+rows.map(([name,id])=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join('')+'</optgroup>').join('')+'</select></label>';
}
let watchMode=false,watchIds=['','','',''],watchSlot=0,watchPool=[],watchFilter='pros',watchSearch='',watchPage=0;
function watchResults(){
 const query=watchSearch.trim().toLowerCase();
 const found=watchPool.filter(r=>(watchFilter==='all'||(watchFilter==='pros'?r.id.startsWith('pro-'):r.group===watchFilter))&&rosterSearch([r.name,r.alias,r.region,r.rank].join(' ')).includes(rosterSearch(query)));
 const pages=Math.ceil(found.length/12);
 return '<div class="watch-list">'+found.slice(watchPage*12,watchPage*12+12).map(r=>{
  const slot=E.repeatableGM(r.id)?-1:watchIds.indexOf(r.id);
  return button(face(r)+'<span><b>'+esc(r.name)+'</b><small>'+esc(r.group==='seven'?r.alias:r.region||'Профессионалы')+' · '+esc(r.ranks?[...r.ranks].join('–'):r.rank)+(r.ranks?'':' · '+r.rating)+'</small></span>'+(slot<0?'＋':(watchIds.length===2?['А','Б']:['А1','А2','Б1','Б2'])[slot]),'watchPick',r.id,slot>=0||!watchIds.includes(''),'watch-row');
 }).join('')+'</div>'+(pages>1?'<div class="gm-pages">'+button('‹','watchPage',watchPage-1,!watchPage)+(watchPage+1)+' / '+pages+button('›','watchPage',watchPage+1,watchPage+1>=pages)+'</div>':pages?'':'<p>Никого не найдено</p>');
}
function watchView(){
 const picked=watchIds.map(id=>watchPool.find(x=>x.id===id));
 return `<section class="ex-panel gm-panel watch-select"><div class="watch-tools">${button('‹ В ГМ','watchMode','off')}<b>Автобой ${picked.length===2?"1 × 1":"2 × 2"}</b></div>
 <div class="watch-grid">${picked.map((r,i)=>button((r?face(r):'<em>＋</em>')+'<b>'+esc(r?.name||(watchIds.length===2?['А','Б']:['А1','А2','Б1','Б2'])[i])+'</b>','watchSlot',i,false,'watch-slot'+(i===watchSlot?' chosen':''))).join('')}</div>
 ${button('Смотреть бой','watchGo','',!picked.every(Boolean),'primary')}
 <div class="gm-groups">${button('Профессионалы','watchFilter','pros',false,watchFilter==='pros'?'chosen':'')}${[['all','Все'],['cast','Персонажи'],['arbiters','Арбитры'],['renegades','Ренегаты'],['seven','Семёрка'],['party','Партия']].map(([key,title])=>button(title,'watchFilter',key,false,watchFilter===key?'chosen':'')).join('')}</div>
 <input type="search" name="watchSearch" value="${esc(watchSearch)}" placeholder="Имя, прозвище, регион или ранг" aria-label="Найти Спектра">
 <div id="watch-results">${watchResults()}</div></section>`;
}
function watchBattle(q){
 const w=q.watch,done=w.winner!=null;
 const title=done?(w.winner<0?'Ничья':w.fighters.length===2?'Победитель · '+esc(w.fighters[w.winner].name):'Победила команда '+(w.winner?'Б':'А')):'Раунд '+q.round+' · '+esc(q.duel[q.side].name);
 const size=w.fighters.length/2;
 const panels=w.fighters.map((h,i)=>{
  const side=i<size?'left':'right',acting=!done&&h.watchId===q.duel[q.side].watchId;
  const status=statusStrip(h,true);
  const hud=V?.fighterHud?V.fighterHud(h,side,E.careerRank(h),'',shieldIcons(h)+status,battleTools(h,i)):face(h)+esc(h.name)+battleTools(h,i);
  return '<div class="watch-card '+(h.hp<=0?'fallen':acting?'acting':'')+'" data-watch-id="'+esc(h.watchId)+'" style="grid-column:'+(i<size?1:2)+';grid-row:'+(i%size+1)+'">'+hud+'</div>';
 }).join('');
 return `<section class="watch-live" data-arena="league"><div class="watch-tools">${w.fighters.length===2?'<b>Дуэль</b><span>1 × 1</span>':'<b>Команда А</b><span>2 × 2</span><b>Команда Б</b>'}</div>
 <div class="watch-bars">${panels}</div><div hidden class="watch-load" role="status">Загрузка спрайтов…</div><div class="ex-stage-v8"><canvas id="ex-combat-canvas" aria-label="Автобой двух команд"></canvas></div>
 <b role="status">${title}</b><div class="watch-log"><details><summary>Эффекты бойцов</summary>${esc(q.initiative||'')}${w.fighters.map(effectLog).join('')}</details>${q.log.slice(-3).map(esc).join('<br>')}</div>
 <div class="watch-tools">${button('В ГМ','gmExit')}${done?button('Реванш','watchGo','',false,'primary'):button(auto?'Пауза':'Продолжить','watchPause')}</div></section>`;
}
function regularPicker(){
 const n=mobCounts[0]+mobCounts[1];
 return `<div class="mob855"><div class="mob-heading"><b>Противники · ${n} / 6</b>${button('Сбросить','mobCount','reset',!n)}</div>
 ${gmRows.map((r,i)=>`<div class="mob-type">${face({art:r.id})}<div><strong>${esc(r.name)}</strong><small>Ранг ${r.ranks[0]}–${r.ranks[1]} · ${i?'Кулаки':'Катана'}</small>
 <div class="mob-counter">${button('−','mobCount',i+'-',!mobCounts[i])}<b>${mobCounts[i]}</b>${button('+','mobCount',i+'+',n>=6)}</div></div></div>`).join('')}
 <p>Общий бой. Чтобы выбрать цель, нажмите на соперника под ареной.</p></div>`;
}
function gmView(){
 if(watchMode)return watchView();
 gmRows=E.gmRoster(state,gmGroup,window.spectrPros);
 return '<div class="watch-formats">'+button('Автобой 1 × 1','watchMode','solo',false,'primary')+button('Автобой 2 × 2','watchMode','on',false,'primary')+'</div>'+gmTools()+`<form class="ex-panel gm-panel" id="gm-scene"><span class="ex-kicker">${previewGM?'ПРОБА · БЕЗ СОХРАНЕНИЯ':'СВОЯ ИСТОРИЯ · БЕЗ НАГРАД И ЗАТРАТ'}</span>
 <h2>Кто участвует?</h2><div class="gm-members">${state.party.map((h,i)=>`<label><input type="checkbox" name="member" value="${i}" ${(gmSelection||[state.active]).includes(i)?'checked':''}>${face(h)}${esc(h.name)}</label>`).join('')}${button('Вся партия','gmAll')}</div>
 <h2>Выбор сцены</h2><div class="gm-groups">${Object.entries(gmGroups).filter(([id])=>id!=='party'||state.party.length>1).map(([id,title])=>button(title,'gmGroup',id,false,id===gmGroup?'chosen':'')).join('')}</div>
 ${gmGroup==='seven'?'<div><span class="ex-kicker">7 СМЕРТНЫХ ГРЕХОВ</span><h2>Семёрка Демонов</h2></div>':''}
 ${gmGroup==='regulars'?regularPicker():` <input type="search" name="gmSearch" aria-label="Поиск" placeholder="Имя, прозвище, регион или ранг" ${gmGroup==='random'?'hidden':''}>
 ${gmGroup==='random'?'<small>Выберите ранг. Соперник и оба предмета определятся при запуске боя.</small>':''}
 ${['random','ladder'].includes(gmGroup)?gmTeamPicker():''}<div id="gm-results">${gmResults()}</div>
`}
 <button class="ex-btn primary" type="submit" ${gmGroup==='regulars'&&!mobCounts.some(Boolean)?'disabled':''}>${gmGroup==='missions'?'Начать квест':'Начать бой'}</button></form>`;
}
function gmReturn(){
 if(gmSource){state=gmSource;gmSource=null;}
 auto=false;battleTab='actions';dialog=null;packOpen=false;playback=null;
}
root.addEventListener('input',ev=>{
 if(ev.target.name==='watchSearch'){watchSearch=ev.target.value;watchPage=0;root.querySelector('#watch-results').innerHTML=watchResults();return;}
 if(ev.target.name==='gmSearch'){
  const list=root.querySelector('#gm-results');list.innerHTML=gmResults(ev.target.value);list.scrollTop=0;
 }
});
function careerNav(){const v=state.view,h=state.party[state.active],locked=!!state.quest||state.weekPhase==='preparation'||!!introActive(),active=v==='gm'?'gm':v==='room'?'room':v==='world'?'world':v==='gear'?'profile':['board','ladder','prepare','tournaments'].includes(v)?'board':'city';
 if(!state.quest&&state.weekPhase==='preparation'&&state.registration){
  const final=state.preparationIndex===state.registration.squad.length-1;
  const tabs=[['loadout','◈','Сборы'],['gear','▣','Шкаф'],['packs','▤','Сумка '+E.packSize(h)+'/'+h.capacity],['shop',districtIcon(6),'Квартал'],['mainMenu','☰','Главное меню']];
  return `<div class="ex-fixed-nav">${button(final?'Отправиться на миссию':'Готов · следующий участник','readyHero',state.preparationIndex,false,'primary ex-finish-week')}<nav class="ex-career-nav" style="grid-template-columns:repeat(5,minmax(0,1fr))" aria-label="Сборы на миссию">${tabs.map(([a,icon,label])=>`<button type="button" data-ex="${a}" ${(packOpen?'packs':v)===a?'class="active" aria-current="page"':''}><span aria-hidden="true">${icon}</span><small>${label}</small></button>`).join('')}</nav></div>`;
 }
 const links=[['room','⌂','Дом'],['city','▦','Город'],['board','◇','Бюро'],['world','◎','Мир'],['profile','▣','Шкаф'],['mainMenu','☰','Главное меню']];
 if(gmEnabled)links.splice(-1,0,['gm','✧','ГМ']);
 return `<div class="ex-fixed-nav">${!locked&&state.weekPhase==='actions'?button('Завершить неделю','finishTurn','',!!h.weekDone||(state.tournaments||[]).some(t=>t.immediate&&t.status==='active')||!!E.upcomingMatch(state)?.ready,'ex-finish-week'):''}<nav class="ex-career-nav" style="grid-template-columns:repeat(${links.length},minmax(0,1fr))" aria-label="Основное меню">${links.map(([a,icon,label])=>`<button type="button" data-ex="${a}" class="${active===a?'active':''}" ${(locked&&a!=='mainMenu'||a==='gm'&&!window.spectrGmReady())?'disabled':''} ${active===a?'aria-current="page"':''}><span aria-hidden="true">${icon}</span><small>${label}</small>${!locked&&costsAction(a)?clock:''}</button>`).join('')}</nav></div>`;
}
function render(){if(suspended)return;
 if(gmSource&&!state.quest)gmReturn();
 if(state?.view==='gm'&&!gmEnabled)state.view='room';const epoch=++visualEpoch;stopVisual?.();stopVisual=null;
 if(state?.results?.length&&!playback&&!state.quest){
  clearTimeout(timer);auto=false;packOpen=false;dialog=null;
  document.body.classList.add('expedition-open');root.hidden=false;root.className='result-screen';
  root.dataset.streetView='results';root.innerHTML=resultsView(state.results[0]);root.scrollTop=0;return;
 }
 if(state?.career&&state.weekOpening===state.week&&!state.quest&&!state.induction&&!state.sandbox){
  clearTimeout(timer);auto=false;packOpen=false;dialog=null;playback=null;
  document.body.classList.add('expedition-open');root.hidden=false;root.className='ex-week-start';
  root.dataset.streetView='week';root.innerHTML=(saveWarning?'<div role="alert" class="ex-notice">'+esc(saveWarning)+'</div>':'')+weekOpening();root.scrollTop=0;return;
 }
 if(state?.induction&&state.induction.step!=='tournament'){clearTimeout(timer);auto=false;showInduction();return;}
 if(state){if(!training&&!previewBracket&&!previewFaces){E.enableCareer(state,true);if(!state.induction&&state.career&&!state.quest&&state.weekPhase==='actions'&&state.weeklyMissions?.week!==state.week){E.weeklyMissionBoard(state);if(state.view==='board')E.board(state);save();}}E.normalizeActive(state);if(!state.quest&&state.career&&!previewBracket&&!previewFaces)E.auctionState(state);}const actual=state;if(playback)state=playback.before;const combat=state?.quest?.stage==='battle',homeMenu=!!state&&!combat&&!previewBracket&&!previewFaces;const menuButton=combat?'':button('⌂ Главное меню','mainMenu','',false,'ex-main-menu');document.body.classList.add('expedition-open');root.hidden=false;root.className=combat?'ex-in-combat':homeMenu?'ex-career-layout':'';if(root.dataset){root.dataset.debut=String(!!state?.induction);root.dataset.streetView=packOpen?'packs':state?.quest?'mission':state?.view||'setup';root.dataset.check=String(!!state?.quest&&['challenge','check','sceneCheck','storyCheck'].includes(state.quest.stage)&&!packOpen);}root.innerHTML=`<div class="ex-shell">${homeMenu||combat?'':`<nav class="ex-menu-bar">${menuButton}</nav>`}${notice?`<div class="ex-notice" role="alert">${esc(notice)}</div>`:''}${state?(combat?'':(state.quest?.tournamentMatch||previewBracket&&state.view==='tournaments'?'':party())+header())+(packOpen?packs():state.quest?((combat||state.quest.tournamentMatch?'':button('Вещи отряда','packs','','','ex-mission-bag'))+questView()):state.view==='gm'&&gmEnabled?gmView():state.view==='shelf'?shelf():state.view==='city'?city():state.view==='world'?streetArt('map')+worldView():['housing','cafe','park','bank','casino'].includes(state.view)?streetArt(({housing:'home',cafe:'cafe',park:'park',bank:'bank',casino:'casino'})[state.view])+cityVenue(state.view):state.view==='fridge'?fridge():state.view==='club'?eventLobby(true)+venue(state.view):state.view==='tournaments'?tournamentsView():state.view==='loadout'?loadout():state.view==='prepare'?preparation():state.view==='lore'?streetArt('archive')+lore():state.view==='shop'?shop():state.view==='board'?board():state.view==='ladder'?ladder():state.view==='gear'?gearView():state.view==='computer'?computer():state.view==='activity'?activity():room()):setup()}${state?dialogView():''}${combat||homeMenu?'':'<footer class="ex-footer">Спектр 2 · <a href="npc-demo.html?v=npc2" class="ex-lab-link">Демо четырёх Спектров на арене</a></footer>'}${homeMenu?careerNav():''}</div>`;
 const grantForm=root.querySelector('#gm-grant');
 if(grantForm){
  grantForm.elements.gift.value=grantKind;
  grantForm.elements.quality.value=String(grantTier);
  grantForm.elements.quality.disabled=grantKind.startsWith('use-');
 }
 const gallery=root.querySelector?.('.ex-face-grid'),picked=gallery?.querySelector('input:checked');
 if(picked)gallery.scrollTop=Math.max(0,picked.parentElement.offsetTop-gallery.clientHeight/2+picked.parentElement.clientHeight/2);
 const shown=state;state=actual;const canvas=root.querySelector?.('#ex-combat-canvas');if(canvas&&V)stopVisual=V.mount(canvas,shown,playback?.plan,()=>{if(epoch===visualEpoch)finishPlayback();},playback?.ending);const portrait=root.querySelector?.('[data-look]');if(portrait&&V)stopVisual=V.preview(portrait,Number(portrait.dataset.look),root.querySelector('[name=weapon]')?.value||state?.party[state.active]?.weapon.type||'sword');schedule();}
function schedule(){clearTimeout(timer);if(inspecting)return;if(state?.quest?.watch?.winner!=null){auto=false;return;}if(suspended||playback)return;if(!state?.quest||state.quest.stage!=='battle'){auto=false;return;}const scheduledQuest=state.quest;
 if(scheduledQuest.watch&&V?.prepareWatch&&!watchReady.has(scheduledQuest.watch)){
  const epoch=visualEpoch,info=root.querySelector('.watch-load');
  if(info)info.hidden=false;
  V.prepareWatch(scheduledQuest.watch.fighters).then(ok=>{
   if(epoch!==visualEpoch||state.quest!==scheduledQuest)return;
   if(!ok){if(info)info.innerHTML=button('Повторить загрузку спрайтов','watchRetry');return}
   watchReady.add(scheduledQuest.watch);render();
  });
  return;
 }
 if(state.quest.turn==='boss'||auto)timer=setTimeout(()=>{if(suspended||state?.quest!==scheduledQuest||scheduledQuest.stage!=='battle'||playback)return;E.normalizeActive(state);if(auto&&!scheduledQuest.tournamentMatch&&scheduledQuest.turn==='party'){const h=E.alive(state).find(h=>!scheduledQuest.acted.includes(state.party.indexOf(h)));if(h){state.active=state.party.indexOf(h);h.stance='bal';}}const before=V?JSON.parse(JSON.stringify(state)):null;if(auto?E.autoStep(state):E.boss(state)){replayAction(before,'auto');save();render();}},auto?450:950);}
root.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.closest?.('.power-fields')&&el.type==='radio'){
  updatePower(el.form);
  el.closest('details').open=false;
 }
});
root.addEventListener('change',ev=>{if(ev.target.name==='faceId'||ev.target.name==='weapon'){
 const form=ev.target.form,preview=root.querySelector?.('#ex-look-preview');
 if(form?.id==='ex-setup'&&ev.target.name==='faceId'){
  drafts[setupIndex]={...E.appearance(ev.target.value),name:form.elements.heroName.value};
  return;
 }
 if(form&&preview&&V){
  const key=form.elements.faceId.value,{skin,portrait}=E.appearance(key);
  const w=form.elements.weapon?.value||state?.party[state.active]?.weapon.type||'sword';
  if(!state)drafts[setupIndex]={...drafts[setupIndex],skin,portrait};
  const item=V.portraits.find(f=>f.key===key);
  form.querySelector('.ex-picked').innerHTML=selectedFace(item);
  preview.innerHTML=sprite(skin,'ex-portrait');stopVisual?.();
  const pose=root.querySelector('[data-ex="lookPose"][aria-pressed="true"]')?.dataset.value||'idle';
  preview.firstElementChild.setAttribute?.('aria-label',lookPoses[pose]);
  stopVisual=V.preview(preview.firstElementChild,skin,w,pose);
 }
 return;
}
if(ev.target.id==='ex-player'){if(E.select(state,Number(ev.target.value))){state.view=state.party[state.active].location==='city'?'city':'room';packOpen=false;save();render();}return;}});
root.addEventListener('submit',ev=>{ev.preventDefault();notice='';try{const fd=new FormData(ev.target);if(ev.target.id==='gm-grant'){
 if(!window.spectrGmReady()||gmSource||previewBracket||previewFaces||training)throw Error('Выдача доступна в карьере');
 const index=Number(fd.get('recipient')),cash=String(fd.get('cash')).trim();
 if(!ev.submitter) return;
 const coins=ev.submitter.value==='coins';
 if(coins&&!/^\d+$/.test(cash))throw Error('Введите целую положительную сумму');
 notice=gmGrant(E,state,index,coins?'coins':fd.get('gift'),Number(fd.get('quality')),Number(!coins&&fd.get('gift').startsWith('gem-')?fd.get('gemCount'):cash),Number(fd.get('upgrade')),fd.get('target'));
 grantTarget=index;grantKind=fd.get('gift');grantTier=Number(fd.get('quality'));
 }else if(ev.target.id==='gm-scene'){
 if(!gmEnabled||state.view!=='gm')throw Error('ГМ-режим отключён');
 const squad=fd.getAll('member').map(Number);
 const opponent=gmGroup==='regulars'?gmRows.flatMap((r,i)=>Array(mobCounts[i]).fill(r.id)):fd.get('opponent');
 const scene=E.gmStart(state,gmGroup,opponent,squad,window.spectrPros);
 const team=gmTeams.flat().find(t=>t[1]===fd.get('gmTeam'));
 if(team&&['random','ladder'].includes(gmGroup))scene.quest.enemy.gmTeam=team;
 gmSelection=squad;gmSource=state;state=scene;battleTab='actions';auto=false;root.scrollTop=0;
 }else if(ev.target.id==='ex-auction-list'){E.auctionList(state,auctionIndex,Number(fd.get('price')));dialog=null;notice='Лот выставлен';}else if(ev.target.id==='ex-appearance'){
 if(state.quest?.stage==='battle')throw Error('Нельзя сменить образ в бою');
 Object.assign(state.party[state.active],E.appearance(fd.get('faceId')));
 notice='Образ сохранён';}else if(ev.target.id.startsWith('ex-buy-')){E.buyCons(state,ev.target.id.slice(7),Number(fd.get('quantity')),destination);notice=destination==='pack'?'Покупка в рюкзаке':'Покупка в шкафу';}else if(ev.target.id==='ex-deposit'){E.bankDeposit(state,Number(fd.get('amount')));notice='Вклад открыт на 10 недель';}else if(ev.target.id==='ex-roulette'||ev.target.id==='ex-slot'){E.playCasino(state,ev.target.id==='ex-slot'?'slot':'roulette',Number(fd.get('bet')),{number:Number(fd.get('number')),color:fd.get('color')});}else if(ev.target.id==='ex-custom-tournament'){E.createTournament(state,Object.fromEntries(['name','format','size','bo','groups','qualify','playoffBo','finalBo','rounds'].map(k=>[k,fd.get(k)])));}else if(ev.target.id==='ex-story'){const v=fd.get('dice');E.storyCheck(state,Number(fd.get('hero')),fd.get('skill'),v===''?null:v);}else if(ev.target.id==='ex-challenge'){const value=fd.get('dice');if(value!==''&&(!Number.isInteger(Number(value))||Number(value)<1||Number(value)>20))throw Error('Введите целое число от 1 до 20');E.challengeSelect(state,Number(fd.get('hero')),fd.get('approach'));E.challengeRoll(state,value===''?null:value);}else if(ev.target.id==='ex-setup'){const name=fd.get('heroName').trim();
 if(!name)throw Error('Введите имя Спектра');
 drafts[setupIndex]={...E.appearance(fd.get('faceId')),name};
 if(setupIndex<setupCount-1){setupIndex++;render();return;}
 drafts=drafts.slice(0,setupCount);
 state=E.enableCareer(E.newGame(drafts.map(h=>h.name),drafts.map(()=>'sword'),'Север',drafts.map(h=>h.skin),setupCount===1?'solo':'hotseat'));
 drafts.forEach((h,i)=>state.party[i].portrait=h.portrait);
 E.recruit(state);
 }else if(ev.target.id==='in-kit'){E.registerKit(state,fd.get('weapon'),Number(fd.get('coat')));
 }else if(ev.target.id==='in-power'){E.registerPower(state,fd.get('effect'),fd.get('ultIcon'),fd.get('ultName'),fd.get('phrase'),fd.get('specialName'),fd.get('flowName'),fd.get('flowIcon'));
 }else if(ev.target.id==='in-sign'){E.signEntry(state);
 }else if(ev.target.id==='ex-dice'){const kind=ev.target.dataset.kind;if(kind==='quest')E.roll(state,fd.get('dice'));else {E.activity(state,kind,fd.get('dice'));state.view='activity';}dialog=null;}else if(ev.target.id==='ex-launch'){E.enroll(state,state.preparing,fd.getAll('squad').map(Number));packOpen=false;}else if(ev.target.id==='ex-skills'){E.setSkills(state,state.active,...readSkills(fd));state.party[state.active].flowIcon=fd.get('flowIcon');notice='Способности сохранены';}else if(ev.target.classList.contains('ex-transfer')){E.transfer(state,Number(ev.target.dataset.index),Number(fd.get('target')));notice='Предмет передан';}save();}catch(e){notice=e.message;}render();});
root.addEventListener('click',ev=>{const b=ev.target.closest('[data-ex]');if(!b||b.disabled||suspended)return;const a=b.dataset.ex,v=b.dataset.value;if(a==='voice68'){showSpeech68(b);return}if(a==='battleInfo'&&(!playback||state.quest?.watch)){inspectBattle(v);return}if(a==='beginWeek'){
 if(state?.weekOpening!==Number(v)||state.week!==Number(v))return;
 delete state.weekOpening;state.view='room';bureauFolders=false;save();render();root.scrollTop=0;return;
}if(a==='mainMenu'||a==='classic'){if(!playback&&state?.quest?.stage!=='battle')closeExpedition();return;}if(a==='victoryNext'&&playback?.ending){if(state.quest?.kind==='gm'&&!state.quest.regulars)gmReturn();playback=null;render();return;}if(playback&&state?.quest?.watch){
 if(a==='watchPause'){auto=!auto;b.textContent=auto?'Пауза':'Продолжить';return;}
 if(a==='gmExit'){gmReturn();render();return;}
 }if(playback)return;
 if(a==='tourPick'){
  const wrap=b.closest('.ex-bracket');
  wrap.querySelectorAll('.tour-duel').forEach((el,i)=>el.hidden=i!==Number(v));
  wrap.querySelectorAll('[data-ex=tourPick]').forEach(x=>x.disabled=x===b);return;
 }
 if(a==='tourTab'){
  const wrap=b.closest('.ex-bracket'),close=b.getAttribute('aria-pressed')==='true';
  wrap.querySelectorAll('[data-ex=tourTab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b&&!close)));
  wrap.querySelectorAll('[data-tour-panel]').forEach(x=>x.hidden=close||x.dataset.tourPanel!==v);
  return;
 }
 if(introActive()&&!['dismissResults','tournamentMatch','tournamentContinue','roundPane','action','stance','auto','fast','useItem','useWardrobe','duelItem','battleTab','close','tournamentSurrender','confirmSurrender'].includes(a))return;const before=V&&state?.quest?.stage==='battle'&&['action','useItem','useWardrobe','duelItem','object'].includes(a)?JSON.parse(JSON.stringify(state)):null;notice='';try{switch(a){
 case 'gm':if(window.spectrGmReady()){state.view='gm';packOpen=false;grantTarget=state.active;gmSelection=[state.active];root.scrollTop=0;}break;
 case 'watchMode':watchMode=v==='on'||v==='solo';if(watchMode){
  const count=v==='solo'?2:4;
  if(watchIds.length!==count){watchIds=Array(count).fill('');watchSlot=0;}
  watchPool=E.gmWatchRoster(state,window.spectrPros);
  watchFilter=count===2?'all':'pros';watchPage=0;watchSearch='';
 }root.scrollTop=0;break;
 case 'watchFilter':watchFilter=v;watchPage=0;break;
 case 'watchPage':watchPage=Number(v);break;
 case 'watchSlot':watchSlot=Number(v);watchIds[watchSlot]='';break;
 case 'watchPick':{
  if(watchIds.includes(v)&&!E.repeatableGM(v))return;
  watchIds[watchSlot]=v;watchSearch='';watchPage=0;
  const empty=watchIds.indexOf('');if(empty>=0)watchSlot=empty;
  break;
 }
 case 'watchGo':{
  const source=gmSource||state;
  if(!gmEnabled||source.view!=='gm')throw Error('ГМ-режим отключён');
  const sim=E.gmWatchStart(source,watchIds,window.spectrPros);
  gmSource=source;state=sim;auto=true;packOpen=false;root.scrollTop=0;break;
 }
 case 'watchRetry':render();return;
 case 'watchPause':auto=!auto;break;
 case 'mobCount':{
  if(gmGroup!=='regulars')return;
  if(v==='reset')mobCounts=[0,0];
  else if(/^[01][+-]$/.test(v)){
   const i=Number(v[0]),delta=v[1]==='+'?1:-1;
   if(mobCounts[i]+delta>=0&&mobCounts[0]+mobCounts[1]+delta<=6)mobCounts[i]+=delta;
  }
  root.querySelector('.mob855').outerHTML=regularPicker();
  root.querySelector('#gm-scene [type=submit]').disabled=!mobCounts.some(Boolean);return;
 }
 case 'gmAll':root.querySelectorAll('[name=member]').forEach(x=>x.checked=true);return;
 case 'gmGroup':gmSelection=[...root.querySelectorAll('[name=member]:checked')].map(x=>Number(x.value));gmGroup=v;break;
 case 'gmPage':{const list=root.querySelector('#gm-results');list.innerHTML=gmResults(root.querySelector('[name=gmSearch]').value,Number(v));list.scrollTop=0;return;}
 case 'gmExit':gmReturn();break;
 case 'inRandom':randomizePower(b.form);return;
 case 'inNext':{const d=state.induction;
 if(d.step==='bus'){if(d.speaker+1<state.party.length)d.speaker++;else d.step='arrival';}
 else if(d.step==='arrival')d.step='clerk';
 save();render();return;}
 case 'inLeagues':state.induction.step='leagues';break;case 'inRegion':E.chooseLeague(state,v);break;case 'roundPane':{const wrap=b.closest('.ex-bracket');wrap.querySelectorAll('.ex-round-pane').forEach((el,i)=>el.hidden=i!==Number(v));wrap.querySelectorAll('[data-ex=roundPane]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));return;}case 'lookPose':{
 const canvas=root.querySelector('#ex-look-preview canvas');
 if(!canvas||!V||!Object.hasOwn(lookPoses,v))return;
 for(const el of root.querySelectorAll('[data-ex="lookPose"]'))el.setAttribute('aria-pressed',String(el===b));
 stopVisual?.();
 canvas.setAttribute('aria-label',lookPoses[v]);
 stopVisual=V.preview(canvas,Number(canvas.dataset.look),null,v);
 return;
}case 'world':if(!introActive()&&!state.quest){state.view='world';packOpen=false;}break;case 'profile':if(!introActive()&&!state.quest){state.view='gear';packOpen=false;}break;case 'calendar':if(!state.quest){state.view='tournaments';packOpen=false;}break;case 'battleTab':battleTab=v;break;case 'mallBuy':{const [slot,i]=v.split('|');E.buyMall(state,slot,Number(i),destination);notice=destination==='pack'?'Предмет в рюкзаке':'Предмет в шкафу';break;}case 'homeBuy':E.buyHome(state,Number(v));notice='Квартира куплена. Теперь дорога бесплатная';break;case 'foodBuy':E.buyFood(state,v);notice='Заказ подан. Сытость +'+state.party[state.active].satiety;break;case 'parkWalk':E.walkPark(state);notice='Прогулка завершена. Отрицательные эффекты сняты';break;case 'credit':E.bankCredit(state,v==='on');break;case 'computerPage':computerPage=v;break;case 'newspaper':computerPage='news';state.view='computer';break;case 'pastTours':state.view='board';bureauFolders='history';root.scrollTop=0;break;case 'bureauHome':bureauFolders=false;state.bureauRank=null;E.board(state);state.view='board';break;case 'missionBoard':bureauFolders=true;state.bureauRank=null;E.board(state);state.view='board';break;case 'ladder':ladderPage=0;state.ladderRank=E.careerRank(state.party[state.active]);state.view='ladder';break;case 'ladderRank':state.ladderRank=v;ladderPage=0;break;
 case 'ladderPage':ladderPage=v;break;
 case 'ladderNear':if(state.ladderRank!=='world')state.ladderRank=E.careerRank(state.party[state.active]);ladderPage='near';break;case 'ladderFight':ladderPage='near';E.playImmediate(state,'ladder');break;case 'teamLobby':bureauFolders='teams';break;
 case 'bookCircuit':{const ids=Array.from(root.querySelectorAll('input[data-team="'+v+'"]:checked'),el=>Number(el.value));E.bookCircuit(state,v,ids);notice='Заявка принята · '+calendarLabel(E.circuitDue(state,v));break}
 case 'dailyLobby':bureauFolders='daily';break;
 case 'coach':{
 const h=state.party[state.active],fee=E.coach(state);
 notice= h.name+' · сила +1 → '+h.strength+' · '+E.careerInfo(h).status+' · −'+fee+' крипты';
 root.scrollTop=0;break;
 }
 case 'regionalLobby':bureauFolders='regional';root.scrollTop=0;break;
 case 'demoPay68':if(demoDraft&&E.calendarDate(state).week<44){
 E.nextDay(state);delete state.weekOpening;state.view='board';bureauFolders='league';state.party[0].location='city';
 }break;
 case 'apply68':E.enterDraft(state,v);break;case 'leagueHome':bureauFolders='league';leaguePage='overview';leagueRegion=state.region;break;
 case 'leagueRegion':leagueRegion=v;break;
 case 'leagueTab':leaguePage=v;break;
 case 'localTour':{const i=Number(v);if(!state.party[i]||state.party[i].actions<1)throw Error('Нужно 1 действие');E.select(state,i);E.playImmediate(state,'local',Math.random,dailyLevel);break;}case 'backBoard':E.board(state);state.view='board';break;case 'restPrompt':if(state.party[state.active].actions<1)throw Error('У героя закончились действия');dialog={type:'activity',key:'rest'};break;case 'surrenderCargo':E.storyChoice(state,'surrenderCargo');break;case 'useWardrobe':E.useWardrobe(state,v);battleTab='actions';break;case 'duelItem':E.duelItem(state,v);battleTab='actions';break;case 'tournaments':if(!state.quest){E.navigate(state,'tournaments');packOpen=false;}break;case 'joinTournament':{const [key,i]=v.split('|');E.joinTournament(state,key,Number(i));if(bureauFolders==='regional')state.view='board';break;}case 'unjoinTournament':{const [id,i]=v.split('|');E.unjoinTournament(state,id,Number(i));break;}case 'tournamentMatch':{const [id,mid]=v.split('|');E.startTournamentMatch(state,id,mid);break;}case 'tournamentContinue':E.continueTournament(state);if(state.view==='ladder')state.ladderRank=E.careerRank(state.party[state.active]);break;case 'tournamentSurrender':dialog={type:'surrender'};break;case 'confirmSurrender':E.surrenderTournament(state);dialog=null;break;case 'tournamentWeek':E.finishTournamentWeek(state);break;case 'testPrompt':dialog={type:'test'};break;case 'testParty':E.testParty(state,Number(v));dialog=null;break;case 'restoreTest':if(!state.quest&&state.testBackup)state=E.migrate(JSON.parse(state.testBackup));else throw Error('Сначала завершите тестовую миссию');break;case 'license':E.issueLicense(state,state.active);notice='Лицензия B выдана';break;case 'news':E.newsAction(state,v);break;case 'storyFight':E.narrateFight(state);break;case 'cole':E.storyChoice(state,'cole');break;case 'settlement':E.settlement(state,v);break;case 'object':E.attackObject(state);break;case 'retreat':E.storyBattleEnd(state,false);break;case 'rank':E.board(state);state.view='board';break;case 'finishTurn':E.finishTurn(state,state.active);packOpen=false;break;case 'cancelEnrollment':E.cancelEnrollment(state);break;case 'readyHero':if(String(state.preparationIndex)===v){E.readyHero(state);packOpen=false;packSelected=0;wardrobeFilter='all';}break;case 'loadout':state.view='loadout';packOpen=false;break;case 'setupBack':setupIndex=Math.max(0,setupIndex-1);break;case 'fridge':if(!state.quest){E.navigate(state,'room');state.view='fridge';packOpen=false;}break;case 'foodStockBuy':E.buyFoodStock(state,v);notice='Покупка в холодильнике';break;case 'foodSelect':E.selectFoodStock(state,v);notice='Сытость +'+state.party[state.active].satiety;break;case 'auctionToggle':E.toggleAuction(state);break;case 'deliver':destination=v;break;
 case 'dismissResults':state.results.shift();break;
 case 'forge':E.sharpen(state,Number(v));notice='Заточка успешна · +'+E.forgeItems(state.party[state.active])[Number(v)].sharpen;break;
 case 'carry':case 'wearCarry':E.unpack(state,Number(v),a==='wearCarry');break;
 case 'shopSection':shopSection=v;root.scrollTop=0;break;case 'auctionList':auctionIndex=Number(v);dialog={type:'auctionList'};break;case 'auctionBuy':E.auctionBuy(state,v,destination);notice=destination==='pack'?'Предмет в рюкзаке':'Предмет в шкафу';break;case 'auctionRemove':E.auctionRemove(state,v);break;case 'wardrobeFilter':wardrobeFilter=v;break;case 'packSelected':packSelected=Number(v);break;case 'openWardrobe':if(!state.quest){E.navigate(state,'gear');packOpen=false;}break;case 'packs':packSelected=0;packOpen=true;auto=false;break;case 'packsClose':packOpen=false;break;case 'buy':E.buyCons(state,v);break;case 'buyPack':notice='Экипировано · '+E.buyPack(state,v).name;break;case 'pack':E.moveItem(state,Number(v),true);break;case 'unpack':E.moveItem(state,Number(v),false);break;case 'useItem':E.useItem(state,Number(v));battleTab='actions';break;case 'auto':auto=!auto;break;case 'fast':{const start=V?JSON.parse(JSON.stringify(state)):null;auto=false;for(let i=0;i<2000&&state.quest?.stage==='battle';i++){if(!E.autoStep(state))break;}if(state.quest?.stage==='battle')notice='Лимит 2000 ходов: автобой остановлен';else if(start){start.active=state.active;holdVictory(start);}break;}case 'housing':case 'park':case 'bank':case 'casino':case 'city':case 'cafe':case 'club':case 'lore':case 'shop':case 'room':case 'shelf':case 'board':case 'gear':case 'computer':if(!state.quest){if(a==='computer')computerPage='news';if(a==='shop'){shopSection='shop';destination='storage'}E.navigate(state,a);packOpen=false;if(a==='board'){bureauFolders=false;state.bureauRank=null;E.board(state);}}break;case 'target67':if(!auto)E.chooseTarget(state,Number(v));break;case 'select':E.select(state,Number(v));break;case 'prepare':state.preparing=Number(v);state.view='prepare';break;case 'challengeContinue':E.challengeContinue(state);break;case 'challengeFight':E.challengeContinue(state,true);break;case 'worldChoice':E.worldChoice(state,v);break;case 'choose':E.choose(state,v);break;case 'reroll':E.reroll(state,null);break;case 'sharpen':E.sharpen(state);break;case 'buyWeapon':E.buyWeapon(state,Number(v));break;case 'buyOrange':E.buyOrange(state,v);break;case 'start':packOpen=false;E.start(state,Number(v));break;case 'dTake':E.dTake(state);break;case 'advance':E.advance(state);break;case 'roll':if(v==='quest')E.roll(state,null);else{E.activity(state,v,null);state.view='activity';}dialog=null;break;case 'stance':E.stance(state,v);break;case 'action':{
 auto=false;
 const opening=training&&state.quest.steps===0&&v==='skill'&&!state.quest.duel[0].quickSpent;
 let preset=opening;
 E.action(state,v,()=>{if(preset){preset=false;return .2;}return Math.random();});break;
}case 'leave':if(demoTargets||demoSpeech){closeExpedition();return;}E.leave(state);break;case 'equip':E.equip(state,Number(v));break;case 'activityPrompt':if(state.party[state.active].actions<1)throw Error('У героя закончились действия');dialog={type:'activity',key:v};break;case 'abandonPrompt':dialog={type:'abandon'};break;case 'abandon':E.abandon(state);dialog=null;break;case 'tournamentPrompt':dialog={type:'tournament'};break;case 'tournament':E.tournament(state,v==='official');dialog=null;break;case 'seasonPrompt':dialog={type:'season'};break;case 'season':E.nextSeason(state);dialog=null;break;case 'dayPrompt':dialog={type:'day'};break;case 'day':E.nextDay(state);dialog=null;break;case 'resetPrompt':dialog={type:'reset'};break;case 'reset':auto=false;setupIndex=0;drafts=[];state=null;dialog=null;break;case 'close':dialog=null;break;}if(before&&JSON.stringify(before)!==JSON.stringify(state))replayAction(before,a==='action'?v:a==='object'?'object':'item');save();}catch(e){notice=e.message;}render();});
function closeExpedition(){
 if(isolated){window.location.replace('./?v=8.70');return;}
 if(gmSource)gmReturn();
 suspended=true;visualEpoch++;clearTimeout(timer);timer=null;auto=false;playback=null;stopVisual?.();stopVisual=null;
 if(state)save();
 document.body.classList.remove('expedition-open');root.hidden=true;window.showSpectreMainMenu?.();
}
function openExpedition(){suspended=false;render();}
function newExpedition(count=1){watchMode=false;watchIds=['','','',''];watchSlot=0;grantTarget=null;gmSelection=null;mobCounts=[1,0];gmGroup='cast';
 clearTimeout(timer);auto=false;packOpen=false;playback=null;dialog=null;notice='';drafts=[];setupIndex=0;setupCount=count;battleTab='actions';state=null;save();openExpedition();
}
window.expeditionMenuInfo=()=>{if(!state)return null;const date=E.calendarDate(state),h=state.party[state.active]||state.party[0];return {name:h?.name||'Спектр',season:date.season,week:date.week,preseason:date.week<=10};};
document.addEventListener('click',ev=>{if(ev.target.closest('[data-expedition-gm]')&&window.spectrGmReady()){state.view='gm';grantTarget=state.active;gmSelection=[state.active];openExpedition();root.scrollTop=0;}else if(ev.target.closest('[data-expedition-new]'))newExpedition(Number(document.getElementById?.('bureau-count')?.value)||1);else if(ev.target.closest('[data-expedition-open]'))openExpedition();});
window.openExpedition=openExpedition;window.streetAuctionEnabled=()=>state?.auction?.enabled!==false;window.streetAuctionToggle=()=>{if(state&&!state.quest){E.toggleAuction(state);save();return true;}return false;};
if(previewPro&&window.spectrPros?.length>=4){
 watchMode=true;watchPool=E.gmWatchRoster(state,window.spectrPros);
 watchIds=window.location.search==='?demo=pro2'?['pro-0','pro-1','pro-2','pro-3']:['pro-0','pro-2'];
 gmSource=state;state=E.gmWatchStart(gmSource,watchIds,window.spectrPros);auto=true;
}
if(!isolated&&!previewBracket&&!previewFaces&&typeof window.refreshSpectreMenu==='function'){suspended=true;root.hidden=true;window.refreshSpectreMenu();}else openExpedition();
})();
