// Integridad del lote visual y de su incorporación al archivo de Aeternalis.
// node tests/cuadernos-explorador.test.mjs
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const json=p=>JSON.parse(readFileSync(path.join(root,p),'utf8'));
const catalog=json('data/explorador/catalogo.json'),delivery=json('data/explorador/entregas-v53.json');
const central=json('assets/catalogo.json'),master=json('data/sistemas/maestro.json');
assert.equal(catalog.schema,'aeternalis-cuadernos-v1');
assert.equal(delivery.total,188,'Cobertura del lote entregado');
assert.equal(delivery.entregas.length,188);
assert.equal(catalog.totales.originales,catalog.recursos.length);
assert.equal(catalog.totales.entregas,188);
assert.equal(catalog.totales.duplicadosExactos,5);
assert.equal(new Set(catalog.recursos.map(r=>r.id)).size,catalog.recursos.length);
assert.equal(new Set(catalog.recursos.map(r=>r.sha256)).size,catalog.recursos.length);
const familyCounts={},byId=new Map(catalog.recursos.map(r=>[r.id,r]));
let views=0,totalBytes=0;
for(const r of catalog.recursos){
  assert.match(r.id,/^exp-\d{3}$/);
  assert.ok(['fauna','flora','objetos','lugares'].includes(r.familia));
  familyCounts[r.familia]=(familyCounts[r.familia]||0)+1;
  for(const key of ['nombre','tipo','descripcionVisual','ambientacion','usoNarrativo','contexto'])assert.ok(typeof r[key]==='string'&&r[key].trim(),r.id+' '+key);
  assert.ok(r.motivos.length>=3&&r.paleta.length>=2,r.id+' índices de búsqueda');
  assert.match(r.ruta,/^assets\/explorador\/(fauna|flora|objetos|lugares)\/exp-\d{3}\.(webp|png|jpe?g)$/);
  const bytes=readFileSync(path.join(root,r.ruta));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256,r.id+' original conservado');
  assert.equal(bytes.length,r.peso_bytes,r.id+' tamaño original');totalBytes+=bytes.length;
  assert.ok(r.dimensiones.length===2&&r.dimensiones.every(v=>Number.isInteger(v)&&v>0));
  for(const source of r.fuentes){assert.equal(source.sha256,r.sha256,r.id+' fuente');assert.equal(source.peso_bytes,r.peso_bytes);}
  if(r.varianteDe){assert.ok(byId.has(r.varianteDe));assert.notEqual(r.id,r.varianteDe);assert.notEqual(r.sha256,byId.get(r.varianteDe).sha256);}
  for(const view of r.vistas){
    const [x,y,w,h]=view.rect,[sw,sh]=r.dimensiones;
    assert.ok(view.nombre&&view.rect.length===4&&view.rect.every(Number.isFinite));
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=sw&&y+h<=sh,r.id+' encuadre');views++;
  }
  const indexed=central.recursos.find(a=>a.id===r.id);assert.ok(indexed,r.id+' catálogo general');
  assert.equal(indexed.ruta,r.ruta);assert.equal(indexed.sha256,r.sha256);assert.equal(indexed.subcategoria,r.familia);
}
assert.deepEqual(familyCounts,catalog.totalesPorFamilia);
assert.equal(views,catalog.totales.vistas);
for(const d of delivery.entregas){const r=byId.get(d.recurso);assert.ok(r);assert.equal(r.sha256,d.sha256);assert.ok(r.fuentes.some(f=>f.archivo===d.archivo));}
assert.equal(delivery.entregas.filter(d=>d.duplicadoExacto).length,5);
for(const id of catalog.destacados)assert.ok(byId.has(id));
assert.equal(central.total,central.recursos.length);
assert.equal(master.modules.cuadernos,true);assert.equal(master.modules.cuadernosEnlaces,true);assert.equal(master.modules.cuadernosFichas,true);
for(const p of ['cuadernos-explorador.html','css/cuadernos-explorador.css','js/explorador/cuadernos.js','js/explorador/enlaces.js','foroactivo/HTML_CUADERNOS_EXPLORADOR.html'])assert.ok(existsSync(path.join(root,p)));
assert.equal(json('data/bestiario/manifest.json').totalCreatures,330,'Fichas regionales conservadas');
assert.equal(json('data/bestiario/suplemento-general.json').creatures.length,20,'Expedientes previos conservados');
assert.equal(json('assets/heraldica/catalogo.json').recursos.length,128,'Heráldica previa conservada');
console.log(JSON.stringify({ok:true,originales:catalog.recursos.length,entregas:delivery.total,familias:familyCounts,vistas:views,bytes:totalBytes,archivoGeneral:central.total},null,2));
