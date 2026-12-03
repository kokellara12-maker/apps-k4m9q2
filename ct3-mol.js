/* Cuerpo Total · moléculas, átomos y partículas en 3D */
(function(){
const C=CT3,T=C.T,TAU=C.TAU,rng=C.rng,hash=C.hash,gloss=C.gloss,soft=C.soft,glow=C.glow,sph=C.sph,inst=C.inst,tube=C.tube,V3=C.V3,fib=C.fib;
const G=()=>new T.Group();
const BGM='radial-gradient(ellipse at 50% 40%,#18284a,#060a14 78%)',BGA='radial-gradient(ellipse at 50% 45%,#1a1640,#05050f 78%)';
const CPK=CTViz.CPK,RAD=CTViz.RAD;
const col=a=>new T.Color().setRGB(a[0]/255,a[1]/255,a[2]/255,T.SRGBColorSpace);
function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);if(x!=null)o.position.set(x,y,z);return o}

/* ---- bola y palo genérico ---- */
function ballStick(atoms,bonds,o){o=o||{};const g=G(),k=o.k||.82;
  const P=atoms.map(a=>[a[1],a[2],a[3]]);let cx=0,cy=0,cz=0;P.forEach(p=>{cx+=p[0];cy+=p[1];cz+=p[2]});cx/=P.length;cy/=P.length;cz/=P.length;P.forEach(p=>{p[0]-=cx;p[1]-=cy;p[2]-=cz});
  let R=0;P.forEach(p=>{R=Math.max(R,Math.hypot(...p))});
  g.add(inst(new T.SphereGeometry(1,36,26),gloss(0xffffff,{roughness:.22}),atoms.map((a,i)=>({p:P[i],s:(RAD[a[0]]||.5)*k,c:col(CPK[a[0]]||[160,160,180])}))));
  const bl=[];bonds.forEach(([i,j,n])=>{n=n||1;const a=P[i],b=P[j],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;
    const nn=[-d[1],d[0],0],m=Math.hypot(...nn)<.01?[0,-d[2],d[1]]:nn,mm=Math.hypot(...m)||1,off=.15;
    const offs=n===1?[0]:n===2?[-1,1]:[-1.4,0,1.4];offs.forEach(s=>{const q=[m[0]/mm*off*s,m[1]/mm*off*s,m[2]/mm*off*s];bl.push({a:[a[0]+q[0],a[1]+q[1],a[2]+q[2]],b:[b[0]+q[0],b[1]+q[1],b[2]+q[2]],r:n===1?.11:.065,c:0xc4ccdc})})});
  g.add(C.bonds(bl,gloss(0xffffff,{roughness:.3}),10));g.userData.R=R+.6;return g}
function hconf(atoms,bonds){return{atoms,bonds}}

