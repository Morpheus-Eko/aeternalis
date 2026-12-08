/* Aeternalis: node scripts/naval/test-accesos-marina-guardiavieja.js */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const qa=require('./verificar-costa.js');
const root=path.join(__dirname,'../..');
const load=rel=>JSON.parse(fs.readFileSync(path.join(root,rel),'utf8'));
const source=load('data/atlas/naval/agua-roja-nelson-1-1.json');
const traceSource=load('data/atlas/naval/corredores-manuales-cian-nelson-1-1.json');
const doc=load('data/atlas/naval/accesos-marina-guardiavieja-v01.json');
const ports=load('data/atlas/naval/puertos.json').ports;
const places=load('data/atlas/localidades/avalon.json');
const sea=qa.unpackWater(source),graph=qa.unpackJSON(traceSource);
assert.equal(doc.sourceGraphRevision,traceSource.revision);
assert.equal(doc.sourceWaterRevision,source.revision);
assert.equal(graph.nodes.length,90);assert.equal(graph.edges.length,100);
assert.equal(sea.list.length,4851);
assert.deepEqual(doc.harbors.map(h=>h.id).sort(),['place-055','place-057']);
function checkWalk(ids){
  for(let i=0;i<ids.length;i++){
    const n=sea.nodes.get(ids[i].join(','));assert(n,'Cruzaría tierra '+ids[i]);
    if(i){
      const p=sea.nodes.get(ids[i-1].join(','));
      const b=sea.steps.findIndex(d=>d[0]===n.q-p.q&&d[1]===n.r-p.r);
      assert(b>=0 && !!(p.mask&(1<<b)),'Paso marítimo bloqueado '+ids[i]);
    }
  }
}
for(const h of doc.harbors){
  const p=places.find(p=>p.id===h.id);
  assert(p&&ports.some(port=>port.id===h.id&&port.endpoint),'Puerto no presente '+h.id);
  const first=h.waypoints[0],last=h.waypoints.at(-1);
  assert(Math.hypot(first[0]-p.x,first[1]-p.y)<1.1,'Pin desplazado '+h.name);
  const snap=qa.nearestTraces(graph,[p.x,p.y],1)[0];
  assert(Math.hypot(snap.point[0]-last[0],snap.point[1]-last[1])<=h.maxJoinDistancePx,'Tramo cian no alcanza '+h.name);
  assert(snap.distance<(h.id==='place-055'?22:12),'Ramal demasiado extenso '+h.name);
  checkWalk(h.waterHexes);
}
assert.equal(doc.legs.length,1);
const leg=doc.legs[0];
assert.equal(leg.from,'place-055');assert.equal(leg.to,'place-054');
assert.equal(leg.seaHexes,2);assert.equal(leg.waterHexes.length,3);
checkWalk(leg.waterHexes);
for(const [id,endpoint] of [[leg.from,leg.waypoints[0]],[leg.to,leg.waypoints.at(-1)]]){
 const place=places.find(p=>p.id===id);assert(place);
 assert.equal(endpoint[0],place.x);assert.equal(endpoint[1],place.y);
}
const parent=graph.nodes.map((_,i)=>i);
const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x};
for(const edge of graph.edges)parent[find(edge.a)]=find(edge.b);
const component=id=>{
 const p=places.find(x=>x.id===id);assert(p,'No existe '+id);
 const snap=qa.nearestTraces(graph,[p.x,p.y],1)[0];
 return find(graph.edges[snap.edge].a);
};
for(const id of ['place-057','place-054','place-051','place-052','place-039','place-040'])
 assert.equal(component(id),component('place-055'),'No conectado: '+id);
assert(!JSON.stringify(doc.harbors).includes('Bosquemiel'));
assert(!JSON.stringify(doc.harbors).includes('Puerto Miel'));
console.log('OK: Marina y Guardiavieja conectadas; Marina–Puerto de la Luna=2 hexágonos; red cian intacta.');
