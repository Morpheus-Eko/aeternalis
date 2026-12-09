# Bestiario pictórico v45 — Bergheim y Amatsura

Se sustituyen las cinco ilustraciones SVG restantes en los tomos de Bergheim y Amatsura por imágenes individuales pintadas, generadas a partir de sus fichas canónicas. También se corrige la pintura del Shika del Cedro Ceremonial: pelaje pardo rojizo, garganta clara y cornamenta oscura irregular, de acuerdo con su descripción.

## Imágenes incorporadas

- **Albatros de Rabenfjord** (`bergheim-43`): `assets/bestiario/bergheim/criaturas/albatros-rabenfjord-v2.webp`.
- **Polilla de Escarcha** (`bergheim-45`): `assets/bestiario/bergheim/criaturas/polilla-escarcha-v2.webp`.
- **Garza de la Lluvia de Shiranui** (`yugen-41`): `assets/bestiario/yugen/criaturas/garza-lluvia-shiranui-v2.webp`.
- **Cangrejo de Jade de Shiranui** (`yugen-44`): `assets/bestiario/yugen/criaturas/cangrejo-jade-shiranui-v2.webp`.
- **Medusa de las Campanas de Shiranui** (`yugen-45`): `assets/bestiario/yugen/criaturas/medusa-campanas-shiranui-v2.webp`.
- **Shika del Cedro Ceremonial** (`yugen-42`): `assets/bestiario/yugen/criaturas/shika-cedro-ceremonial-v3.webp`.

Las seis imágenes se conservan a 768 × 1152 píxeles en WebP. Los prompts exactos constan en `prompts-pictoricos-v45.json`. No se han modificado la anatomía escrita, el lore, las cantidades, los IDs ni las numeraciones para acomodarlos a las imágenes.

## Auditoría de referencias activas

| Región | WebP pictóricos | SVG pendientes | Imgur |
| --- | ---: | ---: | ---: |
| Bergheim | 13 | 0 | 34 |
| Amatsura · Yūgen | 11 | 0 | 17 |
| Ennor · Nórin | 5 | 22 | 0 |
| Isilme · Altos Elfos | 3 | 38 | 0 |
| Elenya · Amarant | 3 | 28 | 0 |
| Ávalon · Humanos | 1 | 73 | 0 |
| Kargast · Enanos | 6 | 23 | 0 |
| **Total** | **42** | **184** | **51** |

Los tomos de Bergheim y Amatsura ya no enlazan ilustraciones SVG de criaturas. Los SVG decorativos del diseño y los archivos históricos no utilizados se conservan. Las siete portadas siguen siendo WebP ilustrados.

La lista completa de los 184 registros pendientes de otras regiones está en `auditoria-ilustraciones-v45.json`. La revisión comprueba los 21 tomos, las 277 criaturas, la existencia de cada ruta local, la decodificación de cada WebP y la preservación del contenido no visual. Las URLs nuevas evitan servir versiones anteriores desde la caché.
