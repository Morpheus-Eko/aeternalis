# Cuadernos del explorador · integración V53

Colección desarrollada a partir de las 188 imágenes recibidas después del primer archivo heráldico. Hay 183 originales distintos; cinco entregas repetidas remiten al mismo original. Cada ficha reúne una descripción visual, ambientación original de Aeternalis, un contexto y un hilo de aventura. Las inscripciones y atribuciones que pueden leerse en las ilustraciones permanecen asociadas a ellas.

## Cobertura de esta edición

| Familia | Originales |
|---|---:|
| Fauna | 93 |
| Flora | 51 |
| Objetos e instrumentos | 35 |
| Lugares y paisajes | 4 |
| **Total** | **183** |

Las fichas desarrollan **31.876 palabras** entre descripción visual, ambientación, contexto y uso narrativo. Los originales suman **55.615.300 bytes**; el catálogo registra **25 vistas de detalle mediante CSS** y **dos variantes relacionadas**. Las cinco entregas duplicadas se conservan en la correspondencia de recepción sin repetir sus archivos.

El índice general queda en **943 registros**: **800 recursos alojados** y **143 referencias externas**. Los originales y sus criterios de reutilización se documentan en [el archivo del explorador](../assets/explorador/README.md).

## Abrir la colección

- [Todos los cuadernos](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html).
- [Criaturas](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html?familia=fauna).
- [Herbario](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html?familia=flora).
- [Objetos e instrumentos](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html?familia=objetos).
- [Paisajes](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html?familia=lugares).

Los filtros usan `familia`, `q` y `orden`. El identificador estable de una ficha ocupa el fragmento de su enlace: `#exp-168`. La búsqueda ignora mayúsculas y acentos. Cada imagen se abre completa; las láminas que contienen varias figuras ofrecen vistas mediante CSS sobre su original.

## Integración en el foro

El maestro `js/aeternalis-maestro.js` incorpora tres módulos bajo demanda:

| Módulo | Detección | Resultado |
|---|---|---|
| `cuadernos` | `#ae-cuadernos` | CSS y JavaScript del visor completo. |
| `cuadernosFichas` | `.aex-ficha` | Solo CSS para las fichas copiadas; no inicia el visor ni solicita su catálogo. |
| `cuadernosEnlaces` | Bestiario, Medicina, Registro de Armas o Biblioteca | Accesos contextuales a las colecciones correspondientes. |

Si el maestro ya está instalado, sus páginas reciben los accesos al cargar la nueva revisión. Para insertar la colección completa en una publicación o página HTML, usar el contenedor de `foroactivo/HTML_CUADERNOS_EXPLORADOR.html`:

```html
<div id="ae-cuadernos"></div>
```

La página debe admitir HTML. Para instalaciones sin el maestro se proporciona `foroactivo/JS_CARGADOR_CUADERNOS_EXPLORADOR.js`; elegir un método de carga. Los estilos de la colección viven en `css/cuadernos-explorador.css` y se limitan a `.aex`, `.aex-ficha` y la página independiente. Los accesos usan exclusivamente `.aex-related`.

Los enlaces contextuales conducen a fauna y flora desde Bestiario, a plantas y objetos desde Medicina, a objetos y heráldica desde el Registro de Armas, y a las tres colecciones visuales desde Biblioteca. En el folio modal, la navegación se inserta **dentro de `.aefr-frame`**, antes de `.aefr-footer`, cuando el marco está disponible. En las vistas no modales se sitúa antes del contenedor del módulo.

La implementación del repositorio no crea ni modifica mensajes administrativos en Foroactivo. La instalación efectiva de una publicación nueva exige que su contenedor exista allí; los accesos del maestro funcionan en los módulos que ya lo usan.

## Reutilizar una ficha

En el detalle, abrir **Llevar esta ficha a una publicación**:

- **Copiar ficha HTML** genera una tablilla independiente `.aex-ficha`, con imagen, texto y enlace permanente. Si se elige un detalle de una lámina, conserva ese encuadre mediante CSS.
- **Copiar ficha BBCode** genera la ficha con la imagen completa. BBCode no transporta el encuadre CSS.
- **Copiar enlace** permite compartir la ficha abierta.
- **Copiar URL de imagen** proporciona la ilustración original.
- En objetos, **Copiar datos del objeto** genera un JSON compatible con el adaptador del Registro de Armas: `id`, `nombre`, `descripcion`, `imagen`, `categoria` y `cantidad`. No escribe inventarios de personajes.

