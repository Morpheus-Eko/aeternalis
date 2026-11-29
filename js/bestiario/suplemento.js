/* Cuaderno complementario del Bestiario: cuatro fichas, datos exclusivamente documentales. */
(()=>{'use strict';
const root=document.getElementById('aet-bestiario-supl');if(!root)return;
const menu=root.querySelector('#ab-menu'),paper=root.querySelector('#ab-entry');
const safe=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;};
const base=new URL('.',document.baseURI);
const url=(path)=>new URL(path,base).href;
function field(parent,label,value){const p=safe('p');p.append(safe('strong','',label+' '),document.createTextNode(value||'No consta'));parent.append(p);}
function open(creature,data){
 paper.replaceChildren();
 paper.append(safe('p','ab-label','BESTIARIUM OBSCURUM · REGISTRO GENERAL'),safe('h2','',creature.name),safe('p','ab-taxonomy',creature.taxon+' · '+creature.classification));
 const im=safe('img','ab-image');im.alt='Ilustración de '+creature.name;im.src=url(creature.image);im.loading='lazy';paper.append(im);
 const spec=safe('div','ab-spec');for(const [label,value] of [['Hábitat',creature.habitat],['Tamaño',creature.size],['Desplazamiento',creature.speed],['Peligrosidad',creature.danger]]){const div=safe('div');field(div,label,value);spec.append(div);}
 paper.append(spec);
 const stats=safe('div','ab-stats');Object.entries(creature.stats).forEach(([k,v])=>stats.append(safe('span','',k+' '+v)));paper.append(stats);
 for(const [title,value] of [['Descripción física',creature.appearance],['Comportamiento y costumbres',creature.behavior],['Propiedades y testimonios',creature.properties]]){paper.append(safe('h3','',title),safe('p','',value));}
 paper.append(safe('h3','','Anotaciones históricas'));for(const note of creature.testimonies||[])paper.append(safe('blockquote','',note));
 paper.append(safe('p','ab-source','Fuente: '+data.source+' · Los relatos no acreditan distribución adicional ni domesticación.'));
 for(const b of menu.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===creature.id));
 try{history.replaceState(null,'','#'+encodeURIComponent(creature.id));}catch(_e){}
}
fetch(url('data/bestiario/suplemento-general.json'),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(data=>{
 if(data.schema!=='aeternalis-bestiario-suplemento-v1'||data.creatures.length!==4)throw Error('Compendio incompatible');
 for(const creature of data.creatures){const b=safe('button','ab-entry-button',creature.name);b.type='button';b.dataset.id=creature.id;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>open(creature,data));menu.append(b);}
 open(data.creatures.find(c=>'#'+encodeURIComponent(c.id)===location.hash)||data.creatures[0],data);
}).catch(error=>{paper.replaceChildren(safe('p','', 'No se pudo cargar el suplemento. '+error.message));console.error('[Betiarium]',error);});
})();