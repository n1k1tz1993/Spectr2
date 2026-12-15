// Paired mirror fixtures. Run from repository root with node tools/combat-balance.cjs 12
const E=require(process.env.ENGINE||'../expedition/engine'),T=E.TOURNAMENTS;
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const r=seed(90210), reps=Number(process.argv[2]||4);
const s=E.newGame(['A'],['sword'],'Север',[25]);
E.joinTournament(s,'rookie',0);s.weekPhase='tournaments';E.prepareTournaments(s,r);
const t=s.tournaments[0],m=T.pending(t)[0];E.startTournamentMatch(s,t.id,m.id);
const fixture=JSON.stringify(s.quest),match=JSON.stringify(m);
const effects=E.EFFECTS.map(([id])=>id),types=E.WEAPONS.map(w=>w.id);
let limit=0,total=0,steps=0,first=0;
const table={},itemMode=process.argv[3]==='items';
function fight(a,b,type,tier,n,firstSide,item){
 Object.assign(m,JSON.parse(match));s.quest=JSON.parse(fixture);
 const q=s.quest,rng=seed(n);
 for(const [i,h] of q.duel.entries()){
  h.weapon=E.gear(type,tier);h.jacket=E.jacket(tier);h.xp=tier*180;h.coins=0;
  h.skill.eff=i?b:a;h.hp=h.maxHp=E.stats(h).hp;h.armor=E.stats(h).defense;
  h.pack=i||!item?[]:[item];
 }
 s.party[0].pack=item?[item]:[];
 q.side=firstSide;q.duel.forEach(h=>h.effects={});if(!process.env.NO_BARRIER)E.openingBarrier(q);
 for(let j=0;q.stage==='battle';j++){
  if(j>301)throw Error('Loop');
  if(item&&!q.side&&q.duel[0].pack.length&&!E.blockedItem(q.duel[0],item)){
   const h=q.duel[0];if(!['stim','vamp','crit','batt'].includes(item)||item==='crit'&&h.qi<25||item==='batt'&&h.qi>=45||['vamp','stim'].includes(item)&&h.hp<h.maxHp*.85){
    q.turn='party';E.duelItem(s,item,rng);continue;
   }
  }
  E.autoStep(s,rng);
 }
 if(!q.duel.every(h=>Number.isFinite(h.hp)&&h.hp<=h.maxHp&&h.qi>=0&&h.qi<=100))throw Error('Invalid vitals');
 const w=m.score[0]?0:1;
 if(q.steps>=300)limit++;total++;steps+=q.steps+1;if(w===firstSide)first++;
 return w;
}
function record(key,won){const row=table[key]??=[0,0];row[0]+=+won;row[1]++;}
for(let k=0;k<reps;k++)for(let tier of [0,2,4])for(let type of types){
 if(itemMode){
  for(const a of effects)for(const item of E.CONSUMABLES)for(let f of [0,1]){
   const n=r()*2**32>>>0;
   record(item.id,fight(a,a,type,tier,n,f,item.id)===0);
   record('control',fight(a,a,type,tier,n,f)===0);
  }
 }else for(let i=0;i<effects.length;i++)for(let j=i+1;j<effects.length;j++){
  const n=r()*2**32>>>0;
  for(let f of [0,1]){
   const winner=fight(effects[i],effects[j],type,tier,n,f);
   record(effects[i],winner===0);record(effects[j],winner===1);
  }
 }
}
console.table(Object.fromEntries(Object.entries(table).map(([id,[w,n]])=>[id,{bouts:n,win:+(w*100/n).toFixed(2)}])));
console.log({total,limit,meanTurns:steps/total,firstWin:first/total});
