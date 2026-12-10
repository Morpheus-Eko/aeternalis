// Integración de las láminas aportadas: una ficha por criatura, diez libros.
// Ejecutar desde la raíz: node tests/bestiario-avistamientos-v51.test.mjs
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=p=>readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(source(p));
const manifest=json('data/bestiario/manifest.json');
const reference=json('data/bestiario/referencias-v51.json');
const archive=json(manifest.supplement.path);
const regional=manifest.volumes.flatMap(meta=>json(meta.path).creatures);
const all=[...regional,...archive.creatures];
const byId=new Map(all.map(c=>[c.id,c]));
assert.equal(byId.size,all.length,'IDs únicos entre tomos y suplemento');
assert.equal(archive.schema,'aeternalis-bestiario-suplemento-v2');
assert.equal(archive.creatures.length,archive.totalCreatures);
assert.equal(archive.totalCreatures,manifest.supplement.creatures);
assert.equal(Object.keys(manifest.regions).length+Number(!!manifest.supplement)+Number(!!manifest.mounts)+Number(!!manifest.herbarium),10);
for(const book of [manifest.supplement,manifest.mounts,manifest.herbarium]){
  assert.ok(existsSync(path.join(root,book.cover)),book.cover);
  assert.ok(existsSync(path.join(root,book.viewer)),book.viewer);
}
const mounts=JSON.parse(source('js/monturas/libro.js').match(/const MOUNTS\s*=\s*(\[[\s\S]*?\]);/)[1]);
assert.equal(mounts.length,manifest.mounts.count);
assert.ok(source('js/monturas/libro.js').includes(manifest.mounts.cover));
assert.ok(source('css/monturas-libro.css').includes(manifest.mounts.cover));

for(const c of archive.creatures){
  assert.equal(c.certainty,'Avistamiento no corroborado',c.id);
  assert.ok(!Object.hasOwn(c,'stats')&&!Object.hasOwn(c,'speed'),c.id+' sin estadísticas confirmadas');
  assert.ok(c.testimonies.length>=2,c.id+' testimonios independientes');
  assert.equal(new Set(c.testimonies.map(t=>t.witness)).size,c.testimonies.length,c.id+' testigos distintos');
  for(const t of c.testimonies)assert.ok(t.witness&&t.quote&&t.context,c.id+' atribución completa');
  for(const field of ['appearance','behavior','properties','danger','habitat','size','archiveNote'])assert.ok(c[field]?.trim(),c.id+' '+field);
  assert.ok(c.evidence.length>=2&&c.contradictions.length>=2,c.id+' límites de la evidencia');
  assert.ok(existsSync(path.join(root,c.image)),c.id+' imagen');
}