Si el navegador no concede acceso al portapapeles, el visor muestra el contenido seleccionado en un campo para copiarlo manualmente.

## Contenido y alcance

Las 330 fichas regionales del bestiario, sus 21 tomos, los 20 expedientes anteriores de Faëandir y los 128 originales heráldicos conservan sus datos. Los nuevos cuadernos aportan láminas y ambientación; su recuento no representa automáticamente especies nuevas, porque también contiene objetos, paisajes, variantes y composiciones de varias figuras.

Las notas narrativas se escribieron para esta colección. La descripción visual y las atribuciones corresponden a las imágenes recibidas. No se añadieron bonificaciones, precios, botín, tratamientos médicos reales ni modificaciones de las reglas del foro. La geografía de mapas ilustrados funciona como objeto de escena y no reemplaza la cartografía existente.

## Archivos e integridad

| Archivo | Función |
|---|---|
| `data/explorador/catalogo.json` | Fichas, búsqueda, vistas y relaciones entre originales. |
| `data/explorador/entregas-v53.json` | Correspondencia de las 188 entregas, sus hashes y duplicados. |
| `assets/explorador/` | Originales organizados por familia. |
| `assets/explorador/README.md` | Organización, procedencia y reutilización de los originales. |
| `assets/catalogo.json` | Índice general actualizado, con enlaces a cada ficha. |
| `js/explorador/cuadernos.js` | Buscador, lector, filtros y exportación. |
| `js/explorador/enlaces.js` | Navegación contextual desde módulos existentes. |
| `css/cuadernos-explorador.css` | Presentación del lector y de las fichas HTML copiadas. |
| `css/cuadernos-enlaces.css` | Estilos de los accesos contextuales. |

Cada original conserva sus bytes, dimensiones y SHA-256. Los archivos no se recomprimieron ni se borraron firmas, fondos o textos. Las vistas son encuadres de presentación; el botón para abrir la ilustración completa permanece disponible. Los nombres descriptivos de las fichas no atribuyen la creación de las imágenes a Aeternalis.

## Comprobaciones y revisión de publicación

Los siguientes comandos comprueban sintaxis, integridad del lote y conservación de datos de los módulos anteriores:

```bash
node --check js/explorador/cuadernos.js
node --check js/explorador/enlaces.js
node --check js/aeternalis-maestro.js
node tests/cuadernos-explorador.test.mjs
node tests/bestiario-v3.test.mjs
node tests/bestiario-avistamientos-v51.test.mjs
node tests/bestiario-rastros.test.mjs
node scripts/sincronizar_catalogo_bestiario.mjs --check
```

La prueba del lote verifica la cobertura de las entregas, hashes y tamaños originales, encuadres dentro de las imágenes, referencias de variantes, incorporación al catálogo general y permanencia de los recuentos anteriores. También comprueba que los tres módulos nuevos estén declarados en el manifiesto del maestro.

La validación de integridad fue satisfactoria. Las **30 comprobaciones DOM** del lector y su integración finalizaron sin fallos: filtros, búsqueda, paginación, diálogo, enlaces, encuadres, exportaciones, copia manual y asíncrona, recuperación tras un error de datos, montaje dinámico, carga única y navegación dentro del folio modal. Se conservaron íntegros y en su orden los 760 registros anteriores del archivo general. El [informe de verificación](verificacion-cuadernos-v53.json) distingue estas pruebas de la revisión visual.

La [vista de dispositivos](previews/cuadernos-dispositivos.html) carga el visor real en escritorio y en una ventana de 390 × 844 píxeles para revisar la presentación publicada.

**La revisión pública en navegador y móvil permanece pendiente.** Debe comprobar filtros, búsqueda sin acentos, enlaces directos, copia manual, exportación de objetos, navegación por teclado, carga de imágenes y encuadres, apertura del folio y presentación en pantallas pequeñas. La publicación de los archivos y el funcionamiento efectivo de sus enlaces se revisan una vez que GitHub Pages sirve esta edición.
