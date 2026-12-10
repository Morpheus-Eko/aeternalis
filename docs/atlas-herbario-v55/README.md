# Mesa de cartografía y Herbario de Aeternalis

## Supermapa

![Mesa con las cubiertas de caminos, el atlas y la carta náutica](mesa.jpg)

Las tres cubiertas abren el atlas terrestre, el planificador de viajes y la carta náutica. El botón **Menú** permite volver a la mesa sin perder el encuadre. La [vista para teléfono](mesa-movil.jpg) dispone los libros en vertical.

La dirección de entrada es `supermapa.html`. Los enlaces con `?vista=mapa`, `?vista=rutas`, `?vista=mar`, `?vista=ciudades` o `?ciudad=place-059` abren directamente la vista elegida. Se mantienen `?naval=1` y los accesos de edición.

![Índice del atlas con escudos y búsqueda por territorio](ciudades.jpg)

Las 117 localidades abiertas al público tienen un sello y una lámina propios. Los 17 blasones de Bergheim conservan su asignación. Los otros 100 emblemas vienen del archivo heráldico. Los motivos nuevos acompañan las crónicas como ilustraciones. La pestaña **Sello y lámina** reúne el detalle, la glosa y los originales. El Códex y el Supermapa consultan la misma tabla de correspondencias.

## Libro independiente

![Herbario abierto en la tabla de materias](herbario.jpg)

El Herbario se abre desde la Biblioteca o como décima encuadernación de la estantería del Bestiario. Las 330 criaturas regionales siguen en sus 21 tomos. El nuevo libro reúne 51 láminas de campo y 16 fichas de la botica. La cinta recuerda la página en el navegador del lector.

![Candelaria de veta en la ficha medicinal del Herbario](candelaria.jpg)

Las hierbas tienen una ilustración propia en dos pliegos de ocho motivos. Cada ficha enlaza otra especie de los Cuadernos para comparar sus rasgos y lleva a su folio del Códice Médico. Por ejemplo, `herbario.html#h-11` abre Candelaria de veta y `herbario.html#exp-081` muestra la Sombrilla del nácar húmedo. Los grabados históricos quedan disponibles en el Códice Médico.

## Integración

El cargador maestro 1.11.0 detecta los contenedores de Foroactivo ya instalados. El Herbario tiene página propia en `herbario.html`. Los enlaces públicos de la Biblioteca, el Supermapa y Medicina continúan apuntando a la edición servida por GitHub Pages. Las capturas de esta revisión corresponden a Chromium con los archivos de la rama.
