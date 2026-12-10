/* Gran Biblioteca de Aeternalis — controlador independiente (sin CSS inyectado).
   Integra portada, buscador, tomos, referencias, itinerarios y anotaciones locales.
   Para Foroactivo, cargar contenido.js y después biblioteca.js al final del módulo. */
(() => {
  'use strict';
  const root=document.getElementById('aet-biblioteca');
  const data=window.AET_CODEX_DATA;
  if(!root || !data || !Array.isArray(data.tomes)) return;
  // El visor vive fuera del contenedor con overflow de Foroactivo.
  const $=(s)=>root.querySelector(s) || document.getElementById('aet-reader-layer')?.querySelector(s);
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const tomeById=new Map(data.tomes.map(t=>[t.id,t]));
  const allItems=data.tomes.flatMap(t=>t.entries.map(e=>({tome:t,entry:e,kind:'entry',searchable:[...(e.paragraphs||[]),e.region||'',e.volume||''].join(' ')})));
  const dossiers=data.dossiers||{};
  for(const [raceId,dossier] of Object.entries(dossiers)){
    const raceEntry=tomeById.get('razas')?.entries.find(e=>e.id===raceId);
    if(!raceEntry || !Array.isArray(dossier.sections))continue;
    for(const section of dossier.sections){
      allItems.push({kind:'dossier',tome:tomeById.get('razas'),entry:raceEntry,section,
        searchable:[section.title,section.lead,...(section.paragraphs||[]),...(section.notes||[]),...(section.keywords||[]),...(section.records||[]).map(r=>r.title+' '+(r.detail||''))].join(' ')});
    }
  }
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’´]/g,"'");
  const readerLayer=$('#aet-reader-layer');
  let spreadIndex=0, spreadCount=1, pendingLastSpread=false, paginationTicket=0;
  const pageArtByRace={amarant:"pagina_amarant.webp",yugen:"pagina_yugen.webp",montaraces:"pagina_montaraces.webp",sinhair:"pagina_sinhair.webp",norin:"pagina_norin.webp",enanos:"pagina_enanos.webp",humanos:"pagina_humanos.webp",elfos:"pagina_altos_elfos.webp"};
  const artOrigin=(()=>{try{const base=root.dataset.aetAssetsBase||new URL('.',document.baseURI).href;return new URL('../',base).href;}
    catch(_err){return 'https://morpheus-eko.github.io/aeternalis/';}
  })();
  const artUrl=(name)=>name ? (/^(?:https?:|data:|blob:)/i.test(name)?name:new URL(name,artOrigin).href) : '';
  const codexArt=window.AET_CODEX_ART||null;
  // Una misma lámina identifica al tomo en el estante, el frontispicio y el cuaderno.
  // El encuadre se guarda por obra y no se aplica a los retratos ni a la anatomía.
  function print(id,caption,position='50% 50%',family='objetos'){
    return {path:'assets/explorador/'+family+'/exp-'+String(id).padStart(3,'0')+'.webp',caption,position};
  }
  const desk='assets/decoracion/escenas/dec-014-escritorio-mapas-pluma-turquesa.webp';
  const editions={
    razas:{folio:'I',path:'assets/decoracion/libros/dec-004-libro-ramas-raices-plateadas.webp',position:'50% 43%',caption:'El árbol de los linajes',
      lead:'Los relatos de cada pueblo se abren en apartados. Sus páginas reúnen las costumbres, los caminos y las memorias de sus habitantes.'},
    atlas:{folio:'II',...print(2,'Carta de los Vientos Antiguos'),
      lead:'Elige un reino en el índice para recorrer sus regiones y localidades. Los emblemas de las ciudades te guiarán también en el Supermapa.'},
    bestiario:{folio:'III',...print(123,'Guardián de los helechos negros','50% 35%','fauna'),
      lead:'El índice separa las criaturas por territorio y hábitat. En sus fichas encontrarás las observaciones de quienes siguieron sus huellas.'},
    medicina:{folio:'IV',...print(21,'Frasco de la Rama Persistente','50% 49%'),
      lead:'Los primeros folios comparan la anatomía de los pueblos. El Herbario reúne en un libro propio las plantas y los apuntes de campo.'},
    personajes:{folio:'V',path:desk,position:'50% 62%',caption:'La pluma del cronista',
      lead:'Estas crónicas se abren con la voz de Ozma el Bardo. Sigue los nombres del índice para encontrar a los demás protagonistas de los relatos.'},
    mitologia:{folio:'VI',...print(33,'Patio de los Círculos Dorados','50% 53%','lugares'),
      lead:'El primer panteón abre el relato de los orígenes. Cada nombre del índice conduce a una tradición y a los dominios de sus divinidades.'},
    historia:{folio:'VII',...print(16,'Libro de las Llaves Menores','50% 56%'),
      lead:'La cronología da paso a los pactos, las leyes y los conflictos que cambiaron el destino de los reinos.'},
    economia:{folio:'VIII',...print(3,'Equipo del Derrotero Inconcluso','50% 69%'),
      lead:'Las rutas unen puertos, talleres y mercados. Busca en el índice una región o un oficio para seguir el viaje de sus mercancías.'}
  };
  // Viñetas alegóricas. No identifican objetos de canon ni representan a sus portadores.
  const illuminations={
    atlas:{'explorar-territorios':print(3,'Cartas de navegación','50% 73%')},
    bestiario:{catalogo:print(134,'Ciervo de las astas del alba','50% 48%','fauna')},
    medicina:{enfermedades:print(20,'Frasco de la Escarcha Quieta')},
    personajes:{notables:print(1,'Códice de las Hojas Veladas'),ozma:print(37,'Antifaz de las Velas Tardías','50% 56%')},
    mitologia:{
      panteones:print(17,'Códice de la Figura Ardiente','50% 42%'),
      anue:print(22,'Alegoría del fuego'),nyeru:print(9,'Alegoría del agua','50% 37%'),
      rhoroe:print(25,'Alegoría de la tierra'),istak:print(14,'Alegoría del viento','50% 37%'),
      rhylan:print(13,'Alegoría del sol','50% 36%'),nyx:print(23,'Alegoría de la luna','50% 50%'),
      rowan:print(15,'Alegoría de la vida','50% 36%'),gea:print(10,'Alegoría del bosque','50% 37%'),
      eko:print(34,'Alegoría del caos'),nimue:print(1,'Alegoría de la sabiduría')
    },
    historia:{cronologia:print(1,'Códice de las Hojas Veladas'),alianzas:print(7,'Sortija del Pacto Carmesí'),
      leyes:{path:desk,caption:'Pluma y tintero',position:'50% 64%'},'confederacion-tres-hojas':print(27,'Sortija de las Hojas Claras')},
    economia:{rutas:print(2,'Carta de los Vientos Antiguos'),oficios:print(32,'Mecanismo de la Corona Fragmentada'),
      'isilme-artes':print(28,'Brazalete del Jardín Cerrado'),'red-intercambio':print(3,'Equipo del Derrotero Inconcluso','50% 69%')}
  };
  function setIllumination(node,work){
    node.style.setProperty('--aet-miniature','url("'+artUrl(work.path)+'")');
    node.style.setProperty('--aet-focus',work.position);
  }
  const themeArt={
    razas:{seal:'assets/codex/emblemas/silvestre_nudo_elfico_01.webp',plate:'assets/codex/esculturas/busto_alto_elfo_02.webp',divider:'assets/codex/separadores/silvestre_hojas_jade_01.webp',corner:'assets/codex/esquinas/hojas_derecha_01.webp',label:'Pueblos y linajes'},
    atlas:{seal:'assets/codex/astrolabios/brujula_vientos_01.webp',plate:'assets/naval/navegacion/mapa_busqueda_tesoro.webp',divider:'assets/codex/separadores/estrella_brujula_01.webp',corner:'assets/codex/esquinas/bronce_superior_derecha_01.webp',label:'Tierras y caminos'},
    bestiario:{seal:'assets/codex/emblemas/fauna_dragon_01.webp',plate:'assets/codex/esculturas/busto_bestial_generico_01.webp',divider:'assets/codex/separadores/craneo_plumas_01.webp',corner:'assets/codex/esquinas/gotica_craneo_ciervo_01.webp',label:'Huellas y criaturas'},
    medicina:{seal:'assets/codex/separadores/silvestre_flor_blanca_01.webp',plate:'assets/medicina/tomo-v02/portada_cuero_serpiente.webp',divider:'assets/codex/separadores/flor_lirio_01.webp',corner:'assets/codex/esquinas/bronce_superior_izquierda_01.webp',label:'Anatomía y remedios'},
    personajes:{seal:'assets/codex/emblemas/arcada_gotica_01.webp',plate:'assets/codex/esculturas/busto_guerrero_humano_01.webp',divider:'assets/codex/separadores/pluma_dorada_01.webp',corner:'assets/codex/esquinas/gotica_estrella_01.webp',label:'Vidas y nombres'},
    mitologia:{seal:'assets/codex/astrolabios/constelaciones_01.webp',plate:'assets/codex/astrolabios/circulo_estelar_01.webp',divider:'assets/codex/separadores/fases_lunares_01.webp',corner:'assets/codex/esquinas/gotica_luna_01.webp',label:'Los Aonen y sus cultos'},
    historia:{seal:'assets/codex/estandartes/castillo_01.webp',plate:'assets/codex/esculturas/estatua_cuervo_01.webp',divider:'assets/codex/separadores/runas_gema_central_01.webp',corner:'assets/codex/esquinas/gotica_libro_pluma_01.webp',label:'Reinos y acontecimientos'},
    economia:{seal:'assets/naval/norin/medallon_norin_gremio_comercio.webp',plate:'assets/codex/objetos/esfera_armilar_01.webp',divider:'assets/codex/separadores/libro_alas_01.webp',corner:'assets/codex/esquinas/bronce_inferior_derecha_01.webp',label:'Oficios y rutas'}
  };
  const artByRace={
    amarant:{seal:'assets/naval/amarant/medallon_amarant_jaguar.webp',plate:'assets/razas/imagenes/amarant.webp'},
    norin:{seal:'assets/naval/norin/medallon_norin_gremio_comercio.webp',plate:'assets/razas/imagenes/norin.webp'},
    sinhair:{seal:'assets/naval/sinhair/medallon_sinhair_arbol_mareas.webp',plate:'assets/razas/imagenes/sinhair.webp'},
    yugen:{seal:'assets/naval/yugen/emblema_yugen_luna_flores.webp',plate:'assets/razas/imagenes/yugen.webp'},
    montaraces:{seal:'assets/runas/general/emblema-runico-de-montanas-heladas.webp',plate:'assets/razas/imagenes/montaraces.webp'},
    enanos:{seal:'assets/codex/esculturas/busto_guerrero_enano_01.webp',plate:'assets/razas/imagenes/enanos.webp'},
    humanos:{seal:'assets/naval/humanos/medallon_humano_leon.webp',plate:'assets/razas/imagenes/humanos.webp'},
    elfos:{seal:'assets/naval/elficos/medallon_elfico_cisne_estelar.webp',plate:'assets/razas/imagenes/elfos.webp'}
  };
  const artByTopic={
    naval:{seal:'assets/naval/navegacion/brujula_mareas.webp',plate:'assets/naval/navegacion/icono_comercio_maritimo.webp',divider:'assets/codex/separadores/brujula_plumas_01.webp',label:'Mares y navegación'},
    war:{seal:'assets/codex/armamento/escudos/escudo_heraldico_arbol_dorado_01.webp',plate:'assets/codex/esculturas/busto_guerrero_humano_02.webp',divider:'assets/codex/separadores/runas_gema_central_01.webp',label:'Guerra y defensa'},
    forest:{seal:'assets/codex/emblemas/arbol_ancestral_01.webp',plate:'assets/codex/emblemas/silvestre_ciervo_01.webp',divider:'assets/codex/separadores/silvestre_hojas_jade_01.webp',label:'Bosques y criaturas'},
    medical:{seal:'assets/codex/separadores/silvestre_flor_blanca_01.webp',plate:'assets/medicina/tomo-v02/pagina_humanos.webp',divider:'assets/codex/separadores/flor_lirio_01.webp',label:'Salud y herbolaria'},
    arcane:{seal:'assets/codex/sellos/sello_arcano_01.webp',plate:'assets/codex/astrolabios/constelaciones_01.webp',divider:'assets/codex/separadores/fases_lunares_01.webp',label:'Ritos y arcanos'},
    market:{seal:'assets/naval/norin/medallon_norin_gremio_comercio.webp',plate:'assets/codex/objetos/pila_libros_01.webp',divider:'assets/codex/separadores/pluma_dorada_01.webp',label:'Comercio y gremios'}
  };
  function topicFor(entry,tome){
    if(!entry)return null;
    if(tome.id==='medicina')return 'medical';
    const name=normalize([entry.title,entry.keywords||'',entry.group||''].join(' '));
    if(/naval|maritim|marino|pirat|puerto|flota|astillero|pesquer|pesca|carta nautica|naveg|barco|navio|bahia|ensenada|riber/.test(name))return 'naval';
    if(/batalla|guerra|defensa|fortaleza|espada|armament|guerr|militar|guardia|castillo|huargo|forja/.test(name))return 'war';
    if(/bosque|selva|sinhair|veridia|narai|naturaleza|caza|cazador|herba|planta/.test(name))return 'forest';
    if(/medic|sanator|anatom|enferm|herid|pestil|remedio/.test(name))return 'medical';
    if(/dios|relig|culto|arcano|ritual|magia|divin|aonen|aehnir|cronologia|genesis/.test(name))return 'arcane';
    if(/comerc|gremio|econom|mercado|recurso|ruta comercial|finanza|contrato|produccion|banco/.test(name))return 'market';
    return null;
  }
  function entryArt(tome,entry){
    const base=themeArt[tome.id]||themeArt.historia;
    const race=tome.id==='razas'&&entry?artByRace[entry.id]:null;
    const topic=topicFor(entry,tome);
    const emphasis=tome.id==='razas' ? race : topic ? artByTopic[topic] : null;
    const mapTome=tome.id==='atlas' && entry?.atlasRealm==='bergheim' ? artByRace.montaraces :
      tome.id==='atlas' && entry?.atlasRealm==='amatsura'?artByRace.yugen :
      tome.id==='atlas' && entry?.atlasRealm==='elenya'?artByRace.amarant :
      tome.id==='atlas' && entry?.atlasRealm==='ennor'?artByRace.norin :
      tome.id==='atlas' && entry?.atlasRealm==='seriasak'?artByRace.sinhair : null;
    const combined={...base,...(mapTome||{}),...(emphasis||{})};
    // Láminas anatómicas ya existentes, una por raza, sin ilustraciones inventadas.
    if(tome.id==='medicina' && entry){
      const subject=(entry.title+' '+entry.id).toLowerCase();
      const illustrations=[
        [/amarant|amazona/, 'pagina_amarant.webp'],
        [/montara|bergheim/, 'pagina_montaraces.webp'],
        [/y[uūü]gen|amatsura/, 'pagina_yugen.webp'],
        [/sin.?hair|seriasak/, 'pagina_sinhair.webp'],
        [/n[oó]rin|medianos/, 'pagina_norin.webp'],
        [/enanos?|enana/, 'pagina_enanos.webp'],
        [/altos?.?elf|elfos?/, 'pagina_altos_elfos.webp'],
        [/humanos?|humana/, 'pagina_humanos.webp']
      ];
      const found=illustrations.find(([pattern])=>pattern.test(subject));
      if(found)combined.plate='assets/medicina/tomo-v02/'+found[1];
    }
    return combined;
  }
  function paintArt(tome,entry,dossier){
    const art=entryArt(tome,entry);
    const container=$('.aet-reader');
    const edition=editions[tome.id];
    if(edition)setIllumination(container,edition);
    container.classList.toggle('aet-reader--title-page',!entry);
    const set=(key,path)=>container.style.setProperty(key,path?`url("${artUrl(path)}")`:'none');
    set('--aet-chapter-crest',art.seal);set('--aet-chapter-corner',art.corner);
    set('--aet-chapter-divider',art.divider);
    // El pergamino es sólo una textura tenue: los motivos de cada hoja se eligen aparte.
    set('--aet-page-background','biblioteca/assets/ui/pergamino-envejecido.webp');
    set('--aet-page-emblem',art.seal);
    paintLeafArt(tome,entry,dossier);
    const dEmblem=$('#aet-dossier-emblem'),dOrnament=$('#aet-dossier-ornament');
    if(dEmblem){dEmblem.src=artUrl(art.seal);dEmblem.alt='';}
    if(dOrnament){dOrnament.src=artUrl(art.corner||art.divider);dOrnament.alt='';}
    const seal=$('#aet-art-index-seal');
    seal.onerror=()=>{seal.onerror=null;seal.src=imageUrl('books',tome.cover);};
    seal.src=artUrl(art.seal);seal.alt='';
    $('#aet-art-index-label').textContent=art.label||tome.name;
    $('#aet-art-divider').src=artUrl(art.divider||art.seal);
    const figure=$('#aet-art-chapter');
    const display=!entry?.image && !dossier && !(tome.id==='medicina' && entry?.id==='herbario');
    const work=entry?illuminations[tome.id]?.[entry.id]:edition;
    figure.classList.toggle('aet-art__chapter--illuminated',Boolean(work));
    figure.hidden=!display;
    if(display){
      let photo=art.plate;
      if(tome.id==='bestiario'&&entry?.region==='bergheim')photo='assets/codex/emblemas/silvestre_lobo_01.webp';
      if(tome.id==='bestiario'&&entry?.region==='yugen')photo='assets/codex/emblemas/silvestre_zorro_espiritual_01.webp';
      const plate=$('#aet-art-plate');
      plate.style.objectPosition=work?.position||'';
      plate.src=artUrl(work?.path||photo);
      plate.alt=work?'':'Ornamento de '+(art.label||tome.name);
      $('#aet-art-plate-caption').textContent=work?.caption||art.label||tome.name;
    }
  }

  // Arte marginal rotativo: una elección contextual por apartado y por hoja.
  // Todas las rutas proceden del catálogo existente en GitHub.
  // Las láminas anatómicas sólo aparecen al consultar anatomía, no en cada sección racial.
  const raceLeafArt={
    amarant:{
      portrait:'biblioteca/assets/dossiers/amarant-surkei.webp',
      crest:'assets/naval/amarant/medallon_amarant_jaguar.webp',
      society:'biblioteca/assets/dossiers/amarant-avari.webp',
      war:'assets/naval/amarant/mascaron_amarant_jaguar.webp',
      nature:'assets/codex/emblemas/silvestre_ciervo_01.webp',
      travel:'assets/naval/amarant/navio_amarant_asalto_selvatico.webp'
    },
    elfos:{
      portrait:'assets/codex/esculturas/busto_alto_elfo_02.webp',
      crest:'assets/naval/elficos/medallon_elfico_cisne_estelar.webp',
      society:'assets/codex/esculturas/busto_arquera_alto_elfo_01.webp',
      war:'assets/naval/elficos/mascaron_elfico_cisne.webp',
      nature:'assets/codex/emblemas/arbol_ancestral_01.webp',
      travel:'assets/naval/elficos/navio_elfico_cisne_lunar.webp'
    },
    enanos:{
      portrait:'assets/codex/esculturas/busto_guerrero_enano_01.webp',
      crest:'assets/codex/emblemas/arcada_gotica_01.webp',
      society:'assets/codex/esculturas/busto_guerrero_enano_02.webp',
      war:'assets/codex/armamento/escudos/escudo_heraldico_arbol_dorado_01.webp',
      nature:'assets/codex/objetos/linterna_magica_01.webp',
      travel:'assets/codex/objetos/esfera_armilar_01.webp'
    },
    humanos:{
      portrait:'assets/codex/esculturas/busto_guerrero_humano_01.webp',
      crest:'assets/naval/humanos/medallon_humano_leon.webp',
      society:'assets/codex/esculturas/busto_guerrero_humano_02.webp',
      war:'assets/codex/estandartes/castillo_01.webp',
      nature:'assets/codex/emblemas/castillo_01.webp',
      travel:'assets/naval/humanos/navio_humano_galeon_heraldico.webp'
    },
    montaraces:{
      portrait:'assets/naval/nordicos/busto_capitan_nordico.webp',
      crest:'assets/runas/general/emblema-runico-de-montanas-heladas.webp',
      society:'assets/naval/nordicos/medallon_nordico_cuervo.webp',
      war:'assets/naval/nordicos/hachas_cruzadas_nordicas.webp',
      nature:'assets/codex/emblemas/silvestre_lobo_01.webp',
      travel:'assets/naval/nordicos/navio_nordico_drakkar_vela_runica.webp'
    },
    norin:{
      portrait:'biblioteca/assets/dossiers/norin.webp',
      crest:'assets/naval/norin/medallon_norin_gremio_comercio.webp',
      society:'assets/codex/objetos/pila_libros_01.webp',
      war:'assets/naval/norin/timon_norin_bronce_mecanico.webp',
      nature:'assets/codex/emblemas/silvestre_flor_cristal_01.webp',
      travel:'assets/naval/norin/navio_norin_mercante_tecnificado.webp'
    },
    sinhair:{
      portrait:'biblioteca/assets/dossiers/sinhair.webp',
      crest:'assets/naval/sinhair/medallon_sinhair_arbol_mareas.webp',
      society:'assets/codex/emblemas/silvestre_arbol_raices_01.webp',
      war:'assets/naval/sinhair/mascaron_sinhair_ciervo_vivo.webp',
      nature:'assets/codex/emblemas/silvestre_ciervo_01.webp',
      travel:'assets/naval/sinhair/navio_sinhair_bosque_vivo.webp'
    },
    yugen:{
      portrait:'biblioteca/assets/dossiers/yugen.webp',
      crest:'assets/naval/yugen/emblema_yugen_luna_flores.webp',
      society:'assets/naval/yugen/medallon_yugen_crisantemo_olas.webp',
      war:'assets/naval/yugen/katanas_cruzadas_yugen.webp',
      nature:'assets/codex/emblemas/silvestre_zorro_espiritual_01.webp',
      travel:'assets/naval/yugen/navio_yugen_japones_cubierta_abierta.webp'
    }
  };

  // v1.4.4 · Escenas de página derivadas del catálogo ilustrado del repositorio.
  // Sólo reutilizamos materiales por civilización; el Nórin felino fue descartado.
  const codexPageScenes={"amarant":["assets/codex/ilustraciones-v144/amarant/lamina_10_03.webp","assets/codex/ilustraciones-v144/amarant/lamina_12_07.webp","assets/codex/ilustraciones-v144/amarant/lamina_19_06.webp","assets/codex/ilustraciones-v144/amarant/pagina_05.webp","assets/codex/ilustraciones-v144/amarant/pagina_17.webp","assets/codex/ilustraciones-v144/amarant/pagina_21.webp","assets/codex/ilustraciones-v144/amarant/pagina_23.webp","assets/codex/ilustraciones-v144/amarant/pagina_29.webp","assets/codex/ilustraciones-v144/amarant/pagina_30.webp"],"bergheim":["assets/codex/ilustraciones-v144/bergheim/lamina_10_01.webp","assets/codex/ilustraciones-v144/bergheim/lamina_19_08.webp","assets/codex/ilustraciones-v144/bergheim/pagina_00.webp","assets/codex/ilustraciones-v144/bergheim/pagina_01.webp","assets/codex/ilustraciones-v144/bergheim/pagina_15.webp","assets/codex/ilustraciones-v144/bergheim/pagina_16.webp","assets/codex/ilustraciones-v144/bergheim/pagina_18.webp","assets/codex/ilustraciones-v144/bergheim/pagina_28.webp","assets/codex/ilustraciones-v144/bergheim/pagina_31.webp","assets/codex/ilustraciones-v144/bergheim/pagina_32.webp","assets/codex/ilustraciones-v144/bergheim/pagina_33.webp","assets/codex/ilustraciones-v144/bergheim/pagina_35.webp","assets/codex/ilustraciones-v144/bergheim/pagina_37.webp","assets/codex/ilustraciones-v144/bergheim/pagina_38.webp","assets/codex/ilustraciones-v144/bergheim/pagina_40.webp","assets/codex/ilustraciones-v144/bergheim/pagina_41.webp"],"elfos":["assets/codex/ilustraciones-v144/elfos/lamina_08_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_03.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_05.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_06.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_07.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_08.webp","assets/codex/ilustraciones-v144/elfos/lamina_10_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_10_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_12_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_19_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_22_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_22_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_22_03.webp","assets/codex/ilustraciones-v144/elfos/lamina_22_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_03.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_05.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_06.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_07.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_08.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_03.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_05.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_06.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_07.webp","assets/codex/ilustraciones-v144/elfos/lamina_26_08.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_03.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_05.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_06.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_07.webp","assets/codex/ilustraciones-v144/elfos/lamina_34_08.webp","assets/codex/ilustraciones-v144/elfos/pagina_03.webp","assets/codex/ilustraciones-v144/elfos/pagina_04.webp","assets/codex/ilustraciones-v144/elfos/pagina_06.webp","assets/codex/ilustraciones-v144/elfos/pagina_09.webp","assets/codex/ilustraciones-v144/elfos/pagina_14.webp","assets/codex/ilustraciones-v144/elfos/pagina_25.webp"],"enanos":["assets/codex/ilustraciones-v144/enanos/lamina_10_05.webp","assets/codex/ilustraciones-v144/enanos/lamina_12_02.webp","assets/codex/ilustraciones-v144/enanos/lamina_19_02.webp","assets/codex/ilustraciones-v144/enanos/pagina_27.webp","assets/codex/ilustraciones-v144/enanos/pagina_44.webp","assets/codex/ilustraciones-v144/enanos/pagina_47.webp","assets/codex/ilustraciones-v144/enanos/pagina_54.webp"],"hobbits":["assets/codex/ilustraciones-v144/hobbits/lamina_12_04.webp"],"humanos":["assets/codex/ilustraciones-v144/humanos/lamina_10_06.webp","assets/codex/ilustraciones-v144/humanos/lamina_12_03.webp","assets/codex/ilustraciones-v144/humanos/lamina_19_03.webp","assets/codex/ilustraciones-v144/humanos/pagina_07.webp","assets/codex/ilustraciones-v144/humanos/pagina_13.webp","assets/codex/ilustraciones-v144/humanos/pagina_20.webp"],"norin":["assets/codex/ilustraciones-v144/norin/lamina_12_08.webp","assets/codex/ilustraciones-v144/norin/lamina_19_07.webp","assets/codex/ilustraciones-v144/norin/pagina_45.webp","assets/codex/ilustraciones-v144/norin/pagina_52.webp"],"sinhair":["assets/codex/ilustraciones-v144/sinhair/lamina_10_07.webp","assets/codex/ilustraciones-v144/sinhair/lamina_12_05.webp","assets/codex/ilustraciones-v144/sinhair/lamina_19_05.webp","assets/codex/ilustraciones-v144/sinhair/pagina_46.webp","assets/codex/ilustraciones-v144/sinhair/pagina_48.webp","assets/codex/ilustraciones-v144/sinhair/pagina_49.webp","assets/codex/ilustraciones-v144/sinhair/pagina_53.webp"],"yugen":["assets/codex/ilustraciones-v144/yugen/lamina_10_08.webp","assets/codex/ilustraciones-v144/yugen/lamina_12_06.webp","assets/codex/ilustraciones-v144/yugen/lamina_19_04.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_01.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_02.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_03.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_04.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_05.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_06.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_07.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_08.webp"]};
  const codexScenePriorities={"bergheim":{"intro":["assets/codex/ilustraciones-v144/bergheim/pagina_33.webp","assets/codex/ilustraciones-v144/bergheim/pagina_16.webp"],"politica":["assets/codex/ilustraciones-v144/bergheim/pagina_33.webp","assets/codex/ilustraciones-v144/bergheim/pagina_38.webp","assets/codex/ilustraciones-v144/bergheim/pagina_40.webp"],"militar":["assets/codex/ilustraciones-v144/bergheim/lamina_10_01.webp","assets/codex/ilustraciones-v144/bergheim/pagina_35.webp"],"ritual":["assets/codex/ilustraciones-v144/bergheim/pagina_00.webp","assets/codex/ilustraciones-v144/bergheim/pagina_35.webp"],"oficios":["assets/codex/ilustraciones-v144/bergheim/pagina_18.webp","assets/codex/ilustraciones-v144/bergheim/pagina_28.webp"],"territorio":["assets/codex/ilustraciones-v144/bergheim/pagina_01.webp","assets/codex/ilustraciones-v144/bergheim/pagina_15.webp"],"sociedad":["assets/codex/ilustraciones-v144/bergheim/pagina_16.webp","assets/codex/ilustraciones-v144/bergheim/pagina_41.webp"]},"amarant":{"intro":["assets/codex/ilustraciones-v144/amarant/pagina_17.webp","assets/codex/ilustraciones-v144/amarant/lamina_12_07.webp"],"politica":["assets/codex/ilustraciones-v144/amarant/pagina_05.webp","assets/codex/ilustraciones-v144/amarant/pagina_21.webp"],"militar":["assets/codex/ilustraciones-v144/amarant/lamina_10_03.webp","assets/codex/ilustraciones-v144/amarant/pagina_05.webp"],"ritual":["assets/codex/ilustraciones-v144/amarant/pagina_23.webp","assets/codex/ilustraciones-v144/amarant/pagina_21.webp"],"oficios":["assets/codex/ilustraciones-v144/amarant/pagina_23.webp","assets/codex/ilustraciones-v144/amarant/pagina_21.webp"],"territorio":["assets/codex/ilustraciones-v144/amarant/pagina_17.webp","assets/codex/ilustraciones-v144/amarant/pagina_29.webp"],"sociedad":["assets/codex/ilustraciones-v144/amarant/pagina_29.webp","assets/codex/ilustraciones-v144/amarant/pagina_23.webp"]},"elfos":{"intro":["assets/codex/ilustraciones-v144/elfos/pagina_04.webp","assets/codex/ilustraciones-v144/elfos/pagina_14.webp"],"politica":["assets/codex/ilustraciones-v144/elfos/lamina_22_02.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_02.webp"],"militar":["assets/codex/ilustraciones-v144/elfos/lamina_08_04.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_04.webp"],"ritual":["assets/codex/ilustraciones-v144/elfos/pagina_06.webp","assets/codex/ilustraciones-v144/elfos/lamina_08_03.webp"],"oficios":["assets/codex/ilustraciones-v144/elfos/pagina_09.webp","assets/codex/ilustraciones-v144/elfos/lamina_22_03.webp"],"territorio":["assets/codex/ilustraciones-v144/elfos/pagina_14.webp","assets/codex/ilustraciones-v144/elfos/pagina_03.webp"],"sociedad":["assets/codex/ilustraciones-v144/elfos/lamina_08_01.webp","assets/codex/ilustraciones-v144/elfos/lamina_24_07.webp"]},"enanos":{"intro":["assets/codex/ilustraciones-v144/enanos/pagina_27.webp","assets/codex/ilustraciones-v144/enanos/lamina_12_02.webp"],"politica":["assets/codex/ilustraciones-v144/enanos/pagina_44.webp","assets/codex/ilustraciones-v144/enanos/pagina_47.webp"],"militar":["assets/codex/ilustraciones-v144/enanos/pagina_54.webp","assets/codex/ilustraciones-v144/enanos/lamina_12_02.webp"],"ritual":["assets/codex/ilustraciones-v144/enanos/pagina_47.webp","assets/codex/ilustraciones-v144/enanos/pagina_44.webp"],"oficios":["assets/codex/ilustraciones-v144/enanos/pagina_54.webp","assets/codex/ilustraciones-v144/enanos/pagina_47.webp"],"territorio":["assets/codex/ilustraciones-v144/enanos/pagina_27.webp","assets/codex/ilustraciones-v144/enanos/pagina_44.webp"],"sociedad":["assets/codex/ilustraciones-v144/enanos/pagina_47.webp","assets/codex/ilustraciones-v144/enanos/pagina_54.webp"]},"humanos":{"intro":["assets/codex/ilustraciones-v144/humanos/pagina_13.webp","assets/codex/ilustraciones-v144/humanos/lamina_12_03.webp"],"politica":["assets/codex/ilustraciones-v144/humanos/pagina_07.webp","assets/codex/ilustraciones-v144/humanos/pagina_20.webp"],"militar":["assets/codex/ilustraciones-v144/humanos/lamina_10_06.webp","assets/codex/ilustraciones-v144/humanos/pagina_07.webp"],"ritual":["assets/codex/ilustraciones-v144/humanos/pagina_20.webp","assets/codex/ilustraciones-v144/humanos/pagina_07.webp"],"oficios":["assets/codex/ilustraciones-v144/humanos/pagina_13.webp","assets/codex/ilustraciones-v144/humanos/pagina_20.webp"],"territorio":["assets/codex/ilustraciones-v144/humanos/lamina_10_06.webp","assets/codex/ilustraciones-v144/humanos/pagina_13.webp"],"sociedad":["assets/codex/ilustraciones-v144/humanos/pagina_13.webp","assets/codex/ilustraciones-v144/humanos/pagina_07.webp"]},"norin":{"intro":["assets/codex/ilustraciones-v144/norin/pagina_45.webp","assets/codex/ilustraciones-v144/norin/pagina_52.webp"],"politica":["assets/codex/ilustraciones-v144/norin/lamina_19_07.webp","assets/codex/ilustraciones-v144/norin/pagina_45.webp"],"militar":["assets/codex/ilustraciones-v144/norin/pagina_52.webp","assets/codex/ilustraciones-v144/norin/pagina_45.webp"],"ritual":["assets/codex/ilustraciones-v144/norin/lamina_19_07.webp","assets/codex/ilustraciones-v144/norin/pagina_45.webp"],"oficios":["assets/codex/ilustraciones-v144/norin/pagina_45.webp","assets/codex/ilustraciones-v144/norin/pagina_52.webp"],"territorio":["assets/codex/ilustraciones-v144/norin/pagina_52.webp","assets/codex/ilustraciones-v144/norin/lamina_19_07.webp"],"sociedad":["assets/codex/ilustraciones-v144/norin/pagina_45.webp","assets/codex/ilustraciones-v144/norin/pagina_52.webp"]},"sinhair":{"intro":["assets/codex/ilustraciones-v144/sinhair/pagina_48.webp","assets/codex/ilustraciones-v144/sinhair/pagina_46.webp"],"politica":["assets/codex/ilustraciones-v144/sinhair/pagina_46.webp","assets/codex/ilustraciones-v144/sinhair/pagina_48.webp"],"militar":["assets/codex/ilustraciones-v144/sinhair/pagina_49.webp","assets/codex/ilustraciones-v144/sinhair/lamina_10_07.webp"],"ritual":["assets/codex/ilustraciones-v144/sinhair/pagina_53.webp","assets/codex/ilustraciones-v144/sinhair/pagina_46.webp"],"oficios":["assets/codex/ilustraciones-v144/sinhair/pagina_48.webp","assets/codex/ilustraciones-v144/sinhair/pagina_46.webp"],"territorio":["assets/codex/ilustraciones-v144/sinhair/pagina_48.webp","assets/codex/ilustraciones-v144/sinhair/pagina_49.webp"],"sociedad":["assets/codex/ilustraciones-v144/sinhair/pagina_46.webp","assets/codex/ilustraciones-v144/sinhair/pagina_53.webp"]},"yugen":{"intro":["assets/codex/ilustraciones-v144/yugen/lamina_42_01.webp","assets/codex/ilustraciones-v144/yugen/lamina_10_08.webp"],"politica":["assets/codex/ilustraciones-v144/yugen/lamina_42_01.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_02.webp"],"militar":["assets/codex/ilustraciones-v144/yugen/lamina_42_02.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_08.webp"],"ritual":["assets/codex/ilustraciones-v144/yugen/lamina_42_03.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_04.webp"],"oficios":["assets/codex/ilustraciones-v144/yugen/lamina_42_05.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_07.webp"],"territorio":["assets/codex/ilustraciones-v144/yugen/lamina_42_01.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_06.webp"],"sociedad":["assets/codex/ilustraciones-v144/yugen/lamina_42_06.webp","assets/codex/ilustraciones-v144/yugen/lamina_42_08.webp"]},"hobbits":{"intro":["assets/codex/ilustraciones-v144/hobbits/lamina_12_04.webp"],"sociedad":["assets/codex/ilustraciones-v144/hobbits/lamina_12_04.webp"],"oficios":["assets/codex/ilustraciones-v144/hobbits/lamina_12_04.webp"]}};
  const codexSceneAliases={
    montaraces:'bergheim',bergheim:'bergheim',
    elenya:'amarant',amarant:'amarant',
    isilme:'elfos',elfos:'elfos',
    kargast:'enanos',enanos:'enanos',
    avalon:'humanos',humanos:'humanos',
    seriasak:'sinhair',sinhair:'sinhair',
    amatsura:'yugen',yugen:'yugen',
    norin:'norin',hobbits:'hobbits'
  };
  function codexSceneRace(tome,entry){
    if(!entry || !tome)return null;
    const raw=tome.id==='razas'?entry.id:(entry.atlasRealm||entry.region||'');
    const key=String(raw||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
    return codexSceneAliases[key]||null;
  }
  function codexSceneTopic(section,entry,tome){
    const raw=String(section?.id||topicFor(entry,tome)||'resumen').normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'').toLowerCase();
    if(/gobierno|clanes|alianza|personajes|lifsatt/.test(raw))return 'politica';
    if(/armamento|surkei|guerra|militar/.test(raw))return 'militar';
    if(/religion|kuro|avari|rito|peste/.test(raw))return 'ritual';
    if(/economia|navegacion|oficio|comercio/.test(raw))return 'oficios';
    if(/territorio|localidad|origen|lugar|paisaje/.test(raw))return 'territorio';
    if(/cultura|fauna|monturas|costumbre|sociedad/.test(raw))return 'sociedad';
    return 'intro';
  }
  // v1.4.9: pliegos respirados. Una lámina completa cada tres hojas,
  // alternada con pergamino y assets marginales. Sin repetición consecutiva.
  function paintSceneArt(tome,entry,section,reader){
    const race=codexSceneRace(tome,entry);
    const all=race?codexPageScenes[race]:null;
    const isAnatomy=section?.id==='anatomia';
    const anatomySheet=isAnatomy&&tome?.id==='razas'&&entry&&pageArtByRace[entry.id]
      ?'assets/medicina/tomo-v02/'+pageArtByRace[entry.id]:null;
    const topic=codexSceneTopic(section,entry,tome);
    const favorites=all&&!isAnatomy?[...new Set((codexScenePriorities[race]||{})[topic]||[])]:[];
    // Las láminas de anatomía son páginas enteras; nunca miniaturas de esquina.
    const scenes=anatomySheet?[anatomySheet]:(all&&!isAnatomy?[...new Set([...favorites,...all])]:[]);
    const others=scenes.filter(path=>!favorites.includes(path));
    const oneLeaf=window.matchMedia('(max-width:730px)').matches;
    const first=spreadIndex*(oneLeaf?1:2);
    // La misma ficha recupera las mismas imágenes al volver a ella.
    const salt=[race,tome?.id,entry?.id,section?.id].join(':')
      .split('').reduce((hash,char)=>((hash*33)^char.charCodeAt(0))>>>0,5381);
    const fullPageFor=(leafNumber)=>{
      if(!scenes.length)return null;
      // La lámina médica completa aparece una sola vez al iniciar anatomía.
      // Las siguientes hojas dejan respirar al texto y no repiten el marco.
      if(anatomySheet)return leafNumber===0?anatomySheet:null;
      // 0: imagen, 1-2: pergamino; 3: imagen, 4-5: pergamino.
      // En escritorio: primer pliego (imagen + adorno), segundo (adorno + imagen),
      // tercero (dos pergaminos). En móvil progresa de a una hoja.
      const pos=leafNumber%6;
      if(pos!==0&&pos!==3)return null;
      const slot=Math.floor(leafNumber/6)*2+(pos===3?1:0);
      if(favorites.length && (slot%2===0||!others.length)){
        return favorites[(Math.floor(slot/2)+salt)%favorites.length];
      }
      const pool=others.length?others:scenes;
      return pool[(Math.floor(slot/2)+salt)%pool.length];
    };
    const left=fullPageFor(first);
    const right=fullPageFor(first+1);
    reader.classList.remove('aet-reader--scene');
    reader.classList.toggle('aet-reader--full-page-art',scenes.length>0);
    reader.classList.toggle('aet-reader--anatomy-sheet',Boolean(anatomySheet));
    const set=(key,path)=>reader.style.setProperty(key,path?'url("'+artUrl(path)+'")':'none');
    set('--aet-page-scene-left',left);
    set('--aet-page-scene-right',right);
    const drawPlate=(side,path)=>{
      const leaf=reader.querySelector('.aet-reader__page--'+side);
      if(!leaf)return;
      let img=leaf.querySelector(':scope > .aet-reader__full-page-art');
      if(!img){
        img=document.createElement('img');
        img.className='aet-reader__full-page-art';
        img.setAttribute('alt','');
        img.setAttribute('aria-hidden','true');
        img.draggable=false;
        img.onerror=()=>{img.hidden=true;leaf.classList.remove('aet-reader__page--has-plate');};
        img.decoding='async';
        leaf.prepend(img);
      }
      leaf.classList.toggle('aet-reader__page--has-plate',Boolean(path));
      if(path){
        const url=artUrl(path);
        if(img.getAttribute('src')!==url){img.hidden=false;img.src=url;}
      }else{
        img.hidden=true;
        img.removeAttribute('src');
      }
    };
    drawPlate('left',left);
    drawPlate('right',right);
  }

  // v1.4.5: ajuste visual de escala y contraste por civilización.
  const raceVisualTuning={
    amarant:{illustrationWidth:'34%',illustrationHeight:'48%',illustrationOpacity:.21,sceneHeight:'97%',sceneTablet:'91%',sceneMobile:'86%',sceneOpacity:.24,sceneMarginOpacity:.12},
    elfos:{illustrationWidth:'34%',illustrationHeight:'48%',illustrationOpacity:.22,sceneHeight:'98%',sceneTablet:'92%',sceneMobile:'86%',sceneOpacity:.24,sceneMarginOpacity:.12},
    enanos:{illustrationWidth:'33%',illustrationHeight:'46%',illustrationOpacity:.24,sceneHeight:'97%',sceneTablet:'91%',sceneMobile:'85%',sceneOpacity:.25,sceneMarginOpacity:.13},
    humanos:{illustrationWidth:'34%',illustrationHeight:'48%',illustrationOpacity:.21,sceneHeight:'98%',sceneTablet:'92%',sceneMobile:'86%',sceneOpacity:.23,sceneMarginOpacity:.12},
    bergheim:{illustrationWidth:'33%',illustrationHeight:'47%',illustrationOpacity:.23,sceneHeight:'98%',sceneTablet:'92%',sceneMobile:'86%',sceneOpacity:.24,sceneMarginOpacity:.13},
    norin:{illustrationWidth:'37%',illustrationHeight:'53%',illustrationOpacity:.25,sceneHeight:'110%',sceneTablet:'103%',sceneMobile:'96%',sceneOpacity:.26,sceneMarginOpacity:.14},
    sinhair:{illustrationWidth:'36%',illustrationHeight:'51%',illustrationOpacity:.24,sceneHeight:'106%',sceneTablet:'100%',sceneMobile:'94%',sceneOpacity:.25,sceneMarginOpacity:.14},
    yugen:{illustrationWidth:'38%',illustrationHeight:'54%',illustrationOpacity:.26,sceneHeight:'114%',sceneTablet:'106%',sceneMobile:'98%',sceneOpacity:.26,sceneMarginOpacity:.15},
    hobbits:{illustrationWidth:'34%',illustrationHeight:'48%',illustrationOpacity:.22,sceneHeight:'98%',sceneTablet:'92%',sceneMobile:'87%',sceneOpacity:.23,sceneMarginOpacity:.12}
  };
  function paintRaceVisualTuning(tome,entry,reader){
    const key=codexSceneRace(tome,entry);
    const tune=raceVisualTuning[key]||{
      illustrationWidth:'34%',illustrationHeight:'48%',illustrationOpacity:.22,
      sceneHeight:'98%',sceneTablet:'92%',sceneMobile:'86%',
      sceneOpacity:.24,sceneMarginOpacity:.12
    };
    const props={
      '--aet-page-illustration-width':tune.illustrationWidth,
      '--aet-page-illustration-height':tune.illustrationHeight,
      '--aet-page-illustration-opacity':String(tune.illustrationOpacity),
      '--aet-page-scene-height':tune.sceneHeight,
      '--aet-page-scene-height-tablet':tune.sceneTablet,
      '--aet-page-scene-height-mobile':tune.sceneMobile,
      '--aet-page-scene-opacity':String(tune.sceneOpacity),
      '--aet-page-scene-margin-opacity':String(tune.sceneMarginOpacity)
    };
    Object.entries(props).forEach(([name,value])=>reader.style.setProperty(name,value));
  }

  function paintLeafArt(tome,entry,dossier){
    const reader=$('.aet-reader');
    if(!reader || !tome)return;
    paintRaceVisualTuning(tome,entry,reader);
    const primary=entryArt(tome,entry);
    const race=tome.id==='razas'&&entry?raceLeafArt[entry.id]:null;
    const section=dossier?.sections?.find(s=>s.id===activeDossierSection);
    const topic=section?.id||topicFor(entry,tome)||'resumen';
    const anatomy=race&&pageArtByRace[entry.id]?
      'assets/medicina/tomo-v02/'+pageArtByRace[entry.id]:null;
    let artList;
    if(race){
      const base=[race.portrait,race.crest,race.society,race.nature];
      if(topic==='anatomia')artList=[anatomy,race.portrait,race.society,race.crest];
      else if(/gobierno|personajes|clanes|lifsatt|alianzas/.test(topic))
        artList=[race.crest,race.portrait,race.society,primary.divider];
      else if(/armamento|surkei|war/.test(topic))
        artList=[race.war,race.crest,race.portrait,primary.divider];
      else if(/avari|fauna|monturas|cultura|religion|kuro|arcane/.test(topic))
        artList=[race.nature,race.society,race.crest,race.portrait];
      else if(/economia|navegacion|naval|market/.test(topic))
        artList=[race.travel,race.crest,race.society,primary.seal];
      else if(/territorios|localidades|origen|forest/.test(topic))
        artList=[race.society,race.nature,race.crest,race.portrait];
      else artList=base;
    }else{
      artList=[primary.plate,primary.seal,primary.divider,primary.corner];
    }
    paintSceneArt(tome,entry,section,reader);
    const pool=[...new Set(artList.filter(Boolean))];
    if(!pool.length)return;
    // La elección es estable: al regresar al mismo pliego aparecen los mismos adornos.
    // En una pantalla estrecha, una hoja es un paso de lectura.
    const oneLeaf=window.matchMedia('(max-width:730px)').matches;
    const first=spreadIndex*(oneLeaf?1:2);
    const set=(name,path)=>reader.style.setProperty(name,'url("'+artUrl(path)+'")');
    set('--aet-page-illustration-left',pool[first%pool.length]);
    set('--aet-page-illustration-right',pool[(first+1)%pool.length]);
  }

  function renderFullBlocks(entry){
    const target=$('#aet-reader-blocks');target.replaceChildren();
    const blocks=entry?.blocks||[];
    target.hidden=!blocks.length;
    if(!blocks.length)return;
    for(const block of blocks){
      const content=String(block?.text||'').trim();if(!content)continue;
      if(block.type==='h')target.append(el('h3','aet-reader__section-heading',content));
      else if(block.type==='quote')target.append(el('blockquote','aet-reader__field-quote',content));
      else target.append(el('p','aet-reader__block-p',content));
    }
  }

  const searchBox=$('#aet-search-input');
  const resultsPanel=$('#aet-search-results');
  const searchTome=$('#aet-search-tome');
  const concordances=data.concordances||{};
  let currentTome=null;
  let currentIndex=-1;
  let activeDossierSection='resumen';
  let bestiaryRegion='todos',bestiaryVolume='todos',bestiaryQuery='';
  let catalogCategory='todos',catalogQuery='';
  let atlasRealm='todos',atlasKind='todos',atlasQuery='';
  let economyRealm='todos',economySector='todos',economyQuery='';
  let selectedSearchTome='todos';
  let readerTab='indice';
  const storageKey='aeternalis:biblioteca:lector:v1';
  const emptyJournal=()=>({bookmarks:[],recent:[],seen:[],resume:{},notes:{}});
  function loadJournal(){
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(!saved || typeof saved!=='object')return emptyJournal();
      return {
        bookmarks:Array.isArray(saved.bookmarks)?saved.bookmarks.filter(x=>typeof x==='string').slice(0,60):[],
        recent:Array.isArray(saved.recent)?saved.recent.filter(x=>typeof x==='string').slice(0,30):[],
        seen:Array.isArray(saved.seen)?saved.seen.filter(x=>typeof x==='string').slice(0,400):[],
        resume:saved.resume&&typeof saved.resume==='object'&&!Array.isArray(saved.resume)?saved.resume:{},
        notes:saved.notes&&typeof saved.notes==='object'&&!Array.isArray(saved.notes)?Object.fromEntries(Object.entries(saved.notes).filter(([key,val])=>typeof key==='string'&&key.length<201&&typeof val==='string').slice(0,120).map(([key,val])=>[key,val.slice(0,3000)])):{ }
      };
    }catch(_error){return emptyJournal();}
  }
  let journal=loadJournal();
  let journalPersistent=true;
  let lastReadingKey=null;
  let suppressReadingTrail=false;
  const readingTrail=[];
  function persistJournal(){
    try{localStorage.setItem(storageKey,JSON.stringify(journal));journalPersistent=true;}
    catch(_error){journalPersistent=false;}
  }
  function validReading(key){
    if(typeof key!=='string'||key.length>200)return null;
    const slash=key.indexOf('/');
    const entryRef=slash>=0?key.slice(0,slash):key;
    const section=slash>=0?key.slice(slash+1):null;
    const hit=findEntryLink(entryRef);
    if(!hit)return null;
    const dossier=getDossier(hit.tome,hit.entry);
    if(section && (!dossier || !dossier.sections.some(s=>s.id===section)))return null;
    return {...hit,section:section||null,key};
  }
  function currentReading(){
    const e=currentTome?.entries[currentIndex];
    if(!e)return null;
    const dossier=getDossier(currentTome,e);
    return `${currentTome.id}:${e.id}${dossier?'/'+activeDossierSection:''}`;
  }
  function trackReading(){
    const key=currentReading();
    if(!key || key===lastReadingKey)return;
    if(lastReadingKey && !suppressReadingTrail && validReading(lastReadingKey)){
      readingTrail.push(lastReadingKey);
      if(readingTrail.length>70)readingTrail.shift();
    }
    lastReadingKey=key;
    const hit=validReading(key);
    journal.recent=[key,...journal.recent.filter(x=>x!==key)].slice(0,30);
    const base=`${hit.tome.id}:${hit.entry.id}`;
    if(!journal.seen.includes(base))journal.seen.push(base);
    journal.resume[hit.tome.id]=key;
    persistJournal();
  }
  function showReading(key){
    const hit=validReading(key);if(!hit)return;
    readerTab='indice';
    openTome(hit.tome.id,hit.entry.id,hit.section||undefined);
  }
  function goBackReading(){
    let target;
    do{target=readingTrail.pop();}while(target && !validReading(target));
    if(!target)return;
    suppressReadingTrail=true;
    try{showReading(target);}finally{suppressReadingTrail=false;}
  }

  let previousFocus=null;
  let previousBodyOverflow="";
  // Foroactivo usa el dominio del foro; resolver assets contra el CDN del Códice.
  const assetBase=root.dataset.aetAssetsBase ? String(root.dataset.aetAssetsBase).replace(/\/?$/, '/') : '';
  const resolveAsset=(path)=>!path?'':/^(?:https?:|data:|blob:|\/\/)/i.test(path)?path:assetBase+String(path).replace(/^\.?\//,'');
  const imageUrl=(type,id)=>resolveAsset(`assets/${type}/${id}.webp`);

  const positions=[
    [28.2,29.1],[41.8,29.1],[56.1,29.1],[70.9,29.1],
    [27.7,50.1],[41.9,50.1],[56.3,50.1],[74.0,50.1]
  ];
  function coverButton(tome,i){
    const button=el('button','aet-book');
    const [x,y]=positions[i];
    button.style.left=x+'%';button.style.top=y+'%';
    button.setAttribute('aria-label',`Abrir ${tome.name}`);
    button.type='button';
    const img=el('img');img.src=imageUrl('books',tome.cover);img.alt='';img.loading='eager';img.decoding='async';
    const tooltip=el('span','aet-book__tooltip',tome.name);
    button.append(img,tooltip);
    button.addEventListener('click',()=>openTome(tome.id));
    return button;
  }
  function shelfButton(tome){
    const b=el('button','aet-shelf-item');b.type='button';
    const edition=editions[tome.id];
    b.dataset.tome=tome.id;
    if(edition)setIllumination(b,edition);
    const img=el('img','aet-shelf-item__mark');img.src=imageUrl('books',tome.cover);img.alt='';img.loading='lazy';
    const image=el('span','aet-shelf-item__scene');
    image.setAttribute('aria-hidden','true');
    image.append(img,el('span','aet-shelf-item__folio',edition?.folio||''));
    const wrapper=el('span','aet-shelf-item__copy');
    wrapper.append(el('strong','aet-shelf-item__title',tome.name),
      el('span','aet-shelf-item__sub',tome.id==='bestiario'?'Criaturas de Bergheim y Yūgen':tome.subtitle));
    b.append(image,wrapper);b.addEventListener('click',()=>openTome(tome.id));
    return b;
  }
  for(let i=0;i<data.tomes.length;i++){
    $('#aet-scene-books').append(coverButton(data.tomes[i],i));
    $('#aet-shelf').append(shelfButton(data.tomes[i]));
  }

  function findEntryLink(ref){
    const [tomeId,entryId]=String(ref).split(':');
    const tome=tomeById.get(tomeId);
    const i=tome?.entries.findIndex(e=>e.id===entryId)??-1;
    return i>=0 ? {tome,i,entry:tome.entries[i]} : null;
  }
  // La red solamente contiene enlaces documentados en las fichas y expedientes.
  // No se crean conexiones a partir de coincidencias nominales.
  const graphOut=new Map(),graphIn=new Map();
  function addCitedEdge(from,to){
    if(from===to || !findEntryLink(from) || !findEntryLink(to))return;
    if(!graphOut.has(from))graphOut.set(from,new Set());
    if(!graphIn.has(to))graphIn.set(to,new Set());
    graphOut.get(from).add(to);graphIn.get(to).add(from);
  }
  for(const tome of data.tomes)for(const entry of tome.entries){
    const from=`${tome.id}:${entry.id}`;
    for(const target of entry.links||[])addCitedEdge(from,target);
  }
  for(const [race,dossier] of Object.entries(dossiers))for(const section of dossier.sections||[]){
    const from=`razas:${race}`;
    for(const target of section.links||[])addCitedEdge(from,target);
    for(const record of section.records||[])if(record.ref)addCitedEdge(from,record.ref);
  }
  function nextCitations(key){return [...new Set([...(graphOut.get(key)||[]),...(graphIn.get(key)||[])])];}
  function shortestDocumentedRoute(start,targetTome,maxSteps=4){
    if(!start || !findEntryLink(start))return null;
    const queue=[[start]],seen=new Set([start]);
    for(let i=0;i<queue.length;i++){
      const path=queue[i],last=path[path.length-1];
      if(path.length>1 && last.startsWith(targetTome+':'))return path;
      if(path.length>maxSteps)continue;
      for(const next of nextCitations(last)){
        if(seen.has(next))continue;
        seen.add(next);queue.push([...path,next]);
      }
    }
    return null;
  }
  function linkedEntryButton(ref,label){
    const hit=findEntryLink(ref);if(!hit)return null;
    const b=el('button','aet-knowledge__link');b.type='button';
    b.append(el('span','',label||hit.entry.title),el('small','',hit.tome.short));
    b.title=`Leer ${hit.entry.title} (${hit.tome.name})`;
    b.addEventListener('click',()=>openTome(hit.tome.id,hit.entry.id));
    return b;
  }
  function renderKnowledge(){
    const panel=$('#aet-reader-connections');panel.hidden=readerTab!=='conexiones';
    if(panel.hidden)return;
    const graph=$('#aet-knowledge-graph'),route=$('#aet-knowledge-route');
    graph.replaceChildren();route.replaceChildren();
    const entry=currentTome?.entries[currentIndex];
    const chooser=$('#aet-knowledge-target');
    chooser.disabled=!entry;
    if(!entry){graph.append(el('p','aet-knowledge__empty','Selecciona una ficha desde el índice para consultar sus referencias.'));return;}
    const key=`${currentTome.id}:${entry.id}`;
    const output=[...(graphOut.get(key)||[])],input=[...(graphIn.get(key)||[])];
    for(const [title,refs] of [['Esta ficha remite a',output],['Otras fichas que la citan',input]]){
      const group=el('div','aet-knowledge__group');
      group.append(el('h4','',`${title} · ${refs.length}`));
      const grid=el('div','aet-knowledge__links');
      if(refs.length){
        let limit=Math.min(8,refs.length);
        const fill=()=>{grid.replaceChildren();for(const ref of refs.slice(0,limit)){const btn=linkedEntryButton(ref);if(btn)grid.append(btn);}};
        fill();
        if(refs.length>8){
          const more=el('button','aet-knowledge__more',`Mostrar ${refs.length-8} referencias adicionales`);
          more.type='button';more.addEventListener('click',()=>{limit=refs.length;fill();more.remove();});
          group.append(grid,more);
        }else group.append(grid);
      }else group.append(el('p','aet-knowledge__empty','No hay referencias expresas en esta dirección.'));
      graph.append(group);
    }
    if(!output.length&&!input.length)graph.append(el('p','aet-knowledge__empty','Esta ficha aún no tiene vínculos documentales con otras fichas.'));
    const target=chooser.value;
    if(!target || target===currentTome.id){
      route.append(el('p','aet-knowledge__empty','Selecciona otro tomo para buscar un itinerario.'));return;
    }
    const path=shortestDocumentedRoute(key,target);
    if(!path){
      route.append(el('p','aet-knowledge__empty','No existe un recorrido de hasta cuatro referencias documentadas hacia este tomo.'));return;
    }
    route.append(el('p','aet-knowledge__hint',`${path.length-1} enlace${path.length===2?'':'s'} documental${path.length===2?'':'es'} · pulsa cualquier ficha para abrirla.`));
    for(const [i,ref] of path.entries()){
      const node=linkedEntryButton(ref);if(!node)continue;
      node.classList.add('aet-knowledge__route-step');
      node.prepend(el('b','',String(i+1).padStart(2,'0')));
      if(i===0)node.setAttribute('aria-current','step');
      route.append(node);
      if(i<path.length-1)route.append(el('div','aet-knowledge__route-arrow','↓ referencia explícita'));
    }
  }
  function renderNotes(){
    const panel=$('#aet-reader-notes');panel.hidden=readerTab!=='notas';
    if(panel.hidden)return;
    const key=currentReading(),field=$('#aet-notes-text'),clear=$('#aet-notes-clear');
    field.disabled=!key;clear.disabled=!key;
    field.value=key?(journal.notes[key]||''):'';
    $('#aet-notes-status').textContent=key
      ? (journalPersistent?'Edición privada · guardado automático en este dispositivo.':'El navegador no permite persistir; las notas quedan disponibles esta sesión.')
      :'Selecciona un capítulo o apartado para escribir una nota.';
  }
  function cleanupImportedJournal(raw){
    const source=raw?.journal;
    if(raw?.schema!=='aeternalis-lector-v1' || !source || typeof source!=='object' || Array.isArray(source))throw Error('Formato de respaldo no reconocido.');
    const list=(items,limit)=>Array.isArray(items)?[...new Set(items.filter(x=>typeof x==='string'&&validReading(x)))].slice(0,limit):[];
    const resume={};
    if(source.resume && typeof source.resume==='object')for(const tome of data.tomes){
      const value=source.resume[tome.id];if(validReading(value)?.tome.id===tome.id)resume[tome.id]=value;
    }
    const notes={};
    if(source.notes && typeof source.notes==='object'&&!Array.isArray(source.notes))for(const [key,value] of Object.entries(source.notes)){
      if(Object.keys(notes).length>=120)break;
      if(validReading(key)&&typeof value==='string'&&value.trim())notes[key]=value.slice(0,3000);
    }
    return {bookmarks:list(source.bookmarks,60),recent:list(source.recent,30),seen:list(source.seen,400).map(x=>x.split('/')[0]),resume,notes};
  }
  function openTome(id,entryId,sectionId){
    const tome=tomeById.get(id);
    if(!tome) return;
    if(readerLayer.hidden){previousFocus=document.activeElement;previousBodyOverflow=document.body.style.overflow;}
    const changingTome=currentTome?.id!==id;
    readerTab='indice';
    currentTome=tome;
    if($('#aet-knowledge-target').value===id){
      const alternate=data.tomes.find(other=>other.id!==id);
      if(alternate)$('#aet-knowledge-target').value=alternate.id;
    }
    if(id==='atlas' && changingTome){atlasRealm='todos';atlasKind='todos';atlasQuery='';$('#aet-atlas-realm').value='todos';$('#aet-atlas-kind').value='todos';$('#aet-atlas-query').value='';}
    if(id==='economia' && changingTome){economyRealm='todos';economySector='todos';economyQuery='';$('#aet-economy-realm').value='todos';$('#aet-economy-sector').value='todos';$('#aet-economy-query').value='';}
    if(id==='bestiario'){bestiaryRegion='todos';bestiaryVolume='todos';bestiaryQuery='';$('#aet-bestiary-query').value='';$('#aet-bestiary-volume').value='todos';}
    if(id==='mitologia'||id==='personajes'){catalogCategory='todos';catalogQuery='';$('#aet-catalog-query').value='';}
    const pos=tome.entries.findIndex(e=>e.id===entryId);
    currentIndex=pos>=0?pos:-1;
    const entry=tome.entries[currentIndex];
    const d=getDossier(tome,entry);
    activeDossierSection=(d && d.sections.some(s=>s.id===sectionId))?sectionId:(d?.sections[0]?.id||'resumen');
    readerLayer.hidden=false;
    spreadIndex=0;pendingLastSpread=false;
    document.body.style.overflow='hidden';
    trackReading();
    renderReader();
    showMobile('reading');
    $('.aet-reader').focus();
    const hash=`#codex/${id}${entry?'/'+entry.id:''}${entry&&d&&activeDossierSection!=='resumen'?'/'+activeDossierSection:''}`;
    if(location.hash!==hash){try{history.replaceState(null,'',hash)}catch(_err){/* vista aislada sin URL navegable */}}
  }
  function closeReader(){
    if(readerLayer.hidden)return;
    showMobile('reading');
    readerLayer.hidden=true;
    document.body.style.overflow=previousBodyOverflow;
    currentTome=null;currentIndex=-1;
    if(location.hash.startsWith('#codex/')){try{history.replaceState(null,'',location.pathname+location.search)}catch(_err){}}
    previousFocus?.focus?.();
  }
  // El cuaderno se despliega sobre el libro. Ninguna hoja aloja el índice.
  function showMobile(view){
    const open=view==='index';
    const drawer=$('#aet-reader-drawer'),reader=$('.aet-reader');
    drawer.hidden=!open;
    reader.dataset.mobileView=open?'index':'reading';
    $('#aet-drawer-fab').setAttribute('aria-expanded',String(open));
    $('#aet-reader-mobile-toggle').textContent=open?'Cerrar cuaderno':'Cuaderno';
    $('#aet-reader-mobile-toggle').setAttribute('aria-expanded',String(open));
    $('#aet-reader-mobile-toggle').setAttribute('title',open?'Plegar menú flotante':'Abrir menú flotante de herramientas');
    $('#aet-reader-index').setAttribute('aria-expanded',String(open));
  }
  // CSS multicolumna distribuye los párrafos entre hojas de altura fija.
  // Las columnas tercera/cuarta pertenecen al pliego siguiente, sin scroll.
  function applySpread(){
    if(readerLayer.hidden || !currentTome)return;
    spreadIndex=Math.max(0,Math.min(spreadIndex,spreadCount-1));
    const book=$('#aet-reader-book'),flow=$('.aet-reader__flow-viewport > .aet-reader__article');
    if(!book||!flow)return;
    flow.style.transform='translate3d('+(-spreadIndex*book.clientWidth)+'px,0,0)';
    const leavesPerSpread=window.matchMedia('(max-width:730px)').matches?1:2;
    $('#aet-page-left').textContent=String(spreadIndex*leavesPerSpread+1);
    $('#aet-page-right').textContent=String(spreadIndex*leavesPerSpread+2);
    const entry=currentTome.entries[currentIndex],dossier=getDossier(currentTome,entry);
    paintLeafArt(currentTome,entry,dossier);
    const section=dossier?dossier.sections.findIndex(s=>s.id===activeDossierSection):-1;
    const hasNextSection=dossier && section<dossier.sections.length-1;
    $('#aet-prev').disabled=spreadIndex===0 && currentIndex===-1;
    $('#aet-next').disabled=spreadIndex>=spreadCount-1 && currentIndex===currentTome.entries.length-1 && !hasNextSection;
    const base=dossier?(dossier.race+' · '+(section+1)+' de '+dossier.sections.length):(currentTome.name+' · '+(currentIndex===-1?'Apertura':(currentIndex+1)+' de '+currentTome.entries.length));
    $('#aet-reader-position').textContent=base+' · Pliego '+(spreadIndex+1)+' de '+spreadCount;
  }
  function paginateBook(){
    if(readerLayer.hidden || !currentTome)return;
    const book=$('#aet-reader-book'),flow=$('.aet-reader__flow-viewport > .aet-reader__article');
    if(!book||!flow||!book.clientWidth)return;
    // El ancho visible de cada hoja es 1/2 del libro. El desbordamiento
    // horizontal de las columnas permite conocer el número real de hojas.
    const padding=parseFloat(getComputedStyle(book).getPropertyValue('--aet-leaf-pad'))||36;
    const leavesPerSpread=window.matchMedia('(max-width:730px)').matches?1:2;
    const pitch=book.clientWidth/leavesPerSpread;
    const totalPages=Math.max(1,Math.ceil((flow.scrollWidth+2*padding-1)/pitch));
    spreadCount=Math.max(1,Math.ceil(totalPages/leavesPerSpread));
    if(pendingLastSpread){spreadIndex=spreadCount-1;pendingLastSpread=false;}
    applySpread();
  }
  function schedulePagination(){
    const ticket=++paginationTicket;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(ticket===paginationTicket)paginateBook();
    }));
  }
  function moveReader(delta){
    if(!currentTome)return;
    if(delta>0 && spreadIndex<spreadCount-1){spreadIndex++;applySpread();return;}
    if(delta<0 && spreadIndex>0){spreadIndex--;applySpread();return;}
    const e=currentTome.entries[currentIndex],dossier=getDossier(currentTome,e);
    if(dossier){
      const ix=dossier.sections.findIndex(s=>s.id===activeDossierSection);
      const next=dossier.sections[ix+delta];
      if(next){
        activeDossierSection=next.id;
        spreadIndex=0;pendingLastSpread=delta<0;
        trackReading();renderReader();showMobile('reading');
        try{history.replaceState(null,'',`#codex/${currentTome.id}/${e.id}/${next.id}`)}catch(_err){}
        return;
      }
    }
    setArticle(currentIndex+delta,delta<0);
  }
  function setArticle(index,landOnLastDossier=false){
    if(!currentTome)return;
    currentIndex=Math.min(Math.max(index,-1),currentTome.entries.length-1);
    const e=currentTome.entries[currentIndex];
    const dossier=getDossier(currentTome,e);
    activeDossierSection=landOnLastDossier && dossier?dossier.sections.at(-1).id:(dossier?.sections[0]?.id||'resumen');
    readerTab='indice';
    spreadIndex=0;pendingLastSpread=landOnLastDossier;
    trackReading();
    renderReader();
    showMobile('reading');
    const suffix=dossier&&activeDossierSection!=='resumen'?'/'+activeDossierSection:'';
    try{history.replaceState(null,'',`#codex/${currentTome.id}${e?'/'+e.id+suffix:''}`)}catch(_err){}
  }
  const dossierStatusLabels={};
  function getDossier(t,e){return t?.id==='razas' && e ? dossiers[e.id]||null : null;}
  function isDossierEntry(t,e){return Boolean(getDossier(t,e));}
  function renderDossier(section,dossier){
    const hero=$('#aet-dossier-hero'),content=$('#aet-dossier-content');
    // La apertura conserva el retrato; los demás apartados son páginas de lectura,
    // sin repetir en cada pliego la presentación racial completa.
    hero.hidden=section.id!=='resumen';content.hidden=false;
    const img=$('#aet-dossier-portrait');
    img.src=resolveAsset(dossier.images[section.id] || dossier.images.primary || dossier.images.surkei || dossier.images.avari || '');
    img.alt='Retrato de '+dossier.race;
    $('#aet-dossier-section-title').textContent=section.title;
    $('#aet-dossier-hero-eyebrow').textContent='PUEBLOS DE '+(dossier.kingdom||'AETERNALIS').toUpperCase();
    $('#aet-dossier-hero-subtitle').textContent=dossier.subtitle||dossier.race;
    $('#aet-dossier-sections').setAttribute('aria-label','Apartados de '+dossier.race);
    $('#aet-dossier-status').textContent='';$('#aet-dossier-status').hidden=true;
    $('#aet-dossier-status').dataset.status=section.status;
    $('#aet-dossier-lead').textContent=section.lead;
    const paragraphs=$('#aet-dossier-paragraphs');paragraphs.replaceChildren();
    for(const p of section.paragraphs){paragraphs.append(el('p','',p));}
    const records=$('#aet-dossier-records');records.replaceChildren();records.hidden=!section.records.length;
    for(const record of section.records){
      const b=el('button','aet-dossier__record');b.type='button';
      const copy=el('span');copy.append(el('strong','',record.title),el('small','',record.detail||''));
      b.append(copy,el('span','aet-dossier__record-arrow','›'));
      const target=findEntryLink(record.ref);
      b.disabled=!target;
      if(target)b.addEventListener('click',()=>openTome(target.tome.id,target.entry.id));
      records.append(b);
    }
    const notes=$('#aet-dossier-notes');notes.replaceChildren();notes.hidden=true;
    const sources=$('#aet-dossier-sources');sources.replaceChildren();sources.hidden=true;
    const sectionButtons=$('#aet-dossier-sections');sectionButtons.replaceChildren();sectionButtons.hidden=false;
    for(const s of dossier.sections){
      const btn=el('button','aet-dossier__section-button');btn.type='button';
      const sym=el('span','aet-dossier__section-symbol',s.icon);
      const txt=el('span','',s.title);
      btn.append(sym,txt);btn.setAttribute('aria-pressed',String(s.id===section.id));
      btn.title=s.lead;
      btn.addEventListener('click',()=>{activeDossierSection=s.id;trackReading();renderReader();showMobile('reading');
        try{history.replaceState(null,'',`#codex/razas/${dossier.id}/${s.id}`)}catch(_err){}
      });
      sectionButtons.append(btn);
    }
  }
  function renderReadingNotebook(){
    const panel=$('#aet-reader-notebook');panel.replaceChildren();
    panel.hidden=!['guardados','recientes'].includes(readerTab);
    if(panel.hidden)return;
    const all=readerTab==='guardados'?journal.bookmarks:journal.recent;
    const valid=all.map(validReading).filter(Boolean);
    const intro=el('p','aet-notebook__intro',readerTab==='guardados'
      ?'Páginas conservadas en tu cuaderno de lectura.'
      :'Últimas fichas consultadas, de cualquier tomo.');
    panel.append(intro);
    if(!journalPersistent)panel.append(el('p','aet-notebook__warning','La conservación permanente no está disponible en este navegador; las marcas funcionarán solo durante esta sesión.'));
    if(!valid.length){
      panel.append(el('div','aet-notebook__empty',readerTab==='guardados'
        ?'Tu cuaderno está vacío. Abre una ficha y utiliza «Guardar página».'
        :'Aún no has consultado fichas.'));
      return;
    }
    for(const hit of valid){
      const line=el('div','aet-notebook__line');
      const b=el('button','aet-notebook__jump');b.type='button';
      const section=hit.section ? getDossier(hit.tome,hit.entry)?.sections.find(s=>s.id===hit.section) : null;
      b.append(el('strong','',hit.entry.title),el('small','',`${hit.tome.short}${section?' · '+section.title:''}`));
      b.addEventListener('click',()=>showReading(hit.key));
      line.append(b);
      if(readerTab==='guardados'){
        const remove=el('button','aet-notebook__remove','×');remove.type='button';
        remove.setAttribute('aria-label',`Eliminar marca: ${hit.entry.title}`);
        remove.title='Quitar del cuaderno';
        remove.addEventListener('click',()=>{
          journal.bookmarks=journal.bookmarks.filter(key=>key!==hit.key);
          persistJournal();renderReadingNotebook();updateReadingButtons();
        });
        line.append(remove);
      }
      panel.append(line);
    }
  }
  function updateReadingButtons(){
    const key=currentReading();
    const mark=$('#aet-reader-mark');
    mark.disabled=!key;
    const saved=key&&journal.bookmarks.includes(key);
    mark.setAttribute('aria-pressed',String(Boolean(saved)));
    mark.innerHTML=saved?'★ <span>Guardada</span>':'☆ <span>Guardar página</span>';
    const back=$('#aet-reader-back');
    back.disabled=!readingTrail.length;
    back.title=back.disabled?'Sin páginas anteriores':'Volver a la ficha visitada antes';
    const resume=$('#aet-reader-resume');
    const last=journal.resume[currentTome.id];
    const resumeHit=validReading(last);
    resume.hidden=Boolean(currentReading())||!resumeHit;
    if(resumeHit)resume.textContent=`↪ Continuar lectura: ${resumeHit.entry.title}`;
    for(const button of readerLayer.querySelectorAll('[data-reading-tab]')){
      const active=button.dataset.readingTab===readerTab;
      button.setAttribute('aria-pressed',String(active));
      // Actualizar etiquetas sin reemplazar iconos ornamentales.
      const label=button.querySelector('[data-tab-label]');
      if(!label)continue;
      if(button.dataset.readingTab==='guardados')label.textContent=`Marcas (${journal.bookmarks.length})`;
      if(button.dataset.readingTab==='recientes')label.textContent=`Recientes (${journal.recent.length})`;
      if(button.dataset.readingTab==='notas')label.textContent=journal.notes[currentReading()]?'Notas ✎':'Notas';
    }
    const visited=journal.seen.filter(x=>x.startsWith(currentTome.id+':')).length;
    $('#aet-reader-progress').textContent=`${visited} de ${currentTome.entries.length} fichas consultadas`;
  }
  function externalLink(path,label,cls){
    const link=el('a',cls,label);
    link.href=artUrl(path);link.target='_blank';link.rel='noopener noreferrer';
    return link;
  }
  // Los repertorios se consultan sólo al abrir su tomo. Si la red falla, el texto,
  // el enlace al libro o mapa y los iconos del índice siguen disponibles.
  const catalogs=new Map();
  function loadCatalog(path){
    if(typeof window.fetch!=='function')return Promise.resolve(null);
    if(!catalogs.has(path)){
      const request=window.fetch(artUrl(path)+'?v=1.5.0')
        .then(response=>response.ok?response.json():null)
        .catch(()=>null)
        .then(value=>{if(!value)catalogs.delete(path);return value;});
      catalogs.set(path,request);
    }
    return catalogs.get(path);
  }
  function vignette(asset,cls,alt=''){
    const path=asset?.path||asset?.image;
    if(!/^assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpe?g)$/i.test(path))return null;
    const frame=el('span',cls),windowEl=el('span','aet-crop');
    const image=el('img');
    image.loading=alt?'eager':'lazy';image.decoding='async';
    image.alt=alt;image.src=artUrl(path);
    // La ventana respeta las coordenadas naturales de las láminas compuestas.
    if(Array.isArray(asset.rect)){
      const [x,y,w,h]=asset.rect;
      if(!(w>0 && h>0 && x>=0 && y>=0 && x+w<=asset.width && y+h<=asset.height))return null;
      const size=Math.max(w,h);
      windowEl.style.width=(100*w/size)+'%';
      windowEl.style.height=(100*h/size)+'%';
      Object.assign(image.style,{
        position:'absolute',width:(100*asset.width/w)+'%',height:(100*asset.height/h)+'%',
        left:(-100*x/w)+'%',top:(-100*y/h)+'%'
      });
    }
    windowEl.append(image);frame.append(windowEl);
    return frame;
  }
  async function illustrateCities(tome,entry,mapLink){
    const catalog=await loadCatalog('data/atlas/arte-ciudades-v55.json');
    if(catalog?.schema!=='aeternalis-arte-ciudades-v1' || currentTome!==tome ||
       currentTome.entries[currentIndex]!==entry || (mapLink && !mapLink.isConnected))return;
    for(const mark of $('#aet-reader-chapters').querySelectorAll('img[data-place]')){
      const arms=vignette(catalog.places?.[mark.dataset.place]?.seal,'aet-arms aet-reader__chapter-icon');
      if(arms)mark.replaceWith(arms);
    }
    const place=entry?.placeId && catalog.places?.[entry.placeId];
    if(!place)return;
    mapLink.href=artUrl('supermapa.html?ciudad='+encodeURIComponent(entry.placeId));
    mapLink.textContent='Ver '+entry.title+' en el Supermapa ›';
    const arms=vignette(place.seal,'aet-arms',place.seal?.name);
    if(!arms || entry.image)return;
    const figure=$('#aet-city-armorial');
    const caption=el('figcaption');
    caption.append(el('small','','Emblema de '+entry.title),el('strong','',place.seal.name));
    const illustration=el('span','aet-city-armorial__art');
    if(/^assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpe?g)$/i.test(place.plate?.path) && place.plate.path!==place.seal.path){
      const plate=el('img','aet-city-armorial__plate');
      plate.src=artUrl(place.plate.path);plate.alt='';plate.loading='lazy';
      illustration.append(plate);
    }
    illustration.append(arms);
    if(/^#[\da-f]{6}$/i.test(place.accent))illustration.style.setProperty('--aet-heraldic-color',place.accent);
    figure.replaceChildren(illustration,caption);
    $('#aet-art-chapter').hidden=true;figure.hidden=false;
    schedulePagination();
  }
  const herbBook='herbario.html';
  const herbTitle='Herbario ilustrado';
  const herbSummary='51 láminas de flora y 16 fichas medicinales en un libro independiente.';
  async function illustrateHerbs(entry){
    const index=$('#aet-herb-index');
    const book=externalLink(herbBook+'#medicina',null,'aet-herb-index__book');
    const cover=el('img');cover.src=$('.aet-herbarium__cover').src;cover.alt='';
    const heading=el('span');heading.append(el('strong','',herbTitle+' ›'),el('small','','Abrir las fichas medicinales'));
    book.append(cover,heading);index.append(book);index.hidden=false;
    const compendium=await loadCatalog('data/codice-salud/compendio.json');
    if(!book.isConnected || currentTome?.entries[currentIndex]!==entry || !Array.isArray(compendium?.herbs))return;
    const title=el('h3','','Hierbas medicinales');
    index.append(title,el('p','','Abre cada ficha para consultar dónde crece la planta y examinar su lámina en detalle.'));
    for(const herb of compendium.herbs){
      if(!/^h-\d+$/.test(herb.id))continue;
      const row=externalLink(herbBook+'#'+herb.id,null,'aet-herb-index__row');
      const plant=vignette(herb.plate,'aet-herb-index__plant');
      if(plant)row.append(plant);
      const label=el('span','aet-herb-index__name');
      label.append(el('strong','',herb.name.split(' · ')[0]+' ›'));
      if(herb.region)label.append(el('small','',herb.region));
      row.append(label);index.append(row);
    }
    schedulePagination();
  }
  function openingIndex(tome,entry){
    const index=$('#aet-opening-index');
    index.replaceChildren();index.hidden=Boolean(entry);
    if(entry)return;
    const book=el('img');book.src=imageUrl('books',tome.cover);book.alt='';
    index.append(book,el('h3','','Primeros capítulos'));
    for(const [number,chapter] of tome.entries.slice(0,5).entries()){
      const row=el('button','aet-opening-index__row');
      row.type='button';
      row.append(el('small','',String(number+1).padStart(2,'0')),el('span','',chapter.title));
      row.addEventListener('click',()=>setArticle(number));
      index.append(row);
    }
    const all=el('button','aet-opening-index__all','Ver los '+tome.entries.length+' capítulos');
    all.type='button';all.addEventListener('click',()=>$('#aet-reader-index').click());
    index.append(all);
  }
  function renderReader(){
    const t=currentTome,e=t.entries[currentIndex];
    $('.aet-reader').dataset.tome=t.id;
    $('#aet-reader-running').textContent=t.name;
    const realmName=e&&t.id==='atlas'?(data.atlasRealms||[]).find(r=>r.id===e.atlasRealm)?.name:null;
    $('#aet-breadcrumb').textContent=e?`Biblioteca / ${t.short}${realmName?' / '+realmName:''} / ${e.title}`:`Biblioteca / ${t.short}`;
    const dossier=getDossier(t,e);
    const dossierOpen=Boolean(dossier);
    const section=dossierOpen?dossier.sections.find(s=>s.id===activeDossierSection)||dossier.sections[0]:null;
    const compactSection=Boolean(section&&section.id!=='resumen');
    const edition=editions[t.id],isHerbIndex=t.id==='medicina' && e?.id==='herbario';
    $('#aet-reader-chapter').textContent=compactSection
      ?`Pueblos de ${dossier.kingdom||'Aeternalis'} · ${dossier.race}`
      :currentIndex===-1?'APERTURA DEL TOMO':`CAPÍTULO ${String(currentIndex+1).padStart(2,'0')}`;
    if(!e && edition)$('#aet-reader-chapter').textContent='Tomo '+edition.folio+' · '+t.entries.length+' capítulos';
    $('#aet-reader-title').textContent=e?e.title:t.name;
    $('#aet-reader-title').hidden=compactSection;
    $('#aet-reader-summary').textContent=isHerbIndex?herbSummary:e?String(e.description||'').replace(/\s*[|·]\s*Inspiraci[oó]n:.*$/i,''):t.subtitle;
    $('#aet-reader-summary').hidden=compactSection;
    $('.aet-reader').classList.toggle('aet-reader--dossier-section',compactSection);
    $('#aet-reader-description').textContent=e?
      (e.paragraphs?e.paragraphs.join('\n\n'):e.description||'Las crónicas de esta materia forman parte de la tradición de Aeternalis.'):
      edition?.lead||'Explora los capítulos desde el cuaderno del escriba.';
    $('#aet-reader-description').hidden=isHerbIndex||dossierOpen||Boolean(e?.blocks?.length);
    for(const id of ['#aet-herb-index','#aet-city-armorial']){
      const panel=$(id);panel.hidden=true;panel.replaceChildren();
    }
    openingIndex(t,e);
    if(isHerbIndex)illustrateHerbs(e);
    renderFullBlocks(e);
    paintArt(t,e,dossier);
    const creatureFigure=$('#aet-creature-figure');
    const showCreature=Boolean(e&&e.image&&!dossierOpen);
    creatureFigure.hidden=!showCreature;
    if(showCreature){
      const img=$('#aet-creature-portrait');
      // Imgur conserva retratos individuales de los ochenta tomos regionales.
      // Usar alternativas de extensión sin mostrar una imagen rota.
      const requested=resolveAsset(e.image);
      const match=/^(https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h)\.(png|jpg|jpeg|webp)$/.exec(requested);
      const candidates=match?[match[1]+'.png',match[1]+'.jpg',match[1]+'.jpeg',match[1]+'.webp']:[requested];
      let next=0;
      img.onerror=()=>{
        next++;
        if(next<candidates.length){img.src=candidates[next];return;}
        creatureFigure.hidden=true;
        img.onerror=null;
        schedulePagination();
      };
      img.src=candidates[0];
      img.alt='Ilustración: '+e.title;
    }else{
      const img=$('#aet-creature-portrait');img.onerror=null;img.removeAttribute('src');
    }
    updateReadingButtons();
    $('#aet-dossier-hero').hidden=!dossierOpen||compactSection;
    $('#aet-dossier-content').hidden=!dossierOpen;
    $('#aet-dossier-sections').hidden=!dossierOpen;
    if(dossierOpen){renderDossier(dossier.sections.find(s=>s.id===activeDossierSection)||dossier.sections[0],dossier);}

    const metadata=$('#aet-reader-meta');metadata.replaceChildren();metadata.hidden=!(e && !dossierOpen && e.meta?.length);
    if(e && !dossierOpen && Array.isArray(e.meta)){
      for(const pair of e.meta){if(/fuente|documento|revision|estado editorial|origen de ficha/i.test(String(pair[0])))continue;const item=el('div','aet-entry-meta__item');item.append(el('span','',pair[0]),el('strong','',pair[1]));metadata.append(item);}
    }
    const links=$('#aet-reader-links');links.replaceChildren();
    if(e){
      const dossierLinks=dossierOpen?dossier.sections.find(s=>s.id===activeDossierSection)?.links||[]:[];
      for(const key of [...new Set([...(dossierOpen?dossierLinks:e.links),...(dossierOpen&&activeDossierSection==='resumen'?e.links:[])])]){
        const hit=findEntryLink(key);if(!hit)continue;
        const b=el('button','aet-reader__related',`› ${hit.entry.title}`);
        b.addEventListener('click',()=>openTome(hit.tome.id,hit.entry.id));links.append(b);
      }
    }
    // La procedencia interna se conserva en datos, no se imprime en el relato.
    // Concordancias inversas: solo los vínculos expresos presentes en datos.
    const concordance=$('#aet-reader-concordance');
    concordance.replaceChildren();
    const incoming=e ? (concordances[`${t.id}:${e.id}`]||[]) : [];
    concordance.hidden=!incoming.length;
    if(incoming.length){
      const details=el('details','aet-concordance__details');
      const summary=el('summary','aet-concordance__summary',`Otras fichas que remiten aquí (${incoming.length})`);
      const description=el('p','aet-concordance__intro','Capítulos y crónicas relacionados con este pasaje.');
      const list=el('div','aet-concordance__list');
      let visible=incoming.length>12?12:incoming.length;
      function populate(){
        list.replaceChildren();
        incoming.slice(0,visible).forEach(ref=>{
          const target=findEntryLink(`${ref.tome}:${ref.entry}`);
          if(!target)return;
          const b=el('button','aet-concordance__jump');b.type='button';
          b.append(el('span','',ref.title),el('small','',target.tome.short));
          b.addEventListener('click',()=>openTome(ref.tome,ref.entry,ref.section));
          list.append(b);
        });
      }
      populate();
      details.append(summary,description,list);
      if(visible<incoming.length){
        const more=el('button','aet-concordance__more',`Ver las ${incoming.length-visible} referencias restantes`);
        more.type='button';
        more.addEventListener('click',()=>{visible=incoming.length;populate();more.remove();});
        details.append(more);
      }
      concordance.append(details);
    }
    if(t.id==='atlas'){
      const mapLink=externalLink('supermapa.html','Consultar el Supermapa ›','aet-atlas__map-link');
      links.append(mapLink);
      illustrateCities(t,e,mapLink);
    }
    if(!e && t.id==='medicina'){
      links.append(externalLink(herbBook,'Abrir el Herbario ilustrado ›','aet-atlas__map-link'));
    }
    $('#aet-reader-index-heading').textContent=dossierOpen?'Apartados de '+dossier.race:'Índice del tomo';
    $('#aet-reader-entry-count').textContent=dossierOpen?dossier.sections.length+' apartados':t.entries.length+' entradas';
    const filterBar=$('#aet-bestiar-filter');filterBar.hidden=t.id!=='bestiario';
    const atlasBar=$('#aet-atlas-filter');atlasBar.hidden=t.id!=='atlas';
    const economyBar=$('#aet-economy-filter');economyBar.hidden=t.id!=='economia';
    const catalogBar=$('#aet-catalog-filter');catalogBar.hidden=!(t.id==='mitologia'||t.id==='personajes');
    if(!catalogBar.hidden){
      $('#aet-catalog-heading').textContent=t.id==='mitologia'?'Clasificar divinidades':'Clasificar personajes';
      for(const b of catalogBar.querySelectorAll('[data-catalog-category]')){
        b.hidden=!(b.dataset.catalogTome===t.id);b.setAttribute('aria-pressed',String(b.dataset.catalogCategory===catalogCategory));
      }
    }
    const chapters=$('#aet-reader-chapters');chapters.replaceChildren();chapters.hidden=dossierOpen;
    let shown=0,previousGroup=null;
    for(const [i,entry] of t.entries.entries()){
      if(t.id==='bestiario'){
        if(bestiaryRegion!=='todos' && entry.region!==bestiaryRegion)continue;
        if(bestiaryVolume!=='todos' && String(entry.volume)!==bestiaryVolume)continue;
        if(bestiaryQuery && !normalize(entry.title+' '+entry.description).includes(normalize(bestiaryQuery)))continue;
      }
      if(t.id==='atlas'){
        if(atlasRealm!=='todos' && entry.atlasRealm!==atlasRealm)continue;
        if(atlasKind!=='todos' && (atlasKind==='navegacion'?!entry.accessRole:entry.atlasType!==atlasKind))continue;
        if(atlasQuery && !normalize([entry.title,entry.description,entry.atlasRegion,entry.atlasLabel,entry.group].join(' ')).includes(normalize(atlasQuery)))continue;
        const group=entry.atlasRealm==='todos'?'Índices temáticos':(data.atlasRealms||[]).find(r=>r.id===entry.atlasRealm)?.name||'Otros lugares';
        if(previousGroup!==group){chapters.append(el('div','aet-catalog__group',group));previousGroup=group;}
      }
      if(t.id==='economia'){
        if(economyRealm!=='todos' && entry.economyRealm!==economyRealm)continue;
        if(economySector!=='todos' && entry.sector!==economySector)continue;
        if(economyQuery && !normalize([entry.title,entry.description,entry.keywords,(entry.paragraphs||[]).join(' ')].join(' ')).includes(normalize(economyQuery)))continue;
        const group=entry.group||'Otras materias';
        if(previousGroup!==group){chapters.append(el('div','aet-catalog__group',group));previousGroup=group;}
      }
      if(t.id==='mitologia'||t.id==='personajes'){
        if(catalogCategory!=='todos' && entry.category!==catalogCategory)continue;
        if(catalogQuery && !normalize([entry.title,entry.description,entry.group,entry.family||'',entry.domain||''].join(' ')).includes(normalize(catalogQuery)))continue;
        if(entry.group && previousGroup!==entry.group){
          const heading=el('div','aet-catalog__group',entry.group);chapters.append(heading);previousGroup=entry.group;
        }
      }
      shown++;
      const btn=el('button','aet-reader__chapter-link');btn.type='button';
      const mark=el('img','aet-reader__chapter-icon');mark.alt='';mark.loading='lazy';mark.src=artUrl(entryArt(t,entry).seal);btn.append(mark);
      mark.onerror=()=>{mark.onerror=null;mark.src=imageUrl('books',t.cover);};
      if(t.id==='atlas' && entry.placeId)mark.dataset.place=entry.placeId;
      if(i===currentIndex)btn.setAttribute('aria-current','true');
      btn.append(el('span','',entry.title),el('small','',String(i+1).padStart(2,'0')));
      btn.addEventListener('click',()=>setArticle(i));chapters.append(btn);
    }
    if(t.id==='economia'){
      $('#aet-economy-shown').textContent=shown+' artículos visibles';
      if(!shown)chapters.append(el('p','aet-bestiar__empty','No hay artículos con estos filtros.'));
    }
    if(t.id==='atlas'){
      $('#aet-atlas-shown').textContent=shown+' registros visibles';
      if(!shown)chapters.append(el('p','aet-bestiar__empty','No hay localidades o regiones que coincidan con los filtros.'));
    }
    if(t.id==='bestiario'){
      $('#aet-bestiary-shown').textContent=shown+' registros visibles';
      for(const b of filterBar.querySelectorAll('button[data-bestiary-region]')){
        b.setAttribute('aria-pressed',String(b.dataset.bestiaryRegion===bestiaryRegion));
      }
      if(!shown) chapters.append(el('p','aet-bestiar__empty','No hay especies con estos filtros.'));
    }
    if(!catalogBar.hidden){
      $('#aet-catalog-shown').textContent=shown+' fichas visibles';
      if(!shown)chapters.append(el('p','aet-bestiar__empty','No hay fichas con estos filtros.'));
    }
    $('#aet-page-left').textContent=String(Math.max(1,currentIndex+2)*2-1);
    $('#aet-page-right').textContent=String(Math.max(1,currentIndex+2)*2);
    const dossierPos=dossierOpen?dossier.sections.findIndex(s=>s.id===activeDossierSection):-1;
    $('#aet-prev').disabled=currentIndex===-1;
    $('#aet-next').disabled=currentIndex===t.entries.length-1 && (!dossierOpen||dossierPos===dossier.sections.length-1);
    $('#aet-reader-position').textContent=dossierOpen?`${dossier.race} · ${dossier.sections.findIndex(s=>s.id===activeDossierSection)+1} de ${dossier.sections.length}`:`${t.name} · ${currentIndex===-1?'Apertura':`${currentIndex+1} de ${t.entries.length}`}`;
    const journalMode=readerTab!=='indice';
    $('#aet-reader-chapters').hidden=journalMode||dossierOpen;
    $('#aet-dossier-sections').hidden=journalMode||!dossierOpen;
    $('#aet-reader-index-heading').textContent=journalMode?({guardados:'Mi cuaderno',recientes:'Lecturas recientes',conexiones:'Cartografía documental',notas:'Notas del lector'}[readerTab]):(dossierOpen?'Apartados de '+dossier.race:'Índice del tomo');
    $('#aet-reader-entry-count').hidden=journalMode;
    filterBar.hidden=journalMode||t.id!=='bestiario';
    atlasBar.hidden=journalMode||t.id!=='atlas';
    economyBar.hidden=journalMode||t.id!=='economia';
    catalogBar.hidden=journalMode||!(t.id==='mitologia'||t.id==='personajes');
    renderReadingNotebook();
    renderKnowledge();
    renderNotes();
    const pages=readerLayer.querySelectorAll('.aet-reader__page');for(const pg of pages)pg.scrollTop=0;
    const query=$('#aet-reader-search');if(query){query.value='';$('#aet-reader-search-results').hidden=true;}
    $('#aet-reader-book').scrollTop=0;
    schedulePagination();
    $('#aet-reader-book').animate?.([{opacity:.8,transform:'scale(.997)'},{opacity:1,transform:'scale(1)'}],{duration:150,easing:'ease-out'});
  }
  function herbMatch(terms){
    const words='herbario ilustrado plantas hierbas medicinales flora botanica hongos';
    return terms.some(term=>term.length>=3) && terms.every(term=>words.split(' ').some(word=>word.startsWith(term)));
  }
  function runSearch(){
    const phrase=normalize(searchBox.value.trim()).replace(/\s+/g,' ');
    const tokens=phrase.split(' ').filter(Boolean);
    resultsPanel.hidden=phrase.length<2;
    if(resultsPanel.hidden)return;
    const ranked=[];
    for(const hit of allItems){
      if(selectedSearchTome!=='todos' && hit.tome.id!==selectedSearchTome)continue;
      const title=normalize(hit.kind==='dossier'?hit.section.title:hit.entry.title);
      const description=normalize(hit.kind==='dossier'?hit.section.lead:hit.entry.description);
      const key=normalize(hit.entry.keywords);
      const body=normalize(hit.searchable);
      const haystack=normalize([hit.tome.name,hit.tome.short,title,description,key,body].join(' '));
      if(!tokens.every(token=>haystack.includes(token)))continue;
      let score=0;
      if(title===phrase)score+=180;
      else if(title.startsWith(phrase))score+=100;
      else if(title.includes(phrase))score+=65;
      score+=tokens.filter(token=>title.includes(token)).length*32;
      if(key.includes(phrase))score+=24;
      if(description.includes(phrase))score+=16;
      if(body.includes(phrase))score+=5;
      if(hit.kind==='dossier')score+=3;
      ranked.push({hit,score});
    }
    ranked.sort((a,b)=>b.score-a.score||String(a.hit.kind==='dossier'?a.hit.section.title:a.hit.entry.title).localeCompare(String(b.hit.kind==='dossier'?b.hit.section.title:b.hit.entry.title),'es'));
    const foundBook=selectedSearchTome==='todos' && herbMatch(tokens);
    const count=ranked.length+Number(foundBook);
    const shown=ranked.slice(0,45-Number(foundBook));
    $('#aet-result-count').textContent=count?`${count} coincidencia${count!==1?'s':''}`:'Sin coincidencias';
    const list=$('#aet-results-list');list.replaceChildren();
    if(foundBook){
      const item=externalLink(herbBook,null,'aet-result'),text=el('span');
      text.append(el('strong','',herbTitle+' ›'),el('small','',herbSummary));
      item.append(el('span','aet-result__type','Libro'),text);list.append(item);
    }
    for(const {hit} of shown){
      const b=el('button','aet-result');b.type='button';
      b.append(el('span','aet-result__type',hit.kind==='dossier'?`${hit.tome.short} · ${hit.entry.title}`:hit.tome.short));
      const r=el('span');r.append(el('strong','',hit.kind==='dossier'?hit.section.title:hit.entry.title),el('small','',hit.kind==='dossier'?hit.section.lead:hit.entry.description));
      b.append(r);
      b.addEventListener('click',()=>{resultsPanel.hidden=true;searchBox.blur();openTome(hit.tome.id,hit.entry.id,hit.kind==='dossier'?hit.section.id:undefined)});
      list.append(b);
    }
    if(ranked.length>shown.length)list.append(el('p','aet-results__more',`Se muestran las primeras ${shown.length+Number(foundBook)} coincidencias. Añade otra palabra o filtra por tomo.`));
    if(!count)list.append(el('p','',`No hay entradas que coincidan con «${searchBox.value.trim()}» en este tomo.`));
  }
  // Búsqueda integrada al lector, compartiendo el mismo índice canónico.
  // No desplaza páginas ni altera la búsqueda de la portada.
  const readerSearch=$('#aet-reader-search');
  const readerHits=$('#aet-reader-search-results');
  let visibleReaderMatches=[];
  function runReaderSearch(){
    const phrase=normalize(readerSearch.value.trim()).replace(/\s+/g,' ');
    const terms=phrase.split(' ').filter(Boolean);
    readerHits.replaceChildren();visibleReaderMatches=[];
    if(phrase.length<2){readerHits.hidden=true;return;}
    const ranked=[];
    for(const hit of allItems){
      const title=normalize(hit.kind==='dossier'?hit.section.title:hit.entry.title);
      const description=normalize(hit.kind==='dossier'?hit.section.lead:hit.entry.description);
      const keywords=normalize(hit.entry.keywords);
      const searchable=normalize([hit.tome.name,hit.tome.short,title,description,keywords,hit.searchable].join(' '));
      if(!terms.every(term=>searchable.includes(term)))continue;
      const score=(title===phrase?200:title.startsWith(phrase)?120:title.includes(phrase)?60:0)
        +terms.filter(term=>title.includes(term)).length*30+(keywords.includes(phrase)?20:0);
      ranked.push({hit,score});
    }
    ranked.sort((a,b)=>b.score-a.score || String(a.hit.entry.title).localeCompare(String(b.hit.entry.title),'es'));
    const foundBook=herbMatch(terms);
    if(foundBook){
      const item=externalLink(herbBook,null,'aet-reader__search-hit');
      item.setAttribute('role','option');
      item.append(el('span','',herbTitle+' ›'),el('small','','Libro independiente'));
      readerHits.append(item);
    }
    visibleReaderMatches=ranked.slice(0,20-Number(foundBook)).map(row=>row.hit);
    for(const hit of visibleReaderMatches){
      const label=hit.kind==='dossier'?hit.section.title:hit.entry.title;
      const b=el('button','aet-reader__search-hit');b.type='button';b.setAttribute('role','option');
      b.append(el('span','',label),el('small','',hit.tome.short+(hit.kind==='dossier'?' · '+hit.entry.title:'')));
      b.addEventListener('click',()=>{
        readerHits.hidden=true;readerSearch.value='';
        openTome(hit.tome.id,hit.entry.id,hit.kind==='dossier'?hit.section.id:undefined);
      });
      readerHits.append(b);
    }
    if(!readerHits.childElementCount)readerHits.append(el('p','aet-reader__search-empty','No se encontraron coincidencias.'));
    if(ranked.length>visibleReaderMatches.length)readerHits.append(el('p','aet-reader__search-more','Se muestran las primeras 20 coincidencias. Escribe otra palabra para precisar.'));
    readerHits.hidden=false;
  }
  readerSearch.addEventListener('input',runReaderSearch);
  readerSearch.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!readerHits.hidden && readerHits.querySelector('[role=option]')){
      event.preventDefault();readerHits.querySelector('[role=option]').click();
    }
    if(event.key==='Escape'){event.stopPropagation();readerHits.hidden=true;readerSearch.blur();}
  });
  readerLayer.addEventListener('click',event=>{
    if(!event.target.closest('.aet-reader__search-wrap'))readerHits.hidden=true;
  });

  for(const tome of data.tomes){
    const opt=el('option','',tome.short);opt.value=tome.id;searchTome.append(opt);
  }
  searchTome.addEventListener('change',ev=>{selectedSearchTome=ev.target.value;runSearch();});
  for(const realm of data.atlasRealms||[]){
    const opt=document.createElement('option');opt.value=realm.id;opt.textContent=realm.name;
    $('#aet-economy-realm').append(opt);
  }
  $('#aet-economy-realm').addEventListener('change',ev=>{economyRealm=ev.target.value;if(currentTome?.id==='economia')renderReader();});
  $('#aet-economy-sector').addEventListener('change',ev=>{economySector=ev.target.value;if(currentTome?.id==='economia')renderReader();});
  $('#aet-economy-query').addEventListener('input',ev=>{economyQuery=ev.target.value;if(currentTome?.id==='economia')renderReader();});
  for(const realm of data.atlasRealms||[]){const opt=document.createElement('option');opt.value=realm.id;opt.textContent=realm.name;$('#aet-atlas-realm').append(opt)}
  $('#aet-atlas-realm').addEventListener('change',e=>{atlasRealm=e.target.value;if(currentTome?.id==='atlas')renderReader();});
  $('#aet-atlas-kind').addEventListener('change',e=>{atlasKind=e.target.value;if(currentTome?.id==='atlas')renderReader();});
  $('#aet-atlas-query').addEventListener('input',e=>{atlasQuery=e.target.value;if(currentTome?.id==='atlas')renderReader();});
  for(const b of root.querySelectorAll('[data-bestiary-region]'))b.addEventListener('click',()=>{
    bestiaryRegion=b.dataset.bestiaryRegion;
    if(bestiaryRegion==='general'){bestiaryVolume='todos';$('#aet-bestiary-volume').value='todos';}
    if(currentTome?.id==='bestiario')renderReader();
  });
  $('#aet-bestiary-volume').addEventListener('change',e=>{
    bestiaryVolume=e.target.value;if(currentTome?.id==='bestiario')renderReader();
  });
  $('#aet-bestiary-query').addEventListener('input',e=>{
    bestiaryQuery=e.target.value;if(currentTome?.id==='bestiario')renderReader();
  });
  for(const b of root.querySelectorAll('[data-catalog-category]'))b.addEventListener('click',()=>{
    catalogCategory=b.dataset.catalogCategory; if(currentTome?.id===b.dataset.catalogTome)renderReader();
  });
  $('#aet-catalog-query').addEventListener('input',e=>{
    catalogQuery=e.target.value; if(currentTome?.id==='mitologia'||currentTome?.id==='personajes')renderReader();
  });
  searchBox.addEventListener('input',runSearch);
  $('#aet-search-close').addEventListener('click',()=>{resultsPanel.hidden=true;searchBox.value='';searchBox.focus()});
  $('#aet-index-open').addEventListener('click',()=>{
    const shelf=$('#aet-shelf');
    shelf.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    shelf.querySelector('a,button')?.focus({preventScroll:true});
  });
  $('#aet-reader-copy').addEventListener('click',async()=>{
    if(!currentTome)return;
    const entry=currentTome.entries[currentIndex];
    const section=entry&&getDossier(currentTome,entry)?activeDossierSection:null;
    const hash=`#codex/${currentTome.id}${entry?'/'+entry.id:''}${section&&section!=='resumen'?'/'+section:''}`;
    const reference=(location.protocol==='http:'||location.protocol==='https:')?
      location.href.split('#')[0]+hash : `Aeternalis · ${currentTome.name}${entry?' / '+entry.title:''} · ${hash}`;
    const button=$('#aet-reader-copy');
    const original=button.innerHTML;
    try{
      if(!navigator.clipboard?.writeText)throw new Error('Portapapeles no disponible');
      await navigator.clipboard.writeText(reference);
      button.textContent='Referencia copiada ✓';
    }catch(_err){
      const input=el('textarea','aet-copy-staging');input.value=reference;
      root.append(input);input.select();
      const success=document.execCommand?.('copy');
      input.remove();
      button.textContent=success?'Referencia copiada ✓':'No se pudo copiar';
    }
    setTimeout(()=>{button.innerHTML=original;},1800);
  });
  $('#aet-reader-index').addEventListener('click',()=>{readerTab='indice';renderReader();showMobile('index');});
  $('#aet-drawer-fab').addEventListener('click',()=>showMobile($('.aet-reader').dataset.mobileView==='index'?'reading':'index'));
  $('#aet-drawer-close').addEventListener('click',()=>showMobile('reading'));
  $('#aet-reader-home').addEventListener('click',()=>{
    closeReader();
    root.scrollIntoView({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    $('#aet-index-open').focus({preventScroll:true});
  });
  $('#aet-reader-back').addEventListener('click',goBackReading);
  $('#aet-reader-mark').addEventListener('click',()=>{
    const key=currentReading();if(!key)return;
    if(journal.bookmarks.includes(key))journal.bookmarks=journal.bookmarks.filter(x=>x!==key);
    else journal.bookmarks=[key,...journal.bookmarks].slice(0,60);
    persistJournal();updateReadingButtons();
    if(readerTab!=='indice')renderReadingNotebook();
  });
  $('#aet-reader-resume').addEventListener('click',()=>showReading(journal.resume[currentTome.id]));
  for(const btn of root.querySelectorAll('[data-reading-tab]')){
    btn.addEventListener('click',()=>{
      readerTab=btn.dataset.readingTab;
      renderReader();
      showMobile('index');
    });
  }
  for(const tome of data.tomes){const o=el('option','',tome.short);o.value=tome.id;$('#aet-knowledge-target').append(o);}
  $('#aet-knowledge-target').addEventListener('change',renderKnowledge);
  $('#aet-notes-text').addEventListener('input',ev=>{
    const key=currentReading();if(!key)return;
    const note=ev.target.value.slice(0,3000);
    if(note.trim()){
      if(Object.keys(journal.notes).length>=120 && !Object.prototype.hasOwnProperty.call(journal.notes,key)){
        $('#aet-notes-status').textContent='Límite de 120 notas: elimina alguna antes de crear otra.';return;
      }
      journal.notes[key]=note;
    }else delete journal.notes[key];
    persistJournal();
    $('#aet-notes-status').textContent=journalPersistent?'Nota guardada en este navegador.':'Nota conservada solo durante la sesión.';
  });
  $('#aet-notes-clear').addEventListener('click',()=>{
    const key=currentReading();if(!key)return;
    delete journal.notes[key];persistJournal();renderNotes();
  });
  $('#aet-notes-export').addEventListener('click',()=>{
    const backup={schema:'aeternalis-lector-v1',exportedAt:new Date().toISOString(),journal};
    const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='aeternalis-cuaderno-lector.json';root.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('#aet-notes-import-status').textContent='Respaldo exportado. Consérvalo en un lugar seguro.';
  });
  $('#aet-notes-import').addEventListener('change',async ev=>{
    const input=ev.target,file=input.files?.[0];if(!file)return;
    try{
      if(file.size>2_000_000)throw Error('El archivo supera el límite permitido de 2 MB.');
      const imported=cleanupImportedJournal(JSON.parse(await file.text()));
      const total=imported.bookmarks.length+Object.keys(imported.notes).length;
      if(!window.confirm(`¿Reemplazar tu cuaderno actual por este respaldo (${total} notas y marcas en total)?`)){
        $('#aet-notes-import-status').textContent='Importación cancelada.';return;
      }
      journal=imported;persistJournal();updateReadingButtons();renderNotes();
      $('#aet-notes-import-status').textContent='Respaldo recuperado y validado.';
    }catch(error){$('#aet-notes-import-status').textContent='No se importó: '+error.message;}
    finally{input.value='';}
  });
  $('#aet-reader-mobile-toggle').addEventListener('click',()=>showMobile($('.aet-reader').dataset.mobileView==='index'?'reading':'index'));
  $('#aet-reader-close').addEventListener('click',closeReader);
  $('#aet-prev').addEventListener('click',()=>moveReader(-1));
  $('#aet-next').addEventListener('click',()=>moveReader(1));
  readerLayer.addEventListener('click',e=>{if(e.target.dataset.action==='close')closeReader()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(!readerLayer.hidden && $('.aet-reader').dataset.mobileView==='index')showMobile('reading');else if(!readerLayer.hidden)closeReader();else if(!resultsPanel.hidden)resultsPanel.hidden=true;return;}
    if((e.key==='/'||e.key==='¿') && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName||'')){
      e.preventDefault();if(readerLayer.hidden)searchBox.focus();else readerSearch.focus();return;
    }
    if(!readerLayer.hidden && !['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)){
      if(e.key==='ArrowRight' && !$('#aet-next').disabled)moveReader(1);
      if(e.key==='ArrowLeft' && !$('#aet-prev').disabled)moveReader(-1);
      if(e.key==='Tab'){
        const focusables=[...readerLayer.querySelectorAll('button:not([disabled])')];
        const first=focusables[0],last=focusables[focusables.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    }
  });
  // Con el teclado se debe pasar al pliego del enlace enfocado, incluso si el
  // navegador ya intentó desplazar el contenedor de columnas por su cuenta.
  $('.aet-reader__flow-viewport').addEventListener('focusin',event=>{
    const flow=$('.aet-reader__article'),width=$('#aet-reader-book').clientWidth;
    if(!width || !flow.contains(event.target))return;
    const x=event.target.getBoundingClientRect().left-flow.getBoundingClientRect().left;
    const page=Math.max(0,Math.floor((x+1)/width));
    event.currentTarget.scrollLeft=0;
    if(page!==spreadIndex){spreadIndex=page;applySpread();}
  });
  // El visor se monta en el documento: evita recortes por overflow o transform
  // de contenedores de Foroactivo y conserva los estilos encapsulados.
  const portal=document.createElement('div');
  portal.className='aet-codex aet-codex--reader-portal';
  document.body.append(portal);
  portal.append(readerLayer);
  // Ajustar la cantidad de pliegos cuando terminan de cargar imágenes o fuentes.
  readerLayer.addEventListener('load',e=>{if(e.target.closest?.('#aet-reader-flow-viewport'))schedulePagination();},true);
  if(document.fonts?.ready)document.fonts.ready.then(()=>{if(!readerLayer.hidden)schedulePagination();});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(!readerLayer.hidden)schedulePagination();}).observe($('#aet-reader-book'));
  else window.addEventListener('resize',()=>{if(!readerLayer.hidden)schedulePagination();});
  // Permite enlaces externos como #codex/razas o #codex/atlas/tetsumori.
  const match=location.hash.match(/^#codex\/([\w-]+)(?:\/([\w-]+))?(?:\/([\w-]+))?$/);
  if(match)openTome(match[1],match[2],match[3]);
  root.dataset.ready='true';
})();
