# Bestiario pictórico v46 — Ennor

Los tres tomos de Ennor ya no enlazan SVG de criaturas. Las cinco ilustraciones pictóricas que existían antes de este lote se conservan.

Las nuevas imágenes son obras individuales en tinta y acuarela naturalista, con encuadre vertical y estética de campos, setos, huertos y aguas templadas. Cada prompt se deriva de la ficha canónica. Se conservan los textos, el lore, los IDs, la numeración y las 277 criaturas de los 21 tomos. Los archivos WebP tienen 768 píxeles de ancho y preservan las proporciones de los originales.

## Incorporaciones de Ennor

- **Ciervo de los Setos Dorados** (`norin-01`).
- **Zorro de la Espiga** (`norin-02`).
- **Tejón del Terraplén** (`norin-03`).
- **Liebre de Rocío** (`norin-04`).
- **Carnero de la Vega** (`norin-05`).
- **Gato de las Acequias** (`norin-06`).
- **Topo de Molino Blanco** (`norin-07`).
- **Erizo de los Manzanares** (`norin-08`).
- **Jabalí de la Cañada Verde** (`norin-09`).
- **Comadreja de los Graneros** (`norin-10`).
- **Lirón de las Parras** (`norin-11`).
- **Tortuga de la Piedra Tibia** (`norin-12`).
- **Lechuza del Molino** (`norin-13`).
- **Cernícalo de la Gran Llanura** (`norin-14`).
- **Golondrina de los Lagares** (`norin-15`).
- **Abejaruco del Manzanal** (`norin-16`).
- **Nutria de Eirae** (`norin-17`).
- **Barbo de Molino Blanco** (`norin-18`).
- **Anguila de la Media Luna** (`norin-19`).
- **Carpa de la Pradera Lluviosa** (`norin-20`).
- **Cangrejo de las Acequias** (`norin-21`).
- **Lamprea de las Compuertas** (`norin-22`).

## Estado de todos los tomos regionales

| Región | WebP pictóricos | SVG pendientes | Imgur |
| --- | ---: | ---: | ---: |
| Bergheim | 13 | 0 | 34 |
| Amatsura · Yūgen | 11 | 0 | 17 |
| Ennor · Nórin | 27 | 0 | 0 |
| Isilme · Altos Elfos | 3 | 38 | 0 |
| Elenya · Amarant | 3 | 28 | 0 |
| Ávalon · Humanos | 1 | 73 | 0 |
| Kargast · Enanos | 6 | 23 | 0 |
| **Total** | **64** | **162** | **51** |

La auditoría completa por criatura está en `auditoria-ilustraciones-v46.json`; los prompts y archivos asignados figuran en `prompts-pictoricos-v46.json`. Las siete portadas ilustradas y las cuatro pinturas del suplemento general siguen presentes; el suplemento se cuenta por separado de las 277 criaturas regionales.

## Comprobación de las regiones anteriores

Los 34 Imgur activos de Bergheim y los 17 de Amatsura fueron descargados y revisados visualmente: los 51 son pinturas válidas, sin polígonos ni imágenes de error. Tras v45 no quedan ilustraciones geométricas activas de criaturas en esas dos regiones. Esta comprobación no equivale a aprobar toda la anatomía del arte antiguo: se conserva una cola editorial de correcciones para Lince de Yule, Grendel de las Turberas, Tanuki, Nue, Basan, Ōnamazu, Shachihoko e Isonade. Su corrección no requiere alterar el lore ni tiene prioridad sobre las fichas que aún usan geometrías.

El Quebrantahuesos de Grimskar y el Albatros de Rabenfjord se comprobaron además dentro de la interfaz pública del bestiario. Los 27 recursos publicados en v44/v45 responden HTTP200 y coinciden byte a byte con los archivos locales verificados.
