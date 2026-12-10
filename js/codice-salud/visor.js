/* AETERNALIS · Tomo de Medicina · Códice de la Salud v3.8.0 · Folios delimitados; CSS y datos separados. */
(function initCodiceSalud(){
 'use strict';
 const root=document.getElementById('ae-codice-salud');
 if(!root||root.dataset.acsBoot)return;
 root.dataset.acsBoot='loading';
 const BASE=root.hasAttribute('data-standalone')?new URL('../',window.location.href).href:'https://morpheus-eko.github.io/aeternalis/';
 const HERBARIUM=BASE+'herbario.html#';
 const DATA=BASE+'data/codice-salud/compendio.json?v=2.5.0';
 const GLOSSES_DATA=BASE+'data/codice-salud/apostillas-facultativo-v01.json?v=1.3.0';
 const COMPLETE_ARCHIVE_DATA=BASE+'data/codice-salud/archivo-laminas-completas-v01.json?v=1.1.0';
 const THEME_DATA=BASE+'assets/medicina/tomo-v02/catalogo-tematico.json?v=1.1.0';
 const ANATOMY_DATA=BASE+'assets/medicina/atlas-recortes-v01/indice-visor-racial.json?v=1.0.0';
 const CLINICAL_DATA=BASE+'data/codice-salud/iconografia-clinica-v01.json?v=1.3.0';
 const DISEASE=BASE+'data/pestilencias/enfermedades.json?v=1.4.0';
 const ART=BASE+'assets/codex/botones/gotico/';
 const SCULPT=BASE+'assets/codex/esculturas/';
 const MED=BASE+'assets/medicina/atlas-v01/';
 const EMBLEM=BASE+'assets/pestilencias/';
 const SECTION_NAMES={guarda:'Preliminares',anatomia:'De la carne',linajes:'De la generación',territorios:'De aires y tierras',herbario:'Materia médica',pestilencias:'De las pestilencias',cuidados:'De los cuidados',atlas:'Archivo anatómico'};
 const state={pages:[],sections:[],current:-1,drawer:false,drawerMode:'index',loaded:false,report:null,vit:15,race:'humano',prior:0,potion:false,spell:false,sequela:0,statBase:40,statPenalty:25,statReport:null};
 let handbook=null,rules=null,formerWidth=0,themeAssets=Object.create(null),themeDecor=Object.create(null),anatomyAssets=Object.create(null),completeArchive={},apostillas={sections:{},races:{},herbs:{},diseases:{},general:{}},clinicalAssets={herbs:Object.create(null),diseases:Object.create(null),care:null},turning=false;
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function url(path){return /^https?:\/\//.test(path||'')?path:BASE+path;}
 function img(path,alt,extra){return '<img src="'+esc(url(path))+'" alt="'+esc(alt||'')+'" loading="lazy" decoding="async"'+(extra?' class="'+extra+'"':'')+'>';}
 function imageFigure(path,caption,variant){if(!path)return '';return '<figure class="ac-figure '+(variant?'ac-figure--'+variant:'')+'"><a href="'+esc(url(path))+'" target="_blank" rel="noopener noreferrer" title="Ampliar ilustración">'+img(path,caption)+'</a><figcaption>'+esc(caption||'Lámina de consulta · ampliar ilustración')+'</figcaption></figure>';}
 function insetFigure(path,caption){if(!path)return '';return '<figure class="ac-inset-art"><a href="'+esc(url(path))+'" target="_blank" rel="noopener noreferrer" title="Examinar grabado">'+img(path,caption)+'</a><figcaption>'+esc(caption||'Estudio ilustrado')+'</figcaption></figure>';}

 function isAtlasImage(path){return typeof path==='string'&&/^assets\/medicina\/atlas-recortes-v01\/(recortes|tinta_transparente)\/[a-zA-Z0-9_/-]+\.webp$/.test(path)&&!path.includes('..');}
 function atlasGallery(r,kind){
  const group=anatomyAssets[r.id];if(!group)return '';
  const items=[];
  for(const sex of ['femenino','masculino']){
   const item=group[sex]&&group[sex][kind],path=item&&(kind==='figura'?item.pergamino:item.tinta);
   if(!isAtlasImage(path))continue;
   const label=sex==='femenino'?'Mujer':'Hombre',subject=kind==='figura'?'Estudio de la figura':item.tipo==='esqueleto'?'Estudio del esqueleto':'Detalle anatómico';
   const desc=label+' · '+subject+' · '+r.title;
   items.push('<figure class="ac-atlas-card"><a href="'+esc(url(path))+'" target="_blank" rel="noopener noreferrer" title="Ampliar grabado">'+img(path,desc)+'</a><figcaption><strong>'+esc(label)+'</strong><span>'+esc(subject)+'</span></figcaption></figure>');
  }
  if(!items.length)return '';
  return '<div class="ac-atlas-grid ac-atlas-grid--'+kind+(items.length===1?' ac-atlas-grid--single':'')+'" role="group" aria-label="Atlas comparado · '+esc(r.title)+'">'+items.join('')+'</div>';
 }

 function isClinicalAsset(path){return typeof path==='string'&&/^assets\/(medicina|codex|pestilencias)\/[a-zA-Z0-9_/-]+\.webp$/.test(path)&&!path.includes('..');}
 function archivalPlate(entry,variant){
  if(!entry||!isClinicalAsset(entry.path))return '';
  return '<figure class="ac-clinical-plate'+(variant?' ac-clinical-plate--'+variant:'')+'"><a href="'+esc(url(entry.path))+'" target="_blank" rel="noopener noreferrer" title="Examinar grabado de archivo">'+img(entry.path,entry.label||'Estudio de archivo')+'</a><figcaption>'+esc(entry.label||'Estudio de archivo')+'</figcaption></figure>';
 }
 function clinicalStudies(d,roles){
  const record=clinicalAssets.diseases[d.id];if(!record)return '';
  const panels=roles.map(role=>archivalPlate(record[role],role)).filter(Boolean);
  if(!panels.length)return '';
  return '<div class="ac-clinical-studies'+(panels.length===1?' ac-clinical-studies--single':'')+'" role="group" aria-label="Grabados anatómicos para '+esc(d.name)+'">'+panels.join('')+'</div>';
 }

 function isSpecificMedicalArt(path){return typeof path==='string'&&/^assets\/medicina\/patologias-v01\/(fd|com|sn)_(paciente|signos|organo|cuidados)(?:_tinta)?\.svg$/.test(path);}
 function specificStudies(d,roles){
  const group=clinicalAssets.diseases[d.id],records=group&&group.specific;
  if(!records)return '';
  const panels=[];
  for(const role of roles){
   const item=records[role];if(!item||!isSpecificMedicalArt(item.path))continue;
   panels.push('<figure class="ac-patology-plate ac-patology-plate--'+role+'"><a href="'+esc(url(isSpecificMedicalArt(item.archival)?item.archival:item.path))+'" target="_blank" rel="noopener noreferrer" title="Ampliar grabado clínico">'+img(item.path,item.label||'Estudio patológico de '+d.name)+'</a><figcaption>'+esc(item.label||'Grabado clínico')+'</figcaption></figure>');
  }
  if(!panels.length)return '';
  return '<div class="ac-pathology-art ac-pathology-art--'+esc(d.id)+(panels.length===1?' ac-pathology-art--single':'')+'" role="group" aria-label="Láminas originales sobre '+esc(d.name)+'">'+panels.join('')+'</div>';
 }
 function isBoticaArt(path){
  return isClinicalAsset(path)||typeof path==='string'&&/^assets\/(?:explorador\/objetos\/exp-\d{3}|decoracion\/escenas\/dec-\d{3}-[a-z0-9-]+)\.webp$/.test(path);
 }
 function studyOf(h){
  const s=h.fieldStudy;
  return s&&/^exp-\d{3}$/.test(s.id)&&typeof s.image==='string'&&
   (s.image==='assets/explorador/flora/'+s.id+'.webp'||s.image==='assets/explorador/flora/'+s.id+'.png')?s:null;
 }
 function herbInstrument(h){
  const item=clinicalAssets.herbs[h.id],s=studyOf(h);
  if(!s||!s.encounter)return '';
  const drawing=item&&isBoticaArt(item.instrument)?'<a href="'+esc(url(item.instrument))+'" target="_blank" rel="noopener noreferrer" title="Ampliar detalle">'+img(item.instrument,item.instrumentLabel||'Objeto del cuaderno de campo')+'</a>':'';
  return '<aside class="ac-field-tale">'+drawing+'<div><strong>Al margen del camino</strong><p>'+esc(s.encounter)+'</p></div></aside>';
 }
 function careInstruments(d){
  const care=clinicalAssets.care;if(!care)return '';
  const pairs=[[care.potion,rules.rules.potion,d.potion],[care.spell,rules.rules.spell,d.spell]];
  const parts=pairs.filter(([item])=>item&&isClinicalAsset(item.path)).map(([item,name,value])=>'<figure class="ac-care-illustration"><a href="'+esc(url(item.path))+'" target="_blank" rel="noopener noreferrer" title="Consultar iconografía de archivo">'+img(item.path,item.label||name)+'</a><figcaption><strong>'+esc(name)+' · +'+esc(value)+'</strong><span>'+esc('Anotación del libro de botica')+'</span></figcaption></figure>');
  if(!parts.length)return '';
  return '<div class="ac-care-illustrations" aria-label="Protecciones reglamentadas: ilustración ornamental">'+parts.join('')+'</div>';
 }
 function hypothesisNarrative(d){
  if(!d)return '';
  if(d.id==='fd')return paragraphs(d.theories||[])+paragraphs(['Los médicos conservan ambas teorías como explicaciones rivales del origen de la Fiebre de Driadem.']);
  if(d.id==='com')return paragraphs(d.theories||[])+paragraphs(['La flor parasitaria descrita por Niellis sigue ocupando las discusiones de los facultativos de Ushios.']);
  if(d.id==='sn')return paragraphs(['El contacto con sangre negra transmite la Sangrenegra. Las crónicas de Alto Reeve también relacionan la dolencia con un veneno preparado en aquella ciudad.'])+
   offrol('En los temas correspondientes también se registra exposición por el veneno de Alto Reeve. La frecuencia de las tiradas posteriores a la primera exposición no está fijada y requiere resolución del staff.');
  return paragraphs(d.theories||[]);
 }
 function diseaseMotif(d){return d.id==='fd'?'assets/medicina/atlas-v01/02_figuras_pergamino/humanos/pulmones.webp':d.id==='com'?'assets/medicina/atlas-v01/02_figuras_pergamino/humanos/pulmones.webp':'assets/medicina/atlas-v01/02_figuras_pergamino/humanos/corazon.webp';}
 function paragraphs(items){return (items||[]).filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('');}
 function offrol(text){
  if(!text||!String(text).trim())return '';
  return '<p class="ac-offrol"><em><strong>Off rol:</strong> '+esc(text)+'</em></p>';
 }
 function loreAndRules(p){return paragraphs(p.text)+(p.offrol?offrol(p.offrol):'')+glossPage(p,'section');}
 function label(text){return '<span class="ac-overline">'+esc(text)+'</span>';}
 function field(name,text){return '<div class="ac-field"><dt>'+esc(name)+'</dt><dd>'+esc(text)+'</dd></div>';}
 function note(text,author,heading){
  const body=typeof text==='string'&&text.trim()?text.trim():'El cuerpo cuenta una historia que la tinta no alcanza a recoger por entero.';
  const signature=typeof author==='string'&&author.trim()?author.trim():'Autor desconocido';
  return '<aside class="ac-marginalia ac-marginalia--signed" aria-label="Apostilla del facultativo"><div class="ac-marginalia__heading">'+img('assets/codex/separadores/pluma_dorada_01.webp','')+'<span>'+esc(heading||'Nota del facultativo')+'</span></div><p class="ac-marginalia__handwriting">«'+esc(body)+'»</p><footer class="ac-marginalia__signature">— '+esc(signature)+'</footer></aside>';
 }
 function glossRecord(record,heading){
  if(!record||typeof record!=='object'||typeof record.text!=='string'||!record.text.trim())return '';
  return note(record.text,record.author||'Autor desconocido',heading);
 }
 function glossDisease(d,kind){
  const row=d&&apostillas.diseases&&apostillas.diseases[d.id];
  return glossRecord(row&&row[kind],'Observación del facultativo');
 }
 function glossGeneral(kind){
  return glossRecord(apostillas.general&&apostillas.general[kind],'Apostilla del registro');
 }
 function glossPage(p,kind){
  if(!p)return '';
  if(p.race){const row=apostillas.races&&apostillas.races[p.race.id];return glossRecord(row&&row[kind],'Cuaderno del anatomista');}
  if(p.archive&&p.archive.raceId){const row=apostillas.races&&apostillas.races[p.archive.raceId];return glossRecord(row&&row.archive,'Registro del anatomista');}
  if(p.herb){const row=apostillas.herbs&&apostillas.herbs[p.herb.id];return glossRecord(row&&row[kind],'Apunte del herbolario');}
  if(p.disease)return glossDisease(p.disease,kind);
  return glossRecord(apostillas.pages&&apostillas.pages[p.title],'Apostilla del cuaderno');
 }

 function add(section,type,title,props){state.pages.push(Object.assign({section,type,title},props||{}));}
 function alignSpread(section){if(state.pages.length%2!==0)add(section,'interleaf','Del umbral de los folios',{subtitle:'Lámina de guarda',voice:'Archivo del facultativo',status:'Ornamento de capítulo'});}
 const HERB_THEMES={'Flor del vaho azul':'montaraces','Raicilla de escarcha':'montaraces','Alga de farol':'yugen','Pétalo de zafiro tardío':'yugen','Resina de lianas quietas':'amarant','Helecho de gota roja':'amarant','Candelaria de veta':'enanos','Brezo de trébol negro':'elfos','Yerba del sendero bajo':'norin','Corteza de luz oblicua':'sinhair','Sal de junco negro':'humanos'};
 const TERRITORY_THEMES={'De las montañas':'montaraces','De las minas y los talleres':'enanos','De los valles cultivados':'norin','De las Tres Costas':'yugen'};
 const ARCHIVE_THEMES={'Altos Elfos':'elfos','Humanos':'humanos','Nórin':'norin','Yūgen':'yugen','Montaraces':'montaraces','Enanos':'enanos',"Sin'hair":'sinhair','Amarant':'amarant'};
 const SECTION_ART={
  guarda:{icon:'assets/codex/separadores/libro_alas_01.webp',decor:'assets/codex/objetos/pila_libros_01.webp'},
  anatomia:{icon:'assets/codex/separadores/craneo_astrolabio_01.webp',decor:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/corazon.webp'},
  linajes:{icon:'assets/codex/emblemas/arbol_ancestral_01.webp',decor:'assets/codex/separadores/filigrana_dorada_01.webp'},
  territorios:{icon:'assets/codex/objetos/esfera_armilar_01.webp',decor:'assets/codex/objetos/esfera_armilar_01.webp'},
  herbario:{icon:'assets/codex/separadores/silvestre_hojas_jade_01.webp',decor:'assets/codex/separadores/flor_lirio_01.webp'},
  pestilencias:{icon:'assets/pestilencias/emblema-fiebre-driadem.webp',decor:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/pulmones.webp'},
  cuidados:{icon:'assets/codex/separadores/pluma_dorada_01.webp',decor:'assets/codex/objetos/linterna_magica_01.webp'},
  atlas:{icon:'assets/codex/emblemas/arcada_gotica_01.webp',decor:'assets/codex/separadores/estrella_brujula_01.webp'}
 };
 const INDEX_ART={
  left:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/corazon.webp',
  right:'assets/codex/objetos/esfera_armilar_01.webp',
  corner:'assets/codex/esquinas/bronce_superior_derecha_01.webp',
  footer:'assets/codex/separadores/libro_alas_01.webp',
  seal:'assets/codex/sellos/lacre_rojo_brujula_01.webp'
 };
 function buildPages(){
  state.pages=[];state.sections=[];
  add('guarda','contents','Tabla de folios',{subtitle:'Índice de las materias',voice:'El archivista'});
  add('guarda','cover','El Códice de la Salud',{subtitle:'Del arte de conocer la carne y sus dolencias',image:MED+'01_laminas_originales/humanos.webp',voice:'Una recopilación de cirujanos, boticarios, parteras, sacerdotes, chamanes y viajeros',text:['No todo mal tiene nombre ni toda mano conoce su remedio. Estas hojas conservan las observaciones que las eras dejaron en los cuerpos y en la memoria.'],status:'Obra médica de ficción · edición de estudio'});
  handbook.intros.forEach(n=>add('guarda','essay',n.title,{subtitle:n.subtitle,voice:n.voice,text:n.text,image:n.image,status:'Testimonio literario'}));
   alignSpread('anatomia');
  handbook.races.forEach(r=>{
   add('anatomia','race-figure',r.title,{race:r,subtitle:r.subtitle,voice:r.voice,image:r.image,caption:'Lámina anatómica de '+r.title,status:r.status});
   add('anatomia','race-notes','Notas sobre '+r.title,{race:r,subtitle:'Del cuerpo, los hábitos y sus riesgos',voice:r.voice,image:r.detail,caption:r.detailTitle,status:r.status});
  });
  handbook.lineage.forEach(x=>add('linajes','essay',x.title,{subtitle:x.subtitle,voice:x.voice,text:x.text,image:x.image,status:'Cuaderno de genealogías'}));
  handbook.environments.forEach(x=>add('territorios','territory',x.title,{theme:TERRITORY_THEMES[x.title]||'general',territory:x,subtitle:x.place,voice:x.narrator,image:x.image,status:'Observación geográfica, no regla de enfermedad'}));
  add('herbario','herb-preface','De las hierbas humildes',{subtitle:'Las hojas, las raíces y su oficio',voice:'Apostilla del boticario',text:['En mi primera temporada dibujé una flor azul y apunté junto a ella la palabra «nieve». La guía me devolvió el cuaderno. Quería saber si la nieve seguía entera o si corría ya entre las piedras. De aquella pregunta dependía que volviéramos al risco en busca del vaho azul.','Desde entonces dibujo cada materia de botica en el centro de la hoja. Debajo dejo sitio para otra especie que pueda llevar a engaño. El ojo aprende pronto a reconocer un parecido. Distinguir en qué se apartan las dos me ha costado años.'],offrol:'Estas materias ficticias sirven para narrar escenas en Aeternalis. Sus usos carecen de efectos automáticos sobre atributos, secuelas o tiradas.',image:'assets/codex/paginas/pergamino_arbol_01.webp',status:'Cuaderno del herbolario'});
  add('herbario','herb-index','Índice de la botica',{subtitle:'De las plantas, los hongos y las sales',voice:'Cuaderno del herbolario'});
  alignSpread('herbario');
  handbook.herbs.forEach((h,i)=>{
   const meta={theme:HERB_THEMES[h.name]||'general',herb:h,subtitle:i<4?'Hierbas de botica y camino':'Hierbas de comarca',voice:h.source,status:h.status,image:h.image,marginImage:h.detail,caption:'Lámina botánica del herbolario'};
   add('herbario','herb-plate',h.name.replace(/\*/g,''),Object.assign({},meta,{subtitle:'Cuaderno de campo · estudio botánico'}));
   add('herbario','herb',h.name.replace(/\*/g,''),meta);
  });
  add('pestilencias','essay','De las enfermedades conocidas',{subtitle:'Las tres pestilencias del mundo conocido',voice:'Del libro de afecciones y testigos',text:['Tres expedientes reúnen las dolencias que los viajeros temen nombrar: la Fiebre de Driadem, el Canto de la Orquídea Marchita y la Sangrenegra.','Los testimonios conservan sus síntomas, los lugares donde fueron observadas y las secuelas que dejan a su paso. Los facultativos discuten las causas cuando estas permanecen ocultas.'],offrol:'Los umbrales, modificadores y secuelas se rigen por el reglamento de pestilencias. Las calculadoras muestran probabilidades, no efectúan tiradas oficiales y no modifican fichas de personaje.',image:'assets/medicina/atlas-v01/02_figuras_pergamino/anatomia_no_muerta/tejido_necrosado.webp',status:'Archivo de enfermedades'});
   alignSpread('pestilencias');
   add('pestilencias','disease-table','Tabla general de pestilencias',{subtitle:'Umbrales y protecciones autorizadas',voice:'Libro de cuentas de exposición',image:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/pulmones.webp',status:'Datos reglamentarios'});
   add('pestilencias','race-matrix','Tabla de resistencias',{subtitle:'Modificadores raciales en la exposición',voice:'Registro de resistencias',image:'assets/medicina/atlas-v01/01_laminas_originales/humanos.webp',status:'Datos reglamentarios'});
  rules.diseases.forEach(d=>{
   add('pestilencias','disease',d.name,{disease:d,subtitle:d.subtitle,voice:d.origin,image:EMBLEM+d.emblem,status:'Reglamento y observaciones recogidas'});
    add('pestilencias','clinical','Historia clínica: '+d.name,{disease:d,subtitle:'Cuaderno de observaciones del facultativo',voice:'Testimonios originales compilados',image:diseaseMotif(d),marginImage:EMBLEM+d.emblem,status:'Relatos clínicos del reglamento'});
    add('pestilencias','exposure','Exposición: lugares y contacto',{disease:d,subtitle:d.name+' · entrada en el registro de contagios',voice:'Del reglamento de enfermedades',image:EMBLEM+d.emblem,status:'Condiciones documentadas'});
   add('pestilencias','calculate','Exposición: '+d.name,{disease:d,subtitle:'Libro de cuentas · 1d100',voice:'Mesa de cálculos del facultativo',image:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/corazon.webp',status:'Cálculo reglamentario orientativo'});
   add('pestilencias','stages','Secuelas: '+d.name,{disease:d,subtitle:'Del registro de las consecuencias',voice:'Cuaderno de secuelas',image:diseaseMotif(d),status:'Reglamento existente'});
   add('pestilencias','theory','Hipótesis: '+d.name,{disease:d,subtitle:'De la etiología disputada',voice:'Apuntes de exploradores y médicos',image:EMBLEM+d.emblem,status:'Cuaderno de etiología'});
  });
   add('pestilencias','attributes','Cálculo de atributos y secuelas',{subtitle:'Ejemplo del reglamento: 40 puntos con −25 %',voice:'Mesa de consulta · redondeo hacia arriba',image:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/corazon.webp',status:'Herramienta orientativa'});
  rules.faq.forEach((f,i)=>add('pestilencias','faq','Consulta del reglamento '+(i+1),{faq:f,subtitle:'Preguntas frecuentes y glosas',voice:'Registro de consultas',status:'Respuesta reglamentaria'}));
  add('cuidados','essay','Del alivio y sus límites',{subtitle:'De la compasión y el oficio',voice:'Glosa del médico de campaña',image:'assets/medicina/herbario-v01/02_figuras_pergamino/llanten_de_bruma_provisional/f07_planta_completa.webp',text:['En la botica se ordenan vendajes, observaciones, hierbas y testimonios de hechicería. El enfermo encuentra en estas manos descanso, alivio y compañía aun cuando no se conozca el remedio de su mal.','La Poción de Ouriler y el Velo de Astarax figuran entre las protecciones empleadas por los sanadores antes de atravesar regiones peligrosas. Sus efectos se estudian junto a cada pestilencia.'],offrol:'La Poción de Ouriler y el Velo de Astarax conceden exclusivamente los modificadores de exposición establecidos para cada enfermedad; no revierten contadores de secuela.',status:'Cuaderno de tratamientos'});
   rules.diseases.forEach(d=>add('cuidados','care','Cuidados: '+d.name,{disease:d,subtitle:'Procedimientos y límites del remedio',voice:'Cuaderno de tratamientos del facultativo',image:EMBLEM+d.emblem,marginImage:diseaseMotif(d),status:'Distingue mitigación reglamentada y cuidados narrativos'}));
  add('atlas','essay','De las hojas del dibujante',{subtitle:'De los cuerpos que guardaron su forma en el papel',voice:'Del gabinete de los anatomistas',text:['He conservado las planchas completas junto a los instrumentos del dibujante. Una mano paciente puede registrar el gesto, la curvatura de un hueso y la postura que otros olvidarían.','En las hojas siguientes figuran parejas de estudios de cada pueblo. Cada dibujo conserva su propia luz y el breve apunte de quien observó al modelo.'],image:MED+'01_laminas_originales/yugen.webp',status:'Gabinete anatómico'});
  alignSpread('atlas');
  handbook.archives.forEach(a=>{
   for(let side=0;side<2;side++)add('atlas','archive-plate',a.title+' · '+(a.raceId==='amarant'?(side===0?'Primera modelo':'Segunda modelo'):(side===0?'Varón':'Mujer')),{theme:ARCHIVE_THEMES[a.title]||'general',archive:a,plateSide:side,subtitle:'Estudio anatómico · plancha del natural',voice:'Gabinete de anatomía',image:a.image});
  });
  let previous='';state.pages.forEach((p,i)=>{p.number=i+1;if(p.section!==previous){state.sections.push({id:p.section,title:SECTION_NAMES[p.section],page:i});previous=p.section;}});
 }
 function isSingle(){return (root.getBoundingClientRect?root.getBoundingClientRect().width:root.clientWidth||1300)<1070;}
 function visibleFirst(){return isSingle()?state.current:Math.floor(state.current/2)*2;}
 function adjacentIndex(){return isSingle()?null:visibleFirst()+1;}
 function compassButton(){return '<button type="button" class="ac-compass" data-action="compass" aria-expanded="'+(state.drawer?'true':'false')+'" aria-controls="ac-compass-panel" aria-label="Abrir o cerrar la Brújula Arcana">'+img('assets/codex/botones/gotico/boton_menu_gotico_01.webp','')+'<span>Brújula Arcana</span></button>';}
 function navButton(action,asset,text,disabled){return '<button type="button" class="ac-turn ac-turn--'+esc(action)+'" data-action="'+esc(action)+'" aria-label="'+esc(text)+'" title="'+esc(text)+'" '+(disabled?'disabled':'')+'>'+img('assets/codex/botones/gotico/'+asset,'')+'</button>';}
 function pageMarkers(){
  const p=state.pages[visibleFirst()],active=p&&p.section;
  const tabs=state.sections.map((s,i)=>{
   const art=SECTION_ART[s.id]||SECTION_ART.guarda;
   return '<button type="button" class="ac-page-marker ac-page-marker--'+(['red','gold','bronze'][i%3])+(active===s.id?' is-active':'')+'" data-jump="'+s.page+'" aria-label="Abrir capítulo: '+esc(s.title)+'" title="'+esc(s.title)+'"'+(active===s.id?' aria-current="page"':'')+'>'+img(art.icon,'')+'<span>'+esc(s.title)+'</span></button>';
  }).join('');
  const jump=state.pages.findIndex(p=>p.type==='calculate');
  return '<nav class="ac-page-markers" aria-label="Cintas y marcadores de capítulos">'+
   '<button type="button" class="ac-page-marker ac-page-marker--red ac-page-marker--utility" data-action="index" aria-label="Abrir índice" title="Índice">'+img('assets/codex/botones/gotico/boton_indice_gotico_01.webp','')+'<span>Índice</span></button>'+
   tabs+
   (jump<0?'':'<button type="button" class="ac-page-marker ac-page-marker--gold ac-page-marker--utility" data-action="tools" aria-label="Abrir calculadoras" title="Herramientas">'+img('assets/codex/objetos/reloj_arena_01.webp','')+'<span>Herramientas</span></button>')+
   '<button type="button" class="ac-page-marker ac-page-marker--bronze ac-page-marker--utility" data-action="notes" aria-label="Leer notas del facultativo" title="Notas">'+img('assets/codex/separadores/pluma_dorada_01.webp','')+'<span>Notas</span></button></nav>';
 }
 function tableOfContents(){
  const rows=state.sections.map((section,i)=>{
   const art=SECTION_ART[section.id]||SECTION_ART.guarda;
   return '<button type="button" class="ac-index-entry" data-jump="'+section.page+'" title="Abrir '+esc(section.title)+'">'+'<span class="ac-index-entry__sigil"><span class="ac-index-entry__fallback" aria-hidden="true">✥</span>'+img(art.icon,'','ac-index-entry__symbol')+'</span><span class="ac-index-entry__text"><strong>'+esc(section.title)+'</strong><em>Folio '+(section.page+1)+'</em></span><span class="ac-index-entry__rule" aria-hidden="true"></span></button>';
  }).join('');
  return '<div class="ac-index-chapter"><div class="ac-index-ornaments" aria-hidden="true">'+img(INDEX_ART.left,'','ac-index-ornament--left')+img(INDEX_ART.right,'','ac-index-ornament--right')+img(INDEX_ART.corner,'','ac-index-ornament--corner')+'</div><div class="ac-index-cartouche">'+img(INDEX_ART.seal,'','ac-index-seal')+'<p>Las materias del facultativo</p></div><div class="ac-contents-list">'+rows+'</div><div class="ac-index-terminus" aria-hidden="true">'+img(INDEX_ART.footer,'')+'</div></div>';
 }
 function cover(p){return '<div class="ac-cover-ornament">✥ · ✥ · ✥</div><p class="ac-cover-sub">'+esc(p.subtitle)+'</p><div class="ac-opening-medical-art" aria-hidden="true">'+img('assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/corazon.webp','','ac-opening-medical-art__heart')+img('assets/codex/separadores/craneo_astrolabio_01.webp','','ac-opening-medical-art__skull')+img('assets/codex/objetos/libro_grimorio_01.webp','','ac-opening-medical-art__book')+'</div>'+paragraphs(p.text)+glossPage(p,'section');}
 function anatomy(p){const r=p.race,plates=atlasGallery(r,'figura');return '<div class="ac-folio-display">'+(plates||imageFigure(p.image,p.caption,'anatomy'))+'</div><dl class="ac-facts">'+field('Proporción',r.measure)+field('Duración de la vida',r.life)+'</dl>'+glossPage(p,'figure');}
 function raceNotes(p){const r=p.race,group=anatomyAssets[r.id],f=group&&group.femenino,margin=f&&f.detalle&&f.detalle.tinta;return insetFigure(isAtlasImage(margin)?margin:(r.inset||r.detail),'Dibujo marginal · estudio comparado')+'<h3>Del cuerpo y su entorno</h3>'+paragraphs([r.shape])+'<dl class="ac-facts">'+field('Territorios',r.habitat)+'</dl><h3>Costumbres y entorno</h3>'+paragraphs([r.habits])+'<h3>Riesgos observados</h3>'+paragraphs([r.risks])+glossPage(p,'notes');}
 function herbArt(h,thumbnail){
  const plate=h.plate;
  if(!plate||!/^assets\/medicina\/herbario-v55\/folio-[12]\.webp$/.test(plate.image)||
     !Array.isArray(plate.rect)||plate.rect.length!==4||!plate.rect.every(Number.isInteger)||
     !Number.isInteger(plate.width)||!Number.isInteger(plate.height))return '';
  const [x,y,w,height]=plate.rect;
  if(x<0||y<0||w<=0||height<=0||x+w>plate.width||y+height>plate.height)return '';
  const label=thumbnail?'aria-hidden="true"':'role="img" aria-label="'+esc(h.name)+'"';
  return '<svg class="ac-botanical-cut" viewBox="'+plate.rect.join(' ')+'" width="'+w+'" height="'+height+'" overflow="hidden" focusable="false" '+label+' xmlns="http://www.w3.org/2000/svg">'+
   '<image href="'+esc(url(plate.image))+'" width="'+plate.width+'" height="'+plate.height+'"/></svg>';
 }
 function herbIndex(){
  const list=state.pages.map((p,i)=>{
   if(p.type!=='herb-plate')return '';
   const h=p.herb,s=studyOf(h);
   const icon=herbArt(h,true)||img(SECTION_ART.herbario.icon,'');
   return '<button type="button" data-jump="'+i+'">'+icon+'<span><strong>'+esc(h.name.split(' · ')[0])+'</strong><small>'+esc(s?s.organ:'Materia médica')+' · f. '+p.number+'</small></span></button>';
  }).join('');
  return '<nav class="ac-botica-list" aria-label="Materias de botica">'+list+'</nav>';
 }
 function herbPreface(p){
  const index=state.pages.findIndex(x=>x.type==='herb-index');
  return paragraphs(p.text)+'<a class="ac-herb-volume" href="'+esc(HERBARIUM+'medicina')+'" target="_blank" rel="noopener noreferrer">'+
   img('assets/decoracion/libros/dec-003-libro-arbol-medallon-turquesa.webp','')+'<span><small>Volumen independiente</small><strong>Abrir el Herbario</strong><em>Láminas de campo y materias de botica</em></span></a>'+
   (isSingle()?'<button class="ac-herb-skip" type="button" data-jump="'+index+'">Ver el índice de la botica</button>':'')+offrol(p.offrol)+glossPage(p,'section');
 }
 function herbNav(p){
  const index=state.pages.findIndex(x=>x.type==='herb-index');
  const plate=p.type==='herb-plate';
  const other=plate?p.number:p.number-2;
  return '<nav class="ac-herb-nav" aria-label="Consultar esta materia">'+
   (isSingle()?'<button type="button" data-jump="'+other+'">'+(plate?'Ver ficha medicinal':'Ver lámina comparada')+'</button>':'')+
   '<button type="button" data-jump="'+index+'">Índice de botica</button>'+
   '<a href="'+esc(HERBARIUM+p.herb.id)+'" target="_blank" rel="noopener noreferrer">Abrir en el Herbario</a></nav>';
 }
 function herbPlate(p){
  const h=p.herb,s=studyOf(h);
  if(!s)return imageFigure(h.image,h.imageStatus,'botanical')+glossPage(p,'plate');
  const cut=herbArt(h,false);
  const portrait=cut?'<figure class="ac-herb-portrait"><a href="'+esc(url(h.plate.image))+'" target="_blank" rel="noopener noreferrer" title="Ver las ocho materias del pliego" aria-label="Ver el pliego completo de '+esc(h.name)+'">'+cut+'</a>'+
   '<figcaption><strong>'+esc(s.organ)+'</strong><span>'+esc(h.region)+'</span></figcaption></figure>':'';
  const parallel='<aside class="ac-field-comparison"><a class="ac-field-print" href="'+esc(url(s.image))+'" target="_blank" rel="noopener noreferrer" title="Ampliar lámina de comparación">'+img(s.image,s.name+' · especie de comparación')+'</a>'+
   '<small>Especie de comparación</small><a class="ac-field-name" href="'+esc(HERBARIUM+s.id)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a>'+
   '<p>'+esc(s.note)+'</p></aside>';
  const archives='<details class="ac-herb-archive"><summary>Dos grabados de archivo</summary><div>'+
   imageFigure(h.image,h.imageStatus,'archive')+imageFigure(h.detail,h.illustrationNote,'archive')+'</div></details>';
  return portrait+parallel+archives+herbNav(p)+glossPage(p,'plate');
 }
 function interleaf(p){const art=SECTION_ART[p.section]||SECTION_ART.guarda;return '<div class="ac-interleaf">'+img(art.decor,'')+'<div class="ac-interleaf__line">'+img('assets/codex/separadores/filigrana_dorada_01.webp','')+'</div><p>Del arte de observar y conservar el conocimiento.</p></div>';}
 function herbPage(p){
  const h=p.herb,s=studyOf(h);
  const study=s?field('Parte de interés',s.organ)+field('Observación',s.season):'';
  return '<div class="ac-herb-profile"><p>'+esc(h.description)+'</p></div>'+
   '<dl class="ac-facts">'+field('Hábitat',h.region)+study+field('Preparación tradicional',h.preparation)+field('Uso referido',h.usage)+field('Límite',h.limits)+field('Precaución',h.risk)+'</dl>'+
   herbInstrument(h)+(isSingle()?herbNav(p):'')+glossPage(p,'page');
 }
 function diseasePage(p){const d=p.disease;return '<div class="ac-disease-seal">'+imageFigure(p.image,d.name+' · sello patológico','seal')+'</div>'+(specificStudies(d,['patient','signs'])||clinicalStudies(d,['anatomy']))+paragraphs([d.summary])+glossDisease(d,'disease');}
 function pathologyDeterioration(d,context){
  if(!d||d.id!=='fd')return '';
  const examples=context==='clinical'?
   [{path:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/anatomia_no_muerta/tejido_necrosado.webp',archive:'assets/medicina/atlas-v01/02_figuras_pergamino/anatomia_no_muerta/tejido_necrosado.webp',label:'Alteración del tejido · analogía ilustrada'}]:
   [{path:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/anatomia_no_muerta/cuerpo_frontal.webp',archive:'assets/medicina/atlas-v01/02_figuras_pergamino/anatomia_no_muerta/cuerpo_frontal.webp',label:'Deterioro corporal · estudio comparativo'},
    {path:'assets/medicina/atlas-v01/03_figuras_tinta_transparente/anatomia_no_muerta/pulmones_necrosados.webp',archive:'assets/medicina/atlas-v01/02_figuras_pergamino/anatomia_no_muerta/pulmones_necrosados.webp',label:'Deterioro pulmonar · estudio comparativo'}];
  return '<aside class="ac-deterioration-study" aria-label="Referencias anatómicas de deterioro corporal"><p class="ac-deterioration-study__eyebrow">Cuaderno de alteraciones orgánicas</p><div class="ac-deterioration-study__plates">'+examples.map(a=>'<figure><a href="'+esc(url(a.archive||a.path))+'" target="_blank" rel="noopener noreferrer" title="Ampliar estudio anatómico">'+img(a.path,a.label)+'</a><figcaption>'+esc(a.label)+'</figcaption></figure>').join('')+'</div></aside>'+glossDisease(d,context==='clinical'?'deterioro':'deterioroStages');
 }
 function isArchivePlate(path){
  return typeof path==='string'&&/^assets\/medicina\/atlas-recortes-v01\/fuentes_webp\/[a-zA-Z0-9_-]+\.webp$/.test(path)&&!path.includes('..');
 }
 function archiveRace(p){
  const a=p.archive,record=completeArchive[a.raceId],plate=record&&record.folios&&record.folios[p.plateSide];
  if(!plate||!isArchivePlate(plate.path))return '<div class="ac-archive-pending">'+imageFigure(p.image,a.title,'archive')+'</div>';
  const caption=plate.caption||'Lámina anatómica';
  const comment=plate.note&&typeof plate.note.text==='string'&&plate.note.text.trim()?
   '<aside class="ac-archive-marginal-note" aria-label="Apunte del dibujante"><p>«'+esc(plate.note.text)+'»</p><div>— '+esc(plate.note.author||'Autor desconocido')+'</div></aside>':'';
  return '<div class="ac-archive-fullpage"><figure class="ac-archive-original">'+
   '<a href="'+esc(url(plate.path))+'" target="_blank" rel="noopener noreferrer" title="Abrir plancha anatómica completa">'+img(plate.path,a.title+' · '+caption)+'</a>'+
   '<figcaption><span>'+esc(caption)+'</span><small>'+(a.raceId==='amarant'?(p.plateSide===0?'Primera modelo':'Segunda modelo'):(p.plateSide===0?'Varón':'Mujer'))+' · '+esc(a.title)+'</small></figcaption>'+
   '</figure>'+comment+
   '<div class="ac-archive-ribbon" aria-hidden="true">'+img('assets/codex/separadores/filigrana_dorada_01.webp','')+'</div></div>';
 }

 function stagesPage(p){const d=p.disease;return (specificStudies(d,['signs','organ'])||clinicalStudies(d,['consequence'])||imageFigure(p.image,'Estudio anatómico de las secuelas','detail'))+offrol('Si la tirada modificada no supera el umbral, se añade un contador de secuela.')+'<ol class="ac-stage-list">'+d.stages.map(s=>'<li><strong>'+esc(s.count+'. '+s.title)+'</strong>'+offrol(s.effect)+'</li>').join('')+'</ol>'+pathologyDeterioration(d,'stages')+glossDisease(d,'stages');}
 function theoryPage(p){const d=p.disease;return imageFigure(p.image,'Sello de '+d.name,'seal')+hypothesisNarrative(d)+glossDisease(d,'theory');}
 function fmt(n){return Number(n).toLocaleString('es-CL');}
 function sign(n){return n>0?'+'+fmt(n):fmt(n);}
 function calc(d){const modifier=state.vit+(5*state.prior)+(d.raceBonus[state.race]||0)+(state.potion?d.potion:0)+(state.spell?d.spell:0);const needed=Math.floor(d.target-modifier)+1;const chance=Math.max(0,Math.min(100,101-Math.max(1,needed)));return {modifier,needed,chance,fail:100-chance};}
 function formPage(p){const d=p.disease;const raceOptions=rules.races.map(r=>'<option value="'+esc(r.id)+'" '+(state.race===r.id?'selected':'')+'>'+esc(r.label)+'</option>').join('');const prior=Array.from({length:5},(_,i)=>'<option value="'+i+'" '+(state.prior===i?'selected':'')+'>'+i+'</option>').join('');let result='';if(state.report&&state.report.disease===d.id){const r=state.report.value;result='<div class="ac-result" role="status"><strong>Modificador '+sign(r.modifier)+'</strong><span>Necesitas '+(r.needed<1?'cualquier resultado':r.needed>100?'un resultado imposible':r.needed+' o más')+' en 1d100.</span><span>Posibilidad de superar el umbral: <b>'+r.chance+' %</b> · de sumar una secuela: '+r.fail+' %.</span></div>';}
 return imageFigure(p.image,'La carne y sus riesgos · grabado de consulta','detail')+offrol('El resultado modificado de 1d100 debe superar estrictamente '+d.target+'. Esta calculadora no efectúa una tirada oficial.')+'<div class="ac-form-grid"><label>Vitalidad (VIT)<input data-field="vit" type="number" min="0" max="9999" inputmode="numeric" value="'+state.vit+'"></label><label>Raza<select data-field="race">'+raceOptions+'</select></label><label>Exposiciones anteriores<select data-field="prior">'+prior+'</select></label><label class="ac-checkbox"><input type="checkbox" data-field="potion" '+(state.potion?'checked':'')+'>Poción de Ouriler (+'+d.potion+')</label><label class="ac-checkbox"><input type="checkbox" data-field="spell" '+(state.spell?'checked':'')+'>Velo de Astarax (+'+d.spell+')</label></div><button class="ac-calculate" type="button" data-action="calculate">Calcular probabilidad</button>'+result+glossDisease(d,'calculate');}

 function diseaseTable(p){return '<div class="ac-pestilences-frontispiece" aria-hidden="true">'+
  img('assets/codex/separadores/filigrana_dorada_01.webp','','ac-pestilences-frontispiece__filigree')+
  img('assets/codex/cabeceras/libro_velas_01.webp','','ac-pestilences-frontispiece__book')+
  img('assets/codex/separadores/filigrana_dorada_01.webp','','ac-pestilences-frontispiece__filigree ac-pestilences-frontispiece__filigree--right')+
  '</div><p class="ac-pestilences-intro">Tres afecciones han sido recogidas en este registro. En sus expedientes se describen las dolencias, los testimonios y las consecuencias observadas.</p>'+offrol('La tabla reúne los umbrales de exposición, los modificadores y los contadores del reglamento.')+'<div class="ac-table-scroll"><table class="ac-med-table"><caption>Valores de la tirada de exposición (1d100)</caption><thead><tr><th>Enfermedad</th><th>Superar</th><th>Ouriler</th><th>Astarax</th><th>Secuelas mortales</th></tr></thead><tbody>'+rules.diseases.map(d=>'<tr><th scope="row">'+esc(d.name)+'</th><td>'+d.target+'</td><td>+'+d.potion+'</td><td>+'+d.spell+'</td><td>'+d.deathAt+'</td></tr>').join('')+'</tbody></table></div>'+glossGeneral('table');}
 function raceMatrix(p){const ids=rules.races;return insetFigure(p.image,'Lámina comparativa del cuerpo humano · ilustración de estudio')+offrol('Esta tabla reúne los modificadores raciales de exposición. «Otra raza» es una categoría de cálculo y no representa un pueblo adicional.')+'<div class="ac-table-scroll"><table class="ac-med-table"><caption>Bonos y penalizaciones raciales</caption><thead><tr><th>Raza</th>'+rules.diseases.map(d=>'<th>'+esc(d.name)+'</th>').join('')+'</tr></thead><tbody>'+ids.map(r=>'<tr><th scope="row">'+esc(r.label)+'</th>'+rules.diseases.map(d=>'<td>'+sign(d.raceBonus[r.id]||0)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+glossGeneral('matrix');}
 function clinicalPage(p){const d=p.disease,art=specificStudies(d,['organ'])||clinicalStudies(d,['detail']);return '<div class="ac-clinical-aside">'+art+'</div>'+paragraphs([d.narrative])+'<h3>Observaciones del facultativo</h3><ol class="ac-clinical-list">'+(d.fieldNotes||[d.narrative]).map((a,i)=>'<li><strong>Apunte '+(i+1)+'</strong><p>'+esc(a)+'</p></li>').join('')+'</ol>'+pathologyDeterioration(d,'clinical')+glossDisease(d,'clinical');}
 function exposurePage(p){const d=p.disease;return imageFigure(p.image,'Emblema de expediente · '+d.name,'seal')+'<h3>Condición de exposición</h3>'+offrol(d.exposure)+'<h3>Inmunidad contemplada</h3>'+offrol(d.immunityText.replace(/, seg[uú]n el texto original\.?/i,'.'))+offrol('El resultado total se resuelve al cierre del tema, aplicando los modificadores correspondientes.')+'<div class="ac-table-scroll"><table class="ac-med-table"><caption>Registro mínimo de exposición</caption><tbody><tr><th scope="row">Tirada</th><td>1d100</td></tr><tr><th scope="row">Objetivo</th><td>Superar '+d.target+'</td></tr><tr><th scope="row">Exposiciones previas</th><td>+5 por cada exposición previa, dentro del cálculo orientativo</td></tr><tr><th scope="row">Inmunidad</th><td>Al menos '+d.immunity+' exposiciones</td></tr></tbody></table></div>'+glossDisease(d,'exposure');}
 function carePage(p){const d=p.disease,c=clinicalAssets.care,visual=c&&c.followup&&isClinicalAsset(c.followup.path)?c.followup.path:p.marginImage;return imageFigure(p.image,'Sello clínico de '+d.name,'seal')+specificStudies(d,['care'])+careInstruments(d)+insetFigure(visual,'Instrumentos y paños de asistencia')+'<h3>Protecciones contempladas</h3>'+offrol('Ouriler y Astarax modifican la tirada de exposición, pero no revierten contadores de secuela.')+'<dl class="ac-facts">'+field(rules.rules.potion,'+'+d.potion+' al cálculo de exposición')+field(rules.rules.spell,'+'+d.spell+' al cálculo de exposición')+'</dl><h3>En el lecho del enfermo</h3><p>Los sanadores registran los cambios del pulso, el sueño y el aspecto de la piel; cuidan los paños, las bebidas y el descanso mientras atienden las necesidades de cada paciente.</p><p>El facultativo conserva los cambios del enfermo en cada visita y sigue la evolución de sus secuelas.</p>'+offrol('La enfermedad presenta '+d.stages.length+' niveles de secuela y el desenlace mortal se alcanza en el contador '+d.deathAt+'.')+''+glossDisease(d,'care');}
 function attributesPage(p){const result=state.statReport;return insetFigure(p.image,'Estudio anatómico del corazón · ornamento')+offrol('Las penalizaciones se aplican al atributo efectivo y se redondean hacia arriba: con −25 %, un atributo de 40 equivale a 30 puntos efectivos y uno de 50 equivale a 38.')+'<div class="ac-form-grid"><label>Puntos base<input data-field="statBase" type="number" min="0" max="99999" step="1" value="'+state.statBase+'"></label><label>Penalización porcentual<input data-field="statPenalty" type="number" min="0" max="100" step="1" value="'+state.statPenalty+'"></label></div><button class="ac-calculate" type="button" data-action="calc-stat">Calcular atributo efectivo</button>'+(result===null?'':'<div class="ac-result" role="status"><strong>Atributo efectivo: '+fmt(result)+'</strong><span>El valor base no se modifica; el porcentaje se aplica al consultar el atributo.</span></div>')+glossGeneral('attributes');}
 function inside(p){switch(p.type){case 'cover':return cover(p);case 'contents':return tableOfContents();case 'interleaf':return interleaf(p);case 'race-figure':return anatomy(p);case 'race-notes':return raceNotes(p);case 'herb-index':return herbIndex();case 'herb-preface':return herbPreface(p);case 'herb-plate':return herbPlate(p);case 'herb':return herbPage(p);case 'disease-table':return diseaseTable(p);case 'race-matrix':return raceMatrix(p);case 'clinical':return clinicalPage(p);case 'exposure':return exposurePage(p);case 'care':return carePage(p);case 'attributes':return attributesPage(p);case 'disease':return diseasePage(p);case 'calculate':return formPage(p);case 'stages':return stagesPage(p);case 'theory':return theoryPage(p);case 'faq':return '<h3>'+esc(p.faq.question)+'</h3>'+offrol(p.faq.answer)+glossPage(p,'faq');case 'territory':return paragraphs([p.territory.text])+glossPage(p,'section');case 'archive':case 'archive-plate':return archiveRace(p);default:return p.type==='essay'?loreAndRules(p):paragraphs(p.text);}}
 function leaf(index){
  const p=state.pages[index];if(!p)return '<div class="ac-leaf ac-leaf--blank" aria-hidden="true"></div>';
  const theme=p.race&&p.race.id||p.theme||'general',asset=themeAssets[theme],decor=themeDecor[theme],chapter=SECTION_ART[p.section]||SECTION_ART.guarda;
  const motif=p.image||chapter.decor;
  let themedStyle='--ac-topic-watermark:url(&quot;'+esc(url(motif))+'&quot;);';
  if(asset)themedStyle+='--ac-folio-art:url(&quot;'+esc(asset)+'&quot;);';
  if(decor)themedStyle+='--ac-race-ornament:url(&quot;'+esc(decor.ornament)+'&quot;);--ac-race-divider:url(&quot;'+esc(decor.divider)+'&quot;);--ac-race-accent:'+esc(decor.accent)+';';
  return '<section class="ac-leaf" data-section="'+esc(p.section)+'" data-layout="'+esc(p.type)+'" data-theme="'+esc(theme)+'"'+(asset?' data-art-ready="1"':'')+' style="'+themedStyle+'" aria-label="Folio '+p.number+' · '+esc(p.title)+'"><div class="ac-leaf__frame"><div class="ac-folio-corner" aria-hidden="true">'+img(chapter.icon,'')+'</div><header class="ac-leaf__heading">'+label(SECTION_NAMES[p.section]+' · '+p.number)+'<h2>'+esc(p.title)+'</h2>'+(p.subtitle?'<p class="ac-subtitle">'+esc(p.subtitle)+'</p>':'')+'</header><div class="ac-leaf__body">'+inside(p)+'</div><footer class="ac-leaf__foot"><span>'+esc(p.voice||'Archivo del facultativo')+'</span><span>✥ '+p.number+' ✥</span></footer></div></section>';
 }
 function searchTerms(p){
  const h=p.herb,s=h&&studyOf(h);
  return [p.title,p.section,p.subtitle,h&&h.region,s&&s.organ,s&&s.name].filter(Boolean).join(' ');
 }
 function normalized(text){return text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
 function drawer(){
  if(!state.drawer)return '';
  const p=state.pages[visibleFirst()]||state.pages[0];
  if(state.drawerMode==='notes'){
   const glossType=p.race?(p.type==='race-notes'?'notes':'figure'):p.herb?(p.type==='herb-plate'?'plate':'page'):p.disease?(p.type==='stages'?'stages':p.type==='clinical'?'clinical':p.type==='care'?'care':'disease'):'section';
   return '<aside id="ac-compass-panel" class="ac-drawer ac-drawer--notes is-open" aria-label="Notas del facultativo"><div class="ac-drawer__head"><h2>Notas del facultativo</h2><button type="button" data-action="notes" aria-label="Cerrar anotaciones">'+img('assets/codex/botones/gotico/boton_cerrar_gotico_01.webp','')+'</button></div>'+img('assets/codex/separadores/pluma_dorada_01.webp','')+'<h3>'+esc(p.title)+'</h3>'+(glossPage(p,glossType)||'<p>No se conserva una apostilla independiente para este folio.</p>')+'<button type="button" class="ac-drawer__return" data-action="compass">Consultar el índice</button></aside>';
  }
  const busts=[['Humanos','assets/medicina/atlas-v01/03_figuras_tinta_transparente/humanos/corazon.webp','humanos'],['Elfos','assets/codex/separadores/flor_lirio_01.webp','elfos'],['Enanos','assets/codex/separadores/craneo_astrolabio_01.webp','enanos'],['Pestilencias','assets/pestilencias/emblema-fiebre-driadem.webp','pestilencias']];
  return '<aside id="ac-compass-panel" class="ac-drawer is-open" aria-label="Brújula Arcana"><div class="ac-drawer__head"><h2>Brújula Arcana</h2><button type="button" data-action="compass" aria-label="Cerrar brújula">'+img('assets/codex/botones/gotico/boton_cerrar_gotico_01.webp','')+'</button></div><p>Índice, ilustraciones y notas del compilador.</p><div class="ac-busts">'+busts.map(([name,pic,id])=>{const k=state.pages.findIndex(p=>p.race&&p.race.id===id||id==='pestilencias'&&p.section==='pestilencias');return '<button type="button" data-jump="'+k+'" aria-label="Abrir '+esc(name)+'">'+img(pic,name)+'<span>'+esc(name)+'</span></button>';}).join('')+'</div><label class="ac-search">Buscar entre folios<input data-search type="search" placeholder="Raza, planta, enfermedad…" autocomplete="off"></label><div class="ac-drawer__links">'+state.sections.map(s=>'<button type="button" data-jump="'+s.page+'" data-search-label="'+esc(s.title.toLowerCase())+'"><strong>'+esc(s.title)+'</strong><span>'+String(s.page+1).padStart(2,'0')+'</span></button>').join('')+'</div><details class="ac-drawer__full-index"><summary>Todos los folios ('+state.pages.length+')</summary><div class="ac-drawer__links">'+state.pages.map((p,i)=>'<button type="button" data-jump="'+i+'" data-search-label="'+esc(searchTerms(p))+'"><span>'+esc(p.title)+'</span><em>'+p.number+'</em></button>').join('')+'</div></details></aside>';
 }
 function renderCover(){
  const cover=themeAssets.cubierta;
  const face=cover?'<img class="ac-book-cover__image" src="'+esc(cover)+'" alt="" aria-hidden="true" decoding="async" fetchpriority="high">':'<div class="ac-book-cover__fallback" aria-hidden="true">⚕</div>';
  root.dataset.acsBoot='ready';
  root.innerHTML='<section class="ac-shell ac-shell--closed"><div class="ac-book-cover-stage"><button type="button" class="ac-book-cover" data-action="open-book" aria-label="Abrir el tomo de medicina">'+face+'</button></div><p class="ac-book-cover-help">Pulsa la cubierta para abrir el tomo</p></section>';
 }
 function render(){
  if(state.current<0){renderCover();return;}
  state.current=Math.min(state.current,state.pages.length-1);
  const first=visibleFirst(),second=adjacentIndex(),end=second!==null?second>=state.pages.length-1:first>=state.pages.length-1;
  const count=second!==null&&second<state.pages.length?'Folios '+(first+1)+'–'+(second+1):'Folio '+(first+1);
  const arrow='boton_derecha_gotico_01.webp';
  root.dataset.acsBoot='ready';
  root.innerHTML='<section class="ac-shell ac-shell--open"><header class="ac-mast"><span>✥ ARCHIVO MÉDICO DE AETERNALIS ✥</span><h1>Tomo de Medicina</h1><p>El Códice de la Salud · De la carne, los remedios y las enfermedades conocidas</p></header><div class="ac-toolbar">'+navButton('close-book','boton_cerrar_gotico_01.webp','Cerrar tomo',false)+'<div class="ac-toolbar__progress">'+esc(count)+' de '+state.pages.length+'</div>'+compassButton()+'</div><div class="ac-stage"><div class="ac-book-assembly"><div class="ac-volume" tabindex="-1"><div class="ac-spread">'+leaf(first)+(second===null?'':leaf(second))+'</div></div><nav class="ac-edge-controls" aria-label="Paso de página por los bordes">'+navButton('prev',arrow,'Folio anterior',first===0)+navButton('next',arrow,'Folio siguiente',end)+'</nav>'+pageMarkers()+'</div></div>'+drawer()+'<footer class="ac-colophon">Archivo del facultativo · Aeternalis</footer></section>';
 }
 function navigate(i){
 const value=Math.max(-1,Math.min(state.pages.length-1,Number(i)||0));if(turning||value===state.current)return;
 const start=visibleFirst(),direction=value>state.current?'next':'prev';
 const commit=()=>{state.current=value;state.drawer=false;state.report=null;
  if(root.hasAttribute('data-standalone')&&window.history&&window.history.replaceState){
   const loc=new URL(window.location.href),current=state.pages[value];
   if(current&&current.herb)loc.searchParams.set('hierba',current.herb.id);
   else loc.searchParams.delete('hierba');
   if(loc.href!==window.location.href&&/^https?:$/.test(loc.protocol))window.history.replaceState(window.history.state,'',loc.href);
  }
  render();const box=root.querySelector('.ac-volume');if(box&&box.scrollIntoView)box.scrollIntoView({behavior:'auto',block:'start'});};
 const spread=root.querySelector('.ac-spread'),reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 if(value<0||!spread||reduce||Math.abs(value-start)>(isSingle()?1:2)||typeof document.createElement!=='function'){commit();return;}
 const leaves=spread.querySelectorAll('.ac-leaf'),outgoing=direction==='next'?(leaves[1]||leaves[0]):leaves[0];
 if(!outgoing){commit();return;}
 const ghost=document.createElement('div');ghost.className='ac-flip-overlay ac-flip-overlay--'+direction;ghost.setAttribute('aria-hidden','true');ghost.innerHTML=outgoing.outerHTML;spread.appendChild(ghost);turning=true;
 let completed=false;const finish=()=>{if(completed)return;completed=true;turning=false;commit();};ghost.addEventListener('animationend',finish,{once:true});setTimeout(finish,680);
}
 function currentDisease(){const p=state.pages[visibleFirst()];const q=state.pages[adjacentIndex()];return (p&&p.type==='calculate'?p:q&&q.type==='calculate'?q:null);}
 root.addEventListener('click',ev=>{
  const jump=ev.target.closest('[data-jump]');if(jump){navigate(Number(jump.dataset.jump));return;}
  const a=ev.target.closest('[data-action]');if(!a)return;
  switch(a.dataset.action){case 'open-book':{if(turning)return;const cover=root.querySelector('.ac-book-cover'),reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!cover||reduced){navigate(0);return;}turning=true;cover.classList.add('is-opening');let done=false;const next=()=>{if(done)return;done=true;turning=false;navigate(0);};cover.addEventListener('animationend',next,{once:true});setTimeout(next,920);return;}case 'close-book':navigate(-1);return;case 'index':navigate(0);return;case 'tools':{const k=state.pages.findIndex(x=>x.type==='calculate');if(k>=0)navigate(k);return;}case 'notes':{state.drawer=state.drawerMode!=='notes'||!state.drawer;state.drawerMode='notes';render();return;}case 'compass':state.drawer=state.drawerMode!=='index'||!state.drawer;state.drawerMode='index';render();if(state.drawer){const b=root.querySelector('.ac-search input');if(b)b.focus();}return;case 'prev':navigate(visibleFirst()-(isSingle()?1:2));return;case 'next':navigate(visibleFirst()+(isSingle()?1:2));return;case 'calc-stat':{state.statReport=Math.ceil(state.statBase*(1-state.statPenalty/100));render();return;}case 'calculate':{const p=currentDisease();if(!p)return;const r=calc(p.disease);state.report={disease:p.disease.id,value:r};render();const n=root.querySelector('.ac-result');if(n&&n.scrollIntoView)n.scrollIntoView({behavior:'auto',block:'nearest'});return;}}
 });
 root.addEventListener('change',ev=>{const f=ev.target.closest('[data-field]');if(!f)return;const name=f.dataset.field;if(name==='vit')state.vit=Math.max(0,Math.min(9999,Math.trunc(Number(f.value)||0)));if(name==='race'&&rules.races.some(x=>x.id===f.value))state.race=f.value;if(name==='prior')state.prior=Math.max(0,Math.min(4,Math.trunc(Number(f.value)||0)));if(name==='potion'||name==='spell')state[name]=f.checked;if(name==='statBase')state.statBase=Math.max(0,Math.min(99999,Math.trunc(Number(f.value)||0)));if(name==='statPenalty')state.statPenalty=Math.max(0,Math.min(100,Math.trunc(Number(f.value)||0)));state.statReport=null;state.report=null;const result=root.querySelector('.ac-result');if(result)result.textContent='Datos modificados. Realiza de nuevo el cálculo.';});
 root.addEventListener('input',ev=>{if(!ev.target.matches('[data-search]'))return;const term=normalized(ev.target.value.trim());root.querySelectorAll('[data-search-label]').forEach(el=>{el.hidden=!!term&&!normalized(el.dataset.searchLabel).includes(term);});const full=root.querySelector('.ac-drawer__full-index');if(full&&term)full.open=true;});
 root.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&state.drawer){state.drawer=false;render();const b=root.querySelector('.ac-compass');if(b)b.focus();return;}if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;if(ev.target.closest('input,textarea,select,summary,[contenteditable="true"]'))return;if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();navigate(visibleFirst()+(ev.key==='ArrowRight'?1:-1)*(isSingle()?1:2));}});
 let oldSingle=null;function resized(){if(!state.loaded)return;const now=isSingle();if(oldSingle!==now){oldSingle=now;render();}};
 if(window.addEventListener)window.addEventListener('resize',resized);
 if(window.ResizeObserver)new ResizeObserver(resized).observe(root);
 function herbPosition(id){
  const term=normalized(String(id||'').trim());
  if(!term)return -1;
  return state.pages.findIndex(p=>p.type==='herb-plate'&&(p.herb.id===term||normalized(p.herb.name).includes(term)));
 }
 function load(){root.innerHTML='<div class="ac-wait" role="status">Abriendo los pliegos del tratado…</div>';Promise.all([fetch(DATA,{mode:'cors',credentials:'omit'}),fetch(DISEASE,{mode:'cors',credentials:'omit'})]).then(async rr=>{for(const r of rr)if(!r.ok)throw Error('HTTP '+r.status);return Promise.all(rr.map(r=>r.json()));}).then(([h,r])=>{if(h.schema!=='aeternalis-codice-salud-v1'||r.schema!=='aeternalis-pestilencias-v1'||h.races.length!==8||r.diseases.length!==3)throw Error('Versiones de datos incompatibles');handbook=h;rules=r;buildPages();
 const requested=new URLSearchParams(window.location.search).get('hierba');
 if(requested&&/^h-\d{2}$/.test(requested))state.current=herbPosition(requested);
 state.loaded=true;oldSingle=isSingle();render();window.AeternalisCodiceSalud={version:'3.8.0',getState:()=>({page:state.current+1,total:state.pages.length,open:state.drawer}),openPage:(i)=>navigate(Number(i)-1),openDisease:(id)=>{const at=state.pages.findIndex(x=>x.disease&&x.disease.id===id);if(at>=0)navigate(at);},openHerb:(i)=>{const at=herbPosition(i);if(at>=0)navigate(at);}};}).catch(err=>{root.dataset.acsBoot='error';root.innerHTML='<div class="ac-error" role="alert"><h2>No se pudo abrir el Códice</h2><p>'+esc(err.message)+'</p><button type="button" data-action="retry">Reintentar</button></div>';console.error('[Aeternalis/CodiceSalud]',err);});}
 fetch(GLOSSES_DATA,{mode:'cors',credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():null).then(index=>{
  if(!index||index.schema!=='aeternalis-codice-glosas-v1'||!index.sections||!index.races||!index.herbs||!index.diseases||!index.general)return;
  apostillas=index;
  if(state.loaded)render();
 }).catch(()=>{});
 fetch(THEME_DATA,{mode:'cors',credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():null).then(t=>{
  if(!t||t.published!==true||!Array.isArray(t.themes))return;
  for(const item of t.themes){
   if(item.ready!==true||typeof item.id!=='string')continue;
   if(typeof item.path==='string'&&item.path.startsWith('assets/medicina/tomo-v02/')&&item.path.endsWith('.webp')&&!item.path.includes('..'))themeAssets[item.id]=BASE+item.path;
   const valid=(v)=>typeof v==='string'&&v.startsWith('assets/codex/')&&v.endsWith('.webp')&&!v.includes('..');
   if(valid(item.ornament)&&valid(item.divider)&&/^#[0-9a-fA-F]{6}$/.test(item.accent||''))themeDecor[item.id]={ornament:BASE+item.ornament,divider:BASE+item.divider,accent:item.accent};
  }
  if(state.loaded)render();
 }).catch(()=>{});
 fetch(COMPLETE_ARCHIVE_DATA,{mode:'cors',credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():null).then(index=>{
  if(!index||index.schema!=='aeternalis-medical-full-plates-v1'||!index.races)return;
  const approved=['elfos','humanos','norin','yugen','montaraces','enanos','sinhair','amarant'];
  for(const id of approved){
   const row=index.races[id];
   if(!row||!Array.isArray(row.folios)||row.folios.length!==2||!row.folios.every(p=>p&&isArchivePlate(p.path)))continue;
   if(id==='amarant'){
    if(!row.folios.every(p=>p.sex==='femenino'))continue;
   }else if(row.folios[0].sex!=='masculino'||row.folios[1].sex!=='femenino')continue;
   completeArchive[id]=row;
  }
  if(state.loaded)render();
 }).catch(()=>{});
 fetch(ANATOMY_DATA,{mode:'cors',credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():null).then(index=>{
  if(!index||index.schema!=='aeternalis-medicina-indice-racial-v1'||!index.razas)return;
  for(const [race,sexes] of Object.entries(index.razas)){
   if(!['elfos','montaraces','yugen','enanos','humanos','norin','sinhair','amarant'].includes(race)||!sexes||typeof sexes!=='object')continue;
   const validSexes={};
   for(const sex of ['femenino','masculino']){
    if(race==='amarant'&&sex==='masculino')continue;
    const record=sexes[sex];
    if(record&&record.figura&&isAtlasImage(record.figura.pergamino))validSexes[sex]=record;
   }
   anatomyAssets[race]=validSexes;
  }
  if(state.loaded)render();
 }).catch(()=>{});

 fetch(CLINICAL_DATA,{mode:'cors',credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():null).then(index=>{
  if(!index||index.schema!=='aeternalis-codice-salud-iconografia-v1'||!index.herbs||!index.diseases)return;
  for(const [id,item] of Object.entries(index.herbs)){
   if(!/^h-\d{2}$/.test(id)||!item||!isBoticaArt(item.instrument))continue;
   clinicalAssets.herbs[id]={instrument:item.instrument,instrumentLabel:item.instrumentLabel};
  }
  for(const id of ['fd','com','sn']){
   const p=index.diseases[id];if(!p)continue;
   if(isClinicalAsset(p.anatomy&&p.anatomy.path)&&isClinicalAsset(p.detail&&p.detail.path)&&isClinicalAsset(p.consequence&&p.consequence.path)){
    clinicalAssets.diseases[id]={anatomy:p.anatomy,detail:p.detail,consequence:p.consequence,disclaimer:p.disclaimer};
   }
   const specific=p.specific;
   const parts={patient:'paciente',signs:'signos',organ:'organo',care:'cuidados'};
   if(specific&&Object.entries(parts).every(([role,suffix])=>specific[role]&&specific[role].path==='assets/medicina/patologias-v01/'+id+'_'+suffix+'_tinta.svg'&&specific[role].archival==='assets/medicina/patologias-v01/'+id+'_'+suffix+'.svg')){
    if(!clinicalAssets.diseases[id])clinicalAssets.diseases[id]={};
    clinicalAssets.diseases[id].specific=specific;
    clinicalAssets.diseases[id].specificDisclaimer=typeof p.specificDisclaimer==='string'?p.specificDisclaimer:'Grabados editoriales esquemáticos: no representan una cura ni nuevas reglas.';
   }
  }
  const c=index.care;if(c&&['potion','spell','followup'].every(k=>c[k]&&isClinicalAsset(c[k].path)))clinicalAssets.care=c;
  if(state.loaded)render();
 }).catch(()=>{});
 root.addEventListener('click',ev=>{if(ev.target.closest('[data-action="retry"]'))load();});
 load();
})();