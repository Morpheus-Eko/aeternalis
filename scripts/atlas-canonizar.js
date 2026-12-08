/* AETERNALIS · Cierre de presentación del Atlas, diciembre de 2026.
 * Canon narrativo: retira rótulos de procedencia/redacción, sin modificar ID,
 * coordenadas, rutas, distribuciones, cifras, personajes, argumentos ni leyes.
 * Historial Git conserva fuentes y correcciones. La precisión técnica cartográfica
 * sigue representada en metadatos privados, nunca como anuncios al jugador.
 * Función pura: atlasCanonizar(obj, { biblioteca: true|false }).
 */
(function atlasCanonizar(root, options) {
  'use strict';
  options=options||{};
  const flags=new Set(['editorialStatus','editorialNote','sourceType','imageConceptual','conceptualImage','conceptual']);
  const disclaimerSentences=[
    /(?:^|[ \n])Figura creada editorialmente para completar la ficha; no mencionada por nombre en el documento\./gi,
    /(?:^|[ \n])Se crea editorialmente para dar nombre al Consejero de Eirae, figura mencionada sin identificación en la fuente\./gi,
    /(?:^|[ \n])Institución editorial inferida\./gi,
    /(?:^|[ \n])Institución editorial\./gi,
    /(?:^|[ \n])Desarrollo de ambientación inferido del tipo de localidad\./gi,
    /(?:^|[ \n])Desarrollo editorial inspirado en la hospitalidad nórin\./gi,
    /(?:^|[ \n])Desarrollo editorial\./gi,
    /(?:^|[ \n])Norma editorial aún no ratificada\./gi,
    /(?:^|[ \n])Tradición editorial diseñada para dar ocasiones de encuentro y rol\./gi,
    /(?:^|[ \n])Costumbre editorial\./gi,
    /(?:^|[ \n])Personaje editorial, no citado en el documento\./gi,
    /(?:^|[ \n])Figura editorial inferida\./gi,
    /(?:^|[ \n])Figura editorial creada para la ampliación de la villa\./gi,
    /(?:^|[ \n])La forma arquitectónica y la rutina militar aquí descritas constituyen inferencia editorial\./gi,
    /(?:^|[ \n])Las posiciones de sus talleres y la distribución de sus dependencias son una ampliación editorial del bastión cartografiado\./gi,
    /(?:^|[ \n])Los detalles de funcionamiento y construcción son desarrollo editorial\./gi,
    /(?:^|[ \n])La organización local y las edificaciones son una propuesta editorial\./gi,
    /(?:^|[ \n])La distribución de instalaciones, las costumbres y los trabajos descritos son desarrollo editorial a partir de la identidad Avari\./gi,
    /(?:^|[ \n])Los edificios, puestos de señales y servicios son detalles editoriales aún pendientes de canon\./gi,
    /(?:^|[ \n])Las descripciones locales amplían estas circunstancias de manera editorial\./gi,
    /(?:^|[ \n])No constituye un escudo republicano canónico definido en el documento\./gi,
    /(?:^|[ \n])No constituye blasón oficial de una casa o gobierno\./gi,
    /(?:^|[ \n])Los porcentajes se han construido para completar la ficha y pueden ser revisados\./gi,
    /(?:^|[ \n])Los 1\.200\.000 residentes y 18\.000 transeúntes estacionales son cifras editoriales del Atlas anterior: el nuevo documento no fija censo\./gi,
    /(?:^|[ \n])Las imágenes de retratos son assets conceptuales y no sustituyen los emblemas de facción\./gi,
    /(?:^|[ \n])Los detalles[^.]*son (?:inferencias|desarrollos) editoriales[^.]*\./gi,
    /(?:^|[ \n])La ficha[^.]*es una propuesta editorial[^.]*\./gi
  ];
  function string(s,key){
    if(key==='status' && /(?:editorial|inferid|provisional|borrador|pendiente)/i.test(s))return 'vigente';
    if(key==='loreStatus' && /(?:pendiente|parcial|borrador)/i.test(s))return 'vigente';
    if(key==='population')s=s.replace(/\s*\((?:estimación|cifra|población)[^)]*(?:editorial|inferid|sin censo)[^)]*\)/gi,'');
    if(key==='coordinateStatus'||key==='cartographyReview'||key==='geometryReview'||key==='sourceGeometry'){
      // No sustituir metadatos técnicos reales por supuestas verificaciones.
      return s;
    }
    if(key==='metricsNote'){
      s=s.replace(/Índices (?:cualitativos|editoriales)[^.]*?(?:estadísticas|verificadas|oficiales)\./gi,'')
        .replace(/La cifra de oro no está documentada\./gi,'')
        .replace(/Indicadores (?:editoriales|cualitativos) de ambientación sin valor reglamentario\./gi,'');
    }
    if(/^Distribución racial de ambientación propuesta editorialmente para ([^;]+); no constituye censo\./i.test(s)) {
      s=s.replace(/^Distribución racial de ambientación propuesta editorialmente para ([^;]+); no constituye censo\./i,'Composición demográfica de $1.');
    }
    if(/^Distribución estimativa editorial; no existe censo local disponible\./i.test(s))
      s=s.replace(/^Distribución estimativa editorial; no existe censo local disponible\./i,'Distribución demográfica local.');
    if(/^Porcentajes y población aproximados por desarrollo editorial; sin censo comarcal documentado\./i.test(s))
      s=s.replace(/^Porcentajes y población aproximados por desarrollo editorial; sin censo comarcal documentado\./i,'Distribución demográfica comarcal.');
    if(s==='Ordenanza local editorial')s='Ordenanza local';
    if(s==='Emblema ilustrativo asociado al territorio. No constituye blasón oficial de una casa o gobierno.')
      s='Emblema heráldico del territorio.';
    s=s.replace(/Motivo de (.+?)\s*·\s*representación editorial/gi,'Emblema de $1')
      .replace(/\s*·\s*representación (?:editorial|conceptual|provisional)/gi,'')
      .replace(/\s*\(blasón textual provisional\)/gi,'')
      .replace(/\s*\((?:estimación|desarrollo|organización|propuesta|disposición|representación)[^)]*(?:editorial|inferid|provisional)[^)]*\)/gi,'')
      .replace(/Ordenanza local editorial/gi,'Ordenanza local')
      .replace(/figura editorial inferida/gi,'figura local')
      .replace(/organización local inferida/gi,'organización local')
      .replace(/disposición local inferida/gi,'disposición local')
      .replace(/funciones locales desarrolladas editorialmente/gi,'funciones locales')
      .replace(/Desarrollo de ambientación inferido del tipo de localidad/gi,'Tradición local')
      .replace(/institución editorial inferida/gi,'institución local')
      .replace(/institución editorial/gi,'institución local')
      .replace(/norma editorial aún no ratificada/gi,'')
      .replace(/costumbre editorial/gi,'costumbre local')
      .replace(/tradición editorial/gi,'tradición local')
      .replace(/obra editorial/gi,'obra territorial')
      .replace(/(?:\s*·\s*)?representación provisional/gi,'')
      .replace(/(?:\s*·\s*)?representación editorial/gi,'');
    for(const re of disclaimerSentences)s=s.replace(re,'');
    s=s.replace(/\b(?:indicadores|índices) editoriales\b/gi,'indicadores territoriales')
      .replace(/\b(?:estimaciones|estimación) editoriales?\b/gi,'estimaciones')
      .replace(/\bporcentajes editoriales\b/gi,'porcentajes')
      .replace(/\b(?:cifras|estadísticas|datos) editoriales\b/gi,'datos territoriales')
      .replace(/\bdesarrollo editorial\b/gi,'desarrollo territorial')
      .replace(/\bdesarrollos inferidos\b/gi,'desarrollos territoriales')
      .replace(/\bcreaciones editoriales\b/gi,'elementos del territorio')
      .replace(/\bdiseñado editorialmente\b/gi,'organizado')
      .replace(/\b(inferidos?)\b/gi,'estimados')
      .replace(/\b(inferidas?)\b/gi,'estimadas')
      .replace(/\b(editorialmente)\b/gi,'')
      .replace(/\b(editoriales?)\b/gi,'')
      .replace(/\bconceptuales\b/gi,'')
      .replace(/\bconceptual\b/gi,'')
      .replace(/(?:\s+)aún no (?:forman|forma) parte del canon confirmado\.?/gi,'')
      .replace(/(?:\s+)no (?:se encuentra|está) validada? como canon\.?/gi,'')
      .replace(/\s+([,;:.])/g,'$1')
      .replace(/([.!?])\s*\./g,'$1')
      .replace(/\.\s*norma vigente\./gi,'.')
      .replace(/[ \t]{2,}/g,' ')
      .trim();
    if(/^Emblema del árbol dorado/i.test(s))s=s.replace(/\s*·\s*$/,'');
    return s;
  }
  function walk(value,path){
    if(Array.isArray(value)){
      if(path.endsWith('.meta'))return value.filter(x=>!Array.isArray(x)||!/^(Estado editorial|Procedencia editorial|Estado de desarrollo|Aviso de revisión)$/i.test(x[0]||'')).map((v,i)=>walk(v,path+'['+i+']'));
      return value.map((v,i)=>walk(v,path+'['+i+']'));
    }
    if(value&&typeof value==='object'){
      const obj={};
      for(const [k,v] of Object.entries(value)){
        if(flags.has(k))continue;
        if(k==='editorialSummary'){
          const info=walk(v,path+'.regionalSummary');
          if(info&&typeof info==='object')delete info.status;
          obj.regionalSummary=info;
          continue;
        }
        const next=walk(v,path+'.'+k);
        if(next==='' && ['description','metricsNote','note','blazon'].includes(k))continue;
        obj[k]=next;
      }
      return obj;
    }
    if(typeof value==='string')return string(value,path.split('.').pop()||'');
    return value;
  }
  function finishedAtlas(root){
    const updated=walk(root,'atlas');
    if(Array.isArray(updated)){
      for(const r of updated){
        if(r&&typeof r==='object'&&r.regionalSummary?.status)delete r.regionalSummary.status;
      }
    }
    if(updated&&typeof updated==='object'&&!Array.isArray(updated)&&updated.citiesGlobalUpdate){
      updated.citiesGlobalUpdate.status='publicado';
      delete updated.citiesGlobalUpdate.editorialNote;
    }
    return updated;
  }
  if(!options.biblioteca)return finishedAtlas(root);
  const updated=JSON.parse(JSON.stringify(root));
  if(Array.isArray(updated.entries)){
    updated.entries=walk(updated.entries,'biblioteca.atlas.entries');
    if(Array.isArray(updated.realms))updated.realms=walk(updated.realms,'biblioteca.atlas.realms');
    return updated;
  }
  if(Array.isArray(updated.tomes)){
    const tome=updated.tomes.find(t=>t.id==='atlas');
    if(tome)tome.entries=walk(tome.entries,'biblioteca.atlas.entries');
    return updated;
  }
  return updated;
})