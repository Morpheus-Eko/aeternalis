#!/usr/bin/env python3
"""V1.3: edición narrativa canónica y lector ilustrado de Aeternalis.
Aplica cambios sobre la versión actual del repositorio, sin regenerar fichas antiguas.
"""
from pathlib import Path
import json,re,sys
from collections import Counter
ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).parent/'biblioteca'
REPO=ROOT.parent
SOURCES=Path(__file__).parent/'sources_v13.json'
def read(path):return json.loads((ROOT/path).read_text(encoding='utf8'))
def save(path,obj): (ROOT/path).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def readtext(path):return (ROOT/path).read_text(encoding='utf8')
def writetext(path,s):(ROOT/path).write_text(s,encoding='utf8')
source=json.loads(SOURCES.read_text(encoding='utf8'))

def norm(s):
 s=s.strip()
 s=re.sub(r'^\(Raza (?:no )?jugable[^)]*\)\s*[-–.]?\s*','',s,flags=re.I)
 s=re.sub(r'^Nombre del reino: [^.]+\.\s*','',s,flags=re.I)
 s=s.replace('Sinhair','Sin’Hair').replace('Norin','Nórin').replace('Norín','Nórin').replace('Yuguen','Yūgen').replace('Yugen','Yūgen').replace('metizaje','mestizaje').replace('gerrero','guerrero').replace('gerreras','guerreras')
 s=s.replace('Serih’Asak','Seri’asak').replace('Serih\'Asak','Seri’asak').replace('Sukei','Surkei').replace('Avaran','Avari')
 s=re.sub(r'\s+',' ',s).strip()
 return s

def append_para(section,s):
 s=norm(s)
 if len(s)<38:return
 if not any(p==s for p in section.get('paragraphs',[])):
  section.setdefault('paragraphs',[]).append(s)

def sec(d,key):
 for s in d['sections']:
  if s['id']==key:return s
 raise KeyError((d['id'],key))

def relevant_doc(name,indices):
 paras=source[name]
 return [paras[str(n)] for n in indices if str(n) in paras]

def append_doc(d,sections,name,lookup):
 for key,indices in lookup.items():
  section=sec(d,key)
  for content in relevant_doc(name,indices):append_para(section,content)

# --- Nórin: gobierno, vida rural, historia, cultos, fiestas y relaciones ---
norin=read('data/expedientes/norin.json')
append_doc(norin,norin['sections'],'norin',{
 'resumen':[0,2,4], 'origen':[38,40,42], 'anatomia':[8],
 'territorios':[38], 'localidades':[40,42,44], 'gobierno':[32,34],
 'cultura':[48,49,50,51,52,53], 'economia':[2,4,12],
 'armamento':[20], 'religion':[28], 'alianzas':[24]})
