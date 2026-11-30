# Gran Biblioteca de Aeternalis · Versión 1.0 — Sala de consulta

Esta versión extiende la 0.9, **sin reemplazar ni modificar el canon**. Conserva los ocho tomos, 335 entradas, ocho expedientes raciales, el Bestiario de Bergheim y Yūgen, y el conjunto de referencias documentales ya existentes. El Bestiario de Elenya/Amarant sigue reservado, sin especies inventadas.

## Cartografía documental («Conexiones»)

Cada ficha permite revisar dos direcciones de vínculos: «Esta ficha remite a» y «Otras fichas que la citan». Se usan exclusivamente los enlaces explícitos de entradas y expedientes. El lector también puede elegir un tomo de destino y solicitar el recorrido más corto, limitado a **cuatro pasos de referencias documentales**. Los pasos pueden recorrer enlaces en ambos sentidos y conducen a fichas existentes; **no equivalen a caminos físicos, alianzas ni relaciones narrativas inferidas**. Cuando no existe ruta documentada, se indica expresamente. Para expedientes se agrupan las referencias de sus distintos apartados en la ficha racial.

## Notas personales y respaldo («Notas»)

Cada ficha o apartado racial puede guardar una nota privada de hasta 3.000 caracteres. El guardado se realiza al escribir, usando el mismo almacenamiento local que las marcas y lecturas recientes de la v0.9. Se mantienen hasta 120 notas independientes, sin compartirlas públicamente ni insertarlas en los contenidos del mundo. El usuario puede borrar una nota o exportar un `.json` de respaldo, y luego importarlo (previa confirmación para sustituir su cuaderno). Los respaldos inválidos se rechazan; al recuperar, solo se aceptan claves de fichas y apartados existentes. Si se deshabilita localStorage, las anotaciones solo sobreviven durante la sesión.

La versión conserva navegación con flechas, índice, continuar leyendo, marcas, historial, avance de consulta, búsqueda, filtros por tomo y concordancias inversas.

## Estructura

- `index.html`: portada, lector, pestañas de consulta.
- `css/biblioteca.css`: toda la presentación encapsulada bajo `.aet-codex`.
- `js/biblioteca.js`: controlador con navegación, red documental y cuaderno.
- `js/contenido.js`: datos generados **sin editar manualmente**.
- `data/*`: fuentes editoriales y generación `python data/generate_content.py`.
- `tests/validar_codex.py`: validación del contenido canónico.
- `tests/test_ui_playwright.py`: pruebas de interacción en Chromium, escritorio y móvil.
- `previews/`: capturas verificadas en las pruebas.

Abrir `index.html` en un navegador para revisar el prototipo. Para probar enlaces profundos o sincronización, publicarlo bajo HTTPS; la versión 1.0 **no implementa sincronización entre navegadores** y **no está publicada en GitHub ni instalada en Foroactivo**. No cambiar la CSS base del foro; al integrar, cargar JS y CSS de la Biblioteca por separado.

## Pruebas

`python tests/validar_codex.py` y `python tests/test_ui_playwright.py`.

## Integración con Foroactivo · v1.0.1

La biblioteca está disponible en `/biblioteca/index.html` dentro de GitHub Pages. Para Foroactivo, el maestro `js/aeternalis-maestro.js` detecta el contenedor `#ae-biblioteca-app` y carga únicamente los recursos de este módulo. **No es necesario pegar HTML extenso ni agregar estilos a la skin.**

El HTML mínimo está en [`foroactivo/HTML_BIBLIOTECA_PEGAR.txt`](../foroactivo/HTML_BIBLIOTECA_PEGAR.txt) y las instrucciones completas en [`docs/INSTALAR_BIBLIOTECA_FOROACTIVO.md`](../docs/INSTALAR_BIBLIOTECA_FOROACTIVO.md). El CSS permanece en `biblioteca/css/biblioteca.css`, el cargador en `biblioteca/loader-foroactivo.js` y los datos y el motor en `biblioteca/js/`.

Se conserva tanto el fondo WebP optimizado utilizado en la interfaz como el PNG de respaldo reconstruido a partir de él en GitHub. El PNG original sin recomprimir permanece en el ZIP local. La instalación dentro de Foroactivo es un paso administrativo separado y no ha sido realizada.

## Apariencia v1.1 · Índice ilustrado

Se han añadido seis botones heráldicos con iconos SVG en `biblioteca/assets/ui/`: Índice, Marcas, Recientes, Conexiones, Notas e Inicio. El botón Inicio devuelve al salón sin recarga. El pergamino, las orlas y las filas del índice tienen nueva estética, toda encapsulada en `biblioteca/css/biblioteca.css`. Se mantienen intactos los datos canónicos, las notas, la clave `localStorage` y su exportación e importación.

## Interfaz v1.2 · Lector ampliado

El visor se traslada fuera del contenedor visual del foro para no quedar recortado. Cada hoja tiene desplazamiento completo y el índice no posee scroll interno que oculte entradas. Se amplía la anchura hasta 1680 px, se usan fuentes Cinzel Decorative, IM Fell English y Marcellus (con sustitutos locales), papel WebP envejecido, y un motivo gráfico y paleta por tomo tomados de los assets existentes. El CSS permanece completamente separado del JavaScript. Se conservan el canon, los marcadores y el almacenamiento local de notas.

## Biblioteca v1.3 · Atlas de artes y crónicas completas

La interfaz muestra el índice y el cuaderno a la izquierda y la lectura a la derecha. Los sellos, retratos, animales, motivos navales y sellos médicos proceden exclusivamente de las bibliotecas de imágenes existentes en `assets/`, con configuración en `biblioteca/data/arte-v13.json`. El Códice incorpora las descripciones completas de los ocho tomos regionales del Bestiario, más los cuatro registros generales. Los expedientes Nórin, Sin’Hair y Amarant y las ciudades de Veridia se desarrollan como crónicas autónomas. Las referencias técnicas de procedencia permanecen en el JSON interno, pero no se muestran en las páginas. La clave del cuaderno personal se mantiene inalterada.
