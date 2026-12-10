// Regresiones sobre la función de producción y las fichas canónicas.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(readFileSync(path.join(root,p),'utf8'));
const source=readFileSync(path.join(root,'js/bestiario/motor.js'),'utf8');
const functionSource=source.match(/function chooseTrophies\(spec\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(functionSource,'No se encontró la función de producción');
const choose=vm.runInNewContext('('+functionSource+')');
const select=spec=>Array.from(choose(spec));
const manifest=read('data/bestiario/manifest.json');
const creatures=manifest.volumes.flatMap(v=>read(v.path).creatures);
const assets=read('data/bestiario/assets.json');
const byId=new Map(creatures.map(c=>[c.id,c]));
const cases=[
 ['elfos-01',[27,35]], // Ciervo: astas y pelaje, sin huella de oso.
 ['elfos-03',[35]], // Corza: sin astas.
 ['elfos-06',[35]], // Carnero: cuernos distintos de las astas del ciervo.
 ['elfos-07',[26,31,35]], // Lince que se alimenta de aves.
 ['elfos-09',[35]], // Armiño que se alimenta de insectos.
 ['elfos-10',[]], // La concha del catálogo no representa una tortuga.
 ['elfos-11',[25,35]],
 ['elfos-12',[37]], // «Azul suave» no puede convertirlo en ave.
 ['elfos-15',[28,33]],
 ['elfos-18',[]], // Un élitro de escarabajo no corresponde a una abeja.
 ['elfos-22',[]], // Los escudos de esturión no son escamas solapadas.
 ['elfos-37',[]], // La concha tampoco representa un cangrejo.
 ['elfos-40',[35]], // Mamífero quiróptero, no ave.
 ['elfos-41',[]], // Lamprea sin escamas ni aletas pares.
 ['enanos-02',[]], // «Musculoso» no implica oso.
 ['enanos-04',[35]], // «Marmota» no implica mar.
 ['enanos-17',[35]],
 ['enanos-18',[33,32]],
 ['amarant-27',[]],
 ['amarant-28',[]], // Bagre sin escamas.
 ['bergheim-04',[25,35]], // Ficha antigua sin illustrationKind.
 ['bergheim-05',[40,35,31]],
 ['bergheim-06',[40,35,31]],
 ['humanos-66',[40,35,31]]
];
for(const [id,expected] of cases){
 assert.ok(byId.has(id),'Falta ficha de regresión: '+id);
 assert.deepEqual(select(byId.get(id)),expected,id+' · '+byId.get(id).name);
}
const anteater=creatures.find(c=>c.name==='Oso Hormiguero de los Estoraques');
assert.ok(anteater);assert.deepEqual(select(anteater),[35]);
const doe=byId.get('humanos-39');
assert.match(doe.name,/Cierva/);assert.deepEqual(select(doe),[35]);
const noise='aves, cuervos, lobos, osos, mar, insectos, suave y musculoso';
for(const creature of creatures){
 const icons=select(creature);
 assert.equal(new Set(icons).size,icons.length,creature.id+' iconos repetidos');
 for(const icon of icons)assert.ok(assets[icon],creature.id+' recurso inexistente '+icon);
 assert.ok(!icons.includes(39)&&!icons.includes(44),creature.id+' comodín arbitrario');
 const contaminated={...creature,facts:creature.facts.map(([label,value])=>[
  label,label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()==='clasificacion'?value:noise
 ])};
 assert.deepEqual(select(contaminated),icons,creature.id+' depende de dieta/hábitat');
}
assert.deepEqual(select({name:'Bestia desconocida',subtitle:'',facts:[['Dieta',noise]]}),[]);
assert.deepEqual(select({name:'Bestia desconocida',illustrationKind:'unknown',facts:[]}),[]);
console.log(JSON.stringify({ok:true,canonicalCreatures:creatures.length,regressionCases:cases.length+4,dietAndHabitatIsolation:creatures.length},null,2));
