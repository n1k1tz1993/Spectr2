/* Spectr2 cooperative expedition rules v4 — актуальный канон в docs/GAME_BIBLE_CURRENT.md.
   Чистые переходы: UI и тесты делят этот движок. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Expedition=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=9;
const catalog=typeof module==='object'?require('./portraits.js'):globalThis.SpectrPortraits;
const {ids:lookIds,activeLook,all:PORTRAITS}=catalog;
function appearance(key){
 const item=catalog.find(key);
 if(!item)throw Error('Выберите доступный портрет');
 return {skin:item.skin,portrait:item.portrait};
}
function attackLabel(h){return h.stance==='rage'?'Серия Ударов':'Удар';}
function impulseLabel(name){return String(name??'').trim().slice(0,40)||'Импульс';}
function assignFaces(t){
 // Preserve valid faces before allocating replacements. Never spend a combat RNG roll.
 const used=new Set(),pending=[];
 for(const p of t.participants){
  const h=p.fighter;
  if(!h)continue;
  if(h.skin===43){const face=catalog.resolve(43,h.portrait);h.skin=face.skin;h.portrait=face.portrait;}
  const key=h.skin+'.'+h.portrait;
  if(catalog.find(key)&&!used.has(key))used.add(key);
  else pending.push(p);
 }
 for(const p of pending){
  const h=p.fighter,id=activeLook(h.skin);
  const list=catalog.options(id),available=list.filter(f=>!used.has(f.key));
  const pool=available.length?available:list;
  const choice=pool[(id+(p.seed??0)+(t.startWeek??0))%pool.length];
  used.add(choice.key);
  Object.assign(h,appearance(choice.key));
 }
}
function migrateLooks(s){
 const fix=(h,source)=>{
  if(!h)return;
  delete h.attackName;
  if(source?.skin!=null){
   h.skin=source.skin;
   h.portrait=source.portrait;
  }
  if(h.skin==null)return;
  const item=catalog.resolve(h.skin,h.skin===22?0:h.portrait);
  h.skin=item.skin;
  h.portrait=item.portrait;
  h.impulseName=impulseLabel(h.impulseName??source?.impulseName);
 };
 s.party.forEach((h,i)=>{h.skin??=25+i;fix(h);});
 for(const t of s.tournaments){
  if(t.circuit)continue;if(t.participants)assignFaces(t);
  for(const p of t.participants||[])fix(p.fighter);
 }
 const q=s.quest;
 if(!q)return;
 if(q.teams){teamBind(q);return}const tour=s.tournaments.find(t=>t.id===q.tournamentId);if(tour?.circuit)return;
 for(const [i,p] of (q.entrants||[]).entries()){
  const source=p.human!=null?s.party[p.human]:tour?.participants.find(x=>x.id===p.id)?.fighter;
  fix(p.fighter,source);fix(q.templates?.[i],source);fix(q.duel?.[i],source);
 }
 for(const h of [...(q.templates||[]),...(q.duel||[])])fix(h);
 fix(q.enemy,q.duel?.[1-q.side]);
}
const TOURNAMENTS=typeof module==='object'?require('./tournaments.js'):globalThis.SpectrTournaments;
const WORLD=typeof module==='object'?require('./world.js'):globalThis.SpectrWorld;

/* ==== РЕГИОНЫ (библия §9): роль + механические модификаторы ==== */
const REGIONS=[
 {label:'Америка',league:'Объединённая Ассоциация Спектров',role:'Коммерция',desc:'Неоновые витрины мира. Крипты много не бывает.',mods:{coins:1.2,fame:1,loot:0,train:1,intel:0}},
 {label:'Европа',league:'Европейский Конкорд',role:'Клубы и школа',desc:'Мастерство прежде славы. Тренировки дают больше опыта.',mods:{coins:1,fame:1,loot:0,train:1.5,intel:0}},
 {label:'Север',league:'Континентальная лига',role:'Индустрия',desc:'Суровая школа и мощная инфраструктура. Находки лучше.',mods:{coins:1,fame:1,loot:1,train:1,intel:0}},
 {label:'Корея',league:'Звёздная Серия',role:'Медиа и звёзды',desc:'Здесь слава дороже крипты.',mods:{coins:1,fame:1.5,loot:0,train:1,intel:0}},
 {label:'Азия',league:'Азиатская лига',role:'Наука и дисциплина',desc:'Измеряют то, что другие ощущают.',mods:{coins:1,fame:1,loot:0,train:1,intel:1}},
];
/* ==== РАНГИ (библия §4, §10): D–S; S — сюжетный резерв, не выдаётся ==== */
const CONTRACT_PAY=[250,550,1000,1800,3200];
const RANKS=[
 {id:'D',dc:8, hp:280,dmg:30,reward:40, fame:2,timer:16},
 {id:'C',dc:11,hp:390,dmg:39,reward:65, fame:4,timer:14},
 {id:'B',dc:14,hp:520,dmg:50,reward:95, fame:7,timer:12},
 {id:'A',dc:17,hp:680,dmg:62,reward:140,fame:12,timer:10},
 {id:'S',dc:19,hp:900,dmg:75,reward:300,fame:25,timer:8},
];
const WEAPONS=[
 {id:'sword',name:'Двуручный меч',damage:30,crit:10,critDamage:160,desc:'Одиночная атака сильнее на 25%.'},
 {id:'ring',name:'Кольцо',damage:21,crit:10,critDamage:160,desc:'Урон Ци +35%, способности стоят на 5 Ци меньше.'},
 {id:'katana',name:'Катана',damage:26,crit:15,critDamage:220,desc:'Самый высокий критический урон.'},
 {id:'daggers',name:'Кинжалы',damage:23,crit:28,critDamage:155,desc:'Крит в серии накладывает кровотечение (до 3 зарядов).'},
 {id:'spear',name:'Копьё',damage:27,crit:12,critDamage:175,desc:'Игнорирует половину защиты противника.'},
];
const RARITIES=['Серое','Зелёное','Синее','Фиолетовое','Оранжевое'];
/* ==== АФФИКСЫ: случайные эффекты снаряжения (редкость = число аффиксов) ==== */
const AFFIXES={
 brutality:{name:'Жестокость',slot:'weapon',min:10,max:30,fmt:v=>`+${v}% урон`},
 sharp:{name:'Остриё',slot:'weapon',min:8,max:25,fmt:v=>`+${v}% шанс крита`},
 vampiric:{name:'Вампиризм',slot:'weapon',min:5,max:15,fmt:v=>`лечит ${v}% от нанесённого урона`},
 venom:{name:'Ядовитый край',slot:'weapon',min:6,max:18,fmt:v=>`яд: ${v}% урона каждый ответ противника`},
 sunder:{name:'Разрушитель',slot:'weapon',min:20,max:50,fmt:v=>`игнорирует ещё ${v}% брони`},
 capacitor:{name:'Ци-конденсатор',slot:'weapon',min:10,max:30,fmt:v=>`+${v} Ци за удар`},
 hunter:{name:'Охотник',slot:'weapon',min:20,max:40,fmt:v=>`+${v}% урона зверям`},
 executioner:{name:'Казнь',slot:'weapon',min:20,max:40,fmt:v=>`+${v}% урона целям ниже 25% HP`},
 stability:{name:'Стабильность',slot:'jacket',min:8,max:20,fmt:v=>`−${v}% получаемого урона`},
 dodge:{name:'Уклонение',slot:'jacket',min:5,max:15,fmt:v=>`${v}% шанс избежать удар`},
 block:{name:'Блок',slot:'jacket',min:5,max:15,fmt:v=>`${v}% шанс блока (урон −60%)`},
 reaction:{name:'Реакция',slot:'jacket',min:1,max:2,fmt:v=>`+${v}% к уклонению`},
 might:{name:'Мощь',slot:'jacket',min:1,max:5,fmt:v=>`+${v} к урону`},
};
const AFFIX_N=[0,1,2,3,3];
const ORANGE_NAMES={weapon:['Звезда рассвета','Эхо бездны'],jacket:['Световой панцирь','Ночная эгида']};
/* Пулы имён по качеству: генератор берёт случайное из 5 (оранжевый — уникальные имена) */
const GEAR_TITLES={
 jacket:[
 'Пыль дорог|Старая косуха|Запасной состав|Полевая куртка|Худи скитальца|След асфальта|Плащ бродяги|Два журавля',
 'Бомбер пилота|Встречный ветер|Лесной дозор|Ночная смена|Худи Воина|Поворот судьбы|Мантия следопыта|Крылья рассвета',
 'Линия прибоя|Первый состав|Шинель Адмирала|Плечо Стража|Худи Шторма|Форсаж|Северный фронт|Тигр под снегом',
 'Полночный сад|Пульс района|Клятва Стража|Плащ Изгнанника|Худи Бездны|Тень гонщика|Вуаль Хаоса|Танец журавля',
 'Мантия Тирана|Куртка Авангард|Призма вечности|Доспех Солнца|Худи Феникса|Эгида Чемпиона|Плащ Владыки|Тигр заката'],
 katana:[
 'Старая гарда|Грань вокзала|Ржавая луна|Забытый долг|Дальний раскат|Маска бродяги|Отлив|Перо ворона',
 'Бамбуковый лес|Резонатор|Змеиный след|Рог охотника|Глас бури|Клинок Убийцы|Молодая луна|Крыло сокола',
 'Девятый вал|Ионный след|Зуб метели|Осколок неба|Лезвие грома|Ножны Убийц|Лунный прилив|Полёт зимородка',
 'Цветущая ночь|Шов пустоты|Змей затмения|Сон сакуры|Раскол небес|Улыбка Они|Серп новолуния|Перо призрака',
 'Горизонт|Рассвет эпохи|Золотой дракон|Клык императора|Гнев Райдзина|Лик демона|Луна над вулканом|Последний Феникс'],
 sword:['Межевой меч|Тупой тесак|Осколок стали','Меч дозора|Зелёный рубеж|Зов чащи','Северный крест|Ледокол|Сталь прилива','Шрам небес|Суд палача|Тёмный обет','Корона войны|Монолит|Солнечный шип'],
 ring:['Медный обруч|Перстень ученика|Чешуя|Спутник','Узел Цы|Печать дозора|Змеиный круг|Орбита','Пульсар|Око глубин|Ледяной змей|Ось мира','Разлом|Перстень пророка|Кольцо Химеры|Сингулярность','Резонанс|Сердце звезды|Кольцо Дракона|Вечное Солнце'],
 daggers:['Два гвоздя|Сколы|Пара заноз','Зубы волка|Клыки гадюки|Двойной след','Иголки льда|Близнецы шторма|Полярные звёзды','Змеиный поцелуй|Две тени|Жала Бездны','Близнецы'],
 spear:['Длинный шип|Дорожная пика|Заточка','Копьё дозорного|Жало осы|Терновник','Молния Севера|Гарпун|Синяя комета','Игла Судьбы|Копьё Разлома|Приговор','Меридиан']
};

/* ==== РАСХОДНИКИ (переработка): покупаются за крипту, в бою на активного героя ==== */
const CONSUMABLES=[
{id:'med',name:'Усиленный стимулятор',price:60,desc:'Восстанавливает 40% максимального HP. Тратит действие.'},
{id:'stab',name:'Батарея Ци',price:40,desc:'Восстанавливает 50 Ци. Тратит действие.'},
{id:'rage',name:'Зелье ярости',price:75,desc:'На 3 следующих своих атаки урон +40%; до конца эффекта входящий урон +25%.'},
{id:'leech',name:'Зелье жизненного удара',price:60,desc:'Следующая прямая атака лечит на 70% реально нанесённого урона. Серия считается одной атакой.'},
{id:'neut',name:'Очищающее зелье',price:45,desc:'Снимает все негативные эффекты с владельца, включая оглушение и уязвимость от зелья ярости.'},
{id:'smoke',name:'Тактический дым',price:90,desc:'На 3 ответа враг наносит −25% урона, а владелец получает +25% к 3 следующим атакам. Можно применить перед боем.'}
];
// Items from the first game share one quick slot per turn. Old inventory IDs stay valid.
const QUICK=[
 ['ins','Инсайдерские данные',60,'Следующее действие в этом ходу наносит на 15% больше урона и игнорирует уклонение и дым.'],
 ['stim','Стимулятор',90,'Восстанавливает 12% максимального HP.'],
 ['veil','Дымовая шашка',65,'На следующем ходу врага каждый обычный удар по вам с вероятностью 55% промахнётся.'],
 ['gren','Граната «Разлом»',110,'Мгновенный урон в размере 8% максимального HP цели. Блок и барьер действуют.'],
 ['batt','Рудная батарея',70,'Восстанавливает 25 Ци.'],
 ['serum','Сыворотка «Ярость»',80,'До следующего хода наносите на 27% больше урона и получаете на 18% больше.'],
 ['vamp','Кровавый кристалл',85,'В этом ходу лечит на 36% прямого урона, прошедшего по HP.'],
 ['crit','Линза фокуса',100,'В этом ходу шанс критического удара 75% на каждый удар обычной атаки или серии.'],
 ['tag','Маячок',75,'Цель получает на 15% больше прямого урона в течение двух своих ходов. Сочетается с Меткой.'],
 ['flash','Светошумовая шашка',100,'Шанс оглушения 15%. При успехе цель пропускает ход.'],
 ['ana','Анаболик',300,'До конца боя максимум HP и текущее здоровье растут на 15% базового запаса HP.']
].map(([id,name,price,desc])=>({id,name,price,desc,quick:true}));
CONSUMABLES.push(...QUICK,
 {id:'teamGuard',name:'Защитный протокол',price:220,desc:'Весь отряд получает на 20% меньше урона до конца боя. Не складывается.',team:true},
 {id:'teamHeal',name:'Протокол исцеления',price:160,desc:'Восстанавливает каждому 12% от его максимального HP.',team:true},
 {id:'teamAttack',name:'Протокол атаки',price:190,desc:'Урон атак всего отряда +10% до конца боя. Не складывается.',team:true},
 {id:'teamQi',name:'Протокол энергии',price:130,desc:'Восстанавливает по 20 Ци всем бойцам отряда.',team:true},
 {id:'teamClean',name:'Протокол очищения',price:145,desc:'Снимает отрицательные эффекты со всего отряда.',team:true});
function protectedDamage(h,d){return h.effects?.teamGuard?Math.round(d*.8):d}
function protocol(s,h,it){
 const q=s.quest,all=q.teams?q.teams[q.side]:q.tournamentMatch?[h]:squadParty(s);
 for(const f of all.filter(x=>x.hp>0)){
  const max=stats(f).hp;
  switch(it.id){
   case 'teamHeal': f.hp=Math.min(max,f.hp+Math.round(max*.12));break;
   case 'teamQi': if(!f.noQi)f.qi=Math.min(100,f.qi+20);break;
   case 'teamClean':
    for(const k of [...NEGATIVE_EFFECTS,'lock','tag','charge','fracture','smoke','snare','marked','cinder','gmPoison']){
     if(k in f)f[k]=0;if(k!=='smoke')delete f.effects[k];
    }
    break;
   case 'teamGuard': f.effects.teamGuard=20;break;
   case 'teamAttack': f.effects.teamAttack=10;break;
  }
 }
}
const EFFECTS=[
 ['stun','Оглушение','Шанс 45%. При успехе цель пропускает ход, вы ходите ещё раз. После трёх оглушений цель получает иммунитет.'],
 ['pierce','Пробой','Обходит броню, блок и защитную стойку. Барьер поглощает урон.'],
 ['drain','Иссушение','Отнимает до 21 Ци у цели и возвращает вам 9 Ци.'],
 ['wound','Рана','Цель теряет 3% максимального HP в начале трёх следующих ходов. Обновляется без складывания.'],
 ['heal','Восстановление','Дополнительно восстанавливает 6% максимального HP.'],
 ['barrier','Барьер','Поглощает урон до 6,4% максимального HP в течение трёх ходов соперника.'],
 ['mark','Метка','Цель получает на 50% больше прямого урона в течение двух своих ходов.'],
 ['weak','Ослабление','На два хода снижает урон соперника на 34%.'],
 ['reflect','Отражение','Возвращает 50% урона следующей атаки, прошедшего по HP.'],
 ['lock','Печать','На три хода запрещает личную способность, Поток и ульту. Обычная атака остаётся.'],
 ['frenzy','Натиск','Следующие три обычные атаки или серии наносят на 40% больше урона.'],
 ['bomb','Заряд','После следующего хода цели взрывается с силой 50% базового урона. Блок уменьшает урон.'],
 ['seal','Подавление','На четыре ответа уменьшает урон вражеского Потока на 50%.'],
 ['charge','Горение','Поджигает цель на четыре хода. Каждый ход снимает 36% силы владельца в обход брони.']
];
const ICONS=['✦','⚡','🔥','❄','☄','☯','◆','✹','🌀','🗡','🛡','👁','🐉','🌙','☀','💀',...Array.from({length:20},(_,i)=>'nova'+i)];
const ITEMS=CONSUMABLES;
const BAGS=[
 {id:'pouch',name:'Поясная сумка «Рывок»',slots:3,price:170,art:5},
 {id:'satchel',name:'Сумка «Курьер»',slots:5,price:800,art:6},
 {id:'field',name:'Рюкзак «Авангард»',slots:10,price:3500,art:7},

];
function bagOf(h){return BAGS.find(b=>b.id===h.bagModel)||BAGS.find(b=>b.slots===h.capacity)}

const WEAPON_PRICE=[30,70,140,300,600];
const STANCES={
 bal:{name:'Баланс', color:'#53a9ff',hits:1,mul:1,   taken:1.10},
 rage:{name:'Агрессия',color:'#ff5d70',hits:5,mul:.25, taken:1.25},
 def:{name:'Защита', color:'#56d5a0',hits:1,mul:.70, taken:.75},
};
/* Типы контрактов (библия §10): охота на зверя / спасение */
const BEASTS=[['Кристальный страж',4],['Хищник руды',6],['Пеплогрив',6],['Тварь гавани',4]];

const RENEGADES='Пепел Скол Набат Север Кварц Блик Дым Фантом Стилет Гранит Прибой Иней Смерч Фитиль Пульс Каскад Туман Коршун Ноктюрн Штиль Ливень Азарт Клык Вьюга Кратер Эхо'.split(' ').map(name=>['Ренегат «'+name+'»',5]);

const SCENES=[
 ['Дождь над кварталом','В переулках пропадают курьеры с метеоритной рудой. Найдите след прежде, чем дождь его смоет.','Внимательность'],
 ['Последний поезд','Из закрытого метро приходит сигнал бедствия. На платформе слышны шаги, хотя поездов здесь давно нет.','Ориентирование'],
 ['Туманная гавань','Контейнер с нестабильным фрагментом исчез в порту. Силуэты в тумане следят за вашей группой.','Наблюдательность'],
 ['Мёртвая частота','Горная станция перестала отвечать. Нужно восстановить связь, пока буря не отрезала путь назад.','Техника'],
 ['Стеклянный сад','В заброшенной оранжерее растения реагируют на Ци. Найдите безопасную тропу между живыми корнями.','Самообладание'],
 ['Сердце кратера','Из свежего кратера идёт пульсирующий свет. Определите ритм выбросов и проведите партию внутрь.','Чувство Ци'],
 ['Над городом','Кто-то перехватывает сообщения Бюро с крыш. Доберитесь до ретранслятора, не подняв тревогу.','Ловкость'],
 ['Склад без номера','На складе нашли следы запрещённых артефактов. Вскройте защитный контур, пока охрана не вернулась.','Техника'],
 ['Песчаная обсерватория','Старые приборы фиксируют движение под песком. Разберите записи исчезнувшей экспедиции.','Анализ'],
 ['Нулевой уровень','В подземной лаборатории заперты сотрудники. Проверьте шлюзы: один неверный шаг разбудит охранную систему.','Точность'],
];
const NPCS=[
 {name:'Лея, связная Бюро',tile:12,text:'«Вы добрались. Я вывела людей через запасной ход. Вот ваш аванс — и координаты источника сигнала».'},
 {name:'Смотритель',tile:13,text:'«Я не ваш враг. Заберите этот тайник. Но решайте сами, готовы ли вы встретиться с тем, кто охраняет нижний уровень».'},
];
const QI_BLAST=20, SKILL=25, SUPER=70;
function setSkills(s,i,skill,ultimate,impulseName){if(s.quest)throw Error('Способности меняются только в шкафу на базе');const h=s.party[i];if(!h||!EFFECTS.some(e=>e[0]===skill.eff)||!ICONS.includes(skill.icon)||!ICONS.includes(ultimate.icon))throw Error('Выберите способность и значки');h.impulseName=impulseLabel(impulseName??h.impulseName);h.skill={eff:skill.eff,name:String(skill.name).trim().slice(0,40)||EFFECTS.find(e=>e[0]===skill.eff)[1],icon:skill.icon};h.ultimate={...h.ultimate,name:String(ultimate.name).trim().slice(0,40)||'Спектральный разлом',icon:ultimate.icon};}
function inventoryAllowed(s){if(s.quest&&s.quest.stage==='battle')throw Error('Передача и упаковка недоступны в бою');}
function buy(s,id){if(s.quest)throw Error('Магазин доступен на базе');const h=s.party[s.active],it=ITEMS.find(x=>x.id===id);if(!it)throw Error('Нет такого предмета');checkStock(h,id);spend(s,h,it.price);h.storage.push(id);}
function buyPack(s,id){
 const h=baseHero(s),bag=BAGS.find(x=>x.id===id);
 if(!bag)throw Error('Выберите сумку');
 if(bag.slots<=h.capacity)throw Error('Эта сумка не улучшит снаряжение');
 spend(s,h,bag.price);h.capacity=bag.slots;h.bagModel=id;
 return bag;
}
function moveItem(s,index,toPack){inventoryAllowed(s);if(s.quest)throw Error('Шкаф остался на базе');const h=s.party[s.active],from=toPack?h.storage:h.pack,to=toPack?h.pack:h.storage;if(!Number.isInteger(index)||!from[index])throw Error('Предмет уже перемещён');if(toPack&&packSize(h)>=h.capacity)throw Error('Рюкзак заполнен');if(!toPack)checkStock(h,from[index]);to.push(from.splice(index,1)[0]);}
function transfer(s,index,target){inventoryAllowed(s);const from=s.party[s.active],to=s.party[target];if(!to||to===from)throw Error('Выберите другого героя');if(s.quest?.squad&&(!s.quest.squad.includes(s.active)||!s.quest.squad.includes(target)))throw Error('Герой остался на базе');if(s.quest?.groups&&s.quest.groups[s.active]!==s.quest.groups[target])throw Error('Герои находятся в разных группах');if(!Number.isInteger(index)||!from.pack[index])throw Error('Предмет недоступен');if(packSize(to)>=to.capacity)throw Error('Рюкзак получателя заполнен');to.pack.push(from.pack.splice(index,1)[0]);}

function rand(rng,n){return Math.min(n-1,Math.floor(rng()*n));}
function pick(rng,arr){return arr[rand(rng,arr.length)];}
function mods(s){return (REGIONS.find(x=>x.label===s.region)||REGIONS[0]).mods;}
function regionDesc(s){const r=REGIONS.find(x=>x.label===s.region)||REGIONS[0];return r.role+' · '+r.desc;}

function gear(type,tier=0,variant=0){const w=WEAPONS.find(x=>x.id===type);if(!w)throw Error('Unknown weapon');return {id:type+'-'+tier+'-'+variant+'-'+(Math.random()*1e6|0),slot:'weapon',type,tier,variant,affixes:[],name:(tier===4?ORANGE_NAMES.weapon[variant]+' · '+w.name:w.name+' Новичка')};}
function renameItem(s,idx,name,desc){const h=s.party[s.active];const item=h.bag[idx];if(!item)throw Error('Предмет не найден');
 if(name&&String(name).trim())item.customName=String(name).trim().slice(0,40);
 if(desc!==undefined&&desc!==null)item.desc=String(desc).slice(0,300);
 return s;}
function jacket(tier=0,variant=0){return {id:'jacket-'+tier+'-'+variant+'-'+(Math.random()*1e6|0),slot:'jacket',tier,variant,affixes:[],name:(tier===4?ORANGE_NAMES.jacket[variant]:'Куртка Новичка')};}
function mkJ(rng,id,tier){const d=AFFIXES[id];const v=Math.round(d.min+(tier===4?1:rng())*(d.max-d.min));return {id,value:v};}
function rollAffixes(rng,slot,tier,variant=0){
 if(slot==='weapon'){const pool=Object.keys(AFFIXES).filter(k=>AFFIXES[k].slot==='weapon'),n=AFFIX_N[Math.min(4,tier)],out=[];for(let i=0;i<n&&pool.length;i++){const id=pool.splice(rand(rng,pool.length),1)[0];const d=AFFIXES[id];out.push({id,value:d.fixed?1:Math.round(d.min+(tier===4?1:rng())*(d.max-d.min))});}return out;}
 const DEF=['stability','dodge','block'];
 const take=(n)=>{const c=DEF.slice(),o=[];for(let i=0;i<n;i++)o.push(c.splice(rand(rng,c.length),1)[0]);return o;};
 if(tier===0)return [{id:'might',value:1}];
 if(tier===1)return [mkJ(rng,take(1)[0],1),{id:'might',value:2}];
 if(tier===2)return take(2).map(d=>mkJ(rng,d,2)).concat([{id:'might',value:3}]);
 if(tier===3)return [mkJ(rng,take(1)[0],3),{id:'reaction',value:1+rand(rng,2)},{id:'might',value:4}];
 return [{id:'might',value:5},{id:'reaction',value:1},mkJ(rng,variant? 'dodge':'stability',4)];}
function genGear(rng,slot,tier,type=null){tier=Math.max(0,Math.min(4,tier));let item;if(slot==='weapon'){type=type||pick(rng,WEAPONS).id;item=gear(type,tier,0);}else item=jacket(tier,0);
 const key=slot==='jacket'?'jacket':item.type;
 const options=GEAR_TITLES[key][tier].split('|');
 const model=rand(rng,options.length);
 item.name=options[model];
 if(key==='jacket'||key==='katana')item.artModel=model;
 if(key==='sword'||key==='ring')item.artModel=model;
 if(key==='jacket'&&tier>=1&&tier<=3&&rng()<.22)imprint(item,rand(rng,EFFECTS.length));
 if(tier===4)rng=()=>.37;
 item.affixes=rollAffixes(rng,slot,tier,item.variant);if(tier===4)item.power=22;if(tier===4&&slot==='weapon')item.affixes.forEach(a=>{a.value=AFFIXES[a.id].max;});return item;}
const SIGILS=[
 'Громовой раскат','Остриё бури','Голод бездны','Алый след','Живая вода','Оплот',
 'Глаз охотника','Тихий яд','Зеркало ночи','Запретный знак','Ярость улиц',
 'Обратный отсчёт','Мёртвая зона','Чёрный огонь'
];
function imprint(it,index){
 it.attuned=EFFECTS[index][0];it.artModel=index%8;
 it.name=['','Ветровка','Бомбер','Мантия'][it.tier]+' «'+SIGILS[index]+'»';
 return it;
}
function boost(it,eff){return it?.attuned===eff?([0,4,7,10][it.tier]||0):0}
function affixText(item){
 const match=EFFECTS.find(e=>e[0]===item.attuned);
 const extra=match?[match[1]+' · +'+boost(item,item.attuned)+'% к прямому урону способности']:[];
 if(item.sharpen)extra.unshift('Заточка +'+item.sharpen);
 if(item.type==='ring')extra.push('+'+qiRate({weapon:item})+' Ци каждый ход');
 return extra.concat((item.affixes||[]).map(a=>{const d=AFFIXES[a.id];return d.name+' — '+d.fmt(a.value);}));}
function affixMods(h){const m={dmgPct:0,critPct:0,lifeOnHit:0,venom:0,sunder:0,capacitor:0,hunter:0,execute:0,takenPct:0,dodge:0,block:0,reaction:0,might:0};for(const src of [h.weapon,h.jacket]){(src.affixes||[]).forEach(a=>{const v=a.value;switch(a.id){case 'brutality':m.dmgPct+=v;break;case 'sharp':m.critPct+=v;break;case 'vampiric':m.lifeOnHit+=v;break;case 'venom':m.venom+=v;break;case 'sunder':m.sunder+=v;break;case 'capacitor':m.capacitor+=v;break;case 'hunter':m.hunter+=v;break;case 'executioner':m.execute+=v;break;case 'stability':m.takenPct+=v;break;case 'dodge':m.dodge+=v;break;case 'block':m.block+=v;break;case 'reaction':m.dodge+=v;break;case 'might':m.might+=v;break;}});}return m;}
function stats(h){
 const st=baseStats(h);
 // Mirror the opening weapon class and tune only novice opponents.
 if(h.dailyLevel===1){st.hp=Math.round(st.hp*.88);st.damage=Math.round(st.damage*({sword:.91,katana:.85,daggers:.76,spear:.88,ring:.81}[h.weapon.type]||.84))}
 return st;
}
function baseStats(h){if(h.tutorialWeak)return {constitution:8,hp:58,damage:6,defense:0,crit:0,critDamage:100,qi:100,reaction:0};const w=h.weapon.type==='scythe'?{damage:30,crit:10,critDamage:160}:WEAPONS.find(x=>x.id===h.weapon.type)||WEAPONS[0],t=grade(h.weapon)/8,j=grade(h.jacket)/8,level=(h.strength==null?Math.floor(h.xp/60):Math.floor(h.strength/5))+(h.satiety||0)/5,might=(h.jacket.affixes||[]).reduce((a,x)=>a+(x.id==='might'?x.value:0),0);return {constitution:20+Math.round(j*6),hp:Math.round((220+grade(h.jacket)*6+level*5))+(h.extraHp||0),damage:Math.round((w.damage+grade(h.weapon)*1.5+level*2+might)*(h.weapon.variant?1.06:1)*(h.weapon.legendary?1.15:1)*(h.coins<0?.6:1)),defense:8+grade(h.jacket)+(h.jacket.variant?6:0),crit:Math.min(70,w.crit+Math.round(t*2)+(h.weapon.variant?5:0)),critDamage:w.critDamage+Math.round(t*10),qi:100,reaction:(h.jacket.affixes||[]).reduce((a,x)=>a+(x.id==='reaction'?x.value:0),0)};}
function hero(name,type,skin){const h={name,skin:activeLook(skin),portrait:0,impulseName:'Импульс',xp:0,coins:0,fame:0,weapon:gear(type),jacket:genGear(Math.random,'jacket',0),bag:[],actions:3,storage:[],pack:[],capacity:1,skill:{eff:'stun',name:'Сотрясающий удар',icon:'⚡'},ultimate:{name:'Спектральный разлом',icon:'✹'},effects:{}};const st=stats(h);h.hp=st.hp;h.qi=50;h.stance='bal';h.defUses=0;h.guard=0;h.stun=0;delete h.skipped;delete h.qiSpent;h.fatigue=0;h.ult=false;return h;}
function newGame(names,types,region,skins,mode){if(names.length<1||names.length>6)throw Error('Нужно от 1 до 6 игроков');if(!REGIONS.some(r=>r.label===region))throw Error('Выберите регион');const st={version:VERSION,mode:mode||'hotseat',region,day:1,week:1,weekPhase:'actions',registration:null,shop:null,stones:0,cups:[],lore:[],worldShift:0,season:1,calendar63:true,seasonStarts:[{season:1,week:1}],worldBalance:{bureau:0,corporations:0,underground:0},party:names.map((n,i)=>hero(String(n).trim().slice(0,24)||'Спектр '+(i+1),types[i]||'sword',skins?.[i]??(25+i))),active:0,view:'room',board:[],quest:null,event:null,history:[],notice:'Личные истории начались. На миссии можно объединяться.'};st.party.forEach(h=>{h.license='C';h.rating=0;h.calibration=0;});st.news=[];st.npcState={};shopStock(st);cityState(st);return st;}


/* Библия 2.0 + решение автора: один итоговый эффект, без штрафов за каждую попытку. */
const ROLE_SKILLS={social:'Общение',wits:'Смекалка',agility:'Ловкость'};



function challengeSkill(scene,approach){if(approach==='force')return 'athletics';if(approach==='persuasion'&&scene===3)return 'knowledge';if(approach==='stealth'&&scene===4)return 'observation';return approach;}
function enroll(s,index,squad){if(s.quest||s.weekPhase==='preparation')throw Error('Запись сейчас закрыта');if(!s.board[index]||!Array.isArray(squad)||squad.length<1||squad.length>6||new Set(squad).size!==squad.length||squad.some(i=>!Number.isInteger(i)||!s.party[i]))throw Error('Выберите миссию и 1–6 участников');if(s.board[index].missionId)checkLicense(s,s.board[index].rank,squad);
 if(s.career&&s.weeklyMissions?.week===s.week){
  if(s.weekPhase!=='actions')throw Error('Запись закрыта');
  const added=squad.filter(i=>!s.registration?.squad.includes(i));
  if(added.some(i=>s.party[i].actions<1))throw Error('Запись требует 1 действие каждого участника');
  added.forEach(i=>s.party[i].actions--);
 }
 s.registration={offer:{...s.board[index]},squad:[...squad]};s.party[s.active].location='home';s.view='room';return s;}
