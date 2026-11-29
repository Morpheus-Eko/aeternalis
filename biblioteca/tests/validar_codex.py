#!/usr/bin/env python3
"""Verificación editorial y estructural del prototipo."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'MANIFIESTO.json').read_text(encoding='utf-8'))
script=(ROOT/'js/contenido.js').read_text(encoding='utf-8')
content=json.loads(script[script.index('{'):].strip().rstrip(';'))
concordances=json.loads((ROOT/'data/catalogos/concordancias.json').read_text(encoding='utf-8'))
assert content['version']==concordances['version']=='1.0.0'
assert manifest['version']=='1.0.1'
assert len(content['tomes'])==manifest['tomeCount']==8
assert len(content['dossiers'])==manifest['dossiers']==8
nodes={f"{t['id']}:{e['id']}" for t in content['tomes'] for e in t['entries']}
assert len(nodes)==manifest['entryCount']==339
assert set(concordances['incoming'])<=nodes
assert sum(map(len,concordances['incoming'].values()))==manifest['referenceEdges']
for refs in concordances['incoming'].values():
    for ref in refs:
        assert f"{ref['tome']}:{ref['entry']}" in nodes
bestiary=next(t for t in content['tomes'] if t['id']=='bestiario')
creatures=[e for e in bestiary['entries'] if e['id']!='catalogo']
assert len(creatures)==84 and len(bestiary['entries'])==85
assert sum(e.get('region') in ('bergheim','yugen') for e in creatures)==80
assert sum(e.get('region')=='general' for e in creatures)==4
assert not any('amarant' in e['id'] or e.get('region')=='elenya' for e in bestiary['entries'])
assert {'razas:norin','razas:hobbits'}<=nodes
assert (ROOT/'js/biblioteca.js').read_text(encoding='utf-8').count('aet-reader-concordance')>=1
assert manifest['publishedToGitHub'] is True
assert manifest['installedOnForoactivo'] is False
assert all(x in (ROOT/'js/biblioteca.js').read_text(encoding='utf-8') for x in ['localStorage','aet-reader-mark','aet-reader-notebook','goBackReading','trackReading'])
print(f"OK: {len(nodes)} entradas, {len(content['dossiers'])} expedientes, {concordances['edgeCount']} concordancias, 80 criaturas regionales y 4 documentales.")

assert all(x in (ROOT/'js/biblioteca.js').read_text(encoding='utf-8') for x in ['graphOut','shortestDocumentedRoute','renderKnowledge','renderNotes','cleanupImportedJournal'])

# v1.1: identidad visual con notas persistentes.
for name in ('index.html','fragmento-foroactivo.html'):
    html=(ROOT/name).read_text(encoding='utf-8')
    assert html.count('id="aet-reader-home"') == 1
    assert html.count('data-reading-tab="notas"') == 1
    assert html.count('class="aet-reader__tab-icon"') == 6
for name in ('index','bookmark','recent','connections','notes','home'):
    assert (ROOT/f'assets/ui/icon-{name}.svg').exists()
assert (ROOT/'assets/ui/compass-watermark.svg').exists()
engine=(ROOT/'js/biblioteca.js').read_text(encoding='utf-8')
assert "$('#aet-reader-home').addEventListener" in engine
assert "button.querySelector('[data-tab-label]')" in engine

# Los registros nuevos son suplementarios y las notas del lector no cambian.
assert all(x in nodes for x in ('bestiario:general-dragon-buho-nieves','bestiario:general-serpalea-silvana'))
assert 'aeternalis:biblioteca:lector:v1' in (ROOT/'js/biblioteca.js').read_text(encoding='utf-8')

# Interfaz v1.2 · verificación editorial de las mejoras de lectura.
css=(ROOT/'css/biblioteca.css').read_text(encoding='utf-8')
engine=(ROOT/'js/biblioteca.js').read_text(encoding='utf-8')
assert 'v1.2 · Pergamino envejecido' in css
assert "font-family:'Cinzel Decorative'" in css
assert 'flex:none!important' in css
assert 'portal.append(readerLayer)' in engine
assert "readerLayer.querySelectorAll('.aet-reader__page')" in engine
assert "readerLayer.querySelectorAll('[data-reading-tab]')" in engine
assert 'aeternalis:biblioteca:lector:v1' in engine
assert (ROOT/'assets/ui/pergamino-envejecido.webp').exists()
assert manifest.get('interfaceVersion')=='1.2.0'
