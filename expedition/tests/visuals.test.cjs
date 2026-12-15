const test=require('node:test'),a=require('node:assert/strict');
const V=require('../visuals.js'),E=require('../engine.js');
test('15 independent appearances each support all five weapons and real animation frames',()=>{
 a.equal(V.ROSTER.length,43);a.equal(new Set(V.ROSTER.map(x=>x.file)).size,43);
 for(let skin=0;skin<15;skin++)for(const weapon of V.WEAPONS){
  a.equal(V.frames(weapon,'attack').length,4);a.equal(V.frames(weapon,'super').length,5);
  a.deepEqual(V.frames(weapon,'qi'),V.frames(weapon,'attack'));
  a.equal(V.frames(weapon,'item').length,3);a.equal(V.frames(weapon,'hurt').length,3);
  for(const action of ['idle','attack','qi','super','item','hurt','guard','focus'])for(const f of V.frames(weapon,action))a.ok(f>=0&&f<60);
 }
 a.notDeepEqual(V.frames('sword','attack'),V.frames('ring','attack'));
 a.deepEqual(V.frames('sword','item'),V.frames('spear','item'));
});
test('playback retains the actual attacker while engine selects the next participant',()=>{
 const s=E.newGame(['Не участник','Первый','Второй'],['sword','katana','ring'],'Север');
 s.board=[E.campaignOffer('c2')];E.start(s,0,[1,2]);E.advance(s);E.storyCheck(s,1,'wits',20);E.advance(s);E.storyChoice(s,'fight');
 const before=structuredClone(s);E.action(s,'attack',()=>.5);const p=V.plan(before,s,'attack');
 a.equal(p.left.name,'Первый');a.equal(p.actor,'left');a.ok(p.duration>500);a.equal(before.active,1);
 a.equal(V.combatants(before).left.name,'Первый');a.notEqual(p.left.name,'Не участник');
});
test('boss hits show the struck squad member, not unrelated selected hero',()=>{
 const before={active:0,party:[{name:'A',hp:100,weapon:{type:'sword'}},{name:'B',hp:100,weapon:{type:'spear'}},{name:'OUT',hp:100}],quest:{turn:'boss',stage:'battle',squad:[0,1],enemy:{name:'Boss',hp:500,maxHp:500},round:1}};
 const after=structuredClone(before);after.party[1].hp=70;after.quest.turn='party';after.quest.fx={kind:'boss',target:'B',total:30};
 const p=V.plan(before,after,'boss');a.equal(p.actor,'right');a.equal(p.left.name,'B');a.equal(p.damage,30);
});
test('victory transition preserves last strike animation and frame boundaries',()=>{
 const before={active:0,party:[{name:'A',skin:14,hp:100,weapon:{type:'ring'}}],quest:{stage:'battle',turn:'party',enemy:{name:'B',hp:30,maxHp:30}}};
 const after=structuredClone(before);after.quest.stage='outcome';after.quest.enemy.hp=0;
 const p=V.plan(before,after,'super');a.equal(p.action,'super');a.equal(p.damage,30);a.equal(p.left.skin,14);
 a.equal(V.frameAt('ring','super',0),15);a.equal(V.frameAt('ring','super',.999),19);
 a.equal(V.auraFrame('rage',0).row,0);a.equal(V.auraFrame('bal',0).row,1);a.equal(V.auraFrame('guard',0).row,2);
});
test('tournament view keeps the same screen sides across alternating turns',()=>{
 const duel=[{name:'Left',weapon:{type:'katana'},hp:100},{name:'Right',weapon:{type:'ring'},hp:100}];
 const s={quest:{tournamentMatch:'m',duel,side:1,stage:'battle'},party:[]};
 a.equal(V.combatants(s).left.name,'Left');a.equal(V.combatants(s).right.name,'Right');
 const after=structuredClone(s);after.quest.side=0;after.quest.duel[0].hp=80;
 const p=V.plan(s,after,'qi');a.equal(p.actor,'right');a.equal(p.damage,20);
});
test('all 15 PNG atlases have 60 valid calibrated rectangles and transparent PNG headers',()=>{
 const fs=require('node:fs'),path=require('node:path'),meta=require('../atlas-metadata.js');a.equal(Object.keys(meta).length,15);
 for(const c of V.ROSTER.slice(0,15)){const png=fs.readFileSync(path.join(__dirname,'../..',c.file)),w=png.readUInt32BE(16),h=png.readUInt32BE(20);a.equal(png.toString('hex',0,8),'89504e470d0a1a0a');a.equal(png[25],6);a.equal(meta[c.id].rects.length,60);for(const [x,y,cw,ch,ax,ay] of meta[c.id].rects){a.ok(x>=0&&y>=0&&cw>0&&ch>0&&x+cw<=w&&y+ch<=h);a.ok(ax>=0&&ax<=cw&&ay>0&&ay<=ch);}}
});
test('portrait orientation is the default and no turn-device gate remains',()=>{const fs=require('node:fs'),path=require('node:path'),base=path.join(__dirname,'../..');a.equal(JSON.parse(fs.readFileSync(path.join(base,'manifest.webmanifest'))).orientation,'portrait');for(const file of ['expedition/style.css','expedition/npc-demo.css'])a.doesNotMatch(fs.readFileSync(path.join(base,file),'utf8'),/visibility:hidden|pointer-events:none.*ex-shell/);for(const file of ['npc-demo.html','sprites.html','expedition/ui.js'])a.doesNotMatch(fs.readFileSync(path.join(base,file),'utf8'),/Поверните (устройство|экран)/);});
test('melee spacing follows sprite scale, including narrow portrait canvases',()=>{
 for(const [w,h] of [[320,340],[390,380],[540,430],[1100,600]]){
  const g=V.stageLayout(w,h);a.ok(g.right-g.left<g.size*.7);a.ok(g.left-g.size*.5>=0);a.ok(g.right+g.size*.5<=w);a.ok(g.floor-g.size>=h*.2);
 }
});
test('slow images become visible even after animation loading fallback expires',async()=>{
 const fs=require('node:fs'),vm=require('node:vm');const timers=[],rafs=[],imgs=[];let draws=0;
 const ctx={save(){},restore(){},translate(){},scale(){},setTransform(){},clearRect(){},fillText(){},strokeText(){},drawImage(){draws++;}},canvas={width:800,height:400,getContext:()=>ctx,getBoundingClientRect:()=>({width:800,height:400}),closest:()=>null,setAttribute(){}};
 const env={module:{exports:{}},Image:class{constructor(){imgs.push(this);this.width=1620;this.height=972;}set src(x){this.url=x;}},window:{devicePixelRatio:1},document:{hidden:false},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length;},clearTimeout(){},requestAnimationFrame:fn=>{rafs.push(fn);return rafs.length;},cancelAnimationFrame(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../visuals.js'),'utf8'),env);
 env.module.exports.mount(canvas,{active:0,party:[{name:'A',skin:0,weapon:{type:'sword'}}],quest:{enemy:{name:'B',skin:1,weapon:{type:'ring'}}}},null);
 for(const t of timers.filter(t=>t.ms>=8000))t.fn();await Promise.resolve();await Promise.resolve();
 for(const img of imgs)img.onload();await Promise.resolve();await Promise.resolve();await Promise.resolve();
 a.ok(rafs.length);rafs.shift()(100);a.ok(draws>=4,'late arriving textures must still be rendered');
});
test('10 personal styles use their own drawn attack and hurt in both directions with any gear',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const fighters=V.ROSTER.slice(15,25);a.equal(fighters.length,10);
 for(const f of fighters){
  a.equal(V.skin({skin:f.id}),f.id);a.equal(V.ROSTER[f.id],f);
  for(const w of V.WEAPONS){
   for(const action of ['attack','skill','qi','super']) {
    a.deepEqual([.2,.48,.8].map(p=>V.pose(f.id,w,action,p)),[0,1,2]);
   }
   a.deepEqual([.05,.5,.95].map(p=>V.pose(f.id,w,'hurt',p)),[3,4,5]);
   for(const action of ['idle','focus','guard','item'])a.equal(V.pose(f.id,w,action,0),null);
  }
  for(const asset of [f.file,f.motion]){
   const buf=fs.readFileSync(path.join(__dirname,'../..',asset));a.equal(buf.toString('ascii',8,12),'WEBP');a.ok(buf[20]&16,'alpha');
   const [width,height]=[buf.readUIntLE(24,3)+1,buf.readUIntLE(27,3)+1];
   const boxes=asset===f.file?[f.still]:f.frames;
   a.equal(boxes.length,asset===f.file?1:6);
   for(const [x,y,w,h,ax,ay,unit] of boxes){
    a.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height);
    a.ok(ax>0&&ax<w&&ay>0&&ay<=h&&unit>0);
   }
  }
 }
 for(let i=0;i<15;i++)a.equal(V.pose(i,'spear','attack',.48),V.frameAt('ring','attack',.48));
 a.ok(V.skin({name:'NPC'})<15);
});
test('18 new sheets contain separate ready, wind-up, contact and three recoil frames',()=>{
 const fs=require('node:fs'),path=require('node:path');
 a.equal(V.choices.length,43);
 a.equal(new Set(V.choices.map(f=>f.id)).size,43);
 a.deepEqual(V.choices.slice(0,18).map(f=>f.id),Array.from({length:18},(_,i)=>25+i));
 for(const f of V.ROSTER.slice(25)){
  a.equal(f.file,f.motion);
  const bytes=fs.readFileSync(path.resolve(__dirname,'../..',f.file));
  a.equal(bytes.toString('ascii',8,12),'WEBP');a.ok(bytes[20]&16);
  const w=bytes.readUIntLE(24,3)+1,h=bytes.readUIntLE(27,3)+1;
  const poses=[f.still,...[.2,.48].map(p=>f.frames[V.pose(f.id,'sword','attack',p)]),...[.1,.5,.9].map(p=>f.frames[V.pose(f.id,'sword','hurt',p)])];
  a.equal(new Set(poses.map(r=>r.slice(0,2).join(','))).size,6);
  for(const [x,y,cw,ch,ax,ay,u] of poses){
   a.ok(x>=0&&y>=0&&x+cw<=w&&y+ch<=h&&ax>0&&ax<cw&&ay>0&&ay<=ch&&u>0);
  }
  a.equal(V.pose(f.id,'sword','attack',.95),null);
 }
});
test('weapon changes never select another set of poses',()=>{
 for(const {id} of V.ROSTER)for(const action of ['idle','attack','qi','skill','super','hurt','guard','item','focus']){
  for(const phase of [0,.28,.48,.73,.96]){
   a.equal(new Set(V.WEAPONS.map(w=>V.pose(id,w,action,phase))).size,1);
  }
 }
});
test('ordinary opponents use the selectable roster without clones or CN pros',()=>{
 const seen=new Set();
 for(let week=1;week<=10;week++){
  const s=E.newGame(['Игрок'],['katana'],'Север',[25]);s.week=week;
  E.joinTournament(s,'rookie',0);E.finishTurn(s,0);
  const t=s.tournaments[0],npc=t.participants.filter(p=>p.human==null);
  const ids=npc.map(p=>p.fighter.skin);
  a.equal(new Set(ids).size,31);a.ok(!ids.includes(25));
  for(const id of ids){seen.add(id);a.ok(V.choices.some(f=>f.id===id&&!f.file.includes('npc-cn')));}
  const m=E.TOURNAMENTS.pending(t)[0];E.startTournamentMatch(s,t.id,m.id);
  const q=JSON.parse(JSON.stringify(s)).quest;
  q.entrants.forEach((p,i)=>a.equal(q.duel[i].skin,p.human==null?p.fighter.skin:25));
 }
 a.equal(seen.size,42);
});
test('new contact fists reach the opponent in portrait and wide layouts',()=>{
 for(const fighter of V.ROSTER.slice(25))for(const width of [320,390,540,1100]){
  const layout=V.stageLayout(width,420,true);
  const reach=layout.size*(fighter.lunge+fighter.reach*.92);
  a.ok(reach>=layout.right-layout.left-.06*layout.size && reach<=layout.right-layout.left);
 }
});
