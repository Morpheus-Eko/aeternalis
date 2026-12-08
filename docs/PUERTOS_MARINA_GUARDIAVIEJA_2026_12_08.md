# Carta Náutica de Isla Zafiro · Marina y Guardiavieja

**Fecha:** 8 de diciembre de 2026  
**Destino:** foro Aeternalis, Supermapa Leaflet y Carta Náutica v3.9.7.

## Puertos integrados

**Marina** (`place-055`, coordenada lógica 1200,805) conserva su identidad como puerto comercial de Isla Zafiro — Sur. Su ramal local se conecta a la red marítima cian mediante dos hexágonos de mar y alcanza directamente **Puerto de la Luna** (`place-054`) por una ruta de **2 enlaces hexagonales navegables**. La ruta puede recorrerse en los dos sentidos y figura como conexión costera próxima.

**Guardiavieja** (`place-057`, 1320,738) conserva su condición de fortín que protege el Estrecho Almíbar con una pequeña flota. Su marcador enlaza con el corredor cian previamente trazado mediante un ramal de aproximadamente **8,75 píxeles**. Como la zona del estrecho es estrecha para la cuadrícula de 9,3333 píxeles de radio, no se crean hexágonos ficticios ni se habilita un paso sobre tierra.

**Puerto Miel y Bosquemiel no forman parte de esta modificación.** El segundo nombre fue una confusión aclarada por el autor. No se crearon localidades, polígonos, puertos ni marcadores adicionales.

## Conectividad

Los dos accesos comparten la red del sector sur de Isla Zafiro, sobre la misma componente del grafo cian de 100 aristas. Desde esta componente existen enlaces con Puerto de la Luna, Puerto del Sol, Bahía Coral, Puerto Volker y Puerto Elizabeth. La ruta directa Marina–Puerto de la Luna utiliza la máscara roja de agua, cuya conectividad fue comprobada en los hexágonos:

`[85,7] → [85,6] → [86,5]`

Los segmentos se verificaron por la máscara navegable existente: las dos aristas están habilitadas y los hexágonos son de mar. La vinculación corta de Guardiavieja usa el corredor cian que pasa junto al marcador; no se ha afirmado que el tramo estrecho esté representado por celdas de la máscara roja.

## Implementación

- Datos: [accesos-marina-guardiavieja-v01.json](../data/atlas/naval/accesos-marina-guardiavieja-v01.json).
- Catálogo de escalas: [puertos.json](../data/atlas/naval/puertos.json).
- Motor: [supermapa-naval.js](../js/supermapa-naval.js).
- [Vista previa de Carta Náutica](https://morpheus-eko.github.io/aeternalis/supermapa-naval-preview.html?naval=1).
- Herramienta de verificación: [verificar-costa.js](../scripts/naval/verificar-costa.js).

La Carta mantiene los 100 tramos y 90 nodos de su red cian original; los accesos se incorporan por puntos proyectados sobre las aristas existentes. La capa dibuja sus ramales, hace visibles las escalas cercanas y calcula las rutas en ambas direcciones hasta los marcadores.

## Integridad y pruebas

- Dos localidades preexistentes: identificadores `place-055` y `place-057`; posiciones inalteradas.
- Puerto de la Luna: `place-054`; acceso local de Marina por 2 hexágonos.
- 4.851 celdas marinas originales; sin reescritura de la máscara roja.
- 100 aristas cian, 90 nodos, 2 componentes originales; sin modificación.
- Las cinco escalas Puerto de la Luna, Puerto del Sol, Bahía Coral, Puerto Volker y Puerto Elizabeth pertenecen a la misma componente que Marina y Guardiavieja.
- No se modifica `data/atlas/caminos.json`, la geometría terrestre ni Kraken.
- Las comprobaciones de sintaxis y conectividad son programáticas; la visualización final en Foroactivo debe comprobarse mediante el cargador del Supermapa.

La ruta se publica al actualizarse GitHub Pages y cargar la versión 3.9.7 del módulo naval.
