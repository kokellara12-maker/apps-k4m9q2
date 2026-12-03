/* Cuerpo Total · orgánulos, células y tejidos en 3D */
(function(){
const C=CT3,T=C.T,TAU=C.TAU,rng=C.rng,hash=C.hash,gloss=C.gloss,soft=C.soft,memb=C.memb,glow=C.glow,sph=C.sph,inst=C.inst,tube=C.tube,blob=C.blob,V3=C.V3,fib=C.fib,cl=C.cl;
const G=()=>new T.Group();
const BGC='radial-gradient(ellipse at 50% 40%,#16284a,#060912 78%)',BGO='radial-gradient(ellipse at 50% 40%,#1c2548,#070a14 78%)',BGT='radial-gradient(ellipse at 50% 40%,#3a2038,#0b0710 78%)';
function put(o,v){o.position.copy(v);return o}
function add(g,...o){o.forEach(x=>x&&g.add(x));return g}
function pos(o,x,y,z){o.position.set(x,y,z);return o}
function sc(o,x,y,z){o.scale.set(x,y==null?x:y,z==null?x:z);return o}
function mesh(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);if(x!=null)m.position.set(x,y,z);return m}
function walk(n,R,seed,step){const r=rng(seed),p=[],c=V3(0,0,0);for(let i=0;i<n;i++){const d=V3(r()-.5,r()-.5,r()-.5).normalize().multiplyScalar(step);c.add(d);if(c.length()>R)c.multiplyScalar(R/c.length()*.95);p.push(c.clone())}return p}

/* ============ ORGÁNULOS (reutilizables) ============ */
const O={};
O.mito=(o)=>{o=o||{};const g=G(),L=o.len||1.5,R=o.r||.62,r=rng(5);
  const outer=mesh(new T.CapsuleGeometry(R,L,20,40),memb(0xff9a5a,.3,0xffb080));outer.rotation.z=Math.PI/2;g.add(outer);
  const inner=mesh(new T.CapsuleGeometry(R*.82,L*.95,20,40),memb(0xffb98a,.35,0xff8a50));inner.rotation.z=Math.PI/2;g.add(inner);
  const cm=soft(0xff7a4a,{roughness:.4,side:T.DoubleSide,emissive:0x331105});
  for(let k=0;k<9;k++){const x=-L*.5-R*.3+k*(L+R*.6)/8.3,top=k%2===0,sh=new T.Shape(),w=R*.72;
    sh.moveTo(-w,top?R*.78:-R*.78);const n=14;for(let i=0;i<=n;i++){const u=i/n,a=u*Math.PI;sh.lineTo(-w+u*2*w,(top?1:-1)*(R*.78-Math.sin(a)*R*(1.2+.25*r())-.0))}sh.lineTo(w,top?R*.78:-R*.78);
    const geo=new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:12});geo.translate(0,0,-.022);geo.rotateY(Math.PI/2);const m=mesh(geo,cm,x,0,0);m.rotation.x=(r()-.5)*.5;g.add(m)}
  const sg=[];for(let i=0;i<40;i++)sg.push({p:[(r()-.5)*L*1.4,(r()-.5)*R*1.3,(r()-.5)*R*1.3],s:.035+r()*.03,c:0xffe08a});const atp=inst(new T.SphereGeometry(1,10,8),glow(0xffffff,1.3),sg);g.add(atp);
  const dn=mesh(new T.TorusGeometry(.12,.016,8,24),soft(0xcfd8ff),L*.25,-R*.35,R*.2);dn.rotation.y=1;g.add(dn);
  g.userData.atp=atp;g.userData.sp=sg;return g};
O.nucleo=(o)=>{o=o||{};const g=G(),R=o.r||1.15,r=rng(8);
  g.add(mesh(new T.SphereGeometry(R,48,36),memb(0x8a7aff,.22,0xa89aff)));
  g.add(mesh(new T.SphereGeometry(R*.985,48,36),memb(0x6a5ae0,.15,0x8a7aff)));
  const pl=[];fib(o.pores||70,R).forEach(p=>{const n=V3(...p).normalize(),q=new T.Quaternion().setFromUnitVectors(V3(0,0,1),n);pl.push({p,q,s:1})});
  const pg=inst(new T.TorusGeometry(R*.07,R*.02,8,16),gloss(0xd8d0ff),pl);g.add(pg);
  for(let k=0;k<(o.chrom||3);k++){const pts=walk(26,R*.7,k*7+3,R*.38);const m=mesh(tube(pts,R*.05,200,8),gloss(new T.Color().setHSL(.74+k*.05,.55,.55)));g.add(m)}
  const nu=mesh(new T.SphereGeometry(R*.26,28,20),soft(0x4a2a8a,{roughness:.45,emissive:0x140830}),R*.2,R*.1,-R*.1);g.add(nu);
  const gr=[];for(let i=0;i<60;i++)gr.push({p:[nu.position.x+(r()-.5)*R*.5,nu.position.y+(r()-.5)*R*.5,nu.position.z+(r()-.5)*R*.5],s:R*.03,c:0xb890ff});g.add(inst(new T.SphereGeometry(1,8,6),gloss(0xffffff),gr));
  g.userData.nu=nu;return g};
O.golgi=(o)=>{o=o||{};const g=G(),n=7,r=rng(3);
  for(let k=0;k<n;k++){const R=1.25-Math.abs(k-3)*.08,geo=new T.SphereGeometry(R,48,14,0,TAU,0,Math.PI/2.3),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i);const f=C.fbm3(x*3+k,z*3,k)*.18;p.setY(i,y*.28-.1+f*.3)}geo.computeVertexNormals();
    const col=new T.Color().setHSL(.08-k*.012,.8,.6-k*.015);const m=mesh(geo,gloss(col,{side:T.DoubleSide,roughness:.35}),0,-.55+k*.2+((k%2)*.02),0);m.rotation.set(Math.PI,0,0);m.scale.set(1,1,.8);g.add(m)}
  const v=[];for(let i=0;i<26;i++){const a=r()*TAU,Rr=1.35+r()*.5,y=-.5+r()*1.3;v.push({p:[Math.cos(a)*Rr,y,Math.sin(a)*Rr*.8],s:.05+r()*.07,c:i%2?0xffd070:0xff9a60})}
  const ves=inst(new T.SphereGeometry(1,16,12),gloss(0xffffff),v);g.add(ves);g.userData.v=v;g.userData.ves=ves;g.rotation.x=.15;return g};
O.re=(o)=>{o=o||{};const g=G(),rough=o.rough!==false,r=rng(4),n=6;
  if(rough){const dots=[];for(let k=0;k<n;k++){const y=-.9+k*.34;const geo=new T.PlaneGeometry(3.2,1.8,64,36),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),yy=p.getY(i);p.setZ(i,Math.sin(x*2.2+k)*.14+Math.sin(yy*3+k*2)*.08)}geo.computeVertexNormals();
      const m=mesh(geo,gloss(0x4ab0b8,{side:T.DoubleSide,roughness:.35}),0,y,0);m.rotation.x=-Math.PI/2;g.add(m);
      for(let i=0;i<70;i++){const x=(r()-.5)*3,z=(r()-.5)*1.7;dots.push({p:[x,y+Math.sin(x*2.2+k)*.14+Math.sin(-z*3+k*2)*.08+.05,z],s:.045,c:0xffb070})}}
    g.add(inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),dots))}
  else{const nodes=[];for(let i=0;i<22;i++)nodes.push(V3((r()-.5)*3,(r()-.5)*1.8,(r()-.5)*1.8));const bl=[],mat=gloss(0x6ad0a0);
    nodes.forEach((a,i)=>{nodes.map((b,j)=>[b.distanceTo(a),j]).sort((x,y)=>x[0]-y[0]).slice(1,3).forEach(([d,j])=>{if(j>i){const mid=a.clone().add(nodes[j]).multiplyScalar(.5).add(V3((r()-.5)*.3,(r()-.5)*.3,(r()-.5)*.3));g.add(mesh(tube([a,mid,nodes[j]],.055,12,8),mat))}})});
    nodes.forEach(p=>g.add(sph(.085,mat,p.x,p.y,p.z,12)))}
  return g};
O.ribo=(o)=>{o=o||{};const g=G(),big=mesh(blob(.62,.45,2.2,3,40),gloss(0xffa86a));big.position.set(0,-.1,0);big.scale.set(1.15,.85,1);const sm=mesh(blob(.42,.4,2.6,9,36),gloss(0xffd49a));sm.position.set(0,.55,.02);sm.scale.set(1.2,.6,.9);add(g,big,sm);
  g.add(mesh(tube([[-2,.33,0],[-.9,.33,.05],[.9,.36,-.05],[2,.33,0]],.035,60,8),gloss(0x7ad0ff)));
  const ch=[];for(let i=0;i<12;i++)ch.push({p:[-.1-i*.16,-.8-i*.07,.15*Math.sin(i)],s:.075,c:new T.Color().setHSL(i/12,.7,.6)});g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff),ch));
  g.add(mesh(tube([[0,-.5,.1],[-.05,-.62,.12],[-.1,-.8,.12],[-.4,-.9,.1],[-1,-1.2,.1],[-1.8,-1.3,0]],.04,50,6),gloss(0xffe08a)));return g};
O.lisosoma=()=>{const g=G(),r=rng(2);g.add(mesh(new T.SphereGeometry(1.1,40,30),memb(0x7ad88a,.28,0x9affaa)));const l=[];for(let i=0;i<70;i++){const p=fib(1,1)[0],q=[(r()-.5)*1.7,(r()-.5)*1.7,(r()-.5)*1.7];if(Math.hypot(...q)<.95)l.push({p:q,s:.06+r()*.09,c:new T.Color().setHSL(.1+r()*.5,.6,.6)})}g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff),l));g.userData.l=l;return g};
O.peroxi=()=>{const g=G(),r=rng(2);g.add(mesh(new T.SphereGeometry(1.1,40,30),memb(0x7aa0ff,.28,0x9ab8ff)));const c=mesh(new T.BoxGeometry(.7,.7,.7),gloss(0x3a3a6a,{roughness:.2,metalness:.5}));c.rotation.set(.4,.5,.2);g.add(c);const l=[];for(let i=0;i<40;i++){const q=[(r()-.5)*1.7,(r()-.5)*1.7,(r()-.5)*1.7];if(Math.hypot(...q)<.95&&Math.hypot(...q)>.55)l.push({p:q,s:.05+r()*.04,c:0xffd070})}g.add(inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),l));return g};
O.centro=()=>{const g=G(),r=rng(2);const cent=(rot)=>{const c=G();for(let k=0;k<9;k++){const a=k/9*TAU;for(let j=0;j<3;j++){const m=mesh(new T.CylinderGeometry(.045,.045,1.5,10),gloss(0x7ad8ff),Math.cos(a+j*.07)*.34-j*0+0,0,Math.sin(a+j*.07)*.34);m.position.x=(.34+j*.0)*Math.cos(a)+j*.04*Math.cos(a+1.5);m.position.z=(.34)*Math.sin(a)+j*.04*Math.sin(a+1.5);c.add(m)}}c.rotation.set(rot[0],rot[1],rot[2]);return c};
  const a=cent([Math.PI/2,0,0]);a.position.set(0,0,0);const b=cent([0,0,0]);b.position.set(0,.2,1.05);add(g,a,b);
  const cl2=[];for(let i=0;i<120;i++){const p=fib(1,1)[0],R=1.1+r()*.9,u=[r()-.5,r()-.5,r()-.5],l=Math.hypot(...u);cl2.push({p:[u[0]/l*R,u[1]/l*R,u[2]/l*R+.5],s:.05+r()*.04,c:0xb0b8d8})}g.add(inst(new T.SphereGeometry(1,8,6),soft(0xffffff),cl2));
  for(let i=0;i<14;i++){const a2=i/14*TAU;g.add(C.cylAB([0,0,.5],[Math.cos(a2)*2.4,Math.sin(a2*1.7)*1.8,.5+Math.sin(a2)*1.8],.012,glow(0x8ab0ff,.8),5))}return g};
