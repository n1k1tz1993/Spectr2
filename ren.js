// Orthographic articulated sprite. Local coordinates: forward, right, height.
const Ren=(()=>{
const body=typeof Image==='undefined'?null:new Image();
if(body)body.src='ren-body.webp';
const clips={
 idle:['Стойка',8,1.12],run:['Бег',12,.42],cut1:['Первый удар',12,.23],cut2:['Обратный удар',12,.24],cut3:['Рассечение',16,.36],
 dash:['Рывок',8,.145],hit:['Получение урона',6,.15],pulse:['Волна',12,.32],beam:['Луч',20,.45],
 fall:['Падение',10,.22],rise:['Подъём',8,.22],death:['Поражение',12,.58]
};
const {cos,sin,PI,abs,max,min}=Math,T=PI*2,ink='#030a15',teal='#25fce0',skin='#ffbe89';
function draw(c,id,t,a,scale=1){
 const n=clips[id][1],frame=min(n-1,Math.floor(max(0,t)*n));
 const loop=id==='run'||id==='idle',u=frame/(loop?n:n-1),phase=T*u,s=sin(phase),v=sin(PI*u);
 const running=id==='run',step=running?s:0,attack=id.startsWith('cut'),reverse=id==='cut2',strong=id==='cut3',dash=id==='dash',pulse=id==='pulse',beam=id==='beam',hit=id==='hit';
 const floor=id==='death'||id==='fall'||id==='rise',down=floor?(id==='rise'?1-u:u):0;
 const wind=attack?max(0,sin(PI*u/.49))*(u<.49):0,lunge=attack?max(0,sin(PI*(u-.29)/.71)):0;
 const drive=dash?v:running?.43:0,bob=running?3*abs(cos(phase)):id==='idle'?1.65*s:0;
 const lean=8+23*drive+15*lunge-10*wind-23*hit*v+6*pulse*v+9*beam*v;
 const hip=55+bob-10*drive-7*lunge-9*wind-9*pulse*v-5*beam*v;
 const turn=(reverse?-1:1)*(wind*.84-lunge*.65)+.2*step;
 const C=cos(a),S=sin(a),tilt=down*PI*.5;
 function P(x,y,z){
  const X=x*cos(tilt)-z*sin(tilt)+down*46,Z=x*sin(tilt)+z*cos(tilt)+down*9;
  return [C*X-S*y,46+.63*(S*X+C*y)-.78*Z]
 }
 c.save();c.scale(scale*1.16,scale*1.16);c.translate(0,-5);c.lineJoin='round';c.lineCap='round';
 function path(pts,col,width=0){c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}}
 function dot([x,y],r,col){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()}
 function bone(A,B,w,col,light){path([A,B],ink,w+3);path([A,B],col,w);if(light)path([[A[0]-w*.16,A[1]-w*.18],[B[0]-w*.16,B[1]-w*.18]],light,w*.25)}
 // Tapered fabric panels, cuff and rim light in joint-local coordinates.
 function panel(A,B,r,q,stripe=false){
  const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy);
  c.save();c.translate(...A);c.rotate(Math.atan2(dy,dx));
  const edge=[[-r*.67,-r*.54],[-r*.22,-r],[d*.55,-r*.94],[d*.7,-q*.85],[d*.82,-q*1.12],[d+1,-q],[d+q*.5,0],[d,q],[d*.68,q*.86],[d*.6,r],[0,r],[-r*.73,r*.5]];
  path([...edge,edge[0]],ink,2.1);path(edge,'#171926');
  path([[-r*.5,-r*.55],[0,-r*.89],[d*.65,-r*.8],[d*.38,-r*.1],[d*.76,-q*.25],[d*.51,r*.3],[0,-r*.16]],'#343847');
  path([[0,-r],[d*.52,-r*.89],[0,-r*.66]],'#667285');
  path([[d*.68,q],[d*.41,-q*.52],[d*.83,q*.42],[d,q]],'#080d18');
  if(stripe){path([[-r*.28,-r*.65],[d*.65,-q*.66],[d,-q*.56]],teal,1.9);path([[0,-r*.12],[d*.66,-q*.2]],'#16afaa',.85)}
  path([[d-1,-q],[d-1,q]],ink,2);c.restore()
 }
 function leg(i){
  const x=i*(running?step*33:14+14*drive+12*lunge+6*wind),lift=running?max(0,i*cos(phase))*21:0;
  let A=P(0,7*i,hip),B=P(x*.52+10+lift*.48,i*11,30+lift*.54),D=P(x,i*13,5+lift),F=P(x+10,i*17,3+lift);
  panel(A,B,8,6);panel(B,D,6.6,4.4);
  const [dx,dy]=D;let [fx,fy]=F;fx+=side*(1-abs(C))*6;
  const shoe=[[dx-4*side,dy-3],[dx+3*side,dy-4],[fx+3*side,fy],[fx+3*side,fy+2],[fx+side,fy+4],[dx-4*side,dy+4]];
  path([...shoe,shoe[0]],ink,2);path(shoe,'#49556b');
  path([[dx-3*side,dy],[dx+3*side,dy-2],[fx+3*side,fy],[fx+2*side,fy+2],[dx,dy+2]],'#d3deec');
  path([[dx-4*side,dy+3],[fx,fy+3]],'#00bfad',1.4);path([[dx+side,dy-2],[dx+side*5,dy+1]],ink,1.5)
 }
 const side=C>=0?1:-1;leg(-side);leg(side);
 const neck=hip+32-10*drive-5*lunge;
 function arm(i){
  const A=P(lean-12*i*sin(turn),i*14*cos(turn),neck-5);
  let x=lean+13-19*i*step-30*drive,y=i*19,z=hip+2+8*step*i,az=.28,el=-.38;
  if(i===1){
   if(attack){
    const sign=reverse?-1:1;
    const sweep=min(1,max(0,(u-.32)/.43)),r=sign*(1.9-3.55*sweep);
    const blend=min(1,u*3,(1-u)*4);
    x+=(lean+32*cos(r)-x)*blend;y+=(13+26*sin(r)-y)*blend;z+=(neck+9*wind+sign*(.54-u)*55-z)*blend;
    az+=(r-az)*blend;el+=(sign*(.52-u)*2.1+(strong?.38*wind:0)-el)*blend;
   }else if(dash||running){az=2.93;el=-.16}
   else if(beam){let extend=min(1,max(0,(u-.25)*6),max(0,(1-u)*4));x+=23*extend-12*sin(min(1,u*3)*PI);y-=17*extend;z+=19*v;az*=1-extend;el+=.38*extend}
   else if(pulse){x+=8*v;y+=9*v;z+=22*v;az+=1.3*v;el+=1.48*v}
   else if(hit){x-=21*v;el+=.86*v}
  }else{x+=v*(pulse?16:beam?13:attack?-29:0);z+=v*(pulse||beam?17:5)}
  const B=P((lean+x)*.5-9,i*23,(neck+z)*.5-7),D=P(x,y,z);
  panel(A,B,6.8,5.6,true);panel(B,D,5.6,3.8,true);
  if(i===1){
   const blade=d=>P(x+d*cos(el)*cos(az),y+d*cos(el)*sin(az),z+d*sin(el)+.001*d*d);
   bone(blade(-10),blade(9),4,'#556885');dot(blade(9),4,ink);dot(blade(9),2.6,teal);
   const pts=[blade(10),blade(36),blade(63)];c.lineCap="butt";
   path(pts,ink,4.8);path(pts,beam||pulse?teal:'#e9ffff',3.6);path(pts,'#76bcd0',1.2);c.lineCap='round'
  }
  dot(D,4.8,ink);dot(D,3.7,'#414858');path([[D[0]-2,D[1]-2],[D[0]+2,D[1]-1]],skin,1.8)
 }
 arm(-side);
 const waist=P(0,0,hip-4),top=P(lean*1.35,0,neck+26);
 const dx=top[0]-waist[0],dy=top[1]-waist[1],len=Math.hypot(dx,dy);
 const view=S<-.38?3:S<.28?2:S<.875?1:0;
 const wide=view===2?54:60;
 c.save();c.translate(...waist);c.rotate(Math.atan2(dx,-dy));c.scale(side,1);
 if(body?.naturalWidth){
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const height=Math.max(34,len+9);
  c.drawImage(body,(view%2)*400,view>1?400:0,400,398,-wide/2,-height+2,wide,height);
 }else{
  bone([0,0],[0,-len*.58],24,'#1c2435',teal);dot([0,-len*.83],9,skin);dot([0,-len*.95],10,teal)
 }
 c.restore();
 arm(side);
 c.restore()
}
return {clips,draw};
})();