/* ---- molécula a partir de la fórmula (esquema 3D) ---- */
const VAL={C:4,N:3,O:2,S:2,P:4,Co:4,I:1,Cl:1,F:1,Na:1,K:1,Ca:2,Mg:2,Fe:3,Zn:2,Cu:2,H:1};
function autoMol(f,seed){const r=rng(seed),order=['C','N','O','S','P','Co','I','Cl','F','Na','K','Ca','Mg','Fe','Zn','Cu'];let heavy=[],nH=f.H||0;
  order.forEach(e=>{for(let i=0;i<(f[e]||0);i++)heavy.push(e)});Object.keys(f).forEach(e=>{if(e!=='H'&&!order.includes(e))for(let i=0;i<f[e];i++)heavy.push(e)});
  const cap=38;if(heavy.length>cap){const k=cap/heavy.length;const h2=[];order.forEach(e=>{const n=Math.max(1,Math.round(heavy.filter(x=>x===e).length*k));if(heavy.includes(e))for(let i=0;i<n;i++)h2.push(e)});heavy=h2.slice(0,cap);nH=Math.round(nH*k)}
  const A=[],B=[],bc=[];const add=(e,p)=>{A.push([e,p[0],p[1],p[2]]);bc.push(0);return A.length-1};
  if(!heavy.length)heavy=['C'];add(heavy[0],[0,0,0]);
  for(let i=1;i<heavy.length;i++){const e=heavy[i];let cand=[];for(let j=0;j<A.length;j++)if(bc[j]<(VAL[A[j][0]]||2)&&(A[j][0]==='C'||A[j][0]==='P'||A[j][0]==='Co'||heavy.length<4))cand.push(j);if(!cand.length)for(let j=0;j<A.length;j++)if(bc[j]<(VAL[A[j][0]]||2))cand.push(j);if(!cand.length)cand=[A.length-1];
    const par=e==='C'||r()<.55?cand[cand.length-1]:cand[(r()*cand.length)|0],pp=A[par];let best=null,bd=-1;
    for(let t=0;t<20;t++){const d=V3(r()-.5,r()-.5,r()-.5).normalize().multiplyScalar(1.42),q=[pp[1]+d.x,pp[2]+d.y,pp[3]+d.z];let md=9;A.forEach((a,k)=>{if(k!==par)md=Math.min(md,Math.hypot(a[1]-q[0],a[2]-q[1],a[3]-q[2]))});if(md>bd){bd=md;best=q}}
    const k=add(e,best);B.push([par,k,(e==='O'&&A[par][0]==='C'&&r()<.4)?2:1]);bc[par]+=B[B.length-1][2];bc[k]+=B[B.length-1][2]}
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){if(bc[i]<(VAL[A[i][0]]||1)&&bc[j]<(VAL[A[j][0]]||1)&&Math.hypot(A[i][1]-A[j][1],A[i][2]-A[j][2],A[i][3]-A[j][3])<2.1&&!B.some(b=>(b[0]===i&&b[1]===j)||(b[0]===j&&b[1]===i))&&A[i][0]==='C'&&A[j][0]==='C'){B.push([i,j,1]);bc[i]++;bc[j]++}}
  let hLeft=nH,guard=0;while(hLeft>0&&guard++<400){let did=false;for(let i=0;i<A.length&&hLeft>0;i++){if(bc[i]<(VAL[A[i][0]]||1)){const nb=[];B.forEach(b=>{if(b[0]===i)nb.push(b[1]);else if(b[1]===i)nb.push(b[0])});const m=V3(0,0,0);nb.forEach(j=>m.add(V3(A[j][1]-A[i][1],A[j][2]-A[i][2],A[j][3]-A[i][3]).normalize()));
      const d=m.lengthSq()>.01?m.negate().normalize():V3(r()-.5,r()-.5,r()-.5).normalize();d.add(V3((r()-.5)*.9,(r()-.5)*.9,(r()-.5)*.9)).normalize().multiplyScalar(1.0);const h=add('H',[A[i][1]+d.x,A[i][2]+d.y,A[i][3]+d.z]);B.push([i,h,1]);bc[i]++;bc[h]++;hLeft--;did=true}}if(!did)break}
  return{atoms:A,bonds:B}}

/* ---- escena de moléculas pequeñas ---- */
function realMol(it){const key=it.viz,M=CTViz.MOL;
  if(key==='mol_glucosa')return glucose();
  if(M[key]){const m=M[key](it);return{atoms:m.atoms,bonds:m.bonds}}
  const f=CTViz.formula(it)||{C:6,H:12,O:6};return autoMol(f,hash(it.id))}