O.micro=()=>{const g=G(),beads=[],r=rng(1),N=14,len=60;for(let j=0;j<N;j++){const a=j/N*TAU;for(let i=0;i<len;i++){beads.push({p:[(i-len/2)*.083+((j%3)*.03),Math.cos(a)*.36,Math.sin(a)*.36],s:.052,c:(i+j%2)%2?0x3fa9ff:0x7fdcff})}}g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff),beads));g.rotation.z=.1;return g};
O.actina=()=>{const g=G(),beads=[];for(let f=0;f<3;f++)for(let s=0;s<2;s++)for(let i=0;i<46;i++){const a=i*.62+s*Math.PI+f;beads.push({p:[(i-23)*.1+f*.05,-.7+f*.7+Math.cos(a)*.17,Math.sin(a)*.17+(f-1)*.4],s:.085,c:new T.Color().setHSL(.07+s*.04+f*.02,.85,.58)})}g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff),beads));g.rotation.z=.12;return g};
O.inter=()=>{const g=G();for(let k=0;k<5;k++){const y=(k-2)*.5,mats=gloss(new T.Color().setHSL(.3+k*.06,.55,.6));for(let s=0;s<3;s++){const pts=[];for(let i=0;i<=40;i++){const a=i*.55+s*TAU/3;pts.push(V3((i-20)*.12,y+Math.cos(a)*.08,Math.sin(a)*.08+Math.sin(i*.2+k)*.18))}g.add(mesh(tube(pts,.04,120,8),mats))}}return g};
O.citosol=()=>{const g=G(),r=rng(8),l=[];for(let i=0;i<260;i++)l.push({p:[(r()-.5)*5,(r()-.5)*3.2,(r()-.5)*3.2],s:.04+Math.pow(r(),3)*.2,c:new T.Color().setHSL(r(),.45,.6)});g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff,{transparent:true,opacity:.92}),l));
  for(let k=0;k<6;k++){const pts=[];let x=-2.5;for(let i=0;i<8;i++){pts.push(V3(x,(r()-.5)*3,(r()-.5)*3));x+=.7}g.add(mesh(tube(pts,.015,60,6),glow(0x7ab0ff,.7)))}
  for(let k=0;k<5;k++)g.add(pos(sph(.12,gloss(0xff9a60),0,0,0,12),(r()-.5)*4,(r()-.5)*2.5,(r()-.5)*2.5));g.userData.l=l;return g};
O.cilio=()=>{const g=G(),N=9;const ax=G();const mem=mesh(new T.CylinderGeometry(.5,.5,4,40,1,true),memb(0xc09aff,.2,0xd8c0ff));mem.rotation.z=Math.PI/2;ax.add(mem);
  const mt=gloss(0x7ad8ff);for(let k=0;k<N;k++){const a=k/N*TAU;[0,.08].forEach(d=>{const m=mesh(new T.CylinderGeometry(.05,.05,4,12),mt);m.rotation.z=Math.PI/2;m.position.set(0,Math.cos(a)*.32+d*Math.cos(a+1.6),Math.sin(a)*.32+d*Math.sin(a+1.6));ax.add(m)})}
  [-.05,.05].forEach(z=>{const m=mesh(new T.CylinderGeometry(.045,.045,4,12),gloss(0xffd070));m.rotation.z=Math.PI/2;m.position.z=z;ax.add(m)});ax.position.set(.9,0,0);ax.rotation.z=.12;g.add(ax);
  const cs=G();const mem2=mesh(new T.CylinderGeometry(.5,.5,.12,40),memb(0xc09aff,.35,0xd8c0ff));mem2.rotation.z=Math.PI/2;cs.add(mem2);
  for(let k=0;k<N;k++){const a=k/N*TAU;[0,.14].forEach(d=>{cs.add(mesh(new T.TorusGeometry(.055,.018,8,16),mt,0,Math.cos(a)*.32+d*Math.cos(a+1.6)*.8,Math.sin(a)*.32+d*Math.sin(a+1.6)*.8)).rotation.y=Math.PI/2});cs.add(C.cylAB([0,Math.cos(a)*.33,Math.sin(a)*.33],[0,Math.cos(a+.45)*.33*.4,Math.sin(a+.45)*.33*.4],.012,gloss(0xff9a60),4))}
  [-.05,.05].forEach(z=>{const t=mesh(new T.TorusGeometry(.05,.018,8,16),gloss(0xffd070),0,0,z);t.rotation.y=Math.PI/2;cs.add(t)});cs.position.set(-1.9,.0,0);cs.scale.setScalar(2.2);g.add(cs);return g};
O.flagelo=()=>{const g=G();const mat=gloss(0xffc070);const m=mesh(new T.BufferGeometry(),mat);g.add(m);const base=G();const mr=[0,1,2].map(i=>mesh(new T.TorusGeometry(.2-i*.02,.035,8,24),gloss(0x7ad8ff),-2.4,0,0));mr.forEach((t,i)=>{t.rotation.y=Math.PI/2;t.position.x=-2.4-i*.12});g.add(...mr);
  g.userData.upd=(t)=>{const pts=[];for(let i=0;i<=60;i++){const u=i/60,x=-2.4+u*5,amp=.12+u*.5;pts.push(V3(x,Math.sin(u*10-t*4)*amp*u,Math.cos(u*10-t*4)*amp*u*.5))}m.geometry.dispose();m.geometry=tube(pts,.06*(1-.55*0),120,10)};g.userData.upd(0);return g};
O.vesicula=()=>{const g=G(),r=rng(3);const mm=memb(0xff9a60,.35,0xffc090);const pl=new T.PlaneGeometry(5,3,50,30),p=pl.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-Math.exp(-(x*x+y*y)*1.3)*.9)}pl.computeVertexNormals();const m=mesh(pl,gloss(0xff9a60,{transparent:true,opacity:.55,side:T.DoubleSide,roughness:.25}));m.rotation.x=-Math.PI/2;m.position.y=-.2;g.add(m);
  g.add(mesh(new T.SphereGeometry(.85,40,30),memb(0xffb070,.4,0xffd0a0),0,.6,0));const c=[];for(let i=0;i<30;i++){const q=[(r()-.5)*1.3,(r()-.5)*1.3,(r()-.5)*1.3];if(Math.hypot(...q)<.65)c.push({p:[q[0],q[1]+.6,q[2]],s:.06,c:new T.Color().setHSL(.1+r()*.1,.7,.65)})}const cg=inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),c);g.add(cg);g.userData.c=c;g.userData.cg=cg;return g};
O.proteasoma=()=>{const g=G(),r=rng(4),cols=[0xff6a9a,0x6ac0ff,0x6ac0ff,0xff6a9a];
  for(let k=0;k<4;k++)for(let i=0;i<7;i++){const a=i/7*TAU+k*.2;g.add(pos(mesh(blob(.3,.25,2,i+k,24),gloss(cols[k])),Math.cos(a)*.62,(k-1.5)*.52,Math.sin(a)*.62))}
  [-1,1].forEach(s=>{for(let i=0;i<6;i++){const a=i/6*TAU;g.add(pos(mesh(blob(.26,.3,2,i,20),gloss(0xffd070)),Math.cos(a)*.5,s*1.7,Math.sin(a)*.5))}g.add(pos(sph(.5,gloss(0xffc050),0,0,0,20),0,s*2.05,0))});
  g.add(mesh(tube([[-2.5,2.6,.2],[-1,2.5,.2],[-.2,2.1,0],[0,1,0],[0,0,0],[0,-1,0]],.05,80,8),gloss(0x7ae890)));
  const pp=[];for(let i=0;i<8;i++)pp.push({p:[(r()-.5)*.6,-2.4-i*.3,(r()-.5)*.6],s:.07,c:0xa0f0b0});g.add(inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),pp));g.rotation.z=.25;return g};
O.membrana=(o)=>{o=o||{};const g=G(),r=rng(6),n=o.n||15,heads=[],tails=[];
  for(let x=0;x<n;x++)for(let z=0;z<n;z++)for(const s of[1,-1]){const ox=(x-n/2+.5)*.34+(r()-.5)*.05,oz=(z-n/2+.5)*.34+(r()-.5)*.05,y=s*.62;heads.push({p:[ox,y,oz],s:.15,c:s>0?0xffb070:0xff8a70});for(const dx of[-.05,.05])tails.push({a:[ox+dx,y-s*.12,oz],b:[ox+dx*1.6,s*.04,oz],r:.025,c:0xffe08a})}
  g.add(inst(new T.SphereGeometry(1,14,10),gloss(0xffffff),heads));g.add(C.bonds(tails,soft(0xffffff),6));
  const prot=(x,z,h)=>{const m=mesh(new T.CylinderGeometry(.3,.3,h,20),gloss(0x5aa8ff,{transparent:true,opacity:.92}),x,0,z);g.add(m);g.add(mesh(new T.TorusGeometry(.3,.05,8,20),gloss(0xa0d0ff),x,h/2,z)).rotation.x=Math.PI/2;g.add(mesh(new T.TorusGeometry(.3,.05,8,20),gloss(0xa0d0ff),x,-h/2,z)).rotation.x=Math.PI/2};prot(-1.2,.6,1.9);prot(.7,-1,1.9);
  for(let i=0;i<10;i++)g.add(pos(sph(.08,gloss(0xffd04a),0,0,0,10),(r()-.5)*4.2,(r()>.5?1:-1)*.52,(r()-.5)*4.2));
  return g};
