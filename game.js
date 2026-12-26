// לילות הגחלת. The host player simulates the world; every player owns their own body, health and bag.
let G=null;
function startGame(){
const T=THREE,$=i=>document.getElementById(i),TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const num=(v,a=-1e4,b=1e4,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const angLerp=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t,r1=v=>Math.round(v*10)/10;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

// ---------- icons ----------
const IC={shirt:'<path d="M8 3 2 6.5l2 5 2.5-.8V21h11V10.700l2.5.8 2-5L16 3c-.7 1.7-2.2 2.6-4 2.600S8.7 4.7 8 3z"/>',quest:'<path d="M5 3h14v18l-3.5-2.200L12 21l-3.5-2.200L5 21zm3 4v2h8V7zm0 4v2h6v-2z" fill-rule="evenodd"/>',
snd:'<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8c2.5 2 2.5 6 0 8M18.5 5c4.5 4 4.5 10 0 14" fill="none" stroke="currentColor" stroke-width="2"/>',mute:'<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="m16 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.5"/>',
menu:'<path d="M3 5h18v3H3zm0 6h18v3H3zm0 6h18v3H3z"/>',x:'<path d="m5 5 14 14M19 5 5 19" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
flame:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2.5-5 .2 1.5.8 2.3 1.7 2.700C10 8 10.5 4.5 12 2z"/>',heart:'<path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z"/>',
meat:'<path d="M14 3c4-1 8 3 7 7-1 4-5 6-9 5l-4 4c.5 2-2 3-3 1.5C3.5 20 4 18 6 18l3.5-4C8 9 10 4 14 3z"/>',log:'<path d="M3 8c0-2 1-3 2.5-3H19c1.5 0 2.5 1.5 2.5 3.5S20.5 12 19 12h-3l2 3-2 1-3-4H5.5C4 12 3 10 3 8z"/><ellipse cx="6" cy="8.5" rx="1.6" ry="2.2" fill="#0005"/>',
screw:'<path d="M6 3h12v4H6zm4 5h4v9l-2 5-2-5zM8 10h8v1.5H8zm0 3h8v1.5H8z"/>',coin:'<circle cx="12" cy="12" r="9.5"/><path d="m12 6 1.8 3.9 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.200L6 10.400l4.2-.5z" fill="#0004"/>',
bag:'<path d="M8 6a4 4 0 0 1 8 0c3 1 4 3 4 6v9H4v-9c0-3 1-5 4-6zm2 0h4a2 2 0 0 0-4 0zM7 14v4h10v-4z" fill-rule="evenodd"/>',jump:'<path d="m12 3 8 9h-5v4H9v-4H4zM6 18h12v3H6z"/>',
axe:'<path d="m4 20 9-11 2 2L6 22zM11 5c4-3 8-2 10 1-1 5-4 7-8 7 0-3-1-5-2-8z"/>',gun:'<path d="M2 8h20v3h-9l-1 4H9l-1-2-3 1-1 5H1z"/>',shot:'<path d="M2 7h20v2H2zm0 3h20v2h-7l-1 3H9l-3 1-1 4H1z"/>',map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zm6 0v10l8 3V9z" fill-rule="evenodd"/>',
clock:'<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 4h2.400v5.5l4 2.5-1.2 2-5.2-3.300z" fill-rule="evenodd"/>',comp:'<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm5 5-3 7-7 3 3-7z" fill-rule="evenodd"/>',
rug:'<path d="M3 6h18v12H3zm3 3v6h12V9z" fill-rule="evenodd"/>',chair:'<path d="M6 2h3v10h9v10h-3v-6H9v6H6z"/>',table:'<path d="M2 6h20v4h-3v10h-3V10H8v10H5V10H2z"/>',snowman:'<circle cx="12" cy="6.5" r="4"/><circle cx="12" cy="16" r="6.5"/><path d="M7 2h10v2H7z"/>',wall:'<path d="m3 6 2.5-4L8 6v16H3zm6.5 0L12 2l2.5 4v16h-5zM16 6l2.5-4L21 6v16h-5z"/>',sofa:'<path d="M5 5h14v6H5zM2 10h3v4h14v-4h3v10H2z"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

// ---------- renderer, sky ----------
initModels();
const R=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
let pr=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(pr);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,420);S.fog=new T.Fog(0xffffff,20,90);
const hemi=new T.HemisphereLight(0xdcecff,0x8fa0c8,.75),sun=new T.DirectionalLight(0xfff0d8,.8),glow=new T.PointLight(0xff8a45,0,30,1.6);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:5,far:120});sun.shadow.bias=-.002;sun.shadow.normalBias=.05;
S.add(hemi,sun,sun.target,glow);
const skyG=new T.Group();S.add(skyG);
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.02,.55,h)),1.);}'});
const dome=new T.Mesh(new T.SphereGeometry(380,24,14),skyM);dome.renderOrder=-5;skyG.add(dome);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
const soft=(c1,c2)=>tex(128,128,(g)=>{const d=g.createRadialGradient(64,64,2,64,64,63);d.addColorStop(0,c1);d.addColorStop(1,c2);g.fillStyle=d;g.fillRect(0,0,128,128)});
const starM=new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});
{const r=rng(5),p=[];for(let i=0;i<420;i++){const a=r()*TAU,y=.08+r()*.9,q=Math.sqrt(1-y*y);p.push(Math.cos(a)*q*360,y*360,Math.sin(a)*q*360)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));skyG.add(new T.Points(g,starM))}
const moon=new T.Sprite(new T.SpriteMaterial({map:tex(128,128,g=>{g.fillStyle='#fff8';g.shadowColor='#cfe6ff';g.shadowBlur=26;g.fillStyle='#f4f8ff';g.beginPath();g.arc(64,64,34,0,TAU);g.fill();g.shadowBlur=0;g.fillStyle='#d5e2f5';for(const[x,y,r]of[[52,56,8],[74,72,11],[72,48,5]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}}),transparent:true,fog:false,depthWrite:false}));moon.scale.set(62,62,1);moon.position.set(-150,150,270);skyG.add(moon);
const aurT=tex(512,128,(g,w,h)=>{const r=rng(9);for(let x=0;x<w;x+=2){const a=.12+.3*Math.abs(Math.sin(x*.021)+.5*Math.sin(x*.057+1))*(.6+r()*.4),d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'rgba(150,110,240,0)');d.addColorStop(.5,`rgba(90,190,220,${a*.6})`);d.addColorStop(.85,`rgba(90,240,190,${a})`);d.addColorStop(1,'rgba(90,240,190,0)');g.globalAlpha=Math.sin(Math.PI*x/w);g.fillStyle=d;g.fillRect(x,0,2,h)}});
const aurM=new T.MeshBasicMaterial({map:aurT,transparent:true,opacity:0,side:T.DoubleSide,fog:false,depthWrite:false,blending:T.AdditiveBlending});
{const a=new T.Mesh(new T.CylinderGeometry(330,330,130,48,1,true,-.9,2.4),aurM);a.position.y=135;skyG.add(a)}
const SN=700,snowP=new Float32Array(SN*3);for(let i=0;i<SN;i++){snowP[i*3]=Math.random()*50;snowP[i*3+1]=Math.random()*24;snowP[i*3+2]=Math.random()*50}
const snowG=new T.BufferGeometry();snowG.setAttribute('position',new T.BufferAttribute(new Float32Array(SN*3),3));
const snow=new T.Points(snowG,new T.PointsMaterial({map:soft('#fff','#fff0'),size:.24,transparent:true,depthWrite:false,color:0xffffff}));snow.frustumCulled=false;S.add(snow);