function glucose(){const A=[],B=[],add=(e,x,y,z)=>{A.push([e,x,y,z]);return A.length-1};
  const ring=[];for(let i=0;i<6;i++){const a=i*Math.PI/3,z=(i%2?.26:-.26);ring.push(add(i===0?'O':'C',Math.cos(a)*1.45,z,Math.sin(a)*1.45))}for(let i=0;i<6;i++)B.push([ring[i],ring[(i+1)%6],1]);
  const sub=(i,eq,e)=>{const a=A[ring[i]],d=Math.hypot(a[1],a[3]),dir=[a[1]/d,a[3]/d],up=(i%2?1:-1),eqv=eq?[dir[0]*1.35,up*.35*0+(i%2?.4:-.4)*-.2,dir[1]*1.35]:[dir[0]*.35,up*1.4,dir[1]*.35];const o=add('O',a[1]+eqv[0],a[2]+eqv[1],a[3]+eqv[2]);B.push([ring[i],o,1]);const h=add('H',A[o][1]+(dir[0]*.55)*(1),A[o][2]+(eq?-.3:.5)*up,A[o][3]+dir[1]*.55);B.push([o,h,1]);const hc=add('H',a[1]+(eq?dir[0]*.2:dir[0]*.55),a[2]-up*(eq?.95:.4),a[3]+(eq?dir[1]*.2:dir[1]*.55));B.push([ring[i],hc,1])};
  sub(1,true);sub(2,true);sub(3,true);sub(4,true);
  const a5=A[ring[5]],d5=Math.hypot(a5[1],a5[3]);const c6=add('C',a5[1]+a5[1]/d5*1.4,a5[2]+.4,a5[3]+a5[3]/d5*1.4);B.push([ring[5],c6,1]);const o6=add('O',A[c6][1]+A[c6][1]/Math.hypot(A[c6][1],A[c6][3])*1.1,A[c6][2]+.9,A[c6][3]+A[c6][3]/Math.hypot(A[c6][1],A[c6][3])*1.1);B.push([c6,o6,1]);const h6=add('H',A[o6][1]*1.12,A[o6][2]+.3,A[o6][3]*1.12);B.push([o6,h6,1]);
  [[c6,.3,.9],[c6,-.5,-.6]].forEach(([c,y,z])=>{const h=add('H',A[c][1]+z*.6,A[c][2]-.9+y*.1,A[c][3]+(z>0?-.5:.8));B.push([c,h,1])});
  const o1=add('O',Math.cos(Math.PI*5/3+.0)*2.4,.3,Math.sin(Math.PI*5/3)*2.4);return{atoms:A,bonds:B}}
function waterAt(g,p,toward,rot){const w=G(),a=[['O',0,0,0],['H',.76,.59,0],['H',-.76,.59,0]];const bs=ballStick(a,[[0,1,1],[0,2,1]],{k:.55});bs.children.forEach(c=>w.add(c.clone()));w.children.forEach(()=>{});return w}

/* ---- ADN / ARN ---- */
function helixPts(n,R,rise,twist,phase){const p=[];for(let i=0;i<n;i++){const a=i*twist+phase;p.push(V3(Math.cos(a)*R,(i-n/2)*rise,Math.sin(a)*R))}return p}
function dna(){const g=G(),N=44,R=1.05,rise=.34,tw=Math.PI/5,pairs=[[0xffb040,0x4ac870],[0xf05060,0x5a90f0]];
  const sA=helixPts(N,R,rise,tw,0),sB=helixPts(N,R,rise,tw,Math.PI*1.18);
  const mb=gloss(0x4a9aff,{roughness:.2}),mb2=gloss(0x7ab8ff,{roughness:.2});g.add(mesh(tube(sA,.12,N*8,10),mb));g.add(mesh(tube(sB,.12,N*8,10),mb2));
  const ph=[];sA.forEach(p=>ph.push({p:[p.x,p.y,p.z],s:.2,c:0xffa030}));sB.forEach(p=>ph.push({p:[p.x,p.y,p.z],s:.2,c:0xffa030}));g.add(inst(new T.SphereGeometry(1,16,12),gloss(0xffffff),ph));
  const bl=[],hb=[];for(let i=0;i<N;i++){const a=sA[i],b=sB[i],pr=pairs[(i*7+3)%2],fl=((i*3)%4)<2,m=[(a.x+b.x)/2*.0+(a.x*.58+b.x*.42),(a.y+b.y)/2,(a.z*.58+b.z*.42)];
    bl.push({a:[a.x*.8,a.y,a.z*.8],b:m,r:.1,c:fl?pr[0]:pr[1]});bl.push({a:m,b:[b.x*.8,b.y,b.z*.8],r:.1,c:fl?pr[1]:pr[0]});hb.push({p:[m[0],m[1],m[2]],s:.045,c:0xffffff})}
  g.add(C.bonds(bl,gloss(0xffffff,{roughness:.3}),10));g.add(inst(new T.SphereGeometry(1,8,6),glow(0xffffff,1),hb));g.rotation.z=.18;g.userData.R=6.2;return g}
