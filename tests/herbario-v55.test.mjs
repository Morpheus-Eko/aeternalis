/* Pruebas de la edición web, sin depender de la red. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const path=file=>new URL('../'+file,import.meta.url);
const read=file=>readFileSync(path(file),'utf8');
const json=file=>JSON.parse(read(file));
const book=json('data/bestiario/manifest.json').herbarium;
const herbs=json('data/codice-salud/compendio.json').herbs;
const flora=json('data/explorador/catalogo.json').recursos.filter(r=>r.familia==='flora');
const exists=file=>assert.ok(existsSync(path(file)),file);

test('La estantería y los seis capítulos coinciden con los catálogos',()=>{
  assert.equal(herbs.length,book.medicinal);
  assert.equal(flora.length,book.studies);
  exists(book.viewer);exists(book.cover);
  const chapterData=read('js/herbario.js').split('const groups=')[1].split('const byId=')[0];
  const groups=vm.runInNewContext(chapterData);
  assert.equal(groups.length,6);
  const ids=Array.from(groups.slice(1)).flatMap(g=>Array.from(g.numbers,n=>'exp-'+String(n).padStart(3,'0')));
  assert.deepEqual(ids.sort(),flora.map(r=>r.id).sort());
  for(const g of groups)assert.ok([...herbs,...flora].some(x=>x.id===g.cover),g.cover);
  for(const f of flora)exists(f.ruta);
});

test('Cada materia dispone de una ilustración propia y una comparación identificada',()=>{
  const crops=new Set(),linked=new Set();
  for(const [i,h] of herbs.entries()){
    assert.equal(h.id,'h-'+String(i+1).padStart(2,'0'));
    const spec=flora.find(f=>f.id===h.fieldStudy.id);
    assert.equal(h.fieldStudy.image,spec.ruta);
    assert.equal(h.fieldStudy.name,spec.nombre);
    linked.add(spec.id);
    const {image,rect,width,height}=h.plate;
    exists(image);exists(h.detail);exists(h.image);
    assert.equal(image,'assets/medicina/herbario-v55/folio-'+(i<8?1:2)+'.webp');
    const [x,y,w,k]=rect;
    assert.ok(x>=0&&y>=0&&w>0&&k>0&&x+w<=width&&y+k<=height);
    assert.equal(Math.floor((x+w/2)*4/width),i%4);
    assert.equal(Math.floor((y+k/2)*2/height),Math.floor(i%8/4));
    crops.add([image,...rect].join('/'));
  }
  assert.equal(crops.size,16);assert.equal(linked.size,16);
});

test('La mesa comparte portadas locales con el Atlas, las colecciones y el Herbario',()=>{
  const desk=read('js/atlas/mesa-cartografica.js');
  const paths=Array.from(desk.matchAll(/'((?:biblioteca\/)?assets\/[^']+\.webp)'/g),m=>m[1]);
  assert.equal(paths.length,5);paths.forEach(exists);
  for(const key of ['mapa','rutas','mar','ciudades','ciudad'])assert.ok(desk.includes("'"+key+"'"));
  assert.match(read('supermapa.html'),/SUPERMAPA_CARGADOR_PARA_FOROACTIVO/);
  assert.match(read('foroactivo/SUPERMAPA_CARGADOR_PARA_FOROACTIVO.js'),/mesa-cartografica\.js/);
  assert.ok(read('biblioteca/index.html').includes(book.viewer));
  assert.ok(read('biblioteca/fragmento-foroactivo.html').includes(book.viewer));
});
