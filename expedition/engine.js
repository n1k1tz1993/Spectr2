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
function impulseLabel(name){return String(name??'').trim().slice(0,40)||'Импульс';}
function assignFaces(t){
 // Preserve valid faces before allocating replacements. Never spend a combat RNG roll.
 const used=new Set(),pending=[];
 for(const p of t.participants){
  const h=p.fighter;
  if(!h)continue;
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
  if(t.participants)assignFaces(t);
  for(const p of t.participants||[])fix(p.fighter);
 }
 const q=s.quest;
 if(!q)return;
 const tour=s.tournaments.find(t=>t.id===q.tournamentId);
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
{id:'med',name:'Стимулятор',price:30,desc:'Восстанавливает 40% максимального HP. Тратит действие.'},
{id:'stab',name:'Батарея Ци',price:25,desc:'Восстанавливает 50 Ци. Тратит действие.'},
{id:'rage',name:'Зелье ярости',price:45,desc:'На 3 следующих своих атаки урон +40%; до конца эффекта входящий урон +25%.'},
{id:'leech',name:'Зелье жизненного удара',price:40,desc:'Следующая прямая атака лечит на 70% реально нанесённого урона. Серия считается одной атакой.'},
{id:'neut',name:'Очищающее зелье',price:35,desc:'Снимает все негативные эффекты с владельца, включая оглушение, усталость и уязвимость от зелья ярости.'},
{id:'smoke',name:'Дымовая шашка',price:55,desc:'На 3 ответа враг наносит −25% урона, а владелец получает +25% к 3 следующим атакам. Можно применить перед боем.'}
];
const EFFECTS=[
['stun','Оглушение','Урон 25%. 70% шанс пропуска ответа; после трёх успешных оглушений иммунитет.'],
['pierce','Пробой','Прямой удар 140% без брони. На 3 ответа снижает броню врага на 40%.'],
['drain','Иссушение','Урон 25%. На 3 ответа забирает по 12 Ци врага и передаёт владельцу; только реально отнятая Ци.'],
['wound','Рана','Урон 25%. 4 ответа кровотечения по 60% силы владельца (не больше 4% HP врага за ответ).'],
['heal','Восстановление','Урона нет. Сразу 12% HP и ещё по 8% HP в течение 3 ответов.'],
['barrier','Барьер','Урона нет. Щит на 30% HP, сохраняется до 4 ответов или разрушения.'],
['mark','Метка','Урон 25%. Враг получает +35% прямого урона в течение 4 ответов.'],
['weak','Ослабление','Урон 25%. Враг наносит −35% урона в течение 4 ответов.'],
['reflect','Отражение','Урона нет. В течение 3 ответов возвращает 60% реально полученного урона.'],
['seal','Подавление','Урон 25%. На 4 ответа уменьшает урон вражеского Импульса на 50%; не запрещает действия.'],
['frenzy','Натиск','Урон 25%. Следующие 4 обычные атаки наносят +40% урона.'],
['charge','Горение','Урон 25%. На 4 ответа поджигает цель: по 55% силы владельца, игнорируя броню.']
];
const ICONS=['✦','⚡','🔥','❄','☄','☯','◆','✹','🌀','🗡','🛡','👁','🐉','🌙','☀','💀'];
const ITEMS=CONSUMABLES;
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
function setSkills(s,i,skill,ultimate,impulseName){if(s.quest)throw Error('Способности меняются только в шкафу на базе');const h=s.party[i];if(!h||!EFFECTS.some(e=>e[0]===skill.eff)||!ICONS.includes(skill.icon)||!ICONS.includes(ultimate.icon))throw Error('Выберите способность и значки');h.impulseName=impulseLabel(impulseName??h.impulseName);h.skill={eff:skill.eff,name:String(skill.name).trim().slice(0,40)||EFFECTS.find(e=>e[0]===skill.eff)[1],icon:skill.icon};h.ultimate={name:String(ultimate.name).trim().slice(0,40)||'Спектральный разлом',icon:ultimate.icon};}
function inventoryAllowed(s){if(s.quest&&s.quest.stage==='battle')throw Error('Передача и упаковка недоступны в бою');}
function buy(s,id){if(s.quest)throw Error('Магазин доступен на базе');const h=s.party[s.active],it=ITEMS.find(x=>x.id===id);if(!it)throw Error('Нет такого предмета');spend(s,h,it.price);h.storage.push(id);}
function buyPack(s){if(s.quest)throw Error('Рюкзак покупается на базе');const h=s.party[s.active];if(h.capacity>=6)throw Error('Уже максимальный рюкзак');const price=PACK_PRICES[h.capacity];spend(s,h,price);h.capacity++;}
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
function genGear(rng,slot,tier,type=null){tier=Math.max(0,Math.min(4,tier));if(tier===4)rng=()=>.37;let item;if(slot==='weapon'){type=type||pick(rng,WEAPONS).id;item=gear(type,tier,0);}else item=jacket(tier,0);if(tier<4){const base=slot==='weapon'?(WEAPONS.find(x=>x.id===item.type)||WEAPONS[0]).name:'Куртка';item.name=base+' '+pick(rng,NAME_POOLS[tier]);}
 if(tier===4)item.name=slot==='weapon'?({sword:'Монолит',ring:'Резонанс',katana:'Горизонт',daggers:'Близнецы',spear:'Меридиан'})[item.type]:'Куртка Авангард';item.affixes=rollAffixes(rng,slot,tier,item.variant);if(tier===4)item.power=22;if(tier===4&&slot==='weapon')item.affixes.forEach(a=>{a.value=AFFIXES[a.id].max;});return item;}
function affixText(item){return (item.affixes||[]).map(a=>{const d=AFFIXES[a.id];return d.name+' — '+d.fmt(a.value);});}
function affixMods(h){const m={dmgPct:0,critPct:0,lifeOnHit:0,venom:0,sunder:0,capacitor:0,hunter:0,execute:0,takenPct:0,dodge:0,block:0,reaction:0,might:0};for(const src of [h.weapon,h.jacket]){(src.affixes||[]).forEach(a=>{const v=a.value;switch(a.id){case 'brutality':m.dmgPct+=v;break;case 'sharp':m.critPct+=v;break;case 'vampiric':m.lifeOnHit+=v;break;case 'venom':m.venom+=v;break;case 'sunder':m.sunder+=v;break;case 'capacitor':m.capacitor+=v;break;case 'hunter':m.hunter+=v;break;case 'executioner':m.execute+=v;break;case 'stability':m.takenPct+=v;break;case 'dodge':m.dodge+=v;break;case 'block':m.block+=v;break;case 'reaction':m.reaction+=v;break;case 'might':m.might+=v;break;}});}return m;}
function stats(h){const w=WEAPONS.find(x=>x.id===h.weapon.type)||WEAPONS[0],t=h.weapon.tier,j=h.jacket.tier,level=Math.floor(h.xp/60),might=(h.jacket.affixes||[]).reduce((a,x)=>a+(x.id==='might'?x.value:0),0);return {constitution:20+j*6,hp:Math.round((220+j*45+level*5+(h.jacket.power||0)*3)*(h.missionFood==='vitality'?1.15:1)),damage:Math.round((w.damage+t*7+level*2+might+(h.weapon.sharpen||0)+(h.weapon.power||0))*(h.weapon.variant?1.06:1)*(h.weapon.legendary?1.15:1)*(h.missionFood==='power'?1.1:1)*(h.coins<0?.6:1)),defense:8+j*4+(h.jacket.power||0)+(h.jacket.variant?6:0),crit:Math.min(70,w.crit+t*2+(h.weapon.variant?5:0)),critDamage:w.critDamage+t*10,qi:100,reaction:(h.jacket.affixes||[]).reduce((a,x)=>a+(x.id==='reaction'?x.value:0),0)};}
function hero(name,type,skin){const h={name,skin:activeLook(skin),portrait:0,impulseName:'Импульс',xp:0,coins:0,fame:0,weapon:gear(type),jacket:genGear(Math.random,'jacket',0),bag:[],actions:3,storage:[],pack:[],capacity:1,skill:{eff:'stun',name:'Сотрясающий удар',icon:'⚡'},ultimate:{name:'Спектральный разлом',icon:'✹'},effects:{}};const st=stats(h);h.hp=st.hp;h.qi=50;h.stance='bal';h.defUses=0;h.guard=0;h.stun=0;h.fatigue=0;h.ult=false;return h;}
function newGame(names,types,region,skins,mode){if(names.length<1||names.length>6)throw Error('Нужно от 1 до 6 игроков');if(!REGIONS.some(r=>r.label===region))throw Error('Выберите регион');const st={version:VERSION,mode:mode||'hotseat',region,day:1,week:1,weekPhase:'actions',registration:null,shop:null,stones:0,cups:[],lore:[],worldShift:0,season:1,worldBalance:{bureau:0,corporations:0,underground:0},party:names.map((n,i)=>hero(String(n).trim().slice(0,24)||'Спектр '+(i+1),types[i]||'sword',skins?.[i]??(25+i))),active:0,view:'room',board:[],quest:null,event:null,history:[],notice:'Личные истории начались. На миссии можно объединяться.'};st.party.forEach(h=>{h.license='C';h.rating=0;h.roleSkills=defaultRoles();});st.news=[];st.npcState={};shopStock(st);cityState(st);return st;}


/* Библия 2.0 + решение автора: один итоговый эффект, без штрафов за каждую попытку. */
const ROLE_SKILLS={social:'Общение',wits:'Смекалка',agility:'Ловкость'};
const defaultRoles=()=>Object.fromEntries(Object.keys(ROLE_SKILLS).map(k=>[k,2]));
function setRoleSkills(s,idx,values){values=normalizeRoles(values);if(s.quest)throw Error('Навыки распределяются на базе');const keys=Object.keys(ROLE_SKILLS);if(!s.party[idx]||keys.some(k=>!Number.isInteger(values[k])||values[k]<0||values[k]>3)||keys.reduce((n,k)=>n+values[k],0)!==6)throw Error('Распределите ровно 6 очков, от 0 до 3 на навык');s.party[idx].roleSkills=Object.fromEntries(keys.map(k=>[k,values[k]]));}
function roleBonus(s,idx,key){key=({persuasion:'social',tech:'wits',knowledge:'wits',observation:'wits',stealth:'agility',athletics:'agility',force:'agility'})[key]||key;return (s.party[idx].roleSkills||defaultRoles())[key]||0;}
function challengeSkill(scene,approach){if(approach==='force')return 'athletics';if(approach==='persuasion'&&scene===3)return 'knowledge';if(approach==='stealth'&&scene===4)return 'observation';return approach;}
function enroll(s,index,squad){if(s.quest||s.weekPhase==='preparation')throw Error('Запись сейчас закрыта');if(!s.board[index]||!Array.isArray(squad)||squad.length<1||squad.length>6||new Set(squad).size!==squad.length||squad.some(i=>!Number.isInteger(i)||!s.party[i]))throw Error('Выберите миссию и 1–6 участников');if(s.board[index].missionId)checkLicense(s,s.board[index].rank,squad);s.registration={offer:{...s.board[index]},squad:[...squad]};s.party[s.active].location='home';s.view='room';return s;}
function cancelEnrollment(s){if(s.quest||s.weekPhase==='preparation')throw Error('Подготовка уже началась');s.registration=null;return s;}
function finishTurn(s,idx){if(s.quest||s.weekPhase==='preparation')throw Error('Сейчас идёт миссия или подготовка');if(!s.party[idx])throw Error('Нет героя');s.party[idx].actions=0;s.party[idx].weekDone=true;if(s.party.every(h=>h.weekDone||h.actions===0)){if(s.registration){s.weekPhase='preparation';s.preparationIndex=0;s.active=s.registration.squad[0];s.view='loadout';}else finishWeekEvents(s);}else{s.active=s.party.findIndex(h=>!h.weekDone&&h.actions>0);}return s;}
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
function offer(rank,rng=Math.random){if(rank>0)return campaignOffer(pick(rng,WORLD.missions.filter(m=>m.rank===rank)).id);const r=RANKS[rank],scene=rand(rng,SCENES.length),type=rng()<.5?'hunt':'rescue';return {rank,scene,type,title:SCENES[scene][0],dc:r.dc,minis:1+rand(rng,2),elite:rng()<.15+rank*.12,final:rng()<.70,npc:rand(rng,NPCS.length),timer:r.timer};}
function board(s,rng=Math.random){s.board=RANKS.slice(0,4).map((_,i)=>offer(i,rng));if(s.party.some(h=>h.xp>=600)&&rng()<.35)s.board[3]=offer(4,rng);return s;}

/* ==== БОЙ ====
   Структура раунда (по решению автора): КАЖДЫЙ живой герой делает ход,
   только после этого противник отвечает. Оглушение противника работает,
   но он адаптируется: после 3-го стана — иммунитет. */
