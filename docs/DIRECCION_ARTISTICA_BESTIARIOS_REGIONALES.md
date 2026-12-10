# Dirección artística · Bestiarios territoriales de Aeternalis

Las láminas deben representar **a cada criatura** y corresponder a las descripciones de su anatomía, hábitat y comportamiento. El estilo es una ilustración naturalista fantástica de códice, pintada con pigmentos y tinta sobre soporte regional, no fotografías de stock ni recortes arbitrarios.

## Escala de referencia
Bergheim se considera la unidad territorial de comparación. Verdanteyl es algo más extenso; Isilme, aproximadamente un 15 % menor; Ávalon, aproximadamente tres veces más extenso. La riqueza faunística depende también del clima y de la cantidad de biomas.

| Área del Atlas | Libros actuales | Especies |
|---|---|---:|
| Bergheim | Bergheim | 50 |
| Verdanteyl | Ennor (Nórin) 29 + Elenya (Amarant) 55 | 84 |
| Isilme | Altos Elfos | 46 |
| Ávalon | Humanos | 86 |
| Kargast | Enanos | 33 |
| Amatsura | Yūgen | 31 |

Recuento de los 21 tomos canónicos, actualizado el 10 de diciembre de 2026: **330 criaturas**. Los 20 expedientes del suplemento y las 10 fichas de Monturas se mantienen aparte; estas últimas pueden describir especies que ya figuran en los tomos regionales. Los recuentos proceden de `data/bestiario/manifest.json` y sus tomos.

Las 330 fichas tienen una ilustración activa: 279 archivos WebP locales y 51 imágenes históricas de Imgur. No quedan SVG activos como lámina de criatura. Las proporciones territoriales orientan la diversidad de hábitats; no imponen una relación aritmética entre superficie y número de especies.

## Lenguajes visuales regionales

**Bergheim:** grabado nórdico con lavado de acuarela fría; cuero, piedra, hielo, madera de conífera y runas discretas; azul pizarra, gris hielo y cobre apagado. Mostrar huellas, pelaje, adaptaciones al viento y vistas de fiordos, turberas o alta montaña.

**Amatsura / Yūgen:** pintura de pergamino *washi* y tinta japonesa; márgenes de olas, nubes, bambú, sakura y trazos tradicionales; lavados de color en marfil, rojo lacre, añil y verde agua. Para bestias de tormenta, una atmósfera violenta no debe convertir a animales ordinarios en deidades sin fundamento textual.

**Ennor / Nórin:** herbario de la Gran Llanura y Comarca Esmeralda; acuarela botánica, manzanos, trigo, acequias y encuadernación de cuero claro. Verde musgo, oro pálido y miel; detalles de pezuñas, semillas, hojas y rastros a pie de página.

**Isilme / Altos Elfos:** folio de orla arqueada en plata, azul lunar y nácar; constelaciones discretas, árboles antiguos y ríos tallados en el margen; anatomía luminosa sin alterar el cuerpo del animal. Meseta de Fallenor, praderas de Galanor y bosques del valle Ithar’iamil no deben confundirse.

**Elenya / Amarant:** crónica de expedición tropical de Avari/Surkei; pigmentos sobre papel grueso, hojas de gran tamaño, lianas, sellos de guardia, lanzas y bronce; verde húmedo, carmín apagado y arena. La fauna del dosel, del suelo selvático y de los estuarios debe mostrarse en sus nichos respectivos.

**Ávalon / Humanos:** atlas zoológico heráldico con tinta y acuarela; pergamino y sellos de ducado. Varía por subregión: praderas cerealistas y pastoreo en Llanuras, bosque húmedo en Reeve, acantilados góticos en Bosqueniebla, y costas volcánicas e islas para Zafiro. Priorizar herbívoros de valle, fauna lacustre y grandes especies marinas en los tomos pertinentes.

**Kargast / Enanos:** láminas de naturalista-minero con grafito, sanguina, cobre y bronce labrado; cortes geológicos, grietas, mineral y huellas sobre piedra. No inventar organismos gigantes capaces de prosperar en galerías sin alimento ni luz.

## Producción, formato y correspondencia
- Una ilustración por especie, con silueta, morfología y ambiente plausibles según su ficha. Añadir pequeños estudios de huellas y detalles anatómicos cuando mejore la comprensión.
- Fuente maestra vertical 4:5 o próxima, sin rotulación pseudoescrita obligatoria ni marcas de agua; texto legible y estadísticas quedan en el HTML del libro.
- Exportar arte web preferentemente en AVIF o WebP y ubicar bajo `assets/bestiario/<region>/criaturas/<id>.<ext>`; actualizar el `image` de la misma criatura y comprobar la URL publicada.
- Las láminas vectoriales regionales existentes son un recurso de lectura, no sustituyen la pintura individual de mayor detalle.
- Revisar primero el animal, luego el fondo, y por último el soporte artístico. No reemplazar una imagen de fauna por una ilustración de otra especie solo porque comparte color o región.
- Mantener la estructura de los tres tomos, botones, notas del explorador y lectura a doble página.
