const test=require('node:test'),a=require('node:assert/strict'),E=require('../engine'),V=require('../visuals');
const R=()=>.67;
function mission(n=1){
 const s=E.newGame(['A','B','C'].slice(0,n),['sword','ring','katana'],'Север');
 s.board=[E.campaignOffer('b1')];s.party.forEach(h=>h.license='B');E.start(s,0,s.party.map((_,i)=>i));
 E.advance(s);E.storyCheck(s,0,'wits',20);E.advance(s);E.storyChoice(s,'fight');
 Object.assign(s.quest.enemy,{mechanic:'none',damage:15,armor:8,hp:1000,maxHp:1000});
 return s;
}
function duel(pack=[]){
 const s=E.newGame(['Первый'],['sword'],'Север');s.party[0].pack=pack;s.party[0].capacity=6;
 const id=E.createTournament(s,{format:'knockout',size:4,bo:3});E.joinTournament(s,id,0);
 s.weekPhase='tournaments';E.prepareTournaments(s,R);const t=s.tournaments[0],m=E.TOURNAMENTS.pending(t)[0];
 E.startTournamentMatch(s,t.id,m.id);a.equal(s.quest.side,0);a.equal(s.quest.turn,'party');return s;
}
function play(s,action,r=R){s.quest.turn='party';a.ok(E.action(s,action,r));}
test('three full blocks per hero then exact fractions, copied mid-fight',()=>{
 let s=mission(2);
 for(const expected of [90,90,90,60,30,15,7.5,5,5,5]){
  let h=s.party[0];a.equal(E.guardPercent(h.defUses),expected);
  E.action(s,'guard',R);a.equal(h.guard,expected);a.equal(s.party[1].defUses,0);
  E.action(s,'focus',R);s.quest.round=1;s.quest.enemy.qi=0;
  E.boss(s,()=>.01);a.equal(h.guard,0);s=E.migrate(structuredClone(s));
 }
});
test('guard reduces real incoming damage, each map resets both counters',()=>{
 const s=duel(),q=s.quest,[h,e]=q.duel;
 a.equal(e.effects.barrier,Math.round(.1*e.maxHp));
 const hp=h.hp;play(s,'guard');play(s,'attack');const first=hp-h.hp;
 play(s,'focus');const before=h.hp;play(s,'attack');
 a.equal(first,Math.max(1,Math.round((before-h.hp)*.1)));a.equal(h.defUses,1);
 E.surrenderTournament(s);E.continueTournament(s);a.deepEqual(q.duel.map(f=>f.defUses),[0,0]);a.ok(q.duel[0].effects.barrier);
});
test('successful stun gives exactly one immediate normal attack, no free Qi, no new turn',()=>{
 for(const s of [mission(),duel()]){
  const q=s.quest,h=q.duel?.[0]||s.party[0],e=q.duel?.[1]||q.enemy;
  const before=structuredClone(s),hp=e.hp,qi=h.qi;let i=0;
  E.action(s,'skill',()=>i++===0?.1:.99);
  a.equal(e.stun,1);a.equal(h.qi,qi-25);a.ok(q.penalty.damage>0);
  a.equal(hp-e.hp,q.fx.total+q.penalty.damage);
  const plan=V.plan(before,s,'skill');a.equal(plan.damage,q.fx.total);a.equal(plan.follow.damage,q.penalty.damage);
  const hp2=e.hp,life=h.hp;E.autoStep(s,R);
  a.equal(e.hp,hp2);a.equal(h.hp,life);a.equal(e.stun,0);a.equal(q.penalty,null);
  a.equal(q.log.filter(l=>l.includes('Штрафная атака')).length,1);
 }
});
test('no repeat on a stunned foe, failed roll, immunity or lethal skill',()=>{
 for(const [hp,used,stun,roll] of [[1,0,0,.1],[200,0,0,.45],[200,3,0,.1],[200,1,1,.1]]){
  const s=mission(),q=s.quest;Object.assign(q.enemy,{hp,stunUsed:used,stun});
  E.action(s,'skill',()=>roll);a.equal(q.penalty,null);a.equal(q.enemy.stunUsed,used);
 }
});
test('boss stuns only on contact, gets one extra hit, and heroes have immunity after three',()=>{
 for(const used of [0,3]){
  const s=mission(),q=s.quest,h=s.party[0];h.stunUsed=used;q.round=4;q.enemy.qi=0;h.qi=50;
  E.action(s,'focus',R);const hp=h.hp;E.boss(s,R);
  a.equal(h.stun,used?0:1);a.equal(hp-h.hp,q.fx.total+(q.penalty?.damage||0));a.equal(!!q.penalty,!used);
 }
});
test('all eleven first-game items work in both modes and share the quick slot',()=>{
 const quick=E.CONSUMABLES.filter(x=>x.quick);a.equal(quick.length,11);
 for(const {id} of quick){
  for(const s of [mission(),duel([id,id,'tag'])]){
   const q=s.quest,h=q.duel?.[0]||s.party[0],e=q.duel?.[1]||q.enemy;
   h.pack=[id,id,'tag'];h.hp=100;h.qi=30;const hp=e.hp;
   const use=()=>q.duel?E.duelItem(s,id,()=>.01):E.useCons(s,0,id,()=>.01);
   use();a.equal(q.turn,'party');a.ok(!q.acted.length);a.equal(s.party[0].pack.length,2);
   a.throws(use,/Один расходник/);a.equal(h.pack.length,2);
   if(id==='gren')a.ok(e.hp<hp||e.effects?.barrier<Math.round(e.maxHp*.1));
   else if(id==='ana')a.equal(E.stats(h).hp,253);
   else if(id==='flash'){a.ok(q.penalty.damage>=0);a.equal(e.stun,1);}
   else if(id==='tag')a.equal(e.tag,2);
   else if(id==='stim')a.equal(h.hp,126);
   else if(id==='batt')a.equal(h.qi,55);
   else a.ok(h.effects[id]);
   const saved=E.migrate(JSON.parse(JSON.stringify(s)));
   a.match(E.blockedItem(saved.quest.duel?.[0]||saved.party[0],id),/Один расходник/);
   E.action(s,'attack',R);a.match(E.blockedItem(h,id),/Уже применён/);
   if(q.duel){E.surrenderTournament(s);E.continueTournament(s);a.deepEqual(q.duel[0].pack,[id,'tag']);a.equal(q.duel[0].maxHp,220);}
  }
 }
});
test('crit, smoke, accuracy, lifesteal, tag and serum modify damage once',()=>{
 const hit=id=>{const s=duel([id]);const [h,e]=s.quest.duel;h.hp=100;e.effects={};if(id==='ins')e.effects.veil=1;
 const hp=e.hp;if(id)E.duelItem(s,id,R);play(s,'attack',()=>.5);return [hp-e.hp,h.hp];};
 const normal=hit(null)[0];for(const k of ['ins','crit','serum','tag'])a.ok(hit(k)[0]>normal,k);
 a.equal(hit('vamp')[1],100+Math.round(.36*normal));
 const s=duel(['veil']),h=s.quest.duel[0];E.duelItem(s,'veil',R);play(s,'focus');play(s,'attack',()=>.1);
 a.equal(h.hp,h.maxHp);a.ok(!h.effects.veil);
});
test('seal blocks all specials for 3 responses, charge detonates through the active guard',()=>{
 for(const eff of ['lock','bomb']){
  const s=duel(),q=s.quest,[h,e]=q.duel;h.skill.eff=eff;e.effects={};play(s,'skill');
  if(eff==='lock'){
   for(let n=3;n;n--){a.equal(e.lock,n);for(const move of ['skill','qi','super'])a.throws(()=>play(s,move),/Печать/);play(s,'guard');play(s,'focus');}
   a.equal(e.lock,0);
  }else{const hp=e.hp;a.ok(e.charge>0);play(s,'guard');a.equal(e.charge,0);a.ok(hp-e.hp<=2&&hp>e.hp);}
 }
});
test('market, moves and temporary HP clean-up on victory',()=>{
 const s=E.newGame(['A'],['sword'],'Север'),h=s.party[0];h.coins=50000;
 for(const c of E.CONSUMABLES)E.buyCons(s,c.id,2);
 a.equal(h.storage.length,34);a.equal(new Set(h.storage).size,17);
 for(const [eff,name] of E.EFFECTS){E.setSkills(s,0,{eff,name,icon:'⚡'},h.ultimate);a.equal(h.skill.eff,eff);a.ok(E.skillInfo(eff));}
 a.equal(E.EFFECTS.length,14);
 const other=mission(),p=other.party[0];p.pack=['ana'];E.useCons(other,0,'ana');E.win(other);
 a.equal(E.stats(p).hp,220);a.ok(p.hp<=220);
});
