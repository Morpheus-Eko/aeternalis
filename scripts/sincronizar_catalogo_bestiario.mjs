// Reconstruye el catálogo de Biblioteca desde los mismos tomos que lee el códice.
// Uso: node scripts/sincronizar_catalogo_bestiario.mjs [--check]
import {readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(readFileSync(path.join(root, relative), 'utf8'));
const manifest = read('data/bestiario/manifest.json');
const target = 'biblioteca/data/catalogos/bestiario-regional.json';
const catalog = read(target);
const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ids = new Set();
const creatures = manifest.volumes.flatMap(meta => {
  const book = read(meta.path);
  if (book.region !== meta.region || book.volume !== meta.volume || book.creatures.length !== meta.creatures) {
    throw Error('Tomo inconsistente: ' + meta.path);
  }
  return book.creatures.map(creature => {
    if (ids.has(creature.id)) throw Error('ID repetido: ' + creature.id);
    ids.add(creature.id);
    const habitat = creature.facts.find(([key]) => /^(distribucion|habitat|habitat y distribucion|territorio)$/.test(normalize(key)));
    if (!habitat) throw Error('Falta distribución de ' + creature.id);
    return {
      id: creature.id,
      name: creature.name,
      region: meta.region,
      volume: meta.volume,
      habitatClass: creature.habitatClass,
      habitat: habitat[1],
      source: 'https://github.com/Morpheus-Eko/aeternalis/blob/main/' + meta.path,
      number: creature.number
    };
  });
});
if (creatures.length !== manifest.totalCreatures) throw Error('Recuento incompatible con el manifiesto');
if (process.argv.includes('--check')) {
  if (JSON.stringify(catalog.creatures) !== JSON.stringify(creatures)) throw Error('El catálogo necesita sincronización');
  console.log('Catálogo sincronizado: ' + creatures.length + ' criaturas.');
} else {
  catalog.version = '0.4.4';
  catalog.creatures = creatures;
  writeFileSync(path.join(root, target), JSON.stringify(catalog, null, 2) + '\n');
  console.log('Catálogo actualizado: ' + creatures.length + ' criaturas.');
}
