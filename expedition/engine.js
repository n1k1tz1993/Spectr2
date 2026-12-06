/* Spectr2 cooperative expedition rules v2 — под Библию мира v1.11.
   Чистые переходы: UI и тесты делят этот движок. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Expedition=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=3;

/* ==== РЕГИОНЫ (библия §9): роль + механические модификаторы ==== */
const REGIONS=[
 {label:'Америка',league:'Объединённая Ассоциация Спектров',role:'Коммерция',desc:'Неоновые витрины мира. Крипты много не бывает.',mods:{coins:1.2,fame:1,loot:0,train:1,intel:0}},
 {label:'Европа',league:'Европейский Конкорд',role:'Клубы и школа',desc:'Мастерство прежде славы. Тренировки дают больше опыта.',mods:{coins:1,fame:1,loot:0,train:1.5,intel:0}},
 {label:'Север',league:'Континентальная лига',role:'Индустрия',desc:'Суровая школа и мощная инфраструктура. Находки лучше.',mods:{coins:1,fame:1,loot:1,train:1,intel:0}},
 {label:'Корея',league:'Звёздная Серия',role:'Медиа и звёзды',desc:'Здесь слава дороже крипты.',mods:{coins:1,fame:1.5,loot:0,train:1,intel:0}},
 {label:'Азия',league:'Азиатская лига',role:'Наука и дисциплина',desc:'Измеряют то, что другие ощущают. +1 ко всем проверкам.',mods:{coins:1,fame:1,loot:0,train:1,intel:1}},
];
/* ==== РАНГИ (библия §4, §10): D–S; S — сюжетный резерв, не выдаётся ==== */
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
 reaction:{name:'Реакция',slot:'jacket',min:1,max:2,fmt:v=>`+${v} ко всем проверкам`},
 might:{name:'Мощь',slot:'jacket',min:1,max:5,fmt:v=>`+${v} к урону`},
};
const AFFIX_N=[0,1,2,3,3];
const ORANGE_NAMES={weapon:['Звезда рассвета','Эхо бездны'],jacket:['Световой панцирь','Ночная эгида']};
/* Пулы имён по качеству: генератор берёт случайное из 5 (оранжевый — уникальные имена) */
const NAME_POOLS=[
 ['Новичка','Ученика','Послушника','Подмастерья','Странника'],
 ['Солдата','Ополченца','Рекрута','Служивого','Гарнизонного'],
 ['Офицера','Стражника','Капитана','Инструктора','Ветерана'],
 ['Бойца','Военного','Гладиатора','Чемпиона','Титана'],
];
/* ==== РАСХОДНИКИ (переработка): покупаются за крипту, в бою на активного героя ==== */
const CONSUMABLES=[
 {id:'stab', name:'Стабилизатор Ци', price:25, desc:'+40 Ци активному герою'},
 {id:'med',  name:'Аптечка бойца', price:30, desc:'+35% HP активному герою'},
 {id:'neut', name:'Нейтрализатор', price:35, desc:'снимает оглушение и лечит +15% HP'},
 {id:'adr',  name:'Адреналин Бюро', price:60, desc:'активный герой ходит ещё раз в этом раунде'},
 {id:'drone',name:'Маячок подкрепления', price:80, desc:'дрон Бюро лечит всю партию на +15% HP'},
 {id:'sos',  name:'Экстренный вызов', price:120, desc:'эвакуация: миссия провалена, но рюкзак и снаряжение сохранены'},
];
const EFFECTS = [   // эффекты обычной способности: игрок придумывает любую способность и даёт ей один из них
  ['stun', 'Оглушение', '45% шанс, что соперник пропустит следующий ход'],
  ['pierce', 'Пробой', 'Игнорирует Защиту и Защитную стойку, урон +20%'],
  ['drain', 'Иссушение', '−21 Ци у соперника, +9 Ци себе'],
  ['wound', 'Рана', 'Соперник 3 хода теряет по 2,2% HP'],
  ['heal', 'Восстановление', 'Лечит 6% HP'],
  ['barrier', 'Барьер', 'Щит 6,4% HP на 3 хода соперника, пока не разобьют'],
  ['mark', 'Метка', 'Соперник 2 хода получает +50% урона'],
  ['weak', 'Ослабление', 'Соперник 2 хода наносит −34% урона'],
  ['reflect', 'Отражение', '50% урона следующей атаки соперника возвращается ему'],
  ['seal', 'Печать', 'Удар +30%. Соперник 3 хода не может применять способности, удар Ци и разрушительную'],
  ['frenzy', 'Натиск', 'Следующие 3 хода серии ударов наносят +40% урона'],
  ['charge', 'Заряд', 'Вешает на соперника заряд: после его следующего хода — взрыв примерно на половину удара способности. Защита в этот ход блокирует взрыв, как обычный удар'],
];
const ICONS=['✦','⚡','🔥','❄','☄','☯','◆','✹','🌀','🗡','🛡','👁','🐉','🌙','☀','💀'];
const ITEMS=[...CONSUMABLES,{id:'grenade',name:'Рудная граната',desc:'Предмет старого сохранения: 8% HP противника'},{id:'rope',name:'Трос',desc:'На проверке ситуации: пройти без риска'},{id:'scanner',name:'Сканер Ци',desc:'На проверке ситуации: подготовить путь'},{id:'suppressor',name:'Подавитель Ци',desc:'Перед боем: урон противника −20%'}];
const PACK_PRICES=[0,50,120,240,420,700];
const WEAPON_PRICE=[30,70,140,300,600];
const STANCES={
 bal:{name:'Баланс', color:'#53a9ff',hits:1,mul:1,   taken:1.10},
 rage:{name:'Агрессия',color:'#ff5d70',hits:5,mul:.25, taken:1.25},
 def:{name:'Защита', color:'#56d5a0',hits:1,mul:.70, taken:.75},
};
/* Типы контрактов (библия §10): охота на зверя / спасение */
const BEASTS=[['Кристальный страж',4],['Хищник руды',6],['Пеплогрив',6],['Тварь гавани',4]];
const BEAST_FINAL=['Альфа-зверь',7];
const RENEGADES=[['Ренегат «Пепел»',5],['Элитный Спектр «Ноль»',5]];
const RENEGADE_FINAL=['Лидер ренегатов',7];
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
function setSkills(s,i,skill,ultimate){if(s.quest)throw Error('Способности меняются только в шкафу на базе');const h=s.party[i];if(!h||!EFFECTS.some(e=>e[0]===skill.eff)||!ICONS.includes(skill.icon)||!ICONS.includes(ultimate.icon))throw Error('Выберите способность и значки');h.skill={eff:skill.eff,name:String(skill.name).trim().slice(0,40)||EFFECTS.find(e=>e[0]===skill.eff)[1],icon:skill.icon};h.ultimate={name:String(ultimate.name).trim().slice(0,40)||'Спектральный разлом',icon:ultimate.icon};}
function inventoryAllowed(s){if(s.quest&&s.quest.stage==='battle')throw Error('Передача и упаковка недоступны в бою');}
function buy(s,id){if(s.quest)throw Error('Магазин доступен на базе');const h=s.party[s.active],it=ITEMS.find(x=>x.id===id);if(!it)throw Error('Нет такого предмета');if(h.coins<it.price)throw Error('Недостаточно крипты');h.coins-=it.price;h.storage.push(id);}
function buyPack(s){if(s.quest)throw Error('Рюкзак покупается на базе');const h=s.party[s.active];if(h.capacity>=6)throw Error('Уже максимальный рюкзак');const price=PACK_PRICES[h.capacity];if(h.coins<price)throw Error('Недостаточно крипты');h.coins-=price;h.capacity++;}
function moveItem(s,index,toPack){inventoryAllowed(s);if(s.quest)throw Error('Шкаф остался на базе');const h=s.party[s.active],from=toPack?h.storage:h.pack,to=toPack?h.pack:h.storage;if(!Number.isInteger(index)||!from[index])throw Error('Предмет уже перемещён');if(toPack&&to.length>=h.capacity)throw Error('Рюкзак заполнен');to.push(from.splice(index,1)[0]);}
function transfer(s,index,target){inventoryAllowed(s);const from=s.party[s.active],to=s.party[target];if(!to||to===from)throw Error('Выберите другого героя');if(s.quest?.squad&&(!s.quest.squad.includes(s.active)||!s.quest.squad.includes(target)))throw Error('Герой остался на базе');if(s.quest?.groups&&s.quest.groups[s.active]!==s.quest.groups[target])throw Error('Герои находятся в разных группах');if(!Number.isInteger(index)||!from.pack[index])throw Error('Предмет недоступен');if(to.pack.length>=to.capacity)throw Error('Рюкзак получателя заполнен');to.pack.push(from.pack.splice(index,1)[0]);}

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
function genGear(rng,slot,tier,type=null){tier=Math.max(0,Math.min(4,tier));let item;if(slot==='weapon'){type=type||pick(rng,WEAPONS).id;item=gear(type,tier,tier===4?rand(rng,2):0);}else item=jacket(tier,tier===4?rand(rng,2):0);if(tier<4){const base=slot==='weapon'?(WEAPONS.find(x=>x.id===item.type)||WEAPONS[0]).name:'Куртка';item.name=base+' '+pick(rng,NAME_POOLS[tier]);}
 item.affixes=rollAffixes(rng,slot,tier,item.variant);if(tier===4&&slot==='weapon')item.affixes.forEach(a=>{a.value=AFFIXES[a.id].max;});return item;}