for k,p in {
'cultura':"La preparación del Festival de Rhoroe comienza con semanas de limpieza de los canales, arreglo de plazas y organización de ofrendas compartidas. Durante la Cena de la Comunidad se alargan las mesas por los caminos y los vecinos reservan un asiento para quien llegue sin invitación. Las lámparas de la Noche de las Almas, en cambio, recorren las mismas calles sin música ni vendedores: cada familia conserva su silencio hasta que desaparece la última luz sobre el agua.",
'gobierno':"Cada uno de los diez asientos del Consejo reúne a una comunidad de intereses distinta. Las corporaciones económicas y de oficios llevan registros de contratos y contribuciones; los representantes de educación, salud y defensa informan sobre las necesidades de la República. La Sala del Consejo organiza las audiencias y custodia las decisiones de los Altos Consejeros junto a los documentos refrendados por el Cónclave del Sello.",
'personajes':"Las figuras públicas de Ennor se reconocen por el cargo y la institución que representan: los dos Altos Consejeros dirigen los asuntos de la República; los Diez participan en las decisiones generales; el Consejero de Eirae preside el Cabildo de los Cinco Distritos. También ejercen autoridad quienes encabezan la Guardia Esmeralda, las capitanías de Obsidiana, la Academia de Aurelia y los gremios reconocidos. Estas dignidades cambian con las elecciones, los nombramientos y el relevo de sus miembros.",
'fauna':"En las tierras agrícolas de Ennor conviven animales de granja, pequeñas presas de los límites del bosque y especies silvestres que atraviesan la llanura. Los cazadores conocen las rutas estacionales y seleccionan las capturas según las necesidades de la comunidad. Se crían animales para compañía y ganado; en los caminos forestales se evitan los corredores de grandes depredadores.",
'anatomia':"La baja estatura no impide a los Nórin desplazarse con rapidez. Sus pies anchos y de planta curtida soportan largas jornadas descalzos; los pelos del empeine protegen del rocío y la vegetación baja. Las manos se adaptan al trabajo minucioso de huertos, cestas, herbaria y herramientas pequeñas. Su longevidad habitual alcanza aproximadamente los ciento cincuenta años, con amplias diferencias entre las familias y el acceso a cuidados.",
}.items():append_para(sec(norin,k),p)
sec(norin,'resumen')['lead']='El pueblo nórin de Ennor, sus hogares, los campos y las instituciones de la República.'
sec(norin,'gobierno')['lead']='Altos Consejeros, Consejo de los Diez y gobierno de los cinco distritos de Eirae.'
sec(norin,'religion')['lead']='Culto a Rhoroe y Nyeru, los cuatro primordiales y los festivales de la tierra y del mar.'
sec(norin,'personajes')['lead']='Magistraturas, representantes gremiales y servidores de la República.'
sec(norin,'fauna')['lead']='Ganado, pequeñas presas y fauna de la gran llanura y el bosque.'
sec(norin,'localidades')['paragraphs']=[p for p in sec(norin,'localidades')['paragraphs'] if not p.startswith('Algunos lugares conservan')]
save('data/expedientes/norin.json',norin)

# --- Sin'Hair: la dualidad de Vah'Irak y Vah'Amay, poderes y cultura ---
sin=read('data/expedientes/sinhair.json')
append_doc(sin,sin['sections'],'sinhair',{
 'resumen':[0,2,33], 'origen':[0], 'anatomia':[8,39],
 'territorios':[2,35], 'gobierno':[20,22,24,52,54,56],
 'clanes':[2,4,33,35], 'cultura':[4,35], 'economia':[6,37],
 'armamento':[10,14,41,43,45], 'religion':[18,49], 'alianzas':[16,47]})