const referencedKeys=new Map();
for(const c of all)for(const key of c.visualReferenceKeys||[]){
  assert.ok(!referencedKeys.has(key),'Panel asignado a más de una criatura: '+key);
  referencedKeys.set(key,c.id);
}
let panels=0;
const regionalIds=new Set(),supplementIds=new Set();
for(const f of reference.files){
  const bytes=readFileSync(path.join(root,f.dest));
  assert.equal(bytes.length,f.bytes,'Original íntegro: '+f.dest);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,'Original sin alteraciones: '+f.dest);
  for(const panel of f.panels){
    panels++;
    assert.equal(referencedKeys.get(panel.key),panel.creatureId,panel.key+' incorporado individualmente');
    const creature=byId.get(panel.creatureId);
    assert.ok(creature,panel.creatureId);
    const plates=[{image:creature.image,region:creature.imageRegion,credit:creature.imageCredit},...(creature.illustrations||[])];
    const plate=plates.find(p=>p.image===f.dest&&JSON.stringify(p.region)===JSON.stringify(panel.imageRegion));
    assert.ok(plate,panel.key+' visible en la ficha mediante su propio encuadre');
    if(panel.credit)assert.equal(plate.credit,panel.credit,panel.key+' crédito visible');
    if(f.panels.length>1)assert.ok(panel.imageRegion,panel.key+' aislado de los otros paneles');
    if(panel.imageRegion){
      const r=panel.imageRegion;
      assert.ok(Object.values(r).every(Number.isFinite),panel.key+' coordenadas finitas');
      assert.ok(r.x>=0&&r.y>=0&&r.width>0&&r.height>0,panel.key+' encuadre positivo');
      assert.equal(r.sourceWidth,f.width);assert.equal(r.sourceHeight,f.height);
      assert.ok(r.x+r.width<=f.width&&r.y+r.height<=f.height,panel.key+' dentro del original');
    }
    (panel.collection==='regional'?regionalIds:supplementIds).add(panel.creatureId);
  }
}
assert.equal(reference.files.length,reference.originalCount);
assert.equal(panels,reference.individualViews);
assert.equal(referencedKeys.size,panels,'Ningún panel añadido al margen del inventario');
assert.equal(regionalIds.size,reference.regionalAdditions);
assert.equal(supplementIds.size,reference.supplementNewFromUploads+reference.existingSupplementMatches);
assert.equal(regionalIds.size+supplementIds.size,reference.creatureGroups);
for(const id of regionalIds){
  const c=byId.get(id);
  assert.equal(c.facts.length,6,id+' ficha naturalista');
  assert.ok(c.blocks.filter(b=>b.type==='p').length>=5,id+' historia natural desarrollada');
  assert.ok(c.explorerNote?.trim(),id+' nota de campo');
}

// Ejecuta las funciones de producción: una región inválida nunca revela un collage.
const motor=source('js/bestiario/motor.js');
function extract(text,name){
  const match=text.match(new RegExp('function '+name+'\\([^]*?\\n[ \\t]*\\}(?=\\r?\\n|$)'));
  assert.ok(match,'Función de producción '+name);return match[0];
}
for(const file of ['js/bestiario/motor.js','js/bestiario/suplemento.js','js/bestiario/galeria.js']){
  const fn=vm.runInNewContext('('+extract(source(file),'panelRegion')+')');
  assert.equal(fn(undefined),null);
  for(const bad of [null,{},'panel',{x:-1,y:0,width:10,height:10,sourceWidth:100,sourceHeight:100},{x:90,y:0,width:11,height:10,sourceWidth:100,sourceHeight:100}])assert.equal(fn(bad),false,file);
  for(const f of reference.files)for(const p of f.panels)if(p.imageRegion)assert.ok(fn(p.imageRegion),p.key+' '+file);
}
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const context=vm.createContext({BESTIARY_CONFIG:manifest,REGION:manifest.regions,REGION_KEYS:Object.keys(manifest.regions),totalRegion:key=>manifest.regions[key].creatures,escapeHtml,cdnPath:p=>p,assetTag:(p,cls,alt)=>'<img class="'+cls+'" src="'+escapeHtml(p)+'" alt="'+escapeHtml(alt)+'">'});
vm.runInContext(extract(motor,'renderShelf'),context);
const shelf=vm.runInContext('renderShelf()',context);
assert.equal((shelf.match(/class="aeb-region-card/g)||[]).length,10);
assert.ok(shelf.indexOf('aeb-supplement-card')<shelf.indexOf('aeb-mounts-card'),'Monturas es el noveno libro');
assert.ok(shelf.indexOf('aeb-herbarium-card')>shelf.indexOf('aeb-mounts-card')&&shelf.includes(manifest.herbarium.viewer));
assert.ok(shelf.includes(manifest.supplement.viewer)&&shelf.includes(manifest.mounts.viewer));

console.log(JSON.stringify({ok:true,books:10,regionalCreatures:regional.length,archiveDossiers:archive.totalCreatures,mounts:mounts.length,originals:reference.originalCount,individualViews:panels,newRegionalSpecies:regionalIds.size,matchedDossiers:supplementIds.size},null,2));
