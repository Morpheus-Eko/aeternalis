# Bestiario pictórico v48 — Elenya y Kargast

Se incorporan 27 pinturas individuales: las cuatro láminas pendientes de Elenya · Amarant y las 23 pendientes de Kargast · Enanos. Las 31 fichas de Elenya y las 29 de Kargast enlazan ahora WebP pictóricos.

## Arte y correspondencia

Las obras se generaron individualmente con `image_gen.imagegen` a partir de las fichas completas y se revisaron visualmente. Elenya conserva la acuarela tropical de Avari y Surkei; Kargast emplea grafito, sanguina, cobre y acuarela mineral. La marmota recibió una corrección de encuadre mediante la misma herramienta para conservar la cola completa.

Las nuevas imágenes se exportaron a WebP de 768 × 1152, calidad 86. Solo cambia el campo `image` de las 27 fichas: sus nombres, IDs, numeración, textos, notas del explorador y hábitats se conservan. Los 21 tomos siguen conteniendo 277 criaturas; las cuatro del suplemento quedan aparte.

## Incorporaciones

- **Tucán de la Hoja Lunar** (`amarant-18`).
- **Colibrí Lanza de Alandra** (`amarant-19`).
- **Ajolote del Pozo Sombrío** (`amarant-27`).
- **Bagre de Raíz de Hierro** (`amarant-28`).
- **Cabra Escarpada de Neithem** (`enanos-01`).
- **Craneopiedra de Rinnos** (`enanos-02`).
- **Mula de Pedregal** (`enanos-03`).
- **Marmota de Vorhel** (`enanos-04`).
- **Armiño de Dhalgrim** (`enanos-05`).
- **Zorro del Carbón** (`enanos-06`).
- **Salamandra de Piedra Seca** (`enanos-07`).
- **Escarabajo de la Veta de Cobre** (`enanos-08`).
- **Araña del Filón** (`enanos-09`).
- **Serpiente de Basalto** (`enanos-10`).
- **Glotón de la Sierra Gris** (`enanos-11`).
- **Rata de la Mina Vieja** (`enanos-12`).
- **Carnero de Dürnag** (`enanos-13`).
- **Escarabajo Martillo de Rhoslekk** (`enanos-14`).
- **Buitre del Valle de Reddas** (`enanos-15`).
- **Vencejo de Las Rocas** (`enanos-16`).
- **Murciélago de las Galerías de Dürnag** (`enanos-17`).
- **Cuervo de Rhoslekk** (`enanos-18`).
- **Trucha del Valle de Reddas** (`enanos-19`).
- **Pez Ciego de Dürnag** (`enanos-20`).
- **Cangrejo del Manantial Vorhel** (`enanos-21`).
- **Anguila de la Veta Azul** (`enanos-22`).
- **Tritón del Lago de Piedra** (`enanos-23`).

## Catálogo y galería

El catálogo de Biblioteca se sincroniza con los tomos canónicos: pasa de 244 a 277 registros. Son 33 criaturas que ya existían en los libros y faltaban en el catálogo. Se conserva la numeración actual de todas las fichas y se recuperan los tres campos de territorio Yūgen antes vacíos.

La galería `bestiario-galeria.html` permite buscar por nombre o lugar, filtrar por región y hábitat, cargar 24 fichas por tramo y leer la historia natural completa en una ventana de detalle. Conserva los filtros en la URL y admite navegación por teclado. Lee directamente el manifiesto y los tomos.

El cargador del códice y la galería aplican un límite de 15 segundos por petición y reintentan como máximo dos veces las peticiones afectadas por errores transitorios de red, HTTP 408 o 5xx; los errores 4xx restantes y los JSON inválidos se muestran sin reintentos. La navegación dentro de una ficha mueve el foco al título de la nueva criatura.

## Estado de las ilustraciones activas

| Región | WebP | SVG pendientes | Imgur |
| --- | ---: | ---: | ---: |
| Bergheim | 13 | 0 | 34 |
| Amatsura · Yūgen | 11 | 0 | 17 |
| Ennor · Nórin | 27 | 0 | 0 |
| Isilme · Altos Elfos | 3 | 38 | 0 |
| Elenya · Amarant | 31 | 0 | 0 |
| Ávalon · Humanos | 1 | 73 | 0 |
| Kargast · Enanos | 29 | 0 | 0 |
| **Total** | **115** | **111** | **51** |

Permanecen pendientes de sustitución 38 láminas SVG en Isilme y 73 en Ávalon. Los SVG históricos y los ornamentos se conservan; esta tabla contabiliza únicamente imágenes activas de criaturas.

## Verificación reproducible

- `node tests/bestiario-v3.test.mjs`: 277 criaturas, 21 tomos, IDs únicos, numeración, hábitats y rutas locales.
- `node scripts/sincronizar_catalogo_bestiario.mjs --check`: correspondencia exacta del catálogo con los tomos.
- Decodificación de los 27 WebP, comprobación de dimensiones, hashes únicos y revisión visual.
- Comparación antes/después de las fichas: solo se modifica `image`.

Prompts exactos en `prompts-pictoricos-v48.json`; rutas, hashes, cambios y pendientes en `auditoria-ilustraciones-v48.json`.