function rna(){const g=G(),N=30,pts=[],r=rng(4);for(let i=0;i<N;i++){const a=i*.62;pts.push(V3((i-N/2)*.33,Math.sin(a)*.9,Math.cos(a)*.9))}
  g.add(mesh(tube(pts,.11,N*8,10),gloss(0xff9a6a)));const bs=[],sp=[];pts.forEach((p,i)=>{const d=V3(0,p.y*.6,p.z*.6),end=p.clone().sub(d.clone().multiplyScalar(1.6));const c=[0xffb040,0x4ac870,0xf05060,0x5a90f0][(i*5+3)%4];sp.push({a:[p.x,p.y,p.z],b:[end.x,end.y,end.z],r:.08,c:0xd0d0e0});bs.push({p:[end.x,end.y,end.z],s:.2,c});g.add(mesh(new T.BoxGeometry(.3,.12,.3),gloss(c),end.x,end.y,end.z))});
  g.add(inst(new T.SphereGeometry(1,16,12),gloss(0xffa030),pts.map(p=>({p:[p.x,p.y,p.z],s:.18}))));g.add(C.bonds(sp,gloss(0xffffff),8));g.userData.R=5.5;return g}

/* ---- proteínas ---- */
function fold(n,seed,sc){const r=rng(seed),pts=[],cols=[];let p=V3(0,0,0),d=V3(r()-.5,r()-.5,r()-.5).normalize(),i=0;
  while(i<n){const helix=r()<.55,L=helix?8+((r()*10)|0):4+((r()*5)|0);
    if(helix){const ax=d.clone(),u=V3(1,0,0).cross(ax).normalize();if(u.lengthSq()<.01)u.set(0,1,0).cross(ax).normalize();const v=ax.clone().cross(u);for(let k=0;k<L&&i<n;k++,i++){const a=k*1.745;pts.push(p.clone().addScaledVector(ax,k*.2).addScaledVector(u,Math.cos(a)*.42).addScaledVector(v,Math.sin(a)*.42));cols.push(i/n)}p=p.clone().addScaledVector(ax,L*.2)}
    else{for(let k=0;k<L&&i<n;k++,i++){d.add(V3((r()-.5)*1.5,(r()-.5)*1.5,(r()-.5)*1.5)).normalize();p=p.clone().addScaledVector(d,.34);pts.push(p.clone());cols.push(i/n)}}
    d.add(V3((r()-.5)*1.4,(r()-.5)*1.4,(r()-.5)*1.4)).normalize()}
  const cen=V3(0,0,0);pts.forEach(q=>cen.add(q));cen.multiplyScalar(1/pts.length);pts.forEach(q=>q.sub(cen).multiplyScalar(sc||1));return{pts,cols}}
function chainMesh(pts,cols,rad,hue0,hue1){const curve=C.curveOf(pts),geo=new T.TubeGeometry(curve,pts.length*5,rad,10,false),p=geo.attributes.position,cs=[],tmp=new T.Color();
  const seg=pts.length*5+1,per=11;for(let i=0;i<p.count;i++){const ring=Math.floor(i/per),u=ring/seg;tmp.setHSL(hue0+(hue1-hue0)*u,.7,.55);cs.push(tmp.r,tmp.g,tmp.b)}geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));return mesh(geo,gloss(0xffffff,{vertexColors:true,roughness:.25}))}