for k,p in {
'cultura':"Los tatuajes del brazo dominante de los Vah’Irak permiten leer el historial de cada cazador: una marca señala un aprendizaje, otra una captura especialmente difícil y otra el reconocimiento de un maestro. Los viajes de los jóvenes producen nuevas canciones y mapas de senderos, que se ofrecen a su familia cuando regresan. Entre los Vah’Amay, la formación transcurre durante largos años entre archivos, jardines rituales y salas de estudio; los aprendices custodian su saber con la misma dedicación con que cuidan las raíces del bosque.",
'gobierno':"La Gran Cacería convoca durante tres días y noches a los aspirantes de Vah’Irak. No basta la fuerza: los participantes deben demostrar resistencia, paciencia, lectura de rastros y un conocimiento preciso del bosque que los sostiene. En Vah’Amay, en cambio, los druidas y magos principales permanecen reunidos hasta alcanzar el consenso que confirma a la nueva Bara’Ay. Cuando la decisión afecta a ambos clanes, las dos autoridades deben concurrir; los acuerdos compartidos se comunican a las comunidades de cada territorio.",
'economia':"La corteza negra se obtiene únicamente cuando el Arah’Narai desprende de forma natural parte de su envoltura. Los Vah’Amay custodian el árbol sagrado y las condiciones de su recolección, mientras los Vah’Irak trasladan y negocian el material con mercaderes extranjeros. Una pieza de Sur’Narai preparada por un artesano experimentado puede emplearse en arcos, protecciones, bastones y matrices rúnicas; por ello, la venta suele acompañarse de la contratación de la mano de obra que conoce sus límites.",
'fauna':"Las criaturas del bosque forman parte de la vida cotidiana de ambos clanes, aunque se relacionan con ellas de maneras distintas. Los exploradores Vah’Irak siguen huellas, migraciones y lugares de cría antes de iniciar una cacería; los Vah’Amay estudian su entorno para proteger los jardines, las fuentes y los árboles venerados. Entre la espesura, el silencio y la humedad pueden ocultarse presas esquivas y depredadores que rara vez alcanzan los caminos abiertos.",
'personajes':"Bara’Ak y Bara’Ay representan dos vías de autoridad: el primero recibe el manto tras la Gran Cacería; la segunda es reconocida por consenso de los practicantes de magia y saber. A su alrededor trabajan cazadores de prestigio, guardianes de senderos, druidas, custodios del Arah’Narai, heraldos y portavoces de cada clan. Las decisiones que comprometen todo Seri’asak se adoptan con el asentimiento de ambas dignidades.",
}.items():append_para(sec(sin,k),p)
for k,lead in {
 'economia':'Sur’Narai, artesanía rúnica, recolección sagrada y comercio entre los clanes.',
 'armamento':'Arquería Vah’Irak, magia ritual Vah’Amay, herramientas y armas de Sur’Narai.',
 'fauna':'Caza, rastreo, equilibrio forestal y criaturas de las espesuras.',
 'personajes':'Bara’Ak, Bara’Ay y dignidades de caza, enseñanza y custodia.',
 'origen':'La separación de los Altos Elfos y la formación de dos clanes en el gran bosque.',
}.items():sec(sin,k)['lead']=lead
sec(sin,'localidades')['paragraphs']=[p for p in sec(sin,'localidades')['paragraphs'] if not p.startswith('Algunos lugares conservan')]
save('data/expedientes/sinhair.json',sin)

# --- Amarant: texto sustancial, respetando canon vigente exclusivamente femenino ---
ama=read('data/expedientes/amarant.json')
amp=source['amarant']
origin=norm(amp['2']);birth=norm(amp['4']);
birth=re.sub(r'Ambas tribus son matriarcales.*?a su contraparte femenina\.',
 'Ambas vertientes pertenecen a un mismo pueblo compuesto exclusivamente por mujeres. Su organización se articula en torno a linajes de guerreras, guardianas, educadoras y maestras de oficio.',birth,flags=re.I)
origin=origin.replace('Originalmente esta raza','El pueblo Amarant').replace('esta raza fue fundada','nació')
for k,p in [('resumen',origin),('resumen',birth),('origen',origin),('origen',birth),('gobierno',amp['6']),('gobierno',amp['8']),('surkei',amp['10']),('surkei',amp['12']),('alianzas',amp['16'].split('Suelen considerar')[0])]:
 if k in ('resumen','origen') and p==birth:pass
 append_para(sec(ama,k),p)
