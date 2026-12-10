# Archivo decorativo y glifos · integración V53

## Recuperación

Se recuperó el lote decorativo preparado después del Archivo heráldico. Tenía cambios locales sin publicar: 56 entregas, 55 originales diferentes y 72 vistas de cinco láminas. Se conserva un duplicado exacto como alias y una variante del espejo en otro formato.

Las categorías son libros y cubiertas (12), joyas y amuletos (12), objetos mágicos (16), mapas y navegación (2), escenas e interiores (9) y alfabetos y glifos (4).

## Originales compartidos

La comparación SHA-256 identificó **36 coincidencias exactas** con los Cuadernos del explorador. Sus fichas decorativas mantienen el identificador `dec-NNN` y referencian la ruta `assets/explorador/...` ya incorporada. El campo `recursoCompartido` guarda el identificador `exp-NNN`. El lector ofrece un enlace a esa ficha narrativa.

| Almacenamiento | Archivos | Bytes |
|---|---:|---:|
| Nuevos en `assets/decoracion/` | 19 | 19.167.655 |
| Compartidos desde `assets/explorador/` | 36 | 3.229.932 |
| Originales accesibles desde esta colección | 55 | 22.397.587 |

Los nuevos recursos son `dec-001` a `dec-017`, `dec-019` y `dec-020`. No se alteraron los bytes de las imágenes.

## Correspondencias verificadas

La inspección visual de los dos originales confirmó 26 glifos asociados a A–Z —con Q al final de la tercera columna— y 27 signos de Moon Glyphs, divididos en 19 conceptos y 8 fases lunares. Se conservan las etiquetas de las imágenes, sus glosas españolas y las atribuciones visibles. Los dos manuscritos ilustrados adicionales no tienen equivalencias verificables y se mantienen como referencias de composición.

Los 53 signos tienen un identificador de vista individual. Las fichas de sus láminas contienen tablas de correspondencias con enlaces a cada encuadre. No se les asigna una lengua, gramática, raza o sistema mágico canónico.

## Lectura y enlaces

- [Archivo decorativo](https://morpheus-eko.github.io/aeternalis/assets/decoracion/).
- [Alfabetos y glifos](https://morpheus-eko.github.io/aeternalis/assets/decoracion/?categoria=glifos#collection).
- [Alfabeto de 26 signos](https://morpheus-eko.github.io/aeternalis/assets/decoracion/#dec-019).
- [Moon Glyphs](https://morpheus-eko.github.io/aeternalis/assets/decoracion/#dec-020).

La galería tiene 127 fichas consultables: 55 originales y 72 vistas. Permite filtrar por tema, distinguir originales de piezas, buscar sin acentos y copiar URL, HTML o BBCode del original. El HTML de una pieza conserva su encuadre; copiar un enlace conserva su identificador.

## Correcciones de integración

- Se añadió navegación a los Cuadernos y enlaces a las historias de los originales compartidos.
- Las respuestas tardías del portapapeles se descartan después de cambiar de ficha o cerrar el diálogo.
- Un fragmento de sección, como `#collection`, cierra el diálogo anterior.
- Las rutas del catálogo de glifos apuntan también a los originales compartidos cuando corresponde.
- Se incorporaron los 19 originales propios al catálogo central de recursos, conservando sin cambios los 943 registros anteriores. Los 36 originales compartidos mantienen sus registros del explorador y sus rutas existentes.
- Las 25 vistas de ocho láminas de los Cuadernos tienen ahora texto narrativo propio y enlaces directos que conservan el encuadre elegido.

## Verificación

Se comprobaron SHA-256, pesos y presencia de los 55 originales; límites y origen de las 72 vistas; y correspondencia de los 53 signos con su lámina. La revisión de DOM utiliza el HTML y JavaScript reales: filtro de glifos (57 fichas), 2 referencias destacadas, tablas de 26 y 27 filas, enlace directo al glifo Q, copia de HTML y enlace, navegación al original compartido y su relato, rechazo de una copia tardía y cierre de diálogo al cambiar a una sección. No representa una revisión visual en navegador.

La integración se volvió a comprobar el 10 de diciembre de 2026 sobre la copia de trabajo preparada para publicación: ningún fallo de integridad ni excepción de DOM. Los nuevos enlaces locales del archivo, Heráldica, recursos y Biblioteca resuelven a archivos existentes. Los tres accesos de colección del Códex y su fragmento de Foroactivo conservan el mismo texto, sus identificadores únicos y los atributos de accesibilidad.

La comprobación visual de escritorio y móvil sigue pendiente. Playwright está instalado, pero el entorno local no dispone del ejecutable de Chromium; por tanto, la verificación descrita no acredita el renderizado real. Las pruebas públicas tras el despliegue deben comprobar el encabezado con todos los enlaces, la galería, los 53 glifos ampliados, el cierre del diálogo y las tres tarjetas de colección de la Biblioteca.
