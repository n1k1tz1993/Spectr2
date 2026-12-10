const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const D=require('../npc-demo.js'),atlas=require('../npc-atlas.js');
test('four fixed NPC styles have complete, valid frame sequences',()=>{
 assert.equal(D.FIGHTERS.length,4);
 assert.deepEqual(D.FIGHTERS.map(x=>x.id),['qi-fists','black-flame','frost-dagger','heavy-fists']);
 for(const npc of D.FIGHTERS){
  const png=fs.readFileSync(path.join(__dirname,'../..',npc.file));
  assert.equal(png[25],6);const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
  const rects=atlas[npc.id].rects;assert.equal(rects.length,npc.id==='black-flame'?25:24);
  for(const key of Object.keys(D.ACTIONS)){
   const sequence=D.frames(npc.id,key);assert.ok(sequence.length);
   for(const f of sequence)assert.ok(f>=0&&f<rects.length);
   assert.equal(D.frameAt(npc.id,key,1),sequence.at(-1));
  }
  for(const [x,y,cw,ch,ax,ay] of rects){assert.ok(x>=0&&y>=0&&cw>0&&ch>0&&x+cw<=w&&y+ch<=h);assert.ok(ax>=0&&ax<=cw&&ay>0&&ay<=ch);}
  assert.equal(D.frames(npc.id,'item').length,3);assert.equal(D.frames(npc.id,'hurt').length,3);
 }
 assert.deepEqual(D.frames('black-flame','item'),[15,16,17]);
 assert.deepEqual(D.frames('heavy-fists','qi'),[5,6,7,8]);
 assert.deepEqual(D.frames('frost-dagger','attack'),[1,2,3,4,5]);
});
test('the demonstration is isolated from saves and game balance',()=>{
 const root=path.join(__dirname,'../..');
 const html=fs.readFileSync(path.join(root,'npc-demo.html'),'utf8');
 const js=fs.readFileSync(path.join(root,'expedition/npc-demo.js'),'utf8');
 assert.doesNotMatch(html,/engine\.js|ui\.js/);assert.doesNotMatch(js,/localStorage|indexedDB|sessionStorage/);
 assert.match(html,/id="left"/);assert.match(html,/id="right"/);assert.match(html,/id="showcase"/);
 assert.doesNotMatch(html,/<select[^>]*id="weapon"/);
 assert.match(fs.readFileSync(path.join(root,'sprites.html'),'utf8'),/npc-demo\.html/);
});
test('automatic demonstration visits all four NPCs and stops, manual selection cancels it',async()=>{
 const vm=require('node:vm');let raf,alive=true;const observed=new Set();
 const ctx=new Proxy({},{get:()=>()=>{}});
 const nodes={};
 for(const name of ['left','right','actor','stance','speed','status','showcase','actions','left-name','right-name','left-style','right-style'])nodes['#'+name]={value:({left:'qi-fists',right:'black-flame',actor:'left',stance:'bal',speed:'1'})[name]||'',disabled:false,setAttribute(){}};
 Object.defineProperty(nodes['#status'],'textContent',{set(value){observed.add(value);this.text=value;},get(){return this.text;}});
 const buttons=Object.keys(D.ACTIONS).map(action=>({dataset:{action},setAttribute(){}}));
 const canvas={width:0,height:0,getContext:()=>ctx,getBoundingClientRect:()=>({width:850,height:420})};
 const doc={hidden:false,querySelector:s=>s==='canvas'?canvas:nodes[s],querySelectorAll:()=>buttons};
 const win={SpectrNPCAtlas:atlas,devicePixelRatio:1,matchMedia:()=>({matches:false}),addEventListener(){},requestAnimationFrame:fn=>{raf=fn;return 1;},cancelAnimationFrame(){alive=false;}};
 const context={window:win,Image:class{set src(value){queueMicrotask(()=>this.onload());}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../npc-demo.js'),'utf8'),context);
 const cleanup=win.SpectrNPCDemo.start(doc);
 await new Promise(resolve=>setImmediate(resolve));assert.equal(nodes['#showcase'].disabled,false);
 nodes['#showcase'].onclick();
 for(let i=1;i<=1000;i++)raf(i*100);
 for(const n of D.FIGHTERS)for(const action of Object.keys(D.ACTIONS).filter(k=>k!=='idle'))assert.ok(observed.has('Автопоказ · '+n.name+' / '+D.ACTIONS[action]));
 assert.equal(nodes['#showcase'].textContent,'▶ Показать всех');
 nodes['#showcase'].onclick();nodes['#left'].value='black-flame';nodes['#left'].onchange();
 for(let i=1001;i<1030;i++)raf(i*100);
 assert.equal(nodes['#left'].value,'black-flame');assert.equal(nodes['#showcase'].textContent,'▶ Показать всех');cleanup();assert.equal(alive,false);
});

test('NPC abilities hit at close range rather than launching a projectile',()=>{
 for(const [w,h] of [[320,340],[390,380],[540,430],[1100,600]]){
  const g=D.stageLayout(w,h);assert.ok(g.right-g.left<g.size*.7);assert.ok(g.left-g.size*.5>=0);assert.ok(g.right+g.size*.5<=w);
  for(const side of ['left','right'])for(const p of [.58,.7,.85]){
   assert.equal(D.contactX(g,side,p),D.contactX(g,side,.58));
   assert.ok(D.contactX(g,side,p)>g.left&&D.contactX(g,side,p)<g.right);
  }
 }
 assert.deepEqual(D.frames('qi-fists','qi'),D.frames('qi-fists','attack'));
 assert.deepEqual(D.frames('black-flame','qi'),D.frames('black-flame','attack'));
});
