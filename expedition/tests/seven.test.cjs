const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
const E=require('../engine'),V=require('../visuals');
const s=E.enableCareer(E.newGame(['Ник','Юля'],['sword','ring'],'Азия',[25,26]));
const scene=(id,squad=[0])=>E.gmStart(s,'seven',id,squad);
test('Семёрка — семь S-боссов, девять обликов и десять поз на облик',()=>{
 const rows=E.gmRoster(s,'seven'),arts=new Set(),save=JSON.stringify(s);
 a.equal(rows.length,7);
 rows.forEach((r,i)=>{
  a.equal(r.role,'№'+(7-i));a.equal(E.careerRank(r),'S');
  if(i)a.ok(r.rating>rows[i-1].rating);
  const d=scene(r.id),e=d.quest.enemy;
  for(let phase=0;phase<(r.id==='satori'?3:1);phase++){
   const f={...e,art:r.id==='satori'?'satori'+phase:e.art};
   const style=V.fighterStyle(f);arts.add(style.id);a.equal(style.id,f.art);
   a.ok(V.portrait(f).includes(style.face));
   a.ok(fs.existsSync(__dirname+'/../../'+style.file));
   for(const [x,y,w,h,ax,ay] of [style.still,...style.frames]){
    a.ok(x>=0&&y>=0&&x+w<=836.01&&y+h<=836.01&&ax<=w&&ay<=h);
   }
  }
  for(let i=0;i<500&&d.quest.stage==='battle';i++)E.autoStep(d);
  a.ok(d.quest.won||d.quest.stage==='defeat');
 });
 a.equal(arts.size,9);a.equal(JSON.stringify(s),save);
});
test('С.А.Т.О.Р.И. — непрерывный бой без сброса HP, ульты и сумки',()=>{
 const d=scene('satori',[0,1]),q=d.quest,h=d.party[0];
 h.hp=130;h.ult=true;h.pack=['med'];q.enemy.hp=1;
 const before=JSON.parse(JSON.stringify(d));
 E.action(d,'attack');a.equal(V.plan(before,d,'attack').damage,1);
 a.equal(q.enemy.art,'satori1');a.equal(d.active,1);
 a.equal(h.hp,130);a.equal(h.ult,true);a.deepEqual(h.pack,['med']);
 q.enemy.hp=1;E.action(d,'attack');a.equal(q.enemy.art,'satori2');a.equal(q.turn,'boss');
 q.enemy.stun=1;E.boss(d);q.enemy.hp=1;E.action(d,'attack');a.equal(q.won,true);
});
test('Смена корпуса от периодического урона даёт следующий ход отряду',()=>{
 const d=scene('satori'),q=d.quest;
 q.enemy.hp=1;q.enemy.bleed=1;E.action(d,'guard');E.boss(d);
 a.equal(q.enemy.art,'satori1');a.equal(q.turn,'party');a.equal(q.enemy.bleed,0);
});
test('Лидер блокирует Цы у всей партии, разрешает обычные действия и не вызывает усталость',()=>{
 const d=scene('silence',[0,1]);
 for(const h of d.party){
  h.pack=['stab','batt'];a.equal(h.qi,0);
  for(const id of h.pack)a.throws(()=>E.useCons(d,d.active,id),/подавлена/);
  for(const cmd of ['qi','skill','super','focus'])a.throws(()=>E.action(d,cmd),/подавляет/);
  E.action(d,d.active?'attack':'guard');a.equal(h.qi,0);a.equal(h.fatigue,0);
 }
 E.boss(d);a.equal(d.quest.enemy.qi,0);
 a.ok(s.party.every(h=>!h.noQi));
});
test('ГМ — отдельный портрет каждого из 21 облика и полный набор поз Семёрки',()=>{
 const faces=new Set();
 const ids=E.gmRoster(s,'cast').map(r=>r.id).concat(E.gmRoster(s,'seven').flatMap(r=>r.id==='satori'?['satori0','satori1','satori2']:[r.id]));
 for(const art of ids){
  const v=V.fighterStyle({art}),html=V.portrait({art});
  a.ok(html.includes('-faces.webp'));faces.add(html);
  a.ok(fs.existsSync(__dirname+'/../../'+v.face));
  if(!v.extraPins)continue;
  a.ok(fs.existsSync(__dirname+'/../../'+v.support));
  a.equal(Object.keys(v.poses).length,7);
  for(const [x,y,w,h,ax,ay] of Object.values(v.poses)){
   a.ok(x>=0&&y>=0&&x+w<=900.01&&y+h<=2100.01&&ax<=w&&ay<=h);
  }
  for(const [action,time,key] of [['attack',.1,'windup'],['hurt',.1,'recoil'],['hurt',.9,'down'],['item',.5,'item'],['focus',.5,'focus'],['guard',.5,'guard'],['raise',.5,'raise']])
   a.equal(V.pose(art,null,action,time),key);
 }
 a.equal(faces.size,21);
});
test('Медитация, усиление и один расходник на облик',()=>{
 for(const r of E.gmRoster(s,'seven')){
  const d=scene(r.id),q=d.quest,e=q.enemy;
  function turn(){
   q.turn='boss';const before=JSON.parse(JSON.stringify(d));
   E.boss(d,()=>.99);
   return V.plan(before,d,'auto');
  }
  q.round=2;
  a.equal(turn().action,'focus');a.equal(e.charged,true);
  a.equal(turn().action,'super');a.ok(!e.charged);
  e.hp=10;
  a.equal(turn().action,'item');a.equal(e.hp,10+Math.round(.1*e.maxHp));
  a.ok(['attack','qi'].includes(turn().action));
 }
});
