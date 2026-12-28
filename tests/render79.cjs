const fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas'),assert=require('assert'),crypto=require('crypto')
const html=fs.readFileSync(process.argv[2]||'work79/SpectreArena-0.79.html','utf8')
const get=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
;(async()=>{
 const out=createCanvas(1420,1260),c=out.getContext('2d')
 const sheet=async tag=>loadImage(Buffer.from(html.split(tag+"='data:image/webp;base64,")[1].split("'")[0],'base64'))
 const atlas79=await sheet('atlas79.src'),sheet79=await sheet('sheet79.src')
 const steel=await loadImage(Buffer.from(html.split("steel=asset('data:image/webp;base64,")[1].split("'")[0],'base64'))
 const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},c,atlas79,sheet79,Ren:{steel,sprites:JSON.parse(get('const sprites=[','const clips=').split('=')[1].trim().slice(0,-1))},gear:Array.from({length:9},(_,i)=>({i})),tau:Math.PI*2})
 vm.runInContext(get('const modelCounts76=','const atlas79=')+'const '+get('parts79=','atlas79.src=')+get('function modelArt79','function badge79')+get('function sprite79','const isPass23='),ctx)
 const getItem=vm.runInContext('(w,q,m)=>visual76(gear[w],{w,q,model76:m})',ctx)
 const hashes=new Set()
 for(let w=0;w<9;w++)for(let q=0;q<4;q++)for(let m=0;m<[5,5,4,3][q];m++){
  const tile=createCanvas(300,144);assert(ctx.drawModel76(tile.getContext('2d'),getItem(w,q,m),150,65))
  const a=ctx.modelArt79(getItem(w,q,m)),d=a.canvas.getContext('2d').getImageData(a.gx,a.gy,1,1).data
  assert(d[3]>0,'empty grip '+w+q+m)
  hashes.add(crypto.createHash('sha256').update(tile.toBuffer('image/png')).digest('hex'))
 }
 assert.strictEqual(hashes.size,153);console.log('distinct models',hashes.size)
 const label=(txt,x,y,size,color='#e6edff')=>{c.fillStyle=color;c.font='bold '+size+'px DejaVu Sans';c.fillText(txt,x,y)}
 c.fillStyle='#080e1a';c.fillRect(0,0,out.width,out.height)
 label('SPECTRE   /   АРСЕНАЛ',40,62,36);label('0.79',1294,62,32,'#55ffd4')
 for(let w=0;w<9;w++)for(let q=0;q<4;q++){
  const x=40+w*150,y=92+q*116
  const i={w,q,model76:[0,0,0,0][q]}
  const im=await loadImage(ctx.newIcon79(i))
  c.drawImage(im,x+19,y,106,106)
  c.strokeStyle=['#77ed9c','#67caff','#d6a0ff','#ffac49'][q];c.lineWidth=2;c.strokeRect(x+19,y,106,106)
 }
 for(let w=0;w<9;w++){
  const x=40+w%3*450,y=573+Math.floor(w/3)*86
  c.fillStyle='#121d31';c.fillRect(x,y,438,80)
  for(let col=0;col<2;col++){
   const item=getItem(w,col?3:1,0),a=ctx.modelArt79(item),k=Math.min(197/a.W,74/(a.H*a.scale))
   c.save();c.translate(x+108+col*218+(a.gx-a.W/2)*k,y+40+(a.gy-a.H/2)*k*a.scale)
   ctx.drawModel76(c,item,(a.W-a.gx)*k,a.H*k);c.restore()
  }
 }
 label('НОВЫЕ СПОСОБНОСТИ',40,882,27)
 const icons=await loadImage(Buffer.from(html.split("return '#081326 url(data:image/webp;base64,").pop().split(')')[0],'base64'))
 for(let i=0;i<7;i++){
  const x=40+i*193
  c.drawImage(icons,i%4*192,Math.floor(i/4)*192,192,192,x+30,906,122,122)
  c.save();c.translate(x+90,1148);c.scale(.48,.48)
  const n=84+i,zone={x:0,y:0,n,a:0,t:[.18,.66,.2,.17,.17,.21,.08][i],life:[.52,.88,.64,.32,.32,.36,.36][i],r:i===1?145:i<5?185:205}
  if(!i)for(let k=0;k<16;k++){const a=k*Math.PI/8;ctx.render78({...zone,x:140*Math.cos(a),y:140*Math.sin(a),a})}
  else if(i===2){c.scale(3,3);ctx.render78({...zone,x:14,a:-.6})}
  else if(i===3||i===4){c.translate(-140,-45);c.scale(1.55,1.55);ctx.render78({...zone,a:-.68})}
  else ctx.render78(zone)
  c.restore()
 }
 fs.writeFileSync(process.argv[3]||'Spectre-0.79.png',out.toBuffer('image/png'))
})().catch(e=>{console.error(e.stack.slice(-700));process.exit(1)})