function cancelEnrollment(s){if(s.quest||s.weekPhase==='preparation')throw Error('Подготовка уже началась');s.registration=null;return s;}
function finishTurn(s,idx){if((s.tournaments||[]).some(t=>t.immediate&&t.status==='active'))throw Error('Завершите местный турнир');if(s.quest||s.weekPhase==='preparation')throw Error('Сейчас идёт миссия или подготовка');if(!s.party[idx])throw Error('Нет героя');s.party[idx].actions=0;s.party[idx].weekDone=true;if(s.party.every(h=>h.weekDone||h.actions===0)){if(s.registration){s.weekPhase='preparation';s.preparationIndex=0;s.active=s.registration.squad[0];s.view='loadout';}else finishWeekEvents(s);}else{s.active=s.party.findIndex(h=>!h.weekDone&&h.actions>0);}return s;}
function readyHero(s){if(s.weekPhase!=='preparation'||!s.registration)throw Error('Подготовка не началась');s.preparationIndex++;if(s.preparationIndex<s.registration.squad.length){s.active=s.registration.squad[s.preparationIndex];s.view='loadout';return s;}const reg=s.registration;s.board.push(reg.offer);s.launching=true;try{start(s,s.board.length-1,reg.squad);}finally{delete s.launching;s.board.pop();}s.quest.weekly=true;s.registration=null;s.weekPhase='mission';return s;}
const NARRATIONS=[
 'Вертолёт оставляет отряд на площадке у станции. Внизу видны служебные входы. Среди встречающих выделяется белая куртка агента Бюро.',
 'Вы проходите за первый рубеж. Шум транспорта остаётся позади. Впереди спорят вполголоса. При звуке шагов спор обрывается.',
 'Связь с диспетчером прерывается. Отряд останавливается у следующего прохода и сверяет маршрут.',
 'На привале никто не садится. Часы отсчитывают последние минуты до прибытия транспорта.',
 'В наушнике шипит голос диспетчера. «Вижу вас. За поворотом связь пропадёт. Удачи, Спектры».'
];
const APPROACHES={persuasion:'Убеждение',tech:'Техника',stealth:'Скрытность',force:'Сила'};
const CHALLENGES=[
 {title:'Пост охраны',text:'Охранник опускает решётку. «После смены сюда даже с пропуском нельзя».',bonus:'У следующего врага −10% HP',penalty:'Следующий враг начинает с +20 Ци',good:'enemyHp',bad:'enemyQi',fight:true},
 {title:'Условия заказчика',text:'Заказчик прижимает кейс к груди. «А где тот Спектр, который вчера мне звонил?»',bonus:'Каждому участнику +20 крипты',penalty:'Отряд теряет только дополнительную оплату этой сцены',good:'coins',bad:'fee',fight:false},
 {title:'Тихий маршрут',text:'В лужах прыгают блики патрульных фонарей. Скрипит рация совсем рядом.',bonus:'Каждому участнику +20 Ци к следующему бою',penalty:'Последний проверявший герой начинает следующий бой с −20 Ци',good:'partyQi',bad:'heroQi',fight:true},
 {title:'Завал у прохода',text:'Обломки перекрывают служебный проход. Поблизости лежит аварийный запас.',bonus:'Аптечка в рюкзак выбранного героя, если есть место',penalty:'Последний проверявший теряет 15% максимального HP из текущего здоровья; не ниже 1 HP',good:'med',bad:'hp',fight:false},
 {title:'Люди в опасности',text:'Жители ждут помощи у заблокированного выхода. Рядом остался груз заказчика.',bonus:'Каждому участнику +3 медийности',penalty:'Людей спасли, груз оставили: дополнительной оплаты не будет',good:'fame',bad:'fee',fight:false}
];
function missionBricks(rank,rng=Math.random){
 if(rank===0)return [{kind:'errand'}];
 const challenge=()=>({kind:'challenge',scene:rand(rng,CHALLENGES.length)});
 if(rank===1){const n=2+rand(rng,3),a=[challenge()];while(a.length<n)a.push(a.filter(x=>x.kind==='challenge').length<3&&rng()<.5?challenge():{kind:'errand'});if(rng()<.25)a[a.length-1]={kind:'battle'};else if(rng()<.15)a[a.length-1]={kind:'boss'};return a;}
 if(rank===2)return [challenge(),challenge(),{kind:'boss'}];
 if(rank===3)return [challenge(),{kind:'mini'},challenge(),{kind:'mini'},challenge(),{kind:'mini'},{kind:'boss'}];
 return [challenge(),{kind:'mini'},challenge(),{kind:'elite'},challenge(),{kind:'mini'},challenge(),{kind:'elite'},challenge(),{kind:'mini'},{kind:'decision'},{kind:'boss'}];
}
function challengeBonus(){return 0}
function enterBrick(s,reveal=false){const q=s.quest,b=q.bricks[q.brickIndex];q.challenge=null;if(b&&q.weekly&&!reveal){q.stage='narration';return;}
 if(!b){q.stage='complete';missionStone(s);q.turn='none';pay(s,CONTRACT_PAY[q.rank],10+q.rank*5,RANKS[q.rank].fame);if(q.rank===4){s.worldShift=(s.worldShift||0)+1;s.worldBalance=s.worldBalance||{bureau:0,corporations:0,underground:0};s.worldBalance[q.allegiance||'bureau']++;}return;}
 if(b.kind==='challenge'){q.stage='challenge';q.challenge={scene:b.scene,used:[],attempts:[],hero:null,approach:null,resolved:false};}
 else if(b.kind==='errand')q.stage='errand';
 else if(b.kind==='decision')q.stage='worldChoice';
 else {q.elite=b.kind==='elite';beginBattle(s,b.kind==='boss');}
}
function nextBrick(s){s.quest.brickIndex++;enterBrick(s);}
function challengeSelect(s,heroIndex,approach){const q=s.quest,c=q?.challenge;if(q?.stage!=='challenge'||!c||c.resolved)throw Error('Вызов недоступен');if(!q.squad.includes(heroIndex)||s.party[heroIndex].hp<=0||c.used.includes(heroIndex))throw Error('Нужен другой участник отряда');if(!APPROACHES[approach])throw Error('Выберите подход');c.hero=heroIndex;c.approach=approach;}
function challengeEffect(s,good){const q=s.quest,c=q.challenge,d=CHALLENGES[c.scene],h=s.party[c.hero];if(c.effectApplied)return;c.effectApplied=true;
 const effect=good?d.good:d.bad;
 if(effect==='enemyHp')q.nextEnemyHp=.9;
 if(effect==='enemyQi')q.nextEnemyQi=20;
 if(effect==='partyQi')q.nextPartyQi=20;
 if(effect==='heroQi')q.nextHeroQi={hero:c.hero,amount:-20};
 if(effect==='coins')pay(s,20,0);
 if(effect==='fame')squadParty(s).forEach(x=>x.fame+=Math.round(3*mods(s).fame));
 if(effect==='med'){if(packSize(h)<h.capacity)h.pack.push('med');else{c.result+=' Рюкзак заполнен: аптечка оставлена на месте.';}}
 if(effect==='hp')h.hp=Math.max(1,h.hp-Math.round(stats(h).hp*.15));
 if(effect==='fee')c.result+=' Основная награда миссии и деньги героев сохранены.';
}
function challengeRoll(s,value,rng=Math.random){const q=s.quest,c=q?.challenge;if(q?.stage!=='challenge'||!c||c.resolved||c.hero===null||!c.approach)throw Error('Сначала выберите героя и подход');
 const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');
 const skill=challengeSkill(c.scene,c.approach),bonus=0,ok=v===20||(v!==1&&v+bonus>=q.dc);c.used.push(c.hero);c.attempts.push({hero:c.hero,approach:c.approach,skill,roll:v,bonus,ok});
 if(ok){c.resolved=true;c.outcome=c.used.length===1?'clean':c.used.length===2?'fight':'hardFight';c.result=c.used.length===1?'Проблема решена без боя. Бонус: '+CHALLENGES[c.scene].bonus:c.used.length===2?'Проблема решена, но вмешался противник. Обычный бой без бонуса.':'Проблема решена с осложнением. Предстоит бой. Последствие: '+CHALLENGES[c.scene].penalty;if(c.used.length!==2)challengeEffect(s,c.used.length===1);q.stage='challengeResult';}
 else if(c.used.length===3||!q.squad.some(i=>s.party[i].hp>0&&!c.used.includes(i))){c.resolved=true;c.outcome='bypass';c.result='Мирный путь не сработал. Можно отступить или обойти препятствие и продолжить миссию.';q.stage='challengeResult';}
 else {c.hero=null;c.approach=null;}
}
function challengeContinue(s,fight=false){const q=s.quest,c=q?.challenge;if(q?.stage!=='challengeResult'||!c)throw Error('Нет результата Вызова');const d=CHALLENGES[c.scene];
 if(c.outcome==='bypass'){if(fight){if(!d.fight)throw Error('Здесь силовой прорыв неуместен');q.nextEnemyHp=1.15;}else{challengeEffect(s,false);nextBrick(s);return;}}
 if(c.outcome==='clean'){nextBrick(s);return;}
 q.challengeBattle=true;beginBattle(s,false);
}
function worldChoice(s,key){if(s.quest?.stage!=='worldChoice'||!['bureau','corporations','underground'].includes(key))throw Error('Решение недоступно');s.quest.allegiance=key;nextBrick(s);}

/* ==== ДОСКА КОНТРАКТОВ ==== */
// D contracts: serialize the entire route once. Only player checks and combat roll at runtime.
const dTitles=['Доставка груза','Охрана объекта','Контакт с метеоритом','Сопровождение строителя'];
function dOffer(rng,region,kind=rand(rng,4),pros=globalThis.spectrPros||[]){
 const nodes=[],add=(title,text,action='Продолжить',extra={})=>nodes.push({title,text,action,...extra});
 const d={kind,nodes},choose=a=>pick(rng,a);
 const officer=role=>choose(WORLD.arbiters.filter(x=>x.region===region&&x.role===role)).name;
 function attack(side,goal,boss=false){
  const rival=side==='rival',cult=side==='cult';
  const name=rival?choose(signatureNames):cult?'Культист с серпом на плаще':'Ренегат в маске';
  const text=rival?'На браслете незнакомца вспыхивает лицензия D. Спектр '+name+' сбрасывает входящий вызов. «Конкуренты вашего заказчика уже оплатили мою работу. Может, просто разойдёмся?»':
   cult?'Из темноты выступают люди в одинаковых плащах. Один чертит на земле полумесяц остриём клинка. Остальные встают вдоль черты и начинают считать в такт его шагам.':
   'Кто-то дважды щёлкает по рации на закрытой частоте Бюро. Из укрытия выходят ренегаты. На рукаве первого остался светлый прямоугольник от споротой нашивки.';
  add(rival?'Чужой контракт':cult?'Знак на земле':'Ложный сигнал',text+' '+goal,'Вступить в бой',{foe:{name,art:rival?null:cult?'cultist':'renegade',skin:rival?choose(lookIds):null}});
  if(boss)add('Второй рубеж','Первый нападавший падает. За его спиной воздух идёт рябью. Предводитель одним движением отводит клинок своего бойца и выходит вперёд. «Ваши приёмы я уже видел. Теперь моя очередь».','Остановить главаря',{foe:{boss:true,name:cult?'Спектр культа':'Ренегат-спектр',art:cult?'cult-spectre':'spectre'}});
 }
 if(kind===0){
  const [place,brief,route,end]=choose([
   ['Ночная клиника','В операционной погас основной контур. Везёте запасной сердечник для аппарата очистки крови. Пока он в кейсе, отсчёт на крышке стоит.','Скорая застряла у разводного моста. Вы срезаете через прачечную и поднимаетесь по лестнице, где уже ждёт санитар с тележкой.','Хирург вставляет сердечник в гнездо. Из-за двери доносится ровный писк монитора. Санитар наконец отпускает ручку тележки.'],
   ['Речной архив','Из затопленного хранилища подняли единственную плёнку с записью падения метеорита. Кейс заполнен инертным газом. Открывать его можно только в фотолаборатории.','Приходится пройти по узкому настилу над водой. У гермодвери архивист прикладывает к стеклу вторую половину маршрутной квитанции.','Кейс уходит в шлюз. Через минуту на матовом стекле проступает первый кадр. Под огненным следом видны крыши ещё целого квартала.'],
   ['Диспетчерская метро','В кейсе ключ ручного управления стрелками. Из-за помех два состава стоят в тоннеле, а сменный диспетчер заперт снаружи.','Вы идёте вдоль рельсов по аварийным огням. Диспетчер стучит в окошко условным ритмом и показывает жетон. Номер совпадает.','Диспетчер проворачивает ключ. Внизу с грохотом расходятся стрелки. Через минуту мимо платформы медленно проходит первый состав.']
  ]);
  add(place,brief+' Доставьте груз лично получателю. Оплата пройдёт после сверки пломбы.','Забрать кейс');
  add('Последние метры',route,'Проверить проход');
  if(rng()<.04)attack(choose(['ren','rival']),'Лезвие скользит под ремнём кейса. Вы перехватываете его за ручку и заслоняете получателя.');
  add('Пломба цела','Вы передаёте кейс и сверяете код приёмки. '+end,'Закрыть накладную');
  d.loss='Ремень обрывается. Пока вы приходите в себя, похитители уносят кейс. Получатель отзывает накладную.';
 }else if(kind===1){
  const [place,brief,detail]=choose([
   ['Старая подстанция','На подстанции трижды за ночь сработал датчик Ци. Удерживайте щитовую до конца замеров.','За стеклом медленно вращается отключённый счётчик. Вы записываете показания. На фотографии вместо цифр виден отпечаток ладони.'],
   ['Склад у причала','В порт вернулся контейнер, списанный полгода назад. До прибытия следователей охраняйте ворота и никого не пускайте внутрь.','Из контейнера доносится стук. Вы прикладываете ухо к металлу. Стук повторяет ваш пульс и затихает, стоит отойти на шаг.'],
   ['Лаборатория под стадионом','После матча под трибунами обнаружили тайную лабораторию. Ваша задача — удержать вход, пока Бюро снимает копию с серверов.','В пустом коридоре загораются табло. На каждом высвечивается фамилия одного и того же зрителя. Вы отмечаете время в журнале.']
  ]);
  add(place,brief,'Занять пост');add('Ночная смена',detail+' Вы запираете запасной вход и возвращаетесь к посту.','Обойти периметр');
  const r=rng();
  if(r<.15)attack(r<.07?'ren':r<.11?'cult':'rival','Один из нападавших тянется к замку. Вы отсекаете его от входа.',r<.007);
  else add('До рассвета','К утру смена заканчивается. Вы ещё раз проверяете пломбы. Все целы. За оградой останавливаются две белые машины без номеров.');
  add('Приказ рыцаря','Пост удержан. Рыцарь Арбитров вашего региона, '+officer('Рыцарь')+', прикрывает ладонью объектив камеры. «Дальше мы сами. Покиньте объект. Журнал оставьте мне». Пока вы выходите, агенты Бюро собирают следы в пакеты и стирают записи с камер. В сводке за ночь остаётся одна строка. «Происшествий нет».','Сдать пост');
  d.loss='Нападавшие прорываются внутрь. Когда прибывает смена, дверь уже открыта, а следы за ней выжжены до бетона.';
 }else if(kind===2){
  const roll=d.die=1+rand(rng,20),i=Math.floor((roll-1)/5);
  const place=['Питомник','Городской зоопарк','Передвижной зверинец','Частное поместье'][i];
  const animal=['Белка','Суслик','Змея','Мангуст','Крокодил','Лев','Тигр','Медведь'][roll<=12?Math.floor((roll-1)/3):Math.floor((roll-13)/2)+4];
  add(place,[
   'В питомник привезли партию подстилки. Ночью солома начала светиться, и работники нашли в ней осколок метеорита.',
   'Над зоопарком прошёл метеоритный дождь. В поилке до сих пор кипит вода, хотя рядом на траве лежит иней.',
   'Владелец зверинца возил метеорит в качестве диковинки. На повороте витрина опрокинулась, осколки попали в клетки.',
   'Коллекционер держит экзотических животных в зимнем саду. Сегодня его любимец раздавил витрину с метеоритом. Хозяин звонит из запертой ванной.'
  ][i]+' Изолируйте животное до прибытия ветеринара. Не прикасайтесь к осколкам голыми руками.','Осмотреть следы');
  const label='d20 · '+roll+' / 20 · '+animal;
  if(roll<=6)add(label,roll<=3?'По потолку мечется рыжая молния. Белка прячет светящиеся крупинки в датчике дыма. Вы ставите на пол переноску с орехами и ждёте. За последним орехом белка забирается внутрь сама. Вы защёлкиваете дверцу.':'Земля под ногами вздымается буграми. Суслик роет с такой скоростью, что успевает обогнать собственную осыпь. Вы накрываете выходы вёдрами и подставляете к последней норе ящик. Изнутри доносится недовольный свист.','Вызвать ветеринара');
  else if(roll<=12){
   add(label,'Животное оставляет за собой светящийся след. До открытого стока совсем близко. Выполните три действия. Достаточно одного успеха, чтобы зверёк не сбежал.','Подготовить ловушку');
   const trials=roll<=9?[
    ['Найти змею','По плитке ползут сразу три тени. Посыпьте пол мукой, чтобы увидеть настоящий след.','Белая полоса выдаёт изгиб тела.','Сквозняк уносит муку.'],
    ['Перекрыть сток','Змея ныряет под решётку. Задвиньте заслонку длинным крюком.','Заслонка встаёт в паз.','Крюк скользит по металлу.'],
    ['Подставить мешок','Подведите тёплый холщовый мешок к выходу из трубы.','Змея сворачивается у грелки.','Мешок цепляется за ржавый болт.']
   ]:[
    ['Отвлечь мангуста','Мангуст грызёт сетку. Прокатите мимо него блестящую связку ключей.','Мангуст бросается за ключами.','Ключи проваливаются между досками.'],
    ['Отрезать путь','Перетяните проход брезентом, пока зверёк петляет между опорами.','Нижний край прижат плотно.','Мангуст проскальзывает под брезентом.'],
    ['Опустить клетку','Поймайте момент, когда хвост минует рамку ловушки.','Дверца захлопывается вовремя.','Зверёк перескакивает через рамку.']
   ];
   trials.forEach(([title,text,good,bad],j)=>add(title,text,'Дальше',{dc:10+j*2,good,bad}));
   add('След обрывается','Благодаря удачному манёвру вы успеваете отрезать путь наружу. Вместе с ветеринаром вы фиксируете беглеца в переноске.');
  }else{
   add(label,['Из мутной воды поднимается зубастая пасть. Крокодил одним взмахом хвоста сносит ограждение.','Лев встряхивает гривой. От его рыка лопаются лампы вдоль прохода.','На миг полосы тигра исчезают вместе с ним. Вы замечаете, как под невидимыми лапами прогибается настил.','Медведь сминает стальную кормушку. Из шерсти сыплются искры.'][Math.floor((roll-13)/2)]+(roll>=19?' Ветеринар прячется за дверью. Сбейте всплеск Ци, чтобы он смог ввести успокоительное.':' Из осколка вырывается сгусток Ци и принимает облик '+(roll<=14?'волка':'рыси')+'. Пока эта тварь между вами и зверем, ветеринар не сможет подойти. Развейте её. '),roll>=19?'Усмирить зверя':'Развеять сгусток Ци',{foe:{name:roll>=19?animal:'Эхо Ци · '+(roll<=14?'Волк':'Рысь'),art:roll>=19?'bear':roll<=14?'wolf':'lynx',beast:true}});
   add('Тихий выдох','Свечение гаснет. Ветеринар попадает дротиком точно под лопатку. Вы придерживаете ограждение, пока зверь медленно опускается на землю.');
  }
  add('Карантин','Ветеринар проверяет дыхание и ставит на контейнер зелёную метку. Вы сдаёте образец пыли в Бюро вместе с записью контакта.','Передать отчёт');
  d.loss='Животное вырывается за периметр. На поиски отправляют другую группу.';
 }else{
  const [place,brief,work]=choose([
   ['Мост через канал','Под опорой моста появилась трещина. По ночам из неё виден свет.','Строитель спускается в люльку и сверлит бетон над чёрной водой. На третьем обороте бур проваливается в пустоту.'],
   ['Северный парк','После просадки грунта под каруселью открылась старая шахта.','Строитель снимает настил карусели и опускает в шахту фонарь. На дне блестит металлическая плита.'],
   ['Закрытая стройка','Бригада пробила стену бункера, которого нет на чертежах. Адрес вам передадут уже в дороге.','Строитель срезает арматуру. На внутренней стороне стены повторяется клеймо Бюро, хотя объект числится гражданским.']
  ]);
  add(place,brief+' Проведите строителя к месту работ и охраняйте его до конца смены. Он несёт кейс с ампулой, которая гасит выбросы Ци.','Выйти на маршрут');
  const road=rng(),post=rng();
  if(road<.01){
   const member=choose(SEVEN);d.member=member.id;
   add('I · Седьмая печать','Впереди замирают машины. Посреди дороги стоит '+member.name+' из Семёрки. Взгляд прикован к кейсу. «Оставьте ампулу на земле». Между вами вспыхивает белая черта. Капитан Арбитров '+officer('Капитан')+' обнажает клинок. «Уводите строителя. За этой чертой сегодня останутся двое. И только одному из нас я позволю пройти». От первого столкновения прогибается асфальт. Вы сворачиваете в боковой проезд.','Увести строителя');
  }else if(road<.13)attack(choose(['ren','cult','rival']),'Строитель прячется за фургоном. Чтобы провести его дальше, придётся расчистить проход.');
  else add('I · Дорога','Вы меняете маршрут у блокпоста. Строитель всю дорогу сжимает кейс коленями. На последнем повороте он признаётся, что прошлую смену увезли с ожогами.','Дойти до объекта');
  d.second=nodes.length;
  add('II · Рабочая смена',work+' Строитель просит вас подержать кейс, пока он ставит распорки. Замок открыт. Извлечение ампулы аннулирует контракт. Взяв её, вы оставите всю партию без оплаты, силы, рейтинга и камня.','Охранять объект',{choice:true});
  const watch=d.member?(post-.5)*2:post;
  if(d.member&&post<.5){
   const m=SEVEN.find(x=>x.id===d.member);
   add('II · Незавершённый поединок','По бетону со звоном катится обломок белого клинка. Из пыли выходит '+m.name+'. «Капитан купил вам несколько минут. Время вышло». Браслет выдаёт предупреждение S+. Строитель отступает к краю площадки.','Защитить кейс',{foe:{seven:m.id,name:m.name}});
  }else if(watch<.15){
   if(watch<.02){
    const p=pros.length?choose(pros):{name:'Crosswind',strength:92,rating:2750};
    add('II · Контракт профессионала','Сканер опознаёт лицо с афиш лиги. Профессиональный Спектр '+p.name+' убирает телефон. «Мне заплатили за целую ампулу. Поставьте кейс на землю и отойдите».','Удержать позицию',{foe:{pro:true,name:p.name,proFace:p.proFace,strength:p.strength,rating:p.rating,ability:p.ability}});
   }else attack(choose(['ren','cult']),'Группа движется к кейсу под прикрытием шума инструментов.',true);
  }else add('II · Вахта','За оградой мигают фары. Вы закрываете створки и проверяете тёмные углы. Машина уезжает. Из-за распорок доносится условный свист строителя.');
  add('Акт приёмки','Вы возвращаете кейс. Строитель вставляет ампулу в распылитель. Синяя дымка оседает на бетоне, стрелка прибора медленно возвращается к нулю. Подписывая акт, мастер впервые за смену снимает перчатки.','Сдать объект');
  d.loss='Нападавшие забирают кейс. Строителя эвакуируют. Работы остановлены.';
 }
 return {rank:0,scene:kind,title:dTitles[kind]+' · '+nodes[0].title,description:nodes[0].text,type:'contract',d};
}
// The current arena pair is a view onto the roster, including after a JSON round trip.
function bindFoe(q,index){
 q.foeIndex=index;q.enemy=q.foes[index];q.seven=q.enemy.sevenId||null;
}
function chooseTarget(s,index){
 const q=s.quest;
 if(!q||q.stage!=='battle'||q.turn!=='party'||q.relay||q.watch||!Number.isInteger(index))return false;
 if(q.teams){
  const j=1-q.side;
  if(!(q.teams[j][index]?.hp>0))return false;
  q.positions[j]=index;teamBind(q);
 }else{
  if(!(q.foes?.[index]?.hp>0))return false;
  bindFoe(q,index);q.preferredFoe=index;
 }
 return true;
}
function dRoster(q,f,n){
 const leader=q.enemy;
 leader.sevenId=q.seven||null;
 leader.botKit=!!(leader.botKit||supplied(leader)||supplied({id:leader.art}));
 const base=f.seven?100:f.pro?(f.strength||90):f.boss?12:f.beast?4:3;
 leader.strength=base*n;
 if(n===1)return;
 // Keep story characters unique. Reinforcements share the encounter's faction.
 const echo=f.beast||f.seven,cult=f.art?.startsWith('cult'),rival=f.pro||!f.art;
 const art=echo?'wolf':cult?'cultist':rival?null:'renegade';
 const title=echo?'Эхо Ци':cult?'Культист':rival?'Спектр D':'Ренегат';
 const hp=90+6*n;
 q.foes=[leader,...Array.from({length:n-1},(_,i)=>({
  name:title+' · '+(i+2),class:'D',art,skin:art?null:lookIds[(i+7)%lookIds.length],
  strength:3*n,hp,maxHp:hp,armor:6,baseArmor:6,damage:12+n,qi:25,
  objects:0,stacks:0,bleed:0,stun:0,botKit:art==='renegade',support:true
 }))];
 q.foeIndex=q.preferredFoe=0;q.foeQueue=[];
 log(q,'На поле '+n+' противников. Поддержка — '+title+' × '+(n-1)+'.');
}
function beginFoePhase(q){
 q.foeQueue=q.foes.map((f,i)=>f.hp>0?i:-1).filter(i=>i>=0);
 bindFoe(q,q.foeQueue.shift());
}
function nextFoe(s){
 const q=s.quest;
 while(q.foeQueue.length){
  const i=q.foeQueue.shift();
  if(q.foes[i].hp<=0)continue;
  regen([...alive(s),...q.foes]);bindFoe(q,i);q.turn='boss';return true;
 }
 const preferred=q.foes[q.preferredFoe]?.hp>0?q.preferredFoe:q.foes.findIndex(f=>f.hp>0);
 if(preferred>=0)bindFoe(q,preferred);
 return false;
}
function dBattle(s,f,rng){
 const q=s.quest,n=q.squad.length;
 delete q.foes;delete q.seven;delete q.foeQueue;
 beginBattle(s,false,true);
 if(f.seven){
  q.seven=f.seven;
  q.enemy=sevenEnemy(SEVEN.find(x=>x.id===f.seven),n);
  if(q.seven==='silence')for(const h of squadParty(s)){h.noQi=true;h.qi=0;}
  log(q,q.enemy.ability);
 }else{
  const hp=Math.round((f.pro?400:f.boss?185:f.beast?130:110)*(1+.08*(n-1)));
  const armor=f.pro?25:f.boss?14:7;
  Object.assign(q.enemy,{...f,hp,maxHp:hp,armor,baseArmor:armor,objects:0,stacks:0,qi:f.beast?0:50,
   damage:Math.round((f.pro?53:f.boss?25:f.beast?18:15)*(1+.07*(n-1))),class:f.pro?'S':f.boss?'B':'D',
   botKit:!!f.pro,botUlt:f.ability||undefined,mechanic:f.boss?'tempo':f.pro?'counter':null});
  if(q.enemy.mechanic)enemyIntent(s);
 }
 dRoster(q,f,n);startEncounter(s,rng);
 if(q.foes&&q.enemyFirst)beginFoePhase(q);
}
function dNext(s,mode='next',rng=Math.random){
 const q=s.quest;
 if(!q?.d||!['intro','dScene','battle'].includes(q.stage))return false;
 const d=q.d,node=d.nodes[q.di];
 if(q.stage==='battle'&&mode!=='won')return false;
 if(mode==='take'){
  if(!node.choice||q.stage!=='dScene')return false;
  const h=s.party[s.active],it=CONSUMABLES.find(c=>c.id==='stab'&&stockCount(h,c.id)<10)||CONSUMABLES.find(c=>stockCount(h,c.id)<10);
  if(!it)throw Error('Для расходника нет места в шкафу. Верните кейс строителю.');
  addCons(h,it.id);q.partial=true;q.stage='complete';q.turn='none';
  q.result=h.name+' забирает ампулу и прячет её в чехле. В шкаф добавлен расходник «'+it.name+'». Строитель видит пустое гнездо и вызывает эвакуацию. Бюро аннулирует контракт.';
  return true;
 }
 if(node.dc){
  if(q.roll==null)return false;
  q.roll=null;
  if(!d.nodes[q.di+1]?.dc&&!q.passes){
   fail(s,'Три попытки сорвались. '+(d.die<=9?'Змея исчезает в стоке.':'Мангуст выскакивает за ограду.'));
   return true;
  }
 }
 if(node.foe&&mode!=='won'){dBattle(s,node.foe,rng);return true;}
 if(mode==='won'){q.battleIndex++;squadParty(s).forEach(clearBonus);q.fx={kind:'win'};}
 q.turn='none';
 if(q.di+1<d.nodes.length){q.di++;q.stage='dScene';return true;}
 q.stage='complete';pay(s,CONTRACT_PAY[0],14,RANKS[0].fame);
 return true;
}
function dRoll(q,value,rng){
 const n=q.d.nodes[q.di];
 if(q.stage!=='dScene'||!n.dc||q.roll!=null)throw Error('Проверка недоступна');
 const v=value==null?rand(rng,20)+1:Number(value);
 if(!Number.isInteger(v)||v<1||v>20)throw Error('Нужно число от 1 до 20');
 q.roll=v;q.checks=(q.checks||0)+1;q.passes=(q.passes||0)+Number(v>=n.dc);
}
function offer(rank,rng=Math.random,region='Север'){return rank===0?dOffer(rng,region):campaignOffer(pick(rng,WORLD.missions.filter(m=>m.rank===rank)).id);}
function weeklyMissionBoard(s,idx=s.active,rng=Math.random){
 const week=s.week||1;
 if(s.weeklyMissions?.week!==week){
  const previous=s.weeklyMissions?.offers||[],oldPersonal=s.weeklyMissions?.personal||[],offers=[];
  for(const [rank,count] of [[1,2],[2,1],[3,1],[4,1]]){
   const pool=WORLD.missions.filter(m=>m.rank===rank),old=new Set(previous.filter(x=>x.rank===rank).map(x=>x.missionId));
   const fresh=pool.filter(x=>!old.has(x.id)),choices=fresh.length>=count?fresh.slice():pool.slice();
   for(let n=0;n<count&&choices.length;n++){const m=choices.splice(rand(rng,choices.length),1)[0];offers.push(campaignOffer(m.id));}
  }
  s.weeklyMissions={week,offers,personal:s.party.map((h,i)=>{const prev=oldPersonal[i]?.d?.kind,d=dOffer(rng,s.region,prev==null?rand(rng,4):(prev+1+rand(rng,3))%4);return {...d,weeklyId:'d-'+week+'-'+i,owner:i};})};
 }
 let d=s.weeklyMissions.personal[idx];
 if(d&&!d.d){
  d=s.weeklyMissions.personal[idx]={...dOffer(rng,s.region),weeklyId:d.weeklyId,owner:idx};
  if(s.registration?.offer?.weeklyId===d.weeklyId)s.registration.offer={...d};
 }
 return [d,...s.weeklyMissions.offers].filter(Boolean).map(o=>({...o}));
}
function board(s,rng=Math.random){if(s.career){s.board=weeklyMissionBoard(s,s.active,rng);return s;}s.board=RANKS.slice(0,4).map((_,i)=>offer(i,rng,s.region));if(s.party.some(h=>h.xp>=600)&&rng()<.35)s.board[3]=offer(4,rng);return s;}

/* ==== БОЙ ====
   Структура раунда (по решению автора): КАЖДЫЙ живой герой делает ход,
   только после этого противник отвечает. Оглушение противника работает,
   но он адаптируется: после 3-го стана — иммунитет. */
function resetFighter(h){delete h.extraHp;h.usedQuick=[];h.quickSpent=false;h.stunUsed=0;h.hp=stats(h).hp;h.qi=50;h.stance='bal';h.defUses=0;h.guard=0;h.stun=0;delete h.skipped;delete h.qiSpent;h.fatigue=0;h.ult=false;h.resUsed=false;h.adrRound=-1;h.shield=0;h.effects={};}
function alive(s){return squadParty(s).filter(h=>h.hp>0);}
function squadParty(s){const q=s.quest;return q&&q.squad?q.squad.map(i=>s.party[i]):[s.party[s.active]];}
function randOwner(s,rng){const q=s.quest;return q&&q.squad?q.squad[rand(rng,q.squad.length)]:rand(rng,s.party.length);}
function start(s,i,squad=null,rng=Math.random){if(typeof squad==='function'){rng=squad;squad=null;}if(s.quest)throw Error('Сначала завершите текущий контракт');if(!s.board[i])throw Error('Контракт недоступен');
 if(squad==null)squad=[s.active];
 if(squad.length<1||squad.length>s.party.length)throw Error('Отряд: от 1 до 6 участников');
 if(new Set(squad).size!==squad.length||squad.some(x=>!Number.isInteger(x)||!s.party[x]))throw Error('Состав отряда некорректен');
 if(!s.launching&&squad.some(x=>s.party[x].actions<1))throw Error('Нужно по одному действию каждого участника отряда');
 const o=s.board[i];if(o.missionId&&!s.sandbox)checkLicense(s,o.rank,squad);squad.forEach(x=>{if(!s.launching)s.party[x].actions--;resetFighter(s.party[x]);});
 s.quest={...o,kind:'bureau',squad,stage:'intro',roller:squad[rand(rng,squad.length)],roll:null,success:null,battleIndex:0,round:1,turn:'party',acted:[],log:[],earned:0,paid:0,loot:null,drops:[]};s.view='quest';s.active=squad[0];s.notice='';if(o.rank===0){Object.assign(s.quest,o.d?{}:dOffer(rng,s.region),{di:0,turn:'none'});}s.quest.bricks=missionBricks(o.rank,rng);s.quest.brickIndex=0;s.quest.success=null;if(o.missionId){s.quest.contentVersion=6;s.quest.storyIndex=0;s.quest.nextCheck=0;s.quest.storyScore=0;s.quest.storyLog=[];s.quest.generatedName=pick(rng,['Натан','Олег','Рен','Алекс','Кир','Рауль','Юн','Виктор','Райан','Арно','Тимур','Марко'])+' '+pick(rng,['Керн','Савин','Ло','Вейл','Дорн','Вега','Вальд','Рейн','Ким','Сото']);s.quest.campArbiter=rng()<.2;s.quest.intervention=rng()<.15;if(o.missionId==='c2')s.quest.cargo=generateCargo(rng);}return s;}
