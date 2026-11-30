# Instalar la Gran Biblioteca v1.0.1 en Foroactivo

El módulo se inicia **únicamente** cuando una página contiene `#ae-biblioteca-app`. No sustituye el Atlas, el Bestiario ni el Tomo de Medicina.

## Con el maestro de Aeternalis

1. Conservar el único cargador maestro (`foroactivo/JS_UNICO_MAESTRO_PEGAR.js`).
2. Crear una página HTML dedicada o un tema con HTML habilitado.
3. Pegar íntegramente `foroactivo/HTML_BIBLIOTECA_PEGAR.txt`.
4. Visitar la página y comprobar portada, lectura de un tomo, búsqueda, retratos y notas privadas.

El maestro detecta el contenedor y carga automáticamente y **en orden**:
`biblioteca/css/biblioteca.css` → `biblioteca/loader-foroactivo.js` → `biblioteca/fragmento-foroactivo.html` → `biblioteca/js/contenido.js` → `biblioteca/js/biblioteca.js`.

## Sin maestro

Instalar `foroactivo/JS_CARGADOR_BIBLIOTECA_ALTERNATIVO.js` **solo en la página de la Biblioteca**. No utilizar ambos cargadores al mismo tiempo.

## Diagnóstico

En la consola del navegador:
- `window.AeternalisMaestro.getStatus().biblioteca` deberá informar `state: "loaded"`.
- `document.getElementById('ae-biblioteca-app').dataset.aetBibliotecaBoot` deberá devolver `"ready"`.
- Comprobar que las imágenes usan `https://morpheus-eko.github.io/aeternalis/biblioteca/assets/`.

La versión independiente está en `https://morpheus-eko.github.io/aeternalis/biblioteca/index.html`.

## Seguridad de integración y reversión

CSS separado en `biblioteca/css`. No se altera el CSS base, h4 ni h5. Sin contenedor, el maestro no carga esta biblioteca. Para revertir, retirar el contenedor del tema o establecer `"biblioteca": false` en `data/sistemas/maestro.json`. No es necesario tocar otros módulos.

**Importante:** el repositorio de GitHub no concede acceso al Panel de Administración de Foroactivo. La publicación del fragmento en una página del foro es el último paso, separado del despliegue a GitHub Pages.

## Apariencia v1.1

Con el maestro actualizado se cargan los nuevos iconos ornamentales, el botón Inicio y el fondo de pergamino; Notas permanece activo y conserva la misma clave de almacenamiento en navegador.

## Aspecto v1.2.0

El maestro carga la nueva interfaz con cache bust 1.2.0. No se requiere copiar CSS ni scripts en el foro. Al abrir el lector se crea un portal de visor fuera del contenedor con overflow del tema, para evitar el corte superior. La tecla Escape y el botón Inicio mantienen sus funciones. Se preservan las notas de los jugadores bajo la misma clave de almacenamiento local.

## Aspecto v1.3

No requiere modificar la plantilla de Foroactivo: el maestro remoto carga automáticamente el nuevo CSS y JavaScript con revisión `1.3.0`. Se han conservado las notas personales, el botón Inicio y la navegación móvil. El contenido se ofrece como capítulos completos, sin aparatos editoriales visibles.

## Actualización v1.4 · El gran archivo

El maestro y el cargador integrado pasan a la revisión `1.4.0`. No es necesario sustituir el contenedor `#ae-biblioteca-app`, ni editar CSS en Foroactivo. La interfaz ahora utiliza ambas hojas para lectura paginada y despliega las herramientas del lector en el cuaderno flotante. El archivo `biblioteca/fragmento-foroactivo.html` se mantiene sincronizado con la versión independiente; el cargador alternativo también utiliza la revisión `1.4.0`.

Si el navegador conserva archivos antiguos, recargar la página sin caché. Si se han instalado cargadores duplicados, conservar solo uno.
