# Bestiario pictórico v49 — Isilme

Se sustituyen las 38 láminas SVG que permanecían activas en Isilme por pinturas individuales. Las 41 criaturas de los Altos Elfos cuentan ahora con una ilustración pictórica en su ficha, tanto en los tres tomos como en la galería.

## Dirección artística

Las nuevas láminas combinan tinta fina, acuarela y gouache sobre papel marfil con plata, azul lunar y nácar. La paleta ambiental conserva los colores naturales de cada especie: ciervo ocre, gamo rojizo moteado, martín pescador azul verdoso y cangrejo verde cobrizo. Las escenas distinguen bosque antiguo, jardines, praderas, riscos, riberas, lagunas y estuarios.

Cada pintura se generó individualmente con `image_gen.imagegen` a partir de su ficha y recibió revisión visual. Los archivos activos se exportaron a WebP de 768 × 1152 píxeles. Las tres pinturas de Isilme ya incorporadas se conservan.

## Correspondencia con las fichas

Solo cambia el campo `image` de estas 38 criaturas. Se conservan nombres, IDs, numeración, hábitats, descripción, historia natural y notas del explorador. El bestiario mantiene 277 criaturas en 21 tomos; las cuatro del suplemento continúan aparte. El catálogo de Biblioteca y la galería siguen usando las mismas criaturas canónicas.

## Láminas incorporadas

### Tomo I — Fauna terrestre

- **Ciervo de la Corteza Plateada** (`elfos-01`).
- **Gamo de las Praderas de Galanor** (`elfos-02`).
- **Corza del Alba de Rhori’len** (`elfos-03`).
- **Marta de Eledhyn** (`elfos-04`).
- **Zorro de Fallenor** (`elfos-05`).
- **Carnero de Thalindor** (`elfos-06`).
- **Lince del Arco Blanco** (`elfos-07`).
- **Jabalí de los Hayales** (`elfos-08`).
- **Armiño del Paso Nevado** (`elfos-09`).
- **Tortuga de las Terrazas** (`elfos-10`).
- **Lobo de los Sauces** (`elfos-11`).
- **Escarabajo de Nácar de Isilme** (`elfos-12`).
- **Liebre del Espejo** (`elfos-13`).
- **Gato de los Sauces de Sylvanis** (`elfos-14`).
- **Sarrio de los Farallones de Fallenor** (`elfos-26`).
- **Buey Almizclero de los Pasos Altos** (`elfos-28`).
- **Tejón de los Sauces Claros** (`elfos-29`).
- **Ardilla de la Corteza Azul** (`elfos-30`).
- **Gato Montés de Galathir** (`elfos-31`).
- **Escarabajo del Roble de la Voz** (`elfos-32`).

### Tomo II — Fauna aérea

- **Águila de Galanor** (`elfos-15`).
- **Halcón de los Balcones de Rhori’len** (`elfos-16`).
- **Lechuza de las Vidrieras** (`elfos-17`).
- **Abeja Dorada de Aurelith** (`elfos-18`).
- **Luciérnaga de la Voz** (`elfos-19`).
- **Azor de los Arcos de Ithar’iamil** (`elfos-33`).
- **Martín Pescador de Er’yelia** (`elfos-34`).
- **Mariposa Cometa de Sylvanis** (`elfos-35`).

### Tomo III — Fauna acuática

- **Trucha de Cristal de Thalindor** (`elfos-20`).
- **Nutria de la Plata de Ithar’iamil** (`elfos-21`).
- **Esturión del Valle Velado** (`elfos-22`).
- **Anguila de las Raíces** (`elfos-23`).
- **Salamandra de Agua de Elorian** (`elfos-24`).
- **Gobio de los Puentes de Er’yelia** (`elfos-25`).
- **Carpa de las Terrazas de Aurelith** (`elfos-36`).
- **Cangrejo del Estuario de Calad** (`elfos-37`).
- **Tritón de la Laguna de Baelwyn** (`elfos-38`).
- **Lamprea de los Saltos de Eledhyn** (`elfos-41`).

## Estado de las ilustraciones activas

| Región | WebP pictóricos | SVG pendientes | Imgur |
| --- | ---: | ---: | ---: |
| Bergheim | 13 | 0 | 34 |
| Amatsura · Yūgen | 11 | 0 | 17 |
| Ennor · Nórin | 27 | 0 | 0 |
| Isilme · Altos Elfos | 41 | 0 | 0 |
| Elenya · Amarant | 31 | 0 | 0 |
| Ávalon · Humanos | 1 | 73 | 0 |
| Kargast · Enanos | 29 | 0 | 0 |
| **Total** | **153** | **73** | **51** |

La sustitución pictórica pendiente se concentra en las 73 láminas SVG de Ávalon. Los SVG históricos y los ornamentos permanecen en el repositorio; esta tabla cuenta las imágenes activas de las criaturas.

## Verificación reproducible

- `node tests/bestiario-v3.test.mjs`: 277 criaturas, 21 tomos, IDs únicos, numeración, hábitats y rutas locales.
- `node scripts/sincronizar_catalogo_bestiario.mjs --check`: correspondencia exacta entre catálogo y tomos.
- Decodificación de los 38 WebP, dimensiones 768 × 1152, hashes únicos y revisión visual.
- Comparación de las fichas con el commit de origen: solo se modifica `image`.

Prompts exactos en `prompts-pictoricos-v49.json`; rutas, hashes, cambios y pendientes en `auditoria-ilustraciones-v49.json`.
