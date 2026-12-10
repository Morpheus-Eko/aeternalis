# Encuadernaciones del bestiario — V52

## Resultado

La estantería reúne los siete libros regionales, el suplemento de Faëandir y el Libro de Monturas. Se sustituyen ocho cubiertas por encuadernaciones con un emblema central, materiales, herrajes y ornamentación propios. La cubierta de Faëandir se conserva como referencia de la colección.

Las nuevas imágenes no contienen títulos, letras ni números. Los nombres y recuentos se muestran debajo de cada libro. También se retiran el título superpuesto de Monturas y el texto superpuesto sobre la cubierta de la galería.

| Libro | Emblema | Material y color | Cubierta |
| --- | --- | --- | --- |
| Bergheim | Lobo y nudo circular | Cuero azul pizarra y plata envejecida | `assets/bestiario/bergheim/portada-simbolo-v52.webp` |
| Amatsura · Yūgen | Zorro y colas entrelazadas | Índigo, laca burdeos y bronce | `assets/bestiario/yugen/portada-simbolo-v52.webp` |
| Ennor · Nórin | Jabalí entre roble y espigas | Verde oliva y latón | `assets/bestiario/norin/portada-simbolo-v52.webp` |
| Isilme · Altos Elfos | Ciervo de astas arborescentes | Verde azulado y plata | `assets/bestiario/elfos/portada-simbolo-v52.webp` |
| Elenya · Amarant | Serpiente, hojas y raíces | Verde esmeralda y cobre | `assets/bestiario/amarant/portada-simbolo-v52.webp` |
| Ávalon · Humanos | Grifo heráldico | Cuero burdeos y latón | `assets/bestiario/humanos/portada-simbolo-v52.webp` |
| Kargast · Enanos | Carnero y montaña | Cuero negro azulado y cobre | `assets/bestiario/enanos/portada-simbolo-v52.webp` |
| Suplemento de Faëandir | Sello original | Encuadernación V51 conservada | `assets/bestiario/suplemento/portada-faeandir-v51.webp` |
| Libro de Monturas | Caballo con rienda y herradura | Cuero cognac y bronce dorado | `assets/monturas/03-libro-y-decoracion/portada-simbolo-v52.webp` |

## Presentación

- Tres libros por fila en escritorio; dos a partir del ancho de pantalla de 980 px.
- Cubiertas con proporción 2:3 y hasta 300 × 450 px en la estantería, frente a los 187 px de altura de las cubiertas regionales anteriores.
- El marco de cada cubierta conserva su tamaño independientemente de la longitud del rótulo. Faëandir y Monturas dejan de encogerse por sus textos adicionales.
- Un canto discreto de páginas y una sombra añaden volumen a las cubiertas.
- El visor de Monturas muestra el título fuera de la cubierta y mantiene su proporción al adaptarse al espacio disponible.
- El manifiesto y los cargadores usan la revisión V52 para cargar las imágenes nuevas.

## Contenido conservado

330 criaturas regionales en 21 tomos internos, 20 expedientes de Faëandir y 10 monturas. Se conservan las 80 vistas individuales procedentes de las 39 referencias aportadas para V51.

## Producción de imágenes

Las ocho cubiertas se crearon con la herramienta integrada de generación de imágenes a partir de la referencia visual de Faëandir. Los archivos tienen 1024 × 1536 px y se convirtieron a WebP, sin recortar ni alterar posteriormente la composición.

Prompts completos y procedencia:

- [Portadas del norte](portadas-norte-v52.json)
- [Portadas de los bosques](portadas-bosques-v52.json)
- [Portadas de los caminos y Monturas](portadas-caminos-v52.json)

## Verificación

Se ejecutaron satisfactoriamente las pruebas existentes `tests/bestiario-v3.test.mjs` y `tests/bestiario-avistamientos-v51.test.mjs`. Se comprobó la sintaxis de ambos visores y se revisaron visualmente las ocho imágenes para comprobar su proporción, su emblema y la ausencia de letras.

## Acceso

- [Estantería del bestiario](https://morpheus-eko.github.io/aeternalis/bestiario-preview.html)
- [Libro de Monturas](https://morpheus-eko.github.io/aeternalis/monturas-preview.html)
