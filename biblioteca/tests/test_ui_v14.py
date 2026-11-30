#!/usr/bin/env python3
"""Smoke test del lector v1.4: pliegos, cuaderno flotante y pantalla estrecha.

Ejecutar desde la raíz del repositorio:
    python biblioteca/tests/test_ui_v14.py

Requiere playwright y Chromium. No necesita conexión a red.
"""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

def load(page):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r'<link rel="stylesheet" href="css/biblioteca\.css[^"]*">', '', html)
    html = re.sub(r'<script src="js/(?:contenido|biblioteca)\.js[^"]*"></script>', '', html)
    page.set_content(html, wait_until='domcontentloaded')
    css = (ROOT / 'css/biblioteca.css').read_text(encoding='utf-8')
    css = re.sub(r'^@import[^\n]+\n', '', css)
    page.add_style_tag(content=css)
    page.add_script_tag(content=(ROOT / 'js/contenido.js').read_text(encoding='utf-8'))
    page.add_script_tag(content=(ROOT / 'js/biblioteca.js').read_text(encoding='utf-8'))
    page.locator('#aet-biblioteca[data-ready="true"]').wait_for()

def wait_pages(page):
    page.wait_for_function("""() => document.querySelector('#aet-reader-position')
        ?.textContent.includes('Pliego ')""")

def check_fixed_book(page):
    widths = page.locator('.aet-reader__page').evaluate_all(
        "(nodes) => nodes.map(n => n.getBoundingClientRect().width)")
    assert abs(widths[0] - widths[1]) < 2, widths
    overflow = page.locator('#aet-reader-book').evaluate(
        "(n) => getComputedStyle(n).overflowY")
    assert overflow == 'hidden', overflow
    assert page.locator('#aet-reader-drawer').is_hidden()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True, executable_path='/usr/bin/chromium',
        args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    load(page)

    # El lector usa ambas hojas; el cuaderno no consume ninguna.
    page.locator('#aet-shelf button').first.click()
    wait_pages(page)
    check_fixed_book(page)
    page.locator('#aet-drawer-fab').click()
    assert page.locator('#aet-reader-drawer').is_visible()
    assert page.locator('#aet-reader-chapters button').count() > 0
    page.locator('#aet-reader-chapters button').first.click()
    assert page.locator('#aet-reader-drawer').is_hidden()
    page.locator('#aet-drawer-fab').click()
    page.locator('[data-reading-tab="notas"]').click()
    page.locator('#aet-notes-text').fill('Nota de prueba v1.4')
    assert page.locator('#aet-notes-text').input_value() == 'Nota de prueba v1.4'
    page.locator('#aet-drawer-close').click()

    # Forzar contenido largo en una ficha existente, sin alterar fuentes.
    page.locator('#aet-reader-close').click()
    page.evaluate("""() => {
      const tomo = window.AET_CODEX_DATA.tomes.find(t => t.id === 'atlas');
      const entry = tomo.entries[0];
      entry.blocks = Array.from({length: 44}, (_, i) => ({
        type: i % 5 === 0 ? 'h' : 'p',
        text: i % 5 === 0 ? 'Crónicas y registros' :
          'Un capítulo largo conserva sus párrafos y continúa en la siguiente hoja. '.repeat(12)
      }));
    }""")
    page.locator('#aet-shelf button').nth(1).click()
    page.locator('#aet-drawer-fab').click()
    page.locator('#aet-reader-chapters button').first.click()
    page.wait_for_function("""() => {
      const s = document.querySelector('#aet-reader-position')?.textContent || '';
      const m = /Pliego 1 de (\\d+)/.exec(s);
      return m && Number(m[1]) > 1;
    }""")
    assert page.locator('#aet-page-left').inner_text() == '1'
    page.locator('#aet-next').click()
    assert page.locator('#aet-page-left').inner_text() == '3'
    assert not errors, errors

    # En móvil se muestra una sola hoja; no hay scroll de lectura.
    mobile = browser.new_page(viewport={'width': 390, 'height': 844},
                              device_scale_factor=1, is_mobile=True)
    mobile.on('pageerror', lambda error: errors.append('Móvil: ' + str(error)))
    load(mobile)
    mobile.evaluate("""() => {
      const tomo = window.AET_CODEX_DATA.tomes.find(t => t.id === 'atlas');
      tomo.entries[0].blocks = Array.from({length: 35}, () => ({
        type:'p', text:'La página sigue en la hoja próxima. '.repeat(20)
      }));
    }""")
    mobile.locator('#aet-shelf button').nth(1).click()
    mobile.locator('#aet-drawer-fab').click()
    mobile.locator('#aet-reader-chapters button').first.click()
    wait_pages(mobile)
    assert mobile.locator('.aet-reader__page--right').is_hidden()
    assert mobile.locator('#aet-reader-book').evaluate(
        "(el) => getComputedStyle(el).overflowY") == 'hidden'
    mobile.locator('#aet-next').click()
    assert mobile.locator('#aet-page-left').inner_text() == '2'
    mobile.locator('#aet-drawer-fab').click()
    assert mobile.locator('#aet-reader-chapters button').count() > 0
    assert not errors, errors

    browser.close()

print('Biblioteca v1.4: pruebas de paginación y cuaderno superadas')