O.uniones=()=>{const g=G(),r=rng(2);for(const s of[1,-1]){const m=mesh(new T.BoxGeometry(5,.35,3.2),gloss(s>0?0xb98aff:0x8ab8ff,{transparent:true,opacity:.55}),0,s*1.1,0);g.add(m)}
  for(let i=0;i<5;i++)for(const s of[1,-1])g.add(mesh(new T.CylinderGeometry(.09,.09,.9,12),gloss(0xffd070),-2+i*.9,0,-1.2+s*0)).position.z=-1.2+(i%2)*.3;
  for(let i=0;i<4;i++){const x=-1.8+i*1.2;const gj=G();for(let k=0;k<6;k++){const a=k/6*TAU;gj.add(pos(mesh(new T.CylinderGeometry(.07,.07,1.8,10),gloss(0x7ae0ff)),Math.cos(a)*.18,0,Math.sin(a)*.18))}gj.position.set(x,0,.6);g.add(gj)}
  for(const s of[1,-1]){const d=mesh(new T.CylinderGeometry(.45,.45,.1,24),gloss(0xff8a6a),1.7,s*.78,-.9);g.add(d);for(let k=0;k<6;k++)g.add(C.cylAB([1.7,s*.78,-.9],[1.7+(r()-.5)*1.6,s*1.7,-.9+(r()-.5)*1.8],.025,glow(0xff9a70,.8),5))}
  g.add(mesh(new T.BoxGeometry(2,.8,.05),gloss(0xffd070),1.7,0,-.9));g.rotation.x=.45;return g};

/* ============ función de escena de orgánulo ============ */
const OMAP={org_mito:()=>O.mito(),org_nucleo:(it)=>O.nucleo({pores:it.id==='env_nuclear'?30:70}),org_nucleolo:()=>{const g=G(),r=rng(4),l=[];fib(260,1).forEach(p=>{const R=Math.cbrt(r())*.95;l.push({p:[p[0]*R,p[1]*R,p[2]*R],s:.07+r()*.05,c:new T.Color().setHSL(.74+r()*.06,.5,.28+r()*.3)})});g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff),l));g.add(mesh(new T.SphereGeometry(1.05,32,24),memb(0xb090ff,.15,0xc8b0ff)));return g},
 org_cromatina:()=>{const g=G(),pts=[],N=14;for(let i=0;i<N;i++)pts.push(V3((i-N/2)*.5+.2,Math.sin(i*.9)*.6,Math.cos(i*.9)*.4));const cv=C.curveOf(pts);
   for(let i=0;i<N;i++){const p=cv.getPoint(i/(N-1)),t=cv.getTangent(i/(N-1)),core=G();for(let k=0;k<8;k++){const a=k/8*TAU;core.add(pos(sph(.1,gloss(new T.Color().setHSL(.02+k*.02,.75,.55)),0,0,0,12),Math.cos(a)*.17,(k%2?.07:-.07),Math.sin(a)*.17))}core.add(mesh(new T.CylinderGeometry(.13,.13,.2,16),gloss(0xff9a60,{transparent:true,opacity:.35})));core.position.copy(p);core.quaternion.setFromUnitVectors(C.UP,t);g.add(core);
     const w=[];for(let j=0;j<=36;j++){const a=j/36*TAU*1.7,y=(j/36-.5)*.18;w.push(V3(Math.cos(a)*.27,y,Math.sin(a)*.27))}const wm=mesh(tube(w,.03,60,6),gloss(0x6ac0ff));wm.position.copy(p);wm.quaternion.copy(core.quaternion);g.add(wm)}
   g.add(mesh(tube(pts,.026,120,6),gloss(0x6ac0ff)));g.rotation.z=.1;return g},
 org_cromosoma:()=>{const g=G(),mk=(rz,len,col)=>{const geo=new T.CapsuleGeometry(.24,len,12,24),p=geo.attributes.position,cs=[],r=rng(5);for(let i=0;i<p.count;i++){const y=p.getY(i),band=Math.sin(y*14+rz*3)>.2?1:.55;const c=new T.Color(col).multiplyScalar(band);cs.push(c.r,c.g,c.b)}geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));const m=mesh(geo,gloss(0xffffff,{vertexColors:true}));m.position.set(Math.sin(rz)*(len/2+.2),Math.cos(rz)*(len/2+.2),0);m.rotation.z=-rz;return m};
   [[.38,1.3,0xe07abd],[-.38,1.3,0xe07abd],[Math.PI-.3,1.0,0xe07abd],[Math.PI+.3,1.0,0xe07abd]].forEach(a=>g.add(mk(a[0],a[1],a[2])));g.add(sph(.28,gloss(0x7a5aff),0,0,0,20));g.scale.setScalar(.95);return g},
 org_re:(it)=>O.re({rough:it.id==='re_rugoso'}),org_golgi:()=>O.golgi(),org_ribo:()=>O.ribo(),org_lisosoma:()=>O.lisosoma(),org_peroxi:()=>O.peroxi(),org_centro:()=>O.centro(),org_micro:()=>O.micro(),org_actina:()=>O.actina(),org_inter:()=>O.inter(),org_citosol:()=>O.citosol(),org_cilio:()=>O.cilio(),org_flagelo:()=>O.flagelo(),org_vesicula:()=>O.vesicula(),org_proteasoma:()=>O.proteasoma(),org_membrana:()=>O.membrana(),org_uniones:()=>O.uniones()};
const OCAM={org_nucleolo:3.8,org_nucleo:4.4,org_mito:6.2,org_golgi:5.6,org_ribo:7,org_lisosoma:4.4,org_peroxi:4.4,org_centro:7,org_micro:9,org_actina:9,org_inter:9,org_citosol:8,org_cilio:11,org_flagelo:9,org_vesicula:7,org_proteasoma:10,org_membrana:9.5,org_uniones:8.5,org_cromatina:8.5,org_cromosoma:5.5,org_re:7.5};
const OCAP={org_mito:'Membrana externa, crestas internas y ATP (amarillo)',org_nucleo:'Envoltura con poros, cromatina y nucléolo',org_golgi:'Cisternas apiladas y vesículas',org_ribo:'Subunidades, ARNm y proteína naciente',org_micro:'Tubo de 13 protofilamentos de tubulina',org_actina:'Filamentos de actina: doble hélice de monómeros',org_membrana:'Bicapa lipídica con proteínas de canal',org_cilio:'Axonema 9+2 y corte transversal'};
C.B.org=function(it){const k=it.viz,g=(OMAP[k]||OMAP.org_citosol)(it),root=G();root.add(g);let t0=0;
  return{root,cam:{t:[0,0,0],d:OCAM[k]||5.5},cap:OCAP[k]||'',bg:BGO,th:.6,ph:1.2,
    upd(t,dt){if(g.userData.upd)g.userData.upd(t);if(g.userData.atp){g.userData.sp.forEach((s,i)=>{s.p[1]+=Math.sin(t*2+i)*.0016});const d=new T.Object3D();g.userData.sp.forEach((s,i)=>{d.position.set(s.p[0],s.p[1],s.p[2]);d.scale.setScalar(s.s);d.updateMatrix();g.userData.atp.setMatrixAt(i,d.matrix)});g.userData.atp.instanceMatrix.needsUpdate=true}
      if(g.userData.ves){const d=new T.Object3D();g.userData.v.forEach((s,i)=>{const a=t*.4+i;d.position.set(s.p[0]+Math.sin(a)*.08,s.p[1]+Math.cos(a*1.3)*.08,s.p[2]);d.scale.setScalar(s.s);d.updateMatrix();g.userData.ves.setMatrixAt(i,d.matrix)});g.userData.ves.instanceMatrix.needsUpdate=true}
      if(g.userData.cg){const d=new T.Object3D();g.userData.c.forEach((s,i)=>{const u=((t*.25+i*.07)%1);d.position.set(s.p[0]*(1+u*1.5),s.p[1]+u*1.8,s.p[2]*(1+u*1.5));d.scale.setScalar(s.s*(1-u*.4));d.updateMatrix();g.userData.cg.setMatrixAt(i,d.matrix)});g.userData.cg.instanceMatrix.needsUpdate=true}}}};
C.O=O;

/* ============ CÉLULAS ============ */
function cellBase(o){o=o||{};const g=G(),R=o.R||1.5,col=o.col||0x5aa8ff,r=rng(o.seed||7);
  const body=mesh(blob(R,o.amp==null?.12:o.amp,1.4,o.seed||3,56),memb(col,o.op==null?.26:o.op,o.rim==null?col:o.rim));body.scale.set(o.sx||1,o.sy||1,o.sz||1);g.add(body);
  const inside=(n,fn)=>{for(let i=0;i<n;i++){let p;do{p=[(r()-.5)*2*R*(o.sx||1),(r()-.5)*2*R*(o.sy||1),(r()-.5)*2*R*(o.sz||1)]}while(Math.hypot(p[0]/(R*(o.sx||1)),p[1]/(R*(o.sy||1)),p[2]/(R*(o.sz||1)))>.75);fn(p,i)}};
  return{g,R,r,inside,body}}
function fullCell(o){o=o||{};const{g,R,r,inside}=cellBase(o);
  const nu=O.nucleo({r:R*.38*(o.nuS||1),pores:30,chrom:2});nu.position.set(...(o.nuP||[R*.05,R*.05,0]));g.add(nu);
  const ml=[];inside(o.mito||7,(p,i)=>{const m=O.mito({len:.3,r:.14});m.scale.setScalar(R*.28);m.position.set(...p);m.rotation.set(r()*3,r()*3,r()*3);g.add(m)});
  const vs=[];inside(o.ves||26,(p,i)=>vs.push({p,s:.05+r()*.06,c:new T.Color(o.gran||0xffb070).offsetHSL((r()-.5)*.1,0,0)}));if(vs.length)g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff),vs));
  const rb=[];inside(110,(p)=>rb.push({p,s:.02,c:0xffd49a}));g.add(inst(new T.SphereGeometry(1,6,5),soft(0xffffff),rb));
  if(!o.noER){const re=O.re({rough:true});re.scale.setScalar(R*.2);re.position.set(R*-.35,R*-.1,R*.1);g.add(re)}
  const go=O.golgi();go.scale.setScalar(R*.2);go.position.set(R*.45,R*-.2,R*.15);g.add(go);
  const ly=O.lisosoma();ly.scale.setScalar(R*.1);ly.position.set(-R*.3,R*.45,R*.2);g.add(ly);
  return g}
const cellOpts={celgen:{col:0x5aa8ff},hepatocito:{col:0xc86a50,sx:1.1,sy:.95,sz:.95,gran:0xf0e0d0,ves:50,mito:12,rim:0xff9a80},osteoblasto:{col:0xd8b070,sx:1.1,sy:.9,gran:0xfff0c8},condrocito:{col:0x7ab0e8,sx:1,sy:1,gran:0xc8e8ff},cel_beta:{col:0xe8a0c8,gran:0xff5a9a,ves:60},queratinocito:{col:0xe8b090,sx:1.3,sy:.8,sz:1,gran:0xffd8b8},cel_madre:{col:0xa090ff,nuS:1.5,mito:3,ves:8},neumocito:{col:0x9ad0e8,sx:1.6,sy:.35,sz:1.3,ves:12,mito:3}};
const cellNames={cel_gen:1};
/* neurona y células ramificadas */
function branch(g,mat,p0,dir,len,rad,depth,r){if(depth<=0||rad<.01)return;const pts=[p0.clone()];let p=p0.clone(),d=dir.clone();for(let i=0;i<4;i++){d.add(V3((r()-.5)*.7,(r()-.5)*.7,(r()-.5)*.7)).normalize();p=p.clone().addScaledVector(d,len/4);pts.push(p)}g.add(mesh(tube(pts,rad,24,7),mat));
  const n=depth>1?2+((r()*2)|0):0;for(let i=0;i<n;i++)branch(g,mat,pts[2+(i%2)],d.clone().add(V3((r()-.5)*1.4,(r()-.5)*1.4,(r()-.5)*1.4)).normalize(),len*.72,rad*.66,depth-1,r);if(depth===1)g.add(sph(rad*1.5,mat,p.x,p.y,p.z,8))}
