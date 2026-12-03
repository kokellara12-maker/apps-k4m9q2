/* Cuerpo Total · motor 3D (Three.js): renderer compartido, luces, entorno, cámara orbital y utilidades */
(function(){
const T=THREE,TAU=Math.PI*2;
const CT3=window.CT3={B:{}};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function h3(x,y,z){const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)}
function n3(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf),L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h3(xi,yi,zi),h3(xi+1,yi,zi),u),L(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),L(L(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),L(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w)}
const fbm3=(x,y,z)=>n3(x,y,z)*.55+n3(x*2.1,y*2.1,z*2.1)*.3+n3(x*4.3,y*4.3,z*4.3)*.15;
const V3=(x,y,z)=>new T.Vector3(x,y,z);
Object.assign(CT3,{T,TAU,cl,rng,hash,n3,fbm3,V3});

/* ---------- materiales ---------- */
function gloss(c,o){return new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.27,metalness:0,clearcoat:1,clearcoatRoughness:.14},o||{}))}
function soft(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.58,metalness:0},o||{}))}
function glow(c,k){return new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k||1),toneMapped:false})}
function rimify(m,col,pw,k){const rc=new T.Color(col);m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:rc};sh.fragmentShader=sh.fragmentShader.replace(/void main\(\s*\)\s*\{/,'uniform vec3 rimC;\nvoid main(){').replace('#include <dithering_fragment>','gl_FragColor.rgb+=rimC*pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),'+(pw||2.4).toFixed(1)+')*'+(k||1).toFixed(2)+';\n#include <dithering_fragment>')};m.customProgramCacheKey=()=>'rim'+rc.getHexString()+pw+k;return m}
function memb(c,op,rim,o){const m=new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.18,metalness:0,clearcoat:1,transparent:true,opacity:op==null?.3:op,side:T.DoubleSide,depthWrite:false},o||{}));return rimify(m,rim==null?c:rim,2.2,1)}
Object.assign(CT3,{gloss,soft,glow,memb,rimify});

/* ---------- geometría ---------- */
function blob(r,amp,freq,seed,seg){const g=new T.SphereGeometry(1,seg||48,(seg||48)*.7|0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=fbm3(x*freq+seed,y*freq+seed*.7,z*freq-seed*.3)-.5,k=r*(1+n*amp);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}
function tube(pts,r,seg,rad,closed){const c=new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V3(p[0],p[1],p[2])),closed);return new T.TubeGeometry(c,seg||pts.length*6,r,rad||8,closed)}
function curveOf(pts){return new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V3(p[0],p[1],p[2])))}
const UP=V3(0,1,0);
function inst(geo,mat,list){const m=new T.InstancedMesh(geo,mat,list.length),d=new T.Object3D(),col=new T.Color();let hasC=false;
  list.forEach((o,i)=>{d.position.set(o.p[0],o.p[1],o.p[2]);d.quaternion.identity();if(o.rot)d.rotation.set(o.rot[0],o.rot[1],o.rot[2]);if(o.q)d.quaternion.copy(o.q);const s=o.s==null?1:o.s;Array.isArray(s)?d.scale.set(s[0],s[1],s[2]):d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(o.c!=null){col.set(o.c);m.setColorAt(i,col);hasC=true}});
  m.instanceMatrix.needsUpdate=true;if(hasC&&m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;return m}
let _cyl=null;
function bonds(list,mat,seg){const g=new T.CylinderGeometry(1,1,1,seg||10);const tmp=new T.Vector3();return inst(g,mat,list.map(o=>{const a=V3(...o.a),b=V3(...o.b),d=b.clone().sub(a),L=d.length();return{p:[(o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2,(o.a[2]+o.b[2])/2],q:new T.Quaternion().setFromUnitVectors(UP,d.clone().normalize()),s:[o.r||.12,L,o.r||.12],c:o.c}}))}
function cylAB(a,b,r,mat,seg){const A=V3(...a),B=V3(...b),d=B.clone().sub(A),L=d.length(),m=new T.Mesh(new T.CylinderGeometry(r,r,L,seg||10),mat);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize());return m}
function sph(r,mat,x,y,z,seg){const m=new T.Mesh(new T.SphereGeometry(r,seg||24,(seg||24)*.7|0),mat);m.position.set(x||0,y||0,z||0);return m}
function fib(n,R){const o=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),th=i*2.399963;o.push([Math.cos(th)*rr*R,y*R,Math.sin(th)*rr*R])}return o}
function label(txt,col,sz){const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.font='700 84px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='rgba(0,0,0,.55)';x.strokeText(txt,64,70);x.fillStyle=col||'#fff';x.fillText(txt,64,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false}));s.scale.setScalar(sz||.5);s.renderOrder=10;return s}
let _dot=null;function dotTex(){if(_dot)return _dot;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);_dot=new T.CanvasTexture(c);return _dot}
function halo(col,size,op){const s=new T.Sprite(new T.SpriteMaterial({map:dotTex(),color:col,transparent:true,opacity:op==null?.8:op,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(size);return s}
function pts3(list,col,size,op){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list.flat(),3));return new T.Points(g,new T.PointsMaterial({color:col,size:size,map:dotTex(),transparent:true,opacity:op==null?.9:op,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true}))}
function stripeTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}
Object.assign(CT3,{blob,tube,curveOf,inst,bonds,cylAB,sph,fib,label,halo,pts3,stripeTex,UP,dotTex});

