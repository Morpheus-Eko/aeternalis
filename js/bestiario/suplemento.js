/* Archivos de Faëandir: testimonios independientes del catálogo regional. */
(()=>{'use strict';
const root=document.getElementById('aet-bestiario-supl');if(!root)return;
const menu=root.querySelector('#ab-menu'),paper=root.querySelector('#ab-entry');
const previous=root.querySelector('#ab-prev'),next=root.querySelector('#ab-next'),position=root.querySelector('#ab-position');
const search=root.querySelector('#ab-search'),category=root.querySelector('#ab-category');
const safe=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;};
const base=new URL('.',document.baseURI);
const url=path=>new URL(path,base).href;
let archive=null,currentId='';
const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();
const categoryLabel=value=>({anfibios:'Anfibios',bestias:'Bestias',colosos:'Colosos',reptiles:'Reptiles',horrores:'Horrores',fenomenos:'Fenómenos'}[value]||String(value||''));
function filterIndex(){
 const query=normalize(search.value);let count=0;
 for(const button of menu.querySelectorAll('button')){
  const matches=(!query||button.dataset.search.includes(query))&&(!category.value||button.dataset.category===category.value);
  button.hidden=!matches;if(matches)count++;
 }
 root.querySelector('#ab-filter-status').textContent=count+' de '+(archive?.creatures.length||0)+' expedientes en el índice';
 root.querySelector('#ab-empty').hidden=count>0;
}
async function get(path){
 for(let attempt=0;attempt<3;attempt++){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch(url(path),{cache:'no-cache',signal:controller.signal});
   if(response.ok)return await response.json();
   const error=Error('HTTP '+response.status);error.retryable=response.status===408||response.status>=500;throw error;
  }catch(error){if(error.retryable===false||error.name==='SyntaxError'||attempt===2)throw error;}
  finally{clearTimeout(timeout);}
  await new Promise(resolve=>setTimeout(resolve,450*(attempt+1)));
 }
}
function field(parent,label,value){
 if(!value)return;
 const cell=safe('div');cell.append(safe('dt','',label),safe('dd','',value));parent.append(cell);
}
function section(title,value,asList=false){
 const values=(Array.isArray(value)?value:[value]).filter(v=>typeof v==='string'&&v.trim());
 if(!values.length)return;
 const block=safe('section','ab-section');block.append(safe('h3','',title));
 if(asList){const list=safe('ul');values.forEach(v=>list.append(safe('li','',v)));block.append(list);}
 else values.forEach(v=>block.append(safe('p','',v)));
 paper.append(block);
}
function panelRegion(value){
 if(value===undefined)return null;
 if(value===null||typeof value!=='object')return false;
 const region=Object.fromEntries(['x','y','width','height','sourceWidth','sourceHeight'].map(key=>[key,value[key]]));
 if(!Object.values(region).every(number=>typeof number==='number'&&Number.isFinite(number)))return false;
 if(region.x<0||region.y<0||region.width<=0||region.height<=0||region.sourceWidth<=0||region.sourceHeight<=0||region.x+region.width>region.sourceWidth||region.y+region.height>region.sourceHeight)return false;
 return region;
}
function illustration(item,name,additional=false){
 if(!item||typeof item.image!=='string'||!item.image)return null;
 const figure=safe('figure',additional?'ab-figure ab-additional-figure':'ab-figure');
 const frame=safe('div','ab-art-window'),region=panelRegion(item.region);
 if(region===false){frame.classList.add('is-invalid');frame.append(safe('p','','El encuadre de esta lámina no está disponible.'));}
 else{
  const image=safe('img','ab-image');image.alt='Reconstrucción de '+name+' según los relatos conservados';image.src=url(item.image);image.decoding='async';image.loading=additional?'lazy':'eager';
  if(region){
   frame.classList.add('is-crop');
   for(const [key,value] of Object.entries({'ratio':region.width/region.height,'width':100*region.sourceWidth/region.width+'%','height':100*region.sourceHeight/region.height+'%','left':-100*region.x/region.width+'%','top':-100*region.y/region.height+'%'}))frame.style.setProperty('--ab-panel-'+key,String(value));
  }
  frame.append(image);
 }
 figure.append(frame);
 const caption=safe('figcaption');
 caption.append(safe('span','ab-illustration-caption',item.caption||'Reconstrucción según los relatos · no constituye prueba del avistamiento.'));
 if(item.credit)caption.append(safe('span','ab-image-credit',item.credit));
 const original=safe('a','ab-original-link','Ver lámina completa');original.href=url(item.image);original.target='_blank';original.rel='noopener noreferrer';caption.append(original);
 figure.append(caption);return figure;
}
function readHash(){try{return decodeURIComponent(location.hash.slice(1));}catch(_error){return '';}}
function render(creature,focus){
 currentId=creature.id;
 const index=archive.creatures.indexOf(creature),folio=String(index+1).padStart(2,'0');
 paper.replaceChildren();paper.setAttribute('aria-busy','false');paper.setAttribute('aria-labelledby','ab-entry-title');
 paper.append(safe('p','ab-label','EXPEDIENTE '+folio+' · ARCHIVOS DE FAËANDIR'));
 const title=safe('h2','',creature.name);title.id='ab-entry-title';title.tabIndex=-1;paper.append(title);
 const labels=[categoryLabel(creature.category),creature.classification].filter(Boolean);
 if(labels.length)paper.append(safe('p','ab-taxonomy',labels.join(' · ')));
 paper.append(safe('p','ab-certainty',creature.certainty||'Avistamiento no corroborado'));
 const mainIllustration=illustration({image:creature.image,region:creature.imageRegion,credit:creature.imageCredit},creature.name);
 if(mainIllustration)paper.append(mainIllustration);
 const additional=(Array.isArray(creature.illustrations)?creature.illustrations:[]).map(item=>illustration(item,creature.name,true)).filter(Boolean);
 if(additional.length){
  const collection=safe('section','ab-section ab-additional-art');collection.append(safe('h3','','Láminas del expediente'));
  const plates=safe('div','ab-illustration-grid');plates.append(...additional);collection.append(plates);paper.append(collection);
 }
 const details=safe('dl','ab-spec');
 field(details,'Lugares mencionados',creature.habitat);field(details,'Tamaño referido',creature.size);field(details,'Peligro atribuido',creature.danger);
 if(details.childElementCount)paper.append(details);
 section('Rasgos según testigos',creature.appearance);
 section('Conducta atribuida',creature.behavior);
 section('Fenómenos relatados',creature.properties);
 if(Array.isArray(creature.testimonies)&&creature.testimonies.length){
  const voices=safe('section','ab-section ab-testimonies');voices.append(safe('h3','','Voces del expediente'));
  for(const testimony of creature.testimonies){
   const entry=typeof testimony==='string'?{quote:testimony}:testimony;
   if(!entry||!entry.quote)continue;
   const quotation=safe('figure','ab-testimony');quotation.append(safe('blockquote','',entry.quote));
   const attribution=safe('figcaption');
   if(entry.witness)attribution.append(safe('strong','',entry.witness));
   if(entry.context)attribution.append(safe('span','',entry.context));
   if(attribution.childElementCount)quotation.append(attribution);
   voices.append(quotation);
  }
  paper.append(voices);
 }
 section('Indicios y límites',creature.evidence,true);
 section('Versiones que no coinciden',creature.contradictions,true);
 if(creature.archiveNote){const note=safe('aside','ab-archive-note');note.append(safe('h3','','Nota del archivo'),safe('p','',creature.archiveNote));paper.append(note);}
 if(archive.source)paper.append(safe('p','ab-source','Custodia: '+archive.source));
 for(const button of menu.querySelectorAll('button')){
  const active=button.dataset.id===creature.id;button.setAttribute('aria-pressed',String(active));
  if(active)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
 }
 previous.disabled=index===0;next.disabled=index===archive.creatures.length-1;
 position.textContent='Expediente '+folio+' de '+archive.creatures.length;
 document.title=creature.name+' · Archivos de Faëandir';
 if(focus){title.focus({preventScroll:true});paper.scrollIntoView({block:'start',behavior:'auto'});}
}
function select(id,{historyMode='push',focus=true}={}){
 const creature=archive?.creatures.find(item=>item.id===id);if(!creature)return;
 if(historyMode&&readHash()!==id){
  try{history[historyMode==='replace'?'replaceState':'pushState'](null,'','#'+encodeURIComponent(id));}catch(_error){}
 }
 if(currentId!==id)render(creature,focus);
}
function restore(){
 if(!archive)return;
 const id=readHash(),creature=archive.creatures.find(item=>item.id===id)||archive.creatures[0];
 select(creature.id,{historyMode:id===creature.id?null:'replace',focus:true});
}
previous.addEventListener('click',()=>{const index=archive?.creatures.findIndex(item=>item.id===currentId);if(index>0)select(archive.creatures[index-1].id);});
next.addEventListener('click',()=>{const index=archive?.creatures.findIndex(item=>item.id===currentId);if(index>=0&&index<archive.creatures.length-1)select(archive.creatures[index+1].id);});
search.addEventListener('input',filterIndex);category.addEventListener('change',filterIndex);
root.querySelectorAll('a[href="#ab-entry"],a[href="#ab-menu"]').forEach(link=>link.addEventListener('click',event=>{
 event.preventDefault();const target=root.querySelector(link.getAttribute('href'));target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});
}));
window.addEventListener('hashchange',restore);window.addEventListener('popstate',restore);
get('data/bestiario/manifest.json').then(async manifest=>{
 const meta=manifest.supplement;
 if(!meta?.path||!meta.title||!Number.isInteger(meta.creatures)||meta.creatures<1)throw Error('No consta el índice del suplemento.');
 const data=await get(meta.path);
 if(data.schema!=='aeternalis-bestiario-suplemento-v2'||!Array.isArray(data.creatures)||data.creatures.length!==meta.creatures||data.totalCreatures!==meta.creatures)throw Error('El recuento de expedientes no coincide con el archivo.');
 const ids=new Set();
 for(const creature of data.creatures){if(!creature.id||!creature.name||ids.has(creature.id))throw Error('El índice contiene un expediente inválido.');ids.add(creature.id);}
 archive=data;
 root.querySelector('#ab-title').textContent=meta.title;root.querySelector('#ab-subtitle').textContent=meta.subtitle||'';
 root.querySelector('#ab-index-note').textContent=meta.creatures+' relatos sin corroborar';
 const cover=root.querySelector('#ab-cover');if(meta.cover){cover.src=url(meta.cover);cover.hidden=false;}
 const categories=[...new Set(data.creatures.map(creature=>creature.category).filter(value=>typeof value==='string'&&value.trim()))].sort((a,b)=>a.localeCompare(b,'es'));
 for(const label of categories){const option=safe('option','',categoryLabel(label));option.value=label;category.append(option);}
 for(const [index,creature] of data.creatures.entries()){
  const button=safe('button','ab-entry-button');button.type='button';button.dataset.id=creature.id;button.setAttribute('aria-pressed','false');button.setAttribute('aria-controls','ab-entry');
  button.dataset.search=normalize([creature.name,creature.habitat,creature.category,creature.classification].filter(Boolean).join(' '));button.dataset.category=creature.category||'';
  button.append(safe('span','ab-entry-number',String(index+1).padStart(2,'0')),safe('span','',creature.name));
  button.addEventListener('click',()=>select(creature.id));menu.append(button);
 }
 filterIndex();
 select(data.creatures.find(creature=>creature.id===readHash())?.id||data.creatures[0].id,{historyMode:'replace',focus:false});
}).catch(error=>{
 paper.setAttribute('aria-busy','false');paper.replaceChildren(safe('h2','','No se pudo abrir el archivo'),safe('p','','La consulta del suplemento se ha interrumpido. '+error.message));
 const retry=safe('button','ab-retry','Volver a consultar');retry.type='button';retry.addEventListener('click',()=>location.reload());paper.append(retry);
 position.textContent='Consulta interrumpida';console.error('[Aeternalis/Suplemento]',error);
});
})();
