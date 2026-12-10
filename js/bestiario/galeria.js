/* Galería de los tomos canónicos. No mantiene un segundo inventario de criaturas. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const habitatNames = {terrestres: 'Terrestre', aereas: 'Aéreo', acuaticas: 'Acuático'};
  const pageSize = 24;
  const form = byId('filters');
  const grid = byId('gallery');
  const dialog = byId('creature-dialog');
  let manifest, collection = [], matches = [], shown = 0, selected = -1, loading = false;
  let previousFocus = null;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  async function getJSON(path) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(path, {cache: 'no-cache', signal: controller.signal});
        if (response.ok) return await response.json();
        const error = Error(path + ' · HTTP ' + response.status);
        error.retryable = response.status >= 500 || response.status === 408;
        throw error;
      } catch (error) {
        if (error.retryable === false || error.name === 'SyntaxError' || attempt === 2) throw error;
      } finally {
        clearTimeout(timeout);
      }
      await new Promise(resolve => setTimeout(resolve, 450 * (attempt + 1)));
    }
  }
  function imageSource(creature) {
    return creature.image || 'https://i.imgur.com/' + encodeURIComponent(creature.imgurId) + 'h.png';
  }
  function panelRegion(value) {
    if (value === undefined) return null;
    if (value === null || typeof value !== 'object') return false;
    const region = Object.fromEntries(['x', 'y', 'width', 'height', 'sourceWidth', 'sourceHeight'].map(key => [key, value[key]]));
    if (!Object.values(region).every(number => typeof number === 'number' && Number.isFinite(number))) return false;
    if (region.x < 0 || region.y < 0 || region.width <= 0 || region.height <= 0 || region.sourceWidth <= 0 || region.sourceHeight <= 0 || region.x + region.width > region.sourceWidth || region.y + region.height > region.sourceHeight) return false;
    return region;
  }
  function configurePanel(img, selection) {
    let frame = img.parentElement;
    if (!frame.classList.contains('artwork-window')) {
      frame = element('span', undefined, 'artwork-window');
      img.before(frame); frame.append(img);
    }
    frame.className = 'artwork-window';
    frame.removeAttribute('style');
    frame.querySelector('.artwork-error')?.remove();
    img.hidden = false;
    const region = panelRegion(selection);
    if (region === false) {
      img.hidden = true; img.onerror = null; img.removeAttribute('src');
      frame.classList.add('is-invalid');
      frame.append(element('span', 'El encuadre de esta lámina no está disponible.', 'artwork-error'));
      return false;
    }
    if (region) {
      frame.classList.add('is-crop');
      for (const [key, value] of Object.entries({ratio: region.width / region.height, width: 100 * region.sourceWidth / region.width + '%', height: 100 * region.sourceHeight / region.height + '%', left: -100 * region.x / region.width + '%', top: -100 * region.y / region.height + '%'})) {
        frame.style.setProperty('--art-panel-' + key, String(value));
      }
    }
    return true;
  }
  function configureImage(img, creature) {
    if (!configurePanel(img, creature.imageRegion)) return;
    let attempt = 0;
    const formats = ['png', 'jpg', 'jpeg', 'webp'];
    img.alt = 'Ilustración de ' + creature.name;
    img.onerror = () => {
      if (!creature.image && ++attempt < formats.length) {
        img.src = 'https://i.imgur.com/' + encodeURIComponent(creature.imgurId) + 'h.' + formats[attempt];
      } else {
        img.alt = 'Lámina de ' + creature.name + ' no disponible';
        const card = img.closest('.card-art');
        if (card && !card.querySelector('.image-error')) {
          card.append(element('span', 'La ficha sigue disponible', 'image-error'));
        }
      }
    };
    img.src = imageSource(creature);
  }
  function additionalIllustrations(creature) {
    const entries = (Array.isArray(creature.illustrations) ? creature.illustrations : []).filter(item => item && typeof item.image === 'string' && item.image);
    if (!entries.length) return null;
    const section = element('section', undefined, 'detail-illustrations');
    section.append(element('h3', 'Láminas complementarias'));
    const plates = element('div', undefined, 'detail-illustration-grid');
    for (const item of entries) {
      const figure = element('figure');
      const image = element('img'); image.loading = 'lazy'; image.decoding = 'async'; figure.append(image);
      configureImage(image, {name: creature.name, image: item.image, imageRegion: item.region});
      const caption = element('figcaption');
      if (item.caption) caption.append(element('span', item.caption));
      if (item.credit) caption.append(element('span', item.credit, 'image-credit'));
      const original = element('a', 'Ver lámina completa'); original.href = item.image; original.target = '_blank'; original.rel = 'noopener noreferrer'; caption.append(original);
      figure.append(caption); plates.append(figure);
    }
    section.append(plates); return section;
  }
  function updateURL() {
    const url = new URL(location.href);
    for (const key of ['q', 'region', 'habitat']) {
      const value = key === 'q' ? byId('search').value.trim() : byId(key).value;
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }
  function appendCards() {
    const end = Math.min(shown + pageSize, matches.length);
    const fragment = document.createDocumentFragment();
    for (let i = shown; i < end; i++) {
      const creature = matches[i];
      const card = element('button', undefined, 'creature-card');
      card.type = 'button';
      card.dataset.region = creature.region;
      card.dataset.creatureId = creature.id;
      card.setAttribute('aria-label', 'Abrir ficha: ' + creature.name);
      const art = element('span', undefined, 'card-art');
      const img = document.createElement('img');
      img.width = 768; img.height = 1152;
      img.loading = 'lazy'; img.decoding = 'async';
      art.append(img);
      configureImage(img, creature);
      const copy = element('span', undefined, 'card-copy');
      copy.append(element('span', manifest.regions[creature.region].name, 'card-region'));
      copy.append(element('strong', creature.name, 'card-name'));
      const meta = element('span', undefined, 'card-meta');
      meta.append(element('span', habitatNames[creature.habitatClass]));
      meta.append(element('span', 'LÁMINA ' + String(creature.number).padStart(2, '0')));
      copy.append(meta);
      card.append(art, copy);
      card.addEventListener('click', () => openCreature(i, card));
      fragment.append(card);
    }
    grid.append(fragment);
    shown = end;
    byId('load-more').hidden = shown >= matches.length;
    byId('page-count').textContent = matches.length ? shown + ' de ' + matches.length + ' criaturas' : '';
  }
  function filter() {
    const query = normalize(byId('search').value.trim());
    const region = byId('region').value;
    const habitat = byId('habitat').value;
    matches = collection.filter(c => (!region || c.region === region) && (!habitat || c.habitatClass === habitat) && (!query || c.searchText.includes(query)));
    grid.replaceChildren();
    shown = 0;
    byId('empty').hidden = matches.length !== 0;
    byId('result-count').textContent = matches.length + (matches.length === 1 ? ' criatura encontrada' : ' criaturas encontradas');
    appendCards();
    updateURL();
  }
  function resetFilters() {
    byId('search').value = ''; byId('region').value = ''; byId('habitat').value = '';
    filter();
    byId('search').focus();
  }
  function openCreature(index, trigger) {
    if (!matches[index]) return;
    const alreadyOpen = dialog.open;
    selected = index;
    const creature = matches[index];
    if (trigger) previousFocus = trigger;
    byId('detail-region').textContent = manifest.regions[creature.region].name;
    byId('detail-kicker').textContent = 'Tomo ' + ['I', 'II', 'III'][creature.volume - 1] + ' · Lámina ' + String(creature.number).padStart(2, '0') + ' · ' + habitatNames[creature.habitatClass];
    byId('detail-title').textContent = creature.name;
    byId('detail-subtitle').textContent = creature.subtitle || '';
    configureImage(byId('detail-image'), creature);
    byId('full-image').href = creature.image || 'https://imgur.com/' + encodeURIComponent(creature.imgurId);
    byId('full-image').textContent = 'Ver lámina completa';
    let credit = byId('detail-image-credit');
    if (!credit) {
      credit = element('span', undefined, 'image-credit'); credit.id = 'detail-image-credit';
      byId('full-image').before(credit);
    }
    credit.textContent = creature.imageCredit || ''; credit.hidden = !creature.imageCredit;
    byId('detail-facts').replaceChildren();
    for (const [label, value] of creature.facts || []) {
      byId('detail-facts').append(element('dt', label), element('dd', value));
    }
    byId('detail-story').replaceChildren();
    for (const block of creature.blocks || []) {
      byId('detail-story').append(element(block.type === 'h' ? 'h3' : 'p', block.text));
    }
    const extraArt = additionalIllustrations(creature);
    if (extraArt) byId('detail-story').append(extraArt);
    byId('detail-note').textContent = creature.explorerNote || '';
    byId('detail-note').hidden = !creature.explorerNote;
    byId('detail-prev').disabled = index === 0;
    byId('detail-next').disabled = index === matches.length - 1;
    byId('detail-position').textContent = (index + 1) + ' de ' + matches.length + ' resultados';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (alreadyOpen) byId('detail-title').focus({preventScroll: true});
  }
  async function start() {
    if (loading) return;
    loading = true;
    byId('load-error').hidden = true;
    grid.setAttribute('aria-busy', 'true');
    byId('result-count').textContent = 'Abriendo los cuadernos…';
    try {
      manifest = await getJSON('data/bestiario/manifest.json');
      if (manifest.schema !== 'aeternalis-bestiario-v3' || !Array.isArray(manifest.volumes)) throw Error('Índice incompatible');
      const books = await Promise.all(manifest.volumes.map(meta => getJSON(meta.path)));
      const ids = new Set();
      collection = books.flatMap((book, i) => {
        const meta = manifest.volumes[i];
        if (book.region !== meta.region || book.volume !== meta.volume || book.creatures.length !== meta.creatures) throw Error('Tomo incompleto');
        return book.creatures.map(creature => {
          if (!creature.id || ids.has(creature.id)) throw Error('Identificador de especie repetido');
          ids.add(creature.id);
          return {...creature, region: meta.region, volume: meta.volume, searchText: normalize([creature.name, creature.subtitle, manifest.regions[meta.region].name, ...(creature.facts || []).map(pair => pair.join(' '))].join(' '))};
        });
      });
      if (collection.length !== manifest.totalCreatures) throw Error('Recuento incompleto');
      const regionSelect = byId('region');
      regionSelect.replaceChildren(new Option('Todas las regiones', ''));
      for (const [id, region] of Object.entries(manifest.regions)) {
        regionSelect.add(new Option(region.name + ' · ' + region.creatures, id));
      }
      byId('total-creatures').textContent = collection.length;
      byId('total-regions').textContent = Object.keys(manifest.regions).length;
      byId('total-volumes').textContent = manifest.totalVolumes;
      const params = new URLSearchParams(location.search);
      if (manifest.regions[params.get('region')]) regionSelect.value = params.get('region');
      if (habitatNames[params.get('habitat')]) byId('habitat').value = params.get('habitat');
      byId('search').value = params.get('q') || '';
      form.querySelectorAll('input,select,button').forEach(control => control.disabled = false);
      filter();
    } catch (error) {
      collection = []; matches = []; grid.replaceChildren();
      byId('load-error').hidden = false;
      byId('load-more').hidden = true;
      byId('result-count').textContent = 'Colección no disponible';
      console.error('[Aeternalis/galería]', error);
    } finally {
      loading = false;
      grid.setAttribute('aria-busy', 'false');
    }
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {event.preventDefault(); resetFilters();});
  byId('search').addEventListener('input', filter);
  byId('region').addEventListener('change', filter);
  byId('habitat').addEventListener('change', filter);
  byId('clear-empty').addEventListener('click', resetFilters);
  byId('retry').addEventListener('click', start);
  byId('load-more').addEventListener('click', () => {
    const firstNewIndex = shown;
    appendCards();
    grid.children[firstNewIndex]?.focus({preventScroll: true});
  });
  byId('close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => previousFocus?.focus({preventScroll: true}));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  byId('detail-prev').addEventListener('click', () => openCreature(selected - 1));
  byId('detail-next').addEventListener('click', () => openCreature(selected + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {event.preventDefault(); openCreature(selected - 1);}
    if (event.key === 'ArrowRight') {event.preventDefault(); openCreature(selected + 1);}
  });
  start();
})();