function roll(s,value,rng=Math.random){const q=s.quest;if(q?.d){dRoll(q,value,rng);return s;}if(q?.stage==='challenge')return challengeRoll(s,value,rng);if(!q||!['check','sceneCheck'].includes(q.stage)||q.roll!==null)throw Error('Проверка уже выполнена или недоступна');const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');const h=s.party[q.roller];q.roll=v;q.bonus=0;const dc=q.stage==='sceneCheck'?12:q.dc;const ok=v===20||(v!==1&&v+q.bonus>=dc);q.rerolled=false;if(q.stage==='sceneCheck'){q.nextRisk=ok?.8:1.1;q.result=ok?'Вы подготовили путь: у следующего врага на 20% меньше урона.':'Попытка подняла тревогу: следующий враг наносит на 10% больше урона.';q.stage='sceneResult';}else q.success=ok;return s;}
function enemy(s,final=false){const q=s.quest,r=RANKS[q.rank],elite=!final&&q.elite&&q.battleIndex===0;const scaled=1+(squadParty(s).length-3)*.22;let hp=Math.round(r.hp*scaled*(final?1.45:elite?1.12:1));if(!q.bricks&&q.battleIndex===0&&q.success)hp=Math.round(hp*.85);const pool=q.type==='hunt'?BEASTS:RENEGADES;const base=elite?['Элитный Спектр «Ноль»',5]:pool[((s.foeIndex=(s.foeIndex||0)+1)-1)%pool.length];return {name:base[0],class:RANKS[Math.min(q.rank,3)].id,sprite:base[1],hp,maxHp:hp,qi:0,damage:Math.round(r.dmg*(final?1.12:1)),armor:12+q.rank*3,bleed:0,stun:0,stunUsed:0,final};}
function beginBattle(s,final=false,defer=false){const q=s.quest;if(!q)throw Error('Нет контракта');q.enemy=enemy(s,final);if(q.nextEnemyHp){q.enemy.hp=q.enemy.maxHp=Math.round(q.enemy.hp*q.nextEnemyHp);delete q.nextEnemyHp;}if(q.nextEnemyQi){q.enemy.qi=q.nextEnemyQi;delete q.nextEnemyQi;}if(q.nextRisk){q.enemy.damage=Math.round(q.enemy.damage*q.nextRisk);delete q.nextRisk;}q.stage='battle';q.turn='party';q.round=1;q.acted=[];q.log=[];q.fx=null;q.penalty=null;squadParty(s).forEach(h=>{clearBonus(h);h.stunUsed=0;h.usedQuick=[];h.quickSpent=false;h.guard=0;h.defUses=0;h.ult=false;h.stun=0;delete h.skipped;delete h.qiSpent;h.fatigue=0;h.qi=Math.max(40,h.qi);h.resUsed=false;h.adrRound=-1;h.shield=0;h.effects={};});if(q.nextPartyQi){squadParty(s).forEach(h=>h.qi=Math.min(100,h.qi+q.nextPartyQi));delete q.nextPartyQi;}if(q.nextHeroQi){const x=q.nextHeroQi;s.party[x.hero].qi=Math.max(0,s.party[x.hero].qi+x.amount);delete q.nextHeroQi;}if(!q.bricks&&q.battleIndex===0&&!q.success&&q.kind==='bureau'){squadParty(s).forEach(h=>h.hp=Math.max(1,h.hp-Math.round(stats(h).hp*.1)));q.log.push('Засада: каждый теряет 10% максимального HP.');}else if(!q.bricks&&q.battleIndex===0&&q.success&&q.kind==='bureau')q.log.push('Разведка удалась: у первого противника на 15% меньше HP.');if(q.type==='rescue')q.log.push('Спасательная операция: лимит '+RANKS[q.rank].timer+' раундов.');if(final&&q.kind==='bureau'&&!q.missionId)missionOpponent(s,Math.random);s.active=s.party.indexOf(alive(s)[0]);return defer?s:startEncounter(s); }
function select(s,i){if(s.quest?.tournamentMatch)return false;const q=s.quest;if(!Number.isInteger(i)||!s.party[i])return false;if(s.weekPhase==='preparation'&&i!==s.registration.squad[s.preparationIndex])return false;if(q&&q.squad&&!q.squad.includes(i))return false;if(q&&q.stage==='battle'&&(q.turn!=='party'||s.party[i].hp<=0||q.acted.includes(i)))return false;s.active=i;return true;}
function stance(s,key){if(s.quest?.tournamentMatch){if(s.quest.stage!=='battle'||s.quest.turn!=='party'||!STANCES[key])return false;s.quest.duel[s.quest.side].stance=key;return true;}if(s.quest?.acted?.includes(s.active))return false;if(!STANCES[key]||!s.quest||s.quest.stage!=='battle'||s.quest.turn!=='party')return false;s.party[s.active].stance=key;return true;}
function log(q,t){q.log.push(t);if(q.log.length>30)q.log.shift();}
function pay(s,coins,xp,fame=0){const m=mods(s),q=s.quest;coins=Math.round(coins*m.coins);fame=Math.round(fame*m.fame);squadParty(s).forEach(h=>{h.coins+=q.kind==='tournament'&&h.sanction?.until>=(s.week||1)?Math.round(coins*h.sanction.tournament):coins;h.xp+=xp;h.fame+=Math.round(fame*(h.fameBuff?.until>=(s.week||1)?h.fameBuff.mul:1));});q.earned+=coins;}
function guardPercent(uses=0){return uses<3?90:Math.max(5,60*2**(3-uses));}
function guard(h,q){
 h.guard=guardPercent(h.defUses);h.defUses=(h.defUses||0)+1;
 h.qi=Math.min(100,h.qi+10);
 log(q,h.name+' блокирует '+h.guard+'%. Следующий блок '+guardPercent(h.defUses)+'%.');
}
// A zero starting gauge on an NPC is not a spent gauge.
function emptyQi(f){return !f.noQi&&f.qi===0&&(f.qiSpent||!!f.weapon)}
function skipTurn(q,f){
 delete f.skipped;
 const dry=emptyQi(f);
 if(!f.stun&&!dry)return false;
 f.skipped=[f.stun?'Оглушение':'',dry?'Ци исчерпана':''].filter(Boolean).join(' · ');
 f.stun=0;f.guard=0;delete f.qiSpent;
 if(dry)f.qi=20;
 log(q,f.name+' пропускает ход из-за '+(f.skipped.startsWith('Оглушение')?'оглушения'+(dry?' и истощения Ци':''):'истощения Ци')+(dry?' (+20 Ци)':'')+'.');
 return true;
}
function applyStun(e,q,rng,chance){
 if(e.hp<=0)return false;
 if(e.stun){log(q,e.name+' уже оглушён.');return false;}
 if((e.stunUsed||0)>=3){log(q,e.name+' имеет иммунитет к оглушению.');return false;}
 if(chance<1&&rng()>=chance){log(q,'Оглушение не сработало.');return false;}
 e.stunUsed=(e.stunUsed||0)+1;e.stun=1;
 log(q,e.name+' оглушён и пропустит ход ('+e.stunUsed+'/3).');
 return true;
}
function outgoing(h){const f=h.effects;return (f.teamAttack?1.1:1)*(f.rage?1.4:1)*(f.smoke?1.25:1)*(f.weak?.75:1)*(h.weak?.66:1)*(h.smoke?.75:1)*(f.ins?1.15:1)*(f.serum?1.27:1);}
function marked(e){return (e.mark?1.5:1)*(e.tag?1.15:1);}
function endQuick(h){
 h.quickSpent=false;
 for(const k of ['ins','crit','vamp'])delete h.effects[k];
}
function endResponse(h){
 for(const k of ['veil','serum'])delete h.effects[k];
 if(h.effects.barT&&!--h.effects.barT)h.effects.barrier=0;
}
function clearBonus(h){
 delete h.extraHp;h.hp=Math.min(h.hp,stats(h).hp);
}
function blockedItem(h,id,source="pack"){
 const it=CONSUMABLES.find(c=>c.id===id);
 if(h.noQi&&['teamQi','stab','batt'].includes(id))return 'Цы подавлена';
 if(source!=='pack'||!it||!h.pack.includes(id))return 'Нет в рюкзаке';
 if(h.stun&&id!=='neut'&&id!=='teamClean')return 'Герой оглушён';

 if(h.quickSpent)return 'Один расходник за ход';
 if(it.quick&&h.usedQuick?.includes(id))return 'Уже применён в этом бою';
 if(['med','stim'].includes(id)&&h.hp>=stats(h).hp)return 'HP уже полны';
 if(['stab','batt'].includes(id)&&h.qi>=100)return 'Ци уже полна';
 return '';
}
function healByDamage(h,d,ordinary){
 if(!d)return;
 const vamp=(ordinary?affixMods(h).lifeOnHit/100:0)+(h.effects.leech?.7:0)+(h.effects.vamp?.36:0);
 if(vamp)h.hp=Math.min(stats(h).hp,h.hp+Math.round(d*vamp));
 delete h.effects.leech;
 for(const k of ['rage','smoke'])if(h.effects[k])h.effects[k]--;
}
function reflect(h,e,d,q){
 if(!d||!e.effects?.reflect)return;
 const back=protectedDamage(h,Math.round(d*.5*(e.coins<0?.6:1)));h.hp=Math.max(0,h.hp-back);
 delete e.effects.reflect;
 log(q,e.name+' отражает '+back+' урона.');
}
function strike(s,h,e,a,rng){
 const q=s.quest,duel=!!q.tournamentMatch,st=stats(h),f=h.effects,ef=h.skill.eff;
 const before=e.hp,base=st.damage*outgoing(h)*marked(e),pierce=a==='skill'&&ef==='pierce';
 let d=0,venom=0,crits=0;
 if(duel)e.armor=stats(e).defense;
 if(a==='attack'){
  const m=affixMods(h),stance=STANCES[h.stance];
  const armor=e.armor*(e.fracture?.6:1)*(1-Math.min(1,(h.weapon.type==='spear'?.5:0)+m.sunder/100));
  for(let i=0;i<stance.hits;i++){
   if(!f.ins&&e.effects?.veil&&rng()<.55){log(q,'Дым скрывает цель. Промах.');continue;}
   const crit=rng()*100<(f.crit?75:st.crit+m.critPct);
   let v=Math.round(base*(1+m.dmgPct/100)*stance.mul*(h.weapon.type==='sword'&&stance.hits===1?1.25:1)*(f.frenzy?1.4:1)*(crit?st.critDamage/100:1));
   if(q.type==='hunt'&&m.hunter)v=Math.round(v*(1+m.hunter/100));
   if(m.execute&&before<e.maxHp*.25)v=Math.round(v*(1+m.execute/100));
   d+=Math.max(1,Math.round(v-armor*(crit?0:stance.hits===5?.2:1)));if(crit)crits++;
  }
  venom=m.venom;
  if(f.frenzy)f.frenzy--;
  h.qi=Math.min(100,h.qi+12+m.capacitor);
 }else if(a==='qi')d=Math.max(1,Math.round(base*1.45*(h.weapon.type==='ring'?1.35:1)*(h.seal?.5:1))-Math.round(e.armor*.5));
 else if(a==='super')d=Math.max(1,Math.round(base*2.5)-e.armor);
 else if(a==='skill')d=Math.max(1,Math.round(base*skillPower(ef)*(1+boost(h.jacket,ef)/100)));
 if(duel){
  if(d)dealToHero(e,guardReduce(e,d,pierce),rng,t=>log(q,t),h.name,pierce||f.ins);
 }else{
  if(e.stance&&STANCES[e.stance]&&!(pierce&&e.stance==='def'))d=Math.round(d*STANCES[e.stance].taken);
  if(e.mods&&d>0){
   const m=e.mods;
   d=Math.round(d*(1-m.takenPct/100));
   if(!pierce&&!f.ins){
    if(m.dodge&&rng()*100<m.dodge){d=0;log(q,e.name+' уклоняется.');}
    else if(m.block&&rng()*100<m.block){d=Math.round(d*.4);log(q,e.name+' блокирует удар.');}
   }
  }
  e.hp-=d;
  if((q.missionId||q.enemy.mechanic))enemyReaction(s,a,d);
 }
 const dealt=Math.max(0,Math.min(before,before-e.hp));
 if(dealt&&venom)e.venomDmg=(e.venomDmg||0)+Math.round(dealt*venom/100);
 if(dealt&&h.weapon.type==='daggers'&&crits)e.bleed=Math.min(3,(e.bleed||0)+crits);
 healByDamage(h,dealt,a==='attack');
 reflect(h,e,dealt,q);
 const title=({attack:attackLabel(h),skill:h.skill.name,qi:h.impulseName,super:h.ultimate.name})[a];
 log(q,h.name+': '+title+' — '+dealt+' урона'+(crits?' ('+crits+' крит.)':'')+'.');
 return dealt;
}
function skillInfo(ef,jacket){
 const row=EFFECTS.find(x=>x[0]===ef);
 return row?'Удар '+Math.round((100+boost(jacket,ef))*skillPower(ef))+'%. '+row[2]:'';
}
function skillPower(ef){
 return ({"stun":0.4,"pierce":1.47,"drain":1.29,"wound":1.0,"heal":1.14,"barrier":1.09,"mark":0.98,"weak":0.7,"reflect":0.97,"lock":1.23,"frenzy":0.5,"bomb":1.08,"seal":1.39,"charge":0.37})[ef]??1;
}
function applySkill(s,h,e,rng){
 const q=s.quest,ef=h.skill.eff,st=stats(h);
 if(e.hp<=0||h.hp<=0)return;
 switch(ef){
 case 'stun':applyStun(e,q,rng,.45);break;
 case 'drain':{const d=Math.min(e.qi,21);e.qi-=d;if(d&&e.qi===0)e.qiSpent=true;h.qi=Math.min(100,h.qi+9);log(q,e.name+' теряет '+d+' Ци.');break;}
 case 'wound':e.wound=3;e.woundDamage=Math.max(1,Math.round(e.maxHp*.03));break;
 case 'heal':h.hp=Math.min(st.hp,h.hp+Math.round(st.hp*.06));break;
 case 'barrier':h.effects.barrier=Math.max(h.effects.barrier||0,Math.round(st.hp*.064));h.effects.barT=3;break;
 case 'mark':e.mark=2;break;
 case 'weak':e.weak=2;break;
 case 'reflect':h.effects.reflect=1;break;
 case 'lock':e.lock=3;break;
 case 'frenzy':h.effects.frenzy=3;break;
 case 'bomb':if(!e.charge)e.charge=Math.round(st.damage*.5*outgoing(h));break;
 case 'seal':e.seal=4;break;
 case 'charge':e.burn=4;e.burnDamage=Math.max(e.burnDamage||0,Math.round(st.damage*.36));break;
 }
 const effect=EFFECTS.find(x=>x[0]===ef);
 if(effect&&!['stun','drain','heal','pierce'].includes(ef))log(q,h.name+' · '+effect[1]+'. '+effect[2]);
}
function detonate(e,q){
 if(!e.charge)return;
 let d=e.charge;e.charge=0;
 if(e.weapon){
  d=protectedDamage(e,guardReduce(e,d));
  const absorbed=Math.min(d,e.effects.barrier||0);e.effects.barrier=(e.effects.barrier||0)-absorbed;d-=absorbed;
 }
 e.hp=Math.max(0,e.hp-d);log(q,'Заряд сработал. '+e.name+' теряет '+d+' HP.');
}
function performMove(s,h,e,a,rng){
 const discount=h.weapon.type==='ring'?5:0,q=s.quest;
 const cost=({qi:QI_BLAST,skill:SKILL,super:SUPER})[a];
 if(h.noQi&&(cost||a==='focus'))throw Error('Семёрка подавляет Цы');
 if(h.lock&&cost)throw Error('Печать блокирует способности');
 if(h.effects.seal&&['skill','super'].includes(a))throw Error('Контроль нарушен: выберите «'+h.impulseName+'» или обычную атаку');
 if(cost&&(h.qi<cost-discount||a==='super'&&h.ult))throw Error('Недостаточно Ци или разрушительная уже использована');
 h.guard=0;q.penalty=null;q.fx={kind:a};
 if(h.stun){
  h.stun--;
  log(q,h.name+' пропускает ход из-за оглушения.');q.fx={kind:'focus'};return;
 }
 if(a==='guard')guard(h,q);
 else if(a==='focus'){h.qi=Math.min(100,h.qi+40);log(q,h.name+': медитация (+40 Ци).');}
 else{
  if(cost)h.qi-=cost-discount;
  if(a==='super'){h.ult=true;if(h.ultimate.phrase)log(q,h.name+' » '+h.ultimate.phrase);}
  q.fx.total=strike(s,h,e,a,rng);
  if(a==='skill')applySkill(s,h,e,rng);
 }
 if(h.noQi)h.qi=0;
}
function action(s,a,rng=Math.random){
 const q=s.quest;
 if(!q||q.stage!=='battle'||q.turn!=='party'||!['attack','qi','skill','super','guard','focus'].includes(a))return false;
 if(q.tournamentMatch)return duelAction(s,a,rng);
 const h=s.party[s.active];
 if(!squadParty(s).includes(h))throw Error('Герой не в отряде');
 if(h.hp<=0||q.acted.includes(s.active))throw Error('Герой уже сходил или выбыл');
 const held=q.enemy.stun||emptyQi(q.enemy);performMove(s,h,q.enemy,a,rng);if(!held&&(q.enemy.stun||emptyQi(q.enemy)))q.priority=s.active;
 if(q.enemy.hp<=0)win(s,rng);else finishAction(s);
 return true;
}
function finishAction(s){const q=s.quest;regen([...alive(s),...(q.foes||[q.enemy])]);endQuick(s.party[s.active]);if(!q.acted.includes(s.active))q.acted.push(s.active);const next=alive(s).find(h=>!q.acted.includes(s.party.indexOf(h)));if(next)s.active=s.party.indexOf(next);else {
 q.turn='boss';
 if(q.foes)beginFoePhase(q);
 if(q.enemyFirst){
  q.round++;
  if(!q.seven&&(q.missionId||q.enemy.mechanic))enemyIntent(s);
  if(q.kind==='bureau'&&q.type==='rescue'&&q.round>RANKS[q.rank].timer)fail(s,'Время вышло: Бюро эвакуировало жертв без вас.');
 }
}}
function boss(s,rng=Math.random){if(s.quest?.tournamentMatch){if(s.quest.turn!=='boss'||s.quest.stage!=='battle')return false;return duelAuto(s,rng);}const q=s.quest;if(!q||q.stage!=='battle'||q.turn!=='boss')return false;const e=q.enemy;q.penalty=null;
 if(q.seven)for(const h of alive(s))if(h.cinder){
  const n=Math.min(protectedDamage(h,h.cinder),h.hp);delete h.cinder;h.hp-=n;
  log(q,h.name+' · '+(q.seven==='snake'?'Яд':'Ожог')+' −'+n+' HP');
 }
 if(e.mods)for(const h of alive(s))if(h.gmPoison){
  const damage=Math.min(h.hp,protectedDamage(h,h.gmPoison));h.hp-=damage;delete h.gmPoison;
  log(q,h.name+' теряет '+damage+' HP от яда.');
 }
 if(!q.seven&&(q.missionId||e.mechanic)&&!e.stun&&!emptyQi(e))enemyBefore(s);
 if(e.wound){const d=e.woundDamage||Math.round(e.maxHp*.03);e.hp-=d;e.wound--;log(q,e.name+' · Рана −'+d+' HP.');}if(e.bleed>0&&e.hp>0){const d=e.bleed*8;e.hp-=d;log(q,`Кровотечение: ${d} урона.`);}
 if(e.venomDmg>0){e.hp-=e.venomDmg;log(q,`Яд разъедает противника: ${e.venomDmg} урона.`);e.venomDmg=0;}
 if(e.burn){e.hp-=e.burnDamage||0;e.burn--;log(q,'Горение: '+(e.burnDamage||0));}if(e.drain){const d=Math.min(12,e.qi);e.qi-=d;if(d&&e.qi===0)e.qiSpent=true;const owner=s.party[e.drainOwner];if(owner&&owner.hp>0)owner.qi=Math.min(100,owner.qi+d);e.drain--;}if(e.hp<=0&&!q.foes){win(s,rng);return true;}
 if(!alive(s).length){fail(s,'Партия выведена из боя.');return true;}
 if(e.hp<=0){e.hp=0;if(q.foes)return finishFoeStep(s,rng);win(s,rng);return true;}
 if(skipTurn(q,e)){q.fx={kind:'skip'};}
 else if(q.seven&&!e.usedMed&&e.hp<=e.maxHp*.4){
  const restored=Math.round(e.maxHp*.10);
  e.usedMed=true;e.hp+=restored;
  q.fx={kind:'item'};log(q,e.name+' · восстановитель +'+restored+' HP');
 }else if(q.seven&&!e.meditated&&!e.lock&&q.round>=2){
  e.meditated=true;e.charged=true;
  q.fx={kind:'focus'};log(q,e.name+' · медитация. Следующий удар усилен на 15%.');
 }else{
  const originalDamage=e.damage;
  let technique='';
  if(e.botKit||e.loadout||e.equipment){
   if(q.seven){
    if(!e.usedQuick?.includes('ins')){
     (e.usedQuick??=[]).push('ins');e.damage=Math.round(e.damage*1.15);
     log(q,e.name+' использует «Инсайдерские данные» · урон +15%');
    }
    botStance(q,e,s.party[s.active],'attack');
    if(!e.lock&&q.round%3===0){
     technique='skill';
     log(q,e.name+' · '+e.ability.split(' · ')[0]);
     if(q.seven==='silence')e.damage=Math.round(e.damage*1.15);
     if(q.seven==='satori')e.damage=Math.round(e.damage*1.2);
    }
   }else{
    botQuick(q,e,rng);
    if(!e.lock&&!e.ult&&e.qi>=SUPER){
     technique='super';e.ult=true;e.qi-=SUPER;e.damage=Math.round(e.damage*1.85);
     log(q,e.name+' · ульта «'+(e.botUlt||'Спектральный разлом')+'»');
    }else if(!e.lock&&e.qi>=SKILL&&(!e.botCast||e.ult)){
     technique='skill';e.botCast=true;e.qi-=SKILL;e.damage=Math.round(e.damage*1.3);
     log(q,e.name+' · способность «'+(e.botSkill||'Силовой удар')+'»');
    }
    botStance(q,e,s.party[s.active],technique||'attack');
   }
   if(!technique&&e.stance==='rage')e.damage=Math.round(e.damage*1.25);
   if(!technique&&e.stance==='def')e.damage=Math.round(e.damage*.7);
  }
  if(e.charged)e.damage=Math.round(e.damage*1.15);
  if(q.seven==='abbadon'&&q.round%3===0){e.damage=Math.round(e.damage*1.5);log(q,'Чёрный Рыцарь · тяжёлый удар');}
  if(q.seven==='master'){
   e.armor=e.baseArmor+(q.round%2?14:0);
   if(q.round%2)e.damage=Math.round(e.damage*1.25);
   log(q,q.round%2?'Тело из стали · усиление защиты':'Лёгкое тело · выброс Цы');
  }
  if(e.weak)e.damage=Math.round(e.damage*.66);if(e.smoke)e.damage=Math.round(e.damage*.75);squadParty(s).forEach(h=>h.lastTaken=0);
  if(q.seven==='duke'||e.art==='satori1'){
   const h=pick(rng,alive(s));let total=0;
   for(let i=0;i<2&&h.hp>0;i++)total+=dealToHero(h,guardReduce(h,Math.max(1,Math.round((e.damage*1.13-stats(h).defense)/2))),rng,t=>log(q,t),e.name);
   h.lastTaken=total;q.fx={kind:'boss',target:h.name,total};
   log(q,(q.seven==='duke'?'Двойной выстрел Цы':'Парные катаны')+' · '+h.name+' −'+total+' HP');
  }else if(!e.support&&e.qi>=60&&!e.lock&&(!technique||q.seven)){e.qi=0;e.qiSpent=true;const targets=alive(s);let dealt=0;targets.forEach(h=>{let d=guardReduce(h,Math.round(e.damage*0.68*(e.seal?.5:1)));dealt+=dealToHero(h,d,rng,log.bind(null,q),e.name);});log(q,`${e.name} выпускает волну Ци по всей партии: суммарно ${dealt} урона.`);q.fx={kind:'boss',total:dealt};}
  else{
   const h=e.frostTarget!=null?s.party[e.frostTarget]:pick(rng,alive(s));
   const control=q.round%4===0||e.frostTarget!=null;delete e.frostTarget;
   const basic=mult=>{
    const m=e.mods;
    if(!m)return guardReduce(h,Math.max(1,Math.round(e.damage*mult)-stats(h).defense));
    const crit=rng()*100<m.crit+m.critPct;
    const type=e.equipment.weapon.type;
    const armor=crit?0:stats(h).defense*Math.max(0,1-m.sunder/100-(type==='spear'?.5:0));
    const bonus=(1+m.dmgPct/100)*(h.hp<stats(h).hp*.25?1+m.execute/100:1)*(type==='sword'?1.25:1);
    return guardReduce(h,Math.max(1,Math.round(e.damage*mult*bonus*(crit?m.critDamage/100:1)-armor)));
   };
   const d=h.effects.veil&&rng()<.55?0:dealToHero(h,basic(q.round%4===0?1.2:1),rng,t=>log(q,t),e.name);
   if(q.seven)sevenHit(q,h,d);
   if(d&&e.mods){
    e.hp=Math.min(e.maxHp,e.hp+Math.round(d*e.mods.lifeOnHit/100));
    e.qi=Math.min(100,e.qi+e.mods.capacitor);
    if(e.mods.venom)h.gmPoison=Math.round(d*e.mods.venom/100);
   }
   log(q,e.name+' бьёт '+h.name+': '+d+' урона.');q.fx={kind:'boss',target:h.name,total:d};
   if(d&&control)applyStun(h,q,rng,1);
  }
  delete e.frostTarget;
  if(technique)q.fx.kind=technique;
  if(e.charged){q.fx.charged=true;delete e.charged;}
  if(technique&&!q.seven&&e.qi===0)e.qiSpent=true;
  if(!e.qiSpent&&(!technique||q.seven))e.qi=q.seven&&q.seven!=='master'?0:Math.min(100,e.qi+(q.seven==='master'?60:30));e.damage=originalDamage;squadParty(s).forEach(h=>reflect(e,h,h.lastTaken,q));
 }
 if(!alive(s).length){fail(s,'Партия выведена из боя.');return true;}
 detonate(e,q);['mark','weak','seal','lock','tag','smoke','fracture'].forEach(k=>{if(e[k])e[k]--;});
 return finishFoeStep(s,rng);
}
function finishFoeStep(s,rng){
 const q=s.quest,e=q.enemy;
 if(q.foes){
  if(e.hp<=0){
   if(nextBody(s))return true;
   e.hp=0;log(q,e.name+' · Выбыл');
   if(!q.foes.some(f=>f.hp>0))return win(s,rng);
  }
  if(nextFoe(s))return true;
 }
 squadParty(s).forEach(h=>{h.guard=0;if(h.hp>0&&h.effects.regen)h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.08));for(const k of ['regen','weak','seal','vulnerable'])if(h.effects[k])h.effects[k]--;endResponse(h);});if(q.enemy.hp<=0){win(s,rng);return true;}if(!q.enemyFirst){q.round++;if(!q.seven&&(q.missionId||q.enemy.mechanic))enemyIntent(s);}q.acted=[];
 regen([...alive(s),...(q.foes||[q.enemy])]);for(const h of alive(s))if(skipTurn(q,h)){regen([...alive(s),...(q.foes||[q.enemy])]);endQuick(h);q.acted.push(s.party.indexOf(h));}
 const available=alive(s).filter(h=>!q.acted.includes(s.party.indexOf(h)));
 q.turn=available.length?'party':'boss';if(q.foes&&!available.length)beginFoePhase(q);
 const preferred=s.party[q.priority];
 s.active=s.party.indexOf(available.includes(preferred)?preferred:available[0]||alive(s)[0]);
 delete q.priority;
 if(q.kind==='bureau'&&q.type==='rescue'&&q.round>RANKS[q.rank].timer){fail(s,'Время вышло: Бюро эвакуировало жертв без вас.');return true;}
 if(q.stage==='battle')log(q,'— Раунд '+q.round+' · Ход '+(q.turn==='boss'?e.name:s.party[s.active].name));
 return true;}
function guardReduce(h,d,pierce=false){d=Math.round(d*(pierce&&h.stance==='def'?1:STANCES[h.stance].taken)*(h.effects.serum?1.18:1)*(h.effects.rage?1.25:1)*(h.effects.vulnerable?1.25:1));const m=affixMods(h);if(m.takenPct>0)d=Math.round(d*(1-m.takenPct/100));const g=pierce?0:h.guard||0;if(g>0)d=Math.max(1,Math.round(d*(100-g)/100));return d;}
function dealToHero(h,d,rng,logFn,name,sure=false){const m=affixMods(h);
 if(!sure&&m.dodge>0&&rng()*100<m.dodge){logFn(`${h.name} уклоняется от ${name}!`);return 0;}
 if(m.block>0&&rng()*100<m.block){const nd=Math.max(1,Math.round(d*.4));logFn(`${h.name} блокирует удар ${name}: ${nd} вместо ${d}.`);d=nd;}
 d=protectedDamage(h,d);const absorbed=Math.min(d,h.effects.barrier||0);h.effects.barrier=Math.max(0,(h.effects.barrier||0)-absorbed);d=Math.min(h.hp,d-absorbed);h.hp=Math.max(0,h.hp-d);h.lastTaken=d;return d;}
function win(s,rng=Math.random,quick=false){if(s.quest?.tournamentMatch)return false;const q=s.quest;if(!q||q.stage!=='battle')return false;if(nextBody(s))return true;
 if(q.foes){
  q.enemy.hp=0;
  const next=q.foes.findIndex(f=>f.hp>0);
  if(next>=0){
   log(q,q.enemy.name+' · Выбыл');
   bindFoe(q,next);q.preferredFoe=next;
   if(!quick)finishAction(s);
   return true;
  }
 }
 if(q.kind==='gm')return gmEnd(s,true);clearMissionEffects(s);if(q.d)return dNext(s,"won",rng);if(q.missionId)return storyBattleEnd(s,true,rng);squadParty(s).forEach(clearBonus);const kind=q.type==='rescue'?1:0.5;pay(s,RANKS[q.rank].reward,10+q.rank*5,Math.max(1,Math.round(RANKS[q.rank].fame*kind)));q.turn='none';q.fx={kind:'win'};if(q.bricks){s.stones++;q.battleIndex++;if(q.enemy.final){dropLoot(s,rng);giveCons(s,rng);}q.challengeBattle=false;q.stage='brickComplete';return;}s.stones=(s.stones||0)+1;if(q.kind==='tournament'){q.battleIndex++;if(q.battleIndex<3){afterTournamentHeal(s);q.stage='tournamentLore';}else{if(q.official){awardCup(s,rng);squadParty(s).forEach(h=>{if(!s.career)ratingChange(h,100);});addNews(s,'Кубок Бюро: победа отряда',squadParty(s).map(h=>h.name).join(', ')+(s.career?'. Официальный выставочный результат.':'. Официальный результат; +100 рейтинга.'),'interview');}giveCons(s,rng);q.stage='complete';pay(s,60,25,4);}return;}
 if(q.kind!=='tournament')log(q,'Среди обломков блеснул камень заточки.');
 if(q.enemy.final){s.stones++;giveCons(s,rng);if(q.kind==='tournament')awardCup(s,rng);if(q.rank===4){s.worldShift=(s.worldShift||0)+1;log(q,'Миссия S-ранга завершена. Баланс мира сместился ('+s.worldShift+').');}q.stage='complete';missionStone(s);pay(s,RANKS[q.rank].reward,20,RANKS[q.rank].fame);return;}q.battleIndex++;if(q.battleIndex<q.minis){q.stage='interlude';}else{q.stage='encounter';dropLoot(s,rng);pay(s,20+q.rank*10,8,1);}}
/* ==== РАНГИ (для магазина Бюро): Мастер с 1000 опыта ==== */
function rankOf(h){if(h.strength!=null)return careerRank(h);const x=h.xp;return x>=1000?'Мастер':x>=600?'A':x>=300?'B':x>=100?'C':'D';}
/* ==== ЛЕГЕНДАРНОЕ ОРУЖИЕ: кубки 5 регионов ==== */
const LEGENDARY={sword:'Рассекатель',katana:'Ночь',daggers:'Клыки',spear:'Жало',ring:'Ядро'};
/* Лор-заметки, открываемые легендарным оружием (тексты согласуются с автором) */
const LORE_NOTES={
 sword:{title:'Рассекатель',text:'Клинок, который торчал в камне долгие годы. Кто вложил его туда — не знает никто, но камень помнит не одну эпоху.'},
 katana:{title:'Ночь',text:'(черновик — описание согласуется)'},
 daggers:{title:'Клыки',text:'Выкованы из метеоритного камня, обработанного лучшими кузнецами Земли. Металл до сих пор тёплый на ощупь.'},
 spear:{title:'Жало',text:'(черновик — описание согласуется)'},
 ring:{title:'Ядро',text:'Происхождение кольца засекречено Бюро.'},
};
function unlockLore(s,type){s.lore=s.lore||[];const n=LORE_NOTES[type];if(n&&!s.lore.some(x=>x.type===type))s.lore.push({type,title:n.title,text:n.text});}
function awardCup(s,rng){s.cups=s.cups||[];if(s.cups.includes(s.region))return;s.cups.push(s.region);
 const owned=new Set();s.party.forEach(h=>{[h.weapon,...h.bag].forEach(g=>{if(g&&g.legendary)owned.add(g.type);});});
 const left=Object.keys(LEGENDARY).filter(t=>!owned.has(t));
 if(!left.length){s.stones=(s.stones||0)+5;return;}
 const type=left[0];const item=genGear(rng,'weapon',4,type);item.legendary=true;delete item.artModel;item.name=LEGENDARY[type];item.loreType=type;
 const owner=randOwner(s,rng);s.party[owner].bag.push(item);s.quest.drops=s.quest.drops||[];s.quest.drops.push({owner,item});
 unlockLore(s,type);log(s.quest,'Кубок региона завоёван! Легендарное оружие: '+item.name+' → '+s.party[owner].name+'. ('+s.cups.length+'/5) Заметка добавлена в Лор.');}
