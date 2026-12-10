# Corrección de rastros e iconografía — v49.1

Durante la revisión publicada de Isilme se detectó una huella de oso en la ficha del Ciervo de la Corteza Plateada. La selección de adornos tenía dos causas independientes: grupos de iconos que mezclaban anatomías y expresiones regulares que examinaban toda la ficha, incluidas dieta, hábitat y palabras parcialmente coincidentes.

Esto también asignaba plumas al Lince del Arco Blanco por alimentarse de aves; iconos de ave al Escarabajo de Nácar por la palabra «suave»; caparazón de insecto al armiño por su dieta; y atributos acuáticos a la marmota por el fragmento «mar». Los murciélagos estaban incluidos expresamente entre las aves.

## Comportamiento corregido

La selección utiliza primero el tipo estructurado de la ilustración y, para las fichas antiguas, información taxonómica delimitada. La dieta, la distribución y los demás datos de contexto no determinan los símbolos anatómicos.

Se muestran únicamente los iconos que tienen una correspondencia conocida con la criatura. La cantidad puede variar: una corza o un carnero pueden tener un solo símbolo de pelaje, mientras que un felino puede usar el cráneo, la garra y el pelaje. La huella de oso queda reservada a osos confirmados y la garra de cuervo a córvidos.

Cuando el catálogo no contiene un símbolo adecuado, se omiten la fila y su leyenda. La interfaz no añade huellas, materiales o piedras rúnicas para completar tres posiciones.

## Alcance y verificación

La corrección afecta al motor común de los 21 tomos. Se conservan las 277 criaturas y las 38 pinturas publicadas en v49; Isilme mantiene sus 41 fichas pictóricas.

- `node tests/bestiario-rastros.test.mjs` comprueba la selección sobre fichas reales y los casos que causaban las asignaciones erróneas.
- `node tests/bestiario-v3.test.mjs` comprueba el inventario de criaturas, tomos y recursos.
- `node scripts/sincronizar_catalogo_bestiario.mjs --check` comprueba la correspondencia con Biblioteca.
- La revisión del manifiesto cambia para que el cargador solicite la nueva versión del motor.
