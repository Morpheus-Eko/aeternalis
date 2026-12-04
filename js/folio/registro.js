/* Aeternalis · Registro de Armas y Dignidades v1.0
 * Folio heráldico de presentación. Lectura de datos por adaptador externo;
 * ninguna escritura automática sobre Foroactivo ni modificación de reglas.
 */
(function () {
  'use strict';
  if (window.AeternalisRegistroArmasV1) return;

  var BASE = 'https://morpheus-eko.github.io/aeternalis/';
  var ROOT = 'ae-folio-registro';
  var STATS = [
    {id:'FUE',name:'Fuerza',file:'fuerza-fue',x:50.3,y:17.7},
    {id:'VIT',name:'Vitalidad',file:'vitalidad-vit',x:72,y:28},
    {id:'AGI',name:'Agilidad',file:'agilidad-agi',x:81,y:49},
    {id:'DES',name:'Destreza',file:'destreza-des',x:73,y:71.5},
    {id:'SIG',name:'Sigilio',file:'sigilio-sig',x:50.5,y:80.5},
    {id:'PER',name:'Percepción',file:'percepcion-per',x:27.5,y:71},
    {id:'CAR',name:'Carisma',file:'carisma-car',x:21.4,y:49},
    {id:'INT',name:'Inteligencia',file:'inteligencia-int',x:28.7,y:27.5},
    {id:'MAG',name:'Magia',file:'magia-mag',x:50.5,y:49.4}
  ];
  var SECONDARY = [
    {id:'SUE',name:'Suerte',file:'suerte-sue'},
    {id:'VOL',name:'Voluntad',file:'voluntad-vol'},
    {id:'LOC',name:'Locura',file:'locura-loc'}
  ];
  var SLOTS = [
    {id:'cabeza',name:'Cabeza',glyph:'♜'},
    {id:'capa',name:'Capa',glyph:'❧'},
    {id:'torso',name:'Torso',glyph:'♢'},
    {id:'brazos',name:'Brazos',glyph:'✥'},
    {id:'cintura',name:'Cintura',glyph:'✣'},
    {id:'piernas',name:'Piernas',glyph:'♧'},
    {id:'pies',name:'Calzado',glyph:'➶'},
    {id:'arma_principal',name:'Arma principal',glyph:'⚔'},
    {id:'arma_secundaria',name:'Mano secundaria',glyph:'🛡'},
    {id:'amuleto',name:'Amuleto',glyph:'◇'},
    {id:'anillo_1',name:'Anillo I',glyph:'◈'},
    {id:'anillo_2',name:'Anillo II',glyph:'◈'}
  ];
  var CATEGORIES = [
    {id:'todos',name:'Todos',glyph:'✥'},
    {id:'armas',name:'Armas',glyph:'⚔'},
    {id:'vestiduras',name:'Vestiduras',glyph:'♜'},
    {id:'reliquias',name:'Reliquias',glyph:'✧'},
    {id:'arcanos',name:'Arcanos',glyph:'☽'},
    {id:'materiales',name:'Materiales',glyph:'❧'},
    {id:'documentos',name:'Documentos',glyph:'✉'},
    {id:'otros',name:'Otros',glyph:'◇'}
  ];
  var CULTURES = {
    humano:'humano',humanos:'humano',montaraces:'montaraz',montaraz:'montaraz',
    'altos elfos':'elfo','elfos altos':'elfo',elfos:'elfo',
    sinhair:'sinhair',"sin'hair":'sinhair','sin’hair':'sinhair',
    enano:'enano',enanos:'enano',yugen:'yugen','yūgen':'yugen',
    norin:'norin',amarant:'amarant',hobbit:'hobbit',hobbits:'hobbit'
  };
  var root = document.getElementById(ROOT);
  var state = {spread:0,mobileSide:0,selectedStat:'FUE',category:'todos',inventoryPage:0,detail:null};
  function isMobile(){return !!(window.matchMedia&&window.matchMedia('(max-width:700px)').matches);}
  var model = null, modal = false, lastFocus = null, oldOverflow = '';
  var PREVIEW_ONLY = false;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function str(value,limit) { return String(value == null ? '' : value).slice(0,limit||200); }
  function safeUrl(value) {
    var u = str(value,1500).trim();
    if (/^https:\/\//i.test(u)) return u;
    if (/^assets\/[a-z0-9_./-]+\.(?:webp|png|jpe?g|svg)$/i.test(u)) return BASE+u;
    return '';
  }
  function image(path,cls,alt) {
    var src=safeUrl(path);
    return src?'<img class="'+esc(cls||'')+'" src="'+esc(src)+'" alt="'+esc(alt||'')+'" loading="lazy" decoding="async">':'';
  }
  function attrImage(id) {
    return 'assets/grimorio/03-iconos-atributos/'+id+'.webp';
  }
  function toNumber(v) {
    if (v === null || v === undefined || v === '') return null;
    var n=Number(v);
    return Number.isFinite(n)&&n>=0 ? Math.min(9999,Math.floor(n)) : null;
  }
  function rank(n) {
    if (n===null) return 'Sin registrar';
    return n<=9?'Mediocre':n<=19?'Normal':n<=39?'Sobresaliente':n<=69?'Prodigioso':'Legendario';
  }
  function item(value,id) {
    if (!value || typeof value !== 'object') return null;
    return {
      id:str(value.id||id,90),
      nombre:str(value.nombre||value.name||'Objeto sin nombre',120),
      descripcion:str(value.descripcion||value.description||'',700),
      imagen:safeUrl(value.imagen||value.image),
      categoria:str(value.categoria||value.category||'otros',60).toLowerCase(),
      cantidad:Math.max(1,Math.min(999,toNumber(value.cantidad||value.quantity)||1)),
      ranura:str(value.ranura||value.slot||'',50)
    };
  }
  function readSource() {
    try {
      if (typeof window.AeternalisFolioData==='function') return window.AeternalisFolioData();
      if (window.AeternalisFolioData && typeof window.AeternalisFolioData==='object')
        return window.AeternalisFolioData;
      var tag=document.getElementById('ae-folio-datos');
      if(tag && tag.type==='application/json')return JSON.parse(tag.textContent);
    }catch(e){console.warn('[Aeternalis/Folio] Datos inválidos:',e);}
    return {};
  }
  function normalize(input) {
    var data=input&&typeof input==='object'?input:{};
    var ident=data.identidad&&typeof data.identidad==='object'?data.identidad:{};
    var stats=data.stats&&typeof data.stats==='object'?data.stats:{};
    var equipo=data.equipo&&typeof data.equipo==='object'?data.equipo:{};
    var inv=Array.isArray(data.inventario)?data.inventario:[];
    var honores=Array.isArray(data.honores)?data.honores:[];
    var values={};
    STATS.concat(SECONDARY).forEach(function(s){values[s.id]=toNumber(stats[s.id]);});
    var equipped={};
    SLOTS.forEach(function(s){equipped[s.id]=item(equipo[s.id],s.id);});
    return {
      identidad:{
        nombre:str(ident.nombre||data.nombre||'Personaje sin registrar',100),
        titulo:str(ident.titulo,120),
        raza:str(ident.raza,80),
        casa:str(ident.casa,120),
        origen:str(ident.origen,100),
        reino:str(ident.reino,100),
        orden:str(ident.orden,100),
        oficio:str(ident.oficio,100),
        lema:str(ident.lema,180),
        retrato:safeUrl(ident.retrato),
        blason:safeUrl(ident.blason)
      },
      stats:values,
      equipo:equipped,
      inventario:inv.slice(0,1000).map(function(v,i){return item(v,'efecto-'+i);}).filter(Boolean),
      honores:honores.slice(0,40).map(function(h,i){return item(h,'honor-'+i);}).filter(Boolean),
      montura: item(data.montura,'montura'),
      demo:data.demo===true
    };
  }
  function blockLabel(t){return '<span class="aefr-roman">'+esc(t)+'</span>';}
  function field(label,value){return '<div class="aefr-fact"><dt>'+esc(label)+'</dt><dd>'+esc(value||'—')+'</dd></div>';}
  function ornaments(){
    return '<i class="aefr-corner aefr-corner--tl" aria-hidden="true"></i><i class="aefr-corner aefr-corner--tr" aria-hidden="true"></i>'+
           '<i class="aefr-corner aefr-corner--bl" aria-hidden="true"></i><i class="aefr-corner aefr-corner--br" aria-hidden="true"></i>';
  }
  function page(title,body,chapter,num,cls) {
    return '<article class="aefr-page '+(cls||'')+'" aria-label="'+esc(title)+'">'+ornaments()+
      '<div class="aefr-page-inner"><p class="aefr-page-kicker">'+esc(chapter)+'</p><h2>'+esc(title)+'</h2>'+
      '<div class="aefr-rule" aria-hidden="true"></div>'+body+
      '<div class="aefr-page-number">— '+num+' —</div></div></article>';
  }
  function identity() {
    var a=model.identidad;
    var cultura=CULTURES[a.raza.toLowerCase()]||'humano';
    var defEmblem='assets/codex/sellos/lacre_rojo_fenix_01.webp';
    var fig=a.retrato||({
      humano:'assets/codex/esculturas/busto_guerrero_humano_01.webp',
      montaraz:'assets/codex/archivo_anterior/razas_montaraces/20_01_busto_montaraz.png',
      elfo:'assets/codex/esculturas/busto_alto_elfo_02.webp',
      enano:'assets/codex/esculturas/busto_guerrero_enano_01.webp',
      yugen:'assets/codex/archivo_anterior/razas_yugen/22_01_busto_yugen.png',
      norin:'assets/codex/archivo_anterior/razas_norin/18_01_busto_norin.png',
      amarant:'assets/codex/archivo_anterior/razas_amarant/15_01_busto_amarant.png',
      hobbit:'assets/codex/archivo_anterior/razas_hobbits/21_01_busto_hobbit.png',
      sinhair:'assets/codex/archivo_anterior/razas_elfos/17_01_busto_elfo_bosque.png'
    })[cultura];
    var identityArt=a.retrato?image(a.retrato,'aefr-character-portrait','Retrato de '+a.nombre)
      :'<div class="aefr-character-symbol">'+image(fig,'aefr-character-placeholder','')+'</div>';
    return page('Filiación y linaje',
      '<div class="aefr-identity-head"><div class="aefr-crest">'+image(a.blason||defEmblem,'aefr-crest-img','Blasón o sello ornamental')+'</div>'+
      '<div class="aefr-name"><span>REGISTRO DE IDENTIDAD</span><h3>'+esc(a.nombre)+'</h3><p>'+esc(a.titulo||'Dignidad no declarada')+'</p></div></div>'+
      '<figure class="aefr-portrait">'+identityArt+'<figcaption>Efígie del registro · '+esc(a.raza||'Raza no consignada')+'</figcaption></figure>'+
      '<dl class="aefr-facts">'+field('Casa o linaje',a.casa)+field('Origen',a.origen)+
      field('Reino',a.reino)+field('Orden',a.orden)+field('Oficio',a.oficio)+field('Raza',a.raza)+'</dl>'+
      '<p class="aefr-motto">❝ '+esc(a.lema||'Sin lema consignado')+' ❞</p>',
      'LIBRO DE FILIACIÓN · I',1,'aefr-page--identity');
  }
  function statNode(s) {
    var n=model.stats[s.id];
    return '<button type="button" data-aefr-stat="'+s.id+'" class="aefr-stat-node'+(s.id==='MAG'?' aefr-stat-node--mag':'')+(state.selectedStat===s.id?' is-selected':'')+'" style="--x:'+s.x+'%;--y:'+s.y+'%;" title="'+esc(s.name+' · '+rank(n))+'" aria-label="'+esc(s.name+' · '+(n===null?'sin registrar':n)+' · '+rank(n))+'">'+
      image(attrImage(s.file),'aefr-stat-icon','')+'<span class="aefr-stat-code">'+s.id+'</span>'+
      '<strong class="aefr-stat-value">'+(n===null?'—':n)+'</strong></button>';
  }
  function statsPage() {
    var side=SECONDARY.map(function(s){
      var n=model.stats[s.id];
      return '<div class="aefr-secondary-stat">'+image(attrImage(s.file),'','')+
        '<span><b>'+s.name+'</b><small>'+s.id+'</small></span><strong>'+(n===null?'—':n)+'</strong></div>';
    }).join('');
    return page('Acta de atributos',
      '<p class="aefr-copy">Nueve capacidades consignadas en el círculo de la Brújula Arcana.</p>'+
      '<div class="aefr-compass">'+image('assets/brujula/01-brujula/02-brujula-arcana-transparente-1200.webp','aefr-compass-art','')+
      STATS.map(statNode).join('')+'</div>'+
      '<p class="aefr-stat-description" aria-live="polite">'+(function(){
        var selected=STATS.find(function(s){return s.id===state.selectedStat;})||STATS[0];
        var value=model.stats[selected.id];
        return '<strong>'+esc(selected.name)+'</strong> · '+(value===null?'—':value)+' · '+rank(value);
      })()+'</p>'+
      '<div class="aefr-secondary">'+side+'</div>'+
      '<p class="aefr-rank-note">Rangos: Mediocre · Normal · Sobresaliente · Prodigioso · Legendario</p>',
      'INSTRUMENTO DE CAPACIDADES · II',2,'aefr-page--stats');
  }
  function slotMarkup(s) {
    var o=model.equipo[s.id];
    return '<button type="button" class="aefr-slot'+(o?' is-occupied':'')+'" data-aefr-slot="'+esc(s.id)+'" title="'+esc(s.name+(o?' · '+o.nombre:' · vacío'))+'">'+
      '<span class="aefr-slot-emblem">'+(o&&o.imagen?image(o.imagen,'',''):esc(s.glyph))+'</span>'+
      '<span class="aefr-slot-text"><small>'+esc(s.name)+'</small><b>'+esc(o?o.nombre:'Sin registrar')+'</b></span></button>';
  }
  function equipmentPage() {
    var portrait=model.identidad.retrato;
    var centerArt=portrait||'assets/codex/esculturas/busto_guerrero_humano_01.webp';
    return page('Armería e investidura',
      '<p class="aefr-copy">Relación del armamento, vestiduras e insignias que acompañan al portador.</p>'+
      '<div class="aefr-equipment">'+
      '<div class="aefr-slot-column">'+SLOTS.slice(0,6).map(slotMarkup).join('')+'</div>'+
      '<div class="aefr-equipment-effigy"><div class="aefr-figure-halo"></div>'+
      image(centerArt,'aefr-figure-art','')+'<span>✥</span><small>EFÍGIE DE ARMAS</small></div>'+
      '<div class="aefr-slot-column">'+SLOTS.slice(6).map(slotMarkup).join('')+'</div></div>'+
      '<p class="aefr-stamp-note">Los efectos se registran por su descripción. No se calculan bonificaciones ajenas al reglamento.</p>',
      'RELACIÓN DE ARMAS · III',3,'aefr-page--equipment');
  }
  function filteredInventory() {
    return model.inventario.filter(function(o){
      return state.category==='todos'||o.categoria===state.category||(state.category==='otros'&&!CATEGORIES.some(function(c){return c.id===o.categoria;}));
    });
  }
  function inventoryCard(o) {
    return '<button type="button" class="aefr-item" data-aefr-item="'+esc(o.id)+'">'+
      '<span class="aefr-item-icon">'+(o.imagen?image(o.imagen,'',''):'✥')+'</span>'+
      '<span class="aefr-item-info"><b>'+esc(o.nombre)+'</b><small>'+esc(o.categoria)+' · '+o.cantidad+'</small></span></button>';
  }
  function inventoryPage() {
    var items=filteredInventory(),perPage=6;
    var count=Math.max(1,Math.ceil(items.length/perPage));
    state.inventoryPage=Math.max(0,Math.min(count-1,state.inventoryPage));
    var shown=items.slice(state.inventoryPage*perPage,(state.inventoryPage+1)*perPage);
    var links=CATEGORIES.map(function(c){
      return '<button type="button" class="'+(state.category===c.id?'is-active':'')+'" data-aefr-category="'+esc(c.id)+'" aria-pressed="'+(state.category===c.id)+'">'+esc(c.glyph)+' '+esc(c.name)+'</button>';
    }).join('');
    var medals=model.honores.slice(0,3).map(function(o){return '<span title="'+esc(o.nombre)+'">'+(o.imagen?image(o.imagen,'',''):'✥')+'</span>';}).join('');
    var mount=model.montura?esc(model.montura.nombre):'Sin montura consignada';
    return page('Pertrechos y dignidades',
      '<div class="aefr-inventory-head"><span>RELACIÓN DE EFECTOS</span><b>'+model.inventario.length+' partidas</b></div>'+
      '<div class="aefr-inventory-tabs" aria-label="Categorías de pertenencias">'+links+'</div>'+
      '<div class="aefr-inventory-grid">'+(shown.length?shown.map(inventoryCard).join(''):'<div class="aefr-inventory-empty">No constan objetos en esta categoría.</div>')+'</div>'+
      '<div class="aefr-inventory-nav"><button type="button" data-aefr-action="inventory-prev" '+(state.inventoryPage<=0?'disabled':'')+' aria-label="Anterior inventario">❮</button>'+
      '<span>Hoja de efectos '+(state.inventoryPage+1)+' / '+count+'</span>'+
      '<button type="button" data-aefr-action="inventory-next" '+(state.inventoryPage>=count-1?'disabled':'')+' aria-label="Siguiente inventario">❯</button></div>'+
      '<div class="aefr-honors"><div class="aefr-honors-heading"><b>Distinciones</b><small>'+model.honores.length+' registradas</small></div>'+
      '<div class="aefr-honors-icons">'+(medals||'<span class="aefr-honors-empty">No constan distinciones</span>')+'</div></div>'+
      '<p class="aefr-mount">✧ <b>Montura o vínculo:</b> '+mount+'</p>',
      'ARCA DE PERTENENCIAS · IV',4,'aefr-page--inventory');
  }
  function render() {
    if(!root)return;
    var active=state.spread;
    root.innerHTML='<div class="aefr-frame"><header class="aefr-cover">'+
      '<div class="aefr-standard">'+image('assets/codex/estandartes/estrella_01.webp','','')+'</div>'+
      '<div class="aefr-cover-text"><span>AETERNALIS · ARCHIVO DE LA CANCILLERÍA</span>'+
      '<h1>Registro de Armas <em>y</em> Dignidades</h1>'+
      '<p>Folio heráldico del portador · Relación de capacidades y pertenencias</p></div>'+
      '<div class="aefr-standard">'+image('assets/codex/estandartes/dragon_01.webp','','')+'</div>'+
      (modal?'<button type="button" class="aefr-close" data-aefr-action="close" aria-label="Cerrar registro">×</button>':'')+
      '</header>'+
      '<nav class="aefr-chapters" aria-label="Índice de folios">'+
      '<button type="button" data-aefr-spread="0" aria-current="'+(active===0?'page':'false')+'" class="'+(active===0?'is-active':'')+'">✥ <span>Filiación y atributos</span><small>Folios I—II</small></button>'+
      '<button type="button" data-aefr-spread="1" aria-current="'+(active===1?'page':'false')+'" class="'+(active===1?'is-active':'')+'">⚔ <span>Armería y pertrechos</span><small>Folios III—IV</small></button>'+
      '</nav>'+
      '<div class="aefr-book">'+
      '<button type="button" class="aefr-turn aefr-turn--prev" data-aefr-action="prev" '+((isMobile()?active*2+state.mobileSide===0:active===0)?'disabled':'')+' aria-label="Pasar al folio anterior">‹</button>'+
      '<div class="aefr-spread" aria-live="polite">'+(active===0?identity()+statsPage():equipmentPage()+inventoryPage())+'</div>'+
      '<button type="button" class="aefr-turn aefr-turn--next" data-aefr-action="next" '+((isMobile()?active*2+state.mobileSide===3:active===1)?'disabled':'')+' aria-label="Pasar al folio siguiente">›</button></div>'+
      '<footer class="aefr-footer"><span>✦ REPERTORIO DE LOS NOBLES, VIAJEROS Y GUERREROS ✦</span>'+
      '<small>'+(model.demo?'Demostración artística · Datos ficticios':'Datos consignados por el perfil · Solo lectura')+'</small></footer>'+
      '</div><div class="aefr-detail-backdrop" hidden></div>';
    root.querySelectorAll('.aefr-page').forEach(function(page,i){page.classList.toggle('is-mobile-active',!isMobile()||i===state.mobileSide);});
    root.dataset.aefrBoot='ready';
  }
  function findItem(id) {
    var x=model.inventario.concat(Object.keys(model.equipo).map(function(k){return model.equipo[k];}).filter(Boolean)).concat(model.honores);
    return x.find(function(i){return i.id===id;})||null;
  }
  function detail(o,caption) {
    var d=root.querySelector('.aefr-detail-backdrop');
    if(!d)return;
    state.detail=o;
    d.innerHTML='<section class="aefr-detail" role="dialog" aria-modal="true" aria-labelledby="aefr-detail-name">'+
      '<button type="button" data-aefr-action="detail-close" aria-label="Cerrar ficha de objeto" class="aefr-detail-close">×</button>'+
      '<div class="aefr-detail-picture">'+(o&&o.imagen?image(o.imagen,'',''):'✥')+'</div>'+
      '<p class="aefr-page-kicker">'+esc(caption||'RELACIÓN DE PERTENENCIAS')+'</p>'+
      '<h3 id="aefr-detail-name">'+esc(o?o.nombre:'Ranura vacía')+'</h3>'+
      '<p>'+esc(o?(o.descripcion||'Sin descripción consignada.'):'No consta ningún objeto en esta ranura del registro.')+'</p>'+
      (o?'<small>Clase: '+esc(o.categoria)+' · Cantidad: '+o.cantidad+'</small>':'')+
      (PREVIEW_ONLY&&o&&o.ranura&&SLOTS.some(function(s){return s.id===o.ranura;})?
        '<button class="aefr-equip-demo" type="button" data-aefr-action="equip-demo">Probar equipamiento en esta sesión</button>'+
        '<small class="aefr-notice">Ensayo visual: este cambio NO se guarda en el perfil.</small>':'')+
      '</section>';
    d.hidden=false;
    d.querySelector('.aefr-detail-close').focus();
  }
  function closeDetail() {
    if(!root)return;
    var d=root.querySelector('.aefr-detail-backdrop');
    if(d){d.hidden=true;d.innerHTML='';}
    state.detail=null;
  }
  function show() {
    if(!root)return;
    if(modal){
      lastFocus=document.activeElement;
      oldOverflow=document.body.style.overflow;
      root.hidden=false;
      document.body.style.overflow='hidden';
      root.querySelector('.aefr-chapters button').focus();
    }else root.scrollIntoView({block:'start',behavior:'smooth'});
  }
  function hide() {
    if(!modal||!root)return;
    closeDetail();
    root.hidden=true;
    document.body.style.overflow=oldOverflow;
    if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();
  }
  function onRootClick(e) {
    var button=e.target.closest('button');
    if(!button||!root.contains(button))return;
    var action=button.dataset.aefrAction;
    if(button.hasAttribute('data-aefr-stat')){
      state.selectedStat=button.dataset.aefrStat;
      var s=STATS.find(function(x){return x.id===state.selectedStat;});
      var number=s&&model.stats[s.id];
      var panel=root.querySelector('.aefr-stat-description');
      if(panel&&s)panel.textContent=s.name+' · '+(number===null?'—':number)+' · '+rank(number);
      root.querySelectorAll('.aefr-stat-node').forEach(function(node){node.classList.toggle('is-selected',node.dataset.aefrStat===state.selectedStat);});
      return;
    }
    if(action==='close'){hide();return;}
    if(action==='detail-close'){closeDetail();return;}
    if(action==='equip-demo'){
      if(PREVIEW_ONLY&&state.detail&&state.detail.ranura){
        model.equipo[state.detail.ranura]=state.detail;
        state.spread=1;
        render();
      }return;
    }
    if(button.hasAttribute('data-aefr-spread')){
      state.spread=Number(button.dataset.aefrSpread)?1:0;state.mobileSide=0;render();return;
    }
    if(action==='next'||action==='prev'){
      if(isMobile()){
        var p=Math.max(0,Math.min(3,state.spread*2+state.mobileSide+(action==='next'?1:-1)));
        state.spread=Math.floor(p/2);state.mobileSide=p%2;
      }else {state.spread=action==='next'?1:0;state.mobileSide=0;}
      render();return;
    }
    if(button.hasAttribute('data-aefr-category')){
      state.category=button.dataset.aefrCategory;state.inventoryPage=0;render();return;
    }
    if(action==='inventory-prev'||action==='inventory-next'){
      state.inventoryPage+=action==='inventory-next'?1:-1;render();return;
    }
    if(button.hasAttribute('data-aefr-item')){
      var o=findItem(button.dataset.aefrItem);if(o)detail(o);return;
    }
    if(button.hasAttribute('data-aefr-slot')){
      var slot=button.dataset.aefrSlot;
      var def=SLOTS.find(function(s){return s.id===slot;});
      detail(model.equipo[slot],def?'RANURA · '+def.name:'ARMERÍA');return;
    }
  }
  function mount() {
    if(!root){
      if(!document.querySelector('[data-ae-folio-open]'))return;
      root=document.createElement('div');
      root.id=ROOT;
      root.setAttribute('data-aefr-modal','true');
      root.hidden=true;
      document.body.appendChild(root);
    }
    modal=root.getAttribute('data-aefr-modal')==='true';
    if(modal)root.classList.add('aefr-modal');
    model=normalize(readSource());
    PREVIEW_ONLY=model.demo===true && window.location.pathname.indexOf('folio-registro-preview.html')>=0;
    render();
    root.addEventListener('click',onRootClick);
    if(window.matchMedia){
      var media=window.matchMedia('(max-width:700px)');
      var changed=function(){state.mobileSide=0;render();};
      if(media.addEventListener)media.addEventListener('change',changed);
      else if(media.addListener)media.addListener(changed);
    }
    root.addEventListener('click',function(e){
      if(modal&&e.target===root)hide();
      if(e.target.classList&&e.target.classList.contains('aefr-detail-backdrop'))closeDetail();
    });
    document.addEventListener('click',function(e){
      var trigger=e.target.closest('[data-ae-folio-open]');
      if(trigger){e.preventDefault();show();}
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'){
        if(state.detail){closeDetail();e.preventDefault();}
        else if(modal&&!root.hidden){hide();e.preventDefault();}
      }
      if(!modal||root.hidden||e.key!=='Tab')return;
      var sub=root.querySelector('.aefr-detail-backdrop');
      var scope=sub&&!sub.hidden?sub:root;
      var controls=Array.from(scope.querySelectorAll('button:not([disabled]),a[href]'))
        .filter(function(el){return el.offsetParent!==null;});
      if(!controls.length)return;
      var first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
  }
  window.AeternalisRegistroArmasV1={
    version:'1.0.0',
    open:show,
    close:hide,
    update:function(data){
      model=normalize(data||readSource());state.spread=0;state.mobileSide=0;state.inventoryPage=0;
      state.category='todos';render();
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();