function heme(fe){const g=G();const ring=mesh(new T.TorusGeometry(.26,.07,10,24),gloss(0xd02030));ring.rotation.x=Math.PI/2;g.add(ring);for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;g.add(sph(.075,gloss(0x4a70e0),Math.cos(a)*.26,0,Math.sin(a)*.26,12))}g.add(sph(.12,gloss(0xff9a30,{metalness:.5}),0,0,0,16));g.add(C.halo(0xff5030,.9,.5));return g}
function protein(it){const id=it.id,g=G();
  if(id==='hemoglobina'){const sp=[[-1.4,0,-.9],[1.4,0,-.9],[-1.0,0,1.2],[1.0,0,1.2]];sp.forEach((q,i)=>{const f=fold(70,hash(id)+i,.9);const c=chainMesh(f.pts,f.cols,.17,i<2?.58:.0,i<2?.68:.07);c.position.set(q[0]*.9,q[1],q[2]*.9);g.add(c);const h=heme();h.position.set(q[0]*.9,0,q[2]*.9);g.add(h)});g.userData.R=5}
  else if(id==='colageno'){for(let s=0;s<3;s++){const pts=[];for(let i=0;i<=80;i++){const a=i*.2+s*TAU/3;pts.push(V3(Math.cos(a)*.4,(i-40)*.1,Math.sin(a)*.4))}g.add(mesh(tube(pts,.17,260,10),gloss(new T.Color().setHSL(.07+s*.04,.7,.58))))}
    const bs=[];for(let i=0;i<=80;i+=2)bs.push({p:[0,(i-40)*.1,0],s:.1,c:0xffd060});g.add(inst(new T.SphereGeometry(1,10,8),gloss(0xffffff),bs));g.rotation.z=.9;g.userData.R=5}
  else if(id==='anticuerpo'){const dom=(x,y,z,s,c,rx,ry,rz)=>{const m=mesh(new T.SphereGeometry(1,32,24),gloss(c,{roughness:.3}),x,y,z);m.scale.set(s[0],s[1],s[2]);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m};
    const H=0x4a7aff,Lc=0x6ae0ff,F=0x9a6aff;
    [-.28,.28].forEach((x,i)=>{dom(x,-1.9,0,[.26,.55,.26],F);dom(x,-1.2,0,[.26,.5,.26],F);dom(x,-.5,0,[.26,.46,.26],F)});dom(0,-2.45,0,[.38,.1,.22],F);
    [-1,1].forEach(s=>{const a=s*.9;const px=(t)=>s*(.45+t*.7),py=(t)=>.3+t*1.05;[0,1].forEach(k=>{dom(s*(.55+.2*k)+(.0),.05+k*.0+(k?.35:0),0,[.26,.5,.26],H,0,0,s*-.5);});
      dom(s*.95,.7,0,[.28,.52,.28],H,0,0,s*-.9);dom(s*1.5,1.2,0,[.28,.5,.28],H,0,0,s*-.9);dom(s*1.0,.9,.0,[.5,.2,.1],0x000000);
      dom(s*.9,.45,.34,[.26,.5,.26],Lc,0,0,s*-.9);dom(s*1.5,1.05,.34,[.26,.46,.26],Lc,0,0,s*-.9);
      g.add(sph(.13,gloss(0xffd040),s*1.95,1.65,0,12));g.add(C.halo(0xffe080,.8,.6)).position.set(s*1.95,1.65,0)});
    g.children.filter(c=>c.material&&c.material.color&&c.material.color.getHex()===0).forEach(c=>g.remove(c));
    g.add(mesh(tube([[0,-.3,0],[0,.1,0]],.09,8,8),gloss(0xffa040)));g.position.y=-.2;g.userData.R=4}
  else if(id==='miosina'){for(let s=0;s<2;s++){const pts=[];for(let i=0;i<=80;i++){const a=i*.28+s*Math.PI;pts.push(V3((i-40)*.1+1.2,Math.cos(a)*.14,Math.sin(a)*.14))}g.add(mesh(tube(pts,.07,200,8),gloss(0x40b0ff)))}
    [-1,1].forEach(s=>{const hd=mesh(new T.SphereGeometry(1,32,24),gloss(0xff4a80),-2.9,s*.75,0);hd.scale.set(.6,.42,.42);hd.rotation.z=s*.5;g.add(hd);g.add(mesh(tube([[-2.7,s*.45,0],[-2.3,s*.15,0],[-2.0,s*.05,0]],.07,10,8),gloss(0xffa040)));g.add(sph(.16,gloss(0xffd060),-3.2,s*.95,0,12))});g.userData.R=4.6}
  else if(id==='actina_m'){const m=[];for(let s=0;s<2;s++)for(let i=0;i<40;i++){const a=i*.5+s*Math.PI;m.push({p:[(i-20)*.2,Math.cos(a)*.55,Math.sin(a)*.55],s:.34,c:new T.Color().setHSL(.07+s*.05,.8,.56)})}g.add(inst(new T.SphereGeometry(1,22,16),gloss(0xffffff),m));
    const tp=[];for(let i=0;i<=40;i++){const a=i*.5+1.4;tp.push(V3((i-20)*.2,Math.cos(a)*.78,Math.sin(a)*.78))}g.add(mesh(tube(tp,.05,200,8),gloss(0x60e0ff)));g.rotation.z=.2;g.userData.R=5}
  else if(id==='queratina'||id==='adn_pol'){if(id==='queratina'){for(let s=0;s<7;s++){const a0=s*TAU/7,pts=[];for(let i=0;i<=60;i++){const a=i*.18+a0;pts.push(V3((i-30)*.12+0,Math.cos(a0+i*.05)*.55+Math.cos(a)*.16,Math.sin(a0+i*.05)*.55+Math.sin(a)*.16))}g.add(mesh(tube(pts,.07,160,8),gloss(new T.Color().setHSL(.1+s*.03,.6,.62))))}g.rotation.z=.4;g.userData.R=4.5}
    else{g.add(dna()).scale.setScalar(.55);const cl=[];for(let i=0;i<14;i++){const a=i/14*TAU;cl.push({p:[Math.cos(a)*1.9,0,Math.sin(a)*1.9],s:.55,c:new T.Color().setHSL(.02+i*.012,.8,.58)})}const ring=inst(new T.SphereGeometry(1,24,18),gloss(0xffffff),cl);ring.rotation.x=Math.PI/2;g.add(ring);g.userData.R=5}}
  else{const n=id==='insulina'?44:id==='albumina'?150:id==='enzimas'?130:Math.min(150,80+hash(id)%50);const f=fold(n,hash(id),id==='insulina'?1.1:1);const c=chainMesh(f.pts,f.cols,.17,hash(id)%100/100,hash(id)%100/100+.6);g.add(c);
    if(id==='enzimas'){g.add(sph(.28,glow(0xffe060,1.6),1.1,.7,.5,16));g.add(C.halo(0xffd060,1.4,.6)).position.set(1.1,.7,.5)}
    if(id==='insulina'){const f2=fold(24,hash(id)+5,1.2);const c2=chainMesh(f2.pts,f2.cols,.15,.55,.7);c2.position.set(1.9,.3,0);g.add(c2);g.add(sph(.12,gloss(0xffe060),1,0,0,10))}
    g.userData.R=id==='albumina'?4.6:3.8}
  g.userData.upd=null;return g}

