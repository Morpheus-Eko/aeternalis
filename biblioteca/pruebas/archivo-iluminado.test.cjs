// Requiere Node 24 y jsdom. Sin conexiones a la red ni escrituras en el proyecto.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const project=path.resolve(__dirname,'../..');
const read=file=>fs.readFileSync(path.join(project,file),'utf8');
const base='https://archivo.test/aeternalis/';
const catalog=JSON.parse(read('data/atlas/arte-ciudades-v55.json'));
const herbs=JSON.parse(read('data/codice-salud/compendio.json')).herbs;
const code=read('biblioteca/js/biblioteca.js');
const data=read('biblioteca/js/contenido.js');
const afterRender=()=>new Promise(resolve=>setImmediate(resolve));
function localFile(url){
  assert.ok(url.startsWith(base),url);
  const file=decodeURIComponent(new URL(url).pathname.slice('/aeternalis/'.length));
  assert.ok(fs.existsSync(path.join(project,file)),file);
  return file;
}
async function launch(ctx,{forum=false,offline=false,hash=''}={}){
  const errors=[];
  const logs=new VirtualConsole();
  logs.on('jsdomError',error=>errors.push(error.message));
  const html=forum?'<div id="ae-biblioteca-app"></div>':read('biblioteca/index.html');
  const dom=new JSDOM(html,{
    url:(forum?'https://foro.test/h12-biblioteca':base+'biblioteca/')+hash,
    runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:logs
  });
  const w=dom.window,doc=w.document;
  const $=selector=>doc.querySelector(selector);
  const all=selector=>[...doc.querySelectorAll(selector)];
  w.matchMedia=()=>({matches:forum});
  w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.fetch=async url=>{
    const file=localFile(url);
    if(offline&&file.endsWith('json'))throw Error('Sin conexión');
    return {ok:true,text:async()=>read(file),json:async()=>JSON.parse(read(file))};
  };
  ctx.after(()=>{w.close();assert.deepEqual(errors,[])});
  if(forum){
    w.AETERNALIS_BIBLIOTECA_BASE=base+'biblioteca/';
    const append=doc.head.appendChild.bind(doc.head);
    doc.head.appendChild=node=>{
      append(node);
      if(node.tagName==='SCRIPT'){
        w.eval(read(localFile(node.src)));node.onload();
      }
      return node;
    };
    w.eval(read('biblioteca/loader-foroactivo.js'));
    await afterRender();
    assert.equal($('#ae-biblioteca-app').dataset.aetBibliotecaBoot,'ready');
  }else{
    w.eval(data);
    w.eval(code);
  }
  await afterRender();
  assert.equal($('#aet-biblioteca').dataset.ready,'true');
  assert.ok($('.aet-codex--reader-portal>#aet-reader-layer'));
  assert.equal($('link[href*="archivo-iluminado"]').href,base+'biblioteca/css/archivo-iluminado.css?v=1.5.0');
  assert.equal($('#aet-herbarium').href,base+'herbario.html');
  for(const image of all('.aet-herbarium__cover,.aet-codex-collection__piece,.aet-shelf-item__mark'))localFile(image.src);
  function input(selector,term){
    const box=$(selector);
    box.value=term;
    box.dispatchEvent(new w.Event('input',{bubbles:true}));
  }
  return {w,$,all,input};
}
test('El CSS está acotado al módulo y sus obras existen',()=>{
  const css=read('biblioteca/css/archivo-iluminado.css');
  const {window:w}=new JSDOM('<style>'+css+'</style>');
  const rules=[...w.document.styleSheets[0].cssRules];
  assert.ok(rules.some(r=>r.cssText.startsWith('@container')));
  function check(list){
    for(const rule of list){
      if(rule.selectorText)assert.match(rule.selectorText,/^(\.aet-codex|#aet-biblioteca)/);
      if(rule.cssRules)check(rule.cssRules);
    }
  }
  check(rules);
  for(const [,url] of css.matchAll(/url\('([^']+)'\)/g))localFile(new URL(url,base+'biblioteca/css/').href);
  w.close();
});
test('Salón, frontispicios, expediente racial y acceso al Herbario desde los dos buscadores',async ctx=>{
  const {w,$,all,input}=await launch(ctx);
  assert.equal(all('#aet-scene-books button').length,8);
  assert.equal(all('#aet-shelf button').length,8);
  const sources=new Set();
  for(const shelf of all('#aet-shelf button')){
    shelf.click();
    assert.ok($('.aet-reader--title-page'));
    assert.equal(all('#aet-opening-index .aet-opening-index__row').length,5);
    assert.equal($('#aet-reader-layer').hidden,false);
    assert.ok($('#aet-art-chapter').classList.contains('aet-art__chapter--illuminated'));
    const file=localFile($('#aet-art-plate').src);
    assert.ok(shelf.style.getPropertyValue('--aet-miniature').includes(file));
    sources.add(file);
    $('#aet-reader-close').click();
  }
  assert.equal(sources.size,8);
  input('#aet-search-input','HERBÁRIO');
  assert.equal($('#aet-results-list>a').href,base+'herbario.html');
  assert.ok($('#aet-results-list>button').textContent.includes('Herbario medicinal'));
  $('#aet-search-close').click();
  $('#aet-scene-books button').click();
  $('#aet-opening-index button').click();
  assert.equal($('#aet-reader-title').textContent,'Amarant');
  assert.equal($('#aet-art-chapter').hidden,true);
  assert.ok(all('#aet-dossier-sections button').length>1);
  all('#aet-dossier-sections button')[1].click();
  assert.ok($('.aet-reader--dossier-section'));
  input('#aet-reader-search','hierbas medicinales');
  assert.equal($('#aet-reader-search-results a').href,base+'herbario.html');
  input('#aet-reader-search','Tetsumori');
  $('#aet-reader-search-results button').click();
  await afterRender();
  assert.equal(w.location.hash,'#codex/atlas/tetsumori');
  assert.equal($('#aet-reader-links a').href,base+'supermapa.html?ciudad=place-317');
});
test('Cargador de Foroactivo, sellos simples y múltiples, localidades archivadas y retorno al salón',async ctx=>{
  const {w,$,all}=await launch(ctx,{forum:true,hash:'#codex/atlas/tetsumori'});
  const entries=w.AET_CODEX_DATA.tomes.find(t=>t.id==='atlas').entries;
  const list=()=>all('#aet-reader-chapters button');
  assert.equal(list().length,entries.length);
  assert.equal(all('#aet-reader-chapters .aet-arms').length,entries.filter(e=>catalog.places[e.placeId]).length);
  for(const [i,el] of list().entries()){
    const place=catalog.places[entries[i].placeId];
    if(!place)continue;
    const icon=el.querySelector('.aet-crop img');
    assert.equal(localFile(icon.src),place.seal.path);
    assert.equal(icon.style.position==='absolute',Boolean(place.seal.rect));
    assert.equal(entries[i].title,place.name);
  }
  const target=entries.find(e=>catalog.places[e.placeId]?.seal.rect);
  list()[entries.indexOf(target)].click();await afterRender();
  const place=catalog.places[target.placeId];
  assert.equal(localFile($('#aet-city-armorial .aet-crop img').src),place.seal.path);
  assert.equal(localFile($('.aet-city-armorial__plate').src),place.plate.path);
  assert.equal($('#aet-reader-links a').href,base+'supermapa.html?ciudad='+target.placeId);
  list()[entries.findIndex(e=>e.placeId&&!catalog.places[e.placeId])].click();await afterRender();
  assert.equal($('#aet-city-armorial').hidden,true);
  assert.equal($('#aet-reader-links a').href,base+'supermapa.html');
  $('#aet-reader-home').click();
  assert.equal($('#aet-reader-layer').hidden,true);
});
test('Enlace antiguo, láminas botánicas, anotaciones, marcas y navegación entre capítulos',async ctx=>{
  const {w,$,all,input}=await launch(ctx,{hash:'#codex/medicina/herbario'});
  const rows=all('.aet-herb-index__row');
  assert.equal(rows.length,16);
  assert.equal($('.aet-herb-index__book').href,base+'herbario.html#medicina');
  for(const [i,row] of rows.entries()){
    assert.equal(row.href,base+'herbario.html#'+herbs[i].id);
    const image=row.querySelector('img');
    assert.equal(localFile(image.src),herbs[i].plate.image);
    assert.equal(image.style.position,'absolute');
    assert.ok(row.textContent.includes(herbs[i].name.split(' · ')[0]));
  }
  $('#aet-reader-mark').click();
  $('[data-reading-tab="notas"]').click();
  input('#aet-notes-text','Revisar las láminas de la raíz');
  const saved=JSON.parse(w.localStorage.getItem('aeternalis:biblioteca:lector:v1'));
  assert.ok(saved.bookmarks.includes('medicina:herbario'));
  assert.equal(saved.notes['medicina:herbario'],'Revisar las láminas de la raíz');
  $('#aet-next').click();
  await afterRender();
  assert.equal($('#aet-herb-index').hidden,true);
  assert.equal(all('.aet-herb-index__row').length,0);
  assert.ok(!$('#aet-art-chapter').hidden);
});
test('Si no llega el catálogo de arte se mantienen la ficha y el mapa general',async ctx=>{
  const {$}=await launch(ctx,{offline:true,hash:'#codex/atlas/tetsumori'});
  assert.equal($('#aet-city-armorial').hidden,true);
  assert.equal($('#aet-reader-title').textContent,'Tetsumori');
  assert.equal($('#aet-reader-links a').href,base+'supermapa.html');
  assert.equal($('#aet-art-chapter').hidden,false);
});
