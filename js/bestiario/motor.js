/*
 AETERNALIS — BESTIARIO INTERACTIVO 2.0 · GITHUB PAGES
 HTML de la publicación: <div class="hidethisprofile"></div><div id="aeb-bestiary"></div>
 CSS: css/bestiario.css alojado en GitHub; no depende de h4.
 Instalar SIN etiquetas <script> en Gestión de JavaScript, preferentemente «En los temas».
 NO instalar el motor antiguo ni los dos catálogos regionales. Este motor
 se carga desde GitHub Pages después de descargar los tomos del manifiesto.
*/
(function(){
'use strict';
if (window.__AEB_BESTIARY_ENGINE_V11__ || window.__AEB_BESTIARY_ENGINE_GITHUB_V2__) return;
window.__AEB_BESTIARY_ENGINE_GITHUB_V2__=true;
const ROOT_ID='aeb-bestiary', STYLE_ID='aeb-bestiary-injected-css';
const BESTIARY_CONFIG=window.__AEB_BESTIARY_CONFIG__||{};
const REGION=BESTIARY_CONFIG.regions||{};
const REGION_KEYS=Object.keys(REGION);
const volumeEntries=region=>(BESTIARY_CONFIG.volumes||[]).filter(v=>v.region===region).sort((a,b)=>a.volume-b.volume);
const totalRegion=region=>(window.__AEB_BESTIARY_INDEX__?.[region]?.length||0);
const volumeInfo=(region,volume)=>volumeEntries(region).find(v=>v.volume===volume)||null;
const ASSETS=window.__AEB_BESTIARY_ASSETS__;
const INDEX=window.__AEB_BESTIARY_INDEX__;
let app=null;
let initialParent=null, initialNext=null, docScroll='';
const cache={};
let state={view:'closed',region:REGION_KEYS[0]||'bergheim',volume:1,creature:0,search:'',busy:false};
const escapeHtml=s=>String(s===undefined||s===null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const dataAttr=s=>escapeHtml(s);
const assetId=n=>ASSETS[n]&&ASSETS[n].id_imgur||'';
// Usar versiones proporcionadas de Imgur: t=160px, m=320px, l=640px, h=1024px.
const imgurExtensionCache=new Map();
const cdnPath=p=>/^(?:https?:)?\/\//i.test(p)?p:'https://morpheus-eko.github.io/aeternalis/'+String(p||'').replace(/^\//,'');
const assetTag=(n,cl,alt)=>{
 const name=cl||'aeb-art';
 const loading=/aeb-(?:page-image|cover-image|mini-cover)/.test(name)?'eager':'lazy';
 if(typeof n==='string'&&n)return '<img class="'+name+'" src="'+escapeHtml(cdnPath(n))+'" alt="'+escapeHtml(alt||'Ornamento')+'" loading="'+loading+'" decoding="async">';
 return '<img class="'+name+'" data-aeb-img="'+assetId(n)+'" alt="'+escapeHtml(alt||'Ornamento')+'" loading="'+loading+'" decoding="async">';
};
const urlImgur=id=>'https://imgur.com/'+encodeURIComponent(id);
function bindImages(scope){
  const local=window.__AEB_TEST_IMAGES__ || {};
  scope.querySelectorAll('img[data-aeb-img]').forEach(img=>{
    const id=img.dataset.aebImg, supplied=local[id];
    if(!id)return;
    if(supplied){img.src=supplied;return;}
    // Solo las ilustraciones de fauna usan miniaturas para acelerar la lectura.
    // Los 61 ornamentos/editoriales (papeles, marcos, portadas, runas y trofeos)
    // conservan el PNG original con su canal alfa. Las miniaturas generadas
    // automáticamente por Imgur pueden aplanar su transparencia.
    const size=img.classList.contains('aeb-creature-image')?'h':'';
    const known=imgurExtensionCache.get(id);
    const extensions=known?[known,...['png','jpg','jpeg','webp'].filter(e=>e!==known)]:['png','jpg','jpeg','webp'];
    let i=0;
    const source=()=> 'https://i.imgur.com/'+id+size+'.'+extensions[i];
    img.onload=()=>imgurExtensionCache.set(id,extensions[i]);
    img.onerror=()=>{
      ++i;
      if(i<extensions.length){img.src=source();return;}
      img.classList.add('aeb-image-broken');
      img.alt='Imagen no disponible en Imgur';
      const box=img.closest('.aeb-hero-frame,.aeb-cover-frame,.aeb-decor-frame');
      if(box&&!box.querySelector('.aeb-image-error')){
        let a=document.createElement('a');a.className='aeb-image-error';a.href=urlImgur(id);a.target='_blank';a.rel='noopener noreferrer';a.textContent='Ver imagen en Imgur';box.appendChild(a);
      }
    };
    img.src=source();
  });
}
function statusMessage(message,kind){
  if(!app)return;
  app.innerHTML='<div class="aeb-error '+(kind||'')+'"><h3>Bestiario de Aeternalis</h3><p>'+escapeHtml(message)+'</p><button type="button" data-action="retry">Reintentar</button></div>';
}
function fetchStyles(){
 if(document.getElementById(STYLE_ID))return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');link.rel='stylesheet';link.id=STYLE_ID;
  link.href='https://morpheus-eko.github.io/aeternalis/css/bestiario.css?v='+encodeURIComponent(BESTIARY_CONFIG.revision||'3.1.0');
  link.onload=resolve;link.onerror=()=>{link.remove();reject(Error('No fue posible cargar el CSS del Bestiario desde GitHub.'));};
  (document.head||document.documentElement).appendChild(link);
 });
}
// Los tomos se leen como JSON legible desde GitHub Pages antes de iniciar el motor.
async function loadVolume(region,volume){
  const key=region+'-'+volume;
  if(cache[key])return cache[key];
  const tomes=window.__AEB_BESTIARY_DATA__;
  const data=tomes && tomes[region] && tomes[region][volume];
  if(!data)throw Error('No se pudo obtener el tomo '+volume+' de '+REGION[region].name+' desde GitHub.');
  if(data.region!==region||Number(data.volume)!==Number(volume)||!Array.isArray(data.creatures)||data.creatures.length!==(volumeInfo(region,volume)?.creatures||0)){
    throw Error('Los datos del tomo '+volume+' de '+REGION[region].name+' no son válidos.');
  }
  cache[key]=data;
  return data;
}
function romanTome(region,volume){return ['I','II','III'][Math.max(0,Math.min(2,Number(volume)-1))]||'I';}
function themeForVolume(region,volume){
 const r=REGION[region]||{};
 return (r.themes&&r.themes[Math.max(0,Number(volume)-1)])||{separator:r.separator,emblem:r.emblem,corner:r.corner};
}
function imageFromSpecies(spec){
 if(spec.image)return illustrationImage(spec.image,spec.imageRegion,spec.name,false);
 return '<img class="aeb-creature-image" data-aeb-img="'+dataAttr(spec.imgurId)+'" alt="Ilustración: '+escapeHtml(spec.name)+'" loading="eager" decoding="async" fetchpriority="high">';
}
function panelRegion(value){
 if(value===undefined)return null;
 if(value===null||typeof value!=='object')return false;
 const region=Object.fromEntries(['x','y','width','height','sourceWidth','sourceHeight'].map(key=>[key,value[key]]));
 if(!Object.values(region).every(number=>typeof number==='number'&&Number.isFinite(number)))return false;
 if(region.x<0||region.y<0||region.width<=0||region.height<=0||region.sourceWidth<=0||region.sourceHeight<=0||region.x+region.width>region.sourceWidth||region.y+region.height>region.sourceHeight)return false;
 return region;
}
function illustrationImage(path,selection,name,additional){
 const region=panelRegion(selection);
 if(region===false)return '<span class="aeb-panel-unavailable">El encuadre de esta lámina no está disponible.</span>';
 const source=' src="'+escapeHtml(cdnPath(path))+'" alt="Ilustración de '+escapeHtml(name)+'" loading="'+(additional?'lazy':'eager')+'" decoding="async"';
 if(!region)return '<img class="'+(additional?'aeb-additional-image':'aeb-creature-image')+'"'+source+'>';
 const style='--aeb-panel-ratio:'+region.width/region.height+';--aeb-panel-width:'+100*region.sourceWidth/region.width+'%;--aeb-panel-height:'+100*region.sourceHeight/region.height+'%;--aeb-panel-left:'+(-100*region.x/region.width)+'%;--aeb-panel-top:'+(-100*region.y/region.height)+'%';
 return '<span class="aeb-image-panel" style="'+style+'"><img class="aeb-panel-source"'+source+'></span>';
}
function illustrationProvenance(path,credit){
 return '<div class="aeb-art-provenance">'+(credit?'<span class="aeb-image-credit">'+escapeHtml(credit)+'</span>':'')+'<a href="'+escapeHtml(cdnPath(path))+'" target="_blank" rel="noopener noreferrer">Ver lámina completa</a></div>';
}
function additionalIllustrations(spec){
 const entries=(Array.isArray(spec.illustrations)?spec.illustrations:[]).filter(item=>item&&typeof item.image==='string'&&item.image);
 if(!entries.length)return '';
 return '<section class="aeb-additional-art"><h3>Láminas complementarias</h3><div class="aeb-illustration-grid">'+entries.map(item=>'<figure>'+illustrationImage(item.image,item.region,spec.name,true)+'<figcaption>'+(item.caption?'<span>'+escapeHtml(item.caption)+'</span>':'')+illustrationProvenance(item.image,item.credit)+'</figcaption></figure>').join('')+'</div></section>';
}
function shellTop(){
  return `<div class="aeb-topline"><div><span class="aeb-sigil">✥</span> AETERNALIS <span class="aeb-top-muted">/ Registros naturalistas</span></div><button type="button" class="aeb-close" data-action="close" aria-label="Cerrar bestiario">✕ <span>Cerrar</span></button></div>`;
}
function renderLauncher(){
 app.className='aeb-host';
 const visible=REGION_KEYS.slice(0,3);
 app.innerHTML='<div class="aeb-launch"><div class="aeb-launch-covers">'+visible.map(key=>assetTag(REGION[key].cover,'aeb-mini-cover',REGION[key].name)).join('')+
 '</div><div class="aeb-launch-copy"><span>REGISTROS NATURALISTAS</span><h2>Bestiario de Aeternalis</h2><p>'+BESTIARY_CONFIG.totalCreatures+
 ' criaturas repartidas en '+REGION_KEYS.length+' libros regionales, cada uno con tres tomos por hábitat.</p><button type="button" data-action="open">Abrir el bestiario <b>✧</b></button></div></div>';
 bindImages(app);
}
function renderShelf(){
 const supplement=BESTIARY_CONFIG.supplement;
 const annex=supplement&&supplement.cover&&supplement.viewer?
  '<a class="aeb-region-card aeb-supplement-card" href="'+escapeHtml(cdnPath(supplement.viewer))+'" target="_blank" rel="noopener noreferrer" aria-label="'+escapeHtml('Abrir '+supplement.title+' en otra pestaña')+'"><span class="aeb-cover-frame">'+assetTag(supplement.cover,'aeb-cover-image','Cubierta de los archivos de Faëandir')+'</span><strong>'+escapeHtml(supplement.title)+'</strong><small>'+Number(supplement.creatures)+' expedientes · Faëandir</small></a>':'';
 const mounts=BESTIARY_CONFIG.mounts;
 const mountsBook=mounts&&mounts.cover&&mounts.viewer?
  '<a class="aeb-region-card aeb-mounts-card" href="'+escapeHtml(cdnPath(mounts.viewer))+'" target="_blank" rel="noopener noreferrer" aria-label="'+escapeHtml('Abrir '+mounts.title+' en otra pestaña')+'"><span class="aeb-cover-frame">'+assetTag(mounts.cover,'aeb-cover-image','Cubierta del Libro de Monturas')+'</span><strong>'+escapeHtml(mounts.title)+'</strong><small>'+Number(mounts.count)+' monturas · Archivo de viajeros</small></a>':'';
 const herbs=BESTIARY_CONFIG.herbarium;
 const herbBook=herbs&&herbs.cover&&herbs.viewer?
  '<a class="aeb-region-card aeb-herbarium-card" href="'+escapeHtml(cdnPath(herbs.viewer))+'" target="_blank" rel="noopener noreferrer" aria-label="'+escapeHtml('Abrir '+herbs.title+' en otra pestaña')+'"><span class="aeb-cover-frame">'+assetTag(herbs.cover,'aeb-cover-image','El árbol del Herbario')+'</span><strong>'+escapeHtml(herbs.title)+'</strong><small>'+Number(herbs.studies)+' láminas de campo · '+Number(herbs.medicinal)+' fichas medicinales</small></a>':'';
 return '<div class="aeb-shelf"><div class="aeb-shelf-title"><p>REGISTROS DEL ATLAS · TOMOS ILUSTRADOS</p><h1>Bestiario de Aeternalis</h1><div>La memoria de los caminos, las huellas y las criaturas que los habitan.</div></div>'+
 '<div class="aeb-shelf-volumes">'+REGION_KEYS.map(k=>{
  const r=REGION[k],amount=totalRegion(k);
  return '<button type="button" class="aeb-region-card" data-action="choose-region" data-region="'+escapeHtml(k)+'"><span class="aeb-cover-frame">'+assetTag(r.cover,'aeb-cover-image','Cubierta de '+r.name)+'</span><strong>'+escapeHtml(r.name)+'</strong><small>'+amount+' criaturas · 3 tomos</small></button>';
 }).join('')+annex+mountsBook+herbBook+'</div></div>';
}
function indexList(region){
 const names=INDEX[region]||[];
 return names.map(m=>'<button type="button" class="aeb-creature-link" data-action="go-creature" data-region="'+escapeHtml(region)+'" data-volume="'+Number(m.volume)+'" data-number="'+Number(m.position)+'" data-search="'+dataAttr(m.name.toLocaleLowerCase())+'"><span class="aeb-index-number">'+String(m.number).padStart(2,'0')+'</span><span class="aeb-index-name">'+escapeHtml(m.name)+'</span><span class="aeb-link-ornament">✧</span></button>').join('');
}
function renderIndex(){
 const r=REGION[state.region],count=totalRegion(state.region),volumes=volumeEntries(state.region);
 return '<div class="aeb-book"><div class="aeb-spread"><section class="aeb-page aeb-page-left"><div class="aeb-page-bg">'+assetTag(r.paper,'aeb-page-image','Papel regional')+'</div><div class="aeb-page-content"><p class="aeb-kicker">CÓDICE DE '+escapeHtml(r.name.toUpperCase())+'</p><h2>'+escapeHtml(r.chapter)+'</h2><div class="aeb-decor-frame aeb-divider">'+assetTag(r.separator,'aeb-divider-image','Separador')+'</div><div class="aeb-intro"><p>'+escapeHtml(r.subtitle)+'</p><p>Elige uno de los tres tomos — terrestres, aéreos o acuáticos — o busca una especie.</p></div><div class="aeb-region-seal">'+assetTag(r.emblem,'aeb-emblem','Sello regional')+'</div><div class="aeb-volume-grid">'+volumes.map(v=>'<div class="aeb-volume-item"><button type="button" data-action="open-volume" data-volume="'+v.volume+'"><span>TOMO '+romanTome(state.region,v.volume)+' · '+escapeHtml(v.label||'Fauna')+'</span><small>'+escapeHtml(r.descriptions[v.volume-1])+' · '+v.creatures+' especies</small></button><button class="aeb-prologue-link" type="button" data-action="show-prologue" data-volume="'+v.volume+'">Leer prólogo</button></div>').join('')+'</div></div></section><section class="aeb-page aeb-page-right"><div class="aeb-page-bg">'+assetTag(r.paper,'aeb-page-image','Papel regional')+'</div><div class="aeb-page-content aeb-index-content"><p class="aeb-kicker">ÍNDICE DE ESPECIES · '+escapeHtml(r.name.toUpperCase())+'</p><h2>Registros de campo</h2><label class="aeb-search-label">Buscar una criatura <input id="aeb-search" type="search" placeholder="Nombre de la especie…" value="'+dataAttr(state.search)+'" autocomplete="off"></label><div class="aeb-creature-index" id="aeb-index-list">'+indexList(state.region)+'</div><p class="aeb-index-counter" id="aeb-index-counter">'+count+' especies</p></div></section></div><div class="aeb-page-turner" aria-hidden="true"></div></div>';
}
function renderPrologue(){
 const data=cache[state.region+'-'+state.volume];
 if(!data)return '<p class="aeb-waiting">Cargando prólogo…</p>';
 const r=REGION[state.region],themed=themeForVolume(state.region,state.volume);
 const paragraphs=(data.preface||[]).map(p=>'<p>'+escapeHtml(p)+'</p>').join('');
 const first=data.creatures[0]?.number||1;
 return '<div class="aeb-book"><div class="aeb-spread"><section class="aeb-page aeb-page-left"><div class="aeb-page-bg">'+assetTag(r.paper,'aeb-page-image','Papel regional')+'</div><div class="aeb-page-content aeb-illustration-page"><p class="aeb-kicker">TOMO '+romanTome(state.region,state.volume)+' · '+escapeHtml(r.name.toUpperCase())+'</p><h2>'+escapeHtml(r.descriptions[state.volume-1])+'</h2>'+assetTag(r.cover,'aeb-prologue-image','Cubierta del tomo')+'<div class="aeb-decor-frame aeb-divider">'+assetTag(themed.separator,'aeb-divider-image','Separador regional')+'</div></div></section><section class="aeb-page aeb-page-right"><div class="aeb-page-bg">'+assetTag(r.paper,'aeb-page-image','Papel regional')+'</div><div class="aeb-page-content aeb-record-page"><p class="aeb-kicker">CUADERNO REGIONAL · INTRODUCCIÓN</p><h2>Palabras del explorador</h2><div class="aeb-prologue-scroll"><p class="aeb-prologue-intro">'+escapeHtml(r.descriptions[state.volume-1])+'</p>'+paragraphs+'</div><button type="button" class="aeb-prologue-next" data-action="start-volume">Comenzar a leer · Lámina '+first+'</button></div></section></div><div class="aeb-page-turner" aria-hidden="true"></div></div>';
}
function renderDetails(){
  const data=cache[state.region+'-'+state.volume];
  if(!data)return '<p class="aeb-waiting">Cargando registros del tomo…</p>';
  const spec=data.creatures[state.creature];
  if(!spec)return '<p class="aeb-waiting">El registro solicitado no existe en este tomo.</p>';
  const r=REGION[state.region];
  const themed=themeForVolume(state.region,state.volume);
  const icons=chooseTrophies(spec);
  const trophies=icons.length?`<div class="aeb-trophy-row"><span class="aeb-trophy-label">Rastros del cazador</span><div class="aeb-trophies">${icons.map(k=>`<div class="aeb-trophy" title="${escapeHtml(ASSETS[k].nombre)}">${assetTag(k,'aeb-trophy-icon',ASSETS[k].nombre)}<span>${escapeHtml(shortTrophyName(ASSETS[k].nombre))}</span></div>`).join('')}</div></div><div class="aeb-notloot">Iconografía de estudio · no equivale a materiales obtenibles en el juego</div>`:"";
  const facts=spec.facts.map(([k,v])=>`<div class="aeb-fact"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('');
  const blocks=(spec.blocks||[]).map(b=>b.type==='h'?'<h3>'+escapeHtml(b.text)+'</h3>':'<p>'+escapeHtml(b.text)+'</p>').join('');
 const note=spec.explorerNote?'<aside class="aeb-explorer-note"><strong>✎ Nota del explorador</strong><p>'+escapeHtml(spec.explorerNote)+'</p></aside>':'';
 const provenance=illustrationProvenance(spec.image||urlImgur(spec.imgurId),spec.imageCredit),extraArt=additionalIllustrations(spec);
  return `<div class="aeb-book"><div class="aeb-spread"><section class="aeb-page aeb-page-left"><div class="aeb-page-bg">${assetTag(r.paper,'aeb-page-image','Papel del tomo')}</div><div class="aeb-page-content aeb-illustration-page"><p class="aeb-kicker">LÁMINA ${String(spec.number).padStart(2,'0')} · TOMO ${romanTome(state.region,state.volume)}</p><h2>${escapeHtml(spec.name)}</h2><div class="aeb-hero-frame${spec.imageRegion?' aeb-panel-frame':''}">${imageFromSpecies(spec)}</div><div class="aeb-creature-caption">${escapeHtml(spec.subtitle||'Observación de campo')}</div>${provenance}${trophies}</div></section><section class="aeb-page aeb-page-right"><div class="aeb-page-bg">${assetTag(r.paper,'aeb-page-image','Papel del tomo')}</div><div class="aeb-page-content aeb-record-page"><p class="aeb-kicker">REGISTROS NATURALISTAS · ${escapeHtml(r.name.toUpperCase())}</p><h2>${escapeHtml(spec.name)}</h2><div class="aeb-details-scroll" id="aeb-reader"><p class="aeb-creature-subtitle">${escapeHtml(spec.subtitle)}</p><div class="aeb-divider aeb-decor-frame">${assetTag(themed.separator,'aeb-divider-image','Separador ornamental')}</div>${facts?`<dl class="aeb-facts">${facts}</dl>`:''}<div class="aeb-natural-history">${blocks}${note}${extraArt}</div></div><div class="aeb-reading-foot">CUADERNO DEL EXPLORADOR · ${escapeHtml(spec.number)}/${totalRegion(state.region)} · ${escapeHtml(r.name)}</div></div></section></div><div class="aeb-page-turner" aria-hidden="true"></div></div>`;
}
function chooseTrophies(spec){
  // Clasificar la criatura, no sus presas, su hábitat ni fragmentos de palabras.
  const normal=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const name=normal(spec.name),kind=normal(spec.illustrationKind);
  const femaleDeer=/^(?:corza|cierva)\b/.test(name);
  const fur=[35],feather=[33];
  // Los dibujos son específicos: 28 es una rapaz, 36 una concha de molusco
  // y 37 un élitro. No representan cualquier ave, caparazón o insecto.
  const kinds={
    wolf:[25,35],fox:fur,cat:[26,31,35],bear:[40,35,31],
    deer:femaleDeer?fur:[27,35],
    badger:fur,hare:fur,ram:fur,mole:fur,hedgehog:fur,boar:fur,
    weasel:fur,squirrel:fur,goat:fur,bison:fur,otter:fur,tapir:fur,
    capybara:fur,monkey:fur,anteater:fur,horse:fur,sheep:fur,
    donkey:fur,bull:fur,aurochs:fur,gazelle:fur,marmot:fur,
    bat:fur,seal:fur,wolverine:fur,rat:fur,
    raptor:[28,33],owl:feather,raven:[33,32],
    bird:feather,seabird:feather,heron:feather,swallow:feather,
    kingfisher:feather,parrot:feather,toucan:feather,
    hummingbird:feather,swift:feather,crane:feather,
    beetle:[37],firefly:[37],snake:[29,34],lizard:[29,34],crocodile:[29,34],
    fish:/^esturion\b/.test(name)?[]:[34]
  };
  // Un tipo explícito sin símbolo adecuado no debe recibir un comodín.
  if(kind)return Object.prototype.hasOwnProperty.call(kinds,kind)?kinds[kind]:[];
  const facts=Array.isArray(spec.facts)?spec.facts:[];
  const classification=normal(facts.find(row=>Array.isArray(row)&&normal(row[0])==='clasificacion')?.[1]);
  const subtitle=normal(String(spec.subtitle||'').split('·')[0]);
  const legacyTaxon=/^(?:(?:gran|pequeno|grande|colosal)\s+)*(?:mamifero|canido|ursido|felino|suido|cervido|bovido|caprino|mustelido|roedor|lagomorfo|quiroptero|ave|corvido|reptil|pez)\b/.test(subtitle)?subtitle:'';
  const taxon=classification||legacyTaxon;
  // Exclusiones anatómicas explícitas; lo acuático no implica escamas.
  if(/\b(?:cetaceo|cnidario|agnato|cefalopodo|crustaceo|gasteropodo|cartilaginoso|anguiliforme)\b/.test(taxon))return [];
  if(/^oso hormiguero\b/.test(name))return fur;
  if(/\bursido\b/.test(taxon)||/^oso\b/.test(name))return [40,35,31];
  if(/\bcorvido\b/.test(taxon))return [33,32];
  if(/\bave\b/.test(taxon)){
    if(/^(?:lechuza|buho)\b/.test(name))return feather;
    return /\brapaz\b/.test(taxon)?[28,33]:feather;
  }
  if(/\bcervido\b/.test(taxon)||/^(?:alce|ciervo|gamo|reno|shika|corza|cierva)\b/.test(name))return femaleDeer?fur:[27,35];
  if(/\bfelino\b/.test(taxon))return [26,31,35];
  if(/\bcanido\b/.test(taxon))return /^(?:lobo|huargo|amarok|garm)\b/.test(name)?[25,35]:fur;
  if(/\b(?:suido|bovido|caprino|mustelido|roedor|lagomorfo|quiroptero)\b/.test(taxon))return fur;
  if(/^(?:cabra|carnero|uro)\b/.test(name))return fur;
  if(/\bmamifero\b/.test(taxon))return /\b(?:marino|acorazado)\b/.test(taxon)?[]:fur;
  if(/\breptil\b/.test(taxon))return /^(?:tortuga|galapago)\b/.test(name)?[]:[29,34];
  if(/\bpez\b/.test(taxon))return /^(?:lamprea|bagre|esturion|morena)\b/.test(name)?[]:[34];
  return [];
}
function shortTrophyName(name){return name.replace(/^Cráneo (de |con )?/,'Cráneo ').replace(/^Fragmento de /,'').replace(/^Trozo de /,'').slice(0,24);}
function renderNav(){
  const isShelf=state.view==='shelf';
  const r=REGION[state.region];
  const canPrev=state.view==='detail';
  const canNext=state.view==='detail';
  return `<nav class="aeb-nav"><button type="button" data-action="prev" ${canPrev?'':'disabled'} aria-label="Página anterior">${assetTag(r.prev,'aeb-nav-rune','Anterior')}<span>Anterior</span></button><div class="aeb-nav-center"><button data-action="to-shelf" type="button">✥ Regiones</button><button data-action="to-index" type="button" ${isShelf?'disabled':''}>☷ Índice</button><span>${state.view==='detail'?'Lámina '+(cache[state.region+'-'+state.volume]?.creatures[state.creature]?.number||1)+' de '+totalRegion(state.region):state.view==='index'?r.name:state.view==='prologue'?'Prólogo del tomo '+state.volume:'Biblioteca'}</span></div><button type="button" data-action="next" ${canNext?'':'disabled'} aria-label="Página siguiente"><span>Siguiente</span>${assetTag(r.next,'aeb-nav-rune','Siguiente')}</button></nav>`;
}
function renderFull(){
  if(!app)return;
  app.className='aeb-host is-open';
  app.innerHTML=`<main class="aeb-overlay" data-region="${state.region}">${shellTop()}<div class="aeb-header"><span>EL BESTIARIO</span><strong>${state.view==='shelf'?'Biblioteca de las criaturas':state.view==='index'?REGION[state.region].chapter:'Registro de fauna'}</strong><span>ARCHIVOS NATURALISTAS · AETERNALIS</span></div><div class="aeb-stage">${state.view==='shelf'?renderShelf():state.view==='index'?renderIndex():state.view==='prologue'?renderPrologue():renderDetails()}</div>${renderNav()}<p class="aeb-footnote">Registro de campo de Aeternalis · los ecosistemas y la distribución respetan las regiones del Atlas.</p></main>`;
  bindImages(app);
  if(state.view==='index'&&state.search)filterIndex(state.search);
}
function filterIndex(query){
  const val=String(query||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  let count=0;
  app.querySelectorAll('.aeb-creature-link').forEach(btn=>{
    const hay=btn.dataset.search.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const show=!val||hay.includes(val);btn.hidden=!show;if(show)++count;
  });
  const counter=app.querySelector('#aeb-index-counter');if(counter)counter.textContent=count+' especies encontradas';
}
function open(){
  if(state.view!=='closed')return;
  initialParent=app.parentNode;
  initialNext=app.nextSibling;
  docScroll=document.body.style.overflow;
  if(initialParent)initialParent.removeChild(app);
  document.body.appendChild(app);
  document.body.style.overflow='hidden';
  state.view='shelf';state.region=REGION_KEYS[0];renderFull();
}
function close(){
  if(state.view==='closed')return;
  state.view='closed';document.body.style.overflow=docScroll;
  if(initialParent){if(initialNext&&initialNext.parentNode===initialParent)initialParent.insertBefore(app,initialNext);else initialParent.appendChild(app);}
  renderLauncher();
}
function pageTurn(fn,dir){
  if(state.busy)return;
  const book=app.querySelector('.aeb-book');
  if(!book){fn();renderFull();return;}
  state.busy=true;
  book.classList.add(dir==='prev'?'aeb-turn-prev':'aeb-turn-next');
  window.setTimeout(()=>{fn();renderFull();const newbook=app.querySelector('.aeb-book');if(newbook)newbook.classList.add('aeb-turn-finish');},390);
  window.setTimeout(()=>{state.busy=false;const b=app.querySelector('.aeb-book');if(b)b.classList.remove('aeb-turn-finish');},820);
}
async function selectCreature(region,volume,number,animated){
  if(state.busy)return;
  app.setAttribute('aria-busy','true');
  try{
    const data=await loadVolume(region,volume);
    if(!data.creatures[number])throw Error('Esta especie aún no figura en el tomo.');
    const change=()=>{state.region=region;state.volume=volume;state.creature=number;state.view='detail';state.search='';};
    if(animated)pageTurn(change,number<state.creature?'prev':'next');else {change();renderFull();}
  }catch(err){console.error('[Aeternalis/bestiario]',err);alert('No se pudo abrir este tomo. '+err.message);}
  finally{app.removeAttribute('aria-busy');}
}
async function selectPrologue(region,volume){
  if(state.busy)return;
  app.setAttribute('aria-busy','true');
  try{
    await loadVolume(region,volume);
    pageTurn(()=>{state.region=region;state.volume=volume;state.view='prologue';state.search='';},'next');
  }catch(err){console.error('[Aeternalis/bestiario]',err);alert('No se pudo abrir el prólogo. '+err.message);}
  finally{app.removeAttribute('aria-busy');}
}
function registerEvents(){
  app.addEventListener('click',event=>{
    const b=event.target.closest('[data-action]');if(!b)return;
    event.preventDefault();
    const action=b.dataset.action;
    if(action==='open')return open();
    if(action==='close')return close();
    if(action==='retry'){statusMessage('Comprobando estilos…');fetchStyles().then(renderLauncher).catch(e=>statusMessage(e.message,'aeb-failed'));return;}
    if(action==='choose-region'){state.region=b.dataset.region;state.search='';state.view='index';renderFull();return;}
    if(action==='to-shelf'){state.view='shelf';state.search='';renderFull();return;}
    if(action==='to-index'){if(state.view!=='shelf'){pageTurn(()=>{state.view='index';state.search='';},'prev');}return;}
    if(action==='open-volume')return selectCreature(state.region,Number(b.dataset.volume),0,true);
    if(action==='show-prologue')return selectPrologue(state.region,Number(b.dataset.volume));
    if(action==='start-volume')return selectCreature(state.region,state.volume,0,true);
    if(action==='go-creature')return selectCreature(b.dataset.region,Number(b.dataset.volume),Number(b.dataset.number),true);
    if(action==='prev'||action==='next'){
      if(state.view!=='detail'||state.busy)return;
      const active=cache[state.region+'-'+state.volume]?.creatures[state.creature];
      const count=active?.number||1;
      const target=action==='prev'?count-1:count+1;
      if(target<1){pageTurn(()=>{state.view='index';},'prev');return;}
      if(target>totalRegion(state.region)){pageTurn(()=>{state.view='index';},'next');return;}
      const next=(INDEX[state.region]||[])[target-1];
      return next?selectCreature(state.region,next.volume,next.position,true):null;
    }
  });
  app.addEventListener('input',evt=>{if(evt.target.id==='aeb-search'){state.search=evt.target.value;filterIndex(state.search);}});
  document.addEventListener('keydown',evt=>{
    if(state.view==='closed')return;
    if(evt.key==='Escape')close();
    else if(!/input|textarea/i.test(document.activeElement&&document.activeElement.tagName||'')&&state.view==='detail'){
      if(evt.key==='ArrowLeft'){evt.preventDefault();app.querySelector('[data-action="prev"]')?.click();}
      if(evt.key==='ArrowRight'){evt.preventDefault();app.querySelector('[data-action="next"]')?.click();}
    }
  });
}
function attemptStart(){
  if(app)return;
  const root=document.getElementById(ROOT_ID);if(!root)return;
  app=root;
  app.textContent='Cargando estilos del Bestiario desde GitHub…';
  registerEvents();
  fetchStyles().then(()=>{renderLauncher();}).catch(err=>{console.error('[Aeternalis/bestiario]',err);statusMessage(err.message,'aeb-failed');});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attemptStart,{once:true});
attemptStart();
if(!app){
  const observer=new MutationObserver(()=>{attemptStart();if(app)observer.disconnect();});
  observer.observe(document.documentElement,{subtree:true,childList:true});
  window.setTimeout(()=>observer.disconnect(),30000);
}
})();
