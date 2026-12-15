const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const E=require('../engine.js');
const source=fs.readFileSync(path.join(__dirname,'../ui.js'),'utf8');
function mount(state){
 const handlers={};const root={innerHTML:'',addEventListener:(name,fn)=>handlers[name]=fn};
 const values=new Map(state?[['spectr2.expedition.v3',JSON.stringify(state)]]:[]);
 const context={FormData:class{constructor(form){this.values=form.values;}get(k){return this.values[k]??null;}getAll(k){return this.values[k]||[];}},window:{Expedition:E},document:{createElement:()=>root,body:{appendChild(){},classList:{add(){},remove(){}}},addEventListener(){}},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},setTimeout:()=>1,clearTimeout(){}};
 vm.runInNewContext(source,context);
 return {root,submit:(id,values)=>handlers.submit({preventDefault(){},target:{id,values}}),click:(action,value='')=>handlers.click({target:{closest:()=>({dataset:{ex:action,value:String(value)}})}})};
}
function make(){const s=E.newGame(['А','Б','В'],['sword','ring','katana'],'Азия');E.board(s,()=>.5);return s;}
test('UI: создание и все основные экраны строятся без ошибок',()=>{
 assert.match(mount(null).root.innerHTML,/СОЗДАНИЕ ГЕРОЕВ/);
 const ui=mount(make());for(const action of ['shop','gear','packs','packsClose','board','computer','lore','room']){ui.click(action);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);}
 ui.click('prepare',0);assert.match(ui.root.innerHTML,/Запись на миссию/);
});
test('UI: новая ситуация, проверка и продолжение к бою доступны кнопками',()=>{
 const s=make();E.start(s,1);delete s.quest.missionId;delete s.quest.bricks;s.quest.stage='interlude';s.quest.battleIndex=1;E.advance(s);
 const ui=mount(s);assert.match(ui.root.innerHTML,/Генератор защиты/);
 ui.click('choose','test');assert.match(ui.root.innerHTML,/Бросить d20/);
 ui.click('roll','quest');assert.match(ui.root.innerHTML,/Путь продолжается/);
 ui.click('advance');assert.match(ui.root.innerHTML,/Досчитать этот бой/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});

test('UI: одна проверка выбранного героя, три навыка и результат',()=>{
 const s=make();s.board=[E.campaignOffer('c1')];E.start(s,0,[0,1,2]);E.advance(s);const ui=mount(s);
 for(const word of ['Общение','Смекалка','Ловкость','единственную проверку'])assert.ok(ui.root.innerHTML.includes(word));
 ui.submit('ex-story',{hero:'1',skill:'wits',dice:'1'});assert.match(ui.root.innerHTML,/Осложнение/);assert.match(ui.root.innerHTML,/Б: d20/);assert.doesNotMatch(ui.root.innerHTML,/id="ex-story"/);ui.click('advance');assert.match(ui.root.innerHTML,/Развитие/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});
test('UI: сюжетный бой и отступление возвращают к рассказчику',()=>{
 const s=make();s.board=[E.campaignOffer('c1')];E.start(s,0);E.advance(s);E.storyCheck(s,0,'wits',20);E.advance(s);const ui=mount(s);ui.click('storyFight');assert.match(ui.root.innerHTML,/Решение принято/);ui.click('advance');assert.match(ui.root.innerHTML,/Импульс/);ui.click('retreat');assert.match(ui.root.innerHTML,/После столкновения/);ui.click('advance');assert.match(ui.root.innerHTML,/Кульминация/);
});

test('UI: сезон завершается после подтверждения, отмена сохраняет влияние',()=>{
 const s=make();s.view='room';s.worldShift=2;s.worldBalance={bureau:2,corporations:0,underground:0};
 const ui=mount(s);assert.match(ui.root.innerHTML,/Завершить сезон/);
 ui.click('seasonPrompt');assert.match(ui.root.innerHTML,/Начать новый сезон/);ui.click('close');assert.match(ui.root.innerHTML,/События сезона 2/);
 ui.click('seasonPrompt');ui.click('season');assert.match(ui.root.innerHTML,/Сезон 2/);assert.match(ui.root.innerHTML,/События сезона 0/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});

test('UI: запись, ходы недели, подготовка по очереди и рассказчик',()=>{
 const s=make();s.view='room';const ui=mount(s);ui.click('board');assert.match(ui.root.innerHTML,/Доска миссий Бюро/);ui.click('prepare',1);ui.submit('ex-launch',{squad:['0','1','2']});assert.match(ui.root.innerHTML,/Запись на миссию/);
 for(let i=0;i<3;i++)ui.click('finishTurn');assert.match(ui.root.innerHTML,/Собирается А/);ui.click('readyHero');assert.match(ui.root.innerHTML,/Собирается Б/);ui.click('readyHero');assert.match(ui.root.innerHTML,/Собирается В/);ui.click('readyHero');assert.match(ui.root.innerHTML,/К первой проблеме/);ui.click('advance');assert.match(ui.root.innerHTML,/Прибытие/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});

test('UI: календарь, бесплатная личная запись и собственный турнир',()=>{const ui=mount(make());ui.click('tournaments');assert.match(ui.root.innerHTML,/Региональный чемпионат/);assert.match(ui.root.innerHTML,/Швейцарка/);ui.click('joinTournament','rookie|0');assert.match(ui.root.innerHTML,/А · записан/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);ui.submit('ex-custom-tournament',{name:'Кубок друзей',format:'knockout',size:'4',bo:'1',finalBo:'3',playoffBo:'1',groups:'2',qualify:'2',rounds:'3'});assert.match(ui.root.innerHTML,/Кубок друзей/);assert.match(ui.root.innerHTML,/пока никто/);});
test('UI: личный матч, результат карты и возврат к сетке',()=>{const s=make();E.joinTournament(s,'rookie',0);for(let i=0;i<3;i++)E.finishTurn(s,i);E.prepareTournaments(s,()=>.4);const t=s.tournaments[0],m=E.TOURNAMENTS.pending(t).find(m=>[m.a,m.b].includes('h0'));E.startTournamentMatch(s,t.id,m.id);const ui=mount(s);assert.match(ui.root.innerHTML,/Досчитать карту/);ui.click('fast');assert.match(ui.root.innerHTML,/РЕЗУЛЬТАТ КАРТЫ/);ui.click('tournamentContinue');assert.match(ui.root.innerHTML,/ТУРНИРНЫЙ КАЛЕНДАРЬ/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);});

test('UI: компактная недельная доска содержит D, два C и по одному B/A/S',()=>{const s=make(),ui=mount(s);ui.click('board');const rows=ui.root.innerHTML.match(/<button type="button" class="ex-mission-row"[\s\S]*?<\/button>/g);assert.equal(rows.length,6);assert.deepEqual(rows.map(row=>row.match(/class="ex-mission-rank" data-rank="(.)"/)[1]),['D','C','C','B','A','S']);assert.doesNotMatch(ui.root.innerHTML,/ex-mission-placeholder/);});
test('UI v6: личная комната, выбор героя, город и работающие адреса',()=>{const ui=mount(make());assert.match(ui.root.innerHTML,/ex-player/);assert.doesNotMatch(ui.root.innerHTML,/aria-label="Участники партии"/);for(const action of ['city','cafe','city','club','city','shop','room','computer','room']){ui.click(action);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);}ui.click('city');for(const word of ['Бюро','Бойцовский клуб','Ресторан','Центральный молл','Арена'])assert.ok(ui.root.innerHTML.includes(word));});
test('UI v6: состав приглашения по умолчанию содержит только выбранного героя',()=>{const s=make();s.active=1;const ui=mount(s);ui.click('prepare',1);const checked=ui.root.innerHTML.match(/name="squad"[^>]*checked/g);assert.equal(checked.length,1);assert.match(checked[0],/value="1"/);});
test('UI v6: кейсы можно отдать, трудность видна для каждого навыка',()=>{const s=make();s.board=[E.campaignOffer('c2')];E.start(s,0,[0,1]);E.advance(s);E.storyCheck(s,0,'wits',20);E.advance(s);const ui=mount(s);assert.match(ui.root.innerHTML,/Порог 18/);assert.match(ui.root.innerHTML,/Передать кейсы/);ui.click('surrenderCargo');assert.match(ui.root.innerHTML,/Вы отдаёте кейсы/);ui.click('advance');assert.match(ui.root.innerHTML,/без кейсов/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);});
test('UI v7: городские покупки, вклад, казино и жильё имеют работающие формы',()=>{const s=make();s.party[0].coins=20000;const ui=mount(s);ui.click('city');for(const word of ['Центральный молл','Парк','Банк','Казино','Недвижимость'])assert.match(ui.root.innerHTML,new RegExp(word));ui.click('shop');ui.submit('ex-buy-med',{quantity:'10'});assert.match(ui.root.innerHTML,/Покупка доставлена/);ui.click('bank');ui.submit('ex-deposit',{amount:'1000'});assert.match(ui.root.innerHTML,/возврат 1200 · Сезон 1 · неделя 11/);ui.click('casino');ui.submit('ex-roulette',{bet:'10',number:'7',color:'red'});assert.match(ui.root.innerHTML,/ex-casino-result/);ui.click('housing');ui.click('homeBuy',1);ui.click('room');assert.match(ui.root.innerHTML,/Городская студия/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);});
test('UI v7: собственный план без бонуса показывает рассказ до следующей сцены',()=>{const s=make();s.board=[E.campaignOffer('c2')];E.start(s,0,[1]);E.advance(s);const ui=mount(s);assert.match(ui.root.innerHTML,/value="custom"/);ui.submit('ex-story',{hero:'1',skill:'custom',dice:'20'});assert.match(ui.root.innerHTML,/Б — пробует собственный план/);assert.match(ui.root.innerHTML,/d20 20 \+ 0/);assert.match(ui.root.innerHTML,/Далее/);});
test('UI v7: герой вне состава не появляется в боевом кадре после загрузки',()=>{const s=make();s.party[0].name='НЕУЧАСТНИК';s.board=[E.campaignOffer('c2')];E.start(s,0,[1]);E.advance(s);E.storyCheck(s,1,'wits',20);E.advance(s);E.storyChoice(s,'fight');s.active=0;const ui=mount(s);assert.doesNotMatch(ui.root.innerHTML,/НЕУЧАСТНИК/);ui.click('action','attack');assert.doesNotMatch(ui.root.innerHTML,/НЕУЧАСТНИК/);});

test('UI: доска миссий Бюро открывает существующий еженедельный календарь',()=>{const ui=mount(make());ui.click('board');assert.match(ui.root.innerHTML,/Доска миссий Бюро/);assert.match(ui.root.innerHTML,/Еженедельные турниры/);ui.click('tournaments');assert.match(ui.root.innerHTML,/ТУРНИРНЫЙ КАЛЕНДАРЬ/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);ui.click('board');assert.match(ui.root.innerHTML,/Доска миссий Бюро/);});
test('UI: мировая лестница в Бюро показывает игрока первым, реальные места и начинает бой',()=>{const s=E.enableCareer(make());s.view='board';const ui=mount(s);assert.match(ui.root.innerHTML,/Мировая лестница/);ui.click('ladder');assert.match(ui.root.innerHTML,/ЕДИНАЯ МИРОВАЯ ЛЕСТНИЦА/);assert.match(ui.root.innerHTML,/ex-ladder-me/);assert.match(ui.root.innerHTML,/Сила 0\/100/);ui.click('ladderFight');assert.match(ui.root.innerHTML,/Досчитать карту/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);});
test('UI: местная сетка показывает верхний и нижний раунд, доступна до конца недели',()=>{const s=E.enableCareer(make());s.view='board';const ui=mount(s);ui.click('localTour');assert.match(ui.root.innerHTML,/Ежедневный Турнир/);assert.match(ui.root.innerHTML,/Верхняя сетка/);assert.match(ui.root.innerHTML,/Играть матч/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);});
test('UI: D-рангу доступны еженедельные турниры; видны призовые всех четырёх мест',()=>{const s=E.enableCareer(make());s.view='tournaments';const ui=mount(s);assert.match(ui.root.innerHTML,/Еженедельные турниры Бюро/);assert.match(ui.root.innerHTML,/4 место/);assert.match(ui.root.innerHTML,/75 крипты/);ui.click('joinTournament','regional|0');assert.match(ui.root.innerHTML,/А · записан/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);});
test('UI: статус силы не зависит от рейтинга, есть отметки всех ступеней',()=>{const s=E.enableCareer(make());s.view='board';s.party[0].strength=70;const ui=mount(s);assert.match(ui.root.innerHTML,/Профессионал/);assert.match(ui.root.innerHTML,/Ранг D/);assert.match(ui.root.innerHTML,/турнирный предел/);assert.match(ui.root.innerHTML,/Сила 70\/100/);});
