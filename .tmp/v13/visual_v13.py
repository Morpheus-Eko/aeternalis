#!/usr/bin/env python3
"""Reordena las hojas y enriquece el lector con assets EXISTENTES en GitHub."""
from pathlib import Path
import sys,json
ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).parent/'biblioteca'

def pwrite(path,text):(ROOT/path).write_text(text,encoding='utf8')
def pread(path):return (ROOT/path).read_text(encoding='utf8')

# Los assets son los originales del repositorio, no se crean imágenes genéricas.
ART={
'razas':{'seal':'assets/codex/emblemas/silvestre_nudo_elfico_01.webp','plate':'assets/codex/esculturas/busto_alto_elfo_02.webp','divider':'assets/codex/separadores/silvestre_hojas_jade_01.webp','corner':'assets/codex/esquinas/hojas_derecha_01.webp','label':'Pueblos y linajes'},
'atlas':{'seal':'assets/codex/astrolabios/brujula_vientos_01.webp','plate':'assets/naval/navegacion/mapa_busqueda_tesoro.webp','divider':'assets/codex/separadores/estrella_brujula_01.webp','corner':'assets/codex/esquinas/bronce_superior_derecha_01.webp','label':'Tierras y caminos'},
'bestiario':{'seal':'assets/codex/emblemas/fauna_dragon_01.webp','plate':'assets/codex/esculturas/busto_bestial_generico_01.webp','divider':'assets/codex/separadores/craneo_plumas_01.webp','corner':'assets/codex/esquinas/gotica_craneo_ciervo_01.webp','label':'Huellas y criaturas'},
'medicina':{'seal':'assets/codex/separadores/silvestre_flor_blanca_01.webp','plate':'assets/medicina/tomo-v02/portada_cuero_serpiente.webp','divider':'assets/codex/separadores/flor_lirio_01.webp','corner':'assets/codex/esquinas/bronce_superior_izquierda_01.webp','label':'Anatomía y remedios'},
'personajes':{'seal':'assets/codex/emblemas/arcada_gotica_01.webp','plate':'assets/codex/esculturas/busto_guerrero_humano_01.webp','divider':'assets/codex/separadores/pluma_dorada_01.webp','corner':'assets/codex/esquinas/gotica_estrella_01.webp','label':'Vidas y nombres'},
'mitologia':{'seal':'assets/codex/astrolabios/constelaciones_01.webp','plate':'assets/codex/astrolabios/circulo_estelar_01.webp','divider':'assets/codex/separadores/fases_lunares_01.webp','corner':'assets/codex/esquinas/gotica_luna_01.webp','label':'Los Aonen y sus cultos'},
'historia':{'seal':'assets/codex/estandartes/castillo_01.webp','plate':'assets/codex/esculturas/estatua_cuervo_01.webp','divider':'assets/codex/separadores/runas_gema_central_01.webp','corner':'assets/codex/esquinas/gotica_libro_pluma_01.webp','label':'Reinos y acontecimientos'},
'economia':{'seal':'assets/naval/norin/medallon_norin_gremio_comercio.webp','plate':'assets/codex/objetos/esfera_armilar_01.webp','divider':'assets/codex/separadores/libro_alas_01.webp','corner':'assets/codex/esquinas/bronce_inferior_derecha_01.webp','label':'Oficios y rutas'},
}
RACES={
'amarant':{'seal':'assets/naval/amarant/medallon_amarant_jaguar.webp','plate':'assets/razas/imagenes/amarant.webp'},
'norin':{'seal':'assets/naval/norin/medallon_norin_gremio_comercio.webp','plate':'assets/razas/imagenes/norin.webp'},
'sinhair':{'seal':'assets/naval/sinhair/medallon_sinhair_arbol_mareas.webp','plate':'assets/razas/imagenes/sinhair.webp'},
'yugen':{'seal':'assets/naval/yugen/emblema_yugen_luna_flores.webp','plate':'assets/razas/imagenes/yugen.webp'},
'montaraces':{'seal':'assets/runas/general/emblema-runico-de-montanas-heladas.webp','plate':'assets/razas/imagenes/montaraces.webp'},
'enanos':{'seal':'assets/codex/esculturas/busto_guerrero_enano_01.webp','plate':'assets/razas/imagenes/enanos.webp'},
'humanos':{'seal':'assets/naval/humanos/medallon_humano_leon.webp','plate':'assets/razas/imagenes/humanos.webp'},
'elfos':{'seal':'assets/naval/elficos/medallon_elfico_cisne_estelar.webp','plate':'assets/razas/imagenes/elfos.webp'},
}
TOPICS={
'naval':{'seal':'assets/naval/navegacion/brujula_mareas.webp','plate':'assets/naval/navegacion/icono_comercio_maritimo.webp','divider':'assets/codex/separadores/brujula_plumas_01.webp','label':'Mares y navegación'},
'war':{'seal':'assets/codex/armamento/escudos/escudo_heraldico_arbol_dorado_01.webp','plate':'assets/codex/esculturas/busto_guerrero_humano_02.webp','divider':'assets/codex/separadores/runas_gema_central_01.webp','label':'Guerra y defensa'},
'forest':{'seal':'assets/codex/emblemas/arbol_ancestral_01.webp','plate':'assets/codex/emblemas/silvestre_ciervo_01.webp','divider':'assets/codex/separadores/silvestre_hojas_jade_01.webp','label':'Bosques y criaturas'},
'medical':{'seal':'assets/codex/separadores/silvestre_flor_blanca_01.webp','plate':'assets/medicina/tomo-v02/pagina_humanos.webp','divider':'assets/codex/separadores/flor_lirio_01.webp','label':'Salud y herbolaria'},
'arcane':{'seal':'assets/codex/sellos/sello_arcano_01.webp','plate':'assets/codex/astrolabios/constelaciones_01.webp','divider':'assets/codex/separadores/fases_lunares_01.webp','label':'Ritos y arcanos'},
'market':{'seal':'assets/naval/norin/medallon_norin_gremio_comercio.webp','plate':'assets/codex/objetos/pila_libros_01.webp','divider':'assets/codex/separadores/pluma_dorada_01.webp','label':'Comercio y gremios'},
}
config={'schema':'aeternalis-art-library-v13','version':'1.3.0','description':'Assets existentes del repositorio; se aplican según tomo, raza y tema del capítulo.','tomes':ART,'races':RACES,'topics':TOPICS}
(ROOT/'data/arte-v13.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

# HTML: índice a la izquierda por estilos CSS (DOM estable para notas y accesibilidad).
for file in ['index.html','fragmento-foroactivo.html']:
 html=pread(file)
 if 'aet-art-index-seal' in html:raise RuntimeError('HTML ya modificado: '+file)
 old='<div class="aet-reader__running-title">Índice y referencias</div>'
 neu=old+'''
            <div class="aet-art__index-seal"><img id="aet-art-index-seal" alt="" loading="lazy"><span id="aet-art-index-label">Índice de los tomos</span></div>'''
 assert old in html
 html=html.replace(old,neu)
 old='<div class="aet-reader__rule" aria-hidden="true">❖</div>'
 neu='''<div class="aet-reader__rule" aria-hidden="true"><img id="aet-art-divider" alt="" loading="lazy"></div>'''
 assert old in html
 html=html.replace(old,neu)
 old='<p id="aet-reader-summary" class="aet-reader__summary"></p>'
 neu=old+'''
              <figure id="aet-art-chapter" class="aet-art__chapter" hidden><img id="aet-art-plate" alt="" loading="lazy"><figcaption id="aet-art-plate-caption"></figcaption></figure>'''
 assert old in html
 html=html.replace(old,neu)
 old='<p id="aet-reader-description" class="aet-reader__description"></p>'
 neu=old+'''
              <div id="aet-reader-blocks" class="aet-reader__blocks" hidden></div>'''
 assert old in html
 html=html.replace(old,neu)
 if file=='index.html':
  html=html.replace('biblioteca.css?v=1.2.0','biblioteca.css?v=1.3.0').replace('biblioteca.js?v=1.2.0','biblioteca.js?v=1.3.0')
 pwrite(file,html)

# JavaScript: orígenes de las imágenes resueltos tanto en foro como en GitHub Pages.
file='js/biblioteca.js'
js=pread(file)
needle="  const readerLayer=$('#aet-reader-layer');"
assert needle in js
js=js.replace(needle,needle+'''
  const artOrigin=(()=>{try{const base=root.dataset.aetAssetsBase||new URL('.',document.baseURI).href;return new URL('../',base).href;}
    catch(_err){return 'https://morpheus-eko.github.io/aeternalis/';}
  })();
  const artUrl=(name)=>name ? (/^(?:https?:|data:|blob:)/i.test(name)?name:new URL(name,artOrigin).href) : '';
  const codexArt=window.AET_CODEX_ART||null;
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
    return {...base,...(mapTome||{}),...(emphasis||{})};
  }
  function paintArt(tome,entry,dossier){
    const art=entryArt(tome,entry);
    const container=$('.aet-reader');
    const set=(key,path)=>container.style.setProperty(key,path?`url("${artUrl(path)}")`:'none');
    set('--aet-chapter-crest',art.seal);set('--aet-chapter-corner',art.corner);
    set('--aet-chapter-divider',art.divider);
    const seal=$('#aet-art-index-seal');seal.src=artUrl(art.seal);seal.alt='';
    $('#aet-art-index-label').textContent=art.label||tome.name;
    $('#aet-art-divider').src=artUrl(art.divider||art.seal);
    const figure=$('#aet-art-chapter');
    const display=!(entry?.image) && !dossier;
    figure.hidden=!display;
    if(display){
      let photo=art.plate;
      if(tome.id==='bestiario'&&entry?.region==='bergheim')photo='assets/codex/emblemas/silvestre_lobo_01.webp';
      if(tome.id==='bestiario'&&entry?.region==='yugen')photo='assets/codex/emblemas/silvestre_zorro_espiritual_01.webp';
      $('#aet-art-plate').src=artUrl(photo);
      $('#aet-art-plate').alt='Ornamento de '+(art.label||tome.name);
      $('#aet-art-plate-caption').textContent=art.label||tome.name;
    }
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
''')
# Fuente/status visuales quitados. Los datos de procedencia siguen en JSON internos.
js=js.replace("const dossierStatusLabels={'documentado':'Fuente documentada','cartografiado':'Ubicación cartografiada','parcial':'Desarrollo parcial','pendiente':'Por documentar','fuentes-distintas':'Fuentes divergentes'};", "const dossierStatusLabels={};")
js=js.replace("img.alt='Ilustración conceptual del expediente racial: '+dossier.race;", "img.alt='Retrato de '+dossier.race;")
js=js.replace("$('#aet-dossier-hero-eyebrow').textContent='EXPEDIENTE RACIAL · '+(dossier.kingdom||'AETERNALIS').toUpperCase();", "$('#aet-dossier-hero-eyebrow').textContent='PUEBLOS DE '+(dossier.kingdom||'AETERNALIS').toUpperCase();")
js=js.replace("$('#aet-dossier-status').textContent=dossierStatusLabels[section.status]||section.status;", "$('#aet-dossier-status').textContent='';$('#aet-dossier-status').hidden=true;")
needle="    const notes=$('#aet-dossier-notes');notes.replaceChildren();notes.hidden=!section.notes.length;\n    for(const n of section.notes){notes.append(el('p','',`Nota editorial: ${n}`));}"
assert needle in js
js=js.replace(needle,"    const notes=$('#aet-dossier-notes');notes.replaceChildren();notes.hidden=true;")
needle="    const sources=$('#aet-dossier-sources');sources.replaceChildren();\n    if(section.sources?.length){\n      sources.append(el('span','',`Fuentes: `));\n      for(const [i,url] of section.sources.entries()){\n        const a=el('a','',`Documento ${i+1}`);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.title=url;\n        sources.append(a);\n      }\n    }"
assert needle in js
js=js.replace(needle,"    const sources=$('#aet-dossier-sources');sources.replaceChildren();sources.hidden=true;")
needle="    if(e && !dossierOpen && Array.isArray(e.sources)){\n      const sourceBox=el('div','aet-reader__sources');\n      sourceBox.append(el('span','',`Fuentes documentales: `));\n      for(const [i,url] of e.sources.entries()){\n        if(!/^https:\/\/(github\\.com|morpheus-eko\\.github\\.io)\\//.test(url))continue;\n        const a=el('a','',`Fuente ${i+1}`);a.href=url;a.target='_blank';a.rel='noopener noreferrer';\n        sourceBox.append(a);\n      }\n      links.append(sourceBox);\n    }"
assert needle in js
js=js.replace(needle, "    // La procedencia interna se conserva en datos, no se imprime en el relato.")
js=js.replace("const description=el('p','aet-concordance__intro','Referencias explícitas registradas en otros tomos y apartados del Códice.');","const description=el('p','aet-concordance__intro','Capítulos y crónicas relacionados con este pasaje.');")
js=js.replace("'Selecciona un capítulo en la página derecha o utiliza las flechas para recorrer el contenido. Los conceptos relacionados permiten cruzar entre tomos.';", "'Explora los capítulos desde la hoja izquierda. Las referencias y los emblemas enlazan los distintos saberes y pueblos de Aeternalis.';")
js=js.replace("(e.paragraphs?e.paragraphs.join('\\n\\n'):(e.status==='indice'?'Entrada de índice en desarrollo. El texto completo se incorporará desde las fuentes canónicas del proyecto.':'Ficha introductoria vinculada al universo. El artículo completo se incorporará desde la fuente de referencia.')):", "(e.paragraphs?e.paragraphs.join('\\n\\n'):e.description||'Las crónicas de esta materia forman parte de la tradición de Aeternalis.'):")
js=js.replace("$('#aet-reader-description').hidden=dossierOpen;", "$('#aet-reader-description').hidden=dossierOpen||Boolean(e?.blocks?.length);\n    renderFullBlocks(e);\n    paintArt(t,e,dossier);")
js=js.replace("for(const pair of e.meta){const item=el('div','aet-entry-meta__item');", "for(const pair of e.meta){if(/fuente|documento|revision|estado editorial|origen de ficha/i.test(String(pair[0])))continue;const item=el('div','aet-entry-meta__item');")
js=js.replace("const btn=el('button','aet-reader__chapter-link');btn.type='button';", "const btn=el('button','aet-reader__chapter-link');btn.type='button';\n      const mark=el('img','aet-reader__chapter-icon');mark.alt='';mark.loading='lazy';mark.src=artUrl(entryArt(t,entry).seal);btn.append(mark);")
js=js.replace("$('#aet-reader-index-heading').textContent=dossierOpen?'Glosario '+dossier.race:'Índice del tomo';", "$('#aet-reader-index-heading').textContent=dossierOpen?'Apartados de '+dossier.race:'Índice del tomo';")
js=js.replace("(dossierOpen?'Glosario '+dossier.race:'Índice del tomo')", "(dossierOpen?'Apartados de '+dossier.race:'Índice del tomo')")
# Evitar título de capítulo con esqueleto autoral dentro de subtítulos regionales.
js=js.replace("$('#aet-reader-summary').textContent=e?e.description:t.subtitle+'. Este tomo reúne entradas relacionadas y sus vínculos con las demás disciplinas de Aeternalis.';", "$('#aet-reader-summary').textContent=e?String(e.description||'').replace(/\\s*[|·]\\s*Inspiraci[oó]n:.*$/i,''):t.subtitle+'. Sus capítulos recorren historias, personas, lugares y saberes de Aeternalis.';")
pwrite(file,js)

# Gran área visual izquierda para navegación y a la derecha para lectura.
css=r'''
/* v1.3 · Libro iluminado con la biblioteca visual original del proyecto.
   La página derecha del DOM contiene el índice, ahora situada a la izquierda;
   la página izquierda del DOM contiene la lectura, ahora a la derecha. */
.aet-codex .aet-reader__book{grid-template-columns:minmax(0,.91fr) minmax(0,1.09fr)}
.aet-codex .aet-reader__page--right{order:1;border-right:2px solid #8c6143;}
.aet-codex .aet-reader__page--left{order:2;border-right:0!important;border-left:2px solid #a78765;}
.aet-codex .aet-reader__spine{left:calc(45.5% - 13px);}
.aet-codex .aet-reader__page--left,.aet-codex .aet-reader__page--right{
  background-color:#dcc096; background-blend-mode:soft-light,multiply,multiply,multiply,normal;
}
.aet-codex .aet-reader__running-title{letter-spacing:.15em}
.aet-codex .aet-reader__article{position:relative;isolation:isolate;overflow:visible}
.aet-codex .aet-reader__article::before{
  content:'';position:absolute;right:-10px;bottom:3%;width:110px;height:128px;
  background:var(--aet-chapter-corner) center/contain no-repeat;
  opacity:.28;pointer-events:none;z-index:-1;
}
.aet-codex .aet-reader__rule{display:flex;align-items:center;justify-content:center;margin:15px 0 20px;min-height:43px}
.aet-codex .aet-reader__rule img{max-width:170px;max-height:49px;width:auto;height:auto;object-fit:contain;opacity:.93;filter:sepia(.17) drop-shadow(0 2px 1px #51362525)}
.aet-codex .aet-reader__index-head{margin-top:0;padding-top:11px}
.aet-codex .aet-art__index-seal{display:flex;align-items:center;gap:12px;margin-top:13px;min-height:64px;
 background:linear-gradient(90deg,#6746321a,#edcb8c2d,#694b2c16);border-top:1px solid #a880573a;border-bottom:1px solid #95704c55;
 padding:8px 14px;color:#65462c;font-variant:small-caps;letter-spacing:.08em}
.aet-codex .aet-art__index-seal img{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 2px 4px #5a3a2b4c)}
.aet-codex .aet-art__index-seal span{font-family:'Cinzel Decorative','Palatino Linotype',serif;font-size:clamp(12px,1.18vw,15px)}
.aet-codex .aet-art__chapter{float:right;width:min(36%,190px);margin:5px 0 17px 22px;
 padding:9px 6px 6px;border:1px solid #946a4666;border-radius:9px;
 background:linear-gradient(145deg,#edd3a244,#b3885b16);box-shadow:0 5px 15px #553d2a19;
 text-align:center}
.aet-codex .aet-art__chapter[hidden]{display:none!important}
.aet-codex .aet-art__chapter img{max-width:100%;max-height:205px;width:auto;display:block;margin:0 auto;object-fit:contain;filter:drop-shadow(0 4px 6px #4d382a41)}
.aet-codex .aet-art__chapter figcaption{font-family:'Cinzel Decorative',serif;font-size:9px;color:#765437;line-height:1.4;margin-top:7px}
.aet-codex .aet-reader__chapter-link{
 display:flex;align-items:center;gap:12px;border-radius:6px;
 margin:3px 1px;padding:10px 12px;min-height:61px;
 border:1px solid var(--aet-row-edge,#9b764f);background:linear-gradient(125deg,var(--aet-row-wash,#dbc59a),#f2dfb55c);
 box-shadow:inset 0 1px 0 #fff2cdad,0 3px 4px #52352222;
 color:var(--aet-row-ink,#543826)}
.aet-codex .aet-reader__chapter-link::before{content:none!important}
.aet-codex .aet-reader__chapter-link:hover,.aet-codex .aet-reader__chapter-link[aria-current='true']{
 background:linear-gradient(125deg,var(--aet-row-wash,#dbc59a),#f8e2b08f);border-color:#7b5338;box-shadow:inset 0 0 0 1px #f9e8c4,0 5px 11px #3b201c38}
.aet-codex .aet-reader__chapter-icon{width:39px;height:39px;flex:0 0 39px;object-fit:contain;
 filter:drop-shadow(0 2px 2px #432f2441);pointer-events:none}
.aet-codex .aet-reader__chapter-link span:first-of-type{min-width:0;flex:1}
.aet-codex .aet-reader__chapter-link small{margin-left:auto}
.aet-codex .aet-reader__index-head h3{font-family:'Cinzel Decorative','Palatino Linotype',serif;font-size:clamp(21px,1.8vw,30px)}
.aet-codex .aet-reader h2{font-family:'Cinzel Decorative','Palatino Linotype',serif;font-size:clamp(27px,2.35vw,42px);line-height:1.16}
.aet-codex .aet-reader__description,.aet-codex .aet-reader__blocks p,.aet-codex .aet-dossier__paragraphs p{
 font-family:'IM Fell English','EB Garamond','Georgia',serif;
 font-size:clamp(17px,1.45vw,20px);line-height:1.75;color:#493422;letter-spacing:.008em;text-align:left;
}
.aet-codex #aet-dossier-sources[hidden],.aet-codex #aet-dossier-notes[hidden],.aet-codex #aet-dossier-status[hidden]{display:none!important}\n.aet-codex .aet-reader__blocks[hidden]{display:none!important}
.aet-codex .aet-reader__blocks{clear:both;margin:15px 0 24px;min-width:0}
.aet-codex .aet-reader__section-heading{font-family:'Cinzel Decorative',serif;font-size:clamp(17px,1.5vw,23px);
 color:#67432b;border-bottom:1px solid #a37b4c8c;padding:12px 0 8px;margin:27px 0 8px;line-height:1.3}
.aet-codex .aet-reader__field-quote{font-style:italic;margin:18px 16px;border-left:3px solid #a88556;padding-left:16px;color:#674e35}
.aet-codex .aet-reader__description{white-space:pre-line}
.aet-codex .aet-reader__page-bottom{clear:both}
@media(max-width:730px){
 .aet-codex .aet-reader__book{display:flex;flex-direction:column}
 .aet-codex .aet-reader__page--right{order:1;border-right:0;border-left:0;}
 .aet-codex .aet-reader__page--left{order:2;border-left:0}
 .aet-codex .aet-art__chapter{width:38%;margin-left:14px}
 .aet-codex .aet-reader__chapter-icon{width:33px;height:33px;flex-basis:33px}
 .aet-codex .aet-reader__chapter-link{min-height:51px;padding:8px}
}
@media(max-width:420px){.aet-codex .aet-art__chapter{width:100%;float:none;margin:15px auto}}
'''
cssfile='css/biblioteca.css';old=pread(cssfile)
if 'v1.3 · Libro iluminado' in old:raise ValueError('already styled')
pwrite(cssfile,old+'\n'+css+'\n')
# Actualizar caché del cargador y maestro vía script CI independiente (no están en raíz del bundle).
loader='loader-foroactivo.js';s=pread(loader)
s=s.replace('REVISION=\'1.2.0\'','REVISION=\'1.3.0\'').replace('v120','v130')
pwrite(loader,s)
# MANIFIESTO ya actualizado por el parche narrativo.
print('V1.3 visual: izquierda navegación / derecha lectura; ocho familias de assets y temas específicos; textos largos en bloques')
