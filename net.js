// Rooms for the standalone site. Same small interface the game already uses:
// {peers(), onPeers(fn), presence(patch), connected(), code, leave()}
// One phone (the hub) holds the room code; the others connect to it directly (WebRTC) and it relays.
window.siteNet=(()=>{
  const PRE='gahelet-nights-',MAX=5,opts={};
  const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join('');
  const newCode=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
  const okId=s=>typeof s==='string'&&/^[a-z0-9]{8}$/.test(s);
  function room(code){
    const me=rid(),all=new Map(),subs=[],conns=new Map();let peer=null,up=null,hub=false,live=false,dead=false,tries=0,onFail=null,onReady=null,timer=0,known=false;
    all.set(me,{peer:me,sameTab:true,isMe:true,kind:'viewer',presence:{},updatedAt:Date.now(),seen:Date.now()});
    const tell=()=>{for(const f of subs)try{f({peers:api.peers()})}catch(e){console.error(e)}};
    const send=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
    const cast=(m,not)=>{if(hub)for(const c of conns.values()){if(c!==not)send(c,m)}else send(up,m)};
    const mine=()=>({t:'p',id:me,d:all.get(me).presence});
    const set=(id,d)=>{if(!okId(id)||id===me||!d||typeof d!=='object'||Array.isArray(d))return;const o=all.get(id),j=JSON.stringify(d);if(j.length>6000)return;const now=Date.now();if(o&&o.j===j){o.seen=now;return}if(!o&&all.size>=MAX+1)return;all.set(id,{peer:id,sameTab:false,isMe:false,kind:'viewer',presence:d,updatedAt:now,seen:now,j});tell()};
    const drop=id=>{if(id!==me&&all.delete(id))tell()};
    const ready=()=>{live=known=true;tries=0;clearTimeout(timer);if(onReady){onReady(api);onReady=onFail=null}tell();cast(mine())};
    const kill=()=>{live=false;up=null;conns.clear();const p=peer;peer=null;if(p)try{p.destroy()}catch(e){}};
    const fail=why=>{if(dead)return;kill();clearTimeout(timer);if(onFail){dead=true;clearInterval(beat);onFail(why);onReady=onFail=null}else again()};
    const again=()=>{if(dead)return;tries++;timer=setTimeout(()=>tries%2?asGuest():asHub(),400+Math.random()*1600+Math.min(tries,6)*400)}; // room lost: find the new hub or become it
    const watch=(p,why)=>{timer=setTimeout(()=>{if(peer===p&&!live)fail(why)},15000)};
    function asHub(){kill();hub=true;const p=peer=new Peer(PRE+code,opts);
      p.on('open',()=>{if(peer===p)ready()});
      p.on('connection',c=>{let id=null;c.on('open',()=>{if(conns.size>=MAX-1){send(c,{t:'full'});setTimeout(()=>c.close(),500)}});
        c.on('data',m=>{if(peer!==p||!m||m.t!=='p'||!okId(m.id)||m.id===me)return;if(!id){if(conns.has(m.id)){try{conns.get(m.id).close()}catch(e){}}else if(conns.size>=MAX-1)return;id=m.id;conns.set(id,c);for(const o of all.values())send(c,{t:'p',id:o.peer,d:o.presence})}if(m.id!==id||conns.get(id)!==c)return;set(id,m.d);cast({t:'p',id,d:m.d},c)});
        c.on('close',()=>{if(id&&conns.get(id)===c){conns.delete(id);drop(id);cast({t:'bye',id})}})});
      p.on('disconnected',()=>{if(peer===p&&!dead)setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},1500)});
      p.on('error',e=>{if(peer!==p||e.type==='peer-unavailable')return;if(!live)fail(e.type==='unavailable-id'?'taken':'server')});watch(p,'server')}
    function asGuest(){kill();hub=false;const p=peer=new Peer('gn-'+me+rid(),opts);
      p.on('open',()=>{if(peer!==p)return;const c=up=p.connect(PRE+code,{reliable:true,serialization:'json'});let from=null;
        c.on('open',()=>{if(peer===p)send(c,mine())});
        c.on('data',m=>{if(peer!==p||!m)return;if(m.t==='full')return fail('full');if(m.t==='bye')return drop(m.id);if(m.t==='p'){if(!from){from=m.id;ready()}set(m.id,m.d)}});
        c.on('close',()=>{if(peer!==p)return;if(from)drop(from);fail('closed')})});
      p.on('error',e=>{if(peer!==p||live)return;fail(e.type==='peer-unavailable'?'missing':'server')});watch(p,'blocked')}
    const beat=setInterval(()=>{const now=Date.now();if(live)cast(mine());for(const o of [...all.values()])if(!o.sameTab&&now-o.seen>13000)drop(o.peer);if(live&&!hub&&all.size===1&&now-lastAlone>13000){lastAlone=now;fail('closed')}else if(all.size>1)lastAlone=now},3000);let lastAlone=Date.now();
    const api={code,peers:()=>[...all.values()],connected:()=>live,
      onPeers(f){subs.push(f);setTimeout(()=>f({peers:api.peers()}))},
      presence(d){const o=all.get(me),n={...o.presence,...d};for(const k in n)if(n[k]===null||n[k]===undefined)delete n[k];all.set(me,{...o,presence:n,updatedAt:Date.now()});if(live)cast(mine());return Promise.resolve()},
      leave(){dead=true;clearInterval(beat);clearTimeout(timer);kill()}};
    api.start=create=>new Promise((ok,no)=>{onReady=ok;onFail=no;create?asHub():asGuest()});
    return api}
  return{opts,
    async create(){for(let i=0;;i++){const r=room(newCode());try{return await r.start(true)}catch(e){if(e!=='taken'||i>4)throw e}}},
    join:code=>room(code).start(false)};
})();
