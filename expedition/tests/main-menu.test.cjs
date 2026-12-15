const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const E=require('../engine.js');
const html=fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8');
const menuSource=html.slice(html.indexOf("let menuPage = 'home';"),html.indexOf('const ABOUT_BTN'));
const uiSource=fs.readFileSync(path.join(__dirname,'../ui.js'),'utf8');
function menu(bureau=null,saves={}){
 const ctx={window:{expeditionMenuInfo:()=>bureau},loadGame:mode=>saves[mode],esc:x=>String(x).replaceAll('<','&lt;'),AUTOB:true};
 vm.createContext(ctx);vm.runInContext(menuSource,ctx);
 return page=>vm.runInContext('menuPage='+JSON.stringify(page)+';viewMenu()',ctx);
}
test('new main menu shows exactly three clear actions for a fresh game',()=>{
 const h=menu()('home');a.match(h,/Новая игра/);a.match(h,/Другие режимы/);a.match(h,/Настройки/);a.doesNotMatch(h,/Одиночная карьера|Автоигра|Продолжить игру/);
 a.equal((h.match(/<button /g)||[]).length,3);
});
test('existing Bureau career is primary and new game has explicit confirmation',()=>{
 const view=menu({name:'<Неон',season:2,week:5});const h=view('home');
 a.match(h,/Продолжить игру/);a.match(h,/&lt;Неон · Сезон 2, неделя 5/);a.match(h,/data-v="new"/);a.doesNotMatch(h,/data-expedition-new/);
 a.match(view('new'),/data-expedition-new/);a.match(view('new'),/будет заменена/);
});
test('classic careers and their settings remain accessible in submenus',()=>{
 const v=menu(null,{solo:{players:[{nick:'Кай'}]},coop:{players:[{},{}]}});
 a.match(v('modes'),/Продолжить · Кай/);a.match(v('modes'),/Продолжить · 2 игроков/);a.equal((v('modes').match(/data-v="coop[2-6]"/g)||[]).length,5);
 a.match(v('settings'),/data-a="autob"/);a.match(v('settings'),/data-a="xexp"/);a.match(v('credits'),/Telegram/);
});
test('normal launch shows main menu first; continue then exit and new game operate on save',()=>{
 const saved=E.newGame(['Неон'],['sword'],'Север',[0]);
 let refreshed=0,returned=0,docClick,rootClick;const values=new Map([['spectr2.expedition.v7',JSON.stringify(saved)]]);
 const root={innerHTML:'',addEventListener:(name,cb)=>{if(name==='click')rootClick=cb;}};
 const win={Expedition:E,refreshSpectreMenu:()=>refreshed++,showSpectreMainMenu:()=>returned++};
 vm.runInNewContext(uiSource,{window:win,document:{createElement:()=>root,body:{appendChild(){},classList:{add(){},remove(){}}},addEventListener:(name,cb)=>{if(name==='click')docClick=cb;}},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},setTimeout:()=>1,clearTimeout(){}});
 a.equal(root.hidden,true);a.equal(refreshed,1);a.equal(win.expeditionMenuInfo().name,'Неон');
 const click=selector=>docClick({target:{closest:q=>q===selector?{}:null}});
 click('[data-expedition-open]');a.equal(root.hidden,false);a.match(root.innerHTML,/Неон/);
 rootClick({target:{closest:()=>({dataset:{ex:'mainMenu'}})}});
 a.equal(returned,1);a.equal(root.hidden,true);a.equal(JSON.parse(values.get('spectr2.expedition.v7')).party[0].name,'Неон');
 click('[data-expedition-new]');a.equal(root.hidden,false);a.match(root.innerHTML,/СОЗДАНИЕ ГЕРОЕВ/);a.equal(values.get('spectr2.expedition.v7'),'null');
});
