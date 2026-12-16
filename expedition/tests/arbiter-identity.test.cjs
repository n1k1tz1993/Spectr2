const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
const E=require('../engine'),V=require('../visuals');
const s=E.enableCareer(E.newGame(['Ник','Юля'],['sword','ring'],'Азия',[25,26]));
test('Бёрк — европейский Магистр в ГМ, в сюжете и при смене игрока',()=>{
 const npc=E.WORLD.arbiters.find(n=>n.name.includes('Бёрк'));
 a.equal(npc.id,'arb4');
 for(const squad of [[0],[1],[0,1]]){
  const d=E.gmStart(s,'arbiters',npc.id,squad),f=V.combatants(d).right;
  const v=V.fighterStyle(f);
  a.equal(v.file,'expedition/assets/v8/gm/arb-1.webp');
  a.equal(v.still[1],0);
  a.ok(V.portrait(f).includes('background-position:0% 25%'));
  a.equal(V.fighterStyle({npc,skin:15}),v);
 }
});
test('У каждого Арбитра свои три кадра и портрет независимо от случайного облика',()=>{
 const faces=new Set(),boxes=new Set();
 for(const npc of E.WORLD.arbiters){
  const f=E.gmStart(s,'arbiters',npc.id,[0]).quest.enemy;
  const v=V.fighterStyle(f);
  a.equal(v.id,npc.id);
  a.equal(v,V.fighterStyle({npc}));
  a.equal(V.portrait({npc}),V.portrait(f));
  faces.add(V.portrait(f));
  a.ok(fs.existsSync(__dirname+'/../../'+v.file));
  for(const [x,y,w,h,ax,ay] of [v.still,v.frames[1],v.frames[3]]){
   a.ok(x>=0&&y>=0&&x+w<=768.01&&y+h<=1024.01&&ax<=w&&ay<=h);
   boxes.add([v.file,x,y].join(':'));
  }
 }
 a.equal(faces.size,20);a.equal(boxes.size,60);
});
test('Именные боссы и ренегаты сохраняют внешность между сюжетными и ГМ-боями',()=>{
 for(const npc of [...E.WORLD.inside,...E.WORLD.renegades]){
  const enemy=E.gmStart(s,'boss',npc.id,[1]).quest.enemy;
  a.equal(V.fighterStyle(enemy),V.fighterStyle({npc}));
  a.equal(V.portrait(enemy),V.portrait({npc}));
 }
});
