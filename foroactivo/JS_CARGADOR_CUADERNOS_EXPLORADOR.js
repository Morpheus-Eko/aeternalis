/* Cargador individual: usar solo si no está instalado el maestro de Aeternalis. */
(function () {
  'use strict';
  var base = 'https://morpheus-eko.github.io/aeternalis/';
  if (window.AeternalisCuadernos) { window.AeternalisCuadernos.init(); return; }
  if (!document.getElementById('ae-cuadernos-css')) {
    var css = document.createElement('link');
    css.id = 'ae-cuadernos-css'; css.rel = 'stylesheet';
    css.href = base + 'css/cuadernos-explorador.css?v=54';
    document.head.appendChild(css);
  }
  if (document.getElementById('ae-cuadernos-js')) return;
  var js = document.createElement('script');
  js.id = 'ae-cuadernos-js'; js.src = base + 'js/explorador/cuadernos.js?v=54'; js.async = true;
  js.onerror = function () {
    js.remove();
    var root = document.getElementById('ae-cuadernos');
    if (root) root.textContent = 'No se pudieron abrir los cuadernos. Recarga la página para volver a intentarlo.';
  };
  document.head.appendChild(js);
})();