function resetFighter(h){h.hp=stats(h).hp;h.qi=50;h.stance='bal';h.defUses=0;h.guard=0;h.stun=0;h.fatigue=0;h.ult=false;h.resUsed=false;h.adrRound=-1;h.shield=0;h.effects={};}
function alive(s){return squadParty(s).filter(h=>h.hp>0);}
function squadParty(s){const q=s.quest;return q&&q.squad?q.squad.map(i=>s.party[i]):[s.party[s.active]];}
function randOwner(s,rng){const q=s.quest;return q&&q.squad?q.squad[rand(rng,q.squad.length)]:rand(rng,s.party.length);}
function start(s,i,squad=null,rng=Math.random){if(typeof squad==='function'){rng=squad;squad=null;}if(s.quest)throw Error('Сначала завершите текущий контракт');if(!s.board[i])throw Error('Контракт недоступен');
 if(squad==null)squad=[s.active];
 if(squad.length<1||squad.length>s.party.length)throw Error('Отряд: от 1 до 6 участников');
 if(new Set(squad).size!==squad.length||squad.some(x=>!Number.isInteger(x)||!s.party[x]))throw Error('Состав отряда некорректен');
 if(!s.launching&&squad.some(x=>s.party[x].actions<1))throw Error('Нужно по одному действию каждого участника отряда');
 const o=s.board[i];if(o.missionId)checkLicense(s,o.rank,squad);squad.forEach(x=>{if(!s.launching)s.party[x].actions--;s.party[x].missionFood=s.party[x].food||null;s.party[x].food=null;resetFighter(s.party[x]);});
 s.quest={...o,kind:'bureau',squad,stage:'intro',roller:squad[rand(rng,squad.length)],roll:null,success:null,battleIndex:0,round:1,turn:'party',acted:[],log:[],earned:0,paid:0,loot:null,drops:[]};s.view='quest';s.active=squad[0];s.notice='';if(o.rank===0)s.quest.title='Документы Бюро';s.quest.bricks=missionBricks(o.rank,rng);s.quest.brickIndex=0;s.quest.success=null;if(o.missionId){s.quest.contentVersion=6;s.quest.storyIndex=0;s.quest.nextCheck=0;s.quest.storyScore=0;s.quest.storyLog=[];s.quest.generatedName=pick(rng,['Натан','Олег','Рен','Алекс'])+' '+pick(rng,['Керн','Савин','Ло','Вейл']);s.quest.campArbiter=rng()<.2;s.quest.intervention=rng()<.15;if(o.missionId==='c2')s.quest.cargo=generateCargo(rng);}return s;}
function roll(s,value,rng=Math.random){const q=s.quest;if(q?.stage==='challenge')return challengeRoll(s,value,rng);if(!q||!['check','sceneCheck'].includes(q.stage)||q.roll!==null)throw Error('Проверка уже выполнена или недоступна');const v=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(v)||v<1||v>20)throw Error('Введите целое число от 1 до 20');const h=s.party[q.roller];q.roll=v;q.bonus=Math.min(4,Math.floor(h.xp/100))+mods(s).intel+affixMods(h).reaction;const dc=q.stage==='sceneCheck'?12:q.dc;const ok=v===20||(v!==1&&v+q.bonus>=dc);q.rerolled=false;if(q.stage==='sceneCheck'){q.nextRisk=ok?.8:1.1;q.result=ok?'Вы подготовили путь: у следующего врага на 20% меньше урона.':'Попытка подняла тревогу: следующий враг наносит на 10% больше урона.';q.stage='sceneResult';}else q.success=ok;return s;}
function enemy(s,final=false){const q=s.quest,r=RANKS[q.rank],elite=!final&&q.elite&&q.battleIndex===0;const scaled=1+(squadParty(s).length-3)*.22;let hp=Math.round(r.hp*scaled*(final?1.45:elite?1.12:1));if(!q.bricks&&q.battleIndex===0&&q.success)hp=Math.round(hp*.85);const pool=q.type==='hunt'?BEASTS:RENEGADES;const fin=q.type==='hunt'?BEAST_FINAL:RENEGADE_FINAL;const base=final?fin:elite?['Элитный Спектр «Ноль»',5]:pool[q.battleIndex%pool.length];return {name:base[0],sprite:base[1],hp,maxHp:hp,qi:0,damage:Math.round(r.dmg*(final?1.12:1)),armor:12+q.rank*3,bleed:0,stun:0,stunUsed:0,final};}
function beginBattle(s,final=false){const q=s.quest;if(!q)throw Error('Нет контракта');q.enemy=enemy(s,final);if(q.nextEnemyHp){q.enemy.hp=q.enemy.maxHp=Math.round(q.enemy.hp*q.nextEnemyHp);delete q.nextEnemyHp;}if(q.nextEnemyQi){q.enemy.qi=q.nextEnemyQi;delete q.nextEnemyQi;}if(q.nextRisk){q.enemy.damage=Math.round(q.enemy.damage*q.nextRisk);delete q.nextRisk;}q.stage='battle';q.turn='party';q.round=1;q.acted=[];q.log=[];q.fx=null;squadParty(s).forEach(h=>{h.guard=0;h.defUses=0;h.ult=false;h.stun=0;h.fatigue=0;h.qi=Math.max(40,h.qi);h.resUsed=false;h.adrRound=-1;h.shield=0;h.effects={};});if(q.nextPartyQi){squadParty(s).forEach(h=>h.qi=Math.min(100,h.qi+q.nextPartyQi));delete q.nextPartyQi;}if(q.nextHeroQi){const x=q.nextHeroQi;s.party[x.hero].qi=Math.max(0,s.party[x.hero].qi+x.amount);delete q.nextHeroQi;}if(!q.bricks&&q.battleIndex===0&&!q.success&&q.kind==='bureau'){squadParty(s).forEach(h=>h.hp=Math.max(1,h.hp-Math.round(stats(h).hp*.1)));q.log.push('Засада: каждый теряет 10% максимального HP.');}else if(!q.bricks&&q.battleIndex===0&&q.success&&q.kind==='bureau')q.log.push('Разведка удалась: у первого противника на 15% меньше HP.');if(q.type==='rescue')q.log.push('Спасательная операция: лимит '+RANKS[q.rank].timer+' раундов.');s.active=s.party.indexOf(alive(s)[0]);return s;}
function select(s,i){if(s.quest?.tournamentMatch)return false;const q=s.quest;if(!Number.isInteger(i)||!s.party[i])return false;if(s.weekPhase==='preparation'&&i!==s.registration.squad[s.preparationIndex])return false;if(q&&q.squad&&!q.squad.includes(i))return false;if(q&&q.stage==='battle'&&(q.turn!=='party'||s.party[i].hp<=0||q.acted.includes(i)))return false;s.active=i;return true;}
function stance(s,key){if(s.quest?.tournamentMatch){if(s.quest.stage!=='battle'||s.quest.turn!=='party'||!STANCES[key])return false;s.quest.duel[s.quest.side].stance=key;return true;}if(s.quest?.acted?.includes(s.active))return false;if(!STANCES[key]||!s.quest||s.quest.stage!=='battle'||s.quest.turn!=='party')return false;s.party[s.active].stance=key;return true;}
function log(q,t){q.log.push(t);if(q.log.length>30)q.log.shift();}
function pay(s,coins,xp,fame=0){const m=mods(s),q=s.quest;coins=Math.round(coins*m.coins);fame=Math.round(fame*m.fame);squadParty(s).forEach(h=>{h.coins+=q.kind==='tournament'&&h.sanction?.until>=(s.week||1)?Math.round(coins*h.sanction.tournament):coins;h.xp+=xp;h.fame+=Math.round(fame*(h.fameBuff?.until>=(s.week||1)?h.fameBuff.mul:1));});q.earned+=coins;}
function applyStun(e,logFn){e.stunUsed=(e.stunUsed||0)+1;if(e.stunUsed<=3){e.stun=1;logFn('Противник оглушён! Ответа в этом раунде не будет.');return true;}logFn('Противник адаптировался к оглушению — стан больше не действует.');return false;}
function hit(h,e,st,rng,quest){const m=affixMods(h);let dmg=st.damage*(1+m.dmgPct/100)*outgoing(h);const stance=STANCES[h.stance],total={dmg:0,crits:0,hits:0};
 for(let i=0;i<stance.hits;i++){const crit=rng()*100<(st.crit+m.critPct);let d=Math.round(dmg*stance.mul*(h.weapon.type==='sword'&&stance.hits===1?1.25:1)*(h.effects.frenzy?1.4:1)*(e.mark?1.35:1)*(crit?st.critDamage/100:1));
  if(quest&&quest.type==='hunt'&&m.hunter)d=Math.round(d*(1+m.hunter/100));
  if(m.execute&&e.hp<e.maxHp*.25)d=Math.round(d*(1+m.execute/100));
  const ignore=Math.min(1,(h.weapon.type==='spear'?.5:0)+m.sunder/100);const armor=e.armor*(e.fracture?.6:1)*(1-ignore);
  d=Math.max(1,Math.round(d-armor*(crit?0:stance.hits===5?.2:1)));total.dmg+=d;total.hits++;if(crit)total.crits++;
  if(m.venom)e.venomDmg=(e.venomDmg||0)+Math.round(d*m.venom/100);}
 if(h.weapon.type==='daggers'&&total.crits>0&&e.bleed<3)e.bleed=Math.min(3,e.bleed+total.crits);
 if(m.lifeOnHit)h.hp=Math.min(stats(h).hp,h.hp+Math.round(total.dmg*m.lifeOnHit/100));
 if(m.capacitor)h.qi=Math.min(st.qi,h.qi+m.capacitor);
 e.hp-=total.dmg;return total;}
function action(s,a,rng=Math.random){if(s.quest?.tournamentMatch){if(s.quest.turn!=='party')return false;return duelAction(s,a,rng);}const q=s.quest;if(!q||q.stage!=='battle'||q.turn!=='party')return false;const h=s.party[s.active],e=q.enemy,st=stats(h);if(!squadParty(s).includes(h))throw Error('Герой не в отряде');if(!h||h.hp<=0)throw Error('Герой выведен из боя');if(q.acted.includes(s.active))throw Error('Этот герой уже сходил в этом раунде');const cost=h.weapon.type==='ring'?5:0;let fx={kind:a};if(h.stun||h.fatigue){if(h.stun)h.stun--;else{h.fatigue=0;h.qi=Math.min(100,h.qi+25);}log(q,h.name+' восстанавливается и пропускает действие.');finishAction(s);return true;}if(h.effects.seal&&['skill','super'].includes(a))throw Error('Контроль нарушен: выберите «'+h.impulseName+'» или обычную атаку');h.guard=0;const hpBefore=e.hp;const frenzy=h.effects.frenzy||0;
 if(a==='attack'){const t=hit(h,e,st,rng,q);h.qi=Math.min(st.qi,h.qi+12);log(q,`${h.name}: ${t.hits>1?t.hits+' ударов, ':''}${t.dmg} урона${t.crits?' ('+t.crits+' крит.)':''}.`);fx.total=t.dmg;}
 else if(a==='qi'){if(h.qi<QI_BLAST-cost)throw Error('Не хватает Ци');h.qi-=QI_BLAST-cost;let d=Math.round(st.damage*1.45*(h.weapon.type==='ring'?1.35:1)*outgoing(h)*(e.mark?1.35:1));d=Math.max(1,d-Math.round(e.armor*.5));e.hp-=d;log(q,`${h.name}: ${h.impulseName} на ${d} (игнорирует половину защиты).`);fx.total=d;}
 else if(a==='skill'){if(h.qi<SKILL-cost)throw Error('Не хватает Ци');h.qi-=SKILL-cost;let d=['heal','barrier','reflect'].includes(h.skill.eff)?0:Math.max(1,Math.round(st.damage*(h.skill.eff==='pierce'?1.4:.25)*outgoing(h)*(e.mark?1.35:1)));e.hp-=d;q.skillOwner=s.active;applySkill(h,e,rng,q);log(q,h.name+': '+h.skill.name+', '+d+' урона.');fx.total=d;}
 else if(a==='super'){if(h.qi<SUPER-cost||h.ult)throw Error('Супер недоступен');h.qi-=SUPER-cost;h.ult=true;let d=Math.max(1,Math.round(st.damage*2.5*outgoing(h)*(e.mark?1.35:1))-e.armor);e.hp-=d;log(q,`${h.name}: ${h.ultimate.name} — ${d} урона!`);fx.total=d;}
 else if(a==='guard'){h.qi=Math.min(100,h.qi+10);h.guard=60*Math.pow(.5,h.defUses);h.defUses++;log(q,`${h.name}: блок ${Math.round(h.guard)}%.`);}
 else if(a==='focus'){h.qi=Math.min(st.qi,h.qi+40);log(q,`${h.name}: концентрация (+40 Ци).`);}
 else return false;
 if(q.missionId)enemyReaction(s,a,hpBefore-e.hp);const dealt=Math.max(0,Math.min(hpBefore,hpBefore-e.hp));if(dealt>0){if(h.effects.leech){h.hp=Math.min(st.hp,h.hp+Math.round(dealt*.7));delete h.effects.leech;}for(const k of ['rage','smoke'])if(h.effects[k])h.effects[k]--;}if(frenzy&&a==='attack')h.effects.frenzy=Math.max(0,frenzy-1);if(h.qi===0)h.fatigue=1;q.fx=fx;
 if(e.hp<=0){win(s,rng);return true;}
 finishAction(s);return true;}