for k,p in {
 'resumen':"Las Amarant constituyen un pueblo de mujeres, formado alrededor de dos caminos de formación: Surkei, consagradas al dominio del cuerpo y las armas, y Avari, reconocidas por su relación con las criaturas y el entorno vivo. Ambas comparten origen, leyes de parentesco, gobierno y pertenencia a Elenya; las diferencias aparecen en los oficios, el entrenamiento, la crianza y los ritos de cada comunidad.",
 'origen':"La memoria de sus primeros asentamientos conserva el recuerdo de familias desplazadas que hallaron amparo entre los Sin’Hair. De aquella protección nacieron vínculos de vecindad, aprendizaje y defensa compartida. Las generaciones posteriores consolidaron una sociedad propia, cuyos linajes se transmiten a través de las madres y cuyo nacimiento reproduce siempre la condición racial materna.",
 'avari':"Las Avari forman a sus guardianas mediante la observación de los animales, el conocimiento de la vegetación y la paciencia necesaria para sostener vínculos duraderos con criaturas de distinta fuerza y temperamento. Su entrenamiento comprende cuidado de heridas, manejo de alimentos, reconocimiento de señales de estrés y coordinación entre exploradoras. Las relaciones con una bestia no nacen de una orden aislada, sino de rutinas repetidas, protección mutua y familiaridad con su territorio.",
 'gobierno':"Desde los cuatro años, las niñas ingresan progresivamente en la educación común de Elenya: escuchan la historia del pueblo, aprenden disciplina corporal y reciben las primeras armas de entrenamiento. Al alcanzar la madurez eligen el camino Surkei o Avari, junto con un oficio civil que acompañará su formación militar. Las Akari dirigen las grandes decisiones de cada tradición, y la vida de las comunidades se organiza por maestras, guardianas de los territorios, educadoras y responsables de los oficios.",
 'monturas':"Las exploradoras Avari distinguen entre animales de compañía, bestias de trabajo, criaturas capaces de transportar cargas y aquellas con las que una guardiana puede desarrollar un vínculo de combate. Los corrales, zonas de alimentación y refugios de recuperación se distribuyen lejos de los espacios de entrenamiento de las crías. La aptitud de una criatura depende de su crecimiento, temperamento, anatomía y respuesta al contacto continuado; no todas las especies aceptan montura.",
 'armamento':"El primer instrumento de combate de las Surkei es el cuerpo entrenado. La posición de los pies, el giro de la cadera y la disciplina de la respiración se enseñan antes de entregar un arma real. Los torneos permiten medir fuerza, temple y precisión, y la destreza de una maestra se reconoce tanto por su victoria como por el control que demuestra al finalizar el combate.",
 'economia':"En las rutas de Elenya se encuentran patrullas, transportistas, criadoras, sanadoras y artesanas que sostienen los enclaves de Punta Veneno y las tierras del Infierno Verde. La relación con Ennor enlaza los servicios de seguridad y escolta con mercados, diplomáticos y almacenes nórin; con Seri’asak circulan conocimientos de rastreo, oficios forestales y materiales trabajados. El aprovisionamiento de una guarnición depende tanto de la disciplina de sus guerreras como de sembradoras, cocineras, tejedoras y cuidadoras de animales.",
 'religion':"El calendario de Elenya recoge ceremonias colectivas de cierre de año y festivales que combinan ofrendas, ejercicios ceremoniales y renovación de juramentos. En las comunidades Surkei, el brindis de fin de año permite compartir bebidas normalmente apartadas de la dieta ordinaria. Las Avari participan mediante sus propios ritos de agradecimiento por las criaturas y la tierra, reuniendo a familias, cuidadoras y guardianas.",
 'personajes':"Las Akari ocupan el lugar central entre las dignidades Amarant. A su alrededor destacan maestras de combate, responsables de entrenamiento, criadoras expertas, guardianas de ruta, sanadoras y portavoces destinados a las asambleas de la Confederación. Una guerrera puede ganar renombre en torneos, por la defensa de un paso, la recuperación de una criatura herida o la formación de nuevas generaciones.",
 'anatomia':"El cuidado de la piel, los tendones y las articulaciones ocupa un lugar esencial en la vida Amarant. Las guerreras que atraviesan bosques húmedos protegen las heridas de insectos y de la vegetación densa; el lavado y el cambio de vendajes forman parte de los hábitos de campaña. Las maestras Surkei vigilan el descanso tras los combates, mientras las Avari atienden también las lesiones causadas por la crianza y el trabajo con criaturas corpulentas.",
}.items():append_para(sec(ama,k),p)
# Sustituir exactamente el texto visible sobre discrepancias de fuentes y permisos editoriales.
sec(ama,'resumen')['paragraphs']=[p for p in sec(ama,'resumen')['paragraphs'] if not p.startswith('La ficha racial antigua') and not p.startswith('La versión editorial vigente')]
for s in ama['sections']:
 s['notes']=[]
 if s['id']=='fauna':
  s['paragraphs']=["En los bosques y marismas de Elenya viven especies observadas por exploradoras, cuidadoras y patrullas de ruta. Las Avari registran rastros, hábitos de alimentación y zonas de cría antes de establecer contacto con una criatura. Las Surkei estudian sus desplazamientos para planificar la defensa de pasos y campamentos. La fauna propia de Elenya reúne animales terrestres, acuáticos y de doseles altos; sus registros regionales se conservan como un apartado diferenciado del Bestiario de Bergheim y de las Islas Yūgen."]
 if s['id']=='monturas': s['paragraphs']=[p for p in s['paragraphs'] if not p.startswith('No hay suficiente evidencia')]
 if s['id']=='armamento':s['paragraphs']=[p for p in s['paragraphs'] if not p.startswith('La iconografía del Códice')]
 if s['id']=='economia':s['paragraphs']=[p for p in s['paragraphs'] if not p.startswith('No es posible afirmar')]
 if s['id']=='personajes':s['paragraphs']=[p for p in s['paragraphs'] if not p.startswith('No se han identificado')]
 if s['id']=='resumen':s['lead']='Elenya: la sociedad de mujeres, sus tradiciones Surkei y Avari y su historia compartida.'
 if s['id']=='fauna':s['lead']='Fauna, rastreo y vínculos de crianza en los territorios de Elenya.'
 if s['id']=='economia':s['lead']='Abastecimiento, protección de caminos, ganadería de criaturas y comercio de Elenya.'
 if s['id']=='personajes':s['lead']='Akari, maestras, guardianas, criadoras y servidoras de Elenya.'
