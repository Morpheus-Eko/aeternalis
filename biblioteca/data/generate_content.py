#!/usr/bin/env python3
"""Genera el JS de lectura sin duplicar las fichas canónicas del Códice.

La fuente principal editable es data/indice.json; cada dossier tiene un JSON
independiente en data/expedientes. El JS embebido permite que el prototipo abra
incluso con file://, sin fetch ni CORS externos.
"""
from pathlib import Path
import json

ROOT=Path(__file__).resolve().parent
index=json.loads((ROOT/'indice.json').read_text(encoding='utf-8'))
# El índice temático se genera desde un único catálogo editable de criaturas.
# No duplicar las 80 fichas dentro de indice.json.
catalog_file=index.pop('bestiaryCatalog',None)
if catalog_file:
    catalog=json.loads((ROOT/catalog_file).read_text(encoding='utf-8'))
    bestiary=next(t for t in index['tomes'] if t['id']=='bestiario')
    # Conservamos el texto íntegro de los ocho tomos canónicos (historia natural,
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
            # Ilustración propia de la criatura, conservada por el bestiario regional.
            'image':('https://i.imgur.com/'+str(original['imgurId'])+'h.png') if original and original.get('imgurId') else None,
            'links':['atlas:bergheim' if c['region']=='bergheim' else 'atlas:amatsura'],
            'sources':[c['source']],'status':'documentado'
        })
# Suplemento general: no alterar ni redistribuir el catálogo regional de 80 especies.
supplement_file=index.pop('bestiarySupplementCatalog',None)
if supplement_file:
    supplement=json.loads((ROOT/supplement_file).read_text(encoding='utf-8'))
    assert supplement['schema']=='aeternalis-bestiario-suplemento-v1'
    bestiary=next(t for t in index['tomes'] if t['id']=='bestiario')
    regional={entry['id'] for entry in bestiary['entries']}
    for rec in supplement['creatures']:
        if rec['id'] in regional: raise ValueError('Criatura duplicada: '+rec['id'])
        meta=[
            ['Taxonomía',rec['taxon']],['Clasificación',rec['classification']],
            ['Hábitat registrado',rec['habitat']],['Tamaño',rec['size']],
            ['Desplazamiento',rec['speed']],['Peligrosidad',rec['danger']]
        ]+[[key,str(value)] for key,value in rec['stats'].items()]
        bestiary['entries'].append({
            'id':rec['id'],'title':rec['name'],'region':'general','volume':0,
            'description':rec['classification']+'. Hábitat: '+rec['habitat'],
            'keywords':rec['name']+' · '+rec['taxon']+' · '+rec['classification']+' · bestiario general · criatura',
            'paragraphs':[
                'Descripción física. '+rec['appearance'],
                'Comportamiento. '+rec['behavior'],
                'Propiedades. '+rec['properties'],
                'Testimonios. '+' '.join(rec.get('testimonies',[])),
                'Su hábitat y comportamiento delimitan los encuentros conocidos por los exploradores.'
            ],'meta':meta,
            'image':'https://morpheus-eko.github.io/aeternalis/'+rec['image'],
            'links':[], 'sources':['Documento facilitado: '+supplement['source']],
            'status':'fuente-documental'
        })
        regional.add(rec['id'])

# Catálogos editoriales: cada figura conserva su fuente propia y se regenera de una sola entrada.
for catalog_key,tome_id in [('mythologyCatalog','mitologia'),('peopleCatalog','personajes')]:
    relpath=index.pop(catalog_key,None)
    if not relpath: continue
    catalog=json.loads((ROOT/relpath).read_text(encoding='utf-8'))
    tome=next(t for t in index['tomes'] if t['id']==tome_id)
    if tome_id=='mitologia':
        original={e['id']:e for e in tome['entries']}
        tome['entries']=[original['panteones']]
        for record in catalog['members']:
            tome['entries'].append(record)
        tome['entries'].append(original['lifsatt'])
    else:
        existing={e['id'] for e in tome['entries']}
        for record in catalog['members']:
            if record['id'] in existing: raise ValueError('Personaje repetido: '+record['id'])
            tome['entries'].append(record)
            existing.add(record['id'])
        registry=next(e for e in tome['entries'] if e['id']=='notables')
        registry['links']=list(dict.fromkeys(registry.get('links',[])+['personajes:'+e['id'] for e in catalog['members']]))