// ---------- ground ----------
const hgt=(x,z)=>smooth(8,26,Math.hypot(x,z))*(Math.sin(x*.07+1)*Math.cos(z*.06)*.9+Math.sin(x*.021+z*.03)*1.1);
{const g=new T.PlaneGeometry(440,440,170,170);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[],r=rng(3),k=new T.Color();for(let i=0;i<p.count;i++){const y=hgt(p.getX(i),p.getZ(i));p.setY(i,y);k.setRGB(.86,.91,.97).multiplyScalar(.95+y*.022+r()*.035);c.push(k.r,k.g,k.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;S.add(m)}

// ---------- fire ----------
function makeFire(sc=1){const g=new T.Group(),fl=[];
 for(let i=0;i<9;i++){const m=new T.Mesh(GEO.k,new T.MeshBasicMaterial({color:['#ff5a2a','#ff8a35','#ffd05a'][i%3],transparent:true,opacity:.88,depthWrite:false}));m.userData.a=i*2.4;fl.push(m);g.add(m)}
 const sp=[];for(let i=0;i<12;i++){const s=new T.Mesh(GEO.d,new T.MeshBasicMaterial({color:'#ffc35c'}));s.scale.setScalar(.04);s.userData.a=i/12;sp.push(s);g.add(s)}
 const halo=new T.Sprite(new T.SpriteMaterial({map:soft('#ffb060aa','#ff703000'),transparent:true,fog:false,depthWrite:false,blending:T.AdditiveBlending}));halo.position.y=1.4;g.add(halo);g.scale.setScalar(sc);
 g.tick=(t,p)=>{const k=p<=0?0:.35+.75*Math.min(1,p);g.visible=k>0;fl.forEach((m,i)=>{const r=(i%3)*-.13+.42,q=.75+.25*Math.sin(t*9+i*1.7);m.position.set(Math.cos(m.userData.a)*r*k,.4+k*(1.05-(i%3)*.25)*q,Math.sin(m.userData.a)*r*k);m.scale.set(.42*k,(1.7-(i%3)*.4)*k*q,.42*k);m.rotation.set(Math.sin(t*4+i)*.12,0,Math.cos(t*5+i)*.12)});
  sp.forEach((s,i)=>{const u=(t*.35+s.userData.a)%1;s.position.set(Math.sin(i*5+u*5)*.6*u,1+u*4.5*k,Math.cos(i*3+u*4)*.6*u);s.scale.setScalar(.05*(1-u))});halo.scale.setScalar(8*k*(.95+.05*Math.sin(t*11)))};return g}

// ---------- world ----------
const LOB=new T.Group(),WLD=new T.Group();S.add(LOB,WLD);
const put=(p,k,x,z,r=0,y=hgt(x,z))=>{const g=bk(PROPS[k](),x,y,z);g.rotation.y=r;p.add(g);return g};
const treeG=TREE.map(f=>mergeParts(f())),stumpG=mergeParts(PROPS.stump()),dm=new T.Object3D();
let D=null,W=null; // D: fixed layout from seed, W: live world
const RAD=l=>44+l*15,DAY=150,FULL=240,MAXA=14;
function layout(seed){
  const r=rng(seed),d={seed,trees:[],chests:[],nodes:[],rocks:[],grid:new Map()};
  const ang=r()*TAU;d.shop={x:Math.cos(ang)*30,z:Math.sin(ang)*30};d.shop.r=Math.atan2(-d.shop.x,-d.shop.z);
  d.rack={x:-5.5,z:3.5};const poi=[d.shop,d.rack];
  const spot=(a,b,gap)=>{let x,z,n=0;do{const q=Math.sqrt(lerp(a*a,b*b,r())),t=r()*TAU;x=Math.cos(t)*q;z=Math.sin(t)*q}while(poi.some(p=>dist(p.x,p.z,x,z)<gap)&&n++<30);const o={x,z};poi.push(o);return o};
  for(let l=0;l<8;l++){const a=l?RAD(l-1):13,b=RAD(l)-4;
    for(let i=0;i<(l?2:4);i++)d.chests.push({...spot(l?a:18,b,9),r:r()*TAU});
    for(let i=0;i<9;i++)d.nodes.push({...spot(a,b,4),k:0});for(let i=0;i<3;i++)d.nodes.push({...spot(l?a:20,b,6),k:1})}
  for(let i=0;i<60;i++)d.rocks.push({...spot(14,152,4),s:.6+r()*1.1,r:r()*TAU});
  const cell=(x,z)=>(x>>3)+','+(z>>3);let tries=0;
  while(d.trees.length<900&&tries++<9000){const u=d.trees.length/900,q=11+148*Math.pow(r(),.72),t=r()*TAU,x=Math.cos(t)*q,z=Math.sin(t)*q;
    if(poi.some(p=>dist(p.x,p.z,x,z)<(p===d.shop?5.5:p===d.rack?4:2.4)))continue;let ok=true;for(const o of near(d.grid,x,z))if(dist(o.x,o.z,x,z)<2.9){ok=false;break}if(!ok)continue;
    const o={x,z,q,v:r()<.5?0:r()<.75?1:2,s:.8+r()*.55,r:r()*TAU};d.trees.push(o);const c=cell(x,z);d.grid.has(c)?d.grid.get(c).push(o):d.grid.set(c,[o])}
  d.trees.sort((a,b)=>a.q-b.q).forEach((o,i)=>o.i=i);return d;
}
function near(grid,x,z){const o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=grid.get(((x>>3)+i)+','+((z>>3)+j));if(c)o.push(...c)}return o}
const B=[ // build catalogue
 {k:'map',n:'מפה לכל העולם',w:5,s:2,u:1},{k:'comp',n:'מצפן',w:3,s:3,u:2},{k:'clock',n:'שעון לילה',w:4,s:4,u:4},
 {k:'rug',n:'שטיח',w:3,s:0,r:0},{k:'chair',n:'כיסא',w:4,s:1,r:.5},{k:'table',n:'שולחן',w:5,s:2,r:1},{k:'snowman',n:'איש שלג',w:2,s:0,r:.7},{k:'wall',n:'קיר',w:4,s:1,r:0},{k:'sofa',n:'ספה',w:8,s:3,r:1}];
const AN=[{hp:42,sp:4.9,dmg:9,n:'זאב',aggro:17,reach:1.9},{hp:10,sp:4.6,dmg:0,n:'ארנב',aggro:8,reach:0},{hp:125,sp:4.2,dmg:20,n:'דוב',aggro:13,reach:2.5}];
const newW=()=>({sd:Math.random()*1e9|0,d:1,t:6,f:55,l:0,st:[0,0],tr:{},ch:{},nd:{},dr:[],an:[],sg:null,bl:[],un:0,ev:[],es:0,id:1,ak:{},ep:0});
let V=null; // world visuals
function buildWorld(){
  if(V){WLD.remove(V.g);V.g.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  D=layout(W.sd);const g=new T.Group();WLD.add(g);V={g,an:new Map(),dr:new Map(),bl:new Map(),nodes:[],chests:[],fall:[],tr:{},lv:-1,rad:RAD(W.l)};
  V.tm=treeG.map((G2,v)=>{const l=D.trees.filter(t=>t.v===v);l.forEach((t,i)=>t.k=i);const m=new T.InstancedMesh(G2,TM,l.length);m.frustumCulled=false;m.castShadow=true;m.list=l;g.add(m);return m});
  V.sm=new T.InstancedMesh(stumpG,VM,D.trees.length);V.sm.frustumCulled=false;g.add(V.sm);
  for(const t of D.trees)setTree(t);
  for(const o of D.rocks){const m=put(g,'rock',o.x,o.z,o.r);m.scale.setScalar(o.s)}
  put(g,'fire',0,0);V.fire=makeFire();g.add(V.fire);put(g,'merchant',D.shop.x,D.shop.z,D.shop.r);
  V.rack=put(g,'rack',D.rack.x,D.rack.z,.6);const ax=makeWeapon(0);ax.position.set(0,1.2,0);ax.rotation.set(1.9,0,.2);V.rack.add(ax);
  for(const c of D.chests){const m=put(g,'chestB',c.x,c.z,c.r),l=bk(PROPS.chestL(),0,.63,-.36);m.add(l);m.lid=l;V.chests.push(m)}
  D.nodes.forEach(n=>{const m=put(g,n.k?'coin':'screw',n.x,n.z);if(!n.k)m.rotation.z=.35;m.scale.setScalar(1.25);V.nodes.push(m)});
  V.glowM=new T.MeshBasicMaterial({map:soft('#ffb060','#ffb06000'),transparent:true,fog:false,depthWrite:false,blending:T.AdditiveBlending});
  V.disc=new T.Mesh(new T.CircleGeometry(1,48),V.glowM);V.disc.rotation.x=-Math.PI/2;V.disc.position.y=.07;g.add(V.disc);
  V.ring=new T.Mesh(new T.RingGeometry(.985,1,72),new T.MeshBasicMaterial({color:'#ffb35c',transparent:true,opacity:.55,depthWrite:false}));V.ring.rotation.x=-Math.PI/2;V.ring.position.y=.1;g.add(V.ring);
  V.mist=new T.Mesh(new T.CylinderGeometry(1,1,22,72,1,true),new T.MeshBasicMaterial({map:tex(4,128,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(255,255,255,.93)');c.fillStyle=q;c.fillRect(0,0,w,h)}),transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));V.mist.position.y=8;g.add(V.mist);
  cullTrees();
}
function setTree(t,shake=0){const m=V.tm[t.v],cut=!!W.tr[t.i];V.tr[t.i]=cut;dm.position.set(t.x,hgt(t.x,t.z)-.1,t.z);dm.rotation.set(shake,t.r,shake*.7);dm.scale.setScalar(cut?0:t.s);dm.updateMatrix();m.setMatrixAt(t.k,dm.matrix);m.instanceMatrix.needsUpdate=true;
  dm.rotation.set(0,t.r,0);dm.scale.setScalar(cut?t.s:0);dm.updateMatrix();V.sm.setMatrixAt(t.i,dm.matrix);V.sm.instanceMatrix.needsUpdate=true}
function cullTrees(){V.lv=W.l;const q=RAD(W.l)+34;for(const m of V.tm){const n=m.list.findIndex(t=>t.q>q);m.count=n<0?m.list.length:n}}
function fallTree(t){const m=new T.Mesh(treeG[t.v],VM);m.castShadow=true;m.position.set(t.x,hgt(t.x,t.z),t.z);m.scale.setScalar(t.s);const p=new T.Object3D();p.position.copy(m.position);m.position.set(0,0,0);m.rotation.y=t.r;p.add(m);p.rotation.order='YXZ';p.rotation.y=Math.atan2(t.x-me.x,t.z-me.z);WLD.add(p);V.fall.push({p,t:0})}

// ---------- lobby ----------
const PADS=[0,1,2,3,4].map(i=>{const a=(i-2)*.42;return{n:i+1,x:-Math.sin(a)*17,z:Math.cos(a)*17-2,r:-a}});
function label(txt,sub,w=512,h=200){return tex(w,h,(g)=>{g.fillStyle='#8a4f35';g.beginPath();g.moveTo(20,8);g.lineTo(w-12,14);g.lineTo(w-20,h-10);g.lineTo(10,h-16);g.fill();g.strokeStyle='#5a3324';g.lineWidth=8;g.stroke();g.fillStyle='#fff1dc';g.textAlign='center';g.direction='rtl';g.font='96px "Suez One",Arial';g.fillText(txt,w/2,102);g.font='800 46px Assistant,Arial';g.fillText(sub,w/2,164)})}
const lobFires=[];
function buildLobby(){
  const r=rng(77);for(const p of PADS){const g=put(LOB,'pad',p.x,p.z,0);const s=new T.Mesh(new T.PlaneGeometry(4.2,1.65),new T.MeshBasicMaterial({map:label(''+p.n,p.n===1?'שחקן אחד':'עד '+p.n+' שחקנים'),transparent:true,fog:true}));s.position.set(0,2.75,1.8);s.rotation.y=Math.PI;g.add(s);
    const beam=new T.Mesh(new T.CylinderGeometry(2,2,16,24,1,true),new T.MeshBasicMaterial({map:tex(4,64,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(140,240,240,0)');q.addColorStop(1,'rgba(140,240,240,.6)');c.fillStyle=q;c.fillRect(0,0,w,h)}),transparent:true,fog:false,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));beam.position.y=8.2;g.add(beam);p.beam=beam;g.rotation.y=-p.r}
  const im=treeG.map(G2=>{const m=new T.InstancedMesh(G2,TM,60);m.frustumCulled=false;m.castShadow=true;LOB.add(m);return m}),n=[0,0,0];
  for(let i=0;i<150;i++){const a=r()*TAU,q=25+r()*34,v=i%3===2?(i%2?0:2):i%2;if(n[v]>=60)continue;dm.position.set(Math.cos(a)*q,hgt(Math.cos(a)*q,Math.sin(a)*q)-.1,Math.sin(a)*q);dm.rotation.set(0,r()*6,0);dm.scale.setScalar(.9+r()*.7);dm.updateMatrix();im[v].setMatrixAt(n[v]++,dm.matrix)}im.forEach((m,i)=>m.count=n[i]);
  put(LOB,'fire',0,3);const f=makeFire();f.position.set(0,0,3);LOB.add(f);lobFires.push(f);put(LOB,'snowman',6,-3,-.4);put(LOB,'sofa',-5,2,1.7);put(LOB,'rug',-3.2,2,1.7);
}

// ---------- players ----------
const sv=store.get('gahelet.me')||{};
let myName=typeof sv.n==='string'?sv.n.slice(0,12):'',mySkin=num(sv.s,0,SKINS.length-1,Math.random()*8|0)|0,muted=!!sv.m;
const saveMe=()=>store.set('gahelet.me',{n:myName,s:mySkin,m:muted});
const newP=()=>({hp:100,fd:100,meat:1,wood:0,screw:0,coin:0,cap:0,own:0,w:-1,c:{},q:0,qb:{}});
let P=newP(),mode='lobby';
const me={x:0,z:-9,y:0,vy:0,r:0,air:false,sw:0,sp:0,cd:0,dead:0,safe:0,pad:0};
let yaw=0,pit=.3,meM=null,meW=-2;
function dress(){if(meM)S.remove(meM);meM=makeChar(mySkin);S.add(meM);meW=-2}
function hold(m,w){const h=m.userData.hand;while(h.children.length)h.remove(h.children[0]);if(w>=0&&WEAPONS[w]){h.add(makeWeapon(w));h.rotation.x=w>1?1.5:0}}
const others=new Map();
function tag(n){const s=new T.Sprite(new T.SpriteMaterial({map:tex(256,64,g=>{g.font='800 38px Assistant,Arial';g.textAlign='center';g.direction='rtl';g.lineWidth=8;g.strokeStyle='#141d3d';g.strokeText(n,128,44);g.fillStyle='#fff';g.fillText(n,128,44)}),transparent:true,depthTest:false}));s.scale.set(2.4,.6,1);s.position.y=2.75;return s}
function syncOthers(peers,filter){
  const seen=new Set();
  for(const p of peers){if(p.sameTab||p.kind!=='viewer')continue;const d=p.presence||{};if(!filter(d))continue;seen.add(p.peer);
    const s=num(d.s,0,SKINS.length-1)|0,n=(typeof d.n==='string'?d.n:'').slice(0,12)||'שחקן';let o=others.get(p.peer);
    if(o&&(o.s!==s||o.n!==n)){S.remove(o.m);o=null}
    if(!o){o={s,n,m:makeChar(s),x:num(d.x),z:num(d.z),y:num(d.y),r:0,w:-2,sw:0,at:num(d.at,0,1e9)};o.m.add(tag(n));S.add(o.m);others.set(p.peer,o)}
    o.tx=num(d.x,-300,300);o.tz=num(d.z,-300,300);o.ty=num(d.y,-5,40);o.tr=num(d.r);o.dead=!!d.dd;o.pad=num(d.pad,0,5)|0;
    const w=num(d.w,-1,3,-1)|0;if(w!==o.w){o.w=w;hold(o.m,w)}const at=num(d.at,0,1e9);if(at!==o.at){o.at=at;o.sw=1}}
  for(const [k,o] of others)if(!seen.has(k)){S.remove(o.m);others.delete(k)}
}
const clearOthers=()=>{for(const o of others.values())S.remove(o.m);others.clear()};

// ---------- sound ----------
let AC=null,wind=null;
function audio(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*4}AC.nb=b;const s=AC.createBufferSource(),f=AC.createBiquadFilter();wind=AC.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=420;wind.gain.value=0;s.connect(f).connect(wind).connect(AC.destination);s.start()}catch(e){AC=null}}
function tone(f,d,ty='sine',v=.2,to=f,w=0){if(!AC||muted)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+w;o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05)}
function hiss(f,d,v=.3,w=0){if(!AC||muted)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+w;s.buffer=AC.nb;b.type='bandpass';b.frequency.value=f;b.Q.value=.8;g.gain.setValueAtTime(v*3,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(AC.destination);s.start(t,Math.random());s.stop(t+d)}
const sfx={chop(){tone(170,.12,'square',.12,70);hiss(900,.12,.5)},fall(){hiss(300,.9,.7);tone(90,.5,'triangle',.3,40,.55)},swing(){hiss(1600,.13,.18)},hit(){tone(240,.14,'sawtooth',.12,90)},pick(){tone(620,.09,'triangle',.2,930)},coin(){tone(980,.08,'square',.07);tone(1480,.2,'square',.07,1480,.07)},gun(){hiss(700,.28,1.3);tone(140,.2,'square',.25,45)},hurt(){tone(300,.25,'sawtooth',.16,120)},fire(){hiss(500,.6,.8);tone(220,.4,'triangle',.18,440)},open(){tone(260,.25,'triangle',.2,390);[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.16,f,.2+i*.09))},grow(){[262,330,392,523,659,784].forEach((f,i)=>tone(f,.7,'triangle',.18,f,i*.11))},howl(){tone(280,1.5,'sine',.13,520);tone(520,1.2,'sine',.1,240,1.4)},stag(){tone(70,2.2,'sawtooth',.13,42);tone(840,1.6,'sine',.05,310,.3)},jump(){tone(260,.16,'sine',.13,520)},eat(){hiss(1200,.09,.4);hiss(1000,.09,.4,.14)},build(){[0,.13,.26].forEach(w=>{tone(330,.07,'square',.1,200,w);hiss(1500,.06,.4,w)})},no(){tone(200,.16,'square',.08,150)},launch(){tone(150,1.6,'sawtooth',.13,1100);hiss(900,1.5,.7)}};

// ---------- toasts ----------
function toast(t,big){const d=document.createElement('div');d.textContent=t;if(big)d.className='large';$('toasts').append(d);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),big?4200:2300)}

// ---------- quests ----------
const NEEDS={gear:'קחו את הגרזן והתיק שליד המדורה',tree:'חטבו # עצים',feed:'הכניסו # עצים למדורה',screw:'אספו # ברגים',kill:'צודו # חיות',rab:'תפסו # ארנבים',chest:'פתחו # תיבות',fill:'מלאו את המדורה ל־100% (# פעמים)',night:'שרדו # לילות',build:'בנו # דברים',coin:'מצאו # מטבעות',buy:'קנו # דברים אצל הינשופה',snow:'בנו איש שלג',map:'בנו מפה'};
const Q=[['gear',1,2],['tree',3,2],['feed',4,2],['chest',1,3],['screw',4,2],['map',1,3],['night',1,4],['kill',2,3],['fill',1,5],['snow',1,2],['buy',1,3],['rab',2,3],['coin',5,4],['build',4,4],['kill',6,5],['fill',3,8],['night',5,8],['fill',7,20]];
const LOOP=['tree','kill','screw','night','feed','chest','coin','rab'];
const quest=i=>i<Q.length?Q[i]:[LOOP[(i-Q.length)%8],[8,5,8,2,10,2,4,3][(i-Q.length)%8]+((i-Q.length)/8|0)*2,6+((i-Q.length)/8|0)*2];
const qText=q=>NEEDS[q[0]].replace('#',q[1]),qHave=()=>(P.c[quest(P.q)[0]]||0)-(P.q<Q.length?0:P.qb||0);
function count(k,n=1){P.c[k]=(P.c[k]||0)+n;for(let g=0;g<4;g++){const q=quest(P.q);if(qHave()<q[1])break;P.coin+=q[2];toast(`משימה הושלמה! קיבלתם ${q[2]} מטבעות`,true);sfx.coin();P.q++;P.qb=P.c[quest(P.q)[0]]||0}hud(true)}

// ---------- network ----------
// Everything travels in presence, so invited viewers can play without edit rights.
let room=null,net=null,myId='me',netState='wait';
const SITE=window.siteNet||null; // the standalone site has its own rooms; inside Claude the room is given
function useRoom(r){room=r;netState=r?'on':'none';if(r)r.onPeers(()=>{if(room!==r)return;const m=r.peers().find(p=>p.sameTab);if(m&&m.peer!==myId){if(net&&net.host===myId)net.host=m.peer;myId=m.peer}},()=>{room=null;netState='none'})}
function getRoom(){
 if(SITE){netState='off';const c=/^#r(\d{6})$/.exec(location.hash);if(c)joinRoom(c[1]);addEventListener('hashchange',()=>{const h=/^#r(\d{6})$/.exec(location.hash);if(h&&!(room&&room.code===h[1]))joinRoom(h[1])});return}
 if(!window.claude||!claude.use){netState='none';return}
 setTimeout(()=>{if(netState==='wait')netState='none'},12000); // a visitor by link may never get an answer
 claude.use('room').then(useRoom).catch(()=>netState='none')}
const WHY={full:'החדר מלא. אפשר עד 5 שחקנים.',server:'לא הצלחתי להגיע לשירות החיבור. בדקו שיש אינטרנט. אם יש, הרשת אולי חוסמת אותו: נסו לעבור מ־Wi-Fi לאינטרנט סלולרי, או להפך.'};
let roomErr='',askN=0; // askN: only the latest request to enter a room counts
let roomAt=0;
async function openRoom(go){const k=++askN;if(mode==='game')toLobby();leaveRoom();netState='wait';roomErr='';ovDraw&&ovDraw();try{const r=await go();if(k!==askN){r.leave();return}useRoom(r);roomAt=performance.now();saidLobby='';toast('נכנסתם לחדר '+r.code,true)}catch(e){if(k!==askN)return;console.warn('room',e);netState='off';roomErr=WHY[e]||WHY.server;if($('ov').hidden)openFriends()}ovDraw&&ovDraw()}
const joinRoom=c=>openRoom(()=>SITE.join(c)),makeRoom=()=>openRoom(()=>SITE.create());
function leaveRoom(){if(room){const r=room;room=null;r.leave();clearOthers();myId='me'}netState='off'}
function openFriends(){openOv('משחק עם חברים',()=>{
  if(netState==='wait')return rows([el('<p>מתחבר… זה יכול לקחת כמה שניות.</p>')]);
  if(room){const url=location.origin+location.pathname+'?v=3#r'+room.code,n=el(`<h2 style="font-size:52px;text-align:center;letter-spacing:4px" dir="ltr">${room.code}</h2>`);
    return rows([el('<p>זה קוד החדר. שלחו אותו לחברים, או שלחו להם את הקישור שמכניס ישר לחדר.</p>'),n,
      el('<button class="go">שליחת קישור לחברים</button>',async()=>{try{if(navigator.share){await navigator.share({title:'לילות הגחלת',text:'בואו לשחק איתי! קוד החדר: '+room.code,url});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);toast('הקישור הועתק')}catch(e){toast('הקוד הוא '+room.code)}}),
      el('<p>אחר כך עומדים יחד על אותו משטח ולוחצים "שיגור יחד". מותר לצאת לוואטסאפ כדי לשלוח את הקוד, ואז חוזרים למשחק.</p>'),el('<button>יציאה מהחדר</button>',()=>{leaveRoom();ovDraw&&ovDraw()})])}
  const inp0=el('<input id="code" inputmode="numeric" maxlength="6" autocomplete="off" dir="ltr" placeholder="123456" aria-label="קוד החדר" style="text-align:center;font-size:26px">');
  rows([roomErr?el(`<p role="alert" style="color:#ffc98a">${roomErr}</p>`):null,el('<button class="go">פתיחת חדר חדש</button>',makeRoom),el('<h3>יש לכם קוד מחברים?</h3>'),inp0,el('<button>כניסה לחדר</button>',()=>{const c=inp0.value.replace(/\D/g,'');if(c.length!==6){toast('קוד חדר הוא 6 ספרות');return}joinRoom(c)}),el('<p>לא צריך חשבון. מי שמכיר את הקוד יכול להיכנס, אז שלחו אותו רק לחברים.</p>')])})}
const lobbyPeers=()=>room?room.peers():[];
const inLobby=d=>d.lb===1;
let goMsg=null,goSeen=new Set(),netT=0,saidLobby='';
function lobbyNet(){
  if(!room)return;
  const o={lb:1,n:myName,s:mySkin,x:r1(me.x),z:r1(me.z),y:r1(me.y),r:r1(me.r),pad:me.pad,go:goMsg&&{id:goMsg.id,pad:goMsg.pad,m:goMsg.m}};const j=JSON.stringify(o);
  if(j!==saidLobby){saidLobby=j;room.presence(o).catch(()=>{})}
  syncOthers(lobbyPeers(),inLobby);
  for(const p of lobbyPeers()){const g=p.presence&&p.presence.go;if(p.sameTab||!g||typeof g.id!=='string'||goSeen.has(g.id)||!Array.isArray(g.m)||!/^g-[a-z0-9]{4,20}$/.test(g.id))continue;goSeen.add(g.id);
    if(me.pad!==g.pad||!g.m.includes(myId))continue;
    if(!launching)launch(null,{id:g.id,leader:p.peer});
    else if(launchArg&&launchArg.leader&&goMsg&&g.id<goMsg.id){goMsg=null;launchArg={sv0:null,join:{id:g.id,leader:p.peer},leader:false}}} // both pressed at once: one game wins
}
// games already running that a player in the camp can join
const FRESH=9000,online=()=>!!room&&(!room.connected||room.connected());
function openGames(){const m=new Map(),now=Date.now();for(const p of lobbyPeers()){const d=p.presence;if(p.sameTab||p.kind!=='viewer'||!d||d.gm!==1||typeof d.gid!=='string'||!/^g-[a-z0-9]{4,20}$/.test(d.gid)||now-p.updatedAt>FRESH)continue;const g=m.get(d.gid)||{id:d.gid,n:0,who:'',host:null};g.n++;if(d.H||!g.host){g.host=p.peer;g.who=(typeof d.n==='string'?d.n:'').slice(0,12)}m.set(d.gid,g)}return[...m.values()].filter(g=>g.n<5).sort((a,b)=>a.id<b.id?-1:1)}
const newId=()=>'g-'+Math.random().toString(36).slice(2,10)+'x';
function padMates(){const l=[...others].filter(([,o])=>o.pad===me.pad).map(([k])=>k);l.push(myId);return l.sort()}

class Net{ // one running match
  constructor(r,leader,gid){this.r=r;this.gid=gid;this.seq=0;this.log=[];this.evSeen=null;this.host=leader;this.seen=false}
  peers(){return this.r.peers().filter(p=>p.sameTab||(p.presence&&p.presence.gm===1&&p.presence.gid===this.gid))}
  get isHost(){return !this.r||this.host===myId}
  act(...a){if(this.isHost)return hostDo(myId,a);this.log.push([++this.seq,...a]);if(this.log.length>14)this.log.shift()}
  poll(){ // choose host, read world
    if(!this.r)return;if(!room){toast('החיבור לחברים נותק. ממשיכים לבד');this.r=null;this.host=myId;fixIds();clearOthers();if(!W.ready)toLobby();return}
    const now=Date.now(),ps=this.peers();let best=null;
    for(const p of ps){const h=p.presence&&p.presence.H;if(p.sameTab||!h||now-p.updatedAt>5000)continue;const e=num(h.ep,0,1e6);if(!best||e>best.e||(e===best.e&&p.peer<best.id))best={id:p.peer,e,h}}
    if(this.host===myId){if(best&&(best.e>W.ep||(best.e===W.ep&&best.id<myId))){this.host=best.id;this.log=[]}}
    else if(best){this.host=best.id;this.seen=true;this.lostAt=0}
    else{this.lostAt=this.lostAt||performance.now();if(performance.now()-this.lostAt>(this.seen?2500:9000)){const alive=ps.filter(p=>p.sameTab||now-p.updatedAt<5000).map(p=>p.peer).sort();
      if(!this.seen&&!W.ready){toast('לא הצלחתי להתחבר לקבוצה. חוזרים למחנה');toLobby();return}
      if(!alive.length||alive[0]===myId){this.host=myId;W.ep++;fixIds();W.an.forEach(a=>{a.tx=a.x;a.tz=a.z;a.cd=0});this.lostAt=0}}}
    if(this.host!==myId&&best&&best.id===this.host)readW(best.h);
    syncOthers(ps.filter(p=>now-p.updatedAt<9000),d=>d.gm===1);
    if(this.isHost)for(const p of ps){if(p.sameTab||!p.presence||!Array.isArray(p.presence.a))continue;const k=p.peer;for(const a of p.presence.a){if(!Array.isArray(a)||!(num(a[0],0,1e9)>(W.ak[k]||0)))continue;W.ak[k]=a[0];try{hostDo(k,a.slice(1))}catch(e){}}}
    else{const k=num(W.ak[myId],0,1e9);this.log=this.log.filter(a=>a[0]>k)}
  }
  send(){if(!this.r)return;const o={gm:1,gid:this.gid,go:goMsg&&performance.now()-goMsg.t<6000?{id:goMsg.id,pad:goMsg.pad,m:goMsg.m}:null,lb:null,pad:null,n:myName,s:mySkin,x:r1(me.x),z:r1(me.z),y:r1(me.y),r:r1(me.r),w:P.w,at:me.at||0,dd:me.dead>0?1:null,k:(performance.now()/500|0)%1e6,a:this.log.length?this.log:null,H:this.isHost?packW():null};this.r.presence(o).catch(()=>{})}
}
const packKeys=(o,n)=>{let s='';for(let i=0;i<n;i+=5){let v=0;for(let j=0;j<5;j++)if(o[i+j])v|=1<<j;s+=v.toString(32)}return s.replace(/0+$/,'')};
const readKeys=(s,n)=>{const o={};if(typeof s==='string')for(let i=0;i<s.length&&i*5<n;i++){const v=parseInt(s[i],32)||0;for(let j=0;j<5;j++)if(v>>j&1)o[i*5+j]=1}return o};
function packW(){const H={ep:W.ep,sd:W.sd,d:W.d,t:r1(W.t),f:r1(W.f),l:W.l,st:W.st,tr:packKeys(W.tr,900),ch:packKeys(W.ch,D.chests.length),nd:packKeys(W.nd,D.nodes.length),
   dr:W.dr.map(o=>[o.id,r1(o.x),r1(o.z)]),an:W.an.map(a=>[a.id,a.k,r1(a.x),r1(a.z),r1(a.r),Math.ceil(a.hp),a.s]),sg:W.sg?[r1(W.sg.x),r1(W.sg.z),r1(W.sg.r),W.sg.s]:0,bl:W.bl,un:W.un,ev:W.ev.slice(-9),es:W.es,ak:W.ak};
  while(H.ev.length>3&&JSON.stringify(H).length>3500)H.ev.shift();return H}
const arr=(a,n)=>Array.isArray(a)?a.slice(0,n).filter(Array.isArray):[];
function readW(h){const sd=num(h.sd,0,2e9)|0,first=!W.ready||sd!==W.sd;
  if(first){W=newW();W.sd=sd;W.ready=1;buildWorld();restoreP(sd)}
  W.ep=num(h.ep,0,1e6);W.d=num(h.d,1,1e6);const t=num(h.t,0,FULL);if(Math.abs(t-W.t)>.8)W.t=t;W.f=num(h.f,0,100);W.l=num(h.l,0,7)|0;W.st=[num(h.st&&h.st[0],0,1e4),num(h.st&&h.st[1],0,1e4)];W.un=num(h.un,0,7)|0;
  W.tr=readKeys(h.tr,900);W.ch=readKeys(h.ch,D.chests.length);W.nd=readKeys(h.nd,D.nodes.length);
  W.dr=arr(h.dr,40).map(a=>({id:num(a[0],0,1e9),x:num(a[1]),z:num(a[2])}));
  const old=new Map(W.an.map(a=>[a.id,a]));W.an=arr(h.an,20).map(a=>{const o=old.get(a[0])||{x:num(a[2]),z:num(a[3]),r:num(a[4])};return Object.assign(o,{id:num(a[0],0,1e9),k:num(a[1],0,2)|0,nx:num(a[2]),nz:num(a[3]),nr:num(a[4]),hp:num(a[5],0,500),s:num(a[6],0,9)|0})});
  if(Array.isArray(h.sg)){const g=W.sg||{x:num(h.sg[0]),z:num(h.sg[1]),r:0};Object.assign(g,{nx:num(h.sg[0]),nz:num(h.sg[1]),nr:num(h.sg[2]),s:num(h.sg[3],0,3)|0});W.sg=g}else W.sg=null;
  W.bl=arr(h.bl,40).map(b=>[num(b[0],0,1e9),num(b[1],3,8)|0,num(b[2]),num(b[3]),num(b[4])]);
  W.ak=h.ak&&typeof h.ak==='object'?Object.fromEntries(Object.entries(h.ak).slice(0,12).map(([k,v])=>[k,num(v,0,1e9)])):{};
  W.es=num(h.es,0,1e9);const ev=arr(h.ev,12);if(net.evSeen===null){net.evSeen=num(h.es,0,1e9);return}
  for(const e of ev)if(num(e[0],0,1e9)>net.evSeen){net.evSeen=e[0];onEvent(e.slice(1))}
}
const fixIds=()=>{W.id=1+Math.max(W.id||0,...W.dr.map(o=>o.id),...W.an.map(o=>o.id),...W.bl.map(o=>o[0]))}; // ids stay unique after a new host or a loaded save
function emitEv(...e){W.ev.push([++W.es,...e]);if(W.ev.length>12)W.ev.shift();if(net)net.evSeen=W.es;onEvent(e)}

// ---------- host simulation ----------
const lightR=()=>W.f>0?6.5+W.f*.085:0;
const wolfR=()=>Math.max(6.5,lightR()); // wolves never enter this circle, even when the fire is out
const isNight=()=>W.t>=DAY;
function people(){const l=[{id:myId,x:me.x,z:me.z,dead:me.dead>0}];for(const [id,o] of others)l.push({id,x:o.tx,z:o.tz,dead:o.dead});return l}
function hostDo(who,a){
  const [k,x,y,z,r]=a;
  if(k==='chop'){const t=D.trees[x|0];if(!t||W.tr[t.i])return;t.hp=(t.hp??3)-(y===2?2:1);if(t.hp<=0){t.hp=3;W.tr[t.i]=1;for(let i=0;i<3;i++)W.dr.push({id:W.id++,x:t.x+Math.sin(i*2.1+t.r)*1.3,z:t.z+Math.cos(i*2.1+t.r)*1.3});while(W.dr.length>27)W.dr.shift();emitEv('fall',who,t.i)}}
  else if(k==='hit'){const an=W.an.find(o=>o.id===x);if(!an)return;an.hp-=num(y,0,120);an.mad=who;an.madT=12;if(an.hp<=0){W.an=W.an.filter(o=>o!==an);emitEv('kill',who,an.k,r1(an.x),r1(an.z))}}
  else if(k==='stag'){if(W.sg&&W.sg.s!==2){W.sg.hp=(W.sg.hp||0)+num(x,0,120);if(W.sg.hp>=80){W.sg.hp=0;W.sg.s=2;W.sg.fl=7}}}
  else if(k==='catch'){const an=W.an.find(o=>o.id===x&&o.k===1);if(an){W.an=W.an.filter(o=>o!==an);emitEv('rab',who)}}
  else if(k==='drop'){const i=W.dr.findIndex(o=>o.id===x);if(i>=0){W.dr.splice(i,1);emitEv('get',who,0)}}
  else if(k==='node'){const n=D.nodes[x|0];if(n&&!W.nd[x|0]){W.nd[x|0]=1;emitEv('get',who,n.k?2:1)}}
  else if(k==='open'){if(!D.chests[x|0]||W.ch[x|0])return;W.ch[x|0]=1;const own=num(y,0,63)|0,left=[0,1,2,3,4].filter(i=>!(own>>i&1));emitEv('loot',who,left.length?left[Math.random()*left.length|0]:5)}
  else if(k==='feed'){const n=num(x,0,30)|0;W.f+=n*Math.max(5,12-W.l);let fills=0;while(W.f>=100&&W.l<7){W.l++;W.f=Math.max(40,W.f-100);fills++}W.f=Math.min(100,W.f);if(fills)emitEv('grow',W.l,fills);else emitEv('fed',who)}
  else if(k==='stock'){W.st[0]=Math.min(999,W.st[0]+(num(x,0,30)|0));W.st[1]=Math.min(999,W.st[1]+(num(y,0,30)|0))}
  else if(k==='build'){const b=B[x|0];if(!b||W.st[0]<b.w||W.st[1]<b.s||(b.u&&W.un&b.u))return;if(!b.u){if(W.bl.length>=32)return emitEv('full',who);W.bl.push([W.id++,x|0,r1(num(y)),r1(num(z)),r1(num(r))])}else W.un|=b.u;W.st[0]-=b.w;W.st[1]-=b.s;emitEv('built',who,x|0)}
  else if(k==='unbuild'){const i=W.bl.findIndex(o=>o[0]===x);if(i>=0){const b=B[W.bl[i][1]];W.st[0]+=b.w>>1;W.st[1]+=b.s>>1;W.bl.splice(i,1)}}
}
function pushOut(o,rad,walls=true){ // trees, walls, furniture
  for(const t of near(D.grid,o.x,o.z)){if(W.tr[t.i])continue;const q=rad+.38*t.s,d=dist(o.x,o.z,t.x,t.z);if(d<q&&d>.001){o.x=t.x+(o.x-t.x)/d*q;o.z=t.z+(o.z-t.z)/d*q}}
  const cir=(x,z,q)=>{const d=dist(o.x,o.z,x,z);if(d<q+rad&&d>.001){o.x=x+(o.x-x)/d*(q+rad);o.z=z+(o.z-z)/d*(q+rad)}};
  cir(0,0,1.6);cir(D.shop.x,D.shop.z,1.5);cir(D.rack.x,D.rack.z,.6);D.chests.forEach(c=>{if(Math.abs(c.x-o.x)<3)cir(c.x,c.z,.55)});
  for(const r of D.rocks)if(Math.abs(r.x-o.x)<3)cir(r.x,r.z,r.s*.75);
  if(walls)for(const b of W.bl){const c=B[b[1]];if(c.k==='wall'){const ux=Math.cos(b[4]),uz=-Math.sin(b[4]),u=clamp((o.x-b[2])*ux+(o.z-b[3])*uz,-1.65,1.65);cir(b[2]+ux*u,b[3]+uz*u,.28)}else if(c.r)cir(b[2],b[3],c.r*.75)}
}
let spawnT=3;
function hostTick(dt){
  const pp=people(),live=pp.filter(p=>!p.dead),night=isNight(),R0=RAD(W.l);
  W.t+=dt;W.f=Math.max(0,W.f-dt*(night?.2:.1));
  if(W.t>=FULL){W.t-=FULL;W.d++;W.sg=null;for(const i in W.tr)if(Math.random()<.4&&!pp.some(p=>dist(p.x,p.z,D.trees[i].x,D.trees[i].z)<4)&&!W.bl.some(b=>dist(b[2],b[3],D.trees[i].x,D.trees[i].z)<3))delete W.tr[i];D.nodes.forEach((n,i)=>{if(!n.k||W.d%3===0)delete W.nd[i]});if(W.d%3===0)W.ch={};emitEv('day',W.d)}
  // stag
  if(night&&!W.sg&&W.t>DAY+7&&W.t<FULL-12){const p=live[Math.random()*live.length|0]||{x:0,z:0};const a=Math.random()*TAU;let x=p.x+Math.cos(a)*30,z=p.z+Math.sin(a)*30;const q=Math.hypot(x,z);if(q>R0-2){x*=(R0-2)/q;z*=(R0-2)/q}W.sg={x,z,r:0,s:0,cd:0};emitEv('stag')}
  if(W.sg){const g=W.sg,L=lightR();let tg=null,bd=1e9;for(const p of live){const d=dist(p.x,p.z,g.x,g.z)+(Math.hypot(p.x,p.z)<L?25:0);if(d<bd){bd=d;tg=p}}
    let tx=g.x,tz=g.z,sp=5.35;if(g.s===2||W.t>FULL-9){g.fl=(g.fl||0)-dt;const q=Math.hypot(g.x,g.z)||1;tx=g.x/q*(R0+4);tz=g.z/q*(R0+4);sp=7.5;if(g.s===2&&g.fl<=0)g.s=0}
    else if(tg){const d=dist(tg.x,tg.z,g.x,g.z);g.s=d<14&&!(L&&Math.hypot(tg.x,tg.z)<L)?1:0;tx=tg.x;tz=tg.z;if(g.s===0)sp=3.6;if(d<1.9){tx=g.x;tz=g.z}}
    const d=dist(tx,tz,g.x,g.z);if(d>.1){let nx=g.x+(tx-g.x)/d*sp*dt,nz=g.z+(tz-g.z)/d*sp*dt;const q=Math.hypot(nx,nz);if(L&&q<L+1.2){const a=Math.atan2(nz,nx)+dt*.22;nx=Math.cos(a)*(L+1.2);nz=Math.sin(a)*(L+1.2);if(q<L-1){nx=g.x*(1+dt);nz=g.z*(1+dt)}}g.x=nx;g.z=nz;pushOut(g,.6,false)}
    g.r=tg&&g.s!==2?Math.atan2(tg.x-g.x,tg.z-g.z):Math.atan2(tx-g.x,tz-g.z)}
  // spawns
  if((spawnT-=dt)<0){spawnT=4;const c=[0,0,0];W.an.forEach(a=>c[a.k]++);const want=[Math.min(6,1+(W.d>2?1:0)+(W.l>>1)+(night?2:0)+(pp.length>2?1:0)),4+(W.l>>1),W.l<2?0:1+(W.l>4?1:0)+(night?1:0)];
    for(const k of[1,0,2])if(c[k]<want[k]&&W.an.length<MAXA&&!(k===0&&W.d===1&&W.t<45)){const p=pp[Math.random()*pp.length|0];for(let i=0;i<12;i++){const a=Math.random()*TAU,q=(k===1?14:26)+Math.random()*16,x=p.x+Math.cos(a)*q,z=p.z+Math.sin(a)*q;if(Math.hypot(x,z)>R0-3||Math.hypot(x,z)<14||pp.some(o=>dist(o.x,o.z,x,z)<(k===1?10:22)))continue;W.an.push({id:W.id++,k,x,z,r:0,hp:AN[k].hp,s:0,tx:x,tz:z,cd:0});break}}
    W.an=W.an.filter(a=>pp.some(p=>dist(p.x,p.z,a.x,a.z)<70))}
  for(const a of W.an){const A=AN[a.k];a.cd-=dt;a.madT=(a.madT||0)-dt;let tg=null,bd=a.madT>0?40:A.aggro+(night&&a.k!==1?5:0);for(const p of live){if(a.k===0&&Math.hypot(p.x,p.z)<wolfR())continue;const d=dist(p.x,p.z,a.x,a.z);if(d<bd){bd=d;tg=p}}
    if(a.k!==1)for(const b of W.bl)if(b[1]===6){const d=dist(b[2],b[3],a.x,a.z);if(d<9&&d<bd-3){tg=null;a.tx=b[2]+1.6;a.tz=b[3];a.cd=1}}
    let sp=1.3;a.s=0;
    if(tg&&a.k===1){a.tx=a.x+(a.x-tg.x)*2+Math.sin(a.id+W.t)*3;a.tz=a.z+(a.z-tg.z)*2+Math.cos(a.id+W.t)*3;sp=A.sp;a.s=1}
    else if(tg){a.tx=tg.x;a.tz=tg.z;sp=A.sp;a.s=1;if(bd<A.reach){sp=0;a.s=2;a.r=Math.atan2(tg.x-a.x,tg.z-a.z)}}
    else if(a.cd<0){a.cd=3+Math.random()*4;a.tx=a.x+(Math.random()-.5)*14;a.tz=a.z+(Math.random()-.5)*14}
    const d=dist(a.tx,a.tz,a.x,a.z);if(d>.5&&sp){a.x+=(a.tx-a.x)/d*sp*dt;a.z+=(a.tz-a.z)/d*sp*dt;a.r=angLerp(a.r,Math.atan2(a.tx-a.x,a.tz-a.z),dt*7);if(sp<2&&!a.s)a.s=3}
    pushOut(a,a.k===2?.7:.4);const q=Math.hypot(a.x,a.z);if(q>R0-1.5){a.x*=(R0-1.5)/q;a.z*=(R0-1.5)/q;if(a.k===1)a.x+=dt*3}
    if(a.k===0&&q<wolfR()){const e=Math.min(wolfR(),q+9*dt)/(q||1);a.x*=e;a.z*=e}
    for(const o of W.an)if(o!==a){const e=dist(o.x,o.z,a.x,a.z);if(e<1.1&&e>.01){a.x+=(a.x-o.x)/e*dt*2;a.z+=(a.z-o.z)/e*dt*2}}}
}

// ---------- events seen by everyone ----------
const LOOT=['גרזן אדום חזק!','רובה!','שוטגן!','שק של 15 מקומות!','שק של 25 מקומות!'];
const ownMask=()=>(P.own>>1&1)|(P.own>>2&1)<<1|(P.own>>3&1)<<2|(P.cap>=15?8:0)|(P.cap>=25?16:0);
function giveLoot(i){if(i<3){P.own|=2<<i;setW(i+1)}else if(i<5)P.cap=Math.max(P.cap,i===3?15:25);else{P.coin+=4;P.meat+=3}toast(i<5?'מצאתם '+LOOT[i]:'מצאתם 4 מטבעות ו־3 אוכל',true)}
function onEvent([k,a,b,x,z]){const mine=a===myId;
  if(k==='fall'){const t=D.trees[b|0];if(t){if(!V.tr[t.i]||W.tr[t.i])fallTree(t);if(dist(t.x,t.z,me.x,me.z)<30)sfx.fall()}if(mine)count('tree')}
  else if(k==='kill'){puff(num(x),num(z));if(mine){P.meat+=3;toast(`הבסתם ${b===1?'ארנב':b===2?'דוב':'זאב'}: קיבלתם 3 אוכל`);sfx.pick();count('kill');if(b===1)count('rab')}}
  else if(k==='rab'){if(mine){P.meat+=3;toast('תפסתם ארנב: קיבלתם 3 אוכל');sfx.pick();count('rab')}}
  else if(k==='get'){if(!mine)return;if(b===0){P.wood++;sfx.pick()}else if(b===1){P.screw++;sfx.pick();count('screw')}else{P.coin++;sfx.coin();toast('מצאתם מטבע');count('coin')}pend.clear()}
  else if(k==='loot'){if(mine){giveLoot(b|0);sfx.open();count('chest')}}
  else if(k==='fed'){sfx.fire()}
  else if(k==='grow'){sfx.fire();sfx.grow();toast(a>=7?'שבע הדלקות! האש הנצחית בוערת והיער כולו שלכם':`100%! העולם מתרחב (${a} מתוך 7)`,true);count('fill',num(b,1,7,1))}
  else if(k==='day'){toast('יום '+a,true);count('night')}
  else if(k==='stag'){toast('אייל הצללים יצא מהיער. הישארו באור!');sfx.stag()}
  else if(k==='built'){sfx.build();if(mine){toast('נבנה: '+B[b|0].n);count('build');if(b===0)count('map');if(b===6)count('snow')}else toast('חבר בנה: '+B[b|0].n)}
  else if(k==='full'&&mine)toast('אין מקום לעוד רהיטים. פרקו משהו קודם');
  hud(true)}
const puffs=[];function puff(x,z,c='#ffffff',n=9){for(let i=0;i<n;i++){const m=new T.Mesh(GEO.d,new T.MeshBasicMaterial({color:c,transparent:true}));m.position.set(x,hgt(x,z)+.7,z);S.add(m);const a=Math.random()*TAU;puffs.push({m,t:0,vx:Math.cos(a)*2.5,vz:Math.sin(a)*2.5,vy:1+Math.random()*2.5})}}

// ---------- local player ----------
const inp={mx:0,mz:0,jump:0,hit:0},keys={};let pend=new Set(),pendT=0,hurtT={};
const bagN=()=>P.wood+P.screw;
function setW(i){if(P.own>>i&1){P.w=i;hud(true)}}
function hurt(n,src){if(me.dead>0||me.safe>0)return;P.hp-=n;$('hurt').style.opacity=1;setTimeout(()=>$('hurt').style.opacity=0,120);sfx.hurt();if(P.hp<=0){P.hp=0;me.dead=5;P.wood=0;P.screw=0;place=null;$('dead').hidden=false;closeOv()}hud(true)}
function attack(){
  if(me.cd>0||me.dead>0||P.w<0||mode!=='game')return;const w=WEAPONS[P.w];me.cd=w.cd;me.sw=1;me.at=(me.at||0)+1;
  if(w.gun){sfx.gun();const fx=Math.sin(yaw),fz=Math.cos(yaw);let best=null,bs=1e9;const all=W.an.map(a=>({o:a,x:a.x,z:a.z}));if(W.sg)all.push({o:'stag',x:W.sg.x,z:W.sg.z});
    for(const a of all){const dx=a.x-me.x,dz=a.z-me.z,d=Math.hypot(dx,dz);if(d>w.rng)continue;const c=(dx*fx+dz*fz)/(d||1),lim=P.w===3?.86:.955;if(c<lim&&d>2.5)continue;const s=d*(1.2-c)*(1);if(s<bs){bs=s;best=a}}
    const ex=best?best.x:me.x+fx*w.rng*.7,ez=best?best.z:me.z+fz*w.rng*.7;me.r=Math.atan2(ex-me.x,ez-me.z);tracer(ex,ez);
    if(best){if(best.o==='stag')net.act('stag',w.dmg);else{const d=dist(me.x,me.z,ex,ez);net.act('hit',best.o.id,P.w===3?Math.round(w.dmg*clamp(1.3-d/15,.35,1)):w.dmg);best.o.pop=1}setTimeout(sfx.hit,60);puff(ex,ez,'#ffd9a0',4)}return}
  let best=null,bd=3.1;for(const a of W.an){const d=dist(a.x,a.z,me.x,me.z);if(d<bd+(a.k===2?.7:0)){bd=d;best=a}}
  let tr=null;if(!best){let td=2.7;for(const t of near(D.grid,me.x,me.z)){if(W.tr[t.i])continue;const d=dist(t.x,t.z,me.x,me.z)-.4;if(d<td){td=d;tr=t}}}
  const st=!best&&W.sg&&dist(W.sg.x,W.sg.z,me.x,me.z)<3.4,g=best||(st?W.sg:tr);if(g)me.r=Math.atan2(g.x-me.x,g.z-me.z);
  setTimeout(()=>{if(mode!=='game')return;if(best){net.act('hit',best.id,w.dmg);best.pop=1;sfx.hit();puff(best.x,best.z,'#fff',3)}else if(st){net.act('stag',w.dmg);sfx.hit()}else if(tr){net.act('chop',tr.i,w.chop);if(!W.tr[tr.i])shake.push({t:tr,k:.35});sfx.chop();puff(tr.x,tr.z,'#c08a55',3)}else sfx.swing()},150)}
const shake=[],tracers=[];
function tracer(x,z){const a=new T.Vector3(me.x,me.y+1.15,me.z),b=new T.Vector3(x,hgt(x,z)+1,z),m=new T.Mesh(GEO.b,new T.MeshBasicMaterial({color:'#ffe9a8',transparent:true}));m.position.copy(a).lerp(b,.5);m.scale.set(.05,.05,a.distanceTo(b));m.lookAt(b);S.add(m);tracers.push({m,t:0})}
function eat(){if(me.dead>0)return;if(P.meat<1){toast('אין אוכל. צודו חיות או תפסו ארנבים');sfx.no();return}if(P.fd>97&&P.hp>97){toast('אתם שבעים');return}P.meat--;const tb=W&&W.bl.some(b=>b[1]===5&&dist(b[2],b[3],me.x,me.z)<4);P.fd=Math.min(100,P.fd+(tb?38:25));P.hp=Math.min(100,P.hp+(tb?20:12));sfx.eat();hud(true)}
function useTarget(){
  if(mode!=='game'||me.dead>0||place)return null;const d=(x,z)=>dist(x,z,me.x,me.z);
  if(!(P.own&1)&&d(D.rack.x,D.rack.z)<3.2)return{t:'קחו גרזן ותיק',f(){P.own|=1;P.cap=Math.max(P.cap,8);setW(0);sfx.open();toast('יש לכם גרזן ותיק! עכשיו לחטוב עצים');count('gear')}};
  const c=D.chests.findIndex((c,i)=>!W.ch[i]&&d(c.x,c.z)<2.8);if(c>=0)return{t:'פתחו את התיבה',f(){net.act('open',c,ownMask())}};
  if(d(D.shop.x,D.shop.z)<4.6)return{t:'החנות של הינשופה',f:openShop};
  const rb=W.an.find(a=>a.k===1&&d(a.x,a.z)<2.3);if(rb)return{t:'תפסו את הארנב',f(){net.act('catch',rb.id)}};
  if(Math.hypot(me.x,me.z)<5)return{t:'המדורה',f:openFire};
  const b=W.bl.find(b=>d(b[2],b[3])<1.9);if(b)return{t:'פרקו '+B[b[1]].n,f(){net.act('unbuild',b[0]);sfx.build()},soft:1};
  return null}
let use=null,place=null;
function startPlace(i){closeOv();place={i,r:Math.round(yaw/(Math.PI/4))*(Math.PI/4),g:bk(PROPS[B[i].k]())};place.g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.6}});WLD.add(place.g)}
function endPlace(ok){if(!place)return;const p=place;if(ok){const x=p.g.position.x,z=p.g.position.z;if(Math.hypot(x,z)<3.4||Math.hypot(x,z)>RAD(W.l)-2){toast('אי אפשר להניח כאן');sfx.no();return}net.act('build',p.i,x,z,p.r)}WLD.remove(p.g);place=null}

function moveMe(dt){
  let ix=inp.mx,iz=inp.mz;if(keys.KeyW||keys.ArrowUp)iz=1;if(keys.KeyS||keys.ArrowDown)iz=-1;if(keys.KeyD||keys.ArrowRight)ix=1;if(keys.KeyA||keys.ArrowLeft)ix=-1;
  let l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;l=1}if(me.dead>0||launching||!$('ov').hidden)l=0;
  const slow=mode==='game'&&P.fd<=0?.75:1,sp=6.1*slow;me.sp=lerp(me.sp,l,Math.min(1,dt*10));
  if(l>.08){const fx=Math.sin(yaw),fz=Math.cos(yaw),dx=fx*iz-fz*ix,dz=fz*iz+fx*ix;me.x+=dx*sp*dt;me.z+=dz*sp*dt;if(me.sw<=.2)me.r=angLerp(me.r,Math.atan2(dx,dz),Math.min(1,dt*12))}
  if(mode==='game'){pushOut(me,.35);const q=Math.hypot(me.x,me.z),R0=V.rad-1.2;if(q>R0){me.x*=R0/q;me.z*=R0/q;if(!me.edge||performance.now()-me.edge>6000){me.edge=performance.now();toast('ערפל קפוא. מלאו את המדורה כדי להרחיב את העולם')}}}
  else{const q=Math.hypot(me.x,me.z);if(q>24){me.x*=24/q;me.z*=24/q}const d=dist(me.x,me.z,0,3);if(d<1.9&&d>.01){me.x=me.x/d*1.9;me.z=3+(me.z-3)/d*1.9}}
  let g=hgt(me.x,me.z);me.pad=0;if(mode==='lobby')for(const p of PADS)if(dist(p.x,p.z,me.x,me.z)<2.25){g+=.23;me.pad=p.n}
  if((inp.jump||keys.Space)&&!me.air&&!(me.dead>0)&&!launching&&$('ov').hidden){me.vy=8.2;me.air=true;sfx.jump()}
  if(me.air){me.vy-=22*dt;me.y+=me.vy*dt;if(me.y<=g&&me.vy<0){me.y=g;me.air=false;me.vy=0}}else me.y=g;
}
function gameMe(dt){
  me.cd-=dt;me.safe-=dt;
  if(me.dead>0){me.dead-=dt;if(me.dead<=0){me.dead=0;P.hp=70;P.fd=Math.max(P.fd,45);me.x=0;me.z=-4;me.safe=5;$('dead').hidden=true;hud(true)}return}
  P.fd=Math.max(0,P.fd-dt*.2);const rest=W.bl.some(b=>[3,4,8].includes(b[1])&&dist(b[2],b[3],me.x,me.z)<2.4)&&me.sp<.1;
  if(P.fd<=0){me.st=(me.st||0)+dt;if(me.st>4){me.st=0;hurt(4)}}else if(P.fd>35)P.hp=Math.min(100,P.hp+dt*(rest?4:.7));
  if(inp.hit||keys.KeyF)attack();
  const now=performance.now();
  for(const a of W.an)if(a.s===2&&dist(a.x,a.z,me.x,me.z)<AN[a.k].reach+.7&&me.y-hgt(me.x,me.z)<1.3&&now>(hurtT[a.id]||0)){if(!hurtT[a.id]){hurtT[a.id]=now+450;continue}hurtT[a.id]=now+1250;a.bite=1;hurt(AN[a.k].dmg)}
  if(W.sg&&W.sg.s===1&&dist(W.sg.x,W.sg.z,me.x,me.z)<2.7&&now>(hurtT.sg||0)){hurtT.sg=now+1700;W.sg.bite=1;hurt(24)}
  if((pendT-=dt)<0){pendT=.14;if(pend.size&&now-pend.t>1500)pend.clear();
    if(P.cap){const full=bagN()+pend.size>=P.cap;const tryGet=(k,id,x,z)=>{if(dist(x,z,me.x,me.z)>1.9||pend.has(k+id))return false;if(full&&k!=='c'){if(!me.fm||now-me.fm>5000){me.fm=now;toast('התיק מלא. חזרו למדורה')}return true}pend.add(k+id);pend.t=now;net.act(k==='d'?'drop':'node',id);return true};
      let done=false;for(const o of W.dr)if(tryGet('d',o.id,o.x,o.z)){done=true;break}
      if(!done)for(let i=0;i<D.nodes.length;i++){const n=D.nodes[i];if(!W.nd[i]&&tryGet(n.k?'c':'n',i,n.x,n.z))break}}
    use=useTarget();const u=$('use');u.hidden=!use;if(use){const b=u.firstChild;if(b.textContent!==use.t)b.textContent=use.t;b.className=use.soft?'':'go'}}
}

// ---------- drawing the live world ----------
const tmplA=[];function animalM(k){if(!tmplA[k]){tmplA[k]=makeAnimal(k);tmplA[k].userData={}}const m=tmplA[k].clone();m.L=m.children.slice(1);return m}
function drawWorld(dt,t){
  if(V.lv!==W.l)cullTrees();V.rad=lerp(V.rad,RAD(W.l),Math.min(1,dt*.8));V.mist.scale.set(V.rad,1,V.rad);V.mist.material.color.copy(S.fog.color).lerp(new T.Color(1,1,1),.25);
  for(const x of D.trees)if(!!W.tr[x.i]!==V.tr[x.i])setTree(x);
  for(let i=shake.length;i--;){const s=shake[i];s.k-=dt;setTree(s.t,s.k>0?Math.sin(s.k*40)*s.k*.16:0);if(s.k<=0)shake.splice(i,1)}
  for(let i=V.fall.length;i--;){const f=V.fall[i];f.t+=dt;f.p.rotation.x=Math.min(1.5,f.t*f.t*1.9);if(f.t>1.3)f.p.position.y-=dt*1.5;if(f.t>2.2){WLD.remove(f.p);V.fall.splice(i,1)}}
  V.nodes.forEach((m,i)=>{const n=D.nodes[i];m.visible=!W.nd[i]&&Math.abs(n.x-me.x)<70&&Math.abs(n.z-me.z)<70;if(m.visible){m.rotation.y=t*1.6+i;m.position.y=hgt(n.x,n.z)+.12+Math.sin(t*2.5+i)*.08}});
  V.chests.forEach((m,i)=>{m.lid.rotation.x=lerp(m.lid.rotation.x,W.ch[i]?-1.9:0,Math.min(1,dt*6));m.visible=Math.hypot(D.chests[i].x,D.chests[i].z)<V.rad+25});
  const L=lightR();V.fire.tick(t,W.f/100);V.disc.scale.setScalar(Math.max(.01,L*1.15));V.glowM.opacity=.1+.42*sky.n;V.ring.scale.setScalar(Math.max(.01,L));V.ring.material.opacity=L?.15+.5*sky.n:0;
  const sync=(map,list,make,upd)=>{const s=new Set();for(const o of list){const id=o.id??o[0];s.add(id);let m=map.get(id);if(!m){m=make(o);map.set(id,m);WLD.add(m)}upd(m,o)}for(const [id,m] of map)if(!s.has(id)){WLD.remove(m);map.delete(id)}};
  sync(V.dr,W.dr,()=>bk(PROPS.log()),(m,o)=>{m.position.set(o.x,hgt(o.x,o.z)+Math.abs(Math.sin(t*2+o.id))*.12,o.z);m.rotation.y=o.id*1.3});
  sync(V.bl,W.bl,o=>{const m=bk(PROPS[B[o[1]].k]());m.g0=0;return m},(m,o)=>{m.g0=Math.min(1,m.g0+dt*3);m.position.set(o[2],hgt(o[2],o[3]),o[3]);m.rotation.y=o[4];m.scale.setScalar(m.g0*(1+Math.sin(m.g0*Math.PI)*.2)||.01)});
  const h=net.isHost,k=Math.min(1,dt*9);
  const legs=(m,o,sp,f)=>m.L.forEach((l,i)=>l.rotation.x=Math.sin(t*f+(i===1||i===2?Math.PI:0))*sp);
  sync(V.an,W.an,o=>animalM(o.k),(m,o)=>{if(!h){o.x=lerp(o.x,o.nx??o.x,k);o.z=lerp(o.z,o.nz??o.z,k);o.r=angLerp(o.r,o.nr??o.r,k)}o.pop=Math.max(0,(o.pop||0)-dt*5);o.bite=Math.max(0,(o.bite||0)-dt*3);
    m.position.set(o.x,hgt(o.x,o.z)+(o.k===1&&o.s===1?Math.abs(Math.sin(t*11+o.id))*.45:o.k===1&&o.s===3?Math.abs(Math.sin(t*6+o.id))*.2:0),o.z);m.rotation.set(o.s===2?Math.sin(t*9)*.12-o.bite*.3:0,o.r,0);m.scale.setScalar(1+o.pop*.18);legs(m,o,o.s===1?.8:o.s===3?.35:.03,o.s===1?13:6)});
  if(W.sg){const g=W.sg;if(!V.sg){V.sg=animalM(3);WLD.add(V.sg)}if(!h){g.x=lerp(g.x,g.nx??g.x,k);g.z=lerp(g.z,g.nz??g.z,k);g.r=angLerp(g.r,g.nr??g.r,k)}g.bite=Math.max(0,(g.bite||0)-dt*2.5);V.sg.position.set(g.x,hgt(g.x,g.z),g.z);V.sg.rotation.set(g.bite*.35,g.r,0);legs(V.sg,g,g.s?.75:.35,g.s?10:5);if(Math.random()<dt*7){puff(g.x+Math.random()-.5,g.z+Math.random()-.5,'#262b52',1)}}else if(V.sg){WLD.remove(V.sg);V.sg=null}
  if(place){const x=me.x+Math.sin(yaw)*3.4,z=me.z+Math.cos(yaw)*3.4;place.g.position.set(x,hgt(x,z)+.03,z);place.g.rotation.y=place.r}
  V.rack.visible=true;
}

// ---------- sky ----------
const sky={n:0},C=s=>new T.Color(s),SK={dt:C('#5fa8d6'),dh:C('#e6f0f6'),st:C('#6a5a9c'),sh:C('#ffb08a'),nt:C('#0a1033'),nh:C('#27406f')};
function drawSky(dt,t){
  let n,g;if(mode==='lobby'){n=.72;g=.35}else{const x=W.t;n=x<14?1-smooth(-6,14,x):smooth(DAY-14,DAY+10,x);if(x<14)n=lerp(1,0,smooth(0,14,x));g=Math.max(1-Math.abs(x-DAY+3)/20,1-Math.abs(x-7)/12,0)}
  sky.n=n;const a=skyM.uniforms.a.value,b=skyM.uniforms.b.value;a.copy(SK.dt).lerp(SK.nt,n).lerp(SK.st,g*.55);b.copy(SK.dh).lerp(SK.nh,n).lerp(SK.sh,g*.7);
  S.fog.color.copy(b);S.fog.near=lerp(26,12,n);S.fog.far=lerp(105,72,n);if(mode==='lobby'){S.fog.near=20;S.fog.far=90}
  hemi.intensity=lerp(.62,.42,n);hemi.color.set('#e2eeff').lerp(C('#6f8fe0'),n);hemi.groundColor.set('#9fb0d4').lerp(C('#2a3566'),n);sun.intensity=lerp(.5,.26,n);sun.color.set('#fff0d6').lerp(C('#a9c4ff'),n);
  starM.opacity=n;moon.material.opacity=n;aurM.opacity=n*(.75+.2*Math.sin(t*.4));aurT.offset.x=Math.sin(t*.03)*.06;
  skyG.position.set(cam.position.x,0,cam.position.z);
  const sx=mode==='game'&&n<.5?lerp(-26,26,W.t/DAY):-22;sun.position.set(me.x+sx,me.y+44,me.z+(n<.5?-18:34));sun.target.position.set(me.x,me.y,me.z);
  const fp=mode==='lobby'?.8:W.f/100;glow.position.set(0,2.6,mode==='lobby'?3:0);glow.intensity=fp<=0?0:(.6+1.3*n)*(.55+.45*fp)*(1+.07*Math.sin(t*13)+.05*Math.sin(t*7.3));glow.distance=mode==='lobby'?26:14+lightR()*1.3;
  const p=snowG.attributes.position;for(let i=0;i<SN;i++){const j=i*3;snowP[j+1]-=dt*(1.5+i%5*.25);snowP[j]+=dt*Math.sin(t*.6+i)*.5;const w=(v,s)=>((v%s)+s)%s;p.array[j]=cam.position.x-25+w(snowP[j]-cam.position.x,50);p.array[j+1]=me.y-2+w(snowP[j+1],24);p.array[j+2]=cam.position.z-25+w(snowP[j+2]-cam.position.z,50)}p.needsUpdate=true;
  if(wind)wind.gain.value=muted?0:.05+.06*n;
}
function drawCam(dt){const d=innerHeight>innerWidth?7.4:6.4,h=me.y+1.75,cp=Math.cos(pit);let k=d;if(mode==='game')for(let s=1.5;s<d;s+=.5){const x=me.x-Math.sin(yaw)*cp*s,z=me.z-Math.cos(yaw)*cp*s;if(h+Math.sin(pit)*s<hgt(x,z)+.4){k=s;break}}
  cam.position.set(me.x-Math.sin(yaw)*cp*k,Math.max(h+Math.sin(pit)*k,hgt(me.x-Math.sin(yaw)*cp*k,me.z-Math.cos(yaw)*cp*k)+.35),me.z-Math.cos(yaw)*cp*k);cam.lookAt(me.x,h+.25,me.z);const c=R.domElement;TM.see.value.set(c.width,c.height,k,1)}

// ---------- HUD ----------
$('bSkin').innerHTML=ic('shirt');$('bQuest').innerHTML=ic('quest');$('bMenu').innerHTML=ic('menu');$('bX').innerHTML=ic('x');$('bJump').innerHTML=ic('jump');
const sndI=()=>$('bSnd').innerHTML=ic(muted?'mute':'snd');sndI();
const last={};const html=(id,h)=>{if(last[id]!==h){last[id]=h;$(id).innerHTML=h}},hide=(id,v)=>{const e=$(id);if(e.hidden!==v)e.hidden=v};
function hud(){
  const g=mode==='game';['stats','quest','slots','fire'].forEach(i=>hide(i,!g));hide('bHit',!g);hide('bEat',!g);hide('ltitle',g);hide('day',!g);hide('bQuest',!g);
  if(!g){['mini','comp','clock','use','cross','place'].forEach(i=>hide(i,true));return}
  html('day','יום '+W.d);html('fire',`${ic('flame')}<i><b style="width:${Math.ceil(W.f)}%"></b></i><span>${Math.ceil(W.f)}%</span><span>${W.l}/7</span>`);
  hide('clock',!(W.un&4));if(W.un&4){const s=Math.max(0,Math.ceil((isNight()?FULL:DAY)-W.t));html('clock',`${isNight()?'בוקר':'לילה'} בעוד ${s/60|0}:${String(s%60).padStart(2,'0')}`)}
  html('stats',`<div style="color:#ff8a94">${ic('heart')}<span class="bar"><b style="width:${Math.ceil(P.hp)}%;background:#ff5a6a"></b></span></div><div style="color:#ffc98a">${ic('meat')}<span class="bar"><b style="width:${Math.ceil(P.fd)}%;background:#f0a040"></b></span></div>`+(P.cap?`<div>${ic('bag')}${bagN()}/${P.cap}</div><div style="color:#e8b988">${ic('log')}<span>${P.wood}</span><span style="color:#c4d0e6">${ic('screw')}</span><span style="color:#c4d0e6">${P.screw}</span></div>`:'')+`<div style="color:#ffd34d">${ic('coin')}${P.coin}</div>`);
  const q=quest(P.q);html('quest',`<b>משימה</b>${qText(q)}${q[1]>1?` <span dir="ltr">${Math.max(0,qHave())}/${q[1]}</span>`:''}`);
  html('slots',[0,1,2,3].filter(i=>P.own>>i&1).map(i=>`<button data-w="${i}" aria-label="${WEAPONS[i].n}" aria-pressed="${i===P.w}" style="color:${i===1?'#ff6a5a':'#fff'}">${ic(['axe','axe','gun','shot'][i])}</button>`).join(''));
  html('bHit',ic(P.w>1?(P.w===2?'gun':'shot'):'axe'));html('bEat',ic('meat')+`<span>${P.meat}</span>`);
  hide('mini',!(W.un&1));hide('comp',!(W.un&2));hide('cross',!(P.w>1));hide('place',!place);
}
function drawMap(cv,full){const g=cv.getContext('2d'),s=cv.width,c=s/2,vis=full?RAD(W.l)+6:38,k=c/vis,ox=full?0:me.x,oz=full?0:me.z,X=x=>c-(x-ox)*k,Y=z=>c-(z-oz)*k;
  g.fillStyle='#b9c9e2';g.fillRect(0,0,s,s);g.fillStyle='#eff5fc';g.beginPath();g.arc(X(0),Y(0),RAD(W.l)*k,0,TAU);g.fill();
  g.fillStyle='#3d7f70';for(const t of D.trees){if(W.tr[t.i]||t.q>RAD(W.l))continue;const x=X(t.x),y=Y(t.z);if(x>0&&y>0&&x<s&&y<s){g.beginPath();g.arc(x,y,Math.max(1.8,k*.8),0,TAU);g.fill()}}
  g.fillStyle='#ffb35c66';g.beginPath();g.arc(X(0),Y(0),lightR()*k,0,TAU);g.fill();
  const u=s/(full?60:26),dot=(x,z,col,r=1)=>{g.fillStyle='#141d3d';g.beginPath();g.arc(X(x),Y(z),u*r+u*.35,0,TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(X(x),Y(z),u*r,0,TAU);g.fill()};
  dot(0,0,'#ff7a45',1.3);dot(D.shop.x,D.shop.z,'#a45cc0',1.2);D.chests.forEach((o,i)=>{if(!W.ch[i]&&Math.hypot(o.x,o.z)<RAD(W.l))dot(o.x,o.z,'#4fb0b5',.8)});W.bl.forEach(b=>{g.fillStyle='#8a4f35';g.fillRect(X(b[2])-u*.4,Y(b[3])-u*.4,u*.8,u*.8)});
  for(const o of others.values())dot(o.x,o.z,'#fff',.9);
  g.save();g.translate(X(me.x),Y(me.z));g.rotate(-yaw);g.fillStyle='#d8203a';g.strokeStyle='#fff';g.lineWidth=u*.35;g.beginPath();g.moveTo(0,-u*1.7);g.lineTo(u*1.1,u*1.2);g.lineTo(0,u*.6);g.lineTo(-u*1.1,u*1.2);g.closePath();g.stroke();g.fill();g.restore()}
$('comp').innerHTML='<svg viewBox="0 0 60 60"><g id="cn"><path d="M30 8l6 22H24z" fill="#ff5a6a"/><path d="M30 52l6-22H24z" fill="#f4f8ff"/><text x="30" y="8.5" text-anchor="middle" font-size="9" fill="#fff">צ</text></g><g id="cf"><path d="M30 1l4 6h-8z" fill="#ffb35c"/></g></svg>';

// ---------- sheets ----------
let ovDraw=null;
function openOv(title,draw){$('sheet').querySelector('h2').textContent=title;ovDraw=draw;$('ov').hidden=false;inp.mx=inp.mz=0;inp.hit=0;draw()}
function closeOv(){$('ov').hidden=true;ovDraw=null}
const body=$('body');
function rows(list){body.replaceChildren(...list.filter(Boolean))}
const el=(h,on)=>{const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstChild;if(on)e.onclick=on;return e};
let thumbs=null;
function mkThumbs(){thumbs=[];const r=new T.WebGLRenderer({alpha:true,antialias:true}),s=new T.Scene(),c=new T.PerspectiveCamera(25,1,.1,20);r.setSize(152,152);c.position.set(1.1,1.7,4.6);c.lookAt(0,1.02,0);s.add(new T.HemisphereLight(0xffffff,0x9fb0d4,.85));const d=new T.DirectionalLight(0xfff0d8,.6);d.position.set(2,4,4);s.add(d);SKINS.forEach((_,i)=>{const m=makeChar(i);s.add(m);r.render(s,c);thumbs.push(r.domElement.toDataURL());s.remove(m)});r.dispose();if(r.forceContextLoss)r.forceContextLoss()}
function openSkins(){if(!thumbs)mkThumbs();openOv('מי אתם ביער?',()=>{const g=(k)=>`<div class="grid">${SKINS.map((s,i)=>s.g===k?`<button data-s="${i}" aria-pressed="${i===mySkin}"><img src="${thumbs[i]}" alt="">${s.n}</button>`:'').join('')}</div>`;
  const box=el(`<div style="display:grid;gap:10px"><label for="nm">השם שלכם</label><input id="nm" maxlength="12" autocomplete="off" placeholder="שם השחקן"><h3>בנים</h3>${g('b')}<h3>בנות</h3>${g('g')}<h3>חיות</h3>${g('a')}</div>`);const n=box.querySelector('#nm');n.value=myName;n.oninput=()=>{myName=n.value.slice(0,12);saveMe()};
  box.onclick=e=>{const b=e.target.closest('[data-s]');if(b){mySkin=+b.dataset.s;saveMe();dress();sfx.pick();box.querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x===b))}};rows([box])})}
const cost=(w,s)=>`<span class="cost"><span>${ic('log')}${w}</span>${s?`<span>${ic('screw')}${s}</span>`:''}</span>`;
function openFire(){openOv('המדורה',()=>{const f=Math.ceil(W.f),full=W.l>=7;
  const give=n=>{n=Math.min(n,P.wood);if(!n){toast('אין לכם עצים בתיק');sfx.no();return}P.wood-=n;net.act('feed',n);count('feed',n);ovDraw&&ovDraw()};
  const b1=el(`<button class="go">${ic('flame')}עץ אחד לאש</button>`,()=>give(1)),b2=el(`<button class="go">${ic('flame')}כל העצים לאש (${P.wood})</button>`,()=>give(P.wood));b1.disabled=b2.disabled=!P.wood;
  const b3=el(`<button>${ic('log')}הכניסו עצים (${P.wood})</button>`,()=>{const n=P.wood;P.wood=0;net.act('stock',n,0);sfx.build();ovDraw&&ovDraw()}),b4=el(`<button>${ic('screw')}הכניסו ברגים (${P.screw})</button>`,()=>{const n=P.screw;P.screw=0;net.act('stock',0,n);sfx.build();ovDraw&&ovDraw()});b3.disabled=!P.wood;b4.disabled=!P.screw;
  const r1_=el('<div class="row"></div>'),r2=el('<div class="row"></div>');r1_.append(b1,b2);r2.append(b3,b4);
  const g=el(`<div class="grid">${B.map((b,i)=>{const has=b.u&&W.un&b.u;return`<button data-b="${i}" ${has||W.st[0]<b.w||W.st[1]<b.s?'disabled':''}>${ic(b.k)}<span>${b.n}</span>${has?'<span>כבר יש</span>':cost(b.w,b.s)}</button>`}).join('')}</div>`);
  g.onclick=e=>{const b=e.target.closest('[data-b]');if(!b||b.disabled)return;const i=+b.dataset.b;if(B[i].u){net.act('build',i,0,0,0);setTimeout(()=>ovDraw&&ovDraw(),250)}else startPlace(i)};
  rows([el(`<p>${full?'שבע ההדלקות הושלמו. שמרו שהאש לא תכבה.':`האש על ${f}%. מלאו ל־100% כדי להרחיב את העולם. הושלמו ${W.l} מתוך 7.`}</p>`),r1_,el(`<h3>לוח הבנייה: יש במחסן ${W.st[0]} עצים ו־${W.st[1]} ברגים</h3>`),r2,g])})}
const SHOP=[{n:'3 אוכל',c:2,i:'meat',f(){P.meat+=3}},{n:'4 עצים למחסן',c:3,i:'log',f(){net.act('stock',4,0)}},{n:'4 ברגים למחסן',c:3,i:'screw',f(){net.act('stock',0,4)}},{n:'תחבושת',c:3,i:'heart',f(){P.hp=100}},{n:'שק 15',c:8,i:'bag',h:()=>P.cap>=15,f(){P.cap=15}},{n:'שק 25',c:14,i:'bag',h:()=>P.cap>=25,f(){P.cap=25}},{n:'גרזן אדום',c:12,i:'axe',h:()=>P.own&2,f(){P.own|=2;setW(1)}},{n:'רובה',c:16,i:'gun',h:()=>P.own&4,f(){P.own|=4;setW(2)}},{n:'שוטגן',c:20,i:'shot',h:()=>P.own&8,f(){P.own|=8;setW(3)}}];
function openShop(){openOv('החנות של הינשופה',()=>{const g=el(`<div class="grid">${SHOP.map((s,i)=>{const h=s.h&&s.h();return`<button data-i="${i}" ${h||P.coin<s.c?'disabled':''}>${ic(s.i)}<span>${s.n}</span><span class="cost">${h?'כבר יש':`<span style="color:#ffd34d">${ic('coin')}${s.c}</span>`}</span></button>`}).join('')}</div>`);
  g.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;const s=SHOP[b.dataset.i];P.coin-=s.c;s.f();sfx.coin();toast('קניתם: '+s.n);count('buy');ovDraw&&ovDraw()};
  rows([el(`<p>"הוּ־הוּ! מטבעות נוצצים קונים אצלי הכול." יש לכם ${P.coin} מטבעות.</p>`),g])})}
function openQuests(){openOv('משימות',()=>{const l=[];for(let i=Math.max(0,P.q-2);i<P.q+5;i++){const q=quest(i),d=i<P.q;l.push(el(`<div class="q ${d?'done':''}"><span>${qText(q)}${i===P.q&&q[1]>1?` (${Math.max(0,qHave())} מתוך ${q[1]})`:''}</span><span class="cost" style="color:#ffd34d">${d?'הושלם':`${ic('coin')}${q[2]}`}</span></div>`))}rows(l)})}
function openMap(){openOv('מפת העולם',()=>{const c=el('<canvas width="640" height="640"></canvas>');rows([c,el('<p>כתום: המדורה. סגול: החנות. טורקיז: תיבות סגורות. חץ אדום: אתם.</p>')]);drawMap(c,true)})}
function openMenu(){openOv('תפריט',()=>rows([el('<p>גוררים בצד שמאל כדי לזוז, וגוררים בשאר המסך כדי להסתכל. במחשב: WASD, עכבר, רווח לקפיצה, F למכה, E לפעולה ו־Q לאכילה.</p>'),mode==='game'?el('<p>המשחק נשמר לבד במכשיר הזה.</p>'):null,el('<button>'+(muted?'הפעלת צליל':'השתקת צליל')+'</button>',()=>{$('bSnd').click();ovDraw&&ovDraw()}),mode==='game'?el('<button class="go">חזרה למחנה השיגור</button>',()=>{closeOv();toLobby()}):null]))}

// ---------- save, launch ----------
function save(){if(mode!=='game'||!W||!W.ready)return;const w={...W,an:[],ev:[],ak:{},sg:null};store.set('gahelet.save',{W:w,P,x:r1(me.x),z:r1(me.z)})}
const saved=()=>{const s=store.get('gahelet.save');return s&&s.W&&s.P&&typeof s.W.sd==='number'?s:null};
function restoreP(sd){const s=saved();if(s&&s.W.sd===sd){P=Object.assign(newP(),s.P);me.x=num(s.x);me.z=num(s.z)}else{P=newP()}if(P.hp<=0)P.hp=70;meW=-2}
let launching=0,launchArg=null;
function launch(sv0,join){if(launching)return;audio();launching=.001;sfx.launch();
  const mates=padMates(),leader=!join;launchArg={sv0,join,leader};
  if(leader&&room&&me.pad>1){const id=newId();goSeen.add(id);const m=[myId,...mates.filter(k=>k!==myId)].slice(0,me.pad);goMsg={id,pad:me.pad,m,t:performance.now()};launchArg.join={id,leader:myId};netT=0}}
function arrive(){const {sv0,join,leader}=launchArg,r=join&&room?room:null;
  if(!leader&&!r){launching=0;goMsg=null;toast('החיבור נותק. נסו שוב');return}
  if(!r&&me.pad>1)toast('אתם לבד בעולם הזה: אין חיבור לחברים',true);
  clearOthers();mode='game';LOB.visible=false;WLD.visible=true;pend.clear();hurtT={};me.dead=0;me.x=(Math.random()-.5)*3;me.z=-5.5;me.y=14;me.vy=0;me.air=true;me.safe=6;yaw=0;pit=.3;
  if(leader||!r){W=Object.assign(newW(),sv0?sv0.W:{});W.ready=1;W.an=[];W.ev=[];W.ak={};fixIds();buildWorld();restoreP(W.sd);net=new Net(r,myId,join&&join.id)}
  else{W=newW();buildWorld();P=newP();net=new Net(r,join.leader,join.id);toast('מצטרפים למשחק…')}
  if(net.isHost)net.evSeen=W.es;saidLobby='';netT=0;if(room&&!r)room.presence({lb:null,go:null,pad:null}).catch(()=>{});launching=0;hud(true);
  if(P.q===0)setTimeout(()=>toast('הגרזן והתיק מחכים על הגזע שליד המדורה'),1600)}
function toLobby(){save();if(room)room.presence({gm:null,gid:null,go:null,a:null,H:null,k:null,w:null,at:null,dd:null}).catch(()=>{});net=null;goMsg=null;saidLobby='';clearOthers();endPlace();mode='lobby';WLD.visible=false;LOB.visible=true;me.x=0;me.z=-9;me.y=0;me.air=false;me.dead=0;yaw=0;$('dead').hidden=true;$('use').hidden=true;hud(true)}
let padSig='';
function joinGame(){const g=openGames()[0];if(!g||launching)return;launch(null,{id:g.id,leader:g.host})}
function campNet(){ // tells the player plainly whether friends can appear here
  const g=openGames()[0],n=[...others].length,b=$('bJoin');hide('bJoin',!g||!!launching);if(g){const t=g.who?`הצטרפו למשחק של ${g.who}`:'הצטרפו למשחק של חברים';if(b.textContent!==t)b.textContent=t}
  if(SITE){const x=`חדר ${room&&room.code}: `;$('bRoom').hidden=!!launching;const u=netState==='wait'||(room&&!online())?'מתחבר לחדר…':!room?'אתם משחקים לבד. כדי לשחק יחד פותחים חדר':n?x+(n===1?'יש איתכם עוד שחקן אחד':`יש איתכם עוד ${n} שחקנים`):room.away&&room.away()?x+'חבר יצא לרגע מהמשחק. מחכים שיחזור':performance.now()-roomAt<12000?x+'מחכים לחברים':x+'אין כאן עוד אף אחד. ודאו שאצל כולם אותו קוד ושהמשחק פתוח על המסך';if($('lnet').textContent!==u)$('lnet').textContent=u;const v=room?'קוד החדר':'משחק עם חברים';if($('bRoom').textContent!==v)$('bRoom').textContent=v;return}
  const t=netState==='wait'||(netState==='on'&&!online())?'מתחבר לחברים…':netState==='none'?'אתם משחקים לבד. מי שנכנס רק דרך קישור לא מתחבר לחברים: צריך הזמנה אישית וחשבון Claude':n?`מחובר. יש איתכם במחנה ${n===1?'עוד שחקן אחד':`עוד ${n} שחקנים`}`:'מחובר. אין כרגע עוד שחקנים במחנה';if($('lnet').textContent!==t)$('lnet').textContent=t}
function padPanel(){if(mode==='lobby')campNet();const s=mode==='lobby'&&me.pad&&!launching;if(!s){hide('pad',true);padSig='';return}
  const m=padMates(),sv0=saved(),on=netState==='on'&&online(),mates=me.pad>1&&m.length>1,sig=[me.pad,m.length,netState,on,!!sv0].join();if(sig===padSig)return;padSig=sig;const p=$('pad');p.hidden=false;
  p.querySelector('h2').textContent=me.pad===1?'שיגור לשחקן אחד':`${Math.min(m.length,me.pad)} מתוך ${me.pad} על המשטח`;
  p.querySelector('p').textContent=me.pad===1?'יוצאים ליער לבד. לחברים יש משטחים 2 עד 5.':mates?'מספיק שאחד לוחץ, וכולם משתגרים יחד.':on?'מחכים לחברים. כשהם יעמדו על המשטח הזה יופיע כאן "שיגור יחד". מי שמאחר יכול להצטרף גם אחרי השיגור.':netState==='off'?'עוד לא נכנסתם לחדר. לחצו למעלה על "משחק עם חברים", או צאו לבד.':netState==='none'?'במכשיר הזה אפשר לשחק רק לבד, כי אין חיבור לחברים.':'מתחבר לחברים…';
  $('padNew').className=me.pad===1||mates?'go':'';$('padNew').textContent=(me.pad===1?'שיגור':mates?'שיגור יחד':'לצאת בלי לחכות')+(sv0?' לעולם חדש':'');$('padOld').hidden=!sv0;if(sv0)$('padOld').textContent=(mates?'המשיכו יחד מיום ':'המשיכו מיום ')+num(sv0.W.d,1,1e6)}
$('bJoin').onclick=joinGame;if($('bRoom'))$('bRoom').onclick=openFriends;
$('padNew').onclick=()=>launch(null);$('padOld').onclick=()=>launch(saved());

// ---------- input ----------
const press=(id,dn,up)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();audio();try{e.setPointerCapture(v.pointerId)}catch(x){}dn()});for(const k of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(k,()=>up&&up())};
press('bJump',()=>inp.jump=1,()=>inp.jump=0);press('bHit',()=>{if(P.w<0)toast('קודם קחו גרזן ליד המדורה');inp.hit=1},()=>inp.hit=0);press('bEat',eat);
$('use').firstChild.onclick=()=>use&&use.f();$('pOk').onclick=()=>endPlace(true);$('pNo').onclick=()=>endPlace();$('pRot').onclick=()=>place&&(place.r+=Math.PI/4);
$('slots').onclick=e=>{const b=e.target.closest('[data-w]');if(b)setW(+b.dataset.w)};
$('bSkin').onclick=openSkins;$('bQuest').onclick=$('quest').onclick=openQuests;$('bMenu').onclick=openMenu;$('mini').onclick=openMap;$('bX').onclick=closeOv;$('ov').onclick=e=>{if(e.target===$('ov'))closeOv()};
$('bSnd').onclick=()=>{muted=!muted;saveMe();sndI();audio()};
{let id=null,ox,oy;const z=$('zone'),k=$('stick'),n=k.firstChild,off=()=>{id=null;inp.mx=inp.mz=0;n.style.transform='';k.style.left=k.style.top=k.style.bottom=''};
 z.onpointerdown=e=>{audio();if(id!==null)return;id=e.pointerId;ox=e.clientX;oy=e.clientY;z.setPointerCapture(id);k.style.left=ox-62+'px';k.style.top=oy-62+'px';k.style.bottom='auto'};
 z.onpointermove=e=>{if(e.pointerId!==id)return;let x=e.clientX-ox,y=e.clientY-oy;const l=Math.hypot(x,y)||1,m=Math.min(l,50);x=x/l*m;y=y/l*m;n.style.transform=`translate(${x}px,${y}px)`;inp.mx=x/50;inp.mz=-y/50};z.onpointerup=z.onpointercancel=e=>{if(e.pointerId===id)off()};
 let lk=null,lx,ly;const v=$('view');v.onpointerdown=e=>{audio();if(lk!==null)return;lk=e.pointerId;lx=e.clientX;ly=e.clientY;v.setPointerCapture(lk)};
 v.onpointermove=e=>{if(e.pointerId!==lk)return;yaw-=(e.clientX-lx)*.0062;pit=clamp(pit+(e.clientY-ly)*.0045,-.12,1.15);lx=e.clientX;ly=e.clientY};v.onpointerup=v.onpointercancel=e=>{if(e.pointerId===lk)lk=null};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Escape'){place?endPlace():closeOv();return}if(e.repeat)return;keys[e.code]=1;if(e.code==='Space'&&e.target===document.body)e.preventDefault();audio();if(e.code==='KeyE'&&$('ov').hidden){place?endPlace(true):use&&use.f()}if(e.code==='KeyQ'&&mode==='game')eat();if(e.code==='KeyR'&&place)place.r+=Math.PI/4;const d=+e.key;if(d>=1&&d<=4)setW(d-1)});
 addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;inp.hit=inp.jump=0;off();lk=null});document.addEventListener('contextmenu',e=>e.preventDefault())}
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?68:60;cam.updateProjectionMatrix()};addEventListener('resize',size);size();

