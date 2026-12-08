# Aeternalis · Tablillas de rol v1.0 (8 de diciembre de 2026)

## Alcance
Se incorporan dos estilos de publicación de rol en el **foro Aeternalis**, sin tocar Kraken. Todo el CSS y JS se descarga de GitHub Pages a través del maestro. Los autores solo pegan HTML en los mensajes.

| Modelo | Archivo HTML | Estética |
| --- | --- | --- |
| Crónica en pergamino | [TOMAR HTML](../foroactivo/TABLILLA_CRONICA_PEGAR.html) | Papel antiguo, encuadernación en cuero, florituras |
| Saga del Norte | [TOMAR HTML](../foroactivo/TABLILLA_SAGA_PEGAR.html) | Tablones, piedra, runas y bronce |

[Vista previa de ambas tablillas](../tablillas-rol-preview.html).

## Música como en The Dead Line: solo parte del enlace
Al principio de la tablilla, escribe un atributo con **el ID de 11 caracteres de YouTube**:

```html
<div class="ae-tablilla ae-tablilla--cronica" data-yt="M7lc1UVf-VE">
```

De `https://www.youtube.com/watch?v=M7lc1UVf-VE`, copia únicamente `M7lc1UVf-VE`. No pegues `iframe`, script, reproductor, CSS o enlaces adicionales. También acepta el URL completo por compatibilidad, pero no es necesario. Sin atributo `data-yt` no aparece el botón.

**Funcionamiento:** un botón estrecho decorativo se coloca automáticamente junto a la tablilla; Play inicia y Pausa interrumpe; al cambiar de tablilla se detiene la anterior. No hay autoplay inicial. Solo se procesa el ID; no se descarga ni separa el audio del vídeo.

**Limitación técnica importante:** YouTube no ofrece un reproductor incrustado oficial de «solo audio», exige un viewport mínimo de 200 × 200 px y puede bloquear incrustaciones ocultas o reproducción programática según vídeo/navegador. Este diseño conserva la interfaz de audio sin mostrar la ventana de vídeo, pero **no puede garantizar que se oiga**. Ante bloqueo, el control pasa a «Abrir» para permitir reproducirlo directamente en YouTube. Los navegadores pueden bloquear el inicio de audio incluso tras un clic si la API termina de cargarse después.

## Compatibilidad con HTML previo
Las tablillas existentes:
- `.trolus > .trolust + .troltx + .trdts1`
- `.tama > .tamab > .tatt + .tact + .dtstbr`

reciben nuevos estilos con el CSS, sin obligar a reescribir sus mensajes. Si quieres añadir música a una tablilla antigua, introduce **solo** `data-yt="ID_DEL_VIDEO"` en el contenedor exterior. En el resto de mensajes no se crea el pestillo.

## Publicación / despliegue
1. Verificar que el **cargador maestro único** ya se encuentra activo en todas las páginas de Foroactivo según [su manual](INSTALACION_MAESTRO_AETERNALIS.md).
2. Subir estos cambios a `main`. El maestro detecta automáticamente `.ae-tablilla`, `.trolus` y `.tama` y carga `css/tablillas-rol.css` y `js/tablillas-rol.js` (módulo `tablillasRol` activado en `data/sistemas/maestro.json`).
3. Publicar los dos ejemplos HTML como temas de tablillas para que los usuarios copien y editen su contenido.
4. Comprobar el aspecto en la vista previa pública y después en una publicación real de Foroactivo con HTML permitido.
5. Probar play/pausa en Chrome y en móvil con un vídeo que permita incrustación; que el icono aparezca no garantiza que el navegador permita audio oculto.

## Archivos
- `css/tablillas-rol.css`
- `js/tablillas-rol.js`
- `foroactivo/TABLILLA_CRONICA_PEGAR.html`
- `foroactivo/TABLILLA_SAGA_PEGAR.html`
- `tablillas-rol-preview.html`
- `js/aeternalis-maestro.js`
- `data/sistemas/maestro.json`

Se mantienen los sistemas existentes del Atlas, Biblioteca, Folio y demás. No hay modificaciones de coordenadas, mecánicas RPG, contenido de personajes ni rutas.