function affixText(item){return (item.affixes||[]).map(a=>{const d=AFFIXES[a.id];return d.name+' — '+d.fmt(a.value);});}
function affixMods(h){const m={dmgPct:0,critPct:0,lifeOnHit:0,venom:0,sunder:0,capacitor:0,hunter:0,execute:0,takenPct:0,dodge:0,block:0,reaction:0,might:0};for(const src of [h.weapon,h.jacket]){(src.affixes||[]).forEach(a=>{const v=a.value;switch(a.id){case 'brutality':m.dmgPct+=v;break;case 'sharp':m.critPct+=v;break;case 'vampiric':m.lifeOnHit+=v;break;case 'venom':m.venom+=v;break;case 'sunder':m.sunder+=v;break;case 'capacitor':m.capacitor+=v;break;case 'hunter':m.hunter+=v;break;case 'executioner':m.execute+=v;break;case 'stability':m.takenPct+=v;break;case 'dodge':m.dodge+=v;break;case 'block':m.block+=v;break;case 'reaction':m.reaction+=v;break;case 'might':m.might+=v;break;}});}return m;}
function stats(h){const w=WEAPONS.find(x=>x.id===h.weapon.type)||WEAPONS[0],t=h.weapon.tier,j=h.jacket.tier,level=Math.floor(h.xp/60),might=(h.jacket.affixes||[]).reduce((a,x)=>a+(x.id==='might'?x.value:0),0);return {constitution:20+j*6,hp:220+j*45+level*5,damage:Math.round((w.damage+t*7+level*2+might+(h.weapon.sharpen||0))*(h.weapon.variant?1.06:1)*(h.weapon.legendary?1.15:1)),defense:8+j*4+(h.jacket.variant?6:0),crit:Math.min(70,w.crit+t*2+(h.weapon.variant?5:0)),critDamage:w.critDamage+t*10,qi:100,reaction:(h.jacket.affixes||[]).reduce((a,x)=>a+(x.id==='reaction'?x.value:0),0)};}
function hero(name,type,skin){const h={name,skin,xp:0,coins:0,fame:0,weapon:gear(type),jacket:genGear(Math.random,'jacket',0),bag:[],actions:3,storage:[],pack:[],capacity:1,skill:{eff:'stun',name:'Сотрясающий удар',icon:'⚡'},ultimate:{name:'Спектральный разлом',icon:'✹'},effects:{}};const st=stats(h);h.hp=st.hp;h.qi=50;h.stance='bal';h.defUses=0;h.guard=0;h.stun=0;h.fatigue=0;h.ult=false;return h;}
function newGame(names,types,region,skins,mode){if(names.length<3||names.length>6)throw Error('Нужно от 3 до 6 игроков');if(!REGIONS.some(r=>r.label===region))throw Error('Выберите регион');const st={version:VERSION,mode:mode||'hotseat',region,day:1,week:1,weekPhase:'actions',registration:null,shop:null,stones:0,cups:[],lore:[],worldShift:0,season:1,worldBalance:{bureau:0,corporations:0,underground:0},party:names.map((n,i)=>hero(String(n).trim().slice(0,24)||'Спектр '+(i+1),types[i]||'sword',skins?skins[i]:i%4)),active:0,view:'room',board:[],quest:null,event:null,history:[],notice:'Партия собралась. Бюро ждёт первого отчёта.'};shopStock(st);return st;}


