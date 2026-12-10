# Originales de los Cuadernos del explorador

Archivo visual de las **188 entregas** incorporadas a la colección V53. Contiene **183 originales distintos**, conservados con sus bytes, dimensiones y formato de recepción, y organizados en cuatro familias.

- [Abrir los Cuadernos del explorador](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html)
- [Catálogo de fichas, vistas y relaciones](../../data/explorador/catalogo.json)
- [Registro de entregas y duplicados](../../data/explorador/entregas-v53.json)
- [Guía de integración y comprobación](../../docs/CUADERNOS_EXPLORADOR_V53.md)
- [Biblioteca general de recursos](../README.md)

## Contenido

| Familia | Carpeta | Originales |
|---|---|---:|
| Fauna | `fauna/` | 93 |
| Flora | `flora/` | 51 |
| Objetos e instrumentos | `objetos/` | 35 |
| Lugares y paisajes | `lugares/` | 4 |
| **Total** | | **183** |

Los originales suman **55.615.300 bytes**. Las **cinco entregas duplicadas** remiten a archivos ya registrados, mientras que **dos variantes relacionadas** conservan sus originales independientes. El catálogo ofrece además **25 vistas de detalle**: encuadres CSS definidos en píxeles como `[x, y, ancho, alto]` sobre la imagen completa.

Estos recuentos corresponden a imágenes. Una lámina puede reunir varias figuras y una misma figura puede aparecer en vistas o variantes; las cifras no representan una ampliación automática del número de especies del Bestiario.

## Fichas y reutilización

Cada original tiene un identificador estable `exp-NNN`. Su ficha reúne descripción visual, ambientación de Aeternalis, contexto y uso narrativo; el conjunto desarrolla **31.876 palabras** entre estas cuatro secciones. Los motivos y colores permiten encontrar recursos a través del buscador.

1. Abrir la ficha en el [lector](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html) y consultar la ilustración completa o una de sus vistas.
2. Usar **Copiar enlace** para conservar el identificador en el fragmento de la URL.
3. Elegir **Copiar ficha HTML** para una tablilla `.aex-ficha`. El HTML conserva el encuadre CSS seleccionado; el maestro carga sus estilos bajo demanda.
4. Elegir **Copiar ficha BBCode** cuando el destino utiliza ese formato. La imagen será el original completo, porque BBCode no transporta el encuadre CSS.
5. Usar **Copiar URL de imagen** para referenciar directamente el original. En objetos, **Copiar datos del objeto** entrega un JSON compatible con el adaptador del Registro de Armas, sin escribir inventarios de personajes.

`index.html` ofrece un acceso al lector principal desde esta carpeta. La colección se conecta también con Bestiario, Medicina, Registro de Armas y Biblioteca mediante enlaces contextuales.

## Integridad y procedencia

`data/explorador/catalogo.json` conserva la ruta, SHA-256, peso, dimensiones, nombres de entrega, atribuciones visibles y relaciones de cada original. `data/explorador/entregas-v53.json` permite rastrear por separado las 188 entregas, incluidas las repetidas.

Los archivos no se recomprimieron y conservan firmas, textos y fondos. Las vistas son presentaciones del mismo original; no borran marcas ni crean una nueva imagen. Los nombres y la ambientación de las fichas son contenido desarrollado para la colección y no atribuyen a Aeternalis la autoría del arte recibido. Las procedencias transcriben marcas o nombres legibles; no equivalen a una licencia de reutilización.

## Mantenimiento y verificación

Conservar los identificadores y las rutas existentes al añadir nuevas entregas. Comprobar los hashes antes de registrar duplicados, mantener las variantes como archivos relacionados y limitar cada encuadre a las dimensiones de su original. El catálogo general `assets/catalogo.json` debe incluir una referencia a cada recurso.

Desde la raíz del repositorio, `node tests/cuadernos-explorador.test.mjs` comprueba cobertura, hashes, tamaños, relaciones, encuadres, presencia en el catálogo general y recuentos de las colecciones anteriores. La [guía V53](../../docs/CUADERNOS_EXPLORADOR_V53.md) describe las comprobaciones de DOM y la revisión pública de navegador pendiente.