function finishAction(s){const q=s.quest;if(!q.acted.includes(s.active))q.acted.push(s.active);const next=alive(s).find(h=>!q.acted.includes(s.party.indexOf(h)));if(next)s.active=s.party.indexOf(next);else q.turn='boss';}
function applySkill(h,e,rng,q){const ef=h.skill.eff,st=stats(h);
if(ef==='stun'&&rng()<.7)applyStun(e,t=>log(q,t));
if(ef==='pierce')e.fracture=3;
if(ef==='drain'){e.drain=3;e.drainOwner=q.skillOwner;}
if(ef==='wound'){e.wound=4;e.woundDamage=Math.max(e.woundDamage||0,Math.min(Math.round(st.damage*.6),Math.round(e.maxHp*.04)));}
if(ef==='heal'){h.hp=Math.min(st.hp,h.hp+Math.round(st.hp*.12));h.effects.regen=3;}
if(ef==='barrier'){h.effects.barrier=Math.round(st.hp*.3);h.effects.barT=4;}
if(ef==='mark')e.mark=4;if(ef==='weak')e.weak=4;if(ef==='reflect')h.effects.reflect=3;
if(ef==='seal')e.seal=4;if(ef==='frenzy')h.effects.frenzy=4;if(ef==='charge'){e.burn=4;e.burnDamage=Math.max(e.burnDamage||0,Math.round(st.damage*.55));}
}
function outgoing(h){return (h.effects.rage?1.4:1)*(h.effects.smoke?1.25:1)*(h.effects.weak?.75:1);}
function boss(s,rng=Math.random){if(s.quest?.tournamentMatch){if(s.quest.turn!=='boss'||s.quest.stage!=='battle')return false;return duelAuto(s,rng);}const q=s.quest;if(!q||q.stage!=='battle'||q.turn!=='boss')return false;const e=q.enemy;if(q.missionId)enemyBefore(s);
 if(e.wound){e.hp-=(e.woundDamage||Math.round(e.maxHp*.022));e.wound--;}if(e.bleed>0&&e.hp>0){const d=e.bleed*8;e.hp-=d;log(q,`Кровотечение: ${d} урона.`);}
 if(e.venomDmg>0){e.hp-=e.venomDmg;log(q,`Яд разъедает противника: ${e.venomDmg} урона.`);e.venomDmg=0;}
 if(e.burn){e.hp-=e.burnDamage||0;e.burn--;log(q,'Горение: '+(e.burnDamage||0));}if(e.drain){const d=Math.min(12,e.qi);e.qi-=d;const owner=s.party[e.drainOwner];if(owner&&owner.hp>0)owner.qi=Math.min(100,owner.qi+d);e.drain--;}if(e.hp<=0){win(s,rng);return true;}
 if(!alive(s).length){fail(s,'Партия выведена из боя.');return true;}
 if(e.stun>0){e.stun--;log(q,`${e.name} оглушён и пропускает ответ.`);q.fx={kind:'stun'};}
 else{
  const originalDamage=e.damage;if(e.weak)e.damage=Math.round(e.damage*.65);if(e.smoke)e.damage=Math.round(e.damage*.75);alive(s).forEach(h=>h.lastTaken=0);
  if(e.qi>=60){e.qi=0;const targets=alive(s);let dealt=0;targets.forEach(h=>{let d=guardReduce(h,Math.round(e.damage*0.68*(e.seal?.5:1)));dealt+=dealToHero(h,d,rng,log.bind(null,q),e.name);});log(q,`${e.name} выпускает волну Ци по всей партии: суммарно ${dealt} урона.`);q.fx={kind:'boss',total:dealt};}
  else{const targets=alive(s);if(!targets.length){q.turn='party';return true;}const h=pick(rng,targets);let d=guardReduce(h,Math.max(1,Math.round(e.damage*(q.round%4===0?1.2:1))-stats(h).defense));d=dealToHero(h,d,rng,log.bind(null,q),e.name);if(q.round%4===0){h.stun=1;log(q,`${e.name} оглушает ${h.name} на следующий раунд (${d} урона).`);}else log(q,`${e.name} бьёт ${h.name}: ${d} урона.`);q.fx={kind:'boss',target:h.name,total:d};}
  e.qi=Math.min(100,e.qi+30);e.damage=originalDamage;alive(s).forEach(h=>{if(h.effects.reflect&&h.lastTaken)e.hp-=Math.round(h.lastTaken*.6*(h.coins<0?.6:1));});
 }
 if(!alive(s).length){fail(s,'Партия выведена из боя.');return true;}
 if(e.charge){e.hp-=e.charge;e.charge=0;}['mark','weak','seal','smoke','fracture'].forEach(k=>{if(e[k])e[k]--;});squadParty(s).forEach(h=>{h.guard=0;if(h.hp>0&&h.effects.regen)h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.08));for(const k of ['regen','reflect','weak','seal','vulnerable'])if(h.effects[k])h.effects[k]--;if(h.effects.barT&&!--h.effects.barT)h.effects.barrier=0;});if(e.hp<=0){win(s,rng);return true;}q.round++;if(q.missionId)enemyIntent(s);q.acted=[];q.turn='party';s.active=s.party.indexOf(alive(s)[0]);
 if(q.kind==='bureau'&&q.type==='rescue'&&q.round>RANKS[q.rank].timer){fail(s,'Время вышло: Бюро эвакуировало жертв без вас.');return true;}
 if(q.stage==='battle')q.log.push('— Раунд '+q.round+': ход каждого участника, затем ответ противника.');
 return true;}
function guardReduce(h,d){d=Math.round(d*STANCES[h.stance].taken*(h.effects.rage?1.25:1)*(h.effects.vulnerable?1.25:1));const m=affixMods(h);if(m.takenPct>0)d=Math.round(d*(1-m.takenPct/100));const g=h.guard||0;if(g>0)d=Math.max(1,Math.round(d*(1-g/100)));return d;}
function dealToHero(h,d,rng,logFn,name){const m=affixMods(h);
 if(m.dodge>0&&rng()*100<m.dodge){logFn(`${h.name} уклоняется от ${name}!`);return 0;}
 if(m.block>0&&rng()*100<m.block){const nd=Math.max(1,Math.round(d*.4));logFn(`${h.name} блокирует удар ${name}: ${nd} вместо ${d}.`);d=nd;}
 const absorbed=Math.min(d,h.effects.barrier||0);h.effects.barrier=Math.max(0,(h.effects.barrier||0)-absorbed);d-=absorbed;h.hp=Math.max(0,h.hp-d);h.lastTaken=d;return d;}
