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
 assert.match(mount(null).root.innerHTML,/СОЗДАНИЕ ПАРТИИ/);
 const ui=mount(make());for(const action of ['shop','gear','packs','packsClose','board','computer','lore','room']){ui.click(action);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);}
 ui.click('prepare',0);assert.match(ui.root.innerHTML,/Запись на миссию/);
});
test('UI: новая ситуация, проверка и продолжение к бою доступны кнопками',()=>{
 const s=make();E.start(s,1);delete s.quest.bricks;s.quest.stage='interlude';s.quest.battleIndex=1;E.advance(s);
 const ui=mount(s);assert.match(ui.root.innerHTML,/Генератор защиты/);
 ui.click('choose','test');assert.match(ui.root.innerHTML,/Бросить d20/);
 ui.click('roll','quest');assert.match(ui.root.innerHTML,/Путь продолжается/);
 ui.click('advance');assert.match(ui.root.innerHTML,/Досчитать этот бой/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});

test('UI: выбор героя и подхода, ручной d20 и обход после трёх провалов',()=>{
 const s=make();E.start(s,1);s.quest.bricks=[{kind:'challenge',scene:0},{kind:'errand'}];E.advance(s);
 const ui=mount(s);for(const word of ['Убеждение','Техника','Скрытность','Сила','Бонус с первой попытки','Осложнение'])assert.ok(ui.root.innerHTML.includes(word));
 for(let i=0;i<3;i++){ui.submit('ex-challenge',{hero:String(i),approach:'tech',dice:'1'});assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);}
 assert.match(ui.root.innerHTML,/Обойти и продолжить/);assert.match(ui.root.innerHTML,/Пробиться силой/);
 ui.click('challengeContinue');assert.match(ui.root.innerHTML,/Доставка документов/);
});
test('UI: первая удача открывает бонус и завершает сцену без боя',()=>{
 const s=make();E.start(s,1);s.quest.bricks=[{kind:'challenge',scene:1}];E.advance(s);
 const ui=mount(s);ui.submit('ex-challenge',{hero:'0',approach:'persuasion',dice:'20'});
 assert.match(ui.root.innerHTML,/Проблема решена без боя/);ui.click('challengeContinue');assert.match(ui.root.innerHTML,/МИССИЯ ВЫПОЛНЕНА/);
});

test('UI: сезон завершается после подтверждения, отмена сохраняет влияние',()=>{
 const s=make();s.view='room';s.worldShift=2;s.worldBalance={bureau:2,corporations:0,underground:0};
 const ui=mount(s);assert.match(ui.root.innerHTML,/Завершить сезон/);
 ui.click('seasonPrompt');assert.match(ui.root.innerHTML,/Начать новый сезон/);ui.click('close');assert.match(ui.root.innerHTML,/События сезона 2/);
 ui.click('seasonPrompt');ui.click('season');assert.match(ui.root.innerHTML,/Сезон 2/);assert.match(ui.root.innerHTML,/События сезона 0/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});

test('UI: запись, ходы недели, подготовка по очереди и рассказчик',()=>{
 const s=make();s.view='room';const ui=mount(s);ui.click('board');assert.match(ui.root.innerHTML,/выберите ранг/);ui.click('rank',1);ui.click('prepare',0);ui.submit('ex-launch',{squad:['0','1','2']});assert.match(ui.root.innerHTML,/Запись на миссию/);
 for(let i=0;i<3;i++)ui.click('finishTurn');assert.match(ui.root.innerHTML,/Собирается А/);ui.click('readyHero');assert.match(ui.root.innerHTML,/Собирается Б/);ui.click('readyHero');assert.match(ui.root.innerHTML,/Собирается В/);ui.click('readyHero');assert.match(ui.root.innerHTML,/Начать миссию/);ui.click('advance');assert.match(ui.root.innerHTML,/РАССКАЗЧИК/);assert.doesNotMatch(ui.root.innerHTML,/role="alert"/);
});