/* ---------- renderer / entorno ---------- */
let R=null,ENV=null;
function getR(){if(R)return R;R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.setClearColor(0x000000,0);R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.domElement.style.touchAction='none';makeEnv();return R}
function makeEnv(){const pm=new T.PMREMGenerator(R),s=new T.Scene(),g=new T.SphereGeometry(10,32,16),p=g.attributes.position,col=[];
  for(let i=0;i<p.count;i++){const y=p.getY(i)/10,c=new T.Color().setHSL(.62,.4,.1+Math.max(0,y)*.3+Math.max(0,-y)*.04);col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  [[4,6,4,0xffffff,4,5],[-7,3,2,0x9ab8ff,2,4],[1,-5,-6,0xffc8a0,1.6,4],[6,1,-5,0xffe8d0,1.5,3]].forEach(([x,y,z,c,k,sz])=>{const m=new T.Mesh(new T.PlaneGeometry(sz,sz),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)});
  ENV=pm.fromScene(s,.03).texture;pm.dispose()}

/* ---------- montaje ---------- */
CT3.mount=function(host,it,ALL){
  const r=getR(),cv=r.domElement;host.insertBefore(cv,host.firstChild);
  const scene=new T.Scene();scene.environment=ENV;
  const camera=new T.PerspectiveCamera(42,1,.02,300);scene.add(camera);
  scene.add(new T.HemisphereLight(0xdfe8ff,0x40302a,.55));
  const key=new T.DirectionalLight(0xfff2e4,2.1);key.position.set(3,5,4);scene.add(key);
  const rimL=new T.DirectionalLight(0x7aa4ff,1.1);rimL.position.set(-4,2,-5);scene.add(rimL);
  const fill=new T.PointLight(0xffd0b0,.8,0,0);camera.add(fill);fill.position.set(-.5,.3,.5);
  let B;
  try{B=build(it,ALL)}catch(e){console.error(it.id,e);B={root:new T.Group(),cam:{t:[0,0,0],d:4}}}
  scene.add(B.root);if(B.bg)host.style.background=B.bg;
  const cam=B.cam||{t:[0,0,0],d:4},S={th:B.th==null?.5:B.th,ph:B.ph==null?1.25:B.ph,d:cam.d*1.7,td:cam.d,tx:cam.t[0],ty:cam.t[1],tz:cam.t[2],vth:.0035,drag:false,idle:0,min:cam.min||cam.d*.25,max:cam.max||cam.d*2.4};
  let capEl=host.querySelector('.cap');if(!capEl){capEl=document.createElement('div');capEl.className='cap';host.appendChild(capEl)}capEl.textContent=B.cap||'';
  const size=()=>{const w=Math.max(10,host.clientWidth),h=Math.max(10,host.clientHeight||cv.clientHeight);r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  size();let ro=null;try{ro=new ResizeObserver(size);ro.observe(host)}catch(e){addEventListener('resize',size)}
  const ptr=new Map();let pd=0;
  cv.onpointerdown=e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);S.drag=true;S.idle=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(ptr.size===2){const a=[...ptr.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}};
  cv.onpointermove=e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId);
    if(ptr.size===2){ptr.set(e.pointerId,[e.clientX,e.clientY]);const a=[...ptr.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);S.td=cl(S.td*pd/Math.max(d,1),S.min,S.max);pd=d;return}
    S.th-=(e.clientX-o[0])*.008;S.ph=cl(S.ph-(e.clientY-o[1])*.008,.12,Math.PI-.12);ptr.set(e.pointerId,[e.clientX,e.clientY])};
  cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);if(!ptr.size){S.drag=false;S.idle=0}};
  cv.onwheel=e=>{e.preventDefault();S.td=cl(S.td*(1+e.deltaY*.001),S.min,S.max)};
  let raf=0,last=performance.now(),t0=last,dead=false;
  const loop=now=>{if(dead)return;if(!document.body.contains(cv)){dispose();return}
    const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;const t=Math.max(0,(now-t0)/1000);
    S.idle+=dt;if(!S.drag&&S.idle>1.2)S.th+=S.vth;
    S.d+=(S.td-S.d)*Math.min(1,dt*3.2);
    const sp=Math.sin(S.ph);camera.position.set(S.tx+S.d*sp*Math.sin(S.th),S.ty+S.d*Math.cos(S.ph),S.tz+S.d*sp*Math.cos(S.th));camera.lookAt(S.tx,S.ty,S.tz);
    if(B.upd)try{B.upd(t,dt,camera)}catch(e){console.error(it.id,e);B.upd=null}
    r.render(scene,camera);raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  function dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);if(ro)ro.disconnect();cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=cv.onwheel=null;
    scene.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{if(x.map&&x.map!==_dot)x.map.dispose();x.dispose()})})}
  return{dispose,state:S,scene,camera};
};
function build(it,ALL){const k=it.viz||'',B=CT3.B;
  if(k==='sil')return B.body(it,ALL);
  if(k.startsWith('tis_'))return B.tis(it);
  if(k.startsWith('cel_'))return B.cel(it);
  if(k.startsWith('org_'))return B.org(it);
  if(k.startsWith('mol_'))return B.mol(it);
  if(k.startsWith('atom:'))return B.atom(it);
  if(k.startsWith('part:'))return B.part(it);
  const g=new T.Group();g.add(sph(1,gloss(0x6aa0ff)));return{root:g,cam:{t:[0,0,0],d:4}}}
})();