function neuron(o){o=o||{};const g=G(),r=rng(o.seed||11),mat=gloss(o.col||0xe0a0ff,{transparent:true,opacity:.85});
  const soma=mesh(blob(.6,.1,1.6,2,40),memb(o.col||0xd890ff,.45,0xffe0ff));g.add(soma);const nu=mesh(new T.SphereGeometry(.28,24,18),soft(0x5a3a9a,{emissive:0x180a30}));g.add(nu);const nl=mesh(new T.SphereGeometry(.09,16,12),soft(0xff7ab0));nl.position.set(.08,.04,.15);g.add(nl);
  for(let i=0;i<(o.dend||6);i++){const d=V3(Math.cos(i*1.1)*-.9-.3,Math.sin(i*2.1)*.9,Math.sin(i*1.7)*.6).normalize();branch(g,mat,d.clone().multiplyScalar(.55),d,.9*(o.sc||1),.065,3,r)}
  const ap=[V3(.5,0,0)];for(let i=1;i<=18;i++)ap.push(V3(.5+i*.34*(o.sc||1),Math.sin(i*.4)*.25,Math.cos(i*.5)*.2));
  g.add(mesh(tube(ap,.05,120,8),mat));
  for(let i=2;i<18;i+=2){const a=ap[i],b=ap[i+1]||ap[i],mid=a.clone().add(b).multiplyScalar(.5),dir=b.clone().sub(a),m=mesh(new T.CapsuleGeometry(.1,dir.length()*.55,6,14),gloss(0xfff0d0,{roughness:.35}));m.position.copy(mid);m.quaternion.setFromUnitVectors(C.UP,dir.normalize());g.add(m)}
  const end=ap[ap.length-1];for(let i=0;i<4;i++){const e=end.clone().add(V3(.5+r()*.4,(r()-.5)*1.1,(r()-.5)*1.1));g.add(mesh(tube([end,end.clone().lerp(e,.5).add(V3(0,.1,0)),e],.035,12,6),mat));g.add(sph(.09,gloss(0xffd070),e.x,e.y,e.z,12))}
  g.userData.ap=C.curveOf(ap);const pul=[0,1,2].map(i=>C.sph(.1,glow(0xaee8ff,2),0,0,0,10));pul.forEach(p=>g.add(p));g.userData.pul=pul;return g}
function stellar(o){const g=G(),r=rng(hash(o.id||'a')),mat=gloss(o.col||0x8affc0,{transparent:true,opacity:.88});g.add(mesh(blob(.5,.1,1.5,3,36),memb(o.col||0x8affc0,.5,0xffffff)));const nu=mesh(new T.SphereGeometry(.26,24,18),soft(0x4a5a8a,{emissive:0x101830}));g.add(nu);
  for(let i=0;i<(o.n||9);i++){const d=V3(...fib(o.n||9,1)[i]).normalize();branch(g,mat,d.clone().multiplyScalar(.45),d,o.len||1.1,o.th||.06,o.dep||3,r)}
  if(o.melanin){const l=[];for(let i=0;i<80;i++){const p=g.children[(r()*g.children.length)|0];l.push({p:[(r()-.5)*1.6,(r()-.5)*1.6,(r()-.5)*1.6],s:.035,c:0x3a2418})}g.add(inst(new T.SphereGeometry(1,8,6),gloss(0xffffff),l))}
  if(o.vessel){g.add(mesh(new T.CylinderGeometry(.35,.35,5,24,1,true),memb(0xd05060,.35,0xff9090)).rotateZ(Math.PI/2))}
  return g}
function biconcave(){const pts=[];for(let i=0;i<=24;i++){const u=i/24,r=u*.5,h=.12*(1-Math.pow(u*2-1+0,2))*(1.1)+.04*Math.cos(u*Math.PI)*.0;const y=(.17*(1-u*u)*(0.35+1.4*u*u)+.03)*1.1;pts.push(new T.Vector2(r,y))}
  const half=pts.slice(),all=[];for(let i=half.length-1;i>=0;i--)all.push(new T.Vector2(half[i].x,-half[i].y));for(let i=0;i<half.length;i++)all.push(half[i]);return new T.LatheGeometry(all.length?pts.concat(pts.slice().reverse().map(p=>new T.Vector2(p.x,-p.y))):pts,40)}
function rbcGeo(){const R=.5,lo=[],up=[],N=24;for(let i=0;i<=N;i++){const u=i/N,z=R*.45*Math.sqrt(Math.max(0,1-u*u))*(.2072+2.0026*u*u-1.1228*u*u*u*u);lo.push(new T.Vector2(Math.max(.0001,u*R),-z));up.unshift(new T.Vector2(Math.max(.0001,u*R),z))}return new T.LatheGeometry(lo.concat(up),40)}
const WBC={neutrofilo:{col:0xd8c8e8,nuc:'multi',gran:0xe8b0d8,R:1},eosinofilo:{col:0xe8d0c0,nuc:'bi',gran:0xff6a40,R:1.05},basofilo:{col:0xc8c0e8,nuc:'S',gran:0x5a2ab0,R:1},nk:{col:0xc8d8f0,nuc:'big',gran:0xff7a9a,R:.9},monocito:{col:0xc0d0e8,nuc:'kidney',gran:0xb8c8f0,R:1.25},macrofago:{col:0xd8b8c8,nuc:'kidney',gran:0xc8a0b8,R:1.5,pseudo:true}};
function leuco(it){const o=WBC[it.id]||WBC.neutrofilo,g=G(),r=rng(hash(it.id)),R=1.4*o.R;g.add(mesh(blob(R,.1,1.6,hash(it.id)%9,52),memb(o.col,.3,0xffffff)));const nm=soft(0x5a3a9a,{emissive:0x180a38,roughness:.5});
  if(o.nuc==='multi')for(let i=0;i<4;i++){const a=i/4*TAU,p=V3(Math.cos(a)*.5,Math.sin(a)*.4,0);g.add(pos(sph(.38,nm,0,0,0,20),p.x,p.y,p.z));g.add(C.cylAB([0,0,0],[p.x,p.y,p.z],.05,nm,8))}
  else if(o.nuc==='bi'){[-1,1].forEach(s=>g.add(pos(sph(.5,nm,0,0,0,24),s*.55,0,0)));g.add(C.cylAB([-.5,0,0],[.5,0,0],.05,nm,8))}
  else if(o.nuc==='S'){g.add(mesh(tube([[-.8,.4,0],[-.3,-.1,0],[.3,.3,0],[.8,-.3,0]],.32,40,12),nm))}
  else if(o.nuc==='kidney'){const m=mesh(new T.TorusGeometry(.55,.3,16,32,4.2),nm);m.rotation.z=2.4;g.add(m)}
  else g.add(sph(.85,nm,0,0,0,32));
  const gr=[];for(let i=0;i<(o.nuc==='S'?130:90);i++){const p=fib(1,1)[0],q=[(r()-.5)*2*R,(r()-.5)*2*R,(r()-.5)*2*R];if(Math.hypot(...q)<R*.88)gr.push({p:q,s:.05+r()*.04,c:new T.Color(o.gran).offsetHSL((r()-.5)*.05,0,(r()-.5)*.1)})}g.add(inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),gr));
  if(o.pseudo){for(let i=0;i<5;i++){const d=V3(...fib(5,1)[i]).normalize();{const e=d.clone().multiplyScalar(R*2.1);g.add(mesh(tube([d.clone().multiplyScalar(R*.9),d.clone().multiplyScalar(R*1.5).add(V3(0,.2,0)),e],.2,16,10),memb(o.col,.4,0xffffff)));g.add(sph(.28,memb(o.col,.4,0xffffff),e.x,e.y,e.z,14))}}
    for(let i=0;i<4;i++)g.add(pos(sph(.12,gloss(0x7aff8a),0,0,0,10),(r()-.5)*1.2,(r()-.5)*1.2,(r()-.5)*1.2))}
  return g}
function ycell(ab,col){const g=G(),m=gloss(col);g.add(mesh(new T.CylinderGeometry(.03,.03,.28,8),m,0,-.14,0));[-1,1].forEach(s=>{const a=mesh(new T.CylinderGeometry(.03,.03,.28,8),m);a.position.set(s*.12,.08,0);a.rotation.z=s*.9;g.add(a);g.add(pos(sph(.05,gloss(0xffd070),0,0,0,8),s*.23,.2,0))});return g}
function lympho(it){const pl=it.id==='plasmatica',g=G(),R=pl?1.45:1.2,r=rng(3),col=pl?0xd8a0e8:0xb0c8f0;g.add(mesh(blob(R,.07,1.4,4,48),memb(col,.28,0xffffff)));g.add(sph(R*(pl?.5:.75),soft(0x5a3a9a,{emissive:0x180a38}),pl?.35:0,0,0,32));
  if(pl){const re=O.re({rough:true});re.scale.setScalar(.35);re.position.set(-.4,0,0);g.add(re);const go=O.golgi();go.scale.setScalar(.2);go.position.set(.1,-.7,.3);g.add(go)}
  if(it.id!=='linfoT'||true){fib(it.id==='plasmatica'?0:26,R*1.05).forEach((p,i)=>{const y=ycell(0,it.id==='linfoB'?0x7aa8ff:0xff9a6a),n=V3(...p).normalize();y.position.set(...p);y.quaternion.setFromUnitVectors(C.UP,n);y.scale.setScalar(.9);g.add(y)})}
  if(pl)for(let i=0;i<14;i++){const y=ycell(0,0x7aa8ff);y.position.set(1.8+r()*2,(r()-.5)*2.6,(r()-.5)*2.6);y.rotation.set(r()*3,r()*3,r()*3);y.scale.setScalar(.6);g.add(y)}
  return g}
function plaq(){const g=G(),r=rng(2);for(let k=0;k<7;k++){const p=gloss(0xe0b0d8,{transparent:true,opacity:.85}),m=mesh(new T.SphereGeometry(.5,32,20),p);m.scale.set(1,.4,1);m.position.set((r()-.5)*3,(r()-.5)*1.6,(r()-.5)*2);m.rotation.set(r(),r(),r());g.add(m);for(let i=0;i<8;i++)g.add(pos(sph(.045,gloss(0xb04a8a),0,0,0,8),m.position.x+(r()-.5)*.6,m.position.y+(r()-.5)*.2,m.position.z+(r()-.5)*.6))}
  for(let i=0;i<14;i++){const a=V3((r()-.5)*4,(r()-.5)*2,(r()-.5)*2.4);g.add(mesh(tube([a,a.clone().add(V3((r()-.5)*2,(r()-.5)*1,(r()-.5)*1.4)),a.clone().add(V3((r()-.5)*2.4,(r()-.5)*1.4,(r()-.5)*1.6))],.012,10,5),glow(0xffd070,.8)))}return g}
