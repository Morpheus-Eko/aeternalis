/* AETERNALIS · Carta Náutica para el Supermapa 2.0
   Capa Leaflet externa no invasiva. No altera las rutas terrestres.
   JS sólo lógica; CSS separado en css/supermapa-naval.css.
   Agua roja de Nelson 1.1: hexágonos de mar separados de lagos y cauces. */
(function () {
 'use strict';
 if(window.__AETERNALIS_SUPERMAPA_NAVAL_LOADER__) return;
 window.__AETERNALIS_SUPERMAPA_NAVAL_LOADER__=true;
 var BASE='https://morpheus-eko.github.io/aeternalis/';
 var VERSION='3.9.7';
 var MAX_WAIT=90;
 var retries=0;
 function loadJSON(file){return fetch(BASE+file+'?v='+VERSION,{credentials:'omit',mode:'cors'}).then(function(r){if(!r.ok)throw Error(file+': '+r.status);return r.json();});}
 function normalize(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
 function html(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function xy(latlng){return [latlng[0],latlng[1]];}
 function decodeRedWater(packed){
    if(typeof DecompressionStream!=='function')return Promise.reject(new Error('El navegador no admite descompresión de datos cartográficos'));
    var binary=atob(packed),arr=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++)arr[i]=binary.charCodeAt(i);
    return new Response(new Blob([arr]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer().then(function(b){return new Uint8Array(b);});
 }
 function init(host) {
   if(window.__AETERNALIS_SUPERMAPA_NAVAL__)return;
   var L=window.L, map=host.map, D=host.data;
   if(!L||!map||!D)throw Error('Leaflet o Atlas no disponibles');
   var toolbar=document.querySelector('#aeternalis-atlas .ae-leaf-toolbar-actions');
   var viewport=document.getElementById('ae-map-viewport');
   if(!toolbar||!viewport)throw Error('Barra o mapa de Aeternalis no encontrados');
   Promise.all([
     loadJSON('data/atlas/naval/agua-roja-nelson-1-1.json'),
     loadJSON('data/atlas/naval/rutas-por-agua.json'),
     loadJSON('data/atlas/naval/zonas-maritimas.json'),
     loadJSON('data/atlas/naval/puertos.json'),
     loadJSON('data/atlas/naval/red-fluvial-declarada-v01.json'),
     loadJSON('data/atlas/naval/politica-corredores-cercanos-v01.json'),
     loadJSON('data/atlas/naval/cauces-verificados-kargast-v01.json'),
     loadJSON('data/atlas/naval/corredores-manuales-cian-nelson-1-1.json'),
     loadJSON('data/atlas/naval/ruta-eirae-comarca-directa.json'),
     loadJSON('data/atlas/naval/acceso-rhorilen-v01.json'),
     loadJSON('data/atlas/naval/accesos-marina-guardiavieja-v01.json')
   ]).then(async function(docs){
     var source=docs[0],routes=docs[1],zones=docs[2],nav=docs[3],fluvial=docs[4],localPolicy=docs[5],riverRaster=docs[6],traceDoc=docs[7],ennorDoc=docs[8],rhorilenDoc=docs[9],zafiroDoc=docs[10];
     if(!ennorDoc||ennorDoc.schema!=='aeternalis-red-directa-ennor-v2'||!Array.isArray(ennorDoc.legs)||ennorDoc.legs.length!==3)throw Error('Red directa de Ennor incompatible');
     if(!rhorilenDoc||rhorilenDoc.schema!=='aeternalis-acceso-local-naval-v1'||rhorilenDoc.id!=='place-085'||rhorilenDoc.sourceGraphRevision!==traceDoc.revision||!Array.isArray(rhorilenDoc.waypoints)||rhorilenDoc.waypoints.length<3)throw Error('Ramal de Rhori’len incompatible');
     if(traceDoc.schema!=='aeternalis-corredores-manuales-cian-v1'||traceDoc.encoding!=='deflate-base64')throw Error('Trazado cian del autor incompatible');
     if(!zafiroDoc||zafiroDoc.schema!=='aeternalis-accesos-costas-zafiro-v1'||
         zafiroDoc.sourceGraphRevision!==traceDoc.revision||
         zafiroDoc.sourceWaterRevision!==source.revision||
         !Array.isArray(zafiroDoc.harbors)||zafiroDoc.harbors.length!==2||
         !Array.isArray(zafiroDoc.legs)||zafiroDoc.legs.length!==1)
       throw Error('Datos de Marina y Guardiavieja incompatibles');
     var traceGraph=JSON.parse(new TextDecoder().decode(await decodeRedWater(traceDoc.packed)));
     if(traceDoc.extensions){Array.prototype.push.apply(traceGraph.nodes,traceDoc.extensions.nodes||[]);Array.prototype.push.apply(traceGraph.edges,traceDoc.extensions.edges||[]);}
     if(!Array.isArray(traceGraph.nodes)||!Array.isArray(traceGraph.edges)||traceGraph.edges.length!==traceDoc.stats.edges)throw Error('Grafo cian incompleto');
     if(source.schema!=='aeternalis-agua-roja-nelson-v1'||routes.schema!=='aeternalis-rutas-agua-v1'||zones.schema!=='aeternalis-zonas-maritimas-v1'||nav.schema!=='aeternalis-puertos-atlas-v1'||fluvial.schema!=='aeternalis-red-fluvial-declarada-v1'||localPolicy.schema!=='aeternalis-politica-corredores-cercanos-v1'||riverRaster.schema!=='aeternalis-cauces-verificados-v1')throw Error('Datos náuticos Nelson incompatibles');
     var c=source.grid,R=c.radius,H=Math.sqrt(3)*R,steps=source.encoding.navBitOrder;
     if(source.source.width!==2048||source.source.height!==1571||Math.abs(R-9.3333)>.01)throw Error('La máscara roja no coincide con el Atlas');
     var decoded=await decodeRedWater(source.packed);
     if(decoded.length!==source.stats.rawByteCount)throw Error('Datos rojos truncados');
     var typeBytes=Math.ceil(source.stats.gridCells/4),maskBytes=decoded.subarray(typeBytes);
     var waterNodes=new Map(),surfaceWater=[],navInOrder=[],cellIndex=0,deep=0,shores=0,interior=0;
     for(var q0=c.qMin;q0<=c.qMax;q0++){
       // q=2 produce 27.9999 px, por ello se admite tolerancia de 0.02 px.
       var x0=1.5*R*q0;if(x0<c.minX-.02||x0>c.maxX+.02)continue;
       var startR=Math.ceil(c.minY/H-q0/2),endR=Math.floor(c.maxY/H-q0/2);
       for(var r0=startR;r0<=endR;r0++){
         var type=(decoded[cellIndex>>2]>>((cellIndex%4)*2))&3;cellIndex++;
         if(type===1||type===2){
           var n=[q0,r0,type,type===2?95:62,0];
           waterNodes.set(q0+','+r0,n);navInOrder.push(n);
           if(type===2)deep++;else shores++;
         }else if(type===3){interior++;surfaceWater.push([q0,r0,3,35,0]);}
       }
     }
     if(cellIndex!==source.stats.gridCells||deep!==source.stats.deepSea||shores!==source.stats.coastalNavigable||interior!==source.stats.otherRedWater||navInOrder.length!==source.stats.shipCells)throw Error('La máscara roja no coincide con sus contadores');
     for(var ni=0;ni<navInOrder.length;ni++){
       var mask=0,offset=ni*6;
       for(var bit=0;bit<6;bit++){var pos=offset+bit;if(maskBytes[pos>>3]&(1<<(pos%8)))mask|=1<<bit;}
       navInOrder[ni][4]=mask;
       for(var bi=0;bi<steps.length;bi++)if(mask&(1<<bi)){
         var node=navInOrder[ni],adj=(node[0]+steps[bi][0])+','+(node[1]+steps[bi][1]);
         if(!waterNodes.has(adj))throw Error('Enlace marítimo sobre tierra en '+node[0]+','+node[1]);
       }
     }
     var water={grid:{radius:R,neighborDeltas:steps},source:source.source,cells:navInOrder,revision:source.revision};
     var referenceRoutes=routes.routes.slice();
     routes.routes=[]; // Rutas antiguas sólo se muestran tras recalcularse sobre agua roja.
     var pinById=new Map(D.places.filter(function(p){return !p.atlasArchiveReason;}).map(function(p){return [p.id,p];}));
     var portById=new Map(nav.ports.map(function(p){return [p.id,p];}));
     var riverSiteById=new Map(fluvial.sites.map(function(p){return [p.id,p];}));
     var verifiedRiverGraph=new Map();
     var verifiedRiverSegments=riverRaster.riverSegments||[];
     var riverOutlet=(riverRaster.seaOutlets||[]).find(function(x){return x.from==='place-014';})||null;
     function attachRiverSegment(id,edge,reverse){
       if(!verifiedRiverGraph.has(id))verifiedRiverGraph.set(id,[]);
       verifiedRiverGraph.get(id).push({edge:edge,reverse:reverse});
     }
     verifiedRiverSegments.forEach(function(e){
       if(!Array.isArray(e.waypoints)||e.waypoints.length<2||
         !pinById.has(e.from)||!pinById.has(e.to))throw Error('Cauce fluvial incompatible con el Atlas: '+e.id);
       var a=pinById.get(e.from),b=pinById.get(e.to),first=e.waypoints[0],last=e.waypoints[e.waypoints.length-1];
       if(Math.hypot(a.x-first[0],a.y-first[1])>4||
          Math.hypot(b.x-last[0],b.y-last[1])>4)throw Error('Cauce rojo no termina en la localidad correspondiente: '+e.id);
       attachRiverSegment(e.from,e,false);attachRiverSegment(e.to,e,true);
     });
     function verifiedRiverPath(start,end){
       if(!verifiedRiverGraph.has(start)||!verifiedRiverGraph.has(end))return null;
       var queue=[{node:start,legs:[]}],seen=new Set([start]);
       while(queue.length){
         var cur=queue.shift();
         if(cur.node===end){
           var points=[];
           cur.legs.forEach(function(leg,i){
             var segment=leg.reverse?leg.edge.waypoints.slice().reverse():leg.edge.waypoints;
             if(i)segment=segment.slice(1);
             Array.prototype.push.apply(points,segment);
           });
           return {from:start,to:end,waypoints:points,legs:cur.legs.length};
         }
         (verifiedRiverGraph.get(cur.node)||[]).forEach(function(e){
           var next=e.reverse?e.edge.from:e.edge.to;
           if(!seen.has(next)){seen.add(next);queue.push({node:next,legs:cur.legs.concat([e])});}
         });
       }
       return null;
     }
     function riverLengthPixels(pts){var length=0;
       for(var i=1;i<pts.length;i++)length+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
       return length;
     }
     var basinBySite=new Map();
     fluvial.basins.forEach(function(b){b.sites.forEach(function(id){
       if(!basinBySite.has(id))basinBySite.set(id,[]);
       basinBySite.get(id).push(b);
     });});
     function declaredRiverLink(a,b){
       return fluvial.directLinks.find(function(e){return (e.from===a&&e.to===b)||(e.from===b&&e.to===a);})||null;
     }
     function sharedFluvialBasin(a,b){
       var left=basinBySite.get(a)||[],right=basinBySite.get(b)||[];
       return left.find(function(x){return right.some(function(y){return y.id===x.id;});})||null;
     }
     var center=function(q,r){return [1.5*R*q,H*(r+q/2)];};
     // Reajustar el acceso de cada localidad a la celda de agua real más cercana.
     var anchorById=new Map(),waterPositions=water.cells.map(function(n){var p=center(n[0],n[1]);return [n,p[0],p[1]];});
     nav.ports.forEach(function(port){
       var place=pinById.get(port.id);if(!port.endpoint||!place)return;
       var nearest=null,d2=625.01;
       waterPositions.forEach(function(w){var dx=w[1]-place.x,dy=w[2]-place.y,dsq=dx*dx+dy*dy;if(dsq<d2){nearest=w[0];d2=dsq;}});
       if(nearest&&d2<=625)anchorById.set(port.id,{id:port.id,hex:[nearest[0],nearest[1]],snap_distance:+Math.sqrt(d2).toFixed(1),water_type:nearest[2],accessStatus:'litoral-verificable-en-mascara'});
     });
     // Mostrar escalas fluviales aunque su río aún no alcance una celda de mar.
     // Las localidades sin coordenadas solo aparecen en el selector, no en el mapa.
     // Faro Durgath ocupa el río junto a su desembocadura; solo conectarlo
     // a mar abierto mediante el tramo rojo georreferenciado.
     if(riverOutlet){
       var seaHex=riverOutlet.suggestedSeaHex,seaCell=waterNodes.get(seaHex.join(','));
       if(seaCell){
         var seaPoint=center(seaCell[0],seaCell[1]),mouthTip=riverOutlet.waypoints[riverOutlet.waypoints.length-1];
         if(Math.hypot(seaPoint[0]-mouthTip[0],seaPoint[1]-mouthTip[1])<=5){
           anchorById.set('place-014',{id:'place-014',hex:[seaCell[0],seaCell[1]],
             snap_distance:0,water_type:seaCell[2],accessStatus:'desembocadura_roja_verificada'});
         }
       }
     }

     // Mapa Nelson 1.1: los corredores cian son un grafo explícito. No se
     // sustituyen por rectas ni se unen fragmentos que el autor dejó separados.
     var traceEdges=traceGraph.edges,traceNodes=traceGraph.nodes,traceAnchors=new Map();
     function traceLength(points){var n=0;for(var i=1;i<points.length;i++)n+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);return n;}
     function nearestTracedPoint(id,limit){
       var p=pinById.get(id);if(!p)return null;
       var best=null,bestSq=Math.pow(limit||60,2);
       traceEdges.forEach(function(edge,ei){
         for(var j=0;j<edge.p.length-1;j++){
           var a=edge.p[j],b=edge.p[j+1],dx=b[0]-a[0],dy=b[1]-a[1],sq=dx*dx+dy*dy;
           if(sq<.01)continue;
           var t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/sq));
           var x=a[0]+t*dx,y=a[1]+t*dy,d2=(x-p.x)*(x-p.x)+(y-p.y)*(y-p.y);
           if(d2<bestSq){bestSq=d2;best={edge:ei,seg:j,t:t,point:[x,y],distance:Math.sqrt(d2)};}
         }
       });
       return best;
     }
     var knownPortIds=new Set(nav.ports.map(function(p){return p.id;})),additionalPorts=[];
     D.places.forEach(function(p){
       if(!p||p.atlasArchiveReason||knownPortIds.has(p.id)||!nearestTracedPoint(p.id,48))return;
       additionalPorts.push({id:p.id,role:'escala_cian',endpoint:true,accessBasis:'mapa_nelson_cian_2026_11_29'});
       knownPortIds.add(p.id);
     });
     Array.prototype.push.apply(nav.ports,additionalPorts);
     nav.ports.forEach(function(port){
       if(!port.endpoint)return;
       var limit=port.accessBasis==='mapa_nelson_cian_2026_11_29'?48:150;
       var a=nearestTracedPoint(port.id,limit);
       if(a)traceAnchors.set(port.id,a);
     });

     // Dos accesos costeros independientes de las localidades de Isla Zafiro.
     // No se alteran los cien tramos cian preexistentes.
     function validateZafiroSeaHexes(coords){
       if(!Array.isArray(coords))throw Error('Hexágonos de Zafiro inválidos');
       for(var i=0;i<coords.length;i++){
         var tile=coords[i],cell=waterNodes.get(tile.join(','));
         if(!Array.isArray(tile)||tile.length!==2||!cell)
           throw Error('El enlace costero de Zafiro contiene tierra');
         if(i){
           var last=coords[i-1],previous=waterNodes.get(last.join(',')),
               dq=tile[0]-last[0],dr=tile[1]-last[1],
               bit=steps.findIndex(function(delta){return delta[0]===dq&&delta[1]===dr;});
           if(bit<0||!(previous[4]&(1<<bit)))
             throw Error('Hexágonos marinos de Zafiro sin continuidad');
         }
       }
     }
     var zafiroDocks=new Map();
     var expectedHarbors=new Set(['place-055','place-057']);
     zafiroDoc.harbors.forEach(function(dock){
       var place=pinById.get(dock.id),port=portById.get(dock.id),
           nearest=nearestTracedPoint(dock.id,50);
       if(!expectedHarbors.has(dock.id)||zafiroDocks.has(dock.id)||!place||!port||
          !Array.isArray(dock.waypoints)||dock.waypoints.length<2||!nearest)
         throw Error('Puerto de Zafiro inexistente o duplicado');
       var first=dock.waypoints[0],last=dock.waypoints[dock.waypoints.length-1];
       if(Math.hypot(place.x-first[0],place.y-first[1])>1.1||
          Math.hypot(nearest.point[0]-last[0],nearest.point[1]-last[1])>
            (dock.maxJoinDistancePx||1)||
          nearest.distance>(dock.id==='place-055'?22:12))
         throw Error('El acceso de '+dock.name+' no alcanza el trazado cian');
       validateZafiroSeaHexes(dock.waterHexes||[]);
       zafiroDocks.set(dock.id,{waypoints:dock.waypoints,anchor:nearest});
       traceAnchors.set(dock.id,{edge:nearest.edge,seg:nearest.seg,t:nearest.t,
         point:nearest.point,distance:0,verifiedFeeder:true});
     });
     if(zafiroDocks.size!==2)throw Error('Falta Marina o Guardiavieja');
     zafiroDoc.legs.forEach(function(leg){
       var start=pinById.get(leg.from),finish=pinById.get(leg.to);
       if(!start||!finish||leg.from!=='place-055'||leg.to!=='place-054'||
          leg.seaHexes!==2||!Array.isArray(leg.waypoints)||
          leg.waypoints.length<3)
         throw Error('Ruta directa Marina–Puerto de la Luna inválida');
       validateZafiroSeaHexes(leg.waterHexes);
       var first=leg.waypoints[0],last=leg.waypoints[leg.waypoints.length-1];
       if(Math.hypot(start.x-first[0],start.y-first[1])>1.1||
          Math.hypot(finish.x-last[0],finish.y-last[1])>1.1)
         throw Error('Ruta Marina–Luna no termina en los puertos');
     });
     function directZafiroRoute(fromId,toId){
       var leg=zafiroDoc.legs.find(function(e){
         return (e.from===fromId&&e.to===toId)||
                (e.to===fromId&&e.from===toId);
       });
       if(!leg)return null;
       var path=leg.from===fromId?leg.waypoints.slice():leg.waypoints.slice().reverse();
       return {from:fromId,to:toId,waypoints:path,pixels:traceLength(path),
         seaHexes:leg.seaHexes,fromSnap:0,toSnap:0,kind:'zafiro-directo'};
     }
     // Tres tramos pintados directamente por el autor: Eirae ↔ unión ↔
     // Comarca Esmeralda, con acceso al sur para Dulcesidra.
     // Se guardan como una pequeña red topológica bidireccional, sin rodeos.
     var ennorPortIds=new Set(['place-059','place-060','place-306']);
     var ennorAdj=new Map();
     ennorDoc.legs.forEach(function(leg){
       if(!Array.isArray(leg.waypoints)||leg.waypoints.length<2)throw Error('Tramo de Ennor incompleto');
       if(!ennorAdj.has(leg.from))ennorAdj.set(leg.from,[]);
       if(!ennorAdj.has(leg.to))ennorAdj.set(leg.to,[]);
       ennorAdj.get(leg.from).push({to:leg.to,points:leg.waypoints});
       ennorAdj.get(leg.to).push({to:leg.from,points:leg.waypoints.slice().reverse()});
     });
     function directEnnorRoute(fromId,toId){
       if(fromId===toId||!ennorPortIds.has(fromId)||!ennorPortIds.has(toId))return null;
       var queue=[{id:fromId,points:[]}],visited=new Set([fromId]);
       while(queue.length){
         var current=queue.shift();
         if(current.id===toId&&current.points.length>1){
           return {from:fromId,to:toId,waypoints:current.points,
             pixels:traceLength(current.points),fromSnap:0,toSnap:0,
             kind:'ennor-directo'};
         }
         (ennorAdj.get(current.id)||[]).forEach(function(edge){
           if(visited.has(edge.to))return;
           visited.add(edge.to);
           queue.push({id:edge.to,points:current.points.length?
             current.points.concat(edge.points.slice(1)):edge.points.slice()});
         });
       }
       return null;
     }
     // Rhori’len: el marcador estaba a unos 33px de la red. Conectar la
     // capital a la línea cian mediante el pequeño segmento azul dibujado
     // por el autor en Mapa_Nelson_1.1(3), incluidos sus hexágonos intermedios.
     var rhorilenDock=null;
     (function(){
       var p=pinById.get(rhorilenDoc.id),route=rhorilenDoc.waypoints;
       if(!p||Math.hypot(p.x-route[0][0],p.y-route[0][1])>3)
         throw Error('Marcador de Rhori’len no coincide con el acceso azul');
       var nearest=nearestTracedPoint(rhorilenDoc.id,80),last=route[route.length-1];
       if(!nearest||Math.hypot(nearest.point[0]-last[0],nearest.point[1]-last[1])>4)
         throw Error('El ramal azul de Rhori’len no alcanza el corredor marítimo');
       var points=route.slice(0,-1).concat([nearest.point]);
       rhorilenDock={id:rhorilenDoc.id,waypoints:points,anchor:nearest,
         extraHexagons:rhorilenDoc.mappedHexagons||[]};
       traceAnchors.set(rhorilenDock.id,{edge:nearest.edge,seg:nearest.seg,
         t:nearest.t,point:nearest.point,distance:0,verifiedFeeder:true});
     })();
     
     function cyanTraceConnection(fromId,toId){
       var start=traceAnchors.get(fromId),finish=traceAnchors.get(toId);
       if(!start||!finish)return null;
       var count=traceNodes.length,START=count,END=count+1,adj=Array.from({length:count+2},function(){return [];});
       function join(a,b,pts){
         if(a===b||!Array.isArray(pts)||pts.length<2)return;
         var len=traceLength(pts);
         if(!Number.isFinite(len)||len<.001)return;
         adj[a].push({to:b,len:len,pts:pts});
         adj[b].push({to:a,len:len,pts:pts.slice().reverse()});
       }
       traceEdges.forEach(function(e){join(e.a,e.b,e.p);});
       function linkAnchor(anchor,node){
         var e=traceEdges[anchor.edge],p=e.p,point=anchor.point;
         var prefix=p.slice(0,anchor.seg+1).concat([point]);
         var suffix=[point].concat(p.slice(anchor.seg+1));
         join(e.a,node,prefix);
         join(node,e.b,suffix);
       }
       linkAnchor(start,START);linkAnchor(finish,END);
       if(start.edge===finish.edge){
         var a=start,b=finish,poly=traceEdges[a.edge].p;
         var direct=a.seg===b.seg?[a.point,b.point]:
           a.seg<b.seg?[a.point].concat(poly.slice(a.seg+1,b.seg+1),[b.point]):
           [b.point].concat(poly.slice(b.seg+1,a.seg+1),[a.point]).reverse();
         join(START,END,direct);
       }
       var dist=Array(adj.length).fill(Infinity),prev=Array(adj.length),used=Array(adj.length).fill(false);dist[START]=0;
       for(var k=0;k<adj.length;k++){
         var u=-1,best=Infinity;
         for(var q=0;q<dist.length;q++)if(!used[q]&&dist[q]<best){best=dist[q];u=q;}
         if(u<0||u===END)break;used[u]=true;
         adj[u].forEach(function(e){if(used[e.to])return;var d=best+e.len;
           if(d<dist[e.to]){dist[e.to]=d;prev[e.to]={node:u,pts:e.pts};}
         });
       }
       if(!Number.isFinite(dist[END]))return null;
       var legs=[],cur=END;
       while(cur!==START){var leg=prev[cur];if(!leg)return null;legs.push(leg.pts);cur=leg.node;}
       legs.reverse();var pts=[];
       legs.forEach(function(part,i){Array.prototype.push.apply(pts,i?part.slice(1):part);});
       // Enlazar el marcador de los dos puertos con su ramal dibujado
       // únicamente si la separación es corta (menos de 12px).
       var aPin=pinById.get(fromId),bPin=pinById.get(toId);
       if(aPin&&(fromId==='place-060'||fromId==='place-306')&&start.distance<=12)
         pts=[[aPin.x,aPin.y]].concat(pts);
       if(bPin&&(toId==='place-060'||toId==='place-306')&&finish.distance<=12)
         pts=pts.concat([[bPin.x,bPin.y]]);
       // Viajar hasta el embarcadero de Rhori’len en lugar de detenerse
       // frente a la costa, donde antes se producía el desplazamiento.
       if(rhorilenDock&&fromId===rhorilenDock.id)
         pts=rhorilenDock.waypoints.slice(0,-1).concat(pts);
       if(rhorilenDock&&toId===rhorilenDock.id)
         pts=pts.concat(rhorilenDock.waypoints.slice(0,-1).reverse());
       var dockStart=zafiroDocks.get(fromId),dockEnd=zafiroDocks.get(toId);
       if(dockStart)pts=dockStart.waypoints.slice(0,-1).concat(pts);
       if(dockEnd)pts=pts.concat(dockEnd.waypoints.slice(0,-1).reverse());
       return {from:fromId,to:toId,waypoints:pts,pixels:traceLength(pts),
         fromSnap:fromId==='place-085'||dockStart?0:start.distance,
         toSnap:toId==='place-085'||dockEnd?0:finish.distance};
     }


     // Elegir el recorrido más corto cuando un extremo es Eirae,
     // Comarca Esmeralda o Dulcesidra. La nueva red puede actuar como
     // conexión hacia la malla general sin obligar a bordear la costa.
     function traceConnection(fromId,toId){
       var zafiro=directZafiroRoute(fromId,toId);
       if(zafiro)return zafiro;
       var direct=directEnnorRoute(fromId,toId);
       if(direct)return direct;
       var legacy=cyanTraceConnection(fromId,toId);
       if(!ennorPortIds.has(fromId)&&!ennorPortIds.has(toId))return legacy;
       var candidates=legacy?[legacy]:[];
       ['place-059','place-060'].forEach(function(hub){
         if(ennorPortIds.has(fromId)&&!ennorPortIds.has(toId)){
           var feeder=directEnnorRoute(fromId,hub),ocean=cyanTraceConnection(hub,toId);
           if(feeder&&ocean){
             var pts=feeder.waypoints.concat(ocean.waypoints.slice(1));
             candidates.push({from:fromId,to:toId,waypoints:pts,pixels:traceLength(pts),
               fromSnap:0,toSnap:ocean.toSnap,kind:'ennor-directo-conectado'});
           }
         }else if(!ennorPortIds.has(fromId)&&ennorPortIds.has(toId)){
           var oceanBack=cyanTraceConnection(fromId,hub),feederBack=directEnnorRoute(hub,toId);
           if(oceanBack&&feederBack){
             var backPts=oceanBack.waypoints.concat(feederBack.waypoints.slice(1));
             candidates.push({from:fromId,to:toId,waypoints:backPts,pixels:traceLength(backPts),
               fromSnap:oceanBack.fromSnap,toSnap:0,kind:'ennor-directo-conectado'});
           }
         }
       });
       candidates.sort(function(a,b){return a.pixels-b.pixels;});
       return candidates[0]||null;
     }

     // Ruta única: respetar el trazo de la imagen actualizada, sin cauces inventados.
     

     var ports=nav.ports.filter(function(p){return p.endpoint&&(pinById.has(p.id)||riverSiteById.has(p.id));});
     var policy=localPolicy.parameters;
     function hasOpenSeaAccess(id){
       var a=anchorById.get(id),p=portById.get(id);
       if(!a||a.snap_distance>10||!p)return false;
       return !(p.fluvialConnection&&p.role==='ribera'&&!p.seaOutlet);
     }
     var maritimePorts=ports.filter(function(p){return hasOpenSeaAccess(p.id);});
     var lookup=function(id){return pinById.get(id)||null;};
     var placeLabel=function(id){
       var p=lookup(id)||portById.get(id)||riverSiteById.get(id);
       return p?p.name:id;
     };
     var coord=function(x,y){return L.latLng(-y,x);};
     var cellCoord=function(n){var v=center(n[0],n[1]);return coord(v[0],v[1]);};
     var state={active:false,showHex:false,showRegions:true,showNetwork:true,from:'place-017',to:'place-018',sails:1,route:null,region:null,inspect:false};
     var zonesLayer=L.layerGroup(),routeNetworkLayer=L.layerGroup(),traceNetworkLayer=L.layerGroup(),riverNetworkLayer=L.layerGroup(),routeLayer=L.layerGroup(),portLayer=L.layerGroup(),hexLayer=null;
     var portMarkers=new Map(),regionPolys=new Map();
     var button=document.createElement('button');button.type='button';button.id='ae-toggle-naval';button.textContent='⚓ Carta Náutica';button.setAttribute('aria-pressed','false');button.title='Puertos, ríos navegables, rutas marítimas y regiones del océano';toolbar.appendChild(button);
     var panel=document.createElement('aside');panel.id='ae-supermapa-naval-panel';panel.className='ae-naval-panel';panel.hidden=true;panel.setAttribute('aria-label','Carta Náutica de Aeternalis');viewport.appendChild(panel);
     panel.innerHTML='<div class="ae-naval-head"><span class="ae-naval-kicker">ATLAS DE LOS MARES · AETERNALIS</span><button type="button" id="ae-naval-close" aria-label="Cerrar Carta Náutica">✕</button><h2>Carta Náutica</h2><p>Cartografía de puertos, corrientes y regiones marítimas.</p></div>'+
      '<div class="ae-naval-body"><section class="ae-naval-section"><h3>Itinerario marítimo y fluvial</h3><label for="ae-naval-from">Escala o ribera de partida</label><select id="ae-naval-from"></select><label for="ae-naval-to">Escala o ribera de destino</label><select id="ae-naval-to"></select><label for="ae-naval-sails">Velas del navío</label><select id="ae-naval-sails"><option value="1">I · 24 h por hexágono</option><option value="2">II · 18 h por hexágono</option><option value="3">III · 12 h por hexágono</option><option value="4">Legendarias · 8 h por hexágono</option></select><button type="button" class="ae-naval-action" id="ae-naval-route">Trazar travesía</button><div class="ae-naval-result" id="ae-naval-result" aria-live="polite">Selecciona los puertos para consultar el rumbo.</div></section>'+
      '<section class="ae-naval-section"><h3>Puertos próximos</h3><div id="ae-naval-nearby" class="ae-naval-nearby"><p>Las conexiones cercanas se calculan al abrir la carta.</p></div></section>'+ 
      '<section class="ae-naval-section"><h3>Capas náuticas</h3><label class="ae-naval-switch"><input type="checkbox" id="ae-naval-toggle-hex"> Hexágonos de agua</label><label class="ae-naval-switch"><input type="checkbox" id="ae-naval-toggle-network" checked> Corredores marítimos y ríos</label><label class="ae-naval-switch"><input type="checkbox" id="ae-naval-toggle-regions" checked> Regiones del mar</label></section>'+
      '<section class="ae-naval-section"><h3>Mares y regiones</h3><div id="ae-naval-region-list" class="ae-naval-region-list"></div><article id="ae-naval-region-detail" class="ae-naval-region-detail"><p>Selecciona una región para consultar sus mares, vientos y peligros.</p></article></section>'+
      '<p class="ae-naval-meta" id="ae-naval-metrics"></p></div>';
     var q=function(id){return document.getElementById(id);};
     var from=q('ae-naval-from'),to=q('ae-naval-to'),sails=q('ae-naval-sails'),result=q('ae-naval-result');
     function portOption(p){
       var v=document.createElement('option');v.value=p.id;
       v.textContent=placeLabel(p.id)+(p.fluvialConnection?' · río':'')+(!lookup(p.id)?' · sin ubicar':'');
       return v;
     }
     ports.slice().sort(function(a,b){return placeLabel(a.id).localeCompare(placeLabel(b.id),'es');}).forEach(function(p){from.appendChild(portOption(p));to.appendChild(portOption(p));});
     if(!ports.some(function(p){return p.id===state.from;}))state.from=ports[0]?ports[0].id:'';
     if(!ports.some(function(p){return p.id===state.to;}))state.to=ports[1]?ports[1].id:state.from;
     from.value=state.from;to.value=state.to;
     q('ae-naval-metrics').textContent=water.cells.length.toLocaleString('es-CL')+' hexágonos marinos · '+surfaceWater.length.toLocaleString('es-CL')+' otras aguas · Corredores en preparación.';
     function setVisible(){
       panel.hidden=!state.active;button.setAttribute('aria-pressed',String(state.active));button.classList.toggle('is-active',state.active);
       var ops=[[zonesLayer,state.showRegions],[routeNetworkLayer,state.showNetwork],[traceNetworkLayer,state.showNetwork],[riverNetworkLayer,state.showNetwork],[routeLayer,true],[portLayer,true]];
       ops.forEach(function(p){if(state.active&&p[1]){if(!map.hasLayer(p[0]))p[0].addTo(map)}else{if(map.hasLayer(p[0]))map.removeLayer(p[0]);}});
       if(state.active&&state.showHex){if(!hexLayer)hexLayer=makeHexOverlay();if(!map.hasLayer(hexLayer))hexLayer.addTo(map);}
       else if(hexLayer&&map.hasLayer(hexLayer))map.removeLayer(hexLayer);
       if(state.active){map.invalidateSize({pan:false});}
     }
     button.addEventListener('click',function(){state.active=!state.active;setVisible();if(state.active)ensureSeaCorridors();});
     q('ae-naval-close').addEventListener('click',function(){state.active=false;setVisible();button.focus();});
     function makeHexOverlay(){
       var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),sea=document.createElementNS(NS,'path'),shore=document.createElementNS(NS,'path'),inland=document.createElementNS(NS,'path');
       var seaD=[],shoreD=[],inlandD=[];
       svg.setAttribute('viewBox','0 0 '+water.source.width+' '+water.source.height);
       svg.setAttribute('width',String(water.source.width));svg.setAttribute('height',String(water.source.height));
       water.cells.concat(surfaceWater).forEach(function(n){
         var v=center(n[0],n[1]),parts=[];
         for(var i=0;i<6;i++){var theta=Math.PI/3*i,x=v[0]+R*Math.cos(theta),y=v[1]+R*Math.sin(theta);parts.push((i?'L':'M')+x.toFixed(1)+','+y.toFixed(1));}
         (n[2]===2?seaD:n[2]===1?shoreD:inlandD).push(parts.join('')+'Z');
       });
       sea.setAttribute('d',seaD.join(''));sea.setAttribute('class','ae-naval-hex-open');
       shore.setAttribute('d',shoreD.join(''));shore.setAttribute('class','ae-naval-hex-shore');
       inland.setAttribute('d',inlandD.join(''));inland.setAttribute('class','ae-naval-hex-inland');
       svg.appendChild(sea);svg.appendChild(shore);svg.appendChild(inland);
       // El hexágono de la nueva conexión se incorpora a la cuadrícula
       // visible de navegación sin reclasificar la máscara general del mar.
       if(rhorilenDock){
         rhorilenDock.extraHexagons.filter(function(h){
           return h.role==='hexagono_agregado_en_imagen';
         }).forEach(function(h){
           var v=center(h.q,h.r),parts=[];
           for(var i=0;i<6;i++){
             var theta=Math.PI/3*i;
             parts.push((i?'L':'M')+(v[0]+R*Math.cos(theta)).toFixed(1)+','+
               (v[1]+R*Math.sin(theta)).toFixed(1));
           }
           var p=document.createElementNS(NS,'path');
           p.setAttribute('d',parts.join('')+'Z');
           p.setAttribute('class','ae-naval-hex-rhorilen');
           svg.appendChild(p);
         });
       }
       return L.svgOverlay(svg,L.latLngBounds([-water.source.height,0],[0,water.source.width]),{interactive:false,className:'ae-naval-hex-overlay'});
     }
     function plotZones(){
       zones.regions.forEach(function(z){var pts=z.points.map(function(v){return coord(v[0],v[1]);});
         var p=L.polygon(pts,{className:'ae-naval-zone ae-naval-zone-'+z.id,color:z.color,weight:1.8,opacity:.9,fillColor:z.color,fillOpacity:.10});
         p.bindTooltip(z.name,{sticky:true});p.on('click',function(e){L.DomEvent.stopPropagation(e);selectRegion(z.id,true);});
         p.addTo(zonesLayer);regionPolys.set(z.id,p);
         var btn=document.createElement('button');btn.type='button';btn.textContent=z.name;btn.dataset.region=z.id;q('ae-naval-region-list').appendChild(btn);
       });
     }
     function selectRegion(id,move){
       var z=zones.regions.find(function(x){return x.id===id;});if(!z)return;
       state.region=id;
       regionPolys.forEach(function(p,key){p.setStyle({fillOpacity:key===id?.22:.10,weight:key===id?3.2:1.8});});
       q('ae-naval-region-list').querySelectorAll('button').forEach(function(b){b.classList.toggle('is-active',b.dataset.region===id);});
       var w=z.weather||{};
       var detail=q('ae-naval-region-detail');
       detail.innerHTML='<h4>'+html(z.name)+'</h4><p>'+html(z.description)+'</p><dl>'+
         [['Vientos',w.wind],['Oleaje',w.waves],['Corrientes',w.currents],['Visibilidad',w.visibility],['Peligros',w.dangers]].map(function(row){return '<div><dt>'+html(row[0])+'</dt><dd>'+html(row[1]||'—')+'</dd></div>';}).join('')+'</dl>';
       if(!state.active){state.active=true;setVisible();}
       if(move&&regionPolys.has(id))map.fitBounds(regionPolys.get(id).getBounds(),{maxZoom:.45,padding:[40,40]});
     }
     q('ae-naval-region-list').addEventListener('click',function(e){var b=e.target.closest('button[data-region]');if(b)selectRegion(b.dataset.region,true);});
     function drawTracedNetwork(){
       traceNetworkLayer.clearLayers();
       traceEdges.forEach(function(edge){
         L.polyline(edge.p.map(function(p){return coord(p[0],p[1]);}),{
           color:'#75d5cf',weight:2.8,opacity:.78,dashArray:'5 6',
           interactive:true,className:'ae-naval-manual-cyan'
         }).bindTooltip('Corredor marítimo o fluvial del autor · Mapa Nelson 1.1').addTo(traceNetworkLayer);
       });
       ennorDoc.legs.forEach(function(leg){
         L.polyline(leg.waypoints.map(function(p){return coord(p[0],p[1]);}),{
           color:'#5daee2',weight:3.1,opacity:.95,dashArray:'4 5',
           interactive:true,className:'ae-naval-ennor-direct'
         }).bindTooltip('Ruta directa de Ennor · trazado azul del autor').addTo(traceNetworkLayer);
       });
       ['place-060','place-306'].forEach(function(id){
         var a=traceAnchors.get(id),p=pinById.get(id);
         if(!p||!a||a.distance>12)return;
         L.polyline([coord(p.x,p.y),coord(a.point[0],a.point[1])],{
           color:'#75d5cf',weight:2.8,opacity:.9,dashArray:'3 4',
           className:'ae-naval-harbor-feeder',interactive:true
         }).bindTooltip('Acceso al puerto de '+placeLabel(id)+' · ramal del mapa actualizado')
           .addTo(traceNetworkLayer);
       });
       zafiroDoc.harbors.forEach(function(harbor){
         L.polyline(harbor.waypoints.map(function(p){return coord(p[0],p[1]);}),{
           color:'#86d4c2',weight:3.2,opacity:.98,dashArray:'3 4',interactive:true,
           className:'ae-naval-harbor-feeder-zafiro'
         }).bindTooltip('Acceso portuario de '+harbor.name+' a la Carta Náutica')
           .on('click',function(){from.value=harbor.id;state.from=harbor.id;updateNearby();})
           .addTo(traceNetworkLayer);
       });
       if(rhorilenDock)
         L.polyline(rhorilenDock.waypoints.map(function(p){return coord(p[0],p[1]);}),{
           color:'#4da9df',weight:3.2,opacity:1,dashArray:'4 5',
           className:'ae-naval-harbor-rhorilen',interactive:true
         }).bindTooltip('Rhori’len · ramal azul y hexágono añadido a la Carta Náutica')
           .addTo(traceNetworkLayer);
     }
     function drawTracedEmbarkations(){
       traceAnchors.forEach(function(anchor,id){
         if(anchor.distance<12)return;
         L.circleMarker(coord(anchor.point[0],anchor.point[1]),{
           radius:3,color:'#eec389',fillColor:'#75d5cf',fillOpacity:1,
           weight:1,className:'ae-naval-embarkation'
         }).bindTooltip('Acceso de '+placeLabel(id)+' a ruta cian').addTo(traceNetworkLayer);
       });
     }
     function showTracedVoyage(route){
       routeLayer.clearLayers();
       var coords=route.waypoints.map(function(p){return coord(p[0],p[1]);});
       L.polyline(coords,{color:'#eec389',weight:4.6,opacity:.98,
         className:'ae-naval-manual-route-selected'}).addTo(routeLayer);
       var hexApprox=route.kind==='zafiro-directo'?route.seaHexes:Math.round(route.pixels/(Math.sqrt(3)*R)),hours=hexApprox*[24,18,12,8][state.sails-1];
       var newAccess=route.kind==='ennor-directo'||route.kind==='ennor-directo-conectado'||
         ['place-060','place-306'].some(function(id){return id===route.from||id===route.to;});
       result.innerHTML='<strong>'+html(placeLabel(route.from))+' → '+html(placeLabel(route.to))+'</strong>'+
         '<span>'+(route.kind==='ennor-directo'?'Ruta directa de Ennor, sin rodeo':route.kind==='ennor-directo-conectado'?'Enlace directo de Ennor y red náutica':route.kind==='zafiro-directo'?'Ruta marítima directa de Isla Zafiro':'Ruta sobre el trazado celeste y azul del autor')+' · '+hexApprox+' hexágonos equivalentes aproximados</span>'+
         '<span>'+hours+' horas · '+(hours/24).toLocaleString('es-CL',{maximumFractionDigits:2})+' días · velocidad fluvial equiparada</span>'+
         (newAccess?'<p class="ae-naval-fluvial-note">Puerto unido a su ramal cartográfico; calado del cauce sin verificar.</p>':'')+
         ((route.fromSnap>14||route.toSnap>14)?'<p class="ae-naval-access-warning">El marcador está separado de la línea náutica; se debe revisar el embarcadero.</p>':'');
       state.route={from:route.from,to:route.to,kind:route.kind||'author-trace',pixels:route.pixels,hexesApprox:hexApprox,hours:hours};
       if(!state.active){state.active=true;setVisible();}
       if(coords.length>1)map.fitBounds(L.latLngBounds(coords).pad(.14),{maxZoom:.65,padding:[38,38]});
     }

     function drawNetwork(){
       routeNetworkLayer.clearLayers();
       routes.routes.forEach(function(route){
         var points=route.waypoints.map(function(x){return coord(x[0],x[1]);});
         var line=L.polyline(points,{color:'#81bad3',weight:2.0,opacity:.56,dashArray:'6 7',interactive:true,className:'ae-naval-route-network'});
         line.bindTooltip(placeLabel(route.from)+' — '+placeLabel(route.to)+' · conexión costera cercana · '+route.hexes+' hex.');
         line.on('click',function(){from.value=route.from;to.value=route.to;plotRoute();});
         line.addTo(routeNetworkLayer);
       });
     }
     function drawVerifiedRivers(){
       riverNetworkLayer.clearLayers();
       verifiedRiverSegments.forEach(function(e){
         var pts=e.waypoints.map(function(p){return coord(p[0],p[1]);});
         var line=L.polyline(pts,{color:'#79cfcc',weight:3.2,opacity:.83,
           dashArray:'7 4',interactive:true,className:'ae-naval-river-network'});
         line.bindTooltip(placeLabel(e.from)+' — '+placeLabel(e.to)+' · río rojo de Kargast');
         line.on('click',function(){
           from.value=e.from;to.value=e.to;state.from=e.from;state.to=e.to;plotRoute();updateNearby();
         });
         line.addTo(riverNetworkLayer);
       });
       if(riverOutlet){
         var outlet=L.polyline(riverOutlet.waypoints.map(function(p){return coord(p[0],p[1]);}),
           {color:'#94cfcb',weight:2.8,opacity:.85,dashArray:'4 4',
             className:'ae-naval-river-outlet',interactive:false});
         outlet.addTo(riverNetworkLayer);
       }
     }
     function drawRiverPath(points,style){
       var latlngs=points.map(function(p){return coord(p[0],p[1]);});
       L.polyline(latlngs,Object.assign({color:'#8de4d6',weight:4.7,opacity:.98,
         className:'ae-naval-river-selected'},style||{})).addTo(routeLayer);
       return latlngs;
     }
     function showVerifiedRiver(resultRoute){
       var points=resultRoute.waypoints,routePoints=drawRiverPath(points);
       var riverPx=riverLengthPixels(points),
          hexApprox=Math.round(riverPx/(Math.sqrt(3)*R)),hours=hexApprox*[24,18,12,8][state.sails-1];
       result.innerHTML='<strong>'+html(placeLabel(resultRoute.from))+' → '+html(placeLabel(resultRoute.to))+'</strong>'+
         '<span>Río rojo georreferenciado · '+resultRoute.legs+
         (resultRoute.legs===1?' tramo':' tramos')+' fluviales</span>'+
         '<span>Recorrido aproximado: '+hexApprox+' hexágonos equivalentes</span>'+
         '<span>'+hours+' horas de navegación por río · velocidad marítima</span>';
       state.route={from:resultRoute.from,to:resultRoute.to,kind:'river',
         status:'trazado_rojo_verificado',riverPx:riverPx,hexesApprox:hexApprox,
         points:points.length};
       if(!state.active){state.active=true;setVisible();}
       map.fitBounds(L.latLngBounds(routePoints).pad(.20),{maxZoom:.85,padding:[36,36]});
     }
     function updateNearby(){
       var el=q('ae-naval-nearby');if(!el)return;
       var id=from.value||state.from,near=routes.routes.filter(function(e){return e.from===id||e.to===id;})
         .map(function(e){return {id:e.from===id?e.to:e.from,hexes:e.hexes};})
         .sort(function(a,b){return a.hexes-b.hexes;});
       var riverNeighbors=new Map();
       (basinBySite.get(id)||[]).forEach(function(b){
         b.sites.forEach(function(other){
           if(other!==id&&portById.has(other))riverNeighbors.set(other,b.region);
         });
       });
       var out='<p>Escalas cercanas a '+html(placeLabel(id))+':</p>';
       if(!networkRequested)out+='<p>Abre la Carta Náutica para verificar los corredores marítimos.</p>';
       else if(!near.length&&!riverNeighbors.size&&!traceAnchors.has(id))out+='<p>No hay una conexión próxima verificada desde esta escala.</p>';
       if(traceAnchors.has(id)){
         var traces=Array.from(traceAnchors.keys()).filter(function(x){return x!==id;})
           .map(function(x){var a=lookup(id),b=lookup(x);return {id:x,straight:a&&b?Math.hypot(a.x-b.x,a.y-b.y):Infinity};})
           .filter(function(x){return x.straight<=320;})
           .map(function(x){var t=traceConnection(id,x.id);return t?{id:x.id,hexes:Math.round(t.pixels/(Math.sqrt(3)*R))}:null;})
           .filter(Boolean).sort(function(a,b){return a.hexes-b.hexes;}).slice(0,6);
         if(traces.length)out+='<p class="ae-naval-nearby__label">Conexiones trazadas por el autor</p><div class="ae-naval-nearby__sea">'+
           traces.map(function(e){return '<button type="button" data-port="'+html(e.id)+'">'+html(placeLabel(e.id))+' <small>'+e.hexes+' hex. aprox. · trazado</small></button>';}).join('')+'</div>';
       }
       if(near.length)out+='<div class="ae-naval-nearby__sea">'+
         near.map(function(e){return '<button type="button" data-port="'+html(e.id)+'">'+
           html(placeLabel(e.id))+' <small>'+e.hexes+' hex. · mar</small></button>';}).join('')+'</div>';
       if(riverNeighbors.size)out+='<p class="ae-naval-nearby__label">Cuenca fluvial reconocida · cauce por cartografiar</p>'+
         '<div class="ae-naval-nearby__river">'+Array.from(riverNeighbors).map(function(pair){
           return '<button type="button" data-port="'+html(pair[0])+'" title="Conexión fluvial declarada; no existe ruta geométrica validada">'+
           html(placeLabel(pair[0]))+' <small>río · pendiente</small></button>';
         }).join('')+'</div>';
       el.innerHTML=out;
     }
     q('ae-naval-nearby').addEventListener('click',function(e){
       var button=e.target.closest('button[data-port]');if(!button)return;
       to.value=button.dataset.port;state.to=to.value;plotRoute();
     });
     var chooseOriginNext=true;
     function drawPorts(){
       ports.forEach(function(p){var place=lookup(p.id);if(!place)return;
         var m=L.circleMarker(coord(place.x,place.y),{radius:5,color:'#edc890',fillColor:'#9a7140',fillOpacity:.85,weight:2,className:'ae-naval-port'});
         m.bindTooltip(place.name,{direction:'top'});
         m.on('click',function(){if(chooseOriginNext){from.value=p.id;state.from=p.id;result.textContent='Selecciona el puerto de destino.';}else{to.value=p.id;state.to=p.id;if(from.value!==to.value)plotRoute();}chooseOriginNext=!chooseOriginNext;});
         m.addTo(portLayer);portMarkers.set(p.id,m);
       });
     }
     function distance(a,b){var dq=a[0]-b[0],dr=a[1]-b[1];return Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr));}
     // Binary heap for A*: avoids O(N^2) scans over the 5,500+ water cells.
     function Heap(){this.a=[];}
     Heap.prototype.push=function(p){var a=this.a;a.push(p);var i=a.length-1;while(i){var j=(i-1)>>1;if(a[j][0]<=p[0])break;a[i]=a[j];i=j;}a[i]=p;};
     Heap.prototype.pop=function(){var a=this.a,top=a[0],p=a.pop();if(a.length){var i=0;while(true){var j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&a[j+1][0]<a[j][0])j++;if(p[0]<=a[j][0])break;a[i]=a[j];i=j;}a[i]=p;}return top;};
     Heap.prototype.size=function(){return this.a.length;};
     function findPath(fromId,toId,maxHexes){
       var a=anchorById.get(fromId),b=anchorById.get(toId);
       if(!hasOpenSeaAccess(fromId)||!hasOpenSeaAccess(toId))return null;
       var start=a.hex.join(','),goal=b.hex.join(',');if(!waterNodes.has(start)||!waterNodes.has(goal))return null;
       var queue=new Heap(),parent=new Map(),cost=new Map(),closed=new Set();parent.set(start,null);cost.set(start,0);queue.push([distance(a.hex,b.hex),0,start]);
       while(queue.size()){
         var item=queue.pop(),id=item[2],g=item[1];if(closed.has(id))continue;closed.add(id);
         if(id===goal){var route=[],n=id;while(n!==null){route.push(waterNodes.get(n));n=parent.get(n);}return route.reverse();}
         var node=waterNodes.get(id);if(!node)continue;
         for(var i=0;i<steps.length;i++){
           if(!(node[4]&(1<<i)))continue;
           var x=node[0]+steps[i][0],y=node[1]+steps[i][1],key=x+','+y,nxt=waterNodes.get(key);
           if(!nxt||closed.has(key))continue;
           if(maxHexes&&distance(a.hex,[x,y])+distance([x,y],b.hex)>maxHexes)continue;
           var weight=1+(100-nxt[3])/155+(nxt[2]===1?.17:0),newCost=g+weight;
           if(newCost< (cost.has(key)?cost.get(key):Infinity)){
             cost.set(key,newCost);parent.set(key,id);queue.push([newCost+distance([x,y],b.hex),newCost,key]);
           }
         }
       }
       return null;
     }
     // Sin rutas automáticas cuando hay trazos del autor.
     var networkRequested=false;
     function ensureSeaCorridors(){
       if(networkRequested)return;
       networkRequested=true;
       // Red del autor: no dibujar conexiones automáticas que no aparecen en el cian.
       if(traceEdges.length){
         routes.routes=zafiroDoc.legs.map(function(e){return {
           id:e.id,from:e.from,to:e.to,waypoints:e.waypoints,hexes:e.seaHexes
         };});
         drawNetwork();updateNearby();
         q('ae-naval-metrics').textContent=
           traceEdges.length+' tramos cartografiados por el autor · '+traceAnchors.size+
           ' escalas vinculadas, incluidos Marina, Guardiavieja, Dulcesidra y Comarca Esmeralda.';
         return;
       }
       rebuildSeaCorridors();
     }
     function rebuildSeaCorridors(){
       // Selección cartográfica local: pares próximos, no líneas heredadas que
       // den la vuelta al continente. A* comprueba todos los hexágonos del tramo.
       var nearest=Number(policy.nearestCandidatesPerPort)||8,
           maxStraight=Number(policy.maxStraightHexDistance)||32,
           preferred=Number(policy.preferredConnectionsPerPort)||3,
           maximum=Number(policy.maximumConnectionsPerPort)||5,
           maxEdges=Number(policy.networkMaxEdges)||140,
           batchSize=Number(policy.batchSize)||3;
       var pairs=new Map(),degree=new Map(),candidates=[],selected=[],rejected=0;
       maritimePorts.forEach(function(p){
         var a=anchorById.get(p.id);if(!a)return;
         degree.set(p.id,0);
         var near=maritimePorts.filter(function(other){return other.id!==p.id;})
           .map(function(other){
             var b=anchorById.get(other.id);
             return {from:p.id,to:other.id,straight:distance(a.hex,b.hex)};
           })
           .filter(function(x){return x.straight>0&&x.straight<=maxStraight;})
           .sort(function(a,b){return a.straight-b.straight;}).slice(0,nearest);
         near.forEach(function(pair){
           var key=[pair.from,pair.to].sort().join('|');
           if(!pairs.has(key))pairs.set(key,pair);
         });
       });
       candidates=Array.from(pairs.values()).sort(function(a,b){
         return a.straight-b.straight;
       });
       var index=0;
       function step(){
         for(var i=0;i<batchSize&&index<candidates.length;i++,index++){
           if(selected.length>=maxEdges){index=candidates.length;break;}
           var pair=candidates[index],aDegree=degree.get(pair.from)||0,bDegree=degree.get(pair.to)||0;
           // Intentar tres enlaces por escala, hasta cinco cuando un vecino
           // necesite conectarse; no saturar los puertos más centrales.
           if(aDegree>=maximum||bDegree>=maximum||(aDegree>=preferred&&bDegree>=preferred))continue;
           var allowed=Math.min(Number(policy.maxDirectRouteHexes)||50,
             Math.floor(pair.straight*(Number(policy.maxDetourRatio)||1.75)+(Number(policy.maxDetourSlackHexes)||8)));
           var cells=findPath(pair.from,pair.to,allowed);
           if(!cells||cells.length<2||cells.length-1>allowed){rejected++;continue;}
           var points=cells.map(function(n){
             var xy=center(n[0],n[1]);return [Number(xy[0].toFixed(1)),Number(xy[1].toFixed(1))];
           });
           selected.push({
             id:'local-'+[pair.from,pair.to].sort().join('-'),from:pair.from,to:pair.to,
             status:'corredor_cercano_verificado_sobre_mar_rojo',kind:'coastal-nearby',
             hexes:cells.length-1,straightHexes:pair.straight,waypoints:points,
             qa:{source:source.revision,redWaterOnly:true,verifiedEdges:true,maximumRouteHexes:allowed}
           });
           degree.set(pair.from,aDegree+1);degree.set(pair.to,bDegree+1);
         }
         if(index<candidates.length){setTimeout(step,0);return;}
         routes.routes=selected;drawNetwork();updateNearby();
         q('ae-naval-metrics').textContent=
           water.cells.length.toLocaleString('es-CL')+' hexágonos marinos · '+
           surfaceWater.length.toLocaleString('es-CL')+' de otras aguas · '+
           ports.length+' escalas registradas · '+maritimePorts.length+' con acceso marítimo · '+
           selected.length+' corredores cercanos + '+traceEdges.length+' tramos trazados en cian por el autor ('+rejected+' propuestas automáticas rechazadas).';
         console.info('[Aeternalis/Naval v3.8]',{
           maritimePorts:maritimePorts.length,fluvialSites:fluvial.sites.length,
           candidatePairs:candidates.length,localRoutes:selected.length,rejected:rejected
         });
       }
       updateNearby();
       step();
     }
     function plotRoute(){
       var first=from.value,last=to.value;state.from=first;state.to=last;state.sails=Number(sails.value)||1;
       routeLayer.clearLayers();
       if(!first||!last||first===last){result.textContent='Selecciona dos puertos o riberas diferentes.';state.route=null;return;}
       var verified=verifiedRiverPath(first,last);
       if(verified){showVerifiedRiver(verified);return;}
       var authorVoyage=traceConnection(first,last);
       if(authorVoyage){showTracedVoyage(authorVoyage);return;}
       // Rinnos y Reddas pueden continuar hasta otros puertos atravesando
       // su río cartografiado, el Faro Durgath y la desembocadura.
       var riverToSea=null,seaPart=null,viaMouth=null,seaPortsReversed=false;
       if(verifiedRiverGraph.has(first)&&first!=='place-014'&&hasOpenSeaAccess(last)){
         riverToSea=verifiedRiverPath(first,'place-014');
         if(riverToSea){seaPart=findPath('place-014',last);viaMouth=riverToSea;}
       }else if(verifiedRiverGraph.has(last)&&last!=='place-014'&&hasOpenSeaAccess(first)){
         riverToSea=verifiedRiverPath('place-014',last);
         if(riverToSea){seaPart=findPath(first,'place-014');viaMouth=riverToSea;seaPortsReversed=true;}
       }
       if(viaMouth&&seaPart&&seaPart.length&&riverOutlet){
         var waterCoordinates=seaPart.map(cellCoord);
         var riverCoordinates=drawRiverPath(viaMouth.waypoints);
         var mouthCoords=riverOutlet.waypoints.map(function(p){return coord(p[0],p[1]);});
         L.polyline(mouthCoords,{color:'#99dece',weight:3.8,opacity:.96,
           className:'ae-naval-river-outlet-selected'}).addTo(routeLayer);
         L.polyline(waterCoordinates,{color:'#eec389',weight:4.5,opacity:.95,
           className:'ae-naval-route-selected'}).addTo(routeLayer);
         var seaHexes=seaPart.length-1,
             riverHexes=Math.round(riverLengthPixels(viaMouth.waypoints)/(Math.sqrt(3)*R)),
             estimatedTotalHours=(seaHexes+riverHexes)*[24,18,12,8][state.sails-1];
         result.innerHTML='<strong>'+html(placeLabel(first))+' → '+html(placeLabel(last))+'</strong>'+
           '<span>'+riverHexes+' hexágonos equivalentes por río + '+seaHexes+' hexágonos por mar</span>'+
           '<span>Tiempo mar y río: '+estimatedTotalHours+' h</span>'+
           '<p class="ae-naval-fluvial-note">Travesía mixta a través de Faro Durgath y su desembocadura; ambos tramos utilizan la misma velocidad.</p>';
         state.route={from:first,to:last,kind:'mixed-river-sea',status:'trazado_rojo_verificado',
           riverHexesApprox:riverHexes,seaHexes:seaHexes,hours:estimatedTotalHours};
         if(!state.active){state.active=true;setVisible();}
         map.fitBounds(L.latLngBounds(riverCoordinates.concat(mouthCoords,waterCoordinates)).pad(.18),
           {maxZoom:.65,padding:[36,36]});
         return;
       }
       var river=declaredRiverLink(first,last),basin=sharedFluvialBasin(first,last);
       if(river||basin){
         result.innerHTML='<strong>'+html(placeLabel(first))+' → '+html(placeLabel(last))+'</strong>'+
           '<p class="ae-naval-fluvial-note">'+
           (river?'Conexión por río confirmada por el autor.':'Ambas escalas pertenecen a la red fluvial de '+html(basin.region)+'.')+
           ' El cauce preciso aún debe dibujarse sobre los hexágonos de agua. No se representa una recta sobre tierra ni se estima tiempo de viaje sin el trazado.</p>';
         state.route={from:first,to:last,kind:'river',status:'course-pending'};return;
       }
       if(!hasOpenSeaAccess(first)||!hasOpenSeaAccess(last)){
         var faro=first==='place-014'||last==='place-014';
         result.innerHTML='<strong>'+html(placeLabel(first))+' → '+html(placeLabel(last))+'</strong>'+
           '<p class="ae-naval-fluvial-note">'+(faro?
            'Faro Durgath tiene salida al mar confirmada y su desembocadura está cartografiada. Sin embargo, no se ha podido vincular esta travesía con un corredor oceánico comprobado.':
            'La localidad está identificada como escala fluvial, pero el paso hasta el mar o hasta esta otra escala todavía no tiene un cauce verificado.')+
           ' No se habilita un atajo sobre tierra.</p>';
         state.route={from:first,to:last,kind:'river',status:'unverified-waterway'};return;
       }
       var path=findPath(first,last);
       if(!path){result.textContent='No existe continuidad comprobada por agua marina entre estas escalas.';state.route=null;return;}
       var latlngs=path.map(cellCoord);
       L.polyline(latlngs,{color:'#eec389',weight:4.5,opacity:.95,className:'ae-naval-route-selected'}).addTo(routeLayer);
       var start=lookup(first),end=lookup(last),accessFrom=anchorById.get(first),accessTo=anchorById.get(last);
        // No dibujar accesos fluviales por tierra si el origen queda lejos de la máscara de agua.
        if(start&&accessFrom&&accessFrom.accessStatus==='desembocadura_roja_verificada'&&riverOutlet){
          L.polyline(riverOutlet.waypoints.map(function(p){return coord(p[0],p[1]);}),
            {color:'#89ccbf',weight:3.5,dashArray:'5 4',opacity:.95,interactive:false}).addTo(routeLayer);
        }else if(start&&accessFrom&&accessFrom.snap_distance<=10)
          L.polyline([coord(start.x,start.y),latlngs[0]],{color:'#d7ae72',weight:2,dashArray:'3 5',opacity:.7,interactive:false}).addTo(routeLayer);
        if(end&&accessTo&&accessTo.accessStatus==='desembocadura_roja_verificada'&&riverOutlet){
          L.polyline(riverOutlet.waypoints.slice().reverse().map(function(p){return coord(p[0],p[1]);}),
            {color:'#89ccbf',weight:3.5,dashArray:'5 4',opacity:.95,interactive:false}).addTo(routeLayer);
        }else if(end&&accessTo&&accessTo.snap_distance<=10)
          L.polyline([latlngs[latlngs.length-1],coord(end.x,end.y)],{color:'#d7ae72',weight:2,dashArray:'3 5',opacity:.7,interactive:false}).addTo(routeLayer);
        var hexes=path.length-1,hours=hexes*[24,18,12,8][state.sails-1];
       var pendingAccess=!!((accessFrom&&accessFrom.snap_distance>10)||(accessTo&&accessTo.snap_distance>10));
        result.innerHTML='<strong>'+html(placeLabel(first))+' → '+html(placeLabel(last))+'</strong><span>'+hexes.toLocaleString('es-CL')+' hexágonos sobre red preliminar</span><span>'+hours.toLocaleString('es-CL')+' horas · '+(hours/24).toLocaleString('es-CL',{maximumFractionDigits:2})+' días estimados</span>'+(pendingAccess?'<p class="ae-naval-access-warning">Acceso fluvial aún no verificado entre la localidad y la red oceánica. El tiempo no incluye ese tramo; no se dibuja una línea sobre tierra.</p>':'<p class="ae-naval-access-warning">Ruta provisional sobre hexágonos marinos del Mapa Nelson 1.1. Los lagos y ríos aparecen como agua, pero no están habilitados automáticamente para buques.</p>');
        state.route={from:first,to:last,hexes:hexes,hours:hours,points:path.length};
       if(!state.active){state.active=true;setVisible();}
       var fit=L.latLngBounds(latlngs);
       map.fitBounds(fit.pad(.15),{maxZoom:.6,padding:[38,38]});
     }
     from.addEventListener('change',function(){state.from=from.value;updateNearby();});
     to.addEventListener('change',function(){state.to=to.value;});
     sails.addEventListener('change',function(){state.sails=Number(sails.value)||1;if(state.route)plotRoute();});
     q('ae-naval-route').addEventListener('click',plotRoute);
     q('ae-naval-toggle-hex').addEventListener('change',function(e){state.showHex=e.target.checked;setVisible();});
     q('ae-naval-toggle-regions').addEventListener('change',function(e){state.showRegions=e.target.checked;setVisible();});
     q('ae-naval-toggle-network').addEventListener('change',function(e){state.showNetwork=e.target.checked;setVisible();});
     plotZones();drawPorts();drawVerifiedRivers();drawTracedNetwork();drawTracedEmbarkations();setVisible();
     // Public API for other modules, deliberately read-only for region and water data.
     window.__AETERNALIS_SUPERMAPA_NAVAL__={version:VERSION,map:map,toggle:function(){button.click();},getState:function(){return Object.assign({},state);},getSummary:function(){return {hexagons:water.cells.length,otherWaterHexagons:surfaceWater.length,regions:zones.regions.length,connections:routes.routes.length,authorTracedEdges:traceEdges.length,authorTracedPortAnchors:traceAnchors.size,ports:ports.length,verifiedRiverSegments:verifiedRiverSegments.length,riverMouthReady:!!anchorById.get('place-014'),rhorilenHarborReady:!!rhorilenDock,rhorilenMappedHexagons:rhorilenDock?rhorilenDock.extraHexagons.length:0,ennorDirectRoutes:ennorDoc.legs.length,zafiroDirectRoutes:zafiroDoc.legs.length,zafiroHarborAccess:Object.fromEntries(['place-055','place-057'].map(function(id){return [id,{linked:zafiroDocks.has(id)}];})),newHarborAccess:Object.fromEntries(['place-060','place-306'].map(function(id){var a=traceAnchors.get(id);return [id,{linked:!!a,distancePx:a?+a.distance.toFixed(1):null}];}))};}};
     // Optional deep-link: ?naval=1 opens the maritime chart directly.
     if(new URLSearchParams(window.location.search).get('naval')==='1'){state.active=true;setVisible();ensureSeaCorridors();}
   }).catch(function(err){console.error('[Supermapa Naval]',err);window.__AETERNALIS_SUPERMAPA_NAVAL_LOADER__=false;});
 }
 function waitForHost(){
   var api=window.__AE_ATLAS_LEAFLET_DEBUG__;
   if(api&&api.map&&api.data&&window.L){clearInterval(timer);try{init(api);}catch(e){console.error('[Supermapa Naval]',e);}return;}
   if(++retries>MAX_WAIT){clearInterval(timer);console.warn('[Supermapa Naval] Atlas no disponible.');window.__AETERNALIS_SUPERMAPA_NAVAL_LOADER__=false;}
 }
 var timer=setInterval(waitForHost,350);waitForHost();
})();