/* ---- escena de moléculas ---- */
C.B.mol=function(it){const k=it.viz,root=G();let g,cap='',R=4.2;
  if(k==='mol_adn'){g=dna();cap='Doble hélice: A–T y C–G unidas por puentes de hidrógeno';R=15}
  else if(k==='mol_arn'){g=rna();cap='Cadena simple de nucleótidos con sus bases';R=11}
  else if(k==='mol_prot'){g=protein(it);cap='Cadena de aminoácidos plegada (hélices y bucles) · modelo ilustrativo';R=(g.userData.R||4)*2.7}
  else if(k==='mol_bicapa'){g=C.O.membrana({n:11});cap='Bicapa lipídica: cabezas al agua, colas dentro';R=9}
  else if(k==='mol_ion'){const el={na_ion:'Na',k_ion:'K',ca_ion:'Ca',cl_ion:'Cl',bicarbonato:'C',hidrogeno_ion:'H'}[it.id]||'Na',q=CTViz.ION[it.id]?CTViz.ION[it.id][1]:1;g=G();g.add(mesh(new T.SphereGeometry((RAD[el]||.55)*1.5,48,36),gloss(col(CPK[el]||[160,160,200])),0,0,0));
    const ws=[];for(let i=0;i<7;i++){const w=G();const a=[['O',0,0,0],['H',.76,.59,0],['H',-.76,.59,0]];w.add(ballStick(a,[[0,1,1],[0,2,1]],{k:.5}));w.scale.setScalar(.5);w.userData.i=i;g.add(w);ws.push(w)}g.userData.ws=ws;g.userData.q=q;g.userData.upd=t=>{ws.forEach((w,i)=>{const a=t*.5*(1+(i%2)*.3)+i*TAU/7,Rr=2.4+(i%3)*.4,y=Math.sin(a*1.3+i)*1.2;w.position.set(Math.cos(a)*Rr,y,Math.sin(a)*Rr);w.lookAt(0,0,0);w.rotateX(q>0?-Math.PI/2:Math.PI/2)})};cap='Ion rodeado de moléculas de agua';R=7}
  else{const m=realMol(it);g=ballStick(m.atoms,m.bonds);R=Math.max(3.2,g.userData.R*2.6);cap=(m.atoms.length)+' átomos · modelo de bolas y palos'+(k==='mol_comp'?' (esquema aproximado)':'')}
  root.add(g);
  return{root,cam:{t:[0,0,0],d:R},cap,bg:BGM,th:.6,ph:1.25,upd(t,dt){if(g.userData.upd)g.userData.upd(t)}}};

