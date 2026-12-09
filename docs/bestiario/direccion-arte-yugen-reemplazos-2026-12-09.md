# Bestiario de Aeternalis · Dirección artística de las cinco sustituciones de Yūgen
**Fecha:** 9 de diciembre de 2026  
**Estado:** especificaciones canónicas; **no sustituir los enlaces actuales hasta depositar las ilustraciones finales en el repositorio.**

El sistema del bestiario usa `image` (ruta alojada en GitHub Pages) con preferencia sobre `imgurId`. Los cinco registros siguientes siguen referenciando su ilustración previa alojada en Imgur. Una imagen de estudio presentada en conversación no equivale a un recurso publicado ni autoriza a modificar su URL sin comprobar la subida.

## Criterios comunes
- Cada criatura recibe una ilustración **individual**, no un recorte de una lámina grupal. Formato vertical 2:3 o 3:4, 1536 px de lado largo como mínimo cuando sea posible.
- Estética regional de **Amatsura / Yūgen**: acuarela entintada, soporte de washi envejecido, tinta índigo y negro, rojos de sello, cobre, verdes húmedos. El paisaje debe corresponder al hábitat real descrito en cada ficha.
- Prohibidos: humanos disfrazados de animales, armas o vestimentas en bestias, anatomía caricaturesca, mezclar biomas, repetir imágenes para especies distintas, texto falso incrustado en la ilustración.
- Mantener el cuerpo completo o suficiente anatomía visible; separar la figura del fondo con valores y luz, sin rectángulos blancos ni bordes intensos.
- La composición del libro debe diferenciar las **fichas naturalistas zoológicas** de una pintura religiosa o fantasmal.

## Sustituciones

### YUGEN-38 · Tengu de Acantilado
**Tomo:** Aéreos. **Archivo de salida previsto:** `assets/bestiario/yugen/criaturas/tengu-acantilado-v2.webp`

Rapaz de 2,8–3,6 m de envergadura, cresta rígida, pico prolongado, plumas negro óxido y pardo rojizo; garras potentes sujetas al risco. Fondear un océano tumultuoso con islotes, pinos azotados y roca húmeda. No representarlo como hombre-pájaro ni como monje armado; la máscara tengu es sólo la analogía de su perfil. Silueta poderosa, plausible para una rapaz.

### YUGEN-40 · Raijū de Tormenta
**Tomo:** Terrestres, con locomoción arborícola planeadora. **Archivo previsto:** `assets/bestiario/yugen/criaturas/raiju-tormenta-v2.webp`

Mamífero de cuerpo flexible, rasgos de mustélido, ardilla planeadora y felino pequeño; membrana visible entre extremidades, cola estabilizadora, ojos atentos, pelaje erizado. Bosque alto de Iwagiri bajo lluvia intensa. Su descarga es breve y bioeléctrica: **no** convertirlo en un lobo de rayos ni en un dragón celestial. La amenaza del cielo debe nacer del paisaje.

### YUGEN-24 · Suiko
**Tomo:** Acuáticos. **Archivo previsto:** `assets/bestiario/yugen/criaturas/suiko-v2.webp`

Depredador anfibio de 2,4–3,3 m, mezcla verosímil de felino acuático y nutria grande: cabeza predadora, vibrisas, patas parcialmente palmeadas, piel/pelaje hidrófugo, cola de timón. Preferir una vista a media salida del estuario rocoso, con oleaje y reflejos nocturnos. Ni humanoide ni monstruo de escamas genérico.

### YUGEN-32 · Koromodako
**Tomo:** Acuáticos. **Archivo previsto:** `assets/bestiario/yugen/criaturas/koromodako-v2.webp`

Gran cefalópodo de ocho brazos, ojos grandes y piel entre cobre, violeta y gris marino. Sus membranas interdigitales forman un manto amplio, semejante a una tela desplegada, que puede alcanzar 10–12 m cuando se extiende. Arrecifes y entradas de cuevas sumergidas de Shiranui, con textura submarina y escala clara. Evitar tentáculos desconectados, rostro humano o monstruo alado.

### YUGEN-35 · Sazae-oni
**Tomo:** Acuáticos. **Archivo previsto:** `assets/bestiario/yugen/criaturas/sazae-oni-v2.webp`

Molusco gasterópodo gigantesco, concha espiral de 1–1,8 m, espinas romas, opérculo grueso y cuerpo carnoso con tentáculos sensoriales. Aparece sobre plataforma rocosa en rompiente de Shiranui; percebes y algas ocultan parte de la espiral. La anatomía debe recordar un caracol marino monstruosamente grande, **no** un demonio humano que porta un caracol como casco.

## Secuencia de integración
1. Crear las cinco ilustraciones definitivas de cada especie conforme a las descripciones existentes.
2. Exportar con nombres propios y verificar imágenes sin recortes, duplicados ni artefactos.
3. Incorporar el binario a `assets/bestiario/yugen/criaturas/`.
4. En los JSON de los tomos 1, 2 y 3, establecer `image` sólo después de verificar que el archivo publicado es accesible por GitHub Pages.
5. Comprobar desde la vista del libro en escritorio y móvil que el registro abre, la imagen ocupa la caja y el texto no queda cortado.

**Advertencia editorial:** las nuevas láminas vectoriales de Shika, Grulla, Cangrejo de Jade y Medusa de las Campanas son ilustraciones de especies **distintas**, ya incorporadas. No sirven como sustitutos de las cinco criaturas enumeradas aquí.
