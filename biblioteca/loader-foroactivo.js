/* Gran Archivo Aeternalis · cargador para Foroactivo (sin CSS integrado).
   Este módulo se inicia exclusivamente cuando existe #ae-biblioteca-app. */
(function(){
  'use strict';
  var host=document.getElementById('ae-biblioteca-app');
  if(!host || host.dataset.aetBibliotecaBoot)return;
  host.dataset.aetBibliotecaBoot='loading';
  var DEFAULT_BASE='https://morpheus-eko.github.io/aeternalis/biblioteca/';
  var BASE=String(window.AETERNALIS_BIBLIOTECA_BASE||DEFAULT_BASE).replace(/\/?$/, '/');
  var REVISION='1.5.0';
  var resource=function(path){return BASE+path+'?v='+encodeURIComponent(REVISION);};
  // Mantener el CSS por separado. Se carga expresamente el corrector de
  // láminas al final, aun si un maestro antiguo inyectó estilos obsoletos.
  var plateStyles=document.createElement('link');
  plateStyles.rel='stylesheet';
  plateStyles.id='ae-biblioteca-placas-v150';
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
    host.textContent='No se pudo abrir el Gran Archivo de Aeternalis. ';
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
      // Los archivos gráficos compartidos, el Herbario y el mapa viven fuera de biblioteca/.
      // Respetar también la raíz configurada por los entornos de prueba del foro.
      var project=new URL('../',DEFAULT_BASE).href;
      main.querySelectorAll('[src],[href]').forEach(function(node){
        var attr=node.hasAttribute('src')?'src':'href',url=node.getAttribute(attr);
        if(BASE!==DEFAULT_BASE && url.indexOf(project)===0){
          node.setAttribute(attr,new URL(url.slice(project.length),new URL('../',new URL(BASE,document.baseURI))).href);
        }
      });
      host.replaceChildren(main);
      return loadScript('js/contenido.js','ae-biblioteca-contenido-v150');
    })
    .then(function(){
      if(!window.AET_CODEX_DATA || !Array.isArray(window.AET_CODEX_DATA.tomes))throw new Error('Índice no disponible');
      return loadScript('js/biblioteca.js','ae-biblioteca-motor-v150');
    })
    .then(function(){
      if(!host.querySelector('#aet-biblioteca[data-ready="true"]'))throw new Error('La Biblioteca no inició');
      host.dataset.aetBibliotecaBoot='ready';
    }).catch(fail);
})();
