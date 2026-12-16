const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../engine'),V=require('../visuals');
const s=E.enableCareer(E.newGame(['Анна','Игорь'],['sword','ring'],'Азия',[25,26]));
test('Все ранги и атласы ГМ',()=>{
 const expected=['CB','BA','A','CB','CB','DCB','DCB','DCB','CB','BA','A','A'];
 E.gmRoster(s,'cast').forEach((row,i)=>{
  const ranks=new Set();
  for(const n of [0,.5,.999]){
   const d=E.gmStart(s,'cast',row.id,[1],[],()=>n),e=d.quest.enemy;
   ranks.add(e.class);a.equal(d.active,1);a.equal(E.careerRank(e),e.class);a.ok(e.hp>0&&e.damage>0);
   const v=V.fighterStyle(e);a.equal(v.id,row.id);a.equal(v.frames.length,6);
   a.equal(Object.keys(v.poses).length,i<5||i>=8?3:0);
   a.equal(fs.readFileSync(__dirname+'/../../'+v.file).toString('ascii',8,12),'WEBP');
  }
  a.equal([...ranks].join(''),expected[i]);
 });
});
test('Любой соперник и квест на отдельной копии',()=>{
 const original=JSON.stringify(s);
 const index=fs.readFileSync(__dirname+'/../../index.html','utf8');
 const ctx={window:{},REGIONS:E.REGIONS,npcRating:n=>Math.round(n*30)};
 vm.runInNewContext(index.slice(index.indexOf('const ELITE_DATA ='),index.indexOf('const ELITE_RANK =')),ctx);
 const pros=ctx.window.spectrPros;
 a.ok(pros.length>=60);
 for(const group of ['pros','arbiters','boss','missions','ladder','party']){
  const rows=E.gmRoster(s,group,pros);a.ok(rows.length);
  for(const r of group==='ladder'?[rows[0],rows.at(-1)]:rows){
   const d=E.gmStart(s,group,r.id,group==='party'?[1-r.human]:[0,1],pros);
   if(group==='missions'){a.equal(d.quest.stage,'intro');continue;}
   a.equal(d.quest.enemy.name,r.name);if(group==='pros')a.deepEqual(Object.values(d.quest.enemy.equipment).map(x=>x.tier),[3,3]);
   for(let j=0;j<800&&d.quest.stage==='battle';j++)E.autoStep(d);
   a.ok(['complete','defeat'].includes(d.quest.stage));
  }
 }
 a.throws(()=>E.gmStart(s,'party','hero-1',[0,1]));
 a.throws(()=>E.gmStart(s,'cast','wolf',[]));
 a.equal(JSON.stringify(s),original);
});
test('ГМ — экипировка обеих фракций и охотника',()=>{
 for(const [id,tiers] of Object.entries({'cultist':[1],'renegade':[1],spectre:[1,2],'cult-spectre':[1,2],hunter:[3],'cult-leader':[3],'renegade-leader':[3]})){
  for(const n of [0,.999]){
   const d=E.gmStart(s,'cast',id,[0,1],[],()=>n),e=d.quest.enemy;
   for(const item of Object.values(e.equipment))a.equal(item.tier,n?tiers.at(-1):tiers[0]);
   if(id==='cult-leader')a.equal(e.equipment.weapon.type,'scythe');
   if(id==='cultist')a.equal(e.equipment.weapon.type,'katana');
   const st=E.stats({...e.equipment,strength:e.strength});
   a.deepEqual([e.maxHp,e.damage,e.armor],[st.hp,st.damage,st.defense]);
   for(let j=0;j<800&&d.quest.stage==='battle';j++)E.autoStep(d);
   a.ok(['complete','defeat'].includes(d.quest.stage));
  }
 }
});
test('ГМ — случайный Спектр из лестницы для одного героя и партии',()=>{
 a.deepEqual(E.gmRoster(s,'random').map(r=>r.rank),[...'DCBA']);
 for(const [rank,allowed] of Object.entries({D:[0],C:[1,2],B:[2,3],A:[2,3]})){
  const types=new Set(),names=new Set();
  for(const n of [0,.999]){
   const squad=n?[0,1]:[1];
   const q=E.gmStart(s,'random','random-'+rank,squad,[],()=>n).quest;
   a.deepEqual(q.squad,squad);a.equal(q.enemy.class,rank);a.equal(E.careerRank(q.enemy),rank);
   for(const item of Object.values(q.enemy.equipment))a.ok(allowed.includes(item.tier));
   types.add(q.enemy.equipment.weapon.type);names.add(q.enemy.name);
  }
  a.equal(types.size,2);a.equal(names.size,2);
 }
 a.throws(()=>E.gmStart(s,'random','random-S',[0]));
});