function win(s,rng=Math.random){if(s.quest?.tournamentMatch)return false;const q=s.quest;if(!q||q.stage!=='battle')return false;if(q.missionId)return storyBattleEnd(s,true,rng);const kind=q.type==='rescue'?1:0.5;pay(s,RANKS[q.rank].reward,10+q.rank*5,Math.max(1,Math.round(RANKS[q.rank].fame*kind)));q.turn='none';q.fx={kind:'win'};if(q.bricks){s.stones++;q.battleIndex++;if(q.enemy.final){dropLoot(s,rng);giveCons(s,rng);}q.challengeBattle=false;q.stage='brickComplete';return;}s.stones=(s.stones||0)+1;if(q.kind==='tournament'){q.battleIndex++;if(q.battleIndex<3){afterTournamentHeal(s);q.stage='tournamentLore';}else{if(q.official){awardCup(s,rng);squadParty(s).forEach(h=>h.rating=(h.rating||0)+100);addNews(s,'Кубок Бюро: победа отряда',squadParty(s).map(h=>h.name).join(', ')+'. Официальный результат; +100 рейтинга.','interview');}giveCons(s,rng);q.stage='complete';pay(s,60,25,4);}return;}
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
function fail(s,reason){if(s.quest?.tournamentMatch)return surrenderTournament(s);const q=s.quest;if(q?.missionId&&q.stage==='battle'&&(q.enemy?.faction==='Арбитры'||q.storyBattle?.safe))return storyBattleEnd(s,false);if(!q||['complete','defeat'].includes(q.stage))return;q.stage='defeat';q.reason=reason;q.turn='none';squadParty(s).forEach(h=>{if(q.kind==='bureau'&&q.rank>0){h.pack=[];h.weapon=gear(h.weapon.type);h.jacket=genGear(Math.random,'jacket',0);}resetFighter(h);});log(q,q.rank===0&&q.kind==='bureau'?'Поручение отменено. Вещи сохранены.':q.kind==='tournament'?'Нокаут на арене. Снаряжение сохранено.':'Отключка партии: потеряны рюкзаки и надетое снаряжение. Шкаф и деньги сохранены.');return s;}
function leave(s){const q=s.quest;if(!q||!['complete','defeat','decision'].includes(q.stage))return false;s.history.unshift({day:s.day,title:q.title,result:q.stage==='defeat'?('Отключка: '+(q.reason||'партия выведена из боя')):q.partial?'Частичное выполнение':'Успех',coins:q.earned,fame:0});squadParty(s).forEach(h=>{h.missionFood=null;h.hp=Math.min(h.hp,stats(h).hp);h.location='home';});s.quest=null;s.view='room';s.board=[];if(q.weekly)finishWeekEvents(s);return s;}
function abandon(s){if(s.quest?.tournamentMatch)return surrenderTournament(s);if(!s.quest)return false;fail(s,'Отряд отменил операцию.');return s;}
const SITUATIONS=[
 {title:'Закрытый проход',text:'За технической дверью слышны шаги. Можно открыть её тихо или пройти в обход.',safe:'Обойти: без проверки, следующий враг наносит на 10% больше урона',test:'Открыть тихо · d20'},
 {title:'Генератор защиты',text:'Генератор питает защиту впереди. Есть время отключить его или пройти дальше.',safe:'Продолжить: обычный бой',test:'Отключить генератор · d20'},
 {title:'Перекрытая лестница',text:'Путь перекрыт. Можно расчистить проход или выбрать длинный маршрут.',safe:'Длинный путь: без проверки, следующий враг наносит на 10% больше урона',test:'Расчистить проход · d20'}
];
function situation(s){const q=s.quest;q.situation=q.battleIndex%SITUATIONS.length;q.stage='situation';q.choice=null;q.roll=null;q.roller=q.squad[q.battleIndex%q.squad.length];}
function choose(s,key){const q=s.quest;if(!q||q.stage!=='situation'||q.choice)throw Error('Выбор недоступен');if(!['safe','test'].includes(key))throw Error('Неизвестный выбор');q.choice=key;if(key==='test')q.stage='sceneCheck';else{q.nextRisk=q.situation===1?1:1.1;q.result=SITUATIONS[q.situation].safe;q.stage='sceneResult';}return s;}
function advance(s){const q=s.quest;if(!q)return false;if(q.missionId)return storyAdvance(s);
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
function nextSeason(s){if((s.tournaments||[]).some(t=>['registration','active'].includes(t.status)))throw Error('Сначала завершите зарегистрированные турниры');if(s.quest||s.registration||s.weekPhase==='preparation')throw Error('Сначала завершите задание и вернитесь на базу');const season=s.season||1;s.history.unshift({day:s.day,season,title:'Сезон '+season,result:'Сезон завершён: временное влияние сброшено',balance:{...(s.worldBalance||{bureau:0,corporations:0,underground:0})},worldShift:s.worldShift||0});s.season=season+1;s.worldShift=0;s.worldBalance={bureau:0,corporations:0,underground:0};board(s);return s;}
function nextDay(s){if((s.tournaments||[]).some(t=>['registration','active'].includes(t.status)&&t.due<=s.week))throw Error('Сначала завершите турниры недели');if(s.weekPhase==='preparation')throw Error('Закончите подготовку');if(s.quest)throw Error('Завершите операцию');s.day++;s.week=(s.week||1)+1;settleDeposits(s);mallStock(s);weeklyNews(s);s.party.forEach(h=>{if(h.fameBuff?.until<s.week)h.fameBuff=null;if(h.sanction?.until<s.week)h.sanction=null;});s.weekPhase='actions';s.party.forEach(h=>{h.actions=3;h.weekDone=false;h.location='home';if(h.hp>0)h.hp=Math.min(stats(h).hp,h.hp+30);});if(!s.quest){board(s);if(!s.shop||s.shop.day!==s.day)shopStock(s);}return s;}
function addCons(h,id,qty=1){for(let i=0;i<qty;i++)h.storage.push(id);}
function buyCons(s,id,quantity=1){const h=baseHero(s),c=CONSUMABLES.find(x=>x.id===id);if(!c)throw Error('Нет такого товара');if(!Number.isInteger(quantity)||quantity<1||quantity>10)throw Error('Количество: от 1 до 10');const price=Math.round(c.price*mods(s).coins)*quantity;spend(s,h,price);addCons(h,id,quantity);return s;}
function buyWeapon(s,i){if(s.quest)throw Error('Магазин доступен только на базе');const h=s.party[s.active];const item=s.shop.weapons[i];if(!item)throw Error('Уже продано');const price=Math.round(WEAPON_PRICE[item.tier]*mods(s).coins);spend(s,h,price);h.bag.push(item);s.shop.weapons.splice(i,1);return s;}
const ORANGE_PRICE={weapon:2500,jacket:3000};
function shopStock(s,rng=Math.random){s.shop={day:s.day,weapons:[genGear(rng,'weapon',Math.min(2,1+Math.floor(s.day/4))),genGear(rng,'weapon',Math.min(3,1+Math.floor(s.day/6)))],orangeW:genGear(rng,'weapon',4),orangeJ:genGear(rng,'jacket',4)};return s;}
function buyOrange(s,slot){if(s.quest)throw Error('Магазин доступен только на базе');const h=s.party[s.active];if(rankOf(h)!=='Мастер')throw Error('Требуется ранг «Мастер» (1000+ опыта). У '+h.name+' — '+rankOf(h));const item=slot==='W'?s.shop.orangeW:s.shop.orangeJ;if(!item)throw Error('Лот распродан');
 const price=ORANGE_PRICE[item.slot];spend(s,h,price);h.bag.push(item);if(slot==='W')s.shop.orangeW=null;else s.shop.orangeJ=null;return s;}
function useCons(s,idx,id){const q=s.quest,h=s.party[idx];if(!q||q.stage!=='battle'||q.turn!=='party'||!squadParty(s).includes(h)||h.hp<=0||q.acted.includes(idx))throw Error('Предмет сейчас недоступен');const pi=h.pack.indexOf(id);if(pi<0||!CONSUMABLES.some(x=>x.id===id))throw Error('Нет в рюкзаке');if(h.stun&&id!=='neut')throw Error('Герой оглушён');
if(id==='med'){if(h.hp>=stats(h).hp)throw Error('HP уже полны');h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.4));}
if(id==='stab'){if(h.qi>=100)throw Error('Ци уже полна');h.qi=Math.min(100,h.qi+50);}
if(id==='rage')h.effects.rage=3;
if(id==='leech')h.effects.leech=1;
if(id==='smoke'){q.enemy.smoke=3;h.effects.smoke=3;}
if(id==='neut'){h.stun=0;h.fatigue=0;for(const k of ['weak','seal','vulnerable','poison','burn','wound','marked','snare','rage'])delete h.effects[k];}
h.pack.splice(pi,1);s.active=idx;log(q,h.name+': '+ITEMS.find(c=>c.id===id).name);finishAction(s);return s;}
function evacuate(s){const q=s.quest;q.stage='defeat';q.reason='Эвакуация по экстренному вызову: рюкзаки и снаряжение сохранены.';q.turn='none';return s;}
function equip(s,i){const h=s.party[s.active],item=h.bag[i];if(!item)throw Error('Предмет не найден');if(item.consumable)throw Error('Расходники не надеваются');if(s.quest)throw Error('Нельзя менять снаряжение во время контракта');h.bag.splice(i,1);h.bag.push(item.slot==='weapon'?h.weapon:h.jacket);if(item.slot==='weapon')h.weapon=item;else h.jacket=item;h.hp=Math.min(h.hp,stats(h).hp);return s;}
function migrate(s){if(!s||!Array.isArray(s.party)||s.party.length<1||s.party.length>6)throw Error('Некорректное сохранение');if(s.version>VERSION)throw Error('Нужна новая версия игры');s.region=({Россия:'Север',Китай:'Азия'})[s.region]||s.region;s.week=s.week||s.day||1;s.weekPhase=s.weekPhase||'actions';s.registration=s.registration||null;s.stones=s.stones||0;s.cups=s.cups||[];s.lore=s.lore||[];s.worldShift=s.worldShift||0;s.season=s.season||1;s.worldBalance=s.worldBalance||{bureau:0,corporations:0,underground:0};s.mode=s.mode||'hotseat';s.party.forEach(h=>{h.roleSkills=normalizeRoles(h.roleSkills||defaultRoles());h.license=h.license||'C';h.rating=h.rating||0;h.fameBuff=h.fameBuff||null;h.sanction=h.sanction||null;h.storage=h.storage||[];h.pack=h.pack||[];h.capacity=h.capacity||1;h.fame=h.fame||0;h.effects=h.effects||{};h.skill=h.skill||{eff:'stun',name:'Сотрясающий удар',icon:'⚡'};h.ultimate=h.ultimate||{name:'Спектральный разлом',icon:'✹'};(h.bag||[]).filter(x=>x.consumable).forEach(x=>addCons(h,x.consumable,x.qty||1));h.bag=(h.bag||[]).filter(x=>!x.consumable);h.storage=h.storage.map(id=>id==='qi'?'stab':id);h.pack=h.pack.map(id=>id==='qi'?'stab':id);});if(!s.shop)shopStock(s);if(s.quest){const q=s.quest;q.squad=q.squad||s.party.map((_,i)=>i);q.acted=q.acted||[];q.drops=q.drops||[];q.log=q.log||[];q.type=q.type||'hunt';if(q.kind==='bureau'&&q.rank===0&&!q.bricks&&!['complete','defeat'].includes(q.stage)){q.bricks=[{kind:'errand'}];q.brickIndex=0;q.stage='errand';q.turn='none';}else if(q.stage==='clue')situation(s);}s.party.forEach(h=>{h.storage=h.storage.map(migrateItem);h.pack=h.pack.map(migrateItem);});s.news=s.news||[];s.npcState=s.npcState||{};tournamentState(s);migrateLooks(s);s.party.forEach(h=>h.trophies=h.trophies||[]);if(s.version<6){if(s.quest?.missionId==='c2'&&!s.quest.cargo&&!s.quest.storyNodes){s.quest.storyNodes=JSON.parse(JSON.stringify(WORLD.legacyMissions.c2.nodes));}s.board=(s.board||[]).map(o=>o.missionId==='c2'?campaignOffer('c2'):o);if(s.registration?.offer.missionId==='c2')s.registration.offer=campaignOffer('c2');}cityState(s);if(s.version<7&&!s.quest&&['city','board','shop','cafe','club','lore','tournaments','prepare'].includes(s.view))s.party[s.active].location='city';normalizeActive(s);s.version=VERSION;return s;}
function autoStep(s,rng=Math.random){if(s.quest?.tournamentMatch){if(s.quest.stage!=='battle')return false;return duelAuto(s,rng);}const q=s.quest;if(!q||q.stage!=='battle')return false;if(q.turn==='boss')return boss(s,rng);const h=alive(s).find(x=>!q.acted.includes(s.party.indexOf(x)));if(!h){q.turn='boss';return true;}s.active=s.party.indexOf(h);h.stance='bal';if((h.stun||h.effects.seal)&&h.pack.includes('neut')){useCons(s,s.active,'neut');return true;}if(h.effects.seal)return action(s,h.qi>=20?'qi':'attack',rng);if(q.enemy.objects>0&&['regen','nodes'].includes(q.enemy.mechanic)&&q.round%2===1){attackObject(s,rng);return true;}if(!h.stun&&h.hp<stats(h).hp*.35&&h.pack.includes('med')){useCons(s,s.active,'med');return true;}if(!h.stun&&q.round===1&&h.pack.includes('smoke')&&!q.enemy.smoke){useCons(s,s.active,'smoke');return true;}if(!h.stun&&h.qi<20&&h.pack.includes('stab')){useCons(s,s.active,'stab');return true;}const effect=h.skill.eff,e=q.enemy;const refresh=effect==='heal'?h.hp<stats(h).hp*.7&&!h.effects.regen:effect==='barrier'?!h.effects.barrier:effect==='reflect'?!h.effects.reflect:effect==='frenzy'?!h.effects.frenzy:effect==='stun'?(e.stunUsed||0)<3&&!e.stun:effect==='charge'?!e.burn:effect==='pierce'?!e.fracture:!e[effect];return action(s,!h.ult&&h.qi>=70?'super':h.qi>=25&&refresh?'skill':h.qi>=45?'qi':'attack',rng);}
function useItem(s,index){const h=s.party[s.active],id=h.pack[index];if(!id)throw Error('Нет предмета');const q=s.quest;if(q&&q.stage!=='battle'){if(!q.squad.includes(s.active)||h.hp<=0)throw Error('Герой не участвует');if(id!=='smoke'||!['storyChoice','storyResult'].includes(q.stage)||q.preSmoke!=null)throw Error('Предмет применяется в бою; дым можно подготовить перед боем');q.preSmoke=s.active;h.pack.splice(index,1);return s;}return useCons(s,s.active,id);}
/* Campaign transitions v4. One roll per scene, no implicit rerolls. */
function normalizeRoles(v){if(v&&Object.keys(ROLE_SKILLS).every(k=>Number.isInteger(v[k])))return v;if(!v)return defaultRoles();if(['persuasion','tech','stealth','observation','athletics','knowledge'].every(k=>Number.isInteger(v[k]))&&Object.values(v).reduce((a,b)=>a+b,0)===6){const scores=[v.persuasion||0,(v.tech||0)+(v.observation||0)+(v.knowledge||0),(v.stealth||0)+(v.athletics||0)];const vals=[0,0,0];for(let n=0;n<6;n++){let best=0;for(let i=0;i<3;i++)if(vals[best]>=3||vals[i]<3&&scores[i]-vals[i]>scores[best]-vals[best])best=i;vals[best]++;}return Object.fromEntries(Object.keys(ROLE_SKILLS).map((k,i)=>[k,vals[i]]));}return v;}
function migrateItem(id){return ({qi:'stab',adr:'rage',drone:'med',sos:'smoke',grenade:'rage',rope:'smoke',scanner:'smoke',suppressor:'smoke'})[id]|| (CONSUMABLES.some(x=>x.id===id)?id:'med');}
function campaignOffer(id){const m=WORLD.missions.find(x=>x.id===id);if(!m)throw Error('Миссия не найдена');return {description:m.nodes[0].text,stages:m.nodes.length,reward:RANKS[m.rank].reward*[1,2,3,4,6][m.rank],missionId:id,title:m.title,rank:m.rank,scene:m.scene,type:'operation',dc:[8,12,13,14,15][m.rank],minis:0,final:true,elite:false};}
function checkLicense(s,rank,squad){if(rank>=2&&squad.some(i=>!['B','A','S'].includes(s.party[i].license)))throw Error('Каждому участнику нужна лицензия Спектра B');}
function issueLicense(s,idx){if(s.quest||s.weekPhase==='preparation')throw Error('Регистрация на базе');const h=s.party[idx];if(!h||(h.rating||0)<1000)throw Error('Лицензия B: требуется 1000 рейтинга официальных боёв');h.license='B';return s;}
function testParty(s,rank){if((s.tournaments||[]).some(t=>['registration','active'].includes(t.status)))throw Error('Сначала завершите турниры');if(s.quest||s.registration||s.weekPhase==='preparation')throw Error('Сначала завершите операцию');if(!Number.isInteger(rank)||rank<1||rank>4)throw Error('Неверный ранг');if(!s.testBackup)s.testBackup=JSON.stringify(s);s.testing=true;s.party.forEach(h=>{h.license='B';h.xp=[0,100,300,600,1000][rank];h.coins=5000;h.weapon=genGear(()=>.4,'weapon',rank-1,h.weapon.type);h.jacket=genGear(()=>.4,'jacket',rank-1);h.capacity=6;h.pack=CONSUMABLES.map(c=>c.id);h.storage=CONSUMABLES.map(c=>c.id);h.roleSkills={social:2,wits:2,agility:2};resetFighter(h);h.actions=3;});return s;}
function generateCargo(rng){const enemies=[['наёмники команды-конкурента','counter','На рукавах новые спонсорские нашивки. Они стараются не попадать в камеры.'],['пара Спектров-перехватчиков','tempo','Над перилами бегут искры чужой Ци; один из них отбивает нетерпеливый ритм.'],['бывшие бойцы подпольной арены','shell','Старший раскладывает перед собой светящиеся щиты, закрывая проезд.'],['мобильная охрана конкурентов','mark','Их дрон подсвечивает фургон. Водитель уже приготовил пустую грузовую платформу.']];const e=pick(rng,enemies),payload=pick(rng,['крипта','взрывчатка','артефакт','прототип кондуктора','турнирные призы']);return {payload,caseDetail:({'крипта':'Кейсы неожиданно тяжёлые, а запоры совершенно одинаковые.','взрывчатка':'На боковой панели одного кейса мерцает жёлтый индикатор. Координатор проверяет его и кивает.','артефакт':'Из-под ручки на мгновение проступает мягкий свет. Координатор накрывает кейс чехлом.','прототип кондуктора':'При погрузке из одного кейса доносится короткий ровный гул.','турнирные призы':'Под пломбой виден краешек дорогой упаковочной ленты. Остальное закрыто чехлом.'})[payload],enemy:e[0],mechanic:e[1],enemyLine:e[2],client:pick(rng,['Дан Керн','Алекс Вейл','Рен Ло','Морган Лин']),traitor:pick(rng,['Тео Савин','Леон Кросс','Марк Юн','Райан Восс']),held:true,bonus:0};}
function storyNode(s){const q=s.quest,m=WORLD.missions.find(m=>m.id===q?.missionId),base=(q?.storyNodes||m?.nodes)?.[q?.storyIndex];if(!base)return null;const n={...base};if(q.cargo){const c=q.cargo;for(const key of ['text','good','bad','win','loss'])if(n[key])n[key]=n[key].replace(/\{(client|traitor|enemy|enemyLine|caseDetail)\}/g,(_,k)=>c[k]);if(n.cargoEncounter){n.enemy=c.enemy;n.mechanic=c.mechanic;}
if(!c.held&&q.storyIndex===2){n.text='Вы приезжаете к посту связи без кейсов. '+c.client+' уже получил обвинение в срыве поставки. Его автор — '+c.traitor+'. Расскажите, кто знал маршрут: перехват организовал коллега координатора ради денег конкурентов. Вместо погони можно уберечь заказчика от ложного обвинения.';n.good='Время вызова и накладная подтверждают ваш рассказ. Координатор направляет отчёт в Бюро. Следующая проверка +2.';n.bad='Не все детали удалось восстановить. Координатор просит передать объяснение лично. Следующая проверка −2.';n.approaches=['Убедительно изложить события','Сопоставить время звонков и накладную','Добраться до резервной линии связи'];}
if(!c.held&&n.final){n.text='Вы прибываете на терминал без груза. Получатель выслушивает рассказ о подставе. Контракт закрывают частично: оплатят проделанный путь, но не доставку. Последняя задача — помочь координатору защитить свою репутацию.';n.bonusCheck=false;n.dc={social:12,wits:11,agility:13};n.approaches=['Защитить координатора перед получателем','Составить последовательный отчёт','Доставить копию отчёта на пост Бюро'];n.good='Получатель принимает отчёт: координатора не объявят виновным без разбирательства. Частичная оплата перечислена; кейсы остались у конкурентов.';n.bad='Объяснение занесено в протокол, решение отложено. Частичная оплата пути сохраняется. Кейсы остались у конкурентов.';}}
return n;}
function storyDC(s,skill){const q=s.quest,n=storyNode(s);if(!n||(!ROLE_SKILLS[skill]&&skill!=='custom'))throw Error('Нет проверки');if(skill==='custom')return Math.max(...Object.keys(ROLE_SKILLS).map(k=>storyDC(s,k)));if(n.dc)return typeof n.dc==='number'?n.dc:n.dc[skill];if(q.storyNodes)return q.dc;const base=n.final?15:n.kind==='choice'&&n.enemy?16:q.storyIndex===0?9:12;return Math.min(20,base+Math.max(0,q.rank-1));}
function storyEnter(s){const q=s.quest,n=storyNode(s);if(!n)return storyComplete(s);q.stage=n.kind==='choice'?'storyChoice':'storyCheck';q.check=null;q.turn='none';q.result='';return s;}
function storyCheck(s,idx,skill,value,rng=Math.random){const q=s.quest;if(!q||!['storyCheck','storyChoice'].includes(q.stage)||q.check)throw Error('Одна проверка на проблему');if(!q.squad.includes(idx)||s.party[idx].hp<=0)throw Error('Выберите живого участника миссии');if(!ROLE_SKILLS[skill]&&skill!=='custom')throw Error('Выберите навык');const n=storyNode(s);if(n.mandatory)throw Error('Здесь обязательный бой');const roll=value==null?rand(rng,20)+1:Number(value);if(!Number.isInteger(roll)||roll<1||roll>20)throw Error('d20: целое число от 1 до 20');const bonus=skill==='custom'?0:roleBonus(s,idx,skill)+(q.nextCheck||0)+(s.party[idx].missionFood==='insight'?1:0);q.nextCheck=0;const dc=storyDC(s,skill),ok=roll===20||roll!==1&&roll+bonus>=dc;q.check={hero:idx,skill,roll,bonus,dc,ok};q.storyScore+=(ok?1:0);q.nextCheck=n.final?0:ok?2:-2;q.result=(ok?(n.goodBySkill?.[skill]||n.good||'Путь открыт. Отряд продолжает задачу.'):(n.bad||'Путь приходится менять. Следующая проверка −2.'));if(n.inside){q.partial=true;q.result='Людей удалось вывести, но операция Инсайда продолжается. Отряд уходит с ограниченным результатом.';}if(n.final&&!ok&&!n.bonusCheck)q.partial=true;if(q.cargo&&n.bonusCheck)q.cargo.bonus=ok?.10:0;const actionText=skill==='custom'?'пробует собственный план':(n.approaches?.[Object.keys(ROLE_SKILLS).indexOf(skill)]||'ищет решение');q.result=s.party[idx].name+' — '+actionText+'. '+q.result;q.storyLog.push({index:q.storyIndex,...q.check,result:q.result});q.stage='storyResult';q.afterStory=!ok&&(n.cargoEncounter||skill==='custom'&&n.enemy)?'battle':'next';return s;}
function narrateFight(s){const q=s.quest,n=storyNode(s);if(!q||!['storyChoice','storyCheck'].includes(q.stage)||!n?.enemy)throw Error('Бой сейчас недоступен');q.check=null;q.stage='storyResult';q.afterStory='battle';q.result='Вы выбираете бой. '+(n.cargoEncounter?'Кейсы остаются у вас. Вы закрываете фургон и занимаете позиции перед перехватчиками.':'Участники миссии занимают позиции. Переговоры окончены; теперь исход решит поединок.');return s;}
function storyChoice(s,key,idx=s.active,skill='social',value=null,rng=Math.random){const q=s.quest,n=storyNode(s);if(q?.stage!=='storyChoice'||!n)throw Error('Решение недоступно');if(key==='surrenderCargo'){if(!n.cargoEncounter||!q.cargo.held)throw Error('Передача недоступна');q.cargo.held=false;q.partial=true;q.nextCheck=0;q.result='Вы отдаёте кейсы. Перехватчики освобождают дорогу: «Ваш диспетчер получит свою долю». Без боя и травм, но доставка сорвана. Нужно предупредить заказчика о подставе.';q.storyLog.push({index:q.storyIndex,choice:key,result:q.result});q.stage='storyResult';q.afterStory='next';return s;}if(key==='talk')return storyCheck(s,idx,skill,value,rng);if(key==='fight'){if(!n.enemy)throw Error('В этой сцене нет боя');return storyBattle(s,n,rng);}if(key==='cole'){if(!n.arbiter&&!n.camp)throw Error('Связь с Коулом здесь не решает задачу');q.result='Коул принимает обращение: «Ничего больше не подписывайте». Он добивается безопасного выхода, но контракт завершён лишь частично.';q.partial=true;q.afterStory='next';q.stage='storyResult';return s;}throw Error('Неизвестный выбор');}
function storyAdvance(s){const q=s.quest;if(q.stage==='intro')return storyEnter(s);if(q.stage==='storyResult'){if(q.afterStory==='battle'){q.check=null;return storyBattle(s,storyNode(s));}if(q.afterStory==='settlement')return offerSettlement(s);if(q.afterStory==='complete')return storyComplete(s);q.storyIndex++;return storyEnter(s);}return false;}
function rosterEnemy(s,n,rng){if(n.enemyId)return WORLD.inside.find(x=>x.id===n.enemyId);if(n.arbiter||n.camp&&s.quest.campArbiter)return WORLD.arbiters.find(x=>x.region===s.region&&x.role==='Рыцарь');if(n.renegade){const pool=WORLD.renegades.filter(x=>x.region===s.region&&(!n.final||x.role==='Капитан'));const available=pool.filter(x=>s.npcState?.[x.id]?.state!=='detained');return available.length?pick(rng,available):null;}return null;}
function storyBattle(s,n,rng=Math.random){const q=s.quest;let npc=rosterEnemy(s,n,rng);q.storyBattle={safe:!!n.safe,final:!!n.final,win:n.win,loss:n.loss,witness:!!n.witness,inside:!!n.inside};beginBattle(s,!!n.final);q.enemy.npc=npc||null;q.enemy.faction=npc?.faction||'';q.enemy.name=npc?.name||(n.enemy==='generated'?'R · '+q.generatedName+' «Хозяин корпуса»':n.enemy);q.enemy.mechanic=npc?.mechanic||n.mechanic||(['shell','mark','tempo','counter'][q.storyIndex%4]);q.enemy.armor=8+q.rank*3;q.enemy.maxHp=q.enemy.hp=Math.round([200,540,1100,1800,2000][q.rank]*(q.squad.length/3)*(q.rank===4&&q.squad.length===3?.85:1)*(n.final?1.2:1));q.enemy.damage=[20,40,65,88,85][q.rank]*(n.final?1.1:1)*(1+(q.squad.length-3)*(q.rank===4?.18:.10))*Math.min(1,q.squad.length/3);q.enemy.objects=0;q.enemy.stacks=0;q.enemy.intent='';q.enemy.sprite=npc?.faction==='Инсайд'?7:5;q.enemy.class=npc?.class||(['D','C','B','A','S'][q.rank]);q.enemy.baseArmor=q.enemy.armor;if(q.preSmoke!=null){q.enemy.smoke=3;s.party[q.preSmoke].effects.smoke=3;delete q.preSmoke;}
if(q.intervention&&q.rank>=2&&!n.final&&!q.helpShown){q.helpShown=true;const arb=WORLD.arbiters.find(x=>x.region===s.region&&x.role==='Рыцарь');log(q,arb.name+' уводит элитного противника: «Этот — мой. С остальными справитесь?»');q.enemy.hp=Math.round(q.enemy.hp*.9);}
if(npc)log(q,'«'+npc.quote+'»');enemyIntent(s);return s;}
function enemyIntent(s){const e=s.quest.enemy;const phase=s.quest.round%3;e.intent=({shell:phase===1?'Укрепление: защита повышена; следующий ответ — тяжёлый удар.':'Защита раскрыта: готовит тяжёлый удар.',absorb:phase===1?'Сфера поглощает часть ударов; разрядка следующим ответом.':'Сфера разряжается; затем окно для атаки.',dodge:'Уклонится от первого попадания; серия ударов пробивает уклонение.',counter:'Готовит контратаку на '+(s.quest.round%2?'обычную атаку':s.party[s.active].impulseName)+'.',nodes:'Устанавливает опоры: каждую можно разрушить отдельным действием.',tempo:'Темп растёт; перед каждым четвёртым ответом защититесь.',drain:'Отбирает Ци через проводящую метку. Разрушьте узел.',seal:'Нарушает контроль способности на два ответа; обычная атака и «'+s.party[s.active].impulseName+'» доступны.',mark:'Отмечает уязвимость выбранного героя.',frost:'Готовит ледяное ограничение движений.',pierce:'Следующий удар частично обходит защиту.',charge:'Подготовлен усиленный удар; используйте защиту.',regen:'Жизнеобеспечение восстановит HP, пока остаются узлы.',first:'Следующий первый удар силён. Защититесь заранее.',adapt:'Повторение одного типа атак усиливает его защиту.',cycle:phase===1?'Защитное построение.':phase===2?'Наступательное построение.':'Перестроение — окно для атаки.'})[e.mechanic]||'Готовит обычную атаку';e.dodged=false;e.absorbed=e.absorbed||0;e.counterType=s.quest.round%2?'attack':'qi';e.armor=e.baseArmor+(['shell','cycle'].includes(e.mechanic)&&phase===1?12:0);if(['nodes','drain','regen'].includes(e.mechanic)&&e.objects<2&&(s.quest.squad.length>=3||s.quest.round%3===1))e.objects++;}
function enemyObjects(s){return s.quest?.enemy?.objects||0;}
function attackObject(s,rng=Math.random){const q=s.quest,h=s.party[s.active];if(q?.stage!=='battle'||q.turn!=='party'||!q.squad.includes(s.active)||h.hp<=0||q.acted.includes(s.active)||!q.enemy.objects)throw Error('Опора недоступна');if(h.stun||h.fatigue)return action(s,'attack',rng);q.enemy.objects--;h.qi=Math.min(100,h.qi+12);log(q,h.name+' разрушает опорный узел.');finishAction(s);return s;}
function enemyReaction(s,a,d){const q=s.quest,e=q.enemy,h=s.party[s.active];if(d<=0)return;const phase=q.round%3;if(e.mechanic==='dodge'&&!e.dodged){const returned=Math.round(d*(a==='attack'&&h.stance==='rage'?.2:.65));e.hp=Math.min(e.maxHp,e.hp+returned);e.dodged=true;log(q,'Уклонение уменьшает первый удар на '+returned+'.');}if(e.mechanic==='absorb'&&phase===1){const absorbed=Math.round(d*.35);e.hp=Math.min(e.maxHp,e.hp+absorbed);e.absorbed+=absorbed;}if(e.mechanic==='counter'&&a===e.counterType){dealToHero(h,guardReduce(h,Math.round(e.damage*.35)),()=>.99,log.bind(null,q),e.name);log(q,'Сработала объявленная контратака.');}if(e.mechanic==='adapt'){if(e.lastAction===a)e.armor=Math.min(e.baseArmor+20,e.armor+4);else e.armor=e.baseArmor;e.lastAction=a;}}
function enemyBefore(s){const q=s.quest,e=q.enemy;if(!alive(s).length)return;const h=alive(s)[(q.round-1)%alive(s).length];e.damageBase=e.damageBase||e.damage;e.damage=e.damageBase;const phase=q.round%3;
if(e.mechanic==='shell'&&phase!==1)e.damage*=1.25;if(e.mechanic==='cycle'&&phase===2)e.damage*=1.25;
if(e.mechanic==='tempo')e.damage*=q.round%4===0?1.45:1+Math.min(.2,q.round*.03);
if(e.mechanic==='first')e.damage*=q.round===1?1.4:1;
if(e.mechanic==='charge'&&phase===0)e.damage*=1.3;
if(e.mechanic==='absorb'&&phase!==1&&e.absorbed){e.damage+=Math.min(e.damageBase,e.absorbed*.3);e.absorbed=0;}
if(e.mechanic==='nodes')e.damage*=1+e.objects*.12;
if(e.mechanic==='regen'&&e.objects){const heal=Math.round(e.maxHp*.025*e.objects);e.hp=Math.min(e.maxHp,e.hp+heal);log(q,'Жизнеобеспечение: +'+heal+' HP.');}
if(!e.seal){if(e.mechanic==='drain'&&e.objects){const d=Math.min(h.qi,8*e.objects);h.qi-=d;e.qi=Math.min(100,e.qi+d);log(q,'Проводящая метка забирает '+d+' Ци у '+h.name+'.');}if(e.mechanic==='seal'&&phase===1)h.effects.seal=2;if(e.mechanic==='mark'&&phase===1)h.effects.vulnerable=3;if(e.mechanic==='frost'&&phase===0)h.stun=1;}
}
function storyBattleEnd(s,victory,rng=Math.random){const q=s.quest;if(q?.stage!=='battle'||!q.missionId)return false;const n=storyNode(s),e=q.enemy,b=q.storyBattle||{};if(n.cargoEncounter){q.cargo.held=!!victory;if(!victory)q.partial=true;}q.turn='none';q.stage='storyResult';q.afterStory='next';q.nextCheck=victory?2:-2;q.result=victory?(b.win||'Противник отступает. Путь открыт.'):(b.loss||'Отряд отступает по запасному пути. История продолжается с осложнением.');if(victory){q.storyScore++;squadParty(s).forEach(h=>{h.hp=Math.min(stats(h).hp,h.hp+Math.round(stats(h).hp*.18));h.stun=0;});q.result+=' После столкновения отряд перевёл дух: +18% HP.';}else q.partial=!!b.final||q.partial;
if(!victory){squadParty(s).forEach(h=>{h.hp=Math.max(h.hp,Math.round(stats(h).hp*.3));h.stun=0;});}
if(e.npc){s.npcState=s.npcState||{};s.npcState[e.npc.id]={state:victory?(b.witness?'detained':'retreated'):'active',week:s.week};}
if(victory&&b.witness&&e.npc?.status==='R'&&e.npc.bounty){pay(s,Math.floor(e.npc.bounty/q.squad.length),0);q.result+=' Награда за подтверждённое задержание: '+e.npc.bounty+' крипты на отряд.';}
if(e.faction==='Арбитры'){if(victory){q.afterStory='settlement';q.result='Арбитр признаёт поражение. Появляется другой представитель Бюро: «Победа состоялась. Решим, кому полезно о ней знать». ';}else{q.partial=true;q.afterStory='complete';q.result='После завершения боя Арбитр применяет перчатку. Вы просыпаетесь в своей постели, не помня завершения задания. Вещи сохранены.';if(q.escalation)squadParty(s).forEach(h=>{h.fame=Math.round(h.fame*.9);h.sanction={until:(s.week||1)+5,tournament:.8};});}}
q.storyLog.push({index:q.storyIndex,battle:e.name,victory,result:q.result});return s;}
function offerSettlement(s){s.quest.stage='settlement';return s;}
function settlement(s,key,rng=Math.random){const q=s.quest;if(q?.stage!=='settlement')throw Error('Переговоры недоступны');if(key==='fight'){if(!q.escalationOffered||q.escalation>=2)throw Error('Ответный бой недоступен');q.escalationOffered=false;q.publicized=false;q.escalation=(q.escalation||0)+1;const role=q.escalation===1?'Капитан':'Магистр';const npc=WORLD.arbiters.find(x=>x.region===s.region&&x.role===role);storyBattle(s,{enemy:npc.name,enemyId:null,final:true,safe:true,win:'Старший Арбитр признаёт победу.',loss:'Вы проиграли ответное столкновение.'},rng);q.enemy.npc=npc;q.enemy.name=npc.name;q.enemy.faction='Арбитры';q.enemy.mechanic=npc.mechanic;q.enemy.maxHp=q.enemy.hp=Math.round(q.enemy.maxHp*(role==='Магистр'?1.5:1.2));enemyIntent(s);return s;}
if(q.publicized&&key!=='accept')throw Error('Победа уже опубликована');if(!['accept','publish','persuade'].includes(key))throw Error('Неизвестный ответ');if(key==='accept'){squadParty(s).forEach(h=>h.fameBuff={until:(s.week||1)+5,mul:1.05});q.result='Договор заключён: +5% к получаемой медийности на 5 недель.';}else{const pct=key==='persuade'?.1:q.enemy.npc?.role==='Магистр'?.7:q.enemy.npc?.role==='Капитан'?.5:.2;const amount=Math.max(1,Math.round(RANKS[q.rank].fame*(1+pct)));squadParty(s).forEach(h=>h.fame+=amount);q.result=key==='persuade'?'Согласованы условия без огласки. Бонус к награде медийности +10%.':'Победа опубликована в газете. Медийность начислена.';if(key==='publish'){q.publicized=true;addNews(s,'Отряд победил '+q.enemy.name,'Публичная победа над Арбитром.', 'interview');if((q.escalation||0)<2&&rng()<(q.escalation?.05:.15)){q.stage='settlement';q.result+=' Представитель Бюро требует ответной встречи. Можно заключить соглашение или принять бой.';q.escalationOffered=true;return s;}}}q.stage='storyResult';q.afterStory='complete';return s;}
function storyComplete(s){const q=s.quest;if(q.rewarded)return false;q.rewarded=true;q.stage='complete';q.turn='none';const factor=q.partial?.65:1+(q.cargo?.bonus||0);pay(s,Math.round(RANKS[q.rank].reward*([1,2,3,4,6][q.rank])*factor),20+q.rank*15,Math.round(RANKS[q.rank].fame*factor));dropLoot(s,Math.random);s.stones++;q.result=(q.result?q.result+' ':'')+(q.partial?'Миссия выполнена частично.':'Миссия выполнена.');if(q.rank===4){s.worldShift=(s.worldShift||0)+1;s.worldBalance.bureau++;}addNews(s,q.title,q.partial?'Отряд завершил контракт с осложнениями.':'Отряд успешно выполнил контракт.','interview');return s;}
function addNews(s,title,text,event=null){s.news=s.news||[];s.news.unshift({id:'news-'+(s.newsSeq=(s.newsSeq||0)+1),week:s.week||1,title,text,event,claimed:false});s.news=s.news.slice(0,40);}
function weeklyNews(s,rng=Math.random){if(s.newsWeek===s.week)return;s.newsWeek=s.week;const arb=pick(rng,WORLD.arbiters.filter(x=>x.region===s.region)),ren=pick(rng,WORLD.renegades.filter(x=>x.region===s.region));const candidates=[['Бюро приглашает на открытый мастер-класс',arb.name+' проведёт тренировку.','training'],['Команда ищет охрану поставки','После переноса турнирной площадки требуется доставка оборудования.','delivery'],['Назначен юридический матч','Трибунал передал спор двух команд на арену. Открыта регистрация в отборочный спарринг.','spar'],['Региональный кубок: результаты','Победитель — «Северный свет», финалист — «Новый горизонт». Результат внесён в выпуск; доступно интервью.','interview']];const item=pick(rng,candidates);addNews(s,...item);if(rng()<.3){s.npcState=s.npcState||{};const prev=s.npcState[ren.id];if(prev?.state==='detained'){s.npcState[ren.id]={state:'active',week:s.week};addNews(s,ren.name+' сбежал из-под стражи','Бюро расследует обстоятельства побега.','delivery');}else{s.npcState[ren.id]={state:'detained',week:s.week};addNews(s,arb.name+' задержал '+ren.name,'Задержанный направлен на разбирательство.','interview');}}}
function newsAction(s,id,rng=Math.random){if(s.quest||s.weekPhase==='preparation')throw Error('Сначала завершите миссию');const n=(s.news||[]).find(x=>x.id===id);if(!n||!n.event||n.claimed)throw Error('Возможность уже использована');if(n.event==='spar'){tournament(s,true);n.claimed=true;return s;}const h=s.party[s.active];if(h.actions<1)throw Error('Нужно действие недели');h.actions--;n.claimed=true;if(n.event==='training')h.xp+=15;else if(n.event==='delivery')h.coins+=35;else h.fame+=5;return s;}

