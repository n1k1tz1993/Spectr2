"""Private LAN game relay. Run python3 SpectreLAN.py beside SpectreArena.html.
Use only with trusted players on a private Wi-Fi network. Stop with Ctrl+C.
"""
import ipaddress, json, re, secrets, socket, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

CLIENT = r"""async function lanConnect(token){
 const id=owner?'host':'g'+code()+code(),pass=code()+code()+code(),out=[]
 const request=async data=>{
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
 try{
 const res=await fetch('./sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,room:addr,pass,...data}),signal:ctrl.signal})
 if(!res.ok)throw Error('Сеть недоступна')
 const d=await res.json()
 if(d.error)throw Error(d.error)
 return d
 }catch(e){if(e.name==='AbortError')throw Error('Сервер не ответил');throw e}
 finally{clearTimeout(timer)}
 }
 const addr=room
 const link=target=>({peer:target,open:true,send:d=>out.push([target,d]),on(){},close(){this.open=false}})
 let closed=false
 const left=JSON.stringify({id,room:addr,pass,bye:true})
 function destroy(){
 if(closed)return
 closed=true;removeEventListener('pagehide',destroy)
 navigator.sendBeacon('./sync',new Blob([left],{type:'application/json'}))
 }
 peer={destroy}
 addEventListener('pagehide',destroy)
 let thumb,ctx,first=0
 if(owner){
 thumb=document.createElement('canvas');thumb.width=960;thumb.height=Math.round(960*H/W)
 ctx=thumb.getContext('2d')
 }
 try{
 await request({join:true})
 if(token!==session)return
 waiting=!owner;me=id
 if(waiting)deadline=setTimeout(()=>{if(token===session&&waiting)exit('Wi-Fi · ведущий не подтвердил вход')},20000)
 if(owner){members=[{...local,id,team:1}];publish()}
 else{links.set('host',link('host'));send(links.get('host'),{type:'join',...local})}
 while(token===session&&!closed){
 const t=performance.now(),packet={messages:out.splice(0,40)}
 if(owner&&active&&links.size){
 ctx.drawImage(cv,0,0,thumb.width,thumb.height)
 packet.frame=thumb.toDataURL('image/jpeg',.65);packet.round=view.round
 }
 const d=await request(packet)
 if(token!==session)return
 for(const [from,msg] of d.messages){
 if(!msg)continue
 if(owner){
 if(msg.type==='left'){const c=links.get(from);if(c)drop(from,c);continue}
 if(msg.type==='join'&&!links.has(from)){
 const c=link(from)
 if(game||members.length>=10){send(c,{type:'reject'});continue}
 links.set(from,c)
 members.push({id:from,name:clean(msg.name),index:num(msg.index,8),avatar:num(msg.avatar,cast.length*4-1),strength:num(msg.strength,50,20),career:!!msg.career,team:Math.floor(members.length/2)+1})
 publish()
 }
 if(msg.type==='op95'&&links.has(from)){try{actor95(from,msg.key,msg.payload,msg.serial)}catch{}}
 if(active&&msg.round===view.round&&links.has(from)){
 if(msg.type==='input')receive(from,msg)
 if(msg.type==='ready'){pending.delete(from);if(!pending.size)status('')}
 }
 }else if(from==='host'){
 if(msg.type==='reject')return exit('Турнир уже идёт или все места заняты')
 if(msg.type==='state'){waiting=false;clearTimeout(deadline);display(msg)}
 if(active&&msg.type==='hud')meter(msg)
 }
 }
 if(!owner&&active&&d.frame&&view.round===d.round){
 const img=root.querySelector('img.lan94'),v=view
 if(first!==v.round)img.onload=()=>{if(v===view&&active&&first!==v.round){first=v.round;status('');send(links.get('host'),{type:'ready',round:v.round})}}
 img.src=d.frame
 }
 await new Promise(resolve=>setTimeout(resolve,Math.max(1,(active?45:220)-(performance.now()-t))))
 }
 }catch(err){if(token===session)exit('Wi-Fi · '+err.message)}
}
"""
def patch(s):
    if 'const net94=(()=>{' not in s: raise ValueError('Требуется Spectre 2 Arena 0.95')
    return (s.replace("const net94=(()=>{","const net94=(()=>{\n"+CLIENT,1)
        .replace("const isLAN=false","const isLAN=true",1)
        .replace("if(!window.RTCPeerConnection||owner&&!cv.captureStream)", "return lanConnect(++session)\n if(!window.RTCPeerConnection||owner&&!cv.captureStream)",1)
        .replace("return lanConnect(++session)", "waiting=true;status('Wi-Fi…');return lanConnect(++session)",1)
        .replace("<video autoplay playsinline muted></video>",'<img class="lan94" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#060b14">',1)
        .replace("video=root.querySelector('video');","/* LAN: video is supplied by the relay. */",1)
        .replace("if(!owner){\n /* LAN: video is supplied by the relay. */","if(false){\n /* LAN: video is supplied by the relay. */",1)
        .replace("Сетевая игра　·　β","Сетевая игра　·　Wi-Fi",1)
        .replace("Для связи нужен интернет.","Все устройства должны быть в одной сети Wi-Fi.",1)
        .replace("Прямое соединение WebRTC","Wi-Fi",1))

