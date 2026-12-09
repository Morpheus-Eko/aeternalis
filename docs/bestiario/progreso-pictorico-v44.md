# Bestiario pictórico v44 — incorporación del arte recuperado

Se incorporan siete ilustraciones individuales ya generadas, cotejadas con la anatomía y el hábitat de sus fichas. Se conservan todos los textos, IDs, numeraciones y cantidades de criaturas.

## Nuevas incorporaciones

- **Kappa** (`yugen-23`): `assets/bestiario/yugen/criaturas/kappa-canales-v2.webp`.
- **Selkie de Fiordo** (`bergheim-36`): `assets/bestiario/bergheim/criaturas/selkie-fiordo-v2.webp`.
- **Lobo de Sköll** (`bergheim-04`): `assets/bestiario/bergheim/criaturas/lobo-skoll-v2.webp`.
- **Jabalí de Gullin** (`bergheim-09`): `assets/bestiario/bergheim/criaturas/jabali-gullin-v2.webp`.
- **Cabra de Heiðrún** (`bergheim-12`): `assets/bestiario/bergheim/criaturas/cabra-heidrun-v2.webp`.
- **Valravn** (`bergheim-38`): `assets/bestiario/bergheim/criaturas/valravn-v2.webp`.
- **Zorro Níveo de Inlyria** (`elfos-27`): `assets/bestiario/elfos/criaturas/zorro-niveo-inlyria-v2.webp`.

El Zorro Níveo de Inlyria sustituye un SVG. Las otras seis imágenes sustituyen referencias de Imgur y quedan alojadas en el repositorio. El motor da prioridad a `image`; los identificadores históricos de Imgur se conservan como procedencia.

## Mejora de resolución

Se recuperan trece PNG originales para sustituir las versiones reducidas de 384 píxeles por WebP de hasta 768 × 1152 píxeles, conservando encuadre y proporciones. El Quebrantahuesos de Grimskar pasa de 384 × 576 a la versión recuperada de 512 × 768. Cada actualización usa una URL distinta para evitar que la caché retenga la imagen anterior.

## Auditoría completa de los 21 tomos

| Región | WebP pictóricos | SVG pendientes | Imgur |
| --- | ---: | ---: | ---: |
| Bergheim | 11 | 2 | 34 |
| Amatsura · Yūgen | 8 | 3 | 17 |
| Ennor · Nórin | 5 | 22 | 0 |
| Isilme · Altos Elfos | 3 | 38 | 0 |
| Elenya · Amarant | 3 | 28 | 0 |
| Ávalon · Humanos | 1 | 73 | 0 |
| Kargast · Enanos | 6 | 23 | 0 |
| **Total** | **37** | **189** | **51** |

El detalle por criatura y los 189 SVG pendientes quedan en `auditoria-ilustraciones-v44.json`. Las siete portadas ilustradas siguen enlazadas. En Bergheim faltan Albatros de Rabenfjord y Polilla de Escarcha; en Amatsura faltan Garza de la Lluvia, Cangrejo de Jade y Medusa de las Campanas. El Shika del Cedro Ceremonial requiere corregir el pelaje y la cornamenta de su pintura para ajustarlos a la ficha.

No se asignan a otras fichas las imágenes de animales sin correspondencia canónica. Las verificaciones de este lote abarcan integridad JSON, las 277 criaturas, preservación del contenido, decodificación WebP y existencia de todas las rutas locales activas.
