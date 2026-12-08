# Tablillas de rol Aeternalis · v1.1

**Objetivo:** publicar plantillas narrativas nuevas, completamente independientes de los mensajes y tablillas antiguas. Las clases históricas `.trolus` y `.tama` quedan intactas: el CSS no las selecciona y el reproductor no las analiza.

## Modelos listos para copiar

- [Bergheim · folio blanco con runas](../foroactivo/TABLILLA_BERGHEIM_PEGAR.html)
- [Yūgen / Amatsura · folio blanco con sakura](../foroactivo/TABLILLA_YUGEN_PEGAR.html)
- [Sin’hair / Seri’asak · folio blanco con raíces y vegetación](../foroactivo/TABLILLA_SINHAIR_PEGAR.html)
- [Saga del Norte · cuero convertido en veladura muy tenue](../foroactivo/TABLILLA_SAGA_PEGAR.html)
- [Crónica · el antiguo archivo sustituido por el nuevo modelo de Bergheim](../foroactivo/TABLILLA_CRONICA_PEGAR.html)

[**Ver los cuatro modelos juntos**](https://morpheus-eko.github.io/aeternalis/tablillas-rol-preview.html).

Las tablillas usan un fondo blanco semitransparente (83–84 %) y láminas existentes del Códice como marca de agua al 7,5–10,5 %. Los adornos ocupan los márgenes, nunca se superponen al texto. El texto conserva un color oscuro de alto contraste y puede extenderse tantos párrafos como necesite el autor. Los datos de era, fecha, lugar y personaje se muestran al pie.

## Variar la facción

La apariencia depende de **una clase del contenedor exterior**. Por ejemplo:

```html
<div class="ae-tablilla ae-tablilla--bergheim" data-yt="ID_DEL_VIDEO">
```

Puedes sustituir `ae-tablilla--bergheim` por:

| Clase | Apariencia |
| --- | --- |
| `ae-tablilla--bergheim` | Runas de los clanes, lámina de Bergheim |
| `ae-tablilla--yugen` | Flor de sakura, lámina Yūgen |
| `ae-tablilla--sinhair` | Raíces y motivos vegetales, lámina Sin’hair |
| `ae-tablilla--enanos` | Geometría rúnica y plata, lámina enana |
| `ae-tablilla--elfos` | Estrellas azules, lámina de los elfos |
| `ae-tablilla--norin` | Flores suaves, lámina Nórin |
| `ae-tablilla--amarant` | Lirios y ornamentos, lámina Amarant |
| `ae-tablilla--avalon` | Flor de lis, lámina de los humanos |

Para una veladura de cuero casi invisible, **añade** `ae-tablilla--veladura` sin quitar la clase de facción. No es un fondo de cuero oscuro.

## Música

Del enlace `https://www.youtube.com/watch?v=M7lc1UVf-VE`, escribe únicamente `M7lc1UVf-VE` en `data-yt`; no pegues un reproductor ni CSS en el cuerpo del rol. Un botón Play/Pausa aparece únicamente en una tablilla con `ae-tablilla` y un ID válido. Sin música, elimina el atributo `data-yt` por completo.

YouTube no tiene un modo oficial de incrustación «solo audio» y puede bloquear un vídeo oculto. La interfaz de música discreta funciona como control experimental, no como garantía de reproducción. Si falla, el botón permite abrir el enlace en YouTube. No se descarga ni separa el audio.

## Cómo instalar y por qué no modifica el foro anterior

El cargador maestro de Aeternalis, versión `1.10.5`, únicamente busca `.ae-tablilla` y descarga bajo demanda `css/tablillas-rol.css` y `js/tablillas-rol.js`. El CSS está completamente encapsulado en `.ae-tablilla`.

- **No** se seleccionan, reformatean ni modernizan automáticamente los mensajes antiguos.
- **No** se añaden botones musicales a `.trolus` o `.tama`.
- **No** se cambian las plantillas globales de Foroactivo, el mapa, la Biblioteca o las páginas RPG.
- **Sí** se puede publicar el HTML en un tema de instrucciones para que los jugadores lo copien voluntariamente.

El HTML de los modelos está en `foroactivo/`; todo CSS y JS permanece en GitHub. Los cambios llegan al foro al publicarse GitHub Pages y al cargar la nueva versión del maestro.

## Consideraciones

- Se mantienen el carácter y la codificación UTF-8 para runas, pétalos y nombres.
- El adorno de cada facción conserva la transparencia y cede prioridad de lectura al contenido.
- La visualización real depende de que Foroactivo permita HTML y que el cargador maestro único esté instalado.
- El botón de YouTube requiere permiso del navegador y del vídeo para reproducir incrustaciones.