lock=threading.Lock()
users={}
room=None
frame=None
seq=0
root='/'+secrets.token_urlsafe(18)+'/'
def remove(i):
    global room,frame
    users.pop(i,None)
    if i=='host':
        room=frame=None
        users.clear()
    elif 'host' in users:
        users['host']['q'].append([i,{'type':'left'}])

def sync(d):
    global room,frame,seq
    now=time.monotonic()
    for i in list(users):
        if i in users and now-users[i]['last']>30: remove(i)
    i=d['id']
    if not re.fullmatch('host|g[A-Z2-9]{16}',i): raise ValueError()
    if d.get('join'):
        if i=='host' and room is None: room=d['room']
        if room!=d['room'] or not room:return {'error':'Комната не найдена'}
        if i in users or len(users)>=10:return {'error':'Комната занята'}
        users[i]={'q':[],'last':now,'pass':d['pass'],'seen':seq}
    u=users.get(i)
    if not u or d['pass']!=u['pass'] or d['room']!=room:return {'error':'Комната закрыта'}
    if d.get('bye'):remove(i);return {}
    u['last']=now
    for target,m in d.get('messages',[])[:40]:
        if target not in users or (target=='host')==(i=='host'):continue
        if not isinstance(m,dict):continue
        if i!='host' and m.get('type') not in ('join','input','ready','op95'):continue
        q=users[target]['q']
        if len(q)<256:q.append([i,m])
    if i=='host' and d.get('frame','').startswith('data:image/jpeg;base64,'):
        frame=(d['frame'],d['round'])
        seq+=1
    result={'messages':u['q']}
    u['q']=[]
    if i!='host' and frame and u['seen']!=seq:
        result.update(frame=frame[0],round=frame[1])
        u['seen']=seq
    return result

class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a):pass
    def reply(self,data,kind):
        self.send_response(200)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Referrer-Policy','strict-origin')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.path!=root:return self.send_error(404)
        self.reply(html,'text/html;charset=utf-8')
    def do_POST(self):
        if self.path!=root+'sync' or self.headers.get('Origin') not in [None,'http://'+self.headers.get('Host','')]:
            return self.send_error(403)
        try:
            n=int(self.headers.get('Content-Length',0))
            if not 0<n<=800000:raise ValueError()
            d=json.loads(self.rfile.read(n))
            with lock:result=sync(d)
            data=json.dumps(result,ensure_ascii=False).encode()
        except (ValueError,TypeError,KeyError,AttributeError):return self.send_error(400)
        self.reply(data,'application/json')

if __name__=='__main__':
    ip=sys.argv[1] if len(sys.argv)>1 else None
    if not ip:
        try:
            with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sock:
                sock.connect(('192.0.2.1',9))
                ip=sock.getsockname()[0]
        except OSError:ip=socket.gethostbyname(socket.gethostname())
    if not ipaddress.IPv4Address(ip).is_private or ip=='0.0.0.0':sys.exit('Укажи локальный IP компьютера')
    html=patch(Path(__file__).with_name('SpectreArena.html').read_text(encoding='utf8')).encode()
    server=ThreadingHTTPServer((ip,8094),Handler)
    print('Откройте на всех устройствах в доверенной сети Wi-Fi (HTTP):',flush=True)
    print('http://'+ip+':8094'+root,flush=True)
    print('Сетевая игра → Создать комнату. Остальным нужен код. Остановка — Ctrl+C.',flush=True)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