/* Библия 2.0 + решение автора: один итоговый эффект, без штрафов за каждую попытку. */
const ROLE_SKILLS={persuasion:'Убеждение',tech:'Техника',stealth:'Скрытность',observation:'Наблюдательность',athletics:'Атлетика',knowledge:'Знания'};
const defaultRoles=()=>Object.fromEntries(Object.keys(ROLE_SKILLS).map(k=>[k,1]));
function setRoleSkills(s,idx,values){if(s.quest)throw Error('Навыки распределяются на базе');const keys=Object.keys(ROLE_SKILLS);if(!s.party[idx]||keys.some(k=>!Number.isInteger(values[k])||values[k]<0||values[k]>3)||keys.reduce((n,k)=>n+values[k],0)!==6)throw Error('Распределите ровно 6 очков, от 0 до 3 на навык');s.party[idx].roleSkills=Object.fromEntries(keys.map(k=>[k,values[k]]));}
function roleBonus(s,idx,key){return (s.party[idx].roleSkills||defaultRoles())[key]||0;}
function challengeSkill(scene,approach){if(approach==='force')return 'athletics';if(approach==='persuasion'&&scene===3)return 'knowledge';if(approach==='stealth'&&scene===4)return 'observation';return approach;}
function enroll(s,index,squad){if(s.quest||s.weekPhase==='preparation')throw Error('Запись сейчас закрыта');if(!s.board[index]||!Array.isArray(squad)||squad.length<3||squad.length>6||new Set(squad).size!==squad.length||squad.some(i=>!Number.isInteger(i)||!s.party[i]))throw Error('Выберите миссию и 3–6 участников');s.registration={offer:{...s.board[index]},squad:[...squad]};s.view='room';return s;}
function cancelEnrollment(s){if(s.quest||s.weekPhase==='preparation')throw Error('Подготовка уже началась');s.registration=null;return s;}
function finishTurn(s,idx){if(s.quest||s.weekPhase==='preparation')throw Error('Сейчас идёт миссия или подготовка');if(!s.party[idx])throw Error('Нет героя');s.party[idx].actions=0;s.party[idx].weekDone=true;if(s.party.every(h=>h.weekDone||h.actions===0)){if(s.registration){s.weekPhase='preparation';s.preparationIndex=0;s.active=s.registration.squad[0];s.view='loadout';}else nextDay(s);}else{s.active=s.party.findIndex(h=>!h.weekDone&&h.actions>0);}return s;}
function readyHero(s){if(s.weekPhase!=='preparation'||!s.registration)throw Error('Подготовка не началась');s.preparationIndex++;if(s.preparationIndex<s.registration.squad.length){s.active=s.registration.squad[s.preparationIndex];s.view='loadout';return s;}const reg=s.registration;s.board.push(reg.offer);s.launching=true;try{start(s,s.board.length-1,reg.squad);}finally{delete s.launching;s.board.pop();}s.quest.weekly=true;s.registration=null;s.weekPhase='mission';return s;}
const NARRATIONS=[
 'Вертолёт оставляет отряд на площадке у станции. Внизу видны служебные входы. Заказчик ждёт результата, но сначала нужно оценить обстановку.',
 'Вы проходите за первый рубеж. Шум транспорта остаётся позади. Впереди слышны голоса: следующая задача потребует совместного решения.',
 'Связь с диспетчером прерывается. Отряд останавливается у следующего прохода и сверяет маршрут. Решите, кто поведёт остальных.',
 'Пройденная часть пути остаётся за спиной. До цели ближе, но ресурсы уже не те. Проверьте товарищей перед следующим шагом.',
 'Вы достигаете последнего участка маршрута. Теперь от вашего решения зависит, с каким результатом отряд вернётся в Бюро.'
];
const APPROACHES={persuasion:'Убеждение',tech:'Техника',stealth:'Скрытность',force:'Сила'};
const CHALLENGES=[
 {title:'Пост охраны',text:'Охрана перекрыла нужный проход. Отряду нужно попасть внутрь.',bonus:'У следующего врага −10% HP',penalty:'Следующий враг начинает с +20 Ци',good:'enemyHp',bad:'enemyQi',fight:true},
 {title:'Условия заказчика',text:'Заказчик сомневается, стоит ли доверять отряду груз. Найдите способ договориться.',bonus:'Каждому участнику +20 крипты',penalty:'Отряд теряет только дополнительную оплату этой сцены',good:'coins',bad:'fee',fight:false},
 {title:'Тихий маршрут',text:'На пути патруль. Нужно провести отряд к цели, не подняв тревогу.',bonus:'Каждому участнику +20 Ци к следующему бою',penalty:'Последний проверявший герой начинает следующий бой с −20 Ци',good:'partyQi',bad:'heroQi',fight:true},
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
function challengeBonus(s,idx){const power=h=>stats(h).damage+stats(h).defense+stats(h).hp/10;const avg=squadParty(s).reduce((n,h)=>n+power(h),0)/squadParty(s).length;return Math.max(0,Math.min(4,Math.floor((power(s.party[idx])/avg-1)*4)));}
function enterBrick(s,reveal=false){const q=s.quest,b=q.bricks[q.brickIndex];q.challenge=null;if(b&&q.weekly&&!reveal){q.stage='narration';return;}
 if(!b){q.stage='complete';q.turn='none';pay(s,RANKS[q.rank].reward,10+q.rank*5,RANKS[q.rank].fame);if(q.rank===4){s.worldShift=(s.worldShift||0)+1;s.worldBalance=s.worldBalance||{bureau:0,corporations:0,underground:0};s.worldBalance[q.allegiance||'bureau']++;}return;}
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
 if(effect==='med'){if(h.pack.length<h.capacity)h.pack.push('med');else{c.result+=' Рюкзак заполнен: аптечка оставлена на месте.';}}
 if(effect==='hp')h.hp=Math.max(1,h.hp-Math.round(stats(h).hp*.15));
 if(effect==='fee')c.result+=' Основная награда миссии и деньги героев сохранены.';
}
function challengeRoll(s,value,rng=Math.random){const q=s.quest,c=q?.challenge;if(q?.stage!=='challenge'||!c||c.resolved||c.hero===null||!c.approach)throw Error('Сначала выберите героя и подход');
 const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');
 const skill=challengeSkill(c.scene,c.approach),bonus=roleBonus(s,c.hero,skill),ok=v===20||(v!==1&&v+bonus>=q.dc);c.used.push(c.hero);c.attempts.push({hero:c.hero,approach:c.approach,skill,roll:v,bonus,ok});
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
function offer(rank,rng=Math.random){const r=RANKS[rank],scene=rand(rng,SCENES.length),type=rng()<.5?'hunt':'rescue';return {rank,scene,type,title:SCENES[scene][0],dc:r.dc,minis:1+rand(rng,2),elite:rng()<.15+rank*.12,final:rng()<.70,npc:rand(rng,NPCS.length),timer:r.timer};}
function board(s,rng=Math.random){s.board=RANKS.slice(0,4).map((_,i)=>offer(i,rng));if(s.party.some(h=>h.xp>=600)&&rng()<.35)s.board[3]=offer(4,rng);return s;}

/* ==== БОЙ ====
   Структура раунда (по решению автора): КАЖДЫЙ живой герой делает ход,
   только после этого противник отвечает. Оглушение противника работает,
   но он адаптируется: после 3-го стана — иммунитет. */
function resetFighter(h){h.hp=stats(h).hp;h.qi=50;h.stance='bal';h.defUses=0;h.guard=0;h.stun=0;h.fatigue=0;h.ult=false;h.resUsed=false;h.adrRound=-1;h.shield=0;h.effects={};}
function alive(s){return squadParty(s).filter(h=>h.hp>0);}
function squadParty(s){const q=s.quest;return q&&q.squad?q.squad.map(i=>s.party[i]):s.party;}
function randOwner(s,rng){const q=s.quest;return q&&q.squad?q.squad[rand(rng,q.squad.length)]:rand(rng,s.party.length);}
function start(s,i,squad=null,rng=Math.random){if(typeof squad==='function'){rng=squad;squad=null;}if(s.quest)throw Error('Сначала завершите текущий контракт');if(!s.board[i])throw Error('Контракт недоступен');
 if(squad==null)squad=s.party.map((_,x)=>x);
 if(squad.length<3||squad.length>s.party.length)throw Error('Отряд: от 3 участников');
 if(new Set(squad).size!==squad.length||squad.some(x=>!Number.isInteger(x)||!s.party[x]))throw Error('Состав отряда некорректен');
 if(!s.launching&&squad.some(x=>s.party[x].actions<1))throw Error('Нужно по одному действию каждого участника отряда');
 const o=s.board[i];squad.forEach(x=>{if(!s.launching)s.party[x].actions--;resetFighter(s.party[x]);});
 s.quest={...o,kind:'bureau',squad,stage:'intro',roller:squad[rand(rng,squad.length)],roll:null,success:null,battleIndex:0,round:1,turn:'party',acted:[],log:[],earned:0,paid:0,loot:null,drops:[]};s.view='quest';s.active=squad[0];s.notice='';if(o.rank===0)s.quest.title='Документы Бюро';s.quest.bricks=missionBricks(o.rank,rng);s.quest.brickIndex=0;s.quest.success=null;return s;}
function roll(s,value,rng=Math.random){const q=s.quest;if(q?.stage==='challenge')return challengeRoll(s,value,rng);if(!q||!['check','sceneCheck'].includes(q.stage)||q.roll!==null)throw Error('Проверка уже выполнена или недоступна');const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');const h=s.party[q.roller];q.roll=v;q.bonus=Math.min(4,Math.floor(h.xp/100))+mods(s).intel+affixMods(h).reaction;const dc=q.stage==='sceneCheck'?12:q.dc;const ok=v===20||(v!==1&&v+q.bonus>=dc);q.rerolled=false;if(q.stage==='sceneCheck'){q.nextRisk=ok?.8:1.1;q.result=ok?'Вы подготовили путь: у следующего врага на 20% меньше урона.':'Попытка подняла тревогу: следующий враг наносит на 10% больше урона.';q.stage='sceneResult';}else q.success=ok;return s;}
function enemy(s,final=false){const q=s.quest,r=RANKS[q.rank],elite=!final&&q.elite&&q.battleIndex===0;const scaled=1+(squadParty(s).length-3)*.22;let hp=Math.round(r.hp*scaled*(final?1.45:elite?1.12:1));if(!q.bricks&&q.battleIndex===0&&q.success)hp=Math.round(hp*.85);const pool=q.type==='hunt'?BEASTS:RENEGADES;const fin=q.type==='hunt'?BEAST_FINAL:RENEGADE_FINAL;const base=final?fin:elite?['Элитный Спектр «Ноль»',5]:pool[q.battleIndex%pool.length];return {name:base[0],sprite:base[1],hp,maxHp:hp,qi:0,damage:Math.round(r.dmg*(final?1.12:1)),armor:12+q.rank*3,bleed:0,stun:0,stunUsed:0,final};}
function beginBattle(s,final=false){const q=s.quest;if(!q)throw Error('Нет контракта');q.enemy=enemy(s,final);if(q.nextEnemyHp){q.enemy.hp=q.enemy.maxHp=Math.round(q.enemy.hp*q.nextEnemyHp);delete q.nextEnemyHp;}if(q.nextEnemyQi){q.enemy.qi=q.nextEnemyQi;delete q.nextEnemyQi;}if(q.nextRisk){q.enemy.damage=Math.round(q.enemy.damage*q.nextRisk);delete q.nextRisk;}q.stage='battle';q.turn='party';q.round=1;q.acted=[];q.log=[];q.fx=null;squadParty(s).forEach(h=>{h.guard=0;h.defUses=0;h.ult=false;h.stun=0;h.fatigue=0;h.qi=Math.max(40,h.qi);h.resUsed=false;h.adrRound=-1;h.shield=0;h.effects={};});if(q.nextPartyQi){squadParty(s).forEach(h=>h.qi=Math.min(100,h.qi+q.nextPartyQi));delete q.nextPartyQi;}if(q.nextHeroQi){const x=q.nextHeroQi;s.party[x.hero].qi=Math.max(0,s.party[x.hero].qi+x.amount);delete q.nextHeroQi;}if(!q.bricks&&q.battleIndex===0&&!q.success&&q.kind==='bureau'){squadParty(s).forEach(h=>h.hp=Math.max(1,h.hp-Math.round(stats(h).hp*.1)));q.log.push('Засада: каждый теряет 10% максимального HP.');}else if(!q.bricks&&q.battleIndex===0&&q.success&&q.kind==='bureau')q.log.push('Разведка удалась: у первого противника на 15% меньше HP.');if(q.type==='rescue')q.log.push('Спасательная операция: лимит '+RANKS[q.rank].timer+' раундов.');s.active=s.party.indexOf(alive(s)[0]);return s;}
function select(s,i){const q=s.quest;if(!Number.isInteger(i)||!s.party[i])return false;if(s.weekPhase==='preparation'&&i!==s.registration.squad[s.preparationIndex])return false;if(q&&q.squad&&!q.squad.includes(i))return false;if(q&&q.stage==='battle'&&(q.turn!=='party'||s.party[i].hp<=0||q.acted.includes(i)))return false;s.active=i;return true;}
function stance(s,key){if(s.quest?.acted?.includes(s.active))return false;if(!STANCES[key]||!s.quest||s.quest.stage!=='battle'||s.quest.turn!=='party')return false;s.party[s.active].stance=key;return true;}
function log(q,t){q.log.push(t);if(q.log.length>30)q.log.shift();}
function pay(s,coins,xp,fame=0){const m=mods(s),q=s.quest;coins=Math.round(coins*m.coins);fame=Math.round(fame*m.fame);squadParty(s).forEach(h=>{h.coins+=coins;h.xp+=xp;h.fame+=fame;});q.earned+=coins;}
function applyStun(e,logFn){e.stunUsed=(e.stunUsed||0)+1;if(e.stunUsed<=3){e.stun=1;logFn('Противник оглушён! Ответа в этом раунде не будет.');return true;}logFn('Противник адаптировался к оглушению — стан больше не действует.');return false;}
function hit(h,e,st,rng,quest){const m=affixMods(h);let dmg=st.damage*(1+m.dmgPct/100);const stance=STANCES[h.stance],total={dmg:0,crits:0,hits:0};
 for(let i=0;i<stance.hits;i++){const crit=rng()*100<(st.crit+m.critPct);let d=Math.round(dmg*stance.mul*(h.weapon.type==='sword'&&stance.hits===1?1.25:1)*(h.effects.frenzy?1.4:1)*(e.mark?1.5:1)*(crit?st.critDamage/100:1));
  if(quest&&quest.type==='hunt'&&m.hunter)d=Math.round(d*(1+m.hunter/100));
  if(m.execute&&e.hp<e.maxHp*.25)d=Math.round(d*(1+m.execute/100));
  const ignore=Math.min(1,(h.weapon.type==='spear'?.5:0)+m.sunder/100);const armor=e.armor*(1-ignore);
  d=Math.max(1,Math.round(d-armor*(crit?0:1)));total.dmg+=d;total.hits++;if(crit)total.crits++;
  if(m.venom)e.venomDmg=(e.venomDmg||0)+Math.round(d*m.venom/100);}
 if(h.weapon.type==='daggers'&&total.crits>0&&e.bleed<3)e.bleed=Math.min(3,e.bleed+total.crits);
 if(m.lifeOnHit)h.hp=Math.min(stats(h).hp,h.hp+Math.round(total.dmg*m.lifeOnHit/100));
 if(m.capacitor)h.qi=Math.min(st.qi,h.qi+m.capacitor);
 e.hp-=total.dmg;return total;}
function action(s,a,rng=Math.random){const q=s.quest;if(!q||q.stage!=='battle'||q.turn!=='party')return false;const h=s.party[s.active],e=q.enemy,st=stats(h);if(!squadParty(s).includes(h))throw Error('Герой не в отряде');if(!h||h.hp<=0)throw Error('Герой выведен из боя');if(q.acted.includes(s.active))throw Error('Этот герой уже сходил в этом раунде');const cost=h.weapon.type==='ring'?5:0;let fx={kind:a};if(h.stun||h.fatigue){if(h.stun)h.stun--;else{h.fatigue=0;h.qi=Math.min(100,h.qi+25);}log(q,h.name+' восстанавливается и пропускает действие.');finishAction(s);return true;}h.guard=0;const frenzy=h.effects.frenzy||0;
 if(a==='attack'){const t=hit(h,e,st,rng,q);h.qi=Math.min(st.qi,h.qi+12);log(q,`${h.name}: ${t.hits>1?t.hits+' ударов, ':''}${t.dmg} урона${t.crits?' ('+t.crits+' крит.)':''}.`);fx.total=t.dmg;}
 else if(a==='qi'){if(h.qi<QI_BLAST-cost)throw Error('Не хватает Ци');h.qi-=QI_BLAST-cost;let d=Math.round(st.damage*1.1*(h.weapon.type==='ring'?1.35:1));d=Math.max(1,d-Math.round(e.armor*.5));e.hp-=d;log(q,`${h.name}: удар Ци на ${d} (игнорирует половину защиты).`);fx.total=d;}
 else if(a==='skill'){if(h.qi<SKILL-cost)throw Error('Не хватает Ци');h.qi-=SKILL-cost;let d=Math.max(1,Math.round(st.damage*1.344*(h.skill.eff==='pierce'?1.2:h.skill.eff==='seal'?1.3:1)*(e.mark?1.5:1))-(h.skill.eff==='pierce'?0:e.armor));e.hp-=d;applySkill(h,e,rng,q);log(q,h.name+': '+h.skill.name+', '+d+' урона.');fx.total=d;}
 else if(a==='super'){if(h.qi<SUPER-cost||h.ult)throw Error('Супер недоступен');h.qi-=SUPER-cost;h.ult=true;let d=Math.max(1,Math.round(st.damage*2.5)-e.armor);e.hp-=d;log(q,`${h.name}: ${h.ultimate.name} — ${d} урона!`);fx.total=d;}
 else if(a==='guard'){h.qi=Math.min(100,h.qi+10);h.guard=60*Math.pow(.5,h.defUses);h.defUses++;log(q,`${h.name}: блок ${Math.round(h.guard)}%.`);}
 else if(a==='focus'){h.qi=Math.min(st.qi,h.qi+40);log(q,`${h.name}: концентрация (+40 Ци).`);}
 else return false;
 if(frenzy&&!(a==='skill'&&h.skill.eff==='frenzy'))h.effects.frenzy=Math.max(0,frenzy-1);if(h.qi===0)h.fatigue=1;q.fx=fx;
 if(e.hp<=0){win(s,rng);return true;}
 finishAction(s);return true;}
function finishAction(s){const q=s.quest;if(!q.acted.includes(s.active))q.acted.push(s.active);const next=alive(s).find(h=>!q.acted.includes(s.party.indexOf(h)));if(next)s.active=s.party.indexOf(next);else q.turn='boss';}
function applySkill(h,e,rng,q){const ef=h.skill.eff,st=stats(h);if(ef==='stun'&&rng()<.45)applyStun(e,t=>log(q,t));
if(ef==='drain'){const d=Math.min(21,e.qi);e.qi-=d;h.qi=Math.min(100,h.qi+9);if(d&&e.qi===0)applyStun(e,t=>log(q,t));}
if(ef==='wound')e.wound=3;if(ef==='heal')h.hp=Math.min(st.hp,h.hp+Math.round(st.hp*.06));
if(ef==='barrier'){h.effects.barrier=Math.max(h.effects.barrier||0,Math.round(st.hp*.064));h.effects.barT=3;}
if(ef==='mark')e.mark=3;if(ef==='weak')e.weak=2;if(ef==='reflect')h.effects.reflect=1;
if(ef==='seal')e.seal=3;if(ef==='frenzy')h.effects.frenzy=3;if(ef==='charge')e.charge=Math.round(st.damage*.704);
}
function boss(s,rng=Math.random){const q=s.quest;if(!q||q.stage!=='battle'||q.turn!=='boss')return false;const e=q.enemy;
 if(e.wound){e.hp-=Math.round(e.maxHp*.022);e.wound--;}if(e.bleed>0&&e.hp>0){const d=e.bleed*8;e.hp-=d;log(q,`Кровотечение: ${d} урона.`);}
 if(e.venomDmg>0){e.hp-=e.venomDmg;log(q,`Яд разъедает противника: ${e.venomDmg} урона.`);e.venomDmg=0;}
 if(e.hp<=0){win(s,rng);return true;}
 if(!alive(s).length){fail(s,'Партия выведена из боя.');return true;}
 if(e.stun>0){e.stun--;log(q,`${e.name} оглушён и пропускает ответ.`);q.fx={kind:'stun'};}
 else{
  const originalDamage=e.damage;if(e.weak)e.damage=Math.round(e.damage*.66);alive(s).forEach(h=>h.lastTaken=0);
  if(e.qi>=60&&!e.seal){e.qi=0;const targets=alive(s);let dealt=0;targets.forEach(h=>{let d=guardReduce(h,Math.round(e.damage*0.68));dealt+=dealToHero(h,d,rng,log.bind(null,q),e.name);});log(q,`${e.name} выпускает волну Ци по всей партии: суммарно ${dealt} урона.`);q.fx={kind:'boss',total:dealt};}
  else{const targets=alive(s);if(!targets.length){q.turn='party';return true;}const h=pick(rng,targets);let d=guardReduce(h,Math.max(1,Math.round(e.damage*(q.round%4===0?1.2:1))-stats(h).defense));d=dealToHero(h,d,rng,log.bind(null,q),e.name);if(q.round%4===0){h.stun=1;log(q,`${e.name} оглушает ${h.name} на следующий раунд (${d} урона).`);}else log(q,`${e.name} бьёт ${h.name}: ${d} урона.`);q.fx={kind:'boss',target:h.name,total:d};}
  e.qi=Math.min(100,e.qi+30);e.damage=originalDamage;alive(s).forEach(h=>{if(h.effects.reflect&&h.lastTaken){e.hp-=Math.round(h.lastTaken*.5);h.effects.reflect=0;}});
 }
 if(!alive(s).length){fail(s,'Партия выведена из боя.');return true;}
 if(e.charge){e.hp-=e.charge;e.charge=0;}['mark','weak','seal'].forEach(k=>{if(e[k])e[k]--;});squadParty(s).forEach(h=>{h.guard=0;if(h.effects.barT&&!--h.effects.barT)h.effects.barrier=0;});if(e.hp<=0){win(s,rng);return true;}q.round++;q.acted=[];q.turn='party';s.active=s.party.indexOf(alive(s)[0]);
 if(q.kind==='bureau'&&q.type==='rescue'&&q.round>RANKS[q.rank].timer){fail(s,'Время вышло: Бюро эвакуировало жертв без вас.');return true;}
 if(q.stage==='battle')q.log.push('— Раунд '+q.round+': ход каждого участника, затем ответ противника.');
 return true;}
function guardReduce(h,d){d=Math.round(d*STANCES[h.stance].taken);const m=affixMods(h);if(m.takenPct>0)d=Math.round(d*(1-m.takenPct/100));const g=h.guard||0;if(g>0)d=Math.max(1,Math.round(d*(1-g/100)));return d;}
function dealToHero(h,d,rng,logFn,name){const m=affixMods(h);
 if(m.dodge>0&&rng()*100<m.dodge){logFn(`${h.name} уклоняется от ${name}!`);return 0;}
 if(m.block>0&&rng()*100<m.block){const nd=Math.max(1,Math.round(d*.4));logFn(`${h.name} блокирует удар ${name}: ${nd} вместо ${d}.`);d=nd;}
 const absorbed=Math.min(d,h.effects.barrier||0);h.effects.barrier=Math.max(0,(h.effects.barrier||0)-absorbed);d-=absorbed;h.hp=Math.max(0,h.hp-d);h.lastTaken=d;return d;}
function win(s,rng=Math.random){const q=s.quest;if(!q||q.stage!=='battle')return false;const kind=q.type==='rescue'?1:0.5;pay(s,RANKS[q.rank].reward,10+q.rank*5,Math.max(1,Math.round(RANKS[q.rank].fame*kind)));q.turn='none';q.fx={kind:'win'};if(q.bricks){s.stones++;q.battleIndex++;if(q.enemy.final){dropLoot(s,rng);giveCons(s,rng);}q.challengeBattle=false;q.stage='brickComplete';return;}s.stones=(s.stones||0)+1;if(q.kind==='tournament'){q.battleIndex++;if(q.battleIndex<3){afterTournamentHeal(s);q.stage='tournamentLore';}else{if(q.official)awardCup(s,rng);giveCons(s,rng);q.stage='complete';pay(s,60,25,4);}return;}
 if(q.kind!=='tournament')log(q,'С босса выпал камень заточки.');
 if(q.enemy.final){s.stones++;giveCons(s,rng);if(q.kind==='tournament')awardCup(s,rng);if(q.rank===4){s.worldShift=(s.worldShift||0)+1;log(q,'Миссия S-ранга завершена. Баланс мира сместился ('+s.worldShift+').');}q.stage='complete';pay(s,RANKS[q.rank].reward,20,RANKS[q.rank].fame);return;}q.battleIndex++;if(q.battleIndex<q.minis){q.stage='interlude';}else{q.stage='encounter';dropLoot(s,rng);pay(s,20+q.rank*10,8,1);}}
/* ==== РАНГИ (для магазина Бюро): Мастер с 1000 опыта ==== */
function rankOf(h){const x=h.xp;return x>=1000?'Мастер':x>=600?'A':x>=300?'B':x>=100?'C':'D';}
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
 const type=left[0];const item=genGear(rng,'weapon',4,type);item.legendary=true;item.name=LEGENDARY[type];item.loreType=type;
 const owner=randOwner(s,rng);s.party[owner].bag.push(item);s.quest.drops=s.quest.drops||[];s.quest.drops.push({owner,item});
 unlockLore(s,type);log(s.quest,'Кубок региона завоёван! Легендарное оружие: '+item.name+' → '+s.party[owner].name+'. ('+s.cups.length+'/5) Заметка добавлена в Лор.');}
/* ==== КАМНИ: заточка +1..+10, переброс кубика ==== */
const SHARPEN_CAP=[0,10,5,5,0];
function sharpen(s){if(s.quest)throw Error('Заточка — только на базе');const h=s.party[s.active],w=h.weapon;
 if(w.tier===4)throw Error('Оранжевое оружие не затачивается');
 if((w.sharpen||0)>=SHARPEN_CAP[w.tier])throw Error('Достигнут предел заточки для этого класса (+'+SHARPEN_CAP[w.tier]+')');
 if((s.stones||0)<1)throw Error('Нет камней заточки');
 s.stones--;w.sharpen=(w.sharpen||0)+1;return s;}
function reroll(s,value,rng=Math.random){const q=s.quest;if(!q||q.stage!=='check'||q.roll===null)throw Error('Переброс недоступен');
 if(q.rerolled)throw Error('Переброс — 1 раз за проверку');
 if((s.stones||0)<1)throw Error('Нет камней заточки');
 const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');
 s.stones--;q.rerolled=true;q.roll=v;q.success=v===20||(v!==1&&v+(q.bonus||0)>=q.dc);return s;}
/* Таблица дропа: слоты открываются на 3/5/6 участников.
   S: фиолетовая 100%; вторая 50/50 синяя/фиолетовая; третья — синяя или зелёная. */
const LOOT_TABLE=[[[1,1]],[[1,1],[1,1]],[[2,1],[1,1],[1,1]],[[2,1],[2,1],[2,1]],null];
const SLOT_MIN=[3,5,6];
function lootSlots(rank,party,rng){const t=LOOT_TABLE[Math.min(4,rank)];const out=[];
 if(rank===4){if(party>=3)out.push(3);if(party>=5)out.push(rng()<.5?2:3);if(party>=6)out.push(rng()<.5?2:1);return out;}
 t.forEach(([tier,count],slot)=>{if(party>=SLOT_MIN[slot])for(let n=0;n<count;n++)out.push(tier);});return out;}
function dropOne(s,rng,tier){const q=s.quest;if(mods(s).loot&&tier<3&&rng()<.2)tier++;const item=genGear(rng,rng()<.5?'weapon':'jacket',tier);const owner=randOwner(s,rng);s.party[owner].bag.push(item);q.drops.push({owner,item});}
function giveCons(s,rng){const q=s.quest;const c=pick(rng,CONSUMABLES);const owner=randOwner(s,rng);addCons(s.party[owner],c.id);q.drops.push({owner,item:{name:'🧰 '+c.name,affixes:[],consumable:c.id}});}
function dropLoot(s,rng){const q=s.quest;q.drops=q.drops||[];for(const tier of lootSlots(q.rank,squadParty(s).length,rng))dropOne(s,rng,tier);}
function afterTournamentHeal(s){const r=s.quest.official?.35:.15;squadParty(s).forEach(h=>{if(h.hp>0)h.hp=Math.min(stats(h).hp,Math.round(h.hp+stats(h).hp*r));});}
/* ==== ОТКЛЮЧКА (библия §11): потеря всего несённого ==== */
function fail(s,reason){const q=s.quest;if(!q||['complete','defeat'].includes(q.stage))return;q.stage='defeat';q.reason=reason;q.turn='none';squadParty(s).forEach(h=>{if(q.kind==='bureau'&&q.rank>0){h.pack=[];h.weapon=gear(h.weapon.type);h.jacket=genGear(Math.random,'jacket',0);}resetFighter(h);});log(q,q.rank===0&&q.kind==='bureau'?'Поручение отменено. Вещи сохранены.':q.kind==='tournament'?'Нокаут на арене. Снаряжение сохранено.':'Отключка партии: потеряны рюкзаки и надетое снаряжение. Шкаф и деньги сохранены.');return s;}
function leave(s){const q=s.quest;if(!q||!['complete','defeat','decision'].includes(q.stage))return false;s.history.unshift({day:s.day,title:q.title,result:q.stage==='defeat'?('Отключка: '+(q.reason||'партия выведена из боя')):'Успех',coins:q.earned,fame:0});s.quest=null;s.view='room';s.board=[];if(q.weekly)nextDay(s);return s;}
function abandon(s){if(!s.quest)return false;fail(s,'Отряд покинул операцию без экстренного вызова.');return s;}
const SITUATIONS=[
 {title:'Закрытый проход',text:'За технической дверью слышны шаги. Можно открыть её тихо или пройти в обход.',safe:'Обойти: без проверки, следующий враг наносит на 10% больше урона',test:'Открыть тихо · d20'},
 {title:'Генератор защиты',text:'Генератор питает защиту впереди. Есть время отключить его или пройти дальше.',safe:'Продолжить: обычный бой',test:'Отключить генератор · d20'},
 {title:'Перекрытая лестница',text:'Путь перекрыт. Можно расчистить проход или выбрать длинный маршрут.',safe:'Длинный путь: без проверки, следующий враг наносит на 10% больше урона',test:'Расчистить проход · d20'}
];
function situation(s){const q=s.quest;q.situation=q.battleIndex%SITUATIONS.length;q.stage='situation';q.choice=null;q.roll=null;q.roller=q.squad[q.battleIndex%q.squad.length];}
function choose(s,key){const q=s.quest;if(!q||q.stage!=='situation'||q.choice)throw Error('Выбор недоступен');if(!['safe','test'].includes(key))throw Error('Неизвестный выбор');q.choice=key;if(key==='test')q.stage='sceneCheck';else{q.nextRisk=q.situation===1?1:1.1;q.result=SITUATIONS[q.situation].safe;q.stage='sceneResult';}return s;}
function advance(s){const q=s.quest;if(!q)return false;
 if(q.stage==='narration'){enterBrick(s,true);return true;}if(q.bricks&&q.stage==='brickComplete'){nextBrick(s);return true;}if(q.bricks&&q.stage==='intro'){enterBrick(s);return true;}if(q.bricks&&q.stage==='errand'){pay(s,10,4,0);nextBrick(s);return true;}if(q.stage==='challengeResult'){challengeContinue(s);return true;}if(q.stage==='intro')q.stage='check';
 else if(q.stage==='check'&&q.roll!==null){if(q.success&&!q.stoneAwarded){s.stones++;q.stoneAwarded=true;}q.stage='outcome';}
 else if(q.stage==='outcome'||q.stage==='sceneResult')beginBattle(s);
 else if(q.stage==='interlude')situation(s);
 else if(q.stage==='encounter')q.stage=q.final?'decision':'complete';
 else if(q.stage==='decision')beginBattle(s,true);
 else if(q.stage==='tournamentLore')beginBattle(s,q.battleIndex===2);
 else return false;return true;}
/* ==== АУТСОРС-ТУРНИР (библия §6–7): официальный — с наблюдателем ==== */
function tournament(s,official=true){if(s.weekPhase==='preparation')throw Error('Сначала завершите подготовку');if(s.quest)throw Error('Сначала завершите текущий контракт');if(s.party.some(h=>h.actions<1))throw Error('Нужно по одному действию каждого участника');const fee=official?15:0;if(official&&s.party.some(h=>h.coins<fee))throw Error('Официальный турнир требует '+fee+' крипты с участника (оплата наблюдателя)');s.party.forEach(h=>{h.actions--;if(official)h.coins-=fee;resetFighter(h);});s.quest={kind:'tournament',official,rank:Math.min(1,s.party[0]?1:0),scene:3,type:'hunt',title:official?'Аутсорс-турнир · официальный матч':'Аутсорс-турнир · без наблюдателя',dc:10,minis:2,elite:true,final:true,npc:0,stage:'tournamentLore',battleIndex:0,round:1,turn:'party',acted:[],log:[official?'Наблюдатель Бюро в особой форме занял место у арены. Бой пойдёт на очки.':'Без наблюдателя Бюро этот матч юридически не состоится. Просто драка.'],earned:0,paid:0,loot:null,drops:[]};s.view='quest';s.active=0;return s;}
function activity(s,kind,value,rng=Math.random){if(s.quest||s.weekPhase==='preparation')throw Error('Активности доступны в течение недели');const h=s.party[s.active];if(!h||h.actions<1)throw Error('Нужно 1 действие');const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');h.actions--;const dc={train:12,rest:8,mail:10}[kind]||10;const ok=v===20||(v!==1&&v+mods(s).intel+affixMods(h).reaction>=dc);let xp=ok?12:4,coins=ok?20:5;if(kind==='train')xp=Math.round(xp*mods(s).train);coins=Math.round(coins*mods(s).coins);h.xp+=xp;h.coins+=coins;s.event={name:{train:'Тренировка',rest:'Отдых',mail:'Разбор почты'}[kind],roll:v,dc,ok,xp,coins};return s;}
function nextSeason(s){if(s.quest||s.registration||s.weekPhase==='preparation')throw Error('Сначала завершите задание и вернитесь на базу');const season=s.season||1;s.history.unshift({day:s.day,season,title:'Сезон '+season,result:'Сезон завершён: временное влияние сброшено',balance:{...(s.worldBalance||{bureau:0,corporations:0,underground:0})},worldShift:s.worldShift||0});s.season=season+1;s.worldShift=0;s.worldBalance={bureau:0,corporations:0,underground:0};board(s);return s;}
function nextDay(s){if(s.weekPhase==='preparation')throw Error('Закончите подготовку');if(s.quest)throw Error('Завершите операцию');s.day++;s.week=(s.week||1)+1;s.weekPhase='actions';s.party.forEach(h=>{h.actions=3;h.weekDone=false;if(h.hp>0)h.hp=Math.min(stats(h).hp,h.hp+30);});if(!s.quest){board(s);if(!s.shop||s.shop.day!==s.day)shopStock(s);}return s;}
function addCons(h,id,qty=1){for(let i=0;i<qty;i++)h.storage.push(id);}
function buyCons(s,id){if(s.quest)throw Error('Магазин доступен только на базе');const c=CONSUMABLES.find(x=>x.id===id);const h=s.party[s.active];if(!c)throw Error('Нет такого товара');const price=Math.round(c.price*mods(s).coins);if(h.coins<price)throw Error('Не хватает крипты');h.coins-=price;addCons(h,id);return s;}
function buyWeapon(s,i){if(s.quest)throw Error('Магазин доступен только на базе');const h=s.party[s.active];const item=s.shop.weapons[i];if(!item)throw Error('Уже продано');const price=Math.round(WEAPON_PRICE[item.tier]*mods(s).coins);if(h.coins<price)throw Error('Не хватает крипты');h.coins-=price;h.bag.push(item);s.shop.weapons.splice(i,1);return s;}
const ORANGE_PRICE={weapon:2500,jacket:3000};
function shopStock(s,rng=Math.random){s.shop={day:s.day,weapons:[genGear(rng,'weapon',Math.min(2,1+Math.floor(s.day/4))),genGear(rng,'weapon',Math.min(3,1+Math.floor(s.day/6)))],orangeW:genGear(rng,'weapon',4),orangeJ:genGear(rng,'jacket',4)};return s;}
function buyOrange(s,slot){if(s.quest)throw Error('Магазин доступен только на базе');const h=s.party[s.active];if(rankOf(h)!=='Мастер')throw Error('Требуется ранг «Мастер» (1000+ опыта). У '+h.name+' — '+rankOf(h));const item=slot==='W'?s.shop.orangeW:s.shop.orangeJ;if(!item)throw Error('Лот распродан');
 const price=ORANGE_PRICE[item.slot];if(h.coins<price)throw Error('Не хватает крипты: нужно '+price);h.coins-=price;h.bag.push(item);if(slot==='W')s.shop.orangeW=null;else s.shop.orangeJ=null;return s;}
function useCons(s,idx,id){const q=s.quest,h=s.party[idx];if(!q||q.stage!=='battle'||q.turn!=='party'||!squadParty(s).includes(h)||h.hp<=0)throw Error('Предмет сейчас недоступен');const pi=h.pack.indexOf(id);if(pi<0)throw Error('Нет в рюкзаке');if(q.acted.includes(idx)&&id!=='adr')throw Error('Герой уже сходил');if(id==='adr'){if(h.adrRound===q.round||!q.acted.includes(idx))throw Error('Адреналин — после своего хода, один раз за раунд');h.adrRound=q.round;q.acted=q.acted.filter(i=>i!==idx);s.active=idx;}
else{if(h.stun&&id!=='neut'&&id!=='sos')throw Error('Герой оглушён');if(id==='med'){if(h.hp>=stats(h).hp)throw Error('HP уже полны');h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.35));}else if(id==='stab'){if(h.qi>=100)throw Error('Ци уже полна');h.qi=Math.min(100,h.qi+40);h.fatigue=0;}else if(id==='neut'){h.stun=0;h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.15));}else if(id==='drone')alive(s).forEach(x=>x.hp=Math.min(stats(x).hp,x.hp+Math.round(stats(x).hp*.15)));else if(id==='sos')evacuate(s);else if(id==='grenade')q.enemy.hp=Math.max(0,q.enemy.hp-Math.round(q.enemy.maxHp*.08));else throw Error('Неизвестный расходник');s.active=idx;if(q.stage==='battle')finishAction(s);}
h.pack.splice(pi,1);log(q,h.name+': '+ITEMS.find(c=>c.id===id).name);if(q.stage==='battle'&&q.enemy.hp<=0)win(s);return s;}
function evacuate(s){const q=s.quest;q.stage='defeat';q.reason='Эвакуация по экстренному вызову: рюкзаки и снаряжение сохранены.';q.turn='none';return s;}
function equip(s,i){const h=s.party[s.active],item=h.bag[i];if(!item)throw Error('Предмет не найден');if(item.consumable)throw Error('Расходники не надеваются');if(s.quest)throw Error('Нельзя менять снаряжение во время контракта');h.bag.splice(i,1);h.bag.push(item.slot==='weapon'?h.weapon:h.jacket);if(item.slot==='weapon')h.weapon=item;else h.jacket=item;h.hp=Math.min(h.hp,stats(h).hp);return s;}
function migrate(s){if(!s||!Array.isArray(s.party)||s.party.length<3||s.party.length>6)throw Error('Некорректное сохранение');if(s.version>VERSION)throw Error('Нужна новая версия игры');s.region=({Россия:'Север',Китай:'Азия'})[s.region]||s.region;s.week=s.week||s.day||1;s.weekPhase=s.weekPhase||'actions';s.registration=s.registration||null;s.stones=s.stones||0;s.cups=s.cups||[];s.lore=s.lore||[];s.worldShift=s.worldShift||0;s.season=s.season||1;s.worldBalance=s.worldBalance||{bureau:0,corporations:0,underground:0};s.mode=s.mode||'hotseat';s.party.forEach(h=>{h.roleSkills=h.roleSkills||defaultRoles();h.storage=h.storage||[];h.pack=h.pack||[];h.capacity=h.capacity||1;h.fame=h.fame||0;h.effects=h.effects||{};h.skill=h.skill||{eff:'stun',name:'Сотрясающий удар',icon:'⚡'};h.ultimate=h.ultimate||{name:'Спектральный разлом',icon:'✹'};(h.bag||[]).filter(x=>x.consumable).forEach(x=>addCons(h,x.consumable,x.qty||1));h.bag=(h.bag||[]).filter(x=>!x.consumable);h.storage=h.storage.map(id=>id==='qi'?'stab':id);h.pack=h.pack.map(id=>id==='qi'?'stab':id);});if(!s.shop)shopStock(s);if(s.quest){const q=s.quest;q.squad=q.squad||s.party.map((_,i)=>i);q.acted=q.acted||[];q.drops=q.drops||[];q.log=q.log||[];q.type=q.type||'hunt';if(q.kind==='bureau'&&q.rank===0&&!q.bricks&&!['complete','defeat'].includes(q.stage)){q.bricks=[{kind:'errand'}];q.brickIndex=0;q.stage='errand';q.turn='none';}else if(q.stage==='clue')situation(s);}s.version=VERSION;return s;}
function autoStep(s,rng=Math.random){const q=s.quest;if(!q||q.stage!=='battle')return false;if(q.turn==='boss')return boss(s,rng);const h=alive(s).find(x=>!q.acted.includes(s.party.indexOf(x)));if(!h){q.turn='boss';return true;}s.active=s.party.indexOf(h);h.stance='bal';if(!h.stun&&h.hp<stats(h).hp*.35&&h.pack.includes('med')){useCons(s,s.active,'med');return true;}return action(s,!h.ult&&h.qi>=70?'super':h.qi>=25?'skill':'attack',rng);}
function useItem(s,index){const h=s.party[s.active],id=h.pack[index];if(!id)throw Error('Нет предмета');const q=s.quest;if(q&&q.stage!=='battle'){if(['rope','scanner'].includes(id)&&['situation','sceneCheck'].includes(q.stage)){q.nextRisk=.8;q.result='Снаряжение помогло подготовить путь: урон следующего противника −20%.';q.stage='sceneResult';}else if(id==='suppressor'&&['outcome','sceneResult','decision'].includes(q.stage)&&!q.nextRisk)q.nextRisk=.8;else throw Error('Этот предмет применяется в бою или подходящей ситуации');h.pack.splice(index,1);return s;}return useCons(s,s.active,id);}
return {offer,ROLE_SKILLS,NARRATIONS,setRoleSkills,roleBonus,challengeSkill,enroll,cancelEnrollment,finishTurn,readyHero,nextSeason,APPROACHES,CHALLENGES,missionBricks,challengeBonus,challengeSelect,challengeRoll,challengeContinue,worldChoice,EFFECTS,ICONS,ITEMS,PACK_PRICES,SITUATIONS,choose,migrate,setSkills,buy,buyPack,moveItem,transfer,useItem,autoStep,gear,jacket,squadParty,VERSION,REGIONS,RANKS,WEAPONS,RARITIES,STANCES,SCENES,NPCS,BEASTS,AFFIXES,CONSUMABLES,WEAPON_PRICE,ORANGE_NAMES,newGame,board,start,roll,select,stance,action,boss,win,fail,leave,abandon,advance,tournament,activity,nextDay,equip,stats,mods,regionDesc,alive,genGear,affixText,affixMods,addCons,buyCons,buyWeapon,shopStock,useCons,evacuate,dropLoot,lootSlots,rankOf,sharpen,reroll,buyOrange,awardCup,renameItem,LEGENDARY,LORE_NOTES,ORANGE_PRICE};
});