/* ---- átomos (Bohr + nube) ---- */
C.B.atom=function(it){const [sh,Z,A]=it.viz.slice(5).split('|'),shells=sh.split(',').map(Number),z=+Z,a=+A,root=G(),r=rng(hash(it.id));
  const np=Math.min(z,26),nn=Math.min(a-z,26),tot=np+nn,Rn=.15*Math.cbrt(tot)+.1,nuc=G();root.add(nuc);
  const lst=[];fib(Math.max(tot,1),Rn).forEach((p,i)=>lst.push({p:[p[0]*(.7+.3*r()),p[1]*(.7+.3*r()),p[2]*(.7+.3*r())],s:.15,c:(i%2===0&&i/2<np)?0xe83a3a:0xb0b4c4}));nuc.add(inst(new T.SphereGeometry(1,20,14),gloss(0xffffff),lst));nuc.add(C.halo(0xff6a4a,Rn*5,.45));
  const orb=[],tilt=[0,1.0,.45,1.5,.8,.2];
  shells.forEach((ne,k)=>{const Rr=1.1+k*.62,gp=G();gp.rotation.set(tilt[k%6],k*.7,0);const ring=mesh(new T.TorusGeometry(Rr,.011,6,120),glow(0x6aa0ff,.9));ring.rotation.x=Math.PI/2;gp.add(ring);const es=[];for(let e=0;e<ne;e++){const el=G();el.add(sph(.11,glow(0x9ad8ff,2.2),0,0,0,12));el.add(C.halo(0x7ab8ff,.55,.9));gp.add(el);es.push(el)}root.add(gp);orb.push({gp,es,Rr,ne,k})});
  const cloud=[],Rm=1.1+shells.length*.62;for(let i=0;i<650;i++){const rr=Rm*Math.cbrt(r())*.98,u=fib(1,1)[0],th=r()*TAU,ph=Math.acos(2*r()-1);cloud.push([rr*Math.sin(ph)*Math.cos(th),rr*Math.sin(ph)*Math.sin(th),rr*Math.cos(ph)])}
  const cp=C.pts3(cloud,0x5a8aff,.05,.22);root.add(cp);
  return{root,cam:{t:[0,0,0],d:Rm*3.1,max:Rm*6},cap:`${z} ${z===1?'protón':'protones'} (rojo) · ${a-z} ${a-z===1?'neutrón':'neutrones'} (gris) · ${z} ${z===1?'electrón':'electrones'}${tot<a?' · núcleo reducido':''}`,bg:BGA,th:.5,ph:1.2,
    upd(t){orb.forEach(o=>{o.es.forEach((e,i)=>{const an=t*(1.5/(o.k+1))+i*TAU/o.ne+o.k;e.position.set(Math.cos(an)*o.Rr,0,Math.sin(an)*o.Rr)})});cp.rotation.y=t*.05}}};

