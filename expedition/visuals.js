/* Presentation only: animation never advances or modifies game state. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.SpectrVisuals=factory();})(typeof window==='object'?window:globalThis,function(){'use strict';
const catalog=typeof require==='function'&&typeof module==='object'?require('./portraits.js'):globalThis.SpectrPortraits;
const WEAPONS=['sword','ring','katana','daggers','spear'];
const ROSTER=[];
// IDs are stored in saves and are independent of positions in the picker.
// Rect = x,y,w,h,footX,footY,scale unit.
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
for(const [i,style] of personal.entries()){
 const id=15+i,base='expedition/assets/v8/players/'+id;
 if(!catalog.ids.includes(id))continue;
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
for(const [i,{id=25+i,name,reach,hitHeight,sheet}] of regularSheets.entries()){
 const file='expedition/assets/v8/players/'+id+'.webp';
 const [still,wind,hit,...hurt]=sheet;
 // Close the remaining gap to the other fighter's guard at the contact frame.
 const lunge=.605-reach*.92;
 ROSTER.push({id,name,reach,lunge,hitHeight,file,motion:file,still,frames:[wind,hit,wind,...hurt]});
}
// Authored per appearance, rather than equalizing everyone to a single height.
 // Small-headed / long-legged adults are taller; compact builds are shorter.
 // One uniform factor for both axes and every pose keeps anatomy and identity intact.
const BODY_SCALE={15:1.034,16:1.01,17:1.045,18:1.018,19:1.024,20:1.042,21:1.027,23:1.018,24:1.04,
 25:1.011,26:.998,27:.993,28:1.015,29:1.022,30:1.043,31:1.001,32:1.021,33:1.036,34:1.006,35:1,
 36:1.016,37:1.03,38:1.003,39:1.034,40:1.045,42:1.006};
for(const f of ROSTER)f.heightScale=BODY_SCALE[f.id]||1;
// Street sheets use bottom-aligned 360×320 cells in three rows.
const street=[
 ['Аметист',1.049],['Изумруд',1.055],['Янтарь',1.013],
 ['Кардиган',1.037],['Неон',1.05],['Вольный стиль',1.032],['Орбита',1.029],
 ['Рыжий шторм',1.056],['Чёрная кожа',1.043],['Ежевика',1.015],['Деним',1.028],['Ультрафиолет',1.038]
];
street.forEach(([name,heightScale],i)=>{
 const id=44+i,file='expedition/assets/v8/players/street-'+id+'.webp';
 const cell=n=>[n%3*360,Math.floor(n/3)*320,360,320,n===2?158:180,318,300];
 const reach=.54;
 ROSTER.push({id,name,heightScale,file,motion:file,support:file,reach,lunge:.605-reach*.92,hitHeight:.72,
  still:cell(0),frames:[1,2,1,3,4,5].map(cell),poses:{item:cell(6),focus:cell(7),guard:cell(8)}});
});
const byId=new Map(ROSTER.map(f=>[f.id,f]));
// One row per fighter: item, meditation, guard. Look 15 has its own sheet.
const supportRows=[
 [[15,[0,0,512,538,275,530,438],[512,0,512,538,256,530,499],[1024,0,512,538,226,529,499]]],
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
  if(!f)continue;
  f.support='expedition/assets/v8/players/poses-'+(index===0?'15-solo':index+7)+'.webp';
  f.poses={item,focus,guard};
 }
});
const choices=[...ROSTER.filter(f=>f.id>=25),...ROSTER.filter(f=>f.id<25)];
const portraits=choices.flatMap(f=>catalog.options(f.id));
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
// Source-space rectangles on the single transparent rank sheet.
const crests={D:[1,149,384,478],C:[386,137,414,491],B:[797,121,440,523],A:[1235,108,460,536],S:[1696,51,476,604]};
function rankBadge(rank){
 const code=Object.hasOwn(crests,rank)?rank:'D';
 return `<svg class="ex-crest" data-rank="${code}" role="img" aria-label="Ранг ${code}" viewBox="${crests[code].join(' ')}" overflow="hidden" preserveAspectRatio="none"><image width="2172" height="724" href="expedition/assets/v8/ranks.webp"/></svg>`;
}
const safeText=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function gauge(key,value,limit){
 const max=Math.max(1,Math.round(limit)||1),v=Math.min(max,Math.max(0,Math.round(value)||0)),hp=key==='hp';
 return `<div class="ex-gauge ${key}" role="meter" aria-label="${hp?'Здоровье':'Ци'}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${v}" style="--level:${100*v/max}%"><div class="ex-track"><i></i></div><div class="ex-reading"><b>${hp?'HP':'Ци'}</b><span><strong>${v}</strong> / ${max}</span></div></div>`;
}
// Rows follow the active sprite atlas, independent of character picker order.
function portrait(f){
 const proFace=f.proFace||f.npc?.proFace||(!f.art&&!f.npc&&f.skin==null?window.spectrPros?.find(p=>p.name===f.name)?.proFace:null);
 if(/^img\/elite\/(us|cn|kr|ru|eu)_\d+\.webp$/.test(proFace))return '<span class="ex-face" aria-hidden="true" style="background-image:url('+proFace+');background-size:cover;background-position:center"></span>';
 const art=encounterStyles.get(f.art==='satori'?'satori0':f.art);
 if(art)return '<span class="ex-face" aria-hidden="true" style="background-image:url('+art.face+');'+art.portraitStyle+'"></span>';
 if(/^inside[0-4]$/.test(f.npc?.id)){
  const style=fighterStyle(f),y=style.still[1],x=[178,175,166,141,121][Number(style.id.slice(-1))];
  return '<span class="ex-face" aria-hidden="true" style="background-image:url('+style.file+');background-size:800% 1200%;background-position:'+(x-64)*100/896+'% '+y*100/1408+'%"></span>';
 }
 const officer=arbiters.get(f.npc?.id);
 if(officer){
  const i=officer.index;
  return '<span class="ex-face" aria-hidden="true" style="background-image:url(expedition/assets/v8/intro/arbiters.webp);background-size:400% 500%;background-position:'+i%4*100/3+'% '+Math.floor(i/4)*25+'%"></span>';
 }
 const fixed=renegadeIndex(f);
 const {row,portrait:i}=catalog.resolve(fixed==null&&f.skin===43?43:skin(f),fixed==null?f.portrait:null,fixed??hash(f.name));
 const path='expedition/assets/v8/faces/'+Math.floor(row/3)+'.webp'+(row>=27?'?v=825':'');
 const style='background-image:url('+path+');background-position:'+((i%4)*100/3)+'% '+(row%3*50)+'%';
 return '<span class="ex-face" aria-hidden="true" style="'+style+'"></span>';
}
function fighterHud(f,side,rank,status=''){
 const rogue=f.npc?.status==='R',bounty=f.npc?.bounty;
 const title=rogue?'Награда':'Рейтинг',score=rogue?bounty:f.rating;
 const value=Number.isFinite(score)?score:'—',suffix=rogue&&value!=='—'?' крипты':'';
 return `<div class="ex-hud ${side==='right'?'right':'left'}">
  <div class="ex-bio"><span class="ex-insignia">${portrait(f)}${rankBadge(rank)}</span><div class="ex-id"><b title="${safeText(f.name)}">${safeText(f.name)}</b><small aria-label="${title} ${value}${suffix}">${title} <strong>${value}${suffix}</strong></small></div></div>
  ${gauge('hp',f.hp,f.maxHp??f.hp)}${gauge('qi',f.qi,100)}
  ${status?'<div class="ex-effects" title="'+safeText(status)+'">'+safeText(status)+'</div>':''}
 </div>`;
}
// Only present a hit once its contact frame is on screen. Never change combat state.
function showHit(stage,replay){
 const bar=stage?.querySelector?.('.ex-hud.'+(replay.actor==='left'?'right':'left')+' .ex-gauge.hp');
 if(!bar)return;
 const before=Number(bar.getAttribute('aria-valuenow')),max=Number(bar.getAttribute('aria-valuemax'));
 const hp=Math.max(0,before-replay.damage);
 bar.style.setProperty('--before',100*before/max+'%');
 bar.style.setProperty('--level',100*hp/max+'%');
 bar.setAttribute('aria-valuenow',hp);
 bar.querySelector('strong').textContent=hp;
 bar.classList.add('ex-loss');
}
function pose(id,w,a,p){
 if(medals[id]){
  if(a==='raise')return 'raise';
  if(a==='hurt')return p<.30?'recoil':p<.66?4:'down';
  if(['attack','qi','skill','super'].includes(a)){
   if(p<.4)return 'windup';
   if(p>=.72&&p<.93)return 'guard';
  }
 }
 if(a==='guard')return 'guard';
 if(a==='focus'||a==='item'){
  if(p>=.12&&p<.9)return a;
  a='idle';
 }
 if(a==='hurt')return p<.30?3:p<.66?4:5;
 if(['attack','qi','skill','super'].includes(a))return p<.4?0:p<.64?1:p<.9?2:null;
 return null;
}
function hash(s){return Array.from(String(s||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);}
const BOSS_SHEETS=[[[0,0,290,307,183,303,295],[290,0,420,307,280,301,295],[710,0,314,307,178,301,295]],[[0,307,290,306,185,302,296],[290,307,420,306,289,299,296],[710,307,314,306,170,300,296]],[[0,613,290,305,183,300,296],[290,613,420,305,281,299,296],[710,613,314,305,112,299,296]],[[0,918,290,310,184,305,302],[290,918,420,310,288,301,302],[710,918,314,310,138,301,302]],[[0,1228,290,308,143,300,298],[290,1228,420,308,280,300,298],[710,1228,314,308,121,299,298]]];
const bossStyles=BOSS_SHEETS.map(([idle,attack,hurt],i)=>({id:'inside'+i,file:'expedition/assets/v8/bureau-bosses.png',motion:'expedition/assets/v8/bureau-bosses.png',still:idle,frames:[idle,attack,idle,hurt,hurt,hurt],reach:.46,lunge:.02,hitHeight:.74,heightScale:[1.07,1.02,1.13,1.05,1.10][i]}));
const encounterStyles=new Map(['renegade','spectre','hunter','agent','agent-f','wolf','bear','lynx'].map((id,i)=>{
 const file='expedition/assets/v8/gm/'+id+'.webp',animal=i>=5;
 const baseline=[[243,244,249,245],[244,244,248,244],[246,244,249,246],[240,244,244,242],[243,244,244,242],[220,214,220],[233,246,236],[221,214,221]][i];
 const cell=n=>[n%3*256,Math.floor(n/3)*256,256,256,n===(animal?1:2)?101:128,baseline[n]||246,animal?228:n===0||n===2||n===3?224:234];
 return [id,{id,file,motion:file,support:file,heightScale:[1,1.02,1.01,1.02,.985,.99,1.22,.91][i],reach:.56,lunge:.075,hitHeight:animal?.52:.72,
  still:cell(0),frames:(animal?[0,1,0,2,2,2]:[1,2,1,3,4,5]).map(cell),poses:animal?{}:{item:cell(6),focus:cell(7),guard:cell(8)}}];
}));
// Each sheet uses a common foot line and extra width for attack trails.
for(const id of ['cultist','cult-spectre','cult-leader','renegade-leader']){
 const file='expedition/assets/v8/gm/'+id+'.webp',leader=id==='cult-leader';
 const cell=n=>[n%3*320,Math.floor(n/3)*272,320,272,160,257,leader?196:216];
 encounterStyles.set(id,{id,file,motion:file,support:file,heightScale:leader?1.035:1,reach:.56,lunge:.075,hitHeight:.72,
  still:cell(0),frames:[1,2,1,3,4,5].map(cell),poses:{item:cell(6),focus:cell(7),guard:cell(8)}});
}
// Source rectangles and foot anchors in 1254px design coordinates.
// Medal centers by pose in source coordinates. A hidden chest has no pin.
const medals={
 abbadon:[[224,99],[614,192],[1120,158]],
 blackfire:[[210,504],[625,547],[1123,568]],
 snake:[[201,928],[646,1029],[1113,997]],
 satori0:[[202,129],[645,180],[1099,187]],
 satori1:[[200,534],null,[1102,583]],
 satori2:[[193,972],[604,997],[1084,1012]],
 master:[[209,105],[580,140],[1091,165]],
 duke:[[166,521],null,[1063,563]],
 silence:[[175,945],[561,957],[1081,986]]
};
const demonFrames=[
 ['seven','abbadon',1.06,365,0,391,377,[0,330,182],[344,897,596],[898,1254,1083]],
 ['seven','blackfire',1,395,393,804,800,[0,341,190],[351,908,590],[912,1254,1088]],
 ['seven','snake',.99,429,805,1254,1241,[0,331,184],[338,893,579],[894,1254,1085]],
 ['satori','satori0',1,370,0,402,400,[0,390,193],[398,951,598],[952,1254,1086]],
 ['satori','satori1',1,395,403,829,818,[0,385,188],[386,941,603],[942,1254,1087]],
 ['satori','satori2',1,390,830,1254,1236,[0,371,188],[374,857,599],[858,1254,1064]],
 ['leaders','master',1,368,0,403,385,[0,350,195],[360,918,582],[920,1254,1082]],
 ['leaders','duke',1.02,409,404,836,831,[0,322,186],[330,916,569],[917,1254,1075]],
 ['leaders','silence',1,387,837,1254,1239,[0,330,184],[347,850,571],[880,1254,1077]]
];
// Foot lines and medal centers, in the original 418px cells.
 // Order: item, focus, guard, windup, recoil, down, raise.
const extraData=[
 [400,400, [227,94],[224,98],[248,188],[290,178],[250,115],[271,230],[238,143]],
 [402,392, [215,97],[220,100],[238,171],[275,153],[222,91],[258,193],[219,142]],
 [407,397, [225,105],[215,110],[232,175],[288,160],[213,86],[260,180],[219,142]],
 [389,388, [225,109],[220,110],null,[341,172],[229,115],[268,223],[231,142]],
 [392,398, [231,101],[221,115],null,[308,156],[228,84],[267,206],[220,142]],
 [400,392, [226,115],[217,116],null,[282,146],[227,112],[249,232],[210,142]],
 [402,397, [212,119],[203,114],null,[259,152],[196,101],[239,220],[220,141]],
 [409,410, [207,112],[185,112],null,[245,120],[190,95],[236,200],[191,141]],
 [404,400, [191,113],[191,118],null,[248,100],[173,90],[231,189],[182,141]]
];
for(const [index,[sheet,id,heightScale,unit,y,end,floor,idle,attack,hurt]] of demonFrames.entries()){
 const file='expedition/assets/v8/gm/'+sheet+'.webp';
 const cell=([x,right,foot])=>[x,y,right-x,end-y,foot-x,floor-y,unit].map(n=>n*2/3);
 const row=index%3,[standing,moving,...pins]=extraData[index];
 const poses={},extraPins={};
 ['item','focus','guard','windup','recoil','down','raise'].forEach((key,k)=>{
  const up=k===6,move=k>=3&&!up;
  const col=up?row:k%3,line=up?6:row+(move?3:0);
  const x=col*418,y=line*418;
  // The windup spans a wider cell than the standing pose.
  const left=move?[0,455,830][col]:x,right=move?[455,830,1254][col]:x+418;
  const foot=up?411:move?moving:standing;
  poses[key]=[left,y,right-left,418,x+(move&&col===0?245:220)-left,foot,up?352:move?moving-12:standing-12].map(v=>v*300/418);
  if(pins[k])extraPins[key]=[(x+pins[k][0])*300/418,(y+pins[k][1])*300/418];
 });
 encounterStyles.set(id,{id,file,motion:file,heightScale,reach:.56,lunge:id==='duke'?0:.06,hitHeight:.71,
  poses,extraPins,support:'expedition/assets/v8/gm/'+sheet+'-extra.webp',
  still:cell(idle),frames:[idle,attack,idle,hurt,hurt,hurt].map(cell)});
}
function assignFaces(group,ids){
 const rows=ids.length/3;
 ids.forEach((id,i)=>Object.assign(encounterStyles.get(id),{
  face:'expedition/assets/v8/gm/'+group+'-faces.webp',
  portraitStyle:'background-size:300% '+rows*100+'%;background-position:'+i%3*50+'% '+Math.floor(i/3)*100/(rows-1)+'%'
 }));
}
assignFaces('seven',demonFrames.map(row=>row[1]));
assignFaces('cast',['renegade','spectre','hunter','agent','agent-f','cultist','cult-spectre','cult-leader','renegade-leader','wolf','bear','lynx']);
// Portrait columns are transposed into rows on each region's combat sheet.
const arbiters=new Map();
const cuts=[
 [0,360,723,1082,1448],[0,365,723,1083,1448],[0,364,724,1089,1448],
 [0,370,728,1092,1448],[0,378,735,1089,1448]
];
for(let index=0;index<20;index++){
 const region=Math.floor(index/4),row=index%4,id='arb'+index;
 const file='expedition/assets/v8/gm/arb-'+region+'.webp';
 const scale=768/1086,lines=cuts[region],y=lines[row],bottom=lines[row+1];
 const unit=bottom-y-(index===16?30:10);
 const cell=(x,right,foot)=>[x,y,right-x,bottom-y,foot-x,bottom-y-4,unit].map(n=>n*scale);
 const still=cell(0,315,160),attack=cell(315,760,505),hurt=cell(760,1086,917);
 arbiters.set(id,{id,index,file,motion:file,still,frames:[still,attack,still,hurt,hurt,hurt],
  heightScale:[1.03,.99,1.025,.98,1.06,1,1.04,1,1.02,1,1,.98,1.03,1,1.06,1,1.02,1,.98,1][index],
  reach:.62,lunge:.035,hitHeight:.74});
}
// Story and GM encounters must use the same persistent catalog IDs.
const renegadeSkins=[17,36,40,25,16,30,38,33,37,45,21,18,39,26,27,24,50,20,53,48,29,44,54,23,47];
function renegadeIndex(f){
 const id=f.npc?.id;
 return /^ren(?:[0-9]|1[0-9]|2[0-4])$/.test(id)?Number(id.slice(3)):null;
}
function fighterStyle(f){if(encounterStyles.has(f.art))return encounterStyles.get(f.art);
 if(arbiters.has(f.npc?.id))return arbiters.get(f.npc.id);
const k=f?.npc?.id;return (typeof k==='string'&&/^inside[0-4]$/.test(k)?bossStyles[Number(k.slice(-1))]:null)||byId.get(skin(f));}
function skin(f){
 const fixed=renegadeIndex(f);
 if(fixed!=null)return renegadeSkins[fixed];
 if(byId.has(f?.skin))return f.skin;
 if(f?.skin!=null)return catalog.activeLook(f.skin);
 return ROSTER[hash(f?.name)%ROSTER.length].id;
}
function weapon(f){return WEAPONS.includes(f?.weapon?.type)?f.weapon.type:WEAPONS[hash(f?.name)%5];}
function stageLayout(w,h,wide=false,styles=[]){
 // Fit the pair together, never shrink one fighter independently on narrow screens.
 const outer=Math.max(.5,...styles.filter(Boolean).map(f=>.92*(f.heightScale||1)*f.still[4]/f.still[6]));
 const size=Math.min(340,w*(wide?.54:.58),h*.68,styles.length?(w/2-4)/(.32+outer):Infinity);
 return {size,floor:h*.92,left:w/2-size*.32,right:w/2+size*.32};
}
function fighterSize(style,base){return base*(style.heightScale||1);}
function spriteScale(style,box,base,special=false){
 const ay=box[5],unit=box[6],size=fighterSize(style,base);
 return special?Math.min(size*.92/unit,size*1.04/ay):size*.92/unit;
}
function contactLunge(style){
 if(style.reach&&style.lunge!=null&&typeof style.id==='number'&&style.id>=25)
  return Math.max(0,.605-style.reach*.92*(style.heightScale||1));
 return Math.max(0,(style.lunge??.075)+.22*(1-(style.heightScale||1)));
}
function auraFrame(stance,ms){return {row:stance==='rage'?0:stance==='bal'?1:2,col:Math.floor(ms/120)%6};}
function combatants(s){const q=s.quest;if(q.tournamentMatch)return {left:q.duel[0],right:q.duel[1]};return {left:s.party[s.active],right:q.enemy};}
function plan(before,after,requested){const q=before.quest,aq=after.quest||{},duel=!!q.tournamentMatch;
 let {left,right}=combatants(before),actor=duel?(q.side===0?'left':'right'):(q.turn==='boss'?'right':'left');
 if(!duel&&actor==='right'){const hit=(q.squad||before.party.map((_,i)=>i)).find(i=>before.party[i].hp>(after.party[i]?.hp??before.party[i].hp));if(hit!==undefined)left=before.party[hit];}
 const target=actor==='left'?right:left,source=actor==='left'?left:right;
 const afterTarget=duel?aq.duel?.[q.side===0?1:0]:actor==='left'?(q.seven==='satori'&&aq.enemy?.phase!==right.phase?{hp:0}:aq.enemy):after.party[before.party.indexOf(left)];
 const damage=Math.max(0,(target?.hp||0)-(afterTarget?.hp??target?.hp??0));
 let action=requested==='item'?'item':requested==='object'?'attack':requested;
 if(!['attack','qi','skill','super','guard','focus','item'].includes(action))action=aq.fx?.kind||'attack';
 if(requested==='auto'){const updated=duel?aq.duel?.[q.side]:actor==='left'?after.party[before.active]:aq.enemy;if(updated?.pack?.length<source.pack?.length)action='item';else if(updated?.ult&&!source.ult)action='super';else if((updated?.qi||0)-(source.qi||0)>=30)action='focus';}if(action==='boss')action=(right.qi||0)>=60?'qi':'attack';
 if(!['attack','qi','skill','super','guard','focus','item'].includes(action))action='attack';
 if(actor==='right'&&q.seven&&aq.fx?.kind==='boss')action=aq.fx.charged?'super':(right.qi>=60?'qi':'attack');
 if(action!=='item'&&(source.stun||source.fatigue))action=source.stun?'idle':'focus';
 const series=action==='attack'&&source.stance==='rage';
 const follow=aq.penalty&&aq.penalty.target===target?.name?{damage:aq.penalty.damage,series:source.stance==='rage'}:null;
 return {left,right,actor,action,damage:follow?Math.max(0,damage-follow.damage):damage,...(follow?{follow}:{}),series,duration:actor==='right'&&q.seven&&action==='super'?1450:series?1450:action==='item'?900:850};
}
const images=new Map();
function load(url){if(images.has(url))return images.get(url);while(images.size>=8)images.delete(images.keys().next().value);const p=new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{images.delete(url);resolve(null);};img.src=url;});images.set(url,p);return p;}
function preview(canvas,id,w,action='idle'){
 if(!canvas?.getContext)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let dead=false;
 const style=byId.get(skin({skin:id}));
 const frame=pose(style.id,w,action,.5),support=style.poses?.[frame];
 const box=support||style.frames?.[frame]||style.still;
 const url=support?style.support:frame!==null?style.motion:style.file;
 load(url).then(img=>{
  if(dead||!img||!box)return;
  const [sx,sy,sw,sh,ax,ay,unit]=box;
  const target=fighterSize(style,Math.min(canvas.width,canvas.height)*.79);
  const scale=Math.min(target/unit,canvas.height*.93/ay,canvas.width*.96/sw);
  const x=Math.min(canvas.width-sw*scale,Math.max(0,canvas.width/2-ax*scale));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,sx,sy,sw,sh,x,canvas.height*.95-ay*scale,sw*scale,sh*scale);
 });
 return ()=>{dead=true;};
}
function mount(canvas,s,replay,onDone,ending=null){if(!canvas?.getContext)return ()=>{};const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 let dead=false,raf=0,start=null,last=-Infinity,done=false,began=false;const textures=new Array(8);ctx.clearRect(0,0,canvas.width,canvas.height);
 const pair=ending||replay||combatants(s),left=pair.left,right=pair.right;
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=replay?(reduced?250:replay.duration):0;
 const styles=[fighterStyle(left),fighterStyle(right)];
 const paths=[styles[0].file,styles[1].file,'expedition/assets/v8/aura.png','expedition/assets/v8/effects.png'];
 // Shared sheets reuse the cached idle texture. Separate motion files load on demand.
 styles.forEach((style,i)=>{
  const fighter=i===0?left:right;
  const acting=replay?.actor===(i===0?'left':'right');
  const a=acting?replay.action:fighter.guard?'guard':'idle';
  const f=pose(style.id,null,a,.5);
  if(style.extraPins||style.poses?.[f])paths[6+i]=style.support;
  if(ending?.loser===(i===0?'left':'right')||(acting?typeof f==='number':replay?.damage>0))paths[4+i]=style.motion;
 });
 const waiting=setTimeout(()=>{if(!dead){canvas.setAttribute('aria-label','Загрузка спрайтов. Проверьте соединение.');}},3000);
 function begin(){if(dead||began)return;began=true;let hitShown=false;
 function tile(img,col,row,cols,rows,x,y,size,flip=false,alpha=1){if(!img)return;const sw=img.width/cols,sh=img.height/rows;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(img,col*sw+.5,row*sh+.5,sw-1,sh-1,-size/2,-size,size,size);ctx.restore();}
 function render(now){if(dead)return;raf=requestAnimationFrame(render);if(document.hidden)return;if(now-last<(replay?30:65))return;last=now;if(start===null)start=now;
 const elapsed=now-start,p=replay?Math.min(1,elapsed/duration):0,rect=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=rect.width,h=rect.height;
 if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const layout=stageLayout(w,h,true,styles),{size,floor}=layout,impact=.48,activeHit=replay&&replay.damage>0&&p>=impact&&p<.95;
 const stage=canvas.closest('.ex-stage-v8');if(!hitShown&&replay?.damage>0&&p>=impact){showHit(stage,replay);hitShown=true;}if(stage)stage.dataset.impact=activeHit&&!reduced&&replay.action==='super'?'true':'false';
 [left,right].forEach((fighter,i)=>{const side=i===0?'left':'right',acting=replay?.actor===side,receiving=replay&&replay.actor!==side&&activeHit;
 const fallen=ending?.loser===side;const a=fallen?'hurt':acting?replay.action:fighter.guard?'guard':receiving?'hurt':'idle';let phase=fallen?.99:acting?p:receiving?(p-impact)/(.95-impact):0;
 if(acting&&replay.series)phase=Math.min(.999,(p*5)%1);
 const style=styles[i],bodySize=fighterSize(style,size);
 const move=acting&&!reduced&&['attack','qi','skill','super'].includes(a)?Math.sin(phase*Math.PI)*size*contactLunge(style):0;
 const x=layout[side]+(i===0?1:-1)*move+(receiving&&!reduced?Math.sin(p*70)*3:0);
 const aura=auraFrame(fighter.stance||'bal',reduced?0:now);if(!fighter.noQi&&right.art!=='silence')tile(textures[2],aura.col,aura.row,6,3,x,floor+bodySize*.24,bodySize*.95,false,.72);
 const f=style.extraPins&&a==='super'&&phase<.30?'raise':pose(style.id,weapon(fighter),a,phase);
 const special=style.poses?.[f]&&textures[6+i];
 const animated=typeof f==='number'&&textures[4+i];
 const img=special||animated||textures[i];
 const box=special?style.poses[f]:animated?style.frames[f]:style.still;
 if(img&&box){
  const [sx,sy,sw,sh,ax,ay,unit]=box,scale=spriteScale(style,box,size,!!special);
  ctx.save();ctx.translate(x,floor);if(i===1)ctx.scale(-1,1);
  ctx.drawImage(img,sx,sy,sw,sh,-ax*scale,-ay*scale,sw*scale,sh*scale);
  // Only the figure faces left. Keep the enamel 7 readable.
  const pin=i===1&&(special?style.extraPins?.[f]:medals[style.id]?.[animated?(f===1?1:f>=3?2:0):0]);
  if(pin){
   const [mx,my]=special?pin:pin.map(v=>(v+.5)*2/3);
   ctx.translate((mx-sx-ax)*scale,(my-sy-ay)*scale);
   ctx.scale(-1,1);
   ctx.drawImage(img,mx-6,my-7.5,12,15,-6*scale,-7.5*scale,12*scale,15*scale);
  }
  ctx.restore();
  if(fallen){
   const ko=stage?.querySelector?.('.ex-ko');
   if(ko){
    // Use the rendered hurt frame, including its mirrored anchor.
    const center=x+(i===1?-1:1)*(sw/2-ax)*scale;
    ko.style.left=center/w*100+'%';
    ko.style.top=(floor-ay*scale*.60)/h*100+'%';
   }
  }
 }
 if(!textures[i]){ctx.fillStyle='#eee';ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText(textures[i]===undefined?'Загрузка образа…':'Спрайт недоступен',x,floor-bodySize*.45);}
 if(!ending&&!activeHit&&(fighter.stun||fighter.fatigue)){ctx.fillStyle='#e2c47b';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(fighter.stun?'ОГЛУШЕНИЕ':'УСТАЛОСТЬ',x,Math.max(14,floor-bodySize*.98));}

 });
 // Composite the impact over both fighters, at the height of the actual strike.
 if(replay&&['qi','skill','super','attack'].includes(replay.action)){
  const i=replay.actor==='left'?0:1;
  const phase=replay.series?(p*5)%1:p;
  if(phase>=impact&&phase<.9){
   const f=Math.min(4,Math.floor((phase-impact)/(.9-impact)*5)),style=styles[i];
   const tx=layout[i===0?'right':'left']+(i===0?-1:1)*size*(style.reach ? .035 : .08);
   const ty=floor-fighterSize(style,size)*(style.hitHeight*.92-.16);
   tile(textures[3],f,WEAPONS.indexOf('ring'),5,5,tx,ty,size*(replay.action==='super'?.65:.45),i===1,replay.action==='attack'?.45:.9);
  }
 }
 if(activeHit){const target=layout[replay.actor==='left'?'right':'left'];ctx.textAlign='center';ctx.font='bold '+Math.max(20,size*.15)+'px system-ui';ctx.strokeStyle='#171b22';ctx.lineWidth=4;ctx.fillStyle='#f0d7a4';const targetStyle=styles[replay.actor==='left'?1:0];const y=Math.max(18,floor-fighterSize(targetStyle,size)*1.04-(p-impact)*24);ctx.strokeText('−'+replay.damage,target,y);ctx.fillText('−'+replay.damage,target,y);}
 if(replay&&p>=1&&!done){done=true;cancelAnimationFrame(raf);onDone?.();}
 }
 raf=requestAnimationFrame(render);
 }
 const fallback=setTimeout(begin,8000);
 Promise.all(paths.map((url,i)=>load(url).then(img=>{textures[i]=img;}))).then(()=>{clearTimeout(waiting);clearTimeout(fallback);canvas.setAttribute('aria-label','Бой: '+left.name+' против '+right.name);begin();});
 if(!replay)begin();
 return ()=>{dead=true;clearTimeout(waiting);clearTimeout(fallback);cancelAnimationFrame(raf);};
}
return {WEAPONS,ROSTER,bossStyles,fighterStyle,choices,portraits,options:catalog.options,portrait,rankBadge,fighterHud,attackIcon,pose,stageLayout,fighterSize,spriteScale,contactLunge,auraFrame,combatants,plan,mount,preview,skin,weapon};
});