// ---------- main loop ----------
let t=0,hudT=0,saveT=0,mapT=0,lastN=performance.now(),slow=0,frames=0;
function step(dt){
  t+=dt;moveMe(dt);
  if(launching){launching+=dt;me.y+=launching*launching*14*dt+(launching>.3?dt*6:0);me.r+=dt*(4+launching*8);me.air=true;$('white').style.opacity=clamp((launching-1)/.7,0,1);if(launching>1.8&&launchArg){try{arrive()}catch(e){console.error(e);launching=0;toLobby();toast('השיגור נכשל. נסו שוב')}launchArg=null}}else if(+$('white').style.opacity>0)$('white').style.opacity=Math.max(0,$('white').style.opacity-dt*1.6);
  if(mode==='game'){
    if(net.isHost){hostTick(dt)}else{W.t=Math.min(FULL,W.t+dt)}
    if(mode==='game'&&(W.ready))gameMe(dt);
    if((netT-=dt)<0){netT=.11;if(net.r){net.poll();if(net)net.send()}}
    if(net)drawWorld(dt,t);if((saveT+=dt)>8){saveT=0;save()}
  }else{if((netT-=dt)<0){netT=.12;lobbyNet()}lobFires.forEach(f=>f.tick(t,.8));PADS.forEach(p=>p.beam.material.opacity=lerp(p.beam.material.opacity,me.pad===p.n?.5:.3,dt*6))}
  for(const o of others.values()){const k=Math.min(1,dt*10),d=dist(o.x,o.z,o.tx,o.tz);o.x=lerp(o.x,o.tx,k);o.z=lerp(o.z,o.tz,k);o.y=lerp(o.y,o.ty,k);o.r=angLerp(o.r,o.tr,k);o.sw=Math.max(0,o.sw-dt*2.6);o.m.position.set(o.x,o.y,o.z);o.m.rotation.set(o.dead?-1.5:0,o.r,0);poseChar(o.m,t,clamp(d*2,0,1),o.sw,o.y>hgt(o.x,o.z)+.5,o.w>1)}
  me.sw=Math.max(0,me.sw-dt*2.6);const w=mode==='game'?P.w:-1;if(w!==meW){meW=w;hold(meM,w)}
  meM.position.set(me.x,me.y,me.z);meM.rotation.set(me.dead>0?-1.5:0,me.r,0);poseChar(meM,t,me.dead>0?0:me.sp,me.sw,me.air,w>1);
  for(let i=puffs.length;i--;){const p=puffs[i];p.t+=dt*1.7;p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y+=p.vy*dt;p.vy-=dt*4;p.m.scale.setScalar(.2*(1-p.t)+.02);if(p.t>1){S.remove(p.m);p.m.material.dispose();puffs.splice(i,1)}}
  for(let i=tracers.length;i--;){const p=tracers[i];p.t+=dt*8;p.m.material.opacity=1-p.t;if(p.t>1){S.remove(p.m);p.m.material.dispose();tracers.splice(i,1)}}
  drawCam(dt);drawSky(dt,t);
  if((hudT-=dt)<0){hudT=.2;hud();padPanel();if(mode==='game'&&W.un&2){$('cn').setAttribute('transform',`rotate(${yaw*180/Math.PI} 30 30)`);$('cf').setAttribute('transform',`rotate(${(yaw-Math.atan2(-me.x,-me.z))*180/Math.PI} 30 30)`)}}
  if(mode==='game'&&W.un&1&&(mapT-=dt)<0){mapT=.33;drawMap($('mini').firstChild,false)}
}
function quality(dt){if(dt>.034)slow++;if(++frames>=90){if(slow>50){if(R.shadowMap.enabled&&pr<=1.25){R.shadowMap.enabled=false;sun.castShadow=false;S.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true})}else if(pr>.8){pr=Math.max(.8,pr-.25);R.setPixelRatio(pr);size()}}slow=frames=0}}
function loop(n){if(!G.stop)requestAnimationFrame(loop);const dt=Math.min(.05,(n-lastN)/1000);lastN=n;if(dt>0){quality(dt);step(dt);R.render(S,cam)}}

G={step,render:()=>R.render(S,cam),get W(){return W},get P(){return P},get D(){return D},me,get net(){return net},get mode(){return mode},look(y,p){yaw=y;pit=p},launch,hud,openFire,openSkins,openShop,openMap,openQuests,closeOv,startPlace,endPlace,attack,others,inp,packW,info:()=>R.info.render,setNight:v=>W.t=v,joinGame,openGames,openFriends,toLobby,get netState(){return netState},get id(){return myId},loop(){G.stop=false;lastN=performance.now();requestAnimationFrame(loop)},stop:!!window.__still};
buildLobby();WLD.visible=false;dress();getRoom();hud(true);
const begin=()=>{const l=$('load');l.style.opacity=0;setTimeout(()=>l.remove(),500);if(!G.stop)requestAnimationFrame(loop)};
(document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(begin);
}
