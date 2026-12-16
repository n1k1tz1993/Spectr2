const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../engine.js'),V=require('../visuals.js');
function mount(s,preview=false){let done,scheduled,talk,menuVisits=0;const handlers={},values=new Map(s?[['spectr2.expedition.v7',JSON.stringify(s)]]:[]),root={innerHTML:'',addEventListener:(k,f)=>handlers[k]=f,querySelector:k=>k==='.in-talk'&&root.innerHTML.includes('in-talk')?{}:k==='#ex-combat-canvas'&&root.innerHTML.includes('ex-combat-canvas')?{}:null};
 const context={window:{SpectrDialogue:{mount:(host,actors,lines,next)=>{talk={actors,lines,next}}},showSpectreMainMenu:()=>menuVisits++,location:{search:preview==='combat'?'?demo=combat':preview==='portraits'?'?demo=portraits':preview?'?demo=bracket':''},Expedition:E,SpectrVisuals:{...V,mount:(canvas,shown,plan,cb)=>{done=plan?cb:null;return ()=>{};}}},document:{createElement:()=>root,body:{appendChild(){},classList:{add(){},remove(){}}},addEventListener(){}},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},setTimeout:f=>{scheduled=f;return 1;},clearTimeout(){scheduled=null;},FormData:class{constructor(f){this.v=f.values}get(k){return this.v[k]}getAll(k){return this.v[k]}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../ui.js'),'utf8'),context);
 return {root,gm:()=>context.window.spectrGmToggle(),talk:()=>talk,menuVisits:()=>menuVisits,open:()=>context.window.openExpedition(),click:(ex,value='')=>handlers.click({target:{closest:()=>({dataset:{ex,value}})}}),finish:()=>done?.(),tick:()=>scheduled?.(),saved:()=>JSON.parse(values.get('spectr2.expedition.v7')),submit:(id,values)=>handlers.submit({preventDefault(){},target:{id,values}})};
}
function battle(){const s=E.newGame(['Первый','Второй','На базе'],['katana','ring','sword'],'Север',[0,1,2]);s.board=[E.campaignOffer('c2')];E.start(s,0,[0,1]);E.advance(s);E.storyCheck(s,0,'wits',20);E.advance(s);E.storyChoice(s,'fight');return s;}
test('UI holds attacker until playback completes and rejects another action during playback',()=>{const ui=mount(battle());ui.click('action','attack');a.match(ui.root.innerHTML,/Действие выполняется/);a.match(ui.root.innerHTML,/Бой: Первый против/);a.equal(ui.saved().active,1);const saved=JSON.stringify(ui.saved());ui.click('action','attack');ui.click('select','2');a.equal(JSON.stringify(ui.saved()),saved);ui.finish();a.match(ui.root.innerHTML,/Ход: Второй/);a.doesNotMatch(ui.root.innerHTML,/На базе/);});
test('last hit finishes visually before story outcome replaces combat',()=>{const s=battle();s.quest.enemy.hp=1;const ui=mount(s);ui.click('action','attack');a.match(ui.root.innerHTML,/ex-combat-canvas/);a.notEqual(ui.saved().quest.stage,'battle');ui.finish();a.match(ui.root.innerHTML,/ПОВЕРЖЕН/);a.match(ui.root.innerHTML,/ПОБЕДИТЕЛЬ!/);a.match(ui.root.innerHTML,/Первый/);ui.click('victoryNext');a.doesNotMatch(ui.root.innerHTML,/ex-combat-canvas/);a.match(ui.root.innerHTML,/После столкновения/);});
test('creation starts from the icon gallery, no separate sprite field',()=>{
 const html=mount(null).root.innerHTML;
 a.doesNotMatch(html,/name="skin"|name="portrait"|cycleLook/);
 a.ok(html.indexOf('name="faceId"')<html.indexOf('id="ex-look-preview"'));
});
test('changing appearance in wardrobe preserves equipment and stats',()=>{const s=E.newGame(['А'],['sword'],'Север',[0]),ui=mount(s);ui.click('gear');a.match(ui.root.innerHTML,/ex-appearance/);ui.submit('ex-appearance',{faceId:'24.0'});a.equal(ui.saved().party[0].skin,24);a.deepEqual(ui.saved().party[0].weapon,s.party[0].weapon);});

test('autoplay animates its selected actor even if player selected a different hero',()=>{const s=battle();s.active=1;const ui=mount(s);ui.click('auto');ui.tick();a.match(ui.root.innerHTML,/Бой: Первый против/);a.match(ui.root.innerHTML,/Действие выполняется/);});
test('every available icon chooses its sprite at creation and in the closet',()=>{
 const roles=Object.fromEntries(Object.keys(E.ROLE_SKILLS).map(k=>['role_'+k,2]));
 for(const {skin:i,portrait,key} of E.PORTRAITS){
  const ui=mount(null);
  a.match(ui.root.innerHTML,/data-look="25"/);
  ui.submit('ex-setup',{heroName:'Ника',region:'Азия',faceId:key,skin:'22',weapon:'ring',effect:'stun',skillName:'Эхо',skillIcon:E.ICONS[0],ultName:'Пик',ultIcon:E.ICONS[1],mode:'solo',...roles});
  const s=ui.saved();a.deepEqual([s.party[0].skin,s.party[0].portrait],[i,portrait]);
  a.equal(s.induction.step,'welcome');
  s.induction.step='kit';E.registerKit(s,'ring',1);s.induction.step='power';
  E.registerPower(s,'stun',E.ICONS[1],'Пик','Вспышка');s.induction.step='sign';E.signEntry(s);
  while(s.tournaments.some(t=>t.intro&&t.status==='active')){
   const t=s.tournaments.find(t=>t.intro&&t.status==='active'),m=E.TOURNAMENTS.pending(t).find(m=>[m.a,m.b].includes('h0'));
   E.startTournamentMatch(s,t.id,m.id);for(let n=0;n<310&&s.quest.stage==='battle';n++)E.autoStep(s,()=>.4);E.continueTournament(s,()=>.4);
  }
  a.equal(s.induction.step,'cup');s.induction.step='leagues';E.chooseLeague(s,'Азия');E.graduate(s);
  const old=mount(s);old.click('gear');a.match(old.root.innerHTML,new RegExp('data-look="'+i+'"'));
  const before=old.saved().party[0];const next=E.PORTRAITS[(E.PORTRAITS.findIndex(x=>x.key===key)+1)%111];
  old.submit('ex-appearance',{faceId:next.key});
  a.deepEqual(old.saved().party[0],{...before,skin:next.skin,portrait:next.portrait});
  for(const key of ['41.0','22.1','39.2','15.2','']){old.submit('ex-appearance',{faceId:key});a.deepEqual(old.saved().party[0],{...before,skin:next.skin,portrait:next.portrait});}
 }
});
test('mission attack and rage series show the equipped weapon icon',()=>{
 const paths=new Set();
 for(const {id,name} of E.WEAPONS){
  const s=battle();s.party[s.active].weapon.type=id;
  for(const stance of ['rage','bal']){
   s.party[s.active].stance=stance;
   const ui=mount(s),btn=ui.root.innerHTML.match(/data-ex="action" data-value="attack"[^>]*>(.*?)<\/button>/)[1];
   a.ok(btn.includes('data-weapon="'+id+'"'));a.ok(btn.includes(name));
   a.ok(btn.includes(stance==='rage'?'Серия':'Атака'));paths.add(btn.match(/<path d="([^"]+)/)[1]);
  }
 }
 a.equal(paths.size,5);
});
test('in a duel the acting player owns the attack icon on either side',()=>{
 const s=E.newGame(['Л','П'],['ring','spear'],'Север',[25,42]);
 const tid=E.createTournament(s,{format:'knockout',size:4,bo:3});
 E.joinTournament(s,tid,0);E.joinTournament(s,tid,1);
 E.finishTurn(s,0);E.finishTurn(s,1);
 const t=s.tournaments[0];E.startTournamentMatch(s,tid,E.TOURNAMENTS.pending(t)[0].id);
 for(const side of [0,1]){
  s.quest.side=side;s.quest.turn='party';s.quest.duel[side]=s.party[side];
  a.ok(mount(s).root.innerHTML.includes('data-weapon="'+s.party[side].weapon.type+'"'));
 }
});
test('sprite viewer cycles all appearances both ways and previews attack icons',()=>{
 const script=fs.readFileSync(require.resolve('../../sprites.html'),'utf8').split('<script>').pop().split('</script>')[0];
 const skin={selectedIndex:0,get value(){return V.choices[this.selectedIndex].id}},weapon={value:'sword'},attack={dataset:{action:'attack'}},prev={dataset:{step:'-1'}},next={dataset:{step:'1'}};
 const selectors={'#skin':skin,'#stance':{value:'bal'},'#weapon':weapon,'[data-action="attack"]':attack};
 let current;
 vm.runInNewContext(script,{SpectrVisuals:{...V,mount:(_,s)=>{current=s.party[0].skin}},document:{querySelector:q=>selectors[q],querySelectorAll:q=>q==='select'?[weapon,skin]:q==='[data-step]'?[prev,next]:[attack]}});
 a.equal(current,25);prev.onclick();a.equal(current,24);next.onclick();a.equal(current,25);
 for(const id of V.WEAPONS){weapon.value=id;weapon.onchange();a.ok(attack.innerHTML.includes('data-weapon="'+id+'"'));a.equal(current,25);}
});
test('pose controls are available at creation and in the wardrobe, without retired look 41',()=>{
 const ui=mount(null),gear=mount(E.newGame(['А'],['sword'],'Север',[42]));
 gear.click('gear');
 for(const {root} of [ui,gear]){
  for(const id of ['idle','attack','hurt','item','focus','guard'])a.ok(root.innerHTML.includes('data-ex="lookPose" data-value="'+id+'"'));
  const opts=root.innerHTML;
  a.doesNotMatch(opts,/value="(?:22|41)\.|Медные кудри/);a.match(opts,/value="42\.3"/);
 }
});
test('combat HUD uses the fighter rank, official rating, HP and Qi on both sides',()=>{
 for(const [xp,rank] of [[0,'D'],[100,'C'],[300,'B'],[600,'A'],[1000,'S']]){
  const s=battle(),h=s.party[s.active];
  Object.assign(h,{xp,rating:1432,qi:38,hp:123,name:'<Герой>'});
  Object.assign(s.quest.enemy,{class:'A+',maxHp:500,hp:310,qi:0});
  const html=mount(s).root.innerHTML.split('<div class="ex-stage-v8">')[1].split('<canvas')[0];
  a.deepEqual([...html.matchAll(/data-rank="([DCBAS])"/g)].map(m=>m[1]),[rank,'A']);
  a.ok(html.includes('Рейтинг 1432'));a.ok(html.includes('Рейтинг —'));
  a.ok(html.includes('&lt;Герой&gt;'));a.ok(!html.includes('<Герой>'));
  a.deepEqual([...html.matchAll(/aria-valuemax="(\d+)" aria-valuenow="(\d+)"/g)].map(m=>m.slice(1).map(Number)),[[E.stats(h).hp,123],[100,38],[500,310],[100,0]]);
 }
});
test('tournament HUD keeps the two competitors and their ratings in place across turns',()=>{
 const s=E.newGame(['Р','Л'],['ring','spear'],'Азия',[25,42]);
 s.party[0].rating=1255;s.party[1].rating=988;s.party[1].xp=600;
 const id=E.createTournament(s,{format:'knockout',size:4,bo:1,finalBo:3});
 E.joinTournament(s,id,0);E.joinTournament(s,id,1);E.finishTurn(s,0);E.finishTurn(s,1);
 E.startTournamentMatch(s,id,E.TOURNAMENTS.pending(s.tournaments[0])[0].id);
 s.quest.duel.forEach((f,i)=>{f.rating=s.party[i].rating;});
 for(const side of [0,1]){
  s.quest.side=side;
  const html=mount(s).root.innerHTML;
  a.deepEqual([...html.matchAll(/aria-label="Рейтинг (\d+)"/g)].map(m=>+m[1]),s.quest.duel.map(f=>f.rating));
 }
});
test('a renegade bounty takes the place of rating',()=>{
 const s=battle();s.quest.enemy.npc={status:'R',class:'B',bounty:1200};s.quest.enemy.class='B';
 a.match(mount(s).root.innerHTML,/Награда 1200 крипты/);
});

function tour89(key='rookie'){
 const s=E.newGame(['Игрок'],['ring'],'Север',[25]);
 s.party[0].portrait=3;
 E.joinTournament(s,key,0);s.weekPhase='tournaments';E.prepareTournaments(s,()=>.42);
 return s;
}
test('111 distinct approved portrait addresses, local 4 by 3 sheets and HUD',()=>{
 const images=new Set();
 for(const {skin:id,portrait} of E.PORTRAITS){const h={id};
  const html=V.portrait({...h,skin:h.id,portrait});
  const file=html.match(/assets\/v8\/faces\/\d+\.webp/)[0];
  a.ok(fs.statSync(require.resolve('../'+file)).size>5000);
  images.add(html.match(/style="([^"]+)"/)[1]);
  a.ok(V.fighterHud({skin:h.id,portrait,name:'Тест',hp:50},'left','B').includes(html));
 }
 a.equal(images.size,111);
});
test('gallery in setup and closet, selected face and ability edit survive reload',()=>{
 a.equal((mount(null).root.innerHTML.match(/name="faceId"/g)||[]).length,111);
 const s=E.newGame(['Я'],['ring'],'Север',[25]),ui=mount(s);
 ui.click('gear');a.match(ui.root.innerHTML,/name="impulseName"/);
 ui.submit('ex-appearance',{faceId:'42.2'});
 ui.submit('ex-skills',{skillName:'Ветер',effect:'drain',skillIcon:'⚡',ultName:'Пик',ultIcon:'✹',impulseName:'  Заря  '});
 const saved=E.migrate(ui.saved()),h=saved.party[0];
 a.deepEqual([h.skin,h.portrait,h.impulseName,h.skill.name,h.skill.eff,h.ultimate.name],[42,2,'Заря','Ветер','drain','Пик']);
 a.ok(mount(saved).root.innerHTML.includes(V.portrait(h)));
});
test('Импульс и аватар следуют за героем в бою и сюжетной сцене',()=>{
 const s=battle(),h=s.party[0];h.impulseName='Всплеск';h.portrait=1;
 a.match(mount(s).root.innerHTML,/Всплеск · /);
 E.action(s,'qi');a.match(s.quest.log.join(' '),/Всплеск/);
 const n=battle();n.quest.enemy.hp=1;E.action(n,'attack');
 a.match(mount(n).root.innerHTML,/ex-story-faces/);
});
test('v7 migration, active tournament, repeated sprites and BO series keep their faces',()=>{
 const s=tour89(),t=s.tournaments[0],npc=t.participants.filter(p=>p.fighter);
 a.equal(new Set(npc.map(p=>p.fighter.skin+'-'+p.fighter.portrait)).size,31);
 E.startTournamentMatch(s,t.id,E.TOURNAMENTS.pending(t)[0].id);
 s.version=7;for(const p of npc)delete p.fighter.portrait;
 for(const f of [...s.quest.duel,...s.quest.templates,...s.party]){delete f.portrait;delete f.impulseName}
 const saved=E.migrate(JSON.parse(JSON.stringify(s)));
 a.equal(saved.version,9);a.equal(saved.party[0].impulseName,'Импульс');
 saved.quest.entrants.forEach((p,i)=>{
  const f=p.human===0?saved.party[0]:E.TOURNAMENTS.participant(saved.tournaments[0],p.id).fighter;
  a.ok(Number.isInteger(f.portrait));a.equal(saved.quest.duel[i].portrait,f.portrait);a.equal(saved.quest.templates[i].portrait,f.portrait);
 });
 a.deepEqual(E.migrate(JSON.parse(JSON.stringify(saved))),JSON.parse(JSON.stringify(saved)));
});
test('bracket has five seeded rounds, pending match CTA, groups and ranked results',()=>{
 const s=tour89(),ui=mount(s);
 a.match(ui.root.innerHTML,/1\/16 финала/);a.match(ui.root.innerHTML,/Полуфинал/);
 a.match(ui.root.innerHTML,/Ваши матчи/);a.match(ui.root.innerHTML,/Победитель пары/);
 a.match(ui.root.innerHTML,/data-ex="tournamentMatch"/);
 const group=mount(tour89('semi')).root.innerHTML;
 a.match(group,/Группа A/);a.match(group,/ex-qualified/);
 a.match(group,/ex-face/);
});


test('tournament preview never reads or overwrites the active player',()=>{
 const s=E.newGame(['Реальный игрок'],['ring'],'Север',[25]),ui=mount(s,true);
 a.ok(ui.root.innerHTML.includes('Ваши матчи'));
 a.ok(!ui.root.innerHTML.includes('Реальный игрок'));
 ui.click('gear');
 a.deepEqual(ui.saved(),JSON.parse(JSON.stringify(s)));
});
test('all knockout, group and Swiss stages remain accessible at the end of the championship',()=>{
 const s=tour89('regional'),t=s.tournaments[0],T=E.TOURNAMENTS;
 while(t.status==='active'){
  const m=T.pending(t)[0];if(m)T.mapResult(t,m.id,m.a);else T.progress(t);
 }
 const html=mount(s).root.innerHTML;
 for(const label of ['Группа E','Швейцарка','Раунд 4 из 4','Полуфинал','Финал','ex-champion'])a.ok(html.includes(label),label);
 a.ok(!html.includes('data-ex="tournamentMatch"'));
});


// The annotated sheets were supplied out of atlas order. Values below are one-based columns.
const crossed={39:[3],40:[3],36:[2,3],37:[2,3],24:[4],25:[3],26:[2,4],30:[3,4],31:[3],32:[3,4],19:[2],20:[3],21:[2,3],22:[1,2,3,4],23:[2],15:[2,3],16:[2,4],17:[3],28:[3]};
test('the 8 marked sheets lose exactly 30 faces and keep the original atlas coordinates',()=>{
 const keys=[];
 for(const id of [...Array.from({length:26},(_,i)=>15+i),42]){
  for(let n=0;n<4;n++){
   if(crossed[id]?.includes(n+1))continue;
   keys.push(id+'.'+n);
   const row=id===42?26:id-15,html=V.portrait({skin:id,portrait:n});
   a.ok(html.includes('faces/'+Math.floor(row/3)+'.webp'));
   a.ok(html.includes('background-position:'+(n*100/3)+'% '+(row%3*50)+'%'));
  }
 }
 for(let id=43;id<=55;id++)for(let n=0;n<3;n++)if(!["46.1","46.2","47.1","48.2","52.1","54.1"].includes(id+"."+n))keys.push(id+'.'+n);
 a.deepEqual(E.PORTRAITS.map(f=>f.key).sort(),keys.sort());
 const html=mount(null).root.innerHTML;
 a.deepEqual([...html.matchAll(/name="faceId" value="([^"]+)"/g)].map(m=>m[1]).sort(),keys);
 const allowed=new Set(E.PORTRAITS.map(f=>V.portrait(f)));
 for(const [skin,cols] of Object.entries(crossed))for(const c of cols)a.ok(allowed.has(V.portrait({skin:+skin,portrait:c-1})));
 for(let i=0;i<500;i++)a.ok(allowed.has(V.portrait({name:'NPC'+i})));
});
test('migration keeps untouched portraits and uses a playable fallback for removed portraits',()=>{
 for(const id of [...Array.from({length:26},(_,i)=>15+i),42]){
  for(let n=0;n<4;n++){
   const s=E.newGame(['Тест'],['sword'],'Север',[25]);
   s.version=8;Object.assign(s.party[0],{skin:id,portrait:n,coins:613,xp:140,impulseName:'Гром'});
   const h=E.migrate(s).party[0];
   a.deepEqual([h.skin,h.portrait,h.coins,h.xp,h.impulseName],[id===22?28:id,crossed[id]?.includes(n+1)?0:n,613,140,'Гром']);
  }
 }
});
test('old tournament and its live copies, including the opposing fighter, agree on the replacement',()=>{
 const s=tour89(),t=s.tournaments[0];E.startTournamentMatch(s,t.id,E.TOURNAMENTS.pending(t)[0].id);
 const i=s.quest.entrants.findIndex(p=>p.fighter),p=s.quest.entrants[i];s.version=8;
 const f=E.TOURNAMENTS.participant(t,p.id).fighter;
 for(const x of [f,s.quest.duel[i],s.quest.templates[i]])Object.assign(x,{skin:22,portrait:2});
 s.quest.side=1-i;s.quest.enemy=s.quest.duel[i];
 const out=E.migrate(JSON.parse(JSON.stringify(s))),q=out.quest;
 const face=E.TOURNAMENTS.participant(out.tournaments[0],p.id).fighter;
 for(const x of [q.entrants[i].fighter,q.templates[i],q.duel[i],q.enemy])a.deepEqual([x.skin,x.portrait],[28,face.portrait]);
 a.ok(!crossed[28].includes(face.portrait+1));
});
test('all bots pick legal faces even when the draw reuses a sprite',()=>{
 for(let week=1;week<=35;week++){
  const s=E.newGame(['Я'],['sword'],'Азия',[25]);s.week=week;
  E.joinTournament(s,'rookie',0);E.finishTurn(s,0);
  const keys=s.tournaments[0].participants.filter(p=>p.fighter).map(({fighter:h})=>{
   a.ok(!crossed[h.skin]?.includes(h.portrait+1));return h.skin+'.'+h.portrait;
  });
  a.equal(new Set(keys).size,31);
 }
});

test('portrait gallery demo previews the complete selection without loading an existing game',()=>{
 const s=E.newGame(['Не трогать'],['ring'],'Север',[25]),ui=mount(s,'portraits');
 a.equal((ui.root.innerHTML.match(/name="faceId"/g)||[]).length,111);
 a.doesNotMatch(ui.root.innerHTML,/Не трогать|Начать игру/);
 a.deepEqual(ui.saved(),JSON.parse(JSON.stringify(s)));
});
test('changing the face in the gallery updates the preview, preserving the selected pose',()=>{
 const handlers={},preview={firstElementChild:{setAttribute(){}}},label={},calls=[];
 const root={addEventListener:(k,fn)=>handlers[k]=fn,querySelector:q=>q==='#ex-look-preview'?preview:q.includes('aria-pressed')?{dataset:{value:'guard'}}:null};
 const context={window:{Expedition:E,SpectrVisuals:{...V,preview:(_,skin,weapon,pose)=>calls.push({skin,weapon,pose})}},document:{createElement:()=>root,body:{appendChild(){},classList:{add(){}}},addEventListener(){}},localStorage:{getItem(){return null}},clearTimeout(){},setTimeout(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../ui.js'),'utf8'),context);
 handlers.change({target:{name:'faceId',form:{elements:{faceId:{value:'42.3'},weapon:{value:'ring'}},querySelector:()=>label}}});
 a.deepEqual(calls,[{skin:42,weapon:'ring',pose:'guard'}]);
 a.ok(label.innerHTML.includes(V.portrait({skin:42,portrait:3})));a.match(preview.innerHTML,/data-look="42"/);
});

test('combat training shows both hits, guard charges and keeps the existing career untouched',()=>{
 const saved=battle(),ui=mount(saved,'combat');a.match(ui.root.innerHTML,/Блок 90%/);a.match(ui.root.innerHTML,/осталось 3 из 3/);
 ui.click('action','skill');a.match(ui.root.innerHTML,/Действие выполняется/);ui.finish();a.match(ui.root.innerHTML,/Штрафная атака/);
 ui.finish();ui.tick();ui.finish();ui.click('battleTab','log');a.match(ui.root.innerHTML,/Штрафная атака/);
 a.deepEqual(ui.saved(),JSON.parse(JSON.stringify(saved)));
});
test('field mission uses forest environment on the actual battle screen',()=>{const s=battle(),ui=mount(s);a.match(ui.root.innerHTML,/data-arena="forest"/);a.match(ui.root.innerHTML,/БЮРО \/ ЛЕСНАЯ ЗОНА/);});

test('main menu is available on setup, career and battle screens',()=>{
 for(const s of [null,E.newGame(['А'],['sword'],'Север',[0]),battle()])a.match(mount(s).root.innerHTML,/data-ex="mainMenu"/);
});
test('main menu during playback saves the real battle and cancels autoplay and stale visuals',()=>{
 const ui=mount(battle());
 ui.click('action','attack');
 const committed=ui.saved();
 ui.click('mainMenu');
 a.equal(ui.root.hidden,true);
 a.equal(ui.menuVisits(),1);
 ui.finish();ui.tick();
 a.equal(ui.root.hidden,true);
 a.deepEqual(ui.saved(),committed);
 ui.open();
 a.equal(ui.root.hidden,false);
 a.deepEqual(ui.saved(),committed);
 a.match(ui.root.innerHTML,/ex-combat-canvas/);
});
test('main menu cancels scheduled autoplay before the next action',()=>{
 const ui=mount(battle());ui.click('auto');
 const saved=ui.saved();ui.click('mainMenu');ui.tick();
 a.deepEqual(ui.saved(),saved);
 a.equal(ui.root.hidden,true);
 ui.open();a.equal(ui.root.hidden,false);
});

test('room and city place the sole main menu button at the bottom and resume the same view',()=>{
 for(const view of ['room','city']){
  const s=E.newGame(['А'],['sword'],'Север',[0]);s.view=view;
  const ui=mount(s),html=ui.root.innerHTML;
  a.match(html,/<nav class="ex-career-nav"/);
  a.ok(html.indexOf('ex-career-nav')>html.indexOf('ex-location'));
  a.equal((html.match(/data-ex="mainMenu"/g)||[]).length,1);
  ui.click('mainMenu');a.equal(ui.root.hidden,true);a.equal(ui.saved().view,view);
  ui.open();a.match(ui.root.innerHTML,/ex-career-nav/);
 }
 a.doesNotMatch(mount(battle()).root.innerHTML,/ex-career-nav/);
});
test('career hub has one player table, permanent six-item navigation, clock and pinned end-week button',()=>{
 const s=E.enableCareer(E.newGame(['Неон'],['sword'],'Север',[0]));
 const ui=mount(s);const html=ui.root.innerHTML;
 a.equal((html.match(/class="ex-player-panel"/g)||[]).length,1);
 a.match(html,/data-ex="finishTurn"[^>]*>Завершить неделю/);
 a.match(html,/<nav class="ex-career-nav"/);
 for(const key of ['room','city','board','world','profile','mainMenu'])a.match(html,new RegExp('data-ex="'+key+'"'));
 a.match(html,/data-ex="city"[^>]*>[\s\S]*?class="ex-clock"/);
 ui.click('world');a.match(ui.root.innerHTML,/Карта мира/);
 ui.click('profile');a.match(ui.root.innerHTML,/Личный шкаф/);
});
test('introduction immediately shows the upcoming match in the compact player card',()=>{
 const s=E.enableCareer(E.newGame(['Неон'],['sword'],'Север',[0]));E.startIntroduction(s,()=>.4);
 const ui=mount(s);a.match(ui.root.innerHTML,/Ближайший матч/);a.match(ui.root.innerHTML,/Вступительный турнир/);
 a.doesNotMatch(ui.root.innerHTML,/Запись на официальные турниры/);
 const m=E.upcomingMatch(s);ui.click('tournamentMatch',m.tid+'|'+m.mid);
 a.match(ui.root.innerHTML,/ex-combat-canvas/);a.doesNotMatch(ui.root.innerHTML,/Сдать карту/);
});

test('full knockout grid keeps all rounds visible and shows rating, rank and portrait without equipment',()=>{
 const s=tour89();s.party[0].rating=1800;
 const html=mount(s).root.innerHTML;
 a.match(html,/ex-tree-scroll/);a.match(html,/ex-tree-link join/);a.match(html,/--cols:5;--rows:16/);
 a.match(html,/data-rank="A" aria-label="Ранг A"/);a.match(html,/aria-label="Рейтинг 1800"/);
 a.doesNotMatch(html,/ex-entry-weapon/);a.match(html,/ex-face/);a.match(html,/2600\+/);
 for(const label of ['1/16 финала','1/8 финала','Четвертьфинал','Полуфинал','Финал'])a.ok(html.includes(label),label);
});
test('daily double elimination shows both branches and actual feeder labels before matches exist',()=>{
 const s=E.enableCareer(E.newGame(['Игрок'],['katana'],'Север'));s.party[0].rating=1000;E.playImmediate(s,'local',()=>.37);
 const html=mount(s).root.innerHTML;
 for(const label of ['Верхняя · U1','Верхняя · U2','Верхняя · U3','Нижняя · L1','Нижняя · L2','Гранд-финал','Проигравший U3','Победитель L2'])a.ok(html.includes(label),label);
 a.match(html,/--cols:3;--rows:4/);
 a.match(html,/data-rank="B" aria-label="Ранг B"/);
});
test('gallery presents all implemented weapons and rank boundaries use one source of truth',()=>{
 const html=mount(null).root.innerHTML;
 a.doesNotMatch(html,/name="(weapon|region|mode|effect|ultName)"/);
 const s=E.enableCareer(E.newGame(['Рэй'],['ring'],'Север'));E.recruit(s);s.induction.step='kit';
 const kit=mount(s).root.innerHTML;
 a.equal((kit.match(/name="coat"/g)||[]).length,3);
 for(const w of E.WEAPONS)a.ok(kit.includes(w.name));
 for(const [i,r] of E.CAREER_LEVELS.entries()){a.equal(E.careerRank({rating:r.rating}),r.id);if(i)a.equal(E.careerRank({rating:r.rating-1}),E.CAREER_LEVELS[i-1].id);}
});
test('finale holds the defeated left fighter and names the right winner, then returns to the score',()=>{
 const s=tour89(),t=s.tournaments[0],m=E.TOURNAMENTS.pending(t)[0];
 if(m.a==='h0')[m.a,m.b]=[m.b,m.a];
 E.startTournamentMatch(s,t.id,m.id);s.quest.side=1;s.quest.turn='party';s.quest.duel[0].hp=1;s.quest.duel[0].guard=0;
 const ui=mount(s);ui.click('action','attack');ui.finish();
 a.match(ui.root.innerHTML,/ex-ko left/);a.match(ui.root.innerHTML,/Игрок<\/b><strong>ПОБЕДИТЕЛЬ!/);
 ui.click('victoryNext');a.match(ui.root.innerHTML,/РЕЗУЛЬТАТ КАРТЫ/);
});
test('fast intro pauses at the victory banner',()=>{
 const s=E.enableCareer(E.newGame(['Рэй'],['katana'],'Север'));E.startIntroduction(s);
 const t=s.tournaments[0];E.startTournamentMatch(s,t.id,E.TOURNAMENTS.pending(t)[0].id);
 const ui=mount(s);ui.click('fast');a.match(ui.root.innerHTML,/Рэй<\/b><strong>ПОБЕДИТЕЛЬ!/);
});
test('full registration, tournament and regional escort with reloads',()=>{
 for(const r of E.REGIONS){
  let ui=mount(null);
  ui.submit('ex-setup',{faceId:'54.0',heroName:'Ника'});
  const officers=new Set();
  for(let i=0;i<2;i++){officers.add(ui.talk().actors[0].name);ui.talk().next();}
  ui.submit('in-kit',{weapon:'daggers',coat:'2'});
  officers.add(ui.talk().actors[0].name);a.equal(officers.size,3);
  ui.talk().next();a.equal((ui.root.innerHTML.match(/name="effect"/g)||[]).length,14);
  ui.submit('in-power',{effect:'barrier',ultName:'Пик',ultIcon:'⚡',phrase:'Привет'});
  a.match(ui.talk().actors[0].name,/Капитан/);ui.talk().next();
  ui.submit('in-sign',{});let s=ui.saved();
  for(let j=0;j<2;j++){
   const m=E.upcomingMatch(s);E.startTournamentMatch(s,m.tid,m.mid);
   while(s.quest.stage==='battle')E.autoStep(s,()=>.4);
   ui=mount(s);ui.click('tournamentContinue');s=ui.saved();
  }
  a.match(ui.root.innerHTML,/Кубок ваш/);ui.click('inLeagues');
  for(const league of E.REGIONS)a.ok(ui.root.innerHTML.includes(league.league));
  ui.click('inRegion',r.label);ui=mount(ui.saved());
  const master=E.WORLD.arbiters.find(x=>x.role==='Магистр'&&x.region===r.label);
  a.ok(ui.talk().actors[0].name.includes(master.name));ui.talk().next();
  a.equal(ui.saved().view,'room');a.ok(!ui.saved().induction);a.equal(ui.saved().region,r.label);
 }
});
test('ГМ включается отдельно, бой отряда не меняет карьеру',()=>{
 const s=E.enableCareer(E.newGame(['Юля','Дима'],['ring','katana'],'Азия',[1,2])),ui=mount(s);
 a.ok(!ui.root.innerHTML.includes('data-ex="gm"'));ui.gm();ui.open();a.ok(ui.root.innerHTML.includes('data-ex="gm"'));
 ui.click('gm');const original=ui.saved();a.ok(ui.root.innerHTML.includes('Охотник в белом капюшоне'));
 ui.submit('gm-scene',{member:['0','1'],opponent:'hunter'});
 a.ok(ui.root.innerHTML.includes('ГМ · РАНГ A'));a.deepEqual(ui.saved(),original);
 ui.click('fast');a.ok(ui.root.innerHTML.includes('ПОВЕРЖЕН'));ui.click('victoryNext');
 a.ok(ui.root.innerHTML.includes('gm-scene'));a.deepEqual(ui.saved(),original);
 ui.gm();ui.open();a.ok(!ui.root.innerHTML.includes('gm-scene'));
});
