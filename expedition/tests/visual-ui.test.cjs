const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../engine.js'),V=require('../visuals.js');
function mount(s){let done,scheduled;const handlers={},values=new Map(s?[['spectr2.expedition.v7',JSON.stringify(s)]]:[]),root={innerHTML:'',addEventListener:(k,f)=>handlers[k]=f,querySelector:k=>k==='#ex-combat-canvas'&&root.innerHTML.includes('ex-combat-canvas')?{}:null};
 const context={window:{Expedition:E,SpectrVisuals:{...V,mount:(canvas,shown,plan,cb)=>{done=plan?cb:null;return ()=>{};}}},document:{createElement:()=>root,body:{appendChild(){},classList:{add(){},remove(){}}},addEventListener(){}},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},setTimeout:f=>{scheduled=f;return 1;},clearTimeout(){scheduled=null;},FormData:class{constructor(f){this.v=f.values}get(k){return this.v[k]}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../ui.js'),'utf8'),context);
 return {root,click:(ex,value='')=>handlers.click({target:{closest:()=>({dataset:{ex,value}})}}),finish:()=>done?.(),tick:()=>scheduled?.(),saved:()=>JSON.parse(values.get('spectr2.expedition.v7')),submit:(id,values)=>handlers.submit({preventDefault(){},target:{id,values}})};
}
function battle(){const s=E.newGame(['Первый','Второй','На базе'],['katana','ring','sword'],'Север',[0,1,2]);s.board=[E.campaignOffer('c2')];E.start(s,0,[0,1]);E.advance(s);E.storyCheck(s,0,'wits',20);E.advance(s);E.storyChoice(s,'fight');return s;}
test('UI holds attacker until playback completes and rejects another action during playback',()=>{const ui=mount(battle());ui.click('action','attack');a.match(ui.root.innerHTML,/Действие выполняется/);a.match(ui.root.innerHTML,/Бой: Первый против/);a.equal(ui.saved().active,1);const saved=JSON.stringify(ui.saved());ui.click('action','attack');ui.click('select','2');a.equal(JSON.stringify(ui.saved()),saved);ui.finish();a.match(ui.root.innerHTML,/Ход: Второй/);a.doesNotMatch(ui.root.innerHTML,/На базе/);});
test('last hit finishes visually before story outcome replaces combat',()=>{const s=battle();s.quest.enemy.hp=1;const ui=mount(s);ui.click('action','attack');a.match(ui.root.innerHTML,/ex-combat-canvas/);a.notEqual(ui.saved().quest.stage,'battle');ui.finish();a.doesNotMatch(ui.root.innerHTML,/ex-combat-canvas/);a.match(ui.root.innerHTML,/После столкновения/);});
test('25 looks are selectable at creation',()=>{const ui=mount(null);a.equal((ui.root.innerHTML.match(/<select name="skin">([\s\S]*?)<\/select>/)[1].match(/<option/g)||[]).length,25);});
test('changing appearance in wardrobe preserves equipment and stats',()=>{const s=E.newGame(['А'],['sword'],'Север',[0]),ui=mount(s);ui.click('gear');a.match(ui.root.innerHTML,/ex-appearance/);ui.submit('ex-appearance',{skin:'14'});a.equal(ui.saved().party[0].skin,14);a.deepEqual(ui.saved().party[0].weapon,s.party[0].weapon);});

test('autoplay animates its selected actor even if player selected a different hero',()=>{const s=battle();s.active=1;const ui=mount(s);ui.click('auto');ui.tick();a.match(ui.root.innerHTML,/Бой: Первый против/);a.match(ui.root.innerHTML,/Действие выполняется/);});
test('new appearances are offered first and saved at creation and in the wardrobe',()=>{
 const roles=Object.fromEntries(Object.keys(E.ROLE_SKILLS).map(k=>['role_'+k,2]));
 for(let i=15;i<25;i++){
  const ui=mount(null);
  a.match(ui.root.innerHTML,/data-look="15"/);
  ui.submit('ex-setup',{heroName:'Ника',region:'Азия',skin:String(i),weapon:'ring',effect:'stun',skillName:'Эхо',skillIcon:E.ICONS[0],ultName:'Пик',ultIcon:E.ICONS[1],mode:'solo',...roles});
  const s=ui.saved();a.equal(s.party[0].skin,i);
  const old=mount(s);old.click('gear');a.match(old.root.innerHTML,new RegExp('data-look="'+i+'"'));
  const before=old.saved().party[0];const next=15+(i-14)%10;
  old.submit('ex-appearance',{skin:String(next)});
  a.deepEqual(old.saved().party[0],{...before,skin:next});
  old.submit('ex-appearance',{skin:'25'});a.equal(old.saved().party[0].skin,next);
 }
});
