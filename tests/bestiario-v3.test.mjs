// Aeternalis — verificación reproducible del Bestiario V3.
// Ejecutar desde la raíz: node tests/bestiario-v3.test.mjs
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const json=p=>JSON.parse(readFileSync(path.join(root,p),'utf8'));
const manifest=json('data/bestiario/manifest.json');
assert.equal(manifest.schema,'aeternalis-bestiario-v3');
const areas=['terrestres','aereas','acuaticas'],regionNames=Object.keys(manifest.regions);
assert.equal(regionNames.length,7);
assert.equal(manifest.totalVolumes,21);
assert.equal(manifest.volumes.length,21);
let total=0;const names=new Set(),ids=new Set(),distribution={};
for(const region of regionNames){
 const volumes=manifest.volumes.filter(v=>v.region===region).sort((a,b)=>a.volume-b.volume);
 assert.deepEqual(volumes.map(v=>v.volume),[1,2,3],region);
 assert.deepEqual(volumes.map(v=>v.habitat),areas,region);
 let number=0;distribution[region]=[];
 for(const meta of volumes){
  const book=json(meta.path);
  assert.equal(book.region,region);
  assert.equal(book.volume,meta.volume);
  assert.equal(book.habitatClass,meta.habitat);
  assert.equal(book.creatures.length,meta.creatures);
  distribution[region].push(meta.creatures);
  for(const creature of book.creatures){
   assert.equal(creature.number,++number,creature.id);
   assert.equal(creature.habitatClass,meta.habitat,creature.id);
   assert.ok(creature.id&&creature.name,meta.path);
   assert.ok(!ids.has(creature.id),'ID repetido: '+creature.id);
   ids.add(creature.id);
   const key=creature.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
   assert.ok(!names.has(key),'Nombre repetido: '+creature.name);
   names.add(key);
   assert.ok(creature.explorerNote?.trim(),'Nota ausente: '+creature.name);
   assert.ok(creature.blocks?.some(b=>b.type==='p'),'Historia natural vacía: '+creature.name);
   assert.ok(creature.image||creature.imgurId,'Lámina ausente: '+creature.name);
   if(creature.image){
    const relative=creature.image.replace(/^https:\/\/morpheus-eko\.github\.io\/aeternalis\//,'');
    assert.ok(existsSync(path.join(root,relative)),'Falta archivo: '+relative);
   }
   total++;
  }
 }
 assert.equal(number,manifest.regions[region].creatures,region);
 for(const suffix of ['portada.svg','paginas.svg','sello.svg','nav-anterior.svg','nav-siguiente.svg','ornamento-terrestres.svg','ornamento-aereas.svg','ornamento-acuaticas.svg']){
  if(region!=='bergheim'&&region!=='yugen')assert.ok(existsSync(path.join(root,'assets/bestiario',region,suffix)),region+'/'+suffix);
 }
}
assert.equal(total,manifest.totalCreatures);
assert.ok(manifest.regions.bergheim.creatures>manifest.regions.yugen.creatures);
assert.ok(!existsSync(path.join(root,'data/bestiario/bergheim/tomo-4.json')));
assert.ok(!existsSync(path.join(root,'data/bestiario/yugen/tomo-4.json')));
const catalog=json('biblioteca/data/catalogos/bestiario-regional.json');
assert.equal(catalog.creatures.length,total,'Catálogo de Biblioteca desactualizado');
console.log(JSON.stringify({ok:true,total,volumes:manifest.totalVolumes,regions:distribution},null,2));
