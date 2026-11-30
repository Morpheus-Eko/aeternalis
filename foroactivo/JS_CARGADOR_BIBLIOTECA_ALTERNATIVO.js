/* Alternativa SOLO si el maestro no está instalado.
   No usar simultáneamente con el cargador maestro. */
(function(){
'use strict';
if(!document.getElementById('ae-biblioteca-app')||document.getElementById('ae-biblioteca-css-v1410'))return;
var base='https://morpheus-eko.github.io/aeternalis/biblioteca/';
var link=document.createElement('link');link.rel='stylesheet';link.id='ae-biblioteca-css-v1410';
link.href=base+'css/biblioteca.css?v=1.4.10';
link.onload=function(){
 var script=document.createElement('script');
 script.src=base+'loader-foroactivo.js?v=1.4.10';script.async=true;
 document.head.appendChild(script);
};
document.head.appendChild(link);
})();
