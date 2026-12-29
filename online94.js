const net94=(()=>{
// Spectre 2 Arena 0.94f. PeerJS room codes with optional web or local Turnix access.
const isLAN=false
let renewTimer,turnEnabled=false,route='',retryTimer,callIn
const handshakes=new Set()
const root=document.createElement('section')
root.id='room94';root.hidden=true;$('#stage').appendChild(root)
const modes=['Дуэль','Турнир 1×1','Турнир 2×2','Колизей','Миссия']
const opts={kind:1,size:8,bo:1,source:2,ranks:[1,2,3],pros:[...rosterLab],power:30,theme:0,level:1}
const verbs=['Удар','Рывок','Взрыв','Луч','Лечение'],ids=[0,2,17]
let peer,owner=false,room='',me='',links=new Map(),members=[],game=null,view=null,active=false,remote,stream,interval,deadline,session=0,local,video,waiting=false
const clubs=Array.from({length:5},(_,i)=>({name:'Дуэт '+(i+1),logo:i}))
const logo=i=>logo17(logos84().slice(15)[num(i,29)])
let pending=new Set(),videoTimeout,roundID=0
const controls=new Map(),held=new Set(),sticks=new Map()
const escape=s=>safe17(String(s)).replaceAll(String.fromCharCode(34),'&quot;'), clean=s=>String(s||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,18)||'Spectre'
const btn=(a,t,on=false,off=false)=>'<button data-net="'+a+'" class="'+(on?'on':'')+'" '+(off?'disabled':'')+'>'+t+'</button>'
const row=(a,b)=>'<div class="nr"><strong>'+a+'</strong>'+b+'</div>'
const num=(v,max,d=0)=>Number.isInteger(v)&&v>=0&&v<=max?v:d
function profile(name,index){
 const s=save17,P=s?.player,H=s?.party?.[0]
 return {name:clean(name),index:num(index,8),avatar:num(P?.avatar,cast.length*4-1),strength:num(H?.strength,50,20),career:!!P}
}
function page(label,body,back='Выйти'){
 root.hidden=false
 root.innerHTML='<header><b>SPECTRE 2 ARENA　/　'+escape(label)+'</b>'+btn('leave',back)+'</header><div class="ns">'+body+'</div>'
}
function home(msg=''){
 hub17.hidden=$('#rack').hidden=$('#card').hidden=book.hidden=closet.hidden=roster16.hidden=true
 mode='career';clear()
 const P=save17?.player
 page('Сетевая игра　·　β'+(isLAN?'':withLauncher?'　·　Turnix':''),'<div class="split"><article><h2>Твой боец</h2><input id="nick94" maxlength="18" aria-label="Ник" value="'+escape(local?.name||save17?.party?.[0]?.name||'Spectre')+'"><select id="weapon94" aria-label="Оружие">'+gear.slice(0,9).map((g,i)=>'<option value="'+i+'" '+(i===(local?.index??P?.bag?.[P?.hand]?.w??0)?'selected':'')+'>'+escape(g.name)+'</option>').join('')+'</select><p>Дуэль · Турниры 1×1 и 2×2 · Колизей · Миссии</p>'+btn('create','Создать комнату',true)+btn('solo','Тренировка с ботами')+'</article><article><h2>Приглашение</h2><input id="code94" placeholder="Код комнаты" style="text-transform:uppercase" maxlength="32" aria-label="Код комнаты" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="go">'+btn('join','Подключиться',true)+'<p>До 10 игроков с ведущим. Ведущий транслирует арену и должен оставаться в игре. Для связи нужен интернет. Делись кодом только с друзьями.</p>'+(isLAN?'':localhost94?'<small>Turnix · локальный доступ</small>':site94?'<small>Прямое соединение, при наличии доступа — резерв через Turnix. Гостю достаточно кода.</small><button type="button" id="relaySetup94">'+(withLauncher?'Turnix · настроен':relay94?'Turnix · войти':'Turnix · настройка владельца')+'</button>':'')+'<small>Вне карьеры · без потери вещей и изменения рейтинга</small></article></div><p id="status94" role="status">'+escape(msg)+'</p>','В меню')
 const setup=document.getElementById('relaySetup94');if(setup)setup.onclick=e=>{e.stopPropagation();relaySetup94()}
 const note=$('#status94')
 note.style.cssText='background:#071123;padding:.5em 3%;margin:0;text-align:center'
 note.hidden=!msg
 root.querySelector('.ns').before(note)
}
function resetKeys(){held.clear();sticks.clear()}
function stopRound(){
 clearInterval(interval);clearTimeout(videoTimeout);pending.clear();resetKeys();controls.clear();active=false
 if(match17?.net94){match17=null;mode='career';clear()}
 root.classList.remove('fight');video=null
}
function exit(msg){
 session++;clearTimeout(renewTimer);clearTimeout(deadline);waiting=false;stopRound()
 clearTimeout(retryTimer)
 for(const timer of handshakes)clearTimeout(timer)
 handshakes.clear()
 const retryCode=!owner?room:''
 callIn=null;route='';turnEnabled=false
 stream?.getTracks().forEach(t=>t.stop());stream=remote=null
 const old=peer;peer=null;links.clear();old?.destroy()
 room=me='';members=[];owner=false;view=game=null
 if(msg){home(msg);if(retryCode)$('#code94').value=retryCode}
 else{root.hidden=true;root.innerHTML='';show17('title')}
}
function send(c,data){if(c?.open)try{c.send(data)}catch{}}
function publish(){
 const state={type:'state',room,members,opts,view,clubs}
 for(const c of links.values())send(c,state)
 display(state)
}
function display(s){
 view=s.view;members=s.members
 if(!owner){Object.assign(opts,s.opts);s.clubs.slice(0,5).forEach((a,i)=>clubs[i]={name:clean(a.name),logo:num(a.logo,29)})}
 if(view?.live)return field(view)
 stopRound()
 const scroll=root.querySelector('.ns')?.scrollTop||0
 const canLink=room&&!isLAN&&location.protocol==='https:'
 let body=row(room?'Код　'+escape(room):'Тренировка',room?btn('copy','Копировать')+(canLink?btn('copylink','Ссылка'):''):'')
 if(!view){
 const team=opts.kind===2,coop=opts.kind>=3
 const pick=(key,values,labels=values)=>values.map((v,i)=>btn(key+'_'+v,escape(labels[i]),opts[key]===v,!owner)).join('')
 body+='<div class="split"><article><h2>Игроки · '+members.length+' / ' +10+'</h2>'+members.map((m,i)=>row(escape(m.name)+(m.id===me?'　◆':'')+' · '+escape(gear[m.index].name),team?btn('team_'+i,'Пара '+num(m.team,5),false,!owner):'')).join('')+
 (team?'<small>Нажми номер, чтобы сменить пару. В паре максимум двое.</small>'+clubs.map((c,i)=>members.some(m=>m.team===i+1)?row('№ '+(i+1)+'　'+logo(c.logo)+escape(c.name),owner?btn('crest_'+i,'Эмблема')+btn('rename_'+i,'Имя'):''):'').join(''):'')+
 (owner?row('Сетка',btn('start','Собрать состав',true)):'<p>Ведущий выбирает состав.</p>')+'<p id="status94"></p><small>WASD · J удар · пробел рывок · L / U / I навыки. На телефоне — стик и кнопки.</small></article><article>'+
 row('Режим',pick('kind',[0,1,2,3,4],modes))+
 (!coop?row('Серия',pick('bo',[1,3,5],['Bo1','Bo3','Bo5'])):'')+
 row('Сила игроков',pick('power',[10,20,30,40,50,0],['10','20','30','40','50','Из карьеры']))+
 (opts.kind===1||team?row(team?'Команд':'Участников',pick('size',[4,8,16,32,64])):'')+
 (opts.kind===4?row('Цель',pick('theme',[0,1,2],['Культ','Ренегаты','Бюро']))+row('Ранг',pick('level',[1,2,3,4],grade16.slice(1))):'')+
 (!coop?row('Свободные места',pick('source',[0,1,2],['Боты','Профи','Смешать']))+
 (opts.source!==1?row('Ранги',grade16.map((r,i)=>btn('rank_'+i,r,opts.ranks.includes(i),!owner)).join('')):'')+
 (opts.source!==0?row('Европа',btn('all','Все',false,!owner)+btn('none','Снять',false,!owner))+rosterLab.map(i=>btn('pro_'+i,escape(people16[i][1]),opts.pros.includes(i),!owner)).join(''):''):'')+'</article></div>'
 }else{
 body+=row(escape(view.title),owner?btn('lobby','В комнату')+(!view.done?btn('play','Начать бой',true):''):'')
 body+='<h2>'+escape(view.info)+'</h2>'
 if(opts.kind===2)body+=clubs.map((c,i)=>members.some(m=>m.team===i+1)?logo(c.logo)+escape(c.name)+'　':'').join('')
 if(view.teams)body+='<div class="tree">'+view.teams.map((a,i)=>'<article><small>'+escape(a.title)+'</small>'+a.rows.map(r=>'<p class="'+(r.live?'focus':'')+'">'+escape(r.text)+'</p>').join('')+'</article>').join('')+'</div>'
 if(!owner&&!view.done)body+='<p>Следующий бой запускает ведущий.</p>'
 }
 if(view)body+='<p id="status94"></p>'
 page(modes[opts.kind],body)
 if(room&&!isLAN){
  const badge=document.createElement('small')
  badge.id='path94'
  root.querySelector('.nr').appendChild(badge)
  showPath()
 }
 if(!view)root.querySelector('.ns').scrollTop=scroll
}
function status(s){const el=$('#status94');if(el){el.hidden=!s;el.textContent=s}}
function code(){return Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')}
function showPath(){
 const el=$('#path94')
 if(!el)return
 const paths=[...links.values()].map(c=>c.route94).filter(Boolean)
 const relays=paths.filter(p=>p==='через TURN').length
 el.style.cssText='font-size:.8em;color:#8fd8c7'
 el.textContent=paths.length>1?'На связи · '+paths.length+' · через TURN · '+relays:paths.length?'Связь · '+paths[0]:route
}
// Report the selected route. Never display IP addresses, SDP or credentials.
async function selectedPath(c){
 try{
  const stats=await c.peerConnection.getStats()
  const tr=[...stats.values()].find(s=>s.type==='transport'&&s.selectedCandidatePairId)
  const pair=stats.get(tr?.selectedCandidatePairId)||[...stats.values()].find(s=>s.type==='candidate-pair'&&s.nominated&&s.state==='succeeded')
  if(!pair||links.get(c.peer)!==c)return
  const ends=[stats.get(pair.localCandidateId),stats.get(pair.remoteCandidateId)]
  if(ends.some(s=>!s))return
  c.route94=ends.some(s=>s.candidateType==='relay')?'через TURN':'напрямую'
  showPath()
 }catch{} // Stats are optional on older browsers.
}
function drop(id,c){
 if(links.get(id)!==c)return
 links.delete(id);controls.delete(id);c.video94?.close()
 if(!owner)return exit(waiting?noRoute():'Связь с ведущим прервалась. Попробуй войти снова.')
 if(game){returnToRoom();status('Игрок вышел. Собери состав заново.')}
 else{members=members.filter(m=>m.id!==id);publish()}
}
function returnToRoom(){
 game=view=null;members=members.filter(m=>m.id===me||links.has(m.id));stopRound();publish()
}
function incoming(c){
 const id=c.peer,conn=peer
 if(!game)status('Подключается игрок…')
 let joined=false,ended=false
 const timer=setTimeout(()=>{end();c.close()},30000)
 handshakes.add(timer)
 function cancel(){clearTimeout(timer);handshakes.delete(timer)}
 function end(){
  if(ended)return
  ended=true;cancel()
  if(peer!==conn)return
  if(joined)drop(id,c)
  else if(!game)status(noRoute())
 }
 c.on('data',d=>{
 if(!d||!owner||peer!==conn||ended)return
 if(!joined){
 cancel()
 if(d.type!=='join'||game||members.length>=10||links.has(id)||id===me){
 ended=true
 send(c,{type:'reject'});setTimeout(()=>c.close(),500);return
 }
 joined=true;links.set(id,c)
 members.push({id,name:clean(d.name),index:num(d.index,8),avatar:num(d.avatar,cast.length*4-1),strength:num(d.strength,50,20),career:!!d.career,team:Math.floor(members.length/2)+1})
 publish();selectedPath(c);return
 }
 if(links.get(id)!==c)return
 if(d.type==='ready'&&active&&d.round===view.round){pending.delete(id);if(!pending.size)status('')}
 if(d.type==='input'&&active&&d.round===view.round)receive(id,d)
 if(d.type==='video'&&active){
  if(d.bundle&&c.peerConnection?.addTransceiver)offerArena(c)
  else broadcast(c)
 }
 if(d.type==='arenaAnswer')finishArenaOffer(c,d)
 })
 c.on('close',end);c.on('error',end)
}
// One WebRTC transport per guest. The host offers a send-only canvas track
// over the established data channel. Older clients still use PeerJS calls.
async function offerArena(c){
 const pc=c.peerConnection
 if(c.offering94||!pc||pc.signalingState!=='stable')return
 c.offering94=true
 try{
  if(!stream)stream=cv.captureStream(members.length>5?20:30)
  if(!c.arena94)c.arena94=pc.addTransceiver(stream.getVideoTracks()[0],{direction:'sendonly',streams:[stream]})
  const offer=await pc.createOffer()
  await pc.setLocalDescription(offer)
  send(c,{type:'arenaOffer',sdp:offer.sdp})
 }catch{
  c.offering94=false
  if(links.get(c.peer)===c&&active)status('Не удалось передать видео по каналу комнаты.')
 }
}
async function finishArenaOffer(c,d){
 const pc=c.peerConnection
 if(!c.offering94||pc?.signalingState!=='have-local-offer'||typeof d.sdp!=='string'||d.sdp.length>65536)return
 try{await pc.setRemoteDescription({type:'answer',sdp:d.sdp})}
 catch{if(links.get(c.peer)===c&&active)status('Гость не подтвердил видеосоединение.')}
 finally{c.offering94=false}
}
async function answerArena(c,d){
 const pc=c.peerConnection
 if(!pc||pc.signalingState!=='stable'||c.answering94||typeof d.sdp!=='string'||d.sdp.length>65536)return
 c.answering94=true
 try{
  await pc.setRemoteDescription({type:'offer',sdp:d.sdp})
  const answer=await pc.createAnswer()
  await pc.setLocalDescription(answer)
  send(c,{type:'arenaAnswer',sdp:answer.sdp})
 }catch{
  if(links.get(c.peer)===c&&active)status('Не удалось принять видео по каналу комнаты.')
 }finally{c.answering94=false}
}
function broadcast(c){
 if(!stream)stream=cv.captureStream(members.length>5?20:30)
 c.video94?.close()
 c.video94=peer.call(c.peer,stream)
 c.video94?.on('error',()=>status('Ошибка видео. Вернись в комнату.'))
}
/*! jose 6.3.1
The MIT License (MIT)

Copyright (c) 2018 Filip Skokan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
var jose94=(()=>{var ye=Object.defineProperty;var Ht=Object.getOwnPropertyDescriptor;var Lt=Object.getOwnPropertyNames;var Bt=Object.prototype.hasOwnProperty;var Ze=e=>{throw TypeError(e)};var Nt=(e,t,r)=>t in e?ye(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r;var Mt=(e,t)=>{for(var r in t)ye(e,r,{get:t[r],enumerable:!0})},$t=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Lt(t))!Bt.call(e,o)&&o!==r&&ye(e,o,{get:()=>t[o],enumerable:!(n=Ht(t,o))||n.enumerable});return e};var jt=e=>$t(ye({},"__esModule",{value:!0}),e);var K=(e,t,r)=>Nt(e,typeof t!="symbol"?t+"":t,r),Ye=(e,t,r)=>t.has(e)||Ze("Cannot "+r);var k=(e,t,r)=>(Ye(e,t,"read from private field"),r?r.call(e):t.get(e)),Qe=(e,t,r)=>t.has(e)?Ze("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,r),et=(e,t,r,n)=>(Ye(e,t,"write to private field"),n?n.call(e,r):t.set(e,r),r);var lr={};Mt(lr,{CompactEncrypt:()=>se,compactDecrypt:()=>je,exportJWK:()=>Fe,generateKeyPair:()=>qe,importJWK:()=>Xe});var Te=new TextEncoder,me=new TextDecoder,tt=new TextDecoder("utf-8",{fatal:!0}),ue=2**32;function O(...e){let t=e.reduce((o,{length:a})=>o+a,0),r=new Uint8Array(t),n=0;for(let o of e)r.set(o,n),n+=o.length;return r}function Oe(e,t,r){if(t<0||t>=ue)throw new RangeError(`value must be >= 0 and <= ${ue-1}. Received ${t}`);e.set([t>>>24,t>>>16,t>>>8,t&255],r)}function xe(e){let t=Math.floor(e/ue),r=e%ue,n=new Uint8Array(8);return Oe(n,t,0),Oe(n,r,4),n}function fe(e){let t=new Uint8Array(4);return Oe(t,e),t}var zt=/[^\x00-\x7f]/;function j(e){if(typeof e=="string"&&e.length>=128){if(zt.test(e))throw new TypeError("non-ASCII string encountered in encode()");return Te.encode(e)}let t=new Uint8Array(e.length);for(let r=0;r<e.length;r++){let n=e.charCodeAt(r);if(n>127)throw new TypeError("non-ASCII string encountered in encode()");t[r]=n}return t}function rt(e,t=!1){if(Uint8Array.prototype.toBase64)return e.toBase64({alphabet:t?"base64url":"base64",omitPadding:t});let r=32768,n=[];for(let a=0;a<e.length;a+=r)n.push(String.fromCharCode.apply(null,e.subarray(a,a+r)));let o=btoa(n.join(""));return t?o.replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_"):o}function nt(e,t=!1){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(e,{alphabet:t?"base64url":"base64"});if(t){if(e.includes("+")||e.includes("/"))throw new TypeError("Invalid base64url");e=e.replace(/-/g,"+").replace(/_/g,"/")}let r=atob(e),n=new Uint8Array(r.length);for(let o=0;o<r.length;o++)n[o]=r.charCodeAt(o);return n}async function ot(e,t){return new Uint8Array(await crypto.subtle.digest(e,t))}var N=class extends Error{constructor(r,n){super(r,n);K(this,"code","ERR_JOSE_GENERIC");this.name=this.constructor.name,Error.captureStackTrace?.(this,this.constructor)}};K(N,"code","ERR_JOSE_GENERIC");var Z=class extends N{constructor(){super(...arguments);K(this,"code","ERR_JOSE_ALG_NOT_ALLOWED")}};K(Z,"code","ERR_JOSE_ALG_NOT_ALLOWED");var m=class extends N{constructor(){super(...arguments);K(this,"code","ERR_JOSE_NOT_SUPPORTED")}};K(m,"code","ERR_JOSE_NOT_SUPPORTED");var Y=class extends N{constructor(r="decryption operation failed",n){super(r,n);K(this,"code","ERR_JWE_DECRYPTION_FAILED")}};K(Y,"code","ERR_JWE_DECRYPTION_FAILED");var c=class extends N{constructor(){super(...arguments);K(this,"code","ERR_JWE_INVALID")}};K(c,"code","ERR_JWE_INVALID");var it,at,ke=class extends(at=N,it=Symbol.asyncIterator,at){constructor(r="multiple matching keys found in the JSON Web Key Set",n){super(r,n);K(this,it,async function*(){});K(this,"code","ERR_JWKS_MULTIPLE_MATCHING_KEYS")}};K(ke,"code","ERR_JWKS_MULTIPLE_MATCHING_KEYS");var Gt="The input to be decoded is not correctly encoded.";function z(e){try{return nt(typeof e=="string"?e:me.decode(e),!0)}catch(t){throw new TypeError(Gt,{cause:t})}}function E(e){return rt(typeof e=="string"?Te.encode(e):e,!0)}function U(e,t){if(!(e instanceof Uint8Array))throw new TypeError(`${t} must be an instance of Uint8Array`)}function T(e){if(typeof e!="object"||e===null||Object.prototype.toString.call(e)!=="[object Object]")return!1;let t=Object.getPrototypeOf(e);return t===null||Object.getPrototypeOf(t)===null}function le(...e){let t=new Set;for(let r of e)if(r)for(let n of Object.keys(r)){if(t.has(n))return!1;t.add(n)}return!0}function oe(e,t){if(e!==void 0)throw new TypeError(`${t} can only be called once`)}function x(e,t,r){try{return z(e)}catch(n){throw new r(`Failed to base64url decode the ${t}`,{cause:n})}}function ct(e,t,r){try{return j(e)}catch(n){throw new r(`The ${t} is not a valid base64url string`,{cause:n})}}function st(e,t,r){let n;try{n=JSON.parse(tt.decode(z(e)))}catch(o){throw new t(r,{cause:o})}if(!T(n))throw new t(r);return n}var he={__proto__:null};function Ue(e,t){if(t!==void 0&&(!Array.isArray(t)||t.some(r=>typeof r!="string")))throw new TypeError(`"${e}" option must be an array of strings`);return t===void 0?void 0:new Set(t)}function pt(e,t){let{crit:r}=t??{};if(Array.isArray(r)&&new Set(r).size!==r.length)throw new e('"crit" (Critical) Header Parameter MUST NOT contain duplicate values')}function we(e,t,r,n,o){if(o.crit!==void 0&&n?.crit===void 0)throw new e('"crit" (Critical) Header Parameter MUST be integrity protected');if(!n||n.crit===void 0)return[];if(!Array.isArray(n.crit)||n.crit.length===0||n.crit.some(i=>typeof i!="string"||i.length===0))throw new e('"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present');let a=r===void 0?t:{__proto__:null,...r,...t};for(let i of n.crit){if(!(i in a))throw new m(`Extension Header Parameter "${i}" is not recognized`);if(!Object.hasOwn(o,i)||o[i]===void 0)throw new e(`Extension Header Parameter "${i}" is missing`);if(a[i]&&(!Object.hasOwn(n,i)||n[i]===void 0))throw new e(`Extension Header Parameter "${i}" MUST be integrity protected`)}return n.crit}function ge(e,t){let r,n;try{r=JSON.stringify(t),n=JSON.parse(r)}catch(o){throw new e("JOSE Header is not valid JSON",{cause:o})}if(!T(n))throw new e("JOSE Header is not a JSON object");return[n,r]}var Vt=e=>e[Symbol.toStringTag],Ft=(e,t,r)=>{let{alg:n}=e;if(t.use!==void 0){let o=r==="sign"||r==="verify"?"sig":"enc";if(t.use!==o)throw new TypeError(`Invalid key for this operation, its "use" must be "${o}" when present`)}if(t.kty==="AKP"&&t.alg===void 0)throw new TypeError('missing "alg" (Algorithm) Parameter value');if(t.alg!==void 0&&t.alg!==n)throw new TypeError(`Invalid key for this operation, its "alg" must be "${n}" when present`);if(Array.isArray(t.key_ops)){let o=r==="encrypt"||r==="decrypt"?e.ops?.[r==="encrypt"?0:1]:r;if(o&&!t.key_ops.includes(o))throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${o}" when present`)}};async function G(e,t,r){let{alg:n,secret:o}=e,a=r==="decrypt"||r==="sign";if(o&&t instanceof Uint8Array)return t;let i,p;if(T(t)){if(i=Ne(t),typeof i.kty!="string")throw dt(n,t,o);if(!(o?i.kty==="oct"&&typeof i.k=="string":i.kty!=="oct"&&(a?i.kty==="AKP"&&typeof i.priv=="string"||typeof i.d=="string":i.d===void 0&&i.priv===void 0)))throw new TypeError(o?'JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present':`JSON Web Key for this operation must be a ${a?"private":"public"} JWK`);if(Ft(e,i,r),i.kty==="oct")return z(i.k);if(!Object.isFrozen(t)){let{key_ops:d}=t;Array.isArray(d)&&Object.freeze(d),Object.freeze(t)}}else{if(!qt(t))throw dt(n,t,o);let d=o?"secret":a?"private":"public";if(t.type!==d&&(o||["secret","public","private"].includes(t.type)))throw new TypeError(`${Vt(t)} instances must be of type "${d}" for the ${n} algorithm`);if(M(t))return t;if(p=t,p.type==="secret")return p.export()}De||=new WeakMap;let y=t,s=De.get(y);if(s?.[n])return s[n];if(s||De.set(y,s={}),p&&typeof p.toCryptoKey=="function"){let d=p.type==="public",f=Xt[p.asymmetricKeyDetails?.namedCurve],u=e.resolve?.({crv:f,asymmetricKeyType:p.asymmetricKeyType})??e.subtle;return s[n]=p.toCryptoKey(u,d,e.usages[d?0:1])}return i??=p.export({format:"jwk"}),i.alg=n,s[n]=await ee(e,i)}var De,Xt={__proto__:null,prime256v1:"P-256",secp384r1:"P-384",secp521r1:"P-521"};function Ae(e){if(!M(e))throw new Error("CryptoKey instance expected")}var M=e=>{if(e?.[Symbol.toStringTag]==="CryptoKey")return!0;try{return e instanceof CryptoKey}catch{return!1}},He=e=>e?.[Symbol.toStringTag]==="KeyObject",qt=e=>M(e)||He(e);function yt(e,t,...r){if(r.length>2){let n=r.pop();e+=`one of type ${r.join(", ")}, or ${n}.`}else r.length===2?e+=`one of type ${r[0]} or ${r[1]}.`:e+=`of type ${r[0]}.`;return t==null?e+=` Received ${t}`:typeof t=="function"&&t.name?e+=` Received function ${t.name}`:typeof t=="object"&&t!=null&&t.constructor?.name&&(e+=` Received an instance of ${t.constructor.name}`),e}var Q=(e,...t)=>yt("Key must be ",e,...t);function dt(e,t,r){let n=["CryptoKey","KeyObject","JSON Web Key"];return r&&n.push("Uint8Array"),new TypeError(yt(`Key for the ${e} algorithm must be `,t,...n))}var Ee=(e,t="algorithm.name")=>new TypeError(`CryptoKey does not support this operation, its ${t} must be ${e}`);function Le(e,t){if(t&&!e.usages.includes(t))throw new TypeError(`CryptoKey does not support this operation, its usages must include ${t}.`)}function ut(e,t){let{modulusLength:r}=t.algorithm;if(typeof r!="number"||r<2048)throw new TypeError(`${e} requires key modulusLength to be 2048 bits or larger`)}function Be(e,t,r){let n=e.algorithm;if(n.name!==t.name)throw Ee(t.name);if(t.hash&&n.hash?.name!==t.hash)throw Ee(t.hash,"algorithm.hash");if(t.namedCurve&&n.namedCurve!==t.namedCurve)throw Ee(t.namedCurve,"algorithm.namedCurve");if(t.length!==void 0&&n.length!==t.length)throw Ee(t.length,"algorithm.length");Le(e,r)}function Zt(e){return{__proto__:null,...e}}function Ne(e){let t=Zt(e);if(t.ext!==void 0&&typeof t.ext!="boolean")throw new TypeError('"ext" (Extractable) Parameter must be a boolean');if(t.key_ops!==void 0){let r=t.key_ops,n=Array.isArray(r)?[...r]:void 0;if(!n||n.some(o=>typeof o!="string")||new Set(n).size!==n.length)throw new TypeError('"key_ops" (Key Operations) Parameter must be an array of unique strings');t.key_ops=n}return t}function be(e){if(e!==void 0&&typeof e!="boolean")throw new TypeError('"extractable" option must be a boolean');return e}async function ee(e,t,r){if(!e.kty.includes(t.kty))throw new m('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');let n=e.resolve?.({kty:t.kty,crv:t.crv})??e.subtle,o=!!(t.d||t.priv),a={...t,ext:r??t.ext};return a.kty!=="AKP"&&delete a.alg,delete a.use,crypto.subtle.importKey("jwk",a,n,a.ext??!o,t.key_ops??e.usages[o?1:0])}async function V(e,t,r,n=!1){return e instanceof Uint8Array&&(e=await crypto.subtle.importKey("raw",e,t,n,[r])),Be(e,t,r),e}var ie=e=>crypto.getRandomValues(new Uint8Array(e.cekBits>>3));function ve(e,t){let r=e.byteLength<<3;if(r!==t)throw new c(`Invalid Content Encryption Key length. Expected ${t} bits, got ${r} bits`)}var Yt=e=>crypto.getRandomValues(new Uint8Array(e.ivBits>>3));function mt(e,t){if(t.length<<3!==e.ivBits)throw new c("Invalid Initialization Vector length")}async function ft(e,t,r){if(!(t instanceof Uint8Array))throw new TypeError(Q(t,"Uint8Array"));let n=e.cekBits>>1,o=await crypto.subtle.importKey("raw",t.subarray(n>>3),"AES-CBC",!1,[r]),a=await crypto.subtle.importKey("raw",t.subarray(0,n>>3),{hash:`SHA-${n<<1}`,name:"HMAC"},!1,["sign"]);return[o,a,n]}async function lt(e,t,r){return new Uint8Array((await crypto.subtle.sign("HMAC",e,t)).slice(0,r>>3))}async function Qt(e,t,r,n,o){let[a,i,p]=await ft(e,r,"encrypt"),y=new Uint8Array(await crypto.subtle.encrypt({iv:n,name:"AES-CBC"},a,t)),s=xe(o.length*8),d=O(o,n,y,s),f=await lt(i,d,p);return{ciphertext:y,tag:f,iv:n}}async function er(e,t){let r={name:"HMAC",hash:"SHA-256"},n=await crypto.subtle.generateKey(r,!1,["sign","verify"]),o=await crypto.subtle.sign(r,n,e);return crypto.subtle.verify(r,n,o,t)}async function tr(e,t,r,n,o,a){let[i,p,y]=await ft(e,t,"decrypt"),s=xe(a.length*8),d=O(a,n,r,s),f=await lt(p,d,y);try{if(await er(o,f))return new Uint8Array(await crypto.subtle.decrypt({iv:n,name:"AES-CBC"},i,r))}catch{}throw new Y}async function Ke(e,t,r,n,o){if(!M(r)&&!(r instanceof Uint8Array))throw new TypeError(Q(r,"CryptoKey","KeyObject","Uint8Array","JSON Web Key"));if(n?mt(e,n):n=Yt(e),r instanceof Uint8Array&&ve(r,e.cekBits),e.cbc)return Qt(e,t,r,n,o);let a=await V(r,e.subtle,"encrypt"),i=new Uint8Array(await crypto.subtle.encrypt({additionalData:o,iv:n,name:"AES-GCM",tagLength:128},a,t));return{ciphertext:i.subarray(0,-16),tag:i.subarray(-16),iv:n}}async function Se(e,t,r,n,o,a){if(!M(t)&&!(t instanceof Uint8Array))throw new TypeError(Q(t,"CryptoKey","KeyObject","Uint8Array","JSON Web Key"));if(!n)throw new c("JWE Initialization Vector missing");if(!o)throw new c("JWE Authentication Tag missing");if(!e.cbc&&o.length!==16)throw new c("Invalid Authentication Tag length");if(mt(e,n),t instanceof Uint8Array&&ve(t,e.cekBits),e.cbc)return tr(e,t,r,n,o,a);let i=await V(t,e.subtle,"decrypt");try{return new Uint8Array(await crypto.subtle.decrypt({additionalData:a,iv:n,name:"AES-GCM",tagLength:128},i,O(r,o)))}catch{throw new Y}}function ae(e){let t={__proto__:null};for(let r in e)t[r]={...e[r],alg:r};return t}var rr=[["encrypt","wrapKey"],["decrypt","unwrapKey"]],nr=[[],["deriveBits"]],Je=[[],[]];function Ce(e){return{kty:["RSA"],mode:"key-encryption",subtle:{name:"RSA-OAEP",hash:`SHA-${e}`},usages:rr,ops:["wrapKey","unwrapKey"]}}function Pe(e){return{kty:["EC","OKP"],rawKeyFormats:["raw"],mode:e,subtle:{name:"ECDH"},resolve:({kty:t,crv:r,asymmetricKeyType:n})=>{if(r==="X25519"||n==="x25519")return{name:"X25519"};if(t==="OKP")throw new m('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');return{name:"ECDH",namedCurve:r}},usages:nr,ops:[void 0,"deriveBits"]}}function te(e,t=!1){return{kty:["oct"],mode:"key-wrapping",secret:!0,subtle:{name:t?"AES-GCM":"AES-KW",length:e},usages:Je,ops:t?["encrypt","decrypt"]:["wrapKey","unwrapKey"]}}function Me(){return{kty:["oct"],mode:"key-wrapping",secret:!0,subtle:{name:"PBKDF2"},usages:Je,ops:["deriveBits","deriveBits"]}}var F=ae({dir:{kty:["oct"],mode:"direct-encryption",secret:!0,subtle:{name:"AES-GCM"},usages:Je,ops:["encrypt","decrypt"]},"RSA-OAEP":Ce(1),"RSA-OAEP-256":Ce(256),"RSA-OAEP-384":Ce(384),"RSA-OAEP-512":Ce(512),"ECDH-ES":Pe("direct-key-agreement"),"ECDH-ES+A128KW":Pe("key-agreement-with-key-wrapping"),"ECDH-ES+A192KW":Pe("key-agreement-with-key-wrapping"),"ECDH-ES+A256KW":Pe("key-agreement-with-key-wrapping"),A128KW:te(128),A192KW:te(192),A256KW:te(256),A128GCMKW:te(128,!0),A192GCMKW:te(192,!0),A256GCMKW:te(256,!0),"PBES2-HS256+A128KW":Me(),"PBES2-HS384+A192KW":Me(),"PBES2-HS512+A256KW":Me()}),or=["encrypt","decrypt"];function re(e,t=!1){return{kty:["oct"],secret:!0,subtle:{name:t?"AES-CBC":"AES-GCM",length:e},usages:Je,ops:or,cekBits:e,ivBits:t?128:96,cbc:t}}var ir=ae({A128GCM:re(128),A192GCM:re(192),A256GCM:re(256),"A128CBC-HS256":re(256,!0),"A192CBC-HS384":re(384,!0),"A256CBC-HS512":re(512,!0)});function ht(e,t){throw new m(`Invalid or unsupported "${e}" (JWE ${t}) header value`)}function B(e){return(typeof e=="string"?F[e]:void 0)??ht("alg","Algorithm")}function X(e){return e.mode==="key-wrapping"||e.mode==="key-encryption"||e.mode==="key-agreement-with-key-wrapping"}function q(e){return(typeof e=="string"?ir[e]:void 0)??ht("enc","Encryption Algorithm")}function wt(e,t){if(e.algorithm.name!=="ECDH"&&e.algorithm.name!=="X25519")throw new TypeError("CryptoKey does not support this operation, its algorithm.name must be ECDH or X25519");Le(e,t)}async function ar(e,t,r){let n=await V(t,B(e).subtle,"wrapKey",!0),o=await crypto.subtle.importKey("raw",r,{hash:"SHA-256",name:"HMAC"},!0,["sign"]);return new Uint8Array(await crypto.subtle.wrapKey("raw",o,n,"AES-KW"))}async function cr(e,t,r){let n=await V(t,B(e).subtle,"unwrapKey",!0),o=await crypto.subtle.unwrapKey("raw",r,n,"AES-KW",{hash:"SHA-256",name:"HMAC"},!0,["sign"]);return new Uint8Array(await crypto.subtle.exportKey("raw",o))}function Et(e,t,r){Be(t,B(e).subtle,r),ut(e,t)}async function At(e,t,r,n){if(!(e instanceof Uint8Array)||e.length<8)throw new c("PBES2 Salt Input must be 8 or more octets");if(!Number.isSafeInteger(r)||Math.sign(r)!==1)throw new c("PBES2 Count Input must be a positive integer");let o=O(j(t),Uint8Array.of(0),e),a=parseInt(t.slice(13,16),10),i={hash:`SHA-${t.slice(8,11)}`,iterations:r,name:"PBKDF2",salt:o},p=await V(n,B(t).subtle,"deriveBits");return new Uint8Array(await crypto.subtle.deriveBits(i,p,a))}function $e(e){return O(fe(e.length),e)}async function sr(e,t,r){let n=t>>3,o=32,a=Math.ceil(n/o),i=new Uint8Array(a*o);for(let p=1;p<=a;p++){let y=await ot("SHA-256",O(fe(p),e,r));i.set(y,(p-1)*o)}return i.slice(0,n)}async function bt(e,t,r,n,o=new Uint8Array,a=new Uint8Array){wt(e),wt(t,"deriveBits");let i=O($e(j(r)),$e(o),$e(a),fe(n)),p=new Uint8Array(await crypto.subtle.deriveBits({name:e.algorithm.name,public:e},t,e.algorithm.name==="X25519"?256:Math.ceil(parseInt(e.algorithm.namedCurve.slice(-3),10)/8)<<3));return sr(p,n,i)}function vt(e){Ae(e);let t=e.algorithm.namedCurve;if(t!=="P-256"&&t!=="P-384"&&t!=="P-521"&&e.algorithm.name!=="X25519")throw new m("ECDH with the provided key is not allowed or not supported by your javascript runtime")}function _e(e,t){let r=e[t];if(r!==void 0){if(typeof r!="string")throw new c(`JOSE Header "${t}" (Agreement Party${t==="apu"?"U":"V"}Info) invalid`);return x(r,t,c)}}function Kt(e,t){if(!(e===void 0||t===void 0||e.byteLength!==t.byteLength)){for(let r=0;r<e.byteLength;r++)if(e[r]!==t[r])return;throw new c('JOSE Header "apu" and "apv" values must be distinct')}}function pr(e){if(e===void 0)throw new c("JWE Encrypted Key missing")}function gt(e){if(e!==void 0)throw new c("Encountered unexpected JWE Encrypted Key")}function St(e){if(e!==void 0&&e!==1/0&&(!Number.isSafeInteger(e)||e<1))throw new TypeError("maxPBES2Count must be a positive safe integer or Infinity")}async function Ct(e,t,r,n,o,a){let{alg:i}=e,p=e.mode;if(p==="direct-encryption")return gt(n),r;let y=p==="direct-key-agreement";switch(y?gt(n):pr(n),e.subtle.name){case"ECDH":{let{epk:s}=o;if(!T(s)||["d","k","p","q","dp","dq","qi","oth","priv"].some(h=>Object.hasOwn(s,h)))throw new c('JOSE Header "epk" (Ephemeral Public Key) missing or invalid');vt(r);let d=await ee(e,s),f=_e(o,"apu"),u=_e(o,"apv");Kt(f,u);let l=await bt(d,r,y?t.alg:i,y?t.cekBits:parseInt(i.slice(-5,-2),10),f,u);if(y)return l;r=l;break}case"RSA-OAEP":return Ae(r),Et(i,r,"decrypt"),new Uint8Array(await crypto.subtle.decrypt("RSA-OAEP",r,n));case"PBKDF2":{if(typeof o.p2c!="number")throw new c('JOSE Header "p2c" (PBES2 Count) missing or invalid');let s=a??1e4;if(o.p2c>s)throw new c('JOSE Header "p2c" (PBES2 Count) out is of acceptable bounds');if(typeof o.p2s!="string")throw new c('JOSE Header "p2s" (PBES2 Salt) missing or invalid');let d=x(o.p2s,"p2s",c);r=await At(d,i,o.p2c,r);break}case"AES-GCM":{if(typeof o.iv!="string")throw new c('JOSE Header "iv" (Initialization Vector) missing or invalid');if(typeof o.tag!="string")throw new c('JOSE Header "tag" (Authentication Tag) missing or invalid');let s=x(o.iv,"iv",c),d=x(o.tag,"tag",c);if(s.byteLength!==12)throw new c("Invalid Initialization Vector length");if(d.byteLength!==16)throw new c("Invalid Authentication Tag length");return Se(q(i.slice(0,-2)),r,n,s,d,new Uint8Array)}}return cr(i.slice(-6),r,n)}async function Pt(e,t,r,n,o,a={}){let{alg:i,mode:p}=e,y=X(e);if(o!==void 0&&!y)throw new TypeError(`setContentEncryptionKey cannot be called with JWE "alg" (Algorithm) Header ${i}`);let s=await G(p==="direct-encryption"?t:e,r,"encrypt");if(p==="direct-encryption")return[s,void 0,void 0];let d=y?o??ie(t):void 0;d&&ve(d,t.cekBits);let f,u;switch(e.subtle.name){case"ECDH":{vt(s);let{apu:l,apv:h}=a;l!==void 0&&U(l,'"apu"'),h!==void 0&&U(h,'"apv"');let S=l??_e(n,"apu"),W=h??_e(n,"apv");Kt(S,W);let C;a.epk!==void 0?C=await G(e,a.epk,"decrypt"):C=(await crypto.subtle.generateKey(s.algorithm,!0,["deriveBits"])).privateKey;let J=crypto.subtle,w=C;if(!w.extractable){if(typeof J.getPublicKey!="function")throw new TypeError('CryptoKey for "epk" must be extractable');w=await J.getPublicKey(C,[])}let{x:_,y:I,crv:D,kty:H}=await J.exportKey("jwk",w),g=p==="direct-key-agreement",L=await bt(s,C,g?t.alg:i,g?t.cekBits:parseInt(i.slice(-5,-2),10),S,W),A={x:_,crv:D,kty:H};if(H==="EC"&&(A.y=I),u={epk:A},l!==void 0&&(u.apu=E(l)),h!==void 0&&(u.apv=E(h)),g)return[L,void 0,u];s=L;break}case"RSA-OAEP":{Ae(s),Et(i,s,"encrypt"),f=new Uint8Array(await crypto.subtle.encrypt("RSA-OAEP",s,d));break}case"PBKDF2":{let{p2c:l=2048,p2s:h=crypto.getRandomValues(new Uint8Array(16))}=a;s=await At(h,i,l,s),u={p2c:l,p2s:E(h)};break}case"AES-GCM":{let l=a.iv===void 0?crypto.getRandomValues(new Uint8Array(12)):a.iv;if(!(l instanceof Uint8Array))throw new TypeError('"iv" must be an instance of Uint8Array');let h=await Ke(q(i.slice(0,-2)),d,s,l,new Uint8Array);f=h.ciphertext,u={iv:E(h.iv),tag:E(h.tag)}}}if(f??=await ar(i.slice(-6),s,d),!(f instanceof Uint8Array)||!f.byteLength)throw new TypeError("JWE key management algorithm did not produce an Encrypted Key");return[d,f,u]}function Ie(e,t){if(e.zip!==void 0&&e.zip!=="DEF")throw new m('Unsupported JWE "zip" (Compression Algorithm) Header Parameter value.');if(e.zip!==void 0&&!t?.zip)throw new c('JWE "zip" (Compression Algorithm) Header Parameter MUST be in a protected header.')}function Jt(e){if(typeof globalThis[e]>"u")throw new m(`JWE "zip" (Compression Algorithm) Header Parameter requires the ${e} API.`)}async function _t(e,t,r=1/0){let n=e.writable.getWriter();n.write(t).catch(()=>{}),n.close().catch(()=>{});let o=[],a=0,i=e.readable.getReader();for(;;){let{value:p,done:y}=await i.read();if(y)break;if(o.push(p),a+=p.byteLength,r!==1/0&&a>r)throw await i.cancel().catch(()=>{}),new c("Decompressed plaintext exceeded the configured limit")}return O(...o)}async function It(e){return Jt("CompressionStream"),_t(new CompressionStream("deflate-raw"),e)}async function Wt(e,t){return Jt("DecompressionStream"),_t(new DecompressionStream("deflate-raw"),e,t)}function dr(e){let{protected:t,ciphertext:r,iv:n,tag:o,aad:a}=e,i;return t!==void 0&&(i=st(t,c,"JWE Protected Header is invalid")),[i,x(r,"ciphertext",c),n!==void 0?x(n,"iv",c):void 0,o!==void 0?x(o,"tag",c):void 0,ct((t??"")+(a!==void 0?`.${a}`:""),"aad",c)]}function Rt(e){let t=e&&Ue("keyManagementAlgorithms",e.keyManagementAlgorithms),r=e&&Ue("contentEncryptionAlgorithms",e.contentEncryptionAlgorithms),{crit:n,maxPBES2Count:o,maxDecompressedLength:a}=e??{};St(o);let i=a??25e4;if(i!==0&&i!==1/0&&(!Number.isSafeInteger(i)||i<1))throw new TypeError("maxDecompressedLength must be 0, a positive safe integer, or Infinity");return[t,r,n,o,a]}async function yr(e,t,r,n=dr(e)){let[o,a,i,p,y]=n,{header:s,unprotected:d,aad:f}=e,u;if(s!==void 0||d!==void 0){if(!le(o,s,d))throw new c("JWE Protected, JWE Unprotected Header, and JWE Per-Recipient Unprotected Header Parameter names must be disjoint");u={...o,...s,...d}}else u=o??{};let[l,h,S,W,C]=t,{encrypted_key:J}=e;we(c,he,S,o,u),Ie(u,o);let{alg:w,enc:_}=u;if(typeof w!="string"||!w)throw new c("missing JWE Algorithm (alg) in JWE Header");let I=F[w];if(J===""&&(!I||!X(I)))throw new c("JWE Encrypted Key incorrect type");let D=I?.mode==="integrated-encryption";if(!D&&(typeof _!="string"||!_))throw new c("missing JWE Encryption Algorithm (enc) in JWE Header");if(l&&!l.has(w)||!l&&w.startsWith("PBES2"))throw new Z('"alg" (Algorithm) Header Parameter value not allowed');let H;if(D){if(_!==void 0)throw new c('JWE "enc" (Encryption Algorithm) Header Parameter must not be present for integrated encryption');if(i?.byteLength)throw new c("JWE Initialization Vector must be empty for integrated encryption");if(p?.byteLength)throw new c("JWE Authentication Tag must be empty for integrated encryption")}else{if(h&&!h.has(_))throw new Z('"enc" (Encryption Algorithm) Header Parameter value not allowed');H=q(_)}let g;if(J!==void 0)try{g=x(J,"encrypted_key",c)}catch(v){if(!I||!X(I))throw v;g=new Uint8Array}let L=!1;typeof r=="function"&&(r=await r(structuredClone(o),structuredClone(e)),L=!0);let A=I??B(w);X(A)&&g===void 0&&(g=new Uint8Array);let $=await G(A.mode==="direct-encryption"?H:A,r,"decrypt"),b;if(A.mode==="integrated-encryption")b=await A.decrypt($,g,a,y,o,u);else{let v=H,R;try{R=await Ct(A,v,$,g,u,W),X(A)&&R instanceof Uint8Array&&R.byteLength<<3!==v.cekBits&&(R=ie(v))}catch(de){if(de instanceof TypeError||de instanceof c||de instanceof m)throw de;R=ie(v)}b=await Se(v,R,a,i,p,y)}if(u.zip==="DEF"){let v=C??25e4;if(v===0)throw new m('JWE "zip" (Compression Algorithm) Header Parameter is not supported.');b=await Wt(b,v).catch(R=>{throw R instanceof c||R instanceof m?R:new c("Failed to decompress plaintext",{cause:R})})}return{plaintext:b,...o&&{protectedHeader:o},...f!==void 0&&{additionalAuthenticatedData:x(f,"aad",c)},...d&&{sharedUnprotectedHeader:d},...s&&{unprotectedHeader:s},...L&&{key:$}}}async function Ot(e,t,r){if(e instanceof Uint8Array&&(e=me.decode(e)),typeof e!="string")throw new c("Compact JWE must be a string or Uint8Array");let{0:n,1:o,2:a,3:i,4:p,length:y}=e.split(".");if(y!==5)throw new c("Invalid Compact JWE");return yr({ciphertext:i,iv:a||void 0,protected:n,tag:p||void 0,encrypted_key:o||void 0},t,r)}async function je(e,t,r){return Ot(e,Rt(r),t)}function Tt(e,t,r){if(!le(e,t,r))throw new c("JWE Protected, JWE Shared Unprotected and JWE Per-Recipient Header Parameter names must be disjoint")}function ur(e,t,r=!1){if(!e[1]&&!e[2]&&!e[3])throw new c("either setProtectedHeader, setUnprotectedHeader, or sharedUnprotectedHeader must be called before #encrypt()");t!==void 0&&(e[8]=t?.crit);let[,n,o,a,i,p,y,s,d]=e;if(i!==void 0&&U(i,"JWE Additional Authenticated Data"),p!==void 0&&U(p,"JWE Content Encryption Key"),y!==void 0&&U(y,"JWE Initialization Vector"),!r&&n!==void 0&&(n=ge(c,n)[0],e[1]=n),o!==void 0&&(o=ge(c,o)[0],e[2]=o),!r&&a!==void 0&&(a=ge(c,a)[0],e[3]=a),s!==void 0&&!T(s))throw new TypeError("JWE Key Management Parameters must be an object");Tt(n,o,a);let f={...n,...o,...a};pt(c,n),we(c,he,d,n,f),Ie(f,n);let{alg:u,enc:l}=f;if(typeof u!="string"||!u)throw new c('JWE "alg" (Algorithm) Header Parameter missing or invalid');let h=F[u];if(h?.mode==="integrated-encryption"){if(l!==void 0)throw new c('JWE "enc" (Encryption Algorithm) Header Parameter must not be present for integrated encryption');if(p!==void 0)throw new TypeError(`setContentEncryptionKey cannot be called with JWE "alg" (Algorithm) Header ${u}`);if(y!==void 0)throw new TypeError(`setInitializationVector cannot be called with JWE "alg" (Algorithm) Header ${u}`);return[f,void 0,h]}if(typeof l!="string"||!l)throw new c('JWE "enc" (Encryption Algorithm) Header Parameter missing or invalid');return[f,q(l),h]}async function mr(e,t,r){let[n,o,a]=t,[i,p,y,s,d,f,u,l,,h]=e,S=p,W=y,C=a??B(n.alg),J,w,_;C.mode==="integrated-encryption"?_=await G(C,r,"encrypt"):[_,J,w]=await Pt(C,o,r,n,f,l),w&&(h?W=W?{...W,...w}:w:S=S?{...S,...w}:w,Tt(S,W,s));let I=S?E(JSON.stringify(S)):"",D=d?.byteLength?E(d):void 0,H=j(D?`${I}.${D}`:I),g=i;n.zip==="DEF"&&(g=await It(g).catch(v=>{throw v instanceof m?v:new c("Failed to compress plaintext",{cause:v})}));let L,A,$;C.mode==="integrated-encryption"?[J,L]=await C.encrypt(_,g,H,S,n,l):{ciphertext:L,tag:A,iv:$}=await Ke(o,g,_,u,H);let b={ciphertext:E(L)};return $&&(b.iv=E($)),A&&(b.tag=E(A)),J?.byteLength&&(b.encrypted_key=E(J)),D&&(b.aad=D),S&&(b.protected=I),s&&(b.unprotected=s),W&&(b.header=W),b}async function xt(e,t,r){return mr(e,ur(e,r),t)}function kt(e){return[e.protected,e.encrypted_key,e.iv,e.ciphertext,e.tag].join(".")}var ce=[["verify"],["sign"]];function ze(e){let t={name:"HMAC",hash:`SHA-${e}`};return{kty:["oct"],secret:!0,subtle:t,signing:t,usages:ce}}function ne(e,t){let r={name:t?"RSA-PSS":"RSASSA-PKCS1-v1_5",hash:`SHA-${e}`};return{kty:["RSA"],subtle:r,signing:t?{...r,saltLength:t}:r,usages:ce,minRsaBits:2048}}function Ge(e,t){return{kty:["EC"],crv:e,rawKeyFormats:["raw"],subtle:{name:"ECDSA",namedCurve:e},signing:{name:"ECDSA",hash:`SHA-${t}`},usages:ce}}function Ut(){let e={name:"Ed25519"};return{kty:["OKP"],crv:"Ed25519",rawKeyFormats:["raw"],subtle:e,signing:e,usages:ce}}function Ve(e){let t={name:`ML-DSA-${e}`};return{kty:["AKP"],rawKeyFormats:["raw-public","raw-seed"],subtle:t,signing:t,usages:ce}}var Dt=ae({HS256:ze(256),HS384:ze(384),HS512:ze(512),RS256:ne(256),RS384:ne(384),RS512:ne(512),PS256:ne(256,32),PS384:ne(384,48),PS512:ne(512,64),ES256:Ge("P-256",256),ES384:Ge("P-384",384),ES512:Ge("P-521",512),EdDSA:Ut(),Ed25519:Ut(),"ML-DSA-44":Ve(44),"ML-DSA-65":Ve(65),"ML-DSA-87":Ve(87)});var P,se=class{constructor(t){Qe(this,P);U(t,"plaintext"),et(this,P,[t])}setContentEncryptionKey(t){return oe(k(this,P)[5],"setContentEncryptionKey"),k(this,P)[5]=t,this}setInitializationVector(t){return oe(k(this,P)[6],"setInitializationVector"),k(this,P)[6]=t,this}setProtectedHeader(t){return oe(k(this,P)[1],"setProtectedHeader"),k(this,P)[1]=t,this}setKeyManagementParameters(t){return oe(k(this,P)[7],"setKeyManagementParameters"),k(this,P)[7]=t,this}async encrypt(t,r){return kt(await xt([...k(this,P)],t,r))}};P=new WeakMap;var We='"alg" (Algorithm)';function Re(e='JWK "alg" (Algorithm) Parameter'){throw new m(`Invalid or unsupported ${e} value`)}function pe(e,t){return(typeof e=="string"?Dt[e]??F[e]:void 0)??Re(t)}async function Fe(e){if(He(e))if(e.type==="secret")e=e.export();else return e.export({format:"jwk"});if(e instanceof Uint8Array)return{kty:"oct",k:E(e)};if(!M(e))throw new TypeError(Q(e,"CryptoKey","KeyObject","Uint8Array"));if(!e.extractable)throw new TypeError("non-extractable CryptoKey cannot be exported as a JWK");let t=await crypto.subtle.exportKey("jwk",e);delete t.ext,delete t.key_ops,delete t.use,t.kty!=="AKP"&&delete t.alg;for(let r of Object.keys(t))t[r]===void 0&&delete t[r];return t}async function Xe(e,t,r){if(!T(e))throw new TypeError("JWK must be an object");let n=Ne(e),o=be(r?.extractable),{alg:a}=n;if(t??=a,n.kty!=="oct"&&!t)throw new TypeError('"alg" argument is required when "jwk.alg" is not present');switch(n.kty){case"oct":if(typeof n.k!="string")throw new TypeError('missing "k" (Key Value) Parameter value');return z(n.k);case"AKP":{if(typeof a!="string"||!a)throw new TypeError('missing "alg" (Algorithm) Parameter value');if(t!==a)throw new TypeError("JWK alg and alg option value mismatch");return ee(pe(t),n,o)}case"RSA":case"EC":case"OKP":return ee(pe(t),n,o);default:throw new m('Unsupported "kty" (Key Type) Parameter value')}}function fr(e){let t=e?.modulusLength??2048;if(typeof t!="number"||!Number.isInteger(t)||t<2048)throw new m("Invalid or unsupported modulusLength option provided, 2048 bits or larger keys must be used");return t}async function qe(e,t){let r=be(t?.extractable),n=pe(e,We);n.secret&&Re(We);let o;if(n.resolve){let a=t?.crv??"P-256";if(!["P-256","P-384","P-521","X25519"].includes(a))throw new m("Invalid or unsupported crv option provided, supported values are P-256, P-384, P-521, and X25519");o=n.resolve({crv:a})}else{if(n.crv!==void 0&&t?.crv!==void 0&&t.crv!==n.crv)throw new m(`Invalid or unsupported crv option provided, the only supported value for ${e} is ${n.crv}`);o=n.kty[0]==="RSA"?{...n.subtle,publicExponent:Uint8Array.of(1,0,1),modulusLength:fr(t)}:n.subtle}return crypto.subtle.generateKey(o,r??!1,[...n.usages[1],...n.usages[0]])}return jt(lr);})();

// Public players can use direct ICE without any launcher. The private launcher
// is loopback-only and supplies separate one-hour profiles for each side.
const localhost94=!isLAN&&location.origin==='http://localhost:8095'
const site94=!isLAN&&location.origin==='https://n1k1tz1993.github.io'
const validHost94=h=>/^[a-z0-9-]{1,63}\.[a-z0-9-]{1,63}\.workers\.dev$/.test(h)
let relay94,pass94
try{
 if(site94){
  const host=localStorage.getItem('arena94Worker')
  if(validHost94(host)){
   relay94=host
   pass94=sessionStorage.getItem('arena94Pass:'+host)
  }
 }
}catch{}
let withLauncher=localhost94||!!(relay94&&pass94)
function relaySetup94(){
 const value=prompt('Адрес своего Cloudflare Worker. Оставь пустым, чтобы отключить Turnix.',relay94||'')
 if(value===null)return
 const host=value.trim().toLowerCase().replace(/^https:\/\//,'').replace(/\/$/,'')
 if(host&&!validHost94(host))return status('Нужен адрес вида arena.имя.workers.dev')
 const pass=host?prompt('Введи отдельный пароль ARENA_PASS для этой вкладки. Никогда не вводи API-токен Turnix.'):''
 if(pass===null)return
 if(host&&!/^[a-zA-Z0-9_-]{32,100}$/.test(pass))return status('Пароль должен содержать 32–100 символов A–Z, a–z, 0–9, _ или -.')
 try{
  if(relay94)sessionStorage.removeItem('arena94Pass:'+relay94)
  localStorage.setItem('arena94Worker',host)
  if(host)sessionStorage.setItem('arena94Pass:'+host,pass)
  relay94=host;pass94=pass;withLauncher=!!host
  home(host?'Доступ задан на время вкладки. Проверь маршрут в комнате.':'Прямое соединение')
 }catch{status('В браузере отключено хранилище.')}
}
const baseServers=()=>[{urls:['stun:stun.l.google.com:19302','stun:stun.turnix.io:3478']}]
const defaultICE=()=>({iceServers:baseServers(),iceTransportPolicy:'all',bundlePolicy:'max-bundle'})
function noRoute(){
 return turnEnabled?'WebRTC не установил связь даже с Turnix. Проверьте сеть и повторите вход.':'WebRTC не установил связь. Проверьте доступ Turnix у ведущего или смените сеть.'
}
function validTurn(data){
 const ttl=Date.parse(data?.expiresAt)-Date.now()
 if(!Number.isFinite(ttl)||ttl<=15000||ttl>7200000||!Array.isArray(data.iceServers)||data.iceServers.length>12)throw Error()
 const servers=[]
 for(const item of data.iceServers){
  const urls=[].concat(item.urls).slice(0,8).filter(u=>typeof u==='string'&&/^(?:turn:[a-z0-9][a-z0-9-]{0,62}\.turnix\.io:3478\?transport=(?:udp|tcp)|turns:[a-z0-9][a-z0-9-]{0,62}\.turnix\.io:443\?transport=tcp)$/.test(u))
  if(urls.length&&[item.username,item.credential].every(s=>typeof s==='string'&&/^[!-~]{1,1024}$/.test(s)))servers.push({urls,username:item.username,credential:item.credential})
 }
 if(!servers.length)throw Error()
 return {iceServers:servers,expiresAt:data.expiresAt}
}
async function requestTurn(){
 if(!withLauncher)throw Error()
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8500)
 try{
  const res=await fetch(localhost94?'/turnix/ice':'https://'+relay94+'/turnix/ice',{method:'POST',headers:{'X-Spectre':'turnix',...(localhost94?{}:{Authorization:'Bearer '+pass94})},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',mode:localhost94?'same-origin':'cors',redirect:'error',signal:abort.signal})
  if(!res.ok)throw Error()
  return validTurn(await res.json())
 }finally{clearTimeout(timer)}
}
// All control messages precede the real WebRTC offer. PeerJS delivers call
// metadata over its existing signalling socket even when ICE cannot connect.
// A zero-track stream is never answered, carries no audio/video and is closed.
// An original 0.94b host ignores this probe and gets a normal connection.
function turnSession(conn,addr,config,token){
 const current=()=>peer===conn&&session===token&&!conn.destroyed
 const challenge=new Map(),seen=new Map()
 let waitGuest,localKey,localAccess=false,expiry=0
 function apply(data,local=false){
  if(!current())return
  config.iceServers=baseServers().concat(data.iceServers)
  expiry=Date.parse(data.expiresAt)
  turnEnabled=true;localAccess=local;route='Turnix · авто';showPath()
  clearTimeout(renewTimer)
  if(owner)renewTimer=setTimeout(refresh,Math.min(3300000,Math.max(30000,expiry-Date.now()-300000)))
 }
 async function refresh(){
  if(!current())return
  if(withLauncher){
   try{apply(await requestTurn(),true);return}catch{}
  }
  if(!current())return
  if(expiry<Date.now()+15000){
   turnEnabled=localAccess=false;config.iceServers=baseServers()
   route=withLauncher?'Turnix недоступен · напрямую':'PeerJS · напрямую'
   showPath()
  }
  if(owner&&(withLauncher||turnEnabled))renewTimer=setTimeout(refresh,60000)
 }
 function signal(to,id,kind,payload){
  if(!current()||conn.disconnected)return
  try{
   const call=conn.call(to,new MediaStream(),{metadata:{spectre94:'ice1',id,kind,payload}})
   if(call){
    call.on('error',()=>{})
    setTimeout(()=>{try{call.close()}catch{}},2500)
   }
  }catch{}
 }
 const context=(id,guest)=>addr+'|'+guest+'|'+id
 async function publicKey(){
  if(!localKey)localKey=await jose94.generateKeyPair('ECDH-ES',{crv:'P-256'})
  return jose94.exportJWK(localKey.publicKey)
 }
 async function grant(jwk,id,guest){
  if(!localAccess||!withLauncher||!current()||jwk?.kty!=='EC'||jwk.crv!=='P-256'||![jwk.x,jwk.y].every(v=>typeof v==='string'&&/^[\w-]{43}$/.test(v)))throw Error()
  const key=await jose94.importJWK({kty:'EC',crv:'P-256',x:jwk.x,y:jwk.y},'ECDH-ES')
  if(!current())throw Error()
  const profile=await requestTurn()
  const body=new TextEncoder().encode(JSON.stringify(profile))
  return new jose94.CompactEncrypt(body).setProtectedHeader({alg:'ECDH-ES',enc:'A256GCM',ctx:context(id,guest)}).encrypt(key)
 }
 async function receive(payload,id,guest){
  if(!localKey||typeof payload!=='string'||payload.length>12000)throw Error()
  const {plaintext,protectedHeader}=await jose94.compactDecrypt(payload,localKey.privateKey,{keyManagementAlgorithms:['ECDH-ES'],contentEncryptionAlgorithms:['A256GCM']})
  if(protectedHeader.ctx!==context(id,guest))throw Error()
  return validTurn(JSON.parse(new TextDecoder().decode(plaintext)))
 }
 async function serve(from,{id,kind,payload}){
  if(!/^spectre94-guest-[A-HJ-NP-Z2-9]{16}$/.test(from)||links.has(from))return
  const ack=()=>signal(from,id,'ready')
  if(kind==='grant'){
   const q=challenge.get(from)
   if(!q||q.id!==id||q.until<Date.now())return
   challenge.delete(from)
   try{
    const profile=await receive(payload,id,from)
    if(!turnEnabled&&!links.has(from))apply(profile)
   }catch{}
   return ack()
  }
  if(kind!=='hello')return
  if(game||members.length>=10)return ack()
  const now=Date.now()
  for(const [p,t] of seen)if(t<now){seen.delete(p);challenge.delete(p)}
  if(seen.has(from)||seen.size>=18)return ack()
  seen.set(from,now+60000)
  try{
   if(payload?.key&&localAccess){
    signal(from,id,'pending')
    const data=await grant(payload.key,id,from)
    if(!game&&!links.has(from)&&members.length<10)signal(from,id,'grant',data)
    else ack()
    return
   }
   if(payload?.supply===true&&!turnEnabled){
    const pub=await publicKey()
    challenge.set(from,{id,until:now+12000})
    signal(from,id,'request',pub)
    return
   }
  }catch{}
  ack()
 }
 async function handle(from,msg){
  if(!current()||!msg||typeof msg.id!=='string'||!/^[A-HJ-NP-Z2-9]{16}$/.test(msg.id))return
  if(owner)return serve(from,msg)
  const task=waitGuest
  if(!task||from!==addr||task.id!==msg.id)return
  try{
   if(msg.kind==='ready')return task.finish()
   if(msg.kind==='pending'&&!task.started){task.extend();return}
   if(msg.kind==='request'&&localAccess&&!task.started){
    task.extend()
    const result=await grant(msg.payload,msg.id,me)
    if(waitGuest===task)signal(addr,msg.id,'grant',result)
    return
   }
   if(msg.kind==='grant'&&!turnEnabled){
    const profile=await receive(msg.payload,msg.id,me)
    if(waitGuest===task)apply(profile)
    return task.finish()
   }
  }catch{task.finish()}
 }
 async function prepare(){
  if(withLauncher)await refresh()
  if(!current()||owner||!window.crypto?.subtle||!window.MediaStream)return
  let key
  try{if(!localAccess)key=await publicKey()}catch{return}
  if(!current())return
  await new Promise(resolve=>{
   let timer
   const task=waitGuest={id:code()+code(),started:false,
    extend(){task.started=true;clearTimeout(timer);timer=setTimeout(task.finish,11000)},
    finish(){if(waitGuest!==task)return;clearTimeout(timer);waitGuest=null;resolve()}
   }
   timer=setTimeout(task.finish,2000)
   signal(addr,task.id,'hello',{supply:localAccess,key})
  })
 }
 return {handle,prepare}
}

function copyRoom(button,link=false){
 const text=link?location.origin+location.pathname+'#room='+room:room
 const backup=()=>{if(button.isConnected)prompt('Скопируй и отправь другу',text)}
 if(!navigator.clipboard?.writeText)return backup()
 navigator.clipboard.writeText(text).then(()=>{if(button.isConnected)button.textContent='Готово'},backup)
}


async function connect(action){
 if(waiting)return
 local=profile($('#nick94').value,+$('#weapon94').value)
 owner=action!=='join'
 room=action==='solo'?'':owner?code():$('#code94').value.replace(/[\s-]/g,'').toUpperCase()
 if(!owner&&!/^[A-HJ-NP-Z2-9]{8}$/.test(room))return status('Введи 8 символов кода латиницей. В коде нет I, O, 0 и 1.')
 if(action==='solo'){me='offline';room='';members=[{...local,id:me,team:1}];publish();return}
 if(!window.RTCPeerConnection||owner&&!cv.captureStream)return status('Нужен браузер с WebRTC и трансляцией canvas')
 const token=++session
 waiting=true
 const stage=(label,message,ms)=>{
  clearTimeout(deadline);status(label+'…')
  deadline=setTimeout(()=>{if(token===session&&waiting)exit(message)},ms)
 }
 for(const button of root.querySelectorAll('.ns button'))button.disabled=true
 const config=defaultICE()
 const registration='Нет связи с сервером кодов PeerJS. Проверь интернет или попробуй другую сеть. Turnix подключается после регистрации кода.'
 route='PeerJS · напрямую'
 if(!window.Peer)return exit('Не удалось загрузить сетевой модуль. Обнови страницу.')
 stage('Регистрация в PeerJS',registration,15000)
 try{
 const addr='spectre94-'+room
 const conn=peer=new window.Peer(owner?addr:'spectre94-guest-'+code()+code(),{secure:true,config})
 const ice=turnSession(conn,addr,config,token)
 let retries=0
 conn.on('error',e=>{
 if(peer!==conn)return
 if(waiting){
  if(e.type==='peer-unavailable')return exit('Комната не найдена. Проверь код и попроси ведущего оставить вкладку открытой.')
  if(e.type==='unavailable-id')return exit('Этот код уже занят. Создай комнату заново.')
  if(e.type==='webrtc')return exit(noRoute())
  if(['network','server-error','socket-error','socket-closed'].includes(e.type))return exit(registration)
  return exit('Ошибка PeerJS · '+clean(e.type))
 }
 if(!active)status('Связь · '+clean(e.type))
 })
 conn.on('disconnected',()=>{
  if(peer!==conn||conn.destroyed)return
  if(waiting)return exit(registration)
  clearTimeout(retryTimer)
  if(retries>=4){status('Сервер комнат недоступен. Для новых подключений пересоздай комнату.');return}
  status('Восстанавливаем связь с сервером комнат…')
  retryTimer=setTimeout(()=>{
   if(peer===conn&&!conn.destroyed&&conn.disconnected)conn.reconnect()
  },1000*2**retries++)
 })
 conn.on('connection',c=>{if(peer===conn&&owner)incoming(c);else c.close()})
 conn.on('call',call=>{
 if(call.metadata?.spectre94==='ice1'){
  const {peer:from,metadata}=call
  call.close()
  ice.handle(from,metadata).catch(()=>{})
  return
 }
 if(peer!==conn||owner||call.peer!==addr||!links.has(addr))return call.close()
 callIn=call
 const lost=()=>{
  if(peer!==conn||callIn!==call)return
  remote=callIn=null
  if(active)status('Видео прервалось. Попроси ведущего перезапустить бой.')
 }
 call.on('close',lost);call.on('error',lost)
 call.on('stream',s=>{if(peer===conn&&callIn===call){remote=s;attach()}});call.answer()
 })
 conn.on('open',async id=>{
 if(peer!==conn)return
 try{
 retries=0
 if(me){if(!active)status('Связь с сервером восстановлена.');return}
 me=id
 if(withLauncher||!owner){
  stage('Подготовка соединения','Не удалось подготовить сеть. Повтори вход.',24000)
  await ice.prepare()
  if(peer!==conn||session!==token)return
 }
 if(owner){clearTimeout(deadline);waiting=false;members=[{...local,id,team:1}];publish();return}
 stage('Соединение WebRTC · '+route,noRoute(),30000)
 const c=conn.connect(addr,{reliable:true})
 if(!c)return exit(registration)
 links.set(addr,c)
 c.peerConnection?.addEventListener('track',e=>{
  if(peer!==conn||links.get(addr)!==c||e.track.kind!=='video')return
  remote=e.streams[0]||new MediaStream([e.track])
  attach()
  e.track.onunmute=()=>{if(peer===conn&&links.get(addr)===c&&!video?.srcObject)attach()}
 })
 c.on('open',()=>{
  if(peer!==conn||links.get(addr)!==c)return
  stage('Вход в комнату','Канал открыт, но ведущий не подтвердил вход. Проверь, открыта ли его вкладка.',10000)
  send(c,{type:'join',...local});selectedPath(c)
 })
 c.on('data',d=>{
 if(peer!==conn||!d)return
 if(d.type==='reject')return exit('Комната заполнена или турнир уже начался')
 if(d.type==='arenaOffer')return answerArena(c,d)
 if(d.type==='state'){clearTimeout(deadline);waiting=false;display(d)}
 if(d.type==='hud'&&active)meter(d)
 })
 c.on('close',()=>drop(addr,c));c.on('error',()=>drop(addr,c))
 }catch{if(peer===conn)exit('Не удалось создать канал WebRTC. Проверь браузер и повтори вход.')}
 })
 }catch{if(session===token)exit('Ошибка настройки PeerJS. Проверь браузер и адреса серверов TURN.')}
}
function human(m){
 const strength=opts.power||m.strength
 const r=grade16.findIndex(k=>strength<=bands21[k][1])
 return unit21({id94:m.id,name:m.name,rank:ranks16[r],strength,index:m.index,look:Math.floor(m.avatar/4),face:m.avatar%4,kit22:[starter31(m.index),starter31(-1)],brain26:{style:0,slots:ids.slice(),pass:22}})
}
function professional(actor){
 const name=people16[actor][1],rank=ranks16[grade16.indexOf(identity21(actor).rank)]
 const u=unit21({actor,name,rank,index:trials80[name]?.[0]??weapon16(actor),look:0,face:0})
 if(trials80[name]){u.trial80=true;u.eu42=name;delete u.brain26}
 return u
}
function pool(n){
 const pro=shuffle16([...opts.pros]),names=shuffle16([...tourNames])
 if(opts.source===1&&n>pro.length)throw Error('Нужно '+n+' профи, выбрано '+pro.length+'. Уменьши сетку или смешай состав.')
 if(opts.source===2&&n&&!pro.length)throw Error('Выбери профессионалов')
 const count=opts.source===0?0:opts.source===1?n:Math.min(pro.length,Math.ceil(n/2))
 if(n>count&&!opts.ranks.length)throw Error('Выбери хотя бы один ранг')
 const out=pro.slice(0,count).map(professional)
 for(let i=0;i<n-count;i++){
 const rank=ranks16[opts.ranks[rand18(opts.ranks.length)]]
 const u=unit21({name:names[i%names.length]+(i>=names.length?' · '+(1+Math.floor(i/names.length)):''),rank,index:rand18(9),look:rand18(cast.length),face:rand18(4)})
 upgrade49(u);out.push(u)
 }
 return shuffle16(out)
}
const title=a=>(a.club?a.club.name+' · ':'')+a.map(u=>u.name+(u.id94?'':' ['+u.rank.name+']')).join(' / ')
function build(){
 const k=opts.kind,coop=k>=3,side=k===2?2:1,size=k===0?2:opts.size
 if(!opts.power&&members.some(m=>!m.career))throw Error('Для силы из карьеры всем нужен персонаж')
 if((k===0||coop)&&members.length>2)throw Error('Этот режим рассчитан на двоих')
 const heroes=members.map(human)
 if(coop){
 const theme=['cult','ren','bureau'][opts.theme],job={ids:[[101],[98],[77]][opts.theme],level:opts.level,title:raidThemes74[theme].name}
 game={coop:true,heroes,step:1,job,rooms:k===4?raidPlan74(job):null,life:{}}
 return wave()
 }
 const groups=[]
 if(side===1)heroes.forEach(u=>groups.push([u]))
 else for(let j=1;j<=5;j++){
 const pair=heroes.filter((u,i)=>members[i].team===j)
 if(pair.length>2)throw Error('В паре '+j+' больше двух бойцов')
 if(pair.length){pair.club=clubs[j-1];groups.push(pair)}
 }
 if(groups.length>size)throw Error('Увеличь размер сетки')
 const extra=pool(size*side-heroes.length)
 while(groups.length<size)groups.push([])
 for(const a of groups)while(a.length<side)a.push(extra.pop())
 game={rounds:[]};round94(shuffle16(groups));advance()
}
function wave(){
 let {step,job,rooms,heroes}=game,foes
 if(rooms){
 const r=rooms[step-1]
 foes=r.kind!=='final'?r.specs.map(spec=>raidUnit74(spec,r,job)):
 r.theme==='bureau'&&job.level>1?bureauFinalIds76(job).map(i=>unit19(i,job)):[raidUnit74({role:2},r,job)]
 if(!foes.length)foes.push(raidUnit74({role:2},r,job))
 }else foes=wave88(step).foes
 for(const u of foes)u.rank={...u.rank,hp:Math.round(u.rank.hp*(heroes.length>1?1.65:1.15)),power:u.rank.power*1.12}
 game.current={a:heroes,b:foes,score:[0,0]}
 view={title:rooms?job.title+' · '+grade16[job.level]+' · '+step+'/'+rooms.length:'Колизей · Волна '+step,info:title(heroes)+'  ×  '+title(foes),done:false}
 publish()
}
function round94(teams){
 const matches=[]
 for(let i=0;i<teams.length;i+=2)matches.push({a:teams[i],b:teams[i+1],score:[0,0]})
 game.rounds.push(matches)
}
function award(m,i){
 m.score[i]++
 if(m.score[i]>opts.bo/2)m.winner=i?m.b:m.a
}
function advance(){
 const power=a=>a.reduce((n,u)=>n+u.strength+(u.eu42?6:0),0)/a.length
 let champ
 for(;;){
 const r=game.rounds.at(-1)
 for(const m of r)if(![...m.a,...m.b].some(u=>u.id94)){
 while(!m.winner)award(m,Math.random()<1/(1+Math.exp((power(m.b)-power(m.a))/9))?0:1)
 }
 game.current=r.find(m=>!m.winner)
 if(game.current)break
 if(r.length===1){champ=r[0].winner;break}
 round94(r.map(m=>m.winner))
 }
 const m=game.current
 view={title:modes[opts.kind]+' · Bo'+opts.bo,done:!!champ,info:champ?'Победитель · '+title(champ):title(m.a)+'　'+m.score.join(' : ')+'　'+title(m.b),
 teams:game.rounds.map(r=>({title:r.length===1?'Финал':'1/'+r.length+' финала',rows:r.map(g=>({live:g===m,text:title(g.a)+'　'+g.score.join(' : ')+'　'+title(g.b)}))}))}
 publish()
}
function launch(){
 const {a,b}=game.current
 view.round=++roundID;view.live=true;view.active=[...a,...b].filter(x=>x.id94).map(x=>x.id94)
 practice=false;stage16=duel=0;live25=null
 match17={net94:true,watch60:true,foes:b,friends:a,title:view.title,tournament50:!game.coop}
 pending=new Set(view.active.filter(id=>links.has(id)))
 reset();mode='play';audio();publish()
 if(pending.size){
 status('Ждём видео у соперников…')
 videoTimeout=setTimeout(()=>{if(pending.size){stopRound();view.live=false;publish();alert('Нет видео у одного из игроков. Попробуйте ещё раз или смените сеть.')}},20000)
 }
}
function spawn(){
 p.hp=0;p.shell=Infinity;p.side=0;round=1;banner=0;wait=0
 const make=(arr,side)=>arr.map((u,j)=>{
 const f=makeBot17(JSON.parse(JSON.stringify(u)),side,w*(side?.83:.17),h/2+(j-(arr.length-1)/2)*Math.min(105,480/arr.length))
 if(f.id94&&game.coop)f.hp=game.life[f.id94]??f.max
 return f
 })
 const m=game.current
 allies=make(m.a,0);enemies=make(m.b,1)
}
function finish(win){
 stopRound();view.live=false
 if(game.coop){
 if(!win||game.step===game.rooms?.length){
 view.done=true;view.info=win?'Миссия выполнена':'Пройдено этапов · '+(game.step-1)
 return publish()
 }
 for(const u of game.heroes){
 const f=allies.find(v=>v.id94===u.id94)
 game.life[u.id94]=f?Math.min(f.max,f.hp+Math.ceil(f.max*.12)):Math.ceil(u.rank.hp*.35)
 }
 game.step++;return wave()
 }
 award(game.current,win?0:1);advance()
}
function receive(id,d){
 const v=controls.get(id)||{}
 const mask=num(d.mask,31)
 v.press=(v.press||0)|(mask&~(v.mask||0))
 controls.set(id,{...v,mask,x:Number.isFinite(d.x)?clamp(d.x,-1,1):0,y:Number.isFinite(d.y)?clamp(d.y,-1,1):0,at:performance.now()})
}
function move(f,dt){
 const v=controls.get(f.id94),item=gear[f.index],targets=opposing17(f).sort((a,b)=>dist(f,a)-dist(f,b)),o=targets[0]
 f.moving=0
 if(!o)return
 if(f.wind>0){ai16(f,dt,o);return}
 if(!v||performance.now()-v.at>500)return
 const b=v.mask|v.press;v.press=0
 const d=Math.hypot(v.x,v.y),a=d>.08?Math.atan2(v.y,v.x):angle(f,o)
 f.a=angle(f,o)
 if((b&2)&&!(f.jump94>time)){f.jump94=time+.86;f.fly94=time+.14;f.dir94=a}
 if(f.fly94>time){moveBy(f,f.dir94,880*dt);effect(f,'ghost',f.color,.14,10);constrain(f);return}
 if(d>.08){
 f.moving=238*speed14(f)*Math.min(1,d);moveBy(f,a,f.moving*dt);f.walk=(f.walk+f.moving*dt/82)%1
 }
 for(const t of [...enemies,...allies])if(t!==f&&dist(f,t)<34)moveBy(f,angle(t,f),dt*100)
 constrain(f)
 if(f.cd>0)return
 for(let i=0;i<ids.length;i++){
 const n=ids[i]
 if((b&(4<<i))&&!(f.ready26?.[n]>time)&&f.qi>=skills[n][1]&&!(f.next94>time)){
 f.id26=n;f.place26={x:o.x,y:o.y};f.next94=time+.4;cast26(f);f.cd=.2;return
 }
 }
 if(b&1){
 f.combo=f.lastHit>time-1.25?(f.combo+1)%3:0;f.lastHit=time;f.move='cut'
 f.range=item.reach;f.arc14=item.arc;f.wind=f.charge=Math.max(.12,item.delay[f.combo]*.5)+wind92(item)
 }
}
function attach(){
 if(video&&remote?.active){video.srcObject=remote;video.play().catch(()=>status('Коснись арены для запуска видео'))}
}
function meter(d){
 const el=$('#meter94')
 if(el)el.textContent=d.text
}
function transmit(){
 if(!active)return
 const k=a=>Number(held.has(a)),s=sticks.values().next().value
 const gp=navigator.getGamepads?.()?.[0],button=i=>gp?.buttons?.[i]?.pressed
 const d={type:'input',round:view.round,x:s?.x??(k('KeyD')-k('KeyA')||(gp?.axes[0]||0)),y:s?.y??(k('KeyS')-k('KeyW')||(gp?.axes[1]||0)),mask:0}
 ;['KeyJ','Space','KeyL','KeyU','KeyI'].forEach((a,i)=>{if(held.has(a)||held.has('b'+i)||button([2,0,3,4,5][i]))d.mask|=1<<i})
 if(!owner){if(view.active.includes(me))send(links.values().next().value,d);return}
 receive(me,d)
 for(const f of [...allies,...enemies])if(f.id94){
 const hud={type:'hud',text:f.name+' · '+Math.ceil(f.hp)+' HP · '+Math.floor(f.qi)+' ЦИ　'+ids.map((n,i)=>verbs[i+2]+' '+(Math.ceil(Math.max(0,(f.ready26?.[n]||0)-time))||'✓')).join('　')}
 if(f.id94===me)meter(hud);else send(links.get(f.id94),hud)
 }
}
function field(v){
 resetKeys();active=true;root.classList.add('fight')
 root.innerHTML=(owner?'':'<video autoplay playsinline muted></video>')+'<header><b>'+escape(v.title)+'</b><small id="meter94">'+(v.active.includes(me)?'Бой':'Зритель')+'</small>'+btn(owner?'abort':'leave',owner?'Стоп':'Выйти')+'</header><small id="status94"></small>'+
 (v.active.includes(me)?'<div id="stick94"><i></i></div><div id="pad94">'+verbs.map((t,i)=>'<button data-hit="'+i+'">'+t+'</button>').join('')+'</div>':'')
 if(!owner){
 video=root.querySelector('video');video.muted=true;video.onplaying=()=>{if(active&&v===view){status('');send(links.values().next().value,{type:'ready',round:v.round})}}
 status('Подключение видео…')
 if(!remote?.active)send(links.values().next().value,{type:'video',bundle:true})
 attach()
 }
 interval=setInterval(transmit,40)
}
function stick(e){
 const el=$('#stick94'),r=el.getBoundingClientRect()
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=Math.max(Math.hypot(x,y),r.width*.32)
 const v={x:(turned?y:x)/m,y:(turned?-x:y)/m}
 sticks.set(e.pointerId,v);el.firstChild.style.transform='translate('+v.x*80+'%,'+v.y*80+'%)'
}
root.addEventListener('pointerdown',e=>{
 e.stopPropagation()
 const el=e.target.closest('button,#stick94')
 if(!active||!el)return
 if(el.id==='stick94'||el.dataset.hit!=null){
 el.setPointerCapture(e.pointerId)
 if(el.id==='stick94')stick(e);else held.add('b'+el.dataset.hit)
 transmit()
 }
})
root.addEventListener('pointermove',e=>{if(sticks.has(e.pointerId))stick(e)})
root.addEventListener('lostpointercapture',e=>{
 if(sticks.delete(e.pointerId))e.target.firstChild.style.transform=''
 if(e.target.dataset.hit!=null)held.delete('b'+e.target.dataset.hit)
 if(active)transmit()
})
for(const event of ['keydown','keyup'])addEventListener(event,e=>{
 if(root.hidden)return
 e.stopImmediatePropagation()
 if(!active&&event==='keydown'&&!e.repeat&&e.key==='Enter'&&!e.isComposing&&e.target.id==='code94'){e.preventDefault();connect('join');return}
 if(!active||e.repeat)return
 if(event==='keydown')held.add(e.code);else held.delete(e.code)
 if(e.code==='Space')e.preventDefault()
 transmit()
},true)
addEventListener('blur',resetKeys)
root.addEventListener('click',e=>{
 if(e.target===video)attach()
 const key=e.target.closest('button')?.dataset.net
 if(!key)return
 if(key==='leave')return exit()
 if(['create','join','solo'].includes(key))return connect(key)
 if(key==='copy'||key==='copylink')return copyRoom(e.target,key==='copylink')
 if(!owner)return
 try{
 if(key==='abort'){if(confirm('Остановить бой и вернуться к сетке?')){stopRound();view.live=false;publish()}return}
 if(key==='lobby')return returnToRoom()
 if(key==='start')return build()
 if(key==='play')return launch()
 const [what,raw]=key.split('_'),i=+raw
 if(what==='crest')clubs[i].logo=(clubs[i].logo+1)%30
 if(what==='rename'){const name=prompt('Имя команды',clubs[i].name);if(name)clubs[i].name=clean(name)}
 if(what==='team')members[i].team=members[i].team%5+1
 if(what==='all'||what==='none')opts.pros=what==='all'?[...rosterLab]:[]
 if(what==='pro'||what==='rank'){
 const list=what==='pro'?opts.pros:opts.ranks
 if(list.includes(i))list.splice(list.indexOf(i),1);else list.push(i)
 }
 if(['kind','source','size','level','theme','bo','power'].includes(what))opts[what]=i
 publish()
 }catch(err){console.error(err);status(err.message)}
})
if(!isLAN){
 const invite=location.hash.match(/^#room=([A-HJ-NP-Z2-9]{8})$/i)
 if(invite)setTimeout(()=>{if(!root.hidden||session)return;home('Код комнаты уже заполнен. Выбери бойца и нажми «Подключиться».');$('#code94').value=invite[1].toUpperCase()},0)
}
return {home,spawn,finish,move,waiting:()=>pending.size>0,visible:()=>!root.hidden}
})()
