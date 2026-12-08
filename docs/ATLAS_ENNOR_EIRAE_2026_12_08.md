# Aeternalis — Ennor y Eirae · Integración de ciudades (8 de diciembre de 2026)

## Alcance
Actualización del **Atlas del foro Aeternalis** con el documento «República Democrática de Ennor (1).docx». No pertenece al videojuego Kraken.

El mapa conserva íntegros los identificadores, posiciones, polígonos y conexiones de las localidades. Se redistribuyó la información de Eirae entre sus pestañas cívicas y se desarrollaron las otras tres localidades cartografiadas de Ennor.

## Canon documentado
- **Confederación de las Tres Hojas:** República Democrática de Ennor, Estratocracia de Elenya y Unión Vah de los Pueblos Sin’Hair; flota conjunta Compañía Obsidiana y fuerza terrestre Orden de Veridia.
- **República de Ennor:** dos Altos Consejeros (elecciones cada 5 años), Consejo de los Diez (cada 10), veto unánime, Guardia Esmeralda, Mando Noroeste y leyes de libertad inherente, servidumbre por deuda y libre culto.
- **Eirae:** capital republicana, Cabildo de los Cinco Distritos, Puerto de la Media Luna, cinco distritos documentados (Mar, Plata, Piedra, Acero y Madera), once instituciones descritas, tres festividades, tres curiosidades políticas/culturales, trece personajes documentados, demografía porcentual, religión, idiomas, recursos, defensas y amenazas.

Las pestañas originales del Atlas se conservan. Se agregan **Instituciones** y **Leyes y ordenanzas** cuando los datos existen. La pestaña **PNJ importantes** utiliza emblemas institucionales expresamente rotulados como representaciones, no como retratos de los individuos.

## Desarrollo editorial autorizado por el usuario
A petición del autor, se completaron campos faltantes conforme al marco narrativo:
- **Población de Eirae:** se conserva de la base anterior de Atlas la estimación de 1.200.000 residentes y unos 18.000 transeúntes temporales. El documento aportado deja los valores en blanco.
- **Otras localidades:** Comarca Esmeralda (≈180.000 habitantes), Molino Blanco (≈3.600) y Dulcesidra (≈4.800) reciben ficha territorial, descripción, economía, instituciones, ordenanzas de alcance republicano, gobernantes locales, costumbres, demografía estimativa e indicadores narrativos.
- **Consejero municipal de Eirae:** «Orven Caelbrin» es un personaje creado editorialmente para ocupar un cargo sin nombre explícito en la fuente.
- **Otros personajes añadidos:** Taren Hojaviva (Comarca Esmeralda), Rilan Hojamar (Molino Blanco), Dalia Pielmiel (Dulcesidra). Todos están etiquetados como desarrollo editorial.
- **Índices cívicos e imágenes:** porcentajes editoriales de entorno y emblemas o ilustraciones conceptuales existentes en el repositorio; no son estadísticas oficiales del juego ni retratos canónicos.

Estas incorporaciones están marcadas con \`editorialStatus\`, \`sourceType: "inferido"\`, \`conceptualImage\` o notas de procedencia, según corresponda.

## Archivos sincronizados
- \`data/atlas/localidades/ennor.json\`: Eirae, Comarca Esmeralda, Molino Blanco y Dulcesidra.
- \`data/atlas/fichas-civicas.json\`: gobierno, demografía, instituciones, leyes, equipamiento institucional, PNJ, costumbres, entorno estratégico, indicadores y distritos.
- \`data/atlas/regiones.json\`, \`data/atlas/reinos.json\`, \`data/atlas/catalogo.json\`, \`data/atlas/manifest.json\`: gobierno y denominaciones, marco político y registro de revisión.
- \`js/supermapa-core.js\`: renderizado de instituciones y ordenanzas, afiliación republicana y advertencias de contenido editorial.
- \`css/supermapa-core.css\`: estilos acotados para procedencia y normas.
- \`biblioteca/data/catalogos/atlas-navegable.json\`, \`biblioteca/data/indice.json\`, \`biblioteca/data/expedientes/norin.json\`: acceso coherente desde la Biblioteca y el Códice nórin.
- \`docs/fuentes/ENNOR_EIRAE_TEXTO_FUENTE_2026_12_08.md\`: transcripción legible del texto aportado, sin insertar las ampliaciones editoriales.

## Reglas de integridad
1. No cambiar ID de localidad (\`place-059\`, \`place-060\`, \`place-097\`, \`place-306\`) ni \`regionId: "ennor"\`.
2. No modificar coordenadas (\`x/y\`), caminos \`data/atlas/caminos.json\`, conectividad naval ni contornos.
3. No presentar cifras estimadas ni ilustraciones genéricas como canon publicado.
4. La ciudad Eirae usa cuatro párrafos de descripción general en su pestaña principal; los cinco distritos, las instituciones y las leyes se publican íntegros en sus propias pestañas.
5. La sincronización de la Biblioteca se basa en enlaces y resúmenes. El Atlas es la fuente funcional de las fichas extensas.

## Verificaciones
- Los archivos JSON modificados se parsean correctamente.
- El código JavaScript modificado supera análisis sintáctico.
- La hoja CSS conserva llaves equilibradas.
- Las cuatro fichas incluyen gobierno, demografía, entorno estratégico, personajes, indicadores, costumbres e instituciones.
- La distribución demográfica de cada ficha suma 100 %, con porcentajes inferidos identificados.
- Eirae conserva cinco distritos, once instituciones originales, trece personajes documentados y cuatro leyes/ordenanzas. Se suma un consejero municipal ficticio marcado.
- Los recursos gráficos referenciados existen en el árbol de GitHub.
- La validación visual final de la ventana en Foroactivo queda pendiente de comprobar tras la publicación en GitHub Pages.

## Entrada al mapa
El **Supermapa** del foro consume la información del repositorio mediante su cargador GitHub habitual. Abrir cualquiera de los cuatro puntos de Ennor muestra las pestañas cívicas actualizadas. Para desplegarlo en Foroactivo debe mantenerse activo el cargador del Atlas que ya se utiliza en el foro.

**La publicación en GitHub no equivale a editar directamente las plantillas administrativas de Foroactivo.**
