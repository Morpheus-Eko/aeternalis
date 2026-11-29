#!/usr/bin/env python3
"""Verificación editorial y estructural del prototipo."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'MANIFIESTO.json').read_text(encoding='utf-8'))
script=(ROOT/'js/contenido.js').read_text(encoding='utf-8')
content=json.loads(script[script.index('{'):].strip().rstrip(';'))
concordances=json.loads((ROOT/'data/catalogos/concordancias.json').read_text(encoding='utf-8'))
assert content['version']==manifest['version']==concordances['version']=='1.0.0'
assert len(content['tomes'])==manifest['tomeCount']==8
assert len(content['dossiers'])==manifest['dossiers']==8
nodes={f"{t['id']}:{e['id']}" for t in content['tomes'] for e in t['entries']}
assert len(nodes)==manifest['entryCount']==335
assert set(concordances['incoming'])<=nodes
assert sum(map(len,concordances['incoming'].values()))==manifest['referenceEdges']
for refs in concordances['incoming'].values():
    for ref in refs:
        assert f"{ref['tome']}:{ref['entry']}" in nodes
bestiary=next(t for t in content['tomes'] if t['id']=='bestiario')
creatures=[e for e in bestiary['entries'] if e['id']!='catalogo']
assert len(creatures)==80 and len(bestiary['entries'])==81
assert all(e.get('region') in ('bergheim','yugen') for e in creatures)
assert not any('amarant' in e['id'] or e.get('region')=='elenya' for e in bestiary['entries'])
assert {'razas:norin','razas:hobbits'}<=nodes
assert (ROOT/'js/biblioteca.js').read_text(encoding='utf-8').count('aet-reader-concordance')>=1
assert manifest['publishedToGitHub'] is False
assert manifest['installedOnForoactivo'] is False
assert all(x in (ROOT/'js/biblioteca.js').read_text(encoding='utf-8') for x in ['localStorage','aet-reader-mark','aet-reader-notebook','goBackReading','trackReading'])
print(f"OK: {len(nodes)} entradas, {len(content['dossiers'])} expedientes, {concordances['edgeCount']} concordancias, 80 criaturas en 2 regiones.")

assert all(x in (ROOT/'js/biblioteca.js').read_text(encoding='utf-8') for x in ['graphOut','shortestDocumentedRoute','renderKnowledge','renderNotes','cleanupImportedJournal'])
