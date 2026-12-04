/* Aeternalis · Folio de Armas: puente de perfil Foroactivo v1.1
 *
 * Sólo en perfiles públicos /u123 o profile?mode=viewprofile&u=123.
 * Extrae campos VISIBLES del DOM, sin peticiones autenticadas ni escritura.
 * No atribuye medallas, objetos ni estadísticas que no estén documentadas.
 * Admite un adaptador preexistente window.AeternalisFolioData.
 */
(function () {
  'use strict';
  if (window.AeternalisFolioPerfilV1) return;

  var path=window.location.pathname||'';
  var params=new URLSearchParams(window.location.search||'');
  var profileRoute=/^\/u[0-9]+\/?$/.test(path) ||
     (/^\/profile(?:\.forum)?\/?$/.test(path) && params.get('mode')==='viewprofile');
  if (!profileRoute) return;

  var existingAdapter=typeof window.AeternalisFolioData==='function' ||
      (!!window.AeternalisFolioData && typeof window.AeternalisFolioData==='object');
  var aliases={
    FUE:['fue','fuerza','fue fuerza','fuerza fue'],
    VIT:['vit','vitalidad','vit vitalidad','vitalidad vit'],
    AGI:['agi','agilidad','agi agilidad','agilidad agi'],
    DES:['des','destreza','des destreza','destreza des'],
    SIG:['sig','sigilio','sig sigilio','sigilio sig'],
    PER:['per','percepcion','per percepcion','percepcion per'],
    CAR:['car','carisma','car carisma','carisma car'],
    INT:['int','inteligencia','int inteligencia','inteligencia int'],
    MAG:['mag','magia','mag magia','magia mag'],
    SUE:['sue','suerte','sue suerte','suerte sue'],
    VOL:['vol','voluntad','vol voluntad','voluntad vol'],
    LOC:['loc','locura','loc locura','locura loc']
  };
  var identities={
    raza:['raza','especie'],
    casa:['casa','clan','linaje','casa o clan','casa o linaje'],
    origen:['origen','procedencia','lugar de origen','ciudad de origen'],
    reino:['reino','faccion','filiacion','afiliacion'],
    orden:['orden','orden militar','gremio','organizacion'],
    oficio:['profesion','oficio','ocupacion','clase'],
    titulo:['titulo','titulo nobiliario','rango','cargo'],
    lema:['lema','juramento']
  };
  var slotLabels={
    cabeza:['cabeza','yelmo','casco'],
    capa:['capa','manto'],
    torso:['torso','pecho','armadura','coraza'],
    brazos:['brazos','guantes','brazales'],
    cintura:['cintura','cinturon'],
    piernas:['piernas','grebas'],
    pies:['pies','botas','calzado'],
    arma_principal:['arma principal','mano principal'],
    arma_secundaria:['arma secundaria','mano secundaria','escudo'],
    amuleto:['amuleto','relicario'],
    anillo_1:['anillo i','anillo 1','primer anillo'],
    anillo_2:['anillo ii','anillo 2','segundo anillo']
  };

  function norm(text) {
    return String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .toLowerCase().replace(/[\u00b7:()\/_\-]/g,' ')
      .replace(/\s+/g,' ').trim();
  }
  function brief(text,max) {
    return String(text||'').replace(/\s+/g,' ').trim().slice(0,max||150);
  }
  function safeUrl(img) {
    var src=img&&(img.currentSrc||img.getAttribute('src')||'');
    if (!src) return '';
    try {
      var u=new URL(src,window.location.href);
      return u.protocol==='https:'?u.href:'';
    } catch(e){return '';}
  }
  // Soporta los <dl id="field_id..."><dt>...</dt><dd>...</dd></dl>
  // de Foroactivo y los cuadros de campos en perfil avanzado.
  function collectFields() {
    var out=[];
    var seen=new Set();
    function append(label,value){
      var l=norm(label),v=brief(value,300);
      if(!l||!v||l.length>85||/^(?:ninguno|sin datos|-|—)$/i.test(v)) return;
      if(!seen.has(l)){seen.add(l);out.push({label:l,value:v});}
    }
    function scan(container){
      if(!container)return;
      container.querySelectorAll('dl').forEach(function(el){
        var dt=el.querySelector(':scope > dt');
        var dd=el.querySelector(':scope > dd');
        if(dt&&dd)append(dt.textContent,dd.textContent);
      });
      container.querySelectorAll('tr').forEach(function(el){
        var cells=Array.from(el.children).filter(function(x){return /^(TH|TD)$/i.test(x.tagName)});
        if(cells.length===2)append(cells[0].textContent,cells[1].textContent);
      });
      container.querySelectorAll('[data-rpg-stat],[data-aefr-field]').forEach(function(el){
        var key=el.dataset.rpgStat||el.dataset.aefrField;
        if(key) append(key,el.dataset.value||el.textContent);
      });
      container.querySelectorAll('.profile_field,.profile-field,.profileField').forEach(function(el){
        var label=el.querySelector('.label,dt,.field-label');
        var val=el.querySelector('.value,dd,.field-value');
        if(label&&val)append(label.textContent,val.textContent);
      });
    }
    // No inspeccionar mensajes del foro ni identificar campos a partir de cualquier
    // texto parecido: sólo contenedores del perfil público.
    var scopes=[
      '#profile-advanced-details','#profile-advanced-layout',
      '.profile-info','.profile-content','.profile_view',
      '.profile-view','.userprofile','#profile',
      '#profile-tab-field','.profile-fields','.rpg-sheet',
      '.rpg_sheet','#rpg','#rpg_sheet','[id^="field_id"]'
    ];
    var nodes=new Set();
    scopes.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){nodes.add(el)});
    });
    nodes.forEach(scan);
    // Algunos temas de phpBB3 usan lista de campos directamente en main-content.
    if(!out.length){
      var main=document.querySelector('#main-content,#main,.main-content,.main-content-wrapper');
      if(main)scan(main);
    }
    return out;
  }
  function getField(fields,names) {
    var wanted=names.map(norm);
    var x=fields.find(function(field){return wanted.indexOf(field.label)>=0;});
    return x?x.value:'';
  }
  function getNumber(text) {
    var s=String(text||'').trim();
    // Admite "18", "18 / 20", "18 puntos", pero nunca descifra tablas
    // ni confunde estadísticas inexistentes con cero.
    var m=s.match(/^(\d{1,4})(?:\s*(?:\/\s*\d{1,4}|puntos?))?\s*$/i);
    return m?Number(m[1]):null;
  }
  function getName() {
    var profileNames=[
      '#profile-advanced-details h1 .username',
      '.profile-header .username','.userprofile h1',
      '#profile-advanced-layout .username',
      '#profile-advanced-details .username',
      '.profile-view h1','.page-title .username'
    ];
    for(var i=0;i<profileNames.length;i++){
      var el=document.querySelector(profileNames[i]);
      if(el){
        var value=brief(el.textContent,80);
        if(value&&!/^(perfil|profile|usuario|informacion|información)$/i.test(value))return value;
      }
    }
    // Perfiles convencionales: enlace principal de nombre de usuario que
    // apunta al mismo perfil y está dentro del bloque del perfil.
    var sel=['#profile-advanced-details','[class*="profile-header"]','.userprofile','#profile'];
    for(var j=0;j<sel.length;j++){
      var box=document.querySelector(sel[j]);
      if(!box)continue;
      var a=box.querySelector('a[href*="/u"]');
      if(a){var txt=brief(a.textContent,80);if(txt)return txt;}
    }
    return '';
  }
  function getPortrait(){
    var selectors=[
      '#profile-advanced-details .avatar img',
      '#profile-advanced-layout .avatar img',
      '.userprofile .avatar img','.profile-avatar img',
      '.profile-view .avatar img','#profile .avatar img',
      '.avatar img'
    ];
    for(var i=0;i<selectors.length;i++){
      var img=document.querySelector(selectors[i]);
      var url=safeUrl(img);
      if(url)return url;
    }
    return '';
  }
  function read() {
    var fields=collectFields();
    var stats={},ident={},equipment={};
    Object.keys(aliases).forEach(function(key){
      var raw=getField(fields,aliases[key]);
      stats[key]=getNumber(raw);
    });
    Object.keys(identities).forEach(function(key){
      ident[key]=brief(getField(fields,identities[key]),key==='lema'?180:100);
    });
    ident.nombre=brief(getField(fields,['nombre del personaje','personaje','nombre de personaje'])||getName(),80);
    ident.retrato=getPortrait();

    Object.keys(slotLabels).forEach(function(id){
      var name=brief(getField(fields,slotLabels[id]),110);
      if(!name||/^(?:vacio|vacío|sin equipar|no equipado|—|-|ninguno)$/i.test(name))return;
      equipment[id]={
        id:'perfil-'+id,nombre:name,ranura:id,
        descripcion:'Objeto consignado en los campos públicos del perfil.',
        categoria:id.indexOf('arma')===0?'armas':'vestiduras'
      };
    });
    var belongings=Object.keys(equipment).map(function(k){return equipment[k];});
    return {
      identidad:ident,stats:stats,equipo:equipment,inventario:belongings,
      honores:[],montura:null
    };
  }
  function installButton() {
    if(document.querySelector('[data-ae-folio-open]'))return;
    var hostCandidates=[
      '#profile-advanced-details',
      '.userprofile','.profile-view','#profile',
      '.profile-info','.profile-content',
      '#main-content','.main-content'
    ];
    var host=null;
    for(var i=0;i<hostCandidates.length;i++){
      host=document.querySelector(hostCandidates[i]);if(host)break;
    }
    var wrapper=document.createElement('div');
    wrapper.className='aefr-profile-placement'+(!host?' aefr-profile-placement--floating':'');
    wrapper.setAttribute('data-aefr-profile-placement','');
    var button=document.createElement('button');
    button.type='button';
    button.className='aefr-profile-trigger';
    button.setAttribute('data-ae-folio-open','');
    button.setAttribute('aria-label','Abrir Registro de Armas y Dignidades del personaje');
    var icon=document.createElement('span');
    icon.setAttribute('aria-hidden','true');icon.textContent='⚜';
    var label=document.createElement('span');
    label.textContent='Registro de Armas y Dignidades';
    button.appendChild(icon);button.appendChild(label);wrapper.appendChild(button);
    if(host)host.insertBefore(wrapper,host.firstChild);
    else (document.body||document.documentElement).appendChild(wrapper);
  }
  installButton();
  if(!existingAdapter)window.AeternalisFolioData=read;

  // Releer los campos visibles al abrir: el perfil avanzado puede activar
  // pestañas y completar campos después de la primera renderización.
  document.addEventListener('click',function(event){
    var button=event.target.closest&&event.target.closest('[data-ae-folio-open]');
    if(!button)return;
    if(window.AeternalisRegistroArmasV1&&
       typeof window.AeternalisRegistroArmasV1.update==='function'){
      try{
        var d=typeof window.AeternalisFolioData==='function'
          ?window.AeternalisFolioData():window.AeternalisFolioData;
        window.AeternalisRegistroArmasV1.update(d);
      }catch(e){console.warn('[Aeternalis/Folio] No se pudo actualizar la ficha:',e);}
    }
  },true);

  window.AeternalisFolioPerfilV1={
    version:'1.1.0',profileRoute:true,hasExternalAdapter:existingAdapter,
    readPublicFields:read
  };
})();