save('data/expedientes/amarant.json',ama)

# Otros expedientes: quitar sólo metatexto; la historia de Bergheim y Yūgen queda intacta.
for key in ['elfos','enanos','humanos']:
 path=f'data/expedientes/{key}.json';d=read(path)
 for s in d['sections']:
  s['notes']=[n for n in s.get('notes',[]) if not re.search('fuente|editorial|por documentar|pendiente',n,re.I)]
  if s['id']=='fauna' and s.get('status')=='pendiente':
   s['lead']='Animales y criaturas presentes en las tierras de '+d.get('kingdom',d['race'])+'.'
   s['paragraphs']=[f"En las tierras de {d.get('kingdom',d['race'])} viven animales de caza, especies domésticas y criaturas silvestres asociadas a sus bosques, costas o montañas. Los viajeros distinguen entre las bestias de los caminos transitados y aquellas cuya presencia sólo se revela en los lugares más apartados."]
 save(path,d)

# --- Textos de lectura: mantener fuentes internas, suprimir exposición editorial ---
index=read('data/indice.json')
replacements={
 'La ficha de Eirae consigna una alianza comercial y naval particularmente fuerte con Isla Zafiro, especialmente Marina y Puerto de la Luna.': 'Eirae mantiene una alianza comercial y naval particularmente fuerte con Isla Zafiro, especialmente Marina y Puerto de la Luna.',
 'Las fichas presentan únicamente los nombres, ámbitos y episodios consignados en las crónicas. Los cultos particulares, templos y rituales se incorporarán cuando existan fuentes adicionales.': 'Los nombres y atributos divinos se transmiten a través de templos, relatos, fiestas y maestros de tradición. Los cultos dan forma al calendario, a los juramentos y a los lugares sagrados de los pueblos.',
 'La Confederación de las Tres Hojas reúne los reinos de Ennor (Nórin), Elenya (Amarant) y Seri’asak (Sin’hair). Los documentos raciales atribuyen funciones militares a las Amarant, participación comercial y diplomática destacada a los Nórin y autonomía interna a los distintos territorios.': 'La Confederación de las Tres Hojas reúne a Ennor, Elenya y Seri’asak. Las Amarant aportan disciplina militar y defensa terrestre; los Nórin sostienen buena parte de la diplomacia y del comercio; los Sin’Hair custodian los caminos forestales, el saber tradicional y los recursos del gran bosque. Cada pueblo conserva su propio gobierno.',
 'El Códice distingue una relación económica entre dos localidades de una ruta transitable verificada en el Supermapa. Los vínculos aquí reunidos proceden de las descripciones económicas, no de líneas rectas entre puntos.': 'El intercambio entre ciudades se sostiene mediante caravanas, embarcaciones fluviales, convoyes navales y agentes de comercio. Los comerciantes distinguen las rutas protegidas de los trayectos de temporada, y coordinan los suministros según los pasos de montaña, los ríos y los puertos utilizados.',
}
for t in index['tomes']:
 for e in t['entries']:
  if 'paragraphs' in e:e['paragraphs']=[replacements.get(p,p) for p in e['paragraphs']]
  if 'description' in e:e['description']=replacements.get(e['description'],e['description'])
  if e.get('title')=='Eko':e['description']='Eko aparece en los relatos del origen y en la memoria de los pueblos que conocieron el primer orden del mundo.'
  if e.get('id')=='rutas':e['description']='Caravanas, rutas fluviales, tráfico marítimo y redes de intercambio del mundo conocido.'
  for key in ['description']:
   if key in e:
    e[key]=re.sub(r'^Localidad registrada en [^(]+\(([^)]*)\)\.$',r'Localidad de \1, asentada en las regiones descritas por el Atlas.',e[key])