const STR=stripeTex;function stripeTex(){return C.stripeTex(256,64,(x,w,h)=>{x.fillStyle='#d65a64';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='#9a2c3c';x.fillRect(i*32+10,0,12,h);x.fillStyle='#ffd0d0';x.fillRect(i*32+4,0,2,h)}},[1,1])}
function striated(len,rad,seg){const tex=C.stripeTex(128,16,(x,w,h)=>{x.fillStyle='#c84a58';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='#8a2438';x.fillRect(i*16+6,0,4,h);x.fillStyle='#f0a0a8';x.fillRect(i*16,0,2,h)}},[len*5,1]);const m=mesh(new T.CylinderGeometry(rad,rad,len,36,1),gloss(0xffffff,{map:tex,roughness:.45,clearcoat:.4}));m.rotation.z=Math.PI/2;return m}
function skeletal(it){const g=G(),r=rng(3),isC=it.id==='cardiomiocito';
  if(!isC){g.add(striated(5,.6));for(let i=0;i<5;i++){const n=sph(.17,gloss(0x3a1a6a),(r()-.5)*4,.0,0,12);n.position.set((r()-.5)*4,Math.sin(i*2)*.5,Math.cos(i*2)*.5);n.scale.set(1.8,.7,.7);g.add(n)}
    const e=mesh(new T.CircleGeometry(.6,36),soft(0xf0b0b0));e.position.x=-2.5;e.rotation.y=Math.PI/2;g.add(e);for(let i=0;i<22;i++){const a=r()*TAU,rr=Math.sqrt(r())*.5;g.add(pos(sph(.045,gloss(0xffa0a8),0,0,0,8),-2.51,Math.cos(a)*rr,Math.sin(a)*rr))}}
  else{const a=striated(2.6,.5);a.position.set(-.3,0,0);g.add(a);const b=striated(2.2,.42);b.position.set(1.4,.4,0);b.rotation.z=Math.PI/2+.6;b.position.set(1.7,.65,0);g.add(b);const c=striated(2.2,.42);c.rotation.z=Math.PI/2-.6;c.position.set(1.7,-.65,0);g.add(c);
    [[1.1,0],[2.3,1.1],[2.3,-1.1]].forEach((q,i)=>{if(i===0)return;});const n=sph(.28,gloss(0x3a1a6a),-.3,0,0,20);n.scale.set(1.5,.9,.9);g.add(n);
    for(let i=0;i<10;i++){const d=mesh(new T.CylinderGeometry(.5,.5,.045,24),gloss(0x401820),-1.55,0,0);d.rotation.z=Math.PI/2;d.scale.set(1,1,1);}const id=mesh(new T.CylinderGeometry(.52,.52,.07,28),gloss(0x2a0a10,{roughness:.3}));id.rotation.z=Math.PI/2;id.position.x=-1.58;g.add(id);const id2=id.clone();id2.position.set(1.0,0,0);id2.scale.set(.85,1,.85);g.add(id2)}
  const ml=[];for(let i=0;i<30;i++)ml.push({p:[(r()-.5)*4.6,(r()-.5)*.8,(r()-.5)*.8],s:.06,c:0xff9a5a});g.add(inst(new T.SphereGeometry(1,8,6),gloss(0xffffff),ml));return g}
function smooth(){const g=G(),prof=[[0,-3],[.18,-2.3],[.4,-1.2],[.55,-.4],[.6,0],[.55,.4],[.4,1.2],[.18,2.3],[0,3]].map(p=>new T.Vector2(p[0]*1.05,p[1]));const m=mesh(new T.LatheGeometry(prof,36),memb(0xe8a0d0,.45,0xffd0f0));m.rotation.z=Math.PI/2;g.add(m);const n=sph(.28,gloss(0x4a2a8a),0,0,0,20);n.scale.set(3.2,.8,.8);g.add(n);const r=rng(2);for(let i=0;i<60;i++){const a=r()*TAU,x=(r()-.5)*5;const q=Math.max(0,.55*(1-Math.abs(x)/3.0));g.add(pos(sph(.04,gloss(0xffd0a0),0,0,0,6),x,Math.cos(a)*q*.8,Math.sin(a)*q*.8))}for(let i=0;i<12;i++)g.add(put(O.mito({len:.22,r:.08}),V3((r()-.5)*4,(r()-.5)*.5,(r()-.5)*.5)));return g}
function entero(it){const gb=it.id==='caliciforme',g=G(),r=rng(7);
  const lp=gb?[[.2,-1.4],[.22,-.6],[.5,.2],[.95,.7],[1,1.05],[.8,1.1],[.7,.7],[.35,0],[.25,-.6],[0,-1.4]]:[[0,-1.6],[.5,-1.6],[.58,-.8],[.62,.4],[.6,1.1],[0,1.1]];
  g.add(mesh(new T.LatheGeometry(lp.map(p=>new T.Vector2(p[0],p[1])),40),memb(gb?0xe8f0ff:0xd2a0e8,.4,0xffffff)));
  g.add(pos(sph(.3,gloss(0x4a2a8a),0,0,0,20),0,-1.15,0)).scale.set(1,.8,1);
  if(gb){const mg=[];for(let i=0;i<70;i++){const y=.1+r()*.85,rr=r()*(.4+(y)*.45);const a=r()*TAU;mg.push({p:[Math.cos(a)*rr,y,Math.sin(a)*rr],s:.06+r()*.05,c:0xb8e8ff})}g.add(inst(new T.SphereGeometry(1,12,10),gloss(0xffffff,{transparent:true,opacity:.85}),mg));for(let i=0;i<8;i++)g.add(pos(sph(.08,gloss(0xb8e8ff,{transparent:true,opacity:.7}),0,0,0,10),(r()-.5)*.8,1.3+i*.16,(r()-.5)*.8))}
  else{const mv=[];for(let i=0;i<260;i++){const a=r()*TAU,rr=Math.sqrt(r())*.58;mv.push({p:[Math.cos(a)*rr,1.1+.14,Math.sin(a)*rr],s:[.03,.14,.03],c:0xf0d8ff})}g.add(inst(new T.CylinderGeometry(1,1,1,6),gloss(0xffffff),mv));
    const ml=[];for(let i=0;i<14;i++)g.add(put(O.mito({len:.25,r:.09}),V3((r()-.5)*.6,-.4+r()*1.2,(r()-.5)*.6))).scale.setScalar(.7)}
  g.rotation.x=0;return g}
function ovulo(){const g=G(),r=rng(3);g.add(mesh(new T.SphereGeometry(1.2,48,36),memb(0xffd0e8,.55,0xffd0f0)));g.add(mesh(new T.SphereGeometry(1.7,48,36),memb(0xe8d8a0,.22,0xffe8b0)));g.add(sph(.4,gloss(0x7a4ab0),.1,.1,0,28));g.add(sph(.12,soft(0xff7ab0),.15,.12,.3,14));
  const cc=[];fib(70,2.3).forEach(p=>{cc.push({p,s:[.32,.2,.28],c:new T.Color(0xf0a0c0).offsetHSL((r()-.5)*.05,0,0),rot:[r()*3,r()*3,r()*3]})});g.add(inst(new T.SphereGeometry(1,16,12),gloss(0xffffff),cc));
  const l=[];for(let i=0;i<90;i++){const q=[(r()-.5)*2.2,(r()-.5)*2.2,(r()-.5)*2.2];if(Math.hypot(...q)<1.05)l.push({p:q,s:.03,c:0xffc0e0})}g.add(inst(new T.SphereGeometry(1,8,6),gloss(0xffffff),l));return g}
function esperma(){const g=G(),r=rng(1);const one=(sc,x,y,z,ph,rot)=>{const h=G();const head=mesh(new T.SphereGeometry(.35,32,24),gloss(0x7a8aff));head.scale.set(1.25,.55,.85);const ac=mesh(new T.SphereGeometry(.355,32,24,0,TAU,0,1.1),gloss(0xffd070));ac.scale.set(1.25,.55,.85);ac.rotation.z=-Math.PI/2;ac.position.x=.0;h.add(head);const cap=mesh(new T.SphereGeometry(.36,32,24,0,TAU,0,1.0),gloss(0xffd070));cap.scale.set(.95,.58,.9);cap.rotation.z=-Math.PI/2;cap.position.x=.1;h.add(cap);
    const mid=G();for(let i=0;i<20;i++){const a=i*.9;mid.add(pos(sph(.08,gloss(0xff9a5a),0,0,0,8),-.5-i*.06,Math.cos(a)*.085,Math.sin(a)*.085))}h.add(mid);const tail=mesh(new T.BufferGeometry(),gloss(0xb0b8ff));h.add(tail);h.userData.tail=tail;h.userData.ph=ph;h.scale.setScalar(sc);h.position.set(x,y,z);h.rotation.z=rot;g.add(h);return h};
  g.userData.sp=[one(1.4,1.6,.4,0,0,0),one(.8,-1.5,-1.3,-.6,2,.3),one(.7,-.2,1.5,.5,4,-.2),one(.6,-2.4,1.2,-.4,1,.1)];
  g.userData.upd=t=>{g.userData.sp.forEach(h=>{const pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push(V3(-1.2-u*4,Math.sin(u*9-t*7+h.userData.ph)*.22*u,Math.cos(u*9-t*7+h.userData.ph)*.1*u))}h.userData.tail.geometry.dispose();h.userData.tail.geometry=tube(pts,.035*(1.3),70,6)})};return g}
function photo(it){const cone=it.id==='cono',g=G(),r=rng(3);const N=30;
  for(let i=0;i<N;i++){const u=i/N,rad=cone?.55*(1-u*.8):.42;g.add(mesh(new T.CylinderGeometry(rad,rad,.08,28),gloss(cone?0x70e090:0x80b0ff,{transparent:true,opacity:.8}),0,2.6+u*1.6,0))}
  g.add(mesh(new T.CylinderGeometry(.14,.14,.6,12),gloss(0xc0d8ff),0,2.2,0));
  const is=mesh(new T.CapsuleGeometry(.5,.9,8,24),memb(0xffd090,.38,0xffe0b0));is.position.y=1.3;g.add(is);for(let i=0;i<12;i++)g.add(put(O.mito({len:.18,r:.07}),V3((r()-.5)*.5,1.1+r()*.7,(r()-.5)*.5)));
  g.add(sph(.4,gloss(0x4a2a8a),0,.2,0,20)).scale.set(1,1.2,1);g.add(mesh(new T.CylinderGeometry(.06,.06,.7,10),gloss(0xffd090),0,-.5,0));g.add(sph(.28,gloss(0xffb070),0,-1.0,0,18));
  const v=[];for(let i=0;i<20;i++)v.push({p:[(r()-.5)*.4,-1.05+(r()-.5)*.3,(r()-.5)*.4],s:.04,c:0xfff0a0});g.add(inst(new T.SphereGeometry(1,8,6),glow(0xffe880,1.2),v));g.position.y=-1.2;return g}
