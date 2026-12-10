# Aeternalis — Atlas y biblioteca del foro

Repositorio público de contenido y código del mundo de rol **Aeternalis**.

**Foroactivo:** https://aeternalis.foroactivo.com/  
**CSS auxiliar del Supermapa (h5, no vista del mapa):** https://aeternalis.foroactivo.com/h5-supermapa2-0  
**Sitio de datos (cuando se active GitHub Pages):** https://morpheus-eko.github.io/aeternalis/

## Cuadernos del explorador · criaturas, herbario, objetos y paisajes

Colección de **183 originales** procedentes de **188 entregas**, desarrollada en fichas con descripción visual, ambientación de Aeternalis, contexto y usos narrativos. Reúne **93 entradas de fauna, 51 de flora, 35 de objetos y 4 de lugares**, con **31.876 palabras** de contenido. Las cinco entregas duplicadas comparten su original; se conservan **dos variantes relacionadas** y **25 vistas de detalle mediante CSS**.

El lector permite buscar por nombre, motivo o color, filtrar por familia, compartir enlaces directos y copiar fichas en HTML o BBCode. Los objetos también ofrecen datos para el adaptador del Registro de Armas. El maestro incorpora accesos desde Bestiario, Medicina, Registro de Armas y Biblioteca, y carga los estilos de las fichas copiadas cuando aparecen en una publicación.