/* Weekly individual tournaments: independent of the legacy leagues. */
function tournamentState(s){s.tournaments=s.tournaments||[];s.tournamentSeq=s.tournamentSeq||0;return s.tournaments;}
function createTournament(s,options={}){if(s.quest||s.weekPhase!=='actions')throw Error('Создание доступно во время недельных действий');tournamentState(s);const t=TOURNAMENTS.create('custom',options,s.week,'t'+(++s.tournamentSeq));s.tournaments.push(t);s.view='tournaments';return t.id;}
function joinTournament(s,key,idx){if(s.quest||s.weekPhase!=='actions')throw Error('Запись закрыта до следующей недели');if(!Number.isInteger(idx)||!s.party[idx])throw Error('Выберите героя');const list=tournamentState(s);let t=list.find(t=>t.id===key);if(!t&&TOURNAMENTS.PRESETS[key]){t=list.find(t=>t.kind===key&&t.startWeek===s.week&&t.status==='registration');if(!t){t=TOURNAMENTS.create(key,{},s.week,'t'+(++s.tournamentSeq));list.push(t);}}if(!t||t.status!=='registration'||t.startWeek!==s.week)throw Error('Запись недоступна');if(t.entries.includes(idx))throw Error('Герой уже записан');if(t.entries.length>=t.size)throw Error('Все места заняты');t.entries.push(idx);s.view='tournaments';return t.id;}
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
function tournamentNpc(kind,i,rng,skin){const tier=kind==='regional'?2:kind==='semi'?1:0;const h=hero(['Aster','Kairo','Nox','Vega','Riven','Echo','Orion','Nova'][i%8]+' '+String(i+1).padStart(2,'0'),WEAPONS[i%5].id,skin);h.portrait=catalog.resolve(skin,null,i+skin).portrait;h.xp=tier*180;h.weapon=genGear(rng,'weapon',tier,h.weapon.type);h.jacket=genGear(rng,'jacket',tier);h.skill={eff:EFFECTS[i%12][0],name:EFFECTS[i%12][1],icon:ICONS[i%ICONS.length]};resetFighter(h);return h;}
function rewardTournament(s,t){if(t.status!=='complete'||t.paid)return;t.paid=true;const winner=TOURNAMENTS.participant(t,t.winner);if(winner?.human!=null){const h=s.party[winner.human];h.coins+=Math.round(t.reward.coins*mods(s).coins*(h.sanction?.until>=s.week?h.sanction.tournament:1));h.rating=(h.rating||0)+t.reward.rating;h.trophies=h.trophies||[];if(t.reward.cup)h.trophies.push({id:t.id,name:'Кубок новичков',region:s.region,week:s.week});}addNews(s,t.name+' · результаты',winner.name+' — победитель. '+(t.kind==='custom'?'Пользовательский турнир, без рейтинговой награды.':'Награда: '+t.reward.coins+' крипты и '+t.reward.rating+' рейтинга.'),'interview');s.history.unshift({day:s.day,title:t.name,result:'Победитель: '+winner.name,coins:0});}
function prepareTournaments(s,rng=Math.random){if(s.quest)return false;const list=tournamentState(s);for(const t of list){if(t.status==='complete'){rewardTournament(s,t);continue;}if(t.startWeek>s.week)continue;if(t.status==='registration'){if(!t.entries.length&&t.kind!=='custom'){t.status='cancelled';continue;}let people=t.entries.map(i=>({id:'h'+i,human:i,name:s.party[i].name}));const looks=tournamentLooks(s,t);for(let i=people.length;i<t.size;i++){const fighter=tournamentNpc(t.kind,i,rng,looks[(i-t.entries.length)%looks.length]);people.push({id:t.id+'n'+i,human:null,name:fighter.name,fighter});}for(let i=people.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[people[i],people[j]]=[people[j],people[i]];}TOURNAMENTS.start(t,people);assignFaces(t);}let guard=0;while(t.status==='active'&&t.due<=s.week&&guard++<300){const pending=TOURNAMENTS.pending(t);for(const m of pending){const a=TOURNAMENTS.participant(t,m.a),b=TOURNAMENTS.participant(t,m.b);if(a.human!=null||b.human!=null)continue;const power=h=>{const st=stats(h);return st.hp*st.damage;};const pa=power(a.fighter),pb=power(b.fighter);while(m.status==='pending')TOURNAMENTS.mapResult(t,m.id,rng()<pa/(pa+pb)?m.a:m.b);}if(TOURNAMENTS.pending(t).length)break;TOURNAMENTS.progress(t);}rewardTournament(s,t);}return list.some(t=>t.status==='active'&&t.due<=s.week);}
function finishWeekEvents(s){s.weekPhase='tournaments';s.view='tournaments';if(!prepareTournaments(s))nextDay(s);return s;}
function finishTournamentWeek(s){if(s.quest||s.weekPhase!=='tournaments')throw Error('Турнирная часть недели ещё не началась');if(prepareTournaments(s))throw Error('Сначала сыграйте назначенные матчи');return nextDay(s);}
function startTournamentMatch(s,tid,mid){if(s.quest||s.weekPhase!=='tournaments')throw Error('Матчи проходят после недельных действий и задания');const t=tournamentState(s).find(t=>t.id===tid),m=t?.matches.find(m=>m.id===mid);if(!t||t.status!=='active'||t.due>s.week||m?.status!=='pending')throw Error('Матч недоступен');const entrants=[m.a,m.b].map(id=>TOURNAMENTS.participant(t,id));if(!entrants.some(p=>p.human!=null))throw Error('Матч NPC рассчитывается автоматически');s.quest={kind:'tournament',tournamentId:tid,tournamentMatch:mid,title:t.name,rank:t.kind==='regional'?2:t.kind==='semi'?1:0,squad:entrants.filter(p=>p.human!=null).map(p=>p.human),entrants,templates:entrants.map(p=>JSON.parse(JSON.stringify(p.human==null?p.fighter:s.party[p.human]))),earned:0,log:[],stage:'battle',scene:3};startTournamentMap(s);return s;}
function tournamentMatch(s){const q=s.quest,t=s.tournaments.find(t=>t.id===q.tournamentId);return {t,m:t.matches.find(m=>m.id===q.tournamentMatch)};}
function startTournamentMap(s){const q=s.quest,{m}=tournamentMatch(s);q.duel=q.templates.map(h=>{const f=JSON.parse(JSON.stringify(h));resetFighter(f);f.maxHp=stats(f).hp;f.armor=stats(f).defense;f.bleed=0;f.stunUsed=0;return f;});q.side=m.maps.length%2;q.stage='battle';q.round=1;q.steps=0;q.log=['Карта '+(m.maps.length+1)+' · BO'+m.bo+'. Арена восстанавливает HP и Ци перед каждой картой.'];q.acted=[];q.started=false;duelTurn(s);}
function duelTurn(s){const q=s.quest,p=q.entrants[q.side];const h=q.duel[q.side],e=q.duel[1-q.side];if(!q.started){q.started=true;const dot=(h.wound?h.woundDamage:0)+(h.burn?h.burnDamage:0)+(h.bleed||0)*8+(h.venomDmg||0);h.venomDmg=0;if(dot){h.hp=Math.max(0,h.hp-dot);log(q,h.name+': периодический урон '+dot+'.');}for(const k of ['wound','burn'])if(h[k])h[k]--;if(h.drain){const d=Math.min(12,h.qi);h.qi-=d;e.qi=Math.min(100,e.qi+d);h.drain--;}if(h.hp<=0)return finishTournamentMap(s,1-q.side);}q.turn=p.human==null?'boss':'party';if(p.human!=null)s.active=p.human;q.enemy=q.duel[1-q.side];q.enemy.sprite=q.entrants[1-q.side].human==null?5:q.duel[1-q.side].skin;}
function finishTournamentMap(s,winner){const q=s.quest,{t,m}=tournamentMatch(s);if(q.stage!=='battle')return false;TOURNAMENTS.mapResult(t,m.id,q.entrants[winner].id);q.stage='tournamentMapResult';q.turn='none';q.result=q.duel[winner].name+' выигрывает карту. Счёт '+m.score.join(':')+'.';return true;}
function continueTournament(s,rng=Math.random){const q=s.quest;if(q?.stage!=='tournamentMapResult')throw Error('Карта не закончена');const {t,m}=tournamentMatch(s);if(m.status==='pending'){startTournamentMap(s);return s;}s.quest=null;s.view='tournaments';TOURNAMENTS.progress(t);prepareTournaments(s,rng);return s;}
function surrenderTournament(s){const q=s.quest;if(!q?.tournamentMatch||q.stage!=='battle')throw Error('Нет текущей карты');return finishTournamentMap(s,1-q.side);}
function duelAction(s,a,rng=Math.random){const q=s.quest;if(q?.stage!=='battle')return false;const h=q.duel[q.side],e=q.duel[1-q.side],st=stats(h),cost=h.weapon.type==='ring'?5:0;const item=a.startsWith('item:')?a.slice(5):null;if(item&&(!CONSUMABLES.some(c=>c.id===item)||!h.pack.includes(item)))throw Error('Нет предмета');if(item&&h.stun&&item!=='neut')throw Error('Герой оглушён');if(!item&&!['attack','qi','skill','super','guard','focus'].includes(a))return false;if(!h.stun&&!h.fatigue&&((a==='qi'&&h.qi<20-cost)||(a==='skill'&&h.qi<25-cost)||(a==='super'&&(h.qi<70-cost||h.ult))))throw Error('Недостаточно Ци или разрушительная уже использована');

h.guard=0;let damage=0;const weak=(h.weak?.65:1)*outgoing(h);
if(item){const idx=h.pack.indexOf(item);h.pack.splice(idx,1);const owner=q.entrants[q.side].human;if(owner!=null){const pi=s.party[owner].pack.indexOf(item);if(pi<0)throw Error('Предмет уже потрачен');s.party[owner].pack.splice(pi,1);}q.templates[q.side].pack=h.pack.slice();if(item==='med')h.hp=Math.min(st.hp,h.hp+Math.round(st.hp*.4));if(item==='stab')h.qi=Math.min(100,h.qi+50);if(item==='rage')h.effects.rage=3;if(item==='leech')h.effects.leech=1;if(item==='smoke'){h.effects.smoke=3;e.smoke=3;}if(item==='neut'){for(const k of ['stun','fatigue','wound','burn','weak','mark','seal','drain','fracture','bleed','venomDmg','smoke'])h[k]=0;for(const k of ['weak','seal','vulnerable','rage'])delete h.effects[k];}log(q,h.name+' использует '+CONSUMABLES.find(c=>c.id===item).name+'.');}
else if(h.stun){h.stun--;log(q,h.name+' пропускает ход: оглушение.');}
else if(h.fatigue){h.fatigue=0;h.qi=Math.min(100,h.qi+25);log(q,h.name+' восстанавливает дыхание.');}
else if(a==='attack'){e.armor=stats(e).defense;const before=e.hp,life=h.hp;const hitResult=hit(h,e,st,rng,q);damage=before-e.hp;e.hp=before;h.hp=life;damage=Math.round(damage*weak);h.qi=Math.min(100,h.qi+12);if(h.effects.frenzy)h.effects.frenzy--;q.fx={kind:a,total:hitResult.dmg};}
else if(a==='qi'){h.qi-=20-cost;damage=Math.max(1,Math.round(st.damage*1.45*(h.weapon.type==='ring'?1.35:1)*weak*(h.seal?.5:1)*(e.mark?1.35:1))-Math.round(stats(e).defense*.5));}
else if(a==='skill'){h.qi-=25-cost;damage=['heal','barrier','reflect'].includes(h.skill.eff)?0:Math.round(st.damage*(h.skill.eff==='pierce'?1.4:.25)*weak*(e.mark?1.35:1));applySkill(h,e,rng,q);}
else if(a==='super'){h.qi-=70-cost;h.ult=true;damage=Math.max(1,Math.round(st.damage*2.5*weak*(e.mark?1.35:1))-stats(e).defense);}
else if(a==='guard'){h.guard=60*Math.pow(.5,h.defUses++);h.qi=Math.min(100,h.qi+10);}
else if(a==='focus')h.qi=Math.min(100,h.qi+40);
if(damage){if(h.smoke)damage=Math.round(damage*.75);const before=e.hp;const dealt=Math.min(before,dealToHero(e,guardReduce(e,damage),rng,t=>log(q,t),h.name));if(a==='attack'){const vamp=affixMods(h).lifeOnHit;if(vamp)h.hp=Math.min(st.hp,h.hp+Math.round(dealt*vamp/100));}if(h.effects.leech){h.hp=Math.min(st.hp,h.hp+Math.round(dealt*.7));delete h.effects.leech;}for(const k of ['rage','smoke'])if(h.effects[k])h.effects[k]--;if(e.effects.reflect)h.hp=Math.max(0,h.hp-Math.round(dealt*.6*(e.coins<0?.6:1)));log(q,h.name+': '+({attack:'атака',qi:h.impulseName,skill:h.skill.name,super:h.ultimate.name}[a])+' — '+dealt+' урона.');q.fx={kind:a,total:dealt};}else log(q,h.name+': '+({guard:'блок '+Math.round(h.guard)+'%',focus:'концентрация',skill:h.skill.name}[a]||'восстановление')+'.');
if(e.hp<=0)return finishTournamentMap(s,q.side);if(h.hp<=0)return finishTournamentMap(s,1-q.side);if(h.effects.regen)h.hp=Math.min(st.hp,h.hp+Math.round(st.hp*.08));for(const k of ['mark','weak','seal','fracture','smoke'])if(h[k])h[k]--;for(const k of ['regen','reflect'])if(h.effects[k]&&!(a==='skill'&&((k==='regen'&&h.skill.eff==='heal')||(k==='reflect'&&h.skill.eff==='reflect'))))h.effects[k]--;if(h.effects.barT&&!(a==='skill'&&h.skill.eff==='barrier')&&!--h.effects.barT)h.effects.barrier=0;if(h.qi===0)h.fatigue=1;
q.steps++;if(q.steps>=300){const scores=q.duel.map(f=>f.hp/f.maxHp);log(q,'Лимит арены: решение по доле оставшегося HP.');return finishTournamentMap(s,scores[0]===scores[1]?q.side:scores[0]>scores[1]?0:1);}q.side=1-q.side;q.round=Math.floor(q.steps/2)+1;q.started=false;duelTurn(s);return true;}
function duelItem(s,id){if(!s.quest?.tournamentMatch||s.quest.turn!=='party')throw Error('Нет хода игрока');return duelAction(s,'item:'+id);}
function duelAuto(s,rng=Math.random){const q=s.quest,h=q.duel[q.side],e=q.duel[1-q.side],eff=h.skill.eff;const fresh=eff==='heal'?h.hp<h.maxHp*.7&&!h.effects.regen:eff==='barrier'?!h.effects.barrier:eff==='reflect'?!h.effects.reflect:eff==='frenzy'?!h.effects.frenzy:eff==='charge'?!e.burn:eff==='pierce'?!e.fracture:eff==='stun'?(e.stunUsed||0)<3:!e[eff];return duelAction(s,h.stun||h.fatigue?'attack':!h.ult&&h.qi>=70?'super':h.qi>=25&&fresh?'skill':h.qi>=40?'qi':'attack',rng);}

