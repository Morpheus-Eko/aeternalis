// Desde la raíz del repositorio, node --test tests/supermapa-arte-ciudades-v55.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const file=path=>readFile(new URL('../'+path,import.meta.url));
const json=async path=>JSON.parse(await file(path));
const manifest=await json('data/atlas/manifest.json');
const { files }=manifest;
const [art,civic,shields,decoration,explorer,bergheim,...groups]=await Promise.all([
  files.cityArt,files.civic,'assets/heraldica/catalogo.json','assets/decoracion/catalogo.json',
  'data/explorador/catalogo.json','assets/codice/heraldica/bergheim/catalogo.json',...files.locations
].map(json));
const visible=groups.flat().filter(p=>!p.atlasArchiveReason);
const originals=new Map([shields,decoration,explorer].flatMap(c=>c.recursos.map(r=>[r.id,r])));
const views=new Map(shields.vistas.map(v=>[v.id,v]));
const places=Object.values(art.places);

test('El índice abarca las localidades visibles y excluye los puntos archivados',()=>{
  assert.equal(art.schema,'aeternalis-arte-ciudades-v1');
  assert.equal(visible.length,117);
  assert.deepEqual(Object.keys(art.places).sort(),visible.map(p=>p.id).sort());
  for(const p of visible){
    const entry=art.places[p.id];
    assert.equal(entry.name,p.name,p.id);
    assert.match(entry.accent,/^#[0-9a-f]{6}$/i);
    assert.ok(entry.realm&&entry.note,p.id);
  }
});

test('Un sello y una lámina por entrada, sin reutilizar variantes ni incluir láminas heráldicas completas',()=>{
  assert.equal(new Set(places.map(p=>p.seal.id)).size,visible.length);
  assert.equal(new Set(places.map(p=>p.plate.path)).size,visible.length);
  assert.equal(places.filter(p=>p.seal.rect).length,24);
  for(const entry of places){
    assert.match(entry.seal.id,/^(her-|bergheim-)/);
    assert.match(entry.plate.id,/^(exp-|dec-)/);
    for(const asset of [entry.seal,entry.plate]){
      if(asset.id.startsWith('bergheim-'))continue;
      const view=views.get(asset.id);
      const resource=originals.get(view?.recurso||asset.id);
      assert.ok(resource&&!resource.varianteDe,asset.id);
      assert.equal(asset.name,(view||resource).nombre);
      assert.equal(asset.path,resource.ruta);
      assert.deepEqual([asset.width,asset.height],resource.dimensiones);
      assert.deepEqual(asset.rect,view?.rect);
      if(resource.compuesto&&asset===entry.seal)assert.ok(view);
      if(view){
        const [x,y,w,h]=asset.rect;
        assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=asset.width&&y+h<=asset.height,asset.id);
      }
    }
  }
});

test('Originales íntegros y rutas compatibles con los enlaces públicos del Atlas', async()=>{
  const filesByPath=new Map();
  for(const {seal,plate} of places){
    for(const asset of [seal,plate])filesByPath.set(asset.path,asset);
  }
  await Promise.all([...filesByPath].map(async ([path,asset])=>{
    assert.match(path,/^assets\/(explorador|heraldica|decoracion|codice\/heraldica\/bergheim)\/[a-z0-9_./-]+\.(webp|png)$/);
    assert.ok(!path.includes('..'));
    const bytes=await file(path);
    if(asset.id.startsWith('bergheim-')){
      assert.equal(bytes.subarray(12,16).toString(),'VP8X');
      assert.equal(asset.width,bytes.readUIntLE(24,3)+1);
      assert.equal(asset.height,bytes.readUIntLE(27,3)+1);
    }else{
      const resource=originals.get(views.get(asset.id)?.recurso||asset.id);
      assert.equal(createHash('sha256').update(bytes).digest('hex'),resource.sha256,path);
    }
  }));
});

test('Permanecen los diecisiete blasones de Bergheim y los motivos locales reconocibles',()=>{
  const held=visible.filter(p=>art.places[p.id].seal.id.startsWith('bergheim-'));
  assert.equal(held.length,17);
  assert.deepEqual(held.map(p=>art.places[p.id].seal.path).sort(),bergheim.assets.map(a=>a.webp).sort());
  for(const p of held){
    const {seal}=art.places[p.id];
    assert.equal(seal.name,civic[p.id].heraldry.name);
    assert.ok(civic[p.id].heraldry.image.endsWith('/'+seal.path));
  }
  for(const [id,motif] of [['059',/Árbol dorado/],['048',/Búho/],['063',/kraken/],['097',/Rueda/],['054',/Luna/],['051',/sol dorado/]]){
    assert.match(art.places['place-'+id].seal.name,motif);
  }
});
