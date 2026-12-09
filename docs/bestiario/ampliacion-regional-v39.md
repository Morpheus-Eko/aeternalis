# Bestiario de Aeternalis · ampliación regional v39
**Fecha:** 9 de diciembre de 2026  
**Rama publicada:** `main`  
**Estado del manifiesto:** 277 criaturas en 21 tomos de 7 regiones.

## Incrementos por región

| Región | Base | Ampliado | Variación |
| --- | ---: | ---: | ---: |
| Bergheim | 44 | 47 | +3 |
| Amatsura · Yūgen | 28 | 28 | — |
| Ennor · Nórin | 22 | 27 | +5 |
| Isilme · Altos Elfos | 38 | 41 | +3 |
| Elenya · Amarant | 31 | 31 | — |
| Ávalon · Humanos | 65 | 74 | +9 |
| Kargast · Enanos | 23 | 29 | +6 |
| **Total** | **251** | **277** | **+26** |

## Nuevos registros y criterios
- **Bergheim (+3):** Reno de las Laderas de Jorundathr; Perdiz de la Ventisca de Valgard; Salmón del Deshielo de Ulfvik. Mejoran la base alimentaria y la fauna de altura y de ríos, sin añadir un cocodrilo a la región.
- **Ennor (+5):** Ratón Espiguero de la Comarca Esmeralda; Castor de los Sauces de Ennor; Garza Ceniza de la Bahía de Eirae; Mariposa de Sidra de Dulcesidra; Caracol de los Juncales de Molino Blanco. Diversidad de setos, agroecosistemas, marismas, polinizadores y acequias.
- **Isilme (+3):** Topillo de los Helechos de Aurelith; Murciélago de la Vidriera de Ithar’iamil; Lamprea de los Saltos de Eledhyn. Nichos discretos de suelo forestal, caza nocturna y migración fluvial.
- **Ávalon (+9):** Oso Pardo de Engerfrost; Castor del Hylain; Ratón Campesino de Kyder; Flamenco de Zafiro; Alcatraz del Estrecho Brumoso; Murciélago de Archlond; Sardina del Estrecho Brumoso; Morena de Zafiro; Cangrejo Nadador de Puerto del Sol. Cobertura de biomas terrestres, costeros e insulares.
- **Kargast (+6):** Liebre de Neithem; Topillo de Vorhel; Lechuza de Neithem; Polilla de Rhoslekk; Caracol de Dürnag; Barbo de Reddas. Suelos rocosos, construcciones, cavernas y ríos minerales.

Cada especie añadida tiene datos físicos y ecológicos, seis secciones naturalistas extensas, nota del explorador y una ilustración vectorial SVG individual. Las láminas se alojan en `assets/bestiario/<región>/criaturas/` y los JSON las referencian con la propiedad `image`.

El generador reproducible de las ilustraciones se encuentra en `scripts/bestiario/arte-naturalista-regional-v35.js`; define paletas, ornamentos, paisajes y siluetas según territorio y anatomía.

## Comprobaciones y límites
- Los 21 tomos conservan sus tres categorías regionales y numeración correlativa.
- Cada manifiesto regional y cada tomo informa el número correcto de criaturas.
- Se verificó en el repositorio la presencia de los 26 archivos SVG nuevos.
- El código del cargador de Foroactivo aplica validación de unicidad y coherencia al cargar los 21 JSON.
- **Pendiente:** comprobación visual y de acceso HTTP en Foroactivo/GitHub Pages; esta inspección no se pudo ejecutar desde el entorno actual.
- **Pendiente por encargo anterior:** sustitución definitiva de las imágenes antiguas de Tengu de Acantilado, Raijū de Tormenta, Suiko, Koromodako y Sazae-oni. Véase `docs/bestiario/direccion-arte-yugen-reemplazos-2026-12-09.md`.

## Commits de expansión
- Bergheim: `13c8796f4398f3afca9fc521d1d4fe3a9c9cb2b4`
- Ennor: `2b3b2971deb82c9faa69975ef4d2248b9044d297`
- Isilme: `8328ae80a06840a46783d7c223f06bf0ceb353b8`
- Ávalon: `fecbd2f21753db127155abbeaa1bed5987b88a15`
- Kargast: `9a0ea3d6d7cdd8fc10fd9f45a7f8a5d637268f39`
