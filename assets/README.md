# Biblioteca de assets de Aeternalis

Biblioteca pública para reutilizar imágenes y ornamentos en Foroactivo, nuevas páginas y módulos.

## Acceso

- [Explorar visualmente](https://morpheus-eko.github.io/aeternalis/assets/)
- [Cuadernos del explorador: criaturas, flora, objetos y paisajes](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html)
- [Archivo heráldico: escudos, emblemas y estandartes](https://morpheus-eko.github.io/aeternalis/assets/heraldica/)
- [Catálogo estructurado](https://morpheus-eko.github.io/aeternalis/assets/catalogo.json)
- [Repositorio de recursos](https://github.com/Morpheus-Eko/aeternalis/tree/main/assets)

## Qué contiene

- **800 recursos alojados en GitHub** y **143 referencias externas** según el catálogo central (**943 registros**). Las colecciones originales de Brújula (17), Grimorio (24), Monturas (43) y Runas (6) conservan sus WebP y SVG disponibles.
- **183 originales de los Cuadernos del explorador**, recibidos en 188 entregas: 93 entradas de fauna, 51 de flora, 35 de objetos y 4 de lugares. Sus fichas reúnen descripción visual, ambientación, contexto y uso narrativo; el lector ofrece 25 vistas de detalle mediante CSS.
- **128 originales de heráldica**, recibidos en 131 entregas: escudos, estandartes, insignias, símbolos y nueve láminas. El catálogo especializado añade **93 vistas individuales** reutilizables con HTML/CSS; conserva tres duplicados exactos como alias y cuatro variantes de archivo como originales relacionados.
- **61 ornamentos de Bestiario** conservados en Imgur con ID y URL.
- **80 ilustraciones de criaturas** conservadas en Imgur y referenciadas por nombre, tomo y región.
- **2 imágenes cartográficas externas** referenciadas desde el motor del Atlas.

## Cuadernos del explorador

El [lector de los cuadernos](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html) desarrolla el nuevo material en **31.876 palabras** distribuidas entre las cuatro secciones narrativas de sus fichas. Permite filtrar por familia, buscar motivos y colores, abrir cada ilustración completa y copiar fichas en HTML o BBCode. Los accesos contextuales lo conectan con Bestiario, Medicina, Registro de Armas y Biblioteca.

Los originales suman **55.615.300 bytes**. Cada archivo conserva sus dimensiones y SHA-256; las cinco entregas duplicadas remiten al mismo original y las dos variantes relacionadas mantienen archivos propios. Las 25 vistas son encuadres CSS sobre las imágenes completas, no nuevos archivos raster. Las marcas y atribuciones visibles permanecen registradas.

- [Organización y reutilización de los originales](explorador/README.md)
- [Fichas y relaciones entre imágenes](../data/explorador/catalogo.json)
- [Correspondencia de las 188 entregas](../data/explorador/entregas-v53.json)
- [Integración en Foroactivo y comprobaciones](../docs/CUADERNOS_EXPLORADOR_V53.md)

### Recuperación de recursos de códigos antiguos
- [Registro de correspondencias de imágenes históricas](historicos-migracion.json) — URLs originales y sus equivalentes en GitHub para Stats, Monturas, Grimorio y Magia.
- [Renovación visual de los módulos](../docs/RENOVACION_VISUAL_SISTEMAS_2026_11_27.md) — inventario técnico e instalación.
- La antigua cabecera del sistema de Magia sigue referenciada en el registro como **no archivada**; la interfaz actual utiliza un fondo del Códex ya publicado.

## Cómo reutilizar
1. Buscar por nombre o etiqueta en `assets/catalogo.json` o en el explorador de recursos.
2. Preferir las fichas con `tipo: "archivo"` y `estado: "alojado-github"`, usar su campo `url`.
3. Revisar `transparencia` antes de usar sobre pergaminos, fondos o marcos.
4. Consultar `fuente_archivo` y, cuando exista, `fuente_ruta` para rastrear el original. Heráldica y los Cuadernos del explorador conservan las imágenes recibidas sin conversión y sus nombres de entrega en los catálogos especializados.
5. Para `enlace-externo`, no inferir formatos ni extensiones de Imgur; consultar la página original. **No descargar los originales de Imgur de forma automática** en códigos nuevos.
6. Nuevos assets: subir al directorio temático, registrar en el catálogo y conservar la ruta.
7. Nunca reemplazar sin aviso los archivos consumidos por el bestiario, el Atlas u otros módulos ya instalados.

### Compatibilidad y cuidado
- Las colecciones anteriores incluyen WebP optimizados (con canal alfa cuando existía) y SVG originales. El lote de heráldica conserva sus WebP y PNG originales, todos con fondo opaco.
- Las **8 hojas de recursos visuales del Bestiario** se publican como láminas completas; **no** equivalen a las 61 imágenes individuales de Imgur.
- Los Cuadernos del explorador incorporan un lector y accesos contextuales mediante el maestro. Las fichas regionales del Bestiario, los expedientes anteriores de Faëandir, el archivo heráldico y la cartografía conservan sus datos.
- Los paquetes originales se mantienen en la Biblioteca de archivos asociada a los trabajos anteriores.
- GitHub Pages puede tardar en publicar commits nuevos; recargar el explorador tras la publicación.

- [Códice de las Pestilencias](pestilencias/) — 9 assets WebP: cabecera, fondo, botones y emblemas.
