# Tablillas especiales de rol · Aeternalis

Dos modelos adicionales, independientes de las colecciones `.aet-rp` y `.ae-tablilla` y de las tablillas normales del foro.

[Vista comparativa y copia del HTML](https://morpheus-eko.github.io/aeternalis/tablillas-rol-especiales-preview.html).

| Modelo | Plantilla HTML | Uso |
| --- | --- | --- |
| Pergamino sellado | [Copiar desde GitHub](../foroactivo/TABLILLA_PERGAMINO_SELLADO_PEGAR.html) | Cartas, órdenes, pactos y proclamas |
| Folio de las sombras | [Copiar desde GitHub](../foroactivo/TABLILLA_FOLIO_SOMBRAS_PEGAR.html) | Relatos de misterio, conspiraciones y rituales |

## Uso en Foroactivo

1. Copiar el HTML completo del modelo elegido, en una sola línea.
2. Sustituir el título, texto, datos y firma por los del personaje. Mantener las clases CSS.
3. Publicar con HTML habilitado. Si se publica en un tema de modelos para que otros usuarios lo copien, envolver el HTML en etiquetas BBCode `[code]` y `[/code]`; para mostrar la tablilla en un rol, pegar el HTML sin esas etiquetas.

No pegar CSS ni JavaScript en la publicación. Los modelos no tienen reproductor musical propio. El cargador maestro instala el CSS automáticamente cuando detecta `.aet-special`.

## Integración y aislamiento

- CSS: `css/tablillas-rol-especiales.css` v1.1.0.
- Raíz obligatoria: `.aet-special`. Variantes: `.aet-special--letter` y `.aet-special--shadow`.
- Módulo: `tablillasEspeciales`, activado en `data/sistemas/maestro.json`.
- Maestro v1.10.9: carga condicional por raíz, sin motor JavaScript específico.
- Texto de altura libre, adaptable a pantallas estrechas. No modifica los archivos CSS/JS de las colecciones existentes.
- La galería utiliza los HTML originales y contiene controles de aislamiento. Su CSS de presentación es exclusivo de esa página.

## Verificación en el foro

En una publicación con HTML habilitado, abrir la consola del navegador y consultar `window.AeternalisMaestro.getStatus().tablillasEspeciales`. Debe aparecer el estado `loaded`. En una página sin la raíz especial, el módulo no debe cargarse. La galería no sustituye esta comprobación en la plantilla real de Foroactivo.
