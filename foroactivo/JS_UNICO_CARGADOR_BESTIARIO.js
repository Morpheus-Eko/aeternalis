/* AETERNALIS · BESTIARIO GitHub 3.0 · instalar en Foroactivo En los temas.
   Desactivar los TRES JS anteriores del bestiario. NO modificar el Atlas. */
(()=>{
'use strict';
const ROOT='aeb-bestiary';
const BASE='https://morpheus-eko.github.io/aeternalis/';
if(window.__AEB_BESTIARY_GITHUB_LOADING__)return;
window.__AEB_BESTIARY_GITHUB_LOADING__=true;
const get=async(path)=>{
 // Permite validación HTTP (ETag/304) sin forzar una descarga íntegra cada visita.
 for(let attempt=0;attempt<3;attempt++){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
   const r=await fetch(BASE+path,{cache:'no-cache',signal:controller.signal});
   if(r.ok)return await r.json();
   const err=Error(path+' · HTTP '+r.status);
   err.retryable=r.status>=500||r.status===408;
   throw err;
  }catch(err){
   if(err.retryable===false||err.name==='SyntaxError'||attempt===2)throw err;
  }finally{clearTimeout(timeout);}
  // Un fallo temporal de un tomo no obliga a descargar toda la colección otra vez.
  await new Promise(resolve=>setTimeout(resolve,450*(attempt+1)));
 }
};
function fail(root,err){
 console.error('[Aeternalis/Bestiario/GitHub]',err);
 const box=document.createElement('div');box.style.cssText='padding:20px;border:1px solid #765d41;background:#16191b;color:#e7d5b8;font:16px Georgia,serif';
 box.textContent='No se pudo cargar el Bestiario: '+err.message+' ';
 const retry=document.createElement('button');retry.type='button';retry.textContent='Reintentar';retry.style.cssText='margin-left:12px;padding:8px 12px';retry.onclick=()=>location.reload();box.append(retry);root.replaceChildren(box);
}
async function start(){
 const root=document.getElementById(ROOT);if(!root)return;
 root.textContent='Cargando Bestiario de Aeternalis desde GitHub…';
 try{
  const manifest=await get('data/bestiario/manifest.json');
  if(manifest.schema!=='aeternalis-bestiario-v3'||!manifest.regions||!Array.isArray(manifest.volumes)||manifest.volumes.length<3)throw Error('Versión de datos incompatible');
  const [assets,...books]=await Promise.all([get(manifest.visualAssets),...manifest.volumes.map(item=>get(item.path))]);
  const regions=Object.keys(manifest.regions);
  const tomes=Object.fromEntries(regions.map(region=>[region,{}]));
  const index=Object.fromEntries(regions.map(region=>[region,[]]));
  const ids=new Set(), names=new Map();
  for(let i=0;i<books.length;i++){
    const conf=manifest.volumes[i],book=books[i];
    if(!tomes[conf.region]||tomes[conf.region][conf.volume])throw Error('Tomo duplicado o región desconocida: '+conf.path);
    if(book.region!==conf.region||book.volume!==conf.volume||!Array.isArray(book.creatures)||!book.creatures.length||book.creatures.length!==conf.creatures)throw Error('Tomo inconsistente: '+conf.path);
    tomes[conf.region][conf.volume]=book;
    book.creatures.forEach((c,position)=>{
      if(!c.id||!c.name||ids.has(c.id))throw Error('Identificador ausente o duplicado: '+conf.path);
      ids.add(c.id);
      const canonical=c.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
      if(names.has(canonical))throw Error('Especie repetida: '+c.name+' ('+names.get(canonical)+')');
      names.set(canonical,conf.region);
      index[conf.region].push({id:c.id,number:c.number,name:c.name,volume:conf.volume,position,imgurId:c.imgurId,image:c.image||''});
    });
  }
  if(ids.size!==manifest.totalCreatures)throw Error('El recuento del bestiario no coincide con el manifiesto');
  for(const region of regions){
    const vols=manifest.volumes.filter(v=>v.region===region).sort((a,b)=>a.volume-b.volume);
    if(vols.length!==3||vols.some((v,i)=>v.volume!==i+1))throw Error('Cada bestiario requiere tres tomos: '+region);
    index[region].sort((a,b)=>a.number-b.number);
    if(index[region].length!==manifest.regions[region].creatures||index[region].some((c,i)=>c.number!==i+1))throw Error('Índice incompleto: '+region);
  }
  window.__AEB_BESTIARY_CONFIG__=manifest;
  window.__AEB_BESTIARY_ASSETS__=assets;
  window.__AEB_BESTIARY_DATA__=tomes;
  window.__AEB_BESTIARY_INDEX__=index;
  const s=document.createElement('script');s.src=BASE+manifest.engine+'?v='+encodeURIComponent(manifest.revision);
  s.onerror=()=>fail(root,Error('No se pudo cargar el motor del Bestiario'));
  document.head.appendChild(s);
 }catch(err){fail(root,err)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