/* ==== КАМНИ: заточка +1..+10, переброс кубика ==== */
const FEES=[500,750,1000,1500], STONES=['','Зелёный','Синий','Фиолетовый'];
const grade=it=>[0,8,17,24,34][it.tier]+(it.tier===4?0:Math.min(10,it.sharpen||0));
const packSize=h=>h.pack.length+(h.carry?.length||0);
function space(h,n=1){if(packSize(h)+n>h.capacity)throw Error('Недостаточно места в рюкзаке')}
function delivery(h,to){
 if(to==='pack'){space(h);return h.carry??=[]}
 return h.bag;
}
function unpack(s,i,wear){
 const h=baseHero(s);
 if(!h.carry?.[i])throw Error('Нет предмета');
 h.bag.push(h.carry.splice(i,1)[0]);if(wear)equip(s,h.bag.length-1)
}
function forgeItems(h){return [h.weapon,h.jacket,...h.bag,...(h.carry||[])]}
function gems(h){return h.gems??=[0,0,0,0]}
function sharpen(s,i=0){
 const h=baseHero(s),it=forgeItems(h)[i];
 if(!it||!['weapon','jacket'].includes(it.slot)||it.tier===4||(it.sharpen||0)>=10)throw Error('Предмет нельзя улучшить');
 const c=Math.max(1,it.tier);
 if(!gems(h)[c])throw Error('Нужен камень · '+STONES[c]);
 spend(s,h,FEES[it.tier]);h.gems[c]--;it.sharpen=(it.sharpen||0)+1;
 return s
}
function qiRate(f){return f.weapon?.type==='ring'?[5,8,10,12,15][f.weapon.tier]:5}
function regen(group){
 for(const f of new Set(group))if(f?.hp>0&&!f.noQi&&Number.isFinite(f.qi))f.qi=Math.min(100,f.qi+qiRate(f))
}
function missionStone(s){
 const q=s.quest;if(q.rank===0||q.gem||q.kind!=='bureau')return;
 q.gem=[1,1,2,2,3][q.rank]||1;
 for(const h of squadParty(s))gems(h)[q.gem]++;
 q.result=(q.result||'')+' '+STONES[q.gem]+' камень заточки каждому участнику.';
}
function podium(s,t,rng=Math.random){
 if(t.podium||t.kind==='ladder')return;
 const ids=new Set([t.winner,...(t.placements||[])]);
 const done=t.matches.filter(m=>m.status==='done'&&m.winner!=null);
 for(const m of done.reverse())if(!['groups','swiss','bronze'].includes(m.stage))ids.add(m.a===m.winner?m.b:m.a);
 const rows=[];
 for(const id of ids){
  const p=TOURNAMENTS.participant(t,id);if(!p)continue;
  const i=rows.length,who=(p.members||[p]).filter(x=>x.human!=null).map(x=>s.party[x.human]),prize=t.payouts?.find(x=>x.id===id),gift=[];
  const coins=prize?.coins??(i?0:t.intro?500:t.actualCoins??t.reward?.coins??0);
  if(coins)gift.push(coins+' крипты');
  if(prize?.rating)gift.push('+'+prize.rating+' рейтинга');
  const growth=prize?.strength||(!i?t.actualStrength:0);if(growth)gift.push('+'+growth+' силы');
  if(!i&&(t.circuit||t.reward?.cup))gift.push(t.circuit?'Трофей':'Кубок');
  let color=0,count=0;
  if(t.kind==='local'&&i<2&&!t.intro){
   const pool=CONSUMABLES.filter(x=>who.every(h=>stockCount(h,x.id)<10));
   if(rng()<.1||!pool.length){color=rng()<.75?1:2;count=1}
   else{const x=pick(rng,pool);for(const h of who)addCons(h,x.id);gift.push(x.name)}
  }else if(!t.intro&&!['local','custom'].includes(t.kind)&&i<3){
   color=t.kind==='rookie'?1:t.kind==='semi'?3:2;count=color===3?1:3-i;
  }
  if(count){for(const h of who)gems(h)[color]+=count;gift.push(STONES[color]+' камень ×'+count)}
  rows.push({participantId:id,place:i+1,name:p.name,own:!!who.length,gift:gift.join(' · ')||'—'});
  if(rows.length===4)break;
 }
 for(const p of t.participants)if(!rows.some(x=>x.name===p.name)&&(p.human!=null||p.members?.some(m=>m.human!=null)))rows.push({place:'—',name:p.name,own:true,gift:'Вне призовых мест'});
 t.podium=rows;t.finishedWeek=s.week;
 if(t.participants.some(p=>p.human!=null||p.members?.some(m=>m.human!=null))){
  (s.results??=[]).push({name:t.name,rows});
 }
}
function reroll(s,value,rng=Math.random){const q=s.quest;if(!q||q.stage!=='check'||q.roll===null)throw Error('Переброс недоступен');
 if(q.rerolled)throw Error('Переброс — 1 раз за проверку');
 if((s.stones||0)<1)throw Error('Нет камней заточки');
 const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');
 s.stones--;q.rerolled=true;q.roll=v;q.success=v===20||(v!==1&&v>=q.dc);return s;}
/* Таблица дропа: слоты открываются на 3/5/6 участников.
   S: фиолетовая 100%; вторая 50/50 синяя/фиолетовая; третья — синяя или зелёная. */
const LOOT_TABLE=[[[1,1]],[[1,1],[1,1]],[[2,1],[1,1],[1,1]],[[2,1],[2,1],[2,1]],null];
const SLOT_MIN=[3,5,6];
function lootSlots(rank,party,rng){const t=LOOT_TABLE[Math.min(4,rank)];const out=[];
 if(rank===4){if(party>=3)out.push(3);if(party>=5)out.push(rng()<.5?2:3);if(party>=6)out.push(rng()<.5?2:1);return out;}
 t.forEach(([tier,count],slot)=>{if(party>=SLOT_MIN[slot])for(let n=0;n<count;n++)out.push(tier);});return out;}
function dropOne(s,rng,tier){const q=s.quest;if(mods(s).loot&&tier<3&&rng()<.2)tier++;const item=genGear(rng,rng()<.5?'weapon':'jacket',tier);const owner=randOwner(s,rng);s.party[owner].bag.push(item);q.drops.push({owner,item});}
function giveCons(s,rng){const q=s.quest;const owner=randOwner(s,rng),pool=CONSUMABLES.filter(x=>stockCount(s.party[owner],x.id)<10);if(!pool.length)return;const c=pick(rng,pool);addCons(s.party[owner],c.id);q.drops.push({owner,item:{name:'🧰 '+c.name,affixes:[],consumable:c.id}});}
function dropLoot(s,rng){const q=s.quest;q.drops=q.drops||[];for(const tier of lootSlots(q.rank,squadParty(s).length,rng))dropOne(s,rng,tier);}
function afterTournamentHeal(s){const r=s.quest.official?.35:.15;squadParty(s).forEach(h=>{if(h.hp>0)h.hp=Math.min(stats(h).hp,Math.round(h.hp+stats(h).hp*r));});}
/* ==== ОТКЛЮЧКА (библия §11): потеря всего несённого ==== */
function fail(s,reason){if(s.quest?.kind==='gm')return gmEnd(s,false);if(s.quest?.tournamentMatch)return surrenderTournament(s);const q=s.quest;if(q)clearMissionEffects(s);if(q?.missionId&&q.stage==='battle'&&(q.enemy?.faction==='Арбитры'||q.storyBattle?.safe))return storyBattleEnd(s,false);if(!q||['complete','defeat'].includes(q.stage))return;q.stage='defeat';q.reason=q.d&&q.enemy?.hp>0&&!reason?.includes('отменил')?(q.d.kind===3&&q.di<q.d.second?'Нападавшие перекрывают дорогу. Строитель уходит с аварийной группой. До объекта вы так и не добрались.':q.d.loss):reason;q.turn='none';squadParty(s).forEach(h=>{if(q.kind==='bureau'&&q.rank>0){h.pack=[];h.carry=[];h.weapon=gear(h.weapon.type);h.jacket=genGear(Math.random,'jacket',0);}resetFighter(h);});log(q,q.rank===0&&q.kind==='bureau'?'Поручение отменено. Вещи сохранены.':q.kind==='tournament'?'Нокаут на арене. Снаряжение сохранено.':'Отключка партии: потеряны рюкзаки и надетое снаряжение. Шкаф и деньги сохранены.');return s;}
function leave(s){const q=s.quest;if(!q||!['complete','defeat','decision'].includes(q.stage))return false;if(s.career&&q.kind==='bureau'&&q.stage==='complete'&&!q.partial&&!q.careerPaid){q.careerPaid=true;q.careerRating=MISSION_RATING[q.rank]||0;squadParty(s).forEach(h=>{growStrength(h,'mission',q.rank);ratingChange(h,q.careerRating);});}s.history.unshift({day:s.day,title:q.title,result:q.d&&q.partial?'Кейс вскрыт':q.d&&q.stage==='defeat'?q.reason:q.stage==='defeat'?('Отключка: '+(q.reason||'партия выведена из боя')):q.partial?'Частичное выполнение':'Успех'+(q.careerRating?' · +'+q.careerRating+' рейтинга':''),coins:q.earned,fame:0});squadParty(s).forEach(h=>{clearBonus(h);h.hp=Math.min(h.hp,stats(h).hp);h.location='home';});s.quest=null;s.view='room';s.board=[];if(q.weekly)finishWeekEvents(s);return s;}
function abandon(s){if(s.quest?.tournamentMatch)return surrenderTournament(s);if(!s.quest)return false;fail(s,'Отряд отменил операцию.');return s;}
const SITUATIONS=[
 {title:'Закрытый проход',text:'За технической дверью слышны шаги. Можно открыть её тихо или пройти в обход.',safe:'Обойти: без проверки, следующий враг наносит на 10% больше урона',test:'Открыть тихо · d20'},
 {title:'Генератор защиты',text:'Генератор питает защиту впереди. Есть время отключить его или пройти дальше.',safe:'Продолжить: обычный бой',test:'Отключить генератор · d20'},
 {title:'Перекрытая лестница',text:'Путь перекрыт. Можно расчистить проход или выбрать длинный маршрут.',safe:'Длинный путь: без проверки, следующий враг наносит на 10% больше урона',test:'Расчистить проход · d20'}
];
function situation(s){const q=s.quest;q.situation=q.battleIndex%SITUATIONS.length;q.stage='situation';q.choice=null;q.roll=null;q.roller=q.squad[q.battleIndex%q.squad.length];}
function choose(s,key){const q=s.quest;if(!q||q.stage!=='situation'||q.choice)throw Error('Выбор недоступен');if(!['safe','test'].includes(key))throw Error('Неизвестный выбор');q.choice=key;if(key==='test')q.stage='sceneCheck';else{q.nextRisk=q.situation===1?1:1.1;q.result=SITUATIONS[q.situation].safe;q.stage='sceneResult';}return s;}
function advance(s){const q=s.quest;if(!q)return false;if(q.d)return dNext(s);if(q.missionId)return storyAdvance(s);
 if(q.stage==='narration'){enterBrick(s,true);return true;}if(q.bricks&&q.stage==='brickComplete'){nextBrick(s);return true;}if(q.bricks&&q.stage==='intro'){enterBrick(s);return true;}if(q.bricks&&q.stage==='errand'){if(q.rank)pay(s,10,4,0);nextBrick(s);return true;}if(q.stage==='challengeResult'){challengeContinue(s);return true;}if(q.stage==='intro')q.stage='check';
 else if(q.stage==='check'&&q.roll!==null){if(q.success&&!q.stoneAwarded){s.stones++;q.stoneAwarded=true;}q.stage='outcome';}
 else if(q.stage==='outcome'||q.stage==='sceneResult')beginBattle(s);
 else if(q.stage==='interlude')situation(s);
 else if(q.stage==='encounter')q.stage=q.final?'decision':'complete';
 else if(q.stage==='decision')beginBattle(s,true);
 else if(q.stage==='tournamentLore')beginBattle(s,q.battleIndex===2);
 else return false;return true;}
