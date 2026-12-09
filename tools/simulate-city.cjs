// Reproducible fictional-currency casino QA. No live wallets or external services.
const E=require('../expedition/engine');
let seed=17;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;
const s=E.newGame(['Тест'],['sword'],'Америка'),rows=[];
for(const game of ['roulette','slot']){let rare=0,total=0;const n=100000;for(let i=0;i<n;i++){s.party[0].coins=5000;E.playCasino(s,game,100,{color:'red',number:7},rng);const r=s.casinoResult;rare+=r.multiplier===10;total+=r.payout;}rows.push({game,spins:n,x10:rare,x10Percent:rare/n*100,averagePayoutPer100:total/n});}
console.log(JSON.stringify(rows,null,2));if(rows[0].x10Percent>=.6||rows.some(r=>r.averagePayoutPer100>=100))process.exitCode=1;
