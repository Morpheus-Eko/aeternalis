# Bestiarios regionales de Aeternalis · V3

La colección conserva el libro abierto, los botones de navegación, el buscador, los índices por especie, la introducción de cada tomo, el giro de página y las notas del explorador. El código del foro se mantiene: `<div class="hidethisprofile"></div><div id="aeb-bestiary"></div>`.

## Regiones y número de especies

| Región | Terrestres | Aéreos | Acuáticos | Total |
|---|---:|---:|---:|---:|
| Bergheim | 24 | 9 | 11 | 44 |
| Amatsura · Yūgen | 11 | 3 | 10 | 24 |
| Ennor · Nórin | 12 | 4 | 6 | 22 |
| Isilme · Altos Elfos | 21 | 8 | 9 | 38 |
| Elenya · Amarant | 15 | 6 | 7 | 28 |
| Ávalon · Humanos | 38 | 11 | 16 | 65 |
| Kargast · Enanos | 14 | 4 | 5 | 23 |
| **Total** | **135** | **45** | **64** | **244** |

## Distribución y decisiones

**Bergheim:** cordilleras, fiordos, turberas y bosques más extensos. Se conservan 39 especies del catálogo anterior, retirando el Afanc Glacial —reptil crocodiliano incompatible con el medio boreal—, y se incorporan cinco aves o invertebrados voladores. Las especies anfibias o lacustres se agrupan según su hábitat predominante.

**Amatsura:** isla más pequeña, con tres clanes, arrozales, bosques montañosos, litoral y mar exterior. Se conservan 23 de sus 40 especies anteriores, más la Garza de la Lluvia de Shiranui: 24 en total. La abundancia relativa es inferior a Bergheim. Se retiraron los siguientes registros, recuperables desde la historia Git: Kitsune de Nueve Colas, Okuri-inu, Nozuchi, Jorōgumo, Komainu, Yamawaro, Yamabiko, Kudan, Jubokko, Kodama, Nuppeppō, Oni de Montaña, Ushi-oni, Umibōzu, Ningyo, Hōnengyo y Wani de Arrecife. Se priorizaron nichos concretos y criaturas anatómicamente reconocibles; Kappa pasa a acuáticos por su vida fundamentalmente sumergida.

**Ennor:** llanuras templadas, huertos, Molino Blanco, Comarca Esmeralda y estuarios de Eirae. Predominan animales de huertos, cultivos, acequias y ribazos.

**Isilme:** praderas de Galanor, mesetas de Fallenor, bosques antiguos y valle litoral de Ithar’iamil. Con 38 especies, alcanza una escala coherente con una superficie aproximadamente un 15 % menor que Bergheim, distribuidas entre bosque, montaña y agua dulce.

**Elenya:** Infierno Verde cálido y lluvioso, tierras Surkei de Punta Veneno y bosques Avari. Incluye fauna del dosel, jaguar, grandes herbívoros, ríos, anfibios de bosque y aves selváticas. La colección no presupone que cualquier especie habite toda la selva.

**Ávalon:** amplitud territorial, bosques lluviosos, valles agrícolas del Hylain, Bosqueniebla e Isla Zafiro. El tomo terrestre contiene 38 fichas, con numerosos herbívoros libres y domésticos; también se amplía el repertorio aéreo, lacustre y marino.

**Kargast:** altas cumbres, galerías y valles, fauna cavernaria y de riberas, animales de carga y Craneopiedra de Rinnos.

## Estructura y assets

- `data/bestiario/manifest.json`: distribución y configuración de los siete libros.
- `data/bestiario/<region>/tomo-{1,2,3}.json`: un tomo por terrestre/aéreo/acuático, con texto, rasgos y nota del explorador.
- `assets/bestiario/<region>/`: cubierta, doble página, sello, tres ornamentos de tomo y botones regionales para los cinco libros añadidos.
- `assets/bestiario/<region>/criaturas/*.svg`: láminas vectoriales estilizadas propias de especies nuevas; las láminas previas conservan sus ilustraciones originales de Imgur.
- `biblioteca/data/catalogos/bestiario-regional.json`: índice completo de 277 especies; se sincroniza con `node scripts/sincronizar_catalogo_bestiario.mjs`.
- `bestiario-galeria.html`: galería con búsqueda, filtros por región y hábitat y lectura de fichas completas.
- `foroactivo/JS_UNICO_CARGADOR_BESTIARIO.js`: cargador v3, sin cantidades fijas por volumen o región.
- `js/bestiario/motor.js`: visor v3 con índice dinámico, navegación y notas.
- `css/bestiario.css`: siete motivos visuales y biblioteca escalable.
- `bestiario-preview.html`: prueba independiente con el mismo motor que carga en Foroactivo.

Las láminas SVG nuevas son ilustraciones de códice (siluetas naturalistas), no fotografías ni sustitutos obligatorios de arte definitivo. Las distribuciones y los hábitats son parte de las fichas del Atlas y permanecen separados de la geografía cartográfica.

## Instalación y prueba

El cargador maestro de Aeternalis utiliza `foroactivo/JS_UNICO_CARGADOR_BESTIARIO.js`. Mantener desactivados los antiguos cargadores duplicados; no modificar el mapa. Abrir https://morpheus-eko.github.io/aeternalis/bestiario-preview.html y verificar en cada libro: portada, índice, los tres tomos, prólogo, búsqueda, avance y retroceso, notas del explorador y lámina.

En caso de rollback, recuperar los archivos anteriores de la historia Git; los datos cartográficos del Atlas no fueron alterados.