/* ==== АУТСОРС-ТУРНИР (библия §6–7): официальный — с наблюдателем ==== */
function tournament(s,official=true){if(s.weekPhase==='preparation')throw Error('Сначала завершите подготовку');if(s.quest)throw Error('Сначала завершите текущий контракт');if(s.party.some(h=>h.actions<1))throw Error('Нужно по одному действию каждого участника');const fee=official?15:0;if(official&&s.party.some(h=>h.coins<fee))throw Error('Официальный турнир требует '+fee+' крипты с участника (оплата наблюдателя)');s.party.forEach(h=>{h.actions--;if(official)h.coins-=fee;resetFighter(h);});s.quest={kind:'tournament',official,rank:Math.min(1,s.party[0]?1:0),scene:3,type:'hunt',title:official?'Аутсорс-турнир · официальный матч':'Аутсорс-турнир · без наблюдателя',dc:10,minis:2,elite:true,final:true,npc:0,stage:'tournamentLore',battleIndex:0,round:1,turn:'party',acted:[],log:[official?'Наблюдатель Бюро в особой форме занял место у арены. Бой пойдёт на очки.':'Без наблюдателя Бюро этот матч юридически не состоится. Просто драка.'],earned:0,paid:0,loot:null,drops:[]};s.view='quest';s.active=0;return s;}
function activity(s,kind,value,rng=Math.random){if(s.quest||s.weekPhase==='preparation')throw Error('Активности доступны в течение недели');const h=s.party[s.active];if(!h||h.actions<1)throw Error('Нужно 1 действие');const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');h.actions--;const dc={train:12,rest:8,mail:10}[kind]||10;const ok=v===20||(v!==1&&v>=dc);let xp=ok?12:4,coins=ok?20:5;if(kind==='train')xp=Math.round(xp*mods(s).train);coins=Math.round(coins*mods(s).coins);h.xp+=xp;h.coins+=coins;s.event={name:{train:'Тренировка',rest:'Отдых',mail:'Разбор почты'}[kind],roll:v,dc,ok,xp,coins};return s;}
function initSeasonCalendar(s){if(Array.isArray(s.seasonStarts)&&s.seasonStarts.length)return s.seasonStarts;const by=new Map([[1,1]]);for(const h of (s.history||[]).slice().reverse())if(Number.isInteger(h.season)&&h.title==='Сезон '+h.season&&Number.isInteger(h.day))by.set(h.season+1,Math.min(s.week||1,h.day));if((s.season||1)>1&&!by.has(s.season))by.set(s.season,s.week||1);return s.seasonStarts=[...by].map(([season,week])=>({season,week})).sort((a,b)=>a.season-b.season);}
function calendarDate(s,week=s.week||s.day||1){const starts=initSeasonCalendar(s);const last=starts.filter(x=>x.week<=week).at(-1)||starts[0];return {season:last.season,week:Math.max(0,week-last.week+1)};}
function nextSeason(s){if((s.tournaments||[]).some(t=>['registration','active'].includes(t.status)))throw Error('Сначала завершите зарегистрированные турниры');if(s.quest||s.registration||s.weekPhase==='preparation')throw Error('Сначала завершите задание и вернитесь на базу');const season=s.season||1;s.history.unshift({day:s.day,season,title:'Сезон '+season,result:'Сезон завершён: временное влияние сброшено',balance:{...(s.worldBalance||{bureau:0,corporations:0,underground:0})},worldShift:s.worldShift||0});initSeasonCalendar(s);if(s.career)nextDay(s);s.season=season+1;s.seasonStarts.push({season:s.season,week:s.week||1});s.worldShift=0;s.worldBalance={bureau:0,corporations:0,underground:0};board(s);return s;}
// Human draft positions are reserved by rating. A club without a reserved pick
// samples the first three remaining professionals, removing its pick immediately.
function draftOrder(pool,count,rng=Math.random){
 const human=p=>p.h!=null||p.human!=null;
 const ranked=pool.slice().sort((a,b)=>b.rating-a.rating);
 const free=ranked.filter(p=>!human(p));
 return ranked.slice(0,count).map(p=>human(p)?p:free.splice(rand(rng,Math.min(3,free.length)),1)[0]);
}
const PAY68={salary:250,match:100,win:120,sign:200};
const CIRCUIT_PRIZE={elite:1000,first:2200,absolute:4500,duo:900,trio:1100,league2:4000,league3:4500,cup2:3000,cup3:3500};
let leagueSource;
function configureLeague(source){leagueSource=source}
function enterDraft(s,region){
 const d=calendarDate(s),h=s.party[s.active];
 if(!s.career||s.quest||s.weekPhase!=='actions'||d.week<6||d.week>10||!REGIONS.some(r=>r.label===region))throw Error('Приём заявок идёт с 6-й по 10-ю неделю.');
 h.application=h.application?.season===d.season&&h.application.region===region?null:{season:d.season,region};
}
function signSeason(s,source=leagueSource,rng=Math.random){
 const {season,week}=calendarDate(s);
 if(!source||!s.career||week!==11||s.draft68?.season===season)return;
 const byRegion={};
 for(const r of REGIONS){
  const {clubs,pool}=source.candidates(r.label,season);
  s.party.forEach((h,human)=>{
   if(h.application?.season===season&&h.application.region===r.label)
    pool.push({human,name:h.name,rating:h.rating||0,strength:h.strength,skin:h.skin,portrait:h.portrait});
  });
  byRegion[r.label]=draftOrder(pool,clubs.length,rng);
 }
 s.previous68=s.draft68;
 s.draft68={season,byRegion};
 s.party.forEach((h,human)=>{
  const region=h.application?.region;
  if(!region||h.application.season!==season)return;
  delete h.application;
  const pos=byRegion[region].findIndex(x=>x.human===human);
  if(pos<0){addNews(s,'Драфт · '+h.name,'В лиге «'+region+'» все места заняли участники с более высоким рейтингом.');return;}
  const [club,logo]=source.candidates(region,season).clubs[pos];
  h.club68={season,region,club,logo,paid:0,matches:0,total:PAY68.sign};
  h.coins+=PAY68.sign;
  addNews(s,'Контракт · '+h.name,club+' подписывает бойца до конца сезона. Бонус за подписание +'+PAY68.sign+' крипты.');
 });
}
function settleClubWeek(s,source=leagueSource){
 const d=calendarDate(s);
 if(!s.career||d.week<11||d.week>44)return;
 const dues=s.party.filter(h=>h.club68?.season===d.season&&h.club68.paid<d.week);
 if(!dues.length)return;
 const matches=source.matches(s,d.season,d.week-10);
 for(const h of dues){
  const c=h.club68,idx=s.party.indexOf(h);
  const mine=t=>t?.players?.[0]?.human===idx;
  const played=matches.filter(m=>m.done&&m.w===d.week-10&&(mine(m.a)||mine(m.b)));
  const wins=played.filter(m=>mine(m.win)).length;
  const total=PAY68.salary+played.length*PAY68.match+wins*PAY68.win;
  h.coins+=total;c.paid=d.week;c.total+=total;c.matches+=played.length;
  c.last={week:d.week,games:played.length,wins,total};
  const result='Оклад +'+PAY68.salary+' · матчей '+played.length+' · побед '+wins+' · всего +'+total+' крипты';
  s.history.unshift({day:s.day,title:c.club+' · '+h.name,result,coins:total});
  addNews(s,c.club+' · '+h.name+' · неделя '+d.week,result);
  if(d.week===44){h.lastClub68=c;delete h.club68;}
 }
}
function nextDay(s){if((s.tournaments||[]).some(t=>['registration','active'].includes(t.status)&&t.due<=s.week))throw Error('Сначала завершите турниры недели');if(s.weekPhase==='preparation')throw Error('Закончите подготовку');if(s.quest)throw Error('Завершите операцию');settleClubWeek(s);s.day++;s.week=(s.week||1)+1;if(s.career){
 const date=calendarDate(s);
 if(date.week>44){
  s.history.unshift({day:s.day,season:date.season,title:'Сезон '+date.season,result:'Сезон завершён',balance:{...s.worldBalance},worldShift:s.worldShift||0});
  s.season=date.season+1;s.seasonStarts.push({season:s.season,week:s.week});s.worldShift=0;s.worldBalance={bureau:0,corporations:0,underground:0};
 }
 signSeason(s);s.weekOpening=s.week;
}s.party.forEach(h=>refreshMeals(h,s.week));settleDeposits(s);mallStock(s);weeklyNews(s);s.party.forEach(h=>{if(h.fameBuff?.until<s.week)h.fameBuff=null;if(h.sanction?.until<s.week)h.sanction=null;});s.weekPhase='actions';if(s.career)s.view='room';s.party.forEach(h=>{h.actions=actionLimit(s,h);h.weekDone=false;h.location='home';if(h.hp>0)h.hp=Math.min(stats(h).hp,h.hp+30);});if(!s.quest){board(s);if(!s.shop||s.shop.day!==s.day)shopStock(s);}return s;}
function stockCount(h,id){return h.storage.filter(k=>k===id).length;}
function checkStock(h,id,qty=1){if(stockCount(h,id)+qty>10)throw Error('В шкафу можно хранить до 10 шт. каждого расходника');}
function addCons(h,id,qty=1){checkStock(h,id,qty);for(let i=0;i<qty;i++)h.storage.push(id);}
function buyCons(s,id,quantity=1,to="storage"){const h=baseHero(s),c=CONSUMABLES.find(x=>x.id===id);if(!c)throw Error('Нет такого товара');if(!Number.isInteger(quantity)||quantity<1||quantity>10)throw Error('Количество: от 1 до 10');const price=Math.round(c.price*mods(s).coins)*quantity;if(to==='pack')space(h,quantity);else checkStock(h,id,quantity);spend(s,h,price);if(to==='pack')h.pack.push(...Array(quantity).fill(id));else addCons(h,id,quantity);return s;}
function buyWeapon(s,i){if(s.quest)throw Error('Магазин доступен только на базе');const h=s.party[s.active];const item=s.shop.weapons[i];if(!item)throw Error('Уже продано');const price=Math.round(WEAPON_PRICE[item.tier]*mods(s).coins);spend(s,h,price);h.bag.push(item);s.shop.weapons.splice(i,1);return s;}
const ORANGE_PRICE={weapon:2500,jacket:3000};
function shopStock(s,rng=Math.random){s.shop={day:s.day,weapons:[genGear(rng,'weapon',Math.min(2,1+Math.floor(s.day/4))),genGear(rng,'weapon',Math.min(3,1+Math.floor(s.day/6)))],orangeW:genGear(rng,'weapon',4),orangeJ:genGear(rng,'jacket',4)};return s;}
function buyOrange(s,slot){if(s.quest)throw Error('Магазин доступен только на базе');const h=s.party[s.active];if(!['Мастер','S'].includes(rankOf(h)))throw Error('Требуется ранг «Мастер» (1000+ опыта). У '+h.name+' — '+rankOf(h));const item=slot==='W'?s.shop.orangeW:s.shop.orangeJ;if(!item)throw Error('Лот распродан');
 const price=ORANGE_PRICE[item.slot];spend(s,h,price);h.bag.push(item);if(slot==='W')s.shop.orangeW=null;else s.shop.orangeJ=null;return s;}
function consume(s,h,e,id,rng,source="pack"){
 const q=s.quest,it=CONSUMABLES.find(c=>c.id===id),err=blockedItem(h,id,source);
 if(err)throw Error(err);
 if(q.tournamentMatch){
  const owner=q.teams?h.owner:q.entrants[q.side].human;
  if(owner!=null){
   const player=s.party[owner];
   if(source==='storage')throw Error('Нет доступа к шкафу');
   const bag=player[source],i=bag.indexOf(id);
   if(i<0)throw Error('Предмет уже потрачен');bag.splice(i,1);
  }
  h.guard=0;
 }
 h[source].splice(h[source].indexOf(id),1);
 if(q.tournamentMatch){
  const base=q.teams?q.lineups[q.side][q.positions[q.side]]:q.templates[q.side];
  base[source]=h[source].slice();
 }
 q.penalty=null;q.fx={kind:'item'};
 log(q,h.name+' использует «'+it.name+'». '+(it.desc||''));
 if(it.team){protocol(s,h,it);return false}
 const f=h.effects,max=stats(h).hp;
 if(it.quick){(h.usedQuick??=[]).push(id);h.quickSpent=true;}
 switch(id){
 case 'stim':case 'med':h.hp=Math.min(max,h.hp+Math.round(max*(id==='med'?.4:.12)));break;
 case 'stab':case 'batt':h.qi=Math.min(100,h.qi+(id==='stab'?50:25));break;
 case 'rage':f.rage=3;break;
 case 'leech':f.leech=1;break;
 case 'smoke':f.smoke=e.smoke=3;break;
 case 'neut':
  for(const k of [...NEGATIVE_EFFECTS,'lock','tag','charge','fracture','smoke','snare','marked']){
   if(k in h)h[k]=0;if(k!=='smoke')delete f[k];
  }
  delete h.cinder;delete f.rage;break;
 case 'veil':case 'ins':case 'vamp':case 'crit':case 'serum':f[id]=1;break;
 case 'tag':e.tag=2;break;
 case 'flash':if(applyStun(e,q,rng,.15)&&!q.tournamentMatch)q.priority=s.active;break;
 case 'gren':{
  const d=Math.round(e.maxHp*.08*marked(e)),hp=e.hp;
  if(q.tournamentMatch)dealToHero(e,guardReduce(e,d),rng,t=>log(q,t),h.name,true);
  else e.hp=Math.max(0,hp-d);
  log(q,'Разлом наносит '+(hp-e.hp)+' урона.');break;
 }
 case 'ana':h.extraHp=Math.round(max*.15);h.hp+=h.extraHp;if(q.tournamentMatch)h.maxHp=stats(h).hp;break;
 }
 return it.quick;
}
function useCons(s,idx,id,rng=Math.random,source='pack'){
 const q=s.quest,h=s.party[idx];
 if(!q||q.tournamentMatch||q.stage!=='battle'||q.turn!=='party'||!squadParty(s).includes(h)||h.hp<=0||q.acted.includes(idx))throw Error('Предмет сейчас недоступен');
 const quick=consume(s,h,q.enemy,id,rng,source);s.active=idx;
 if(q.enemy.hp<=0)win(s,rng,quick);else if(!quick)finishAction(s);
 return s;
}
function evacuate(s){const q=s.quest;q.stage='defeat';q.reason='Эвакуация по экстренному вызову: рюкзаки и снаряжение сохранены.';q.turn='none';return s;}
function equip(s,i){const h=s.party[s.active],item=h.bag[i];if(!item)throw Error('Предмет не найден');if(item.consumable)throw Error('Расходники не надеваются');if(s.quest)throw Error('Нельзя менять снаряжение во время контракта');h.bag.splice(i,1);h.bag.push(item.slot==='weapon'?h.weapon:h.jacket);if(item.slot==='weapon')h.weapon=item;else h.jacket=item;h.hp=Math.min(h.hp,stats(h).hp);return s;}
function migrate(s){if(s?.quest?.seven&&s.quest.enemy)Object.assign(s.quest.enemy,{class:'S+',rank:'S+',sevenRank:true});if(!s||!Array.isArray(s.party)||s.party.length<1||s.party.length>6)throw Error('Некорректное сохранение');if(s.version>VERSION)throw Error('Нужна новая версия игры');s.region=({Россия:'Север',Китай:'Азия'})[s.region]||s.region;s.week=s.week||s.day||1;s.weekPhase=s.weekPhase||'actions';s.registration=s.registration||null;s.stones=s.stones||0;s.cups=s.cups||[];s.lore=s.lore||[];s.worldShift=s.worldShift||0;s.season=s.season||1;initSeasonCalendar(s);s.worldBalance=s.worldBalance||{bureau:0,corporations:0,underground:0};s.mode=s.mode||'hotseat';s.party.forEach(h=>{delete h.roleSkills;if(h.bagModel==='assistant'){h.bagModel='field';h.capacity=10}h.calibration??=Math.min(10,(s.tournaments||[]).filter(t=>t.kind==='ladder'&&t.paid&&t.participants?.some(p=>s.party[p.human]===h)).length || (h.rating>0?10:0));h.license=h.license||'C';h.rating=h.rating||0;h.fameBuff=h.fameBuff||null;h.sanction=h.sanction||null;h.storage=h.storage||[];h.pack=h.pack||[];h.capacity=h.capacity||1;h.fame=h.fame||0;h.effects=h.effects||{};h.skill=h.skill||{eff:'stun',name:'Сотрясающий удар',icon:'⚡'};h.ultimate=h.ultimate||{name:'Спектральный разлом',icon:'✹'};(h.bag||[]).filter(x=>x.consumable).forEach(x=>h.storage.push(...Array(x.qty||1).fill(x.consumable)));h.bag=(h.bag||[]).filter(x=>!x.consumable);h.storage=h.storage.map(id=>id==='qi'?'stab':id);h.pack=h.pack.map(id=>id==='qi'?'stab':id);});if(!s.shop)shopStock(s);if(s.quest){const q=s.quest;q.squad=q.squad||s.party.map((_,i)=>i);q.acted=q.acted||[];q.drops=q.drops||[];q.log=q.log||[];q.type=q.type||'hunt';if(q.kind==='bureau'&&q.rank===0&&!q.bricks&&!['complete','defeat'].includes(q.stage)){q.bricks=[{kind:'errand'}];q.brickIndex=0;q.stage='errand';q.turn='none';}else if(q.stage==='clue')situation(s);}s.party.forEach(h=>{h.storage=h.storage.map(migrateItem);h.pack=h.pack.map(migrateItem);});s.news=s.news||[];s.npcState=s.npcState||{};migrateMissionCast(s);tournamentState(s);
 // Pre-8.65 opening shields have no duration. A skill barrier always has barT.
 if(s.quest?.tournamentMatch&&!s.quest.initiative){
  const q=s.quest;
  for(const f of [...(q.duel||[]),...(q.teams||[]).flat(),...(q.watch?.fighters||[])])
   if(f.effects?.barrier&&!f.effects.barT)delete f.effects.barrier;
 }
 if(s.career){
  // Preserve the competitive round on migration, including the ten idle weeks
  // formerly attached to the preceding season. Absolute event dates stay intact.
  if(!s.calendar63){
   const prior=calendarDate(s);
   s.calendar63=true;
   for(const start of s.seasonStarts)start.week-=10;
   if(!prior.week){
    s.seasonStarts.at(-1).week=s.week;
    for(const b of s.bookings||[])if(circuits[b.k]?.start)b.due=circuitDue(s,b.k);
   }
  }
  const current=calendarDate(s);
  for(let offset=44;offset<current.week;offset+=44){
   s.season=current.season+offset/44;
   s.seasonStarts.push({season:s.season,week:s.week-current.week+1+offset});
  }
 }
 migrateLooks(s);refreshHandles(s);s.party.forEach(h=>h.trophies=h.trophies||[]);if(s.version<6){if(s.quest?.missionId==='c2'&&!s.quest.cargo&&!s.quest.storyNodes){s.quest.storyNodes=JSON.parse(JSON.stringify(WORLD.legacyMissions.c2.nodes));}s.board=(s.board||[]).map(o=>o.missionId==='c2'?campaignOffer('c2'):o);if(s.registration?.offer.missionId==='c2')s.registration.offer=campaignOffer('c2');}cityState(s);if(s.version<7&&!s.quest&&['city','board','shop','cafe','club','lore','tournaments','prepare'].includes(s.view))s.party[s.active].location='city';normalizeActive(s);if(s.career)s.party.forEach(syncCareer);s.version=VERSION;
 // Older saves can still be waiting for a manual stun pass.
 const battle=s.quest;
 if(battle?.foes)bindFoe(battle,battle.foeIndex);
 if(battle?.teams&&battle.stage==='battle')teamBind(battle);
 if(battle?.seven&&battle.enemy){
  const member=SEVEN.find(x=>x.id===battle.seven);
  if(member){
   const {name,alias,bio,ability,npc}=sevenEnemy(member,battle.squad.length,battle.enemy.phase||0);
   Object.assign(battle.enemy,{name,alias,bio,ability,npc});
  }
 }
 if(battle?.stage==='battle'&&!battle.watch){
  if(battle.tournamentMatch){
   const f=battle.duel[battle.side];battle.enemy=battle.duel[1-battle.side];
   if((f.stun||emptyQi(f))&&skipTurn(battle,f))duelAction(s,SKIP_TURN);
  }else if(battle.turn==='party'){
   for(const f of alive(s)){
    const i=s.party.indexOf(f);
    if(!battle.acted.includes(i)&&(f.stun||emptyQi(f))&&skipTurn(battle,f)){endQuick(f);battle.acted.push(i);}
   }
   const next=alive(s).find(f=>!battle.acted.includes(s.party.indexOf(f)));
   if(!next){battle.turn='boss';if(battle.foes)beginFoePhase(battle);}else if(battle.acted.includes(s.active))s.active=s.party.indexOf(next);
  }
 }
 return s;}
function autoStep(s,rng=Math.random){if(s.quest?.tournamentMatch){if(s.quest.stage!=='battle')return false;return duelAuto(s,rng);}const q=s.quest;if(!q||q.stage!=='battle')return false;if(q.turn==='boss')return boss(s,rng);const h=alive(s).find(x=>!q.acted.includes(s.party.indexOf(x)));if(!h){q.turn='boss';return true;}s.active=s.party.indexOf(h);h.stance='bal';if((h.stun||h.effects.seal)&&!h.quickSpent&&h.pack.includes('neut')){useCons(s,s.active,'neut');return true;}if(h.effects.seal)return action(s,h.qi>=20?'qi':'attack',rng);if(q.enemy.objects>0&&['regen','nodes'].includes(q.enemy.mechanic)&&q.round%2===1){attackObject(s,rng);return true;}if(!h.quickSpent&&!h.stun&&h.hp<stats(h).hp*.35&&h.pack.includes('med')){useCons(s,s.active,'med');return true;}if(!h.quickSpent&&!h.stun&&q.round===1&&h.pack.includes('smoke')&&!q.enemy.smoke){useCons(s,s.active,'smoke');return true;}if(!h.quickSpent&&!h.stun&&!h.noQi&&h.qi<20&&h.pack.includes('stab')){useCons(s,s.active,'stab');return true;}const refresh=freshSkill(h,q.enemy);return action(s,!h.ult&&h.qi>=70?'super':h.qi>=25&&refresh?'skill':h.qi>=45?'qi':'attack',rng);}
function useItem(s,index){const h=s.party[s.active],id=h.pack[index];if(!id)throw Error('Нет предмета');const q=s.quest;if(q&&q.stage!=='battle'){if(!q.squad.includes(s.active)||h.hp<=0)throw Error('Герой не участвует');if(id!=='smoke'||!['storyChoice','storyResult'].includes(q.stage)||q.preSmoke!=null)throw Error('Предмет применяется в бою; дым можно подготовить перед боем');q.preSmoke=s.active;h.pack.splice(index,1);return s;}return useCons(s,s.active,id);}
/* Campaign transitions v4. One roll per scene, no implicit rerolls. */

function migrateItem(id){return ({qi:'stab',adr:'rage',drone:'med',sos:'smoke',grenade:'gren',rope:'smoke',scanner:'smoke',suppressor:'smoke'})[id]|| (CONSUMABLES.some(x=>x.id===id)?id:'med');}
function campaignOffer(id){const m=WORLD.missions.find(x=>x.id===id);if(!m)throw Error('Миссия не найдена');return {description:m.nodes[0].text,stages:m.nodes.length,reward:RANKS[m.rank].reward*[1,2,3,4,6][m.rank],missionId:id,title:m.title,rank:m.rank,scene:m.scene,type:'operation',dc:[8,12,13,14,15][m.rank],minis:0,final:true,elite:false};}
function checkLicense(s,rank,squad){if(s.career&&!s.testing){if(squad.some(i=>careerInfo(s.party[i]).i<Math.min(rank,2)))throw Error('Ранг задания недоступен вашему рейтингу');return;}if(rank>=2&&squad.some(i=>!['B','A','S'].includes(s.party[i].license)))throw Error('Каждому участнику нужна лицензия Спектра B');}
function issueLicense(s,idx){if(s.career){syncCareer(s.party[idx]);return s;}if(s.quest||s.weekPhase==='preparation')throw Error('Регистрация на базе');const h=s.party[idx];if(!h||(h.rating||0)<1000)throw Error('Лицензия B: требуется 1000 рейтинга официальных боёв');h.license='B';return s;}
function testParty(s,rank){if((s.tournaments||[]).some(t=>['registration','active'].includes(t.status)))throw Error('Сначала завершите турниры');if(s.quest||s.registration||s.weekPhase==='preparation')throw Error('Сначала завершите операцию');if(!Number.isInteger(rank)||rank<1||rank>4)throw Error('Неверный ранг');if(!s.testBackup)s.testBackup=JSON.stringify(s);s.testing=true;s.party.forEach(h=>{h.license='B';h.xp=[0,100,300,600,1000][rank];if(s.career){h.rating=CAREER_LEVELS[rank].rating;h.strength=CAREER_LEVELS[rank].cap;syncCareer(h);}h.coins=5000;h.weapon=genGear(()=>.4,'weapon',rank-1,h.weapon.type);h.jacket=genGear(()=>.4,'jacket',rank-1);h.capacity=6;h.pack=CONSUMABLES.slice(0,h.capacity).map(c=>c.id);h.storage=CONSUMABLES.map(c=>c.id);resetFighter(h);h.actions=actionLimit(s,h);});return s;}
function generateCargo(rng){const enemies=[['наёмники команды-конкурента','counter','На рукавах новые спонсорские нашивки. Они стараются не попадать в камеры.'],['пара Спектров-перехватчиков','tempo','Над перилами бегут искры чужой Ци; один из них отбивает нетерпеливый ритм.'],['бывшие бойцы подпольной арены','shell','Старший раскладывает перед собой светящиеся щиты, закрывая проезд.'],['мобильная охрана конкурентов','mark','Их дрон подсвечивает фургон. Водитель уже приготовил пустую грузовую платформу.']];const e=pick(rng,enemies),payload=pick(rng,['крипта','взрывчатка','артефакт','прототип кондуктора','турнирные призы']);return {payload,caseDetail:({'крипта':'Кейсы неожиданно тяжёлые, а запоры совершенно одинаковые.','взрывчатка':'На боковой панели одного кейса мерцает жёлтый индикатор. Координатор проверяет его и кивает.','артефакт':'Из-под ручки на мгновение проступает мягкий свет. Координатор накрывает кейс чехлом.','прототип кондуктора':'При погрузке из одного кейса доносится короткий ровный гул.','турнирные призы':'Под пломбой виден краешек дорогой упаковочной ленты. Остальное закрыто чехлом.'})[payload],enemy:e[0],mechanic:e[1],enemyLine:e[2],client:pick(rng,['Дан Керн','Алекс Вейл','Рен Ло','Морган Лин']),traitor:pick(rng,['Тео Савин','Леон Кросс','Марк Юн','Райан Восс']),held:true,bonus:0};}
function storyNode(s){const q=s.quest,m=WORLD.missions.find(m=>m.id===q?.missionId),base=(q?.storyNodes||m?.nodes)?.[q?.storyIndex];if(!base)return null;const n={...base};if(q.cargo){const c=q.cargo;for(const key of ['text','good','bad','win','loss'])if(n[key])n[key]=n[key].replace(/\{(client|traitor|enemy|enemyLine|caseDetail)\}/g,(_,k)=>c[k]);if(n.cargoEncounter){n.enemy=c.enemy;n.mechanic=c.mechanic;}
if(!c.held&&q.storyIndex===2){n.text='Вы приезжаете к посту связи без кейсов. '+c.client+' уже получил обвинение в срыве поставки. Его автор — '+c.traitor+'. На дисплее поста сохранилось время последнего звонка. До выезда фургона оставалось две минуты.';n.good='Время вызова и накладная подтверждают ваш рассказ. Координатор направляет отчёт в Бюро. ';n.bad='Не все детали удалось восстановить. Координатор просит передать объяснение лично. ';n.approaches=['Убедительно изложить события','Сопоставить время звонков и накладную','Добраться до резервной линии связи'];}
if(!c.held&&n.final){n.text='Вы прибываете на терминал без груза. Получатель выслушивает рассказ о подставе. Контракт закрывают частично: оплатят проделанный путь, но не доставку. «И что теперь будет с координатором?» — спрашивает дежурный.';n.bonusCheck=false;n.dc={social:12,wits:11,agility:13};n.approaches=['Защитить координатора перед получателем','Составить последовательный отчёт','Доставить копию отчёта на пост Бюро'];n.good='Получатель принимает отчёт: координатора не объявят виновным без разбирательства. Частичная оплата перечислена; кейсы остались у конкурентов.';n.bad='Объяснение занесено в протокол, решение отложено. Частичная оплата пути сохраняется. Кейсы остались у конкурентов.';}}
return n;}
function storyDC(s,skill){const q=s.quest,n=storyNode(s);if(!n||(!ROLE_SKILLS[skill]&&skill!=='custom'))throw Error('Нет проверки');if(skill==='custom')return Math.max(...Object.keys(ROLE_SKILLS).map(k=>storyDC(s,k)));if(n.dc)return typeof n.dc==='number'?n.dc:n.dc[skill];if(q.storyNodes)return q.dc||12;const base=n.final?15:n.kind==='choice'&&n.enemy?16:q.storyIndex===0?9:12;return Math.min(20,base+Math.max(0,q.rank-1));}
function storyEnter(s){const q=s.quest,n=storyNode(s);if(!n)return storyComplete(s);q.stage=n.kind==='choice'?'storyChoice':'storyCheck';q.check=null;q.turn='none';q.result='';return s;}
function storyCheck(s,idx,skill,value,rng=Math.random){const q=s.quest;if(!q||!['storyCheck','storyChoice'].includes(q.stage)||q.check)throw Error('Одна проверка на проблему');if(!q.squad.includes(idx)||s.party[idx].hp<=0)throw Error('Выберите живого участника миссии');if(!ROLE_SKILLS[skill]&&skill!=='custom')throw Error('Выберите подход');const n=storyNode(s);if(n.mandatory)throw Error('Здесь обязательный бой');const roll=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(roll)||roll<1||roll>20)throw Error('d20: целое число от 1 до 20');const bonus=0;q.nextCheck=0;const dc=storyDC(s,skill),ok=roll===20||roll!==1&&roll+bonus>=dc;q.check={hero:idx,skill,roll,bonus,dc,ok};q.storyScore+=(ok?1:0);q.nextCheck=0;q.result=(ok?(n.goodBySkill?.[skill]||n.good||'Путь открыт. Отряд продолжает задачу.'):(n.bad||'Обход съедает драгоценные минуты.'));if(n.inside){q.partial=true;q.result='Последняя машина уходит с людьми. В зеркале заднего вида ещё долго виднеется свет на объекте.';}if(n.final&&!ok&&!n.bonusCheck)q.partial=true;if(q.cargo&&n.bonusCheck)q.cargo.bonus=ok?.10:0;const actionText=skill==='custom'?'пробует собственный план':(n.approaches?.[Object.keys(ROLE_SKILLS).indexOf(skill)]||'ищет решение');q.result=s.party[idx].name+' — '+actionText+'. '+q.result;q.storyLog.push({index:q.storyIndex,...q.check,result:q.result});q.stage='storyResult';q.afterStory=!ok&&(n.cargoEncounter||skill==='custom'&&n.enemy)?'battle':'next';return s;}
function narrateFight(s){const q=s.quest,n=storyNode(s);if(!q||!['storyChoice','storyCheck'].includes(q.stage)||!n?.enemy)throw Error('Бой сейчас недоступен');q.check=null;q.stage='storyResult';q.afterStory='battle';q.result=''+(n.cargoEncounter?'Кейсы остаются у вас. Вы закрываете фургон и занимаете позиции перед перехватчиками.':'Достаточно одного взгляда. Вы расходитесь, оставляя друг другу место для удара.');return s;}
function storyChoice(s,key,idx=s.active,skill='social',value=null,rng=Math.random){const q=s.quest,n=storyNode(s);if(q?.stage!=='storyChoice'||!n)throw Error('Решение недоступно');if(key==='surrenderCargo'){if(!n.cargoEncounter||!q.cargo.held)throw Error('Передача недоступна');q.cargo.held=false;q.partial=true;q.nextCheck=0;q.result='Вы отдаёте кейсы. Перехватчики освобождают дорогу: «Ваш диспетчер получит свою долю». На Часах мигает вызов заказчика.';q.storyLog.push({index:q.storyIndex,choice:key,result:q.result});q.stage='storyResult';q.afterStory='next';return s;}if(key==='talk')return storyCheck(s,idx,skill,value,rng);if(key==='fight'){if(!n.enemy)throw Error('В этой сцене нет боя');return storyBattle(s,n,rng);}if(key==='cole'){if(!n.arbiter&&!n.camp)throw Error('Связь с Коулом здесь не решает задачу');q.result='Коул принимает обращение: «Ничего больше не подписывайте». Он добивается безопасного выхода, но контракт завершён лишь частично.';q.partial=true;q.afterStory='next';q.stage='storyResult';return s;}throw Error('Неизвестный выбор');}
function storyAdvance(s){const q=s.quest;if(q.stage==='intro')return storyEnter(s);if(q.stage==='storyResult'){if(q.afterStory==='battle'){q.check=null;return storyBattle(s,storyNode(s));}if(q.afterStory==='settlement')return offerSettlement(s);if(q.afterStory==='complete')return storyComplete(s);q.storyIndex++;return storyEnter(s);}return false;}
function rosterEnemy(s,n,rng){if(n.arbiter||n.camp&&s.quest.campArbiter)return WORLD.arbiters.find(x=>x.region===s.region&&x.role==='Рыцарь');if(n.renegade){const pool=WORLD.renegades.filter(x=>x.region===s.region&&(!n.final||x.role==='Капитан'));const available=pool.filter(x=>s.npcState?.[x.id]?.state!=='detained');return available.length?pick(rng,available):null;}return null;}
function partyDamageScale(size){return [1,1,.85,.80,.85,.9,.9][size]??1;}
function storyBattle(s,n,rng=Math.random){const q=s.quest;let npc=rosterEnemy(s,n,rng);q.storyBattle={safe:!!n.safe,final:!!n.final,win:n.win,loss:n.loss,witness:!!n.witness,inside:!!n.inside};beginBattle(s,!!n.final,true);q.enemy.npc=npc||null;q.enemy.faction=npc?.faction||'';q.enemy.name=npc?.name||(n.enemy==='generated'?'R · '+q.generatedName+' «Хозяин корпуса»':n.enemy);q.enemy.mechanic=npc?.mechanic||n.mechanic||(['shell','mark','tempo','counter'][q.storyIndex%4]);q.enemy.armor=8+q.rank*3;q.enemy.maxHp=q.enemy.hp=Math.round([200,540,1100,1800,2000][q.rank]*(q.squad.length/3)*(q.rank===4&&q.squad.length===3?.85:1)*(n.final?1.2:1));q.enemy.damage=[20,40,65,88,85][q.rank]*(n.final?1.1:1)*(1+(q.squad.length-3)*(q.rank===4?.18:.10))*Math.min(1,q.squad.length/3);q.enemy.damage*=partyDamageScale(q.squad.length);q.enemy.objects=0;q.enemy.stacks=0;q.enemy.intent='';q.enemy.sprite=5;q.enemy.class=npc?.class||(['D','C','B','A','A'][q.rank]);q.enemy.baseArmor=q.enemy.armor;if(q.preSmoke!=null){q.enemy.smoke=3;s.party[q.preSmoke].effects.smoke=3;delete q.preSmoke;}
if(q.intervention&&q.rank>=2&&!n.final&&!q.helpShown){q.helpShown=true;const arb=WORLD.arbiters.find(x=>x.region===s.region&&x.role==='Рыцарь');log(q,arb.name+' уводит элитного противника: «Этот — мой. С остальными справитесь?»');q.enemy.hp=Math.round(q.enemy.hp*.9);}
if(n.final&&!npc&&!n.safe&&q.rank>=2)missionOpponent(s,rng);
if(npc?.strength!=null)q.enemy.strength=npc.strength;if(npc)log(q,'«'+npc.quote+'»');if(!q.seven)enemyIntent(s);return startEncounter(s,rng);}
function enemyIntent(s){const e=s.quest.enemy;const phase=s.quest.round%3;e.intent=({shell:phase===1?'Укрепление: защита повышена; следующий ответ — тяжёлый удар.':'Защита раскрыта: готовит тяжёлый удар.',absorb:phase===1?'Сфера поглощает часть ударов; разрядка следующим ответом.':'Сфера разряжается; затем окно для атаки.',dodge:'Уклонится от первого попадания; серия ударов пробивает уклонение.',counter:'Готовит контратаку на '+(s.quest.round%2?'обычную атаку':s.party[s.active].impulseName)+'.',nodes:'Устанавливает опоры: каждую можно разрушить отдельным действием.',tempo:'Темп растёт; перед каждым четвёртым ответом защититесь.',drain:'Отбирает Ци через проводящую метку. Разрушьте узел.',seal:'Нарушает контроль способности на два ответа; обычная атака и «'+s.party[s.active].impulseName+'» доступны.',mark:'Отмечает уязвимость выбранного героя.',frost:'Готовит ледяное ограничение движений.',pierce:'Следующий удар частично обходит защиту.',charge:'Подготовлен усиленный удар; используйте защиту.',regen:'Жизнеобеспечение восстановит HP, пока остаются узлы.',first:'Следующий первый удар силён. Защититесь заранее.',adapt:'Повторение одного типа атак усиливает его защиту.',cycle:phase===1?'Защитное построение.':phase===2?'Наступательное построение.':'Перестроение — окно для атаки.'})[e.mechanic]||'Готовит обычную атаку';e.dodged=false;e.absorbed=e.absorbed||0;e.counterType=s.quest.round%2?'attack':'qi';e.armor=e.baseArmor+(['shell','cycle'].includes(e.mechanic)&&phase===1?12:0);if(['nodes','drain','regen'].includes(e.mechanic)&&e.objects<2&&(s.quest.squad.length>=3||s.quest.round%3===1))e.objects++;}
function enemyObjects(s){return s.quest?.enemy?.objects||0;}
function attackObject(s,rng=Math.random){const q=s.quest,h=s.party[s.active];if(q?.stage!=='battle'||q.turn!=='party'||!q.squad.includes(s.active)||h.hp<=0||q.acted.includes(s.active)||!q.enemy.objects)throw Error('Опора недоступна');if(h.stun)return action(s,'attack',rng);q.penalty=null;q.enemy.objects--;h.qi=Math.min(100,h.qi+12);log(q,h.name+' разрушает опорный узел.');finishAction(s);return s;}
function enemyReaction(s,a,d){const q=s.quest,e=q.enemy,h=s.party[s.active];if(d<=0)return;const phase=q.round%3;if(e.mechanic==='dodge'&&!e.dodged&&!h.effects.ins){const returned=Math.round(d*(a==='attack'&&h.stance==='rage'?.2:.65));e.hp=Math.min(e.maxHp,e.hp+returned);e.dodged=true;log(q,'Уклонение уменьшает первый удар на '+returned+'.');}if(e.mechanic==='absorb'&&phase===1){const absorbed=Math.round(d*.35);e.hp=Math.min(e.maxHp,e.hp+absorbed);e.absorbed+=absorbed;}if(!e.stun&&!e.lock&&e.mechanic==='counter'&&a===e.counterType){dealToHero(h,guardReduce(h,Math.round(e.damage*.35)),()=>.99,log.bind(null,q),e.name);log(q,'Сработала объявленная контратака.');}if(e.mechanic==='adapt'){if(e.lastAction===a)e.armor=Math.min(e.baseArmor+20,e.armor+4);else e.armor=e.baseArmor;e.lastAction=a;}}
function enemyBefore(s){const q=s.quest,e=q.enemy;if(!alive(s).length)return;const h=alive(s)[(q.round-1)%alive(s).length];e.damageBase=e.damageBase||e.damage;e.damage=e.damageBase;const phase=q.round%3;
if(e.mechanic==='shell'&&phase!==1)e.damage*=1.25;if(e.mechanic==='cycle'&&phase===2)e.damage*=1.25;
if(e.mechanic==='tempo')e.damage*=q.round%4===0?1.45:1+Math.min(.2,q.round*.03);
if(e.mechanic==='first')e.damage*=q.round===1?1.4:1;
if(e.mechanic==='charge'&&phase===0)e.damage*=1.3;
if(e.mechanic==='absorb'&&phase!==1&&e.absorbed){e.damage+=Math.min(e.damageBase,e.absorbed*.3);e.absorbed=0;}
if(e.mechanic==='nodes')e.damage*=1+e.objects*.12;
if(e.mechanic==='regen'&&e.objects){const heal=Math.round(e.maxHp*.025*e.objects);e.hp=Math.min(e.maxHp,e.hp+heal);log(q,'Жизнеобеспечение: +'+heal+' HP.');}
if(!e.seal&&!e.lock){if(e.mechanic==='drain'&&e.objects){const d=Math.min(h.qi,8*e.objects);h.qi-=d;e.qi=Math.min(100,e.qi+d);log(q,'Проводящая метка забирает '+d+' Ци у '+h.name+'.');}if(e.mechanic==='seal'&&phase===1)h.effects.seal=2;if(e.mechanic==='mark'&&phase===1)h.effects.vulnerable=3;if(e.mechanic==='frost'&&phase===0&&e.qi<60)e.frostTarget=s.party.indexOf(h);}
}
function storyBattleEnd(s,victory,rng=Math.random){const q=s.quest;if(q?.stage!=='battle'||!q.missionId)return false;clearMissionEffects(s);squadParty(s).forEach(clearBonus);const n=storyNode(s),e=q.enemy,b=q.storyBattle||{};if(n.cargoEncounter){q.cargo.held=!!victory;if(!victory)q.partial=true;}q.turn='none';q.stage='storyResult';q.afterStory='next';q.nextCheck=0;q.result=victory?(b.win||'Противник отступает. Путь открыт.'):(b.loss||'Отряд отступает по запасному пути. История продолжается с осложнением.');if(victory){q.storyScore++;squadParty(s).forEach(h=>{h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.18));h.stun=0;});q.result+=' После столкновения отряд перевёл дух: +18% HP.';}else q.partial=!!b.final||q.partial;
if(!victory){squadParty(s).forEach(h=>{h.hp=Math.max(h.hp,Math.round(stats(h).hp*.3));h.stun=0;});}
if(e.npc){s.npcState=s.npcState||{};s.npcState[e.npc.id]={state:victory?(b.witness?'detained':'retreated'):'active',week:s.week};}
if(victory&&b.witness&&e.npc?.status==='R'&&e.npc.bounty){pay(s,Math.floor(e.npc.bounty/q.squad.length),0);q.result+=' Награда за подтверждённое задержание: '+e.npc.bounty+' крипты на отряд.';}
if(e.faction==='Арбитры'){if(victory){q.afterStory='settlement';q.result='Арбитр признаёт поражение. Появляется другой представитель Бюро: «Победа состоялась. Решим, кому полезно о ней знать». ';}else{q.partial=true;q.afterStory='complete';q.result='После завершения боя Арбитр применяет перчатку. Вы просыпаетесь в своей постели, не помня завершения задания. Вещи сохранены.';if(q.escalation)squadParty(s).forEach(h=>{h.fame=Math.round(h.fame*.9);h.sanction={until:(s.week||1)+5,tournament:.8};});}}
q.storyLog.push({index:q.storyIndex,battle:e.name,victory,result:q.result});return s;}
function offerSettlement(s){s.quest.stage='settlement';return s;}
function settlement(s,key,rng=Math.random){const q=s.quest;if(q?.stage!=='settlement')throw Error('Переговоры недоступны');if(key==='fight'){if(!q.escalationOffered||q.escalation>=2)throw Error('Ответный бой недоступен');q.escalationOffered=false;q.publicized=false;q.escalation=(q.escalation||0)+1;const role=q.escalation===1?'Капитан':'Магистр';const npc=WORLD.arbiters.find(x=>x.region===s.region&&x.role===role);storyBattle(s,{enemy:npc.name,enemyId:null,final:true,safe:true,win:'Старший Арбитр признаёт победу.',loss:'Вы проиграли ответное столкновение.'},rng);q.enemy.npc=npc;q.enemy.name=npc.name;q.enemy.faction='Арбитры';q.enemy.mechanic=npc.mechanic;q.enemy.maxHp=q.enemy.hp=Math.round(q.enemy.maxHp*(role==='Магистр'?1.5:1.2));enemyIntent(s);return s;}
if(q.publicized&&key!=='accept')throw Error('Победа уже опубликована');if(!['accept','publish','persuade'].includes(key))throw Error('Неизвестный ответ');if(key==='accept'){squadParty(s).forEach(h=>h.fameBuff={until:(s.week||1)+5,mul:1.05});q.result='Договор заключён: +5% к получаемой медийности на 5 недель.';}else{const pct=key==='persuade'?.1:q.enemy.npc?.role==='Магистр'?.7:q.enemy.npc?.role==='Капитан'?.5:.2;const amount=Math.max(1,Math.round(RANKS[q.rank].fame*(1+pct)));squadParty(s).forEach(h=>h.fame+=amount);q.result=key==='persuade'?'Согласованы условия без огласки. Бонус к награде медийности +10%.':'Победа опубликована в газете. Медийность начислена.';if(key==='publish'){q.publicized=true;addNews(s,'Отряд победил '+q.enemy.name,'Публичная победа над Арбитром.', 'interview');if((q.escalation||0)<2&&rng()<(q.escalation?.05:.15)){q.stage='settlement';q.result+=' Представитель Бюро требует ответной встречи. Можно заключить соглашение или принять бой.';q.escalationOffered=true;return s;}}}q.stage='storyResult';q.afterStory='complete';return s;}
function storyComplete(s){const q=s.quest;if(q.rewarded)return false;q.rewarded=true;q.stage='complete';q.turn='none';const factor=q.partial?.65:1+(q.cargo?.bonus||0);pay(s,Math.round(CONTRACT_PAY[q.rank]*factor),20+q.rank*15,Math.round(RANKS[q.rank].fame*factor));dropLoot(s,Math.random);s.stones++;q.result=(q.result?q.result+' ':'')+(q.partial?'Миссия выполнена частично.':'Миссия выполнена.');missionStone(s);if(q.rank===4){s.worldShift=(s.worldShift||0)+1;s.worldBalance.bureau++;}addNews(s,q.title,q.partial?'Отряд завершил контракт с осложнениями.':'Отряд успешно выполнил контракт.','interview');return s;}
function addNews(s,title,text,event=null){s.news=s.news||[];s.news.unshift({id:'news-'+(s.newsSeq=(s.newsSeq||0)+1),week:s.week||1,title,text,event,claimed:false});s.news=s.news.slice(0,40);}
function weeklyNews(s,rng=Math.random){if(s.newsWeek===s.week)return;s.newsWeek=s.week;const arb=pick(rng,WORLD.arbiters.filter(x=>x.region===s.region)),ren=pick(rng,WORLD.renegades.filter(x=>x.region===s.region));const candidates=[['Бюро приглашает на открытый мастер-класс',arb.name+' проведёт тренировку.','training'],['Команда ищет охрану поставки','После переноса турнирной площадки требуется доставка оборудования.','delivery'],['Назначен юридический матч','Трибунал передал спор двух команд на арену. Открыта регистрация в отборочный спарринг.','spar'],['Региональный кубок: результаты','Победитель — «Северный свет», финалист — «Новый горизонт». Результат внесён в выпуск; доступно интервью.','interview']];const item=pick(rng,candidates);addNews(s,...item);if(rng()<.3){s.npcState=s.npcState||{};const prev=s.npcState[ren.id];if(prev?.state==='detained'){s.npcState[ren.id]={state:'active',week:s.week};addNews(s,ren.name+' сбежал из-под стражи','Бюро расследует обстоятельства побега.','delivery');}else{s.npcState[ren.id]={state:'detained',week:s.week};addNews(s,arb.name+' задержал '+ren.name,'Задержанный направлен на разбирательство.','interview');}}}
function newsAction(s,id,rng=Math.random){if(s.quest||s.weekPhase==='preparation')throw Error('Сначала завершите миссию');const n=(s.news||[]).find(x=>x.id===id);if(!n||!n.event||n.claimed)throw Error('Возможность уже использована');if(n.event==='spar'){tournament(s,true);n.claimed=true;return s;}const h=s.party[s.active];if(h.actions<1)throw Error('Нужно действие недели');h.actions--;n.claimed=true;if(n.event==='training')h.xp+=15;else if(n.event==='delivery')h.coins+=35;else h.fame+=5;return s;}

/* Weekly individual tournaments: independent of the legacy leagues. */