function ciliada(){const g=G(),r=rng(4);g.add(mesh(new T.LatheGeometry([[0,-1.5],[.55,-1.5],[.62,-.4],[.64,.8],[.6,1.2],[0,1.2]].map(p=>new T.Vector2(p[0],p[1])),40),memb(0xd2a0f0,.4,0xffffff)));g.add(sph(.34,gloss(0x4a2a8a),0,-.5,0,20)).scale.set(1,1.1,1);
  const cs=[];g.userData.cilia=[];for(let i=0;i<48;i++){const a=r()*TAU,rr=Math.sqrt(r())*.55,m=mesh(new T.CylinderGeometry(.012,.02,1,6),gloss(0xf0d8ff),Math.cos(a)*rr,1.7,Math.sin(a)*rr);m.userData.ph=r()*6;m.userData.p0=m.position.clone();g.add(m);g.userData.cilia.push(m)}
  const lm=[];for(let i=0;i<10;i++)g.add(put(O.mito({len:.2,r:.08}),V3((r()-.5)*.8,.2+r()*.7,(r()-.5)*.8)));g.position.y=-.2;g.userData.upd=t=>g.userData.cilia.forEach(m=>{const ph=m.userData.ph,s=Math.sin(t*5+ph);m.rotation.set(Math.cos(t*5+ph)*.15,0,s*.45);m.position.x=m.userData.p0.x+s*.2;m.position.y=1.7+.0});return g}
function endot(){const g=G(),r=rng(5);const tex=C.stripeTex(512,256,(x,w,h)=>{x.fillStyle='#8a1e30';x.fillRect(0,0,w,h);const rr=rng(5);for(let i=0;i<40;i++){const cx=rr()*w,cy=rr()*h;x.fillStyle='rgba(255,120,130,.55)';x.beginPath();x.ellipse(cx,cy,34,22,rr()*3,0,TAU);x.fill();x.strokeStyle='rgba(255,200,200,.7)';x.lineWidth=2;x.stroke();x.fillStyle='#4a0a1a';x.beginPath();x.ellipse(cx,cy,12,8,rr()*3,0,TAU);x.fill()}},[3,1]);
  const v=mesh(new T.CylinderGeometry(1.1,1.1,5,48,1,true,.6,TAU-1.2),gloss(0xffffff,{map:tex,side:T.DoubleSide,roughness:.35}));v.rotation.z=Math.PI/2;g.add(v);
  const rb=[];for(let i=0;i<20;i++)rb.push({p:[(r()-.5)*4.4,(r()-.5)*1.2,(r()-.5)*1.2],s:1});g.userData.rb=inst(rbcGeo(),gloss(0xd03030,{roughness:.35}),rb.map(o=>({p:o.p,s:.45,rot:[r()*3,r()*3,r()*3]})));g.userData.rbd=rb.map(o=>({p:o.p.slice(),r:[r()*3,r()*3,r()*3]}));g.add(g.userData.rb);
  g.userData.upd=t=>{const d=new T.Object3D();g.userData.rbd.forEach((o,i)=>{const x=((o.p[0]+2.2+t*.8)%4.4)-2.2;d.position.set(x,o.p[1],o.p[2]);d.rotation.set(o.r[0]+t*.6,o.r[1],o.r[2]);d.scale.setScalar(.45);d.updateMatrix();g.userData.rb.setMatrixAt(i,d.matrix)});g.userData.rb.instanceMatrix.needsUpdate=true};return g}
