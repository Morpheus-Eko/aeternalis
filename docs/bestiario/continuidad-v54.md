# Bestiario y colecciones · continuidad V54

Edición del 10 de diciembre de 2026. Esta revisión reúne las cubiertas aclaradas y el material entregado cuya integración V53 permanecía local.

## Cubiertas activas

| Libro | Material y color | Archivo |
|---|---|---|
| Amatsura · Yūgen | Cuero rosa sakura; zorro y flores | `assets/bestiario/yugen/portada-simbolo-v53-sakura.webp` |
| Isilme · Altos Elfos | Cuero cyan claro; ciervo y plata | `assets/bestiario/elfos/portada-simbolo-v53-cyan.webp` |
| Elenya · Amarant | Cuero verde salvia; serpiente, hoja y raíces | `assets/bestiario/amarant/portada-simbolo-v54-salvia.webp` |
| Ávalon · Humanos | Cuero miel; grifo, campos y caminos | `assets/bestiario/humanos/portada-simbolo-v54-miel.webp` |
| Kargast · Enanos | Cuero gris piedra; carnero, montaña y galerías | `assets/bestiario/enanos/portada-simbolo-v54-piedra.webp` |

Las cinco imágenes mantienen el formato 1024 × 1536 y carecen de letras y títulos. Los tres retoques V54 conservan los emblemas y revelan el grano del cuero y los paisajes grabados mediante colores más claros. Los originales V52 siguen disponibles. La estantería usa las rutas del manifiesto; el encabezado de la galería también utiliza la nueva cubierta enana.

Los prompts completos, la procedencia y la conversión WebP se registran en [portadas-claras-v54.json](portadas-claras-v54.json), [portada-amatsura-sakura-v53.json](portada-amatsura-sakura-v53.json) y [portada-isilme-cyan-v53.json](portada-isilme-cyan-v53.json). Se utilizó la herramienta integrada `image_gen.imagegen`, sin retoque cromático posterior por código.

[Comparar las cubiertas](../previews/portadas-v54.html).

## Material incorporado

### Cuadernos del explorador

Se integra el trabajo del commit local `2793f0e`, con 188 entregas correspondientes a 183 originales distintos:

- 93 de fauna.
- 51 de flora.
- 35 de objetos e instrumentos.
- 4 de lugares y paisajes.

Cada ficha incluye descripción visual, ambientación, contexto y uso narrativo. Las 25 vistas de detalle de ocho láminas reciben identidad, narración y enlaces propios. El lector permite búsqueda, filtros, apertura directa, ficha HTML, BBCode y datos JSON de objetos.

### Archivo decorativo

Se integran 55 originales y 72 vistas individuales. Treinta y seis originales ya pertenecen a los Cuadernos y conservan esas rutas; solo se añaden 19 archivos. Las 53 correspondencias de signos abarcan 26 letras, 19 conceptos y ocho fases lunares. Los créditos y textos de las láminas se conservan.

La Biblioteca y el fragmento para Foroactivo enlazan Heráldica, Decoración y Cuadernos. Bestiario, Medicina y Registro de Armas reciben los accesos contextuales definidos en el maestro.

### Catálogos y conservación

El archivo central pasa a 967 registros: los 943 anteriores de la integración de Cuadernos, los 19 originales decorativos adicionales y las cinco cubiertas aclaradas. El prefijo previo se conserva en su orden. Los 36 originales compartidos no se duplican.

El bestiario regional conserva 330 criaturas en 21 tomos. Los Cuadernos no cambian ese recuento: contienen también variantes, composiciones, flora, objetos y lugares. Se conservan 20 expedientes del suplemento y diez fichas de monturas.

Se retiran dos notas antiguas de producción del texto público de Murciélago de la Mare y Shachihoko. Se corrigen referencias de numeración obsoleta; los otros 328 registros permanecen idénticos. La documentación reconoce como terminados los cinco reemplazos Yūgen anteriores y distingue la cola histórica de ocho revisiones anatómicas.

## Comprobación

- Integridad de Cuadernos: 183 originales, 188 entregas y 25 vistas; hashes y tamaños conservados.
- Integridad decorativa: 55 originales, 72 vistas y 53 correspondencias.
- Pruebas del bestiario: 330 fichas, 21 tomos, nueve libros, suplemento y monturas.
- Catálogo regional sincronizado.
- JavaScript y diferencias Git sin errores de sintaxis o espacios.
- Revisión DOM de Cuadernos: 32 comprobaciones aprobadas con los scripts reales, incluidas vistas, exportaciones, enlaces y respuestas tardías del portapapeles.
- Revisión DOM decorativa: filtros, referencias de glifos, copias, cierre de diálogo y accesos de Biblioteca.

Las comprobaciones DOM no acreditan por sí solas renderizado visual. La comprobación pública del despliegue y de las vistas se documenta por separado después de publicarse esta edición.

## Accesos

- [Bestiario](../../bestiario-preview.html)
- [Galería regional](../../bestiario-galeria.html)
- [Cuadernos](../../cuadernos-explorador.html)
- [Herbario](../../cuadernos-explorador.html?familia=flora)
- [Objetos](../../cuadernos-explorador.html?familia=objetos)
- [Decoración](../../assets/decoracion/)
- [Biblioteca](../../biblioteca/index.html)