const CAREER_LEVELS=[{id:'D',rating:0,cap:20,count:6000},{id:'C',rating:300,cap:40,count:3000},{id:'B',rating:1000,cap:70,count:1200},{id:'A',rating:1800,cap:89,count:250},{id:'S',rating:2600,cap:100,count:0}];
function careerRank(h){if(h.sevenRank||h.faction==='7 смертных грехов')return 'S+';const r=Math.max(0,Number(h.rating)||0);if(r>=2600&&h.strength!=null&&h.strength<70)return 'A';return [...CAREER_LEVELS].reverse().find(x=>r>=x.rating).id;}
const MISSION_RATING=[10,20,35,50,75];
const STRENGTH_STATUSES=[{id:'novice',name:'Новичок',min:0,next:20},{id:'fighter',name:'Боец',min:20,next:40},{id:'veteran',name:'Ветеран',min:40,next:70},{id:'professional',name:'Профессионал',min:70,next:100}];
const DAILY_STRENGTH_CAP=20,TOURNAMENT_STRENGTH_CAP=70,MAX_STRENGTH=100;
function coachPrice(h){
 const level=strengthInfo(h).statusIndex;
 return level===0?200:level===1?500:0;
}
function coach(s){
 const h=baseHero(s),fee=coachPrice(h);
 if(!s.career||s.induction||s.weekPhase!=='actions'||s.view!=='board'||h.weekDone||h.actions<1)throw Error('Для занятия нужно 1 действие в Бюро');
 if(!fee)throw Error('Тренер работает с новичками и бойцами');
 if(h.coins<fee)throw Error('Не хватает крипты');
 h.coins-=fee;h.actions--;h.strength=strengthInfo(h).strength+1;
 syncCareer(h);
 return fee;
}
function strengthInfo(h){const strength=Math.max(0,Math.min(MAX_STRENGTH,Number(h.strength)||0));const index=strength>=70?3:strength>=40?2:strength>=20?1:0,status=STRENGTH_STATUSES[index];return {strength,status:status.name,statusId:status.id,statusIndex:index,cap:status.next,nextStatus:STRENGTH_STATUSES[index+1]?.name??null,tournamentCap:TOURNAMENT_STRENGTH_CAP,dailyCap:DAILY_STRENGTH_CAP};}
function careerInfo(h){const rank=careerRank(h),i=CAREER_LEVELS.findIndex(x=>x.id===rank);return {rank,i,...strengthInfo(h),next:CAREER_LEVELS[i+1]?.rating??null};}
function syncCareer(h){h.rating=Math.max(0,Math.round(h.rating||0));h.license=careerRank(h);}
function enableCareer(s,legacy=false){if(s.career||legacy&&(s.quest||s.registration||s.weekPhase!=='actions'||(s.tournaments||[]).some(t=>['registration','active'].includes(t.status))))return s;s.career=true;s.ladderRatings={};s.party.forEach(h=>{if(legacy){const prior=CAREER_LEVELS.find(x=>x.id===h.license);h.rating=Math.max(h.rating||0,prior?.rating||0);}h.strength=Math.min(100,Math.max(0,Math.floor((h.xp||0)/60)*5));syncCareer(h);});return s;}
function growStrength(h,source,missionRank=-1){if(h.strength==null)return 0;const c=strengthInfo(h);let cap=0,amount=0;if(source==='local'){cap=DAILY_STRENGTH_CAP;amount=3;}else if(['rookie','semi','regional'].includes(source)){cap=TOURNAMENT_STRENGTH_CAP;amount={rookie:5,semi:6,regional:7}[source];}else if(source==='mission'&&Number.isInteger(missionRank)&&missionRank>=0&&missionRank<=4){const min=c.statusIndex<2?0:c.statusIndex===2?2:3;if(missionRank<min)return 0;cap=MAX_STRENGTH;amount=2+missionRank;}const gain=Math.max(0,Math.min(amount,cap-h.strength));h.strength+=gain;syncCareer(h);return gain;}
function ratingChange(h,delta){h.rating=Math.max(0,(h.rating||0)+delta);if(h.strength!=null)syncCareer(h);}
// Stable handles independent of combat RNG, weekly standings and display order.
const signatureNames='Aozora Crosswind Nighthawk Yukari Renji Vesper Riptide Hikari Kestrel Skylark Axiom Bramble Silhouette Kaede Ravel Saffron Seiren Wayfarer Halcyon StrayDog Shinkai Irbis Driftwood Umbra Murasame NightJar Aster Kairo Nox Vega Riven Echo Orion Nova ErroR404 Sh1ft F4ble V0id K1ra R3play S1lent S0ma Yoru Flint kaze Rook Moth Static Zima zenith Mako drift Nyx blurr Axle Loki Nori Solace cobalt Misfit Kuro hush Wisp Onyx Mistral Finch Hex Moonlit Kirin Atlas Kite Mellow Flux Mirage koi Vandal Viper Zephyr rune Sensei Lucky Frost ghosted Omen Lumen Tsuki glitch Sable Yuki Cinder Knox Apex Mars Vortex Shiro Blitz Cherry Bite Jinx Sora Crimson Aria Tempo Zed Cross Slice Shard Mosaic Raven Shade Karma Sonic Phantom Raze Lark ember Sage Havoc Fennec Lynx Zero PhantomX LoFi Warden Orbit Wraith Glint Haru Nami Reverb Pixel Aki Riot Dusk Akira Jett Wolfie quartz Chroma Dawn Fable Voss Noir Pulse Arcane RisK Sly Rush Vex Aether Sumi Ravenous Mint FinchX Tundra Blaze Crane Vanta Riko Rin Milo Enzo Koda Selene Vale Mio Tosh Neon RookiE Nika Suki Zeno Redline Snowfall LowKey NoSleep SideQuest Afterglow LastCall NightOwl BlindSpot SlowMo Daydream Outcast Offline NoSignal Backbeat Deadpan Wildcard D3lta H4ze v0lt Gl1tch K4i P1xel K1te M1nt F0x Tr1ck Re1gn N1ght r3mix Z3ro V1be'.split(' ');
let handlePool;
function handles(){
 if(handlePool)return handlePool;
 const seen=new Set(),pool=[];
 function add(n){const k=n.toLowerCase();if(!seen.has(k)){seen.add(k);pool.push(n);}}
 signatureNames.forEach(add);
 const roots='Ash Blue Red Wild Cold Iron Night Moon Sun Sky Rain Snow Storm Frost Fire Wind Silver Gold Black White Grey Pink Amber Jade Dark Neon Star Void Glass Sea Ice Crimson Soft Slow Lone Quiet Silent Lost Last First Deep High Low Little Mad Lucky Lazy Brave Fast Old New Young Hidden Broken Pale Hollow Burning Velvet Cosmic Solar Lunar Autumn Winter Summer Spring Paper Shadow Midnight Electric Turbo Urban Retro Chrome Violet Scarlet Toxic Atomic Digital Royal Rogue Mystic Ghost Nova Ultra Hyper Indigo Echo Cloud Acid Zero Liquid Steel Ruby Velvet Dust Polar Shy Bright Sweet Savage Sharp Noble Feral Soft Rust Sunny Misty Secret'.split(' ');
 const ends='Fox Wolf Crow Lynx Cat Bear Owl Hawk Raven Wisp Lion Tiger Panda Rabbit Otter Shark Fish Bat Swan Bird Snake Kite Fang Claw Wing Fin Tail Eye Heart Soul Kid Boy Girl Hero Ace King Queen Knight Prince Ghost Saint Angel Devil Demon Spirit Foxhound Walker Runner Rider Hunter Keeper Dancer Maker Pilot Player Dreamer Punk Ninja Pirate Mage Monk Samurai Nomad Poet Scout Rebel Rose Bloom Thorn Leaf Rock Stone Sky Light Flame Rain Dust Smoke Water Wave Mist Snow Moon Sun Star Ray Dawn Dusk Night Dream Wish Hope Song Sound Beat Bass Note Noise Echo Rush Drift Flow Spark Crash Shift Rise Fall Flash Shade Signal Code Loop Byte Pixel Glitch Mode Tape Radio Jazz Blade'.split(' ');
 let seed=93171;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 function style(n){
  const k=rand(16);
  if(k===0)n=n.replace(/(?<=.)([aeio])(?=.)/i,c=>({a:4,e:3,i:1,o:0})[c.toLowerCase()]);
  return k<4?n.toLowerCase():k===4?n.toUpperCase():k===5?n[0].toLowerCase()+n.slice(1):n;
 }
 for(const a of roots)for(const b of ends)if(a!==b&&a.length+b.length<=11)add(style(a+b));
 for(const a of 'Ak Ar Az Ay Ba Bel Ca Cel Da De El Em En Ev Fa Fi Ga Ha Hi I Ka Ke Ki Ko Ku La Le Li Lu Ma Me Mi Mo Na Ne Ni No Or Ra Re Ri Ro Ru Sa Se Shi So Ta Te To Va Ve Vi Xe Ya Yo Za Ze'.split(' '))
  for(const b of 'ra rin ron ris ren ryx ro ru rae rion ria rio ryn to ki ko mi no na shi ya yo ka ke su sei zen zuki jin jiro chi rei en ion on an is os us ix ex vin vox vyn lyn len lin lux lo lan las min mon mir xel den dan tin tai tan sor son sen sha sai wan yan yne lio'.split(' '))
   if(!/[aeiou]{3}|(.)\1\1/i.test(a+b))add(style(a+b));
 for(let i=pool.length-1;i>0;i--){const j=rand(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
 handlePool=pool;return pool;
}
function worldHandles(s){
 const reserved=new Set(s.party.map(h=>h.name.toLowerCase())),pool=handles();
 return pool.filter(n=>!reserved.has(n.toLowerCase()));
}
function nameEntrants(s,t){
 const reserved=new Set(s.party.map(h=>h.name.toLowerCase())),pool=handles();
 let seed=17;for(const c of t.id+'|'+t.kind+'|'+t.startWeek+'|'+s.region)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 let i=seed%pool.length,j=seed%signatureNames.length;
 for(const p of t.participants){
  if(p.human!=null||!p.fighter||p.worldId)continue;
  let name;
  do{name=p.seed%3===0?signatureNames[(j++)%signatureNames.length]:pool[(i++)%pool.length];}while(reserved.has(name.toLowerCase()));
  reserved.add(name.toLowerCase());p.name=p.fighter.name=name;
 }
}
function refreshHandles(s){
 let world;
 for(const t of s.tournaments){
  if(t.status!=='active'||!t.participants?.some(p=>p.human==null&&p.fighter&&/ [0-9]+$/.test(p.name)))continue;
  if(t.kind==='local'||t.kind==='ladder'){
   world??=new Map(ladderRoster(s).map(x=>[x.id,x.name]));
   for(const p of t.participants)if(p.human==null&&p.fighter&&world.has(p.worldId))p.name=p.fighter.name=world.get(p.worldId);
  }else nameEntrants(s,t);
  const q=s.quest;if(q?.tournamentId!==t.id)continue;
  for(const [i,e] of (q.entrants||[]).entries()){
   const p=t.participants.find(x=>x.id===e.id);if(!p||p.human!=null)continue;
   for(const f of [e,e.fighter,q.duel?.[i],q.templates?.[i],i===1-q.side?q.enemy:null])if(f)f.name=p.name;
  }
 }
}
function proRows(pros){
 return pros.map((p,i)=>({...p,id:'pro-'+i,rank:'S',tiers:[3],rating:Math.max(2600,p.rating||2600),strength:Math.max(90,p.strength||90)}));
}
function rankedNPC(n){
 const num=Number(n.id.replace(/[^0-9]/g,''))||0,offset=(num*37+13)%79;
 if(n.id.startsWith('arb')&&['Рыцарь','Капитан'].includes(n.role)){
  const knight=n.role==='Рыцарь',rank=knight?'B':'A',rating=knight?1751+(num*17+5)%49:1901+(num*23+4)%99;
  return {...n,rank,class:rank,rating:rating%10?rating:rating+1,strength:knight?69:75};
 }
 const rank=n.class[0],i=CAREER_LEVELS.findIndex(g=>g.id===rank);
 if(rank==='S')return {...n,rank,rating:3231+num*5+num%7,strength:99};
 const hi=CAREER_LEVELS[i],lo=CAREER_LEVELS[i-1]?.cap||0,f=n.class.endsWith('+')?.95:.5;
 return {...n,rank,rating:hi.rating+Math.floor((CAREER_LEVELS[i+1].rating-hi.rating)*f)+offset-39,strength:Math.round(lo+(hi.cap-lo)*f)};
}
function variedRating(n,seed){return n%10?n:n+1+seed%9;}
function ladderRoster(s,pros=globalThis.spectrPros||[]){const rows=[],names=worldHandles(s);CAREER_LEVELS.forEach((g,b)=>{const end=CAREER_LEVELS[b+1]?.rating||3400;for(let i=0;i<g.count;i++){const id='world-'+b+'-'+i,seed=(Math.imul(i+1,2654435761)>>>0),base=g.rating+Math.floor((end-g.rating-1)*(i+1)/g.count),drift=s.week>1?((Math.imul(seed^(s.week||1),1597334677)>>>0)%31)-15:0,rating=Math.max(0,Math.min(2599,s.ladderRatings?.[id]??variedRating(g.rating+1+(base-g.rating+drift+seed%83-41+end-g.rating-1)%(end-g.rating-1),seed)));const j=CAREER_LEVELS.findLastIndex(x=>rating>=x.rating),low=CAREER_LEVELS[j-1]?.cap||0,strength=low+Math.round((CAREER_LEVELS[j].cap-low)*(rating-CAREER_LEVELS[j].rating)/(CAREER_LEVELS[j+1].rating-CAREER_LEVELS[j].rating));rows.push({id,name:names[rows.length],rating,rank:careerRank({rating,strength}),strength,region:REGIONS[(seed>>>16)%REGIONS.length].label,seed});}}); 
 for(const p of proRows(pros))rows.push({...p,rating:Math.min(3199,Math.max(2600,s.ladderRatings?.[p.id]??p.rating))});
 s.party.forEach((h,i)=>rows.push({id:'h'+i,name:h.name,rating:h.rating||0,rank:careerRank(h),strength:h.strength||0,region:s.region,human:i}));return rows.sort((a,b)=>b.rating-a.rating||b.strength-a.strength||a.id.localeCompare(b.id));}
function ladderView(s,rank,page=0){
 const all=ladderRoster(s),own=all.find(x=>x.human===s.active);
 const filter=rank==='world'||CAREER_LEVELS.some(r=>r.id===rank)?rank:own.rank;
 const group=filter==='world'?all:all.filter(x=>x.rank===filter);
 const position=group.indexOf(own)+1,worldPlace=all.indexOf(own)+1;
 const ownPlace=filter===own.rank?position:all.slice(0,worldPlace).filter(x=>x.rank===own.rank).length;
 const rivals=group.filter(x=>x!==own),pages=Math.max(1,Math.ceil(rivals.length/10));
 const current=Math.min(pages-1,Math.max(0,page==='near'?Math.floor((position-1)/10):Math.floor(Number(page)||0)));
 const numbered=(x,i)=>({...x,place:i+1});
 return {filter,ownPlace,worldPlace,total:all.length,rankTotal:group.length,place:position,own,pages,current,
  entries:rivals.slice(current*10,current*10+10).map((x,i)=>{const index=current*10+i;return numbered(x,position&&index>=position-1?index+1:index);}),
  leaders:group.slice(0,10).map(numbered),
  near:position?group.slice(Math.max(0,position-3),position+2).map(x=>numbered(x,group.indexOf(x))):[],
  opponent:ladderOpponent(s,all)};
}
function ladderOpponent(s,all=ladderRoster(s)){const h=s.party[s.active],rank=careerRank(h),pool=all.filter(x=>x.human==null&&!x.special&&x.rank===rank).sort((a,b)=>Math.abs(a.rating-h.rating)-Math.abs(b.rating-h.rating));return pool[(s.ladderGames||0)%Math.min(15,pool.length)]||null;}
// A world rival keeps their look between ladder matches and daily events.
function worldLooks(rows,player){
 const pool=lookIds.filter(id=>id!==player.skin);
 return rows.map(row=>{
  let seed=2166136261;
  for(const c of row.id)seed=Math.imul(seed^c.charCodeAt(0),16777619);
  const preferred=lookIds[(seed>>>0)%lookIds.length];
  const i=pool.indexOf(preferred);
  return pool.splice(i<0?(seed>>>0)%pool.length:i,1)[0];
 });
}
function careerNpc(row,i,rng,look){const h=tournamentNpc('rookie',i,rng,look);h.portrait=catalog.resolve(look,null,(Number(row.id.split("-").pop())||0)+look).portrait;const rank=CAREER_LEVELS.findIndex(x=>x.id===row.rank),tier=rank===0?0:rank===1?1:rank===2?2:3;h.name=row.name;h.botKit=supplied(row);h.proFace=row.proFace;h.rating=row.rating;h.strength=row.strength;h.license=row.rank==="S+"?"S":row.rank;h.weapon=genGear(rng,'weapon',tier,h.weapon.type);h.jacket=genGear(rng,'jacket',tier);resetFighter(h);return h;}
// Battle presentation only: identify the environment without mutating progression.
// GM encounters run on a disposable copy. The campaign never receives sandbox rewards.
// The Seven share the same special moves in the Bureau and GM mode.
const SEVEN=[
 ['abbadon','Аббадон','Чёрный Рыцарь','Из-под механических лат слышен гул приводов. Аббадон поднимает огромный чёрный меч.','Чёрная броня · каждый третий раунд удар тяжелее на 50%',2607,495,65,21],
 ['satori','Сатори','Искусственный Интеллект','В Институте его записали как С.А.Т.О.Р.И. У трёх корпусов одно сознание.','Протокол ноль · три корпуса вступают в бой по очереди',2623,189,69,14],
 ['blackfire','Каин','Чёрный дракон','За чёлкой вспыхивают красные глаза. По кулакам Каина бежит чёрный огонь.','Чёрное пламя · оставляет ожог после удара',2791,610,75,18],
 ['snake','Вайпер Снейк','Магистр Алхимик','Лучший в мире знаток ядов носит два кинжала. На каждом клинке свой яд.','Змеиные клыки · зелёный яд отнимает здоровье, фиолетовый — Цы',2938,675,79,18],
 ['master','Гуэй Соджин','Мастер Тела','Он меняет собственный вес и делает ладони твёрже стали.','Каменная ладонь · чередует усиление защиты и выброс Цы',3076,795,100,20],
 ['duke','Оливер Грейнджер','Стрелок','Сильнейший стрелок в мире. Держит руки в карманах до самого выстрела.','Двойной залп · два выстрела Цы из парных пистолетов',3227,845,108,21],
 ['silence','Оуэн','Отец','Лидер Семёрки встречает гостей с доброй улыбкой. Цы исчезает задолго до рукопожатия.','Поле подавления · отключает Цы у всей партии',3393,880,111,22]
].map(([id,name,alias,bio,ability,rating,hp,damage,armor],i)=>({id,name,alias,bio,ability,rating,hp,damage,armor,
 strength:[90,90,92,94,96,98,100][i],rank:'S+',class:'S+',role:'№'+(7-i),faction:'7 смертных грехов',art:id}));
const bodies=['Электрокопьё','Две катаны','Монитор'];
function sevenEnemy(row,count,phase=0){
 const robot=row.id==='satori',hp=Math.round((row.hp+(robot?phase*10:0))*(1+1.05*(count-1)));
 return {...row,botKit:true,npc:row,art:robot?'satori'+phase:row.id,phase,
  name:robot?row.name+' · '+(phase+1)+'/3':row.name,
  ability:robot?bodies[phase]:row.ability,hp,maxHp:hp,baseArmor:row.armor,
  damage:Math.round((row.damage+phase*3)*(1+(row.id==='master'? .14 : .38)*(count-1))),qi:0,stun:0,stunUsed:0,bleed:0,objects:0};
}
const MISSION_SEVEN_CHANCE=.03;
function missionOpponent(s,rng){
 const q=s.quest,e=q.enemy;
 if(q.rank===4&&rng()<MISSION_SEVEN_CHANCE){
  const row=pick(rng,SEVEN);
  q.seven=row.id;
  q.enemy={...sevenEnemy(row,q.squad.length),final:true};
  if(row.id==='silence')for(const h of squadParty(s)){h.noQi=true;h.qi=0;}
  log(q,row.name+' «'+row.alias+'» · '+q.enemy.ability);
  return;
 }
 // Keep the mission's health and damage scaling. The equipment comes from the same pool as GM fights.
 const id=pick(rng,['cultist','renegade-leader','spectre']);
 const row=gmCast.find(x=>x.id===id),kit={xp:0};
 gmEquip(kit,row,'cast',rng);
 const st=stats(kit);
 Object.assign(e,{name:row.name,art:id,npc:null,faction:id==='cultist'?'Культ':'Ренегаты',
  class:row.ranks.at(-1),mechanic:({cultist:'counter',spectre:'tempo','renegade-leader':'cycle'})[id],
  objects:0,stacks:0,baseArmor:e.baseArmor??e.armor,
  equipment:{weapon:kit.weapon,jacket:kit.jacket},mods:{...affixMods(kit),crit:st.crit,critDamage:st.critDamage}});
}
function clearMissionEffects(s){
 const q=s.quest;
 if(q.kind!=='bureau'||(!q.seven&&!q.enemy?.mods&&!q.foes))return;
 for(const h of squadParty(s)){
  delete h.noQi;delete h.cinder;delete h.gmPoison;
 }
}
function migrateMissionCast(s){
 const q=s.quest;
 for(const key of Object.keys(s.npcState))if(/^inside[0-4]$/.test(key))delete s.npcState[key];
 for(const item of [q,s.registration?.offer,...(s.board||[]),...(s.weeklyMissions?.offers||[])]){
  if(!item?.missionId)continue;
  const mission=WORLD.missions.find(m=>m.id===item.missionId);
  if(mission){item.title=mission.title;item.description=mission.nodes[0].text;}
 }
 if(q?.kind!=='bureau'||q.d)return;
 if(q.storyNodes?.some(n=>n.enemyId?.startsWith('inside')))delete q.storyNodes;
 const e=q.enemy;
 if(!e||e.art||(!e.npc?.id?.startsWith('inside')&&(!e.final||e.npc)))return;
 // Replace a retired opponent once, keeping current HP, initiative and round.
 const oldName=e.name;
 missionOpponent(s,()=>.5);
 q.log=q.log.map(line=>String(line).replaceAll(oldName,q.enemy.name));
 if(q.stage==='battle')enemyIntent(s);
}
function sevenStart(s,row,squad,rng){
 const q=s.quest={kind:'gm',rank:4,squad:[...squad],battleIndex:0,type:'gm',arena:'forest',seven:row.id};
 squadParty(s).forEach(resetFighter);beginBattle(s,false,true);
 q.enemy=sevenEnemy(row,squad.length);
 if(row.id==='silence')for(const h of squadParty(s)){h.noQi=true;h.qi=0;}
 log(q,row.name+' «'+row.alias+'» · '+q.enemy.ability);
 return startEncounter(s,rng);
}
function nextBody(s){
 const q=s.quest,e=q.enemy;
 if(q.seven!=='satori'||e.phase>=2)return false;
 q.enemy=sevenEnemy(e.npc,q.squad.length,e.phase+1);if(e.final)q.enemy.final=true;
 if(q.foes){q.enemy.sevenId=q.seven;q.enemy.strength=e.strength;q.foes[q.foeIndex]=q.enemy;}
 log(q,'Корпус уничтожен. Подключён '+(e.phase+2)+'/3 · '+q.enemy.ability);
 if(q.turn==='party')finishAction(s);
 else if(q.foes)return finishFoeStep(s,Math.random);
 else {q.acted=[];q.turn='party';q.round++;s.active=s.party.indexOf(alive(s)[0]);}
 return true;
}
function sevenHit(q,h,d){
 if(!d)return;
 const e=q.enemy;
 if(q.seven==='blackfire'){h.cinder=12;log(q,'Чёрное пламя · ожог');}
 if(q.seven==='snake'){
  if(q.round%2){h.cinder=18;log(q,'Зелёный яд · отравление');}
  else{h.qi=Math.max(0,h.qi-30);log(q,'Фиолетовый яд · −30 Цы');}
 }
 if(e.art==='satori0')h.qi=Math.max(0,h.qi-10);
}
const gmCast=[
 ['renegade','Ренегат','CB','katana'],['spectre','Ренегат-Спектр','BA','ring'],
 ['hunter','Охотник в белом капюшоне','A','daggers'],['agent','Агент Бюро','CB','ring'],
 ['agent-f','Сотрудница Бюро','CB','ring'],['wolf','Обезумевший волк','DCB','ring'],
 ['bear','Обезумевший медведь','DCB','ring'],['lynx','Обезумевшая рысь','DCB','ring'],
 ['cultist','Культист с катаной','CB','katana'],['cult-spectre','Культист-Спектр','BA','ring'],
 ['cult-leader','Лидер культистов','A','scythe'],['renegade-leader','Лидер ренегатов','A','ring']
].map(([id,name,ranks,type])=>({id,name,ranks,type}));
const gmTiers={
 renegade:[1],cultist:[1],spectre:[1,2],'cult-spectre':[1,2],
 hunter:[3],'cult-leader':[3],'renegade-leader':[3]
};
function randomGearTier(rank,rng){
 switch(rank){
 case 'D':return 0;
 case 'C':return rng()<.05?2:1;
 case 'B':return rng()<.5?2:3;
 case 'A':return rng()<.05?2:3;
 default:return 3;
 }
}
function gmEquip(fighter,row,group,rng){
 const range=group==='pros'?[3]:gmTiers[row.id];
 const tier=()=>range?pick(rng,range):randomGearTier(row.rank,rng);
 if(range||group==='random'){
  const type=row.type||pick(rng,WEAPONS).id;
  fighter.weapon=genGear(rng,'weapon',tier(),type==='scythe'?'sword':type);
  if(type==='scythe'){
   fighter.weapon.type='scythe';fighter.weapon.name='Коса затмения';
   fighter.weapon.id='scythe-'+fighter.weapon.id;
  }
  fighter.jacket=genGear(rng,'jacket',tier());
 }else if(row.type)fighter.weapon=genGear(rng,'weapon',fighter.weapon.tier,row.type);
}
const repeatableGM=id=>id==='renegade'||id==='spectre';
function regularFighter(row,rng,look,index){
 const rank=pick(rng,[...row.ranks]),level=CAREER_LEVELS.findIndex(x=>x.id===rank);
 const g=CAREER_LEVELS[level],low=CAREER_LEVELS[level-1].cap,roll=rng();
 const statsRow={...row,rank,rating:g.rating+Math.floor((CAREER_LEVELS[level+1].rating-g.rating)*roll),strength:Math.round(low+(g.cap-low)*roll)};
 const f=careerNpc(statsRow,rand(rng,EFFECTS.length),rng,look);
 gmEquip(f,row,'cast',rng);
 return Object.assign(f,{name:row.name+' №'+(index+1),art:row.id,owner:null});
}
function regularScene(source,ids,squad,rng){
 if(!Array.isArray(ids)||ids.length<1||ids.length>6||Array.from(ids).some(id=>!repeatableGM(id)))throw Error('Выберите от 1 до 6 ренегатов или ренегатов-спектров');
 const s=JSON.parse(JSON.stringify(source));
 s.sandbox=true;s.registration=null;s.active=squad[0];s.view='quest';
 const rows=ids.map(id=>gmCast.find(r=>r.id===id)),looks=worldLooks(rows,s.party[s.active]);
 const lineups=[squad.map(i=>({...s.party[i],owner:i})),rows.map((r,i)=>regularFighter(r,rng,looks[i],i))];
 const q=s.quest={kind:'gm',regulars:true,tournamentMatch:'gm-regulars',arena:'forest',squad:[...squad],lineups,relay:false,
  stage:'battle',side:0,round:1,steps:0,acted:[],order:[[],[]],cursor:[0,0],positions:[0,0],log:['Отряд ренегатов · '+squad.length+' × '+ids.length]};
 q.teams=lineups.map(team=>team.map(h=>arenaFighter(h,false)));
 teamBind(q);startDuel(q,rng);teamTurn(s);return s;
}
function gmRoster(s,group,pros=[]){
 if(group==='regulars')return gmCast.filter(r=>repeatableGM(r.id)).map(r=>({...r}));
 switch(group){
 case 'seven':return SEVEN;
 case 'cast':return gmCast.map(x=>({...x,tiers:gmTiers[x.id]}));
 case 'random':return [...'DCBA'].map(rank=>({id:'random-'+rank,name:'Случайный Спектр',rank,tiers:({D:[0],C:[1,2],B:[2,3],A:[2,3]})[rank]}));
 case 'ladder':return ladderRoster(s,pros).filter(x=>x.human==null);
 case 'pros':return proRows(pros).map(p=>({...p,rating:Math.min(3199,Math.max(2600,s.ladderRatings?.[p.id]??p.rating))})).sort((a,b)=>b.rating-a.rating);
 case 'renegades':return WORLD.renegades.map(rankedNPC);
 case 'arbiters':return WORLD.arbiters.map(rankedNPC);
 case 'party':return s.party.map((h,i)=>({id:'hero-'+i,name:h.name,rank:careerRank(h),human:i}));
 case 'missions':return [...dTitles.map((title,i)=>({id:'d'+i,title,rank:0})),...WORLD.missions].map(m=>({id:m.id,name:m.title,rank:CAREER_LEVELS[m.rank].id}));
 default:throw Error('Неизвестный раздел ГМ');
 }
}
function gmStart(source,group,id,squad,pros=[],rng=Math.random){
 if(source.quest||source.induction||source.weekPhase!=='actions'||source.sandbox)throw Error('Завершите текущую сцену');
 if(!Array.isArray(squad)||!squad.length||new Set(squad).size!==squad.length||squad.some(i=>!Number.isInteger(i)||!source.party[i]))throw Error('Выберите участников');
 if(group==='missions'&&id==='d')id='d0';
 if(group==='regulars')return regularScene(source,id,squad,rng);
 let row=gmRoster(source,group,pros).find(x=>x.id===id);
 if(!row)throw Error('Выберите соперника или миссию');
 if(group==='random'){
  const pool=ladderRoster(source).filter(x=>x.human==null&&!x.special&&x.rank===row.rank);
  if(!pool.length)throw Error('Нет соперников этого ранга');
  row=pick(rng,pool);
 }
 if(squad.includes(row.human))throw Error('Уберите соперника из своего отряда');
 const s=JSON.parse(JSON.stringify(source));
 s.sandbox=true;s.registration=null;s.active=squad[0];s.view='quest';
 if(row.special)group=row.special;
 if(row.proFace)group='pros';
 if(group==='seven')return sevenStart(s,row,squad,rng);
 if(group==='missions'){
  s.board=[row.rank==='D'?dOffer(rng,s.region,Number(id.slice(1)),pros):campaignOffer(id)];
  s.launching=true;start(s,0,squad,rng);delete s.launching;return s;
 }
 const rank=row.ranks?pick(rng,[...row.ranks]):row.rank;
 const level=CAREER_LEVELS.findIndex(x=>x.id===rank),g=CAREER_LEVELS[level];
 const fraction=row.ranks?rng():(row.class?.endsWith('+') ? .95 : .5);
 const low=CAREER_LEVELS[level-1]?.cap||0;
 const power=row.strength??Math.round(low+(g.cap-low)*fraction);
 const rating=row.rating??g.rating+Math.floor(((CAREER_LEVELS[level+1]?.rating||3400)-g.rating)*fraction);
 const named=group==='renegades'||group==='arbiters';
 const fighter=group==='party'?s.party[row.human]:careerNpc({...row,rank,rating,strength:power},row.seed%5||Number(id.split('-').pop())%5||0,rng,worldLooks([row],s.party[s.active])[0]);
 gmEquip(fighter,row,group,rng);
 const st=stats(fighter);
 const equipped=!!gmTiers[id]||group==='random'||group==='pros';
 const q=s.quest={kind:'gm',rank:level,squad:[...squad],battleIndex:0,type:'gm',arena:group==='cast'||group==='renegades'?'forest':'daily'};
 squadParty(s).forEach(resetFighter);beginBattle(s,false,true);
 const hp=st.hp;
 Object.assign(q.enemy,{botKit:supplied({...row,group}),botSkill:'Силовой удар',botUlt:fighter.ultimate.name,name:row.name,proFace:row.proFace,skin:fighter.skin,portrait:fighter.portrait,rating: fighter.rating??rating,strength:fighter.strength??power,
  hp,maxHp:hp,damage:st.damage,armor:st.defense,baseArmor:st.defense,class:rank,objects:0,stacks:0,
  npc:named?row:null,mechanic:row.mechanic,art:group==='cast'?id:null,qi:50});
 q.enemy.loadout={weapon:fighter.weapon,jacket:fighter.jacket};if(group==='party')q.enemy.skill=fighter.skill;
 if(equipped){
  const {weapon,jacket}=fighter;
  q.enemy.equipment={weapon,jacket};
  q.enemy.mods={...affixMods(fighter),crit:st.crit,critDamage:st.critDamage};
 }
 if(named){enemyIntent(s);log(q,row.name+' · '+row.ability);}
 if(row.ability&&!named)log(q,row.name+' · '+row.ability);
 return startEncounter(s,rng);
}
function gmEnd(s,won){
 const q=s.quest;q.stage=won?'complete':'defeat';q.turn='none';q.fx={kind:won?'win':'loss'};
 q.won=won;return true;
}
function battleArena(s){if(s?.quest?.kind==='gm')return s.quest.arena;const q=s?.quest;if(!q)return 'daily';if(q.kind==='bureau'||q.missionId)return 'forest';const t=(s.tournaments||[]).find(x=>x.id===q.tournamentId);if(t){if(['world','championship','world-finals'].includes(t.kind))return 'world';if(['local','ladder','rookie','custom'].includes(t.kind))return 'daily';return 'league';}return q.kind==='tournament'&&q.official?'league':'daily';}
const DAILY_LEVELS=[
 [1,50,1,15],[51,100,6,16],[101,199,10,18],[200,299,14,20],
 [300,599,20,30],[600,999,30,40],[1000,1399,40,55],[1400,1799,55,70],
 [1800,2199,70,80],[2200,2599,80,89]
].map(([min,max,low,high],i)=>({min,max,low,high,rank:careerRank({rating:min}),coins:150+50*i}));
function dailyOpponents(s,t,rng,level){
 const band=DAILY_LEVELS[level-1];
 if(!Number.isInteger(level)||!band)throw Error('Выберите уровень турнира');
 t.dailyLevel=level;t.reward.coins=band.coins;t.name='Ежедневный турнир · '+(level===1?'Новички':'уровень '+level);
 const pool=handles(),start=rand(rng,pool.length),used=new Set(s.party.map(h=>h.name.toLowerCase()));
 return Array.from({length:3},(_,i)=>{
  let n=start+i;while(used.has(pool[n%pool.length].toLowerCase()))n++;
  const name=pool[n%pool.length];used.add(name.toLowerCase());
  return {id:'daily-'+t.id+'-'+n,name,rank:band.rank,rating:band.min+rand(rng,band.max-band.min+1),strength:band.low+rand(rng,band.high-band.low+1)};
 });
}
function playImmediate(s,kind,rng=Math.random,level=1){if(!s.career||s.quest||s.weekPhase!=='actions')throw Error('Бои доступны в течение недели');const idx=s.active,h=s.party[idx];if(h.actions<1)throw Error('Нужно 1 действие');if(tournamentState(s).some(t=>t.immediate&&t.status==='active'))throw Error('Завершите текущий турнир');const t=TOURNAMENTS.create(kind,{},s.week,'t'+(++s.tournamentSeq));t.immediate=true;t.entries=[idx];const rows=kind==='ladder'?[ladderOpponent(s)]:dailyOpponents(s,t,rng,level);const looks=worldLooks(rows,h);const people=[{id:'h'+idx,human:idx,name:h.name},...rows.map((row,i)=>({id:row.id,human:null,name:row.name,worldId:row.id,rating:row.rating,fighter:careerNpc(row,kind==='local'?rand(rng,70):i,rng,looks[i])}))];for(const p of people){const hero=p.human!=null?s.party[p.human]:p.fighter;if(t.dailyLevel&&p.human==null){hero.dailyLevel=level;if(level===1)hero.weapon=gear(h.weapon.type);resetFighter(hero)}p.rating=p.rating??hero.rating??0;p.startRank=careerRank({rating:p.rating,strength:hero.strength});}TOURNAMENTS.start(t,people);nameEntrants(s,t);assignFaces(t);s.tournaments.push(t);h.actions--;s.view='tournaments';if(kind==='ladder'){s.ladderGames=(s.ladderGames||0)+1;}else processImmediate(s,t,rng);return s;}
const START_COATS=[
 ['Старт','might',1,'+1 к урону'],
 ['Скользящий шаг','dodge',2,'2% уклонения'],
 ['Панцирь','stability',3,'−3% урона']
];
function recruit(s,index=0,rng=Math.random){
 const draw=role=>WORLD.arbiters.filter(x=>x.role===role);
 const pool=draw('Рыцарь'),captains=draw('Капитан');
 const knights=Array.from({length:3},()=>pool.splice(rand(rng,pool.length),1)[0].id);
 s.active=index;
 const poolLines=Array.from({length:10},(_,i)=>i);
 s.induction={step:index?'clerk':'bus',arrivalStory:true,speaker:0,lines:s.party.map(()=>poolLines.splice(rand(rng,poolLines.length),1)[0]),agent:rng()<.5?'agent':'agent-f',index,knights,captain:captains[rand(rng,captains.length)].id};
}
function registerKit(s,type,coat){
 const d=s.induction;
 if(d?.step!=='kit'||!Number.isInteger(coat)||!START_COATS[coat])throw Error('Выберите комплект');
 const h=s.party[d.index],[name,id,value]=START_COATS[coat];
 h.weapon=gear(type);
 h.jacket={...jacket(0,coat),name,affixes:[{id,value}],starter:coat};
 d.step=d.arrivalStory?'sign':'clerk';
}
function registerPower(s,eff,icon,name,phrase,special='',flow='',flowIcon='🌀'){
 const d=s.induction,row=EFFECTS.findIndex(x=>x[0]===eff);
 if(d?.step!=='power'||row<0||!ICONS.includes(icon)||!name?.trim()||!phrase?.trim())throw Error('Заполните досье');
 setSkills(s,d.index,{eff,name:special.trim()||EFFECTS[row][1],icon:ICONS[row]},{icon,name},flow.trim()||'Поток');
 s.party[d.index].flowIcon=ICONS.includes(flowIcon)?flowIcon:'🌀';
 s.party[d.index].ultimate.phrase=phrase.trim().slice(0,100);
 d.step=d.arrivalStory?'kit':'locker';
}
function signEntry(s){
 const d=s.induction;
 if(d?.step!=='sign')throw Error('Сначала пройдите регистрацию');
 s.party[d.index].signed=true;
 if(d.index+1<s.party.length)return recruit(s,d.index+1);
 d.step='tournament';
 startIntroduction(s);
}
function chooseLeague(s,label){
 if(s.induction?.step!=='leagues'||!REGIONS.some(r=>r.label===label)||!s.party.every(h=>h.introWon))throw Error('Лига недоступна');
 s.region=label;s.induction.step='master';
}
function graduate(s){
 if(s.induction?.step!=='master')throw Error('Регистрация не закончена');
 delete s.induction;s.weekOpening=s.week;s.active=0;s.view='room';s.notice='';delete s.weeklyMissions;board(s);
}
function startIntroduction(s,rng=Math.random){
 const idx=s.party.findIndex(h=>!h.introWon);if(idx<0){if(s.induction?.step==='tournament')s.induction.step='cup';s.view='room';s.active=0;return s;}
 tournamentState(s);if(s.tournaments.some(t=>t.intro&&t.status==='active'))return s;
 const t=TOURNAMENTS.create('custom',{name:'Вступительный турнир'+(s.party.length>1?' · Группа '+(idx+1):''),format:'knockout',size:4,bo:1,finalBo:1},s.week,'t'+(++s.tournamentSeq));
 t.intro=true;t.group=idx+1;t.eventId="bureau-entry";t.immediate=true;t.singleWeek=true;t.reward={coins:500,rating:0};t.entries=[idx];
 const people=[{id:'h'+idx,human:idx,name:s.party[idx].name}];
 const looks=tournamentLooks(s,t);for(let i=0;i<3;i++){const f=tournamentNpc('rookie',i,rng,looks[i]);f.tutorialWeak=true;f.rating=37+i*30+Math.floor(rng()*6);f.license=careerRank(f);f.skill={eff:'mark',name:'Учебный импульс',icon:'✦'};resetFighter(f);people.push({id:t.id+'n'+i,human:null,name:f.name,fighter:f});}
 for(const p of people){const hero=p.human!=null?s.party[p.human]:p.fighter;p.rating=p.rating??hero.rating??0;p.startRank=careerRank({rating:p.rating,strength:hero.strength});}TOURNAMENTS.start(t,people);nameEntrants(s,t);assignFaces(t);s.tournaments.push(t);s.active=idx;s.view='tournaments';processImmediate(s,t,rng);return s;
}
function upcomingMatch(s,idx=s.active){
 const list=(s.tournaments||[]).filter(t=>['registration','active'].includes(t.status)&&t.entries.includes(idx)).sort((a,b)=>a.due-b.due||Number(b.immediate)-Number(a.immediate));
 for(const t of list){
  const p=t.participants.find(p=>p.human===idx||p.members?.some(m=>m.human===idx)),m=p&&TOURNAMENTS.pending(t).find(m=>m.a===p.id||m.b===p.id);
  if(m)return {name:t.name,week:t.due,opponent:TOURNAMENTS.participant(t,m.a===p.id?m.b:m.a)?.name,tid:t.id,mid:m.id,ready:t.status==='active'&&t.due<=s.week&&(t.immediate||s.weekPhase==='tournaments')};
  if(t.status==='registration'||t.status==='active')return {name:t.name,week:t.due,ready:false};
 }return null;
}
function processImmediate(s,t,rng=Math.random){let guard=0;while(t.status==='active'&&guard++<20){for(const m of TOURNAMENTS.pending(t)){const a=TOURNAMENTS.participant(t,m.a),b=TOURNAMENTS.participant(t,m.b);if(a.human!=null||b.human!=null)continue;const power=h=>stats(h).hp*stats(h).damage,pa=power(a.fighter),pb=power(b.fighter);while(m.status==='pending')TOURNAMENTS.mapResult(t,m.id,rng()<pa/(pa+pb)?m.a:m.b);}if(TOURNAMENTS.pending(t).length)break;TOURNAMENTS.progress(t);}rewardTournament(s,t,rng);return s;}

const circuits={
 elite:{name:'Пояс элитного дивизиона',every:1,n:1,size:16,power:25},
 duo:{name:'Чемпионы Дуо',every:1,n:2,size:8,power:42},
 trio:{name:'Чемпионы Трио',every:1,n:3,size:8,power:42},
 first:{name:'Пояс первого дивизиона',every:3,n:1,size:16,power:55},
 absolute:{name:'Пояс абсолютного чемпиона',every:5,n:1,size:20,power:78},
 league2:{name:'Лига 2×2',start:14,n:2,size:100,power:60},
 league3:{name:'Лига 3×3',start:24,n:3,size:100,power:60},
 cup2:{name:'Чемпионат 2×2',start:27,n:2,size:16,power:60},
 cup3:{name:'Чемпионат 3×3',start:36,n:3,size:16,power:60}
};
function circuitDue(s,k){
 const c=circuits[k],w=calendarDate(s).week;
 return s.week+(c.every?(c.every-s.week%c.every)%c.every:(c.start-w+44)%44);
}
function bookCircuit(s,k,ids){
 const c=circuits[k];
 if(!s.career||!c||s.quest||s.weekPhase!=='actions'||!ids.length||ids.length>c.n||new Set(ids).size!==ids.length)throw Error('Проверьте состав');
 const due=circuitDue(s,k);
 if(s.tournaments?.some(t=>t.kind===k&&t.status==='active'))throw Error('Турнир уже идёт');
 const booked=s.bookings??=[];
 if(ids.some(i=>!Number.isInteger(i)||!s.party[i]?.actions||s.party[i].actions<1||s.belts?.[k]?.members.some(m=>m.human===i)||booked.some(b=>b.k===k&&b.ids.includes(i))))throw Error('Проверьте действия и текущую заявку бойца');
 if(booked.filter(b=>b.k===k).length>=c.size)throw Error('Нет мест');
 booked.push({k,due,ids:ids.slice()});ids.forEach(i=>s.party[i].actions--);
}
function launchCircuits(s,rng){
 const list=tournamentState(s);
 for(const [k,c] of Object.entries(circuits)){
  if(circuitDue(s,k)!==s.week||list.some(t=>t.kind===k&&t.startWeek===s.week))continue;
  const bookings=(s.bookings||[]).filter(b=>b.k===k&&b.due<=s.week);
  const belt=s.belts?.[k],entries=bookings.flatMap(b=>b.ids).concat(belt?.members.flatMap(m=>m.human==null?[]:[m.human])||[]);
  const t={id:'t'+(++s.tournamentSeq),circuit:true,name:c.name,kind:k,entries,participants:[],matches:[],status:'active',startWeek:s.week,due:s.week,phase:'seed',round:0};
  const pool=handles(),used=new Set([...s.party,...(belt?.members||[])].map(h=>h.name));let j=Math.floor(rng()*pool.length);
  function squad(ids=[],defending=false){
   const seed=t.participants.length;
   const members=defending&&belt?belt.members:Array.from({length:c.n},(_,i)=>{
    const human=ids[i]??null;
    if(human!=null)return {human,name:s.party[human].name,rating:s.party[human].rating||0};
    while(used.has(pool[j%pool.length]))j++;
    const name=pool[j++%pool.length];used.add(name);
    const strength=Math.min(100,c.power+Math.floor(rng()*18)+(defending?5:0));
    return {name,human,strength,rating:strength*22+181+Math.floor(rng()*39),look:j%lookIds.length,roll:Math.floor(rng()*10000000)};
   });
   const p={id:'p'+seed,seed,name:members.map(m=>m.name).join(' / '),members,human:members.find(m=>m.human!=null)?.human??null,rating:members.reduce((n,m)=>n+m.rating,0)/c.n};
   t.participants.push(p);return p.id;
  }
  t.field=Array.from({length:c.size},(_,i)=>squad(bookings[i]?.ids));
  if(c.every)t.holder=squad([],true);
  for(let i=c.size-1;i>0;i--){const a=Math.floor(rng()*(i+1));[t.field[i],t.field[a]]=[t.field[a],t.field[i]];}
  list.push(t);
 }
 for(let i=list.length-1;i>=0;i--){
  const t=list[i];if(t.circuit&&t.status==='complete'&&!t.entries.length&&t.startWeek<s.week-6&&list.some(x=>x.kind===t.kind&&x.startWeek>t.startWeek&&x.status==='complete'))list.splice(i,1);
 }
 s.bookings=(s.bookings||[]).filter(b=>b.due>s.week);
}
function circuitRows(t){
 const rows=TOURNAMENTS.table(t,t.sw,'swiss');
 for(const r of rows)r.wins+=Number(t.byes?.includes(r.id)||false);
 for(const r of rows)r.bh=r.opponents.reduce((n,id)=>n+rows.find(x=>x.id===id).wins,0);
 return rows.sort((a,b)=>b.wins-a.wins||b.bh-a.bh||a.seed-b.seed);
}
function circuitStage(s,t){
 const k=t.kind,league=k.startsWith('league'),prev=t.phase,round=++t.round,won=t.matches.filter(m=>m.round===round-1).map(m=>m.winner);
 function add(stage,a,b,bo,group=null){
  t.phase=stage;t.matches.push({id:t.id+'m'+t.matches.length,a,b,bo,stage,round,group,maps:[],score:[0,0],winner:null,status:'pending'});
 }
 function pair(stage,ids,bo){for(let i=0;i<ids.length/2;i++)add(stage,ids[i],ids[ids.length-1-i],bo)}
 if(prev==='seed'&&k==='absolute'){
  t.pools=Array.from({length:4},(_,g)=>t.field.slice(g*5,g*5+5));
  for(let leg=0;leg<2;leg++)t.pools.forEach((g,i)=>g.forEach((a,j)=>g.slice(j+1).forEach(b=>add('groups',leg?b:a,leg?a:b,1,i))));
  return;
 }
 if(prev==='groups'){
  t.due=t.startWeek+1;t.top=[];
  t.pools.forEach((g,i)=>{const [a,b,c]=TOURNAMENTS.table(t,g,'groups',i);t.top.push(a.id);add('playin',b.id,c.id,3,i)});return;
 }
 if(league&&(prev==='seed'||prev==='qual1')){
  const rate=id=>TOURNAMENTS.participant(t,id).rating;
  pair(prev==='seed'?'qual1':'qual2',(prev==='seed'?t.field:won).slice().sort((a,b)=>rate(b)-rate(a)),1);return;
 }
 if(prev==='qual2'||prev==='seed'&&k==='first'){t.sw=league?won:t.field;t.byes=[];t.swRound=0}
 if(t.sw&&['qual2','seed','swiss'].includes(prev)){
  const rows=circuitRows(t),ids=rows.map(r=>r.id);
  if(t.swRound<5){
   if(league)t.due=t.startWeek+3;
   t.swRound++;
   if(ids.length%2){const bye=ids.slice().reverse().find(x=>!t.byes.includes(x));ids.splice(ids.indexOf(bye),1);t.byes.push(bye)}
   function pairSwiss([a,...rest]){
    if(!a)return [];
    const met=rows.find(r=>r.id===a).opponents;
    for(const b of rest)if(!met.includes(b)){const tail=pairSwiss(rest.filter(x=>x!==b));if(tail)return [[a,b],...tail]}
   }
   for(const [a,b] of pairSwiss(ids))add('swiss',a,b,1,t.swRound);return;
  }
  const n=league?4:2;t.top=ids.slice(0,n);pair('playin',ids.slice(n,n*3),1);
  if(league)t.due=t.startWeek+5;return;
 }
 if(prev==='playin'){
  if(league)t.due=t.startWeek+6;
  t.top.forEach((a,i)=>add(t.top.length===2?'semi':'quarter',a,won[k==='absolute'?i^1:won.length-1-i],3));return;
 }
 if(prev==='final'&&t.holder){t.challenger=won[0];add('title',won[0],t.holder,3);return}
 if(prev==='title'||prev==='final'){
  t.status='complete';t.paid=true;t.winner=won[0];const p=TOURNAMENTS.participant(t,t.winner);
  const coins=CIRCUIT_PRIZE[k];t.reward={coins};t.actualCoins=coins;
  for(const m of p.members)if(m.human!=null)s.party[m.human].coins+=coins;
  if(p.human!=null)addNews(s,t.name,p.name+' · победа, по '+coins+' крипты каждому.');
  podium(s,t);
  if(t.holder)(s.belts??={})[k]={name:p.name,members:p.members,week:s.week};
  for(const m of p.members)if(m.human!=null)(s.party[m.human].trophies??=[]).push({id:t.id,name:t.name,week:s.week});
  return;
 }
 const ids=prev==='seed'?t.field:won,stage=({16:'last16',8:'quarter',4:'semi',2:'final'})[ids.length];
 if(league)t.due=t.startWeek+(ids.length===4?7:8);
 pair(stage,ids,league||k==='elite'&&ids.length===2?5:3);
}
function advanceCircuit(s,t,rng){
 while(t.status==='active'&&t.due<=s.week){
  for(const m of TOURNAMENTS.pending(t)){
   const a=TOURNAMENTS.participant(t,m.a),b=TOURNAMENTS.participant(t,m.b);
   if(a.human!=null||b.human!=null)continue;
   if(t.kind==='duo'||t.kind==='trio'){
    const sim={...s,tournaments:[t]};
    openArena(sim,t,m,[a,b],rng);
    while(m.status==='pending'){
     while(sim.quest.stage==='battle')duelAuto(sim,rng);
     if(m.status==='pending')startTournamentMap(sim,rng);
    }
   }else while(m.status==='pending'){
    let x=0,y=0;
    while(x<a.members.length&&y<b.members.length){
     if(rng()<1/(1+10**((b.members[y].rating-a.members[x].rating)/900)))y++;else x++;
    }
    TOURNAMENTS.mapResult(t,m.id,x===a.members.length?m.b:m.a);
   }
  }
  if(TOURNAMENTS.pending(t).length)return;
  circuitStage(s,t);
 }
}
function circuitFace(m){const skin=lookIds[m.look];return {skin,portrait:catalog.resolve(skin,null,m.roll%180+skin).portrait}}
function circuitFighter(s,m){
 if(m.human!=null)return {...s.party[m.human],owner:m.human};
 let r=m.roll;const rng=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);
 const f=tournamentNpc(m.strength>=65?'regional':m.strength>=40?'semi':'rookie',r%180,rng,lookIds[m.look]);
 Object.assign(f,{botKit:m.strength>=70,name:m.name,strength:m.strength,rating:m.rating,owner:null});f.license=careerRank(f);return f;
}
function arenaFighter(h,relay){
 const f=JSON.parse(JSON.stringify(h));resetFighter(f);
 if(relay)f.qi=100;
 f.maxHp=stats(f).hp;f.armor=stats(f).defense;f.bleed=0;f.stunUsed=0;return f;
}
function relayTurn(s){
 const q=s.quest;
 let h=q.duel[q.side];
 if(q.duel.every(f=>f.hp>0))tickDuelStatus(q,h,q.duel[1-q.side]);
 if(q.duel.some(f=>f.hp<=0)||q.steps>=300){
  const [a,b]=q.duel;
  const loser=a.hp/a.maxHp===b.hp/b.maxHp?q.side:Number(a.hp/a.maxHp>b.hp/b.maxHp);
  q.duel[loser].hp=0;
  log(q,q.duel[loser].name+' · Выбыл');
  if(q.positions[loser]+1>=q.teams[loser].length)return finishTournamentMap(s,1-loser);
  q.positions[loser]++;
  q.positions.forEach((pos,i)=>{
   const {teamGuard,teamAttack}=q.teams[i][pos].effects;
   const fresh=q.teams[i][pos]=arenaFighter(q.lineups[i][pos],true);
   if(teamGuard)fresh.effects.teamGuard=teamGuard;
   if(teamAttack)fresh.effects.teamAttack=teamAttack;
  });
  q.steps=0;q.round=1;q.penalty=null;q.side=loser;
  teamBind(q);startDuel(q);
  log(q,q.duel[1-loser].name+' остаётся. Выходит '+q.duel[loser].name+'.');
  h=q.duel[q.side];
 }
 q.enemy=q.duel[1-q.side];if(skipTurn(q,h))return teamStep(s,false);q.turn=h.owner==null?'boss':'party';
 if(h.owner!=null)s.active=h.owner;
 return true;
}
function teamBind(q){
 q.duel=q.teams.map((team,i)=>team[q.positions[i]]);
 q.enemy=q.duel[1-q.side];
}
function teamTurn(s){
 const q=s.quest;
 if(q.relay)return relayTurn(s);
 for(;;){
  for(const team of q.teams)for(const f of team)if(f.hp<=0&&!f.out){
   f.out=true;f.hp=0;log(q,f.name+' · Выбыл');
  }
  const i=q.side,j=1-i;
  const hp=q.teams.map(team=>team.reduce((v,f)=>v+Math.max(0,f.hp)/f.maxHp,0));
  if(!hp[0]||!hp[1]||q.steps>=600){
   const winner=hp[0]===hp[1]?j:Number(hp[1]>hp[0]);
   if(q.regulars){
    const survivor=q.teams[winner].findIndex(f=>f.hp>0);
    if(survivor>=0&&q.duel[winner].hp<=0)q.positions[winner]=survivor;
    teamBind(q);return gmEnd(s,winner===0);
   }
   return finishTournamentMap(s,winner);
  }
  const live=(side,idx)=>{const team=q.teams[side];while(team[idx].hp<=0)idx=(idx+1)%team.length;return idx};
  q.positions[i]=live(i,q.cursor[i]);
  q.positions[j]=q.order[j].find(x=>q.teams[j][x].hp>0)??live(j,0);
  teamBind(q);
  const h=q.duel[i];q.turn=h.owner==null?'boss':'party';
  if(h.owner!=null)s.active=h.owner;
  tickDuelStatus(q,h,q.enemy);
  if(h.hp>0){
   if(!skipTurn(q,h))return true;
   detonate(h,q);endDuelResponse(h,q.enemy);
   q.cursor[i]=(q.positions[i]+1)%q.teams[i].length;
   regen(q.teams.flat());q.cursor[j]=q.positions[j];q.side=j;q.round=Math.floor(++q.steps/2)+1;
   continue;
  }
  q.cursor[i]=(q.positions[i]+1)%q.teams[i].length;
 }
}
function teamStep(s,quick){
 const q=s.quest,i=q.side,h=q.duel[i],e=q.duel[1-i];
 if(quick&&h.hp>0&&e.hp>0)return true;regen(q.teams.flat());
 if(!quick&&h.hp>0)detonate(h,q);
 if(h.hp>0)endDuelResponse(h,e);
 // A controlled last attacker loses the response without displacing either teammate.
 if(!q.relay&&h.hp>0&&e.hp>0&&q.positions[1-i]===q.cursor[1-i]&&(e.stun||emptyQi(e))){
  tickDuelStatus(q,e,h);
  if(e.hp>0&&skipTurn(q,e)){
   detonate(e,q);endDuelResponse(e,h);
   q.order[i]=[q.positions[i],...q.order[i].filter(n=>n!==q.positions[i])];
   q.cursor[i]=q.positions[i];regen(q.teams.flat());q.steps+=2;q.round=Math.floor(q.steps/2)+1;
   return teamTurn(s);
  }
 }
 q.order[i]=[q.positions[i],...q.order[i].filter(n=>n!==q.positions[i])];
 q.cursor[i]=(q.positions[i]+1)%q.teams[i].length;
 q.side=1-i;q.round=Math.floor(++q.steps/2)+1;
 teamTurn(s);return true;
}
function trophyRecord(s,index=s.active){
 const h=s.party[index],awards=[],stored=[...(h.trophies||[])],used=new Set();
 const record={awards,played:0,wins:0,losses:0,ladder:0,ladderWins:0,events:0,titles:0};
 for(const t of s.tournaments||[]){
  const p=t.participants?.find(p=>p.human===index||p.members?.some(m=>m.human===index));
  if(!p)continue;
  for(const m of t.matches||[]){
   if(m.status!=='done'||(m.a!==p.id&&m.b!==p.id))continue;
   record.played++;
   if(m.winner===p.id)record.wins++;else if(m.winner!=null)record.losses++;
  }
  if(t.status!=='complete')continue;
  const won=t.winner===p.id;
  if(t.kind==='ladder'){record.ladder++;if(won)record.ladderWins++;continue}
  record.events++;if(won)record.titles++;
  const row=t.podium?.find(r=>r.participantId!=null?r.participantId===p.id:r.own&&r.name===p.name);
  const place=won?1:(t.placements||[]).includes(p.id)?t.placements.indexOf(p.id)+1:Number(row?.place);
  if(![1,2,3].includes(place))continue;
  const week=t.finishedWeek||t.due||t.startWeek;
  const legacy=won&&stored.find(x=>!used.has(x)&&(x.id?x.id===t.id:x.name===t.name&&x.week===week));
  if(legacy)used.add(legacy);
  awards.push({name:legacy?.name||t.name,kind:t.kind,place,week:legacy?.week||week,gift:row?.gift,team:p.members?p.name:''});
 }
 for(const x of stored)if(!used.has(x))awards.push({...x,place:1});
 awards.sort((a,b)=>(b.week||0)-(a.week||0));
 return record;
}
function tournamentState(s){s.tournaments=s.tournaments||[];s.tournamentSeq=s.tournamentSeq||0;return s.tournaments;}
function createTournament(s,options={}){if(s.quest||s.weekPhase!=='actions')throw Error('Создание доступно во время недельных действий');tournamentState(s);const t=TOURNAMENTS.create('custom',options,s.week,'t'+(++s.tournamentSeq));s.tournaments.push(t);s.view='tournaments';return t.id;}
function joinTournament(s,key,idx){if(s.quest||s.weekPhase!=='actions')throw Error('Запись закрыта до следующей недели');if(!Number.isInteger(idx)||!s.party[idx])throw Error('Выберите героя');const h=s.party[idx];if(s.career&&h.actions<1)throw Error('Запись требует 1 действие');const list=tournamentState(s);let t=list.find(t=>t.id===key);if(!t&&TOURNAMENTS.PRESETS[key]){t=list.find(t=>t.kind===key&&t.startWeek===s.week&&t.status==='registration');if(!t){t=TOURNAMENTS.create(key,{},s.week,'t'+(++s.tournamentSeq));list.push(t);}}if(!t||t.status!=='registration'||t.startWeek!==s.week)throw Error('Запись недоступна');if(t.entries.includes(idx))throw Error('Герой уже записан');if(t.entries.length>=t.size)throw Error('Все места заняты');t.entries.push(idx);if(s.career){h.actions--;t.singleWeek=true;if(TOURNAMENTS.WEEKLY_PRIZES[t.kind])t.weeklyPrizes=true;}s.view='tournaments';return t.id;}
function unjoinTournament(s,id,idx){const t=tournamentState(s).find(t=>t.id===id);if(s.quest||s.weekPhase!=='actions'||t?.status!=='registration')throw Error('Турнир уже начался');t.entries=t.entries.filter(i=>i!==idx);return s;}
// Appearance draws have their own seed. Never consume a combat or bracket roll.
// Only regular selectable IDs live here. The four regional pros have separate assets.
function tournamentLooks(s,t){
 const reserved=new Set(t.entries.map(i=>s.party[i].skin));
 const pool=lookIds.filter(id=>!reserved.has(id));
 let seed=2166136261;
 for(const c of t.id+'|'+s.region+'|'+t.startWeek)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 for(let i=pool.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=Math.floor(seed/4294967296*(i+1));
  [pool[i],pool[j]]=[pool[j],pool[i]];
 }
 return pool;
}
function tournamentNpc(kind,i,rng,skin){const tier=kind==='regional'?3:kind==='semi'?1:0;const h=hero(signatureNames[i%signatureNames.length],WEAPONS[i%5].id,skin);h.portrait=catalog.resolve(skin,null,i+skin).portrait;h.xp=Math.min(tier,2)*180;h.rating=(kind==='regional'?1800:kind==='semi'?1000:0)+((i*37+53)%240);h.license=careerRank(h);h.weapon=genGear(rng,'weapon',tier,h.weapon.type);h.jacket=genGear(rng,'jacket',tier);h.skill={eff:EFFECTS[i%EFFECTS.length][0],name:EFFECTS[i%EFFECTS.length][1],icon:ICONS[i%ICONS.length]};resetFighter(h);return h;}
function rewardTournament(s,t,rng=Math.random){if(t.status!=='complete'||t.paid)return;t.paid=true;payTournament(s,t);podium(s,t,rng)}
function payTournament(s,t){const winner=TOURNAMENTS.participant(t,t.winner);if(t.intro){if(winner?.human!=null){const h=s.party[winner.human];if(!h.introWon){h.coins+=500;h.introWon=true;h.license='D';}s.history.unshift({day:s.day,title:t.name,result:'Победа · стартовый бонус 500 крипты',coins:500});}return;}if(t.kind==='ladder'){const player=t.participants.find(p=>p.human!=null),npc=t.participants.find(p=>p.human==null),h=s.party[player.human],won=winner.id===player.id,expect=1/(1+10**((npc.rating-h.rating)/400)),cal=(h.calibration||0)<10,delta=cal?(won?150:-50):Math.round(40*((won?1:0)-expect)),before=h.rating;if(cal){h.calibration=(h.calibration||0)+1;h.rating=Math.min(Math.max(1500,h.rating),h.rating+delta);syncCareer(h)}else ratingChange(h,delta);s.ladderRatings[npc.worldId]=npc.worldId?.startsWith('pro-')?Math.max(2600,Math.min(3199,npc.rating-delta)):Math.min(2599,Math.max(0,npc.rating-delta));s.ladderResult={name:npc.name,won,delta:h.rating-before,rank:careerRank(h)};return;}if(s.career&&t.weeklyPrizes&&TOURNAMENTS.WEEKLY_PRIZES[t.kind]&&t.placements?.length===4){const prizes=TOURNAMENTS.WEEKLY_PRIZES[t.kind],ratings=TOURNAMENTS.WEEKLY_RATING[t.kind];t.payouts=t.placements.map((id,i)=>{const p=TOURNAMENTS.participant(t,id),base=prizes[i];let coins=base,strength=0;if(p.human!=null){const h=s.party[p.human];coins=Math.round(base*mods(s).coins*(h.sanction?.until>=s.week?h.sanction.tournament:1));h.coins+=coins;if(i===0){strength=growStrength(h,t.kind);h.trophies=h.trophies||[];if(t.reward.cup)h.trophies.push({id:t.id,name:'Кубок новичков',region:s.region,week:s.week});}ratingChange(h,ratings[i]);}return {id,name:p.name,place:i+1,coins,rating:ratings[i],strength,human:p.human};});const result=t.payouts.map(p=>p.place+' место: '+p.name+' — '+p.coins+' крипты, +'+p.rating+' рейтинга').join('; ');addNews(s,t.name+' · результаты',result,'interview');s.history.unshift({day:s.day,title:t.name,result,coins:0});return;}if(winner?.human!=null){const h=s.party[winner.human];h.coins+=(t.actualCoins=Math.round(t.reward.coins*mods(s).coins*(h.sanction?.until>=s.week?h.sanction.tournament:1)));if(s.career)t.actualStrength=growStrength(h,t.kind);ratingChange(h,s.career&&t.kind==='local'?0:t.reward.rating);h.trophies=h.trophies||[];if(t.reward.cup)h.trophies.push({id:t.id,name:'Кубок новичков',region:s.region,week:s.week});}addNews(s,t.name+' · результаты',winner.name+' — победитель. '+(t.kind==='custom'?'Пользовательский турнир, без рейтинговой награды.':'Награда: '+t.reward.coins+' крипты'+(s.career&&t.kind==='local'?' (без рейтинга).':' и '+t.reward.rating+' рейтинга.')),'interview');s.history.unshift({day:s.day,title:t.name,result:'Победитель: '+winner.name,coins:0});}
function prepareTournaments(s,rng=Math.random){if(s.quest)return false;const list=tournamentState(s);
 if(s.career&&s.weekPhase==='tournaments')launchCircuits(s,rng);
 for(const t of list){
 if(t.circuit){if(s.weekPhase==='tournaments')advanceCircuit(s,t,rng);continue}
 if(t.immediate){if(t.kind==='local'&&!t.paid){if(!t.intro)t.reward.coins=DAILY_LEVELS[(t.dailyLevel||1)-1].coins;if(!t.dailyLevel)t.name='Ежедневный Турнир';t.reward.rating=0;}if(t.status==='active')processImmediate(s,t,rng);continue;}if(t.status==='complete'){rewardTournament(s,t);continue;}if(t.startWeek>s.week||s.career&&s.weekPhase!=='tournaments')continue;if(s.career&&TOURNAMENTS.WEEKLY_PRIZES[t.kind]){t.weeklyPrizes=true;t.singleWeek=true;t.due=Math.min(t.due,s.week);}if(t.status==='registration'){if(!t.entries.length&&t.kind!=='custom'){t.status='cancelled';continue;}let people=t.entries.map(i=>({id:'h'+i,human:i,name:s.party[i].name}));const looks=tournamentLooks(s,t);for(let i=people.length;i<t.size;i++){const fighter=tournamentNpc(t.kind,i,rng,looks[(i-t.entries.length)%looks.length]);if(s.career&&t.kind!=='custom'){const level=t.kind==='regional'?3:t.kind==='semi'?2:1,band=CAREER_LEVELS[level];fighter.rating=variedRating(band.rating+Math.floor(rng()*200),Math.floor(rng()*99));fighter.strength=Math.round(band.cap*(.65+rng()*.3));fighter.botKit=fighter.strength>=70;fighter.license=careerRank(fighter);fighter.weapon=genGear(rng,'weapon',Math.max(0,level-1),fighter.weapon.type);fighter.jacket=genGear(rng,'jacket',Math.max(0,level-1));resetFighter(fighter);}people.push({id:t.id+'n'+i,human:null,name:fighter.name,fighter});}for(let i=people.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[people[i],people[j]]=[people[j],people[i]];}for(const p of people){const hero=p.human!=null?s.party[p.human]:p.fighter;p.rating=p.rating??hero.rating??0;p.startRank=careerRank({rating:p.rating,strength:hero.strength});}TOURNAMENTS.start(t,people);nameEntrants(s,t);assignFaces(t);}let guard=0;while(t.status==='active'&&t.due<=s.week&&guard++<300){const pending=TOURNAMENTS.pending(t);for(const m of pending){const a=TOURNAMENTS.participant(t,m.a),b=TOURNAMENTS.participant(t,m.b);if(a.human!=null||b.human!=null)continue;const power=h=>{const st=stats(h);return st.hp*st.damage;};const pa=power(a.fighter),pb=power(b.fighter);while(m.status==='pending')TOURNAMENTS.mapResult(t,m.id,rng()<pa/(pa+pb)?m.a:m.b);}if(TOURNAMENTS.pending(t).length)break;TOURNAMENTS.progress(t);}rewardTournament(s,t);}return list.some(t=>t.status==='active'&&t.due<=s.week);}
function finishWeekEvents(s){s.weekPhase='tournaments';s.view='tournaments';if(!prepareTournaments(s))nextDay(s);return s;}
function finishTournamentWeek(s){if(s.quest||s.weekPhase!=='tournaments')throw Error('Турнирная часть недели ещё не началась');if(prepareTournaments(s))throw Error('Сначала сыграйте назначенные матчи');return nextDay(s);}
function startTournamentMatch(s,tid,mid,rng=Math.random){if(s.quest)throw Error('Завершите текущий бой');const t=tournamentState(s).find(t=>t.id===tid),m=t?.matches.find(m=>m.id===mid);if(!t||!(t.immediate?s.weekPhase==='actions':s.weekPhase==='tournaments')||t.status!=='active'||t.due>s.week||m?.status!=='pending')throw Error('Матч недоступен');const entrants=[m.a,m.b].map(id=>TOURNAMENTS.participant(t,id));if(!entrants.some(p=>p.human!=null))throw Error('Матч NPC рассчитывается автоматически');return openArena(s,t,m,entrants,rng)}
function openArena(s,t,m,entrants,rng){const tid=t.id,mid=m.id;s.quest={kind:'tournament',tournamentId:tid,tournamentMatch:mid,title:t.name,rank:t.kind==='regional'?2:t.kind==='semi'?1:0,squad:entrants.filter(p=>p.human!=null).map(p=>p.human),entrants,templates:t.circuit?[]:entrants.map(p=>JSON.parse(JSON.stringify(p.human==null?p.fighter:s.party[p.human]))),earned:0,log:[],stage:'battle',scene:3};
 if(t.circuit){
  const q=s.quest,teams=entrants.map(p=>p.members.map(m=>circuitFighter(s,m)));
  q.templates=teams.map(team=>team[0]);q.squad=teams.flat().map(h=>h.owner).filter(i=>i!=null);
  if(teams[0].length>1){
   q.lineups=teams;q.relay=t.kind.startsWith('league')||t.kind.startsWith('cup');
  }
 }
 startTournamentMap(s,rng);return s;}
function tournamentMatch(s){const q=s.quest,t=s.tournaments.find(t=>t.id===q.tournamentId);return {t,m:t.matches.find(m=>m.id===q.tournamentMatch)};}
function initiative(q,left,right,rng=Math.random){
 const a=left.strength??left.npc?.strength,b=right.strength??right.npc?.strength;
 let side,reason;
 if(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)>=10){
  side=Number(b>a);
  reason='сила '+left.name+' '+a+' · '+right.name+' '+b+' (разница '+Math.abs(a-b)+')';
 }else{
  let x,y,ties=0;
  do{
   // Some simulation fixtures inject a constant generator.
   const roll=ties<8?rng:Math.random;
   x=1+rand(roll,20);y=1+rand(roll,20);
   if(x===y)ties++;
  }while(x===y);
  side=Number(y>x);
  reason='d20 · '+left.name+' '+x+' · '+right.name+' '+y+(ties?' · перебросов '+ties:'');
 }
 q.initiative='Инициатива · '+reason+'. Первый ход — '+(side?right:left).name+'.';
 log(q,q.initiative);
 return side;
}
function startDuel(q,rng){
 q.side=initiative(q,q.duel[0],q.duel[1],rng);
 q.enemy=q.duel[1-q.side];
}
function startEncounter(s,rng){
 const q=s.quest;
 q.enemy.botKit=!!(q.enemy.botKit||supplied(q.enemy.npc||q.enemy)||supplied({id:q.enemy.art}));
 q.enemyFirst=initiative(q,s.party[s.active],q.enemy,rng)===1;
 q.turn=q.enemyFirst?'boss':'party';
 return s;
}
function startTournamentMap(s,rng){const q=s.quest,{m}=tournamentMatch(s);const init=h=>arenaFighter(h,q.relay);
if(q.lineups){
  q.teams=q.lineups.map(team=>team.map(init));q.order=[[],[]];q.cursor=[0,0];q.positions=[0,0];q.duel=q.teams.map(team=>team[0]);
 }else q.duel=q.templates.map(init);
 q.stage='battle';q.round=1;q.steps=0;q.fx=null;q.penalty=null;q.log=['Карта '+(m.maps.length+1)+' · BO'+m.bo+'. Арена восстанавливает HP и Ци перед каждой картой.'];q.acted=[];q.started=false;startDuel(q,rng);if(q.teams){log(q,q.relay?'Дуэли 1×1 · победитель остаётся':'Общий бой · выберите цель под ареной');teamTurn(s)}else duelTurn(s);}
