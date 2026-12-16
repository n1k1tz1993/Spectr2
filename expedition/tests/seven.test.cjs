const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
const E=require('../engine'),V=require('../visuals');
const s=E.enableCareer(E.newGame(['Ник','Юля'],['sword','ring'],'Азия',[25,26]));
const scene=(id,squad=[0])=>E.gmStart(s,'seven',id,squad);
test('Семёрка — семь S-боссов, девять обликов и три кадра на облик',()=>{
 const rows=E.gmRoster(s,'seven'),arts=new Set(),save=JSON.stringify(s);
 a.equal(rows.length,7);
 rows.forEach((r,i)=>{
  a.equal(r.role,'№'+(7-i));a.equal(E.careerRank(r),'S');
  if(i)a.ok(r.rating>rows[i-1].rating);
  const d=scene(r.id),e=d.quest.enemy;
  for(let phase=0;phase<(r.id==='satori'?3:1);phase++){
   const f={...e,art:r.id==='satori'?'satori'+phase:e.art};
   const style=V.fighterStyle(f);arts.add(style.id);a.equal(style.id,f.art);
   a.ok(V.portrait(f).includes(style.file));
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
