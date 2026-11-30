# Láminas ilustradas del Códice · v1.4.4

Colección de 112 ilustraciones WebP creada a partir de las páginas y planchas del proyecto Aeternalis. Se conservaron las hojas originales completas y se recortaron en piezas individuales las láminas de cuatro u ocho recuadros.

## Organización

Las carpetas representan los pueblos: `amarant`, `bergheim` (montaraces), `elfos`, `enanos`, `hobbits`, `humanos`, `norin`, `sinhair` y `yugen`. Cuatro láminas de inspiración mesoamericana permanecen en `otros`, disponibles para revisión editorial, pero **no se asignan automáticamente a ninguna raza**.

Cada `pagina_NN.webp` conserva una hoja completa, incluido el marco ornamental. Cada `lamina_NN_XX.webp` es un recorte individual de una plancha anterior. Las imágenes están optimizadas para el navegador; el archivo ZIP de trabajo conserva una versión de mayor resolución.

**Exclusión editorial estricta:** la ilustración del hombre-gato Nórin (`códice_del_ingeniero_tecnomántico.png`, antigua imagen de trabajo 50) fue descartada. No se incluye aquí, no tiene una referencia en el catálogo y nunca debe incorporarse mediante las rotaciones automáticas.

## Integración

El inventario consultable se encuentra en `biblioteca/data/ilustraciones-v144.json`. El motor `biblioteca/js/biblioteca.js` relaciona estas escenas con la raza y el tópico: gobierno, prácticas rituales, oficios, territorios, cultura o armas. Las imágenes cambian entre pliegos; los tratados de anatomía mantienen sus láminas anatómicas independientes.

`biblioteca/css/biblioteca.css` integra las nuevas hojas como veladuras pequeñas y discretas, sin modificar la paginación. La maquetación y el CSS de Foroactivo siguen separados.
