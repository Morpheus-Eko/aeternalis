# Atlas general de ciudades y conflictos · Integración 2026-12-08

**Proyecto:** foro de Aeternalis, no videojuego Kraken.

**Documento base:** `02_ Esquema Personalizacion Ciudades y Conflicto (1).docx`, 122 páginas.

## Alcance y estado

| Área | Lugares de mapa actualizados |
| --- | ---: |
| Teocracia de Ávalon y ducados | 33 |
| Reino de Kargast | 15 |
| Estratocracia de Elenya | 11 |
| Unión Vah de los Sin’Hair | 7 |
| Bergheim | 19 |
| Reino de Isilme | 24 |
| República Democrática de Ennor | 4 |
| Archipiélago de los Esclavos | 3 |
| **Total** | **116** |

- Se identificaron 93 lugares con coincidencias de encabezado en el documento, y otros 23 sin un desarrollo narrativo identificable o citados solo en listados/contextos. Se conservaron las ubicaciones de todos los lugares.
- Se crearon **92 fichas cívicas** y se ampliaron **24 existentes**. Las localidades con crónicas amplias anteriores mantienen su contenido, incluidas las descripciones de Bergheim y Ennor.
- Se desarrollaron **22 descripciones de regiones** que antes estaban vacías; las demás no se modificaron si ya tenían contenido.
- Se incorporaron **9 distritos** de Fortaleza del Alba, Alto Reeve y Puerto Volker (tres en cada una), con descripciones de barrios y funciones.
- Se recuperaron crónicas, historia, costumbres y conflictos del texto aportado; el visor muestra **Crónicas documentadas** cuando existe material específico.
- Se añadieron emblemas culturales conceptuales a fichas y PNJ usando archivos ya presentes en el repositorio. **Los emblemas no son retratos oficiales ni blasones canónicos.**
- La Biblioteca indexa los tres enclaves piratas ya cartografiados y permite consultar otros cuatro nombres que carecen de coordenadas.
- El Supermapa conserva la cuadrícula lógica, los ID, las posiciones, los polígonos y todas las rutas previas.

## Fuente, borradores y canon

**Regla de prioridad:** crónicas vigentes del Atlas y documentos más recientes primero; después la sección desarrollada del esquema; después las inferencias editoriales autorizadas. Los apartados identificados como `VIEJO ESQUEMA` son material de archivo, no canon vigente por defecto. Campos `A`, `B`, `XXX`, `PENDIENTE` y porcentajes manifiestamente incompatibles con la cultura descrita (por ejemplo, plantillas Amarant con «90 % montaraces») no se transcriben como datos oficiales.

El material narrativo del documento fue dividido por localidad en:
`data/atlas/fuentes/esquema-ciudades-contextos-2026-12-08.json`.

Cada segmento conserva el encabezado, texto, procedencia `main/new/old` y aviso de plantilla cuando corresponde. La segmentación facilita posteriores correcciones; no reemplaza el original adjunto.

**Campos inventados:** la mayoría de las poblaciones sin cifra documental, distribuciones raciales, indicadores, nombres de nuevos PNJ, oficios, instituciones locales, ordenanzas, festividades y detalles arquitectónicos se ofrecen como propuestas narrativas. Están identificados por `editorialStatus`, `sourceType:"inferido"`, notas de censo/indicadores y nombres de emblemas conceptuales. No deben considerarse datos aprobados automáticamente.

**Campos documentados:** los hechos, nombres y acontecimientos desarrollados en el esquema se han incorporado de modo preferente en crónicas y fichas estratégicas. Los grandes sectores que ya estaban escritos (Bergheim, Eirae y enclaves piratas) no se han sobrescrito por formularios incompletos.

## Localidades sin pin

Estos nombres del documento se incorporan como fichas **solo de Biblioteca**, sin coordenadas cartográficas inventadas:

- Santuario Erendil (ámbito Amarant / Avari).
- Lagoluna (ámbito Vah’Amay).
- Cumbres de Gath (Norte), Vah’Irak.
- Cumbres de Gath (Sur), Vah’Amay.

Las entradas indican expresamente que no están georreferenciadas. Cuando el autor confirme sus posiciones en el mapa de referencia, se podrán crear o vincular puntos sin alterar las rutas existentes.

## Estructura técnica

- `data/atlas/localidades/*.json`: 116 descripciones, poblaciones/biomas cuando faltaban, origen documental y lore.
- `data/atlas/fichas-civicas.json`: gobiernos, demografía, recursos, defensas, amenazas, indicadores, PNJ, instituciones, leyes, costumbres y distritos; incluye las crónicas diferenciadas.
- `data/atlas/regiones.json` y `data/atlas/reinos.json`: descripciones geográficas y contextos regionales.
- `js/supermapa-core.js`: nueva pestaña «Crónicas documentadas» cuando hay material y aviso para ampliaciones editoriales.
- `biblioteca/data/indice.json`, `biblioteca/data/catalogos/atlas-navegable.json`: entradas y metadatos de lugares.
- `biblioteca/js/contenido.js`: archivo de consulta recompilado; se usa en el Foroactivo junto a `biblioteca/loader-foroactivo.js`.
- `biblioteca/data/catalogos/concordancias.json`: referencias de navegación recalculadas.
- `data/atlas/manifest.json`: versión de datos nueva; el cargador del mapa invalida la caché por revisión.
- `biblioteca/loader-foroactivo.js`, `biblioteca/index.html`, `js/aeternalis-maestro.js`: versiones de caché actualizadas.

La integración **no requiere modificar el código de Kraken**.

## Verificaciones y límites

Se deben comprobar antes de concluir el despliegue:
1. Sintaxis de JSON/JS, integridad de enlaces entre tomos, demografías y esquema de campos.
2. Igualdad de ID, coordenadas de los 116 lugares y polígonos respecto de `main` previo.
3. Existencia de imágenes reutilizadas y ausencia de enlaces externos rotos.
4. Estado de GitHub Pages y funcionamiento en el Atlas de Foroactivo.
5. Disposición de pestañas en ciudades grandes y uso correcto del etiquetado de las inferencias.

Las pruebas automatizadas pueden verificar datos y código, pero **no sustituyen una prueba visual del foro**. No se atribuye a la Biblioteca capacidad de editar el foro ni se crean rutas automáticamente.
