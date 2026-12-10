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

## El gran archivo · v1.4 — lectura por pliegos

La portada adopta el título **El gran archivo** y presenta los tomos como **Los compendios de los escribas**.

El lector ya no dedica una hoja al índice: ambas hojas son equivalentes y se reservan a la lectura y las ilustraciones. Los párrafos se distribuyen en columnas de altura fija; al completar un pliego, las flechas y las teclas de dirección muestran el siguiente. No hay desplazamiento vertical en las páginas. En pantallas estrechas se presenta una sola hoja por turno, conservando la progresión.

Índice, filtros de tomos, marcadores, recientes, cartografía de conexiones, notas y exportación/importación del cuaderno se conservaron en un **panel flotante** que puede abrirse y plegarse sobre el libro. Su desplazamiento, cuando hay muchos registros, es independiente de la lectura. Las notas siguen utilizando la clave local `aeternalis:biblioteca:lector:v1`.

El papel incorpora fondos existentes de `assets/codex/paginas/` y láminas específicas por raza de `assets/medicina/tomo-v02/`, además de los sellos, retratos y ornamentos ya catalogados. No se han modificado datos narrativos ni fuentes canónicas; solo presentación y navegación.

**Archivos:** `index.html`, `fragmento-foroactivo.html`, `css/biblioteca.css`, `js/biblioteca.js`, `loader-foroactivo.js`, `js/aeternalis-maestro.js` y el cargador alternativo. Se aplicó la revisión de caché `1.4.0` para evitar mezclas entre versiones. Se añadió `tests/test_ui_v14.py` (Playwright + Chromium) para probar escritorio, móvil, paginación, notas y panel flotante. No hace falta cambiar el CSS base del foro.

## Ajustes v1.4.1 · Navegación y búsqueda sobre el libro

La búsqueda global está visible en la cabecera del lector y presenta resultados clicables sin abandonar el pliego. En la misma barra se muestran Índice, Cuaderno, Volver, Marcas y opciones de lectura. El panel plegable se abre a la izquierda y no ocupa ninguna hoja.

La navegación entre pliegos utiliza los botones góticos existentes en `assets/codex/botones/gotico/`, situados verticalmente a mitad de los bordes exteriores del libro. Las rutas CSS a esos assets se resuelven desde `biblioteca/css/` mediante `../../assets/codex/`.

En las fichas raciales, el retrato y la presentación solo se muestran en la sección de apertura. Los apartados siguientes usan un epígrafe pequeño del pueblo y el título del tema actual, sin volver a ocupar la página izquierda con el bloque introductorio. En pantallas pequeñas el buscador y las herramientas se disponen en dos filas, manteniendo los controles accesibles.

El cargador de Foroactivo y el maestro utilizan la revisión de caché `1.4.1`. Se conservan datos narrativos, enlaces, notas privadas y funciones existentes.


## Apariencia v1.4.2 · Barra de lectura de cuero y bronce

La cabecera del lector conserva los seis controles existentes (Volver, Guardar página,
Cuaderno, Copiar referencia, Índice y Cerrar) y todos sus identificadores y eventos.
Se sustituyen solamente sus estilos por placas coherentes de cuero oscuro, marcos
de bronce envejecido, estados para Cuaderno abierto y página guardada, y foco
visible por teclado. Los controles mantienen igual altura y no parten las etiquetas.

Para pantallas de hasta 1180 px, la búsqueda ocupa una fila y los botones otra;
la fila de acciones permite desplazamiento horizontal sin ocultar botones ni
modificar el orden. Se mantiene todo el CSS encapsulado en
`biblioteca/css/biblioteca.css`, sin cambios al CSS base de Foroactivo ni al
contenido narrativo. Las rutas HTML y los cargadores de Foroactivo usan la
revisión de caché `1.4.2`.

## Apariencia v1.4.3 · Ilustraciones temáticas por hoja

Se corrigió la superposición de grandes árboles y fondos repetidos. El papel de
lectura emplea una textura neutra y tenue; el arte de los márgenes es ahora
independiente para la hoja izquierda y la derecha, de tamaño restringido y
con bordes suavizados para no competir con los párrafos.

