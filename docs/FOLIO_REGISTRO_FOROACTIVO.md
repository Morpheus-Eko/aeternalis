# Registro de Armas y Dignidades · Aeternalis v1.0

## Objetivo
Folio de estilo **heráldico, militar y nobiliario** que reutiliza los recursos ya alojados en el repositorio. Incluye cuatro páginas: filiación, atributos, armería y pertenencias/distinciones. En escritorio se muestran dos páginas enfrentadas; en móvil se muestra **una por vez**. No añade barras de vida, defensa, estadísticas inventadas ni cambios de reglas.

**Vista previa**: [folio-registro-preview.html](../folio-registro-preview.html) (los nombres, atributos y pertenencias de la maqueta son **ficticios**).

## Archivos

- `js/folio/registro.js`: renderizado, páginas, filtros, fichas, acceso por botón y API pública.
- `css/folio-registro.css`: ornamentación encapsulada, responsive y modal.
- `folio-registro-preview.html`: prueba artística con datos ficticios.
- `foroactivo/HTML_FOLIO_REGISTRO_PEGAR.html`: contenedor para una página o tema.
- `foroactivo/BOTON_FOLIO_PERFIL.html`: botón opcional para la plantilla del perfil.
- `js/aeternalis-maestro.js` y `data/sistemas/maestro.json`: detección y arranque automático.

El módulo se activa **solo** cuando detecta `#ae-folio-registro` o `[data-ae-folio-open]`. El JavaScript maestro debe estar ya instalado en Foroactivo. No instalar otros cargadores para esta funcionalidad.

## Montaje

### Opción A: página independiente (sin alterar plantillas)
Crear una página HTML o un tema de Foroactivo y pegar el contenido de `foroactivo/HTML_FOLIO_REGISTRO_PEGAR.html`. El cargador maestro descargará automáticamente los recursos. Sin una fuente de datos el folio presenta campos vacíos (es el comportamiento correcto, no un personaje ficticio).

### Opción B: botón en perfil (requiere modificación de plantilla Foroactivo)
Insertar `foroactivo/BOTON_FOLIO_PERFIL.html` en la plantilla correspondiente al perfil. Cuando se pulse, el visor creará una ventana de folio modal y trasladará el foco al libro. La posición concreta del botón debe elegirse y comprobarse en la skin activa. **Cambiar GitHub no instala el botón ni lee por sí solo campos RPG de un perfil**.

### Datos reales: interfaz explícita
Aeternalis sirve únicamente archivos estáticos desde GitHub Pages. El JavaScript en el navegador **no tiene permisos para leer o escribir por sí mismo** todos los campos RPG de los usuarios de Foroactivo; se necesita una integración de plantilla o un adaptador que aporte los datos del personaje público visitado.

Antes de cargar el visor, definir `window.AeternalisFolioData` como objeto o función que devuelva el siguiente formato. También se admite un elemento `<script type="application/json" id="ae-folio-datos">` si la página y la configuración del foro permiten publicarlo.

```js
window.AeternalisFolioData = {
  identidad: {
    nombre: "Nombre de personaje", titulo: "", raza: "",
    casa: "", origen: "", reino: "", orden: "", oficio: "",
    lema: "", retrato: "https://...", blason: "https://..."
  },
  // Nueve atributos canónicos; tres semifijos.
  stats: {FUE:null,VIT:null,AGI:null,DES:null,SIG:null,PER:null,CAR:null,INT:null,MAG:null,
          SUE:null,VOL:null,LOC:null},
  equipo: {
    arma_principal: {id:"espada1",nombre:"Nombre del arma",imagen:"https://...",
      categoria:"armas",cantidad:1,descripcion:"Descripción",ranura:"arma_principal"}
  },
  inventario: [
    {id:"objeto1",nombre:"Objeto",categoria:"armas",cantidad:1,
      imagen:"https://...",descripcion:"Descripción",ranura:"arma_principal"}
  ],
  honores: [], // Solo medallas efectivamente concedidas.
  montura: null // Objeto opcional con nombre e imagen.
};
```

Las categorías disponibles para filtros son `armas`, `vestiduras`, `reliquias`, `arcanos`, `materiales`, `documentos`, `otros`. Los objetos con categorías personalizadas aparecerán en **Todos** y **Otros**. Hay doce ranuras ilustradas de presentación; sus nombres no deben interpretarse como nuevas reglas RPG.

**API de actualización** para un adaptador conectado a datos reales:

```js
window.AeternalisRegistroArmasV1.update(datosNormalizados);
window.AeternalisRegistroArmasV1.open(); // Abre el modal si se instaló con botón.
```

### Persistencia e integridad
El módulo es de **solo lectura** en Foroactivo. La maqueta de GitHub Pages permite probar una asignación de equipo temporalmente, sin guardar ni enviar cambios. No existe endpoint de escritura implementado; **no se debe decir a los jugadores que el inventario se ha guardado**. En una segunda etapa, cuando se verifiquen los campos RPG reales y permisos, se podrá definir un adaptador de lectura y, si el foro lo permite, una vía autorizada de edición. Nunca guardar privilegios, fichas privadas ni datos personales en el repositorio público.

Las clasificaciones de atributos coinciden con el Grimorio: Mediocre (0–9), Normal (10–19), Sobresaliente (20–39), Prodigioso (40–69) y Legendario (70+). SIG es **Sigilio**. LOC no se presenta como salud: es la estadística del reglamento.

## Recursos artísticos utilizados

- `assets/codex/esquinas/bronce_*.webp`, `assets/codex/estandartes/*.webp` y `assets/codex/sellos/*.webp`.
- `assets/codex/texturas/cuero_oscuro_01.webp`, `biblioteca/assets/ui/pergamino-envejecido.webp`.
- `assets/brujula/01-brujula/02-brujula-arcana-transparente-1200.webp`.
- `assets/grimorio/03-iconos-atributos/*.webp` y `assets/grimorio/04-ornamentos/separador-filigrana.webp`.
- `assets/codex/armamento/espadas/*`, `assets/codex/armamento/escudos/*`, `assets/codex/esculturas/*` y `assets/codex/objetos/*`.

Las ilustraciones culturales utilizadas cuando falta un retrato son **decorativas**, no se presentan como imágenes oficiales de los personajes. Cada raza podrá recibir una variante cromática posteriormente.

## Comprobaciones antes de activar el perfil público

1. Validar la vista previa en escritorio (dos páginas) y móvil (cuatro páginas de lectura individual).
2. Comprobar carga de imágenes y ausencia de desplazamiento vertical dentro de cada folio.
3. Probar navegación, filtros y fichas de objetos, pulsación fuera y tecla Escape para cerrar.
4. Comprobar un perfil de prueba con los campos RPG reales, y que los perfiles ajenos no puedan alterarse.
5. Solo después, instalar el botón en la plantilla del perfil. El antiguo perfil y los demás módulos permanecen intactos.

**Reversión:** retirar el botón o contenedor y cambiar `modules.folio` a `false` en `data/sistemas/maestro.json`; no altera fichas guardadas.