function eritro(){const g=G(),r=rng(5);g.add(mesh(new T.CylinderGeometry(2.6,2.6,7,40,1,true),memb(0xe05060,.14,0xff9aa0)).rotateZ(Math.PI/2));
  const geo=rbcGeo(),data=[];for(let i=0;i<46;i++)data.push({x:(r()-.5)*7,y:(r()-.5)*3.6,z:(r()-.5)*3.6,rot:[r()*6,r()*6,r()*6],sp:.5+r()*.5});
  const m=inst(geo,gloss(0xd22e34,{roughness:.32,clearcoat:.6}),data.map(d=>({p:[d.x,d.y,d.z],s:1})));g.add(m);g.userData.upd=t=>{const o=new T.Object3D();data.forEach((d,i)=>{const x=((d.x+3.5+t*d.sp*.6)%7)-3.5;o.position.set(x,d.y+Math.sin(t+i)*.08,d.z);o.rotation.set(d.rot[0]+t*.4,d.rot[1]+t*.3,d.rot[2]);o.scale.setScalar(1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true};
  const big=mesh(geo,gloss(0xd22e34,{roughness:.3}));big.scale.setScalar(2.6);big.rotation.set(1.1,0,0);g.add(big);return g}
function fibro(){const g=G(),r=rng(12);g.add(mesh(blob(.5,.12,1.6,2,36),memb(0xe8b0c8,.45,0xfff0f4)).scale.set(2.4,.5,.9)&&mesh(blob(.5,.1,1.6,2,36),memb(0xe8b0c8,.4,0xffffff)));g.children[0].scale.set(2.6,.55,.9);const nu=sph(.3,gloss(0x4a2a8a),0,0,0,20);nu.scale.set(1.8,.7,.7);g.add(nu);
  g.add(mesh(tube([[-1.2,0,0],[-2.4,.3,.2],[-3.2,.1,0]],.12,20,8),memb(0xe8b0c8,.5,0xffffff)));g.add(mesh(tube([[1.2,0,0],[2.4,-.3,.1],[3.3,-.1,-.1]],.12,20,8),memb(0xe8b0c8,.5,0xffffff)));
  const fm=gloss(0xf4ead0,{roughness:.4});for(let i=0;i<28;i++){const y=(r()-.5)*3,z=(r()-.5)*3,x=(r()-.5)*2;g.add(mesh(tube([[-4,y,z],[-1.5+x,y+(r()-.5)*.6,z+(r()-.5)*.6],[1.5+x,y+(r()-.5)*.6,z],[4,y,z+(r()-.5)]],.03,50,6),fm))}return g}
function adipo(){const g=G();g.add(mesh(new T.SphereGeometry(1.6,48,36),memb(0xe8c080,.25,0xffe8b0)));g.add(mesh(new T.SphereGeometry(1.5,48,36),gloss(0xffd860,{transparent:true,opacity:.88,roughness:.12,clearcoat:1})));const nu=sph(.3,gloss(0x4a2a8a),1.45,.2,0,20);nu.scale.set(.5,1.2,1);g.add(nu);for(let i=0;i<6;i++)g.add(put(O.mito({len:.18,r:.07}),V3(1.5+(i%2)*.02,-.5+i*.2,(i%3-1)*.2)));
  const hl=C.halo(0xffe8a0,3,.25);g.add(hl);return g}
function osteo(it){const cl=it.id==='osteoclasto',g=G(),r=rng(3);
  const sl=mesh(new T.BoxGeometry(6,.9,4),gloss(0xe0d4b8,{roughness:.6,clearcoat:.2}),0,-1.6,0);g.add(sl);
  if(cl){for(let i=0;i<4;i++){const pit=sph(.7,soft(0x9a8a70),-1.8+i*1.2,-1.1+.02,(i%2-.5)*1.0,16);pit.scale.set(1,.3,1);}const b=mesh(blob(2,.1,1.2,3,48),memb(0xe8a0c0,.4,0xffd0e8));b.scale.set(1.5,.7,1);b.position.y=-.1;g.add(b);for(let i=0;i<6;i++){g.add(pos(sph(.32,gloss(0x5a3a9a),0,0,0,18),-1.5+i*.65,.3+Math.sin(i)*.2,(i%2-.5)*.7))}
    for(let i=0;i<50;i++)g.add(mesh(new T.CylinderGeometry(.02,.03,.35,5),memb(0xffd0e8,.8,0xffffff),-2.6+i*.1,-.78,(r()-.5)*1.4));const ly=[];for(let i=0;i<30;i++)ly.push({p:[(r()-.5)*4,(r()-.5)*.8,(r()-.5)*1.4],s:.07,c:0x8aff9a});g.add(inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),ly))}
  else{const cg=G();const mat=gloss(0xe0a0ff,{transparent:true,opacity:.9});cg.add(mesh(blob(.45,.1,1.5,3,36),memb(0xe0a0ff,.5,0xffffff)));cg.add(sph(.23,soft(0x5a3a9a),0,0,0,16));for(let i=0;i<10;i++){const d=V3(...fib(10,1)[i]).normalize();const e=d.clone().multiplyScalar(2.1);const mid=d.clone().multiplyScalar(1.1).add(V3((r()-.5)*.3,(r()-.5)*.3,(r()-.5)*.3));g.add(mesh(tube([d.clone().multiplyScalar(.4),mid,e],.04,20,6),mat))}g.add(cg);g.add(mesh(new T.SphereGeometry(.8,32,24),memb(0xffe8c0,.18,0xffd890),0,0,0));g.position.y=.3}
  return g}
const GEN=(it)=>{const o=cellOpts[it.id]||cellOpts.celgen;return fullCell(o)};
const CEL={cel_gen:GEN,cel_neurona:()=>neuron(),cel_astro:it=>stellar({id:it.id,col:{astrocito:0x8affc0,dendritica:0xffb0d0,podocito:0xa0c8ff,melanocito:0xe0a070}[it.id],n:it.id==='podocito'?12:it.id==='dendritica'?8:9,len:it.id==='melanocito'?1.3:1.1,th:.06,melanin:it.id==='melanocito',vessel:it.id==='astrocito'||it.id==='podocito'}),
 cel_oligo:it=>{const g=G(),r=rng(4);g.add(mesh(blob(.55,.1,1.5,3,36),memb(0xa0e0ff,.5,0xffffff),-.6,0,0));g.add(sph(.27,soft(0x4a5a9a),-.6,0,0,16));for(let a=0;a<3;a++){const y=(a-1)*.9;g.add(mesh(new T.CylinderGeometry(.09,.09,5,10),gloss(0xf0e0b0),.9,y,0)).rotation.z=Math.PI/2;for(let k=0;k<4;k++){const my=mesh(new T.CylinderGeometry(.28,.28,.55,24),gloss(0xfff0d0,{roughness:.3}));my.rotation.z=Math.PI/2;my.position.set(-.1+k*1.15,y,0);g.add(my);g.add(mesh(new T.TubeGeometry(C.curveOf([V3(-.5,0,0),V3(-.3,y*.3,.1),V3(my.position.x,y,.15)]),12,.025,6),gloss(0xa0e0ff)))}}return g},
 cel_micro:()=>stellar({id:'microglia',col:0xffd070,n:11,len:1.4,th:.035,dep:4}),cel_eritro:()=>eritro(),cel_leuco:leuco,cel_linfo:lympho,cel_plaq:()=>plaq(),cel_musculo:skeletal,cel_cardio:skeletal,cel_liso:()=>smooth(),cel_entero:entero,cel_calic:entero,cel_osteo:osteo,cel_clasto:osteo,cel_fibro:()=>fibro(),cel_adipo:()=>adipo(),cel_ovulo:()=>ovulo(),cel_esperma:()=>esperma(),cel_baston:photo,cel_ciliada:()=>ciliada(),cel_endot:()=>endot()};
const CC={cel_neurona:11,cel_astro:4.4,cel_oligo:7.4,cel_micro:4.5,cel_eritro:7.4,cel_musculo:9.5,cel_cardio:9.5,cel_liso:9,cel_entero:4.6,cel_calic:4.6,cel_ovulo:7.5,cel_esperma:9,cel_baston:9.5,cel_ciliada:6.5,cel_endot:7,cel_fibro:11,cel_adipo:6,cel_plaq:7,cel_osteo:10,cel_clasto:10,cel_gen:6,cel_leuco:6,cel_linfo:6.4};
const CTG={cel_neurona:[3.6,0,0],cel_baston:[0,.3,0]};
C.B.cel=function(it){const g=(CEL[it.viz]||CEL.cel_gen)(it),root=G();root.add(g);
  const nl=g.userData.pul;
  return{root,cam:{t:CTG[it.viz]||[0,0,0],d:CC[it.viz]||6},cap:it.viz==='cel_neurona'?'Soma, dendritas, axón mielinizado e impulso nervioso':'Modelo 3D ilustrativo · arrastra para girar',bg:BGC,th:.5,ph:1.2,
    upd(t,dt){if(g.userData.upd)g.userData.upd(t);if(nl){nl.forEach((p,i)=>{const u=((t*.18+i/3)%1);p.position.copy(g.userData.ap.getPoint(u))})}if(g.userData.sp&&!g.userData.upd){}}}};
C.CEL=CEL;

/* ============ TEJIDOS ============ */
function slab(w,d,h,col){return mesh(new T.BoxGeometry(w,h,d),gloss(col,{roughness:.6,clearcoat:.2}))}
function lattice(nx,nz,dx,dz,fn){const o=[];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)o.push(fn(i,j,(i-(nx-1)/2)*dx+(j%2?dx*.5:0),(j-(nz-1)/2)*dz));return o}
function epi(it){const g=G(),r=rng(hash(it.id)),id=it.id;
  const hexGeo=(rt,rb,h)=>{const q=new T.CylinderGeometry(rt,rb,h,6);return q};
  const cellsOf=(list,geo,mat)=>g.add(inst(geo,mat,list));
  if(id==='t_epi_plano'){cellsOf(lattice(8,8,.62,.54,(i,j,x,z)=>({p:[x,.07,z],s:1,c:new T.Color(0xd8a0e8).offsetHSL((r()-.5)*.04,0,(r()-.5)*.05)})),hexGeo(.33,.33,.14),gloss(0xffffff));cellsOf(lattice(8,8,.62,.54,(i,j,x,z)=>({p:[x,.16,z],s:[.5,.3,.5],c:0x6a3a9a})),new T.SphereGeometry(.28,14,10),gloss(0xffffff));g.add(pos(slab(6,5,.25,0x7a4a5a),0,-.15,0))}
  else if(id==='t_epi_cub'){const ring=(cx)=>{for(let k=0;k<10;k++){const a=k/10*TAU;const c=mesh(new T.BoxGeometry(.5,.5,.5),gloss(0xe0a0f0),Math.cos(a)*1.5,Math.sin(a)*1.5,cx);c.rotation.z=a;g.add(c);const n=sph(.17,gloss(0x4a2a8a),Math.cos(a)*1.38,Math.sin(a)*1.38,cx,12);g.add(n)}};[-.6,.2].forEach((z,i)=>{ring(z)});g.add(mesh(new T.CylinderGeometry(1.15,1.15,2.2,32,1,true),memb(0x80b0ff,.12,0xa0c8ff)).rotateX(Math.PI/2));g.rotation.x=.5}
  else if(id==='t_epi_cil'||id==='t_glandular'&&false){const o=lattice(8,4,.62,.62,(i,j,x,z)=>({p:[x,.5,z],s:[1,1,1],c:new T.Color(0xc8a0f0).offsetHSL((r()-.5)*.04,0,0)}));cellsOf(o,hexGeo(.31,.28,1.2),gloss(0xffffff));cellsOf(o.map(q=>({p:[q.p[0],.15,q.p[2]],s:[.55,1.2,.55],c:0x4a2a8a})),new T.SphereGeometry(.2,14,10),gloss(0xffffff));
    const cc=[];o.forEach((q,i)=>{if(i%3===0)return;for(let k=0;k<6;k++)cc.push({p:[q.p[0]+(k%3-1)*.07,1.28,q.p[2]+(k>2?.1:-.1)],s:[.012,.2,.012],c:0xf0e0ff})});cellsOf(cc,new T.CylinderGeometry(1,1,1,5),gloss(0xffffff));
    o.forEach((q,i)=>{if(i%5===2){g.add(pos(mesh(new T.LatheGeometry([[.1,-.6],[.12,-.2],[.32,.4],[.3,.6],[.28,.6],[.04,.4],[.04,0]].map(p=>new T.Vector2(p[0],p[1])),20),gloss(0xb8e8ff,{transparent:true,opacity:.8})),q.p[0],.5+.2,q.p[2]))}});g.add(pos(slab(6.4,3.2,.2,0x7a4a5a),0,-.2,0));g.position.y=-.4}
  else if(id==='t_epi_estr'){const nL=8;for(let k=0;k<nL;k++){const u=k/(nL-1),h=.5-.34*u,wx=.5+.5*u,y=k*.3-.3;const o=lattice(8,6,.6+.4*u,.55+.35*u,(i,j,x,z)=>({p:[x,y,z],s:1,c:new T.Color().setHSL(.78-u*.08,.45,.5+u*.14)}));cellsOf(o,hexGeo(.3+u*.18,.3+u*.18,h*.8),gloss(0xffffff));cellsOf(o.map(q=>({p:[q.p[0],y,q.p[2]],s:[1,1-.5*u,1],c:0x4a2a8a})),new T.SphereGeometry(.14*(1+.2*u),12,8),gloss(0xffffff))}g.add(pos(slab(6.4,4.6,.2,0x7a4a5a),0,-.45,0));g.position.y=-1}
  else{const nL=3,heads=[];const u1=lattice(7,5,.7,.62,(i,j,x,z)=>({p:[x,0,z],c:0xe0b0f8}));cellsOf(u1,hexGeo(.18,.28,.8),gloss(0xffffff));
    const o2=lattice(7,5,.7,.62,(i,j,x,z)=>({p:[x,.75,z],c:0xd0a0f0}));cellsOf(o2,new T.SphereGeometry(.3,18,14),gloss(0xffffff));cellsOf(o2.map(q=>({p:[q.p[0],.72,q.p[2]],s:[1,.7,1],c:0x4a2a8a})),new T.SphereGeometry(.15,12,8),gloss(0xffffff));
    const o3=lattice(7,5,.7,.62,(i,j,x,z)=>({p:[x,-.55,z],c:0xb090e0}));cellsOf(o3,hexGeo(.18,.18,.34),gloss(0xffffff));g.add(pos(slab(6,4,.2,0x7a4a5a),0,-.85,0));const um=lattice(3,3,1.7,1.6,(i,j,x,z)=>({p:[x,1.15,z],s:[1,.5,1],c:0xf0d8ff}));cellsOf(um,new T.SphereGeometry(.5,22,12,0,TAU,0,Math.PI/2),gloss(0xffffff))}
  return g}
function glandular(){const g=G(),r=rng(5);[[-1.8,.0],[1.7,.5],[0,-1.7]].forEach(([x,z],k)=>{const a=G();fib(14,1).forEach((p,i)=>{if(p[1]<-.2)return;const n=V3(...p).normalize(),c=mesh(new T.ConeGeometry(.36,.75,12),gloss(new T.Color(0xd8a0f0).offsetHSL((r()-.5)*.05,0,0)));c.position.set(...p).multiplyScalar(1);c.quaternion.setFromUnitVectors(C.UP,n.clone().negate());c.position.copy(n.clone().multiplyScalar(1.0));a.add(c);a.add(pos(sph(.14,gloss(0x4a2a8a),0,0,0,10),n.x*1.2,n.y*1.2,n.z*1.2));for(let q=0;q<3;q++)a.add(pos(sph(.045,gloss(0xffd070),0,0,0,8),n.x*.78,n.y*.78,n.z*.78))});a.position.set(x,0,z);g.add(a);g.add(C.cylAB([x,-.7,z],[x*.2,-1.3,z*.2],.1,memb(0x80b0ff,.4),10))});
  g.add(pos(slab(7,6,.2,0x7a4a5a),0,-1.4,0));g.add(mesh(tube([[-3,-1.2,0],[0,-1.2,0],[3,-1.2,0]],.14,10,12),memb(0x80b0ff,.4)));return g}
function laxo(){const g=G(),r=rng(3);const mat=gloss(0xf8d8e0,{roughness:.4}),el=gloss(0x5a2a2a,{roughness:.4});for(let i=0;i<24;i++){const a=V3((r()-.5)*7,(r()-.5)*3,(r()-.5)*3);g.add(mesh(tube([a,a.clone().add(V3((r()-.5)*3,(r()-.5)*1.4,(r()-.5)*2)),a.clone().add(V3((r()-.5)*4,(r()-.5)*2,(r()-.5)*3))],i%4===0?.015:.04,40,6),i%4===0?el:mat))}
  for(let i=0;i<3;i++){const f=fibro();f.scale.setScalar(.25);f.position.set((i-1)*2.2,(r()-.5)*1.5,(r()-.5)*1.4);f.rotation.set(r(),r(),r());g.add(f)}
  for(let i=0;i<2;i++){const m=mesh(blob(.5,.2,1.5,i,24),gloss(0xb8a0e0,{transparent:true,opacity:.9}));m.position.set(-1.2+i*2.6,.9-i*1.8,.4);g.add(m);for(let k=0;k<20;k++)g.add(pos(sph(.04,gloss(0x7a30b0),0,0,0,6),m.position.x+(r()-.5)*.7,m.position.y+(r()-.5)*.7,m.position.z+(r()-.5)*.7))}
  g.add(mesh(tube([[-3.5,-1.2,-.8],[0,-1.4,-.6],[3.5,-1.1,-.9]],.2,40,12),memb(0xe04050,.4,0xff9aa0)));return g}
