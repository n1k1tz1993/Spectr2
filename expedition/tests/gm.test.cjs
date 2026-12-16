const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../engine'),V=require('../visuals');
const s=E.enableCareer(E.newGame(['Анна','Игорь'],['sword','ring'],'Азия',[25,26]));
test('Все ранги и атласы ГМ',()=>{
 const expected=['CB','BA','A','CB','CB','DCB','DCB','DCB'];
 E.gmRoster(s,'cast').forEach((row,i)=>{
  const ranks=new Set();
  for(const n of [0,.5,.999]){
   const d=E.gmStart(s,'cast',row.id,[1],[],()=>n),e=d.quest.enemy;
   ranks.add(e.class);a.equal(d.active,1);a.equal(E.careerRank(e),e.class);a.ok(e.hp>0&&e.damage>0);
   const v=V.fighterStyle(e);a.equal(v.id,row.id);a.equal(v.frames.length,6);
   a.equal(Object.keys(v.poses).length,i<5?3:0);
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
   a.equal(d.quest.enemy.name,r.name);
   for(let j=0;j<800&&d.quest.stage==='battle';j++)E.autoStep(d);
   a.ok(['complete','defeat'].includes(d.quest.stage));
  }
 }
 a.throws(()=>E.gmStart(s,'party','hero-1',[0,1]));
 a.throws(()=>E.gmStart(s,'cast','wolf',[]));
 a.equal(JSON.stringify(s),original);
});
