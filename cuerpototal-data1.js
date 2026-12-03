/* Atlas del cuerpo humano · datos 1: escalas, organismo, sistemas y órganos
   Entrada: [id, nivel, nombre, emoji, texto, datos "etiqueta=valor;…", "padre1,padre2", loc[x,y,r,par], viz] */
window.CT=window.CT||{};
CT.LV=[
 {id:'o',n:'Organismo',e:'🧍',s:'≈ 1,7 m',x:0,d:'El cuerpo entero y sus regiones.'},
 {id:'s',n:'Sistemas',e:'🧬',s:'≈ 1 m',x:-.5,d:'Conjuntos de órganos que cumplen una gran función.'},
 {id:'g',n:'Órganos',e:'🫀',s:'≈ 1–50 cm',x:-1.5,d:'Estructuras formadas por varios tejidos con una función concreta.'},
 {id:'t',n:'Tejidos',e:'🧫',s:'≈ 0,1–10 mm',x:-3,d:'Grupos de células parecidas que trabajan juntas.'},
 {id:'c',n:'Células',e:'🦠',s:'≈ 5–100 µm',x:-5,d:'La unidad básica de la vida. El cuerpo tiene unos 200 tipos.'},
 {id:'r',n:'Orgánulos',e:'⚙️',s:'≈ 0,1–10 µm',x:-6.3,d:'Los “órganos” de la célula.'},
 {id:'m',n:'Moléculas',e:'🧪',s:'≈ 0,1–100 nm',x:-8.5,d:'Grupos de átomos unidos: agua, proteínas, ADN…'},
 {id:'a',n:'Átomos',e:'⚛️',s:'≈ 0,1 nm',x:-10,d:'Los elementos químicos que forman todo el cuerpo.'},
 {id:'p',n:'Partículas',e:'✨',s:'≈ 1 fm (10⁻¹⁵ m)',x:-15,d:'Lo más pequeño: electrones, protones, neutrones y quarks.'}
];
CT.D1=[
/* ---------------- ORGANISMO ---------------- */
['cuerpo','o','Cuerpo humano adulto','🧍','Un organismo pluricelular formado por unos 37 billones de células humanas, organizadas en tejidos, órganos y sistemas que mantienen el equilibrio interno (homeostasis).','Células humanas=≈ 3,7 × 10¹³ (37 billones);Huesos=206 en el adulto;Músculos=más de 600;Agua=≈ 60 % del peso;Temperatura=36,5–37,2 °C;Genes que codifican proteínas=≈ 20.000','',[.5,.5,.5],'sil'],
['cabeza','o','Cabeza','🗣️','Aloja el cerebro y cuatro de los cinco sentidos principales (vista, oído, olfato y gusto). Su esqueleto, el cráneo, protege el encéfalo.','Huesos del cráneo y cara=22;Peso medio=≈ 4,5–5 kg;Contiene=cerebro, ojos, oídos, nariz, boca','cuerpo',[.5,.075,.07],'sil'],
['cuello','o','Cuello','🦒','Une la cabeza con el tronco. Por él pasan la tráquea, el esófago, las arterias carótidas, las venas yugulares y la médula espinal.','Vértebras cervicales=7;Contiene=laringe, tiroides, tráquea, esófago','cuerpo',[.5,.14,.04],'sil'],
['torax','o','Tórax','🫁','La parte superior del tronco. La caja torácica protege el corazón y los pulmones y participa en la respiración.','Costillas=12 pares;Vértebras torácicas=12;Contiene=corazón, pulmones, timo, esófago','cuerpo',[.5,.255,.14],'sil'],
['abdomen','o','Abdomen','🍽️','Región bajo el diafragma que contiene casi todos los órganos de la digestión y los riñones. Sus paredes son músculo, sin una caja ósea que lo cubra.','Contiene=estómago, hígado, intestinos, páncreas, bazo, riñones','cuerpo',[.5,.4,.13],'sil'],
['pelvis','o','Pelvis','🦴','La base del tronco, formada por los huesos coxales y el sacro. Protege la vejiga y los órganos reproductores y sostiene el peso del cuerpo.','Hueso mayor=coxal (ilion, isquion, pubis);Contiene=vejiga, recto, órganos reproductores','cuerpo',[.5,.51,.1],'sil'],
['brazo','o','Extremidad superior','💪','Hombro, brazo, antebrazo y mano. Permite alcanzar, sostener y manipular objetos con gran precisión.','Huesos por lado=32 (con la mano);Articulaciones principales=hombro, codo, muñeca','cuerpo',[.25,.32,.08,1],'sil'],
['mano','o','Mano','🖐️','Una de las herramientas más precisas del cuerpo. Su pulgar oponible permite agarrar y manipular.','Huesos por mano=27;Músculos por mano=más de 30;Terminaciones nerviosas=miles por cm² en la yema','brazo',[.22,.54,.045,1],'sil'],
['pierna','o','Extremidad inferior','🦵','Cadera, muslo, pierna y pie. Sostiene el peso del cuerpo, permite caminar, correr y saltar.','Huesos por lado=31;Hueso más largo=fémur;Articulaciones principales=cadera, rodilla, tobillo','cuerpo',[.42,.75,.1,1],'sil'],
['pie','o','Pie','🦶','Absorbe el impacto y empuja el cuerpo al andar. Tiene tres arcos que reparten la carga.','Huesos por pie=26;Articulaciones por pie=33','pierna',[.42,.95,.05,1],'sil'],

/* ---------------- SISTEMAS ---------------- */
['s_esq','s','Sistema esquelético','🦴','El armazón del cuerpo: sostiene, protege los órganos, permite el movimiento junto a los músculos, almacena calcio y fabrica células de la sangre en la médula ósea.','Huesos=206 en el adulto (≈ 270 al nacer);Hueso más grande=fémur;Hueso más pequeño=estribo (oído);Se renueva por completo=cada ≈ 10 años','cuerpo',[.5,.4,.4],'sil'],
['s_mus','s','Sistema muscular','💪','Produce movimiento, mantiene la postura y genera calor. Incluye músculo esquelético (voluntario), liso (órganos) y cardíaco.','Músculos esqueléticos=más de 600;Peso muscular=≈ 40 % de la masa corporal;Músculo más grande=glúteo mayor;Más fuerte por tamaño=masetero (mandíbula)','cuerpo',[.5,.4,.4],'sil'],
['s_ner','s','Sistema nervioso','🧠','Recibe información, la procesa y envía órdenes mediante señales eléctricas y químicas. Se divide en central (encéfalo y médula) y periférico (nervios).','Neuronas del cerebro=≈ 86.000 millones;Nervios craneales=12 pares;Nervios raquídeos=31 pares;Velocidad de señal=hasta ≈ 120 m/s','cuerpo',[.5,.35,.4],'sil'],
['s_end','s','Sistema endocrino','🧪','Regula el cuerpo con hormonas que viajan por la sangre: crecimiento, metabolismo, azúcar en sangre, estrés y reproducción.','Glándulas principales=hipófisis, tiroides, paratiroides, suprarrenales, páncreas, ovarios/testículos, pineal;Hormonas=decenas de tipos','cuerpo',[.5,.3,.3],'sil'],
['s_car','s','Sistema cardiovascular','❤️','El corazón bombea la sangre por una red de arterias, venas y capilares para llevar oxígeno y nutrientes y retirar desechos.','Sangre en el adulto=≈ 5 L;Latidos por día=≈ 100.000;Longitud de los vasos=≈ 100.000 km (estimación habitual);Circuitos=pulmonar y sistémico','cuerpo',[.52,.3,.3],'sil'],
['s_lin','s','Sistema linfático e inmunitario','🛡️','Defiende al cuerpo de infecciones y drena el líquido de los tejidos. Incluye la linfa, los ganglios, el bazo, el timo y las células inmunes.','Ganglios linfáticos=≈ 600–700;Órganos=bazo, timo, amígdalas, médula ósea, ganglios;Células=linfocitos, macrófagos, neutrófilos…','cuerpo',[.5,.3,.35],'sil'],
['s_res','s','Sistema respiratorio','🫁','Introduce oxígeno en la sangre y expulsa el dióxido de carbono. También permite hablar y oler.','Respiraciones por minuto en reposo=12–20 en el adulto;Alvéolos=≈ 300–500 millones;Superficie de intercambio=≈ 70 m²;Aire que entra por respiración=≈ 0,5 L','cuerpo',[.5,.22,.25],'sil'],
['s_dig','s','Sistema digestivo','🍽️','Descompone los alimentos, absorbe nutrientes y agua y elimina lo que no se aprovecha. Es un tubo continuo de la boca al ano más glándulas anexas.','Longitud del tubo=≈ 9 m;Tiempo de tránsito=≈ 1–3 días;Glándulas anexas=salivales, hígado, vesícula, páncreas','cuerpo',[.5,.38,.2],'sil'],
['s_uri','s','Sistema urinario','💧','Filtra la sangre, elimina desechos como la urea, regula el agua, la sal y el equilibrio ácido-base y fabrica orina.','Sangre filtrada=≈ 180 L al día;Orina=≈ 1–2 L al día;Órganos=riñones, uréteres, vejiga, uretra','cuerpo',[.5,.42,.2],'sil'],
['s_rep','s','Sistema reproductor','🧬','Permite la reproducción: produce gametos (óvulos y espermatozoides), hormonas sexuales y, en la mujer, alberga y nutre al embrión.','Femenino=ovarios, trompas, útero, vagina;Masculino=testículos, conductos, próstata, pene;Gametos=n (23 cromosomas)','cuerpo',[.5,.5,.2],'sil'],
['s_teg','s','Sistema tegumentario (piel)','🧴','La piel, el pelo, las uñas y las glándulas cutáneas. Protege, regula la temperatura, evita la pérdida de agua y fabrica vitamina D.','Superficie de la piel=≈ 1,7–2 m²;Peso de la piel=≈ 4–5 kg (el órgano más pesado);Capas=epidermis, dermis, hipodermis','cuerpo',[.5,.5,.5],'sil'],
['s_sen','s','Órganos de los sentidos','👁️','Receptores que captan luz, sonido, olores, sabores, tacto y equilibrio, y envían la información al sistema nervioso.','Sentidos clásicos=vista, oído, olfato, gusto, tacto;Otros=equilibrio, propiocepción, dolor, temperatura','cuerpo',[.5,.08,.2],'sil'],

/* ---------------- ÓRGANOS · sistema nervioso y sentidos ---------------- */
['cerebro','g','Cerebro','🧠','La parte más grande del encéfalo. Controla el pensamiento, la memoria, el lenguaje, las emociones y el movimiento voluntario. Tiene dos hemisferios y una corteza muy plegada.','Peso=≈ 1,3–1,4 kg;Neuronas=≈ 86.000 millones;Consumo de energía=≈ 20 % del total;Agua=≈ 75 %','s_ner',[.5,.065,.04],'sil'],
['cerebelo','g','Cerebelo','🧠','Coordina el equilibrio, la postura y la precisión de los movimientos. Está bajo el cerebro, en la parte de atrás.','Neuronas=≈ 69.000 millones (más de la mitad del encéfalo);Peso=≈ 150 g','s_ner',[.5,.095,.03],'sil'],
['tronco_enc','g','Tronco encefálico','🧠','Conecta el cerebro con la médula espinal. Controla funciones automáticas vitales: respiración, ritmo cardíaco y presión arterial.','Partes=mesencéfalo, protuberancia y bulbo raquídeo;Nervios craneales=casi todos nacen aquí','s_ner',[.5,.105,.02],'sil'],
['medula','g','Médula espinal','🧵','Un cordón de tejido nervioso que baja por dentro de la columna. Lleva señales entre el cerebro y el cuerpo y gestiona reflejos.','Longitud=≈ 42–45 cm;Grosor=≈ 1 cm;Pares de nervios=31','s_ner',[.5,.3,.015],'sil'],
['nervio_ciatico','g','Nervio ciático','⚡','El nervio más grueso y largo del cuerpo. Va desde la zona lumbar por la parte trasera de cada pierna.','Grosor=≈ 2 cm en su origen;Inerva=muslo posterior, pierna y pie','s_ner',[.43,.62,.04,1],'sil'],
['nervio_vago','g','Nervio vago','⚡','El décimo nervio craneal. Conecta el cerebro con corazón, pulmones y sistema digestivo y regula funciones involuntarias como el ritmo cardíaco.','Nombre=“vago” por su largo recorrido errante;Función=sistema parasimpático','s_ner',[.46,.19,.05,1],'sil'],
['ojo','g','Ojo','👁️','Capta la luz y la convierte en señales nerviosas. La córnea y el cristalino enfocan la imagen sobre la retina, que tiene los fotorreceptores.','Diámetro=≈ 2,4 cm;Fotorreceptores=≈ 120 millones de bastones y 6 millones de conos;Músculos externos=6 por ojo','s_sen',[.5,.07,.015,1],'sil'],
['oido','g','Oído','👂','Capta sonidos y ayuda al equilibrio. Tiene oído externo, medio (huesecillos) e interno (cóclea y canales semicirculares).','Huesecillos=martillo, yunque y estribo;Cóclea=≈ 3,5 cm desenrollada, 16.000 células ciliadas;Rango de audición=≈ 20 Hz–20 kHz','s_sen',[.43,.08,.015,1],'sil'],
['nariz','g','Nariz','👃','Entrada de aire que lo filtra, calienta y humedece, y lugar del olfato.','Receptores olfativos=≈ 400 tipos distintos;Neuronas olfativas=≈ 6 millones;Distingue=más de un billón de olores (estimación discutida)','s_sen',[.5,.09,.015],'sil'],
['lengua','g','Lengua','👅','Músculo flexible cubierto de papilas con botones gustativos. Ayuda a masticar, tragar y hablar.','Botones gustativos=≈ 2.000–8.000;Sabores básicos=dulce, salado, ácido, amargo, umami;Músculos=8 (4 intrínsecos y 4 extrínsecos)','s_sen,s_dig',[.5,.105,.015],'sil'],
['piel','g','Piel','🖐️','El órgano más grande y pesado. Barrera contra microbios y pérdida de agua, regula la temperatura, siente tacto, dolor y calor y sintetiza vitamina D con el sol.','Superficie=≈ 1,7–2 m²;Peso=≈ 4–5 kg;Grosor=0,5–4 mm;Se renueva=la epidermis cada ≈ 4–6 semanas','s_teg,s_sen',[.5,.5,.45],'sil'],
['pelo','g','Pelo','💇','Filamentos de queratina que salen de folículos en la piel. Protegen y ayudan a regular la temperatura.','Cabellos en la cabeza=≈ 100.000;Crece=≈ 1 cm al mes;Folículos totales=≈ 5 millones','s_teg',[.5,.045,.04],'sil'],
['unas','g','Uñas','💅','Placas de queratina que protegen las yemas de los dedos y ayudan a agarrar objetos pequeños.','Crecimiento=≈ 3 mm al mes (manos);Material=queratina','s_teg',[.22,.58,.02,1],'sil'],
['sudoriparas','g','Glándulas sudoríparas','💦','Producen sudor para enfriar el cuerpo por evaporación. Hay ecrinas (por toda la piel) y apocrinas (axilas, ingle).','Número=≈ 2–4 millones;Sudor=≈ 99 % agua con sales','s_teg',[.4,.25,.02,1],'sil'],

/* ---------------- ÓRGANOS · cardiovascular y respiratorio ---------------- */
['corazon','g','Corazón','❤️','Una bomba muscular de cuatro cavidades (dos aurículas y dos ventrículos) que impulsa la sangre por todo el cuerpo sin descanso.','Peso=≈ 250–350 g;Latidos=≈ 60–100 por minuto en reposo;Gasto=≈ 5 L por minuto;Latidos en una vida=≈ 2.500–3.000 millones','s_car',[.54,.255,.03],'sil'],
['aorta','g','Aorta','🩸','La arteria más grande. Sale del ventrículo izquierdo y reparte la sangre oxigenada al resto del cuerpo.','Diámetro=≈ 2,5–3 cm;Longitud=≈ 30–40 cm','s_car',[.51,.27,.015],'sil'],
['arterias','g','Arterias','🩸','Vasos de pared gruesa y elástica que llevan sangre desde el corazón a los tejidos, a presión alta.','Sangre=oxigenada (salvo la arteria pulmonar);Presión normal=≈ 120/80 mmHg','s_car',[.5,.4,.3],'sil'],
['venas','g','Venas','🩸','Vasos que devuelven la sangre al corazón. Tienen válvulas para evitar que la sangre retroceda.','Contienen=≈ 65 % de la sangre;Mayor vena=vena cava','s_car',[.55,.4,.3],'sil'],
['capilares','g','Capilares','🩸','Los vasos más finos. En ellos se intercambian oxígeno, nutrientes y desechos entre la sangre y las células.','Diámetro=≈ 5–10 µm;Paredes=una sola capa de células','s_car',[.5,.5,.4],'sil'],
['pulmones','g','Pulmones','🫁','Dos órganos esponjosos donde la sangre recoge oxígeno y entrega dióxido de carbono. El derecho tiene 3 lóbulos y el izquierdo 2.','Peso=≈ 1,1 kg entre los dos;Alvéolos=≈ 300–500 millones;Superficie=≈ 70 m²;Capacidad total=≈ 6 L','s_res',[.43,.24,.06,1],'sil'],
['traquea','g','Tráquea','🌬️','Tubo reforzado con anillos de cartílago que lleva el aire de la laringe a los bronquios.','Longitud=≈ 10–12 cm;Anillos de cartílago=≈ 16–20','s_res',[.5,.18,.015],'sil'],
['bronquios','g','Bronquios','🌬️','Se ramifican desde la tráquea dentro de cada pulmón, como un árbol invertido, hasta llegar a los alvéolos.','Generaciones de ramificación=≈ 23;Último tramo=bronquiolos y sacos alveolares','s_res',[.45,.215,.02,1],'sil'],
['laringe','g','Laringe','🗣️','Conecta la faringe con la tráquea. Contiene las cuerdas vocales y evita que la comida entre en las vías respiratorias.','Cuerdas vocales=2 pliegues;Nombre popular de su cartílago=“nuez” (cartílago tiroides)','s_res',[.5,.15,.02],'sil'],
['diafragma','g','Diafragma','🫁','Músculo en forma de cúpula bajo los pulmones. Al contraerse baja y aspira aire; es el principal músculo de la respiración.','Acción=se contrae al inspirar;Hipo=espasmo del diafragma','s_res,s_mus',[.5,.315,.12],'sil'],
['alveolo','g','Alvéolos pulmonares','🫧','Sacos diminutos en los extremos de los bronquiolos. Su pared finísima permite pasar el oxígeno a los capilares.','Número=≈ 300–500 millones;Diámetro=≈ 0,2 mm;Pared=≈ 0,5 µm','s_res',[.43,.26,.03,1],'sil'],

/* ---------------- ÓRGANOS · digestivo ---------------- */
['boca','g','Boca y dientes','🦷','Primera parte del tubo digestivo. Los dientes trituran, la lengua mezcla y la saliva empieza a digerir los almidones.','Dientes adultos=32 (con muelas del juicio);Dientes de leche=20;Esmalte=el tejido más duro del cuerpo;Saliva=≈ 1–1,5 L al día','s_dig',[.5,.105,.02],'sil'],
['salivales','g','Glándulas salivales','💧','Fabrican la saliva, que humedece, protege los dientes y contiene amilasa para empezar a digerir el almidón.','Glándulas principales=parótidas, submandibulares y sublinguales;Saliva=≈ 99 % agua','s_dig',[.44,.115,.02,1],'sil'],
['faringe','g','Faringe','🍽️','Conducto compartido por el aire y los alimentos. Al tragar, la epiglotis cierra la laringe.','Longitud=≈ 12–14 cm;Partes=nasofaringe, orofaringe, laringofaringe','s_dig,s_res',[.5,.13,.015],'sil'],
['esofago','g','Esófago','🍽️','Tubo muscular que lleva el alimento de la faringe al estómago mediante ondas de contracción (peristaltismo).','Longitud=≈ 25 cm;Tránsito=≈ 5–10 segundos','s_dig',[.5,.23,.015],'sil'],
['estomago','g','Estómago','🍽️','Bolsa muscular que mezcla el alimento con jugo gástrico (ácido y enzimas) y lo convierte en quimo.','Capacidad=≈ 1–1,5 L (se estira hasta ≈ 4 L);pH del jugo gástrico=≈ 1,5–3,5;Vaciado=≈ 2–4 h','s_dig',[.56,.31,.04],'sil'],
['intest_del','g','Intestino delgado','🍽️','Donde ocurre casi toda la digestión final y la absorción de nutrientes, gracias a pliegues y vellosidades que multiplican su superficie.','Longitud=≈ 6–7 m;Superficie de absorción=≈ 30–250 m² según el método;Partes=duodeno, yeyuno, íleon','s_dig',[.5,.42,.07],'sil'],
['intest_gru','g','Intestino grueso','🍽️','Absorbe agua y sales, forma las heces y alberga billones de bacterias que forman la microbiota intestinal.','Longitud=≈ 1,5 m;Partes=ciego, colon, recto;Bacterias=≈ 38 billones en todo el cuerpo (casi tantas como células propias)','s_dig',[.5,.41,.09],'sil'],
['higado','g','Hígado','🍽️','La mayor glándula del cuerpo. Filtra la sangre, produce bilis, almacena glucógeno, fabrica proteínas y neutraliza toxinas. Es el único órgano interno que se regenera de forma notable.','Peso=≈ 1,4–1,8 kg;Funciones=más de 500;Sangre que recibe=≈ 1,5 L por minuto;Bilis=≈ 0,5–1 L al día','s_dig',[.43,.31,.05],'sil'],
['vesicula','g','Vesícula biliar','🍽️','Pequeño saco bajo el hígado que almacena y concentra la bilis y la libera para digerir las grasas.','Capacidad=≈ 50 mL;Se puede vivir sin ella=sí','s_dig',[.455,.33,.015],'sil'],
['pancreas','g','Páncreas','🍽️','Glándula doble: fabrica enzimas digestivas (exocrina) y hormonas como insulina y glucagón (endocrina).','Longitud=≈ 15 cm;Islotes de Langerhans=≈ 1 millón;Jugo pancreático=≈ 1–1,5 L al día','s_dig,s_end',[.5,.335,.03],'sil'],
['apendice','g','Apéndice','🍽️','Pequeño tubo en el inicio del intestino grueso. Contiene tejido linfático y puede servir de reserva de bacterias beneficiosas.','Longitud=≈ 9 cm;Inflamación=apendicitis','s_dig,s_lin',[.58,.46,.012],'sil'],
['recto','g','Recto y ano','🍽️','Último tramo del intestino grueso donde se almacenan las heces hasta su expulsión.','Longitud del recto=≈ 12 cm;Esfínteres=interno (involuntario) y externo (voluntario)','s_dig',[.5,.52,.015],'sil'],

/* ---------------- ÓRGANOS · urinario ---------------- */
['rinones','g','Riñones','💧','Dos órganos en forma de judía que filtran la sangre, fabrican orina, regulan la presión y producen hormonas como la eritropoyetina.','Tamaño=≈ 11 cm, 150 g cada uno;Nefronas=≈ 1 millón por riñón;Filtrado=≈ 180 L al día, casi todo se reabsorbe','s_uri',[.43,.35,.03,1],'sil'],
['ureteres','g','Uréteres','💧','Dos tubos musculares que llevan la orina de cada riñón a la vejiga mediante ondas peristálticas.','Longitud=≈ 25–30 cm;Diámetro=≈ 3–4 mm','s_uri',[.46,.43,.05,1],'sil'],
['vejiga','g','Vejiga urinaria','💧','Bolsa muscular elástica que almacena la orina hasta que se expulsa.','Capacidad=≈ 400–600 mL;Ganas de orinar=a partir de ≈ 200–300 mL','s_uri',[.5,.49,.03],'sil'],
['uretra','g','Uretra','💧','Conducto que saca la orina de la vejiga al exterior. En el hombre también sirve para el semen.','Longitud=≈ 4 cm (mujer), ≈ 20 cm (hombre)','s_uri',[.5,.525,.01],'sil'],

/* ---------------- ÓRGANOS · endocrino ---------------- */
['hipotalamo','g','Hipotálamo','🧪','Pequeña región del cerebro que conecta el sistema nervioso con el endocrino. Regula hambre, sed, sueño, temperatura y controla la hipófisis.','Tamaño=≈ una almendra;Controla=hipófisis','s_end,s_ner',[.5,.07,.015],'sil'],
['hipofisis','g','Hipófisis','🧪','La “glándula maestra”: libera hormonas que dirigen a otras glándulas (tiroides, suprarrenales, gónadas) y regulan el crecimiento.','Tamaño=≈ un guisante (0,5 g);Hormonas=GH, TSH, ACTH, FSH, LH, prolactina, oxitocina, ADH','s_end',[.5,.08,.012],'sil'],
['pineal','g','Glándula pineal','🌙','Produce melatonina, la hormona que regula el ciclo de sueño y vigilia según la luz.','Tamaño=≈ 8 mm;Hormona=melatonina','s_end',[.5,.065,.01],'sil'],
['tiroides','g','Tiroides','🦋','Glándula en forma de mariposa en el cuello. Sus hormonas regulan el metabolismo y necesitan yodo.','Peso=≈ 20–25 g;Hormonas=tiroxina (T4), triyodotironina (T3), calcitonina','s_end',[.5,.155,.025],'sil'],
['paratiroides','g','Paratiroides','🧪','Cuatro glándulas diminutas tras el tiroides que controlan el calcio en sangre con la hormona paratiroidea (PTH).','Número=4;Tamaño=≈ un grano de arroz','s_end',[.5,.16,.012],'sil'],
['suprarrenales','g','Glándulas suprarrenales','🧪','Sobre cada riñón. La corteza produce cortisol y aldosterona; la médula, adrenalina y noradrenalina.','Peso=≈ 4–5 g cada una;Hormonas=cortisol, aldosterona, adrenalina','s_end',[.44,.33,.02,1],'sil'],
['timo','g','Timo','🛡️','Órgano donde maduran los linfocitos T. Es grande en la infancia y se encoge con la edad.','Maduran=linfocitos T;Se atrofia=tras la pubertad','s_lin,s_end',[.5,.2,.025],'sil'],
['ovarios','g','Ovarios','🥚','Producen óvulos y las hormonas sexuales estrógeno y progesterona.','Óvulos al nacer=≈ 1–2 millones;Óvulos que maduran en la vida=≈ 400–500;Tamaño=≈ una almendra','s_rep,s_end',[.45,.485,.02,1],'sil'],
['testiculos','g','Testículos','🧬','Producen espermatozoides y testosterona. Cuelgan fuera del abdomen porque necesitan ≈ 2–3 °C menos que el resto del cuerpo.','Espermatozoides=≈ 1.000 por segundo (estimación habitual);Maduración=≈ 2–3 meses','s_rep,s_end',[.5,.56,.02],'sil'],

/* ---------------- ÓRGANOS · reproductor ---------------- */
['utero','g','Útero','🤰','Órgano muscular donde se implanta y crece el embrión. Sus músculos se contraen en el parto.','Tamaño=≈ una pera (7,5 cm) sin embarazo;Capa interna=endometrio, que se renueva cada ciclo','s_rep',[.5,.485,.025],'sil'],
['trompas','g','Trompas de Falopio','🥚','Conductos que llevan el óvulo del ovario al útero. La fecundación suele ocurrir allí.','Longitud=≈ 10–12 cm;Función=transporte y fecundación','s_rep',[.47,.475,.025,1],'sil'],
['vagina','g','Vagina','🤰','Conducto muscular que comunica el útero con el exterior. Es parte del canal del parto.','Longitud=≈ 7–10 cm','s_rep',[.5,.52,.015],'sil'],
['prostata','g','Próstata','🧬','Glándula bajo la vejiga que produce parte del líquido del semen.','Tamaño=≈ una nuez;Peso=≈ 20 g','s_rep',[.5,.51,.015],'sil'],
['pene','g','Pene','🧬','Órgano masculino que sirve para orinar y para la reproducción.','Contiene=tejido eréctil;Uretra=comparte con el sistema urinario','s_rep,s_uri',[.5,.575,.015],'sil'],

/* ---------------- ÓRGANOS · inmunitario ---------------- */
['bazo','g','Bazo','🛡️','Filtra la sangre, elimina glóbulos rojos viejos, guarda plaquetas y activa respuestas inmunes.','Tamaño=≈ un puño (150 g);Reserva de sangre=≈ 200 mL','s_lin,s_car',[.6,.31,.03],'sil'],
['ganglios','g','Ganglios linfáticos','🛡️','Pequeños nódulos que filtran la linfa y donde los linfocitos se activan contra microbios. Se hinchan al combatir una infección.','Número=≈ 600–700;Tamaño=≈ 1–25 mm','s_lin',[.44,.165,.015,1],'sil'],
['amigdalas','g','Amígdalas','🛡️','Masas de tejido linfático en la garganta que vigilan lo que entra por la boca y la nariz.','Tipos=palatinas, faríngea (adenoides) y linguales','s_lin',[.47,.12,.012,1],'sil'],
['medula_osea','g','Médula ósea','🩸','Tejido blando dentro de los huesos. La médula roja fabrica las células de la sangre; la amarilla guarda grasa.','Células nuevas=≈ 200.000 millones de glóbulos rojos al día;Lugares=pelvis, esternón, vértebras, fémur','s_lin,s_esq',[.57,.5,.03],'sil'],

/* ---------------- ÓRGANOS · esquelético ---------------- */
['craneo','g','Cráneo','💀','Caja ósea que protege el cerebro y forma la cara. Sus huesos se unen por suturas fijas.','Huesos=22 (8 craneales y 14 faciales);Hueso móvil=solo la mandíbula','s_esq',[.5,.07,.05],'sil'],
['columna','g','Columna vertebral','🦴','Pila de vértebras que sostiene el cuerpo, protege la médula y permite flexionar el tronco.','Vértebras=33 al nacer (26 en el adulto por fusión);Regiones=cervical 7, torácica 12, lumbar 5, sacro, cóccix','s_esq',[.5,.3,.015],'sil'],
['costillas','g','Costillas y esternón','🦴','La caja torácica: 12 pares de costillas unidos al esternón por delante y a las vértebras por detrás. Protege el corazón y los pulmones.','Costillas=24 (12 pares);Esternón=≈ 17 cm;Costillas flotantes=2 pares','s_esq',[.5,.25,.1],'sil'],
['clavicula','g','Clavícula y escápula','🦴','Forman la cintura escapular y conectan el brazo con el tronco. La clavícula es el hueso que se rompe con más frecuencia.','Clavícula=única unión ósea del brazo con el tronco','s_esq',[.4,.19,.05,1],'sil'],
['humero','g','Húmero','🦴','Hueso del brazo. Une el hombro con el codo.','Longitud=≈ 30–36 cm;Articulaciones=hombro y codo','s_esq',[.28,.3,.03,1],'sil'],
['radio_cubito','g','Radio y cúbito','🦴','Los dos huesos del antebrazo. Permiten girar la palma de la mano.','Movimiento=pronación y supinación','s_esq',[.25,.43,.03,1],'sil'],
['pelvis_osea','g','Huesos de la pelvis','🦴','Coxales y sacro. Sostienen el tronco y conectan con las piernas; más anchos en la mujer.','Huesos=coxal (ilion, isquion y pubis) + sacro','s_esq',[.5,.505,.07],'sil'],
['femur','g','Fémur','🦴','El hueso más largo, fuerte y pesado del cuerpo. Forma el muslo.','Longitud=≈ 40–50 cm (≈ ¼ de la altura);Aguanta=muchas veces el peso corporal al correr','s_esq',[.43,.65,.035,1],'sil'],
['rotula','g','Rótula','🦴','Hueso redondeado delante de la rodilla que protege la articulación y mejora la palanca del cuádriceps.','Es=el mayor hueso sesamoideo','s_esq',[.43,.74,.015,1],'sil'],
['tibia','g','Tibia y peroné','🦴','Los dos huesos de la pierna. La tibia soporta el peso; el peroné es delgado y da inserción a músculos.','Tibia=segundo hueso más largo del cuerpo','s_esq',[.42,.84,.025,1],'sil'],
['pie_oseo','g','Huesos del pie y la mano','🦴','Conjuntos de huesos pequeños (carpo, metacarpo, tarso, metatarso y falanges) que dan precisión y amortiguación.','Manos+pies=más de la mitad de los huesos del cuerpo (106)','s_esq',[.42,.95,.04,1],'sil'],
['estribo','g','Estribo','🦴','El hueso más pequeño del cuerpo, en el oído medio. Transmite la vibración del sonido al oído interno.','Tamaño=≈ 3 mm','s_esq,s_sen',[.435,.08,.008,1],'sil'],
['articulaciones','g','Articulaciones','🦴','Zonas donde se unen los huesos. Las sinoviales (rodilla, cadera, hombro) tienen cartílago, cápsula y líquido que lubrica.','Tipos=fijas, semimóviles y móviles;Líquido sinovial=lubrica y nutre el cartílago','s_esq',[.43,.74,.04,1],'sil'],

/* ---------------- ÓRGANOS · muscular ---------------- */
['biceps','g','Bíceps braquial','💪','Músculo de la parte delantera del brazo que flexiona el codo y gira el antebrazo.','Cabezas=2;Antagonista=tríceps','s_mus',[.27,.29,.025,1],'sil'],
['triceps','g','Tríceps braquial','💪','Músculo de la parte posterior del brazo que extiende el codo.','Cabezas=3','s_mus',[.28,.31,.025,1],'sil'],
['deltoides','g','Deltoides','💪','Músculo triangular que cubre el hombro y levanta el brazo.','Haces=anterior, medio y posterior','s_mus',[.3,.2,.03,1],'sil'],
['pectoral','g','Pectoral mayor','💪','Gran músculo del pecho que acerca el brazo al cuerpo y lo gira hacia dentro.','Inserción=húmero','s_mus',[.43,.23,.05,1],'sil'],
['dorsal','g','Dorsal ancho','💪','Músculo grande de la espalda que baja y acerca el brazo.','Es=uno de los más anchos del cuerpo','s_mus',[.41,.3,.06,1],'sil'],
['abdominales','g','Recto abdominal','💪','Músculo de la pared abdominal que flexiona el tronco y comprime el abdomen. Sus segmentos forman la “tableta”.','Segmentos=normalmente 6–8 visibles','s_mus',[.5,.4,.04],'sil'],
['gluteo','g','Glúteo mayor','🍑','El músculo más grande del cuerpo por volumen. Extiende y gira la cadera y es clave para andar, correr y subir escaleras.','Es=el músculo más voluminoso','s_mus',[.43,.53,.045,1],'sil'],
['cuadriceps','g','Cuádriceps','🦵','Cuatro músculos de la cara delantera del muslo que extienden la rodilla.','Músculos=recto femoral, vasto lateral, medial e intermedio;Es=el grupo más potente de la pierna','s_mus',[.43,.66,.045,1],'sil'],
['isquios','g','Isquiotibiales','🦵','Músculos de la parte posterior del muslo que flexionan la rodilla y extienden la cadera.','Músculos=bíceps femoral, semitendinoso y semimembranoso','s_mus',[.43,.67,.04,1],'sil'],
['gemelos','g','Gemelos y sóleo','🦵','Músculos de la pantorrilla. Elevan el talón; unidos forman el tríceps sural y se insertan en el tendón de Aquiles.','Tendón de Aquiles=el más grueso del cuerpo','s_mus',[.43,.84,.03,1],'sil'],
['masetero','g','Masetero','💪','Músculo de la mandíbula para masticar. Es el más fuerte del cuerpo en relación con su tamaño.','Fuerza de mordida=≈ 70–90 kg en molares','s_mus',[.44,.095,.015,1],'sil'],
['musc_cardiaco','g','Músculo del corazón (miocardio)','❤️','Pared muscular del corazón. Trabaja sin descanso y se contrae de forma involuntaria.','Células=cardiomiocitos;Control=marcapasos del nódulo sinusal','s_mus,s_car',[.54,.255,.03],'sil'],
['tendones','g','Tendones y ligamentos','🧵','Cordones de colágeno: los tendones unen músculo con hueso y los ligamentos unen hueso con hueso.','Material=colágeno tipo I;Tendón más grande=de Aquiles','s_mus,s_esq',[.43,.9,.025,1],'sil'],

/* ---------------- ÓRGANOS · otros ---------------- */
['sangre','g','Sangre','🩸','Tejido líquido que transporta oxígeno, nutrientes, hormonas y células de defensa y retira desechos.','Volumen=≈ 5 L (≈ 7–8 % del peso);Composición=≈ 55 % plasma, 45 % células;Grupos=A, B, AB, O + Rh','s_car',[.5,.35,.3],'sil'],
['grasa','g','Tejido adiposo','🧈','Almacena energía, aísla del frío, amortigua golpes y produce hormonas como la leptina.','Adipocitos=≈ 30.000–40.000 millones;Tipos=blanco y pardo','s_end,s_teg',[.5,.42,.2],'sil'],
['microbiota','g','Microbiota','🦠','Comunidad de bacterias, virus y hongos que vive en intestino, piel y boca. Ayuda a digerir, entrena al sistema inmune y produce vitaminas.','Bacterias=≈ 38 billones;Peso=≈ 0,2–1,4 kg;Genes=muchos más que los humanos','s_dig,s_lin',[.5,.42,.1],'sil']
];
