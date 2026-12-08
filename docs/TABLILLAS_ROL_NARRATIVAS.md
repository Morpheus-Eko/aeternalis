# Tablillas narrativas para el rol · Aeternalis

Tres modelos **nuevos y aislados** para publicaciones de rol del foro. Se distinguen por la clase raíz `aet-rp`, diferente de todas las tablillas existentes. **No sustituyen ni modifican** las plantillas normales `trolus`, `tama` o `ae-tablilla`.

## Modelos

| Modelo | HTML para copiar | Presentación |
| --- | --- | --- |
| Crónica ilustrada | [Abrir](../foroactivo/TABLILLA_ROL_CRONICA_ILUSTRADA.html) | Cabecera panorámica con ilustración de la facción y texto sobre veladura oscura |
| Folio heráldico | [Abrir](../foroactivo/TABLILLA_ROL_FOLIO_HERALDICO.html) | Emblema, marco ceremonial, filigranas y márgenes ornamentales |
| Relato de personaje | [Abrir](../foroactivo/TABLILLA_ROL_RELATO_PERSONAJE.html) | Retrato pequeño a un costado, título y narración a ancho completo |

[**Comparar visualmente los tres diseños**](https://morpheus-eko.github.io/aeternalis/tablillas-rol-narrativas-preview.html).

Los tres tienen narración de altura libre (sin scrollbar interior), tipografía legible de 16 píxeles en escritorio, cabecera, subtítulo, cuatro datos (era, fecha, lugar y personaje) y música opcional. Las imágenes nunca cubren directamente los párrafos. La veladura de lectura deja ver la estética del foro sin sacrificar el contraste del texto.

## Facciones

Cada estilo se puede combinar con cualquiera de estas clases:

- `aet-rp--bergheim`: piedras, runas y tonos sepia del norte.
- `aet-rp--yugen`: sakura, sellos de Amatsura y rosa antiguo.
- `aet-rp--sinhair`: raíces, filigrana de hojas y tonos del bosque.
- `aet-rp--elfos`: estrellas y tonos azulados.
- `aet-rp--enanos`: heráldica pétrea y acentos metálicos.
- `aet-rp--norin`: motivos naturales y tonos de campos.
- `aet-rp--amarant`: lirios y filigrana rosada.
- `aet-rp--avalon`: blasones humanos y dorados.

En el HTML, sustituye solo la clase de facción. Ejemplo:

```html
<div class="aet-rp aet-rp--heraldic aet-rp--yugen" data-yt="ID_DEL_VIDEO">
```

Para el retrato personalizado, sustituye únicamente la URL `src` de la imagen dentro de `aet-rp__portrait`. El retrato nunca ocupa espacio dentro de los párrafos.

## Música

De un vínculo `https://www.youtube.com/watch?v=M7lc1UVf-VE`, usa solamente `M7lc1UVf-VE` en el atributo `data-yt`. El botón lateral Play/Pausa se genera automáticamente al abrir el tema, sin incluir scripts ni iframes en el mensaje. Si el tema no necesita música, elimina `data-yt` completamente.

El sistema utiliza la API de YouTube con reproductor visual oculto, igual que las primeras tablillas del foro. YouTube no ofrece una modalidad oficial exclusiva de audio y algunos navegadores pueden bloquear una incrustación oculta. Cuando eso ocurre, el botón permite abrir el enlace original. No se descarga ni se extrae el audio.

## Integración técnica

Los archivos son independientes y se sirven desde GitHub Pages:

- Estilos: `css/tablillas-rol-narrativas.css`
- Reproductor: `js/tablillas-rol-narrativas.js`
- Plantillas HTML: `foroactivo/TABLILLA_ROL_*.html`
- Galería: `tablillas-rol-narrativas-preview.html`
- Cargador maestro: módulo `relatosRol`, activado en `data/sistemas/maestro.json` y detectado **solo** cuando existe `.aet-rp`.

El maestro 1.10.8 incorpora el módulo sin cambiar los anteriores. Los CSS y JS solo contienen selectores de la colección nueva; no actúan sobre `.trolus`, `.tama` ni `.ae-tablilla`.

Para publicar las tablillas, crea un tema de códigos HTML en Foroactivo y pega los tres ejemplos; los usuarios pueden copiarlos y cambiar su texto. El CSS y el JS permanecen en GitHub y no deben pegarse en cada mensaje.

## Alcance

No hay cambios en el Atlas, en el sistema RPG, en las rutas náuticas ni en el videojuego Kraken. Las tablillas anteriores conservan su apariencia e interacción original.