const test=require('node:test'),a=require('node:assert/strict');
const V=require('../visuals.js'),E=require('../engine.js');
const ids=[...Array.from({length:26},(_,i)=>15+i),42,...Array.from({length:13},(_,i)=>43+i)].filter(id=>id!==22);
test('the 39 playable styles keep their save IDs, with a working fallback for mission enemies',()=>{
 a.deepEqual(V.ROSTER.map(f=>f.id),ids);
 a.equal(new Set(V.ROSTER.map(x=>x.file)).size,39);
 for(let i=0;i<100;i++)a.ok(ids.includes(V.skin({name:'NPC'+i})));
 for(const {id} of V.ROSTER)for(const w of V.WEAPONS){
  for(const p of [0,.28,.48,.73,.96])for(const action of ['qi','skill','super'])a.equal(V.pose(id,w,action,p),V.pose(id,w,'attack',p));
 }
});
test('retired appearances migrate consistently in all saved battles and preserve progress',()=>{
 for(let id=0;id<15;id++){
  const s=E.newGame(['Р','А'],['ring','spear'],'Азия',[25,42]);
  Object.assign(s.party[0],{skin:id,xp:888,coins:232,pack:['med']});
  const fighter={skin:id,name:'A'},q={duel:[fighter,{skin:42}],templates:[fighter],entrants:[{fighter}],enemy:fighter};
  s.quest=q;s.tournaments=[{participants:[{fighter}]}];
  const out=E.migrate(JSON.parse(JSON.stringify(s))),look=out.party[0].skin;
  a.ok(ids.includes(look));a.equal(look,V.skin({skin:id}));
  a.equal(out.party[1].skin,42);
  for(const k of ['name','weapon','xp','coins','pack'])a.deepEqual(out.party[0][k],s.party[0][k]);
  for(const h of [out.quest.duel[0],out.quest.templates[0],out.quest.entrants[0].fighter,out.tournaments[0].participants[0].fighter,out.quest.enemy])a.equal(h.skin,look);
  a.equal(E.migrate(out).party[0].skin,look);
 }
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
 const before={active:0,party:[{name:'A',skin:24,hp:100,weapon:{type:'ring'}}],quest:{stage:'battle',turn:'party',enemy:{name:'B',hp:30,maxHp:30}}};
 const after=structuredClone(before);after.quest.stage='outcome';after.quest.enemy.hp=0;
 const p=V.plan(before,after,'super');a.equal(p.action,'super');a.equal(p.damage,30);a.equal(p.left.skin,24);
 a.equal(V.auraFrame('rage',0).row,0);a.equal(V.auraFrame('bal',0).row,1);a.equal(V.auraFrame('guard',0).row,2);
});
test('tournament view keeps the same screen sides across alternating turns',()=>{
 const duel=[{name:'Left',weapon:{type:'katana'},hp:100},{name:'Right',weapon:{type:'ring'},hp:100}];
 const s={quest:{tournamentMatch:'m',duel,side:1,stage:'battle'},party:[]};
 a.equal(V.combatants(s).left.name,'Left');a.equal(V.combatants(s).right.name,'Right');
 const after=structuredClone(s);after.quest.side=0;after.quest.duel[0].hp=80;
 const p=V.plan(s,after,'qi');a.equal(p.actor,'right');a.equal(p.damage,20);
});
test('old atlases, their metadata and retired support sheets are gone',()=>{
 const fs=require('node:fs'),path=require('node:path'),base=path.join(__dirname,'../..');
 for(const file of ['index.html','sprites.html','sw.js'])a.doesNotMatch(fs.readFileSync(path.join(base,file),'utf8'),/atlas-metadata/);
 a.ok(!fs.readdirSync(path.join(base,'expedition/assets/v8')).some(x=>/^hero-/.test(x)));
 const sheets=fs.readdirSync(path.join(base,'expedition/assets/v8/players')).filter(x=>x.startsWith('poses-'));
 a.equal(sheets.length,14);
 for(const sheet of sheets){
  const styles=V.choices.filter(f=>f.support.endsWith('/'+sheet));
  a.ok(styles.length>0);if(styles[0].id===23)a.equal(styles[0].poses.item[1],507);else a.equal(Math.min(...styles.map(f=>f.poses.item[1])),0);
 }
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
 const env={SpectrPortraits:require('../portraits.js'),module:{exports:{}},Image:class{constructor(){imgs.push(this);this.width=1620;this.height=972;}set src(x){this.url=x;}},window:{devicePixelRatio:1},document:{hidden:false},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length;},clearTimeout(){},requestAnimationFrame:fn=>{rafs.push(fn);return rafs.length;},cancelAnimationFrame(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../visuals.js'),'utf8'),env);
 env.module.exports.mount(canvas,{active:0,party:[{name:'A',skin:0,weapon:{type:'sword'}}],quest:{enemy:{name:'B',skin:1,weapon:{type:'ring'}}}},null);
 for(const t of timers.filter(t=>t.ms>=8000))t.fn();await Promise.resolve();await Promise.resolve();
 for(const img of imgs)img.onload();await Promise.resolve();await Promise.resolve();await Promise.resolve();
 a.ok(rafs.length);rafs.shift()(100);a.ok(draws>=4,'late arriving textures must still be rendered');
});
test('9 personal styles use their own drawn attack and hurt in both directions with any gear',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const fighters=V.ROSTER.slice(0,9);a.equal(fighters.length,9);
 for(const f of fighters){
  a.equal(V.skin({skin:f.id}),f.id);a.equal(V.ROSTER[ids.indexOf(f.id)],f);
  for(const w of V.WEAPONS){
   for(const action of ['attack','skill','qi','super']) {
    a.deepEqual([.2,.48,.8].map(p=>V.pose(f.id,w,action,p)),[0,1,2]);
   }
   a.deepEqual([.05,.5,.95].map(p=>V.pose(f.id,w,'hurt',p)),[3,4,5]);
   for(const action of ['idle'])a.equal(V.pose(f.id,w,action,0),null);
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
});
test('30 sheets contain separate ready, wind-up, contact and three recoil frames',()=>{
 const fs=require('node:fs'),path=require('node:path');
 a.equal(V.choices.length,39);
 a.equal(new Set(V.choices.map(f=>f.id)).size,39);
 a.deepEqual(V.choices.slice(0,17).map(f=>f.id),[...Array.from({length:16},(_,i)=>25+i),42]);
 for(const f of V.ROSTER.slice(9)){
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
test('ordinary opponents use the selectable roster before repeating and never copy the player or CN pros',()=>{
 const seen=new Set();
 for(let week=1;week<=10;week++){
  const s=E.newGame(['Игрок'],['katana'],'Север',[25]);s.week=week;
  E.joinTournament(s,'rookie',0);E.finishTurn(s,0);
  const t=s.tournaments[0],npc=t.participants.filter(p=>p.human==null);
  const ids=npc.map(p=>p.fighter.skin);
  a.equal(ids.length,31);a.equal(new Set(ids).size,31);
  for(const id of ids)a.ok(ids.filter(n=>n===id).length<=2);a.ok(!ids.includes(25));
  for(const id of ids){seen.add(id);a.ok(V.choices.some(f=>f.id===id&&!f.file.includes('npc-cn')));}
  const m=E.TOURNAMENTS.pending(t)[0];E.startTournamentMatch(s,t.id,m.id);
  const q=JSON.parse(JSON.stringify(s)).quest;
  q.entrants.forEach((p,i)=>a.equal(q.duel[i].skin,p.human==null?p.fighter.skin:25));
 }
 a.equal(seen.size,38);
});
test('new contact fists reach the opponent in portrait and wide layouts',()=>{
 for(const fighter of V.ROSTER.slice(9))for(const width of [320,390,540,1100]){
  const layout=V.stageLayout(width,420,true);
  const reach=layout.size*(fighter.lunge+fighter.reach*.92);
  a.ok(reach>=layout.right-layout.left-.06*layout.size && reach<=layout.right-layout.left);
 }
});
test('every selectable fighter has three unique, transparent auxiliary poses and a standard ultimate',()=>{
 const fs=require('node:fs'),path=require('node:path'),seen=new Set();
 for(const f of V.choices){
  const buf=fs.readFileSync(path.resolve(__dirname,'../..',f.support));
  a.equal(buf.toString('ascii',8,12),'WEBP');
  // The split, single-row sheet uses lossless VP8L. Paired sheets use VP8X.
  const lossless=buf.toString('ascii',12,16)==='VP8L',bits=buf.readUInt32LE(21);
  a.ok(lossless?bits&(1<<28):buf[20]&16);
  const w=1+(lossless?bits&16383:buf.readUIntLE(24,3));
  const h=1+(lossless?(bits>>>14)&16383:buf.readUIntLE(27,3));
  for(const action of ['item','focus','guard']){
   a.equal(V.pose(f.id,'spear',action,.5),action);
   const [x,y,cw,ch,ax,ay,unit]=f.poses[action];
   a.ok(x>=0&&y>=0&&x+cw<=w&&y+ch<=h&&ax>0&&ax<cw&&ay>0&&ay<=ch&&unit>0);
   seen.add([f.support,x,y].join('|'));
  }
  for(const p of [0,.16,.4,.52,.78,1])a.equal(V.pose(f.id,'ring','attack',p),V.pose(f.id,'sword','super',p));
  a.equal(V.pose(f.id,'ring','guard',0),'guard');
 }
 a.equal(seen.size,117);
});
test('retired 41 maps to 23 in saves, 42 stays intact including mid-series',()=>{
 const s=E.newGame(['Р','А'],['ring','spear'],'Азия',[23,42]);s.party[0].skin=41;
 const fighter={skin:41,name:'A'},q={duel:[fighter,{skin:42}],templates:[fighter],entrants:[{fighter}]};
 s.quest=q;s.tournaments=[{participants:[{fighter}]}];
 const out=E.migrate(JSON.parse(JSON.stringify(s)));
 a.deepEqual(out.party.map(h=>h.skin),[23,42]);
 a.equal(out.party[0].name,'Р');a.deepEqual(out.party[0].weapon,s.party[0].weapon);
 for(const h of [out.quest.duel[0],out.quest.templates[0],out.quest.entrants[0].fighter,out.tournaments[0].participants[0].fighter])a.equal(h.skin,23);
 a.equal(V.skin({skin:41}),23);a.equal(V.skin({skin:42}),42);
 a.equal(V.choices.some(f=>f.id===41||f.name==='Медные кудри'),false);
});
test('using a cleansing item during stun plays the item gesture, even on auto',()=>{
 const s={active:0,party:[{name:'Л',stun:1,pack:['neut']}],quest:{turn:'party',enemy:{name:'П'}}};
 const after=structuredClone(s);after.party[0].pack=[];
 for(const a1 of ['auto','item'])a.equal(V.plan(s,after,a1).action,'item');
});
test('standard and ultimate attacks share timing under a neutral stance',()=>{
 const s={active:0,party:[{name:'А',skin:42,stance:'bal'}],quest:{turn:'party',enemy:{name:'Б',skin:23}}};
 a.equal(V.plan(s,s,'super').duration,V.plan(s,s,'attack').duration);
});
test('guard stays visible during an incoming hit, both sides load the correct row',async()=>{
 const vm=require('node:vm'),fs=require('node:fs'),calls=[];
 let raf;
 const ctx={save(){},restore(){},translate(){},scale(){},setTransform(){},clearRect(){},fillText(){},strokeText(){},drawImage(img,...args){if(img.url.includes('poses-'))calls.push([img.url,...args.slice(0,4)]);}};
 const canvas={width:360,height:320,getContext:()=>ctx,getBoundingClientRect:()=>({width:360,height:320}),closest:()=>null,setAttribute(){}};
 const env={SpectrPortraits:require('../portraits.js'),module:{exports:{}},Image:class{set src(url){this.url=url;this.width=1536;this.height=1024;this.onload();}},window:{devicePixelRatio:1},document:{hidden:false},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../visuals.js'),'utf8'),env);
 const api=env.module.exports,left={skin:15,guard:60},right={skin:42};
 for(const action of ['guard','item','focus','attack']){
  calls.length=0;
  const stop=api.mount(canvas,{}, {left,right,actor:'right',duration:900,damage:action==='attack'?21:0,action},()=>{});
  await new Promise(resolve=>setImmediate(resolve));raf(0);calls.length=0;raf(450);
  const expected=(id,key)=>{const f=V.choices.find(x=>x.id===id);return [f.support,...f.poses[key].slice(0,4)];};
  a.deepEqual(calls[0],expected(15,'guard'));
  if(action!=='attack')a.deepEqual(calls[1],expected(42,action));
  stop();
 }
});
test('five rank emblems are available offline, health loss is clamped',()=>{
 const fs=require('node:fs'),path=require('node:path'),base=path.join(__dirname,'../..');
 const file='expedition/assets/v8/ranks.webp';
 a.ok(fs.readFileSync(path.join(base,'sw.js'),'utf8').includes(file));
 a.equal(fs.readFileSync(path.join(base,file)).toString('ascii',8,12),'WEBP');
 const css=fs.readFileSync(path.join(base,'expedition/style.css'),'utf8');
 for(const rank of 'DCBAS')a.ok(css.includes('[data-rank="'+rank+'"]'));
 const html=V.fighterHud({name:'<b>',hp:-10,qi:150,maxHp:300,rating:0},'left','D');
 a.ok(html.includes('Рейтинг 0'));a.ok(html.includes('aria-valuenow="0"'));a.ok(html.includes('aria-valuenow="100"'));
});
test('one visible HP change at contact on the target side leaves combat data alone',async()=>{
 const vm=require('node:vm'),fs=require('node:fs');let raf;
 const bar={attrs:{'aria-valuenow':72,'aria-valuemax':100},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},style:{setProperty(){}},querySelector(){return {}},classList:{add(){}}};
 const stage={dataset:{},querySelector(s){a.ok(s.includes('.right'));return bar}};
 const ctx={save(){},restore(){},translate(){},scale(){},setTransform(){},clearRect(){},fillText(){},strokeText(){},drawImage(){}};
 const canvas={width:360,height:320,getContext:()=>ctx,getBoundingClientRect:()=>({width:360,height:320}),closest:()=>stage,setAttribute(){}};
 const env={SpectrPortraits:require('../portraits.js'),module:{exports:{}},Image:class{set src(url){this.width=1536;this.height=1024;this.onload();}},window:{devicePixelRatio:1},document:{hidden:false},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../visuals.js'),'utf8'),env);
 const right={skin:42,hp:72};
 const stop=env.module.exports.mount(canvas,{},{left:{skin:15},right,actor:'left',duration:1000,action:'attack',damage:42},()=>{});
 await new Promise(resolve=>setImmediate(resolve));raf(0);raf(400);a.equal(bar.attrs['aria-valuenow'],72);
 raf(500);raf(700);a.equal(bar.attrs['aria-valuenow'],30);a.equal(right.hp,72);stop();
});
test('пять сюжетных S-боссов получают собственный атлас и отдельные позы',()=>{const V=require('../visuals.js'),W=require('../world.js'),a=require('node:assert/strict');a.equal(V.bossStyles.length,5);for(const n of W.inside){const style=V.fighterStyle({npc:n,name:n.name});a.equal(style.id,n.id);a.equal(style.file,'expedition/assets/v8/bureau-bosses.png');a.notDeepEqual(style.still,style.frames[1]);for(const [x,y,w,h,ax,ay,unit] of [style.still,...style.frames]){a.ok(x>=0&&y>=0&&x+w<=1024&&y+h<=1536);a.ok(ax<=w&&ay<=h&&unit>0);}}});
test('arena backgrounds match mission and competition, assets present and cacheable',()=>{const E=require('../engine.js'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const q={kind:'bureau'};a.equal(E.battleArena({quest:q}),'forest');for(const [kind,arena] of Object.entries({local:'daily',ladder:'daily',rookie:'daily',semi:'league',regional:'league',world:'world',custom:'daily'})){a.equal(E.battleArena({quest:{kind:'tournament',tournamentId:1},tournaments:[{id:1,kind}]}),arena);}const root=path.join(__dirname,'..','..'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),css=fs.readFileSync(path.join(root,'expedition/style.css'),'utf8');for(const key of ['daily','league','world','forest']){const file='expedition/assets/v8/arenas/'+key+'.webp';a.ok(fs.statSync(path.join(root,file)).size>50000);a.ok(sw.includes(file));a.ok(css.includes('arenas/'+key+'.webp'));}});
test('individual height scales are stable, varied and uniform across all poses',()=>{
 const factors=new Set(V.ROSTER.map(f=>f.heightScale));
 a.ok(factors.size>=12);
 const tall=V.ROSTER.find(f=>f.id===17),compact=V.ROSTER.find(f=>f.id===27);
 a.ok(tall.heightScale>compact.heightScale);
 const scales=V.ROSTER.map(f=>V.spriteScale(f,f.still,200)*f.still[6]);
 a.ok(Math.max(...scales)/Math.min(...scales)<1.07);
 a.ok(Math.abs(scales[ids.indexOf(54)]/scales[ids.indexOf(29)]-1)<.015);
 for(const f of [...V.ROSTER,...V.bossStyles]){
  a.ok(f.heightScale>=.90&&f.heightScale<=1.14);
  for(const [box,special] of [[f.still,false],...f.frames.map(b=>[b,false]),...Object.values(f.poses||{}).map(b=>[b,true])]){
   const k=V.spriteScale(f,box,200,special);
   a.ok(k>0);a.ok(Math.abs(V.spriteScale({...f,heightScale:1},box,200,special)*f.heightScale/k-1)<1e-10);
   const ratio=(box[2]*k)/(box[3]*k);a.ok(Math.abs(ratio-box[2]/box[3])<1e-10);
  }
  for(const [w,h] of [[320,340],[390,380],[540,430],[1100,600]]){
   const g=V.stageLayout(w,h,true,[f,tall]),scale=V.spriteScale(f,f.still,g.size);
   a.ok(g.floor-f.still[5]*scale>=0,'head is above canvas '+f.id);
   a.ok(g.left-f.still[4]*scale>=-2,'left edge '+f.id);
   a.ok(g.right+f.still[4]*scale<=w+2,'right edge '+f.id);
  }
 }
});
test('lunge compensates for scaled reach so short and tall strikers still connect',()=>{
 for(const f of V.ROSTER.filter(f=>f.id>=25)){
  const reach=V.contactLunge(f)+f.reach*.92*f.heightScale;
  a.ok(reach>=.60499&&reach<=.65,f.name+' '+reach);
 }
});
test('each Street appearance has approved persistent faces and nine distinct poses',()=>{
 for(let skin=43;skin<=55;skin++){
  const f=V.fighterStyle({skin});
  const cells=[f.still,...f.frames,...Object.values(f.poses)];
  a.equal(new Set(cells.map(b=>b.slice(0,2).join(','))).size,9);
  a.deepEqual(V.options(skin).map(p=>p.portrait),{46:[0],47:[0,2],48:[0,1],52:[0,2],54:[0,2]}[skin]??[0,1,2]);
  for(const {portrait} of V.options(skin)){
   const s=E.newGame(['Тест'],['ring'],'Север',[skin]);
   s.party[0].portrait=portrait;
   const h=E.migrate(JSON.parse(JSON.stringify(s))).party[0];
   a.deepEqual([h.skin,h.portrait],[skin,portrait]);
  }
 }
});
test('removed Street faces migrate to the first face of the same fighter',()=>{
 for(const [skin,portrait] of [[46,1],[46,2],[47,1],[48,2],[52,1],[54,1]]){
  const s=E.newGame(['Тест'],['ring'],'Север',[skin]);
  s.party[0].portrait=portrait;
  const h=E.migrate(s).party[0];
  a.deepEqual([h.skin,h.portrait],[skin,0]);
  a.equal(V.portrait({skin,portrait,name:h.name}),V.portrait({skin,portrait:null,name:h.name}));
 }
});
test('Повержен follows the hurt frame on either side after resizing',async()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 let raf,rect,anchor,frame;
 const ko={style:{}},stage={dataset:{},querySelector:s=>s==='.ex-ko'?ko:null};
 const ctx={save(){},restore(){},translate(x,y){anchor=[x,y]},scale(){},setTransform(){},clearRect(){},drawImage(img,sx,sy,sw,sh,x,y,w,h){if(ko.side===(anchor[0]>rect.width/2))frame={anchor,x,y,w,h}}};
 const canvas={getContext:()=>ctx,getBoundingClientRect:()=>rect,closest:()=>stage,setAttribute(){}};
 const env={SpectrPortraits:require('../portraits.js'),module:{exports:{}},Image:class{set src(url){this.width=1536;this.height=1024;this.onload()}},window:{devicePixelRatio:1},document:{hidden:false},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:f=>raf=f,cancelAnimationFrame(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../visuals.js'),'utf8'),env);
 for(const loser of ['left','right']){
  ko.side=loser==='right';
  const stop=env.module.exports.mount(canvas,{},null,()=>{},{left:{skin:15},right:{skin:42},loser});
  await new Promise(resolve=>setImmediate(resolve));
  let time=0;for(const [width,height] of [[360,440],[720,290],[320,640]]){
   rect={width,height};raf(time+=100);
   const x=parseFloat(ko.style.left)*width/100,y=parseFloat(ko.style.top)*height/100;
   a.ok(Math.abs(x-frame.anchor[0]-(ko.side?-1:1)*(frame.x+frame.w/2))<1);
   a.ok(y>frame.anchor[1]+frame.y+frame.h*.2&&y<frame.anchor[1]+frame.y+frame.h*.75);
  }
  stop();
 }
});