# Atlas navegable: metadatos de reino, región, localidad y rol de agua.
atlas_file=index.pop('atlasCatalog',None)
if atlas_file:
    nav=json.loads((ROOT/atlas_file).read_text(encoding='utf-8'))
    by_id={e['id']:e for e in nav['entries']}
    atlas_tome=next(t for t in index['tomes'] if t['id']=='atlas')
    for e in atlas_tome['entries']:
        m=by_id.get(e['id'])
        if not m: continue
        e['atlasType']=m['atlasType'];e['atlasRealm']=m['atlasRealm']
        e['atlasLabel']=m['atlasLabel'];e['atlasRegion']=m['atlasRegion']
        if m.get('placeId') and not e.get('placeId'):e['placeId']=m['placeId']
        if m.get('accessRole'):e['accessRole']=m['accessRole']
        if m.get('fluvialDeclared'):e['fluvialDeclared']=True
        if m.get('meta'):e['meta']=m['meta']
        if m.get('paragraphs'):e['paragraphs']=m['paragraphs']
        if m.get('sources'):e['sources']=list(dict.fromkeys(e.get('sources',[])+m['sources']))
        e['links']=list(dict.fromkeys(e.get('links',[])+m['links']))
    index['atlasRealms']=nav['realms']
    index['waterMarkers']=nav['waterMarkers']

economy_catalog=index.pop('economyCatalog',None)
if economy_catalog:
    econ=json.loads((ROOT/economy_catalog).read_text(encoding='utf-8'))
    economy_tome=next(t for t in index['tomes'] if t['id']=='economia')
    referenced={e['id']:e for e in econ['entries']}
    for e in economy_tome['entries']:
        src=referenced.get(e['id'])
        if src:
            for k in ('sector','economyRealm','group','paragraphs','links','sources','meta','keywords','status'):
                e[k]=src[k]
    index['economySectors']=econ['sectors']
files=index.pop('dossierFiles',{})
index['dossiers']={}
for race,relpath in files.items():
    doc=json.loads((ROOT/relpath).read_text(encoding='utf-8'))
    if doc.get('id')!=race:
        raise ValueError(f"Dossier incompatible: {race} vs {doc.get('id')}")
    index['dossiers'][race]=doc

tomes={t['id']:{e['id'] for e in t['entries']} for t in index['tomes']}
issues=[]
def check(ref,place):
    if not isinstance(ref,str) or ':' not in ref:
        issues.append((place,ref));return
    a,b=ref.split(':',1)
    if b not in tomes.get(a,set()):issues.append((place,ref))
for tome in index['tomes']:
    for entry in tome['entries']:
        for ref in entry.get('links',[]):check(ref,entry['id'])
for race,dossier in index['dossiers'].items():
    for sect in dossier['sections']:
        for ref in sect.get('links',[]):check(ref,race+':'+sect['id'])
        for record in sect.get('records',[]):check(record['ref'],race+':'+sect['id'])
if issues: raise ValueError(f'Enlaces rotos: {issues}')

# Índice v0.8: concordancias de referencias editoriales expresas,
# nunca deducidas por similitud textual, geografía o pertenencia cultural.
concordances={}
def add_ref(target,src_tome,src_entry,src_title,section=None):
    key=f'{src_tome}:{src_entry}' + (f'/{section}' if section else '')
    if key==target:return
    record={'tome':src_tome,'entry':src_entry,'title':src_title}
    if section:record['section']=section
    concordances.setdefault(target,{})[key]=record
for tome in index['tomes']:
    for entry in tome['entries']:
        for target in entry.get('links',[]):
            add_ref(target,tome['id'],entry['id'],entry['title'])
for race,dossier in index['dossiers'].items():
    for section in dossier['sections']:
        explicit=set(section.get('links',[])+[r['ref'] for r in section.get('records',[])])
        for target in sorted(explicit):
            add_ref(target,'razas',race,f"{dossier['race']} · {section['title']}",section['id'])
index['concordances']={target:list(records.values()) for target,records in sorted(concordances.items())}
index['version']='1.0.0'
(ROOT/'catalogos/concordancias.json').write_text(
    json.dumps({'schema':'aeternalis-concordancias-v1','version':'1.0.0',
        'type':'referencias-explicitas','incoming':index['concordances'],
        'nodeCount':sum(len(t['entries']) for t in index['tomes']),
        'edgeCount':sum(len(x) for x in index['concordances'].values())},
        ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

out=ROOT.parent/'js'/'contenido.js'
out.write_text('/* Generado desde data/indice.json + data/expedientes/*.json. No editar a mano. */\nwindow.AET_CODEX_DATA = '+json.dumps(index,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('TOMOS',len(index['tomes']),'ENTRADAS',sum(len(t['entries']) for t in index['tomes']), 'DOSSIERS',len(index['dossiers']),'ENLACES', 'OK')