function duelTurn(s){const q=s.quest,p=q.entrants[q.side];const h=q.duel[q.side],e=q.duel[1-q.side];if(!q.started){q.started=true;tickDuelStatus(q,h,e);if(h.hp<=0){if(tournamentMatch(s).t.intro&&q.entrants[q.side].human!=null){h.hp=1;log(q,'Учебный барьер защитил от поражения.');}else return finishTournamentMap(s,1-q.side);}if(skipTurn(q,h))return duelAction(s,SKIP_TURN);}q.turn=p.human==null?'boss':'party';if(p.human!=null)s.active=p.human;q.enemy=q.duel[1-q.side];q.enemy.sprite=q.entrants[1-q.side].human==null?5:q.duel[1-q.side].skin;}
function finishTournamentMap(s,winner){const q=s.quest,{t,m}=tournamentMatch(s);if(q.stage!=='battle')return false;TOURNAMENTS.mapResult(t,m.id,q.entrants[winner].id);q.stage='tournamentMapResult';q.turn='none';q.result=(q.teams?q.entrants[winner].name:q.duel[winner].name)+' выигрывает карту. Счёт '+m.score.join(':')+'.';return true;}
function continueTournament(s,rng=Math.random){const q=s.quest;if(q?.stage!=='tournamentMapResult')throw Error('Карта не закончена');const {t,m}=tournamentMatch(s);if(m.status==='pending'){startTournamentMap(s,rng);return s;}s.quest=null;s.view='tournaments';if(s.career&&TOURNAMENTS.WEEKLY_PRIZES[t.kind])t.weeklyPrizes=true;if(!t.circuit)TOURNAMENTS.progress(t);if(t.immediate){processImmediate(s,t,rng);if(t.intro&&t.status==='complete'){startIntroduction(s,rng);if(s.party.every(h=>h.introWon))s.notice='Стартовый бонус: 500 крипты';}if(t.kind==='ladder')s.view='ladder';}else prepareTournaments(s,rng);return s;}
function surrenderTournament(s){const q=s.quest;if(!q?.tournamentMatch||q.stage!=='battle')throw Error('Нет текущей карты');if(tournamentMatch(s).t.intro)throw Error('Вступительный турнир нужно завершить.');return finishTournamentMap(s,1-(q.entrants[q.side].human==null&&q.entrants[1-q.side].human!=null?1-q.side:q.side));}
const SKIP_TURN=Symbol('skip');
function duelAction(s,a,rng=Math.random,source='pack'){
 const q=s.quest;if(q?.stage!=='battle')return false;
 const h=q.duel[q.side],e=q.duel[1-q.side],item=a!==SKIP_TURN&&a.startsWith('item:');
 const quick=item?consume(s,h,e,a.slice(5),rng,source):false;
 if(!item&&a!==SKIP_TURN)performMove(s,h,e,a,rng);if(q.teams)return teamStep(s,quick);
 if(e.hp<=0){if(tournamentMatch(s).t.intro&&q.entrants[1-q.side].human!=null){e.hp=1;log(q,'Учебный барьер защитил от поражения.');}else return finishTournamentMap(s,q.side);}
 if(h.hp<=0){if(tournamentMatch(s).t.intro&&q.entrants[q.side].human!=null){h.hp=1;log(q,'Учебный барьер защитил от поражения.');}else return finishTournamentMap(s,1-q.side);}
 if(quick)return true;
 detonate(h,q);
 if(h.hp<=0){if(tournamentMatch(s).t.intro&&q.entrants[q.side].human!=null){h.hp=1;log(q,'Учебный барьер защитил от поражения.');}else return finishTournamentMap(s,1-q.side);}
 endDuelResponse(h,e);
 q.steps++;
 if(q.steps>=300){const scores=q.duel.map(f=>f.hp/f.maxHp);log(q,'Лимит арены: решение по доле оставшегося HP.');return finishTournamentMap(s,tournamentMatch(s).t.intro?q.entrants.findIndex(p=>p.human!=null):scores[0]===scores[1]?q.side:scores[0]>scores[1]?0:1);}
 regen(q.duel);q.side=1-q.side;q.round=Math.floor(q.steps/2)+1;q.started=false;duelTurn(s);return true;
}
function useWardrobe(){throw Error('Шкаф недоступен в бою')}
function duelItem(s,id,rng=Math.random){if(!s.quest?.tournamentMatch||s.quest.turn!=='party')throw Error('Нет хода игрока');return duelAction(s,'item:'+id,rng);}
// One shared arena. The four fighters keep individual cooldowns and HP between exchanges.
function gmWatchRoster(s,pros=[]){
 const world=gmRoster(s,'ladder',pros).filter(row=>!row.special&&/^(world|pro)-/.test(row.id));
 const guests=['cast','arbiters','renegades','seven','party'].flatMap(group=>gmRoster(s,group,pros).map((row,i)=>{
  const rank=row.rank||row.ranks.at(-1),g=CAREER_LEVELS.find(x=>x.id===rank);
  const portrait=group==='party'?s.party[row.human]:group==='cast'?{art:row.id}:group==='seven'?{art:row.id==='satori'?'satori0':row.art}:{npc:row};
  return {...portrait,...row,art:portrait.art,group,rank,region:row.faction||row.region||(group==='party'?'Партия':'Персонажи'),rating:row.rating??g.rating,strength:row.strength??g.cap,seed:i};
 }));
 return [...guests,...world];
}
function gmWatchStart(source,ids,pros=[],rng=Math.random){
 if(source.quest||source.induction||source.weekPhase!=='actions'||source.sandbox)throw Error('Завершите текущую сцену');
 if(!Array.isArray(ids)||![2,4].includes(ids.length)||ids.some((id,i)=>!repeatableGM(id)&&ids.indexOf(id)!==i))throw Error('Повторять можно только ренегатов и ренегатов-спектров');
 const all=gmWatchRoster(source,pros),rows=ids.map(id=>all.find(r=>r.id===id));
 if(rows.some(x=>!x))throw Error('Участник недоступен');
 const s=JSON.parse(JSON.stringify(source)),looks=worldLooks(rows,s.party[s.active]);
 s.sandbox=true;s.view='quest';s.registration=null;
 const fighters=rows.map((r,i)=>{
  if(repeatableGM(r.id)){
   const f=arenaFighter(regularFighter(r,rng,looks[i],i),false);
   f.watchId=r.id+'#'+i;return f;
  }
  if(r.ranks){const rank=pick(rng,[...r.ranks]),g=CAREER_LEVELS.find(x=>x.id===rank);r={...r,rank,strength:g.cap,rating:g.rating+1+Math.floor(rng()*199)};}
  const f=r.group==='party'?JSON.parse(JSON.stringify(s.party[r.human])):careerNpc(r,r.group?r.seed%EFFECTS.length:(Number(r.id.split('-').pop())||0)%signatureNames.length,rng,looks[i]);
  if(r.group==='cast')gmEquip(f,r,'cast',rng);
  if(r.art)f.art=r.art;
  if(r.group==='seven'){
   f.alias=r.alias;f.sevenRank=true;
   f.skill={eff:({abbadon:'pierce',satori:'stun',blackfire:'charge',snake:'drain',master:'barrier',duke:'frenzy',silence:'lock'})[r.id],name:r.ability.split(' · ')[0],icon:'✦'};
  }
  if(r.npc)f.npc=r.npc;
  if(r.id.startsWith('pro-'))gmEquip(f,r,'pros',rng);
  if(r.ability)f.ultimate.name=r.ability.split(' · ')[0];
  resetFighter(f);f.maxHp=f.hp;f.armor=stats(f).defense;f.bleed=0;
  f.watchId=r.id;return f;
 });
 const watch={fighters,order:[],cursor:0,winner:null};
 const q=s.quest={kind:'gm',arena:'league',tournamentMatch:'watch',watch,stage:'battle',turn:'spectator',log:[],round:1,steps:0};
 const first=initiative(q,fighters[0],fighters[ids.length/2],rng);
 watch.order=ids.length===2?[first,1-first]:first?[2,0,3,1]:[0,2,1,3];
 gmWatchPair(q);return s;
}
function gmWatchPair(q){
 const w=q.watch,fs=w.fighters; if(fs.length===2){q.side=w.order[w.cursor%2];q.round=1+Math.floor(w.cursor/2);q.duel=fs;q.enemy=fs[1-q.side];return;}
 while(fs[w.order[w.cursor%4]].hp<=0)w.cursor++;
 const actor=w.order[w.cursor%4];
 q.round=1+Math.floor(w.cursor/4);q.side=actor>>1;
 const target=(actor^2)^((q.round-1)%2);
 const enemy=fs[target].hp>0?fs[target]:fs[target^1];
 q.duel=q.side?[enemy,fs[actor]]:[fs[actor],enemy];q.enemy=enemy;
}
function gmWatchStep(s,rng=Math.random){
 const q=s.quest,w=q?.watch;if(!w||w.winner!==null)return false;
 const h=q.duel[q.side],e=q.duel[1-q.side];
 q.penalty=null;q.fx={kind:'focus'};
 tickDuelStatus(q,h,e);
 if(h.hp>0){
  if(!skipTurn(q,h))performMove(s,h,e,duelChoice(q,rng),rng);else q.fx={kind:'skip'};
  if(h.hp>0&&e.hp>0)detonate(h,q);
  if(h.hp>0)endDuelResponse(h,e);
 }
 for(const f of [h,e])if(f.hp<=0){f.hp=0;log(q,f.name+' выбывает.');}
 q.steps++;regen(w.fighters);
 if(w.fighters.length>2&&e.hp>0&&h.hp>0&&(e.stun||emptyQi(e))){
  tickDuelStatus(q,e,h);
  if(e.hp>0&&skipTurn(q,e)){detonate(e,q);endDuelResponse(e,h);q.steps++;regen(w.fighters);}
  else w.cursor++;
 }else w.cursor++;
 const score=w.fighters.length===2?w.fighters.map(f=>f.hp/f.maxHp):[0,2].map(start=>w.fighters.slice(start,start+2).reduce((n,f)=>n+f.hp/f.maxHp,0));
 if(score.includes(0)||q.steps>=300)w.winner=score[0]===score[1]?-1:score[0]>score[1]?0:1;
 else gmWatchPair(q);
 return true;
}
function tickDuelStatus(q,h,e){const dot=protectedDamage(h,(h.wound?h.woundDamage:0)+(h.burn?h.burnDamage:0)+(h.bleed||0)*8+(h.venomDmg||0));h.venomDmg=0;if(dot){h.hp=Math.max(0,h.hp-dot);log(q,h.name+' · '+(h.wound?'Рана −'+h.woundDamage+' HP. ':'')+(dot>(h.wound?h.woundDamage:0)?'Другие эффекты −'+(dot-(h.wound?h.woundDamage:0))+' HP.':''));}for(const k of ['wound','burn'])if(h[k])h[k]--;if(h.drain){const d=Math.min(12,h.qi);h.qi-=d;e.qi=Math.min(100,e.qi+d);h.drain--;}}
function endDuelResponse(h,e){endQuick(h);endResponse(e);e.guard=0;
 if(h.effects.regen){h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.08));h.effects.regen--;}
 for(const k of ['mark','weak','seal','lock','tag','fracture','smoke'])if(h[k])h[k]--;
}
function freshSkill(h,e){
 const ef=h.skill.eff;
 if(ef==='heal')return h.hp<stats(h).hp*.9;
 if(ef==='barrier'||ef==='reflect'||ef==='frenzy')return !h.effects[ef];
 if(ef==='stun')return (e.stunUsed||0)<3&&!e.stun;
 if(ef==='drain')return e.qi>=15;
 if(ef==='pierce')return true;
 return !e[({charge:'burn',bomb:'charge'})[ef]||ef];
}
// AI supplies are local to the combatant. Never spend the career party's items.
function supplied(row){
 return !!(row.strength>=70||row.proFace||row.sevenRank||row.rank==='S+'||['pros','arbiters','renegades','seven'].includes(row.group)||
 /^(pro-|arb|ren|agent|spectre$)/.test(row.id||'')||/ренегат|агент бюро|арбитр/i.test(row.faction||row.name||''));
}
function botQuick(q,h,rng){
 if(!h.botKit||h.quickSpent||h.hp<=0)return;
 const used=h.usedQuick??=[];
 let id;
 if(h.hp<=.68*h.maxHp&&!used.includes('stim'))id='stim';
 else if(!h.noQi&&!h.lock&&!h.effects?.seal&&!h.ult&&h.qi>=30&&h.qi<SUPER&&!used.includes('batt')&&(h.botCast||h.hp<h.maxHp*.8))id='batt';
 else if(!used.includes('ins')&&(h.ult||h.qi>=SUPER||rng()<.65))id='ins';
 if(!id)return;
 used.push(id);
 let result;
 if(id==='ins'){
  if(h.weapon)h.effects.ins=1;
  else h.damage=Math.round(h.damage*1.15);
  result='урон +15%';
 }else{
  const stat=id==='stim'?'hp':'qi',before=h[stat];
  h[stat]=stat==='hp'?Math.min(h.maxHp,h.hp+Math.round(.12*h.maxHp)):Math.min(100,h.qi+25);
  result='+'+(h[stat]-before)+(stat==='hp'?' HP':' Ци');
 }
 log(q,h.name+' использует «'+CONSUMABLES.find(x=>x.id===id).name+'» · '+result);
}
function botStance(q,h,e,a){
 const danger=(!e.ult&&e.qi>=60&&!e.lock)||h.hp<=h.maxHp*.32;
 const key=danger&&!e.stun&&!e.skipped?'def':a==='attack'&&(h.weapon?.type!=='sword'||e.hp<e.maxHp*.4)?'rage':a==='super'?'def':h.stance==='bal'&&a==='attack'?'rage':'bal';
 if(key!==h.stance){h.stance=key;log(q,h.name+' · стойка «'+STANCES[key].name+'»');}
}
function duelChoice(q,rng){
 const h=q.duel[q.side],e=q.duel[1-q.side],discount=h.weapon.type==='ring'?5:0;
 const bot=q.watch||q.turn==='boss';
 if(bot)botQuick(q,h,rng);
 const canCast=!h.lock&&!h.noQi&&!h.stun,free=canCast&&!h.effects.seal;
 let a='attack';
 if(free&&!h.ult&&h.qi>=SUPER-discount)a='super';
 else if(h.charge&&guardPercent(h.defUses)>=90&&h.qi<30)a='guard';
 else if(free&&h.qi>=SKILL-discount&&freshSkill(h,e)&&
   (h.ult||!h.botCast||h.hp<h.maxHp*.28||e.hp<=stats(h).damage*.7))a='skill';
 else if(canCast&&(h.ult||!free)&&!h.seal&&h.qi>=QI_BLAST-discount)a='qi';
 else if(canCast&&!h.ult&&h.qi<30&&e.guard>=60)a='focus';
 if(a==='skill')h.botCast=true;
 if(bot)botStance(q,h,e,a);
 return a;
}
function duelAuto(s,rng=Math.random){if(s.quest.watch)return gmWatchStep(s,rng);return duelAction(s,duelChoice(s.quest,rng),rng);}
/* Городская жизнь v7. Числа экономики — тестовые предложения, см. docs/CITY_V7.md. */
const CITIES={Америка:{name:'Нью-Йорк',view:'Манхэттен и залив',accent:'#55cdea'},Европа:{name:'Берлин',view:'бульвары и башня Конкорда',accent:'#e9c985'},Север:{name:'Москва',view:'река и индустриальный центр',accent:'#9dc9ed'},Корея:{name:'Сеул',view:'река и экраны Звёздной Серии',accent:'#d6a5ff'},Азия:{name:'Пекин',view:'сады и научные башни',accent:'#92d4b0'}};
const HOUSING=[
 {tier:1,name:'Квартира в Пригороде',art:'room',price:0,desc:'3 действия в неделю. Поездка в город или Бюро стоит 1 действие.'},
 {tier:2,name:'Люкс в Городе',art:'suite',price:4500,desc:'3 действия в неделю. Поездки в город и Бюро бесплатны.'},
 {tier:3,name:'Пентхаус в Центре',art:'penthouse',price:12000,desc:'4 действия в неделю. Поездки в город и Бюро бесплатны.'}
];
const FOODS=[
 ['chocolate','Шоколадка',1,35],['candy','Конфета',1,25],['apple','Яблоко',1,30],
 ['sandwich','Сэндвич',2,75],['croissant','Круассан с начинкой',2,65],['ration','Сухпаёк',2,70],
 ['ramen','Острый рамен',3,180],['dumplings','Домашние пельмени',3,195],['burger','Двойной бургер',4,270],['tacos','Такос с говядиной',4,250],['bibimbap','Пибимпап',5,360],
 ['steak','Стейк со спаржей',6,510],['sushi','Сет «Тихий океан»',5,390],['grill','Гриль «Два берега»',6,540],['crab','Камчатский краб',7,750],['duck','Утка по-пекински',7,700]
].map(([id,name,value,price],i)=>({id,name,value,price,cafe:i>=6,tile:i<6?i:i-6}));
function refreshMeals(h,week){
 if(h.mealWeek!==week){h.satiety=0;h.mealWeek=week;}
 h.fridge=(h.fridge||[]).filter(x=>x.expires>week);
 const legacy={power:'ration',vitality:'sandwich',insight:'apple'};
 for(const [key,id] of Object.entries(legacy)){
  const count=Number(h.foodStock?.[key]||0)+(h.food===key?1:0);
  if(count>0)h.fridge.push({id,count,expires:week+2});
  if(h.missionFood===key)h.satiety=Math.max(h.satiety,key==='insight'?1:2);
 }
 delete h.food;delete h.foodStock;delete h.missionFood;
}
function eatMeal(h,f){h.satiety=Math.max(h.satiety,f.value);}
const NEGATIVE_EFFECTS=['weak','seal','vulnerable','wound','burn','bleed','poison','venomDmg','drain','mark','frost','stun','fatigue'];
function cityState(s){s.party.forEach(h=>{h.homes=h.homes||{};h.location=h.location||'home';h.deposits=h.deposits||[];h.credit=!!h.credit;refreshMeals(h,s.week);});if(!s.mall)mallStock(s);else if(!s.mall.mixed){s.mall.weapons=s.mall.weapons.slice(0,2);s.mall.jackets=s.mall.jackets.slice(0,1);s.mall.mixed=true};return s;}
function homeTier(s,h=s.party[s.active]){const old=h.homes?.[s.region];return old===1?2:old||1;}
function actionLimit(s,h=s.party[s.active]){return homeTier(s,h)===3?4:3;}
function availableCoins(h){return h.coins+(h.credit?5000:0);}
function spend(s,h,amount){if(!Number.isSafeInteger(amount)||amount<0)throw Error('Некорректная цена');if(availableCoins(h)<amount)throw Error('Не хватает крипты или кредитного лимита');h.coins-=amount;}
function baseHero(s){if(s.quest)throw Error('Доступно только вне миссии и боя');return s.party[s.active];}
function navigate(s,view){const h=baseHero(s),home=['room','shelf','gear','computer','loadout'].includes(view),city=['city','board','shop','cafe','club','lore','tournaments','housing','park','bank','casino'].includes(view);if(!home&&!city)throw Error('Адрес не найден');if(s.weekPhase==='preparation'&&city&&view!=='shop')throw Error('Сначала завершите подготовку к миссии');if(city&&s.weekPhase==='tournaments'&&view!=='tournaments')throw Error('Сначала завершите турниры недели');if(city&&h.location!=='city'&&s.weekPhase!=='preparation'&&s.weekPhase!=='tournaments'){if(homeTier(s,h)<2){if(h.actions<1)throw Error('Поездка из пригорода требует 1 действие. Завершите ход недели.');h.actions--;}h.location='city';}if(home)h.location='home';s.view=view;return s;}
function buyHome(s,tier){const h=baseHero(s),lot=HOUSING.find(x=>x.tier===tier);if(!lot||tier<=homeTier(s,h))throw Error('Выберите квартиру лучше текущей');spend(s,h,lot.price);h.homes[s.region]=tier;if(tier===3&&s.weekPhase==='actions'&&!h.weekDone)h.actions++;return s;}
function mallItem(rng,slot,tier,type){const fixed=()=>.37,item=genGear(rng,slot,tier,type);item.variant=0;item.power=([0,2,7,13,22][tier])+(tier===4?0:rand(rng,[1,3,4,5,1][tier]));if(tier===4){item.affixes=rollAffixes(fixed,slot,4,0);}const factor=slot==='jacket'?1.18:({sword:1.15,ring:1.08,katana:1.2,daggers:1,spear:1.1})[item.type];item.price=Math.round(([150,550,1400,3200,6500][tier]+item.power*25)*factor/10)*10;return item;}
function mallStock(s,rng=Math.random){const pool=WEAPONS.map(w=>w.id),quality=()=>{const v=rng();return v<.48?0:v<.88?1:v<.988?2:v<.999?3:4;};s.mall={week:s.week||1,mixed:true,weapons:[],jackets:[]};
 for(let i=0;i<3;i++){
  const w=rng()<.5;
  (w?s.mall.weapons:s.mall.jackets).push(mallItem(rng,w?'weapon':'jacket',quality(),w?pool.splice(rand(rng,pool.length),1)[0]:undefined))
 }
 return s}
