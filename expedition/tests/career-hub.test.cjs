const test=require('node:test'),a=require('node:assert/strict'),E=require('../engine.js');
const make=(n=1)=>E.enableCareer(E.newGame(Array.from({length:n},(_,i)=>'Игрок '+i),Array(n).fill('sword'),'Север'));
const rng=()=>.4;
test('weekly board persistent, distinct C missions, personal D and weekly refresh',()=>{
 const s=make(2);E.board(s,rng);
 const week=E.weeklyMissionBoard(s,0,rng),other=E.weeklyMissionBoard(s,1,()=>.9);
 a.deepEqual(week.map(m=>m.rank),[0,1,1,2,3,4]);
 a.notEqual(week[1].missionId,week[2].missionId);
 a.equal(week[0].owner,0);a.equal(other[0].owner,1);a.deepEqual(week.slice(1),other.slice(1));
 a.deepEqual(E.weeklyMissionBoard(s,0,()=>.1),week);
 E.nextDay(s);const next=E.weeklyMissionBoard(s,0,rng);
 a.notEqual(next[0].weeklyId,week[0].weeklyId);
 a.ok(next.slice(1).every(m=>!week.some(x=>x.missionId===m.missionId)));
});
test('weekly registration consumes one action per enrolled hero, not twice when editing',()=>{
 const s=make(2);E.board(s,rng);E.enroll(s,0,[0,1]);a.deepEqual(s.party.map(h=>h.actions),[2,2]);a.equal(s.quest,null);E.enroll(s,0,[0,1]);a.deepEqual(s.party.map(h=>h.actions),[2,2]);
 E.finishTurn(s,0);E.finishTurn(s,1);a.equal(s.weekPhase,'preparation');E.readyHero(s);E.readyHero(s);a.equal(s.quest.rank,0);
});
test('introduction: four unique entrants, BO1, two wins, exact bonus, no spent actions or rating',()=>{
 let s=make(2);E.board(s,rng);E.startIntroduction(s,rng);let games=0;
 while(s.tournaments.some(t=>t.intro&&t.status==='active')){
  const t=s.tournaments.find(t=>t.intro&&t.status==='active');a.equal(t.size,4);a.equal(t.bo,1);a.equal(t.finalBo,1);
  a.ok(t.participants.filter(p=>p.human==null).every(p=>E.stats(p.fighter).hp===58));
  const next=E.upcomingMatch(s,t.entries[0]);a.ok(next.ready);
  E.startTournamentMatch(s,next.tid,next.mid);a.throws(()=>E.surrenderTournament(s),/завершить/);
  let steps=0;while(s.quest.stage==='battle'&&steps++<310)E.autoStep(s,rng);a.equal(s.quest.stage,'tournamentMapResult');
  s=E.migrate(JSON.parse(JSON.stringify(s)));E.continueTournament(s,rng);if(++games>6)throw Error('Unexpected game');
 }
 a.equal(games,4);a.equal(s.week,1);a.equal(s.view,'room');a.deepEqual(s.party.map(h=>[h.introWon,h.coins,h.rating,h.actions]),[[true,500,0,3],[true,500,0,3]]);
 E.startIntroduction(s,rng);a.equal(s.party[0].coins,500);
});
test('Bureau induction: 1–6 signatures, two BO1 wins per player and a shared regional welcome',()=>{
 for(let n=1;n<=6;n++){
  let s=make(n);E.recruit(s,0,rng);
  for(let i=0;i<n;i++){
   const d=s.induction;
   a.equal(d.index,i);a.equal(new Set(d.knights).size,3);
   for(const id of d.knights)a.equal(E.WORLD.arbiters.find(o=>o.id===id).role,'Рыцарь');
   a.equal(E.WORLD.arbiters.find(o=>o.id===d.captain).role,'Капитан');
   d.step='kit';E.registerKit(s,E.WEAPONS[i%5].id,i%3);
   a.equal(s.party[i].jacket.tier,0);a.equal(s.party[i].jacket.starter,i%3);
   d.step='power';E.registerPower(s,E.EFFECTS[i][0],E.ICONS[i],'Шторм','Смотри!');
   d.step='sign';E.signEntry(s);s=E.migrate(structuredClone(s));
  }
  for(let i=0;i<2*n;i++){
   const m=E.upcomingMatch(s);a.ok(m.ready);E.startTournamentMatch(s,m.tid,m.mid);
   let count=0;
   while(s.quest.stage==='battle'&&count++<310)E.autoStep(s,rng);
   E.continueTournament(s,rng);s=E.migrate(structuredClone(s));
  }
  a.equal(s.induction.step,'cup');a.equal(s.tournaments.length,n);
  a.equal(new Set(s.tournaments.map(t=>t.eventId)).size,1);
  a.ok(s.party.every(h=>h.signed&&h.introWon&&h.coins===500&&h.license==='D'&&h.actions===3));
  s.induction.step='leagues';const region=E.REGIONS[n%5].label;E.chooseLeague(s,region);
  a.ok(E.WORLD.arbiters.find(o=>o.role==='Магистр'&&o.region===region));
  E.graduate(s);a.equal(s.region,region);a.equal(s.view,'room');a.ok(s.board.length);
 }
});
test('signature line appears on ultimate use in tournament log',()=>{
 const s=make();E.recruit(s);s.induction.step='power';
 E.registerPower(s,'stun','⚡','Вспышка','Свет!');s.induction.step='sign';E.signEntry(s);
 const m=E.upcomingMatch(s);E.startTournamentMatch(s,m.tid,m.mid);
 while(s.quest.turn==='boss')E.autoStep(s,rng);
 s.quest.duel[s.quest.side].qi=100;E.action(s,'super',rng);
 a.equal(s.quest.log.filter(t=>t.includes('Свет!')).length,1);
});
