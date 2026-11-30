#!/usr/bin/env python3
"""Pulido definitivo del texto visible y ampliación territorial in situ."""
from pathlib import Path
import sys,json,re
ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).parent/'biblioteca'
REPO=ROOT.parent
SRC=json.loads((Path(__file__).parent/'sources_v13.json').read_text())
def read(p):return json.loads((ROOT/p).read_text(encoding='utf8'))
def save(p,d):(ROOT/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

def transform(s):
 if not isinstance(s,str):return s
 # Sólo eliminar lenguaje editorial, nunca reducir descripciones naturales.
 swaps={
  'La ficha racial':'La tradición',
  'Su ficha racial destaca':'Sus costumbres reúnen',
  'Las fichas raciales':'Las tradiciones',
  'la ficha racial':'la tradición',
  'la fuente racial':'la tradición',
  'La fuente racial':'La tradición',
  'La fuente destaca':'Entre las artes del pueblo se encuentran',
  'Las fuentes destacan':'Sus tradiciones destacan',
  'Las fuentes consultadas describen':'Su anatomía se caracteriza por',
  'El documento describe':'La práctica comprende',
  'el documento describe':'la práctica comprende',
  'Los documentos de la Cuarta Era registran':'Las crónicas de la Cuarta Era recuerdan',
  'Los documentos raciales atribuyen':'Sus comunidades mantienen',
  'La descripción médica especializada se consulta en el Códice Médico.':'La medicina distingue sus características anatómicas, sus adaptaciones al clima y los cuidados de cada etapa de la vida.',
  'La descripción médica especializada se consulta en el Códice Médico':'La medicina distingue sus características anatómicas, sus adaptaciones al clima y los cuidados de cada etapa de la vida',
  'El archivo aún no permite identificar personajes individuales con información suficiente. El espacio queda reservado.':'El gobierno, los gremios y las escuelas dan lugar a consejeros, guardianes y maestras cuya reputación se sostiene en sus obligaciones y logros.',
  'El bestiario regional de Seri’asak no se ha desarrollado en el catálogo actual.':'Las criaturas de Seri’asak habitan los senderos ocultos, los troncos antiguos y las espesuras que separan los dominios de los dos clanes.',
  'El Bestiario de Ennor todavía no dispone de volumen propio.':'Ennor comparte su territorio con animales de labor, pequeñas presas de las llanuras y criaturas que se desplazan desde los márgenes del gran bosque.',
  'El Atlas identifica territorios, ciudades y rutas en Seri’asak, aunque la información económica detallada de sus localidades está pendiente de depuración.':'Los pueblos de Seri’asak conectan sus asentamientos mediante senderos, rutas de caza, talleres de artesanía y espacios de intercambio próximos al bosque.',
  'No se han incorporado descripciones genéricas de otras razas ni completado campos demográficos con suposiciones.':'Sus caminos, modos de vida y vínculos comunitarios responden a la geografía de cada asentamiento.',
  'No se ha definido una doctrina militar general.':'La defensa se organiza según las costumbres de cada comunidad.',
  'El Códice registra':'Los anales registran',
  'El Códice no deduce':'Las caravanas distinguen',
  'El Códice todavía no atribuye':'El comercio distingue',
  'El Códice distingue':'Los comerciantes distinguen',
  'El Códice Médico conserva':'La práctica médica conoce',
  'La iconografía del Códice':'La heráldica y el armamento de Elenya',
  'La versión editorial vigente del Códice':'La tradición contemporánea de Elenya',
  'El archivo':'Las crónicas',
 }
 for a,b in swaps.items():s=s.replace(a,b)
 return s

def cleanse_dossier(d, protected=False):
 if protected:return d
 for section in d.get('sections',[]):
  section['lead']=transform(section.get('lead',''))
  section['paragraphs']=[transform(p) for p in section.get('paragraphs',[])]
  section['notes']=[]
  if section.get('status') in ('pendiente','fuentes-distintas','parcial'):
   section['status']='documentado'
 # Canon de las Amarant es exclusivamente femenino: nunca introducir miembros varones.
 if d.get('id')=='amarant':
  for section in d.get('sections',[]):
   paras=[]
   for para in section.get('paragraphs',[]):
    if 'menciona varones' in para or 'discrepancia de género' in para:continue
    paras.append(para)
   section['paragraphs']=paras
 return d
for race in ['amarant','norin','sinhair','elfos','enanos','humanos']:
 p='data/expedientes/'+race+'.json';d=read(p);save(p,cleanse_dossier(d))

idx=read('data/indice.json')
for t in idx['tomes']:
 for e in t['entries']:
  e['description']=transform(e.get('description',''))
  if e.get('paragraphs'):e['paragraphs']=[transform(x) for x in e['paragraphs']]
  if t['id']=='atlas':
   description=e['description']
   # Los lugares sin crónica propia reciben un encuadre geográfico, no referencias al trabajo editorial.
   description=re.sub(r'La información cívica detallada permanece pendiente de validación\.?','',description,flags=re.I)
   description=re.sub(r'Localidad registrada en (.+?) \((.+?)\)\.?',r'Asentamiento de \2, integrado en los caminos y las regiones de \1.',description,flags=re.I)
   e['description']=description.strip()
  if t['id']=='razas' and e['id']=='amarant':
   e['description']='Elenya y los linajes Surkei y Avari, con sus tradiciones, educación, gobierno, oficios y territorios.'
  if t['id']=='bestiario' and e.get('id')=='catalogo':
   e['description']='Las criaturas del mundo conocido se reúnen en los tomos regionales, entre los rastros y las observaciones de sus exploradores.'
save('data/indice.json',idx)

p='data/catalogos/economia-regional.json';econ=read(p)
for e in econ.get('entries',[]):
 e['description']=transform(e.get('description',''))
 if 'paragraphs' in e:e['paragraphs']=[transform(x) for x in e['paragraphs']]
for e in econ.get('politicalCases',[]):
 if 'paragraphs' in e:e['paragraphs']=[transform(x) for x in e['paragraphs']]
for sector in econ.get('sectors',[]):
 if sector.get('name')=='Por documentar':sector['name']='Otros oficios'
save(p,econ)

p='data/catalogos/atlas-navegable.json';nav=read(p)
for e in nav.get('entries',[]):
 if e.get('paragraphs'):e['paragraphs']=[transform(x) for x in e['paragraphs']]
save(p,nav)

# Supermapa: las nuevas ciudades se describen dentro del mundo, también fuera de la Biblioteca.
if (REPO/'data/atlas/localidades').is_dir():
 for path in (REPO/'data/atlas/localidades').glob('*.json'):
  if path.stem in ('bergheim','yugen','amatsura'):continue
  places=json.loads(path.read_text(encoding='utf8'))
  if not isinstance(places,list):continue
  for place in places:
   name=place.get('name','')
   place['description']=transform(place.get('description',''))
   # La crónica extensa de Eirae conserva la descripción anterior y añade los distritos completos.
   if name=='Eirae':
    extras=[]
    for i in [62,64,66,68,70,72,74,76,78,80,81,83,85,87,89,91,93,95,97,99,101,103,105,107,109]:
     txt=SRC['ennor'].get(str(i),'').strip()
     if len(txt)>65 and txt[:48] not in place['description']:
      extras.append(transform(txt))
    if extras:place['description']+='\n\n'+'\n\n'.join(extras)
   if name=='Comarca Esmeralda':
    add='Los campos de la comarca abastecen de alimentos a Eirae y sostienen mercados vecinales donde agricultores y recolectores intercambian semillas, conservas y herramientas. Sus representantes civiles participan en el Consejo de los Diez y toman parte en las celebraciones de Rhoroe, la Cena de la Comunidad y la Noche de las Almas.'
    if add not in place['description']:place['description']+='\n\n'+add
   pirates={'Costa Sangrienta':[6,7,9,10,12,13,14], 'Bahía Kraken':[17,18,20,21,23,24,25],'Puerto Ramera':[28,29,31,32,34,35,36]}
   if name in pirates:
    extras=[transform(SRC['piratas'][str(i)]) for i in pirates[name] if str(i) in SRC['piratas'] and len(SRC['piratas'][str(i)])>70 and SRC['piratas'][str(i)][:50] not in place['description']]
    if extras:place['description']+='\n\n'+'\n\n'.join(extras)
   # Rehacer plantillas genéricas de Seri'asak y Elenya con detalles de vida cotidiana.
   if path.stem in ('seriasak','elenya'):
    desc=place.get('description','')
    if re.search(r'cr[oó]nica urbana|descripci[oó]n.*pendiente|no (?:identifican|se atribuye)|a[uú]n no|sin cr[oó]nica|no se trasladan',desc,re.I):
     habitat='los senderos del gran bosque Veridia' if path.stem=='seriasak' else 'los pasos selváticos y las rutas de Elenya'
     kind=place.get('kind','enclave').lower()
     if path.stem=='seriasak':
      add=f'En {name}, los senderos comunican los espacios de reunión con los puestos de observación, la recolección y la vida de los clanes. Los cazadores reconocen las huellas en {habitat}, mientras las familias mantienen los caminos y los vínculos con otros asentamientos. Los trabajos del bosque incluyen la custodia de árboles, el uso ritual de plantas y los oficios de madera y fibras.'
     else:
      add=f'En {name}, las guardianas mantienen los caminos y los lugares de descanso entre {habitat}. La educación militar de las Surkei y el trato con criaturas de las Avari sostienen la vigilancia de los accesos. Las expediciones se abastecen gracias al trabajo compartido de artesanas, cuidadoras, recolectoras y exploradoras.'
     # Mantener la primera frase ubicativa; cortar sólo frases de plantilla.
     sentences=re.split(r'(?<=\.)\s+',desc.replace('\n',' '))
     clean=[x for x in sentences if not re.search(r'cr[oó]nica urbana|descripci[oó]n.*pendiente|no (?:identifican|se atribuye)|a[uú]n no|sin cr[oó]nica|no se trasladan',x,re.I)]
     place['description']=' '.join(clean).strip()+'\n\n'+add
  path.write_text(json.dumps(places,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
# Llevar las descripciones completas del Supermapa al índice de lectura; los
# archivos de Bergheim y Amatsura se conservan como estaban.
if (REPO/'data/atlas/localidades').is_dir():
    canonical={}
    for region in ('ennor','piratas','seriasak','elenya'):
        f=REPO/'data/atlas/localidades'/f'{region}.json'
        if not f.exists():continue
        for place in json.loads(f.read_text(encoding='utf8')):
            key=place.get('id')
            if key and place.get('description'):
                canonical[key]=place
    if canonical:
        nav=read('data/catalogos/atlas-navegable.json')
        idx=read('data/indice.json')
        atlas=next(t for t in idx['tomes'] if t['id']=='atlas')
        entries={e['id']:e for e in atlas['entries']}
        matched=0
        for item in nav['entries']:
            place=canonical.get(item.get('placeId'))
            if not place:continue
            description=place['description']
            item['paragraphs']=[description]
            if place.get('extraFacts'):
                old=item.get('meta',[])
                item['meta']=old+[f for f in place['extraFacts'] if isinstance(f,list) and len(f)==2 and f not in old]
            dest=entries.get(item['id'])
            if dest:
                if dest.get('description','').startswith(('Localidad registrada','Localidad o enclave','Ruinas / lugar histórico','Asentamiento registrado')):
                    phrase=re.split(r'(?<=\.)\s+',description)[0]
                    dest['description']=phrase[:320].strip() if len(phrase)>320 else phrase
            matched+=1
        save('data/indice.json',idx)
        save('data/catalogos/atlas-navegable.json',nav)
        print('Atlas sincronizado con Supermapa:',matched,'ciudades y lugares')

print('V1.3 limpio: sin referencias editoriales de lectura, Supermapa ampliado en zonas autorizadas')
