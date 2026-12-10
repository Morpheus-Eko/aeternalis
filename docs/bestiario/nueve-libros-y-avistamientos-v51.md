# Bestiario V51 — nueve libros y criaturas de las láminas

## Resultado

La estantería ofrece siete libros regionales, el **Suplemento del explorador — Archivos de Faëandir** y el **Libro de Monturas**, en ese orden. Los libros regionales conservan su organización interna de tres tomos por hábitat. El suplemento mantiene su lector con índice a la izquierda y página de pergamino; Monturas conserva su lector de doble página.

| Región | Terrestres | Aéreas | Acuáticas | Total | Altas V51 |
|---|---:|---:|---:|---:|---:|
| Bergheim | 26 | 12 | 12 | 50 | 3 |
| Amatsura · Yūgen | 12 | 5 | 14 | 31 | 3 |
| Ennor · Nórin | 15 | 7 | 7 | 29 | 2 |
| Isilme | 23 | 12 | 11 | 46 | 5 |
| Elenya · Amarant | 32 | 10 | 13 | 55 | 24 |
| Ávalon · Humanos | 46 | 19 | 21 | 86 | 12 |
| Kargast | 19 | 7 | 7 | 33 | 4 |
| **Catálogo regional** | **173** | **72** | **85** | **330** | **53** |

El suplemento reúne **20 expedientes**: cuatro registros anteriores reformulados como testimonios, catorce criaturas o fenómenos procedentes de los adjuntos y dos anfibios con ilustraciones originales. Monturas conserva sus **10 fichas**. Esos recuentos son independientes del catálogo regional; las monturas pueden corresponder a fauna ya descrita en él.

## Láminas individuales y correspondencias

Se revisaron **39 archivos aportados**, que contienen **80 vistas individuales**, agrupadas en **70 criaturas o expedientes visuales**. Tres imágenes coinciden con el Dragón Búho de las Nieves, el Felisón de Crin Anillada y la Arácnida Colosal preexistentes. Se añadieron a esas fichas. Las restantes corresponden a las 53 altas regionales y los 14 nuevos expedientes del suplemento.

Cada criatura distinta tiene una entrada propia. Las representaciones alternativas de una misma criatura permanecen juntas: el Talar libre y con jinetes, las dos poses del lagarto verde y violeta, los dibujos del guardián de musgo y las versiones del zancudo. Una bandada o una familia de la misma especie no se divide en especies distintas.

Los originales permanecen íntegros en `assets/bestiario/avistamientos/v51/`. La selección de panel se describe mediante `imageRegion`, con coordenadas en píxeles y dimensiones del original. Los lectores y la galería muestran únicamente ese panel; las láminas adicionales usan `illustrations`. El enlace **Ver lámina completa** permite consultar el original. Las firmas y marcas visibles se conservan y, cuando son legibles, se reproducen como crédito; los nombres de usuario de las capturas no se consideran firmas del ilustrador.

`data/bestiario/referencias-v51.json` documenta cada original, su SHA-256, sus dimensiones y la correspondencia de cada vista con una ficha. `visualReferenceKeys` permite comprobar que las 80 vistas están incorporadas sin duplicar especies.

## Archivos de Faëandir

El suplemento presenta testimonios atribuidos, lugares mencionados, tamaño referido, peligro atribuido, indicios, contradicciones y una nota práctica de los cazadores. No ofrece estadísticas RPG como si las criaturas estuvieran corroboradas. La cofradía conserva relatos útiles para futuras partidas sin convertirlos en certezas de distribución, magia o anatomía.

Entre los nuevos expedientes figuran la Isla Caminante, la Corona de Sierpes, el Leñador Hueco, el Señor de las Cuatro Manos, la Reina de Caliza y el Perro de la Última Puerta. El Vuelo Verde se trata como un fenómeno colectivo. Elyssfor permanece como nombre transmitido por un relato, sin crear un lugar confirmado en el mapa.

La búsqueda consulta nombres y lugares; las categorías se generan desde los datos. Anterior, Siguiente y los enlaces del índice actualizan el hash, con soporte para Atrás y Adelante. Los recuentos proceden del manifiesto y del archivo, sin una cifra fija en el lector.

## Portadas

- **Faëandir:** cuero azul noche, plata envejecida, luna, ojo, astas, sierpe y siluetas de criaturas extraordinarias.
- **Monturas:** cuero castaño, bronce, emblema de caballo, alce y huargo, caminos y caravana entre montañas.

Las dos cubiertas son ilustraciones originales creadas para esta edición. La portada nueva de Monturas se usa tanto en la estantería como dentro del libro. El título del libro se presenta como texto HTML accesible. Los cuatro expedientes originales conservan sus ilustraciones previas; las 10 fichas de Monturas conservan su texto y sus imágenes.

## Conservación y validación

Se compararon los **277 registros regionales anteriores** contra el commit base `837ffe06b41c1420786a2d6a5b47c5c77d022717`: todos sus campos permanecen idénticos salvo la numeración, reajustada dentro de cada región para incorporar las altas en el tomo correcto. Los IDs permanecen estables. Las diez fichas del catálogo de Monturas también se compararon íntegramente y no cambiaron.

Verificaciones ejecutadas:

```sh
node tests/bestiario-v3.test.mjs
node scripts/sincronizar_catalogo_bestiario.mjs --check
node tests/bestiario-rastros.test.mjs
node tests/bestiario-avistamientos-v51.test.mjs
git diff --check
```

La prueba V51 verifica las nueve portadas, las 20 fichas del suplemento, el catálogo de Monturas, las 80 correspondencias, la integridad de los 39 originales, los límites de todos los paneles y que una selección inválida no muestre accidentalmente el collage completo. Se comprobó también la sintaxis de los cinco JavaScript modificados.