function buyMall(s,slot,index,to){
 const h=baseHero(s),it=['weapons','jackets'].includes(slot)&&Number.isInteger(index)&&s.mall?.[slot]?.[index];
 if(!it)throw Error('Лот недоступен');
 const out=delivery(h,to);spend(s,h,it.price);out.push(it);s.mall[slot][index]=null;return s
}
function buyFood(s,id){
 const h=baseHero(s),f=FOODS.find(x=>x.cafe&&x.id===id);
 if(!f)throw Error('Блюдо не найдено');
 refreshMeals(h,s.week);spend(s,h,f.price);eatMeal(h,f);return s;
}
function buyFoodStock(s,id){
 const h=baseHero(s),f=FOODS.find(x=>!x.cafe&&x.id===id);
 if(!f)throw Error('Продукт не найден');
 refreshMeals(h,s.week);spend(s,h,f.price);
 const expires=s.week+2,b=h.fridge.find(x=>x.id===id&&x.expires===expires);
 if(b)b.count++;else h.fridge.push({id,count:1,expires});return s;
}
function selectFoodStock(s,id){
 const h=baseHero(s),f=FOODS.find(x=>!x.cafe&&x.id===id);
 refreshMeals(h,s.week);
 const b=h.fridge.find(x=>x.id===id&&x.count>0);
 if(!b||!f)throw Error('Нет в холодильнике');
 if(!--b.count)h.fridge.splice(h.fridge.indexOf(b),1);
 eatMeal(h,f);return s;
}
function auctionState(s,rng=Math.random){const a=s.auction||(s.auction={enabled:true,lots:[],serial:0,week:0,last:''});a.lots=a.lots||[];a.serial=a.serial||0;if(a.week===s.week)return a;const week=s.week||1;
 for(const l of [...a.lots]){if(l.owner!=null){const h=s.party[l.owner];if(!h){a.lots=a.lots.filter(x=>x!==l);continue;}const ref=l.item.price||[35,100,250,650,1600][l.item.tier||0],chance=Math.min(.85,.55*ref/Math.max(1,l.price));if(a.enabled&&a.week>0&&rng()<chance){h.coins+=Math.floor(l.price*.95);a.last=l.item.name+' продан · '+Math.floor(l.price*.95)+' крипты';a.lots=a.lots.filter(x=>x!==l);continue;}if(l.expires<=week){h.bag.push(l.item);a.lots=a.lots.filter(x=>x!==l);}}else if(l.expires<=week||!a.enabled)a.lots=a.lots.filter(x=>x!==l);}
 a.week=week;if(a.enabled){const sellers=['NEXUS','IRIS','RAVEN','KIRA','ZERO','VARG'];while(a.lots.filter(x=>x.owner==null).length<8){const v=rng(),tier=v<.4?1:v<.84?2:v<.99?3:4,slot=rng()<.5?'weapon':'jacket',type=WEAPONS[rand(rng,WEAPONS.length)].id,item=mallItem(rng,slot,tier,type);a.lots.push({id:'lot-'+(++a.serial),owner:null,seller:sellers[rand(rng,sellers.length)],item,price:Math.ceil(item.price*(1.55+rng()*.75)),expires:week+2});}}
 return a;}
function toggleAuction(s){baseHero(s);const a=auctionState(s);a.enabled=!a.enabled;if(!a.enabled)a.lots=a.lots.filter(l=>l.owner!=null);else{a.week=0;auctionState(s);}return s;}
function auctionList(s,index,price){const h=baseHero(s),a=auctionState(s);if(!Number.isSafeInteger(price)||price<1||price>1000000||!Number.isInteger(index)||!h.bag[index])throw Error('Выберите предмет и корректную цену');const item=h.bag.splice(index,1)[0];a.lots.push({id:'lot-'+(++a.serial),owner:s.active,seller:h.name,item,price,expires:s.week+2});return s;}
function auctionBuy(s,id,to){const h=baseHero(s),a=auctionState(s),l=a.lots.find(x=>x.id===id);if(!l||l.owner===s.active)throw Error('Лот недоступен');const out=delivery(h,to);spend(s,h,l.price);if(l.owner!=null&&s.party[l.owner])s.party[l.owner].coins+=Math.floor(l.price*.95);out.push(l.item);a.lots=a.lots.filter(x=>x!==l);return s;}
function auctionRemove(s,id){const h=baseHero(s),a=auctionState(s),l=a.lots.find(x=>x.id===id&&x.owner===s.active);if(!l)throw Error('Лот недоступен');h.bag.push(l.item);a.lots=a.lots.filter(x=>x!==l);return s;}
function walkPark(s){const h=baseHero(s);if(h.actions<1)throw Error('Нужно 1 действие');h.actions--;for(const key of NEGATIVE_EFFECTS){delete h.effects[key];if(key in h)h[key]=0;}delete h.effects.rage;return s;}
function bankCredit(s,enabled=true){const h=baseHero(s);if(!enabled&&h.coins<0)throw Error('Сначала погасите долг');h.credit=!!enabled;return s;}
function bankDeposit(s,amount){const h=baseHero(s);amount=Number(amount);if(!Number.isSafeInteger(amount)||amount<1||amount>h.coins)throw Error('Во вклад можно внести только собственную крипту, целое положительное число');h.coins-=amount;h.deposits.push({principal:amount,start:s.week,due:s.week+10,status:'active'});return s;}
function settleDeposits(s){for(const h of s.party)for(const d of h.deposits||[])if(d.status==='active'&&d.due<=s.week){d.payout=Math.floor(d.principal*1.2);h.coins+=d.payout;d.status='paid';d.paidWeek=s.week;}}
function playCasino(s,game,bet,choice={},rng=Math.random){const h=baseHero(s);bet=Number(bet);if(!Number.isSafeInteger(bet)||bet<1||bet>5000)throw Error('Ставка: целое число от 1 до 5000');if(!['slot','roulette'].includes(game))throw Error('Игра не найдена');if(game==='roulette'&&(!['red','black'].includes(choice.color)||!Number.isInteger(Number(choice.number))||Number(choice.number)<0||Number(choice.number)>99))throw Error('Выберите цвет и число 0–99');if(h.coins<bet)throw Error('Для игры нужны собственные средства');let result;if(game==='roulette'){const roll=rng(),color=roll<.45?'red':roll<.9?'black':'green',number=rand(rng,100),multiplier=color===choice.color?(number===Number(choice.number)?10:2):0;result={game,color,number,multiplier};}else{const reels=[rand(rng,5),rand(rng,5),rand(rng,5)],unique=new Set(reels).size;result={game,reels,multiplier:unique===1?10:unique===2?1:0};}const payout=bet*result.multiplier;h.coins+=payout-bet;s.casinoResult={...result,hero:s.active,bet,payout,net:payout-bet};return s;}
function normalizeActive(s){const q=s.quest;if(!q||q.teams||!q.squad?.length)return s;const valid=q.squad.filter(i=>s.party[i]),living=valid.filter(i=>s.party[i].hp>0);if(!valid.includes(s.active)||q.stage==='battle'&&living.length&&s.party[s.active]?.hp<=0)s.active=living.find(i=>!q.acted?.includes(i))??living[0]??valid[0];return s;}
const MISSION_DETAILS={
 Америка:['На соседнем фасаде сменяются портреты участников регионального чемпионата. Курьер в форме команды придерживает вам дверь: до вечернего эфира город живёт обычной жизнью.','За защитным стеклом дежурный Бюро отмечает маршрут. Здесь помнят, почему официальные поединки переносят на арену: целая улица дороже любого спора.','Тёплый свет терминала ложится на мокрый асфальт. На экране новостей бегут результаты лиги, но ваш контракт ещё не стал заголовком.'],
 Европа:['За старым каменным фасадом гудят новые подъёмники. На вывеске клуба рядом дата основания и расписание матчей Конкорда.','У входа сохранили старую мозаику; над ней висит современный кристальный указатель Бюро. Сотрудник убирает чашку чая и освобождает вам проход.','Трамвай звенит за оградой. Прохожие спорят о турнирной сетке, пока вы заканчиваете дело, которого в афише нет.'],
 Север:['Над складскими крышами поднимается пар. Смена идёт к проходной, и кто-то машет вам перчаткой: Спектров здесь узнают по работе, а не по афишам.','Между заводскими корпусами устроили маленький сквер. На табло у проходной рядом с графиком смен висит расписание Континентальной лиги.','В окнах горит тёплый свет, рабочие ждут вечерний транспорт. Ваша задача — закончить дело так, чтобы их обычный день продолжился.'],
 Корея:['На фасаде торгового центра идёт повтор вчерашнего финала. Уличный экран отсчитывает время до нового эфира Звёздной Серии.','Дрон с рекламой проплывает над улицей. За стеклянными дверями сотрудники команды сворачивают съёмку, освобождая пространство для вашей работы.','Посетители ближайшего кафе на секунду отвлекаются от трансляции. История о вас может появиться в следующем выпуске, но сейчас важен контракт.'],
 Азия:['За воротами тихого сада видны лабораторные башни. Сотрудники несут кондукторы в защищённых футлярах: даже исследование Ци здесь начинается с осторожности.','Пахнет чаем и нагретым металлом. Техник проверяет приборы, а с открытой площадки слышен размеренный счёт тренирующихся Спектров.','Солнце ложится на черепичные крыши между новыми корпусами. На проходной горит кристальный знак Бюро, дальше снова начинается обычный город.']};
function missionDetail(s){const q=s.quest;if(!q?.missionId||q.storyNodes)return '';const n=storyNode(s);if(n?.camp)return 'Браслеты подавления превращают даже сильного Спектра в обычного работника. Здесь меряют время сменами, а имена за воротами заменяют суммами наград. Не каждый заключённый готов ждать освобождения.';if(q.rank===4)return ['Сведения об операции не появятся в открытой сетке Бюро. Там, где заканчиваются официальные матчи, команды и корпорации сводят счёты без свидетелей.','Вы помните Прецедент Острова: поединок Спектров за пределами арены может стать бедствием. Даже здесь важны не только победа, но и те, кто окажется рядом.','Камень лишь пробуждает Ци. Ни Бюро, ни самые богатые команды до сих пор не могут объяснить, почему откликается один человек из ста тысяч.'][q.storyIndex%3];const list=MISSION_DETAILS[s.region]||MISSION_DETAILS.Америка;return list[(q.storyIndex+Number(q.missionId.slice(1)||0))%list.length];}

return {draftOrder,enterDraft,signSeason,configureLeague,settleClubWeek,PAY68,CIRCUIT_PRIZE,CONTRACT_PAY,chooseTarget,dTitles,dOffer,dTake:s=>dNext(s,"take"),trophyRecord,coachPrice,coach,FEES,STONES,forgeItems,grade,packSize,unpack,gems,qiRate,actionLimit,stockCount,repeatableGM,useWardrobe,DAILY_LEVELS,circuitFace,circuits,circuitRows,circuitDue,bookCircuit,attackLabel,gmWatchRoster,gmWatchStart,gmWatchStep,gmRoster,gmStart,START_COATS,recruit,registerKit,registerPower,signEntry,chooseLeague,graduate,auctionState,toggleAuction,auctionList,auctionBuy,auctionRemove,buyFoodStock,selectFoodStock,weeklyMissionBoard,startIntroduction,upcomingMatch,battleArena,calendarDate,CAREER_LEVELS,MISSION_RATING,STRENGTH_STATUSES,DAILY_STRENGTH_CAP,TOURNAMENT_STRENGTH_CAP,MAX_STRENGTH,strengthInfo,careerRank,careerInfo,enableCareer,growStrength,ratingChange,ladderView,ladderOpponent,playImmediate,skillInfo,initiative,guardPercent,blockedItem,activeLook,PORTRAITS,appearance,narrateFight,CITIES,HOUSING,FOODS,homeTier,availableCoins,spend,navigate,buyHome,mallItem,mallStock,buyMall,buyFood,walkPark,bankCredit,bankDeposit,playCasino,normalizeActive,missionDetail,storyDC,duelItem,TOURNAMENTS,createTournament,joinTournament,unjoinTournament,prepareTournaments,finishTournamentWeek,startTournamentMatch,continueTournament,surrenderTournament,WORLD,campaignOffer,storyCheck,storyChoice,storyAdvance,storyNode,storyBattleEnd,newsAction,issueLicense,testParty,enemyObjects,attackObject,offerSettlement,settlement,offer,ROLE_SKILLS,NARRATIONS,challengeSkill,enroll,cancelEnrollment,finishTurn,readyHero,nextSeason,APPROACHES,CHALLENGES,missionBricks,challengeBonus,challengeSelect,challengeRoll,challengeContinue,worldChoice,EFFECTS,ICONS,ITEMS,BAGS,bagOf,SITUATIONS,choose,migrate,setSkills,buy,buyPack,moveItem,transfer,useItem,autoStep,gear,jacket,squadParty,VERSION,REGIONS,RANKS,WEAPONS,RARITIES,STANCES,SCENES,NPCS,BEASTS,AFFIXES,CONSUMABLES,WEAPON_PRICE,ORANGE_NAMES,newGame,board,start,roll,select,stance,action,boss,win,fail,leave,abandon,advance,tournament,activity,nextDay,equip,stats,mods,regionDesc,alive,genGear,affixText,affixMods,addCons,buyCons,buyWeapon,shopStock,useCons,evacuate,dropLoot,lootSlots,rankOf,sharpen,reroll,buyOrange,awardCup,renameItem,LEGENDARY,LORE_NOTES,ORANGE_PRICE};
});
