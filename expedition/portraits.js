/* Player and opponent portraits. Save IDs and positions on the original art sheets are stable. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object')module.exports=api;
 else root.SpectrPortraits=api;
})(globalThis,function(){
 'use strict';
 // One entry per atlas, each row lists its approved columns (1–4, left to right).
 const rows=[
  ['14','13','124'],      // 15–17
  ['1234','134','124'],   // 18–20
  ['14','','134'],        // 21–23, all of 22 retired
  ['123','124','13'],     // 24–26
  ['1234','124','1234'],  // 27–29
  ['12','124','12'],      // 30–32
  ['1234','1234','1234'], // 33–35
  ['14','14','1234'],     // 36–38
  ['124','124','1234'],   // 39, 40, 42
  ['123','123','123'],  // 43–45
  ['1','13','12'],      // 46–48
  ['123','123','123'],  // 49–51
  ['13','123','13'],    // 52–54
  ['123']               // 55
 ].flat();
 const bySkin=new Map();
 for(const [row,columns] of rows.entries()){
  if(!columns)continue;
  const skin=row===27?26:row>=26?16+row:15+row;
  const list=Array.from(columns,c=>{
   const portrait=Number(c)-1+(row===27?4:0);
   return Object.freeze({skin,portrait,row,key:skin+'.'+portrait});
  });
  bySkin.set(skin,Object.freeze([...(bySkin.get(skin)||[]),...list]));
 }
 const ids=Object.freeze(Array.from(bySkin.keys()));
 const all=Object.freeze(Array.from(bySkin.values()).flat());
 const byKey=new Map(all.map(f=>[f.key,f]));
 const replacements=[30,16,17,23,21,26,19,25,34,28,38,37,33,24,28];
 function activeLook(id){
  if(bySkin.has(id))return id;
  if(id===43)return 26;
  if(id===41)return 23;
  if(id===22)return 28;
  return Number.isInteger(id)?replacements[id]??25:25;
 }
 function options(id){return bySkin.get(activeLook(id));}
 function resolve(id,n,seed=0){
  if(id===43)n=4+([0,1,2].includes(n)?n:0);
  const list=options(id);
  return list.find(f=>f.portrait===n)??list[seed%list.length];
 }
 return {ids,all,activeLook,options,resolve,find:key=>byKey.get(key)};
});