function denso(){const g=G(),r=rng(4);for(let j=0;j<5;j++)for(let k=0;k<4;k++){const y=(j-2)*.55,z=(k-1.5)*.55;g.add(mesh(tube([[-3.4,y,z],[-1.1,y+Math.sin(j+k)*.08,z],[1.1,y-Math.sin(j*k)*.08,z],[3.4,y,z]],.22,40,12),gloss(0xf4e8d0,{roughness:.4,clearcoat:.5})));
    for(let s=0;s<14;s++)g.add(C.cylAB([-3.4+s*.5,y+.22,z],[-3.0+s*.5,y+.22,z],.012,soft(0xffffff),4))}
  for(let i=0;i<7;i++){const n=sph(.16,gloss(0x4a2a8a),(r()-.5)*5,((i%3)-1)*.9,((i%4)-1.5)*.55+.3,14);n.scale.set(2.2,.8,.8);g.add(n)}g.rotation.y=.3;return g}
function adiposo(){const g=G(),r=rng(2),o=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++){const x=(i-1.5+(j%2)*.45)*1.55,y=(j-1.5)*1.4,z=(k-1+(i%2)*.5)*1.5;o.push({p:[x,y,z],s:.78+r()*.1})}
  g.add(inst(new T.SphereGeometry(1,32,24),gloss(0xffd860,{transparent:true,opacity:.9,roughness:.12}),o));g.add(inst(new T.SphereGeometry(1,16,12),gloss(0x4a2a8a),o.map(q=>({p:[q.p[0]+q.s*.95,q.p[1],q.p[2]],s:[.1,.32,.32]}))));
  for(let i=0;i<2;i++)g.add(mesh(tube([[-3,i*1.6-.9,-.6],[0,i*1.6-.7,.4],[3,i*1.6-1,-.6]],.08,40,10),memb(0xe04050,.55,0xff9aa0)));return g}
function cartilago(it){const g=G(),r=rng(hash(it.id)),el=it.id==='t_cart_elas',fb=it.id==='t_cart_fib';
  g.add(mesh(new T.BoxGeometry(6,3.4,3.4),memb(fb?0xc8c0d8:0x90b8e8,.22,fb?0xe0d8f0:0xa8d0ff)));
  if(fb)for(let i=0;i<6;i++){const y=(i-2.5)*.55;g.add(mesh(tube([[-3,y,0],[0,y+.08,0],[3,y,0]],.2,30,10),gloss(0xf4e8d0)));for(let k=0;k<4;k++)g.add(pos(sph(.2,gloss(0xa8c8ff,{transparent:true,opacity:.85}),0,0,0,16),-2+k*1.25,y+.3,((i%2)-.5)*.5))}
  else{for(let i=0;i<6;i++){const gp=[(r()-.5)*4.4,(r()-.5)*2.2,(r()-.5)*2];const n=2+(i%2);for(let k=0;k<n;k++){const lac=sph(.4,memb(0xffffff,.3,0xffffff),gp[0]+k*.55,gp[1]+(k%2)*.2,gp[2],20);g.add(lac);g.add(sph(.28,gloss(0x9ad0ff),gp[0]+k*.55,gp[1]+(k%2)*.2,gp[2],20));g.add(sph(.1,gloss(0x4a2a8a),gp[0]+k*.55,gp[1]+(k%2)*.2,gp[2],10))}}
    if(el)for(let i=0;i<26;i++){const a=V3((r()-.5)*5.5,(r()-.5)*3,(r()-.5)*3);g.add(mesh(tube([a,a.clone().add(V3((r()-.5)*2,(r()-.5)*1,(r()-.5)*1.6)),a.clone().add(V3((r()-.5)*2.4,(r()-.5)*1.4,(r()-.5)*1.4))],.03,20,6),gloss(0x5a2a40)))}}
  g.rotation.y=.5;return g}
function oseo(it){const g=G(),r=rng(3),comp=it.id==='t_oseo_comp';
  if(comp){for(let k=0;k<9;k++){const R=.4+k*.26,sh=mesh(new T.CylinderGeometry(R+.13,R+.13,3,48,1,true),gloss(k%2?0xe8dcc0:0xd0c0a0,{side:T.DoubleSide,roughness:.55}));sh.rotation.x=Math.PI/2;g.add(sh)}
    const c=mesh(new T.CylinderGeometry(.34,.34,3.1,32),memb(0xe04050,.55,0xff9aa0));c.rotation.x=Math.PI/2;g.add(c);g.add(mesh(new T.CylinderGeometry(.14,.14,3.15,16),memb(0xffe8b0,.7,0xffffff))).rotation.x=Math.PI/2;
    for(let i=0;i<30;i++){const R=.7+r()*2,a=r()*TAU;g.add(pos(sph(.07,gloss(0x7a5a3a),0,0,0,10),Math.cos(a)*R,Math.sin(a)*R,(r()-.5)*2.6)).scale.set(1.4,1,.6)}
    const cut=mesh(new T.CircleGeometry(2.7,48),soft(0xf0e4c8));cut.position.z=1.5;g.add(cut);for(let k=0;k<9;k++){const rr=mesh(new T.RingGeometry(.4+k*.26,.4+k*.26+.1,48),soft(k%2?0xc8b890:0xe0d4b4));rr.position.z=1.505;g.add(rr)}
    g.add(pos(mesh(new T.CircleGeometry(.32,32),soft(0xe04050)),0,0,1.51));g.rotation.x=-.9;g.rotation.y=.5}
  else{const nodes=[];for(let i=0;i<26;i++)nodes.push(V3((r()-.5)*5,(r()-.5)*3,(r()-.5)*3));const m=gloss(0xeadbbe,{roughness:.55});nodes.forEach((a,i)=>{nodes.map((b,j)=>[b.distanceTo(a),j]).sort((x,y)=>x[0]-y[0]).slice(1,4).forEach(([d,j])=>{if(j>i&&d<2.6)g.add(mesh(tube([a,a.clone().lerp(nodes[j],.5),nodes[j]],.1+r()*.07,12,8),m))})});nodes.forEach(p=>g.add(sph(.17,m,p.x,p.y,p.z,12)));
    for(let i=0;i<30;i++)g.add(pos(sph(.1+r()*.06,gloss(i%3?0xe05a64:0xffd070,{transparent:true,opacity:.8}),0,0,0,10),(r()-.5)*5,(r()-.5)*3,(r()-.5)*3))}
  return g}
function musculo(it){const g=G(),r=rng(4),id=it.id;
  if(id==='t_mus_esq'){const rows=[[0,0]];for(let k=0;k<6;k++){const a=k/6*TAU;rows.push([Math.cos(a)*1.15,Math.sin(a)*1.15])}rows.forEach(([y,z],i)=>{const m=striated(5,.52);m.position.set(0,y,z);g.add(m);for(let k=0;k<3;k++){const n=sph(.14,gloss(0x3a1a6a),(r()-.5)*4,y+Math.sin(i)*.4,z+.4,10);n.scale.set(1.8,.6,.6);g.add(n)}});
    const sh=mesh(new T.CylinderGeometry(2.0,2.0,5.05,40,1,true),memb(0xf0d0d0,.18,0xffe0e0));sh.rotation.z=Math.PI/2;g.add(sh);g.add(mesh(new T.CylinderGeometry(.04,.04,5,6),glow(0xff5060,.8),0,0,0)).rotation.z=Math.PI/2;g.rotation.y=.5}
  else if(id==='t_mus_card'){const mk=(x,y,z,rz,len)=>{const m=striated(len,.4);m.position.set(x,y,z);m.rotation.z=rz;g.add(m);return m};
    for(let j=0;j<3;j++){const y=(j-1)*1.15;mk(-1.4,y,0,Math.PI/2,2.6);mk(1.4,y,0,Math.PI/2,2.6);const id1=mesh(new T.CylinderGeometry(.42,.42,.08,24),gloss(0x2a0a10));id1.rotation.z=Math.PI/2;id1.position.set(0,y,0);g.add(id1);const n=sph(.2,gloss(0x4a2a8a),-1.6,y,0,12);n.scale.set(1.4,.9,.9);g.add(n);const n2=sph(.2,gloss(0x4a2a8a),1.6,y,0,12);n2.scale.set(1.4,.9,.9);g.add(n2)}
    for(let j=0;j<2;j++){const y=(j-.5)*1.15;const br=mesh(new T.CylinderGeometry(.34,.34,1.3,20),gloss(0xc84a58,{map:null}));br.position.set(0,y,0);g.add(br)}g.rotation.x=.3}
  else{for(let i=0;i<16;i++){const x=(r()-.5)*3.5,y=(r()-.5)*2.6,z=(r()-.5)*1.4,rt=(r()-.5)*.4;const m=mesh(new T.LatheGeometry([[0,-1.5],[.12,-1.0],[.28,-.3],[.34,0],[.28,.3],[.12,1.0],[0,1.5]].map(p=>new T.Vector2(p[0],p[1])),20),gloss(0xe0a0c0,{roughness:.4}));m.position.set(x,y,z);m.rotation.z=Math.PI/2+rt;g.add(m);const n=sph(.1,gloss(0x4a2a8a),x,y,z,10);n.scale.set(2.6,.7,.7);n.rotation.z=rt;g.add(n)}}
  return g}
function nervioso(){const g=G(),r=rng(11);[[-2.2,.8,0],[.4,-1,.6],[2.2,1,-.4]].forEach((p,i)=>{const n=neuron({seed:i*9+3,col:[0xe0a0ff,0xa0e0ff,0xffc0a0][i],sc:.5,dend:5});n.position.set(...p);n.scale.setScalar(.55);n.rotation.y=i;g.add(n)});
  for(let i=0;i<4;i++){const a=V3((r()-.5)*5,(r()-.5)*3,(r()-.5)*2);g.add(mesh(tube([a,a.clone().add(V3((r()-.5)*2,(r()-.5)*2,(r()-.5)*1.4)),a.clone().add(V3((r()-.5)*3,(r()-.5)*2,(r()-.5)*2))],.05,20,6),gloss(0x80ffc0,{transparent:true,opacity:.7})))}
  const s=stellar({id:'astro',col:0x8affc0,n:8,len:.8,th:.04});s.scale.setScalar(.6);s.position.set(-.4,1.4,.8);g.add(s);return g}
const TIS={tis_plano:epi,tis_cubico:epi,tis_cilindrico:epi,tis_estrat:epi,tis_trans:epi,tis_glandular:glandular,tis_laxo:laxo,tis_denso:denso,tis_adiposo:adiposo,tis_cartilago:cartilago,tis_oseo:oseo,tis_mus_esq:musculo,tis_mus_card:musculo,tis_mus_liso:musculo,tis_nervioso:nervioso};
C.B.tis=function(it){const g=(TIS[it.viz]||epi)(it),root=G();root.add(g);
  return{root,cam:{t:[0,0,0],d:{tis_plano:7,tis_cubico:6,tis_cilindrico:8,tis_estrat:9,tis_trans:8,tis_glandular:8,tis_laxo:8,tis_denso:11,tis_adiposo:12,tis_cartilago:9,tis_oseo:10,tis_mus_esq:9,tis_mus_card:10,tis_mus_liso:8,tis_nervioso:9}[it.viz]||8},cap:'Tejido en 3D · cada bloque es una célula · arrastra para girar',bg:BGT,th:.7,ph:1.0,
    upd(t,dt){if(g.userData.upd)g.userData.upd(t)}}};
})();