Se revisaron los assets ya presentes y se seleccionó un repertorio por raza
(Amarant, Altos Elfos, Enanos, Humanos, Montaraces, Nórin, Sin'hair y Yūgen).
En los expedientes se alternan imágenes por apartado (gobierno, cultura,
anatomía, armas, religión, economía, navegación, fauna y otros) y por pliego
sin alterar el contenido. Las ocho láminas anatómicas únicamente se emplean
como arte marginal de su sección correspondiente.

El sistema utiliza solamente imágenes existentes; no genera ni sube nuevas.
La revisión de caché es `1.4.3`. No cambia la clave de las notas locales,
los datos editoriales ni el estilo del foro ajeno al Códice.

## Ilustraciones del Códice v1.4.4

Se añadieron **112 láminas optimizadas** bajo `assets/codex/ilustraciones-v144/`, organizadas por civilización. Se recortaron las planchas de varias hojas en archivos individuales y conservaron las páginas completas, disponibles para su reutilización temática.

El lector utiliza un catálogo reproducible (`biblioteca/data/ilustraciones-v144.json`) y selecciona **108 láminas asignadas** según la civilización y el tema de lectura: gobierno, cultura, rituales, oficios, guerra y territorios. Las cuatro láminas sin clasificación definitiva están en `otros` y no se asignan automáticamente. Las hojas ilustradas cambian con el pliego; se muestran como veladuras discretas y no alteran el flujo de columnas, notas ni botones.

**No se integró el hombre-gato Nórin**, tal como se solicitó; tampoco se subió a la biblioteca. Las imágenes anatómicas anteriores permanecen reservadas al apartado de anatomía. Las rutas HTML y los cargadores usan revisión de caché `1.4.4`.

Ver `assets/codex/ilustraciones-v144/README.md` para el inventario editorial.


## Ilustración v1.4.9 · Rotación editorial y lectura despejada

Las láminas completas ocupan toda la hoja, pero no aparecen en todas las
páginas. La secuencia de seis hojas utiliza ilustraciones completas en la
primera y la cuarta y deja las cuatro restantes como pergamino con ornamentos
individuales, preservando la lectura. El sistema combina láminas priorizadas
por tema con otras imágenes de la misma civilización y cambia la selección
entre apartados; las páginas consecutivas no reutilizan la misma ilustración
completa. En móvil se respeta el avance por hoja.

Se excluyó del catálogo y del repositorio la lámina Amarant sobrecargada
`assets/codex/ilustraciones-v144/amarant/pagina_39.webp`, sustituida
por ilustraciones de la misma raza más despejadas.

La transparencia de las láminas completas se redujo a 30 % en escritorio,
27 % en tablet y 25 % en móvil. El corrector aislado
`biblioteca/css/laminas-v148.css` también restituye los pies de página
anclados al borde inferior. Se publica mediante revisión de caché `1.4.9`,
sin modificar textos, datos, marcadores ni CSS base de Foroactivo.

## Edición ilustrada 1.5.0

Las ocho cubiertas del salón conservan sus puntos de acceso. El estante y el cuaderno comparten una ilustración distinta para cada tomo. Los frontispicios enlazan los primeros cinco capítulos y el índice completo. Las viñetas de los capítulos son motivos editoriales. Se conservan los retratos, las láminas anatómicas y las referencias del texto.

El [Herbario ilustrado](../herbario.html) tiene cubierta y enlace propios. También aparece en las búsquedas generales del salón y del lector. El enlace histórico [Herbario medicinal](./index.html#codex/medicina/herbario) mantiene su clave de marcas y notas. Su índice toma los nombres, hábitats, ilustraciones y recortes de las 16 fichas de [Salud](../data/codice-salud/compendio.json). Cada fila lleva al folio correspondiente del libro independiente.

El Atlas consulta [el registro del Supermapa](../data/atlas/arte-ciudades-v55.json) por identificador de localidad. Las 114 fichas coincidentes tienen acceso a la ciudad, escudo en el índice y lámina en la lectura. Las fichas sin correspondencia conservan el mapa general. Los dos catálogos son opcionales para el lector y se cargan solo al consultar su contenido.

La página independiente y el fragmento de Foroactivo incluyen la hoja [archivo-iluminado.css](css/archivo-iluminado.css). El cargador usa la revisión 1.5.0. A partir del ancho disponible, la estantería distribuye los libros en cuatro, dos o una columna. En el lector móvil, la barra dispone los seis controles en dos filas. El cierre del libro y el del cuaderno quedan a la vista.

### Comprobación local

Con Node 24 y jsdom 31 disponibles, ejecutar desde la raíz del proyecto.

~~~sh
node --test biblioteca/pruebas/archivo-iluminado.test.cjs
~~~

La prueba abre el salón y simula el cargador en otro dominio. Revisa los índices, las láminas, los dos buscadores, las marcas y las notas, además del comportamiento sin catálogo de arte. La paginación visual requiere un navegador.