- [Abrir los Cuadernos del explorador](https://morpheus-eko.github.io/aeternalis/cuadernos-explorador.html)
- [Guía de integración y comprobación](docs/CUADERNOS_EXPLORADOR_V53.md)
- [Originales y procedencia](assets/explorador/README.md)
- [Catálogo de fichas](data/explorador/catalogo.json)

## Archivo heráldico · emblemas, escudos y estandartes

Colección de **128 originales** procedentes de 131 imágenes aportadas, con **93 vistas individuales** de nueve láminas. Catálogo visual con búsqueda por motivo y color, enlaces permanentes y botones para copiar URL, HTML y BBCode. Los originales conservan sus bytes y resolución; las coincidencias exactas comparten una ficha y las cuatro variantes visuales permanecen relacionadas.

- [Explorar el archivo heráldico](https://morpheus-eko.github.io/aeternalis/assets/heraldica/)
- [Contenido y reutilización](assets/heraldica/README.md)
- [Catálogo estructurado](assets/heraldica/catalogo.json)

## Tablillas especiales de rol · Pergamino sellado y Folio de las sombras

Dos composiciones adicionales para correspondencia e intrigas, con el namespace exclusivo `.aet-special` y CSS cargado bajo demanda. No sustituyen las colecciones anteriores.

- [Vista comparativa y botones para copiar HTML](https://morpheus-eko.github.io/aeternalis/tablillas-rol-especiales-preview.html)
- [Manual de uso e integración](docs/TABLILLAS_ROL_ESPECIALES.md)

## Nueva colección: tablillas narrativas especializadas para rol

Tres nuevos modelos completamente aislados del resto de tablillas de Foroactivo: **Crónica ilustrada**, **Folio heráldico** y **Relato de personaje**. Fondos de fantasía oscura translúcidos, cabeceras ilustradas, emblemas, retratos y composiciones de alto contraste. Ocho variantes por facción, música opcional mediante ID corto de YouTube.

- [Ver la galería de los tres modelos](https://morpheus-eko.github.io/aeternalis/tablillas-rol-narrativas-preview.html)
- [HTML · Crónica ilustrada](foroactivo/TABLILLA_ROL_CRONICA_ILUSTRADA.html)
- [HTML · Folio heráldico](foroactivo/TABLILLA_ROL_FOLIO_HERALDICO.html)
- [HTML · Relato de personaje](foroactivo/TABLILLA_ROL_RELATO_PERSONAJE.html)
- [Instrucciones y variantes por facción](docs/TABLILLAS_ROL_NARRATIVAS.md)

Estos modelos usan exclusivamente las clases `aet-rp` y archivos CSS/JS propios. **No cambian los estilos ni los archivos de las tablillas normales.**

## Tablillas de rol · Folios por facción

Modelos de rol **nuevos y aislados**: folios blancos semitransparentes con motivos de cada cultura. Runas para Bergheim, sakura para Yūgen, raíces para Sin’hair y variantes élficas, enanas, Nórin, Amarant y humanas. El cuero se conserva solo como veladura opcional muy tenue. **No se modifica el aspecto de las antiguas tablillas** `.trolus` y `.tama`.

- [Vista previa comparativa](https://morpheus-eko.github.io/aeternalis/tablillas-rol-preview.html)
- [HTML · Bergheim](foroactivo/TABLILLA_BERGHEIM_PEGAR.html)
- [HTML · Yūgen](foroactivo/TABLILLA_YUGEN_PEGAR.html)
- [HTML · Sin’hair](foroactivo/TABLILLA_SINHAIR_PEGAR.html)
- [HTML · Cuero atenuado](foroactivo/TABLILLA_SAGA_PEGAR.html)
- [Manual y otras facciones](docs/TABLILLAS_ROL.md)

Música opcional mediante `data-yt="ID_DEL_VIDEO"`: botón lateral Play/Pausa integrado desde GitHub, sin alterar otros mensajes. YouTube puede restringir la reproducción de vídeos ocultos.

## Atlas general: ciudades y conflictos · 122 páginas

Edición territorial unificada del **foro Aeternalis** basada en el «Esquema Personalizacion Ciudades y Conflicto»: 116 localidades, 92 fichas cívicas nuevas, 22 regiones, gobiernos, instituciones, leyes, PNJ, historias y costumbres. La versión integra crónicas, instituciones, costumbres y personajes como contenido propio de Aeternalis. Se preservan geometría y rutas existentes.

- [Criterios, cobertura y procedencia](docs/ATLAS_ESQUEMA_CIUDADES_2026_12_08.md)
- [Contextos documentales por localidad](data/atlas/fuentes/esquema-ciudades-contextos-2026-12-08.json)
- [Supermapa interactivo](https://morpheus-eko.github.io/aeternalis/supermapa-rutas-preview.html)
- [Biblioteca](https://morpheus-eko.github.io/aeternalis/biblioteca/)

## Atlas de Ennor y Eirae · revisión territorial de diciembre de 2026

Eirae y las otras tres localidades nórin se incorporan al **Supermapa** con fichas actualizadas, gobierno de la República Democrática de Ennor, Confederación de las Tres Hojas, cinco distritos de Eirae, instituciones, leyes, PNJ y costumbres. Las fichas de Ennor y sus zonas rurales presentan sus instituciones, personajes y costumbres como parte de la ambientación vigente; la cartografía original se conserva.

- [Documentación y criterio de integración](docs/ATLAS_ENNOR_EIRAE_2026_12_08.md)
- [Fuente narrativa conservada](docs/fuentes/ENNOR_EIRAE_TEXTO_FUENTE_2026_12_08.md)
- [Abrir el mapa de Aeternalis](https://morpheus-eko.github.io/aeternalis/supermapa-rutas-preview.html)

## Registro de Armas y Dignidades · folio heráldico
Nuevo módulo RPG de identidad, atributos y equipamiento, con **cuatro páginas ceremoniales** en un libro de cancillería. Reutiliza las imágenes del Códice, la Brújula Arcana y el Grimorio; **no introduce vida, defensa ni mecánicas nuevas**.

- [Vista previa del folio](https://morpheus-eko.github.io/aeternalis/folio-registro-preview.html) — personaje y datos **ficticios**, marcados como demostración.
- [Guía de instalación y adaptador para Foroactivo](docs/FOLIO_REGISTRO_FOROACTIVO.md).
- [Contenedor para tema o página](foroactivo/HTML_FOLIO_REGISTRO_PEGAR.html) y [botón para perfil](foroactivo/BOTON_FOLIO_PERFIL.html).
- [Visor JS](js/folio/registro.js) y [estilo artístico](css/folio-registro.css).

**Integración v1.1:** si el maestro ya está instalado en Foroactivo, los perfiles públicos `/u123` o `profile?mode=viewprofile&u=123` reciben el botón heráldico automáticamente, sin modificar plantillas. El adaptador lee atributos visibles del DOM, deja los ausentes en blanco y **nunca escribe fichas**. La integración visual depende de la plantilla real del foro; [diagnóstico e instrucciones](docs/FOLIO_REGISTRO_FOROACTIVO.md).

## El Medallero · Salón de las Distinciones
Catálogo interactivo con las **90 distinciones** originales del Excel, ocho capítulos editoriales, búsqueda, premios y requisitos.

- [Abrir el Medallero](https://morpheus-eko.github.io/aeternalis/medallero-preview.html)
- [HTML mínimo para Foroactivo](foroactivo/HTML_MEDALLERO_PEGAR.txt)
- [Guía de instalación](docs/MEDALLERO_FOROACTIVO.md)
- [Datos](data/medallero.json)

## Normativa de Aeternalis · códice decorado
La normativa se sirve mediante el **cargador maestro** y recupera bustos, emblemas y sellos desde la biblioteca Codex.

- [Vista previa](https://morpheus-eko.github.io/aeternalis/normativa-preview.html)
- [HTML mínimo para Foroactivo](foroactivo/HTML_NORMATIVA_PEGAR.txt)
- [Guía](docs/NORMATIVA_GITHUB_FOROACTIVO.md)

## Primeros Pasos · La senda del aventurero
Manual interactivo de cinco etapas para nuevos usuarios, con orientación a quince recursos, accesos rápidos y enlaces de destino configurables (inactivos por defecto).
- [Vista previa](https://morpheus-eko.github.io/aeternalis/primeros-pasos-preview.html)
- [Contenedor mínimo de Foroactivo](foroactivo/HTML_PRIMEROS_PASOS_PEGAR.txt)
- [Manual de instalación y enlaces](docs/PRIMEROS_PASOS_FOROACTIVO.md)

## Tomo de Medicina · v2.0

El nuevo **Tomo de Medicina — Códice de la Salud** reúne 88 folios ilustrados: anatomía de ocho razas, dieciséis entradas botánicas de estudio, observaciones y mecánicas de las tres pestilencias del reglamento, dos tablas comparativas, calculadoras y un capítulo de cuidados. El antiguo módulo de Pestilencias se conserva para compatibilidad con publicaciones anteriores.

- [Abrir el Tomo de Medicina](https://morpheus-eko.github.io/aeternalis/codice-salud/)
- [Documentación, fuentes y guía de instalación](codice-salud/README.md)
- [HTML mínimo para Foroactivo](foroactivo/HTML_CODICE_SALUD_PEGAR.txt)
- [Manifiesto de atlas anatómico](assets/medicina/atlas-v01/05_catalogo/manifest_publico.json) y [manifiesto de herbario](assets/medicina/herbario-v01/04_catalogo/manifest_publico.json)
- [Atlas anatómico separado: 329 recortes, 329 transparencias y 21 láminas](assets/medicina/atlas-recortes-v01/README.md) · [catálogo visual](assets/medicina/atlas-recortes-v01/catalogo_visual.html)

**Integridad editorial:** los grabados botánicos y algunas láminas raciales son estudios preliminares, no nuevas reglas. La fuente reglamentaria de las pestilencias permanece sin modificaciones.

## Puertos de Isla Zafiro · Marina y Guardiavieja

**Marina** tiene una conexión directa de 2 hexágonos con **Puerto de la Luna**. **Guardiavieja** enlaza con el corredor cian del Estrecho Almíbar. Ambos puertos están integrados en el resto de rutas de la Carta Náutica y conservan sus ubicaciones. [Detalles y pruebas](docs/PUERTOS_MARINA_GUARDIAVIEJA_2026_12_08.md).

## Carta Náutica integrada al Supermapa · v2.0

La Carta Náutica funciona como **capa de Leaflet en el Supermapa**, no como parte del Astillero. Incluye **5.965 hexágonos de agua**, **14 corredores precalculados**, **6 polígonos de mares** y planificación dinámica de viajes entre **14 puertos**.

- [Vista previa del Supermapa con Carta Náutica](https://morpheus-eko.github.io/aeternalis/supermapa-naval-preview.html?naval=1)
- [Documentación, geografía y guía de instalación](docs/CARTA_NAUTICA_SUPERMAPA_V2.md)
- [Instalador JS para Foroactivo](foroactivo/JS_INSTALAR_CARTA_SUPERMAPA.js)

**Astillero:** [vista independiente](https://morpheus-eko.github.io/aeternalis/astillero-preview.html), sin la Carta Náutica.

## Caminos originales y editor de hexágonos

El [trazador histórico de caminos](https://morpheus-eko.github.io/aeternalis/supermapa-caminos-preview.html?cartografo=1&caminos=1) analiza los puntos de tinta impresos en el mapa 3.21 y permite corregir cada recorrido sobre una retícula de 8.801 hexágonos de tierra. La auditoría preliminar abarca **134 conexiones terrestres**: 66 coincidencias altas, 26 medias, 34 bajas y 8 sin continuidad detectada. **Ninguna propuesta se confirma automáticamente**. La auditoría de 134 conexiones fue la primera etapa; la segunda incorporó geometría a 21 conexiones preexistentes y agregó dos nuevos enlaces.

- [Vista previa: Atlas + Carta Náutica + Caminos](https://morpheus-eko.github.io/aeternalis/supermapa-caminos-preview.html?cartografo=1&caminos=1)
- [Metodología, prioridades y manual de instalación](docs/AUDITORIA_Y_TRAZADOR_CAMINOS_3_21.md)
- [Cargador selectivo para Foroactivo](foroactivo/JS_INSTALAR_TRAZADOR_CAMINOS.js)
- [Evidencia hexagonal](data/atlas/caminos-evidencia.json) y [revisión de 134 rutas](data/atlas/caminos-auditoria.json)

**Dibujo manual:** [Abrir editor de caminos para el autor](https://morpheus-eko.github.io/aeternalis/supermapa-caminos-preview.html?cartografo=1&dibujar=1). Permite crear caminos entre ciudades, marcar las curvas hexágono por hexágono, deshacer trazos y exportar un JSON con rutas terminadas o incompletas para posterior integración. Instala usando [el cargador v1.3 del trazador](foroactivo/JS_INSTALAR_TRAZADOR_CAMINOS.js).

## Caminos de Verdanteyl y zonas élficas · actualización de noviembre de 2026

Se mapearon tres pigmentos que faltaban: **blanco**, **verde oscuro** y **negro**. Se añadieron vértices hexagonales a **23 trazados propuestos** (9 blancos, 5 verde oscuro, 9 negros), incluidos **dos enlaces nuevos**. Hay **167 conexiones** en total; las rutas no modificadas mantienen sus datos. No se necesita usar el editor manual para visualizar estos nuevos recorridos.

- [Supermapa con caminos corregidos](https://morpheus-eko.github.io/aeternalis/supermapa-rutas-preview.html)
- [Metodología y conexiones incorporadas](docs/VERDANTEYL_RUTAS_PUNTEADAS_2026_11_27.md)
- [Evidencia de pigmentos](data/atlas/caminos-pigmentos-verdanteyl-elfos.json) y [trazados candidatos](data/atlas/caminos-rutas-sur-candidatas.json)

## Corrección del litoral élfico y Verdanteyl · 27 de noviembre de 2026

Se reconstruyeron **20 tramos** sobre los puntos impresos, incluso donde las letras del mapa ocultan parte del camino: **Comarca Esmeralda → Molino Blanco → Dulcesidra → Eirae → Guardia Zytheria → Fohn’Veridan** y las costas de **Fallenor, Galanor e Ithar’iamil**. En esa fase se agregaron cinco enlaces y se retiraron dos atajos redundantes, alcanzando temporalmente 170 conexiones; la revisión posterior depuró ocho trazados sin continuidad y dejó **162 registros**. El nombre de `place-309` se corrigió de *Silvanys* a **Sylvanis** según el raster.

- [Supermapa con los caminos de costa](https://morpheus-eko.github.io/aeternalis/supermapa-rutas-preview.html)
- [Auditoría de caminos costeros y criterio de interpolación bajo nombres](docs/REVISION_LITORAL_GALANOR_ITHARIAMIL_2026_11_27.md)
- [Secuencias de hexágonos y anclajes](data/atlas/caminos-trazados-costeros-2026-11-27.json)

## Supermapa completo: solo rutas trazadas · 27 de noviembre de 2026

El mapa general muestra **131 caminos terrestres hexagonales**, incluidas **97 reconstrucciones** de los antiguos enlaces rectos. Se retiraron 8 propuestas sin continuidad terrestre documentada y se conservaron para revisión separada. Las 31 conexiones marítimas históricas ya no se dibujan como rectas sobre el Atlas: su representación corresponde a la Carta Náutica.

**103 de las 118 localidades** tienen conexión terrestre trazada; las 15 restantes no se enlazan artificialmente cuando no hay camino cartográfico (incluyen puertos, islas y enclaves apartados).

- [Abrir Supermapa completo con caminos trazados](https://morpheus-eko.github.io/aeternalis/supermapa-rutas-preview.html)
- [Auditoría del reemplazo de líneas rectas y lista de localidades sin caminos](docs/SUPERMAPA_CAMINOS_SIN_RECTAS_2026-11-27.md)
- [Archivo de conexiones sin trazado terrestre](data/atlas/caminos-sin-trazado.json)

## Estado
Migración inicial desde el Supermapa Leaflet **v1.7**. Se conservan los textos narrativos y los datos cartográficos existentes. Tras integrar los recorridos hexagonales, el Atlas conserva **162 conexiones** (131 terrestres trazadas y 31 registros marítimos históricos) y deja de dibujar las antiguas rectas.

## Carpetas
- `data/atlas/localidades/`: fichas completas de ciudades, pueblos y lugares singulares, agrupadas por territorio para edición colaborativa.
- `data/atlas/regiones.json`: polígonos y datos territoriales.
- `data/atlas/caminos.json`: red inicial de caminos y rutas propuestas.
- `data/atlas/fichas-civicas.json`: indicadores y distritos documentados.
- `data/atlas/reinos.json`: nombres de reinos y contexto narrativo territorial.
- `js/supermapa-core.js`: motor Leaflet que carga los datos externos.
- `js/supermapa-loader.js`: descarga los JSON, valida el esquema e inicia el motor.
- `js/supermapa-autonomo-v1.7.js`: respaldo del motor antiguo, independiente de GitHub.
- `css/`: copia de los estilos, sin reemplazar por ahora los de la página auxiliar h5.
- `foroactivo/`: cargador mínimo y HTML del foro.
- `docs/`: instrucciones de publicación y colaboración.

## Seguridad de la migración
**No reemplazar todavía** el JS del foro hasta comprobar que GitHub Pages sirve los JSON correctamente. La versión que funciona actualmente en Foroactivo se conserva intacta.

Para publicar datos externos: **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root)**. Las actualizaciones se muestran tras la publicación de Pages y una recarga; no necesariamente en tiempo real.

## Colaboración
Trabajad en ramas separadas y proponed cambios mediante *pull requests*. No editar a la vez `main` sin coordinación. Los cambios aprobados en `main` se publican en Pages. Los archivos públicos pueden ser leídos por cualquier persona: no almacenar contenido secreto del rol, credenciales ni datos personales.

**Integridad editorial:** conservar párrafos y acentos literales; cambiar solo el contenido expresamente revisado. Los identificadores `id` y las coordenadas se consideran referencias técnicas, no títulos a sustituir.