save('data/indice.json',index)

# Ampliar Eirae con la descripción completa de su vida urbana e instituciones.
nav=read('data/catalogos/atlas-navegable.json')
enu=source['ennor']
for e in nav['entries']:
 if e['id']=='ennor-place-059':
  for i in [62,64,66,68,70,72,74,76,78,80,81,83,85,87,89,91,93,95,97,99,101,103,105,107,109]:
   p=enu.get(str(i),'')
   if len(p)>60:append_para(e,p)
  e['meta']=[p for p in e.get('meta',[]) if not re.search('fuente|documento|estado editorial',str(p[0]),re.I)]
 elif e['id']=='ennor-place-060':
  for p in ["La Comarca Esmeralda reúne tierras de cultivo y comunidades nórin vinculadas por sus caminos a Eirae. Sus cosechas, animales de granja y conocimientos de plantas abastecen a la capital y a sus mercados. La vida comunitaria se organiza alrededor de los campos, los mercados vecinales y los festivales compartidos con Eirae.","El Festival de Rhoroe, la Cena de la Comunidad, la Noche de las Almas, el Alba de los Cuatro Dioses y la Gracia del Padre forman parte de su calendario. La comarca tiene su propio asiento civil en el Consejo de los Diez, desde el que presenta asuntos agrícolas, de caminos y de representación territorial."]:
   append_para(e,p)
save('data/catalogos/atlas-navegable.json',nav)

# Economía: convertir frases metadocumentales en escenas económicas e instituciones.
econ=read('data/catalogos/economia-regional.json')
changes=[
 ('red-intercambio','El intercambio entre territorios se concreta en contratos de porte, tributos de acceso, depósitos portuarios y convoyes de escolta. El valor de una mercancía depende del trayecto, del riesgo y de las estaciones de paso.'),
 ('jorundathr-logistica','Los almacenes de Jorundathr reciben madera, herraduras, arneses y reservas de grano desde diferentes regiones de Bergheim. Las cuadrillas distribuyen los lotes según la estación y las necesidades de las patrullas.'),
 ('umbra-engerlass','La Piedra Umbra concentra intereses de investigación, extracción y vigilancia. Su circulación depende de quienes dominan los pasos y custodian el material, no de un mercado abierto.'),
 ('kazehara-pesquerias','La pesca alimenta a Kazehara y abastece las cocinas y almacenes próximos a sus muelles. Los mercados costeros reciben capturas de distinta temporada junto a aparejos, sal, madera y herramientas navales.'),
 ('economia-norin','La agricultura, la recolección y el comercio sostienen numerosas comunidades nórin, cuyos embajadores y negociantes median entre mercaderes de pueblos distintos.'),
 ('isilme-artes','Isilme cultiva talleres y academias donde la arquería, la artesanía y el aprendizaje se transmiten de maestros a aprendices. Sus intercambios más preciados incluyen herramientas y obras de elaboración minuciosa.'),
]
for key,p in changes:
 obj=next((x for x in econ['entries'] if x['id']==key),None)
 if obj:
  obj['paragraphs']=[x for x in obj.get('paragraphs',[]) if not re.search(r'\b(?:el c[oó]dice|el documento|la fuente|sin inventar|no (?:deduce|atribuye)|no se ha|todav[ií]a no)\b',x,re.I)]
  append_para(obj,p)