/* ---- partículas ---- */
C.B.part=function(it){const k=it.viz.slice(5),root=G(),QC=[0xff3a3a,0x3aff6a,0x4a7aff];let upd=()=>{},cap='',d=5;
  if(k==='e'){root.add(sph(.09,glow(0xbfe4ff,3),0,0,0,16));const r=rng(7),pts=[];for(let i=0;i<900;i++){const g=()=>(r()+r()+r()+r()-2)*1.1;pts.push([g(),g(),g()])}const cp=C.pts3(pts,0x7ab8ff,.14,.7);root.add(cp);root.add(C.halo(0x6ab0ff,5,.45));upd=t=>{cp.rotation.y=t*.12;cp.rotation.x=t*.07};cap='Nube de probabilidad: el electrón no tiene una posición fija';d=6}
  else if(k==='q'){const u=it.id.endsWith('_u'),m=mesh(new T.SphereGeometry(.9,48,36),gloss(QC[0],{roughness:.15})),hl=C.halo(0xff4a4a,4.2,.6);root.add(m,hl);root.add(C.label(u?'u':'d','#fff',1.1));const lab=C.label(u?'+2/3':'−1/3','#cfe',.7);lab.position.y=-1.5;root.add(lab);upd=t=>{const i=(t/1.3)|0,c=QC[i%3];m.material.color.setHex(c);hl.material.color.setHex(c)};cap=(u?'Quark up':'Quark down')+' · carga de color: rojo, verde o azul';d=6}
  else if(k==='g'){const a=mesh(new T.SphereGeometry(.5,32,24),gloss(QC[0])),b=mesh(new T.SphereGeometry(.5,32,24),gloss(QC[2]));a.position.x=-2.2;b.position.x=2.2;root.add(a,b);const gl=mesh(new T.BufferGeometry(),glow(0xffe060,2));root.add(gl);upd=t=>{const p=[];for(let i=0;i<=120;i++){const u=i/120,x=-2.2+u*4.4,amp=Math.sin(u*Math.PI)*.38;p.push(V3(x,Math.sin(u*28-t*9)*amp,Math.cos(u*28-t*9)*amp))}gl.geometry.dispose();gl.geometry=tube(p,.05,240,6)};cap='Un gluón (amarillo) pega dos quarks';d=7}
  else{const isP=k==='p',ls=isP?['u','u','d']:['u','d','d'],cs=isP?[0,1,2]:[0,1,2],cols=cs.map(i=>QC[i]),qs=[];root.add(mesh(new T.SphereGeometry(1.5,48,36),C.memb(isP?0xff9090:0xb8bcc8,.18,isP?0xffb0b0:0xd0d4e0)));
    for(let i=0;i<3;i++){const q=G();q.add(sph(.42,gloss(cols[i],{roughness:.15}),0,0,0,28));q.add(C.halo(cols[i],1.5,.6));const lb=C.label(ls[i],'#fff',.55);q.add(lb);root.add(q);qs.push(q)}
    const gl=[0,1,2].map(()=>{const m=mesh(new T.BufferGeometry(),glow(0xffe060,2));root.add(m);return m});const sea=[],r=rng(5);for(let i=0;i<60;i++)sea.push([(r()-.5)*2.8,(r()-.5)*2.8,(r()-.5)*2.8]);const sp=C.pts3(sea.filter(p=>Math.hypot(...p)<1.4),0xffd080,.06,.5);root.add(sp);
    upd=t=>{const P=qs.map((q,i)=>{const a=t*.9+i*TAU/3;q.position.set(Math.cos(a)*.75,Math.sin(a*1.3+i)*.45,Math.sin(a)*.75);return q.position});[[0,1],[1,2],[2,0]].forEach(([i,j],n)=>{const A=P[i],B=P[j],p=[];for(let s=0;s<=20;s++){const u=s/20,w=Math.sin(u*Math.PI)*.1;p.push(A.clone().lerp(B,u).add(V3(Math.sin(u*14-t*8)*w,Math.cos(u*14-t*8)*w,0)))}gl[n].geometry.dispose();gl[n].geometry=tube(p,.035,40,5)});sp.rotation.y=t*.4};cap=(isP?'Protón: dos quarks up y uno down':'Neutrón: un quark up y dos down')+' unidos por gluones';d=6}
  return{root,cam:{t:[0,0,0],d},cap,bg:BGA,th:.4,ph:1.3,upd}};
})();
