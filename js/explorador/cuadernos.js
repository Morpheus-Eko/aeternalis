/* Cuadernos del explorador · Aeternalis. Colección ilustrada y fichas para rol. */
(() => {
  'use strict';
  if (window.AeternalisCuadernos) { window.AeternalisCuadernos.init(); return; }
  const base = new URL('../../', document.currentScript.src);
  const canonical = 'https://morpheus-eko.github.io/aeternalis/';
  const families = {
    fauna: {name: 'Criaturas', label: 'Bestiario de campo', number: 'I'},
    flora: {name: 'Herbario', label: 'Plantas y hongos', number: 'II'},
    objetos: {name: 'Gabinete', label: 'Objetos e instrumentos', number: 'III'},
    lugares: {name: 'Paisajes', label: 'Lugares y refugios', number: 'IV'}
  };
  const normalize = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const esc = v => String(v || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const node = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  let root, catalog, resources = [], filtered = [], shown = 0, active = null, currentView = null, lastFocus = null, loading = false, pendingMount = null, copyVersion = 0;
  const displayOrder = new Map();
  const pageSize = 24;
  const el = id => root.querySelector('[data-aex="' + id + '"]');
  const assetURL = entry => new URL(entry.ruta, base).href;
  const publicAsset = entry => new URL(entry.ruta, canonical).href;
  const viewSlug = view => view && typeof view.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(view.id) ? view.id : '';
  const entryHash = (entry, view = null) => '#' + entry.id + (viewSlug(view) ? '/' + viewSlug(view) : '');
  const pageURL = (entry, view = null) => new URL('cuadernos-explorador.html' + entryHash(entry, view), canonical).href;
  const editorialFields = ['nombre','tipo','contexto','descripcionVisual','ambientacion','usoNarrativo'];

  function contentFor(entry, view = null) {
    if(!view)return entry;
    return {...entry,...Object.fromEntries(editorialFields.map(key=>[key,
      typeof view[key] === 'string' && view[key].trim() ? view[key] : entry[key]
    ]))};
  }
  function searchText(entry) {
    const texts = [...editorialFields.map(key=>entry[key]),...(entry.motivos||[]),...(entry.paleta||[])];
    for(const view of entry.vistas||[])texts.push(...editorialFields.map(key=>view[key]),...(view.etiquetas||[]));
    return normalize(texts.join(' '));
  }
  function writeHash(entry, view) {
    const url=new URL(location.href);url.hash=entryHash(entry,view);history.replaceState(null,'',url);
  }
  function targetFor(hash) {
    const match=/^#(exp-\d+)(?:\/([a-z0-9]+(?:-[a-z0-9]+)*))?$/.exec(hash);
    if(!match)return null;
    const entry=resources.find(r=>r.id===match[1]);
    if(!entry)return null;
    const view=match[2]?(entry.vistas||[]).find(v=>viewSlug(v)===match[2]&&validRect(v.rect,entry.dimensiones)):null;
    return {entry,view:view||null,missingView:!!match[2]&&!view};
  }

  function validRect(rect, dim) {
    return Array.isArray(rect) && rect.length === 4 && Array.isArray(dim) && dim.length === 2 &&
      [...rect, ...dim].every(Number.isFinite) && rect[0] >= 0 && rect[1] >= 0 && rect[2] > 0 && rect[3] > 0 &&
      dim[0] > 0 && dim[1] > 0 && rect[0] + rect[2] <= dim[0] && rect[1] + rect[3] <= dim[1];
  }
  function cropStyle(rect, dim) {
    const [x,y,w,h] = rect;
    return '--aex-ratio:' + w/h + ';--aex-width:' + 100*dim[0]/w + '%;--aex-height:' + 100*dim[1]/h + '%;--aex-left:' + -100*x/w + '%;--aex-top:' + -100*y/h + '%';
  }
  function image(entry, eager = false, view = null) {
    const frame = node('span', undefined, 'aex-art');
    const img = node('img');
    img.alt = view?.nombre || entry.nombre; img.src = assetURL(entry);
    img.loading = eager ? 'eager' : 'lazy'; img.decoding = 'async';
    img.width = entry.dimensiones[0]; img.height = entry.dimensiones[1];
    if (view && validRect(view.rect, entry.dimensiones)) {
      frame.classList.add('aex-art--view'); frame.style.cssText = cropStyle(view.rect, entry.dimensiones);
    }
    img.addEventListener('error', () => {
      frame.className = 'aex-art aex-art--error'; frame.removeAttribute('style');
      frame.replaceChildren(node('span', 'La imagen no está disponible. Abre la ficha para consultar su original.'));
    }, {once:true});
    frame.append(img); return frame;
  }
  function link(label, path, cls = '') {
    const a = node('a', label, cls); a.href = new URL(path, base).href; return a;
  }
  function button(label, fn, cls = 'aex-button') {
    const b = node('button', label, cls); b.type = 'button'; b.addEventListener('click', fn); return b;
  }
  function shell() {
    root.className = 'aex';
    root.innerHTML = `
      <header class="aex-masthead"><a class="aex-brand" data-aex="brand"><span aria-hidden="true">✧</span> AETERNALIS<small>Archivos del mundo</small></a><nav data-aex="navigation" aria-label="Otros archivos"></nav></header>
      <section class="aex-hero" aria-labelledby="aex-title"><div class="aex-hero-copy"><p class="aex-eyebrow">Memoria de los caminos</p><h1 id="aex-title">Cuadernos del<br><em>explorador.</em></h1><p class="aex-intro">Criaturas que acechan entre la niebla. Flores que no crecen en los jardines. Objetos que aún guardan una historia.</p><p class="aex-hero-note">Abre una lámina, sigue sus rastros y encuentra el comienzo de una nueva aventura.</p><a class="aex-hero-cta" href="#aex-collection">Recorrer la colección <span aria-hidden="true">↓</span></a><div class="aex-stats" data-aex="stats" aria-label="Contenido del archivo"></div></div><div class="aex-hero-art" data-aex="hero-art" aria-hidden="true"></div></section>
      <section class="aex-collection" id="aex-collection" tabindex="-1" aria-labelledby="aex-collection-title"><div class="aex-section-heading"><div><p class="aex-eyebrow">El archivo ilustrado</p><h2 id="aex-collection-title">Cada hallazgo, una historia.</h2></div><p>Elige un cuaderno para comenzar.</p></div>
      <div class="aex-families" data-aex="families" role="group" aria-label="Elegir cuaderno"></div>
      <form class="aex-filters" data-aex="filters" role="search"><label>Buscar en los cuadernos<input data-aex="search" type="search" placeholder="Nombre, forma, color o paisaje…" autocomplete="off" disabled></label><label>Ordenar por<select data-aex="sort" disabled><option value="archivo">Selección del explorador</option><option value="nombre">Nombre de la ficha</option></select></label><button type="reset" class="aex-clear" disabled>Limpiar filtros</button></form>
      <div class="aex-results-heading"><p data-aex="count" role="status" aria-live="polite">Reuniendo las láminas…</p><span>Ilustraciones · historias · encuentros</span></div><div class="aex-grid" data-aex="grid" aria-busy="true"></div>
      <div class="aex-empty" data-aex="empty" hidden><h3>No encontramos ese rastro.</h3><p>Prueba otro nombre o vuelve a abrir todos los cuadernos.</p><button type="button" data-aex="clear-empty" class="aex-button">Ver toda la colección</button></div>
      <div class="aex-empty" data-aex="error" hidden role="alert"><h3>No se pudieron abrir los cuadernos.</h3><p>La colección no está disponible en este momento.</p><button type="button" data-aex="retry" class="aex-button">Volver a intentarlo</button></div>
      <div class="aex-more"><button type="button" data-aex="more" class="aex-button" hidden>Descubrir más láminas</button></div></section>
      <footer class="aex-footer"><span>AETERNALIS <small>Un mundo que se escribe al recorrerlo.</small></span><nav data-aex="footer-links" aria-label="Colecciones relacionadas"></nav></footer>
      <dialog class="aex-dialog" data-aex="dialog" aria-labelledby="aex-detail-title"><div class="aex-dialog-bar"><span class="aex-eyebrow" data-aex="detail-family"></span><button type="button" class="aex-close" data-aex="close" aria-label="Cerrar ficha">Cerrar <span aria-hidden="true">×</span></button></div><div class="aex-detail-layout"><figure class="aex-detail-figure"><div data-aex="detail-art"></div><div class="aex-view-switch" data-aex="views" role="group" aria-label="Vistas de la lámina"></div><figcaption><a data-aex="original" target="_blank" rel="noopener noreferrer">Abrir ilustración completa ↗</a><span data-aex="credit"></span></figcaption></figure><article class="aex-detail-copy"><p class="aex-eyebrow" data-aex="detail-type"></p><h2 id="aex-detail-title" tabindex="-1"></h2><p class="aex-context" data-aex="context"></p><div class="aex-detail-text" data-aex="story"></div><div class="aex-tags" data-aex="tags"></div><div data-aex="variants" class="aex-variants"></div><details class="aex-reuse" data-aex="reuse"><summary>Llevar esta ficha a una publicación</summary><p>Incluye la ilustración y sus notas en una escena, un encuentro o tu cuaderno de personaje.</p><div class="aex-copy-actions" data-aex="copy-actions"></div><p data-aex="copy-status" role="status" aria-live="polite"></p><label class="aex-copy-fallback" data-aex="copy-fallback" hidden>Contenido listo para copiar<textarea data-aex="copy-text" rows="6" readonly spellcheck="false"></textarea></label></details><details class="aex-source"><summary>Ilustración y procedencia</summary><p data-aex="source-info"></p><ul data-aex="source-files"></ul></details></article></div><nav class="aex-detail-nav" aria-label="Recorrer fichas"><button type="button" data-aex="prev">← Anterior</button><span data-aex="position"></span><button type="button" data-aex="next">Siguiente →</button></nav></dialog>`;
    el('brand').href = new URL('biblioteca/',base).href;
    el('navigation').append(link('Bestiario','bestiario-preview.html'),link('Archivo heráldico','assets/heraldica/'),link('Biblioteca','biblioteca/'));
    el('footer-links').append(link('Herbario de campo','cuadernos-explorador.html?familia=flora'),link('Registro de Armas','folio-registro-preview.html'),link('Todos los recursos','assets/'));
    el('filters').addEventListener('submit', e => e.preventDefault());
    el('filters').addEventListener('reset', e => {e.preventDefault(); reset();});
    el('search').addEventListener('input', () => filter());
    el('sort').addEventListener('change', () => filter());
    el('clear-empty').addEventListener('click', reset);
    el('more').addEventListener('click', renderMore);
    el('retry').addEventListener('click', load);
    el('close').addEventListener('click', close);
    el('prev').addEventListener('click', () => step(-1));
    el('next').addEventListener('click', () => step(1));
    el('dialog').addEventListener('cancel', e => {e.preventDefault(); close();});
    el('dialog').addEventListener('click', e => {if(e.target === el('dialog'))close();});
    el('dialog').addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input,textarea,select,summary')) return;
      if (e.key === 'ArrowRight') {e.preventDefault();step(1);}
      if (e.key === 'ArrowLeft') {e.preventDefault();step(-1);}
    });
    window.addEventListener('hashchange', followHash);
    window.addEventListener('popstate', () => {if(catalog){readFilters();filter(false);followHash();}});
  }
  let selectedFamily = '';
  function readFilters() {
    const p = new URLSearchParams(location.search);
    selectedFamily = families[p.get('familia')] ? p.get('familia') : '';
    el('search').value = p.get('q') || '';
    el('sort').value = p.get('orden') === 'nombre' ? 'nombre' : 'archivo';
  }
  function familyButtons() {
    const controls = [button('Todos los cuadernos',()=>{selectedFamily='';filter();},'aex-family aex-family--all')];
    controls[0].dataset.family='';
    for (const [key,f] of Object.entries(families)) {
      const b=button('',()=>{selectedFamily=key;filter();},'aex-family'); b.dataset.family=key;
      b.append(node('span',f.number,'aex-family-number'),node('strong',f.name),node('small',f.label),node('span',String(catalog.totalesPorFamilia[key]||0),'aex-family-count'));
      controls.push(b);
    }
    el('families').replaceChildren(...controls);
  }
  function updateURL() {
    const url = new URL(location.href);
    for (const [key,value] of [['familia',selectedFamily],['q',el('search').value.trim()],['orden',el('sort').value==='nombre'?'nombre':'']]) {
      if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
    }
    history.replaceState(null,'',url);
  }
  function filter(update = true) {
    if(!catalog)return;
    const words=normalize(el('search').value).trim().split(/\s+/).filter(Boolean);
    filtered=resources.filter(r=>(!selectedFamily||r.familia===selectedFamily)&&words.every(w=>r.searchText.includes(w)));
    if(el('sort').value==='nombre')filtered.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
    else filtered.sort((a,b)=>displayOrder.get(a.id)-displayOrder.get(b.id));
    shown=0;el('grid').replaceChildren();renderMore();
    el('families').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===selectedFamily)));
    root.dataset.family=selectedFamily;
    if(update)updateURL();
  }
  function reset() {selectedFamily='';el('search').value='';el('sort').value='archivo';filter();}
  function card(entry) {
    const article=node('article',undefined,'aex-card');article.dataset.family=entry.familia;
    const b=button('',()=>open(entry),'aex-card-open');b.setAttribute('aria-label','Abrir '+entry.nombre);
    const media=node('span',undefined,'aex-card-media');media.append(image(entry));
    const info=node('span',undefined,'aex-card-info');
    info.append(node('span',families[entry.familia].label,'aex-card-kicker'),node('strong',entry.nombre,'aex-card-name'),node('span',entry.tipo,'aex-card-type'),node('span','Leer la ficha ↗','aex-card-read'));
    b.append(media,info);article.append(b);return article;
  }
  function renderMore() {
    const fragment=document.createDocumentFragment();
    const next=filtered.slice(shown,shown+pageSize);for(const entry of next)fragment.append(card(entry));
    el('grid').append(fragment);shown+=next.length;
    el('count').textContent=filtered.length+' fichas'+(shown<filtered.length?' · '+shown+' visibles':'');
    el('empty').hidden=filtered.length!==0;el('more').hidden=shown>=filtered.length;
  }
  function setView(view, updateHash = true) {
    copyVersion++;
    currentView=view&&(active.vistas||[]).includes(view)&&validRect(view.rect,active.dimensiones)?view:null;
    const content=contentFor(active,currentView);
    el('detail-art').replaceChildren(image(active,true,currentView));
    el('detail-type').textContent=content.tipo;
    root.querySelector('#aex-detail-title').textContent=content.nombre;
    el('context').textContent=content.contexto;
    el('story').replaceChildren();
    for(const [heading,text] of [['Observación',content.descripcionVisual],['Notas del cuaderno',content.ambientacion],['Un hilo para la aventura',content.usoNarrativo]]) {
      const section=node('section');section.append(node('h3',heading),node('p',text));el('story').append(section);
    }
    const tags=currentView&&Array.isArray(currentView.etiquetas)?currentView.etiquetas:[...(active.motivos||[]),...(active.paleta||[])];
    el('tags').replaceChildren(...[...new Set(tags)].map(t=>node('span',t)));
    el('views').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===(currentView?String(active.vistas.indexOf(currentView)):''))));
    el('copy-status').textContent='';el('copy-fallback').hidden=true;
    if(updateHash)writeHash(active,currentView);
  }
  function open(entry, updateHash=true, view=null) {
    if(!el('dialog').open)lastFocus=document.activeElement;
    active=entry;currentView=null;
    el('dialog').dataset.family=entry.familia;
    el('detail-family').textContent=families[entry.familia].label;
    el('original').href=assetURL(entry);el('credit').textContent=entry.procedenciaVisible||'';
    el('credit').hidden=!entry.procedenciaVisible;
    el('source-info').textContent=entry.dimensiones.join(' × ')+' px · '+entry.formato.split('/')[1].toUpperCase()+' · '+(entry.peso_bytes/1024).toLocaleString('es',{maximumFractionDigits:1})+' KB. '+(entry.procedenciaVisible?'Inscripciones o atribuciones visibles: '+entry.procedenciaVisible:'Ilustración aportada para esta colección.')+' Las notas de ambientación acompañan a la imagen original.';
    el('source-files').replaceChildren(...entry.fuentes.map(s=>node('li',s.archivo)));
    el('variants').replaceChildren();
    const related=resources.filter(r=>r.id===entry.varianteDe || r.varianteDe===entry.id || (entry.varianteDe&&r.varianteDe===entry.varianteDe&&r.id!==entry.id));
    if(related.length){el('variants').append(node('span','Otras láminas del mismo motivo'));for(const r of related)el('variants').append(button(r.nombre,()=>open(r),'aex-text-button'));}
    const full=button('Lámina completa',()=>setView(null),'aex-view-button');full.dataset.view='';
    const views=[full];for(const [i,v] of (entry.vistas||[]).entries()){if(!validRect(v.rect,entry.dimensiones))continue;const b=button(v.nombre,()=>setView(v),'aex-view-button');b.dataset.view=String(i);views.push(b);}
    el('views').replaceChildren(...views);el('views').hidden=views.length<2;setView(view,updateHash);
    el('reuse').open=false;el('copy-status').textContent='';el('copy-fallback').hidden=true;
    el('copy-actions').replaceChildren(
      button('Copiar ficha HTML',()=>copy(htmlFor(entry),'Ficha HTML copiada.')),
      button('Copiar ficha BBCode',()=>copy(bbcodeFor(entry),'Ficha BBCode copiada con la lámina completa.')),
      button('Copiar enlace',()=>copy(pageURL(entry,currentView),'Enlace permanente copiado.')),
      button('Copiar URL de imagen',()=>copy(publicAsset(entry),'URL de la ilustración completa copiada.'))
    );
    if(entry.familia==='objetos')el('copy-actions').append(button('Copiar datos del objeto',()=>copy(itemFor(entry),'Datos del objeto copiados para el Registro de Armas.')));
    const idx=filtered.indexOf(entry);el('position').textContent=idx<0?'Ficha del archivo':(idx+1)+' / '+filtered.length;
    el('prev').disabled=idx<=0;el('next').disabled=idx<0||idx===filtered.length-1;
    if(!el('dialog').open)el('dialog').showModal();
    el('dialog').scrollTop=0;root.querySelector('#aex-detail-title').focus({preventScroll:true});
  }
  function close(clearHash = true) {
    if(!el('dialog').open)return;el('dialog').close();active=null;currentView=null;
    copyVersion++;
    const u=new URL(location.href);if(clearHash&&/^#exp-\d+(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(u.hash)){u.hash='';history.replaceState(null,'',u);}
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  }
  function step(offset){const i=filtered.indexOf(active);if(i>=0&&filtered[i+offset])open(filtered[i+offset]);}
  function followHash(){if(!catalog)return;const target=targetFor(location.hash);if(target)open(target.entry,target.missingView,target.view);else if(el('dialog').open)close(false);}
  function htmlImage(entry) {
    const src=esc(publicAsset(entry)),alt=esc(currentView?.nombre||entry.nombre);
    if(!currentView||!validRect(currentView.rect,entry.dimensiones))return '<img src="'+src+'" alt="'+alt+'" loading="lazy">';
    const [x,y,w,h]=currentView.rect,[sw,sh]=entry.dimensiones;
    return '<span style="position:relative;display:block;overflow:hidden;aspect-ratio:'+w+'/'+h+'"><img src="'+src+'" alt="'+alt+'" style="position:absolute;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%;width:'+(100*sw/w)+'%;height:'+(100*sh/h)+'%;max-width:none;max-height:none;object-fit:fill;"></span>';
  }
  function htmlFor(entry) {
    const content=contentFor(entry,currentView);
    return '<article class="aex-ficha" data-family="'+esc(entry.familia)+'"><figure>'+htmlImage(entry)+(entry.procedenciaVisible?'<figcaption>'+esc(entry.procedenciaVisible)+'</figcaption>':'')+'</figure><div class="aex-ficha-copy"><p class="aex-ficha-kicker">'+esc(families[entry.familia].label)+' · '+esc(content.tipo)+'</p><h2>'+esc(content.nombre)+'</h2><p><em>'+esc(content.contexto)+'</em></p><p>'+esc(content.descripcionVisual)+'</p><h3>Notas del cuaderno</h3><p>'+esc(content.ambientacion)+'</p><h3>Un hilo para la aventura</h3><p>'+esc(content.usoNarrativo)+'</p><a href="'+esc(pageURL(entry,currentView))+'" target="_blank" rel="noopener noreferrer">Abrir ficha ilustrada</a></div></article>';
  }
  function bbcodeFor(entry){const content=contentFor(entry,currentView);return '[b]'+content.nombre+'[/b]\n[i]'+families[entry.familia].label+' · '+content.tipo+'[/i]\n\n[img]'+publicAsset(entry)+'[/img]\n'+(entry.procedenciaVisible?'[i]'+entry.procedenciaVisible+'[/i]\n':'')+'\n'+content.contexto+'\n\n'+content.descripcionVisual+'\n\n[b]Notas del cuaderno[/b]\n'+content.ambientacion+'\n\n[b]Un hilo para la aventura[/b]\n'+content.usoNarrativo+'\n\n[url='+pageURL(entry,currentView)+']Abrir ficha ilustrada[/url]';}
  function itemFor(entry){
    const content=contentFor(entry,currentView),type=normalize(content.tipo+' '+content.nombre);
    const category=/libro|mapa|carta|codice|pergamino/.test(type)?'documentos':/frasco|pocion|brebaje|baculo|baston|orbe|varita/.test(type)?'arcanos':/amuleto|anillo|relicario/.test(type)?'reliquias':'otros';
    return JSON.stringify({id:entryHash(entry,currentView).slice(1),nombre:content.nombre,descripcion:(content.ambientacion+' '+content.usoNarrativo).slice(0,700),imagen:publicAsset(entry),categoria:category,cantidad:1},null,2);
  }
  async function copy(text,message) {
    const operation=++copyVersion,source=active?.id;
    const current=()=>operation===copyVersion&&source===active?.id&&el('dialog').open;
    el('copy-fallback').hidden=true;
    try {if(!navigator.clipboard?.writeText)throw Error('unavailable');await navigator.clipboard.writeText(text);if(current())el('copy-status').textContent=message;}
    catch(_){if(!current())return;el('copy-fallback').hidden=false;el('copy-text').value=text;el('copy-text').focus();el('copy-text').select();el('copy-status').textContent='El contenido está seleccionado para copiarlo manualmente.';}
  }
  function hero() {
    el('stats').replaceChildren();
    for(const [amount,label] of [[catalog.totales.originales,'láminas'],[Object.keys(families).length,'cuadernos'],[catalog.totales.vistas,'vistas de detalle']]){const s=node('span');s.append(node('strong',String(amount)),node('small',label));el('stats').append(s);}
    const picks=catalog.destacados.map(id=>resources.find(r=>r.id===id)).filter(Boolean);
    el('hero-art').replaceChildren(...picks.map((r,i)=>{const f=node('figure',undefined,'aex-feature aex-feature--'+i);f.append(image(r,true),node('figcaption',families[r.familia].name));return f;}));
  }
  async function load() {
    if(loading)return;loading=true;el('error').hidden=true;el('grid').setAttribute('aria-busy','true');el('count').textContent='Reuniendo las láminas…';
    try {
      const response=await fetch(new URL('data/explorador/catalogo.json?v=53',base),{cache:'no-cache',credentials:'omit'});
      if(!response.ok)throw Error('HTTP '+response.status);
      const data=await response.json();
      if(data.schema!=='aeternalis-cuadernos-v1'||!Array.isArray(data.recursos)||!data.recursos.length)throw Error('Catálogo incompatible');
      const ids=new Set();
      for(const r of data.recursos){if(!/^exp-\d+$/.test(r.id)||ids.has(r.id)||!families[r.familia]||!/^assets\/explorador\/[a-z0-9_./-]+\.(?:png|webp|jpe?g)$/.test(r.ruta)||!validRect([0,0,...r.dimensiones],r.dimensiones))throw Error('Ficha incompatible');ids.add(r.id);}
      catalog=data;resources=data.recursos.map(r=>({...r,searchText:searchText(r)}));
      displayOrder.clear();
      for(const id of catalog.destacados)if(resources.some(r=>r.id===id))displayOrder.set(id,displayOrder.size);
      const queues=Object.keys(families).map(f=>resources.filter(r=>r.familia===f&&!displayOrder.has(r.id)));
      while(queues.some(q=>q.length))for(const q of queues){const r=q.shift();if(r)displayOrder.set(r.id,displayOrder.size);}
      readFilters();familyButtons();hero();el('filters').querySelectorAll('input,select,button').forEach(e=>e.disabled=false);filter(false);followHash();root.dataset.aexReady='true';
    }catch(e){el('error').hidden=false;el('count').textContent='El archivo no está disponible.';console.error('[Aeternalis/Cuadernos]',e);}
    finally{loading=false;el('grid').setAttribute('aria-busy','false');}
  }
  function init() {
    const mount=document.getElementById('ae-cuadernos');
    if(!mount){
      if(!pendingMount){pendingMount=new MutationObserver(init);pendingMount.observe(document.documentElement,{childList:true,subtree:true});}
      return;
    }
    if(pendingMount){pendingMount.disconnect();pendingMount=null;}
    if(mount.dataset.aexBoot)return;
    root=mount;root.dataset.aexBoot='true';shell();load();
  }
  window.AeternalisCuadernos={version:'1.1.0',init,open:(id,viewId)=>{const target=targetFor('#'+id+(viewId?'/'+viewId:''));if(target)open(target.entry,true,target.view);},getState:()=>({ready:!!catalog,total:resources.length,results:filtered.length,family:selectedFamily,active:active?.id||null,view:currentView?.id||null})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
