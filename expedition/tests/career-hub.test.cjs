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
test('introduction: eight unique entrants, BO1, three wins, exact bonus, no spent actions or rating',()=>{
 let s=make(2);E.board(s,rng);E.startIntroduction(s,rng);let games=0;
 while(s.tournaments.some(t=>t.intro&&t.status==='active')){
  const t=s.tournaments.find(t=>t.intro&&t.status==='active');a.equal(t.size,8);a.equal(t.bo,1);a.equal(t.finalBo,1);
  a.ok(t.participants.filter(p=>p.human==null).every(p=>E.stats(p.fighter).hp===58));
  const next=E.upcomingMatch(s,t.entries[0]);a.ok(next.ready);
  E.startTournamentMatch(s,next.tid,next.mid);a.throws(()=>E.surrenderTournament(s),/завершить/);
  let steps=0;while(s.quest.stage==='battle'&&steps++<310)E.autoStep(s,rng);a.equal(s.quest.stage,'tournamentMapResult');
  s=E.migrate(JSON.parse(JSON.stringify(s)));E.continueTournament(s,rng);if(++games>6)throw Error('Unexpected game');
 }
 a.equal(games,6);a.equal(s.week,1);a.equal(s.view,'room');a.deepEqual(s.party.map(h=>[h.introWon,h.coins,h.rating,h.actions]),[[true,500,0,3],[true,500,0,3]]);
 E.startIntroduction(s,rng);a.equal(s.party[0].coins,500);
});