/* Городская жизнь v7. Числа экономики — тестовые предложения, см. docs/CITY_V7.md. */
const CITIES={Америка:{name:'Нью-Йорк',view:'Манхэттен и залив',accent:'#55cdea'},Европа:{name:'Берлин',view:'бульвары и башня Конкорда',accent:'#e9c985'},Север:{name:'Москва',view:'река и индустриальный центр',accent:'#9dc9ed'},Корея:{name:'Сеул',view:'река и экраны Звёздной Серии',accent:'#d6a5ff'},Азия:{name:'Пекин',view:'сады и научные башни',accent:'#92d4b0'}};
const HOUSING=[{tier:1,name:'Городская студия',price:1500,desc:'Небольшая светлая студия. Город начинается прямо за окном.'},{tier:2,name:'Квартира с панорамой',price:4500,desc:'Просторная комната, широкое окно и собственное место для тренировок.'},{tier:3,name:'Пентхаус',price:12000,desc:'Весь город как на ладони. Высокие окна, терраса и мягкий вечерний свет.'}];
const FOODS=[{id:'power',name:'Обед бойца',price:90,desc:'+10% урона на ближайшую миссию.'},{id:'vitality',name:'Плотный завтрак',price:80,desc:'+15% максимального HP на ближайшую миссию.'},{id:'insight',name:'Чай и лёгкий ужин',price:70,desc:'+1 к ролевым проверкам ближайшей миссии. Не влияет на «Своё».'}];
const NEGATIVE_EFFECTS=['weak','seal','vulnerable','wound','burn','bleed','poison','venomDmg','drain','mark','frost','stun','fatigue'];
function cityState(s){s.party.forEach(h=>{h.homes=h.homes||{};h.location=h.location||'home';h.deposits=h.deposits||[];h.credit=!!h.credit;h.food=h.food||null;h.missionFood=h.missionFood||null;});if(!s.mall)mallStock(s);return s;}
function homeTier(s,h=s.party[s.active]){return h.homes?.[s.region]||0;}
function availableCoins(h){return h.coins+(h.credit?5000:0);}
function spend(s,h,amount){if(!Number.isSafeInteger(amount)||amount<0)throw Error('Некорректная цена');if(availableCoins(h)<amount)throw Error('Не хватает крипты или кредитного лимита');h.coins-=amount;}
function baseHero(s){if(s.quest)throw Error('Доступно только вне миссии и боя');return s.party[s.active];}
function navigate(s,view){const h=baseHero(s),home=['room','gear','computer','loadout'].includes(view),city=['city','board','shop','cafe','club','lore','tournaments','housing','park','bank','casino'].includes(view);if(!home&&!city)throw Error('Адрес не найден');if(s.weekPhase==='preparation'&&city&&view!=='shop')throw Error('Сначала завершите подготовку к миссии');if(city&&s.weekPhase==='tournaments'&&view!=='tournaments')throw Error('Сначала завершите турниры недели');if(city&&h.location!=='city'&&s.weekPhase!=='preparation'&&s.weekPhase!=='tournaments'){if(!homeTier(s,h)){if(h.actions<1)throw Error('Поездка из пригорода требует 1 действие. Завершите ход недели.');h.actions--;}h.location='city';}if(home)h.location='home';s.view=view;return s;}
function buyHome(s,tier){const h=baseHero(s),lot=HOUSING.find(x=>x.tier===tier);if(!lot||tier<=homeTier(s,h))throw Error('Выберите квартиру лучше текущей');spend(s,h,lot.price);h.homes[s.region]=tier;return s;}
function mallItem(rng,slot,tier,type){const fixed=()=>.37,item=genGear(tier===4?fixed:rng,slot,tier,type);item.variant=0;item.power=([0,2,7,13,22][tier])+(tier===4?0:rand(rng,[1,3,4,5,1][tier]));if(tier===4){item.name=slot==='weapon'?({sword:'Монолит',ring:'Резонанс',katana:'Горизонт',daggers:'Близнецы',spear:'Меридиан'})[item.type]:'Куртка Авангард';item.affixes=rollAffixes(fixed,slot,4,0);}const factor=slot==='jacket'?1.18:({sword:1.15,ring:1.08,katana:1.2,daggers:1,spear:1.1})[item.type];item.price=Math.round(([0,550,1400,3200,6500][tier]+item.power*25)*factor/10)*10;return item;}
function mallStock(s,rng=Math.random){const pool=WEAPONS.map(w=>w.id),quality=()=>{const v=rng();return v<.55?1:v<.85?2:v<.98?3:4;};s.mall={week:s.week||1,weapons:Array.from({length:3},()=>mallItem(rng,'weapon',quality(),pool.splice(rand(rng,pool.length),1)[0])),jackets:Array.from({length:3},()=>mallItem(rng,'jacket',quality()))};return s;}
function buyMall(s,slot,index){const h=baseHero(s);if(!['weapons','jackets'].includes(slot)||!Number.isInteger(index))throw Error('Нет такого лота');const it=s.mall?.[slot]?.[index];if(!it)throw Error('Лот уже продан');spend(s,h,it.price);h.bag.push(it);s.mall[slot][index]=null;return s;}
function buyFood(s,id){const h=baseHero(s),food=FOODS.find(f=>f.id===id);if(!food)throw Error('Блюдо не найдено');if(h.food)throw Error('Вы уже подготовили питание к миссии');spend(s,h,food.price);h.food=id;return s;}
function walkPark(s){const h=baseHero(s);if(h.actions<1)throw Error('Нужно 1 действие');h.actions--;for(const key of NEGATIVE_EFFECTS){delete h.effects[key];if(key in h)h[key]=0;}delete h.effects.rage;return s;}
function bankCredit(s,enabled=true){const h=baseHero(s);if(!enabled&&h.coins<0)throw Error('Сначала погасите долг');h.credit=!!enabled;return s;}
function bankDeposit(s,amount){const h=baseHero(s);amount=Number(amount);if(!Number.isSafeInteger(amount)||amount<1||amount>h.coins)throw Error('Во вклад можно внести только собственную крипту, целое положительное число');h.coins-=amount;h.deposits.push({principal:amount,start:s.week,due:s.week+10,status:'active'});return s;}
function settleDeposits(s){for(const h of s.party)for(const d of h.deposits||[])if(d.status==='active'&&d.due<=s.week){d.payout=Math.floor(d.principal*1.2);h.coins+=d.payout;d.status='paid';d.paidWeek=s.week;}}
function playCasino(s,game,bet,choice={},rng=Math.random){const h=baseHero(s);bet=Number(bet);if(!Number.isSafeInteger(bet)||bet<1||bet>5000)throw Error('Ставка: целое число от 1 до 5000');if(!['slot','roulette'].includes(game))throw Error('Игра не найдена');if(game==='roulette'&&(!['red','black'].includes(choice.color)||!Number.isInteger(Number(choice.number))||Number(choice.number)<0||Number(choice.number)>99))throw Error('Выберите цвет и число 0–99');if(h.coins<bet)throw Error('Для игры нужны собственные средства');let result;if(game==='roulette'){const roll=rng(),color=roll<.45?'red':roll<.9?'black':'green',number=rand(rng,100),multiplier=color===choice.color?(number===Number(choice.number)?10:2):0;result={game,color,number,multiplier};}else{const reels=[rand(rng,5),rand(rng,5),rand(rng,5)],unique=new Set(reels).size;result={game,reels,multiplier:unique===1?10:unique===2?1:0};}const payout=bet*result.multiplier;h.coins+=payout-bet;s.casinoResult={...result,hero:s.active,bet,payout,net:payout-bet};return s;}
function normalizeActive(s){const q=s.quest;if(!q||!q.squad?.length)return s;const valid=q.squad.filter(i=>s.party[i]),living=valid.filter(i=>s.party[i].hp>0);if(!valid.includes(s.active)||q.stage==='battle'&&living.length&&s.party[s.active]?.hp<=0)s.active=living.find(i=>!q.acted?.includes(i))??living[0]??valid[0];return s;}
const MISSION_DETAILS={
 Америка:['На соседнем фасаде сменяются портреты участников регионального чемпионата. Курьер в форме команды придерживает вам дверь: до вечернего эфира город живёт обычной жизнью.','За защитным стеклом дежурный Бюро отмечает маршрут. Здесь помнят, почему официальные поединки переносят на арену: целая улица дороже любого спора.','Тёплый свет терминала ложится на мокрый асфальт. На экране новостей бегут результаты лиги, но ваш контракт ещё не стал заголовком.'],
 Европа:['За старым каменным фасадом гудят новые подъёмники. На вывеске клуба рядом дата основания и расписание матчей Конкорда.','У входа сохранили старую мозаику; над ней висит современный кристальный указатель Бюро. Сотрудник убирает чашку чая и освобождает вам проход.','Трамвай звенит за оградой. Прохожие спорят о турнирной сетке, пока вы заканчиваете дело, которого в афише нет.'],
 Север:['Над складскими крышами поднимается пар. Смена идёт к проходной, и кто-то машет вам перчаткой: Спектров здесь узнают по работе, а не по афишам.','Между заводскими корпусами устроили маленький сквер. На табло у проходной рядом с графиком смен висит расписание Континентальной лиги.','В окнах горит тёплый свет, рабочие ждут вечерний транспорт. Ваша задача — закончить дело так, чтобы их обычный день продолжился.'],
 Корея:['На фасаде торгового центра идёт повтор вчерашнего финала. Уличный экран отсчитывает время до нового эфира Звёздной Серии.','Дрон с рекламой проплывает над улицей. За стеклянными дверями сотрудники команды сворачивают съёмку, освобождая пространство для вашей работы.','Посетители ближайшего кафе на секунду отвлекаются от трансляции. История о вас может появиться в следующем выпуске, но сейчас важен контракт.'],
 Азия:['За воротами тихого сада видны лабораторные башни. Сотрудники несут кондукторы в защищённых футлярах: даже исследование Ци здесь начинается с осторожности.','Пахнет чаем и нагретым металлом. Техник проверяет приборы, а с открытой площадки слышен размеренный счёт тренирующихся Спектров.','Солнце ложится на черепичные крыши между новыми корпусами. На проходной горит кристальный знак Бюро, дальше снова начинается обычный город.']};
