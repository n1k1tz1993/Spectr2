// Orthographic articulated sprite. Local coordinates: forward, right, height.
const Ren=(()=>{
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
 const lean=5+23*drive+15*lunge-10*wind-23*hit*v+6*pulse*v+9*beam*v;
 const hip=49+bob-10*drive-7*lunge-9*wind-9*pulse*v-5*beam*v;
 const turn=(reverse?-1:1)*(wind*.84-lunge*.65)+.2*step;
 const C=cos(a),S=sin(a),tilt=down*PI*.5;
 function P(x,y,z){
  const X=x*cos(tilt)-z*sin(tilt)+down*46,Z=x*sin(tilt)+z*cos(tilt)+down*9;
  return [C*X-S*y,40+.63*(S*X+C*y)-.78*Z]
 }
 c.save();c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
 function path(pts,col,width=0){c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}}
 function dot([x,y],r,col){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()}
 function bone(A,B,w,col,light){path([A,B],ink,w+3);path([A,B],col,w);if(light)path([[A[0]-w*.16,A[1]-w*.18],[B[0]-w*.16,B[1]-w*.18]],light,w*.25)}
 function leg(i){
  const x=i*(running?step*29:11+14*drive+11*lunge+6*wind),lift=running?max(0,i*cos(phase))*19:0;
  let A=P(0,7*i,hip),B=P(x*.53+9+lift*.43,i*11,26+lift*.52),D=P(x,i*13,6+lift),F=P(x+9,i*14,5+lift);
  bone(A,B,16,'#202940','#404c63');bone(B,D,13,'#141c30','#354058');
  bone(D,F,10,'#eaf6ff','#fff');path([[D[0],D[1]+4],[F[0],F[1]+4]],'#009f98',3)
 }
 const side=C>=0?1:-1;leg(-side);leg(side);
 const neck=hip+28-10*drive-5*lunge;
 function arm(i){
  const A=P(lean-12*i*sin(turn),i*14*cos(turn),neck-6);
  let x=lean+10-19*i*step-30*drive,y=i*21,z=hip+1+8*step*i,az=.28,el=-.38;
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
  bone(A,B,14,'#172336',teal);bone(B,D,11,'#232e46',teal);
  if(i===1){
   const blade=d=>P(x+d*cos(el)*cos(az),y+d*cos(el)*sin(az),z+d*sin(el)+.001*d*d);
   bone(blade(-10),blade(9),4,'#556885');dot(blade(9),5,ink);
   const pts=[blade(10),blade(36),blade(63)];
   path(pts,ink,6);path(pts,beam||pulse?teal:'#e9ffff',3.6);path(pts,'#76bcd0',1.2)
  }
  dot(D,6,ink);dot(D,4,skin)
 }
 arm(-side);
 bone(P(0,0,hip-3),P(lean,0,neck-5),30,'#111a2e','#2c3952');
 bone(P(lean-2,0,neck-4),P(lean,0,neck),32,'#202d42','#465872');
 path([P(lean,0,neck),P(lean*.5,0,hip+9),P(0,0,hip)],teal,2.4);
 arm(side);
 // Angular face and layered locks, always lit from upper left.
 const [hx,hy]=P(lean+4,0,neck+14);
 c.save();c.translate(hx,hy);c.scale(side,1);c.rotate(-.16*wind+.22*drive+.12*lunge-.34*v*hit-.45*down);
 const look=abs(C)*6;
 dot([0,0],17,ink);dot([0,0],15,'#046273');
 if(S>-.58){
  c.save();c.translate(look,4);path([[-12,-7],[9,-7],[12,3],[5,13],[-4,12],[-12,4]],ink);path([[-10,-6],[8,-6],[10,3],[5,11],[-3,10],[-10,4]],skin);
  for(const i of [-1,1]){path([[i*9,-1],[i*3,1]],ink,2.8);dot([i*5,2],1.3,'#006560')}c.restore()
 }
 const fringe=S<-.58?10:0;
 const hair=[[-14,7],[-22,0],[-16,-2],[-24,-10],[-11,-10],[-16,-18],[-4,-15],[0,-23],[5,-16],[17,-20],[14,-13],[22,-9],[16,-6],[18,4+fringe],[11,-1+fringe],[8,6+fringe],[5,-4+fringe],[-4,8+fringe],[-3,0+fringe],[-12,11+fringe],[-10,2+fringe]];
 path([...hair,hair[0]],ink,3);path(hair,'#00b4ac');
 path([[-20,-9],[-6,-9],[-10,-15],[0,-11],[13,-17],[7,-10],[17,-9],[4,-7],[-4,1],[-2,-6],[-10,-3],[-7,-6]],'#57ffe4');
 path([[-16,-3],[-9,-1],[-13,5],[-5,0],[-11,9]],'#007b83');
 c.restore();c.restore()
}
return {clips,draw};
})();
