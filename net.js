// Rooms for the standalone site. Same small interface the game already uses:
// {peers(), onPeers(fn), presence(patch), connected(), code, leave()}
// Phones on different networks often cannot reach each other directly, so everything goes through public
// MQTT relays over secure WebSocket. Two relays are used at once: either one is enough. Messages are
// encrypted with a key made from the room code. No phone is "the server", so anyone may leave and return.
window.siteNet=(()=>{
  const opts={relays:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']},MAX=5,te=new TextEncoder(),td=new TextDecoder();
  const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>(b%36).toString(36)).join('');
  const newCode=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
  const okId=s=>typeof s==='string'&&/^[a-z0-9]{10}$/.test(s);
  // the few MQTT 3.1.1 packets a room needs
  const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
  function packet(head,parts){let n=parts.reduce((a,p)=>a+p.length,0);const h=[head];let m=n;do{const d=m%128;m=Math.floor(m/128);h.push(m?d|128:d)}while(m);const o=new Uint8Array(h.length+n);o.set(h);let i=h.length;for(const p of parts){o.set(p,i);i+=p.length}return o}
  function link(url,topic,onUp,onMsg){ // one relay, reconnecting by itself
    let ws=null,up=false,dead=false,wait=800,timer=0,buf=new Uint8Array(0),heard=0,born=0;
    const open=()=>{clearTimeout(timer);if(dead)return;let w;born=Date.now();buf=new Uint8Array(0);
      const lost=()=>{if(ws!==w)return;ws=null;const was=up;up=false;if(was)onUp();if(!dead){timer=setTimeout(open,wait+Math.random()*500);wait=Math.min(wait*1.6,8000)}};
      try{w=ws=new WebSocket(url,'mqtt')}catch(e){timer=setTimeout(open,wait);return}
      w.binaryType='arraybuffer';w.onclose=w.onerror=lost;w.lost=lost;
      w.onopen=()=>w.send(packet(0x10,[str('MQTT'),[4,2,0,30],str('gh'+rid())]));
      w.onmessage=e=>{if(ws!==w)return;heard=Date.now();const c=new Uint8Array(e.data),j=new Uint8Array(buf.length+c.length);j.set(buf);j.set(c,buf.length);buf=j;
        for(;;){let n=0,k=1,sh=0,b;do{if(k>=buf.length)return;b=buf[k++];n+=(b&127)*2**sh;sh+=7}while(b&128);if(n>20000)return w.close();if(buf.length<k+n)return;const t=buf[0]>>4,q=buf[0]>>1&3,p=buf.slice(k,k+n);buf=buf.slice(k+n);
          if(t===2){if(p[1])return w.close();w.send(packet(0x82,[[0,1],str(topic),[0]]))}
          else if(t===9){if(p[2]===128)return w.close();up=true;wait=800;onUp()}
          else if(t===3){const l=p[0]<<8|p[1];onMsg(p.slice(2+l+(q?2:0)))}}}};
    const ping=setInterval(()=>{if(!ws)return;if(up){if(Date.now()-heard>26000)return cut();if(ws.readyState===1)ws.send(new Uint8Array([0xC0,0]))}else if(Date.now()-born>14000)cut()},9000);
    const cut=()=>{const w=ws;if(w){try{w.close()}catch(e){}w.lost()}};
    open();
    return{up:()=>up,send(b){if(up&&ws&&ws.readyState===1&&ws.bufferedAmount<60000)ws.send(packet(0x30,[str(topic),b]))},again(){wait=800;if(ws)cut();clearTimeout(timer);open()},stop(){dead=true;clearInterval(ping);clearTimeout(timer);const w=ws;ws=null;up=false;if(w)setTimeout(()=>{try{w.close()}catch(e){}},150)}}}
  async function room(code){
    const me=rid(),all=new Map(),gone=new Map(),last=new Map(),subs=[];let seq=Date.now(),dead=false,links=[],sentAt=0,late=0,hidAt=0,chain=Promise.resolve();
    const base=await crypto.subtle.importKey('raw',te.encode(code),'PBKDF2',false,['deriveBits']);
    const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('leilot-hagahelet-room-1'),iterations:150000},base,384));
    const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),topic='gahelet/'+Array.from(bits.slice(32),b=>b.toString(16).padStart(2,'0')).join('');
    all.set(me,{peer:me,sameTab:true,isMe:true,kind:'viewer',presence:{},updatedAt:Date.now()});
    const tell=()=>{for(const f of subs)try{f({peers:api.peers()})}catch(e){console.error(e)}};
    const live=()=>links.some(l=>l.up());
    const send=m=>{m.i=me;m.n=++seq;chain=chain.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(m)))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);for(const l of links)l.send(o)}).catch(e=>console.warn('send',e))};
    const mine=()=>{clearTimeout(late);late=0;sentAt=Date.now();send({d:all.get(me).presence})};
    const drop=id=>{if(id!==me&&all.delete(id))tell()};
    async function got(b){let m;try{m=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))))}catch(e){return}
      if(dead||!m||!okId(m.i)||m.i===me||typeof m.n!=='number'||m.n<=(last.get(m.i)||0))return; // the second relay's copy stops here
      last.set(m.i,m.n);const now=Date.now();
      if(m.b){gone.delete(m.i);return drop(m.i)}
      if(m.w){gone.set(m.i,now);return drop(m.i)}
      if(m.h)setTimeout(()=>{if(!dead&&live())mine()},Math.random()*200);
      if(!m.d||typeof m.d!=='object'||Array.isArray(m.d))return;const j=JSON.stringify(m.d),o=all.get(m.i);if(j.length>6000)return;gone.delete(m.i);
      if(o&&o.j===j){o.seen=now;return}if(!o&&all.size>=MAX+3)return;all.set(m.i,{peer:m.i,sameTab:false,isMe:false,kind:'viewer',presence:m.d,updatedAt:now,seen:now,j});tell()}
    const beat=setInterval(()=>{const now=Date.now();if(live()&&!document.hidden&&now-sentAt>2800)mine();for(const o of [...all.values()])if(!o.sameTab&&now-o.seen>13000){gone.set(o.peer,now);drop(o.peer)}for(const [k,t] of gone)if(now-t>180000)gone.delete(k)},1000);
    const vis=()=>{if(document.hidden){hidAt=Date.now();send({w:1})}else{if(Date.now()-hidAt>8000||!live())links.forEach(l=>l.again());else send({h:1,d:all.get(me).presence})}}; // back from another app
    const bye=()=>send({b:1});
    document.addEventListener('visibilitychange',vis);addEventListener('pagehide',bye);
    const api={code,peers:()=>[...all.values()],connected:live,away:()=>gone.size,
      onPeers(f){subs.push(f);setTimeout(()=>f({peers:api.peers()}))},
      presence(d){const o=all.get(me),n={...o.presence,...d};for(const k in n)if(n[k]===null||n[k]===undefined)delete n[k];all.set(me,{...o,presence:n,updatedAt:Date.now()});if(!late){const w=140-(Date.now()-sentAt);if(w<=0)mine();else late=setTimeout(mine,w)}return Promise.resolve()},
      leave(){if(dead)return;bye();dead=true;clearInterval(beat);clearTimeout(late);document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',bye);chain.then(()=>links.forEach(l=>l.stop()))}};
    await new Promise((ok,no)=>{const t=setTimeout(()=>no('server'),16000);links=opts.relays.map(u=>link(u,topic,()=>{if(live()){clearTimeout(t);ok();send({h:1,d:all.get(me).presence})}tell()},got))}).catch(e=>{api.leave();throw e});
    await new Promise(r=>setTimeout(r,1300)); // hear who is already here
    return api}
  const others=r=>r.peers().length-1;
  return{opts,
    async create(){for(let i=0;;i++){const r=await room(newCode());if(!others(r)||i>4)return r;r.leave()}},
    async join(code){const r=await room(code);if(others(r)>=MAX){r.leave();throw'full'}return r}};
})();