function missionDetail(s){const q=s.quest;if(!q?.missionId||q.storyNodes)return '';const n=storyNode(s);if(n?.camp)return 'Браслеты подавления превращают даже сильного Спектра в обычного работника. Здесь меряют время сменами, а имена за воротами заменяют суммами наград. Не каждый заключённый готов ждать освобождения.';if(q.rank===4)return ['Сведения об операции не появятся в открытой сетке Бюро. Там, где заканчиваются официальные матчи, интересы команд, корпораций и Инсайда пересекаются без зрителей.','Вы помните Прецедент Острова: поединок Спектров за пределами арены может стать бедствием. Даже здесь важны не только победа, но и те, кто окажется рядом.','Камень лишь пробуждает Ци. Ни Бюро, ни самые богатые команды до сих пор не могут объяснить, почему откликается один человек из ста тысяч.'][q.storyIndex%3];const list=MISSION_DETAILS[s.region]||MISSION_DETAILS.Америка;return list[(q.storyIndex+Number(q.missionId.slice(1)||0))%list.length];}

return {activeLook,PORTRAITS,appearance,narrateFight,CITIES,HOUSING,FOODS,homeTier,availableCoins,spend,navigate,buyHome,mallItem,mallStock,buyMall,buyFood,walkPark,bankCredit,bankDeposit,playCasino,normalizeActive,missionDetail,storyDC,duelItem,TOURNAMENTS,createTournament,joinTournament,unjoinTournament,prepareTournaments,finishTournamentWeek,startTournamentMatch,continueTournament,surrenderTournament,WORLD,campaignOffer,storyCheck,storyChoice,storyAdvance,storyNode,storyBattleEnd,newsAction,issueLicense,testParty,enemyObjects,attackObject,offerSettlement,settlement,offer,ROLE_SKILLS,NARRATIONS,setRoleSkills,roleBonus,challengeSkill,enroll,cancelEnrollment,finishTurn,readyHero,nextSeason,APPROACHES,CHALLENGES,missionBricks,challengeBonus,challengeSelect,challengeRoll,challengeContinue,worldChoice,EFFECTS,ICONS,ITEMS,PACK_PRICES,SITUATIONS,choose,migrate,setSkills,buy,buyPack,moveItem,transfer,useItem,autoStep,gear,jacket,squadParty,VERSION,REGIONS,RANKS,WEAPONS,RARITIES,STANCES,SCENES,NPCS,BEASTS,AFFIXES,CONSUMABLES,WEAPON_PRICE,ORANGE_NAMES,newGame,board,start,roll,select,stance,action,boss,win,fail,leave,abandon,advance,tournament,activity,nextDay,equip,stats,mods,regionDesc,alive,genGear,affixText,affixMods,addCons,buyCons,buyWeapon,shopStock,useCons,evacuate,dropLoot,lootSlots,rankOf,sharpen,reroll,buyOrange,awardCup,renameItem,LEGENDARY,LORE_NOTES,ORANGE_PRICE};
});
