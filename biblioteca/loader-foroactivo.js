/* Gran Archivo Aeternalis · cargador para Foroactivo (sin CSS integrado).
   Este módulo se inicia exclusivamente cuando existe #ae-biblioteca-app. */
(function(){
  'use strict';
  var host=document.getElementById('ae-biblioteca-app');
  if(!host || host.dataset.aetBibliotecaBoot)return;
  host.dataset.aetBibliotecaBoot='loading';
  var DEFAULT_BASE='https://morpheus-eko.github.io/aeternalis/biblioteca/';
  var BASE=String(window.AETERNALIS_BIBLIOTECA_BASE||DEFAULT_BASE).replace(/\/?$/, '/');
  var REVISION='1.4.13';
  var resource=function(path){return BASE+path+'?v='+encodeURIComponent(REVISION);};
  // Mantener el CSS por separado. Se carga expresamente el corrector de
  // láminas al final, aun si un maestro antiguo inyectó estilos obsoletos.
  var plateStyles=document.createElement('link');
  plateStyles.rel='stylesheet';
  plateStyles.id='ae-biblioteca-placas-v1413';
  plateStyles.href=resource('css/laminas-v148.css');
  (document.head||document.documentElement).appendChild(plateStyles);
  function loadScript(path,id){
    return new Promise(function(resolve,reject){
      if(document.getElementById(id)){reject(new Error('Script duplicado: '+id));return;}
      var script=document.createElement('script');
      script.id=id;script.src=resource(path);script.async=false;
      script.onload=resolve;
      script.onerror=function(){script.remove();reject(new Error('No se pudo cargar '+path));};
      (document.head||document.documentElement).appendChild(script);
    });
  }
  function fail(error){
    host.dataset.aetBibliotecaBoot='error';
    host.textContent='No se pudo abrir la Gran Archivo de Aeternalis. ';
    var link=document.createElement('a');link.href=BASE+'index.html';
    link.target='_blank';link.rel='noopener noreferrer';
    link.textContent='Abrir la versión independiente';host.appendChild(link);
    console.error('[Aeternalis/Biblioteca]',error);
  }
  fetch(resource('fragmento-foroactivo.html'),{cache:'no-cache'})
    .then(function(response){if(!response.ok)throw new Error('HTML '+response.status);return response.text();})
    .then(function(html){
      var template=document.createElement('template');template.innerHTML=html;
      var main=template.content.querySelector('#aet-biblioteca');
      if(!main || template.content.querySelectorAll('#aet-biblioteca').length!==1)throw new Error('Fragmento HTML incompatible');
      main.dataset.aetAssetsBase=BASE;
      main.querySelectorAll('[src^="assets/"]').forEach(function(img){img.setAttribute('src',BASE+img.getAttribute('src'));});
      host.replaceChildren(main);
      return loadScript('js/contenido.js','ae-biblioteca-contenido-v1413');
    })
    .then(function(){
      if(!window.AET_CODEX_DATA || !Array.isArray(window.AET_CODEX_DATA.tomes))throw new Error('Índice no disponible');
      return loadScript('js/biblioteca.js','ae-biblioteca-motor-v1413');
    })
    .then(function(){
      if(!host.querySelector('#aet-biblioteca[data-ready="true"]'))throw new Error('La Biblioteca no inició');
      host.dataset.aetBibliotecaBoot='ready';
    }).catch(fail);
})();
