/* Archivo decorativo: originales intactos y vistas independientes de sus láminas. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const names = {libros: 'Libros y cubiertas', joyas: 'Joyas y amuletos', objetos: 'Objetos mágicos', mapas: 'Mapas y navegación', escenas: 'Escenas e interiores', glifos: 'Alfabetos y glifos'};
  const pageSize = 24;
  const dialog = $('piece-dialog');
  let originals = new Map(), entries = [], matches = [], shown = 0, active = null, previousFocus = null, copyVersion = 0;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = String(text);
    if (className) node.className = className;
    return node;
  }
  function escapeHTML(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  }
  function imageURL(resource) {
    const url = new URL(resource.url || '../../' + resource.ruta, location.href);
    if (!['https:', 'http:'].includes(url.protocol)) throw Error('Dirección de imagen no válida.');
    return url.href;
  }
  function renderURL(resource) {
    return new URL('../../' + resource.ruta, location.href).href;
  }
  function entryTags(entry) {
    const owner = entry.kind === 'vista' ? entry : entry.resource;
    const tags = [...new Set([...(owner.motivos || []), ...(owner.paleta || [])])];
    return tags.length || entry.kind !== 'vista' ? tags : [entry.nombre];
  }
  function validRect(rect, dimensions) {
    if (!Array.isArray(rect) || rect.length !== 4 || !Array.isArray(dimensions) || dimensions.length !== 2) return false;
    if (![...rect, ...dimensions].every(value => typeof value === 'number' && Number.isFinite(value))) return false;
    const [x, y, width, height] = rect, [sourceWidth, sourceHeight] = dimensions;
    return x >= 0 && y >= 0 && width > 0 && height > 0 && sourceWidth > 0 && sourceHeight > 0 && x + width <= sourceWidth && y + height <= sourceHeight;
  }
  function panelStyles(rect, dimensions) {
    const [x, y, width, height] = rect, [sourceWidth, sourceHeight] = dimensions;
    return {ratio: width / height, 'source-width': 100 * sourceWidth / width + '%', 'source-height': 100 * sourceHeight / height + '%', 'source-left': -100 * x / width + '%', 'source-top': -100 * y / height + '%'};
  }
  function artwork(entry, eager = false) {
    const frame = element('span', undefined, 'artwork');
    const resource = entry.resource;
    if (entry.kind === 'vista' && !validRect(entry.rect, resource.dimensiones)) {
      frame.classList.add('is-error');
      frame.textContent = 'El encuadre de esta pieza no está disponible.';
      return frame;
    }
    if (entry.kind === 'vista') {
      frame.classList.add('is-crop');
      for (const [key, value] of Object.entries(panelStyles(entry.rect, resource.dimensiones))) frame.style.setProperty('--' + key, String(value));
    }
    const img = element('img');
    img.alt = entry.nombre;
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.src = renderURL(resource);
    img.addEventListener('error', () => {
      frame.className = 'artwork is-error';
      frame.removeAttribute('style');
      frame.replaceChildren(element('span', 'No se pudo cargar esta imagen. Puedes abrir el original desde su ficha.'));
    }, {once: true});
    frame.append(img);
    return frame;
  }
  function entryCategory(entry) {
    return names[entry.categoria] || entry.categoria || 'Recursos';
  }
  function card(entry) {
    const article = element('article', undefined, 'piece-card');
    const button = element('button', undefined, 'piece-open');
    button.type = 'button';
    button.setAttribute('aria-label', 'Ver ' + entry.nombre);
    const media = element('span', undefined, 'card-media');
    media.append(artwork(entry));
    const info = element('span', undefined, 'card-info');
    const kicker = element('span', undefined, 'card-kicker');
    kicker.append(element('span', entryCategory(entry)), element('span', entry.kind === 'vista' ? 'Pieza de lámina' : entry.resource.compuesto ? 'Lámina completa' : 'Original', 'kind-label'));
    info.append(kicker, element('span', entry.nombre, 'card-title'));
    const keywords = entryTags(entry).slice(0, 4);
    info.append(element('span', keywords.join(' · '), 'card-motifs'));
    const arrow = element('span', '↗', 'card-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    info.append(arrow);
    button.append(media, info);
    button.addEventListener('click', () => openDetail(entry));
    article.append(button);
    return article;
  }
  function renderMore() {
    const next = matches.slice(shown, shown + pageSize);
    const fragment = document.createDocumentFragment();
    for (const entry of next) fragment.append(card(entry));
    $('gallery').append(fragment);
    shown += next.length;
    $('show-more').hidden = shown >= matches.length;
    $('empty-state').hidden = matches.length !== 0;
    $('result-count').textContent = matches.length + (matches.length === 1 ? ' pieza encontrada' : ' piezas encontradas') + (shown < matches.length ? ' · ' + shown + ' visibles' : '');
  }
  function updateFiltersURL() {
    const url = new URL(location.href);
    for (const [param, field] of [['q', 'search'], ['categoria', 'category'], ['tipo', 'kind']]) {
      const value = $(field).value.trim();
      if (value) url.searchParams.set(param, value); else url.searchParams.delete(param);
    }
    history.replaceState(null, '', url);
  }
  function filterEntries(updateURL = true) {
    const words = normalize($('search').value).trim().split(/\s+/).filter(Boolean);
    const category = $('category').value, kind = $('kind').value;
    matches = entries.filter(entry => (!category || entry.categoria === category) && (!kind || entry.kind === kind) && words.every(word => entry.searchText.includes(word)));
    shown = 0;
    $('gallery').replaceChildren();
    renderMore();
    if (updateURL) updateFiltersURL();
  }
  function resetFilters() {
    $('search').value = '';
    $('category').value = '';
    $('kind').value = '';
    filterEntries();
  }
  function permanentURL(entry) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = entry.id;
    return url.href;
  }
  function htmlFor(entry) {
    const source = escapeHTML(imageURL(entry.resource)), alt = escapeHTML(entry.nombre);
    if (entry.kind !== 'vista') return '<img src="' + source + '" alt="' + alt + '" loading="lazy" style="display:block;max-width:100%;height:auto;">';
    if (!validRect(entry.rect, entry.resource.dimensiones)) return '';
    const [x, y, width, height] = entry.rect, [sourceWidth, sourceHeight] = entry.resource.dimensiones;
    const outer = 'position:relative;display:block;width:100%;max-width:' + width + 'px;aspect-ratio:' + width + '/' + height + ';overflow:hidden;';
    const inner = 'position:absolute;display:block;left:' + (-100 * x / width) + '%;top:' + (-100 * y / height) + '%;width:' + (100 * sourceWidth / width) + '%;height:' + (100 * sourceHeight / height) + '%;max-width:none;max-height:none;object-fit:fill;margin:0;';
    return '<span style="' + outer + '"><img src="' + source + '" alt="' + alt + '" loading="lazy" style="' + inner + '"></span>';
  }
  async function copyText(text, success) {
    const version = ++copyVersion, source = active?.id;
    const current = () => version === copyVersion && source === active?.id && dialog.open;
    $('copy-fallback').hidden = true;
    $('copy-status').textContent = '';
    try {
      if (!navigator.clipboard?.writeText) throw Error('Portapapeles no disponible');
      await navigator.clipboard.writeText(text);
      if (current()) $('copy-status').textContent = success;
    } catch (_) {
      if (!current()) return;
      $('copy-fallback').hidden = false;
      $('copy-text').value = text;
      $('copy-text').focus();
      $('copy-text').select();
      $('copy-status').textContent = 'El contenido está seleccionado para copiarlo manualmente.';
    }
  }
  function action(label, handler, secondary = false) {
    const button = element('button', label, 'button' + (secondary ? ' secondary' : ''));
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }
  function externalLink(label, href, className = 'button secondary') {
    const link = element('a', label, className);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  function provenanceText(resource) {
    if (typeof resource.procedencia === 'string') return resource.procedencia;
    if (Array.isArray(resource.procedencia)) return resource.procedencia.filter(item => typeof item === 'string').join(' · ');
    return '';
  }
  function showHighlights() {
    const target = $('symbol-highlights');
    target.replaceChildren();
    for (const entry of entries.filter(item => item.kind === 'original' && item.resource.referencia?.correspondencias?.length)) {
      const button = element('button', undefined, 'symbol-highlight');
      button.type = 'button';
      const count = entry.resource.referencia.correspondencias.length;
      button.append(artwork(entry), element('span', entry.nombre), element('small', count + ' signos · abrir referencia'));
      button.addEventListener('click', () => openDetail(entry));
      target.append(button);
    }
  }
  function showReference(entry) {
    const target = $('detail-reference');
    target.replaceChildren();
    target.hidden = true;
    const reference = entry.resource.referencia;
    if (!reference) return;
    target.hidden = false;
    if (entry.correspondencia) {
      const mapping = entry.correspondencia;
      const description = mapping.etiqueta === mapping.espanol ? mapping.etiqueta : mapping.etiqueta + ' · ' + mapping.espanol;
      target.append(element('strong', description));
      if (mapping.grupo) target.append(element('p', mapping.grupo));
    }
    if (reference.descripcion) target.append(element('p', reference.descripcion));
    if (entry.kind !== 'original' || !reference.correspondencias?.length) return;
    const details = element('details');
    details.append(element('summary', 'Consultar las ' + reference.correspondencias.length + ' correspondencias'));
    const table = element('table'), caption = element('caption', 'Etiquetas de la lámina y lectura en español');
    const head = element('thead'), row = element('tr');
    for (const name of ['En la imagen', 'En español', 'Signo']) {
      const th = element('th', name); th.scope = 'col'; row.append(th);
    }
    head.append(row);
    const body = element('tbody');
    for (const mapping of reference.correspondencias) {
      const tr = element('tr');
      tr.append(element('td', mapping.etiqueta), element('td', mapping.espanol));
      const td = element('td');
      const view = entries.find(item => item.id === mapping.vista);
      if (view) {
        const link = element('a', 'Ver ' + mapping.etiqueta);
        link.href = '#' + encodeURIComponent(view.id);
        link.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); openDetail(view);
        });
        td.append(link);
      } else td.textContent = 'Lámina completa';
      tr.append(td); body.append(tr);
    }
    table.append(caption, head, body); details.append(table); target.append(details);
  }
  function openDetail(entry, updateHash = true) {
    copyVersion++;
    if (!dialog.open) previousFocus = document.activeElement;
    active = entry;
    const resource = entry.resource, url = imageURL(resource);
    $('detail-art').replaceChildren(artwork(entry, true));
    $('detail-kicker').textContent = entryCategory(entry) + ' · ' + (entry.kind === 'vista' ? 'Pieza de lámina' : resource.compuesto ? 'Lámina completa' : 'Original');
    $('detail-title').textContent = entry.nombre;
    $('detail-description').textContent = entry.descripcion || resource.descripcion || '';
    const dimensions = entry.kind === 'vista' ? entry.rect.slice(2) : resource.dimensiones;
    const format = String(resource.formato || '').replace(/^image\//, '').toUpperCase();
    $('detail-specs').textContent = [Array.isArray(dimensions) ? dimensions.join(' × ') + ' px' : '', format, resource.transparencia === true ? 'Fondo transparente' : 'Con fondo'].filter(Boolean).join(' · ');
    $('detail-tags').replaceChildren(...entryTags(entry).map(tag => element('span', tag, 'tag')));
    const parent = $('detail-parent');
    parent.replaceChildren();
    parent.hidden = true;
    if (/^exp-\d{3}$/.test(resource.recursoCompartido || '')) {
      parent.hidden = false;
      parent.append(externalLink('Leer su historia en los Cuadernos ↗', 'https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html#' + resource.recursoCompartido, ''));
    }
    if (entry.kind === 'vista') {
      parent.hidden = false;
      parent.append(element('span', 'Forma parte de '), externalLink(resource.nombre, url, ''), element('span', '. El botón HTML copia esta pieza con su propio encuadre.'));
    } else if (resource.compuesto) {
      const components = entries.filter(item => item.kind === 'vista' && item.resource.id === resource.id);
      if (components.length) {
        parent.hidden = false;
        parent.append(element('span', 'Esta lámina reúne ' + components.length + ' piezas disponibles individualmente en el catálogo. '));
        const piecesLink = element('a', 'Ver sus piezas');
        const piecesURL = new URL(location.href);
        piecesURL.search = '';
        piecesURL.hash = '';
        piecesURL.searchParams.set('q', resource.nombre);
        piecesURL.searchParams.set('tipo', 'vista');
        piecesLink.href = piecesURL.href;
        piecesLink.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          closeDetail();
          $('search').value = resource.nombre;
          $('category').value = '';
          $('kind').value = 'vista';
          filterEntries();
          $('collection').scrollIntoView({block: 'start'});
        });
        parent.append(piecesLink);
      }
    }
    const relatedResources = [];
    if (resource.varianteDe && originals.has(resource.varianteDe)) relatedResources.push(originals.get(resource.varianteDe));
    for (const candidate of originals.values()) if (candidate.varianteDe === resource.id) relatedResources.push(candidate);
    if (relatedResources.length) {
      parent.hidden = false;
      const group = element('div', undefined, 'detail-relations');
      group.append(element('span', relatedResources.length === 1 ? 'Diseño relacionado' : 'Diseños relacionados'));
      const links = element('ul');
      for (const variant of relatedResources) {
        const related = element('a', variant.nombre);
        related.href = '#' + encodeURIComponent(variant.id);
        related.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          const target = entries.find(item => item.kind === 'original' && item.id === variant.id);
          if (target) openDetail(target);
        });
        const item = element('li'); item.append(related); links.append(item);
      }
      group.append(links);
      parent.append(group);
    }
    showReference(entry);
    const provenance = provenanceText(resource);
    $('detail-provenance').textContent = provenance;
    $('detail-provenance').hidden = !provenance;
    $('detail-filedata').open = false;
    const fileMetadata = $('detail-file-metadata');
    fileMetadata.replaceChildren(element('dt', 'Referencia'), element('dd', entry.id));
    if (entry.kind === 'vista') fileMetadata.append(element('dt', 'Original'), element('dd', resource.id));
    const sourceNames = [...new Set((resource.fuentes || []).map(source => source?.archivo).filter(Boolean))];
    $('detail-sources').replaceChildren(...sourceNames.map(name => element('li', name)));
    $('detail-actions').replaceChildren();
    const actions = $('detail-actions');
    actions.append(action(entry.kind === 'vista' ? 'Copiar HTML de la pieza' : 'Copiar HTML', () => copyText(htmlFor(entry), 'HTML copiado.')));
    actions.append(action(entry.kind === 'vista' ? 'Copiar URL del original' : 'Copiar URL', () => copyText(url, 'Dirección de la imagen copiada.')));
    if (entry.kind === 'original') actions.append(action('Copiar BBCode', () => copyText('[img]' + url + '[/img]', 'BBCode copiado.'), true));
    actions.append(action('Copiar enlace a la ficha', () => copyText(permanentURL(entry), 'Enlace a la ficha copiado.'), true));
    actions.append(externalLink(entry.kind === 'vista' ? 'Abrir lámina completa ↗' : 'Abrir imagen original ↗', url));
    $('copy-status').textContent = '';
    $('copy-fallback').hidden = true;
    $('copy-text').value = '';
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
      document.body.classList.add('dialog-open');
    }
    dialog.scrollTop = 0;
    $('close-dialog').focus({preventScroll: true});
    if (updateHash) {
      const current = new URL(location.href);
      current.hash = entry.id;
      history.replaceState(null, '', current);
    }
  }
  function closeDetail(removeHash = true) {
    if (!dialog.open) return;
    if (removeHash) {
      const url = new URL(location.href);
      url.hash = '';
      history.replaceState(null, '', url);
    }
    if (typeof dialog.close === 'function') dialog.close(); else { dialog.removeAttribute('open'); afterClose(); }
  }
  function afterClose() {
    copyVersion++;
    document.body.classList.remove('dialog-open');
    active = null;
    if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus({preventScroll: true});
  }
  function followHash() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    if (!id) { closeDetail(false); return; }
    const entry = entries.find(item => item.id === id);
    if (entry) openDetail(entry, false); else closeDetail(false);
  }
  function showStats(totals) {
    const stats = $('collection-stats');
    stats.replaceChildren();
    for (const [key, label] of [['originales', 'originales'], ['vistasIndividuales', 'piezas de láminas'], ['archivosRecibidos', 'imágenes recibidas']]) {
      const value = totals[key];
      if (!Number.isFinite(value)) continue;
      const group = element('div', undefined, 'stat');
      group.append(element('dt', label), element('dd', value));
      stats.append(group);
    }
  }
  async function load() {
    const response = await fetch('./catalogo.json', {cache: 'no-cache'});
    if (!response.ok) throw Error('HTTP ' + response.status);
    const catalog = await response.json();
    if (catalog.schema !== 'aeternalis-decoracion-v1' || !Array.isArray(catalog.recursos) || !Array.isArray(catalog.vistas)) throw Error('Formato del catálogo no reconocido.');
    originals = new Map(catalog.recursos.map(resource => [resource.id, resource]));
    entries = catalog.recursos.map(resource => ({...resource, kind: 'original', resource}));
    for (const view of catalog.vistas) {
      const resource = originals.get(view.recurso);
      if (!resource) throw Error('Una pieza no tiene una lámina de origen.');
      entries.push({...view, categoria: view.categoria || resource.categoria, kind: 'vista', resource});
    }
    for (const entry of entries) entry.searchText = normalize([entry.id, entry.resource.id, entry.nombre, entry.descripcion, entry.categoria, entryCategory(entry), entry.resource.nombre, entry.correspondencia?.etiqueta, entry.correspondencia?.espanol, entry.correspondencia?.grupo, ...entryTags(entry), ...(entry.resource.fuentes || []).map(source => source?.archivo)].filter(Boolean).join(' '));
    showStats(catalog.totales || {});
    showHighlights();
    const params = new URLSearchParams(location.search);
    $('search').value = params.get('q') || '';
    if (Object.hasOwn(names, params.get('categoria'))) $('category').value = params.get('categoria');
    if (['original', 'vista'].includes(params.get('tipo'))) $('kind').value = params.get('tipo');
    filterEntries(false);
    $('gallery').setAttribute('aria-busy', 'false');
    followHash();
  }

  $('filters').addEventListener('submit', event => event.preventDefault());
  $('filters').addEventListener('reset', event => { event.preventDefault(); resetFilters(); });
  $('search').addEventListener('input', () => filterEntries());
  $('category').addEventListener('change', () => filterEntries());
  $('kind').addEventListener('change', () => filterEntries());
  $('empty-reset').addEventListener('click', resetFilters);
  $('show-more').addEventListener('click', renderMore);
  $('close-dialog').addEventListener('click', () => closeDetail());
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeDetail(); });
  dialog.addEventListener('close', afterClose);
  dialog.addEventListener('click', event => { if (event.target === dialog) closeDetail(); });
  window.addEventListener('hashchange', followHash);
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'Escape') { event.preventDefault(); closeDetail(); }
    if (event.key === 'Tab' && typeof dialog.showModal !== 'function') {
      const controls = [...dialog.querySelectorAll('button,a[href],textarea,summary')].filter(node => !node.closest('[hidden]') && !node.disabled);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  });
  load().catch(error => {
    $('gallery').setAttribute('aria-busy', 'false');
    $('result-count').textContent = 'La colección no está disponible en este momento.';
    $('load-error').hidden = false;
    $('load-error').textContent = 'No se pudo cargar el catálogo. Recarga esta página para volver a intentarlo. ' + error.message;
  });
})();
