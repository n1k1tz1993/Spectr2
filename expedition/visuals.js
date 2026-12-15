/* Presentation only: animation never advances or modifies game state. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.SpectrVisuals=factory();})(typeof window==='object'?window:globalThis,function(){'use strict';
const WEAPONS=['sword','ring','katana','daggers','spear'];
const names=['Кожанка','Серебряный боб','Тактик','Бордовая куртка','Пепельный плащ','Оливковый бомбер','Песочный мундир','Индиго','Ветеран','Белая куртка','Бирюзовый плащ','Медный боб','Дреды','Золотой кант','Тёмный мундир'];
const ROSTER=names.map((name,i)=>({id:i,name,file:'expedition/assets/v8/hero-'+String(i+1).padStart(2,'0')+'.png'}));
// Stable save IDs 0–14 belong to the weapon atlases. The new appearances have
// a full-length still and six drawn poses. Rect = x,y,w,h,footX,footY,scale unit.
const personal=[
 {name:'Бордовый чемпион',hitHeight:0.75,still:[0,0,1024,1536,508,1524,1517],frames:[[0,0,512,512,248,498,486],[512,0,523,512,236,498,486],[1035,0,501,512,251,498,486],[0,512,512,512,251,498,486],[512,512,512,512,257,498,486],[1024,512,512,512,243,498,486]]},
 {name:'Серебряная дуэлянтка',hitHeight:0.73,still:[0,0,1024,1536,511,1514,1489],frames:[[0,0,512,512,281,476,476],[512,0,512,512,254,476,476],[1024,0,512,512,268,476,476],[0,512,512,512,303,488,476],[512,512,512,512,285,487,476],[1024,512,512,512,265,489,476]]},
 {name:'Тяжеловес',hitHeight:0.77,still:[0,0,1024,1536,513,1516,1476],frames:[[0,0,512,512,234,492,472],[512,0,534,512,234,490,472],[1046,0,490,512,226,492,472],[0,512,512,512,253,490,472],[512,512,512,512,267,489,472],[1024,512,512,512,241,489,472]]},
 {name:'Нефритовый пояс',hitHeight:0.71,still:[0,0,1024,1536,512,1512,1448],frames:[[0,0,502,512,230,481,474],[502,0,522,512,225,482,474],[1024,0,512,512,252,481,474],[0,512,512,512,258,482,474],[512,512,512,512,262,482,474],[1024,512,512,512,254,483,474]]},
 {name:'Янтарный спринтер',hitHeight:0.64,still:[0,0,1024,1536,488,1424,1305],frames:[[0,0,504,512,227,485,474],[504,0,542,512,249,484,474],[1046,0,490,512,234,485,474],[0,512,512,512,235,486,474],[512,512,512,512,264,485,474],[1024,512,512,512,245,485,474]]},
 {name:'Тлеющий кулак',hitHeight:0.74,still:[0,0,1024,1536,509,1520,1503],frames:[[0,0,512,512,246,477,471],[512,0,515,512,236,475,471],[1027,0,509,512,253,475,471],[0,512,512,512,270,484,471],[512,512,512,512,245,483,471],[1024,512,512,512,256,482,471]]},
 {name:'Седой мастер',hitHeight:0.72,still:[0,0,1024,1536,492,1518,1498],frames:[[0,0,512,512,253,489,474],[512,0,512,512,229,489,474],[1024,0,512,512,245,489,474],[0,512,512,512,268,491,474],[512,512,512,512,251,492,474],[1024,512,512,512,242,492,474]]},
 {name:'Механик',hitHeight:0.76,still:[0,0,1024,1536,513,1522,1515],frames:[[0,0,512,512,251,485,481],[512,0,512,512,231,487,481],[1024,0,512,512,241,487,481],[0,512,512,512,264,486,481],[512,512,512,512,256,486,481],[1024,512,512,512,232,487,481]]},
 {name:'Медная коса',hitHeight:0.73,still:[0,0,1024,1536,529,1516,1494],frames:[[0,0,508,512,266,504,495],[508,0,535,512,249,503,495],[1043,0,493,512,233,503,495],[0,512,487,512,265,501,495],[487,512,537,512,277,501,495],[1024,512,512,512,239,501,495]]},
 {name:'Ледяной клинок',hitHeight:0.69,still:[0,0,1024,1536,523,1496,1415],frames:[[0,0,512,508,231,489,482],[512,0,588,508,283,488,482],[1100,0,436,508,173,488,482],[0,508,512,516,265,484,482],[512,508,512,516,256,484,482],[1024,508,512,516,246,484,482]]}
];
for(const style of personal){
 const id=ROSTER.length,base='expedition/assets/v8/players/'+id;
 ROSTER.push({...style,id,file:base+'.webp',motion:base+'-motion.webp'});
}
// The first row contains the stance, wind-up and impact. The second is recoil.
const regularSheets=[
 {name:'Фиолетовая прядь',reach:0.5,hitHeight:0.71,sheet:[[0,0,512,512,254,497,488],[512,0,512,512,237,495,488],[1024,0,512,512,234,493,488],[0,512,512,512,285,494,488],[512,512,512,512,263,494,488],[1024,512,512,512,244,494,488]]},
 {name:'Две косы',reach:0.488,hitHeight:0.74,sheet:[[0,0,512,512,248,497,490],[512,0,512,512,247,494,490],[1024,0,512,512,253,495,490],[0,512,512,512,261,501,490],[512,512,512,512,247,500,490],[1024,512,512,512,258,500,490]]},
 {name:'Рыжий в зелёном',reach:0.565,hitHeight:0.68,sheet:[[0,0,512,512,258,500,490],[512,0,512,512,226,499,490],[1024,0,512,512,211,498,490],[0,512,512,512,253,499,490],[512,512,512,512,238,499,490],[1024,512,512,512,220,499,490]]},
 {name:'Синий бомбер',reach:0.577,hitHeight:0.75,sheet:[[0,0,512,512,259,501,489],[512,0,495,512,214,501,489],[1007,0,529,512,224,501,489],[0,512,512,512,288,501,489],[512,512,512,512,255,501,489],[1024,512,512,512,234,501,489]]},
 {name:'Светлый чуб',reach:0.52,hitHeight:0.76,sheet:[[0,0,512,512,249,500,492],[512,0,512,512,222,490,492],[1024,0,512,512,220,489,492],[0,512,512,512,267,498,492],[512,512,512,512,257,500,492],[1024,512,512,512,229,497,492]]},
 {name:'Высокий ворот',reach:0.469,hitHeight:0.73,sheet:[[0,0,512,512,261,503,497],[512,0,512,512,240,501,497],[1024,0,512,512,261,500,497],[0,512,512,512,260,502,497],[512,512,512,512,254,500,497],[1024,512,512,512,250,500,497]]},
 {name:'Кепка назад',reach:0.538,hitHeight:0.73,sheet:[[0,0,512,512,260,501,491],[512,0,512,512,224,498,491],[1024,0,512,512,219,499,491],[0,512,512,512,248,500,491],[512,512,512,512,254,501,491],[1024,512,512,512,221,501,491]]},
 {name:'Мятная прядь',reach:0.503,hitHeight:0.73,sheet:[[0,0,512,512,256,501,491],[512,0,512,512,239,500,491],[1024,0,512,512,239,498,491],[0,512,512,512,273,501,491],[512,512,512,512,266,501,491],[1024,512,512,512,233,501,491]]},
 {name:'Золотые бусины',reach:0.51,hitHeight:0.74,sheet:[[0,0,512,512,269,500,492],[512,0,512,512,228,500,492],[1024,0,512,512,236,499,492],[0,512,512,512,270,502,492],[512,512,512,512,240,502,492],[1024,512,512,512,238,501,492]]},
 {name:'Рыжие усы',reach:0.543,hitHeight:0.71,sheet:[[0,0,512,512,251,503,495],[512,0,512,512,232,501,495],[1024,0,512,512,226,498,495],[0,512,512,512,266,502,495],[512,512,512,512,240,502,495],[1024,512,512,512,236,502,495]]},
 {name:'Бирюзовая чёлка',reach:0.574,hitHeight:0.7,sheet:[[0,0,512,512,266,502,495],[512,0,505,512,229,502,495],[1017,0,519,512,203,501,495],[0,512,512,512,286,500,495],[512,512,512,512,248,500,495],[1024,512,512,512,226,500,495]]},
 {name:'Синий кулон',reach:0.536,hitHeight:0.73,sheet:[[0,0,512,512,273,500,489],[512,0,512,512,242,500,489],[1024,0,512,512,220,499,489],[0,512,512,512,287,501,489],[512,512,512,512,260,501,489],[1024,512,512,512,230,501,489]]},
 {name:'Малиновая форма',reach:0.506,hitHeight:0.72,sheet:[[0,0,512,512,254,501,496],[512,0,512,512,230,496,496],[1024,0,512,512,230,495,496],[0,512,512,512,256,500,496],[512,512,512,512,247,500,496],[1024,512,512,512,231,500,496]]},
 {name:'Изумрудная форма',reach:0.553,hitHeight:0.72,sheet:[[0,0,512,512,279,494,486],[512,0,512,512,240,491,486],[1024,0,512,512,220,491,486],[0,512,512,512,275,492,486],[512,512,512,512,250,494,486],[1024,512,512,512,244,493,486]]},
 {name:'Серебряный ёжик',reach:0.564,hitHeight:0.75,sheet:[[0,0,512,512,253,496,489],[512,0,512,512,217,496,489],[1024,0,512,512,204,495,489],[0,512,512,512,267,497,489],[512,512,512,512,251,497,489],[1024,512,512,512,214,497,489]]},
 {name:'Коричневая куртка',reach:0.556,hitHeight:0.76,sheet:[[0,0,512,512,259,501,491],[512,0,512,512,234,501,491],[1024,0,512,512,218,501,491],[0,512,512,512,268,500,491],[512,512,512,512,246,501,491],[1024,512,512,512,238,500,491]]},
 {id:42,name:'Очки и бирюза',reach:0.538,hitHeight:0.74,sheet:[[0,0,512,512,269,501,489],[512,0,512,512,240,501,489],[1024,0,512,512,219,502,489],[0,512,512,512,274,494,489],[512,512,512,512,249,494,489],[1024,512,512,512,226,494,489]]}
];
for(const {id=ROSTER.length,name,reach,hitHeight,sheet} of regularSheets){
 const file='expedition/assets/v8/players/'+id+'.webp';
 const [still,wind,hit,...hurt]=sheet;
 // Close the remaining gap to the other fighter's guard at the contact frame.
 const lunge=.605-reach*.92;
 ROSTER.push({id,name,reach,lunge,hitHeight,file,motion:file,still,frames:[wind,hit,wind,...hurt]});
}
const byId=new Map(ROSTER.map(f=>[f.id,f]));
// Two fighters per transparent sheet. Each row is item, meditation, guard.
const supportRows=[
 [[0,[0,0,512,512,264,497,403],[512,0,512,512,257,497,445],[1024,0,512,512,262,496,445]],[1,[0,512,512,512,262,496,404],[512,512,512,512,257,496,441],[1024,512,512,512,263,496,441]]],
 [[2,[0,0,512,503,284,480,393],[512,0,512,503,256,480,401],[1024,0,512,503,239,480,401]],[3,[0,503,512,521,279,515,426],[512,503,512,521,258,515,435],[1024,503,512,521,239,514,435]]],
 [[4,[0,0,512,512,267,489,396],[512,0,512,512,267,489,428],[1024,0,512,512,270,489,428]],[5,[0,512,512,512,264,491,406],[512,512,512,512,261,491,435],[1024,512,512,512,267,491,435]]],
 [[6,[0,0,512,512,266,485,393],[512,0,512,512,259,484,429],[1024,0,512,512,256,485,429]],[7,[0,512,512,512,272,487,401],[512,512,512,512,261,487,433],[1024,512,512,512,258,487,433]]],
 [[8,[0,0,512,512,288,494,404],[512,0,512,512,248,494,410],[1024,0,512,512,232,494,410]],[9,[0,512,512,512,289,499,412],[512,512,512,512,246,499,420],[1024,512,512,512,232,498,420]]],
 [[10,[0,0,512,512,268,480,393],[512,0,512,512,264,481,438],[1024,0,512,512,254,480,438]],[11,[0,512,512,512,271,492,407],[512,512,512,512,263,492,446],[1024,512,512,512,255,492,446]]],
 [[12,[0,0,512,512,261,499,408],[512,0,512,512,261,500,446],[1024,0,512,512,264,499,446]],[13,[0,512,512,512,263,500,413],[512,512,512,512,263,500,444],[1024,512,512,512,269,500,444]]],
 [[14,[0,0,512,486,277,478,393],[512,0,512,486,254,478,437],[1024,0,512,486,241,478,437]],[15,[0,486,512,538,275,530,438],[512,486,512,538,256,530,499],[1024,486,512,538,226,529,499]]],
 [[16,[0,0,512,499,270,492,399],[512,0,512,499,261,492,460],[1024,0,512,499,250,492,460]],[17,[0,499,512,525,264,518,428],[512,499,512,525,242,518,491],[1024,499,512,525,219,518,491]]],
 [[18,[0,0,512,512,273,501,409],[512,0,512,512,266,501,463],[1024,0,512,512,255,500,463]],[19,[0,512,512,512,265,508,418],[512,512,512,512,255,508,471],[1024,512,512,512,254,508,471]]],
 [[20,[0,0,512,512,272,500,408],[512,0,512,512,255,500,455],[1024,0,512,512,235,499,455]],[21,[0,512,512,512,274,502,413],[512,512,512,512,254,502,469],[1024,512,512,512,236,502,469]]],
 [[22,[0,0,512,507,261,496,408],[512,0,512,507,250,496,467],[1024,0,512,507,245,495,467]],[23,[0,507,512,517,266,515,426],[512,507,512,517,248,515,484],[1024,507,512,517,244,514,484]]],
 [[24,[0,0,512,512,265,501,408],[512,0,512,512,259,501,458],[1024,0,512,512,256,501,458]],[25,[0,512,512,512,271,501,411],[512,512,512,512,260,501,459],[1024,512,512,512,259,501,459]]],
 [[26,[0,0,512,508,264,494,403],[512,0,512,508,259,494,447],[1024,0,512,508,248,493,447]],[27,[0,508,512,516,258,507,420],[512,508,512,516,258,507,462],[1024,508,512,516,246,506,462]]],
 [[28,[0,0,512,512,269,502,409],[512,0,512,512,250,503,463],[1024,0,512,512,233,503,463]],[29,[0,512,512,512,269,498,411],[512,512,512,512,249,499,469],[1024,512,512,512,231,499,469]]],
 [[30,[0,0,512,512,272,504,415],[512,0,512,512,256,504,464],[1024,0,512,512,249,504,464]],[31,[0,512,512,512,272,503,415],[512,512,512,512,261,503,460],[1024,512,512,512,251,503,460]]],
 [[32,[0,0,512,512,267,498,408],[512,0,512,512,247,498,455],[1024,0,512,512,245,497,455]],[33,[0,512,512,512,268,500,414],[512,512,512,512,253,501,463],[1024,512,512,512,244,500,463]]],
 [[34,[0,0,512,502,268,499,408],[512,0,512,502,254,500,453],[1024,0,512,502,242,500,453]],[35,[0,502,512,522,273,512,424],[512,502,512,522,255,512,459],[1024,502,512,522,238,512,459]]],
 [[36,[0,0,512,512,273,506,414],[512,0,512,512,259,506,472],[1024,0,512,512,234,506,472]],[37,[0,512,512,512,274,506,417],[512,512,512,512,258,506,472],[1024,512,512,512,234,506,472]]],
 [[38,[0,0,512,510,279,507,415],[512,0,512,510,261,508,460],[1024,0,512,510,250,507,460]],[39,[0,510,512,514,276,506,419],[512,510,512,514,260,506,457],[1024,510,512,514,244,506,457]]],
 [[40,[0,0,512,512,263,502,409],[512,0,512,512,247,502,446],[1024,0,512,512,224,502,446]],[42,[0,512,512,512,264,506,417],[512,512,512,512,247,505,459],[1024,512,512,512,223,506,459]]]
];
supportRows.forEach((rows,index)=>{
 for(const [id,item,focus,guard] of rows){
  const f=byId.get(id);
  f.support='expedition/assets/v8/players/poses-'+index+'.webp';
  f.poses={item,focus,guard};
 }
});
const choices=[...ROSTER.slice(25),...ROSTER.slice(15,25),...ROSTER.slice(0,15)];
// The ring row of each original atlas is its unarmed, close-range move set.
const iconPaths={
 sword:['Двуручный меч','M7 16 17 3 22 2 21 7 8 17M4 13l7 7M7 17l-5 5M2 19l3 3'],
 ring:['Кольцо','M6 9a9 8 0 1 0 12 0M6 9l-2-4 4-3h8l4 3-2 4-6 4zM4 5h16M8 5l4 8 4-8M8 13a5 5 0 1 0 8 0'],
 katana:['Катана','M8 15Q17 10 21 2 21 9 10 17ZM6 13l6 6M8 17l-5 5-1-2 5-5'],
 daggers:['Кинжалы','M5 15 3 9 4 2l5 6-1 6M2 16l9-2M6 15l2 7M16 14l-1-6 5-6 1 7-2 6M13 14l9 2M18 15l-2 7'],
 spear:['Копьё','M2 22 15 9M12 9l2-4 8-3-3 8-4 2zM15 9l6-6M10 10l4 4']
};
function attackIcon(type){
 const key=WEAPONS.includes(type)?type:'sword',[label,path]=iconPaths[key];
 return '<svg class="ex-weapon-icon" data-weapon="'+key+'" role="img" aria-label="'+label+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><title>'+label+'</title><path d="'+path+'"/></svg>';
}
function pose(id,w,a,p){
 if(a==='guard')return 'guard';
 if(a==='focus'||a==='item'){
  if(p>=.12&&p<.9)return a;
  a='idle';
 }
 if(!byId.get(id)?.motion)return frameAt('ring',a,p);
 if(a==='hurt')return p<.30?3:p<.66?4:5;
 if(['attack','qi','skill','super'].includes(a))return p<.4?0:p<.64?1:p<.9?2:null;
 return null;
}
function hash(s){return Array.from(String(s||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);}
function skin(f){return f?.skin===41?23:byId.has(f?.skin)?f.skin:hash(f?.name)%names.length;}
function weapon(f){return WEAPONS.includes(f?.weapon?.type)?f.weapon.type:WEAPONS[hash(f?.name)%5];}
function frames(w,a){const base=Math.max(0,WEAPONS.indexOf(w))*10;return a==='item'?[50,51,52]:a==='hurt'?[53,54,55]:a==='guard'?[56]:a==='focus'?[57]:['attack','qi','skill','super'].includes(a)?[1,2,3,4].map(n=>base+n):[base];}
function frameAt(w,a,p){const fs=frames(w,a);return fs[Math.min(fs.length-1,Math.max(0,Math.floor(p*fs.length)))];}
function stageLayout(w,h,wide=false){const size=Math.min(340,w*(wide ? .54 : .58),h*.68);return {size,floor:h*.92,left:w/2-size*.32,right:w/2+size*.32};}
function auraFrame(stance,ms){return {row:stance==='rage'?0:stance==='bal'?1:2,col:Math.floor(ms/120)%6};}
function combatants(s){const q=s.quest;if(q.tournamentMatch)return {left:q.duel[0],right:q.duel[1]};return {left:s.party[s.active],right:q.enemy};}
function plan(before,after,requested){const q=before.quest,aq=after.quest||{},duel=!!q.tournamentMatch;
 let {left,right}=combatants(before),actor=duel?(q.side===0?'left':'right'):(q.turn==='boss'?'right':'left');
 if(!duel&&actor==='right'){const hit=(q.squad||before.party.map((_,i)=>i)).find(i=>before.party[i].hp>(after.party[i]?.hp??before.party[i].hp));if(hit!==undefined)left=before.party[hit];}
 const target=actor==='left'?right:left,source=actor==='left'?left:right;
 const afterTarget=duel?aq.duel?.[q.side===0?1:0]:actor==='left'?aq.enemy:after.party[before.party.indexOf(left)];
 const damage=Math.max(0,(target?.hp||0)-(afterTarget?.hp??target?.hp??0));
 let action=requested==='item'?'item':requested==='object'?'attack':requested;
 if(!['attack','qi','skill','super','guard','focus','item'].includes(action))action=aq.fx?.kind||'attack';
 if(requested==='auto'){const updated=duel?aq.duel?.[q.side]:actor==='left'?after.party[before.active]:aq.enemy;if(updated?.pack?.length<source.pack?.length)action='item';else if(updated?.ult&&!source.ult)action='super';else if((updated?.qi||0)-(source.qi||0)>=30)action='focus';}if(action==='boss')action=(right.qi||0)>=60?'qi':'attack';
 if(!['attack','qi','skill','super','guard','focus','item'].includes(action))action='attack';
 if(action!=='item'&&(source.stun||source.fatigue))action='focus';
 const series=action==='attack'&&source.stance==='rage';
 return {left,right,actor,action,damage,series,duration:series?1450:action==='item'?900:850};
}
const images=new Map();
function load(url){if(images.has(url))return images.get(url);while(images.size>=8)images.delete(images.keys().next().value);const p=new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{images.delete(url);resolve(null);};img.src=url;});images.set(url,p);return p;}
function preview(canvas,id,w,action='idle'){
 if(!canvas?.getContext)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let dead=false;
 const style=byId.get(skin({skin:id})),meta=window.SpectrAtlas?.[style.id];
 const frame=pose(style.id,w,action,.5),support=style.poses?.[frame];
 const box=support||style.frames?.[frame]||style.still||meta?.rects[frame];
 const url=support?style.support:style.motion&&frame!==null?style.motion:style.file;
 load(url).then(img=>{
  if(dead||!img||!box)return;
  const [sx,sy,sw,sh,ax,ay,unit]=box;
  const scale=Math.min(canvas.width*.85/(unit||meta.unit),canvas.height*.93/ay,canvas.width*.96/sw);
  const x=Math.min(canvas.width-sw*scale,Math.max(0,canvas.width/2-ax*scale));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,sx,sy,sw,sh,x,canvas.height*.95-ay*scale,sw*scale,sh*scale);
 });
 return ()=>{dead=true;};
}
function mount(canvas,s,replay,onDone){if(!canvas?.getContext)return ()=>{};const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 let dead=false,raf=0,start=null,last=-Infinity,done=false,began=false;const textures=new Array(8);ctx.clearRect(0,0,canvas.width,canvas.height);
 const pair=replay||combatants(s),left=pair.left,right=pair.right;
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=replay?(reduced?250:replay.duration):0;
 const styles=[byId.get(skin(left)),byId.get(skin(right))];
 const paths=[styles[0].file,styles[1].file,'expedition/assets/v8/aura.png','expedition/assets/v8/effects.png'];
 // Shared sheets reuse the cached idle texture. Separate motion files load on demand.
 styles.forEach((style,i)=>{
  const fighter=i===0?left:right;
  const acting=replay?.actor===(i===0?'left':'right');
  const a=acting?replay.action:fighter.guard?'guard':'idle';
  const f=pose(style.id,null,a,.5);
  if(style.poses?.[f])paths[6+i]=style.support;
  if(style.motion&&(acting?typeof f==='number':replay?.damage>0))paths[4+i]=style.motion;
 });
 const waiting=setTimeout(()=>{if(!dead){canvas.setAttribute('aria-label','Загрузка спрайтов. Проверьте соединение.');}},3000);
 function begin(){if(dead||began)return;began=true;
 function tile(img,col,row,cols,rows,x,y,size,flip=false,alpha=1){if(!img)return;const sw=img.width/cols,sh=img.height/rows;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,col*sw+.5,row*sh+.5,sw-1,sh-1,-size/2,-size,size,size);ctx.restore();}
 function render(now){if(dead)return;raf=requestAnimationFrame(render);if(document.hidden)return;if(now-last<(replay?30:65))return;last=now;if(start===null)start=now;
 const elapsed=now-start,p=replay?Math.min(1,elapsed/duration):0,rect=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=rect.width,h=rect.height;
 if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const layout=stageLayout(w,h,styles.some(f=>f.motion)),{size,floor}=layout,impact=.48,activeHit=replay&&replay.damage>0&&p>=impact&&p<.95;
 const stage=canvas.closest('.ex-stage-v8');if(stage)stage.dataset.impact=activeHit&&!reduced&&replay.action==='super'?'true':'false';
 [left,right].forEach((fighter,i)=>{const side=i===0?'left':'right',acting=replay?.actor===side,receiving=replay&&replay.actor!==side&&activeHit;
 const a=acting?replay.action:fighter.guard?'guard':receiving?'hurt':'idle';let phase=acting?p:receiving?(p-impact)/(.95-impact):0;
 if(acting&&replay.series)phase=Math.min(.999,(p*5)%1);
 const style=styles[i];
 const move=acting&&!reduced&&['attack','qi','skill','super'].includes(a)?Math.sin((style.motion?phase:p)*Math.PI)*size*(style.lunge??(style.motion ? .075 : .09)):0;
 const x=layout[side]+(i===0?1:-1)*move+(receiving&&!reduced?Math.sin(p*70)*3:0);
 const aura=auraFrame(fighter.stance||'bal',reduced?0:now);tile(textures[2],aura.col,aura.row,6,3,x,floor+size*.24,size*.95,false,.72);
 const f=pose(style.id,weapon(fighter),a,phase),meta=window.SpectrAtlas?.[style.id];
 const special=style.poses?.[f]&&textures[6+i];
 const animated=style.motion&&typeof f==='number'&&textures[4+i];
 const img=special||animated||textures[i];
 const fallback=typeof f==='number'?f:frameAt('ring','idle',0);
 const box=special?style.poses[f]:animated?style.frames[f]:style.still||meta?.rects[fallback];
 if(img&&box){
  const [sx,sy,sw,sh,ax,ay,unit]=box,scale=special?Math.min(size*.92/unit,size*1.04/ay):style.motion?size*.92/unit:size/meta.unit;
  ctx.save();ctx.translate(x,floor);if(i===1)ctx.scale(-1,1);
  ctx.drawImage(img,sx,sy,sw,sh,-ax*scale,-ay*scale,sw*scale,sh*scale);ctx.restore();
 }else if(!style.motion)tile(img,fallback%10,Math.floor(fallback/10),10,6,x,floor,size,i===1);
 if(!textures[i]){ctx.fillStyle='#eee';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText(textures[i]===undefined?'Загрузка образа…':'Спрайт недоступен',x,floor-size*.45);}
 if(fighter.stun||fighter.fatigue){ctx.fillStyle='#e2c47b';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(fighter.stun?'ОГЛУШЕНИЕ':'УСТАЛОСТЬ',x,floor-size*.98);}

 });
 // Composite the impact over both fighters, at the height of the actual strike.
 if(replay&&['qi','skill','super','attack'].includes(replay.action)){
  const i=replay.actor==='left'?0:1;
  const phase=replay.series?(p*5)%1:p;
  if(phase>=impact&&phase<.9){
   const f=Math.min(4,Math.floor((phase-impact)/(.9-impact)*5)),style=styles[i];
   const tx=layout[i===0?'right':'left']+(i===0?-1:1)*size*(style.reach ? .035 : style.motion ? .08 : .18);
   const ty=floor-size*(style.motion?style.hitHeight*.92-.16:.28);
   tile(textures[3],f,WEAPONS.indexOf('ring'),5,5,tx,ty,size*(replay.action==='super'?.65:.45),i===1,replay.action==='attack'?.45:.9);
  }
 }
 if(activeHit){const target=layout[replay.actor==='left'?'right':'left'];ctx.textAlign='center';ctx.font='bold '+Math.max(20,size*.15)+'px system-ui';ctx.strokeStyle='#171b22';ctx.lineWidth=4;ctx.fillStyle='#f0d7a4';const y=floor-size*1.04-(p-impact)*24;ctx.strokeText('−'+replay.damage,target,y);ctx.fillText('−'+replay.damage,target,y);}
 if(replay&&p>=1&&!done){done=true;cancelAnimationFrame(raf);onDone?.();}
 }
 raf=requestAnimationFrame(render);
 }
 const fallback=setTimeout(begin,8000);
 Promise.all(paths.map((url,i)=>load(url).then(img=>{textures[i]=img;}))).then(()=>{clearTimeout(waiting);clearTimeout(fallback);canvas.setAttribute('aria-label','Бой: '+left.name+' против '+right.name);begin();});
 if(!replay)begin();
 return ()=>{dead=true;clearTimeout(waiting);clearTimeout(fallback);cancelAnimationFrame(raf);};
}
return {WEAPONS,ROSTER,choices,attackIcon,pose,frames,frameAt,stageLayout,auraFrame,combatants,plan,mount,preview,skin,weapon};
});
