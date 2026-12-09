# Aeternalis · Auditoría editorial de ilustraciones (v41)
**Fecha:** 9 de diciembre de 2026  
**Repositorio:** `Morpheus-Eko/aeternalis` · rama `main`  
**Registros canónicos:** 277 criaturas, 21 tomos, 7 regiones.

## Estado comprobado después de las publicaciones v40–v41

| Región | Total de fichas | WebP pictóricos | SVG esquemáticos pendientes | Imgur anteriores |
| --- | ---: | ---: | ---: | ---: |
| Bergheim | 47 | 3 | 5 | 39 |
| Amatsura · Yūgen | 28 | 5 | 5 | 18 |
| Ennor · Nórin | 27 | 5 | 22 | 0 |
| Isilme · Altos Elfos | 41 | 2 | 39 | 0 |
| Elenya · Amarant | 31 | 0 | 31 | 0 |
| Ávalon · Humanos | 74 | 0 | 74 | 0 |
| Kargast · Enanos | 29 | 0 | 29 | 0 |
| **Total** | **277** | **15** | **205** | **57** |

Las **siete portadas** se publicaron adicionalmente como `assets/bestiario/{región}/portada-ilustrada.webp` y están vinculadas al manifiesto. Los 15 WebP pictóricos de criaturas sustituyen ilustraciones anteriores por la propiedad `creature.image`. Las ilustraciones antiguas no han sido borradas para evitar fallos de dependencias históricas.

**Comprobaciones realizadas:** siete archivos de portada y quince archivos de criatura presentes y con tamaño válido en los directorios de GitHub; referencias JSON actualizadas; manifiesto con total constante de 277 y revisión `2026-12-09-imagenes-pictoricas-v41`. No se ha podido verificar visualmente la propagación de GitHub Pages ni la carga definitiva dentro de Foroactivo.

## Regla editorial obligatoria

- No introducir nuevas siluetas geométricas, formas poligonales genéricas ni SVG de relleno como ilustración de una criatura.
- Cada especie debe tener **una imagen propia**; no reutilizar una pintura de otra especie ni recortar animales diminutos de montajes regionales para fingir un arte individual.
- Usar pinturas naturalistas coherentes con anatomía, escala, hábitat, bioma y cultura de la ficha.
- Exportar a WebP optimizado y publicar bajo `assets/bestiario/{region}/criaturas/{slug}.webp`. Actualizar únicamente el campo `image` del registro canónico cuando el blob exista realmente.
- Mantener la identidad regional: Bergheim nórdico y frío; Amatsura tinta japonesa y washi; Ennor herbarios pastoriles, huertos y campiña; Isilme bosque antiguo y luz élfica; Elenya selva húmeda exuberante; Ávalon códice naturalista medieval con diversidad geográfica; Kargast litografía mineral, cavernas y roca.
- Preservar la ficha naturalista, numeración, índice, contador de región y total global.
- El archivo `scripts/bestiario/arte-naturalista-regional-v35.js` contiene **solo prototipos de SVG** y queda formalmente deprecado para producir nuevas imágenes finales.

## Siguiente prioridad de sustitución

1. Sustituir los cinco SVG residuales de Amatsura (cuatro de la ampliación reciente y la garza SVG ya existente). Estas fichas cuentan con nombres y rutas verificables en `data/bestiario/yugen/tomo-{1,2,3}.json`.
2. Sustituir cinco SVG residuales de Bergheim (aves del tomo II), preservando las ilustraciones de Imgur que ya son pictóricas.
3. Terminar los 22 SVG de Ennor y 31 de Elenya, con imágenes individuales.
4. Continuar con 39 de Isilme, 29 de Kargast y 74 de Ávalon, priorizando variedad anatómica, fauna no depredadora y especies marinas.
5. Ejecutar control visual en sitio: recorte en libro abierto, contraste en cada fondo, formatos móviles y errores 404.

**Commits:** portadas `0dd8a78d579a58b20a0730131426e4a2b193717a`; criaturas `c3b374fb79a8f9c51e9b028c9289379ceebb3144`.