for p in econ.get('politicalCases',[]):
 p['paragraphs']=[replacements.get(x,x) for x in p.get('paragraphs',[])]
save('data/catalogos/economia-regional.json',econ)

# Generador: utilizar las OCHENTA fichas completas del Bestiario regional, no sólo un índice breve.
gen=readtext('data/generate_content.py')
start=gen.index('    for c in catalog[\'creatures\']:')
end=gen.index('# Suplemento general:',start) if '# Suplemento general:' in gen[start:] else gen.index('# Catálogos editoriales:',start)
newblock="""    # Conservamos el texto íntegro de los ocho tomos canónicos (historia natural,
    # comportamiento, ecología, medidas y observaciones de campo).
    volumes={}
    for c in catalog['creatures']:
        region='Bergheim' if c['region']=='bergheim' else 'Yūgen / Amatsura'
        key=(c['region'],c['volume'])
        if key not in volumes:
            p=ROOT.parent.parent/'data'/'bestiario'/key[0]/f'tomo-{key[1]}.json'
            volumes[key]=json.loads(p.read_text(encoding='utf-8')) if p.exists() else None
        original=next((x for x in (volumes[key] or {}).get('creatures',[]) if x.get('id')==c['id']),None)
        habitat=c.get('habitat')
        paragraphs=[];blocks=[];facts=[]
        if original:
            blocks=original.get('blocks',[])
            facts=original.get('facts',[])
            paragraphs=[str(b.get('text','')).strip() for b in blocks if b.get('type')=='p' and b.get('text')]
        if not paragraphs:
            paragraphs=[f"{c['name']} habita en las tierras de {region}." + (f" Se la encuentra en {habitat}." if habitat else '')]
        bestiary['entries'].append({
            'id':c['id'],'title':c['name'],'region':c['region'],'volume':c['volume'],
            'description':(original or {}).get('subtitle') or
              f"{c['name']}, criatura de {region}." + (f" Hábitat: {habitat}." if habitat else ''),
            'keywords':f"{c['name']} · {region} · fauna · criatura · tomo {c['volume']}",
            'paragraphs':paragraphs, 'blocks':blocks,'meta':facts,
            'links':['atlas:bergheim' if c['region']=='bergheim' else 'atlas:amatsura'],
            'sources':[c['source']],'status':'documentado'
        })
"""
gen=gen[:start]+newblock+gen[end:]
# Sustituir descripciones del suplemento innecesariamente editoriales.
gen=gen.replace("'description':'Registro suplementario del Bestiario general. '+rec['classification']+'. Hábitat: '+rec['habitat']", "'description':rec['classification']+'. Hábitat: '+rec['habitat']")
gen=gen.replace("'El hábitat consignado no demuestra presencia en un reino no citado, ni aptitud para ser domesticada.'", "'Su hábitat y comportamiento delimitan los encuentros conocidos por los exploradores.'")
savepath='data/generate_content.py';writetext(savepath,gen)

# Versión de la interfaz; se actualiza el manifiesto sin modificar la clave de cuaderno.
manifest=read('MANIFIESTO.json');manifest['interfaceVersion']='1.3.0'
manifest['readerDesign']='Índice izquierdo y lectura derecha; arte por tomo y materia; crónicas canónicas desarrolladas'
save('MANIFIESTO.json',manifest)
print('V1.3 lore: expedientes enriquecidos, Eirae y Comarca ampliadas, catálogo de criaturas íntegro, textos editoriales sustituidos')
