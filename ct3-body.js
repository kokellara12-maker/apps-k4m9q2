/* Cuerpo Total · escena 3D del cuerpo (organismo, regiones, sistemas y órganos) */
(function(){
const C=CT3,T=C.T,cl=C.cl;
const BONES=['Cráneo','Columna','Costillas','Clavículas y escápulas','Pelvis','Húmero','Radio y cúbito','Manos','Fémur','Tibia y peroné','Pies'];
const MUSC=['Pectoral','Deltoides','Bíceps','Tríceps','Antebrazo','Oblicuo','Glúteo','Cuádriceps','Isquiotibiales','Gemelos','Tibial','Trapecio','Dorsal','Abdominales','Cuello','Serrato'];
const LU=['Pulmón derecho','Pulmón izquierdo'],KI=['Riñón derecho','Riñón izquierdo'],GUT=['Estómago','Hígado','Vesícula','Páncreas','Intestino delgado','Intestino grueso','Esófago'];
/* qué piezas ilumina cada ficha */
const NM={
 cerebro:['Cerebro'],cerebelo:['Cerebelo'],medula:['Médula'],piel:['Piel'],corazon:['Corazón','Aurículas','Aorta'],aorta:['Aorta'],arterias:['Arterias'],venas:['Venas'],capilares:['Arterias','Venas'],
 pulmones:LU,traquea:['Tráquea'],bronquios:['Bronquios'],diafragma:['Diafragma'],esofago:['Esófago'],estomago:['Estómago'],intest_del:['Intestino delgado'],intest_gru:['Intestino grueso'],higado:['Hígado'],vesicula:['Vesícula'],pancreas:['Páncreas'],
 rinones:KI,ureteres:['Uréteres'],vejiga:['Vejiga'],bazo:['Bazo'],tiroides:['Tiroides'],suprarrenales:['Suprarrenales'],timo:['Timo'],apendice:['Apéndice'],utero:['Útero'],ovarios:['Ovarios'],trompas:['Trompas'],prostata:['Próstata'],testiculos:['Testículos'],
 ojo:['Ojo'],oido:['Oído'],nariz:['Nariz'],lengua:['Lengua'],nervio_vago:['Nervio vago'],nervio_ciatico:['Nervio ciático'],
 craneo:['Cráneo'],columna:['Columna'],costillas:['Costillas'],clavicula:['Clavículas y escápulas'],humero:['Húmero'],radio_cubito:['Radio y cúbito'],pelvis_osea:['Pelvis'],femur:['Fémur'],tibia:['Tibia y peroné'],pie_oseo:['Pies','Manos'],
 biceps:['Bíceps'],triceps:['Tríceps'],deltoides:['Deltoides'],pectoral:['Pectoral'],dorsal:['Dorsal'],abdominales:['Abdominales'],gluteo:['Glúteo'],cuadriceps:['Cuádriceps'],isquios:['Isquiotibiales'],gemelos:['Gemelos','Tibial'],musc_cardiaco:['Corazón','Aurículas'],
 sangre:['Arterias','Venas'],microbiota:['Intestino grueso','Intestino delgado'],
 s_esq:BONES,s_mus:MUSC,s_ner:['Cerebro','Cerebelo','Médula','Nervio vago','Nervio ciático'],s_end:['Tiroides','Suprarrenales','Páncreas','Timo'],s_car:['Corazón','Aurículas','Aorta','Arterias','Venas'],
 s_lin:['Bazo','Timo'],s_res:LU.concat(['Tráquea','Bronquios','Diafragma']),s_dig:GUT,s_uri:KI.concat(['Uréteres','Vejiga']),s_rep:['Útero','Ovarios','Trompas','Próstata','Testículos'],s_teg:['Piel'],s_sen:['Ojo','Oído','Nariz','Lengua']
};
/* regiones del organismo: [ymin,ymax,xmin,xmax] */
const REG={cabeza:[1.55,1.85,-.2,.2],cuello:[1.46,1.62,-.1,.1],torax:[1.0,1.5,-.21,.21],abdomen:[.93,1.22,-.2,.2],pelvis:[.78,.98,-.2,.2],brazo:[.85,1.5,.17,.4],mano:[.75,.9,.2,.4],pierna:[.08,.92,-.2,.2],pie:[0,.1,-.2,.2]};
const ZOV={rinones:-.05,suprarrenales:-.05,medula:-.05,nervio_ciatico:-.05,pancreas:.0,hipofisis:.0,pineal:-.02,hipotalamo:.0,tronco_enc:-.03,gluteo:-.07,dorsal:-.08,sudoriparas:.09,ganglios:.04};
const SYS_ORG=new Set(['sistemas']);

C.B.body=function(it,ALL){
  const BD=CTBody(T,window.V3),root=new T.Group();root.add(BD.body);
  const L=BD.layers,V=BD.V,om=BD.orgMat;
  /* ---- piezas extra con nombre ---- */
  const org=L.organo;
  function ex(name,geo,col,x,y,z,sx,sy,sz,rx,ry,rz,mat){const m=new T.Mesh(geo,mat||om(col,[col[0]*.6,col[1]*.5,col[2]*.5],.42,1.4));m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);m.rotation.set(rx||0,ry||0,rz||0);m.userData.name=name;org.add(m);return m}
  const S=(r)=>new T.SphereGeometry(r,20,16);
  [-1,1].forEach(s=>{ex('Tiroides',S(.016),[200,110,110],s*.017,1.515,.028,1,1.7,.8,0,0,s*.25)});ex('Tiroides',S(.008),[200,110,110],0,1.51,.034,2,.6,.8);
  ex('Timo',S(.025),[225,190,170],0,1.42,.055,1.3,1.1,.5);
  [-1,1].forEach(s=>{ex('Suprarrenales',S(.014),[230,190,90],s*.06,1.13,-.05,1.2,.8,.7,0,0,s*.4);
    ex('Ovarios',S(.011),[230,200,190],s*.052,.955,.025,1.3,.9,.9);ex('Testículos',S(.018),[225,190,170],s*.02,.8,.045,.85,1.25,.9);
    org.add((()=>{const m=new T.Mesh(C.tube([V(s*.012,.97,.03),V(s*.04,.985,.03),V(s*.065,.965,.028),V(s*.06,.945,.03)],.0028,24,6),om([230,170,160],[170,110,110],.4));m.userData.name='Trompas';return m})())});
  (()=>{const g=new T.SphereGeometry(.026,22,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)*(.55+.45*(y/.026+1)/2)*1.1,y*1.3,p.getZ(i)*.8)}g.computeVertexNormals();ex('Útero',g,[215,120,130],0,.945,.03,1,1,1,.15,0,0)})();
  ex('Próstata',S(.012),[225,170,140],0,.895,.025,1.3,.9,1);
  ex('Apéndice',new T.CapsuleGeometry(.0035,.03,4,8),[210,150,130],-.075,.94,.045,1,1,1,0,0,.6);
  (()=>{const g=new T.SphereGeometry(.1,28,10,0,6.283,0,1.4),m=ex('Diafragma',g,[200,110,100],0,1.235,0,1.4,.7,.85)})();
  org.add((()=>{const m=new T.Mesh(C.tube([V(0,1.56,-.012),V(0,1.46,-.012),V(.004,1.34,-.01),V(.018,1.24,.0),V(.04,1.19,.03)],.0075,40,10),om([220,140,130],[170,90,90],.4));m.userData.name='Esófago';return m})());
  [-1,1].forEach(s=>{const e=ex('Ojo',S(.0125),[245,245,245],s*.037,1.69,.082,1,1,1,0,0,0,C.gloss(0xf4f4f6,{roughness:.15}));const ir=new T.Mesh(new T.CircleGeometry(.0058,20),new T.MeshBasicMaterial({color:0x2a6a9a}));ir.position.z=.0126;e.add(ir);const pu=new T.Mesh(new T.CircleGeometry(.0026,16),new T.MeshBasicMaterial({color:0x000}));pu.position.z=.0127;e.add(pu);
    ex('Oído',new T.TorusGeometry(.016,.004,10,24,5.2),[230,170,150],s*.098,1.69,0,.8,1.3,.8,0,s*1.5,0)});
  ex('Nariz',new T.ConeGeometry(.012,.034,14),[230,170,150],0,1.678,.1,1,1,1,-.3,0,0);
  ex('Lengua',S(.03),[225,110,120],0,1.627,.04,1,.4,1.5);
  org.add((()=>{const m=new T.Mesh(C.tube([V(.05,1.6,.0),V(.04,1.46,.015),V(.03,1.3,.02),V(.04,1.2,.04)],.0025,40,6),new T.MeshStandardMaterial({color:0xffe27a,roughness:.4,emissive:0x443300}));m.userData.name='Nervio vago';return m})());
  [-1,1].forEach(s=>{const m=new T.Mesh(C.tube([V(s*.05,.95,-.05),V(s*.09,.8,-.06),V(s*.1,.6,-.05),V(s*.1,.45,-.04),V(s*.1,.3,-.03),V(s*.095,.1,0)],.0032,60,6),new T.MeshStandardMaterial({color:0xffe27a,roughness:.4,emissive:0x443300}));m.userData.name='Nervio ciático';L.organo.add(m)});
  /* ---- catálogo de mallas ---- */
  const all=[];root.traverse(o=>{if(o.isMesh){let ly=null;for(const k in L){let p=o.parent;while(p){if(p===L[k]){ly=k;break}p=p.parent}if(ly)break}const b=new T.Box3().setFromObject(o);o.userData.ly=ly;o.userData.ctr=b.getCenter(new T.Vector3());o.userData.box=b;o.userData.orig=o.material;all.push(o)}});
  const W=(it.loc)?{x:(it.loc[0]-.5)*.9,y:1.8*(1-it.loc[1]),z:ZOV[it.id]==null?.035:ZOV[it.id],pair:it.loc[3]}:null;
  /* ---- selección ---- */
  let names=NM[it.id]||null,reg=REG[it.id]||null,whole=it.id==='cuerpo',pin=null;
  const tgt=new Set();
  if(reg)all.forEach(o=>{if(o.userData.ly==='piel')return;const c=o.userData.ctr;if(c.y>=reg[0]&&c.y<=reg[1]&&Math.abs(c.x)>=(reg[2]<0?-1:reg[2])-(reg[2]<0?0:0)&&(reg[2]<0?Math.abs(c.x)<=reg[3]:(Math.abs(c.x)>=reg[2]&&Math.abs(c.x)<=reg[3])))tgt.add(o)});
  if(names)all.forEach(o=>{if(names.includes(o.userData.name))tgt.add(o)});
  if(!tgt.size&&!whole&&W)pin=W;
  /* capas */
  const hasTgt=tgt.size>0;
  const tl=new Set();tgt.forEach(o=>tl.add(o.userData.ly));
  const ghostCol={hueso:0xe8dfc8,organo:0xe08a8a,musculo:0xc05050,sangre:0xd04050,piel:0xe0a888};
  const gm={};Object.keys(ghostCol).forEach(k=>gm[k]=C.memb(ghostCol[k],k==='piel'?.05:.07,ghostCol[k]));
  const tms=[];
  all.forEach(o=>{const ly=o.userData.ly;
    if(tgt.has(o)){o.visible=true;if(o.material.emissive){const m=o.material.clone();m.emissive=new T.Color(0x6a1a10);m.emissiveIntensity=.35;o.material=m;tms.push(m)}if(ly==='piel'){o.material=o.material.clone();o.material.opacity=.55}return}
    if(whole){o.visible=ly==='piel'||ly==='hueso'||ly==='organo'||ly==='sangre';if(ly==='piel'){o.material=o.material.clone();o.material.opacity=.3}return}
    const rel=ly==='piel'||tl.has(ly)||ly==='hueso'||(ly==='organo'&&(pin||tl.has('organo')))||(ly==='sangre'&&tl.has('sangre'));
    o.visible=rel;if(rel){o.material=gm[ly];o.renderOrder=-1}});
  if(hasTgt&&reg){}
  L.sangre.visible=true;
  /* pin / marcador */
  const pins=new T.Group();root.add(pins);let pinHalo=[];
  if(pin){(pin.pair?[-1,1]:[1]).forEach(s=>{const g=new T.Group();g.position.set(pin.pair?s*Math.abs(pin.x):pin.x,pin.y,pin.z);const r=Math.max(.012,(it.loc[2]||.03)*.45);
    g.add(C.sph(r,C.glow(0xffd36a,1.4),0,0,0,16));const h=C.halo(0xffa040,r*7,.9);g.add(h);pinHalo.push(h);pins.add(g)})}
  /* cámara */
  let ct=[0,.9,0],d=3.4,cap='Vista frontal · arrastra para girar';
  if(hasTgt){const b=new T.Box3();tgt.forEach(o=>{if(o.userData.ly!=='piel')b.union(o.userData.box)});if(!b.isEmpty()){const c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());ct=[c.x,c.y,c.z];d=cl(Math.max(sz.x,sz.y*.9,sz.z)*3.1+.35,.65,3.4);if(whole||sz.y>1.15){ct=[0,.9,0];d=3.3}}}
  else if(pin){ct=[pin.pair?0:pin.x,pin.y,0];d=pin.pair?cl((it.loc[2]||.05)*5+.8,.9,2.2):cl((it.loc[2]||.03)*8+.55,.55,1.5)}
  if(pin||(!hasTgt&&!whole))cap='Zona marcada en amarillo · el cuerpo es transparente';
  if(it.lv==='s')cap='Las piezas del sistema se iluminan';
  const cam={t:ct,d,min:Math.max(.25,d*.3),max:Math.max(4.2,d*1.8)};
  const bs=[];BD.beat.forEach(m=>bs.push([m,m.scale.clone()]));
  return{root,cam,cap,th:.35,ph:1.35,bg:'radial-gradient(ellipse at 50% 30%,#1b2a4a,#070b14 75%)',
    upd(t){const bp=Math.pow(Math.max(0,Math.sin(t*6.2)),3),k=1+.07*bp;bs.forEach(([m,s])=>m.scale.copy(s).multiplyScalar(k));
      tms.forEach(m=>{m.emissiveIntensity=.25+.35*(.5+.5*Math.sin(t*3))});
      pinHalo.forEach(h=>h.scale.setScalar(.14*(1+.25*Math.sin(t*4))));
      BD.flows.forEach(f=>f.sp.forEach(s=>{const u=((s.t+t*f.speed*.35)%1+1)%1;s.m.position.copy(f.cv.getPoint(u))}))}}
};
})();
