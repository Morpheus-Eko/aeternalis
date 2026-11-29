#!/usr/bin/env python3
"""Prueba de interacción de la edición v1.0 sin servidor (requiere Playwright + Chromium).
La prueba carga los recursos en memoria; el almacén local se simula porque
el navegador de pruebas abre un documento about:blank sin origen persistente.
"""
from pathlib import Path
import base64
import json
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'previews'
OUT.mkdir(exist_ok=True)

def inline_asset(path):
    full=ROOT/path
    ext=full.suffix.lower()
    mime='image/webp' if ext=='.webp' else 'image/png'
    return f'data:{mime};base64,'+base64.b64encode(full.read_bytes()).decode('ascii')

def load(page,store=None):
    html=(ROOT/'index.html').read_text('utf8')
    html=html.replace('<link rel="stylesheet" href="css/biblioteca.css">','')
    html=html.replace('<script src="js/contenido.js"></script>','')
    html=html.replace('<script src="js/biblioteca.js"></script>','')
    page.set_content(html,wait_until='load')
    css=(ROOT/'css/biblioteca.css').read_text('utf8').replace(
        '../assets/backgrounds/salon_principal_biblioteca.webp',
        inline_asset('assets/backgrounds/salon_principal_biblioteca.webp'))
    page.add_style_tag(content=css)
    # Lector independiente en about:blank: emular exclusivamente localStorage.
    page.evaluate('''saved => {
      window.__testStore=saved||{};
      Object.defineProperty(window,'localStorage',{configurable:true,value:{
        getItem(key){return window.__testStore[key] ?? null},
        setItem(key,val){window.__testStore[key]=String(val)},
        removeItem(key){delete window.__testStore[key]}
      }});
    }''',store or {})
    content=(ROOT/'js/contenido.js').read_text('utf8')
    for image in (ROOT/'assets/dossiers').glob('*.webp'):
        content=content.replace('assets/dossiers/'+image.name,inline_asset('assets/dossiers/'+image.name))
    page.add_script_tag(content=content)
    controller=(ROOT/'js/biblioteca.js').read_text('utf8')
    assets={str(path.relative_to(ROOT)).replace('\\','/'):inline_asset(str(path.relative_to(ROOT)))
        for path in (ROOT/'assets/books').glob('*.webp')}
    controller=controller.replace("const imageUrl=(type,id)=>`assets/${type}/${id}.webp`;",
        'const __testBookAssets='+json.dumps(assets,ensure_ascii=False)+';const imageUrl=(type,id)=>__testBookAssets[`assets/${type}/${id}.webp`];')
    page.add_script_tag(content=controller)
    assert page.locator('[data-ready="true"]').count()==1

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    desktop=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errors=[]
    desktop.on('pageerror',lambda e:errors.append(str(e)))
    load(desktop)
    desktop.get_by_role('button',name='Abrir Atlas de Aeternalis').first.click()
    desktop.locator('#aet-reader-chapters .aet-reader__chapter-link').nth(2).click()
    assert desktop.locator('#aet-reader-title').inner_text()=='Bergheim'
    desktop.locator('[data-reading-tab="conexiones"]').click()
    assert desktop.locator('#aet-reader-connections').is_visible()
    assert desktop.locator('.aet-knowledge__group').count()==2
    assert desktop.locator('#aet-knowledge-graph .aet-knowledge__link').count()>0
    desktop.locator('#aet-knowledge-target').select_option('economia')
    assert desktop.locator('#aet-knowledge-route .aet-knowledge__route-step').count()>=2
    desktop.screenshot(path=str(OUT/'Aeternalis_v10_Conexiones_Escritorio.png'))
    # Un paso del itinerario abre una ficha real; Volver recupera la ficha anterior.
    desktop.locator('#aet-knowledge-route .aet-knowledge__route-step').last.click()
    assert desktop.locator('#aet-breadcrumb').inner_text().startswith('Biblioteca /')
    desktop.locator('#aet-reader-back').click()
    assert desktop.locator('#aet-reader-title').inner_text()=='Bergheim'
    # Notas por ficha: autoguardado, borrado y recuperación mediante respaldo.
    desktop.locator('[data-reading-tab="notas"]').click()
    note='Consulta de prueba: vincular la lectura geográfica con la economía de la región.'
    desktop.locator('#aet-notes-text').fill(note)
    assert desktop.locator('#aet-notes-status').inner_text().startswith('Nota guardada')
    desktop.locator('#aet-reader-mark').click()
    desktop.locator('.aet-notes__backup summary').click()
    with desktop.expect_download() as download_info:
        desktop.locator('#aet-notes-export').click()
    download=download_info.value
    assert download.suggested_filename=='aeternalis-cuaderno-lector.json'
    bytes_content=Path(download.path()).read_bytes()
    backup=json.loads(bytes_content)
    assert note in backup['journal']['notes'].values()
    assert 'atlas:bergheim' in backup['journal']['bookmarks']
    desktop.screenshot(path=str(OUT/'Aeternalis_v10_Notas_Escritorio.png'))
    desktop.locator('#aet-notes-clear').click()
    assert desktop.locator('#aet-notes-text').input_value()==''
    desktop.on('dialog',lambda dialog:dialog.accept())
    desktop.locator('#aet-notes-import').set_input_files({'name':'respaldo.json','mimeType':'application/json','buffer':bytes_content})
    desktop.locator('#aet-notes-import-status').get_by_text('Respaldo recuperado y validado.').wait_for(timeout=5000)
    assert desktop.locator('#aet-notes-text').input_value()==note
    # Archivo inválido: se rechaza sin borrar el cuaderno.
    desktop.locator('#aet-notes-import').set_input_files({'name':'invalido.json','mimeType':'application/json','buffer':b'{"schema":"desconocido"}'})
    assert 'No se importó' in desktop.locator('#aet-notes-import-status').inner_text()
    assert desktop.locator('#aet-notes-text').input_value()==note
    saved=desktop.evaluate('({...window.__testStore})')
    reopened=browser.new_page(viewport={'width':1280,'height':800})
    reopened.on('pageerror',lambda e:errors.append('Reopened '+str(e)))
    load(reopened,saved)
    reopened.get_by_role('button',name='Abrir Atlas de Aeternalis').first.click()
    reopened.locator('#aet-reader-chapters .aet-reader__chapter-link').nth(2).click()
    reopened.locator('[data-reading-tab="notas"]').click()
    assert reopened.locator('#aet-notes-text').input_value()==note
    mobile=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
    mobile.on('pageerror',lambda e:errors.append('Mobile '+str(e)))
    load(mobile)
    mobile.locator('#aet-shelf button').nth(1).click()
    mobile.locator('#aet-reader-chapters .aet-reader__chapter-link').nth(2).click()
    mobile.locator('#aet-reader-mobile-toggle').click()
    mobile.locator('[data-reading-tab="conexiones"]').click()
    assert mobile.locator('#aet-reader-connections').is_visible()
    mobile.screenshot(path=str(OUT/'Aeternalis_v10_Conexiones_Movil.png'))
    mobile.locator('[data-reading-tab="notas"]').click()
    mobile.locator('#aet-notes-text').fill('Nota de prueba móvil.')
    assert mobile.locator('#aet-notes-text').input_value()=='Nota de prueba móvil.'
    mobile.screenshot(path=str(OUT/'Aeternalis_v10_Notas_Movil.png'))
    assert not errors, 'Errores JavaScript: '+str(errors)
    print('UI v1.0 OK: referencias bidireccionales, recorrido a Economía, abrir fichas, notas, exportación e importación, rechazo de inválidos, persistencia y móvil.')
    browser.close()
