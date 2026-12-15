const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('оболочка и offline cache используют совпадающие версии ресурсов',()=>{
 const root=path.join(__dirname,'../..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 for(const file of ['portraits.js','world.js','tournaments.js','engine.js','visuals.js','ui.js','style.css']){
  const url=html.match(new RegExp('expedition/'+file.replace('.','\\.')+'\\?v=[0-9.]+'))?.[0];
  a.ok(url,'версия '+file+' указана в HTML');a.ok(sw.includes(url),'offline cache использует тот же URL для '+file);
 }
 a.match(html,/register\('sw\.js\?v=[0-9.]+/);
});
